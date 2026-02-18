import { render, screen } from '@testing-library/react';
import {
  Container,
  Section,
  Grid,
  Stack,
  Flex,
  Divider,
  Spacer,
  containerVariants,
  sectionVariants,
  gridVariants,
  stackVariants,
  flexVariants,
} from '@/components/ui/container';

describe('Container', () => {
  it('renders children', () => {
    render(<Container>Content</Container>);
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(<Container className="my-container">Content</Container>);
    expect(container.firstChild).toHaveClass('my-container');
  });

  describe('sizes', () => {
    const sizes = ['sm', 'md', 'lg', 'xl', 'full'] as const;

    sizes.forEach((size) => {
      it(`renders with ${size} size`, () => {
        const { container } = render(<Container size={size}>Content</Container>);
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
    const { container } = render(<Section className="my-section">Content</Section>);
    expect(container.firstChild).toHaveClass('my-section');
  });

  it('applies spacing prop', () => {
    const { container } = render(<Section spacing="lg">Content</Section>);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders with custom as prop', () => {
    render(<Section as="article">Article section</Section>);
    expect(screen.getByText('Article section').tagName.toLowerCase()).toBe('article');
  });
});

describe('Grid', () => {
  it('renders children', () => {
    render(
      <Grid>
        <div>Item 1</div>
        <div>Item 2</div>
      </Grid>,
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <Grid className="my-grid">
        <div>Item</div>
      </Grid>,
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
          </Grid>,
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
      </Stack>,
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <Stack className="my-stack">
        <div>Item</div>
      </Stack>,
    );
    expect(container.firstChild).toHaveClass('my-stack');
  });

  it('applies gap prop', () => {
    const { container } = render(
      <Stack gap="lg">
        <div>Item</div>
      </Stack>,
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('applies align prop', () => {
    const { container } = render(
      <Stack align="center">
        <div>Item</div>
      </Stack>,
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
      </Flex>,
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <Flex className="my-flex">
        <div>Item</div>
      </Flex>,
    );
    expect(container.firstChild).toHaveClass('my-flex');
  });

  it('applies gap prop', () => {
    const { container } = render(
      <Flex gap="md">
        <div>Item</div>
      </Flex>,
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('applies align prop', () => {
    const { container } = render(
      <Flex align="center">
        <div>Item</div>
      </Flex>,
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('applies justify prop', () => {
    const { container } = render(
      <Flex justify="between">
        <div>Item</div>
      </Flex>,
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('applies wrap prop', () => {
    const { container } = render(
      <Flex wrap>
        <div>Item</div>
      </Flex>,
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

  describe('all sizes', () => {
    const sizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
    sizes.forEach((size) => {
      it(`renders with ${size} size`, () => {
        const { container } = render(<Spacer size={size} />);
        expect(container.firstChild).toBeInTheDocument();
      });
    });
  });
});

describe('Section additional variants', () => {
  it('renders with none spacing', () => {
    const { container } = render(<Section spacing="none">Content</Section>);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders with sm spacing', () => {
    const { container } = render(<Section spacing="sm">Content</Section>);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders with xl spacing', () => {
    const { container } = render(<Section spacing="xl">Content</Section>);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders as div', () => {
    render(<Section as="div">Div content</Section>);
    expect(screen.getByText('Div content').tagName.toLowerCase()).toBe('div');
  });

  it('renders as main', () => {
    render(<Section as="main">Main content</Section>);
    expect(screen.getByText('Main content').tagName.toLowerCase()).toBe('main');
  });
});

describe('Stack additional variants', () => {
  const gaps = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
  gaps.forEach((gap) => {
    it(`renders with ${gap} gap`, () => {
      const { container } = render(
        <Stack gap={gap}>
          <div>Item</div>
        </Stack>,
      );
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  const aligns = ['start', 'center', 'end', 'stretch'] as const;
  aligns.forEach((align) => {
    it(`renders with ${align} align`, () => {
      const { container } = render(
        <Stack align={align}>
          <div>Item</div>
        </Stack>,
      );
      expect(container.firstChild).toBeInTheDocument();
    });
  });
});

describe('Flex additional variants', () => {
  const gaps = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
  gaps.forEach((gap) => {
    it(`renders with ${gap} gap`, () => {
      const { container } = render(
        <Flex gap={gap}>
          <div>Item</div>
        </Flex>,
      );
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  const aligns = ['start', 'center', 'end', 'stretch', 'baseline'] as const;
  aligns.forEach((align) => {
    it(`renders with ${align} align`, () => {
      const { container } = render(
        <Flex align={align}>
          <div>Item</div>
        </Flex>,
      );
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  const justifies = ['start', 'center', 'end', 'between', 'around', 'evenly'] as const;
  justifies.forEach((justify) => {
    it(`renders with ${justify} justify`, () => {
      const { container } = render(
        <Flex justify={justify}>
          <div>Item</div>
        </Flex>,
      );
      expect(container.firstChild).toBeInTheDocument();
    });
  });
});

describe('Exported variant functions', () => {
  it('containerVariants generates class strings', () => {
    const classes = containerVariants({ size: 'sm' });
    expect(classes).toContain('max-w-3xl');
  });

  it('sectionVariants generates class strings', () => {
    const classes = sectionVariants({ spacing: 'lg' });
    expect(classes).toContain('py-8');
  });

  it('gridVariants generates class strings', () => {
    const classes = gridVariants({ cols: 2 });
    expect(classes).toContain('sm:grid-cols-2');
  });

  it('stackVariants generates class strings', () => {
    const classes = stackVariants({ gap: 'lg', align: 'center' });
    expect(classes).toContain('gap-6');
    expect(classes).toContain('items-center');
  });

  it('flexVariants generates class strings', () => {
    const classes = flexVariants({ gap: 'sm', justify: 'between' });
    expect(classes).toContain('gap-2');
    expect(classes).toContain('justify-between');
  });
});
