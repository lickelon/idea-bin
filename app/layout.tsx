import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import SiteFooter from '@/src/components/site-footer';
import {
  getDefaultCopy,
  getDefaultDescription,
  getSiteUrl,
} from '@/src/lib/web/site-metadata';
import './globals.css';

const copy = getDefaultCopy();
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
    title: copy,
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
        alt: copy,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: copy,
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
      <body>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
