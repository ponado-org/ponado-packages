import { englishNumberWords } from './languages/en.js';
import { lithuanianNumberWords } from './languages/lt.js';
import { numberToWords, type NumberWords } from './number-words.js';

export { englishNumberWords, lithuanianNumberWords, numberToWords };
export type { NumberWords };

export const VERBAL_LANGUAGES = ['lt', 'en'] as const;
export type VerbalLanguage = (typeof VERBAL_LANGUAGES)[number];

/**
 * Currency words by language. Lithuanian forms are
 * `[singular, plural, genitive]`, English forms are `[singular, plural]`.
 */
export const VERBAL_CURRENCIES = {
	EUR: {
		lt: ['euras', 'eurai', 'eurų'],
		en: ['euro', 'euros']
	},
	USD: {
		lt: ['doleris', 'doleriai', 'dolerių'],
		en: ['dollar', 'dollars']
	}
} as const satisfies Record<string, Record<VerbalLanguage, readonly string[]>>;

export type VerbalCurrency = keyof typeof VERBAL_CURRENCIES;

const LANGUAGE_WORDS: Record<VerbalLanguage, NumberWords> = {
	lt: lithuanianNumberWords,
	en: englishNumberWords
};

export type VerbalAmountOptions = {
	/** Word language. Defaults to Lithuanian. */
	language?: VerbalLanguage;
	/** Currency to append. Omit to return only the number words. */
	currency?: VerbalCurrency;
	/** Suffix for the fractional part. Defaults to `"ct"`. */
	centsSuffix?: string;
};

/**
 * Spells an amount in words, optionally with a declined currency and the
 * cents remainder, e.g. "trys tūkstančiai eurų 55 ct" or
 * "three thousand euros 55 ct".
 */
export function getVerbalAmount(amount: number, options: VerbalAmountOptions = {}): string {
	const language = options.language ?? 'lt';
	const totalCents = Math.round(amount * 100);
	const whole = Math.trunc(totalCents / 100);
	const words = numberToWords(whole, LANGUAGE_WORDS[language]);

	if (!options.currency) return words;

	const forms = VERBAL_CURRENCIES[options.currency][language];
	const currencyWord = selectCurrencyWord(Math.abs(whole), forms);
	const cents = Math.abs(totalCents - whole * 100);

	if (cents === 0) return `${words} ${currencyWord}`;

	const suffix = options.centsSuffix ?? 'ct';
	return `${words} ${currencyWord} ${cents}${suffix ? ` ${suffix}` : ''}`;
}

// Three forms follow the Lithuanian declension rule; two forms use the
// English singular/plural rule.
function selectCurrencyWord(count: number, forms: readonly string[]): string {
	if (forms.length >= 3) {
		const lastTwo = count % 100;
		const last = count % 10;

		if (lastTwo >= 11 && lastTwo <= 19) return forms[2] ?? '';
		if (last === 1) return forms[0] ?? '';
		if (last >= 2 && last <= 9) return forms[1] ?? '';
		return forms[2] ?? '';
	}

	if (forms.length === 2) {
		return count === 1 ? (forms[0] ?? '') : (forms[1] ?? '');
	}

	return forms[0] ?? '';
}
