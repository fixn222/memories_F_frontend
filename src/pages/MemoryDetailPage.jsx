import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import MemoryDetail from '../components/MemoryDetail';
import { EmptyState, LoadingSpinner, SectionIntro } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { apiFetch, getErrorMessage } from '../utils/api';

export default function MemoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [memory, setMemory] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadMemory() {
      try {
        setLoading(true);
        setNotFound(false);
        setError('');
        const data = await apiFetch(`/api/memories/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!ignore) setMemory(data);
      } catch (error) {
        if (!ignore) {
          if (error.message === 'Memory not found') {
            setNotFound(true);
          }
          setMemory(null);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadMemory();

    return () => {
      ignore = true;
    };
  }, [id, token]);

  const patchMemory = useCallback((updater) => {
    setMemory((previous) => (previous ? { ...previous, ...updater } : previous));
  }, []);

  const handleLike = useCallback(async (memoryId) => {
    const data = await apiFetch(`/api/memories/${memoryId}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    patchMemory({ likes: data.likes });
  }, [patchMemory, token]);

  const handleReaction = useCallback(async (memoryId, type) => {
    const data = await apiFetch(`/api/memories/${memoryId}/reaction`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ type }),
    });
    patchMemory({ reactions: data.reactions });
  }, [patchMemory, token]);

  const userId = user?.id || user?._id;
  const canManage = String(memory?.userId?._id || memory?.userId) === String(userId);

  const handleDelete = useCallback(async () => {
    if (!memory || deleting) return;
    if (!window.confirm('Delete this memory scene? This cannot be undone.')) return;

    try {
      setDeleting(true);
      setError('');
      await apiFetch(`/api/memories/${memory._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to delete memory'));
    } finally {
      setDeleting(false);
    }
  }, [deleting, memory, navigate, token]);

  if (loading) {
    return <LoadingSpinner text="Loading memory..." />;
  }

  if (notFound || !memory) {
    return (
      <EmptyState
        icon="🖼️"
        title="Memory not found"
        subtitle="This memory may have been removed or the link is no longer valid."
      />
    );
  }

  return (
    <div className="space-y-6">
      <SectionIntro
        eyebrow="Scene Select"
        title="A tiny chaotic memory movie"
        subtitle="Less polished app screen, more silly freeze-frame scrapbook energy."
      />

      {error && (
        <div className="rounded-[1.25rem] border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          {error}
        </div>
      )}

      <MemoryDetail
        memory={memory}
        mode="page"
        onBack={() => navigate(-1)}
        onLike={handleLike}
        onReaction={handleReaction}
        onEdit={canManage ? () => navigate(`/memories/${memory._id}/edit`) : undefined}
        onDelete={canManage ? handleDelete : undefined}
        canManage={canManage}
        deleting={deleting}
        token={token}
        userId={userId}
      />
    </div>
  );
}
