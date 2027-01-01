function PostLink({ href, ...props }) {
  const external = /^https?:/.test(href);
  return <a href={href} {...props} {...(external && { target: '_blank', rel: 'noopener noreferrer' })} />;
}

function PostTable(props) {
  return <div className="post-table"><table {...props} /></div>;
}

const components = { a: PostLink, table: PostTable };

export function useMDXComponents() {
  return components;
}
