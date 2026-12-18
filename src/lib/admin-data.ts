import "server-only";
import { io } from "next/cache";
import { createAdminClient } from "./supabase/admin";
import { requireAdmin } from "./studio-server";

export type StudioAccount = {
  userId: string;
  name: string;
  phone: string | null;
  role: "admin" | "seller";
  active: boolean;
  mustChangePin: boolean;
  locked: boolean;
  isMe: boolean;
};

/** Comptes du Studio, pour le portail super admin. */
export async function listAccounts(): Promise<StudioAccount[]> {
  const me = await requireAdmin();
  const { data, error } = await createAdminClient()
    .from("sellers")
    .select("user_id, name, phone, role, active, must_change_pin, locked_until, created_at")
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Comptes illisibles : ${error.message}`);
  await io(); // l'heure se lit à la requête, jamais au pré-rendu
  const now = Date.now();
  return (data ?? []).map((s) => ({
    userId: s.user_id,
    name: s.name,
    phone: s.phone,
    role: s.role,
    active: s.active,
    mustChangePin: s.must_change_pin,
    locked: Boolean(s.locked_until && new Date(s.locked_until).getTime() > now),
    isMe: s.user_id === me.userId,
  }));
}
