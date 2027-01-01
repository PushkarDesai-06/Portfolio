import { siteUrl } from '../scripts/site-url.mjs';
import '../styles.css';

const url = siteUrl();
const profile = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": url + "/#website",
      "url": url + "/",
      "name": "Pushkar Desai",
      "inLanguage": "en-IN",
      "publisher": {
        "@id": url + "/#person"
      }
    },
    {
      "@type": "Person",
      "@id": url + "/#person",
      "name": "Pushkar Desai",
      "url": url + "/",
      "image": url + "/assets/og-image.jpg",
      "jobTitle": "Computer Science undergraduate",
      "description": "Builds backend systems, Linux developer tools, and thoughtful interfaces.",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Bengaluru",
        "addressCountry": "IN"
      },
      "alumniOf": [
        {
          "@type": "CollegeOrUniversity",
          "name": "Scaler School of Technology"
        },
        {
          "@type": "CollegeOrUniversity",
          "name": "BITS Pilani"
        }
      ],
      "sameAs": [
        "https://github.com/PushkarDesai-06",
        "https://www.linkedin.com/in/pushkarjdesai/",
        "https://x.com/trulypushkar"
      ]
    }
  ]
};

export default function Layout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#f7f7f5" suppressHydrationWarning />
        <meta name="description" content="Pushkar Desai builds backend systems, Linux developer tools, and thoughtful interfaces. Projects, experiments, and a little curiosity from Bengaluru." />
        <title>Pushkar Desai / Systems, software & design</title>
        <meta name="author" content="Pushkar Desai" />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <link rel="canonical" href={url + "/"} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Pushkar Desai" />
        <meta property="og:locale" content="en_IN" />
        <meta property="og:url" content={url + "/"} />
        <meta property="og:title" content="Pushkar Desai / Systems, software &amp; design" />
        <meta property="og:description" content="Pushkar Desai builds backend systems, Linux developer tools, and thoughtful interfaces. Projects, experiments, and a little curiosity from Bengaluru." />
        <meta property="og:image" content={url + "/assets/og-image.jpg"} />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Pushkar Desai. Backend, Linux, Web, Design. A blocky pixel cat peeks over a row of grass blocks, with keyboard, controller, coffee and tablet stickers on a soft lavender glow." />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@trulypushkar" />
        <meta name="twitter:creator" content="@trulypushkar" />
        <meta name="twitter:title" content="Pushkar Desai / Systems, software &amp; design" />
        <meta name="twitter:description" content="Pushkar Desai builds backend systems, Linux developer tools, and thoughtful interfaces. Projects, experiments, and a little curiosity from Bengaluru." />
        <meta name="twitter:image" content={url + "/assets/og-image.jpg"} />
        <meta name="twitter:image:alt" content="Pushkar Desai. Backend, Linux, Web, Design. A blocky pixel cat peeks over a row of grass blocks, with keyboard, controller, coffee and tablet stickers on a soft lavender glow." />
        <link id="animated-favicon" rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
        <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
        <link rel="preload" href="/assets/fonts/DMSerifDisplay-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/assets/fonts/InstrumentSerif-Italic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400..700&amp;family=Newsreader:ital,opsz@0,6..72;1,6..72&amp;display=swap" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&amp;text=p&amp;display=block" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profile).replaceAll('<', '\\u003c') }} />
        <script dangerouslySetInnerHTML={{ __html: `
          document.documentElement.classList.add('is-loading');
          try {
            if (localStorage.getItem('portfolio-theme') === 'dark') document.documentElement.dataset.theme = 'dark';
          } catch {}
          setTimeout(() => document.documentElement.classList.remove('is-loading'), 6500);
          if (location.protocol === 'https:') {
            window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
            document.head.append(Object.assign(document.createElement('script'), { src: '/_vercel/insights/script.js' }));
          }
        ` }} />
        <noscript><style>{`.header-actions,.cat-peek,.cat-sleep,.about-parts,.footer-scene,#problem{display:none}`}</style></noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
