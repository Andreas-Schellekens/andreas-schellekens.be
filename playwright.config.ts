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
		command: 'npm run build && npx vite preview --port 4174 --strictPort',
		port: 4174,
		reuseExistingServer: false
	}
});
