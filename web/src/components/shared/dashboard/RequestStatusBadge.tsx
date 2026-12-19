import { Request_Status_Style } from "@/types/index.types";
import clsx from "clsx";

const RequestStatusBadge = ({
  className,
  label,
  variant = "normal",
}: {
  className?: string;
  label?: string;
  variant?: keyof typeof Request_Status_Style;
}) => {
  const selectedVariant = Request_Status_Style[variant];

  return (
    <label
      className={clsx(
        "w-fit rounded-full px-3 py-1 text-xs font-medium capitalize",
        className,
        selectedVariant,
      )}
    >
      {label}
    </label>
  );
};

export default RequestStatusBadge;
