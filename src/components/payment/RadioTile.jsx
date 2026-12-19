export default function RadioTile({ name, label, checked, onChange }) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-sm transition-colors ${
        checked ? "border-ink bg-sand" : "border-ink/20 hover:border-ink"
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="accent-ink" />
      {label}
    </label>
  );
}