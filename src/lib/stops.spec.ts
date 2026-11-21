import { describe, expect, it } from 'vitest';
import { caseFromPath, caseHref, localeFromPath, stopFromPath, stopHref } from './stops';

describe('stop URLs', () => {
	it('resolve per locale, with each locale its own slugs', () => {
		expect(stopFromPath('/nl/over-mij')).toBe('about');
		expect(stopFromPath('/en/about')).toBe('about');
		expect(stopFromPath('/en')).toBe('home');
		expect(stopFromPath('/en/contact')).toBe('contact');
		expect(stopFromPath('/nl/about')).toBeUndefined();
		expect(stopFromPath('/en/over-mij')).toBeUndefined();
	});

	it('resolve a case page to the Projecten stop, so the car stays parked', () => {
		expect(stopFromPath('/en/projects/topobinder')).toBe('projects');
		expect(stopFromPath('/nl/projecten/topobinder/')).toBe('projects');
		expect(stopFromPath('/nl/projects/topobinder')).toBeUndefined();
	});

	it('leave extra segments under other stops, or two of them under Projecten, unresolved', () => {
		expect(stopFromPath('/nl/over-mij/x')).toBeUndefined();
		expect(stopFromPath('/en/contact/x')).toBeUndefined();
		expect(stopFromPath('/nl/projecten/a/b')).toBeUndefined();
	});

	it('read the case slug from a path and build its href', () => {
		expect(caseFromPath('/nl/projecten/topobinder')).toBe('topobinder');
		expect(caseFromPath('/en/projects/topobinder/')).toBe('topobinder');
		expect(caseFromPath('/en/projects')).toBeUndefined();
		expect(caseFromPath('/en/about/topobinder')).toBeUndefined();
		expect(caseHref('nl', 'topobinder')).toBe('/nl/projecten/topobinder');
		expect(caseHref('en', 'topobinder')).toBe('/en/projects/topobinder');
	});

	it('build hrefs per locale', () => {
		expect(stopHref('en', 'projects')).toBe('/en/projects');
		expect(stopHref('nl', 'projects')).toBe('/nl/projecten');
		expect(stopHref('en', 'home')).toBe('/en');
	});

	it('read the locale from a path', () => {
		expect(localeFromPath('/en/about')).toBe('en');
		expect(localeFromPath('/nl')).toBe('nl');
		expect(localeFromPath('/')).toBeUndefined();
		expect(localeFromPath('/de/x')).toBeUndefined();
	});
});
