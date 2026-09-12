import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { CommandMenu } from './CommandMenu';
import { NotificationPanel } from './NotificationPanel';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'wouter';

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen overflow-hidden bg-[#faf8f5] dark:bg-[#0f1814] text-[#152922] dark:text-[#f0fdf4] selection:bg-[#4ade80] selection:text-[#152922] relative">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden min-w-0 bg-[#faf8f5] dark:bg-[#0f1814] relative z-10">
        <TopNav />
        <main className="flex-1 overflow-y-auto relative [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[#152922]/30 [&::-webkit-scrollbar-thumb]:rounded-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{
                duration: 0.15,
                ease: 'easeOut'
              }}
              className="p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto min-h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <CommandMenu />
      <NotificationPanel />
    </div>
  );
}