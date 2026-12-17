-- BLANCA Collection : comptes Studio (téléphone + PIN) et rôle super admin
-- À coller dans Supabase > SQL Editor > Run (une seule fois), après 20261217000000_studio.sql.
--
-- Connexion : Supabase Auth avec un identifiant technique « <téléphone>@studio.blanca.invalid »
-- (jamais d'e-mail envoyé) et le PIN à 6 chiffres comme mot de passe.
-- Les comptes sont créés uniquement par le super admin (portail /studio/admin), jamais par inscription.

create type public.studio_role as enum ('admin', 'seller');

alter table public.sellers
  add column phone text unique check (phone ~ '^[0-9]{10}$'),
  add column role public.studio_role not null default 'seller',
  add column active boolean not null default true,
  add column must_change_pin boolean not null default true,
  add column failed_attempts integer not null default 0,
  add column locked_until timestamptz;

-- Un compte bloqué n'a plus aucun droit, même avec une session encore ouverte.
create or replace function public.is_seller()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.sellers where user_id = (select auth.uid()) and active);
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.sellers where user_id = (select auth.uid()) and active and role = 'admin');
$$;
grant execute on function public.is_admin() to authenticated;

-- Essai de connexion raté : +1, et blocage 15 min au 5e. Renvoie la fin du blocage (ou null).
-- Appelée par le serveur avec la clé secrète uniquement.
create or replace function public.seller_login_failed(p_user_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_until timestamptz;
begin
  update public.sellers
     set failed_attempts = case when failed_attempts + 1 >= 5 then 0 else failed_attempts + 1 end,
         locked_until    = case when failed_attempts + 1 >= 5 then now() + interval '15 minutes' else locked_until end
   where user_id = p_user_id
  returning locked_until into v_until;
  return case when v_until > now() then v_until else null end;
end;
$$;
revoke execute on function public.seller_login_failed(uuid) from public, anon, authenticated;
grant execute on function public.seller_login_failed(uuid) to service_role;
