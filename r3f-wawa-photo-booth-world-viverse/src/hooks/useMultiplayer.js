import { create } from "zustand";
import useWorld from "./useWorld";

// ─────────────────────────────────────────────────────────────────────────────
// SPIKE: VIVERSE Play SDK (matchmaking + networking) presence probe.
// Goal: two clients join a shared room and see each other move (as boxes).
// Heavy logging on purpose — the SDK API has undocumented bits we need to learn.
// Inspect `window.__mp` in the console to poke at the live clients.
// ─────────────────────────────────────────────────────────────────────────────

const APP_ID = import.meta.env.VITE_VIVERSE_APP_ID;
const ROOM_NAME = "gallery-main";
// Hide players who stopped broadcasting (closed tab / lost connection) so stale
// "ghost" actors the room still lists don't pile up at spawn.
const STALE_MS = 8000;

let housekeepingTimer = null;

// Mutable target store (NOT zustand) updated at high frequency from the network.
// Rendering reads these in useFrame and interpolates. Keyed by remote user id.
export const remoteTargets = new Map(); // userId -> { x, y, z, yaw, lastSeen }

// Per-player metadata (avatar URL, name). Updated from matchmaking actor list.
export const remoteMeta = new Map(); // userId -> { vrmUrl, name }

// Transient chat bubbles to float over avatars. Keyed by remote user id.
export const chatBubbles = new Map(); // userId -> { text, at (performance.now) }

const SESSION_ID =
  (globalThis.crypto?.randomUUID?.() ||
    "guest-" + Math.random().toString(36).slice(2));

let playClient = null;
let matchClient = null;
let mpClient = null;
let networksync = null;
let generalModule = null;

// Flip to true to re-enable verbose multiplayer logging while debugging.
const DEBUG = false;
const log = (...a) => DEBUG && console.log("%c[mp]", "color:#06d6a0", ...a);
const warn = (...a) => console.warn("[mp]", ...a);

const SDK_URL =
  "https://www.viverse.com/static-assets/viverse-sdk/index.umd.cjs";

// Dynamically inject the Play SDK script (isolated, non-blocking) and resolve
// once globalThis.viverse is populated. Keeps a blank/failed CDN from ever
// taking down the gallery.
let sdkPromise = null;
function loadSdk(timeoutMs = 10000) {
  if (globalThis.viverse) return Promise.resolve(globalThis.viverse);
  if (sdkPromise) return sdkPromise;
  sdkPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SDK_URL;
    s.async = true;
    s.onload = () => {
      if (globalThis.viverse) resolve(globalThis.viverse);
      else reject(new Error("SDK loaded but globalThis.viverse missing"));
    };
    s.onerror = () => reject(new Error("Failed to load VIVERSE SDK script"));
    document.head.appendChild(s);
    setTimeout(() => {
      if (globalThis.viverse) resolve(globalThis.viverse);
      else reject(new Error("VIVERSE SDK load timeout"));
    }, timeoutMs);
  });
  return sdkPromise;
}

