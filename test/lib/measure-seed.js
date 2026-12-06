// One seed in its own process, sampled at each checkpoint instead of only at the end, so
// years 10, 50 and 100 cost one 100-year run rather than three.
//
// test/measure.js forks this per seed. The metric list is deliberately kept separate from
// one-seed.js: the golden test's numbers must not move when this list grows, and this list is
// meant to grow as balance questions change.
const { load } = require('./harness');

const seed = process.argv[2];
const size = Number(process.argv[3] || 64);
const checkpoints = (process.argv[4] || '10,50,100').split(',').map(Number).sort((a, b) => a - b);

const sim = load();
sim.document.getElementById('seed').value = seed;
sim.document.getElementById('size').value = String(size);
sim.debug.regenerate();

function sample(w) {
  const routes = w.routes || [];
  const living = w.settlements.filter(s => s.people.some(p => p.alive));
  const count = pred => w.settlements.filter(pred).length;
  const held = kind => w.settlements.reduce((a, s) => a + (s.businesses || []).filter(b => b.kind === kind).length, 0);
  return {
    day: w.day,
    population: w.settlements.reduce((a, s) => a + s.population, 0),
    living: living.length,
    abandoned: w.settlements.length - living.length,
    tools: Number(w.settlements.reduce((a, s) => a + (Number(s.tools) || 0), 0).toFixed(2)),
    smithies: held('blacksmith'),
    granaries: held('granary'),
    roadTiles: w.tiles.filter(t => t.road).length,
    routes: routes.length,
    paved: routes.filter(r => r.paved).length,
    famines: w.famines || 0,
    famineDeaths: w.famineDeaths || 0,
    shortages: count(s => s.foodShortageDays > 0),
    hunger: count(s => (s.famineDays || 0) > 0),
    fever: count(s => (s.epidemicDays || 0) > 0),
    wars: w.warsDeclared || 0,
    battles: (w.realms || []).reduce((a, r) => a + (r.battles || 0), 0),
    warDeaths: w.warDeaths || 0,
    contested: count(s => (s.contestedBy || []).length),
    realms: (w.realms || []).length,
    foodWasted: Math.round(w.settlements.reduce((a, s) => a + (s.foodWasted || 0), 0))
  };
}

const days = y => y * 365;
const out = { seed, checkpoints: {} };
let elapsed = 0;
for (const year of checkpoints) {
  sim.debug.advance(days(year) - elapsed);
  elapsed = days(year);
  out.checkpoints[year] = sample(sim.world());
}
process.stdout.write(JSON.stringify(out) + '\n');
