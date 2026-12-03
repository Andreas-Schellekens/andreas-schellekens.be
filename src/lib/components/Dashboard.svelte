<script lang="ts">
	import type { AboutContent } from '#lib/content/schema.ts';

	/**
	 * The radio and the glovebox of "Onderweg" as a real car radio (Andreas, 2026-12-03: the first
	 * two looks were dull; he showed a photo of a head unit). Three looks to choose from
	 * (docs/VARIANTS.md):
	 *
	 * - `c`, the head unit: a knob, a display with the preset number, six keys, and a glovebox lid
	 *   with a grip under it;
	 * - `d`, the tuner: a light faceplate, a dial whose needle slides to the station, a drawer;
	 * - `e`, the screen: a turning record, level bars, the presets as keys with their names;
	 * - `f`, what he chose: the tuner `d` with the knob of `c` beside its line.
	 *
	 * Still no script here: the radio is a group of radio inputs and the glovebox a `<details>`, so
	 * all three work with the keyboard and without JavaScript. The checked input sets `--at` on the
	 * face (the index of the preset), which turns the knob and moves the needle. GSAP adds to that
	 * from the layout (motion/dash.ts), found by `data-dash`.
	 */
	type Offroad = NonNullable<AboutContent['offroad']>;
	let { content, look, preset }: { content: Offroad; look: 'c' | 'd' | 'e' | 'f'; preset: string } = $props();

	/** `f` is Andreas's pick (2026-12-03): the tuner `d` with the knob of `c`. */
	const base = $derived(look === 'f' ? 'd' : look);
	const knob = $derived(look === 'c' || look === 'f');

	const presets = $derived(content.radio?.presets ?? []);
	/** A car radio has six preset keys; the ones without a preset are there, unlit. */
	const SLOTS = [0, 1, 2, 3, 4, 5];
</script>

