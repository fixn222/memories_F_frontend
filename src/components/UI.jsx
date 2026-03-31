import { motion } from 'framer-motion';

const pageVariants = {
  initial: { opacity: 0, y: 16, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -10, filter: 'blur(6px)' },
};

export function PageTransition({ children }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionIntro({ eyebrow, title, subtitle, action }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="font-marker text-xs uppercase tracking-[0.24em] text-orange-500">{eyebrow}</p>}
        <h1 className="mt-2 font-marker text-3xl tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl font-handwriting text-lg leading-6 text-slate-600 sm:text-xl">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Surface({ className = '', children }) {
  return (
    <div className={`glass-card tape-surface rounded-[1.75rem] border border-white/70 shadow-[0_24px_90px_rgba(15,23,42,0.08)] ${className}`}>
      {children}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/70">
      <div className="skeleton-image aspect-[4/3] w-full" />
      <div className="space-y-3 p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="skeleton h-5 w-20 rounded-full" />
          <div className="skeleton h-5 w-10 rounded-full" />
        </div>
        <div className="skeleton h-4 w-4/5" />
        <div className="skeleton h-3.5 w-1/2" />
        <div className="skeleton h-8 w-24 rounded-full" />
      </div>
    </div>
  );
}

export function SkeletonCategory() {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="glass-card rounded-[1.5rem] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="skeleton h-10 w-10 rounded-2xl" />
            <div className="skeleton h-4 w-14" />
          </div>
          <div className="mt-5 space-y-2">
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton h-3.5 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonSection() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="skeleton h-11 w-11 rounded-2xl" />
        <div className="space-y-2">
          <div className="skeleton h-5 w-36" />
          <div className="skeleton hidden h-3.5 w-52 sm:block" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    </div>
  );
}

export function SkeletonPage() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-10 w-48" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    </div>
  );
}

export function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="flex min-h-[14rem] flex-col items-center justify-center py-10">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
        className="h-11 w-11 rounded-full border-[3px] border-orange-200 border-t-orange-500"
      />
      <p className="mt-4 text-sm text-slate-500">{text}</p>
    </div>
  );
}

export function EmptyState({ icon, title, subtitle }) {
  return (
    <Surface className="px-6 py-14 text-center sm:px-10 sm:py-18">
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
        className="mx-auto mb-5 flex h-16 w-16 rotate-[-4deg] items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-orange-100 to-rose-100 text-3xl shadow-[0_18px_40px_rgba(249,115,22,0.15)]"
      >
        {icon}
      </motion.div>
      <h2 className="font-marker text-xl text-slate-900">{title}</h2>
      <p className="mx-auto mt-2 max-w-md font-handwriting text-lg leading-6 text-slate-500">{subtitle}</p>
    </Surface>
  );
}
