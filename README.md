# The workbench

A responsive, dark-first developer portfolio inspired by the personal, tactile presentation at [Akoder](https://www.akoder.xyz/). Built with HTML, CSS, and JavaScript, without a framework or build dependency.

## Run

```sh
npm run dev
```

Open `http://localhost:4173`. Set `PORT` to use another port. Run `npm run check` for JavaScript syntax validation and `npm test` for tactile button timing and input checks.

For another device on Tailscale, run `HOST=<this-computer-tailscale-ip> npm run dev` and open `http://<this-computer-tailscale-ip>:4173` on that device. The default listener remains loopback-only.

## Content

Run `npm run build` to prepare the static files in `dist/`. Sites hosting configuration lives in `.openai/hosting.json`; generated output is ignored by Git.

The mechanical keyboard opens the page on a lavender halftone field. A centered introduction leads into a ruled project index with a featured Kreo Hive 65 study. The tablet, controller, and coffee cup sit beside the Behind the pixels biography. Each project row expands to show its diagram and case study. Section breaks and type treatments carry through the profile, contact, footer, and utility states.

Edit `content.js` for identity, introduction, location, biography, education, experience, skills, highlights, projects, and public contact links. Content is curated from the supplied candidate profile. The site includes email, X, LinkedIn, and GitHub. Phone numbers and private application notes are not imported. No contact form sends or stores data.

Each project supports a title, description, discipline, a diagram with labelled steps, tags, summary, question, approach, decision, public links, and optional benchmark context. Seven case studies cover the Linux keyboard controller, typeahead service, LearnPath, HTTP server, Traffic-OpenEnv, wispr website redesign, and browser agent. Source attribution, benchmark conditions, and implementation limits are preserved.

## Interaction

The loading screen tracks the four interactive desk illustrations and offers a retry if an image fails. A timed fallback makes the page available after six seconds. No artificial minimum loading delay is added.

- Theme toggle with a sun/moon transition, saved in local storage.
- `Command K` or `Ctrl K` opens quick navigation. Escape dismisses it.
- Click a project row or activate it with Enter or Space to expand or collapse its case study. Opening another project closes the current one.
- Four purple-accent generated stickers respond to activation through continuous damped-spring motion on the image. Repeated taps add momentum without resetting position, while the button and tooltip stay stationary. Hover and keyboard focus raise the active sticker so its description stays above its neighbors. A small star glitches once, with reduced-motion support.
- Playground: tactile button with distinct synthesized press and release sounds, four dither forms, and a sliding focus/play selector. Sounds share a serial audio timeline with a 4 ms gap, so quick taps and repeated presses cannot overlap. Pointer, touch, keyboard, and assistive activation are supported. Pixel Plasma is the initial form, followed by torus, ribbon, and sphere. Plasma renders at 24 fps while visible and pauses for reduced motion, other forms, hidden tabs, and offscreen content.
- Semantic navigation, skip link, visible focus, responsive layout, and reduced-motion styles.
- The default `portal` footer (`footer-portal.js`) is a CSS 3D block island with an obsidian portal and a cat. Hovering the frame picks up a flint and steel; two to four strikes light the portal, and holding the lit portal steps through to email. It renders only while visible and respects reduced motion. The “Say Hello” heading stays a plain email link. Other footer styles in `content.js` include `poster`, `plain`, `black-hole`, `aurora`, `orbit`, and `halftone`.
- A 48 px bottom blur uses a smooth gradient mask and fades away whenever the footer enters the viewport, using IntersectionObserver.

## Artwork

The built-in image generator created `assets/footer-garden.webp` with this prompt.

> Use case: photorealistic-natural. Create a wide, edge-to-edge photograph for an editorial personal portfolio footer. A wooded garden at the edge of dusk just as golden light spills through the trees, illuminating a path and patches of flowers. Use fern and moss greens, honey and amber rays, rose and magenta wildflowers, and cool violet shadows, with quiet dark teal depth behind. The composition should feel like a softly grainy, fine-art film print with real foliage, light mist and subtle print texture. Keep the foreground layered but calm. Carry midtone color and discernible texture across the upper third so it reads when seen through large serif letter shapes. Put a warm pool of light through the middle and slightly right, with rich moss and scattered flowers in the lower half that will read when cropped into a wide horizontal strip and also when cropped around the center on mobile. Landscape frame, roughly 2:1, one continuous scene. No people, objects, typography, graphics, borders, or watermarks.

The built-in image generator created `assets/footer-alpine.webp` with this prompt.

> A wide alpine panorama at twilight, as a fine-grained violet duotone print. Misty layered ridges open into a glacial valley on the left, with craggy snow-streaked peaks rising on the right. Muted lavender sky, graphite shadows, quiet foreground. Edge-to-edge landscape only, without lettering, symbols, circles or borders.

Seven project-specific illustrations appear in the index rows. Project descriptions and case-study paragraphs use plain text without repeated inline stickers. A database and terminal/wrench join the project illustrations in one transparent 3 × 3 atlas (`projects-purple.png`, with a WebP delivery file). Small inline illustrations punctuate the introduction and biography. Placement arrays in `content.js` name the exact phrase and sticker; text is inserted as DOM text nodes, with decorative artwork hidden from assistive technology. The original copy and punctuation are preserved. The atlas is generated artwork matching the existing ivory, graphite, and lavender style; exact generation and cleanup prompts are in `assets/stickers/prompts-projects.json`. CSS displays the individual atlas cells without modifying the illustrations. ImageMagick only encoded the delivery WebP.

The tablet and stylus, keyboard, Xbox controller, and coffee cup are generated raster artwork made with the built-in image generation tool. They are not SVG reconstructions. Full-resolution PNG masters and compressed WebP delivery assets live in `assets/stickers/`. The active purple edition is saved as `*-purple.png` and `*-purple.webp`; its exact built-in generation prompts are in `assets/stickers/prompts-purple.json`. Original blue masters and prompts remain for comparison. Web delivery images are resized and encoded as WebP with alpha preserved. The illustration changes were made with imagegen, not code.

The X contact icon is the original SVG from X’s official brand toolkit. Source details are in `assets/brand/README.md`.

Four generated cat stickers share the ivory paper, graphite hatching, and lavender accents of the desk objects. A smirking face replaces the name-line emoji, a cat peeks over the work divider, a seated cat occupies the about margin note, and a sleeping cat rests above the footer rule. Their PNG masters and transparent WebP delivery images live at `assets/stickers/cat-*-purple.*`. Exact built-in image generation prompts are saved in `assets/stickers/prompts-cats.json`. Decorations have empty alternative text and do not intercept pointer events. Footer clearance and smaller mobile sizes keep the artwork clear of text and links.

The earlier code-drawn mockups remain in `design/akoder-concepts.html` for comparison. `design/STICKERS.md` documents the updated art direction and research.

Headlines use Bogue Thin when installed locally. Newsreader is the web fallback, and DM Sans sets the interface and body copy. Both web fonts load through Google Fonts with system fallbacks. Shipping Bogue Thin as a webfont requires a licensed file from Melvastype.

Pixel Plasma adapts the rendering equations from [ShaderCN ORB-14](https://www.shadercn.run/docs/components/orbs/orb-14) to Canvas 2D in `pixel-plasma.js`. It uses the original spherical plasma, ordered dithering, and three-tone quantization, with the portfolio's purple palette. This avoids a React or WebGPU dependency and works on the HTTP Tailscale preview. Original shader by [XorDev](https://x.com/XorDev), ported for Orbkit with the author's permission. Non-commercial use only, with attribution to XorDev. The required notice is retained in the source.

## Scope

The website runs as a static site with a local development server. Vercel builds it with `npm run build` and serves `dist/`, as set in `vercel.json`. Link previews on LinkedIn, X and other sites use the Open Graph and Twitter tags in `index.html`. Their absolute URLs come from `%SITE_URL%`, which the build and the dev server replace with `SITE_URL` when it is set, otherwise with the canonical domain https://pushkardesai.com. The same placeholder fills `robots.txt`, `sitemap.xml` and the JSON-LD profile in `index.html`. Kreo's star and fork counts start from the values in `content.js`, then refresh from the GitHub API and are cached in the browser for six hours. Set `repoStatsPlacement` in `content.js`, or add `?stats=eyebrow|art|status|link|all` to the URL, to choose where they appear. Page views are counted by Vercel Web Analytics, which is cookieless; `index.html` loads `/_vercel/insights/script.js` only over HTTPS, so the local dev server stays quiet. Turn it on under the project's Analytics tab in Vercel. The share image is `assets/og-image.jpg`, rendered from `design/og-card.html` at 1200 by 630. Public content is stored separately from presentation and can be updated in `content.js`. The source candidate JSON is not copied into the project or served by the development server.
