import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { EmptyState, LoadingSpinner, SectionIntro } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import { formatClock, formatMemoryDate, timeAgo } from '../utils/date';
import { getMoodTheme, getUserTheme } from '../utils/theme';

function TimelineItem({ memory, onClick }) {
  const mood = getMoodTheme(memory.mood);
  const userTheme = getUserTheme(memory.userId?._id || memory.userId);
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={() => onClick(memory)}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      className="tape-surface w-full overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/82 text-left shadow-[0_18px_60px_rgba(15,23,42,0.08)]"
    >
      <div className="relative h-44 overflow-hidden sm:h-48">
        <img src={memory.imageUrl} alt={memory.caption || 'Memory'} loading="lazy" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-slate-950/5 to-transparent" />
        <div className="absolute left-3 top-3 rounded-full bg-black/30 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
          {mood.emoji} {formatClock(memory.createdAt)}
        </div>
        {memory.songUrl && (
          <div className="absolute right-3 top-3 rounded-full bg-black/30 p-2 text-white backdrop-blur-md">
            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
            </svg>
          </div>
        )}
      </div>

      <div className="space-y-3 p-4">
        <div>
          <h3 className="line-clamp-2 font-marker text-lg text-slate-950">{memory.caption || 'Untitled memory'}</h3>
          <p className="mt-1 font-handwriting text-lg leading-none text-slate-500">{timeAgo(memory.memoryDate)}</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          {memory.userId?.avatar ? (
            <img src={memory.userId.avatar} alt={memory.userId?.name || 'User'} className="h-7 w-7 rounded-full object-cover" />
          ) : (
            <div className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: memory.userId?.color || userTheme.accent }}>
              {(memory.userId?.name || '?').charAt(0).toUpperCase()}
            </div>
          )}
          <span className="truncate">{memory.userId?.name || 'You'}</span>
          <span>•</span>
          <span>{memory.likes?.length || 0} likes</span>
        </div>
      </div>
    </motion.button>
  );
}

function groupMemories(memories) {
  const grouped = memories.reduce((accumulator, memory) => {
    const key = formatMemoryDate(memory.memoryDate || memory.createdAt);
    if (!accumulator[key]) accumulator[key] = [];
    accumulator[key].push(memory);
    return accumulator;
  }, {});

  return Object.entries(grouped);
}

export default function Timeline() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [memories, setMemories] = useState([]);

  useEffect(() => {
    async function loadMemories() {
      try {
        setLoading(true);
        const data = await apiFetch('/api/memories', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMemories(Array.isArray(data) ? data : []);
      } finally {
        setLoading(false);
      }
    }

    loadMemories();
  }, [token]);

  const groups = useMemo(() => groupMemories(memories), [memories]);

  return (
    <div className="space-y-8">
      <SectionIntro
        eyebrow="Montage Reel"
        title="Scenes in gloriously questionable order"
        subtitle="This is the part of the movie where everything cuts together, the music swells, and somebody definitely runs through a parking lot in slow motion."
      />

      {loading ? (
        <LoadingSpinner text="Loading timeline..." />
      ) : groups.length === 0 ? (
        <EmptyState icon="🗓️" title="No montage yet" subtitle="Drop in a few memories and this page turns into the recap sequence nobody asked for but everyone watches anyway." />
      ) : (
        <div className="relative space-y-8">
          <div className="absolute bottom-0 left-5 top-0 w-px bg-gradient-to-b from-orange-300 via-rose-200 to-transparent sm:left-1/2" />

          {groups.map(([date, items]) => (
            <section key={date} className="space-y-4">
              <div className="relative flex items-center gap-3 pl-0 sm:justify-center">
                <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-lg">
                  <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth={1.7} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3.75 8.25h16.5M5.25 5.25h13.5A1.5 1.5 0 0 1 20.25 6.75v12A1.5 1.5 0 0 1 18.75 20.25H5.25a1.5 1.5 0 0 1-1.5-1.5v-12a1.5 1.5 0 0 1 1.5-1.5Z" />
                  </svg>
                </div>
                <div className="rounded-full bg-white px-4 py-2 shadow-sm">
                  <p className="font-marker text-sm text-slate-900">{date}</p>
                  <p className="font-handwriting text-base leading-none text-slate-400">{items.length} scenes</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {items.map((memory) => (
                  <TimelineItem key={memory._id} memory={memory} onClick={(item) => navigate(`/memories/${item._id}`)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
