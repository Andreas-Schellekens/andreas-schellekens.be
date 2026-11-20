import { describe, expect, it } from 'vitest';
import { localeFromPath, stopFromPath, stopHref } from './stops';

describe('stop URLs', () => {
	it('resolve per locale, with each locale its own slugs', () => {
		expect(stopFromPath('/nl/over-mij')).toBe('about');
		expect(stopFromPath('/en/about')).toBe('about');
		expect(stopFromPath('/en')).toBe('home');
		expect(stopFromPath('/en/contact')).toBe('contact');
		expect(stopFromPath('/nl/about')).toBeUndefined();
		expect(stopFromPath('/en/over-mij')).toBeUndefined();
		expect(stopFromPath('/en/projects/topobinder')).toBeUndefined();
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
