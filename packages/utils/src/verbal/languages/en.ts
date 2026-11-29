import type { NumberWords } from '../number-words.js';

const smallNumbers = [
	'zero',
	'one',
	'two',
	'three',
	'four',
	'five',
	'six',
	'seven',
	'eight',
	'nine',
	'ten',
	'eleven',
	'twelve',
	'thirteen',
	'fourteen',
	'fifteen',
	'sixteen',
	'seventeen',
	'eighteen',
	'nineteen'
];

const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function digitGroupToText(group: number): string {
	if (group === 0) return '';

	let result = '';

	const hundreds = Math.floor(group / 100);
	const rest = group % 100;

	if (hundreds) {
		result += smallNumbers[hundreds] + ' hundred';
		if (rest) result += ' ';
	}

	if (rest < 20) {
		if (rest) result += smallNumbers[rest];
	} else {
		const t = Math.floor(rest / 10);
		const u = rest % 10;
		result += tens[t];
		if (u) result += '-' + smallNumbers[u];
	}

	return result;
}

export const englishNumberWords: NumberWords = {
	zero: 'zero',
	negative: 'minus',
	scales: ['', 'thousand', 'million', 'billion'],
	convertGroup: digitGroupToText
};
