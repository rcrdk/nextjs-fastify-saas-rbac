import { HTTPError } from 'ky'
import { cookies } from 'next/headers'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { isAuthenticated } from '@/auth'
import { consumeOAuthState } from '@/auth/oauth'
import { setSessionToken } from '@/auth/session'
import { connectGithub } from '@/http/account/providers/connect-github'
import { signInWithGithub } from '@/http/auth/sign-in-with-github'
import { acceptInvite } from '@/http/invites/accept-invite'
import { errors } from '@/messages/error'
import { success } from '@/messages/success'

export async function GET(request: NextRequest) {
	const searchParams = request.nextUrl.searchParams
	const code = searchParams.get('code')

	const cookieStore = await cookies()

	if (!code) {
		return NextResponse.json(
			{ message: 'GitHub OAuth code was not found' },
			{ status: 400 },
		)
	}

	const isStateValid = await consumeOAuthState(searchParams.get('state'))

	if (!isStateValid) {
		return NextResponse.json(
			{ message: errors.auth.INVALID_OAUTH_STATE },
			{ status: 400 },
		)
	}

	const hasAuthUser = await isAuthenticated()

	if (hasAuthUser) {
		try {
			await connectGithub({ code })

			cookieStore.set(
				'@SAAS:providerConnected',
				success.ACCOUNT_CONNECTED_GITHUB,
				{
					expires: new Date().getTime() + (60 * 1000) / 6, // 10s
				},
			)
		} catch (error) {
			if (error instanceof HTTPError) {
				const { message } = await error.response.json()

				cookieStore.set('@SAAS:providerError', message, {
					expires: new Date().getTime() + (60 * 1000) / 6, // 10s
				})
			} else {
				cookieStore.set('@SAAS:providerError', errors.app.UNEXPECTED, {
					expires: new Date().getTime() + (60 * 1000) / 6, // 10s
				})
			}
		}

		const redirectCurrentUser = request.nextUrl.clone()
		redirectCurrentUser.pathname = '/account/settings'
		redirectCurrentUser.search = ''

		return NextResponse.redirect(redirectCurrentUser)
	}

	try {
		const { token } = await signInWithGithub({ code })

		await setSessionToken(token)
	} catch (error) {
		if (!(error instanceof HTTPError)) throw error

		const { message } = await error.response.json()

		return NextResponse.json({ message }, { status: error.response.status })
	}

	const inviteId = cookieStore.get('@SAAS:inviteId')?.value

	if (inviteId) {
		try {
			await acceptInvite({ inviteId })
			cookieStore.delete('@SAAS:inviteId')
		} catch {}
	}

	const redirectNewUser = request.nextUrl.clone()
	redirectNewUser.pathname = '/'
	redirectNewUser.search = ''

	return NextResponse.redirect(redirectNewUser)
}
