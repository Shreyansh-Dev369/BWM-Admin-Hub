import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageHeader } from '@/components/shared';
import { mockNotifications } from '@/mock/notifications';
import { Button } from '@/components/ui/button';
import { Check, Bell, Search, Trash2, ChevronDown, ChevronUp, DollarSign, Store, Users, Cpu, Shield, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

type NotificationGroup = 'Finance' | 'Vendor' | 'Customer' | 'AI' | 'System' | 'Security';

const mapTypeToGroup = (type: string): NotificationGroup => {
  switch (type) {
    case 'wallet': return 'Finance';
    case 'vendor': return 'Vendor';
    case 'booking': return 'Customer';
    case 'ai': return 'AI';
    case 'security': return 'Security';
    default: return 'System';
  }
};

const getGroupIcon = (group: NotificationGroup) => {
  switch (group) {
    case 'Finance': return <DollarSign className="w-4 h-4" />;
    case 'Vendor': return <Store className="w-4 h-4" />;
    case 'Customer': return <Users className="w-4 h-4" />;
    case 'AI': return <Cpu className="w-4 h-4" />;
    case 'Security': return <Shield className="w-4 h-4" />;
    case 'System': return <AlertCircle className="w-4 h-4" />;
  }
};

const getIcon = (group: NotificationGroup) => {
  switch (group) {
    case 'System': return <div className="w-10 h-10 rounded-full bg-slate-500/10 text-slate-500 flex items-center justify-center shrink-0"><AlertCircle className="w-5 h-5" /></div>;
    case 'Finance': return <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0"><DollarSign className="w-5 h-5" /></div>;
    case 'Vendor': return <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0"><Store className="w-5 h-5" /></div>;
    case 'Customer': return <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0"><Users className="w-5 h-5" /></div>;
    case 'AI': return <div className="w-10 h-10 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0"><Cpu className="w-5 h-5" /></div>;
    case 'Security': return <div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0"><Shield className="w-5 h-5" /></div>;
    default: return <div className="w-10 h-10 rounded-full bg-gray-500/10 text-gray-500 flex items-center justify-center shrink-0"><Bell className="w-5 h-5" /></div>;
  }
};

export function Notifications() {
  // Enhancing mock notifications slightly to fit new groups
  const initialNotifications = mockNotifications.map((n, i) => ({
    ...n,
    type: i === 0 ? 'ai' : i === 1 ? 'security' : n.type
  }));

  const [notifications, setNotifications] = useState(initialNotifications);
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const tabs = ['All', 'Unread', 'Finance', 'AI', 'System'];

  const unreadCount = notifications.filter(n => !n.read).length;

  const filteredNotifications = notifications.filter(n => {
    const group = mapTypeToGroup(n.type);
    if (activeTab === 'Unread' && n.read) return false;
    if (activeTab !== 'All' && activeTab !== 'Unread' && group !== activeTab) return false;
    
    if (searchQuery && !n.title.toLowerCase().includes(searchQuery.toLowerCase()) && !n.description.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    return true;
  });

  const groupedNotifications = filteredNotifications.reduce((acc, notification) => {
    const group = mapTypeToGroup(notification.type);
    if (!acc[group]) acc[group] = [];
    acc[group].push(notification);
    return acc;
  }, {} as Record<NotificationGroup, typeof notifications>);

  const toggleGroup = (group: string) => {
    setCollapsedGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const markRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const deleteNotification = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setNotifications(notifications.filter(n => n.id !== id));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 max-w-4xl mx-auto"
    >
      <PageHeader 
        title="Notifications Center" 
        description="Manage your system alerts, insights, and requests."
        actions={
          <Button 
            onClick={markAllRead} 
            disabled={unreadCount === 0}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Check className="w-4 h-4 mr-2" /> Mark all read
          </Button>
        }
      />

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border bg-muted/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex overflow-x-auto w-full sm:w-auto space-x-2 pb-2 sm:pb-0 scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-colors",
                  activeTab === tab 
                    ? "bg-primary text-primary-foreground shadow-sm" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:max-w-xs shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-background border border-border rounded-lg outline-none focus:border-primary transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 bg-background/50">
          {Object.keys(groupedNotifications).length === 0 ? (
            <div className="p-16 text-center text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <h3 className="text-lg font-medium text-foreground mb-1">You're all caught up</h3>
              <p className="text-sm">No notifications matching your criteria.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {Object.entries(groupedNotifications).map(([groupStr, items]) => {
                const group = groupStr as NotificationGroup;
                const isCollapsed = collapsedGroups[group];
                const unreadInGroup = items.filter(n => !n.read).length;

                return (
                  <div key={group} className="flex flex-col">
                    <button
                      onClick={() => toggleGroup(group)}
                      className="flex items-center justify-between p-4 bg-muted/10 hover:bg-muted/30 transition-colors w-full text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-muted-foreground flex items-center justify-center">
                          {getGroupIcon(group)}
                        </div>
                        <h3 className="font-semibold text-sm">{group}</h3>
                        {unreadInGroup > 0 && (
                          <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {unreadInGroup} new
                          </span>
                        )}
                      </div>
                      <div className="text-muted-foreground">
                        {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {!isCollapsed && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden divide-y divide-border"
                        >
                          {items.map((notification) => (
                            <motion.div
                              key={notification.id}
                              layout
                              className={cn(
                                "p-4 sm:p-5 transition-colors group flex gap-4 cursor-pointer relative",
                                !notification.read ? "bg-primary/[0.02] hover:bg-primary/[0.04]" : "bg-card hover:bg-muted/30"
                              )}
                              onClick={() => !notification.read && markRead(notification.id)}
                            >
                              {!notification.read && (
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full" />
                              )}
                              {getIcon(group)}
                              
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 mb-1">
                                  <h4 className={cn("text-sm font-semibold", !notification.read ? "text-foreground" : "text-foreground/80")}>
                                    {notification.title}
                                  </h4>
                                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                                    {formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}
                                  </span>
                                </div>
                                <p className="text-sm text-muted-foreground line-clamp-2 sm:line-clamp-none">
                                  {notification.description}
                                </p>
                              </div>

                              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center shrink-0">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                  onClick={(e) => deleteNotification(e, notification.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </motion.div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
