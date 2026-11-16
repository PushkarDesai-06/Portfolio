# Portfolio art direction

Audience: hiring managers and people curious about the developer. Positioning: developer with a strong design sensibility. Biography, project names, results, links, and contact details remain undecided. All preview copy is illustrative.

This phase presents five directions for selection, rather than committing to a production design. The accompanying HTML is a local concept explorer. No deployment, commits, or pushes have been made.

## Research and provenance

Research conducted November 16, 2026. Direct web fetches of X returned 403. The T3 Code browser successfully opened the public feeds for Rauno Freiberg, Emil Kowalski, Benji Taylor, and Jhey Tompkins. Public feed access exposes a limited selection of posts, not an exhaustive survey. These five concepts are original proposals, not a ranking of those designers or reproductions of their sites.

- [Rauno Freiberg on distinctive websites and hiring](https://x.com/raunofreiberg/status/2120526061410845159): argues that a novel personal site can make a stronger hiring impression than many unconsidered side projects. Takeaway: choose one distinctive visual idea and execute it carefully.
- [Rauno's portfolio](https://rauno.me/) and [Devouring Details](https://devouringdetails.com/): deliberate interaction, responsive interfaces, and motion choreography. The public manual introduction explicitly acknowledges that some interactions benefit from no motion. Proposal: one small, user-triggered glitch rather than continuous visual disturbance.
- [Emil Kowalski, You Don't Need Animations](https://emilkowal.ski/ui/you-dont-need-animations): purpose, frequency, and perceived speed determine whether animation helps. His rule of thumb keeps UI animations below 300 ms. Proposal: 160 to 240 ms responses and one 120 ms displacement of decorative artwork.
- [Emil's browser-testing post](https://x.com/emilkowalski/status/2120508498236596597): test at different widths, touch conditions, and a slow connection. This is a future implementation criterion, not a claim that those production checks have already been completed.
- [Benji Taylor](https://benji.org/) and [X](https://x.com/benjitaylor): personal information and writing form an immediately readable index. Browser measurements at a 590 px viewport: 534 px paragraph width, 14 px type, 20 px line height, and 16 px paragraph top padding. These are observations at one width, not universal spacing rules. Proposal: adopt the repeated rhythm and limited reading width, using larger body type for this portfolio.
- [Jhey Tompkins](https://www.jhey.dev/) and [Impossible Toggle](https://x.com/jh3yy/status/2121374199709052991): engineering experiments can express personality through a small interaction. Proposal: one playful detail that demonstrates craft without interfering with project discovery.
- [Ian Silber](https://iansilber.com/), discovered through Rauno's post: the browser showed a sparse orange field and circular lettering. Takeaway: a personal site can have a memorable central gesture. The proposed portfolio keeps project navigation explicit for hiring managers.

## Books and spacing principles

I read the publicly available Practical Typography sections and the public Refactoring UI material below. The complete paid Refactoring UI book was not available in this session.

1. [Matthew Butterick, Practical Typography: line length](https://practicaltypography.com/line-length.html) recommends 45 to 90 characters per line. Proposed case-study prose: 55 to 70 characters, checked with actual text and font metrics rather than treating CSS ch as an exact character count.
2. [Practical Typography: line spacing](https://practicaltypography.com/line-spacing.html) recommends 120 to 145 percent for most text. Start body text at 18 px / 26 px, approximately 144 percent. Adjust for font and context. Display headlines need their own tighter leading.
3. [Adam Wathan and Steve Schoger, Refactoring UI](https://refactoringui.com/): public material advocates fewer borders and separation through space or surface contrast. The published contents specifically address starting with generous space, a spacing system, limited content width, and unambiguous grouping. The numeric scale below is our proposed implementation, not a quotation from the paid book.

### Proposed spacing system

- Tokens: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160 px. These map naturally to Tailwind's spacing language, with 160 available as 40 base units.
- Desktop content: maximum 1200 px, 48 to 80 px exterior gutters, 24 to 32 px column gaps. Use a 12-column grid where useful, not as a requirement for every element.
- Mobile: 20 to 24 px gutters; stack columns in reading order; use 56 to 80 px major section gaps rather than proportionally shrinking every desktop measurement.
- Grouping: 8 px between eyebrow and title, 16 to 24 px between title and description, 32 px before actions, 96 to 128 px between major sections. Related elements must remain visibly closer than unrelated ones.
- Project surfaces: 24 to 32 px internal padding. Separate large visual projects with 64 to 96 px, small index rows with 24 to 32 px.
- Optical correction: align visible letter edges and artwork mass when mathematical alignment looks wrong. Check headline wrapping at real breakpoints.

## Five proposals

### 01. Obsidian Gallery, recommended

An exhibition catalogue for software. Near-black, warm white, a restrained mineral-blue accent. Large left-aligned sans serif headline sits beside a monochrome ordered-dither sculpture. Projects appear as large gallery plates with concise captions and clear case-study links. Body content remains quiet and easy to scan.

Spacing: 1200 px container, 80 px desktop gutters, 128 px section intervals, 32 px artwork-caption grouping. On mobile the artwork follows the introduction, with 24 px gutters and 72 px section intervals.

Signature: a narrow artwork strip shifts by 2 px for 120 ms when the visitor deliberately activates the artwork. Text stays still. Best balance of artistry and hiring clarity. Needs strong project imagery to sustain the gallery composition.

### 02. Signal Lab

A precise instrument panel for a developer's experiments. Carbon, pale mint, small monospaced annotations, coordinate marks, and a dithered signal field. A split introduction leads into a compact project registry with role, constraints, and engineering decisions.

Spacing: 1120 px container, 64 px gutters, 24 px module gaps, 96 px sections. Mobile drops coordinates and keeps generous touch targets.

Signature: a brief calibration line on artwork activation. Best for systems, tools, and experimental engineering. Keep technical annotations sparse so it remains a personal portfolio.

### 03. Nocturne Editorial

A literary, dark art journal. Warm charcoal, parchment text, muted copper, a large italic serif display paired with a neutral sans serif body. Long pauses, offset captions, and rectangular dithered landscapes introduce narrative case studies.

Spacing: 1080 px outer layout, roughly 60-character reading column, 96 px opening offset, 144 px chapter separation, 24 px captions. Mobile keeps 24 px gutters and a linear chapter sequence.

Signature: a slight misregistration of the image edge on activation, resembling a printing imperfection. Best for communicating thought process and personality. Headline serif is the largest departure from the requested Tailwind-like appearance.

### 04. Personal Index

A compact, meticulously typeset personal directory. Graphite, chalk, one muted blue link color. Small identity block, brief introduction, project list, writing, and personal notes. A tiny dithered seal provides the visual signature. The first project appears early.

Spacing: 760 px maximum column, 96 px top space, 64 px section gaps, 24 px project-row padding, 16 px paragraph gaps. Mobile uses 24 px gutters and 64 px top space.

Signature: the seal briefly offsets while the visitor activates it. Fastest to scan and easiest to maintain. Its artistry depends on exact typography and authentic personal details, rather than a large visual spectacle.

### 05. Afterimage

A digital-art exhibition with a developer's clarity. Ink, silver, and desaturated violet. An oversized headline crosses an ordered-dither atmospheric field. Asymmetric projects alternate wide and narrow images while retaining a stable reading axis.

Spacing: 1280 px container, 80 px gutters, 160 px section pauses, 32 px caption groups. Mobile simplifies the artwork and uses 80 px section gaps.

Signature: a faint violet image echo on activation, disappearing within 180 ms. Most expressive of the five. Keep atmosphere behind artwork rather than behind text, and avoid continuous GPU rendering.

## Shared implementation criteria

All directions will lead into selected projects, engineering context, an about section, and an explicit contact path. Real project content should explain the problem, personal contribution, decisions, tradeoffs, and verified results. No invented impact metrics or endorsements.

Use real ordered dithering for tonal artwork, not a dotted grid mislabeled as dithering. The concept explorer generates its artwork locally with a Bayer threshold matrix. Final visuals can use exported static assets. Motion must respect reduced-motion settings. Navigation remains conventional; no scroll hijacking, custom cursor dependency, forced sound, or delayed access to content. Maintain readable text contrast and visible keyboard focus. Artwork is decorative and hidden from assistive technology; any interactive artwork control has a descriptive label.

Typography in the concept explorer uses installed system sans, serif, and mono stacks so it remains self-contained. Final font choice and licensing are still open. Preview text describes proposed tone and does not establish the user's biography.
