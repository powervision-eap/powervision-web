'use client';

import { useSignalR } from '@/hooks/useSignalR';
import { Badge } from '@/components/ui';

/**
 * Component to display SignalR connection status
 * Shows visual indicator and status message
 */
export function SignalRStatusIndicator() {
  const { status, error } = useSignalR({
    enabled: true,
    autoConnect: true,
  });

  const statusConfig = {
    connected: {
      variant: 'success' as const,
      label: 'Live',
      icon: '●',
    },
    connecting: {
      variant: 'warning' as const,
      label: 'Connecting...',
      icon: '◐',
    },
    reconnecting: {
      variant: 'warning' as const,
      label: 'Reconnecting...',
      icon: '◐',
    },
    disconnected: {
      variant: 'secondary' as const,
      label: 'Offline',
      icon: '○',
    },
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center gap-2">
      <Badge variant={config.variant} className="flex items-center gap-1.5">
        <span className="text-sm">{config.icon}</span>
        <span className="text-sm font-medium">{config.label}</span>
      </Badge>
      {error && <span className="text-xs text-danger-600">Connection error</span>}
    </div>
  );
}
