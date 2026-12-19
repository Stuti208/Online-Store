import { PAYMENT_METHODS } from "../data/checkoutData";
import { COD_LIMIT, isCodAvailable } from "../utils/payment";
import { formatINR } from "../utils/pricing";
import CardPanel from "./payment/CardPanel";
import NetBankingPanel from "./payment/NetBankingPanel";
import UpiPanel from "./payment/UpiPanel";

export default function PaymentSection({
  method,
  onMethodChange,
  details,
  onDetailsChange,
  amount,
  disabled,
}) {
  const panels = {
    upi: <UpiPanel value={details.upi} onChange={(next) => onDetailsChange("upi", next)} />,
    card: <CardPanel value={details.card} onChange={(next) => onDetailsChange("card", next)} />,
    netbanking: (
      <NetBankingPanel value={details.bank} onChange={(next) => onDetailsChange("bank", next)} />
    ),
    cod: (
      <p className="text-sm text-ink/70">
        Pay in cash when your order arrives. Please keep the exact amount ready.
      </p>
    ),
  };

  return (
    <fieldset disabled={disabled}>
      <legend className="font-serif text-2xl">Payment</legend>

      <div className="mt-4 space-y-3">
        {PAYMENT_METHODS.map(({ id, label }) => {
          const isSelected = method === id;
          const isUnavailable = id === "cod" && !isCodAvailable(amount);

          return (
            <div
              key={id}
              className={`rounded-lg border ${
                isSelected ? "border-ink bg-white/40" : "border-ink/20"
              }`}
            >
              <label
                className={`flex items-center gap-3 p-4 ${
                  isUnavailable ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                }`}
              >
                <input
                  type="radio"
                  name="payment-method"
                  checked={isSelected}
                  disabled={isUnavailable}
                  onChange={() => onMethodChange(id)}
                  className="accent-ink"
                />
                <span className="font-medium">{label}</span>
              </label>

              {isUnavailable && (
                <p className="px-4 pb-4 text-sm text-ink/70">
                  Cash on delivery isn't available for orders of {formatINR(COD_LIMIT)} and
                  above.
                </p>
              )}

              {isSelected && <div className="border-t border-ink/10 p-4">{panels[id]}</div>}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}