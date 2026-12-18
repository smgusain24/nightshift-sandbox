import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from '../src/text.ts';

test('lowercases and joins words with hyphens', () => {
  assert.equal(slugify('Hello World'), 'hello-world');
});

test('strips accents and punctuation', () => {
  assert.equal(slugify('Crème Brûlée, 2 ways!'), 'creme-brulee-2-ways');
});

test('trims leading and trailing separators', () => {
  assert.equal(slugify('  --Already Sluggy--  '), 'already-sluggy');
});

test('returns an empty string when nothing is left', () => {
  assert.equal(slugify('!!!'), '');
});
