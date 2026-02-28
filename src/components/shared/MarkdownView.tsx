import { useMemo } from 'react';
import { markdownToHtml } from '../../utils/markdown';

interface Props {
  markdown: string;
  className?: string;
}

export default function MarkdownView({ markdown, className = '' }: Props) {
  const html = useMemo(() => markdownToHtml(markdown), [markdown]);

  return (
    <div
      className={`max-w-none text-sm text-gray-700
        [&_h1]:text-lg [&_h1]:font-semibold [&_h1]:text-gray-900 [&_h1]:mt-4 [&_h1]:mb-2
        [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-gray-900 [&_h2]:mt-3 [&_h2]:mb-1.5
        [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-gray-900 [&_h3]:mt-2 [&_h3]:mb-1
        [&_h4]:text-sm [&_h4]:font-medium [&_h4]:text-gray-800 [&_h4]:mt-2 [&_h4]:mb-1
        [&_p]:my-1.5
        [&_strong]:text-gray-900 [&_strong]:font-semibold
        [&_code]:text-xs [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded
        [&_hr]:my-3 [&_hr]:border-gray-200
        [&_table]:w-full [&_table]:text-sm [&_table]:my-2
        [&_th]:text-left [&_th]:py-1 [&_th]:px-2 [&_th]:font-medium [&_th]:text-gray-900
        [&_td]:py-1 [&_td]:px-2 [&_td]:border-t [&_td]:border-gray-100
        [&_ul.checklist]:list-none [&_ul.checklist]:pl-0 [&_ul.checklist_li]:pl-0
        [&_ul:not(.checklist)]:list-disc [&_ul:not(.checklist)]:pl-5 [&_ul:not(.checklist)]:my-1.5
        [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1.5
        [&_li]:my-0.5
        ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
