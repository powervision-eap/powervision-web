import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const containerVariants = cva('mx-auto w-full px-4 sm:px-6 lg:px-8', {
  variants: {
    size: {
      sm: 'max-w-3xl',
      md: 'max-w-5xl',
      lg: 'max-w-6xl',
      xl: 'max-w-7xl',
      full: 'max-w-full',
    },
  },
  defaultVariants: {
    size: 'xl',
  },
});

export interface ContainerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof containerVariants> {}

function Container({ className, size, ...props }: ContainerProps) {
  return <div className={cn(containerVariants({ size }), className)} {...props} />;
}

// Section with consistent vertical spacing
const sectionVariants = cva('', {
  variants: {
    spacing: {
      none: '',
      sm: 'py-4 sm:py-6',
      md: 'py-6 sm:py-8',
      lg: 'py-8 sm:py-12',
      xl: 'py-12 sm:py-16',
    },
  },
  defaultVariants: {
    spacing: 'md',
  },
});

export interface SectionProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof sectionVariants> {
  as?: 'section' | 'div' | 'article' | 'main';
}

function Section({ className, spacing, as: Component = 'section', ...props }: SectionProps) {
  return <Component className={cn(sectionVariants({ spacing }), className)} {...props} />;
}

// Grid layout with responsive columns
const gridVariants = cva('grid gap-4 sm:gap-6', {
  variants: {
    cols: {
      1: 'grid-cols-1',
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
      5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
      6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
    },
  },
  defaultVariants: {
    cols: 3,
  },
});

export interface GridProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof gridVariants> {}

function Grid({ className, cols, ...props }: GridProps) {
  return <div className={cn(gridVariants({ cols }), className)} {...props} />;
}

// Stack for vertical layouts
const stackVariants = cva('flex flex-col', {
  variants: {
    gap: {
      none: 'gap-0',
      xs: 'gap-1',
      sm: 'gap-2',
      md: 'gap-4',
      lg: 'gap-6',
      xl: 'gap-8',
    },
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      stretch: 'items-stretch',
    },
  },
  defaultVariants: {
    gap: 'md',
    align: 'stretch',
  },
});

export interface StackProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof stackVariants> {}

function Stack({ className, gap, align, ...props }: StackProps) {
  return <div className={cn(stackVariants({ gap, align }), className)} {...props} />;
}

// Flex row for horizontal layouts
const flexVariants = cva('flex', {
  variants: {
    gap: {
      none: 'gap-0',
      xs: 'gap-1',
      sm: 'gap-2',
      md: 'gap-4',
      lg: 'gap-6',
      xl: 'gap-8',
    },
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      stretch: 'items-stretch',
      baseline: 'items-baseline',
    },
    justify: {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
      between: 'justify-between',
      around: 'justify-around',
      evenly: 'justify-evenly',
    },
    wrap: {
      true: 'flex-wrap',
      false: 'flex-nowrap',
    },
  },
  defaultVariants: {
    gap: 'md',
    align: 'center',
    justify: 'start',
    wrap: false,
  },
});

export interface FlexProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof flexVariants> {}

function Flex({ className, gap, align, justify, wrap, ...props }: FlexProps) {
  return <div className={cn(flexVariants({ gap, align, justify, wrap }), className)} {...props} />;
}

// Divider/Separator
function Divider({ className, ...props }: React.HTMLAttributes<HTMLHRElement>) {
  return <hr className={cn('border-t-2 border-secondary-100 my-4', className)} {...props} />;
}

// Spacer for adding space
const spacerVariants = cva('', {
  variants: {
    size: {
      xs: 'h-2',
      sm: 'h-4',
      md: 'h-6',
      lg: 'h-8',
      xl: 'h-12',
      '2xl': 'h-16',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

export interface SpacerProps extends VariantProps<typeof spacerVariants> {
  className?: string;
}

function Spacer({ size, className }: SpacerProps) {
  return <div className={cn(spacerVariants({ size }), className)} aria-hidden="true" />;
}

export {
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
};
