import Link from "next/link";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
  className?: string;
};

const Breadcrumb = ({ items, className = "" }: BreadcrumbProps) => {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`p12 mb-5 flex flex-wrap items-center gap-2 ${className}`}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <div
            key={`${item.label}-${index}`}
            className="flex items-center gap-2"
          >
            {isLast ? (
              <span
                aria-current="page"
                className="text-text-primary font-medium"
              >
                {item.label}
              </span>
            ) : item.href ? (
              <Link
                href={item.href}
                className="hover:text-text-primary transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span>{item.label}</span>
            )}

            {!isLast && (
              <span aria-hidden="true" className="text-text-muted">
                /
              </span>
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
