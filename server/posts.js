const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
const isText = value => typeof value === 'string' && value.trim() !== '';

function readPost(path, metadata) {
  const file = path.split('/').at(-1);
  const slug = file.replace(/\.mdx$/, '');
  const problem = message => new Error(`posts/${file}: ${message}`);
  if (!SLUG.test(slug)) throw problem('use lowercase letters, numbers and single hyphens in the file name');
  if (!metadata) throw problem('add `export const metadata = { title, description, date }`');
  const { title, description, date, draft = false } = metadata;
  if (!isText(title)) throw problem('title is missing');
  if (!isText(description)) throw problem('description is missing');
  if (!isCalendarDate(date)) throw problem("date must be a real day written as 'YYYY-MM-DD'");
  if (typeof draft !== 'boolean') throw problem('draft must be true or false');
  return { slug, title, description, date, draft };
}

export function listPosts(files, includeDrafts) {
  return Object.entries(files)
    .map(([path, metadata]) => readPost(path, metadata))
    .filter(post => includeDrafts || !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function showsDrafts(env) {
  return env.NODE_ENV === 'development' || env.BLOG_DRAFTS === '1';
}

const longDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
export const formatDate = date => longDate.format(new Date(date + 'T00:00:00Z'));
