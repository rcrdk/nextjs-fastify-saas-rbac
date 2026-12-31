#!/usr/bin/env node
/**
 * PreToolUse hook for Bash.
 *
 * Asks before commands that skip git hooks, rewrite or delete remote work,
 * discard local work, merge a pull request, or change who can see a repository.
 * It catches mistakes; it is not a security boundary.
 */

import { existsSync, realpathSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const NO_VERIFY_REASON = 'This skips git hooks. Confirm only if you asked for it.'
const OTHER_DIRECTORY_REASON = 'This commits or pushes in a directory or with settings given on the command line. Confirm only if you asked for it.'
const FORCE_PUSH_REASON = 'This force pushes and can overwrite remote commits. Confirm only if you asked for it.'
const DELETE_REMOTE_REASON = 'This deletes something on the remote. Confirm only if you asked for it.'
const DISCARD_REASON = 'This can permanently discard local work. Confirm only if you asked for it.'
const MERGE_REASON = 'This merges a pull request. Confirm only if you asked for it.'
const REPOSITORY_REASON = 'This archives a repository or changes who can see it. Confirm only if you asked for it.'

const SHELLS = new Set(['zsh', 'bash', 'sh'])

/** Words that can stand in front of the real command. */
const PREFIXES = new Set(
	'! { if then elif else while until do time timeout nice sudo env command exec nohup xargs builtin'.split(' '),
)
const PREFIX_FLAGS_WITH_VALUE = {
	sudo: new Set(['-u', '-g']),
	env: new Set(['-u', '-C']),
	nice: new Set(['-n']),
	timeout: new Set(['-k', '-s']),
	xargs: new Set(['-n', '-I', '-P', '-L', '-s', '-d', '-E', '-J', '-R']),
}

const GIT_FLAGS_WITH_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace'])
const COMMIT_FLAGS_WITH_VALUE = new Set(
	'-m -F -C -c -t --message --file --author --date --template --reuse-message --reedit-message --fixup --squash --trailer --cleanup'.split(
		' ',
	),
)
const PUSH_FLAGS_WITH_VALUE = new Set(['-o', '--push-option', '--repo', '--receive-pack', '--exec'])
const CHECKOUT_FLAGS_WITH_VALUE = new Set(['-b', '-B', '--orphan', '--conflict'])

const GH_FLAGS_WITH_VALUE = new Set(['-R', '--repo', '--hostname'])

const ALLOW = { decision: 'allow' }
const ask = (reason) => ({ decision: 'ask', reason })

const HEREDOC_START = /^<<(-?)[ \t]*(?:'([^'\n]+)'|"([^"\n]+)"|\\?([\w.-]+))/

const skipHeredocBodies = (source, start, heredocs) => {
	let index = start

	for (const { delimiter, stripsTabs } of heredocs) {
		while (index < source.length) {
			const lineEnd = source.indexOf('\n', index)
			const end = lineEnd === -1 ? source.length : lineEnd
			const line = source.slice(index, end)
			index = Math.min(end + 1, source.length)

			if ((stripsTabs ? line.replace(/^\t+/, '') : line) === delimiter) break
		}
	}

	return index
}

const REDIRECTION = /^(?:\d*|&)[<>]/
const REDIRECTION_OPERATOR = /^(?:\d*|&)(?:>>?|<|<>)$/
const ARRAY_START = /^\w+\+?=$/

/** True inside [[ … ]], where parentheses and pipes belong to the test. */
const isInTest = (words, word) => words.lastIndexOf('[[') > words.lastIndexOf(']]') && word !== ']]'

/**
 * Splits shell source into commands, each a list of unquoted words. Commands
 * inside $(…), backticks, and (…) are added as commands of their own. Quoted
 * text, heredoc bodies, arrays, tests, and case patterns are never treated as
 * commands.
 */
