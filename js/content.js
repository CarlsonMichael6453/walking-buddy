/** Static catalogs for KoiFlame Walking Buddy. Original copy; no network required. */

export const CATEGORIES = [
  { id: "growing", label: "Growing" },
  { id: "pets", label: "Pets" },
  { id: "adventure", label: "Adventure" },
  { id: "collecting", label: "Collecting" },
  { id: "social", label: "Social" },
  { id: "rewards", label: "Rewards" },
  { id: "mindful", label: "Mindful" },
  { id: "wild", label: "Wild" },
];

export const MODES = [
  { id: "koi", num: 1, cat: "growing", name: "Koi pond", blurb: "Steps feed a koi from fry to dragon. This is the heart of KoiFlame." },
  { id: "bonsai", num: 2, cat: "growing", name: "Bonsai", blurb: "Steps shape a little tree. Pick a route style and let the trunk follow." },
  { id: "garden", num: 3, cat: "growing", name: "Seasonal garden", blurb: "Every 1,000 steps plants a seed. The bed changes with the season." },
  { id: "forest", num: 4, cat: "growing", name: "Forest", blurb: "A new biome waits every 100 miles, starting from Lantern Meadow." },
  { id: "planet", num: 5, cat: "growing", name: "Tiny planet", blurb: "Terraform a marble world: water, life, air, and stone from how you walk." },
  { id: "city", num: 6, cat: "growing", name: "City builder", blurb: "A pocket skyline. New buildings arrive as the steps add up." },
  { id: "reef", num: 7, cat: "growing", name: "Coral reef", blurb: "Show up on a walk day and the reef grows another coral." },
  { id: "eggs", num: 8, cat: "growing", name: "Egg hatching", blurb: "Park your steps on an egg until it warms through and hatches." },
  { id: "blob", num: 9, cat: "growing", name: "Blob pet", blurb: "Pace, hills, and weather reshape a soft creature that walks with you." },
  { id: "family", num: 10, cat: "growing", name: "Family tree", blurb: "Later koi inherit color, pattern, and fins, with a small mutation." },
  { id: "dog", num: 11, cat: "pets", name: "Yard dog", blurb: "Cinder gets sad when days go by with no walk, and brightens when you return." },
  { id: "storybuddy", num: 12, cat: "pets", name: "Story buddy", blurb: "A companion tells the next page of a serial every half mile." },
  { id: "ghost", num: 13, cat: "pets", name: "Ghost", blurb: "A quiet ghost fades in as the miles stack, clearer after dusk." },
  { id: "robot", num: 14, cat: "pets", name: "Robot", blurb: "Collect parts from the path and assemble a walking machine." },
  { id: "personality", num: 15, cat: "pets", name: "Personality", blurb: "Choose warm, comic, or roast. The buddy talks in that voice." },
  { id: "shelter", num: 16, cat: "pets", name: "Shelter adopt", blurb: "Adopt a local pal. Charity tie-in is a placeholder — no real donations." },
  { id: "duo", num: 17, cat: "pets", name: "Duo buddy", blurb: "A shared pal on this phone. Add a demo partner if you are walking solo." },
  { id: "pages", num: 18, cat: "adventure", name: "Story pages", blurb: "A short original story unlocks another page about every mile." },
  { id: "routes", num: 19, cat: "adventure", name: "Virtual routes", blurb: "Walk Bend toward Portland, or set out on the Oregon Trail, and collect postcards." },
  { id: "fantasy", num: 20, cat: "adventure", name: "Fantasy journey", blurb: "An original parody quest. No famous rings, names, or trademarks." },
  { id: "fog", num: 21, cat: "adventure", name: "Fog of war", blurb: "Each quarter mile lifts fog from another cell of the world map." },
  { id: "detective", num: 22, cat: "adventure", name: "Detective", blurb: "Clues arrive at milestones. The case is The Missing Lantern." },
  { id: "ship", num: 23, cat: "adventure", name: "Spaceship", blurb: "Steps charge a small ship. Systems wake up as the battery fills." },
  { id: "twist", num: 24, cat: "adventure", name: "Twist", blurb: "Someone else seems to be the hero. Two miles in, the story turns." },
  { id: "dungeon", num: 25, cat: "adventure", name: "Dungeon", blurb: "Every finished walk descends one more floor." },
  { id: "dex", num: 26, cat: "collecting", name: "Creature dex", blurb: "Terrain, pace, weather, and time of day reveal creatures." },
  { id: "stamps", num: 27, cat: "collecting", name: "Landmark stamps", blurb: "Virtual monuments ink your book when step milestones land." },
  { id: "gacha", num: 28, cat: "collecting", name: "Step gacha", blurb: "Pulls are earned by steps. There is nothing to buy." },
  { id: "stars", num: 29, cat: "collecting", name: "Constellations", blurb: "Night steps connect original constellations. A desk stargaze switch is included." },
  { id: "sounds", num: 30, cat: "collecting", name: "Sound collection", blurb: "Unlock ambient places and play them with WebAudio. No audio files." },
  { id: "journal", num: 31, cat: "collecting", name: "Field journal", blurb: "Photograph a leaf or rock and tag it yourself. No AI." },
  { id: "tree", num: 32, cat: "social", name: "Shared tree", blurb: "You water it with steps. A demo friend can visit and water too." },
  { id: "guild", num: 33, cat: "social", name: "Guild boss", blurb: "A weekly boss. Your steps hit, and demo guildmates swing too." },
  { id: "couples", num: 34, cat: "social", name: "Couples walk", blurb: "Two dots walk toward each other. The partner can be you, a friend, or a demo." },
  { id: "board", num: 35, cat: "social", name: "Family board", blurb: "A local leaderboard with silly titles. Add the people in your house." },
  { id: "race", num: 36, cat: "social", name: "Ghost race", blurb: "This week against last week. Plant a practice ghost if last week is empty." },
  { id: "territory", num: 37, cat: "social", name: "Territory", blurb: "Capture street blocks while you walk. GPS cells if you allow location, plus demo blocks." },
  { id: "shop", num: 38, cat: "rewards", name: "Coin coupons", blurb: "Steps mint play coins. Coupons are mock tickets, not real offers." },
  { id: "charity", num: 39, cat: "rewards", name: "Charity steps", blurb: "Pledge steps to a placeholder cause. No money moves." },
  { id: "merch", num: 40, cat: "rewards", name: "Streak merch", blurb: "Streak days unlock studio merch art. Display only." },
  { id: "cosmetics", num: 41, cat: "rewards", name: "KoiFlame closet", blurb: "Cosmetics from imaginary KoiFlame games, plus anything the gacha gave you." },
  { id: "bet", num: 42, cat: "rewards", name: "Self-bet", blurb: "Challenge yourself for play coins. No real money, ever." },
  { id: "mood", num: 43, cat: "mindful", name: "Mood check-in", blurb: "Mark how you feel before and after a walk. A small chart keeps the pairs." },
  { id: "breath", num: 44, cat: "mindful", name: "Breathing garden", blurb: "A four-count breath. Each finished round grows a garden bloom." },
  { id: "gentle", num: 45, cat: "mindful", name: "Gentle mode", blurb: "For low-energy days and chronic illness. Consistency counts, not volume." },
  { id: "recovery", num: 46, cat: "mindful", name: "Recovery mode", blurb: "Tiny goals — 25, 50, 100, 200 steps — and a sprout for showing up." },
  { id: "memories", num: 47, cat: "mindful", name: "Memory book", blurb: "One photo from a walk, a caption, and the date. A private album on this phone." },
  { id: "music", num: 48, cat: "wild", name: "Pace music", blurb: "A pentatonic line whose tempo follows your recent pace. WebAudio only." },
  { id: "ar", num: 49, cat: "wild", name: "AR-ish overlay", blurb: "The camera behind your creature. It is a playful overlay, not a map lock." },
  { id: "events", num: 50, cat: "wild", name: "Seasonal events", blurb: "Halloween and Christmas dress the pond. Preview either one any day." },
];

