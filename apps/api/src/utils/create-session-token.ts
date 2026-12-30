import type { User } from '@prisma/client'
import type { FastifyReply } from 'fastify'

/**
 * The session version ties the token to the current password. Incrementing it
 * on the user ends every open session.
 */
export function createSessionToken(
	reply: FastifyReply,
	user: Pick<User, 'id' | 'sessionVersion'>,
) {
	return reply.jwtSign(
		{ sub: user.id, sessionVersion: user.sessionVersion },
		{ expiresIn: '7d' },
	)
}
