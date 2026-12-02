'use client';

// Core
import dynamic from 'next/dynamic';

// Screens
const VendorsScreen = dynamic(
  () => import('@/lib/ui/screens/super-admin/general/vendors'),
  { ssr: false }
);

export default function VendorsPage() {
  return <VendorsScreen />;
}