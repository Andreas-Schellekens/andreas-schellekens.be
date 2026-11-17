import { defineConfig } from '@playwright/test';

/**
 * `npm run test:e2e` runs the smoke tests. `npm run capture` runs the tests tagged @capture
 * (screenshots and frame-time measurements for PERF.md).
 */
export default defineConfig({
	testDir: 'tests',
	testMatch: '**/*.e2e.ts',
	use: { baseURL: 'http://localhost:4174' },
	projects: [
		{ name: 'smoke', grepInvert: /@capture/ },
		{ name: 'capture', grep: /@capture/ }
	],
	webServer: {
		command: 'npm run build && npx vite preview --port 4174 --strictPort',
		port: 4174,
		reuseExistingServer: false
	}
});
