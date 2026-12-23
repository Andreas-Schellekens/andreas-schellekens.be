<script lang="ts">
	import { DICTIONARY } from '#lib/i18n.ts';
	import { CAR_CREDIT, PROFILES, SITE_NAME } from '#lib/site.ts';
	import { STOPS, privacyHref, stopHref, type Locale } from '#lib/stops.ts';

	/**
	 * The foot of every page: whose site it is, the route once more, where else to find Andreas,
	 * and the link to the privacy and cookie statement (a page of its own; DECISIONS.md, 2026-12-03).
	 * Last, the credit the licence of the car's model asks for.
	 * Short lines only, no running text.
	 * Contrast on den-900: Mist 15.1:1, den-200 11.4:1.
	 */
	/** `strip`: the route strip floats over the foot of the page on a phone (every stop and case; not the 404 or the privacy page). */
	let { locale, strip = false }: { locale: Locale; strip?: boolean } = $props();

	const words = $derived(DICTIONARY[locale]);
	const year = new Date().getFullYear();
	/* 44 px tall, for a finger. */
	const link = 'inline-flex min-h-11 min-w-11 items-center text-on-night-muted no-underline hover:text-on-night hover:underline underline-offset-4';
</script>

<!-- The bottom padding on a phone keeps the last line clear of the route strip, which floats there. -->
<footer class="bg-night text-caption text-on-night-muted">
	<div class="mx-auto max-w-page px-5 pt-10 {strip ? 'pb-28' : 'pb-10'} md:px-12 md:pt-14 md:pb-10">
		<div class="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-x-24">
			<div class="col-span-2 md:col-span-1">
				<!-- The mark beside the name, as in the header; together they lead Home. -->
				<a href={stopHref(locale, 'home')} class="inline-flex min-h-11 items-center gap-3 font-display text-lg font-bold text-on-night no-underline">
					<span class="mark size-9 shrink-0" aria-hidden="true"></span>
					{SITE_NAME}
				</a>
				<p class="mt-3 max-w-88">{words.footer.role}</p>
			</div>
			<nav aria-label={words.footer.nav}>
				<h2 class="font-semibold text-on-night">{words.notFound.route}</h2>
				<ul class="mt-1 grid">
					{#each STOPS as stop (stop)}
						<li><a href={stopHref(locale, stop)} class={link}>{words.stops[stop]}</a></li>
					{/each}
				</ul>
			</nav>
			<div>
				<h2 class="font-semibold text-on-night">{words.stops.contact}</h2>
				<ul class="mt-1 grid">
					{#each PROFILES as profile (profile.href)}
						<li><a href={profile.href} class={link}>{profile.label === 'mail' ? words.footer.mail : profile.label}</a></li>
					{/each}
				</ul>
			</div>
		</div>
		<div class="mt-10 flex flex-wrap items-center justify-between gap-x-8 border-t border-on-night/15 pt-3 text-sm">
			<p class="tabular-nums">© {year} {SITE_NAME}</p>
			<a href={privacyHref(locale)} class="inline-flex min-h-11 items-center text-on-night-muted underline underline-offset-4 hover:text-on-night">{words.footer.privacy}</a>
		</div>
		<p class="mt-1 text-label leading-relaxed">
			{words.footer.car}: <a href={CAR_CREDIT.href} class="underline underline-offset-4 hover:text-on-night">{CAR_CREDIT.title}</a>
			{words.footer.by} {CAR_CREDIT.author}, <a href={CAR_CREDIT.licenceHref} class="underline underline-offset-4 hover:text-on-night">{CAR_CREDIT.licence}</a>, {words.footer.changed}.
		</p>
	</div>
</footer>
