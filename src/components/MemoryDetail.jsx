import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMusic } from '../context/MusicContext';
import { apiFetch, getErrorMessage } from '../utils/api';
import { formatMemoryDate, timeAgo } from '../utils/date';
import { getMoodTheme, getUserTheme } from '../utils/theme';
import { MusicEmbed } from './MusicPlayer';

const REACTIONS = ['❤️', '😂', '😭', '🔥'];

function CommentSection({ memoryId, token, userId }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    let ignore = false;

    async function loadComments() {
      try {
        setLoading(true);
        const data = await apiFetch(`/api/comments/memory/${memoryId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!ignore) setComments(Array.isArray(data) ? data : []);
      } catch (requestError) {
        if (!ignore) setError(getErrorMessage(requestError, 'Unable to load comments'));
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadComments();

    return () => {
      ignore = true;
    };
  }, [memoryId, token]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [comments.length]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!text.trim() || submitting) return;

    try {
      setSubmitting(true);
      setError('');

      const comment = await apiFetch(`/api/comments/memory/${memoryId}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: text.trim() }),
      });

      setComments((previous) => [...previous, comment]);
      setText('');
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to post comment'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await apiFetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setComments((previous) => previous.filter((comment) => comment._id !== commentId));
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to delete comment'));
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Comments</h3>
        <p className="mt-1 text-sm text-slate-600">{comments.length} conversation{comments.length === 1 ? '' : 's'}</p>
      </div>

      <div className="max-h-[18rem] space-y-3 overflow-y-auto pr-1">
        {loading && Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex items-start gap-3 rounded-[1.25rem] border border-white/50 bg-white/65 p-3">
            <div className="skeleton h-9 w-9 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-3.5 w-24" />
              <div className="skeleton h-3.5 w-full" />
            </div>
          </div>
        ))}

        {!loading && comments.length === 0 && (
          <div className="rounded-[1.25rem] border border-dashed border-slate-200 bg-white/60 px-4 py-6 text-center text-sm text-slate-500">
            No comments yet. Add the first note to this memory.
          </div>
        )}

        <AnimatePresence initial={false}>
          {comments.map((comment) => (
            <motion.div
              key={comment._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex items-start gap-3 rounded-[1.25rem] border border-white/60 bg-white/72 p-3 shadow-[0_14px_35px_rgba(15,23,42,0.06)]"
            >
              {comment.userId?.avatar ? (
                <img src={comment.userId.avatar} alt={comment.userId?.name || 'User'} className="h-9 w-9 rounded-full object-cover" />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-300 text-xs font-bold text-white">
                  {(comment.userId?.name || '?').charAt(0).toUpperCase()}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="text-sm font-semibold text-slate-900">{comment.userId?.name || 'User'}</p>
                  <span className="text-[11px] text-slate-400">{timeAgo(comment.createdAt)}</span>
                </div>
                <p className="mt-1 break-words text-sm leading-6 text-slate-600">{comment.text}</p>
              </div>

              {String(comment.userId?._id || comment.userId) === String(userId) && (
                <button
                  type="button"
                  onClick={() => handleDelete(comment._id)}
                  className="text-sm font-semibold text-slate-400 transition hover:text-rose-500"
                >
                  Delete
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 rounded-[1.25rem] border border-white/70 bg-white/78 p-2">
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={500}
          placeholder="Share what made this memory special..."
          className="h-11 flex-1 rounded-2xl border border-transparent bg-white px-3.5 text-sm text-slate-700 outline-none transition focus:border-orange-200"
        />
        <motion.button
          type="submit"
          whileTap={{ scale: 0.96 }}
          disabled={!text.trim() || submitting}
          className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-[0_14px_30px_rgba(249,115,22,0.25)] transition disabled:opacity-40"
        >
          <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.126A59.768 59.768 0 0 1 21.485 12 59.77 59.77 0 0 1 3.27 20.876L6 12Zm0 0h7.5" />
          </svg>
        </motion.button>
      </form>

      {error && <p className="text-sm text-rose-500">{error}</p>}
    </div>
  );
}

export default function MemoryDetail({
  memory,
  onBack,
  onLike,
  onReaction,
  onEdit,
  onDelete,
  canManage = false,
  deleting = false,
  token,
  userId,
  mode = 'page',
}) {
  const mood = getMoodTheme(memory.mood);
  const userTheme = getUserTheme(memory.userId?._id || memory.userId);
  const { play } = useMusic();
  const reduceMotion = useReducedMotion();

  const isLiked = memory.likes?.some((id) => String(id) === String(userId));

  const reactionCounts = useMemo(() => {
    const counts = {};
    REACTIONS.forEach((emoji) => {
      const total = (memory.reactions || []).filter((reaction) => reaction.type === emoji).length;
      if (total > 0) counts[emoji] = total;
    });
    return counts;
  }, [memory.reactions]);

  const myReactions = useMemo(() => (
    (memory.reactions || [])
      .filter((reaction) => String(reaction.userId) === String(userId))
      .map((reaction) => reaction.type)
  ), [memory.reactions, userId]);

  const track = {
    _id: memory._id,
    caption: memory.caption,
    songUrl: memory.songUrl,
    userName: memory.userId?.name,
  };

  const containerClass = mode === 'page'
    ? 'relative overflow-hidden rounded-[2rem] border border-[#3d2a1a]/15 bg-[#fff8ef] shadow-[0_24px_90px_rgba(92,51,23,0.16)]'
    : 'relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/60 shadow-[0_24px_90px_rgba(15,23,42,0.26)]';

  return (
    <section className={containerClass}>
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 scale-110 bg-cover bg-center blur-[70px]"
          style={{ backgroundImage: `url(${memory.imageUrl})`, filter: mode === 'page' ? 'brightness(0.8) blur(70px)' : 'brightness(0.4) blur(70px)' }}
        />
        <div className={`absolute inset-0 bg-gradient-to-br ${mood.gradient} ${mode === 'page' ? 'opacity-15' : 'opacity-20'}`} />
      </div>

      <motion.div
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0.16 : 0.28 }}
        className="relative flex min-h-[calc(100vh-10rem)] w-full flex-col xl:flex-row"
      >
        <div className="relative flex-1 px-3 pb-3 pt-14 sm:px-5 sm:pb-5 sm:pt-20 xl:sticky xl:top-0 xl:flex xl:min-h-[calc(100vh-10rem)] xl:items-center xl:px-8">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className={`absolute left-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md transition sm:left-5 sm:top-5 ${
                mode === 'page' ? 'bg-[#fff2d9] text-[#6f4424] hover:bg-[#ffe7bc]' : 'bg-black/30 text-white hover:bg-black/45'
              }`}
              aria-label="Back"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
              </svg>
            </button>
          )}

          <div className="relative w-full overflow-visible rounded-none sm:rounded-[2rem]">
            <div className="absolute -left-2 top-10 hidden h-20 w-20 rotate-[-12deg] rounded-2xl bg-[#ffd166]/60 blur-sm sm:block" />
            <div className="absolute -right-1 bottom-10 hidden h-16 w-16 rotate-[18deg] rounded-full bg-[#ff7b72]/45 blur-sm sm:block" />
            <div className="relative rotate-[-1.2deg] overflow-hidden rounded-[1.6rem] border-[10px] border-white shadow-[0_32px_90px_rgba(92,51,23,0.28)] sm:rotate-[-2deg] xl:h-[78vh]">
              <div className="relative h-[32vh] min-h-[16rem] overflow-hidden bg-black sm:h-[52vh] xl:h-full">
              <img src={memory.imageUrl} alt={memory.caption || 'Memory'} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1b120c]/60 via-transparent to-transparent" />
              <div className="absolute left-4 top-4 rotate-[-8deg] rounded-full bg-[#fff2d9]/92 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a5530] shadow-md">
                Director's cut
              </div>

              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full bg-gradient-to-r ${mood.gradient} px-3 py-1 text-xs font-semibold text-white shadow-lg`}>
                    {mood.emoji} {mood.label}
                  </span>
                  <span className="rounded-full bg-black/25 px-3 py-1 text-xs font-medium text-white/85 backdrop-blur-md">
                    {formatMemoryDate(memory.memoryDate)}
                  </span>
                  <span className="rounded-full bg-black/25 px-3 py-1 text-xs font-medium text-white/85 backdrop-blur-md">
                    {timeAgo(memory.memoryDate)}
                  </span>
                </div>

                <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight text-white sm:text-4xl xl:text-5xl">
                  {memory.caption || 'Untitled memory'}
                </h1>
                <p className="mt-2 text-sm text-white/75 sm:text-base">
                  Feels like a goofy freeze-frame from a movie nobody took seriously.
                </p>
              </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="relative w-full bg-[linear-gradient(180deg,rgba(255,247,232,0.96),rgba(255,241,221,0.96))] px-4 py-5 shadow-[-20px_0_60px_rgba(92,51,23,0.14)] backdrop-blur-2xl sm:px-5 sm:py-6 xl:min-h-[calc(100vh-10rem)] xl:w-[28rem] xl:px-6">
          <div className="absolute left-5 top-5 h-8 w-16 rotate-[-8deg] rounded-sm bg-[#fff4a8]/75 shadow-sm" />
          <div className="absolute right-8 top-28 h-7 w-7 rounded-full border-2 border-dashed border-[#d28f63]/35" />
          <div className="flex h-full flex-col gap-5">
            {canManage && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onEdit}
                  className="rounded-full bg-[#fff2df] px-4 py-2 text-sm font-semibold text-[#7d5030] transition hover:bg-[#ffe8c8]"
                >
                  Edit scene
                </button>
                <button
                  type="button"
                  onClick={onDelete}
                  disabled={deleting}
                  className="rounded-full bg-[#ffe1dd] px-4 py-2 text-sm font-semibold text-[#d95757] transition hover:bg-[#ffd2cc] disabled:opacity-60"
                >
                  {deleting ? 'Deleting...' : 'Delete scene'}
                </button>
              </div>
            )}

            <div className="flex items-center gap-3">
              {memory.userId?.avatar ? (
                <img src={memory.userId.avatar} alt={memory.userId?.name || 'User'} className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ background: memory.userId?.color || userTheme.accent }}
                >
                  {(memory.userId?.name || '?').charAt(0).toUpperCase()}
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-[#4e2e1a]">{memory.userId?.name || 'You'}</p>
                <p className="text-sm text-[#9a6b45]">{formatMemoryDate(memory.memoryDate)} • {timeAgo(memory.memoryDate)}</p>
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-[#efcfaa] bg-[rgba(255,252,246,0.9)] p-4 shadow-[0_18px_50px_rgba(92,51,23,0.08)]">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#b07d58]">Plot summary</p>
              <p className="mt-3 font-marker text-2xl leading-tight text-[#5b341b] sm:text-[2rem]">
                {memory.caption || 'Untitled memory'}
              </p>
              <p className="mt-3 text-sm leading-6 text-[#8b5d3a]">
                The kind of scene that deserves dramatic zoom-ins, bad acting, and one perfect soundtrack cue.
              </p>
            </div>

            {memory.songUrl && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#b07d58]">Theme song</p>
                    <p className="mt-1 text-sm text-[#8b5d3a]">For maximum fake-cinematic nonsense.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => play(track)}
                    className="rounded-full bg-gradient-to-r from-[#ff8a5b] to-[#ff5d73] px-3.5 py-2 text-xs font-semibold text-white shadow-[0_14px_30px_rgba(255,123,114,0.28)]"
                  >
                    Hit play
                  </button>
                </div>
                <MusicEmbed songUrl={memory.songUrl} track={track} />
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <motion.button
                type="button"
                onClick={() => onLike(memory._id)}
                whileTap={{ scale: 0.96 }}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                  isLiked ? 'bg-[#ffe1dd] text-[#d95757]' : 'bg-[#fff2df] text-[#7d5030] hover:bg-[#ffe8c8]'
                }`}
              >
                <span>{isLiked ? '♥' : '♡'}</span>
                <span>{memory.likes?.length || 0} dramatic gasp{(memory.likes?.length || 0) === 1 ? '' : 's'}</span>
              </motion.button>

              {REACTIONS.map((emoji) => (
                <motion.button
                  key={emoji}
                  type="button"
                  onClick={() => onReaction(memory._id, emoji)}
                  whileHover={reduceMotion ? undefined : { y: -1 }}
                  whileTap={{ scale: 0.92 }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition ${
                    myReactions.includes(emoji) ? 'bg-[#6b3f26] text-white' : 'bg-[#fff2df] text-[#7d5030] hover:bg-[#ffe8c8]'
                  }`}
                >
                  <span>{emoji}</span>
                  {reactionCounts[emoji] ? <span className="text-xs">{reactionCounts[emoji]}</span> : null}
                </motion.button>
              ))}
            </div>

            <div className="rounded-[1.5rem] border border-[#efcfaa] bg-[rgba(255,252,246,0.86)] p-4 shadow-[0_18px_50px_rgba(92,51,23,0.07)]">
              <CommentSection memoryId={memory._id} token={token} userId={userId} />
            </div>
          </div>
        </aside>
      </motion.div>
    </section>
  );
}
