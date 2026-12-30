import { randomUUID } from 'node:crypto'

import { organizationSchema } from '@saas/auth'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import z from 'zod'

import { errors } from '@/errors/messages'
import { prisma } from '@/lib/prisma'
import { getUserPermissions } from '@/utils/get-user-permissions'

import { auth } from '../../middlewares/auth'
import { UnauthorizedError } from '../_errors/unauthorized-error'

export async function removeDomain(app: FastifyInstance) {
	app
		.withTypeProvider<ZodTypeProvider>()
		.register(auth)
		.delete(
			'/organization/:slug/domain',
			{
				schema: {
					tags: ['Organizations'],
					summary: 'Delete a domain from a organization.',
					security: [{ bearerAuth: [] }],
					params: z.object({
						slug: z.string(),
					}),
					response: {
						204: z.null(),
					},
				},
			},
			async (request, reply) => {
				const { slug: organizationSlug } = request.params

				const userId = await request.getCurrentUserId()
				const { membership, organization } =
					await request.getCurrentUserMembership(organizationSlug)

				const authOrganization = organizationSchema.parse(organization)

				const { cannot } = getUserPermissions(userId, membership.role)

				if (cannot('update', authOrganization)) {
					throw new UnauthorizedError(errors.organizations.entity.CANNOT_UPDATE)
				}

				await prisma.organization.update({
					where: {
						id: organization.id,
					},
					data: {
						domain: null,
						domainValidatedAt: null,
						domainValidationId: randomUUID(),
					},
				})

				reply.status(204).send(null)
			},
		)
}
