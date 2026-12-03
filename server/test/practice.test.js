import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scorePractice} from '../../client/src/practice.js';
test('practice counts corrected mistakes in accuracy and final characters in speed',()=>{const keys=[{k:'a',t:1000},{k:'x',t:2000},{k:'Backspace',t:2500},{k:'b',t:3000}];const result=scorePractice('ab',keys);assert.equal(result.finished,true);assert.equal(result.accuracy.toFixed(1),'66.7');assert.equal(result.wpm,8)});
test('practice clamps incomplete error speed and handles empty input',()=>{assert.equal(scorePractice('abc',[{k:'x',t:1000}]).wpm,0);assert.equal(scorePractice('abc',[]).accuracy,100);assert.equal(scorePractice('abc',[]).finished,false)});
