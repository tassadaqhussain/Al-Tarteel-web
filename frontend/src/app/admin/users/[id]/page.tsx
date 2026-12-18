import { Suspense } from 'react';
import { UserProfile } from '@/components/admin/users/UserProfile';

export default async function AdminUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="p-6 text-sm text-ink-3">Loading profile…</div>}>
      <UserProfile id={Number(id)} />
    </Suspense>
  );
}
