import { createContext, useContext, useEffect, useRef, useState } from 'react';

const MusicContext = createContext(null);

function getTrackId(track) {
  if (!track) return null;
  return track._id || track.songUrl;
}

export function MusicProvider({ children }) {
  const audioRef = useRef(null);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const handleLoadedMetadata = () => setDuration(audio.duration || 0);
    const handleEnded = () => setPlaying(false);
    const handlePause = () => setPlaying(false);
    const handlePlay = () => setPlaying(true);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('play', handlePlay);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('play', handlePlay);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) return;
    if (!currentTrack?.songUrl || !currentTrack.isAudioFile) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    if (audio.src !== currentTrack.songUrl) {
      audio.src = currentTrack.songUrl;
      audio.load();
    }

    if (playing) {
      audio.play().catch(() => {
        setPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [currentTrack, playing]);

  const play = (track) => {
    if (!track?.songUrl) return;

    const nextTrack = {
      ...track,
      id: getTrackId(track),
      isAudioFile: /\.(mp3|wav|ogg|m4a)(\?|$)/i.test(track.songUrl),
    };

    setExpanded(true);

    setCurrentTrack((previous) => {
      const isSameTrack = getTrackId(previous) === nextTrack.id;
      if (!isSameTrack) {
        setCurrentTime(0);
        setDuration(0);
      }

      return nextTrack;
    });

    setPlaying(true);
  };

  const pause = () => {
    setPlaying(false);
  };

  const resume = () => {
    if (currentTrack) {
      setPlaying(true);
      setExpanded(true);
    }
  };

  const toggle = () => {
    if (!currentTrack) return;

    if (currentTrack.isAudioFile) {
      setPlaying((value) => !value);
    } else {
      setExpanded((value) => !value);
    }
  };

  const seek = (nextTime) => {
    const audio = audioRef.current;
    if (!audio || !currentTrack?.isAudioFile) return;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const stop = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }

    setCurrentTrack(null);
    setPlaying(false);
    setExpanded(false);
    setCurrentTime(0);
    setDuration(0);
  };

  return (
    <MusicContext.Provider value={{
      audioRef,
      currentTrack,
      currentTime,
      duration,
      expanded,
      pause,
      play,
      playing,
      resume,
      seek,
      setExpanded,
      stop,
      toggle,
    }}>
      {children}
      <audio ref={audioRef} preload="metadata" />
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);

  if (!context) {
    throw new Error('useMusic must be used within MusicProvider');
  }

  return context;
}
