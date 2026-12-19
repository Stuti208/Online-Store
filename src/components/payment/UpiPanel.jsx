import { useState } from "react";
import { UPI_APPS } from "../../data/checkoutData";
import { validateUpiId } from "../../utils/payment";
import Field from "../Field";
import RadioTile from "./RadioTile";

const OPTIONS = [...UPI_APPS, { id: "id", name: "Pay with UPI ID" }];

export default function UpiPanel({ value, onChange }) {
  const [touched, setTouched] = useState(false);

  return (
    <fieldset>
      <legend className="sr-only">UPI options</legend>

      <div className="grid gap-2 sm:grid-cols-2">
        {OPTIONS.map((option) => (
          <RadioTile
            key={option.id}
            name="upi-option"
            label={option.name}
            checked={value.option === option.id}
            onChange={() => onChange({ ...value, option: option.id })}
          />
        ))}
      </div>

      {value.option === "id" && (
        <Field
          className="mt-4"
          label="UPI ID"
          name="upi-id"
          value={value.id}
          error={touched ? validateUpiId(value.id) : ""}
          onChange={(event) => onChange({ ...value, id: event.target.value })}
          onBlur={() => setTouched(true)}
          placeholder="name@bank"
          maxLength={100}
          autoComplete="off"
          spellCheck={false}
        />
      )}
    </fieldset>
  );
}