import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const phrases = [
  'Scanning recyclable materials...',
  'Sorting metal, plastic, glass and e-waste...',
  'Calculating sustainable material value...',
  'Preparing your BWM intelligence dashboard...',
];

interface PreloaderProps {
  onComplete: () => void;
}

const MATERIALS = [
  {
    id: 'metal',
    label: 'METAL',
    color: '#94a3b8',
    delay: 0,
    icon: (
      <svg viewBox="0 0 40 48" className="h-10 w-9">
        <path
          d="M10 7h20l-2 34H12L10 7Z"
          fill="#cbd5e1"
          stroke="#64748b"
          strokeWidth="2"
        />
        <path d="M12 13h16" stroke="#64748b" strokeWidth="2" />
        <path d="M13 27h14" stroke="#64748b" strokeWidth="2" />
        <ellipse
          cx="20"
          cy="7"
          rx="10"
          ry="3"
          fill="#e2e8f0"
          stroke="#64748b"
          strokeWidth="2"
        />
      </svg>
    ),
  },
  {
    id: 'plastic',
    label: 'PLASTIC',
    color: '#3b82f6',
    delay: 0.9,
    icon: (
      <svg viewBox="0 0 40 56" className="h-11 w-8">
        <path
          d="M15 4h10v8l4 6v30H11V18l4-6V4Z"
          fill="#60a5fa"
          stroke="#2563eb"
          strokeWidth="2"
        />
        <path d="M15 9h10" stroke="#dbeafe" strokeWidth="2" />
        <path d="M12 25h16" stroke="#dbeafe" strokeWidth="2" />
        <path d="M12 37h16" stroke="#dbeafe" strokeWidth="2" />
      </svg>
    ),
  },
  {
    id: 'glass',
    label: 'GLASS',
    color: '#10b981',
    delay: 1.8,
    icon: (
      <svg viewBox="0 0 40 56" className="h-11 w-8">
        <path
          d="M16 4h8v12l5 8v24H11V24l5-8V4Z"
          fill="#34d399"
          fillOpacity="0.45"
          stroke="#10b981"
          strokeWidth="2"
        />
        <path d="M16 10h8" stroke="#a7f3d0" strokeWidth="2" />
        <path d="M12 31h16" stroke="#a7f3d0" strokeWidth="2" />
      </svg>
    ),
  },
  {
    id: 'ewaste',
    label: 'E-WASTE',
    color: '#f59e0b',
    delay: 2.7,
    icon: (
      <svg viewBox="0 0 52 44" className="h-10 w-11">
        <rect
          x="5"
          y="5"
          width="42"
          height="28"
          rx="3"
          fill="#fbbf24"
          stroke="#d97706"
          strokeWidth="2"
        />
        <rect x="10" y="10" width="32" height="18" rx="1" fill="#0f172a" />
        <path d="M19 39h14M24 33v6M28 33v6" stroke="#fbbf24" strokeWidth="2" />
        <path
          d="m21 15 4 4-4 4M29 23h5"
          stroke="#fbbf24"
          strokeWidth="2"
          fill="none"
        />
      </svg>
    ),
  },
];