export const KOI_STAGES = [
  { id: "fry", name: "Fry", steps: 0, scale: 0.62 },
  { id: "fingerling", name: "Fingerling", steps: 400, scale: 0.58 },
  { id: "young", name: "Young koi", steps: 1500, scale: 0.74 },
  { id: "adult", name: "Adult koi", steps: 5000, scale: 0.9 },
  { id: "elder", name: "Elder koi", steps: 15000, scale: 1.05 },
  { id: "dragon", name: "Dragon koi", steps: 40000, scale: 1.22 },
];

export const BIOMES = [
  { id: "meadow", name: "Lantern Meadow", line: "Grass, warm wind, and the first pond you ever kept." },
  { id: "birch", name: "Birch Walk", line: "White trunks like candles that forgot to melt." },
  { id: "pine", name: "Pine Stairs", line: "Needles underfoot. The air smells like a clean coat." },
  { id: "cedar", name: "Cedar Cathedral", line: "High branches, low voice. You walk quieter here." },
  { id: "rain", name: "Rainforest Shelf", line: "Leaves big enough to borrow if the sky opens." },
  { id: "mangrove", name: "Mangrove Lace", line: "Roots knot into bridges. The water is tea-colored." },
  { id: "bamboo", name: "Bamboo Mile", line: "The stalks knock together like a soft applause." },
  { id: "alpine", name: "Alpine Bowl", line: "Short flowers, long view, a wind with opinions." },
  { id: "cloud", name: "Cloud Forest", line: "Moss on everything, including your thoughts." },
  { id: "ancient", name: "Ancient Grove", line: "Trees that were already old when your streak was an idea." },
];

