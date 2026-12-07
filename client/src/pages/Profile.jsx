import { useEffect, useState } from 'react';
import api from '../api/axiosClient';

function decodeTokenUser() {
  try {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      id: payload.sub || payload.id || payload._id || payload.userId || '',
      name: payload.name || payload.fullName || '',
      email: payload.email || '',
      role: payload.role || 'Neighbor',
    };
  } catch {
    return null;
  }
}

export default function Profile({ onAccountDeleted }) {
  const decoded = decodeTokenUser();

  const [profile, setProfile] = useState({
    id: decoded?.id || '',
    name: decoded?.name || '',
    email: decoded?.email || '',
    role: decoded?.role || 'Neighbor',
  });
  const [formData, setFormData] = useState({
    name: decoded?.name || '',
    email: decoded?.email || '',
    password: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    let active = true;
    const tokenUser = decodeTokenUser();

    async function loadProfile() {
      try {
        const res = await api.get('/auth/me');
        const userData = res.data?.user || res.data?.data || res.data;
        if (active && userData) {
          const next = {
            id: userData._id || userData.id || tokenUser?.id || '',
            name: userData.name || userData.fullName || tokenUser?.name || '',
            email: userData.email || tokenUser?.email || '',
            role: userData.role || 'Neighbor',
          };
          setProfile(next);
          setFormData({ name: next.name, email: next.email, password: '' });
        }
      } catch {
        // Keep JWT-decoded fields if request fails
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg({ type: '', text: '' });

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
    };

    if (formData.password.trim()) {
      payload.password = formData.password.trim();
    }

    try {
      const res = await api.put('/auth/me', payload);

      if (res.data?.token) {
        localStorage.setItem('token', res.data.token);
      }

      const updated = res.data?.user || res.data?.data || res.data || payload;
      const next = {
        ...profile,
        name: updated.name || payload.name,
        email: updated.email || payload.email,
      };
      setProfile(next);
      setFormData({ name: next.name, email: next.email, password: '' });
      localStorage.setItem('user', JSON.stringify(next));
      setStatusMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Could not update profile.';
      setStatusMsg({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setStatusMsg({ type: '', text: '' });

    try {
      await api.delete('/auth/me');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      onAccountDeleted();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Could not delete account.';
      setStatusMsg({ type: 'error', text: msg });
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <p className="text-sm text-zinc-500">Loading profile...</p>
      </div>
    );
  }

  return (
    <section className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Account Management
        </span>
        <h1 className="mt-1 text-2xl font-bold text-zinc-900">My Profile</h1>
        <p className="mt-1 text-sm text-zinc-500">
          View your account details, update your profile information, or delete your account.
        </p>
      </div>

      {statusMsg.text && (
        <div
          className={`px-4 py-3 rounded-lg text-sm font-medium border ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Read Summary Card */}
      <div className="border border-zinc-200 bg-white rounded-lg p-5 space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Current Account Details
          </h2>
          <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-zinc-100 text-zinc-700">
            {profile.role}
          </span>
        </div>
        <p className="text-base font-semibold text-zinc-900">{profile.name || 'Neighbor User'}</p>
        <p className="text-sm text-zinc-600">{profile.email || 'No email in token'}</p>
        {profile.id && (
          <p className="text-xs text-zinc-400 pt-1">User ID: {profile.id}</p>
        )}
      </div>

      {/* Update User Form */}
      <form
        onSubmit={handleUpdateProfile}
        className="border border-zinc-200 bg-white rounded-lg p-6 space-y-4"
      >
        <h2 className="text-lg font-semibold text-zinc-900">Update Profile</h2>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">Full Name</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Your name"
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:border-zinc-900"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">Email Address</label>
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="you@example.com"
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:border-zinc-900"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">
            New Password{' '}
            <span className="text-zinc-400 font-normal">(leave blank to keep current)</span>
          </label>
          <input
            type="password"
            minLength={6}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="••••••••"
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:border-zinc-900"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 text-sm font-medium bg-zinc-900 text-white rounded-md hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Delete User Section */}
      <div className="border border-red-200 bg-red-50/40 rounded-lg p-6 space-y-3">
        <h2 className="text-base font-semibold text-red-900">Delete Account</h2>
        <p className="text-sm text-red-700">
          Permanently remove your account and clear your active session on this device.
        </p>

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="px-4 py-2 text-sm font-medium text-red-700 bg-white border border-red-300 rounded-md hover:bg-red-50 cursor-pointer"
          >
            Delete Account
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              disabled={deleting}
              onClick={handleDeleteAccount}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-50 cursor-pointer"
            >
              {deleting ? 'Deleting...' : 'Confirm Permanent Delete'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-3 py-2 text-sm text-zinc-600 hover:text-zinc-900 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
