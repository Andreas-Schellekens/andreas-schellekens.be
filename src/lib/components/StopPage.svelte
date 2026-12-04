<script lang="ts">
	import type { Snippet } from 'svelte';
	import DriveOn from '#lib/components/DriveOn.svelte';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import RisingTitle from '#lib/components/RisingTitle.svelte';
	import type { StopContent } from '#lib/content/schema.ts';
	import { LANDMARK } from '#lib/stage/scene.ts';
	import { STOPS, type Locale, type StopId } from '#lib/stops.ts';

	/**
	 * A stop's page under the stage: its heading, the button that drives on, whatever the stop adds
	 * (`children`: the project list on Projecten) and the body of its content file.
	 */
	let { locale, stop, content, children }: { locale: Locale; stop: StopId; content: StopContent; children?: Snippet } = $props();

	/** Projecten closes with the stop's band: its last words beside the station. */
	/** At the last stop the way back to the start comes after the page's own action, not before it. */
	const last = $derived(stop === STOPS[STOPS.length - 1]);
	const band = $derived(stop === 'projects' ? LANDMARK.projects?.image.x1.avif : undefined);
</script>

<PageMeta {locale} {stop} {content} />

<!-- Home's heading lives in the hero above the stage (presentation C); the other stops start under it. -->
{#if stop !== 'home'}
	<!-- The title and, at the same place on every stop, the button that drives on: beside the title
	     on wide screens, under the lead on a phone. -->
	<div class="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
		<div>
			<h1
				tabindex="-1"
				aria-label={content.title}
				class="font-display text-[clamp(2.75rem,7vw,6.5rem)] leading-none font-bold tracking-[-0.02em] text-heading"
			>
				<RisingTitle text={content.title} />
			</h1>
			<p class="follow mt-4 max-w-[40rem] text-[clamp(1.125rem,1.7vw,1.5rem)] leading-[1.5] text-muted">{content.lead}</p>
		</div>
		{#if !last}<div class="follow" style:--step="1"><DriveOn {locale} {stop} /></div>{/if}
	</div>
{/if}

{@render children?.()}

<!-- Body from content/<locale>/<stop>.md, compiled at build time from Andreas's own Markdown. -->
{#if content.html.trim()}
	<!-- The band is the page's last block: it runs down to the footer (the page's bottom padding is 6rem). -->
	<div class={band ? 'band -mb-24 mt-16 md:mt-24' : ''} style:--band-image={band ? `url(${band})` : undefined}>
		<div
			class="md max-w-2xl *:mt-6 *:leading-relaxed *:text-ink md:max-w-[min(42rem,52%)] [&_a]:underline [&_h2]:title-2 [&_h2]:marking [&_h2]:mt-0 [&_h3]:mt-8 [&_h3]:text-[1.0625rem] [&_h3]:font-semibold [&_h3]:text-heading [&_h3+*]:mt-2 [&_li]:mt-1.5 [&_ul]:list-disc [&_ul]:pl-5"
		>
			{@html content.html}
		</div>
	</div>
{/if}

{#if last}
	<p class="reveal mt-10 md:mt-14"><DriveOn {locale} {stop} /></p>
{/if}
