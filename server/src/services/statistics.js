import { Race, PersonalBest, KeyStat, KeystrokeReplay } from '../models/index.js';

const locks=new Map();
export function summarizeKeys(text, keys) {
  const stats=new Map(); let typed='';
  for(const {k} of keys||[]){
    if(k==='Backspace'){typed=typed.slice(0,-1);continue;}
    if(typeof k!=='string'||k.length!==1||typed.length>=text.length)continue;
    const expected=text[typed.length],item=stats.get(expected)||{presses:0,errors:0};
    item.presses++;if(k!==expected)item.errors++;stats.set(expected,item);typed+=k;
  }
  return [...stats].map(([key,counts])=>({key,...counts}));
}
// Serialize per-user rebuilds while the single in-memory race server is running.
export async function rebuildUserStatistics(userId) {
  const key=String(userId),previous=locks.get(key)||Promise.resolve();
  const current=previous.catch(()=>{}).then(()=>rebuild(userId));
  locks.set(key,current);
  try{return await current}finally{if(locks.get(key)===current)locks.delete(key)}
}
async function rebuild(userId) {
  const races=await Race.find({'participants.userId':userId}).populate('textId','body').lean();
  const bests=new Map(),stats=new Map();
  for(const race of races){
    const p=race.participants.find(x=>String(x.userId)===String(userId));
    if(!p||p.flagged||p.dnf)continue;
    const textId=race.textId?._id||race.textId;
    if(textId&&(p.keySummary?.length||p.keys?.length)&&(!bests.has(String(textId))||p.netWpm>bests.get(String(textId)).netWpm))bests.set(String(textId),{userId,textId,netWpm:p.netWpm,raceId:race._id});
    const text=race.textBody??race.textId?.body;
    const summary=p.keySummary?.length?p.keySummary:(typeof text==='string'?summarizeKeys(text,p.keys):[]);
    for(const item of summary){const current=stats.get(item.key)||{presses:0,errors:0};current.presses+=item.presses;current.errors+=item.errors;stats.set(item.key,current);}
  }
  const bestRaceIds=[...bests.values()].map(best=>best.raceId);
  // Pin new personal bests before releasing former bests so TTL cannot remove the new best in between.
  if(bestRaceIds.length)await KeystrokeReplay.updateMany({userId,raceId:{$in:bestRaceIds}},{$set:{pinned:true,expiresAt:null}});
  await KeystrokeReplay.updateMany({userId,pinned:true,raceId:{$nin:bestRaceIds}},[{$set:{pinned:false,expiresAt:'$retentionUntil'}}]);
  await PersonalBest.deleteMany({userId});
  if(bests.size)await PersonalBest.insertMany([...bests.values()]);
  await KeyStat.deleteMany({userId});
  if(stats.size)await KeyStat.insertMany([...stats].map(([key,value])=>({userId,key,...value})));
}
