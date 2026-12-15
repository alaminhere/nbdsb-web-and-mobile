"use client";

import clsx from "clsx";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type MenuItem = {
  label: string;
  href: string;
};

const MobileMenu = ({
  className,
  menuItems,
}: {
  className?: string;
  menuItems?: MenuItem[];
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  return (
    <div className={clsx("flex flex-col items-end", className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-surface border-border flex size-9 cursor-pointer items-center justify-center rounded-md border"
      >
        {isOpen ? <X size={28} /> : <Menu size={25} />}
      </button>
      {isOpen && (
        <div className="bg-background absolute top-full left-0 flex w-full flex-col overflow-hidden shadow-sm">
          {menuItems?.map((item, index) => (
            <Link
              key={index}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={clsx(
                "border-border text-text hover:text-text-primary hover:bg-surface border-b px-5 py-3 text-base",
                pathname === item.href
                  ? "text-text-primary bg-surface border-l-primary border-l-2 font-semibold"
                  : "text-text",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MobileMenu;
