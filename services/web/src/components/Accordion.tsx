import { ReactNode, createContext, useContext, useState } from 'react';

interface AccordionContextValue {
  openItems: Set<string>;
  toggle: (id: string) => void;
  allowMultiple: boolean;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);

function useAccordionContext() {
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error('Accordion components must be used within an Accordion');
  }
  return context;
}

interface AccordionProps {
  children: ReactNode;
  defaultOpen?: string[];
  allowMultiple?: boolean;
  className?: string;
}

export function Accordion({
  children,
  defaultOpen = [],
  allowMultiple = false,
  className = '',
}: AccordionProps) {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set(defaultOpen));

  const toggle = (id: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (!allowMultiple) {
          next.clear();
        }
        next.add(id);
      }
      return next;
    });
  };

  return (
    <AccordionContext.Provider value={{ openItems, toggle, allowMultiple }}>
      <div className={`divide-y divide-ag-border border border-ag-border rounded-lg ${className}`}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

interface AccordionItemProps {
  children: ReactNode;
  id: string;
  className?: string;
}

export function AccordionItem({ children, id, className = '' }: AccordionItemProps) {
  return (
    <div className={className} data-accordion-item={id}>
      {children}
    </div>
  );
}

interface AccordionTriggerProps {
  children: ReactNode;
  id: string;
  className?: string;
}

export function AccordionTrigger({ children, id, className = '' }: AccordionTriggerProps) {
  const { openItems, toggle } = useAccordionContext();
  const isOpen = openItems.has(id);

  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      aria-expanded={isOpen}
      aria-controls={`accordion-content-${id}`}
      id={`accordion-trigger-${id}`}
      className={`
        w-full flex items-center justify-between px-4 py-3
        text-left text-sm font-medium text-ag-text
        hover:bg-ag-surface transition-colors
        ${className}
      `}
    >
      {children}
      <svg
        className={`h-5 w-5 text-ag-muted transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  );
}

interface AccordionContentProps {
  children: ReactNode;
  id: string;
  className?: string;
}

export function AccordionContent({ children, id, className = '' }: AccordionContentProps) {
  const { openItems } = useAccordionContext();
  const isOpen = openItems.has(id);

  if (!isOpen) return null;

  return (
    <div
      id={`accordion-content-${id}`}
      aria-labelledby={`accordion-trigger-${id}`}
      role="region"
      className={`px-4 pb-4 text-sm text-ag-muted ${className}`}
    >
      {children}
    </div>
  );
}
