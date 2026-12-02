import {
  BIOMES,
  BUILDING_TYPES,
  CHILD_NAMES,
  CLUES,
  CONSTELLATIONS,
  CREATURES,
  CROSS_GAME,
  DUNGEON_ROOMS,
  GACHA_POOL,
  GARDEN_KINDS,
  KOI_STAGES,
  LINES,
  GENTLE_ROASTS,
  MERCH,
  ROBOT_PARTS,
  SOUNDS,
  weatherKind,
} from "./content.js";

export const STRIDE_M = 0.762;
export const METERS_PER_MILE = 1609.344;
/** 7 mph in meters per second. Segments faster than this are treated as a ride. */
export const MAX_WALK_MPS = 7 * 0.44704;
export const GACHA_COST = 400;
export const SAVE_KEY = "koiflame-save-v1";

export function createState(now = new Date()) {
  return {
    version: 1,
    welcomeSeen: false,
    profile: { name: "Michael" },
    settings: {
      theme: "koiflame",
      scheme: "dark",
      bg: "pond",
      font: "fraunces",
      fontSize: "md",
      accent: "vermillion",
      sound: true,
      reducedMotion: false,
      gentle: false,
      recovery: false,
      eventPreview: "auto",
    },
    stats: {
      totalSteps: 0,
      totalMeters: 0,
      coins: 20,
      coinsFromSteps: 0,
      charitySteps: 0,
      streak: 0,
      longestStreak: 0,
      lastStreakDate: null,
      restWeek: null,
      todayKey: dateKey(now),
      todaySteps: 0,
      todayMeters: 0,
      goalMet: false,
      rejectedSegments: 0,
      rejectedMeters: 0,
      rejectedSteps: 0,
      walks: 0,
      history: {},
    },
    sensors: {
      motion: "unknown",
      geo: "unknown",
      pace: 0,
      hilliness: 0,
      weather: null,
      lastSpeedMps: 0,
    },
    walk: emptyWalk(),
    koi: { name: "Ember", pattern: "kohaku", happiness: 72 },
    bonsai: { style: "informal", prunes: 0 },
    garden: { seeds: [] },
    planet: { water: 10, life: 4, air: 12, stone: 6 },
    city: { buildings: [] },
    reef: { days: [] },
    eggs: [
      { id: "amber", name: "Amber egg", need: 2500, progress: 0, hatched: false },
      { id: "moss", name: "Moss egg", need: 4000, progress: 0, hatched: false },
      { id: "cinder", name: "Cinder egg", need: 8000, progress: 0, hatched: false },
    ],
    eggFocus: "amber",
    blob: { name: "Mochi", hue: 18 },
    family: {
      spent: 0,
      nodes: [
        { id: "founder", name: "Ember", gen: 1, hue: 16, pattern: "kohaku", fins: "short", parent: null },
      ],
    },
    dog: { name: "Cinder", happiness: 78, lastPetDate: dateKey(now), missedDays: 0, tricks: [] },
    storyBuddy: { log: [] },
    ghost: { seen: 0 },
    robot: { parts: [] },
    personality: { tone: "warm", last: "" },
    shelter: { pet: null },
    duo: { partner: "Demo pal", youSteps: 0, themSteps: 0 },
    detective: { solved: false, guess: null },
    twist: { revealed: false },
    dungeon: { floors: [] },
    dex: { found: {} },
    stamps: { got: [] },
    gacha: { bank: 0, pulls: [], pity: 0, sinceLegend: 0 },
    stars: { nightSteps: 0, desk: false },
    sounds: { unlocked: ["pond"] },
    journal: { entries: [] },
    tree: { care: 0, friendCare: 6 },
    guild: { week: weekKey(now), damage: 0, ally: 700 },
    couples: { targetMi: 3, partnerMi: 0, partnerName: "Someone sweet" },
    familyBoard: [
      { id: "aunt", name: "Aunt Moth", steps: 4200 },
      { id: "pip", name: "Cousin Pip", steps: 1800 },
      { id: "holt", name: "Grandpa Holt", steps: 8600 },
    ],
    ghostRace: { practice: null },
    territory: { cells: {}, sim: 0 },
    coupons: [],
    cosmetics: { owned: ["plain"], equipped: "plain" },
    bet: { active: null, history: [] },
    mood: [],
    breath: { blooms: 0, sessions: 0 },
    recovery: { sprouts: 0, best: 0, tiers: [] },
    memories: [],
    events: { claimed: [] },
    charityCause: "shelter",
  };
}

