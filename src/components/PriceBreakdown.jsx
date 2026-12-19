import { useBag } from "../context/BagContext";
import { formatINR } from "../utils/pricing";

function Row({ label, value, className = "" }) {
  return (
    <div className={`flex justify-between ${className}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function PriceBreakdown() {
  const { coupon, totals } = useBag();

  return (
    <section className="rounded-lg border border-ink/10 p-5">
      <h2 className="font-serif text-xl">Price details</h2>

      <dl className="mt-4 space-y-2 text-sm">
        <Row label="Total MRP" value={formatINR(totals.totalMrp)} />
        <Row label="Discount on MRP" value={`− ${formatINR(totals.productDiscount)}`} />
        {coupon && (
          <Row
            label={`Coupon (${coupon.code})`}
            value={`− ${formatINR(totals.couponDiscount)}`}
          />
        )}
        <Row
          label="Delivery"
          value={totals.deliveryFee === 0 ? "Free" : formatINR(totals.deliveryFee)}
        />
        <Row
          label="Amount payable"
          value={formatINR(totals.amountPayable)}
          className="border-t border-ink/10 pt-3 text-base font-medium"
        />
      </dl>

      {totals.totalSavings > 0 && (
        <p className="mt-4 rounded-md bg-sand px-3 py-2 text-sm font-medium">
          You're saving {formatINR(totals.totalSavings)} on this order
        </p>
      )}
    </section>
  );
}