import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import {
  MAX_QUANTITY,
  calculateTotals,
  formatINR,
  getSubtotal,
} from "../utils/pricing";
import { isExpired } from "../utils/coupons";

const STORAGE_KEY = "sole-bag";
const EMPTY_BAG = { items: [], coupon: null, notice: "" };

const BagContext = createContext(null);

const isSameLine = (a, b) => a.id === b.id && a.size === b.size;
const clampQuantity = (quantity) => Math.min(Math.max(quantity, 1), MAX_QUANTITY);

const isValidItem = (item) =>
  Boolean(item) &&
  Number.isInteger(item.id) &&
  typeof item.name === "string" &&
  Array.isArray(item.sizes) &&
  item.sizes.includes(item.size) &&
  Number.isInteger(item.quantity) &&
  item.quantity >= 1 &&
  item.quantity <= MAX_QUANTITY &&
  Number.isFinite(item.price) &&
  Number.isFinite(item.mrp);

const isValidCoupon = (coupon) =>
  Boolean(coupon) &&
  typeof coupon.code === "string" &&
  ["flat", "percent"].includes(coupon.type) &&
  Number.isFinite(coupon.value) &&
  Number.isFinite(coupon.minOrder) &&
  (coupon.maxDiscount === undefined || Number.isFinite(coupon.maxDiscount)) &&
  !Number.isNaN(Date.parse(coupon.expiresAt));


function dropInvalidCoupon(state) {
  const { coupon, items } = state;

  if (!coupon) return state;

  if (isExpired(coupon)) {
    return {
      ...state,
      coupon: null,
      notice: `Coupon ${coupon.code} has expired and was removed.`,
    };
  }

  if (getSubtotal(items) < coupon.minOrder) {
    return {
      ...state,
      coupon: null,
      notice: `Coupon ${coupon.code} was removed because your bag is below its ${formatINR(coupon.minOrder)} minimum.`,
    };
  }

  return state;
}


function loadBag() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || !Array.isArray(saved.items)) return EMPTY_BAG;

    return dropInvalidCoupon({
      items: saved.items.filter(isValidItem),
      coupon: isValidCoupon(saved.coupon) ? saved.coupon : null,
      notice: "",
    });
  } catch {
    return EMPTY_BAG;
  }
}


function addToItems(items, product, size) {
  const existing = items.find((item) =>
    isSameLine(item, { id: product.id, size })
  );

  if (existing) {
    return items.map((item) =>
      item === existing
        ? { ...item, quantity: clampQuantity(item.quantity + 1) }
        : item
    );
  }

  const { id, brand, name, image, price, mrp, sizes } = product;
  return [...items, { id, brand, name, image, price, mrp, sizes, size, quantity: 1 }];
}


function changeSize(items, line, newSize) {
  const moved = items.find((item) => isSameLine(item, line));

  if (!moved || newSize === moved.size || !moved.sizes.includes(newSize)) {
    return items;
  }

  const target = items.find((item) => isSameLine(item, { id: line.id, size: newSize }));

  if (!target) {
    return items.map((item) => (item === moved ? { ...item, size: newSize } : item));
  }

  return items
    .filter((item) => item !== moved)
    .map((item) =>
      item === target
        ? { ...item, quantity: clampQuantity(item.quantity + moved.quantity) }
        : item
    );
}


const updateItems = (state, items) =>
  dropInvalidCoupon({ ...state, items, notice: "" });


function bagReducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM":
      return updateItems(state, addToItems(state.items, action.product, action.size));
    case "REMOVE_ITEM":
      return updateItems(
        state,
        state.items.filter((item) => !isSameLine(item, action.line))
      );
    case "SET_QUANTITY":
      return updateItems(
        state,
        state.items.map((item) =>
          isSameLine(item, action.line)
            ? { ...item, quantity: clampQuantity(action.quantity) }
            : item
        )
      );
    case "CHANGE_SIZE":
      return updateItems(state, changeSize(state.items, action.line, action.size));
    case "APPLY_COUPON":
      return dropInvalidCoupon({ ...state, coupon: action.coupon, notice: "" });
    case "REMOVE_COUPON":
      return { ...state, coupon: null, notice: "" };
    case "CLEAR_BAG":
      return EMPTY_BAG;
    default:
      return state;
  }
}

export function BagProvider({ children }) {
  const [state, dispatch] = useReducer(bagReducer, null, loadBag);
  const { items, coupon } = state;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, coupon }));
    } catch {
      
    }
  }, [items, coupon]);

  const actions = useMemo(
    () => ({
      addItem: (product, size) => dispatch({ type: "ADD_ITEM", product, size }),
      removeItem: (line) => dispatch({ type: "REMOVE_ITEM", line }),
      setQuantity: (line, quantity) => dispatch({ type: "SET_QUANTITY", line, quantity }),
      changeSize: (line, size) => dispatch({ type: "CHANGE_SIZE", line, size }),
      applyCoupon: (newCoupon) => dispatch({ type: "APPLY_COUPON", coupon: newCoupon }),
      removeCoupon: () => dispatch({ type: "REMOVE_COUPON" }),
      clearBag: () => dispatch({ type: "CLEAR_BAG" }),
    }),
    []
  );

  const value = useMemo(
    () => ({
      ...state,
      itemCount: state.items.reduce((total, item) => total + item.quantity, 0),
      totals: calculateTotals(state.items, state.coupon),
      ...actions,
    }),
    [state, actions]
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export const useBag = () => useContext(BagContext);