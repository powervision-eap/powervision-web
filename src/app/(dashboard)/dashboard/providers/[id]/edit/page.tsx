'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
import {
  editProviderFormSchema,
  type EditProviderFormData,
} from '@/lib/validators/provider-schemas';

export default function EditProviderPage() {
  const params = useParams();
  const providerId = params.id as string;
  const router = useRouter();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Display-only (read-only) state — not form-submitted fields
  const [displayName, setDisplayName] = useState('');

  // UI-only state
  const [isEapCounselor, setIsEapCounselor] = useState(false);
  const [showLicenseForm, setShowLicenseForm] = useState(false);

  // External multi-select state (not validated by schema)
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedDialects, setSelectedDialects] = useState<string[]>([]);
  const [allocations, setAllocations] = useState<AllocationRow[]>([]);
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);
  const [modalityItems, setModalityItems] = useState<ReferenceItem[]>([]);

  // RHF form
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setError,
    formState: { errors: formErrors },
  } = useForm<EditProviderFormData>({
    resolver: zodResolver(editProviderFormSchema),
    mode: 'onTouched',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      workPhone: '',
      providerTypeValue: '',
      providerStatus: 'active',
      personnelId: '',
      team: '',
      specializationNotes: '',
      bio: '',
      maxCaseload: undefined,
      startDate: '',
      endDate: '',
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

  const watchedProviderType = watch('providerTypeValue');

  const {
    fields: licenseFields,
    append: appendLicense,
    remove: removeLicense,
    replace: replaceLicenses,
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

  // Fetch existing provider and pre-fill form
  useEffect(() => {
    let cancelled = false;
    const fetchProvider = async () => {
      try {
        const res = await providersService.getById(providerId);
        const p = res.data.data;
        const userRes = await usersService.getById(p.userId).catch(() => null);

        if (!cancelled) {
          const linkedUser = userRes?.data?.data;
          const eap = linkedUser?.roleEntity?.name === 'EAPCounseling_Counselor';
          setIsEapCounselor(eap);
          const hasExistingLicense = !!(
            p.licenseNumber ||
            p.licenses?.some(
              (l: { licenseNumber?: string; licenseType?: string }) =>
                l.licenseNumber || l.licenseType,
            )
          );
          setShowLicenseForm(eap || hasExistingLicense);
          setDisplayName(`${p.firstName} ${p.lastName}`);

          // Pre-fill form via reset
          const licenses =
            p.licenses && p.licenses.length > 0
              ? p.licenses.map(
                  (l: {
                    licenseNumber?: string;
                    licenseType?: string;
                    licenseExpiration?: string;
                  }) => ({
                    licenseNumber: l.licenseNumber ?? '',
                    licenseType: l.licenseType ?? '',
                    licenseExpiration: l.licenseExpiration ?? '',
                  }),
                )
              : [
                  {
                    licenseNumber: p.licenseNumber ?? '',
                    licenseType: p.licenseTypeValue ?? '',
                    licenseExpiration: '',
                  },
                ];

          const educations =
            p.educations && p.educations.length > 0
              ? p.educations.map(
                  (edu: {
                    degree?: string;
                    institution?: string;
                    fieldOfStudy?: string;
                    yearGraduated?: string;
                  }) => ({
                    degree: edu.degree ?? '',
                    institution: edu.institution ?? '',
                    fieldOfStudy: edu.fieldOfStudy ?? '',
                    yearGraduated: edu.yearGraduated ?? '',
                  }),
                )
              : [{ degree: '', institution: '', fieldOfStudy: '', yearGraduated: '' }];

          const certifications =
            p.certifications && p.certifications.length > 0
              ? p.certifications.map(
                  (cert: {
                    certificationName?: string;
                    issuingOrganization?: string;
                    certificationNumber?: string;
                    issueDate?: string;
                    expiryDate?: string;
                  }) => ({
                    certificationName: cert.certificationName ?? '',
                    issuingOrganization: cert.issuingOrganization ?? '',
                    certificationNumber: cert.certificationNumber ?? '',
                    issueDate: cert.issueDate ?? '',
                    expiryDate: cert.expiryDate ?? '',
                  }),
                )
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
            providerStatus: p.providerStatus ?? 'active',
            personnelId: p.personnelId ?? '',
            team: p.team ?? '',
            specializationNotes: p.specializationNotes ?? '',
            bio: p.bio ?? '',
            maxCaseload: p.maxCaseload ?? undefined,
            startDate: (p.startDate ?? '').slice(0, 10),
            endDate: (p.endDate ?? '').slice(0, 10),
            licenses,
            educations,
            certifications,
          });

          setSelectedSpecialties(p.specializations ?? []);
          setSelectedLanguages(p.languages ?? []);
          setSelectedDialects(p.dialects ?? []);

          if (p.serviceTypes && p.serviceTypes.length > 0) {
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
  }, [providerId, reset]);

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
        /* Non-fatal */
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const onSubmit = async (data: EditProviderFormData) => {
    // Conditional license validation for EAP Counselors
    if (isEapCounselor) {
      const primary = data.licenses?.[0];
      let hasLicenseError = false;
      if (!primary?.licenseNumber) {
        setError('licenses.0.licenseNumber', {
          message: 'License number is required for EAP Counselors',
        });
        hasLicenseError = true;
      }
      if (!primary?.licenseType) {
        setError('licenses.0.licenseType', {
          message: 'License type is required for EAP Counselors',
        });
        hasLicenseError = true;
      }
      if (hasLicenseError) {
        onValidationError();
        return;
      }
    }

    setIsSubmitting(true);
    setApiError(null);

    try {
      await providersService.update(providerId, {
        title: data.title || undefined,
        phone: data.phone || undefined,
        workPhone: data.workPhone || undefined,
        licenseNumber: showLicenseForm ? data.licenses?.[0]?.licenseNumber || undefined : null,
        licenseTypeValue: showLicenseForm ? data.licenses?.[0]?.licenseType || undefined : null,
        licenses: showLicenseForm
          ? (() => {
              const f = (data.licenses ?? []).filter(
                (l) => l.licenseNumber || l.licenseType || l.licenseExpiration,
              );
              return f.length ? f : undefined;
            })()
          : null,
        providerTypeValue: data.providerTypeValue || undefined,
        specializations: selectedSpecialties,
        specializationNotes: data.specializationNotes || undefined,
        bio: data.bio || undefined,
        maxCaseload: data.maxCaseload ?? undefined,
        providerStatus: data.providerStatus ?? 'active',
        personnelId: data.personnelId || undefined,
        team: data.team || undefined,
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
        startDate: data.startDate || undefined,
        endDate: data.endDate || undefined,
        educations: (() => {
          const f = (data.educations ?? []).filter(
            (edu) => edu.degree || edu.institution || edu.fieldOfStudy || edu.yearGraduated,
          );
          return f.length ? f : undefined;
        })(),
        certifications: (() => {
          const f = (data.certifications ?? []).filter(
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
      setApiError(getErrorMessage(err));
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
          { label: displayName, href: `/dashboard/providers/${providerId}` },
          { label: 'Edit' },
        ]}
      />

      {apiError && (
        <div className="mb-6 rounded-xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{apiError}</p>
        </div>
      )}

      <form ref={formRef} noValidate onSubmit={handleSubmit(onSubmit, onValidationError)}>
        {/* Personal Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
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
                {...register('firstName')}
                readOnly
                className="cursor-default bg-secondary-50 text-secondary-600 hover:border-secondary-200 focus-visible:border-secondary-200 focus-visible:ring-0"
              />
              <Input
                label="Last Name"
                {...register('lastName')}
                readOnly
                className="cursor-default bg-secondary-50 text-secondary-600 hover:border-secondary-200 focus-visible:border-secondary-200 focus-visible:ring-0"
              />
              <Input
                label="Email"
                type="email"
                {...register('email')}
                readOnly
                className="cursor-default bg-secondary-50 text-secondary-600 hover:border-secondary-200 focus-visible:border-secondary-200 focus-visible:ring-0"
              />
              <div className="grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-2">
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
              </div>

              {/* License section */}
              {!isEapCounselor && !showLicenseForm ? (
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
                <>
                  {licenseFields.map((field, index) => (
                    <div key={field.id} className="rounded-xl border-2 border-secondary-100 p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                          License {index + 1}
                        </p>
                        <div className="flex items-center gap-2">
                          {!isEapCounselor && index === 0 && licenseFields.length === 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowLicenseForm(false);
                                replaceLicenses([
                                  { licenseNumber: '', licenseType: '', licenseExpiration: '' },
                                ]);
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
                          {...register(`licenses.${index}.licenseNumber`)}
                          error={
                            index === 0
                              ? formErrors.licenses?.[0]?.licenseNumber?.message
                              : undefined
                          }
                        />
                        <Controller
                          control={control}
                          name={`licenses.${index}.licenseType`}
                          render={({ field: f }) => (
                            <ReferenceSelect
                              category="license_type"
                              label="License Type"
                              required={index === 0 && isEapCounselor}
                              value={f.value ?? ''}
                              onValueChange={f.onChange}
                              error={
                                index === 0
                                  ? formErrors.licenses?.[0]?.licenseType?.message
                                  : undefined
                              }
                            />
                          )}
                        />
                        <Input
                          label="License Expiration"
                          type="date"
                          {...register(`licenses.${index}.licenseExpiration`)}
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
                </>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <NativeSelectField label="Provider Status" {...register('providerStatus')}>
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
                <Input label="Personnel ID" placeholder="EMP-001" {...register('personnelId')} />
                <Input label="Team" placeholder="Clinical Team A" {...register('team')} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Certifications */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Certifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              {certFields.map((field, index) => (
                <div key={field.id} className="rounded-xl border-2 border-secondary-100 p-4">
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
                      className="md:col-span-2"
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
          </CardContent>
        </Card>

        {/* Educational Background */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Educational Background</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              {educationFields.map((field, index) => (
                <div key={field.id} className="rounded-xl border-2 border-secondary-100 p-4">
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
                hint="Maximum number of active cases"
                {...register('maxCaseload')}
              />
              <div />
              <Input
                label="Start Date"
                type="date"
                hint="Provider's engagement or employment start date"
                {...register('startDate')}
              />
              <Input
                label="End Date"
                type="date"
                hint="Leave blank if ongoing"
                {...register('endDate')}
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
                rows={2}
                placeholder="Additional notes on specializations"
                hint="Free-text notes (max 500 chars)"
                maxLength={500}
                {...register('specializationNotes')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Languages & Dialects */}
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
                hint="Select all languages"
              />
              <ReferenceMultiSelect
                category="dialect"
                label="Dialects"
                selected={selectedDialects}
                onChange={setSelectedDialects}
                hint="Select specific dialects"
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
              priceRequired={watchedProviderType !== 'full_time'}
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
              rows={4}
              placeholder="Brief bio or professional summary..."
              {...register('bio')}
            />
          </CardContent>
        </Card>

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
