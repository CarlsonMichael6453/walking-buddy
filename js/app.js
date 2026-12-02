import { ACCENTS, FONTS } from "./content.js";
import {
  abandonBet,
  activeEvent,
  buyCoupon,
  createState,
  creditSteps,
  dailyGoal,
  endWalk,
  hydrate,
  koiStage,
  milesOf,
  nextGeneration,
  personalityLine,
  placeBet,
  plantPracticeGhost,
  pullGacha,
  resolveBet,
  startWalk,
  takeRestDay,
} from "./logic.js";
import { compressImage } from "./media.js";
import { ambienceOn, breathTone, chime, musicOn, startAmbience, startMusic, stopAmbience, stopMusic } from "./audio.js";
import { hubCards, meterMap, viewHtml } from "./screens.js";
import { attachMotionIfGranted, enableMotion, paceNow, startGeo, stopGeo } from "./sensors.js";
import { bootState, getState, persist, replaceState, subscribe, update } from "./state.js";
import { bindChrome, mountViewStage, syncStage } from "./stage.js";

const ui = {
  hubQuery: "",
  hubCat: "all",
  askAfter: false,
  moodBefore: null,
  tag: "",
  files: {},
  stream: null,
};

let lockView = false;
let breathTimer = 0;
let clockTimer = 0;
let toastTimer = 0;
const toastQueue = [];

export function bootApp() {
  const state = bootState();
  applyAppearance(state.settings);
  subscribe(onState);
  const app = document.getElementById("app");
  app.addEventListener("click", onClick);
  app.addEventListener("change", onChange);
  app.addEventListener("submit", (event) => event.preventDefault());
  window.addEventListener("hashchange", () => paint());
  attachMotionIfGranted(state);
  bindChrome(app);
  if (!location.hash) location.replace("#pond");
  paint();
}

function onState(state, events) {
  applyAppearance(state.settings);
  fillChrome(state);
  fillBinds(state);
  syncStage(state);
  announce(events, state);
  const structural = events.some((event) => event.structural);
  const typing = document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName);
  if (lockView) return;
  if (structural || !events.length) {
    if (typing && !structural) return;
    paint();
    return;
  }
  const list = document.getElementById("hub-list");
  if (list && document.activeElement?.id !== "hub-search") list.innerHTML = hubCards(state, ui);
}

function paint() {
  cleanup();
  const state = getState();
  const route = parseHash();
  document.getElementById("app").classList.toggle("welcoming", !state.welcomeSeen);
  const view = document.getElementById("view");
  view.innerHTML = viewHtml(route, state, ui);
  view.classList.remove("rise3d");
  void view.offsetWidth;
  view.classList.add("rise3d");
  highlight(route);
  fillChrome(state);
  fillBinds(state);
  mount(route);
}

function cleanup() {
  window.clearTimeout(breathTimer);
  breathTimer = 0;
  window.clearInterval(clockTimer);
  clockTimer = 0;
  breathTone(false);
  if (musicOn()) stopMusic();
  if (ambienceOn()) stopAmbience();
  if (ui.stream) {
    ui.stream.getTracks().forEach((track) => track.stop());
    ui.stream = null;
  }
  lockView = false;
}

function mount(route) {
  const search = document.getElementById("hub-search");
  if (search) {
    search.addEventListener("input", () => {
      ui.hubQuery = search.value;
      const list = document.getElementById("hub-list");
      if (list) list.innerHTML = hubCards(getState(), ui);
    });
  }
  if (route.name === "walk" && getState().walk.active) {
    clockTimer = window.setInterval(tickClock, 1000);
  }
  mountViewStage(getState());
}

