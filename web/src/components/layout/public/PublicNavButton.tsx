"use client";

import Button from "@/components/ui/button";
import { Bell, User } from "lucide-react";
import Link from "next/link";

const NavButton = () => {
  const isLogging = true;
  const count = 5;

  return (
    <div className="flex items-center gap-2">
      {isLogging ? (
        <>
          <Link
            href="/notifications"
            className="bg-surface border-border relative mr-1 flex items-center justify-center rounded-full border p-2"
          >
            <span className="bg-primary text-text-primary absolute -top-0.5 -right-1.5 flex size-3.5 items-center justify-center rounded-full p-0.5 text-[10px]">
              {count}
            </span>
            <Bell size={18} />
          </Link>
          <Link href={"/dashboard"}>
            <Button size="sm" variant="secondary" className="hidden md:flex">
              Dashboard
            </Button>
          </Link>
          <Link
            href="/dashboard"
            className="bg-surface border-border mr-1 rounded-full border p-2 md:hidden"
          >
            <User size={18} />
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
