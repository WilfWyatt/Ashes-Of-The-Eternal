// One seed in its own process, sampled at each checkpoint and tallied every day, so years 10, 50
// and 100 cost one 100-year run rather than three.
//
// test/measure.js forks this per seed. The metric list is deliberately kept separate from
// one-seed.js: the golden test's numbers must not move when this list grows, and this list is
// meant to grow as balance questions change.
//
// The pressure tally is counted a day at a time because three snapshots cannot say how often a
// state occurs. `simulateDay` is stepped directly rather than through `advance`, which renders after
// the loop: 36,500 renders would cost more than the century itself, and drawing cannot change the
// world. The numbers are identical either way — test/measure.js's year-100 rows are still `GOLDEN`.
const { load } = require('./harness');

const seed = process.argv[2];
const size = Number(process.argv[3] || 64);
const checkpoints = (process.argv[4] || '10,50,100').split(',').map(Number).sort((a, b) => a - b);

const sim = load();
sim.document.getElementById('seed').value = seed;
sim.document.getElementById('size').value = String(size);
sim.debug.regenerate();

// Settlement-days: one settlement for one day. Abandoned ground is outside the denominator and
// cannot be in a state. Famine excludes shortage exactly as the map draws it — `draw()` rings a
// famine town in famine and only reaches the shortage ring when famine is absent — so no
// settlement-day is counted twice and each tally says what the layer would have shown that day.
// Fever and contested are independent of both and can stack with them, as their rings do.
const pressure = { occupiedDays: 0, famineDays: 0, shortageDays: 0, feverDays: 0, contestedDays: 0 };
function tally(w) {
  for (const s of w.settlements) {
    if (s.abandoned) continue;
    pressure.occupiedDays++;
    if ((s.famineDays || 0) > 0) pressure.famineDays++;
    else if ((s.rationDays || 0) > 0) pressure.shortageDays++;
    if ((s.epidemicDays || 0) > 0) pressure.feverDays++;
    if ((s.contestedBy || []).length) pressure.contestedDays++;
  }
}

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
    shortages: count(s => (s.rationDays || 0) > 0),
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
  while (elapsed < days(year)) { sim.debug.simulateDay(); elapsed++; tally(sim.world()); }
  out.checkpoints[year] = { ...sample(sim.world()), ...pressure };
}
process.stdout.write(JSON.stringify(out) + '\n');
