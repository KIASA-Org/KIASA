import type { RealtimeClient } from "@supabase/supabase-js";

/** The parts of the realtime library's socket (Phoenix) this guard touches. */
type Socket = {
  conn: { readyState: number } | null;
  disconnecting: boolean;
  teardown: (done?: () => void, code?: number, reason?: string) => void;
  kiasaGuarded?: boolean;
};

const CONNECTING = 0;

/** Keeps the realtime library from closing a connection while it is still being made.
 *
 * The library tears down whatever connection it holds when its reconnect timer fires and when
 * the tab is shown again, even one still connecting. Each connection closed that way counts as
 * lost, so it schedules another reconnect, which closes the next one as it connects: a chain
 * that, on a slow line or with someone moving between windows, can go on long enough that a
 * channel never joins (Live sounds then said "Connecting…" for good). With this, a connection
 * on its way is left to finish; if it fails, the library hears so and tries again as usual.
 * Closing on purpose (disconnect: leaving, stopping) still closes it at once. */
export function keepConnecting<T extends RealtimeClient>(client: T): T {
  const socket = (client as unknown as { socketAdapter?: { socket?: Socket } }).socketAdapter?.socket;
  if (!socket || typeof socket.teardown !== "function" || socket.kiasaGuarded) return client;
  const teardown = socket.teardown.bind(socket);
  socket.teardown = (done, code, reason) => {
    if (socket.conn?.readyState === CONNECTING && !socket.disconnecting) return;
    return teardown(done, code, reason);
  };
  socket.kiasaGuarded = true;
  return client;
}