function parseHash() {
  const raw = (location.hash || "#pond").replace(/^#/, "");
  const [name, id] = raw.split("/");
  if (!["pond", "walk", "modes", "journal", "settings", "mode"].includes(name)) return { name: "pond", id: "" };
  return { name, id: id || "" };
}

function highlight(route) {
  const current = route.name === "mode" ? "modes" : route.name;
  document.querySelectorAll("#tabbar button").forEach((button) => {
    button.setAttribute("aria-current", button.dataset.go === current ? "page" : "false");
  });
}

function go(name, id) {
  const hash = id ? `#${name}/${id}` : `#${name}`;
  if (location.hash === hash) paint();
  else location.hash = hash;
}

function onClick(event) {
  const button = event.target.closest("[data-go], [data-act]");
  if (!button || !document.getElementById("app").contains(button)) return;
  if (button.dataset.go) {
    go(button.dataset.go, button.dataset.id);
    return;
  }
  const action = actions[button.dataset.act];
  if (action) action(button);
}

function onChange(event) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  if (input.id === "import-file" && input.files?.[0]) {
    importSave(input.files[0]);
    input.value = "";
    return;
  }
  if (input.type === "file" && input.files?.[0]) ui.files[input.id] = input.files[0];
}

const actions = {
  welcome() {
    update((state) => {
      const walker = document.getElementById("welcome-walker")?.value.trim();
      const koi = document.getElementById("welcome-koi")?.value.trim();
      if (walker) state.profile.name = walker.slice(0, 24);
      if (koi) {
        state.koi.name = koi.slice(0, 18);
        if (state.family.nodes[0]) state.family.nodes[0].name = state.koi.name;
      }
      state.welcomeSeen = true;
      return [{ type: "welcome", structural: true }];
    });
    go("pond");
  },
  sim(button) {
    const n = Number(button.dataset.n) || 100;
    update((state) => creditSteps(state, n, "simulate", new Date()));
    toast(`Simulated ${n} steps`);
    requestAnimationFrame(() => document.getElementById("pond-scene")?.classList.add("feeding"));
  },
  async "enable-motion"() {
    const result = await enableMotion();
    toast(result.ok ? "Motion is on. Steps count while you walk with the phone." : result.reason);
  },
  "start-walk"() {
    update((state) => startWalk(state, ui.moodBefore, new Date()));
    ui.moodBefore = null;
    ui.askAfter = false;
    const geo = startGeo();
    if (!geo.ok) toast(geo.reason);
    else toast("Walk started. Allow location if the browser asks.");
  },
  "stop-ask"() {
    ui.askAfter = true;
    paint();
  },
  "stop-skip"() {
    finishWalk(null);
  },
  mood(button) {
    const value = Number(button.dataset.v);
    if (button.dataset.when === "before") {
      ui.moodBefore = value;
      toast("Noted. Start the walk whenever you are ready.");
      paint();
      return;
    }
    finishWalk(value);
  },
  setting(button) {
    update((state) => {
      state.settings[button.dataset.key] = button.dataset.value;
      return [{ type: "setting", structural: true }];
    });
  },
  toggle(button) {
    const key = button.dataset.key;
    update((state) => {
      state.settings[key] = !state.settings[key];
      return [{ type: "toggle", structural: true }];
    });
  },
  rename(button) {
    update((state) => {
      const which = button.dataset.which;
      if (which === "profile") {
        const walker = document.getElementById("walker-name")?.value.trim();
        const koi = document.getElementById("koi-name")?.value.trim();
        if (walker) state.profile.name = walker.slice(0, 24);
        if (koi) {
          state.koi.name = koi.slice(0, 18);
          if (state.family.nodes[0]) state.family.nodes[0].name = state.koi.name;
        }
      }
      if (which === "dog") {
        const name = document.getElementById("dog-name")?.value.trim();
        if (name) state.dog.name = name.slice(0, 18);
      }
      if (which === "blob") {
        const name = document.getElementById("blob-name")?.value.trim();
        if (name) state.blob.name = name.slice(0, 18);
      }
      if (which === "duo") {
        const name = document.getElementById("duo-name")?.value.trim();
        if (name) state.duo.partner = name.slice(0, 24);
      }
      if (which === "koi") {
        const name = document.getElementById("koi-name")?.value.trim();
        if (name) state.koi.name = name.slice(0, 18);
      }
      return [{ type: "rename", structural: true }];
    });
    toast("Saved");
  },
  pattern(button) {
    update((state) => {
      state.koi.pattern = button.dataset.pattern;
      if (state.family.nodes[0]) state.family.nodes[0].pattern = state.koi.pattern;
      return [{ type: "pattern", structural: true }];
    });
  },
  bonsai(button) {
    update((state) => {
      state.bonsai.style = button.dataset.style;
      return [{ type: "bonsai", structural: true }];
    });
  },
  prune() {
    update((state) => {
      state.bonsai.prunes += 1;
      return [{ type: "prune", structural: true }];
    });
  },
  egg(button) {
    update((state) => {
      state.eggFocus = button.dataset.id;
      return [{ type: "egg", structural: true }];
    });
  },
  generation() {
    let result;
    update((state) => {
      result = nextGeneration(state);
      return [{ type: "family", structural: true }];
    });
    toast(result.ok ? `${result.child.name} joins the line.` : result.reason);
  },
  tone(button) {
    update((state) => {
      state.personality.tone = button.dataset.tone;
      return [{ type: "tone", structural: true }];
    });
  },
  talk() {
    let line = "";
    update((state) => {
      line = personalityLine(state);
      return [{ type: "talk", structural: true }];
    });
    toast(line);
  },
  adopt(button) {
    update((state) => {
      state.shelter.pet = button.dataset.id;
      state.charityCause = "shelter";
      return [{ type: "adopt", structural: true }];
    });
    toast("Adopted on this phone. The shelter link stays a placeholder.");
  },
  "duo-demo"() {
    update((state) => {
      state.duo.themSteps += 200;
      return [{ type: "duo", structural: true }];
    });
    toast("Demo partner walked 200 steps.");
  },
  guess(button) {
    const id = button.dataset.id;
    update((state) => {
      state.detective.guess = id;
      state.detective.solved = id === "koi";
      return [{ type: "guess", structural: true }];
    });
    toast(id === "koi" ? "Yes. The koi had the lantern's warmth." : "Not that trail. Look again at the pond.");
  },
  pull() {
    let result;
    update((state) => {
      result = pullGacha(state);
      return [{ type: "pull", structural: true }];
    });
    toast(result.ok ? `${result.item.name} · ${result.item.rarity}` : result.reason);
    if (result.ok && getState().settings.sound) chime();
  },
  ambience(button) {
    const ok = startAmbience(button.dataset.id);
    toast(ok ? "Playing. Stop leaves the collection where it is." : "This browser could not start audio.");
  },
  "ambience-stop"() {
    stopAmbience();
    toast(ambienceOn() ? "Still playing" : "Sound stopped");
  },
  stargaze() {
    update((state) => {
      state.stars.desk = !state.stars.desk;
      return [{ type: "stars", structural: true }];
    });
  },
  "friend-water"() {
    update((state) => {
      state.tree.friendCare += 8;
      return [{ type: "tree", structural: true }];
    });
    toast("A demo friend watered the tree.");
  },
  "couple-save"() {
    update((state) => {
      const name = document.getElementById("couple-name")?.value.trim();
      const target = Number(document.getElementById("couple-target")?.value);
      if (name) state.couples.partnerName = name.slice(0, 24);
      if (target >= 0.2 && target <= 500) state.couples.targetMi = target;
      return [{ type: "couple", structural: true }];
    });
  },
  "couple-demo"() {
    update((state) => {
      state.couples.partnerMi = Math.round((state.couples.partnerMi + 0.2) * 100) / 100;
      return [{ type: "couple", structural: true }];
    });
  },
  "board-add"() {
    const name = document.getElementById("board-name")?.value.trim();
    const steps = Math.max(0, Math.floor(Number(document.getElementById("board-steps")?.value) || 0));
    if (!name) {
      toast("Add a name first.");
      return;
    }
    update((state) => {
      state.familyBoard.push({ id: `m${Date.now()}`, name: name.slice(0, 24), steps });
      return [{ type: "board", structural: true }];
    });
  },
  "practice-ghost"() {
    update((state) => {
      plantPracticeGhost(state);
      return [{ type: "ghost", structural: true }];
    });
    toast("Practice ghost planted. It is not last week’s real walk.");
  },
  buy(button) {
    let result;
    update((state) => {
      result = buyCoupon(state, button.dataset.id);
      return [{ type: "buy", structural: true }];
    });
    toast(result.ok ? `${result.name} · ${result.code}` : result.reason);
  },
  cause(button) {
    update((state) => {
      state.charityCause = button.dataset.id;
      return [{ type: "cause", structural: true }];
    });
  },
  equip(button) {
    update((state) => {
      state.cosmetics.equipped = button.dataset.id;
      return [{ type: "equip", structural: true }];
    });
  },
  bet() {
    let result;
    update((state) => {
      result = placeBet(state, document.getElementById("bet-goal")?.value, document.getElementById("bet-wager")?.value);
      return [{ type: "bet", structural: true }];
    });
    toast(result.ok ? "Challenge open. Play money only." : result.reason);
  },
  resolve() {
    let result;
    update((state) => {
      result = resolveBet(state);
      return [{ type: "bet", structural: true }];
    });
    toast(result.ok ? (result.won ? "You met it. Coins came back doubled." : "Closed. The wager stays in the story.") : result.reason);
  },
  abandon() {
    update((state) => {
      abandonBet(state);
      return [{ type: "bet", structural: true }];
    });
    toast("Challenge abandoned. The wager is not returned.");
  },
  breath() {
    if (breathTimer) return;
    breathTimer = -1;
    lockView = true;
    let index = 0;
    let cycles = 0;
    const phases = ["Inhale", "Hold", "Exhale", "Hold"];
    const step = () => {
      const name = phases[index % 4];
      const label = document.getElementById("breath-label");
      const orb = document.getElementById("breath-orb");
      if (label) label.textContent = name;
      if (orb) orb.dataset.phase = name.toLowerCase();
      if (getState().settings.sound) breathTone(name === "Inhale");
      else breathTone(false);
      index += 1;
      if (index % 4 === 0) {
        cycles += 1;
        if (cycles === 1 || cycles % 4 === 0) {
          update((state) => {
            state.breath.sessions += 1;
            state.breath.blooms += 1;
            state.planet.air = Math.min(100, state.planet.air + 1);
            return [{ type: "bloom", structural: false }];
          });
          toast("A bloom opened.");
        }
      }
      breathTimer = window.setTimeout(step, 4000);
    };
    step();
  },
  "breath-stop"() {
    window.clearTimeout(breathTimer);
    breathTimer = 0;
    breathTone(false);
    lockView = false;
    paint();
  },
  music() {
    const ok = startMusic(() => {
      const pace = getState().sensors.pace || paceNow();
      return pace > 40 ? Math.min(168, 48 + pace * 0.7) : 76;
    });
    lockView = Boolean(ok);
    toast(ok ? "Pace music is on. Stop, or leave this page, to end it." : "Audio could not start.");
  },
  "music-stop"() {
    stopMusic();
    lockView = false;
    paint();
  },
  async ar() {
    const video = document.getElementById("ar-video");
    const note = document.getElementById("ar-note");
    if (!navigator.mediaDevices?.getUserMedia) {
      if (note) note.textContent = "This browser has no camera API. The creature still waits on the color.";
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" } },
      });
      ui.stream = stream;
      if (video) {
        video.srcObject = stream;
        video.hidden = false;
        await video.play().catch(() => {});
      }
      lockView = true;
      if (note) note.textContent = "Camera on. This is an overlay, not a tracked world.";
    } catch {
      if (note) note.textContent = "Camera permission stayed off. The creature remains on the backup scene.";
    }
  },
  "ar-stop"() {
    lockView = false;
    paint();
  },
  preview(button) {
    update((state) => {
      state.settings.eventPreview = button.dataset.id;
      return [{ type: "event", structural: true }];
    });
  },
  "claim-event"() {
    update((state) => {
      const eventName = activeEvent(state);
      if (!eventName) return [];
      if (!state.events.claimed.includes(eventName)) state.events.claimed.push(eventName);
      const id = eventName === "christmas" ? "holly" : "lantern-collar";
      if (!state.cosmetics.owned.includes(id)) state.cosmetics.owned.push(id);
      state.cosmetics.equipped = id;
      return [{ type: "claim", structural: true }];
    });
    toast("Seasonal collar is on your koi.");
  },
  rest() {
    let result;
    update((state) => {
      result = takeRestDay(state);
      return [{ type: "rest", structural: true }];
    });
    toast(result.ok ? "Rest day kept. The streak can sit this one out." : result.reason);
  },
  export() {
    const blob = new Blob([JSON.stringify(getState())], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "koiflame-walking-buddy.json";
    link.click();
    URL.revokeObjectURL(link.href);
  },
  reset() {
    if (!window.confirm("Reset all progress stored on this phone?")) return;
    stopGeo();
    replaceState(createState());
    ui.moodBefore = null;
    ui.askAfter = false;
    go("pond");
  },
  tag(button) {
    ui.tag = button.dataset.tag;
    const label = document.getElementById(`${button.dataset.kind}-tag-label`);
    if (label) label.textContent = `Tag: ${ui.tag}`;
    document.querySelectorAll('[data-act="tag"]').forEach((el) => {
      el.setAttribute("aria-pressed", el.dataset.tag === ui.tag ? "true" : "false");
    });
  },
  cat(button) {
    ui.hubCat = button.dataset.cat;
    paint();
  },
  async "save-photo"(button) {
    const kind = button.dataset.kind;
    const file = ui.files[`${kind}-file`];
    if (!file) {
      toast("Choose a photo first.");
      return;
    }
    if (kind === "journal" && !ui.tag) {
      toast("Pick a tag. The journal does not guess for you.");
      return;
    }
    try {
      const src = await compressImage(file);
      const note = document.getElementById(`${kind}-note`)?.value.trim().slice(0, 140) || "";
      update((state) => {
        const entry = { id: `${Date.now()}`, src, at: Date.now(), note };
        if (kind === "journal") {
          entry.tag = ui.tag;
          state.journal.entries.unshift(entry);
          state.journal.entries = state.journal.entries.slice(0, 8);
        } else {
          entry.caption = note;
          state.memories.unshift(entry);
          state.memories = state.memories.slice(0, 8);
        }
        return [{ type: "photo", structural: true }];
      });
      delete ui.files[`${kind}-file`];
      toast("Photo saved on this phone.");
    } catch {
      toast("That image could not be read.");
    }
  },
};

