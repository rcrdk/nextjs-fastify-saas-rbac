import { IconHome } from '@tabler/icons-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'

export default function InviteNotFound() {
	return (
		<div className="flex min-h-svh flex-col items-center justify-center px-4 py-6">
			<div className="flex w-full max-w-sm flex-col space-y-6 text-center">
				<h1 className="text-lg font-medium">Invite not found</h1>

				<p className="text-balance leading-relaxed text-muted-foreground">
					This invite was already used, was revoked, or does not exist. Ask who
					invited you to send a new one.
				</p>

				<Button variant="outline" className="w-full gap-2" asChild>
					<Link href="/">
						<IconHome size={20} />
						Return to dashboard
					</Link>
				</Button>
			</div>
		</div>
	)
}
