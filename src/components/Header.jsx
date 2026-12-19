import { Link } from "react-router-dom";
import { useBag } from "../context/BagContext";

export default function Header() {
  const { itemCount } = useBag();

  return (
    <header className="sticky top-0 z-10 bg-ink text-ivory print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link to="/" className="font-serif text-3xl tracking-tight">
          Solé
        </Link>

        <Link
          to="/bag"
          aria-label={`Bag, ${itemCount} items`}
          className="relative p-2"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12l1 13H5L6 7z" />
            <path strokeLinecap="round" d="M9 7a3 3 0 0 1 6 0" />
          </svg>

          {itemCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-xs font-medium text-ink">
              {itemCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}