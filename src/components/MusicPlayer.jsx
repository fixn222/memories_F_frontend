import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMusic } from '../context/MusicContext';

export function getEmbedInfo(url) {
  if (!url) return null;

  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch) return { type: 'youtube', id: ytMatch[1] };

  const spotifyMatch = url.match(/open\.spotify\.com\/(track|album|playlist)\/([a-zA-Z0-9]+)/);
  if (spotifyMatch) return { type: 'spotify', kind: spotifyMatch[1], id: spotifyMatch[2] };

  if (url.includes('soundcloud.com')) return { type: 'soundcloud', url };
  if (/\.(mp3|wav|ogg|m4a)(\?|$)/i.test(url)) return { type: 'audio', url };

  return null;
}

function formatPlaybackTime(value) {
  if (!Number.isFinite(value) || value < 0) return '0:00';

  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function SpotifyEmbed({ kind, id }) {
  return (
    <iframe
      src={`https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`}
      width="100%"
      height={kind === 'track' ? 152 : 352}
      frameBorder="0"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      loading="lazy"
      className="rounded-[1.25rem]"
      style={{ borderRadius: 20 }}
    />
  );
}

function YouTubeEmbed({ id }) {
  return (
    <div className="relative w-full overflow-hidden rounded-[1.25rem] pt-[56.25%]">
      <iframe
        src={`https://www.youtube.com/embed/${id}?rel=0`}
        className="absolute inset-0 h-full w-full"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    </div>
  );
}

function SoundCloudEmbed({ url }) {
  return (
    <iframe
      width="100%"
      height="166"
      scrolling="no"
      frameBorder="no"
      allow="autoplay"
      src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%239a3412&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`}
      className="rounded-[1.25rem]"
    />
  );
}

function NativeAudioPlayer({ track }) {
  const { currentTime, duration, pause, playing, resume, seek } = useMusic();

  return (
    <div className="rounded-[1.5rem] border border-white/60 bg-white/80 p-4 shadow-[0_20px_70px_rgba(15,23,42,0.12)] backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={playing ? pause : resume}
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-rose-500 to-amber-400 text-white shadow-[0_18px_40px_rgba(249,115,22,0.35)] transition hover:scale-[1.03]"
          aria-label={playing ? 'Pause audio' : 'Play audio'}
        >
          {playing ? (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 5h3v14H7zm7 0h3v14h-3z" />
            </svg>
          ) : (
            <svg className="ml-0.5 h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">{track.caption || 'Audio memory'}</p>
          <p className="truncate text-xs text-slate-500">{track.userName || 'Saved track'}</p>
        </div>
      </div>

      <div className="mt-4">
        <input
          type="range"
          min="0"
          max={duration || 0}
          step="0.1"
          value={Math.min(currentTime, duration || 0)}
          onChange={(event) => seek(Number(event.target.value))}
          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-orange-500"
          aria-label="Seek audio"
        />
        <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
          <span>{formatPlaybackTime(currentTime)}</span>
          <span>{formatPlaybackTime(duration)}</span>
        </div>
      </div>
    </div>
  );
}

export function MusicEmbed({ songUrl, track }) {
  const embed = getEmbedInfo(songUrl);
  if (!embed) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
      {embed.type === 'spotify' && <SpotifyEmbed kind={embed.kind} id={embed.id} />}
      {embed.type === 'youtube' && <YouTubeEmbed id={embed.id} />}
      {embed.type === 'soundcloud' && <SoundCloudEmbed url={embed.url} />}
      {embed.type === 'audio' && <NativeAudioPlayer track={track || { songUrl }} />}
    </motion.div>
  );
}

export function MusicBadge({ songUrl, onClick }) {
  const embed = getEmbedInfo(songUrl);
  const reduceMotion = useReducedMotion();
  if (!embed) return null;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={reduceMotion ? undefined : { scale: 1.03, y: -1 }}
      whileTap={{ scale: 0.96 }}
      className="inline-flex items-center gap-2 rounded-full border border-white/65 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-[0_10px_24px_rgba(15,23,42,0.08)] backdrop-blur-md transition"
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-sm">
        <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
        </svg>
      </span>
      {embed.type === 'audio' ? 'Play audio' : 'Open player'}
    </motion.button>
  );
}

export default function FloatingPlayer() {
  const { currentTrack, expanded, pause, playing, resume, setExpanded, stop } = useMusic();

  if (!currentTrack) return null;

  const embed = getEmbedInfo(currentTrack.songUrl);
  if (!embed) return null;

  return (
    <AnimatePresence>
      <motion.aside
        initial={{ y: 120, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 120, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className="pointer-events-none fixed inset-x-0 bottom-16 z-50 px-3 sm:bottom-4 sm:left-auto sm:right-4 sm:w-[26rem] sm:px-0"
      >
        <div className="pointer-events-auto overflow-hidden rounded-[1.75rem] border border-white/60 bg-white/88 shadow-[0_24px_90px_rgba(15,23,42,0.18)] backdrop-blur-2xl">
          <div className="flex items-center gap-3 px-3.5 py-3 sm:px-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-rose-500 to-amber-400 text-white shadow-[0_18px_40px_rgba(249,115,22,0.32)]">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
              </svg>
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{currentTrack.caption || 'Now playing'}</p>
              <p className="truncate text-xs text-slate-500">{currentTrack.userName || 'Memory soundtrack'}</p>
            </div>

            <div className="flex items-center gap-2">
              {currentTrack.isAudioFile && (
                <button
                  type="button"
                  onClick={playing ? pause : resume}
                  className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition hover:bg-slate-200"
                  aria-label={playing ? 'Pause' : 'Play'}
                >
                  {playing ? (
                    <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M7 5h3v14H7zm7 0h3v14h-3z" />
                    </svg>
                  ) : (
                    <svg className="ml-0.5 h-4.5 w-4.5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition hover:bg-slate-200"
                aria-label={expanded ? 'Collapse player' : 'Expand player'}
              >
                <svg className={`h-4.5 w-4.5 transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25 12 15.75 4.5 8.25" />
                </svg>
              </button>

              <button
                type="button"
                onClick={stop}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition hover:bg-red-100 hover:text-red-500"
                aria-label="Close player"
              >
                <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="border-t border-slate-200/70 px-3.5 py-3 sm:px-4">
                  <MusicEmbed songUrl={currentTrack.songUrl} track={currentTrack} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
