import { formatINR, getDiscountPercent } from "../utils/pricing";

export function ProductCard({ product, onAddToBag }) {
  const { brand, name, price, mrp, image } = product;

  return (
    <article className="group flex flex-col">
      <div className="aspect-square overflow-hidden rounded-md bg-stone-100">
        <img
          src={image}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
        />
      </div>

      <div className="mt-3 flex-1">
        <p className="text-xs uppercase tracking-widest text-ink/70">{brand}</p>
        <h2 className="mt-1 font-serif text-lg leading-snug">{name}</h2>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="font-medium">{formatINR(price)}</span>
          <s className="text-sm text-ink/70">{formatINR(mrp)}</s>
          <span className="text-sm font-medium text-gold-dark">
            {getDiscountPercent(mrp, price)}% off
          </span>
        </p>
      </div>

      <button
        type="button"
        onClick={() => onAddToBag(product)}
        className="mt-3 rounded-md border border-ink py-2 text-sm font-medium transition-colors hover:bg-ink hover:text-ivory"
      >
        Add to bag
      </button>
    </article>
  );
}

