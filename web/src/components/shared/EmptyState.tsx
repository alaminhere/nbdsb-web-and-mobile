import Link from "next/link";

type EmptyStateProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
};

const EmptyState = ({
  title,
  description,
  actionLabel,
  actionHref,
  className = "",
}: EmptyStateProps) => {
  return (
    <section
      className={`app-container mt-15 py-12 text-start ${className}`}
      aria-live="polite"
    >
      <h2 className="text-text-primary">{title}</h2>
      {description && <p className="text-text-secondary mt-1">{description}</p>}

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="text-primary mt-4 inline-block text-sm font-medium transition-opacity hover:opacity-80"
        >
          {actionLabel}
        </Link>
      )}
    </section>
  );
};

export default EmptyState;