export function emptyWalk() {
  return {
    active: false,
    startedAt: null,
    steps: 0,
    meters: 0,
    moodBefore: null,
    rejects: 0,
    lastNote: "No walk yet",
    suppressUntil: 0,
    gpsLiveAt: 0,
    lastFix: null,
    path: [],
  };
}

export function hydrate(raw, now = new Date()) {
  const base = createState(now);
  if (!raw || typeof raw !== "object") return base;
  const state = deepMerge(base, raw);
  if (!state.stats.todayKey) state.stats.todayKey = dateKey(now);
  return state;
}

function deepMerge(base, extra) {
  if (Array.isArray(base)) return Array.isArray(extra) ? extra : base.slice();
  if (base && typeof base === "object") {
    const out = { ...base };
    if (extra && typeof extra === "object" && !Array.isArray(extra)) {
      for (const k of Object.keys(extra)) {
        out[k] = k in base ? deepMerge(base[k], extra[k]) : extra[k];
      }
      return out;
    }
    return out;
  }
  return extra === undefined ? base : extra;
}

export function dateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function daysBetween(a, b) {
  if (!a || !b) return 999;
  const da = new Date(`${a}T12:00:00`);
  const db = new Date(`${b}T12:00:00`);
  return Math.round((db - da) / 86400000);
}

export function weekKey(d = new Date()) {
  const date = new Date(d);
  date.setHours(12, 0, 0, 0);
  const day = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - day);
  return dateKey(date);
}

export function milesOf(state) {
  return state.stats.totalMeters / METERS_PER_MILE;
}

export function dailyGoal(state) {
  if (state.settings.recovery) return 100;
  if (state.settings.gentle) return 600;
  return 2000;
}

export function koiStage(steps) {
  let stage = KOI_STAGES[0];
  for (const s of KOI_STAGES) {
    if (steps >= s.steps) stage = s;
  }
  return stage;
}

export function nextKoiStage(steps) {
  return KOI_STAGES.find((s) => s.steps > steps) || null;
}

export function seasonFor(d = new Date()) {
  const m = d.getMonth();
  if (m >= 2 && m <= 4) return "spring";
  if (m >= 5 && m <= 7) return "summer";
  if (m >= 8 && m <= 10) return "autumn";
  return "winter";
}

export function activeEvent(state, now = new Date()) {
  const p = state.settings.eventPreview;
  if (p === "off") return null;
  if (p === "halloween" || p === "christmas") return p;
  const m = now.getMonth();
  const day = now.getDate();
  if (m === 9 && day >= 15) return "halloween";
  if (m === 11) return "christmas";
  return null;
}

export function isNightHour(hour) {
  return hour >= 19 || hour < 5;
}

