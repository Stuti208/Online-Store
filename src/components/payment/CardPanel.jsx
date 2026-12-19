import { useState } from "react";
import {
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  getCardBrand,
  getCardErrors,
} from "../../utils/payment";
import Field from "../Field";

export default function CardPanel({ value, onChange }) {
  const [touched, setTouched] = useState({});
  const errors = getCardErrors(value);

  const update = (field, format = (text) => text) => (event) =>
    onChange({ ...value, [field]: format(event.target.value) });

  const markTouched = (field) => () =>
    setTouched((current) => ({ ...current, [field]: true }));

  const fieldProps = (field) => ({
    name: field,
    value: value[field],
    error: touched[field] ? errors[field] : "",
    onBlur: markTouched(field),
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field
        {...fieldProps("number")}
        className="sm:col-span-2"
        label="Card number"
        hint={getCardBrand(value.number)}
        inputMode="numeric"
        autoComplete="cc-number"
        maxLength={19}
        placeholder="1234 5678 9012 3456"
        onChange={update("number", formatCardNumber)}
      />
      <Field
        {...fieldProps("expiry")}
        label="Expiry (MM/YY)"
        inputMode="numeric"
        autoComplete="cc-exp"
        placeholder="MM/YY"
        onChange={update("expiry", formatExpiry)}
      />
      <Field
        {...fieldProps("cvv")}
        label="CVV"
        type="password"
        inputMode="numeric"
        autoComplete="cc-csc"
        maxLength={3}
        onChange={update("cvv", (text) => digitsOnly(text).slice(0, 3))}
      />
      <Field
        {...fieldProps("name")}
        className="sm:col-span-2"
        label="Name on card"
        autoComplete="cc-name"
        maxLength={50}
        onChange={update("name")}
      />
    </div>
  );
}