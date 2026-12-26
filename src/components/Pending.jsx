// Marks a gap that the committee still has to fill in.
export default function Pending({ children, className = "" }) {
  return (
    <p
      className={`border-l-4 border-gold bg-gold/10 px-4 py-3 text-sm text-ink dark:text-slate-200 ${className}`}
    >
      {children}
    </p>
  );
}
