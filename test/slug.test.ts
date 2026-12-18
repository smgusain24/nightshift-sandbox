import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify, uniqueSlug } from '../src/slug.ts';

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

test('uniqueSlug returns the plain slug when it is free', () => {
  assert.equal(uniqueSlug('Hello World', new Set()), 'hello-world');
});

test('uniqueSlug appends the smallest free suffix', () => {
  const taken = new Set(['hello', 'hello-2', 'hello-4']);
  assert.equal(uniqueSlug('Hello', taken), 'hello-3');
});

test('uniqueSlug rejects input that produces an empty slug', () => {
  assert.throws(() => uniqueSlug('!!!', new Set()), RangeError);
});
