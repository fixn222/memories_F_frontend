import { useNavigate } from 'react-router-dom';
import MemoryForm from '../components/MemoryForm';
import { useAuth } from '../context/AuthContext';
import { buildApiUrl } from '../utils/api';

export default function NewMemoryPage() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const handleCreate = async ({ file, caption, categoryId, memoryDate, songUrl, mood, setProgress }) => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('caption', caption);
    formData.append('categoryId', categoryId);
    formData.append('mood', mood);
    if (memoryDate) formData.append('memoryDate', memoryDate);
    if (songUrl) formData.append('songUrl', songUrl);

    const memory = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', buildApiUrl('/api/memories'));
      if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);

      xhr.upload.onprogress = (progressEvent) => {
        if (progressEvent.lengthComputable) {
          setProgress(Math.round((progressEvent.loaded / progressEvent.total) * 100));
        }
      };

      xhr.onload = () => {
        try {
          const response = xhr.responseText ? JSON.parse(xhr.responseText) : {};
          if (xhr.status >= 200 && xhr.status < 300) resolve(response);
          else reject(new Error(response.message || 'Upload failed'));
        } catch {
          reject(new Error('Upload failed'));
        }
      };

      xhr.onerror = () => reject(new Error('Network error while uploading'));
      xhr.ontimeout = () => reject(new Error('Upload timed out'));
      xhr.timeout = 30000;
      xhr.send(formData);
    });

    navigate(`/memories/${memory._id}`);
  };

  return <MemoryForm mode="create" onSubmit={handleCreate} />;
}
