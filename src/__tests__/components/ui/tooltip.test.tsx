import React from 'react';
import { render, screen } from '@testing-library/react';

import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  SimpleTooltip,
} from '@/components/ui/tooltip';

describe('SimpleTooltip', () => {
  it('renders children (trigger element)', () => {
    render(
      <TooltipProvider>
        <SimpleTooltip content="Tooltip text">
          <button>Hover me</button>
        </SimpleTooltip>
      </TooltipProvider>,
    );
    expect(screen.getByText('Hover me')).toBeInTheDocument();
  });

  it('renders with side prop', () => {
    render(
      <TooltipProvider>
        <SimpleTooltip content="Top tooltip" side="top">
          <button>Top</button>
        </SimpleTooltip>
      </TooltipProvider>,
    );
    expect(screen.getByText('Top')).toBeInTheDocument();
  });

  it('renders with delayDuration prop', () => {
    render(
      <TooltipProvider>
        <SimpleTooltip content="Delayed" delayDuration={500}>
          <button>Delayed trigger</button>
        </SimpleTooltip>
      </TooltipProvider>,
    );
    expect(screen.getByText('Delayed trigger')).toBeInTheDocument();
  });
});

describe('Exported components', () => {
  it('exports TooltipProvider', () => {
    expect(TooltipProvider).toBeDefined();
  });

  it('exports Tooltip', () => {
    expect(Tooltip).toBeDefined();
  });

  it('exports TooltipTrigger', () => {
    expect(TooltipTrigger).toBeDefined();
  });

  it('exports TooltipContent', () => {
    expect(TooltipContent).toBeDefined();
  });

  it('exports SimpleTooltip', () => {
    expect(SimpleTooltip).toBeDefined();
  });
});

describe('TooltipProvider', () => {
  it('renders children', () => {
    render(
      <TooltipProvider>
        <div data-testid="provider-child">Child</div>
      </TooltipProvider>,
    );
    expect(screen.getByTestId('provider-child')).toBeInTheDocument();
  });
});
