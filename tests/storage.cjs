// In-memory storage only. No browser profile or checking records.
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'scenario.js'), 'utf8');
const store = new Map();
const storage = {
  getItem:key => store.get(key) ?? null,
  setItem:(key,v) => store.set(key,v),
  removeItem:key => store.delete(key)
};
function open(localStorage=storage, preview=true) {
  const api = vm.runInNewContext(source+'\nscenario', {
    structuredClone, profile:{preview,values:[7500,0,0,12345]}, localStorage, stack:[], savedTabs:{}
  });
  api.restore();
  return api;
}
const first=open();
const input={...first.draft(),cash:['0','42.02',''],mode:'factor',factor:'5'};
first.apply(input);
first.close();
assert.equal(first.enabled,false);
assert.equal(store.size,1);
const [[key,prior]]=store;
assert.deepEqual(JSON.parse(prior),JSON.parse(JSON.stringify(input)));
for (const blocked of [()=>{},()=>{throw Error('Storage blocked')}]) {
  const sc=open({...storage,setItem:blocked,removeItem:blocked});
  assert.equal(sc.value(0),0);
  assert.equal(sc.value(3),61725);
  assert.throws(()=>sc.apply({...input,factor:'7'}),/save/);
  assert.throws(()=>sc.reset(),/reset/);
  assert.equal(sc.value(3),61725);
  assert.equal(store.get(key),prior);
}
const isolated=open(storage,false);
assert.equal(isolated.enabled,false);
isolated.apply({...input,factor:'3'});
isolated.reset();
assert.equal(store.get(key),prior);
for (const bad of ['{', 'false', JSON.stringify({...input,cash:[['30'],'','']}), JSON.stringify({...input,base:'1',target:'100'}),JSON.stringify({...input,factor:'-3'})]) {
  assert.equal(open({...storage,getItem:()=>bad}).enabled,false);
}
assert.equal(open({...storage,getItem:()=>{throw Error()}}).enabled,false);
open().reset();
assert.equal(store.size,0);
assert.equal(open().value(0),7500);
console.log('PASS storage restore, verified writes, failure recovery, isolation and reset');
