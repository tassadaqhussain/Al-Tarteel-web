import { Suspense } from 'react';
import { UsersManager } from '@/components/admin/users/UsersManager';

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-ink-3">Loading users…</div>}>
      <UsersManager />
    </Suspense>
  );
}
