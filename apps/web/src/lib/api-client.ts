import { env } from '@saas/env'
import ky from 'ky'

import { getSessionToken } from '@/auth/session'

/** Works only on the server: the browser cannot read the session. */
export const API = ky.create({
	prefixUrl: env.NEXT_PUBLIC_API_URL,
	hooks: {
		beforeRequest: [
			async (request) => {
				const token = await getSessionToken()

				if (token) {
					request.headers.set('Authorization', `Bearer ${token}`)
				}
			},
		],
	},
})
