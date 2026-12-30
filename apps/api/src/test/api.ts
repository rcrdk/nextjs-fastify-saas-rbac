import { randomUUID } from 'node:crypto'
import { mock } from 'node:test'

import type { Role } from '@saas/auth'
import { hash } from 'bcryptjs'

import { app } from '@/http/app'
import { emailService } from '@/lib/mail'
import { prisma } from '@/lib/prisma'

export const PASSWORD = 'Strong#123'

interface SentEmail {
	to: string
	subject: string
	html: string
}

export const sentEmails: SentEmail[] = []

export const emailTransport = mock.method(
	emailService,
	'sendMail',
	async (email: SentEmail) => {
		sentEmails.push(email)
	},
)

export function lastEmailTo(address: string) {
	return sentEmails.filter((email) => email.to === address).at(-1)
}

interface GitHubProfile {
	id: number
	email: string | null
}

/** Answers GitHub sign-in calls. A null profile is a refused code. */
export function mockGitHub(profile: GitHubProfile | null) {
	return mock.method(globalThis, 'fetch', async (input: string | URL) => {
		const isTokenCall = String(input).includes('login/oauth/access_token')

		if (isTokenCall && !profile) {
			return Response.json({ error: 'bad_verification_code' })
		}

		if (isTokenCall) {
			return Response.json({
				access_token: 'token',
				token_type: 'bearer',
				scope: 'user',
			})
		}

		return Response.json({
			...profile,
			name: 'GitHub User',
			avatar_url: 'https://avatars.test/1',
		})
	})
}

interface ApiRequest {
	method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
	url: string
	token?: string
	body?: object
}

export async function api({ method, url, token, body }: ApiRequest) {
	const response = await app.inject({
		method,
		url,
		payload: body,
		headers: token ? { authorization: `Bearer ${token}` } : {},
	})

	return {
		status: response.statusCode,
		body: response.body ? response.json() : null,
	}
}

export function uniqueEmail(domain = 'mail.test') {
	return `${randomUUID()}@${domain}`
}

export async function createUser({
	email = uniqueEmail(),
	isVerified = true,
} = {}) {
	const user = await prisma.user.create({
		data: {
			name: 'Test User',
			email,
			passwordHash: await hash(PASSWORD, 1),
			emailValidatedAt: isVerified ? new Date() : null,
		},
	})

	return user
}

export async function signIn(email: string, password = PASSWORD) {
	return api({
		method: 'POST',
		url: '/sessions/password',
		body: { email, password },
	})
}

export async function createSignedInUser(email?: string) {
	const user = await createUser({ email })
	const { body } = await signIn(user.email)

	return { user, token: body.token as string }
}

/** Organization with its owner and one member of each role. */
export async function createOrganization() {
	const owner = await createSignedInUser()
	const slug = `org-${randomUUID()}`

	const organization = await prisma.organization.create({
		data: {
			name: slug,
			slug,
			ownerId: owner.user.id,
			members: { create: { userId: owner.user.id, role: 'ADMIN' } },
		},
	})

	async function addMember(role: Role) {
		const member = await createSignedInUser()

		await prisma.member.create({
			data: { organizationId: organization.id, userId: member.user.id, role },
		})

		return member
	}

	return { organization, slug, owner, addMember }
}

export async function closeApi() {
	mock.restoreAll()
	await app.close()
	await prisma.$disconnect()
}
