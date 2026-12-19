import clsx from "clsx";
import { X } from "lucide-react";
import { ReactNode } from "react";

interface PopupModalProps {
  className?: string;
  onClose: () => void;
  children?: ReactNode;
  open: boolean;
  label?: string;
}

const DetailsModel = ({
  className,
  onClose,
  children,
  open,
  label,
}: PopupModalProps) => {
  return (
    <>
      <div
        onClick={onClose}
        className={clsx(
          "bg-background/10 fixed inset-0 z-40 backdrop-blur-sm",
          open ? "opacity-100" : "pointer-events-none opacity-0",
          className,
        )}
      />
      <div
        className={clsx(
          "border-border bg-surface fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col border-l transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="border-border flex items-center justify-between border-b px-6 py-5">
          <h3 className="text-xl">{label}</h3>
          <button onClick={onClose} className="text-text-muted cursor-pointer">
            <X size={20} />
          </button>
        </div>
        <div className="scrollbar-thumb-border flex-1 scrollbar-thin overflow-y-auto">
          {children}
        </div>
      </div>
    </>
  );
};

export default DetailsModel;
