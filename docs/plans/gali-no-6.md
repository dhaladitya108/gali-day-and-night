# Plan: Gali No. 6

Turn the Gali walk into an anomaly-finding game. Words in **bold capitals** (Loop, Call, Anomaly, Gali Number, Run, Threat, Dog, Market, Found List, Time of Day, Star Anomaly) are defined in [CONTEXT.md](../../CONTEXT.md). The research behind these choices is in [anomaly-games.md](../research/anomaly-games.md).

## 1. The game in one page

- **Story:** Mum sent you out for tea leaves this morning. The Market is a five-minute walk away, but hours slip by each time the lane loops. By the time you reach the shop, it’s night.
- **Loop:** passage → pump → shops → steps, about 50 seconds at walking pace. The Market is not part of the Loop.
- **Rule:** a painted wall sign in Hindi and English says:
  - Something is wrong: turn back.
  - Everything is normal: keep walking.
  - Reach Gali No. 6 to get to the Market.
- **Gali Number:**
  - Shown only on a painted wall sign at the passage start. Nothing is shown on screen.
  - A right Call adds 1. A wrong Call sets it back to 0, with nothing said.
  - The Gali No. 6 lane is always normal, and its gate at the top of the steps opens into the Market.
- **Time of Day:** moves one step every Loop, whatever the Call was: Morning, then Afternoon, then Evening, then Night for good.
- **Dog:** a stray dog walks with you every Loop. It never helps, and sometimes it is the Anomaly.
- **Anomalies:** there are 29, all small (no new lighting bake).
  - 8 are Star Anomalies.
  - 1 is a Threat.
  - 4 are sound-only.
  - Many come from Indian lane life.
- **The end:** you climb into a warm night Market full of lamps and people, and the Dog runs to a chai stall. Then the Found List shows (for example, "14 / 29 found") with **Play again**. The Found List is saved between visits.
- **Modes:** the title screen offers **Play** and **Explore**. Explore is today's five-lane walk with the Day/Night switch and no Dog.
- **Platform:** computer only for now. Phones come in a later version.
- **Name:** *Gali No. 6*.

## 2. How a Loop works

### The two covered ends

The key trick is that the player must never see the jump back to the start. Both ends of the Loop get a short, lantern-lit covered passage (a *chhatta*), and both look exactly the same inside.

- **The Entry, behind the passage start:** a lantern-lit U-shaped bend around a pillar. A shutter leaves one way in. Painted arrows guide you around the pillar, where the shutter opens for your walk back out. While you are out of sight inside the bend, the lane is reset for the next Loop.
- **The Gate, at the top of the steps:** a dark archway in place of the open view into the Market. Partway inside, in the warm haze, you are moved into the matching spot inside the Entry. The jump also turns you 90° and drops you 1.92 m, so you come out walking forward down the passage.

So "walk on" and "turn back" both bring you out of the Entry, into the next Loop. Neither needs a fade.

### Making a Call

| What you do | What the game counts |
| --- | --- |
| Go through the Gate | You said "normal" |
| Walk back past the turning point inside the Entry | You said "something's wrong" |
| Turn back halfway, then go forward again | Nothing. Only going through an end counts. |

### When the lane changes

All changes happen while you are inside the Entry or the Gate: the next Anomaly, the next Time of Day, the Gali Number sign, and where the Dog is.

### Gali Number rules

- Start of a Run: Gali No. 0. The first Loop is always normal.
- A right Call adds 1.
- A wrong Call sets it to 0. The time keeps moving forward.
- At Gali No. 6, the Loop is always normal and the Gate opens into the Market.

## 3. How a Loop's Anomaly is picked

1. **Loop 1 of a Run:** always normal.
2. **Gali No. 6:** always normal.
3. **Every other Loop:** about a 50% chance of an Anomaly.
4. **When there is an Anomaly:**
   - Only pick from Anomalies not yet seen in this Run.
   - Only pick ones that suit the current Time of Day. For example, "lamps go out" needs lamps that are on.
   - In the first 4 Loops of a Run, Star Anomalies are about 5× more likely. After that, every Anomaly has the same chance.
   - Threats can't come before Loop 3, and at most one comes per Run.
5. **If every Anomaly has been seen:** allow repeats. This is rare, because a Run needs about 6–20 Loops.

