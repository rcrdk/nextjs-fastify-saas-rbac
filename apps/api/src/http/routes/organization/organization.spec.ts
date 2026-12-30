import '@/test/setup-env'

import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, describe, it } from 'node:test'

import type { Role } from '@saas/auth'

import { prisma } from '@/lib/prisma'
import {
	api,
	closeApi,
	createOrganization,
	createSignedInUser,
	createUser,
	lastEmailTo,
	signIn,
	uniqueEmail,
} from '@/test/api'

after(closeApi)

describe('Organization owner', () => {
	it('should not be removed or changed by another administrator', async () => {
		const { slug, owner, addMember } = await createOrganization()
		const admin = await addMember('ADMIN')
		const { id } = await prisma.member.findFirstOrThrow({
			where: { userId: owner.user.id, organization: { slug } },
		})
		const url = `/organization/${slug}/members/${id}`

		const removal = await api({ method: 'DELETE', url, token: admin.token })
		const update = await api({
			method: 'PUT',
			url,
			token: admin.token,
			body: { role: 'MEMBER' },
		})
		const shutdown = await api({
			method: 'DELETE',
			url: `/organizations/${slug}`,
			token: admin.token,
		})

		assert.ok([400, 401].includes(removal.status))
		assert.ok([400, 401].includes(update.status))
		assert.equal(shutdown.status, 401)
	})

	it('should not transfer the organization to the same person', async () => {
		const { slug, owner } = await createOrganization()

		const { status } = await api({
			method: 'PATCH',
			url: `/organizations/${slug}/owner`,
			token: owner.token,
			body: { transferToUserId: owner.user.id, action: 'LEAVE' },
		})

		assert.equal(status, 400)
	})
})

describe('Access to an organization', () => {
	const allowed: Record<string, Role[]> = {
		'GET /organizations/:slug': ['ADMIN', 'MEMBER', 'BILLING'],
		'GET /organization/:slug/members': ['ADMIN', 'MEMBER', 'BILLING'],
		'GET /organization/:slug/projects': ['ADMIN', 'MEMBER', 'BILLING'],
		'GET /organization/:slug/invites': ['ADMIN'],
		'GET /organizations/:slug/billing': ['ADMIN', 'BILLING'],
	}

	for (const [route, roles] of Object.entries(allowed)) {
		it(`should allow only ${roles.join(', ')} in ${route}`, async () => {
			const { slug, addMember } = await createOrganization()
			const url = route.replace('GET ', '').replace(':slug', slug)

			for (const role of ['ADMIN', 'MEMBER', 'BILLING'] as const) {
				const { token } = await addMember(role)
				const { status } = await api({ method: 'GET', url, token })

				assert.equal(status, roles.includes(role) ? 200 : 401, role)
			}

			const outsider = await createSignedInUser()

			assert.equal(
				(await api({ method: 'GET', url, token: outsider.token })).status,
				401,
			)
			assert.equal((await api({ method: 'GET', url })).status, 401)
		})
	}
})

describe('Names without a valid address', () => {
	for (const name of ['日本語', '   ', '!!!']) {
		it(`should refuse "${name}" for organizations and projects`, async () => {
			const { slug, owner } = await createOrganization()

			const organization = await api({
				method: 'POST',
				url: '/organizations',
				token: owner.token,
				body: { name },
			})
			const project = await api({
				method: 'POST',
				url: `/organization/${slug}/projects`,
				token: owner.token,
				body: { name, description: 'Description' },
			})

			assert.equal(organization.status, 400)
			assert.equal(project.status, 400)
		})
	}
})

describe('Invites', () => {
	async function invite(email: string, role: Role = 'MEMBER') {
		const { slug, owner, organization } = await createOrganization()
		const { status, body } = await api({
			method: 'POST',
			url: `/organization/${slug}/invites`,
			token: owner.token,
			body: { email, role },
		})

		assert.equal(status, 201)

		return { organization, inviteId: body.inviteId as string }
	}

	function accept(inviteId: string, token: string) {
		return api({ method: 'POST', url: `/invites/${inviteId}/accept`, token })
	}

	it('should reach the account when the letter case is different', async () => {
		const guest = await createSignedInUser()
		const { inviteId } = await invite(guest.user.email.toUpperCase())

		assert.equal((await accept(inviteId, guest.token)).status, 204)
	})

	it('should be refused for another account', async () => {
		const { inviteId } = await invite(uniqueEmail())
		const stranger = await createSignedInUser()

		assert.equal((await accept(inviteId, stranger.token)).status, 400)
	})

	it('should be cleared when the person already is a member', async () => {
		const guest = await createSignedInUser()
		const { organization, inviteId } = await invite(guest.user.email, 'ADMIN')

		await prisma.member.create({
			data: { organizationId: organization.id, userId: guest.user.id },
		})

		assert.equal((await accept(inviteId, guest.token)).status, 204)
		assert.equal(await prisma.invite.count({ where: { id: inviteId } }), 0)

		const member = await prisma.member.findFirstOrThrow({
			where: { userId: guest.user.id, organizationId: organization.id },
		})

		assert.equal(member.role, 'MEMBER')
	})

	it('should not run HTML from the organization name in the e-mail', async () => {
		const email = uniqueEmail()
		const owner = await createSignedInUser()
		const name = `<a href="https://evil.test">Click ${randomUUID()}</a>`

		await api({
			method: 'POST',
			url: '/organizations',
			token: owner.token,
			body: { name },
		})

		const { slug } = await prisma.organization.findFirstOrThrow({
			where: { name },
		})

		await api({
			method: 'POST',
			url: `/organization/${slug}/invites`,
			token: owner.token,
			body: { email, role: 'ADMIN' },
		})

		const html = lastEmailTo(email)?.html ?? ''

		assert.ok(html.includes('&lt;a href=&quot;https://evil.test&quot;&gt;'))
		assert.ok(!html.includes('<a href="https://evil.test"'))
		assert.ok(html.includes('as administrator'))
	})
})

describe('Domain membership', () => {
	it('should start only after the e-mail is verified', async () => {
		const { organization } = await createOrganization()
		const domain = `${randomUUID()}.test`

		await prisma.organization.update({
			where: { id: organization.id },
			data: { domain, shouldAttachUsersByDomain: true },
		})

		const { id, email } = await createUser({
			email: uniqueEmail(domain),
			isVerified: false,
		})

		assert.equal((await signIn(email)).status, 400)
		assert.equal(await prisma.member.count({ where: { userId: id } }), 0)
	})
})