export const BEND_ROUTE = {
  id: "bend",
  name: "Bend to Portland",
  total: 175,
  blurb: "About 175 miles by the highway's idea of a walk, from Bend across the Cascades toward Portland.",
  stops: [
    { mi: 0.5, place: "Leaving Bend", text: "The river is behind you and the high desert light is still on your sleeves. First postcard: you actually left." },
    { mi: 21, place: "Sisters", text: "Three mountains on the horizon and a town that smells like pine and bakeries." },
    { mi: 55, place: "Santiam Pass", text: "The pass doesn't care about your pace. Snow can linger in the shade of the postcard." },
    { mi: 100, place: "Detroit Lake", text: "A blue pause. You imagine docks even if you are walking a sidewalk at home." },
    { mi: 130, place: "Salem", text: "The capitol's gold man is small from this distance. The Willamette is close." },
    { mi: 165, place: "Oregon City", text: "Falls in the air. The trail's old ending is just down the river." },
    { mi: 175, place: "Portland", text: "Bridges, wet light, and a koi who pretends not to be impressed. You made the city." },
  ],
};

export const TRAIL_ROUTE = {
  id: "trail",
  name: "Oregon Trail",
  total: 2170,
  blurb: "The historic trail is about 2,170 miles from Independence, Missouri to Oregon City. Postcards use those real distances. This is a walking log, not a claim you crossed the plains.",
  stops: [
    { mi: 1, place: "Independence, Missouri", text: "You write your name in a wagon book that exists only here. The trail in front of you is long on purpose." },
    { mi: 20, place: "Kansas prairie", text: "Grass to the hinge of the sky. A demo storm stays in the margin of the card." },
    { mi: 80, place: "Alcove Spring", text: "Cold water, carved names, a place people really stopped. You add only your footsteps." },
    { mi: 200, place: "Fort Kearny", text: "A supply stop rendered as a paper fort. Nobody sells you oxen." },
    { mi: 400, place: "Chimney Rock", text: "The spire on the card is a silhouette. Travelers used it as a promise that the plains did end." },
    { mi: 520, place: "Fort Laramie", text: "Cottonwoods, a river, and news that is already old." },
    { mi: 700, place: "Independence Rock", text: "Register Rock. You don't carve the real stone. The postcard has a pencil rubbing of a koi." },
    { mi: 850, place: "South Pass", text: "A gentle gate in the Rockies. The continental divide, crossed without a speech." },
    { mi: 1100, place: "Fort Hall", text: "Sage and a choice of rivers. Your koi votes for the one with shade." },
    { mi: 1500, place: "Fort Boise", text: "Another river, another fort drawn in ink. The heat on the card is decorative." },
    { mi: 1800, place: "The Dalles", text: "Basalt and the big river. The last hard stretch is a rumor you can live with." },
    { mi: 2170, place: "Oregon City", text: "The Barlow Road is behind the story. A tiny pond in a new town accepts your koi." },
  ],
};

