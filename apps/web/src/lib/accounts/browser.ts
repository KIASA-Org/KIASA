import { createBrowserClient } from "@supabase/ssr";
import { keepConnecting } from "@/lib/realtime-guard";

/** Supabase in the browser, as the signed-in visitor (their session is in the
 * cookies the server set). Only used to hear about changes as they happen; it
 * holds no secret, and what it may read is decided by the database's rules.
 * Its realtime connection is kept from closing itself while it connects (keepConnecting). */
export const browserClient = (url: string, key: string) => {
  const client = createBrowserClient(url, key);
  keepConnecting(client.realtime);
  return client;
};
