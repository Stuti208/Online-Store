import { useEffect, useRef } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { SummaryItems } from "../components/OrderSummary";
import PriceBreakdown from "../components/PriceBreakdown";
import { useBag } from "../context/BagContext";
import { formatDeliveryDate, formatOrderDateTime } from "../utils/dates";
import { formatINR } from "../utils/pricing";

export default function Success() {
  const { state } = useLocation();
  const { clearBag } = useBag();
  const headingRef = useRef(null);
  const order = state?.order;

  useEffect(() => {
    if (!order) return;

    clearBag();
    headingRef.current?.focus();
  }, [order, clearBag]);

  if (!order) return <Navigate to="/" replace />;

  const { id, paidAt, estimatedDelivery, items, totals, couponCode, method, paymentLabel, address } =
    order;

  const details = [
    { label: "Order ID", value: id },
    {
      label: method === "cod" ? "To pay on delivery" : "Amount paid",
      value: formatINR(totals.amountPayable),
    },
    { label: "Payment method", value: paymentLabel },
    { label: "Placed on", value: formatOrderDateTime(paidAt) },
    { label: "Estimated delivery", value: formatDeliveryDate(estimatedDelivery) },
  ];

  return (
    <section className="mx-auto max-w-2xl">
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gold motion-safe:animate-pop">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-10 w-10 text-ink"
            aria-hidden="true"
          >
            <path
              d="M6 12.5l4 4 8-9"
              pathLength="1"
              className="motion-safe:animate-draw motion-safe:[stroke-dasharray:1] motion-safe:[stroke-dashoffset:1]"
            />
          </svg>
        </div>

        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mt-6 font-serif text-4xl outline-none sm:text-5xl"
        >
          Order placed
        </h1>
        <p className="mt-2 text-ink/70">
          Thank you for shopping with Solé. Your pair is on its way.
        </p>
      </div>

      <div className="mt-10 space-y-6 motion-safe:animate-rise">
        <dl className="grid gap-4 rounded-lg border border-ink/10 bg-white/40 p-5 text-sm sm:grid-cols-2">
          {details.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-ink/70">{label}</dt>
              <dd className="mt-0.5 font-medium">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="rounded-lg border border-ink/10 p-5">
          <h2 className="font-serif text-xl">Delivering to</h2>
          <address className="mt-2 text-sm not-italic text-ink/70">
            <span className="font-medium text-ink">{address.name}</span>
            <br />
            {address.line}, {address.city}, {address.state} {address.pincode}
            <br />
            Mobile: {address.phone}
          </address>
        </div>

        <div className="rounded-lg border border-ink/10 p-5">
          <h2 className="mb-4 font-serif text-xl">Your items</h2>
          <SummaryItems items={items} />
        </div>

        <PriceBreakdown totals={totals} couponCode={couponCode} />

        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <Link
            to="/"
            className="flex-1 rounded-md bg-ink px-6 py-3 text-center text-sm font-medium text-ivory transition-colors hover:bg-gold-dark"
          >
            Continue shopping
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 rounded-md border border-ink px-6 py-3 text-sm font-medium transition-colors hover:bg-ink hover:text-ivory"
          >
            Download receipt
          </button>
        </div>
      </div>
    </section>
  );
}