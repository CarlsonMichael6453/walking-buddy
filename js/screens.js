import {
  ACCENTS,
  BACKGROUNDS,
  BEND_ROUTE,
  BIOMES,
  BUILDING_TYPES,
  CATEGORIES,
  CAUSES,
  CLUES,
  CONSTELLATIONS,
  COUPONS,
  CREATURES,
  CROSS_GAME,
  DETECTIVE_ANSWER,
  FANTASY_CHAPTERS,
  FONTS,
  GACHA_POOL,
  MERCH,
  MODES,
  MOODS,
  ROBOT_PARTS,
  SHELTER_PETS,
  SHIP_SYSTEMS,
  SIZES,
  SOUNDS,
  STAMPS,
  STORY_PAGES,
  TAGS,
  THEMES,
  TRAIL_ROUTE,
  weatherKind,
} from "./content.js";
import {
  GACHA_COST,
  activeEvent,
  biomeIndex,
  bonusMerch,
  dailyGoal,
  formatMeters,
  ghostOpacity,
  ghostSeries,
  koiStage,
  litConstellations,
  milesOf,
  nextKoiStage,
  pledgeCents,
  recoveryTiers,
  revealedSet,
  seasonFor,
  sillyTitle,
} from "./logic.js";
import { safePhoto } from "./media.js";
import { bars, bonsaiSvg, esc, koiSvg, meter, ring } from "./present.js";

export function viewHtml(route, state, ui) {
  if (!state.welcomeSeen || route.name === "welcome") return welcome(state);
  if (route.name === "walk") return walk(state, ui);
  if (route.name === "modes") return hub(state, ui);
  if (route.name === "journal") return journalHome(state);
  if (route.name === "settings") return settings(state);
  if (route.name === "mode") return modePage(route.id, state, ui);
  return pond(state);
}

function welcome(state) {
  return `<section class="stack">
    <p class="kicker">KoiFlame</p>
    <h1>A pond that keeps your walking.</h1>
    <p class="lede">Michael Carlson’s walking buddy. Steps feed a koi, and fifty smaller worlds come along for the route. Everything stays on this phone.</p>
    <div class="pond-scene" aria-hidden="true"><div class="sky"><div class="sun"></div></div><div class="water"><div class="swimmer"><div class="koi-scale" style="--koi-scale:.8">${koiSvg(state, koiStage(0))}</div></div></div></div>
    <label class="field">Your name<input id="welcome-walker" maxlength="24" value="${esc(state.profile.name)}" autocomplete="nickname"></label>
    <label class="field">Koi name<input id="welcome-koi" maxlength="18" value="${esc(state.koi.name)}"></label>
    <button type="button" class="btn" data-act="welcome">Begin</button>
    <p class="note">On iPhone, the Walk tab has the motion permission button. At a desk, use the labeled Simulate steps control.</p>
  </section>`;
}

function pond(state) {
  const stage = koiStage(state.stats.totalSteps);
  const next = nextKoiStage(state.stats.totalSteps);
  const goal = dailyGoal(state);
  const pct = state.stats.todaySteps / goal;
  const event = activeEvent(state);
  const span = next ? next.steps - stage.steps : 1;
  const into = next ? (state.stats.totalSteps - stage.steps) / span : 1;
  return `<section class="stack">
    <div class="pond-scene ${event ? `event-${event}` : ""}" id="pond-scene">
      <div class="sky"><div class="sun"></div>${event === "christmas" ? lights() : ""}${event === "halloween" ? `<div class="pumpkin"></div>` : ""}</div>
      <div class="water">
        <div class="caustic"></div>
        <div class="lilypad p1"></div>
        <div class="lilypad p2"></div>
        <div class="swimmer"><div class="koi-scale" style="--koi-scale:${stage.scale}">${koiSvg(state, stage)}</div></div>
        <div class="bubbles"><span></span><span></span><span></span></div>
      </div>
      ${event === "christmas" ? `<div class="snow"></div>` : ""}
    </div>
    <div class="spread">
      <div>
        <p class="kicker" data-bind="stage">${esc(stage.name)}</p>
        <h1 data-bind="koi-name">${esc(state.koi.name)}</h1>
      </div>
      <div class="tiny">pattern<br><b>${esc(state.koi.pattern)}</b></div>
    </div>
    ${meter("koi", into * 100, next ? `Steps toward ${next.name}` : "Dragon koi", next ? `${state.stats.totalSteps} / ${next.steps}` : "Grown")}
    <article class="card stats">
      ${ring(pct)}
      <div class="stat"><b data-bind="today">${state.stats.todaySteps}</b><span>today</span></div>
      <div class="stat"><b data-bind="miles">${milesOf(state).toFixed(2)}</b><span>miles</span></div>
    </article>
    <p class="note">Goal ${goal.toLocaleString()} steps · streak <span data-bind="streak-inline">${state.stats.streak}</span> · ${formatMeters(state.stats.totalMeters)} walked</p>
    <div class="row">
      <button type="button" class="btn grow" data-go="walk">${state.walk.active ? "Walk is live" : "Start a walk"}</button>
      <button type="button" class="btn demo" data-act="sim" data-n="100">Simulate steps</button>
    </div>
    <div class="row">
      ${["bonsai", "garden", "dog", "mood"].map((id) => {
        const mode = MODES.find((m) => m.id === id);
        return `<button type="button" class="chip" data-go="mode" data-id="${id}">${esc(mode.name)}</button>`;
      }).join("")}
    </div>
  </section>`;
}

function lights() {
  const colors = ["#ff5a3c", "#ffd56a", "#7dffb3", "#8ec5ff", "#ff8ad4"];
  return `<div class="lights">${colors.concat(colors).map((c) => `<i style="--c:${c}"></i>`).join("")}</div>`;
}

