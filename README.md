# The workbench

A responsive, dark-first developer portfolio inspired by the personal, tactile presentation at [Akoder](https://www.akoder.xyz/). Built with HTML, CSS, and JavaScript, without a framework or build dependency.

## Run

```sh
npm run dev
```

Open `http://localhost:4173`. Set `PORT` to use another port. Run `npm run check` for JavaScript syntax validation and `npm test` for the site URL, contribution parsing, problem form and dev server checks.

For another device on Tailscale, run `HOST=<this-computer-tailscale-ip> npm run dev` and open `http://<this-computer-tailscale-ip>:4173` on that device. The default listener remains loopback-only.

## Content

Run `npm run build` to prepare the static files in `dist/`. Sites hosting configuration lives in `.openai/hosting.json`; generated output is ignored by Git.

The mechanical keyboard opens the page on a lavender halftone field. A centered introduction leads into a ruled project index with a featured Kreo Hive 65 study. A keyboard that comes apart into keycaps, switches, controller and case sits beside the Behind the pixels biography. Each project row expands to show its diagram and case study. Section breaks and type treatments carry through the profile, contact, footer, and utility states.

Edit `content.js` for identity, introduction, location, biography, education, experience, skills, highlights, projects, open source contributions, and public contact links. The Open source section lists pull requests to Caelestia, Vicinae and CrownOS; star counts refresh from the GitHub API like Kreo's. Content is curated from the supplied candidate profile. The site includes email, X, LinkedIn, and GitHub. Phone numbers and private application notes are not imported. The Have a problem? form is the only thing that collects data; its answers go to a Google Sheet.

Each project supports a title, description, discipline, a diagram with labelled steps, tags, summary, question, approach, decision, public links, and optional benchmark context. A project can have a `letter` (title, paragraphs, one linked phrase, signature) in place of the diagram and case study, as this portfolio does. Six case studies cover the Linux keyboard controller, typeahead service, LearnPath, HTTP server, Traffic-OpenEnv, and browser agent. Source attribution, benchmark conditions, and implementation limits are preserved.

## Problem form

The Have a problem? section posts to `api/problem.js`, a Vercel Function that adds one row to a Google Sheet: time (UTC), name, contact, problem. The logic lives in `server/problem.js`, outside `api/`, so it does not become a route of its own. It needs no npm packages.

1. In Google Cloud, enable the Google Sheets API, create a service account and download a JSON key for it.
2. Create a sheet and share it with the service account's email as an Editor. Rows go to the first tab, in columns A to D.
3. In Vercel, add these environment variables to Production only, then redeploy. Preview builds run code that has not been merged, so they should not hold a key to the real sheet; the form reports that the message was not sent there.

| Variable | Value |
| --- | --- |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | `client_email` from the JSON key |
| `GOOGLE_PRIVATE_KEY` | `private_key` from the JSON key, with or without its `\n` escapes |
| `SHEET_ID` | The part of the sheet's URL between `/d/` and `/edit` |

For local use, put the same variables in `.env.local`, which Git ignores; `npm run dev` reads it. Without them the form reports that the message was not sent, and the log names what is missing. Logs never include answers or credentials. A hidden field catches simple bots; a Vercel Firewall rule allows each IP address ten requests to paths starting with `/api/problem` every five minutes. `npm run test:rate-limit` checks that rule on the live site with empty forms, so nothing is saved, but the form then refuses answers from your connection for up to five minutes. Set `SITE_URL` to check another address.

## Interaction

The loading screen tracks the keyboard illustration and offers a retry if an image fails. A timed fallback makes the page available after six seconds. No artificial minimum loading delay is added.

- Theme toggle with a sun/moon transition, saved in local storage.
- `Command K` or `Ctrl K` opens quick navigation. Escape dismisses it.
- Click a project row or activate it with Enter or Space to expand or collapse its case study. Opening another project closes the current one.
- The keyboard sticker responds to activation through continuous damped-spring motion on the image. Repeated taps add momentum without resetting position, while the button and tooltip stay stationary. A small star glitches once, with reduced-motion support.
- Activity: a dot heatmap of the last year of public GitHub contributions, followed by 30 fainter days that are still to come, read from `assets/github-contributions.json`. `npm run build` refreshes that file from the public contributions page and keeps the saved copy if GitHub is unreachable. Run `npm run contributions` to update the saved copy. Point to or tap a dot to read its date and count; the year scrolls sideways without a visible scrollbar and opens on the latest weeks.
- Semantic navigation, skip link, visible focus, responsive layout, and reduced-motion styles.
- Entrances (`entrances.js`): a dot flies into the heatmap from the left and every day springs out from where it lands, the keyboard beside the biography comes apart, the cat pops up over the work divider for a second before ducking back to its peek and the contact grid ripples, each once when it scrolls into view. Project steps and pull requests stagger in whenever their panel opens. Reduced motion and print show everything at once.
- Page margins (`margin-dots.js`): empty until the mouse enters the space beside the content, then a soft circle of dots shows around the cursor. It never runs on touch and is hidden under 900 px, where there is no margin to fill.
- Keyboard parts (`keyboard-parts.js`): an SVG keyboard drawn from one key layout, so every switch, socket and LED lines up with its keycap. Click it to take it apart or put it together. Pointing at a keycap lights the parts under it.
- Dots that move on hover (`dot-fields.js`): the halftone behind the header keyboard, the featured project and quick navigation ripples outwards in soft waves, then settles back. The dots in each project link tile stay in place and blink. Each canvas draws only while its surface is hovered, focused or settling. Reduced motion keeps every dot still.
- The problem form's boxes and send button (`portal-field.js`) are framed in the footer portal's obsidian. Hovering warms the edge, focus lights it, typing throws sparks from above or below the caret, and a sent message breaks into pixels and spirals into the portal, which bursts and closes in about two and a half seconds. Typing again cuts that short. The button stays faintly lit, brightens on hover, and keeps glowing while a message is on its way. It draws at most 26 frames a second, except while a message is being swallowed, and only while something is lit up and on screen. Reduced motion keeps the glows still.
- The footer (`footer-portal.js`) is a CSS 3D block island with an obsidian portal and a cat. Hovering the frame picks up a flint and steel; two to four strikes light the portal, and holding the lit portal steps through to email. It renders only while visible and respects reduced motion. The “Say Hello” heading stays a plain email link.
- A 48 px bottom blur uses a smooth gradient mask and fades away whenever the footer enters the viewport, using IntersectionObserver.

## Artwork

The built-in image generator created `assets/footer-garden.webp`, now a sample photo in `design/dither-studio.html`, with this prompt.

> Use case: photorealistic-natural. Create a wide, edge-to-edge photograph for an editorial personal portfolio footer. A wooded garden at the edge of dusk just as golden light spills through the trees, illuminating a path and patches of flowers. Use fern and moss greens, honey and amber rays, rose and magenta wildflowers, and cool violet shadows, with quiet dark teal depth behind. The composition should feel like a softly grainy, fine-art film print with real foliage, light mist and subtle print texture. Keep the foreground layered but calm. Carry midtone color and discernible texture across the upper third so it reads when seen through large serif letter shapes. Put a warm pool of light through the middle and slightly right, with rich moss and scattered flowers in the lower half that will read when cropped into a wide horizontal strip and also when cropped around the center on mobile. Landscape frame, roughly 2:1, one continuous scene. No people, objects, typography, graphics, borders, or watermarks.

The built-in image generator created `assets/footer-alpine.webp`, the dither studio's default sample, with this prompt.

> A wide alpine panorama at twilight, as a fine-grained violet duotone print. Misty layered ridges open into a glacial valley on the left, with craggy snow-streaked peaks rising on the right. Muted lavender sky, graphite shadows, quiet foreground. Edge-to-edge landscape only, without lettering, symbols, circles or borders.

Seven project-specific illustrations appear in the index rows. Project descriptions and case-study paragraphs use plain text without repeated inline stickers. A database and terminal/wrench join the project illustrations in one transparent 3 × 3 atlas (`projects-purple.png`, with a WebP delivery file). Small inline illustrations punctuate the introduction and biography. Placement arrays in `content.js` name the exact phrase and sticker; text is inserted as DOM text nodes, with decorative artwork hidden from assistive technology. The original copy and punctuation are preserved. The atlas is generated artwork matching the existing ivory, graphite, and lavender style; exact generation and cleanup prompts are in `assets/stickers/prompts-projects.json`. CSS displays the individual atlas cells without modifying the illustrations. The portfolio sticker was generated separately and placed in its cell. ImageMagick only encoded the delivery WebP.

The keyboard sticker, and the tablet, Xbox controller and coffee cup now used only in `design/`, are generated raster artwork made with the built-in image generation tool. They are not SVG reconstructions. Full-resolution PNG masters and compressed WebP delivery assets live in `assets/stickers/`. The active purple edition is saved as `*-purple.png` and `*-purple.webp`; its exact built-in generation prompts are in `assets/stickers/prompts-purple.json`. Original blue masters and prompts remain for comparison. Web delivery images are resized and encoded as WebP with alpha preserved. The illustration changes were made with imagegen, not code.

The X contact icon is the original SVG from X’s official brand toolkit. Source details are in `assets/brand/README.md`.

Four generated cat stickers share the ivory paper, graphite hatching, and lavender accents of the desk objects. A smirking face replaces the name-line emoji, a cat peeks over the work divider, a seated cat occupies the about margin note, and a sleeping cat rests above the footer rule. Their PNG masters and transparent WebP delivery images live at `assets/stickers/cat-*-purple.*`. Exact built-in image generation prompts are saved in `assets/stickers/prompts-cats.json`. Decorations have empty alternative text and do not intercept pointer events. Footer clearance and smaller mobile sizes keep the artwork clear of text and links.

The earlier code-drawn mockups remain in `design/akoder-concepts.html` for comparison. `design/STICKERS.md` documents the updated art direction and research.

Headlines use Bogue Thin when installed locally. Newsreader is the web fallback, and DM Sans sets the interface and body copy. Both web fonts load through Google Fonts with system fallbacks. Shipping Bogue Thin as a webfont requires a licensed file from Melvastype.

## Scope

The website runs as a static site, plus one Vercel Function for the problem form, with a local development server. Vercel builds it with `npm run build` and serves `dist/`, as set in `vercel.json`. Link previews on LinkedIn, X and other sites use the Open Graph and Twitter tags in `index.html`. Their absolute URLs come from `%SITE_URL%`, which the build and the dev server replace with `SITE_URL` when it is set, otherwise with the canonical domain https://pushkardesai.com. The same placeholder fills `robots.txt`, `sitemap.xml` and the JSON-LD profile in `index.html`. Kreo's star and fork counts start from the values in `content.js`, then refresh from the GitHub API and are cached in the browser for six hours. Set `repoStatsPlacement` in `content.js`, or add `?stats=eyebrow|art|status|all` to the URL, to choose where they appear; the GitHub tile in the case study always shows them. Page views are counted by Vercel Web Analytics, which is cookieless; `index.html` loads `/_vercel/insights/script.js` only over HTTPS, so the local dev server stays quiet. Turn it on under the project's Analytics tab in Vercel. The share image is `assets/og-image.jpg`, rendered from `design/og-card.html` at 1200 by 630. Public content is stored separately from presentation and can be updated in `content.js`. The source candidate JSON is not copied into the project or served by the development server.
