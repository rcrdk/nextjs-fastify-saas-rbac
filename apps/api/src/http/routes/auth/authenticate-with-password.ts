import { compare } from 'bcryptjs'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { errors } from '@/errors/messages'
import { prisma } from '@/lib/prisma'
import { emailSchema } from '@/schemas/email-schema'
import { createSessionToken } from '@/utils/create-session-token'
import { passwordRateLimit } from '@/utils/rate-limit'

import { BadRequestError } from '../_errors/bad-request-error'

export async function authenticateWithPassword(app: FastifyInstance) {
	app.withTypeProvider<ZodTypeProvider>().post(
		'/sessions/password',
		{
			config: passwordRateLimit,
			schema: {
				tags: ['Auth'],
				summary: 'Authenticate with e-mail and password.',
				body: z.object({
					email: emailSchema,
					password: z.string(),
				}),
				response: {
					201: z.object({
						token: z.string(),
					}),
				},
			},
		},
		async (request, reply) => {
			const { email, password } = request.body

			const userFromEmail = await prisma.user.findUnique({
				where: { email },
			})

			if (!userFromEmail) {
				throw new BadRequestError(errors.auth.INVALID_CREDENTIALS)
			}

			if (userFromEmail.passwordHash === null) {
				throw new BadRequestError(errors.auth.NOT_PASSWORD_FOUND)
			}

			const isPasswordValid = await compare(
				password,
				userFromEmail.passwordHash,
			)

			if (!isPasswordValid) {
				throw new BadRequestError(errors.auth.INVALID_CREDENTIALS)
			}

			if (!userFromEmail.emailValidatedAt) {
				throw new BadRequestError(errors.auth.UNVERIFIED_EMAIL)
			}

			const token = await createSessionToken(reply, userFromEmail)

			return reply.status(201).send({
				token,
			})
		},
	)
}
