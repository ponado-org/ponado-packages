export type NumberWords = {
	zero: string;
	negative: string;
	scales: readonly string[] | ((group: number, index: number) => string);
	convertGroup: (group: number) => string;
};

/**
 * Spells a number in words using a language table. The value is truncated
 * toward zero, so fractional parts (currency cents) are handled by the caller.
 */
export function numberToWords(value: number, words: NumberWords): string {
	if (value === 0) return words.zero;

	const sign = value < 0 ? `${words.negative} ` : '';
	let rest = Math.abs(Math.trunc(value));

	const groups: number[] = [];
	while (rest > 0) {
		groups.push(rest % 1000);
		rest = Math.floor(rest / 1000);
	}

	const parts: string[] = [];

	for (let index = 0; index < groups.length; index++) {
		const group = groups[index];
		if (!group) continue;

		const groupText = words.convertGroup(group);
		const scale =
			typeof words.scales === 'function'
				? words.scales(group, index)
				: (words.scales[index] ?? '');

		parts.unshift(scale ? `${groupText} ${scale}` : groupText);
	}

	return sign + parts.join(' ').trim();
}
