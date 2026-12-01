const CANONICAL_SITE_URL = 'https://pushkardesai.com';
const PLACEHOLDER = '%SITE_URL%';

export function siteUrl(env = process.env) {
  return (env.SITE_URL || CANONICAL_SITE_URL).replace(/\/+$/, '');
}

export function injectSiteUrl(text, url = siteUrl()) {
  return text.replaceAll(PLACEHOLDER, url);
}
