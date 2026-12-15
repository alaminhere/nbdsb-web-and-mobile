import clsx from 'clsx';

interface ProgressBarProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
}

const ProgressBar = ({
  value,
  max = 100,
  className,
  barClassName,
}: ProgressBarProps) => {
  const percentage =
    max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={clsx(
        'h-1.5 w-full overflow-hidden rounded-full bg-border',
        className,
      )}
    >
      <div
        className={clsx(
          'h-full rounded-full bg-primary transition-[width] duration-500 ease-out',
          barClassName,
        )}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

export default ProgressBar;