function finishWalk(mood) {
  update((state) => endWalk(state, mood, new Date()));
  stopGeo();
  ui.askAfter = false;
  toast("Walk saved.");
}

async function importSave(file) {
  try {
    const data = JSON.parse(await file.text());
    stopGeo();
    replaceState(hydrate(data));
    toast("Save imported.");
    go("pond");
  } catch {
    toast("That file was not a KoiFlame save.");
  }
}

function announce(events, state) {
  for (const event of events) {
    if (event.type === "stage") toast(`${state.koi.name} grew into a ${event.name}.`);
    else if (event.type === "goal") toast("Today's goal is met.");
    else if (event.type === "discover") toast(`Creature dex: ${event.name}.`);
    else if (event.type === "hatch") toast(`${event.name} hatched.`);
    else if (event.type === "twist") toast("The story turned. The Twist mode is open.");
    else if (event.type === "stamp") toast(`Stamp: ${event.name}.`);
    else if (event.type === "seed") toast("A seed went into the garden.");
    else if (event.type === "coral") toast("Today grew a coral.");
    else if (event.type === "part") toast(`Robot part: ${event.name}.`);
    else if (event.type === "sound") toast(`Sound unlocked: ${event.name}.`);
    else if (event.type === "cosmetic") toast(`Closet: ${event.name}.`);
    else if (event.type === "floor") toast(`Dungeon floor ${event.floor}.`);
    else if (event.type === "sprout") toast("Recovery sprout planted.");
    if (["stage", "goal", "hatch", "twist"].includes(event.type) && state.settings.sound) chime();
  }
}

