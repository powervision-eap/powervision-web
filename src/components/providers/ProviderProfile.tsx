'use client';

/**
 * ProviderProfile — unified view / create / edit component.
 *
 * Canonical section order (same in all three modes):
 *  1. User Account       — create only
 *  2. Personal Info      — title · name · email · phones · bio
 *  3. Employment Details — provider type · status · personnel ID · team · dates
 *  4. Licenses
 *  5. Educational Background
 *  6. Certifications
 *  7. Specializations & Languages
 *  8. Service Types      — part_time / consultant only
 */

import { useState, useEffect, type ReactNode } from 'react';
import { Lock, AlertTriangle, ShieldAlert, Clock } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  Input,
  PhoneInput,
  Textarea,
  NativeSelectField,
  ReferenceSelect,
  ReferenceMultiSelect,
  ServiceTypeAllocationBuilder,
} from '@/components/ui';
import { formatMobile, e164ToLocal } from '@/components/ui';
import type { AllocationRow } from '@/components/ui';
import {
  providersService,
  usersService,
  serviceCodesService,
  referenceDataService,
} from '@/lib/services';
import type { Provider } from '@/lib/services';
import type { ServiceCode } from '@/lib/services/service-codes';
import type { ReferenceItem } from '@/lib/services/reference-data';
import { getErrorMessage, isForbiddenError } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useReferenceLabels } from '@/hooks';
import {
  daysUntilExpiry,
  getLicenseExpiryAlerts,
  type LicenseExpiryInfo,
} from '@/lib/license-expiry';
import {
  createProviderFormSchema,
  editProviderFormSchema,
  type CreateProviderFormData,
} from '@/lib/validators/provider-schemas';
import type { User } from '@/types';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type ProviderProfileMode = 'view' | 'create' | 'edit';

export interface ProviderProfileProps {
  mode: ProviderProfileMode;
  /** Required for view and edit */
  provider?: Provider;
  /** Required for edit (used in API calls + back-navigation) */
  providerId?: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TITLE_OPTIONS = [
  { value: 'dr', label: 'Dr.' },
  { value: 'mr', label: 'Mr.' },
  { value: 'ms', label: 'Ms.' },
  { value: 'mrs', label: 'Mrs.' },
] as const;

const TITLE_LABEL: Record<string, string> = Object.fromEntries(
  TITLE_OPTIONS.map((t) => [t.value, t.label]),
);

/** Provider statuses that require at least one service type and rate. */
const STATUSES_REQUIRING_SERVICE_TYPES = ['part_time', 'consultant'];

/** Backend role name that always requires a license regardless of provider status. */
const EAP_COUNSELOR_ROLE = 'EAPCounseling_Counselor';

// ---------------------------------------------------------------------------
// Micro-components (shared by all modes)
// ---------------------------------------------------------------------------

/** Labelled read-only field used in view mode. */
function ReadField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-sm text-secondary-500">{label}</p>
      <div className="mt-0.5 min-w-0 break-words font-medium text-secondary-900">{children}</div>
    </div>
  );
}

