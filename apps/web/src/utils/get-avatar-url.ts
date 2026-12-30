import { env } from '@saas/env'

export function getAvatarUrl(avatarUrl?: string | null) {
	return avatarUrl?.replace('{AWS}', env.NEXT_PUBLIC_CLOUDFLARE_URL)
}
