import { prisma } from '@/lib/prisma'

import { getDomainMembership } from './get-domain-membership'

interface ClaimUnverifiedUserParams {
	userId: string
	email: string
}

/**
 * Hands an unverified account to the person who proved to own its e-mail
 * through a provider. Credentials set before that proof are removed.
 */
export async function claimUnverifiedUser({
	userId,
	email,
}: ClaimUnverifiedUserParams) {
	const memberOn = await getDomainMembership({ userId, email })

	await prisma.$transaction([
		prisma.account.deleteMany({ where: { userId } }),
		prisma.token.deleteMany({ where: { userId } }),
		prisma.user.update({
			where: { id: userId },
			data: {
				passwordHash: null,
				emailValidatedAt: new Date(),
				memberOn,
			},
		}),
	])
}
