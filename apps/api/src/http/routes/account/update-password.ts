import { compare, hash } from 'bcryptjs'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { errors } from '@/errors/messages'
import { auth } from '@/http/middlewares/auth'
import { prisma } from '@/lib/prisma'
import { validateStrongPasswordSchema } from '@/schemas/validate-strong-password-schema'
import { createSessionToken } from '@/utils/create-session-token'
import { currentPasswordRateLimit } from '@/utils/rate-limit'

import { BadRequestError } from '../_errors/bad-request-error'

export async function updatePassword(app: FastifyInstance) {
	app
		.withTypeProvider<ZodTypeProvider>()
		.register(auth)
		.patch(
			'/users/passwords',
			{
				config: currentPasswordRateLimit,
				schema: {
					tags: ['Account'],
					summary:
						'Update or create account password. Ends all sessions and returns a new token.',
					security: [{ bearerAuth: [] }],
					body: z
						.object({
							currentPassword: z.string().nullish(),
							password: z.string(),
						})
						.superRefine(validateStrongPasswordSchema),
					response: {
						200: z.object({
							token: z.string(),
						}),
					},
				},
			},
			async (request, reply) => {
				const userId = await request.getCurrentUserId()
				const { currentPassword, password: newPassword } = request.body

				const user = await prisma.user.findUnique({
					where: {
						id: userId,
					},
				})

				if (!user) {
					throw new BadRequestError(errors.auth.INVALID_CREDENTIALS)
				}

				if (user.passwordHash) {
					if (!currentPassword) {
						throw new BadRequestError(errors.auth.INVALID_CREDENTIALS)
					}

					const isPasswordValid = await compare(
						currentPassword,
						user.passwordHash,
					)

					if (!isPasswordValid) {
						throw new BadRequestError(errors.auth.INVALID_CREDENTIALS)
					}
				}

				const hashedPassword = await hash(newPassword, 8)

				const updatedUser = await prisma.user.update({
					where: {
						id: user.id,
					},
					data: {
						passwordHash: hashedPassword,
						sessionVersion: { increment: 1 },
					},
				})

				const token = await createSessionToken(reply, updatedUser)

				return reply.status(200).send({ token })
			},
		)
}
