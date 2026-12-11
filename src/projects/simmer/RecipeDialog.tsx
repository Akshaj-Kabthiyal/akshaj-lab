"use client";

import { useEffect, useRef } from "react";

/**
 * A finished recipe shown as a pop-up over the cottage. It uses the native
 * <dialog> element, so it traps focus, closes on Escape and marks the page
 * behind it inert without any extra code. A click on the dim backdrop closes it.
 * `delay` lets the plate rise out of the pot before the card pops up.
 */
export function RecipeDialog({
  onClose,
  delay = 0,
  children,
}: {
  onClose: () => void;
  delay?: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const t = setTimeout(() => {
      if (!d.open) d.showModal();
    }, delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <dialog
      ref={ref}
      className="simmer-modal"
      aria-label="Recipe"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      {children}
    </dialog>
  );
}