export const STORY_PAGES = [
  { mi: 0.25, title: "A name on the path", text: "Captain Lumen ties a red cord to a wrist and says the road will behave if spoken to kindly. You are there too, though the page keeps its eyes on Lumen." },
  { mi: 1, title: "The first mile", text: "Lumen counts steps out loud, then gets shy and counts them quietly. A koi turns under a bridge the captain does not cross. The page says the koi is scenery." },
  { mi: 2, title: "Who is walking", text: "The red cord was never Lumen's. It is the string you tied to your own day. Lumen was a coat the story wore so you would keep going. The footsteps were yours the whole time — and the koi has been keeping the true count." },
  { mi: 3, title: "After the turn", text: "With the captain folded away, the road sounds more like your street. The koi asks for nothing but the next honest step." },
  { mi: 4, title: "Bread and rain", text: "You pass a place that sells bread. Lumen would have made a speech. You just notice you are hungry, which is a kind of progress." },
  { mi: 5, title: "The hill's opinion", text: "A hill tries to edit your pace. You let it. The story, lighter now, does not call you a hero for this." },
  { mi: 6, title: "Lantern hour", text: "Dusk puts a rim on every parked car. Somewhere a ghost is practicing being visible. You keep the page short so you can look up." },
  { mi: 7, title: "Company", text: "A dog you have not met today still believes you are the sort of person who comes back. That belief is a small engine." },
  { mi: 8, title: "The ordinary extraordinary", text: "Nothing cinematic happens. A neighbor nods. The nod goes into the book anyway, because the book is yours." },
  { mi: 9, title: "Miles as rooms", text: "Each mile is a room you do not have to furnish. You walk through, you leave the light on, you do not apologize to the hallway." },
  { mi: 10, title: "Ten", text: "Double digits. The koi grows a little gold at the edges and pretends it was always there." },
  { mi: 12, title: "Keep the pen", text: "The rest of the pages are blank on purpose. They unlock as you earn them, and they will stay on this phone with the rest of your walk." },
];

export const FANTASY_CHAPTERS = [
  { mi: 0.4, title: "The Circlet and the Kettle", text: "An original walking tale. Not affiliated with any famous fantasy saga. You carry a glowing hair-tie — a circlet only in the way a rubber band is a crown — toward a mountain café that serves soup." },
  { mi: 1, title: "The Path of Mild Peril", text: "A goose blocks the sidewalk. In this story the goose is a warden. You wait. The warden leaves to yell at a bicycle. The quest continues." },
  { mi: 1.6, title: "Inns", text: "Every bench is an inn. You do not have to stop. Sitting is not failure. The kettle at the end will still be hot in the way stories are hot." },
  { mi: 2.5, title: "The Rival", text: "Your rival is yesterday's pace. It cannot speak. It can only be a dotted line. You do not owe it a duel." },
  { mi: 4, title: "The Marsh of Emails", text: "You do not open them. The marsh bubbles, offended, and then respects you. This is the bravest chapter." },
  { mi: 6, title: "Allies", text: "A koi, a dog, a blob, a ghost who is late. Parties in this tale do not need to walk in the same zip code." },
  { mi: 8, title: "The Pass", text: "The mountain is a staircase in a park, or a real hill, or a hallway. The café is closer in story miles than in calories, which is how tales work." },
  { mi: 10, title: "Soup", text: "You arrive. The kettle whistles like a small train. The circlet goes back in your hair, where it was useful all along. The end is a bowl, and then another walk." },
];

export const CLUES = [
  { mi: 0.5, id: "c1", title: "Clue: the pond was warm", text: "Someone left the lantern case open beside the pond. The glass is warm, as if it had been carried in a pocket or a mouth." },
  { mi: 1, id: "c2", title: "Clue: no stranger's shoes", text: "The mud by the gate has only your tread. If a thief came, they hovered, which is a lot of work for a lantern." },
  { mi: 1.5, id: "c3", title: "Clue: the red cord", text: "A red thread is caught on the lantern's ring. The same red is tied at your wrist in the story pages." },
  { mi: 2.5, id: "c4", title: "Clue: gold scales", text: "A single gold scale sits in the lantern's drip tray. It is the size of a freckle. Your koi is missing nothing you can see — and also everything is a little shinier." },
  { mi: 3.5, id: "c5", title: "Clue: the night count", text: "The ghost says the light never left the property. Ghostes are unreliable, but this one dislikes drama." },
  { mi: 5, id: "c6", title: "Clue: you felt it", text: "On the uphill your chest held a small heat that was not only effort. It pulsed when the koi on the home pond turned." },
];

export const DETECTIVE_ANSWER = "koi";

