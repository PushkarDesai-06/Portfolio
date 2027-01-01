import { notFound } from 'next/navigation';
import { pageMetadata } from '../page-metadata';
import PostList from './post-list';
import { visiblePosts } from './posts';

export const metadata = pageMetadata({
  title: 'Blog / Pushkar Desai',
  description: 'Blog posts by Pushkar Desai.',
  path: '/blog'
});

export default function Blog() {
  const posts = visiblePosts();
  if (!posts.length) notFound();
  return (
    <section className="blog-index" aria-labelledby="blog-title">
      <h1 className="blog-title" id="blog-title">Blog</h1>
      <PostList posts={posts} />
      <div className="blog-more">
        <p className="blog-thought">Thinking of more<span className="blog-thought-dots" aria-hidden="true"><i /><i /><i /></span></p>
        <img src="/assets/stickers/voxel-cat/sit.webp" width="263" height="288" alt="" decoding="async" draggable="false" />
      </div>
    </section>
  );
}
