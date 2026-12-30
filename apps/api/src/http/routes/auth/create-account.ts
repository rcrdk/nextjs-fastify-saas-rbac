import { hash } from 'bcryptjs'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { accountExistsEmail } from '@/http/emails/account-exists-email'
import { verifyAccountEmail } from '@/http/emails/verify-account-email'
import { prisma } from '@/lib/prisma'
import { emailSchema } from '@/schemas/email-schema'
import { validateStrongPasswordSchema } from '@/schemas/validate-strong-password-schema'
import { emailRateLimit } from '@/utils/rate-limit'

export async function createAccount(app: FastifyInstance) {
	app.withTypeProvider<ZodTypeProvider>().post(
		'/users',
		{
			config: emailRateLimit,
			schema: {
				tags: ['Auth'],
				summary: 'Create a new account.',
				body: z
					.object({
						name: z.string(),
						email: emailSchema,
						password: z.string(),
					})
					.superRefine(validateStrongPasswordSchema),
				response: {
					201: z.null(),
				},
			},
		},
		async (request, reply) => {
			const { email, name, password } = request.body

			const passwordHash = await hash(password, 8)

			const existingUser = await prisma.user.findUnique({
				where: {
					email,
				},
			})

			// The answer never tells whether the e-mail already has an account
			if (existingUser?.emailValidatedAt) {
				await accountExistsEmail({ name: existingUser.name, email }).catch(
					console.error,
				)

				return reply.status(201).send(null)
			}

			// Nobody proved to own an unverified account, so the last sign-up wins.
			// The filter keeps an account that is verified in the meantime.
			const user = await prisma.user.upsert({
				where: { email, emailValidatedAt: null },
				create: { name, email, passwordHash },
				update: { name, passwordHash, tokens: { deleteMany: {} } },
			})

			const { id: code } = await prisma.token.create({
				data: {
					userId: user.id,
					type: 'EMAIL_VALIDATION',
				},
			})

			// The code can be sent again from the verification page
			await verifyAccountEmail({ name, email, code }).catch(console.error)

			return reply.status(201).send(null)
		},
	)
}
