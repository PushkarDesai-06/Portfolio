# The workbench

A responsive, dark-first developer portfolio inspired by the personal, tactile presentation at [Akoder](https://www.akoder.xyz/). Built with HTML, CSS, and JavaScript, without a framework or build dependency.

## Run

```sh
npm run dev
```

Open `http://localhost:4173`. Set `PORT` to use another port. Run `npm run check` for JavaScript syntax validation.

## Content

Edit `content.js` for identity, introduction, location, biography, education, experience, skills, highlights, projects, and public contact links. Content is curated from the supplied candidate profile. The site includes email, X, LinkedIn, and GitHub. Phone numbers and private application notes are not imported. No contact form sends or stores data.

Each project supports a title, description, discipline, tags, summary, question, approach, decision, public links, and optional benchmark context. Seven case studies cover the Linux keyboard controller, typeahead service, LearnPath, HTTP server, Traffic-OpenEnv, wispr website redesign, and browser agent. Architecture sketches are diagrams rather than project screenshots. Source attribution, benchmark conditions, and implementation limits are preserved.

## Interaction

- Theme toggle with a sun/moon transition, saved in local storage.
- `Command K` or `Ctrl K` opens quick navigation. Escape dismisses dialogs.
- Project rows open native dialogs with keyboard focus containment and focus restoration.
- Four individual generated stickers respond to activation. Hover and keyboard focus raise the active sticker so its description stays above its neighbors. A small star glitches once, with reduced-motion support.
- Playground: tactile button, switchable dither study, and focus/play selector.
- Semantic navigation, skip link, visible focus, responsive layout, and reduced-motion styles.
- A static ordered-dither ribbon footer that repaints for the active theme.
- A 24 px bottom blur uses an ordered-dither SVG mask and fades away whenever the footer enters the viewport, using IntersectionObserver.

## Artwork

The tablet and stylus, keyboard, Xbox controller, and coffee cup are generated raster artwork made with the built-in image generation tool. They are not SVG reconstructions. Full-resolution PNG masters and compressed WebP delivery assets live in `assets/stickers/`. Final generation prompts and provenance are in `assets/stickers/prompts.json`. Standard WebP encoding preserves alpha; the artwork was not drawn or retouched by code.

The earlier code-drawn mockups remain in `design/akoder-concepts.html` for comparison. `design/STICKERS.md` documents the updated art direction and research.

Fonts: DM Sans and Instrument Serif, loaded through Google Fonts with local sans/serif fallbacks. A network connection is needed for the web fonts, but the page and interactions remain usable with fallback fonts.

## Scope

This is a local implementation. It has not been deployed, committed, or pushed. Public content is stored separately from presentation and can be updated in `content.js`. The source candidate JSON is not copied into the project or served by the development server.
