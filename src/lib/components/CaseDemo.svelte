<script lang="ts">
	import type { CaseContent } from '#lib/content/schema.ts';

	/**
	 * A demo to play with, at the top of a case: a page of its own under `static/`, in a frame.
	 * It is fetched when the frame comes into view and not before: never with the first view or
	 * during a drive, and never where the cover stands in for it, because a frame that is not
	 * displayed does not come into view.
	 */
	let { demo, cover }: { demo: NonNullable<CaseContent['demo']>; cover: NonNullable<CaseContent['cover']> } = $props();

	let frame: HTMLIFrameElement;
	let near = $state(false);

	$effect(() => {
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) return;
			near = true;
			observer.disconnect();
		});
		observer.observe(frame);
		return () => observer.disconnect();
	});
</script>

<div class="demo mt-10 md:mt-14">
	<iframe bind:this={frame} src={near ? demo.src : undefined} title={demo.title} class="h-225 w-full rounded-2xl border border-line bg-night"></iframe>
	<a href={demo.src} class="font-medium text-ink underline underline-offset-4">
		<picture class="block overflow-hidden rounded-2xl border border-line">
			<source type="image/avif" srcset={cover.src} />
			<img
				src={cover.src.replace(/\.avif$/, '.webp')}
				alt={cover.alt}
				width={cover.width}
				height={cover.height}
				loading="lazy"
				decoding="async"
				class="block h-auto w-full"
			/>
		</picture>
		<span class="mt-2 flex min-h-11 items-center text-base">{demo.open}</span>
	</a>
</div>

<style lang="postcss">
	@reference '../../app.css';

	iframe {
		display: none;
	}

	a {
		display: block;
	}

	/* The frame needs room and a mouse. Narrower than this the gauges of the model monitor lie over
	   its picture; the frame is as high as a screen, and dragging a finger over it turns the demo
	   instead of scrolling the page. It moves, so it also needs motion on, and JS. */
	@media (width >= theme(--breakpoint-xl)) and (pointer: fine) {
		:global(:root.js:not([data-motion='off'])) .demo iframe {
			display: block;
		}

		:global(:root.js:not([data-motion='off'])) .demo a {
			display: none;
		}
	}
</style>
