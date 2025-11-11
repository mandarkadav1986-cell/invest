import React from 'react';
import ReactMarkdown from 'https://esm.sh/react-markdown@9.0.1';
import remarkGfm from 'https://esm.sh/remark-gfm@4.0.0';

interface ReportDisplayProps {
  report: string;
}

const CollapsibleSection: React.FC<{ title: string; content: string; defaultOpen: boolean }> = ({ title, content, defaultOpen }) => {
    return (
        <details open={defaultOpen} className="group border border-gray-700 rounded-lg overflow-hidden">
            <summary className="flex items-center justify-between cursor-pointer p-3 list-none bg-gray-800 hover:bg-gray-700/80 transition-colors">
                <h3 className="font-semibold text-cyan-300 text-lg">{title}</h3>
                <span className="text-gray-400 transition-transform duration-200 ease-in-out group-open:rotate-90">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                </span>
            </summary>
            <div className="p-4 bg-gray-800/50">
                <ReactMarkdown
                    className="prose prose-invert max-w-none prose-p:text-gray-300 prose-li:text-gray-300 prose-strong:text-gray-100 prose-headings:text-cyan-300 prose-table:w-full prose-table:border-collapse prose-th:border prose-th:border-gray-600 prose-th:p-2 prose-th:text-left prose-td:border prose-td:border-gray-600 prose-td:p-2"
                    remarkPlugins={[remarkGfm]}
                >
                    {content}
                </ReactMarkdown>
            </div>
        </details>
    );
};

const ReportDisplay: React.FC<ReportDisplayProps> = ({ report }) => {
  // Split the report into sections based on markdown H2 headings (##)
  const sections = report.trim().split(/(?=^##\s)/m);

  // Check if there are any sections that start with "## "
  const hasSections = sections.some(s => s.startsWith('## '));

  if (!hasSections) {
    // If no H2 headings found, render the whole report as before
    return (
      <div className="w-full pr-2">
         <ReactMarkdown
          className="prose prose-invert max-w-none prose-p:text-gray-300 prose-li:text-gray-300 prose-strong:text-gray-100 prose-headings:text-cyan-300 prose-table:w-full prose-table:border-collapse prose-th:border prose-th:border-gray-600 prose-th:p-2 prose-th:text-left prose-td:border prose-td:border-gray-600 prose-td:p-2"
          remarkPlugins={[remarkGfm]}
        >
          {report}
        </ReactMarkdown>
      </div>
    );
  }

  // Handle any text before the first section
  const firstPart = sections[0].startsWith('## ') ? null : sections.shift();

  return (
    <div className="w-full pr-2">
      {firstPart && firstPart.trim() && (
         <ReactMarkdown
            className="prose prose-invert max-w-none mb-4"
            remarkPlugins={[remarkGfm]}
          >
            {firstPart}
          </ReactMarkdown>
      )}
      <div className="space-y-2">
        {sections.filter(s => s.trim()).map((section, index) => {
          const lines = section.trim().split('\n');
          const title = lines[0].replace(/^##\s*/, '').trim();
          const content = lines.slice(1).join('\n');

          // Determine if a section should be open by default.
          // We'll open the first section, and any sections that look like summaries or conclusions.
          const isSummarySection = /key findings|diagnosis|impressions|recommendations|interpretation|summary|risk assessment|impression/i.test(title);

          return (
            <CollapsibleSection
              key={index}
              title={title}
              content={content}
              defaultOpen={index === 0 || isSummarySection}
            />
          );
        })}
      </div>
    </div>
  );
};

export default ReportDisplay;