import { Fragment } from 'react';
import content from '../content';
import { Icon } from './icons';

export function Header() {
  return (
    <header className="header">
      <a className="wordmark" href="#top" aria-label="Back to top">
        <canvas className="wordmark-mark" data-stamp data-stamp-size="32" width="32" height="32" aria-hidden="true" />
      </a>
      <nav className="main-nav" aria-label="Main navigation">
        <a href="#work">Work</a>
        <a className="nav-open-source" href="#open-source">Open source</a>
        <a className="nav-activity" href="#activity">Activity</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </nav>
      <div className="header-actions">
        <button className="command-trigger icon-button" type="button" aria-label="Open quick navigation" aria-keyshortcuts="Control+k Meta+k" title="Quick navigation (Ctrl or Command K)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>
        </button>
        <button className="theme-toggle icon-button" type="button" aria-label="Switch to dark mode" title="Switch to dark mode">
          <span className="theme-icon">
            <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><g className="rays"><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></g></svg>
            <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.3 14.1A8.5 8.5 0 0 1 9.9 3.7a8.5 8.5 0 1 0 10.4 10.4Z"/><path className="moon-star" d="M18 3v4m-2-2h4"/></svg>
          </span>
        </button>
      </div>
    </header>
  );
}

function IntroLinks() {
  return (
    <div className="intro-links">
      <a href={'mailto:' + content.email}><Icon name="email" />Say hello</a>
      {content.socials.filter(item => item.icon !== 'x').reverse().map(profile => (
        <a key={profile.icon} href={profile.url} aria-label={profile.label} title={profile.label} target="_blank" rel="noopener noreferrer">
          <Icon name={profile.icon === 'github' ? 'githubMark' : profile.icon} />
        </a>
      ))}
    </div>
  );
}

function Words({ text, from }) {
  return text.trim().split(' ').map((word, index) => (
    <Fragment key={from + index}><span className="word" style={{ '--order': from + index }}>{word}</span>{' '}</Fragment>
  ));
}

export function Intro() {
  const [first, last] = content.name.split(' ');
  const [before, after] = content.intro.split(content.introLink);
  const linkOrder = before.trim().split(' ').length;
  return (
    <section className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title" aria-label={content.name}>
        <span className="name-first" aria-hidden="true">
          {[...first].map((letter, index) => <span key={index} style={{ '--order': index }}>{letter}</span>)}
        </span>{' '}
        <em aria-hidden="true"><span className="name-last">{last}</span></em>
        <svg className="type-flourish" viewBox="0 0 152 18" fill="none" aria-hidden="true">
          <path d="M3 14 Q62 -1 148 6 Q95 5 45 15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
        </svg>
      </h1>
      <p className="hero-copy">
        <Words text={before} from={0} />
        <span className="word" style={{ '--order': linkOrder }}><a href="#work">{content.introLink}</a></span>{' '}
        <Words text={after} from={linkOrder + 1} />
      </p>
      <IntroLinks />
    </section>
  );
}
