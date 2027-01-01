# The workbench

A Next.js App Router portfolio. The server renders the introduction, projects, open source work, biography and contact links on every request. Browser code adds the animations, keyboard controls and live GitHub counts after hydration.

## Run

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:4173. To use another address, pass the hostname and port explicitly, for example `npm run dev -- --hostname 127.0.0.1 --port 4321`.

Run `npm run check` for syntax checks and `npm test` for the production build, unit tests and integration tests. The tests start Next.js on an ephemeral loopback port, inspect the server HTML, request the sticker images and validate the problem form.

Run `npm run build` and `npm start` to serve the production build locally on port 3000.

## Content

The introduction sets the name in type, with the first name in DM Serif Display and the last name in Instrument Serif Italic. The flip card is in Get in touch, with a closed “Contact details as text” line under it that lists every address as plain, selectable text.

The introduction leads into a ruled project index featuring Kreo Hive 65, TypeaheadHLD and LearnPath. All projects start collapsed. TypeaheadHLD shows local benchmark results beneath its title and the measurement method inside its case study. A keyboard that comes apart into keycaps, switches, controller and case sits beside the Behind the pixels biography.

Edit `content.js` for identity, introduction, location, biography, education, experience, skills, highlights, projects, open source contributions, and public contact links. The Open source section summarises contributions to Caelestia, Vicinae and CrownOS. Each row shows the number of merged and open pull requests. Star counts refresh from the GitHub API. Content is curated from the supplied candidate profile. The site includes email, X, LinkedIn, and GitHub. Phone numbers and private application notes are not imported. The Have a problem? form is the only thing that collects data; its answers go to a Google Sheet.

Each project supports a title, description, discipline, a diagram with labelled steps, tags, summary, question, approach, decision, public links, and optional benchmark context. A project can have a `letter` (title, paragraphs, one linked phrase, signature) in place of the diagram and case study, as this portfolio does. Six case studies cover the Linux keyboard controller, typeahead service, LearnPath, HTTP server, Traffic-OpenEnv, and browser agent. Source attribution, benchmark conditions, and implementation limits are preserved.

## Blog

Each post is one MDX file in `posts/`. The file name becomes the address, so `posts/how-tailscale-works.mdx` is served at `/blog/how-tailscale-works`. Start the file with its details:

```mdx
export const metadata = {
  title: 'Post title',
  description: 'One line for the post list, search results and link previews.',
  date: '2026-12-31',
  draft: true
};
```

Write the rest in Markdown. Tables, task lists and highlighted code blocks work. To put something interactive in a post, import a React component at the top of the file and use it as a tag. `posts/how-tailscale-works.mdx` does this for its diagrams.

Drafts show in `npm run dev`. The live site leaves them out until you remove `draft: true`. Set `BLOG_DRAFTS=1` to include them in a build, for example on Vercel Preview; they are marked `noindex` and stay out of the sitemap. While nothing is published, the blog section and its links are hidden and `/blog` returns 404. A missing title or a malformed date stops the build and names the file.

`npm test` builds the site twice, with and without drafts, to check both. The second build goes to `.next/drafts`.

## Problem form

The Have a problem? section posts to `/api/problem`, a Next.js route handler in `app/api/problem/route.js` that adds one row to a Google Sheet: time (UTC), name, contact, problem. The logic lives in `server/problem.js`, outside the route tree.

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

A field of dots reveals the page. Reduced motion skips the transition. A timed fallback makes the page available after six seconds.

- Theme toggle with a sun/moon transition, saved in local storage.
- `Command K` or `Ctrl K` opens quick navigation. Escape dismisses it.
- Click a project row or activate it with Enter or Space to expand or collapse its case study. Opening another project closes the current one.
- The introduction starts as the opening dots clear. The first name rises letter by letter, the last name is written in, and the dot of its “i” drops and sets off the underline. A band of colour then runs through “my keyboard lights”.
- Section headings, project rows and the contact text arrive once as they scroll into view (`entrances.js`). Anything reached by scrolling back up appears without moving.
- Activity: a dot heatmap of the last year of public GitHub contributions, followed by 30 fainter days that are still to come, read from `public/assets/github-contributions.json`. On Vercel, `npm run build` refreshes that file from the public contributions page and keeps the saved copy if GitHub is unreachable. Run `npm run contributions` to update the saved copy. Point to or tap a dot to read its date and count; the year scrolls sideways without a visible scrollbar and opens on the latest weeks.
- The top bar (`header-reveal.js`) slides away on the way down the page and returns on the way up. It stays put at the top of the page, comes back for keyboard focus, and keeps clear when opening a project moves the page.
- Semantic navigation, skip link, visible focus, responsive layout, and reduced-motion styles.
- Section entrances play once in view. A dot lands in the heatmap and the days spring out, the keyboard beside the biography comes apart and the cat peeks over the work divider. Each project diagram traces its steps in order when it comes into view. The contact card slides in when the visitor reaches it.
- Page margins (`margin-dots.js`): empty until the mouse enters the space beside the content, then a soft circle of dots shows around the cursor. It never runs on touch and is hidden under 900 px, where there is no margin to fill.
- Keyboard parts (`keyboard-parts.js`): an SVG keyboard drawn from one key layout, so every switch, socket and LED lines up with its keycap. Click it to take it apart or put it together. Pointing at a keycap lights the parts under it.
- The halftone behind the header, contact card, featured projects and quick navigation ripples outwards on hover, then settles back. The dots in each project link tile stay in place and blink. Each canvas draws only while its surface is hovered, focused or settling. Reduced motion keeps every dot still.
- The problem form's boxes and send button (`portal-field.js`) are framed in the footer portal's obsidian. Hovering warms the edge, focus lights it, typing throws sparks from above or below the caret, and a sent message breaks into pixels and spirals into the portal, which bursts and closes in about two and a half seconds. Typing again cuts that short. The button stays faintly lit, brightens on hover, and keeps glowing while a message is on its way. It draws at most 26 frames a second, except while a message is being swallowed, and only while something is lit up and on screen. Reduced motion keeps the glows still.
- The footer (`footer-portal.js`) is a CSS 3D block island with an obsidian portal and a cat. Hovering the frame picks up a flint and steel; two to four strikes light the portal, and holding the lit portal steps through to email. It renders only while visible and respects reduced motion. The “Say Hello” heading stays a plain email link.
- The bottom blur uses two layers on phones and eight on desktop. It fades away when the footer enters the viewport.

