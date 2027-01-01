import { notFound } from 'next/navigation';
import { formatDate } from '../../../server/posts';
import { pageMetadata } from '../../page-metadata';
import { loadBody, visiblePosts } from '../posts';

export const dynamicParams = false;
export const generateStaticParams = () => visiblePosts().map(({ slug }) => ({ slug }));

async function findPost(params) {
  const { slug } = await params;
  return visiblePosts().find(post => post.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }) {
  const { slug, title, description, date, draft } = await findPost(params);
  return pageMetadata({
    title: title + ' / Pushkar Desai',
    shareTitle: title,
    description,
    path: '/blog/' + slug,
    article: { publishedTime: date, authors: ['Pushkar Desai'] },
    robots: draft ? 'noindex' : undefined
  });
}

export default async function Post({ params }) {
  const { slug, title, description, date, draft } = await findPost(params);
  const Body = await loadBody(slug);
  return (
    <article className="post">
      <header className="post-header">
        <p className="post-date">{draft && <span className="post-draft">Draft</span>}<time dateTime={date}>{formatDate(date)}</time></p>
        <h1 className="blog-title">{title}</h1>
        <p className="post-description">{description}</p>
      </header>
      <div className="post-body"><Body /></div>
      <a className="work-source" href="/blog">All posts</a>
    </article>
  );
}
