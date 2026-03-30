'use client';

import {
  Button,
  Input,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Avatar,
  Checkbox,
  Spinner,
  Skeleton,
} from '@/components/ui';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui';

export default function DesignSystemPage() {
  return (
    <div className="space-y-12 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Design System</h1>
        <p className="mt-2 text-secondary-500">PowerVision EAP component library and style guide</p>
      </div>

      {/* Color Palette */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Color Palette</h2>

        {/* Primary Colors */}
        <Card>
          <CardHeader>
            <CardTitle>Primary (Brand Green)</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-11 gap-3">
              <div className="text-center">
                <div className="h-16 rounded-xl border-2 border-secondary-100 bg-primary-50" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">50</span>
              </div>
              <div className="text-center">
                <div className="h-16 rounded-xl bg-primary-100" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">100</span>
              </div>
              <div className="text-center">
                <div className="h-16 rounded-xl bg-primary-200" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">200</span>
              </div>
              <div className="text-center">
                <div className="h-16 rounded-xl bg-primary-300" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">300</span>
              </div>
              <div className="text-center">
                <div className="h-16 rounded-xl bg-primary-400" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">400</span>
              </div>
              <div className="text-center">
                <div className="h-16 rounded-xl bg-primary-500" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">500</span>
              </div>
              <div className="text-center">
                <div className="h-16 rounded-xl bg-primary-600 ring-4 ring-primary-600/25" />
                <span className="mt-2 block text-xs font-bold text-primary-600">600 ✓</span>
              </div>
              <div className="text-center">
                <div className="h-16 rounded-xl bg-primary-700" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">700</span>
              </div>
              <div className="text-center">
                <div className="h-16 rounded-xl bg-primary-800" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">800</span>
              </div>
              <div className="text-center">
                <div className="h-16 rounded-xl bg-primary-900" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">900</span>
              </div>
              <div className="text-center">
                <div className="h-16 rounded-xl bg-primary-950" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">950</span>
              </div>
            </div>
            <p className="mt-6 rounded-xl border-2 border-secondary-100 bg-secondary-50 p-4 text-sm text-secondary-500">
              <strong className="text-secondary-700">Primary-600 (#12722E)</strong> is the brand
              color from the PowerVision EAP Brand Kit.
            </p>
          </CardContent>
        </Card>

        {/* Semantic Colors */}
        <Card>
          <CardHeader>
            <CardTitle>Semantic Colors</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-secondary-700">Success</p>
                <div className="space-y-2">
                  <div className="h-12 rounded-xl border-2 border-success-100 bg-success-50" />
                  <div className="h-12 rounded-xl bg-success-500" />
                  <div className="h-12 rounded-xl bg-success-700" />
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-sm font-semibold text-secondary-700">Warning</p>
                <div className="space-y-2">
                  <div className="h-12 rounded-xl border-2 border-warning-100 bg-warning-50" />
                  <div className="h-12 rounded-xl bg-warning-500" />
                  <div className="h-12 rounded-xl bg-warning-700" />
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-sm font-semibold text-secondary-700">Danger</p>
                <div className="space-y-2">
                  <div className="h-12 rounded-xl border-2 border-danger-100 bg-danger-50" />
                  <div className="h-12 rounded-xl bg-danger-500" />
                  <div className="h-12 rounded-xl bg-danger-700" />
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-sm font-semibold text-secondary-700">Info</p>
                <div className="space-y-2">
                  <div className="h-12 rounded-xl border-2 border-info-100 bg-info-50" />
                  <div className="h-12 rounded-xl bg-info-500" />
                  <div className="h-12 rounded-xl bg-info-700" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Secondary/Neutral */}
        <Card>
          <CardHeader>
            <CardTitle>Secondary (Neutral)</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-11 gap-3">
              {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((shade) => (
                <div key={shade} className="text-center">
                  <div
                    className={`h-16 rounded-xl bg-secondary-${shade} ${shade <= 100 ? 'border-2 border-secondary-200' : ''}`}
                  />
                  <span className="mt-2 block text-xs font-medium text-secondary-500">{shade}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Typography */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Typography</h2>
        <Card>
          <CardContent className="space-y-6 pt-6">
            <div className="space-y-6">
              <div className="flex items-baseline gap-6 border-b-2 border-secondary-100 pb-4">
                <span className="w-24 text-sm font-semibold text-secondary-500">Display</span>
                <h1 className="text-4xl font-bold tracking-tight text-secondary-900">
                  The quick brown fox
                </h1>
              </div>
              <div className="flex items-baseline gap-6 border-b-2 border-secondary-100 pb-4">
                <span className="w-24 text-sm font-semibold text-secondary-500">H1</span>
                <h1 className="text-3xl font-bold">The quick brown fox</h1>
              </div>
              <div className="flex items-baseline gap-6 border-b-2 border-secondary-100 pb-4">
                <span className="w-24 text-sm font-semibold text-secondary-500">H2</span>
                <h2 className="text-2xl font-bold text-secondary-900">The quick brown fox</h2>
              </div>
              <div className="flex items-baseline gap-6 border-b-2 border-secondary-100 pb-4">
                <span className="w-24 text-sm font-semibold text-secondary-500">H3</span>
                <h3 className="text-xl font-semibold text-secondary-900">The quick brown fox</h3>
              </div>
              <div className="flex items-baseline gap-6 border-b-2 border-secondary-100 pb-4">
                <span className="w-24 text-sm font-semibold text-secondary-500">Body</span>
                <p className="text-base text-secondary-700">
                  The quick brown fox jumps over the lazy dog.
                </p>
              </div>
              <div className="flex items-baseline gap-6 border-b-2 border-secondary-100 pb-4">
                <span className="w-24 text-sm font-semibold text-secondary-500">Small</span>
                <p className="text-sm text-secondary-600">
                  The quick brown fox jumps over the lazy dog.
                </p>
              </div>
              <div className="flex items-baseline gap-6">
                <span className="w-24 text-sm font-semibold text-secondary-500">Caption</span>
                <p className="text-xs text-secondary-500">
                  The quick brown fox jumps over the lazy dog.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Buttons */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Buttons</h2>
        <Card>
          <CardHeader>
            <CardTitle>Variants</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="link">Link</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="success">Success</Button>
              <Button variant="warning">Warning</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sizes</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex flex-wrap items-center gap-4">
              <Button size="xs">Extra Small</Button>
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>States</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4">
              <Button>Default</Button>
              <Button disabled>Disabled</Button>
              <Button isLoading>Loading</Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Form Inputs */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Form Inputs</h2>
        <Card>
          <CardHeader>
            <CardTitle>Text Inputs</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Input label="Default Input" placeholder="Enter text..." />
              <Input
                label="With Hint"
                placeholder="Enter email..."
                hint="We'll never share your email."
              />
              <Input
                label="With Error"
                placeholder="Enter password..."
                error="Password is required"
              />
              <Input label="Disabled" placeholder="Disabled input" disabled />
              <Input label="Required Field" placeholder="Required..." required />
              <Input
                label="Success State"
                placeholder="Valid input"
                variant="success"
                defaultValue="john@example.com"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Input Sizes</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="max-w-md space-y-4">
              <Input inputSize="sm" placeholder="Small input" />
              <Input inputSize="md" placeholder="Medium input (default)" />
              <Input inputSize="lg" placeholder="Large input" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Select</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="max-w-md">
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select an option..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="option1">Option 1</SelectItem>
                  <SelectItem value="option2">Option 2</SelectItem>
                  <SelectItem value="option3">Option 3</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Checkboxes</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <Checkbox id="check1" label="Default checkbox" />
              <Checkbox
                id="check2"
                label="With description"
                description="This is a helpful description"
              />
              <Checkbox id="check3" label="Checked by default" defaultChecked />
              <Checkbox id="check4" label="Disabled" disabled />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Badges */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Badges</h2>
        <Card>
          <CardHeader>
            <CardTitle>Variants</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-3">
              <Badge variant="default">Default</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="danger">Danger</Badge>
              <Badge variant="info">Info</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="gradient">Gradient</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>With Dot Indicator</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-3">
              <Badge variant="success" dot>
                Active
              </Badge>
              <Badge variant="warning" dot>
                Pending
              </Badge>
              <Badge variant="danger" dot>
                Urgent
              </Badge>
              <Badge variant="info" dot>
                In Progress
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sizes</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge size="sm">Small</Badge>
              <Badge size="md">Medium</Badge>
              <Badge size="lg">Large</Badge>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Avatars */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Avatars</h2>
        <Card>
          <CardHeader>
            <CardTitle>Sizes</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Avatar name="John Doe" size="xs" />
              <Avatar name="Jane Smith" size="sm" />
              <Avatar name="Bob Wilson" size="md" />
              <Avatar name="Alice Brown" size="lg" />
              <Avatar name="Charlie Davis" size="xl" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>With Status</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex items-center gap-6">
              <Avatar name="Online User" size="lg" status="online" />
              <Avatar name="Away User" size="lg" status="away" />
              <Avatar name="Busy User" size="lg" status="busy" />
              <Avatar name="Offline User" size="lg" status="offline" />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Loading States */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Loading States</h2>
        <Card>
          <CardHeader>
            <CardTitle>Spinners</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex items-center gap-6">
              <Spinner size="xs" color="primary" />
              <Spinner size="sm" color="primary" />
              <Spinner size="md" color="primary" />
              <Spinner size="lg" color="primary" />
              <Spinner size="xl" color="primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Skeleton Loaders</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="max-w-md space-y-4">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
              <div className="mt-6 flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Cards */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Cards</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Default Card</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-secondary-600">This is a default card with header and content.</p>
            </CardContent>
          </Card>
          <Card variant="outlined">
            <CardHeader>
              <CardTitle>Outlined Card</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-secondary-600">Card with outlined variant styling.</p>
            </CardContent>
          </Card>
          <Card variant="gradient">
            <CardHeader>
              <CardTitle>Gradient Card</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-secondary-600">Card with subtle gradient background.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Border Radius */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Border Radius</h2>
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-6">
              <div className="text-center">
                <div className="h-16 w-16 rounded-none bg-primary-600" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">none</span>
              </div>
              <div className="text-center">
                <div className="h-16 w-16 rounded-sm bg-primary-600" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">sm</span>
              </div>
              <div className="text-center">
                <div className="h-16 w-16 rounded bg-primary-600" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">default</span>
              </div>
              <div className="text-center">
                <div className="h-16 w-16 rounded-xl bg-primary-600" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">xl</span>
              </div>
              <div className="text-center">
                <div className="h-16 w-16 rounded-lg bg-primary-600" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">lg</span>
              </div>
              <div className="text-center">
                <div className="h-16 w-16 rounded-xl bg-primary-600 ring-4 ring-primary-600/25" />
                <span className="mt-2 block text-xs font-bold text-primary-600">xl ✓</span>
              </div>
              <div className="text-center">
                <div className="h-16 w-16 rounded-2xl bg-primary-600 ring-4 ring-primary-600/25" />
                <span className="mt-2 block text-xs font-bold text-primary-600">2xl ✓</span>
              </div>
              <div className="text-center">
                <div className="h-16 w-16 rounded-full bg-primary-600" />
                <span className="mt-2 block text-xs font-medium text-secondary-500">full</span>
              </div>
            </div>
            <p className="mt-6 rounded-xl border-2 border-secondary-100 bg-secondary-50 p-4 text-sm text-secondary-500">
              <strong className="text-secondary-700">rounded-xl</strong> and{' '}
              <strong className="text-secondary-700">rounded-2xl</strong> are the primary border
              radius values used throughout the design system.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Shadows */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Shadows</h2>
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 gap-6 md:grid-cols-5">
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-6 text-center shadow-sm">
                <span className="text-sm font-medium text-secondary-600">sm</span>
              </div>
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-6 text-center shadow">
                <span className="text-sm font-medium text-secondary-600">default</span>
              </div>
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-6 text-center shadow-md">
                <span className="text-sm font-medium text-secondary-600">md</span>
              </div>
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-6 text-center shadow-lg">
                <span className="text-sm font-medium text-secondary-600">lg</span>
              </div>
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-6 text-center shadow-xl">
                <span className="text-sm font-medium text-secondary-600">xl</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Spacing */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Spacing Scale</h2>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((space) => (
                <div key={space} className="flex items-center gap-6">
                  <span className="w-16 text-sm font-medium text-secondary-500">{space * 4}px</span>
                  <div
                    className="h-6 rounded-lg bg-gradient-to-r from-primary-500 to-primary-600"
                    style={{ width: `${space * 16}px` }}
                  />
                  <span className="text-sm text-secondary-400">space-{space}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
