/* eslint-disable prettier/prettier */
import { env } from '@saas/env'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const OAUTH_STATE_COOKIE = '@SAAS:oauthState'

async function createOAuthState() {
	const state = crypto.randomUUID()
	const cookieStore = await cookies()

	cookieStore.set(OAUTH_STATE_COOKIE, state, {
		httpOnly: true,
		// "strict" would not send the cookie when the provider redirects back
		sameSite: 'lax',
		secure: env.NEXT_PUBLIC_URL.startsWith('https://'),
		maxAge: 60 * 10, // 10min
		path: '/',
	})

	return state
}

/**
 * Checks that the callback belongs to a sign-in started in this browser.
 * Each state can be used only once.
 */
export async function consumeOAuthState(state: string | null) {
	const cookieStore = await cookies()
	const expectedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value

	cookieStore.delete(OAUTH_STATE_COOKIE)

	return !!expectedState && state === expectedState
}

export async function redirectToGitHub() {
	const githubSignInUrl = new URL('login/oauth/authorize', 'https://github.com')

	githubSignInUrl.searchParams.set('client_id', env.GITHUB_OAUTH_CLIENT_ID)
	githubSignInUrl.searchParams.set('scope', 'user')
	githubSignInUrl.searchParams.set('redirect_uri', env.GITHUB_OAUTH_CLIENT_REDIRECT_URI)
	githubSignInUrl.searchParams.set('state', await createOAuthState())

	redirect(githubSignInUrl.toString())
}

export async function redirectToGoogle() {
	const googleSignInUrl = new URL('o/oauth2/v2/auth', 'https://accounts.google.com')

	googleSignInUrl.searchParams.set('client_id', env.GOOGLE_OAUTH_CLIENT_ID)
	googleSignInUrl.searchParams.set('redirect_uri', env.GOOGLE_OAUTH_CLIENT_REDIRECT_URI)
	googleSignInUrl.searchParams.set('response_type', env.GOOGLE_OAUTH_CLIENT_RESPONSE_TYPE)
	googleSignInUrl.searchParams.set('scope', env.GOOGLE_OAUTH_CLIENT_SCOPE)
	googleSignInUrl.searchParams.set('prompt', 'consent')
	googleSignInUrl.searchParams.set('access_type', 'offline')
	googleSignInUrl.searchParams.set('state', await createOAuthState())

	redirect(googleSignInUrl.toString())
}
