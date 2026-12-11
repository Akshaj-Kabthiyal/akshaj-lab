/** Decorative rotating badge. Hidden from assistive tech; stops under reduced motion. */
export function Badge() {
  const text = "Senior Data Scientist · Bengaluru · ";
  return (
    <div
      aria-hidden="true"
      className="relative size-24 shrink-0 rounded-full bg-accent text-background sm:size-32"
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 animate-[spin-slow_24s_linear_infinite]"
      >
        <defs>
          <path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text fontSize="8.4" fontWeight="700" letterSpacing="1.2" fill="currentColor" style={{ fontFamily: "var(--font-unbounded)" }}>
          <textPath href="#badge-circle" textLength="236">{text}</textPath>
        </text>
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display text-xl font-bold sm:text-2xl">AK</span>
    </div>
  );
}