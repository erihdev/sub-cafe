// تطبيق فريق صُب: يحفظ الصفحة على الجوال لتعمل بلا إنترنت، ويعرض الإشعارات والتطبيق مغلق (للمدير التشغيلي والشركاء).
const C='sub-team-v16', PINC='sub-team-pin';
const API='https://script.google.com/macros/s/AKfycbyLF3MAe7sq1LGwAxI1lY5V63UiTcRdT2fR9Y8SJiLPDJ-jz7c8Yyw8yud5NZxa8H00/exec';
const FILES=['./','index.html','lang-en.js','lang-ar.js','lang-bn.js','food.js','qr-make.js','qr-read.js','tour.js','manifest.webmanifest','../brand/logo.svg','../icon-192.png','../icon-512.png','../icon-180.png'];
// السرعة: كل الملفات تُحمَّل مرة واحدة عند تثبيت النسخة ثم تُعرض من المحفوظ فورًا بلا انتظار الشبكة. نسخة جديدة = اسم مخزن جديد، تُحمَّل كاملة ثم تُعرض.
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sub-team-')&&x!==C&&x!==PINC).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
const ROOT=new URL('./',self.registration.scope).pathname;
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.host))return;
  const page=e.request.mode==='navigate'&&(u.pathname===ROOT||u.pathname===ROOT+'index.html');
  e.respondWith(caches.open(C).then(c=>(page?c.match('index.html'):c.match(e.request)).then(hit=>hit||fetch(e.request).then(r=>{
    if(r.ok||r.type==='opaque')c.put(e.request,r.clone());
    return r;
  }).catch(()=>c.match('index.html')))));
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
