import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { startServer } from './start-server.mjs';

const folder = new URL('../posts/', import.meta.url);
const files = (await readdir(folder)).filter(file => file.endsWith('.mdx'));
const posts = await Promise.all(files.map(async file => {
  const source = await readFile(new URL(file, folder), 'utf8');
  const details = source.match(/^export const metadata = (\{.*?^\})/ms)[1];
  const prose = source.replace(/^```.*?^```/gms, '');
  return {
    slug: file.slice(0, -4),
    ...runInNewContext('(' + details + ')'),
    headings: [...prose.matchAll(/^## (.+)$/gm)].map(([, heading]) => heading.replaceAll('`', ''))
  };
}));
posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
const published = posts.filter(({ draft }) => !draft);
const drafts = posts.filter(({ draft }) => draft);

let live;
let preview;
before(async () => {
  [live, preview] = await Promise.all([startServer(), startServer({ BLOG_DRAFTS: '1', NEXT_DIST_DIR: '.next/drafts' })]);
}, { timeout: 15000 });
after(() => { live?.stop(); preview?.stop(); });

const decode = text => text.replaceAll('&#x27;', "'").replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const plainText = markup => decode(markup.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const read = async (server, path) => {
  const response = await fetch(server.origin + path);
  const page = await response.text();
  const head = page.match(/<head\b.*?<\/head>/s)?.[0] ?? '';
  const values = name => [...head.matchAll(new RegExp('<meta (?:name|property)="' + name + '" content="([^"]*)"', 'g'))].map(([, value]) => decode(value));
  return {
    status: response.status,
    page,
    head,
    title: [...head.matchAll(/<title>(.*?)<\/title>/g)].map(([, value]) => decode(value)),
    canonical: [...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(([, href]) => new URL(href).pathname),
    robots: values('robots').join().split(/,\s*/),
    meta(name) {
      const found = values(name);
      assert.equal(found.length, 1, path + ' has one ' + name);
      return found[0];
    }
  };
};
const postLinks = markup => [...new Set([...markup.matchAll(/href="\/blog\/([^"#]+)"/g)].map(([, slug]) => slug))];
const blogSection = page => page.match(/<section [^>]*id="blog"[^>]*>(.*?)<\/section>/s)?.[1];
const mainNav = page => page.match(/<nav class="main-nav".*?<\/nav>/s)[0];

test('the homepage keeps its own title, canonical link and share details', async () => {
  const home = await read(live, '/');
  const title = 'Pushkar Desai / Systems, software & design';
  const description = 'Pushkar Desai builds backend systems, Linux developer tools, and thoughtful interfaces. Projects, experiments, and a little curiosity from Bengaluru.';
  assert.deepEqual(home.title, [title]);
  assert.deepEqual(home.canonical, ['/']);
  assert.deepEqual(home.robots, ['index', 'follow', 'max-image-preview:large']);
  for (const name of ['description', 'og:description', 'twitter:description']) assert.equal(home.meta(name), description);
  for (const name of ['og:title', 'twitter:title']) assert.equal(home.meta(name), title);
  assert.equal(home.meta('og:type'), 'website');
  assert.equal(new URL(home.meta('og:url')).pathname, '/');
  assert.equal(new URL(home.meta('og:image')).pathname, '/assets/og-image.jpg');
  assert.equal(home.meta('twitter:card'), 'summary_large_image');
  assert.equal(home.meta('twitter:creator'), '@trulypushkar');
});

test('drafts never reach the live site', async () => {
  const home = await read(live, '/');
  for (const { slug } of drafts) {
    assert.equal((await read(live, '/blog/' + slug)).status, 404, slug);
    assert.ok(!home.page.includes(slug), slug);
  }
  if (published.length) return;
  assert.equal(blogSection(home.page), undefined);
  assert.doesNotMatch(mainNav(home.page), /\/blog/);
  assert.equal((await read(live, '/blog')).status, 404);
});

test('the live site lists exactly the published posts', { skip: !published.length }, async () => {
  const expected = published.map(({ slug }) => slug);
  const home = await read(live, '/');
  assert.match(mainNav(home.page), /href="\/blog"/);
  assert.deepEqual(postLinks(blogSection(home.page)), expected.slice(0, 3));
  assert.deepEqual(postLinks((await read(live, '/blog')).page), expected);
});

test('the sitemap lists the homepage and published posts, never drafts', async () => {
  for (const server of [live, preview]) {
    const { page } = await read(server, '/sitemap.xml');
    const paths = [...page.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc).pathname);
    assert.deepEqual(paths, ['/', ...(published.length ? ['/blog', ...published.map(({ slug }) => '/blog/' + slug)] : [])]);
  }
});

test('with drafts on, the homepage and index list posts newest first', async () => {
  assert.ok(posts.length);
  const expected = posts.map(({ slug }) => slug);
  const home = await read(preview, '/');
  assert.match(mainNav(home.page), /href="\/blog"/);
  assert.deepEqual(postLinks(blogSection(home.page)), expected.slice(0, 3));

  const index = await read(preview, '/blog');
  assert.equal(index.status, 200);
  assert.equal(index.page.match(/<h1\b/g)?.length, 1);
  assert.deepEqual(postLinks(index.page), expected);
  assert.deepEqual(index.title, ['Blog / Pushkar Desai']);
  assert.deepEqual(index.canonical, ['/blog']);
  assert.equal(index.meta('og:title'), 'Blog / Pushkar Desai');
  assert.equal(new URL(index.meta('og:url')).pathname, '/blog');
  assert.equal(index.meta('og:description'), index.meta('description'));
});

test('the index ends with a note that more is coming, after every post', async () => {
  const { page } = await read(preview, '/blog');
  const notes = [...page.matchAll(/<p class="blog-thought">(.*?)<\/p>/gs)];
  assert.equal(notes.length, 1);
  assert.match(plainText(notes[0][1]), /^Thinking of more/);
  assert.ok(notes[0].index > page.lastIndexOf('class="post-row"'));
  for (const path of ['/', '/blog/' + posts[0].slug]) assert.doesNotMatch((await read(preview, path)).page, /class="blog-thought"/, path);
});

test('each post is complete in the server HTML and describes itself to search and link previews', async () => {
  for (const { slug, title, description, date, draft, headings } of posts) {
    const post = await read(preview, '/blog/' + slug);
    assert.equal(post.status, 200, slug);
    const headline = [...post.page.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)].map(([, text]) => plainText(text));
    assert.deepEqual(headline, [title]);
    assert.deepEqual(post.title, [title + ' / Pushkar Desai']);
    assert.deepEqual(post.canonical, ['/blog/' + slug]);
    for (const name of ['description', 'og:description', 'twitter:description']) assert.equal(post.meta(name), description);
    for (const name of ['og:title', 'twitter:title']) assert.equal(post.meta(name), title);
    assert.equal(post.meta('og:type'), 'article');
    assert.equal(new URL(post.meta('og:url')).pathname, '/blog/' + slug);
    assert.ok(post.meta('article:published_time').startsWith(date));
    assert.equal(new URL(post.meta('og:image')).pathname, '/assets/og-image.jpg');
    assert.equal(post.robots.includes('noindex'), Boolean(draft), slug);
    assert.ok(post.page.toLowerCase().includes('<time datetime="' + date + '"'), slug);

    const body = post.page.match(/<article\b.*?<\/article>/s)[0];
    const sections = [...body.matchAll(/<h2\b[^>]*\bid="([^"]+)"[^>]*>(.*?)<\/h2>/gs)];
    assert.deepEqual(sections.map(([, , text]) => plainText(text)), headings, 'every heading is rendered and can be linked to');
    assert.equal(new Set(sections.map(([, id]) => id)).size, headings.length);
  }
});

test('diagrams are described for people who cannot see them', async () => {
  const diagrams = { 'how-tailscale-works': 8 };
  for (const [slug, count] of Object.entries(diagrams)) {
    const { page } = await read(preview, '/blog/' + slug);
    const figures = page.match(/<figure\b[^>]*>/g) ?? [];
    assert.equal(figures.length, count, slug);
    for (const figure of figures) assert.match(figure, /role="img" aria-label="[^"]{20,}"|aria-label="[^"]{20,}" role="img"/);
  }
});

test('only the homepage waits for the opening animation', async () => {
  for (const path of ['/', '/blog', '/blog/' + posts[0].slug]) {
    const { page, head } = await read(preview, path);
    const inline = [...head.matchAll(/<script>(.*?)<\/script>/gs)].map(([, code]) => code);
    assert.ok(inline.length, path);
    const classes = new Set();
    const documentElement = { dataset: {}, classList: { add: name => classes.add(name), remove: name => classes.delete(name) } };
    const localStorage = { getItem: () => 'dark' };
    for (const code of inline) {
      runInNewContext(code, { document: { documentElement }, location: { pathname: path, protocol: 'http:' }, localStorage, setTimeout() {} });
    }
    assert.equal(classes.has('is-loading'), path === '/', path);
    assert.equal(documentElement.dataset.theme, 'dark', path + ' keeps the saved theme');
    assert.equal(page.includes('id="site-loader"'), path === '/', path);
  }
});

test('the header on a blog page links back to homepage sections that exist', async () => {
  const home = await read(preview, '/');
  const { page } = await read(preview, '/blog');
  const nav = mainNav(page);
  const sections = [...nav.matchAll(/href="\/#([^"]+)"/g)].map(([, id]) => id);
  assert.ok(sections.includes('work') && sections.includes('contact'));
  for (const id of sections) assert.ok(home.page.includes('id="' + id + '"'), id);
  assert.doesNotMatch(nav, /href="#/);
  assert.match(page, /class="theme-toggle/);
});

test('unknown posts return 404', async () => {
  for (const slug of ['not-a-post', '..%2f..%2fcontent', '__proto__', 'constructor']) {
    assert.equal((await fetch(preview.origin + '/blog/' + slug)).status, 404, slug);
  }
});
