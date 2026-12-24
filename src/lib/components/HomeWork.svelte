<script lang="ts">
	import type { HomeContent } from '#lib/content/schema.ts';

	/**
	 * Home under the landscape: what Andreas built, before how he works. A visitor has to understand
	 * that within 30 seconds on a phone (CLAUDE.md section 1), and until 2026-12-23 Home showed no
	 * work at all. A dark band with the sites in a row that is pushed sideways, from the content
	 * file's frontmatter. Andreas picked it from three looks; the others, with their code, are in
	 * docs/variants/home-work/.
	 *
	 * The row is an ordinary scroller: a finger, a trackpad, its scrollbar or the Tab key moves it, and
	 * the page itself never does. A picture waits for the first paint (`late`); each item is one link.
	 */
	let { work }: { work: HomeContent['work'] } = $props();

	const outside = (href: string) => href.startsWith('https://');

	/** The browser brings a focused link into view, but not the picture above it. Keyboard only: a row that moves under a press would lose the click. */
	function showWhole(event: FocusEvent) {
		const link = event.target as HTMLElement;
		if (link.matches(':focus-visible')) link.closest('li')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}
</script>

<section aria-labelledby="work" class="work band mt-6 md:mt-10">
	<h2 id="work" class="title-2 marking">{work.title}</h2>
	<ul class="items" onfocusin={showWhole}>
		{#each work.items as item (item.href)}
			<li class="item group relative">
				<picture class="reveal" style:aspect-ratio="{item.picture.width} / {item.picture.height}">
					<source type="image/avif" srcset={item.picture.src} />
					<img
						src={item.picture.src.replace(/\.avif$/, '.webp')}
						alt={item.picture.alt}
						width={item.picture.width}
						height={item.picture.height}
						loading="lazy"
						decoding="async"
						class="late transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-off:group-hover:scale-100"
					/>
				</picture>
				<h3 class="mt-4 font-display text-title-card leading-tight font-bold tracking-snug text-heading">
					<a href={item.href} rel={outside(item.href) ? 'noopener' : undefined} class="no-underline after:absolute after:inset-0 after:content-['']">{item.title}</a>
				</h3>
				<p class="mt-1.5 max-w-measure leading-relaxed text-ink">{item.text}</p>
			</li>
		{/each}
	</ul>
	<!-- After the list; on a wide screen it stands beside the title. -->
	<p class="all"><a href={work.all.href} class="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4">{work.all.label}</a></p>
</section>

<style lang="postcss">
	@reference '../../app.css';

	.work {
		/* The band's own side padding: the row runs through it to the window's edges. */
		--pad: --spacing(5);
		padding: --spacing(14) var(--pad);
	}

	.items {
		display: flex;
		gap: --spacing(5);
		margin-top: --spacing(8);
		margin-inline: calc(var(--pad) * -1);
		padding-inline: var(--pad);
		padding-bottom: --spacing(6);
		overflow-x: auto;
		scroll-snap-type: x proximity;
		scroll-padding-inline: var(--pad);
		scrollbar-width: thin;
		scrollbar-color: var(--color-edge) transparent;
	}

	.item {
		flex: 0 0 82%;
		scroll-snap-align: start;
	}

	.all {
		margin-top: --spacing(4);
	}

	picture {
		display: block;
		overflow: hidden;
		border-radius: var(--radius-xl);
		/* What shows while the picture loads, or when it does not come: a plate with its description. */
		background: var(--color-night);
	}

	picture img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top;
	}

	@media (width >= theme(--breakpoint-md)) {
		.work {
			--pad: max(--spacing(12), calc(50vw - var(--container-page) / 2 + --spacing(12)));
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: end;
			padding-block: --spacing(20);
		}

		.items {
			grid-column: 1 / -1;
			margin-top: --spacing(10);
		}

		.item {
			flex-basis: 46%;
		}

		.all {
			grid-area: 1 / 2;
			margin-top: 0;
		}
	}
</style>