function walk(state, ui) {
  const goal = dailyGoal(state);
  const elapsed = state.walk.active && state.walk.startedAt ? Math.floor((Date.now() - state.walk.startedAt) / 1000) : 0;
  const mins = Math.floor(elapsed / 60);
  const secs = String(elapsed % 60).padStart(2, "0");
  const mph = (state.sensors.lastSpeedMps || 0) * 2.23694;
  return `<section class="stack">
    <p class="kicker">Pedometer</p>
    <h1 data-bind="today">${state.stats.todaySteps.toLocaleString()}</h1>
    <p class="lede">Steps today. This session: <b data-bind="session">${state.walk.active ? state.walk.steps : 0}</b></p>
    ${(state.settings.gentle || state.settings.recovery) ? `<p class="note">${state.settings.recovery ? "Recovery mode is on. Tiny goals count, and rest is allowed." : "Gentle mode is on. A shorter day still keeps the streak."}</p>` : ""}
    <article class="card stats">
      <div class="stat"><b data-bind="clock">${state.walk.active ? `${mins}:${secs}` : "—"}</b><span>time</span></div>
      <div class="stat"><b data-bind="session-mi">${state.walk.active ? (state.walk.meters / 1609.344).toFixed(2) : milesOf(state).toFixed(2)}</b><span>${state.walk.active ? "session mi" : "all miles"}</span></div>
      <div class="stat"><b data-bind="pace">${Math.round(state.sensors.pace || 0)}</b><span>steps/min</span></div>
    </article>
    ${meter("goal", (state.stats.todaySteps / goal) * 100, "Daily goal", `${state.stats.todaySteps} / ${goal}`)}
    <article class="card stack">
      <h2>Walk versus ride</h2>
      <p data-bind="gps-note">${esc(state.walk.lastNote)}</p>
      <p class="note">GPS speed over about 7 mph is dropped (${mph.toFixed(1)} mph last sample). Distance that outruns your steps is capped. Shakes during a fast stretch are not counted as steps.</p>
      <p class="tiny">Rejected stretches: ${state.stats.rejectedSegments} · ignored steps: ${state.stats.rejectedSteps}</p>
    </article>
    <article class="card stack">
      <h2>Sensors</h2>
      <p class="note">Motion: ${esc(state.sensors.motion)}. Location: ${esc(state.sensors.geo)}. iPhone shows the motion prompt from the button below — it has to be a tap.</p>
      <button type="button" class="btn secondary" data-act="enable-motion">Allow motion & steps</button>
      ${state.walk.active
        ? `<button type="button" class="btn" data-act="stop-ask">End walk</button>`
        : `<button type="button" class="btn" data-act="start-walk">Start walk</button>`}
      ${ui.askAfter ? `${moodPicker("after", "How do you feel now?")}<button type="button" class="btn secondary" data-act="stop-skip">Skip check-out</button>` : ""}
      ${!state.walk.active ? moodPicker("before", "Optional check-in before you go") : ""}
    </article>
    <section class="demo-box stack">
      <h2>Simulate steps</h2>
      <p>Demo only, for a desk or a phone without motion sensors. Simulated steps count in the game and are labeled in the walk log. They are not a real walk.</p>
      <div class="row">
        <button type="button" class="btn demo grow" data-act="sim" data-n="100">+100</button>
        <button type="button" class="btn demo grow" data-act="sim" data-n="500">+500</button>
        <button type="button" class="btn demo grow" data-act="sim" data-n="1000">+1000</button>
      </div>
    </section>
  </section>`;
}

function moodPicker(when, title) {
  return `<div class="stack"><p>${title}</p><div class="row">${MOODS.map((m) => `<button type="button" class="chip" data-act="mood" data-when="${when}" data-v="${m.v}">${m.glyph} ${m.label}</button>`).join("")}</div></div>`;
}

function hub(state, ui) {
  const cats = [{ id: "all", label: "All" }, ...CATEGORIES];
  return `<section class="stack">
    <p class="kicker">Modes</p>
    <h1>Fifty ways the walk shows up.</h1>
    <label class="field">Search<input id="hub-search" value="${esc(ui.hubQuery)}" placeholder="Koi, ghost, charity…"></label>
    <div class="chips">${cats.map((c) => `<button type="button" class="chip" data-act="cat" data-cat="${c.id}" aria-pressed="${ui.hubCat === c.id}">${c.label}</button>`).join("")}</div>
    <div class="mode-list" id="hub-list">${hubCards(state, ui)}</div>
  </section>`;
}

export function hubCards(state, ui) {
  const q = ui.hubQuery.trim().toLowerCase();
  const items = MODES.filter((m) => (ui.hubCat === "all" || m.cat === ui.hubCat) && (!q || `${m.name} ${m.blurb} ${m.cat}`.toLowerCase().includes(q)));
  if (!items.length) return `<p class="note">Nothing matches.</p>`;
  return items.map((m) => `<button type="button" class="mode-card" data-go="${m.id === "koi" ? "pond" : "mode"}" ${m.id === "koi" ? "" : `data-id="${m.id}"`}>
      <span class="num">${m.num}</span>
      <span><b>${esc(m.name)}</b><small>${esc(m.blurb)}</small><small>${esc(progressLine(m.id, state))}</small></span>
    </button>`).join("");
}

function modePage(id, state, ui) {
  const mode = MODES.find((m) => m.id === id);
  if (!mode) return `<p>That mode wandered off.</p>`;
  const body = painters[id]?.(state, ui) || `<p class="note">${esc(mode.blurb)}</p>`;
  return `<article class="stack mode">
    <button type="button" class="btn secondary small" data-go="modes">All modes</button>
    <p class="kicker">${esc(CATEGORIES.find((c) => c.id === mode.cat)?.label || "")} · ${mode.num}</p>
    <h1>${esc(mode.name)}</h1>
    <p class="lede">${esc(mode.blurb)}</p>
    ${body}
  </article>`;
}

function progressLine(id, state) {
  const stage = koiStage(state.stats.totalSteps);
  const map = {
    koi: stage.name,
    bonsai: state.bonsai.style,
    garden: `${state.garden.seeds.length} seeds`,
    forest: BIOMES[biomeIndex(state)].name,
    planet: "terraforming",
    city: `${state.city.buildings.length} buildings`,
    reef: `${state.reef.days.length} corals`,
    eggs: `${state.eggs.filter((e) => e.hatched).length}/3 hatched`,
    blob: state.blob.name,
    family: `${state.family.nodes.length} koi`,
    dog: `${Math.round(state.dog.happiness)} mood`,
    storybuddy: `${state.storyBuddy.log.length} pages`,
    ghost: `${Math.round(ghostOpacity(state) * 100)}% visible`,
    robot: `${state.robot.parts.length}/8 parts`,
    personality: state.personality.tone,
    shelter: state.shelter.pet || "looking",
    duo: `${state.duo.youSteps + state.duo.themSteps} shared`,
    pages: `${STORY_PAGES.filter((p) => milesOf(state) >= p.mi).length} open`,
    routes: `${milesOf(state).toFixed(1)} mi`,
    fantasy: `${FANTASY_CHAPTERS.filter((p) => milesOf(state) >= p.mi).length} chapters`,
    fog: `${revealedSet(state).size}/64`,
    detective: state.detective.solved ? "solved" : "open case",
    ship: `${Math.floor(state.stats.totalSteps / 100)} charge`,
    twist: state.twist.revealed ? "revealed" : "still walking",
    dungeon: `floor ${state.dungeon.floors.length}`,
    dex: `${Object.keys(state.dex.found).length}/${CREATURES.length}`,
    stamps: `${state.stamps.got.length}/${STAMPS.length}`,
    gacha: `${state.gacha.bank}/${GACHA_COST}`,
    stars: `${litConstellations(state).length}/${CONSTELLATIONS.length}`,
    sounds: `${state.sounds.unlocked.length} sounds`,
    journal: `${state.journal.entries.length} photos`,
    tree: `care ${Math.floor(state.tree.care + state.tree.friendCare)}`,
    guild: `${Math.min(100, Math.round(((state.guild.damage + state.guild.ally) / 20000) * 100))}%`,
    couples: `${milesOf(state).toFixed(1)} mi`,
    board: sillyTitle(state.stats.totalSteps),
    race: "this week",
    territory: `${state.territory.sim + Object.keys(state.territory.cells).length} blocks`,
    shop: `${state.stats.coins} coins`,
    charity: `${state.stats.charitySteps} pledged`,
    merch: `${bonusMerch(state).length} unlocked`,
    cosmetics: state.cosmetics.equipped,
    bet: state.bet.active ? "open" : "none",
    mood: `${state.mood.length} check-ins`,
    breath: `${state.breath.blooms} blooms`,
    gentle: state.settings.gentle ? "on" : "off",
    recovery: `${state.recovery.sprouts} sprouts`,
    memories: `${state.memories.length} photos`,
    music: "WebAudio",
    ar: "camera",
    events: activeEvent(state) || "off season",
  };
  return map[id] || "";
}

