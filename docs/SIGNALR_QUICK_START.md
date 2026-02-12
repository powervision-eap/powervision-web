# SignalR Quick Start Guide

## 5-Minute Setup

### Step 1: Configure Environment Variable

Add to `.env.local`:

```bash
NEXT_PUBLIC_SIGNALR_URL=https://your-service.service.signalr.net/client/?hub=powervision
```

Get the URL from Azure Portal → SignalR Service → Settings → Keys → Client connection string

### Step 2: Wrap App with SignalRProvider

In `src/app/layout.tsx`:

```tsx
import { SignalRProvider } from '@/contexts/SignalRContext';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        <SignalRProvider>{children}</SignalRProvider>
      </body>
    </html>
  );
}
```

### Step 3: Add Connection Status Indicator (Optional)

In your header component:

```tsx
import { SignalRStatusIndicator } from '@/components/modules/SignalRStatusIndicator';

export function Header() {
  return (
    <header className="flex items-center justify-between p-4">
      <h1>Dashboard</h1>
      <SignalRStatusIndicator />
    </header>
  );
}
```

### Step 4: Add Live Notifications (Optional)

In your header component:

```tsx
import { LiveNotifications } from '@/components/modules/LiveNotifications';

export function Header() {
  return (
    <header className="flex items-center justify-between gap-4 p-4">
      <h1>Dashboard</h1>
      <LiveNotifications />
    </header>
  );
}
```

### Step 5: Use in Components

```tsx
'use client';

import { useEffect } from 'react';
import { useSignalR } from '@/hooks/useSignalR';

export function MyCaseComponent() {
  const { isConnected, onCaseAssignment } = useSignalR();

  useEffect(() => {
    // Listen for case assignments
    const unsubscribe = onCaseAssignment((assignment) => {
      console.log(`Case ${assignment.caseId} assigned to ${assignment.providerName}`);
      // Update UI, refresh data, etc.
    });

    return () => unsubscribe();
  }, [onCaseAssignment]);

  return (
    <div>
      <p>Connected: {isConnected ? 'Yes' : 'No'}</p>
    </div>
  );
}
```

## Available Events

### Notifications

```tsx
const { onNotification } = useSignalR();

useEffect(() => {
  const unsubscribe = onNotification((notification) => {
    console.log(notification.type); // 'case_update' | 'assignment' | 'critical_alert' | 'message'
  });
  return () => unsubscribe();
}, [onNotification]);
```

### Chat Messages

```tsx
const { onChatMessage, sendChatMessage } = useSignalR();

// Receive
useEffect(() => {
  const unsubscribe = onChatMessage((message) => {
    console.log('From:', message.senderName);
    console.log('Message:', message.content);
  });
  return () => unsubscribe();
}, [onChatMessage]);

// Send
const handleSendMessage = async () => {
  try {
    await sendChatMessage('conversation-id', 'Hello!');
  } catch (error) {
    console.error('Failed to send:', error);
  }
};
```

### Dashboard Updates

```tsx
const { onDashboardUpdate } = useSignalR();

useEffect(() => {
  const unsubscribe = onDashboardUpdate((update) => {
    console.log(`${update.metric}: ${update.value}`);
  });
  return () => unsubscribe();
}, [onDashboardUpdate]);
```

### Session Status Changes

```tsx
const { onSessionStatusChange } = useSignalR();

useEffect(() => {
  const unsubscribe = onSessionStatusChange((status) => {
    console.log(`Session ${status.sessionId} is now ${status.status}`);
  });
  return () => unsubscribe();
}, [onSessionStatusChange]);
```

### Case Assignments

```tsx
const { onCaseAssignment } = useSignalR();

useEffect(() => {
  const unsubscribe = onCaseAssignment((assignment) => {
    console.log(`${assignment.providerName} was assigned case ${assignment.caseId}`);
  });
  return () => unsubscribe();
}, [onCaseAssignment]);
```

### Critical Case Alerts

```tsx
const { onCriticalCaseAlert } = useSignalR();

useEffect(() => {
  const unsubscribe = onCriticalCaseAlert((alert) => {
    if (alert.riskLevel === 'critical') {
      showUrgentNotification(alert);
    }
  });
  return () => unsubscribe();
}, [onCriticalCaseAlert]);
```

## Connection Status

```tsx
const { status, error, isConnected } = useSignalR();

// status: 'connected' | 'connecting' | 'reconnecting' | 'disconnected'
// error: Error | null
// isConnected: boolean
```

## Testing

Run the SignalR tests:

```bash
npm run test src/__tests__/lib/signalr.test.ts
```

All 21 tests should pass.

## Troubleshooting

### Not Receiving Events?

1. Check that NEXT_PUBLIC_SIGNALR_URL is set
2. Verify Azure SignalR Service is running
3. Check browser console for [SignalR] logs
4. Make sure user is authenticated (login first)
5. Verify backend is sending events to the correct hub: `/hubs/powervision`

### Connection Fails on Startup?

1. Check network connectivity
2. Verify backend is running
3. Try disabling SignalR: `useSignalR({ enabled: false })`
4. Check Azure Portal → SignalR Service → Logs

### Memory Leak?

1. Always unsubscribe in cleanup: `return () => unsubscribe();`
2. Avoid circular dependencies in callbacks
3. Check DevTools → Memory → Heap Snapshots

## Full Documentation

See [SIGNALR_INTEGRATION.md](./SIGNALR_INTEGRATION.md) for complete documentation.

## Files Created

```
src/
├── lib/services/signalr.ts              # Core service
├── hooks/useSignalR.ts                  # React hook
├── contexts/SignalRContext.tsx          # Context provider
├── components/modules/
│   ├── SignalRStatusIndicator.tsx       # Status badge
│   └── LiveNotifications.tsx            # Notification bell
└── __tests__/lib/signalr.test.ts        # Unit tests (21 tests)
```

## Next Steps

1. Integrate with your dashboard/components
2. Test with real backend events
3. Configure critical alerts
4. Monitor connection metrics in Azure Portal
5. Set up Application Insights for telemetry (optional)
