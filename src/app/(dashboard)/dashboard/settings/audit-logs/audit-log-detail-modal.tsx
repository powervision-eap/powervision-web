'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  Badge,
} from '@/components/ui';
import type { AuditLog } from '@/lib/services';
import { ACTION_CONFIG } from './audit-log-constants';

export interface AuditLogDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  auditLog: AuditLog | null;
}

function LabeledField({
  label,
  value,
  className,
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-xs font-medium uppercase tracking-wide text-secondary-400">{label}</p>
      <div className="mt-0.5 text-sm text-ranger">{value ?? '—'}</div>
    </div>
  );
}

function formatJsonBlock(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="max-h-[300px] overflow-x-auto overflow-y-auto rounded-xl bg-secondary-50 p-3 font-mono text-sm text-secondary-700">
      {formatJsonBlock(value)}
    </pre>
  );
}

function DetailsSection({ details }: { details: NonNullable<AuditLog['details']> }) {
  const { oldValue, newValue } = details;
  const hasOld = oldValue !== null && oldValue !== undefined;
  const hasNew = newValue !== null && newValue !== undefined;

  if (!hasOld && !hasNew) return null;

  return (
    <div className="col-span-2 space-y-3">
      <p className="text-xs font-medium uppercase tracking-wide text-secondary-400">Details</p>
      {hasOld && (
        <div className="space-y-1">
          <p className="text-xs font-medium text-secondary-500">Previous Value</p>
          <JsonBlock value={oldValue} />
        </div>
      )}
      {hasOld && hasNew && (
        <div className="flex items-center gap-2 text-xs text-secondary-400">
          <span className="flex-1 border-t-2 border-secondary-200" />
          <span>↓ changed to</span>
          <span className="flex-1 border-t-2 border-secondary-200" />
        </div>
      )}
      {hasNew && (
        <div className="space-y-1">
          <p className="text-xs font-medium text-secondary-500">{hasOld ? 'New Value' : 'Value'}</p>
          <JsonBlock value={newValue} />
        </div>
      )}
      {hasOld && !hasNew && (
        <Badge variant="danger" size="sm">
          Removed
        </Badge>
      )}
    </div>
  );
}

/**
 * AuditLogDetailModal — shows the full, untruncated details of one audit log entry.
 * Pure display component: no data fetching, no side effects. Receives data via props only.
 */
export function AuditLogDetailModal({ isOpen, onClose, auditLog }: AuditLogDetailModalProps) {
  if (!auditLog) return null;

  const actionKey = auditLog.action.toUpperCase();
  const action = ACTION_CONFIG[actionKey] ?? {
    label: auditLog.action,
    variant: 'secondary' as const,
  };
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Audit Log Details</DialogTitle>
          <DialogDescription>Full details for this audit log entry</DialogDescription>
        </DialogHeader>
        <div className="overflow-y-auto pt-2">
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <LabeledField
              label="Timestamp"
              value={
                <div>
                  <div>{new Date(auditLog.createdAt).toLocaleString()}</div>
                  <div className="text-xs text-secondary-400">{timezone}</div>
                </div>
              }
            />
            <LabeledField label="User" value={auditLog.userName} />
            <LabeledField
              label="Action"
              value={
                <Badge variant={action.variant} size="sm">
                  {action.label}
                </Badge>
              }
            />
            <LabeledField
              label="Resource"
              value={
                <span>
                  <span className="font-medium">{auditLog.resourceType}</span>
                  {auditLog.resourceId && (
                    <span className="ml-1 text-secondary-400">({auditLog.resourceId})</span>
                  )}
                </span>
              }
            />
            <LabeledField
              label="IP Address"
              value={
                auditLog.ipAddress ? <span className="font-mono">{auditLog.ipAddress}</span> : null
              }
            />
            <LabeledField
              label="User Agent"
              className="col-span-2"
              value={auditLog.userAgent ?? null}
            />
            {auditLog.details && <DetailsSection details={auditLog.details} />}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
