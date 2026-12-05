// Five-seed regression for the shipped page. Each seed runs 100 years in its own
// process, then its roads, smithies, tools, population and politics are checked
// against the table below (recorded in QA_REPORT.md).
//
//   node build.js && node test/sim.js
//
// A seed takes a few minutes, and three at a time is what a modest machine keeps up
// with, so pass seed names to run a subset in two batches:
//
//   node test/sim.js ETERNAL-001 ASHEN-42 STORMHOLD-7
//   node test/sim.js GREENVALE-3 IRONMOOR-9
//
// test/lib/harness.js loads index.html itself in a Node VM with a small DOM stub,
// so this measures the file the player opens, not a copy of it.
const path = require('path');
const { fork } = require('child_process');

const DAYS = 36500;
const SIZE = 64;
const SEEDS = ['ETERNAL-001', 'ASHEN-42', 'STORMHOLD-7', 'GREENVALE-3', 'IRONMOOR-9'];
const GOLDEN = {
  'ETERNAL-001':  { roadTiles: 448, routes: 21, paved: 21, smithies: 7, tools: 266.73, population: 934, living: 7, realms: 2, wars: 1, townsTaken: 0, battles: 10, warDeaths: 18, contested: 1, granaries: 9, famines: 20, famineDeaths: 0, foodWasted: 723695 },
  'ASHEN-42':     { roadTiles: 512, routes: 28, paved: 28, smithies: 8, tools: 385.46, population: 1349, living: 8, realms: 2, wars: 3, townsTaken: 1, battles: 18, warDeaths: 36, contested: 4, granaries: 10, famines: 48, famineDeaths: 0, foodWasted: 2552352 },
  'STORMHOLD-7':  { roadTiles: 606, routes: 28, paved: 28, smithies: 6, tools: 276.56, population: 1076, living: 8, realms: 2, wars: 0, townsTaken: 0, battles: 0, warDeaths: 0, contested: 2, granaries: 10, famines: 37, famineDeaths: 0, foodWasted: 1690800 },
  'GREENVALE-3':  { roadTiles: 536, routes: 28, paved: 28, smithies: 5, tools: 231.04, population: 784, living: 8, realms: 2, wars: 0, townsTaken: 0, battles: 0, warDeaths: 0, contested: 2, granaries: 8, famines: 48, famineDeaths: 0, foodWasted: 2287083 },
  'IRONMOOR-9':   { roadTiles: 448, routes: 28, paved: 28, smithies: 7, tools: 248.06, population: 802, living: 8, realms: 2, wars: 4, townsTaken: 0, battles: 18, warDeaths: 42, contested: 4, granaries: 9, famines: 36, famineDeaths: 0, foodWasted: 702368 }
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
  eq('living settlements', row.living, want.living);
  eq('realms', row.realms, want.realms);
  eq('wars declared', row.wars, want.wars);
  eq('towns taken', row.townsTaken, want.townsTaken);
  eq('battles', row.battles, want.battles);
  eq('war deaths', row.warDeaths, want.warDeaths);
  eq('contested', row.contested, want.contested);
  eq('granaries', row.granaries, want.granaries);
  eq('famines', row.famines, want.famines);
  eq('famine deaths', row.famineDeaths, want.famineDeaths);
  for (const f of row.realmChecks) fails.push('realm invariant: ' + f);
  for (const f of row.famineChecks) fails.push('food invariant: ' + f);
  if (Math.abs(row.tools - want.tools) > 0.6) fails.push(`tools: ${row.tools.toFixed(2)}, expected ${want.tools} ±0.6`);
  if (Math.abs(row.foodWasted - want.foodWasted) > want.foodWasted * 0.005) fails.push(`grain overflowed: ${row.foodWasted}, expected ${want.foodWasted} ±0.5%`);
  if (row.pavedWater !== 0) fails.push(`paved water routes: ${row.pavedWater}, expected none`);
  if (row.paved > row.routes) fails.push(`paved ${row.paved} exceeds routes ${row.routes}`);
  return fails;
}

// Three at a time: five hundred-year runs in parallel starve each other of CPU.
const POOL = 3;
async function runAll(seeds) {
  const rows = [];
  const queue = seeds.slice();
  const workers = Array.from({ length: Math.min(POOL, queue.length) }, async () => {
    while (queue.length) rows.push(await measure(queue.shift()));
  });
  await Promise.all(workers);
  return rows.sort((a, b) => seeds.indexOf(a.seed) - seeds.indexOf(b.seed));
}

(async () => {
  const seeds = process.argv.slice(2).length ? process.argv.slice(2) : SEEDS;
  const unknown = seeds.filter(s => !GOLDEN[s]);
  if (unknown.length) { console.log('unknown seed(s): ' + unknown.join(', ')); process.exit(2); }
  const rows = await runAll(seeds);
  let failed = 0;
  for (const row of rows) {
    const fails = check(row);
    const detail = row.error ? '' : ` · roads ${row.roadTiles} · paved ${row.paved}/${row.routes} · smithies ${row.smithies} · tools ${row.tools.toFixed(0)} · pop ${row.population} · granaries ${row.granaries} · famines ${row.famines}/${row.famineDeaths} · realms ${row.realms} · wars ${row.wars} · towns taken ${row.townsTaken} · battles ${row.battles} · war deaths ${row.warDeaths}`;
    if (fails.length) {
      failed++;
      console.log(`FAIL ${row.seed}${detail}`);
      for (const f of fails) console.log('  ' + f);
    } else {
      console.log(`ok   ${row.seed}${detail}`);
    }
  }
  console.log(failed ? `\n${failed} of ${rows.length} seeds drifted from the recorded table.` : `\nAll ${rows.length} seeds match the recorded table.`);
  process.exit(failed ? 1 : 0);
})();
