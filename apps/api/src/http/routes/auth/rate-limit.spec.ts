import '@/test/setup-env'

import assert from 'node:assert/strict'
import { after, describe, it } from 'node:test'

import {
	api,
	closeApi,
	createOrganization,
	createSignedInUser,
	createUser,
	PASSWORD,
	sentEmails,
	signIn,
	uniqueEmail,
} from '@/test/api'

const WRONG_PASSWORD = 'Wrong#123'

/** Repeats a request one at a time and returns every status. */
async function repeat(times: number, send: () => ReturnType<typeof api>) {
	const statuses: number[] = []

	for (let count = 0; count < times; count++) {
		statuses.push((await send()).status)
	}

	return statuses
}

const fill = (times: number, status: number) => Array(times).fill(status)

after(closeApi)

describe('Password attempts', () => {
	it('should block the e-mail after 10 attempts, even with the right password', async () => {
		const { email } = await createUser()

		const statuses = await repeat(10, () => signIn(email, WRONG_PASSWORD))
		const blocked = await signIn(email.toUpperCase())

		assert.deepEqual(statuses, fill(10, 400))
		assert.equal(blocked.status, 429)
		assert.match(blocked.body.message, /Too many attempts/)
	})

	it('should not block other people', async () => {
		const [target, other] = [await createUser(), await createUser()]

		await repeat(11, () => signIn(target.email, WRONG_PASSWORD))

		assert.equal((await signIn(target.email)).status, 429)
		assert.equal((await signIn(other.email)).status, 201)
	})

	it('should count attempts to change the password by user', async () => {
		const [target, other] = [
			await createSignedInUser(),
			await createSignedInUser(),
		]

		const changePassword = (token: string, currentPassword: string) =>
			api({
				method: 'PATCH',
				url: '/users/passwords',
				token,
				body: { currentPassword, password: 'Another#456' },
			})

		const statuses = await repeat(11, () =>
			changePassword(target.token, WRONG_PASSWORD),
		)

		assert.deepEqual(statuses, [...fill(10, 400), 429])
		assert.equal((await changePassword(other.token, PASSWORD)).status, 200)
	})

	it('should refuse a request without a session before counting it', async () => {
		const statuses = await repeat(12, () =>
			api({
				method: 'PATCH',
				url: '/users/passwords',
				body: { currentPassword: PASSWORD, password: 'Another#456' },
			}),
		)

		assert.deepEqual(statuses, fill(12, 401))
	})
})

describe('E-mails sent', () => {
	const routes = [
		{
			url: '/users',
			status: 201,
			body: { name: 'Test User', password: PASSWORD },
		},
		{ url: '/password/recover', status: 201, body: {} },
		{ url: '/users/resend-email-validation-code', status: 200, body: {} },
	]

	for (const { url, status, body } of routes) {
		it(`should stop after 5 requests to "${url}"`, async () => {
			const { email } = await createUser({ isVerified: false })

			const statuses = await repeat(6, () =>
				api({ method: 'POST', url, body: { ...body, email } }),
			)

			assert.deepEqual(statuses, [...fill(5, status), 429])
			assert.equal(sentEmails.filter(({ to }) => to === email).length, 5)
		})
	}

	it('should stop after 30 invites from one user', async () => {
		const { slug, owner } = await createOrganization()

		const statuses = await repeat(31, () =>
			api({
				method: 'POST',
				url: `/organization/${slug}/invites`,
				token: owner.token,
				body: { email: uniqueEmail(), role: 'MEMBER' },
			}),
		)

		assert.deepEqual(statuses, [...fill(30, 201), 429])
	})
})
