import { useState } from "react";
import { digitsOnly, hasNoErrors, validateAddress } from "../utils/payment";
import Field from "./Field";

const EMPTY_FORM = { name: "", phone: "", line: "", city: "", state: "", pincode: "" };
const NUMERIC_FIELDS = ["phone", "pincode"];

const ADDRESS_FIELDS = [
  { name: "name", label: "Full name", autoComplete: "name", maxLength: 50 },
  { name: "phone", label: "Mobile number", autoComplete: "tel-national", inputMode: "numeric", maxLength: 10 },
  { name: "line", label: "House no., building, street", autoComplete: "street-address", maxLength: 100, className: "sm:col-span-2" },
  { name: "city", label: "City", autoComplete: "address-level2", maxLength: 50 },
  { name: "state", label: "State", autoComplete: "address-level1", maxLength: 50 },
  { name: "pincode", label: "Pincode", autoComplete: "postal-code", inputMode: "numeric", maxLength: 6 },
];

export default function AddressSection({ addresses, selectedId, onSelect, onAdd, disabled }) {
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const closeForm = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setIsAdding(false);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    const cleaned = NUMERIC_FIELDS.includes(name) ? digitsOnly(value) : value;

    setForm((current) => ({ ...current, [name]: cleaned }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateAddress(form);

    if (!hasNoErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    const trimmed = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value.trim()])
    );
    onAdd({ ...trimmed, id: `addr-${Date.now()}`, label: "Other" });
    closeForm();
  };

  return (
    <fieldset disabled={disabled}>
      <legend className="font-serif text-2xl">Delivery address</legend>

      <div className="mt-4 space-y-3">
        {addresses.map((address) => {
          const isSelected = selectedId === address.id;

          return (
            <label
              key={address.id}
              className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${
                isSelected ? "border-ink bg-white/40" : "border-ink/20"
              }`}
            >
              <input
                type="radio"
                name="address"
                checked={isSelected}
                onChange={() => onSelect(address.id)}
                className="mt-1 accent-ink"
              />
              <span className="text-sm">
                <span className="block font-medium">
                  {address.name}
                  <span className="ml-2 rounded bg-sand px-2 py-0.5 text-xs">{address.label}</span>
                </span>
                <span className="block text-ink/70">
                  {address.line}, {address.city}, {address.state} {address.pincode}
                </span>
                <span className="block text-ink/70">Mobile: {address.phone}</span>
              </span>
            </label>
          );
        })}
      </div>

      {isAdding ? (
        <form onSubmit={handleSubmit} noValidate className="mt-4 rounded-lg border border-ink/20 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {ADDRESS_FIELDS.map((field) => (
              <Field
                key={field.name}
                {...field}
                value={form[field.name]}
                error={errors[field.name]}
                onChange={handleChange}
              />
            ))}
          </div>

          <div className="mt-4 flex gap-3">
            <button
              type="submit"
              className="rounded-md bg-ink px-5 py-2 text-sm font-medium text-ivory transition-colors hover:bg-gold-dark"
            >
              Save address
            </button>
            <button type="button" onClick={closeForm} className="py-2 text-sm underline">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={() => setIsAdding(true)} className="mt-4 py-2 text-sm underline">
          + Add a new address
        </button>
      )}
    </fieldset>
  );
}