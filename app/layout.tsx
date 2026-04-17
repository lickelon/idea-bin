import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getDefaultDescription, getSiteUrl } from '@/src/lib/web/site-metadata';
import './globals.css';

const description = getDefaultDescription();

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: 'Idea Bin',
    template: '%s | Idea Bin',
  },
  description,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Idea Bin',
    description,
    siteName: 'Idea Bin',
    locale: 'ko_KR',
    type: 'website',
    url: '/',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Idea Bin',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Idea Bin',
    description,
    images: ['/opengraph-image'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
