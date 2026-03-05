import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { InstanceCard } from './InstanceCard';
import { InstanceStatus, type Instance } from '@orbit/shared';

const mockInstance: Instance = {
  id: 'inst-1',
  name: 'dev-environment',
  status: InstanceStatus.RUNNING,
  region: 'us-central1',
  userId: 'user-1',
  containerId: 'container-123',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('InstanceCard', () => {
  it('renders instance name', () => {
    render(<InstanceCard instance={mockInstance} />);
    expect(screen.getByText('dev-environment')).toBeInTheDocument();
  });

  it('renders instance region', () => {
    render(<InstanceCard instance={mockInstance} />);
    expect(screen.getByText(/us-central1/)).toBeInTheDocument();
  });

  it('shows Active status for RUNNING instance', () => {
    render(<InstanceCard instance={mockInstance} />);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('shows Stopped status for STOPPED instance', () => {
    const stoppedInstance = { ...mockInstance, status: InstanceStatus.STOPPED };
    render(<InstanceCard instance={stoppedInstance} />);
    expect(screen.getByText('Stopped')).toBeInTheDocument();
  });

  it('shows Provisioning status for PROVISIONING instance', () => {
    const provisioningInstance = { ...mockInstance, status: InstanceStatus.PROVISIONING };
    render(<InstanceCard instance={provisioningInstance} />);
    expect(screen.getByText('Provisioning')).toBeInTheDocument();
  });

  it('shows Error status for ERROR instance', () => {
    const errorInstance = { ...mockInstance, status: InstanceStatus.ERROR };
    render(<InstanceCard instance={errorInstance} />);
    expect(screen.getByText('Error')).toBeInTheDocument();
  });

  it('shows MCP Active badge for running instances', () => {
    render(<InstanceCard instance={mockInstance} />);
    expect(screen.getByText('MCP Active')).toBeInTheDocument();
  });

  it('does not show MCP Active badge for stopped instances', () => {
    const stoppedInstance = { ...mockInstance, status: InstanceStatus.STOPPED };
    render(<InstanceCard instance={stoppedInstance} />);
    expect(screen.queryByText('MCP Active')).not.toBeInTheDocument();
  });

  it('shows container image tag', () => {
    render(<InstanceCard instance={mockInstance} />);
    expect(screen.getByText('ag-remote:latest')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(<InstanceCard instance={mockInstance} onClick={onClick} />);

    const card = screen.getByRole('button');
    fireEvent.click(card);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders as a button element', () => {
    render(<InstanceCard instance={mockInstance} />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('displays Google Cloud Run provider', () => {
    render(<InstanceCard instance={mockInstance} />);
    expect(screen.getByText(/Google Cloud Run/)).toBeInTheDocument();
  });
});
