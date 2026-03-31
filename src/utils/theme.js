const PALETTES = [
  { accent: '#e07a5f', bg: 'from-rose-50 via-orange-50 to-amber-50', text: 'text-rose-600', bgSolid: 'bg-rose-50', hex: '#e07a5f' },
  { accent: '#3d405b', bg: 'from-slate-50 via-indigo-50 to-violet-50', text: 'text-indigo-600', bgSolid: 'bg-indigo-50', hex: '#3d405b' },
  { accent: '#81b29a', bg: 'from-emerald-50 via-teal-50 to-cyan-50', text: 'text-emerald-600', bgSolid: 'bg-emerald-50', hex: '#81b29a' },
  { accent: '#f2cc8f', bg: 'from-amber-50 via-yellow-50 to-orange-50', text: 'text-amber-600', bgSolid: 'bg-amber-50', hex: '#f2cc8f' },
];

export const MOODS = {
  happy: {
    label: 'Happy',
    emoji: '☀️',
    gradient: 'from-amber-400 via-orange-400 to-yellow-300',
    glow: 'rgba(251, 191, 36, 0.4)',
    glowClass: 'glow-happy',
    bgClass: 'mood-happy',
    ringColor: 'ring-amber-400',
    textColor: 'text-amber-600',
    shadow: 'shadow-amber-200/50',
  },
  crazy: {
    label: 'Crazy',
    emoji: '🤪',
    gradient: 'from-purple-500 via-pink-500 to-fuchsia-400',
    glow: 'rgba(168, 85, 247, 0.4)',
    glowClass: 'glow-crazy',
    bgClass: 'mood-crazy',
    ringColor: 'ring-purple-400',
    textColor: 'text-purple-600',
    shadow: 'shadow-purple-200/50',
  },
  chill: {
    label: 'Chill',
    emoji: '🌊',
    gradient: 'from-sky-400 via-blue-400 to-cyan-300',
    glow: 'rgba(56, 189, 248, 0.4)',
    glowClass: 'glow-chill',
    bgClass: 'mood-chill',
    ringColor: 'ring-sky-400',
    textColor: 'text-sky-600',
    shadow: 'shadow-sky-200/50',
  },
  emotional: {
    label: 'Emotional',
    emoji: '💜',
    gradient: 'from-pink-500 via-rose-400 to-purple-400',
    glow: 'rgba(236, 72, 153, 0.4)',
    glowClass: 'glow-emotional',
    bgClass: 'mood-emotional',
    ringColor: 'ring-pink-400',
    textColor: 'text-pink-600',
    shadow: 'shadow-pink-200/50',
  },
};

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getUserTheme(userId) {
  if (!userId) return PALETTES[0];
  const index = hashString(String(userId)) % PALETTES.length;
  return PALETTES[index];
}

export function getMoodTheme(mood) {
  return MOODS[mood] || MOODS.happy;
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];
  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

export default PALETTES;
