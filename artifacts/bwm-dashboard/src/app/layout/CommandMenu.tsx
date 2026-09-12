import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Command } from 'cmdk';
import { Search, Monitor, Moon, Sun, Store, Users, CalendarCheck, Package2, Wallet, Plus, Sparkles, Settings } from 'lucide-react';
import { useCommandMenu } from '@/hooks/useCommandMenu';
import { useTheme } from '@/hooks/useTheme';
import { motion, AnimatePresence } from 'framer-motion';

export function CommandMenu() {
  const { isOpen, setOpen } = useCommandMenu();
  const { setTheme } = useTheme();
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState('');

  // Toggle the menu when ⌘K is pressed
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(true);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [setOpen]);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 bg-background/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl bg-card border border-border rounded-xl shadow-2xl overflow-hidden pointer-events-auto"
            >
              <Command
                label="Command Menu"
                value={search}
                onValueChange={setSearch}
                className="flex flex-col h-[500px]"
                loop
              >
                <div className="flex items-center px-4 border-b border-border/50">
                  <Search className="w-5 h-5 text-muted-foreground mr-3 shrink-0" />
                  <Command.Input
                    placeholder="Search for commands, pages, or quick actions..."
                    className="flex-1 h-16 bg-transparent outline-none placeholder:text-muted-foreground/70 text-foreground text-lg"
                    autoFocus
                  />
                  <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 font-mono text-[10px] font-medium text-muted-foreground bg-muted border rounded opacity-70">
                    ESC
                  </kbd>
                </div>

                <Command.List className="flex-1 overflow-y-auto p-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/30">
                  <Command.Empty className="py-12 flex flex-col items-center justify-center text-muted-foreground">
                    <Search className="w-10 h-10 mb-4 opacity-20" />
                    <p className="text-sm font-medium">No results found.</p>
                    <p className="text-xs opacity-70 mt-1">Try searching for a different keyword.</p>
                  </Command.Empty>

                  <Command.Group heading="Quick Actions" className="px-2 py-2 text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-muted-foreground/70">
                    <Command.Item
                      onSelect={() => runCommand(() => setLocation('/vendors?register=1'))}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-primary/10 aria-selected:text-primary data-[selected=true]:bg-primary/10 data-[selected=true]:text-primary transition-colors group"
                    >
                      <div className="flex items-center justify-center w-6 h-6 rounded bg-primary/20 text-primary mr-3 group-aria-selected:bg-primary group-aria-selected:text-primary-foreground group-data-[selected=true]:bg-primary group-data-[selected=true]:text-primary-foreground transition-colors">
                        <Plus className="w-4 h-4" />
                      </div>
                      <span className="flex-1 font-medium">Create Vendor</span>
                      <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 font-mono text-[10px] font-medium text-muted-foreground bg-background border rounded opacity-70">
                        V
                      </kbd>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => runCommand(() => setLocation('/bookings'))}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-primary/10 aria-selected:text-primary data-[selected=true]:bg-primary/10 data-[selected=true]:text-primary transition-colors group"
                    >
                      <div className="flex items-center justify-center w-6 h-6 rounded bg-primary/20 text-primary mr-3 group-aria-selected:bg-primary group-aria-selected:text-primary-foreground group-data-[selected=true]:bg-primary group-data-[selected=true]:text-primary-foreground transition-colors">
                        <Plus className="w-4 h-4" />
                      </div>
                      <span className="flex-1 font-medium">New Booking</span>
                      <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 font-mono text-[10px] font-medium text-muted-foreground bg-background border rounded opacity-70">
                        B
                      </kbd>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => runCommand(() => {})}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-purple-500/10 aria-selected:text-purple-500 data-[selected=true]:bg-purple-500/10 data-[selected=true]:text-purple-500 transition-colors group"
                    >
                      <div className="flex items-center justify-center w-6 h-6 rounded bg-purple-500/20 text-purple-500 mr-3 group-aria-selected:bg-purple-500 group-aria-selected:text-white group-data-[selected=true]:bg-purple-500 group-data-[selected=true]:text-white transition-colors">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <span className="flex-1 font-medium">Ask AI Assistant</span>
                      <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 font-mono text-[10px] font-medium text-muted-foreground bg-background border rounded opacity-70">
                        ⌘ J
                      </kbd>
                    </Command.Item>
                  </Command.Group>

                  <Command.Separator className="h-px bg-border/50 mx-4 my-2" />

                  <Command.Group heading="Navigation" className="px-2 py-2 text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-muted-foreground/70">
                    <Command.Item
                      onSelect={() => runCommand(() => setLocation('/'))}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-muted aria-selected:text-foreground data-[selected=true]:bg-muted transition-colors"
                    >
                      <Monitor className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span className="flex-1">Dashboard</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => runCommand(() => setLocation('/vendors'))}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-muted aria-selected:text-foreground data-[selected=true]:bg-muted transition-colors"
                    >
                      <Store className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span className="flex-1">Vendors</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => runCommand(() => setLocation('/customers'))}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-muted aria-selected:text-foreground data-[selected=true]:bg-muted transition-colors"
                    >
                      <Users className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span className="flex-1">Customers</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => runCommand(() => setLocation('/bookings'))}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-muted aria-selected:text-foreground data-[selected=true]:bg-muted transition-colors"
                    >
                      <CalendarCheck className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span className="flex-1">Bookings</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => runCommand(() => setLocation('/materials'))}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-muted aria-selected:text-foreground data-[selected=true]:bg-muted transition-colors"
                    >
                      <Package2 className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span className="flex-1">Materials</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => runCommand(() => setLocation('/wallet'))}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-muted aria-selected:text-foreground data-[selected=true]:bg-muted transition-colors"
                    >
                      <Wallet className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span className="flex-1">Wallet & Finance</span>
                    </Command.Item>
                  </Command.Group>

                  <Command.Separator className="h-px bg-border/50 mx-4 my-2" />

                  <Command.Group heading="Settings & Preferences" className="px-2 py-2 text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-muted-foreground/70">
                    <Command.Item
                      onSelect={() => runCommand(() => setLocation('/settings'))}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-muted aria-selected:text-foreground data-[selected=true]:bg-muted transition-colors"
                    >
                      <Settings className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span className="flex-1">Account Settings</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => runCommand(() => setTheme('light'))}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-muted aria-selected:text-foreground data-[selected=true]:bg-muted transition-colors"
                    >
                      <Sun className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span className="flex-1">Light Mode</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => runCommand(() => setTheme('dark'))}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-muted aria-selected:text-foreground data-[selected=true]:bg-muted transition-colors"
                    >
                      <Moon className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span className="flex-1">Dark Mode</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => runCommand(() => setTheme('system'))}
                      className="flex items-center px-3 py-3 text-sm text-foreground rounded-lg cursor-pointer aria-selected:bg-muted aria-selected:text-foreground data-[selected=true]:bg-muted transition-colors"
                    >
                      <Monitor className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span className="flex-1">System Theme</span>
                    </Command.Item>
                  </Command.Group>
                </Command.List>
                
                <div className="border-t border-border/50 p-3 bg-muted/20 flex items-center justify-between text-xs text-muted-foreground shrink-0">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-background border shadow-sm font-mono text-[9px]">↑</kbd> <kbd className="px-1.5 py-0.5 rounded bg-background border shadow-sm font-mono text-[9px]">↓</kbd> to navigate</span>
                    <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-background border shadow-sm font-mono text-[9px]">↵</kbd> to select</span>
                  </div>
                  <span>BWM Admin v2.0</span>
                </div>
              </Command>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
