import React from 'react';
import { render, screen } from '@testing-library/react';

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu';

describe('DropdownMenuShortcut', () => {
  it('renders with text content', () => {
    render(<DropdownMenuShortcut>Ctrl+K</DropdownMenuShortcut>);
    expect(screen.getByText('Ctrl+K')).toBeInTheDocument();
  });

  it('renders with custom className', () => {
    render(
      <DropdownMenuShortcut className="custom-shortcut" data-testid="shortcut">
        Ctrl+S
      </DropdownMenuShortcut>,
    );
    const shortcut = screen.getByTestId('shortcut');
    expect(shortcut).toHaveClass('custom-shortcut');
  });
});

describe('Exported components', () => {
  it('exports DropdownMenu', () => {
    expect(DropdownMenu).toBeDefined();
  });

  it('exports DropdownMenuTrigger', () => {
    expect(DropdownMenuTrigger).toBeDefined();
  });

  it('exports DropdownMenuContent', () => {
    expect(DropdownMenuContent).toBeDefined();
  });

  it('exports DropdownMenuItem', () => {
    expect(DropdownMenuItem).toBeDefined();
  });

  it('exports DropdownMenuLabel', () => {
    expect(DropdownMenuLabel).toBeDefined();
  });

  it('exports DropdownMenuSeparator', () => {
    expect(DropdownMenuSeparator).toBeDefined();
  });

  it('exports DropdownMenuShortcut', () => {
    expect(DropdownMenuShortcut).toBeDefined();
  });
});

describe('DropdownMenu smoke test', () => {
  it('renders trigger button', () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button>Open Menu</button>
        </DropdownMenuTrigger>
      </DropdownMenu>,
    );
    expect(screen.getByText('Open Menu')).toBeInTheDocument();
  });
});

describe('Additional exports', () => {
  it('exports DropdownMenuGroup', () => {
    expect(DropdownMenuGroup).toBeDefined();
  });

  it('exports DropdownMenuPortal', () => {
    expect(DropdownMenuPortal).toBeDefined();
  });

  it('exports DropdownMenuSub', () => {
    expect(DropdownMenuSub).toBeDefined();
  });

  it('exports DropdownMenuSubContent', () => {
    expect(DropdownMenuSubContent).toBeDefined();
  });

  it('exports DropdownMenuSubTrigger', () => {
    expect(DropdownMenuSubTrigger).toBeDefined();
  });

  it('exports DropdownMenuRadioGroup', () => {
    expect(DropdownMenuRadioGroup).toBeDefined();
  });

  it('exports DropdownMenuCheckboxItem', () => {
    expect(DropdownMenuCheckboxItem).toBeDefined();
  });

  it('exports DropdownMenuRadioItem', () => {
    expect(DropdownMenuRadioItem).toBeDefined();
  });
});
