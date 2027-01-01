import { listPosts, showsDrafts } from '../../server/posts';

const details = import.meta.glob('../../posts/*.mdx', { eager: true, import: 'metadata' });
const bodies = import.meta.glob('../../posts/*.mdx', { import: 'default' });

const allPosts = listPosts(details, true);
export const publishedPosts = listPosts(details, false);
export const visiblePosts = () => showsDrafts(process.env) ? allPosts : publishedPosts;
export const loadBody = slug => bodies[`../../posts/${slug}.mdx`]();
