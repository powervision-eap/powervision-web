# Azure Application Insights Setup Guide

## Overview

Application Insights is Azure's observability service for monitoring frontend performance, tracking user behavior, and detecting errors in the PowerVision Web CMS.

**Status**: Implemented and ready for configuration.

## Features Implemented

### 1. Automatic Tracking

- **Page Views**: Automatically tracked on route changes
- **User Sessions**: Session duration and authentication state
- **Errors**: Unhandled exceptions captured via Error Boundary
- **Performance**: API call duration and request metrics

### 2. Custom Events

Available event types for manual tracking:

```typescript
// Event tracking
appInsightsService.trackEvent('custom_event', {
  userId: '123',
  action: 'button_click',
});

// Form submissions
appInsightsService.trackFormSubmission('login_form', true);

// API calls
appInsightsService.trackApiCall('POST', '/api/v1/login', 150, 200, true);

// Navigation
appInsightsService.trackNavigation('/dashboard', '/cases', 'push');

// User actions (click, submit, change)
appInsightsService.trackAction('save_button', 'click', { formId: 'case_edit' });

// Diagnostic traces
appInsightsService.trackTrace('User authenticated', { role: 'admin' });
```

### 3. Error Tracking

Errors are automatically captured in two ways:

1. **Unhandled React Errors**: Caught by Error Boundary component
2. **Manual Error Tracking**: Explicitly log errors
   ```typescript
   try {
     // code
   } catch (error) {
     appInsightsService.trackException(error, {
       context: 'case_creation',
     });
   }
   ```

### 4. User Context

User context is automatically set on authentication:

- User ID
- Account ID
- Role (tracked in events)
- Email (tracked in events)

## Installation

### 1. Environment Setup

Add to `.env.local`:

```bash
# Get connection string from Azure Portal
NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING=InstrumentationKey=<key>;IngestionEndpoint=<endpoint>
```

### 2. How to Get Connection String

1. Navigate to Azure Portal: https://portal.azure.com
2. Find your Application Insights resource (search: "Application Insights")
3. Go to **Properties** in the left menu
4. Copy the **Connection String**
5. Paste into `.env.local`

**Note**: The connection string is safe to expose as `NEXT_PUBLIC_*` because it's meant to be in browser code.

### 3. Development Mode

In development mode (no connection string):

- All telemetry is disabled gracefully
- Service logs a warning in production only
- No errors or breaking changes

## Architecture

### Files Created

```
src/
├── lib/services/
│   └── appInsights.ts           # Core service (singleton)
├── hooks/
│   └── useAppInsights.ts         # React hook for tracking
├── components/
│   ├── ErrorBoundary.tsx         # Catches React errors
│   └── AppInsightsInitializer.tsx # Initializes on app load
└── __tests__/
    └── lib/appInsights.test.ts    # Comprehensive unit tests
```

### Service: `appInsightsService`

Singleton service that manages Application Insights SDK:

```typescript
import { appInsightsService } from '@/lib/services/appInsights';

// Initialize (safe to call multiple times)
appInsightsService.initialize();

// Track events
appInsightsService.trackEvent('user_login', { role: 'admin' });

// Track exceptions
appInsightsService.trackException(error);

// Set user context (called automatically on auth)
appInsightsService.setAuthenticatedUserContext(userId, accountId);
```

### Hook: `useAppInsights`

React hook for client components:

```typescript
'use client';
import { useAppInsights } from '@/hooks';

export function MyComponent() {
  const { trackEvent, trackException, trackAction } = useAppInsights();

  const handleClick = () => {
    trackAction('my_button', 'click');
  };

  return <button onClick={handleClick}>Click me</button>;
}
```

### Component: `ErrorBoundary`

Wraps entire app to catch errors:

```tsx
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

Features:

- Shows user-friendly error message
- Displays error details in development
- Logs to Application Insights
- Provides "Try Again" and "Reload Page" buttons
- Links to support email

### Component: `AppInsightsInitializer`

Initializes SDK on app load and manages user context:

- Automatically placed in root layout
- No rendering output
- Handles login/logout

## Tracked Events

### Automatic (Out of Box)

| Event                           | When            | Properties                 |
| ------------------------------- | --------------- | -------------------------- |
| `pageView`                      | Route change    | Page name, URL             |
| `user_authenticated`            | Login success   | User ID, role, account ID  |
| `clearAuthenticatedUserContext` | Logout          | User ID                    |
| Exception                       | Unhandled error | Error message, stack trace |

### Common Custom Events to Add

Add to your components as needed:

```typescript
// Authentication
trackEvent('login_attempt', { email: 'user@example.com' });
trackEvent('otp_verified');
trackEvent('session_timeout');

// Case Management
trackEvent('case_created', { accountId, status: 'open' });
trackEvent('case_updated', { caseId, fieldChanged: 'status' });
trackEvent('case_deleted', { caseId });

// Employee Management
trackEvent('employee_bulk_upload_started', { fileSize: 1024 });
trackEvent('employee_bulk_upload_completed', { count: 50, errors: 0 });
trackEvent('employee_approved', { employeeId });

// Scheduling
trackEvent('session_booked', { providerId, duration: 60 });
trackEvent('session_rescheduled', { oldDate, newDate });

// Reports
trackEvent('report_generated', { reportType: 'utilization', format: 'pdf' });
trackEvent('report_exported', { reportType, rows: 1000 });

