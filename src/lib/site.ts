/** The site's own origin, for absolute URLs in `hreflang`, canonical links and the sitemap. */
export const SITE_URL = 'https://andreas-schellekens.be';

/** Whose site it is: the Home title, the suffix of every other title, and the schema.org Person. */
export const SITE_NAME = 'Andreas Schellekens';

/** The size of the picture a shared link shows: static/share/<stop>.jpg (scripts/export-share.mjs), and a case's own (routes/share/cases). */
export const SHARE_SIZE = { width: 1200, height: 630 } as const;

/**
 * Where else to find Andreas, for the footer: the same addresses as content/<locale>/contact.md
 * (site.spec.ts keeps them equal), plus his agency. `mail` is named per language by the dictionary.
 */
export const PROFILES = [
	{ label: 'mail', href: 'mailto:andreas.schellekens8@gmail.com' },
	{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/andreas-schellekens/' },
	{ label: 'GitHub', href: 'https://github.com/Andreas-Schellekens' },
	{ label: 'Schellekens Digital', href: 'https://schellekensdigital.be' }
] as const;
