'use client';

import { useState } from 'react';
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

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const { addToast } = useToast();

  const handleUploadPhoto = () => {
    addToast({
      type: 'info',
      title: 'Upload photo',
      message: 'Photo upload dialog would open here.',
    });
  };

  const handleRemovePhoto = () => {
    addToast({
      type: 'success',
      title: 'Photo removed',
      message: 'Your profile photo has been removed.',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
    addToast({
      type: 'success',
      title: 'Profile updated',
      message: 'Your personal information has been saved.',
    });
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
            <Avatar name="John Doe" size="xl" />
            <div>
              <div className="flex gap-3">
                <Button variant="outline" size="sm" onClick={handleUploadPhoto}>Upload Photo</Button>
                <Button variant="ghost" size="sm" onClick={handleRemovePhoto}>Remove</Button>
              </div>
              <p className="text-sm text-secondary-500 mt-2">
                JPG, PNG or GIF. Max size 2MB.
              </p>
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
          <form className="space-y-6" onSubmit={handleSave}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Input
                label="First Name"
                defaultValue="John"
                disabled={!isEditing}
              />
              <Input
                label="Last Name"
                defaultValue="Doe"
                disabled={!isEditing}
              />
            </div>

            <Input
              label="Email Address"
              type="email"
              defaultValue="john.doe@powervision.com"
              disabled={!isEditing}
            />

            <Input
              label="Phone Number"
              type="tel"
              defaultValue="(555) 123-4567"
              disabled={!isEditing}
            />

            <Input
              label="Job Title"
              defaultValue="EAP Administrator"
              disabled={!isEditing}
            />

            <Input
              label="Department"
              defaultValue="Case Management"
              disabled={!isEditing}
            />

            {isEditing && (
              <div className="flex justify-end gap-3 pt-4 border-t-2 border-secondary-100">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button type="submit">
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
