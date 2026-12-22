# NEXUS Christmas Event — Approved Advanced Expansion (P07.13–P07.23)

Status: approved design scope, not a release or implementation claim. All previously approved requirements, including P07.0–P07.12, remain applicable. The twenty existing main presents, their puzzles, nine event balls, eight existing skins and exact rewards must not be changed by this expansion.

## P07.13 — Daily and weekly missions
1. Five daily missions: one from each of the four main activity categories plus an additional task.
2. Seven diverse weekly missions.
3. Tasks cover battles, exploration, puzzles, Arcade, boss and campaign.
4. Unfinished tasks remain accessible until the end of the event.
5. Automatic rewards with notifications and reward history.

## P07.14 — Christmas campaign
6. Eight chapters, twenty-four stages.
7. Rebuild the Winter Star and restore light to the NEXUS sectors.
8. Alternate battles with exploration, puzzles and Arcade.
9. Three optional difficulty levels, identical access to main rewards.
10. Replay every stage and scene without duplicate one-time rewards.

## P07.15 — Christmas Boss Fight
11. Guardian of Eternal Winter (Strażnik Wiecznej Zimy): original ice and cosmic-energy entity.
12. Three phases with distinct abilities, appearance and behavior.
13. Unique Crown of Winter (Korona Zimy) arena, three environmental mechanics.
14. Unlock at campaign finale; earlier training demonstration.
15. Unique skin, title, tree ornament and currencies.

## P07.16 — Seasonal combat modes
16. Four modes.
17. Lodowy Pojedynek, Zimowy Survival, Gwiezdne Starcie, Świąteczny Turniej.
18. Ice, changing energy zones, aurora pulses and announced blizzards; at most three mechanics per arena.
19. All unlocked compatible balls.
20. Seasonal mechanics only in the designated modes and campaign.

## P07.17 — Free Christmas Pass
21. Thirty levels.
22. Progress through missions, campaign, boss, discoveries and Arcade challenges.
23. Separate seasonal XP, never spend existing stars.
24. Currencies, tree ornaments, new skins, titles and profile cosmetics.
25. Entirely free, guaranteed rewards automatically awarded on unlock.

## P07.18 — Christmas achievements
26. Thirty achievements.
27. Battles, exploration, puzzles, campaign, Arcade, boss and collection.
28. Five hidden achievements with enigmatic clues.
29. Dedicated gallery of badges, titles, progress and acquired rewards.
30. Permanent achievements and selectable earned profile titles.

## P07.19 — Dynamic events
31. Sleigh flyover, aurora, blizzard, falling star, mysterious delivery, orbital object.
32. Sector-, progress- and active-play-time-based activation; repeatable.
33. Some decorative, some with optional clues, tasks or ornaments.
34. Visual effects throughout event; gameplay effects only in seasonal modes.
35. Cached layers, limited simultaneous effects, reduced-motion support without mechanics changes.

## P07.20 — Seasonal minigames
36. All five existing Arcade games: Stack Tower, Cookie Clicker, Flow Free, Minesweeper, MATTER.
37. Individual winter rules, tasks and visual treatment for each.
38. Five challenges per minigame, twenty-five total.
39. Separate seasonal records, preserve existing progress and access to classic versions.
40. Pass XP, ornaments, achievements and existing secrets 19 and 20.

## P07.21 — Interactive Christmas tree
41. Detailed cosmic-winter 2.5D tree, layered lighting and parallax.
42. Twenty-four individually designed ornaments.
43. Earn from missions, boss, Arcade, achievements and exploration.
44. Place manually on prepared attachment points, reposition, optional automatic layout.
45. Special lighting animation and commemorative reward for completing the collection.

## P07.22 — Finale
46. Complete campaign, defeat boss and obtain key narrative elements.
47. 45–90 second in-engine animation: restore Winter Star and illuminate sectors.
48. Exclusive skin, title, profile keepsake and currencies.
49. Separate completionist badge and decoration for 100%, independent of the main finale.
50. Replay from archive without duplicate rewards.

## P07.23 — Keepsakes and season closure
51. Thirty days starting from actual release, not design approval or development build.
52. Retain all earned balls, skins, currencies, titles, badges and ornaments.
53. After season: archive, tree, scenes, campaign and seasonal training; no repeated reward claims.
54. Keep unfinished progress and allow completion in archive mode.
55. Separate season identifiers and retained earlier collections, no duplicate rewards.

## Implementation and verification contract
- Complete P07.7–P07.12 before expanding P07.13–P07.23. Use existing browser game and native gameplay events; preserve prior save data and the normal non-seasonal game.
- Every stage follows E0–E8: requirements and tests, complete implementation, real tests, root-cause diagnosis, corrections, complete regression, iterate, acceptance matrix, evidence and delivery.
- User-facing visual quality, stable motion and responsive controls remain essential. Target 60 FPS; prior functional acceptance of P07.6 does not certify performance.
- Keep seasonal reward transactions idempotent and durable. No new monetization or spending existing stars to unlock Pass.
- Architectural decisions that follow from approved scope: use unique season and reward identifiers; distinguish live and archived states; allow previously unearned eligible rewards when finishing archived progress, not repeated claims. Do not start the 30-day clock in development.
- The daily mission set must use attainable objectives; activities that are not yet unlocked must not force impossible daily tasks.
- Add an objective/reward event record from verified native actions, not from opening a panel or arbitrary counters. Use the same records for missions, Pass, achievements, campaign and tree.
- The boss, new modes, seasonal challenges, profile cosmetics, tree and finale need their own real gameplay and visual tests. Do not treat a simulated data entry as a completed playable feature.
- No package is declared complete solely because its files exist. The final acceptance report must link actual builds, logs, artifacts and the cumulative regression.
