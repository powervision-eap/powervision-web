# Azure SignalR Integration Guide

## Overview

PowerVision Web uses **Azure SignalR Service** for real-time features including:

- Live notifications (case updates, assignments, critical alerts)
- Provider-patient chat messaging
- Live dashboard metrics and statistics
- Session status updates
- Critical case alerts

## Architecture

### Components

```
┌─────────────────────────────────────────┐
│   React Components (useSignalR hook)     │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│   SignalR Service Layer                  │
│   (src/lib/services/signalr.ts)         │
│   - Connection management               │
│   - Event subscription                  │
│   - Hub method invocation               │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│   @microsoft/signalr (v8.0.0)           │
│   - HubConnection                       │
│   - Auto-reconnect logic                │
│   - Protocol negotiation                │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│   Azure SignalR Service                  │
│   - Hub: /hubs/powervision              │
│   - Server-side connection mgmt         │
└─────────────────────────────────────────┘
```

## Configuration

### 1. Azure SignalR Setup

Create an Azure SignalR Service instance:

```bash
# Azure CLI
az signalr create \
  --resource-group myResourceGroup \
  --name powervision-signalr \
  --sku Standard_S1 \
  --unit-count 1
```

### 2. Get Connection String

In Azure Portal:

1. Go to **SignalR Service** → **Settings** → **Keys**
2. Copy the **Client connection string**
3. Extract the URL (format: `https://<name>.service.signalr.net/client/?hub=<hubname>`)

### 3. Environment Variables

Update `.env.local`:

```bash
NEXT_PUBLIC_SIGNALR_URL=https://your-signalr-service.service.signalr.net/client/?hub=powervision
NEXT_PUBLIC_APP_ENV=development
```

## Usage Guide

### Basic Setup

Wrap your app with SignalRProvider (typically in root layout):

```tsx
// src/app/layout.tsx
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

### Using useSignalR Hook

The hook automatically manages the connection lifecycle:

```tsx
'use client';

import { useSignalR } from '@/hooks/useSignalR';

export function MyComponent() {
  const { isConnected, status, error, onNotification, onChatMessage, onDashboardUpdate } =
    useSignalR({
      enabled: true, // Enable/disable SignalR
      autoConnect: true, // Auto-connect on mount
    });

  // Subscribe to notifications
  useEffect(() => {
    const unsubscribe = onNotification((notification) => {
      console.log('New notification:', notification);
      // Handle notification
    });

    return () => unsubscribe();
  }, [onNotification]);

  return (
    <div>
      <p>Status: {status}</p>
      <p>Connected: {isConnected ? 'Yes' : 'No'}</p>
      {error && <p>Error: {error.message}</p>}
    </div>
  );
}
```

### Event Subscriptions

#### Notifications

Listen for case updates, assignments, and alerts:

```tsx
const { onNotification } = useSignalR();

useEffect(() => {
  const unsubscribe = onNotification((notification) => {
    // notification: SignalRNotification
    // - type: 'case_update' | 'assignment' | 'critical_alert' | 'message'
    // - title: string
    // - message: string
    // - relatedId?: string (case/assignment ID)
    // - read: boolean

    if (notification.type === 'critical_alert') {
      showCriticalAlert(notification);
    }
  });

  return () => unsubscribe();
}, [onNotification]);
```

#### Chat Messages

Listen for provider-patient chat:

```tsx
const { onChatMessage, sendChatMessage } = useSignalR();

// Receive messages
useEffect(() => {
  const unsubscribe = onChatMessage((message) => {
    // message: SignalRChatMessage
    // - conversationId: string
    // - senderId: string
    // - senderName: string
    // - content: string
    // - createdAt: string
    // - isEdited: boolean

    addMessageToChat(message);
  });

  return () => unsubscribe();
}, [onChatMessage]);

// Send a message
const handleSendMessage = async (conversationId: string, text: string) => {
  try {
    const message = await sendChatMessage(conversationId, text);
    console.log('Message sent:', message);
  } catch (error) {
    console.error('Failed to send message:', error);
  }
};
```

#### Dashboard Updates

Listen for live metrics:

```tsx
const { onDashboardUpdate } = useSignalR();

useEffect(() => {
  const unsubscribe = onDashboardUpdate((update) => {
    // update: SignalRDashboardUpdate
    // - metric: 'active_cases' | 'completed_sessions' | 'avg_utilization' | 'pending_approvals'
    // - value: number
    // - timestamp: string

    setMetrics((prev) => ({
      ...prev,
      [update.metric]: update.value,
    }));
  });

  return () => unsubscribe();
}, [onDashboardUpdate]);
```

#### Session Status Changes

Listen for session updates:

```tsx
const { onSessionStatusChange } = useSignalR();

