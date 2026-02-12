'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
} from '@/components/ui';

const surveyResults = {
  survey: {
    id: 'SURV-001',
    name: 'Client Satisfaction Survey',
    type: 'Post-Session',
    totalResponses: 1245,
    avgRating: 4.6,
    completionRate: 68,
  },
  overallSatisfaction: [
    { rating: 5, count: 623, percentage: 50 },
    { rating: 4, count: 374, percentage: 30 },
    { rating: 3, count: 149, percentage: 12 },
    { rating: 2, count: 62, percentage: 5 },
    { rating: 1, count: 37, percentage: 3 },
  ],
  questions: [
    {
      id: 1,
      question: 'How satisfied are you with the quality of your counseling session?',
      type: 'rating',
      avgScore: 4.7,
      responses: 1245,
    },
    {
      id: 2,
      question: 'How easy was it to schedule your appointment?',
      type: 'rating',
      avgScore: 4.5,
      responses: 1245,
    },
    {
      id: 3,
      question: 'Did your counselor listen to your concerns effectively?',
      type: 'rating',
      avgScore: 4.8,
      responses: 1240,
    },
    {
      id: 4,
      question: 'Would you recommend our EAP services to a colleague?',
      type: 'nps',
      npsScore: 72,
      responses: 1238,
    },
    {
      id: 5,
      question: 'How likely are you to use EAP services again?',
      type: 'rating',
      avgScore: 4.4,
      responses: 1230,
    },
  ],
  recentFeedback: [
    {
      id: 1,
      date: 'Jan 29, 2025',
      rating: 5,
      comment: 'Excellent session. My counselor was very understanding and provided practical advice.',
    },
    {
      id: 2,
      date: 'Jan 29, 2025',
      rating: 4,
      comment: 'Good experience overall. Would prefer more flexible scheduling options.',
    },
    {
      id: 3,
      date: 'Jan 28, 2025',
      rating: 5,
      comment: 'This service has been incredibly helpful during a difficult time. Thank you.',
    },
    {
      id: 4,
      date: 'Jan 28, 2025',
      rating: 3,
      comment: 'Session was okay but felt rushed. Would appreciate longer sessions.',
    },
  ],
};

export default function SurveyResultsPage() {
  const [dateRange, setDateRange] = useState('all');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Survey Results"
        description={surveyResults.survey.name}
        breadcrumbs={[
          { label: 'Reports', href: '/dashboard/reports' },
          { label: 'Surveys', href: '/dashboard/reports/surveys' },
          { label: 'Results' },
        ]}
        actions={
          <div className="flex gap-3">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
            >
              <option value="all">All Time</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
              <option value="quarter">Last Quarter</option>
            </select>
            <Button variant="outline">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export
            </Button>
          </div>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Responses</p>
          <p className="text-2xl font-bold text-secondary-900">{surveyResults.survey.totalResponses.toLocaleString()}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Average Rating</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-bold text-success-600">{surveyResults.survey.avgRating}</p>
            <span className="text-secondary-500">/5</span>
          </div>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Completion Rate</p>
          <p className="text-2xl font-bold text-primary-600">{surveyResults.survey.completionRate}%</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">NPS Score</p>
          <p className="text-2xl font-bold text-success-600">+72</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overall Satisfaction Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Overall Satisfaction Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {surveyResults.overallSatisfaction.map(item => (
                <div key={item.rating} className="flex items-center gap-3">
                  <span className="w-8 text-sm font-medium text-secondary-700">{item.rating}★</span>
                  <div className="flex-1 h-6 bg-secondary-100 rounded-lg overflow-hidden">
                    <div
                      className={`h-full rounded-lg ${
                        item.rating >= 4 ? 'bg-success-500' : item.rating === 3 ? 'bg-warning-500' : 'bg-danger-500'
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                  <span className="w-16 text-right text-sm text-secondary-600">{item.count}</span>
                  <span className="w-12 text-right text-sm font-medium text-secondary-700">{item.percentage}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Question Scores */}
        <Card>
          <CardHeader>
            <CardTitle>Question Scores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {surveyResults.questions.map(q => (
                <div key={q.id} className="pb-4 border-b border-secondary-100 last:border-0 last:pb-0">
                  <p className="text-sm text-secondary-700 mb-2">{q.question}</p>
                  <div className="flex items-center justify-between">
                    {q.type === 'rating' ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-bold text-secondary-900">{q.avgScore}</span>
                        <span className="text-secondary-500">/5</span>
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map(star => (
                            <svg
                              key={star}
                              className={`w-4 h-4 ${star <= Math.round(q.avgScore || 0) ? 'text-warning-500' : 'text-secondary-200'}`}
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-bold text-success-600">+{q.npsScore}</span>
                        <Badge variant="success">Excellent</Badge>
                      </div>
                    )}
                    <span className="text-sm text-secondary-500">{q.responses} responses</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Feedback */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Feedback</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {surveyResults.recentFeedback.map(feedback => (
              <div key={feedback.id} className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <svg
                        key={star}
                        className={`w-4 h-4 ${star <= feedback.rating ? 'text-warning-500' : 'text-secondary-200'}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sm text-secondary-500">{feedback.date}</span>
                </div>
                <p className="text-secondary-700">{feedback.comment}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline" asChild>
          <Link href="/dashboard/reports/surveys">Back to Surveys</Link>
        </Button>
        <Button>Download Full Report</Button>
      </div>
    </div>
  );
}
