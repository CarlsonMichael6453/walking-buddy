import { applyGps, creditSteps, noteSensors } from "./logic.js";
import { update } from "./state.js";

let motionOn = false;
let watchId = null;
let smooth = 0;
let prev = 0;
let high = 1.2;
let low = -1.2;
let lastStepAt = 0;
let stepMarks = [];
let hillSamples = [];
let lastWeatherAt = 0;

export function motionStatus() {
  if (typeof window === "undefined") return "unavailable";
  if (!("DeviceMotionEvent" in window)) return "unavailable";
  return motionOn ? "listening" : "ready";
}

export function needsMotionPrompt() {
  return (
    typeof DeviceMotionEvent !== "undefined" &&
    typeof DeviceMotionEvent.requestPermission === "function"
  );
}

export async function enableMotion() {
  try {
    if (needsMotionPrompt()) {
      const result = await DeviceMotionEvent.requestPermission();
      if (result !== "granted") {
        update((s) => {
          s.sensors.motion = "denied";
        });
        return { ok: false, reason: "Motion permission was denied. You can still use Simulate steps." };
      }
    } else if (!("DeviceMotionEvent" in window)) {
      update((s) => {
        s.sensors.motion = "unavailable";
      });
      return { ok: false, reason: "This browser has no motion sensor. Simulate steps still works." };
    }
    attachMotion();
    update((s) => {
      s.sensors.motion = "granted";
    });
    return { ok: true };
  } catch {
    update((s) => {
      s.sensors.motion = "unavailable";
    });
    return { ok: false, reason: "Motion sensors did not start. Simulate steps still works." };
  }
}

export function attachMotionIfGranted(state) {
  if (state.sensors.motion === "granted") attachMotion();
}

function attachMotion() {
  if (motionOn) return;
  window.addEventListener("devicemotion", onMotion);
  motionOn = true;
}

function onMotion(event) {
  const acc = event.accelerationIncludingGravity || event.acceleration;
  if (!acc || acc.x == null) return;
  let mag = Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0);
  if (mag > 0 && mag < 4) mag *= 9.80665;
  smooth = smooth === 0 ? mag : smooth * 0.9 + mag * 0.1;
  const lin = mag - smooth;
  if (lin > high) high = lin;
  else high = high * 0.995 + lin * 0.005;
  if (lin < low) low = lin;
  else low = low * 0.995 + lin * 0.005;
  const span = Math.max(1.4, high - low);
  const threshold = Math.max(1.15, span * 0.38);
  const now = Date.now();
  if (lin > threshold && prev <= threshold && now - lastStepAt > 280) {
    lastStepAt = now;
    stepMarks.push(now);
    stepMarks = stepMarks.filter((t) => now - t < 20000);
    const pace = stepMarks.length * 3;
    const hilliness = hillScore();
    update((s) => {
      noteSensors(s, { pace, hilliness });
      return creditSteps(s, 1, "sensor", new Date());
    });
  }
  prev = lin;
  hillSamples.push(Math.abs(lin));
  if (hillSamples.length > 40) hillSamples.shift();
}

function hillScore() {
  if (hillSamples.length < 8) return 0;
  const mean = hillSamples.reduce((a, b) => a + b, 0) / hillSamples.length;
  const variance = hillSamples.reduce((a, b) => a + (b - mean) ** 2, 0) / hillSamples.length;
  return Math.max(0, Math.min(1, variance / 6));
}

export function paceNow() {
  const now = Date.now();
  stepMarks = stepMarks.filter((t) => now - t < 20000);
  return stepMarks.length * 3;
}

export function startGeo() {
  if (!navigator.geolocation) {
    update((s) => {
      s.sensors.geo = "unavailable";
    });
    return { ok: false, reason: "This browser has no location. Distance will be estimated from steps." };
  }
  if (watchId != null) return { ok: true };
  watchId = navigator.geolocation.watchPosition(onFix, onGeoError, {
    enableHighAccuracy: true,
    maximumAge: 2000,
    timeout: 12000,
  });
  update((s) => {
    s.sensors.geo = "watching";
  });
  return { ok: true };
}

export function stopGeo() {
  if (watchId != null && navigator.geolocation) {
    navigator.geolocation.clearWatch(watchId);
  }
  watchId = null;
  update((s) => {
    if (s.sensors.geo === "watching") s.sensors.geo = "idle";
  });
}

function onFix(pos) {
  const point = {
    lat: pos.coords.latitude,
    lng: pos.coords.longitude,
    accuracy: pos.coords.accuracy,
    speed: pos.coords.speed,
  };
  update((s) => {
    const result = applyGps(s, point, new Date());
    return [{ type: "gps", reason: result.reason, structural: false }];
  });
  maybeWeather(point);
}

function onGeoError() {
  update((s) => {
    s.sensors.geo = "denied";
    s.walk.lastNote = "Location unavailable — distance estimated from steps";
  });
}

async function maybeWeather(point) {
  const now = Date.now();
  if (now - lastWeatherAt < 30 * 60 * 1000) return;
  lastWeatherAt = now;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${point.lat}&longitude=${point.lng}&current=temperature_2m,weather_code,wind_speed_10m`;
    const res = await fetch(url);
    if (!res.ok) return;
    const data = await res.json();
    const current = data.current || {};
    update((s) => {
      noteSensors(s, {
        weather: {
          code: current.weather_code,
          temp: current.temperature_2m,
          wind: current.wind_speed_10m,
          at: Date.now(),
        },
      });
    });
  } catch {
    /* offline or blocked; blob uses season instead */
  }
}
