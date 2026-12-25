<script lang="ts">
	import CaseDemo from '#lib/components/CaseDemo.svelte';
	import CaseFacts from '#lib/components/CaseFacts.svelte';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import RisingTitle from '#lib/components/RisingTitle.svelte';
	import { DICTIONARY } from '#lib/i18n.ts';
	import { stopHref } from '#lib/stops.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const work = $derived(data.content);
	const words = $derived(DICTIONARY[data.locale].cases);
	const status = $derived(work.status in words.statuses ? words.statuses[work.status as keyof typeof words.statuses] : work.status);
	const label = 'text-sm text-muted';

	/** A picture more than twice as wide as it is high: a strip of a page. */
	const wide = (item: { width: number; height: number }) => item.width / item.height > 2;
</script>

<PageMeta locale={data.locale} stop="projects" {work} />

<!--
	Above the fold on a phone: what it is (title, summary), what I did (role), with what (tech)
	and what came out of it (result). The stage above is parked at Projecten; only this changes.
	Wide screens put the facts beside the title instead of under it.
-->
<article>
	<header class="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20">
		<div>
			<h1
				tabindex="-1"
				aria-label={work.title}
				class="font-display text-title-case leading-none font-bold tracking-title text-heading"
			>
				<RisingTitle text={work.title} />
			</h1>
			<p class="follow mt-4 flex items-center gap-2.5"><span class="plate tabular-nums">{work.year}</span><span class={label}>{status}</span></p>
			<p class="follow mt-4 max-w-measure text-body-lg leading-lead text-muted md:text-intro-lg" style:--step="1">{work.summary}</p>
		</div>
		<div class="follow lg:pt-7" style:--step="2">
			<CaseFacts {work} {words} />
		</div>
	</header>

	<!-- The work itself, right under what it is and what came of it (those stay above the fold on a phone). -->
	{#if work.demo && work.cover}
		<CaseDemo demo={work.demo} cover={work.cover} />
	{:else if work.cover}
		<picture class="reveal mt-10 block overflow-hidden rounded-2xl border border-line md:mt-14">
			<source type="image/avif" srcset={work.cover.src} />
			<img
				src={work.cover.src.replace(/\.avif$/, '.webp')}
				alt={work.cover.alt}
				width={work.cover.width}
				height={work.cover.height}
				decoding="async"
				class="block h-auto w-full"
			/>
		</picture>
	{/if}

	{#if work.metrics.length > 0}
		<section aria-labelledby="metrics" class="mt-10 md:mt-14">
			<h2 id="metrics" class="title-2 marking">{words.metrics}</h2>
			<ul class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each work.metrics as metric (metric.label)}
					<li class="reveal rounded-2xl border border-line bg-surface p-5">
						<p class="font-display text-title-figure leading-tight font-bold tracking-snug text-heading [font-variant-numeric:tabular-nums]">
							{metric.value}
						</p>
						<p class="mt-1 text-base font-medium text-ink">{metric.label}</p>
						<p class="mt-2 text-sm text-muted">{words.source}: {metric.source}</p>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<div class="mt-10 grid gap-10 md:mt-14 lg:grid-cols-2 lg:gap-20">
		<section aria-labelledby="problem" class="reveal">
			<h2 id="problem" class="title-2 marking">{words.problem}</h2>
			<p class="mt-3 max-w-measure text-body-lg leading-body text-ink">{work.problem}</p>
		</section>
		<section aria-labelledby="approach" class="reveal">
			<h2 id="approach" class="title-2 marking">{words.approach}</h2>
			<p class="mt-3 max-w-measure text-body-lg leading-body text-ink">{work.approach}</p>
		</section>
	</div>

	<!-- Optional story from the case file's own body. -->
	{#if work.html.trim()}
		<div class="story reveal mt-12 max-w-measure text-body-lg *:mt-5 *:leading-body *:text-ink md:mt-16 [&_a]:underline [&>h2]:mt-0 [&>h2+p]:mt-3 [&>p+h2]:mt-12">
			{@html work.html}
		</div>
	{/if}

	{#if work.media.length > 0}
		<section aria-labelledby="media" class="mt-10 md:mt-14">
			<h2 id="media" class="sr-only">{words.media}</h2>
			<!-- A wide strip takes a row of its own; the others close up round it, three in a row when
			     that leaves none alone, so captions stand in line. -->
			<div class="grid gap-6 md:grid-flow-row-dense {work.media.filter((item) => !wide(item)).length % 3 === 0 ? 'md:grid-cols-3' : 'md:grid-cols-2'}">
				{#each work.media as item (item.src)}
					<figure class="reveal {wide(item) ? 'md:col-span-full' : ''}">
						<img
							src={item.src}
							alt={item.alt}
							width={item.width}
							height={item.height}
							loading="lazy"
							decoding="async"
							class="h-auto w-full rounded-2xl border border-line"
						/>
						{#if item.caption}<figcaption class="mt-2 text-sm text-muted">{item.caption}</figcaption>{/if}
					</figure>
				{/each}
			</div>
		</section>
	{/if}

	<footer class="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4 md:mt-16">
		{#each work.links as link, i (link.href)}
			<a
				href={link.href}
				class={i === 0
					? 'group inline-flex h-12.5 items-center gap-2.5 lamp rounded-full bg-accent px-5.5 text-base font-semibold text-on-accent no-underline'
					: 'group inline-flex h-12.5 items-center gap-2.5 rounded-full border border-edge px-5.5 text-base font-medium text-ink no-underline hover:border-muted'}
			>
				{link.label}
				<svg
					class="transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-off:group-hover:translate-0"
					width="16"
					height="16"
					viewBox="0 0 16 16"
					aria-hidden="true"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
					stroke-linecap="round"
				>
					<path d="M5 11l6-6M6 5h5v5" />
				</svg>
			</a>
		{/each}
		<a href={stopHref(data.locale, 'projects')} class="inline-flex min-h-11 items-center text-base font-medium text-ink underline underline-offset-4">{words.back}</a>
	</footer>
</article>
