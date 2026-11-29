import type { NumberWords } from '../number-words.js';

const smallNumbers = [
	'nulis',
	'vienas',
	'du',
	'trys',
	'keturi',
	'penki',
	'šeši',
	'septyni',
	'aštuoni',
	'devyni',
	'dešimt',
	'vienuolika',
	'dvylika',
	'trylika',
	'keturiolika',
	'penkiolika',
	'šešiolika',
	'septyniolika',
	'aštuoniolika',
	'devyniolika'
];

const tens = [
	'',
	'',
	'dvidešimt',
	'trisdešimt',
	'keturiasdešimt',
	'penkiasdešimt',
	'šešiasdešimt',
	'septyniasdešimt',
	'aštuoniasdešimt',
	'devyniasdešimt'
];

const scaleForms: Array<[singular: string, plural: string, genitive: string]> = [
	['', '', ''],
	['tūkstantis', 'tūkstančiai', 'tūkstančių'],
	['milijonas', 'milijonai', 'milijonų'],
	['milijardas', 'milijardai', 'milijardų']
];

// Declines the scale word according to the count that precedes it, e.g.
// 1 tūkstantis, 2 tūkstančiai, 10 tūkstančių, 11 tūkstančių, 21 tūkstantis.
function scaleFor(count: number, index: number): string {
	const forms = scaleForms[index];
	if (!forms) return '';

	const lastTwo = count % 100;
	const last = count % 10;

	if (lastTwo >= 11 && lastTwo <= 19) return forms[2];
	if (last === 1) return forms[0];
	if (last >= 2 && last <= 9) return forms[1];
	return forms[2];
}

function getEnding(scale: number, isThousand: boolean): string {
	if (scale >= 100) scale %= 100;

	if ((scale > 9 && scale <= 20) || scale % 10 === 0) {
		return isThousand ? 'čių' : 'ai';
	}
	if (scale % 10 === 1) {
		return isThousand ? 'tis' : 'as';
	}
	return isThousand ? 'čiai' : 'ai';
}

function digitGroupToText(group: number): string {
	let result = '';

	const hundreds = Math.floor(group / 100);
	const rest = group % 100;

	if (hundreds) {
		result += `${smallNumbers[hundreds]} šimt`;
		result += getEnding(hundreds, false);
		if (rest) result += ' ';
	}

	const t = Math.floor(rest / 10);
	const u = rest % 10;

	if (t >= 2) {
		result += tens[t];
		if (u) result += ' ' + smallNumbers[u];
	} else if (rest) {
		result += smallNumbers[rest];
	}

	return result;
}

export const lithuanianNumberWords: NumberWords = {
	zero: 'nulis',
	negative: 'minus',
	scales: scaleFor,
	convertGroup: digitGroupToText
};
