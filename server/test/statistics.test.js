import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summarizeKeys} from '../src/services/statistics.js';
test('key summaries retain corrected errors without retaining raw keys',()=>{const summary=summarizeKeys('ab',[{k:'a',t:100},{k:'x',t:200},{k:'Backspace',t:300},{k:'b',t:400}]);assert.deepEqual(summary,[{key:'a',presses:1,errors:0},{key:'b',presses:2,errors:1}]);});
test('key summaries ignore characters beyond the text and support line breaks',()=>{const summary=summarizeKeys('a\n',[{k:'a'},{k:'\n'},{k:'z'}]);assert.deepEqual(summary,[{key:'a',presses:1,errors:0},{key:'\n',presses:1,errors:0}]);});
test('replay checksums depend only on canonical key and time fields',async()=>{const {checksumKeys}=await import('../src/services/replays.js');assert.equal(checksumKeys([{k:'a',t:10,extra:'ignored'}]),checksumKeys([{t:10,k:'a'}]));assert.notEqual(checksumKeys([{k:'a',t:10}]),checksumKeys([{k:'a',t:11}]));});
