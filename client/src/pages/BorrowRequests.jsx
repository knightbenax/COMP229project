import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  getMyBorrowRequests,
  getBorrowRequestById,
  updateBorrowRequest,
  cancelBorrowRequest,
  getToolById,
} from '../api/borrowRequests';

const getError = (error) =>
  error.response?.data?.error ||
  error.message ||
  'Something went wrong. Please try again.';

const getToolId = (tool) =>
  typeof tool === 'object' && tool !== null
    ? tool._id
    : tool;

const dateForInput = (date) =>
  date ? String(date).slice(0, 10) : '';

const formatDate = (date) => {
  if (!date) return 'N/A';

  return new Date(date).toLocaleDateString('en-CA', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export default function BorrowRequests() {
  const [requests, setRequests] = useState([]);
  const [toolNames, setToolNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [saving, setSaving] = useState(false);

  const [dates, setDates] = useState({
    startDate: '',
    endDate: '',
  });

  const isLoggedIn = Boolean(localStorage.getItem('token'));

  // Display the tool name instead of its MongoDB ID
  const displayTool = (tool) => {
    if (typeof tool === 'object' && tool?.name) {
      return tool.name;
    }

    const id = getToolId(tool);

    return toolNames[id] || id || 'Unknown Tool';
  };

  // Retrieve tool names using the existing Tools API
  async function loadToolNames(requestList) {
    const ids = [
      ...new Set(
        requestList
          .map((request) => getToolId(request.tool))
          .filter(Boolean)
      ),
    ];

    const results = await Promise.all(
      ids.map(async (id) => {
        try {
          const tool = await getToolById(id);
          return [id, tool.name || id];
        } catch {
          // Keep the ID if the tool cannot be retrieved
          return [id, id];
        }
      })
    );

    setToolNames(Object.fromEntries(results));
  }

  // Load requests and refresh the selected details
  async function loadRequests() {
    try {
      setLoading(true);
      setError('');

      const data = await getMyBorrowRequests();

      setRequests(data);
      await loadToolNames(data);

      // Keep the details panel synchronized
      setSelectedRequest((previous) => {
        if (!previous) return null;

        return (
          data.find((request) => request._id === previous._id) ||
          null
        );
      });
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isLoggedIn) {
      loadRequests();
    } else {
      setLoading(false);
    }
  }, [isLoggedIn]);

  // READ: View one borrow request
  async function viewDetails(id) {
    try {
      setError('');

      const data = await getBorrowRequestById(id);
      setSelectedRequest(data);
    } catch (err) {
      setError(getError(err));
    }
  }

  // Start editing a pending request
  function startEditing(request) {
    setEditingId(request._id);
    setMessage('');
    setError('');

    setDates({
      startDate: dateForInput(request.startDate),
      endDate: dateForInput(request.endDate),
    });
  }

  // UPDATE: Change borrowing dates
  async function saveDates(id) {
    setError('');
    setMessage('');

    if (!dates.startDate || !dates.endDate) {
      setError('Both borrowing dates are required.');
      return;
    }

    if (dates.endDate <= dates.startDate) {
      setError('End date must be later than start date.');
      return;
    }

    try {
      setSaving(true);

      const updatedRequest = await updateBorrowRequest(
        id,
        dates
      );

      // Immediately update the displayed request
      setRequests((previous) =>
        previous.map((request) =>
          request._id === id ? updatedRequest : request
        )
      );

      // Also update the Request Details panel
      setSelectedRequest((previous) =>
        previous?._id === id ? updatedRequest : previous
      );

      setEditingId(null);
      setMessage('Borrow request updated successfully.');

      await loadRequests();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  }

  // DELETE: Cancel a pending borrowing request
  async function handleCancel(id) {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this borrow request?'
    );

    if (!confirmed) return;

    try {
      setError('');
      setMessage('');

      await cancelBorrowRequest(id);

      setRequests((previous) =>
        previous.filter((request) => request._id !== id)
      );

      setSelectedRequest((previous) =>
        previous?._id === id ? null : previous
      );

      setEditingId(null);
      setMessage('Borrow request cancelled successfully.');

      await loadRequests();
    } catch (err) {
      setError(getError(err));
    }
  }

  if (!isLoggedIn) {
    return (
      <main className="mx-auto max-w-4xl p-6">
        <h1 className="text-2xl font-bold">
          My Borrow Requests
        </h1>

        <p className="mt-4">
          Please sign in to view your borrowing requests.
        </p>

        <Link
          to="/login"
          className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-white"
        >
          Sign In
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-2 text-3xl font-bold">
        My Borrow Requests
      </h1>

      <p className="mb-6 text-zinc-600">
        View and manage your equipment borrowing requests.
      </p>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-red-100 p-3 text-red-700"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="mb-4 rounded-lg bg-green-100 p-3 text-green-800"
        >
          {message}
        </div>
      )}

      {loading ? (
        <p>Loading requests...</p>
      ) : requests.length === 0 ? (
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p>
            You haven't submitted any borrowing requests yet.
          </p>

          <Link
            to="/"
            className="mt-4 inline-block text-blue-600 underline"
          >
            Browse available tools
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <article
              key={request._id}
              className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">
                  {displayTool(request.tool)}
                </h2>

                <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm capitalize">
                  {request.status}
                </span>
              </div>

              <p>
                <strong>Start:</strong>{' '}
                {formatDate(request.startDate)}
              </p>

              <p>
                <strong>End:</strong>{' '}
                {formatDate(request.endDate)}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => viewDetails(request._id)}
                  className="rounded-lg bg-zinc-200 px-4 py-2"
                >
                  View Details
                </button>

                {request.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => startEditing(request)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                    >
                      Edit Dates
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCancel(request._id)}
                      className="rounded-lg bg-red-600 px-4 py-2 text-white"
                    >
                      Cancel Request
                    </button>
                  </>
                )}
              </div>

              {editingId === request._id && (
                <div className="mt-5 rounded-lg bg-zinc-50 p-4">
                  <h3 className="mb-3 font-semibold">
                    Update Borrowing Dates
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      Start Date
                      <input
                        type="date"
                        value={dates.startDate}
                        onChange={(e) =>
                          setDates({
                            ...dates,
                            startDate: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border p-2"
                      />
                    </label>

                    <label className="block">
                      End Date
                      <input
                        type="date"
                        value={dates.endDate}
                        onChange={(e) =>
                          setDates({
                            ...dates,
                            endDate: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border p-2"
                      />
                    </label>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveDates(request._id)}
                      className="rounded-lg bg-green-600 px-4 py-2 text-white disabled:opacity-50"
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-lg border px-4 py-2"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {selectedRequest && (
        <section className="mt-6 rounded-xl border bg-white p-5">
          <h2 className="mb-3 text-xl font-semibold">
            Request Details
          </h2>

          <p>
            <strong>Request ID:</strong>{' '}
            {selectedRequest._id}
          </p>

          <p>
            <strong>Tool:</strong>{' '}
            {displayTool(selectedRequest.tool)}
          </p>

          <p>
            <strong>Status:</strong>{' '}
            {selectedRequest.status}
          </p>

          <p>
            <strong>Start:</strong>{' '}
            {formatDate(selectedRequest.startDate)}
          </p>

          <p>
            <strong>End:</strong>{' '}
            {formatDate(selectedRequest.endDate)}
          </p>

          <button
            type="button"
            onClick={() => setSelectedRequest(null)}
            className="mt-4 rounded-lg border px-4 py-2"
          >
            Close Details
          </button>
        </section>
      )}
    </main>
  );
}