Each Anomaly carries its settings: `star`, `threat`, `sound`, `times` (which Times of Day it works at), and `needs` (`models` if it needs a 3D model).

## 4. The 29 Anomalies

**Key:**
- ★ = Star Anomaly
- ⚠ = Threat
- 🔊 = sound only
- **Easy / Medium / Hard** = how hard it is to notice
- 🐕 = needs the Dog or people models, which come in Phase 6

### Passage (dark passage, 0–12 m)

| # | Anomaly | Level | Notes |
| --- | --- | --- | --- |
| P1 | The Gali No. sign shows the wrong number | Medium | Sign swap |
| P2 | The Shri Ram Katha poster on the blue door after the scooter is mirrored | Medium | Only the lettering flips. ॐ stays upright. |
| P3 ★ | A wooden door is open a crack, with a lamp on inside and two eyes watching | Easy | Best in the Evening and at Night |
| P4 | The meter bank's dials spin fast and a red light blinks | Medium | |

### Hand pump (12–27 m)

| # | Anomaly | Level | Notes |
| --- | --- | --- | --- |
| U1 ★ | The pump handle works by itself and water gushes out. No one is there. | Easy | Handle moves, water flows, sound plays |
| U2 | Every shirt on the washing line is the same shirt | Hard | Cloth texture swap |
| U3 | One shirt drips, and a puddle grows under it on dry ground | Medium | |
| U4 ★ | A child's pair of chappals sits neatly in the middle of the lane, pointing back the way you came | Medium | |

### Shuttered shops (27–51 m)

| # | Anomaly | Level | Notes |
| --- | --- | --- | --- |
| S1 ★ | One shutter is half up, with two bare feet standing still under it | Easy | Bare feet on the threshold beneath trouser cuffs |
| S2 | The eyes on the torn Ramleela poster follow you as you walk past | Medium | Both pupils turn toward the player |
| S3 | Every scooter and motorcycle shows the Gali Number in Hindi digits | Medium | Front and rear plates |
| S4 | The saffron banner above the shrine steps turns black | Medium | |
| S5 | The Hindi and English lettering on the Kashi Machine Works shutter is backwards | Medium | |
| S6 ★ 🐕 | The uncle on the plastic chair turns his head to follow you | Medium | The uncle sits there on every Loop |
| S7 🐕 | The uncle's newspaper is upside down | Hard | |

### Shrine steps (51 m to the Gate)

| # | Anomaly | Level | Notes |
| --- | --- | --- | --- |
| T1 | A trail of marigold petals leads back down the steps, the way you came | Easy | |
| T2 | Chalk numbers on the steps count down | Medium | |
| T3 ★ | Every window in the blue corner house is shut, except one with a still figure in it | Easy | |
| T4 | Fresh rangoli on the landing, with footprints that walk into the wall | Medium | Flat decal |

### The Dog 🐕

| # | Anomaly | Level | Notes |
| --- | --- | --- | --- |
| D1 ★ | There are two Dogs, exactly the same | Easy | |
| D2 | The Dog walks backwards, keeping pace with you | Medium | |
| D4 | The Dog sits and stares at you, and won't follow | Medium | |

### Sound only 🔊

| # | Anomaly | Level | Notes |
| --- | --- | --- | --- |
| A1 ★ | Mum calls your name from behind you, back at the passage start | Medium | |
| A2 | When you stop, the footsteps behind you keep coming closer | Medium | The game already plays two steps after you stop; here they don't stop |
| A3 | The shrine bell rings twice as you pass, and no one is there | Medium | |
| A4 | You hear a bucket filling at the pump, but the handle is still | Hard | |

### Lane lighting

| # | Anomaly | Level | Notes |
| --- | --- | --- | --- |
| X1 | Each lamp blinks once as you approach from either direction, about 3 m ahead | Medium | Evening and Night only |

### Threats ⚠

| # | Anomaly | Warning | What it does |
| --- | --- | --- | --- |
| X3 | A faceless figure in black emerges through the far wall, cries out, then pursues you at evening or night | A rising wail, and our Dog freezes | If it reaches you, the Gali Number goes to 0 |

