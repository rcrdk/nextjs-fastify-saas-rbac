import { z } from 'zod'

/** Use it for every e-mail received, so that letter case never matters. */
export const emailSchema = z.string().email().toLowerCase()
