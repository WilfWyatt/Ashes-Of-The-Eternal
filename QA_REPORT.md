# QA Report — Foundation 13.6

- Source patch applied to 13.5.
- JavaScript syntax check: see accompanying build validation.
- Industrial logic revised: charcoal can be invested in with stored timber even without immediate forest; smelter investment no longer waits for an existing charcoal kiln when sufficient timber reserves can bootstrap the fuel chain; industrial staffing is less dependent on the long surplus timer.
- Real-input production remains unchanged: ore and charcoal are consumed to create metal bars; smithies consume metal bars and planks to create tools.
- Not yet verified: end-to-end 200-year or 500-year production in a browser.


## Foundation 13.7 charcoal chain revision
- Charcoal kiln staffing no longer depends solely on the generic long food-surplus timer.
- Kiln production can use craftspeople and a portion of logger labour.
- Resource-rich settlements prioritise charcoal before smelter construction; smelter investment now requires both a mine and a charcoal kiln.
- JavaScript syntax is checked separately; a full 200/500-year run is not claimed as verified.

## Foundation 13.8 timber and materials verification
Measured on seed ETERNAL-001, 64-wide map, 8 settlements, with a headless harness that stubs the DOM and drives the simulation through `__ashesDebug.advance`. Day counts are 3,651 / 18,251 / 36,501 (10 / 50 / 100 years).

- Woodland stock summed across all settlement neighbourhoods: before 9,465 → 6,660 → 2,439; after 8,009 → 6,698 → 5,104. Forests no longer monotonically collapse.
- World timber in store: before 0 / 0 / 0; after 688 / 1,267 / 411. Construction now happens past the opening buildings — granaries, markets, workshops and furniture workshops reach all eight settlements by year 10.
- Industrial chain: before 0 smelters, 0 smithies, 0 metal bars, 0 tools at every checkpoint; after 2 smelters, 2 smithies, 102.9 tools at year 100 (metal bars are consumed into tools as they are made).
- Population: before 541 / 1,108 / 1,983; after 540 / 1,145 / 2,005. Peak is comparable, but individual settlements now rise and fall instead of all rising together.
- Timber crisis chain observed in the histories: 765 migrations over 100 years, 545 of them recorded with reason "timber shortage and better prospects"; per-settlement decline and recovery entries recorded for Thornfallmere, Ashingford, Dunwickmere, Elderingrest and Stoneerhollow.
- `node --check` on the extracted script: clean. Markup ids 32, literal lookups 31, 0 missing, so no `$()` returns null during boot or render.

- Not verified: the rendered page in a browser. The harness stubs the DOM, so the panels' layout and the settlement card's new standing-timber line have not been seen.

## Foundation 13.9 seed validation and bookkeeping verification
The 13.8 model was re-run on three further seeds with the same harness (`probe_seed.js`, seed and map size passed as arguments), checkpoints 3,651 / 18,251 / 36,501. Woodland and capacity are summed across settlement neighbourhoods, which overlap, so read them as a relative trend rather than an acreage.

| Seed | Year | Population | Woodland / capacity | Median stand | Settlements in shortage | Smelters | Smithies | Tools |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ETERNAL-002 | 10 | 452 | 5,854 / 7,120 (82%) | 80% | 0 | 0 | 0 | 0 |
| ETERNAL-002 | 50 | 884 | 5,254 / 7,120 (74%) | 72% | 4 | 0 | 0 | 0 |
| ETERNAL-002 | 100 | 1,445 | 4,912 / 7,120 (69%) | 66% | 4 | 0 | 0 | 0 |
| ASHEN-42 | 10 | 518 | 2,156 / 3,198 (67%) | 67% | 3 | 0 | 0 | 0 |
| ASHEN-42 | 50 | 888 | 1,715 / 3,198 (54%) | 56% | 4 | 1 | 1 | 5.4 |
| ASHEN-42 | 100 | 957 | 1,485 / 3,198 (46%) | 56% | 5 | 2 | 1 | 5.4 |
| STORMHOLD-7 | 10 | 479 | 6,771 / 8,887 (76%) | 78% | 0 | 0 | 0 | 0 |
| STORMHOLD-7 | 50 | 840 | 5,989 / 8,887 (67%) | 70% | 2 | 0 | 0 | 0 |
| STORMHOLD-7 | 100 | 1,172 | 5,050 / 8,887 (57%) | 66% | 2 | 0 | 0 | 0 |

