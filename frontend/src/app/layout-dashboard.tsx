import { NavShell } from '@/components/shared/NavShell';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <NavShell>{children}</NavShell>;
}
