<script lang="ts">
	import type { AboutContent } from '#lib/content/schema.ts';
	import { DICTIONARY } from '#lib/i18n.ts';
	import type { Locale } from '#lib/stops.ts';
	import Dashboard from './Dashboard.svelte';

	/**
	 * "Onderweg" on Over mij: Andreas outside his work (DECISIONS.md, 2026-12-03). A photo, a
	 * glovebox that opens on his hobbies and games, and a car radio whose preset keys show what he
	 * listens to. All from the content file (`offroad` in about.md); each part shows only when its
	 * content is there.
	 *
	 * No script: the glovebox is a `<details>`, the radio a group of radio inputs whose checked one
	 * decides, in CSS, which track the display shows. So both work with the keyboard and without
	 * JavaScript. No sound and no embed: the radio only names the music (the privacy page stays true).
	 *
	 * Two looks (`look` in the content): `a` a dark dashboard, which Andreas chose on 2026-12-03 and
	 * is the default, and `b` light cards on the page. Both stay: he keeps the variants he tried
	 * (docs/VARIANTS.md). Looks `c`, `d` and `e` are the radio as a real car radio (Dashboard.svelte),
	 * three to choose from. While he chooses, `?onderweg=a` to `f` in the address shows a look.
	 */
	let { content, locale }: { content: NonNullable<AboutContent['offroad']>; locale: Locale } = $props();

	const LOOKS = ['a', 'b', 'c', 'd', 'e', 'f'] as const;
	type Look = (typeof LOOKS)[number];

	const words = $derived(DICTIONARY[locale].offroad);
	let fromAddress = $state<Look>();
	$effect(() => {
		const asked = new URLSearchParams(location.search).get('onderweg');
		if (asked && LOOKS.includes(asked as Look)) fromAddress = asked as Look;
	});
	const look = $derived(fromAddress ?? content.look ?? 'a');
</script>