- The timber ceiling holds on all three seeds, with one qualification. No seed runs its woodland down: aggregate standing timber is still 46–69% of capacity at year 100, every seed gains population at every checkpoint, and the median settlement's stand falls less in the second half-century than in the first on all three seeds (80% → 72% → 66%, 67% → 56% → 56%, 78% → 70% → 66%). ASHEN-42 is flat from 50 to 100 (56% median on both) on a much thinner woodland base: 2,156 standing at year 10 against 5,854 and 6,771 on the other two. The qualification is that the aggregate share does not always decelerate: STORMHOLD-7 goes 76% → 67% → 57%, a slightly larger fall in the second half-century than the first, so the settling effect shows in the typical settlement rather than in the world total.
- Two settlements have no forest tiles at all, and their 0% should not be read as a stand reaching zero. ASHEN-42's Westenhold (25 residents at year 10, 1 at year 100) and Hollowfallhaven (4 residents at every checkpoint) were generated on ground with no woodland: 0 forest tiles, 0 capacity, 0 loggers and a 400-day crisis counter at all three checkpoints. That is an absence of forest rather than a forest cut bare. No settlement that began with woodland had cut its stand to zero at any checkpoint.
- The 8–15% floor is one settlement per seed, not a cohort. At year 100 exactly one settlement in each seed sits at 8–15% of its local capacity: Greymarket 34/229 (15%), Dunerwick 65/702 (9%), Wyrmerbridge 66/879 (8%). All three are working towns of 72, 147 and 102 residents with 3, 9 and 9 loggers still felling, and their crisis counters read 76, 18 and 0 days — they have cut down to what their wood regrows and live there, which is the intended "settled into a sustainable level and stagnates" outcome rather than a collapse.
- The 1–4 resident camps are a separate group, and they are not woodland-poor. Ironwellmere (4 residents, 94% of its stand still standing), Willowwickford (4, 100%) and Hollowwellwick (4, 76%) all sit at the 400-day crisis cap with their forest intact, so they emptied out for reasons other than local timber. Only Westenhold and Hollowfallhaven combine a camp-sized population with no forest, and that combination was there before their first decline.
- The industrial chain is seed-dependent, not universal. It appeared on ASHEN-42 only, which starts with two ore towns (126.7 and 178 ore at year 10): 1 smelter at year 50, 2 smelters and a smithy at year 100, 5.4 tools, 1.9 metal bars. ETERNAL-002's only settlement with a live seam, Ironwellmere, went from 36 residents and 72 ore at year 10 to a 4-resident camp at year 100 with 10 ore still in store, so no smelter was ever funded. STORMHOLD-7 has no ore-bearing settlement (its largest ore figure is 4, the opening stock), never builds a mine and therefore never reaches the chain. Where a mine town survives past roughly year 40, the chain assembles in the documented order: mine → charcoal → smelter → smithy.
- Bookkeeping. `woodlandSustainablePop` removed; nothing read it. `settledIntoStagnation` now tracks current state: cleared when a timber shortfall is detected, set again when the crisis counter returns to zero for a settlement that has lived through a decline. Verified on ETERNAL-002 at all three checkpoints: 0 settlements flagged settled while in shortage, 0 settlements flagged settled with no recorded decline day, and one SUSTAINED history entry per settlement even where that settlement recovered four times.
- `node --check` on the extracted script: clean.

- Not verified: the rendered page in a browser. Measurements come from the stubbed-DOM harness driving `__ashesDebug.advance`, so the settlement panel's new standing-timber line and its shortened "settled" wording have not been seen.

