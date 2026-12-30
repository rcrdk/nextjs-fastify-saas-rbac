import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { isAuthenticated } from '@/auth'

export const metadata: Metadata = {
	title: {
		template: '%s | Next.js + RBAC',
		default: 'Dashboard',
	},
}

type AppLayoutProps = Readonly<{
	children: React.ReactNode
	dialog: React.ReactNode
}>

export default async function AppLayout({ children, dialog }: AppLayoutProps) {
	if (!(await isAuthenticated())) {
		redirect('/auth/sign-in')
	}

	return (
		<>
			{children}
			{dialog}
		</>
	)
}
