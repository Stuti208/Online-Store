const orderDateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const deliveryDateFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
});

export const formatOrderDateTime = (isoDate) =>
  orderDateFormatter.format(new Date(isoDate));

export const formatDeliveryDate = (isoDate) =>
  deliveryDateFormatter.format(new Date(isoDate));