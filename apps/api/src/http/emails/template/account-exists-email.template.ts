import { html } from '@/utils/html'

interface AccountExistsEmailTemplateParams {
	name: string | null
	link: string
}

export function accountExistsEmailTemplate({
	name,
	link,
}: AccountExistsEmailTemplateParams) {
	return html`
		<p
			style="margin:0 0 0.25rem;line-height:1.5;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:14px;"
		>
			Hi, ${name ? name.split(' ').at(0) + '!' : ''}
		</p>
		<p
			style="margin:0 0 1rem;line-height:1.5;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:14px;"
		>
			Someone tried to create an account with your e-mail address, but you
			already have one. Nothing was changed.
		</p>
		<p
			style="margin:0 0 1rem;line-height:1.5;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:14px;"
		>
			<a href="${link}" style="text-decoration:underline;color:currentColor;"
				>Sign in to your account</a
			>. If you forgot your password, you can reset it from there.
		</p>
		<p
			style="margin:0 0 1rem;line-height:1.5;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:14px;"
		>
			If this was not you, you can safely ignore this email.
		</p>
		<p
			style="margin:0 0 0.25rem;line-height:1.5;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:14px;"
		>
			Thanks.
		</p>
	`
}
