import { clsx } from 'clsx';
import type { Artifact, DiffContent, PlanContent } from '@orbit/shared';

interface ArtifactViewerProps {
  artifact: Artifact;
}

export function ArtifactViewer({ artifact }: ArtifactViewerProps) {
  switch (artifact.type) {
    case 'PLAN':
      return <PlanViewer content={artifact.content as PlanContent} />;
    case 'DIFF':
      return <DiffViewer content={artifact.content as DiffContent} />;
    default:
      return (
        <div className="p-4 font-mono text-xs text-ag-text bg-[#1e1e1e] rounded border border-ag-border overflow-auto">
          <pre>{JSON.stringify(artifact.content, null, 2)}</pre>
        </div>
      );
  }
}

function PlanViewer({ content }: { content: PlanContent }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white">{content.title}</h3>

      <div className="space-y-2">
        {content.steps.map((step, index) => (
          <div
            key={step.id}
            className={clsx(
              'flex items-start gap-3 p-3 rounded-lg border',
              step.status === 'completed'
                ? 'bg-ag-success/5 border-ag-success/20'
                : step.status === 'in_progress'
                  ? 'bg-ag-warning/5 border-ag-warning/20'
                  : 'bg-ag-surface border-ag-border'
            )}
          >
            <span
              className={clsx(
                'w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono flex-shrink-0',
                step.status === 'completed'
                  ? 'bg-ag-success text-gray-900'
                  : step.status === 'in_progress'
                    ? 'bg-ag-warning text-gray-900'
                    : 'bg-ag-border text-ag-text'
              )}
            >
              {step.status === 'completed' ? '✓' : index + 1}
            </span>
            <p className="text-sm text-ag-text">{step.description}</p>
          </div>
        ))}
      </div>

      {content.filesAffected.length > 0 && (
        <div className="mt-4">
          <h4 className="text-xs font-semibold text-ag-textMuted uppercase tracking-wider mb-2">
            Files Affected
          </h4>
          <div className="flex flex-wrap gap-2">
            {content.filesAffected.map((file) => (
              <span
                key={file}
                className="text-xs font-mono bg-[#1e1e1e] border border-ag-border px-2 py-1 rounded text-ag-accent"
              >
                {file}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DiffViewer({ content }: { content: DiffContent }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg
            className="w-4 h-4 text-ag-textMuted"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <span className="text-sm font-mono text-white">{content.filePath}</span>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="text-ag-success">+{content.additions}</span>
          <span className="text-ag-error">-{content.deletions}</span>
        </div>
      </div>

      <div className="bg-[#1e1e1e] border border-ag-border rounded-lg overflow-hidden">
        {content.hunks.map((hunk, hunkIndex) => (
          <div key={hunkIndex}>
            <div className="bg-ag-surface px-4 py-2 text-xs font-mono text-ag-textMuted border-b border-ag-border">
              {hunk.header}
            </div>
            <div className="font-mono text-xs leading-relaxed">
              {hunk.lines.map((line, lineIndex) => (
                <div
                  key={lineIndex}
                  className={clsx(
                    'px-4 py-0.5',
                    line.type === 'addition' && 'bg-ag-success/10 text-ag-success',
                    line.type === 'deletion' && 'bg-ag-error/10 text-ag-error',
                    line.type === 'context' && 'text-gray-400'
                  )}
                >
                  <span className="inline-block w-8 text-ag-textMuted select-none">
                    {line.lineNumber}
                  </span>
                  <span className="inline-block w-4 select-none">
                    {line.type === 'addition' ? '+' : line.type === 'deletion' ? '-' : ' '}
                  </span>
                  {line.content}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