## Foundation 13.10 — the timber floor was a staffing fault, not a woodland limit
The three 13.9 camps (Ironwellmere and Willowwickford on ETERNAL-002, Hollowwellwick on STORMHOLD-7) were not at a woodland limit. Each had a logging camp, 76–100% of its stand still standing, no woodcutters and a timber shortage pinned at the 400-day cap. Tracing every occupation change day by day around each collapse found three staffing faults.

- The daily minimum-farmer rule walked the cutters into the fields. `s.food<pop*120` with fewer than 30% of residents farming converted one worker a day, taking whichever non-farmer it met first. Willowwickford lost both loggers on days 8963 and 8964 — with 23 timber in store, no shortage yet and a full stand — because its granary ships surplus food to neighbours whenever reserves pass that same 120-day line, so it lives permanently just beneath it. Five of its seven skilled workers went to the fields in five days.
- Nothing put a woodcutter back. All labour rotation sits inside `if(w.day%30===0&&pop>=8)`, so a settlement under eight residents has none at all; above eight, the crisis branch only promotes a spare labourer/trader/guard or a farmer above 30% of the population. Ironwellmere had 15 farmers out of 62 (24%) and no spare hands, so its need for a second cutter was never met.
- Timber emigration exported the axe first. The pick excluded only farmers, so it took craftspeople, fishers, miners and finally Ironwellmere's only logger (day 8685) between days 8580 and 8700. The town fell from 60 to 37 residents, stopped cutting entirely, and when it reached four residents the rule stopped (it needs population>4) along with all labour rotation: frozen at the cap with 1,000 timber standing around it.

Three changes, all in the labour bookkeeping:

- The farming sweep never takes a woodcutter while the settlement is short of timber, and never the last one.
- A timber emergency staffing rule outside the eight-resident gate: a settlement 30+ days short of timber, with a logging camp and trees within reach, keeps cutters up to 6% of its population — spare hands first, then a surplus farmer while reserves cover 20 days, workshops last.
- Timber emigration prefers spare trades and farmers before the axe.

Measured at year 100 on the same three seeds (`probe_seed.js`, checkpoints 3,651 / 18,251 / 36,501):

| Settlement (seed) | 13.9 | 13.10 |
| --- | --- | --- |
| Ironwellmere (ETERNAL-002) | 4 residents, 0 cutters, 94% stand, crisis 400 | 181 residents, 11 cutters, 75%, no shortage |
| Willowwickford (ETERNAL-002) | 4 residents, 0 cutters, 100%, 400 | 143 residents, 8 cutters, 79%, no shortage |
| Hollowwellwick (STORMHOLD-7) | 4 residents, 0 cutters, 76%, 400 | 288 residents, 13 cutters, 51%, no shortage |

Seed totals at year 100 (population, woodland share of capacity, settlements in shortage):

| Seed | 13.9 | 13.10 |
| --- | --- | --- |
| ETERNAL-002 | 1,445 · 69% · 4 | 1,201 · 64% · 1 |
| ASHEN-42 | 957 · 46% · 5 | 1,212 · 39% · 5 |
| STORMHOLD-7 | 1,172 · 57% · 2 | 1,004 · 60% · 0 |

- Constructed tests against the real code (stubbed DOM, settlements edited to the states that used to freeze): a 54-resident town with a logging camp and no cutters went from 0 to 2 cutters inside 30 days and logged the LABOUR SHIFT; a five-resident camp with a logging camp likewise got 1 cutter and began producing timber; a lone cutter with reserves under the 120-day line was not converted to farming over ten days.
- Timber migrations no longer take the axe: 0 loggers among 271 timber-reason migrations across the three seeds, where Ironwellmere previously lost its only cutter that way.
- `node --check` on the extracted script: clean.
- Not fixed, and now visible: ASHEN-42's Westenhold and Hollowfallhaven have no forest tiles and no logging camp, so they stay at the cap — a genuine woodland limit, not a staffing one. Crowingrest on the same seed now runs its stand down to 8% at 350 residents with a permanent shortage: real overshoot, which the 13.9 numbers were hiding behind the staffing fault.
- Not verified: the rendered page in a browser.

