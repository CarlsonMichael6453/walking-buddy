import { SAVE_KEY, createState, hydrate, rollDay, rollGuild } from "./logic.js";

let state = createState();
const listeners = new Set();
let timer = 0;

export function bootState() {
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
  } catch {
    raw = null;
  }
  state = hydrate(raw);
  rollDay(state);
  rollGuild(state);
  persist();
  return state;
}

export function getState() {
  return state;
}

export function replaceState(next) {
  state = next;
  persist();
  emit([]);
}

export function update(mutator) {
  const result = mutator(state);
  const events = Array.isArray(result) ? result : [];
  saveSoon();
  emit(events);
  return events;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit(events) {
  for (const fn of listeners) fn(state, events);
}

export function saveSoon() {
  window.clearTimeout(timer);
  timer = window.setTimeout(persist, 250);
}

export function persist() {
  window.clearTimeout(timer);
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    shedPhotos(state);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable; the session still runs */
    }
  }
}

function shedPhotos(current) {
  while (current.memories?.length) {
    current.memories.pop();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(current));
      return;
    } catch {
      /* keep shedding */
    }
  }
  while (current.journal?.entries?.length) {
    current.journal.entries.pop();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(current));
      return;
    } catch {
      /* keep shedding */
    }
  }
}

if (typeof window !== "undefined") window.addEventListener("pagehide", persist);
