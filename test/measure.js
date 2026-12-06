// Measurement harness: five recorded seeds, sampled at years 10, 50 and 100, in one run each.
//
//   node build.js                    (the harness measures the built index.html)
//   node test/measure.js             measure, then diff against test/measure-baseline.json
//   node test/measure.js --record    accept what is measured now as the new baseline
//   node test/measure.js --upto=10   stop after year 10 — roughly a tenth of the work
//   node test/measure.js ASHEN-42 ETERNAL-001
//
// This is the cheap instrument, not the gate. test/sim.js still holds the exact year-100 table
// (`GOLDEN`) and the invariants; this prints the curve that produced it, so a balance pass can be
// judged at the halfway point instead of only at the end, and its cost can be read off a diff.
//
// A checkpoint costs nothing extra: the seed advances once to year 100 and the metrics are read
// at each checkpoint on the way, so five seeds stay one 100-year run each rather than three.
// Sampling at year 10 is therefore the cheap check — a tenth of the wall clock for the first
// decade of every seed — and year 100 is the expensive one.
//
// The snapshot columns say what was true on three days. The pressure table below them counts
// settlement-days instead, so a shortage that lasted a fortnight between checkpoints is visible
// rather than being missed by all three samples.
const path = require('path');
const fs = require('fs');
const { fork } = require('child_process');

const BASELINE = path.join(__dirname, 'measure-baseline.json');
const SEEDS = ['ETERNAL-001', 'ASHEN-42', 'STORMHOLD-7', 'GREENVALE-3', 'IRONMOOR-9'];
const SIZE = 64;
// Three at a time at most, and never more than the machine has cores: oversubscribing a two-core
// box cost more wall clock than running the seeds one after another.
const POOL = Math.max(1, Math.min(3, require('os').cpus().length));
const ALL_YEARS = [10, 50, 100];

// Display order and labels. Every key here is also recorded in the baseline, whether or not it is
// printed, so a metric can be inspected in the JSON before it earns a column.
const COLUMNS = [
  ['seed', r => r.seed],
  ['pop', r => r.population],
  ['live', r => r.living],
  ['tools', r => r.tools.toFixed(1)],
  ['smith', r => r.smithies],
  ['gran', r => r.granaries],
  ['roads', r => r.roadTiles],
  ['paved', r => `${r.paved}/${r.routes}`],
  ['famines', r => `${r.famines}/${r.famineDeaths}`],
  ['hungry', r => r.hunger],
  ['short', r => r.shortages],
  ['fever', r => r.fever],
  ['wars', r => `${r.wars}/${r.battles}`],
  ['dead', r => r.warDeaths],
  ['cont', r => r.contested],
  ['realms', r => r.realms]
];
const ADDITIVE = ['population', 'living', 'abandoned', 'tools', 'smithies', 'granaries', 'roadTiles', 'routes', 'paved', 'famines', 'famineDeaths', 'shortages', 'hunger', 'fever', 'wars', 'battles', 'warDeaths', 'contested', 'foodWasted'];

function measure(seed, years) {
  return new Promise(resolve => {
    const child = fork(path.join(__dirname, 'lib', 'measure-seed.js'), [seed, String(SIZE), years.join(',')], { silent: true });
    let out = '', err = '';
    child.stdout.on('data', d => out += d);
    child.stderr.on('data', d => err += d);
    child.on('exit', code => {
      if (code !== 0) return resolve({ seed, error: `exited with ${code}${err ? ': ' + err.trim().split('\n')[0] : ''}` });
      try { resolve(JSON.parse(out)); } catch (e) { resolve({ seed, error: 'unreadable output: ' + out.trim().slice(-200) }); }
    });
  });
}

async function runAll(seeds, years) {
  const rows = [], queue = seeds.slice();
  const workers = Array.from({ length: Math.min(POOL, queue.length) }, async () => {
    while (queue.length) rows.push(await measure(queue.shift(), years));
  });
  await Promise.all(workers);
  return rows.sort((a, b) => seeds.indexOf(a.seed) - seeds.indexOf(b.seed));
}

