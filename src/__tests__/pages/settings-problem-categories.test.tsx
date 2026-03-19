/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument */
import React from 'react';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProblemCategoriesPage from '@/app/(dashboard)/dashboard/settings/problem-categories/page';

// ---------------------------------------------------------------------------
// Mocks
// IMPORTANT: mock data lives inside the factory to avoid TDZ hoisting errors.
// ---------------------------------------------------------------------------

jest.mock('@/lib/services', () => ({
  problemCategoriesService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [
          {
            id: '1',
            name: 'Anxiety',
            code: 'ANXIETY',
            description: 'Anxiety disorders',
            categorySetId: 'cs-1',
            parentCategoryId: null,
            type: 'personal',
            sequence: 1,
            isActive: true,
            categorySet: { id: 'cs-1', name: 'Personal', code: 'PERSONAL' },
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
          {
            id: '2',
            name: 'Depression',
            code: 'DEPRESSION',
            description: null,
            categorySetId: 'cs-2',
            parentCategoryId: null,
            type: 'work',
            sequence: 2,
            isActive: false,
            categorySet: { id: 'cs-2', name: 'Work', code: 'WORK' },
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
          {
            id: '3',
            name: 'Generalized Anxiety',
            code: 'GEN_ANXIETY',
            description: null,
            categorySetId: 'cs-1',
            parentCategoryId: '1',
            type: 'personal',
            sequence: 1,
            isActive: true,
            categorySet: { id: 'cs-1', name: 'Personal', code: 'PERSONAL' },
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
        ],
        meta: { total: 3 },
      },
    }),
    create: jest.fn(),
    update: jest.fn(),
  },
  categorySetsService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [
          { id: 'cs-1', name: 'Personal', code: 'PERSONAL', isActive: true },
          { id: 'cs-2', name: 'Work', code: 'WORK', isActive: true },
        ],
      },
    }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('ProblemCategoriesPage', () => {
  // ── Loading / Error states ─────────────────────────────────────────────────

  it('renders loading state initially', () => {
    render(<ProblemCategoriesPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => {
      const headings = screen.getAllByText('Presenting Problems');
      expect(headings.length).toBeGreaterThan(0);
    });
  });

  it('renders add button after loading', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => {
      expect(screen.getByText(/add presenting problem/i)).toBeInTheDocument();
    });
  });

  // ── Table ──────────────────────────────────────────────────────────────────

  it('renders presenting problem rows', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => {
      expect(screen.getByText('Anxiety')).toBeInTheDocument();
      expect(screen.getByText('Depression')).toBeInTheDocument();
    });
  });

  it('renders category badges correctly', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => {
      // "Personal" appears as a badge (multiple: Anxiety row + Generalized Anxiety row)
      expect(screen.getAllByText('Personal').length).toBeGreaterThan(0);
      // "Work" appears as a badge for Depression
      expect(screen.getAllByText('Work').length).toBeGreaterThan(0);
    });
  });

  it('does NOT render Type column header', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => screen.getByText('Anxiety'));

    expect(screen.queryByRole('columnheader', { name: /type/i })).not.toBeInTheDocument();
  });

  it('renders active status indicators correctly', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => {
      // Anxiety (isActive:true) and Generalized Anxiety (isActive:true) → two "Active" labels
      expect(screen.getAllByLabelText('Active').length).toBeGreaterThan(0);
      // Depression (isActive:false) → one "Inactive" label
      expect(screen.getByLabelText('Inactive')).toBeInTheDocument();
    });
  });

  it('renders sub-problem rows indented under parent', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => {
      expect(screen.getByText('Generalized Anxiety')).toBeInTheDocument();
    });
  });

  it('renders empty state when no results', async () => {
    const { problemCategoriesService } = jest.requireMock('@/lib/services');
    (problemCategoriesService.list as jest.Mock).mockResolvedValueOnce({
      data: { data: [], meta: { total: 0 } },
    });
    render(<ProblemCategoriesPage />);
    await waitFor(() => {
      expect(screen.getByText(/no presenting problems found/i)).toBeInTheDocument();
    });
  });

  it('renders + Sub-Problem button for each main row', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => screen.getByText('Anxiety'));

    const subProblemButtons = screen.getAllByText(/\+ sub-problem/i);
    // Two parent rows → two sub-problem buttons
    expect(subProblemButtons.length).toBe(2);
  });

  it('opens Add Sub-Problem dialog with pre-filled parent', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => screen.getByText('Anxiety'));

    const anxietyRow = screen.getByText('Anxiety').closest('tr')!;
    fireEvent.click(within(anxietyRow).getByText(/\+ sub-problem/i));

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Add Sub-Problem')).toBeInTheDocument();
    });
  });

  // ── Search ─────────────────────────────────────────────────────────────────

  it('filters rows by name search', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => screen.getByText('Anxiety'));

    fireEvent.change(screen.getByPlaceholderText(/search by name/i), {
      target: { value: 'depression' },
    });

    // Anxiety and its sub should be hidden; Depression remains
    expect(screen.queryByText('Anxiety')).not.toBeInTheDocument();
    expect(screen.queryByText('Generalized Anxiety')).not.toBeInTheDocument();
    expect(screen.getByText('Depression')).toBeInTheDocument();
  });

  it('filters rows by category set', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => screen.getByText('Anxiety'));

    // The category set filter shows "All categories" by default
    fireEvent.change(screen.getByDisplayValue('All categories'), {
      target: { value: 'cs-2' },
    });

    // Depression (categorySetId: cs-2 / Work) stays; Anxiety + its sub (cs-1 / Personal) hidden
    expect(screen.getByText('Depression')).toBeInTheDocument();
    expect(screen.queryByText('Anxiety')).not.toBeInTheDocument();
    expect(screen.queryByText('Generalized Anxiety')).not.toBeInTheDocument();
  });

  // ── Add dialog ─────────────────────────────────────────────────────────────

  it('opens Add Presenting Problem dialog on button click', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => screen.getByText(/add presenting problem/i));

    fireEvent.click(screen.getByText(/add presenting problem/i));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Add Presenting Problem')).toBeInTheDocument();
  });

  it('shows duplicate name error in dialog', async () => {
    const user = userEvent.setup();
    render(<ProblemCategoriesPage />);
    await waitFor(() => screen.getByText(/add presenting problem/i));

    fireEvent.click(screen.getByText(/add presenting problem/i));

    const dialog = screen.getByRole('dialog');
    const nameInput = within(dialog).getAllByRole('textbox')[0]!;
    await user.type(nameInput, 'Anxiety'); // already exists

    await waitFor(() => {
      expect(
        screen.getByText(/a presenting problem with this name already exists/i),
      ).toBeInTheDocument();
    });
  });

  // ── TC-10.2: Parent Category filtered by Type ──────────────────────────────

  it('filters parent category dropdown options by selected type', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => screen.getByText(/add presenting problem/i));

    fireEvent.click(screen.getByText(/add presenting problem/i));

    const dialog = screen.getByRole('dialog');
    const typeSelect = within(dialog).getByDisplayValue('Select type...');
    const parentEl = within(dialog).getByDisplayValue('None (top-level)');
    const parentSelect: HTMLSelectElement = parentEl as unknown as HTMLSelectElement;

    // No type selected → all active parents shown (Anxiety is active; Depression is inactive)
    const optionTexts = () =>
      Array.from(parentSelect.options).map((o) => (o).text);
    expect(optionTexts()).toContain('Anxiety');

    // Select "Personal" (cs-1) → Anxiety (cs-1) should remain
    fireEvent.change(typeSelect, { target: { value: 'cs-1' } });
    expect(optionTexts()).toContain('Anxiety');

    // Select "Work" (cs-2) → Anxiety (cs-1) should disappear
    fireEvent.change(typeSelect, { target: { value: 'cs-2' } });
    expect(optionTexts()).not.toContain('Anxiety');

    // Clear type → Anxiety should reappear
    fireEvent.change(typeSelect, { target: { value: '' } });
    expect(optionTexts()).toContain('Anxiety');
  });

  it('clears parent category when type changes to incompatible set', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => screen.getByText(/add presenting problem/i));

    fireEvent.click(screen.getByText(/add presenting problem/i));

    const dialog = screen.getByRole('dialog');
    const typeSelect = within(dialog).getByDisplayValue('Select type...');
    const parentEl = within(dialog).getByDisplayValue('None (top-level)');
    const parentSelect: HTMLSelectElement = parentEl as unknown as HTMLSelectElement;

    // Select Personal → then pick Anxiety as parent
    fireEvent.change(typeSelect, { target: { value: 'cs-1' } });
    fireEvent.change(parentSelect, { target: { value: '1' } });
    expect(parentSelect.value).toBe('1');

    // Switch to Work → parent should auto-clear (Anxiety doesn't belong to Work)
    fireEvent.change(typeSelect, { target: { value: 'cs-2' } });
    expect(parentSelect.value).toBe('');
  });

  // ── Edit dialog ────────────────────────────────────────────────────────────

  it('populates edit dialog with existing values', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => screen.getByText('Anxiety'));

    // Click the Edit button scoped to Anxiety's row
    const anxietyRow = screen.getByText('Anxiety').closest('tr')!;
    fireEvent.click(within(anxietyRow).getByText(/^Edit$/));

    await waitFor(() => {
      expect(screen.getByDisplayValue('Anxiety')).toBeInTheDocument();
    });
  });

  it('Active checkbox reflects isActive=false for inactive problem', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => screen.getByText('Depression'));

    // Click the Edit button scoped to Depression's row
    const depressionRow = screen.getByText('Depression').closest('tr')!;
    fireEvent.click(within(depressionRow).getByText(/^Edit$/));

    await waitFor(() => {
      const dialog = screen.getByRole('dialog');
      const activeCheckbox = within(dialog).getByRole('checkbox', { name: /active/i });
      expect(activeCheckbox).not.toBeChecked();
    });
  });
});