export const CREATURES = [
  { id: "fry", name: "Pond fry", terrain: "Water", hint: "Take a few steps anywhere.", test: (c) => c.steps >= 50 },
  { id: "pigeon", name: "Sidewalk pigeon", terrain: "Pavement", hint: "Keep walking the ordinary ground.", test: (c) => c.steps >= 200 },
  { id: "beetle", name: "Cedar beetle", terrain: "Forest", hint: "A little further, under imaginary cedars.", test: (c) => c.steps >= 800 },
  { id: "tortoise", name: "Steady tortoise", terrain: "Path", hint: "Walk an easy, steady pace (about 70–110 steps/min).", test: (c) => c.pace >= 70 && c.pace <= 110 && c.steps >= 300 },
  { id: "hare", name: "Sprinter hare", terrain: "Path", hint: "A brisk burst over about 130 steps/min.", test: (c) => c.pace >= 130 },
  { id: "moth", name: "Dawn moth", terrain: "Morning", hint: "Walk between 5 and 8 in the morning.", test: (c) => c.hour >= 5 && c.hour <= 8 && c.steps >= 100 },
  { id: "lizard", name: "Noon lizard", terrain: "Sun", hint: "Walk in the middle of the day, 11 to 2.", test: (c) => c.hour >= 11 && c.hour <= 14 && c.steps >= 100 },
  { id: "fox", name: "Dusk fox", terrain: "Evening", hint: "Walk between 5 and 8 in the evening.", test: (c) => c.hour >= 17 && c.hour <= 20 && c.steps >= 100 },
  { id: "owl", name: "Lantern owl", terrain: "Night", hint: "Walk after 9pm or before 4am.", test: (c) => (c.hour >= 21 || c.hour <= 4) && c.steps >= 100 },
  { id: "newt", name: "Rain newt", terrain: "Rain", hint: "Walk while the weather is wet.", test: (c) => isWet(c.weather) },
  { id: "hare2", name: "Snow hare", terrain: "Snow", hint: "Walk while snow is in the forecast.", test: (c) => isSnow(c.weather) },
  { id: "wisp", name: "Fog wisp", terrain: "Fog", hint: "Walk in fog.", test: (c) => isFog(c.weather) },
  { id: "heron", name: "Gale heron", terrain: "Wind", hint: "A windy day, if the forecast says so.", test: (c) => (c.wind || 0) >= 20 },
  { id: "goat", name: "Hill goat", terrain: "Hills", hint: "Let the phone feel the rise and fall of a hill.", test: (c) => c.hill >= 0.55 && c.steps >= 150 },
  { id: "crab", name: "Reef crab", terrain: "Reef", hint: "Log a reef day by walking enough today.", test: (c) => c.reefDays >= 1 },
  { id: "spark", name: "Dragon spark", terrain: "Pond", hint: "Raise your koi to young or beyond.", test: (c) => c.koiSteps >= 1500 },
];

export const STAMPS = [
  { id: "pebble", steps: 100, name: "The First Pebble", place: "Anywhere" },
  { id: "gate", steps: 500, name: "Gate of Small Fires", place: "KoiFlame ward" },
  { id: "bridge", steps: 1000, name: "Lantern Bridge", place: "Over a ditch" },
  { id: "shrine", steps: 2500, name: "Koi Shrine", place: "A corner lot" },
  { id: "post", steps: 5000, name: "Wind Post", place: "Open block" },
  { id: "arch", steps: 10000, name: "Cedar Arch", place: "Tree line" },
  { id: "lake", steps: 20000, name: "Mirror Lake", place: "Still water" },
  { id: "dragon", steps: 40000, name: "Dragon Gate", place: "The far stairs" },
];

export const GACHA_POOL = [
  { id: "pebble-charm", name: "Pebble charm", rarity: "common" },
  { id: "reed-ribbon", name: "Reed ribbon", rarity: "common" },
  { id: "paper-boat", name: "Paper boat", rarity: "common" },
  { id: "gold-bell", name: "Gold bell", rarity: "rare" },
  { id: "sakura-trail", name: "Sakura trail", rarity: "rare" },
  { id: "tea-scarf", name: "Tea scarf", rarity: "rare" },
  { id: "flame-fin", name: "Flame fin dye", rarity: "epic" },
  { id: "lantern-collar", name: "Lantern collar", rarity: "epic" },
  { id: "dragon-crown", name: "Dragon crown", rarity: "legendary" },
  { id: "aurora-scale", name: "Aurora scale", rarity: "legendary" },
];

