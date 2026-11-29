import { describe, expect, it } from 'vitest';
import { getVerbalAmount as getLithuanianVerbalAmount } from '../src/lt/index';
import { getVerbalAmount, numberToWords } from '../src/verbal/index';
import { englishNumberWords } from '../src/verbal/languages/en';
import { lithuanianNumberWords } from '../src/verbal/languages/lt';

describe('numberToWords', () => {
	it('spells Lithuanian numbers and declines scales', () => {
		expect(numberToWords(1000, lithuanianNumberWords)).toBe('vienas tūkstantis');
		expect(numberToWords(2000, lithuanianNumberWords)).toBe('du tūkstančiai');
		expect(numberToWords(11000, lithuanianNumberWords)).toBe('vienuolika tūkstančių');
		expect(numberToWords(21000, lithuanianNumberWords)).toBe('dvidešimt vienas tūkstantis');
		expect(numberToWords(1234, lithuanianNumberWords)).toBe(
			'vienas tūkstantis du šimtai trisdešimt keturi'
		);
	});

	it('spells English numbers', () => {
		expect(numberToWords(21, englishNumberWords)).toBe('twenty-one');
		expect(numberToWords(101, englishNumberWords)).toBe('one hundred one');
		expect(numberToWords(1234, englishNumberWords)).toBe(
			'one thousand two hundred thirty-four'
		);
	});

	it('truncates fractions and keeps the sign', () => {
		expect(numberToWords(1.99, englishNumberWords)).toBe('one');
		expect(numberToWords(-5, lithuanianNumberWords)).toBe('minus penki');
	});
});

describe('getVerbalAmount', () => {
	it('defaults to Lithuanian number words', () => {
		expect(getVerbalAmount(21)).toBe('dvidešimt vienas');
	});

	it('declines Lithuanian currencies', () => {
		expect(getVerbalAmount(0, { currency: 'EUR' })).toBe('nulis eurų');
		expect(getVerbalAmount(1, { currency: 'EUR' })).toBe('vienas euras');
		expect(getVerbalAmount(2, { currency: 'EUR' })).toBe('du eurai');
		expect(getVerbalAmount(11, { currency: 'EUR' })).toBe('vienuolika eurų');
		expect(getVerbalAmount(21, { currency: 'EUR' })).toBe('dvidešimt vienas euras');
	});

	it('uses English singular and plural forms', () => {
		expect(getVerbalAmount(1, { language: 'en', currency: 'USD' })).toBe('one dollar');
		expect(getVerbalAmount(2, { language: 'en', currency: 'USD' })).toBe('two dollars');
		expect(getVerbalAmount(21, { language: 'en', currency: 'EUR' })).toBe('twenty-one euros');
	});

	it('adds the cents remainder', () => {
		expect(getVerbalAmount(1234.55, { language: 'lt', currency: 'EUR' })).toBe(
			'vienas tūkstantis du šimtai trisdešimt keturi eurai 55 ct'
		);
		expect(getVerbalAmount(2.01, { language: 'en', currency: 'USD' })).toBe('two dollars 1 ct');
	});

	it('rounds the fraction to whole cents', () => {
		expect(getVerbalAmount(1.999, { currency: 'EUR' })).toBe('du eurai');
	});

	it('keeps the sign before the words', () => {
		expect(getVerbalAmount(-5, { currency: 'EUR' })).toBe('minus penki eurai');
	});

	it('allows a custom cents suffix', () => {
		expect(getVerbalAmount(1.5, { currency: 'EUR', centsSuffix: 'centų' })).toBe(
			'vienas euras 50 centų'
		);
		expect(getVerbalAmount(1.5, { currency: 'EUR', centsSuffix: '' })).toBe('vienas euras 50');
	});

	it('stays compatible with the Lithuanian-only helper', () => {
		expect(getLithuanianVerbalAmount(21)).toBe(getVerbalAmount(21, { language: 'lt' }));
	});
});
