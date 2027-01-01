import { Header } from '../intro';
import BlogEffects from './blog-effects';

export default function BlogLayout({ children }) {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="blog-page">
        <div className="site-frame" id="top">
          <Header hasBlog isHome={false} />
          <main id="main">{children}</main>
          <footer className="site-footer blog-footer">
            <div className="footer-signoff">
              <a className="footer-source" href="/">pushkardesai.com</a>
              <a className="footer-up" href="#top">Back to top</a>
            </div>
          </footer>
        </div>
      </div>
      <BlogEffects />
    </>
  );
}
