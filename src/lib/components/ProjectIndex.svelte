<script lang="ts">
	import type { ProjectList, ProjectRow } from '#lib/content/cases.ts';
	import { DICTIONARY } from '#lib/i18n.ts';
	import type { Locale } from '#lib/stops.ts';
	import CaseCard from './CaseCard.svelte';

	/**
	 * Projecten, built for a long list (Andreas picked this layout, DECISIONS.md 2026-11-21):
	 * featured cases as large cards, then one section per kind with every other project as a row.
	 * The sections are an index of their own: beside the list on wide screens, where it stays in
	 * view, and as a row of links above it on a phone. A row carries what it is, what Andreas did
	 * and with what; a row with a case page or a link is one link.
	 */
	let { locale, projects }: { locale: Locale; projects: ProjectList } = $props();

	const words = $derived(DICTIONARY[locale].cases);
	const sections = $derived([
		...(projects.featured.length > 0 ? [{ id: 'featured', name: words.featured, count: projects.featured.length }] : []),
		...projects.kinds.map(({ kind, rows }) => ({ id: kind, name: words.kinds[kind], count: rows.length }))
	]);
	/** An index of one section says nothing: it shows from two sections on. */
	const indexed = $derived(sections.length > 1);
	const eyebrow = 'text-[13px] font-semibold tracking-[0.09em] text-muted uppercase';
</script>

{#snippet row(project: ProjectRow)}
	<li
		class="group reveal relative grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1.5 border-t border-line py-4 md:grid-cols-[4rem_minmax(0,1.4fr)_minmax(0,1fr)_1.25rem] md:py-5 {project.href ? 'hover:border-muted' : ''}"
	>
		<p class="order-2 text-[15px] text-muted tabular-nums md:order-none">{project.year}</p>
		<div class="order-1 md:order-none">
			<h3 class="text-[1.0625rem] leading-snug font-semibold text-heading md:text-lg">
				{#if project.href}
					<a
						href={project.href}
						rel={project.external ? 'noopener' : undefined}
						class="no-underline after:absolute after:inset-0 after:content-['']"
					>
						{project.title}
					</a>
				{:else}
					{project.title}
				{/if}
			</h3>
			<p class="mt-0.5 text-[15px] leading-[1.5] text-muted">{project.summary}</p>
		</div>
		<p class="order-3 col-span-2 text-[15px] leading-[1.5] text-muted md:order-none md:col-span-1">
			<span class="text-ink">{project.role}</span><br />{project.tech.join(', ')}
		</p>
		<p class="hidden text-ink md:block" aria-hidden="true">
			{#if project.href}
				<svg
					class="transition-transform duration-200 ease-out {project.external ? 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5' : 'group-hover:translate-x-1'} motion-off:group-hover:translate-0"
					width="16"
					height="16"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
					stroke-linecap="round"
				>
					<path d={project.external ? 'M5 11l6-6M6 5h5v5' : 'M3 8h10M9 4l4 4-4 4'} />
				</svg>
			{/if}
		</p>
	</li>
{/snippet}

<div class="mt-8 md:mt-10 {indexed ? 'gap-16 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]' : ''}">
	{#if indexed}
		<nav aria-label={words.index} class="lg:sticky lg:top-22 lg:self-start">
			<ul class="flex flex-wrap gap-2 lg:flex-col lg:gap-0 lg:border-b lg:border-line">
				{#each sections as section (section.id)}
					<li>
						<a
							href="#{section.id}"
							class="flex h-10 items-center justify-between gap-3 rounded-full border border-line px-4 text-[15px] font-medium text-ink no-underline hover:border-muted lg:h-auto lg:rounded-none lg:border-0 lg:border-t lg:px-0 lg:py-3 lg:text-base"
						>
							{section.name} <span class="text-muted tabular-nums">{section.count}</span>
						</a>
					</li>
				{/each}
			</ul>
		</nav>
	{/if}
	<div class={indexed ? 'mt-8 lg:mt-0' : ''}>
		{#if projects.featured.length > 0}
			<section id="featured" aria-labelledby="featured-title" class="scroll-mt-6">
				<h2 id="featured-title" class={eyebrow}>{words.featured}</h2>
				<ul class="mt-4 grid gap-5 md:gap-6 {projects.featured.length > 1 ? 'xl:grid-cols-2' : ''}">
					{#each projects.featured as work (work.slug)}
						<li class="reveal"><CaseCard {locale} {work} wide={projects.featured.length === 1} /></li>
					{/each}
				</ul>
			</section>
		{/if}
		{#each projects.kinds as { kind, rows } (kind)}
			<section id={kind} aria-labelledby="{kind}-title" class="mt-12 scroll-mt-6 md:mt-14">
				<h2 id="{kind}-title" class="font-display text-2xl font-bold tracking-[-0.01em] text-heading md:text-[1.75rem]">
					{words.kinds[kind]} <span class="text-base font-medium text-muted tabular-nums">{rows.length}</span>
				</h2>
				<ul class="mt-4 border-b border-line">
					{#each rows as project (project.slug)}
						{@render row(project)}
					{/each}
				</ul>
			</section>
		{/each}
	</div>
</div>
