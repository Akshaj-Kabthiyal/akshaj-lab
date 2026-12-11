"use client";

import { useState } from "react";
import { contact } from "./data";

const base =
  "inline-flex min-h-11 items-center rounded-full border-2 px-5 font-display text-xs font-semibold";
const primary = `${base} border-accent bg-accent text-background hover:brightness-110`;
const outline = `${base} border-foreground hover:bg-foreground hover:text-background`;

/**
 * LinkedIn is the primary contact, so it leads. The email is never in the
 * server HTML: it is assembled here, in the browser, only on a click
 * ("Copy email" copies it, "Show email" prints it).
 */
export function ContactActions() {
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
    <div className="flex flex-wrap items-center gap-3">
      <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className={primary}>
        LinkedIn<span className="sr-only"> (opens in a new tab)</span>
      </a>
      <button type="button" onClick={copy} className={outline}>
        Copy email
      </button>
      {/* The button turns into the address in place, as a pill of the same shape, so nothing jumps. */}
      {shown ? (
        <>
          <a href={`mailto:${address()}`} className={outline}>
            {address()}
          </a>
          <button type="button" onClick={() => setShown(false)} className={outline}>
            Hide email
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setShown(true)} className={outline}>
          Show email
        </button>
      )}
      <p role="status" aria-live="polite" className="basis-full text-muted empty:hidden">
        {status}
      </p>
    </div>
  );
}