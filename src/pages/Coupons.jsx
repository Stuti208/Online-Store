import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CouponCard from "../components/CouponCard";
import { useBag } from "../context/BagContext";
import { useFetch } from "../hooks/useFetch";
import { fetchCoupons } from "../services/api";
import { MAX_CODE_LENGTH, findCouponByCode, groupCoupons } from "../utils/coupons";

export default function Coupons() {
  const navigate = useNavigate();
  const { items, coupon: appliedCoupon, totals, applyCoupon, removeCoupon } = useBag();
  const { data: coupons, status, retry } = useFetch(fetchCoupons, []);

  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");

  const { available, unavailable } = useMemo(
    () => groupCoupons(coupons, items),
    [coupons, items]
  );

  const handleApply = (coupon) => {
    applyCoupon(coupon);
    navigate("/bag");
  };

  const handleCodeChange = (event) => {
    setCodeInput(event.target.value);
    setCodeError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const { coupon, error } = findCouponByCode(codeInput, coupons, totals.subtotal);

    if (error) {
      setCodeError(error);
      return;
    }

    handleApply(coupon);
  };

  if (items.length === 0) {
    return (
      <section className="py-16 text-center">
        <h1 className="font-serif text-4xl">Add something to your bag first</h1>
        <p className="mt-2 text-ink/70">Coupons are matched to what's in your bag.</p>
        <Link
          to="/"
          className="mx-auto mt-6 block w-fit rounded-md bg-ink px-6 py-3 text-sm font-medium text-ivory transition-colors hover:bg-gold-dark"
        >
          Continue shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl">
      <Link to="/bag" className="text-sm underline">
        ← Back to bag
      </Link>
      <h1 className="mt-4 font-serif text-4xl">Offers for your bag</h1>

      <form onSubmit={handleSubmit} className="mt-6">
        <label htmlFor="coupon-code" className="text-sm font-medium">
          Have a code?
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="coupon-code"
            type="text"
            value={codeInput}
            onChange={handleCodeChange}
            maxLength={MAX_CODE_LENGTH}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="Enter coupon code"
            aria-invalid={Boolean(codeError)}
            aria-describedby={codeError ? "coupon-code-error" : undefined}
            className="min-w-0 flex-1 rounded-md border border-ink/20 bg-transparent px-3 py-2 text-sm uppercase placeholder:normal-case"
          />
          <button
            type="submit"
            className="rounded-md bg-ink px-5 py-2 text-sm font-medium text-ivory transition-colors hover:bg-gold-dark"
          >
            Apply
          </button>
        </div>
        {codeError && (
          <p id="coupon-code-error" role="alert" className="mt-2 text-sm text-red-800">
            {codeError}
          </p>
        )}
      </form>

      {status === "loading" && (
        <div className="mt-10 space-y-4" aria-busy="true">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-44 animate-pulse rounded-lg bg-stone-200" />
          ))}
        </div>
      )}

      {status === "error" && (
        <div role="alert" className="py-16 text-center">
          <p className="font-serif text-2xl">We couldn't load the offers.</p>
          <p className="mt-2 text-ink/70">Check your connection and try again.</p>
          <button
            type="button"
            onClick={retry}
            className="mt-6 rounded-md bg-ink px-6 py-2 text-sm font-medium text-ivory hover:bg-gold-dark"
          >
            Try again
          </button>
        </div>
      )}

      {status === "success" && (
        <>
          <h2 className="mt-10 font-serif text-2xl">Available ({available.length})</h2>
          {available.length === 0 ? (
            <p className="mt-3 text-ink/70">
              No coupons unlock with this bag yet. See what's coming up below.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {available.map(({ coupon, couponDiscount }, index) => (
                <CouponCard
                  key={coupon.code}
                  coupon={coupon}
                  isBest={index === 0}
                  isApplied={appliedCoupon?.code === coupon.code}
                  savings={couponDiscount}
                  onApply={handleApply}
                  onRemove={removeCoupon}
                />
              ))}
            </ul>
          )}

          {unavailable.length > 0 && (
            <>
              <h2 className="mt-10 font-serif text-2xl">
                Unavailable ({unavailable.length})
              </h2>
              <ul className="mt-4 space-y-4">
                {unavailable.map(({ coupon, reason }) => (
                  <CouponCard key={coupon.code} coupon={coupon} lockedReason={reason} />
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}