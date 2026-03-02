import type { Metadata } from 'next';
import './globals.css';
import { Navigation } from '@/components/Navigation';

export const metadata: Metadata = {
  title: 'Notification Prioritization Engine',
  description: 'Production-grade notification classifier',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="flex h-screen overflow-hidden bg-zinc-950 text-zinc-200 selection:bg-indigo-500/30">
        <div className="flex w-full h-full relative">
          <Navigation />
          <main className="flex-1 overflow-y-auto relative z-0">
            <div className="mx-auto w-full h-full">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
