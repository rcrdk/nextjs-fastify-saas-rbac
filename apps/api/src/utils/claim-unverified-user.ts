import { prisma } from '@/lib/prisma'

import { getDomainMembership } from './get-domain-membership'

interface ClaimUnverifiedUserParams {
	userId: string
	email: string
}

/**
 * Hands an unverified account to the person who proved to own its e-mail
 * through a provider. Credentials and sessions from before that proof end.
 */
export async function claimUnverifiedUser({
	userId,
	email,
}: ClaimUnverifiedUserParams) {
	const memberOn = await getDomainMembership({ userId, email })

	const [, , user] = await prisma.$transaction([
		prisma.account.deleteMany({ where: { userId } }),
		prisma.token.deleteMany({ where: { userId } }),
		prisma.user.update({
			where: { id: userId },
			data: {
				passwordHash: null,
				sessionVersion: { increment: 1 },
				emailValidatedAt: new Date(),
				memberOn,
			},
		}),
	])

	return user
}
