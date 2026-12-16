"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Link2, MoreHorizontal, Share2, X } from "lucide-react";
import Button from "@/components/ui/button";

interface ShareMenuProps {
  title: string;
}

const roundBtn =
  "border-border bg-surface-hover text-text-primary hover:border-border-hover flex size-9.5 cursor-pointer items-center justify-center rounded-full border transition-colors duration-200";

const WhatsAppIcon = ({ size = 18 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const FacebookIcon = ({ size = 18 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const fallbackCopy = (text: string) => {
  const el = document.createElement("textarea");
  el.value = text;
  el.style.position = "fixed";
  el.style.opacity = "0";
  document.body.appendChild(el);
  el.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(el);
  return ok;
};

const ShareMenu = ({ title }: ShareMenuProps) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");
  const [canNativeShare, setCanNativeShare] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanNativeShare(typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!open) return;

    const onClickOutside = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const toggle = () => {
    if (!open) {
      setUrl(window.location.href);
      setCopied(false);
    }
    setOpen((prev) => !prev);
  };

  const copyLink = async () => {
    const link = window.location.href;
    let ok = false;
    try {
      await navigator.clipboard.writeText(link);
      ok = true;
    } catch {
      ok = fallbackCopy(link);
    }
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const openExternal = (shareUrl: string) => {
    window.open(shareUrl, "_blank", "noopener,noreferrer");
    setOpen(false);
  };

  const shareWhatsApp = () =>
    openExternal(
      `https://wa.me/?text=${encodeURIComponent(`${title} ${window.location.href}`)}`,
    );

  const shareFacebook = () =>
    openExternal(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`,
    );

  const shareNative = async () => {
    try {
      await navigator.share({ title, url: window.location.href });
    } catch {}
    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={toggle}
        className="text-text-muted hover:text-text-primary flex cursor-pointer items-center gap-1.5 text-sm transition-colors duration-200"
      >
        <Share2 size={16} /> Share
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Share this profile"
          className="border-border bg-surface animate-slide-up absolute top-full right-0 z-30 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border p-4 shadow-lg"
        >
          {/* header */}
          <div className="flex items-center justify-between gap-3">
            <p className="text-text-primary text-sm font-medium">
              Share this profile
            </p>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="text-text-muted hover:text-text-primary cursor-pointer transition-colors duration-200"
            >
              <X size={16} />
            </button>
          </div>

          {/* link */}
          <div className="border-border bg-secondary-bg mt-3 flex items-center gap-2 rounded-xl border px-3 py-2.5">
            <Link2 size={16} className="text-text-muted shrink-0" />
            <p className="p12 truncate">{url.replace(/^https?:\/\//, "")}</p>
          </div>

          <Button
            type="button"
            size="sm"
            className="mt-2.5 w-full"
            onClick={copyLink}
          >
            {copied ? (
              <>
                <Check size={16} className="text-current" /> Link copied
              </>
            ) : (
              <>
                <Copy size={16} className="text-current" /> Copy link
              </>
            )}
          </Button>

          {/* social */}
          <div className="border-border mt-4 flex items-center gap-2.5 border-t pt-4">
            <p className="p12 flex-1">Or share on</p>

            <button
              type="button"
              aria-label="Share on WhatsApp"
              onClick={shareWhatsApp}
              className={roundBtn}
            >
              <WhatsAppIcon />
            </button>

            <button
              type="button"
              aria-label="Share on Facebook"
              onClick={shareFacebook}
              className={roundBtn}
            >
              <FacebookIcon />
            </button>

            {canNativeShare && (
              <button
                type="button"
                aria-label="More sharing options"
                onClick={shareNative}
                className={roundBtn}
              >
                <MoreHorizontal size={18} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ShareMenu;
