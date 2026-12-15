import clsx from 'clsx';

interface SectionLabelProps {
  children: React.ReactNode;
  className?: string;
}

const SectionLabel = ({ children, className }: SectionLabelProps) => {
  return (
    <p
      className={clsx(
        'mb-2 text-sm font-semibold tracking-wider text-error uppercase',
        className,
      )}
    >
      {children}
    </p>
  );
};

export default SectionLabel;
