import { Race, PersonalBest, KeyStat } from '../models/index.js';

const locks=new Map();

// Rebuild the derived views after an admin changes a race's eligibility.
// Race documents remain the source of truth; older records can use their referenced text.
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
    if(textId&&p.keys?.length&&(!bests.has(String(textId))||p.netWpm>bests.get(String(textId)).netWpm))bests.set(String(textId),{userId,textId,netWpm:p.netWpm,raceId:race._id});
    const text=race.textBody??race.textId?.body;
    if(typeof text!=='string'||!p.keys?.length)continue;
    let typed='';
    for(const {k} of p.keys){
      if(k==='Backspace'){typed=typed.slice(0,-1);continue;}
      if(typeof k!=='string'||k.length!==1||typed.length>=text.length)continue;
      const expected=text[typed.length],item=stats.get(expected)||{presses:0,errors:0};
      item.presses++;if(k!==expected)item.errors++;stats.set(expected,item);typed+=k;
    }
  }
  // The collections are derived. A retry can safely rebuild either view after an error.
  await PersonalBest.deleteMany({userId});
  if(bests.size)await PersonalBest.insertMany([...bests.values()]);
  await KeyStat.deleteMany({userId});
  if(stats.size)await KeyStat.insertMany([...stats].map(([key,value])=>({userId,key,...value})));
}
