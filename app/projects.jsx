import content from '../content';
import { Icon } from './icons';

const compactCount = new Intl.NumberFormat('en', { notation: 'compact' });

function Stats({ repo, position }) {
  if (!repo) return null;
  return (
    <span className="repo-stats" data-repo={repo.slug} data-stats-placement={position}>
      {['star', 'fork'].map(noun => {
        const key = noun + 's';
        return <span key={key} className="repo-stat" data-repo-count={key}>
          <Icon name={noun} />
          <span className="repo-count">{compactCount.format(repo[key])}</span>
          <span className="repo-noun"> {repo[key] === 1 ? noun : key}</span>
        </span>;
      })}
    </span>
  );
}

function LinkTile({ link, repo }) {
  const { hostname, pathname } = new URL(link.url);
  const github = hostname === 'github.com';
  const [owner, name] = pathname.slice(1).split('/');
  const showStats = github && repo?.slug === owner + '/' + name;
  return (
    <a className="link-tile" href={link.url} target="_blank" rel="noopener noreferrer">
      <span className="link-tile-mark"><Icon name={github ? 'githubMark' : link.logo} /></span>
      <span className="link-tile-copy">
        <span className="link-tile-owner">{github ? owner : 'Live site'}</span>
        <strong className="link-tile-name">{github ? name : hostname}</strong>
        <span className="link-tile-meta" hidden={!link.language && !showStats}>
          {link.language && <span className="link-tile-language" data-language={link.language}>{link.language}</span>}
          {showStats && <Stats repo={repo} position="tile" />}
        </span>
      </span>
      <span className="link-tile-action">
        <span className="link-tile-label">{link.label}</span>
        <span className="link-tile-arrow"><Icon name="arrow" /><Icon name="arrow" /></span>
      </span>
    </a>
  );
}

function Letter({ letter }) {
  const { title, paragraphs, link, signature } = letter;
  return (
    <div className="project-letter">
      <h4 className="letter-title">{title}</h4>
      <div className="letter-body">
        {paragraphs.map(text => {
          const [before, after] = text.split(link.text);
          return <p key={text}>{before}{after !== undefined && <a href={link.url}>{link.text}</a>}{after}</p>;
        })}
      </div>
      <div className="letter-end">
        <span className="letter-signature">{signature}</span>
        <img src="/assets/stickers/voxel-cat/sit.webp" width="263" height="288" alt="" loading="lazy" decoding="async" draggable="false" />
      </div>
    </div>
  );
}

function CaseStudy({ project }) {
  return <>
    <section className="diagram">
      <h4 className="project-diagram-title">{project.diagram.title}</h4>
      <ol className="project-steps">
        {project.diagram.steps.map(([label, detail], index) => (
          <li key={label} style={{ '--order': index }}><strong>{label}</strong><span>{detail}</span></li>
        ))}
      </ol>
    </section>
    <div className="case-study">
      <section><h4>The question</h4><p className="project-problem">{project.problem}</p></section>
      <section><h4>What I tried</h4><p className="project-approach">{project.approach}</p></section>
      <section><h4>The trade-off</h4><p className="project-decision">{project.decision}</p></section>
    </div>
  </>;
}

function Entry({ id, label, heading, children, featured, upstream }) {
  const rowClass = upstream ? 'oss-row' : featured ? 'project-featured' : '';
  const action = id + '-action';
  return (
    <li>
      <h3 className="project-heading">
        <button type="button" className={'project-row ' + rowClass} aria-labelledby={featured ? label + ' ' + action : label}
          aria-describedby={id + '-preview'} aria-controls={id} aria-expanded="false">
          {heading}
          {featured ? (
            <span className="project-action" id={action}>
              <span className="project-open" aria-hidden="true" />
              <span className="project-read">Read the case study</span>
              <span className="project-close">Close the case study</span>
            </span>
          ) : <span className="project-open" aria-hidden="true" />}
        </button>
      </h3>
      <div className="project-details" role="region" id={id} aria-labelledby={label} inert>
        <div className={upstream ? 'project-details-content oss-details' : 'project-details-content'}>{children}</div>
      </div>
    </li>
  );
}

export function Projects({ placement }) {
  return content.projects.map(project => {
    const { id, featured, repo, letter, links, benchmark } = project;
    const label = 'project-name-' + id;
    const panel = 'project-details-' + id;
    const stats = position => position === placement && <Stats repo={repo} position={position} />;
    const heading = <>
      <span className="project-art">
        <span className={featured ? 'project-image art-surface' : 'project-image'}>
          <span className="sticker-art project-sticker" data-art={project.sticker} aria-hidden="true" />
        </span>
        {stats('art')}
      </span>
      <span className="project-text">
        <span className="project-type">{project.type}{stats('eyebrow')}</span>
        <span className="project-name" id={label}>{project.name}</span>
        <span className="project-description" id={panel + '-preview'}>
          {project.description}
          {benchmark && (
            <span className="project-results">
              <span>Local benchmark</span>
              {benchmark.results.map(result => <strong key={result}>{result}</strong>)}
            </span>
          )}
        </span>
      </span>
    </>;
    return (
      <Entry key={id} id={panel} label={label} featured={featured} heading={heading}>
        {letter ? <Letter letter={letter} /> : <>
          <p className="project-status">{project.status}{stats('status')}</p>
          <p className="project-summary">{project.summary}</p>
        </>}
        <div className="project-links" hidden={!links.length}>
          {links.map(link => <LinkTile key={link.url} link={link} repo={placement === 'tile' ? repo : undefined} />)}
        </div>
        {!letter && <CaseStudy project={project} />}
        {benchmark && <section className="project-evidence"><h4>How I benchmarked it</h4><p>{benchmark.method}</p></section>}
        <section className="case-stack">
          <h4>Technology</h4>
          <ul className="tags" role="list">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        </section>
      </Entry>
    );
  });
}

export function OpenSource() {
  return content.openSource.map((project, index) => {
    const label = 'oss-name-' + index;
    const counts = ['merged', 'open'].flatMap(state => {
      const count = project.pulls.filter(pull => pull.state === state).length;
      return count ? [count + ' ' + state] : [];
    });
    const heading = <>
      <span className="oss-text">
        <span className="project-name oss-name" id={label}>{project.repoTitle}</span>
        <span className="project-description" id={'oss-details-' + index + '-preview'}>{project.preview}</span>
      </span>
      <span className="oss-counts">{counts.join(' · ')}</span>
    </>;
    return (
      <Entry key={project.url} id={'oss-details-' + index} label={label} heading={heading} upstream>
        <p className="oss-about">
          {project.about}. <a className="oss-repo-link" href={project.url} target="_blank" rel="noopener noreferrer">View on GitHub</a>
          <Stats repo={project.repo} position="upstream" />
        </p>
        <ul className="oss-pulls" role="list">
          {project.pulls.map((pull, order) => (
            <li key={pull.repo + pull.number} style={{ '--order': order }}>
              <a className="oss-pull" href={`https://github.com/${pull.repo}/pull/${pull.number}`} target="_blank" rel="noopener noreferrer">
                <span className="oss-state" data-state={pull.state}>{pull.state === 'merged' ? 'Merged' : 'Open'}</span>
                <span className="oss-title">{pull.title}</span>
                <span className="oss-ref">{pull.repo.split('/')[1]} #{pull.number}</span>
              </a>
            </li>
          ))}
        </ul>
      </Entry>
    );
  });
}
