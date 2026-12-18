import StoreDashboardShell from "@/components/layout/dashboard/UserDashboardShell";
import { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return <StoreDashboardShell>{children}</StoreDashboardShell>;
}