export function haversine(a, b) {
  const R = 6371000;
  const p1 = (a.lat * Math.PI) / 180;
  const p2 = (b.lat * Math.PI) / 180;
  const dp = ((b.lat - a.lat) * Math.PI) / 180;
  const dl = ((b.lng - a.lng) * Math.PI) / 180;
  const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Decide how much of a GPS segment counts as walking.
 * Rejects speed over ~7 mph, weak accuracy, and distance that steps cannot explain.
 */
export function evaluateSegment({ meters, seconds, steps, accuracy, reportedSpeed }) {
  const m = Number(meters) || 0;
  const s = Number(seconds) || 0;
  const stepsN = Math.max(0, Number(steps) || 0);
  if (s < 0.8) return { accept: 0, reason: "debounce", speedMps: 0 };
  if (accuracy != null && accuracy > 45) return { accept: 0, reason: "poor-accuracy", speedMps: 0 };
  if (m < 4) return { accept: 0, reason: "jitter", speedMps: s > 0 ? m / s : 0 };

  const computed = m / s;
  let speed = computed;
  if (reportedSpeed != null && reportedSpeed >= 0 && !Number.isNaN(reportedSpeed)) {
    if (reportedSpeed > MAX_WALK_MPS && (computed > MAX_WALK_MPS * 0.75 || m >= 12)) {
      speed = Math.max(computed, reportedSpeed);
    }
  }
  if (speed > MAX_WALK_MPS) {
    return { accept: 0, reason: "too-fast", speedMps: speed };
  }
  if (stepsN <= 0) {
    if (m > 8) return { accept: 0, reason: "no-steps", speedMps: speed };
    return { accept: m, reason: "ok", speedMps: speed, stride: null };
  }
  const stride = m / stepsN;
  if (stride > 1.8) {
    const capped = stepsN * 1.15;
    return {
      accept: Math.min(m, capped),
      reason: capped + 0.5 < m ? "stride-cap" : "ok",
      speedMps: speed,
      stride,
    };
  }
  return { accept: m, reason: "ok", speedMps: speed, stride };
}

export function rollDay(state, now = new Date()) {
  const key = dateKey(now);
  if (state.stats.todayKey === key) {
    touchHistory(state, now);
    return;
  }
  archiveToday(state);
  const prev = state.stats.todayKey;
  const gap = prev ? daysBetween(prev, key) : 1;
  if (state.stats.lastStreakDate && daysBetween(state.stats.lastStreakDate, key) > 1) {
    state.stats.streak = 0;
  }
  if (gap > 1) {
    const missed = gap - 1;
    state.dog.missedDays += missed;
    const pen = state.settings.gentle || state.settings.recovery ? 6 : 16;
    state.dog.happiness = clamp(state.dog.happiness - missed * pen, 0, 100);
    state.koi.happiness = clamp(state.koi.happiness - missed * 5, 8, 100);
  }
  state.stats.todayKey = key;
  state.stats.todaySteps = 0;
  state.stats.todayMeters = 0;
  state.stats.goalMet = false;
  if (state.bet.active && state.bet.active.date !== key) {
    state.bet.history.unshift({ ...state.bet.active, won: false, at: now.getTime() });
    state.bet.history = state.bet.history.slice(0, 20);
    state.bet.active = null;
  }
  pruneHistory(state, now);
}

export function rollGuild(state, now = new Date()) {
  const w = weekKey(now);
  if (state.guild.week !== w) {
    state.guild.week = w;
    state.guild.damage = 0;
    state.guild.ally = 500 + (now.getDate() % 7) * 90;
  }
}

function archiveToday(state) {
  const k = state.stats.todayKey;
  if (!k) return;
  const prev = state.stats.history[k] || {};
  state.stats.history[k] = {
    ...prev,
    steps: state.stats.todaySteps,
    meters: state.stats.todayMeters,
  };
}

function touchHistory(state, now) {
  const k = dateKey(now);
  const prev = state.stats.history[k] || {};
  state.stats.history[k] = {
    ...prev,
    steps: state.stats.todaySteps,
    meters: state.stats.todayMeters,
  };
}

function pruneHistory(state, now) {
  const cutoff = dateKey(new Date(now.getTime() - 120 * 86400000));
  for (const k of Object.keys(state.stats.history)) {
    if (k < cutoff) delete state.stats.history[k];
  }
}

export function noteSensors(state, patch) {
  Object.assign(state.sensors, patch);
}

export function creditSteps(state, n, source, now = new Date()) {
  const events = [];
  const count = Math.max(0, Math.floor(n));
  if (!count) return events;
  rollDay(state, now);
  rollGuild(state, now);
  const t = now.getTime();
  if (source === "sensor" && t < (state.walk.suppressUntil || 0)) {
    state.stats.rejectedSteps += count;
    state.walk.lastNote = "Steps paused — speed looked like a ride";
    events.push({ type: "rejected-steps", n: count, structural: false });
    return events;
  }

  const prevStage = koiStage(state.stats.totalSteps).id;
  state.stats.totalSteps += count;
  state.stats.todaySteps += count;
  if (state.walk.active) state.walk.steps += count;
  state.gacha.bank += count;
  state.duo.youSteps += count;
  state.ghost.seen += count;
  state.tree.care += count / 120;

  if (state.charityCause) state.stats.charitySteps += count;

  const night = isNightHour(now.getHours()) || state.stars.desk;
  if (night) state.stars.nightSteps += count;

  const estimate = source === "simulate" || source === "sensor";
  if (source === "simulate") {
    addMeters(state, count * STRIDE_M);
    state.walk.lastNote = `Simulated ${count} steps · about ${formatMeters(count * STRIDE_M)}`;
  } else if (source === "sensor") {
    const gpsFresh = state.walk.gpsLiveAt && t - state.walk.gpsLiveAt < 15000;
    if (!gpsFresh) addMeters(state, count * STRIDE_M);
  } else if (estimate) {
    addMeters(state, count * STRIDE_M);
  }

  const minted = Math.floor(state.stats.totalSteps / 50) - state.stats.coinsFromSteps;
  if (minted > 0) {
    state.stats.coins += minted;
    state.stats.coinsFromSteps += minted;
  }

  state.koi.happiness = clamp(state.koi.happiness + count / 80, 0, 100);
  if (state.walk.active || source === "simulate") {
    state.dog.happiness = clamp(state.dog.happiness + count / 60, 0, 100);
    state.dog.lastPetDate = dateKey(now);
  }
  learnTricks(state);

  const stage = koiStage(state.stats.totalSteps);
  if (stage.id !== prevStage) events.push({ type: "stage", id: stage.id, name: stage.name, structural: true });

  if (!state.stats.goalMet && state.stats.todaySteps >= dailyGoal(state)) {
    state.stats.goalMet = true;
    state.stats.streak += 1;
    state.stats.longestStreak = Math.max(state.stats.longestStreak, state.stats.streak);
    state.stats.lastStreakDate = dateKey(now);
    state.stats.coins += 8;
    events.push({ type: "goal", structural: true, goal: dailyGoal(state) });
  }

  growGarden(state, now, events);
  growCity(state, events);
  growReef(state, now, events);
  growEggs(state, count, events);
  growPlanet(state, count, source === "simulate" ? count * STRIDE_M : 0);
  syncStory(state);
  syncRobot(state, events);
  syncSounds(state, events);
  syncCosmetics(state, events);
  syncStamps(state, events);
  captureSimTerritory(state, events);
  if (!state.twist.revealed && milesOf(state) >= 2) {
    state.twist.revealed = true;
    events.push({ type: "twist", structural: true });
  }
  const found = tryDiscover(state, now);
  for (const c of found) events.push({ type: "discover", id: c.id, name: c.name, structural: true });

  touchHistory(state, now);
  events.push({ type: "steps", n: count, source, structural: false });
  return events;
}

function addMeters(state, meters) {
  if (!meters || meters <= 0) return;
  state.stats.totalMeters += meters;
  state.stats.todayMeters += meters;
  if (state.walk.active) state.walk.meters += meters;
  state.planet.water = clamp(state.planet.water + meters * 0.012, 0, 100);
}

export function applyGps(state, point, now = new Date()) {
  if (!state.walk.active) return { accept: 0, reason: "idle" };
  const t = now.getTime();
  const fix = {
    lat: point.lat,
    lng: point.lng,
    accuracy: point.accuracy,
    speed: point.speed,
    t,
    totalSteps: state.stats.totalSteps,
  };
  const prev = state.walk.lastFix;
  state.walk.lastFix = fix;
  if (point.lat != null && point.lng != null) {
    const cell = `${point.lat.toFixed(3)},${point.lng.toFixed(3)}`;
    if (!state.territory.cells[cell] && (point.accuracy == null || point.accuracy <= 40)) {
      const result = evaluateSegment({
        meters: prev ? haversine(prev, fix) : 0,
        seconds: prev ? (t - prev.t) / 1000 : 0,
        steps: prev ? state.stats.totalSteps - prev.totalSteps : 0,
        accuracy: point.accuracy,
        reportedSpeed: point.speed,
      });
      if (!prev || result.reason === "ok" || result.reason === "stride-cap") {
        state.territory.cells[cell] = t;
      }
    }
    state.walk.path.push({ lat: point.lat, lng: point.lng });
    if (state.walk.path.length > 40) state.walk.path.shift();
  }
  if (!prev) {
    state.walk.lastNote = "GPS fix acquired";
    return { accept: 0, reason: "first-fix" };
  }
  const seconds = (t - prev.t) / 1000;
  const meters = haversine(prev, fix);
  const steps = Math.max(0, state.stats.totalSteps - prev.totalSteps);
  const result = evaluateSegment({
    meters,
    seconds,
    steps,
    accuracy: Math.max(point.accuracy || 0, prev.accuracy || 0),
    reportedSpeed: point.speed,
  });
  state.sensors.lastSpeedMps = result.speedMps || 0;
  if (result.reason === "too-fast") {
    state.walk.suppressUntil = t + 20000;
    state.walk.rejects += 1;
    state.stats.rejectedSegments += 1;
    state.stats.rejectedMeters += meters;
    state.walk.gpsLiveAt = 0;
    state.walk.lastNote = `Paused · ${(result.speedMps * 2.23694).toFixed(1)} mph is over 7`;
    return result;
  }
  if (result.accept > 0) {
    addMeters(state, result.accept);
    state.walk.gpsLiveAt = t;
    const mph = (result.speedMps * 2.23694).toFixed(1);
    state.walk.lastNote =
      result.reason === "stride-cap"
        ? `Distance capped · stride was long · ${mph} mph`
        : `Walking · ${mph} mph · ${Math.round(result.accept)} m`;
  } else {
    state.walk.lastNote =
      result.reason === "no-steps"
        ? "Distance paused · moved without steps"
        : `GPS · ${result.reason.replace("-", " ")}`;
    if (result.reason === "no-steps") {
      state.stats.rejectedSegments += 1;
      state.stats.rejectedMeters += meters;
    }
  }
  touchHistory(state, now);
  return result;
}

export function startWalk(state, mood, now = new Date()) {
  rollDay(state, now);
  state.walk.active = true;
  state.walk.startedAt = now.getTime();
  state.walk.steps = 0;
  state.walk.meters = 0;
  state.walk.moodBefore = mood ?? null;
  state.walk.rejects = 0;
  state.walk.lastFix = null;
  state.walk.path = [];
  state.walk.gpsLiveAt = 0;
  state.walk.lastNote = "Walk started";
  if (mood) {
    const rec = state.stats.history[dateKey(now)] || {};
    state.stats.history[dateKey(now)] = { ...rec, steps: state.stats.todaySteps, meters: state.stats.todayMeters, moodBefore: mood };
  }
  return [{ type: "walk-start", structural: true }];
}

export function endWalk(state, moodAfter, now = new Date()) {
  if (!state.walk.active) return [];
  const events = [];
  const steps = state.walk.steps;
  const before = state.walk.moodBefore;
  state.walk.active = false;
  state.stats.walks += 1;
  state.walk.lastNote = "Walk saved";
  if (steps >= 20) {
    const room = DUNGEON_ROOMS[state.dungeon.floors.length % DUNGEON_ROOMS.length];
    state.dungeon.floors.push({
      floor: state.dungeon.floors.length + 1,
      steps,
      room: room.name,
      text: room.text,
      at: now.getTime(),
    });
    if (state.dungeon.floors.length > 30) state.dungeon.floors.shift();
    events.push({ type: "floor", structural: true, floor: state.dungeon.floors.length });
  }
  if (before || moodAfter) {
    state.mood.unshift({
      at: now.getTime(),
      before: before || null,
      after: moodAfter || null,
      steps,
    });
    state.mood = state.mood.slice(0, 40);
    const rec = state.stats.history[dateKey(now)] || {};
    state.stats.history[dateKey(now)] = {
      ...rec,
      steps: state.stats.todaySteps,
      meters: state.stats.todayMeters,
      moodBefore: before || rec.moodBefore || null,
      moodAfter: moodAfter || rec.moodAfter || null,
    };
  }
  if (state.settings.recovery && steps >= 25) {
    state.recovery.sprouts += 1;
    state.recovery.best = Math.max(state.recovery.best, steps);
    for (const tier of [25, 50, 100, 200]) {
      if (steps >= tier && !state.recovery.tiers.includes(tier)) state.recovery.tiers.push(tier);
    }
    events.push({ type: "sprout", structural: true });
  }
  events.push({ type: "walk-end", structural: true, steps });
  return events;
}

export function takeRestDay(state, now = new Date()) {
  if (!state.settings.gentle && !state.settings.recovery) {
    return { ok: false, reason: "Rest days are part of Gentle or Recovery mode." };
  }
  const w = weekKey(now);
  if (state.stats.restWeek === w) return { ok: false, reason: "This week's rest day is already used." };
  state.stats.restWeek = w;
  state.stats.lastStreakDate = dateKey(now);
  if (state.stats.streak === 0) state.stats.streak = 1;
  state.dog.happiness = clamp(state.dog.happiness + 4, 0, 100);
  return { ok: true };
}

function growGarden(state, now, events) {
  const n = Math.floor(state.stats.totalSteps / 1000);
  while (state.garden.seeds.length < n && state.garden.seeds.length < 48) {
    const i = state.garden.seeds.length;
    state.garden.seeds.push({
      i,
      season: seasonFor(now),
      kind: GARDEN_KINDS[i % GARDEN_KINDS.length],
    });
    events.push({ type: "seed", structural: true });
  }
}

function growCity(state, events) {
  const n = Math.min(24, Math.floor(state.stats.totalSteps / 350));
  while (state.city.buildings.length < n) {
    const i = state.city.buildings.length;
    const type = BUILDING_TYPES[i % BUILDING_TYPES.length];
    state.city.buildings.push({ id: `${type.id}-${i}`, type: type.id, name: type.name });
    events.push({ type: "building", structural: true, name: type.name });
  }
}

function growReef(state, now, events) {
  if (state.stats.todaySteps < 40) return;
  const k = dateKey(now);
  if (!state.reef.days.includes(k)) {
    state.reef.days.push(k);
    if (state.reef.days.length > 60) state.reef.days.shift();
    events.push({ type: "coral", structural: true });
  }
}

function growEggs(state, count, events) {
  const egg = state.eggs.find((e) => e.id === state.eggFocus) || state.eggs[0];
  if (!egg || egg.hatched) return;
  egg.progress += count;
  if (egg.progress >= egg.need) {
    egg.progress = egg.need;
    egg.hatched = true;
    events.push({ type: "hatch", id: egg.id, name: egg.name, structural: true });
  }
}

function growPlanet(state, steps) {
  state.planet.life = clamp(state.planet.life + steps * 0.0035, 0, 100);
  state.planet.air = clamp(state.planet.air + steps * (state.stats.streak > 0 ? 0.0012 : 0.0004), 0, 100);
  state.planet.stone = clamp(state.planet.stone + state.sensors.hilliness * steps * 0.01, 0, 100);
  state.guild.damage += steps;
}

function syncStory(state) {
  const marks = Math.floor(milesOf(state) / 0.5);
  const pool = storyBuddyLines();
  while (state.storyBuddy.log.length < Math.min(pool.length, marks)) {
    state.storyBuddy.log.push(pool[state.storyBuddy.log.length]);
  }
}

function storyBuddyLines() {
  return [
    "The errand is simple: carry a lantern that is mostly a feeling to the end of the block.",
    "We pass a bakery that is closed and still generous. I count that as a chapter.",
    "A puddle has a second copy of your shoes. Both pairs are doing their best.",
    "I was going to tell you a secret, but the secret was just to keep walking.",
    "Halfway through this page a dog barks in another yard, editing the plot.",
    "The lantern is lighter when you stop gripping the day so hard.",
    "We are not lost. We are on a route that refuses to be a straight line.",
    "If this were a novel the weather would mean something. It might anyway.",
    "You laugh once, at nothing. I write it down as a plot point.",
    "The last sentence of today's chapter is your own front door.",
  ];
}

function syncRobot(state, events) {
  for (const part of ROBOT_PARTS) {
    if (state.stats.totalSteps >= part.steps && !state.robot.parts.includes(part.id)) {
      state.robot.parts.push(part.id);
      events.push({ type: "part", name: part.name, structural: true });
    }
  }
}

function syncSounds(state, events) {
  for (const sound of SOUNDS) {
    if (state.stats.totalSteps >= sound.steps && !state.sounds.unlocked.includes(sound.id)) {
      state.sounds.unlocked.push(sound.id);
      events.push({ type: "sound", name: sound.name, structural: true });
    }
  }
}

function syncCosmetics(state, events) {
  for (const item of CROSS_GAME) {
    if (state.stats.totalSteps >= item.steps && !state.cosmetics.owned.includes(item.id)) {
      state.cosmetics.owned.push(item.id);
      events.push({ type: "cosmetic", name: item.name, structural: true });
    }
  }
}

function syncStamps(state, events) {
  const { STAMPS } = stampSource();
  for (const stamp of STAMPS) {
    if (state.stats.totalSteps >= stamp.steps && !state.stamps.got.includes(stamp.id)) {
      state.stamps.got.push(stamp.id);
      events.push({ type: "stamp", name: stamp.name, structural: true });
    }
  }
}

function stampSource() {
  return { STAMPS: globalStamps() };
}

function globalStamps() {
  return [
    { id: "pebble", steps: 100, name: "The First Pebble" },
    { id: "gate", steps: 500, name: "Gate of Small Fires" },
    { id: "bridge", steps: 1000, name: "Lantern Bridge" },
    { id: "shrine", steps: 2500, name: "Koi Shrine" },
    { id: "post", steps: 5000, name: "Wind Post" },
    { id: "arch", steps: 10000, name: "Cedar Arch" },
    { id: "lake", steps: 20000, name: "Mirror Lake" },
    { id: "dragon", steps: 40000, name: "Dragon Gate" },
  ];
}

function captureSimTerritory(state, events) {
  const should = Math.min(36, Math.floor(state.stats.totalSteps / 250));
  if (should > state.territory.sim) {
    state.territory.sim = should;
    events.push({ type: "block", structural: true });
  }
}

export function tryDiscover(state, now = new Date()) {
  const ctx = {
    steps: state.stats.totalSteps,
    pace: state.sensors.pace || 0,
    hour: now.getHours(),
    weather: state.sensors.weather?.code ?? -1,
    wind: state.sensors.weather?.wind ?? 0,
    hill: state.sensors.hilliness || 0,
    miles: milesOf(state),
    reefDays: state.reef.days.length,
    koiSteps: state.stats.totalSteps,
  };
  const found = [];
  for (const creature of CREATURES) {
    if (state.dex.found[creature.id]) continue;
    try {
      if (creature.test(ctx)) {
        state.dex.found[creature.id] = now.getTime();
        found.push(creature);
      }
    } catch {
      /* a bad catalog entry should not break a walk */
    }
  }
  return found;
}

function learnTricks(state) {
  const table = [
    [20, "sit"],
    [50, "spin"],
    [80, "bow"],
    [100, "guard the pond"],
  ];
  for (const [need, name] of table) {
    if (state.dog.happiness >= need && !state.dog.tricks.includes(name)) state.dog.tricks.push(name);
  }
}

export function pullGacha(state, now = new Date(), rng = Math.random) {
  if (state.gacha.bank < GACHA_COST) {
    return { ok: false, reason: `Walk ${GACHA_COST - state.gacha.bank} more steps for a pull. Nothing is for sale.` };
  }
  state.gacha.bank -= GACHA_COST;
  state.gacha.pity += 1;
  state.gacha.sinceLegend += 1;
  let rarity = "common";
  const roll = rng();
  if (state.gacha.sinceLegend >= 30) rarity = "legendary";
  else if (state.gacha.pity >= 10) rarity = "epic";
  else if (roll < 0.02) rarity = "legendary";
  else if (roll < 0.1) rarity = "epic";
  else if (roll < 0.32) rarity = "rare";
  if (rarity === "legendary") state.gacha.sinceLegend = 0;
  if (rarity === "epic" || rarity === "legendary") state.gacha.pity = 0;
  const pool = GACHA_POOL.filter((g) => g.rarity === rarity);
  const item = pool[Math.floor(rng() * pool.length)] || pool[0];
  state.gacha.pulls.unshift({ id: item.id, name: item.name, rarity: item.rarity, at: now.getTime() });
  state.gacha.pulls = state.gacha.pulls.slice(0, 24);
  if (!state.cosmetics.owned.includes(item.id)) state.cosmetics.owned.push(item.id);
  return { ok: true, item };
}

export function placeBet(state, goal, wager, now = new Date()) {
  if (state.bet.active) return { ok: false, reason: "You already have a play-money challenge open." };
  const g = Math.floor(Number(goal));
  const w = Math.floor(Number(wager));
  if (!g || g < 50) return { ok: false, reason: "Set a goal of at least 50 steps." };
  if (!w || w < 1) return { ok: false, reason: "Wager at least 1 play-money coin." };
  if (w > state.stats.coins) return { ok: false, reason: "Not enough play-money coins." };
  state.stats.coins -= w;
  state.bet.active = { goal: g, wager: w, date: dateKey(now), at: now.getTime() };
  return { ok: true };
}

export function resolveBet(state, now = new Date()) {
  const b = state.bet.active;
  if (!b) return { ok: false, reason: "No challenge is open." };
  if (state.stats.todaySteps < b.goal && b.date === dateKey(now)) {
    return { ok: false, reason: "Goal not met yet. Abandon if you want to close it." };
  }
  const won = state.stats.todaySteps >= b.goal && b.date === dateKey(now);
  if (won) state.stats.coins += b.wager * 2;
  state.bet.history.unshift({ ...b, won, at: now.getTime() });
  state.bet.history = state.bet.history.slice(0, 20);
  state.bet.active = null;
  return { ok: true, won };
}

export function abandonBet(state, now = new Date()) {
  const b = state.bet.active;
  if (!b) return { ok: false, reason: "No challenge is open." };
  state.bet.history.unshift({ ...b, won: false, at: now.getTime() });
  state.bet.history = state.bet.history.slice(0, 20);
  state.bet.active = null;
  return { ok: true, won: false };
}

export function buyCoupon(state, id) {
  const { COUPONS } = couponSource();
  const item = COUPONS.find((c) => c.id === id);
  if (!item) return { ok: false, reason: "Unknown coupon." };
  if (state.stats.coins < item.cost) return { ok: false, reason: "Not enough play-money coins." };
  state.stats.coins -= item.cost;
  const code = `KOI-DEMO-${Math.floor(1000 + Math.random() * 9000)}`;
  state.coupons.unshift({ id: item.id, name: item.name, code, at: Date.now() });
  state.coupons = state.coupons.slice(0, 20);
  return { ok: true, code, name: item.name };
}

function couponSource() {
  return {
    COUPONS: [
      { id: "cocoa", name: "Demo cocoa", cost: 30 },
      { id: "bookmark", name: "Demo bookmark", cost: 50 },
      { id: "park", name: "Demo park hour", cost: 80 },
    ],
  };
}

export function nextGeneration(state) {
  const cost = 4000;
  if (state.stats.totalSteps - state.family.spent < cost) {
    return { ok: false, reason: `Need ${cost} new steps since the last child.` };
  }
  state.family.spent += cost;
  const parent = state.family.nodes[state.family.nodes.length - 1];
  const n = state.family.nodes.length;
  const patterns = ["kohaku", "sanke", "ogon", "showa"];
  const fins = ["short", "long", "veil"];
  const hue = (parent.hue + Math.floor(Math.random() * 50) - 20 + 360) % 360;
  const pattern = Math.random() < 0.72 ? parent.pattern : patterns[Math.floor(Math.random() * patterns.length)];
  const fin = Math.random() < 0.75 ? parent.fins : fins[Math.floor(Math.random() * fins.length)];
  const name = CHILD_NAMES[n % CHILD_NAMES.length];
  const child = { id: `gen-${n}`, name, gen: parent.gen + 1, hue, pattern, fins: fin, parent: parent.id };
  state.family.nodes.push(child);
  return { ok: true, child };
}

export function sillyTitle(steps) {
  if (steps >= 100000) return "Emperor of Errands";
  if (steps >= 40000) return "Dragon of the Long Block";
  if (steps >= 15000) return "Duke of Detours";
  if (steps >= 5000) return "Mayor of Mild Pace";
  if (steps >= 1000) return "Baron of Bread Runs";
  if (steps >= 100) return "Squire of Sidewalks";
  return "Apprentice Ambler";
}

export function biomeIndex(state) {
  return Math.min(BIOMES.length - 1, Math.floor(milesOf(state) / 100));
}

export function litConstellations(state) {
  let left = state.stars.nightSteps;
  const lit = [];
  for (const c of CONSTELLATIONS) {
    if (left >= c.need) {
      lit.push(c.id);
      left -= c.need;
    } else break;
  }
  return lit;
}

export function ghostOpacity(state, now = new Date()) {
  const night = isNightHour(now.getHours()) ? 0.18 : 0;
  return clamp(milesOf(state) / 4 + night, 0.04, 1);
}

export function personalityLine(state) {
  const tone = state.personality.tone;
  const gentle = state.settings.gentle || state.settings.recovery;
  const pool = tone === "roast" && gentle ? GENTLE_ROASTS : LINES[tone] || LINES.warm;
  const line = pool[Math.floor(Math.random() * pool.length)];
  state.personality.last = line;
  return line;
}

export function spiralCells(n = 8) {
  const cells = [];
  let r = Math.floor((n - 1) / 2);
  let c = Math.floor((n - 1) / 2);
  const seen = new Set([`${r},${c}`]);
  cells.push([r, c]);
  const dirs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];
  let len = 1;
  let di = 0;
  while (cells.length < n * n && len < n * 2) {
    for (let twice = 0; twice < 2 && cells.length < n * n; twice++) {
      for (let i = 0; i < len && cells.length < n * n; i++) {
        r += dirs[di][0];
        c += dirs[di][1];
        if (r >= 0 && c >= 0 && r < n && c < n && !seen.has(`${r},${c}`)) {
          seen.add(`${r},${c}`);
          cells.push([r, c]);
        }
      }
      di = (di + 1) % 4;
    }
    len++;
  }
  for (let rr = 0; rr < n; rr++) {
    for (let cc = 0; cc < n; cc++) {
      if (!seen.has(`${rr},${cc}`)) cells.push([rr, cc]);
    }
  }
  return cells;
}

