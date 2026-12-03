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
