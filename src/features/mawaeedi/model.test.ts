import { describe,it,expect } from 'vitest';
import { occurrences,reminderAt,snoozeAt,shouldRemind,mergeRecords,backupSchema, type Appointment, type RecordItem } from './model';
const appointment:Appointment={id:'a',title:'اجتماع مع المحامي',date:'2026-12-02T16:00:00Z',location:'',description:'',category:'work',repeat:'none',reminder:30,important:true,tasks:[],outcomes:{},reminders:{}};
describe('Reminder rules',()=>{
 it('notifies at 15:30 for a 16:00 meeting with 30 minute reminder',()=>expect(reminderAt(new Date(appointment.date),30).toISOString()).toBe('2026-12-02T15:30:00.000Z'));
 for(const minutes of [5,15,30,60,1440])it(`supports ${minutes} minute lead`,()=>expect(new Date(appointment.date).getTime()-reminderAt(new Date(appointment.date),minutes).getTime()).toBe(minutes*60000));
 for(const minutes of [5,10,30,60])it(`snoozes ${minutes} minutes`,()=>expect(snoozeAt(new Date('2026-12-02T15:30:00Z'),minutes)).toBe(new Date(Date.UTC(2026,11,2,15,30+minutes)).toISOString()));
 it('acknowledgment stops repeated reminders',()=>expect(shouldRemind(new Date('2026-12-02T17:00:00Z'),new Date(appointment.date),{acknowledged:true,nextAt:appointment.date})).toBe(false));
 it('waits for the chosen follow-up interval',()=>{const state={acknowledged:false,nextAt:'2026-12-02T15:40:00Z'};expect(shouldRemind(new Date('2026-12-02T15:39:59Z'),new Date(appointment.date),state)).toBe(false);expect(shouldRemind(new Date('2026-12-02T15:40:00Z'),new Date(appointment.date),state)).toBe(true);});
});
describe('Recurrence and local synchronization',()=>{
 it('monthly recurrence keeps original day after February',()=>{const rows=occurrences([{...appointment,date:'2026-01-31T16:00:00Z',repeat:'monthly'}],new Date('2026-02-01'),new Date('2026-04-01'));expect(rows.map(r=>r.date.toISOString())).toEqual(['2026-02-28T16:00:00.000Z','2026-03-31T16:00:00.000Z']);});
 it('weekly recurrence is seven days apart',()=>{const rows=occurrences([{...appointment,repeat:'weekly'}],new Date('2026-12-01'),new Date('2026-12-10'));expect(rows).toHaveLength(2);expect(rows[1]?.date.toISOString()).toBe('2026-12-09T16:00:00.000Z');});
 it('completion affects only its occurrence',()=>{const rows=occurrences([{...appointment,repeat:'daily',outcomes:{'2026-12-02T16:00:00.000Z':'completed'}}],new Date('2026-12-02'),new Date('2026-12-04'));expect(rows.map(r=>r.status)).toEqual(['completed','pending']);});
 it('stale data cannot resurrect deletion',()=>{const old:RecordItem={id:'a',kind:'appointment',body:appointment,updated_at:'2026-12-02T10:00:00Z',deleted:false};const deleted={...old,deleted:true,updated_at:'2026-12-02T11:00:00Z'};expect(mergeRecords([deleted],[old])[0]?.deleted).toBe(true);});
 it('rejects an invalid restore before touching local data',()=>expect(backupSchema.safeParse({app:'Mawaeedi',version:1,records:[{id:'bad'}]}).success).toBe(false));
});
