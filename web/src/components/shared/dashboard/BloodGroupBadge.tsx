import clsx from "clsx";
import { BLOOD_GROUP_LABEL, BloodGroup } from "@/types/index.types";

type BadgeSize = "sm" | "md" | "lg";

const SIZE_STYLE: Record<BadgeSize, string> = {
  sm: "size-9 border text-xs",
  md: "size-11 border-2 text-sm",
  lg: "size-14 border-2 text-lg",
};

interface BloodGroupBadgeProps {
  bloodGroup: string;
  size?: BadgeSize;
  className?: string;
}

const BloodGroupBadge = ({
  bloodGroup,
  size = "md",
  className,
}: BloodGroupBadgeProps) => {
  const label = BLOOD_GROUP_LABEL[bloodGroup as BloodGroup] ?? bloodGroup;

  return (
    <span
      className={clsx(
        "border-primary text-primary flex shrink-0 items-center justify-center rounded-full font-bold",
        SIZE_STYLE[size],
        className,
      )}
    >
      {label}
    </span>
  );
};

export default BloodGroupBadge;
