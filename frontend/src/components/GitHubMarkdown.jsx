import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import 'highlight.js/styles/github.css';

const GitHubMarkdown = ({ children, className = '' }) => {
  const components = {
    // Headings with GitHub styling
    h1: ({ children }) => (
      <h1 className="text-3xl font-bold text-gray-900 mb-6 pb-2 border-b border-gray-200">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-2xl font-semibold text-gray-900 mb-4 mt-8 pb-2 border-b border-gray-200">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-xl font-medium text-gray-900 mb-3 mt-6">{children}</h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-lg font-medium text-gray-900 mb-2 mt-4">{children}</h4>
    ),
    h5: ({ children }) => (
      <h5 className="text-base font-medium text-gray-900 mb-2 mt-4">{children}</h5>
    ),
    h6: ({ children }) => (
      <h6 className="text-sm font-medium text-gray-700 mb-2 mt-4">{children}</h6>
    ),
    
    // Paragraphs and text
    p: ({ children }) => (
      <p className="text-gray-700 mb-4 leading-relaxed">{children}</p>
    ),
    
    // Links
    a: ({ children, href }) => (
      <a
        href={href}
        className="text-blue-600 hover:text-blue-800 underline transition-colors duration-200"
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    ),
    
    // Lists
    ul: ({ children }) => (
      <ul className="list-disc list-inside text-gray-700 mb-4 ml-4 space-y-1">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal list-inside text-gray-700 mb-4 ml-4 space-y-1">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
    
    // Blockquotes
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-600 mb-4 bg-gray-50 py-2">
        {children}
      </blockquote>
    ),
    
    // Code
    code: ({ inline, children, className, ...props }) => {
      if (inline) {
        return (
          <code
            className="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-sm font-mono border"
            {...props}
          >
            {children}
          </code>
        );
      }
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    },
    
    pre: ({ children }) => (
      <div className="mb-4">
        <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm leading-relaxed">
          {children}
        </pre>
      </div>
    ),
    
    // Tables
    table: ({ children }) => (
      <div className="overflow-x-auto mb-6">
        <table className="min-w-full divide-y divide-gray-300 border border-gray-300 rounded-lg">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-gray-50">{children}</thead>
    ),
    tbody: ({ children }) => (
      <tbody className="bg-white divide-y divide-gray-200">{children}</tbody>
    ),
    tr: ({ children }) => <tr className="hover:bg-gray-50">{children}</tr>,
    th: ({ children }) => (
      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-gray-300 last:border-r-0">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="px-4 py-3 text-sm text-gray-700 border-r border-gray-200 last:border-r-0">
        {children}
      </td>
    ),
    
    // Horizontal rule
    hr: () => <hr className="border-gray-300 my-8 border-t-2" />,
    
    // Text formatting
    strong: ({ children }) => (
      <strong className="font-semibold text-gray-900">{children}</strong>
    ),
    em: ({ children }) => <em className="italic text-gray-700">{children}</em>,
    
    // Images
    img: ({ src, alt, ...props }) => {
      // Handle badges and shields
      if (
        alt?.toLowerCase().includes('badge') ||
        alt?.toLowerCase().includes('shield') ||
        src?.includes('shields.io') ||
        src?.includes('badge')
      ) {
        return (
          <img
            src={src}
            alt={alt}
            className="inline-block my-1 mr-1 max-h-5"
            {...props}
          />
        );
      }
      
      // Regular images
      return (
        <img
          src={src}
          alt={alt}
          className="max-w-full h-auto rounded-lg shadow-sm my-4 mx-auto block"
          {...props}
        />
      );
    },
    
    // Handle center-aligned content
    div: ({ children, align, ...props }) => {
      if (align === 'center') {
        return (
          <div className="text-center my-4" {...props}>
            {children}
          </div>
        );
      }
      return <div {...props}>{children}</div>;
    },
  };

  return (
    <div className={`markdown-preview ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        rehypePlugins={[rehypeHighlight, rehypeRaw]}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
};

export default GitHubMarkdown;