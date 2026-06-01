import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathContentProps {
  content: string;
  className?: string;
}

/**
 * Renders mixed Markdown + LaTeX math content.
 * Handles: $$block math$$, $inline math$, **bold**, ### headings, * bullet lists.
 */
export const MathContent: React.FC<MathContentProps> = ({ content, className = '' }) => {
  const renderMath = (tex: string, displayMode: boolean): string => {
    try {
      return katex.renderToString(tex, {
        displayMode,
        throwOnError: false,
        trust: false,
        output: 'html',
      });
    } catch {
      return `<span class="text-red-400">[Math Error: ${tex}]</span>`;
    }
  };

  const processContent = (raw: string): string => {
    // 1. Protect code blocks from processing
    const codeBlocks: string[] = [];
    let processed = raw.replace(/```[\s\S]*?```/g, (match) => {
      const idx = codeBlocks.push(match) - 1;
      return `%%CODE_BLOCK_${idx}%%`;
    });

    // 2. Render display math: $$...$$
    processed = processed.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => {
      return `<div class="my-3 overflow-x-auto text-center">${renderMath(tex.trim(), true)}</div>`;
    });

    // 3. Render inline math: $...$
    processed = processed.replace(/\$([^\n$]+?)\$/g, (_, tex) => {
      return renderMath(tex.trim(), false);
    });

    // 4. Render markdown-like formatting
    // ### headings
    processed = processed.replace(/^### (.+)$/gm, '<h3 class="text-sm font-bold text-brandAccent mt-3 mb-1.5">$1</h3>');
    processed = processed.replace(/^## (.+)$/gm, '<h2 class="text-sm font-bold text-gray-100 mt-4 mb-2">$1</h2>');
    
    // **bold**
    processed = processed.replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-gray-100">$1</strong>');
    
    // * bullet points
    processed = processed.replace(/^\* (.+)$/gm, '<li class="ml-4 list-disc text-gray-300">$1</li>');
    processed = processed.replace(/(<li.*<\/li>\n?)+/g, '<ul class="flex flex-col gap-0.5 my-1.5">$&</ul>');

    // Line breaks
    processed = processed.replace(/\n/g, '<br/>');

    // 5. Restore code blocks
    codeBlocks.forEach((block, idx) => {
      const code = block.replace(/```(\w*)\n?([\s\S]*?)```/, '<pre class="bg-darkBg border border-borderDark rounded-xl px-4 py-3 font-mono text-xs text-gray-300 overflow-x-auto my-2"><code>$2</code></pre>');
      processed = processed.replace(`%%CODE_BLOCK_${idx}%%`, code);
    });

    return processed;
  };

  return (
    <div
      className={`math-content leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: processContent(content) }}
    />
  );
};
