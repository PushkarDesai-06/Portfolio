import { formatDate } from '../../server/posts';

export default function PostList({ posts }) {
  return (
    <ul className="project-list post-list" role="list">
      {posts.map(({ slug, title, description, date, draft }) => (
        <li key={slug}>
          <a className="post-row" href={'/blog/' + slug}>
            <span className="post-text">
              <span className="post-name">{title}</span>
              <span className="post-summary">{description}</span>
            </span>
            <span className="post-date">{draft && <span className="post-draft">Draft</span>}<time dateTime={date}>{formatDate(date)}</time></span>
          </a>
        </li>
      ))}
    </ul>
  );
}
