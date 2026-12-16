-- BLANCA Collection : schéma initial
-- À coller dans Supabase > SQL Editor > Run (une seule fois), ou `supabase db push`.
--
-- Principes :
--   * Pas de compte client. Les commandes sont créées côté serveur (Server Action, clé secrète)
--     par la fonction place_order(), qui vérifie et décrémente le stock d'un seul coup.
--   * Suivi sans connexion : chaque commande a un tracking_token secret → page /suivi/<token>.
--   * La vendeuse se connecte (Supabase Auth, e-mail + mot de passe) ; elle est listée dans `sellers`.
--   * RLS activé partout. Le public ne lit que le catalogue publié.

-- ---------- Types ----------
create type public.body_type as enum ('fine', 'moyenne', 'ronde', 'grande');
create type public.size_code as enum ('S', 'M', 'L', 'XL', '2XL', '3XL', '4XL');
create type public.category as enum ('combinaisons', 'robes', 'ensembles');
create type public.order_status as enum ('envoyee', 'confirmee', 'en_route', 'livree', 'annulee');
create type public.delivery_mode as enum ('livraison', 'retrait');
create type public.zone_group as enum ('abidjan', 'autour', 'expedition');
create type public.image_status as enum ('pending', 'generated', 'validated', 'rejected');

-- ---------- Vendeuse ----------
create table public.sellers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null default 'BLANCA',
  created_at timestamptz not null default now()
);

create or replace function public.is_seller()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.sellers where user_id = (select auth.uid()));
$$;

-- ---------- Catalogue ----------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  price integer not null check (price > 0),             -- en FCFA
  category public.category not null,
  print text,                                            -- wax, bogolan, tie-dye…
  live_code text unique,                                 -- ex : R12
  fabric text,
  description text,
  palette text[] not null default '{}',                  -- 3 couleurs hex pour les visuels de secours
  unique_piece boolean not null default false,
  is_new boolean not null default false,
  tiktok_url text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_stock (
  product_id uuid not null references public.products (id) on delete cascade,
  size public.size_code not null,
  quantity integer not null default 0 check (quantity >= 0),
  primary key (product_id, size)
);

