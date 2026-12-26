const CANONICAL_SITE_URL = 'https://pushkardesai.com';

export function siteUrl(env = process.env) {
  return (env.SITE_URL || CANONICAL_SITE_URL).replace(/\/+$/, '');
}
