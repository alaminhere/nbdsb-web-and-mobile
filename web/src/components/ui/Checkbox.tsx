import clsx from 'clsx';
import { Check, CircleExclamationPoint } from 'lucide-react';
import { FieldError, Merge } from 'react-hook-form';
import { InputHTMLAttributes } from 'react';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  className?: string;
  label?: string;
  error?: FieldError | Merge<FieldError, (FieldError | undefined)[]>;
}

const Checkbox = ({ className, label, error, id, ...props }: Props) => {
  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className={clsx(
          'flex items-center gap-2.5 cursor-pointer w-fit',
          props.disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <div className="relative flex items-center justify-center ">
          <input
            id={id}
            type="checkbox"
            className={clsx(
              'peer appearance-none w-5 h-5 shrink-0 rounded-md border border-border bg-surface',
              'checked:bg-primary checked:border-primary',
              'focus:outline-1 outline-primary focus:ring-4 ring-primary/20',
              'disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer',
              error &&
                'border-error ring-border-error focus:ring-0! focus:outline-0!',
              className,
            )}
            {...props}
          />
          <Check
            size={14}
            strokeWidth={3}
            className="pointer-events-none absolute text-secondary opacity-0 peer-checked:opacity-100"
          />
        </div>

        {label && (
          <span className=" text-sm font-normal font-body text-text-muted select-none">
            {label}
          </span>
        )}
      </label>

      {error && (
        <span className="p12 mt-1.5 text-error flex items-center justify-start gap-1">
          <CircleExclamationPoint size={11} className=" text-error" />
          {error?.message}
        </span>
      )}
    </div>
  );
};

export default Checkbox;
