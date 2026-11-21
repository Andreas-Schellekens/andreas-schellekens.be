<script lang="ts">
	/**
	 * Spike, not shipped as content: three ways to show a long list of projects on Projecten, on
	 * sample data (`/nl/projecten?list=a|b|c`). Loaded on demand, so it costs the pages nothing.
	 * Andreas picks one; the pick is then built on the real content model and this file goes.
	 *
	 * a  featured cases large, then every project as a row in one index
	 * b  filter chips by kind over a grid of compact cards
	 * c  one section per kind, with the sections as a side index on wide screens
	 */
	let { variant }: { variant: string } = $props();

	type Kind = 'klant' | 'eigen' | 'school';
	interface Project {
		title: string;
		line: string;
		kind: Kind;
		year: number;
		tech: string[];
		/** Has a full case page; the others are short entries. */
		page?: boolean;
		featured?: boolean;
	}

	const KINDS: Record<Kind, string> = { klant: 'Klantenwerk', eigen: 'Eigen werk', school: 'School' };
	const PROJECTS: Project[] = [
		{ title: 'Topobinder', line: 'Voorbeeldzin: wat het is en voor wie, in één regel.', kind: 'eigen', year: 2026, tech: ['Rust', 'Svelte'], page: true, featured: true },
		{ title: 'Voorbeeld: planning voor een garage', line: 'Voorbeeldzin: werkorders en afspraken op één scherm.', kind: 'klant', year: 2026, tech: ['SvelteKit', 'PostgreSQL'], page: true, featured: true },
		{ title: 'Voorbeeld: site voor een transportbedrijf', line: 'Voorbeeldzin: offerteaanvragen zonder telefoontjes.', kind: 'klant', year: 2025, tech: ['SvelteKit'], page: true },
		{ title: 'Voorbeeld: webshop met maatwerk', line: 'Voorbeeldzin: bestellen met eigen afmetingen.', kind: 'klant', year: 2025, tech: ['Next.js', 'Stripe'], page: true },
		{ title: 'Voorbeeld: boekingstool', line: 'Voorbeeldzin: reserveren in drie stappen.', kind: 'klant', year: 2024, tech: ['Laravel', 'Vue'] },
		{ title: 'Voorbeeld: eigen bundler-experiment', line: 'Voorbeeldzin: waarom en wat ik eruit leerde.', kind: 'eigen', year: 2025, tech: ['Rust'] },
		{ title: 'Voorbeeld: weer-app', line: 'Voorbeeldzin: één scherm, geen instellingen.', kind: 'eigen', year: 2024, tech: ['Flutter'] },
		{ title: 'Voorbeeld: spel in de browser', line: 'Voorbeeldzin: een avond bouwen, een week bijschaven.', kind: 'eigen', year: 2023, tech: ['TypeScript', 'Canvas'] },
		{ title: 'Voorbeeld: eindwerk derde jaar', line: 'Voorbeeldzin: het vraagstuk en mijn deel erin.', kind: 'school', year: 2026, tech: ['.NET', 'Angular'], page: true },
		{ title: 'Voorbeeld: groepsproject API', line: 'Voorbeeldzin: wat de groep bouwde en wat ik deed.', kind: 'school', year: 2026, tech: ['Node.js', 'MongoDB'] },
		{ title: 'Voorbeeld: mobiele app', line: 'Voorbeeldzin: opdracht, aanpak, resultaat.', kind: 'school', year: 2025, tech: ['Flutter', 'Firebase'] },
		{ title: 'Voorbeeld: databankontwerp', line: 'Voorbeeldzin: van schema tot rapport.', kind: 'school', year: 2025, tech: ['SQL Server'] },
		{ title: 'Voorbeeld: game in Unity', line: 'Voorbeeldzin: één level, goed afgewerkt.', kind: 'school', year: 2025, tech: ['Unity', 'C#'] },
		{ title: 'Voorbeeld: netwerkopdracht', line: 'Voorbeeldzin: opzet en wat er misliep.', kind: 'school', year: 2024, tech: ['Linux', 'Docker'] },
		{ title: 'Voorbeeld: eerste website', line: 'Voorbeeldzin: waar het begon.', kind: 'school', year: 2024, tech: ['HTML', 'CSS'] }
	];
	const featured = PROJECTS.filter((project) => project.featured);
	const byKind = (kind: Kind) => PROJECTS.filter((project) => project.kind === kind);
	const kinds = Object.keys(KINDS) as Kind[];

	let filter = $state<Kind | null>(null);
	const shown = $derived(filter ? byKind(filter) : PROJECTS);

	const eyebrow = 'text-[13px] font-semibold tracking-[0.09em] text-muted uppercase';
	const chip = 'rounded-full border border-line px-3 py-0.5 text-sm font-medium text-heading';
</script>

