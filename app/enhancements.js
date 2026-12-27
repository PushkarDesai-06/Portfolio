import '../loading.js';
import '../app.js';
import '../entrances.js';
import initOpalCard from '../opal-card.js';
import initLogoMark from '../logo-mark.js';
import initFooterPortal from '../footer-portal.js';
import initGithubHeatmap from '../github-heatmap.js';
import initOssRain from '../oss-rain.js';
import initStickerMotion from '../sticker-motion.js';
import initDitherShadow from '../dither-shadow.js';
import initContactDither from '../contact-dither.js';
import initThemeWave from '../theme-wave.js';
import initDotFields from '../dot-fields.js';
import initMarginDots from '../margin-dots.js';
import initKeyboardParts from '../keyboard-parts.js';
import initPortalField from '../portal-field.js';

function initialize(effect) {
  try {
    effect();
  } catch (error) {
    console.error('Portfolio effect failed to initialize', error);
  }
}

function supportsCanvas() {
  try {
    return Boolean(document.createElement('canvas').getContext('2d'));
  } catch {
    return false;
  }
}

initialize(initOpalCard);
const canvasAvailable = supportsCanvas();
if (canvasAvailable) initialize(initLogoMark);
if (canvasAvailable) initialize(initFooterPortal);
initialize(() => initGithubHeatmap(canvasAvailable));
if (canvasAvailable) initialize(initOssRain);
initialize(initStickerMotion);
if (canvasAvailable) initialize(initDitherShadow);
if (canvasAvailable) initialize(initContactDither);
if (canvasAvailable) initialize(initThemeWave);
if (canvasAvailable) initialize(initDotFields);
initialize(initMarginDots);
initialize(initKeyboardParts);
if (canvasAvailable) initialize(initPortalField);
