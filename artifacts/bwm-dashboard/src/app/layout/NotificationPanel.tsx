import { Bell, Check, Trash2, X, Wallet, Store, Users, Sparkles, Server, Shield, CheckCircle2 } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import { mockNotifications } from '@/mock/notifications';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

type NotificationGroup = 'all' | 'finance' | 'vendor' | 'customer' | 'ai' | 'system' | 'security';

export function NotificationPanel() {
  const { isOpen, setOpen } = useNotifications();
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filter, setFilter] = useState<NotificationGroup>('all');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const filteredNotifications = useMemo(() => {
    let result = notifications;
    if (showUnreadOnly) {
      result = result.filter(n => !n.read);
    }
    if (filter !== 'all') {
      const mapTypeToGroup = (type: string) => {
        if (['wallet', 'finance', 'payment', 'commission'].includes(type)) return 'finance';
        if (['vendor', 'store'].includes(type)) return 'vendor';
        if (['customer', 'user'].includes(type)) return 'customer';
        if (['ai', 'smart'].includes(type)) return 'ai';
        if (['security', 'auth'].includes(type)) return 'security';
        return 'system';
      };
      
      result = result.filter(n => mapTypeToGroup(n.type) === filter);
    }
    return result;
  }, [notifications, filter, showUnreadOnly]);

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const markRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const removeNotification = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'system': return <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 border border-blue-500/20"><Server className="w-5 h-5" /></div>;
      case 'wallet': return <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-500/20"><Wallet className="w-5 h-5" /></div>;
      case 'vendor': return <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20"><Store className="w-5 h-5" /></div>;
      case 'booking': return <div className="w-10 h-10 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0 border border-purple-500/20"><Users className="w-5 h-5" /></div>;
      case 'ai': return <div className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0 border border-indigo-500/20"><Sparkles className="w-5 h-5" /></div>;
      case 'security': return <div className="w-10 h-10 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center shrink-0 border border-red-500/20"><Shield className="w-5 h-5" /></div>;
      default: return <div className="w-10 h-10 rounded-full bg-gray-500/10 text-gray-500 flex items-center justify-center shrink-0 border border-gray-500/20"><Bell className="w-5 h-5" /></div>;
    }
  };

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'finance', label: 'Finance' },
    { id: 'vendor', label: 'Vendor' },
    { id: 'system', label: 'System' },
  ] as const;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-card border-l border-border flex flex-col shadow-2xl"
          >
            <div className="flex flex-col p-5 border-b border-border shrink-0 bg-background/50 backdrop-blur-md">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <h2 className="text-xl font-bold tracking-tight text-foreground">Notifications</h2>
                  {unreadCount > 0 && (
                    <span className="ml-3 px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-bold ring-1 ring-primary/30">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={() => setOpen(false)}
                    className="p-2 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1 overflow-x-auto scrollbar-hide pb-1">
                  {tabs.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setFilter(tab.id as NotificationGroup)}
                      className={cn(
                        "px-3 py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap",
                        filter === tab.id 
                          ? "bg-primary text-primary-foreground shadow-sm" 
                          : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                
                <button
                  onClick={() => setShowUnreadOnly(!showUnreadOnly)}
                  className={cn(
                    "text-xs font-medium px-3 py-1.5 rounded-full transition-colors shrink-0 ml-4",
                    showUnreadOnly ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-muted"
                  )}
                >
                  Unread only
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 p-3 border-b border-border shrink-0 bg-muted/10">
              <div className="flex justify-between items-center px-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {filteredNotifications.length} {filteredNotifications.length === 1 ? 'notification' : 'notifications'}
                </span>
                <div className="flex gap-3">
                  <button 
                    onClick={markAllRead}
                    disabled={unreadCount === 0}
                    className="text-xs font-medium text-primary hover:text-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    Mark all read
                  </button>
                  <button 
                    onClick={clearAll}
                    disabled={notifications.length === 0}
                    className="text-xs font-medium text-destructive hover:text-destructive/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    Clear all
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/30">
              {filteredNotifications.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center text-muted-foreground"
                >
                  <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mb-4 ring-1 ring-border shadow-inner">
                    <Bell className="w-8 h-8 opacity-40" />
                  </div>
                  <p className="text-lg font-semibold text-foreground">You're all caught up</p>
                  <p className="text-sm mt-1 max-w-[250px] mx-auto opacity-70">
                    {showUnreadOnly ? "You don't have any unread notifications." : "There are no notifications to show right now."}
                  </p>
                </motion.div>
              ) : (
                <AnimatePresence initial={false}>
                  {filteredNotifications.map((notification) => (
                    <motion.div
                      key={notification.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, height: 0, marginTop: 0, marginBottom: 0, padding: 0 }}
                      transition={{ duration: 0.2 }}
                      className={cn(
                        "relative p-4 rounded-xl border transition-all duration-200 cursor-pointer group bg-card",
                        notification.read 
                          ? "border-border shadow-sm hover:border-border/80 hover:shadow" 
                          : "border-primary/30 shadow-md ring-1 ring-primary/10"
                      )}
                      onClick={() => !notification.read && markRead(notification.id)}
                    >
                      <div className="flex items-start">
                        {getIcon(notification.type)}
                        <div className="ml-4 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className={cn(
                              "text-sm font-semibold leading-none", 
                              !notification.read ? "text-foreground" : "text-foreground/70"
                            )}>
                              {notification.title}
                            </h4>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[10px] font-medium text-muted-foreground whitespace-nowrap">
                                {formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}
                              </span>
                              {!notification.read && (
                                <span className="w-2 h-2 rounded-full bg-primary" />
                              )}
                            </div>
                          </div>
                          <p className={cn(
                            "text-sm mt-2 leading-relaxed line-clamp-2",
                            !notification.read ? "text-muted-foreground" : "text-muted-foreground/70"
                          )}>
                            {notification.description}
                          </p>
                        </div>
                      </div>
                      
                      {/* Action buttons on hover */}
                      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-card rounded-md shadow-sm border p-0.5 hidden md:flex items-center gap-1">
                        {notification.read ? (
                          <button 
                            className="p-1 text-muted-foreground hover:text-foreground rounded hover:bg-muted"
                            title="Mark as unread"
                            onClick={(e) => {
                              e.stopPropagation();
                              setNotifications(notifications.map(n => n.id === notification.id ? { ...n, read: false } : n));
                            }}
                          >
                            <Bell className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button 
                            className="p-1 text-muted-foreground hover:text-primary rounded hover:bg-muted"
                            title="Mark as read"
                            onClick={(e) => {
                              e.stopPropagation();
                              markRead(notification.id);
                            }}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button 
                          className="p-1 text-muted-foreground hover:text-destructive rounded hover:bg-destructive/10"
                          title="Remove"
                          onClick={(e) => removeNotification(e, notification.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}