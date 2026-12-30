import { defineConfig } from 'tsup'

export default defineConfig({
	entry: ['src', '!src/**/*.spec.ts', '!src/test'],
	splitting: false,
	sourcemap: true,
	clean: true,
	noExternal: ['@saas/auth', '@saas/env'],
})
