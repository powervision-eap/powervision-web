'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  PageHeader,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { providersService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

const specialties = [
  { id: 'counseling', label: 'Individual Counseling' },
  { id: 'family', label: 'Family Therapy' },
  { id: 'substance', label: 'Substance Abuse' },
  { id: 'trauma', label: 'Trauma & PTSD' },
  { id: 'anxiety', label: 'Anxiety & Depression' },
  { id: 'grief', label: 'Grief Counseling' },
  { id: 'career', label: 'Career Counseling' },
  { id: 'financial', label: 'Financial Counseling' },
  { id: 'legal', label: 'Legal Consultation' },
];

const languages = [
  { id: 'en', label: 'English' },
  { id: 'es', label: 'Spanish' },
  { id: 'fr', label: 'French' },
  { id: 'zh', label: 'Mandarin' },
  { id: 'ko', label: 'Korean' },
  { id: 'vi', label: 'Vietnamese' },
  { id: 'ar', label: 'Arabic' },
];

export default function NewProviderPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['en']);
  const [licenseNumber, setLicenseNumber] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [maxCaseload, setMaxCaseload] = useState('');
  const [sessionModes, setSessionModes] = useState<string[]>(['video', 'phone']);
  const router = useRouter();
  const { addToast } = useToast();

  const toggleSpecialty = (id: string) => {
    setSelectedSpecialties(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const toggleLanguage = (id: string) => {
    setSelectedLanguages(prev =>
      prev.includes(id) ? prev.filter(l => l !== id) : [...prev, id]
    );
  };

  const toggleSessionMode = (mode: string) => {
    setSessionModes(prev =>
      prev.includes(mode) ? prev.filter(m => m !== mode) : [...prev, mode]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await providersService.create({
        licenseNumber,
        specializations: selectedSpecialties,
        languages: selectedLanguages,
        sessionModes,
        location: location || null,
        bio: bio || null,
        maxCaseload: maxCaseload ? parseInt(maxCaseload, 10) : 25,
      });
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
        <div className="mb-6 p-4 bg-danger-50 border-2 border-danger-200 rounded-xl">
          <p className="text-danger-600">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Personal Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Title</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select title</option>
                  <option value="dr">Dr.</option>
                  <option value="mr">Mr.</option>
                  <option value="ms">Ms.</option>
                  <option value="mrs">Mrs.</option>
                </select>
              </div>
              <div />
              <Input label="First Name" placeholder="Sarah" required />
              <Input label="Last Name" placeholder="Smith" required />
              <Input label="Email" type="email" placeholder="sarah.smith@provider.com" required />
              <Input label="Phone" type="tel" placeholder="(555) 123-4567" required />
            </div>
          </CardContent>
        </Card>

        {/* Professional Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Professional Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="License Number"
                placeholder="LIC-123456"
                required
                hint="State-issued license number"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
              />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">License Type <span className="text-danger-500">*</span></label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select license type</option>
                  <option value="lcsw">LCSW - Licensed Clinical Social Worker</option>
                  <option value="lpc">LPC - Licensed Professional Counselor</option>
                  <option value="psychologist">Psychologist</option>
                  <option value="psychiatrist">Psychiatrist</option>
                  <option value="mft">MFT - Marriage & Family Therapist</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <Input label="License State" placeholder="e.g., NY, CA, TX" />
              <Input label="License Expiration" type="date" />
              <Input label="NPI Number" placeholder="1234567890" hint="National Provider Identifier" />
              <Input label="Years of Experience" type="number" placeholder="e.g., 10" />
              <Input
                label="Max Caseload"
                type="number"
                placeholder="e.g., 25"
                value={maxCaseload}
                onChange={(e) => setMaxCaseload(e.target.value)}
                hint="Maximum number of active cases"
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
            <p className="text-sm text-secondary-500 mb-4">Select all areas of specialization</p>
            <div className="flex flex-wrap gap-2">
              {specialties.map(specialty => (
                <button
                  key={specialty.id}
                  type="button"
                  onClick={() => toggleSpecialty(specialty.id)}
                  className={cn(
                    'px-4 py-2 rounded-xl border-2 text-sm font-medium transition-all duration-200',
                    selectedSpecialties.includes(specialty.id)
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-secondary-200 text-secondary-700 hover:border-secondary-300'
                  )}
                >
                  {specialty.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Languages */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Languages</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-secondary-500 mb-4">Select all languages the provider can conduct sessions in</p>
            <div className="flex flex-wrap gap-2">
              {languages.map(language => (
                <button
                  key={language.id}
                  type="button"
                  onClick={() => toggleLanguage(language.id)}
                  className={cn(
                    'px-4 py-2 rounded-xl border-2 text-sm font-medium transition-all duration-200',
                    selectedLanguages.includes(language.id)
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-secondary-200 text-secondary-700 hover:border-secondary-300'
                  )}
                >
                  {language.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Location & Availability */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Location & Availability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Office Address"
                placeholder="123 Main Street"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <Input label="City" placeholder="New York" />
              <Input label="State" placeholder="NY" />
              <Input label="ZIP Code" placeholder="10001" />
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-secondary-700 mb-2">Session Types Offered</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sessionModes.includes('video')}
                      onChange={() => toggleSessionMode('video')}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <span className="text-sm text-secondary-700">Video</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sessionModes.includes('phone')}
                      onChange={() => toggleSessionMode('phone')}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <span className="text-sm text-secondary-700">Phone</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sessionModes.includes('face_to_face')}
                      onChange={() => toggleSessionMode('face_to_face')}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <span className="text-sm text-secondary-700">In-Person</span>
                  </label>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rates & Billing */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Rates & Billing</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Hourly Rate" type="number" placeholder="150" hint="Standard session rate in USD" />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Payment Terms</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select payment terms</option>
                  <option value="net15">Net 15</option>
                  <option value="net30">Net 30</option>
                  <option value="net45">Net 45</option>
                </select>
              </div>
              <Input label="Tax ID / EIN" placeholder="XX-XXXXXXX" />
            </div>
          </CardContent>
        </Card>

        {/* Bio */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Bio</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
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
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Adding...' : 'Add Provider'}
          </Button>
        </div>
      </form>
    </div>
  );
}
