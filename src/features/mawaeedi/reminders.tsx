import { useEffect, useRef, useState } from 'react';
import { addDays } from 'date-fns';
import { Bell, Check, Clock3, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStore } from './store';
import { useLanguage } from './ui';
import { occurrences, reminderAt, shouldRemind, snoozeAt, snoozeMinutes, type ReminderState } from './model';
type AlertItem={id:string;title:string;kind:'appointment'|'note';key:string};
export function ReminderCenter({open,onClose}:{open:boolean;onClose:()=>void}){
 const store=useStore();const {t}=useLanguage();const ref=useRef(store);ref.current=store;const [alerts,setAlerts]=useState<AlertItem[]>([]);const running=useRef(false);
 useEffect(()=>{
  async function tick(){const s=ref.current;if(!s.ready||running.current)return;running.current=true;try{const now=new Date();const rows=occurrences(s.appointments,addDays(now,-30),addDays(now,1));const incoming:AlertItem[]=[];
   for(const row of rows){if(row.status!=='pending')continue;const a=row.appointment;const state=a.reminders[row.key];const due=reminderAt(row.date,a.reminder);if(!shouldRemind(now,due,state))continue;const next={acknowledged:false,nextAt:snoozeAt(now,s.settings.followUp),lastAt:now.toISOString()};await s.save('appointment',{...a,reminders:{...a.reminders,[row.key]:next}});incoming.push({id:`${a.id}:${row.key}`,title:a.title,kind:'appointment',key:row.key});}
   for(const note of s.notes){if(note.reviewed||!note.remindAt||!shouldRemind(now,new Date(note.remindAt),note.reminderState))continue;await s.save('note',{...note,reminderState:{acknowledged:false,nextAt:snoozeAt(now,s.settings.followUp),lastAt:now.toISOString()}});incoming.push({id:note.id,title:note.title,kind:'note',key:note.id});}
   if(incoming.length){setAlerts(previous=>{const map=new Map(previous.map(x=>[x.id,x]));for(const x of incoming)map.set(x.id,x);return [...map.values()];});if('Notification' in window&&Notification.permission==='granted'){for(const x of incoming){try{const n=new Notification(x.title,{body:s.settings.language==='ar'?'لديك تذكير من مواعيدي':'A reminder from Mawaeedi',tag:x.id,silent:!s.settings.sound,icon:'/app-icon-192.png'});n.onclick=()=>window.focus();}catch{/* foreground system notifications not supported by every mobile browser */}}}}
  }finally{running.current=false;}}
  const timer=setInterval(()=>{void tick();},15000);void tick();return()=>clearInterval(timer);
 },[]);
 async function action(alert:AlertItem,minutes?:number){const s=ref.current;const state:ReminderState={acknowledged:minutes===undefined,nextAt:minutes===undefined?new Date().toISOString():snoozeAt(new Date(),minutes)};if(alert.kind==='appointment'){const a=s.appointments.find(a=>alert.id.startsWith(`${a.id}:`));if(a)await s.save('appointment',{...a,reminders:{...a.reminders,[alert.key]:state}});}else{const n=s.notes.find(n=>n.id===alert.id);if(n)await s.save('note',{...n,reviewed:minutes===undefined,reminderState:state});}setAlerts(rows=>rows.filter(x=>x.id!==alert.id));}
 const visible=alerts.filter(a=>a.kind==='note'?store.notes.some(n=>n.id===a.id&&!n.reviewed):store.appointments.some(n=>a.id.startsWith(`${n.id}:`)&&!n.outcomes[a.key]&&!n.reminders[a.key]?.acknowledged));
 if(!open&&visible.length===0)return null;
 return <aside className="reminder-panel"><div className="section-title"><h2><Bell/>{t('التذكيرات','Reminders')} <span className="count-badge">{visible.length}</span></h2><Button variant="ghost" size="icon" aria-label={t('إغلاق','Close')} onClick={()=>{setAlerts([]);onClose();}}><X/></Button></div>{visible.length===0?<p className="muted-text">{t('لا توجد تذكيرات مستحقة الآن','No reminders due right now')}</p>:visible.map(a=><div className="reminder-item" key={a.id}><h3>{a.title}</h3><Button size="sm" onClick={()=>{void action(a);}}><Check/>{t('تم الاطلاع','Acknowledged')}</Button><div className="snooze-actions"><Clock3/>{snoozeMinutes.map(m=><Button key={m} size="sm" variant="outline" onClick={()=>{void action(a,m);}}>{m===60?t('ساعة','1h'):`${m} ${t('د','m')}`}</Button>)}</div></div>)}<small className="muted-text">{t('تنبيهات أثناء فتح التطبيق فقط؛ إشعارات الإغلاق غير مفعّلة.','Foreground alerts only. Closed-app push is not enabled.')}</small></aside>;
}
