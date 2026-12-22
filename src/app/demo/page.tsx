import type { Metadata } from 'next';
import DemoEntry from '@/views/Demo/DemoEntry';

export const metadata: Metadata = {
  title: 'Try the demo · CEODesk',
  // Shared by link only: keep it out of search results.
  robots: { index: false, follow: false },
};

export default function DemoPage() {
  return <DemoEntry />;
}
