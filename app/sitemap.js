import { siteUrl } from '../scripts/site-url.mjs';
import { publishedPosts } from './blog/posts';

export default function sitemap() {
  const pages = [{ url: siteUrl() + '/' }];
  if (publishedPosts.length) pages.push({ url: siteUrl() + '/blog', lastModified: publishedPosts[0].date });
  return pages.concat(publishedPosts.map(({ slug, date }) => ({ url: siteUrl() + '/blog/' + slug, lastModified: date })));
}