### Review of 13.10
- The emergency rule and the farming sweep now share the same 120-day granary line. In the band between 20 and 120 days of reserves the two rules were trading the same person: one farmer to the axe and one craftsperson to the fields every month, draining the workshops while the fields held. Under the line, only spare hands (labourer, trader, guard, fisher) are taken; farmers and workshops are drawn on only when reserves are secure.
- The rule is three interacting pieces, so the cases were re-run after the change: `node --check` clean; the constructed town and camp tests still go from 0 cutters to 2 and 1 respectively; ETERNAL-002 at year 100 gives 1,196 residents, Ironwellmere 178 and Willowwickford 157, both out of crisis, with no settlement under eight residents left holding a standing forest and no cutter.

## Foundation 13.11 — dispersal from sites with no woodland
A settlement with no forest tiles cannot produce timber at any staffing level, so 13.10's timber fixes cannot reach it. Its remaining residents were barred from leaving by three separate gates, and the binding one was not the timber test at all.

- The timber-emigration rule required `s.population>4`. Hollowfallhaven sat at exactly 4 and Westenhold at 1, so neither could ever send anyone.
- Even without that floor, no destination qualified on ASHEN-42 at year 100: the test required stored wood above 0.6 per resident and no timber shortage of its own, and every neighbour with woodland was already short of it.
- The pick only took working-age residents, and both camps' survivors were 99–117 years old, so nothing was eligible to move.
- The general migration rule then made it worse by moving new settlers *into* the treeless sites on its 90-day pass, which is how Westenhold was still inhabited at year 100.

Changes:

- A settlement with no forest tiles may empty itself completely; the `population>4` floor applies only where woodland exists. Anyone living can leave, elders and children included.
- Its destination test is widened to "has woodland and more than thirty days of food" — a treeless site's residents are choosing somewhere to live, not a timber supplier.
- The general migration rule no longer targets sites with no woodland, so the two effects do not fight each other.

Measured on ASHEN-42 with the same checkpoints (3,651 / 18,251 / 36,501):

| | 13.10 | 13.11 |
| --- | --- | --- |
| Hollowfallhaven | 4 residents, crisis 400, never abandoned | emptied and abandoned on day 555 |
| Westenhold | 1 resident, crisis 400, never abandoned | emptied and abandoned on day 1,620 |
| Seed population at 10 / 50 / 100 years | 528 / 1,002 / 1,161 | 531 / 951 / 1,136 |

- 127 dispersal moves, each logged as "leaves X for Y; there is no woodland at this site to live from", and 0 moves back into either site after the inbound guard.
- ETERNAL-002 (1,196 residents at year 100) and STORMHOLD-7 (1,004) are unchanged: both seeds settle every site on woodland, so the new path never opens.
- `node --check` on the extracted script: clean.
- Not verified: the rendered page in a browser.

### Households, not individuals
- Dispersal moved one resident every fifteen days, and because the pick took working-age adults first, the last evacuees from each treeless site were children on their own: 127 single moves on ASHEN-42, the final dozen all "a child".
- Household units at generation are three people of mixed ages, so a dispersal now takes the whole household (capped at six) and prefers a receiver with room for all of them. Ordinary timber emigration still moves one resident at a time.
- Re-measured on ASHEN-42: 43 dispersal ticks, 42 household moves, 0 children sent alone. Hollowfallhaven is abandoned on day 300 (was 555) and Westenhold on day 615 (was 1,620). Seed population 538 / 996 / 1,020 at 10 / 50 / 100 years; ETERNAL-002 (1,196) and STORMHOLD-7 (1,004) are unchanged.
- `node --check` on the extracted script: clean.

## Foundation 13.12 — generator rebuild
Three generators replaced: settlement names, personal names, and world terrain/water/resources. Measured on six seeds at 64 tiles wide, plus five 100-year runs.

