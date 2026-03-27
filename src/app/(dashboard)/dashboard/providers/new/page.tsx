'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import { ProviderProfile } from '@/components/providers';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

export default function NewProviderPage() {
  const router = useRouter();
  // TC-7.2: Redirect users without create permission back to the providers list.
  const { canCreate } = useModulePermissions('provider_portal');
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) return; // C-1: wait for auth hydration
    if (!canCreate) {
      router.replace('/dashboard/providers');
    }
  }, [user, canCreate, router]);

  // Prevent content flash before redirect completes
  if (!user || !canCreate) return null;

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
      <ProviderProfile mode="create" />
    </div>
  );
}
