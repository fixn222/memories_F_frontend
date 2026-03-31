import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SectionIntro, Surface } from './UI';
import { useAuth } from '../context/AuthContext';
import { apiFetch, getErrorMessage } from '../utils/api';
import { MOODS } from '../utils/theme';

export default function MemoryForm({
  mode = 'create',
  initialMemory = null,
  onSubmit,
  loading = false,
}) {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(initialMemory?.imageUrl || null);
  const [caption, setCaption] = useState(initialMemory?.caption || '');
  const [categoryId, setCategoryId] = useState(initialMemory?.categoryId?._id || initialMemory?.categoryId || '');
  const [memoryDate, setMemoryDate] = useState(
    initialMemory?.memoryDate ? new Date(initialMemory.memoryDate).toISOString().slice(0, 10) : ''
  );
  const [songUrl, setSongUrl] = useState(initialMemory?.songUrl || '');
  const [mood, setMood] = useState(initialMemory?.mood || 'happy');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);

  const isEditing = mode === 'edit';

  useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const data = await apiFetch('/api/categories', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!ignore) setCategories(Array.isArray(data) ? data : []);
      } catch (requestError) {
        if (!ignore) setError(getErrorMessage(requestError, 'Unable to load categories'));
      }
    }

    loadCategories();
    return () => {
      ignore = true;
    };
  }, [token]);

  useEffect(() => {
    setPreview(initialMemory?.imageUrl || null);
    setCaption(initialMemory?.caption || '');
    setCategoryId(initialMemory?.categoryId?._id || initialMemory?.categoryId || '');
    setMemoryDate(initialMemory?.memoryDate ? new Date(initialMemory.memoryDate).toISOString().slice(0, 10) : '');
    setSongUrl(initialMemory?.songUrl || '');
    setMood(initialMemory?.mood || 'happy');
  }, [initialMemory]);

  useEffect(() => () => {
    if (file && preview && preview.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }
  }, [file, preview]);

  const setSelectedFile = (selectedFile) => {
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith('image/')) {
      setError('Please choose an image file');
      return;
    }

    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isEditing && !file) {
      setError('Please select an image');
      return;
    }

    if (!categoryId) {
      setError('Please select a category');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setProgress(0);

      await onSubmit({
        file,
        caption,
        categoryId,
        memoryDate,
        songUrl,
        mood,
        setProgress,
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError, isEditing ? 'Unable to update memory' : 'Unable to save memory'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionIntro
        eyebrow={isEditing ? 'Director Notes' : 'New Scene'}
        title={isEditing ? 'Retouch the scene' : 'Add a fresh flashback'}
        subtitle={isEditing ? 'Change the caption, mood, date, or category without leaving the dedicated page flow.' : 'Same upload flow, but now it lives on its own page instead of a modal.'}
      />

      <Surface className="overflow-hidden border-[#3d2a1a]/10 bg-[linear-gradient(180deg,rgba(255,248,238,0.92),rgba(255,240,220,0.86))]">
        <div className="border-b border-white/70 px-4 pb-4 pt-4 sm:px-6 sm:pt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-marker text-xs uppercase tracking-[0.22em] text-orange-500">{isEditing ? 'Edit memory' : 'New memory'}</p>
              <h2 className="mt-2 font-marker text-2xl text-slate-950">{isEditing ? 'Rewrite the little details' : 'Capture a moment with mood and music'}</h2>
              <p className="mt-2 font-handwriting text-xl leading-6 text-slate-500">{isEditing ? 'The photo stays put for now, but the scene metadata is fully editable.' : 'Built as a proper page for mobile instead of a bottom sheet.'}</p>
            </div>
            <button type="button" onClick={() => navigate(-1)} className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-200 hover:text-slate-700">
              Back
            </button>
          </div>
        </div>

        <div className="px-4 pb-4 pt-4 sm:px-6 sm:pb-6">
          {error && <div className="rounded-[1.25rem] border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</div>}

          <form onSubmit={handleSubmit} className={`${error ? 'mt-4' : ''} space-y-4`}>
            <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="space-y-4">
                {preview ? (
                  <div className="relative overflow-hidden rounded-[1.5rem] border border-white/70 bg-slate-100">
                    <img src={preview} alt="Preview" className="h-56 w-full object-cover sm:h-72" />
                    {!submitting && !isEditing && (
                      <button
                        type="button"
                        onClick={() => {
                          setFile(null);
                          if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
                          setPreview(null);
                        }}
                        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md"
                      >
                        <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m6 6 12 12M18 6 6 18" />
                        </svg>
                      </button>
                    )}
                  </div>
                ) : (
                  <label
                    onDrop={(event) => {
                      event.preventDefault();
                      setSelectedFile(event.dataTransfer.files?.[0]);
                    }}
                    onDragOver={(event) => event.preventDefault()}
                    className="flex h-56 cursor-pointer flex-col items-center justify-center rounded-[1.5rem] border-2 border-dashed border-orange-200 bg-gradient-to-br from-orange-50 to-white px-5 text-center transition hover:border-orange-300 hover:bg-orange-50/70 sm:h-72 sm:px-6"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-orange-500 shadow-[0_16px_40px_rgba(249,115,22,0.12)]">
                      <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.7} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V7.5m0 0L8.25 11.25M12 7.5l3.75 3.75M4.5 19.5h15" />
                      </svg>
                    </div>
                    <p className="mt-4 text-base font-semibold text-slate-900">Pick a photo</p>
                    <p className="mt-1 text-sm text-slate-500">Desktop supports drag and drop too.</p>
                    <input type="file" accept="image/*" className="hidden" onChange={(event) => setSelectedFile(event.target.files?.[0])} />
                  </label>
                )}

                {isEditing && (
                  <div className="rounded-[1.25rem] border border-dashed border-orange-200 bg-orange-50/70 px-4 py-3 text-sm text-slate-600">
                    Image replacement is not wired into edit yet. This page currently updates the scene details around the existing photo.
                  </div>
                )}
              </div>

              <div className="grid gap-4">
                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold text-slate-700">Category</span>
                  {categories.length > 0 ? (
                    <select
                      required
                      value={categoryId}
                      onChange={(event) => setCategoryId(event.target.value)}
                      disabled={loading}
                      className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-orange-300 disabled:opacity-60"
                    >
                      <option value="">Select a category</option>
                      {categories.map((category) => (
                        <option key={category._id} value={category._id}>{category.title}</option>
                      ))}
                    </select>
                  ) : (
                    <div className="rounded-[1.25rem] border border-dashed border-orange-200 bg-orange-50/70 px-4 py-3 text-sm text-slate-600">
                      No categories yet. <Link to="/categories/new" className="font-semibold text-orange-600">Create one here</Link>.
                    </div>
                  )}
                </label>

                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold text-slate-700">Caption</span>
                  <input type="text" value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="Describe what happened" className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-orange-300" />
                </label>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-slate-700">Memory date</span>
                    <input type="date" value={memoryDate} onChange={(event) => setMemoryDate(event.target.value)} className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-orange-300" />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-slate-700">Mood</span>
                    <select value={mood} onChange={(event) => setMood(event.target.value)} className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-orange-300">
                      {Object.entries(MOODS).map(([key, value]) => (
                        <option key={key} value={key}>{value.emoji} {value.label}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold text-slate-700">Music link</span>
                  <input type="url" value={songUrl} onChange={(event) => setSongUrl(event.target.value)} placeholder="Spotify, YouTube, SoundCloud, or direct audio" className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-orange-300" />
                  <span className="text-xs text-slate-400">The sticky player will carry this song across pages.</span>
                </label>
              </div>
            </div>

            {!isEditing && submitting && (
              <div className="rounded-[1.25rem] border border-orange-100 bg-orange-50/70 p-3">
                <div className="h-2 overflow-hidden rounded-full bg-orange-100">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="h-full rounded-full bg-gradient-to-r from-orange-500 to-rose-500" />
                </div>
                <p className="mt-2 text-right text-xs font-semibold text-orange-600">{progress}% uploaded</p>
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-white/70 pt-4 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => navigate(-1)} disabled={submitting} className="h-12 rounded-2xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
                Cancel
              </button>
              <motion.button type="submit" whileTap={{ scale: 0.98 }} disabled={submitting || (!isEditing && !file) || categories.length === 0 || loading} className="h-12 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 px-5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(249,115,22,0.22)] transition disabled:opacity-50">
                {submitting
                  ? (isEditing ? 'Saving scene...' : `Uploading ${progress}%`)
                  : categories.length === 0
                    ? 'Create category first'
                    : isEditing
                      ? 'Save changes'
                      : 'Save memory'}
              </motion.button>
            </div>
          </form>
        </div>
      </Surface>
    </div>
  );
}
