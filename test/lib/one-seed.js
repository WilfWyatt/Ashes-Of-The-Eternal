// One seed in its own process: five of these run in parallel from test/sim.js.
const { runSeed } = require('./harness');
const seed = process.argv[2];
const size = Number(process.argv[3] || 64);
const days = Number(process.argv[4] || 36500);
const sim = runSeed(seed, size, days);
const w = sim.world();
const routes = w.routes || [];
const out = {
  seed,
  day: w.day,
  roadTiles: w.tiles.filter(t => t.road).length,
  routes: routes.length,
  paved: routes.filter(r => r.paved).length,
  pavedWater: routes.filter(r => r.paved && r.water).length,
  smithies: w.settlements.filter(s => (s.businesses || []).some(b => b.kind === 'blacksmith')).length,
  tools: w.settlements.reduce((a, s) => a + (Number(s.tools) || 0), 0),
  population: w.settlements.reduce((a, s) => a + s.population, 0)
};
process.stdout.write(JSON.stringify(out) + '\n');