<div class="dash reveal look-{base}" class:knobbed={look === 'f'} class:with-photo={content.photo} data-dash={look}>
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
					aria-label="{preset} {i + 1}: {item.title}{item.artist ? `, ${item.artist}` : ''}"
				/>
			{/each}

			<div class="face" aria-hidden="true">
				{#if knob}
					<!-- The knob tunes to the next preset: of its labels, the one for the next is on top. -->
					<div class="knob">
						{#each presets as _, i (i)}
							<label for="preset-{(i + 1) % presets.length}"></label>
						{/each}
						<span class="notch"></span>
					</div>
				{/if}
				{#if base === 'e'}
					<div class="disc"><span></span></div>
				{/if}

				<div class="display">
					{#each presets as item, i (i)}
						<p class="track">
							<span class="num tabular-nums">{i + 1}</span>
							<span class="title">{item.title}</span>
							{#if item.artist}<span class="artist">{item.artist}</span>{/if}
						</p>
					{/each}
					{#if base === 'e'}
						<div class="eq"><span></span><span></span><span></span><span></span><span></span></div>
					{/if}
				</div>

				{#if base === 'd'}
					<div class="scale"><span class="needle"></span></div>
				{/if}

				<div class="keys">
					{#each SLOTS as i (i)}
						{#if presets[i]}
							<label for="preset-{i}" class="key tabular-nums">
								<span>{i + 1}</span>
								{#if base === 'e'}<span class="name">{presets[i].title}</span>{/if}
							</label>
						{:else if base !== 'e'}
							<span class="key empty tabular-nums">{i + 1}</span>
						{/if}
					{/each}
				</div>

				{#if base === 'd'}
					<div class="grille"></div>
				{/if}
			</div>
		</fieldset>
	{/if}

	{#if content.glovebox}
		<details class="glovebox">
			<summary>
				<span class="name">{content.glovebox.title}</span>
				<span class="grip" aria-hidden="true"></span>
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

<style>
	/* The dashboard: one dark panel, the photo at the left, the radio and the glovebox beside it. */
	.dash {
		display: grid;
		gap: 1rem;
		padding: 1rem;
		border-radius: 1rem;
		background: var(--color-den-900);
		color: var(--color-den-50);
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
		align-self: start;
		border-radius: 0.75rem;
		background: var(--color-den-800);
	}

	.photo img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.radio {
		min-width: 0;
		margin: 0;
		border-radius: 0.75rem;
	}

	legend {
		float: left;
		width: 100%;
		padding: 0;
		font-size: 0.875rem;
		font-weight: 600;
	}

	/* The inputs are there for the keyboard and for screen readers; the keys are their labels. */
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
		padding-top: 0.75rem;
	}

	/* The checked preset: its index for the knob and the needle, its track, its key. */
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
		display: grid;
	}

	.display {
		display: grid;
		align-items: center;
		min-width: 0;
	}

	.title {
		grid-column: 1;
		font-family: var(--font-display);
		font-weight: 700;
		line-height: 1.2;
	}

	.artist {
		grid-column: 1;
		margin-top: 0.125rem;
		font-size: 0.875rem;
	}

	.key {
		display: grid;
		place-items: center;
		font-weight: 600;
	}

	label.key,
	.knob label {
		cursor: pointer;
	}

	label.key:active {
		translate: 0 1px;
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

	/* The glovebox: the summary is its lid. */
	.glovebox {
		min-width: 0;
		border-radius: 0.75rem;
	}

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

	.glovebox li {
		padding: 0.875rem 1rem;
		border-radius: 0.5rem;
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

	/*
	 * Look c, the head unit. Contrast: Mist on den-950 16.9:1, den-300 on den-950 9.5:1, the preset
	 * number in Gloed on den-950 3.4:1 (large and bold, and the number is also on its key).
	 */
	.look-c .radio {
		padding: 0.875rem;
		border: 1px solid var(--color-den-600);
		background: linear-gradient(var(--color-den-700), var(--color-den-800));
		box-shadow: inset 0 1px 0 oklch(100% 0 0 / 0.08);
	}

	.look-c legend {
		color: var(--color-den-200);
	}

	.look-c .face {
		grid-template-columns: auto minmax(0, 1fr);
		gap: 0.75rem 1rem;
		align-items: center;
	}

	.knob {
		position: relative;
		width: 3.75rem;
		height: 3.75rem;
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
			0 0 0 4px var(--color-den-950),
			0 0 0 5px var(--color-den-600);
		rotate: calc(var(--at, 0) * 48deg);
		transition: rotate 400ms cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	@media (min-width: 48rem) {
		.knob {
			width: 4.75rem;
			height: 4.75rem;
			margin: 0 0.5rem;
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
	}

	input:nth-of-type(1):checked ~ .face .knob label:nth-of-type(1),
	input:nth-of-type(2):checked ~ .face .knob label:nth-of-type(2),
	input:nth-of-type(3):checked ~ .face .knob label:nth-of-type(3),
	input:nth-of-type(4):checked ~ .face .knob label:nth-of-type(4),
	input:nth-of-type(5):checked ~ .face .knob label:nth-of-type(5),
	input:nth-of-type(6):checked ~ .face .knob label:nth-of-type(6) {
		display: block;
	}

	.look-c .display {
		min-height: 4.75rem;
		padding: 0.75rem 1rem;
		border: 1px solid var(--color-den-800);
		border-radius: 0.5rem;
		background: var(--color-den-950);
		box-shadow: inset 0 2px 8px oklch(0% 0 0 / 0.55);
	}

	.look-c .track {
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: 1rem;
		align-items: center;
	}

	.look-c .title {
		font-size: clamp(1.125rem, 2vw, 1.5rem);
	}

	.look-c .artist {
		color: var(--color-den-300);
	}

	.num {
		display: none;
	}

	.look-c .num {
		display: block;
		grid-area: 1 / 2 / span 2;
		font-family: var(--font-display);
		font-size: 2.25rem;
		font-weight: 700;
		line-height: 1;
		color: var(--color-ember);
	}

	.look-c .keys {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 0.375rem;
	}

	.look-c .key {
		height: 2.75rem;
		border: 1px solid var(--color-den-600);
		border-bottom-width: 3px;
		border-radius: 0.375rem;
		background: var(--color-den-900);
	}

	.look-c .key.empty {
		border-color: var(--color-den-700);
		color: var(--color-den-400);
	}

	/* The keys in pairs, as on the radio in his photo. */
	@media (min-width: 40rem) {
		.look-c .key:nth-child(2),
		.look-c .key:nth-child(4) {
			margin-right: 0.625rem;
		}
	}

	input:nth-of-type(1):checked ~ .face .key:nth-child(1),
	input:nth-of-type(2):checked ~ .face .key:nth-child(2),
	input:nth-of-type(3):checked ~ .face .key:nth-child(3),
	input:nth-of-type(4):checked ~ .face .key:nth-child(4),
	input:nth-of-type(5):checked ~ .face .key:nth-child(5),
	input:nth-of-type(6):checked ~ .face .key:nth-child(6) {
		border-color: var(--color-ember);
		background: var(--color-ember);
		color: var(--color-white);
	}

	/* The lid, with the grip in its middle. */
	.look-c .glovebox {
		overflow: hidden;
		border: 1px solid var(--color-den-600);
		background: var(--color-den-800);
	}

	.look-c summary {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		min-height: 4.5rem;
		background: linear-gradient(var(--color-den-700), var(--color-den-800));
		box-shadow: inset 0 1px 0 oklch(100% 0 0 / 0.08);
	}

	/* In the middle of the lid where there is room; beside the title on a phone. */
	@media (min-width: 40rem) {
		.look-c summary {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		}
	}

	.look-c .grip {
		width: 5rem;
		height: 2rem;
		background:
			linear-gradient(var(--color-den-500), var(--color-den-500)) 50% 30% / 46% 1px no-repeat,
			linear-gradient(var(--color-den-500), var(--color-den-500)) 50% 50% / 46% 1px no-repeat,
			linear-gradient(var(--color-den-500), var(--color-den-500)) 50% 70% / 46% 1px no-repeat,
			var(--color-den-900);
		clip-path: polygon(0 0, 100% 0, 86% 100%, 14% 100%);
	}

	@media (min-width: 40rem) {
		.look-c .grip {
			width: 6.5rem;
		}
	}

	.look-c .glovebox ul {
		padding-top: 1rem;
	}

	.look-c .glovebox li,
	.look-d .glovebox li {
		background: var(--color-den-50);
		color: var(--color-den-900);
	}

	/*
	 * Look d, the tuner: a light faceplate on the dark dashboard. Contrast on den-100: den-900
	 * 13.7:1, den-700 8.3:1, den-600 6.0:1. The unlit numbers (den-400, 2.5:1) are keys without a
	 * preset: not text to read.
	 */
	.look-d .radio {
		padding: 1rem;
		border: 1px solid var(--color-den-300);
		background: var(--color-den-100);
		color: var(--color-den-900);
	}

	.look-d legend {
		color: var(--color-den-600);
	}

	.look-d .face {
		grid-template-columns: minmax(0, 1fr);
		column-gap: 1.25rem;
	}

	.look-d .display {
		min-height: 4rem;
		padding-bottom: 0.75rem;
	}

	.look-d .title {
		font-size: clamp(1.375rem, 2.6vw, 2rem);
		color: var(--color-den-700);
	}

	.look-d .artist {
		color: var(--color-den-600);
	}

	.scale {
		position: relative;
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

	.look-d .keys {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
	}

	.look-d .key {
		height: 2.75rem;
		font-family: var(--font-display);
		font-weight: 700;
		color: var(--color-den-700);
	}

	.look-d .key.empty {
		color: var(--color-den-400);
	}

	.look-d input:nth-of-type(1):checked ~ .face .key:nth-child(1),
	.look-d input:nth-of-type(2):checked ~ .face .key:nth-child(2),
	.look-d input:nth-of-type(3):checked ~ .face .key:nth-child(3),
	.look-d input:nth-of-type(4):checked ~ .face .key:nth-child(4),
	.look-d input:nth-of-type(5):checked ~ .face .key:nth-child(5),
	.look-d input:nth-of-type(6):checked ~ .face .key:nth-child(6) {
		border: 0;
		background: none;
		color: var(--color-den-900);
		box-shadow: inset 0 -3px 0 var(--color-ember);
	}

	/* The speaker beside the dial, where there is room. */
	.grille {
		display: none;
	}

	@media (min-width: 64rem) {
		.look-d .face {
			grid-template-columns: minmax(0, 1fr) 9rem;
		}

		.look-d .display,
		.look-d .scale,
		.look-d .keys {
			grid-column: 1;
		}

		.grille {
			display: block;
			grid-area: 1 / 2 / span 3;
			border-radius: 0.5rem;
			background: radial-gradient(circle, var(--color-den-600) 1.5px, transparent 2px) 0 0 / 0.625rem 0.625rem var(--color-den-200);
		}
	}

	/* Look f: the knob of c stands beside the line; the dial and its numbers take the full width. */
	.knobbed .face {
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: 1rem;
		align-items: center;
	}

	.knobbed .knob {
		margin: 0 0.25rem 0.75rem 0.25rem;
		box-shadow:
			0 0 0 4px var(--color-den-200),
			0 0 0 5px var(--color-den-400);
	}

	.knobbed .scale,
	.knobbed .keys {
		grid-column: 1 / -1;
	}

	@media (min-width: 64rem) {
		.look-d.knobbed .face {
			grid-template-columns: auto minmax(0, 1fr) 9rem;
		}

		.look-d.knobbed .display {
			grid-column: 2;
		}

		.look-d.knobbed .scale,
		.look-d.knobbed .keys {
			grid-column: 1 / 3;
		}

		.knobbed .grille {
			grid-area: 1 / 3 / span 3;
			align-self: stretch;
		}
	}

	/* The drawer: a pull on its front, and what is inside lies loose, like papers. */
	.look-d .glovebox {
		border: 1px solid var(--color-den-300);
		background: var(--color-den-100);
		color: var(--color-den-900);
	}

	.look-d .grip {
		width: 2rem;
		height: 2rem;
		flex: none;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, var(--color-den-300), var(--color-den-600));
		box-shadow: 0 2px 0 var(--color-den-300);
	}

	.look-d .glovebox li {
		box-shadow: 0 1px 0 var(--color-den-300), 0 6px 14px oklch(23% 0.033 175 / 0.12);
		transition: rotate 200ms ease-out;
	}

	.look-d .glovebox li:nth-child(odd) {
		rotate: -1.2deg;
	}

	.look-d .glovebox li:nth-child(even) {
		rotate: 1deg;
	}

	.look-d .glovebox li:hover {
		rotate: 0deg;
	}

	/* Look e, the screen. Contrast on den-950: Mist 16.9:1, den-300 9.5:1, den-200 12.8:1; white on Gloed 5.6:1. */
	.look-e .radio {
		padding: 1.25rem;
		border: 1px solid var(--color-den-700);
		border-radius: 1rem;
		background: var(--color-den-950);
	}

	.look-e legend {
		color: var(--color-den-300);
	}

	.look-e .face {
		grid-template-columns: auto minmax(0, 1fr);
		gap: 1rem 1.25rem;
		align-items: center;
	}

	.disc {
		position: relative;
		width: 4.5rem;
		height: 4.5rem;
		border: 1px solid var(--color-den-700);
		border-radius: 50%;
		background:
			conic-gradient(transparent 0 70%, oklch(100% 0 0 / 0.14) 85%, transparent),
			repeating-radial-gradient(var(--color-den-900) 0 2px, var(--color-den-800) 2px 4px);
	}

	@media (min-width: 48rem) {
		.disc {
			width: 6.5rem;
			height: 6.5rem;
		}
	}

	.disc span {
		position: absolute;
		inset: 34%;
		border-radius: 50%;
		background: var(--color-ember);
	}

	.look-e .title {
		font-size: clamp(1.25rem, 2.4vw, 1.875rem);
	}

	.look-e .artist {
		color: var(--color-den-300);
	}

	.eq {
		display: flex;
		grid-area: 2 / 1;
		height: 1.25rem;
		align-items: flex-end;
		gap: 3px;
		margin-top: 0.625rem;
	}

	.eq span {
		width: 4px;
		height: 100%;
		border-radius: 1px;
		background: var(--color-ember);
		transform: scaleY(0.45);
		transform-origin: 50% 100%;
	}

	.eq span:nth-child(2) {
		transform: scaleY(0.9);
	}

	.eq span:nth-child(3) {
		transform: scaleY(0.6);
	}

	.eq span:nth-child(4) {
		transform: scaleY(1);
	}

	.eq span:nth-child(5) {
		transform: scaleY(0.35);
	}

	.look-e .keys {
		display: flex;
		flex-wrap: wrap;
		grid-column: 1 / -1;
		gap: 0.5rem;
	}

	.look-e .key {
		display: inline-flex;
		min-width: 0;
		height: 2.75rem;
		align-items: center;
		gap: 0.5rem;
		padding: 0 0.875rem;
		border: 1px solid var(--color-den-600);
		border-radius: 999px;
	}

	.look-e .key .name {
		overflow: hidden;
		font-weight: 500;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* A shelf that slides open under the screen; what is on it is dark, like the screen. */
	.look-e .glovebox {
		border: 1px solid var(--color-den-700);
		border-radius: 1rem;
		background: var(--color-den-800);
	}

	.look-e .grip {
		width: 3rem;
		height: 0.375rem;
		flex: none;
		border-radius: 999px;
		background: var(--color-den-300);
		transition: translate 200ms ease-out;
	}

	.look-e .glovebox[open] .grip {
		translate: 0 3px;
	}

	.look-e .glovebox li {
		border-top: 2px solid var(--color-ember);
		border-radius: 0.25rem 0.25rem 0.5rem 0.5rem;
		background: var(--color-den-950);
	}

	.look-e .glovebox li p {
		color: var(--color-den-200);
	}

	/* While GSAP drives the knob and the needle (motion/dash.ts), the CSS transition steps aside. */
	.face:global([data-live]) .knob,
	.face:global([data-live]) .needle {
		transition: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.knob,
		.needle {
			transition: none;
		}
	}
</style>
