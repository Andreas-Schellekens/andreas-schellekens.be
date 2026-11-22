<script lang="ts">
	import type { Snippet } from 'svelte';
	import DriveOn from '#lib/components/DriveOn.svelte';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import type { StopContent } from '#lib/content/schema.ts';
	import type { Locale, StopId } from '#lib/stops.ts';

	/**
	 * A stop's page under the stage: its heading, the button that drives on, whatever the stop adds
	 * (`children`: the project list on Projecten) and the body of its content file.
	 */
	let { locale, stop, content, children }: { locale: Locale; stop: StopId; content: StopContent; children?: Snippet } = $props();
</script>

<PageMeta {locale} {stop} {content} />

<!-- Home's heading lives in the hero above the stage (presentation C); the other stops start under it. -->
{#if stop !== 'home'}
	<!-- The title and, at the same place on every stop, the button that drives on: beside the title
	     on wide screens, under the lead on a phone. -->
	<div class="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
		<div>
			<h1 tabindex="-1" class="font-display text-[clamp(2.25rem,4.5vw,4rem)] leading-none font-bold tracking-[-0.015em] text-heading">
				{content.title}
			</h1>
			<p class="mt-4 max-w-[38rem] text-[17px] leading-[1.55] text-muted md:text-[1.3125rem]">{content.lead}</p>
		</div>
		<div><DriveOn {locale} {stop} /></div>
	</div>
{/if}

{@render children?.()}

<!-- Body from content/<locale>/<stop>.md, compiled at build time from Andreas's own Markdown. -->
<div
	class="max-w-2xl *:mt-6 *:leading-relaxed *:text-ink [&_a]:underline [&_h2]:mt-14 [&_h2]:font-display [&_h2]:text-[1.625rem] [&_h2]:leading-tight [&_h2]:font-bold [&_h2]:text-heading [&_h3]:mt-8 [&_h3]:text-[1.0625rem] [&_h3]:font-semibold [&_h3]:text-heading [&_h3+*]:mt-2 [&_li]:mt-1.5 [&_ul]:list-disc [&_ul]:pl-5"
>
	{@html content.html}
</div>
