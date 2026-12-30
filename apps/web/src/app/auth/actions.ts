'use server'

import { redirectToGitHub, redirectToGoogle } from '@/auth/oauth'

export async function signInWithGitHubAction() {
	await redirectToGitHub()
}

export async function signInWithGoogleAction() {
	await redirectToGoogle()
}
