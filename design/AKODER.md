# Akoder reference study and two additional directions

Reference: [Aditya Ojha / Akoder](https://www.akoder.xyz/). Inspected directly in the T3 Code browser on November 16, 2026, in both light and dark modes. These notes separate observed details from design interpretation. All portfolio mockup content remains illustrative.

## What the browser showed

- A collage of paper-cut, halftone desk objects: notebook, mechanical keyboard, blue plane, coffee cup, and illustrated avatar. The objects have individual animation controls. I activated the keyboard control.
- A narrow, centered content column with fine side rules, low-contrast dotted fields outside it, and lightly framed section headings.
- Work grouped by year in short rows rather than large case-study cards. Lower sections include socials, interactive components, stack, a personal introduction, sponsorship, and site insights.
- Instrument Serif for the identity and expressive details; DM Sans for the functional interface and body copy.
- At the wide desktop setting, the main element measured approximately 766 px, consistent with a nominal 768 px layout including borders. The hero had 24 px horizontal padding. Several sections used 24 px top padding, and other sections used 32 or 56 px. The introduction used 18 px headline text and 14 px body text with 20 px line height at that setting.
- At the initial 590 px viewport, the central layout nearly filled the available width, while retaining 24 px hero gutters. Body copy measured 12 px with 16 px leading there. These are observed responsive styles, not recommendations to duplicate every value.
- Both themes preserve the same layout and illustrated objects. Dark mode visibly emphasizes their pale sticker outlines against a near-black background. Light mode emphasizes the paper and print quality against a light canvas.

## Why it is appealing

This is my design interpretation, rather than a claim about the author's intentions or measured visitor responses.

1. **It gives the developer a physical world.** A desk, notebook, keyboard, and cup imply habits and interests before the biography starts. These familiar objects make the page feel inhabited.
2. **The playful elements have a disciplined frame.** Rotated, overlapping stickers feel casual; the content below uses consistent alignment and short rows. The contrast makes the composition lively without making it difficult to scan.
3. **The typography has two distinct jobs.** The serif lends identity and warmth. The sans serif makes navigation, descriptions, and project lists easy to read. The headline does not need to be enormous to establish hierarchy.
4. **Color is scarce and therefore expressive.** Blue keys and a blue plane, plus yellow tabs and cup details, become memorable because most of the interface is neutral.
5. **Texture gives depth without taking over.** Halftone illustration, pale cutout edges, faint dots, and thin rules create layers with different visual weights. The page avoids making every surface equally prominent.
6. **The rhythm feels conversational.** Compact headings, rows, and small pauses keep the content connected. The site has breathing room without the very large gaps of an exhibition-style landing page.
7. **The interaction rewards curiosity.** Individually animated objects and a component collection invite exploration in addition to reading. These details communicate an interest in interface craft.
8. **Both themes preserve the identity.** The visual character comes from composition, objects, and type, so it survives a change in background brightness.

## 06. Midnight Workbench

The closer interpretation of the reference's personal desk feeling. Original vector illustrations of an open notebook, mechanical keyboard, and sage mug sit over a concise introduction. Blue keycaps provide an accent; a small star briefly glitches when an object is activated. Illustrations nudge only on activation and respect reduced-motion preferences.

The content uses a central column, 24 px desktop interior gutters, restrained section strips, compact project rows, a playground, and a personal note. Dark charcoal and warm light-paper modes share the same objects and composition. System sans serif and Georgia are self-contained prototype substitutes, not the reference's exact fonts.

Best fit: a friendly developer portfolio with a strong sense of care and personality. My preferred direction given the user's enthusiasm for Akoder. For production, choose desk objects or personal artifacts based on the user's actual interests.

## 07. Field Notes

A distinct, quieter interpretation of the same principles. A taped landscape print, pencil, and circular stamp suggest an engineer's collected notebook. The print uses a locally generated, ordered-dither landscape rather than borrowed imagery. Forest charcoal in dark mode becomes warm paper and olive ink in light mode.

The composition keeps asymmetry in the artwork and stable alignment in the project content. It preserves the compact, personal reading experience while changing the visual subject. A print lifts briefly on activation, with no continuous movement.

Best fit: a reflective developer identity, experiments, writing, and engineering decisions presented as observations from ongoing practice.

## Scope and validation

The two studies live in `akoder-concepts.html`, separate from the original five. Both are composition mockups, with placeholder identity, projects, navigation, and contact labels. Only the concept switches, theme control, and artwork interactions are implemented. No fabricated work history, results, contact details, or third-party artwork is included.

Checked rendered desktop and phone layouts, both concepts, both theme states, JavaScript syntax, concept selection, and theme-toggle state. The final portfolio still needs real content, functional links, chosen fonts, and production accessibility and performance checks.
