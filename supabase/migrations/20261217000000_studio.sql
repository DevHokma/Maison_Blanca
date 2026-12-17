-- BLANCA Collection : Studio vendeuse (phase 3)
-- À coller dans Supabase > SQL Editor > Run (une seule fois), après 20261216000000_init.sql.

-- Annuler une commande et remettre les pièces en stock, en une seule transaction.
-- Appelée par la vendeuse connectée : security invoker, donc les règles RLS
-- (« vendeuse : commandes », « vendeuse : stock ») s'appliquent en plus du contrôle is_seller().
create or replace function public.cancel_order(p_order_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.is_seller() then
    raise exception 'interdit';
  end if;

  -- Une commande livrée ou déjà annulée ne bouge plus.
  update public.orders
     set status = 'annulee'
   where id = p_order_id
     and status in ('envoyee', 'confirmee', 'en_route');
  if not found then
    raise exception 'statut_invalide';
  end if;

  update public.product_stock s
     set quantity = s.quantity + x.qty
    from (
      select product_id, size, sum(qty)::integer as qty
        from public.order_lines
       where order_id = p_order_id and product_id is not null
       group by product_id, size
    ) x
   where s.product_id = x.product_id
     and s.size = x.size;
end;
$$;

revoke execute on function public.cancel_order(uuid) from public, anon;
grant execute on function public.cancel_order(uuid) to authenticated;
