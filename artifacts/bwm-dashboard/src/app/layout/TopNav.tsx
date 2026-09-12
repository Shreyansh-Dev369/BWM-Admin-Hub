import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Search, Bell, Moon, Sun, Menu, Monitor, Plus, Sparkles, Shield, User, LogOut, ChevronDown } from 'lucide-react';
import { Breadcrumb } from './Breadcrumb';
import { useSidebar } from '@/hooks/useSidebar';
import { useCommandMenu } from '@/hooks/useCommandMenu';
import { useNotifications } from '@/hooks/useNotifications';
import { useTheme } from '@/hooks/useTheme';
import { mockNotifications } from '@/mock/notifications';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { TimeRangeSelector } from '@/components/shared';

type RoleOption = {
  name: string;
  email: string;
  roleLabel: string;
  initials: string;
};

type AdminIdentity = { name: string; email: string; initials: string };
const defaultIdentity: AdminIdentity = { name: 'Ankit Kumar', email: 'ankit.k@bwm.com', initials: 'AK' };

const getStoredIdentity = (): AdminIdentity => {
  try {
    const saved = JSON.parse(localStorage.getItem('bwm-admin-profile') || '{}');
    return saved.name && saved.email ? { name: saved.name, email: saved.email, initials: saved.initials || defaultIdentity.initials } : defaultIdentity;
  } catch { return defaultIdentity; }
};

const rolesList: RoleOption[] = [
  { name: 'Admin User', email: 'admin@bwm.com', roleLabel: 'Admin', initials: 'AD' },
  { name: 'Finance Officer', email: 'finance@bwm.com', roleLabel: 'Finance', initials: 'FI' },
  { name: 'Ops Manager', email: 'ops@bwm.com', roleLabel: 'Operations', initials: 'OP' },
  { name: 'Support Specialist', email: 'support@bwm.com', roleLabel: 'Support', initials: 'SU' },
  { name: 'Read-Only Viewer', email: 'viewer@bwm.com', roleLabel: 'Viewer', initials: 'VI' }
];

