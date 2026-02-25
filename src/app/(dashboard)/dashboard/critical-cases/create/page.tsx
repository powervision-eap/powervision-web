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
  Badge,
  PageHeader,
  Input,
} from '@/components/ui';
import { criticalCasesService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function CreateCriticalCasePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { addToast } = useToast();

  // Form state
  const [caseId, setCaseId] = useState('');
  const [riskLevel, setRiskLevel] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await criticalCasesService.create({
        caseId,
        riskLevel,
        summary,
        description: description || undefined,
      });
      addToast({
        type: 'success',
        title: 'Critical case reported',
        message: 'The critical case has been flagged and relevant teams notified.',
      });
      router.push(`/dashboard/critical-cases/${response.data.data.id}/assess`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Report Critical Case"
        description="Flag a case as critical and initiate risk monitoring"
        breadcrumbs={[
          { label: 'Critical Cases', href: '/dashboard/critical-cases' },
          { label: 'Report' },
        ]}
      />

      {/* Warning Banner */}
      <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
        <div className="flex items-start gap-3">
          <svg
            className="mt-0.5 h-6 w-6 flex-shrink-0 text-danger-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <div>
            <p className="text-danger-900 font-medium">Important</p>
            <p className="text-sm text-danger-700">
              If there is imminent danger to life, please call emergency services (911) immediately
              before completing this form.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Case Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Case Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Link to Case ID"
                placeholder="Enter case ID"
                value={caseId}
                onChange={(e) => setCaseId(e.target.value)}
                required
              />
              <Input
                label="Summary"
                placeholder="Brief summary of the critical situation"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Risk Classification */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Risk Classification</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Risk Level <span className="text-danger-500">*</span>
                </label>
                <div className="space-y-2">
                  {[
                    {
                      value: 'critical' as const,
                      label: 'Critical',
                      desc: 'Immediate danger to life - requires emergency response',
                      color: 'danger',
                    },
                    {
                      value: 'high' as const,
                      label: 'High',
                      desc: 'Serious risk within 24-48 hours - requires urgent intervention',
                      color: 'danger',
                    },
                    {
                      value: 'medium' as const,
                      label: 'Medium',
                      desc: 'Elevated risk - requires close monitoring and follow-up',
                      color: 'warning',
                    },
                    {
                      value: 'low' as const,
                      label: 'Low',
                      desc: 'Potential risk factors identified - standard monitoring',
                      color: 'info',
                    },
                  ].map((level) => (
                    <label
                      key={level.value}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-secondary-200 p-3 transition-all duration-200 hover:border-primary-200"
                    >
                      <input
                        type="radio"
                        name="riskLevel"
                        value={level.value}
                        checked={riskLevel === level.value}
                        onChange={() => setRiskLevel(level.value)}
                        className="mt-1"
                        required
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-secondary-900">{level.label}</span>
                          <Badge variant={level.color as 'danger' | 'warning' | 'info'}>
                            {level.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-secondary-500">{level.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Risk Category <span className="text-danger-500">*</span>
                </label>
                <select
                  className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  required
                >
                  <option value="">Select category</option>
                  <option value="suicidal">Suicidal Ideation</option>
                  <option value="self-harm">Self-Harm</option>
                  <option value="homicidal">Homicidal Ideation</option>
                  <option value="domestic">Domestic Violence</option>
                  <option value="child-abuse">Child Abuse/Neglect</option>
                  <option value="elder-abuse">Elder Abuse/Neglect</option>
                  <option value="substance">Substance Abuse Emergency</option>
                  <option value="psychotic">Psychotic Episode</option>
                  <option value="other">Other Critical Risk</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Risk Assessment Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Describe the Risk Situation <span className="text-danger-500">*</span>
                </label>
                <textarea
                  className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  rows={4}
                  placeholder="Provide detailed description of the risk situation, including specific statements or behaviors observed..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Protective Factors
                </label>
                <textarea
                  className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  rows={2}
                  placeholder="List any protective factors present (support system, future plans, etc.)..."
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Immediate Actions Taken
                </label>
                <textarea
                  className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  rows={2}
                  placeholder="Document any immediate actions already taken..."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Notify Clinical Supervisor
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Notify Risk Management Team
                </span>
              </label>
              <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-all duration-200 hover:bg-secondary-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">
                  Notify Account HR Contact
                </span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/critical-cases">Cancel</Link>
          </Button>
          <Button type="submit" variant="danger" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit Critical Case Report'}
          </Button>
        </div>
      </form>
    </div>
  );
}
