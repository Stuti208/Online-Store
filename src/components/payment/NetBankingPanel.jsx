import { ALL_BANKS, POPULAR_BANKS } from "../../data/checkoutData";
import RadioTile from "./RadioTile";

export default function NetBankingPanel({ value, onChange }) {
  return (
    <div>
      <fieldset>
        <legend className="text-sm font-medium">Popular banks</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {POPULAR_BANKS.map((bank) => (
            <RadioTile
              key={bank}
              name="popular-bank"
              label={bank}
              checked={value === bank}
              onChange={() => onChange(bank)}
            />
          ))}
        </div>
      </fieldset>

      <label htmlFor="bank-select" className="mt-4 block text-sm font-medium">
        All banks
      </label>
      <select
        id="bank-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-md border border-ink/20 bg-transparent px-3 py-2 text-sm"
      >
        <option value="">Select your bank</option>
        {ALL_BANKS.map((bank) => (
          <option key={bank} value={bank}>
            {bank}
          </option>
        ))}
      </select>
    </div>
  );
}