import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SkeletonPage } from '../components/UI';
import { buildApiUrl } from '../utils/api';

async function safeJson(res) {
  const text = await res.text();
  return text ? JSON.parse(text) : {};
}

const rotations = [-2, 1.5, -1, 2, -1.5, 0.5, -0.5, 1, -2.5, 1.8];

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);
  return isMobile;
}

function CommentSection({ memoryId, token, userId }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(buildApiUrl(`/api/comments/memory/${memoryId}`), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.text())
      .then((t) => {
        const data = t ? JSON.parse(t) : [];
        if (Array.isArray(data)) setComments(data);
      })
      .finally(() => setLoading(false));
  }, [memoryId, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(buildApiUrl(`/api/comments/memory/${memoryId}`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: text.trim() }),
      });
      const data = await safeJson(res);
      if (res.ok) {
        setComments((prev) => [...prev, data]);
        setText('');
      }
    } catch {
      // silent fail
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      const res = await fetch(buildApiUrl(`/api/comments/${commentId}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
      }
    } catch {
      // silent fail
    }
  };

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="overflow-hidden"
    >
      <div className="px-3 pb-3 pt-1 border-t border-gray-100 bg-gray-50/50">
        {loading ? (
          <p className="text-xs text-gray-400 py-2">Loading comments...</p>
        ) : (
          <div className="space-y-2.5 max-h-48 sm:max-h-40 overflow-y-auto py-2">
            {comments.length === 0 && (
              <p className="text-xs text-gray-400 italic">No comments yet</p>
            )}
            {comments.map((comment) => (
              <motion.div
                key={comment._id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2"
              >
                <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-[10px] font-bold text-indigo-600">
                    {(comment.userId?.name || '?').charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-semibold text-gray-800">
                    {comment.userId?.name || 'User'}
                  </span>
                  <p className="text-xs text-gray-600 break-words leading-relaxed">
                    {comment.text}
                  </p>
                </div>
                {String(comment.userId?._id || comment.userId) === String(userId) && (
                  <button
                    onClick={() => handleDelete(comment._id)}
                    className="text-gray-300 hover:text-red-500 text-xs sm:opacity-0 sm:group-hover:opacity-100 transition shrink-0 mt-0.5 p-1"
                  >
                    &times;
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a comment..."
            maxLength={500}
            className="flex-1 min-w-0 text-sm px-3 py-2 bg-white border border-gray-200 rounded-full focus:ring-1 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition placeholder:text-gray-400"
          />
          <motion.button
            type="submit"
            disabled={!text.trim() || submitting}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-indigo-700 transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
            </svg>
          </motion.button>
        </form>
      </div>
    </motion.div>
  );
}

const REACTIONS = ['❤️', '😂', '😭', '🔥'];

function ReactionPicker({ onReact, visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className="absolute bottom-12 right-0 bg-white rounded-full shadow-lg px-1.5 py-1 flex items-center gap-0.5 z-20"
        >
          {REACTIONS.map((emoji) => (
            <motion.button
              key={emoji}
              onClick={(e) => {
                e.stopPropagation();
                onReact(emoji);
              }}
              whileHover={{ scale: 1.4 }}
              whileTap={{ scale: 0.8 }}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition text-lg"
            >
              {emoji}
            </motion.button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PolaroidCard({ memory, index, onDelete, onLike, onReaction, userId, token }) {
  const isMobile = useIsMobile();
  const rotation = isMobile ? 0 : rotations[index % rotations.length];
  const isLiked = memory.likes?.some(
    (id) => String(id) === String(userId)
  );
  const likeCount = memory.likes?.length || 0;
  const [showComments, setShowComments] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const pickerTimer = useRef(null);

  const reactions = memory.reactions || [];
  const reactionCounts = {};
  REACTIONS.forEach((e) => {
    const count = reactions.filter((r) => r.type === e).length;
    if (count > 0) reactionCounts[e] = count;
  });
  const myReactions = reactions
    .filter((r) => String(r.userId) === String(userId))
    .map((r) => r.type);

  const handlePickerOpen = () => {
    pickerTimer.current = setTimeout(() => setShowPicker(true), 400);
  };
  const handlePickerClose = () => {
    clearTimeout(pickerTimer.current);
    setShowPicker(false);
  };

  const date = new Date(memory.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const userName = memory.userId?.name || 'You';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 40, rotate: rotation - 3 }}
      animate={{ opacity: 1, y: 0, rotate: rotation }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      whileHover={
        isMobile
          ? {}
          : {
              scale: 1.05,
              rotate: 0,
              zIndex: 10,
              boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
            }
      }
      className="bg-white shadow-md sm:shadow-lg cursor-pointer relative group break-inside-avoid mb-4 sm:mb-6 overflow-hidden"
      style={{ transformOrigin: 'center center' }}
    >
      <div className="p-2 sm:p-3">
        <div className="relative overflow-hidden rounded-sm">
          <motion.img
            src={memory.imageUrl}
            alt={memory.caption || 'Memory'}
            className="w-full object-cover"
            loading="lazy"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          />
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(memory._id);
            }}
            initial={{ opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            className="absolute top-2 right-2 w-7 h-7 bg-black/70 text-white rounded-full flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-xs"
          >
            &times;
          </motion.button>

          <div
            className="absolute bottom-2 right-2"
            onMouseEnter={handlePickerOpen}
            onMouseLeave={handlePickerClose}
          >
            <ReactionPicker
              visible={showPicker}
              onReact={(emoji) => {
                onReaction(memory._id, emoji);
                setShowPicker(false);
              }}
            />
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                onLike(memory._id);
              }}
              whileTap={{ scale: 1.4 }}
              className="w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:bg-white transition"
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={isLiked ? 'liked' : 'not-liked'}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                >
                  {isLiked ? (
                    <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                    </svg>
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>

          {Object.keys(reactionCounts).length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-2 left-2 flex items-center gap-1"
            >
              {REACTIONS.filter((e) => reactionCounts[e]).map((emoji) => (
                <motion.span
                  key={emoji}
                  whileHover={{ scale: 1.2 }}
                  className={`text-xs font-medium px-1.5 py-0.5 rounded-full backdrop-blur-sm ${
                    myReactions.includes(emoji)
                      ? 'bg-indigo-500/80 text-white'
                      : 'bg-black/60 text-white'
                  }`}
                >
                  {emoji} {reactionCounts[emoji]}
                </motion.span>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      <div className="px-3 pb-2 flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          {memory.caption && (
            <p className="text-sm text-gray-800 font-handwriting truncate mb-0.5">
              {memory.caption}
            </p>
          )}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-500 truncate">
              {userName}
            </span>
            <span className="text-[10px] text-gray-300">·</span>
            <span className="text-xs text-gray-400 whitespace-nowrap">{date}</span>
          </div>
        </div>

        <motion.button
          onClick={(e) => {
            e.stopPropagation();
            setShowComments((prev) => !prev);
          }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          className="w-8 h-8 bg-gray-100 hover:bg-indigo-100 rounded-full flex items-center justify-center transition shrink-0"
        >
          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
          </svg>
        </motion.button>
      </div>

      <AnimatePresence>
        {showComments && (
          <CommentSection
            memoryId={memory._id}
            token={token}
            userId={userId}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function UploadModal({ open, onClose, onUploaded }) {
  const { token } = useAuth();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!open) return;
    fetch(buildApiUrl('/api/categories'), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.text())
      .then((text) => {
        const data = text ? JSON.parse(text) : [];
        if (Array.isArray(data)) setCategories(data);
      });
  }, [open, token]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setError('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (!dropped || !dropped.type.startsWith('image/')) return;
    setFile(dropped);
    setPreview(URL.createObjectURL(dropped));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select an image');
      return;
    }
    if (!categoryId) {
      setError('Please select a category');
      return;
    }

    setError('');
    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append('image', file);
    formData.append('caption', caption);
    formData.append('categoryId', categoryId);

    try {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', buildApiUrl('/api/memories'));
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          setProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      const result = await new Promise((resolve, reject) => {
        xhr.onload = () => {
          try {
            const text = xhr.responseText;
            const data = text ? JSON.parse(text) : {};
            if (xhr.status >= 200 && xhr.status < 300) resolve(data);
            else reject(new Error(data.message || `Server error: ${xhr.status}`));
          } catch {
            reject(new Error(`Server returned status ${xhr.status}`));
          }
        };
        xhr.onerror = () => reject(new Error('Network error. Is the server running?'));
        xhr.ontimeout = () => reject(new Error('Upload timed out'));
        xhr.timeout = 30000;
        xhr.send(formData);
      });

      onUploaded(result);
      resetForm();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setPreview(null);
    setCaption('');
    setCategoryId('');
    setProgress(0);
    setError('');
  };

  const handleClose = () => {
    if (!uploading) {
      resetForm();
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
            onClick={handleClose}
          >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="glass-card rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-lg p-5 sm:p-6 space-y-5 max-h-[85vh] sm:max-h-[90vh] overflow-y-auto mx-0 sm:mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Upload Memory</h2>
              <button
                onClick={handleClose}
                disabled={uploading}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                &times;
              </button>
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image
                </label>
                {preview ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="relative rounded-xl overflow-hidden border border-gray-200"
                  >
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-56 object-cover"
                    />
                    {!uploading && (
                      <button
                        type="button"
                        onClick={() => {
                          setFile(null);
                          setPreview(null);
                        }}
                        className="absolute top-2 right-2 w-8 h-8 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80 transition"
                      >
                        &times;
                      </button>
                    )}
                  </motion.div>
                ) : (
                  <label
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    className="flex flex-col items-center justify-center h-56 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition"
                  >
                    <div className="text-center">
                      <svg
                        className="w-10 h-10 text-gray-400 mx-auto mb-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M12 16v-8m0 0l-3 3m3-3l3 3M6.75 20.25h10.5A2.25 2.25 0 0019.5 18V6a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 6v12a2.25 2.25 0 002.25 2.25z"
                        />
                      </svg>
                      <p className="text-sm text-gray-500">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        PNG, JPG, WEBP up to 5MB
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition bg-white"
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.title}
                    </option>
                  ))}
                </select>
                {categories.length === 0 && (
                  <p className="text-xs text-amber-600 mt-1">
                    Create a category first before uploading memories
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Caption
                </label>
                <textarea
                  rows={2}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition resize-none"
                  placeholder="Add a caption..."
                />
              </div>

              {uploading && (
                <div className="space-y-1">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <motion.div
                      className="bg-indigo-600 h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 text-right">{progress}%</p>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={uploading}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  disabled={uploading || !file || categories.length === 0}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-xl font-medium hover:from-orange-600 hover:to-rose-600 shadow-lg shadow-orange-200/50 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {uploading ? `Uploading ${progress}%...` : 'Upload'}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Memories() {
  const { token, user } = useAuth();
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState('');
  const [categories, setCategories] = useState([]);

  const fetchMemories = useCallback(async () => {
    try {
      const query = filterCategory ? `?categoryId=${filterCategory}` : '';
      const res = await fetch(buildApiUrl(`/api/memories${query}`), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await safeJson(res);
      if (res.ok) setMemories(data);
    } finally {
      setLoading(false);
    }
  }, [token, filterCategory]);

  useEffect(() => {
    fetch(buildApiUrl('/api/categories'), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.text())
      .then((text) => {
        const data = text ? JSON.parse(text) : [];
        if (Array.isArray(data)) setCategories(data);
      });
  }, [token]);

  useEffect(() => {
    fetchMemories();
  }, [fetchMemories]);

  const handleUploaded = (memory) => {
    setMemories((prev) => [memory, ...prev]);
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(buildApiUrl(`/api/memories/${id}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setMemories((prev) => prev.filter((m) => m._id !== id));
      }
    } catch {
      // silent fail
    }
  };

  const handleLike = async (id) => {
    try {
      const res = await fetch(buildApiUrl(`/api/memories/${id}/like`), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await safeJson(res);
      if (res.ok) {
        setMemories((prev) =>
          prev.map((m) => (m._id === id ? { ...m, likes: data.likes } : m))
        );
      }
    } catch {
      // silent fail
    }
  };

  const handleReaction = async (id, type) => {
    try {
      const res = await fetch(buildApiUrl(`/api/memories/${id}/reaction`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type }),
      });
      const data = await safeJson(res);
      if (res.ok) {
        setMemories((prev) =>
          prev.map((m) => (m._id === id ? { ...m, reactions: data.reactions } : m))
        );
      }
    } catch {
      // silent fail
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Memories</h1>
          <p className="text-gray-500 mt-0.5 sm:mt-1 text-sm sm:text-base">Your photo gallery</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 sm:gap-3"
        >
          <select
            value={filterCategory}
            onChange={(e) => {
              setFilterCategory(e.target.value);
              setLoading(true);
            }}
            className="flex-1 sm:flex-none px-2 sm:px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.title}
              </option>
            ))}
          </select>
          <Link
            to="/slideshow"
            className="px-4 py-2 sm:py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition whitespace-nowrap text-sm sm:text-base no-underline flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
            </svg>
            Slideshow
          </Link>
          <motion.button
            onClick={() => setModalOpen(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-xl font-medium hover:from-orange-600 hover:to-rose-600 shadow-lg shadow-orange-200/50 whitespace-nowrap text-sm sm:text-base"
          >
            + Upload
          </motion.button>
        </motion.div>
      </div>

      {loading ? (
        <SkeletonPage type="polaroid" />
      ) : memories.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl text-center py-20"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            className="w-20 h-20 bg-gradient-to-br from-orange-100 to-rose-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg"
          >
            <svg
              className="w-10 h-10 text-orange-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
              />
            </svg>
          </motion.div>
          <p className="text-gray-600 font-medium text-lg">No memories yet</p>
          <p className="text-gray-400 text-sm mt-1">
            Upload your first photo to start your gallery
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {memories.map((mem, index) => (
              <PolaroidCard
                key={mem._id}
                memory={mem}
                index={index}
                onDelete={handleDelete}
                onLike={handleLike}
                onReaction={handleReaction}
                userId={user?.id || user?._id}
                token={token}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <UploadModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onUploaded={handleUploaded}
      />
    </div>
  );
}
