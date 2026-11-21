import { defineConfig } from '@playwright/test';

/**
 * `npm run test:e2e` runs the smoke tests. `npm run capture` runs the tests tagged @capture
 * (screenshots and frame-time measurements for PERF.md).
 */
const PORT = Number(process.env.E2E_PORT ?? 4174);

export default defineConfig({
	testDir: 'tests',
	testMatch: '**/*.e2e.ts',
	use: { baseURL: `http://localhost:${PORT}` },
	projects: [
		{ name: 'smoke', grepInvert: /@capture/ },
		{ name: 'capture', grep: /@capture/ },
		// Same captures with GPU compositing: the default headless shell composites in software
		// (SwiftShader), which makes every large layer cost CPU time. Frames are not vsynced
		// here, so read frames over 20 or 32 ms, not fps.
		{
			name: 'capture-gpu',
			grep: /@capture/,
			use: { channel: 'chromium', launchOptions: { args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization'] } }
		}
	],
	webServer: {
		command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
		port: PORT,
		reuseExistingServer: false
	}
});
