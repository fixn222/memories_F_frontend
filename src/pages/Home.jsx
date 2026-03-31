import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getUserTheme } from '../utils/theme';

export default function Home() {
  const { user } = useAuth();
  const theme = getUserTheme(user?.id || user?._id);

  const quickLinks = [
    { to: '/', label: 'Gallery', icon: '🖼️', desc: 'View your photos' },
    { to: '/categories', label: 'Categories', icon: '📁', desc: 'Organize memories' },
    { to: '/timeline', label: 'Timeline', icon: '📅', desc: 'Chronological view' },
    { to: '/slideshow', label: 'Slideshow', icon: '▶️', desc: 'Auto-play photos' },
  ];

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative mb-8 overflow-hidden rounded-[2rem] border border-[#3d2a1a]/10 bg-[linear-gradient(180deg,rgba(255,248,238,0.95),rgba(255,240,220,0.86))] p-6 text-center shadow-[0_24px_90px_rgba(92,51,23,0.16)] sm:p-10"
      >
        <div className="absolute left-8 top-4 h-8 w-20 rotate-[-8deg] rounded-sm bg-[#fff4a8]/80 shadow-sm" />
        <div className="absolute -right-6 top-10 h-16 w-16 rotate-[20deg] rounded-full bg-[#ffb86b]/45 blur-sm" />
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
          className="w-20 h-20 rounded-[1.6rem] flex items-center justify-center mx-auto mb-5 shadow-xl overflow-hidden rotate-[-3deg] border-[6px] border-white"
          style={{ background: user?.avatar ? 'transparent' : `linear-gradient(135deg, ${theme.accent}, ${theme.accent}cc)` }}
        >
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-full h-full object-cover rounded-2xl"
            />
          ) : (
            <span className="text-white text-3xl font-bold">
              {(user?.name || '?').charAt(0).toUpperCase()}
            </span>
          )}
        </motion.div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#5b341b]">
          Hey {user?.name}, the sequel starts now
        </h1>
        <p className="text-[#8b5d3a] mt-2 text-sm sm:text-base">
          This page should feel like a goofy opening title card, not a serious product dashboard.
        </p>
      </motion.div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 sm:gap-4">
        {quickLinks.map((link, i) => (
          <motion.div
            key={link.to}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.08 }}
          >
            <Link
              to={link.to}
              className="block rounded-[1.6rem] border border-[#efcfaa] bg-[rgba(255,252,246,0.9)] p-4 text-center no-underline shadow-[0_18px_50px_rgba(92,51,23,0.08)] transition-all duration-300 group hover:-translate-y-1 hover:rotate-[1deg] sm:p-5"
            >
              <span className="text-3xl sm:text-4xl block mb-2 group-hover:scale-110 transition-transform duration-300">
                {link.icon}
              </span>
              <span className="font-semibold text-[#5b341b] text-sm sm:text-base block">
                {link.label}
              </span>
              <span className="text-xs text-[#9a6b45] mt-1 block">
                {link.desc}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </main>
  );
}
