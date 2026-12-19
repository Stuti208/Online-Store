async function getJson(url, signal) {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Request failed: ${url}`);
  }

  return response.json();
}

export const fetchProducts = (signal) => getJson("/products.json", signal);
export const fetchCoupons = (signal) => getJson("/coupons.json", signal);