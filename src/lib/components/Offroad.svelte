<script lang="ts">
	import type { AboutContent } from '#lib/content/schema.ts';
	import { DICTIONARY } from '#lib/i18n.ts';
	import type { Locale } from '#lib/stops.ts';

	/**
	 * "Onderweg" on Over mij: Andreas outside his work (DECISIONS.md, 2026-12-03). His photo on a
	 * dark dashboard, with a car radio that shows what he listens to and a glovebox that opens on
	 * his hobbies and games. All from the content file (`offroad` in about.md); each part shows only
	 * when its content is there.
	 *
	 * The radio is the one he chose from the variants (docs/VARIANTS.md): a tuner with a knob. A
	 * light faceplate, the line that is playing, a dial whose needle stands at the station, the
	 * numbers of the six presets under it, a speaker beside it on wide screens. The glovebox is a
	 * drawer; what is inside lies loose, like papers.
	 *
	 * No script: the radio is a group of radio inputs and the glovebox a `<details>`, so both work
	 * with the keyboard and without JavaScript. The checked input sets `--at` on the face (the index
	 * of the preset), which turns the knob and moves the needle. GSAP adds to that from the layout
	 * (motion/dash.ts), found by `data-dash`. No sound and no embed: the radio only names the music
	 * (the privacy page stays true).
	 */
	let { content, locale }: { content: NonNullable<AboutContent['offroad']>; locale: Locale } = $props();

	const words = $derived(DICTIONARY[locale].offroad);
	const presets = $derived(content.radio?.presets ?? []);
	/** A car radio has six presets; the ones without a song are there, unlit. */
	const SLOTS = [0, 1, 2, 3, 4, 5];
</script>

