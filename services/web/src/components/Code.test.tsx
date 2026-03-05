import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { InlineCode, CodeBlock } from './Code';

describe('InlineCode', () => {
  it('renders children', () => {
    render(<InlineCode>const x = 1</InlineCode>);
    expect(screen.getByText('const x = 1')).toBeInTheDocument();
  });

  it('renders as code element', () => {
    const { container } = render(<InlineCode>code</InlineCode>);
    expect(container.querySelector('code')).toBeInTheDocument();
  });

  it('has monospace font', () => {
    const { container } = render(<InlineCode>code</InlineCode>);
    expect(container.firstChild).toHaveClass('font-mono');
  });

  it('applies custom className', () => {
    const { container } = render(<InlineCode className="custom-class">code</InlineCode>);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('CodeBlock', () => {
  it('renders code content', () => {
    render(<CodeBlock>console.log(&quot;hello&quot;)</CodeBlock>);
    expect(screen.getByText('console.log("hello")')).toBeInTheDocument();
  });

  it('renders as pre element', () => {
    const { container } = render(<CodeBlock>code</CodeBlock>);
    expect(container.querySelector('pre')).toBeInTheDocument();
  });

  it('renders language label when provided', () => {
    render(<CodeBlock language="javascript">code</CodeBlock>);
    expect(screen.getByText('javascript')).toBeInTheDocument();
  });

  it('shows line numbers when enabled', () => {
    render(<CodeBlock showLineNumbers>{'line1\nline2\nline3'}</CodeBlock>);

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('renders copy button by default', () => {
    render(<CodeBlock>code</CodeBlock>);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('hides copy button when showCopy is false', () => {
    render(<CodeBlock showCopy={false}>code</CodeBlock>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<CodeBlock className="custom-class">code</CodeBlock>);
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('has monospace font', () => {
    const { container } = render(<CodeBlock>code</CodeBlock>);
    expect(container.querySelector('code')).toHaveClass('font-mono');
  });
});
