import { sessionLogFormSchema } from '@/lib/validators/session-log-schemas';

describe('sessionLogFormSchema', () => {
  const valid = {
    sessionDate: '2026-03-21',
    sessionTime: '14:00',
    duration: 60,
    sessionMode: 'face_to_face',
    sessionType: 'individual' as const,
    sessionStatus: 'completed' as const,
  };

  it('passes with valid input', () => {
    expect(sessionLogFormSchema.safeParse(valid).success).toBe(true);
  });

  it('fails when sessionDate is empty', () => {
    expect(sessionLogFormSchema.safeParse({ ...valid, sessionDate: '' }).success).toBe(false);
  });

  it('fails when sessionTime is empty', () => {
    expect(sessionLogFormSchema.safeParse({ ...valid, sessionTime: '' }).success).toBe(false);
  });

  it('fails when sessionMode is empty', () => {
    expect(sessionLogFormSchema.safeParse({ ...valid, sessionMode: '' }).success).toBe(false);
  });

  it('fails when duration is 0', () => {
    expect(sessionLogFormSchema.safeParse({ ...valid, duration: 0 }).success).toBe(false);
  });

  it('coerces string duration to number', () => {
    const result = sessionLogFormSchema.safeParse({ ...valid, duration: '45' });
    expect(result.success && result.data.duration).toBe(45);
  });

  it('fails with invalid sessionType', () => {
    expect(sessionLogFormSchema.safeParse({ ...valid, sessionType: 'invalid' }).success).toBe(
      false,
    );
  });

  it('fails with invalid sessionStatus', () => {
    expect(sessionLogFormSchema.safeParse({ ...valid, sessionStatus: 'pending' }).success).toBe(
      false,
    );
  });

  it('defaults sessionType to individual', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { sessionType: _, ...withoutType } = valid;
    const result = sessionLogFormSchema.safeParse(withoutType);
    expect(result.success && result.data.sessionType).toBe('individual');
  });

  it('defaults sessionStatus to completed', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { sessionStatus: _, ...withoutStatus } = valid;
    const result = sessionLogFormSchema.safeParse(withoutStatus);
    expect(result.success && result.data.sessionStatus).toBe('completed');
  });

  it('passes with optional notes', () => {
    expect(sessionLogFormSchema.safeParse({ ...valid, notes: 'Session went well.' }).success).toBe(
      true,
    );
  });
});
