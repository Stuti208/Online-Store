export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="aspect-square rounded-md bg-stone-200" />
      <div className="mt-3 h-3 w-1/3 rounded bg-stone-200" />
      <div className="mt-2 h-5 w-3/4 rounded bg-stone-200" />
      <div className="mt-2 h-4 w-1/2 rounded bg-stone-200" />
    </div>
  );
}