"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { SIZES, type Product, type Size } from "@/lib/catalog";
import { fcfa } from "@/lib/format";

export function SizePills({
  product,
  value,
  onChange,
}: {
  product: Product;
  value: Size | null;
  onChange: (s: Size) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Taille">
      {SIZES.map((s) => {
        const left = product.stock[s] ?? 0;
        const disabled = left <= 0;
        const active = value === s;
        return (
          <motion.button
            key={s}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            whileTap={disabled ? undefined : { scale: 0.88 }}
            onClick={() => onChange(s)}
            className={`relative h-12 min-w-12 rounded-full border px-3 text-sm font-bold transition-colors duration-150 ${
              disabled
                ? "border-outline-soft/50 bg-surface-high text-outline line-through"
                : active
                  ? "border-wine-deep text-white"
                  : "border-outline-soft bg-white text-espresso"
            }`}
          >
            {active && (
              <motion.span
                layoutId={`size-${product.slug}`}
                className="absolute inset-0 rounded-full bg-wine-deep"
                transition={{ type: "spring", stiffness: 500, damping: 34 }}
              />
            )}
            <span className="relative">{s}</span>
            {!disabled && left === 1 && !product.uniquePiece && (
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-terracotta" />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

export function SizeSheet({
  product,
  open,
  value,
  onChange,
  onClose,
  onConfirm,
}: {
  product: Product | null;
  open: boolean;
  value: Size | null;
  onChange: (s: Size) => void;
  onClose: () => void;
  onConfirm: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <AnimatePresence>
      {open && product && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-50 bg-espresso/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            key="sheet"
            role="dialog"
            aria-label="Choisir une taille"
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md rounded-t-[28px] bg-ivory p-5 pb-[max(env(safe-area-inset-bottom),20px)] text-espresso"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => i.offset.y > 100 && onClose()}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-outline-soft" />
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs font-semibold text-terracotta-deep">CODE {product.liveCode}</p>
                <h3 className="font-serif text-xl font-semibold">{product.name}</h3>
                <p className="tabular mt-0.5 font-bold text-wine">{fcfa(product.price)}</p>
              </div>
              <button onClick={onClose} aria-label="Fermer" className="grid h-9 w-9 place-items-center rounded-full bg-surface">
                <X size={18} />
              </button>
            </div>
            <p className="mb-3 mt-5 text-sm font-bold">Choisis ta taille</p>
            <SizePills product={product} value={value} onChange={onChange} />
            <button
              type="button"
              disabled={!value}
              onClick={onConfirm}
              className="mt-6 w-full rounded-full bg-wine-deep py-4 text-[15px] font-bold text-white transition-opacity disabled:opacity-40"
            >
              {value ? `Ajouter la taille ${value}` : "Sélectionne une taille"}
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
