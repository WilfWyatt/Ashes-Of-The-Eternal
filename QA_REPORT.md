# QA Report — Foundation 13.46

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

## Foundation 13.16 — years, not day counts
The interface now reads calendar dates: the stat grid shows the year with the day of the year beneath it, and the day status, map caption and history-run messages use the same form. One rule in `src/ui.js` — year = floor((day−1)/365)+1, day of year = ((day−1) mod 365)+1 — so day 36,500 (the last day of a hundred-year run) is "Year 100, day 365" and day 30,000 is "Year 83, day 70"; checked against the shipped page in the harness, where day 36,501 renders "Year 101" with "Day 1 of 365" under it and the map caption reads "Seed ETERNAL-001 · Year 101, day 1". Settlement and event logs, and the exported world, keep the raw day counter, which is what a record of a particular day needs.
- Not verified: the page in a browser. The wording was checked through the harness's rendered HTML strings, not seen on screen.

## Foundation 13.17 — realms, claims, muster and war
- **Founding.** Two realms in an eight-town world, up to four in a world of sixteen or more, seated on the largest towns spaced at least 24% of the short side apart, named from six styles and four colours. Every living settlement joins the seat it can walk to soonest. Measured at generation on ETERNAL-001: "The Reach of Fennelmeadow" with four towns and "The League of Greatthorpe" with four.
- **Claims.** Ground within 18 tiles of a seat is tinted in the realm colour on the map; a settlement is contested when a rival seat is within 1.35× its own distance plus 3. Measured at year 100: 2 contested settlements on ETERNAL-001, STORMHOLD-7 and GREENVALE-3, 4 on ASHEN-42 and IRONMOOR-9.
- **Muster.** Monthly, from working-age men: 10% of them in peace, 28% at war, at 0.4 grain per soldier per month, so a realm with empty granaries fields fewer men. Year-100 musters: 21 and 4 on ETERNAL-001, 4 on the beaten League.
- **War.** Crowns look at neighbours yearly after two years of peace, at 3–14% a year; a campaign yearly; the stronger army wins most days; casualties are named residents (a twentieth of the victor's levy, a tenth to a third of the beaten army's); weariness +10/+16 ends a war at 70 or eight campaigns; the beaten crown pays 8% of its grain; a decisive campaign can hand over the nearest town; war raises bandit risk along the road between the seats.
- **Review of the change, before commit.** (1) Peace terms were decided by the armies standing on the last day, not by the campaigns won, so a crown that lost every battle could be recorded as the victor and collect tribute; the war now carries `winsA`/`winsB` and terms follow them, with the armies deciding only an undecided war. (2) `seizeSettlement` incremented `warsWon`, so the reported war count was wars plus town seizures (ASHEN-42's 7 was 3 wars and 4 towns); seizures now count as `townsTaken` and the harness reports declared wars (`w.warsDeclared`). (3) Tribute was divided evenly per town, which could drive a small granary negative — negative food also breaks the shortage arithmetic, since `foodUsed = min(food, need)` goes negative and the health drain is charged against it; it is now proportional to each store. (4) A crown that lost its last town stayed in `w.realms` holding no settlements until the next monthly muster, still owning its war — caught by the realm invariant on IRONMOOR-9 ("a war between crowns that no longer exist") — and is now retired in `seizeSettlement`, ending its wars at once. (5) `realmById(id)` read the global `world` instead of the world passed to `endWar`/`warTick`; it now takes the world explicitly. The invariant that caught (4) was itself too strict in one respect: it tested war participants against settlement membership rather than against the crowns, so an empty crown was reported as a missing one; it now checks crown ids, and a separate check catches an empty realm.
- **Golden table re-measured** (year 100, after both the review and the 13.18 food changes): ETERNAL-001 roads 337, paved 19/21, 2 realms, 2 wars declared, 0 towns taken, 12 battles, 22 dead, pop 862 · ASHEN-42 433, 25/28, 2, 3, 1, 18, 38, 1,336 · STORMHOLD-7 477, 28/28, 2, 0, 0, 0, 0, 1,073 · GREENVALE-3 335, 21/28, 2, 0, 0, 0, 0, 725 · IRONMOOR-9 366, 25/28, 2, 3, 0, 14, 27, 844. Tool stocks 271.45 / 159.98 / 300.61 / 139.30 / 153.72; smithies 4 / 2 / 5 / 2 / 3.
- **Balance faults found by measurement.** (1) The first gate asked both realms for eight men and no realm of an eight-town world ever raised that many: zero wars in a century. (2) The peacetime levy was 5% of working-age men, so a crown of four towns fielded 5 men against 22: still zero wars. (3) Even at adequate levies the pair failed the frontier test — seats 34.4 tiles apart against a 31.5 limit on a 64 × 42 map. Fixed by a 10%/28% levy, a four-man gate, a ratio cap of six, and a frontier at nine tenths of the short side.
- **Harness invariants** (`realmChecks` in `test/lib/one-seed.js`, asserted per seed): no settlement in two realms, every seat among its own towns, no empty realm, every war between two crowns that still exist, no crown at war with itself, and the world's war-death counter equal to the sum of the settlements' — all empty on all five seeds.
- `node build.js` twice identical; `node --check` clean; `node test/sim.js` passes all five seeds.
- Not verified: the page in a browser. The claim tint, the Realms panel, and the new legend swatches have not been seen rendered.

## Foundation 13.18 — granaries, famine and scarcity prices
- **Storage is a building.** `granaryCapacityFor(s) = max(180, pop × 210) + granaries × pop × 250`, recomputed daily and on construction; the old flat `pop × 450` never bound because anything above `pop × 120` is shipped away, so the granary raised a ceiling nothing reached. Granaries are now repeatable (`buildFacility` refuses a duplicate of everything else) up to `max(1, ceil(pop/250))`, and a settlement builds one when it is at 90% of capacity or down to 8 days' grain.
- **Measured, year 100:** granaries 9 / 10 / 9 / 7 / 7 (ETERNAL-001, ASHEN-42, STORMHOLD-7, GREENVALE-3, IRONMOOR-9) where the old build allowed one per town. Grain lost to overflow over the century: 3,359,659 / 5,628,018 / 7,223,579 / 5,245,972 / 4,150,484 units, against 4.49 million on ETERNAL-001 before.
- **Famine.** Declared after ten consecutive shortage days (thirty was unreachable: see below), with mortality of up to 10% of the residents below working age and above working age per week, scaled by the day's deficit; `famineDays`, `famineDaysTotal`, `famineDeaths`, `famineCount`, `famineStartedDay` per settlement and `famines` / `famineDeaths` on the world; start and end written to the settlement history and the log; the settlement card shows a "Famine, N days" pill.
- **Two faults found by forcing the path.** (1) The famine threshold was thirty days, but outright hunger drained 9 health a day — dead inside twelve — so a shortage emptied a town before a famine could be declared; forced on Ysilthas it produced 96 starvation deaths and 3 famine deaths. The drain is now 1.2 a day (about six weeks from full health to nothing) and the threshold ten days, after which the same scenario gives 3 famine deaths and no outright starvation. (2) An emptied settlement kept `famineDays` for ever, because the abandoned branch returns before the recovery code runs; abandonment now closes the famine with a history entry.
- **Scarcity price.** The food index uses cover days: `clamp((60 − stock/pop)/60, 0, 1) × 1.15`, plus 0.6 while a famine is running, in place of a step at three days' stock. Smoothing is asymmetric for grain (0.55 toward a rise, 0.22 toward a fall) and unchanged at 0.38 for everything else; movements of 0.15 or more still go to `priceHistory`.
- **Scenario test** (`node test/famine.js`, a 400-day world with one town held at zero grain for 60 days, then relieved): famine declared 2 times, 3 dead of hunger, all of them children or elders by the sim's own race work ages, no working-age adult recorded as a famine death, world and settlement counters agreeing, and the famine ended within 90 days of grain arriving with "famine ends" in the town's history; 100 residents before, 95 after.
- **Balance failure found by measurement.** Base storage at 120 units per resident (60 days) wiped out all five seeds by year 100 — population 0 in every one, no granary ever built. Four harvest windows a year means a store must clear a season; the base is 210 and the five seeds finish at 725–1,336 residents.
- **Invariants added** (`famineChecks` in `test/lib/one-seed.js`): granary capacity equals the formula from the granaries standing, no settlement holds negative food, no settlement is in famine without a start day, famine deaths never exceed starvation deaths, and the world's famine counters equal the settlements'. All empty on the five seeds; the last comparison is what caught an orphan war on IRONMOOR-9 during the realm review.
- **Five seeds at year 100** (roads, paved, smithies, tools, population, granaries): ETERNAL-001 337, 19/21, 4, 271.45, 862, 9 · ASHEN-42 433, 25/28, 2, 159.98, 1,336, 10 · STORMHOLD-7 477, 28/28, 5, 300.61, 1,073, 9 · GREENVALE-3 335, 21/28, 2, 139.30, 725, 7 · IRONMOOR-9 366, 25/28, 3, 153.72, 844, 7. Wars declared 2 / 3 / 0 / 0 / 3, towns taken 0 / 1 / 0 / 0 / 0, famines 0 everywhere.
- **No natural famine occurred in any of the five seeds.** Recorded as a measurement, not a pass: the harvests outrun consumption and the barter network ships grain from any town with over sixty days' cover to any town below it. The famine path is therefore covered by the forced scenario above rather than by the baselines.
- `node build.js` twice: identical `index.html` (md5 `8183eb9a…` both runs); `node --check` on the built script clean; `node test/sim.js` passes all five seeds, run as two batches (3 + 2) because five parallel century runs exceed this host's five-minute shell limit; `node test/famine.js` passes.
- Not verified: the page in a browser. The famine pill, the granary line in the settlement card, the grain index and the new stat rows have not been seen rendered.

## Foundation 13.19 — menu shell, settlement tabs and a chronicle
Presentation only: `src/sim.js` was not touched, so the five-seed table of 13.18 stands unchanged.
- **Menu shell.** Six record views (settlements, realms, trade, log, relocations, migration) are separate panels that are shown and hidden by `showRecordView`; one is open at a time, `hidden` on the others, `aria-pressed` on the buttons. A summary line reports what is filed: living communities, crowns and wars, recorded deals, daily events, relocations and migrations.
- **Settlement tabs.** The old single blob is now five views — overview, economy, land, residents, chronicle — rendered by `selectSettlement` into `#inspect-overview` … `#inspect-chronicle`, with `showInspectTab` switching between them. No fact was dropped: identity and terrain, health, the counter grid, the seven barter indices with grain cover and granaries, migration and trade counters, race life stages, the last eight price movements, nearby resources, the buildings standing, the resident table.
- **Chronicle.** Derived, not stored: `chronicleEntries` parses the `Day N: ...` form the simulation already writes into `s.history`, keeps undated entries as such, and sorts newest first; `renderChronicle` heads the list with the count, the span, famines, war deaths, fever deaths and the abandonment day. Building dates are formatted as calendar dates in the land view.
- **Persistence.** Both choices are held in page state and re-applied by `render()`, because the transport clock repaints every twelve ticks.
- **Verified through the shipped page** (`node test/panels.js`, 3000 days on ETERNAL-001): on load the settlements view is open and the other five closed; each of the six buttons opens exactly its own view, leaves the others closed and is the only one with `aria-pressed="true"`; all six views and the summary render content; the selected town's five tabs all fill and only overview is open; the chronicle's entry count equals `s.history.length` (10 entries, 8 dated, newest day 2940) and is ordered newest-first; and both the settlement tab and the record view are still open after another day is simulated.
- **Harness.** `test/lib/harness.js` gained a minimal `classList` (add/remove/toggle/contains) and `setAttribute`/`getAttribute`, because the menu buttons are the first UI code the harness exercises rather than merely loads; without them the stub element would have thrown on `classList.toggle`.
- `node build.js` twice: identical `index.html` (md5 `50eb12b8…` both runs); `node --check` on the built script clean; `node test/panels.js` passes.
- Not verified: the page in a browser. The menu bar, the hidden views, the settlement tabs and the chronicle list were checked through the harness's DOM stub, not seen rendered, and the layout was not looked at on a phone-sized screen.

## Foundation 13.20 — regional harvests, famine on one seed, and a browser pass
**Food economy.**
- `w.seasonQuality = 0.60 + randAt(seed, season, 17, 23) × 0.72` once per season (mean 0.96, range 0.60–1.32), and each settlement's `currentHarvestQuality = clamp(seasonQuality × (0.85 + rand × 0.30), 0.35, 1.45)`. Previously each settlement drew 0.65–1.35 independently, so a bad year in one town was met by a neighbour's surplus; now a season is poor across the map.
- Famine cooldown: `famineCooled = !s.famineEndedDay || w.day - s.famineEndedDay >= 365`. Without it STORMHOLD-7 declared 25 famines for one long crisis; with it, 7.
- Rejected: an "acute" rule declaring famine after 4 days with an empty store. It added famines to ETERNAL-001 (3 declarations, **0 deaths**) — events with no burials — and was removed.
- New labour guard: `keepCraft = facilityCount(s,'craft') > 0 && s.craftspeople <= 1`, applied to both the daily spare-hand sweep and the ten-day food-pressure reassignment, so a hungry year cannot empty a workshop.
- **Five seeds, year 100** (roads, paved, smithies, tools, population, living towns, granaries, famines/dead): ETERNAL-001 278, 17/21, 4, 221.60, 572, 7, 7, 0/0 · ASHEN-42 529, 26/28, 2, 271.13, 1,244, 8, 9, 0/0 · STORMHOLD-7 506, 28/28, 5, 341.44, 976, 8, 9, **7/11** · GREENVALE-3 260, 15/28, 1, 29.80, 703, 8, 7, 0/0 · IRONMOOR-9 325, 26/28, 2, 20.66, 837, 8, 7, 0/0. Grain lost to overflow: 2,715,771 / 7,257,576 / 5,899,065 / 5,466,117 / 3,900,031.
- **Cost, stated plainly.** Against 13.18 populations fall from 862/1,336/1,073/725/844 to 572/1,244/976/703/837 (−34%, −7%, −9%, −3%, −1%) and ETERNAL-001 loses one of its eight towns. The iron trade suffers most: GREENVALE-3 keeps 1 smithy and 30 tools (was 2 and 139), IRONMOOR-9 2 and 21 (was 3 and 154). `keepCraft` did not prevent this — those towns lost the ore and charcoal above the workshop, not the hand — and the tool chain is the fragile part of the model.

**Browser pass** (`preview_playwright` against the served page at 1440×900 and 390×844, after a cache-busted reload):
- No horizontal overflow at either width: `documentElement.scrollWidth - innerWidth = -15` in every view and every settlement tab, and no element crossed the viewport except inside containers that scroll horizontally by design.
- **Fixed: cover overstated tenfold.** The card pill divided food by `pop × 0.19` while the simulation consumes `pop × 2` a day, so a town with 84 days of grain read "840.5 days food". Both the pill and the economy tab now divide by `pop × 2`; measured after the fix, a town with 117 days' cover reads 117 in the panel and 62.3 on a neighbour's card.
- **Fixed: founding entries "Undated".** The two history entries written at generation carry no `Day N:` prefix; `chronicleEntries` now dates them from `s.foundedDay`, so the chronicle reads "Year 1, day 1 to Year 3, day 122" instead of putting "Undated" last.
- **Fixed: "1 settlements claimed by more than one crown"** — the summary now pluralises "crown" and "settlement".
- **Fixed: menu and its panels in different columns.** At desktop the six views were siblings of the menu panel, so hiding one let another occupy the other grid column; `preview_playwright` confirmed the menu at x=800 and the realms view at x=800, top 243 against the menu's 99. The views are now nested inside `#recordsPanel` as `.menuView` divs, so the opened panel is always directly under its buttons, and `.mapPanel{grid-row:span 2}` was dropped, which removes the empty column beside the tall records panel.
- **Phone.** The menu wraps as three rows of two buttons with `.menubar button{flex:1 1 calc(50% - 6px)}` under 560px; panels gained `scroll-margin-top:96px` so their headings are not hidden beneath the sticky header when scrolled to.
- `node build.js` twice identical (`8b22acd8…`); `node --check` clean; `node test/sim.js` passes all five seeds in two batches (3 + 2); `node test/famine.js` passes; `node test/panels.js` passes.
- Not verified: the layout at widths between 560 and 850 pixels, and on a real phone rather than an emulated viewport. The screenshots taken at 1440 and 390 were reviewed and are in `artifacts/`.

## Foundation 13.21 — the shipping line sat on the farming sweep's own trigger
- **Symptom.** After 13.20 the iron trade fell on two seeds: world tool stock GREENVALE-3 139.30 → 29.80 and IRONMOOR-9 153.72 → 20.66, smithies 2 → 1 and 3 → 2. Neither seed lost a town and neither recorded a famine. The other three seeds kept their smithies.
- **What the tallies show** (per-settlement counts over 36,500 days on the 13.20 build). GREENVALE-3's Thoktusk had no metal on 27,755 of 33,640 smithy-days and no haft timber on 4,170; Bunhole (139 residents, workshop, kiln, no mine) never raised a smithy at all and imported 12 ore in a century. IRONMOOR-9's Stonehollow (390 residents, 112 craftspeople, mine, kiln, smelter, smithy) had no charcoal on 21,640 of 21,640 smelter-days, and its kiln had no timber above the household reserve on 34,505 of 36,490; Reed Gate imported 15 ore and never raised a smithy. The binding inputs are fuel, hafts and the anvil itself — not ore in the ground, labour, or smithy output.
- **Where it comes from.** `sendSurplusFood` ships everything above `pop × 120`, and the daily farming sweep calls a town hungry below `pop × 120`. The granary ships down onto the sweep's own trigger, so a settlement that supplies its neighbours is left on the line as far as the neighbours' capacity and the sender's traders allow. After the retune — a regional harvest about 4% leaner on average — seven of GREENVALE-3's eight towns end the century at 117–120 units of grain a head, on the trigger, and the eighth at 153, where the pre-retune build ended four of eight at 178–322 and the rest at 118–120. A town that has just handed its margin away has nothing left to fund a forge or keep a smith's ore arriving.
- **Fix.** `if(s.food>pop*140)sendSurplusFood(s,s.food-pop*140)` — a town ships only above seventy days' cover. One line in `src/sim.js`.
- **Measured mechanism, stated honestly.** The sweep is not what stops: it fires more often in the fixed world (895 reassignments on GREENVALE-3 against 637 in 13.20, food-pressure moves 434 against 262). What changes is what the towns have to work with. Bunhole raises a smithy and keeps it for 14,875 of the century's days, makes 318 tools and imports 120 ore where 13.20 gave it 12; IRONMOOR-9 raises a third smithy. The grain a settlement keeps is the margin that lets it hold an anvil, and the recovery runs through population, migration and the barter network rather than through fewer farmers. This is a balance repair, and it is recorded as one.
- **Five seeds at year 100, re-measured** (population, tools, smithies, famines / famine deaths, roads, paved, living towns): ETERNAL-001 879, 234.31, 4, 0/0, 339, 19/21, 7 · ASHEN-42 1,392, 162.40, 2, 0/0, 471, 27/28, 8 · STORMHOLD-7 981, 273.64, 5, 3/0, 540, 28/28, 8 · GREENVALE-3 727, 96.23, 2, 0/0, 281, 19/28, 8 · IRONMOOR-9 957, 150.61, 3, 0/0, 363, 26/28, 8. Grain overflowed 4,190,737 / 7,422,907 / 6,228,194 / 6,259,268 / 1,766,115. The two collapsed seeds recover 3.2× and 7.3× (29.80 → 96.23 and 20.66 → 150.61) and both regain the smithy they had lost.
- **Costs, stated plainly.** ASHEN-42's tools fall 271.13 → 162.40 and STORMHOLD-7's 341.44 → 273.64: a town that keeps seventy days of grain sells less of its surplus into the iron trade, so two seeds that were already well supplied keep fewer tools in store. STORMHOLD-7 still declares three famines but now buries nobody (was 7 famines / 11 dead), because the grain it used to ship away is what the hungry week eats. ETERNAL-001 keeps 7 living towns, as in 13.20.
- **Alternatives measured and rejected.** (1) Lowering the sweep's own threshold to `pop × 90`: GREENVALE-3 175 tools, but IRONMOOR-9 fell to 508 residents with two towns abandoned and a famine — forty-five days' cover is too thin to farm from. (2) Shipping above `pop × 150`: GREENVALE-3 121 and IRONMOOR-9 116 tools, but each of the two seeds abandoned a settlement. 140 is where every town stands on all five seeds.
- **Two further faults found while tracing, fixed and measured, not shipped.** (a) The barter valued an exchange at unit price (`valA/valB` against a .55–1.82 window) and converted shortages through the same prices: a town holding 135 charcoal could not buy the 7 tools it lacked, the loads came out at a fraction of the shortfall, and charcoal- or timber-for-tools could never clear however fair the swap. Corrected (a shortage caps the load directly; loads are balanced by value), trade went 132 → 894 deals a century and GREENVALE-3 to 76.67 tools, but ASHEN-42 fell 271 → 134 and IRONMOOR-9 to 15.84 — more of the world moved than the fault cured, so it is recorded rather than committed. (b) A workshop took all timber above the household reserve before the kiln, so an iron town's smelter stood cold on every working day; feeding the kiln first lifted IRONMOOR-9 to 113.04 but left GREENVALE-3 at 19.50, which needs imported fuel rather than its own. Both are real defects and are written up for the next pass over the chain.
- `node build.js`; `node --check` on the built script clean; `node test/sim.js` passes all five seeds in batches (2 + 2, then 1); `node test/famine.js` passes (1 famine, 3 dead of hunger, 100 residents before and 94 after); `node test/panels.js` passes.
- Not verified: the page in a browser. Nothing in `src/ui.js` changed; the figures the panels read (tools, granaries, famines, trade) come from the simulation and were measured headlessly.

## Foundation 13.22 — the reserve has one name, and the shipping line is derived from it
- **The fault, stated as a class.** 13.20's collapse was two independent expressions, twelve lines apart, that happened to be the same number: `sendSurplusFood` shipped everything above `pop × 120` and the daily farming sweep called a town hungry below `pop × 120`. Neither expression knew about the other. Auditing the file for the same shape found five more: the barter's grain urgency compared a stock of 60 *units* a head against a curve the rest of the world states in days; voluntary migration computed `food / (pop × 0.19)` and called it "days" (10.5× a real day); treeless dispersal required `food / (pop × 0.19) > 30`, i.e. 2.9 real days; and the timber emergency's `storeSecure` tested `pop × 120` again. Every one of them is a second, unnamed notion of the grain reserve.
- **The change.** One table in `src/sim.js`, `GRAIN`, with every threshold in days of cover at two units a head a day, plus `grainCover(s,pop)` and `grainUnits(s,days,pop)`. `GRAIN.keep` (the shipping line) is **derived**: `GRAIN.keep = GRAIN.hungry + 10`; `GRAIN.sendReserve = GRAIN.hungry - 10`. Two load-time guards throw if `keep` is ever at or below `hungry`, or if `sendReserve` is not below it, so the collision fails loudly at page load rather than silently at year 60.
- **Where the table is read.** `sendSurplusFood` (candidate filter, need), `requestEmergencyFood` (gate, donor filter, fill target, donor reserve, shipment size), the farming sweep, the shipping line, `foodSurplusDays`, `foodPressureDays`, the industrial staffing gate, the timber emergency's `storeSecure`, the reserve log, `scarcity()` for grain, voluntary migration (source days, target days, floor, score) and treeless dispersal. Both UI readouts (`src/ui.js`) now call `grainCover` instead of dividing by two by hand.

| Threshold | Days | Replaced |
|---|---|---|
| `hungry` | 60 | `pop × 120` (sweep, `storeSecure`) |
| `keep` (derived) | 70 | `pop × 140` (shipping line) |
| `sendReserve` (derived) | 50 | `pop × 100` (donor floor) |
| `pressure` | 45 | `pop × 90` |
| `comfortable` | 90 | `pop × 180` |
| `working` | 22.5 | `pop × 45` |
| `share` | 3 | `pop × 6` (donor must hold something) |
| `priceZero` | 30 | `(60 - unitsPerHead) / 60` |
| `emergencyShipment` | 15 | `pop × 30` |
| `dispersal` | 3 | `pop × 0.19` arithmetic meaning 2.9 |
| `migrationFloor` | 3 | `Math.max(8, …)` in the same arithmetic |
| `scoreWeight` | 3.7 | `× .35` on the same arithmetic, re-expressed in days |

- **Behaviour is unchanged, and that is the measurement.** All five seeds pass against the recorded 13.21 table with no golden update: ETERNAL-001 879 pop / 234 tools / 4 smithies · ASHEN-42 1,392 / 162 / 2 · STORMHOLD-7 981 / 274 / 5 (3 famines, 0 dead) · GREENVALE-3 727 / 96 / 2 · IRONMOOR-9 957 / 151 / 3, with roads, paved, granaries, realms, wars and battles all identical. A structural refactor that leaves a chaotic simulation bit-identical is the strongest evidence available here that only vocabulary moved.
- **Two expressions genuinely changed meaning**, because matching the old numbers would have preserved a wrong unit: grain's urgency premium now decays over thirty days of cover instead of thirty days of stock (same curve, correct unit), and migration/dispersal test real days — 3, where the `pop × 0.19` arithmetic meant 2.9 and 2.9. Neither moved a seed.
- **What this does not fix.** The barter's unit-price valuation and the workshop-before-kiln timber order (both recorded after 13.21) are still in place. They are the next pass; this one removes the class of fault that produced the collapse.
- `node build.js` twice identical (`45d97da9…`); `node --check` on the built script clean; `node test/sim.js` passes all five seeds in batches (2 + 2, then 1, unchanged table); `node test/famine.js` passes (1 famine, 3 of hunger, 0 outright, 100 residents before and 94 after); `node test/panels.js` passes (all six views render, five tabs fill, chronicle 12 entries).
- Not verified: the page in a browser. Both cover readouts changed implementation (`s.food / max(1, pop*2)` → `grainCover(s, pop)`), which is arithmetically the same expression, and `test/panels.js` renders the settlement card and the record views with the simulation running; the visual result was not looked at.

## Foundation 13.23 — the barter charged the price twice (fixed, measured, held back)
- **The fault.** In the pair evaluation `deficitB` is already counted in units of `giveA` (b's shortfall of charcoal, say) and `deficitA` in units of `giveB` (a's shortfall of tools), but the loads were converted again: `qtyA = min(surplusA, capA, deficitB*valB/valA)` and `qtyB = min(surplusB, capB, deficitA*valA/valB, qtyA*valA/valB)`. Only the last term is the legitimate value balance. When tools were dear the second term shrank a seven-tool payment to a fraction, `qtyB` floored to zero and `if(qtyA<1||qtyB<1)continue;` discarded the deal — so charcoal could never clear for tools. The `.55–1.82` window did not catch it, because it compared two *unit prices*, not the values the two sides would exchange.
- **The correction** (twelve lines, `src/sim.js`, pair evaluation):
```js
const maxA=Math.min(surplusA,capA,deficitB),maxB=Math.min(surplusB,capB,deficitA);
if(maxA<1||maxB<1)continue;
let qtyA=Math.min(maxA,maxB*valB/valA);
const qtyB=Math.min(maxB,qtyA*valA/valB);
qtyA=Math.min(qtyA,qtyB*valB/valA);
if(qtyA<1||qtyB<1)continue;
const balance=(qtyA*valA)/Math.max(.01,qtyB*valB);
if(balance<.55||balance>1.82)continue;
```
- **Measured**, one century, five seeds, identical harness, deals / barter units / tools at year 100 (charcoal and tools are units moved in deals):
  - ETERNAL-001 · 653 / 3,611 / 234.31 → 621 / 2,536 / **167.44**; charcoal 782 → 286, tools 125 → 113, smithies 4 → 4, population 879 → 880.
  - ASHEN-42 · 249 / 1,435 / 162.40 → 487 / 2,818 / **166.31**; charcoal 263 → 989, tools traded 115 → 274, smithies **2 → 3**, population 1,392 → 1,413.
  - STORMHOLD-7 · 756 / 3,642 / 273.64 → 911 / 3,897 / **261.38**; charcoal 802 → 1,458, tools traded 194 → 328, famines **3 burying 0 → 5 burying 27**, population 981 → 977.
  - GREENVALE-3 · 190 / 1,679 / 96.23 → 418 / 2,750 / **42.17**; charcoal 230 → 1,025, tools traded 90 → 332, smithies **2 → 1**, population 727 → 598.
  - IRONMOOR-9 · 989 / 6,677 / 150.61 → 723 / 4,380 / **37.30**; charcoal 945 → 694, tools traded 225 → 52, smithies **3 → 2**, population 957 → 1,016.
- **The fault's own example is cured.** ASHEN-42's Iridor: 32 residents, 160 charcoal, 0 tools, no smithy → 104 residents, 520 charcoal, 62.4 tools and a smithy. Braknak and Flintdelve, both holding 40+ charcoal and no smithy, also come away with tool stock.
- **Verdict: more of the world moves than the fault it cures.** Deals 2,837 → 3,160 (+11%) and barter volume rises on four seeds, but world tools 917.19 → 674.60 (−26%). The loss concentrates exactly where 13.21 had just won: GREENVALE-3 −56% and a smithy, IRONMOOR-9 −75% and a smithy, and STORMHOLD-7's harmless famines become fatal. Mechanism, as far as the numbers show: a town that can afford tools buys them and wears them out, while the kiln/smelter side above the smith still cannot make more than it did, so honest pricing redistributes a fixed stock into more hands and the stock falls.
- **Held back, not committed to the page.** `src/sim.js` and `index.html` are reverted and rebuilt to `45d97da9…`, byte-identical to 13.22, so the five-seed table, `test/famine.js` and `test/panels.js` stay green. The correction is recorded here for the pass that fixes the chain above the smith (the barter and the kiln/smelter ordering recorded after 13.21 belong together).
- **Measurement honesty.** The engine is chaotic: one more or one fewer deal reshuffles every later random draw, so before/after compares two worlds rather than isolating one term. The direction of the headline numbers is what can be read from it, not a causal decomposition. Trade was measured with a throwaway probe that added two cumulative counters to a copy of the built page (`deals`, `units`), since the world keeps only the last month's totals.
- Not verified: nothing beyond the headless simulation. The page is byte-identical to the state measured in 13.22; it was not viewed in a browser.

## Foundation 13.24 — both recorded faults shipped together, and the measured bill
- **What changed.** (a) The barter pair evaluation no longer charges the price twice: `maxA=min(surplusA,capA,deficitB)`, `maxB=min(surplusB,capB,deficitA)`, then the loads are sized by value (`qtyA`, `qtyB`), re-balanced, and the `.55–1.82` window is tested on the value actually exchanged instead of on the ratio of two unit prices. (b) The kiln is fed before the workshop in the daily production block; both still leave `timberReserve=max(25,pop*.5)` untouched and the reserve is not shared or duplicated.
- **Why they ship together.** 13.23 held the barter correction back on the argument that honest pricing redistributed a fixed tool stock without adding to it, and that the chain above the smith needed fixing first. The two were therefore applied together and re-measured on all five seeds.
- **Measured**, one century, identical harness; deals and barter units from a probe that adds two cumulative counters to a copy of the built page, tools/population/smithies/famines from the shipped page itself:

| Seed | Deals | Units | Tools | Smithies | Famines / dead | Population |
|---|---|---|---|---|---|---|
| ETERNAL-001 | 653 → 316 | 3,611 → 1,815 | 234.31 → 221.24 | 4 → 3 | 0/0 → 1/8 | 879 → 910 |
| ASHEN-42 | 249 → 385 | 1,435 → 1,967 | 162.40 → 129.99 | 2 → 3 | 0/0 → 0/0 | 1,392 → 1,433 |
| STORMHOLD-7 | 756 → 876 | 3,642 → 3,891 | 273.64 → 192.52 | 5 → 5 | 3/0 → 3/25 | 981 → 966 |
| GREENVALE-3 | 190 → 386 | 1,679 → 2,581 | 96.23 → 27.40 | 2 → 1 | 0/0 → 0/0 | 727 → 641 |
| IRONMOOR-9 | 989 → 563 | 6,677 → 4,020 | 150.61 → 61.72 | 3 → 3 | 0/0 → 0/0 | 957 → 947 |
| **World** | **2,837 → 2,526** | **17,044 → 14,274** | **917.19 → 632.86** | **16 → 15** | **3/0 → 4/33** | **4,936 → 4,897** |

- **The premise that justified pairing them does not hold.** The kiln ordering was expected to give the honest barter more tools to distribute. It does not: world tools fall 31% where the barter alone cost 26%, so the ordering took a further fifth of the stock. Charcoal never became the constraint the ordering was meant to lift; hafts did. The kiln draws `(craftspeople + 0.65×loggers) × 0.045` lengths a day against the workshop's `craftspeople × 0.035`, so feeding it first takes *more* of the timber above the reserve, and the smithy — which runs third in the day under either order — is the loser. GREENVALE-3 at 42 tools under the barter alone falls to 27 with the ordering; IRONMOOR-9 at 37 under the barter alone and 113 under the ordering alone lands at 62 with both. The two fixes compete for the same timber rather than reinforcing each other.
- **What did improve.** Deals rise on three seeds (ASHEN-42 +55%, STORMHOLD-7 +16%, GREENVALE-3 +103%) and ASHEN-42 gains a back third smithy. The barter's own example stays cured: ASHEN-42's Iridor ends with iron and a smithy. ETERNAL-001, which had no famine at all in 13.22, now declares one that buries 8, and STORMHOLD-7's three harmless famines become three that bury 25.
- **Lead for the next pass, measured on two seeds and not shipped.** The kiln's charcoal appetite is uncapped — it burns timber to make fuel with no reference to what the settlement can burn or sell, which is the same shape as the grain shipping line. Capping it at a month of its own furnace and hearth demand (`smelter + smithy bloomery + household fuel`) raised IRONMOOR-9 from 61.72 to 99.57 tools and 563 → 1,149 deals, moved GREENVALE-3 from 27.40 to 20.11 tools and 386 → 915 deals, and barter units to 4,960 and 7,442. It helps the iron seed and not the farming one, so it needs the five-seed pass before it can be judged; the code was removed and is not on the page.
- **Verification.** `node build.js` twice identical at `0ab2d49407a476ea4a4127e4dae0c3e5`; built script passes `node --check`; `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN` table (2 + 3 seed batches); `node test/famine.js` passes (1 famine declared, 3 dead of hunger, 0 of outright starvation, 100 residents before and 94 after); `node test/panels.js` passes (six views, five settlement tabs, chronicle 10 entries).
- **Measurement honesty.** Same caveat as 13.23: the engine is chaotic, so one extra deal reshuffles every later draw and before/after compares two worlds, not one term. The direction and size of the tool loss is consistent across all five seeds and across both passes, which is what the verdict rests on. The probe counters (`w.barterDeals`, `w.barterUnits`) were inserted into a copy of the built page and deleted; the shipped `index.html` contains no instrumentation.
- Not verified: the page in a browser. No interface code changed, and the rendered page was not looked at.

## Foundation 13.25 — ordering withdrawn, kiln capped, and the two questions answered separately

- **What changed.** (a) The 13.24 timber order is reverted: the workshop takes the timber above `timberReserve` first and the kiln second, as before 13.24. (b) The barter correction from 13.23 stays. (c) The kiln's output is capped at a month of the charcoal the settlement can burn:
```js
const kilnWorkers=Math.max(0,s.craftspeople)+Math.max(0,s.loggers)*.65;
const charcoalBurn=(facilityCount(s,'smelter')>0?craft*.009*.8:0)+(facilityCount(s,'blacksmith')>0?(.003+craft*.005)*.5:0)+pop*.006;
const charcoalRoom=Math.max(0,charcoalBurn*30-(s.charcoal||0));
const charcoalInput=facilityCount(s,'charcoal')>0?Math.min(Math.max(0,s.wood-timberReserve),kilnWorkers*.045,charcoalRoom/.8):0;
```
- **Measured** on all five seeds, one century, identical harness. Deals and barter units from a probe that adds `w.barterDeals` / `w.barterUnits` at the deal site; charcoal and tools moved from the cumulative `tradeOutBy` totals the page already keeps. Stripping the two injected counters from the probed page reproduces the shipped `index.html` exactly (`c40327de6cc5f13971fe9e229ee41a28`), so the arithmetic measured is the arithmetic shipped. One code comment was reworded after the run; a comment does not reach the simulation.

| Seed | Deals (A → B) | Units (A → B) | Tools (A → B) | Smithies | Famines / dead | Population |
|---|---|---|---|---|---|---|
| ETERNAL-001 | 621 → 707 | 2,536 → 3,116 | 167.44 → 205.42 | 4 → 4 | 0/0 → 0/0 | 880 → 942 |
| ASHEN-42 | 487 → 1,216 | 2,818 → 6,383 | 166.31 → 144.50 | 3 → 2 | 0/0 → 0/0 | 1,413 → 1,417 |
| STORMHOLD-7 | 911 → 994 | 3,897 → 4,912 | 261.38 → 244.47 | 5 → 4 | 5/27 → 4/21 | 977 → 972 |
| GREENVALE-3 | 418 → 790 | 2,750 → 4,202 | 42.17 → 13.38 | 1 → 1 | 0/0 → 0/0 | 598 → 614 |
| IRONMOOR-9 | 723 → 1,031 | 4,380 → 6,520 | 37.30 → 152.54 | 2 → 3 | 0/0 → 0/0 | 1,016 → 940 |
| **World** | **3,160 → 4,738** | **16,381 → 25,133** | **674.60 → 760.32** | **15 → 14** | **5/27 → 4/21** | **4,884 → 4,885** |

A is barter only with the 13.22 timber order; B is A plus the cap. The 13.22 baseline for the same columns: 2,837 deals, 17,044 units, 917.19 tools, 16 smithies, 3 famines / 0 dead, 4,936 people.
- **Dropping the ordering returns 42 tools and six lives.** 13.24's table showed 632.86 tools and 33 famine deaths with the ordering in, and attributed most of that to the ordering. With the ordering removed the world lands at 674.60 tools and 27 deaths, so the ordering cost 41.74 tools (about 5% of the 917.19 it started from) and a net six deaths — the eight in ETERNAL-001's famine, less two more in STORMHOLD-7 (25 → 27). The rest of 13.24's loss is the barter: barter alone gives 674.60 tools and 27 deaths, with STORMHOLD-7 at five famines where 13.22 had three that buried nobody. 13.24's sentence "the ordering took a further fifth of the stock" was wrong and this measurement replaces it.
- **The cap returns 85.72 tools, 35% of the 242.59 the barter cost.** 674.60 → 760.32, with famines 5/27 → 4/21 and world population essentially unchanged (4,884 → 4,885). It repairs the seed it was written for: IRONMOOR-9 37.30 → 152.54 tools, above its 13.22 value and with its third smithy rebuilt; ETERNAL-001 +38 tools and +62 people. It hurts three: ASHEN-42 −22 tools and a smithy, STORMHOLD-7 −17 and a smithy, GREENVALE-3 42.17 → 13.38.
- **Why the cap is uneven: it defines "use" as local burn and ignores sale.** World charcoal stock falls 1,493 → 54, and the timber moves into planks and hafts — world tool production over the century is nearly flat (10,031 → 9,882) but redistributed: IRONMOOR-9 +433 made, ETERNAL-001 +82, ASHEN-42 −386, GREENVALE-3 −234, STORMHOLD-7 −43. GREENVALE-3 is the counter-example that matters: under the barter alone it had no charcoal stock at year 100 because it sold all of it (1,025 units of gross charcoal outflow) and it bought 332 tools with the proceeds. Capping the kiln at what its hearths and furnaces burn removes precisely that export, and its tool purchases fall to 22 with stock at 13.38. Its charcoal outflow stays near 1,054 only because it re-exports what it imports.
- **Verdict.** The cap is a real cure for the iron town and a real cost to the charcoal-selling town, and it is not the general tool restoration the earlier two-seed lead suggested (that lead had IRONMOOR-9 at 99.57 and GREENVALE-3 at 20.11; the five-seed result is 152.54 and 13.38, so the direction held and the size did not). Nothing about it is hidden here: the net is +86 tools and six fewer famine deaths against the barter-only world, with one fewer smithy than the barter alone had.
- **Lead, not tried.** Cap at local burn *plus what the settlement's traders can actually clear* — or cap the pile rather than the output — so a town that lives by selling fuel keeps producing for sale. GREENVALE-3's collapse is the measurement that says the local-burn definition is too narrow.
- **Verification.** `node build.js` twice identical at `c40327de6cc5f13971fe9e229ee41a28`; built script passes `node --check`; `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN` table; `node test/famine.js` passes (1 famine declared, 3 dead of hunger, 0 of outright starvation, 100 residents before and 94 after); `node test/panels.js` passes (six views, five settlement tabs, chronicle 11 entries). The probe files lived in `/tmp/probe` and are not in the repository; the shipped `index.html` contains no instrumentation.
- **Measurement honesty.** The engine is chaotic: one extra deal reshuffles every later draw, so A → B compares two worlds rather than isolating the cap's term. The probe counters are cumulative over the century and count only the barter loop, not the grain shipments.
- Not verified: the page in a browser. No interface code changed and the rendered page was not looked at.

## Foundation 13.26 — the kiln cap counts what traders can clear as well as what is burned

- **What changed** (one term, `src/sim.js`, daily production block): the 13.25 store target was a month of local burn only; it is now a month of local burn plus the charcoal a settlement can actually clear:
```js
const charcoalBurn=(facilityCount(s,'smelter')>0?craft*.009*.8:0)+(facilityCount(s,'blacksmith')>0?(.003+craft*.005)*.5:0)+pop*.006;
const charcoalPartners=w.settlements.filter(o=>o!==s&&!o.abandoned&&o.people.some(p=>p.alive)&&Math.hypot(o.x-s.x,o.y-s.y)<=34);
const charcoalWanted=charcoalPartners.reduce((a,o)=>a+Math.max(0,o.population*.4-(Number(o.charcoal)||0)),0);
const charcoalHaulage=Math.max(0,s.traders)*10*charcoalPartners.length*2;
const charcoalRoom=Math.max(0,charcoalBurn*30+Math.min(charcoalWanted,charcoalHaulage)-(s.charcoal||0));
const charcoalInput=facilityCount(s,'charcoal')>0?Math.min(Math.max(0,s.wood-timberReserve),kilnWorkers*.045,charcoalRoom/.8):0;
```
  The demand term is the neighbours' unmet charcoal need at the barter table's own rate (`pop × 0.4` minus stock), restricted to the 34-map-tile caravan reach the barter uses. The haulage term is the per-deal carry the barter already grants (`traders × 10`) across those partners for two passes, since the barter reviews every 15 days. `Math.min` of the two means a neighbour's want that no trader can carry does not raise the pile, and a trader who could carry what nobody wants does not either.
- **Measured**, one century, all five seeds, same harness. Deals and barter units from the probe counters; charcoal made and the days the room term was the binding minimum from two more counters added to the same copy (`w.charcoalMade`, `w.kilnCapDays`):

| Seed | Deals (B → C) | Units (B → C) | Tools (B → C) | Smithies | Famines / dead | Population |
|---|---|---|---|---|---|---|
| ETERNAL-001 | 707 → 659 | 3,116 → 2,801 | 205.42 → 163.28 | 4 → 4 | 0/0 → 0/0 | 942 → 887 |
| ASHEN-42 | 1,216 → 394 | 6,383 → 2,276 | 144.50 → 100.28 | 2 → 2 | 0/0 → 0/0 | 1,417 → 1,461 |
| STORMHOLD-7 | 994 → 899 | 4,912 → 4,391 | 244.47 → 269.16 | 4 → 5 | 4/21 → 6/24 | 972 → 936 |
| GREENVALE-3 | 790 → 594 | 4,202 → 3,420 | 13.38 → 60.47 | 1 → 2 | 0/0 → 0/0 | 614 → 642 |
| IRONMOOR-9 | 1,031 → 1,021 | 6,520 → 6,170 | 152.54 → 164.38 | 3 → 3 | 0/0 → 0/0 | 940 → 940 |
| **World** | **4,738 → 4,467** | **25,133 → 19,058** | **760.32 → 757.56** | **14 → 16** | **4/21 → 6/24** | **4,885 → 4,866** |

B is the 13.25 local-burn cap; C is this pass. 13.22 baseline: 2,837 deals, 17,044 units, 917.19 tools, 16 smithies, 3/0 famines, 4,936 people.
- **GREENVALE-3 is repaired as far as the cap can repair it.** Tools 13.38 → 60.47, a second smithy standing again, population 614 → 642. Its cumulative charcoal outflow rises 1,054 → 1,147 units and the tools it buys through the barter rise 22 → 184. It is still short of its 13.22 96.23, and above the 42.17 it had under the barter alone.
- **The world total does not move.** 760.32 → 757.56, a net −2.8 across five centuries, built from ETERNAL-001 −42.14 and ASHEN-42 −44.22 against GREENVALE-3 +47.09, STORMHOLD-7 +24.69 and IRONMOOR-9 +11.84. Smithies return to the 13.22 count of 16. Deals fall 4,738 → 4,467 (−5.7%) and barter units 25,133 → 19,058 (−24%), with ASHEN-42 the largest single fall (1,216 → 394).
- **Famines get slightly worse.** 4/21 → 6/24, all of it STORMHOLD-7 (4/21 → 6/24). Population 4,885 → 4,866.
- **Mechanism.** The export term raises the store target wherever a neighbour lacks charcoal, so it loosens the cap for every town with thirsty partners, not just for the exporter. `w.kilnCapDays` shows the room term is still the binding minimum on 19,054 / 20,692 / 47,636 / 24,292 / 24,304 settlement-days per seed, but on a higher allowance; charcoal made across the five seeds is 206,951 units. The extra fuel comes out of the timber above the reserve, so the workshops and smithies in ETERNAL-001 and ASHEN-42 lose hafts. This is the same shared-timber competition recorded in 13.24, seen one level out: the cap has stopped over-producing for nobody, and now bids for a market that exists but competes with the bench.
- **Verdict, stated plainly.** The requested change works for the seed that motivated it and is neutral for the world: it moves tools from the two richest seeds to the three poorer ones and adds two smithies, at the cost of 271 deals, 6,075 barter units, two famines and 19 people. It is not a way to get more tools; it is a fairer way to hold the same stock.
- **Verification.** `node build.js` twice identical at `74b0649de782d2efe21ccfec409e85f3`; built script passes `node --check`; `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN`; `node test/famine.js` passes (1 famine declared, 3 dead of hunger, 0 of outright starvation, 100 before / 94 after); `node test/panels.js` passes (six views, five settlement tabs, chronicle). The three probe counters added to a copy of the built page are absent from the shipped `index.html`, which is byte-identical to the probed copy once they are removed.
- **Measurement honesty.** Same caveat as 13.25: the engine is chaotic, so B → C compares two worlds, not one term. The neighbours' want term is computed from live settlement stocks each day, so the allowance shrinks as partners buy, which is the intended "actually clear" behaviour but means the cap is not a fixed constant.
- Not verified: the page in a browser. No interface code changed and the rendered page was not looked at.

## Foundation 13.27 — demand-driven production, throttled by the hands at the bench

- **What changed** (`src/sim.js`, the production block of `simulateDay`). The six flat per-craft rates are gone; a settlement now keeps an order book:
```js
const furnitureTarget=facilityCount(s,'furniture')>0?householdFurnitureNeed(s,houseCount0):0;
const toolPoolGap=Math.max(0,Math.min(toolNeed-(s.tools||0),Math.max(6,pop*.6)-(s.tools||0)));
const toolsTarget=facilityCount(s,'blacksmith')>0?toolWearRate+toolPoolGap/120:0;
const barsTarget=facilityCount(s,'blacksmith')>0?toolsTarget/3:0;
const orderLines=[
 {key:'planks',rate:.050,…}, {key:'furniture',rate:.040,…}, {key:'charcoal',rate:.0445,…},
 {key:'metalBars',rate:.040,…}, {key:'cutStone',rate:.045,…}, {key:'tools',rate:.030,…}];
```
  Demand for each line is its customers' use (furniture wear, tool wear plus the town's own stated tool need of 0.25 a resident, the joiner's boards, the forge's bars, the smelter's fuel, a small building order, and a neighbour's unmet need limited to what the town's traders can haul). Hands are assigned by water-filling — a line asking for less than an even share is served in full, the rest divide what remains — and each line then makes `min(hands × rate, inputs, target)`. The book is recorded per settlement as `s.workshopOrders`, and the monthly labour rotation hires a craftsperson while `vacancies ≥ 1`, to `max(2, floor(pop × 0.16))` instead of `0.12`.
- **The demand inputs had to be fixed first, or nothing below is measurable.** A house's furniture was written off at a flat 12 units a year — a full house every ten months — so no town could ever furnish itself and every town's household furniture sat near zero. It is now 25% a year of what is actually held, plus a slow fill (`FURNITURE_WEAR`, `householdFurnitureNeed`), read by both the workshop and the household market so the two cannot disagree.
- **Measured**, one century, five seeds, same harness:

| Seed | Tools | Smithies | Population | Famines / dead |
|---|---|---|---|---|
| ETERNAL-001 | 163.28 → 166.54 | 4 → 3 | 887 → 883 | 0/0 → 1/9 |
| ASHEN-42 | 100.28 → 252.24 | 2 → 2 | 1,461 → 1,169 | 0/0 → 0/0 |
| STORMHOLD-7 | 269.16 → 198.24 | 5 → 4 | 936 → 885 | 6/24 → 5/24 |
| GREENVALE-3 | 60.47 → 20.97 | 2 → 1 | 642 → 918 | 0/0 → 1/13 |
| IRONMOOR-9 | 164.38 → 153.99 | 3 → 2 | 940 → 1,052 | 0/0 → 0/0 |
| **World** | **757.56 → 791.97** | **16 → 12** | **4,866 → 4,907** | **6/24 → 7/46** |

  Economy counters from a second probe on the same build: craftspeople 770, open posts 1,015, planks 5,732, charcoal 4,058, metal bars 1,086, household furniture 6,214, banked timber 9,456, tools made 8,783 against 7,991 worn. The same counters on the tree before this pass: planks 26, charcoal 2,552, timber 23,996, tools 967.10, population 4,987, famines 5/30.
- **Mechanism.** Demand now sizes the bench and the bench sizes the job. A town's furniture stock, not a constant, decides how many joiners it wants; the joiners' board order decides how many sawyers; the forge's bar order decides how much the smelter runs and how much fuel the kiln burns. When the order book is larger than the crew the difference is kept as vacancies, and the rotation hires against it — 770 bench posts and 1,015 unfilled at year 100.
- **Verdict, stated plainly.** The request is met: production follows use, producers throttle it, and the unfilled order is employment. The world moved more than the workshop did. Tools +34 (all of it ASHEN-42 +152, against losses of 71, 39 and 10 elsewhere), population +41, intermediate stocks up by orders of magnitude and banked timber down by 14,540 because the workshops convert it. Famine deaths 24 → 46 on one more famine, and the new dead are in the two seeds that had none; smithies 16 → 12 with the construction gate untouched. ASHEN-42 loses 292 residents with no famine, which is fewer births.
- **Not fixed.** GREENVALE-3 ends with 21 tools and 918 people, its largest population of any build so far and its smallest tool stock; the cause (one smithy, no mine nearby, and no surplus anywhere to buy from) is the same ore-access fault recorded in 13.26, not something the order book can repair. The famine thread is untouched and is now the larger fault.
- **Verification.** `node build.js` twice identical at `bd9535ca8fe23100ac062fb9823bf5e1`; the built script compiles; `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN`; `node test/famine.js` passes (1 famine declared, 3 dead of hunger, 0 of outright starvation, 109 before / 95 after); `node test/panels.js` passes (six views, five settlement tabs, chronicle). A day-by-day probe confirmed no settlement's planks store went negative over 800 days after the furniture cap was corrected.
- **Measurement honesty.** The engine is chaotic, so this compares two worlds, not one term: the order book, the furniture wear rate, the higher artisan ceiling and the tool target all moved at once. Two of the ten parallel probe processes were killed before writing and were re-run alone; their numbers are from the re-run. Not verified: the page in a browser. No interface code changed and the rendered page was not looked at.

## Foundation 13.28 — the trader floor: the fault behind both 13.27 regressions

**Symptom.** 13.27 doubled world famine deaths (24 → 46) and took GREENVALE-3 from 60.47 tools to 20.97.

**Diagnosis.** Both are the loss of the barter network, and the cause is the labour rotation, not the order book.

- Barter (`w.day % 15 === 0`) builds `active` from settlements with `s.traders > 0`; `requestEmergencyFood` likewise only asks donors with `s.traders > 0`.
- In the 13.27 build, a probe of GREENVALE-3 at year 100 found **0 traders in all eight towns**. Barter volume for the seed: 31 tools, **0 charcoal**. A trade probe of the older 13.24 tree on the same seed found Bunhole 3 traders, Erilor 1, and 742 charcoal / 79 tools moved; 13.26's own record for the seed is 184 tools bought and 1,147 charcoal sold.
- The rotation's second chain is `miner → craftsperson (craftPosts) → logger → trader → stonework`. `craftPosts` was added by 13.27 in place of the old `craftspeople < floor(pop × 0.12)` test, and the trader branch sits after the logger branch. A town whose woodland cannot sustain another cutter (`sustainableLoggers`) never reaches it, and the food-pressure reassignment lists traders second, with no `keepTrader` guard, so a hungry month converts them.

**Repair.**

```js
const keepTrader=facilityCount(s,'market')>0&&(s.traders||0)<=1;
// ...food-pressure candidate excludes the last trader...
const roleNeeded=(s.timberCrisisDays||0)>0 && … ? 'logger' :
  facilityCount(s,'market')>0&&s.traders<Math.max(1,Math.floor(pop*.03)) ? 'trader' :
  … oreSite … ? 'miner' : craftPosts ? 'craftsperson' : null;
```

**Measured**, one century, five seeds, same harness:

| Seed | Tools | Smithies | Population | Famines / dead | Roads |
|---|---|---|---|---|---|
| ETERNAL-001 | 166.54 → 223.86 | 3 → 4 | 883 → 914 | 1/9 → 0/0 | 360 → 403 |
| ASHEN-42 | 252.24 → 323.15 | 2 → 3 | 1,169 → 1,300 | 0/0 → 0/0 | 554 → 470 |
| STORMHOLD-7 | 198.24 → 220.15 | 4 → 4 | 885 → 888 | 5/24 → 5/35 | 613 → 576 |
| GREENVALE-3 | 20.97 → 139.95 | 1 → 2 | 918 → 873 | 1/13 → 0/0 | 290 → 457 |
| IRONMOOR-9 | 153.99 → 170.10 | 2 → 2 | 1,052 → 919 | 0/0 → 0/0 | 354 → 413 |
| **World** | **791.97 → 1,077.21** | **12 → 15** | **4,907 → 4,894** | **7/46 → 5/35** | — |

- **Verdict.** Both 13.27 regressions are cured by one labour rule and the demand-driven order book is untouched. GREENVALE-3 gains 119 tools and a second smithy; the two famines 13.27 introduced are gone. Population is flat (4,907 → 4,894), so this is not a growth side-effect.
- **Still bad.** STORMHOLD-7's own famine toll rises 24 → 35. The trace shows all five of its famines begin in year 62, in five towns simultaneously (Hawstone 21 dead, Summerstone 11, Netherhollow 3, Zagmarr 0, Rosehole 0), with 60–151 days of grain cover going in. Weather is one regional draw (`w.seasonQuality = .60 + rand × .72`), so a single poor season empties the whole realm at once; towns keep a season, not a year. That is the famine thread's first target, not a workshop fault.
- **Test change.** `test/famine.js` now holds every settlement at zero grain for the forced-famine window (and takes the tested town's market away). With traders restored, a single town held at zero grain buys its way out and never reaches the famine path, so the old scenario tested the barter network rather than the famine. It passes: 2 dead of hunger, 4 of outright starvation, 102 before / 97 after.
- **Verification.** `node build.js` twice identical at `0f3dcb60cc6b27eda19beca71ca88cc7`; `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN`; `node test/famine.js` and `node test/panels.js` pass. Not verified: the page in a browser.

## Foundation 13.29 — measured and not shipped: gating births does not cure the famine

**Question.** Stop towns growing on grain they hold for a fortnight, on the theory that the five year-62 STORMHOLD-7 famines come from a region that outgrew its granaries before one poor season.

**What the rule was.** `s.food >= pop * 20` — twenty units a head, ten days of cover at `GRAIN.perHeadPerDay = 2`, not the twenty days the shorthand suggests.

**Configurations measured** (one century, all five seeds, repository harness; world totals):

| Configuration | Tools | Smithies | Population | Famines / dead |
|---|---|---|---|---|
| 13.28 shipped — births at 10 days, keep 70 | 1,077.21 | 15 | 4,894 | 5/35 |
| births at 45 days (`GRAIN.pressure`) | 983.90 | 15 | 4,475 | 6/51 |
| births at 60 days (`GRAIN.hungry`) | 889.99 | 15 | 3,937 | 8/41 |
| births at 70 days (the shipping line) | 699.45 | 13 | 3,091 | 7/16 |
| births at 90 days (`GRAIN.comfortable`) | 535.00 | 12 | 2,316 | 4/15 |
| new housing gated at 90 days, births unchanged | 1,077.21 | 15 | 4,894 | 5/35 |
| keep 105 days + births at 90 days | 504.72 | 12 | 2,516 | 8/29 |
| keep 105 days alone, births unchanged | 1,033.39 | 16 | 4,633 | 17/86 |

**Per seed, the two configurations that decide it.** Births at 45 days, against the 13.28 row:

| Seed | Tools | Smithies | Population | Famines / dead |
|---|---|---|---|---|
| ETERNAL-001 | 223.86 → 187.87 | 4 → 4 | 914 → 768 | 0/0 → 0/0 |
| ASHEN-42 | 323.15 → 276.50 | 3 → 3 | 1,300 → 1,171 | 0/0 → 0/0 |
| STORMHOLD-7 | 220.15 → 204.67 | 4 → 4 | 888 → 838 | 5/35 → 4/35 |
| GREENVALE-3 | 139.95 → 136.49 | 2 → 2 | 873 → 765 | 0/0 → **2/16** |
| IRONMOOR-9 | 170.10 → 178.37 | 2 → 2 | 919 → 933 | 0/0 → 0/0 |

Keep at 105 days with births unchanged:

| Seed | Tools | Smithies | Population | Famines / dead |
|---|---|---|---|---|
| ETERNAL-001 | 223.86 → 207.52 | 4 → 4 | 914 → 841 | 0/0 → 2/29 |
| ASHEN-42 | 323.15 → 265.00 | 3 → 3 | 1,300 → 1,138 | 0/0 → 0/0 |
| STORMHOLD-7 | 220.15 → 236.20 | 4 → 4 | 888 → 956 | 5/35 → 6/25 |
| GREENVALE-3 | 139.95 → 142.71 | 2 → 2 | 873 → 885 | 0/0 → **7/30** |
| IRONMOOR-9 | 170.10 → 181.96 | 2 → 3 | 919 → 813 | 0/0 → 2/2 |

**Mechanism.**

- A town's fields are set from its farmers (`s.fields` follows `s.farmers`), so a birth gate that removes hands removes grain with them. At 45 and 60 days the world loses 9% and 20% of its people and famine deaths rise 35 → 51 and 35 → 41. GREENVALE-3, famine-free in 13.28, gains 16 and then 24 dead.
- Deaths fall only where the gate halves the world: 16 dead at 70 days on 3,091 people, 15 at 90 days on 2,316. This is a capped symptom — fewer people, fewer deaths — and tools fall with the population (1,077 → 699 → 535).
- A 90-day snapshot gate is false for most of the year because grain cover peaks at harvest and falls to the next one: ASHEN-42 loses 613 residents with no famine at all.
- Gating new housing on a season's cover is inert. All five seeds returned identical to 13.28 in every column, so the condition never held up a build; it was removed rather than shipped as a no-op.
- The shipping line is load-bearing relief, not the fault. `GRAIN.keep` at 70 days sits below a granary's own capacity of 105 (`max(180, pop × 210)` units), which looks like the theft that empties five towns at once, but raising keep to 105 stops the automatic surplus transfer that feeds a failed town: famines 5 → 17, deaths 35 → 86, with population down only 5% (4,894 → 4,633).

**Verdict.** The hypothesis is wrong and nothing is shipped. The year-62 famine is a real regional failure — one `w.seasonQuality` draw, five towns at once — but population growth is not its lever; the world keeps a season because that is what lets it move grain to a neighbour whose harvest failed. Next targets, not tried: a town-level buffer that survives a bad season without starving neighbours (granaries raising the keep line with their own capacity), and relief that can draw a donor below the shipping line once a neighbour is already in shortage. The famine mortality rule is a symptom cap and is left alone.

**Verification.** `src/sim.js` is restored to the committed 13.28 tree and `index.html` rebuilt byte-identical to the committed build (`0f3dcb60cc6b27eda19beca71ca88cc7`), which is the build on which `node test/sim.js`, `node test/famine.js` and `node test/panels.js` passed. Seven full centuries on five seeds, one configuration per row; the engine is chaotic, so each row is a different world rather than one isolated term. Not verified: the page in a browser. No interface code changed.

## Foundation 13.30 — the granary buffer has nothing to buffer

**Tested** the lead 13.29 left, in two forms, one century on all five seeds each. Each granary raised a town's keep line by thirty days (to 130 with two). Form A also dropped every town's floor to the hunger line while any settlement within forty tiles was under it, so the region's buffer was shared. Form B left the shipping line at seventy days and buffered only good years.

| Configuration | Tools | Smithies | Population | Famines / dead |
|---|---|---|---|---|
| 13.28 shipped | 1,077.21 | 15 | 4,894 | 5/35 |
| A — buffer shared down to the hunger line | 1,076.59 | 15 | 4,822 | **13/50** |
| B — buffer with relief line untouched | 1,077.21 | 15 | 4,894 | 5/35 |

**Mechanism.**

- A made the famine worse: 13 famines and 50 dead against 5/35, ETERNAL-001 0 → 5 famines and 19 dead, STORMHOLD-7 5 → 8. Donors shipped down to sixty days instead of seventy and went short themselves.
- B changed nothing at all: every seed identical to 13.28 to the last decimal. `GRAIN.keep` is not a storage cap. `sendSurplusFood` is called daily with the surplus and finds no candidate unless a neighbour is under the hunger line, so in a good year the grain stays in the loft and towns already bank up to `foodCap` (225 days a head). The keep line only sets how much a town will give away, and the only settlements asking are the ones under the hunger line — exactly where the buffer is suspended. The buffer can only be spent where it would not have existed.

**Verdict.** The gate (fewer than 5 famines and fewer than 35 dead, without a smaller world) is not met in either form; nothing is shipped and the engine is restored to 13.28 (`0f3dcb60…`). Storage is not the missing piece: a town already holds 225 days and a granary adds 125 days a head. The open problem is moving grain to a town that failed after its neighbours failed too — timing and relief, not granaries.

**Verification.** `src/sim.js` and `index.html` are the committed 13.28 build, byte-identical at `0f3dcb60cc6b27eda19beca71ca88cc7`, which `node test/sim.js`, `node test/famine.js` and `node test/panels.js` passed. Two full centuries on five seeds. Not verified: the page in a browser. No interface code changed.

## Foundation 13.31 — a second kitchen with its own year

**What changed** (`src/sim.js`, the season draw and the daily production block). The wild-food, fishing and herd terms were vestigial — about 0.6% of a town's daily need between them — so a poor regional grain harvest left nothing else on the table. They are now one second kitchen, sized from the near terrain, the shore, fishing hands and the grazing within five tiles (pastoral towns 40% more), capped by `GRAIN.secondary = 0.25`:

```js
w.secondaryQuality=.60+randAt(w.seed,season,71,97)*.72;
s.currentSecondaryQuality=clamp(w.secondaryQuality*(.88+randAt(w.seed,s.x,s.y,season+140)*.24),.45,1.35);
const secondaryShare=Math.min(1,((gardenTiles+shoreTiles*2+grazingTiles)*.06+fisherHands*.04)*(s.specialisation==='pastoral'?1.4:1));
const secondaryFood=pop*GRAIN.perHeadPerDay*GRAIN.secondary*secondaryShare*(s.currentSecondaryQuality||1);
```

It is drawn from different coordinates of the same seed and different local offsets than `seasonQuality`, deliberately: a poor grain season must not take the gardens, the shore and the herds with it. It is eaten fresh and never stored, so it does not touch the granary, the market or `foodCap`; it takes a share of each day's need off the grain store instead.

**Measured**, one century, five seeds, same harness:

| Seed | Tools | Smithies | Population | Famines / dead |
|---|---|---|---|---|
| ETERNAL-001 | 223.86 → 208.41 | 4 → 4 | 914 → 845 | 0/0 → 0/0 |
| ASHEN-42 | 323.15 → 290.44 | 3 → 3 | 1,300 → 1,197 | 0/0 → 0/0 |
| STORMHOLD-7 | 220.15 → 217.19 | 4 → 4 | 888 → 1,060 | **5/35 → 0/0** |
| GREENVALE-3 | 139.95 → 120.36 | 2 → 2 | 873 → 812 | 0/0 → 0/0 |
| IRONMOOR-9 | 170.10 → 205.80 | 2 → 3 | 919 → 1,100 | 0/0 → 0/0 |
| **World** | **1,077.21 → 1,042.20** | **15 → 16** | **4,894 → 5,014** | **5/35 → 0/0** |

- **The gate is met.** Fewer famines (5 → 0) and fewer dead (35 → 0) with a larger world (4,894 → 5,014) and one more smithy. It costs 35 tools, 3.3%: ASHEN-42 −33 and GREENVALE-3 −20 against IRONMOOR-9 +36. Three seeds lose people (ETERNAL-001 −69, ASHEN-42 −103, GREENVALE-3 −61) and two gain heavily (STORMHOLD-7 +172, IRONMOOR-9 +181).
- **Mechanism.** The share is produced daily, so a failing store drains 22–25% more slowly and the weekly famine toll, which scales with the day's deficit, fires on a smaller shortage. The famine path is still exercised: `test/famine.js` holds the region at zero grain and still records 1 famine, 3 of hunger, 6 of outright starvation (105 before, 97 after).
- **Honest reading.** Zero famines in five centuries means the mechanic no longer fires in these seeds — a design smell as much as a success. `GRAIN.secondary` is the dial; a lower value should restore occasional famine, unmeasured. Wasted grain rose (2,118,984 / 3,016,694 / 3,949,777 / 6,329,790 / 1,361,023 against 621,456 / 1,943,756 / 2,106,299 / 3,091,927 / 982,648) because the second kitchen's surplus meets the same storage cap. This is food production, not a new commodity: no meat, fish or potato store exists to trade, spoil or price.
- **Verification.** `node build.js` twice identical at `68acad601120126f9ac8dcbf443c091f`; built script compiles; `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN`; `node test/famine.js` and `node test/panels.js` pass. Not verified: the page in a browser. No interface code changed.

## Foundation 13.32 — `GRAIN.secondary` tuned to 0.07 so bad years survive

**What changed.** One number: `GRAIN.secondary` from 0.25 to 0.07. The 13.31 value removed every famine from all five seeds; the dial was walked down a point at a time, one full century on five seeds each.

| `GRAIN.secondary` | Famines / dead | Population | Tools |
|---|---|---|---|
| 0 — grain only (13.28) | 5/35 | 4,894 | 1,077.21 |
| 0.04 | 3/17 | 4,762 | 1,047.29 |
| 0.06 | 2/10 | 4,826 | 1,088.44 |
| **0.07 — shipped** | **2/10** | **4,920** | **1,065.68** |
| 0.08 | 0/0 | 4,819 | 1,061.37 |
| 0.15 | 0/0 | 4,673 | 1,011.36 |
| 0.25 — 13.31 | 0/0 | 5,014 | 1,042.20 |

**Per seed, 13.31 → 13.32:**

| Seed | Tools | Smithies | Population | Famines / dead |
|---|---|---|---|---|
| ETERNAL-001 | 208.41 → 231.66 | 4 → 4 | 845 → 952 | 0/0 → 0/0 |
| ASHEN-42 | 290.44 → 281.31 | 3 → 3 | 1,197 → 1,159 | 0/0 → 0/0 |
| STORMHOLD-7 | 217.19 → 227.45 | 4 → 4 | 1,060 → 963 | **0/0 → 2/10** |
| GREENVALE-3 | 120.36 → 142.63 | 2 → 2 | 812 → 797 | 0/0 → 0/0 |
| IRONMOOR-9 | 205.80 → 182.63 | 3 → 2 | 1,100 → 1,049 | 0/0 → 0/0 |
| **World** | **1,042.20 → 1,065.68** | **16 → 15** | **5,014 → 4,920** | **0/0 → 2/10** |

- **The three conditions are met only at 0.07.** Two famines survive (STORMHOLD-7), ten dead against thirty-five, and 4,920 people against 13.28's 4,894. 0.08 clears the famines; 0.06 keeps them but ends at 4,826, 1.4% under; 0.04 at 4,762 with three famines.
- **The dial is steep and population is not monotone in it** (0.15 gives 4,673, 0.25 gives 5,014), because the century's trajectory decides more than the food share does. That is why the value is taken from the measured table rather than interpolated to a target.
- **Trade against the two references.** Against grain only: famines 5 → 2, deaths 35 → 10, population +26, tools −11.53, smithies 15. Against 13.31: population −94, famines 0 → 2, deaths 0 → 10, tools +23.48, smithies 16 → 15. The tuned world keeps nearly all of 13.31's tool gain and gets its bad years back.
- **Where it bites.** All ten deaths are STORMHOLD-7's. GREENVALE-3 ends with six living settlements instead of eight and 797 people, its smallest count in the recent builds — the one seed that lost settlements in this pass.
- **Honest reading.** The surviving famines are the point: the second kitchen is a buffer, not a shield. No setting measured produces more famines than grain alone, which is the right shape for an added food source. The 13.31 section's dial value is superseded; its measurement stands as the row this compares against.
- **Verification.** `node build.js` twice identical at `359f4bd514f9f3fe142f27ccda43d078`; built script compiles; `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN`; `node test/famine.js` passes (1 famine, 2 of hunger, 7 of outright starvation, 105 before and 97 after); `node test/panels.js` passes. Not verified: the page in a browser. No interface code changed.

## Foundation 13.33 — storable second harvest, local bad years, town-by-town weather

**What changed.** Three linked systems, then a tuning pass.

1. **Food is a commodity.** `s.produce` is a new store holding roots, meat, fish and herds. Harvested once a year with its own quality draw, eaten before grain, spoiled at `GRAIN.produceSpoil = .55` a year against grain's .90, capped at `GRAIN.produceDays = 60` days of need, with a barter line (`need p×30`, `reserve p×10`, base 1.2) so a region can move its second harvest to a failed town.
2. **Both harvests fail locally.** `s.harvestRust` (10% of town-years, ×0.30) and `s.secondaryBlight` (14%, ×0.30) are per-settlement draws; a famine's history entry records both harvest percentages.
3. **Weather varies town by town.** Grain quality is 65% regional, 35% local, so a bad year can fall on two towns and leave the next standing.

The hunger rules (births, farming sweep, labour rotation, migration, famine) read `foodCover` — grain plus second store. Shipping, emergency relief and grain price urgency stay on `grainCover`.

**Bug found by probe and fixed.** The first draft used `seasonDay === 60`, but `seasonDay` is `w.day % 90`, so every town harvested four second crops a year; the tuning measured on that draft was four times the intended crop. Fixed to `w.day % 365 === 60`; all numbers below are post-fix.

**Tuned**, each row a century on five seeds:

| Config (crop / store / rust rate @ yield) | Famines / dead | Population | Tools |
|---|---|---|---|
| 0.12 / 45d / 10% @0.30 | 2/85 | 4,827 | 1,118.85 |
| 0.14 / 45d / 8% @0.35 | 0/0 | 4,960 | 1,018.79 |
| 0.13 / 45d / 9% @0.32 | 0/0 | 4,847 | 1,050.73 |
| **0.12 / 60d / 10% @0.30 — shipped** | **4/24** | **4,619** | **993.23** |
| 0.14 / 60d / 10% @0.30 | 2/84 | 4,772 | 1,120.80 |
| 0.14 / 90d / 10% @0.30 | 1/98 | 4,834 | 1,091.00 |
| 0.13 / 60d / 9% @0.31 | 0/0 | 5,126 | 1,097.43 |

**Per seed, 13.32 → 13.33:**

| Seed | Tools | Smithies | Population | Famines / dead |
|---|---|---|---|---|
| ETERNAL-001 | 231.66 → 195.12 | 4 → 4 | 952 → 805 | 0/0 → 0/0 |
| ASHEN-42 | 281.31 → 270.91 | 3 → 3 | 1,159 → 1,092 | 0/0 → 2/7 |
| STORMHOLD-7 | 227.45 → 247.54 | 4 → 4 | 963 → 1,026 | 2/10 → 0/0 |
| GREENVALE-3 | 142.63 → 102.48 | 2 → 2 | 797 → 753 | 0/0 → 0/0 |
| IRONMOOR-9 | 182.63 → 177.18 | 2 → 2 | 1,049 → 943 | 0/0 → 2/17 |
| **World** | **1,065.68 → 993.23** | **15 → 15** | **4,920 → 4,619** | **2/10 → 4/24** |

- **Two aims met, one missed.** Famines survive (4, on two seeds) and deaths are well under 35 (24). Population is 4,619, **275 short of 4,894**; tools give up 72 against 13.32.
- **Knife edge.** 0.13 crop with 9% rust: no famine, 5,126 people. 0.12 with 10%: four famines, 4,619. One point either way flips the outcome, so the shipped row is measured, not interpolated.
- **The remaining fault is ASHEN-42's long famine:** 84–98 dead whenever rust reaches its large town, at 45, 60 and 90 days of store alike. Buffers do not shorten it; that is relief/evacuation timing, not the crop dial, and is the next target.
- **UI.** Settlement overview separates grain and second store; economy tab shows days of roots/meat/fish and both years' quality (blight and rust called out); world panel shows the second store separately and inside food stores.
- **Verification.** `node build.js` twice identical at `5c6677223b6b8de5b3f696eb61ebf44f`; built script compiles; `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN`; `node test/famine.js` passes (1 famine, 2 of hunger, 7 of outright starvation, 106 before and 97 after); `node test/panels.js` passes. Not verified: the page in a browser.

## Foundation 13.34 — famine declared by the harvest, then messenger, trade, emigration, endurance

**The rule.** Famine is decided once a year on the day the crop is in. `s.famineOutlook` = (grain + second store + what the fields and gardens can still grow this year) ÷ a year of need. Below 1 → famine. A hungry week alone declares nothing; a town with an empty granary and sound land is hungry, not in famine.

**What a declaration does**, in order:

1. `messengerRelief` — nearest settlement within `GRAIN.messengerRange` (40) with grain above `GRAIN.comfortable` and a trader. Ships real grain up to the year's shortfall, capped by the donor's reserve and the target's granary room. The famine town pays in tools, then planks; a town with nothing is still fed, and the history says which.
2. `famineEmigration` — if nothing was sold, working-age residents with `health >= GRAIN.emigrateHealth` (55) leave, strongest first, up to a third of the town, to the nearest town with food and housing room.
3. The rest stay: daily hunger drain, and the weekly toll takes the **lowest health first regardless of age** (previously children and elders only). Deaths during a declared famine are attributed to `famineDeaths` as well as `starvationDeaths`, so the town's record adds up.

New constants: `GRAIN.harvestCycle = 90`, `messengerRange = 40`, `emigrateHealth = 55`.

**Measured**, a century on five seeds, 13.33 → 13.34:

| Seed | Tools | Population | Famines / dead |
|---|---|---|---|
| ETERNAL-001 | 195.12 → 197.69 | 805 → 816 | 0/0 → 24/0 |
| ASHEN-42 | 270.91 → 329.68 | 1,092 → 1,290 | 2/7 → 55/0 |
| STORMHOLD-7 | 247.54 → 239.03 | 1,026 → 948 | 0/0 → 38/0 |
| GREENVALE-3 | 102.48 → 144.43 | 753 → 912 | 0/0 → 33/0 |
| IRONMOOR-9 | 177.18 → 261.24 | 943 → 1,081 | 2/17 → 32/0 |
| **World** | **993.23 → 1,172.07** | **4,619 → 5,047** | **4/24 → 182/0** |

- All three aims met: famines declared (182; one per town every ~22 years), 0 dead (< 35), world 5,047 (≥ 4,894). Tools +179, smithies 15 → 17.
- **0 famine deaths is a result, not an omission:** every declaration found grain within forty tiles and bought it. The death and emigration paths are covered by the forced test instead.
- **An earlier cut of this rule used a quarterly cover threshold.** It declared 196–342 famines per seed and produced permanent famine labels, because a 90-day threshold at every harvest fires when a town is merely lean. The annual outlook replaced it before recording; that cut is not in the shipped build.

**Tests changed.** `test/famine.js` no longer expects a famine from ten hungry days. It holds the region without stores, leaves one hand in five on the land (too few to grow a year's food), gives one neighbour grain but no traders, and advances past a harvest day. It asserts: a famine is declared, `famineStartedDay % 365 === 60`, deaths carry the famine cause, the town is not emptied, residents emigrate to the neighbour with grain, and the famine ends cleanly when relief arrives. Observed: 1 declaration, 37 days, 21 of hunger + 7 of starvation, 106 → 57, 21 emigrants.

**Verification.** Build reproducible at `4855197a63d2e689476ce27b62be0eb0`; `node test/sim.js` five seeds against re-recorded `GOLDEN`; `node test/famine.js` and `node test/panels.js` pass. Not verified in a browser.

## Foundation 13.35 — a workshop with no forge keeps a rack
**Finding (on the merged tree, 13.34).** `toolsTarget` and the order book's tools line were both gated on `facilityCount(s,'blacksmith')>0`, so a town with `craft` but no `blacksmith` had a target of zero, an inactive line, and no way to make a tool. Smithies cost `{stone:60, metalBars:2}` and stone is only produced by `min(miners*.025, stoneTiles*.1)`, so a site without a stone seam inside its neighbourhood can never earn the masonry. A throwaway diagnostic (advance one seed ten years at a time, print each town's industry, stone, ore, bars and tools) showed GREENVALE-3 at year 100 with **five of eight towns at zero tools**, including Aermar (pop 122, 2 craftspeople, 6 bars) and Urgruk (pop 98, 7 bars), while the world's 144 tools sat in the two forges.
**Change (two lines in the order book).** `const smithy=facilityCount(s,'blacksmith')>0;`, `toolsTarget = smithy ? toolWearRate+toolPoolGap/120 : (workshopActive ? toolWearRate : 0)`, and the tools line `active: smithy||workshopActive`. Without a forge a workshop's standing order is exactly the wear its own hands cause; with one it is wear plus the pool gap, and the smelter chain is still built backwards from the forge only.
**Rejected on the earlier line** (recorded there, re-checked here): a smithy at 25 stone fixed the same collapse (30 → 58, 21 → 129) but freed stone for roads and abolished STORMHOLD-7's famine declarations entirely; adding tools to the barter `defs` was inert because the towns that need hammers kept no traders.
**New five-seed table** (year 100): ETERNAL-001 415 roads, 14/15 paved, 4 smithies, 227.77 tools, pop 883, living 6, granaries 8, famines 27/0 · ASHEN-42 485, 27/28, 3, 324.92, 1201, 8, 10, 51/1 · STORMHOLD-7 625, 28/28, 4, 276.31, 1059, 8, 9, 44/0 · GREENVALE-3 526, 28/28, 2, 209.09, 891, 8, 8, 31/0 · IRONMOOR-9 448, 27/28, 4, 266.00, 1067, 8, 9, 49/0. Grain overflowed 704,425 / 1,589,603 / 1,587,818 / 2,611,466 / 1,151,502. Wars 2/1/0/0/2, battles 12/10/0/0/12, war deaths 31/11/0/0/22, contested 2/4/2/2/4.
**Checks.** `node test/sim.js` all five seeds pass, run in two batches because the merged build no longer fits five in one shell budget (`ETERNAL-001 ASHEN-42`, then `GREENVALE-3 IRONMOOR-9 STORMHOLD-7`); `node test/famine.js` passes (Fennelmeadow: declared once, 37 days, 21 dead, 103 → 63); `node test/panels.js` passes; `node build.js` idempotent at `c42b71b4`.

## Foundation 13.36 — the ground under a town, not the workshop on it
**Finding (probe at generation, all five seeds).** Site choice scores farmland, fresh water and woodland; stone was never a criterion, and stone is only quarried by a mine, which requires an ore seam. A throwaway probe (`test/lib/probe-sites.js`, since deleted) counted, per seed, the settlements with no stone and no ore tile within the five-tile neighbourhood the whole simulation uses: **no stone 3–5 of 8, no ore 4–6 of 8, neither 4–5 of 8**, and 2–5 towns started with less than the 8 stone a mine costs. 13.35's rack change held the symptom (a forge-less workshop kept its own wear) but the ground under four or five towns per seed could never yield a forge.
**Change (four places).** (1) At generation, a site with no stone in its neighbourhood gets one stone tile on its highest reachable ground (hills/mountain/peak/steppe preferred). (2) `defs.mine.requires` also accepts nearby stone, so a mine without a seam is a quarry. (3) The mine build gates in `autonomousInvestment` (`deposit` → `deposit||stone`) and the miner staffing rules (`oreSite` → `oreSite||quarrySite`, and the food-surplus rotation's `hasOre` → `hasOre||hasStone`) follow that. (4) Starting stone is floored at 12 loads so a hamlet can afford its first quarry.
**New five-seed table** (year 100, 13.35 → 13.36; tools, smithies, population, famines/deaths, roads): ETERNAL-001 227.77 → 266.73, 4 → 7, 883 → 934, 27/0 → 20/0, 415 → 448 · ASHEN-42 324.92 → 385.46, 3 → 8, 1201 → 1349, 51/1 → 48/0, 485 → 512 · STORMHOLD-7 276.31 → 276.56, 4 → 6, 1059 → 1076, 44/0 → 37/0, 625 → 606 · GREENVALE-3 209.09 → 231.04, 2 → 5, 891 → 784, 31/0 → 48/0, 526 → 536 · IRONMOOR-9 266.00 → 248.06, 4 → 7, 1067 → 802, 49/0 → 36/0, 448 → 448. World tools 1,304.09 → 1,407.85, smithies 17 → 33, population 5,101 → 4,945, famines 202/1 → 189/0. Grain overflow 7,644,814 → 7,956,298. ASHEN-42 records its first town taken (0 → 1) and wars 1 → 3.
**Test change, stated plainly.** The forced-famine scenario picks the largest settlement, which in the new world is Ysilthas with a second kitchen of its own; held at zero grain only, it declared a famine and buried nobody, because its gardens fed the town for the 37 days. The scenario now holds `s.produce` at zero as well — a total crop failure, which is what its own comment describes — and then passes: 1 declaration, 37 days, 3 of hunger, 0 of outright starvation, 100 → 72.
**Checks.** `node build.js` idempotent at `5e32b281`; built script compiles. `node test/sim.js ETERNAL-001 ASHEN-42` and `node test/sim.js STORMHOLD-7 GREENVALE-3` and `node test/sim.js IRONMOOR-9` all pass against the re-recorded `GOLDEN`. `node test/famine.js` passes as above; `node test/panels.js` passes. A new generation check, "Quarryable stone at every site", is computed from the placed tiles. Not verified: the page in a browser.

## Foundation 13.37 — a dated birth and death register for every settlement
**Finding.** The settlement panel could report `births` and the death counters, but no date or name was attached to either. Deaths left the person object in `s.people` with `alive=false` and the birth was a number, so "who was born here, and when" was unanswerable from the interface even though every resident is an individually simulated person.
**Change.** Two entries are written at the event: `markDead(s,p)` sets `alive=false`, stamps `p.deathDay` and unshifts `{day, name}` onto `s.deathRegister`; the birth block unshifts the same shape onto `s.birthRegister`. The seven death paths (wildlife, fever, battle, famine, starvation, old age, natural causes) all route through the helper. A derived register was rejected on two counts: a migrant carries their person object to the receiving town (so their birth would move with them) and a corpse's age stops advancing (so a derived birth year drifts with the calendar).
**Presentation.** `INSPECT_VIEWS` gains `register` (Overview, Economy, Land, Residents, Register, Chronicle), `renderRegister(s)` reads `registerEntries(s)`, both lists are newest-first and capped at 250 shown with a count of the earlier entries not listed, and `registerEntries` is exposed on `window.__ashesDebug` for the test.
**Measured** (ETERNAL-001, year 100): 1,168 births, 622 deaths, death counters 622 — 0 mismatched settlements. Registers occupy 81 KB of the 2.04 MB world (1.96 MB before). `test/sim.js ETERNAL-001` unchanged: roads 448, paved 21/21, smithies 7, tools 267, population 934, famines 20/0 — no RNG call was added.
**Test.** `test/panels.js` now expects six tabs and asserts: both lists newest-first, every entry named and dated within the run, `birthRegister.length === s.births` per town, and `deathRegister.length` equal to `naturalDeaths + starvationDeaths + warDeaths + plagueDeaths + wildlifeDeaths` for every settlement, abandoned ones included. Observed at day 3000: 16 births and 2 deaths in Fennelmeadow, 26 deaths region-wide, all reconciled.
**Checks.** `node build.js` idempotent at `db95f5e943899ebc810e57c8405a8683`; built script compiles. `node test/panels.js`, `node test/famine.js` and `node test/sim.js ETERNAL-001` pass. Not verified: the page in a browser.

## Foundation 13.38 — map and key rebuilt around member towns
**Finding.** The key disagreed with the drawing in both directions: `steppe`, `tundra` and `swamp` are generated (`sim.js:174–182`) and painted but unlisted, `peak` shared the `mountain` entry, roads had no entry at all despite 448 tiles by year 100, and "Realm claim" was one blue swatch for a layer drawn in `REALM_COLOURS`. Two real map faults: abandoned settlements were drawn identically to living ones, and the claim tint recomputed nearest-capital distance within 18 tiles (`ui.js:73–78`) instead of reading `realms[].members`, so the picture could contradict the allegiance in the data.
**Change.** `territoryOwners(w)` derives ownership from each living town's 5-tile neighbourhood (nearest town wins an overlap, water excluded), cached against a signature of crowns, colours, allegiance, position and abandonment. Drawn as crown colour at 45% alpha with a 2px crown-coloured border over a dark under-line where crowns meet and a 2px dark line against unclaimed land, capitals ringed and named. Four combinable layers (`MAP_LAYERS`: terrain, crowns, resources, pressure) with buttons; resources marks ore and stone only; pressure marks famine, shortage, fever and contested; abandoned towns always open with a cross. Zoom 1×–3× with drag (`mapView`), `mapPoint()` unwinding CSS scale, zoom and pan, and drag suppressing the follow-up click. Names tiered by kind and zoom. `renderMapLegend()` builds the key from world state and is memoised; paved road tiles come from `routes[].paved`.
**Measured** (ETERNAL-001, day 3000): 453 claimed tiles across 2 crowns, every claimed tile within 5 tiles of a town of that crown, no water claimed, every living town on its own crown's ground. `test/sim.js ETERNAL-001` unchanged, so nothing in this pass touches the simulation.
**Test.** `test/panels.js` gains the territory invariants above, the default layer states, a layer toggle that must not advance `w.day`, zoom clamping at 3× and reset, and key coverage for Steppe, Tundra, Swamp, Peak, Dirt road, Paved road, Abandoned, Crown capital and every crown name.
**Readability pass, after seeing it.** The page was served locally and rendered in the cloud browser at 1280×1000 on ETERNAL-001 at day 1501. Faults found and fixed: resource pips marked 394 tiles (ore 96, stone 102, fertile 196) and read as speckle — fertile dropped to its terrain colour, stone reduced to a 2px speck, ore left rimmed at 3px; roads were 2×2 specks at each tile centre — now bands joined to each neighbouring road tile; label text had no contrast and a capital's town name printed over its own crown's name — both now drawn with a 2.5px dark halo, and capitals keep only the crown name; the crown tint was too weak to read under terrain — raised from 20% to 45% with 2px borders over a dark under-line plus a 2px edge against unclaimed land. A canvas `getImageData` probe confirmed the tint rather than trusting the eye: forest (66,104,71) read (83,128,120) under the blue crown and (98,81,65) under the salmon one. Zoom and drag were exercised with real mouse input at 2× (pan 71,46; no accidental re-selection). Screenshots: `artifacts/map-1x.png`, `artifacts/map-2x.png`, `artifacts/map-crowns.png`.
**Checks.** `node build.js` idempotent after the readability pass; built script compiles. `node test/panels.js`, `node test/famine.js` and `node test/sim.js ETERNAL-001` pass.

## Foundation 13.39 — pressure marks verified by forcing a famine, and stale version strings
**Finding.** The pressure layer had never been rendered with anything to draw: ETERNAL-001 at day 1501 had no famine and no shortage. Forcing state in the browser exposed two faults and one bug. (1) Pressure was a 3px pip plus a thin ring; at 1× the pips were invisible. (2) An amber shortage ring at radius+5 sat 2px outside the gold selection ring, so a selected town showed one gold blob. (3) The contested ring read `.colour` from `s.contestedBy[0]`, which is a crown **id** (`sim.js:809`), so it never drew from simulated state at all — only from a realm object I had injected by hand.
**Change.** Pressure is now drawn as rings at +9/+12/+15 px outside the marker: famine solid 3px `#e2683f`, shortage dashed 2px `#e3b155`, fever dotted 2px `#b48ce0`, contested dashed 2px in the rival crown's colour; the gold selection ring stays inside at +3.5. `contestedRealm(s)` resolves an id or a realm object. The page title, header kicker and footer, which read Foundation 13.1 / 13.1 / 13.3, now read 13.39.
**Forcing method, stated plainly.** The famine, shortage, fever and contest were set directly on settlements in the page (`famineDays`, `foodShortageDays`, `epidemicDays`, `contestedBy`) after advancing to day 1501 — they were not the product of simulating into a famine. `w.famines` was incremented so the stat grid agreed once a render ran. Advancing a day ends a forced famine, because messenger relief ships grain at the first declaration.
**Test.** `test/panels.js` asserts that a town whose `contestedBy` holds a crown id resolves to that crown's colour through `contestedRealm`.
**Checks.** `node build.js` idempotent at `2ffbc13638d52c1d6531a85d231258ac`. `node test/panels.js` passes. Screenshots kept at `artifacts/pressure-1x.png`, `artifacts/pressure-2x.png` and `artifacts/pressure-shortage-2x.png`; the fever ring was only checked at 1×.

## Foundation 13.40 — pressure ring drawing simplified, and a key entry that named a colour it never drew
**Finding.** The pressure block repeated the same seven canvas calls for each of four states, with the dash reset written three times and omitted on the solid famine ring; the `famine`/`shortage` locals only restated what the `if`/`else if` guards encode. Separately, `renderMapLegend()` described the contested ring as `#d88773` while `draw()` strokes it in `rival.colour`, so the key named a colour the layer never paints.
**Change.** One local `ring(gap,colour,width,dash)` in `draw()` replaces the four inline blocks and always clears the dash; `shortage` is gone because the `else if` already excludes a famine town. Radii (+9/+12/+15), widths (3/2/2/2), colours and dash patterns are unchanged, so the 13.39 screenshots still describe the drawing. The key entry now reads "Contested, in the rival crown colour". `contestedRealm(s)` and its debug export are untouched.
**Checks.** `node build.js` idempotent at `22a988366a3b44b5c79c2e8a0eedea22`; `node test/panels.js`, `node test/famine.js` and `node test/sim.js ETERNAL-001` pass. No simulation code touched; the rings were not re-screenshotted because their geometry is unchanged.

## Measurement harness — five seeds, three checkpoints, and the two faults found while building it
**Purpose.** `test/sim.js` fails a pass; it does not measure one: 118 s a seed, one checkpoint, eleven numbers. `test/measure.js` + `test/lib/measure-seed.js` run the five recorded seeds and print a 16-column table at years 10, 50 and 100, sampling on the way so three checkpoints cost one 100-year run. Metrics: population, living and abandoned towns, tools, smithies, granaries, road tiles, paved/routes, famines/famine deaths, towns hungry/in shortage/fevered/contested, wars/battles, war deaths, realms, grain overflow (baseline only).
**Baseline.** `test/measure-baseline.json` holds all five seeds at all three checkpoints (21 fields each). A plain run prints every field that has moved, with the old value, the new one and the signed delta, and exits 0 — movement is a fact about the pass, not a failure; `test/sim.js` remains the thing that refuses to pass. `--record` accepts the current numbers, merged per seed so recording one seed cannot erase the others.
**Faults found by checking the harness itself.** (1) The `--record` path rebuilt each checkpoint's map from scratch, so recording `GREENVALE-3 IRONMOOR-9` after `ETERNAL-001` silently deleted `ETERNAL-001` — caught when the drift run reported "year 10 · ETERNAL-001: no baseline recorded" instead of a moved number; now merged per seed. (2) `POOL = 3`, copied from `test/sim.js`, oversubscribed this two-core box: the first five-seed attempt was killed at 295 s having printed nothing, while two at a time costs 106–126 s. The pool is now `min(3, cores)`.
**Checks.** Recorded twice: year 10 for all five seeds reproduces identically (31 s each run), and a deliberately mutated baseline field (`ETERNAL-001` year-10 population 473) was reported as `473 → 472 (-1)` and, after restoring the file, as no movement. Year-100 rows equal `GOLDEN` on every seed — ETERNAL-001 934 / 266.7 / 448 / 7 / 9 / 20 / 0, ASHEN-42 1,349 / 385.5 / 512 / 8 / 10 / 48 / 0, STORMHOLD-7 1,076 / 276.6 / 606 / 6 / 10 / 37 / 0, GREENVALE-3 784 / 231.0 / 536 / 5 / 8 / 48 / 0, IRONMOOR-9 802 / 248.1 / 448 / 7 / 9 / 36 / 0. Not run: one uninterrupted five-seed pass, which does not fit this shell's five-minute limit; it was recorded in three batches and each batch printed its full three-checkpoint table.

## Foundation 13.41 — pressure measured as settlement-days, not as three snapshots
**Finding.** The harness sampled famine, shortage, fever and contested on three days. All three said "no town is in shortage", which could mean the amber ring never draws or that it draws between samples; a state lasting a fortnight between checkpoints was invisible either way. ETERNAL-001's only real evidence for the pressure layer was one forced screenshot and a snapshot at year 100 reading three fevered towns.
**Change.** `test/lib/measure-seed.js` steps `simulateDay` day by day (newly exported on `window.__ashesDebug`, because `advance(n)` renders after its loop and 36,500 renders cost more than the century) and tallies, every day, each occupied settlement in famine, shortage, fever and contested — settlement-days, one settlement one day, abandoned ground excluded, famine counted before shortage as `draw()` rings them. `test/measure.js` prints a per-window table (0→10, 10→50, 50→100 by subtraction, so the first decade is not counted three times) with the occupied denominator and an all-seeds row; the five new fields are recorded in `test/measure-baseline.json`, which grew 6,543 → 8,430 bytes, 21 → 26 fields.
**Measured** (five seeds): famine 2.1% of occupied settlement-days in 0→10 and 10→50, 6.2% in 50→100; fever 3.5% → 6.6% → 10.8%; contested 33.2% → 33.3% → 33.3%; shortage **69 settlement-days in the whole century** (0.005%), all of them GREENVALE-3 between years 10 and 50. Famine spread across seeds is 7× at 50→100 (ETERNAL-001 1.3%, GREENVALE-3 8.6% of occupied settlement-days).
**Consequences worth stating.** The amber shortage ring is reachable but effectively never drawn, because the ten-day promotion rule and the harvest-judgement declaration turn shortage into famine first. The contested ring is a permanent property of a seed's geography, not an event: `markContested` runs yearly and the same towns stay in range. Both are facts about the design, not faults in the instrument.
**Checks.** `node build.js` idempotent at `5f6563ad4e75c239e0e637574189e168`; `node test/panels.js`, `node test/famine.js` and `node test/sim.js ETERNAL-001` pass, and every year-100 row equals `GOLDEN` on all five seeds, so stepping `simulateDay` instead of `advance` changed no number. All five seeds recorded in one 238 s run (one seed alone 65 s) and a repeat year-10 run of two seeds reports no movement, covering the new fields. Not verified: the page in a browser.

## Foundation 13.42 — shortage becomes a state the map can show, and the comments stop describing a rule that was removed
**Finding.** 13.41's census found 69 settlement-days of food shortage in five centuries, all on GREENVALE-3 between years 10 and 50. A day-at-a-time probe of that seed answered both suspects and cleared both: no settlement-day was ever both short and in famine, so the harvest declaration never hid the amber ring, and the ten-day promotion from shortage to famine no longer exists — famine is declared only at the annual harvest check (`w.day%365===60` with `famineOutlook<1`), and the block that remains pays a declared famine's mortality.
**What the probe did find.** `isFoodShort` is an empty-bowl test, and the bowl almost never empties: 45 settlement-days out of 116,800 in 10→50 with under one day of cover, while a grain shipment arrived on about 4% of days and 22% of days sat inside a harvest window. A town reaches the amber state for a day or two before a harvest; `foodShortageDays` then decays by one a day, which produced the 69 as 37 onsets plus tail.
**Change.** `s.rationDays` counts consecutive days a living settlement holds under `GRAIN.pressure` (45 days of grain plus the second kitchen) and resets to zero on recovery. `draw()` rings a town in amber from `rationDays`, the stat grid's "Settlements in shortage" counts the same field, and `test/lib/measure-seed.js` tallies it. `isFoodShort` keeps the health drain, the famine mortality and the outright starvation deaths, so nothing about hunger changed. The obsolete promotion comment is replaced with what the code does; the weekly hunger log now reads "has nothing left to eat", and a new line records going onto short rations once per run.
**Measured** (five seeds, settlement-days): shortage 0 / 69 / 0 in the windows 0→10, 10→50, 50→100 became 4,775 (3.3%) / 7,567 (1.3%) / 6,265 (0.9%) — 18,607 in total against 69, or 1.3% of 1,423,873 occupied settlement-days, beside famine at 4.2% and fever at 8.4%. Across the century per seed: ETERNAL-001 3,541, ASHEN-42 4,847, STORMHOLD-7 2,427, GREENVALE-3 4,059, IRONMOOR-9 3,733.
**Observation, not fixed.** On GREENVALE-3 every famine settlement-day (211, 2,087 and 12,495) was a day the town held more than thirty days of food, so the red ring marks a projected year rather than hunger. Left for its own pass.
**Checks.** `node build.js` idempotent at `98c65d3101b391b54c2fa9728377a502`; `node test/sim.js ETERNAL-001` still matches `GOLDEN` (448 · 21/21 · 7 · 267 · 934 · 20/0); `node test/panels.js` and `node test/famine.js` pass; all five seeds re-recorded, and a repeat year-10 run reports no movement. Not verified: the page in a browser.

## Foundation 13.43 — 13.42 reviewed, and the famine ring renamed as a harvest shortfall
**Review.** Three deletions and one tidy. `GRAIN.harvestCycle` (defined, never read), `famineDaysTotal` (incremented, never read) and `famineEndedDay` (written twice, read never; the history entry already carries the day) are gone. The rationing test now reads `foodCover` once, sets `rationDays` in one condition and logs from a plain `if(s.rationDays===1)`, instead of calling `foodCover` twice and nesting the log inside the branch. Measured state is unchanged.
**The ring, counted.** Famine settlement-days by food cover, two centuries: GREENVALE-3 14,793 — under 60 days 479, 60–90 11,991, 90–180 2,249, above 180 74; ETERNAL-001 3,079 — under 60 68, 60–90 2,577, 90–180 434. None under 45 days, none on short rations, none on a day the town ate short, on either seed. Declarations: 48 and 20, none below 60 days of cover.
**Decision.** Making famine mean hunger would remove the state rather than fix it: 0 of 17,872 declared settlement-days were hungry. The declaration measures the year (store plus expected crop against need to the next harvest), so it is a harvest shortfall and is renamed as one in every player-facing string — key, pill, stat grid, chronicle header, Economy tab, and the declared/ended/site-lost/messenger events. The death log now says "dies of hunger". Internal identifiers keep the historical word, with the comment at `declareFamine` saying what the state measures and why the interface no longer uses it.
**Rings swapped.** The weight sat on the wrong state: the solid 3px mark went to a harvest shortfall, which is a projected year often over towns with months of grain, while the nearer state — short rations, store under 45 days and no neighbour answering — carried the dashed 2px line. The solid 3px ring is now amber short rations and the dashed 2px ring the red shortfall; both still draw at +9, one at a time, rations first, and the key's two swatches were swapped to match. Drawing only: no state moved.
**Checks.** `node build.js` idempotent at `65c82a968408bfbfb940dc0b84e91a54` before the swap and `82219cf31d7c0df3c94a339ed7e6f52b` after; `node test/sim.js ETERNAL-001` still matches `GOLDEN` (448 · 21/21 · 7 · 267 · 934 · 20/0); `node test/panels.js` and `node test/famine.js` pass; year-10 measurement matches the 13.42 baseline exactly on all five seeds, so no baseline was re-recorded. Not verified: the page in a browser.

## Foundation 13.44 — calendar dates in the ledger, and the Economy tab broken into blocks
**Finding.** Two presentation faults, both visible on screen: the barter ledger stamped deals with a raw `Day 2535` while every other list reads the world's calendar, and the Economy tab printed three dense paragraphs plus a `<br>`-separated price list, so its facts could not be scanned.
**Change.** Ledger entries now use `fmtDay` — `Year 7, day 345` — as the Land tab's business list and the register already do. The Economy tab is rebuilt from labelled blocks: seven barter-index stat cards with the scarcity note, three food cards (grain cover, granary capacity and count, days of roots/meat/fish) plus one line carrying the garden and grain-year judgements and the shortfall line, six migration and trade cards with the counter-reset note, the race life stages as one line, and the price history as one row per movement (date and resource above, `Index 0.83 → 0.98 · Stock 3.3` beneath) in the same calendar. No fact was dropped and nothing new is derived.
**Narrow-column review, before pushing.** Opened in a 320–390 px column. The ledger stamps `Year 2, day 25` and wraps at the gaps between clauses; the Economy cards hold their labels down to 320 px. The price history first shipped as a four-column table and failed here: at 360 px the date column wrapped onto two lines and the index broke away from its arrow, so it was replaced with stacked rows, which hold from 320 px up. No horizontal overflow at 320, 340, 360 or 390 px — document scroll width equals the viewport at each and no table cell is clipped. Not checked: widths above 420 px.
**Checks.** `node build.js` idempotent at `77f46a8c3a100ec6d9aa5264aeb98f04`; `node test/panels.js` passes (it renders all six settlement tabs and fails if one is empty); `node test/sim.js ETERNAL-001` still matches `GOLDEN`; `node test/measure.js --upto=10` matches the baseline exactly. Presentation only, so `GOLDEN` and the baseline stand. The narrow-column look was checked in a browser at the four widths above; the Follow route button was not pressed.

## Foundation 13.45 — the Land tab as rows instead of two paragraphs
**Finding.** The Land tab was the last dot-separated pair in the settlement panel. A town eleven businesses deep made "Local businesses" an unreadable run — `Granary` three times, the middle unreachable — and the ground line read `Stone (1 nearby tiles)`. The only structure in it, founding businesses against later ones, was carried by the repeated phrase `(existing infrastructure)`.
**Change.** Resources are stat cards under "Tiles within five of the walls" (count above, resource name below), matching the Economy tab's indices and ending the plural fault. Businesses are split on the data's own distinction — no `constructedDay` means founded with the town — into "Stood at founding" (one row per business, no repeated parenthetical) and "Raised since" (name with `Built Year 4, day 255` beneath). Both halves have an empty state. Rows reuse `.logitem` and the existing `.stats`/`.stat`/`.sectionlabel` styles; no new CSS, no new data, no changed figure.
**Seen in the column.** ETERNAL-001, Fennelmeadow, day 3,000, at 360 px and 320 px: seven cards at 62 px in two columns, eleven rows (35 px founding, 53 px dated), all three labels single-line at 14 px, no element wider than its box, document scroll width equal to the viewport at both widths, tab 938 px and scrolling with the panel. Screenshots: `artifacts/land-360-a.png`, `artifacts/land-320-b.png`. Not checked: widths between 420 and 1250 px; the other tabs were not re-walked.
**Checks.** `node build.js` idempotent at `befe0f8c486429fcfe863c50df838d42`; `node --check` on the extracted script clean; `node test/panels.js` passes; `node test/sim.js ETERNAL-001` matches `GOLDEN`. No simulation code changed, so `GOLDEN` and the measurement baseline stand and were not re-recorded.

## Foundation 13.46 — Residents and the record views in a 250 px column
**Finding.** Four settlement tabs and six record views had never been opened in the narrow column, and three of them carried faults that measurement named. The Residents tab was a five-column table needing 363 px, so `Health` sat behind a sideways scrollbar in a 291 px panel and a two-line name stretched its row. A crown card in Realms & war was 306 px in a 234 px column, because a `nowrap` pill could not be squeezed beside the crown's name; the Settlements cards clipped `Craftspeople` by 22 px in their 2 × 101 px job grid and `Residents` by 5 px in their three-column population grid. The trade ledger broke a deal mid-quantity (`7 cut` / `stone ⇄ …`), its two filter selects were cut to `All resourc` and `All settlem`, and the record summaries could begin a line with a bare `·`. Separately, the Event log opened empty because its filter defaulted to `'all'`, a value no button offers.
**Change.** Residents is one row per resident (name, then race · occupation · age · health) using the existing `.logitem`; the page's last table and its four CSS rules went with it. `.settlementhead` wraps so the status pill drops to its own line, and `.jobgrid`/`.popgrid` now use `repeat(auto-fit,minmax(120px,1fr))` and `minmax(78px,1fr)` so columns are chosen by the width available. The trade row puts one side of the exchange per line with `⇄` opening the second. `.controls` sizes from 150 px, so the filter pair (and the map panel's seed and size) stack on a phone. The Overview's three cumulative food figures are three cards. Summaries join with a non-breaking separator. The event filter starts on Births.
**Seen in the column.** 320 px (251 px panel) and 360 px (291 px), ETERNAL-001 at day 3,000: no element on any of the six tabs or six record views is wider than its box at 320, and the document scroll width equals the viewport (305 vs 320). At 360 the single remaining overflow is a three-digit job label 2 px into a 7 px grid gap, cutting nothing; at 1250 nothing overflows. Residents rows 53 px, register rows 35 px, trade rows four lines plus the button, all eleven screenshots listed in the README. Not checked: 420–1250 px other than the 1250 spot check; Follow route not pressed.
**Checks.** `node build.js` idempotent at `9ab1260bb45f71fc0135ae738ba54fba`; `node --check` clean on the shipped script; `node test/panels.js` passes (six tabs, six views, none empty); `node test/sim.js ETERNAL-001` matches `GOLDEN` — 448 · 21/21 · 7 · 267 · 934 · 20/0 · 2 realms · 1 war · 10 battles · 18 war deaths. Presentation only, so `GOLDEN` and the measurement baseline stand.
