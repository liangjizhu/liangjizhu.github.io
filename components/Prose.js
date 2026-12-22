import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

const components = {
  // Wide tables scroll inside their own box on small screens.
  table: ({ node, ...props }) => (
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Table">
      <table {...props} />
    </div>
  ),
  a: ({ node, href = '', children, ...props }) =>
    href.startsWith('/') ? (
      <Link href={href} {...props}>
        {children}
      </Link>
    ) : (
      <a
        href={href}
        target={/^https?:/.test(href) ? '_blank' : undefined}
        rel="noopener noreferrer"
        {...props}
      >
        {children}
      </a>
    ),
};

export default function Prose({ children }) {
  return (
    <div className="prose">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
