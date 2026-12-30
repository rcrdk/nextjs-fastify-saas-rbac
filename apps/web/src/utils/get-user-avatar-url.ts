import { createHash } from 'node:crypto'

import { getAvatarUrl } from './get-avatar-url'

/** Falls back to Gravatar. Works only on the server. */
export function getUserAvatarUrl(avatarUrl?: string | null, email?: string) {
	if (avatarUrl || !email) return getAvatarUrl(avatarUrl)

	const hashedEmail = createHash('md5').update(email).digest('hex')

	return `https://www.gravatar.com/avatar/${hashedEmail}?d=404`
}