export const CROSS_GAME = [
  { id: "ember-kart", name: "Ember Kart scarf", from: "Ember Kart", steps: 3000 },
  { id: "pond-poker", name: "Pond Poker chip", from: "Pond Poker", steps: 8000 },
  { id: "flame-fisher", name: "Flame Fisher lure", from: "Flame Fisher", steps: 15000 },
];

export const CONSTELLATIONS = [
  { id: "kettle", name: "The Kettle", need: 200, stars: [[20, 30], [35, 48], [55, 40], [70, 58], [48, 70]] },
  { id: "koi", name: "The Koi", need: 350, stars: [[15, 50], [30, 40], [48, 46], [68, 36], [82, 48], [60, 62]] },
  { id: "bridge", name: "The Bridge", need: 500, stars: [[10, 40], [25, 42], [40, 38], [55, 44], [70, 36], [88, 40]] },
  { id: "lantern", name: "The Lantern", need: 700, stars: [[40, 20], [30, 40], [50, 40], [40, 58], [40, 78]] },
  { id: "heron", name: "The Heron", need: 900, stars: [[30, 20], [34, 40], [28, 60], [48, 50], [62, 30]] },
  { id: "twins", name: "The Two Walkers", need: 1100, stars: [[25, 30], [25, 70], [40, 50], [60, 30], [60, 70]] },
  { id: "flame", name: "The Small Flame", need: 1400, stars: [[50, 75], [42, 55], [50, 40], [58, 55], [50, 22]] },
  { id: "home", name: "The Porch Light", need: 1800, stars: [[20, 60], [40, 50], [60, 60], [50, 30], [35, 28], [65, 28]] },
];

export const SOUNDS = [
  { id: "pond", name: "Pond", steps: 0, blurb: "Soft water and a drip." },
  { id: "rain", name: "Rain on leaves", steps: 400, blurb: "A hush with taps." },
  { id: "forest", name: "Forest", steps: 900, blurb: "Wind in high branches." },
  { id: "reef", name: "Reef", steps: 1600, blurb: "Bubbles and a far tide." },
  { id: "night", name: "Night insects", steps: 2500, blurb: "A cricket pulse." },
  { id: "wind", name: "Open wind", steps: 4000, blurb: "A wide, slow breath of air." },
  { id: "city", name: "Far city", steps: 6000, blurb: "A low hum, not a siren." },
  { id: "shrine", name: "Shrine bell", steps: 9000, blurb: "One bell, then the pond again." },
];

export const ROBOT_PARTS = [
  { id: "bolt", name: "Bolt", steps: 200 },
  { id: "gear", name: "Gear", steps: 600 },
  { id: "eye", name: "Eye", steps: 1200 },
  { id: "arm", name: "Arm", steps: 2000 },
  { id: "core", name: "Core", steps: 3200 },
  { id: "leg", name: "Leg", steps: 4800 },
  { id: "antenna", name: "Antenna", steps: 6500 },
  { id: "plate", name: "Chest plate", steps: 9000 },
];

export const LINES = {
  warm: [
    "I'm glad you took me outside, even for a little.",
    "Your pace is allowed to be exactly this.",
    "The pond looks better because you came back to it.",
    "We can stop whenever. The steps already count.",
    "You don't owe the day a performance. A walk is enough.",
    "I saved you a spot on the sunny side of the story.",
    "That hill was rude. You were polite anyway.",
    "I'll be here tomorrow, no speech required.",
  ],
  comic: [
    "If this sidewalk were a person I would ask it to moisturize.",
    "My professional opinion is: more snacks, same steps.",
    "I tried to high-five a pigeon. Legal is reviewing it.",
    "We are speed-running 'being a person outside.'",
    "Your left shoe is the funny one. Don't tell the right.",
    "I named that tree Gerald. Gerald believes in you.",
    "Plot twist: the destination was a glass of water.",
    "I am a buddy, not a fitness watch. The watch knows what it did.",
  ],
  roast: [
    "Bold of that bench to think you'd quit. Rude of you to consider it.",
    "You walk like the credits are already rolling. They're not. That's fine.",
    "I've seen glaciers with a hotter start. Still, you moved.",
    "Your stride has vibes. The vibes are 'I'll finish this chapter later.'",
    "If pace were a soup, yours would be lukewarm and somehow comforting.",
    "The hill didn't win. It just talked a lot.",
    "You and gravity have a long relationship. Today you set a boundary.",
    "I'm not saying a snail lapped us. I'm saying the snail feels confident.",
  ],
};

