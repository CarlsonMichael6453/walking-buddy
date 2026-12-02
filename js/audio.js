let ctx = null;
let master = null;
let ambience = null;
let music = null;
let musicTimer = 0;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function noiseBuffer(context, seconds = 2) {
  const length = Math.floor(context.sampleRate * seconds);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + white * 0.02) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
}

function stopNode(ref) {
  if (!ref) return;
  try {
    ref.stop?.();
    ref.nodes?.forEach((n) => n.stop?.());
  } catch {
    /* already stopped */
  }
  ref.nodes?.forEach((n) => {
    try {
      n.disconnect();
    } catch {
      /* ignore */
    }
  });
}

export function stopAmbience() {
  if (!ambience) return;
  stopNode(ambience);
  ambience = null;
}

export function startAmbience(id) {
  const context = ac();
  if (!context || !master) return false;
  stopAmbience();
  const nodes = [];
  const makeNoise = (type, freq, gainValue, playback = 1) => {
    const src = context.createBufferSource();
    src.buffer = noiseBuffer(context);
    src.loop = true;
    src.playbackRate.value = playback;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const gain = context.createGain();
    gain.gain.value = gainValue;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start();
    nodes.push(src, filter, gain);
  };
  if (id === "pond") {
    makeNoise("lowpass", 700, 0.35, 0.8);
    drip(context, nodes, 1800);
  } else if (id === "rain") {
    makeNoise("highpass", 1200, 0.22, 1.4);
    makeNoise("lowpass", 500, 0.18, 1);
  } else if (id === "forest") {
    makeNoise("lowpass", 400, 0.28, 0.45);
    makeNoise("bandpass", 900, 0.05, 0.7);
  } else if (id === "reef") {
    makeNoise("lowpass", 500, 0.3, 0.6);
    drip(context, nodes, 700);
  } else if (id === "night") {
    chirp(context, nodes);
    makeNoise("lowpass", 300, 0.08, 0.5);
  } else if (id === "wind") {
    makeNoise("lowpass", 280, 0.4, 0.35);
  } else if (id === "city") {
    makeNoise("lowpass", 180, 0.32, 0.5);
    makeNoise("bandpass", 240, 0.04, 0.8);
  } else if (id === "shrine") {
    bell(context, 528, 1.6);
    makeNoise("lowpass", 600, 0.12, 0.7);
  } else {
    makeNoise("lowpass", 600, 0.2, 0.8);
  }
  ambience = { nodes, stop() { nodes.forEach((n) => n.stop?.()); } };
  return true;
}

function drip(context, nodes, every) {
  const gain = context.createGain();
  gain.gain.value = 0.4;
  gain.connect(master);
  nodes.push(gain);
  const tick = () => {
    if (!ambience || !nodes.includes(gain)) return;
    const osc = context.createOscillator();
    const g = context.createGain();
    osc.frequency.value = 1400 + Math.random() * 800;
    osc.type = "sine";
    g.gain.setValueAtTime(0.0001, context.currentTime);
    g.gain.exponentialRampToValueAtTime(0.3, context.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.18);
    osc.connect(g);
    g.connect(gain);
    osc.start();
    osc.stop(context.currentTime + 0.2);
    window.setTimeout(tick, every + Math.random() * every);
  };
  window.setTimeout(tick, 400);
}

function chirp(context, nodes) {
  const gain = context.createGain();
  gain.gain.value = 0.25;
  gain.connect(master);
  nodes.push(gain);
  const tick = () => {
    if (!ambience || !nodes.includes(gain)) return;
    const osc = context.createOscillator();
    const g = context.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(3200, context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(2200, context.currentTime + 0.04);
    g.gain.setValueAtTime(0.0001, context.currentTime);
    g.gain.exponentialRampToValueAtTime(0.2, context.currentTime + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.05);
    osc.connect(g);
    g.connect(gain);
    osc.start();
    osc.stop(context.currentTime + 0.06);
    window.setTimeout(tick, 280 + Math.random() * 500);
  };
  tick();
}

export function chime() {
  const context = ac();
  if (!context) return;
  bell(context, 660, 0.4);
  bell(context, 990, 0.25);
}

function bell(context, freq, dur) {
  const osc = context.createOscillator();
  const g = context.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, context.currentTime);
  g.gain.exponentialRampToValueAtTime(0.5, context.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + dur);
  osc.connect(g);
  g.connect(master);
  osc.start();
  osc.stop(context.currentTime + dur + 0.05);
}

export function stopMusic() {
  window.clearTimeout(musicTimer);
  musicTimer = 0;
  if (music?.osc) {
    try {
      music.osc.stop();
      music.osc.disconnect();
    } catch {
      /* ignore */
    }
  }
  music = null;
}

export function startMusic(getBpm) {
  const context = ac();
  if (!context || !master) return false;
  stopMusic();
  const scale = [0, 2, 4, 7, 9, 12, 9, 7];
  let step = 0;
  let next = context.currentTime + 0.05;
  music = { getBpm };
  const tick = () => {
    if (!music) return;
    const bpm = Math.max(60, Math.min(168, music.getBpm() || 72));
    const interval = 60 / bpm;
    while (next < context.currentTime + 0.25) {
      const osc = context.createOscillator();
      const g = context.createGain();
      const semi = scale[step % scale.length];
      osc.type = "triangle";
      osc.frequency.value = 220 * 2 ** (semi / 12);
      g.gain.setValueAtTime(0.0001, next);
      g.gain.exponentialRampToValueAtTime(0.4, next + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, next + Math.min(0.4, interval * 0.9));
      osc.connect(g);
      g.connect(master);
      osc.start(next);
      osc.stop(next + interval);
      next += interval;
      step += 1;
    }
    musicTimer = window.setTimeout(tick, 80);
  };
  tick();
  return true;
}

export function musicOn() {
  return Boolean(music);
}

export function ambienceOn() {
  return Boolean(ambience);
}

export function breathTone(on) {
  const context = ac();
  if (!context || !master) return;
  if (!on) {
    if (breathTone.osc) {
      try {
        breathTone.osc.stop();
      } catch {
        /* ignore */
      }
      breathTone.osc = null;
    }
    return;
  }
  if (breathTone.osc) return;
  const osc = context.createOscillator();
  const g = context.createGain();
  osc.type = "sine";
  osc.frequency.value = 196;
  g.gain.value = 0.08;
  osc.connect(g);
  g.connect(master);
  osc.start();
  breathTone.osc = osc;
}
