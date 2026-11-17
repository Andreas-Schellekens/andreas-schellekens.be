<script lang="ts">
	import { onMount } from 'svelte';
	import { stageState } from './state.svelte';

	let { preset, mode }: { preset: string; mode: string } = $props();

	/** Longest interaction seen (Event Timing API, Chromium only), as a stand-in for INP. */
	let worstInteraction = $state<number | null>(null);
	let copied = $state(false);

	const last = $derived(stageState.drives.at(-1));

	onMount(() => {
		if (!('PerformanceObserver' in window)) return;
		const observer = new PerformanceObserver((list) => {
			for (const entry of list.getEntries() as PerformanceEventTiming[]) {
				if (entry.interactionId) {
					worstInteraction = Math.max(worstInteraction ?? 0, Math.round(entry.duration));
				}
			}
		});
		try {
			observer.observe({ type: 'event', buffered: true, durationThreshold: 16 } as PerformanceObserverInit);
		} catch {
			return;
		}
		return () => observer.disconnect();
	});

	/** Shown instead of copying when the clipboard is unavailable (plain http on a LAN address). */
	let fallback = $state<string | null>(null);

	async function copy() {
		const report = { userAgent: navigator.userAgent, preset, mode, worstInteraction, drives: stageState.drives };
		const json = JSON.stringify(report, null, 2);
		try {
			await navigator.clipboard.writeText(json);
			copied = true;
		} catch {
			fallback = json;
		}
	}
</script>

<aside
	class="fixed bottom-2 left-2 z-50 rounded-md bg-ink/90 px-3 py-2 text-xs tabular-nums leading-relaxed text-paper"
	aria-label="Meetpaneel"
>
	<div>preset {preset} · {mode} · ritten {stageState.drives.length}</div>
	{#if last}
		<div>
			{last.fps} fps · p95 {last.p95} ms · max {last.max} ms · &gt;32 ms: {last.over32}
		</div>
	{:else}
		<div>klik een stop om te meten</div>
	{/if}
	<div>traagste interactie {worstInteraction ?? 'n.v.t.'} ms</div>
	<button type="button" class="mt-1 underline" onclick={copy}>{copied ? 'gekopieerd' : 'kopieer json'}</button>
	{#if fallback}
		<textarea
			readonly
			class="mt-2 block h-40 w-72 max-w-[85vw] bg-paper p-1 text-ink"
			aria-label="Meetresultaten als JSON"
			value={fallback}
		></textarea>
	{/if}
</aside>