useEffect(() => {
  const unsubscribe = onSessionStatusChange((status) => {
    // status: SignalRSessionStatusChange
    // - sessionId: string
    // - providerId: string
    // - employeeId: string
    // - status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled'
    // - timestamp: string

    if (status.status === 'cancelled') {
      notifyUser(`Session ${status.sessionId} was cancelled`);
    }
  });

  return () => unsubscribe();
}, [onSessionStatusChange]);
```

#### Case Assignments

Listen for case assignments:

```tsx
const { onCaseAssignment } = useSignalR();

useEffect(() => {
  const unsubscribe = onCaseAssignment((assignment) => {
    // assignment: SignalRCaseAssignment
    // - caseId: string
    // - providerId: string
    // - providerName: string
    // - assignedAt: string

    refreshCaseList();
  });

  return () => unsubscribe();
}, [onCaseAssignment]);
```

#### Critical Case Alerts

Listen for critical case escalations:

```tsx
const { onCriticalCaseAlert } = useSignalR();

useEffect(() => {
  const unsubscribe = onCriticalCaseAlert((alert) => {
    // alert: SignalRCriticalCaseAlert
    // - caseId: string
    // - caseNumber: string
    // - riskLevel: 'medium' | 'high' | 'critical'
    // - riskFactors: string[]
    // - actionRequired: string
    // - createdAt: string

    if (alert.riskLevel === 'critical') {
      showUrgentAlert(alert);
    }
  });

  return () => unsubscribe();
}, [onCriticalCaseAlert]);
```

## Components

### SignalRStatusIndicator

Display connection status with visual badge:

```tsx
import { SignalRStatusIndicator } from '@/components/modules/SignalRStatusIndicator';

export function Header() {
  return (
    <div className="flex items-center gap-4">
      <h1>Dashboard</h1>
      <SignalRStatusIndicator />
    </div>
  );
}
```

Shows: `● Live`, `◐ Connecting...`, `◐ Reconnecting...`, `○ Offline`

### LiveNotifications

Notification bell with dropdown panel:

```tsx
import { LiveNotifications } from '@/components/modules/LiveNotifications';

export function Header() {
  return (
    <div className="flex items-center gap-4">
      <LiveNotifications />
    </div>
  );
}
```

## Event Types

### SignalRNotification

```typescript
interface SignalRNotification {
  id: string;
  type: 'case_update' | 'assignment' | 'critical_alert' | 'message';
  title: string;
  message: string;
  relatedId?: string;
  relatedType?: string;
  createdAt: string;
  read: boolean;
}
```

### SignalRChatMessage

```typescript
interface SignalRChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
  isEdited: boolean;
}
```

### SignalRDashboardUpdate

```typescript
interface SignalRDashboardUpdate {
  metric: 'active_cases' | 'completed_sessions' | 'avg_utilization' | 'pending_approvals';
  value: number;
  timestamp: string;
}
```

### SignalRSessionStatusChange

```typescript
interface SignalRSessionStatusChange {
  sessionId: string;
  providerId: string;
  employeeId: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  timestamp: string;
}
```

### SignalRCaseAssignment

```typescript
interface SignalRCaseAssignment {
  caseId: string;
  providerId: string;
  providerName: string;
  assignedAt: string;
}
```

### SignalRCriticalCaseAlert

```typescript
interface SignalRCriticalCaseAlert {
  caseId: string;
  caseNumber: string;
  riskLevel: 'medium' | 'high' | 'critical';
  riskFactors: string[];
  actionRequired: string;
  createdAt: string;
}
```

## Connection Lifecycle

### Auto-Connect

The hook automatically connects when:

- Component mounts
- User is authenticated
- SignalR is enabled

### Auto-Disconnect

The hook automatically disconnects when:

- User logs out
- Component unmounts
- Connection is disabled

### Reconnection

Automatic reconnection with exponential backoff:

- Attempts: 5 retries
- Delay: 1s → 2s → 4s → 8s → 16s (capped at 30s)

### Connection States

```
disconnected → connecting → connected
                    ↓
              reconnecting
                    ↓
              reconnected → connected
```

## Error Handling

```tsx
const { error, status } = useSignalR();

if (error) {
  return <div>Connection failed: {error.message}</div>;
}