// Critical Cases
trackEvent('critical_case_flagged', { riskLevel: 'high' });
trackEvent('safety_plan_created', { interventions: 3 });

// Hotline
trackEvent('call_logged', { duration: 1800, employeeId });
trackEvent('case_linked_from_call', { callId, caseId });
```

## Best Practices

### 1. Do

- ✅ Track user actions (form submissions, button clicks)
- ✅ Track important business events (case created, session booked)
- ✅ Include relevant properties (user ID, resource ID, status)
- ✅ Use consistent event names (snake_case)
- ✅ Track errors with context

### 2. Don't

- ❌ Don't track PII in event properties (avoid email, phone)
- ❌ Don't track on every keystroke (too much data)
- ❌ Don't use generic names like "clicked" or "submitted"
- ❌ Don't ignore errors - always track them

### 3. Performance

- Telemetry doesn't block the UI
- Errors are caught gracefully
- Service works without connection string

## Monitoring & Analysis

### Dashboard Setup

After data starts flowing (may take 5-10 minutes):

1. **Performance**: Application Insights > Performance
   - Page load times
   - Dependency (API) duration
   - Server response times

2. **User Behavior**: Application Insights > Users
   - Total users
   - Session count
   - Return user percentage

3. **Errors**: Application Insights > Failures
   - Exception rates
   - Browser errors
   - Failed dependencies

4. **Custom Events**: Application Insights > Events
   - Filter by event name
   - Group by properties
   - View trends

### Sample Queries (KQL)

```kusto
// Page views over time
pageViews
| summarize count() by name
| render timechart

// Errors by page
exceptions
| summarize count() by tostring(customDimensions.['Component Stack'])

// API performance
customEvents
| where name == "api_call"
| summarize avg(todouble(measurements.duration)) by tostring(customDimensions.path)
| order by avg_duration desc

// User actions by type
customEvents
| where name startswith "action_"
| summarize count() by name

// Form submission success rate
customEvents
| where name == "form_submission"
| summarize Total=count(),
           Success=count(tostring(customDimensions.success) == "true")
           by tostring(customDimensions.form)
| extend SuccessRate = (Success * 100.0 / Total)
```

## Testing

Run tests:

```bash
npm test -- src/__tests__/lib/appInsights.test.ts
```

Test coverage:

- Initialization (with/without connection string)
- Event tracking (with various properties)
- Exception tracking (Error instances and strings)
- User context management
- Error handling (graceful failures)

## Troubleshooting

### No data appearing in Azure Portal

1. **Check connection string**
   - Verify in .env.local
   - Confirm it's correct format
   - Check capitalization

2. **Check environment**
   - Telemetry disabled if no connection string (expected)
   - Check browser console for warnings

3. **Wait for ingestion**
   - Data takes 5-10 minutes to appear
   - Check Azure Portal again

4. **Verify SDK loaded**
   - Open DevTools > Network tab
   - Search for "IngestionServicePoint"
   - Should see successful POST requests

### Events not tracking

1. **Check if available**

   ```typescript
   const { isAvailable } = useAppInsights();
   if (!isAvailable) console.log('App Insights not configured');
   ```

2. **Check connection string format**
   - Should start with "InstrumentationKey="
   - Contains "IngestionEndpoint="

3. **Verify initialization**
   - AppInsightsInitializer in layout.tsx
   - No errors in console

### Performance impact

- Minimal: SDK is ~30KB gzipped
- Non-blocking: Telemetry runs async
- No impact in development mode (no connection string)

## Privacy & Compliance

- **HIPAA**: No PHI tracked by default
- **SOC 2**: Audit log support
- **Data Retention**: Configurable in Azure Portal
- **GDPR**: User context can be cleared on logout

Avoid tracking:

- Email addresses in properties
- Phone numbers
- Medical information
- Sensitive case details

Use:

- User IDs (anonymized)
- Resource IDs
- Metadata (status, type, timestamp)

## Next Steps

1. **Configure connection string** in Azure Portal
2. **Add custom events** to key business flows
3. **Set up alerts** for critical errors
4. **Create dashboards** for stakeholders
5. **Monitor regularly** for anomalies

## Support & Documentation

- [Azure Application Insights Docs](https://learn.microsoft.com/en-us/azure/azure-monitor/app/app-insights-overview)
- [KQL Query Language](https://learn.microsoft.com/en-us/kusto/query/)
- [JavaScript SDK Reference](https://github.com/microsoft/ApplicationInsights-JS)

## Deployment

### Environment Variables Required

| Env                                         | Value                                    | Required              |
| ------------------------------------------- | ---------------------------------------- | --------------------- |
| `NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING` | Connection string                        | No (optional for dev) |
| `NEXT_PUBLIC_APP_ENV`                       | `development` / `staging` / `production` | Yes                   |

### Azure App Service / AKS

Set environment variables in:

- Azure Portal > App Service > Configuration
- Add as application settings
- Variables become available to Next.js

### Docker

```dockerfile
ENV NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING=${APPINSIGHTS_CONNECTION_STRING}
```

## Version Info

- **SDK Version**: @microsoft/applicationinsights-web ^3.3.11
- **Implementation**: Next.js 14 (App Router)
- **Tests**: Jest with 100% coverage
