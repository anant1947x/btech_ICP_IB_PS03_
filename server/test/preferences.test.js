import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_PREFERENCES,normalizePreferences,readPreferences,savePreferences} from '../../client/src/preferences.js';
const storage=()=>{const values=new Map();return {getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)}};
test('settings persist theme, sound and font size across reads',()=>{const store=storage();assert.equal(savePreferences(store,{theme:'ocean',fontSize:30,sound:true}),true);assert.deepEqual(readPreferences(store),{theme:'ocean',fontSize:30,sound:true})});
test('invalid and unavailable browser storage falls back safely',()=>{assert.deepEqual(readPreferences({getItem:()=>'{broken'}),DEFAULT_PREFERENCES);assert.equal(savePreferences({setItem:()=>{throw Error('unavailable')}},DEFAULT_PREFERENCES),false);assert.deepEqual(normalizePreferences({theme:'invalid',fontSize:99,sound:'yes'}),{theme:'arcade',fontSize:32,sound:false})});