<section aria-labelledby="offroad" class="mt-16 md:mt-24">
	<h2 id="offroad" class="title-2 marking">{content.title}</h2>
	{#if content.intro}
		<p data-rise class="mt-3 max-w-[38rem] leading-relaxed text-muted">{content.intro}</p>
	{/if}

	<div class="dash reveal mt-8" class:with-photo={content.photo} data-dash>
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
			<fieldset class="radio">
				<legend>{content.radio.title}</legend>
				{#each presets as item, i (i)}
					<input
						type="radio"
						name="preset"
						id="preset-{i}"
						checked={i === 0}
						aria-label="{words.preset} {i + 1}: {item.title}{item.artist ? `, ${item.artist}` : ''}"
					/>
				{/each}

				<div class="face" aria-hidden="true">
					<!-- The knob tunes to the next preset: of its labels, the one for the next is on top. -->
					<div class="knob">
						{#each presets as _, i (i)}
							<label for="preset-{(i + 1) % presets.length}"></label>
						{/each}
						<span class="notch"></span>
					</div>

					<div class="display">
						{#each presets as item, i (i)}
							<p class="track">
								<span class="title">{item.title}</span>
								{#if item.artist}<span class="artist">{item.artist}</span>{/if}
							</p>
						{/each}
					</div>

					<div class="scale"><span class="needle"></span></div>

					<div class="keys">
						{#each SLOTS as i (i)}
							{#if presets[i]}
								<label for="preset-{i}" class="key tabular-nums">{i + 1}</label>
							{:else}
								<span class="key empty tabular-nums">{i + 1}</span>
							{/if}
						{/each}
					</div>

					<div class="grille"></div>
				</div>
			</fieldset>
		{/if}

		{#if content.glovebox}
			<details class="glovebox">
				<summary>
					<span>{content.glovebox.title}</span>
					<span class="pull" aria-hidden="true"></span>
				</summary>
				<!-- The wrapper is what opens and closes (motion/dash.ts): it has no padding of its own. -->
				<div class="inside">
					<ul>
						{#each content.glovebox.items as item (item.title)}
							<li>
								<h3>{item.title}</h3>
								<p>{item.text}</p>
							</li>
						{/each}
					</ul>
				</div>
			</details>
		{/if}
	</div>
</section>

<style>
	/* The dashboard: one dark panel, the photo at the left, the radio and the glovebox beside it. */
	.dash {
		display: grid;
		gap: 1rem;
		padding: 1rem;
		border-radius: 1rem;
		background: var(--color-den-900);
	}

	@media (min-width: 48rem) {
		.dash {
			gap: 1.25rem;
			padding: 1.5rem;
		}

		.dash.with-photo {
			grid-template-columns: minmax(0, 17rem) minmax(0, 1fr);
			/* The radio keeps its height; the glovebox takes what it needs when it opens. */
			grid-template-rows: auto 1fr;
			align-items: start;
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
		background: var(--color-den-800);
	}

	.photo img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/*
	 * The radio and the glovebox: light plates on the dark dashboard. Contrast on den-100: den-900
	 * 13.7:1, den-700 8.3:1, den-600 6.0:1. The unlit numbers (den-400, 2.5:1) are presets without
	 * a song: not text to read.
	 */
	.radio,
	.glovebox {
		min-width: 0;
		border: 1px solid var(--color-den-300);
		border-radius: 0.75rem;
		background: var(--color-den-100);
		color: var(--color-den-900);
	}

	.radio {
		margin: 0;
		padding: 1rem;
	}

	legend {
		float: left;
		width: 100%;
		padding: 0;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--color-den-600);
	}

	/* The inputs are there for the keyboard and for screen readers; the numbers are their labels. */
	input {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.face {
		clear: both;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: 1rem;
		align-items: center;
		padding-top: 0.75rem;
	}

	/* The checked preset: its index for the knob and the needle. */
	input:nth-of-type(2):checked ~ .face {
		--at: 1;
	}
	input:nth-of-type(3):checked ~ .face {
		--at: 2;
	}
	input:nth-of-type(4):checked ~ .face {
		--at: 3;
	}
	input:nth-of-type(5):checked ~ .face {
		--at: 4;
	}
	input:nth-of-type(6):checked ~ .face {
		--at: 5;
	}

	.knob {
		position: relative;
		width: 3.75rem;
		height: 3.75rem;
		margin: 0 0.25rem 0.75rem;
		border-radius: 50%;
		background: conic-gradient(
			var(--color-den-300),
			var(--color-den-500),
			var(--color-den-200),
			var(--color-den-600),
			var(--color-den-300),
			var(--color-den-500),
			var(--color-den-200),
			var(--color-den-600),
			var(--color-den-300)
		);
		box-shadow:
			0 0 0 4px var(--color-den-200),
			0 0 0 5px var(--color-den-400);
		rotate: calc(var(--at, 0) * 48deg);
		transition: rotate 400ms cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	@media (min-width: 48rem) {
		.knob {
			width: 4.75rem;
			height: 4.75rem;
		}
	}

	.knob::after {
		position: absolute;
		inset: 20%;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, var(--color-den-100), var(--color-den-400));
		content: '';
		pointer-events: none;
	}

	.notch {
		position: absolute;
		top: 5%;
		left: 50%;
		z-index: 1;
		width: 0.375rem;
		height: 0.375rem;
		margin-left: -0.1875rem;
		border-radius: 50%;
		background: var(--color-ember);
		pointer-events: none;
	}

	.knob label {
		display: none;
		position: absolute;
		inset: 0;
		border-radius: 50%;
		cursor: pointer;
	}

	input:nth-of-type(1):checked ~ .face .knob label:nth-of-type(1),
	input:nth-of-type(2):checked ~ .face .knob label:nth-of-type(2),
	input:nth-of-type(3):checked ~ .face .knob label:nth-of-type(3),
	input:nth-of-type(4):checked ~ .face .knob label:nth-of-type(4),
	input:nth-of-type(5):checked ~ .face .knob label:nth-of-type(5),
	input:nth-of-type(6):checked ~ .face .knob label:nth-of-type(6) {
		display: block;
	}

	/* The line that is playing. */
	.display {
		display: grid;
		min-width: 0;
		min-height: 4rem;
		align-items: center;
		padding-bottom: 0.75rem;
	}

	.track {
		display: none;
		grid-area: 1 / 1;
	}

	input:nth-of-type(1):checked ~ .face .track:nth-child(1),
	input:nth-of-type(2):checked ~ .face .track:nth-child(2),
	input:nth-of-type(3):checked ~ .face .track:nth-child(3),
	input:nth-of-type(4):checked ~ .face .track:nth-child(4),
	input:nth-of-type(5):checked ~ .face .track:nth-child(5),
	input:nth-of-type(6):checked ~ .face .track:nth-child(6) {
		display: block;
	}

	.title {
		display: block;
		font-family: var(--font-display);
		font-size: clamp(1.375rem, 2.6vw, 2rem);
		font-weight: 700;
		line-height: 1.2;
		color: var(--color-den-700);
	}

	.artist {
		display: block;
		margin-top: 0.125rem;
		font-size: 0.875rem;
		color: var(--color-den-600);
	}

	/* The dial: fine lines, a longer one at each preset, and the needle (Gloed: a light source). */
	.scale {
		position: relative;
		grid-column: 1 / -1;
		height: 2.75rem;
		overflow: hidden;
		border-radius: 0.375rem;
		background:
			repeating-linear-gradient(to right, var(--color-den-400) 0 1px, transparent 1px calc(100% / 30)) 0 100% / 100% 35% no-repeat,
			repeating-linear-gradient(to right, var(--color-den-200) 0 2px, transparent 2px calc(100% / 6)) calc(100% / 12) 100% / 100% 60% no-repeat,
			var(--color-den-950);
		box-shadow: inset 0 2px 8px oklch(0% 0 0 / 0.55);
	}

	.needle {
		position: absolute;
		inset: 0;
		translate: calc((var(--at, 0) + 0.5) / 6 * 100%) 0;
		transition: translate 450ms cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.needle::before {
		position: absolute;
		top: 0;
		bottom: 0;
		left: -1.5px;
		width: 3px;
		background: var(--color-ember);
		box-shadow: 0 0 12px var(--color-ember);
		content: '';
	}

	.keys {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: repeat(6, minmax(0, 1fr));
	}

	.key {
		display: grid;
		height: 2.75rem;
		place-items: center;
		font-family: var(--font-display);
		font-weight: 700;
		color: var(--color-den-700);
	}

	label.key {
		cursor: pointer;
	}

	.key.empty {
		color: var(--color-den-400);
	}

	/* The tuned station: darker, with a line in Gloed under it. */
	input:nth-of-type(1):checked ~ .face .key:nth-child(1),
	input:nth-of-type(2):checked ~ .face .key:nth-child(2),
	input:nth-of-type(3):checked ~ .face .key:nth-child(3),
	input:nth-of-type(4):checked ~ .face .key:nth-child(4),
	input:nth-of-type(5):checked ~ .face .key:nth-child(5),
	input:nth-of-type(6):checked ~ .face .key:nth-child(6) {
		color: var(--color-den-900);
		box-shadow: inset 0 -3px 0 var(--color-ember);
	}

	input:nth-of-type(1):focus-visible ~ .face .key:nth-child(1),
	input:nth-of-type(2):focus-visible ~ .face .key:nth-child(2),
	input:nth-of-type(3):focus-visible ~ .face .key:nth-child(3),
	input:nth-of-type(4):focus-visible ~ .face .key:nth-child(4),
	input:nth-of-type(5):focus-visible ~ .face .key:nth-child(5),
	input:nth-of-type(6):focus-visible ~ .face .key:nth-child(6) {
		outline: 2px solid var(--color-ember);
		outline-offset: 3px;
	}

	/* The speaker beside the dial, where there is room. */
	.grille {
		display: none;
	}

	@media (min-width: 64rem) {
		.face {
			grid-template-columns: auto minmax(0, 1fr) 9rem;
		}

		.scale,
		.keys {
			grid-column: 1 / 3;
		}

		.grille {
			display: block;
			grid-area: 1 / 3 / span 3;
			align-self: stretch;
			border-radius: 0.5rem;
			background: radial-gradient(circle, var(--color-den-600) 1.5px, transparent 2px) 0 0 / 0.625rem 0.625rem var(--color-den-200);
		}
	}

	/* The glovebox, a drawer: the summary is its front, with a pull. */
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

	.pull {
		width: 2rem;
		height: 2rem;
		flex: none;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, var(--color-den-300), var(--color-den-600));
		box-shadow: 0 2px 0 var(--color-den-300);
		transition: translate 200ms ease-out;
	}

	summary:hover .pull {
		translate: 0 2px;
	}

	.glovebox ul {
		display: grid;
		gap: 0.75rem;
		padding: 0.25rem 1rem 1rem;
	}

	@media (min-width: 40rem) {
		.glovebox ul {
			grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
		}
	}

	/* What is inside lies loose, like papers; one straightens under the pointer. */
	.glovebox li {
		padding: 0.875rem 1rem;
		border-radius: 0.5rem;
		background: var(--color-den-50);
		box-shadow:
			0 1px 0 var(--color-den-300),
			0 6px 14px oklch(23% 0.033 175 / 0.12);
		transition: rotate 200ms ease-out;
	}

	.glovebox li:nth-child(odd) {
		rotate: -1.2deg;
	}

	.glovebox li:nth-child(even) {
		rotate: 1deg;
	}

	.glovebox li:hover {
		rotate: 0deg;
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

	/* While GSAP drives the knob and the needle (motion/dash.ts), the CSS transition steps aside. */
	.face:global([data-live]) .knob,
	.face:global([data-live]) .needle {
		transition: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.knob,
		.needle,
		.pull,
		.glovebox li {
			transition: none;
		}
	}
</style>
