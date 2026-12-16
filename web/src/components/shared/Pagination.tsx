"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Props = {
  totalPages: number;
  queryName?: string;
  currentPage: number;
  totalItems: number;
};

const VISIBLE = 5;

const Dots = () => (
  <li
    aria-hidden="true"
    className="text-text-muted flex size-9 items-center justify-center"
  >
    ...
  </li>
);

const Pagination = ({
  totalPages,
  queryName = "page",
  currentPage = 1,
  totalItems = 1,
}: Props) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = (name: string, value: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(name, String(value));
    return params.toString();
  };

  const goTo = (page: number) => {
    router.push(`${pathname}?${query(queryName, page)}`, { scroll: false });
  };

  const current = Number(currentPage);
  const start = Math.max(1, Math.min(current - 2, totalPages - VISIBLE + 1));
  const end = Math.min(totalPages, start + VISIBLE - 1);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const baseClass =
    "border-border bg-surface text-text-primary hover:border-border-hover hover:bg-surface-hover flex size-9 cursor-pointer items-center justify-center rounded-[10px] border text-sm transition-colors duration-200";

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex flex-col items-center justify-between gap-4 px-5 sm:flex-row"
    >
      {/* info */}
      <p className="p14">
        Page <span className="text-text-primary font-medium">{current}</span> of{" "}
        {totalPages} · {totalItems.toLocaleString()}{" "}
        {totalItems === 1 ? "result" : "results"}
      </p>

      {/* controls */}
      <ul className="flex items-center gap-1.5">
        <li>
          <button
            type="button"
            aria-label="Previous page"
            disabled={current <= 1}
            onClick={() => goTo(current - 1)}
            className={`${baseClass} disabled:hover:border-border disabled:hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40`}
          >
            <ChevronLeft size={16} />
          </button>
        </li>

        {start > 1 && <Dots />}

        {pages.map((page) => (
          <li key={page}>
            <button
              type="button"
              aria-label={`Page ${page}`}
              aria-current={current === page ? "page" : undefined}
              onClick={() => goTo(page)}
              className={`${baseClass} ${
                current === page
                  ? "bg-primary! border-primary! text-btn-primary-text! font-medium"
                  : ""
              }`}
            >
              {page}
            </button>
          </li>
        ))}

        {end < totalPages && <Dots />}

        <li>
          <button
            type="button"
            aria-label="Next page"
            disabled={current >= totalPages}
            onClick={() => goTo(current + 1)}
            className={`${baseClass} disabled:hover:border-border disabled:hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40`}
          >
            <ChevronRight size={16} />
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Pagination;
