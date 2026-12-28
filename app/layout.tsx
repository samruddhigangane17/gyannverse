import type { Metadata } from 'next';
import { Cinzel, Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Suspense } from 'react';
import { BaselinePrompt } from '@/components/baseline/BaselinePrompt';
import { AppShell } from '@/components/layout/AppShell';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const cinzel = Cinzel({
  variable: '--font-display',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Yukti | The Universe Within You',
  description:
    'Explore five Panchabhoomi islands, reflective mini-games, and Shanti Sthal mindfulness.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${cinzel.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#111126] text-slate-100">
        <AppShell>{children}</AppShell>
        <Suspense fallback={null}><BaselinePrompt /></Suspense>
      </body>
    </html>
  );
}
