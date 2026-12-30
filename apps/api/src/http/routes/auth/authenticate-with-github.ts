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

export async function authenticateWithGitHub(app: FastifyInstance) {
	app.withTypeProvider<ZodTypeProvider>().post(
		'/sessions/github',
		{
			schema: {
				tags: ['Auth'],
				summary: 'Authenticate with GitHub.',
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
			const githubOAuthURL = new URL('https://github.com/login/oauth/access_token')

			githubOAuthURL.searchParams.set('client_id', env.GITHUB_OAUTH_CLIENT_ID)
			githubOAuthURL.searchParams.set('client_secret', env.GITHUB_OAUTH_CLIENT_SECRET)
			githubOAuthURL.searchParams.set('redirect_uri', env.GITHUB_OAUTH_CLIENT_REDIRECT_URI)
			githubOAuthURL.searchParams.set('code', code)

			const githubAccessTokenResponse = await fetch(githubOAuthURL, {
				method: 'POST',
				headers: {
					Accept: 'application/json',
				},
			})

			const githubAccessTokenData = await githubAccessTokenResponse.json()

			const githubAccessToken = z
				.object({
					access_token: z.string(),
					token_type: z.literal('bearer'),
					scope: z.string(),
				})
				.safeParse(githubAccessTokenData)

			if (!githubAccessToken.success) {
				throw new BadRequestError(errors.auth.INVALID_PROVIDER_CODE)
			}
			
			/**
			* Fetch
			*/
			const githubUserResponse = await fetch('https://api.github.com/user', {
				method: 'GET',
				headers: {
					Authorization: `Bearer ${githubAccessToken.data.access_token}`,
				},
			})

			const githubUserData = await githubUserResponse.json()

			const {
				id: githubId,
				name,
				email,
				avatar_url: avatarUrl,
			} = z
				.object({
					id: z.coerce.number().int().transform(String),
					avatar_url: z.string().url(),
					name: z.string().nullable(),
					email: emailSchema.nullable(),
				})
				.parse(githubUserData)

			/**
			 * Actions
			 */
			if (email === null) {
				throw new BadRequestError(errors.auth.GITHUB_EMAIL_NOT_FOUND)
			}

			const connectedAccount = await prisma.account.findUnique({
				where: {
					provider_providerAccountId: {
						provider: 'GITHUB',
						providerAccountId: githubId,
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
						provider: 'GITHUB',
						userId: user.id,
					},
				},
			})

			if (!account) {
				await prisma.account.create({
					data: {
						provider: 'GITHUB',
						providerAccountId: githubId,
						userId: user.id,
					},
				})
			}

			const token = await createSessionToken(reply, user)

			return reply.status(201).send({ token })
		},
	)
}
