import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/ProductCardSkeleton';
import SizePicker from '../components/SizePicker';
import { useBag } from '../context/BagContext';
import { fetchProducts } from '../services/api.js';
import { getDiscountPercent } from '../utils/pricing';
import { useFetch } from '../hooks/useFetch.js';

const SORT_OPTIONS = {
  featured: { label: 'Featured', compare: () => 0 },
  'price-asc': {
    label: 'Price: Low to High',
    compare: (a, b) => a.price - b.price,
  },
  'price-desc': {
    label: 'Price: High to Low',
    compare: (a, b) => b.price - a.price,
  },
  discount: {
    label: 'Biggest Discount',
    compare: (a, b) =>
      getDiscountPercent(b.mrp, b.price) - getDiscountPercent(a.mrp, a.price),
  },
};

const PRICE_RANGES = [
  { label: 'Any price', min: 0, max: Infinity },
  { label: 'Under ₹3,000', min: 0, max: 2999 },
  { label: '₹3,000 – ₹6,999', min: 3000, max: 6999 },
  { label: '₹7,000 and above', min: 7000, max: Infinity },
];

const SKELETON_COUNT = 8;
const controlClass =
  'rounded-md border border-ink/20 bg-transparent px-3 py-2 text-sm';

export default function ProductListing() {
  const { addItem } = useBag();
  const { data: products, status, retry } = useFetch(fetchProducts, []);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [priceRangeIndex, setPriceRangeIndex] = useState(0);
  const [sortKey, setSortKey] = useState('featured');
  const [selectedProduct, setSelectedProduct] = useState(null);

	
  const categories = useMemo(
    () => ['All', ...new Set(products.map((product) => product.category))],
    [products]
  );

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    const { min, max } = PRICE_RANGES[priceRangeIndex];

    return products
      .filter(
        (product) =>
          (category === 'All' || product.category === category) &&
          product.price >= min &&
          product.price <= max &&
          `${product.brand} ${product.name}`.toLowerCase().includes(term)
      )
      .sort(SORT_OPTIONS[sortKey].compare);
  }, [products, search, category, priceRangeIndex, sortKey]);

//   const handleRetry = () => {
//     setStatus('loading');
//     setAttempt((count) => count + 1);
//   };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setPriceRangeIndex(0);
  };

  const handleSizeConfirm = (size) => {
    addItem(selectedProduct, size);
    setSelectedProduct(null);
  };

  return (
    <section>
      <h1 className="font-serif text-4xl sm:text-5xl">The Sneaker Edit</h1>
      <p className="mt-2 max-w-xl text-ink/70">
        Considered silhouettes, quiet details. Find the pair that fits your
        stride.
      </p>

      {status === 'success' && (
        <div className="mt-8 space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="min-w-48 flex-1">
              <label htmlFor="search" className="sr-only">
                Search sneakers
              </label>
              <input
                id="search"
                type="search"
                maxLength={60}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search brand or name"
                className={`${controlClass} w-full`}
              />
            </div>

            <div>
              <label htmlFor="price-range" className="sr-only">
                Price range
              </label>
              <select
                id="price-range"
                value={priceRangeIndex}
                onChange={(event) =>
                  setPriceRangeIndex(Number(event.target.value))
                }
                className={controlClass}
              >
                {PRICE_RANGES.map((range, index) => (
                  <option key={range.label} value={index}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sort" className="sr-only">
                Sort by
              </label>
              <select
                id="sort"
                value={sortKey}
                onChange={(event) => setSortKey(event.target.value)}
                className={controlClass}
              >
                {Object.entries(SORT_OPTIONS).map(([key, option]) => (
                  <option key={key} value={key}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter by category"
          >
            {categories.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                onClick={() => setCategory(name)}
                className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                  category === name
                    ? 'border-ink bg-ink text-ivory'
                    : 'border-ink/20 hover:border-ink'
                }`}
              >
                {name}
              </button>
            ))}
          </div>

          <p className="text-sm text-ink/60" aria-live="polite">
            {visibleProducts.length}{' '}
            {visibleProducts.length === 1 ? 'pair' : 'pairs'}
          </p>
        </div>
      )}

      <div className="mt-6">
        {status === 'loading' && (
          <div
            className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4"
            aria-busy="true"
          >
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        )}

        {status === 'error' && (
          <div role="alert" className="py-16 text-center">
            <p className="font-serif text-2xl">
              We couldn't load the collection.
            </p>
            <p className="mt-2 text-ink/70">
              Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-6 rounded-md bg-ink px-6 py-2 text-sm font-medium text-ivory hover:bg-gold-dark"
            >
              Try again
            </button>
          </div>
        )}

        {status === 'success' && visibleProducts.length === 0 && (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl">No pairs match your filters.</p>
            <p className="mt-2 text-ink/70">
              Try a different search or clear the filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-md border border-ink px-6 py-2 text-sm font-medium hover:bg-ink hover:text-ivory"
            >
              Clear filters
            </button>
          </div>
        )}

        {status === 'success' && visibleProducts.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToBag={setSelectedProduct}
              />
            ))}
          </div>
        )}
      </div>

      {selectedProduct && (
        <SizePicker
          product={selectedProduct}
          onConfirm={handleSizeConfirm}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </section>
  );
}
