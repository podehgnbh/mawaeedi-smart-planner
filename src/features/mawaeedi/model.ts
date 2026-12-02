import { addDays, addWeeks, addMonths, startOfDay, endOfDay, differenceInCalendarDays, differenceInCalendarWeeks, differenceInCalendarMonths } from 'date-fns';
import { z } from 'zod';
export const reminderMinutes = [5,15,30,60,1440] as const;
export const snoozeMinutes = [5,10,30,60] as const;
export const taskSchema = z.object({ id:z.string(), title:z.string().min(1), done:z.boolean() });
export const reminderStateSchema = z.object({ acknowledged:z.boolean(), nextAt:z.string(), lastAt:z.string().optional() });
export const appointmentSchema = z.object({ id:z.string(), title:z.string().min(1).max(200), date:z.string(), location:z.string(), description:z.string(), category:z.enum(['work','personal','health','family']), repeat:z.enum(['none','daily','weekly','monthly']), reminder:z.number(), important:z.boolean(), tasks:z.array(taskSchema), outcomes:z.record(z.string(), z.enum(['completed','cancelled','ignored'])), reminders:z.record(z.string(),reminderStateSchema) });
export const noteSchema = z.object({ id:z.string(), title:z.string().min(1).max(200), content:z.string(), appointmentId:z.string(), remindAt:z.string(), important:z.boolean(), reviewed:z.boolean(), tasks:z.array(taskSchema), reminderState:reminderStateSchema.optional() });
export const settingsSchema = z.object({ name:z.string(), language:z.enum(['ar','en']), dark:z.boolean(), reminder:z.number(), followUp:z.number().min(1), sound:z.boolean(), tone:z.enum(['gentle','bell','clear']) });
export type Appointment = z.infer<typeof appointmentSchema>;
export type Note = z.infer<typeof noteSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type ReminderState = z.infer<typeof reminderStateSchema>;
export type Outcome = 'completed'|'cancelled'|'ignored';
export type RecordItem = { id:string; kind:'appointment'|'note'|'settings'; body:Appointment|Note|Settings; updated_at:string; deleted:boolean };
export type Occurrence = { appointment:Appointment; date:Date; key:string; status:Outcome|'pending' };
export const defaultSettings:Settings = { name:'', language:'ar', dark:false, reminder:30, followUp:10, sound:true, tone:'gentle' };
export function recordBody(kind:RecordItem['kind'], value:unknown) { return kind==='appointment'?appointmentSchema.parse(value):kind==='note'?noteSchema.parse(value):settingsSchema.parse(value); }
export const recordSchema = z.object({ id:z.string(), kind:z.enum(['appointment','note','settings']), body:z.unknown(), updated_at:z.string().datetime(), deleted:z.boolean() }).transform(r=>({...r,body:recordBody(r.kind,r.body)}));
export const backupSchema = z.object({ app:z.literal('Mawaeedi'), version:z.literal(1), records:z.array(recordSchema).max(20000) });
export function occurrences(appointments:Appointment[], from:Date, to:Date):Occurrence[] {
 const result:Occurrence[]=[];
 for(const appointment of appointments){
  const base=new Date(appointment.date); if(Number.isNaN(base.getTime())) continue;
  const repeat=appointment.repeat;
  const offset= repeat==='daily'?differenceInCalendarDays(from,base):repeat==='weekly'?differenceInCalendarWeeks(from,base):repeat==='monthly'?differenceInCalendarMonths(from,base):0;
  let index=Math.max(0,offset-1);
  for(let n=0;n<4000;n++,index++){
   const date=repeat==='daily'?addDays(base,index):repeat==='weekly'?addWeeks(base,index):repeat==='monthly'?addMonths(base,index):base;
   if(date>to) break;
   if(date>=from){ const key=date.toISOString(); result.push({appointment,date,key,status:appointment.outcomes[key]??'pending'}); }
   if(repeat==='none') break;
  }
 }
 return result.sort((a,b)=>a.date.getTime()-b.date.getTime());
}
export function dayOccurrences(appointments:Appointment[], day:Date){return occurrences(appointments,startOfDay(day),endOfDay(day));}
export function reminderAt(date:Date, minutes:number){return new Date(date.getTime()-minutes*60000);}
export function snoozeAt(now:Date, minutes:number){return new Date(now.getTime()+minutes*60000).toISOString();}
export function shouldRemind(now:Date, due:Date, state:ReminderState|undefined){return !state?.acknowledged && now.getTime()>=new Date(state?.nextAt??due).getTime();}
export function mergeRecords(local:RecordItem[], remote:RecordItem[]){const map=new Map(local.map(r=>[r.id,r]));for(const row of remote){const previous=map.get(row.id);if(!previous||row.updated_at>previous.updated_at)map.set(row.id,row);}return [...map.values()];}
export const localDate = (date:Date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export const localDateTime = (date:Date) => `${localDate(date)}T${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
