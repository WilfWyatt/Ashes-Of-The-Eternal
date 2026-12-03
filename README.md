# Ashes of the Eternal Crown — Foundation 13.6

Industrial-chain revision. This build removes a woodland-only bottleneck from charcoal investment, prioritises viable metalworking at ore settlements, and allows the mine/charcoal/smelter workforce to be staffed when food reserves are secure. Ore, charcoal, metal bars and construction materials remain real inventories; no metal is created for free.

The source includes per-settlement industrial stage-day counters for diagnostics. Syntax validation is not proof of a successful 200- or 500-year run; test a fresh world and inspect mine, charcoal, smelter and metal-bar production.


Foundation 13.7 prioritises charcoal as a staple industrial input. Kilns can be staffed by craft workers and some logger labour; smelters are only invested in once a mine and charcoal kiln exist.

## Foundation 13.8 — timber and materials
Woodland is now a renewable resource rather than a one-way draw. Cleared forest tiles keep their soil and seed bank and regrow toward their own carrying capacity; growth is logistic, so bare ground recovers fastest and a mature stand adds almost nothing. Woodcutters are capped at what the nearby woodland can yield indefinitely, and the surplus is moved back to farming, mining or workshop work, so a settlement settles at the level its forest sustains instead of cutting itself bare.

That ceiling produces the intended slow drama. A settlement that outgrows its woodland runs a timber shortage: homes are cold, births stop, and it bids harder for imported timber through the barter market. If no neighbour has wood to spare, working-age residents emigrate to better-supplied settlements. When the stand recovers the shortage clears and the settlement records that it has settled at what the woodland can regrow.

Two material faults were fixed alongside it. Workshops and kilns used to consume every day's timber on the day it was cut, so no settlement could ever bank the 100 wood a timber yard costs; they now leave a construction reserve. Stored ore now counts toward a smelter, so a settlement that has mined its seam into storage can still build one. Mine investment still requires a live deposit.

Because timber now reaches construction, the industrial chain actually assembles: smelters, smithies, metal bars and tools appear in a long run. Stoneworks likewise leave a reserve so stone can accumulate toward a smelter.

## Foundation 13.9 — seed validation and timber bookkeeping
The 13.8 timber model was re-measured on three further seeds (ETERNAL-002, ASHEN-42, STORMHOLD-7) at 10, 50 and 100 years. The ceiling holds: every seed keeps most of its woodland, the typical settlement's stand falls less in the second half-century than in the first, and every seed still gains population at every checkpoint. The floor is thin but rare — one settlement per seed ends at 8–15% of its local capacity, still working its wood at a sustainable level. Two ASHEN-42 settlements were generated on ground with no forest tiles at all, so they read 0% throughout: an absence of woodland, not a forest cut bare. The industrial chain is seed-dependent rather than universal: it appears only where a settlement with a live ore seam survives long enough to fund a smelter. ASHEN-42, which starts with two ore towns, built two smelters, a smithy and 5.4 tools; ETERNAL-002's single ore town collapsed to four residents with its ore still in store; STORMHOLD-7 has no ore-bearing settlement at all, so it never mines and never smelts.

Two bookkeeping faults were tidied alongside it. The unused `woodlandSustainablePop` field is gone. `settledIntoStagnation` now means "currently settled" rather than "ever recovered": it is cleared on the first day of a timber shortage and set again once supply is secure after a decline, while SUSTAINED is still announced once per settlement and later recoveries are recorded in that settlement's history only.

## Foundation 13.10 — woodcutters are staffed, not lost
The settlements that sat shivering inside their own forests were not short of trees. They had logging camps, most of their stand standing, and no woodcutter: the daily farming rule had walked the cutters into the fields one at a time, nothing ever put one back below eight residents, and timber emigration took non-farmers first — the loggers, miners and craftspeople who could have ended the shortage.

Three bookkeeping changes fix it. The farming sweep never takes a woodcutter while a settlement is short of timber, and never the last one. A timber emergency rule, outside the eight-resident gate, keeps cutters on the axe whenever a settlement is thirty days short with a logging camp and trees within reach, taking spare hands first, then a surplus farmer while reserves are secure, and the workshops last only when the granary is too. And timber emigration now sends spare trades and farmers before the axe.

The difference is not cosmetic: Hollowwellwick, Willowwickford and Ironwellmere all ended the century as four-resident camps in a permanent timber crisis. After the change they finish at 288, 143 and 181 residents, felling within their own woodland and out of crisis. ASHEN-42's two forest-less settlements remain at the cap because there is genuinely nothing there to cut.

## Foundation 13.11 — a settlement with no woodland disperses
A site with no forest tiles can never produce timber, however it spends its labour, so it is now treated as a place to leave rather than a place to hold. Such a settlement may send away every last resident — the four-person floor that kept doomed camps pinned no longer applies to it — and its destination test widens from "has spare wood and no shortage of its own" to "has woodland and more than thirty days of food", because a family leaving a treeless site is choosing somewhere to live, not a supplier. Settlers also no longer migrate into a woodland-less site, which until now kept refilling the very places that were emptying.

On ASHEN-42, Hollowfallhaven disperses by day 555 and Westenhold by day 1,620, both then recorded as abandoned rather than left as permanent four-resident camps at the timber cap. On the two seeds where every settlement has woodland, nothing changes at all.