const parseCommands = (source, start = 0, terminator = null) => {
	const commands = []
	let words = []
	let word = null
	let heredocs = []
	let index = start
	let isArray = false
	let caseDepth = 0
	let isCasePattern = false

	const endWord = () => {
		if (word === null) return

		if (word === 'esac' && caseDepth > 0 && words.length === 0) {
			caseDepth -= 1
			isCasePattern = false
		} else words.push(word)

		word = null

		if (words.at(-1) === 'in' && words.at(-3) === 'case' && stripPrefixes(words).length === 3) {
			caseDepth += 1
			isCasePattern = true
			words = []
		}
	}
	const endCommand = () => {
		endWord()
		if (words.length > 0) commands.push(words)
		words = []
	}
	const append = (text) => {
		word = (word ?? '') + text
	}
	const parseNested = (from, end) => {
		const nested = parseCommands(source, from, end)
		commands.push(...nested.commands)
		return nested.index
	}

	while (index < source.length) {
		const char = source[index]
		const next = source[index + 1]

		if (char === terminator && !isArray && !isCasePattern && !isInTest(words, word)) {
			index += 1
			break
		}

		if (char === '\\') {
			if (next !== '\n') append(next ?? '')
			index += 2
		} else if (char === "'") {
			const end = source.indexOf("'", index + 1)
			const stop = end === -1 ? source.length : end
			append(source.slice(index + 1, stop))
			index = stop + 1
		} else if (char === '"') {
			append('')
			index += 1

			while (index < source.length && source[index] !== '"') {
				if (source[index] === '\\') {
					append(source[index + 1] ?? '')
					index += 2
				} else if (source.startsWith('$(', index)) index = parseNested(index + 2, ')')
				else if (source[index] === '`' && terminator !== '`') index = parseNested(index + 1, '`')
				else {
					append(source[index])
					index += 1
				}
			}

			index += 1
		} else if (char === '$' && next === '(') {
			append('')
			index = parseNested(index + 2, ')')
		} else if (char === '`') {
			append('')
			index = parseNested(index + 1, '`')
		} else if (isArray) {
			append(char)
			isArray = char !== ')'
			index += 1
		} else if (char === '(' && ARRAY_START.test(word ?? '')) {
			append(char)
			isArray = true
			index += 1
		} else if (/[()|&;<>]/.test(char) && isInTest(words, word)) {
			append(char)
			index += 1
		} else if (char === '#' && word === null) {
			const lineEnd = source.indexOf('\n', index)
			index = lineEnd === -1 ? source.length : lineEnd
		} else if (source.startsWith('<<<', index)) {
			endWord()
			index += 3
		} else if (char === '<' && next === '<') {
			const match = source.slice(index).match(HEREDOC_START)
			endWord()
			if (match) heredocs.push({ delimiter: match[2] ?? match[3] ?? match[4], stripsTabs: match[1] === '-' })
			index += match ? match[0].length : 2
		} else if (char === '\n') {
			if (isCasePattern) endWord()
			else endCommand()
			index = skipHeredocBodies(source, index + 1, heredocs)
			heredocs = []
		} else if (isCasePattern && /[()|&;]/.test(char)) {
			endWord()
			index += 1

			if (char === ')') {
				words = []
				isCasePattern = false
			}
		} else if (caseDepth > 0 && /^;[;&]/.test(source.slice(index, index + 2))) {
			endCommand()
			isCasePattern = true
			index += 2
		} else if (char === '&' && (source[index - 1] === '>' || next === '>')) {
			append(char)
			index += 1
		} else if (';|&'.includes(char)) {
			endCommand()
			index += 1
		} else if (char === '(') {
			endCommand()
			index = parseNested(index + 1, ')')
		} else if (char === ')') {
			endCommand()
			index += 1
		} else if (/\s/.test(char)) {
			endWord()
			index += 1
		} else {
			append(char)
			index += 1
		}
	}

	endCommand()
	return { commands, index }
}

const stripPrefixes = (words) => {
	let rest = words

	while (rest.length > 0) {
		const first = rest[0]

		if (/^\w+=/.test(first)) {
			rest = rest.slice(1)
			continue
		}

		if (REDIRECTION.test(first)) {
			rest = rest.slice(REDIRECTION_OPERATOR.test(first) ? 2 : 1)
			continue
		}

		const name = basename(first)
		if (!PREFIXES.has(name)) return rest
		if (name === 'command' && /^-[vV]/.test(rest[1] ?? '')) return []

		rest = rest.slice(1)
		while (rest[0]?.startsWith('-')) rest = rest.slice(PREFIX_FLAGS_WITH_VALUE[name]?.has(rest[0]) ? 2 : 1)
		if (name === 'timeout') rest = rest.slice(1)
	}

	return rest
}

/** Drops the values of flags such as -m, so their text is not read as a flag. */
const dropFlagValues = (args, flagsWithValue) =>
	args.filter((_arg, position) => {
		const previous = args[position - 1]
		if (position === 0) return true
		if (flagsWithValue.has(previous)) return false

		const isCluster = /^-[a-zA-Z]{2,}$/.test(previous)
		return !(isCluster && flagsWithValue.has(`-${previous.at(-1)}`))
	})

/** True when a short flag appears in a group such as -anm, before any flag that takes the rest as its value. */
const hasShortFlag = (args, flag, valueFlags) =>
	args.some((arg) => {
		if (!/^-[a-zA-Z]/.test(arg)) return false

		const position = arg.indexOf(flag, 1)
		return position > 0 && ![...arg.slice(1, position)].some((char) => valueFlags.includes(char))
	})

