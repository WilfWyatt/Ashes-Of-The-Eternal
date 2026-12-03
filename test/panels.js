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

// The settlement panel: five tabs, all filled, one open.
const town = w.settlements.filter(s => s.people.some(p => p.alive)).sort((a, b) => b.population - a.population)[0];
sim.debug.selectSettlement(town.id);
assert(shown('inspectTabs'), 'the settlement tabs stayed hidden after selecting a town');
for (const v of ['overview', 'economy', 'land', 'residents', 'chronicle']) {
  assert(el('inspect-' + v).innerHTML.length > 0, `the ${v} tab rendered empty for ${town.name}`);
}
assert(shown('inspect-overview'), 'the overview tab is not the one open after selecting');
for (const v of ['economy', 'land', 'residents', 'chronicle']) assert(!shown('inspect-' + v), `the ${v} tab should be closed`);
console.log(`settlement ${town.name}: five tabs filled, overview open`);

// The chronicle is the settlement's own history, newest first, dated.
const entries = sim.debug.chronicleEntries(town);
assert.equal(entries.length, (town.history || []).length, 'the chronicle lost or invented history entries');
const days = entries.map(e => e.day || 0);
for (let i = 1; i < days.length; i++) assert(days[i - 1] >= days[i], 'the chronicle is not newest-first');
const chronicleHtml = el('inspect-chronicle').innerHTML;
assert(chronicleHtml.includes('Chronicle of ' + town.name), 'the chronicle does not name the town');
if (entries.length) assert(/logitem/.test(chronicleHtml), 'the chronicle rendered no entries');
console.log(`chronicle: ${entries.length} entries, ${entries.filter(e => e.day).length} dated, newest ${entries[0] ? entries[0].day : '—'}`);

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
