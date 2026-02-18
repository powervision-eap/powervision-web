import React from 'react';
import { render, screen } from '@testing-library/react';

import {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectField,
} from '@/components/ui/select';

describe('SelectField', () => {
  it('renders label text', () => {
    render(
      <SelectField label="Country">
        <Select>
          <SelectTrigger>
            <span>Select a country</span>
          </SelectTrigger>
        </Select>
      </SelectField>,
    );
    expect(screen.getByText('Country')).toBeInTheDocument();
  });

  it('renders error message', () => {
    render(
      <SelectField label="Country" error="Country is required">
        <Select>
          <SelectTrigger>
            <span>Select a country</span>
          </SelectTrigger>
        </Select>
      </SelectField>,
    );
    expect(screen.getByText('Country is required')).toBeInTheDocument();
  });

  it('renders hint text', () => {
    render(
      <SelectField label="Country" hint="Choose your country of residence">
        <Select>
          <SelectTrigger>
            <span>Select a country</span>
          </SelectTrigger>
        </Select>
      </SelectField>,
    );
    expect(screen.getByText('Choose your country of residence')).toBeInTheDocument();
  });

  it('renders children', () => {
    render(
      <SelectField label="Country">
        <div data-testid="select-child">Child content</div>
      </SelectField>,
    );
    expect(screen.getByTestId('select-child')).toBeInTheDocument();
  });
});

describe('SelectTrigger', () => {
  it('renders with custom className', () => {
    render(
      <Select>
        <SelectTrigger className="custom-class" data-testid="trigger">
          <span>Choose</span>
        </SelectTrigger>
      </Select>,
    );
    const trigger = screen.getByTestId('trigger');
    expect(trigger).toHaveClass('custom-class');
  });
});

describe('Exported components', () => {
  it('exports Select component', () => {
    expect(Select).toBeDefined();
  });

  it('exports SelectTrigger component', () => {
    expect(SelectTrigger).toBeDefined();
  });

  it('exports SelectContent component', () => {
    expect(SelectContent).toBeDefined();
  });

  it('exports SelectItem component', () => {
    expect(SelectItem).toBeDefined();
  });

  it('exports SelectField component', () => {
    expect(SelectField).toBeDefined();
  });

  it('exports SelectGroup component', () => {
    expect(SelectGroup).toBeDefined();
  });

  it('exports SelectValue component', () => {
    expect(SelectValue).toBeDefined();
  });

  it('exports SelectLabel component', () => {
    expect(SelectLabel).toBeDefined();
  });

  it('exports SelectSeparator component', () => {
    expect(SelectSeparator).toBeDefined();
  });
});
