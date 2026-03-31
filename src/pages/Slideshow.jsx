import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { buildApiUrl } from '../utils/api';

function MusicToggle({ playing, onToggle }) {
  return (
    <motion.button
      onClick={onToggle}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition"
      title={playing ? 'Mute music' : 'Play music'}
    >
      {playing ? (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 11-.99-3.467l2.31-.66a2.25 2.25 0 001.632-2.163zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 01-.99-3.467l2.31-.66A2.25 2.25 0 009 15.553z" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
        </svg>
      )}
    </motion.button>
  );
}

function ControlButton({ onClick, children, title }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition"
      title={title}
    >
      {children}
    </motion.button>
  );
}

const slideVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

export default function Slideshow() {
  const { token } = useAuth();
  const reduceMotion = useReducedMotion();
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [speed, setSpeed] = useState(4000);
  const [showControls, setShowControls] = useState(true);
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const hideTimerRef = useRef(null);

  useEffect(() => {
    fetch(buildApiUrl('/api/memories'), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.text())
      .then((text) => {
        const data = text ? JSON.parse(text) : [];
        if (Array.isArray(data)) setMemories(data);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const goNext = useCallback(() => {
    if (memories.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % memories.length);
  }, [memories.length]);

  const goPrev = useCallback(() => {
    if (memories.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + memories.length) % memories.length);
  }, [memories.length]);

  useEffect(() => {
    if (playing && memories.length > 1) {
      timerRef.current = setInterval(goNext, speed);
    }
    return () => clearInterval(timerRef.current);
  }, [playing, speed, goNext, memories.length]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
      if (e.key === 'Escape') window.history.back();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev]);

  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setShowControls(false), 3000);
  }, []);

  useEffect(() => {
    resetHideTimer();
    return () => clearTimeout(hideTimerRef.current);
  }, [resetHideTimer]);

  useEffect(() => {
    const handleMove = () => resetHideTimer();
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [resetHideTimer]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (musicPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setMusicPlaying((p) => !p);
  };

  const togglePlay = () => setPlaying((p) => !p);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="w-10 h-10 border-2 border-white/30 border-t-white rounded-full"
        />
      </div>
    );
  }

  if (memories.length === 0) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center text-white">
        <p className="text-lg mb-4">No memories to display</p>
        <Link
          to="/"
          className="px-5 py-2.5 bg-white/20 rounded-full text-sm hover:bg-white/30 transition no-underline text-white"
        >
          Go to gallery
        </Link>
      </div>
    );
  }

  const current = memories[currentIndex];
  const date = new Date(current.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-black sm:cursor-none"
      onMouseMove={resetHideTimer}
    >
      <audio
        ref={audioRef}
        src="/ambient.mp3"
        loop
        preload="none"
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={current._id}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: reduceMotion ? 0.18 : 0.5, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          <img
            src={current.imageUrl}
            alt={current.caption || 'Memory'}
            className="w-full h-full object-contain"
          />
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 pointer-events-none"
          >
            <div className="absolute left-0 right-0 top-0 bg-gradient-to-b from-black/60 to-transparent p-4 sm:p-6 pointer-events-auto">
              <div className="mx-auto flex max-w-6xl items-start justify-between gap-3">
                <div className="min-w-0 pr-2">
                  <h2 className="text-white text-lg sm:text-xl font-semibold">
                    {current.caption || 'Memory'}
                  </h2>
                  <p className="mt-0.5 text-sm text-white/60">
                    {date} · {current.categoryId?.title || 'Uncategorized'}
                  </p>
                </div>
                <Link
                  to="/"
                  className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition no-underline"
                  title="Back to gallery"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </Link>
              </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 sm:p-6 pointer-events-auto">
              <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 self-start">
                  <ControlButton onClick={goPrev} title="Previous">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                  </ControlButton>

                  <ControlButton onClick={togglePlay} title={playing ? 'Pause' : 'Play'}>
                    {playing ? (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path fillRule="evenodd" d="M6.75 5.25a.75.75 0 01.75-.75H9a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H7.5a.75.75 0 01-.75-.75V5.25zm7.5 0A.75.75 0 0115 4.5h1.5a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H15a.75.75 0 01-.75-.75V5.25z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
                      </svg>
                    )}
                  </ControlButton>

                  <ControlButton onClick={goNext} title="Next">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </ControlButton>

                  <MusicToggle playing={musicPlaying} onToggle={toggleMusic} />
                </div>

                <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
                  <span className="text-sm text-white/50">
                    {currentIndex + 1} / {memories.length}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {[6000, 4000, 2000].map((s) => (
                      <button
                        key={s}
                        onClick={() => setSpeed(s)}
                        className={`px-2 py-1 rounded text-xs transition ${
                          speed === s
                            ? 'bg-white/30 text-white'
                            : 'text-white/50 hover:text-white/80'
                        }`}
                      >
                        {s / 1000}s
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mx-auto mt-3 max-w-6xl">
                <div className="flex gap-1">
                  {memories.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentIndex(i)}
                      className="flex-1 h-1 rounded-full overflow-hidden bg-white/20"
                    >
                      <motion.div
                        className="h-full bg-white/80"
                        initial={{ width: i < currentIndex ? '100%' : '0%' }}
                        animate={{
                          width:
                            i < currentIndex
                              ? '100%'
                              : i === currentIndex && playing
                                ? '100%'
                                : '0%',
                        }}
                        transition={
                          i === currentIndex && playing
                            ? { duration: speed / 1000, ease: 'linear' }
                            : { duration: 0.2 }
                        }
                        key={`${i}-${currentIndex}-${playing}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="absolute left-0 top-1/2 -translate-y-1/2 p-2 pointer-events-auto sm:hidden">
              <button
                onClick={goPrev}
                className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>
            </div>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 p-2 pointer-events-auto sm:hidden">
              <button
                onClick={goNext}
                className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