<section aria-labelledby="offroad" class="mt-16 md:mt-24">
	<h2 id="offroad" class="title-2 marking">{content.title}</h2>
	{#if content.intro}
		<p data-rise class="mt-3 max-w-[38rem] leading-relaxed text-muted">{content.intro}</p>
	{/if}

	{#if look !== 'a' && look !== 'b'}
		<div class="mt-8"><Dashboard {content} {look} preset={words.preset} /></div>
	{:else}
	<div class="dash reveal mt-8 look-{look}" class:with-photo={content.photo}>
		{#if content.photo}
			<picture class="photo" style:aspect-ratio="{content.photo.width} / {content.photo.height}">
				<source type="image/avif" srcset={content.photo.src} />
				<img
					src={content.photo.src.replace(/\.avif$/, '.webp')}
					alt={content.photo.alt}
					width={content.photo.width}
					height={content.photo.height}
					loading="lazy"
					decoding="async"
					class="late"
				/>
			</picture>
		{/if}

		{#if content.radio}
			<!-- The checked preset decides, in the style below, which track the display shows. -->
			<fieldset class="radio">
				<legend>{content.radio.title}</legend>
				{#each content.radio.presets as preset, i (i)}
					<input
						type="radio"
						name="preset"
						id="preset-{i}"
						checked={i === 0}
						aria-label="{words.preset} {i + 1}: {preset.title}{preset.artist ? `, ${preset.artist}` : ''}"
					/>
				{/each}
				<div class="display" aria-hidden="true">
					{#each content.radio.presets as preset, i (i)}
						<p class="track">
							<span class="title">{preset.title}</span>
							{#if preset.artist}<span class="artist">{preset.artist}</span>{/if}
						</p>
					{/each}
				</div>
				<div class="keys" aria-hidden="true">
					{#each content.radio.presets as _, i (i)}
						<label for="preset-{i}" class="tabular-nums">{i + 1}</label>
					{/each}
				</div>
			</fieldset>
		{/if}

		{#if content.glovebox}
			<details class="glovebox" open={look === 'b'}>
				<summary>
					<span>{content.glovebox.title}</span>
					<span class="handle" aria-hidden="true"></span>
				</summary>
				<ul>
					{#each content.glovebox.items as item (item.title)}
						<li>
							<h3>{item.title}</h3>
							<p>{item.text}</p>
						</li>
					{/each}
				</ul>
			</details>
		{/if}
	</div>
	{/if}
</section>

<style>
	/*
	 * Look a, the dashboard: one dark panel (Den at its deepest, like the dusk stop), the photo on
	 * the left, the radio and the glovebox beside it. Contrast on den-900: Mist 15.1:1, den-200
	 * 11.4:1, den-300 8.3:1.
	 */
	.dash {
		--box: var(--color-den-900);
		--part: var(--color-den-800);
		--edge: var(--color-den-600);
		--text: var(--color-den-50);
		--soft: var(--color-den-300);
		display: grid;
		gap: 1rem;
		padding: 1rem;
		border-radius: 1rem;
		background: var(--box);
		color: var(--text);
	}

	/* Look b: no panel, the parts are light cards on the page, the glovebox stands open. */
	.dash.look-b {
		--box: transparent;
		--part: var(--color-surface);
		--edge: var(--color-line);
		--text: var(--color-ink);
		--soft: var(--color-muted);
		padding: 0;
	}

	@media (min-width: 48rem) {
		.dash {
			gap: 1.25rem;
			padding: 1.5rem;
		}

		.dash.with-photo {
			grid-template-columns: minmax(0, 17rem) minmax(0, 1fr);
		}

		.photo {
			grid-row: span 2;
		}
	}

	.photo {
		display: block;
		overflow: hidden;
		max-width: 17rem;
		border-radius: 0.75rem;
		background: var(--part);
	}

	.photo img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.radio,
	.glovebox {
		min-width: 0;
		border: 1px solid var(--edge);
		border-radius: 0.75rem;
		background: var(--part);
	}

	/* The radio: a display and a row of preset keys. */
	.radio {
		display: grid;
		gap: 0.875rem;
		padding: 1rem;
	}

	legend {
		float: left;
		width: 100%;
		padding: 0;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--soft);
	}

	/* The inputs are there for the keyboard and for screen readers; the keys below are their labels. */
	input {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.display {
		clear: both;
		display: grid;
		min-height: 4.5rem;
		align-items: center;
		padding: 0.75rem 1rem;
		border-radius: 0.5rem;
		background: var(--color-den-950);
		color: var(--color-den-50);
	}

	.track {
		display: none;
		grid-area: 1 / 1;
	}

	.title {
		display: block;
		font-family: var(--font-display);
		font-size: clamp(1.0625rem, 1.6vw, 1.375rem);
		font-weight: 700;
		line-height: 1.2;
	}

	.artist {
		display: block;
		margin-top: 0.125rem;
		font-size: 0.875rem;
		color: var(--color-den-300);
	}

	.keys {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 0.5rem;
	}

	label {
		display: grid;
		height: 2.75rem;
		place-items: center;
		border: 1px solid var(--edge);
		border-radius: 0.5rem;
		font-weight: 600;
		color: var(--text);
		cursor: pointer;
		transition:
			background-color 150ms ease-out,
			translate 150ms ease-out;
	}

	label:hover {
		border-color: var(--soft);
	}

	label:active {
		translate: 0 1px;
	}

	/* The checked preset: its track in the display, its key lit (Gloed: a light source). */
	input:nth-of-type(1):checked ~ .display .track:nth-child(1),
	input:nth-of-type(2):checked ~ .display .track:nth-child(2),
	input:nth-of-type(3):checked ~ .display .track:nth-child(3),
	input:nth-of-type(4):checked ~ .display .track:nth-child(4),
	input:nth-of-type(5):checked ~ .display .track:nth-child(5),
	input:nth-of-type(6):checked ~ .display .track:nth-child(6) {
		display: block;
	}

	input:nth-of-type(1):checked ~ .keys label:nth-child(1),
	input:nth-of-type(2):checked ~ .keys label:nth-child(2),
	input:nth-of-type(3):checked ~ .keys label:nth-child(3),
	input:nth-of-type(4):checked ~ .keys label:nth-child(4),
	input:nth-of-type(5):checked ~ .keys label:nth-child(5),
	input:nth-of-type(6):checked ~ .keys label:nth-child(6) {
		border-color: var(--color-ember);
		background: var(--color-ember);
		color: var(--color-white);
	}

	input:nth-of-type(1):focus-visible ~ .keys label:nth-child(1),
	input:nth-of-type(2):focus-visible ~ .keys label:nth-child(2),
	input:nth-of-type(3):focus-visible ~ .keys label:nth-child(3),
	input:nth-of-type(4):focus-visible ~ .keys label:nth-child(4),
	input:nth-of-type(5):focus-visible ~ .keys label:nth-child(5),
	input:nth-of-type(6):focus-visible ~ .keys label:nth-child(6) {
		outline: 2px solid var(--color-ember);
		outline-offset: 3px;
	}

	/* The glovebox: its lid is the summary, with a handle; open, it shows what is inside. */
	summary {
		display: flex;
		min-height: 3.5rem;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.75rem 1rem;
		font-weight: 600;
		list-style: none;
		cursor: pointer;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	.handle {
		width: 3rem;
		height: 0.5rem;
		flex: none;
		border-radius: 999px;
		background: var(--soft);
		transition: translate 200ms ease-out;
	}

	summary:hover .handle,
	.glovebox[open] .handle {
		translate: 0 3px;
	}

	.glovebox ul {
		display: grid;
		gap: 0.75rem;
		padding: 0 1rem 1rem;
	}

	@media (min-width: 40rem) {
		.glovebox ul {
			grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
		}
	}

	/* What is inside: light cards, like things lying in the box. */
	.glovebox li {
		padding: 0.875rem 1rem;
		border-radius: 0.5rem;
		background: var(--color-den-50);
		color: var(--color-den-900);
	}

	.look-b .glovebox li {
		background: var(--color-den-100);
	}

	.glovebox h3 {
		font-family: var(--font-display);
		font-weight: 700;
		line-height: 1.25;
	}

	.glovebox li p {
		margin-top: 0.25rem;
		font-size: 0.9375rem;
		line-height: 1.5;
	}

	/* The lid drops open; without motion it is simply open. */
	@media (prefers-reduced-motion: no-preference) {
		:global(:root:not([data-motion='off'])) .glovebox[open] ul {
			animation: open 320ms cubic-bezier(0.2, 0.7, 0.2, 1);
		}
	}

	@keyframes open {
		from {
			transform: translateY(-0.5rem);
			clip-path: inset(0 0 100% 0);
		}
		to {
			transform: none;
			clip-path: inset(0);
		}
	}
</style>
