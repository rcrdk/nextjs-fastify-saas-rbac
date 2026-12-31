import type { CreateAbility, MongoAbility } from '@casl/ability'
import { AbilityBuilder, createMongoAbility } from '@casl/ability'
import type { z } from 'zod'

import { errors } from './messages/error'
import type { User } from './models/user'
import { permissions } from './permissions'
import type { billingSubject } from './subjects/billing'
import type { inviteSubject } from './subjects/invite'
import type { organizationSubject } from './subjects/organization'
import type { projectSubject } from './subjects/project'
import type { userSubject } from './subjects/user'

export * from './models/organization'
export * from './models/project'
export * from './models/user'
export * from './roles'

type AppAbilities =
	| z.infer<typeof userSubject>
	| z.infer<typeof projectSubject>
	| z.infer<typeof organizationSubject>
	| z.infer<typeof inviteSubject>
	| z.infer<typeof billingSubject>
	| ['manage', 'all']

export type AppAbility = MongoAbility<AppAbilities>
export const createAppAbility = createMongoAbility as CreateAbility<AppAbility>

export function defineAbilityFor(user: User) {
	const builder = new AbilityBuilder(createAppAbility)

	if (typeof permissions[user.role] !== 'function') {
		throw new Error(errors.PERMISSIONS_NOT_FOUND.replace('{role}', user.role))
	}

	permissions[user.role](user, builder)

	const ability = builder.build({
		detectSubjectType(subject) {
			return subject.__typename
		},
	})

	ability.can = ability.can.bind(ability)
	ability.cannot = ability.cannot.bind(ability)

	return ability
}
