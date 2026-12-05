// Presentation check for the menu shell: every record view starts hidden behind a button, the
// settlement panel files its facts behind tabs, and the chronicle is read back out of the
// settlement's own history without the world gaining any state.
//
//   node build.js && node test/panels.js
const assert = require('assert');
const { load } = require('./lib/harness');

const sim = load();
const d = sim.document;
sim.document.getElementById('seed').value = 'ETERNAL-001';
sim.debug.regenerate();
sim.debug.advance(3000);
const w = sim.debug.getWorld();
const el = id => d.getElementById(id);
const shown = id => el(id).hidden === false;

// One view at a time, and only the first one open on load.
assert(shown('view-settlements'), 'the settlements view is not open after a render');
for (const v of ['realms', 'trade', 'log', 'relocations', 'migration']) assert(!shown('view-' + v), `the ${v} view should be closed on load`);
console.log('on load: settlements open, the other five record views closed');

for (const v of ['realms', 'trade', 'log', 'relocations', 'migration', 'settlements']) {
  sim.debug.showRecordView(v);
  assert(shown('view-' + v), `the ${v} view did not open`);
  const others = ['settlements', 'realms', 'trade', 'log', 'relocations', 'migration'].filter(x => x !== v);
  for (const o of others) assert(!shown('view-' + o), `the ${o} view stayed open while ${v} was selected`);
  assert.equal(el('menu-' + v).getAttribute('aria-pressed'), 'true', `${v} menu button is not pressed`);
  assert.equal(el('menu-' + others[0]).getAttribute('aria-pressed'), 'false', `${others[0]} menu button stayed pressed`);
}
console.log('each of the six menu buttons opens exactly its own view and marks itself pressed');

// The views still hold what they held before the change.
for (const id of ['settlements', 'realms', 'tradeLedger', 'log', 'settlementLog', 'migrationLedger']) {
  assert(el(id).innerHTML.length > 0, `#${id} rendered empty`);
}
assert(/communities/.test(el('recordSummary').textContent), 'the record summary says nothing about the region');
console.log('all six views rendered content · summary:', el('recordSummary').textContent.slice(0, 96));

// The settlement panel: six tabs, all filled, one open.
const town = w.settlements.filter(s => s.people.some(p => p.alive)).sort((a, b) => b.population - a.population)[0];
sim.debug.selectSettlement(town.id);
assert(shown('inspectTabs'), 'the settlement tabs stayed hidden after selecting a town');
for (const v of ['overview', 'economy', 'land', 'residents', 'register', 'chronicle']) {
  assert(el('inspect-' + v).innerHTML.length > 0, `the ${v} tab rendered empty for ${town.name}`);
}
assert(shown('inspect-overview'), 'the overview tab is not the one open after selecting');
for (const v of ['economy', 'land', 'residents', 'register', 'chronicle']) assert(!shown('inspect-' + v), `the ${v} tab should be closed`);
console.log(`settlement ${town.name}: six tabs filled, overview open`);

// The chronicle is the settlement's own history, newest first, dated.
const entries = sim.debug.chronicleEntries(town);
assert.equal(entries.length, (town.history || []).length, 'the chronicle lost or invented history entries');
const days = entries.map(e => e.day || 0);
for (let i = 1; i < days.length; i++) assert(days[i - 1] >= days[i], 'the chronicle is not newest-first');
const chronicleHtml = el('inspect-chronicle').innerHTML;
assert(chronicleHtml.includes('Chronicle of ' + town.name), 'the chronicle does not name the town');
if (entries.length) assert(/logitem/.test(chronicleHtml), 'the chronicle rendered no entries');
console.log(`chronicle: ${entries.length} entries, ${entries.filter(e => e.day).length} dated, newest ${entries[0] ? entries[0].day : '—'}`);

// The register: two lists written at the events, each dated, and every death accounted for.
const reg = sim.debug.registerEntries(town);
assert(Array.isArray(reg.births) && Array.isArray(reg.deaths), 'the register is not two lists');
for (const list of [reg.births, reg.deaths]) {
  for (let i = 1; i < list.length; i++) assert(list[i - 1].day >= list[i].day, 'the register is not newest-first');
}
for (const e of [...reg.births, ...reg.deaths]) {
  assert(e.name && e.name.length, 'a register entry has no name');
  assert(e.day >= 1 && e.day <= w.day, `a register entry is dated day ${e.day}, outside the run`);
}
assert.equal(reg.births.length, town.births, `birth register holds ${reg.births.length} entries but the town counted ${town.births} births`);
// Every death the simulation counts must have a register entry, which is how a death path that
// forgets to write one is caught rather than silently missing from the record.
for (const s of w.settlements) {
  const counted = (s.naturalDeaths || 0) + (s.starvationDeaths || 0) + (s.warDeaths || 0) + (s.plagueDeaths || 0) + (s.wildlifeDeaths || 0);
  assert.equal((s.deathRegister || []).length, counted, `${s.name}: ${(s.deathRegister || []).length} register deaths but ${counted} counted`);
}
const registerHtml = el('inspect-register').innerHTML;
assert(registerHtml.includes('Register of ' + town.name), 'the register does not name the town');
assert(/Year \d+/.test(registerHtml), 'the register does not date its entries');
console.log(`register: ${reg.births.length} births, ${reg.deaths.length} deaths in ${town.name}, ${w.settlements.reduce((a, s) => a + (s.deathRegister || []).length, 0)} deaths region-wide`);

