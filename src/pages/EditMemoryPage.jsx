import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import MemoryForm from '../components/MemoryForm';
import { EmptyState, LoadingSpinner } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

export default function EditMemoryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [memory, setMemory] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadMemory() {
      try {
        setLoading(true);
        setNotFound(false);
        const data = await apiFetch(`/api/memories/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!ignore) setMemory(data);
      } catch (error) {
        if (!ignore) {
          if (error.message === 'Memory not found') setNotFound(true);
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

  const userId = user?.id || user?._id;
  const isOwner = memory && String(memory.userId?._id || memory.userId) === String(userId);

  if (loading) {
    return <LoadingSpinner text="Loading editor..." />;
  }

  if (notFound || !memory) {
    return <EmptyState icon="🎬" title="Memory not found" subtitle="That scene is gone, so there is nothing left to edit." />;
  }

  if (!isOwner) {
    return <EmptyState icon="🚫" title="Not your scene" subtitle="Only the owner of a memory can rewrite its caption, mood, or soundtrack." />;
  }

  const handleUpdate = async ({ caption, categoryId, memoryDate, songUrl, mood }) => {
    const updated = await apiFetch(`/api/memories/${id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ caption, categoryId, memoryDate, songUrl, mood }),
    });

    navigate(`/memories/${updated._id}`, { replace: true });
  };

  return <MemoryForm mode="edit" initialMemory={memory} onSubmit={handleUpdate} />;
}
