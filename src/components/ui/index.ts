// ===========================================
// CORE COMPONENTS
// ===========================================

// Button
export { Button, buttonVariants } from './button';
export type { ButtonProps } from './button';

// Input & Label
export { Input, Label, inputVariants, labelVariants } from './input';
export type { InputProps } from './input';

// Textarea
export { Textarea } from './textarea';
export type { TextareaProps } from './textarea';

// Select (Radix)
export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectField,
} from './select';

// Native Select (HTML <select>)
export { NativeSelect, NativeSelectField, nativeSelectVariants } from './native-select';
export type { NativeSelectProps, NativeSelectFieldProps } from './native-select';

// Badge
export { Badge, StatusBadge, PriorityBadge, badgeVariants } from './badge';
export type { BadgeProps } from './badge';

// ===========================================
// LAYOUT COMPONENTS
// ===========================================

// Card
export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './card';
export type { CardProps } from './card';

// Container & Layout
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
} from './container';
export type {
  ContainerProps,
  SectionProps,
  GridProps,
  StackProps,
  FlexProps,
  SpacerProps,
} from './container';

// Page Header & Sections
export { PageHeader, PageSection, EmptyState, StatCard, pageHeaderVariants } from './page-header';
export type { EmptyStateProps, StatCardProps } from './page-header';

// ===========================================
// NAVIGATION COMPONENTS
// ===========================================

// NavLink
export { NavLink, NavGroup, Breadcrumbs, MobileNav, navLinkVariants } from './nav-link';
export type { NavLinkProps } from './nav-link';

// Link Components (Styled links with hover effects)
export { TextLink, CardLink, textLinkVariants, cardLinkVariants } from './link';
export type { TextLinkProps, CardLinkProps } from './link';

// ===========================================
// FEEDBACK COMPONENTS
// ===========================================

// Avatar
export { Avatar, AvatarGroup } from './avatar';
export type { AvatarProps } from './avatar';

// Loading
export {
  Spinner,
  LoadingPage,
  LoadingOverlay,
  InlineLoader,
  Skeleton,
  SkeletonText,
  SkeletonCard,
  SkeletonTableRow,
} from './loading';
export type { SpinnerProps } from './loading';

// ===========================================
// OVERLAY COMPONENTS (Radix UI)
// ===========================================

// Dialog (Modal)
export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from './dialog';
export type { DialogContentProps } from './dialog';

// Confirm Dialog (reusable destructive-action confirmation)
export { ConfirmDialog } from './confirm-dialog';
export type { ConfirmDialogProps } from './confirm-dialog';

// Dropdown Menu
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from './dropdown-menu';

// Tooltip
export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider, SimpleTooltip } from './tooltip';

// ===========================================
// FORM COMPONENTS (Radix UI)
// ===========================================

// Checkbox
export { Checkbox, CheckboxGroup } from './checkbox';
export type { CheckboxProps } from './checkbox';

// Field Error
export { FieldError } from './field-error';
export type { FieldErrorProps } from './field-error';

// Switch
export { Switch } from './switch';
export type { SwitchProps } from './switch';

// ===========================================
// NAVIGATION COMPONENTS (Radix UI)
// ===========================================

// Tabs
export { Tabs, TabsList, TabsTrigger, TabsContent } from './tabs';

// ===========================================
// DATA DISPLAY
// ===========================================

// Table
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableEmpty,
} from './table';
export type { TableProps } from './table';

// ===========================================
// TOAST / NOTIFICATIONS
// ===========================================

// Toast
export { ToastContainer, toastVariants } from './toast';

// ===========================================
// PASSWORD
// ===========================================

export { PasswordStrengthIndicator } from './password-strength';
export type { PasswordStrengthIndicatorProps } from './password-strength';

// ===========================================
// PHONE INPUT
// ===========================================

export { PhoneInput, toE164, e164ToLocal, formatMobile, digitsOnly } from './phone-input';
export type { PhoneInputProps } from './phone-input';

// ===========================================
// REFERENCE DATA
// ===========================================

export { ReferenceSelect } from './reference-select';
export type { ReferenceSelectProps } from './reference-select';
export { ReferenceMultiSelect } from './reference-multi-select';
export type { ReferenceMultiSelectProps } from './reference-multi-select';
export { ServiceCodeMultiSelect } from './service-code-multi-select';
export type { ServiceCodeMultiSelectProps } from './service-code-multi-select';
export { ServiceTypeAllocationBuilder } from './service-type-allocation-builder';
export type {
  ServiceTypeAllocationBuilderProps,
  AllocationRow,
} from './service-type-allocation-builder';

// ===========================================
// ACCOUNT HIERARCHY
// ===========================================

export { SubAccountSelector } from './sub-account-selector';
export type { SubAccountSelectorProps } from './sub-account-selector';

// ===========================================
// ACCOUNT COMBOBOX
// ===========================================

export { AccountCombobox } from './account-combobox';
export type { AccountComboboxProps } from './account-combobox';

// ===========================================
// CALENDAR VIEW
// ===========================================

export { PVCalendar } from './calendar-view';
export type { PVCalendarProps, CalendarLegendItem, DateRange } from './calendar-view';
