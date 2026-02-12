import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryProvider } from '@/components/providers/QueryProvider';

describe('QueryProvider', () => {
  it('renders children correctly', () => {
    render(
      <QueryProvider>
        <div>Child Component</div>
      </QueryProvider>,
    );

    expect(screen.getByText('Child Component')).toBeInTheDocument();
  });

  it('renders multiple children', () => {
    render(
      <QueryProvider>
        <div>First Child</div>
        <div>Second Child</div>
      </QueryProvider>,
    );

    expect(screen.getByText('First Child')).toBeInTheDocument();
    expect(screen.getByText('Second Child')).toBeInTheDocument();
  });

  it('renders nested components', () => {
    function NestedComponent() {
      return <span>Nested Content</span>;
    }

    render(
      <QueryProvider>
        <div>
          <NestedComponent />
        </div>
      </QueryProvider>,
    );

    expect(screen.getByText('Nested Content')).toBeInTheDocument();
  });
});
