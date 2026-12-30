import { env } from '@saas/env'
import { cookies } from 'next/headers'

const SESSION_COOKIE = '@SAAS:token'
const SEVEN_DAYS_IN_SECONDS = 60 * 60 * 24 * 7

export async function getSessionToken() {
	const cookieStore = await cookies()

	return cookieStore.get(SESSION_COOKIE)?.value
}

export async function setSessionToken(token: string) {
	const cookieStore = await cookies()

	cookieStore.set(SESSION_COOKIE, token, {
		httpOnly: true,
		// "strict" would drop the session when arriving from an e-mail link
		sameSite: 'lax',
		secure: env.NEXT_PUBLIC_URL.startsWith('https://'),
		maxAge: SEVEN_DAYS_IN_SECONDS,
		path: '/',
	})
}

export async function deleteSessionToken() {
	const cookieStore = await cookies()

	cookieStore.delete(SESSION_COOKIE)
}
