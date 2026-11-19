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

The layout exposes its spacing with hatched gutter bands, dashed inset guides, and small lavender registration crosses. The hero, playground, and project detail dialogs use the same construction details. Project sheets retain their native modal behavior, with a sticky close control, framed architecture previews, and numbered case-study sections.

Edit `content.js` for identity, introduction, location, biography, education, experience, skills, highlights, projects, and public contact links. Content is curated from the supplied candidate profile. The site includes email, X, LinkedIn, and GitHub. Phone numbers and private application notes are not imported. No contact form sends or stores data.

Each project supports a title, description, discipline, tags, summary, question, approach, decision, public links, and optional benchmark context. Seven case studies cover the Linux keyboard controller, typeahead service, LearnPath, HTTP server, Traffic-OpenEnv, wispr website redesign, and browser agent. Architecture sketches are diagrams rather than project screenshots. Source attribution, benchmark conditions, and implementation limits are preserved.

## Interaction

The page stays hidden and inert until the eight desk/cat images and the shared project sticker atlas have loaded and decoded. A failed image keeps the loading screen open and exposes a retry action. No artificial minimum loading delay is added.

- Theme toggle with a sun/moon transition, saved in local storage.
- `Command K` or `Ctrl K` opens quick navigation. Escape dismisses dialogs.
- Project rows open native dialogs with keyboard focus containment and focus restoration.
- Four purple-accent generated stickers respond to activation through continuous damped-spring motion on the image. Repeated taps add momentum without resetting position, while the button and tooltip stay stationary. Hover and keyboard focus raise the active sticker so its description stays above its neighbors. A small star glitches once, with reduced-motion support.
- Playground: tactile button with distinct synthesized press and release sounds, four dither forms, and a sliding focus/play selector. Sounds share a serial audio timeline with a 4 ms gap, so quick taps and repeated presses cannot overlap. Pointer, touch, keyboard, and assistive activation are supported. Pixel Plasma is the initial form, followed by torus, ribbon, and sphere. Plasma renders at 24 fps while visible and pauses for reduced motion, other forms, hidden tabs, and offscreen content.
- Semantic navigation, skip link, visible focus, responsive layout, and reduced-motion styles.
- An animated Orbit footer with violet concentric fields, a subtle glow, and theme-aware colors. Animation pauses outside the viewport and respects reduced-motion preferences.
- Muted purple accents are used throughout the site. There is no public footer picker. The alternate green Aurora component is retained: set `footerStyle` to `aurora` in `content.js` to use it. Orbit is the default; the former Ribbons implementation has been removed.
- A 48 px bottom blur uses a smooth gradient mask and fades away whenever the footer enters the viewport, using IntersectionObserver.

## Artwork

Seven project-specific illustrations replace the project row SVGs and repeat in their detail headings. Project descriptions and case-study paragraphs use plain text without repeated inline stickers. A database and terminal/wrench join the project illustrations in one transparent 3 × 3 atlas (`projects-purple.png`, with a WebP delivery file). Small inline illustrations punctuate the introduction and biography. Placement arrays in `content.js` name the exact phrase and sticker; text is inserted as DOM text nodes, with decorative artwork hidden from assistive technology. The original copy and punctuation are preserved. The atlas is generated artwork matching the existing ivory, graphite, and lavender style; exact generation and cleanup prompts are in `assets/stickers/prompts-projects.json`. CSS displays the individual atlas cells without modifying the illustrations. ImageMagick only encoded the delivery WebP.

The tablet and stylus, keyboard, Xbox controller, and coffee cup are generated raster artwork made with the built-in image generation tool. They are not SVG reconstructions. Full-resolution PNG masters and compressed WebP delivery assets live in `assets/stickers/`. The active purple edition is saved as `*-purple.png` and `*-purple.webp`; its exact built-in generation prompts are in `assets/stickers/prompts-purple.json`. Original blue masters and prompts remain for comparison. Web delivery images are resized and encoded as WebP with alpha preserved. The illustration changes were made with imagegen, not code.

The X contact icon is the original SVG from X’s official brand toolkit. Source details are in `assets/brand/README.md`.

Four generated cat stickers share the ivory paper, graphite hatching, and lavender accents of the desk objects. A smirking face replaces the name-line emoji, a cat peeks over the work divider, a seated cat occupies the about margin note, and a sleeping cat rests above the footer rule. Their PNG masters and transparent WebP delivery images live at `assets/stickers/cat-*-purple.*`. Exact built-in image generation prompts are saved in `assets/stickers/prompts-cats.json`. Decorations have empty alternative text and do not intercept pointer events. Footer clearance and smaller mobile sizes keep the artwork clear of text and links.

The earlier code-drawn mockups remain in `design/akoder-concepts.html` for comparison. `design/STICKERS.md` documents the updated art direction and research.

Fonts: DM Sans and Instrument Serif, loaded through Google Fonts with local sans/serif fallbacks. A network connection is needed for the web fonts, but the page and interactions remain usable with fallback fonts.

Small labels, contact handles, tags, tooltips, and footer details use proportional DM Sans. Instrument Serif supplies the expressive headings and handwritten accents. Monospace is reserved for keyboard shortcuts and terminal examples.

Pixel Plasma adapts the rendering equations from [ShaderCN ORB-14](https://www.shadercn.run/docs/components/orbs/orb-14) to Canvas 2D in `pixel-plasma.js`. It uses the original spherical plasma, ordered dithering, and three-tone quantization, with the portfolio's purple palette. This avoids a React or WebGPU dependency and works on the HTTP Tailscale preview. Original shader by [XorDev](https://x.com/XorDev), ported for Orbkit with the author's permission. Non-commercial use only, with attribution to XorDev. The required notice is retained in the source.

## Scope

The website runs as a static site with a local development server. Vercel builds it with `npm run build` and serves `dist/`, as set in `vercel.json`. Link previews on LinkedIn, X and other sites use the Open Graph and Twitter tags in `index.html`. Their absolute URLs come from `%SITE_URL%`, which the build and the dev server replace with `SITE_URL` when it is set, otherwise with Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, otherwise with https://pushkars-portfolio.vercel.app. The share image is `assets/og-image.jpg`, rendered from `design/og-card.html` at 1200 by 630. Public content is stored separately from presentation and can be updated in `content.js`. The source candidate JSON is not copied into the project or served by the development server.