**Counts:**
- 8 Stars: P3, U1, U4, S1, S6, T3, D1, A1.
- Easy 7, Medium 18, Hard 3, plus 1 Threat.
- 23 can be built before the models arrive.
- 5 need the models: the 3 Dog ones (D1, D2, D4) and the 2 uncle ones (S6, S7).

## 5. The rule that keeps anomalies cheap

The lighting is baked for walls and props that never move. So Anomalies follow three rules:

1. **Add things or recolour things freely.** New objects are lit by the baked light grid that is already there (`direction.bin` and `irradiance.bin`), which works anywhere in the lanes.
2. **Swap pictures freely.** This covers signs, posters, number plates and cloth. Signs are drawn in code into one image sheet, so a swap just draws a second version.
3. **Don't move or hide big things.** Their baked shadow would stay behind and give the change away. Small parts are fine.

The scene is built once from code into five merged meshes, one per lane. Anomaly objects need their own separate meshes, switched on only when that Anomaly is chosen.

**One-time bake:** the Entry and the Gate are new walls, so the lighting is rebaked once in Phase 1. After that, no Anomaly needs a bake.

## 6. Visual and UI changes

### In the lanes

- **The Entry and the Gate:** two matching dark covered passages (section 2).
- **Rules sign:** painted on the wall in Hindi and English.
- **Gali No. sign:** its number is redrawn whenever it changes.
- Both signs use an embedded Devanagari font (for example Tiro Devanagari Hindi or Noto Sans Devanagari, free to use under the OFL licence). The game is packed into one HTML file, so the font is packed in too.
- **Four Times of Day:**

| Time | Look | Lamps | Sound |
| --- | --- | --- | --- |
| Morning | Cool, soft and slightly hazy, brighter than the current Day | Off | Birds, a pressure cooker, a far-off scooter |
| Afternoon | Today's Day look | Off | Today's market sounds |
| Evening | Warm orange-pink, a little darker | Come on one by one | Shrine aarti bell, chatter dying down |
| Night | Today's Night look | On | Today's whispers, turned down so sound Anomalies stand out |

- **The light can't really move.** The sun's direction is fixed in the bake. Changing the time fades colour, brightness, mist and lamps, but shadows won't stretch like a real sunset.
- **Market ending:** the Market at night with stalls lit, more lamps and a crowd (the crowd needs the models). A walkable area, the Dog at a chai stall, and the shop with Mum's errand.
- **Extra lamps:** these need the lamp count raised in the shaders.

### Screens

- **Title:**
  - Sits over the real lane, with the camera drifting slowly.
  - Shows "Gali No. 6" in Hindi and English.
  - Buttons: **Play**, **Explore**, **Found List**.
  - Shows "Headphones recommended".
- **Play:**
  - Nothing on screen.
  - Clicking grabs the mouse.
  - W A S D to move, Shift to run.
  - Turned off: the 1–5 jumps, T, G, the guided walk and the Day/Night switch.
- **Pause (Esc):** Resume, Sound, Mouse speed, Quit to title.
- **Found List:**
  - A grid of 29 cards. Found ones show their name and zone; missing ones show "?".
  - Also opens from the title.
  - Saved in the browser.
- **Explore:** today's walk, unchanged, with all the current keys and the Day/Night switch.
- **Loading text:** "Just a five-minute walk to the market…" plus "Headphones recommended".

## 7. Code layout

The project stays plain JavaScript with no npm, as it is now.

| Path | Job |
| --- | --- |
| `src/game/run.js` | Run state: Gali Number, Loop count, Time of Day, what's been seen |
| `src/game/picker.js` | Picks the next Anomaly (section 3) |
| `src/game/loop.js` | Spots when the player goes through an end, moves them, makes the Call |
| `src/game/time.js` | The four Time of Day settings and the fade between them |
| `src/game/anomalies/*.js` | One file per area: passage, pump, shops, steps, dog, sound, threats. Each Anomaly has its settings plus `build`, `start`, `update` and `stop` |
| `src/scene/ends.js` | Builds the Entry and the Gate |
| `src/ui/` | Title, pause, Found List and ending |
| `src/main.js` | Picks Play or Explore from the title |
| `tools/verify.mjs` | Gains the checks in Phase 7 |

### Changes to existing files