- **Names.** 48 towns across six seeds, 0 duplicates within any world, 0 numeric fallbacks, 44 distinct roots. Four shapes and five culture styles produce "Gold's Haven", "Stone Bastion", "Brambleburrow", "Zagmarr", "Felsaael". Persons: 388 starting people carry 191 distinct given names (was 82), and each race reads distinctly — "Mogthar Ironjaw", "Elowen Sutton", "Laelith Vaelithas", "Bilbin Underhill", "Bromdur Barrowson".
- **Terrain.** Water 22–24%, forest 15–27%, floodplain farmland 6–7%, hills 13–20%, grass 13–22%, steppe 3–13%, tundra 3–6%, mountain 1–8%, swamp 0–1%; 13–32 river tiles and 7–23 lake tiles per map. Temperature 0.02–0.94, so poles are cold and the equator warm rather than the whole map being one band.
- **Resources.** 42–139 ore tiles in veins along the ridges, 70–156 stone, 157–196 fertile soil, 111–171 fishing tiles.
- **Bug fixed.** `fish` was never placed in any world: the rule was written inside `if(land(t))`, and `land()` excludes shallow water by construction. Fishing labour could therefore never find a fishing ground.
- **Refinement after the first pass.** The initial climate was too cold and dry (tundra 17–22%, steppe 13–20%, forest 3–11%) and 100-year populations fell by half against the old terrain, with four or five settlements permanently short of timber. Raising the temperature curve, wetting the lowlands and loosening the forest/fertile thresholds brought the census above.
- **Five seeds at year 100** (population 10/50/100, settlements in timber shortage, smelters): ETERNAL-001 515/776/1192, 1–2, 2 · ASHEN-42 531/980/1850, 0–1, 2 · STORMHOLD-7 497/856/1238, 0, 3 · GREENVALE-3 406/576/1007, 1–2, 1 · IRONMOOR-9 423/661/985, 0–1, 2. No abandonments, woodland 74–81% of capacity on all five.
- `node --check` on the extracted script: clean.
- Not verified: the rendered page and the new terrain colours (`steppe`, `tundra`, `swamp`) in a browser.

