"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { BodyType, Size } from "@/lib/catalog";
import { COMMUNES } from "@/lib/delivery";

export const RESERVATION_MS = 15 * 60 * 1000;

export type CartItem = {
  key: string; // slug|size
  slug: string;
  size: Size;
  qty: number;
  addedAt: number;
  /** Pour les pièces uniques : heure de fin de réservation */
  reservedUntil?: number;
};

export type Customer = {
  name: string;
  phone: string;
  commune: string;
  /** Ville de destination quand la commune est « Autre ville (expédition) » */
  city?: string;
  landmark: string;
  mode: "livraison" | "retrait";
};

export type OrderLine = { slug: string; name: string; size: Size; qty: number; price: number; liveCode: string };

export type OrderStatus = "envoyee" | "confirmee" | "en_route" | "livree" | "annulee";

export type Order = {
  /** Numéro donné par la base (A1001…) */
  id: string;
  /** Code secret de la page de suivi /suivi/<token> */
  trackingToken?: string;
  createdAt: number;
  lines: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  customer: Customer;
  status: OrderStatus;
};

type ShopState = {
  cart: CartItem[];
  favorites: string[];
  orders: Order[];
  customer: Customer;
  bodyType: BodyType;

  addToCart: (slug: string, size: Size, uniquePiece?: boolean) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  purgeExpired: (now: number) => void;
  clearCart: () => void;
  toggleFavorite: (slug: string) => void;
  setCustomer: (c: Partial<Customer>) => void;
  setBodyType: (b: BodyType) => void;
  addOrder: (o: Order) => void;
  setOrderStatuses: (statuses: Record<string, OrderStatus>) => void;
};

export const useShop = create<ShopState>()(
  persist(
    (set) => ({
      cart: [],
      favorites: [],
      orders: [],
      customer: { name: "", phone: "", commune: "Cocody", landmark: "", mode: "livraison" },
      bodyType: "moyenne",

      addToCart: (slug, size, uniquePiece) =>
        set((s) => {
          const key = `${slug}|${size}`;
          const now = Date.now();
          const existing = s.cart.find((i) => i.key === key);
          if (existing) {
            if (uniquePiece) return s;
            return {
              cart: s.cart.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i)),
            };
          }
          return {
            cart: [
              ...s.cart,
              {
                key,
                slug,
                size,
                qty: 1,
                addedAt: now,
                reservedUntil: uniquePiece ? now + RESERVATION_MS : undefined,
              },
            ],
          };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          cart: s.cart
            .map((i) => (i.key === key ? { ...i, qty: Math.max(0, Math.min(qty, 9)) } : i))
            .filter((i) => i.qty > 0),
        })),
      remove: (key) => set((s) => ({ cart: s.cart.filter((i) => i.key !== key) })),
      purgeExpired: (now) =>
        set((s) => ({
          cart: s.cart.filter((i) => !i.reservedUntil || i.reservedUntil > now),
        })),
      clearCart: () => set({ cart: [] }),
      toggleFavorite: (slug) =>
        set((s) => ({
          favorites: s.favorites.includes(slug)
            ? s.favorites.filter((f) => f !== slug)
            : [...s.favorites, slug],
        })),
      setCustomer: (c) => set((s) => ({ customer: { ...s.customer, ...c } })),
      setBodyType: (bodyType) => set({ bodyType }),
      addOrder: (o) => set((s) => ({ orders: [o, ...s.orders] })),
      setOrderStatuses: (statuses) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.trackingToken && statuses[o.trackingToken] ? { ...o, status: statuses[o.trackingToken] } : o,
          ),
        })),
    }),
    {
      name: "blanca-shop",
      storage: createJSONStorage(() => localStorage),
      version: 2,
      // v2 : plus de compte client ; anciennes commandes et panier conservés.
      migrate: (state) => {
        const { account: _drop, ...rest } = (state ?? {}) as Partial<ShopState> & { account?: unknown };
        void _drop;
        // Les anciennes zones (« Intérieur du pays »…) n'existent plus : on revient à Cocody.
        if (rest.customer && !COMMUNES.some((c) => c.name === rest.customer!.commune)) {
          rest.customer = { ...rest.customer, commune: "Cocody" };
        }
        return rest as ShopState;
      },
    },
  ),
);

/** Petit bus d'évènements pour l'animation « la tenue vole vers le panier ». */
type FlyState = {
  flights: { id: number; from: DOMRect; palette: [string, string, string] }[];
  launch: (from: DOMRect, palette: [string, string, string]) => void;
  land: (id: number) => void;
  bump: number;
};

let flightId = 0;
export const useFly = create<FlyState>()((set) => ({
  flights: [],
  bump: 0,
  launch: (from, palette) =>
    set((s) => ({ flights: [...s.flights, { id: ++flightId, from, palette }] })),
  land: (id) =>
    set((s) => ({ flights: s.flights.filter((f) => f.id !== id), bump: s.bump + 1 })),
}));
