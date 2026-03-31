import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Surface, SectionIntro } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { apiFetch, getErrorMessage } from '../utils/api';
import { getUserTheme } from '../utils/theme';

export default function Profile() {
  const { token, updateUser, user } = useAuth();
  const fileRef = useRef(null);
  const theme = getUserTheme(user?.id || user?._id);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file) => {
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      setUploading(true);
      setMessage({ type: '', text: '' });

      const nextUser = await apiFetch('/api/auth/avatar', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      updateUser(nextUser);
      setMessage({ type: 'success', text: 'Profile photo updated.' });
    } catch (requestError) {
      setMessage({ type: 'error', text: getErrorMessage(requestError, 'Unable to update profile photo') });
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please choose an image file.' });
      return;
    }

    setPreview(URL.createObjectURL(file));
    handleUpload(file);
  };

  const avatarSrc = preview || user?.avatar;

  return (
    <div className="space-y-8">
      <SectionIntro
        eyebrow="Cast Card"
        title="Your starring role"
        subtitle="Swap the poster photo, keep the credits tidy, and make sure your face is ready for the wildly unnecessary sequel."
      />

      <Surface className="p-5 sm:p-8">
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-6">
          <div className="flex flex-col items-center rounded-[1.75rem] bg-gradient-to-br from-orange-50 via-white to-rose-50 p-6 text-center">
            <div className="relative">
              {avatarSrc ? (
                <img src={avatarSrc} alt="Avatar" className="h-28 w-28 rotate-[-3deg] rounded-full border-4 border-white object-cover shadow-[0_20px_50px_rgba(15,23,42,0.12)] sm:h-32 sm:w-32" />
              ) : (
                <div
                  className="flex h-28 w-28 rotate-[-3deg] items-center justify-center rounded-full border-4 border-white text-4xl font-bold text-white shadow-[0_20px_50px_rgba(15,23,42,0.12)] sm:h-32 sm:w-32"
                  style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}bb)` }}
                >
                  {(user?.name || '?').charAt(0).toUpperCase()}
                </div>
              )}

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center rounded-full bg-slate-950 text-white shadow-lg transition hover:scale-[1.02]"
              >
                {uploading ? '…' : '+'}
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
            </div>

            <h2 className="mt-5 font-marker text-2xl text-slate-950">{user?.name}</h2>
            <p className="mt-1 font-handwriting text-xl leading-none text-slate-500">{user?.email}</p>

            {message.text && (
              <p className={`mt-4 rounded-full px-4 py-2 text-sm font-medium ${message.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'}`}>
                {message.text}
              </p>
            )}
          </div>

          <div className="grid gap-4">
            <div className="tape-surface rounded-[1.5rem] bg-white/85 p-5 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
              <p className="font-marker text-xs uppercase tracking-[0.2em] text-slate-400">Screen name</p>
              <p className="mt-3 text-lg font-semibold text-slate-900">{user?.name}</p>
            </div>
            <div className="tape-surface rounded-[1.5rem] bg-white/85 p-5 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
              <p className="font-marker text-xs uppercase tracking-[0.2em] text-slate-400">Fan mail inbox</p>
              <p className="mt-3 text-lg font-semibold text-slate-900">{user?.email}</p>
            </div>
            <div className="rounded-[1.5rem] bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white shadow-[0_20px_50px_rgba(15,23,42,0.18)]">
              <p className="font-marker text-xs uppercase tracking-[0.2em] text-white/60">Current arc</p>
              <p className="mt-3 font-handwriting text-2xl leading-tight">Main character energy: active. Soundtrack: dramatic. Hair in the wind: implied.</p>
            </div>
          </div>
        </div>
      </Surface>
    </div>
  );
}
