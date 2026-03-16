'use client';

import { useState, useEffect } from 'react';
import { Lock } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
} from '@/components/ui';
import { providersService, usersService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import type { User } from '@/types';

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

export default function NewProviderPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  // Initialised to [] to match "nothing submitted yet" — the pre-selection of 'en'
  // caused a visual chip with no backend backing (languages are not yet in the
  // CreateProviderDto).  Re-add a default once the backlog item lands.
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [workPhone, setWorkPhone] = useState('');
  const [title, setTitle] = useState('');
  const [providerType, setProviderType] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('');
  const [providerStatus, setProviderStatus] = useState('active');
  const [personnelId, setPersonnelId] = useState('');
  const [team, setTeam] = useState('');
  const [specializationNotes, setSpecializationNotes] = useState('');
  const [activityInput, setActivityInput] = useState('');
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [selectedServiceTypes, setSelectedServiceTypes] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Up to 5 licenses
  const [licenses, setLicenses] = useState<LicenseEntry[]>([
    { licenseNumber: '', licenseType: '', licenseExpiration: '' },
  ]);
  // Stable keys prevent React from reusing DOM nodes by position when entries are removed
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

  // Up to 5 education entries
  const [educations, setEducations] = useState<EducationEntry[]>([
    { degree: '', institution: '', fieldOfStudy: '', yearGraduated: '' },
  ]);
  // Stable keys prevent React from reusing DOM nodes by position when entries are removed
  const [educationKeys, setEducationKeys] = useState<string[]>(() => [crypto.randomUUID()]);

  const addEducation = () => {
    if (educations.length >= 5) return;
    setEducations((prev) => [
      ...prev,
      { degree: '', institution: '', fieldOfStudy: '', yearGraduated: '' },
    ]);
    setEducationKeys((prev) => [...prev, crypto.randomUUID()]);
  };

  const removeEducation = (index: number) => {
    if (index === 0) return;
    setEducations((prev) => prev.filter((_, i) => i !== index));
    setEducationKeys((prev) => prev.filter((_, i) => i !== index));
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

  const [location, setLocation] = useState('');
  const [city, setCity] = useState('');
  const [addressState, setAddressState] = useState('');
  const [zip, setZip] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [taxId, setTaxId] = useState('');
  const [bio, setBio] = useState('');
  const [maxCaseload, setMaxCaseload] = useState('');
  const [selectedModalities, setSelectedModalities] = useState<string[]>([]);
  const [linkedUserId, setLinkedUserId] = useState<string>('');
  const [providerUsers, setProviderUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const router = useRouter();
  const { addToast } = useToast();

  useEffect(() => {
    const controller = new AbortController();
    // `mounted` guards every state update and the error toast so that an
    // in-flight abort triggered by unmount is completely silent.
    let mounted = true;
    async function loadProviderUsers() {
      try {
        const res = await usersService.listProviderUsers(controller.signal);
        if (mounted) setProviderUsers(res.data.data ?? []);
      } catch (err) {
        // Abort triggered by cleanup (unmount) — discard silently.
        if (!mounted) return;
        // Genuine network / API error — surface to the admin.
        addToast({
          type: 'error',
          title: 'Failed to load provider users',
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Send all license entries; also mirror licenses[0] into the flat fields for backwards compat.
      const primaryLicense = licenses[0] ?? {
        licenseNumber: '',
        licenseType: '',
        licenseExpiration: '',
      };
      const licensesPayload = licenses.filter(
        (l) => l.licenseNumber || l.licenseType || l.licenseExpiration,
      );
      await providersService.create({
        userId: linkedUserId || undefined,
        firstName,
        lastName,
        email,
        phone: phone || undefined,
        workPhone: workPhone || undefined,
        licenseNumber: primaryLicense.licenseNumber || undefined,
        licenseTypeValue: primaryLicense.licenseType || undefined,
        licenses: licensesPayload.length > 0 ? licensesPayload : undefined,
        providerTypeValue: providerType || undefined,
        specializations: selectedSpecialties,
        specializationNotes: specializationNotes || undefined,
        bio: bio || undefined,
        maxCaseload: maxCaseload ? parseInt(maxCaseload, 10) : undefined,
        providerStatus,
        personnelId: personnelId || undefined,
        team: team || undefined,
        activities: selectedActivities.length > 0 ? selectedActivities : undefined,
        serviceTypes: selectedServiceTypes.length > 0 ? selectedServiceTypes : undefined,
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
        title: 'Provider added',
        message: 'The new provider has been successfully registered.',
      });
      router.push('/dashboard/providers');
    } catch (err) {
      setError(getErrorMessage(err));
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

      {error && (
        <div className="mb-6 rounded-xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Link to Existing User */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Link to Existing User</CardTitle>
          </CardHeader>
          <CardContent>
            <NativeSelectField
              label="Select User"
              required
              value={linkedUserId}
              onChange={(e) => {
                const uid = e.target.value;
                setLinkedUserId(uid);
                const user = providerUsers.find((u) => u.id === uid);
                if (user) {
                  setFirstName(user.firstName);
                  setLastName(user.lastName);
                  setEmail(user.email);
                } else {
                  setFirstName('');
                  setLastName('');
                  setEmail('');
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
              Only users flagged as &quot;Is Provider&quot; appear in this list. A user must be
              selected to proceed.
            </p>
          </CardContent>
        </Card>

        {/* Personal Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* title is captured but not yet sent — backend provider DTO
                  does not currently include a title field. Track in PV backlog. */}
              <NativeSelectField
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              >
                <option value="">Select title</option>
                <option value="dr">Dr.</option>
                <option value="mr">Mr.</option>
                <option value="ms">Ms.</option>
                <option value="mrs">Mrs.</option>
              </NativeSelectField>
              <div />
              {/* Manually editing pre-filled fields breaks the user link — clear it so
                  the submit payload does not reference a stale userId alongside new values. */}
              <Input
                label="First Name"
                placeholder={linkedUserId ? '' : 'Select a user above first'}
                required
                value={firstName}
                disabled={!linkedUserId}
                action={
                  linkedUserId ? (
                    <Lock
                      size={14}
                      strokeWidth={2}
                      className="text-secondary-400"
                      aria-hidden="true"
                    />
                  ) : undefined
                }
                onChange={(e) => setFirstName(e.target.value)}
              />
              <Input
                label="Last Name"
                placeholder={linkedUserId ? '' : 'Select a user above first'}
                required
                value={lastName}
                disabled={!linkedUserId}
                action={
                  linkedUserId ? (
                    <Lock
                      size={14}
                      strokeWidth={2}
                      className="text-secondary-400"
                      aria-hidden="true"
                    />
                  ) : undefined
                }
                onChange={(e) => setLastName(e.target.value)}
              />
              <Input
                label="Email"
                type="email"
                placeholder={linkedUserId ? '' : 'Select a user above first'}
                required
                value={email}
                disabled={!linkedUserId}
                action={
                  linkedUserId ? (
                    <Lock
                      size={14}
                      strokeWidth={2}
                      className="text-secondary-400"
                      aria-hidden="true"
                    />
                  ) : undefined
                }
                onChange={(e) => setEmail(e.target.value)}
              />
              {/* Span both columns so the two phone fields sit side-by-side below */}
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
                  value={providerType}
                  onValueChange={setProviderType}
                />
              </div>
              {licenses.map((license, index) => (
                <div
                  key={licenseKeys[index]}
                  className="rounded-xl border-2 border-secondary-100 p-4"
                >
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
                      required={index === 0}
                      hint="State-issued license number"
                      value={license.licenseNumber}
                      onChange={(e) => updateLicense(index, 'licenseNumber', e.target.value)}
                    />
                    <ReferenceSelect
                      category="license_type"
                      label="License Type"
                      value={license.licenseType}
                      onValueChange={(val) => updateLicense(index, 'licenseType', val)}
                    />
                    <Input
                      label="License Expiration"
                      type="date"
                      value={license.licenseExpiration}
                      onChange={(e) => updateLicense(index, 'licenseExpiration', e.target.value)}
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
                <div className="md:col-span-2">
                  <Input
                    label="Team"
                    placeholder="Clinical Team A"
                    value={team}
                    onChange={(e) => setTeam(e.target.value)}
                  />
                </div>
                {/* TODO [PV-backlog]: Uncomment once backend provider DTO supports sessionModes field. */}
                {false && (
                  <div className="md:col-span-2">
                    <ReferenceMultiSelect
                      category="modality"
                      selected={selectedModalities}
                      onChange={setSelectedModalities}
                      label="Modality / Session Delivery"
                      hint="Select all delivery modes this provider can conduct sessions in"
                    />
                  </div>
                )}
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
                <div
                  key={educationKeys[index]}
                  className="rounded-xl border-2 border-secondary-100 p-4"
                >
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

        {/* TODO [PV-backlog]: Uncomment once backend provider entity/DTO supports a `languages` JSONB column.
            Currently this field collects data that is never sent to the API. */}
        {false && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Languages</CardTitle>
            </CardHeader>
            <CardContent>
              <ReferenceMultiSelect
                category="language"
                selected={selectedLanguages}
                onChange={setSelectedLanguages}
                hint="Select all languages the provider can conduct sessions in"
              />
            </CardContent>
          </Card>
        )}

        {/* Activities & Services */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Activities &amp; Services</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Activities
                </label>
                <Input
                  placeholder="e.g., Wellness Seminar, Policy Review — press Enter to add"
                  hint="Type an activity and press Enter to add. These are free-text values."
                  value={activityInput}
                  onChange={(e) => setActivityInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = activityInput.trim();
                      if (val && !selectedActivities.includes(val)) {
                        setSelectedActivities((prev) => [...prev, val]);
                      }
                      setActivityInput('');
                    }
                  }}
                />
                {selectedActivities.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedActivities.map((a, i) => (
                      <span
                        key={`${a}-${i}`}
                        className="inline-flex items-center gap-1 rounded-xl border-2 border-primary-200 bg-primary-50 px-3 py-1 text-sm text-primary-700"
                      >
                        {a}
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedActivities((prev) => prev.filter((x) => x !== a))
                          }
                          className="ml-1 text-primary-400 hover:text-danger-500"
                          aria-label={`Remove ${a}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <ReferenceMultiSelect
                category="service_type"
                selected={selectedServiceTypes}
                onChange={setSelectedServiceTypes}
                label="Service Types"
                hint="Select service types this provider can deliver"
              />
            </div>
          </CardContent>
        </Card>

        {/* Location & Availability */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Location &amp; Availability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* location, city, addressState, and zip are captured but not yet sent —
                  backend provider DTO does not currently include address fields.
                  Track in PV backlog. */}
              <Input
                label="Office Address"
                placeholder="123 Main Street"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <Input
                label="Max Caseload"
                type="number"
                placeholder="e.g., 25"
                value={maxCaseload}
                onChange={(e) => setMaxCaseload(e.target.value)}
                hint="Maximum number of active cases"
              />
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
                min={startDate || undefined}
              />
              <Input
                label="City"
                placeholder="New York"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <Input
                label="State"
                placeholder="NY"
                value={addressState}
                onChange={(e) => setAddressState(e.target.value)}
              />
              <Input
                label="ZIP Code"
                placeholder="10001"
                value={zip}
                onChange={(e) => setZip(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Rates & Billing */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Rates &amp; Billing</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* hourlyRate is captured but not yet sent — backend provider DTO
                  does not currently include an hourlyRate field. Track in PV backlog. */}
              <Input
                label="Session Rate"
                type="number"
                placeholder="150"
                hint="Standard session rate in PHP"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
              />
              {/* paymentTerms is captured but not yet sent — backend provider DTO
                  does not currently include a paymentTerms field. Track in PV backlog. */}
              <NativeSelectField
                label="Payment Terms"
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
              >
                <option value="">Select payment terms</option>
                <option value="net15">Net 15</option>
                <option value="net30">Net 30</option>
                <option value="net45">Net 45</option>
              </NativeSelectField>
              {/* taxId is captured but not yet sent — backend provider DTO
                  does not currently include a taxId field. Track in PV backlog. */}
              <Input
                label="Tax ID / EIN"
                placeholder="XX-XXXXXXX"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
              />
            </div>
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
            <Link href="/dashboard/providers">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting || !linkedUserId}>
            {isSubmitting ? 'Adding...' : 'Add Provider'}
          </Button>
        </div>
      </form>
    </div>
  );
}
