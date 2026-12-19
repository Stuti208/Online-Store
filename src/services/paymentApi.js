const PROCESSING_DELAY_MS = 2000;
const DELIVERY_DAYS = 4;
const DAY_MS = 24 * 60 * 60 * 1000;
const FAILING_UPI_ID = "fail@upi";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function processPayment(method, details) {
  await wait(PROCESSING_DELAY_MS);

  const isFailingUpi =
    method === "upi" &&
    details.upi.option === "id" &&
    details.upi.id.trim().toLowerCase() === FAILING_UPI_ID;

  if (isFailingUpi) {
    throw new Error(
      "Your bank declined this payment. Please try again or choose another method."
    );
  }

  const now = Date.now();

  return {
    orderId: `SOLE-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    paidAt: new Date(now).toISOString(),
    estimatedDelivery: new Date(now + DELIVERY_DAYS * DAY_MS).toISOString(),
  };
}