import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import type { Components } from 'react-markdown';

/** Links in AI replies open in a new tab and never pass the page along. */
const MdLink: Components['a'] = ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noreferrer noopener" />;
const COMPONENTS: Components = { a: MdLink };

/** Renders an AI reply as Markdown (headings, lists, tables, code, links). Raw HTML is never rendered. */
export const Markdown: React.FC<{ text: string }> = ({ text }) => (
  <div className="md">
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>{text}</ReactMarkdown>
  </div>
);
