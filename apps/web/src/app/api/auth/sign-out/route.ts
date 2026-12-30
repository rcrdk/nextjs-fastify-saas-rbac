import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { deleteSessionToken } from '@/auth/session'

export async function GET(request: NextRequest) {
	const redirectURL = request.nextUrl.clone()
	redirectURL.pathname = '/auth/sign-in'

	await deleteSessionToken()

	return NextResponse.redirect(redirectURL)
}
