import { test } from 'node:test';
import assert from 'node:assert/strict';
import { replay } from '../src/services/scoring.js';
import { analyse } from '../src/services/anticheat.js';
test('scores corrected errors separately from final text', () => { const keys=[{k:'a',t:1000},{k:'x',t:1500},{k:'Backspace',t:1800},{k:'b',t:2000}]; const r=replay('ab',keys); assert.equal(r.typed,'ab'); assert.ok(Math.abs(r.accuracy - 200/3) < 1e-10); assert.equal(r.uncorrectedErrors,0); });
test('scores the example at 68 WPM and 96.2% accuracy',()=>{let keys=[];for(let i=0;i<230;i++){if(i<9)keys.push({k:'x',t:200+i},{k:'Backspace',t:300+i});keys.push({k:'a',t:500+i*175});} keys.at(-1).t=40600;let r=replay('a'.repeat(230),keys);assert.equal(Math.round(r.netWpm),68);assert.equal(r.accuracy.toFixed(1),'96.2');});
test('does not count backspace as a character',()=>{const r=replay('hi',[{k:'h',t:500},{k:'Backspace',t:700},{k:'h',t:900},{k:'i',t:1500}]);assert.equal(r.totalCharKeystrokes,3);});
test('reports unfinished runs',()=>assert.equal(replay('abc',[{k:'a',t:400}]).done,false));
test('flags regular 400 WPM bot but not a varied human',()=>{const bot=Array.from({length:100},(_,i)=>({k:'a',t:200+i*30}));assert.equal(analyse(bot,replay('a'.repeat(100),bot)).flagged,true);const human=Array.from({length:100},(_,i)=>({k:'a',t:500+i*220+(i%3)*40}));assert.equal(analyse(human,replay('a'.repeat(100),human)).flagged,false);});

test('flags batches whose timestamps are inconsistent with receipt time',()=>{const keys=[{k:'a',t:500}];assert.ok(analyse(keys,replay('a',keys),{timeMismatch:true}).reasons.includes('TIME_MISMATCH'));assert.equal(analyse(keys,replay('a',keys),{timeMismatch:true}).flagged,true)});
test('replays line breaks as characters in multiline texts',()=>{const r=replay('a\nb',[{k:'a',t:300},{k:'\n',t:600},{k:'b',t:900}]);assert.equal(r.done,true);assert.equal(r.typed,'a\nb');assert.equal(r.totalCharKeystrokes,3)});
test('WPM trend uses elapsed seconds and the server replay',async()=>{const {wpmSeries}=await import('../src/services/scoring.js');const points=wpmSeries('ab',[{k:'a',t:500},{k:'b',t:2500}]);assert.deepEqual(points,[{second:1,wpm:12},{second:2,wpm:6},{second:2.5,wpm:9.6}]);});
