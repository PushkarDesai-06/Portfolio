import content from '../content';
import { Icon } from './icons';

const slots = Array.from({ length: 24 }, (_, i) => `rotate(${i * 15} 710 250) rotate(19 710 170)`);
export default function OpalCard() {
  const [first, last] = content.name.split(' ');
  const profiles = [...content.socials].reverse();
  return (
    <div className="opal">
      <div className="opal-tilt">
        <div className="opal-card">
          <div className="opal-metal" aria-hidden="true">
            <svg viewBox="0 0 900 500">
              <defs>
                <g id="opal-slots">
                  {slots.map(transform => (
                    <g key={transform} transform={transform}>
                      <rect x="705" y="116" width="10" height="81" rx="5" />
                    </g>
                  ))}
                </g>
                <mask id="opal-cut" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox" x="0" y="0" width="1" height="1">
                  <rect width="1" height="1" fill="white" />
                  <use href="#opal-slots" transform={`scale(${1 / 900} ${1 / 500})`} fill="black" />
                </mask>
              </defs>
            </svg>
            <div className="opal-sheet" style={{ maskImage: 'url(#opal-cut)' }}>
              <canvas className="opal-foil" width="1260" height="700" />
              <div className="opal-glint" />
              <svg viewBox="0 0 900 500">
                <rect width="900" height="500" rx="24" stroke="#ffffff54" strokeWidth="3" fill="none" />
                <use href="#opal-slots" y="2.5" fill="#ffffff70" />
                <use href="#opal-slots" y="-2" fill="#000000cc" />
              </svg>
            </div>
          </div>
          <div className="opal-front" aria-hidden="true">
            <svg viewBox="0 0 900 500" aria-hidden="true">
              <text x="52" y="68" fontSize="21" fontWeight="650" letterSpacing="3">✳　 SOFTWARE DEVELOPER</text>
              <text x="43" y="227" className="opal-first" textLength="446" lengthAdjust="spacingAndGlyphs">{first}</text>
              <text x="50" y="354" className="opal-last" textLength="325" lengthAdjust="spacingAndGlyphs">{last}</text>
              <text x="54" y="449" fontSize="24">Backend　·　Linux　·　Design</text>
              <text x="834" y="447" fontSize="19" letterSpacing="2" textAnchor="end">BLR, IN</text>
            </svg>
          </div>
          <button type="button" className="opal-toggle" id="flip-card" aria-label="Flip for contact details" aria-expanded="false" aria-controls="opal-contact" hidden />
          <div className="opal-back" id="opal-contact" inert>
            <a href={`mailto:${content.email}`}><Icon name="email" />Email<span aria-hidden="true">↗</span></a>
            {profiles.map(({ label, handle, url, icon }) => (
              <a href={url} key={url} aria-label={`${label}: ${handle}`} target="_blank" rel="noopener noreferrer">
                <Icon name={icon === 'github' ? 'githubMark' : icon} />{handle}<span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
      </div>
      <label className="opal-hint" htmlFor="flip-card">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18 6c3 1.3 5 3.4 5 6 0 4.3-5 7-11 7S1 16.3 1 12s5-7 11-7h2m-3-3 3 3-3 3" />
          <path d="M8 10v4m4-3v4m4-5v4" />
        </svg>
        <span>Flip for contact details</span>
        <span>Show card front</span>
      </label>
    </div>
  );
}
