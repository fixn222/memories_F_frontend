import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import MemoryCard from '../components/MemoryCard';
import { EmptyState, SectionIntro, SkeletonSection, Surface } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import { getUserTheme } from '../utils/theme';

function CategorySection({ category, index, memories, onLike, onMemoryClick, onReaction, userId }) {
  const theme = getUserTheme(category.createdBy);

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.05 }}
      className="space-y-4"
    >
      <div className="flex items-center gap-3">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-bold text-white shadow-lg"
          style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}bb)` }}
        >
          {category.title.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-semibold text-slate-950">{category.title}</h2>
          <p className="truncate text-sm text-slate-500">{category.description || 'Saved memories grouped into a curated set.'}</p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-500 shadow-sm">
          {memories.length}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {memories.map((memory, memoryIndex) => (
            <MemoryCard
              key={memory._id}
              index={memoryIndex}
              memory={memory}
              onClick={onMemoryClick}
              onLike={onLike}
              onReaction={onReaction}
              userId={userId}
            />
          ))}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}

export default function Vault() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [memories, setMemories] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      const [memoryData, categoryData] = await Promise.all([
        apiFetch('/api/memories', { headers }),
        apiFetch('/api/categories', { headers }),
      ]);

      setMemories(Array.isArray(memoryData) ? memoryData : []);
      setCategories(Array.isArray(categoryData) ? categoryData : []);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const grouped = useMemo(() => (
    categories
      .map((category) => ({
        category,
        memories: memories.filter((memory) => {
          const categoryId = memory.categoryId?._id || memory.categoryId;
          return String(categoryId) === String(category._id);
        }),
      }))
      .filter((group) => group.memories.length > 0)
  ), [categories, memories]);

  const patchMemory = useCallback((id, updater) => {
    setMemories((previous) => previous.map((memory) => (
      memory._id === id ? { ...memory, ...updater } : memory
    )));
  }, []);

  const handleLike = useCallback(async (id) => {
    const data = await apiFetch(`/api/memories/${id}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    patchMemory(id, { likes: data.likes });
  }, [patchMemory, token]);

  const handleReaction = useCallback(async (id, type) => {
    const data = await apiFetch(`/api/memories/${id}/reaction`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ type }),
    });
    patchMemory(id, { reactions: data.reactions });
  }, [patchMemory, token]);

  const userId = user?.id || user?._id;

  return (
    <div className="space-y-8">
      <SectionIntro
        eyebrow="Opening Credits"
        title="Your weird little memory movie"
        subtitle="Less sleek dashboard, more scrapbook full of dramatic screenshots, goofy flashbacks, and overcommitted soundtrack moments."
        action={(
          <motion.button
            type="button"
            onClick={() => navigate('/memories/new')}
            whileTap={{ scale: 0.98 }}
            className="inline-flex h-12 items-center justify-center rounded-2xl bg-gradient-to-r from-[#ff8a5b] to-[#ff5d73] px-5 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(255,123,114,0.28)]"
          >
            Add a scene
          </motion.button>
        )}
      />

      <Surface className="relative overflow-hidden border-[#3d2a1a]/10 bg-[linear-gradient(180deg,rgba(255,248,238,0.92),rgba(255,240,220,0.86))] px-4 py-4 sm:px-6 sm:py-5">
        <div className="absolute -right-4 top-3 h-14 w-14 rotate-[18deg] rounded-full bg-[#ffb86b]/45 blur-sm" />
        <div className="absolute left-10 top-2 h-8 w-20 rotate-[-8deg] rounded-sm bg-[#fff4a8]/75 shadow-sm" />
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[1.5rem] border border-[#efcfaa] bg-[rgba(255,252,246,0.85)] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b07d58]">Scenes</p>
            <p className="mt-2 text-3xl font-bold text-[#5b341b]">{memories.length}</p>
          </div>
          <div className="rounded-[1.5rem] border border-[#efcfaa] bg-[rgba(255,252,246,0.85)] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b07d58]">Story arcs</p>
            <p className="mt-2 text-3xl font-bold text-[#5b341b]">{categories.length}</p>
          </div>
          <div className="rounded-[1.5rem] bg-gradient-to-br from-[#ff8a5b] to-[#ff5d73] p-4 text-white shadow-[0_16px_40px_rgba(255,123,114,0.24)]">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">Mood</p>
            <p className="mt-2 font-marker text-lg leading-snug">Chaotic montage energy with zero professional restraint.</p>
          </div>
        </div>
      </Surface>

      {loading ? (
        <div className="space-y-8">
          <SkeletonSection />
          <SkeletonSection />
        </div>
      ) : grouped.length === 0 ? (
        <EmptyState
          icon="📸"
          title="The movie has no scenes yet"
          subtitle="Create a category and upload your first ridiculous flashback."
        />
      ) : (
        <div className="space-y-8">
          {grouped.map((group, index) => (
            <CategorySection
              key={group.category._id}
              category={group.category}
              index={index}
              memories={group.memories}
              onLike={handleLike}
              onMemoryClick={(memory) => navigate(`/memories/${memory._id}`)}
              onReaction={handleReaction}
              userId={userId}
            />
          ))}
        </div>
      )}

    </div>
  );
}
