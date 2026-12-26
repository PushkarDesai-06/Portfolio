import content from '../content';
import { Icon } from './icons';

export function StickerText({ text, placements = [] }) {
  const parts = [];
  let cursor = 0;
  for (const [phrase, sticker] of placements) {
    const start = text.indexOf(phrase, cursor);
    if (start < 0) continue;
    const end = start + phrase.length;
    const lastWord = Math.max(cursor, text.lastIndexOf(' ', end - 1) + 1);
    parts.push(text.slice(cursor, lastWord));
    cursor = end + (text.slice(end).match(/^[,.;:!?]+/)?.[0].length || 0);
    parts.push(
      <span className="inline-sticker-tail" key={start}>
        {text.slice(lastWord, cursor)}
        <span className="inline-sticker-slot">
          <span className="sticker-art inline-sticker" data-art={sticker} aria-hidden="true" />
        </span>
      </span>
    );
  }
  return [...parts, text.slice(cursor)];
}

export function Contacts() {
  const email = { label: 'Email', handle: content.email, url: 'mailto:' + content.email, icon: 'email' };
  return [email, ...content.socials].map(contact => (
    <a key={contact.url} className="contact-card" href={contact.url}
       target={contact === email ? undefined : '_blank'} rel="noopener noreferrer">
      <span className="contact-icon" aria-hidden="true"><Icon name={contact.icon} /></span>
      <span className="contact-card-copy">
        <span className="contact-card-label">{contact.label}</span>
        <span className="contact-handle">{contact.handle}</span>
      </span>
    </a>
  ));
}

export function Profile() {
  const { experience, education } = content;
  return <>
    <div className="education-list">
      <h3 className="profile-heading">Education</h3>
      {education.map(item => (
        <article key={item.name} className="education-item">
          <div><h4>{item.name}</h4><span className="education-score">{item.result}</span></div>
          <p>{item.detail}</p>
          <span className="micro-label">{item.dates}</span>
        </article>
      ))}
    </div>
    <article className="experience-item">
      <h3 className="profile-heading">Teaching</h3>
      <h4>{experience.title}</h4>
      <span className="experience-org">{experience.organization}</span>
      <p>{experience.description}</p>
      <span className="micro-label">{experience.dates}</span>
    </article>
  </>;
}

export function Stack() {
  return content.stack.map(group => (
    <div key={group.label} className="stack-row">
      <span className="micro-label">{group.label}</span>
      <div>{group.items.map(item => <span key={item}>{item}</span>)}</div>
    </div>
  ));
}

export function Highlights() {
  return content.highlights.map(item => (
    <div key={item.title} className="highlight"><h4>{item.title}</h4><p>{item.description}</p></div>
  ));
}
