import { ReactNode } from "react";
import clsx from "clsx";

interface MenuItemProps {
  className?: string;
  icon: ReactNode;
  label: string;
  danger?: boolean;
  active?: boolean;
  onClick?: () => void;
}

const MenuItem = ({
  className,
  icon,
  label,
  danger,
  active,
  onClick,
}: MenuItemProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={clsx(
        "group relative flex w-full cursor-pointer items-center gap-2.5 px-3 py-3 text-left text-sm font-normal",
        "hover:bg-surface-hover transition-colors duration-150 hover:border-l",
        active
          ? "bg-surface-hover text-text-primary border-primary border-l"
          : danger
            ? "text-danger hover:bg-danger-bg"
            : "text-text-muted hover:bg-surface hover:text-primary",
        className,
      )}
    >
      <span
        className={clsx(
          "shrink-0 transition-colors duration-150",
          active
            ? "text-primary"
            : danger
              ? "text-danger"
              : "group-hover:text-primary",
        )}
      >
        {icon}
      </span>

      <span>{label}</span>
    </button>
  );
};

export default MenuItem;
