import { TextLink } from '@/components/ui';

/**
 * Reusable "← Back to Sign In" link for auth pages.
 * Uses TextLink with arrow variant (left direction) per design system.
 */
export function BackToSignIn() {
  return (
    <div className="mt-4 flex justify-center">
      <TextLink href="/login" variant="arrow" direction="left" size="md">
        Back to Sign In
      </TextLink>
    </div>
  );
}