export function TopNav() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { openMobile } = useSidebar();
  const { setOpen: setCommandMenuOpen } = useCommandMenu();
  const { toggle: toggleNotifications } = useNotifications();
  const { theme, setTheme } = useTheme();

  const [activeRole, setActiveRole] = useState<RoleOption>(rolesList[0]);
  const [identity, setIdentity] = useState<AdminIdentity>(getStoredIdentity);
  const [isSwitchRoleOpen, setSwitchRoleOpen] = useState(false);

  const unreadNotifications = mockNotifications.filter(n => !n.read).length;

  useEffect(() => {
    const refreshIdentity = () => setIdentity(getStoredIdentity());
    window.addEventListener('bwm-profile-updated', refreshIdentity);
    return () => window.removeEventListener('bwm-profile-updated', refreshIdentity);
  }, []);

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('system');
    else setTheme('light');
  };

  const getThemeIcon = () => {
    if (theme === 'light') return <Sun className="w-4 h-4" />;
    if (theme === 'dark') return <Moon className="w-4 h-4" />;
    return <Monitor className="w-4 h-4" />;
  };

  const today = new Intl.DateTimeFormat('en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  }).format(new Date());

  const handleRoleSwitch = (role: RoleOption) => {
    setActiveRole(role);
    setSwitchRoleOpen(false);
    toast({
      title: "Role Switched Successfully",
      description: `You are now logged in as ${role.name} (${role.roleLabel}).`,
    });
  };

  return (
    <header className="h-16 border-b-1.5 border-[#152922] dark:border-[#2a473c] bg-[#faf8f5]/90 dark:bg-[#0f1814]/90 backdrop-blur-md flex items-center justify-between px-4 md:px-6 shrink-0 z-20 sticky top-0 transition-colors duration-200 relative">
      {/* Top Brand Mint Line */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#4ade80] shadow-[0_0_8px_#4ade80]" />
      
      <div className="flex items-center gap-4">
        <button
          onClick={openMobile}
          aria-label="Open sidebar"
          className="p-2 -ml-2 rounded-lg border-1.5 border-[#152922] bg-[#4ade80] text-[#152922] transition-colors md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Breadcrumb />
      </div>

      <div className="flex flex-1 items-center justify-end space-x-2 md:space-x-3">
        <TimeRangeSelector size="sm" id="topnav-time-selector" className="hidden lg:inline-flex" />
        
        <div className="hidden md:flex items-center text-xs font-black uppercase tracking-wider text-[#152922] dark:text-[#4ade80] bg-[#dcfce7] dark:bg-[#166534]/30 border border-[#152922]/20 px-2.5 py-1 rounded-md">
          {today}
        </div>

        {/* Global Search Bar */}
        <div className="hidden md:flex flex-1 max-w-md ml-4 relative group">
          <button
            onClick={() => setCommandMenuOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-bold text-[#152922] dark:text-[#f0fdf4] bg-white dark:bg-[#15241d] border-1.5 border-[#152922] dark:border-[#2a473c] rounded-[8px] shadow-[2px_2px_0_#152922] dark:shadow-[2px_2px_0_#000000] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all outline-none"
          >
            <span className="flex items-center">
              <Search className="w-4 h-4 mr-2 text-[#152922] dark:text-[#4ade80]" />
              <span className="font-semibold">Search or press Ctrl+K...</span>
            </span>
            <div className="hidden sm:flex items-center gap-1">
              <kbd className="inline-flex items-center justify-center h-5 px-1.5 font-mono text-[10px] font-black bg-[#152922] text-[#4ade80] rounded border border-[#4ade80]/40">
                ⌘K
              </kbd>
            </div>
          </button>
        </div>

        <button
          onClick={() => setCommandMenuOpen(true)}
          aria-label="Open search"
          className="md:hidden p-2 rounded-full border-1.5 border-[#152922] bg-white text-[#152922] transition-colors"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Quick Action Control Buttons */}
        <div className="flex items-center gap-1.5 ml-2 border-l-1.5 border-[#152922]/20 dark:border-[#2a473c] pl-3">
          <button
            title="AI Copilot"
            className="relative p-2 rounded-full border-1.5 border-[#152922] bg-[#818cf8]/15 text-[#152922] dark:text-[#818cf8] hover:bg-[#818cf8] hover:text-white transition-all shadow-[2px_2px_0_#152922]"
          >
            <Sparkles className="w-4 h-4" />
          </button>

          <button
            onClick={() => setCommandMenuOpen(true)}
            title="Quick Create"
            className="relative p-2 rounded-full border-1.5 border-[#152922] bg-[#4ade80] text-[#152922] hover:bg-[#4ade80]/80 transition-all shadow-[2px_2px_0_#152922]"
          >
            <Plus className="w-4 h-4" />
          </button>

          <button
            onClick={toggleNotifications}
            title="Notifications"
            className="relative p-2 rounded-full border-1.5 border-[#152922] bg-white dark:bg-[#15241d] text-[#152922] dark:text-[#f0fdf4] hover:bg-[#f0fdf4] transition-all shadow-[2px_2px_0_#152922] dark:shadow-[2px_2px_0_#000000]"
          >
            <Bell className="w-4 h-4" />
            <AnimatePresence>
              {unreadNotifications > 0 && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-0.5 -right-0.5 flex h-3 w-3"
                >
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ef4444] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-[#ef4444] border border-[#152922]"></span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <button
            onClick={cycleTheme}
            title={`Theme: ${theme}`}
            className="relative p-2 rounded-full border-1.5 border-[#152922] bg-white dark:bg-[#15241d] text-[#152922] dark:text-[#f0fdf4] hover:bg-[#f0fdf4] transition-all shadow-[2px_2px_0_#152922] dark:shadow-[2px_2px_0_#000000]"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={theme}
                initial={{ y: -15, opacity: 0, rotate: -45 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={{ y: 15, opacity: 0, rotate: 45 }}
                transition={{ duration: 0.15 }}
              >
                {getThemeIcon()}
              </motion.div>
            </AnimatePresence>
          </button>
        </div>

        {/* Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 bg-white dark:bg-[#15241d] border-1.5 border-[#152922] dark:border-[#2a473c] p-1 pr-2.5 rounded-full shadow-[2px_2px_0_#152922] dark:shadow-[2px_2px_0_#000000] hover:-translate-y-0.5 transition-all outline-none ml-2">
              <Avatar className="h-7 w-7 border border-[#152922] bg-[#152922]">
                <AvatarFallback className="bg-[#152922] text-[#4ade80] font-black text-[10px]">{identity.initials}</AvatarFallback>
              </Avatar>
              <span className="font-bold text-xs hidden sm:inline-block text-[#152922] dark:text-[#f0fdf4]">{activeRole.roleLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#152922] dark:text-[#4ade80]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-64 mt-2 border-1.5 border-[#152922] dark:border-[#2a473c] shadow-[4px_4px_0_#152922] rounded-[14px] bg-card" align="end" forceMount>
            <div className="flex items-center justify-start gap-2 p-3 bg-[#f0fdf4] dark:bg-[#166534]/20 rounded-t-[12px] border-b border-[#152922]/10">
              <div className="flex flex-col space-y-1 leading-none">
                <p className="font-black text-sm text-[#152922] dark:text-[#f0fdf4]">{identity.name}</p>
                <p className="text-xs font-semibold text-[#152922]/70 dark:text-[#94a3b8]">{identity.email}</p>
              </div>
              <div className="ml-auto flex items-center justify-center bg-[#152922] text-[#4ade80] text-[10px] uppercase font-black px-2 py-0.5 rounded-md border border-[#4ade80]/40">
                {activeRole.roleLabel}
              </div>
            </div>
            <DropdownMenuSeparator className="bg-[#152922]/10" />
            <DropdownMenuItem className="gap-2 cursor-pointer p-2.5 font-bold text-xs hover:bg-[#4ade80]/15" onClick={() => setLocation('/profile')}>
              <User className="w-4 h-4 text-[#152922] dark:text-[#4ade80]" />
              <span>Profile Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 cursor-pointer p-2.5 font-bold text-xs hover:bg-[#4ade80]/15" onClick={() => setSwitchRoleOpen(true)}>
              <Shield className="w-4 h-4 text-[#152922] dark:text-[#4ade80]" />
              <span>Switch Role</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#152922]/10" />
            <DropdownMenuItem className="text-[#ef4444] font-bold text-xs gap-2 cursor-pointer p-2.5 hover:bg-[#ef4444]/10">
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={isSwitchRoleOpen} onOpenChange={setSwitchRoleOpen}>
        <DialogContent className="sm:max-w-[450px] p-6 rounded-[18px] border-2 border-[#152922] shadow-[6px_6px_0_#152922] bg-card">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-xl font-black tracking-tight flex items-center gap-2 text-[#152922] dark:text-[#f0fdf4]">
              <Shield className="w-5 h-5 text-[#4ade80]" />
              Switch Active Role
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Select a role to view dashboard access privileges:</p>
            <div className="grid gap-2">
              {rolesList.map((role) => (
                <button
                  key={role.roleLabel}
                  onClick={() => handleRoleSwitch(role)}
                  className={`flex items-center gap-3 p-3.5 rounded-[12px] border-1.5 text-left transition-all ${
                    activeRole.roleLabel === role.roleLabel 
                      ? "border-[#152922] bg-[#4ade80] text-[#152922] font-black shadow-[3px_3px_0_#152922]" 
                      : "border-[#152922]/30 bg-background hover:bg-[#f0fdf4]"
                  }`}
                >
                  <Avatar className="h-9 w-9 bg-[#152922] text-[#4ade80] border border-[#152922] flex items-center justify-center shrink-0">
                    <AvatarFallback className="bg-transparent text-[#4ade80] font-black text-xs">{role.initials}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-extrabold text-sm">{role.name}</p>
                    <p className="text-xs font-medium opacity-80 truncate">{role.email}</p>
                  </div>
                  <div className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-md border ${
                    activeRole.roleLabel === role.roleLabel 
                      ? "bg-[#152922] text-[#4ade80] border-[#152922]" 
                      : "bg-[#dcfce7] text-[#166534] border-[#152922]/20"
                  }`}>
                    {role.roleLabel}
                  </div>
                </button>
              ))}
            </div>
          </div>
          <DialogFooter className="mt-6">
            <Button variant="outline" className="w-full sm:w-auto" onClick={() => setSwitchRoleOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
