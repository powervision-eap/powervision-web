'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader, Button } from '@/components/ui';
import { ProviderForm } from '@/components/providers';
import { providersService } from '@/lib/services';
import type { Provider } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

export default function EditProviderPage() {
  const params = useParams();
  const providerId = params.id as string;

  const [provider, setProvider] = useState<Provider | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchProvider = async () => {
      try {
        const res = await providersService.getById(providerId);
        if (!cancelled) setProvider(res.data.data);
      } catch (err) {
        if (!cancelled) setLoadError(getErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void fetchProvider();
    return () => {
      cancelled = true;
    };
  }, [providerId]);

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

  const displayName = `${provider.firstName} ${provider.lastName}`;

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Edit Provider"
        description="Update provider details"
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: displayName, href: `/dashboard/providers/${providerId}` },
          { label: 'Edit' },
        ]}
      />
      <ProviderForm mode="edit" provider={provider} providerId={providerId} />
    </div>
  );
}
