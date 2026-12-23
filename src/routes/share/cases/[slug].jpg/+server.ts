import { error } from '@sveltejs/kit';
import sharp from 'sharp';
import { caseContent, caseSlugs } from '#lib/content/cases.ts';
import { SHARE_SIZE } from '#lib/site.ts';
import type { EntryGenerator, RequestHandler } from './$types';

/**
 * The picture a shared link to a case shows: its own cover as a JPEG, cut to the size link previews
 * use (they do not read AVIF). Made while the site is built, so a new case still needs a content
 * file only. A case without a cover shares the picture of Projecten (PageMeta.svelte).
 */
export const prerender = true;

export const entries: EntryGenerator = async () => {
	const cases = await Promise.all(caseSlugs().map(async (slug) => ({ slug, work: await caseContent('nl', slug) })));
	return cases.filter(({ work }) => work?.cover).map(({ slug }) => ({ slug }));
};

export const GET: RequestHandler = async ({ params }) => {
	const cover = (await caseContent('nl', params.slug))?.cover;
	if (!cover) error(404, 'Not found');
	const picture = await sharp(`static${cover.src}`)
		.resize(SHARE_SIZE.width, SHARE_SIZE.height, { position: 'top' })
		.jpeg({ quality: 82, mozjpeg: true })
		.toBuffer();
	return new Response(new Uint8Array(picture), { headers: { 'Content-Type': 'image/jpeg' } });
};
