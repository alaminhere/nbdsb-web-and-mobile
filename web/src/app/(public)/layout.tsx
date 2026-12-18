import { ReactNode } from 'react';
import PublicFooter from '@/components/layout/public/PublicFooter';
import PublicHeader from '@/components/layout/public/PublicHeader';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <PublicHeader />
      <main>{children}</main>
      <PublicFooter />
    </>
  );
}
