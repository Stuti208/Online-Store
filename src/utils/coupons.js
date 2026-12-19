import { calculateTotals, formatINR, getSubtotal } from "./pricing";

export const MAX_CODE_LENGTH = 20;
const CODE_PATTERN = /^[A-Z0-9]+$/;

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

// A coupon stays valid until the end of its expiry day, in the shopper's local time.
const getExpiryDate = (coupon) => new Date(`${coupon.expiresAt}T23:59:59`);

export const isExpired = (coupon) => new Date() > getExpiryDate(coupon);

export const formatExpiry = (coupon) => dateFormatter.format(getExpiryDate(coupon));

export function getCouponStatus(coupon, subtotal) {
  if (isExpired(coupon)) {
    return { isAvailable: false, reason: `Expired on ${formatExpiry(coupon)}` };
  }

  if (subtotal < coupon.minOrder) {
    return {
      isAvailable: false,
      reason: `Add ${formatINR(coupon.minOrder - subtotal)} more to unlock`,
    };
  }

  return { isAvailable: true, reason: "" };
}

export function findCouponByCode(input, coupons, subtotal) {
  const code = input.trim().toUpperCase();

  if (!code) return { error: "Enter a coupon code" };
  if (!CODE_PATTERN.test(code)) {
    return { error: "Coupon codes only contain letters and numbers" };
  }

  const coupon = coupons.find((item) => item.code === code);
  if (!coupon) return { error: "This code isn't valid" };

  const { isAvailable, reason } = getCouponStatus(coupon, subtotal);
  if (!isAvailable) return { error: `${coupon.code} can't be applied. ${reason}.` };

  return { coupon };
}

export function groupCoupons(coupons, items) {
  const subtotal = getSubtotal(items);
  const available = [];
  const unavailable = [];

  for (const coupon of coupons) {
    const status = getCouponStatus(coupon, subtotal);

    if (status.isAvailable) {
      const { couponDiscount, amountPayable } = calculateTotals(items, coupon);
      available.push({ coupon, couponDiscount, amountPayable });
    } else {
      unavailable.push({ coupon, reason: status.reason, expired: isExpired(coupon) });
    }
  }


  available.sort((a, b) => a.amountPayable - b.amountPayable);
  unavailable.sort(
    (a, b) =>
      Number(a.expired) - Number(b.expired) || a.coupon.minOrder - b.coupon.minOrder
  );

  return { available, unavailable };
}