'use client';

import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import * as Menu from '@radix-ui/react-dropdown-menu';
import { Activity, Ban, Eye, KeyRound, LogOut, MailCheck, MoreHorizontal, Pencil, PauseCircle, PlayCircle, ShieldCheck, Trash2, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usersApi, can, type AdminUserRow } from '@/lib/admin-users-api';
import { canManage, errorText, ReasonDialog, useAccess, useToast, type ReasonRequest } from './shared';

type Item =
  | { key: string; label: string; icon: LucideIcon; href: string; danger?: boolean }
  | { key: string; label: string; icon: LucideIcon; onSelect: () => void; danger?: boolean };

/** One place defines every per-user action so the table menu and the profile page can never drift apart. */
export function useUserActions({ onChanged, onEdit }: { onChanged: () => void; onEdit: (u: AdminUserRow, focus?: 'role') => void }) {
  const { access } = useAccess();
  const toast = useToast();
  const [request, setRequest] = useState<ReasonRequest | null>(null);

  const done = (msg: string) => { toast.push('success', msg); onChanged(); };
  const fail = (e: unknown) => toast.push('error', errorText(e));
  const who = (u: AdminUserRow) => u.name || u.email || `user #${u.id}`;

  const items = (u: AdminUserRow, opts: { skipView?: boolean } = {}): Item[] => {
    if (!access) return [];
    const self = u.id === access.userId;
    const manageable = self || canManage(access.role, u.effectiveRole);
    const list: Item[] = [];
    if (!opts.skipView) list.push({ key: 'view', label: 'View profile', icon: Eye, href: `/admin/users/${u.id}` });
    if (can(access, 'users.view_activity')) list.push({ key: 'activity', label: 'View activity', icon: Activity, href: `/admin/users/${u.id}?tab=activity` });
    if (can(access, 'users.edit') && manageable) list.push({ key: 'edit', label: 'Edit user', icon: Pencil, onSelect: () => onEdit(u) });
    if (can(access, 'users.manage_roles') && manageable && !self) list.push({ key: 'roles', label: 'Manage roles', icon: ShieldCheck, onSelect: () => onEdit(u, 'role') });
    if (can(access, 'users.send_email') && manageable && u.email) {
      list.push({
        key: 'reset', label: 'Send password reset link', icon: KeyRound,
        onSelect: () => setRequest({
          title: 'Send password reset link', confirmLabel: 'Send link',
          description: <>An email with a one-time link (valid for 1 hour) will be sent to <strong>{u.email}</strong>. Existing sessions stay active until the password changes.</>,
          run: async () => { await usersApi.passwordReset(u.id); done('Password reset link sent'); },
        }),
      });
      if (!u.emailVerified) list.push({
        key: 'verify', label: 'Resend verification email', icon: MailCheck,
        onSelect: () => setRequest({
          title: 'Resend verification email', confirmLabel: 'Send email',
          description: <>A verification email will be sent to <strong>{u.email}</strong>.</>,
          run: async () => { await usersApi.resendVerification(u.id); done('Verification email sent'); },
        }),
      });
    }
    if (can(access, 'users.revoke_sessions') && manageable) list.push({
      key: 'revoke', label: 'Revoke sessions', icon: LogOut,
      onSelect: () => setRequest({
        title: 'Revoke all sessions', confirmLabel: 'Revoke sessions', reasonMin: 5,
        description: <>{self ? 'You' : who(u)} will be signed out on every device and will need to sign in again.</>,
        run: async (reason) => { const r = await usersApi.revokeSessions(u.id, reason); done(`${r.revoked} session${r.revoked === 1 ? '' : 's'} revoked`); },
      }),
    });
    if (can(access, 'users.suspend') && manageable && !self) {
      if (u.status === 'SUSPENDED' || u.status === 'BLOCKED') list.push({
        key: 'reactivate', label: 'Reactivate account', icon: PlayCircle,
        onSelect: () => setRequest({
          title: 'Reactivate account', confirmLabel: 'Reactivate',
          description: <>{who(u)} will be able to sign in again.</>,
          run: async () => { await usersApi.reactivate(u.id); done('Account reactivated'); },
        }),
      });
      else {
        list.push({
          key: 'suspend', label: 'Suspend account', icon: PauseCircle,
          onSelect: () => setRequest({
            title: 'Suspend account', confirmLabel: 'Suspend', reasonMin: 5,
            description: <>{who(u)} will be signed out immediately and cannot sign in until reactivated. Their data is kept.</>,
            run: async (reason) => { await usersApi.suspend(u.id, { status: 'SUSPENDED', reason }); done('Account suspended'); },
          }),
        });
        list.push({
          key: 'block', label: 'Block account', icon: Ban, danger: true,
          onSelect: () => setRequest({
            title: 'Block account', confirmLabel: 'Block account', destructive: true, reasonMin: 5,
            description: <>Blocking is for abuse or policy violations. {who(u)} is signed out immediately and no email can reach them from the admin tools.</>,
            run: async (reason) => { await usersApi.suspend(u.id, { status: 'BLOCKED', reason }); done('Account blocked'); },
          }),
        });
      }
    }
    if (can(access, 'users.delete') && manageable && !self) list.push({
      key: 'delete', label: 'Soft delete user', icon: Trash2, danger: true,
      onSelect: () => setRequest({
        title: 'Soft delete user', confirmLabel: 'Delete user', destructive: true, reasonMin: 5,
        description: <>This signs {who(u)} out, scrubs their name, email and bookmarks, and removes the account from every list. Aggregate analytics remain. <strong>This cannot be undone.</strong></>,
        run: async (reason) => { await usersApi.remove(u.id, reason); done('User deleted'); },
      }),
    });
    return list;
  };

  const dialog = <ReasonDialog request={request} onClose={() => setRequest(null)} />;
  return { items, dialog, openRequest: setRequest, fail, done };
}

export function ActionsMenu({ user, items, label }: { user: AdminUserRow; items: Item[]; label?: ReactNode }) {
  const grouped = useMemo(() => {
    const danger = items.filter((i) => i.danger);
    return { normal: items.filter((i) => !i.danger), danger };
  }, [items]);
  const row = (i: Item) => {
    const Icon = i.icon;
    const cls = cn('flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm outline-none data-[highlighted]:bg-surface-3', i.danger ? 'text-danger' : 'text-ink-2');
    return 'href' in i ? (
      <Menu.Item key={i.key} asChild><Link href={i.href} className={cls}><Icon className="h-4 w-4" aria-hidden />{i.label}</Link></Menu.Item>
    ) : (
      <Menu.Item key={i.key} onSelect={i.onSelect} className={cls}><Icon className="h-4 w-4" aria-hidden />{i.label}</Menu.Item>
    );
  };
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={`Actions for ${user.name || user.email || `user ${user.id}`}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-3 hover:bg-surface-3 data-[state=open]:bg-surface-3">
        {label ?? <MoreHorizontal className="h-4 w-4" aria-hidden />}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={4} className="admin-root z-[70] min-w-56 rounded-xl border border-line bg-surface p-1 text-ink shadow-lg">
          {grouped.normal.map(row)}
          {grouped.danger.length > 0 && <Menu.Separator className="my-1 h-px bg-line" />}
          {grouped.danger.map(row)}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
