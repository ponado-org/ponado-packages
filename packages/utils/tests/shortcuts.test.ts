import { describe, expect, it } from 'vitest';
import {
	digitShortcuts,
	KeyCode,
	matches,
	normalize,
	shortcutCompactLabel,
	shortcutLabel,
	shortcutParts
} from '../src/shortcuts/index';

function keydown(code: string): KeyboardEvent {
	return {
		code,
		ctrlKey: false,
		metaKey: false,
		altKey: false,
		shiftKey: false
	} as KeyboardEvent;
}

describe('normalize', () => {
	it('maps numpad digits to the number row', () => {
		expect(normalize(keydown('Numpad1')).code).toBe(KeyCode.Digit1);
		expect(normalize(keydown('Numpad9')).code).toBe(KeyCode.Digit9);
	});

	it('leaves non-digit numpad keys untouched', () => {
		expect(normalize(keydown('NumpadAdd')).code).toBe('NumpadAdd');
	});

	it('matches a number-row shortcut from the numpad', () => {
		expect(matches(normalize(keydown('Numpad5')), { code: KeyCode.Digit5 })).toBe(true);
	});
});

describe('digitShortcuts', () => {
	it('binds the first nine targets to digits 1-9', () => {
		const targets = Array.from({ length: 11 }, (_, index) => `page-${index + 1}`);
		const calls: Array<[string, number]> = [];
		const shortcuts = digitShortcuts(targets, (target, digit) => calls.push([target, digit]));

		expect(Object.keys(shortcuts)).toHaveLength(9);
		expect(shortcuts['digit-1']?.code).toBe(KeyCode.Digit1);
		expect(shortcuts['digit-9']?.code).toBe(KeyCode.Digit9);
		expect(shortcuts['digit-10']).toBeUndefined();

		shortcuts['digit-3']?.handler();
		expect(calls).toEqual([['page-3', 3]]);
	});

	it('binds nothing for an empty target list', () => {
		expect(digitShortcuts([], () => {})).toEqual({});
	});
});

describe('shortcut labels', () => {
	it('keeps the key as the last label part', () => {
		const parts = shortcutParts({ code: KeyCode.Comma, ctrl: true, alt: true, shift: true });
		expect(parts.at(-1)).toBe(',');
		expect(parts).toHaveLength(4);
		expect(shortcutLabel({ code: KeyCode.Comma, ctrl: true, alt: true, shift: true })).toBe(
			parts.join(' + ')
		);
	});

	it('renders a compact label for tight UI', () => {
		expect(shortcutCompactLabel({ code: KeyCode.Comma, ctrl: true, alt: true })).toMatch(
			/^<[A-Z]-[A-Z]-,>$/
		);
	});
});
