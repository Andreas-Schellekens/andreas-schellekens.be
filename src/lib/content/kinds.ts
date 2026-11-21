/**
 * What a project was made for. Projecten lists one section per kind, in this order. In a module
 * of its own, without the schemas: the app needs the list at run time, and importing it from
 * schema.ts would pull valibot into the browser.
 */
export const PROJECT_KINDS = ['client', 'own', 'school'] as const;
export type ProjectKind = (typeof PROJECT_KINDS)[number];
