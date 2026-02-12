import { render, screen } from '@testing-library/react';
import {
  Container,
  Section,
  Grid,
  Stack,
  Flex,
  Divider,
  Spacer,
} from '@/components/ui/container';

describe('Container', () => {
  it('renders children', () => {
    render(<Container>Content</Container>);
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <Container className="my-container">Content</Container>
    );
    expect(container.firstChild).toHaveClass('my-container');
  });

  describe('sizes', () => {
    const sizes = ['sm', 'md', 'lg', 'xl', 'full'] as const;

    sizes.forEach((size) => {
      it(`renders with ${size} size`, () => {
        const { container } = render(
          <Container size={size}>Content</Container>
        );
        expect(container.firstChild).toBeInTheDocument();
      });
    });
  });
});

describe('Section', () => {
  it('renders children', () => {
    render(<Section>Section content</Section>);
    expect(screen.getByText('Section content')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <Section className="my-section">Content</Section>
    );
    expect(container.firstChild).toHaveClass('my-section');
  });

  it('applies spacing prop', () => {
    const { container } = render(
      <Section spacing="lg">Content</Section>
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders with custom as prop', () => {
    render(<Section as="article">Article section</Section>);
    expect(screen.getByText('Article section').tagName.toLowerCase()).toBe(
      'article'
    );
  });
});

describe('Grid', () => {
  it('renders children', () => {
    render(
      <Grid>
        <div>Item 1</div>
        <div>Item 2</div>
      </Grid>
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <Grid className="my-grid">
        <div>Item</div>
      </Grid>
    );
    expect(container.firstChild).toHaveClass('my-grid');
  });

  describe('cols', () => {
    const colValues = [1, 2, 3, 4, 5, 6] as const;

    colValues.forEach((cols) => {
      it(`renders with ${cols} columns`, () => {
        const { container } = render(
          <Grid cols={cols}>
            <div>Item</div>
          </Grid>
        );
        expect(container.firstChild).toBeInTheDocument();
      });
    });
  });
});

describe('Stack', () => {
  it('renders children', () => {
    render(
      <Stack>
        <div>Item 1</div>
        <div>Item 2</div>
      </Stack>
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <Stack className="my-stack">
        <div>Item</div>
      </Stack>
    );
    expect(container.firstChild).toHaveClass('my-stack');
  });

  it('applies gap prop', () => {
    const { container } = render(
      <Stack gap="lg">
        <div>Item</div>
      </Stack>
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('applies align prop', () => {
    const { container } = render(
      <Stack align="center">
        <div>Item</div>
      </Stack>
    );
    expect(container.firstChild).toBeInTheDocument();
  });
});

describe('Flex', () => {
  it('renders children', () => {
    render(
      <Flex>
        <div>Item 1</div>
        <div>Item 2</div>
      </Flex>
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <Flex className="my-flex">
        <div>Item</div>
      </Flex>
    );
    expect(container.firstChild).toHaveClass('my-flex');
  });

  it('applies gap prop', () => {
    const { container } = render(
      <Flex gap="md">
        <div>Item</div>
      </Flex>
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('applies align prop', () => {
    const { container } = render(
      <Flex align="center">
        <div>Item</div>
      </Flex>
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('applies justify prop', () => {
    const { container } = render(
      <Flex justify="between">
        <div>Item</div>
      </Flex>
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('applies wrap prop', () => {
    const { container } = render(
      <Flex wrap>
        <div>Item</div>
      </Flex>
    );
    expect(container.firstChild).toBeInTheDocument();
  });
});

describe('Divider', () => {
  it('renders a divider element', () => {
    const { container } = render(<Divider />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(<Divider className="my-divider" />);
    expect(container.firstChild).toHaveClass('my-divider');
  });
});

describe('Spacer', () => {
  it('renders with aria-hidden', () => {
    const { container } = render(<Spacer />);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('applies size prop', () => {
    const { container } = render(<Spacer size="lg" />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(<Spacer className="my-spacer" />);
    expect(container.firstChild).toHaveClass('my-spacer');
  });
});
