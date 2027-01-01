import initDotFields from '../../dot-fields.js';
import initHeaderReveal from '../../header-reveal.js';
import initLogoMark from '../../logo-mark.js';
import initMarginDots from '../../margin-dots.js';
import initThemeToggle from '../../theme-toggle.js';
import initThemeWave from '../../theme-wave.js';

const mobile = matchMedia('(pointer: coarse), (max-width: 600px)').matches;

for (const effect of [initThemeToggle, initThemeWave, initHeaderReveal, initLogoMark, initMarginDots, () => initDotFields(mobile)]) {
  try {
    effect();
  } catch (error) {
    console.error('Blog effect failed to initialize', error);
  }
}