const useMultiplayer = create((set, get) => ({
  status: "idle", // idle | connecting | connected | error | disabled
  roomId: null,
  selfId: SESSION_ID,
  selfName: "Guest-" + SESSION_ID.slice(0, 4),
  setSelfName: (selfName) => set({ selfName }),
  selfVrmUrl: null, // resolved real avatar url (Viverse active avatar in prod)
  setSelfVrmUrl: (selfVrmUrl) => {
    set({ selfVrmUrl });
    get().commitProfile();
  },
  // Re-publish our actor (name + avatar) so others' name tags / avatars update.
  commitProfile: () => {
    if (!matchClient) return;
    try {
      matchClient.setActor({
        session_id: SESSION_ID,
        name: get().selfName,
        properties: { vrmUrl: resolveSelfVrm(get()) },
      });
    } catch (e) {
      warn("commitProfile setActor failed", e);
    }
  },
  playerIds: [], // remote user ids the room reports as present
  visibleIds: [], // subset of playerIds actively broadcasting (drives rendering)
  messages: [], // chat log: { id, name, text, ts }
  error: null,

  // Send a chat message to everyone in the room via the SDK "general" channel.
  sendChat: (text) => {
    const t = (text || "").trim();
    if (!t) return;
    const payload = {
      kind: "chat",
      id: SESSION_ID,
      name: get().selfName,
      text: t.slice(0, 300),
      ts: Date.now(),
    };
    addMessage(set, payload); // optimistic local echo
    if (!generalModule) {
      warn("general channel not ready");
      return;
    }
    try {
      generalModule.sendMessage(JSON.stringify(payload));
    } catch (e) {
      warn("sendMessage failed", e);
    }
  },

  connect: async () => {
    if (get().status !== "idle") return; // once
    if (!APP_ID) {
      warn("VITE_VIVERSE_APP_ID missing — multiplayer disabled");
      set({ status: "disabled" });
      return;
    }
    set({ status: "connecting" });
    startHousekeeping(set);

    try {
      const viverse = await loadSdk();
      log("SDK loaded. keys:", Object.keys(viverse));

      const Play = viverse.Play || viverse.play?.Play;
      if (!Play) throw new Error("viverse.Play not found");
      playClient = new Play();
      log("playClient:", playClient);

      matchClient = await playClient.newMatchmakingClient(APP_ID);
      if (DEBUG) window.__mp = { playClient, matchClient, get: () => mpClient };
      log("matchClient ready, waiting onConnect...");

      matchClient.on("onConnect", async () => {
        log("onConnect");
        try {
          const myVrm = resolveSelfVrm(get());
          await matchClient.setActor({
            session_id: SESSION_ID,
            name: get().selfName,
            properties: { vrmUrl: myVrm },
          });
          log("actor set (vrm:", myVrm ? "yes" : "no", "), finding room...");
          await joinOrCreateRoom(set);
        } catch (e) {
          warn("onConnect flow error", e);
          set({ status: "error", error: String(e) });
        }
      });

      // Helpful diagnostics — log every matchmaking event we know about.
      [
        "onJoinedLobby",
        "onJoinRoom",
        "onRoomListUpdate",
        "onRoomActorChange",
        "onError",
        "stateChange",
      ].forEach((ev) =>
        matchClient.on(ev, (payload) => log("event", ev, payload))
      );

      // Source of truth for presence + metadata (avatar url, name).
      matchClient.on("onRoomActorChange", (actors) => {
        if (!Array.isArray(actors)) return;
        const present = new Set();
        for (const a of actors) {
          const id = a.session_id || a.user_id || a.id;
          if (!id || id === SESSION_ID) continue;
          present.add(id);
          remoteMeta.set(id, {
            vrmUrl: a.properties?.vrmUrl || a.properties?.vrm_url || null,
            name: a.name || "Guest",
          });
          if (!get().playerIds.includes(id)) {
            log("👤 player present", id, remoteMeta.get(id).vrmUrl ? "(avatar)" : "(no avatar)");
            set((s) => ({ playerIds: [...s.playerIds, id] }));
          }
        }
        // prune anyone no longer in the room
        for (const id of [...get().playerIds]) {
          if (!present.has(id)) removePlayer(set, id);
        }
      });
    } catch (e) {
      warn("connect error", e);
      set({ status: "error", error: String(e) });
    }
  },

  // Send local avatar transform. yaw = rotation.y (radians) packed into w.
  broadcast: (x, y, z, yaw) => {
    if (!networksync) return;
    try {
      networksync.updateMyPosition({ x, y, z, w: yaw });
    } catch (e) {
      warn("updateMyPosition failed", e);
    }
  },
}));

async function joinOrCreateRoom(set) {
  let roomId = null;
  try {
    const rooms = await matchClient.getAvailableRooms();
    log("available rooms:", rooms);
    const list = Array.isArray(rooms) ? rooms : rooms?.rooms || [];
    const existing = list.find((r) => (r.name || r.room_name) === ROOM_NAME);
    if (existing) {
      roomId = existing.id || existing.room_id;
      log("joining existing room", roomId);
      await matchClient.joinRoom(roomId);
    } else {
      log("creating room", ROOM_NAME);
      const created = await matchClient.createRoom({
        name: ROOM_NAME,
        mode: "pvp",
        minPlayers: 1,
        maxPlayers: 40,
        properties: {},
      });
      log("createRoom returned:", created);
      roomId = created?.id || created?.room_id || created?.room?.id;
    }
  } catch (e) {
    warn("room join/create error", e);
  }

  if (!roomId) {
    warn("no roomId resolved — check the logged createRoom/getAvailableRooms shapes");
    set({ status: "error", error: "no roomId" });
    return;
  }

  set({ roomId });
  await setupMultiplayer(set, roomId);
}

