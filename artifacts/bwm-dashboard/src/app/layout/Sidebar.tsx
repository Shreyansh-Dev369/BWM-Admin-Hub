import { useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { NAVIGATION } from '@/constants/navigation';
import { useSidebar } from '@/hooks/useSidebar';
import { LogOut, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BwmLogo } from '@/components/shared/BwmLogo';

export function Sidebar() {
  const [location, setLocation] = useLocation();
  const { isCollapsed, setCollapsed, mobileOpen, closeMobile } = useSidebar();

  const NavContent = () => (
    <div className="flex flex-col h-full bg-[#faf8f5] dark:bg-[#0f1814] border-r-1.5 border-[#152922] dark:border-[#2a473c]">
      {/* Logo / Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!isCollapsed)}
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="h-16 flex items-center px-4 border-b-1.5 border-[#152922] dark:border-[#2a473c] shrink-0 w-full hover:bg-[#4ade80]/10 transition-all duration-200 overflow-hidden group outline-none relative"
      >
        <BwmLogo collapsed={isCollapsed} />
        {!isCollapsed && (
          <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
            <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 font-mono text-[10px] font-bold text-[#152922] bg-[#dcfce7] border border-[#152922] rounded shadow-xs">
              ⌘B
            </kbd>
          </div>
        )}
      </button>

      {/* Nav Items */}
      <div className="flex-1 overflow-y-auto py-5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[#152922]/30 [&::-webkit-scrollbar-thumb]:rounded-full">
        {NAVIGATION.map((section, idx) => (
          <div key={idx} className="mb-5">
            {!isCollapsed && (
              <div className="px-4 mb-2 flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-[0.15em] text-[#152922] dark:text-[#4ade80]">
                  {section.label}
                </span>
                <div className="h-[1.5px] w-full bg-[#152922]/20 dark:bg-[#2a473c] mt-1" />
              </div>
            )}
            {isCollapsed && <div className="h-2 border-b border-[#152922]/20 mx-3 mb-3" />}

            <ul className="space-y-1.5 px-3">
              {section.items.map((item) => {
                const isActive =
                  location === item.href ||
                  (item.href !== '/' && location.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <li key={item.name}>
                    <button
                      onClick={() => {
                        setLocation(item.href);
                        closeMobile();
                      }}
                      title={isCollapsed ? item.name : undefined}
                      className={cn(
                        'w-full flex items-center py-2.5 px-3 rounded-xl transition-all duration-150 relative group outline-none overflow-hidden font-bold text-sm',
                        isActive
                          ? 'bg-[#4ade80] text-[#152922] border-1.5 border-[#152922] shadow-[3px_3px_0_#152922] font-black'
                          : 'text-[#152922]/80 dark:text-[#f0fdf4]/80 hover:bg-[#f0fdf4] dark:hover:bg-[#166534]/20 hover:text-[#152922] dark:hover:text-[#4ade80] hover:border-1.5 hover:border-[#152922]/30'
                      )}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="sidebar-active-indicator"
                          className="absolute left-0 top-1.5 bottom-1.5 w-[4px] bg-[#152922] rounded-r-full"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        />
                      )}

                      <Icon
                        className={cn(
                          'w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110',
                          isActive
                            ? 'text-[#152922]'
                            : 'text-[#152922]/60 dark:text-[#4ade80]/70 group-hover:text-[#152922] dark:group-hover:text-[#4ade80]'
                        )}
                        strokeWidth={isActive ? 2.5 : 2}
                      />

                      <AnimatePresence mode="wait">
                        {!isCollapsed && (
                          <motion.span
                            initial={{ opacity: 0, x: -5 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -5 }}
                            transition={{ duration: 0.15 }}
                            className="ml-3 truncate flex-1 text-left font-bold"
                          >
                            {item.name}
                          </motion.span>
                        )}
                      </AnimatePresence>

                      {item.badge && !isCollapsed && (
                        <span
                          className={cn(
                            'ml-auto text-[10px] font-extrabold px-2 py-0.5 rounded-md border border-[#152922]',
                            isActive
                              ? 'bg-[#152922] text-[#4ade80]'
                              : 'bg-[#dcfce7] text-[#166534] dark:bg-[#166534]/40 dark:text-[#4ade80]'
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                      {item.badge && isCollapsed && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#4ade80] border border-[#152922] animate-pulse" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* User Profile */}
      <div className="p-3 border-t-1.5 border-[#152922] dark:border-[#2a473c] shrink-0 bg-[#faf8f5] dark:bg-[#0f1814]">
        <button
          className={cn(
            'flex items-center w-full rounded-xl p-2 transition-all duration-150 hover:bg-[#f0fdf4] dark:hover:bg-[#166534]/20 border-1.5 border-transparent hover:border-[#152922] group outline-none',
            isCollapsed ? 'justify-center' : 'justify-between'
          )}
          title={isCollapsed ? 'Admin User • admin@bwm.com' : undefined}
        >
          <div className="flex items-center overflow-hidden">
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-[#152922] text-[#4ade80] border-1.5 border-[#152922] flex items-center justify-center font-black text-xs shrink-0 shadow-[2px_2px_0_#152922]">
                AD
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-[#4ade80] rounded-full border-2 border-[#152922]" />
            </div>

            <AnimatePresence>
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="ml-3 text-left overflow-hidden whitespace-nowrap"
                >
                  <div className="text-sm font-black text-[#152922] dark:text-[#f0fdf4] flex items-center gap-1.5">
                    Admin User
                    <span className="text-[9px] uppercase tracking-wider bg-[#152922] text-[#4ade80] px-1.5 py-0.5 rounded font-black border border-[#4ade80]/40">
                      Admin
                    </span>
                  </div>
                  <div className="text-xs text-[#152922]/70 dark:text-[#94a3b8] truncate font-semibold">
                    admin@bwm.com
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {!isCollapsed && (
            <div className="p-1.5 text-[#152922]/50 hover:text-[#ef4444] rounded-lg transition-colors opacity-0 group-hover:opacity-100">
              <LogOut className="w-4 h-4" />
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 72 : 260 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="hidden md:flex h-screen bg-[#faf8f5] dark:bg-[#0f1814] border-r-1.5 border-[#152922] dark:border-[#2a473c] flex-col justify-between overflow-hidden relative z-20 shrink-0 shadow-[4px_0_0_#152922]/10"
      >
        <NavContent />
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-[#152922]/50 backdrop-blur-xs md:hidden"
              onClick={closeMobile}
              aria-hidden="true"
            />
            {/* Mobile drawer */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 h-screen w-[280px] bg-[#faf8f5] dark:bg-[#0f1814] border-r-2 border-[#152922] flex flex-col z-50 md:hidden shadow-2xl"
            >
              {/* Close button */}
              <button
                onClick={closeMobile}
                aria-label="Close sidebar"
                className="absolute top-4 right-4 p-2 rounded-xl border-1.5 border-[#152922] bg-[#4ade80] text-[#152922] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <NavContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}