{#snippet arrow()}
	<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
		<path d="M3 8h10M9 4l4 4-4 4" />
	</svg>
{/snippet}

{#snippet tech(items: string[])}
	<ul class="flex flex-wrap gap-1.5">
		{#each items as item (item)}
			<li class={chip}>{item}</li>
		{/each}
	</ul>
{/snippet}

<!-- A featured case: the large card of the current page, without its facts block. -->
{#snippet big(project: Project)}
	<article class="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 md:p-8">
		<p class={eyebrow}>{project.year} · {KINDS[project.kind]}</p>
		<h2 class="font-display text-[clamp(1.5rem,2.4vw,2.25rem)] leading-tight font-bold tracking-[-0.01em] text-heading">{project.title}</h2>
		<p class="max-w-[38rem] text-[17px] leading-[1.55] text-ink">{project.line}</p>
		{@render tech(project.tech)}
		<p class="mt-auto inline-flex items-center gap-2 pt-2 text-base font-semibold text-ink">Lees de case {@render arrow()}</p>
	</article>
{/snippet}

<!-- One project as a row: year, title and line, tech; an arrow when it has a case page. -->
{#snippet row(project: Project, kind: boolean)}
	<li class="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1.5 border-t border-line py-4 md:grid-cols-[4rem_minmax(0,1.4fr)_minmax(0,1fr)_1.5rem] md:py-5">
		<p class="order-2 text-[15px] text-muted tabular-nums md:order-none">{project.year}</p>
		<div class="order-1 md:order-none">
			<h3 class="text-[1.0625rem] leading-snug font-semibold text-heading md:text-lg">{project.title}</h3>
			<p class="mt-0.5 text-[15px] leading-[1.5] text-muted">{project.line}</p>
		</div>
		<p class="order-3 col-span-2 text-[15px] text-muted md:order-none md:col-span-1">
			{#if kind}<span class="text-ink">{KINDS[project.kind]}</span>{' · '}{/if}{project.tech.join(', ')}
		</p>
		<p class="hidden text-ink md:block">{#if project.page}{@render arrow()}{/if}</p>
	</li>
{/snippet}

<p class="mt-6 rounded-lg border border-line px-4 py-2.5 text-[15px] text-muted">
	Voorbeelddata, variant {variant}: dit zijn geen echte projecten. Andere varianten: ?list=a, ?list=b, ?list=c.
</p>

{#if variant === 'a'}
	<div class="mt-8 grid gap-5 md:gap-6 lg:grid-cols-2">
		{#each featured as project (project.title)}
			{@render big(project)}
		{/each}
	</div>
	<h2 class="mt-14 {eyebrow}">Alle projecten · {PROJECTS.length}</h2>
	<ul class="mt-4 border-b border-line">
		{#each PROJECTS as project (project.title)}
			{@render row(project, true)}
		{/each}
	</ul>
{:else if variant === 'b'}
	<div class="mt-8 flex flex-wrap gap-2">
		{#each [null, ...kinds] as kind (kind)}
			<button
				type="button"
				aria-pressed={filter === kind}
				onclick={() => (filter = kind)}
				class="h-10 cursor-pointer rounded-full border px-4 text-[15px] font-medium {filter === kind ? 'border-heading bg-heading text-white' : 'border-line text-ink hover:border-muted'}"
			>
				{kind ? KINDS[kind] : 'Alles'} <span class="tabular-nums opacity-70">{kind ? byKind(kind).length : PROJECTS.length}</span>
			</button>
		{/each}
	</div>
	<ul class="mt-6 grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3">
		{#each shown as project (project.title)}
			<li class="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 {project.featured ? 'xl:col-span-2' : ''}">
				<p class={eyebrow}>{project.year} · {KINDS[project.kind]}</p>
				<h3 class="font-display text-xl leading-tight font-bold tracking-[-0.01em] text-heading {project.featured ? 'md:text-[1.75rem]' : ''}">{project.title}</h3>
				<p class="text-[15px] leading-[1.5] text-ink">{project.line}</p>
				<div class="mt-auto pt-1">{@render tech(project.tech)}</div>
			</li>
		{/each}
	</ul>
{:else}
	<div class="mt-8 gap-16 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
		<nav aria-label="Soorten projecten" class="lg:sticky lg:top-8 lg:self-start">
			<ul class="flex flex-wrap gap-2 lg:flex-col lg:gap-0">
				{#each [['uitgelicht', 'Uitgelicht', featured.length], ...kinds.map((kind) => [kind, KINDS[kind], byKind(kind).length])] as [id, name, count] (id)}
					<li>
						<a
							href="#{id}"
							class="flex h-10 items-center justify-between gap-3 rounded-full border border-line px-4 text-[15px] font-medium text-ink no-underline lg:h-auto lg:rounded-none lg:border-0 lg:border-t lg:px-0 lg:py-3 lg:text-base"
						>
							{name} <span class="text-muted tabular-nums">{count}</span>
						</a>
					</li>
				{/each}
			</ul>
		</nav>
		<div class="mt-8 lg:mt-0">
			<section id="uitgelicht">
				<h2 class={eyebrow}>Uitgelicht</h2>
				<div class="mt-4 grid gap-5 xl:grid-cols-2">
					{#each featured as project (project.title)}
						{@render big(project)}
					{/each}
				</div>
			</section>
			{#each kinds as kind (kind)}
				<section id={kind} class="mt-14">
					<h2 class="font-display text-2xl font-bold tracking-[-0.01em] text-heading md:text-[1.75rem]">
						{KINDS[kind]} <span class="text-base font-medium text-muted tabular-nums">{byKind(kind).length}</span>
					</h2>
					<ul class="mt-4 border-b border-line">
						{#each byKind(kind) as project (project.title)}
							{@render row(project, false)}
						{/each}
					</ul>
				</section>
			{/each}
		</div>
	</div>
{/if}