/** Git accepts any unique start of a long flag, such as --no-verif. */
const hasLongFlag = (args, flag, shortest) =>
	args.some((arg) => arg.startsWith(shortest) && flag.startsWith(arg.split('=')[0]))

const dropRedirections = (args) =>
	args.filter((arg, position) => !REDIRECTION.test(arg) && !REDIRECTION_OPERATOR.test(args[position - 1] ?? ''))

/** A file extension, but not a version branch such as 1.x. */
const FILE_EXTENSION = /\.(?!x$)[a-z]\w{0,4}$/i

/** True for git checkout <file> and git checkout <ref> <file>, which overwrite the file without asking. */
const checksOutFiles = (options, cwd) => {
	const isNewBranch = hasLongFlag(options, '--orphan', '--or') || hasShortFlag(options, 'b', '')
	if (isNewBranch) return false

	const targets = dropFlagValues(options, CHECKOUT_FLAGS_WITH_VALUE).filter((option) => !option.startsWith('-'))
	return targets.length > 1 || targets.some((target) => FILE_EXTENSION.test(target) || existsSync(resolve(cwd, target)))
}

/** Subcommands that can discard uncommitted changes or commits that exist nowhere else. */
const DISCARDS_WORK = {
	reset: (options) => hasLongFlag(options, '--hard', '--ha') || hasLongFlag(options, '--merge', '--me'),
	clean: (options) => {
		const isForced = hasLongFlag(options, '--force', '--f') || hasShortFlag(options, 'f', 'e')
		const isDryRun = hasLongFlag(options, '--dry-run', '--d') || hasShortFlag(options, 'n', 'e')
		return isForced && !isDryRun
	},
	branch: (options) =>
		hasLongFlag(options, '--force', '--forc') || ['f', 'D', 'M', 'C'].some((flag) => hasShortFlag(options, flag, 'u')),
	checkout: (options, cwd) =>
		options.includes('--') ||
		hasLongFlag(options, '--force', '--f') ||
		hasShortFlag(options, 'f', 'bB') ||
		hasShortFlag(options, 'B', 'b') ||
		checksOutFiles(options, cwd),
	switch: (options) =>
		hasLongFlag(options, '--discard-changes', '--di') ||
		hasLongFlag(options, '--force', '--force') ||
		hasLongFlag(options, '--force-create', '--force-') ||
		hasShortFlag(options, 'f', 'cC') ||
		hasShortFlag(options, 'C', 'c'),
	restore: (options) => {
		const isStaged = hasLongFlag(options, '--staged', '--st') || hasShortFlag(options, 'S', 's')
		const isWorktree = hasLongFlag(options, '--worktree', '--w') || hasShortFlag(options, 'W', 's')
		return !isStaged || isWorktree
	},
	stash: ([action]) => action === 'drop' || action === 'clear',
	worktree: ([action, ...options]) =>
		action === 'remove' && (hasLongFlag(options, '--force', '--f') || hasShortFlag(options, 'f', '')),
}

const setsHooksPath = (options) => {
	const position = options.findIndex((option) => option.toLowerCase() === 'core.hookspath')
	const isRead = options.some((option) => /^(--get.*|get)$/.test(option))
	return position !== -1 && !isRead && options.length > position + 1
}

const evaluateGit = (args, cwd) => {
	let rest = args
	while (rest[0]?.startsWith('-')) rest = rest.slice(GIT_FLAGS_WITH_VALUE.has(rest[0]) ? 2 : 1)

	const [subcommand, ...options] = rest

	if (subcommand === 'commit') {
		const flags = dropFlagValues(options, COMMIT_FLAGS_WITH_VALUE)
		const skipsHooks = hasLongFlag(flags, '--no-verify', '--no-v') || hasShortFlag(flags, 'n', 'mFCctuS')
		if (skipsHooks) return ask(NO_VERIFY_REASON)
	}

	if (subcommand === 'push') {
		const flags = dropFlagValues(options, PUSH_FLAGS_WITH_VALUE)
		const isForced =
			flags.some((flag) => /^--(m|for)/.test(flag) || /^\+./.test(flag)) || hasShortFlag(flags, 'f', 'o')
		const isDelete =
			flags.some((flag) => /^--(de|pru)/.test(flag) || /^:./.test(flag)) || hasShortFlag(flags, 'd', 'o')

		if (isForced) return ask(FORCE_PUSH_REASON)
		if (isDelete) return ask(DELETE_REMOTE_REASON)
		if (hasLongFlag(flags, '--no-verify', '--no-v')) return ask(NO_VERIFY_REASON)
	}

	if (subcommand === 'config' && setsHooksPath(options)) return ask(NO_VERIFY_REASON)
	if (Object.hasOwn(DISCARDS_WORK, subcommand ?? '') && DISCARDS_WORK[subcommand](dropRedirections(options), cwd)) {
		return ask(DISCARD_REASON)
	}

	// Permission rules such as Bash(git commit:*) match from the start, so they miss git -C <dir> commit.
	const hasGlobalFlags = rest.length < args.length
	const isPublishing = subcommand === 'commit' || subcommand === 'push'

	return hasGlobalFlags && isPublishing ? ask(OTHER_DIRECTORY_REASON) : ALLOW
}

