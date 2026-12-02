# KoiFlame Walking Buddy

A mobile-first walking game for Michael Carlson (studio: KoiFlame). Steps feed a koi that grows from fry to dragon koi, and the same steps move fifty smaller modes. The pond and every mode are 3D scenes (Three.js, vendored for offline use): animated water, a swimming koi that grows, and a low-poly centerpiece for the rest. One shared renderer caps its pixel ratio, pauses while the app is hidden, and drops to a low-power path on modest phones or when reduced motion is on. Drag to orbit and pinch to zoom. Themes and backgrounds recolor the sky, fog, and lights. It is a static site: open it in Safari, add it to the iPhone home screen, and it keeps working offline.

**Live:** https://carlsonmichael6453.github.io/walking-buddy/

The files are on `main` and ready to be served from the repository root. GitHub Pages still has to be turned on once: repository **Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save**. The credential available while building this repo cannot change that setting (`Resource not accessible by integration`). After that save, the URL above is the installed app.

Progress stays in `localStorage` on the device. There is no account and no backend.

## Play

1. Open the site in Safari (or any modern mobile browser).
2. Name yourself and the koi.
3. On the **Walk** tab, tap **Allow motion & steps**. On iPhone, that tap is what shows the DeviceMotion permission prompt.
4. Tap **Start walk**. The page asks for location so it can measure distance and speed.
5. At a desk, use the dashed **Simulate steps** box (+100, +500, +1000). Those steps are labeled as a demo and still count in the game.

The bottom bar is Pond, Walk, Modes, Journal, and Settings. Every mode also lives in the Modes hub.

## Step tracking and anti-cheat

- The pedometer listens to `devicemotion` after you allow it. It looks for a rhythmic peak in acceleration, with a short gap so one bump is not many steps.
- While a walk is active, Geolocation watches distance and speed.
- A GPS stretch faster than about **7 mph** is treated as a ride: the distance is dropped, and shakes for the next few seconds are not counted as steps.
- If the phone moves much farther than the steps can explain (a stride over about 1.8 m), the extra distance is capped.
- Tiny GPS jumps and poor accuracy are ignored.
- When GPS is off, or you use **Simulate steps**, distance is estimated at about 0.76 m per step.

## The modes

**Growing**

1. **Koi pond** (main). Steps feed the koi through fry, fingerling, young, adult, elder, and dragon koi. KoiFlame branding, a living pond, and seasonal dress when the calendar (or a preview) says so.
2. **Bonsai** with route styles: informal, cascade, windswept, slanting, literati, broom.
3. **Seasonal garden.** Every 1,000 steps plants a seed. The bed follows the season.
4. **Forest.** A new biome every 100 miles, starting in Lantern Meadow.
5. **Tiny planet.** Water, life, air, and stone shift as you walk, keep a streak, and hit hills.
6. **City builder.** A building about every 350 steps, up to a small skyline.
7. **Coral reef.** A coral for each day you pass 40 steps.
8. **Egg hatching.** Choose an egg. Steps warm it until it hatches.
9. **Blob pet.** Shape follows pace, hilliness, and the weather forecast from a walk’s location.
10. **Family tree.** A later koi inherits pattern and fins, then drifts a little.

**Pets**

11. **Yard dog** that loses spirits when days are skipped, and cheers up when you walk. Gentle and Recovery modes soften that.
12. **Story buddy.** A serial page every half mile.
13. **Ghost** that fades in with miles, a bit faster after dusk.
14. **Robot** built from parts that drop at step milestones.
15. **Personality**: warm, comic, or roast. Roasts stay kind in Gentle and Recovery.
16. **Shelter adopt** with a charity tie-in that is explicitly a placeholder. No real donation is made.
17. **Duo buddy** stored on this phone, plus a demo partner button.

**Adventure**

18. **Story pages** unlocked by miles, including the turn at two miles.
19. **Virtual routes:** Bend to Portland (about 175 miles) and the Oregon Trail (about 2,170 miles), with postcards. Trail distances are the historic route, not a claim that you walked it.
20. **Fantasy journey.** An original parody, *The Circlet and the Kettle*. Not affiliated with any famous fantasy saga.
21. **Fog of war.** A quarter mile reveals another map cell.
22. **Detective.** Clues for *The Missing Lantern* at mile marks, then a guess.
23. **Spaceship** powered by steps. Systems come online as charge builds.
24. **Twist.** The captain is not the one walking. It opens at two miles.
25. **Dungeon.** Each finished walk of at least 20 steps is another floor.

