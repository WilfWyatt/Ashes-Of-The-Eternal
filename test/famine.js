// Forced-famine scenario. The five hundred-year seeds never run out of grain — the world's
// harvests and its barter network keep every town above famine — so the famine path is exercised
// directly here: one settlement is held at zero grain and watched.
//
//   node build.js && node test/famine.js
const assert = require('assert');
const { load } = require('./lib/harness');

const sim = load();
sim.document.getElementById('seed').value = 'ETERNAL-001';
sim.document.getElementById('size').value = '64';
sim.debug.regenerate();
const w = sim.debug.getWorld();
sim.debug.advance(400);

const town = w.settlements.filter(s => s.population >= 40).sort((a, b) => b.population - a.population)[0];
assert(town, 'no settlement large enough to test with');
// A neighbour with room and grain, but nobody to sell it: the emigration case, not the trade case.
const receiver = w.settlements.filter(s => s !== town && s.population < s.housingCapacity && s.population >= 20).sort((a, b) => b.population - a.population)[0];
assert(receiver, 'no settlement has room to receive the healthiest');
const before = town.people.filter(p => p.alive).length;
const weakOf = p => {
  const rp = sim.debug.raceProfile(p.race);
  return p.age < rp.workStart || p.age > rp.workEnd;
};

// Sixty days without a grain store: long enough to cross the ten-day famine threshold.
// A market town with a trader can now buy grain on the day its store empties, which is what the
  // barter network is for; with that in place a town held at zero grain imported its way out and
  // never reached the famine path. This scenario is about the famine itself, so the town is left
  // without a market for the sixty days it is held without grain, and trades again afterwards.
  const marketBack = town.businesses.slice();
  town.businesses = town.businesses.filter(b => b.kind !== 'market');
  // The whole region is held at zero grain, not just the one town: weather here is regional, and a
  // lone empty granary is simply refilled by its neighbours' shipping. A regional failure is the
  // famine the game actually models.
  for (let i = 0; i < 60; i++) {
  // An empty granary alone is no longer a famine: a town with land and hands grows again at the next
  // harvest. The scenario is a failure the town cannot work its way out of — no stores and no crop.
  for (const s of w.settlements) {
    s.food = s === receiver ? s.population * 2 * 200 : 0;
    // The second harvest is held at zero as well: gardens and herds are a crop, and a year whose
    // grain failed but whose roots did not is a hungry year the town can survive, which is not the
    // failure this scenario is written for. The largest town now keeps a kitchen of its own, so a
    // grain-only failure fed its people for the whole famine and nobody starved.
    s.produce = 0;
    // The daily sweep reassigns farmers, so the shortfall has to be made in the fields: one hand in
    // five is left on the land, which is too few to grow a year's food and too many to starve the
    // town outright. That is a famine of the shape the rule is written for.
    let i = 0;
    for (const p of s.people) if (p.alive) p.occupation = i++ % 5 === 0 ? 'farmer' : 'labourer';
  }
  town.traders = 0;
  // The neighbour has grain but no traders, so the messenger cannot buy any of it. That is the case
  // the rule is written for: food exists, but not for sale — so the healthiest leave for it.
  receiver.traders = 0;
  sim.debug.advance(1);
}

town.businesses = marketBack;
const dead = town.people.filter(p => !p.alive);
const famineDead = dead.filter(p => p.deathCause === 'famine');
const starved = dead.filter(p => p.deathCause !== 'famine' && /starv/i.test(String(p.deathCause || 'starved')));
console.log(`famine on ${town.name}: declared ${town.famineCount} time(s), clock ${town.famineDays} days, ${town.famineDeaths} of hunger, ${starved.length} died of outright starvation, produce held at ${Math.floor(town.produce || 0)}`);
assert(town.famineCount >= 1, 'no famine was declared after sixty days without grain');
assert(town.famineStartedDay % 365 === 60, `the famine was declared on day ${town.famineStartedDay}, not at a harvest check`);
assert(town.famineDeaths > 0, 'nobody died in the famine');
assert(famineDead.length === town.famineDeaths, `recorded ${town.famineDeaths} famine deaths but ${famineDead.length} residents carry that cause`);
// This scenario is total: no stores, no hands on the land, no relief. It should bury most of the
// town rather than all of it, and every death it records should carry the famine's name.
assert(famineDead.length > 0 && famineDead.length < before, `the famine took ${famineDead.length} of ${before} residents`);
assert(town.famineDeaths <= before, 'more famine deaths than residents');
assert(town.famineDeaths <= town.starvationDeaths, 'famine deaths exceed the settlement starvation total');
assert(w.famineDeaths === w.settlements.reduce((a, s) => a + (s.famineDeaths || 0), 0), 'world famine deaths disagree with the settlements');

// Grain arrives: the famine should end and the settlement should record it.
const famineDays = town.famineDays;
for (let i = 0; i < 90 && town.famineDays; i++) {
  town.food = Math.max(town.food, town.population * 40);
  sim.debug.advance(1);
}
console.log(`after relief: ${town.famineDays ? 'still running after 90 days' : 'ended'}; recorded ${famineDays} days and ${town.famineDeaths} dead`);
assert(town.famineDays === 0, 'the famine did not end when grain arrived');
assert(town.history.some(h => /shortfall ends/.test(h)), 'the end of the harvest shortfall was not recorded in the settlement history');
const survivors = town.people.filter(p => p.alive).length;
assert(survivors < before, 'the famine cost no residents at all');
assert(town.emigrants > 0, 'nobody left the famine town for the neighbour that had grain');
assert(survivors > 0, 'the famine emptied the town: the scenario is meant to be survivable');
console.log(`ok   ${before} residents before, ${survivors} after`);
