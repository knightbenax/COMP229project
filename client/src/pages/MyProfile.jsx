// client/src/pages/MyProfile.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { getApiError } from '../api/axiosClient';

export default function MyProfile() {
  const { user, updateProfile, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
  });
  const [myTools, setMyTools] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!user?._id) return;

    const loadUserActivity = async () => {
      try {
        const [toolsRes, reqRes] = await Promise.all([
          api.get('/tools'),
          api.get('/borrow-requests/mine'),
        ]);
        const allTools = Array.isArray(toolsRes.data) ? toolsRes.data : [];
        setMyTools(
          allTools.filter((t) => {
            const ownerId = typeof t.owner === 'object' ? t.owner?._id : t.owner;
            return String(ownerId) === String(user._id);
          })
        );
        setMyRequests(Array.isArray(reqRes.data) ? reqRes.data : []);
      } catch (err) {
        console.error('Failed to load profile activity:', err);
      }
    };

    loadUserActivity();
  }, [user?._id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    setSaving(true);

    try {
      const payload = { name: formData.name, email: formData.email };
      if (formData.password.trim()) {
        payload.password = formData.password;
      }
      await updateProfile(payload);
      setFormData((prev) => ({ ...prev, password: '' }));
      setStatusMsg('Profile updated successfully.');
    } catch (err) {
      setErrorMsg(getApiError(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleCancelRequest = async (id) => {
    try {
      await api.delete(`/borrow-requests/${id}`);
      setMyRequests((prev) => prev.filter((r) => r._id !== id));
      setStatusMsg('Borrow request cancelled.');
    } catch (err) {
      setErrorMsg(getApiError(err, 'Unable to cancel borrow request.'));
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Delete your account permanently? This will also remove your listed tools and borrow requests.'
    );
    if (!confirmed) return;

    try {
      await deleteAccount();
      navigate('/signin', { replace: true });
    } catch (err) {
      setErrorMsg(getApiError(err, 'Failed to delete account.'));
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div className="border-b border-zinc-200 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">My Profile</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Manage your account details, listed tools, and borrow requests.
        </p>
      </div>

      {statusMsg && (
        <div className="p-3 text-sm bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 text-sm bg-red-50 text-red-700 border border-red-200 rounded-md">
          {errorMsg}
        </div>
      )}

      {/* Account Update Form */}
      <form
        onSubmit={handleUpdate}
        className="border border-zinc-200 bg-white p-6 rounded-lg space-y-4"
      >
        <h2 className="text-base font-semibold text-zinc-900">Account Information</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:border-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:border-zinc-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">
            New Password <span className="text-zinc-400 font-normal">(leave blank to keep current)</span>
          </label>
          <input
            type="password"
            minLength={6}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="••••••••"
            className="w-full sm:w-80 px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:border-zinc-900"
          />
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 text-sm font-medium bg-zinc-900 text-white rounded-md hover:bg-zinc-800 transition cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>

          <button
            type="button"
            onClick={handleDeleteAccount}
            className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-md hover:bg-red-50 transition cursor-pointer"
          >
            Delete Account
          </button>
        </div>
      </form>

      {/* User Activity Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-zinc-200 bg-white p-6 rounded-lg">
          <h2 className="text-base font-semibold text-zinc-900">
            My Listed Tools ({myTools.length})
          </h2>
          {myTools.length === 0 ? (
            <p className="mt-3 text-xs text-zinc-500">You haven&apos;t listed any tools yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-zinc-100 text-sm">
              {myTools.map((tool) => (
                <li key={tool._id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-zinc-900">{tool.name}</p>
                    <p className="text-xs text-zinc-500">
                      {tool.category} · {tool.condition}
                    </p>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded bg-zinc-100 text-zinc-700">
                    {tool.isAvailable ? 'Available' : 'Checked Out'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border border-zinc-200 bg-white p-6 rounded-lg">
          <h2 className="text-base font-semibold text-zinc-900">
            My Borrow Requests ({myRequests.length})
          </h2>
          {myRequests.length === 0 ? (
            <p className="mt-3 text-xs text-zinc-500">No borrow requests submitted yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-zinc-100 text-sm">
              {myRequests.map((req) => (
                <li key={req._id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-zinc-900">
                      {new Date(req.startDate).toLocaleDateString()} –{' '}
                      {new Date(req.endDate).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-zinc-500 capitalize">Status: {req.status}</p>
                  </div>
                  {req.status === 'pending' && (
                    <button
                      onClick={() => handleCancelRequest(req._id)}
                      className="text-xs text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}