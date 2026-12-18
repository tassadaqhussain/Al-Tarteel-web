'use client';

import Link from 'next/link';
import { Check, Minus } from 'lucide-react';
import { ErrorState, SkeletonRows, useSection } from '@/components/admin/ui';
import { usersApi, ROLE_LABEL } from '@/lib/admin-users-api';
import { useAccess } from './shared';

const PERMISSION_LABEL: Record<string, [string, string]> = {
  'users.view': ['View users', 'See the user list, profiles and summary statistics'],
  'users.view_activity': ['View activity', 'Reading, hifz and feedback data — personal and religious activity'],
  'users.view_security': ['View security', 'Sessions, devices and authentication methods'],
  'users.view_audit': ['View audit trail', 'Administrative actions taken on accounts'],
  'users.create': ['Add users', 'Create accounts and send invitations'],
  'users.edit': ['Edit users', 'Change name, email and preferred language'],
  'users.export': ['Export users', 'Download CSV exports'],
  'users.send_email': ['Send email', 'Password reset, verification and bulk email'],
  'users.revoke_sessions': ['Revoke sessions', 'Sign a user out everywhere'],
  'users.suspend': ['Suspend / reactivate', 'Suspend, block and reactivate accounts'],
  'users.delete': ['Delete users', 'Soft-delete accounts and scrub personal data'],
  'users.manage_roles': ['Manage roles', 'Assign roles below your own'],
};

export function RolesPermissions() {
  const { access } = useAccess();
  const { data, error, loading, reload } = useSection(() => usersApi.roles(), []);
  return (
    <div className="mx-auto max-w-[1100px] space-y-5">
      <header>
        <nav aria-label="Breadcrumb" className="text-xs text-ink-3"><Link href="/admin" className="hover:text-ink">Admin</Link> / <Link href="/admin/users" className="hover:text-ink">Users</Link> / <span className="text-ink-2">Roles &amp; Permissions</span></nav>
        <h1 className="mt-1 text-2xl font-semibold text-ink">Roles &amp; Permissions</h1>
        <p className="mt-1 text-sm text-ink-3">What each role can do. Permissions are enforced by the API on every request, not just hidden in this interface.</p>
      </header>

      <div className="rounded-xl border border-line bg-surface p-4 text-sm text-ink-2">
        <p className="font-medium text-ink">Safeguards</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-3">
          <li>You can only manage accounts, and grant roles, strictly below your own. Only a Super Admin can grant Super Admin.</li>
          <li>You cannot change your own role or suspend, block or delete your own account.</li>
          <li>The last active Super Admin cannot be demoted, suspended, blocked or deleted.</li>
          <li>Changing a role revokes that user’s sessions so it applies immediately, and every change is written to the audit trail.</li>
        </ul>
        {access && <p className="mt-3">You are signed in as <strong className="text-ink">{access.roleLabel}</strong>.</p>}
      </div>

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        {loading && !data ? <div className="p-4"><SkeletonRows rows={8} /></div> : error && !data ? <ErrorState error={error} onRetry={reload} /> : data && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Permissions by role</caption>
              <thead className="bg-surface-2 text-xs text-ink-3">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Permission</th>
                  {data.roles.map((r) => (
                    <th key={r.role} scope="col" className="px-3 py-3 text-center font-medium">
                      <span className="block text-ink">{ROLE_LABEL[r.role]}</span>
                      <Link href={`/admin/users?role=${r.role}`} className="font-normal text-brand hover:underline">{r.members} {r.members === 1 ? 'member' : 'members'}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.permissions.map((p) => {
                  const [label, desc] = PERMISSION_LABEL[p] ?? [p, ''];
                  return (
                    <tr key={p} className="border-t border-line-subtle">
                      <th scope="row" className="px-4 py-3 text-left font-normal"><span className="block font-medium text-ink">{label}</span><span className="block text-xs text-ink-3">{desc}</span></th>
                      {data.roles.map((r) => {
                        const has = r.permissions.includes(p);
                        return <td key={r.role} className="px-3 text-center">{has ? <Check className="mx-auto h-4 w-4 text-success" aria-label="Allowed" /> : <Minus className="mx-auto h-4 w-4 text-ink-faint" aria-label="Not allowed" />}</td>;
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {data && <p className="text-xs text-ink-3">{data.note} The matrix is defined in code (<code>permissions.ts</code>) so every change is reviewed and versioned. Roles are assigned per user from the user list or profile.</p>}
    </div>
  );
}