## Foundation 13.13 — routing, roads, danger, disease and depleting seams
- **Routes.** Dijkstra over all tiles for every pair (28 routes at eight settlements). Cost by terrain with roads at 0.42/tile, rivers 0.8, forest 1.45, hills 1.9, mountain 3.2, shallow 4, deep 6, plus 1.5× bandit risk and 0.4× wildlife per tile. Recalculated every 180 days and after each road is finished. Average inter-town cost falls from 21.1 to 16.4 after paving on ASHEN-42; 29.3 → 18.7 on GREENVALE-3.
- **Roads.** Each pair's corridor is planned by a second Dijkstra over the bare ground (`tileTravelCost(t, ignoreRoad)`), so a plan does not count itself built because another road happens to cover its travel line. Each month a settlement contributes 45% of stone above a reserve of `max(15, pop×0.2)`, capped at 10, to the one unpaved corridor it is furthest along, and lays track outward from its gate at 2.2 stone per tile; the route is complete when no bare land tile remains on it. Road tiles at years 10/50/100: ETERNAL-001 193/344/354 (8.6% of map), ASHEN-42 195/349/508 (12.4%), STORMHOLD-7 308/522/523 (12.8%), GREENVALE-3 98/406/423 (10.3%), IRONMOOR-9 122/362/373 (9.1%). Paved route pairs at year 100: 19/21, 28/28, 28/28, 26/28, 26/28. 0 water tiles paved in every seed.
- **Bandits.** Every completed deal adds 0.004 bandit risk per tile of its route, so busy tracks grow dangerous; raid chance per deal is `route.danger × 0.2`; a raid steals the caravan's goods and adds a further 0.03 per tile; risk decays 10%/month and guards clear 45%/month within five tiles. 7–22 raids per century per world (7 ETERNAL-001, 13 ASHEN-42, 12 STORMHOLD-7, 22 GREENVALE-3, 8 IRONMOOR-9).
- **Wildlife.** Per-settlement attack chance `wildlife total × 0.0002` every 15 days. 42–53 deaths per world per century.
- **Disease.** Outbreak chance `0.000005 × pop × (1+2×crowding)` plus a fever-neighbour term on connected routes, checked every 15 days for settlements of 40+; epidemics last 45–90 days and kill 0.07%/person per 3 days. 22–33 outbreaks and 137–277 deaths per century.
- **Specialisation.** `forestry`, `farming`, `pastoral`, `fishing`, `mining` or `mixed`, from tiles within radius 5; pastoral towns add herd food, shown in the settlement card and founding history.
- **Ore.** Seams carry grade 0.75–1.35 and reserve 70–200. Yield per miner is `0.012 × (0.35+0.65×stock/reserve) × grade × toolFactor`, so rich rock goes first and each seam fades. A town records a warning once its local seams fall below 20% of their reserve.
- **Tools.** One iron bar makes three tool heads, each hafted with one timber; a bloomery burns charcoal and works raw ore at 1.5 heads per ore when bars run short. A smithy's output is capped at `0.003 + 0.005 × craftspeople` per day and limited by iron. Wear is 0.0004 per miner/craftsperson plus 0.00015 per logger per day; a worn head returns a third of a bar of scrap, which is exactly break-even and lets the trade survive once the seams are worked out. Stock is capped at `max(6, pop × 0.6)`; a working pool of one tool per ten residents gives the full mining factor, otherwise 0.85. Trade reserve for tools is 15% of population (need 25%).
- **Smithies spread.** The gate used to require a smelter in the same town, which capped the world at one or two smithies. Now any town of 30+ residents with 60 masonry and 2 bars' worth of iron can raise one: dressed stone from a stoneworks counts, and six loads of ore can be bloomed into the anvil, so an ore town without a smelter qualifies. Smithies at year 100: ETERNAL-001 4 (was 1), ASHEN-42 2, STORMHOLD-7 4 (was 1), GREENVALE-3 2 (was 0), IRONMOOR-9 3 (was 1).
- **Tools measured, year 100 across five seeds** (world tool stock, made, worn, towns still below the one-per-ten working pool): ETERNAL-001 292 / 2,696 / 1,692, 2 of 8 · ASHEN-42 142 / 2,637 / 2,041, 5 of 8 · STORMHOLD-7 263 / 2,951 / 2,026, 3 of 8 · GREENVALE-3 124 / 1,330 / 1,043, 6 of 8 · IRONMOOR-9 178 / 1,992 / 1,665, 5 of 8. Smith-town stocks at year 100: Fennelmeadow 128 (303 pop), Ysilthas 93.3 (280), Stonehollow 91.9 (427), Bramblefoot 82.5 (522), Netherhollow 76 (127), Summerstone 74.8 (295), Reed Gate 72.6 (147), Bunhole 70.2 (117). Before the changes the same worlds held 1–2 smithies, 0–132 tools in total, and every town sat at the no-tools floor.
- **Five seeds at year 100, re-measured after the road and smithy rework** (population at years 10/50/100, paved route pairs, road-tile share, smithies, raids, fevers/deaths, wildlife deaths): ETERNAL-001 478/551/872, 19/21, 8.6%, 4, 12, 25/193, 53 · ASHEN-42 519/656/1,519, 28/28, 12.4%, 2, 14, 30/250, 42 · STORMHOLD-7 483/561/953, 28/28, 12.8%, 4, 29, 19/149, 46 · GREENVALE-3 392/457/794, 26/28, 10.3%, 2, 40, 25/129, 52 · IRONMOOR-9 408/498/976, 26/28, 9.1%, 3, 7, 25/168, 43. Earlier rows in this section were measured before the rework and have been replaced.
- **Balance failures found and fixed.** The first disease/wildlife rates emptied the world: 218 residents by year 10 and extinction by year 100. Wildlife was ~100× too frequent and fevers ~10×. Roads initially never got stone (reserve was `pop×0.5`, always above stock) and would have paved open water. Tools wore out 15× faster than they could be made. Two later faults: route paving counted itself done when other corridors' roads covered its road-discounted path, so the counter stalled at 10 of 28 while nothing more was built (5–9 roads, 2–3.5% of the map); and smithies required a local smelter, so worlds with no smelter had no tools at all. Both are fixed and re-measured above.
- Not verified: any of this in a browser — the page was not rendered, and the new road track, specialisation labels and health panel were not inspected visually.

