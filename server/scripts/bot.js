// Usage: TOKEN=<JWT> CODE=<private-room-code> API=http://localhost:5000 node server/scripts/bot.js
import { io } from 'socket.io-client';
const { TOKEN, CODE, API='http://localhost:5000' }=process.env;
if(!TOKEN||!CODE)throw Error('Set TOKEN and CODE');
const socket=io(API,{auth:{token:TOKEN}});
socket.on('connect',()=>socket.emit('room:join',{code:CODE},r=>{if(!r.success){console.error(r.error);process.exit(1);}console.log('Joined. The host can start the race.');}));
socket.on('connect_error',e=>{console.error(e.message);process.exit(1)});
socket.on('race:start',async({raceId,text,startAt})=>{let seq=0,keys=[];for(const k of text){await new Promise(r=>setTimeout(r,30));keys.push({k,t:Date.now()-startAt});if(keys.length>=6){socket.emit('race:keys',{raceId,seq:seq++,keys});keys=[];}}if(keys.length)socket.emit('race:keys',{raceId,seq:seq++,keys});});
socket.on('race:result',r=>{console.log(JSON.stringify(r,null,2));socket.disconnect();process.exit(0)});
