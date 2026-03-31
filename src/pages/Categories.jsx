import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { SkeletonCategory, EmptyState, SectionIntro } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { apiFetch, getErrorMessage } from '../utils/api';
import { formatShortDate } from '../utils/date';
import { getUserTheme } from '../utils/theme';

function CreateCategoryModal({ onClose, onCreated, open }) {
  const { token } = useAuth();
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError('');
      const category = await apiFetch('/api/categories', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, description }),
      });

      onCreated(category);
      setTitle('');
      setDescription('');
      onClose();
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to create category'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-md sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            className="flex max-h-[88dvh] min-h-[52dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[2rem] border border-white/70 bg-white/92 shadow-[0_24px_90px_rgba(15,23,42,0.2)] backdrop-blur-2xl sm:max-h-[90vh] sm:min-h-0 sm:rounded-[2rem]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/70 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-500">Category</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-950">Create a new collection</h2>
              </div>
              <button type="button" onClick={onClose} className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-200 hover:text-slate-700">Close</button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-4 pt-4 sm:px-6 sm:pb-6">
              {error && <p className="rounded-[1rem] border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-500">{error}</p>}

              <form id="create-category-form" onSubmit={handleSubmit} className={`${error ? 'mt-4' : ''} space-y-4`}>
                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold text-slate-700">Title</span>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Weekend getaway"
                    className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-orange-300"
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold text-slate-700">Description</span>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="What ties this category together?"
                    className="rounded-2xl border border-orange-100 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-orange-300"
                  />
                </label>
              </form>
            </div>

            <div className="border-t border-white/70 bg-white/92 px-5 py-3 sm:px-6 sm:py-4">
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button type="button" onClick={onClose} className="h-12 rounded-2xl border border-slate-200 px-5 text-sm font-semibold text-slate-600">Cancel</button>
                <button type="submit" form="create-category-form" disabled={submitting} className="h-12 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 px-5 text-sm font-semibold text-white disabled:opacity-50">
                  {submitting ? 'Creating...' : 'Create category'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CategoryCard({ category, index }) {
  const theme = getUserTheme(category.createdBy);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="tape-surface overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/82 p-4 shadow-[0_18px_60px_rgba(15,23,42,0.08)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className="flex h-11 w-11 rotate-[-5deg] items-center justify-center rounded-2xl text-sm font-bold text-white"
          style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}bb)` }}
        >
          {category.title.charAt(0).toUpperCase()}
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
          {formatShortDate(category.createdAt)}
        </span>
      </div>
      <h3 className="mt-4 font-marker text-lg text-slate-950">{category.title}</h3>
      <p className="mt-2 line-clamp-3 font-handwriting text-lg leading-6 text-slate-500">
        {category.description || 'A suspiciously dramatic shelf for keeping related scenes in one place.'}
      </p>
    </motion.article>
  );
}

export default function Categories() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/api/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCategories(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  return (
    <div className="space-y-8">
      <SectionIntro
        eyebrow="Story Buckets"
        title="Pick the shelf for each scene"
        subtitle="These are the folders with theater-kid energy. Toss memories into mini sagas, weird eras, and accidental trilogies."
        action={(
          <button
            type="button"
            onClick={() => navigate('/categories/new')}
            className="inline-flex h-12 rotate-[-2deg] items-center justify-center rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 px-5 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(249,115,22,0.24)]"
          >
            Add a new shelf
          </button>
        )}
      />

      {loading ? (
        <SkeletonCategory />
      ) : categories.length === 0 ? (
        <EmptyState icon="📁" title="No shelves built yet" subtitle="Make one category and the vault stops looking like a pile of loose scenes on the editing room floor." />
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((category, index) => (
            <CategoryCard key={category._id} category={category} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
