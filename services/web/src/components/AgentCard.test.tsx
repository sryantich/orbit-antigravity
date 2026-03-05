import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AgentCard } from './AgentCard';
import { AgentStatus } from '@orbit/shared';

const mockAgent = {
  id: 'agent-1',
  name: 'Test Agent',
  prompt: 'This is a test prompt for the agent that should be truncated if too long',
  status: AgentStatus.RUNNING,
  instanceId: 'instance-1',
  userId: 'user-1',
  createdAt: new Date(),
  updatedAt: new Date(),
  artifacts: [],
};

const renderWithRouter = (component: React.ReactNode) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('AgentCard', () => {
  it('renders agent name', () => {
    renderWithRouter(<AgentCard agent={mockAgent} />);
    expect(screen.getByText('Test Agent')).toBeInTheDocument();
  });

  it('displays running status', () => {
    renderWithRouter(<AgentCard agent={mockAgent} />);
    expect(screen.getByText('RUNNING')).toBeInTheDocument();
  });

  it('displays awaiting approval status', () => {
    const awaitingAgent = { ...mockAgent, status: AgentStatus.AWAITING_APPROVAL };
    renderWithRouter(<AgentCard agent={awaitingAgent} />);
    expect(screen.getByText('AWAITING APPROVAL')).toBeInTheDocument();
  });

  it('truncates long prompts', () => {
    const longPromptAgent = {
      ...mockAgent,
      prompt: 'A'.repeat(150),
    };
    renderWithRouter(<AgentCard agent={longPromptAgent} />);
    // The prompt should end with ... when truncated
    const truncatedText = screen.getByText(
      (content) => content.includes('A'.repeat(50)) && content.endsWith('...')
    );
    expect(truncatedText).toBeInTheDocument();
  });

  it('shows review link for pending artifacts', () => {
    const agentWithArtifact = {
      ...mockAgent,
      status: AgentStatus.AWAITING_APPROVAL,
      artifacts: [{ id: 'artifact-1', status: 'PENDING' }],
    };
    renderWithRouter(<AgentCard agent={agentWithArtifact} />);
    expect(screen.getByText(/Review/)).toBeInTheDocument();
  });
});
