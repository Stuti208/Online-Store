import { Link } from "react-router-dom";
import BagItem from "../components/BagItem";
import PriceBreakdown from "../components/PriceBreakdown";
import { useBag } from "../context/BagContext";
import { FREE_DELIVERY_THRESHOLD, formatINR } from "../utils/pricing";

const primaryButton =
  "block rounded-md bg-ink px-6 py-3 text-center text-sm font-medium text-ivory transition-colors hover:bg-gold-dark";

export default function Bag() {
  const { items, coupon, notice, totals, removeCoupon } = useBag();

  if (items.length === 0) {
    return (
      <section className="py-16 text-center">
        <h1 className="font-serif text-4xl">Your bag is empty</h1>
        <p className="mt-2 text-ink/70">You haven't picked a pair yet.</p>
        <Link to="/" className={`${primaryButton} mx-auto mt-6 w-fit`}>
          Continue shopping
        </Link>
      </section>
    );
  }

  const couponRemovedFreeDelivery =
    coupon && totals.subtotal >= FREE_DELIVERY_THRESHOLD && totals.deliveryFee > 0;

  return (
    <section>
      <h1 className="font-serif text-4xl">Your bag</h1>

      {notice && (
        <p role="status" className="mt-4 rounded-md bg-sand px-4 py-3 text-sm">
          {notice}
        </p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_24rem]">
        <ul className="divide-y divide-ink/10">
          {items.map((item) => (
            <BagItem key={`${item.id}-${item.size}`} item={item} />
          ))}
        </ul>

        <aside className="space-y-4 self-start lg:sticky lg:top-24">
          <div className="rounded-lg border border-ink/10 p-5">
            {coupon ? (
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">{coupon.code} applied</p>
                  <p className="text-sm text-ink/70">
                    You save {formatINR(totals.couponDiscount)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="py-2 text-sm underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <Link to="/coupons" className="flex items-center justify-between font-medium">
                <span>Apply coupon</span>
                <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>

          <PriceBreakdown totals={totals} couponCode={coupon?.code}/>

          {totals.deliveryFee > 0 && (
            <p className="text-sm">
              Add {formatINR(totals.amountForFreeDelivery)} more for free delivery.
              {couponRemovedFreeDelivery &&
                ` Your coupon brings the total below ${formatINR(FREE_DELIVERY_THRESHOLD)}, so delivery is charged.`}
            </p>
          )}

          <Link to="/checkout" className={primaryButton}>
            Proceed to checkout
          </Link>
          <Link to="/" className="block text-center text-sm underline">
            Continue shopping
          </Link>
        </aside>
      </div>
    </section>
  );
}