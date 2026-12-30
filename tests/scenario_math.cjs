// Run with node tests/scenario_math.cjs. No network, app server or account data.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const load = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const source = load('scenario.js');
const editor = load('scenario-editor.js');
const stock = (symbol, value) => ({symbol, value});
const row = (date, cents) => Object.freeze([,,,,date,,Object.freeze({cents})]);
const days = Object.freeze([
  row('2030-03-02', 2000), row('2030-03-02', -300),
  row('2030-03-01', -1801), row('2030-02-26', 100)
]);

function fixture(portfolio, code = source) {
  const profile = Object.freeze({values:Object.freeze([4200, null, 98, portfolio])});
  const events = {};
  const env = {
    structuredClone, profile, hide:false, escapeText:String,
    entriesFor:id => id === 0 ? days : [],
    stack:[{parent:{}}], savedTabs:{account:{stack:[{parent:{}}]}},
    document:{addEventListener:(type, fn) => { events[type] = fn; }},
    go:route => { env.route = route; },
    price:dollars => String(Math.round(dollars * 100)),
    amountFor:() => String(env.sc.value(3))
  };
  vm.runInNewContext(code + '\n' + editor + '\nthis.sc=scenario;', env);
  const sc = env.sc;
  const values = () => [0,1,2,3].map(i => sc.value(i));
  const allocations = () => Array.from(sc.holdingsView().matchAll(/<span>(\d+)<\/span>/g), m => Number(m[1]));
  // Pass synthetic controls through the real Apply handler, including hidden fields.
  function applyEditor(data) {
    const error = {focus(){},scrollIntoView(){}};
    const read = fields => selector => ({value:fields[selector.split('"')[1]] || ''});
    const form = {
      querySelector:sel => sel === '.scError' ? error : read(data)(sel),
      querySelectorAll:sel => {
        assert.equal(sel,'.scStock');
        return (data.stocks || []).map(item => ({querySelector:read(item)}));
      }
    };
    env.route = null;
    events.click({target:{closest:() => ({dataset:{scenario:'apply'},closest:() => form})}});
    assert.equal(env.route,'home', error.textContent);
  }
  return {env,sc,values,allocations,applyEditor};
}

function switching(code) {
  const {sc,applyEditor,values,allocations} = fixture(1234, code);
  const data = {mode:'target',target:'0.05',factor:'5',base:'80',cash0:'2,345.01',
    stocks:[stock('aa','1'),stock('BB','1'),stock('CC','1'),stock('','')]};
  applyEditor(data);
  assert.deepEqual(values(),[234501,null,98,5]);
  assert.deepEqual(allocations(),[2,2,1]);
  assert.equal(sc.draft().stocks[0].symbol,'AA');
  assert.equal(sc.draft().base,'');
  assert.equal(sc.draft().factor,'');
  data.mode = 'factor';
  for (const factor of ['5','5','7','5','1.3333']) {
    applyEditor({...data,factor});
    assert.equal(sc.value(3),Math.round(300*Number(factor)));
    assert.equal(sc.draft().target,'');
    assert.equal(sc.draft().base,'');
    assert.equal(allocations().reduce((a,b) => a+b,0),sc.value(3));
  }
  data.stocks[1].value = '0.04';
  applyEditor({...data,mode:'stocks'});
  assert.deepEqual(allocations(),[100,4,100]);
  assert.equal(sc.value(3),204);
  applyEditor({...data,mode:'target',target:'0'});
  assert.deepEqual(allocations(),[0,0,0]);
  applyEditor({...data,factor:'7'});
  assert.deepEqual(allocations(),[700,28,700]);
  const draft = sc.draft();
  draft.stocks[0].value = '999';
  sc.apply(sc.draft());
  assert.equal(sc.value(3),1428);
  for (const factor of ['5','7','5']) {
    sc.apply({mode:'factor',factor});
    assert.equal(sc.value(3),1234*Number(factor));
  }
  sc.apply({mode:'factor',base:'0.01',factor:'0.5'});
  assert.equal(sc.value(3),1);
  sc.reset();
  assert.deepEqual(values(),[4200,null,98,1234]);
  assert.equal(sc.enabled,false);
  assert.deepEqual(allocations(),[]);
}

