'use client';

import { PageHeader } from '@/components/ui';
import { ProviderForm } from '@/components/providers';

export default function NewProviderPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Add Provider"
        description="Register a new provider or counselor"
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: 'Add Provider' },
        ]}
      />
      <ProviderForm mode="create" />
    </div>
  );
}
