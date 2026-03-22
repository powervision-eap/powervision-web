'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Avatar,
  PageHeader,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useAuthStore } from '@/stores/auth-store';
import api, { getErrorMessage, type User } from '@/lib/api';
import { usersService } from '@/lib/services';

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { formRef, onValidationError } = useFormValidation();
  const { addToast } = useToast();
  const { user, setUser, fetchUser } = useAuthStore();

  const [firstNameError, setFirstNameError] = useState<string | null>(null);
  const [lastNameError, setLastNameError] = useState<string | null>(null);

  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');

  // Reload fresh profile on every mount (fixes stale Zustand state after
  // client-side navigation — the layout only calls fetchUser when user is null,
  // so returning to this page after a save could show pre-save values).
  // The backend @NoCache() on GET /auth/profile ensures this always returns
  // live DB data, so there is no race between this fetch and handleSave.
  useEffect(() => {
    void fetchUser({ silent: true });
  }, [fetchUser]);

  // Sync form ↔ store whenever user changes, but only when NOT actively editing.
  // Guarding on !isEditing prevents fetchUser resolving mid-edit from overwriting
  // the user's in-progress keystrokes.
  useEffect(() => {
    if (user && !isEditing) {
      setFirstName(user.firstName);
      setLastName(user.lastName);
    }
  }, [user, isEditing]);

  const hasChanges =
    firstName.trim() !== (user?.firstName ?? '').trim() ||
    lastName.trim() !== (user?.lastName ?? '').trim();

  const fullName = user ? `${user.firstName} ${user.lastName}` : 'User';

  const handleUploadPhoto = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/gif';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        addToast({ type: 'error', title: 'File too large', message: 'Maximum size is 2MB.' });
        return;
      }
      const validMimeTypes = ['image/jpeg', 'image/png', 'image/gif'];
      if (!validMimeTypes.includes(file.type)) {
        addToast({
          type: 'error',
          title: 'Invalid format',
          message: 'Only JPEG, PNG, and GIF images are allowed.',
        });
        return;
      }
      try {
        const res = await usersService.uploadProfilePhoto(file);
        if (user) {
          setUser({ ...user, avatarUrl: res.data.data.avatarUrl });
        }
        addToast({ type: 'success', title: 'Photo uploaded', message: 'Profile photo updated.' });
      } catch (err) {
        addToast({ type: 'error', title: 'Upload failed', message: getErrorMessage(err) });
      }
    };
    input.click();
  };

  const handleRemovePhoto = async () => {
    try {
      await usersService.removeProfilePhoto();
      if (user) {
        setUser({ ...user, avatarUrl: null });
      }
      addToast({ type: 'success', title: 'Photo removed', message: 'Profile photo removed.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Remove failed', message: getErrorMessage(err) });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    let hasValidationError = false;

    if (!firstName.trim()) {
      setFirstNameError('First name is required.');
      hasValidationError = true;
    } else {
      setFirstNameError(null);
    }

    if (!lastName.trim()) {
      setLastNameError('Last name is required.');
      hasValidationError = true;
    } else {
      setLastNameError(null);
    }

    if (hasValidationError) {
      onValidationError();
      return;
    }

    if (!hasChanges) {
      addToast({
        type: 'info',
        title: 'No changes',
        message: 'No changes to save. Edit your name to update your profile.',
      });
      return;
    }
    try {
      setIsSaving(true);
      const response = await api.patch<{ data: User }>('/api/v1/auth/profile', {
        firstName,
        lastName,
      });
      // Update the store with the fresh data from the PATCH response.
      // The backend's updateProfile calls getProfile() before returning, so this
      // is already a live DB read — no extra fetchUser needed and doing so can
      // race and overwrite with a stale cached response on slow connections.
      if (response.data?.data && user) {
        setUser({ ...user, ...response.data.data });
      }
      setIsEditing(false);
      addToast({
        type: 'success',
        title: 'Profile updated',
        message: 'Your personal information has been saved.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Update failed',
        message: getErrorMessage(err),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Personal Information"
        description="Manage your profile details"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Personal Information' },
        ]}
      />

      {/* Profile Photo */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Profile Photo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <Avatar name={fullName} size="xl" src={user?.avatarUrl ?? undefined} />
            <div>
              <div className="flex gap-3">
                <Button variant="outline" size="sm" onClick={handleUploadPhoto}>
                  Upload Photo
                </Button>
                <Button variant="ghost" size="sm" onClick={handleRemovePhoto}>
                  Remove
                </Button>
              </div>
              <p className="mt-2 text-sm text-secondary-500">JPG, PNG or GIF. Max size 2MB.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Details */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Details</CardTitle>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              Edit
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <form ref={formRef} noValidate className="space-y-6" onSubmit={handleSave}>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Input
                label="First Name"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  if (e.target.value.trim()) setFirstNameError(null);
                }}
                disabled={!isEditing}
                error={firstNameError ?? undefined}
              />
              <Input
                label="Last Name"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  if (e.target.value.trim()) setLastNameError(null);
                }}
                disabled={!isEditing}
                error={lastNameError ?? undefined}
              />
            </div>

            <Input label="Email Address" type="email" defaultValue={user?.email ?? ''} disabled />

            <Input label="Role" defaultValue={user?.roleEntity?.displayName ?? '—'} disabled />

            <Input label="User ID" defaultValue={user?.id?.slice(0, 8) ?? 'N/A'} disabled />

            {isEditing && (
              <div className="flex justify-end gap-3 border-t-2 border-secondary-100 pt-4">
                <Button
                  variant="outline"
                  disabled={isSaving}
                  onClick={() => {
                    setIsEditing(false);
                    setFirstName(user?.firstName ?? '');
                    setLastName(user?.lastName ?? '');
                    setFirstNameError(null);
                    setLastNameError(null);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSaving} loadingText="Saving...">
                  Save Changes
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
