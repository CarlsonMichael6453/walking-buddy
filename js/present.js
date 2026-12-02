export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

export function meter(id, pct, label, hint = "") {
  const p = Math.max(0, Math.min(100, Number(pct) || 0));
  return `<div class="meter-block">
    <div class="meter-label"><span>${esc(label)}</span><span>${hint || `${Math.round(p)}%`}</span></div>
    <div class="meter" role="meter" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(label)}"><span data-meter="${esc(id)}" style="width:${p}%"></span></div>
  </div>`;
}

export function ring(pct) {
  const c = 2 * Math.PI * 42;
  const p = Math.max(0, Math.min(1, pct));
  const off = c * (1 - p);
  return `<svg class="ring" viewBox="0 0 100 100" aria-hidden="true">
    <circle class="track" cx="50" cy="50" r="42"></circle>
    <circle class="value" data-ring cx="50" cy="50" r="42" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}"></circle>
  </svg>`;
}

const SHELLS = {
  kohaku: ["#fff8f3", "#e23d2b", "#ffd0c4", "#1a120c"],
  sanke: ["#fff8f3", "#e23d2b", "#f2f2f2", "#1a120c"],
  ogon: ["#ffe08a", "#fff6d0", "#ffd56a", "#3a2a08"],
  showa: ["#2a2a2a", "#e23d2b", "#f4f4f4", "#f6f1e8"],
};

export function koiSvg(state, stage) {
  const colors = SHELLS[state.koi.pattern] || SHELLS.kohaku;
  const dragon = stage.id === "dragon";
  const elder = stage.id === "elder" || dragon;
  const young = ["young", "adult", "elder", "dragon"].includes(stage.id);
  const hat = state.cosmetics.equipped;
  return `<svg viewBox="0 0 200 90" role="img" aria-label="${esc(state.koi.name)}, ${esc(stage.name)}">
    <defs>
      <linearGradient id="koiBody" x1="0" x2="1">
        <stop offset="0" stop-color="${colors[0]}"/>
        <stop offset="1" stop-color="${colors[2]}"/>
      </linearGradient>
      <linearGradient id="koiFlame" x1="0" x2="0" y1="1" y2="0">
        <stop offset="0" stop-color="#ff5a3c"/>
        <stop offset="1" stop-color="#ffe08a"/>
      </linearGradient>
    </defs>
    <g class="tail">
      <path d="M58 45 C28 18 12 22 18 45 C12 68 28 72 58 45Z" fill="${dragon ? "url(#koiFlame)" : colors[2]}"/>
      ${dragon ? `<path class="flame" d="M20 45 C4 28 0 18 10 12 C6 30 8 40 20 45Z" fill="url(#koiFlame)"/>` : ""}
    </g>
    <path d="M70 45 C78 22 130 16 160 40 C168 48 160 62 130 68 C96 76 74 66 70 45Z" fill="url(#koiBody)"/>
    <path d="M118 28 C130 12 150 14 156 30" fill="none" stroke="${colors[1]}" stroke-width="6" stroke-linecap="round"/>
    <path d="M96 58 C110 78 132 74 140 60" fill="${colors[2]}" opacity="0.9"/>
    <ellipse cx="124" cy="40" rx="16" ry="10" fill="${colors[1]}"/>
    <ellipse cx="96" cy="52" rx="10" ry="7" fill="${colors[1]}" opacity="0.9"/>
    ${state.koi.pattern === "sanke" ? `<ellipse cx="150" cy="48" rx="6" ry="5" fill="#222"/>` : ""}
    ${state.koi.pattern === "showa" ? `<ellipse cx="108" cy="36" rx="14" ry="8" fill="#f4efe6"/>` : ""}
    <circle cx="158" cy="38" r="3.2" fill="${colors[3]}"/>
    <circle cx="159" cy="37" r="1" fill="#fff"/>
    ${young ? `<path d="M150 34 C146 26 142 24 140 28" fill="none" stroke="${colors[3]}" stroke-width="1.4"/>` : ""}
    ${elder ? `<path d="M146 24 C150 10 162 12 156 26" fill="none" stroke="${dragon ? "#ffb15a" : colors[3]}" stroke-width="2"/>` : ""}
    ${hat && hat !== "plain" ? cosmeticMark(hat) : ""}
  </svg>`;
}

function cosmeticMark(id) {
  if (id === "dragon-crown" || id === "holly") {
    return `<path d="M148 20 L154 8 L160 20 L166 8 L172 20" fill="none" stroke="${id === "holly" ? "#2f7a45" : "#ffd56a"}" stroke-width="2"/>`;
  }
  if (id === "gold-bell" || id === "pond-poker") {
    return `<circle cx="132" cy="62" r="5" fill="#ffd56a"/>`;
  }
  if (id === "lantern-collar" || id === "ember-kart" || id === "tea-scarf") {
    return `<path d="M118 66 C130 74 148 72 156 64" fill="none" stroke="#ff5a3c" stroke-width="3"/>`;
  }
  if (id === "aurora-scale" || id === "flame-fin") {
    return `<ellipse cx="110" cy="42" rx="8" ry="5" fill="#7cf0ff" opacity="0.8"/>`;
  }
  return `<circle cx="140" cy="64" r="4" fill="#ffd56a"/>`;
}

export function bonsaiSvg(style, level) {
  const n = Math.max(1, Math.min(8, level));
  const trunks = {
    informal: "M100 190 C96 140 120 120 108 80 C100 56 90 50 96 36",
    cascade: "M120 40 C110 80 130 110 100 140 C70 170 60 180 40 188",
    windswept: "M70 190 C90 150 100 120 130 90 C150 70 160 60 150 40",
    slanting: "M80 190 C100 150 120 110 140 60",
    literati: "M100 190 C98 140 110 100 104 40",
    broom: "M100 190 C100 130 100 100 100 70",
  };
  let pads = "";
  for (let i = 0; i < n; i++) {
    const x = 40 + ((i * 37) % 120);
    const y = 30 + (i % 4) * 28;
    pads += `<ellipse cx="${x}" cy="${y}" rx="${18 + (i % 3) * 4}" ry="8" fill="#3f8f55"/>`;
  }
  return `<svg class="bonsai" viewBox="0 0 200 200" aria-hidden="true">
    <ellipse cx="100" cy="188" rx="70" ry="8" fill="#6b4226"/>
    <rect x="55" y="168" width="90" height="16" rx="4" fill="#8a5a32"/>
    <path d="${trunks[style] || trunks.informal}" fill="none" stroke="#6a442c" stroke-width="${style === "literati" ? 4 : 8}" stroke-linecap="round"/>
    ${pads}
  </svg>`;
}

export function bars(series, labels, className) {
  const max = Math.max(1, ...series.flat());
  return `<div class="bars" aria-hidden="true">${labels
    .map((label, i) => {
      const a = Math.round(((series[0][i] || 0) / max) * 100);
      const b = Math.round(((series[1][i] || 0) / max) * 100);
      return `<div><i style="height:${a}%"></i><i class="last" style="height:${b}%"></i><span>${label}</span></div>`;
    })
    .join("")}</div>`;
}
