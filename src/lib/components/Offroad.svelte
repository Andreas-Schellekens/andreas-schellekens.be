<script lang="ts">
	import type { AboutContent } from '#lib/content/schema.ts';
	import { DICTIONARY } from '#lib/i18n.ts';
	import type { Locale } from '#lib/stops.ts';

	/**
	 * "Onderweg" on Over mij: Andreas outside his work (DECISIONS.md, 2026-12-03). His photo on a
	 * dark dashboard, with a car radio that shows what he listens to and a glovebox that opens on
	 * his hobbies and games, as things and polaroids lying loose. All from the content file (`offroad` in about.md); each part shows only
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

	type Picture = NonNullable<NonNullable<AboutContent['offroad']>['photo']>;

	const words = $derived(DICTIONARY[locale].offroad);
	const presets = $derived(content.radio?.presets ?? []);
	/** A car radio has six presets; the ones without a song are there, unlit. */
	const SLOTS = [0, 1, 2, 3, 4, 5];
</script>

{#snippet picture(image: Picture)}
	<picture>
		<source type="image/avif" srcset={image.src} />
		<img src={image.src.replace(/\.avif$/, '.webp')} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" />
	</picture>
{/snippet}

<section aria-labelledby="offroad" class="mt-14 md:mt-20">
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
							<li class:polaroid={item.photo} class:real={item.cutout || item.fan || item.turn || item.receipt} class:thing={item.object && !item.photo && !item.cutout && !item.fan && !item.turn && !item.receipt}>
								{#if item.fan}
									<div class="fan">
										{#each item.fan as card, n (card.src)}
											<span class="card" style:--n={n - (item.fan.length - 1) / 2}>{@render picture(card)}</span>
										{/each}
									</div>
								{:else if item.turn}
									<!-- One cell of the sheet; motion/dash.ts shows another while the thing is turned. -->
									<div
										class="turn"
										role="img"
										aria-label={item.turn.alt}
										data-turn
										data-frames={item.turn.frames}
										data-columns={item.turn.columns}
										style:aspect-ratio="{item.turn.width} / {item.turn.height}"
										style:background-image="image-set(url({item.turn.src}) type('image/avif'), url({item.turn.src.replace(/\.avif$/, '.webp')}) type('image/webp'))"
										style:background-size="{item.turn.columns * 100}% {Math.ceil(item.turn.frames / item.turn.columns) * 100}%"
									></div>
								{:else if item.receipt}
									<!-- A till receipt: the shop, the lines, the total, on a slip torn off at the foot. -->
									<div class="receipt">
										<div class="slip">
											<p class="shop">{item.receipt.shop}</p>
											{#each item.receipt.lines as line (line.label)}
												<p class="line"><span>{line.label}</span><span>{line.amount}</span></p>
											{/each}
											<p class="line total"><span>{item.receipt.total.label}</span><span>{item.receipt.total.amount}</span></p>
										</div>
									</div>
								{:else if item.cutout}
									<div class="cutout">{@render picture(item.cutout)}</div>
								{:else if item.photo}
									<div class="print" style:aspect-ratio="{item.photo.width} / {item.photo.height}">{@render picture(item.photo)}</div>
								{:else if item.object}
									<svg viewBox="0 0 48 48" aria-hidden="true">
										{#if item.object === 'controller'}
											<path d="M15 15h18c6 0 9 5 10 12 1 6-1 9-4 9-3 0-5-4-8-4H17c-3 0-5 4-8 4-3 0-5-3-4-9 1-7 4-12 10-12Z" />
											<path d="M16 20v8M12 24h8" />
											<circle cx="31" cy="27" r="1.5" />
											<circle class="lit" cx="35" cy="22" r="1.75" />
										{:else if item.object === 'cards'}
											<rect x="8" y="12" width="20" height="28" rx="3" transform="rotate(-10 18 26)" />
											<rect x="20" y="9" width="20" height="28" rx="3" transform="rotate(8 30 23)" />
											<circle class="lit" cx="30" cy="23" r="3" />
										{:else}
											<path d="M5 15h38v15h-3v4h-9v-4h-3v4H8v-4H5Z" />
											<path d="M10 20h6v5h-6ZM21 20h6v5h-6ZM32 20h6v5h-6Z" />
										{/if}
									</svg>
								{/if}
								<div>
									<h3>{item.title}</h3>
									<p>{item.text}</p>
								</div>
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

	/* The line that is playing. On phones room for a title on two lines, so tuning never moves the dial. */
	.display {
		display: grid;
		min-width: 0;
		min-height: 4rem;
		align-items: center;
		padding-bottom: 0.75rem;
	}

	@media (max-width: 47.99rem) {
		.display {
			min-height: 5.75rem;
		}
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

	/* The things lie in a space with depth: they turn up out of the box when it opens (motion/dash.ts). */
	.glovebox ul {
		perspective: 40rem;
		display: grid;
		/* Each thing keeps its own height: a note is not as tall as the polaroid beside it. */
		align-items: start;
		gap: 0.75rem;
		padding: 0.25rem 1rem 1rem;
	}

	@media (min-width: 40rem) {
		.glovebox ul {
			grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
		}
	}

	/* What is inside lies loose, like papers. */
	.glovebox li {
		padding: 0.875rem 1rem;
		border-radius: 0.5rem;
		background: var(--color-den-50);
		box-shadow:
			0 1px 0 var(--color-den-300),
			0 6px 14px oklch(23% 0.033 175 / 0.12);
	}

	.glovebox li:nth-child(odd) {
		rotate: -1.2deg;
	}

	.glovebox li:nth-child(even) {
		rotate: 1deg;
	}

	/* A thing: drawn in line, in the colour of the page; its one lamp is lit (Gloed). */
	.glovebox li.thing {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 0.875rem;
		align-items: start;
	}

	.glovebox svg {
		width: 3rem;
		height: 3rem;
		fill: none;
		stroke: var(--color-den-700);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.glovebox svg .lit {
		fill: var(--color-ember);
		stroke: none;
	}

	.glovebox picture,
	.glovebox picture img {
		display: block;
		width: 100%;
		height: 100%;
	}

	/* A polaroid: the photo in a white frame, wider at the bottom, where the line is written. */
	.glovebox li.polaroid {
		padding: 0.5rem 0.5rem 0.875rem;
		border-radius: 0.1875rem;
		background: var(--color-white);
	}

	/* The print takes the shape of its photo. */
	.print {
		overflow: hidden;
		margin-bottom: 0.625rem;
		background: var(--color-den-200);
	}

	.print :global(img) {
		object-fit: cover;
	}

	/*
	 * A real thing: a cut-out picture lying in the box itself, no paper under it, its name beside
	 * or under it. Its shadow is in the picture's own shape.
	 */
	.glovebox li.real {
		padding: 0.5rem 0.5rem 0.75rem;
		background: none;
		box-shadow: none;
		text-align: center;
	}

	/* A thing to turn round: one cell of its sheet shows; the rest lies outside the box. */
	.turn {
		width: min(100%, 14rem);
		margin: 0 auto 0.25rem;
		background-repeat: no-repeat;
		background-position: 0 0;
		filter: drop-shadow(0 0.75rem 0.5rem oklch(23% 0.033 175 / 0.35));
	}

	/* A till receipt: a narrow white slip, torn off in a zigzag at the foot. The shadow is on the
	   wrapper, because the mask that tears the slip would cut it off. */
	.receipt {
		width: min(100%, 11.5rem);
		margin: 0 auto 0.75rem;
		rotate: -2.5deg;
		filter: drop-shadow(0 0.5rem 0.4rem oklch(23% 0.033 175 / 0.3));
	}

	.slip {
		padding: 0.75rem 0.75rem 1.25rem;
		background: var(--color-white);
		color: var(--color-den-900);
		font-size: 0.75rem;
		font-variant-numeric: tabular-nums;
		line-height: 1.35;
		text-align: left;
		mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 0.625rem 100%;
	}

	.shop {
		padding-bottom: 0.4rem;
		border-bottom: 1px dashed var(--color-den-400);
		margin-bottom: 0.4rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-align: center;
		text-transform: uppercase;
	}

	.line {
		display: flex;
		gap: 0.75rem;
		justify-content: space-between;
	}

	.line.total {
		padding-top: 0.4rem;
		border-top: 1px dashed var(--color-den-400);
		margin-top: 0.4rem;
		font-weight: 700;
	}

	.cutout {
		width: min(100%, 11rem);
		margin: 0 auto 0.75rem;
		filter: drop-shadow(0 0.75rem 0.5rem oklch(23% 0.033 175 / 0.35));
	}

	.cutout :global(img) {
		height: auto;
	}

	/* A hand of cards: fanned, the middle one highest; they spread under the pointer, the one hover effect in the box (Andreas). */
	.fan {
		display: flex;
		height: 9.5rem;
		align-items: center;
		justify-content: center;
		margin-bottom: 0.75rem;
	}

	.card {
		flex: none;
		width: 5.75rem;
		margin-inline: -1.5rem;
		overflow: hidden;
		border-radius: 0.3125rem;
		box-shadow: 0 0.5rem 0.75rem oklch(23% 0.033 175 / 0.3);
		rotate: calc(var(--n) * 9deg);
		translate: 0 calc(var(--n) * var(--n) * 0.35rem);
		transition:
			rotate 300ms cubic-bezier(0.2, 0.7, 0.2, 1),
			translate 300ms cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.glovebox li:hover .card {
		rotate: calc(var(--n) * 16deg);
		translate: calc(var(--n) * 1.5rem) calc(var(--n) * var(--n) * 0.6rem);
	}

	.glovebox li.polaroid div {
		padding-inline: 0.375rem;
	}

	.glovebox li.polaroid:nth-child(n) {
		rotate: 2.2deg;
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

	/* There the knob also turns under the finger, so a touch on it must not scroll the page. */
	.face:global([data-live]) .knob {
		touch-action: none;
	}

	.face:global([data-live]) .knob label {
		cursor: grab;
	}

	@media (prefers-reduced-motion: reduce) {
		.knob,
		.needle,
		.pull,
		.card {
			transition: none;
		}
	}
</style>
