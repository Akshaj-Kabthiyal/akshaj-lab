export function PlaceholderNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded border border-dashed border-border p-3 text-sm text-muted">
      {children}
    </p>
  );
}
