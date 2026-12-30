import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { errors } from '@/errors/messages'
import { changeAccountEmail } from '@/http/emails/change-account-email'
import { auth } from '@/http/middlewares/auth'
import { prisma } from '@/lib/prisma'
import { emailSchema } from '@/schemas/email-schema'
import { userEmailRateLimit } from '@/utils/rate-limit'

import { BadRequestError } from '../_errors/bad-request-error'

export async function updateAccount(app: FastifyInstance) {
	app
		.withTypeProvider<ZodTypeProvider>()
		.register(auth)
		.put(
			'/users',
			{
				config: userEmailRateLimit,
				schema: {
					tags: ['Account'],
					summary: 'Update account informations.',
					security: [{ bearerAuth: [] }],
					body: z.object({
						name: z.string(),
						email: emailSchema,
					}),
				},
			},
			async (request, reply) => {
				const userId = await request.getCurrentUserId()
				const { email: newEmail, name } = request.body

				const userWithSameEmail = await prisma.user.findFirst({
					where: {
						email: newEmail,
						id: {
							not: userId,
						},
					},
				})

				if (userWithSameEmail) {
					throw new BadRequestError(errors.user.ALREADY_EXISTS)
				}

				const currentUser = await prisma.user.findUnique({
					where: {
						id: userId,
					},
				})

				if (!currentUser) {
					throw new BadRequestError(errors.user.NOT_FOUND)
				}

				const { email: currentEmail } = currentUser

				if (currentEmail !== newEmail) {
					const [, { id: verificationCode }] = await prisma.$transaction([
						prisma.token.deleteMany({
							where: {
								userId,
								type: 'EMAIL_CHANGE_VALIDATION',
							},
						}),
						prisma.token.create({
							data: {
								userId,
								type: 'EMAIL_CHANGE_VALIDATION',
								payload: newEmail,
							},
						}),
					])

					try {
						await changeAccountEmail({
							name,
							oldEmail: currentEmail,
							newEmail,
							code: verificationCode,
						})
					} catch {
						throw new BadRequestError(errors.services.SEND_EMAIL)
					}
				}

				await prisma.user.update({
					where: {
						id: userId,
					},
					data: {
						name,
					},
				})

				reply.status(204).send()
			},
		)
}
