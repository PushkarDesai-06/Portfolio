# Sticker interaction and loading validation

Tested in the T3 Code browser against the local development server.

## Motion regression

The previous click handler removed an animation class, forced layout through `offsetWidth`, then restarted the keyframes on the button. A second activation about 110 ms into the animation changed the keyboard's vertical translation from approximately -6.97 px to 0 px immediately. The hover translation also shared the animated button.

The replacement keeps the button and tooltip geometry stationary. A damped spring animates the image, retaining position and velocity between activations. Repeated taps apply a bounded impulse rather than resetting the animation. Hover lift uses the same spring for mouse input, while touch entry does not apply hover lift.

For each of the four stickers, the browser test activated it, waited about 110 ms, activated again, and compared its translation immediately before and after. The measured position jump was 0 px for all four, and the button bounds did not move. Four further activations at roughly 65 ms intervals settled back to rest. Reduced-motion testing scheduled no animation frames and left all images stationary.

## Loading gate

The gate uses each image's load state and `decode()` completion. The page is hidden and inert until all four complete. It adds no artificial delay.

A browser fixture held the fourth image's decode promise open while the first three completed. The counter remained at 3 / 4 and the page remained hidden and inert. Releasing the final decode revealed the page and restored interactivity.

A second fixture used a deliberately missing fourth image. The page remained gated and exposed the retry button. Replacing the failed resource and retrying revealed the page successfully.

## Artwork and branding

All four active assets are purple-accent PNG generations from the original sticker references, delivered as resized WebP files totaling approximately 346 KiB. The active paths end in `-purple.webp`. The full-resolution masters and generation prompts are preserved.

The X logo file is byte-for-byte the `logo.svg` in the archive linked by X's official brand toolkit. It is displayed in white on dark mode and black on light mode, rather than reconstructed with line strokes.
