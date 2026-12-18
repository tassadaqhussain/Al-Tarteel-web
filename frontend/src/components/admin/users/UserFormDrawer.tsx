'use client';

import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Drawer } from '@/components/admin/overlays';
import { APP_LOCALES } from '@/lib/i18n/app-locales';
import { usersApi, ROLE_LABEL, ROLES, type AdminUserRow, type UserRole } from '@/lib/admin-users-api';
import { errorText, StatusBadge, useAccess, useToast } from './shared';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const field = 'mt-1 h-10 w-full rounded-lg border border-line bg-surface-2 px-3 text-sm text-ink disabled:opacity-60';
const label = 'text-xs font-medium text-ink-2';

function languageName(code: string) {
  try { return new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code; } catch { return code; }
}

/** Right-hand drawer for creating and editing an account. Passwords are never shown or set here. */
export function UserFormDrawer({ open, user, focus, onClose, onSaved }: {
  open: boolean;
  user: AdminUserRow | null;
  focus?: 'role';
  onClose: () => void;
  onSaved: () => void;
}) {
  const { access } = useAccess();
  const toast = useToast();
  const editing = !!user;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('USER');
  const [language, setLanguage] = useState('');
  const [invite, setInvite] = useState(true);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [dupe, setDupe] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(user?.name ?? ''); setEmail(user?.email ?? ''); setRole(user?.role ?? 'USER');
    setLanguage(user?.preferredLanguage ?? ''); setInvite(true); setReason(''); setError(null); setTouched(false); setDupe(null);
  }, [open, user]);

  const grantable = useMemo(() => new Set(access?.grantableRoles ?? []), [access]);
  const canRole = !!access?.permissions.includes('users.manage_roles') && user?.id !== access?.userId;
  const roleChanged = editing && role !== user!.role;
  const problems = {
    name: name.trim().length < 2 ? 'Enter at least 2 characters' : null,
    email: !EMAIL.test(email.trim()) ? 'Enter a valid email address' : null,
    reason: roleChanged && reason.trim().length < 5 ? 'A reason of at least 5 characters is required to change a role' : null,
  };
  const invalid = Object.values(problems).some(Boolean);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (invalid) return;
    setBusy(true); setError(null); setDupe(null);
    try {
      if (editing) {
        const r = await usersApi.update(user!.id, {
          name: name.trim(), email: email.trim().toLowerCase(), preferredLanguage: language,
          ...(roleChanged ? { role, reason: reason.trim() } : {}),
        });
        toast.push('success', r.changed.length ? 'User updated' : 'No changes to save');
      } else {
        const r = await usersApi.create({ name: name.trim(), email: email.trim().toLowerCase(), role, preferredLanguage: language || undefined, sendInvitation: invite });
        toast.push('success', invite ? (r.invitationSent ? 'User created and invitation sent' : 'User created, but the invitation email could not be sent. Use “Send password reset link” once mail is configured.') : 'User created');
      }
      onSaved();
      onClose();
    } catch (err) {
      const msg = errorText(err);
      if (/already/i.test(msg)) setDupe(msg); else setError(msg);
    } finally {
      setBusy(false);
    }
  };

  const err = (k: 'name' | 'email' | 'reason') => (touched && problems[k] ? <p id={`${k}-err`} className="mt-1 text-xs text-danger">{problems[k]}</p> : null);

  return (
    <Drawer
      open={open}
      onOpenChange={(o) => !o && !busy && onClose()}
      title={editing ? 'Edit user' : 'Add user'}
      description={editing ? `Account #${user!.id}` : 'Create an account. The user sets their own password.'}
      width="max-w-md"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={busy} className="h-9 rounded-lg border border-line px-3 text-sm font-medium text-ink-2 hover:bg-surface-3">Cancel</button>
          <button type="submit" form="user-form" disabled={busy} className="inline-flex h-9 items-center gap-2 rounded-lg bg-[rgb(var(--ad-green))] px-4 text-sm font-medium text-white hover:bg-[rgb(var(--ad-green-hover))] disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}{editing ? 'Save changes' : 'Create user'}
          </button>
        </>
      }
    >
      <form id="user-form" onSubmit={submit} noValidate className="space-y-4">
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/50 dark:text-red-300">{error}</p>}
        <div>
          <label htmlFor="uf-name" className={label}>Full name</label>
          <input id="uf-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="off" aria-invalid={touched && !!problems.name} aria-describedby="name-err" className={field} />
          {err('name')}
        </div>
        <div>
          <label htmlFor="uf-email" className={label}>Email address</label>
          <input id="uf-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setDupe(null); }} maxLength={254} autoComplete="off" aria-invalid={(touched && !!problems.email) || !!dupe} aria-describedby="email-err" className={field} />
          {err('email')}
          {dupe && <p id="email-err" role="alert" className="mt-1 text-xs text-danger">{dupe}</p>}
          {editing && email.trim().toLowerCase() !== (user!.email ?? '') && <p className="mt-1 text-xs text-ink-3">The new address will be marked unverified until the user confirms it.</p>}
        </div>
        <div>
          <label htmlFor="uf-role" className={label}>Role</label>
          <select id="uf-role" value={role} onChange={(e) => setRole(e.target.value as UserRole)} disabled={editing && !canRole} autoFocus={focus === 'role'} className={field}>
            {ROLES.map((r) => <option key={r} value={r} disabled={!grantable.has(r) && r !== user?.role}>{ROLE_LABEL[r]}{!grantable.has(r) && r !== user?.role ? ' (not allowed)' : ''}</option>)}
          </select>
          {editing && !canRole && <p className="mt-1 text-xs text-ink-3">You cannot change this user’s role.</p>}
        </div>
        {roleChanged && (
          <div>
            <label htmlFor="uf-reason" className={label}>Reason for role change <span className="text-ink-3">(recorded in the audit log)</span></label>
            <textarea id="uf-reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={500} className="mt-1 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm" />
            {err('reason')}
            <p className="mt-1 text-xs text-ink-3">The user’s sessions are revoked so the new role applies immediately.</p>
          </div>
        )}
        <div>
          <span className={label}>Account status</span>
          <div className="mt-1.5">{editing ? <StatusBadge status={user!.status} /> : <StatusBadge status={invite ? 'PENDING' : 'ACTIVE'} />}</div>
          <p className="mt-1 text-xs text-ink-3">{editing ? 'Suspend, block or reactivate from the Actions menu — a reason is required.' : invite ? 'Stays pending until the user accepts the invitation.' : 'Active immediately. The user can sign in with an emailed code.'}</p>
        </div>
        <div>
          <label htmlFor="uf-lang" className={label}>Preferred language</label>
          <select id="uf-lang" value={language} onChange={(e) => setLanguage(e.target.value)} className={field}>
            <option value="">Not set</option>
            {APP_LOCALES.map((l) => <option key={l} value={l}>{languageName(l)}</option>)}
          </select>
        </div>
        {!editing && (
          <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-line p-3">
            <input type="checkbox" checked={invite} onChange={(e) => setInvite(e.target.checked)} className="mt-0.5" />
            <span>
              <span className="block text-sm font-medium text-ink">Send invitation email</span>
              <span className="block text-xs text-ink-3">A one-time link (valid 72 hours) lets the user choose a password. No password is ever generated or shown.</span>
            </span>
          </label>
        )}
      </form>
    </Drawer>
  );
}
