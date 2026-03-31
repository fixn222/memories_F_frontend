import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError('');
      await register(name, email, password);
      navigate('/');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="gradient-main flex min-h-screen items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="tape-surface w-full max-w-md rounded-[2rem] border border-white/70 bg-white/88 p-6 shadow-[0_24px_90px_rgba(15,23,42,0.12)] backdrop-blur-2xl sm:p-8"
      >
        <p className="font-marker text-xs uppercase tracking-[0.22em] text-orange-500">Auditions open</p>
        <h1 className="mt-3 font-marker text-3xl text-slate-950">Join the cast</h1>
        <p className="mt-2 font-handwriting text-xl leading-6 text-slate-500">Make an account, claim your spotlight, and start hoarding scenes like a very sentimental director.</p>

        {error && <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-500">{error}</p>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="grid gap-1.5">
            <span className="text-sm font-semibold text-slate-700">Name</span>
            <input type="text" required value={name} onChange={(event) => setName(event.target.value)} className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm outline-none transition focus:border-orange-300" />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-semibold text-slate-700">Email</span>
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm outline-none transition focus:border-orange-300" />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-semibold text-slate-700">Password</span>
            <input type="password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 rounded-2xl border border-orange-100 bg-white px-4 text-sm outline-none transition focus:border-orange-300" />
            <span className="font-handwriting text-lg leading-none text-slate-400">Minimum 6 characters, because chaos still needs a password.</span>
          </label>
          <button type="submit" disabled={submitting} className="h-12 w-full rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(249,115,22,0.22)] disabled:opacity-50">
            {submitting ? 'Building your trailer...' : 'Join the movie'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          Already in the cast? <Link to="/login" className="font-semibold text-orange-600">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
