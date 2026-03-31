import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SectionIntro, Surface } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { apiFetch, getErrorMessage } from '../utils/api';

export default function NewCategoryPage() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      setError('');
      await apiFetch('/api/categories', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, description }),
      });
      navigate('/categories');
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to create category'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionIntro
        eyebrow="New Category"
        title="Create a new story arc"
        subtitle="The category creator now lives on a proper page instead of a modal."
      />

      <Surface className="overflow-hidden border-[#3d2a1a]/10 bg-[linear-gradient(180deg,rgba(255,248,238,0.92),rgba(255,240,220,0.86))]">
        <div className="border-b border-white/70 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-500">Category</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-950">Create a new collection</h2>
            </div>
            <button type="button" onClick={() => navigate(-1)} className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-200 hover:text-slate-700">Back</button>
          </div>
        </div>

        <div className="px-5 pb-4 pt-4 sm:px-6 sm:pb-6">
          {error && <p className="rounded-[1rem] border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-500">{error}</p>}

          <form onSubmit={handleSubmit} className={`${error ? 'mt-4' : ''} space-y-4`}>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-700">Title</span>
              <input type="text" required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Weekend getaway" className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-orange-300" />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-700">Description</span>
              <textarea rows={5} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What ties this category together?" className="rounded-2xl border border-orange-100 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-orange-300" />
            </label>

            <div className="flex flex-col-reverse gap-3 border-t border-white/70 pt-4 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => navigate(-1)} className="h-12 rounded-2xl border border-slate-200 px-5 text-sm font-semibold text-slate-600">Cancel</button>
              <button type="submit" disabled={submitting} className="h-12 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 px-5 text-sm font-semibold text-white disabled:opacity-50">
                {submitting ? 'Creating...' : 'Create category'}
              </button>
            </div>
          </form>
        </div>
      </Surface>
    </div>
  );
}
