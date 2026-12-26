import { siteUrl } from '../scripts/site-url.mjs';

export default function robots() {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: siteUrl() + '/sitemap.xml' };
}
