"use client";

import clsx from "clsx";
import { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader } from "lucide-react";

const variantClass: VariantClass = {
  primary:
    "bg-btn-primary-bg text-btn-primary-text border border-primary hover:bg-primary-hover",
  secondary:
    "bg-btn-secondary-bg text-btn-secondary-text border border-border hover:bg-surface-hover hover:border-border-hover",
};
const SizeClass: SizeClass = {
  md: "px-5 py-2.5 rounded-[8px]",
  sm: "px-3 py-1.5 rounded-[8px]",
};

interface VariantClass {
  primary: string;
  secondary: string;
}
interface SizeClass {
  md: string;
  sm: string;
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  className?: string;
  size?: keyof typeof SizeClass;
  variant?: keyof typeof variantClass;
  disabled?: boolean;
  loading?: boolean;
}

const Button = ({
  children,
  className,
  type = "button",
  size = "md",
  variant = "primary",
  disabled = false,
  loading = false,
  ...props
}: Props) => {
  const selectedVariant = variantClass[variant];
  const selectedSize = SizeClass[size];

  return (
    <>
      <button
        className={clsx(
          "font-heading flex h-fit shrink-0 items-center justify-center gap-2 text-[15px] font-normal tracking-wide capitalize",
          "transition-all duration-300 active:scale-90 disabled:cursor-not-allowed",
          selectedVariant,
          className,
          selectedSize,
          loading ? "cursor-not-allowed" : "cursor-pointer",
        )}
        disabled={disabled || loading}
        {...props}
        type={type}
      >
        {loading && (
          <Loader
            size={18}
            className={clsx(
              "animate-spin",
              variant === "primary"
                ? "text-btn-primary-text!"
                : variant === "secondary"
                  ? "text-btn-secondary-text!"
                  : "text-btn-primary!",
            )}
          />
        )}

        {loading ? "loading..." : children}
      </button>
    </>
  );
};
export default Button;
