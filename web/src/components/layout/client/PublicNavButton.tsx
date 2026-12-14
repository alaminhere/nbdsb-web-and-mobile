'use client';

import Button from '@/components/ui/button';
import { Bell, User } from 'lucide-react';
import Link from 'next/link';

const NavButton = () => {
  const isLogging = true;
  const count = 5;

  return (
    <div className="flex items-center gap-2">
      {isLogging ? (
        <>
          <Link
            href="/notifications"
            className="flex justify-center items-center bg-surface p-2 rounded-full relative mr-2"
          >
            <span className="w-4 h-4 bg-primary flex justify-center items-center text-[10px] text-text-primary rounded-full p-0.5 absolute -top-0.5 -right-1.5">
              {count}
            </span>
            <Bell size={16} />
          </Link>
          <Link href={'/dashboard'}>
            <Button size="sm" variant="secondary" className="hidden md:flex">
              Dashboard
            </Button>
          </Link>
          <Link
            href="/dashboard"
            className="md:hidden mr-2 bg-surface p-2 rounded-full"
          >
            <User size={16} />
          </Link>
        </>
      ) : (
        <>
          <Link href="/signin" className="">
            <Button variant="secondary" size="sm">
              Sign In
            </Button>
          </Link>
          <Link href="/signup" className="hidden md:flex">
            <Button size="sm"> Register</Button>
          </Link>
        </>
      )}
    </div>
  );
};

export default NavButton;
