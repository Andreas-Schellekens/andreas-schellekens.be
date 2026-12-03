import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { PROFILES } from './site.ts';
import { LOCALES } from './stops.ts';

test('the footer links to the same addresses as the Contact page', () => {
	for (const locale of LOCALES) {
		const contact = readFileSync(`content/${locale}/contact.md`, 'utf8');
		for (const profile of PROFILES.filter((profile) => profile.label !== 'Schellekens Digital')) expect(contact).toContain(profile.href);
	}
});