export function Preloader({ onComplete }: PreloaderProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  const animationRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const duration = 3600;

  useEffect(() => {
    mountedRef.current = true;

    const phraseTimer = setInterval(() => {
      setPhraseIndex((current) => (current + 1) % phrases.length);
    }, 850);

    const updateProgress = (timestamp: number) => {
      if (startRef.current === null) {
        startRef.current = timestamp;
      }

      const elapsed = timestamp - startRef.current;
      const nextProgress = Math.min((elapsed / duration) * 100, 100);

      if (mountedRef.current) {
        setProgress(nextProgress);
      }

      if (nextProgress < 100) {
        animationRef.current = requestAnimationFrame(updateProgress);
        return;
      }

      clearInterval(phraseTimer);

      completeTimerRef.current = setTimeout(() => {
        if (!mountedRef.current) return;

        setDone(true);

        exitTimerRef.current = setTimeout(() => {
          if (mountedRef.current) {
            onComplete();
          }
        }, 650);
      }, 250);
    };

    animationRef.current = requestAnimationFrame(updateProgress);

    return () => {
      mountedRef.current = false;
      clearInterval(phraseTimer);

      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }

      if (completeTimerRef.current) {
        clearTimeout(completeTimerRef.current);
      }

      if (exitTimerRef.current) {
        clearTimeout(exitTimerRef.current);
      }
    };
  }, [onComplete]);

  const roundedProgress = Math.round(progress);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="bwm-preloader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.04,
            filter: 'blur(8px)',
          }}
          transition={{
            duration: 0.65,
            ease: [0.4, 0, 0.2, 1],
          }}
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[#06111f] px-4 select-none"
        >
          {/* Grid background */}
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(16,185,129,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.35) 1px, transparent 1px)',
              backgroundSize: '42px 42px',
            }}
          />

          {/* Ambient glow */}
          <motion.div
            className="absolute left-[15%] top-[15%] h-[360px] w-[360px] rounded-full bg-emerald-500/10 blur-[110px]"
            animate={{
              scale: [1, 1.25, 1],
              opacity: [0.3, 0.65, 0.3],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          <motion.div
            className="absolute bottom-[10%] right-[12%] h-[420px] w-[420px] rounded-full bg-blue-500/10 blur-[130px]"
            animate={{
              scale: [1.15, 0.9, 1.15],
              opacity: [0.25, 0.55, 0.25],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* Floating particles */}
          {Array.from({ length: 14 }).map((_, index) => (
            <motion.div
              key={index}
              className="absolute h-1.5 w-1.5 rounded-full"
              style={{
                left: `${6 + ((index * 7) % 88)}%`,
                bottom: `${5 + ((index * 9) % 35)}%`,
                background:
                  index % 3 === 0
                    ? '#10b981'
                    : index % 3 === 1
                      ? '#3b82f6'
                      : '#f59e0b',
              }}
              animate={{
                y: [0, -80, -160],
                x: [0, index % 2 === 0 ? 18 : -18, 0],
                opacity: [0, 0.75, 0],
                scale: [0.5, 1.2, 0.4],
              }}
              transition={{
                duration: 3 + (index % 3),
                delay: index * 0.22,
                repeat: Infinity,
                ease: 'easeOut',
              }}
            />
          ))}

          <div className="relative z-10 flex w-full max-w-4xl flex-col items-center">
            {/* Brand logo */}
            <div className="relative mb-7 flex h-36 w-36 items-center justify-center">
              <motion.div
                className="absolute inset-0 rounded-full border border-dashed border-emerald-400/40"
                animate={{ rotate: 360 }}
                transition={{
                  duration: 12,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />

              <motion.div
                className="absolute inset-3 rounded-full border-2 border-blue-400/20 border-t-blue-400 border-r-emerald-400"
                animate={{ rotate: -360 }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />

              {[0, 120, 240].map((rotation, index) => (
                <motion.div
                  key={rotation}
                  className="absolute h-3 w-3 rounded-full"
                  style={{
                    background:
                      index === 0
                        ? '#10b981'
                        : index === 1
                          ? '#3b82f6'
                          : '#f59e0b',
                    boxShadow:
                      index === 0
                        ? '0 0 14px #10b981'
                        : index === 1
                          ? '0 0 14px #3b82f6'
                          : '0 0 14px #f59e0b',
                  }}
                  initial={{ rotate: rotation }}
                  animate={{ rotate: rotation + 360 }}
                  transition={{
                    duration: 3.4,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  transformTemplate={({ rotate }) =>
                    `rotate(${rotate}) translateX(62px) rotate(-${rotate})`
                  }
                />
              ))}

              <motion.div
                className="absolute h-24 w-24 rounded-full bg-emerald-400/20 blur-xl"
                animate={{
                  scale: [0.9, 1.25, 0.9],
                  opacity: [0.35, 0.8, 0.35],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.4, rotate: -15 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 210,
                  damping: 17,
                }}
                className="relative z-10 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-white shadow-[0_0_35px_rgba(16,185,129,0.28)]"
              >
                <img
                  src="/bwm-logo.png"
                  alt="BWM"
                  className="h-full w-full scale-[1.55] object-contain"
                  draggable={false}
                />
              </motion.div>
            </div>

            {/* Title */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mb-8 text-center"
            >
              <h1 className="text-3xl font-black tracking-[0.14em] text-white sm:text-4xl">
                <span className="text-blue-400">B</span>
                <span className="text-emerald-400">W</span>
                <span className="text-blue-400">M</span>
              </h1>

              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.38em] text-slate-500 sm:text-xs">
                Material Intelligence System
              </p>
            </motion.div>

            {/* Material sorting area */}
            <div className="relative mb-8 w-full max-w-2xl">
              {/* Scanner */}
              <div className="absolute left-1/2 top-[-18px] z-20 -translate-x-1/2">
                <div className="flex h-12 w-16 flex-col items-center justify-center rounded-t-lg border border-blue-400/30 bg-slate-900/95 shadow-lg">
                  <motion.div
                    className="h-1.5 w-8 rounded-full bg-blue-400"
                    animate={{
                      opacity: [0.35, 1, 0.35],
                      boxShadow: [
                        '0 0 4px #3b82f6',
                        '0 0 18px #3b82f6',
                        '0 0 4px #3b82f6',
                      ],
                    }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                    }}
                  />

                  <span className="mt-1 text-[7px] font-bold tracking-wider text-blue-300">
                    SCANNER
                  </span>
                </div>

                <motion.div
                  className="mx-auto h-16 w-0.5 bg-gradient-to-b from-blue-400 via-blue-400/50 to-transparent"
                  animate={{
                    opacity: [0.25, 0.9, 0.25],
                    scaleX: [1, 4, 1],
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                  }}
                />
              </div>

              {/* Conveyor frame */}
              <div className="relative mt-12 h-28 overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900/80 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl">
                <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />

                {/* Moving material items */}
                {MATERIALS.map((material) => (
                  <motion.div
                    key={material.id}
                    className="absolute bottom-7 flex flex-col items-center"
                    initial={{ x: -120, opacity: 0 }}
                    animate={{
                      x: [-120, 150, 390, 690],
                      opacity: [0, 1, 1, 0],
                      y: [0, -3, 0, -2],
                    }}
                    transition={{
                      duration: 5.4,
                      delay: material.delay,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  >
                    <motion.div
                      animate={{
                        rotate: [-2, 2, -2],
                        y: [0, -2, 0],
                      }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    >
                      {material.icon}
                    </motion.div>

                    <span
                      className="mt-1 rounded-full px-2 py-0.5 text-[7px] font-bold tracking-wider"
                      style={{
                        color: material.color,
                        backgroundColor: `${material.color}18`,
                      }}
                    >
                      {material.label}
                    </span>
                  </motion.div>
                ))}

                {/* Belt surface */}
                <div className="absolute bottom-4 left-3 right-3 h-4 overflow-hidden rounded-full border border-slate-600 bg-slate-800">
                  <motion.div
                    className="flex h-full w-[200%] items-center gap-5"
                    animate={{ x: ['0%', '-50%'] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  >
                    {Array.from({ length: 24 }).map((_, index) => (
                      <div
                        key={index}
                        className="h-2 w-5 shrink-0 rounded-sm bg-slate-600"
                      />
                    ))}
                  </motion.div>
                </div>

                {/* Conveyor rollers */}
                <div className="absolute bottom-[-10px] left-8 right-8 flex justify-between">
                  {Array.from({ length: 7 }).map((_, index) => (
                    <motion.div
                      key={index}
                      className="h-5 w-5 rounded-full border-2 border-slate-600 bg-slate-800"
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1.4,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                    >
                      <div className="mx-auto h-full w-px bg-slate-500" />
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Dynamic loading phrase */}
            <div className="mb-5 flex h-6 items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={phraseIndex}
                  initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                  transition={{ duration: 0.3 }}
                  className="text-center text-sm font-medium text-slate-300"
                >
                  {phrases[phraseIndex]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Progress */}
            <div className="w-full max-w-md">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Processing materials
                </span>

                <motion.span
                  key={roundedProgress}
                  initial={{ opacity: 0.4, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="font-mono text-xs font-bold text-emerald-400"
                >
                  {roundedProgress}%
                </motion.span>
              </div>

              <div className="relative h-2 overflow-hidden rounded-full border border-slate-700 bg-slate-900">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-blue-500"
                  style={{ width: `${progress}%` }}
                />

                <motion.div
                  className="absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  animate={{ x: [-100, 500] }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                />
              </div>

              <div className="mt-3 flex justify-center gap-5">
                {[
                  { label: 'RECOVER', color: '#10b981' },
                  { label: 'RECYCLE', color: '#3b82f6' },
                  { label: 'REUSE', color: '#f59e0b' },
                ].map((step, index) => (
                  <motion.div
                    key={step.label}
                    className="flex items-center gap-1.5"
                    animate={{
                      opacity: [0.35, 1, 0.35],
                    }}
                    transition={{
                      duration: 1.5,
                      delay: index * 0.3,
                      repeat: Infinity,
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: step.color }}
                    />
                    <span className="text-[8px] font-bold tracking-[0.16em] text-slate-500">
                      {step.label}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}