create table public.models (                            -- mannequins IA
  id uuid primary key default gen_random_uuid(),
  name text not null,
  body_type public.body_type not null,
  skin_tone text,
  image_url text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  body_type public.body_type,                            -- null = photo d'origine (buste, à plat…)
  model_id uuid references public.models (id) on delete set null,
  url text not null,
  status public.image_status not null default 'validated',
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index on public.product_images (product_id);

create table public.lives (
  id uuid primary key default gen_random_uuid(),
  title text not null,                                   -- ex : Live du 15 déc.
  starts_at timestamptz,
  is_on boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index lives_one_on on public.lives (is_on) where is_on;  -- un seul live actif

create table public.live_products (
  live_id uuid not null references public.lives (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  position integer not null default 0,
  primary key (live_id, product_id)
);

-- ---------- Livraison ----------
create table public.delivery_zones (
  name text primary key,
  fee integer not null check (fee >= 0),
  zone_group public.zone_group not null,
  position integer not null default 0,
  active boolean not null default true
);

insert into public.delivery_zones (name, fee, zone_group, position) values
  ('Abobo', 1000, 'abidjan', 1), ('Adjamé', 1000, 'abidjan', 2), ('Attécoubé', 1000, 'abidjan', 3),
  ('Cocody', 1000, 'abidjan', 4), ('Koumassi', 1000, 'abidjan', 5), ('Marcory', 1000, 'abidjan', 6),
  ('Plateau', 1000, 'abidjan', 7), ('Port-Bouët', 1000, 'abidjan', 8), ('Treichville', 1000, 'abidjan', 9),
  ('Yopougon', 1000, 'abidjan', 10),
  ('Anyama', 2000, 'autour', 20), ('Azito', 2000, 'autour', 21), ('Bingerville', 2000, 'autour', 22),
  ('Grand-Bassam', 2000, 'autour', 23), ('Songon', 2000, 'autour', 24),
  ('Autre ville (expédition)', 2000, 'expedition', 30);

-- ---------- Commandes ----------
create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('A' || nextval('public.order_number_seq')),  -- A1001, A1002…
  tracking_token text not null unique default left(replace(gen_random_uuid()::text, '-', ''), 16),
  customer_name text not null,
  phone text not null,                                   -- 10 chiffres, sans +225
  mode public.delivery_mode not null,
  commune text references public.delivery_zones (name),
  city text,                                             -- pour une expédition
  landmark text,
  subtotal integer not null,
  delivery_fee integer not null default 0,
  total integer not null,
  status public.order_status not null default 'envoyee',
  seller_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.orders (created_at desc);
create index on public.orders (status);

create table public.order_lines (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,                            -- copie au moment de la commande
  live_code text,
  size public.size_code not null,
  qty integer not null check (qty > 0),
  unit_price integer not null
);
create index on public.order_lines (order_id);

create table public.order_events (                      -- historique affiché sur la page de suivi
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  status public.order_status not null,
  created_at timestamptz not null default now()
);
create index on public.order_events (order_id);

-- Pièces uniques : réservation 15 min pendant que la cliente finit son panier
create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  size public.size_code not null,
  session_id text not null,
  expires_at timestamptz not null default now() + interval '15 minutes'
);
create index on public.reservations (product_id, size, expires_at);

-- ---------- Horodatage et historique ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();

create or replace function public.log_order_status()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.order_events (order_id, status) values (new.id, new.status);
  end if;
  return new;
end;
$$;
create trigger orders_log_status after insert or update of status on public.orders
  for each row execute function public.log_order_status();

-- ---------- Création d'une commande (appelée par le serveur avec la clé secrète) ----------
-- p_lines : [{ "product_id": "...", "size": "L", "qty": 1 }, …]
-- Les prix et frais viennent de la base, jamais du navigateur.
create or replace function public.place_order(
  p_customer_name text,
  p_phone text,
  p_mode public.delivery_mode,
  p_commune text,
  p_city text,
  p_landmark text,
  p_lines jsonb
)
returns table (order_id uuid, code text, tracking_token text, total integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
  v_line jsonb;
  v_product public.products%rowtype;
  v_size public.size_code;
  v_qty integer;
  v_subtotal integer := 0;
  v_fee integer := 0;
begin
  if jsonb_array_length(coalesce(p_lines, '[]'::jsonb)) = 0 then
    raise exception 'panier_vide';
  end if;

  if p_mode = 'livraison' then
    select fee into v_fee from public.delivery_zones where name = p_commune and active;
    if not found then
      raise exception 'zone_inconnue: %', p_commune;
    end if;
  end if;

  insert into public.orders (customer_name, phone, mode, commune, city, landmark, subtotal, delivery_fee, total)
  values (p_customer_name, p_phone, p_mode,
          case when p_mode = 'livraison' then p_commune end, p_city, p_landmark, 0, v_fee, v_fee)
  returning * into v_order;

  for v_line in select * from jsonb_array_elements(p_lines) loop
    v_size := (v_line ->> 'size')::public.size_code;
    v_qty := (v_line ->> 'qty')::integer;
    if v_qty is null or v_qty < 1 then
      raise exception 'quantite_invalide';
    end if;

    select * into v_product from public.products
      where id = (v_line ->> 'product_id')::uuid and published;
    if not found then
      raise exception 'produit_introuvable';
    end if;

    -- Décrément atomique : échoue si le stock ne suffit plus
    update public.product_stock
      set quantity = quantity - v_qty
      where product_id = v_product.id and size = v_size and quantity >= v_qty;
    if not found then
      raise exception 'rupture: % %', v_product.name, v_size;
    end if;

    insert into public.order_lines (order_id, product_id, product_name, live_code, size, qty, unit_price)
    values (v_order.id, v_product.id, v_product.name, v_product.live_code, v_size, v_qty, v_product.price);

    v_subtotal := v_subtotal + v_product.price * v_qty;
  end loop;

  update public.orders o
    set subtotal = v_subtotal, total = v_subtotal + v_fee
    where o.id = v_order.id;

  return query select v_order.id, v_order.code, v_order.tracking_token, v_subtotal + v_fee;
end;
$$;

-- ---------- Sécurité : RLS ----------
alter table public.sellers enable row level security;
alter table public.products enable row level security;
alter table public.product_stock enable row level security;
alter table public.models enable row level security;
alter table public.product_images enable row level security;
alter table public.lives enable row level security;
alter table public.live_products enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.orders enable row level security;
alter table public.order_lines enable row level security;
alter table public.order_events enable row level security;
alter table public.reservations enable row level security;

-- Lecture publique du catalogue publié
create policy "catalogue public" on public.products for select to anon, authenticated
  using (published or (select public.is_seller()));
create policy "stock public" on public.product_stock for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and (p.published or (select public.is_seller()))));
create policy "images publiques" on public.product_images for select to anon, authenticated
  using (status = 'validated' or (select public.is_seller()));
create policy "lives publics" on public.lives for select to anon, authenticated using (true);
create policy "live_products publics" on public.live_products for select to anon, authenticated using (true);
create policy "zones publiques" on public.delivery_zones for select to anon, authenticated using (active or (select public.is_seller()));

-- La vendeuse gère tout
create policy "vendeuse : elle-même" on public.sellers for select to authenticated using (user_id = (select auth.uid()));
create policy "vendeuse : produits" on public.products for all to authenticated using ((select public.is_seller())) with check ((select public.is_seller()));
create policy "vendeuse : stock" on public.product_stock for all to authenticated using ((select public.is_seller())) with check ((select public.is_seller()));
create policy "vendeuse : mannequins" on public.models for all to authenticated using ((select public.is_seller())) with check ((select public.is_seller()));
create policy "vendeuse : images" on public.product_images for all to authenticated using ((select public.is_seller())) with check ((select public.is_seller()));
create policy "vendeuse : lives" on public.lives for all to authenticated using ((select public.is_seller())) with check ((select public.is_seller()));
create policy "vendeuse : live_products" on public.live_products for all to authenticated using ((select public.is_seller())) with check ((select public.is_seller()));
create policy "vendeuse : zones" on public.delivery_zones for all to authenticated using ((select public.is_seller())) with check ((select public.is_seller()));
create policy "vendeuse : commandes" on public.orders for all to authenticated using ((select public.is_seller())) with check ((select public.is_seller()));
create policy "vendeuse : lignes" on public.order_lines for select to authenticated using ((select public.is_seller()));
create policy "vendeuse : historique" on public.order_events for select to authenticated using ((select public.is_seller()));
-- Aucune politique pour anon sur orders / order_lines / order_events / reservations :
-- la page de suivi et la création de commande passent par le serveur (clé secrète).

-- ---------- Droits (« Grant API access automatically » est décoché) ----------
grant usage on schema public to anon, authenticated, service_role;
grant select on public.products, public.product_stock, public.product_images, public.lives,
  public.live_products, public.delivery_zones to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

revoke execute on function public.place_order(text, text, public.delivery_mode, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(text, text, public.delivery_mode, text, text, text, jsonb) to service_role;
grant execute on function public.is_seller() to anon, authenticated;

-- ---------- Stockage des photos ----------
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
  on conflict (id) do nothing;
create policy "vendeuse : envoyer des photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_seller()));
create policy "vendeuse : modifier des photos" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_seller()));
create policy "vendeuse : supprimer des photos" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_seller()));

-- Après avoir créé le compte de la vendeuse (Authentication > Users > Add user), exécuter :
-- insert into public.sellers (user_id, name) select id, 'BLANCA' from auth.users where email = '<e-mail de la vendeuse>';
