import crypto from 'node:crypto';
import { KeystrokeReplay, Race, PersonalBest, User } from '../models/index.js';
const RETENTION_MS=30*24*60*60*1000;
export function checksumKeys(keys){return crypto.createHash('sha256').update(JSON.stringify(keys.map(({k,t})=>({k,t})))).digest('hex');}
function checkedKeys(record){if(record.checksum&&checksumKeys(record.keys)!==record.checksum)throw Error('Replay integrity check failed');return record.keys;}
export async function saveReplay(raceId,userId,keys,endedAt){
  const retentionUntil=new Date(endedAt.getTime()+RETENTION_MS);
  const checksum=checksumKeys(keys);
  return KeystrokeReplay.create({raceId,userId,keys,checksum,retentionUntil,expiresAt:retentionUntil});
}
export async function findReplay(raceId,userId){
  const replay=await KeystrokeReplay.findOne({raceId,userId}).lean();
  if(replay)return checkedKeys(replay);
  // Existing race records keep their embedded keys until an explicit migration is run.
  const race=await Race.findById(raceId).select('participants.userId participants.keys').lean();
  return race?.participants.find(p=>String(p.userId)===String(userId))?.keys || [];
}

export async function findTopReplay(textId, textBody){
  const bests=await PersonalBest.find({textId}).sort({netWpm:-1}).limit(100).lean();
  if(!bests.length)return null;
  const [races,replays,users]=await Promise.all([
    Race.find({_id:{$in:bests.map(b=>b.raceId)}}).lean(),
    KeystrokeReplay.find({raceId:{$in:bests.map(b=>b.raceId)}}).lean(),
    User.find({_id:{$in:bests.map(b=>b.userId)},isBanned:{$ne:true}}).select('_id').lean(),
  ]);
  const active=new Set(users.map(user=>String(user._id)));
  for(const best of bests){
    if(!active.has(String(best.userId)))continue;
    const race=races.find(r=>String(r._id)===String(best.raceId));
    if(!race||(race.textBody&&race.textBody!==textBody))continue;
    const participant=race.participants.find(p=>String(p.userId)===String(best.userId)&&!p.flagged&&!p.dnf);
    const record=replays.find(r=>String(r.raceId)===String(best.raceId)&&String(r.userId)===String(best.userId));
    let keys;try{keys=record?.keys?.length?checkedKeys(record):participant?.keys;}catch{continue;}
    if(participant&&keys?.length)return {username:participant.username,keys,netWpm:participant.netWpm};
  }
  return null;
}
