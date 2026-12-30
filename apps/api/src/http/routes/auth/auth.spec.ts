import '@/test/setup-env'

import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, describe, it } from 'node:test'
import { setTimeout } from 'node:timers/promises'

import { prisma } from '@/lib/prisma'
import {
	api,
	closeApi,
	createSignedInUser,
	createUser,
	emailTransport,
	lastEmailTo,
	mockGitHub,
	PASSWORD,
	signIn,
	uniqueEmail,
} from '@/test/api'

const NEW_PASSWORD = 'Another#456'

function signUp(email: string, password = PASSWORD, name = 'Test User') {
	return api({ method: 'POST', url: '/users', body: { name, email, password } })
}

function findCode(email: string) {
	return lastEmailTo(email)
		?.html.match(/>\s*([0-9a-f-]{36})\s*</)
		?.at(1)
}

function verifyEmail(email: string, code?: string, password = PASSWORD) {
	return api({
		method: 'POST',
		url: '/users/verify-email',
		body: { email, password, code },
	})
}

function getProfile(token: string) {
	return api({ method: 'GET', url: '/profile', token })
}

after(closeApi)

describe('Sign-up', () => {
	it('should create an account that signs in only after the e-mail is verified', async () => {
		const email = uniqueEmail()

		assert.equal((await signUp(email)).status, 201)
		assert.equal((await signIn(email)).status, 400)
		assert.equal((await verifyEmail(email, findCode(email))).status, 201)
		assert.equal((await signIn(email)).status, 201)
	})

	it('should answer the same for a new and for a registered e-mail', async () => {
		const { email } = await createUser()

		const existing = await signUp(email, NEW_PASSWORD)
		const created = await signUp(uniqueEmail())

		assert.deepEqual(existing, created)
		assert.equal((await signIn(email, NEW_PASSWORD)).status, 400)
		assert.equal((await signIn(email)).status, 201)
		assert.equal(findCode(email), undefined)
	})

	it('should let the person continue when the e-mail service fails', async () => {
		const email = uniqueEmail()

		emailTransport.mock.mockImplementationOnce(async () => {
			throw new Error('SMTP is down')
		})

		assert.equal((await signUp(email)).status, 201)

		const resend = await api({
			method: 'POST',
			url: '/users/resend-email-validation-code',
			body: { email },
		})

		assert.equal(resend.status, 200)
		assert.equal((await verifyEmail(email, findCode(email))).status, 201)
	})

	it('should replace the password of an account that was never verified', async () => {
		const { email } = await createUser({ isVerified: false })

		assert.equal((await signUp(email, NEW_PASSWORD)).status, 201)

		const code = findCode(email)

		assert.equal((await verifyEmail(email, code, PASSWORD)).status, 400)
		assert.equal((await verifyEmail(email, code, NEW_PASSWORD)).status, 201)
	})

	it('should keep the password when the account is verified during the sign-up', async () => {
		const { id, email } = await createUser({ isVerified: false })

		// The open transaction holds the row: the sign-up still reads the old
		// value, and writes only after the account is verified
		const signUpDuringVerification = await prisma.$transaction(
			async (transaction) => {
				await transaction.user.update({
					where: { id },
					data: { emailValidatedAt: new Date() },
				})

				const pendingSignUp = signUp(email, NEW_PASSWORD)
				await setTimeout(300)

				return { pendingSignUp }
			},
		)

		await signUpDuringVerification.pendingSignUp

		assert.equal((await signIn(email, NEW_PASSWORD)).status, 400)
		assert.equal((await signIn(email)).status, 201)
	})

	it('should ignore the letter case of the e-mail', async () => {
		const email = uniqueEmail()

		await signUp(email.toUpperCase())
		await verifyEmail(email, findCode(email))

		assert.equal((await signIn(email)).status, 201)
		assert.equal((await signIn(email.toUpperCase())).status, 201)
		assert.equal(
			await prisma.user.count({
				where: { email: { equals: email, mode: 'insensitive' } },
			}),
			1,
		)
	})

	it('should escape the name in the e-mail', async () => {
		const email = uniqueEmail()

		await signUp(email, PASSWORD, '<img/src=x> Name')

		const html = lastEmailTo(email)?.html ?? ''

		assert.ok(html.includes('&lt;img/src=x&gt;'))
		assert.ok(!html.includes('<img/src=x>'))
	})

	it('should keep the symbols of the address in the e-mail link', async () => {
		const email = `a+${randomUUID()}@mail.test`

		await signUp(email)

		assert.ok(lastEmailTo(email)?.html.includes(encodeURIComponent(email)))
	})
})

