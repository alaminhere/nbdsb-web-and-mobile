import clsx from 'clsx';
import React from 'react';

interface Props extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const Card = ({ children, className, ...props }: Props) => {
  return (
    <div
      {...props}
      className={clsx(
        'flex flex-col gap-1.5 w-full bg-surface border border-border rounded-2xl p-4 md:p-5 hover:bg-surface-hover hover:border-border-hover transition-colors duration-200',
        className,
      )}
    >
      {children}
    </div>
  );
};

export default Card;
