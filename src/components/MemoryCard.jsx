import { memo, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMusic } from '../context/MusicContext';
import { formatShortDate, timeAgo } from '../utils/date';
import { getMoodTheme, getUserTheme } from '../utils/theme';
import { MusicBadge } from './MusicPlayer';

const REACTIONS = ['❤️', '😂', '😭', '🔥'];

function MemoryCardComponent({ index = 0, memory, onClick, onLike, onReaction, userId }) {
  const [showReactions, setShowReactions] = useState(false);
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

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 250, damping: 24, delay: index * 0.03 }}
      whileHover={reduceMotion ? undefined : { y: -4, scale: 1.01 }}
      className="group perspective-[1400px]"
    >
      <button
        type="button"
        onClick={() => onClick(memory)}
        className={`relative flex h-full w-full flex-col overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/82 text-left shadow-[0_18px_60px_rgba(15,23,42,0.10)] transition ${mood.bgClass}`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.55),transparent_45%)] opacity-70" />
        <div className="relative aspect-[4/3] overflow-hidden">
          <motion.img
            src={memory.imageUrl}
            alt={memory.caption || 'Memory'}
            loading="lazy"
            className="h-full w-full object-cover"
            whileHover={reduceMotion ? undefined : { scale: 1.04 }}
            transition={{ duration: 0.28 }}
          />
          <div
            className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: `radial-gradient(circle at top, ${mood.glow}, transparent 65%)` }}
          />

          <div className="absolute left-2 top-2 flex max-w-[75%] items-center gap-1.5 sm:left-3 sm:top-3">
            <span className={`rounded-full bg-gradient-to-r ${mood.gradient} px-2.5 py-1 text-[10px] font-semibold text-white shadow-md sm:text-[11px]`}>
              {mood.emoji} {mood.label}
            </span>
            {memory.songUrl && (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-md">
                <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
                </svg>
              </span>
            )}
          </div>

          <div className="absolute right-2 top-2 sm:right-3 sm:top-3">
            {memory.userId?.avatar ? (
              <img
                src={memory.userId.avatar}
                alt={memory.userId?.name || 'User'}
                className="h-8 w-8 rounded-full border border-white/60 object-cover shadow-lg sm:h-9 sm:w-9"
              />
            ) : (
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/50 text-[11px] font-bold text-white shadow-lg sm:h-9 sm:w-9"
                style={{ background: memory.userId?.color || userTheme.accent }}
              >
                {(memory.userId?.name || '?').charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="absolute bottom-2 right-2 flex items-center gap-1.5 sm:bottom-3 sm:right-3">
            <motion.button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onLike(memory._id);
              }}
              whileTap={{ scale: 0.9 }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-md backdrop-blur-md transition hover:bg-white"
              aria-label="Like memory"
            >
              {isLiked ? (
                <svg className="h-4.5 w-4.5 text-rose-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z" />
                </svg>
              ) : (
                <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                </svg>
              )}
            </motion.button>

            <div className="relative">
              <motion.button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setShowReactions((value) => !value);
                }}
                whileTap={{ scale: 0.9 }}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/25 text-white shadow-md backdrop-blur-md transition hover:bg-black/35"
                aria-label="Open reactions"
              >
                <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth={2.4} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 5.25v13.5M18.75 12H5.25" />
                </svg>
              </motion.button>

              <AnimatePresence>
                {showReactions && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.92 }}
                    transition={{ duration: 0.16 }}
                    className="absolute bottom-11 right-0 z-20 flex items-center gap-1 rounded-full border border-white/70 bg-white/92 p-1 shadow-xl"
                  >
                    {REACTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onReaction(memory._id, emoji);
                          setShowReactions(false);
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-base transition hover:bg-slate-100"
                      >
                        {emoji}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {Object.keys(reactionCounts).length > 0 && (
            <div className="absolute bottom-2 left-2 flex max-w-[70%] flex-wrap gap-1 sm:bottom-3 sm:left-3">
              {REACTIONS.filter((emoji) => reactionCounts[emoji]).map((emoji) => (
                <span
                  key={emoji}
                  className={`rounded-full px-2 py-1 text-[10px] font-semibold backdrop-blur-md ${
                    myReactions.includes(emoji) ? 'bg-white/85 text-slate-800' : 'bg-black/35 text-white'
                  }`}
                >
                  {emoji} {reactionCounts[emoji]}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="relative flex flex-1 flex-col gap-3 p-3 sm:p-4">
          <div className="space-y-1.5">
            <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900 sm:text-lg">
              {memory.caption || 'Untitled memory'}
            </h3>
            <p className="line-clamp-1 text-xs text-slate-500 sm:text-sm">
              {memory.userId?.name || 'You'} • {formatShortDate(memory.memoryDate)} • {timeAgo(memory.memoryDate)}
            </p>
          </div>

          <div className="mt-auto flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">Engagement</p>
              <p className="text-sm font-semibold text-slate-700">
                {memory.likes?.length || 0} like{memory.likes?.length === 1 ? '' : 's'}
              </p>
            </div>

            {memory.songUrl && (
              <div onClick={(event) => event.stopPropagation()}>
                <MusicBadge
                  songUrl={memory.songUrl}
                  onClick={() => play({
                    _id: memory._id,
                    caption: memory.caption,
                    songUrl: memory.songUrl,
                    userName: memory.userId?.name,
                  })}
                />
              </div>
            )}
          </div>
        </div>
      </button>
    </motion.article>
  );
}

const MemoryCard = memo(MemoryCardComponent);

export default MemoryCard;