function grid(head, body, total) {
  const all = total ? [...body, total] : body;
  const widths = head.map((h, i) => Math.max(h.length, ...all.map(r => r[i].length)));
  const line = cells => cells.map((c, i) => i === 0 ? c.padEnd(widths[i]) : c.padStart(widths[i])).join('  ').replace(/\s+$/, '');
  return [line(head), ...body.map(line), '─'.repeat(widths.reduce((a, w) => a + w + 2, -2)), ...(total ? [line(total)] : [])];
}

function table(rows) {
  const body = rows.map(r => COLUMNS.map(([name, get]) => String(get(r))));
  const total = ['total', ...COLUMNS.slice(1).map(([name]) => {
    if (name === 'realms') return '-';
    if (name === 'paved') return rows.reduce((a, r) => a + r.paved, 0) + '/' + rows.reduce((a, r) => a + r.routes, 0);
    if (name === 'famines') return rows.reduce((a, r) => a + r.famines, 0) + '/' + rows.reduce((a, r) => a + r.famineDeaths, 0);
    if (name === 'wars') return rows.reduce((a, r) => a + r.wars, 0) + '/' + rows.reduce((a, r) => a + r.battles, 0);
    if (name === 'tools') return rows.reduce((a, r) => a + r.tools, 0).toFixed(1);
    const key = { pop: 'population', live: 'living', smith: 'smithies', gran: 'granaries', roads: 'roadTiles', hungry: 'hunger', short: 'shortages', fever: 'fever', dead: 'warDeaths', cont: 'contested' }[name];
    return rows.reduce((a, r) => a + r[key], 0);
  })].map(String);
  return grid(COLUMNS.map(([head]) => head), body, total);
}

// Settlement-days per window. Derived by subtracting consecutive checkpoints, so a run with
// --upto=10 gives one window and a full run gives 0→10, 10→50 and 50→100 rather than three
// overlapping totals that would double-count the first decade.
const PRESSURE = [['famine', 'famineDays'], ['short', 'shortageDays'], ['fever', 'feverDays'], ['contest', 'contestedDays']];
const DAY_KEYS = ['occupiedDays', ...PRESSURE.map(([, key]) => key)];
const ZERO_DAYS = Object.fromEntries(DAY_KEYS.map(key => [key, 0]));

function pressureTable(rows, years) {
  const blocks = [];
  for (let i = 0; i < years.length; i++) {
    const year = years[i], before = i ? years[i - 1] : 0;
    const at = r => r.checkpoints[year] || ZERO_DAYS;
    const from = r => (before && r.checkpoints[before]) || ZERO_DAYS;
    const body = rows.map(r => [r.seed, `${before}→${year}`, ...DAY_KEYS.map(key => String(at(r)[key] - from(r)[key]))]);
    const sums = DAY_KEYS.map(key => String(rows.reduce((a, r) => a + at(r)[key] - from(r)[key], 0)));
    blocks.push(grid(['seed', 'window', 'occupied', ...PRESSURE.map(([head]) => head)], body, ['all seeds', `${before}→${year}`, ...sums]));
  }
  return blocks;
}

// A moved field is a fact about the pass, not a failure of it: the exit status is for a seed that
// could not be measured. test/sim.js is what refuses to pass when the year-100 table moves.
function drift(baseline, rows, years) {
  const moved = [];
  for (const r of rows) {
    const base = baseline.checkpoints?.[years]?.[r.seed];
    if (!base) { moved.push(`year ${years} · ${r.seed}: no baseline recorded`); continue; }
    for (const key of Object.keys(base)) {
      if (key === 'day' || key === 'seed') continue;
      const now = r.checkpoints[years][key];
      if (typeof base[key] === 'number') {
        const d = now - base[key];
        if (Math.abs(d) > 1e-6) moved.push(`year ${years} · ${r.seed} · ${key}: ${base[key]} → ${now} (${d > 0 ? '+' : ''}${Number(d.toFixed(2))})`);
      } else if (base[key] !== now) {
        moved.push(`year ${years} · ${r.seed} · ${key}: ${base[key]} → ${now}`);
      }
    }
  }
  return moved;
}

