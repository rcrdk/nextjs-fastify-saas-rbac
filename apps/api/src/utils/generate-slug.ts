import { errors } from '@/errors/messages'
import { BadRequestError } from '@/http/routes/_errors/bad-request-error'

/** Refuses names without letters or numbers, which would have no address. */
export function generateSlug(text: string) {
	const slug = text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9 -]/g, '')
		.replace(/[\s-]+/g, '-')
		.replace(/^-|-$/g, '')

	if (!slug) {
		throw new BadRequestError(errors.api.INVALID_NAME)
	}

	return slug
}
