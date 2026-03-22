'use client';

import { useState, useEffect } from 'react';
import { Lock } from 'lucide-react';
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
import { getErrorMessage, isForbiddenError } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import {
  createProviderFormSchema,
  type CreateProviderFormData,
} from '@/lib/validators/provider-schemas';
import type { User } from '@/types';

export default function NewProviderPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  // EAP Counselor detection — license is required for this role
  const [isEapCounselor, setIsEapCounselor] = useState(false);
  // External state — not part of the validated form schema
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedDialects, setSelectedDialects] = useState<string[]>([]);
  const [allocations, setAllocations] = useState<AllocationRow[]>([]);
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);
  const [modalityItems, setModalityItems] = useState<ReferenceItem[]>([]);
  const [providerUsers, setProviderUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [userMode, setUserMode] = useState<'link' | 'create'>('link');

  // RHF form
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    setError,
    formState: { errors: formErrors },
  } = useForm<CreateProviderFormData>({
    resolver: zodResolver(createProviderFormSchema),
    mode: 'onTouched',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      workPhone: '',
      title: '',
      providerTypeValue: '',
      providerStatus: 'active',
      personnelId: '',
      team: '',
      specializationNotes: '',
      bio: '',
      maxCaseload: undefined,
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
  const watchedProviderType = watch('providerTypeValue');

  // useFieldArray for dynamic sections
  const {
    fields: licenseFields,
    append: appendLicense,
    remove: removeLicense,
  } = useFieldArray({
    control,
    name: 'licenses',
  });
  const {
    fields: educationFields,
    append: appendEducation,
    remove: removeEducation,
  } = useFieldArray({
    control,
    name: 'educations',
  });
  const {
    fields: certFields,
    append: appendCertification,
    remove: removeCertification,
  } = useFieldArray({
    control,
    name: 'certifications',
  });

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;
    async function loadProviderUsers() {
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
    }
    void loadProviderUsers();
    return () => {
      mounted = false;
      controller.abort();
    };
  }, [addToast]);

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

  const onSubmit = async (data: CreateProviderFormData) => {
    // Conditional license validation for EAP Counselors (same pattern as edit form)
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
      const primaryLicense = data.licenses?.[0] ?? {
        licenseNumber: '',
        licenseType: '',
        licenseExpiration: '',
      };
      const licensesPayload = (data.licenses ?? []).filter(
        (l) => l.licenseNumber || l.licenseType || l.licenseExpiration,
      );

      await providersService.create({
        userId: data.linkedUserId || undefined,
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
        maxCaseload: data.maxCaseload ?? undefined,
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
        title: 'Provider added',
        message: 'The new provider has been successfully registered.',
      });
      router.push('/dashboard/providers');
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Add Provider"
        description="Register a new provider or counselor"
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: 'Add Provider' },
        ]}
      />

      {apiError && (
        <div role="alert" className="mb-6 rounded-xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{apiError}</p>
        </div>
      )}

      <form ref={formRef} noValidate onSubmit={handleSubmit(onSubmit, onValidationError)}>
        {/* User Account */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle>User Account</CardTitle>
            <p className="mt-1 text-sm text-secondary-500">
              Link this provider to an existing user account, or create a new one.
            </p>
            <div className="mt-4 flex gap-1 rounded-xl bg-secondary-100 p-1">
              <button
                type="button"
                onClick={() => setUserMode('link')}
                className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                  userMode === 'link'
                    ? 'bg-ivory text-primary-700 shadow-sm'
                    : 'text-secondary-600 hover:text-secondary-900'
                }`}
              >
                Link Existing User
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserMode('create');
                  setValue('linkedUserId', '');
                  setValue('firstName', '');
                  setValue('lastName', '');
                  setValue('email', '');
                }}
                className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                  userMode === 'create'
                    ? 'bg-ivory text-primary-700 shadow-sm'
                    : 'text-secondary-600 hover:text-secondary-900'
                }`}
              >
                Create New User
              </button>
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
                    setValue('linkedUserId', uid);
                    const user = providerUsers.find((u) => u.id === uid);
                    if (user) {
                      setValue('firstName', user.firstName);
                      setValue('lastName', user.lastName);
                      setValue('email', user.email);
                      setIsEapCounselor(user.roleEntity?.name === 'EAPCounseling_Counselor');
                    } else {
                      setValue('firstName', '');
                      setValue('lastName', '');
                      setValue('email', '');
                      setIsEapCounselor(false);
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
                  Only users flagged as &quot;Is Provider&quot; appear in this list.
                </p>
              </>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-secondary-600">
                  Create a new staff account with the <strong>Provider / Counselor</strong> user
                  type. After creation, return here and switch to{' '}
                  <strong>Link Existing User</strong>.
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

        {/* Personal Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <NativeSelectField label="Title" {...register('title')}>
                <option value="">Select title</option>
                <option value="dr">Dr.</option>
                <option value="mr">Mr.</option>
                <option value="ms">Ms.</option>
                <option value="mrs">Mrs.</option>
              </NativeSelectField>
              <div />
              <Input
                label="First Name"
                required
                placeholder={watchedLinkedUserId ? '' : 'Select a user above first'}
                disabled={!watchedLinkedUserId}
                readOnly={!!watchedLinkedUserId}
                action={
                  watchedLinkedUserId ? (
                    <Lock
                      size={14}
                      strokeWidth={2}
                      className="text-secondary-400"
                      aria-hidden="true"
                    />
                  ) : undefined
                }
                {...register('firstName')}
                error={watchedLinkedUserId ? formErrors.firstName?.message : undefined}
              />
              <Input
                label="Last Name"
                required
                placeholder={watchedLinkedUserId ? '' : 'Select a user above first'}
                disabled={!watchedLinkedUserId}
                readOnly={!!watchedLinkedUserId}
                action={
                  watchedLinkedUserId ? (
                    <Lock
                      size={14}
                      strokeWidth={2}
                      className="text-secondary-400"
                      aria-hidden="true"
                    />
                  ) : undefined
                }
                {...register('lastName')}
                error={watchedLinkedUserId ? formErrors.lastName?.message : undefined}
              />
              <Input
                label="Email"
                type="email"
                required
                placeholder={watchedLinkedUserId ? '' : 'Select a user above first'}
                disabled={!watchedLinkedUserId}
                readOnly={!!watchedLinkedUserId}
                action={
                  watchedLinkedUserId ? (
                    <Lock
                      size={14}
                      strokeWidth={2}
                      className="text-secondary-400"
                      aria-hidden="true"
                    />
                  ) : undefined
                }
                {...register('email')}
                error={watchedLinkedUserId ? formErrors.email?.message : undefined}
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

              {/* Licenses — useFieldArray */}
              {licenseFields.map((field, index) => (
                <div key={field.id} className="rounded-xl border-2 border-secondary-100 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                      License {index + 1}
                    </p>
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
                        index === 0 ? formErrors.licenses?.[0]?.licenseNumber?.message : undefined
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
                            index === 0 ? formErrors.licenses?.[0]?.licenseType?.message : undefined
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
                <div className="md:col-span-2">
                  <Input label="Team" placeholder="Clinical Team A" {...register('team')} />
                </div>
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
                hint="Free-text notes about specializations (max 500 chars)"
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
                hint="Select all languages the provider can conduct sessions in"
              />
              <ReferenceMultiSelect
                category="dialect"
                label="Dialects"
                selected={selectedDialects}
                onChange={setSelectedDialects}
                hint="Select specific dialects or regional variants"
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

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/providers">Cancel</Link>
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText="Creating...">
            Add Provider
          </Button>
        </div>
      </form>
    </div>
  );
}
