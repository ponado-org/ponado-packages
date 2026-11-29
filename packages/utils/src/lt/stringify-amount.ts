import { lithuanianNumberWords } from '../verbal/languages/lt.js';
import { numberToWords } from '../verbal/number-words.js';

/**
 * Spells a number in Lithuanian words. For English or currency amounts use
 * `getVerbalAmount` from `@ponado-org/utils/verbal`.
 */
export function getVerbalAmount(number: number): string {
	return numberToWords(number, lithuanianNumberWords);
}
