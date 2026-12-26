import { siteUrl } from '../scripts/site-url.mjs';

export default function sitemap() {
  return [{ url: siteUrl() + '/' }];
}
