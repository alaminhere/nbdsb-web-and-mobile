import clsx from "clsx";
import { ReactNode } from "react";

const DashboardSidebar = ({
  isOpen,
  onToggle,
  children,
}: {
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}) => {
  return (
    <>
      <aside
        onClick={onToggle}
        className={clsx(
          "bg-surface/10 fixed top-0 left-0 flex-col backdrop-blur-sm md:static md:flex",
          "z-50 h-full min-h-full w-full max-w-full transition-all duration-200 md:max-w-60",
          isOpen ? "" : "-translate-x-full transform md:translate-x-0",
        )}
      >
        {children}
      </aside>
    </>
  );
};

export default DashboardSidebar;
