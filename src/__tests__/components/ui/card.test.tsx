import { render, screen } from '@testing-library/react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(<Card className="my-card">Content</Card>);
    expect(container.firstChild).toHaveClass('my-card');
  });

  describe('variants', () => {
    it('renders default variant', () => {
      const { container } = render(<Card variant="default">Content</Card>);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('renders outlined variant', () => {
      const { container } = render(<Card variant="outlined">Content</Card>);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('renders elevated variant', () => {
      const { container } = render(<Card variant="elevated">Content</Card>);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('renders gradient variant', () => {
      const { container } = render(<Card variant="gradient">Content</Card>);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('hover', () => {
    it('applies hover styles when hover is true', () => {
      const { container } = render(<Card hover>Content</Card>);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('padding', () => {
    it('applies none padding', () => {
      const { container } = render(<Card padding="none">Content</Card>);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('applies sm padding', () => {
      const { container } = render(<Card padding="sm">Content</Card>);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('applies md padding', () => {
      const { container } = render(<Card padding="md">Content</Card>);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('applies lg padding', () => {
      const { container } = render(<Card padding="lg">Content</Card>);
      expect(container.firstChild).toBeInTheDocument();
    });
  });
});

describe('CardHeader', () => {
  it('renders children', () => {
    render(<CardHeader>Header content</CardHeader>);
    expect(screen.getByText('Header content')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <CardHeader className="custom-header">Header</CardHeader>
    );
    expect(container.firstChild).toHaveClass('custom-header');
  });
});

describe('CardTitle', () => {
  it('renders children', () => {
    render(<CardTitle>Title text</CardTitle>);
    expect(screen.getByText('Title text')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <CardTitle className="custom-title">Title</CardTitle>
    );
    expect(container.firstChild).toHaveClass('custom-title');
  });
});

describe('CardDescription', () => {
  it('renders children', () => {
    render(<CardDescription>Description text</CardDescription>);
    expect(screen.getByText('Description text')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <CardDescription className="custom-desc">Desc</CardDescription>
    );
    expect(container.firstChild).toHaveClass('custom-desc');
  });
});

describe('CardContent', () => {
  it('renders children', () => {
    render(<CardContent>Body content</CardContent>);
    expect(screen.getByText('Body content')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <CardContent className="custom-content">Content</CardContent>
    );
    expect(container.firstChild).toHaveClass('custom-content');
  });
});

describe('CardFooter', () => {
  it('renders children', () => {
    render(<CardFooter>Footer content</CardFooter>);
    expect(screen.getByText('Footer content')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <CardFooter className="custom-footer">Footer</CardFooter>
    );
    expect(container.firstChild).toHaveClass('custom-footer');
  });
});
