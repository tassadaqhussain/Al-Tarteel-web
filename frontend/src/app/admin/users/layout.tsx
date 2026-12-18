import { UsersProviders } from '@/components/admin/users/shared';

export default function UsersLayout({ children }: { children: React.ReactNode }) {
  return <UsersProviders>{children}</UsersProviders>;
}
