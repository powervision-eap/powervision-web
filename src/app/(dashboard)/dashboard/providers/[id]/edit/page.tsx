'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  PhoneInput,
  Textarea,
  PageHeader,
  NativeSelectField,
  ReferenceSelect,
  ReferenceMultiSelect,
  ServiceTypeAllocationBuilder,
} from '@/components/ui';
import type { AllocationRow } from '@/components/ui';
import {
  providersService,
  usersService,
  serviceCodesService,
  referenceDataService,
} from '@/lib/services';
import type { ServiceCode } from '@/lib/services/service-codes';
import type { ReferenceItem } from '@/lib/services/reference-data';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';

type LicenseEntry = { licenseNumber: string; licenseType: string; licenseExpiration: string };
type EducationEntry = {
  degree: string;
  institution: string;
  fieldOfStudy: string;
  yearGraduated: string;
};
type CertificationEntry = {
  certificationName: string;
  issuingOrganization: string;
  certificationNumber: string;
  issueDate: string;
  expiryDate: string;
};

export default function EditProviderPage() {
  const params = useParams();
  const providerId = params.id as string;
  const router = useRouter();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isEapCounselor, setIsEapCounselor] = useState(false);
  // License section visibility — true when provider already has a license OR is EAP Counselor
  const [showLicenseForm, setShowLicenseForm] = useState(false);

  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [workPhone, setWorkPhone] = useState('');
  const [providerType, setProviderType] = useState('');

  // Up to 5 licenses — mirrors the create form pattern
  const [licenses, setLicenses] = useState<LicenseEntry[]>([
    { licenseNumber: '', licenseType: '', licenseExpiration: '' },
  ]);
  const [licenseKeys, setLicenseKeys] = useState<string[]>(() => [crypto.randomUUID()]);

  const addLicense = () => {
    if (licenses.length >= 5) return;
    setLicenses((prev) => [...prev, { licenseNumber: '', licenseType: '', licenseExpiration: '' }]);
    setLicenseKeys((prev) => [...prev, crypto.randomUUID()]);
  };

  const removeLicense = (index: number) => {
    if (index === 0) return;
    setLicenses((prev) => prev.filter((_, i) => i !== index));
    setLicenseKeys((prev) => prev.filter((_, i) => i !== index));
  };

  const updateLicense = (index: number, field: keyof LicenseEntry, value: string) => {
    setLicenses((prev) =>
      prev.map((entry, i) => (i === index ? { ...entry, [field]: value } : entry)),
    );
  };
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedDialects, setSelectedDialects] = useState<string[]>([]);
  const [bio, setBio] = useState('');
  const [maxCaseload, setMaxCaseload] = useState('');
  const [providerStatus, setProviderStatus] = useState('active');
  const [personnelId, setPersonnelId] = useState('');
  const [team, setTeam] = useState('');
  const [specializationNotes, setSpecializationNotes] = useState('');
  // Service type allocations — replaces old multi-selects for categories/types/modality
  const [allocations, setAllocations] = useState<AllocationRow[]>([]);
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);
  const [modalityItems, setModalityItems] = useState<ReferenceItem[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Up to 5 education entries
  const [educations, setEducations] = useState<EducationEntry[]>([
    { degree: '', institution: '', fieldOfStudy: '', yearGraduated: '' },
  ]);
  // Stable keys prevent React from reusing DOM nodes by position when entries are removed
  // (same pattern as certKeys for certifications directly below)
  const [eduKeys, setEduKeys] = useState<string[]>(() => [crypto.randomUUID()]);

  const addEducation = () => {
    if (educations.length >= 5) return;
    setEducations((prev) => [
      ...prev,
      { degree: '', institution: '', fieldOfStudy: '', yearGraduated: '' },
    ]);
    setEduKeys((prev) => [...prev, crypto.randomUUID()]);
  };

  const removeEducation = (index: number) => {
    if (index === 0) return;
    setEducations((prev) => prev.filter((_, i) => i !== index));
    setEduKeys((prev) => prev.filter((_, i) => i !== index));
  };

  const updateEducation = (index: number, field: keyof EducationEntry, value: string) => {
    setEducations((prev) =>
      prev.map((entry, i) => (i === index ? { ...entry, [field]: value } : entry)),
    );
  };

  // Up to 5 certification entries
  const [certifications, setCertifications] = useState<CertificationEntry[]>([
    {
      certificationName: '',
      issuingOrganization: '',
      certificationNumber: '',
      issueDate: '',
      expiryDate: '',
    },
  ]);
  // Stable keys prevent React from reusing DOM nodes by position when entries are removed
  const [certKeys, setCertKeys] = useState<string[]>(() => [crypto.randomUUID()]);

  const addCertification = () => {
    if (certifications.length >= 5) return;
    setCertifications((prev) => [
      ...prev,
      {
        certificationName: '',
        issuingOrganization: '',
        certificationNumber: '',
        issueDate: '',
        expiryDate: '',
      },
    ]);
    setCertKeys((prev) => [...prev, crypto.randomUUID()]);
  };

  const removeCertification = (index: number) => {
    if (index === 0) return;
    setCertifications((prev) => prev.filter((_, i) => i !== index));
    setCertKeys((prev) => prev.filter((_, i) => i !== index));
  };

  const updateCertification = (index: number, field: keyof CertificationEntry, value: string) => {
    setCertifications((prev) =>
      prev.map((entry, i) => (i === index ? { ...entry, [field]: value } : entry)),
    );
  };

  // Fetch existing provider and pre-fill form
  useEffect(() => {
    let cancelled = false;
    const fetchProvider = async () => {
      try {
        const res = await providersService.getById(providerId);
        const p = res.data.data;
        // Fetch linked user role in parallel with state updates — failure is non-fatal
        // (license fields simply remain optional if the user lookup fails)
        const userRes = await usersService.getById(p.userId).catch(() => null);
        if (!cancelled) {
          // Business-domain check (not RBAC): determines whether to show the license form
          // for this provider's linked user. Uses roleEntity.name (DB-driven source of truth).
          // Legacy role string fallback removed — all users have roleEntity populated since
          // the RBAC migration.
          const linkedUser = userRes?.data?.data;
          const eap = linkedUser?.roleEntity?.name === 'EAPCounseling_Counselor';
          setIsEapCounselor(eap);
          // Auto-expand if provider already has saved license data OR is EAP Counselor
          const hasExistingLicense = !!(
            p.licenseNumber || p.licenses?.some((l) => l.licenseNumber || l.licenseType)
          );
          setShowLicenseForm(eap || hasExistingLicense);
          setFirstName(p.firstName);
          setLastName(p.lastName);
          setEmail(p.email);
          setPhone(p.phone ?? '');
          setWorkPhone(p.workPhone ?? '');
          setProviderType(p.providerTypeValue ?? '');
          // Pre-fill licenses — use the licenses array if available, fall back to legacy single fields
          if (p.licenses && p.licenses.length > 0) {
            setLicenses(
              p.licenses.map((l) => ({
                licenseNumber: l.licenseNumber ?? '',
                licenseType: l.licenseType ?? '',
                licenseExpiration: l.licenseExpiration ?? '',
              })),
            );
            setLicenseKeys(p.licenses.map(() => crypto.randomUUID()));
          } else {
            setLicenses([
              {
                licenseNumber: p.licenseNumber ?? '',
                licenseType: p.licenseTypeValue ?? '',
                licenseExpiration: '',
              },
            ]);
            setLicenseKeys([crypto.randomUUID()]);
          }
          setSelectedSpecialties(p.specializations ?? []);
          setSelectedLanguages(p.languages ?? []);
          setSelectedDialects(p.dialects ?? []);
          setBio(p.bio ?? '');
          setMaxCaseload(
            p.maxCaseload !== null && p.maxCaseload !== undefined ? String(p.maxCaseload) : '',
          );
          setProviderStatus(p.providerStatus ?? 'active');
          setPersonnelId(p.personnelId ?? '');
          setTeam(p.team ?? '');
          setSpecializationNotes(p.specializationNotes ?? '');
          // Reconstruct allocations from saved serviceTypes + sessionModes.
          // Price/billing data is not stored per-provider yet — rows default to plan billing.
          if (p.serviceTypes && p.serviceTypes.length > 0) {
            const savedModalities = p.sessionModes ?? ['face_to_face', 'online'];
            setAllocations(
              p.serviceTypes.map((scId) => ({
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
          // Use .slice(0, 10) to normalise full ISO timestamps to YYYY-MM-DD for
          // the date input (backend may return "2024-06-15T00:00:00.000Z")
          setStartDate((p.startDate ?? '').slice(0, 10));
          setEndDate((p.endDate ?? '').slice(0, 10));
          // Pre-fill educations — normalise optional API fields to empty strings for form state
          if (p.educations && p.educations.length > 0) {
            setEducations(
              p.educations.map((edu) => ({
                degree: edu.degree ?? '',
                institution: edu.institution ?? '',
                fieldOfStudy: edu.fieldOfStudy ?? '',
                yearGraduated: edu.yearGraduated ?? '',
              })),
            );
            setEduKeys(p.educations.map(() => crypto.randomUUID()));
          }
          // Pre-fill certifications — normalise optional API fields to empty strings for form state
          if (p.certifications && p.certifications.length > 0) {
            setCertifications(
              p.certifications.map((cert) => ({
                certificationName: cert.certificationName ?? '',
                issuingOrganization: cert.issuingOrganization ?? '',
                certificationNumber: cert.certificationNumber ?? '',
                issueDate: cert.issueDate ?? '',
                expiryDate: cert.expiryDate ?? '',
              })),
            );
            setCertKeys(p.certifications.map(() => crypto.randomUUID()));
          }
        }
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

  // Load service codes and modality reference data for the allocation builder
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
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
        // Non-fatal — allocation builder shows empty dropdown
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  // firstName / lastName / email come from the linked user record and are read-only on this
  // form — they can only be changed via user account management.

  // Required-field errors — only shown after first submit attempt
  const providerTypeError = submitted && !providerType ? 'Provider type is required' : undefined;
  const licenseNumberError =
    submitted && isEapCounselor && showLicenseForm && !licenses[0]?.licenseNumber
      ? 'License number is required for EAP Counselors'
      : undefined;
  const licenseTypeError =
    submitted && isEapCounselor && showLicenseForm && !licenses[0]?.licenseType
      ? 'License type is required for EAP Counselors'
      : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const hasErrors =
      !providerType ||
      (isEapCounselor &&
        showLicenseForm &&
        (!licenses[0]?.licenseNumber || !licenses[0]?.licenseType));
    if (hasErrors) {
      onValidationError();
      return;
    }
    setIsSubmitting(true);
    setError(null);

    try {
      await providersService.update(providerId, {
        // firstName / lastName / email are read-only — owned by the user table, not updated here
        phone: phone || undefined,
        workPhone: workPhone || undefined,
        // Only include license data when the section is shown (EAP Counselor or opted-in).
        // Explicitly send null when the user removed the license so the backend clears it.
        licenseNumber: showLicenseForm ? licenses[0]?.licenseNumber || undefined : null,
        licenseTypeValue: showLicenseForm ? licenses[0]?.licenseType || undefined : null,
        licenses: showLicenseForm
          ? (() => {
              const f = licenses.filter(
                (l) => l.licenseNumber || l.licenseType || l.licenseExpiration,
              );
              return f.length ? f : undefined;
            })()
          : null,
        providerTypeValue: providerType || undefined,
        specializations: selectedSpecialties,
        specializationNotes: specializationNotes || undefined,
        // languages is not yet persisted by the backend (no languages column in the
        // providers entity / DTO).  Include once the backlog item lands.
        bio: bio || undefined,
        maxCaseload: maxCaseload ? parseInt(maxCaseload, 10) : undefined,
        providerStatus,
        personnelId: personnelId || undefined,
        team: team || undefined,
        // Map allocations → flat arrays the backend supports.
        // billingType/sessionLimit/unlimited are initialised in every AllocationRow but are
        // never written or read here — UI is hidden via showBilling={false} showSessions={false}.
        serviceTypes:
          allocations.length > 0
            ? allocations.map((r) => r.serviceCodeId).filter(Boolean)
            : undefined,
        sessionModes:
          allocations.length > 0
            ? [...new Set(allocations.flatMap((r) => r.activeModalities))]
            : undefined,
        languages: selectedLanguages.length > 0 ? selectedLanguages : undefined,
        dialects: selectedDialects.length > 0 ? selectedDialects : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        // Coerce empty-filter result to undefined so the backend receives no key
        // rather than `educations: []`, which would silently drift null → [] in the DB.
        educations: (() => {
          const f = educations.filter(
            (edu) => edu.degree || edu.institution || edu.fieldOfStudy || edu.yearGraduated,
          );
          return f.length ? f : undefined;
        })(),
        certifications: (() => {
          const f = certifications.filter(
            (c) =>
              c.certificationName ||
              c.issuingOrganization ||
              c.certificationNumber ||
              c.issueDate ||
              c.expiryDate,
          );
          return f.length ? f : undefined;
        })(),
      } as Record<string, unknown>);
      addToast({
        type: 'success',
        title: 'Provider updated',
        message: 'Provider details have been saved.',
      });
      router.push(`/dashboard/providers/${providerId}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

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

  if (loadError) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{loadError}</p>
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
          { label: `${firstName} ${lastName}`, href: `/dashboard/providers/${providerId}` },
          { label: 'Edit' },
        ]}
      />

      {error && (
        <div className="mb-6 rounded-xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{error}</p>
        </div>
      )}

      <form ref={formRef} noValidate onSubmit={handleSubmit}>
        {/* Personal Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Read-only notice — these fields are sourced from the linked user account */}
            <p className="mb-4 flex items-center gap-2 rounded-xl border-2 border-secondary-100 bg-secondary-50 px-4 py-3 text-sm text-secondary-500">
              <svg
                className="h-4 w-4 flex-shrink-0 text-secondary-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              Name and email are managed via the linked user account and cannot be edited here.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="First Name"
                value={firstName}
                readOnly
                className="cursor-default bg-secondary-50 text-secondary-600 hover:border-secondary-200 focus-visible:border-secondary-200 focus-visible:ring-0"
              />
              <Input
                label="Last Name"
                value={lastName}
                readOnly
                className="cursor-default bg-secondary-50 text-secondary-600 hover:border-secondary-200 focus-visible:border-secondary-200 focus-visible:ring-0"
              />
              <Input
                label="Email"
                type="email"
                value={email}
                readOnly
                className="cursor-default bg-secondary-50 text-secondary-600 hover:border-secondary-200 focus-visible:border-secondary-200 focus-visible:ring-0"
              />
              <div className="grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-2">
                <PhoneInput
                  label="Personal / Mobile Phone"
                  name="phone"
                  value={phone}
                  onChange={setPhone}
                  hint="Provider's personal mobile number"
                  validateOnChange
                />
                <PhoneInput
                  label="Work Phone"
                  name="workPhone"
                  value={workPhone}
                  onChange={setWorkPhone}
                  hint="Office or clinic landline / work mobile"
                  validateOnChange
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Professional Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Professional Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <ReferenceSelect
                  category="provider_type"
                  label="Provider Type"
                  required
                  value={providerType}
                  onValueChange={setProviderType}
                  error={providerTypeError}
                />
              </div>

              {/* ── License section ─────────────────────────────────────────────────
                  EAP Counselors: always visible, fields are required.
                  All other roles: collapsed by default ("No License"); auto-expanded
                  when the provider already has saved license data.
              ─────────────────────────────────────────────────────────────────── */}
              {!isEapCounselor && !showLicenseForm ? (
                /* Collapsed state — non-EAP default */
                <div className="flex items-center justify-between rounded-xl border-2 border-dashed border-secondary-200 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-secondary-500">No license</span>
                    <span className="rounded-full bg-secondary-100 px-2 py-0.5 text-xs text-secondary-400">
                      Optional for this role
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowLicenseForm(true)}
                  >
                    + Add License
                  </Button>
                </div>
              ) : (
                /* Expanded state — EAP Counselors (required) or opted-in / existing license */
                <>
                  {licenses.map((license, index) => (
                    <div
                      key={licenseKeys[index]}
                      className="rounded-xl border-2 border-secondary-100 p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                          License {index + 1}
                        </p>
                        <div className="flex items-center gap-2">
                          {/* Non-EAP only: allow collapsing back to "No License" on the first entry */}
                          {!isEapCounselor && index === 0 && licenses.length === 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowLicenseForm(false);
                                setLicenses([
                                  { licenseNumber: '', licenseType: '', licenseExpiration: '' },
                                ]);
                                setLicenseKeys([crypto.randomUUID()]);
                              }}
                              className="text-xs text-secondary-400 hover:text-danger-500"
                            >
                              Remove License
                            </button>
                          )}
                          {index > 0 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => removeLicense(index)}
                              aria-label={`Remove license ${index + 1}`}
                            >
                              <svg
                                className="h-4 w-4 text-secondary-400 hover:text-danger-500"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                            </Button>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Input
                          label="License Number"
                          placeholder="LIC-123456"
                          required={index === 0 && isEapCounselor}
                          hint={
                            index === 0 && isEapCounselor
                              ? 'Required for EAP Counselors'
                              : 'State-issued license number'
                          }
                          value={license.licenseNumber}
                          onChange={(e) => updateLicense(index, 'licenseNumber', e.target.value)}
                          error={index === 0 ? licenseNumberError : undefined}
                        />
                        <ReferenceSelect
                          category="license_type"
                          label="License Type"
                          required={index === 0 && isEapCounselor}
                          value={license.licenseType}
                          onValueChange={(val) => updateLicense(index, 'licenseType', val)}
                          error={index === 0 ? licenseTypeError : undefined}
                        />
                        <Input
                          label="License Expiration"
                          type="date"
                          value={license.licenseExpiration}
                          onChange={(e) =>
                            updateLicense(index, 'licenseExpiration', e.target.value)
                          }
                        />
                      </div>
                    </div>
                  ))}

                  {licenses.length < 5 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addLicense}
                      className="self-start"
                    >
                      + Add Another License
                    </Button>
                  )}
                </>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <NativeSelectField
                  label="Provider Status"
                  value={providerStatus}
                  onChange={(e) => setProviderStatus(e.target.value)}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="onboarding">Onboarding</option>
                  <option value="probationary">Probationary</option>
                  <option value="on_leave">On Leave</option>
                  <option value="suspended">Suspended</option>
                  <option value="do_not_assign">Do Not Assign</option>
                  <option value="terminated">Terminated</option>
                  <option value="resigned">Resigned</option>
                  <option value="non_compliant">Non-Compliant</option>
                  <option value="pending_renewal">Pending Renewal</option>
                </NativeSelectField>
                <Input
                  label="Personnel ID"
                  placeholder="EMP-001"
                  value={personnelId}
                  onChange={(e) => setPersonnelId(e.target.value)}
                />
                <Input
                  label="Team"
                  placeholder="Clinical Team A"
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                />
              </div>
            </div>
            {/* end flex-col gap-4 */}
          </CardContent>
        </Card>

        {/* Certifications */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Certifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              {certifications.map((cert, index) => (
                <div key={certKeys[index]} className="rounded-xl border-2 border-secondary-100 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                      Certification {index + 1}
                    </p>
                    {index > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removeCertification(index)}
                        aria-label={`Remove certification ${index + 1}`}
                      >
                        <svg
                          className="h-4 w-4 text-secondary-400 hover:text-danger-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Input
                      label="Certification Name"
                      placeholder="e.g. Licensed Psychologist"
                      value={cert.certificationName}
                      onChange={(e) =>
                        updateCertification(index, 'certificationName', e.target.value)
                      }
                    />
                    <Input
                      label="Issuing Organization"
                      placeholder="e.g. Professional Regulation Commission"
                      value={cert.issuingOrganization}
                      onChange={(e) =>
                        updateCertification(index, 'issuingOrganization', e.target.value)
                      }
                    />
                    <Input
                      label="Certification Number"
                      placeholder="e.g. PRC-00123"
                      value={cert.certificationNumber}
                      onChange={(e) =>
                        updateCertification(index, 'certificationNumber', e.target.value)
                      }
                      className="md:col-span-2"
                    />
                    <Input
                      label="Issue Date"
                      type="date"
                      value={cert.issueDate}
                      onChange={(e) => updateCertification(index, 'issueDate', e.target.value)}
                    />
                    <Input
                      label="Expiry Date"
                      type="date"
                      value={cert.expiryDate}
                      onChange={(e) => updateCertification(index, 'expiryDate', e.target.value)}
                      min={cert.issueDate || undefined}
                    />
                  </div>
                </div>
              ))}

              {certifications.length < 5 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addCertification}
                  className="self-start"
                >
                  + Add Certification
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Educational Background */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Educational Background</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              {educations.map((edu, index) => (
                <div key={eduKeys[index]} className="rounded-xl border-2 border-secondary-100 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                      Education {index + 1}
                    </p>
                    {index > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removeEducation(index)}
                        aria-label={`Remove education ${index + 1}`}
                      >
                        <svg
                          className="h-4 w-4 text-secondary-400 hover:text-danger-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Input
                      label="Degree / Credential"
                      placeholder="Master of Science in Psychology"
                      value={edu.degree}
                      onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                    />
                    <Input
                      label="Institution / School"
                      placeholder="University of the Philippines"
                      value={edu.institution}
                      onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                    />
                    <Input
                      label="Field of Study"
                      placeholder="Clinical Psychology"
                      value={edu.fieldOfStudy}
                      onChange={(e) => updateEducation(index, 'fieldOfStudy', e.target.value)}
                    />
                    <Input
                      label="Year Graduated"
                      type="number"
                      placeholder="2018"
                      min="1950"
                      max="2099"
                      value={edu.yearGraduated}
                      onChange={(e) => updateEducation(index, 'yearGraduated', e.target.value)}
                    />
                  </div>
                </div>
              ))}

              {educations.length < 5 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addEducation}
                  className="self-start"
                >
                  + Add Education
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Capacity & Availability */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Capacity &amp; Availability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Max Caseload"
                type="number"
                placeholder="e.g., 25"
                value={maxCaseload}
                onChange={(e) => setMaxCaseload(e.target.value)}
                hint="Maximum number of active cases"
              />
              <div />
              <Input
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                hint="Provider's engagement or employment start date"
              />
              <Input
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                hint="Provider's engagement end date (leave blank if ongoing)"
                min={startDate ? startDate : undefined}
              />
            </div>
          </CardContent>
        </Card>

        {/* Specialties */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Specialties</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              <ReferenceMultiSelect
                category="specialization"
                selected={selectedSpecialties}
                onChange={setSelectedSpecialties}
                hint="Select all areas of specialization"
              />
              <Textarea
                label="Specialization Notes"
                value={specializationNotes}
                onChange={(e) => setSpecializationNotes(e.target.value)}
                rows={2}
                placeholder="Additional notes on specializations, e.g. 'Specializes in Spanish-speaking minors'"
                hint="Free-text notes about specializations or custom entries (max 500 chars)"
                maxLength={500}
              />
            </div>
          </CardContent>
        </Card>

        {/* Languages & Dialects — backed by configurable reference data */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Languages &amp; Dialects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              <ReferenceMultiSelect
                category="language"
                label="Languages"
                selected={selectedLanguages}
                onChange={setSelectedLanguages}
                hint="Select all languages the provider can conduct sessions in"
              />
              <ReferenceMultiSelect
                category="dialect"
                label="Dialects"
                selected={selectedDialects}
                onChange={setSelectedDialects}
                hint="Select specific dialects or regional variants the provider speaks"
              />
            </div>
          </CardContent>
        </Card>

        {/* Service Types */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Service Types</CardTitle>
          </CardHeader>
          <CardContent>
            <ServiceTypeAllocationBuilder
              allocations={allocations}
              serviceCodes={serviceCodes}
              modalityItems={modalityItems}
              onChange={setAllocations}
              priceRequired={providerType !== 'full_time'}
              showBilling={false}
              showSessions={false}
            />
          </CardContent>
        </Card>

        {/* Bio */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Bio</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              placeholder="Brief bio or professional summary..."
            />
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href={`/dashboard/providers/${providerId}`}>Cancel</Link>
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText="Saving...">
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
