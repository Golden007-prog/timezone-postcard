import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {parseInstant,validateCard,localTime,postcardText,encodeCard,decodeCard} from "../postcard.mjs";
const load=async name=>JSON.parse(await readFile(new URL("../"+name,import.meta.url),"utf8"));
const cities=await load("cities.json"), fixtures=await load("fixtures.json");
test("city catalog and sample IDs are unique, readable and recognized",()=>{
  assert.ok(fixtures.length>=3);
  assert.equal(new Set(fixtures.map(f=>f.id)).size,fixtures.length);
  const names=new Set(), zones=new Set();
  for(const c of cities){
    assert.ok(c.name.trim()&&!names.has(c.name)&&!zones.has(c.zone));
    names.add(c.name);zones.add(c.zone);
    assert.ok(localTime("2024-01-01T00:00Z",c.zone).weekday);
  }
  for(const f of fixtures){assert.match(f.id,/^[a-z][a-z0-9-]*$/);assert.ok(f.zones.every(z=>zones.has(z)));}
});
for(const f of fixtures) test(f.title,()=>{
  assert.deepEqual(decodeCard(encodeCard(f)),validateCard(f));
  assert.deepEqual(f.zones.map(z=>{const t=localTime(f.instant,z);return [t.date,t.clock,t.offset];}),f.expected);
  assert.ok(postcardText(f).startsWith(f.title+"\nUTC instant: "+f.instant));
});
test("spring change jumps over the missing local hour",()=>{
  const zone="America/New_York";
  assert.equal(localTime("2024-03-10T06:59Z",zone).clock,"01:59");
  assert.equal(localTime("2024-03-10T07:00Z",zone).clock,"03:00");
});
test("zero-offset zones share one spelling; date-line crossings keep their signed offsets",()=>{
  const instant="2024-12-14T13:09Z";
  for(const zone of ["UTC","Etc/GMT-0","Etc/GMT+0","Europe/London"]) {
    assert.equal(localTime(instant,zone).offset,"UTC");
  }
  const east=localTime(instant,"Pacific/Kiritimati");
  assert.deepEqual([east.date,east.weekday,east.clock,east.offset],["2024-12-15","Sun","03:09","UTC+14:00"]);
  const west=localTime("2024-12-14T03:09Z","Pacific/Pago_Pago");
  assert.deepEqual([west.date,west.weekday,west.clock,west.offset],["2024-12-13","Fri","16:09","UTC-11:00"]);
});
test("rejects invalid dates, zone guessing, duplicated fields, and multiline titles",()=>{
  for(const val of ["2023-02-29T12:00Z","2024-01-10T24:00Z","2024-05-10T12:00","0000-01-10T12:00Z"])assert.throws(()=>parseInstant(val));
  for(const zones of [[],["America/Invalid"],["EST"],["+01:00"],["UTC","UTC"]])assert.throws(()=>validateCard({...fixtures[0],zones}));
  assert.throws(()=>validateCard({...fixtures[0],title:"line\nline"}));
  assert.throws(()=>decodeCard(encodeCard(fixtures[0])+"&at=2000-01-01T00%3A00Z"));
  assert.throws(()=>decodeCard("#v=99"));
});
test("unicode and punctuation survive the URL fragment",()=>{
  const c={...fixtures[0],title:"R&D + কোড #2"};
  assert.deepEqual(decodeCard(encodeCard(c)),validateCard(c));
});
