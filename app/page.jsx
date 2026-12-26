import content from '../content';
import { Projects, OpenSource } from './projects';
import { Contacts, Profile, Stack, Highlights, StickerText } from './profile';
import Interactions from './interactions';

export const dynamic = 'force-dynamic';

export default async function Portfolio({ searchParams }) {
  const placement = (await searchParams).stats || content.repoStatsPlacement;
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date());

  return (
    <>
      <div className="site-loader" id="site-loader">
        <div className="loader-art art-surface"><canvas className="loading-mark" data-stamp data-stamp-size="64" width="64" height="64" aria-hidden="true"></canvas></div>
        <div className="loader-copy">
          <h2>Pushkar Desai</h2>
          <p id="loading-message" role="status">Loading the workbench illustrations.</p>
          <progress id="loading-progress" aria-label="Illustrations loaded" max="4" value="0"></progress>
          <button id="loading-retry" type="button" hidden>Retry illustrations</button>
        </div>
      </div>
      <a className="skip-link" href="#main">Skip to content</a>
      <div id="portfolio">
        <div className="site-frame">
          <header className="header">
            <a className="wordmark" href="#top" aria-label="Back to top"><canvas className="wordmark-mark" data-stamp data-stamp-size="32" width="32" height="32" aria-hidden="true"></canvas></a>
            <nav className="main-nav" aria-label="Main navigation"><a href="#work">Work</a><a className="nav-open-source" href="#open-source">Open source</a><a href="#activity">Activity</a><a href="#about">About</a></nav>
            <div className="header-actions">
              <button className="command-trigger icon-button" type="button" aria-label="Open quick navigation" title="Quick navigation (Ctrl or Command K)"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg></button>
              <button className="theme-toggle icon-button" type="button" aria-label="Switch to dark mode" title="Switch to dark mode"><span className="theme-icon"><svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><g className="rays"><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></g></svg><svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.3 14.1A8.5 8.5 0 0 1 9.9 3.7a8.5 8.5 0 1 0 10.4 10.4Z"/><path className="moon-star" d="M18 3v4m-2-2h4"/></svg></span></button>
            </div>
          </header>
          <main id="main">
            <section className="hero" id="top" aria-labelledby="hero-title">
              <div className="desk art-surface">
                <button className="sticker sticker-keyboard" type="button" aria-label="Nudge the mechanical keyboard" data-sticker="keyboard">
                  <img src="/assets/stickers/keyboard-purple.webp" srcSet="/assets/stickers/keyboard-purple-small.webp 576w, /assets/stickers/keyboard-purple.webp 1024w" sizes="(max-width: 600px) 83vw, (max-width: 800px) 68vw, 544px" width="1774" height="887" alt="An ivory mechanical keyboard with lavender accent keys and ink-hatched shadows" fetchPriority="high" decoding="async" draggable="false" />
                </button>
                <span className="desk-star" aria-hidden="true">✳</span>
                <noscript><img className="keyboard-fallback" src="/assets/stickers/keyboard-purple-small.webp" width="576" height="288" alt="Illustrated mechanical keyboard" /></noscript>
              </div>
              <div className="hero-intro">
                <span className="personal-name">{content.headline}</span>
                <div className="name-line">
                  <h1 id="hero-title">{content.name}</h1>
                  <img className="cat-sticker cat-signature" data-views="/assets/stickers/voxel-cat/gaze.webp" data-dither-shadow="0.06,0.94,0.97" src="/assets/stickers/voxel-cat/face.webp" width="160" height="160" alt="" aria-hidden="true" loading="eager" decoding="async" draggable="false" />
                </div>
                <p className="hero-copy"><StickerText text={content.intro} placements={content.introStickers} /></p>
              </div>
            </section>
            <section className="section" id="work" aria-labelledby="work-title">
              <div className="section-heading"><h2 id="work-title">Selected work</h2>
                <button className="cat-peek" type="button" aria-label="Pet the peeking cat">
                  <span className="peek-ledge">
                    <img className="peek-face" src="/assets/stickers/voxel-cat/bust.webp" width="240" height="229" alt="" draggable="false" />
                  </span>
                  <img className="peek-paw peek-paw-left" data-dither-shadow="0.04,0.96,0.98" src="/assets/stickers/voxel-cat/left.webp" width="136" height="77" alt="" draggable="false" />
                  <img className="peek-paw peek-paw-right" data-dither-shadow="0.04,0.96,0.98" src="/assets/stickers/voxel-cat/right.webp" width="136" height="77" alt="" draggable="false" />
                </button>
              </div>
              <ul className="project-list" id="project-list" role="list"><Projects placement={placement} /></ul>
              <a className="work-source" href="https://github.com/PushkarDesai-06" target="_blank" rel="noopener noreferrer">More on GitHub</a>
              <noscript><p className="no-script">Use the GitHub link to browse source code, or enable JavaScript to read the case studies here.</p></noscript>
            </section>
            <section className="section" id="open-source" aria-labelledby="open-source-title">
              <div className="oss-header">
                <canvas className="oss-rain" aria-hidden="true"></canvas>
                <div className="section-heading"><h2 id="open-source-title">Open source <svg className="oss-star" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z"/></svg></h2></div>
              </div>
              <ul className="project-list oss-list" id="oss-list" role="list"><OpenSource /></ul>
            </section>
            <section className="section" id="activity" aria-labelledby="activity-title">
              <div className="section-heading"><h2 id="activity-title">A year in commits</h2></div>
              <p className="section-copy">Each dot is a day of public work on GitHub. Point to one to see the date.</p>
              <figure className="contrib" id="contrib" hidden>
                <div className="contrib-scroll"><svg className="contrib-chart" role="application" tabIndex="0"></svg></div>
                <div className="contrib-tip" aria-hidden="true">
                  <div className="contrib-tip-card"><div className="contrib-tip-body"><div className="contrib-tip-text"><strong className="contrib-tip-count"></strong><span className="contrib-tip-date"></span></div></div></div>
                  <span className="contrib-tip-arrow"></span>
                </div>
                <figcaption className="contrib-meta">
                  <strong id="contrib-total"></strong>
                  <span className="contrib-scale" aria-hidden="true">Less<i data-level="0"></i><i data-level="1"></i><i data-level="2"></i><i data-level="3"></i><i data-level="4"></i>More</span>
                  <span className="contrib-readout" id="contrib-readout"></span>
                  <span className="contrib-status" id="contrib-status" aria-live="polite"></span>
                </figcaption>
              </figure>
              <a className="work-source contrib-fallback" id="contrib-fallback" href="https://github.com/PushkarDesai-06" target="_blank" rel="noopener noreferrer">See my activity on GitHub</a>
            </section>
            <section className="section" id="about" aria-labelledby="about-title">
              <div className="about-layout">
                <div className="about-copy">
                  <div className="section-heading"><h2 id="about-title">Behind the pixels</h2></div>
                  <h3>Good things come from paying attention.</h3>
                  <div id="about-paragraphs">{content.about.map((text, i) => <p key={text}><StickerText text={text} placements={content.aboutStickers?.[i]} /></p>)}</div>
                </div>
                <div className="about-parts" id="keyboard-parts"></div>
              </div>
              <div className="profile-index">
                <div className="profile-details" id="profile-details"><Profile /></div>
                <section className="profile-group"><h3 className="profile-heading">Tools I use</h3><div className="stack-list" id="stack-list"><Stack /></div></section>
                <section className="profile-group"><h3 className="profile-heading">Highlights</h3><div className="highlights" id="highlights"><Highlights /></div></section>
              </div>
            </section>
            <section className="section" id="problem" aria-labelledby="problem-title">
              <div className="section-heading"><h2 id="problem-title">Have a problem?</h2></div>
              <p className="section-copy">Let me attempt to solve it. It can be a bug, something slow, or a thing you wish existed.</p>
              <form className="problem-form" id="problem-form" action="/api/problem" method="post">
                <label className="problem-field"><span>Your name <small>optional</small></span><span className="portal-box"><input name="name" type="text" maxLength="100" autoComplete="name" /></span></label>
                <label className="problem-field"><span>Where can I reach you?</span><span className="portal-box"><input name="contact" type="text" maxLength="200" autoComplete="email" autoCapitalize="none" spellCheck="false" required /></span></label>
                <label className="problem-field problem-field-wide"><span>What’s the problem?</span><span className="portal-box"><textarea name="problem" maxLength="5000" rows="5" required></textarea></span></label>
                <label className="problem-trap" aria-hidden="true">Leave this empty<input name="website" type="text" tabIndex="-1" autoComplete="off" /></label>
                <div className="problem-send"><button className="send-key" type="submit"><span className="send-key-side"></span><span className="send-key-top portal-box"><span className="send-label">Send it over</span><svg viewBox="0 0 11 8" aria-hidden="true"><path d="M10 0h1v5H2v1H1V5H0V4h1V3h1v1h8zM2 2h1v1H2zM3 1h1v1H3zM2 6h1v1H2zM3 7h1v1H3z"/></svg></span></button><p id="problem-status" role="status"></p></div>
              </form>
            </section>
            <section className="contact-section" id="contact" aria-labelledby="contact-title">
              <h2 id="contact-title">Catch me here</h2>
              <p className="contact-intro">A project, a question, or a shared curiosity. I’d like to hear it.</p>
              <div className="contact-grid" id="contact-grid"><Contacts /></div>
              <button className="cat-sleep" type="button" aria-label="Pet the sleeping cat">
                <img className="cat-sticker" src="/assets/stickers/voxel-cat/sleep.webp" data-dither-shadow="0.018,0.982,0.969" width="384" height="192" alt="" aria-hidden="true" loading="lazy" decoding="async" draggable="false" />
                <img className="cat-eyes" src="/assets/stickers/voxel-cat/eyes.webp" width="384" height="192" alt="" loading="lazy" decoding="async" draggable="false" />
              </button>
            </section>
          </main>
          <footer className="site-footer" id="site-footer" data-footer-style="portal" aria-labelledby="footer-title">
            <div className="footer-feature">
              <div className="footer-statement">
                <h2 id="footer-title">
                  <a className="footer-poster-hello" href={`mailto:${content.email}`}>Say Hello</a>
                </h2>
              </div>
            </div>
            <div className="footer-signoff">
              <p className="footer-signature">
                <span>{content.name}</span>
              </p>
              <div className="footer-place"><span>Bengaluru, IN</span><time id="local-time" suppressHydrationWarning>{time} IST</time></div>
              <div className="footer-links"><a className="footer-up" href="#top">Back to top</a></div>
            </div>
          </footer>
        </div>
      </div>
      <div className="escape-notice">
        <span className="escape-emblem" aria-hidden="true"></span>
        <div role="status" aria-atomic="true"><span className="escape-kicker"></span><strong className="escape-title"></strong></div>
      </div>
      <audio id="escape-chime" src="/assets/audio/challenge-complete.mp3" preload="none"></audio>
      <div className="bottom-blur" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
      <dialog className="command-dialog" id="command-dialog" aria-labelledby="command-heading">
        <div className="command-top art-surface"><h2 id="command-heading">Quick navigation</h2><button className="icon-button command-close" type="button" aria-label="Close quick navigation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button></div>
        <nav className="command-links" aria-label="Portfolio sections">
          <a href="#work">Selected work</a><a href="#open-source">Open source</a><a href="#activity">A year in commits</a><a href="#about">Behind the pixels</a><a href="#problem">Have a problem?</a><a href="#contact">Get in touch</a>
        </nav>
        <div className="command-footer"><button type="button" className="command-theme">Switch to dark mode</button><kbd>Esc to close</kbd></div>
      </dialog>
      <Interactions />
    </>
  );
}
