import test from "node:test";
import assert from "node:assert/strict";
import {
  ACCENTS,
  BACKGROUNDS,
  FONTS,
  MODES,
  THEMES,
} from "../js/content.js";
import {
  MAX_WALK_MPS,
  abandonBet,
  biomeIndex,
  buyCoupon,
  createState,
  creditSteps,
  dailyGoal,
  evaluateSegment,
  koiStage,
  milesOf,
  placeBet,
  pullGacha,
  resolveBet,
  rollDay,
} from "../js/logic.js";

test("catalogs cover the promised surface", () => {
  assert.equal(MODES.length, 50);
  assert.equal(new Set(MODES.map((m) => m.id)).size, 50);
  assert.equal(new Set(MODES.map((m) => m.num)).size, 50);
  assert.ok(FONTS.length >= 8);
  assert.ok(THEMES.length >= 10);
  assert.ok(ACCENTS.length >= 10);
  assert.ok(BACKGROUNDS.length >= 12);
  assert.ok(Math.abs(MAX_WALK_MPS - 3.12928) < 0.001);
});

test("simulated steps feed distance, coins, stage, and a seed", () => {
  const state = createState(new Date("2026-12-02T15:00:00"));
  creditSteps(state, 1000, "simulate", new Date("2026-12-02T15:00:00"));
  assert.equal(state.stats.totalSteps, 1000);
  assert.ok(Math.abs(state.stats.totalMeters - 762) < 1);
  assert.equal(state.stats.coins, 40);
  assert.equal(koiStage(state.stats.totalSteps).id, "fingerling");
  assert.equal(state.garden.seeds.length, 1);
  assert.equal(state.reef.days.length, 1);
});

test("koi stages follow step thresholds", () => {
  assert.equal(koiStage(0).id, "fry");
  assert.equal(koiStage(400).id, "fingerling");
  assert.equal(koiStage(1500).id, "young");
  assert.equal(koiStage(5000).id, "adult");
  assert.equal(koiStage(15000).id, "elder");
  assert.equal(koiStage(40000).id, "dragon");
});

test("gps anti-cheat rejects rides and impossible strides", () => {
  const fast = evaluateSegment({ meters: 40, seconds: 10, steps: 12, accuracy: 8, reportedSpeed: null });
  assert.equal(fast.reason, "too-fast");
  assert.equal(fast.accept, 0);

  const edge = evaluateSegment({ meters: 31.2, seconds: 10, steps: 40, accuracy: 8, reportedSpeed: null });
  assert.equal(edge.reason, "ok");
  assert.equal(edge.accept, 31.2);

  const stride = evaluateSegment({ meters: 20, seconds: 8, steps: 8, accuracy: 6, reportedSpeed: null });
  assert.equal(stride.reason, "stride-cap");
  assert.ok(stride.accept < 20);

  const coasting = evaluateSegment({ meters: 30, seconds: 10, steps: 0, accuracy: 5, reportedSpeed: 2 });
  assert.equal(coasting.reason, "no-steps");

  const jitter = evaluateSegment({ meters: 2, seconds: 3, steps: 4, accuracy: 5, reportedSpeed: 0.4 });
  assert.equal(jitter.reason, "jitter");

  const fuzzy = evaluateSegment({ meters: 12, seconds: 6, steps: 10, accuracy: 80, reportedSpeed: 1 });
  assert.equal(fuzzy.reason, "poor-accuracy");
});

test("sensor steps are ignored while a ride is still in progress", () => {
  const now = new Date("2026-12-02T15:00:00");
  const state = createState(now);
  state.walk.active = true;
  state.walk.suppressUntil = now.getTime() + 15000;
  const ignored = creditSteps(state, 12, "sensor", now);
  assert.equal(state.stats.totalSteps, 0);
  assert.equal(state.stats.rejectedSteps, 12);
  assert.equal(ignored[0].type, "rejected-steps");
  creditSteps(state, 12, "simulate", new Date("2026-12-02T15:00:00"));
  assert.equal(state.stats.totalSteps, 12);
});

test("goals shrink in gentle and recovery modes", () => {
  const state = createState(new Date("2026-12-02T15:00:00"));
  assert.equal(dailyGoal(state), 2000);
  state.settings.gentle = true;
  assert.equal(dailyGoal(state), 600);
  state.settings.recovery = true;
  assert.equal(dailyGoal(state), 100);
  const events = creditSteps(state, 100, "simulate", new Date("2026-12-02T15:00:00"));
  assert.equal(state.stats.goalMet, true);
  assert.equal(state.stats.streak, 1);
  assert.ok(events.some((e) => e.type === "goal"));
});

test("a missed day resets the streak and saddens the dog", () => {
  const state = createState(new Date("2026-12-01T12:00:00"));
  state.stats.todayKey = "2026-12-01";
  state.stats.lastStreakDate = "2026-12-01";
  state.stats.streak = 4;
  state.dog.happiness = 80;
  rollDay(state, new Date("2026-12-03T12:00:00"));
  assert.equal(state.stats.streak, 0);
  assert.equal(state.dog.happiness, 64);
  assert.equal(state.stats.todayKey, "2026-12-03");
});

test("gacha spends steps, never coins", () => {
  const state = createState(new Date("2026-12-02T15:00:00"));
  const coins = state.stats.coins;
  creditSteps(state, 399, "simulate", new Date("2026-12-02T15:00:00"));
  assert.equal(pullGacha(state, new Date(), () => 0.5).ok, false);
  creditSteps(state, 1, "simulate", new Date("2026-12-02T15:00:00"));
  const pulled = pullGacha(state, new Date(), () => 0.5);
  assert.equal(pulled.ok, true);
  assert.equal(state.gacha.bank, 0);
  assert.ok(state.stats.coins >= coins);
  assert.ok(state.cosmetics.owned.includes(pulled.item.id));
});

test("self-bet is play money and cannot spend more than you have", () => {
  const state = createState(new Date("2026-12-02T15:00:00"));
  assert.equal(placeBet(state, 100, 25).ok, false);
  assert.equal(placeBet(state, 100, 10).ok, true);
  assert.equal(state.stats.coins, 10);
  assert.equal(resolveBet(state).ok, false);
  assert.equal(abandonBet(state).ok, true);
  assert.equal(state.bet.active, null);
  assert.equal(state.stats.coins, 10);
});

test("forest biomes and the twist wait for real distance", () => {
  const state = createState(new Date("2026-12-02T15:00:00"));
  assert.equal(biomeIndex(state), 0);
  creditSteps(state, 4224, "simulate", new Date("2026-12-02T15:00:00"));
  assert.ok(milesOf(state) >= 2);
  assert.equal(state.twist.revealed, true);
});

test("demo coupons deduct play coins", () => {
  const state = createState(new Date("2026-12-02T15:00:00"));
  state.stats.coins = 40;
  const bought = buyCoupon(state, "cocoa");
  assert.equal(bought.ok, true);
  assert.equal(state.stats.coins, 10);
  assert.match(bought.code, /^KOI-DEMO-/);
});
