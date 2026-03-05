import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ArtifactViewer } from './ArtifactViewer';
import {
  ArtifactType,
  ArtifactStatus,
  type Artifact,
  type PlanContent,
  type DiffContent,
} from '@orbit/shared';

const basePlanArtifact: Artifact = {
  id: 'art-1',
  type: ArtifactType.PLAN,
  status: ArtifactStatus.PENDING,
  agentId: 'agent-1',
  content: {
    title: 'Implementation Plan',
    steps: [
      { id: 'step-1', description: 'Setup project structure', status: 'completed' },
      { id: 'step-2', description: 'Create components', status: 'in_progress' },
      { id: 'step-3', description: 'Add tests', status: 'pending' },
    ],
    filesAffected: ['src/index.ts', 'src/App.tsx'],
  } as PlanContent,
  createdAt: new Date(),
};

const baseDiffArtifact: Artifact = {
  id: 'art-2',
  type: ArtifactType.DIFF,
  status: ArtifactStatus.PENDING,
  agentId: 'agent-1',
  content: {
    filePath: 'src/components/Button.tsx',
    additions: 10,
    deletions: 3,
    hunks: [
      {
        header: '@@ -1,5 +1,12 @@',
        lines: [
          { lineNumber: 1, type: 'context', content: 'import React from "react";' },
          { lineNumber: 2, type: 'deletion', content: 'const Button = () => null;' },
          { lineNumber: 3, type: 'addition', content: 'interface ButtonProps {' },
          { lineNumber: 4, type: 'addition', content: '  children: React.ReactNode;' },
          { lineNumber: 5, type: 'addition', content: '}' },
        ],
      },
    ],
  } as DiffContent,
  createdAt: new Date(),
};

describe('ArtifactViewer', () => {
  describe('PlanViewer', () => {
    it('renders plan title', () => {
      render(<ArtifactViewer artifact={basePlanArtifact} />);
      expect(screen.getByText('Implementation Plan')).toBeInTheDocument();
    });

    it('renders all plan steps', () => {
      render(<ArtifactViewer artifact={basePlanArtifact} />);
      expect(screen.getByText('Setup project structure')).toBeInTheDocument();
      expect(screen.getByText('Create components')).toBeInTheDocument();
      expect(screen.getByText('Add tests')).toBeInTheDocument();
    });

    it('shows checkmark for completed steps', () => {
      render(<ArtifactViewer artifact={basePlanArtifact} />);
      // Completed step shows checkmark
      expect(screen.getByText('✓')).toBeInTheDocument();
    });

    it('shows step number for pending steps', () => {
      render(<ArtifactViewer artifact={basePlanArtifact} />);
      // Step 3 is pending and should show number
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('renders files affected section', () => {
      render(<ArtifactViewer artifact={basePlanArtifact} />);
      expect(screen.getByText('Files Affected')).toBeInTheDocument();
      expect(screen.getByText('src/index.ts')).toBeInTheDocument();
      expect(screen.getByText('src/App.tsx')).toBeInTheDocument();
    });

    it('hides files affected when empty', () => {
      const planWithNoFiles: Artifact = {
        ...basePlanArtifact,
        content: {
          ...(basePlanArtifact.content as PlanContent),
          filesAffected: [],
        },
      };
      render(<ArtifactViewer artifact={planWithNoFiles} />);
      expect(screen.queryByText('Files Affected')).not.toBeInTheDocument();
    });
  });

  describe('DiffViewer', () => {
    it('renders file path', () => {
      render(<ArtifactViewer artifact={baseDiffArtifact} />);
      expect(screen.getByText('src/components/Button.tsx')).toBeInTheDocument();
    });

    it('shows addition count', () => {
      render(<ArtifactViewer artifact={baseDiffArtifact} />);
      expect(screen.getByText('+10')).toBeInTheDocument();
    });

    it('shows deletion count', () => {
      render(<ArtifactViewer artifact={baseDiffArtifact} />);
      expect(screen.getByText('-3')).toBeInTheDocument();
    });

    it('renders hunk header', () => {
      render(<ArtifactViewer artifact={baseDiffArtifact} />);
      expect(screen.getByText('@@ -1,5 +1,12 @@')).toBeInTheDocument();
    });

    it('renders diff lines', () => {
      render(<ArtifactViewer artifact={baseDiffArtifact} />);
      expect(screen.getByText(/import React/)).toBeInTheDocument();
      expect(screen.getByText(/const Button/)).toBeInTheDocument();
      expect(screen.getByText(/interface ButtonProps/)).toBeInTheDocument();
    });
  });

  describe('Unknown type', () => {
    it('renders JSON for unknown artifact types', () => {
      const unknownArtifact: Artifact = {
        id: 'art-3',
        type: ArtifactType.LOG,
        status: ArtifactStatus.PENDING,
        agentId: 'agent-1',
        content: { entries: [{ timestamp: new Date(), level: 'info', message: 'Log message' }] },
        createdAt: new Date(),
      };
      render(<ArtifactViewer artifact={unknownArtifact} />);
      expect(screen.getByText(/Log message/)).toBeInTheDocument();
    });
  });
});
