<script lang="ts">
	import type { ContactContent } from '#lib/content/schema.ts';

	/** Contact under the stage: the ways to reach Andreas as large rows, each one link. From the content file's frontmatter. */
	let { content }: { content: ContactContent } = $props();
</script>

<p class="mt-8 max-w-[38rem] leading-relaxed text-ink md:mt-10">{content.note}</p>
<ul class="mt-6 border-b border-line">
	{#each content.links as link (link.href)}
		<li class="reveal">
			<a
				href={link.href}
				class="group flex items-center justify-between gap-6 border-t border-line py-5 no-underline hover:border-muted md:py-7"
			>
				<span class="min-w-0">
					<span class="block text-[13px] font-semibold tracking-[0.09em] text-muted uppercase">{link.label}</span>
					<span class="mt-1 block font-display text-[clamp(1.125rem,4.6vw,1.75rem)] leading-tight font-bold break-words text-heading">{link.value}</span>
				</span>
				<svg
					aria-hidden="true"
					class="shrink-0 text-muted transition-transform duration-200 ease-out group-hover:translate-x-1 group-hover:text-ember"
					width="24"
					height="24"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					stroke-width="1.6"
					stroke-linecap="round"
				>
					<path d="M3 8h10M9 4l4 4-4 4" />
				</svg>
			</a>
		</li>
	{/each}
</ul>
