# From geometric mockups to a tactile workbench

## Reference observations

I inspected [Akoder](https://www.akoder.xyz/) again in the T3 Code browser. Its stickers use off-white cutout borders, mostly monochrome ink, localized blue and yellow accents, and fine hatching. The keyboard's top and front faces have distinct tonal treatments, the notebook has real page thickness, the plane's folds explain its construction, and the coffee has a coherent rim, cup body, handle, and saucer.

The illustrated objects carry depth inside the artwork itself. They are not flat drawings made to look dimensional by skewing them in CSS. I retained that distinction: the new stickers are generated raster illustrations; layout only positions and rotates them in the page plane.

## What gives each object life

- **Tablet and stylus:** a single uninterrupted sketch stroke suggests a recent gesture. Hatching follows the screen plane and bezel, the near edge has visible thickness, and the stylus has one straight barrel and one nib. A slightly worn paper edge gives the illustration a physical boundary. The tablet replaces the notebook as requested.
- **Keyboard:** sculpted keycaps have readable top and front planes. Regular row spacing establishes its structure; light surface wear and irregular ink marks add variation. The blue escape and enter keys give the dense monochrome object two visual anchors. Blank key tops avoid broken or meaningless lettering.
- **Coffee:** the rim, liquid, body, handle, and saucer describe one recognizable solid object. An asymmetric stain and irregular crema make it feel used. The blue rim connects it to the keyboard without coloring every surface.
- **Xbox controller:** asymmetric thumbsticks, a distinct D-pad, and four colored face buttons make the object recognizable at a small size. The rounded shell uses the same ivory paper, graphite hatching, and thin cutout edge as the rest of the set. It sits at the top of the collage and shares the other stickers' activation behavior.
- **As a set:** ivory paper, graphite ink, cobalt accents, upper-left light, and consistent hatching make the objects belong together. Natural variation comes from the drawn surface, not arbitrary distortions in the shape.

These are design interpretations and quality criteria, not a claim of mathematically exact shared camera calibration. I compared the generated results visually and selected the tablet regeneration that most closely matches the keyboard's treatment.

## Research that informed the work

- [Clip Studio Paint: perspective rulers](https://help.clip-studio.com/en-us/manual_en/510_ruler/Perspective_Rulers.htm) explains how edges converge toward vanishing points and how drawing tools can follow one consistent perspective. I used coherent planar edges, regular key rows, and consistent visible depth as review criteria.
- [Axendre: Add Depth to Your Illustrations](https://tips.clip-studio.com/en-us/articles/3405) discusses viewpoint, foreground relationships, and shadows relative to a light source. I used a shared elevated viewpoint and light direction in the generation briefs, then kept the artwork arrangement separate from the construction of the objects.
- [Sticker Mule: artwork guidance](https://www.stickermule.com/stickermule/faqs/artwork) discusses cut lines, border cleanup, and usable artwork exports. A crisp continuous boundary matters on both a dark and light page. The full-resolution files use alpha transparency and the delivery versions preserve it.

## Generation and selection

Built-in image generation was used for every final sticker. The exact selected prompts are stored in `assets/stickers/prompts.json`.

The first tablet had an outer halo. An extraction edit did not produce a satisfactory visual change, so that output was rejected. I generated a new tablet using the selected keyboard as a style reference. The final assets are `tablet.png`, `keyboard.png`, and `coffee.png`, with matching `.webp` delivery versions. No illustration was reconstructed in code. Python/Pillow was used only to encode the generated PNGs as WebP, without resizing, recoloring, drawing, or altering the alpha mask.

## Website changes

Near-black cold neutral background, dotted structural borders, low-contrast dot fields, small navigation controls, and compact content rows replace the warmer mockup treatment. DM Sans and Instrument Serif preserve the functional/editorial distinction from the reference. The sun and moon controls use consistent rounded linework, a small star, and restrained rotation rather than text glyphs. A theme switch does not reprocess or recolor the sticker artwork.

The layout leaves an explicit clear region between the artwork and identity text. Mobile sizes are chosen independently instead of shrinking the entire desktop composition. Only artwork activation triggers a small movement; reduced-motion preferences disable it and the brief star glitch. All earlier studies remain available for comparison.

## Cat series

Four new raster illustrations were generated with the built-in image generation tool. They use the same ivory paper, graphite shading, lavender ear accents, and continuous cutout edge. Consistent charcoal markings connect the smirking face, peeking head and paws, seated curious cat, and curled sleeping cat. The selected poses have coherent paws, ears, body volume, and a single tail where visible.

The face replaces the identity-line emoji. The peeking cat's two paws sit across the upper edge of the Selected work bar. The seated cat joins the about margin note and looks toward the text. The sleeping cat rests above the footer rule, with explicit clearance below the contact links. Placements are fixed to these structural anchors so they retain the intended scattered composition on different screen widths.

PNG masters are preserved unchanged at `assets/stickers/cat-*-purple.png`. WebP delivery files retain alpha and use smaller dimensions appropriate to their displayed size. The exact prompt set and individual master/delivery paths are in `assets/stickers/prompts-cats.json`. No illustration, recolouring, background extraction, or anatomy was created in code. ImageMagick only resized and encoded the delivery files.

The cats are decorative, have empty alternative text, and cannot intercept clicks. All four are eagerly loaded. Layout checks at 320, 390, and 1100 pixels found no horizontal page overflow, no margin-note overflow, and no intersections between the peeking cat and hero link or between the sleeping cat and contact actions.

## Project and inline series

The project atlas adds nine generated illustrations in the same ivory paper, charcoal hatch, and lavender palette. The keyboard has a Linux penguin charm; Typeahead uses three search shards; LearnPath uses an open learning-path book; the HTTP server has an Ethernet lead; Traffic-OpenEnv has a traffic signal and road; this portfolio uses a browser window with the footer's block portal and a calico cat peeking over it; and the automation agent has a small browser-holding robot. A database cylinder and terminal with wrench provide reusable inline accents.

The source atlas is preserved at `assets/stickers/projects-purple.png`. Built-in image generation produced the artwork and a background cleanup edit. The portfolio sticker was generated later on its own and placed in the middle right cell, replacing the old wispr sticker. After changing the atlas, raise the `?v=` number in its `styles.css` URL so returning visitors get the new one. ImageMagick encoded the WebP without drawing, recolouring, extracting, or changing the illustrations. CSS sprite positioning selects the cells for project rows and inline spans. The complete prompts and cell order are in `assets/stickers/prompts-projects.json`.

Inline placements in the introduction and biography are explicit phrases in `content.js`. Project descriptions and case-study paragraphs stay as plain text; each project's personalized artwork appears in its row. The inline renderer preserves all original text, glues following punctuation to its sticker, and marks the illustrations as decorative. Inline sizes follow text size, and row sizes reduce on smaller screens. The atlas is a CSS background, so it loads with the stylesheet and does not hold back the page reveal; the loader waits only for the keyboard. Existing desk animations and reduced-motion behavior remain in place. Browser verification was unavailable for this addition; the source artwork was inspected directly.
