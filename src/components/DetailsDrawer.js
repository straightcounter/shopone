"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export default function DetailsDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}) {
  const closeRef = useRef(null);

  const [mounted, setMounted] = useState(false);

  // Mount portal only after client-side hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle body scrolling, focus and Escape key
  useEffect(() => {
    if (!mounted || !open) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";

    closeRef.current?.focus();

    function handleEscape(e) {
      if (e.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleEscape);

      previousFocus?.focus();
    };
  }, [mounted, open, onClose]);

  // Prevent hydration mismatch
  if (!mounted) return null;

  return createPortal(
    <div
      inert={!open}
      aria-hidden={!open}
      className={`fixed inset-0 z-[100] ${
        open ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* Background Overlay */}

      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/30 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Right Sidebar */}

      <aside
        role="dialog"
        aria-modal={open}
        aria-label={title}
        className={`absolute right-0 top-0 flex h-dvh w-full flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out sm:max-w-[480px] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}

        <div className="flex shrink-0 items-center justify-between border-b border-[#E2E8E5] px-5 py-5">
          <div>
            <h2 className="text-lg font-bold text-[#142D2A]">
              {title}
            </h2>

            {subtitle && (
              <p className="mt-1 text-sm text-[#64748B]">
                {subtitle}
              </p>
            )}
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5F9F8] text-[#64748B] transition-colors hover:bg-[#CCFBF1] hover:text-[#0F766E]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}

        <div className="flex-1 overflow-y-auto overscroll-contain bg-[#F5F9F8] p-5">
          {children}
        </div>

        {/* Footer */}

        {footer && (
          <div className="shrink-0 border-t border-[#E2E8E5] bg-white p-5">
            {footer}
          </div>
        )}
      </aside>
    </div>,
    document.body
  );
}