import { motion } from 'framer-motion';

/** Pulsing red dot + "LIVE" text badge */
export function LiveBadge() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center gap-1.5 px-2 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
    >
      <motion.span
        className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"
        animate={{ opacity: [1, 0.3, 1], scale: [1, 1.3, 1] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <span className="text-[10px] font-bold tracking-widest uppercase">Live</span>
    </motion.div>
  );
}
