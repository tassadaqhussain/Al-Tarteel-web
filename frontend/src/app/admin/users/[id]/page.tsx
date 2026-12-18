import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { UserProfile } from '@/components/admin/users/UserProfile';
import { findModule } from '@/lib/admin-nav';
import AdminModuleRoute from '../../[section]/[page]/page';

export default async function AdminUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // /admin/users/<slug> also hosts module pages (Guest Visitors, Login History); only digits are user ids.
  if (!/^\d+$/.test(id)) {
    if (!findModule('users', id)) notFound();
    return <AdminModuleRoute params={Promise.resolve({ section: 'users', page: id })} />;
  }
  return (
    <Suspense fallback={<div className="p-6 text-sm text-ink-3">Loading profile…</div>}>
      <UserProfile id={Number(id)} />
    </Suspense>
  );
}