async function setupMultiplayer(set, roomId) {
  const viverse = globalThis.viverse;
  const MP =
    playClient?.playSDK?.MultiplayerClient ||
    globalThis.play?.MultiplayerClient ||
    viverse?.play?.MultiplayerClient ||
    viverse?.MultiplayerClient;
  if (!MP) {
    warn("MultiplayerClient class not found. playClient =", playClient);
    set({ status: "error", error: "no MultiplayerClient" });
    return;
  }

  mpClient = new MP(roomId, APP_ID, SESSION_ID);
  log("mpClient created, calling init()...");
  try {
    // networkSync drives position; general drives chat. Both must be enabled.
    await mpClient.init({
      modules: {
        networkSync: { enabled: true },
        general: { enabled: true },
      },
    });
  } catch (e) {
    warn("init() failed", e);
    set({ status: "error", error: "init failed: " + e });
    return;
  }
  log("mpClient after init:", mpClient, "keys:", Object.keys(mpClient || {}));

  networksync = mpClient.networksync || mpClient.networkSync || null;
  if (!networksync) {
    warn("networksync module missing on mpClient — logged keys above");
    set({ status: "error", error: "no networksync" });
    return;
  }

  networksync.onNotifyPositionUpdate((data) => {
    // entity_type 1 = user, 2 = entity. We only care about remote users.
    const id = data.user_id || data.id;
    if (!id || id === SESSION_ID) return;
    if (data.entity_type && data.entity_type !== 1) return;
    const p = data.data || data; // be liberal about shape
    upsertPlayer(set, id, {
      x: p.x ?? 0,
      y: p.y ?? 0,
      z: p.z ?? 0,
      yaw: p.w ?? 0,
      lastSeen: performance.now(),
    });
  });

  if (networksync.onNotifyRemove) {
    networksync.onNotifyRemove((data) => {
      const id = data?.user_id || data?.id;
      log("notify remove", id, data);
      if (id) removePlayer(set, id);
    });
  }

  // Chat over the "general" custom-message channel.
  generalModule = mpClient.general || mpClient.General || null;
  if (generalModule?.onMessage) {
    generalModule.onMessage((raw) => {
      log("onMessage raw:", raw);
      const msg = parseMessage(raw);
      if (!msg || msg.kind !== "chat") return;
      if (msg.id === SESSION_ID) return; // ignore echo of our own message
      addMessage(set, msg);
      chatBubbles.set(msg.id, { text: msg.text, at: performance.now() });
      // Reflect the sender's chosen name on their avatar tag immediately.
      if (msg.name) {
        const prev = remoteMeta.get(msg.id) || {};
        remoteMeta.set(msg.id, { ...prev, name: msg.name });
      }
    });
    log("chat (general) channel ready");
  } else {
    warn("general channel not found on mpClient — chat disabled");
  }

  set({ status: "connected" });
  log("✅ multiplayer connected. selfId:", SESSION_ID, "room:", roomId);
}

// The general channel's payload shape is undocumented; be liberal.
function parseMessage(raw) {
  try {
    if (typeof raw === "string") return JSON.parse(raw);
    if (raw && typeof raw === "object") {
      if (raw.kind) return raw;
      const inner = raw.data ?? raw.message ?? raw.payload;
      if (typeof inner === "string") return JSON.parse(inner);
      if (inner && typeof inner === "object") return inner;
    }
  } catch {
    // not our JSON
  }
  return null;
}

// Real avatar to broadcast: explicit (Viverse active avatar in prod) or the
// locally selected sample avatar as a fallback.
function resolveSelfVrm(state) {
  return state.selfVrmUrl || useWorld.getState().avatar?.vrmUrl || "";
}

function addMessage(set, msg) {
  set((s) => ({
    messages: [
      ...s.messages.slice(-49),
      {
        id: msg.id,
        name: msg.name || "Guest",
        text: msg.text,
        ts: msg.ts || Date.now(),
      },
    ],
  }));
}

function upsertPlayer(set, id, target) {
  remoteTargets.set(id, target);
  // Presence is normally driven by onRoomActorChange; add here as a fallback
  // so a player still shows even if the actor event is delayed.
  if (!useMultiplayer.getState().playerIds.includes(id)) {
    set((s) => ({ playerIds: [...s.playerIds, id] }));
  }
}

function removePlayer(set, id) {
  remoteTargets.delete(id);
  remoteMeta.delete(id);
  set((s) =>
    s.playerIds.includes(id)
      ? {
          playerIds: s.playerIds.filter((p) => p !== id),
          visibleIds: s.visibleIds.filter((p) => p !== id),
        }
      : s
  );
}

function leaveRoomNow() {
  try {
    matchClient?.leaveRoom?.();
  } catch {
    // best effort on unload
  }
}

function startHousekeeping(set) {
  if (housekeepingTimer) return;
  // Render only players whose position is fresh; this hides ghost actors that
  // the room still lists but that stopped broadcasting (closed tab).
  housekeepingTimer = setInterval(() => {
    const now = performance.now();
    const ids = useMultiplayer.getState().playerIds;
    const visible = ids.filter((id) => {
      const t = remoteTargets.get(id);
      return t && now - t.lastSeen < STALE_MS;
    });
    const cur = useMultiplayer.getState().visibleIds;
    const changed =
      visible.length !== cur.length || visible.some((id, i) => id !== cur[i]);
    if (changed) set({ visibleIds: visible });
  }, 1000);

  const onLeave = () => leaveRoomNow();
  window.addEventListener("pagehide", onLeave);
  window.addEventListener("beforeunload", onLeave);
}

export default useMultiplayer;
