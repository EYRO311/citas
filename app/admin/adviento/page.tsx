import type { Metadata } from 'next';
import AdventAdminGate from '@/modules/admin/components/AdventAdminGate';

export const metadata: Metadata = {
  title: 'Editor privado · Calendario de Adviento',
  robots: { index: false, follow: false },
};

export default function AdventAdminPage() {
  return <AdventAdminGate />;
}
