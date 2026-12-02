import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { get, set } from 'idb-keyval';
import { supabase } from '@/integrations/supabase/client';
import type { User } from '@supabase/supabase-js';
import type { Json } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import { defaultSettings, mergeRecords, recordSchema, type RecordItem, type Appointment, type Note, type Settings } from './model';
import { registerOffline } from './offline';
type Store = { records:RecordItem[]; appointments:Appointment[]; notes:Note[]; settings:Settings; user:User|null; ready:boolean; syncStatus:string; online:boolean; save:(kind:RecordItem['kind'],body:RecordItem['body'])=>Promise<void>; remove:(id:string)=>Promise<void>; restore:(records:RecordItem[])=>Promise<void>; sync:()=>Promise<void> };
const Context=createContext<Store|null>(null);
export function StoreProvider({children}:{children:ReactNode}){
 const [records,setRecords]=useState<RecordItem[]>([]);const [user,setUser]=useState<User|null>(null);const [ready,setReady]=useState(false);const [online,setOnline]=useState(true);const [syncStatus,setSyncStatus]=useState('local');
 const current=useRef<RecordItem[]>([]);const scope=useRef('');const busy=useRef(false);const syncRef=useRef<()=>Promise<void>>(async()=>{});
 async function persist(next:RecordItem[],key=scope.current){if(!key)return;await set(key,next);if(key===scope.current){current.current=next;setRecords(next);}}
 async function sync(){
  if(busy.current||!user||!navigator.onLine||!ready)return;
  const key=scope.current;busy.current=true;setSyncStatus('syncing');
  try{
   const snapshot=current.current;
   for(let i=0;i<snapshot.length;i+=500){const {error}=await supabase.rpc('sync_mawaeedi_records',{records:snapshot.slice(i,i+500) as unknown as Json});if(error)throw error;}
   let remote:RecordItem[]=[];
   for(let start=0;;start+=1000){const {data,error}=await supabase.from('mawaeedi_records').select('id,kind,body,updated_at,deleted').eq('user_id',user.id).order('id').range(start,start+999);if(error)throw error;const rows=(data??[]).map(row=>recordSchema.parse(row));remote=remote.concat(rows);if(rows.length<1000)break;}
   if(key===scope.current){await persist(mergeRecords(current.current,remote),key);setSyncStatus('synced');}
  }catch(error){if(key===scope.current)setSyncStatus('error');console.error('Mawaeedi sync failed',error);}finally{busy.current=false;}
 }
 syncRef.current=sync;
 useEffect(()=>{
  let active=true;let generation=0;
  async function load(nextUser:User|null){const ticket=++generation;setReady(false);scope.current='';current.current=[];setRecords([]);setUser(nextUser);setSyncStatus(nextUser?'pending':'local');const key=`mawaeedi:v1:${nextUser?.id??'guest'}`;try{const saved=await get<unknown>(key);const parsed=Array.isArray(saved)?saved.map(r=>recordSchema.parse(r)):[];if(!active||ticket!==generation)return;scope.current=key;current.current=parsed;setRecords(parsed);setReady(true);}catch{if(active&&ticket===generation){scope.current=key;setReady(true);toast.error('تعذر قراءة النسخة المحلية. لا تحذف بيانات المتصفح.');}}}
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{void load(session?.user??null);});
  void supabase.auth.getUser().then(({data})=>{if(active)void load(data.user);});
  const updateOnline=()=>{setOnline(navigator.onLine);if(navigator.onLine)void syncRef.current();};updateOnline();window.addEventListener('online',updateOnline);window.addEventListener('offline',updateOnline);void registerOffline();
  const timer=window.setInterval(()=>{void syncRef.current();},60000);
  return()=>{active=false;subscription.unsubscribe();clearInterval(timer);window.removeEventListener('online',updateOnline);window.removeEventListener('offline',updateOnline);};
 },[]);
 useEffect(()=>{if(ready&&user)void syncRef.current();},[ready,user?.id]);
 async function save(kind:RecordItem['kind'],body:RecordItem['body']){if(!scope.current)throw new Error('الحفظ غير جاهز');const id=kind==='settings'?'settings':('id' in body?body.id:'');const item:RecordItem={id,kind,body,updated_at:new Date().toISOString(),deleted:false};await persist([...current.current.filter(r=>r.id!==id),item]);void syncRef.current();}
 async function remove(id:string){const row=current.current.find(r=>r.id===id);if(!row)return;await persist(current.current.map(r=>r.id===id?{...r,deleted:true,updated_at:new Date().toISOString()}:r));void syncRef.current();}
 async function restore(rows:RecordItem[]){const now=new Date().toISOString();await persist(mergeRecords(current.current,rows.map(r=>({...r,updated_at:now}))));await syncRef.current();}
 const appointments=records.filter(r=>r.kind==='appointment'&&!r.deleted).map(r=>r.body as Appointment);const notes=records.filter(r=>r.kind==='note'&&!r.deleted).map(r=>r.body as Note);const settings=(records.find(r=>r.kind==='settings'&&!r.deleted)?.body as Settings|undefined)??defaultSettings;
 useEffect(()=>{document.documentElement.dir=settings.language==='ar'?'rtl':'ltr';document.documentElement.lang=settings.language;document.documentElement.classList.toggle('dark',settings.dark);},[settings.language,settings.dark]);
 return <Context.Provider value={{records,appointments,notes,settings,user,ready,syncStatus,online,save,remove,restore,sync}}>{children}</Context.Provider>;
}
export function useStore(){const value=useContext(Context);if(!value)throw new Error('StoreProvider missing');return value;}
