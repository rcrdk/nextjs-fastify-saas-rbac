import { env } from '@saas/env'
import type Mail from 'nodemailer/lib/mailer'

import { emailService } from '@/lib/mail'

import { accountExistsEmailTemplate } from './template/account-exists-email.template'

interface AccountExistsEmailParams {
	name: string | null
	email: string
}

export async function accountExistsEmail({
	name,
	email,
}: AccountExistsEmailParams) {
	const htmlTemplate = accountExistsEmailTemplate({
		name,
		link: `${env.NEXT_PUBLIC_URL}/auth/sign-in`,
	})

	const emailOptions: Mail.Options = {
		from: env.MAIL_SMTP_EMAIL,
		to: email,
		subject: 'You Already Have an Account',
		html: htmlTemplate,
	}

	await emailService.sendMail(emailOptions)
}
