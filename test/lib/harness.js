// Loads the shipped index.html exactly as a browser would run it, inside a Node
// VM with a tiny DOM stub. The snapshot tool and the assertions share this so
// both measure the file the user actually opens.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const INDEX = path.join(__dirname, '..', '..', 'index.html');

function context2d(){
  const state = {};
  return new Proxy(state, {
    get(t, k){ return k in t ? t[k] : () => {}; },
    set(t, k, v){ t[k] = v; return true; }
  });
}

function makeElement(id){
  return {
    id,
    value: id === 'size' ? '64' : id === 'seed' ? 'ETERNAL-001' : '',
    textContent: '', innerHTML: '', disabled: false, hidden: false, style: {}, files: [], dataset: {}, options: [], value_: '',
    // Enough of classList and setAttribute for the menu buttons, which are the first UI code
    // the harness has had to exercise rather than merely load.
    classList: { items: new Set(), add(...c){ for(const x of c) this.items.add(x) }, remove(...c){ for(const x of c) this.items.delete(x) }, toggle(c, on){ if(on === undefined) on = !this.items.has(c); on ? this.items.add(c) : this.items.delete(c); return on }, contains(c){ return this.items.has(c) } },
    setAttribute(k, v){ this[k] = v }, getAttribute(k){ return this[k] },
    addEventListener(){}, removeEventListener(){}, click(){}, focus(){},
    appendChild(){}, querySelectorAll(){ return []; }, querySelector(){ return null; },
    getContext(){ return context2d(); },
    getBoundingClientRect(){ return { left: 0, top: 0, width: 640, height: 420 }; }
  };
}

function createSandbox(){
  const elements = new Map();
  const document = {
    getElementById(id){
      if(!elements.has(id)) elements.set(id, makeElement(id));
      return elements.get(id);
    },
    querySelectorAll(){ return []; },
    querySelector(){ return null; },
    createElement(){ return makeElement('created'); },
    addEventListener(){}
  };
  const timers = [];
  const window = {
    document,
    setTimeout(fn){ timers.push(fn); return timers.length; },
    clearTimeout(){},
    // The page's clock never fires here: stubbed like a paused timer, which is what a
    // headless run wants.
    setInterval(){ return 0; },
    clearInterval(){},
    alert(){},
    addEventListener(){},
    console
  };
  window.window = window;
  const sandbox = {
    window,
    document,
    console,
    setTimeout: window.setTimeout,
    clearTimeout(){},
    setInterval: window.setInterval,
    clearInterval: window.clearInterval,
    alert(){},
    Blob: class { constructor(parts){ this.parts = parts; } },
    URL: { createObjectURL(){ return 'blob:stub'; }, revokeObjectURL(){} }
  };
  vm.createContext(sandbox);
  return { sandbox, document };
}

function load(){
  const html = fs.readFileSync(INDEX, 'utf8');
  const match = html.match(/<script>([\s\S]*?)<\/script>/);
  if(!match) throw new Error('index.html has no <script> block');
  const { sandbox, document } = createSandbox();
  vm.runInContext(match[1], sandbox, { filename: 'index.html#script' });
  const debug = sandbox.window.__ashesDebug;
  if(!debug) throw new Error('window.__ashesDebug is missing; the world did not boot');
  return { debug, document, world: () => debug.getWorld() };
}

function runSeed(seed, size, days){
  const sim = load();
  sim.document.getElementById('seed').value = seed;
  sim.document.getElementById('size').value = String(size);
  sim.debug.regenerate();
  sim.debug.advance(days);
  return sim;
}

module.exports = { load, runSeed, INDEX };
