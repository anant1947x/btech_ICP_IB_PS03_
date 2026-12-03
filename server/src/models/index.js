import mongoose from 'mongoose';
const { Schema, model } = mongoose;
export const User = model('User', new Schema({username:{type:String,unique:true,required:true},email:{type:String,unique:true,required:true},passwordHash:{type:String,required:true},role:{type:String,default:'RACER'},isBanned:{type:Boolean,default:false}}, {timestamps:true}));
export const Text = model('Text', new Schema({body:{type:String,required:true},mode:{type:String,enum:['QUOTE','CODE','HINGLISH','NUMBERS'],default:'QUOTE'},difficulty:{type:String,default:'MEDIUM'},source:{type:String,default:'Original'},status:{type:String,default:'PENDING'},submittedBy:Schema.Types.ObjectId},{timestamps:true}));
const participant = new Schema({userId:Schema.Types.ObjectId,guestName:String,username:String,place:Number,netWpm:Number,grossWpm:Number,acc:Number,timeMs:Number,dnf:Boolean,flagged:Boolean,reasons:[String],keys:[{k:String,t:Number}]},{_id:false});
const raceSchema = new Schema({roomCode:String,textId:{type:Schema.Types.ObjectId,ref:'Text'},mode:String,startAt:Date,endedAt:Date,participants:[participant]},{timestamps:true});
raceSchema.index({'participants.userId':1,startAt:-1});
export const Race = model('Race',raceSchema);
export const Flag = model('Flag',new Schema({raceId:{type:Schema.Types.ObjectId,ref:'Race'},userId:Schema.Types.ObjectId,username:String,reasons:[String],score:Number,status:{type:String,default:'OPEN'},reviewedBy:Schema.Types.ObjectId},{timestamps:true}));
