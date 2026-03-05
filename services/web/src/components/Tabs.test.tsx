import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Tabs, TabList, Tab, TabPanel } from './Tabs';

describe('Tabs', () => {
  const renderTabs = (props = {}) =>
    render(
      <Tabs defaultTab="tab1" {...props}>
        <TabList>
          <Tab id="tab1">Tab 1</Tab>
          <Tab id="tab2">Tab 2</Tab>
          <Tab id="tab3" disabled>
            Tab 3
          </Tab>
        </TabList>
        <TabPanel id="tab1">Content 1</TabPanel>
        <TabPanel id="tab2">Content 2</TabPanel>
        <TabPanel id="tab3">Content 3</TabPanel>
      </Tabs>
    );

  it('renders all tabs', () => {
    renderTabs();
    expect(screen.getByText('Tab 1')).toBeInTheDocument();
    expect(screen.getByText('Tab 2')).toBeInTheDocument();
    expect(screen.getByText('Tab 3')).toBeInTheDocument();
  });

  it('shows default tab content', () => {
    renderTabs();
    expect(screen.getByText('Content 1')).toBeInTheDocument();
    expect(screen.queryByText('Content 2')).not.toBeInTheDocument();
  });

  it('switches tabs on click', () => {
    renderTabs();

    fireEvent.click(screen.getByText('Tab 2'));

    expect(screen.queryByText('Content 1')).not.toBeInTheDocument();
    expect(screen.getByText('Content 2')).toBeInTheDocument();
  });

  it('calls onChange when tab changes', () => {
    const onChange = vi.fn();
    renderTabs({ onChange });

    fireEvent.click(screen.getByText('Tab 2'));

    expect(onChange).toHaveBeenCalledWith('tab2');
  });

  it('does not switch to disabled tab', () => {
    renderTabs();

    fireEvent.click(screen.getByText('Tab 3'));

    expect(screen.getByText('Content 1')).toBeInTheDocument();
    expect(screen.queryByText('Content 3')).not.toBeInTheDocument();
  });

  it('has correct aria attributes', () => {
    renderTabs();

    const tab1 = screen.getByRole('tab', { name: 'Tab 1' });
    expect(tab1).toHaveAttribute('aria-selected', 'true');
    expect(tab1).toHaveAttribute('aria-controls', 'tabpanel-tab1');

    const tab2 = screen.getByRole('tab', { name: 'Tab 2' });
    expect(tab2).toHaveAttribute('aria-selected', 'false');
  });

  it('renders tabpanel with correct attributes', () => {
    renderTabs();

    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', 'tabpanel-tab1');
    expect(panel).toHaveAttribute('aria-labelledby', 'tab-tab1');
  });
});

describe('Tab', () => {
  it('renders with icon', () => {
    render(
      <Tabs defaultTab="tab1">
        <TabList>
          <Tab id="tab1" icon={<span data-testid="icon">🔥</span>}>
            With Icon
          </Tab>
        </TabList>
        <TabPanel id="tab1">Content</TabPanel>
      </Tabs>
    );

    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('applies disabled state', () => {
    render(
      <Tabs defaultTab="tab1">
        <TabList>
          <Tab id="tab1">Tab 1</Tab>
          <Tab id="tab2" disabled>
            Disabled
          </Tab>
        </TabList>
        <TabPanel id="tab1">Content</TabPanel>
      </Tabs>
    );

    const disabledTab = screen.getByRole('tab', { name: 'Disabled' });
    expect(disabledTab).toBeDisabled();
  });
});