const painters = {
  koi: (s) => `<p class="note">The pond on the first tab is the full scene. ${esc(s.koi.name)} is a ${esc(koiStage(s.stats.totalSteps).name)}.</p><button type="button" class="btn" data-go="pond">Open the pond</button>`,
  bonsai: (s) => {
    const level = 1 + Math.floor(s.stats.totalSteps / 800);
    const styles = ["informal", "cascade", "windswept", "slanting", "literati", "broom"];
    return `${bonsaiSvg(s.bonsai.style, level)}
      <p class="note">Route style changes the trunk. Steps add foliage. Pruning is a flourish, not a cost.</p>
      <div class="chips">${styles.map((st) => `<button type="button" class="chip" data-act="bonsai" data-style="${st}" aria-pressed="${s.bonsai.style === st}">${st}</button>`).join("")}</div>
      <button type="button" class="btn secondary" data-act="prune">Prune (${s.bonsai.prunes})</button>`;
  },
  garden: (s) => {
    const season = seasonFor();
    const toward = s.stats.totalSteps % 1000;
    const plots = s.garden.seeds.slice(-12);
    return `<p class="note">Season right now: ${season}. Next seed in ${1000 - toward} steps.</p>
      ${meter("seed", toward / 10, "Toward the next seed", `${toward} / 1000`)}
      <div class="plots">${plots.map((seed) => {
        const age = s.stats.totalSteps - (seed.i + 1) * 1000;
        const bloom = age > 800;
        return `<div class="plot ${bloom ? "bloom" : ""}" style="--leaf:${season === "autumn" ? "#e07a3d" : "#8dce73"};--petal:${season === "winter" ? "#d7e6f2" : "#ff8fab"}"><i></i><small>${esc(seed.kind)}</small></div>`;
      }).join("") || `<p class="note">Bare soil. 1,000 steps plants the first seed.</p>`}</div>`;
  },
  forest: (s) => {
    const index = biomeIndex(s);
    const miles = milesOf(s);
    const into = (miles % 100) / 100;
    return `${meter("biome", index >= BIOMES.length - 1 ? 100 : into * 100, BIOMES[index].name, `${miles.toFixed(1)} mi`)}
      <p>${esc(BIOMES[index].line)}</p>
      <div class="stack">${BIOMES.map((b, i) => `<div class="spread"><span>${i <= index ? "●" : "○"} ${esc(b.name)}</span><span class="tiny">${i * 100} mi</span></div>`).join("")}</div>`;
  },
  planet: (s) => `<div class="planet-wrap"><div class="sphere" style="--water:${s.planet.water}%;--life:${s.planet.life / 100};--air:${s.planet.air / 100}"><div class="land"></div><div class="sea"></div><div class="clouds"></div></div></div>
    ${meter("water", s.planet.water, "Water")}
    ${meter("life", s.planet.life, "Life")}
    ${meter("air", s.planet.air, "Air")}
    ${meter("stone", s.planet.stone, "Stone from hills")}`,
  city: (s) => `<div class="skyline">${s.city.buildings.map((b, i) => `<div class="bldg" style="height:${40 + (i % 5) * 18}px" title="${esc(b.name)}"></div>`).join("") || `<p class="note">Empty lot. A building arrives every 350 steps.</p>`}</div>
    <p class="note">${s.city.buildings.length} of 24 plots filled.</p>`,
  reef: (s) => `<p class="note">${s.reef.days.length} walk day${s.reef.days.length === 1 ? "" : "s"}. A day counts after 40 steps.</p>
    <div class="plots">${s.reef.days.slice(-12).map((d, i) => `<div class="plot" style="background:${["#0e6b6b", "#148080", "#1a9090"][i % 3]}"><i style="background:#ff8fab;height:${30 + (i % 4) * 10}%"></i><small>${esc(d.slice(5))}</small></div>`).join("")}</div>`,
  eggs: (s) => `<div class="eggs">${s.eggs.map((egg) => `<article class="card row">
      <div class="egg-shape ${egg.hatched ? "hatched" : ""}" style="--shell:${egg.id === "moss" ? "#b7d7a8" : egg.id === "cinder" ? "#888" : "#ffd56a"}"></div>
      <div class="stack" style="flex:1">
        <strong>${esc(egg.name)}</strong>
        ${meter(`egg-${egg.id}`, (egg.progress / egg.need) * 100, egg.hatched ? "Hatched" : "Warmth", `${Math.min(egg.progress, egg.need)} / ${egg.need}`)}
        <button type="button" class="btn small secondary" data-act="egg" data-id="${egg.id}" aria-pressed="${s.eggFocus === egg.id}">${s.eggFocus === egg.id ? "Receiving steps" : "Warm this egg"}</button>
      </div>
    </article>`).join("")}</div>`,
  blob: (s) => {
    const pace = s.sensors.pace || 0;
    const form = pace >= 130 ? "comet" : pace > 0 && pace < 90 ? "loaf" : "buddy";
    const weather = weatherKind(s.sensors.weather?.code);
    const hills = s.sensors.hilliness > 0.45;
    return `<div class="spikes">${hills ? "<b></b><b></b><b></b>" : ""}</div>
      <div class="blob" data-form="${form}" data-weather="${esc(weather)}" style="--hue:${s.blob.hue}"><div class="eyes"><i></i><i></i></div></div>
      <p class="note">${esc(s.blob.name)} is ${form === "comet" ? "stretched by pace" : form === "loaf" ? "round and unhurried" : "just themselves"}. Weather: ${esc(weather)}. ${hills ? "Hill spikes are out." : "No hill spikes right now."}</p>
      <label class="field">Name<input id="blob-name" maxlength="18" value="${esc(s.blob.name)}"></label>
      <button type="button" class="btn secondary" data-act="rename" data-which="blob">Save name</button>
      <p class="tiny">Pace updates while the motion sensor is on. Weather fills in after a walk shares location, from a public forecast.</p>`;
  },
  family: (s) => `<div class="stack">${s.family.nodes.map((n) => `<article class="card"><strong>${esc(n.name)}</strong> · gen ${n.gen}<div class="tiny">${esc(n.pattern)} · ${esc(n.fins)} fins · hue ${n.hue}${n.parent ? ` · child of ${esc(s.family.nodes.find((p) => p.id === n.parent)?.name || "")}` : ""}</div></article>`).join("")}</div>
    <button type="button" class="btn" data-act="generation">Raise the next koi</button>
    <p class="note">Costs 4,000 steps since the last child. Traits mostly copy, then drift.</p>`,
  dog: (s) => `<div class="dog ${s.dog.happiness < 40 ? "sad" : ""}"><div class="ear l"></div><div class="ear r"></div><div class="head"><div class="face"><i></i><i></i></div></div></div>
    ${meter("dog", s.dog.happiness, `${s.dog.name}'s spirits`, s.dog.happiness < 40 ? "misses you" : "glad")}
    <p class="note">Skipped days lower the mood${s.settings.gentle || s.settings.recovery ? ", more gently while Gentle or Recovery is on" : ""}. Walks and simulated steps bring it back. Missed days noticed: ${s.dog.missedDays}.</p>
    <p>Tricks learned: ${s.dog.tricks.length ? s.dog.tricks.map(esc).join(", ") : "none yet"}.</p>
    <label class="field">Name<input id="dog-name" maxlength="18" value="${esc(s.dog.name)}"></label>
    <button type="button" class="btn secondary" data-act="rename" data-which="dog">Save name</button>`,
  storybuddy: (s) => `<div class="stack">${s.storyBuddy.log.length ? s.storyBuddy.log.map((line, i) => `<article class="card"><p class="tiny">Half-mile ${i + 1}</p><p>${esc(line)}</p></article>`).join("") : `<p class="note">The first page unlocks at half a mile.</p>`}</div>`,
  ghost: (s) => {
    const opacity = ghostOpacity(s);
    return `<div class="ghost-fig" style="--ghost:${opacity.toFixed(2)}"></div>
      <p>Visible ${Math.round(opacity * 100)}%. Miles make them solid. After dusk they come in a little faster.</p>
      <p class="note">They have been beside you for ${s.ghost.seen.toLocaleString()} counted steps.</p>`;
  },
  robot: (s) => `<div class="robot">
      <div class="antenna ${s.robot.parts.includes("antenna") ? "on" : ""}" data-part></div>
      <div class="head ${s.robot.parts.includes("plate") ? "on" : ""}" data-part></div>
      <div class="eye ${s.robot.parts.includes("eye") ? "on" : ""}" data-part style="left:58px"></div>
      <div class="eye ${s.robot.parts.includes("eye") ? "on" : ""}" data-part style="left:78px"></div>
      <div class="body ${s.robot.parts.includes("core") ? "on" : ""}" data-part></div>
      <div class="arm l ${s.robot.parts.includes("arm") ? "on" : ""}" data-part></div>
      <div class="arm r ${s.robot.parts.includes("bolt") ? "on" : ""}" data-part></div>
      <div class="leg l ${s.robot.parts.includes("leg") ? "on" : ""}" data-part></div>
      <div class="leg r ${s.robot.parts.includes("gear") ? "on" : ""}" data-part></div>
    </div>
    <div class="stack">${ROBOT_PARTS.map((p) => `<div class="spread"><span>${s.robot.parts.includes(p.id) ? "●" : "○"} ${esc(p.name)}</span><span class="tiny">${p.steps} steps</span></div>`).join("")}</div>`,
  personality: (s) => `<div class="row">${["warm", "comic", "roast"].map((tone) => `<button type="button" class="chip" data-act="tone" data-tone="${tone}" aria-pressed="${s.personality.tone === tone}">${tone}</button>`).join("")}</div>
    <article class="card"><p>${esc(s.personality.last || "Tap for a line. Roast softens itself in Gentle and Recovery mode.")}</p></article>
    <button type="button" class="btn" data-act="talk">Say something</button>`,
  shelter: (s) => `<p class="warn">Placeholder charity. Adopting here does not contact a shelter and does not move money.</p>
    <div class="stack">${SHELTER_PETS.map((pet) => `<article class="card"><strong>${esc(pet.name)}</strong> · ${esc(pet.kind)}<p class="note">${esc(pet.line)}</p><button type="button" class="btn small" data-act="adopt" data-id="${pet.id}" aria-pressed="${s.shelter.pet === pet.id}">${s.shelter.pet === pet.id ? "Adopted" : "Adopt"}</button></article>`).join("")}</div>
    <p class="note">Fictional pledge from steps: $${(pledgeCents(s) / 100).toFixed(2)} at 10¢ per 1,000 steps. Still not a donation.</p>`,
  duo: (s) => {
    const total = s.duo.youSteps + s.duo.themSteps;
    return `${meter("duo", Math.min(100, total / 50), "Shared steps toward a pal", `${total} / 5000`)}
      <p>You ${s.duo.youSteps.toLocaleString()} · ${esc(s.duo.partner)} ${s.duo.themSteps.toLocaleString()}</p>
      <label class="field">Partner name on this phone<input id="duo-name" maxlength="24" value="${esc(s.duo.partner)}"></label>
      <div class="row"><button type="button" class="btn secondary" data-act="rename" data-which="duo">Save</button><button type="button" class="btn demo" data-act="duo-demo">Demo partner +200</button></div>
      <p class="note">Local only. The demo button pretends a partner walked.</p>`;
  },
  pages: (s) => chapterList(STORY_PAGES, milesOf(s)),
  routes: (s) => routeBlock(BEND_ROUTE, s) + routeBlock(TRAIL_ROUTE, s),
  fantasy: (s) => `<p class="warn">Original story. Not affiliated with any famous fantasy saga.</p>${chapterList(FANTASY_CHAPTERS, milesOf(s))}`,
  fog: (s) => {
    const open = revealedSet(s);
    let html = `<p class="note">${open.size} of 64 cells. A quarter mile lifts the next one.</p><div class="fog">`;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const key = `${r},${c}`;
        const seen = open.has(key);
        const kind = (r * 3 + c) % 5 === 0 ? "water" : (r + c) % 4 === 0 ? "hill" : (r * c) % 7 === 0 ? "town" : "";
        const mark = seen && (r + c) % 7 === 0 ? "<mark></mark>" : "";
        html += `<div class="cell ${seen ? `open ${kind}` : ""}">${mark}</div>`;
      }
    }
    return `${html}</div>`;
  },
  detective: (s) => {
    const miles = milesOf(s);
    return `<div class="stack">${CLUES.map((clue) => `<article class="card ${miles >= clue.mi ? "" : "postcard locked"}"><h2>${miles >= clue.mi ? esc(clue.title) : `Locked · ${clue.mi} mi`}</h2>${miles >= clue.mi ? `<p>${esc(clue.text)}</p>` : ""}</article>`).join("")}</div>
      ${s.detective.solved ? `<p class="good">Solved. The lantern never left. ${esc(s.koi.name)} was carrying the warmth.</p>` : `<p>When you have a guess:</p><div class="row">
        <button type="button" class="chip" data-act="guess" data-id="stranger">A stranger</button>
        <button type="button" class="chip" data-act="guess" data-id="ghost">The ghost</button>
        <button type="button" class="chip" data-act="guess" data-id="koi">The koi</button>
      </div>`}`;
  },
  ship: (s) => {
    const charge = s.stats.totalSteps;
    return `<p>Charge ${charge.toLocaleString()}. Astro miles ${(charge / 100).toFixed(1)}.</p>
      ${SHIP_SYSTEMS.map((sys) => meter(sys.id, Math.min(100, (charge / sys.steps) * 100), sys.name, charge >= sys.steps ? "online" : `${sys.steps} steps`)).join("")}`;
  },
  twist: (s) => s.twist.revealed
    ? `<article class="card"><h2>You were walking.</h2><p>Captain Lumen was a coat the story wore. The red cord is yours. The koi has been the chronicler, and the footsteps were never anyone else's. Two miles was enough to say it plainly.</p></article>`
    : `<article class="card"><h2>Captain Lumen is ahead.</h2><p class="note">The pages still follow the captain. Keep going. Something at two miles does not want to stay polite. You have ${milesOf(s).toFixed(2)} miles.</p></article>`,
  dungeon: (s) => `<div class="stack">${s.dungeon.floors.length ? [...s.dungeon.floors].reverse().map((f) => `<article class="card"><h2>Floor ${f.floor} · ${esc(f.room)}</h2><p>${esc(f.text)}</p><p class="tiny">${f.steps} steps</p></article>`).join("") : `<p class="note">End a walk of at least 20 steps to descend.</p>`}</div>`,
  dex: (s) => `<div class="dex-grid">${CREATURES.map((c) => `<article class="dex ${s.dex.found[c.id] ? "got" : ""}"><strong>${s.dex.found[c.id] ? esc(c.name) : "???"}</strong><p class="tiny">${esc(c.terrain)}</p><p class="note">${s.dex.found[c.id] ? "Found" : esc(c.hint)}</p></article>`).join("")}</div>`,
  stamps: (s) => `<div class="stamp-grid">${STAMPS.map((st) => `<article class="stamp ${s.stamps.got.includes(st.id) ? "got" : ""}"><strong>${s.stamps.got.includes(st.id) ? esc(st.name) : "Locked"}</strong><p class="tiny">${esc(st.place)} · ${st.steps.toLocaleString()} steps</p></article>`).join("")}</div>`,
  gacha: (s) => `<p class="warn">No purchases. A pull costs ${GACHA_COST} walked steps. Coins are not involved.</p>
    ${meter("gacha", (s.gacha.bank / GACHA_COST) * 100, "Step bank", `${s.gacha.bank} / ${GACHA_COST}`)}
    <button type="button" class="btn" data-act="pull">Pull</button>
    <div class="stack">${s.gacha.pulls.map((p) => `<div class="spread"><span>${esc(p.name)}</span><span class="tiny">${esc(p.rarity)}</span></div>`).join("")}</div>`,
  stars: (s) => {
    const lit = new Set(litConstellations(s));
    return `<p class="note">Night steps: ${s.stars.nightSteps}. Desk stargaze ${s.stars.desk ? "is on, so daytime steps count" : "is off"}.</p>
      <button type="button" class="btn secondary" data-act="stargaze" aria-pressed="${s.stars.desk}">${s.stars.desk ? "Stargaze anyway: on" : "Stargaze anyway"}</button>
      <div class="stack">${CONSTELLATIONS.map((c) => `<article class="card"><strong>${lit.has(c.id) ? esc(c.name) : "Unlit"}</strong><svg class="constellation" viewBox="0 0 100 100">${c.stars.map((pt, i) => `<circle cx="${pt[0]}" cy="${pt[1]}" r="1.6" fill="${lit.has(c.id) ? "#fff" : "#445"}"/>${i ? `<line x1="${c.stars[i - 1][0]}" y1="${c.stars[i - 1][1]}" x2="${pt[0]}" y2="${pt[1]}" stroke="${lit.has(c.id) ? "#ffd56a" : "#223"}" stroke-width="0.6"/>` : ""}`).join("")}</svg></article>`).join("")}</div>`;
  },
  sounds: (s) => `<div class="stack">${SOUNDS.map((sound) => `<article class="card spread"><div><strong>${esc(sound.name)}</strong><p class="tiny">${s.sounds.unlocked.includes(sound.id) ? esc(sound.blurb) : `Unlocks at ${sound.steps} steps`}</p></div>${s.sounds.unlocked.includes(sound.id) ? `<button type="button" class="btn small" data-act="ambience" data-id="${sound.id}">Play</button>` : ""}</article>`).join("")}</div>
    <button type="button" class="btn secondary" data-act="ambience-stop">Stop sound</button>`,
  journal: (s) => photoForm("journal", s.journal.entries, "Tag the photo yourself."),
  tree: (s) => {
    const care = s.tree.care + s.tree.friendCare;
    const h = Math.min(160, 40 + care);
    return `<svg viewBox="0 0 200 180" class="bonsai" aria-hidden="true"><rect x="92" y="${170 - h}" width="16" height="${h}" fill="#6a442c"/><ellipse cx="100" cy="${170 - h}" rx="${30 + Math.min(40, care / 4)}" ry="22" fill="#3f8f55"/></svg>
      <p>Your care ${s.tree.care.toFixed(1)} · demo friends ${s.tree.friendCare.toFixed(1)}</p>
      <button type="button" class="btn demo" data-act="friend-water">Demo friend waters</button>`;
  },
  guild: (s) => {
    const ally = Math.floor(s.guild.ally + s.guild.damage * 0.35);
    const total = s.guild.damage + ally;
    return `<p class="warn">Demo guildmates. Nobody else is online.</p>
      <h2>Week of ${esc(s.guild.week)}</h2>
      ${meter("boss", Math.min(100, (total / 20000) * 100), "Boss wear", `${Math.min(total, 20000)} / 20000`)}
      <p>You ${s.guild.damage.toLocaleString()} · demo allies ${ally.toLocaleString()}</p>`;
  },
  couples: (s) => {
    const youX = Math.min(96, 6 + (milesOf(s) / s.couples.targetMi) * 88);
    const themX = Math.max(4, 94 - (s.couples.partnerMi / s.couples.targetMi) * 88);
    const met = youX >= themX;
    return `<div class="couple-map"><span class="walker-dot" style="left:${youX}%"></span><span class="walker-dot them" style="left:${themX}%"></span></div>
      <p>${met ? "You met in the middle." : `${esc(s.couples.partnerName)} is walking the other way.`}</p>
      <p class="note">You ${milesOf(s).toFixed(2)} mi · them ${s.couples.partnerMi.toFixed(2)} mi · together you are walking a ${s.couples.targetMi} mile gap.</p>
      <label class="field">Their name<input id="couple-name" maxlength="24" value="${esc(s.couples.partnerName)}"></label>
      <label class="field">Target miles<input id="couple-target" inputmode="decimal" value="${s.couples.targetMi}"></label>
      <div class="row"><button type="button" class="btn secondary" data-act="couple-save">Save</button><button type="button" class="btn demo" data-act="couple-demo">Demo +0.2 mi</button></div>`;
  },
  board: (s) => {
    const rows = [{ name: s.profile.name || "You", steps: s.stats.totalSteps, you: true }, ...s.familyBoard]
      .slice()
      .sort((a, b) => b.steps - a.steps);
    return `<div class="stack">${rows.map((r, i) => `<article class="card spread"><div><strong>${i + 1}. ${esc(r.name)}</strong><p class="tiny">${esc(sillyTitle(r.steps))}</p></div><b>${r.steps.toLocaleString()}</b></article>`).join("")}</div>
      <label class="field">Add a household walker<input id="board-name" maxlength="24" placeholder="Name"></label>
      <label class="field">Their steps<input id="board-steps" inputmode="numeric" value="0"></label>
      <button type="button" class="btn secondary" data-act="board-add">Add</button>
      <p class="note">Stored on this phone. Titles are silly on purpose.</p>`;
  },
  race: (s) => {
    const series = ghostSeries(s);
    return `${series.practice ? `<p class="warn">Practice ghost, not last week’s real steps.</p>` : ""}
      ${bars([series.thisWeek, series.lastWeek], series.labels)}
      <p class="tiny">Gold is this week. Teal is last week.</p>
      <button type="button" class="btn demo" data-act="practice-ghost">Plant a practice ghost</button>`;
  },
  territory: (s) => {
    const gps = Object.keys(s.territory.cells).length;
    return `<p>Demo blocks ${s.territory.sim} / 36 · GPS blocks ${gps}</p>
      <div class="fog">${Array.from({ length: 36 }, (_, i) => `<div class="cell ${i < s.territory.sim ? "open town" : ""}"></div>`).join("")}</div>
      <p class="note">A demo block every 250 steps. With location on during a walk, real blocks use a rough grid of where you were.</p>
      ${gps ? `<p class="tiny">${Object.keys(s.territory.cells).slice(0, 4).map(esc).join(" · ")}</p>` : ""}`;
  },
  shop: (s) => `<p class="warn">Play coins only. Coupons are souvenirs inside the app. They are not redeemable.</p>
    <p>Balance <b data-bind="coins">${s.stats.coins}</b></p>
    <div class="stack">${COUPONS.map((c) => `<article class="card"><strong>${esc(c.name)}</strong> · ${c.cost} coins<p class="note">${esc(c.detail)}</p><button type="button" class="btn small" data-act="buy" data-id="${c.id}">Take the demo coupon</button></article>`).join("")}</div>
    <div class="stack">${s.coupons.map((c) => `<p class="tiny">${esc(c.name)} · ${esc(c.code)}</p>`).join("")}</div>`,
  charity: (s) => `<p class="warn">Placeholder. No charity receives these steps or any money.</p>
    <div class="stack">${CAUSES.map((c) => `<button type="button" class="card" data-act="cause" data-id="${c.id}" aria-pressed="${s.charityCause === c.id}"><strong>${esc(c.name)}</strong><p class="note">${esc(c.detail)}</p></button>`).join("")}</div>
    <p>${s.stats.charitySteps.toLocaleString()} steps on the selected cause. Fictional pledge $${(pledgeCents(s) / 100).toFixed(2)}.</p>`,
  merch: (s) => `<p class="note">Display only. Nothing is for sale and nothing ships.</p><div class="merch-grid">${MERCH.map((item) => {
    const got = bonusMerch(s).some((m) => m.id === item.id);
    return `<article class="merch ${got ? "got" : ""}"><strong>${esc(item.name)}</strong><p class="tiny">${item.days}-day streak</p><p class="note">${got ? esc(item.line) : "Still folded."}</p></article>`;
  }).join("")}</div>`,
  cosmetics: (s) => {
    const owned = new Set(s.cosmetics.owned);
    const catalog = [{ id: "plain", name: "Plain", from: "Pond" }, ...CROSS_GAME.map((c) => ({ id: c.id, name: c.name, from: c.from })), ...GACHA_POOL.map((g) => ({ id: g.id, name: g.name, from: g.rarity }))];
    return `<div class="stack">${catalog.map((item) => `<div class="spread"><div><strong>${esc(item.name)}</strong><p class="tiny">${owned.has(item.id) ? esc(item.from) : "Locked"}</p></div>${owned.has(item.id) ? `<button type="button" class="btn small secondary" data-act="equip" data-id="${item.id}" aria-pressed="${s.cosmetics.equipped === item.id}">Wear</button>` : ""}</div>`).join("")}</div>
      <p class="note">Worn pieces show on the koi in the pond.</p>`;
  },
  bet: (s) => `<p class="warn">Play money only. Coins cannot be cashed out, and there is no real wager.</p>
    ${s.bet.active ? `<article class="card"><p>Open: ${s.bet.active.goal} steps today for ${s.bet.active.wager} coins.</p><p class="note">Today ${s.stats.todaySteps}. Winning returns double the wager (your stake plus a match).</p><div class="row"><button type="button" class="btn" data-act="resolve">Resolve</button><button type="button" class="btn secondary" data-act="abandon">Abandon</button></div></article>` : `<div class="stack"><label class="field">Step goal today<input id="bet-goal" inputmode="numeric" value="500"></label><label class="field">Wager coins<input id="bet-wager" inputmode="numeric" value="5"></label><button type="button" class="btn" data-act="bet">Place play-money bet</button></div>`}
    <div class="stack">${s.bet.history.slice(0, 5).map((b) => `<p class="tiny">${b.won ? "Won" : "Lost"} · ${b.goal} steps · ${b.wager} coins</p>`).join("")}</div>`,
  mood: (s) => moodBlock(s),
  breath: (s) => `<div class="breath-orb" id="breath-orb" data-phase="exhale"></div>
    <h2 id="breath-label">Ready</h2>
    <p class="note" id="breath-note">Four counts in, hold, out, hold. Four rounds grow a bloom. Blooms: <span data-bind="blooms">${s.breath.blooms}</span>.</p>
    <div class="row"><button type="button" class="btn" data-act="breath">Begin breathing</button><button type="button" class="btn secondary" data-act="breath-stop">Stop</button></div>
    <div class="plots">${Array.from({ length: Math.min(8, s.breath.blooms) }, () => `<div class="plot bloom"><i></i></div>`).join("")}</div>`,
  gentle: (s) => `<p>Gentle mode lowers the daily goal to 600 steps and softens missed-day language, including the dog and the roast voice. It is for chronic illness, low energy, and days that are already full.</p>
    <button type="button" class="btn" data-act="toggle" data-key="gentle" aria-pressed="${s.settings.gentle}">${s.settings.gentle ? "Gentle mode is on" : "Turn on gentle mode"}</button>
    <button type="button" class="btn secondary" data-act="rest">Use this week’s rest day</button>
    <p class="note">One rest day a week keeps a streak without a walk. ${s.stats.restWeek ? `Last used week of ${esc(s.stats.restWeek)}.` : "None used yet."}</p>`,
  recovery: (s) => `<p>Recovery mode sets the goal at 100 steps and celebrates 25, 50, 100, and 200. Ending a walk of 25 steps or more plants a sprout.</p>
    <button type="button" class="btn" data-act="toggle" data-key="recovery" aria-pressed="${s.settings.recovery}">${s.settings.recovery ? "Recovery mode is on" : "Turn on recovery mode"}</button>
    <div class="row">${recoveryTiers().map((n) => `<span class="chip" aria-pressed="${s.recovery.tiers.includes(n)}">${n}</span>`).join("")}</div>
    <p class="note">Sprouts ${s.recovery.sprouts}. Best walk in recovery ${s.recovery.best} steps.</p>
    <button type="button" class="btn secondary" data-act="rest">Rest day</button>`,
  memories: (s) => photoForm("memory", s.memories, "A photo from a walk, with your caption."),
  music: (s) => `<p>Tempo follows recent pace (${Math.round(s.sensors.pace || 0)} steps/min). Idle tempo is gentle. Generated in the browser.</p>
    <div class="row"><button type="button" class="btn" data-act="music">Play pace music</button><button type="button" class="btn secondary" data-act="music-stop">Stop</button></div>`,
  ar: (s) => `<div class="ar-stage" id="ar-stage">
      <div class="ar-fallback" id="ar-fallback"></div>
      <video id="ar-video" playsinline autoplay muted hidden></video>
      <div class="creature">${koiSvg(s, koiStage(s.stats.totalSteps))}</div>
      <div class="ar-ui stack">
        <button type="button" class="btn" data-act="ar">Use camera</button>
        <button type="button" class="btn secondary" data-act="ar-stop">Close camera</button>
        <p class="note" id="ar-note">The creature sits on top of the camera. If permission is denied, the pond color stays behind it.</p>
      </div>
    </div>`,
  events: (s) => {
    const current = activeEvent(s);
    return `<p>Today’s event: <b>${current ? esc(current) : "none"}</b>. Christmas runs through December. Halloween runs October 15–31. Preview either, any day.</p>
      <div class="row">
        <button type="button" class="chip" data-act="preview" data-id="auto" aria-pressed="${s.settings.eventPreview === "auto"}">Auto</button>
        <button type="button" class="chip" data-act="preview" data-id="halloween" aria-pressed="${s.settings.eventPreview === "halloween"}">Halloween</button>
        <button type="button" class="chip" data-act="preview" data-id="christmas" aria-pressed="${s.settings.eventPreview === "christmas"}">Christmas</button>
        <button type="button" class="chip" data-act="preview" data-id="off" aria-pressed="${s.settings.eventPreview === "off"}">Off</button>
      </div>
      ${current ? `<button type="button" class="btn" data-act="claim-event">${s.events.claimed.includes(current) ? "Seasonal collar claimed" : "Claim seasonal collar"}</button>` : ""}
      <p class="note">The collar is a cosmetic on your koi. Claiming it is free.</p>`;
  },
};

function chapterList(pages, miles) {
  return `<div class="stack">${pages.map((page) => {
    const open = miles >= page.mi;
    return `<article class="postcard ${open ? "" : "locked"}"><p class="tiny">${page.mi} mi</p><h2>${open ? esc(page.title) : "Still folded"}</h2>${open ? `<p>${esc(page.text)}</p>` : ""}</article>`;
  }).join("")}</div>`;
}

function routeBlock(route, state) {
  const miles = milesOf(state);
  const pct = Math.min(100, (miles / route.total) * 100);
  return `<article class="card stack"><h2>${esc(route.name)}</h2><p class="note">${esc(route.blurb)}</p>
    ${meter(route.id, pct, `${miles.toFixed(2)} / ${route.total} mi`)}
    ${route.stops.map((stop) => `<article class="postcard ${miles >= stop.mi ? "" : "locked"}"><p class="tiny">${stop.mi} mi · ${esc(stop.place)}</p>${miles >= stop.mi ? `<p>${esc(stop.text)}</p>` : `<p>Postcard waiting.</p>`}</article>`).join("")}
  </article>`;
}

function photoForm(kind, entries, help) {
  return `<p class="note">${help} Photos are resized and kept in local storage on this device. Up to 8.</p>
    <label class="field">Camera or library<input id="${kind}-file" type="file" accept="image/*" capture="environment"></label>
    ${kind === "journal" ? `<div class="chips" id="${kind}-tags">${TAGS.map((tag) => `<button type="button" class="chip" data-act="tag" data-kind="${kind}" data-tag="${tag}">${tag}</button>`).join("")}</div><p class="tiny" id="${kind}-tag-label">Tag: none yet</p>` : ""}
    <label class="field">${kind === "journal" ? "Note" : "Caption"}<textarea id="${kind}-note" maxlength="140"></textarea></label>
    <button type="button" class="btn" data-act="save-photo" data-kind="${kind}">Save photo</button>
    <div class="photos">${entries.map((entry) => safePhoto(entry.src) ? `<figure><img alt="${esc(entry.tag || entry.caption || "Walk photo")}" src="${entry.src}"><figcaption>${esc(entry.tag || "")} ${esc(entry.note || entry.caption || "")}</figcaption></figure>` : "").join("")}</div>`;
}

function moodBlock(state) {
  const rows = state.mood.slice(0, 10);
  if (!rows.length) return `<p class="note">Check in from the Walk tab before and after. The pairs will gather here.</p>`;
  const max = 5;
  return `<div class="bars">${rows.slice().reverse().map((row) => `<div><i style="height:${((row.before || 0) / max) * 100}%"></i><i class="last" style="height:${((row.after || 0) / max) * 100}%"></i><span>${row.after && row.before ? (row.after >= row.before ? "+" : "−") : "·"}</span></div>`).join("")}</div>
    <p class="tiny">Gold is before, teal is after. Newest on the right.</p>
    <div class="stack">${rows.map((row) => `<p class="tiny">${row.before ? `before ${row.before}` : "no before"} → ${row.after ? `after ${row.after}` : "no after"} · ${row.steps} steps</p>`).join("")}</div>`;
}

function journalHome(state) {
  return `<section class="stack">
    <p class="kicker">Journal</p>
    <h1>What the walk felt like.</h1>
    <div class="row">
      <button type="button" class="chip" data-go="mode" data-id="mood">Mood chart</button>
      <button type="button" class="chip" data-go="mode" data-id="journal">Field journal</button>
      <button type="button" class="chip" data-go="mode" data-id="memories">Memory book</button>
    </div>
    ${moodBlock(state)}
    <h2>Latest photos</h2>
    <div class="photos">${[...state.journal.entries, ...state.memories].slice(0, 4).map((entry) => safePhoto(entry.src) ? `<figure><img alt="" src="${entry.src}"></figure>` : "").join("") || `<p class="note">No photos yet.</p>`}</div>
  </section>`;
}

function settings(state) {
  return `<section class="stack">
    <p class="kicker">Settings</p>
    <h1>Make it yours.</h1>
    <article class="card"><p class="preview-type">The koi remembers every step.</p><p class="note">Preview follows the font, size, and colors below.</p></article>
    <h2>Light and dark</h2>
    <div class="row">
      <button type="button" class="chip" data-act="setting" data-key="scheme" data-value="dark" aria-pressed="${state.settings.scheme === "dark"}">Dark</button>
      <button type="button" class="chip" data-act="setting" data-key="scheme" data-value="light" aria-pressed="${state.settings.scheme === "light"}">Light</button>
    </div>
    <h2>Font size</h2>
    <div class="row">${SIZES.map((size) => `<button type="button" class="chip" data-act="setting" data-key="fontSize" data-value="${size.id}" aria-pressed="${state.settings.fontSize === size.id}">${size.label}</button>`).join("")}</div>
    <h2>Color themes</h2>
    <div class="swatches">${THEMES.map((theme) => `<button type="button" class="swatch" data-act="setting" data-key="theme" data-value="${theme.id}" aria-pressed="${state.settings.theme === theme.id}">${esc(theme.label)}</button>`).join("")}</div>
    <h2>Accent</h2>
    <div class="swatches">${ACCENTS.map((accent) => `<button type="button" class="swatch color" style="background:${accent.hex}" aria-label="${esc(accent.label)}" data-act="setting" data-key="accent" data-value="${accent.id}" aria-pressed="${state.settings.accent === accent.id}"></button>`).join("")}</div>
    <h2>Backgrounds</h2>
    <div class="swatches">${BACKGROUNDS.map((bg) => `<button type="button" class="swatch" data-act="setting" data-key="bg" data-value="${bg.id}" aria-pressed="${state.settings.bg === bg.id}">${esc(bg.label)}</button>`).join("")}</div>
    <h2>Fonts</h2>
    <div class="font-list">${FONTS.map((font) => `<button type="button" class="btn secondary" style="font-family:${font.stack}" data-act="setting" data-key="font" data-value="${font.id}" aria-pressed="${state.settings.font === font.id}">${esc(font.label)}</button>`).join("")}</div>
    <h2>Comfort</h2>
    <div class="stack">
      <button type="button" class="btn secondary" data-act="toggle" data-key="sound" aria-pressed="${state.settings.sound}">Sound ${state.settings.sound ? "on" : "off"}</button>
      <button type="button" class="btn secondary" data-act="toggle" data-key="reducedMotion" aria-pressed="${state.settings.reducedMotion}">Reduced motion ${state.settings.reducedMotion ? "on" : "off"}</button>
      <button type="button" class="btn secondary" data-go="mode" data-id="gentle">Gentle mode</button>
      <button type="button" class="btn secondary" data-go="mode" data-id="recovery">Recovery mode</button>
    </div>
    <h2>Names</h2>
    <label class="field">Walker<input id="walker-name" maxlength="24" value="${esc(state.profile.name)}"></label>
    <label class="field">Koi<input id="koi-name" maxlength="18" value="${esc(state.koi.name)}"></label>
    <div class="row">
      <button type="button" class="chip" data-act="pattern" data-pattern="kohaku">Kohaku</button>
      <button type="button" class="chip" data-act="pattern" data-pattern="sanke">Sanke</button>
      <button type="button" class="chip" data-act="pattern" data-pattern="ogon">Ogon</button>
      <button type="button" class="chip" data-act="pattern" data-pattern="showa">Showa</button>
    </div>
    <button type="button" class="btn" data-act="rename" data-which="profile">Save names</button>
    <h2>On your iPhone</h2>
    <p class="note">In Safari, tap Share, then Add to Home Screen. The icon, full-screen window, and offline copy come from the installed app. Motion permission is the Allow motion & steps button on the Walk tab.</p>
    <h2>Save file</h2>
    <div class="row">
      <button type="button" class="btn secondary" data-act="export">Export</button>
      <label class="btn secondary" style="display:inline-grid;place-items:center">Import<input id="import-file" type="file" accept="application/json" hidden></label>
      <button type="button" class="btn secondary" data-act="reset">Reset</button>
    </div>
    <p class="tiny">KoiFlame · a walking buddy made for Michael Carlson. Progress stays in local storage. No account, no backend.</p>
  </section>`;
}

export function meterMap(state) {
  const goal = dailyGoal(state);
  const stage = koiStage(state.stats.totalSteps);
  const next = nextKoiStage(state.stats.totalSteps);
  const span = next ? next.steps - stage.steps : 1;
  const map = {
    goal: (state.stats.todaySteps / goal) * 100,
    koi: next ? ((state.stats.totalSteps - stage.steps) / span) * 100 : 100,
    dog: state.dog.happiness,
    gacha: (state.gacha.bank / GACHA_COST) * 100,
    seed: (state.stats.totalSteps % 1000) / 10,
  };
  for (const egg of state.eggs) map[`egg-${egg.id}`] = (egg.progress / egg.need) * 100;
  map.water = state.planet.water;
  map.life = state.planet.life;
  map.air = state.planet.air;
  map.stone = state.planet.stone;
  map.duo = Math.min(100, (state.duo.youSteps + state.duo.themSteps) / 50);
  const boss = state.guild.damage + state.guild.ally + state.guild.damage * 0.35;
  map.boss = Math.min(100, (boss / 20000) * 100);
  const miles = milesOf(state);
  map.bend = Math.min(100, (miles / 175) * 100);
  map.trail = Math.min(100, (miles / 2170) * 100);
  map.biome = biomeIndex(state) >= BIOMES.length - 1 ? 100 : ((miles % 100) / 100) * 100;
  for (const sys of ["life", "nav", "sail", "canopy", "kettle"]) {
    const need = { life: 200, nav: 1000, sail: 3000, canopy: 8000, kettle: 15000 }[sys];
    map[sys] = Math.min(100, (state.stats.totalSteps / need) * 100);
  }
  return map;
}

export { DETECTIVE_ANSWER, moodPicker };