export const GENTLE_ROASTS = [
  "Even my teasing takes a seat today. You showed up. That is the bit.",
  "I packed the roast away. It keeps. Your pace is a kindness.",
  "No scores, no sighs. I'm just glad the door opened.",
  "The joke is that nothing is required of you past this step.",
];

export const COUPONS = [
  { id: "cocoa", name: "Demo cocoa", cost: 30, detail: "A pretend cup at a pretend counter. Not redeemable anywhere." },
  { id: "bookmark", name: "Demo bookmark", cost: 50, detail: "A paper slip the app draws for you. Bookstores will not take it." },
  { id: "park", name: "Demo park hour", cost: 80, detail: "Permission from a fictional park. Bring a real bottle of water anyway." },
];

export const CAUSES = [
  { id: "shelter", name: "Neighborhood shelter fund", detail: "Placeholder. Steps tally a fictional pledge. No organization receives money." },
  { id: "trees", name: "Street trees fund", detail: "Placeholder. A drawing of a tree is the whole transaction." },
  { id: "trails", name: "Trail upkeep fund", detail: "Placeholder. Your miles are celebrated here and nowhere else." },
];

export const SHELTER_PETS = [
  { id: "miso", name: "Miso", kind: "Orange tabby", line: "Calm, fond of windowsills and short walks." },
  { id: "pebble", name: "Pebble", kind: "Gray dog", line: "Sturdy, silly, ready when you are." },
  { id: "nori", name: "Nori", kind: "Black rabbit", line: "Curious, best at gentle routes." },
];

export const MERCH = [
  { id: "pin", days: 3, name: "Enamel pin", line: "A tiny koi with a spark. Art only — nothing ships." },
  { id: "tee", days: 7, name: "Studio tee", line: "KoiFlame wordmark, imaginary cotton." },
  { id: "scarf", days: 14, name: "Pond scarf", line: "Teal, ember hem, not for sale." },
  { id: "poster", days: 30, name: "Dragon poster", line: "The elder form, printed by nobody." },
];

export const SHIP_SYSTEMS = [
  { id: "life", name: "Life support", steps: 200 },
  { id: "nav", name: "Navigation", steps: 1000 },
  { id: "sail", name: "Step sail", steps: 3000 },
  { id: "canopy", name: "Star canopy", steps: 8000 },
  { id: "kettle", name: "Kettle bay", steps: 15000 },
];

export const CHILD_NAMES = ["Nami", "Soot", "Mikan", "Pearl", "Hana", "Rin", "Goldie", "Ash", "Moth", "Koi", "Lumen", "Brook"];

export const DUNGEON_ROOMS = [
  { id: "hall", name: "Lantern hall", text: "Lamps you didn't light are lit anyway. Nothing asks for a fight." },
  { id: "pool", name: "Quiet pool", text: "A koi older than the dungeon checks your step count and nods." },
  { id: "cellar", name: "Root cellar", text: "Jars of jam labeled with dates you might still walk." },
  { id: "stair", name: "Wind stair", text: "The stairs go down and the air goes up. You keep both." },
  { id: "vault", name: "Ember vault", text: "A chest opens onto a warm stone. The loot is a coin and a compliment." },
];

export const BUILDING_TYPES = [
  { id: "shrine", name: "Shrine" },
  { id: "house", name: "House" },
  { id: "shop", name: "Tea shop" },
  { id: "park", name: "Park" },
  { id: "tower", name: "Tower" },
  { id: "bridge", name: "Bridge" },
  { id: "school", name: "School" },
  { id: "bath", name: "Bathhouse" },
];

export const GARDEN_KINDS = ["poppy", "fern", "kale", "maple", "pine", "camellia", "moss", "iris"];

