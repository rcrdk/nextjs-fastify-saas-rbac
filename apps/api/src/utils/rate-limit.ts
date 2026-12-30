import type { RateLimitOptions } from '@fastify/rate-limit'
import type { FastifyRequest } from 'fastify'
import { z } from 'zod'

import { emailSchema } from '@/schemas/email-schema'

const TIME_WINDOW = '15 minutes'
const MAX_PASSWORD_ATTEMPTS = 10
const MAX_EMAILS_TO_ONE_ADDRESS = 5
const MAX_EMAILS_FROM_ONE_USER = 30

const bodySchema = z.object({ email: emailSchema })

// The web app calls the API from its server, so everyone shares its IP. The
// limits count by e-mail or by user instead.
const getEmailKey = (request: FastifyRequest) =>
	bodySchema.parse(request.body).email

const getUserKey = (request: FastifyRequest) => request.getCurrentUserId()

// Runs after validation and after the session is available
const createRateLimit = (
	max: number,
	keyGenerator: RateLimitOptions['keyGenerator'],
) => ({
	rateLimit: {
		max,
		timeWindow: TIME_WINDOW,
		hook: 'preHandler',
		keyGenerator,
	} satisfies RateLimitOptions,
})

export const passwordRateLimit = createRateLimit(
	MAX_PASSWORD_ATTEMPTS,
	getEmailKey,
)

export const currentPasswordRateLimit = createRateLimit(
	MAX_PASSWORD_ATTEMPTS,
	getUserKey,
)

export const emailRateLimit = createRateLimit(
	MAX_EMAILS_TO_ONE_ADDRESS,
	getEmailKey,
)

export const userEmailRateLimit = createRateLimit(
	MAX_EMAILS_FROM_ONE_USER,
	getUserKey,
)
