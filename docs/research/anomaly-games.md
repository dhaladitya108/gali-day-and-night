# Anomaly-finding games: research notes

Gathered 2026-12-16 for turning Gali into an anomaly-finding game. Every fact links to its source. Items marked **unverified** had no reliable source.

## The Exit 8 core loop

- First-person walk through a looping Japanese subway passage. You start at Exit 0. If there's no anomaly, keep walking forward. If there is one, turn back. **8 correct calls in a row** reach Exit 8, and **any wrong call resets to Exit 0** ([Wikipedia](https://en.wikipedia.org/wiki/The_Exit_8), [Steam](https://store.steampowered.com/app/2653790/The_Exit_8/)).
- Some anomalies are active threats that reset you if you don't turn back fast enough, such as a red-water flood or a chasing man ([Wikipedia](https://en.wikipedia.org/wiki/The_Exit_8)).
- The same man walks past you on every loop, and fans love him ([Wikipedia](https://en.wikipedia.org/wiki/The_Exit_8)).
- There's no HUD. Progress is shown by signs in the world ([Selectbutton](https://selectbutton.net/t/anomaly-walker-games/16577)).

## Why it got popular

- **Sales:**
  - 30k on day 1, 1M+ by Aug 2024, 2M+ by Aug 2025 ([Wikipedia](https://en.wikipedia.org/wiki/The_Exit_8)).
  - 3M+ by Sep 2026 ([Gematsu](https://www.gematsu.com/2026/09/the-exit-8-sales-top-three-million)).
- **Reviews:**
  - Steam: 93% positive ([Steam](https://store.steampowered.com/app/2653790/The_Exit_8/)).
  - OpenCritic: 67. Critics mainly said it's short ([Wikipedia](https://en.wikipedia.org/wiki/The_Exit_8)).
- **Reach:**
  - YouTube playthroughs passed 100M views by Feb 2025. Short loops suit streams and TikTok ([Wikipedia](https://en.wikipedia.org/wiki/The_Exit_8)).
  - A film adaptation premiered at Cannes 2025 ([Wikipedia](https://en.wikipedia.org/wiki/The_Exit_8)).
- **Price and length:** $3.99 ([Nintendo Life](https://www.nintendolife.com/eshop/exit_8)). It takes 15–60 minutes ([Steam](https://store.steampowered.com/app/2653790/The_Exit_8/)).
- **Look:** liminal spaces and the Backrooms ([Steam](https://store.steampowered.com/app/2653790/The_Exit_8/)).
- **What the developer, Kotake, set out to do** ([Automaton](https://automaton-media.com/en/wp-json/wp/v2/posts/27192)):
  - Make a short game with a short development time.
  - Take the anomaly idea from *I'm on Observation Duty* and the loop idea from *Twelve Minutes*.
  - Keep it "borderline horror": the player is never killed.
  - Drop photo and shooting mechanics from the prototypes, because they didn't fit the setting.
- **Why it's engaging:** "maximum tension through unbelievably streamlined design". There are no menus, and a clean, realistic space makes any change stand out ([Adrian Hon](https://adrianhon.substack.com/p/the-exit-8)).

## Other games and the twist each adds

| Game | Twist | Source |
| --- | --- | --- |
| I'm on Observation Duty (2018) | You watch CCTV feeds and report each anomaly's type. Matching the right type can frustrate players. | [Steam](https://store.steampowered.com/app/1046820/) |
| Platform 8 (Kotake, 2024) | You only move forward on an endless train. More anomalies end the run. About 30 anomalies and about 20 minutes. | [Automaton](https://automaton-media.com/en/wp-json/wp/v2/posts/33153), [Gaming.net](https://www.gaming.net/reviews/platform-8-review-playstation-5-switch-pc/) |
| Shinkansen 0 (2024) | Chapters, an Easy mode, 2 endings and a story | [Steam](https://store.steampowered.com/app/2793370/Shinkansen_0/) |
| The Cabin Factory (2024) | You inspect a whole cabin, then press "danger" or "clear". The rule is clear: a cabin is fine "unless something moves". | [Steam](https://store.steampowered.com/app/3311740/The_Cabin_Factory/), [Selectbutton](https://selectbutton.net/t/anomaly-walker-games/16577) |
| False Mall | You photograph each anomaly, so a guess can't carry you, and the game shows what you missed. | [Selectbutton](https://selectbutton.net/t/anomaly-walker-games/16577) |
| False Dream | Anomalies react when you find them. | [Automaton](https://automaton-media.com/en/wp-json/wp/v2/posts/33153) |

Kotake is fine with "Exit 8-likes" as long as they put a new spin on the idea and don't copy Exit 8's setting or system ([Automaton](https://automaton-media.com/en/wp-json/wp/v2/posts/24850)).

## Design craft

- **Count:** about 30–31 anomalies, with no official number ([Game8](https://game8.jp/exit8/698281), [Prima](https://primagames.com/?p=213010)). Platform 8 has about 30.
- **Range:** most are subtle, such as a stain or a doorknob in the wrong spot. Some are unsettling, such as a poster's eyes moving. Only a handful are overt scares ([Adrian Hon](https://adrianhon.substack.com/p/the-exit-8)).
- **Grouping:** anomalies are grouped by where they are: wall, ceiling, signs, the walking man, lights ([Game8](https://game8.jp/exit8/698281)).
- **No repeats:** an anomaly you've found doesn't return in the same run ([Filibuster](https://thefilibusterblog.com/exploring-the-exit-8-comprehensive-guide-to-all-potential-anomalies/)). **Unverified:** how often a loop has an anomaly.
- **Fairness** ([Automaton](https://automaton-media.com/en/wp-json/wp/v2/posts/33153)):
  - Kotake cut an anomaly that was "too difficult".
  - He added warning signs where a trap felt mean.
  - He changed a footstep-counting anomaly to a door rattle.
  - Playtesting was only about 4 people.
- **"Was that always there?":** enlarged posters fooled players into reporting a bug. Late in a run is hardest, because players fall into habits ([Automaton](https://automaton-media.com/en/wp-json/wp/v2/posts/23845)).
- **Pacing:** several clean loops in a row build tension ([Adrian Hon](https://adrianhon.substack.com/p/the-exit-8)).

## How weaker games fail

([Selectbutton](https://selectbutton.net/t/anomaly-walker-games/16577) unless noted)

- **Too short:** the main complaint about Exit 8 itself ([Wikipedia](https://en.wikipedia.org/wiki/The_Exit_8)).
- **Too obscure:** a change "moved by 2 pixels".
- **Repeats:** anomalies you already found come back, or they're always in the same place.
- **Cheap scares:** too many jump scares.
- **Copycats:** a flood of clones on Steam ([Kotaku](https://kotaku.com/the-proliferation-of-copycats-on-steam-makes-discovering-original-games-like-finding-a-needle-in-a-haystack-2000734794)).

## Build notes

- **How Exit 8 was made:** Unreal Engine 5, one developer, about 9 months ([Automaton](https://automaton-media.com/en/wp-json/wp/v2/posts/27192)).
- **NINE LOOPS: SUBWAY,** a three.js browser game in the same style ([three.js forum](https://discourse.threejs.org/t/nine-loops-subway-an-exit-8-style-anomaly-loop-game-in-three-js-mobile-en-ja-online-leaderboard/95932)):
  - It preloads the next loop while you walk.
  - It warms up shaders in small slices to avoid freezes on phones.
  - It keeps a fixed number of lights.
  - It logs how often each anomaly gets missed.
