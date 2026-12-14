import clsx from 'clsx';
import Label from './label';
import { InputHTMLAttributes } from 'react';
import { FieldError, Merge } from 'react-hook-form';
import { CircleExclamationPoint } from 'lucide-react';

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
          'text-sm text-text-primary w-full border border-border rounded-xl px-3.5 py-3.5  placeholder:text-placeholder placeholder:text-sm placeholder:capitalize bg-secondary-bg',
          'focus:outline-1 outline-text-primary/50 focus:ring-4 ring-text-muted/30 disabled:opacity-60 disabled:cursor-not-allowed',
          error &&
            'border-error ring-border-error focus:ring-1 focus:outline-1',
          className,
        )}
        {...props}
      />
      {error && (
        <span className="p12 mt-1.5 text-error flex items-center justify-start gap-1">
          <CircleExclamationPoint size={11} className=" text-error" />
          {error?.message}
        </span>
      )}
    </div>
  );
};

export default Input;
