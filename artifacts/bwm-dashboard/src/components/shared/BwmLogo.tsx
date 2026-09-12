import { motion } from "framer-motion";

interface BwmLogoProps {
  collapsed?: boolean;
}

export function BwmLogo({ collapsed = false }: BwmLogoProps) {
  return (
    <div className="flex items-center gap-3 -ml-1.5">
      {/* Logo */}
      <motion.div
        className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-[0_0_15px_rgba(16,185,129,0.4)] border-2 border-emerald-400/40"
        initial={{ opacity: 0, scale: 0.6, rotate: -10 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{
          type: "spring",
          stiffness: 240,
          damping: 18,
          delay: 0.1,
        }}
        whileHover={{
          rotate: [0, -7, 7, -3, 0],
          scale: 1.1,
          boxShadow: '0 0 25px rgba(16,185,129,0.6)',
          transition: {
            duration: 0.55,
            ease: "easeInOut",
          },
        }}
        whileTap={{ scale: 0.95 }}
      >
        <img
          src="/bwm-logo.png"
          alt="BWM Logo"
          className="h-full w-full object-contain scale-[1.5] select-none"
          draggable={false}
        />
      </motion.div>

      {/* Wordmark */}
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{
            duration: 0.22,
            ease: "easeOut",
          }}
          className="flex flex-col justify-center"
        >
          <span className="text-xl font-black leading-none tracking-tight">
            <span className="bg-gradient-to-r from-blue-500 via-emerald-400 to-teal-400 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(16,185,129,0.4)]">
              ADMIN HUB
            </span>
          </span>

          <span className="mt-1 text-[9px] font-black uppercase tracking-[0.35em] text-muted-foreground/80">
            INTELLIGENCE
          </span>
        </motion.div>
      )}
    </div>
  );
}