**Collecting**

26. **Creature dex** for terrain, pace, time of day, and weather.
27. **Landmark stamps** at step milestones.
28. **Step gacha.** A pull costs 400 steps. There is nothing to buy.
29. **Constellations** from night steps, with a desk “stargaze anyway” switch.
30. **Ambient sounds** synthesized with WebAudio (no audio files).
31. **Field journal.** A photo from the camera or library, and a tag you choose. No automatic labeling.

**Social (this phone, or a demo)**

32. **Shared tree.** Your steps water it. A demo friend can visit.
33. **Guild boss.** Weekly. Your steps hit; demo guildmates swing too.
34. **Couples walk.** Two dots walk toward each other. The other person can be entered here or advanced with a demo.
35. **Family board** with silly titles. Add the people in the house.
36. **Ghost race** of this week against last week. A practice ghost fills in if last week is empty.
37. **Territory.** Demo blocks every 250 steps, plus rough GPS blocks during a located walk.

**Rewards (mock)**

38. **Coins and coupons.** Steps mint play coins. Coupons are souvenirs and are not redeemable.
39. **Charity steps.** A fictional pledge to a placeholder cause. No money moves.
40. **Streak merch.** Pin, tee, scarf, and poster art. Nothing ships.
41. **KoiFlame closet.** Cosmetics from imaginary studio games (Ember Kart, Pond Poker, Flame Fisher) plus gacha pulls. Equip them on the koi.
42. **Self-bet.** Wager play coins on today’s steps. Nothing can be cashed out.

**Mindful**

43. **Mood check-ins** before and after a walk, with a small chart.
44. **Breathing garden.** A four-count breath. Rounds open blooms.
45. **Gentle mode** for low-energy days and chronic illness. The daily goal drops to 600 steps, copy stays kind, and one rest day a week can hold a streak.
46. **Recovery mode.** Goals at 25, 50, 100, and 200 steps. A short finished walk plants a sprout. The daily goal is 100.
47. **Memory book.** One photo, a caption, and the date. Kept on this phone.

**Wild**

48. **Pace music.** A pentatonic WebAudio line whose tempo follows recent pace.
49. **AR-ish overlay.** The camera behind your creature. It is a sticker, not a tracked map. If the camera is denied, the creature still shows.
50. **Seasonal events.** Halloween (October 15–31) and Christmas (December), plus previews. A seasonal collar can be claimed for free.

## Settings

Settings remembers, on this phone:

- 12 color themes
- 10 accent colors
- 14 backgrounds, including an animated gradient, starry night, pond water, forest, sunset, neon, and paper
- 12 fonts from Google Fonts (Fraunces, Nunito, Outfit, Literata, Quicksand, DM Sans, Playfair, Caveat, Space Grotesk, Zen Maru Gothic, Josefin Sans, Karla)
- Light and dark
- Four font sizes
- Sound and reduced motion

You can export or import the save as JSON, or reset it.

## Install on an iPhone

1. Open the live site in Safari.
2. Tap Share.
3. Tap **Add to Home Screen**.
4. Open KoiFlame from the icon. It runs standalone, uses the safe areas around the notch and home indicator, and the service worker keeps the app shell offline.

Motion and location still need the in-app buttons the first time. iOS only shows the motion prompt from a tap.

## Privacy

- Steps, photos, names, and settings stay in `localStorage`.
- Photos are scaled down before they are saved. If storage fills up, the oldest photos are dropped first.
- A walk that is allowed to use location may request a weather summary from Open-Meteo so the blob can react. If that request fails, the rest of the game still runs.
- Coins, coupons, charity totals, and bets are play values. They are not money.

## Local preview

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`. Service workers need `http://` or `https://`, not a `file://` URL.

Logic checks:

```bash
node --test tests/logic.test.js
```

## Project shape

Plain HTML, CSS, and ES modules. No build step. GitHub Pages serves the repository root.

| Path | Role |
| --- | --- |
| `index.html` | App shell, safe areas, install metadata |
| `css/app.css` | Themes, backgrounds, pond, layout |
| `js/logic.js` | Steps, anti-cheat, growth rules |
| `js/content.js` | Modes, stories, catalogs |
| `js/screens.js` | Screens |
| `js/app.js` | Navigation, settings, sessions |
| `sw.js` | Offline cache |
| `manifest.webmanifest` | Home-screen install |
