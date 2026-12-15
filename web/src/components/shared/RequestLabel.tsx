import clsx from "clsx";

const variantClass: VariantClass = {
  completed: "text-success bg-success-bg",
  normal: "text-text-primary bg-text-primary/10",
  urgent: "text-warning bg-warning-bg",
  critical: "text-danger bg-danger-bg",
};

interface VariantClass {
  completed: string;
  normal: string;
  urgent: string;
  critical: string;
}
const RequestLabel = ({
  className,
  label,
  variant = "normal",
}: {
  className?: string;
  label?: string;
  variant?: keyof typeof variantClass;
}) => {
  const selectedVariant = variantClass[variant];

  return (
    <label
      className={clsx(
        "rounded-full px-3 py-1 text-xs font-medium capitalize",
        className,
        selectedVariant,
      )}
    >
      {label}
    </label>
  );
};

export default RequestLabel;
