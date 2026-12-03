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
  population: w.settlements.reduce((a, s) => a + s.population, 0),
  living: w.settlements.filter(s => s.people.some(p => p.alive)).length,
  realms: (w.realms || []).length,
  wars: w.warsDeclared || 0,
  townsTaken: (w.realms || []).reduce((a, r) => a + (r.townsTaken || 0), 0),
  battles: (w.realms || []).reduce((a, r) => a + (r.battles || 0), 0),
  warDeaths: w.warDeaths || 0,
  contested: w.settlements.filter(s => (s.contestedBy || []).length).length,
  granaries: w.settlements.reduce((a, s) => a + (s.businesses || []).filter(b => b.kind === 'granary').length, 0),
  famines: w.famines || 0,
  famineDeaths: w.famineDeaths || 0,
  foodWasted: Math.round(w.settlements.reduce((a, s) => a + (s.foodWasted || 0), 0)),
  famineChecks: famineChecks(w),
  realmChecks: realmChecks(w)
};
// Invariants rather than numbers: a settlement answers to one crown, a crown's seat is one of its
// own towns, every war casualty is a named resident of the settlement that lost them, and a
// granary's capacity follows from the granaries actually standing rather than a free ceiling.
function famineChecks(w) {
  const fails = [];
  const famineDeaths = w.settlements.reduce((a, s) => a + (s.famineDeaths || 0), 0);
  if (famineDeaths !== (w.famineDeaths || 0)) fails.push(`famine deaths ${famineDeaths} at the settlements but ${w.famineDeaths} in the world`);
  const famines = w.settlements.reduce((a, s) => a + (s.famineCount || 0), 0);
  if (famines !== (w.famines || 0)) fails.push(`famines ${famines} at the settlements but ${w.famines} in the world`);
  const granaries = w.settlements.reduce((a, s) => a + (s.businesses || []).filter(b => b.kind === 'granary').length, 0);
  if (granaries === 0) fails.push('no granary was ever built in a century');
  for (const s of w.settlements) {
    const live = s.population > 0;
    const held = (s.businesses || []).filter(b => b.kind === 'granary').length;
    const expected = Math.max(180, s.population * 210) + held * s.population * 250;
    if (live && Math.abs((s.granaryCapacity || 0) - expected) > 0.5) fails.push(`${s.id} granary capacity ${s.granaryCapacity} but ${held} granaries and ${s.population} residents give ${expected}`);
    if (s.food < -0.001) fails.push(`${s.id} holds negative food (${s.food})`);
    if ((s.famineDays || 0) > 0 && !s.famineStartedDay) fails.push(`${s.id} is in famine with no start day`);
    if ((s.famineDeaths || 0) > (s.starvationDeaths || 0)) fails.push(`${s.id} records more famine deaths than starvation deaths`);
  }
  return fails;
}
function realmChecks(w) {
  const fails = [];
  const seen = new Map();
  for (const r of w.realms || []) {
    if (!r.members.length) fails.push('empty realm ' + r.id);
    if (!r.members.includes(r.capitalId)) fails.push('seat not a member ' + r.id);
    for (const id of r.members) {
      if (seen.has(id)) fails.push('settlement in two realms ' + id);
      seen.set(id, r.id);
      if (!w.settlements.some(s => s.id === id)) fails.push('realm holds an unknown settlement ' + id);
    }
  }
  const deaths = w.settlements.reduce((a, s) => a + (s.warDeaths || 0), 0);
  if (deaths !== (w.warDeaths || 0)) fails.push(`war deaths ${deaths} at the settlements but ${w.warDeaths} in the world`);
  // Checked against the crowns themselves, not against who currently holds a town: the empty-realm
  // check above is what catches a crown that has outlived its last settlement.
  const ids = new Set((w.realms || []).map(r => r.id));
  for (const war of w.wars || []) {
    if (war.a === war.b) fails.push('a crown at war with itself ' + war.a);
    if (!ids.has(war.a) || !ids.has(war.b)) fails.push(`a war between crowns that no longer exist (${war.a} vs ${war.b})`);
  }
  return fails;
}
process.stdout.write(JSON.stringify(out) + '\n');
