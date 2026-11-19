const DEPLOYED_SITE_URL = 'https://pushkars-portfolio.vercel.app';
const PLACEHOLDER = '%SITE_URL%';

export function siteUrl(env = process.env) {
  const vercelUrl = env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return (env.SITE_URL || vercelUrl || DEPLOYED_SITE_URL).replace(/\/+$/, '');
}

export function injectSiteUrl(html, url = siteUrl()) {
  return html.replaceAll(PLACEHOLDER, url);
}
