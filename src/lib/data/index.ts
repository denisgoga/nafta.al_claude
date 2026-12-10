import "server-only";
import { FileStore } from "./file-store";
import type { Store } from "./store";
import { SupabaseStore } from "./supabase-store";

let store: Store | undefined;

export function getStore(): Store {
  if (!store) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    store = url && key ? new SupabaseStore(url, key) : new FileStore();
  }
  return store;
}
