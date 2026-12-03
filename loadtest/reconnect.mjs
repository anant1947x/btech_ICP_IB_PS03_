// Run only against a seeded test instance: API=http://localhost:5000 node loadtest/reconnect.mjs
// This creates a private room record using the two documented demo accounts; it does not finish or save a race.
import assert from 'node:assert/strict';
import { io } from 'socket.io-client';
const api=process.env.API||'http://localhost:5000';
async function post(path,body,token){const res=await fetch(`${api}/api/v1${path}`,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify(body)});const result=await res.json();if(!res.ok)throw Error(result.error?.message||`HTTP ${res.status}`);return result.data}
const connect=token=>new Promise((resolve,reject)=>{const socket=io(api,{auth:{token},reconnection:false,timeout:5000});socket.once('connect',()=>resolve(socket));socket.once('connect_error',reject)});
const emit=(socket,name,data)=>new Promise((resolve,reject)=>socket.timeout(5000).emit(name,data,(error,result)=>error?reject(error):result?.success?resolve(result.data):reject(Error(result?.error||name))));
const next=(socket,name,timeout=10000)=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>{socket.off(name,handler);reject(Error(`Timed out waiting for ${name}`))},timeout);function handler(data){clearTimeout(timer);resolve(data)}socket.once(name,handler)});
let sockets=[];
try{
  const host=await post('/auth/login',{email:'racer1@demo.com',password:'Racer@123'}),other=await post('/auth/login',{email:'racer2@demo.com',password:'Racer@123'});
  const room=await post('/rooms',{mode:'QUOTE',maxPlayers:2},host.token);
  let a=await connect(host.token),b=await connect(other.token);sockets.push(a,b);
  await emit(a,'room:join',{code:room.code});await emit(b,'room:join',{code:room.code});
  const start=next(a,'race:start');await emit(a,'room:start',{});const race=await start;
  await emit(a,'race:keys',{raceId:race.raceId,seq:0,keys:[{k:race.text[0],t:Math.max(1,Date.now()-race.startAt)}]});a.disconnect();
  a=await connect(host.token);sockets.push(a);const resumed=next(a,'race:start');await emit(a,'room:join',{code:room.code});const state=await resumed;
  assert.equal(state.resume.typed,race.text[0]);assert.equal(state.resume.nextSeq,1);
  const transferred=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Host transfer timed out')),20000);b.on('room:state',roomState=>{if(roomState.hostId===other.user.id){clearTimeout(timer);resolve()}})});
  a.disconnect();await transferred;const late=await connect(host.token);sockets.push(late);
  await assert.rejects(emit(late,'room:join',{code:room.code}),/rejoin window has expired/);
  console.log('PASS: room size, reconnect state, host handoff and expired rejoin');
}catch(error){console.error(error.message);process.exitCode=1}finally{sockets.forEach(socket=>socket.disconnect());process.exit(process.exitCode||0)}