if (status === 'disconnected') {
  return <div>You are offline. Some features may be limited.</div>;
}
```

## Logging

Enable detailed logging in development:

```typescript
// Automatically enabled when NEXT_PUBLIC_APP_ENV=development
// Set to LogLevel.Warning or LogLevel.Error for production
```

Logs are prefixed with `[SignalR]` for easy filtering.

## Testing

### Unit Tests

```bash
npm run test src/__tests__/lib/signalr.test.ts
```

Tests cover:

- Connection management
- Event subscription/unsubscription
- Error handling
- Event type definitions
- Disconnect behavior

### Integration Testing

Test with real backend:

```tsx
// In Playwright test
test('should receive notifications in real-time', async ({ page }) => {
  await page.goto('/dashboard');

  // Trigger notification from backend
  await triggerBackendNotification('case-1', 'Case updated');

  // Verify notification appears
  await expect(page.locator('[data-testid="notification"]')).toBeVisible();
});
```

## Troubleshooting

### Connection Fails

**Issue**: `[SignalR] Connection failed`

**Solutions**:

1. Check NEXT_PUBLIC_SIGNALR_URL is set correctly
2. Verify Azure SignalR Service is running
3. Check network connectivity
4. Enable browser DevTools → Network tab

### Notifications Not Received

**Issue**: Events are sent but not received by client

**Solutions**:

1. Verify backend is sending events to the correct hub: `/hubs/powervision`
2. Check event names match (case-sensitive):
   - `ReceiveNotification`
   - `ReceiveChatMessage`
   - `DashboardUpdate`
   - `SessionStatusChanged`
   - `CaseAssigned`
   - `CriticalCaseAlert`
3. Verify user has correct RBAC permissions
4. Check connection status with `useSignalR().status`

### Frequent Disconnections

**Issue**: Connection drops and reconnects frequently

**Solutions**:

1. Check network stability
2. Increase reconnect retry attempts in `signalr.ts`
3. Check Azure SignalR Service instance SKU (may need upgrade)
4. Monitor Azure Portal metrics

### Memory Leaks

**Issue**: Memory grows over time

**Solutions**:

1. Ensure all event subscriptions are unsubscribed
2. Check for circular references in callbacks
3. Profile with DevTools Memory tab

## Backend Integration

### Hub Configuration (Backend)

```csharp
// Startup.cs
services.AddSignalR();

app.MapHub<PowerVisionHub>("/hubs/powervision");

public class PowerVisionHub : Hub
{
    public async Task SendNotification(string userId, SignalRNotification notification)
    {
        await Clients.User(userId).SendAsync("ReceiveNotification", notification);
    }

    public async Task SendChatMessage(string conversationId, SignalRChatMessage message)
    {
        await Clients.Group(conversationId).SendAsync("ReceiveChatMessage", message);
    }

    public async Task UpdateDashboard(SignalRDashboardUpdate update)
    {
        await Clients.All.SendAsync("DashboardUpdate", update);
    }
}
```

### Authentication

Backend should verify JWT token from header:

```csharp
// In ConfigureServices
services.AddSignalR().AddAzureSignalR();

// In appsettings.json
"Azure:SignalR:ConnectionString": "Endpoint=https://...;AccessKey=...;"
```

## Performance Optimization

### Client-Side

1. **Batch Updates**: Debounce dashboard updates

   ```tsx
   const debouncedUpdate = useDebounce(update, 500);
   ```

2. **Limit History**: Keep only recent notifications

   ```tsx
   notifications.slice(0, 10); // Last 10
   ```

3. **Unsubscribe**: Always clean up subscriptions
   ```tsx
   return () => unsubscribe();
   ```

### Server-Side

1. **Selective Broadcasting**: Send only to relevant users

   ```csharp
   await Clients.User(userId).SendAsync(...);
   ```

2. **Connection Limits**: Monitor active connections
   ```bash
   az monitor metrics list --resource-group myResourceGroup --resource-name mySignalR
   ```

## Cost Optimization

### Azure SignalR SKU

| SKU         | Concurrent Connections | Price/Month |
| ----------- | ---------------------- | ----------- |
| Free        | 20                     | $0          |
| Standard_S1 | 1,000                  | $65         |
| Standard_S2 | 10,000                 | $325        |

Recommendations:

- **Development**: Free tier
- **Staging**: Standard_S1 (1,000 connections)
- **Production**: Standard_S2+ (scale as needed)

## Related Documentation

- [Azure SignalR Service](https://learn.microsoft.com/en-us/azure/azure-signalr/)
- [@microsoft/signalr Docs](https://learn.microsoft.com/en-us/javascript/api/@microsoft/signalr)
- [SignalR Connection States](https://learn.microsoft.com/en-us/javascript/api/@microsoft/signalr/hubconnectionstate)
- [PowerVision CLAUDE.md](./CLAUDE.md) - Design system and architecture guidelines

## File Structure

```
src/
├── lib/
│   └── services/
│       └── signalr.ts              # Core service layer
├── hooks/
│   └── useSignalR.ts               # React hook
├── contexts/
│   └── SignalRContext.tsx          # Context provider
├── components/
│   └── modules/
│       ├── SignalRStatusIndicator.tsx
│       └── LiveNotifications.tsx
├── __tests__/
│   └── lib/
│       └── signalr.test.ts         # Unit tests
└── types/
    └── index.ts                    # Event type definitions
```

## Support

For issues or questions:

1. Check this documentation
2. Review test files for usage examples
3. Check Azure SignalR Service status
4. Contact backend team for hub configuration issues
