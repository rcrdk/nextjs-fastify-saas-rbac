import { API } from '@/lib/api-client'

interface updateAccountPasswordRequest {
	currentPassword?: string | null
	newPassword: string
}

interface updateAccountPasswordResponse {
	token: string
}

export async function updateAccountPassword({
	currentPassword,
	newPassword,
}: updateAccountPasswordRequest): Promise<updateAccountPasswordResponse> {
	const result = await API.patch('users/passwords', {
		json: { currentPassword, password: newPassword },
	}).json<updateAccountPasswordResponse>()

	return result
}
