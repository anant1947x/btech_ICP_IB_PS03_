import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyse} from '../src/services/anticheat.js';
const result={netWpm:80};
const sample=(count,fn)=>Array.from({length:count},(_,i)=>({k:'a',t:fn(i)}));
test('combines weak signals without flagging a single weak signal',()=>{const keys=sample(55,i=>200+i*120);const single=analyse(keys,result);assert.deepEqual(single.reasons,['LOW_VARIANCE']);assert.equal(single.flagged,false);const combined=analyse(keys,result,{seqGap:true});assert.equal(combined.flagged,true);assert.ok(combined.reasons.includes('SEQ_GAP'));});
test('flags paste reports and repeated timestamps independently of score',()=>{const keys=sample(21,()=>500);assert.equal(analyse(keys,result).flagged,true);assert.ok(analyse(keys,result).reasons.includes('PASTE'));assert.equal(analyse([{k:'a',t:300}],result,{paste:true}).flagged,true)});
test('detects the two-second burst and final speed thresholds',()=>{const burst=sample(51,i=>200+i*39);assert.ok(analyse(burst,result).reasons.includes('SPEED_CEILING'));assert.equal(analyse([{k:'a',t:300}],{netWpm:221}).flagged,true)});
test('ignores backspace for character rhythm and reports blur with other signals',()=>{const keys=[{k:'Backspace',t:100},{k:'a',t:110}];const r=analyse(keys,result,{blur:true,seqGap:true});assert.equal(r.flagged,true);assert.deepEqual(r.reasons,['SEQ_GAP','BLUR','IMPOSSIBLE_FIRST_KEY']);});
