"use client";

import { useState } from "react";
import { contact } from "./data";

/** Assembles the address in the browser on click, to reduce scraping. */
export function RevealEmail() {
  const [shown, setShown] = useState(false);
  const address = `${contact.emailUser}@${contact.emailDomain}`;

  return (
    <span aria-live="polite">
      {shown ? (
        <a href={`mailto:${address}`} className="text-accent underline underline-offset-4">
          {address}
        </a>
      ) : (
        <button
          type="button"
          onClick={() => setShown(true)}
          className="rounded border border-border px-3 py-2 text-accent hover:border-accent"
        >
          Show email
        </button>
      )}
    </span>
  );
}