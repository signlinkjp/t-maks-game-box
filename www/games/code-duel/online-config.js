/* CODE DUEL — where the online duel finds its Realtime project.

   Both values come from Supabase → Project Settings → API. They are the public
   client values: the publishable key is meant to sit in an app, and the project
   only carries Realtime channels (no tables, no storage, nothing to read).

   The active project is `games-realtime` (`siivncidktbuyqwsjeqd`). It is a
   Realtime-only project, separate from Sign Link, and the live WebSocket test
   (`wss://<host>/realtime/v1/websocket?apikey=<key>&vsn=1.0.0`, join +
   broadcast) passes with this publishable key, so no legacy `anon` JWT is
   needed.

   `window.CODE_DUEL_ONLINE = { url, key }` before app.js starts overrides the
   project from the shell of a preview build, never from a player. With
   `{ off: true }` the build runs with no project at all: the online screens show
   the practice duel with the same rules and say so, which is how the UI tests
   stay socket-free. */

export const SUPABASE_URL = 'https://siivncidktbuyqwsjeqd.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_lrs0ilfAGmibFiiP4DHYaA_Bk7lgzuZ';

/* An override from the shell of a preview build, never from a player. */
function injected() {
  if (typeof window === 'undefined') return null;
  const value = window.CODE_DUEL_ONLINE;
  return value && typeof value === 'object' ? value : null;
}

export function onlineConfig() {
  const extra = injected();
  const url = (extra && extra.url) || SUPABASE_URL;
  const key = (extra && extra.key) || SUPABASE_ANON_KEY;
  const off = Boolean(extra && extra.off);
  const configured = !off && Boolean(url && key && /^https:\/\//.test(url) && String(key).length > 20);
  return { url, key, configured };
}

export function onlineConfigured() {
  return onlineConfig().configured;
}
