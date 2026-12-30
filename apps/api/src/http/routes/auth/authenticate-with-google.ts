/* eslint-disable prettier/prettier */
import { env } from '@saas/env'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { errors } from '@/errors/messages'
import { prisma } from '@/lib/prisma'
import { emailSchema } from '@/schemas/email-schema'
import { claimUnverifiedUser } from '@/utils/claim-unverified-user'
import { createSessionToken } from '@/utils/create-session-token'

import { BadRequestError } from '../_errors/bad-request-error'

export async function authenticateWithGoogle(app: FastifyInstance) {
	app.withTypeProvider<ZodTypeProvider>().post(
		'/sessions/google',
		{
			schema: {
				tags: ['Auth'],
				summary: 'Authenticate with Google.',
				body: z.object({
					code: z.string(),
				}),
				response: {
					201: z.object({
						token: z.string(),
					}),
				},
			},
		},
		async (request, reply) => {
			const { code } = request.body

			/**
			 * Authorize
			 */
			const googleOAuthURL = new URL('token', 'https://oauth2.googleapis.com')

			googleOAuthURL.searchParams.set('code', code)
			googleOAuthURL.searchParams.set('client_id', env.GOOGLE_OAUTH_CLIENT_ID)
			googleOAuthURL.searchParams.set('client_secret', env.GOOGLE_OAUTH_CLIENT_SECRET)
			googleOAuthURL.searchParams.set('redirect_uri', env.GOOGLE_OAUTH_CLIENT_REDIRECT_URI)
			googleOAuthURL.searchParams.set('grant_type', 'authorization_code') 

			const googleAccessTokenResponse = await fetch(googleOAuthURL, {
				method: 'POST',
				headers: {
					Accept: 'application/json',
				},
			})

			const googleAccessTokenData = await googleAccessTokenResponse.json()

			const googleAccessToken = z
				.object({
					access_token: z.string(),
					expires_in: z.coerce.number().int(),
					refresh_token: z.string(),
					scope: z.string(),
					token_type: z.literal('Bearer'),
					id_token: z.string(),
				})
				.safeParse(googleAccessTokenData)

			if (!googleAccessToken.success) {
				throw new BadRequestError(errors.auth.INVALID_PROVIDER_CODE)
			}
			
			/**
			 * Fetch
			 */
			const googleUserInfoURL = new URL('oauth2/v3/userinfo', 'https://www.googleapis.com')
			googleUserInfoURL.searchParams.set('access_token', googleAccessToken.data.access_token)
			
			const githubUserResponse = await fetch(googleUserInfoURL, {
				method: 'GET',
			})

			const githubUserData = await githubUserResponse.json()

			const {
				sub: googleId,
				name,
				email,
				email_verified: isEmailVerified,
				picture: avatarUrl,
			} = z
				.object({
					sub: z.string(),
					name: z.string(),
					given_name: z.string(),
					picture: z.string(),
					email: emailSchema,
					email_verified: z.boolean(),
				})
				.parse(githubUserData)

			/**
			 * Actions
			 */
			const connectedAccount = await prisma.account.findUnique({
				where: {
					provider_providerAccountId: {
						provider: 'GOOGLE',
						providerAccountId: googleId,
					},
				},
				include: { user: true },
			})

			/**
			 * If account already connected, sign-in
			 */
			if (connectedAccount) {
				const token = await createSessionToken(reply, connectedAccount.user)

				return reply.status(201).send({ token })
			}

			if (!isEmailVerified) {
				throw new BadRequestError(errors.auth.GOOGLE_EMAIL_NOT_VERIFIED)
			}

			/**
			 * If account not connected, sign-in
			 */
			let user = await prisma.user.findUnique({
				where: { email },
			})

			if (!user) {
				user = await prisma.user.create({
					data: {
						name,
						email,
						emailValidatedAt: new Date(),
						avatarUrl,
					},
				})
			}

			if (!user.emailValidatedAt) {
				user = await claimUnverifiedUser({ userId: user.id, email })
			}

			const account = await prisma.account.findUnique({
				where: {
					provider_userId: {
						provider: 'GOOGLE',
						userId: user.id,
					},
				},
			})

			if (!account) {
				await prisma.account.create({
					data: {
						provider: 'GOOGLE',
						providerAccountId: googleId,
						userId: user.id,
					},
				})
			}

			const token = await createSessionToken(reply, user)

			return reply.status(201).send({ token })
		},
	)
}