function toast(text) {
  if (!text) return;
  toastQueue.push(text);
  pumpToasts();
}

function pumpToasts() {
  const host = document.getElementById("toasts");
  if (!host || host.childElementCount || !toastQueue.length) return;
  const item = document.createElement("div");
  item.className = "toast";
  item.textContent = toastQueue.shift();
  host.appendChild(item);
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    item.remove();
    pumpToasts();
  }, 2800);
}

function fillChrome(state) {
  const eventName = activeEvent(state);
  const bar = document.getElementById("eventbar");
  if (bar) {
    bar.hidden = !eventName || !state.welcomeSeen;
    bar.textContent = eventName === "christmas"
      ? "Midwinter Lanterns — a KoiFlame seasonal"
      : "Lantern Eve — Halloween at the pond";
  }
  const live = document.getElementById("livebar");
  if (live) {
    const show = state.welcomeSeen && state.walk.active;
    live.hidden = !show;
    if (show) live.textContent = `Walk live · ${state.walk.steps} steps this session`;
  }
}

function fillBinds(state) {
  const stage = koiStage(state.stats.totalSteps);
  const values = {
    today: state.stats.todaySteps.toLocaleString(),
    "koi-name": state.koi.name,
    stage: stage.name,
    miles: milesOf(state).toFixed(2),
    "streak-inline": String(state.stats.streak),
    session: String(state.walk.active ? state.walk.steps : 0),
    pace: String(Math.round(state.sensors.pace || 0)),
    "gps-note": state.walk.lastNote || "No walk yet",
    coins: String(state.stats.coins),
    "coins-pill": `${state.stats.coins} coins`,
    "streak-pill": `${state.stats.streak} day streak`,
    walker: state.profile.name || "Walker",
    blooms: String(state.breath.blooms),
    clock: clockText(state),
    "session-mi": state.walk.active ? (state.walk.meters / 1609.344).toFixed(2) : milesOf(state).toFixed(2),
  };
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.dataset.bind;
    if (!(key in values)) return;
    if (el.textContent !== values[key]) el.textContent = values[key];
  });
  const meters = meterMap(state);
  document.querySelectorAll("[data-meter]").forEach((el) => {
    const value = meters[el.dataset.meter];
    if (value == null) return;
    el.style.width = `${Math.max(0, Math.min(100, value))}%`;
  });
  const ring = document.querySelector("[data-ring]");
  if (ring) {
    const circ = 2 * Math.PI * 42;
    const pct = Math.min(1, state.stats.todaySteps / dailyGoal(state));
    ring.setAttribute("stroke-dashoffset", String(circ * (1 - pct)));
  }
}

