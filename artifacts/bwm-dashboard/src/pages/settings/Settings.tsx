import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import {
  Building2,
  BellRing,
  Palette,
  Shield,
  Users,
  CreditCard,
  Blocks,
  Search,
  Save,
  Globe,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';

export function Settings() {
  const [activeTab, setActiveTab] = useState('general');
  const [searchQuery, setSearchQuery] = useState('');
  const { theme, setTheme } = useTheme();

  const tabs = [
    {
      id: 'general',
      label: 'General / Business',
      icon: Building2,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: BellRing,
    },
    {
      id: 'appearance',
      label: 'Appearance',
      icon: Palette,
    },
    {
      id: 'security',
      label: 'Security',
      icon: Shield,
    },
    {
      id: 'team',
      label: 'Team',
      icon: Users,
    },

    {
      id: 'integrations',
      label: 'Integrations',
      icon: Blocks,
    },
  ];

  const filteredTabs = tabs.filter((tab) =>
    tab.label.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-6xl space-y-6"
    >
      <PageHeader
        title="Platform Settings"
        description="Configure your enterprise workspace, team access, and platform behavior."
      />

      <div className="flex flex-col gap-8 md:flex-row">
        <div className="w-full shrink-0 space-y-4 md:w-64">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <input
              type="text"
              placeholder="Find a setting..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-4 text-sm outline-none transition-colors focus:border-primary"
            />
          </div>

          <div className="space-y-1">
            {filteredTabs.map((tab) => {
              const TabIcon = tab.icon;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex w-full items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors',
                    activeTab === tab.id
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <TabIcon
                    className={cn(
                      'mr-3 h-5 w-5',
                      activeTab === tab.id
                        ? 'text-primary'
                        : 'text-muted-foreground opacity-70',
                    )}
                  />

                  {tab.label}
                </button>
              );
            })}

            {filteredTabs.length === 0 && (
              <div className="py-4 text-center text-sm text-muted-foreground">
                No settings found.
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex min-h-[500px] h-full flex-col rounded-xl border border-border bg-card shadow-sm">
            <div className="flex-1 p-6">
              {activeTab === 'general' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-8"
                >
                  <div>
                    <h2 className="mb-1 text-xl font-semibold">
                      Business Details
                    </h2>

                    <p className="mb-6 text-sm text-muted-foreground">
                      Manage your primary organization profile and contact
                      information.
                    </p>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          Platform Name
                        </label>

                        <input
                          type="text"
                          defaultValue="BWM Enterprise"
                          className="w-full rounded-lg border border-border bg-background p-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          Legal Company Name
                        </label>

                        <input
                          type="text"
                          defaultValue="BWM Technologies Pvt. Ltd."
                          className="w-full rounded-lg border border-border bg-background p-2.5 text-sm outline-none transition-all focus:border-primary"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          Support Email
                        </label>

                        <input
                          type="email"
                          defaultValue="support@bwm.com"
                          className="w-full rounded-lg border border-border bg-background p-2.5 text-sm outline-none transition-all focus:border-primary"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          Support Phone
                        </label>

                        <input
                          type="text"
                          defaultValue="+91 1800-123-4567"
                          className="w-full rounded-lg border border-border bg-background p-2.5 text-sm outline-none transition-all focus:border-primary"
                        />
                      </div>
                    </div>
                  </div>

                  <hr className="border-border" />

                  <div>
                    <h3 className="mb-1 text-lg font-medium">
                      Localization & Rules
                    </h3>

                    <p className="mb-6 text-sm text-muted-foreground">
                      Set global operational standards across all regions.
                    </p>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          Primary Currency
                        </label>

                        <div className="relative">
                          <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                          <select className="w-full appearance-none rounded-lg border border-border bg-background p-2.5 pl-9 text-sm outline-none focus:border-primary">
                            <option value="INR">
                              INR (₹) Indian Rupee
                            </option>
                            <option value="USD">USD ($) US Dollar</option>
                            <option value="EUR">EUR (€) Euro</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          Default Timezone
                        </label>

                        <select className="w-full appearance-none rounded-lg border border-border bg-background p-2.5 text-sm outline-none focus:border-primary">
                          <option value="IST">
                            Asia/Kolkata (IST)
                          </option>
                          <option value="UTC">UTC (GMT)</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          Default Commission Rate (%)
                        </label>

                        <input
                          type="number"
                          defaultValue="10"
                          className="w-full rounded-lg border border-border bg-background p-2.5 text-sm outline-none transition-all focus:border-primary"
                        />

                        <p className="text-xs text-muted-foreground">
                          Global base rate for new vendors.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          Minimum Booking Value
                        </label>

                        <input
                          type="number"
                          defaultValue="500"
                          className="w-full rounded-lg border border-border bg-background p-2.5 text-sm outline-none transition-all focus:border-primary"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'notifications' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-8"
                >
                  <div>
                    <h2 className="mb-1 text-xl font-semibold">
                      Notification Preferences
                    </h2>

                    <p className="mb-6 text-sm text-muted-foreground">
                      Choose how and when you receive platform alerts.
                    </p>

                    <div className="space-y-6">
                      {[
                        {
                          title: 'Email Notifications',
                          desc: 'Receive daily summaries and critical alerts via email.',
                        },
                        {
                          title: 'Push Notifications',
                          desc: 'Real-time alerts in your browser when the platform is open.',
                        },
                        {
                          title: 'SMS Alerts',
                          desc: 'Text messages for critical system failures and security events.',
                        },
                        {
                          title: 'Weekly Reports',
                          desc: 'Automated weekly performance reports sent to admins.',
                        },
                      ].map((item, index) => (
                        <div
                          key={item.title}
                          className="flex items-start justify-between border-b border-border py-3 last:border-0"
                        >
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              {item.title}
                            </p>

                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {item.desc}
                            </p>
                          </div>

                          <label className="relative inline-flex cursor-pointer items-center">
                            <input
                              type="checkbox"
                              className="peer sr-only"
                              defaultChecked={index < 2}
                            />

                            <div className="peer h-6 w-11 rounded-full bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-full peer-checked:after:border-white" />
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'appearance' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-8"
                >
                  <div>
                    <h2 className="mb-1 text-xl font-semibold">
                      Appearance Settings
                    </h2>

                    <p className="mb-6 text-sm text-muted-foreground">
                      Customize the look and feel of the platform interface.
                    </p>

                    <div className="space-y-4">
                      <label className="text-sm font-medium text-foreground">
                        Interface Theme
                      </label>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <button
                          type="button"
                          onClick={() => setTheme('light')}
                          className={cn(
                            'overflow-hidden rounded-xl border-2 text-left transition-all',
                            theme === 'light'
                              ? 'border-primary ring-2 ring-primary/20'
                              : 'border-border hover:border-primary/50',
                          )}
                        >
                          <div className="relative flex h-32 items-center justify-center bg-[#f8fafc]">
                            <div className="absolute left-2 right-2 top-2 flex h-4 gap-1.5">
                              <div className="h-2 w-2 rounded-full bg-rose-400" />
                              <div className="h-2 w-2 rounded-full bg-amber-400" />
                              <div className="h-2 w-2 rounded-full bg-emerald-400" />
                            </div>

                            <div className="flex h-20 w-2/3 flex-col gap-2 rounded-lg border border-slate-100 bg-white p-3 shadow-sm">
                              <div className="h-2.5 w-1/2 rounded-full bg-slate-200" />
                              <div className="flex h-8 w-full items-center rounded border border-emerald-100/50 bg-emerald-50 px-2 text-[10px] font-medium text-emerald-600">
                                Active
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-center gap-2 border-t border-border bg-card p-3 text-center text-sm font-medium">
                            Light

                            {theme === 'light' && (
                              <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                            )}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTheme('dark')}
                          className={cn(
                            'overflow-hidden rounded-xl border-2 text-left transition-all',
                            theme === 'dark'
                              ? 'border-primary ring-2 ring-primary/20'
                              : 'border-border hover:border-primary/50',
                          )}
                        >
                          <div className="relative flex h-32 items-center justify-center bg-[#020817]">
                            <div className="absolute left-2 right-2 top-2 flex h-4 gap-1.5">
                              <div className="h-2 w-2 rounded-full bg-rose-500/50" />
                              <div className="h-2 w-2 rounded-full bg-amber-500/50" />
                              <div className="h-2 w-2 rounded-full bg-emerald-500/50" />
                            </div>

                            <div className="flex h-20 w-2/3 flex-col gap-2 rounded-lg border border-slate-800 bg-[#0f172a] p-3 shadow-md">
                              <div className="h-2.5 w-1/2 rounded-full bg-slate-700" />
                              <div className="flex h-8 w-full items-center rounded border border-emerald-900/50 bg-emerald-950/50 px-2 text-[10px] font-medium text-emerald-400">
                                Active
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-center gap-2 border-t border-border bg-card p-3 text-center text-sm font-medium">
                            Dark

                            {theme === 'dark' && (
                              <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                            )}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTheme('system')}
                          className={cn(
                            'overflow-hidden rounded-xl border-2 text-left transition-all',
                            theme === 'system'
                              ? 'border-primary ring-2 ring-primary/20'
                              : 'border-border hover:border-primary/50',
                          )}
                        >
                          <div className="relative flex h-32">
                            <div className="absolute left-2 right-2 top-2 z-10 flex h-4 gap-1.5">
                              <div className="h-2 w-2 rounded-full bg-rose-400 mix-blend-difference" />
                              <div className="h-2 w-2 rounded-full bg-amber-400 mix-blend-difference" />
                              <div className="h-2 w-2 rounded-full bg-emerald-400 mix-blend-difference" />
                            </div>

                            <div className="flex flex-1 items-center justify-end border-r border-slate-200 bg-[#f8fafc] pr-2">
                              <div className="flex h-20 w-16 flex-col items-end gap-2 rounded-l-lg border-y border-l border-slate-100 bg-white p-3 shadow-sm">
                                <div className="h-2.5 w-full rounded-full bg-slate-200" />
                              </div>
                            </div>

                            <div className="flex flex-1 items-center justify-start bg-[#020817] pl-2">
                              <div className="flex h-20 w-16 flex-col gap-2 rounded-r-lg border-y border-r border-slate-800 bg-[#0f172a] p-3 shadow-md">
                                <div className="h-2.5 w-full rounded-full bg-slate-700" />
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-center gap-2 border-t border-border bg-card p-3 text-center text-sm font-medium">
                            System

                            {theme === 'system' && (
                              <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                            )}
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'security' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-8"
                >
                  <div>
                    <h2 className="mb-1 text-xl font-semibold">
                      Security Settings
                    </h2>

                    <p className="mb-6 text-sm text-muted-foreground">
                      Manage passwords, authentication, and login security.
                    </p>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">
                          Current Password
                        </label>

                        <input
                          type="password"
                          placeholder="Enter current password"
                          className="w-full rounded-lg border border-border bg-background p-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">
                          New Password
                        </label>

                        <input
                          type="password"
                          placeholder="Enter new password"
                          className="w-full rounded-lg border border-border bg-background p-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                        />
                      </div>
                    </div>

                    <div className="mt-8 overflow-hidden rounded-xl border border-border">
                      {[
                        {
                          title: 'Two-Factor Authentication',
                          description:
                            'Require an additional verification code during login.',
                          checked: true,
                        },
                        {
                          title: 'Login Notifications',
                          description:
                            'Receive alerts whenever a new device accesses the account.',
                          checked: true,
                        },
                        {
                          title: 'Automatic Session Logout',
                          description:
                            'Sign users out automatically after a period of inactivity.',
                          checked: false,
                        },
                      ].map((item, index) => (
                        <div
                          key={item.title}
                          className={cn(
                            'flex items-start justify-between gap-4 p-5',
                            index !== 2 && 'border-b border-border',
                          )}
                        >
                          <div>
                            <p className="text-sm font-medium">
                              {item.title}
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                              {item.description}
                            </p>
                          </div>

                          <label className="relative inline-flex cursor-pointer items-center">
                            <input
                              type="checkbox"
                              className="peer sr-only"
                              defaultChecked={item.checked}
                            />

                            <div className="peer h-6 w-11 rounded-full bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-full peer-checked:after:border-white" />
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'team' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-8"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="mb-1 text-xl font-semibold">
                        Team Management
                      </h2>

                      <p className="text-sm text-muted-foreground">
                        Add members and manage their workspace permissions.
                      </p>
                    </div>

                    <Button type="button">
                      <Users className="mr-2 h-4 w-4" />
                      Invite Member
                    </Button>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-border">
                    {[
                      {
                        name: 'Admin User',
                        email: 'admin@bwm.com',
                        role: 'Administrator',
                        status: 'Active',
                        initials: 'AU',
                      },
                      {
                        name: 'Operations Manager',
                        email: 'operations@bwm.com',
                        role: 'Manager',
                        status: 'Active',
                        initials: 'OM',
                      },
                      {
                        name: 'Finance Executive',
                        email: 'finance@bwm.com',
                        role: 'Finance',
                        status: 'Invited',
                        initials: 'FE',
                      },
                    ].map((member, index) => (
                      <div
                        key={member.email}
                        className={cn(
                          'flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center',
                          index !== 2 && 'border-b border-border',
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                            {member.initials}
                          </div>

                          <div>
                            <p className="text-sm font-medium">
                              {member.name}
                            </p>

                            <p className="text-xs text-muted-foreground">
                              {member.email}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <select
                            defaultValue={member.role}
                            className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                          >
                            <option>Administrator</option>
                            <option>Manager</option>
                            <option>Finance</option>
                            <option>Support</option>
                            <option>Viewer</option>
                          </select>

                          <span
                            className={cn(
                              'rounded-full px-2.5 py-1 text-xs font-medium',
                              member.status === 'Active'
                                ? 'bg-emerald-500/10 text-emerald-600'
                                : 'bg-amber-500/10 text-amber-600',
                            )}
                          >
                            {member.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}



              {activeTab === 'integrations' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-8"
                >
                  <div>
                    <h2 className="mb-1 text-xl font-semibold">
                      Integrations
                    </h2>

                    <p className="text-sm text-muted-foreground">
                      Connect external applications and services with BWM.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {[
                      {
                        name: 'Google Workspace',
                        description:
                          'Synchronize users, calendars, and business data.',
                        status: 'Connected',
                        icon: 'G',
                      },
                      {
                        name: 'WhatsApp Business',
                        description:
                          'Send booking notifications and customer updates.',
                        status: 'Not connected',
                        icon: 'W',
                      },
                      {
                        name: 'Razorpay',
                        description:
                          'Process online payments and vendor settlements.',
                        status: 'Connected',
                        icon: 'R',
                      },
                      {
                        name: 'Slack',
                        description:
                          'Receive operational and security notifications.',
                        status: 'Not connected',
                        icon: 'S',
                      },
                    ].map((integration) => (
                      <div
                        key={integration.name}
                        className="rounded-xl border border-border p-5 transition-colors hover:border-primary/30"
                      >
                        <div className="mb-4 flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 font-bold text-primary">
                              {integration.icon}
                            </div>

                            <div>
                              <h3 className="text-sm font-semibold">
                                {integration.name}
                              </h3>

                              <span
                                className={cn(
                                  'text-xs font-medium',
                                  integration.status === 'Connected'
                                    ? 'text-emerald-600'
                                    : 'text-muted-foreground',
                                )}
                              >
                                {integration.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        <p className="mb-5 text-xs leading-relaxed text-muted-foreground">
                          {integration.description}
                        </p>

                        <Button
                          type="button"
                          variant={
                            integration.status === 'Connected'
                              ? 'outline'
                              : 'default'
                          }
                          size="sm"
                          className="w-full"
                        >
                          {integration.status === 'Connected'
                            ? 'Configure'
                            : 'Connect'}
                        </Button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>

            <div className="mt-auto flex justify-end gap-3 rounded-b-xl border-t border-border bg-muted/10 p-5">
              <Button type="button" variant="outline">
                Discard Changes
              </Button>

              <Button
                type="button"
                className="bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                <Save className="mr-2 h-4 w-4" />
                Save Configuration
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}