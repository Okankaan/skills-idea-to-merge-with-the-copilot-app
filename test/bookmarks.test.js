import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, generateSlug, loadBookmarks, normalizeUrl } from '../src/lib/bookmarks.js';

test('normalizes URLs with and without an https scheme to the same value', () => {
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com/');
  assert.equal(normalizeUrl('https://www.example.com'), 'https://www.example.com/');
});

test('recovers safely from empty, corrupted, legacy, and non-array storage values', () => {
  for (const stored of [null, '', 'not json', '{"url":"https://example.com"}', '"legacy"', 'null']) {
    assert.doesNotThrow(() => loadBookmarks(stored));
    assert.deepEqual(loadBookmarks(stored), []);
  }
});

test('drops malformed records from otherwise valid bookmark storage', () => {
  const saved = loadBookmarks(JSON.stringify([
    { url: 'https://www.example.com', slug: 'mona-7fk2' },
    { url: 'javascript:alert(1)', slug: 'mona-7fk2' },
    { url: 'https://example.org', slug: 'old-slug' },
    null,
  ]));

  assert.deepEqual(saved, [{ url: 'https://www.example.com/', slug: 'mona-7fk2' }]);
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2aB' }),
    'https://www.example.com :: mona-7fk2aB',
  );
});

test('generates a short base62 slug with the mona prefix', () => {
  assert.match(generateSlug(), /^mona-[0-9a-zA-Z]{6}$/);
});
