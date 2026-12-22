"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Camera, Check, Loader2, Minus, Plus, Settings2, Star, Trash2, X } from "lucide-react";
import { PRINTS, SIZES, type Category, type CategoryInfo, type Print, type Size } from "@/lib/catalog";
import { deleteProduct, saveProduct } from "@/lib/studio-product-actions";
import { uploadProductPhoto } from "@/lib/upload-photo";
import type { StudioProduct } from "@/lib/studio-products-server";
import { TryOnPanel } from "./TryOnPanel";

/** Choix « Autre » : la vendeuse tape le nom d'une nouvelle catégorie. */
const NEW_CATEGORY = "__nouvelle__";
const MAX_PHOTOS = 8;

type Photo = { key: string; id?: string; url: string; uploading?: boolean };

const field =
  "mt-1.5 w-full rounded-xl border border-studio-line bg-studio-card px-4 py-3 text-base text-studio-text outline-none transition-colors placeholder:text-studio-muted/50 focus:border-studio-text";
const labelCls = "block text-sm font-semibold text-studio-muted";

function looksLikeTikTok(v: string) {
  return /^https:\/\/([a-z0-9-]+\.)*tiktok\.com\//i.test(v.trim());
}

export function ProductForm({
  product,
  categories,
  suggestedCode,
  tryOn = false,
}: {
  product?: StudioProduct;
  categories: CategoryInfo[];
  /** Nouvelle tenue : prochain code live libre, attribué automatiquement sauf si la vendeuse le change. */
  suggestedCode?: string;
  /** Essayage IA activé sur le site (`TRYON_ENABLED=1`). */
  tryOn?: boolean;
}) {
  const editing = Boolean(product);
  const [autoCode, setAutoCode] = useState(!product && Boolean(suggestedCode));
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);

  const [photos, setPhotos] = useState<Photo[]>(() => (product?.photos ?? []).map((p) => ({ key: p.id, id: p.id, url: p.url })));
  const [stock, setStock] = useState<Record<Size, number>>(
    () => product?.stock ?? (Object.fromEntries(SIZES.map((s) => [s, 0])) as Record<Size, number>),
  );
  const [category, setCategory] = useState<Category>(product?.category ?? categories[0]?.id ?? NEW_CATEGORY);
  const categoryChoices = [...categories, { id: NEW_CATEGORY, label: "+ Autre" }];
  const [print, setPrint] = useState<Print>(product?.print ?? "wax");
  const [tiktok, setTiktok] = useState(product?.tiktokUrl ?? "");
  const [flags, setFlags] = useState({
    unique_piece: product?.uniquePiece ?? false,
    is_new: product?.isNew ?? !editing,
    in_live: product?.inLive ?? false,
    published: product?.published ?? true,
  });

  const uploading = photos.some((p) => p.uploading);
  const totalStock = SIZES.reduce((a, s) => a + stock[s], 0);

  // Erreur sur un champ : on y fait défiler l'écran.
  useEffect(() => {
    if (!error?.field) return;
    formRef.current?.querySelector(`[data-field="${error.field}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [error]);

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const room = MAX_PHOTOS - photos.length;
    const picked = Array.from(files).slice(0, room);
    if (files.length > room) setError({ message: `${MAX_PHOTOS} photos maximum.`, field: "photos" });
    for (const file of picked) {
      const key = crypto.randomUUID();
      const preview = URL.createObjectURL(file);
      setPhotos((ps) => [...ps, { key, url: preview, uploading: true }]);
      uploadProductPhoto(file)
        .then((url) => setPhotos((ps) => ps.map((p) => (p.key === key ? { key, url } : p))))
        .catch((e: Error) => {
          setPhotos((ps) => ps.filter((p) => p.key !== key));
          setError({ message: e.message, field: "photos" });
        })
        .finally(() => URL.revokeObjectURL(preview));
    }
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (uploading) return setError({ message: "Attends la fin de l'envoi des photos.", field: "photos" });
    const fd = new FormData(e.currentTarget);
    fd.set("photos", JSON.stringify(photos.map(({ id, url }) => (id ? { id, url } : { url }))));
    setError(null);
    start(async () => {
      const res = await saveProduct(fd);
      if (res && !res.ok) setError({ message: res.error, field: res.field });
    });
  };

  return (
    <form ref={formRef} onSubmit={submit} className="flex min-h-dvh flex-col pb-32" noValidate>
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-studio-line/50 bg-studio/90 px-4 py-3 backdrop-blur-md">
        <Link
          href="/studio/tenues"
          aria-label="Retour aux tenues"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-studio-line text-studio-muted"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="min-w-0 leading-none">
          <p className="truncate font-serif text-[22px] font-bold">{editing ? product!.name : "Nouvelle tenue"}</p>
          <p className="mt-1 text-xs text-studio-muted">{editing ? "Modifier la fiche" : "Photo, infos, stock"}</p>
        </div>
      </header>

      {product && <input type="hidden" name="id" value={product.id} />}

      <main className="flex flex-col gap-6 px-4 pt-4">
        {/* ---------- Photos ---------- */}
        <section data-field="photos" aria-label="Photos de la tenue" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-lg font-semibold">Photos</h2>
            <span className="text-xs text-studio-muted">Sur buste ou à plat, bonne lumière</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <AnimatePresence initial={false}>
              {photos.map((p, i) => (
                <motion.div
                  key={p.key}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="relative aspect-[3/4] overflow-hidden rounded-xl bg-studio-high"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={`Photo ${i + 1}`} className={`h-full w-full object-cover ${p.uploading ? "opacity-50" : ""}`} />
                  {p.uploading && (
                    <span className="absolute inset-0 grid place-items-center">
                      <Loader2 size={22} className="animate-spin text-white" />
                    </span>
                  )}
                  {i === 0 && !p.uploading && (
                    <span className="absolute bottom-1.5 left-1.5 rounded-full bg-studio-accent px-2 py-0.5 text-[10px] font-bold text-studio-on-accent">
                      Principale
                    </span>
                  )}
                  {!p.uploading && (
                    <div className="absolute right-1 top-1 flex flex-col gap-1">
                      <button
                        type="button"
                        aria-label="Retirer la photo"
                        onClick={() => setPhotos((ps) => ps.filter((x) => x.key !== p.key))}
                        className="grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white"
                      >
                        <X size={15} />
                      </button>
                      {i > 0 && (
                        <button
                          type="button"
                          aria-label="Mettre en photo principale"
                          onClick={() => setPhotos((ps) => [p, ...ps.filter((x) => x.key !== p.key)])}
                          className="grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white"
                        >
                          <Star size={15} />
                        </button>
                      )}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {photos.length < MAX_PHOTOS && (
              <label className="flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-studio-line text-center text-xs font-semibold text-studio-muted">
                <Camera size={24} className="text-studio-text" />
                Caméra
                <br />
                ou galerie
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
          </div>
          {photos.length === 0 && (
            <p className="text-xs text-studio-muted">Sans photo, la boutique affiche un dessin aux couleurs du motif.</p>
          )}
        </section>

        {/* ---------- Essayage IA (tenue déjà enregistrée) ---------- */}
        {product && tryOn && (
          <TryOnPanel
            productId={product.id}
            photos={product.tryOns}
            hasSavedPhotos={product.photos.length > 0}
            photosChanged={photos.length !== product.photos.length || photos.some((p, i) => p.id !== product.photos[i]?.id)}
          />
        )}

        {/* ---------- Infos ---------- */}
        <section aria-label="Infos de la tenue" className="flex flex-col gap-4">
          <h2 className="font-serif text-lg font-semibold">Infos</h2>
          <label className={labelCls} data-field="name">
            Nom de la tenue
            <input name="name" required maxLength={80} defaultValue={product?.name} placeholder="Combinaison Wax Terracotta" className={field} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelCls} data-field="price">
              Prix (FCFA)
              <input
                name="price"
                inputMode="numeric"
                required
                defaultValue={product?.price}
                placeholder="14000"
                className={`${field} tabular`}
              />
            </label>
            {autoCode ? (
              // Nouvelle tenue : code attribué tout seul à l'enregistrement (le prochain libre).
              <div className={labelCls} data-field="live_code">
                Code live
                <input type="hidden" name="live_code_auto" value="1" />
                <div className="mt-1.5 flex items-center justify-between rounded-xl bg-studio-high py-1.5 pl-4 pr-1.5">
                  <span className="font-mono text-base font-semibold text-studio-text">{suggestedCode}</span>
                  <button
                    type="button"
                    onClick={() => setAutoCode(false)}
                    className="rounded-full px-3 py-2 text-xs font-semibold text-studio-muted underline-offset-4 hover:underline"
                  >
                    Changer
                  </button>
                </div>
                <span className="mt-1 block text-xs font-normal">Automatique</span>
              </div>
            ) : (
              <label className={labelCls} data-field="live_code">
                Code live
                <input
                  name="live_code"
                  maxLength={8}
                  autoCapitalize="characters"
                  autoFocus={!editing}
                  defaultValue={product?.liveCode ?? suggestedCode}
                  placeholder="Ex. R20"
                  className={`${field} font-mono uppercase`}
                />
              </label>
            )}
          </div>

          <fieldset data-field="category">
            <legend className={labelCls}>Catégorie</legend>
            <input type="hidden" name="category" value={category} />
            <Chips choices={categoryChoices} value={category} onChange={setCategory} />
            <AnimatePresence initial={false}>
              {category === NEW_CATEGORY && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                >
                  <input
                    name="category_new"
                    aria-label="Nom de la nouvelle catégorie"
                    maxLength={30}
                    autoFocus={categories.length > 0}
                    placeholder="Nouvelle catégorie (ex : Robes courtes)"
                    className={field}
                  />
                </motion.div>
              )}
            </AnimatePresence>
            <Link
              href="/studio/reglages#categories"
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-studio-muted underline-offset-4 hover:underline"
            >
              <Settings2 size={13} /> Renommer ou supprimer des catégories
            </Link>
          </fieldset>
          <fieldset data-field="print">
            <legend className={labelCls}>Motif</legend>
            <input type="hidden" name="print" value={print} />
            <Chips choices={PRINTS} value={print} onChange={setPrint} />
          </fieldset>

          <label className={labelCls}>
            Tissu <span className="font-normal">(facultatif)</span>
            <input name="fabric" maxLength={80} defaultValue={product?.fabric} placeholder="Wax 100 % coton" className={field} />
          </label>
          <label className={labelCls}>
            Description <span className="font-normal">(facultatif)</span>
            <textarea
              name="description"
              rows={3}
              maxLength={800}
              defaultValue={product?.description}
              placeholder="Coupe, longueur, conseils d'entretien…"
              className={`${field} resize-none`}
            />
          </label>
        </section>

        {/* ---------- Stock ---------- */}
        <section data-field="stock" aria-label="Stock par taille" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-lg font-semibold">Stock par taille</h2>
            <span className="text-sm text-studio-muted">
              Total <b className="tabular text-studio-text">{totalStock}</b>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SIZES.map((s) => (
              <div key={s} className="flex items-center justify-between rounded-xl border border-studio-line/60 bg-studio-card py-1.5 pl-4 pr-1.5">
                <span className="font-mono font-semibold">{s}</span>
                <input type="hidden" name={`stock_${s}`} value={stock[s]} />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Retirer une pièce en ${s}`}
                    disabled={stock[s] === 0}
                    onClick={() => setStock((st) => ({ ...st, [s]: Math.max(0, st[s] - 1) }))}
                    className="grid h-9 w-9 place-items-center rounded-full bg-studio-high disabled:opacity-30"
                  >
                    <Minus size={15} />
                  </button>
                  <motion.span
                    key={stock[s]}
                    initial={{ scale: 1.3, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`w-7 text-center font-mono font-semibold tabular ${stock[s] === 0 ? "text-studio-muted/60" : ""}`}
                  >
                    {stock[s]}
                  </motion.span>
                  <button
                    type="button"
                    aria-label={`Ajouter une pièce en ${s}`}
                    onClick={() => setStock((st) => ({ ...st, [s]: Math.min(999, st[s] + 1) }))}
                    className="grid h-9 w-9 place-items-center rounded-full bg-studio-accent text-studio-on-accent"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- TikTok ---------- */}
        <section aria-label="Lien TikTok" className="flex flex-col gap-2">
          <label className={labelCls} data-field="tiktok_url">
            Lien de la vidéo TikTok <span className="font-normal">(facultatif)</span>
            <input
              name="tiktok_url"
              type="url"
              inputMode="url"
              value={tiktok}
              onChange={(e) => setTiktok(e.target.value)}
              placeholder="https://www.tiktok.com/@blanca_collection/video/…"
              className={field}
            />
          </label>
          {looksLikeTikTok(tiktok) && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-whatsapp">
              <Check size={14} /> Badge « Vue en vidéo » activé sur la fiche
            </p>
          )}
        </section>

        {/* ---------- Réglages ---------- */}
        <section aria-label="Réglages" className="flex flex-col divide-y divide-studio-line/40 rounded-2xl border border-studio-line/50 bg-studio-card">
          <Toggle name="published" label="Visible dans la boutique" hint="Décoche pour garder la tenue en brouillon." flags={flags} setFlags={setFlags} />
          <Toggle name="in_live" label="Dans le live du jour" hint="Elle apparaît dans « Live du jour » côté boutique." flags={flags} setFlags={setFlags} />
          <Toggle name="is_new" label="Nouveauté" hint="Badge « Nouveau » sur la carte." flags={flags} setFlags={setFlags} />
          <Toggle name="unique_piece" label="Pièce unique" hint="Un seul exemplaire : 1 pièce dans une seule taille." flags={flags} setFlags={setFlags} />
        </section>

        {product && <DeleteButton productId={product.id} />}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-studio-line/60 bg-studio/95 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-md flex-col gap-2">
          <AnimatePresence>
            {error && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-xl bg-studio-error/15 px-4 py-2.5 text-sm font-semibold text-studio-error"
              >
                {error.message}
              </motion.p>
            )}
          </AnimatePresence>
          <button
            type="submit"
            disabled={pending || uploading}
            className="flex items-center justify-center gap-2 rounded-full bg-studio-accent py-4 font-bold text-studio-on-accent disabled:opacity-70"
          >
            {(pending || uploading) && <Loader2 size={18} className="animate-spin" />}
            {uploading ? "Envoi des photos…" : pending ? "Enregistrement…" : editing ? "Enregistrer" : flags.published ? "Publier la tenue" : "Enregistrer le brouillon"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Chips<T extends string>({ choices, value, onChange }: { choices: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-2">
      {choices.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={c.id === value}
          onClick={() => onChange(c.id)}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            c.id === value ? "bg-studio-accent text-studio-on-accent" : "border border-studio-line/60 bg-studio-card text-studio-text"
          }`}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

type Flags = { unique_piece: boolean; is_new: boolean; in_live: boolean; published: boolean };

function Toggle({
  name,
  label,
  hint,
  flags,
  setFlags,
}: {
  name: keyof Flags;
  label: string;
  hint: string;
  flags: Flags;
  setFlags: React.Dispatch<React.SetStateAction<Flags>>;
}) {
  const on = flags[name];
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
      <div className="min-w-0">
        <p className="font-semibold">{label}</p>
        <p className="text-xs text-studio-muted">{hint}</p>
      </div>
      {on && <input type="hidden" name={name} value="on" />}
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => setFlags((f) => ({ ...f, [name]: !f[name] }))}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${on ? "bg-studio-accent" : "bg-studio-highest"}`}
      >
        <motion.span
          className={`absolute left-1 top-1 h-6 w-6 rounded-full shadow bg-white`}
          animate={{ x: on ? 24 : 0 }}
          transition={{ type: "spring", stiffness: 600, damping: 34 }}
        />
      </button>
    </div>
  );
}

function DeleteButton({ productId }: { productId: string }) {
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!confirm) return;
    const id = window.setTimeout(() => setConfirm(false), 4000);
    return () => window.clearTimeout(id);
  }, [confirm]);

  return (
    <div className="flex flex-col gap-2 pt-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm) return setConfirm(true);
          start(async () => {
            const res = await deleteProduct(productId);
            if (res && !res.ok) setError(res.error);
          });
        }}
        className={`flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition-colors ${
          confirm ? "bg-studio-error text-white" : "border border-studio-error/50 text-studio-error"
        }`}
      >
        {pending ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
        {confirm ? "Appuie encore pour supprimer définitivement" : "Supprimer la tenue"}
      </button>
      {error && <p role="alert" className="text-center text-sm text-studio-error">{error}</p>}
      <p className="text-center text-xs text-studio-muted/80">Les commandes déjà passées gardent le nom et le prix.</p>
    </div>
  );
}
