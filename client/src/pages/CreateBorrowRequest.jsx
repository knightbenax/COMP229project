
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import {
  createBorrowRequest,
  getToolById,
} from '../api/borrowRequests';

const getError = (error) =>
  error.response?.data?.error ||
  error.message ||
  'Something went wrong. Please try again.';

export default function CreateBorrowRequest() {
  const { toolId } = useParams();
  const navigate = useNavigate();

  const [tool, setTool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    startDate: '',
    endDate: '',
  });

  const isLoggedIn = Boolean(localStorage.getItem('token'));

  useEffect(() => {
    let active = true;

    async function loadTool() {
      try {
        setLoading(true);
        setError('');

        const data = await getToolById(toolId);

        if (active) {
          setTool(data);
        }
      } catch (err) {
        if (active) {
          setError(getError(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTool();

    return () => {
      active = false;
    };
  }, [toolId]);

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');

    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    if (!form.startDate || !form.endDate) {
      setError('Please select both borrowing dates.');
      return;
    }

    if (form.endDate <= form.startDate) {
      setError('End date must be later than start date.');
      return;
    }

    try {
      setSubmitting(true);

      await createBorrowRequest({
        tool: toolId,
        startDate: form.startDate,
        endDate: form.endDate,
      });

      navigate('/borrow-requests');
    } catch (err) {
      setError(getError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-2 text-3xl font-bold">
        Request to Borrow
      </h1>

      <p className="mb-6 text-zinc-600">
        Choose the dates you would like to borrow this equipment.
      </p>

      {loading ? (
        <p>Loading equipment details...</p>
      ) : (
        <>
          {tool && (
            <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="text-xl font-semibold">
                {tool.name}
              </h2>

              <p className="mt-2">{tool.description}</p>

              <p className="mt-2 text-sm text-zinc-600">
                Category: {tool.category}
              </p>

              <p className="text-sm text-zinc-600">
                Condition: {tool.condition}
              </p>

              <p className="mt-2 font-medium">
                {tool.isAvailable ? 'Available' : 'Unavailable'}
              </p>
            </div>
          )}

          {error && (
            <div role="alert" className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
              {error}
            </div>
          )}

          {!isLoggedIn && tool && (
            <div className="mb-4 rounded-lg bg-amber-50 p-4">
              Please{' '}
              <Link to="/login" className="text-blue-600 underline">
                sign in
              </Link>{' '}
              before submitting a request.
            </div>
          )}

          {tool?.isAvailable && isLoggedIn && (
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-xl bg-white p-6 shadow-sm"
            >
              <label className="block">
                <span className="font-medium">Start Date</span>

                <input
                  type="date"
                  required
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      startDate: e.target.value,
                    })
                  }
                  className="mt-2 w-full rounded-lg border p-3"
                />
              </label>

              <label className="block">
                <span className="font-medium">End Date</span>

                <input
                  type="date"
                  required
                  value={form.endDate}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      endDate: e.target.value,
                    })
                  }
                  className="mt-2 w-full rounded-lg border p-3"
                />
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-zinc-900 px-5 py-3 font-medium text-white disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Borrow Request'}
              </button>
            </form>
          )}

          <Link
            to="/"
            className="mt-5 inline-block text-blue-600 underline"
          >
            Back to Catalog
          </Link>
        </>
      )}
    </main>
  );
}
