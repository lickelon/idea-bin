'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

type BackLinkProps = {
  href?: string;
  children?: ReactNode;
};

export default function BackLink({
  href = '/',
  children = '목록으로',
}: BackLinkProps) {
  return (
    <Link className="detail-back-link" href={href}>
      <ArrowLeft aria-hidden="true" size={16} />
      {children}
    </Link>
  );
}
