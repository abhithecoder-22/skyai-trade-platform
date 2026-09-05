"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  currency: string;
  originCountry: string;
  hsCode?: string;
  sellerId: string;
  quantity: number;
}

interface AddItemResult {
  ok: boolean;
  error?: string;
}

interface CartContextValue {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => AddItemResult;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "skyai_cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // ignore — a private window or blocked storage just starts with an empty cart
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  // Single-seller-per-checkout, matching the MVP scope: adding a product from
  // a different seller than what's already in the cart is refused, not merged.
  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1): AddItemResult => {
      if (items.length > 0 && items[0].sellerId !== item.sellerId) {
        return {
          ok: false,
          error: "Your cart already has items from a different seller. Clear your cart first to add this product.",
        };
      }
      setItems((current) => {
        const existing = current.find((i) => i.productId === item.productId);
        if (existing) {
          return current.map((i) => (i.productId === item.productId ? { ...i, quantity: i.quantity + quantity } : i));
        }
        return [...current, { ...item, quantity }];
      });
      return { ok: true };
    },
    [items]
  );

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((i) => i.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((current) => current.map((i) => (i.productId === productId ? { ...i, quantity: Math.max(1, quantity) } : i)));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clear }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
