// تطبيق فريق صُب: يحفظ الصفحة على الجوال لتعمل بلا إنترنت، ويعرض الإشعارات والتطبيق مغلق (للمدير التشغيلي والشركاء).
const C='sub-team-v13', PINC='sub-team-pin';
const API='https://script.google.com/macros/s/AKfycbyLF3MAe7sq1LGwAxI1lY5V63UiTcRdT2fR9Y8SJiLPDJ-jz7c8Yyw8yud5NZxa8H00/exec';
const FILES=['./','index.html','lang-en.js','lang-ar.js','lang-bn.js','qr-make.js','qr-read.js','tour.js','manifest.webmanifest','../brand/logo.svg','../icon-192.png','../icon-512.png','../icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sub-team-')&&x!==C&&x!==PINC).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{
    if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}
    return r;
  }).catch(()=>caches.open(C).then(c=>c.match(e.request).then(r=>r||c.match('index.html')))));
});
// نص الإشعار يُجلب من سجل صُب برمز صاحب الجوال المحفوظ على جهازه
async function noticeText(){
  try{
    const c=await caches.open(PINC);const r=await c.match('./__pin');if(!r)return '';
    const pin=await r.text();
    const j=await (await fetch(API,{method:'POST',body:JSON.stringify({op:'inbox',pin})})).json();
    return (j&&j.ok&&j.text)||'';
  }catch(e){return '';}
}
self.addEventListener('push',e=>{
  e.waitUntil(noticeText().then(t=>self.registration.showNotification('صُب · التشغيل',{
    body:t||'فيه جديد في تشغيل المقهى',icon:'../icon-192.png',badge:'../icon-192.png',tag:'sub-team',renotify:true,lang:'ar',dir:'rtl'})));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const u=new URL('./#home',self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{
    for(const w of ws){if(w.url.indexOf(self.registration.scope)===0&&'focus' in w)return w.focus();}
    return self.clients.openWindow(u);
  }));
});
