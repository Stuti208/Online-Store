export const FREE_DELIVERY_THRESHOLD = 999;
export const DELIVERY_FEE = 49;
export const MAX_QUANTITY = 10;

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatINR = (amount) => inrFormatter.format(amount);

export const getDiscountPercent = (mrp, price) =>
  mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

export const getSubtotal = (items) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export function getCouponDiscount(coupon, subtotal) {
  if (!coupon || subtotal < coupon.minOrder) return 0;

  const discount =
    coupon.type === "percent"
      ? Math.min(
          Math.floor((subtotal * coupon.value) / 100),
          coupon.maxDiscount ?? Infinity
        )
      : coupon.value;

  return Math.min(discount, subtotal);
}

export function calculateTotals(items, coupon) {
  const totalMrp = items.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
  const subtotal = getSubtotal(items);
  const productDiscount = totalMrp - subtotal;
  const couponDiscount = getCouponDiscount(coupon, subtotal);
  const amountAfterCoupon = subtotal - couponDiscount;
  const deliveryFee =
    items.length === 0 || amountAfterCoupon >= FREE_DELIVERY_THRESHOLD
      ? 0
      : DELIVERY_FEE;

  return {
    totalMrp,
    subtotal,
    productDiscount,
    couponDiscount,
    deliveryFee,
    amountPayable: amountAfterCoupon + deliveryFee,
    totalSavings: productDiscount + couponDiscount,
    amountForFreeDelivery: Math.max(FREE_DELIVERY_THRESHOLD - amountAfterCoupon, 0),
  };
}