## Artwork

The built-in image generator created `assets/footer-garden.webp`, now a sample photo in `design/dither-studio.html`, with this prompt.

> Use case: photorealistic-natural. Create a wide, edge-to-edge photograph for an editorial personal portfolio footer. A wooded garden at the edge of dusk just as golden light spills through the trees, illuminating a path and patches of flowers. Use fern and moss greens, honey and amber rays, rose and magenta wildflowers, and cool violet shadows, with quiet dark teal depth behind. The composition should feel like a softly grainy, fine-art film print with real foliage, light mist and subtle print texture. Keep the foreground layered but calm. Carry midtone color and discernible texture across the upper third so it reads when seen through large serif letter shapes. Put a warm pool of light through the middle and slightly right, with rich moss and scattered flowers in the lower half that will read when cropped into a wide horizontal strip and also when cropped around the center on mobile. Landscape frame, roughly 2:1, one continuous scene. No people, objects, typography, graphics, borders, or watermarks.

The built-in image generator created `assets/footer-alpine.webp`, the dither studio's default sample, with this prompt.

> A wide alpine panorama at twilight, as a fine-grained violet duotone print. Misty layered ridges open into a glacial valley on the left, with craggy snow-streaked peaks rising on the right. Muted lavender sky, graphite shadows, quiet foreground. Edge-to-edge landscape only, without lettering, symbols, circles or borders.

Seven project-specific illustrations appear in the index rows. Project descriptions and case-study paragraphs use plain text without repeated inline stickers. A database and terminal/wrench join the project illustrations in one transparent 3 × 3 atlas (`projects-purple.png`, with a WebP delivery file). Small inline illustrations punctuate the biography. Placement arrays in `content.js` name the exact phrase and sticker; text is inserted as DOM text nodes, with decorative artwork hidden from assistive technology. The original copy and punctuation are preserved. The atlas is generated artwork matching the existing ivory, graphite, and lavender style; exact generation and cleanup prompts are in `assets/stickers/prompts-projects.json`. CSS displays the individual atlas cells without modifying the illustrations. The portfolio sticker was generated separately and placed in its cell. ImageMagick only encoded the delivery WebP.

The keyboard sticker, and the tablet, Xbox controller and coffee cup now used only in `design/`, are generated raster artwork made with the built-in image generation tool. They are not SVG reconstructions. Full-resolution PNG masters and compressed WebP delivery assets live in `assets/stickers/`. The active purple edition is saved as `*-purple.png` and `*-purple.webp`; its exact built-in generation prompts are in `assets/stickers/prompts-purple.json`. Original blue masters and prompts remain for comparison. Web delivery images are resized and encoded as WebP with alpha preserved. The illustration changes were made with imagegen, not code.

The X contact icon is the original SVG from X’s official brand toolkit. Source details are in `assets/brand/README.md`.

The voxel cat stickers in `public/assets/stickers/voxel-cat/` use the cat from the footer and share card. The peeking and sleeping cats react to four taps.

The earlier code-drawn mockups remain in `design/akoder-concepts.html` for comparison. `design/STICKERS.md` documents the updated art direction and research.

The introduction uses local copies of DM Serif Display and Instrument Serif Italic. Section headings use Bogue Thin when installed locally. Newsreader is the web fallback, and DM Sans sets the interface and body copy. Both web fonts load through Google Fonts with system fallbacks. Shipping Bogue Thin as a webfont requires a licensed file from Melvastype.

## Deployment

Use Vercel’s Next.js preset with the default output directory. Clear any project-level override pointing to `dist`. The site requires a Next.js runtime for the homepage and the problem form. Vercel Web Analytics loads over HTTPS.

Keep browser assets under `public/assets/`. Next.js serves them at `/assets/`, including nested sticker folders. The root `assets/` directory holds design sources. Set `SITE_URL` to override the canonical https://pushkardesai.com URL for link previews, structured data, robots and the sitemap.

Kreo’s star and fork counts start with the values in `content.js`. The browser refreshes counts from GitHub and caches them for six hours. Set `repoStatsPlacement` or use `?stats=eyebrow|art|status|all` to choose where they appear.
