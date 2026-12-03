// Run against a seeded local server: API=http://localhost:5001 node loadtest/race.mjs
// Seven private rooms, 50 sockets. Set ROUNDS=50 for a longer 2,500-sample run.
import {io} from 'socket.io-client';
const api=process.env.API||'http://localhost:5000';
const rounds=Number(process.env.ROUNDS||10);if(!Number.isInteger(rounds)||rounds<1||rounds>50)throw Error('ROUNDS must be an integer between 1 and 50');
const call=async(path,data,token)=>{const res=await fetch(`${api}/api/v1${path}`,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify(data)});const body=await res.json();if(!res.ok)throw Error(body.error?.message||res.status);return body.data};
const emit=(socket,event,payload)=>new Promise((resolve,reject)=>socket.timeout(5000).emit(event,payload,(err,result)=>err?reject(err):result?.success?resolve(result.data):reject(Error(result?.error||event))));
const connect=token=>new Promise((resolve,reject)=>{const socket=io(api,{auth:{token},timeout:5000});socket.once('connect',()=>resolve(socket));socket.once('connect_error',reject)});
const groups=[];const sockets=[];const latencies=[];let errors=0;
try{
 for(let room=0;room<7;room++){
  const host=await call('/auth/login',{email:`racer${room+1}@demo.com`,password:'Racer@123'});const created=await call('/rooms',{mode:'QUOTE',maxPlayers:8},host.token);
  const members=[{token:host.token,user:host.user}];const size=room===6?2:8;
  for(let i=1;i<size;i++)members.push(await call('/auth/guest',{username:`load_${room}_${i}`}));
  const joined=await Promise.all(members.map(async member=>{const socket=await connect(member.token);sockets.push(socket);await emit(socket,'room:join',{code:created.code});return {socket,user:member.user}}));groups.push(joined);
 }
 const waits=groups.flatMap(group=>group.map(({socket,user})=>new Promise((resolve,reject)=>{socket.once('race:start',async race=>{try{await new Promise(r=>setTimeout(r,200));for(let index=0;index<rounds;index++){const sent=Date.now();const progressWait=new Promise((res,rej)=>{const deadline=setTimeout(()=>{socket.off('race:progress',listener);rej(Error('Timed out awaiting progress'))},3000);function listener(progress){if(progress.some(p=>p.userId===user.id&&p.pos>=index+1)){clearTimeout(deadline);socket.off('race:progress',listener);latencies.push(Date.now()-sent);res()}}socket.on('race:progress',listener)});await emit(socket,'race:keys',{raceId:race.raceId,seq:index,keys:[{k:race.text[index],t:Math.max(1,Date.now()-race.startAt)}]});await progressWait;await new Promise(r=>setTimeout(r,200));}resolve()}catch(e){errors++;reject(e)}});setTimeout(()=>reject(Error('Timed out awaiting race')),15000+rounds*500)})));
 await Promise.all(groups.map(group=>emit(group[0].socket,'room:start',{})));await Promise.all(waits);
 latencies.sort((a,b)=>a-b);console.log(JSON.stringify({racers:sockets.length,rooms:groups.length,samples:latencies.length,p50Ms:latencies[Math.floor(latencies.length*.5)],p95Ms:latencies[Math.ceil(latencies.length*.95)-1],maxMs:latencies.at(-1),errors},null,2));
}catch(e){console.error(e.message);process.exitCode=1}finally{sockets.forEach(s=>s.disconnect());process.exit(process.exitCode||0)}
