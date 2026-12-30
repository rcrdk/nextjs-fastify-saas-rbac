import { prisma } from '@/lib/prisma'

interface GetDomainMembershipParams {
	userId: string
	email: string
}

/**
 * Nested write that adds a user to the organization that owns the e-mail domain.
 * Use it only after the e-mail is verified.
 */
export async function getDomainMembership({
	userId,
	email,
}: GetDomainMembershipParams) {
	const organization = await prisma.organization.findFirst({
		where: {
			domain: email.split('@').at(1),
			shouldAttachUsersByDomain: true,
		},
	})

	if (!organization) return undefined

	return {
		connectOrCreate: {
			where: {
				organizationId_userId: {
					organizationId: organization.id,
					userId,
				},
			},
			create: {
				organizationId: organization.id,
			},
		},
	}
}
