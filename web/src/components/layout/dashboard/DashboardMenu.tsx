"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

import handleAlert from "@/helpers/handleAlert";
import {
  Bell,
  Clock,
  Droplet,
  Droplets,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Settings,
  UserRound,
  Users,
} from "lucide-react";
import Button from "../../ui/button";
import { useSignOutMutation } from "@/redux/feature/authApi";
import getApiErrorMessage from "@/helpers/getApiErrorMessage";
import MenuItem from "./MenuItem";
import useCurrentUserContext from "@/hooks/useCurrentStoreContext";
import { PermissionAction, PermissionModule } from "@/types/permission.types";
import {
  clearLocalSession,
  finishManualLogout,
  startManualLogout,
} from "@/socket/session";
import { useDispatch } from "react-redux";

const USER_MENU = [
  {
    name: "Personal",
    items: [
      {
        name: "Overview",
        icon: LayoutDashboard,
        href: "/dashboard",
      },
      {
        name: "Profile",
        icon: UserRound,
        href: "/profile",
      },
      {
        name: "Blood Requests",
        icon: Droplets,
        href: "/requests",
      },
      {
        name: "Donations",
        icon: HeartHandshake,
        href: "/donations",
      },
      {
        name: "Inbox",
        icon: MessageSquare,
        href: "/inbox",
      },
      {
        name: "Notifications",
        icon: Bell,
        href: "/notifications",
      },
      {
        name: "Account Settings",
        icon: Settings,
        href: "/settings",
      },
    ],
  },
];

const MANAGEMENT_MENU = [
  {
    name: "Management",
    items: [
      {
        name: "Admin Overview",
        icon: LayoutDashboard,
        href: "/admin",
        permission: "overview",
        action: "view",
      },
      {
        name: "Pending Tasks",
        icon: Clock,
        href: "/admin/pending",
        permission: "users",
        action: "view",
      },
      {
        name: "Manage Users",
        icon: Users,
        href: "/admin/users",
        permission: "users",
        action: "view",
      },
      {
        name: "Manage Requests",
        icon: Droplet,
        href: "/admin/requests",
        permission: "bloodRequests",
        action: "view",
      },
      {
        name: "Manage Donations",
        icon: HeartHandshake,
        href: "/admin/donations",
        permission: "donations",
        action: "view",
      },
      {
        name: "Manage Campaigns",
        icon: Megaphone,
        href: "/admin/campaigns",
        permission: "campaigns",
        action: "view",
      },
    ],
  },
  {
    name: "SYSTEM",
    items: [
      {
        name: "System Settings",
        icon: Settings,
        href: "/admin/settings",
        permission: "settings",
        action: "view",
      },
    ],
  },
];

const Dashboard = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const { can } = useCurrentUserContext();
  const [signOut, { isLoading }] = useSignOutMutation();

  const onSignOut = async () => {
    startManualLogout();

    try {
      const res = await signOut().unwrap();
      if (res.success) {
        clearLocalSession(dispatch);
        handleAlert(res.success, res.message);
        router.push("/signin");
      }
    } catch (err) {
      handleAlert(false, getApiErrorMessage(err));
    } finally {
      finishManualLogout();
    }
  };

  return (
    <>
      <div className="scrollbar-thumb-border min-h-0 flex-1 scrollbar-thin overflow-y-auto px-5 pb-5">
        {USER_MENU.map((menu, index) => {
          return (
            <div key={index}>
              <p className="text-text-muted my-2 text-xs font-medium uppercase">
                {menu.name}
              </p>
              {menu.items.map((item, index) => {
                const Icon = item.icon;
                return (
                  <Link href={item.href} key={index}>
                    <MenuItem
                      active={pathname === item.href}
                      icon={<Icon size={14} />}
                      label={item.name}
                      className="rounded-md"
                    />
                  </Link>
                );
              })}
            </div>
          );
        })}
        {MANAGEMENT_MENU.map((menu, index) => {
          const visibleItems = menu.items.filter((item) =>
            can(
              item.permission as PermissionModule,
              item.action as PermissionAction,
            ),
          );
          if (!visibleItems.length) return null;
          return (
            <div key={index}>
              <p className="text-text-muted my-2 text-xs font-medium uppercase">
                {menu.name}
              </p>
              {visibleItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <Link href={item.href} key={index}>
                    <MenuItem
                      active={pathname === item.href}
                      icon={<Icon size={14} />}
                      label={item.name}
                      className="rounded-md"
                    />
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>

      <Button
        disabled={isLoading}
        loading={isLoading}
        type="button"
        className="text-danger mt-2.5 w-full justify-start rounded-none border-t! border-r-0 border-b-0 border-l-0 px-3! py-4!"
        variant="secondary"
        onClick={onSignOut}
      >
        <LogOut size={15} />
        LogOut
      </Button>
    </>
  );
};

export default Dashboard;