// The map: territory follows member towns, layers and zoom are view state, and the key explains
// what is actually drawn.
const owners = sim.debug.territoryOwners(w);
assert.equal(owners.length, w.tiles.length, 'the territory map is not one entry per tile');
const crownOf = new Map((w.realms || []).map((r, i) => [r.id, i]));
let claimed = 0;
for (let i = 0; i < owners.length; i++) {
  if (owners[i] < 0) continue;
  claimed++;
  const t = w.tiles[i];
  assert(t.terrain !== 'deep' && t.terrain !== 'shallow', `water at ${t.x},${t.y} is claimed by a crown`);
  const near = w.settlements.some(s => crownOf.get(s.realmId) === owners[i] && !s.abandoned && Math.hypot(s.x - t.x, s.y - t.y) <= 5.01);
  assert(near, `tile ${t.x},${t.y} is claimed by a crown with no town within reach`);
}
assert(claimed > 0, 'no ground is claimed by any crown');
for (const s of w.settlements) {
  if (s.abandoned || !s.people.some(p => p.alive) || !crownOf.has(s.realmId)) continue;
  assert.equal(owners[s.y * w.W + s.x], crownOf.get(s.realmId), `${s.name} does not stand on its own crown's ground`);
}
assert.equal(sim.debug.MAP_LAYERS.terrain, true, 'terrain is off by default');
assert.equal(sim.debug.MAP_LAYERS.crowns, true, 'crowns are off by default');
assert.equal(sim.debug.MAP_LAYERS.resources, false, 'resources are on by default');
assert.equal(sim.debug.MAP_LAYERS.pressure, false, 'pressure is on by default');
const dayBeforeLayers = w.day;
sim.debug.setMapLayer('pressure');
assert.equal(sim.debug.MAP_LAYERS.pressure, true, 'the pressure layer did not turn on');
assert.equal(el('layer-pressure').getAttribute('aria-pressed'), 'true', 'the pressure button does not show that it is on');
sim.debug.setMapLayer('terrain');
assert.equal(sim.debug.MAP_LAYERS.terrain, false, 'the terrain layer did not turn off');
assert.equal(w.day, dayBeforeLayers, 'changing a map layer advanced the world');
sim.debug.setMapLayer('terrain');
sim.debug.setMapLayer('pressure');
sim.debug.zoomMap(2);
assert.equal(sim.debug.mapView.zoom, 2, 'zoom did not reach 2×');
sim.debug.zoomMap(9);
assert.equal(sim.debug.mapView.zoom, 3, 'zoom went past 3×');
sim.debug.resetMapView();
assert.equal(sim.debug.mapView.zoom, 1, 'reset did not return to 1×');
assert.equal(sim.debug.mapView.panX, 0, 'reset left the map panned');
console.log(`map: ${claimed} claimed tiles, ${(w.realms || []).length} crowns, layers and zoom respond`);
const legendHtml = el('legend').innerHTML;
for (const label of ['Steppe', 'Tundra', 'Swamp', 'Peak', 'Dirt road', 'Paved road', 'Abandoned', 'Crown capital']) {
  assert(legendHtml.includes(label), `the map key does not explain ${label}`);
}
for (const r of w.realms || []) assert(legendHtml.includes(r.name), `the key does not name the crown ${r.name}`);
console.log('map key: terrains, markers, roads and every crown listed');
// A contested town stores a crown id, and the ring has to resolve it to a colour.
const sampleTown = w.settlements.find(s => s.people.some(p => p.alive));
const rival = (w.realms || [])[1];
if (rival) {
  const before = sampleTown.contestedBy;
  sampleTown.contestedBy = [rival.id];
  const resolved = sim.debug.contestedRealm(sampleTown);
  assert(resolved && resolved.colour === rival.colour, 'a contested town does not resolve its rival crown');
  sampleTown.contestedBy = before;
  console.log('contested: an id resolves to its crown for the ring');
}

// Tab choice survives the repaint the clock causes every twelve ticks.
sim.debug.showInspectTab('chronicle');
assert(shown('inspect-chronicle') && !shown('inspect-overview'), 'the chronicle tab did not open');
sim.debug.advance(1);
assert(shown('inspect-chronicle'), 'the chronicle tab closed itself on the next render');
assert(!shown('inspect-overview'), 'the panel fell back to overview on the next render');
console.log('the chosen settlement tab survives a repaint');

// Choosing a record view also survives the next render.
sim.debug.showRecordView('trade');
sim.debug.advance(1);
assert(shown('view-trade') && !shown('view-settlements'), 'the chosen record view was reset by a render');
console.log('the chosen record view survives a repaint');
console.log('ok   menu shell, settlement tabs and chronicle');