export const FONTS = [
  { id: "fraunces", label: "Fraunces", stack: '"Fraunces", "Iowan Old Style", Palatino, serif' },
  { id: "nunito", label: "Nunito", stack: '"Nunito", "Avenir Next", sans-serif' },
  { id: "outfit", label: "Outfit", stack: '"Outfit", "Avenir Next", sans-serif' },
  { id: "literata", label: "Literata", stack: '"Literata", "Iowan Old Style", serif' },
  { id: "quicksand", label: "Quicksand", stack: '"Quicksand", "Avenir Next", sans-serif' },
  { id: "dm", label: "DM Sans", stack: '"DM Sans", "Avenir Next", sans-serif' },
  { id: "playfair", label: "Playfair", stack: '"Playfair Display", Palatino, serif' },
  { id: "caveat", label: "Caveat", stack: '"Caveat", "Segoe Script", cursive' },
  { id: "grotesk", label: "Space Grotesk", stack: '"Space Grotesk", "Avenir Next", sans-serif' },
  { id: "zen", label: "Zen Maru", stack: '"Zen Maru Gothic", "Hiragino Sans", sans-serif' },
  { id: "josefin", label: "Josefin Sans", stack: '"Josefin Sans", "Avenir Next", sans-serif' },
  { id: "karla", label: "Karla", stack: '"Karla", "Avenir Next", sans-serif' },
];

export const THEMES = [
  { id: "koiflame", label: "KoiFlame" },
  { id: "ink", label: "Pond ink" },
  { id: "sakura", label: "Sakura" },
  { id: "midnight", label: "Midnight" },
  { id: "moss", label: "Moss" },
  { id: "sunset", label: "Sunset" },
  { id: "glacier", label: "Glacier" },
  { id: "ember", label: "Ember" },
  { id: "lavender", label: "Lavender" },
  { id: "tide", label: "Tide" },
  { id: "paper", label: "Paper" },
  { id: "neon", label: "Neon" },
];

export const ACCENTS = [
  { id: "vermillion", label: "Vermillion", hex: "#ff5a3c", on: "#2a100c" },
  { id: "gold", label: "Gold", hex: "#f0b429", on: "#2a2108" },
  { id: "teal", label: "Teal", hex: "#2ec4b6", on: "#062421" },
  { id: "rose", label: "Rose", hex: "#ff6b9a", on: "#2a0d18" },
  { id: "violet", label: "Violet", hex: "#9b8cff", on: "#161226" },
  { id: "lime", label: "Lime", hex: "#b6e36a", on: "#1a2408" },
  { id: "sky", label: "Sky", hex: "#6ec8ff", on: "#062033" },
  { id: "amber", label: "Amber", hex: "#ff9f43", on: "#2a1604" },
  { id: "coral", label: "Coral", hex: "#ff7a59", on: "#2a100c" },
  { id: "magenta", label: "Magenta", hex: "#e458a0", on: "#2a0e1e" },
];

export const BACKGROUNDS = [
  { id: "pond", label: "Pond water" },
  { id: "aurora", label: "Animated gradient" },
  { id: "starry", label: "Starry night" },
  { id: "water", label: "Caustics" },
  { id: "forest", label: "Forest" },
  { id: "sunset", label: "Sunset" },
  { id: "neon", label: "Neon" },
  { id: "paper", label: "Paper" },
  { id: "mist", label: "Mist" },
  { id: "autumn", label: "Autumn" },
  { id: "deepsea", label: "Deep sea" },
  { id: "sakura", label: "Cherry blossom" },
  { id: "campfire", label: "Campfire" },
  { id: "snow", label: "Snow" },
];

export const SIZES = [
  { id: "sm", label: "S" },
  { id: "md", label: "M" },
  { id: "lg", label: "L" },
  { id: "xl", label: "XL" },
];

export const MOODS = [
  { v: 1, label: "Heavy", glyph: "·" },
  { v: 2, label: "Low", glyph: "∼" },
  { v: 3, label: "Okay", glyph: "○" },
  { v: 4, label: "Bright", glyph: "✺" },
  { v: 5, label: "Light", glyph: "✦" },
];

export const TAGS = ["leaf", "rock", "bark", "flower", "seed", "other"];

function isWet(code) {
  return [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code);
}
function isSnow(code) {
  return [71, 73, 75, 77, 85, 86].includes(code);
}
function isFog(code) {
  return code === 45 || code === 48;
}

export function weatherKind(code) {
  if (code == null || code < 0) return "unknown";
  if (isSnow(code)) return "snow";
  if (isWet(code)) return "rain";
  if (isFog(code)) return "fog";
  if ([1, 2, 3].includes(code)) return "cloud";
  if (code === 0) return "clear";
  return "cloud";
}

export function isWindy(wind) {
  return (wind || 0) >= 20;
}