export function revealedSet(state) {
  const count = Math.min(64, 1 + Math.floor(milesOf(state) / 0.25));
  const spiral = spiralCells(8);
  const open = new Set();
  for (let i = 0; i < count && i < spiral.length; i++) {
    open.add(`${spiral[i][0]},${spiral[i][1]}`);
  }
  return open;
}

export function ghostSeries(state, now = new Date()) {
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const start = new Date(`${weekKey(now)}T12:00:00`);
  const thisWeek = [];
  const lastWeek = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const prev = new Date(d.getTime() - 7 * 86400000);
    thisWeek.push(state.stats.history[dateKey(d)]?.steps || 0);
    lastWeek.push(state.stats.history[dateKey(prev)]?.steps || 0);
  }
  const practice = Array.isArray(state.ghostRace.practice);
  return {
    labels,
    thisWeek,
    lastWeek: practice ? state.ghostRace.practice : lastWeek,
    practice,
  };
}

export function plantPracticeGhost(state) {
  state.ghostRace.practice = [1200, 800, 1500, 400, 2000, 900, 1100];
}

export function formatMeters(m) {
  if (m >= 1609) return `${(m / METERS_PER_MILE).toFixed(2)} mi`;
  return `${Math.round(m)} m`;
}

export function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

export function pledgeCents(state) {
  return Math.floor(state.stats.charitySteps / 1000) * 10;
}

export function recoveryTiers() {
  return [25, 50, 100, 200];
}

export function clueUnlocked(state, clue) {
  return milesOf(state) >= clue.mi;
}

export function bonusMerch(state) {
  return MERCH.filter((m) => state.stats.streak >= m.days || state.stats.longestStreak >= m.days);
}

export { CLUES, KOI_STAGES, BIOMES };
