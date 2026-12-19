import clsx from "clsx";
import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface PopupModalProps {
  className?: string;
  onClose: () => void;
  children?: ReactNode;
  label?: string | ReactNode;
}

const PopupModal = ({
  className,
  onClose,
  children,
  label,
}: PopupModalProps) => {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShown(true), 10);
    return () => clearTimeout(t);
  }, []);

  const handleClose = () => {
    setShown(false);
    setTimeout(onClose, 200);
  };

  return createPortal(
    <div
      className={clsx(
        "bg-background/70 fixed inset-0 z-1000 flex items-stretch justify-center backdrop-blur-sm transition-opacity duration-300 md:items-center md:p-5",
        shown ? "opacity-100" : "opacity-0",
      )}
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={clsx(
          "bg-surface border-border mx-auto flex h-full w-full max-w-none flex-col transition-all duration-300 md:h-auto md:max-h-[90vh] md:max-w-3xl md:rounded-2xl md:border",
          shown
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-6 scale-100 opacity-0 md:translate-y-3 md:scale-95",
          className,
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-border flex shrink-0 items-center justify-between gap-3 border-b px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 md:px-5 md:pt-3">
          <h4 className="text-xl capitalize">{label || "Add Supplier"}</h4>
          <button
            type="button"
            aria-label="Close"
            className="text-text-muted hover:text-text-primary hover:bg-surface-hover flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors duration-150"
            onClick={handleClose}
          >
            ✕
          </button>
        </div>

        <div className="scrollbar-thumb-border min-h-0 flex-1 scrollbar-thin overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default PopupModal;
