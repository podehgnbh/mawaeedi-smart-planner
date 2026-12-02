export async function registerOffline(){
 if(!('serviceWorker' in navigator))return;
 const host=window.location.hostname.toLowerCase();
 const platform=['lovable.app','gpt-eng.com','gptengineer.run'].some(s=>host.endsWith(`.${s}`));
 const preview=platform && /^(?:(?:id-preview|preview)(?:-[a-z0-9]+)?--.+|project--.+-dev)$/.test(host.split('.')[0]??'');
 const excluded=['lovableproject.com','lovableproject-dev.com','beta.lovable.dev'].some(s=>host===s||host.endsWith(`.${s}`));
 if(!import.meta.env.PROD||window.self!==window.top||preview||excluded||new URLSearchParams(window.location.search).get('sw')==='off'){
  for(const registration of await navigator.serviceWorker.getRegistrations()){
   const worker=registration.active??registration.waiting??registration.installing;
   if(worker&&new URL(worker.scriptURL).pathname==='/sw.js')await registration.unregister();
  }return;
 }
 const {registerSW}=await import('virtual:pwa-register');
 registerSW({immediate:true,onRegisteredSW:async(_url,registration)=>{
  if(!registration)return;
  try{const cache=await caches.open(`workbox-runtime-${registration.scope}`);if(!(await cache.match(location.pathname)))await cache.add(location.pathname);}catch{ /* offline cache may not be available on first visit */ }
 }});
}