describe('Resend validation code', () => {
	it('should not reveal that an e-mail has no account', async () => {
		const { status } = await api({
			method: 'POST',
			url: '/users/resend-email-validation-code',
			body: { email: uniqueEmail() },
		})

		assert.equal(status, 200)
	})
})

describe('Open sessions', () => {
	it('should end when the password is reset', async () => {
		const { user, token } = await createSignedInUser()

		await api({
			method: 'POST',
			url: '/password/recover',
			body: { email: user.email },
		})

		const { status } = await api({
			method: 'POST',
			url: '/password/reset',
			body: {
				email: user.email,
				code: findCode(user.email),
				password: NEW_PASSWORD,
			},
		})

		assert.equal(status, 204)
		assert.equal((await getProfile(token)).status, 401)

		const { body } = await signIn(user.email, NEW_PASSWORD)

		assert.equal((await getProfile(body.token)).status, 200)
	})

	it('should end on other devices when the password is changed', async () => {
		const { user, token } = await createSignedInUser()
		const { body: otherDevice } = await signIn(user.email)

		const { status, body } = await api({
			method: 'PATCH',
			url: '/users/passwords',
			token,
			body: { currentPassword: PASSWORD, password: NEW_PASSWORD },
		})

		assert.equal(status, 200)
		assert.equal((await getProfile(token)).status, 401)
		assert.equal((await getProfile(otherDevice.token)).status, 401)
		assert.equal((await getProfile(body.token)).status, 200)
	})

	it('should end when the account is deleted', async () => {
		const { user, token } = await createSignedInUser()

		await prisma.user.delete({ where: { id: user.id } })

		const { status } = await api({
			method: 'POST',
			url: '/organizations',
			token,
			body: { name: 'Orphan' },
		})

		assert.equal(status, 401)
	})
})

describe('GitHub sign-in', () => {
	function signInWithGitHub() {
		return api({
			method: 'POST',
			url: '/sessions/github',
			body: { code: 'code' },
		})
	}

	it('should refuse an invalid code', async () => {
		const github = mockGitHub(null)

		assert.equal((await signInWithGitHub()).status, 400)

		github.mock.restore()
	})

	it('should remove the password set before the e-mail was proved', async () => {
		const { email } = await createUser({ isVerified: false })
		const github = mockGitHub({ id: Date.now(), email: email.toUpperCase() })

		const { status, body } = await signInWithGitHub()

		assert.equal(status, 201)
		assert.equal((await getProfile(body.token)).body.user.email, email)
		assert.equal((await signIn(email)).status, 400)

		github.mock.restore()
	})
})

describe('E-mail change', () => {
	it('should use the address of the last request', async () => {
		const { token } = await createSignedInUser()
		const [first, second] = [uniqueEmail(), uniqueEmail()]

		for (const email of [first, second]) {
			await api({
				method: 'PUT',
				url: '/users',
				token,
				body: { name: 'Test User', email },
			})
		}

		const confirm = (code?: string) =>
			api({ method: 'PATCH', url: '/users/email', token, body: { code } })

		assert.equal((await confirm(findCode(first))).status, 400)
		assert.equal((await confirm(findCode(second))).status, 204)
		assert.equal((await getProfile(token)).body.user.email, second)
	})
})
