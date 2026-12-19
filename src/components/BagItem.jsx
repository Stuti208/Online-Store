import { useBag } from "../context/BagContext";
import { MAX_QUANTITY, formatINR } from "../utils/pricing";

const stepperButton =
  "h-10 w-10 text-lg transition-colors hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-40";

export default function BagItem({ item }) {
  const { removeItem, setQuantity, changeSize } = useBag();
  const { id, name, brand, image, size, sizes, price, mrp, quantity } = item;
  const sizeSelectId = `size-${id}-${size}`;

  return (
    <li className="flex gap-4 py-6 first:pt-0">
      <img
        src={image}
        alt={name}
        className="h-28 w-28 shrink-0 rounded-md bg-stone-100 object-cover sm:h-32 sm:w-32"
      />

      <div className="flex flex-1 flex-col">
        <div className="flex justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-widest text-ink/70">{brand}</p>
            <h2 className="font-serif text-lg leading-snug">{name}</h2>
          </div>
          <button
            type="button"
            onClick={() => removeItem(item)}
            aria-label={`Remove ${name}, UK ${size}`}
            className="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center text-ink/70 hover:text-ink"
          >
            ✕
          </button>
        </div>

        <div className="mt-2 flex items-center gap-2 text-sm">
          <label htmlFor={sizeSelectId}>Size</label>
          <select
            id={sizeSelectId}
            value={size}
            onChange={(event) => changeSize(item, Number(event.target.value))}
            className="rounded-md border border-ink/20 bg-transparent px-2 py-1"
          >
            {sizes.map((option) => (
              <option key={option} value={option}>
                UK {option}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-auto flex items-end justify-between pt-3">
          <div
            role="group"
            aria-label={`Quantity for ${name}`}
            className="flex items-center rounded-md border border-ink/20"
          >
            <button
              type="button"
              onClick={() => setQuantity(item, quantity - 1)}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className={stepperButton}
            >
              −
            </button>
            <span className="w-8 text-center text-sm" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(item, quantity + 1)}
              disabled={quantity >= MAX_QUANTITY}
              aria-label="Increase quantity"
              className={stepperButton}
            >
              +
            </button>
          </div>

          <p className="text-right">
            <span className="font-medium">{formatINR(price * quantity)}</span>
            <s className="block text-sm text-ink/70">{formatINR(mrp * quantity)}</s>
          </p>
        </div>
      </div>
    </li>
  );
}