- **`geometry.js`:** a way to build objects into their own switchable mesh, and to draw a second version of a sign.
- **`renderer.js` and `shaders.js`:**
  - A smooth time-of-day setting, in place of the night on/off switch.
  - Per-lamp brightness the game can change.
  - Switchable meshes, lit by the light grid.
- **`walk.js`:**
  - Play mode with the mouse grabbed.
  - The walkable area for the Entry and the Gate.
  - The Market is blocked until Gali No. 6.
- **`audio.js`:** sound Anomalies, sounds for each Time of Day, and a way to turn the whispers down.
- **Graphics warm-up:** set up every Anomaly's graphics during loading, including hidden ones, so switching never freezes. The research found that NINE LOOPS needed this.

## 8. Build order

Each phase ends with something you can play.

| Phase | What | Done when |
| --- | --- | --- |
| **1. Loop** | Build the Entry and the Gate. Rebake the lighting once. Add the jump between ends, Calls, both signs and Run state. No Anomalies yet. | You can loop forever with no visible jump, and the sign counts up and resets |
| **2. Anomaly system** | Switchable meshes lit by the light grid, sign swaps, lamp control, sound hooks, the picker and graphics warm-up. A dev-only key forces any Anomaly. | One test Anomaly comes and goes cleanly |
| **3. Time of Day** | The four looks, changed inside the dark ends. Lamps come on in the Evening. Sounds for each time. | Loops 1–4 go Morning → Night, and Night stays |
| **4. First batch** | The 24 Anomalies that don't need models, including 4 sounds and blinking lamps | A full Run can be played to Gali No. 6 |
| **5. Screens** | Title, pause, mouse grab, Play keys, Market ending (lamps, no crowd yet), Found List and saving, Devanagari font. Explore from the title. | A new player can go from title to Market to Play again with no help |
| **6. Models** | Integrate the [credited character models](../../assets/models/README.md). Make the Dog follow the route and reset with each Loop. The uncle, the Market crowd, D1, D2, D4, S6 and S7. Build the veiled figure for X3 separately. | All 29 Anomalies in |
| **7. Playtest and tune** | Keep a log on the computer of how often each Anomaly is missed. Make the too-hard ones easier, and choose the Stars again. Check fairness and speed. | Most testers reach the Market in 15–40 minutes |
| **8. Release** | Rename to Gali No. 6, update the README, leave the making-of page as is, and pack `dist/`. | `node tools/verify.mjs` and `node tools/pack.mjs` both pass |

## 9. Checks to add to `tools/verify.mjs`

- **Picker:** Loop 1 is always normal. No repeats until all 29 are seen. Stars come up more in the early Loops. The rules for Time of Day and Threats are kept.
- **Ends:** going through the Gate always lands you inside the Entry, facing forward, at the right height. Walking back through the Entry always counts as a "something's wrong" Call.
- **Anomalies:** every Anomaly builds, starts and stops without leaving anything behind.
- **Existing checks:** the current guided walk and Explore checks still pass.

## 10. Risks

| Risk | Plan |
| --- | --- |
| The jump at the Gate shows: a pop in light, sound or the Dog's position | Do it first (Phase 1), and keep both ends identical and dark |
| A baked shadow gives away a moved object | Rule 3 in section 5. Check each Anomaly in all four Times of Day. |
| A Loop of about 50 s, plus resets, makes Runs too long | Shift to run. Measure in Phase 7. If needed, shorten the shops lane in Play. |
| Sound Anomalies are unfair without headphones | Only 4 of the 29, plus the note on the title screen |
| Players who cannot read Hindi may miss P2 | Check whether the reversed lettering alone is noticeable in playtests. |
| Graphics freezes when an Anomaly switches | Warm up all graphics during loading |
| Too close to a copy of Exit 8 | Our own setting, the Dog, Time of Day, Indian lane Anomalies and the Market ending. No subway look, no exit signs. |

## 11. Choices made without asking (say if any are wrong)

- The Gali No. 6 Loop is always normal, and its Gate opens into the Market.
- Calls only count when you go through the Entry or the Gate.
- About a 50% chance of an Anomaly, and Stars 5× more likely in the first 4 Loops.
- Threats only from Loop 3 on, and at most one per Run.
- One rebake, for the Entry and the Gate.
- A plastic-chair uncle sits outside the shops on every Loop, so people aren't always an Anomaly.
