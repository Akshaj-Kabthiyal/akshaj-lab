"use client";

import { useState } from "react";
import { contact } from "./data";

const pill =
  "inline-flex min-h-11 items-center rounded-full border-2 border-foreground px-5 font-display text-xs font-semibold hover:bg-foreground hover:text-background";

/**
 * Email is never in the server HTML. It is assembled here, in the browser,
 * and only on a click: "Copy email" copies it, "Show email" prints it.
 */
export function EmailActions() {
  const [status, setStatus] = useState("");
  const [shown, setShown] = useState(false);
  const address = () => `${contact.emailUser}@${contact.emailDomain}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(address());
      setStatus("Email copied to clipboard.");
    } catch {
      setShown(true);
      setStatus("Could not copy. The address is shown below.");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="inline-flex min-h-11 items-center rounded-full border-2 border-accent bg-accent px-5 font-display text-xs font-semibold text-background hover:brightness-110"
      >
        Copy email
      </button>
      {!shown && (
        <button type="button" onClick={() => setShown(true)} className={pill}>
          Show email
        </button>
      )}
      <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className={pill}>
        LinkedIn<span className="sr-only"> (opens in a new tab)</span>
      </a>
      <p role="status" aria-live="polite" className="basis-full text-muted">
        {shown ? (
          <a href={`mailto:${address()}`} className="underline underline-offset-4">
            {address()}
          </a>
        ) : (
          status
        )}
        {shown && status && <span className="sr-only"> {status}</span>}
      </p>
    </>
  );
}