(async () => {
  const args = process.argv.slice(2);
  const record = args.includes('--record');
  const upto = Number((args.find(a => a.startsWith('--upto=')) || '--upto=100').split('=')[1]);
  const years = ALL_YEARS.filter(y => y <= upto);
  const seeds = args.filter(a => !a.startsWith('--'));
  if (!years.length) { console.log('--upto must be one of ' + ALL_YEARS.join(', ')); process.exit(2); }
  const unknown = seeds.filter(s => !SEEDS.includes(s));
  if (unknown.length) { console.log('unknown seed(s): ' + unknown.join(', ') + '\nknown seeds: ' + SEEDS.join(', ')); process.exit(2); }
  const chosen = seeds.length ? seeds : SEEDS;

  console.log(`Measuring ${chosen.length} seed${chosen.length === 1 ? '' : 's'} at year${years.length === 1 ? '' : 's'} ${years.join(', ')} — one run each.\n`);
  const started = Date.now();
  const rows = await runAll(chosen, years);
  const broken = rows.filter(r => r.error);

  for (const year of years) {
    const ok = rows.filter(r => !r.error);
    if (!ok.length) continue;
    const at = ok[0].checkpoints[year];
    console.log(`Year ${year} — day ${at.day}`);
    console.log(table(ok.map(r => ({ ...r.checkpoints[year], seed: r.seed }))).join('\n'));
    console.log('');
  }
  const measured = rows.filter(r => !r.error);
  if (measured.length) {
    console.log('Pressure — settlement-days between checkpoints (one settlement, one day; abandoned');
    console.log('ground excluded; famine counted before shortage, as the map rings them)\n');
    console.log(pressureTable(measured, years).map(block => block.join('\n')).join('\n\n') + '\n');
  }
  for (const r of broken) console.log(`FAIL ${r.seed}: ${r.error}`);

  let movedTotal = 0;
  if (!record) {
    if (!fs.existsSync(BASELINE)) {
      console.log('No baseline yet: run with --record to write test/measure-baseline.json.');
    } else {
      const baseline = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
      const moved = years.flatMap(year => drift(baseline, rows.filter(r => !r.error), year));
      movedTotal = moved.length;
      if (!moved.length) console.log('Every measured field matches test/measure-baseline.json.');
      else {
        console.log(`Moved from test/measure-baseline.json (${moved.length}):`);
        for (const m of moved) console.log('  ' + m);
        console.log('\n--record accepts these numbers as the new baseline.');
      }
    }
  } else {
    const baseline = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')) : { size: SIZE, checkpoints: {} };
    baseline.size = SIZE;
    for (const year of years) {
      // Merged per seed, not per year: recording one seed must not erase the other four.
      baseline.checkpoints[year] = baseline.checkpoints[year] || {};
      for (const r of rows.filter(r => !r.error)) baseline.checkpoints[year][r.seed] = r.checkpoints[year];
    }
    fs.writeFileSync(BASELINE, JSON.stringify(baseline, null, 1) + '\n');
    console.log(`Recorded ${years.join(', ')} for ${rows.filter(r => !r.error).length} seed(s) in test/measure-baseline.json.`);
  }

  console.log(`\n${((Date.now() - started) / 1000).toFixed(0)}s · ${chosen.length - broken.length}/${chosen.length} seeds measured${movedTotal ? ` · ${movedTotal} fields moved` : ''}.`);
  process.exit(broken.length ? 1 : 0);
})();
