import { generateKeyPairSync } from 'node:crypto'

/**
 * Import this file before any other in a spec: `@saas/env` validates the
 * environment when it loads. No value here is real, and nothing leaves the
 * machine. Only the database has to exist.
 */
if (!process.env.DATABASE_URL) {
	throw new Error('Set DATABASE_URL to a migrated database made for tests.')
}

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
	modulusLength: 2048,
	publicKeyEncoding: { type: 'spki', format: 'pem' },
	privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
})

Object.assign(process.env, {
	JWT_SECRET_KEY: Buffer.from(privateKey).toString('base64'),
	JWT_PUBLIC_KEY: Buffer.from(publicKey).toString('base64'),
	NEXT_PUBLIC_URL: 'http://web.test',
	NEXT_PUBLIC_API_URL: 'http://api.test',
	NEXT_PUBLIC_CLOUDFLARE_URL: 'http://files.test',
	GITHUB_OAUTH_CLIENT_ID: 'test',
	GITHUB_OAUTH_CLIENT_SECRET: 'test',
	GITHUB_OAUTH_CLIENT_REDIRECT_URI: 'http://web.test/api/auth/callback/github',
	GOOGLE_OAUTH_CLIENT_ID: 'test',
	GOOGLE_OAUTH_CLIENT_SECRET: 'test',
	GOOGLE_OAUTH_CLIENT_REDIRECT_URI: 'http://web.test/api/auth/callback/google',
	MAIL_SMTP_EMAIL: 'sender@web.test',
	MAIL_SMTP_PASSWORD: 'test',
	CLOUDFLARE_ACCOUNT_ID: 'test',
	CLOUDFLARE_ENDPOINT: 'http://storage.test',
	CLOUDFLARE_BUCKET: 'test',
	CLOUDFLARE_ACCESS_KEY: 'test',
	CLOUDFLARE_SECRET_KEY: 'test',
})
