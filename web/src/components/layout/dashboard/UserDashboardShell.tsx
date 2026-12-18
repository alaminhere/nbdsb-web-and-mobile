"use client";

import DashboardMenu from "./DashboardMenu";
import { ReactNode, useState } from "react";
import DashboardSidebar from "./DashboardSidebar";
import Logo from "../../shared/Logo";
import DashboardHeader from "./DashboardHeader";
import DashboardBreadcrumb from "./DashboardBreadcrumb";
import { Menu, X } from "lucide-react"; 
import UserInfo from "./UserInfo";

const UserDashboardShell = ({ children }: { children: ReactNode }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Dashboard Sidebar */}
      <DashboardSidebar
        isOpen={isMenuOpen}
        onToggle={() => setIsMenuOpen((prev) => !prev)}
      >
        <div className="border-border bg-surface flex h-full w-2/3 flex-col border-r md:w-full">
          <div className="border-b-border space-y-0 border-b p-3 pt-3.5 pb-4">
            <UserInfo />
          </div>
          <DashboardMenu />
        </div>
      </DashboardSidebar>
      <div className="flex flex-1 scrollbar-none flex-col overflow-y-scroll">
        {/* Dashboard Header */}
        <DashboardHeader>
          <div className="flex items-center">
            <DashboardBreadcrumb title="Dashboard" className="hidden md:flex" />
          </div>
          <div className="flex w-full items-center justify-between gap-2 md:w-fit md:justify-center md:gap-4">
            <Logo />
            <button
              className="bg-surface border-border flex size-9 cursor-pointer items-center justify-center rounded-md border p-1.5 md:hidden"
              onClick={() => setIsMenuOpen((prev) => !prev)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </DashboardHeader>
        <main> {children}</main>
      </div>
    </div>
  );
};

export default UserDashboardShell;
