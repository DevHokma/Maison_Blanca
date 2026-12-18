-- BLANCA Collection : réglages du Studio (catégories libres, zones de livraison)
-- et limite d'essais sur « Retrouver ma commande » et sur les commandes.
-- À coller dans Supabase > SQL Editor, puis « Run ». Sans danger si on le relance.

-- ---------- Catégories créées par la vendeuse ----------
create table if not exists public.categories (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 40),
  label text not null check (char_length(label) between 2 and 30),
  position integer not null default 0,
  created_at timestamptz not null default now()
);

insert into public.categories (slug, label, position) values
  ('combinaisons', 'Combinaisons', 1),
  ('robes', 'Robes longues', 2),
  ('ensembles', 'Ensembles', 3)
on conflict (slug) do nothing;

-- La colonne passe d'une liste figée (enum) à une référence vers la table.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'products' and column_name = 'category' and udt_name = 'category'
  ) then
    alter table public.products alter column category type text using category::text;
    alter table public.products
      add constraint products_category_fkey foreign key (category)
      references public.categories (slug) on update cascade on delete restrict;
    drop type public.category;
  end if;
end $$;

create index if not exists products_category_idx on public.products (category);

alter table public.categories enable row level security;
drop policy if exists "catégories publiques" on public.categories;
create policy "catégories publiques" on public.categories for select to anon, authenticated using (true);
drop policy if exists "vendeuse : catégories" on public.categories;
create policy "vendeuse : catégories" on public.categories for all to authenticated
  using ((select public.is_seller())) with check ((select public.is_seller()));

grant select on public.categories to anon;
grant select, insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;

-- ---------- Zones de livraison : frais plafonnés ----------
alter table public.delivery_zones drop constraint if exists delivery_zones_fee_max;
alter table public.delivery_zones add constraint delivery_zones_fee_max check (fee <= 100000);
alter table public.delivery_zones drop constraint if exists delivery_zones_name_len;
alter table public.delivery_zones add constraint delivery_zones_name_len check (char_length(name) between 2 and 40);

-- ---------- Limite d'essais ----------
-- Une ligne par essai. Pas d'adresse IP en clair : le serveur n'envoie qu'une empreinte.
create table if not exists public.rate_limits (
  id bigint generated always as identity primary key,
  key text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_limits_key_idx on public.rate_limits (key, created_at);
create index if not exists rate_limits_created_idx on public.rate_limits (created_at);

-- Aucune politique : seul le serveur (clé secrète) y touche.
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;
grant all on public.rate_limits to service_role;

-- Compte l'essai et dit s'il est permis : false si `p_key` a déjà fait `p_max` essais
-- dans les `p_window_seconds` dernières secondes (l'essai refusé n'est pas compté).
create or replace function public.rate_limit_hit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_count integer;
begin
  -- Un verrou par clé : deux requêtes simultanées ne passent pas toutes les deux.
  perform pg_advisory_xact_lock(hashtext(p_key));

  delete from public.rate_limits where created_at < now() - interval '1 day';

  select count(*) into v_count from public.rate_limits
    where key = p_key and created_at > now() - make_interval(secs => p_window_seconds);
  if v_count >= p_max then
    return false;
  end if;

  insert into public.rate_limits (key) values (p_key);
  return true;
end;
$$;

revoke execute on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;
