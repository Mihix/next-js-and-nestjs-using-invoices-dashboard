"use client";

import { useEffect, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { clearSession, getToken, getUser, updateStoredUser } from '@/lib/auth';
import { API_ORIGIN, getMe, updateProfile, uploadProfilePhoto } from '@/lib/api';

export default function ProfilePage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [changePassword, setChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const getApiErrorMessage = (errorValue: unknown, fallback: string): string => {
    if (axios.isAxiosError(errorValue)) {
      const message = errorValue.response?.data?.message;
      if (Array.isArray(message) && message.length > 0) {
        return message.join(', ');
      }
      if (typeof message === 'string' && message.trim().length > 0) {
        return message;
      }
    }

    return fallback;
  };

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push('/login');
      return;
    }

    const localUser = getUser();
    if (localUser) {
      setName(localUser.name);
      setEmail(localUser.email);
      setPhotoUrl(localUser.photoUrl ?? null);
    }

    const loadMe = async () => {
      try {
        const me = await getMe();
        setName(me.name);
        setEmail(me.email);
        setPhotoUrl(me.photoUrl ?? null);
      } catch {
        setError('Could not load your profile.');
      } finally {
        setLoading(false);
      }
    };

    loadMe();
  }, [router]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const payload: {
      name?: string;
      email?: string;
      currentPassword?: string;
      newPassword?: string;
    } = {
      name,
      email,
    };

    if (changePassword) {
      payload.currentPassword = currentPassword;
      payload.newPassword = newPassword;
    }

    try {
      setSaving(true);
      const result = await updateProfile(payload);
      updateStoredUser(result.user);

      setCurrentPassword('');
      setNewPassword('');
      setChangePassword(false);
      setPhotoUrl(result.user.photoUrl ?? null);
      setSuccess('Profile updated successfully.');
    } catch (errorValue: unknown) {
      setError(getApiErrorMessage(errorValue, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    router.push('/login');
  };

  const displayPhotoUrl = photoUrl
    ? photoUrl.startsWith('http')
      ? photoUrl
      : `${API_ORIGIN}${photoUrl}`
    : null;

  const handlePhotoUpload = async () => {
    if (!selectedPhoto) {
      setError('Please select an image first.');
      return;
    }

    try {
      setError(null);
      setSuccess(null);
      setUploadingPhoto(true);

      const result = await uploadProfilePhoto(selectedPhoto);
      updateStoredUser(result.user);
      setPhotoUrl(result.user.photoUrl ?? null);
      setSelectedPhoto(null);
      setSuccess('Profile photo uploaded successfully.');
    } catch (errorValue: unknown) {
      setError(getApiErrorMessage(errorValue, 'Failed to upload profile photo.'));
    } finally {
      setUploadingPhoto(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 flex-col bg-indigo-600 p-6 text-white md:flex">
          <h2 className="mb-8 text-xl font-bold">Skill Tech</h2>
          <nav className="space-y-3 text-sm">
            <Link href="/dashboard" className="block rounded px-3 py-2 text-indigo-100 hover:bg-indigo-500">
              Invoices
            </Link>
            <p className="rounded bg-indigo-500 px-3 py-2">Profile</p>
          </nav>
        </aside>

        <section className="flex-1 p-4 md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold text-black">Edit Profile</h1>
              <p className="text-sm font-semibold text-black">Update your name, email and password.</p>
            </div>
            <button
              className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>

          <div className="max-w-2xl rounded-lg bg-white p-4 shadow-sm md:p-6">
            {loading ? (
              <p className="font-semibold text-black">Loading profile...</p>
            ) : (
              <form className="space-y-4" onSubmit={onSubmit}>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="mb-2 text-sm font-bold text-black">Profile Photo</p>
                  <div className="flex flex-col gap-3 md:flex-row md:items-center">
                    {displayPhotoUrl ? (
                      <img
                        src={displayPhotoUrl}
                        alt="Profile"
                        className="h-20 w-20 rounded-full border border-slate-300 object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-xs font-bold text-slate-500">
                        NO PHOTO
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        className="w-full rounded border border-slate-300 p-2 text-sm font-semibold text-black"
                        onChange={(e) => setSelectedPhoto(e.target.files?.[0] ?? null)}
                      />
                      <button
                        type="button"
                        onClick={handlePhotoUpload}
                        disabled={uploadingPhoto}
                        className="mt-2 rounded bg-slate-900 px-3 py-2 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
                      >
                        {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold text-black">Name</label>
                  <input
                    className="w-full rounded border border-slate-300 p-2 font-bold text-black placeholder:font-semibold placeholder:text-slate-500"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold text-black">Email</label>
                  <input
                    type="email"
                    className="w-full rounded border border-slate-300 p-2 font-bold text-black placeholder:font-semibold placeholder:text-slate-500"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                  />
                </div>

                <label className="flex items-center gap-2 text-sm font-bold text-black">
                  <input
                    type="checkbox"
                    checked={changePassword}
                    onChange={(e) => setChangePassword(e.target.checked)}
                  />
                  Change password
                </label>

                {changePassword && (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-bold text-black">Current Password</label>
                      <input
                        type="password"
                        className="w-full rounded border border-slate-300 p-2 font-bold text-black"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required={changePassword}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-bold text-black">New Password</label>
                      <input
                        type="password"
                        className="w-full rounded border border-slate-300 p-2 font-bold text-black"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required={changePassword}
                      />
                    </div>
                  </div>
                )}

                {error && <p className="rounded bg-red-100 p-2 text-sm font-semibold text-red-700">{error}</p>}
                {success && <p className="rounded bg-green-100 p-2 text-sm font-semibold text-green-700">{success}</p>}

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save Profile'}
                  </button>
                  <Link
                    href="/dashboard"
                    className="rounded border border-slate-300 px-4 py-2 font-bold text-black"
                  >
                    Back to Dashboard
                  </Link>
                </div>
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
