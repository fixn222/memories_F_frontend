import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import FloatingPlayer from './components/MusicPlayer';
import { PageTransition } from './components/UI';
import { useAuth, AuthProvider } from './context/AuthContext';
import { MusicProvider } from './context/MusicContext';
import Categories from './pages/Categories';
import EditMemoryPage from './pages/EditMemoryPage';
import Login from './pages/Login';
import MemoryDetailPage from './pages/MemoryDetailPage';
import NewCategoryPage from './pages/NewCategoryPage';
import NewMemoryPage from './pages/NewMemoryPage';
import Profile from './pages/Profile';
import Register from './pages/Register';
import Slideshow from './pages/Slideshow';
import Timeline from './pages/Timeline';
import Vault from './pages/Vault';
import { getUserTheme } from './utils/theme';

function PrivateRoute({ children }) {
  const { loading, user } = useAuth();
  if (loading) return null;
  return user ? children : <Navigate to="/login" replace />;
}

function GuestRoute({ children }) {
  const { loading, user } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/" replace /> : children;
}

function UserAvatar({ size = 'md' }) {
  const { user } = useAuth();
  const theme = getUserTheme(user?.id || user?._id);
  const className = size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm';

  if (user?.avatar) {
    return <img src={user.avatar} alt={user.name} className={`${className} rounded-full border border-white/70 object-cover shadow-lg`} />;
  }

  return (
    <div
      className={`${className} flex items-center justify-center rounded-full font-bold text-white shadow-lg`}
      style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}bb)` }}
    >
      {(user?.name || '?').charAt(0).toUpperCase()}
    </div>
  );
}

function Layout({ children }) {
  const { logout, user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const theme = getUserTheme(user?.id || user?._id);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    {
      to: '/',
      label: 'Vault',
      icon: 'M2.25 12 10.5 3.75a2.25 2.25 0 0 1 3.182 0L21.75 12M4.5 9.75V20.25A.75.75 0 0 0 5.25 21h4.5v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.5a.75.75 0 0 0 .75-.75V9.75',
    },
    {
      to: '/categories',
      label: 'Categories',
      icon: 'M3.75 6.75h6.75v6H3.75zm9.75 0h6.75v10.5H13.5zm-9.75 9.75h6.75v3.75H3.75z',
    },
    {
      to: '/timeline',
      label: 'Timeline',
      icon: 'M6.75 3v2.25M17.25 3v2.25M3.75 8.25h16.5M5.25 5.25h13.5A1.5 1.5 0 0 1 20.25 6.75v12A1.5 1.5 0 0 1 18.75 20.25H5.25a1.5 1.5 0 0 1-1.5-1.5v-12a1.5 1.5 0 0 1 1.5-1.5Z',
    },
    {
      to: '/profile',
      label: 'Profile',
      avatar: true,
    },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen pb-36 sm:pb-32">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[-10rem] top-[-8rem] h-[22rem] w-[22rem] rounded-full bg-orange-200/35 blur-3xl" />
        <div className="absolute right-[-8rem] top-[6rem] h-[20rem] w-[20rem] rounded-full bg-rose-200/25 blur-3xl" />
        <div className="absolute bottom-[-10rem] left-[18%] h-[24rem] w-[24rem] rounded-full bg-amber-200/25 blur-3xl" />
        <div className="absolute right-[8%] top-[18%] hidden h-28 w-28 rotate-12 rounded-[1.5rem] border border-white/40 bg-[linear-gradient(135deg,rgba(255,255,255,0.8),rgba(255,235,205,0.4))] shadow-[0_20px_40px_rgba(15,23,42,0.08)] lg:block" />
      </div>

      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-5">
        <nav className={`mx-auto max-w-7xl rounded-[1.75rem] border transition-all duration-300 ${scrolled ? 'glass-card shadow-[0_24px_70px_rgba(15,23,42,0.12)]' : 'bg-white/55 backdrop-blur-xl'} border-white/70`}>
          <div className="flex items-center justify-between gap-3 px-3 py-3 sm:px-5">
            <Link to="/" className="flex min-w-0 items-center gap-3 no-underline">
              <div className="flex h-11 w-11 rotate-[-6deg] items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-rose-500 to-amber-400 text-white shadow-[0_16px_40px_rgba(249,115,22,0.28)]">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5v10.5H3.75zm3.75 3.75 2.25 2.25 3.75-3.75 3 3" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="truncate font-marker text-sm uppercase tracking-[0.24em] text-orange-500">Memory Vault</p>
                <p className="truncate font-handwriting text-lg leading-none text-slate-500">chaotic little director's cut</p>
              </div>
            </Link>

            <div className="hidden items-center gap-2 sm:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-medium no-underline transition ${
                    isActive(link.to)
                      ? `${theme.text} bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)] tape-tab`
                      : 'text-slate-600 hover:bg-white/70'
                  }`}
                >
                  {link.avatar ? (
                    <UserAvatar size="sm" />
                  ) : (
                    <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d={link.icon} />
                    </svg>
                  )}
                  <span>{link.label}</span>
                </Link>
              ))}

              <button
                type="button"
                onClick={logout}
                className="rounded-2xl px-3.5 py-2.5 text-sm font-medium text-rose-500 transition hover:bg-rose-50"
              >
                Roll credits
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/70 text-slate-700 transition hover:bg-white sm:hidden"
              aria-label="Toggle menu"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d={menuOpen ? 'M6 18 18 6M6 6l12 12' : 'M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5'} />
              </svg>
            </button>
          </div>

          <AnimatePresence initial={false}>
            {menuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden border-t border-white/70 sm:hidden"
              >
                <div className="space-y-1 px-3 pb-3 pt-2">
                  {navLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-medium no-underline transition ${
                        isActive(link.to) ? `${theme.text} bg-white tape-tab` : 'text-slate-600 hover:bg-white/70'
                      }`}
                    >
                      {link.avatar ? (
                        <UserAvatar size="sm" />
                      ) : (
                        <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d={link.icon} />
                        </svg>
                      )}
                      <span>{link.label}</span>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left text-sm font-medium text-rose-500 transition hover:bg-rose-50"
                  >
                    Roll credits
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-3 pb-2 pt-6 sm:px-5 sm:pt-8">
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/70 bg-white/88 px-2 py-2 shadow-[0_-16px_40px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-around gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-semibold no-underline transition ${
                isActive(link.to) ? `${theme.text} bg-white shadow-sm` : 'text-slate-400'
              }`}
            >
              {link.avatar ? (
                <UserAvatar size="sm" />
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={isActive(link.to) ? 2 : 1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d={link.icon} />
                </svg>
              )}
              <span>{link.label}</span>
            </Link>
          ))}
        </div>
      </nav>

      <FloatingPlayer />
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PrivateRoute><Layout><PageTransition><Vault /></PageTransition></Layout></PrivateRoute>} />
        <Route path="/memories/new" element={<PrivateRoute><Layout><PageTransition><NewMemoryPage /></PageTransition></Layout></PrivateRoute>} />
        <Route path="/memories/:id/edit" element={<PrivateRoute><Layout><PageTransition><EditMemoryPage /></PageTransition></Layout></PrivateRoute>} />
        <Route path="/memories/:id" element={<PrivateRoute><Layout><PageTransition><MemoryDetailPage /></PageTransition></Layout></PrivateRoute>} />
        <Route path="/categories" element={<PrivateRoute><Layout><PageTransition><Categories /></PageTransition></Layout></PrivateRoute>} />
        <Route path="/categories/new" element={<PrivateRoute><Layout><PageTransition><NewCategoryPage /></PageTransition></Layout></PrivateRoute>} />
        <Route path="/timeline" element={<PrivateRoute><Layout><PageTransition><Timeline /></PageTransition></Layout></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Layout><PageTransition><Profile /></PageTransition></Layout></PrivateRoute>} />
        <Route path="/slideshow" element={<PrivateRoute><Slideshow /></PrivateRoute>} />
        <Route path="/login" element={<GuestRoute><PageTransition><Login /></PageTransition></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><PageTransition><Register /></PageTransition></GuestRoute>} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MusicProvider>
          <AnimatedRoutes />
        </MusicProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
