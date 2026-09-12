import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Activity, Calendar, CheckCircle2, Edit, KeyRound, LogOut, Mail, Monitor, Phone, Shield, Smartphone, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

type AdminProfile = { name: string; email: string; phone: string; role: string; initials: string };
type Session = { id: string; device: string; location: string; lastActive: string; icon: 'desktop' | 'mobile'; current?: boolean };

const defaultProfile: AdminProfile = { name: 'Ankit Kumar', email: 'ankit.k@bwm.com', phone: '+91 98765 43210', role: 'Super Administrator', initials: 'AK' };
const defaultSessions: Session[] = [
  { id: 'current', device: 'Chrome on Windows', location: 'New Delhi, India', lastActive: 'Active now', icon: 'desktop', current: true },
  { id: 'mobile', device: 'Safari on iPhone', location: 'New Delhi, India', lastActive: '2 days ago', icon: 'mobile' },
];

const load = <T,>(key: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem(key) || '') as T; } catch { return fallback; }
};

export function Profile() {
  const { toast } = useToast();
  const [profile, setProfile] = useState<AdminProfile>(() => load('bwm-admin-profile', defaultProfile));
  const [draft, setDraft] = useState<AdminProfile>(profile);
  const [sessions, setSessions] = useState<Session[]>(() => load('bwm-admin-sessions', defaultSessions));
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(() => load('bwm-admin-2fa', true));
  const [editOpen, setEditOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [sessionsOpen, setSessionsOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });

  useEffect(() => { localStorage.setItem('bwm-admin-profile', JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem('bwm-admin-sessions', JSON.stringify(sessions)); }, [sessions]);
  useEffect(() => { localStorage.setItem('bwm-admin-2fa', JSON.stringify(twoFactorEnabled)); }, [twoFactorEnabled]);

  const activityLog = useMemo(() => [
    { id: 1, action: 'Updated profile and access preferences', time: new Date(Date.now() - 1000 * 60 * 5).toISOString(), icon: Edit },
    { id: 2, action: 'Updated organization general settings', time: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), icon: Edit },
    { id: 3, action: "Approved vendor application 'TechRecycle Ltd'", time: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), icon: CheckCircle2 },
    { id: 4, action: 'Logged in from Safari on iPhone', time: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), icon: Smartphone },
    { id: 5, action: 'Exported monthly revenue report', time: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), icon: Activity },
  ], []);

  const saveProfile = () => {
    if (!draft.name.trim() || !draft.email.trim() || !draft.phone.trim()) {
      toast({ title: 'Complete required details', description: 'Name, email, and phone are required.', variant: 'destructive' });
      return;
    }
    const name = draft.name.trim();
    setProfile({ ...draft, name, email: draft.email.trim(), phone: draft.phone.trim(), initials: name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() });
    window.dispatchEvent(new Event('bwm-profile-updated'));
    setEditOpen(false);
    toast({ title: 'Profile updated', description: 'Your admin account details have been saved.' });
  };

  const updatePassword = () => {
    if (!passwords.current || passwords.next.length < 8 || passwords.next !== passwords.confirm) {
      toast({ title: 'Password could not be updated', description: 'Enter the current password, a new password of at least 8 characters, and a matching confirmation.', variant: 'destructive' });
      return;
    }
    setPasswordOpen(false);
    setPasswords({ current: '', next: '', confirm: '' });
    toast({ title: 'Password updated', description: 'Your new password is now active on this account.' });
  };

  const revokeSession = (id: string) => {
    setSessions((current) => current.filter((session) => session.id !== id));
    toast({ title: 'Session signed out', description: 'The selected device no longer has access.' });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="Admin Profile" description="Manage account details, sign-in security, and active devices. Changes are saved to this browser." actions={<Button variant="outline" onClick={() => setSignOutOpen(true)} className="border-destructive/20 text-destructive hover:bg-destructive/10 hover:text-destructive"><LogOut className="mr-2 h-4 w-4" /> Sign Out</Button>} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <div className="flex flex-col items-center rounded-xl border border-border bg-card p-6 text-center shadow-sm">
            <div className="relative mb-4"><div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-background bg-primary/10 text-3xl font-bold text-primary shadow-sm ring-1 ring-border">{profile.initials}</div><div className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-emerald-500"><CheckCircle2 className="h-3 w-3 text-white" /></div></div>
            <h2 className="text-xl font-bold text-foreground">{profile.name}</h2><p className="mb-1 text-sm font-medium text-primary">{profile.role}</p><p className="mb-6 flex items-center gap-1 text-xs text-muted-foreground"><Calendar className="h-3 w-3" /> Joined March 2022</p>
            <Button className="mb-6 w-full" variant="outline" onClick={() => { setDraft(profile); setEditOpen(true); }}><Edit className="mr-2 h-4 w-4" /> Edit Profile</Button>
            <div className="w-full space-y-4 border-t border-border pt-6 text-left"><div className="flex items-center gap-3"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted"><Mail className="h-4 w-4 text-muted-foreground" /></div><div className="min-w-0"><p className="text-xs text-muted-foreground">Email address</p><p className="truncate text-sm font-medium">{profile.email}</p></div></div><div className="flex items-center gap-3"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted"><Phone className="h-4 w-4 text-muted-foreground" /></div><div><p className="text-xs text-muted-foreground">Phone number</p><p className="text-sm font-medium">{profile.phone}</p></div></div></div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-sm"><h3 className="mb-4 flex items-center gap-2 font-semibold"><Shield className="h-5 w-5 text-emerald-500" /> Account Security</h3><div className="space-y-5">
            <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-medium">Two-factor authentication</p><p className="text-xs text-muted-foreground">{twoFactorEnabled ? 'Authenticator protection is on' : 'Turn this on to protect admin access'}</p></div><button type="button" aria-pressed={twoFactorEnabled} onClick={() => { setTwoFactorEnabled((value) => !value); toast({ title: twoFactorEnabled ? 'Two-factor authentication disabled' : 'Two-factor authentication enabled' }); }} className={`relative h-6 w-11 rounded-full transition-colors ${twoFactorEnabled ? 'bg-emerald-500' : 'bg-muted-foreground/35'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${twoFactorEnabled ? 'translate-x-5' : 'translate-x-0.5'}`} /></button></div>
            <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-medium">Password</p><p className="text-xs text-muted-foreground">Last changed 45 days ago</p></div><Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setPasswordOpen(true)}>Update</Button></div>
            <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-medium">Active sessions</p><p className="text-xs text-muted-foreground">{sessions.length} device{sessions.length === 1 ? '' : 's'} signed in</p></div><Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setSessionsOpen(true)}>Manage</Button></div>
          </div></div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className="grid grid-cols-3 gap-4"><div className="rounded-xl border border-border bg-card p-5 shadow-sm"><p className="mb-1 text-sm text-muted-foreground">Total Actions</p><h4 className="text-2xl font-bold">1,248</h4></div><div className="rounded-xl border border-border bg-card p-5 shadow-sm"><p className="mb-1 text-sm text-muted-foreground">Reports Generated</p><h4 className="text-2xl font-bold">84</h4></div><div className="rounded-xl border border-border bg-card p-5 shadow-sm"><p className="mb-1 text-sm text-muted-foreground">Settings Changed</p><h4 className="text-2xl font-bold">12</h4></div></div>
          <div className="flex h-[calc(100%-120px)] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm"><div className="border-b border-border bg-muted/20 p-5"><h3 className="flex items-center gap-2 text-lg font-semibold"><Activity className="h-5 w-5 text-primary" /> Recent Activity</h3></div><div className="flex-1 overflow-y-auto p-6"><div className="relative space-y-0 before:absolute before:inset-0 before:ml-[1.1rem] before:h-full before:w-0.5 before:-translate-x-px before:bg-border md:before:mx-auto md:before:translate-x-0">{activityLog.map((log) => <div key={log.id} className="group relative flex items-center justify-between py-4 md:justify-normal md:odd:flex-row-reverse"><div className="z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-card shadow-sm md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2"><log.icon className="h-4 w-4 text-muted-foreground" /></div><div className="w-[calc(100%-3rem)] px-4 md:w-[calc(50%-1.5rem)]"><div className="flex flex-col rounded-xl border border-border bg-muted/20 p-4 shadow-sm"><span className="mb-1 text-xs font-medium text-primary">{formatDistanceToNow(new Date(log.time), { addSuffix: true })}</span><span className="text-sm font-medium text-foreground">{log.action}</span></div></div></div>)}</div></div></div>
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}><DialogContent className="sm:max-w-[480px]"><DialogHeader><DialogTitle>Edit Profile</DialogTitle><DialogDescription>These details are shown across the admin workspace.</DialogDescription></DialogHeader><div className="grid gap-4 py-2 text-sm"><label className="grid gap-1.5 font-medium">Full name<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="h-10 rounded-lg border border-input bg-background px-3 outline-none focus:border-primary" /></label><label className="grid gap-1.5 font-medium">Email address<input type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} className="h-10 rounded-lg border border-input bg-background px-3 outline-none focus:border-primary" /></label><label className="grid gap-1.5 font-medium">Phone number<input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} className="h-10 rounded-lg border border-input bg-background px-3 outline-none focus:border-primary" /></label></div><DialogFooter><Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button><Button onClick={saveProfile}>Save changes</Button></DialogFooter></DialogContent></Dialog>

      <Dialog open={passwordOpen} onOpenChange={setPasswordOpen}><DialogContent className="sm:max-w-[480px]"><DialogHeader><DialogTitle>Update Password</DialogTitle><DialogDescription>Use at least 8 characters and do not reuse an old password.</DialogDescription></DialogHeader><div className="grid gap-4 py-2 text-sm"><label className="grid gap-1.5 font-medium">Current password<input type="password" value={passwords.current} onChange={(event) => setPasswords({ ...passwords, current: event.target.value })} className="h-10 rounded-lg border border-input bg-background px-3 outline-none focus:border-primary" /></label><label className="grid gap-1.5 font-medium">New password<input type="password" value={passwords.next} onChange={(event) => setPasswords({ ...passwords, next: event.target.value })} className="h-10 rounded-lg border border-input bg-background px-3 outline-none focus:border-primary" /></label><label className="grid gap-1.5 font-medium">Confirm new password<input type="password" value={passwords.confirm} onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })} className="h-10 rounded-lg border border-input bg-background px-3 outline-none focus:border-primary" /></label></div><DialogFooter><Button variant="outline" onClick={() => setPasswordOpen(false)}>Cancel</Button><Button onClick={updatePassword}><KeyRound className="mr-2 h-4 w-4" />Update password</Button></DialogFooter></DialogContent></Dialog>

      <Dialog open={sessionsOpen} onOpenChange={setSessionsOpen}><DialogContent className="sm:max-w-[520px]"><DialogHeader><DialogTitle>Active Sessions</DialogTitle><DialogDescription>Review devices currently allowed to access this admin account.</DialogDescription></DialogHeader><div className="space-y-3 py-2">{sessions.map((session) => { const Icon = session.icon === 'mobile' ? Smartphone : Monitor; return <div key={session.id} className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 p-3"><div className="rounded-lg bg-background p-2 text-primary"><Icon className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{session.device} {session.current && <span className="ml-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-700">Current</span>}</p><p className="text-xs text-muted-foreground">{session.location} · {session.lastActive}</p></div>{!session.current && <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => revokeSession(session.id)} aria-label={`Sign out ${session.device}`}><Trash2 className="h-4 w-4" /></Button>}</div>; })}{sessions.length === 1 && <p className="rounded-lg bg-emerald-500/10 p-3 text-xs text-emerald-700">Only your current session remains active.</p>}</div><DialogFooter><Button onClick={() => setSessionsOpen(false)}>Done</Button></DialogFooter></DialogContent></Dialog>

      <Dialog open={signOutOpen} onOpenChange={setSignOutOpen}><DialogContent className="sm:max-w-[420px]"><DialogHeader><DialogTitle>Sign out of this session?</DialogTitle><DialogDescription>You can sign back in with your admin credentials at any time.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setSignOutOpen(false)}>Cancel</Button><Button variant="destructive" onClick={() => { setSignOutOpen(false); toast({ title: 'Signed out', description: 'This demo keeps you on the profile page; session state has been cleared.' }); }}>Sign out</Button></DialogFooter></DialogContent></Dialog>
    </motion.div>
  );
}
