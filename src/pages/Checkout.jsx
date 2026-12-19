import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AddressSection from "../components/AddressSection";
import { MobileSummaryBar, SummaryPanel } from "../components/OrderSummary";
import PaymentSection from "../components/PaymentSection";
import { useBag } from "../context/BagContext";
import { PAYMENT_METHODS, SAVED_ADDRESSES } from "../data/checkoutData";
import { processPayment } from "../services/paymentApi";
import {
  INITIAL_PAYMENT_DETAILS,
  getPaymentLabel,
  isCodAvailable,
  isPaymentValid,
} from "../utils/payment";
import { formatINR } from "../utils/pricing";

const METHOD_STORAGE_KEY = "sole-last-payment-method";
const DEFAULT_METHOD = "upi";


function getInitialMethod(amount) {
  try {
    const saved = localStorage.getItem(METHOD_STORAGE_KEY);
    const isKnown = PAYMENT_METHODS.some((method) => method.id === saved);

    if (isKnown && (saved !== "cod" || isCodAvailable(amount))) return saved;
  } catch {
    
  }

  return DEFAULT_METHOD;
}

function saveLastMethod(method) {
  try {
    localStorage.setItem(METHOD_STORAGE_KEY, method);
  } catch {
    
  }
}

export default function Checkout() {
  const navigate = useNavigate();
  const { items, coupon, totals } = useBag();

  const [addresses, setAddresses] = useState(SAVED_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState(SAVED_ADDRESSES[0].id);
  const [method, setMethod] = useState(() => getInitialMethod(totals.amountPayable));
  const [details, setDetails] = useState(INITIAL_PAYMENT_DETAILS);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const isSubmittingRef = useRef(false);

  const selectedAddress = addresses.find((address) => address.id === selectedAddressId);
  const canPay =
    !isProcessing &&
    Boolean(selectedAddress) &&
    isPaymentValid(method, details, totals.amountPayable);

  const handleAddAddress = (address) => {
    setAddresses((current) => [...current, address]);
    setSelectedAddressId(address.id);
  };

  const handleMethodChange = (nextMethod) => {
    setMethod(nextMethod);
    setPaymentError("");
  };

  const handleDetailsChange = (section, value) =>
    setDetails((current) => ({ ...current, [section]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canPay || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setIsProcessing(true);
    setPaymentError("");

    try {
      const { orderId, paidAt, estimatedDelivery } = await processPayment(method, details);
      saveLastMethod(method);

      navigate("/success", {
        replace: true,
        state: {
          order: {
            id: orderId,
            paidAt,
            estimatedDelivery,
            items,
            totals,
            couponCode: coupon?.code ?? null,
            method,
            paymentLabel: getPaymentLabel(method, details),
            address: selectedAddress,
          },
        },
      });
    } catch (error) {
      setPaymentError(error.message || "Something went wrong. Please try again.");
      isSubmittingRef.current = false;
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <section className="py-16 text-center">
        <h1 className="font-serif text-4xl">Your bag is empty</h1>
        <p className="mt-2 text-ink/70">Add something to your bag before checking out.</p>
        <Link
          to="/"
          className="mx-auto mt-6 block w-fit rounded-md bg-ink px-6 py-3 text-sm font-medium text-ivory transition-colors hover:bg-gold-dark"
        >
          Continue shopping
        </Link>
      </section>
    );
  }

  const amountLabel = formatINR(totals.amountPayable);
  const buttonLabel = method === "cod" ? `Place order · ${amountLabel}` : `Pay ${amountLabel}`;

  return (
    <section>
      <Link to="/bag" className="text-sm underline">
        ← Back to bag
      </Link>
      <h1 className="mt-4 font-serif text-4xl">Checkout</h1>

      <MobileSummaryBar />

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-10">
          <AddressSection
            addresses={addresses}
            selectedId={selectedAddressId}
            onSelect={setSelectedAddressId}
            onAdd={handleAddAddress}
            disabled={isProcessing}
          />

          <form onSubmit={handleSubmit} className="space-y-6">
            <PaymentSection
              method={method}
              onMethodChange={handleMethodChange}
              details={details}
              onDetailsChange={handleDetailsChange}
              amount={totals.amountPayable}
              disabled={isProcessing}
            />

            {paymentError && (
              <p
                role="alert"
                className="rounded-md border border-red-800 bg-red-50 px-4 py-3 text-sm text-red-900"
              >
                {paymentError}
              </p>
            )}

            <button
              type="submit"
              disabled={!canPay}
              className="w-full rounded-md bg-ink py-3 text-sm font-medium text-ivory transition-colors hover:bg-gold-dark disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isProcessing ? "Processing…" : buttonLabel}
            </button>

            <p role="status" className="text-center text-sm text-ink/70">
              {isProcessing && "Processing your payment. Please don't close or refresh this page."}
            </p>
          </form>
        </div>

        <SummaryPanel />
      </div>
    </section>
  );
}