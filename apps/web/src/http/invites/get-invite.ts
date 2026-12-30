import type { Role } from '@saas/auth'
import { HTTPError } from 'ky'

import { API } from '@/lib/api-client'

interface GetInviteRequest {
	inviteId: string
}

interface GetInviteResponse {
	invite: {
		id: string
		email: string
		role: Role
		createdAt: string
		author: {
			id: string
			name: string | null
			avatarUrl: string | null
			email: string
		} | null
		organization: {
			name: string
		}
	}
}

export async function getInvite({ inviteId }: GetInviteRequest) {
	try {
		const result = await API.get(
			`invites/${inviteId}`,
		).json<GetInviteResponse>()

		return result
	} catch (error) {
		const isMissing =
			error instanceof HTTPError && error.response.status === 400

		if (isMissing) return { invite: null }

		throw error
	}
}
