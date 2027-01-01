import { siteUrl } from '../scripts/site-url.mjs';

const image = {
  url: siteUrl() + '/assets/og-image.jpg',
  alt: 'Pushkar Desai. Backend, Linux, Web, Design. A blocky pixel cat peeks over a row of grass blocks, with keyboard, controller, coffee and tablet stickers on a soft lavender glow.'
};

export function pageMetadata({ title, shareTitle = title, description, path, article, robots = 'index, follow, max-image-preview:large' }) {
  const url = siteUrl() + path;
  return {
    title,
    description,
    robots,
    alternates: { canonical: url },
    openGraph: {
      type: article ? 'article' : 'website',
      siteName: 'Pushkar Desai',
      locale: 'en_IN',
      url,
      title: shareTitle,
      description,
      images: [{ ...image, type: 'image/jpeg', width: 1200, height: 630 }],
      ...article
    },
    twitter: {
      card: 'summary_large_image',
      site: '@trulypushkar',
      creator: '@trulypushkar',
      title: shareTitle,
      description,
      images: [image]
    }
  };
}
