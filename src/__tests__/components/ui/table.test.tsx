import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmpty,
  TableFooter,
} from '@/components/ui/table';

describe('Table', () => {
  it('renders a full table structure', () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>John Doe</TableCell>
            <TableCell>john@example.com</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
  });

  it('merges custom className on Table', () => {
    const { container } = render(
      <Table className="my-table">
        <TableBody>
          <TableRow>
            <TableCell>Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(container.querySelector('table')).toHaveClass('my-table');
  });
});

describe('TableHeader', () => {
  it('renders thead element', () => {
    render(
      <table>
        <TableHeader>
          <TableRow>
            <TableHead>Header</TableHead>
          </TableRow>
        </TableHeader>
      </table>,
    );
    expect(screen.getByText('Header')).toBeInTheDocument();
  });
});

describe('TableBody', () => {
  it('renders tbody element', () => {
    render(
      <table>
        <TableBody>
          <TableRow>
            <TableCell>Cell</TableCell>
          </TableRow>
        </TableBody>
      </table>,
    );
    expect(screen.getByText('Cell')).toBeInTheDocument();
  });
});

describe('TableRow', () => {
  it('renders tr element', () => {
    render(
      <table>
        <tbody>
          <TableRow>
            <TableCell>Row content</TableCell>
          </TableRow>
        </tbody>
      </table>,
    );
    expect(screen.getByText('Row content')).toBeInTheDocument();
  });

  it('applies clickable styles when isClickable', () => {
    render(
      <table>
        <tbody>
          <TableRow isClickable>
            <TableCell>Clickable row</TableCell>
          </TableRow>
        </tbody>
      </table>,
    );
    const row = screen.getByText('Clickable row').closest('tr');
    expect(row?.className).toMatch(/cursor-pointer|hover/);
  });

  it('applies selected styles when isSelected', () => {
    render(
      <table>
        <tbody>
          <TableRow isSelected>
            <TableCell>Selected row</TableCell>
          </TableRow>
        </tbody>
      </table>,
    );
    const row = screen.getByText('Selected row').closest('tr');
    expect(row?.className).toMatch(/primary|selected|bg-/);
  });

  it('handles click events on clickable rows', async () => {
    const handleClick = jest.fn();
    render(
      <table>
        <tbody>
          <TableRow isClickable onClick={handleClick}>
            <TableCell>Click me</TableCell>
          </TableRow>
        </tbody>
      </table>,
    );
    await userEvent.click(screen.getByText('Click me').closest('tr')!);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});

describe('TableHead', () => {
  it('renders th element', () => {
    render(
      <table>
        <thead>
          <tr>
            <TableHead>Column</TableHead>
          </tr>
        </thead>
      </table>,
    );
    expect(screen.getByText('Column')).toBeInTheDocument();
    expect(screen.getByText('Column').tagName.toLowerCase()).toBe('th');
  });
});

describe('TableCell', () => {
  it('renders td element', () => {
    render(
      <table>
        <tbody>
          <tr>
            <TableCell>Data</TableCell>
          </tr>
        </tbody>
      </table>,
    );
    expect(screen.getByText('Data')).toBeInTheDocument();
    expect(screen.getByText('Data').tagName.toLowerCase()).toBe('td');
  });
});

describe('TableEmpty', () => {
  it('renders empty message', () => {
    render(
      <table>
        <tbody>
          <TableEmpty message="No records found" />
        </tbody>
      </table>,
    );
    expect(screen.getByText('No records found')).toBeInTheDocument();
  });

  it('renders default message when none provided', () => {
    render(
      <table>
        <tbody>
          <TableEmpty />
        </tbody>
      </table>,
    );
    const cell = document.querySelector('td');
    expect(cell).toBeInTheDocument();
  });

  it('spans full width with colSpan 100', () => {
    render(
      <table>
        <tbody>
          <TableEmpty message="Empty" />
        </tbody>
      </table>,
    );
    const cell = screen.getByText('Empty').closest('td');
    expect(cell).toHaveAttribute('colSpan', '100');
  });
});

describe('TableFooter', () => {
  it('renders tfoot element', () => {
    render(
      <table>
        <TableFooter>
          <TableRow>
            <TableCell>Footer content</TableCell>
          </TableRow>
        </TableFooter>
      </table>,
    );
    expect(screen.getByText('Footer content')).toBeInTheDocument();
  });
});