## Foundation 13.14 — source split and committed harness
- The script moved out of `index.html` verbatim, by byte range rather than retyping: `src/core.js` (2 lines), `src/sim.js` (1,116), `src/ui.js` (123), `src/main.js` (2). `build.js` reassembles it into the same IIFE and the same classic `<script>` block, so the page still runs from `file://`.
- Rebuild check: two consecutive `node build.js` runs produce an identical `index.html` (md5 `90b497c6…` both times), and `node --check` on the built script is clean.
- `node test/sim.js` passes on all five seeds at 36,500 days, each in its own process: ETERNAL-001 roads 354, paved 19/21, smithies 4, tools 292, population 872 · ASHEN-42 508, 28/28, 2, 142, 1,519 · STORMHOLD-7 523, 28/28, 4, 262, 953 · GREENVALE-3 423, 26/28, 2, 123, 794 · IRONMOOR-9 373, 26/28, 3, 178, 976. These are the 13.13 figures unchanged, which is the point of the check: the split moved code without altering behaviour.
- The same run asserts no water route is paved in any seed and that the paved count never exceeds the route count.
- Not verified: the page in a browser. Nothing about the UI or rendering changed in this step, so the earlier "not inspected visually" note still stands.

## Foundation 13.15 — pause, speed, seed reload and following a caravan
Presentation only: `src/sim.js` was not touched, so no seed's hundred-year numbers moved. The five-seed run is unchanged from 13.14 (ETERNAL-001 roads 354, paved 19/21, smithies 4, tools 292, population 872 · ASHEN-42 508, 28/28, 2, 142, 1,519 · STORMHOLD-7 523, 28/28, 4, 262, 953 · GREENVALE-3 423, 26/28, 2, 123, 794 · IRONMOOR-9 373, 26/28, 3, 178, 976).

- **Transport.** Play/Pause plus 1×, 5× and 20×, at two simulated days per real second at 1×. The clock repaints the canvas, stat grid, follow bar and day status every 120 ms tick and the settlement and ledger panels every twelfth tick; a throttled tab is capped at 60 days of catch-up per tick.
- **Measured through the harness, driving `clockTick` by hand** (the stub's `setInterval` never fires): 84 ticks — 10.08 s of real time — advanced exactly 20 days at 1×, and pausing restored the day to a settled state.
- **Seed box.** Enter in `#seed` calls the same `run()` as Generate, which resets the clock (`resetClock()`) and clears `world.followCaravan`.
- **Caravans.** On ETERNAL-001 at day 201: 27 recorded barter deals across 7 distinct settlement pairs, 7 routes drawn, a sampled route 15 tiles long. Following the oldest recorded deal resolved to its route and its name pair in the follow bar; the reversed endpoint lookup returned a path of the same length; a key with no matching deal cleared itself rather than leaving a described route undrawn.
- **Selection.** Canvas clicks now take the nearest settlement within 2.2 tiles instead of the exact tile, and caravan markers within 1.6 tiles.
- **Defects found in review and fixed before commit.** (1) The clock and `runLongHistory` could both advance days, interleaving ticks with the chunked runner; a `historyRunning` flag now lets only one drive. (2) A followed key older than the map's 24-route list drew nothing while the follow bar described it; `caravanByKey` now resolves a single key directly. (3) The tick error path stopped the timer without clearing the carry or the button label; it now calls `resetClock()`. Speed buttons gained `aria-pressed`.
- **Harness.** `setInterval`/`clearInterval` are stubbed alongside `setTimeout` so the page's clock code can be loaded headlessly; `setRunning`, `clockTick`, `caravanRoutes`, `followCaravan`, `routePathFor` joined `window.__ashesDebug`.
- `node build.js` twice: identical `index.html` (md5 `11edbaaa…` both runs); `node --check` on the built script clean.
- Not verified: the page in a browser. Nothing in this section was seen rendered — the Play button, the gold followed route, the caravan markers and their hit areas, and the transport styling are all unchecked visually, and no click was performed against real pointer input.
