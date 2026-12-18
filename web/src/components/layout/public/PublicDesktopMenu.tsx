'use client';
import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type MenuItem = {
  label: string;
  href: string;
};

const PublicDesktopMenu = ({
  className,
  MenuItem,
}: {
  className?: string;
  MenuItem: MenuItem[];
}) => {
  const pathname = usePathname();
  return (
    <nav className={clsx('flex items-center gap-5', className)}>
      {MenuItem.map(item => (
        <Link
          key={item.href}
          href={item.href}
          className={clsx(
            'text-sm hover:text-text-primary',
            pathname === item.href
              ? 'text-text-primary font-semibold'
              : 'text-text',
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
};

export default PublicDesktopMenu;