function clockText(state) {
  if (!state.walk.active || !state.walk.startedAt) return "—";
  const elapsed = Math.max(0, Math.floor((Date.now() - state.walk.startedAt) / 1000));
  return `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`;
}

function tickClock() {
  const el = document.querySelector('[data-bind="clock"]');
  if (el) el.textContent = clockText(getState());
}

function applyAppearance(settings) {
  const root = document.documentElement;
  root.dataset.theme = settings.theme || "koiflame";
  root.dataset.scheme = settings.scheme || "dark";
  root.dataset.bg = settings.bg || "pond";
  root.dataset.font = settings.font || "fraunces";
  root.dataset.size = settings.fontSize || "md";
  root.dataset.motion = settings.reducedMotion ? "reduce" : "full";
  const accent = ACCENTS.find((item) => item.id === settings.accent) || ACCENTS[0];
  const font = FONTS.find((item) => item.id === settings.font) || FONTS[0];
  root.style.setProperty("--accent", accent.hex);
  root.style.setProperty("--on-accent", accent.on);
  root.style.setProperty("--font", font.stack);
  const theme = document.querySelector('meta[name="theme-color"]');
  if (theme) theme.setAttribute("content", settings.scheme === "light" ? "#f4efe6" : "#07141b");
}

window.addEventListener("pagehide", persist);
