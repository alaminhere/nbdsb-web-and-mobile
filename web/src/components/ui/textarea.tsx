import { FieldError, Merge } from 'react-hook-form';
import { TextareaHTMLAttributes } from 'react';
import clsx from 'clsx';
import Label from './label';
import { CircleExclamationPoint } from 'lucide-react';

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  className?: string;
  label?: string;
  placeholder?: string;
  error?: FieldError | Merge<FieldError, (FieldError | undefined)[]>;
}

const Textarea = ({ className, label, error, ...props }: Props) => {
  return (
    <div className="w-full">
      {label && <Label label={label} />}

      <textarea
        className={clsx(
          'text-sm text-text-primary w-full min-h-25 border border-border rounded-xl px-3.5 py-3.5  placeholder:text-placeholder placeholder:text-sm placeholder:capitalize bg-background',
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

export default Textarea;