/** Card wrapper shared by every section. */
function Section({
  title,
  description,
  required,
  children,
}: {
  title: string;
  description?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>
          {title}
          {required && <span className="ml-1 text-sm font-normal text-danger-500">*</span>}
        </CardTitle>
        {description && <p className="mt-1 text-sm text-secondary-500">{description}</p>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

/** Resolves service-code UUIDs → display names. */
function ServiceTypeNames({ ids }: { ids: string[] }) {
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => {
    if (ids.length === 0) {
      setNames([]);
      return;
    }
    serviceCodesService
      .list({ limit: 100 })
      .then((res) => {
        const map = new Map(res.data.data.map((sc) => [sc.id, sc.name]));
        setNames(ids.map((id) => map.get(id) ?? id));
      })
      .catch(() => setNames(ids));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(',')]);

  if (ids.length === 0)
    return <p className="text-sm text-secondary-400">No service types listed</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {names.map((name, i) => (
        <Badge key={ids[i]} variant="info">
          {name}
        </Badge>
      ))}
    </div>
  );
}

/** Format a date-only string as local date, avoiding UTC off-by-one. */
function fmtDate(v: string | null | undefined): string {
  if (!v) return '—';
  return new Date(v.slice(0, 10) + 'T00:00:00').toLocaleDateString();
}

/** Banner displaying license expiry warnings for full-time providers. */
function LicenseExpiryBanner({
  alerts,
  resolveLicenseType,
}: {
  alerts: LicenseExpiryInfo[];
  resolveLicenseType: (v: string) => string;
}) {
  if (alerts.length === 0) return null;

  const hasExpired = alerts.some((a) => a.status === 'expired');
  const hasCritical = alerts.some((a) => a.status === 'critical');

  const bannerBg = hasExpired
    ? 'border-danger-200 bg-danger-50'
    : hasCritical
      ? 'border-warning-200 bg-warning-50'
      : 'border-info-200 bg-info-50';
  const iconColor = hasExpired
    ? 'text-danger-500'
    : hasCritical
      ? 'text-warning-500'
      : 'text-info-500';
  const BannerIcon = hasExpired ? ShieldAlert : hasCritical ? AlertTriangle : Clock;

  return (
    <div role="alert" className={`mb-6 rounded-xl border-2 p-4 ${bannerBg}`}>
      <div className="flex items-start gap-3">
        <BannerIcon size={20} className={`mt-0.5 flex-shrink-0 ${iconColor}`} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-secondary-900">
            {hasExpired ? 'License Expired' : 'License Expiring Soon'}
          </p>
          <ul className="mt-2 space-y-1">
            {alerts.map((alert, alertIdx) => {
              const typeLabel = alert.licenseType
                ? resolveLicenseType(alert.licenseType)
                : 'License';
              const textColor =
                alert.status === 'expired'
                  ? 'text-danger-700'
                  : alert.status === 'critical'
                    ? 'text-warning-700'
                    : 'text-info-700';
              return (
                <li key={`${alert.licenseNumber}-${alertIdx}`} className={`text-sm ${textColor}`}>
                  <span className="font-medium">
                    {typeLabel} #{alert.licenseNumber}
                  </span>
                  {' — '}
                  {alert.daysLeft < 0
                    ? `expired ${Math.abs(alert.daysLeft)} day(s) ago`
                    : alert.daysLeft === 0
                      ? 'expires today'
                      : `expires in ${alert.daysLeft} day(s)`}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Remove-row icon button reused in repeatable sections
// ---------------------------------------------------------------------------
function RemoveBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <Button type="button" variant="ghost" size="icon-sm" onClick={onClick} aria-label={label}>
      <svg
        className="h-4 w-4 text-secondary-400 hover:text-danger-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </Button>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function ProviderProfile({ mode, provider, providerId }: ProviderProfileProps) {
  const isView = mode === 'view';
  const isCreate = mode === 'create';
  const isEdit = mode === 'edit';

  const router = useRouter();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();

  // ── Reference-label resolvers (view mode) ──────────────────────────────────
  const { resolve: resolveSpecialization } = useReferenceLabels('specialization');
  const { resolve: resolveLicenseType } = useReferenceLabels('license_type');
  const { resolve: resolveProviderType } = useReferenceLabels('provider_type');
  const { resolve: resolveProviderStatus } = useReferenceLabels('provider_status');
  const { resolve: resolveLanguage } = useReferenceLabels('language');

  // ── Shared state ───────────────────────────────────────────────────────────
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [allocations, setAllocations] = useState<AllocationRow[]>([]);
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);
  const [modalityItems, setModalityItems] = useState<ReferenceItem[]>([]);

  // ── Create-only ────────────────────────────────────────────────────────────
  const [providerUsers, setProviderUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(isCreate);
  const [userMode, setUserMode] = useState<'link' | 'create'>('link');

  // ── Edit-only ──────────────────────────────────────────────────────────────

  // ── RHF setup ──────────────────────────────────────────────────────────────
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    reset,
    formState: { errors: formErrors },
  } = useForm<CreateProviderFormData>({
    resolver: zodResolver(isCreate ? createProviderFormSchema : editProviderFormSchema),
    mode: 'onTouched',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      workPhone: '',
      title: '',
      providerTypeValue: '',
      providerStatus: 'full_time',
      personnelId: '',
      team: '',
      specializationNotes: '',
      bio: '',
      startDate: '',
      endDate: '',
      linkedUserId: '',
      userMode: 'link',
      licenses: [{ licenseNumber: '', licenseType: '', licenseExpiration: '' }],
      educations: [{ degree: '', institution: '', fieldOfStudy: '', yearGraduated: '' }],
      certifications: [
        {
          certificationName: '',
          issuingOrganization: '',
          certificationNumber: '',
          issueDate: '',
          expiryDate: '',
        },
      ],
    },
  });

  const watchedLinkedUserId = watch('linkedUserId');
  const watchedProviderStatus = watch('providerStatus');

  // Derive visibility — view reads provider directly; form modes watch RHF
  const effectiveStatus = isView ? (provider?.providerStatus ?? '') : (watchedProviderStatus ?? '');
  const showServiceTypes = STATUSES_REQUIRING_SERVICE_TYPES.includes(effectiveStatus);

  const isFullTime = isView
    ? provider?.providerStatus === 'full_time'
    : watchedProviderStatus === 'full_time';
  const hasExistingLicenses =
    isEdit && (provider?.licenses ?? []).some((l) => l.licenseNumber || l.licenseType);

  // EAP Counselors require licenses regardless of provider status (backend validates).
  // In create mode, derive from the selected user's role in the dropdown.
  const isLinkedUserEapCounselor = isCreate
    ? providerUsers.find((u) => u.id === watchedLinkedUserId)?.role === EAP_COUNSELOR_ROLE
    : false;

  // Show licenses when: full-time, EAP Counselor role, or editing a provider with existing licenses.
  // In edit mode always show — the backend may enforce role-based license requirements
  // that the frontend can't derive without an extra API call for the user's role.
  const shouldShowLicenses = isFullTime || isLinkedUserEapCounselor || hasExistingLicenses || isEdit;

  // ── Field arrays ───────────────────────────────────────────────────────────
  const {
    fields: licenseFields,
    append: appendLicense,
    remove: removeLicense,
  } = useFieldArray({ control, name: 'licenses' });
  const {
    fields: educationFields,
    append: appendEducation,
    remove: removeEducation,
  } = useFieldArray({ control, name: 'educations' });
  const {
    fields: certFields,
    append: appendCertification,
    remove: removeCertification,
  } = useFieldArray({ control, name: 'certifications' });

  // ── Load provider users (create) ───────────────────────────────────────────
  useEffect(() => {
    if (!isCreate) return;
    const controller = new AbortController();
    let mounted = true;
    void (async () => {
      try {
        const res = await usersService.listProviderUsers(controller.signal);
        if (mounted) setProviderUsers(res.data.data ?? []);
      } catch (err) {
        if (!mounted) return;
        addToast({
          type: 'error',
          title: isForbiddenError(err) ? 'Permission required' : 'Failed to load provider users',
          message: getErrorMessage(err),
        });
      } finally {
        if (mounted) setIsLoadingUsers(false);
      }
    })();
    return () => {
      mounted = false;
      controller.abort();
    };
  }, [isCreate, addToast]);

  // ── Pre-fill form (edit) ───────────────────────────────────────────────────
  useEffect(() => {
    if (!isEdit || !provider) return;
    let cancelled = false;

    void (() => {
      const p = provider;
      if (cancelled) return;

      const licenses =
        p.licenses && p.licenses.length > 0
          ? p.licenses.map((l) => ({
              licenseNumber: l.licenseNumber ?? '',
              licenseType: l.licenseType ?? '',
              licenseExpiration: l.licenseExpiration ?? '',
            }))
          : [
              {
                licenseNumber: p.licenseNumber ?? '',
                licenseType: p.licenseTypeValue ?? '',
                licenseExpiration: '',
              },
            ];

      const educations =
        p.educations && p.educations.length > 0
          ? p.educations.map((e) => ({
              degree: e.degree ?? '',
              institution: e.institution ?? '',
              fieldOfStudy: e.fieldOfStudy ?? '',
              yearGraduated: e.yearGraduated ?? '',
            }))
          : [{ degree: '', institution: '', fieldOfStudy: '', yearGraduated: '' }];

      const certifications =
        p.certifications && p.certifications.length > 0
          ? p.certifications.map((c) => ({
              certificationName: c.certificationName ?? '',
              issuingOrganization: c.issuingOrganization ?? '',
              certificationNumber: c.certificationNumber ?? '',
              issueDate: c.issueDate ?? '',
              expiryDate: c.expiryDate ?? '',
            }))
          : [
              {
                certificationName: '',
                issuingOrganization: '',
                certificationNumber: '',
                issueDate: '',
                expiryDate: '',
              },
            ];

      reset({
        firstName: p.firstName,
        lastName: p.lastName,
        email: p.email,
        phone: p.phone ?? '',
        workPhone: p.workPhone ?? '',
        title: p.title ?? '',
        providerTypeValue: p.providerTypeValue ?? '',
        providerStatus: p.providerStatus ?? 'full_time',
        personnelId: p.personnelId ?? '',
        team: p.team ?? '',
        specializationNotes: p.specializationNotes ?? '',
        bio: p.bio ?? '',
        startDate: (p.startDate ?? '').slice(0, 10),
        endDate: (p.endDate ?? '').slice(0, 10),
        linkedUserId: '',
        userMode: 'link',
        licenses,
        educations,
        certifications,
      });

      setSelectedSpecialties(p.specializations ?? []);
      setSelectedLanguages(p.languages ?? []);

      // Only restore allocations for types that use service types
      if (
        STATUSES_REQUIRING_SERVICE_TYPES.includes(p.providerStatus ?? '') &&
        p.serviceTypes &&
        p.serviceTypes.length > 0
      ) {
        const savedModalities = p.sessionModes ?? ['face_to_face', 'online'];
        setAllocations(
          p.serviceTypes.map((scId: string) => ({
            rowId: crypto.randomUUID(),
            serviceCodeId: scId,
            activeModalities: savedModalities,
            modalityPrices: {},
            billingType: 'plan' as const,
            sessionLimit: '',
            unlimited: false,
          })),
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isEdit, provider, reset]);

  // ── Clear allocations when type switches away from requiring service types ──
  useEffect(() => {
    if (!showServiceTypes && allocations.length > 0) setAllocations([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showServiceTypes]);

  // ── Load service codes + modality items (form modes only) ─────────────────
  useEffect(() => {
    if (isView) return;
    let cancelled = false;
    void (async () => {
      try {
        const [page1, modalityRes] = await Promise.all([
          serviceCodesService.list({ page: 1, limit: 100 }),
          referenceDataService.getByCategory('modality'),
        ]);
        const all = [...page1.data.data];
        if (page1.data.meta.total > 100) {
          const page2 = await serviceCodesService.list({ page: 2, limit: 100 });
          all.push(...page2.data.data);
        }
        if (!cancelled) {
          setServiceCodes(all.filter((sc) => sc.isActive));
          setModalityItems(modalityRes.data.data.filter((m) => m.isActive));
        }
      } catch {
        /* non-fatal */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isView]);

  // ── Submit ─────────────────────────────────────────────────────────────────
  const onSubmit = async (data: CreateProviderFormData) => {
    // Validate service types for part-time / consultant
    if (
      STATUSES_REQUIRING_SERVICE_TYPES.includes(data.providerStatus ?? '') &&
      allocations.length === 0
    ) {
      setApiError('At least one service type is required for part-time and consultant providers.');
      onValidationError();
      return;
    }

    setIsSubmitting(true);
    setApiError(null);

    try {
      const licensesPayload = (data.licenses ?? []).filter(
        (l) => l.licenseNumber || l.licenseType || l.licenseExpiration,
      );
      const primaryLicense = data.licenses?.[0] ?? {
        licenseNumber: '',
        licenseType: '',
        licenseExpiration: '',
      };

      const educationsPayload = (() => {
        const f = (data.educations ?? []).filter(
          (e) => e.degree || e.institution || e.fieldOfStudy || e.yearGraduated,
        );
        return f.length ? f : undefined;
      })();
      const certificationsPayload = (() => {
        const f = (data.certifications ?? []).filter(
          (c) =>
            c.certificationName ||
            c.issuingOrganization ||
            c.certificationNumber ||
            c.issueDate ||
            c.expiryDate,
        );
        return f.length ? f : undefined;
      })();

      const serviceTypesPayload =
        showServiceTypes && allocations.length > 0
          ? allocations.map((r) => r.serviceCodeId).filter(Boolean)
          : undefined;
      const sessionModesPayload =
        showServiceTypes && allocations.length > 0
          ? [...new Set(allocations.flatMap((r) => r.activeModalities))]
          : undefined;

      if (isCreate) {
        const res = await providersService.create({
          userId: data.linkedUserId || undefined,
          title: data.title || undefined,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone || undefined,
          workPhone: data.workPhone || undefined,
          licenseNumber: primaryLicense.licenseNumber || undefined,
          licenseTypeValue: primaryLicense.licenseType || undefined,
          licenses: licensesPayload.length > 0 ? licensesPayload : undefined,
          providerTypeValue: data.providerTypeValue || undefined,
          specializations: selectedSpecialties,
          specializationNotes: data.specializationNotes || undefined,
          bio: data.bio || undefined,
          providerStatus: data.providerStatus ?? 'full_time',
          personnelId: data.personnelId || undefined,
          team: data.team || undefined,
          serviceTypes: serviceTypesPayload,
          sessionModes: sessionModesPayload,
          languages: selectedLanguages.length > 0 ? selectedLanguages : undefined,
          startDate: data.startDate || undefined,
          endDate: data.endDate || undefined,
          educations: educationsPayload,
          certifications: certificationsPayload,
        } as Record<string, unknown>);

        const newId = res.data?.data?.id;
        addToast({
          type: 'success',
          title: 'Provider added',
          message: 'Provider has been created successfully.',
        });
        router.push(newId ? `/dashboard/providers/${newId}` : '/dashboard/providers');
      } else {
        await providersService.update(providerId!, {
          title: data.title || undefined,
          phone: data.phone || undefined,
          workPhone: data.workPhone || undefined,
          licenseNumber: shouldShowLicenses ? primaryLicense.licenseNumber || undefined : null,
          licenseTypeValue: shouldShowLicenses ? primaryLicense.licenseType || undefined : null,
          licenses: shouldShowLicenses
            ? licensesPayload.length > 0
              ? licensesPayload
              : undefined
            : null,
          providerTypeValue: data.providerTypeValue || undefined,
          specializations: selectedSpecialties,
          specializationNotes: data.specializationNotes || undefined,
          bio: data.bio || undefined,
          providerStatus: data.providerStatus ?? 'full_time',
          personnelId: data.personnelId || undefined,
          team: data.team || undefined,
          serviceTypes: showServiceTypes ? serviceTypesPayload : null,
          sessionModes: showServiceTypes ? sessionModesPayload : null,
          languages: selectedLanguages.length > 0 ? selectedLanguages : undefined,
          startDate: data.startDate || undefined,
          endDate: data.endDate || undefined,
          educations: educationsPayload,
          certifications: certificationsPayload,
        } as Record<string, unknown>);

        addToast({
          type: 'success',
          title: 'Provider updated',
          message: 'Provider details have been saved.',
        });
        router.push(`/dashboard/providers/${providerId}`);
      }
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================================
  // SECTION RENDERERS
  // ============================================================

  // ── 1. User Account ────────────────────────────────────────
  const renderUserAccount = () => {
    if (!isCreate) return null;
    return (
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle>User Account</CardTitle>
          <p className="mt-1 text-sm text-secondary-500">
            Link this provider to an existing user account, or create a new one.
          </p>
          <div className="mt-4 flex gap-1 rounded-xl bg-secondary-100 p-1">
            {(['link', 'create'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setUserMode(m);
                  if (m === 'create') {
                    setValue('linkedUserId', '');
                    setValue('firstName', '');
                    setValue('lastName', '');
                    setValue('email', '');
                  }
                }}
                className={`flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                  userMode === m
                    ? 'bg-ivory text-primary-700 shadow-sm'
                    : 'text-secondary-600 hover:text-secondary-900'
                }`}
              >
                {m === 'link' ? 'Link Existing User' : 'Create New User'}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {userMode === 'link' ? (
            <>
              <NativeSelectField
                label="Select User"
                required
                value={watchedLinkedUserId}
                error={formErrors.linkedUserId?.message}
                onChange={(e) => {
                  const uid = e.target.value;
                  setValue('linkedUserId', uid, { shouldValidate: true });
                  const user = providerUsers.find((u) => u.id === uid);
                  if (user) {
                    setValue('firstName', user.firstName, { shouldValidate: true });
                    setValue('lastName', user.lastName, { shouldValidate: true });
                    setValue('email', user.email, { shouldValidate: true });
                  } else {
                    setValue('firstName', '', { shouldValidate: true });
                    setValue('lastName', '', { shouldValidate: true });
                    setValue('email', '', { shouldValidate: true });
                  }
                }}
                disabled={isLoadingUsers}
              >
                <option value="" disabled>
                  {isLoadingUsers
                    ? 'Loading users…'
                    : providerUsers.length === 0
                      ? '— No provider users available —'
                      : 'Select a provider user…'}
                </option>
                {providerUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.firstName} {u.lastName} ({u.email})
                  </option>
                ))}
              </NativeSelectField>
              <p className="mt-2 text-xs text-secondary-500">
                Only users flagged as &quot;Is Provider&quot; appear here.
              </p>
            </>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-secondary-600">
                Create a new staff account with the <strong>Provider / Counselor</strong> user type.
                After creation, return here and switch to <strong>Link Existing User</strong>.
              </p>
              <Button asChild variant="outline" className="w-full sm:w-auto">
                <Link href="/dashboard/users/invite?userType=provider">
                  <svg
                    className="mr-2 h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  Create New Provider User
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  // ── 2. Personal Information ────────────────────────────────
  const renderPersonalInfo = () => {
    if (isView && provider) {
      const p = provider;
      return (
        <Section title="Personal Information">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ReadField label="Title">{TITLE_LABEL[p.title ?? ''] ?? '—'}</ReadField>
            <div />
            <ReadField label="First Name">{p.firstName}</ReadField>
            <ReadField label="Last Name">{p.lastName}</ReadField>
            <div className="sm:col-span-2">
              <ReadField label="Email">
                <a
                  href={`mailto:${p.email}`}
                  className="break-all font-medium text-primary-600 hover:underline"
                >
                  {p.email}
                </a>
              </ReadField>
            </div>
            <ReadField label="Personal / Mobile Phone">
              {p.phone ? (
                <a href={`tel:${p.phone}`} className="text-primary-600 hover:underline">
                  +63 {formatMobile(e164ToLocal(p.phone))}
                </a>
              ) : (
                <span className="font-normal text-secondary-400">Not provided</span>
              )}
            </ReadField>
            <ReadField label="Work Phone">
              {p.workPhone ? (
                <a href={`tel:${p.workPhone}`} className="text-primary-600 hover:underline">
                  +63 {formatMobile(e164ToLocal(p.workPhone))}
                </a>
              ) : (
                <span className="font-normal text-secondary-400">Not provided</span>
              )}
            </ReadField>
            {p.bio && (
              <div className="sm:col-span-2">
                <ReadField label="Bio">
                  <p className="whitespace-pre-wrap font-normal">{p.bio}</p>
                </ReadField>
              </div>
            )}
          </div>
        </Section>
      );
    }

    const nameLocked = isCreate ? !!watchedLinkedUserId : true;
    const lockedClass =
      'cursor-default bg-secondary-50 text-secondary-600 hover:border-secondary-200 focus-visible:border-secondary-200 focus-visible:ring-0';

    return (
      <Section title="Personal Information">
        {isEdit && (
          <p className="mb-4 flex items-center gap-2 rounded-xl border-2 border-secondary-100 bg-secondary-50 px-4 py-3 text-sm text-secondary-500">
            <Lock size={16} className="flex-shrink-0 text-secondary-400" />
            Name and email are managed via the linked user account and cannot be edited here.
          </p>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <NativeSelectField label="Title" {...register('title')}>
            <option value="">Select title</option>
            {TITLE_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </NativeSelectField>
          <div />

          {/* Name / email — populated from linked user on create, read-only on edit */}
          {nameLocked ? (
            <>
              <Input
                label="First Name"
                {...register('firstName')}
                readOnly
                disabled={isCreate && !watchedLinkedUserId}
                className={lockedClass}
                action={
                  isCreate && watchedLinkedUserId ? (
                    <Lock size={14} className="text-secondary-400" aria-hidden />
                  ) : undefined
                }
                error={formErrors.firstName?.message}
              />
              <Input
                label="Last Name"
                {...register('lastName')}
                readOnly
                disabled={isCreate && !watchedLinkedUserId}
                className={lockedClass}
                action={
                  isCreate && watchedLinkedUserId ? (
                    <Lock size={14} className="text-secondary-400" aria-hidden />
                  ) : undefined
                }
                error={formErrors.lastName?.message}
              />
              <Input
                label="Email"
                type="email"
                {...register('email')}
                readOnly
                disabled={isCreate && !watchedLinkedUserId}
                className={`sm:col-span-2 ${lockedClass}`}
                action={
                  isCreate && watchedLinkedUserId ? (
                    <Lock size={14} className="text-secondary-400" aria-hidden />
                  ) : undefined
                }
                error={formErrors.email?.message}
              />
            </>
          ) : (
            <>
              <Input
                label="First Name"
                required
                placeholder="Select a user above first"
                disabled
                {...register('firstName')}
              />
              <Input
                label="Last Name"
                required
                placeholder="Select a user above first"
                disabled
                {...register('lastName')}
              />
              <Input
                label="Email"
                type="email"
                required
                placeholder="Select a user above first"
                disabled
                {...register('email')}
                className="sm:col-span-2"
              />
            </>
          )}

          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <PhoneInput
                label="Personal / Mobile Phone"
                value={field.value ?? ''}
                onChange={field.onChange}
                hint="Provider's personal mobile number"
                validateOnChange
              />
            )}
          />
          <Controller
            control={control}
            name="workPhone"
            render={({ field }) => (
              <PhoneInput
                label="Work Phone"
                value={field.value ?? ''}
                onChange={field.onChange}
                hint="Office or clinic landline / work mobile"
                validateOnChange
              />
            )}
          />

          <div className="sm:col-span-2">
            <Textarea
              label="Bio"
              rows={3}
              placeholder="Brief bio or professional summary..."
              {...register('bio')}
            />
          </div>
        </div>
      </Section>
    );
  };

  // ── 3. Employment Details ──────────────────────────────────
  const renderEmploymentDetails = () => {
    if (isView && provider) {
      const p = provider;
      return (
        <Section title="Employment Details">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ReadField label="Provider Type">
              {p.providerTypeValue ? resolveProviderType(p.providerTypeValue) : '—'}
            </ReadField>
            <ReadField label="Provider Status">{resolveProviderStatus(p.providerStatus)}</ReadField>
            <ReadField label="Personnel ID">{p.personnelId ?? '—'}</ReadField>
            <ReadField label="Team">{p.team ?? '—'}</ReadField>
            <ReadField label="Start Date">{fmtDate(p.startDate)}</ReadField>
            <ReadField label="End Date">{p.endDate ? fmtDate(p.endDate) : 'Ongoing'}</ReadField>
          </div>
        </Section>
      );
    }

    return (
      <Section title="Employment Details">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="providerTypeValue"
            render={({ field }) => (
              <ReferenceSelect
                category="provider_type"
                label="Provider Type"
                required
                value={field.value ?? ''}
                onValueChange={field.onChange}
                error={formErrors.providerTypeValue?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="providerStatus"
            render={({ field }) => (
              <ReferenceSelect
                category="provider_status"
                label="Provider Status"
                name="providerStatus"
                required
                value={field.value ?? ''}
                onValueChange={field.onChange}
                error={formErrors.providerStatus?.message}
              />
            )}
          />
          <Input label="Personnel ID" placeholder="EMP-001" {...register('personnelId')} />
          <Input label="Team" placeholder="Clinical Team A" {...register('team')} />
          <Input label="Start Date" type="date" {...register('startDate')} />
          <Input label="End Date" type="date" {...register('endDate')} />
        </div>
      </Section>
    );
  };

  // ── 4. Licenses ────────────────────────────────────────────
  const renderLicenses = () => {
    if (isView && provider) {
      const p = provider;
      const list =
        (p.licenses ?? []).length > 0
          ? (p.licenses ?? [])
          : p.licenseNumber
            ? [
                {
                  licenseNumber: p.licenseNumber,
                  licenseType: p.licenseTypeValue ?? undefined,
                  licenseExpiration: undefined as string | undefined,
                },
              ]
            : [];

      // License expiry alerts — only for full-time providers with licenses
      const expiryAlerts =
        p.providerStatus === 'full_time' && list.length > 0
          ? getLicenseExpiryAlerts(list)
          : [];

      return (
        <Section title="Licenses">
          <LicenseExpiryBanner alerts={expiryAlerts} resolveLicenseType={resolveLicenseType} />
          {list.length > 0 ? (
            <div className="space-y-4">
              {list.map((lic, i) => {
                // Per-license expiry styling
                const days = lic.licenseExpiration
                  ? daysUntilExpiry(lic.licenseExpiration)
                  : null;
                const isExpired = days !== null && days < 0;
                const isCritical = days !== null && days >= 0 && days <= 30;
                const borderClass = isExpired
                  ? 'border-danger-300 bg-danger-50/30'
                  : isCritical
                    ? 'border-warning-300 bg-warning-50/30'
                    : 'border-secondary-100';

                return (
                  <div key={i} className={`rounded-xl border-2 p-4 ${borderClass}`}>
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                        License {i + 1}
                      </p>
                      {isExpired && (
                        <Badge variant="danger">Expired</Badge>
                      )}
                      {isCritical && (
                        <Badge variant="warning">Expiring Soon</Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <ReadField label="License Number">{lic.licenseNumber || '—'}</ReadField>
                      <ReadField label="License Type">
                        {lic.licenseType ? resolveLicenseType(lic.licenseType) : '—'}
                      </ReadField>
                      {lic.licenseExpiration && (
                        <ReadField label="Expiration">{fmtDate(lic.licenseExpiration)}</ReadField>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-secondary-400">No license information provided</p>
          )}
        </Section>
      );
    }

    if (!shouldShowLicenses) return null;

    return (
      <Section title="Licenses">
        <div className="flex flex-col gap-4">
          {licenseFields.map((field, index) => (
            <div key={field.id} className="rounded-xl border-2 border-secondary-100 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                  License {index + 1}
                </p>
                {index > 0 && (
                  <RemoveBtn
                    onClick={() => removeLicense(index)}
                    label={`Remove license ${index + 1}`}
                  />
                )}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="License Number"
                  placeholder="LIC-123456"
                  required={index === 0 && (isFullTime || isLinkedUserEapCounselor)}
                  hint={
                    index === 0 && (isFullTime || isLinkedUserEapCounselor)
                      ? 'Required for full-time providers and EAP Counselors'
                      : 'State-issued license number'
                  }
                  {...register(`licenses.${index}.licenseNumber`)}
                  error={index === 0 ? formErrors.licenses?.[0]?.licenseNumber?.message : undefined}
                />
                <Controller
                  control={control}
                  name={`licenses.${index}.licenseType`}
                  render={({ field: f }) => (
                    <ReferenceSelect
                      category="license_type"
                      label="License Type"
                      required={index === 0 && (isFullTime || isLinkedUserEapCounselor)}
                      value={f.value ?? ''}
                      onValueChange={f.onChange}
                      error={
                        index === 0 ? formErrors.licenses?.[0]?.licenseType?.message : undefined
                      }
                    />
                  )}
                />
                <Input
                  label="License Expiration"
                  type="date"
                  required={index === 0 && isFullTime}
                  hint={index === 0 && isFullTime ? 'Required for full-time providers' : undefined}
                  {...register(`licenses.${index}.licenseExpiration`)}
                  error={
                    index === 0 ? formErrors.licenses?.[0]?.licenseExpiration?.message : undefined
                  }
                />
              </div>
            </div>
          ))}
          {licenseFields.length < 5 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                appendLicense({ licenseNumber: '', licenseType: '', licenseExpiration: '' })
              }
              className="self-start"
            >
              + Add Another License
            </Button>
          )}
        </div>
      </Section>
    );
  };

  // ── 5. Educational Background ──────────────────────────────
  const renderEducation = () => {
    if (isView && provider) {
      const list = provider.educations ?? [];
      return (
        <Section title="Educational Background">
          {list.length > 0 ? (
            <div className="space-y-4">
              {list.map((edu, i) => (
                <div key={i} className="rounded-xl border-2 border-secondary-100 p-4">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                    Education {i + 1}
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <ReadField label="Degree / Credential">{edu.degree || '—'}</ReadField>
                    <ReadField label="Institution / School">{edu.institution || '—'}</ReadField>
                    <ReadField label="Field of Study">{edu.fieldOfStudy || '—'}</ReadField>
                    <ReadField label="Year Graduated">{edu.yearGraduated || '—'}</ReadField>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-secondary-400">No educational background provided</p>
          )}
        </Section>
      );
    }

    return (
      <Section title="Educational Background">
        <div className="flex flex-col gap-4">
          {educationFields.map((field, index) => (
            <div key={field.id} className="rounded-xl border-2 border-secondary-100 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                  Education {index + 1}
                </p>
                {index > 0 && (
                  <RemoveBtn
                    onClick={() => removeEducation(index)}
                    label={`Remove education ${index + 1}`}
                  />
                )}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Degree / Credential"
                  placeholder="Master of Science in Psychology"
                  {...register(`educations.${index}.degree`)}
                />
                <Input
                  label="Institution / School"
                  placeholder="University of the Philippines"
                  {...register(`educations.${index}.institution`)}
                />
                <Input
                  label="Field of Study"
                  placeholder="Clinical Psychology"
                  {...register(`educations.${index}.fieldOfStudy`)}
                />
                <Input
                  label="Year Graduated"
                  type="number"
                  placeholder="2018"
                  min="1950"
                  max="2099"
                  {...register(`educations.${index}.yearGraduated`)}
                />
              </div>
            </div>
          ))}
          {educationFields.length < 5 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                appendEducation({
                  degree: '',
                  institution: '',
                  fieldOfStudy: '',
                  yearGraduated: '',
                })
              }
              className="self-start"
            >
              + Add Education
            </Button>
          )}
        </div>
      </Section>
    );
  };

  // ── 6. Certifications ─────────────────────────────────────
  const renderCertifications = () => {
    if (isView && provider) {
      const list = provider.certifications ?? [];
      return (
        <Section title="Certifications">
          {list.length > 0 ? (
            <div className="space-y-4">
              {list.map((cert, i) => (
                <div key={i} className="rounded-xl border-2 border-secondary-100 p-4">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                    Certification {i + 1}
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <ReadField label="Certification Name">
                      {cert.certificationName || '—'}
                    </ReadField>
                    <ReadField label="Issuing Organization">
                      {cert.issuingOrganization || '—'}
                    </ReadField>
                    <div className="sm:col-span-2">
                      <ReadField label="Certification Number">
                        {cert.certificationNumber || '—'}
                      </ReadField>
                    </div>
                    <ReadField label="Issue Date">{fmtDate(cert.issueDate)}</ReadField>
                    <ReadField label="Expiry Date">{fmtDate(cert.expiryDate)}</ReadField>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-secondary-400">No certifications provided</p>
          )}
        </Section>
      );
    }

    return (
      <Section title="Certifications">
        <div className="flex flex-col gap-4">
          {certFields.map((field, index) => (
            <div key={field.id} className="rounded-xl border-2 border-secondary-100 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                  Certification {index + 1}
                </p>
                {index > 0 && (
                  <RemoveBtn
                    onClick={() => removeCertification(index)}
                    label={`Remove certification ${index + 1}`}
                  />
                )}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Certification Name"
                  placeholder="e.g. Licensed Psychologist"
                  {...register(`certifications.${index}.certificationName`)}
                />
                <Input
                  label="Issuing Organization"
                  placeholder="e.g. Professional Regulation Commission"
                  {...register(`certifications.${index}.issuingOrganization`)}
                />
                <Input
                  label="Certification Number"
                  placeholder="e.g. PRC-00123"
                  {...register(`certifications.${index}.certificationNumber`)}
                  className="sm:col-span-2"
                />
                <Input
                  label="Issue Date"
                  type="date"
                  {...register(`certifications.${index}.issueDate`)}
                />
                <Input
                  label="Expiry Date"
                  type="date"
                  {...register(`certifications.${index}.expiryDate`)}
                />
              </div>
            </div>
          ))}
          {certFields.length < 5 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                appendCertification({
                  certificationName: '',
                  issuingOrganization: '',
                  certificationNumber: '',
                  issueDate: '',
                  expiryDate: '',
                })
              }
              className="self-start"
            >
              + Add Certification
            </Button>
          )}
        </div>
      </Section>
    );
  };

  // ── 7. Specializations & Languages ────────────────────────
  const renderSpecializationsAndLanguages = () => {
    if (isView && provider) {
      const p = provider;
      return (
        <Section title="Specializations & Languages">
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-sm text-secondary-500">Specializations</p>
              <div className="flex flex-wrap gap-2">
                {(p.specializations ?? []).length > 0 ? (
                  (p.specializations ?? []).map((s) => (
                    <Badge key={s} variant="secondary">
                      {resolveSpecialization(s)}
                    </Badge>
                  ))
                ) : (
                  <p className="text-sm text-secondary-400">No specializations listed</p>
                )}
              </div>
            </div>
            {p.specializationNotes && (
              <div>
                <p className="mb-1 text-sm text-secondary-500">Specialization Notes</p>
                <p className="text-sm text-secondary-900">{p.specializationNotes}</p>
              </div>
            )}
            <div>
              <p className="mb-2 text-sm text-secondary-500">Languages</p>
              <div className="flex flex-wrap gap-2">
                {(p.languages ?? []).length > 0 ? (
                  (p.languages ?? []).map((l) => (
                    <Badge key={l} variant="info">
                      {resolveLanguage(l)}
                    </Badge>
                  ))
                ) : (
                  <p className="text-sm text-secondary-400">No languages listed</p>
                )}
              </div>
            </div>
          </div>
        </Section>
      );
    }

    return (
      <Section title="Specializations & Languages">
        <div className="flex flex-col gap-4">
          <ReferenceMultiSelect
            category="specialization"
            selected={selectedSpecialties}
            onChange={setSelectedSpecialties}
            hint="Select all areas of specialization"
          />
          <Textarea
            label="Specialization Notes"
            rows={2}
            placeholder="Additional notes on specializations"
            hint="Free-text notes about specializations (max 500 chars)"
            maxLength={500}
            {...register('specializationNotes')}
          />
          <ReferenceMultiSelect
            category="language"
            label="Languages"
            selected={selectedLanguages}
            onChange={setSelectedLanguages}
            hint="Select all languages the provider can conduct sessions in"
          />
        </div>
      </Section>
    );
  };

  // ── 8. Service Types (conditional) ────────────────────────
  const renderServiceTypes = () => {
    if (!showServiceTypes) return null;

    if (isView && provider) {
      return (
        <Section title="Service Types">
          <ServiceTypeNames ids={provider.serviceTypes ?? []} />
        </Section>
      );
    }

    return (
      <Section
        title="Service Types"
        required
        description="Required for part-time and consultant providers. Add the services this provider delivers and configure rates per modality."
      >
        <ServiceTypeAllocationBuilder
          allocations={allocations}
          serviceCodes={serviceCodes}
          modalityItems={modalityItems}
          onChange={setAllocations}
          priceRequired
          showBilling={false}
          showSessions={false}
        />
      </Section>
    );
  };

  // ============================================================
  // RENDER
  // ============================================================

  const sections = (
    <>
      {renderUserAccount()}
      {renderPersonalInfo()}
      {renderEmploymentDetails()}
      {renderLicenses()}
      {renderEducation()}
      {renderCertifications()}
      {renderSpecializationsAndLanguages()}
      {renderServiceTypes()}
    </>
  );

  // View mode — no form wrapper
  if (isView) {
    return <div>{sections}</div>;
  }

  // Create / Edit — wrap in form
  return (
    <>
      {apiError && (
        <div role="alert" className="mb-6 rounded-xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{apiError}</p>
        </div>
      )}
      <form ref={formRef} noValidate onSubmit={handleSubmit(onSubmit, onValidationError)}>
        {sections}
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href={isCreate ? '/dashboard/providers' : `/dashboard/providers/${providerId}`}>
              Cancel
            </Link>
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            loadingText={isCreate ? 'Creating...' : 'Saving...'}
          >
            {isCreate ? 'Add Provider' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </>
  );
}