const getApiMethod = (args) => {
	const position = args.findIndex((arg) => /^(-X|--method)/.test(arg))
	if (position === -1) return ''

	const inline = args[position].replace(/^(-X|--method)=?/, '')
	return (inline || (args[position + 1] ?? '')).toUpperCase()
}

/** Mutations sent through gh api graphql. */
const evaluateGraphql = (query) => {
	if (/\b(mergePullRequest|enablePullRequestAutoMerge)\b/.test(query)) return ask(MERGE_REASON)
	return /\bdelete[A-Z]\w*\s*\(/.test(query) ? ask(DELETE_REMOTE_REASON) : ALLOW
}

const evaluateGh = (args) => {
	const [group, action, ...options] = dropFlagValues(args, GH_FLAGS_WITH_VALUE).filter(
		(arg, position, all) => !(arg.startsWith('-') && all.slice(0, position).every((previous) => previous.startsWith('-'))),
	)

	if (group === 'api') {
		if (action === 'graphql') return evaluateGraphql(options.join(' '))

		const method = getApiMethod(args)
		if (method === 'DELETE') return ask(DELETE_REMOTE_REASON)
		if (method === 'PUT' && [action, ...options].some((arg) => /\/pulls\/\d+\/merge$/.test(arg))) return ask(MERGE_REASON)
		return ALLOW
	}

	if (group === 'pr' && action === 'merge') return ask(MERGE_REASON)
	if (group === 'pr' && action === 'close') {
		const deletesBranch = hasLongFlag(options, '--delete-branch', '--delete-branch') || hasShortFlag(options, 'd', 'c')
		return deletesBranch ? ask(DELETE_REMOTE_REASON) : ALLOW
	}

	const changesVisibility = action === 'edit' && hasLongFlag(options, '--visibility', '--visibility')
	if (group === 'repo' && (action === 'archive' || changesVisibility)) return ask(REPOSITORY_REASON)

	return action === 'delete' ? ask(DELETE_REMOTE_REASON) : ALLOW
}

const evaluateWords = (words, cwd) => {
	const command = stripPrefixes(words)
	const [executable, ...args] = command
	if (!executable) return ALLOW

	const name = basename(executable)

	const prefixes = words.slice(0, words.length - command.length)
	const turnsOffHusky = (name === 'export' ? args : prefixes).includes('HUSKY=0')

	if (turnsOffHusky && (name === 'export' || (name === 'git' && /^(commit|push)$/.test(args[0] ?? '')))) {
		return ask(NO_VERIFY_REASON)
	}

	if (name === 'git') return evaluateGit(args, cwd)
	if (name === 'gh') return evaluateGh(args)
	if (name === 'eval') return evaluateCommand(args.join(' '), cwd)

	if (SHELLS.has(name)) {
		const flagPosition = args.findIndex((arg) => /^-[a-z]*c$/.test(arg))
		if (flagPosition !== -1) return evaluateCommand(args[flagPosition + 1] ?? '', cwd)
	}

	return ALLOW
}

export const evaluateCommand = (command, cwd = process.cwd()) => {
	const results = parseCommands(command).commands.map((words) => evaluateWords(words, cwd))

	return results.find(({ decision }) => decision === 'ask') ?? ALLOW
}

const readInput = (input) => {
	try {
		const { tool_input: toolInput, cwd } = JSON.parse(input)
		return { command: toolInput?.command ?? '', cwd }
	} catch {
		return { command: '' }
	}
}

const main = async () => {
	const chunks = []
	for await (const chunk of process.stdin) chunks.push(chunk)

	const { command, cwd } = readInput(Buffer.concat(chunks).toString('utf8'))
	const { decision, reason } = evaluateCommand(command, cwd)
	if (decision === 'allow') return

	const hookSpecificOutput = {
		hookEventName: 'PreToolUse',
		permissionDecision: decision,
		permissionDecisionReason: reason,
	}
	console.log(JSON.stringify({ hookSpecificOutput }))
}

const isEntryPoint = process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)

if (isEntryPoint) await main()
