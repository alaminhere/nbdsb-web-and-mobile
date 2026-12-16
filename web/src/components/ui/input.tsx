import clsx from "clsx";
import Label from "./label";
import { InputHTMLAttributes } from "react";
import { FieldError, Merge } from "react-hook-form";
import { CircleExclamationPoint } from "lucide-react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  className?: string;
  label?: string;
  placeholder?: string;
  error?: FieldError | Merge<FieldError, (FieldError | undefined)[]>;
}

const Input = ({ className, label, error, ...props }: Props) => {
  return (
    <div className="w-full">
      {label && <Label label={label} />}

      <input
        className={clsx(
          "text-text-primary border-border placeholder:text-placeholder bg-secondary-bg w-full rounded-xl border px-3.5 py-3.5 text-sm placeholder:text-sm",
          "outline-text-primary/50 ring-text-muted/30 focus:ring-4 focus:outline-1 disabled:cursor-not-allowed disabled:opacity-60",
          error &&
            "border-error ring-border-error focus:ring-1 focus:outline-1",
          className,
        )}
        {...props}
      />
      {error && (
        <span className="p12 text-error mt-1.5 flex items-center justify-start gap-1">
          <CircleExclamationPoint size={11} className="text-error" />
          {error?.message}
        </span>
      )}
    </div>
  );
};

export default Input;
