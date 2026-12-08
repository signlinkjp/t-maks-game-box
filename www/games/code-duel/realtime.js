/* CODE DUEL — the online wire.

   This is the only file in the app that opens a socket. It speaks the
   Supabase Realtime protocol (Phoenix channels over one WebSocket) and uses
   just two of its parts:

     broadcast  a small JSON message on a channel, delivered to everyone joined
     presence   who is on the channel right now (role, ready, spec)

   No database table, no access policy, no Edge Function and no auth account
   are needed: a room is a channel name, and the duel itself is the message
   list in online.js. If the URL or the anon key is missing the app never comes
   here and the practice duel takes over.

   The dependency is one browser API (WebSocket) and nothing else, so the app
   still ships without a bundled SDK. */

export function realtimeUrl(baseUrl, anonKey) {
  const url = new URL(baseUrl);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.pathname = '/realtime/v1/websocket';
  url.search = `?apikey=${encodeURIComponent(anonKey)}&vsn=1.0.0`;
  return url.toString();
}

/* Presence arrives as {key: {metas: [...]}} and is easier to read as a list. */
export function presenceMembers(state = {}) {
  const members = [];
  for (const [key, value] of Object.entries(state || {})) {
    const metas = Array.isArray(value && value.metas) ? value.metas : [];
    for (const meta of metas) members.push({ key, ...meta });
  }
  return members;
}

/* Can this page reach the project over plain HTTP?

   The socket and HTTP leave a WKWebView by different paths: a page whose socket
   sits at CONNECTING can still fetch from the same host. Asking both and
   printing both is what turns "接続できません" into a diagnosis — `HTTP ok` with
   a socket that never opens is the phone's WebSocket subsystem, `HTTP ng` is
   the network or the project. A HEAD in `no-cors` mode keeps this a
   reachability probe and never carries a body. */
