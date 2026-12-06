# Ashes of the Eternal Crown — Foundation 13.46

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

Households leave together rather than one resident every two weeks. The first version of this walked a site's adults out ahead of its children, so a treeless town ended with a handful of unaccompanied children following them, and clearing it took years. Moving whole households fixes both: on ASHEN-42 the two treeless sites now empty by day 300 and day 615.

## Foundation 13.12 — names, peoples, and a world with weather in it
Town names now come from four grammatical shapes (qualifier+ending, root+ending, qualifier+noun, root's noun) across five cultural styles — Vale Folk speak plainly, Greenveil places are elvish, Stonehall dwarf, Redfen orc and Hearthling halfling — and the generator refuses a name already in use or one that repeats an existing root, so a world no longer reads as eight variations of "Ashwellwick". Personal names are per-race with distinct phonology, gender-aware given names, and composed fragments beyond the fixed pools: 388 starting people now share 191 given names rather than a dozen.

The map is built from fractal elevation with ridged mountain belts, temperature falling with latitude and altitude, moisture carried off the sea and drying inland behind the ranges, rivers that follow the steepest descent until they reach the sea or pool into a lake, and biomes chosen from height, warmth and wetness: forest, floodplain farmland, grass, steppe, tundra, swamp, hills, mountain and peak. Ore now runs in veins along the mountain belts instead of speckling the rock, stone follows the same high ground, soil collects on the floodplains, and fishing grounds exist at all — they never did, because the rule that placed them sat inside a land-only branch that excludes water.

A first pass at this was too harsh: tundra and steppe covered a third of every map, forest fell to 3–11%, and century populations halved. Warming the climate and wetting the lowlands brought forest to 15–27% and farmland to 6–7%, and the five seeds now run to 985–1,850 residents at year 100 with no abandonments and at most two settlements short of timber.

## Foundation 13.13 — roads, bandits, fevers and hard rock
Travel is now real geography. Every pair of settlements gets a route found by shortest-path search over the tiles themselves, where paved track costs 0.42 per tile, grass 1.0, forest 1.45, hills 1.9, mountain 3.2, a river 0.8 and open water 4–6 for boats; bandit country and dangerous wilds are charged a premium on top, so the chosen line is the quickest *and* the safest of the plausible ones. Trade and migration both use that cost instead of straight-line distance.

Towns pave the tracks they use most. Each corridor is planned over the bare ground — a line that wanders onto somebody else's road is not a road this pair has built — so every pair of towns has its own track to lay, and the network does not consider itself finished the moment one trunk happens to cover a neighbour's route. Each month a settlement puts 45% of its masonry surplus above a building reserve into the single corridor it is furthest along, laying track outward from its own gate at 2.2 stone a tile. Paving halves the cost of travel along it and cuts wildlife encounters by 60%. Water is never paved; the sea stretch of a route stays a boat crossing. Over a century the network grows from a few trunk roads to 8–13% of the map, and it is still growing at year 100 in four of the five test seeds.

The world is no longer safe. Bandits grow where caravans pass: each successful deal raises the risk along the route a little, guards clear it near their walls, and a raid takes the goods of that caravan and makes the track worse for everyone after it. Dangerous wildlife kills residents working the land outside the walls. Fevers break out from crowding, cold and hunger, and travel with the caravans — a sick neighbour on an open route raises the odds here. None of it is scripted: the same seed always plays out the same way.

Settlements now have a character: forestry, farming, pastoral, fishing or mining, read off the tiles within five of the walls, which decides whether they live off herds, nets, fields, woods or seams. Ore seams carry a grade and a finite reserve: the richest rock is worked first, yield per miner falls as the seam empties, blunt tools waste effort, and a settlement whose seams fall below a fifth of their original richness records that it must now import ore. Tools wear out in daily use and only blacksmiths replace them, so a town without iron slowly works blunt. A bar of iron makes three heads, a bloomery can work raw ore at half that yield, and a worn head goes back into the forge for a third of a bar of scrap. A smith town keeps a working set of one tool per ten residents and sells the surplus; most worlds support two to four smithies once iron can travel by caravan instead of every smithy needing its own smelter.

Tuning this was the hard part. The first pass killed the world: fevers broke out roughly ten times too often and wildlife killed a resident every few years, so populations halved by year ten and were extinct by year one hundred. After those rates were cut, the five seeds run to 794–1,519 residents at year 100 with roads, raids and fevers all present.

## Foundation 13.14 — a source tree and a harness you can run
`index.html` is still what you open, but it is no longer what you edit. The script now lives in four files: `src/core.js` holds the world handle and the terrain palette, `src/sim.js` the generation, economy, society, routes and daily tick, `src/ui.js` the canvas drawing and every panel, and `src/main.js` the debug handle and boot. `node build.js` inlines them back into the single classic script inside `index.html`, because a browser refuses ES modules over `file://` and a plain split would have broken double-click. The build is idempotent, and the page carries a banner comment saying where it came from.

`node test/sim.js` runs the five seeds to year 100 in parallel and checks roads, paved pairs, smithies, tools and population against the table in `QA_REPORT.md`. `test/lib/harness.js` loads the shipped `index.html` itself in a Node VM with a small DOM stub, so the test measures the page the player opens rather than a copy of it. It takes a few minutes, because it is five centuries of simulation; that is the cost of a check that would have caught the last three regressions before they reached you.

## Foundation 13.15 — the region runs on its own clock
Until now the world only moved when it was poked: a day, a week, a year at a time. There is now a transport bar under the time controls — Play, and a choice of 1×, 5× or 20×. One real second is two simulated days at 1×, so 20× is about forty days a second and a century is a couple of minutes of watching. The clock repaints the map, the counters and the follow bar on every tick, but rebuilds the settlement panels only every twelve ticks: dragging three hundred settlement cards through the DOM eight times a second would make the page stutter for no gain, and the numbers a player watches live are the ones on the map and in the stat grid. A backgrounded tab is capped at sixty days of catch-up per tick, so returning to the page after a minute does not replay a season in one frame. The clock and the year-by-year history runner are mutually exclusive; whichever starts last wins, because two things advancing days at once interleave and the calendar jumps.

The seed box reloads the world when you press Enter in it. That is the whole feature, but it is the one a player reaches for most: type a name, press Enter, see what country it makes. Regenerating also stops the clock and clears any followed caravan, since the settlements those referred to no longer exist.

The map is now clickable in the way it looked. A settlement marker is a handful of pixels, and matching the exact tile under the pointer meant most taps missed; a click now takes the nearest site within about two tiles. Caravans are followable without being simulated: a barter deal settles instantly and leaves no truck on the road, so the route is read back from the route graph by the pair of settlements that dealt, reversed when the deal ran the other way. Recent routes are drawn faintly with a gold marker at mid-route, the followed route alone and in gold with its endpoints named, and every row of the trade ledger carries a Follow route button. The follow bar names the deal, its day, what each side carried and how many tiles the road runs, with a Clear button. No simulation state was added: the map is a view of routes the world already keeps.

Reviewing the change before committing found three faults. The clock and the long history runner both advanced days, so starting one during the other made the calendar skip; they now exclude each other. Following an older ledger row set a follow that the map's twenty-four-route list never drew, so the bar described a route that was not on the map — a followed key is now resolved on its own, and a key whose deal no longer exists clears itself. And the error path inside a tick stopped the timer but left the day carry and the button label half-updated; it now goes through the same reset the pause button uses. The speed buttons also carry `aria-pressed`, which they did not.

## Foundation 13.16 — years, not day counts
A century is 36,500 days, and the panels used to say exactly that, which is precise and unreadable. The stat grid now reads "Year 100" with "Day 1 of 365" under it, and the day status, the map caption and the history-run messages use the same wording. There is one rule in `src/ui.js`: the year is `floor((day−1)/365)+1` and the day of the year is `((day−1) mod 365)+1`, so day 36,500 — the last day of a hundred-year run — is "Year 100, day 365", day 36,501 is "Year 101, day 1" and day 30,000 is "Year 83, day 70". Settlement and event logs keep their real day stamps, and world exports keep the raw counter: a chronicle entry is a record of a particular day, and identity matters more there than readability.

## Foundation 13.17 — realms, claims and war
The towns had no politics at all. Now they raise crowns. Every world of eight towns founds two realms, four in a world of sixteen or more, each named for its seat and its temperament — "The Reach of Fennelmeadow", "The League of Greatthorpe" — and every surviving settlement answers to the seat it could walk to **soonest**, so allegiance follows the ground rather than raw population. A crown claims the country within eighteen tiles of its seat, and the map tints that ground faintly in the realm's colour; where a rival seat sits nearly as close as its own, a settlement is marked as contested, and the map shows that border land as belonging to nobody in particular. The Realms panel lists each crown, its seat, its towns, its levy, its battles and its weariness.

Levies are raised monthly from the men of working age: a tenth of them in peace, twenty-eight hundredths at war, and a levied man has to be fed while he is away from the fields — a soldier eats four tenths of a unit of grain a month, and a realm with empty granaries fields fewer men.

Kings look at their neighbours once a year. Close borders, standing levies and no war in living memory are what a quarrel is made of, at 3–14% a year depending on distance and the size of the two armies, and a crown will not march on a neighbour six times its size. Then war is fought one campaign a year: the stronger army wins most days, with the day's luck fixed by the seed, and the advantage is the muster, armed with the tools the realm has made, with a small bonus for earlier victories and a penalty for weariness. The dead are named residents, not a counter: the victor buries a twentieth of its levy and the beaten crown between a tenth and a third of its own depending on how badly outmatched it was. Weariness rises ten and sixteen a campaign and ends a war at seventy or after eight campaigns, and the beaten crown pays eight per cent of its grain in tribute, taken out of its own granaries. A campaign the victor wins decisively can hand it the beaten crown's nearest town. War also makes the roads between the two seats unsafe for everyone, raising bandit risk along the route, so a warring century has more waylaid caravans as well as more graves.

Three faults had to be found by measurement, all of them silent, none of them crashing. The gate for declaring war asked both realms for eight men, and no realm in an eight-town world ever mustered that many, so a century passed without a single war. The levy was a twentieth of the working-age men in peacetime, which made a realm's whole army smaller than its neighbour's headcount. And two crowns were never at war even when their levies were adequate, because their seats were 34.4 tiles apart and the frontier test refused anything past 31.5 — on a 64 × 42 map. With the levy at a tenth and at twenty-eight hundredths in war, the gate at four men, and the frontier at nine tenths of the map's short side, three of the five test seeds now fight, the others stay at peace because their seats are genuinely too far apart.

Reviewing the change with fresh eyes found four faults, three of them in the record rather than the fighting. Peace terms went to whichever crown had the larger army on the day the war ended, so a crown that had lost every campaign was still written down as the victor and collected the tribute; terms now go to the side that won the campaigns, and only an undecided war falls back to the armies still standing. Taking a town incremented the same counter as winning a war, so the world's "wars" figure was really wars plus seizures — ASHEN-42's seven was three wars and four towns — and towns taken are now counted apart. Tribute was split evenly between the beaten crown's towns, which asked a town with a week of grain for the same share as one with a year and pushed the smaller store below zero; it is taken in proportion to what each granary holds. And a crown that lost its last town lingered until the next monthly muster, holding no settlements while still owning a war; it is now retired the moment the town changes hands. The fourth was quieter: `realmById` read the module's `world` rather than the world handed to it, which was the same object until the day two worlds exist at once.

Measured at year 100 after that review (realms / wars declared / towns taken / battles / dead in battle / contested settlements): ETERNAL-001 2 / 2 / 0 / 12 / 22 / 1 · ASHEN-42 2 / 3 / 1 / 18 / 38 / 4 · STORMHOLD-7 2 / 0 / 0 / 0 / 0 / 2 · GREENVALE-3 2 / 0 / 0 / 0 / 0 / 2 · IRONMOOR-9 2 / 3 / 0 / 14 / 27 / 4. Populations reach 862 · 1,336 · 1,073 · 725 · 844, and the road networks move slightly with them because a warring realm drafts men out of the woods and the quarries.

## Foundation 13.18 — granaries, famine and the price of grain
Storage had never been a building. Every settlement could hold four hundred and fifty days of grain per resident from its first day — a flat `population × 450`, whatever stood in it — and the granary in the investment list raised a ceiling that a century never reached. The food these worlds grow does not pile up that high: anything above a hundred and twenty units per resident is shipped to a neighbour who is short, so a store sits near that line and the granary's extra space was dead weight. A settlement could also only ever build one, because the building rule refused a second of anything.

Now the granary is the store. A settlement with none holds two hundred and ten units per resident — a little over one season at two units a day — and each granary adds two hundred and fifty, which is a hundred and twenty-five days. A town that keeps filling its store raises another, up to about two years' grain for its size (one granary per two hundred and fifty residents), and a settlement that has just eaten its last sack raises its first. Measured at year 100 the five seeds stand on seven to ten granaries apiece, and the grain they would have spilled falls with them: ETERNAL-001 overflows 3.36 million units in a century where it spilled 4.49 million before, and even the hungriest seed now holds a year of grain per resident rather than a fixed allowance.

Famine is new, and it is a state rather than a slow leak. After ten days of shortage a settlement declares a famine: children and those past working age die at up to a tenth of them a week, scaled by how far short the day's grain fell; births have already stopped, the town records the start, the end and the toll in its own history, the log names each of the dead, and the world keeps a running total. The settlement card carries a "Famine, N days" pill while it lasts and reports its famines afterwards.

Hunger also had to stop killing faster than a famine could be recorded. A resident with nothing to eat used to lose nine health a day — dead in about twelve days — so a shortage buried the whole town before a month-long famine could be declared; in a forced test ninety-six residents starved outright for three recorded famine deaths. The drain is now 1.2 a day, some six weeks from full health to nothing, which leaves the famine to do the killing and the counting. An emptied settlement also closes its famine as it is abandoned, instead of keeping the counter for ever because the abandoned branch never reaches the recovery code.

Grain finally has a price that moves like one. The barter index for food is set by the days of cover left in the store rather than by an absolute stock — a town with a full granary is cheap to feed, one down to its last weeks climbs steeply, and an actual famine adds a premium on top — and it is smoothed asymmetrically, 55% toward a rise and 22% toward a fall, so scarcity is noticed at once and forgotten slowly. The other goods keep their even 38%. The settlement panel reports the grain index beside the days of cover and the granaries holding it, and the stat grid counts granaries, famines and the median grain index.

What the five seeds say is worth stating plainly: no natural famine in any of them, a hundred years each. The harvests are generous — four windows a year at 0.65 to 1.35 quality against a population that eats what it grows — and the barter network moves grain from any town with more than sixty days' cover to any town below it, so no town stays short long enough to be declared. That is a measured outcome rather than a missing feature, and the famine path is exercised directly by `node test/famine.js`, which holds one settlement at zero grain and watches the famine declared, the weakest die, and the famine end when grain arrives: Ysilthas, 100 residents before and 95 after, three dead of hunger.

One balance fault on the way is worth recording, because it is the kind that looks like a bug. The first version of the base store was a hundred and twenty units per resident — sixty days — and every one of the five seeds was extinct by year 100. With four harvest windows a year, a settlement that cannot hold a single season starves between harvests whatever its granaries, and the famine it then declares finishes the town. A store must clear a season; granaries are for the years beyond it.

## Foundation 13.19 — everything filed behind a button
The page had become nine panels stacked down one column. Finding the trade ledger meant scrolling past three hundred settlement cards, and the settlement panel was itself a single file of everything the simulation knew about a town, from its household furniture to the last eight price movements. It is now a set of drawers.

One "Region records" panel carries six buttons — Settlements, Realms & war, Trade ledger, Event log, Relocations, Migration — and opens exactly one of them at a time. The bar also carries a census of what is filed: how many communities are living, how many crowns and how many at war, how many deals, daily events, relocations and migrations have been recorded.

The selected settlement has five tabs of its own. Overview holds its identity, its health record and the counter grid; Economy holds the barter indices, the grain cover, the granaries and any famine, the migration and trade counters, the race's life stages and the recent price movements; Land holds the resources within five tiles and the buildings standing; Residents holds the table; and Chronicle is new.

The chronicle is the settlement's own history, read back rather than recorded twice. Entries were already written as "Day 412: ...", so the chronicle parses the day out of each one, sorts them newest first, and shows them as calendar dates under a heading that counts them and names the span, the famines, the dead in war and of fever, and the day the site was abandoned. Nothing is added to the world for it: `src/sim.js` was not touched in this step, so no seed's numbers moved. Building dates in the Land tab read the same way now — "built Year 12, day 200" rather than a raw day count.

Both choices survive a repaint, which matters because the clock repaints the whole page every twelve ticks: without that, ticking the world would have thrown the reader back to the settlements list and the overview tab every second.

`node test/panels.js` checks all of it against the shipped page: one view open and five closed on load, each button opening exactly its own view and pressing only itself, every view rendering content, all five settlement tabs filled, the chronicle's entry count equal to the settlement's history and ordered newest first, and both the tab and the record view still open after another day is simulated.

## Foundation 13.20 — famines, and the page looked at in a browser
The food economy was too kind. Every seed fed itself: a hundred years, five worlds, not one famine, because four harvest windows a year at 0.65–1.35 quality outran a population that ate what it grew and the barter network moved grain from any town with more than sixty days' cover to any town below it. A granary was an insurance policy against nothing.

Weather is now regional. At the start of each season the whole map gets one quality — 0.60 to 1.32, average just under one — and each settlement varies a little within it. That is the difference that matters: a poor season is now poor *everywhere*, so a neighbour's surplus cannot cover it and a town's own granaries are the only insurance. Famines also arrive at most once a year, because a town that has just buried its dead in a hungry season does not declare a second famine six weeks later; without that rule one seed reported twenty-five separate famines for what was a single long crisis.

The obvious shortcut was tried and thrown away. Declaring a famine after four days with an empty store did put famines on two more seeds, but they were famines with no burials — three declarations on ETERNAL-001, zero deaths — which is a lean week wearing a black armband. Ten hungry days remains the threshold.

One balance fault came with the retune, of the same kind as the woodcutters of 13.10: the rule that sends a spare hand to the fields when food runs low would take a town's last craftsperson, and a hungry year that empties the smithy leaves the town without tools for the next twenty — a worse famine than the one it was answering. A settlement with a workshop now keeps one worker in it whatever the granary says.

Measured at year 100, five seeds (population, granaries, famines / dead of hunger, tools, roads, paved, living towns): ETERNAL-001 572, 7, 0 / 0, 222, 278, 17/21, 7 · ASHEN-42 1,244, 9, 0 / 0, 271, 529, 26/28, 8 · STORMHOLD-7 976, 9, **7 / 11**, 341, 506, 28/28, 8 · GREENVALE-3 703, 7, 0 / 0, 30, 260, 15/28, 8 · IRONMOOR-9 837, 7, 0 / 0, 21, 325, 26/28, 8. One seed of five now knows famine: STORMHOLD-7 declares seven famines across the century and buries eleven people in them, and its population settles nine per cent below where it would have been. The other four eat.

That is not a free change, and the cost is in the iron trade. Populations fall modestly everywhere a harvest is now correlated, and two seeds lose their smithing: GREENVALE-3 keeps one smithy and 30 tools where it kept two and 139, IRONMOOR-9 two and 21 where it kept three and 154. Protecting the workshop's last hand did not save them, because those towns lost the ore and charcoal chain above the workshop, not the hand. The honest summary is that a harder harvest costs the industrial margin first, and that the tool economy is the fragile part of this world.

Opening the page in a browser afterwards found four things the headless check could not. The "days food" pill was overstated tenfold — it divided the store by 0.19 units a person a day when the simulation eats 2, so a town with eighty-four days of grain advertised eight hundred and forty. The chronicle's two founding entries have no "Day N:" prefix and were shown as "Undated" at the bottom of the list; they are now dated from the town's founding day. The realm summary said "1 settlements claimed by more than one crown". And at desktop width the menu bar sat in one grid column while its panels opened in the other, so clicking "Realms & war" put the realms somewhere else on the page entirely; the views are now nested inside the records panel and stay under the buttons that open them. On a phone the menu takes three rows of two buttons instead of six stacked ones, and panels carry a scroll margin so their titles are not hidden under the sticky header.

## Foundation 13.21 — the grain a town keeps is the margin it forges with
The retune in 13.20 was meant to cost the granary its certainty, and it did — but it also took the tool economy of two seeds with it. GREENVALE-3 fell from 139 tools to 30 and IRONMOOR-9 from 154 to 21, and each lost a smithy, while the other three seeds kept theirs. Tracing the iron chain settlement by settlement over a century shows where the loss sat: not in ore, not in labour and not in the smith's own rate, but in fuel, hafts and the anvil itself.

On GREENVALE-3 the town of Thoktusk stood at its forge without metal on 27,755 of 33,640 working days and without a haft on 4,170; Bunhole, a town of 139 with a workshop and a kiln but no mine, imported twelve loads of ore in the whole century and never raised a smithy. On IRONMOOR-9, Stonehollow — 390 residents, 112 craftspeople, a mine, a kiln, a smelter and a smithy — lit no furnace on every single one of 21,640 smelter days, because its kiln found no timber above the household reserve on 34,505 of 36,490, and Reed Gate, which had raised a smithy before the retune, imported fifteen loads of ore and never raised one again.

The injection was grain. A granary ships everything above a hundred and twenty units a resident, and the daily farming sweep calls a town hungry below that same hundred and twenty: so a town with a hungry neighbour to supply is shipped down onto the sweep's own trigger and held there, as far as the neighbour's capacity and the sender's own traders allow. After the regional harvest — about four per cent leaner on average — seven of GREENVALE-3's eight towns ended the century at 117 to 120 units of grain a head, the eighth at 153, where the pre-retune build ended four of eight above 178. A town that hands its margin away keeps no reserve to hold an anvil or to keep a smith in ore.

A town now ships only above a hundred and forty units a resident — seventy days' cover — and keeps the rest. That is one number in `src/sim.js`, and it is a balance repair rather than a precision instrument: the farming sweep fires *more* often afterwards (895 reassignments on GREENVALE-3 against 637, food-pressure moves 434 against 262), and the recovery runs through what the towns keep, not through fewer farmers. Bunhole raises its smithy and holds it for 14,875 days, makes 318 tools and imports 120 loads of ore where 13.20 gave it twelve; IRONMOOR-9 raises a third smithy.

Measured at year 100 on five seeds (population, tools, smithies, famines / dead of hunger, roads, paved, living towns): ETERNAL-001 879, 234, 4, 0 / 0, 339, 19/21, 7 · ASHEN-42 1,392, 162, 2, 0 / 0, 471, 27/28, 8 · STORMHOLD-7 981, 274, 5, 3 / 0, 540, 28/28, 8 · GREENVALE-3 727, 96, 2, 0 / 0, 281, 19/28, 8 · IRONMOOR-9 957, 151, 3, 0 / 0, 363, 26/28, 8. The two collapsed seeds recover threefold and sevenfold, and both raise again the smithy they had lost.

The cost is real and it falls on the seeds that were already well supplied. ASHEN-42 keeps 162 tools where it kept 271, STORMHOLD-7 274 where it kept 341, because a town that holds seventy days of grain sells less of its surplus into the iron trade. STORMHOLD-7 still declares three famines and now buries nobody in them where it buried eleven, since the grain it used to ship away is what its hungry week eats. Lowering the sweep's own threshold instead — to ninety units a head — was tried and threw GREENVALE-3's tools up to 175, but IRONMOOR-9 fell to 508 residents with two towns abandoned; shipping above a hundred and fifty was tried too, and restored 121 and 116 tools at the price of a settlement on each seed. A hundred and forty is where every town on all five seeds stays standing.

Two further faults turned up while tracing the chain and are recorded in `QA_REPORT.md` rather than fixed here, because each moved more of the world than the fault it cured: the barter valued an exchange at unit price and converted shortages through the same prices, so a town sitting on 135 charcoal could not buy the seven tools it lacked, and charcoal- or timber-for-tools could never clear at any fair load; and a workshop took all timber above the household reserve before the kiln, so an iron town's smelter stood cold on every working day. Both are worth the next pass.

## Foundation 13.22 — grain has one name, and the shipping line is derived from the hunger line
The 13.20 collapse was two rules twelve lines apart that both said `pop × 120`: one shipped a town's grain out to its neighbours, the other called it hungry. Nothing in the code said the two numbers were the same decision, so nobody saw the collision until two seeds had lost their forges. That was not a one-off. The same accident was waiting in five other places in the same file: the barter priced grain against sixty *units* a head while the rest of the world spoke in days; migration divided the store by `pop × 0.19` and called the quotient "days", ten and a half times what a day costs; the dispersal rule demanding "more than thirty days" of grain at the destination was really asking for two point nine; and the timber emergency tested the same hundred and twenty a third time.

The reserve now has one name. `GRAIN` holds every grain threshold in days of cover at two units a resident a day, and two helpers — `grainCover(s,pop)` and `grainUnits(s,days,pop)` — turn any granary into that one measure. The shipping line is not a second number: it is *derived*, `GRAIN.keep = GRAIN.hungry + 10`, and a guard at load throws if it is ever set at or below the hunger line. Shipping, emergency relief, the donor's floor, the labour rotation, the industry gate, the timber emergency, the price of grain, voluntary migration and the evacuation of treeless towns all read from that single table. The six scattered expressions are gone, and no grain rule in `src/sim.js` is written as a bare `pop × something` any more.

| Threshold | Days of cover | Was |
|---|---|---|
| hungry — the farming sweep | 60 | `pop × 120` |
| keep — the shipping line | 70 | `pop × 140`, typed separately |
| donor's floor in an emergency | 50 | `pop × 100` |
| pressure — labour returns to the fields | 45 | `pop × 90` |
| comfortable — farmers released to industry | 90 | `pop × 180` |
| working — industry may staff from cold | 22.5 | `pop × 45` |
| emergency shipment ceiling | 15 | `pop × 30` |
| grain's price turning point | 30 | 60 units a head, in a different unit |
| dispersal destination minimum | 3 | `pop × 0.19` arithmetic meaning 2.9 |
| voluntary migration floor | 3 | 8 of the same wrong arithmetic |

The thresholds were chosen to be what the old expressions meant, so this is a change of vocabulary rather than of balance — and the seeds show it. Year 100 is identical to 13.21 on every seed: ETERNAL-001 879 people and 234 tools, ASHEN-42 1,392 and 162, STORMHOLD-7 981 and 274, GREENVALE-3 727 and 96, IRONMOOR-9 957 and 151, with the same roads, smithies, granaries and famines. Two expressions did change meaning, and they are the honest cost of the rename: grain's urgency premium now decays over thirty days of *cover* where it used to decay over thirty days of stock — the same curve, stated in the unit everything else uses — and migration and dispersal now test three real days where the old arithmetic meant two point nine.

This does not fix the two faults recorded after 13.21. The barter still values an exchange by unit price, and a workshop still takes timber above the household reserve before the kiln; both are structural, both are written up in `QA_REPORT.md`, and both are the next pass over the chain. What this does fix is the class of accident that produced 13.20: a rule can no longer ship a town's margin onto the line that calls it hungry, because there is only one line and the shipping point is measured from it.

## Foundation 13.23 — honest barter pricing, measured and held back
The recorded barter fault is real and now fixed in measurement. In the pair evaluation a shortfall is already counted in the units of the good it is short of, and the load that answered it was then converted through the price ratio a second time: a town short seven tools could pay at most `7 × charcoal/tools` tools, which is a fraction, so the load floored to zero and the deal was never struck. The correction caps each side by its own shortfall and then shrinks the loads until they balance in value, with the balance checked on what is actually exchanged rather than on the ratio of two unit prices. In the measured world the fault's own example heals: ASHEN-42's Iridor finishes the century with 520 charcoal, 62 tools and a smithy where it had 160 charcoal, no tools and none.

It is not shipped in that pass, because more of the world moves than the fault it cures. Over one century on five seeds, deals rise from 2,837 to 3,160 and barter volume on four seeds, but world tool stock falls from 917 to 675 — and the fall lands on the two seeds 13.21 had just repaired: GREENVALE-3 96 → 42 tools with a smithy lost and 129 fewer people, IRONMOOR-9 151 → 37 with a smithy lost, while STORMHOLD-7's three famines that buried nobody become five that bury 27. A town that can now afford tools spends them, and nothing above the smith makes more. The correction belongs in the same pass as the kiln and smelter defects recorded after 13.21, so the page is left alone for one more pass and the numbers are in `QA_REPORT.md`. It ships in 13.24, together with that ordering fix.

## Foundation 13.24 — honest pricing and the kiln shipped together, and the bill for it

The two faults recorded after 13.21 now ship together, which was the point of pairing them: the barter no longer charges the price twice, and the kiln is fed before the workshop so an iron town's smelter is not left standing cold behind a bench. The barter correction caps each side's load by its own shortfall and then balances the loads by the value actually exchanged, rather than shrinking a seven-tool payment by a unit-price ratio until it floors to nothing. The timber order now runs charcoal first, planks second, with the household and construction reserve untouched in both.

The hope was that honest pricing would have more tools to hand out before it changed who held them. It does not. Measured at year 100 on all five seeds, with the same harness and a probe that adds two cumulative barter counters to a copy of the built page:

| Seed | Deals | Barter units | Tools | Smithies | Famines / dead |
|---|---|---|---|---|---|
| ETERNAL-001 | 653 → 316 | 3,611 → 1,815 | 234.31 → 221.24 | 4 → 3 | 0/0 → **1/8** |
| ASHEN-42 | 249 → 385 | 1,435 → 1,967 | 162.40 → 129.99 | 2 → 3 | 0/0 → 0/0 |
| STORMHOLD-7 | 756 → 876 | 3,642 → 3,891 | 273.64 → 192.52 | 5 → 5 | 3/0 → 3/**25** |
| GREENVALE-3 | 190 → 386 | 1,679 → 2,581 | 96.23 → 27.40 | 2 → 1 | 0/0 → 0/0 |
| IRONMOOR-9 | 989 → 563 | 6,677 → 4,020 | 150.61 → 61.72 | 3 → 3 | 0/0 → 0/0 |
| **World** | **2,837 → 2,526** | **17,044 → 14,274** | **917.19 → 632.86** | **16 → 15** | **3/0 → 4/33** |

World tools fall 31%, not the 26% the barter cost alone, and the world population falls from 4,936 to 4,897. The kiln ordering does not add a single tool's worth of production; it moves the shortage from the smelter to the haft. A kiln fed first takes a larger share of the timber above the reserve than the workshop did, because its draw counts loggers as well as craftspeople, and the smithy — which comes third in the day either way — is the one left short. That is why GREENVALE-3 drops from 42 tools under the barter alone to 27 with the ordering added, and why IRONMOOR-9 lands at 62 rather than the 113 the ordering gave on its own in the 13.21 probe: the two fixes do not compose into a stronger chain, they compete for the same lengths of timber.

The fault the barter correction cures is still cured — ASHEN-42's Iridor ends with iron in hand and a smithy it never raised before — and deals rise on three seeds. But more of the world moves than the fault it cures, and the move is downward. Shipping it is a decision to prefer honest prices to a fuller tool shed; the numbers above are what that costs, and `git revert` of this commit restores the 13.22 world exactly.

One lead came out of the tracing and is not shipped. Capping the kiln at the charcoal its own furnaces and hearths will burn in a month — instead of letting it run flat out and pile up fuel nobody can use — was measured on two seeds: IRONMOOR-9 rose to 99.57 tools and 1,149 deals, GREENVALE-3 fell further to 20.11, and both seeds moved far more barter volume (4,960 and 7,442 units). That is a real defect of the same class as the grain shipping line, and it is written up in `QA_REPORT.md` for the next pass rather than folded in here.

`node test/sim.js` passes all five seeds against a re-recorded table; `node test/famine.js` passes (1 famine, 3 of hunger, 0 outright, 100 residents before and 94 after); `node test/panels.js` passes (six views, five tabs, chronicle). `node build.js` is reproducible at `0ab2d494…` and the built script passes `node --check`. Not verified: the page in a browser. Nothing about the interface changed, but it was not looked at.

## Foundation 13.25 — the kiln ordering withdrawn, the kiln capped, and what the cap gives back

Two changes, one of them a withdrawal. The kiln is no longer fed before the workshop: planks take the timber above the reserve first, as they did before 13.24, because feeding the kiln first cost tools and cured nothing. The barter correction from 13.23 stays. On top of the restored order the kiln now stops when its charcoal store covers a month of what the settlement can actually burn — its smelter at full charge, the smithy's bloomery fallback and its own hearths — instead of running flat out into a stack nobody could use. The `.55–1.82` value check on the barter and `timberReserve=max(25,pop*.5)` are untouched.

Measured at year 100 on all five seeds with the same harness, each column reading *barter only → barter with the capped kiln*; deals and units come from a probe that adds two cumulative counters to a copy of the built page, and the shipped page is byte-identical to that copy once those counters are stripped (`c40327de…` both ways; the run itself predates a comment-only rewording, which cannot change arithmetic):

| Seed | Deals | Barter units | Tools | Smithies | Famines / dead | Population |
|---|---|---|---|---|---|---|
| ETERNAL-001 | 621 → 707 | 2,536 → 3,116 | 167.44 → 205.42 | 4 → 4 | 0/0 → 0/0 | 880 → 942 |
| ASHEN-42 | 487 → 1,216 | 2,818 → 6,383 | 166.31 → 144.50 | 3 → 2 | 0/0 → 0/0 | 1,413 → 1,417 |
| STORMHOLD-7 | 911 → 994 | 3,897 → 4,912 | 261.38 → 244.47 | 5 → 4 | 5/27 → 4/21 | 977 → 972 |
| GREENVALE-3 | 418 → 790 | 2,750 → 4,202 | 42.17 → 13.38 | 1 → 1 | 0/0 → 0/0 | 598 → 614 |
| IRONMOOR-9 | 723 → 1,031 | 4,380 → 6,520 | 37.30 → 152.54 | 2 → 3 | 0/0 → 0/0 | 1,016 → 940 |
| **World** | **3,160 → 4,738** | **16,381 → 25,133** | **674.60 → 760.32** | **15 → 14** | **5/27 → 4/21** | **4,884 → 4,885** |

The 13.22 world before either fix stood at 2,837 deals, 17,044 barter units, 917.19 tools, 16 smithies, 3 famines that buried nobody, and 4,936 people, with tools of 234.31 / 162.40 / 273.64 / 96.23 / 150.61.

**The withdrawal gives back 42 tools and a net six lives.** With the ordering gone world tools rise 632.86 → 674.60, and the famine toll falls 33 → 27: the ordering cost 41.74 tools, about 5% of the 917.19 the world started from, and its ETERNAL-001 famine buried eight while STORMHOLD-7's toll rose two. The rest of that table is the barter's honest pricing, not the timber order: the barter alone already ends at 674.60 tools and 27 dead, with STORMHOLD-7 carrying five famines where 13.22 had three harmless ones. So 13.24's sentence "the ordering took a further fifth of the stock" was wrong, and this measurement replaces it.

**The cap gives back about a third of what the barter took.** World tools rise 674.60 → 760.32, 86 of the 243 lost against 13.22, and the famine toll falls 27 → 21. It is not a restoration and it is not even. IRONMOOR-9 is the case the cap was written for and it is fully repaired: 37.30 → 152.54 tools, above its 13.22 figure of 150.61, with the third smithy rebuilt and 1,031 deals. ETERNAL-001 gains 38 tools and 62 people. ASHEN-42 loses 22 tools and a smithy, STORMHOLD-7 loses 17 tools and a smithy, and GREENVALE-3 — already the poorest seed — falls from 42.17 to 13.38.

The mechanism is the one the two-seed lead predicted, and the reason GREENVALE-3 goes the wrong way is the definition of "use". World charcoal stock at year 100 falls from 1,493 to 54 (ETERNAL-001 225 → 0, ASHEN-42 772 → 20, STORMHOLD-7 496 → 34), and the timber that used to become that pile now becomes planks and hafts: world tool production is roughly flat (10,031 → 9,882 made across the century) but it moves to the iron towns — IRONMOOR-9 +433 made, ETERNAL-001 +82, against ASHEN-42 −386 and GREENVALE-3 −234. GREENVALE-3 lived by the pile: under the barter alone it shipped 1,025 charcoal out and took 332 tools in, and it held no charcoal stock at all. Capping the kiln at *local burn* removes exactly the surplus it sold, so its charcoal outflow stays high only by re-exporting imports while its tool purchases collapse to 22 and its stock to 13. The cap treats a fuel store as waste; for a town whose fuel was its export, it was not waste.

So the answer to whether the cap gives the tools back is: the ones the iron towns lost, yes, and the farm town's no. A cap that counted what the market will actually clear, rather than only what the hearths and furnaces burn, is the obvious next pass; it was not tried here, and the GREENVALE-3 result is the evidence that it is needed.

`node test/sim.js` passes all five seeds against a re-recorded table; `node test/famine.js` passes (1 famine, 3 of hunger, 0 outright, 100 residents before and 94 after); `node test/panels.js` passes (six views, five tabs, chronicle). `node build.js` is reproducible at `c40327de…` and the built script passes `node --check`. Not verified: the page in a browser. No interface code changed, and the rendered page was not looked at.

## Foundation 13.26 — the kiln cap counts the fuel a town can sell, not only the fuel it burns

The 13.25 cap stopped the kiln once its store covered a month of what the settlement burned, and that cost GREENVALE-3 two-thirds of the little tool stock it had: its charcoal was an export, and a cap that treated the whole pile as waste removed the one thing it had to sell. The cap now counts a month of what the settlement can use *or clear* — the same local burn (smelter at full charge, smithy bloomery fallback, hearths), plus the charcoal the settlements within caravan reach still lack, limited to the loads its own traders can carry across the two fortnightly barter reviews a month holds. A pile no neighbour needs or no trader can move still stops the kiln; a pile a neighbour needs and the traders can carry is stock, not waste.

Measured at year 100 on all five seeds, *local-burn cap (13.25) → trade-aware cap (13.26)*, same harness and probe:

| Seed | Deals | Barter units | Tools | Smithies | Famines / dead | Population |
|---|---|---|---|---|---|---|
| ETERNAL-001 | 707 → 659 | 3,116 → 2,801 | 205.42 → 163.28 | 4 → 4 | 0/0 → 0/0 | 942 → 887 |
| ASHEN-42 | 1,216 → 394 | 6,383 → 2,276 | 144.50 → 100.28 | 2 → 2 | 0/0 → 0/0 | 1,417 → 1,461 |
| STORMHOLD-7 | 994 → 899 | 4,912 → 4,391 | 244.47 → 269.16 | 4 → 5 | 4/21 → 6/24 | 972 → 936 |
| GREENVALE-3 | 790 → 594 | 4,202 → 3,420 | **13.38 → 60.47** | **1 → 2** | 0/0 → 0/0 | 614 → 642 |
| IRONMOOR-9 | 1,031 → 1,021 | 6,520 → 6,170 | 152.54 → 164.38 | 3 → 3 | 0/0 → 0/0 | 940 → 940 |
| **World** | **4,738 → 4,467** | **25,133 → 19,058** | **760.32 → 757.56** | **14 → 16** | **4/21 → 6/24** | **4,885 → 4,866** |

The 13.22 world before any of this stood at 2,837 deals, 17,044 units, 917.19 tools, 16 smithies, 3 famines that buried nobody and 4,936 people.

**The change does what it was asked to do for GREENVALE-3, and it does not add a tool to the world.** The farm town comes back from 13.38 to 60.47 tools and raises its second smithy again; its charcoal outflow rises from 1,054 to 1,147 and the tools it buys through barter from 22 to 184. That is above the 42.17 it held under the barter alone and still below the 96.23 of 13.22. But world tools are flat — 760.32 → 757.56, a loss of under three across five centuries — because ETERNAL-001 gives up 42 and ASHEN-42 44 against GREENVALE-3's +47, STORMHOLD-7's +25 and IRONMOOR-9's +12. Deals fall 4,738 → 4,467 and barter units 25,133 → 19,058, and STORMHOLD-7 goes from four famines burying 21 to six burying 24.

The mechanism is the same competition for timber, one step out. The export allowance raises the store target wherever a neighbour lacks charcoal, not only where the town is a seller, so more kilns run longer: the cap still binds on 19,000–48,000 settlement-days per seed, but on a larger allowance, and the workshops and smithies in ETERNAL-001 and ASHEN-42 lose the hafts that GREENVALE-3, STORMHOLD-7 and IRONMOOR-9 gain. Sixteen smithies — the 13.22 number — and a redistribution of the same tool stock is what the table shows.

So the cap is now fair to the fuel trader without being an improvement in aggregate: it moves tools toward the towns that were losing them and takes them from the two that had the most. If the aim is a fuller tool shed rather than a fairer cap, the next lever is production above the smith, not the kiln's ceiling.

`node test/sim.js` passes all five seeds against a re-recorded table; `node test/famine.js` passes (1 famine, 3 of hunger, 0 outright, 100 residents before and 94 after); `node test/panels.js` passes (six views, five tabs, chronicle). `node build.js` is reproducible at `74b0649d…` and the built script passes `node --check`. Not verified: the page in a browser. No interface code changed.

The 13.25 cap below is superseded by this one; its measurement stands as the row this section compares against.

## Foundation 13.27 — the workshop works to order, and the unfilled order is the job

This build also adopts the timber recalibration that had been sitting in the working tree measured but unwritten: regrowth at 0.018, the joiner paced to the boards it actually uses, and households burning split firewood instead of being charged charcoal for the same warm room. It is in every number below. Its own measurement was 967.10 tools, 4,987 people and 5 famines burying 30.

Every workshop line used to run at a flat rate per craftsperson: planks at `craft × 0.012`, the kiln at `kilnWorkers × 0.045`, dressed stone at `craft × 0.012`, ore at `craft × 0.009`, furniture at `craft × 0.012`, tools at `0.003 + craft × 0.005`. One head stood at five benches at once, and none of it referred to what anyone in the town actually used. That is why the world ended the century holding 26 planks: the joiner could not eat what the saw turned out, and the timber it tied up was the timber the kiln and the smithy went short of.

The workshop now works to an order book.

- **Demand comes from the customers.** A house replaces a quarter of the furniture it actually holds each year and slowly fills toward ten units; a smith's order book is the wear of every tool in use plus the town's own stated need of a quarter of a tool per resident — the line the barter table already used to decide what a town buys. Boards, bars and fuel are then derived backwards from those two: the furniture sets the boards, the forge sets the bars, the smelter sets the fuel. A small standing order covers the next house or market, and a neighbour's unmet need counts only up to what this town's traders can haul, and only with the hands left after the local orders are served.
- **The producers set the ceiling.** Each line has a per-hand rate — the old per-craft rate given a full day at one bench, with the yields unchanged: 0.050 planks, 0.0445 charcoal, 0.045 dressed stone, 0.040 bars, 0.040 furniture, 0.030 tools. The crew is shared by water-filling: a line that asks for less than an even share is served in full, and the rest divide what is left. A line with an order and no hand makes less, and a line with hands and no order makes nothing.
- **What is left over is a vacancy, and a vacancy is a job.** Each settlement records `wanted`, `hands` and `vacancies` every day, and the monthly labour rotation now hires a craftsperson while posts are open, to a ceiling of sixteen per cent of the settlement where it used to stop at twelve. That is the cascade the request asked for, and it is the one that moved: **770 craftspeople held bench posts across the five seeds at year 100, with 1,015 posts still open.**

Furniture had to be measurable before any of it could work. The old rule wrote off twelve units a house a year — a full house every ten months — so a town could never furnish itself, and its joiners were being asked for a chair a month per household. Wear is now proportional to what a house actually holds, a quarter of it a year, plus a slow fill toward ten units. The world ends the century with 6,214 units of household furniture where it held almost none.

Measured at year 100 on all five seeds, *13.26 → 13.27*, same harness and probe:

| Seed | Tools | Smithies | Population | Famines / dead | Roads |
|---|---|---|---|---|---|
| ETERNAL-001 | 163.28 → 166.54 | 4 → 3 | 887 → 883 | 0/0 → 1/9 | 369 → 360 |
| ASHEN-42 | 100.28 → **252.24** | 2 → 2 | 1,461 → 1,169 | 0/0 → 0/0 | 477 → 554 |
| STORMHOLD-7 | 269.16 → 198.24 | 5 → 4 | 936 → 885 | 6/24 → 5/24 | 538 → 613 |
| GREENVALE-3 | 60.47 → 20.97 | 2 → 1 | 642 → **918** | 0/0 → 1/13 | 375 → 290 |
| IRONMOOR-9 | 164.38 → 153.99 | 3 → 2 | 940 → 1,052 | 0/0 → 0/0 | 381 → 354 |
| **World** | **757.56 → 791.97** | **16 → 12** | **4,866 → 4,907** | **6/24 → 7/46** | — |

The world's stocks moved further than the tool count. Planks 26 → 5,732, charcoal 2,552 → 4,058, metal bars 1,086, and banked timber 23,996 → 9,456: the workshops are now converting the wood they used to leave in a pile. Tools made 8,783 against 7,991 worn, so the forge is turning over its stock rather than running flat out into the storage clamp.

**The tool shed is fuller and the famine is deadlier, and both are the same change.** Tools +34 in the world: ASHEN-42 +152 and ETERNAL-001 +3 against STORMHOLD-7 −71, GREENVALE-3 −39 and IRONMOOR-9 −10. Population +41. But famine deaths 24 → 46 on one more famine, and the new dead are in the two seeds that had none — ETERNAL-001 (9) and GREENVALE-3 (13). GREENVALE-3 also gains 276 residents while holding the fewest tools in the world (21), so the same granaries are feeding more people with weaker kit; I have not isolated which of those did it. Smithies fall 16 → 12 with the construction gate untouched. ASHEN-42 loses 292 residents with no famine at all, which is fewer births rather than more deaths.

This is not a cure for the famine thread. The order book answers the question that was asked — production follows use, and an unfilled order is a post — and it moved population, war, timber and famine with it. The next pass should be the famine, not the workshop.

`node test/sim.js` passes all five seeds against a re-recorded table; `node test/famine.js` passes (1 famine, 3 of hunger, 0 outright, 109 residents before and 95 after); `node test/panels.js` passes (six views, five tabs, chronicle). `node build.js` twice identical at `bd9535ca…` and the built script compiles. Not verified: the page in a browser. No interface code changed.

## Foundation 13.28 — no town kept a trader, and that was both faults

The question after 13.27 was two questions: which part of that change doubled the famine dead, and what took GREENVALE-3 from 60 tools to 21. The answer is one part, and it is not the order book: **the labour rotation stopped hiring traders.**

Barter in this world is gated on `s.traders > 0`, and so is emergency food relief — `requestEmergencyFood` only asks a neighbour that has a trader. In the 13.27 build every one of GREENVALE-3's eight towns ended the century with **zero traders**, and the only trade left on that seed was the automatic granary surplus transfer, which moves food and nothing else. Its barter moved **31 tools and no charcoal at all**, against the 184 tools bought and 1,147 charcoal sold that 13.26 recorded for the same seed. The town that could not make tools (Thoktusk: one smithy, no miners, no ore, no charcoal) had nothing left to sell for them, so it ended with 21. The same missing traders meant a starving town could not be sent grain either, which is where the two new famines came from.

The mechanism is in the monthly rotation. The 13.27 order book added `craftPosts` to the role chain in place of the old twelve-per-cent craft ceiling, and put the new hiring signal *before* the trader branch, which itself sits after the logging branch. A settlement whose woodland cannot carry another cutter never falls through to the trader line, and a hungry month converts the traders it has because nothing protected them. The old build (the 13.24 tree) still held Bunhole 3 traders and Erilor 1 on the same seed, and moved 742 charcoal and 79 tools through them.

The repair keeps demand-driven production. A market town keeps a trader floor — one per 33 residents, checked before the bench and the axe — and the last trader is kept out of the food-pressure reassignment the way the last logger and the last craftsperson already were.

Measured at year 100 on all five seeds, *13.27 → 13.28*, same harness and probe:

| Seed | Tools | Smithies | Population | Famines / dead | Roads |
|---|---|---|---|---|---|
| ETERNAL-001 | 166.54 → **223.86** | 3 → 4 | 883 → 914 | **1/9 → 0/0** | 360 → 403 |
| ASHEN-42 | 252.24 → **323.15** | 2 → 3 | 1,169 → 1,300 | 0/0 → 0/0 | 554 → 470 |
| STORMHOLD-7 | 198.24 → 220.15 | 4 → 4 | 885 → 888 | 5/24 → **5/35** | 613 → 576 |
| GREENVALE-3 | **20.97 → 139.95** | 1 → 2 | 918 → 873 | **1/13 → 0/0** | 290 → 457 |
| IRONMOOR-9 | 153.99 → 170.10 | 2 → 2 | 1,052 → 919 | 0/0 → 0/0 | 354 → 413 |
| **World** | **791.97 → 1,077.21** | **12 → 15** | **4,907 → 4,894** | **7/46 → 5/35** | — |

Both faults are cured, and both were the same fault. GREENVALE-3 nearly triples its tools to 140 and holds two smithies again with no change to the order book; the famine it gained in 13.27 is gone and ETERNAL-001's is too, so famine deaths fall 46 → 35 and the two seeds that had none have none again. World population is unchanged (4,907 → 4,894) — this is not a growth pass. Tools rise by 285 in the world, and the redistribution that 13.27 began (ASHEN-42 +152, STORMHOLD-7 −71, GREENVALE-3 −39) is now a general increase.

**The one thing that got worse is STORMHOLD-7's own famine: 24 dead → 35.** That is the famine thread, and the trace says something specific. All five of STORMHOLD-7's famines begin in the *same year*, 62, in five towns at once — Hawstone (21 dead), Summerstone (11), Netherhollow (3), Zagmarr (0), Rosehole (0). Going into that year their grain covered 81, 97, 151, 60 and 62 days: two to five months, not a year. Weather is regional (`w.seasonQuality` is one draw for the whole map, 0.60–1.32), so a single poor season empties every granary in the realm in the same fortnight, and the towns with the least store bury their weakest. The famine is not a town that cannot buy grain; it is a realm that keeps no year.

`node test/sim.js` passes all five seeds against the re-recorded table; `node test/famine.js` now holds the whole region at zero grain for its forced famine, because with traders restored a lone empty granary simply buys its way out, and it passes (2 of hunger, 4 of outright starvation, 102 residents before and 97 after); `node test/panels.js` passes. `node build.js` twice identical at `0f3dcb60…`. Not verified: the page in a browser. No interface code changed.

## Foundation 13.29 — the famine is not caused by growth, and gating births costs the world

A measured negative result: **nothing from this pass is shipped.**

The question after 13.28 was why STORMHOLD-7 buries 35 people in one year, and the hypothesis tested here is that towns grow on grain they hold for a fortnight — the birth gate is `s.food >= pop * 20`, which at two units a head a day is ten days of cover — so a region with one poor season has more mouths than its granaries can carry. Seven configurations were run for a century on all five seeds.

**What the gate actually is.** `pop × 20` is twenty units a head, not twenty days: at `GRAIN.perHeadPerDay = 2` it is a ten-day store, which almost any town holds after a harvest, so the gate stands open for most of the year.

Measured at year 100, all five seeds, same harness (world totals):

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

- **Every birth gate above the old one shrinks the world, and the two nearest ones make the famine worse.** At 45 days famine deaths rise 35 → 51 and at 60 days 35 → 41: the gate removes hands, a town's fields are set from its farmers (`s.fields` follows `s.farmers`), and fewer hands grow less grain. GREENVALE-3, which had no famine in 13.28, gains two famines and 16 dead at 45 days, and three famines and 24 dead at 60.
- **Only the gates that halve the population lower the toll, and that is a capped symptom.** 70 days gives 16 dead and 90 days 15, at 3,091 and 2,316 people against 4,894. Fewer people die because there are half as many people, and tools fall with them (1,077 → 699 → 535). A fix that removes more of the world than of the fault is not a fix.
- **A 90-day gate blocks births most of the year.** Grain cover peaks at the harvest and falls to the next one, so a snapshot test at ninety days is false for most of the year even in a town that never goes short. ASHEN-42 loses 613 residents (1,300 → 687) with no famine at all.
- **Housing is not where growth is decided either.** Gating the housing build on a season's cover changed nothing: all five seeds came back identical to 13.28 in every column, so the condition never binds in a century. It was removed rather than shipped as a change that does nothing.
- **The storage line cannot be raised on its own.** The shipping line is 70 days while a granary's walls hold 105 (`max(180, pop × 210)` units), which looks like the obvious theft: a town gives away the last month it could have stored. Raising `GRAIN.keep` to 105 with births untouched is the worst world measured here — famines 5 → 17 and deaths 35 → 86 — because the automatic surplus transfer is what feeds a town whose own harvest failed. The 70-day line is the relief net, not the fault.

**Verdict.** The hypothesis is wrong and nothing is shipped: `src/sim.js` is restored to the committed 13.28 tree and `index.html` rebuilt to the same bytes (`0f3dcb60…`). The year-62 famine is real and regional — one `w.seasonQuality` draw empties five towns at once — but population growth is not its lever, and the world's habit of keeping only a season is what lets it feed a failed neighbour at all.

**What this points at, not tried.** A town-level buffer that survives a bad season without starving its neighbours: granaries that raise the keep line with their own capacity, or relief that can draw a donor below the shipping line when a neighbour is already in shortage (emergency relief exists, but it asks only traders, moves fifteen days at a time, and starts only once the target is under pressure). The famine's own mortality rule — a weekly toll of up to a tenth of the weakest — is the other end of it, and is a symptom cap rather than a cause, so it is left alone.

**Verification.** `src/sim.js` and `index.html` are the committed 13.28 build, byte-identical at `0f3dcb60cc6b27eda19beca71ca88cc7`, which is the build on which `node test/sim.js`, `node test/famine.js` and `node test/panels.js` passed. Each of the seven configurations is one full century on five seeds with the repository harness; the engine is chaotic, so each row is a different world rather than a single isolated term. Not verified: the page in a browser. No interface code changed.

## Foundation 13.30 — the granary buffer has nothing to buffer

13.29 closed by pointing at "granaries that raise the keep line with their own capacity". That was tested here in two forms, one century on all five seeds each. **Neither beats 5 famines and 35 dead, so nothing is shipped.**

| Configuration | Tools | Smithies | Population | Famines / dead |
|---|---|---|---|---|
| 13.28 shipped | 1,077.21 | 15 | 4,894 | 5/35 |
| granary buffer, shared down to the hunger line | 1,076.59 | 15 | 4,822 | **13/50** |
| granary buffer, relief line untouched at 70 days | 1,077.21 | 15 | 4,894 | 5/35 |

Each granary raised a town's keep line by thirty days, to a hundred and thirty with two. In the first form, any settlement within caravan reach under the hunger line also dropped every town's floor to that line, so the region's stored season was spent on the towns that needed it. In the second, the shipping line stayed at seventy and only the good years were buffered.

- **Sharing the buffer made the famine worse, not better.** 13 famines and 50 dead against 5/35: ETERNAL-001 goes from no famine to five burying 19, and STORMHOLD-7 from five burying 35 to eight burying 31. Donors paid out to sixty days instead of seventy and went short themselves, which is 13.29's shipping-line lesson reached from the other side.
- **The buffer alone changes nothing at all.** Every seed came back identical to 13.28 in every column, to the last decimal. The reason is structural: `GRAIN.keep` is not a storage cap. A town is called with its surplus every day, and `sendSurplusFood` finds no candidate unless a neighbour is already under the hunger line, so in a good year the grain simply stays in the loft — towns already bank up to `foodCap`, 225 days a head. The keep line only says how much a town will give away, and the only towns that ask are the ones under the hunger line, which is exactly where the buffer is suspended. A buffer that can only be spent when no one is hungry cannot cover a bad season.
- **Verdict.** The gate was not met in either form and the engine is restored to the committed 13.28 tree, rebuilt byte-identical (`0f3dcb60…`). Storage is not the missing piece: a town can already hold two hundred and twenty-five days and a granary already adds a hundred and twenty-five days a head. What the world lacks is a way to move grain to a town that failed *after* its neighbours have also failed — a timing and relief problem, not a granary problem. The famine mortality rule (a weekly toll of up to a tenth of the weakest) is the other end and remains a symptom cap, untouched.
- **Verification.** `src/sim.js` and `index.html` are the committed 13.28 build, byte-identical at `0f3dcb60cc6b27eda19beca71ca88cc7`, the build that `node test/sim.js`, `node test/famine.js` and `node test/panels.js` passed. Two full centuries on five seeds. Not verified: the page in a browser. No interface code changed.

## Foundation 13.31 — a second kitchen: gardens, shore and herds with their own year

A poor grain harvest used to be a poor year, because every other food in the world was a rounding error. The old wild-food line was `min(pop × 0.012, …)`, fishing hands at 0.12 a head a day and pastoral herds at 0.05 — together about **0.6% of a town's daily need**. The grain harvest is one regional draw (`w.seasonQuality`), so when it failed five towns failed together and there was nothing else on the table.

That is now a real second kitchen, sized from the ground a town stands on: near gardens and roots, the shore, fishing hands, and the herds on the grazing within five tiles (pastoral towns draw 40% more). It is capped by a new `GRAIN.secondary = 0.25`, and its year is drawn **separately** from the grain harvest:

```js
w.secondaryQuality=.60+randAt(w.seed,season,71,97)*.72;
s.currentSecondaryQuality=clamp(w.secondaryQuality*(.88+randAt(w.seed,s.x,s.y,season+140)*.24),.45,1.35);
```

The two use different coordinates of the same seed and different local offsets, so a poor grain season takes the bread and leaves the potatoes, the fish and the herds. It is **eaten fresh, never stored** — it does not touch the granary, the market or the food cap. What it does is take a share of each day's need off the grain store, which is exactly what a famine is: the store running out before the next harvest.

Measured at year 100, all five seeds, *13.28 → 13.31*:

| Seed | Tools | Smithies | Population | Famines / dead |
|---|---|---|---|---|
| ETERNAL-001 | 223.86 → 208.41 | 4 → 4 | 914 → 845 | 0/0 → 0/0 |
| ASHEN-42 | 323.15 → 290.44 | 3 → 3 | 1,300 → 1,197 | 0/0 → 0/0 |
| STORMHOLD-7 | 220.15 → 217.19 | 4 → 4 | 888 → **1,060** | **5/35 → 0/0** |
| GREENVALE-3 | 139.95 → 120.36 | 2 → 2 | 873 → 812 | 0/0 → 0/0 |
| IRONMOOR-9 | 170.10 → 205.80 | 2 → **3** | 919 → **1,100** | 0/0 → 0/0 |
| **World** | **1,077.21 → 1,042.20** | **15 → 16** | **4,894 → 5,014** | **5/35 → 0/0** |

- **The famine is gone in these seeds: five famines and 35 dead become none, and the world is larger, not smaller** (4,894 → 5,014). STORMHOLD-7, which carried all 35 deaths in 13.28, ends with 1,060 people and no famine at all; IRONMOOR-9 gains a smithy and 181 residents.
- **It costs 35 tools, 3.3% of the stock**, concentrated in the seeds that had the most: ASHEN-42 −33 and GREENVALE-3 −20, against IRONMOOR-9 +36. Two seeds lose people (ETERNAL-001 −69, ASHEN-42 −103, GREENVALE-3 −61) and two gain heavily (STORMHOLD-7 +172, IRONMOOR-9 +181). The world total is what the gate was set on, and it rises.
- **The mechanism is the daily share, not storage.** Because the second kitchen is produced every day, a failing grain store now drains 20-25% more slowly, and the weekly famine toll — which scales with the day's deficit — fires on a smaller shortage. The forced-famine test still drives the famine path: held at zero grain for sixty days the region still declares a famine and buries 3 of hunger and 6 of starvation (105 residents before, 97 after).
- **Honest reading.** Zero famines in five centuries means the famine mechanic no longer fires in these seeds, which is a design smell as much as a success: the world has stopped being able to fail that way. `GRAIN.secondary` is the dial — 0.25 now — and a lower value should leave occasional famine without the old toll; that has not been measured. Wasted grain also rose (2118984 / 3016694 / 3949777 / 6329790 / 1361023, against 621456 / 1943756 / 2106299 / 3091927 / 982648), because the second kitchen's surplus meets the same storage cap the grain surplus does.
- **Scope, stated plainly.** This is a food-production term, not a new commodity: there is no meat, fish or potato store to trade, spoil or price. Making potatoes a storable second crop with its own granary would be a larger pass, and the measurement above says it is not needed to break the famine's back.
- **Verification.** `node build.js` twice identical at `68acad601120126f9ac8dcbf443c091f`, and the built script compiles. `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN`; `node test/famine.js` passes (1 famine, 3 of hunger, 6 of outright starvation, 105 before and 97 after); `node test/panels.js` passes. Not verified: the page in a browser. No interface code changed — the settlement panel does not yet name the second kitchen, and the overview's food store includes it because it is added to the same store.

## Foundation 13.32 — the second kitchen's dial, tuned so bad years still happen

A quarter of need was too kind: it took every famine out of all five seeds. The dial was walked down a point at a time, one full century on five seeds each, until a few famines survived with the world still whole.

| `GRAIN.secondary` | Famines / dead | Population | Tools |
|---|---|---|---|
| 0 — grain only (13.28) | 5/35 | 4,894 | 1,077.21 |
| 0.04 | 3/17 | 4,762 | 1,047.29 |
| 0.06 | 2/10 | 4,826 | 1,088.44 |
| **0.07 — shipped** | **2/10** | **4,920** | **1,065.68** |
| 0.08 | 0/0 | 4,819 | 1,061.37 |
| 0.15 | 0/0 | 4,673 | 1,011.36 |
| 0.25 — 13.31 | 0/0 | 5,014 | 1,042.20 |

- **0.07 is the only point measured that satisfies all three conditions:** famines survive (two, on STORMHOLD-7), deaths are well under thirty-five (ten), and the world is at least 13.28's size (4,920 against 4,894).
- **The dial is steep and the century is chaotic.** 0.08 clears every famine again; 0.06 leaves two but a world of 4,826, 1.4% under 13.28; 0.04 leaves three and 4,762. Population is not monotone in the dial either — 0.15 gives 4,673 while 0.25 gives 5,014 — because a century's trajectory, not the food share alone, decides how many people a seed ends with. That is why the value is chosen on the measured table rather than interpolated.
- **What 0.07 buys, against the grain-only world:** famines 5 → 2, deaths 35 → 10, population 4,894 → 4,920, tools 1,077.21 → 1,065.68 (−11.53), smithies 15 → 15. Against 13.31's quarter: population 5,014 → 4,920, famines 0 → 2, deaths 0 → 10, tools 1,042.20 → **1,065.68** (+23.48), smithies 16 → 15. The tuned world keeps almost all of the tool gain, gives back 94 people against the famine-free version, and gets its bad years back.

Measured at year 100, all five seeds, *13.31 → 13.32*:

| Seed | Tools | Smithies | Population | Famines / dead |
|---|---|---|---|---|
| ETERNAL-001 | 208.41 → 231.66 | 4 → 4 | 845 → 952 | 0/0 → 0/0 |
| ASHEN-42 | 290.44 → 281.31 | 3 → 3 | 1,197 → 1,159 | 0/0 → 0/0 |
| STORMHOLD-7 | 217.19 → 227.45 | 4 → 4 | 1,060 → 963 | **0/0 → 2/10** |
| GREENVALE-3 | 120.36 → 142.63 | 2 → 2 | 812 → 797 | 0/0 → 0/0 |
| IRONMOOR-9 | 205.80 → 182.63 | 3 → 2 | 1,100 → 1,049 | 0/0 → 0/0 |
| **World** | **1,042.20 → 1,065.68** | **16 → 15** | **5,014 → 4,920** | **0/0 → 2/10** |

- **Where the bad years land.** All 10 deaths are STORMHOLD-7's, the seed that carried 35 in the grain-only world; the other four finish famine-free. GREENVALE-3 ends with six living settlements instead of eight and 797 people, its smallest count of the recent builds — the reduced kitchen bites hardest there, and it is the one seed that lost settlements in this pass.
- **Honest reading.** The two famines are the point, not a failure: the second kitchen is a buffer, not a shield, and 0.07 is the setting where a poor grain year still buries someone. Pushing lower buys more famines and a smaller world; pushing higher removes them entirely. There is no setting measured that gives *more* famines than grain alone, which is as it should be for an added food source.
- **Verification.** `node build.js` twice identical at `359f4bd514f9f3fe142f27ccda43d078`; the built script compiles. `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN` (STORMHOLD-7 now records 2 famines and 10 dead); `node test/famine.js` passes (1 famine, 2 of hunger, 7 of outright starvation, 105 before and 97 after); `node test/panels.js` passes. The 13.31 section above is superseded in its dial value only; its measurement stands as the row this pass compares against. Not verified: the page in a browser. No interface code changed.

## Foundation 13.33 — a second harvest as a good, bad years on both, and weather town by town

Three changes and a long tuning pass. The first thing the pass found was a bug in its own first draft.

**Food is a commodity again.** `s.produce` is a real store — roots, meat, fish and the herds — grown once a year from the ground around a town, eaten before the grain, spoiled at `GRAIN.produceSpoil = .55` a year against grain's .90, capped at `GRAIN.produceDays = 60` days of need, and traded on a barter line that sells above five days' worth and buys under fifteen. A region can now move its second harvest to the town whose grain year failed, which a buffer each town had to grow alone could never do.

**Both harvests fail locally.** `s.harvestRust` (10% of town-years, quality × 0.30) and `s.secondaryBlight` (14%, quality × 0.30) are per-settlement draws. A famine has shapes now, and its history entry records both harvest percentages, so a rust year, a blight year and a year where both failed read differently in the chronicle.

**Weather varies town by town.** Grain quality is 65% the regional `w.seasonQuality` and 35% a local draw, so a bad year can fall on two towns and leave the next standing — the first time a neighbour's surplus, a caravan and a migration have anywhere to go.

**The bug the probe found.** The first draft harvested on `seasonDay === 60`, and `seasonDay` is `w.day % 90`: every town took four second harvests a year. The tuning done on that draft (five famines, nine dead, 4,903 people) was measuring four times the crop. It is fixed to `w.day % 365 === 60`, and every number below was re-measured after the fix.

**Tuned**, each row a full century on five seeds with the annual harvest:

| Config (crop / store / rust rate @ yield) | Famines / dead | Population | Tools |
|---|---|---|---|
| 0.12 / 45d / 10% @0.30 | 2/85 | 4,827 | 1,118.85 |
| 0.14 / 45d / 8% @0.35 | 0/0 | 4,960 | 1,018.79 |
| 0.13 / 45d / 9% @0.32 | 0/0 | 4,847 | 1,050.73 |
| **0.12 / 60d / 10% @0.30 — shipped** | **4/24** | **4,619** | **993.23** |
| 0.14 / 60d / 10% @0.30 | 2/84 | 4,772 | 1,120.80 |
| 0.14 / 90d / 10% @0.30 | 1/98 | 4,834 | 1,091.00 |
| 0.13 / 60d / 9% @0.31 | 0/0 | 5,126 | 1,097.43 |

Measured at year 100, all five seeds, *13.32 → 13.33*:

| Seed | Tools | Smithies | Population | Famines / dead |
|---|---|---|---|---|
| ETERNAL-001 | 231.66 → 195.12 | 4 → 4 | 952 → 805 | 0/0 → 0/0 |
| ASHEN-42 | 281.31 → 270.91 | 3 → 3 | 1,159 → 1,092 | 0/0 → **2/7** |
| STORMHOLD-7 | 227.45 → 247.54 | 4 → 4 | 963 → 1,026 | 2/10 → 0/0 |
| GREENVALE-3 | 142.63 → 102.48 | 2 → 2 | 797 → 753 | 0/0 → 0/0 |
| IRONMOOR-9 | 182.63 → 177.18 | 2 → 2 | 1,049 → 943 | 0/0 → **2/17** |
| **World** | **1,065.68 → 993.23** | **15 → 15** | **4,920 → 4,619** | **2/10 → 4/24** |

- **Two of the three aims are met and one is missed.** Famines survive (four, on two seeds) and the dead are well under 35 (24). The world is **4,619, 275 short of 4,894 (5.6%)**, and tools give up 72 against 13.32. That is the honest trade: with a true annual second harvest, the food that used to hold the population at 4,900 now keeps famines alive instead.
- **The dial is a knife edge.** 0.13 crop with 9% rust gives **no famine at all** and 5,126 people; 0.12 with 10% gives four famines and 4,619. A one-point change in either dial flips the outcome, which is why the shipped values are the measured row and not an interpolation.
- **ASHEN-42's mass-mortality famine is the real remaining fault.** Whenever rust reaches that seed's large town, the famine runs a season and buries 84–98 — at 45, 60 and 90 days of second store alike. No buffer setting shortened it. That is a relief, evacuation or relief-timing fault, not a crop dial, and it is the next target.
- **The UI now says it.** The settlement overview separates grain from the second store; the economy tab gives days of roots, meat and fish and both years' quality ("the gardens failed this year", "the harvest was lost to rust"); the world panel counts the second store on its own as well as inside food stores.

**Verification.** `node build.js` twice identical at `5c6677223b6b8de5b3f696eb61ebf44f`; the built script compiles. `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN`; `node test/famine.js` passes (1 famine, 2 of hunger, 7 of outright starvation, 106 before and 97 after); `node test/panels.js` passes (six views, five settlement tabs, chronicle). Not verified: the page in a browser — the new lines are rendered by the panel test but were not looked at.

## Foundation 13.34 — famine is a harvest judgement, and the messenger rides before anyone starves

The 13.33 famine was a run of ten hungry days. That made it a symptom of the granary rather than a judgement about the year, and it put the town in famine after the hunger had already begun. It is now decided once, at the harvest, from the year itself.

**The rule.** On the day the year's crop is in, a town weighs what it holds plus what its fields and its second kitchen can still grow against what its people must eat before the next harvest — `s.famineOutlook`. Below one, it is in famine. Nothing else declares one: not a hungry week, not a granary that dipped, not a poor season on its own. A town whose stores are empty but whose land and hands are sound is hungry, not in famine, and it eats again at the next harvest.

**What follows a declaration**, in this order:

1. **A messenger.** The nearest town with grain above its comfort line and a trader to sell it is asked, within forty tiles. The famine town pays in tools and worked timber; a town with nothing to give is still fed, and the record says which it was. The purchase is real grain out of the donor's store.
2. **If nobody will sell, the healthiest leave.** Residents of working age with health of 55 or more go to the nearest town with food and housing room, up to a third of the town. They are the ones who can travel.
3. **The rest stay.** Children, elders and the sick remain; hunger drains them daily, and the weekly toll now takes the **sickest first, whatever their age** — the people who could not leave. Those who last until the next harvest are counted and recover.

**Measured**, a century on five seeds, *13.33 → 13.34*:

| Seed | Tools | Population | Famines declared / dead |
|---|---|---|---|
| ETERNAL-001 | 195.12 → 197.69 | 805 → 816 | 0/0 → 24/0 |
| ASHEN-42 | 270.91 → 329.68 | 1,092 → 1,290 | 2/7 → 55/0 |
| STORMHOLD-7 | 247.54 → 239.03 | 1,026 → 948 | 0/0 → 38/0 |
| GREENVALE-3 | 102.48 → 144.43 | 753 → 912 | 0/0 → 33/0 |
| IRONMOOR-9 | 177.18 → 261.24 | 943 → 1,081 | 2/17 → 32/0 |
| **World** | **993.23 → 1,172.07** | **4,619 → 5,047** | **4/24 → 182/0** |

- **All three aims are met this time.** Famines are declared (182 across five centuries and eight towns — one lean year per town every twenty-two years), no one dies of them (0, against a limit of 35), and the world is **5,047, above the 4,894 line** the previous pass missed by 275. Tools rise 179 and smithies 15 → 17.
- **Zero famine deaths is the rule working, not the rule idling.** Every declared famine found grain within forty tiles and bought it, so no town reached the point of burying its people. The mortality and the emigration are exercised in `test/famine.js`, where the region is held short and the one neighbour with grain has no traders to sell it.
- **The knife edge is gone.** 13.33 flipped between four famines and none on a single point of rust; 13.34's famines come from the year's arithmetic, and the population no longer has to be traded against them.

**Verification.** `node build.js` twice identical at `4855197a63d2e689476ce27b62be0eb0`. `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN`. `node test/famine.js` passes: one famine declared at day 425 (a harvest day, `day % 365 === 60`), 37 days long, 21 dead of hunger and 7 of outright starvation, 106 → 57 with 21 leaving for the neighbour that held grain, and a clean end when relief arrives. `node test/panels.js` passes. Not verified: the page in a browser.

## Foundation 13.35 — the towns with a workshop and no hammer
The order book of 13.27 gave every workshop a list of standing orders, and the last line on it is tools. That line was active only where a smithy stands, so a town with a workshop, a mine, craftspeople and a shelf of iron bars but no forge had nothing to do with any of it. It hammered planks and charcoal and owned not one hammer itself.

Whether a town ever raised a forge comes down to sixty loads of stone, and stone is only earned by a mining town with a seam of it within a few tiles. That is a coin flip decided at world generation, not a judgement about the town. On the merged world GREENVALE-3 still shows it plainly at year 100: two forges hold the seed's whole stock of 144 tools between them, while Aermar (122 residents, two craftspeople, six bars of iron in store) and Urgruk (98 residents, seven bars), Maplehaven and Tansyfoot own none at all, and have owned none for a century. A town that cannot raise a forge is not a town that cannot work iron; it is a town that cannot work masonry.

Now the tools line is active for any workshop, with a standing order for replacement rather than growth: without a forge, the line wants exactly the tools its own hands wear out — the same wear figure the pool gap is measured against — and a hand makes tools at the forge's own rate. A smithy adds the pool gap on top and, through the smelter, the bars. So a workshop town holds its rack instead of running it down to nothing, and a forge town still builds one up and sells the surplus into the region through its caravans.

Year 100, five seeds (tools, smithies, roads, paved, living towns, famines declared / deaths): ETERNAL-001 228, 4, 415, 14/15, 6, 27 / 0 · ASHEN-42 325, 3, 485, 27/28, 8, 51 / 1 · STORMHOLD-7 276, 4, 625, 28/28, 8, 44 / 0 · GREENVALE-3 **209**, 2, 526, 28/28, 8, 31 / 0 · IRONMOOR-9 266, 4, 448, 27/28, 8, 49 / 0. GREENVALE-3 was the seed that kept 30 tools with a single forge in 13.20 and 144 here before this change; it now keeps 209 across all eight towns. Famine is untouched as a judgement — every seed still declares between twenty-seven and fifty-one of them — because nothing here changes a harvest, a granary or a price.

The world is not the same world it was before the change: a town that keeps its tools works its seams harder, smelts more bars and orders more charcoal, and a century amplifies that. Populations move by a few per cent either way (ETERNAL-001 grows to 883 and loses one of its seven towns, STORMHOLD-7 gains a hundred and eleven residents and forty-six more tiles of road). This section is measured on the merged tree, which is why the whole table above was recorded again.

## Foundation 13.36 — stone is under every town, so every town can quarry it

13.35 taught a workshop with no forge to keep its own rack, which stopped the tools running to nothing but left the cause standing: a town could be founded where not one stone tile lay inside its whole neighbourhood. A throwaway probe of the five seeds at generation found **3–5 of every seed's eight towns with no stone in reach at all**, 4–6 with no ore, and 4–5 with neither. Siting scores farmland, fresh water and woodland only — stone was never a criterion. And the only thing in the world that quarries stone was the mine, which required an ore seam, so a town that had stone but no ore could not work it either.

**Two changes.** Every site is now guaranteed at least one outcrop within its own five-tile neighbourhood: where none is there, one is placed on the highest reachable ground, preferring hills, mountain, peak and steppe. And a mine no longer requires iron or copper — a town with stone and no ore opens the same working as a quarry, and its miners staff it. Starting stone carries a floor of 12 loads, so even a nineteen-resident hamlet can afford the quarry (8 stone and 5 wood) on the day it is founded rather than waiting for a caravan that has no reason to come.

Measured at year 100, all five seeds, *13.35 → 13.36*:

| Seed | Tools | Smithies | Population | Famines / dead | Roads | Grain wasted |
|---|---|---|---|---|---|---|
| ETERNAL-001 | 227.77 → 266.73 | 4 → 7 | 883 → 934 | 27/0 → 20/0 | 415 → 448 | 704,425 → 723,695 |
| ASHEN-42 | 324.92 → 385.46 | 3 → 8 | 1,201 → 1,349 | 51/1 → 48/0 | 485 → 512 | 1,589,603 → 2,552,352 |
| STORMHOLD-7 | 276.31 → 276.56 | 4 → 6 | 1,059 → 1,076 | 44/0 → 37/0 | 625 → 606 | 1,587,818 → 1,690,800 |
| GREENVALE-3 | 209.09 → 231.04 | 2 → 5 | 891 → 784 | 31/0 → 48/0 | 526 → 536 | 2,611,466 → 2,287,083 |
| IRONMOOR-9 | 266.00 → 248.06 | 4 → 7 | 1,067 → 802 | 49/0 → 36/0 | 448 → 448 | 1,151,502 → 702,368 |
| **World** | **1,304.09 → 1,407.85** | **17 → 33** | **5,101 → 4,945** | **202/1 → 189/0** | **2,499 → 2,550** | **7,644,814 → 7,956,298** |

- **The lottery is gone.** Forges nearly double, 17 → 33 across the forty towns, and the world holds 104 more tools with 156 fewer people. A town with a mine, a workshop and a shelf of bars no longer sits bare-handed because the ground under it was farmland. Seven towns still end the century without a smithy, but that is now a choice measured against other masonry, not an accident of where the seed put them.
- **Population is not monotone, and the loss is real.** ASHEN-42 gains 148 residents and ETERNAL-001 51, while GREENVALE-3 gives up 107 and IRONMOOR-9 **265 (25%)**. The quarry takes hands from the fields and the roads take the stone the forge wanted; a century compounds both. This pass buys tools, not people, and the table says so seed by seed rather than on average.
- **Famine is untouched as a rule and still shifts.** Declarations fall 202 → 189 and ASHEN-42's single famine death goes to none, so no seed now buries anyone of hunger. That is 13.34's messenger doing its work on a slightly different world, not a change to the famine.
- **ASHEN-42 takes a town for the first time** (towns taken 0 → 1, wars 1 → 3, battles 10 → 18). More masonry means more roads and more crowns meeting at the end of them. It is recorded, not tuned.
- **13.35's rack is kept.** A workshop without a forge still holds exactly the wear its own hands cause. It is now a fallback for the years between founding and the quarry's first sixty loads, rather than the cure for a fault in the ground.
- **What is still bad.** Grain overflow is larger than before (7.96M against 7.64M across the five seeds) and there is still no store that keeps a good year against a bad one.

**Verification.** `node build.js` twice identical at `5e32b28146f5b0deffbed81e954f5bbe`, and the built script compiles. `node test/sim.js` passes all five seeds against the re-recorded `GOLDEN`, run in two batches. `node test/famine.js` needed one change: the largest town now keeps a second kitchen, and a grain-only failure fed its people for the whole famine, so the scenario holds the second harvest at zero as well — a total crop failure, which is what its comment always described — and passes (1 famine, 37 days, 3 of hunger, 0 outright starvation, 100 residents before and 72 after). `node test/panels.js` passes. Not verified: the page in a browser, and the new "Quarryable stone at every site" generation check has not been seen rendered.

## Foundation 13.37 — every settlement keeps its own register

A settlement page could say how many births and deaths it had had, and nothing more: the dead were still sitting in the household list as person objects, births were a counter, and neither carried a date anyone could read. Each settlement now keeps two lists — a birth register and a death register — written with a year and a name at the moment the event happens, and a sixth tab on the settlement panel shows them.

**Why they are written rather than derived.** The obvious implementation reads the household list back: everyone alive has an age, so a birth year is the current year minus that age. That is wrong twice over here. A resident who migrates takes their person object to the receiving town, so a derived register would hand their birth to the town they moved to and lose it from the town they were born in; and a dead resident's age stops advancing, so their birth year would drift with the calendar instead of staying put. So the simulation writes the entry where the event happens: `markDead(s,p)` stamps the day and unshifts `{day, name}` onto `s.deathRegister`, and the birth block does the same for `s.birthRegister`. Seven death paths call the helper — wildlife, fever, battle, famine, starvation, old age and natural causes — and there is one place that creates people.

**The page.** A sixth tab, Register, between Residents and Chronicle: a count line, then Birth register and Death register, newest first, each entry reading "Year 12 · Name". Each list shows its most recent 250 entries with a line saying how many earlier ones are not listed, so a long run cannot push a thousand rows into the panel on every repaint. The founders have no birth entry — the register opens with the region — and the tab says so.

**Measured, ETERNAL-001 at year 100.** 1,168 births and 622 deaths across the seven living towns. Every death register reconciles exactly with that settlement's death counters (622 = 622 region-wide) and every birth register matches its town's `births` counter. The registers cost 81 KB of the world's 2.04 MB, against 1.96 MB before. The five-seed table is untouched, because no RNG call was added: ETERNAL-001 still reads roads 448, paved 21/21, smithies 7, tools 267, population 934, famines 20/0.

**Verification.** `node build.js` twice identical at `db95f5e943899ebc810e57c8405a8683`. `node test/panels.js` passes with the tab count raised to six and a new block asserting both lists are newest-first, dated inside the run, and that every counted death has an entry — the check that would catch a future death path which forgets to write one. `node test/famine.js` passes unchanged, and `node test/sim.js ETERNAL-001` matches `GOLDEN`. Not verified: the page in a browser — the tab, its two lists and the 250-entry note were read as HTML strings, not seen on screen.

## Foundation 13.38 — kingdoms drawn from their towns, and a key that cannot lie

The map had drifted away from the world it draws, in both directions. The key listed thirteen things and was wrong about several: **steppe, tundra and swamp** are generated and painted but had no swatch, and **peak** is a paler terrain than mountain yet shared its entry. **Roads were not in the key at all**, though 448 tiles of them are laid by year 100 on ETERNAL-001, and paved versus dirt track — tracked per route and counted in the stats — was invisible. "Realm claim" was a single blue swatch for a layer tinted in each crown's own colour. "Caravan route" showed the bright followed-route gold, which is the exception; the normal state is twenty-four faint routes with one lit. Marker size means settlement kind and the key never said so.

Worse was what the map itself got wrong. **An abandoned town was drawn exactly like a living one** — same filled marker, same ring — so a site at zero residents looked inhabited. And the claim tint never read the crowns' member lists: it recomputed, per tile, the nearest capital within eighteen tiles at 13% alpha, a second and independent answer to "whose land is this" that could disagree with who actually answers to whom, and that painted a realm's outlying ground as nobody's.

**Territory now follows member towns.** Each living town claims the five-tile neighbourhood the simulation already uses for its resources, in its crown's colour at 45% alpha, with a 2px border in the crown's colour over a dark under-line only where two crowns meet, and a 2px dark line where a realm meets land nobody holds; where two crowns' ground overlaps, the nearer town's crown holds the tile. Water belongs to nobody and land no town reaches stays unclaimed. Crown capitals carry a ring in the crown's colour and the crown's name. The owners buffer is cached and rebuilt only when the crowns, their colours or the towns' allegiance and position change.

**Four combinable layers**, buttons under the map: Terrain and Crowns on by default, Resources and Pressure off. Resources marks ore seams as a rimmed orange pip and stone as a small grey speck (fertile soil is left to its terrain colour, which already shows it); Pressure marks famine (red), shortage (amber), fever (violet ring) and a contested town (dashed ring in the rival crown's colour). With Terrain off the ground is drawn flat so the other layers read against it. An abandoned town is always drawn open with a cross through it, whichever layers are on, because that is a fact about the town rather than an overlay.

**Zoom and names.** +/−/reset at 1×, 2× and 3× with drag to pan, clamped so the map cannot be dragged off its own edge. Screen-to-tile mapping now unwinds CSS scaling, zoom and pan together, and a drag suppresses the click that would otherwise re-select whatever was under the finger. Towns and cities are named at any zoom, hamlets and abandoned sites at 2× and above, crown names at their capitals.

**The key is generated from the same state the map draws**, so a colour cannot drift from its meaning: terrain including the three missing terrains and peak, marker sizes and the capital and abandoned rings, dirt and paved roads, caravan and followed-route lines, ore and stone, one entry per crown with its name and town count, then the four pressure marks. It is rebuilt only when the crowns change. The trade-off is that the key is now built by script: if the page's script fails there is no key at all, where the old one at least existed and was wrong.

**The map remains a view.** Territory is derived and cached, layers and zoom live outside the world, and nothing here writes state: `node test/sim.js ETERNAL-001` still matches `GOLDEN` exactly (roads 448, paved 21/21, smithies 7, tools 267, population 934, famines 20/0).

**The readability pass, seen in a browser.** The first cut was rendered at 1280×1000 through the preview host and judged from screenshots at 1× and 2× with Crowns, Resources and Pressure on. Four faults were visible and fixed: labels had no contrast and the capital's town name collided with its own crown's name (both now use a dark halo, and a capital keeps only its crown's name); the resource layer drew 394 pips across the map and read as speckle (fertile pips removed, stone reduced to a small speck, ore kept rimmed); roads were a row of 2×2 specks (now bands joining each neighbouring road tile, so they read as lines); and the crown tint was there but too weak to see under terrain (raised to 45%, borders given a dark under-line, and an unclaimed-land edge added). A canvas pixel probe settled the tint question rather than the eye: forest at 66,104,71 read 83,128,120 under the blue crown and 98,81,65 under the salmon one. The One-× view still needs Terrain switched off to read kingdoms at a glance, which is now what the Crowns view is for: with terrain off, the ground is flat and the two realms are unmistakable.

**Verification.** `node build.js` twice identical at `f681bf683a697151ed6f9123eee88556` (rebuilt after the readability pass). `node test/panels.js` passes, including a new block that checks the territory array is one entry per tile, claims no water, puts every living town on its own crown's ground, keeps every claimed tile within five tiles of a town of that crown, that layers toggle without advancing the world, that zoom clamps at 3× and resets, and that the key names every terrain added, both road kinds, abandoned and capital markers, and every crown by name. `node test/famine.js` passes. Screenshots kept at `artifacts/map-1x.png`, `artifacts/map-2x.png` and `artifacts/map-crowns.png`; the drag was exercised with real pointer input at 2× (pan 71,46 with no accidental re-selection).

## Foundation 13.39 — the pressure marks, seen at last, and a version on the page

The pressure layer shipped in 13.38 without ever having been looked at: on ETERNAL-001 at day 1501 nothing was in famine or shortage, so its marks had never drawn once. Forcing the state in the page — a famine on Gold's Haven, a food shortage on Elm's Bastion, a fever on Droggash and a contested claim on Fennelmeadow, set directly on the settlements rather than simulated until a real famine arrived — and screenshotting at 1× and 2× showed why that mattered.

**The marks were invisible, and one never drew at all.** Pressure was a 3px pip beside the marker with a thin ring for fever: at 1× on a busy map the pips disappeared. They are now rings around the town, spaced so none of them touches the gold selection ring: famine is a solid 3px red ring, shortage a dashed amber ring, fever a dotted violet ring, and a contested town a dashed ring in the rival crown's colour, at +9, +12 and +15 pixels outside the marker. Shape carries the meaning as well as colour, which is also what makes a selected town's shortage readable — the first cut put an amber ring 2px outside the gold selection ring and the two merged into one gold blob.

**A real bug: the contested ring had never drawn from real state.** A contested town stores the rival crown's **id** (`sim.js:809` maps the rival realms to `r.id`), but the map read `.colour` off that entry, which is `undefined` on a string. The only contested ring that ever appeared was the one I had forced as a realm object. `contestedRealm()` now resolves an id or an object, and `test/panels.js` asserts that a town marked contested by id resolves back to its crown's colour.

**The version on the page.** The title and header still said Foundation 13.1 and the footer 13.3, four years of foundations behind the code. All three now read 13.39.

One thing worth knowing when forcing state for a screenshot: the stat grid is only repainted by a render, so a forced famine shows on the map while the panel still claims none until the next render (play then pause does it without advancing a day). And a forced famine ends on the very next day, because 13.34's messenger ships grain at the first declaration — that is the famine rule working, not a display fault.

**Verification.** `node build.js` twice identical at `2ffbc13638d52c1d6531a85d231258ac`. `node test/panels.js` passes with the new contested assertion. Screenshots: `artifacts/pressure-1x.png` (all four states on one map), `artifacts/pressure-2x.png` (famine ring on the selected town, contested dashes on the capital), `artifacts/pressure-shortage-2x.png` (gold selection, amber dashes, salmon contested dashes, all distinct). The fever ring was checked at 1× only; it was not centred for a 2× shot.

## Foundation 13.40 — the pressure rings, read again with fresh eyes

**Reviewed, not rewritten.** The block that draws the four pressure rings repeated the same seven canvas calls for each state — colour, width, dash, path, arc, stroke, then a dash reset that the solid famine ring never did — and carried a `famine`/`shortage` pair of locals where the `else if` guard already said the same thing. It is now one local `ring(gap,colour,width,dash)` called four times: fourteen lines to six, one place that clears the dash, and nothing left set for the next town's marker.

**One thing that was not simplification.** The key labelled the contested ring as a fixed salmon, but the map has always drawn it in the *rival crown's* colour, so the swatch named a colour the layer never paints. That entry now reads "Contested, in the rival crown colour". Nothing else in the drawing changed: radii +9/+12/+15, famine solid 3px, shortage dashed amber, fever dotted violet, contested dashed in the rival's colour, selection ring inside at +3.5.

**Verification.** This pass touches only drawing. `node build.js` twice identical at `22a988366a3b44b5c79c2e8a0eedea22`, `node test/panels.js` and `node test/famine.js` pass, and `node test/sim.js ETERNAL-001` still matches `GOLDEN` exactly (roads 448, paved 21/21, smithies 7, tools 267, population 934, famines 20/0). The rings were not re-screenshotted: their geometry and colours are the ones 13.39 verified in `artifacts/pressure-1x.png`, `pressure-2x.png` and `pressure-shortage-2x.png`.

## Measurement harness — five seeds at years 10, 50 and 100

**Why it exists.** `node test/sim.js` is the gate: it runs a seed for a century and compares eleven numbers against `GOLDEN`. That is the right shape for refusing a bad pass and the wrong shape for judging one — it costs two minutes a seed, it reads one seed at a time, and it only looks at the end. Every five-seed balance table in this document was produced by hand-run probes, which is why so few passes were measured twice.

**What it does.** `node test/measure.js` runs the five recorded seeds and prints a table at each checkpoint — population, living towns, tools, smithies, granaries, road tiles, paved routes, famines and famine deaths, towns currently hungry, in shortage, fevered and contested, wars and battles, war deaths, realms. Three checkpoints cost no more than one: a seed advances once to year 100 and the metrics are read on the way, so a half-century answer is a mid-run reading rather than a second run.

```
node test/measure.js                 measure, then diff against test/measure-baseline.json
node test/measure.js --record        accept what is measured now as the new baseline
node test/measure.js --upto=10       stop after year 10 — about a tenth of the work
node test/measure.js ASHEN-42        one seed
```

**Cost, measured on a two-core machine.** One seed to year 100 is 73 s; two at a time 106–126 s; all five at year 10 is 31 s. The pool is now `min(3, cores)` because the first attempt at three at a time on two cores was killed by a five-minute shell limit before it printed anything — oversubscribing cost more wall clock than pairing the seeds. On a normal machine the whole five-seed run should come in around four minutes; here it was recorded two or three seeds at a time, which is why `--record` merges per seed per checkpoint rather than rewriting the file.

**It agrees with the gate.** Every year-100 row reproduces `GOLDEN` exactly: ETERNAL-001 934 people, 266.7 tools, 448 road tiles, 7 smithies, 9 granaries, 20 famines and 0 famine deaths; ASHEN-42 1,349 / 385.5 / 512 / 8 / 10 / 48 / 0; STORMHOLD-7 1,076 / 276.6 / 606 / 6 / 10 / 37 / 0; GREENVALE-3 784 / 231.0 / 536 / 5 / 8 / 48 / 0; IRONMOOR-9 802 / 248.1 / 448 / 7 / 9 / 36 / 0. Nothing in this pass touches the simulation.

**Two things it shows already.** The pressure layer does light up from real state, not only from the states I forced for the 13.39 screenshots: one town is hungry at year 50 on ETERNAL-001 and at year 50 on GREENVALE-3 and IRONMOOR-9, and ETERNAL-001 carries three fevered towns at year 100. And no seed is in food *shortage* at any of the three checkpoints — every town either covers its grain or is already declared hungry. That is a snapshot answer, not a census: a shortage lasting days between checkpoints is invisible here, which is the next thing this instrument should count.

## Foundation 13.41 — the pressure layer counted, not photographed

**The gap this closes.** The harness could say what was true on three days. On ETERNAL-001 at year 100 that meant "three towns have fever" and "no town is in shortage", and nothing about whether those states appear for a week or a generation, or whether the amber ring had ever drawn at all outside a screenshot I forced by hand. Pressure is a rate, and three snapshots cannot measure a rate.

**What it counts.** Every simulated day, each occupied settlement is asked the same four questions the map asks it — famine, shortage, fever, contested — and the answers are summed as **settlement-days**: one settlement, one day. The snapshots stay as they were; the new columns sit underneath them and are reported per window (0→10, 10→50, 50→100), derived by subtracting consecutive checkpoints so a full run does not triple-count its first decade. Abandoned ground is outside the denominator and cannot be in a state. Famine is counted before shortage, exactly as `draw()` rings a town, so no settlement-day is counted twice and each tally says what the layer would have shown that day.

**How it steps.** `advance(n)` renders once after the loop, so stepping it 36,500 times to sample every day would mean 36,500 renders — more wall clock than the century itself. `simulateDay` is now exported on `window.__ashesDebug` and the per-seed worker calls it directly. Rendering cannot change the world, and the proof is the same check as before: every year-100 row still equals `GOLDEN` on all five seeds.

**The census** (five seeds, occupied settlement-days, with the share of occupied settlement-days in brackets):

| window | occupied | famine | shortage | fever | contested |
| --- | --- | --- | --- | --- | --- |
| 0→10 | 142,723 | 3,034 (2.1%) | 0 | 4,972 (3.5%) | 47,450 (33.2%) |
| 10→50 | 569,400 | 11,990 (2.1%) | 69 (0.01%) | 37,832 (6.6%) | 189,800 (33.3%) |
| 50→100 | 711,750 | 44,126 (6.2%) | 0 | 76,826 (10.8%) | 237,250 (33.3%) |
| all | 1,423,873 | 59,150 (4.2%) | 69 | 119,630 (8.4%) | 474,500 (33.3%) |

**The shortage ring is effectively dead.** Sixty-nine settlement-days in a five-seed century — 0.005% of occupied settlement-days — every one of them on GREENVALE-3 between years 10 and 50; no other seed produced a single day of shortage that was not already a declared famine. This is not the sampling artefact the snapshots could not rule out. A shortage that runs on is promoted to famine by the ten-day rule, and the harvest judgement declares famine before a town ever spends long in the amber state, so what the player sees is the red ring or nothing. The amber ring is drawn and reachable; it is nearly unreachable in practice.

**Famine and fever both climb, sharply.** Famine holds about 2.1% of occupied settlement-days through the first half-century and then triples to 6.2% in the second; fever goes 3.5% → 6.6% → 10.8%. Whatever the pressure layer is for, it earns its keep late: by years 50–100 one occupied settlement-day in sixteen is a famine day somewhere, and one in nine is a fever day.

**Contested is a place, not an event.** It reads 33.2%, 33.3%, 33.3% — one town in three in every window. `markContested` recomputes the rival-radius rule once a year, and the same one to four towns stay inside a rival's reach, so the ring does not flicker: it is on from founding. A reader who saw only the snapshot column would think "four contested towns" was a moment; it is the permanent geography of the seed.

**Seeds differ by a factor of seven on famine.** In 50→100 ETERNAL-001 spends 1.3% of its occupied settlement-days in famine against GREENVALE-3's 8.6% (1,826 against 12,495 settlement-days), and in 10→50 IRONMOOR-9 spends 4.3% against ETERNAL-001's 0.9%. A single-seed reading of this layer is not a reading of the layer.

**Cost.** A day-at-a-time tally is a few million trivial comparisons and does not show up: one seed to year 100 took 65 s here and all five took 238 s at a pool of two on this two-core box, against 73 s and roughly the same for the snapshot-only version. `test/measure-baseline.json` grew from 6,543 to 8,430 bytes and from 21 to 26 fields per checkpoint, so a balance pass that changes how often pressure fires shows up in the drift diff as, for instance, `year 50 · ETERNAL-001 · famineDays: 1032 → 1180 (+148)`.

**Checks.** `node build.js` twice identical at `5f6563ad4e75c239e0e637574189e168`. `node test/sim.js ETERNAL-001` matches `GOLDEN` (roads 448, paved 21/21, smithies 7, tools 267, population 934, famines 20/0). `node test/panels.js` and `node test/famine.js` pass. All five seeds were recorded in one uninterrupted 238 s run, and a second year-10 run of ASHEN-42 and GREENVALE-3 reported "Every measured field matches", which now includes the five pressure fields — the tally is deterministic, not merely plausible. Not verified: the page in a browser (this pass touches one debug export and no drawing).

## Foundation 13.42 — the amber ring means short rations, not an empty bowl

**The question.** 13.41 counted 69 settlement-days of shortage across five centuries and 1,423,873 occupied settlement-days, every one of them on GREENVALE-3 between years 10 and 50. Was the ten-day promotion rule swallowing the state, or the harvest declaration?

**Neither, and the first of them no longer exists.** A day-at-a-time probe of GREENVALE-3 — the only seed that produced a shortage day at all — found no settlement-day that was both short and in famine: the two states never once overlapped, so the red ring was never hiding the amber one. The ten-day promotion from shortage to famine is not in the code either. It went when famine became a harvest judgement (`w.day%365===60` with `famineOutlook<1`), and the block that remains pays the mortality of a famine already declared. The comment above it still described the promotion, so the comment now describes what the code does.

**What swallows the state is the trigger.** `isFoodShort` asks whether today's bowl came up short, not whether the town is short of food. Over that seed's 10→50 window the bowl was empty on 45 settlement-days out of 116,800 (0.04%); a grain shipment arrived on about 4% of days; 22% of days sat inside a harvest window; the store was under fifteen days of cover on 0.1% of days. A town reaches the amber state only in the day or two before a harvest, and the flag then decays by one a day — which is exactly how 69 arose: 37 onsets, a few days of tail on each.

**The change.** Short rations is now a state the simulation owns: `s.rationDays` counts consecutive days a living settlement holds under `GRAIN.pressure` — 45 days of grain plus the second kitchen — and resets to zero the day it recovers. That is the same line the town already uses when it asks a neighbour for grain, so the amber ring now says what that rule is doing: no neighbour answered, or the answer was capped at `GRAIN.emergencyShipment`. The empty-bowl test is untouched and keeps its own job — health drain, famine mortality and the outright starvation deaths stay keyed to it — and the map, the stat grid and the harness all read the ring from the ration state. Two log lines move with it: going onto short rations is recorded once per run, and the old weekly "food shortage" line now says plainly that the town has nothing left to eat.

**Measured, before and after** (five seeds, settlement-days; famine still counted before shortage, as the map rings them):

| window | occupied | famine | shortage 13.41 | shortage 13.42 |
| --- | --- | --- | --- | --- |
| 0→10 | 142,723 | 3,034 | 0 | 4,775 (3.3%) |
| 10→50 | 569,400 | 11,990 | 69 | 7,567 (1.3%) |
| 50→100 | 711,750 | 44,126 | 0 | 6,265 (0.9%) |
| all | 1,423,873 | 59,150 | 69 (0.005%) | 18,607 (1.3%) |

Every seed now produces the state in every window: 3,541 settlement-days on ETERNAL-001, 4,847 on ASHEN-42, 2,427 on STORMHOLD-7, 4,059 on GREENVALE-3 and 3,733 on IRONMOOR-9. The ring is still the rarest of the four — famine holds 4.2% of occupied settlement-days and fever 8.4% — but it is now the state it claims to be, a town running its store down, rather than one bad evening repeated a few times a century.

**One thing the probe found that this pass does not fix.** On GREENVALE-3 every famine settlement-day in all three windows (211, 2,087 and 12,495) was a day the town held more than thirty days of food. Famine is the annual outlook — can this town grow its own year? — so its red ring is drawn over towns that are not hungry. That is the same kind of naming fault the amber ring had, and it is a separate pass rather than something to fold into this one.

**Checks.** `node build.js` twice identical at `98c65d3101b391b54c2fa9728377a502`. `node test/sim.js ETERNAL-001` matches `GOLDEN` exactly — roads 448, paved 21/21, smithies 7, tools 267, population 934, famines 20/0 — so nothing in the simulation moved; the new field is written by the day and read only by the map and the instrument. `node test/panels.js` and `node test/famine.js` pass. All five seeds were re-recorded in three batches (92 s, 93 s, 69 s at a pool of two on this two-core box), and a repeat year-10 run of ASHEN-42 and GREENVALE-3 reports "Every measured field matches", so the new tally is deterministic. Not verified: the page in a browser. The new predicate is exercised by the harness on all five seeds; the drawing itself was not looked at.

## Foundation 13.43 — the rations state reviewed, and the famine ring renamed for what it measures

**The review.** Reading 13.42 again, three things went. The rationing test read `foodCover` twice and hid its log gate inside the branch; it is now one read, one condition, one log line. `GRAIN.harvestCycle` was defined and never read, and `famineDaysTotal` was incremented and never read — both are gone. `famineEndedDay` was written in two places and read in none, so it is gone too; the end of a shortfall is already written into the settlement's history with its day. The state itself stands: `rationDays` counts consecutive days under the pressure line, and nothing 13.42 measured moves.

**The famine ring, counted.** The 13.42 note said the red ring draws over towns holding more than thirty days of food. A probe over two full centuries puts a number on it, and the number is worse than the note. Famine settlement-days by food cover (grain plus the second kitchen): GREENVALE-3 14,793 days — under 60 days of cover 479, 60–90 11,991, 90–180 2,249, above 180 74; ETERNAL-001 3,079 days — under 60 68, 60–90 2,577, 90–180 434. On neither seed was a single declared day under 45 days of cover, a day of short rations, or a day the town ate short. Declarations follow the same shape: 48 on GREENVALE-3 (4 at 60–90 days of cover, 43 at 90–180, 1 above) and 20 on ETERNAL-001 (6 at 60–90, 14 at 90–180), none below 60.

**So "make famine mean hunger" would delete the state.** Across 17,872 declared settlement-days on the two seeds, not one was a day of short rations or of an empty bowl; a rule that drew the ring only when the town was hungry would draw it never. What the state measures is the year: at the harvest check a town adds what it holds to what its fields will grow and compares that with what its people eat before the next harvest. A town can hold four months of grain and still fail that test, because its fields cannot carry it. That is a harvest shortfall — dependence on grain from elsewhere — and not a famine.

**The rename.** Every player-facing use now says **harvest shortfall**: the map key, the settlement pill ("Harvest shortfall, 37 days"), the stat grid ("Harvest shortfalls / deaths"), the chronicle header, the Economy tab, and the four event strings — declared, ended, ended with the site, and the messenger that rides to a town "which cannot feed itself". Deaths keep their own language: a resident who starves now "dies of hunger", and the shortfall's death counter still counts only deaths inside a declaration and only on days the town ate short. The ring keeps its radius and colour; what changed is its weight, below.

**The two rings swapped weight.** The strong mark was on the wrong state. A harvest shortfall is a projection about the year — 0 of 17,872 declared settlement-days were hungry, and most sat over towns holding two to six months of grain — while short rations is the nearer thing: the store under 45 days of cover and no neighbour answering. So the solid 3px ring is now the amber short-rations mark, and the harvest shortfall takes the dashed 2px line. They still draw at the same +9 radius, one at a time, and short rations now wins that choice because it is the more urgent state. The map key's two swatches were swapped with them, so the legend still shows what the map draws.

**Why the identifiers still say famine.** Renaming `famineDays`, `famineOutlook`, `famineCount`, `world.famines`, `declareFamine` and the `deathCause` string would touch the famine scenario test, the death causes and every exported world for no player-visible gain. The comment at the declaration now states what the state measures, that the identifiers are historical, and that the interface does not use the word; a mechanical rename of the internals is its own pass if it is wanted.

**The numbers are unchanged.** This pass renames and deletes dead state; it does not move the world. Year 10 is identical to 13.42 on all five seeds (famine 3,034, shortage 4,775, fever 4,972, contested 47,450 settlement-days), and `node test/sim.js ETERNAL-001` still matches `GOLDEN` exactly — roads 448, paved 21/21, smithies 7, tools 267, population 934, famines 20/0. No baseline was re-recorded, because nothing moved.

**Checks.** `node build.js` twice identical at `65c82a968408bfbfb940dc0b84e91a54` before the ring swap and at `82219cf31d7c0df3c94a339ed7e6f52b` after it. `node test/panels.js` and `node test/famine.js` pass — the scenario now asserts that the end is written as "the harvest shortfall ends", which is the string the rename changed. `node test/measure.js --upto=10` reports "Every measured field matches test/measure-baseline.json". The swap is drawing only: no simulation field moved, so `GOLDEN` and the baseline stand. Not verified: the page in a browser. The renamed key, pill and panel strings and the new ring weights were not looked at on screen.

## Foundation 13.44 — years in the barter ledger, and an Economy tab that can be scanned

**Two presentation faults, both named from the page.** The barter ledger stamped every deal `Day 2535`, a raw simulation day, while the rest of the interface reads the world's calendar — a business says "built Year 1, day 15" and the register says "Year 4". A deal now reads `Year 7, day 345`, the same `fmtDay` the Land tab and the settlement pill already use.

**The Economy tab was three paragraphs of numbers.** Every figure was correct and none of them could be found twice. It is now built from labelled blocks: a **Barter indices** grid of seven stat cards with the scarcity note beneath it; **Food** as three cards (days of grain in store, granary capacity with the granary count, days of roots, meat and fish) followed by one line for the two harvest judgements and the shortfall line; **People and goods moved** as six cards, with the year-boundary note beneath; **Race life stages** as a single line; and **Recent price movements** as one row per movement — date and resource on the first line, index and stock beneath — instead of eight lines split by `<br>`. Every fact the old tab held is still there — nothing was dropped, and nothing new is computed.

**Seen in the column, before the push.** The page was opened in a 320–390 px column, which is where these two panels are read. The ledger reads `Year 2, day 25 · Gold's Haven gives 3 stone ⇄ Fennelmeadow gives 2 planks`, with the reference line and button beneath, and wraps at the gaps rather than mid-figure. The Economy tab's cards hold at 320 px with no label cut off. The price history was the one real fault: as a four-column table it kept its numbers but at 360 px every date wrapped onto two lines and the index split from its arrow — `0.83 →` ended a line, `0.98` began the next — which read worse than the `<br>` list it replaced. It is now one row per movement with the date and resource above and `Index 0.83 → 0.98 · Stock 3.3` below, intact from 320 px upward. No panel overflows its column at 320, 340, 360 or 390 px (the document's scroll width equals the viewport at each, and no cell is clipped). Not checked: widths above 420 px, and the Follow route button was never pressed.

**Checks.** `node build.js` twice identical at `77f46a8c3a100ec6d9aa5264aeb98f04`. `node test/panels.js` passes, which renders all six settlement tabs including this one and asserts none is empty. `node test/sim.js ETERNAL-001` matches `GOLDEN` and `node test/measure.js --upto=10` matches the baseline: this pass touches rendering and no simulation state.

## Foundation 13.45 — the Land tab reads as a list, not a paragraph

**Finding.** The Land tab was the last two paragraphs in the settlement panel, and both were dot-separated runs. Fennelmeadow after eight years has eleven businesses, so "Local businesses" became a single block in which "Granary" appears three times and the middle of the list cannot be found twice; the ground was one line of `Forest (33 nearby tiles) · …` that also read `Stone (1 nearby tiles)`. The one place the tab did say something useful — which businesses were there at founding and which were built later — was buried as the repeated parenthetical `(existing infrastructure)`.

**Change.** The ground is now a grid of stat cards under the label "Tiles within five of the walls" — the count prominent, the resource underneath — the same card the Economy tab uses for its barter indices, and the plural fault is gone because the number and the noun are no longer glued together. The businesses are split by the distinction the old wording already made, using the same test the data already carries (`constructedDay` absent for the six a town is founded with, present for every one raised since): **Stood at founding** lists the opening businesses as one row each, **Raised since** gives each later building its name with `Built Year 4, day 255` beneath it. Founding names lose the repeated `(existing infrastructure)`, dates keep the calendar `fmtDay` the rest of the page uses, and both halves gained an empty state. No fact was dropped, nothing new is derived, and no simulation field was read that the tab did not already read.

**Seen in the column.** Fennelmeadow on ETERNAL-001 after 3,000 days, in the right-hand column at 360 px (291 px panel) and 320 px (251 px): seven cards in two columns of 62 px each, eleven business rows (founding rows 35 px, dated rows 53 px), every section label on one line at both widths (14 px), and no descendant wider than its box. The document's scroll width equals the viewport at both widths, so nothing pushes the column sideways. The tab is 938 px tall and scrolls with the panel, as the other tabs do. At 1250 px the cards fall back to three per row. Not checked: widths between 420 and 1250 px, the other five settlement tabs after this change, and the Follow route button was not pressed.

**Checks.** `node build.js` twice identical at `befe0f8c486429fcfe863c50df838d42`; `node --check` on the shipped script clean; `node test/panels.js` passes (it renders all six tabs and fails if one is empty); `node test/sim.js ETERNAL-001` still matches `GOLDEN` (448 · 21/21 · 7 · 267 · 934 · 20/0). Presentation only, so `GOLDEN` and `test/measure-baseline.json` stand and the baseline was not re-run.

## Foundation 13.46 — the remaining tabs and ledgers read in a 250 px column

**What was looked at.** The four settlement tabs left after Economy and Land — Residents, Register, Chronicle, Overview — and the six record views, opened in the right-hand column on ETERNAL-001 after 3,000 days. Each was measured rather than eyeballed: every element's `scrollWidth` against its `clientWidth`, and the document's against the viewport, at 320 px (251 px panel), 360 px (291 px) and a spot check at 1250 px.

**The Residents tab was a five-column table.** It needed 363 px, so in a 291 px column `Health` sat behind a horizontal scrollbar, and a two-line name made its row taller than its neighbours. A resident is now one row — name, then `Halfling · logger · age 45 · health 100` beneath — the same `.logitem` row the Land tab's businesses use. It was the page's last `<table>`, so the shell's `.tablewrap`, `table`, `th, td` and `td.num` rules went with it.

**Two record views were wider than their column.** A crown card in Realms & war was 306 px wide inside a 234 px column: the header could not shrink, because a `white-space:nowrap` pill sat beside the name, and the two-column job grid could not hold `War weariness`. The header now wraps, so the pill takes its own line under the crown's name, and `.jobgrid` and `.popgrid` size their columns from a minimum instead of a fixed count — `repeat(auto-fit,minmax(120px,1fr))` and `minmax(78px,1fr)`. That gives two columns where two fit and one where they do not, which also ended the Settlements view's cut labels: the job grid there was 2 × 101 px at 320 and clipped `Craftspeople` by 22 px, and the three-column population grid clipped `Residents` and `Pre-working age`, which now wrap inside their cells instead.

**The trade ledger, one side per line.** The exchange was a single sentence, so it broke as `Fennelmeadow gives 7 cut` / `stone ⇄ Ysilthas gives 13 roots and fish` — the quantity split across the break and the arrow left dangling at the end of a line, the same fault the price history had in 13.44. The date now heads each row, each town's side of the deal is its own line with `⇄` opening the second, and the reference values and Follow route button stay beneath. Nothing was dropped from the row.

**Three more faults in the same column.** The two filter selects were cut to `All resourc` and `All settlem` at 320 px, so `.controls` now sizes its columns from 150 px and the pair stacks in the narrow column — the map panel's seed and size fields stack with them. The Overview's cumulative food line `707062 / 658318 / 22236` wrapped with its slashes stranded at the ends of lines, and is now three cards, one number each, like the rest of the tab. And every record summary could start a line with a bare `·`: the summaries are assembled with a non-breaking separator, so a dot stays with the word before it and a break can only fall after it.

**One fault found that was not about wrapping.** The Event log opened empty: its filter started on `'all'`, which no button offers and no branch of `renderLog` matches, so the view showed "No emigration events recorded yet" with none of its three tabs pressed. It starts on Births now, which is the first tab and marks itself pressed.

**Seen in the column.** At 320 px nothing overflows its box on any of the six tabs or six record views, and the document's scroll width equals the viewport (305 against 320). At 360 px the only element wider than its box is one three-digit job label overflowing 2 px into the grid's 7 px gap, which cuts nothing; at 1250 px nothing overflows at all. The Residents rows are 53 px at both widths, the Register rows 35 px, the trade rows 4 lines plus the button. Screenshots: `artifacts/residents-320-b.png`, `residents-360-b.png`, `register-320-b.png`, `chronicle-320-b.png`, `overview-320-c.png`, `realms-320-b.png`, `settlements-320-b.png`, `trade-320-c.png`, `trade-360-c.png`, `migration-320-b.png`, `trade-1250-c.png`. Not checked: widths between 420 and 1250 px, and the Follow route button was still never pressed.

**Checks.** `node build.js` twice identical at `9ab1260bb45f71fc0135ae738ba54fba`; `node --check` on the extracted shipped script clean; `node test/panels.js` passes, which renders all six tabs and all six record views and fails if one is empty; `node test/sim.js ETERNAL-001` still matches `GOLDEN` — 448 roads · 21/21 paved · 7 smithies · 267 tools · 934 population · 20/0 harvest shortfalls · 2 realms · 1 war · 10 battles · 18 war deaths. No simulation code changed, so `GOLDEN` and `test/measure-baseline.json` stand and the baseline was not re-run.

**Left as it was.** The migration and relocation lists stamp rows with the raw simulation day (`Day 2970`) while the trade ledger, register and chronicle read the calendar; that is a wording change rather than a layout one, and is offered rather than made.
