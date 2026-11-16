# ShaderCN shortlist for selection

Status: ORB-14 has been selected for “Between the dots” and its equations adapted to Canvas 2D in `pixel-plasma.js`. The other four options remain proposals. The temporary pearlescent text styling has been removed.

Reviewed all 33 descriptions in the [ShaderCN catalogue](https://www.shadercn.run/) and inspected the five shortlisted demos in the T3 browser. These components are animated orbs, rather than text effects. The placements below record the original shortlist.

| Choice | Component | Character | Proposed placement |
| --- | --- | --- | --- |
| 1 | [ORB-33](https://www.shadercn.run/docs/components/orbs/orb-33) | Grainy thermal patterns with a printed texture | Alternative footer artwork within the current art region, below the statement. Closest match to the portfolio's ink and dither direction. |
| 2 | [ORB-14](https://www.shadercn.run/docs/components/orbs/orb-14) | Two-tone pixel plasma | Inside the existing “Between the dots” playground tile. Its frame contains the animation without competing with projects. |
| 3 | [ORB-08](https://www.shadercn.run/docs/components/orbs/orb-08) | Glossy flowing contour bands | A small companion in the outer margin beside the hero title, approximately 64 to 80 pixels, if that margin remains clear of the sticker cluster. Keep title lettering solid. |
| 4 | [ORB-21](https://www.shadercn.run/docs/components/orbs/orb-21) | Soft diffused cloud light | Separate artwork to the right of the contact heading on wide screens, with space around text and links. Stack above the links on narrow screens. |
| 5 | [ORB-11](https://www.shadercn.run/docs/components/orbs/orb-11) | Smooth chromatic orbital shading | A quieter alternative for the footer artwork. Choose this or ORB-33 for that region. |

The comparison captures use the demos' original colours. The selected ORB-14 adaptation uses purple ink and paper colours and begins the four-form cycle. Captures shown in the earlier comparison are stills from the original demos.

## Catalogue assessment

- Refraction, pearl and light families: 01, 03, 05, 08, 11, 16, 18, 20, 21, 31 and 32. Shortlisted 08, 11 and 21 for distinct glossy, smooth and diffuse options.
- Lattice, grid and geometric families: 02, 04, 06, 07, 09, 10, 12, 15, 19, 23, 24, 26, 28 and 29. Their dense geometry, vivid colour or explicit computer imagery would compete with existing stickers and project previews.
- Fields, weather, pixel and print families: 13, 14, 17, 22, 25, 27, 30 and 33. Shortlisted 14 and 33 for their relationship to the dither artwork. Other options have stronger lightning, landscape or radar associations.

## Recommendation

ORB-14 is contained in the playground. Flat purple accents, readable summaries, section spacing, and the current footer remain. No other shortlisted effect has been applied.

ShaderCN's [installation guide](https://www.shadercn.run/docs/installation) uses React and WebGPU. The portfolio uses static HTML, CSS and JavaScript. The Canvas 2D adaptation preserves ORB-14's plasma equations, spherical lighting and Bayer quantization without adding dependencies or requiring a secure GPU context on the HTTP Tailscale preview. Rendering pauses outside the viewport, in hidden tabs, on another form, and for reduced motion. The original XorDev attribution and non-commercial notice are retained in the source and README.
