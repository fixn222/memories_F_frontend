import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { apiFetch, buildApiUrl, getErrorMessage } from '../utils/api';
import { MOODS } from '../utils/theme';

export default function UploadModal({ onClose, onUploaded, open }) {
  const { token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [memoryDate, setMemoryDate] = useState('');
  const [songUrl, setSongUrl] = useState('');
  const [mood, setMood] = useState('happy');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!open) return undefined;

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
  }, [open, token]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const resetForm = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setCaption('');
    setCategoryId('');
    setMemoryDate('');
    setSongUrl('');
    setMood('happy');
    setError('');
    setProgress(0);
  };

  const handleClose = () => {
    if (uploading) return;
    resetForm();
    onClose();
  };

  const setSelectedFile = (selectedFile) => {
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith('image/')) {
      setError('Please choose an image file');
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!file) {
      setError('Please select an image');
      return;
    }

    if (!categoryId) {
      setError('Please select a category');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);
    formData.append('caption', caption);
    formData.append('categoryId', categoryId);
    formData.append('mood', mood);
    if (memoryDate) formData.append('memoryDate', memoryDate);
    if (songUrl) formData.append('songUrl', songUrl);

    setUploading(true);
    setProgress(0);
    setError('');

    try {
      const request = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', buildApiUrl('/api/memories'));
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);

        xhr.upload.onprogress = (progressEvent) => {
          if (progressEvent.lengthComputable) {
            setProgress(Math.round((progressEvent.loaded / progressEvent.total) * 100));
          }
        };

        xhr.onload = () => {
          try {
            const response = xhr.responseText ? JSON.parse(xhr.responseText) : {};
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve(response);
            } else {
              reject(new Error(response.message || 'Upload failed'));
            }
          } catch {
            reject(new Error('Upload failed'));
          }
        };

        xhr.onerror = () => reject(new Error('Network error while uploading'));
        xhr.ontimeout = () => reject(new Error('Upload timed out'));
        xhr.timeout = 30000;
        xhr.send(formData);
      });

      onUploaded(request);
      handleClose();
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to save memory'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-md sm:items-center sm:p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="flex max-h-[92dvh] min-h-[70dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[2rem] border border-white/70 bg-white/92 shadow-[0_24px_90px_rgba(15,23,42,0.2)] backdrop-blur-2xl sm:max-h-[92vh] sm:min-h-0 sm:rounded-[2rem]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/70 px-4 pb-4 pt-4 sm:px-6 sm:pt-6">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-500">New memory</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-950">Capture a moment with mood and music</h2>
                <p className="mt-2 max-w-xl text-sm text-slate-500">
                  Optimized for mobile uploads, smaller cards, and fast image rendering across the vault.
                </p>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
                aria-label="Close upload modal"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-4 pt-4 sm:px-6 sm:pb-6">
              {error && (
                <div className="rounded-[1.25rem] border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                  {error}
                </div>
              )}

              <form id="upload-memory-form" onSubmit={handleSubmit} className={`${error ? 'mt-4' : ''} space-y-4`}>
                <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
                <div className="space-y-4">
                  {preview ? (
                    <div className="relative overflow-hidden rounded-[1.5rem] border border-white/70 bg-slate-100">
                      <img src={preview} alt="Preview" className="h-48 w-full object-cover sm:h-72" />
                      {!uploading && (
                        <button
                          type="button"
                          onClick={() => {
                            setFile(null);
                            if (preview) URL.revokeObjectURL(preview);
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
                      className="flex h-48 cursor-pointer flex-col items-center justify-center rounded-[1.5rem] border-2 border-dashed border-orange-200 bg-gradient-to-br from-orange-50 to-white px-5 text-center transition hover:border-orange-300 hover:bg-orange-50/70 sm:h-72 sm:px-6"
                    >
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-orange-500 shadow-[0_16px_40px_rgba(249,115,22,0.12)]">
                        <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.7} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V7.5m0 0L8.25 11.25M12 7.5l3.75 3.75M4.5 19.5h15" />
                        </svg>
                      </div>
                      <p className="mt-4 text-base font-semibold text-slate-900">Tap to pick a photo</p>
                      <p className="mt-1 text-sm text-slate-500">You can still drag and drop on desktop. Mobile keeps this sheet compact.</p>
                      <input type="file" accept="image/*" className="hidden" onChange={(event) => setSelectedFile(event.target.files?.[0])} />
                    </label>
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
                        className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-orange-300"
                      >
                        <option value="">Select a category</option>
                        {categories.map((category) => (
                          <option key={category._id} value={category._id}>{category.title}</option>
                        ))}
                      </select>
                    ) : (
                      <div className="rounded-[1.25rem] border border-dashed border-orange-200 bg-orange-50/70 px-4 py-3 text-sm text-slate-600">
                        No categories yet. Create one from the Categories page first, then come back to add this memory.
                      </div>
                    )}
                  </label>

                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-slate-700">Caption</span>
                    <input
                      type="text"
                      value={caption}
                      onChange={(event) => setCaption(event.target.value)}
                      placeholder="Describe what happened"
                      className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-orange-300"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="grid gap-1.5">
                      <span className="text-sm font-semibold text-slate-700">Memory date</span>
                      <input
                        type="date"
                        value={memoryDate}
                        onChange={(event) => setMemoryDate(event.target.value)}
                        className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-orange-300"
                      />
                    </label>

                    <label className="grid gap-1.5">
                      <span className="text-sm font-semibold text-slate-700">Mood</span>
                      <select
                        value={mood}
                        onChange={(event) => setMood(event.target.value)}
                        className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-orange-300"
                      >
                        {Object.entries(MOODS).map(([key, value]) => (
                          <option key={key} value={key}>{value.emoji} {value.label}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="grid gap-1.5">
                    <span className="text-sm font-semibold text-slate-700">Music link</span>
                    <input
                      type="url"
                      value={songUrl}
                      onChange={(event) => setSongUrl(event.target.value)}
                      placeholder="Spotify, YouTube, SoundCloud, or direct audio"
                      className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-orange-300"
                    />
                    <span className="text-xs text-slate-400">The sticky player keeps this soundtrack active across navigation.</span>
                  </label>
                  </div>
                </div>

                {uploading && (
                  <div className="rounded-[1.25rem] border border-orange-100 bg-orange-50/70 p-3">
                    <div className="h-2 overflow-hidden rounded-full bg-orange-100">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-rose-500"
                      />
                    </div>
                    <p className="mt-2 text-right text-xs font-semibold text-orange-600">{progress}% uploaded</p>
                  </div>
                )}
              </form>
            </div>

            <div className="border-t border-white/70 bg-white/92 px-4 py-3 sm:px-6 sm:py-4">
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={uploading}
                  className="h-12 rounded-2xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  form="upload-memory-form"
                  whileTap={{ scale: 0.98 }}
                  disabled={uploading || !file || categories.length === 0}
                  className="h-12 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 px-5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(249,115,22,0.22)] transition disabled:opacity-50"
                >
                  {uploading ? `Uploading ${progress}%` : categories.length === 0 ? 'Create category first' : 'Save memory'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
