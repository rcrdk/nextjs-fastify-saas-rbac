import type { FastifyInstance } from 'fastify'
import fastifyPlugin from 'fastify-plugin'

import { errors } from '@/errors/messages'
import { prisma } from '@/lib/prisma'

import { UnauthorizedError } from '../routes/_errors/unauthorized-error'

interface SessionToken {
	sub: string
	sessionVersion: number
}

export const auth = fastifyPlugin(async (app: FastifyInstance) => {
	app.addHook('preHandler', async (request) => {
		let currentUserId: Promise<string> | undefined

		async function verifySession() {
			const { sub, sessionVersion } = await request
				.jwtVerify<SessionToken>()
				.catch(() => {
					throw new UnauthorizedError(errors.auth.INVALID_TOKEN)
				})

			const user = await prisma.user.findUnique({
				where: { id: sub },
				select: { sessionVersion: true },
			})

			if (!user || user.sessionVersion !== sessionVersion) {
				throw new UnauthorizedError(errors.auth.INVALID_TOKEN)
			}

			return sub
		}

		// Routes ask for the user more than once, so the result is reused
		request.getCurrentUserId = () => (currentUserId ??= verifySession())

		request.getCurrentUserMembership = async (slug: string) => {
			const userId = await request.getCurrentUserId()

			const member = await prisma.member.findFirst({
				where: {
					userId,
					organization: {
						slug,
					},
				},
				include: {
					organization: true,
				},
			})

			if (!member) {
				throw new UnauthorizedError(errors.organizations.members.CANNOT_ACCESS)
			}

			const { organization, ...membership } = member

			return {
				organization,
				membership,
			}
		}
	})
})
