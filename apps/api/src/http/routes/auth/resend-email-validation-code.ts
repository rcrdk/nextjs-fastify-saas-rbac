import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { errors } from '@/errors/messages'
import { verifyAccountEmail } from '@/http/emails/verify-account-email'
import { prisma } from '@/lib/prisma'
import { emailSchema } from '@/schemas/email-schema'
import { emailRateLimit } from '@/utils/rate-limit'

import { BadRequestError } from '../_errors/bad-request-error'

export async function resendEmailValidationCode(app: FastifyInstance) {
	app.withTypeProvider<ZodTypeProvider>().post(
		'/users/resend-email-validation-code',
		{
			config: emailRateLimit,
			schema: {
				tags: ['Auth'],
				summary: 'Resend a validation code by e-mail.',
				body: z.object({
					email: emailSchema,
				}),
				response: {
					200: z.null(),
				},
			},
		},
		async (request, reply) => {
			const { email } = request.body

			const userFromEmail = await prisma.user.findFirst({
				where: {
					email,
					emailValidatedAt: {
						equals: null,
					},
				},
			})

			if (!userFromEmail) {
				return reply.status(200).send(null)
			}

			const { id: validationCode } = await prisma.token.create({
				data: {
					type: 'EMAIL_VALIDATION',
					userId: userFromEmail.id,
				},
			})

			try {
				await verifyAccountEmail({
					name: userFromEmail.name,
					email,
					code: validationCode,
				})
			} catch {
				throw new BadRequestError(errors.services.SEND_EMAIL)
			}

			return reply.status(200).send(null)
		},
	)
}
