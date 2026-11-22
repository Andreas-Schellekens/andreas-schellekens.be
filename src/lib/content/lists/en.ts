import type { CaseCardContent, ShortContent } from '../schema.ts';

/** What Projecten lists in this language (cases.ts): the cards of the cases and the short projects. */
export const cards = import.meta.glob<CaseCardContent>('/content/en/cases/*.md', { eager: true, import: 'default', query: '?card' });
export const shorts = import.meta.glob<ShortContent>('/content/en/projects/*.md', { eager: true, import: 'default' });
