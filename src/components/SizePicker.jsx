import { useEffect, useRef, useState } from "react";
import { formatINR } from "../utils/pricing";

export default function SizePicker({ product, onConfirm, onClose }) {
  const dialogRef = useRef(null);
  const [size, setSize] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && onClose()}
      aria-labelledby="size-picker-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg bg-ivory p-0 text-ink backdrop:bg-ink/50"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-ink/60">
              {product.brand}
            </p>
            <h2 id="size-picker-title" className="font-serif text-2xl">
              {product.name}
            </h2>
            <p className="mt-1 font-medium">{formatINR(product.price)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-xl leading-none"
          >
            ✕
          </button>
        </div>

        <p className="mt-6 text-sm font-medium">Select size</p>
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4" role="group" aria-label="Select size">
          {product.sizes.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={size === option}
              onClick={() => setSize(option)}
              className={`rounded-md border py-2 text-sm transition-colors ${
                size === option
                  ? "border-ink bg-ink text-ivory"
                  : "border-ink/20 hover:border-ink"
              }`}
            >
              UK {option}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={size === null}
          onClick={() => onConfirm(size)}
          className="mt-6 w-full rounded-md bg-ink py-3 text-sm font-medium text-ivory transition-colors hover:bg-gold-dark disabled:cursor-not-allowed disabled:opacity-40"
        >
          {size === null ? "Select a size" : "Add to bag"}
        </button>
      </div>
    </dialog>
  );
}