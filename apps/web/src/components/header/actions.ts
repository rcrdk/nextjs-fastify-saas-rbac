'use server'

import { getProjects } from '@/http/projects/get-projects'

export async function getProjectsAction(organizationSlug: string) {
	return getProjects({ organizationSlug })
}
