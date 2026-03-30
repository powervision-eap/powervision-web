/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen } from '@testing-library/react';
import DesignSystemPage from '@/app/(dashboard)/design-system/page';

describe('DesignSystemPage', () => {
  it('renders without crashing', () => {
    render(<DesignSystemPage />);
    expect(screen.getByRole('heading', { name: /Design System/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Color Palette/i })).toBeInTheDocument();
  });
});
