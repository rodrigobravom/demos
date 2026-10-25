import { deletePrefix } from "./storage/r2";
import { adminClient } from "./supabase/admin";

// Apaga todos os arquivos do usuário e depois o usuário; as tabelas apagam em cascata.
export async function deleteAccount(userId: string): Promise<void> {
  await deletePrefix(`originals/${userId}/`);
  await deletePrefix(`previews/${userId}/`);
  await deletePrefix(`uploads/${userId}/`);
  const { error } = await adminClient().auth.admin.deleteUser(userId);
  if (error) throw error;
}