function history() {
  const {sc,values,env} = fixture(null);
  assert.equal(sc.enabled,false);
  assert.deepEqual(values(),[4200,null,98,null]);
  sc.apply({cash:['10','0','']});
  assert.deepEqual(values(),[1000,0,98,null]);
  assert.equal(env.stack[0].parent,null);
  assert.equal(env.savedTabs.account.stack[0].parent,null);
  assert.deepEqual(structuredClone(sc.series(0)),[
    {day:'2030-03-02',cents:1000},{day:'2030-03-01',cents:-700},{day:'2030-02-26',cents:1101}
  ]);
  assert.match(sc.chart(0),/2030-03-01/);
  assert.match(sc.chart(1),/unavailable/);
  env.hide = true;
  assert.doesNotMatch(sc.chart(0),/2030|1000/);
  env.hide = false;
  sc.apply({cash:['11.01','','5'],target:'10'});
  assert.deepEqual(Array.from(sc.series(0),p => p.cents),[1101,-599,1202]);
  for (const id of [1,2,3]) assert.equal(sc.series(id).length,0);
  sc.apply({target:'20'});
  assert.equal(sc.series(0).length,0);
  assert.match(sc.holdingsView(),/unavailable/);
  sc.reset();
  assert.deepEqual(values(),[4200,null,98,null]);
  assert.equal(sc.chart(0),'');
}

function atomicity() {
  const {sc,values,env} = fixture(null);
  sc.apply({cash:['0','1','2'],mode:'stocks',stocks:[stock('AA','5')]});
  const old = () => JSON.stringify([values(),sc.draft(),sc.holdingsView(),sc.series(0)]);
  const before = old();
  env.stack[0].parent = 'keep';
  const invalid = [
    {},{mode:'factor',factor:'5'},{mode:'stocks'},
    {target:'1',stocks:[stock('A','0')]},
    {target:'2',stocks:[stock('a','1'),stock(' A ','1')]},
    {mode:'stocks',stocks:[stock('AA','')]},
    {mode:'stocks',stocks:[stock('<bad>','1')]},
    {mode:'stocks',stocks:[stock('A','9999999999.99'),stock('B','0.01')]},
    ...['-1','0','1.20001','1e2','100000',''].map(factor => ({mode:'factor',base:'1',factor})),
    ...['-1','1.234','1,23','10,000,000,000','1e6','NaN'].map(target => ({target})),
    {mode:'factor',base:'2000000000',factor:'5'},
    {cash:['1','2','3.001'],target:'50'}
  ];
  for (const data of invalid) {
    assert.throws(() => sc.apply(data),JSON.stringify(data));
    assert.equal(old(),before);
    assert.equal(env.stack[0].parent,'keep');
  }
  return invalid.length;
}

function proportions() {
  const {sc,allocations} = fixture(null);
  const usd = cents => (cents/100).toFixed(2);
  let seed = 42;
  const next = () => seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
  for (let i=0; i<500; i++) {
    const weights = [0,next(),next(),next(),next()];
    const sum = BigInt(weights.reduce((a,b) => a+b,0));
    const total = i === 0 ? 999999999999 : next()*200;
    sc.apply({target:usd(total),stocks:weights.map((v,j) => stock('S'+j,usd(v)))});
    const got = allocations();
    assert.equal(sc.value(3),total);
    assert.equal(got.length,weights.length);
    assert.equal(got.reduce((a,b) => a+b,0),total);
    // Every allocation must differ from its exact proportional share by less than one cent.
    const errors = got.map((v,j) => BigInt(v)*sum-BigInt(weights[j])*BigInt(total));
    assert(errors.every(e => -sum < e && e < sum));
    // A rounded-up position cannot outrank a larger discarded fractional remainder.
    for (const a of errors) for (const b of errors) assert(a-b <= sum);
  }
}

switching(source);
history();
const rejected = atomicity();
proportions();
// Isolated negative control. No app files are modified.
const mutant = source.replace('target=original;', 'target=original+1;');
assert.notEqual(mutant,source);
assert.throws(() => switching(mutant),{name:'AssertionError'});
console.log('PASS scenario math and editor | 500 allocations | '+rejected+' atomic rejections | signed dates | reset | mutation detected');
