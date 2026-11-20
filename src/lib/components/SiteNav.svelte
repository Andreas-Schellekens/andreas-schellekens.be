<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { DICTIONARY } from '#lib/i18n.ts';
	import { onRoute } from '#lib/stage/route.ts';
	import { stageState } from '#lib/stage/state.svelte.ts';
	import { STOPS, stopHref, stopIndex, type Locale, type StopId } from '#lib/stops.ts';
	import { routePath, routeWalker, type Point } from './routeLine.ts';

	let {
		locale,
		current,
		label = DICTIONARY[locale].nav,
		compact = false
	}: { locale: Locale; current: StopId; label?: string; compact?: boolean } = $props();

	// Variant `?map=c` draws the route as a small winding road; a and b as a straight line.
	const shape = $derived(stageState.variants?.map === 'c' ? 'winding' : 'straight');

	let box = $state<HTMLElement>();
	let marker = $state<HTMLElement>();
	const dots: HTMLElement[] = [];
	let route = $state({ d: '', width: 0, height: 0 });
	let at: ((index: number) => Point) | undefined;
	// Where the car is on the route, as a fractional stop index. It starts at the page landed on;
	// after that only the stage moves it, every frame of a drive (the link changes before the car arrives).
	let index = untrack(() => stopIndex(current));

	function place() {
		if (!marker || !at) return;
		const { x, y } = at(index);
		marker.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
	}

	/** Measures the dot centres (on mount, resize and font swap) and redraws the route through them. */
	function measure() {
		if (!box) return;
		const origin = box.getBoundingClientRect();
		const centres = dots.map((dot) => {
			const r = dot.getBoundingClientRect();
			return { x: r.left + r.width / 2 - origin.left, y: r.top + r.height / 2 - origin.top };
		});
		route = { d: routePath(centres, shape), width: origin.width, height: origin.height };
		at = routeWalker(centres, shape);
		place();
	}

	onMount(() => {
		const observer = new ResizeObserver(measure);
		observer.observe(box!);
		for (const dot of dots) observer.observe(dot.parentElement!);
		const stop = onRoute((next) => {
			index = next;
			place();
		});
		return () => {
			observer.disconnect();
			stop();
		};
	});

	$effect(() => {
		void shape;
		measure();
	});
</script>

<!--
	The route as the primary navigation: the stops in driving order, each a dot on the route with
	its name below. The current page's link is marked at once (navigation never waits); the lit
	marker is the car, and it travels along the route in step with the drive. Without JS the
	current dot itself is lit and there is no line.
	Eager code preload: the four stop routes are tiny, so a click never waits for a chunk.
-->
<nav aria-label={label} data-sveltekit-preload-code="eager">
	<div bind:this={box} class="relative">
		{#if route.d}
			<svg
				aria-hidden="true"
				class="pointer-events-none absolute inset-0 overflow-visible"
				width={route.width}
				height={route.height}
			>
				{#if shape === 'winding'}
					<path d={route.d} fill="none" stroke="var(--color-line)" stroke-width="7" stroke-linecap="round" />
					<path d={route.d} fill="none" stroke="var(--color-paper)" stroke-width="1" stroke-dasharray="3 4" />
				{:else}
					<path d={route.d} fill="none" stroke="var(--color-line)" stroke-width="2" />
				{/if}
			</svg>
		{/if}
		<ol class="relative grid grid-cols-4 {compact ? 'md:w-[26rem]' : 'md:w-[30rem]'}">
			{#each STOPS as stop, i (stop)}
				<li class="flex justify-center">
					<a
						href={stopHref(locale, stop)}
						aria-current={stop === current ? 'page' : undefined}
						class="group flex flex-col items-center justify-center px-1 font-medium text-muted hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink {compact
							? 'min-h-11 gap-1.5 text-[12px] md:text-[13px]'
							: 'min-h-13 gap-2 text-[13px] md:min-h-11 md:text-[15px]'}"
					>
						<span
							bind:this={dots[i]}
							data-route-dot
							class="size-2.5 rounded-full border-2 border-muted bg-paper group-aria-[current=page]:border-ember group-aria-[current=page]:bg-ember group-aria-[current=page]:shadow-[0_0_14px_3px_oklch(53.5%_0.152_34/0.5)] js:group-aria-[current=page]:bg-paper js:group-aria-[current=page]:shadow-none"
						></span>
						{DICTIONARY[locale].stops[stop]}
					</a>
				</li>
			{/each}
		</ol>
		<span
			bind:this={marker}
			data-route-marker
			aria-hidden="true"
			class="pointer-events-none absolute top-0 left-0 -mt-1.5 -ml-1.5 hidden size-3 rounded-full bg-ember shadow-[0_0_14px_3px_oklch(53.5%_0.152_34/0.5)] will-change-transform js:block"
		></span>
	</div>
</nav>
