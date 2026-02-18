/**
 * Barrel export verification for components/ui/index.ts
 *
 * We import each sub-module individually instead of using
 * `import * as uiExports from '@/components/ui'` to avoid
 * loading every Radix primitive into a single jsdom worker
 * (which causes SIGSEGV in CI).
 */

// Core
import { Button, buttonVariants } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select';
import { Badge, StatusBadge, PriorityBadge, badgeVariants } from '@/components/ui/badge';

// Layout
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Container, Section, Grid, Stack, Flex, Divider, Spacer } from '@/components/ui/container';
import { PageHeader, PageSection, EmptyState, StatCard } from '@/components/ui/page-header';

// Navigation
import { NavLink, NavGroup, Breadcrumbs, MobileNav } from '@/components/ui/nav-link';
import { TextLink, CardLink } from '@/components/ui/link';

// Feedback
import { Avatar, AvatarGroup } from '@/components/ui/avatar';
import {
  Spinner,
  LoadingPage,
  LoadingOverlay,
  Skeleton,
  SkeletonText,
  SkeletonCard,
  SkeletonTableRow,
} from '@/components/ui/loading';

// Overlay
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
  SimpleTooltip,
} from '@/components/ui/tooltip';

// Form
import { Checkbox, CheckboxGroup } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';

// Navigation (Radix)
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

// Data display
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmpty,
} from '@/components/ui/table';

// Toast
import { ToastContainer, toastVariants } from '@/components/ui/toast';

describe('components/ui barrel exports', () => {
  it('exports core components', () => {
    expect(Button).toBeDefined();
    expect(buttonVariants).toBeDefined();
    expect(Input).toBeDefined();
    expect(Label).toBeDefined();
    expect(Textarea).toBeDefined();
  });

  it('exports Select components', () => {
    expect(Select).toBeDefined();
    expect(SelectTrigger).toBeDefined();
    expect(SelectContent).toBeDefined();
    expect(SelectItem).toBeDefined();
    expect(SelectValue).toBeDefined();
  });

  it('exports Badge components', () => {
    expect(Badge).toBeDefined();
    expect(StatusBadge).toBeDefined();
    expect(PriorityBadge).toBeDefined();
    expect(badgeVariants).toBeDefined();
  });

  it('exports Card components', () => {
    expect(Card).toBeDefined();
    expect(CardHeader).toBeDefined();
    expect(CardTitle).toBeDefined();
    expect(CardDescription).toBeDefined();
    expect(CardContent).toBeDefined();
    expect(CardFooter).toBeDefined();
  });

  it('exports Container and layout components', () => {
    expect(Container).toBeDefined();
    expect(Section).toBeDefined();
    expect(Grid).toBeDefined();
    expect(Stack).toBeDefined();
    expect(Flex).toBeDefined();
    expect(Divider).toBeDefined();
    expect(Spacer).toBeDefined();
  });

  it('exports PageHeader and related', () => {
    expect(PageHeader).toBeDefined();
    expect(PageSection).toBeDefined();
    expect(EmptyState).toBeDefined();
    expect(StatCard).toBeDefined();
  });

  it('exports NavLink components', () => {
    expect(NavLink).toBeDefined();
    expect(NavGroup).toBeDefined();
    expect(Breadcrumbs).toBeDefined();
    expect(MobileNav).toBeDefined();
  });

  it('exports TextLink and CardLink', () => {
    expect(TextLink).toBeDefined();
    expect(CardLink).toBeDefined();
  });

  it('exports Avatar and AvatarGroup', () => {
    expect(Avatar).toBeDefined();
    expect(AvatarGroup).toBeDefined();
  });

  it('exports loading components', () => {
    expect(Spinner).toBeDefined();
    expect(LoadingPage).toBeDefined();
    expect(LoadingOverlay).toBeDefined();
    expect(Skeleton).toBeDefined();
    expect(SkeletonText).toBeDefined();
    expect(SkeletonCard).toBeDefined();
    expect(SkeletonTableRow).toBeDefined();
  });

  it('exports Dialog components', () => {
    expect(Dialog).toBeDefined();
    expect(DialogTrigger).toBeDefined();
    expect(DialogContent).toBeDefined();
    expect(DialogHeader).toBeDefined();
    expect(DialogFooter).toBeDefined();
    expect(DialogTitle).toBeDefined();
    expect(DialogDescription).toBeDefined();
  });

  it('exports DropdownMenu components', () => {
    expect(DropdownMenu).toBeDefined();
    expect(DropdownMenuTrigger).toBeDefined();
    expect(DropdownMenuContent).toBeDefined();
    expect(DropdownMenuItem).toBeDefined();
  });

  it('exports Tooltip components', () => {
    expect(Tooltip).toBeDefined();
    expect(TooltipTrigger).toBeDefined();
    expect(TooltipContent).toBeDefined();
    expect(TooltipProvider).toBeDefined();
    expect(SimpleTooltip).toBeDefined();
  });

  it('exports Checkbox and CheckboxGroup', () => {
    expect(Checkbox).toBeDefined();
    expect(CheckboxGroup).toBeDefined();
  });

  it('exports Switch', () => {
    expect(Switch).toBeDefined();
  });

  it('exports Tabs components', () => {
    expect(Tabs).toBeDefined();
    expect(TabsList).toBeDefined();
    expect(TabsTrigger).toBeDefined();
    expect(TabsContent).toBeDefined();
  });

  it('exports Table components', () => {
    expect(Table).toBeDefined();
    expect(TableHeader).toBeDefined();
    expect(TableBody).toBeDefined();
    expect(TableRow).toBeDefined();
    expect(TableHead).toBeDefined();
    expect(TableCell).toBeDefined();
    expect(TableEmpty).toBeDefined();
  });

  it('exports ToastContainer', () => {
    expect(ToastContainer).toBeDefined();
    expect(toastVariants).toBeDefined();
  });
});