export async function probeReachable(baseUrl, { fetchImpl = typeof fetch === 'function' ? fetch : null } = {}) {
  const url = String(baseUrl || '').replace(/\/+$/, '');
  if (!fetchImpl || !url) return '';
  try {
    await fetchImpl(`${url}/realtime/v1/websocket`, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' });
    return 'ok';
  } catch {
    return 'ng';
  }
}

const HEARTBEAT_MS = 25000;
const MAX_RETRY_MS = 15000;

/* A socket that never reaches OPEN is not "still trying". iOS (WKWebView) can
   leave a WebSocket at CONNECTING for ever with no `open`, no `error` and no
   `close`: HTTP from the same page keeps working, and the only thing that
   clears it is a fresh page. Waiting on it is what a phone did for ever, so a
   socket that is still CONNECTING after this long is dropped and re-dialled. */
const CONNECT_TIMEOUT_MS = 5000;
/* A join that got no reply on an OPEN socket: send it once more, then say so. */
const JOIN_TIMEOUT_MS = 7000;
/* How many fresh dials may time out in a row before the wire is called wedged. */
const WEDGE_DIALS = 3;

export class RealtimeClient {
  constructor({
    url,
    key,
    WebSocketImpl = typeof WebSocket !== 'undefined' ? WebSocket : null,
    schedule = setTimeout,
    clear = clearTimeout,
    random = Math.random,
    now = () => Date.now(),
  } = {}) {
    this.url = url;
    this.key = key;
    this.WebSocketImpl = WebSocketImpl;
    this.schedule = schedule;
    this.clear = clear;
    this.random = random;
    this.now = now;
    this.socket = null;
    this.topics = new Map();
    this.status = 'idle';
    this.closed = false;
    this.ref = 0;
    this.retry = 0;
    this.heartbeatId = null;
    this.retryId = null;
    this.clientId = `dcd${Math.floor(random() * 1e9).toString(36)}`;
    this.onStatus = null;
    /* When the last frame came in, and the last thing that went wrong. The
       online screens read both to say whether the wire is really working. */
    this.lastFrameAt = 0;
    this.lastError = '';
    /* What the wire has actually done, for the diagnostic line and for the
       recovery the app runs when the socket never opens. */
    this.connectingSince = 0;
    this.openedAt = 0;
    this.dials = 0;
    this.stuckDials = 0;
    this.wedged = false;
    this.sent = 0;
    this.received = 0;
  }

  /* One line about the wire, for the screen. Never a promise, never a guess:
     every field here comes from an event the socket really delivered. */
  step() {
    const socket = this.socket;
    const readyState = socket ? socket.readyState : -1;
    const state = readyState === 0
      ? 'connecting'
      : readyState === 1
        ? 'open'
        : readyState > 1
          ? 'closed'
          : this.retryId
            ? 'redial'
            : 'none';
    const joined = [...this.topics.values()].some((entry) => entry.joined);
    return {
      state,
      readyState,
      joined,
      dials: this.dials,
      stuck: this.stuckDials,
      wedged: this.wedged,
      sent: this.sent,
      received: this.received,
      lastError: this.lastError,
    };
  }

  connect() {
    if (this.socket && (this.socket.readyState === 0 || this.socket.readyState === 1)) return;
    if (!this.WebSocketImpl) {
      this.setStatus('unavailable');
      return;
    }
    this.closed = false;
    this.setStatus(this.status === 'reconnecting' ? 'reconnecting' : 'connecting');
    let socket;
    try {
      socket = new this.WebSocketImpl(realtimeUrl(this.url, this.key));
    } catch (error) {
      /* The constructor itself refused the URL; name it. */
      this.lastError = `ws-new: ${(error && error.message) || 'refused'}`;
      this.setStatus('error');
      this.scheduleReconnect();
      return;
    }
    this.socket = socket;
    this.dials += 1;
    this.connectingSince = this.now();
    socket.onopen = () => {
      if (this.socket !== socket) return;
      this.retry = 0;
      this.stuckDials = 0;
      this.wedged = false;
      this.connectingSince = 0;
      this.openedAt = this.now();
      this.lastFrameAt = this.now();
      this.lastError = '';
      this.setStatus('open');
      this.startHeartbeat();
      for (const name of this.topics.keys()) {
        const entry = this.topics.get(name);
        /* A new socket gets one join retry of its own. */
        if (entry) entry.joinRetried = false;
        this.sendJoin(name);
      }
    };
    socket.onmessage = (event) => {
      if (this.socket !== socket) return;
      this.handleMessage(event && event.data);
    };
    socket.onerror = (event) => {
      if (this.socket !== socket) return;
      /* Safari hands over a bare Event here; anything on it is worth keeping. */
      const detail = event && (event.message || event.type);
      this.lastError = detail ? `ws-error: ${detail}` : 'ws-error';
      this.setStatus('error');
    };
    socket.onclose = (event) => {
      /* A socket the wire already dropped (cycle, close) is not news: its close
         must not overwrite the reason that got it dropped. */
      if (this.socket !== socket) return;
      const code = event && typeof event.code === 'number' ? event.code : '?';
      const reason = event && event.reason ? ` ${event.reason}` : '';
      const clean = event && event.wasClean === false ? ' unclean' : '';
      this.lastError = `ws-close ${code}${reason}${clean}`.trim();
      this.socket = null;
      this.connectingSince = 0;
      this.stopHeartbeat();
      if (this.closed) return;
      this.setStatus('reconnecting');
      this.scheduleReconnect();
    };
  }

  scheduleReconnect() {
    if (this.closed) return;
    const step = Math.min(MAX_RETRY_MS, 500 * 2 ** this.retry);
    const wait = Math.round(step * (0.75 + this.random() * 0.5));
    this.retry += 1;
    if (this.retryId) this.clear(this.retryId);
    this.retryId = this.schedule(() => {
      this.retryId = null;
      this.connect();
    }, wait);
    this.setStatus('reconnecting');
  }

  setStatus(status) {
    if (this.status === status) return;
    this.status = status;
    if (this.onStatus) this.onStatus(status);
    for (const entry of this.topics.values()) {
      if (entry.handlers && entry.handlers.onStatus) entry.handlers.onStatus(status);
    }
  }

  /* Drop the socket and dial again: the wire is not carrying anything. */
  cycle(reason) {
    const socket = this.socket;
    this.socket = null;
    this.connectingSince = 0;
    this.stopHeartbeat();
    this.lastError = reason;
    /* Three dials in a row that never opened: the page's socket is wedged, and
       no amount of re-dialling will help. The app reloads the page. A socket
       dropped for any other reason (a wake, a room that closed) says nothing
       about the next one. */
    if (reason === 'stalled' || String(reason).startsWith('ws-connecting')) {
      this.stuckDials += 1;
      this.wedged = this.stuckDials >= WEDGE_DIALS;
    }
    if (socket && socket.readyState <= 1) {
      try {
        socket.close();
      } catch {
        /* already gone */
      }
    }
    this.setStatus('reconnecting');
    this.scheduleReconnect();
  }

  /* Is this wire still carrying anything?

     A phone that was in the background comes back with a socket that can read
     OPEN while nothing travels through it, and a socket the room closed looks
     the same to the app from the outside. The online screens call this once a
     second: a socket that is gone is re-dialled at once, and 'open' with no
     frame for two heartbeats counts as dead. Returns false when it had to fix
     something. */
  checkAlive(now = this.now()) {
    if (this.closed) return false;
    const socket = this.socket;
    if (!socket) {
      /* A reconnect may already be waiting its turn; never short-circuit the
         backoff into a redial every second. */
      if (!this.retryId) this.connect();
      return false;
    }
    if (socket.readyState === 0) {
      /* A socket that has been CONNECTING for seconds has already failed; on a
         phone it can sit here for ever, silently. Drop it and dial again. */
      const waited = this.connectingSince ? now - this.connectingSince : 0;
      if (waited > CONNECT_TIMEOUT_MS) {
        this.lastError = `ws-connecting ${Math.round(waited / 1000)}s`;
        this.cycle(this.lastError);
        return false;
      }
      return true;
    }
    if (socket.readyState === 1) this.checkJoin(now);
    if (socket.readyState > 1) {
      this.socket = null;
      this.stopHeartbeat();
      this.scheduleReconnect();
      return false;
    }
    if (now - (this.lastFrameAt || now) > HEARTBEAT_MS * 2 + 5000) {
      this.cycle('stalled');
      return false;
    }
    return true;
  }

  /* Coming back to the foreground after the phone froze the WebView: keep a
     wire that has spoken within the last heartbeat, replace anything older. */
  wake(now = this.now()) {
    if (this.closed) return false;
    if (!this.socket) {
      if (!this.retryId) this.connect();
      return false;
    }
    if (now - (this.lastFrameAt || 0) < HEARTBEAT_MS) return true;
    this.cycle('wake');
    return false;
  }

  /* An OPEN socket that never answered its join: send the join once more, then
     put the silence where the screen can read it. */
  checkJoin(now = this.now()) {
    if (!this.openedAt) return;
    for (const [name, entry] of this.topics) {
      if (entry.joined) continue;
      /* Silence is measured from this channel's own join, not from the socket:
         a quick match opens its pair channel on a socket that has been up for a
         while. */
      const since = entry.joinSentAt || this.openedAt;
      const waited = now - since;
      if (entry.joinRetried !== true && waited > JOIN_TIMEOUT_MS) {
        entry.joinRetried = true;
        this.sendJoin(name);
        continue;
      }
      if (waited > JOIN_TIMEOUT_MS * 2) {
        entry.lastError = entry.lastError || 'join-silent';
        this.lastError = entry.lastError;
        if (entry.handlers.onStatus) entry.handlers.onStatus('error');
      }
    }
  }

  startHeartbeat() {
    this.stopHeartbeat();
    const beat = () => {
      this.sendRaw({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: `hb${(this.ref += 1)}` });
      this.heartbeatId = this.schedule(beat, HEARTBEAT_MS);
    };
    this.heartbeatId = this.schedule(beat, HEARTBEAT_MS);
  }

  stopHeartbeat() {
    if (this.heartbeatId) this.clear(this.heartbeatId);
    this.heartbeatId = null;
  }

  subscribe(name, handlers = {}) {
    if (this.topics.has(name)) {
      const existing = this.topics.get(name);
      existing.handlers = handlers;
      return name;
    }
    this.topics.set(name, { handlers, joined: false, joinRef: String((this.ref += 1)), presence: {} });
    if (this.socket && this.socket.readyState === 1) this.sendJoin(name);
    else this.connect();
    return name;
  }

  sendJoin(name) {
    const entry = this.topics.get(name);
    if (!entry) return;
    entry.joined = false;
    entry.tracked = null;
    entry.joinSentAt = this.now();
    this.sendRaw({
      topic: `realtime:${name}`,
      event: 'phx_join',
      payload: {
        /* The same access token ICE WOLF sends. It is optional for a public
           channel, but it costs one short string and matches the client that
           is known to join from a phone. */
        access_token: this.key,
        config: {
          broadcast: { ack: false, self: false },
          /* `enabled: true` is what makes the room share presence at all. Without
             it Realtime keeps the key registered but sends the client nothing but
             its own presence, so no presence_state / presence_diff ever reaches
             the other side and a host waits for a guest that already arrived. */
          presence: { key: this.clientId, enabled: true },
          postgres_changes: [],
        },
      },
      ref: entry.joinRef,
      join_ref: entry.joinRef,
    });
  }

  broadcast(name, event, payload) {
    const entry = this.topics.get(name);
    if (!entry) return false;
    this.sendRaw({
      topic: `realtime:${name}`,
      event: 'broadcast',
      payload: { type: 'broadcast', event, payload },
      ref: null,
      join_ref: entry.joinRef,
    });
    return true;
  }

  /* Supabase reads the presence metadata from a `track` message. */
  track(name, meta) {
    const entry = this.topics.get(name);
    if (!entry) return false;
    const body = JSON.stringify(meta || {});
    /* Realtime rate-limits presence per client and closes the channel of a
       client that keeps repeating itself, so the same metadata is only sent
       once per join. */
    if (entry.tracked === body) return true;
    const sent = this.sendRaw({
      topic: `realtime:${name}`,
      event: 'presence',
      payload: { type: 'presence', event: 'track', payload: meta || {} },
      ref: null,
      join_ref: entry.joinRef,
    });
    if (sent) entry.tracked = body;
    return sent;
  }

  unsubscribe(name) {
    const entry = this.topics.get(name);
    if (!entry) return;
    this.sendRaw({ topic: `realtime:${name}`, event: 'phx_leave', payload: {}, ref: String((this.ref += 1)) });
    this.topics.delete(name);
  }

  sendRaw(message) {
    if (!this.socket || this.socket.readyState !== 1) return false;
    try {
      this.socket.send(JSON.stringify(message));
      this.sent += 1;
      return true;
    } catch {
      return false;
    }
  }

  handleMessage(raw) {
    let message;
    try {
      message = JSON.parse(typeof raw === 'string' ? raw : String(raw));
    } catch {
      return;
    }
    if (!message || !message.topic) return;
    this.received += 1;
    this.lastFrameAt = this.now();
    const name = message.topic.startsWith('realtime:') ? message.topic.slice('realtime:'.length) : message.topic;
    const entry = this.topics.get(name);
    if (!entry) return;

    if (message.event === 'phx_reply') {
      /* Only the answer to this channel's own join settles the join. Every other
         ack (a presence track, a broadcast) comes back as a phx_reply too, with
         no ref or an unrelated one; reading those as a fresh join is what made
         the app re-announce itself on every ack, trip Realtime's presence rate
         limit and have the server close the channel — the room then looked
         empty to both phones. */
      if (message.ref == null || String(message.ref) !== entry.joinRef) return;
      const ok = message.payload && message.payload.status === 'ok';
      const wasJoined = entry.joined;
      entry.joined = ok;
      if (ok && !wasJoined && entry.handlers.onStatus) entry.handlers.onStatus('joined');
      if (!ok) {
        /* What the server said, so the screen can repeat it instead of showing
           an empty room for ever. */
        const response = (message.payload && message.payload.response) || {};
        entry.lastError = response.reason || response.message || 'join rejected';
        this.lastError = entry.lastError;
        if (entry.handlers.onStatus) entry.handlers.onStatus('error');
      }
      return;
    }
    if (message.event === 'system') {
      /* The server speaks here when it refuses something about this channel
         (a rate limit, a rejected message). The channel is no longer usable. */
      const payload = message.payload || {};
      if (payload.status === 'error') {
        entry.lastError = payload.message || 'system error';
        this.lastError = entry.lastError;
        entry.joined = false;
        if (entry.handlers.onStatus) entry.handlers.onStatus('error');
      }
      return;
    }
    if (message.event === 'presence_state') {
      entry.presence = message.payload || {};
      if (entry.handlers.onPresence) {
        entry.handlers.onPresence({ state: entry.presence, joins: null, leaves: null, members: presenceMembers(entry.presence) });
      }
      return;
    }
    if (message.event === 'presence_diff') {
      const diff = message.payload || {};
      for (const key of Object.keys(diff.leaves || {})) delete entry.presence[key];
      for (const [key, value] of Object.entries(diff.joins || {})) entry.presence[key] = value;
      if (entry.handlers.onPresence) {
        entry.handlers.onPresence({ state: entry.presence, joins: diff.joins || null, leaves: diff.leaves || null, members: presenceMembers(entry.presence) });
      }
      return;
    }
    if (message.event === 'broadcast') {
      const payload = message.payload || {};
      if (entry.handlers.onBroadcast) entry.handlers.onBroadcast(payload.event, payload.payload);
      return;
    }
    if (message.event === 'phx_error' || message.event === 'phx_close') {
      entry.joined = false;
      if (entry.handlers.onStatus) entry.handlers.onStatus('closed');
    }
  }

  close() {
    this.closed = true;
    this.stopHeartbeat();
    if (this.retryId) this.clear(this.retryId);
    this.retryId = null;
    this.topics.clear();
    if (this.socket && this.socket.readyState <= 1) this.socket.close();
    this.socket = null;
    this.setStatus('closed');
  }
}
