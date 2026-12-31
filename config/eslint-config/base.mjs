import neostandard from 'neostandard'
import prettierRecommended from 'eslint-plugin-prettier/recommended'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import tseslint from 'typescript-eslint'

export const ignores = {
	ignores: ['**/dist/**', '**/.next/**', '**/next-env.d.ts'],
}

export const standard = neostandard({ ts: true, noStyle: true, noJsx: true })

export const typescript = tseslint.configs.recommended

/** Must come last, because it turns off the rules that conflict with Prettier. */
export const shared = [
	prettierRecommended,
	{
		plugins: { 'simple-import-sort': simpleImportSort },
		rules: {
			'prettier/prettier': [
				'error',
				{
					printWidth: 80,
					tabWidth: 2,
					singleQuote: true,
					trailingComma: 'all',
					arrowParens: 'always',
					semi: false,
					endOfLine: 'auto',
				},
			],
			'simple-import-sort/imports': 'error',
		},
	},
	{
		files: ['**/*.ts', '**/*.tsx'],
		rules: {
			'@typescript-eslint/consistent-type-imports': [
				'error',
				{ prefer: 'type-imports' },
			],
		},
	},
]
