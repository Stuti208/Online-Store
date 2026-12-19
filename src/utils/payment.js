import { UPI_APPS } from "../data/checkoutData";

export const COD_LIMIT = 5000;

const CARD_NUMBER_LENGTH = 16;
const MAX_EXPIRY_YEARS_AHEAD = 20;

const UPI_ID_PATTERN = /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/;
const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]{1,49}$/;
const PHONE_PATTERN = /^[6-9]\d{9}$/;
const PINCODE_PATTERN = /^[1-9]\d{5}$/;
const CVV_PATTERN = /^\d{3}$/;
const EXPIRY_PATTERN = /^(\d{2})\/(\d{2})$/;

const CARD_BRANDS = [
  { name: "Visa", pattern: /^4/ },
  {
    name: "Mastercard",
    pattern: /^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/,
  },
  { name: "RuPay", pattern: /^(60|65|81|82|508)/ },
];

export const INITIAL_PAYMENT_DETAILS = {
  upi: { option: "", id: "" },
  card: { number: "", expiry: "", cvv: "", name: "" },
  bank: "",
};


const check = (isValid, message) => (isValid ? "" : message);

export const hasNoErrors = (errors) => Object.values(errors).every((error) => !error);

export const isCodAvailable = (amount) => amount < COD_LIMIT;

/* ---------- Formatting ---------- */

export const digitsOnly = (value) => value.replace(/\D/g, "");

export const formatCardNumber = (value) =>
  digitsOnly(value)
    .slice(0, CARD_NUMBER_LENGTH)
    .replace(/(\d{4})(?=\d)/g, "$1 ");

export function formatExpiry(value) {
  const digits = digitsOnly(value);

	const monthYear =
    digits.length === 6 ? digits.slice(0, 2) + digits.slice(4) : digits.slice(0, 4);

  return monthYear.length > 2
    ? `${monthYear.slice(0, 2)}/${monthYear.slice(2)}`
    : monthYear;
}

/* ---------- Card ---------- */

export const getCardBrand = (number) =>
  CARD_BRANDS.find((brand) => brand.pattern.test(digitsOnly(number)))?.name ?? "";

// Luhn checksum: the check every real card number passes.
function passesLuhn(digits) {
  let sum = 0;

  for (let position = 0; position < digits.length; position++) {
    let digit = Number(digits[digits.length - 1 - position]);

    if (position % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
  }

  return sum % 10 === 0;
}

function validateCardNumber(value) {
  const digits = digitsOnly(value);

  if (!digits) return "Enter your card number";
  if (!getCardBrand(digits)) return "We accept Visa, Mastercard and RuPay";

  return check(
    digits.length === CARD_NUMBER_LENGTH && passesLuhn(digits),
    "Enter a valid 16-digit card number"
  );
}

function validateExpiry(value) {
  if (!value) return "Enter the expiry date";

  const match = EXPIRY_PATTERN.exec(value);
  if (!match) return "Use the MM/YY format";

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return "Enter a valid month (01 to 12)";

  const now = new Date();
  if (new Date(year, month, 1) <= now) return "This card has expired";
  if (year > now.getFullYear() + MAX_EXPIRY_YEARS_AHEAD) return "Enter a valid expiry year";

  return "";
}

export const getCardErrors = (card) => ({
  number: validateCardNumber(card.number),
  expiry: validateExpiry(card.expiry),
  cvv: check(CVV_PATTERN.test(card.cvv), "Enter the 3-digit CVV"),
  name: check(NAME_PATTERN.test(card.name.trim()), "Enter the name as shown on your card"),
});

/* ---------- UPI ---------- */

export function validateUpiId(value) {
  const upiId = value.trim();

  if (!upiId) return "Enter your UPI ID";
  return check(UPI_ID_PATTERN.test(upiId), "Enter a valid UPI ID, like name@bank");
}

/* ---------- Address ---------- */

export const validateAddress = (address) => ({
  name: check(NAME_PATTERN.test(address.name.trim()), "Enter the recipient's full name"),
  phone: check(PHONE_PATTERN.test(address.phone), "Enter a valid 10-digit mobile number"),
  line: check(address.line.trim().length >= 5, "Enter your house number and street"),
  city: check(NAME_PATTERN.test(address.city.trim()), "Enter a valid city"),
  state: check(NAME_PATTERN.test(address.state.trim()), "Enter a valid state"),
  pincode: check(PINCODE_PATTERN.test(address.pincode), "Enter a valid 6-digit pincode"),
});

/* ---------- Whole payment ---------- */

export function isPaymentValid(method, details, amount) {
  switch (method) {
    case "upi":
      return details.upi.option === "id"
        ? !validateUpiId(details.upi.id)
        : Boolean(details.upi.option);
    case "card":
      return hasNoErrors(getCardErrors(details.card));
    case "netbanking":
      return Boolean(details.bank);
    case "cod":
      return isCodAvailable(amount);
    default:
      return false;
  }
}


export function getPaymentLabel(method, details) {
  switch (method) {
    case "upi": {
      const app = UPI_APPS.find((option) => option.id === details.upi.option);
      return app ? `UPI · ${app.name}` : `UPI · ${details.upi.id.trim()}`;
    }
    case "card": {
      const digits = digitsOnly(details.card.number);
      return `${getCardBrand(digits)} card ending ${digits.slice(-4)}`;
    }
    case "netbanking":
      return `Net banking · ${details.bank}`;
    default:
      return "Cash on delivery";
  }
}