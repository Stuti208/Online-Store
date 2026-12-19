import { formatExpiry } from "../utils/coupons";
import { formatINR } from "../utils/pricing";

export default function CouponCard({
  coupon,
  isBest = false,
  isApplied = false,
  savings = 0,
  lockedReason = "",
  onApply,
  onRemove,
}) {
  const isLocked = Boolean(lockedReason);

  return (
    <li
      className={`rounded-lg border p-5 ${
        isLocked ? "border-dashed border-ink/80" : "border-ink/20 bg-white/40"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded border border-dashed border-gold-dark px-3 py-1 text-sm font-medium tracking-widest">
          {coupon.code}
        </span>
        {isBest && (
          <span className="rounded-full bg-gold px-3 py-1 text-xs font-medium text-ink">
            Best offer
          </span>
        )}
      </div>

      <h3 className="mt-3 font-serif text-xl">{coupon.title}</h3>
      <p className="mt-1 text-sm text-ink/70">{coupon.description}</p>
      <p className="mt-2 text-sm text-ink/70">
        Min order {formatINR(coupon.minOrder)} · Valid till {formatExpiry(coupon)}
      </p>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer underline">Terms and conditions</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-ink/70">
          {coupon.terms.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ul>
      </details>

      <div className="mt-4 flex items-center justify-between gap-4">
        {isLocked ? (
          <p className="text-sm font-medium text-gold-dark">{lockedReason}</p>
        ) : (
          <>
            <p className="text-sm font-medium">You save {formatINR(savings)}</p>
            {isApplied ? (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">✓ Applied</span>
                <button type="button" onClick={onRemove} className="py-2 text-sm underline">
                  Remove
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onApply(coupon)}
                className="rounded-md bg-ink px-5 py-2 text-sm font-medium text-ivory transition-colors hover:bg-gold-dark"
              >
                Apply
              </button>
            )}
          </>
        )}
      </div>
    </li>
  );
}