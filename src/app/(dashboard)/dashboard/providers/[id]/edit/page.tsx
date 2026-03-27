'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PageHeader, Button } from '@/components/ui';
import { ProviderProfile } from '@/components/providers';
import { providersService } from '@/lib/services';
import type { Provider } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

export default function EditProviderPage() {
  const params = useParams();
  const router = useRouter();
  const providerId = params.id as string;
  // TC-7.2: Redirect users without update permission back to the provider detail page.
  const { canUpdate } = useModulePermissions('provider_portal');
  const { user } = useAuthStore();

  const [provider, setProvider] = useState<Provider | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return; // C-1: wait for auth hydration before checking permissions
    if (!canUpdate) {
      router.replace(`/dashboard/providers/${providerId}`);
    }
  }, [user, canUpdate, router, providerId]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await providersService.getById(providerId);
        if (!cancelled) setProvider(res.data.data);
      } catch (err) {
        if (!cancelled) setLoadError(getErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [providerId]);

  // Prevent content flash before redirect completes (after all hooks)
  if (!user || !canUpdate) return null;

  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-48 animate-pulse rounded-2xl bg-secondary-100" />
        ))}
      </div>
    );
  }

  if (loadError || !provider) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{loadError || 'Provider not found'}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Edit Provider"
        description="Update provider details"
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          {
            label: `${provider.firstName} ${provider.lastName}`,
            href: `/dashboard/providers/${providerId}`,
          },
          { label: 'Edit' },
        ]}
      />
      <ProviderProfile mode="edit" provider={provider} providerId={providerId} />
    </div>
  );
}
