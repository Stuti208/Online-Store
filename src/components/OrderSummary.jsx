import { useBag } from "../context/BagContext";
import { formatINR } from "../utils/pricing";
import PriceBreakdown from "./PriceBreakdown";

export function SummaryItems({ items }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={`${item.id}-${item.size}`} className="flex items-center gap-3 text-sm">
          <img
            src={item.image}
            alt=""
            className="h-14 w-14 shrink-0 rounded-md bg-stone-100 object-cover"
          />
          <div className="flex-1">
            <p className="font-medium">{item.name}</p>
            <p className="text-ink/70">
              UK {item.size} · Qty {item.quantity}
            </p>
          </div>
          <p>{formatINR(item.price * item.quantity)}</p>
        </li>
      ))}
    </ul>
  );
}


export function MobileSummaryBar() {
  const { items, coupon, totals } = useBag();

  return (
    <details className="group sticky top-[4.5rem] z-[5] -mx-4 border-b border-ink/10 bg-sand px-4 lg:hidden">
      <summary className="flex cursor-pointer items-center justify-between py-3 font-medium">
        <span>
          Order total
          <span className="ml-2 text-sm font-normal text-ink/70 group-open:hidden">
            (tap for details)
          </span>
        </span>
        <span>{formatINR(totals.amountPayable)}</span>
      </summary>

      <div className="max-h-[60vh] space-y-4 overflow-y-auto pb-4">
        <SummaryItems items={items} />
        <PriceBreakdown totals={totals} couponCode={coupon?.code} />
      </div>
    </details>
  );
}


export function SummaryPanel() {
  const { items, coupon, totals } = useBag();

  return (
    <aside className="hidden space-y-4 self-start lg:sticky lg:top-24 lg:block">
      <section className="rounded-lg border border-ink/10 p-5">
        <h2 className="font-serif text-xl">Order summary</h2>
        <div className="mt-4">
          <SummaryItems items={items} />
        </div>
      </section>
      <PriceBreakdown totals={totals} couponCode={coupon?.code}/>
    </aside>
  );
}