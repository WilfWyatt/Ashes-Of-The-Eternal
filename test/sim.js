// Five-seed regression for the shipped page. Each seed runs 100 years in its own
// process, then its roads, smithies, tools and population are checked against the
// table in QA_REPORT.md. Slow by nature (a few minutes); run it by hand:
//
//   node build.js && node test/sim.js
//
// test/lib/harness.js loads index.html itself in a Node VM with a small DOM stub,
// so this measures the file the player opens, not a copy of it.
const path = require('path');
const { fork } = require('child_process');

const DAYS = 36500;
const SIZE = 64;
const SEEDS = ['ETERNAL-001', 'ASHEN-42', 'STORMHOLD-7', 'GREENVALE-3', 'IRONMOOR-9'];
const GOLDEN = {
  'ETERNAL-001': { roadTiles: 354, routes: 21, paved: 19, smithies: 4, tools: 292.5, population: 872 },
  'ASHEN-42':    { roadTiles: 508, routes: 28, paved: 28, smithies: 2, tools: 141.8, population: 1519 },
  'STORMHOLD-7': { roadTiles: 523, routes: 28, paved: 28, smithies: 4, tools: 262.4, population: 953 },
  'GREENVALE-3': { roadTiles: 423, routes: 28, paved: 26, smithies: 2, tools: 123.5, population: 794 },
  'IRONMOOR-9':  { roadTiles: 373, routes: 28, paved: 26, smithies: 3, tools: 178.2, population: 976 }
};

function measure(seed) {
  return new Promise(resolve => {
    const child = fork(path.join(__dirname, 'lib', 'one-seed.js'), [seed, String(SIZE), String(DAYS)], { silent: true });
    let out = '';
    child.stdout.on('data', d => out += d);
    child.on('exit', code => {
      if (code !== 0) return resolve({ seed, error: 'exited with ' + code });
      try { resolve(JSON.parse(out)); } catch(e) { resolve({ seed, error: 'unreadable output: ' + out.trim() }); }
    });
  });
}

function check(row) {
  const want = GOLDEN[row.seed];
  const fails = [];
  const eq = (name, got, expect) => { if (got !== expect) fails.push(`${name}: ${got}, expected ${expect}`); };
  if (row.error) return [row.error];
  eq('day', row.day, DAYS + 1);
  eq('road tiles', row.roadTiles, want.roadTiles);
  eq('routes', row.routes, want.routes);
  eq('paved routes', row.paved, want.paved);
  eq('smithies', row.smithies, want.smithies);
  eq('population', row.population, want.population);
  if (Math.abs(row.tools - want.tools) > 0.6) fails.push(`tools: ${row.tools.toFixed(2)}, expected ${want.tools} ±0.6`);
  if (row.pavedWater !== 0) fails.push(`paved water routes: ${row.pavedWater}, expected none`);
  if (row.paved > row.routes) fails.push(`paved ${row.paved} exceeds routes ${row.routes}`);
  return fails;
}

(async () => {
  const rows = (await Promise.all(SEEDS.map(measure)))
    .sort((a, b) => SEEDS.indexOf(a.seed) - SEEDS.indexOf(b.seed));
  let failed = 0;
  for (const row of rows) {
    const fails = check(row);
    const detail = row.error ? '' : ` · roads ${row.roadTiles} · paved ${row.paved}/${row.routes} · smithies ${row.smithies} · tools ${row.tools.toFixed(0)} · pop ${row.population}`;
    if (fails.length) {
      failed++;
      console.log(`FAIL ${row.seed}${detail}`);
      for (const f of fails) console.log('  ' + f);
    } else {
      console.log(`ok   ${row.seed}${detail}`);
    }
  }
  console.log(failed ? `\n${failed} of ${SEEDS.length} seeds drifted from the recorded table.` : `\nAll ${SEEDS.length} seeds match the recorded table.`);
  process.exit(failed ? 1 : 0);
})();
