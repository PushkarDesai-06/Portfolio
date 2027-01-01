import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDate, listPosts, showsDrafts } from '../server/posts.js';

const post = details => ({ title: 'A title', description: 'A line.', date: '2026-12-01', ...details });

test('posts take their slug from the file name and come newest first', () => {
  const posts = listPosts({
    '../../posts/older.mdx': post({ date: '2026-02-09' }),
    '../../posts/newest.mdx': post({ date: '2026-12-30', title: 'Newest' }),
    '../../posts/middle.mdx': post({ date: '2026-10-01' }),
  }, true);
  assert.deepEqual(posts.map(({ slug }) => slug), ['newest', 'middle', 'older']);
  assert.equal(posts[0].title, 'Newest');
});

test('posts from the same day are ordered by slug', () => {
  const files = { './b.mdx': post(), './a.mdx': post(), './c.mdx': post() };
  assert.deepEqual(listPosts(files, true).map(({ slug }) => slug), ['a', 'b', 'c']);
});

test('drafts are listed only when they are asked for', () => {
  const files = { './done.mdx': post(), './unfinished.mdx': post({ draft: true }) };
  assert.deepEqual(listPosts(files, false).map(({ slug }) => slug), ['done']);
  assert.deepEqual(listPosts(files, true).map(({ slug, draft }) => [slug, draft]), [['done', false], ['unfinished', true]]);
});

test('drafts show in development and wherever BLOG_DRAFTS is 1', () => {
  assert.equal(showsDrafts({ NODE_ENV: 'production' }), false);
  assert.equal(showsDrafts({ NODE_ENV: 'production', BLOG_DRAFTS: '0' }), false);
  assert.equal(showsDrafts({ NODE_ENV: 'production', BLOG_DRAFTS: '1' }), true);
  assert.equal(showsDrafts({ NODE_ENV: 'development' }), true);
});

test('a post with missing or malformed details stops the build and names the file', () => {
  for (const [field, value] of [['title', undefined], ['title', ' '], ['description', ''], ['date', undefined], ['date', '1 Dec 2026'], ['date', '2026-02-30'], ['draft', 'true']]) {
    assert.throws(() => listPosts({ './broken.mdx': post({ [field]: value }) }, true), error => {
      assert.match(error.message, /broken\.mdx/);
      assert.match(error.message, new RegExp(field));
      return true;
    }, field + '=' + value);
  }
  assert.throws(() => listPosts({ './no-details.mdx': undefined }, true), /no-details\.mdx/);
  assert.throws(() => listPosts({ './Bad Name.mdx': post() }, true), /Bad Name\.mdx/);
});

test('a broken draft stops the build even when drafts are hidden', () => {
  assert.throws(() => listPosts({ './broken.mdx': post({ draft: true, title: '' }) }, false), /broken\.mdx/);
});

test('dates read the same in every time zone', () => {
  const zone = process.env.TZ;
  try {
    for (const name of ['America/Los_Angeles', 'Asia/Kolkata', 'Pacific/Kiritimati']) {
      process.env.TZ = name;
      assert.equal(formatDate('2026-12-01'), '1 December 2026');
    }
  } finally {
    if (zone === undefined) delete process.env.TZ;
    else process.env.TZ = zone;
  }
});
