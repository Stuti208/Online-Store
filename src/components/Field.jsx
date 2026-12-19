import { useId } from "react";

export default function Field({ label, error, hint, className = "", ...inputProps }) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {hint && <span className="text-sm font-medium text-gold-dark">{hint}</span>}
      </div>

      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="mt-1 w-full rounded-md border border-ink/20 bg-transparent px-3 py-2 text-sm aria-invalid:border-red-800"
        {...inputProps}
      />

      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}