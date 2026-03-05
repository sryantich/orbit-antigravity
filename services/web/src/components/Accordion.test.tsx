import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from './Accordion';

describe('Accordion', () => {
  const renderAccordion = (props = {}) => {
    return render(
      <Accordion {...props}>
        <AccordionItem id="item1">
          <AccordionTrigger id="item1">Section 1</AccordionTrigger>
          <AccordionContent id="item1">Content 1</AccordionContent>
        </AccordionItem>
        <AccordionItem id="item2">
          <AccordionTrigger id="item2">Section 2</AccordionTrigger>
          <AccordionContent id="item2">Content 2</AccordionContent>
        </AccordionItem>
        <AccordionItem id="item3">
          <AccordionTrigger id="item3">Section 3</AccordionTrigger>
          <AccordionContent id="item3">Content 3</AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  };

  it('renders all triggers', () => {
    renderAccordion();

    expect(screen.getByText('Section 1')).toBeInTheDocument();
    expect(screen.getByText('Section 2')).toBeInTheDocument();
    expect(screen.getByText('Section 3')).toBeInTheDocument();
  });

  it('hides content by default', () => {
    renderAccordion();

    expect(screen.queryByText('Content 1')).not.toBeInTheDocument();
    expect(screen.queryByText('Content 2')).not.toBeInTheDocument();
    expect(screen.queryByText('Content 3')).not.toBeInTheDocument();
  });

  it('shows content when trigger clicked', () => {
    renderAccordion();

    fireEvent.click(screen.getByText('Section 1'));

    expect(screen.getByText('Content 1')).toBeInTheDocument();
  });

  it('hides content when trigger clicked again', () => {
    renderAccordion();

    fireEvent.click(screen.getByText('Section 1'));
    expect(screen.getByText('Content 1')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Section 1'));
    expect(screen.queryByText('Content 1')).not.toBeInTheDocument();
  });

  it('closes other items in single mode', () => {
    renderAccordion();

    fireEvent.click(screen.getByText('Section 1'));
    expect(screen.getByText('Content 1')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Section 2'));
    expect(screen.queryByText('Content 1')).not.toBeInTheDocument();
    expect(screen.getByText('Content 2')).toBeInTheDocument();
  });

  it('keeps other items open in multiple mode', () => {
    renderAccordion({ allowMultiple: true });

    fireEvent.click(screen.getByText('Section 1'));
    fireEvent.click(screen.getByText('Section 2'));

    expect(screen.getByText('Content 1')).toBeInTheDocument();
    expect(screen.getByText('Content 2')).toBeInTheDocument();
  });

  it('respects defaultOpen prop', () => {
    renderAccordion({ defaultOpen: ['item2'] });

    expect(screen.queryByText('Content 1')).not.toBeInTheDocument();
    expect(screen.getByText('Content 2')).toBeInTheDocument();
    expect(screen.queryByText('Content 3')).not.toBeInTheDocument();
  });

  it('opens multiple items by default when specified', () => {
    renderAccordion({ defaultOpen: ['item1', 'item3'], allowMultiple: true });

    expect(screen.getByText('Content 1')).toBeInTheDocument();
    expect(screen.queryByText('Content 2')).not.toBeInTheDocument();
    expect(screen.getByText('Content 3')).toBeInTheDocument();
  });

  it('sets aria-expanded correctly', () => {
    renderAccordion();

    const trigger1 = screen.getByText('Section 1').closest('button');
    expect(trigger1).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(trigger1!);
    expect(trigger1).toHaveAttribute('aria-expanded', 'true');
  });

  it('sets aria-controls correctly', () => {
    renderAccordion({ defaultOpen: ['item1'] });

    const trigger = screen.getByText('Section 1').closest('button');
    expect(trigger).toHaveAttribute('aria-controls', 'accordion-content-item1');

    const content = screen.getByRole('region');
    expect(content).toHaveAttribute('id', 'accordion-content-item1');
  });

  it('sets aria-labelledby correctly', () => {
    renderAccordion({ defaultOpen: ['item1'] });

    const trigger = screen.getByText('Section 1').closest('button');
    expect(trigger).toHaveAttribute('id', 'accordion-trigger-item1');

    const content = screen.getByRole('region');
    expect(content).toHaveAttribute('aria-labelledby', 'accordion-trigger-item1');
  });

  it('content has region role', () => {
    renderAccordion({ defaultOpen: ['item1'] });

    const content = screen.getByRole('region');
    expect(content).toBeInTheDocument();
  });

  it('applies custom className to accordion', () => {
    render(
      <Accordion className="custom-accordion">
        <AccordionItem id="item1">
          <AccordionTrigger id="item1">Test</AccordionTrigger>
          <AccordionContent id="item1">Content</AccordionContent>
        </AccordionItem>
      </Accordion>
    );

    const accordion = screen.getByText('Test').closest('.custom-accordion');
    expect(accordion).toBeInTheDocument();
  });

  it('throws error when used outside Accordion context', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      render(<AccordionTrigger id="test">Trigger</AccordionTrigger>);
    }).toThrow('Accordion components must be used within an Accordion');

    consoleError.mockRestore();
  });
});
