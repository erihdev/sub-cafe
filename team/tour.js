/* الشروح المتحركة لتطبيق فريق صُب: مشاهد مرسومة بلا صوت، والتعليق بلغة المستخدم (من ملف اللغة: L.tour).
   كل شرح = مشاهد قصيرة تتتابع وحدها، مع إيقاف وتقديم وإعادة. الرسم كله بألوان الهوية. */
window.SUBTOUR=(function(){
'use strict';
const K='var(--ink)', A='var(--accent)', M='var(--tm,#E8D5AF)', B='var(--bg)', W='var(--surface)';
/* ---------- عُدّة الرسم (لوحة 360×270) ---------- */
const a=(cls,d,inner,ex)=>`<g class="t-${cls}" style="--d:${d||0};${ex||''}">${inner}</g>`;
const r=(x,y,w,h,f,rx,st,sw)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx==null?6:rx}" fill="${f||'none'}"${st?` stroke="${st}" stroke-width="${sw||2.5}"`:''}/>`;
const c=(x,y,rad,f,st,sw)=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${f||'none'}"${st?` stroke="${st}" stroke-width="${sw||2.5}"`:''}/>`;
const p=(d,st,w,f,ex)=>`<path d="${d}" fill="${f||'none'}" stroke="${st||K}" stroke-width="${w||2.5}" stroke-linecap="round" stroke-linejoin="round" ${ex||''}/>`;
const tx=(x,y,s,sz,f,anc,ex)=>`<text x="${x}" y="${y}" font-size="${sz||14}" font-weight="700" fill="${f||K}" text-anchor="${anc||'middle'}" direction="ltr" ${ex||''}>${s}</text>`;
const num=(x,y,to,sz,f,d,dec,anc)=>`<text x="${x}" y="${y}" font-size="${sz||14}" font-weight="700" fill="${f||K}" text-anchor="${anc||'middle'}" direction="ltr" data-n="${to}" data-d="${d||0}" data-dec="${dec||0}">0</text>`;
let ICN={lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>'};
const ico=(n,x,y,s,col,sw)=>`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${col||K}" stroke-width="${sw||2}" stroke-linecap="round" stroke-linejoin="round">${ICN[n]||''}</svg>`;
const blob=(x,y,rad)=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${M}" opacity=".55"/>`;
const check=(x,y,s,d,cls)=>a(cls||'pop',d,c(x,y,s,A)+p(`M${x-s*.45} ${y+s*.05}l${s*.3} ${s*.3}l${s*.55}-${s*.58}`,B,Math.max(2.4,s*.22)));
const cross=(x,y,s,d,cls)=>a(cls||'pop',d,c(x,y,s,K)+p(`M${x-s*.38} ${y-s*.38}l${s*.76} ${s*.76}M${x+s*.38} ${y-s*.38}l-${s*.76} ${s*.76}`,B,Math.max(2.4,s*.22)));
const tap=(x,y,d)=>a('rip',d,c(x,y,13,'none',A,3))+a('dot',d,c(x,y,9,A));
const line=(x,y,w,d,f,h)=>a('grow',d,r(x,y,w,h||6,f||M,3));
const phone=(x,y,inner,sc)=>`<g transform="translate(${x} ${y}) scale(${sc||1})">${r(0,0,124,224,K,22)}${r(5,5,114,214,B,17)}<rect x="45" y="9" width="34" height="6" rx="3" fill="${K}"/><g transform="translate(12 24)">${inner}</g></g>`;   // الداخل 100×186
const wave=(x,y,w,col,sw)=>p(`M${x} ${y}c${w*.18}-${w*.16} ${w*.3} ${w*.16} ${w*.5} 0s${w*.32} -${w*.16} ${w*.5} 0`,col||A,sw||3);   // موجة شعار رمزية
const person=(x,y,f,s)=>{ s=s||1; return `<g transform="translate(${x} ${y}) scale(${s})">${p('M-17 36a17 17 0 0 1 34 0z',K,2.5,f||M)}${c(0,0,11,W,K)}</g>`; };
const qr=(x,y,s)=>{ const u=s/9, on='111111101,100000100,101110101,101110100,101110101,100000100,111111101,000000000,101101011'.split(','); let h=r(x-u,y-u,s+2*u,s+2*u,'#fff',u,K,2);
  on.forEach((row,j)=>{ for(let i=0;i<9;i++) if(row[i]==='1') h+=`<rect x="${(x+i*u).toFixed(1)}" y="${(y+j*u).toFixed(1)}" width="${(u+.3).toFixed(1)}" height="${(u+.3).toFixed(1)}" fill="${K}"/>`; }); return h; };
const coin=(x,y,rad)=>c(x,y,rad||8,M,K)+c(x,y,(rad||8)*.45,'none',K,1.5);
const coins=(x,y,n)=>{ let h=''; for(let i=0;i<n;i++) h+=`<ellipse cx="${x}" cy="${y-i*5}" rx="13" ry="5" fill="${M}" stroke="${K}" stroke-width="2"/>`; return h; };
const note=(x,y,w)=>r(x,y,w||34,20,M,4,K,2)+c(x+(w||34)/2,y+10,5,'none',K,1.5);
const drawer=(x,y)=>r(x,y,150,70,W,10,K)+r(x+8,y+8,134,36,M,6,K,2)+p(`M${x+52} ${y+8}v36M${x+98} ${y+8}v36`,K,2)+r(x+56,y+52,38,8,K,4);
const safe=(x,y,s)=>{ s=s||1; return `<g transform="translate(${x} ${y}) scale(${s})">${r(0,0,96,100,K,12)}${r(8,8,80,84,M,8)}${c(48,50,17,W,K)}${p('M48 37v8M48 50l9 6',K,2.5)}${r(70,20,6,14,K,3)}${r(70,66,6,14,K,3)}${r(12,100,14,8,K,2)}${r(70,100,14,8,K,2)}</g>`; };
const bag=(x,y)=>p(`M${x-13} ${y+18}c-6-14 2-22 8-27h10c6 5 14 13 8 27z`,K,2.5,M)+p(`M${x-6} ${y-9}l-3-7h18l-3 7`,K,2.5,M)+c(x,y+6,4,'none',K,1.5);
const paper=(x,y,w,h,lines,bold)=>{ let s=r(x,y,w,h,'#fff',5,K,2); for(let i=0;i<lines;i++) s+=r(x+7,y+10+i*9,(i%3===2?w*.45:w-14),3,M,1.5); if(bold) s+=r(x+7,y+h-14,w-14,5,K,2.5); return s; };
const box3=(x,y,s,f)=>{ s=s||1; return `<g transform="translate(${x} ${y}) scale(${s})">${p('M0 12l22-10l22 10v24l-22 10l-22-10z',K,2.5,f||M)}${p('M0 12l22 10l22-10M22 22v24',K,2.2)}</g>`; };
const cup=(x,y,s,f)=>{ s=s||1; return `<g transform="translate(${x} ${y}) scale(${s})">${p('M0 0h30l-4 34a5 5 0 0 1-5 4h-12a5 5 0 0 1-5-4z',K,2.5,f||W)}${p('M3 9h24',K,2)}</g>`; };
const steam=(x,y,d)=>a('steam',d,p(`M${x} ${y}c-5-6 5-9 0-16`,A,2.5))+a('steam',d+.5,p(`M${x+11} ${y}c-5-6 5-9 0-16`,A,2.5));
const bubble=(x,y,s,d)=>a('pop',d,r(x-20,y-14,40,28,W,12,K)+p(`M${x-6} ${y+14}l-4 8l11-8`,K,2.5,W)+tx(x,y+5,s,13));
const cam=(x,y,s)=>{ s=s||1; return `<g transform="translate(${x} ${y}) scale(${s})">${r(0,8,56,38,W,9,K)}${r(18,0,20,10,W,4,K)}${c(28,27,11,M,K)}${c(28,27,4,K)}</g>`; };
const flash=(d)=>a('flash',d,`<rect x="0" y="0" width="360" height="270" fill="#fff"/>`);
const pillt=(x,y,w,s,f,tc,d,cls)=>a(cls||'pop',d,r(x,y,w,18,f,9)+tx(x+w/2,y+13,s,10.5,tc));
const cal=(x,y,s,lbl)=>{ s=s||1; return `<g transform="translate(${x} ${y}) scale(${s})">${r(0,4,44,40,W,8,K)}${r(0,4,44,13,A,8)}${p('M11 0v8M33 0v8',K,2.5)}${lbl?tx(22,37,lbl,15):''}</g>`; };
const truck=(x,y)=>r(x,y,62,34,M,6,K)+p(`M${x+62} ${y+10}h22l12 12v12h-34z`,K,2.5,W)+c(x+18,y+38,8,W,K)+c(x+76,y+38,8,W,K);
const bank=(x,y)=>p(`M${x} ${y+26}l44-24l44 24z`,K,2.5,M)+r(x+4,y+26,80,8,W,2,K,2)+[14,36,58].map(i=>r(x+i,y+38,10,34,W,2,K,2)).join('')+r(x-2,y+74,92,9,K,3);
const signp='M0 22c8-22 14-22 14-6s8 14 12-4s10-8 12 6s10 2 16-8s12 4 20 0';

const bin=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s||1})">${p('M4 10l3 34h22l3-34z',K,2.5,W)}${p('M0 10h36M12 10v-7h12v7M14 18v18M22 18v18',K,2.5)}</g>`;
const dash='stroke-dasharray="5 6"';
const boss=f=>(f.who='boss',f), partner=f=>(f.who='partner',f);   // مشاهد لا يراها إلا المدير التشغيلي والشركاء، أو الشركاء وحدهم

/* ---------- المشاهد ---------- */
const SC={
start:[
 // 1) اختر اللغة
 ()=>blob(60,50,46)+blob(310,220,54)+phone(118,22,
    wave(34,8,32)+a('fade',.2,r(4,26,28,14,'none',7,A,2)+r(36,26,28,14,'none',7,A,2)+r(68,26,28,14,'none',7,A,2))+a('pop',2.1,r(36,26,28,14,A,7))
    +a('up',.5,r(4,50,92,48,K,12)+c(24,74,13,'none',A,3)+r(44,64,44,6,B,3)+r(44,76,30,5,A,2.5))+line(4,110,92,.8)+line(4,122,70,1)+line(4,134,84,1.2))
   +bubble(52,78,'ع',.9)+bubble(306,64,'EN',1.2)+bubble(300,170,'বা',1.5)+tap(180,59,1.9),
 // 2) الدخول بالرمز
 ()=>blob(300,60,50)+a('right',.2,r(18,96,84,54,W,10,K)+ico('user',28,104,22)+[0,1,2,3,4,5].map(i=>c(34+i*11,138,3.2,K)).join('')+r(58,108,34,5,M,2.5)+r(58,119,24,5,M,2.5))
   +a('flow',.9,p('M104 122c20-16 34-16 46 0',A,2.5,null,'stroke-dasharray="5 6"'))
   +phone(150,22,wave(34,8,32)+a('fade',.3,r(4,40,92,24,W,8,A,2))+[0,1,2,3,4,5].map(i=>a('pop',1.2+i*.22,c(18+i*13,52,3.6,K))).join('')+a('fade',.4,r(4,72,92,22,A,9))
     +a('pop',3.4,r(4,104,92,26,W,10,K,2)+ico('user',10,108,18)+r(34,112,36,5,K,2.5)+r(34,121,22,4,M,2))+check(86,117,8,3.7))+tap(212,117,2.8),
 // 3) الأقسام في الأسفل
 ()=>blob(56,210,50)+blob(312,60,40)+phone(118,22,
    wave(34,8,32)+a('show',.3,r(4,30,92,50,K,12)+line(4,92,92,.5)+line(4,104,70,.6),'--t:1.5s')+a('show',1.8,[0,1,2,3].map(i=>r(4,30+i*18,12,12,'none',4,A,2)+r(22,33+i*18,70-i*8,6,M,3)).join(''),'--t:1.5s')
    +a('show',3.3,[0,1,2].map(j=>[0,1,2,3,4,5,6].map(i=>r(4+i*13.4,30+j*20,11,15,[M,A,K][(i+j)%3],3)).join('')).join(''),'--t:1.5s')+a('fade',4.8,r(4,30,44,36,M,8)+r(52,30,44,36,M,8)+r(4,72,44,36,M,8)+r(52,72,44,36,M,8))
    +r(-7,152,114,2,M,0)+['home','daily','roster','coffee','sub'].map((n,i)=>ico(n,3+i*20,160,15,K)).join('')
    +['home','daily','roster','coffee'].map((n,i)=>a(i<3?'show':'pop',.3+i*1.5,r(2+i*20,157,17,21,A,6)+ico(n,3+i*20,160,15,B),'--t:1.5s')).join(''))
   +tap(141,214,.2)+tap(161,214,1.7)+tap(181,214,3.2)+tap(201,214,4.7),
 // 4) ثبّت التطبيق
 ()=>blob(70,70,50)+blob(300,200,46)+phone(118,22,[0,1,2,3,4,5,6,7].filter(i=>i!==4).map(i=>a('fade',.1+i*.06,r(6+(i%3)*32,20+Math.floor(i/3)*36,24,24,M,7))).join('')
    +a('drop',1.2,r(38,56,24,24,A,7)+wave(42,69,16,B,2.5))+r(22,150,56,20,M,10))+tap(180,206,.6)+check(246,88,12,2.5),
 // 5) الإشعارات
 ()=>blob(300,70,56)+a('swing',.4,ico('bell',34,70,70,A,1.8))+a('pop',1.1,c(92,80,9,K)+tx(92,84.5,'1',11,B))
   +phone(168,22,a('fade',.2,tx(50,124,'5:10',24,K)+r(30,136,40,4,M,2))+a('down',1.4,r(2,2,96,36,W,10,K,2)+r(8,9,14,14,A,4)+r(28,10,44,5,K,2.5)+r(28,21,60,4,M,2))+a('down',2.6,r(2,42,96,30,W,10,M,2)+r(8,49,12,12,M,4)+r(26,51,52,4,M,2)+r(26,60,36,4,M,2)))
   +a('rip',1.4,c(230,60,20,'none',A,3))
],
att:[
 // 1) الباركود معلّق داخل صُب
 ()=>blob(290,70,60)+r(0,214,360,3,M,0)+a('pop',.3,r(54,32,112,150,W,8,K)+wave(86,50,48)+qr(77,70,66)+r(84,154,52,6,M,3)+c(110,30,5,A,K,2))
   +a('left',1,person(262,150,M,1.5))+a('left',1.4,`<g transform="rotate(-12 226 150)">${r(214,128,24,44,K,6)}${r(217,132,18,34,B,3)}</g>`),
 // 2) امسح الباركود
 ()=>blob(60,60,44)+blob(316,214,40)+phone(118,22,r(-7,-19,114,214,K,17)+qr(26,48,48)+a('fade',.3,p('M12 50v-18h18M88 50v-18h-18M12 96v18h18M88 96v18h-18',B,3))+a('scan',.6,r(10,40,80,3,A,1.5))+a('pop',3.2,c(50,150,15,A)+p('M43 150l5 5l10-11',B,3)))
   +a('pop',.2,r(248,96,84,30,A,15)+ico('cam',256,102,18,B)+r(280,108,42,6,B,3))+tap(290,111,.5),
 // 3) موقعك داخل صُب
 ()=>a('fade',.1,c(140,138,92,M,null)+c(140,138,92,'none',A,2.5))+a('pulse',.6,c(140,138,60,'none',A,1.5))
   +a('pop',.4,p('M140 150c-16-18-20-26-20-34a20 20 0 0 1 40 0c0 8-4 16-20 34z',K,2.5,A)+c(140,115,7,B))
   +a('pop',1.2,r(176,160,16,26,K,4)+r(178,163,12,18,B,2))+check(200,154,11,1.8)
   +a('flow',2.6,p('M232 138h64',K,2,null,'stroke-dasharray="4 6"'),'--len:80')+a('pop',2.9,r(308,112,16,26,K,4)+r(310,115,12,18,B,2))+cross(332,106,11,3.5)+a('fade',3.2,tx(268,128,'350',12,K)),
 // 4) حضور ثم انصراف
 ()=>blob(60,216,44)+c(180,128,70,W,K,3)+a('draw',1.3,p('M180 58a70 70 0 1 1 -66 47',A,8),'--len:400;--t:2.6s')+p('M180 128v-34M180 128l24 14',K,3.5)+c(180,128,5,K)
   +a('pop',.5,r(22,56,92,44,W,12,K)+ico('enter',30,66,22,A)+tx(82,84,'6:00',15))+check(108,56,10,.9)
   +a('pop',3.6,r(246,156,92,44,W,12,K)+ico('enter',310,166,22,K)+tx(280,184,'3:00',15))+check(246,156,10,4)+a('fade',4.2,r(150,214,60,24,K,12))+num(180,231,8,13,B,4.2,0),
 // 5) ساعاتك اليومية والشهرية
 ()=>blob(300,60,50)+person(52,150,M,1.3)+r(96,206,236,3,K,1.5)+[38,52,46,60,50,0,56,48,62,54,40,58].map((h,i)=>h?a('rise',.4+i*.14,r(102+i*19,206-h,13,h,i===8?K:A,4)):r(102+i*19,196,13,8,'none',3,M,2)).join('')
   +a('pop',2.6,r(196,34,128,50,K,16))+num(266,67,182,22,B,2.7,0,'end')+a('fade',2.7,tx(268,67,':30',22,B,'start'))
],
daily:[
 // 1) اختر ورديتك
 ()=>blob(180,236,70)+[['sun',0],['set',1],['moon',2]].map(([n,i])=>a('pop',.2+i*.25,r(28+i*106,70,92,112,W,20,K)+c(74+i*106,112,26,M)+ico(n,56+i*106,94,36,K)+r(52+i*106,152,44,7,M,3.5))).join('')
   +a('pop',2,r(134,70,92,112,K,20)+c(180,112,26,A)+ico('set',162,94,36,B)+r(158,152,44,7,B,3.5))+tap(180,160,1.7),
 // 2) قائمة واحدة مشتركة
 ()=>blob(50,60,44)+phone(118,22,r(4,6,92,16,M,8)+r(36,6,28,16,A,8)+[0,1,2,3,4].map(i=>r(4,36+i*26,16,16,'none',5,A,2)+r(26,41+i*26,[58,44,62,50,56][i],6,M,3)).join('')
    +[0,1,2,3].map(i=>a('pop',.7+i*.8,r(4,36+i*26,16,16,A,5)+p(`M8 ${44+i*26}l3.5 3.5l6-7`,B,2.5))+a('pop',1+i*.8,c(90,44+i*26,7,[K,A,K,A][i]))).join(''))
   +a('right',.3,person(46,112,M,1.1))+a('left',.5,person(314,112,A,1.1))+a('left',.7,person(314,206,K,1.1))+a('right',.9,person(46,206,W,1.1))
   +a('flow',1,p('M66 128h44',A,2.5,null,'stroke-dasharray="4 6"'),'--len:60')+a('flow',1.8,p('M294 128h-44',A,2.5,null,'stroke-dasharray="4 6"'),'--len:60')+a('flow',2.6,p('M294 216h-44',A,2.5,null,'stroke-dasharray="4 6"'),'--len:60')+a('flow',3.4,p('M66 216h44',A,2.5,null,'stroke-dasharray="4 6"'),'--len:60'),
 // 3) الحلقة تمتلئ
 ()=>blob(60,60,50)+blob(304,214,50)+c(180,130,78,'none',M,16)+a('draw',.4,`<circle cx="180" cy="130" r="78" fill="none" stroke="${A}" stroke-width="16" stroke-linecap="round" transform="rotate(-90 180 130)"/>`,'--len:491;--t:3s')
   +a('out',3.4,num(166,142,9,40,K,.4,0)+tx(206,142,'/9',26,A))+a('pop',3.6,c(180,130,48,A)+p('M158 132l16 16l30-34',B,8))
],
close:[
 // 1) من الورقتين إلى التطبيق
 ()=>blob(180,236,60)+a('up',.2,paper(22,40,74,150,12,true))+a('up',.5,r(266,120,76,70,K,10)+r(274,128,60,22,M,4)+[0,1,2].map(i=>[0,1,2].map(j=>c(284+i*20,160+j*9,2.6,B)).join('')).join('')+paper(280,44,48,84,6,true))
   +phone(118,22,wave(34,8,32)+[0,1,2].map(i=>a('fade',.8,r(4,30+i*40,44,22,W,7,A,2)+r(52,30+i*40,44,22,W,7,A,2))).join('')
     +a('pop',2,tx(26,46,'1250',10))+a('pop',2.5,tx(74,46,'1250',10))+a('pop',3,tx(26,86,'430',10))+a('pop',3.5,tx(74,86,'425',10)))
   +a('draw',1.2,p('M98 86c14-12 22-12 32-8',A,2.5),'--len:50')+a('draw',1.7,p('M278 86c-16-14-26-14-36-8',A,2.5),'--len:60'),
 // 2) مدى وفيزا: التطبيق يحسب الفرق
 ()=>blob(56,60,44)+a('up',.2,r(40,40,280,84,W,18,K)+ico('cash',54,54,26,A)+r(92,58,84,34,B,10,A,2)+r(188,58,84,34,B,10,A,2)+tx(134,81,'1250',16)+tx(230,81,'1250',16))+a('pop',1.2,tx(181,83,'=',18,A))+check(296,75,14,1.5)
   +a('up',2.2,r(40,146,280,84,W,18,K)+ico('cash',54,160,26,K)+r(92,164,84,34,B,10,A,2)+r(188,164,84,34,B,10,A,2)+tx(134,187,'430',16)+tx(230,187,'425',16))+a('pop',3.2,tx(181,189,'≠',18,K))+a('pop',3.6,r(280,170,34,24,K,12)+tx(297,187,'5',14,B)),
 // 3) الكاش: 500 ثابتة + المبيعات، ثم العدّ
 ()=>blob(304,60,50)+a('up',.2,drawer(20,150))+a('pop',.6,coins(52,186,3)+coins(96,186,2))+a('pop',.9,note(118,166,36))
   +a('pop',.5,r(30,48,92,46,W,14,K)+tx(66,78,'500',20)+c(110,50,11,K)+ico('lock',102,42,16,B))+a('pop',1.6,tx(142,80,'+',22,A))+a('pop',1.9,r(162,48,92,46,W,14,A)+tx(208,78,'610',20,A))
   +a('pop',2.8,tx(272,80,'=',22,K))+a('pop',3.1,r(196,150,140,70,K,18))+num(266,196,1110,30,B,3.2,0),
 // 4) فرق؟ اختر السبب، ولا تغيّر الأرقام
 ()=>blob(50,214,44)+phone(118,22,a('fade',.2,r(4,6,92,22,K,11)+tx(50,22,'5.00',12,B))+[0,1,2,3,4].map(i=>a('up',.5+i*.15,r(4,38+i*28,92,22,W,8,M,2)+r(12,46+i*28,[60,72,50,66,44][i],6,M,3))).join('')+a('pop',2.2,r(4,66,92,22,K,8)+r(12,74,72,6,B,3)))
   +tap(180,123,1.9)+a('shake',3,r(262,96,82,40,W,12,K)+tx(303,122,'425',17))+cross(340,96,12,3.6)+a('pop',3.2,ico('edit',26,96,44,K,1.8))+cross(66,96,12,3.6),
 // 5) إرجاع طلب: صوّر فاتورة الإرجاع
 ()=>blob(60,60,46)+a('up',.2,paper(46,48,86,150,11,true))+a('pop',.8,c(132,60,22,K)+p('M122 62a11 11 0 1 0 4-9M122 49v7h7',B,3))
   +a('right',1.4,cam(160,104,1.3))+flash(2.2)+a('pop',2.6,r(262,70,70,96,W,10,K)+paper(272,80,50,66,6,true))+check(332,70,12,3)+a('draw',2.4,p('M236 132h20',A,3),'--len:24'),
 // 6) صوّر الورقتين
 ()=>blob(304,214,50)+a('up',.2,paper(30,70,70,130,10,true)+paper(112,92,56,108,8,true))+a('down',.7,cam(196,30,1.5))+flash(1.6)+flash(2.8)
   +a('pop',1.9,r(202,130,62,84,W,10,K)+paper(210,138,46,58,5,true))+check(264,130,11,2.1)+a('pop',3.1,r(278,130,62,84,W,10,K)+paper(286,138,46,58,5,true))+check(340,130,11,3.3),
 // 7) وقّع وأرسل
 ()=>blob(60,216,44)+a('fade',.2,r(28,54,190,86,W,14,A,2.5)+p('M44 122h158',M,2,null,'stroke-dasharray="3 6"'))+a('draw',.6,`<g transform="translate(62 82) scale(1.7)">${p(signp,K,2.2)}</g>`,'--len:200;--t:1.8s')
   +a('pop',2.4,r(28,160,190,40,A,20)+p('M84 180l8 8l16-17',B,4)+r(118,176,70,8,B,4))+tap(123,180,2.8)
   +a('fly',3.3,p('M0 12l34-12l-10 30l-7-12z',K,2.5,M),'--fx:214px;--fy:170px;--tx:296px;--ty:92px')+a('pop',4.2,person(300,90,M,1.2))+a('swing',4.5,ico('bell',322,44,26,A))
],
drawer:[
 // 1) لا يؤخذ من الدرج شيء
 ()=>blob(300,60,54)+a('up',.2,drawer(104,120))+a('pop',.5,coins(136,156,3)+coins(180,156,4)+note(202,136,36))
   +a('reach',1.1,p('M0 0h44c8 0 8 12 0 12h-12c8 2 8 12 0 13h-8c6 3 4 12-4 12h-30z',K,2.5,W),'--fx:-70px;--fy:40px;--tx:40px;--ty:118px')+a('pop',2.6,c(180,150,60,'none',K,7)+p('M138 108l84 84',K,7)),
 // 2) تبقى 500 ويُجمع ما زاد
 ()=>blob(60,60,46)+a('up',.2,drawer(22,130))+a('pop',.5,coins(54,166,3))+a('pop',.6,r(34,84,64,34,W,12,K)+tx(66,107,'500',16)+c(96,84,10,K)+ico('lock',89,77,14,B))
   +a('mv',1.6,coins(100,166,3)+note(118,146,36),'--tx:176px;--ty:-18px')+a('pop',1.2,bag(290,150))+a('flow',1.5,p('M176 150c40-34 70-34 96-14',A,2.5,null,'stroke-dasharray="5 6"'),'--len:140')
   +a('pop',3.2,r(246,196,92,36,K,16))+num(292,220,415,18,B,3.3,0),
 // 3) عدّه واحفظه في الخزنة
 ()=>blob(54,214,46)+a('up',.2,safe(214,70,1.2))+a('mv',1,bag(60,110),'--tx:176px;--ty:28px')+phone(22,96,a('fade',.3,r(4,10,92,30,W,9,A,2)+tx(50,31,'415.25',12))+a('pop',1,r(4,52,92,26,A,13)+p('M30 65l6 6l11-12',B,3)),.62)
   +tap(59,151,1.8)+a('pop',2.8,r(226,36,104,30,K,15))+num(278,57,415.25,15,B,2.9,2)+check(330,70,13,3.6),
 // 4) الشريك يستلم ويؤكد كلاكما
 ()=>blob(180,236,60)+a('fade',.1,safe(24,84,.95))+a('mv',1,bag(134,134),'--tx:108px;--ty:6px')+a('up',.4,person(300,96,A,1.5))+a('up',.2,person(170,206,M,1.1))
   +check(196,196,11,2.6)+check(332,84,12,3)+a('flow',2.2,p('M188 196c40-10 74-30 96-56',A,2.5,null,'stroke-dasharray="5 6"'),'--len:150'),
 // 5) إيداع بنكي كل عشرة أيام مع صورة الإيصال
 ()=>blob(60,60,46)+a('up',.2,bank(40,84))+a('mv',.9,bag(-10,196),'--tx:92px;--ty:-34px')+a('pop',2,paper(160,96,58,84,6,true))+a('right',2.3,cam(150,188,.9))+flash(3)+check(222,96,11,3.3)
   +a('pop',.6,cal(262,56,1.6,'10'))+a('draw',1.2,`<circle cx="297" cy="97" r="52" fill="none" stroke="${A}" stroke-width="5" stroke-linecap="round" transform="rotate(-90 297 97)"/>`,'--len:327;--t:2.6s')
],
train:[
 // 1) ست مراحل على مسار واحد
 ()=>{ const P=[[50,216],[108,150],[172,198],[232,120],[290,160],[314,70]];
   return blob(60,60,44)+a('draw',.2,p('M50 216C70 170 84 150 108 150S146 198 172 198S206 120 232 120S268 160 290 160S314 114 314 70',M,10),'--len:540;--t:1.8s')
    +P.map((q,i)=>a('pop',.6+i*.25,c(q[0],q[1],17,i?W:A,K)+(i?tx(q[0],q[1]+5,i+1,14):p(`M${q[0]-7} ${q[1]}l5 5l9-10`,B,3)))).join('')
    +a('pulse',2.4,c(108,150,25,'none',A,3))+a('pop',2.3,p('M314 53v-32',K,2.5)+p('M314 21l24 8l-24 8z',K,2.5,A)); },
 // 2) اقرأ البطاقات واحدة واحدة
 ()=>blob(304,214,48)+phone(118,22,
    r(4,4,92,16,M,8)+r(4,4,32,16,K,8)
    +a('show',.3,r(4,30,92,96,K,14)+c(26,54,12,'none',A,3)+r(14,78,70,6,B,3)+r(14,90,56,5,A,2.5)+r(14,101,62,5,A,2.5),'--t:2.5s')
    +a('left',2.7,r(4,30,92,96,W,14,K,2.5)+r(14,44,50,7,K,3.5)+r(14,60,70,5,M,2.5)+r(14,71,62,5,M,2.5)+r(14,82,68,5,M,2.5)+r(14,93,40,5,M,2.5))
    +[0,1,2,3].map(i=>c(32+i*12,140,3.5,i?M:A)).join('')+a('pop',2.8,c(44,140,3.5,A))
    +r(4,154,40,22,W,11,M,2)+r(52,154,44,22,A,11)+p('M68 165h10M74 161l4 4l-4 4',B,2.5))
   +tap(204,211,2.3)+a('right',.4,person(54,110,M,1.4)),
 // 3) طبّق مع المدرّب وعلّم ما أتقنته
 ()=>blob(60,224,40)+a('up',.2,r(20,86,128,92,K,14)+r(32,98,104,26,M,6)+c(48,111,5,K)+c(66,111,5,K)+r(94,105,34,12,W,6)+r(66,124,36,10,W,3)+r(14,178,140,9,K,4))
   +a('pop',.8,cup(69,138,.95))+steam(78,134,1.2)
   +a('up',.4,person(204,66,M,1.25))+a('up',.7,person(286,66,A,1.25))
   +a('up',1,r(170,132,170,110,W,16,K))+[0,1,2].map(i=>r(184,146+i*32,20,20,'none',6,A,2.5)+r(214,152+i*32,[104,84,96][i],8,M,4)+a('pop',1.8+i*.8,r(184,146+i*32,20,20,A,6)+p(`M189 ${156+i*32}l4 4l8-9`,B,3))).join(''),
 // 4) في «اختبر» يختبرك المدير ثم يضغط زر النجاح
 ()=>blob(300,224,40)+a('up',.2,person(56,62,M,1.2))+a('up',.4,person(132,62,A,1.2))+bubble(170,30,'?',.9)
   +a('up',.6,r(20,124,180,122,W,16,K)+[0,1,2].map(i=>c(38,146+i*20,4,A)+r(50,142+i*20,[124,100,112][i],7,M,3.5)).join('')+r(32,204,156,30,A,15)+p('M100 219l6 6l13-14',B,3.5))
   +tap(110,219,2)+a('pop',2.6,c(286,206,24,A,K)+p('M276 207l7 7l14-15',B,4))
   +c(286,96,40,'none',M,11)+a('draw',2.9,`<circle cx="286" cy="96" r="40" fill="none" stroke="${A}" stroke-width="11" stroke-linecap="round" transform="rotate(-90 286 96)"/>`,'--len:252;--to:210;--t:1s')+a('pop',3.4,tx(286,103,'1/6',19)),
 // 5) سجل التدريب يراه المدير، ويُحفظ ملفًّا
 ()=>blob(60,60,46)+a('up',.2,paper(36,44,100,150,13,true))+a('pop',.9,r(56,176,60,24,K,12)+tx(86,193,'PDF',12,B))
   +a('flow',1.5,p('M148 110c34-26 60-26 86-8',A,2.5,null,dash))+a('pop',1.9,person(292,74,A,1.4))
   +a('up',2.3,r(214,140,130,92,W,16,K))+[0,1,2].map(i=>c(232,160+i*26,7,[M,A,K][i],K,1.5)+r(246,156+i*26,86,8,M,4)+a('grow',2.7+i*.25,r(246,156+i*26,[86,58,30][i],8,A,4))).join('')
],
roster:[
 // 1) ثلاث ورديات، ومن معك الآن
 ()=>blob(60,60,40)+a('fade',.2,r(24,112,312,26,M,13)+r(128,112,104,26,A,0)+r(232,112,104,26,K,13)+r(232,112,20,26,K,0))
   +a('pop',.4,ico('sun',62,54,30,K))+a('pop',.55,ico('set',165,54,30,K))+a('pop',.7,ico('moon',269,54,30,K))
   +a('mv',1,p('M40 96l8 10l8-10z',K,2,K)+r(46,104,4,42,K,2),'--tx:132px;--ty:0px;--t:1.6s')
   +a('up',.9,person(76,186,M,1.1))+a('up',1.1,person(180,186,A,1.25))+a('up',1.3,person(284,186,W,1.1))+a('pop',2.8,c(180,198,44,'none',A,3.5))+a('pulse',3.1,c(180,198,44,'none',A,2.5)),
 // 2) اليوم، الأسبوع، الشهر، الفريق
 ()=>blob(56,210,50)+blob(312,60,40)+phone(118,22,
    r(4,4,92,18,M,9)+[0,1,2,3].map(i=>a(i<3?'show':'pop',.3+i*1.5,r(4+i*23,4,23,18,K,9),'--t:1.5s')).join('')
    +a('show',.3,[0,1,2].map(i=>r(4,32+i*34,92,28,W,9,M,2)+c(18,46+i*34,8,[M,A,K][i])+r(32,42+i*34,50,6,M,3)).join(''),'--t:1.5s')
    +a('show',1.8,[0,1,2,3].map(j=>[0,1,2,3,4,5,6].map(i=>r(4+i*13.4,32+j*24,11,19,[M,A,K,W][(i+j*2)%4],3,(i+j*2)%4===3?M:null,1.5)).join('')).join(''),'--t:1.5s')
    +a('show',3.3,[0,1,2,3,4].map(j=>[0,1,2,3,4,5,6].map(i=>r(4+i*13.4,32+j*18,11,14,(i*3+j)%5===0?A:M,3)).join('')).join(''),'--t:1.5s')
    +a('fade',4.8,[0,1,2,3].map(i=>`<g transform="translate(${28+(i%2)*46} ${52+Math.floor(i/2)*58})">${c(0,0,14,[M,A,K,W][i],K,2)}${r(-16,22,32,5,M,2.5)}</g>`).join('')))
   +tap(145,59,.2)+tap(168,59,1.7)+tap(191,59,3.2)+tap(214,59,4.7),
 // 3) المسؤول عن الدرج في كل وردية هو من يقفّل
 ()=>blob(180,240,60)+[['sun',0,M],['set',1,A],['moon',2,K]].map(([n,i,f])=>a('pop',.2+i*.25,r(28+i*106,50,92,156,W,20,K)+ico(n,62+i*106,60,24,K)+person(74+i*106,122,f,1.25)+r(52+i*106,184,44,7,M,3.5))).join('')
   +[0,1,2].map(i=>a('pop',1.4+i*.3,c(104+i*106,146,15,K)+ico('cash',94+i*106,136,20,B))).join('')
   +a('pop',2.8,r(134,50,92,156,'none',20,A,5))+check(226,50,13,3.1),
 // 4) المدير يعدّل الجدول فيصل الإشعار للجميع
 boss(()=>blob(60,236,40)+a('up',.2,r(16,36,176,150,W,14,K)+[0,1,2,3].map(j=>c(32,62+j*34,8,[M,A,K,W][j],K,2)+[0,1,2,3,4,5,6].map(i=>r(48+i*20,52+j*34,16,20,(i+j)%6===5?W:[M,A,K][(i+j)%3],4,(i+j)%6===5?M:null,1.5)).join('')).join(''))
   +tap(116,96,1)+a('pop',1.3,r(108,86,16,20,A,4)+r(104,82,24,28,'none',7,K,2.5))
   +a('pop',2,r(54,200,100,36,A,18)+p('M90 218l7 7l14-15',B,4))+tap(104,218,2.5)
   +[0,1,2].map(i=>a('pop',3+i*.25,person(246+(i%2)*62,60+i*66,[M,A,W][i],1.05))+a('swing',3.3+i*.25,ico('bell',262+(i%2)*62,34+i*66,22,A))).join(''))
],
store:[
 // 1) الأصناف وما وصل الحد الأدنى
 boss(()=>blob(300,236,40)+r(18,60,156,6,K,3)+r(18,130,156,6,K,3)+r(18,200,156,6,K,3)+p('M24 22v186M168 22v186',K,3)
   +[[34,19],[80,19],[124,19],[34,89],[80,89],[34,159]].map((q,i)=>a('pop',.2+i*.12,box3(q[0],q[1],.88,i===5?W:M))).join('')
   +a('up',.5,r(190,36,152,176,W,16,K))+[0,1,2].map(i=>r(204,54+i*52,76,8,K,4)+r(204,72+i*52,124,9,M,4.5)+a('grow',1.2+i*.3,r(204,72+i*52,[112,70,16][i],9,i===2?K:A,4.5))).join('')
   +a('pop',2.6,r(288,150,42,22,K,11)+tx(309,165,'!',14,B))+a('pulse',2.8,c(54,180,36,'none',K,3))),
 // 2) الاستلام مقابل طلب الشراء، بالسعر وتاريخ الانتهاء
 boss(()=>blob(60,60,40)+a('right',.2,truck(12,170))+[0,1,2].map(i=>a('pop',1+i*.25,box3(22+i*44,112,.85))).join('')
   +a('pop',.6,paper(36,24,64,72,5,true))+check(100,24,11,3.6)
   +phone(206,22,r(4,4,92,20,M,10)+r(12,11,40,6,K,3)+r(4,34,92,34,W,9,A,2)+r(12,40,36,5,M,2.5)
     +a('pop',2,r(4,78,44,30,W,9,A,2)+tx(26,98,'42',12))+a('pop',2.4,r(52,78,44,30,W,9,A,2)+ico('cal',57,85,16,K)+tx(82,98,'30',11))
     +a('pop',3,r(4,122,92,28,A,14)+p('M40 136l6 6l12-13',B,3.5)))
   +num(290,106,12,17,K,1.4,0)+tap(268,182,3.3)),
 // 3) الصرف مع سببه، والهدر يُكتب
 boss(()=>blob(304,60,44)+a('up',.2,box3(30,44,1.35))+a('flow',.8,p('M100 78h54',A,3,null,dash))+a('pop',1.1,cup(168,54,1.3))+steam(184,48,1.4)
   +a('pop',1.5,bin(268,50,1.2))
   +[0,1,2,3].map(i=>a('up',1.8+i*.15,r(28+(i%2)*156,158+Math.floor(i/2)*42,148,32,W,16,M,2)+r(46+(i%2)*156,171+Math.floor(i/2)*42,[70,92,60,80][i],7,M,3.5))).join('')
   +tap(258,174,2.8)+a('pop',3.1,r(184,158,148,32,K,16)+r(202,171,92,7,B,3.5))+a('flow',3.4,p('M276 152v-34',K,2.5,null,dash))),
 // 4) الجرد: ما عددته مقابل ما في النظام
 boss(()=>blob(304,224,40)+a('up',.2,r(34,34,190,206,W,14,K)+r(98,24,62,22,K,9))
   +[0,1,2,3].map(i=>a('fade',.5+i*.2,r(48,72+i*40,70,8,K,4)+r(48,86+i*40,44,5,M,2.5)+r(150,66+i*40,60,28,B,9,A,2))).join('')
   +[0,1,2,3].map(i=>num(180,86+i*40,[12,8,30,5][i],14,K,1.2+i*.5,0)).join('')
   +check(252,80,11,1.9)+check(252,120,11,2.4)+a('pop',3.1,r(236,148,62,26,K,13)+tx(267,166,'−2',14,B))+check(252,200,11,3.6)
   +a('right',.6,ico('edit',292,56,40,K,1.8))),
 // 5) طلب الشراء يعتمده الشريك
 boss(()=>blob(180,240,56)+a('up',.2,person(48,92,M,1.3))+a('mv',1.3,paper(88,54,64,92,7,true),'--tx:104px;--ty:0px')
   +a('up',.6,person(312,92,A,1.3))+check(256,54,13,2.5)
   +a('flow',3,p('M250 176c-60 30-120 30-178 4',A,2.5,null,dash))+a('swing',3.4,ico('bell',30,150,34,A))+a('pop',3.9,truck(132,196))),
 // 6) ما قارب الانتهاء ينبّهك
 boss(()=>blob(304,60,46)+[0,1,2].map(i=>a('up',.2+i*.2,box3(34+i*104,44,1.3,i===1?W:M)+r(30+i*104,116,66,24,i===1?K:W,12,i===1?null:M,2)+ico('cal',36+i*104,120,16,i===1?B:K)+tx(76+i*104,133,['24','3','60'][i],12,i===1?B:K))).join('')
   +a('pulse',2,c(167,74,36,'none',K,3))+a('swing',2.6,ico('bell',144,168,48,A,1.8))+a('pop',3.1,c(196,178,11,K)+tx(196,182.5,'3',12,B))),
 // 7) السجل: كل حركة باسم صاحبها ووقتها، والحذف يُبقي أثره
 boss(()=>blob(40,236,36)+a('up',.2,r(44,24,272,222,W,16,K))+[0,1,2,3].map(i=>a('fade',.5+i*.2,c(72,60+i*50,12,[M,A,K,M][i],K,2)+r(94,50+i*50,112,8,K,4)+r(94,66+i*50,72,6,M,3)+ico('clock',268,50+i*50,20,K)+r(232,57+i*50,26,7,M,3.5))).join('')
   +tap(150,104,2)+a('draw',2.6,p('M90 104h122',K,3.5),'--len:124;--t:.5s')+a('pop',3.2,r(92,112,104,18,K,9)+ico('user',98,114,14,B)+r(118,118,66,6,B,3))),
 // 8) الموردون: اسم المورد وما يورّده ورقمه
 boss(()=>blob(60,244,30)+[0,1,2].map(i=>a('up',.2+i*.2,r(16,22+i*74,186,60,W,16,K)+r(28,34+i*74,44,26,M,6,K,2)+c(38,64+i*74,5,W,K,2)+c(62,64+i*74,5,W,K,2)+r(84,36+i*74,86,9,K,4.5)+r(84,53+i*74,60,6,M,3))).join('')
   +phone(224,22,r(4,6,92,22,W,8,A,2)+r(12,14,40,6,M,3)+p('M80 15l5 5l5-5',K,2.5)+a('up',1.6,r(4,32,92,62,W,8,K,2)+[0,1,2].map(i=>r(12,40+i*18,[60,48,66][i],6,i===1?K:M,3)).join(''))+a('pop',2.8,r(4,6,92,22,K,8)+r(12,14,52,6,B,3)),.9)+tap(267,98,2.3))
],
board:[
 // 1) ملخّص اليوم
 boss(()=>blob(304,240,36)+a('up',.2,r(16,20,328,64,W,16,K))+[0,1,2].map(i=>a('pop',.5+i*.2,r(26+i*106,30,96,44,i===1?K:B,12))).join('')
   +[0,1,2].map(i=>num(74+i*106,59,[2290.75,10,415.25][i],15,i===1?B:K,.7+i*.2,2)).join('')
   +[0,1,2].map(i=>a('up',1.6+i*.25,r(16,98+i*52,328,42,W,14,M,2)+ico(['sun','set','moon'][i],28,108+i*52,22,K)+r(60,114+i*52,96,9,K,4.5))).join('')
   +check(318,119,12,2.5)+a('pop',2.9,r(282,160,50,22,K,11)+tx(307,175,'10',12,B))+a('pop',3.3,r(282,212,50,22,'none',11,M,2)+ico('clock',299,215,16,K))),
 // 2) التقفيلات وصور الورقتين
 boss(()=>blob(60,236,40)+a('up',.2,r(20,30,156,186,W,16,K)+ico('set',32,42,24,K)+r(64,50,84,9,K,4.5)+r(32,78,132,6,M,3)+r(32,92,100,6,M,3)+r(32,106,116,6,M,3)+r(32,132,80,28,A,14)+ico('cam',40,137,18,B)+r(64,143,38,6,B,3))
   +tap(72,146,1)+a('pop',1.6,paper(200,30,64,104,9,true))+a('pop',1.9,paper(276,30,64,104,9,true))
   +a('pop',2.7,r(200,150,140,40,K,14)+r(214,166,84,8,B,4)+tx(322,177,'5',15,B))
   +a('pop',3.3,c(248,84,24,'none',K,4.5)+p('M266 102l16 16',K,6))),
 // 3) حضور اليوم وساعات الشهر
 boss(()=>blob(310,36,30)+[0,1,2].map(i=>a('up',.2+i*.2,r(16,22+i*50,206,42,W,14,M,2)+c(38,43+i*50,12,[M,A,W][i],K,2)+r(58,38+i*50,64,9,K,4.5))).join('')
   +a('pop',1,r(150,32,62,22,M,11)+tx(181,47,'6:00',11))+a('pop',1.4,r(150,82,62,22,K,11)+tx(181,97,'6:20',11,B))+a('pop',1.8,r(150,132,62,22,'none',11,M,2)+ico('clock',173,135,16,K))
   +r(240,150,104,3,K,1.5)+[44,70,56].map((h,i)=>a('rise',2.2+i*.2,r(250+i*32,150-h,20,h,[M,A,K][i],5))).join('')
   +a('pop',3.4,r(16,186,206,56,W,14,K)+ico('clock',28,202,24,K)+r(62,200,72,28,B,9,A,2)+tx(98,219,'3:00',12)+r(146,200,64,28,A,14)+p('M168 214l6 6l12-13',B,3.5))
   +a('pop',3,r(240,186,104,56,K,14))+num(292,221,182,20,B,3.1,0)),
 // 4) تثبيت موقع صُب وطباعة باركود الحضور
 boss(()=>blob(44,36,30)+a('fade',.1,r(20,60,164,150,W,12,K)+r(20,60,164,26,M,12)+wave(74,68,56,K,3)+r(36,104,40,26,M,6)+r(92,104,76,10,M,5)+r(92,122,50,10,M,5)+r(84,196,36,14,B,0)+p('M84 210h36',K,3))
   +a('drop',.9,p('M102 172c-16-18-20-26-20-34a20 20 0 0 1 40 0c0 8-4 16-20 34z',K,2.5,A)+c(102,137,7,B))+a('pulse',1.5,c(102,170,46,'none',A,2.5))+a('pop',1.7,c(102,170,74,'none',A,2.5))
   +a('up',2.6,r(226,22,104,150,W,8,K)+wave(254,36,48)+qr(246,58,64)+r(252,146,52,6,M,3))+a('pop',2.3,r(208,160,140,62,K,12)+r(222,172,112,9,M,4.5)+c(328,206,5,A))),
 // 5) قوائم الورديات وتقدّم التدريب
 boss(()=>blob(300,246,30)+a('up',.2,r(16,24,158,222,W,16,K))+[0,1,2].map(i=>ico(['sun','set','moon'][i],28,40+i*68,22,K)+r(58,46+i*68,64,8,K,4)+r(28,72+i*68,134,9,M,4.5)+a('grow',.8+i*.3,r(28,72+i*68,[134,90,34][i],9,A,4.5))).join('')
   +a('up',.4,r(186,24,158,222,W,16,K))+[0,1,2,3].map(i=>c(206,52+i*52,11,[M,A,K,W][i],K,2)+r(226,44+i*52,64,8,K,4)+r(226,60+i*52,106,8,M,4)+a('grow',1.8+i*.25,r(226,60+i*52,[106,74,48,18][i],8,A,4))).join('')+check(336,30,11,3)),
 // 6) التنبيهات تأتيك وحدها
 boss(()=>a('swing',.3,ico('bell',144,92,72,A,1.8))+[['cash',34,30],['clock',254,30],['cal',34,176],['lock',254,176]].map(([n,x,y],i)=>a('pop',1+i*.55,r(x,y,72,62,W,16,K)+ico(n,x+22,y+10,28,K)+r(x+15,y+46,42,6,M,3))+a('pop',1.25+i*.55,c(x+68,y+4,10,K)+tx(x+68,y+9,'!',13,B))
      +a('flow',1.1+i*.55,p(`M${x<100?x+76:x-4} ${y+31}L${x<100?150:210} ${y<100?112:150}`,A,2.5,null,dash))).join('')),
 // 7) رموز الموظفين (للشركاء)
 partner(()=>blob(304,236,36)+a('up',.2,r(16,36,170,132,W,16,K)+ico('user',28,48,26,K)+r(62,54,100,10,M,5)+r(28,88,146,26,B,9,A,2)+r(38,98,64,6,M,3)+r(28,124,146,30,A,15)+p('M93 139h16M101 131v16',B,3.5))
   +tap(101,139,1.2)+a('pop',1.9,r(204,44,140,84,K,16)+ico('user',214,54,22,B)+r(244,61,70,8,B,4)+[0,1,2,3,4,5].map(i=>c(226+i*19,102,5.5,B)).join(''))
   +a('flow',2.7,p('M274 134v26',A,2.5,null,dash))+a('pop',3.1,person(274,196,M,1.2))
   +a('pop',3.8,c(56,214,24,W,K)+p('M46 216a11 11 0 1 0 4-9M46 203v7h7',K,3))),
 // 8) وثائق الموظفين: تواريخ الانتهاء والتنبيه قبلها
 boss(()=>blob(304,240,34)+[0,1,2].map(i=>a('up',.2+i*.2,r(20,24+i*76,214,62,W,16,K)+c(50,55+i*76,15,[M,A,W][i],K,2)+r(78,40+i*76,84,9,K,4.5)+r(78,58+i*76,70,20,i===1?K:B,10,i===1?null:M,2)+ico('cal',83,60+i*76,16,i===1?B:K)+tx(124,73+i*76,['240','7','95'][i],11,i===1?B:K))).join('')
   +a('pulse',1.7,c(112,144,30,'none',K,3))+a('swing',2.3,ico('bell',262,70,54,A,1.8))+a('pop',2.9,c(314,80,11,K)+tx(314,84.5,'7',12,B))+a('pop',3.3,ico('lock',268,170,40,K,1.8)))
],
info:[
 // 1) معايير القهوة: اضغط البطاقة تُفتح
 ()=>blob(52,60,40)+blob(312,220,40)+phone(118,22,wave(34,4,32)
    +[0,1,2,3,4,5].map(i=>{ const x=4+(i%2)*48, y=22+Math.floor(i/2)*42; return a('pop',.2+i*.12,r(x,y,44,36,W,9,M,2)+c(x+14,y+13,9,M)+ico(['cup','drop','clock','filter','star','spark'][i],x+7.5,y+6.5,13,K)+r(x+4,y+27,30,4,M,2)); }).join('')
    +a('pop',1.7,r(52,22,44,36,K,9)+c(66,35,9,B)+ico('drop',59.5,28.5,13,K)+r(56,49,30,4,B,2))
    +a('up',2.3,r(0,74,100,112,W,12,K,2.5)+r(10,88,54,8,K,4)+[0,1,2,3,4,5].map(i=>r(10,106+i*12,[78,64,72,52,68,40][i],5,M,2.5)).join('')))
   +tap(204,86,1.4)+a('left',.5,cup(268,84,1.5))+steam(284,78,.9),
 // 2) المنيو بالصور والأسعار
 ()=>blob(300,40,34)+[0,1,2].map(i=>a('up',.2+i*.25,r(18+i*110,44,104,170,W,16,K)+r(26+i*110,52,88,84,M,10)+cup(55+i*110,74,1,i===2?A:W)+r(30+i*110,148,64,9,K,4.5)+r(30+i*110,165,44,6,M,3))+a('pop',1.4+i*.25,r(66+i*110,182,46,22,A,11)+tx(89+i*110,197,['15','16','17'][i],12,B))).join('')
   +steam(64,68,1)+steam(174,68,1.3)+steam(284,68,1.6),
 // 3) أحجام الأكواب ومعلومات صُب
 ()=>blob(52,236,36)+r(20,132,320,3,K,1.5)+[.85,1.15,1.45,1.8].map((s,i)=>a('rise',.3+i*.25,cup([40,104,180,268][i],132-38*s,s,i%2?M:W))).join('')
   +[0,1].map(i=>a('up',1.6+i*.25,r(20,154+i*46,320,36,W,12,M,2)+ico(['store','palette'][i],32,162+i*46,20,A)+r(64,167+i*46,130,9,K,4.5)+p(`M316 ${168+i*46}l5 5l5-5`,K,2.5))).join('')
],
more:[
 // 1) اطلب إجازة يوم
 ()=>blob(56,60,42)+blob(310,224,38)+phone(118,22,
    r(4,4,92,18,M,9)+r(4,4,46,18,K,9)+[0,1,2,3].map(j=>[0,1,2,3,4,5,6].map(i=>r(4+i*13.4,32+j*18,11,14,M,3)).join('')).join('')
    +a('pop',1.3,r(44.2,68,11,14,A,3))+r(4,112,92,16,W,8,M,2)+r(10,118,40,4,M,2)+a('pop',2.2,r(4,138,92,24,A,12)+p('M40 150l6 6l12-13',B,3.5)))
   +tap(180,121,1)+tap(180,196,2.6)+a('left',.4,person(292,84,M,1.3))+a('pop',3.2,r(254,146,78,28,W,14,K)+ico('clock',262,151,18,K)+r(286,157,36,6,M,3)),
 // 2) تبديل: زميلك يداوم بدلك ويوافق
 ()=>blob(180,240,54)+a('up',.2,person(70,70,M,1.4))+a('up',.4,person(290,70,A,1.4))+a('pop',.9,cal(46,140,1.15,'21'))+a('pop',1.1,cal(264,140,1.15,'23'))
   +a('flow',1.6,p('M106 156c50-24 100-24 150 0',A,2.5,null,dash))+a('flow',2,p('M256 184c-50 24-100 24-150 0',K,2.5,null,dash))
   +a('pop',2.8,r(132,212,96,32,A,16)+p('M158 228l6 6l12-13',B,3.5)+r(184,224,32,7,B,3.5))+tap(180,228,3.1)+check(330,56,12,3.5),
 // 3) المدير يعتمد فيتعدّل الجدول ويصل الإشعار
 ()=>blob(304,244,30)+a('up',.2,person(46,54,K,1.15))+a('pop',.7,r(80,30,100,34,A,17)+p('M104 47l7 7l14-15',B,4)+r(132,43,36,8,B,4))+tap(130,47,1.1)
   +a('up',.5,r(16,100,200,146,W,14,K)+[0,1,2].map(j=>c(36,132+j*38,9,[M,A,W][j],K,2)+[0,1,2,3,4,5,6].map(i=>r(54+i*22,120+j*38,18,24,(i+j)%6===5?W:[M,A,K][(i+j)%3],4,(i+j)%6===5?M:null,1.5)).join('')).join(''))
   +a('pop',1.8,r(120,120,18,24,W,4,M,1.5)+r(116,116,26,32,'none',7,A,3))+a('pop',2.1,r(120,158,18,24,A,4)+r(116,154,26,32,'none',7,A,3))
   +[0,1].map(i=>a('pop',2.8+i*.3,person(276,74+i*104,[M,A][i],1.2))+a('swing',3.1+i*.3,ico('bell',298,38+i*104,26,A))).join(''),
 // 4) بلاغ عطل بصورة
 ()=>blob(304,244,30)+a('up',.2,r(20,104,128,92,K,14)+r(32,116,104,26,M,6)+c(48,129,5,K)+c(66,129,5,K)+r(94,123,34,12,W,6)+r(66,142,36,10,W,3)+r(14,196,140,9,K,4))
   +a('shake',.8,c(136,100,17,W,K)+tx(136,107,'!',20,K))+a('right',1.3,cam(40,30,1.1))+flash(2)
   +phone(206,22,[0,1,2].map(i=>r(4,6+i*24,92,19,i?W:K,8,i?M:null,2)+r(12,13+i*24,[60,50,66][i],5,i?M:B,2.5)).join('')
     +a('pop',2.4,r(4,84,44,36,W,8,K,2)+r(8,88,36,28,M,5)+c(26,102,7,K))+r(54,90,40,5,M,2.5)+r(54,100,30,5,M,2.5)+a('pop',3,r(4,132,92,26,A,13)+p('M40 145l6 6l12-13',B,3.5)))+tap(268,191,3.3),
 // 5) يصل للمدير والشركاء ويبقى حتى يُغلق
 ()=>blob(300,60,40)+a('swing',.3,ico('bell',24,30,40,A,1.8))+a('up',.4,person(98,60,K,1.2))+a('up',.6,person(160,60,A,1.2))
   +a('up',.9,r(20,116,206,124,W,16,K)+c(44,142,11,K)+tx(44,147.5,'!',14,B)+r(64,136,112,9,K,4.5)+r(64,153,80,6,M,3)+r(32,186,122,30,B,9,A,2)+r(40,198,72,6,M,3)+r(162,186,52,30,A,15)+p('M179 201l6 6l11-12',B,3.5))
   +tap(188,201,2.2)+check(44,142,13,2.7)+a('flow',3,p('M230 176h36',A,2.5,null,dash))+a('pop',3.3,person(300,150,M,1.3))+a('swing',3.6,ico('bell',322,104,26,A))
]
};

/* ---------- المشغّل: شاشة كاملة، مشهد بعد مشهد، بلا صوت ---------- */
const CSS=`
#tour{--bg:#FFFFD9;--surface:#FFFFF0;--ink:#6E4128;--line:#E9E4B9;--accent:#B2734C;--accent-ink:#FFFFD9;--tm:#E8D5AF;color-scheme:light;font-family:inherit;
 position:fixed;inset:0;z-index:90;background:var(--bg);color:var(--ink);display:flex;justify-content:center;overflow:auto;
 padding:max(10px,env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) max(14px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));animation:tk-in .22s ease both;outline:0}
#tour .tr-wrap{width:100%;max-width:520px;display:flex;flex-direction:column;gap:12px;margin:auto 0}
#tour .tr-bar{display:flex;gap:4px}
#tour .tr-bar i{flex:1;height:4px;border-radius:2px;background:var(--tm);overflow:hidden;display:block}
#tour .tr-bar b{display:block;height:100%;width:0;background:var(--accent);border-radius:2px}
#tour .tr-hd{display:flex;align-items:center;gap:10px;min-height:44px}
#tour .tr-hd h2{flex:1;min-width:0;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;font-weight:700;font-size:19px;line-height:1.35;text-wrap:balance}
#tour button{appearance:none;-webkit-appearance:none;margin:0;box-shadow:none;font-family:inherit;cursor:pointer}
#tour p{color:inherit}
#tour .tr-n{flex:none;font-size:13px;font-weight:700;padding:3px 10px;border-radius:999px;background:var(--tm)}
#tour .tr-x{flex:none;width:44px;height:44px;border-radius:50%;border:2px solid var(--line);background:var(--surface);color:var(--ink);display:grid;place-items:center;padding:0}
#tour .tr-stage{position:relative;background:var(--surface);border:1px solid var(--line);border-radius:22px;overflow:hidden;aspect-ratio:4/3;cursor:pointer;-webkit-tap-highlight-color:transparent}
#tour .tr-stage>svg{display:block;width:100%;height:100%;direction:ltr}
#tour .tr-stage text{font-family:inherit}
#tour .tr-pz{position:absolute;inset-inline-end:10px;top:10px;width:34px;height:34px;border-radius:50%;background:var(--ink);color:var(--bg);display:none;place-items:center}
#tour.pz .tr-pz{display:grid}
#tour .tr-cap{margin:0;min-height:5.2em;font-size:17.5px;font-weight:600;line-height:1.7;text-align:center;text-wrap:balance;display:flex;align-items:center;justify-content:center}
#tour .tr-ctl{display:flex;align-items:center;gap:10px}
#tour .tr-btn{flex:1;min-height:50px;border-radius:999px;border:2px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-weight:700;font-size:15.5px;padding:0 14px}
#tour .tr-btn.tr-pri{background:var(--accent);border-color:var(--accent);color:var(--accent-ink,#FFFFD9)}
#tour .tr-btn.tr-rnd{flex:none;width:50px;padding:0;display:grid;place-items:center;background:var(--ink);border-color:var(--ink);color:var(--bg)}
#tour .tr-btn:disabled{opacity:.35}
#tour .tr-btn svg,#tour .tr-x svg,#tour .tr-pz svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
#tour .tr-btn:focus-visible,#tour .tr-x:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
#tour .tr-snd{flex:none;width:44px;height:44px;border-radius:50%;border:2px solid var(--line);background:var(--surface);color:var(--ink);display:grid;place-items:center;padding:0}
#tour .tr-snd[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:var(--bg)}
#tour .tr-snd svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#tour .tr-spot,#tour .tr-tap{display:none}
#tour.live{background:transparent;display:block;overflow:hidden;padding:0;animation:none}
#tour.live .tr-stage{display:none}
#tour.live .tr-wrap{position:fixed;left:max(10px,env(safe-area-inset-left,0px));right:max(10px,env(safe-area-inset-right,0px));bottom:max(10px,env(safe-area-inset-bottom,0px));width:auto;max-width:520px;margin:0 auto;gap:8px;background:var(--bg);border:1px solid var(--line);border-radius:20px;padding:12px 14px;box-shadow:0 10px 34px rgba(46,30,21,.45)}
#tour.live.top .tr-wrap{bottom:auto;top:max(10px,env(safe-area-inset-top,0px))}
#tour.live .tr-hd{min-height:36px}
#tour.live .tr-hd h2{font-size:15px}
#tour.live .tr-x,#tour.live .tr-snd{width:36px;height:36px}
#tour.live .tr-cap{min-height:0;font-size:16px;line-height:1.6;padding:2px 0}
#tour.live .tr-btn{min-height:44px}
#tour.live .tr-btn.tr-rnd{width:44px}
#tour.live .tr-spot{display:block;position:fixed;border-radius:14px;box-shadow:0 0 0 3px var(--accent),0 0 0 9999px rgba(46,30,21,.62);pointer-events:none;transition:top .4s ease,left .4s ease,width .4s ease,height .4s ease}
#tour.live .tr-tap{display:block;position:fixed;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:var(--accent);opacity:.85;pointer-events:none;animation:tk-tapdot 1.6s ease-in-out infinite;box-shadow:0 0 0 0 var(--accent)}
#tour.live.pz .tr-tap{animation-play-state:paused}
@keyframes tk-tapdot{0%{transform:scale(.55);opacity:0}25%{transform:scale(1);opacity:.85;box-shadow:0 0 0 0 rgba(178,115,76,.6)}60%{transform:scale(.8);opacity:.85;box-shadow:0 0 0 16px rgba(178,115,76,0)}100%{transform:scale(.8);opacity:0}}
@keyframes tk-in{from{opacity:0;transform:translateY(10px)}}
#tour svg [class^="t-"]{transform-box:fill-box;transform-origin:50% 50%;animation-delay:calc(var(--d,0)*1s);animation-fill-mode:both;animation-timing-function:cubic-bezier(.2,.8,.2,1)}
#tour svg .t-pop{animation-name:tk-pop;animation-duration:.5s}
#tour svg .t-fade{animation-name:tk-fade;animation-duration:.5s}
#tour svg .t-up{animation-name:tk-up;animation-duration:.55s}
#tour svg .t-down{animation-name:tk-down;animation-duration:.55s}
#tour svg .t-right{animation-name:tk-right;animation-duration:.55s}
#tour svg .t-left{animation-name:tk-left;animation-duration:.55s}
#tour svg .t-grow{animation-name:tk-grow;animation-duration:.8s;transform-origin:0 50%}
#tour svg .t-rise{animation-name:tk-rise;animation-duration:.7s;transform-origin:50% 100%}
#tour svg .t-show{animation-name:tk-show;animation-duration:var(--t,1.5s);animation-timing-function:linear}
#tour svg .t-out{animation-name:tk-out;animation-duration:.4s}
#tour svg .t-rip{animation-name:tk-rip;animation-duration:.75s;animation-timing-function:ease-out}
#tour svg .t-dot{animation-name:tk-dot;animation-duration:.8s}
#tour svg .t-scan{animation-name:tk-scan;animation-duration:2.4s;animation-timing-function:ease-in-out}
#tour svg .t-pulse{animation-name:tk-pulse;animation-duration:1.8s;animation-timing-function:ease-out;animation-iteration-count:infinite}
#tour svg .t-swing{animation-name:tk-swing;animation-duration:1.3s;animation-timing-function:ease;transform-origin:50% 0}
#tour svg .t-drop{animation-name:tk-drop;animation-duration:.65s;animation-timing-function:cubic-bezier(.3,1.5,.5,1)}
#tour svg .t-shake{animation-name:tk-shake;animation-duration:.9s;animation-timing-function:ease}
#tour svg .t-flash{animation-name:tk-flash;animation-duration:.45s;animation-timing-function:ease-out}
#tour svg .t-fly{animation-name:tk-fly;animation-duration:1s;animation-timing-function:ease-in-out}
#tour svg .t-reach{animation-name:tk-reach;animation-duration:2.2s;animation-timing-function:ease-in-out}
#tour svg .t-mv{animation-name:tk-mv;animation-duration:var(--t,.9s);animation-timing-function:ease-in-out}
#tour svg .t-steam{animation-name:tk-steam;animation-duration:2.2s;animation-timing-function:ease-in-out;animation-iteration-count:infinite}
#tour svg .t-flow{animation-name:tk-fade;animation-duration:.4s}
#tour svg .t-flow :is(path,line){animation:tk-flow .8s linear infinite}
#tour svg .t-draw :is(path,circle,line){stroke-dasharray:calc(var(--len,200)*1px) 2000px;stroke-dashoffset:calc(var(--len,200)*1px + 3px);animation:tk-draw var(--t,1s) ease-in-out both;animation-delay:calc(var(--d,0)*1s)}
@keyframes tk-pop{0%{opacity:0;transform:scale(.4)}70%{opacity:1;transform:scale(1.08)}100%{opacity:1;transform:scale(1)}}
@keyframes tk-fade{from{opacity:0}to{opacity:1}}
@keyframes tk-up{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes tk-down{from{opacity:0;transform:translateY(-16px)}to{opacity:1;transform:none}}
@keyframes tk-right{from{opacity:0;transform:translateX(-22px)}to{opacity:1;transform:none}}
@keyframes tk-left{from{opacity:0;transform:translateX(22px)}to{opacity:1;transform:none}}
@keyframes tk-grow{0%{opacity:0;transform:scaleX(0)}15%{opacity:1}100%{opacity:1;transform:scaleX(1)}}
@keyframes tk-rise{0%{opacity:0;transform:scaleY(0)}15%{opacity:1}100%{opacity:1;transform:scaleY(1)}}
@keyframes tk-show{0%{opacity:0}10%{opacity:1}88%{opacity:1}100%{opacity:0}}
@keyframes tk-out{from{opacity:1}to{opacity:0}}
@keyframes tk-rip{0%{opacity:0;transform:scale(.4)}15%{opacity:.9}100%{opacity:0;transform:scale(2.3)}}
@keyframes tk-dot{0%{opacity:0;transform:scale(.6)}20%{opacity:.85;transform:scale(1)}60%{opacity:.85;transform:scale(.8)}100%{opacity:0;transform:scale(.8)}}
@keyframes tk-scan{0%{opacity:0;transform:translateY(0)}10%{opacity:1}50%{transform:translateY(72px)}90%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(0)}}
@keyframes tk-pulse{0%{opacity:0;transform:scale(.75)}25%{opacity:.85}100%{opacity:0;transform:scale(1.3)}}
@keyframes tk-swing{0%{opacity:0;transform:rotate(0)}15%{opacity:1;transform:rotate(-14deg)}35%{transform:rotate(12deg)}55%{transform:rotate(-8deg)}75%{transform:rotate(5deg)}100%{opacity:1;transform:rotate(0)}}
@keyframes tk-drop{from{opacity:0;transform:translateY(-70px)}to{opacity:1;transform:none}}
@keyframes tk-shake{0%{opacity:0;transform:translateX(0)}15%{opacity:1}30%{transform:translateX(-6px)}45%{transform:translateX(6px)}60%{transform:translateX(-4px)}75%{transform:translateX(4px)}100%{opacity:1;transform:translateX(0)}}
@keyframes tk-flash{0%{opacity:0}20%{opacity:.85}100%{opacity:0}}
@keyframes tk-fly{0%{opacity:0;transform:translate(var(--fx),var(--fy))}15%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translate(var(--tx),var(--ty))}}
@keyframes tk-reach{0%{opacity:0;transform:translate(var(--fx),var(--fy))}15%{opacity:1}55%{transform:translate(var(--tx),var(--ty))}75%{transform:translate(var(--tx),var(--ty))}100%{opacity:1;transform:translate(calc((var(--fx) + var(--tx))/2),calc((var(--fy) + var(--ty))/2))}}
@keyframes tk-mv{from{transform:translate(0,0)}to{transform:translate(var(--tx),var(--ty))}}
@keyframes tk-steam{0%{opacity:0;transform:translateY(4px)}40%{opacity:.8}100%{opacity:0;transform:translateY(-8px)}}
@keyframes tk-flow{from{stroke-dashoffset:22}to{stroke-dashoffset:0}}
@keyframes tk-draw{to{stroke-dashoffset:calc(var(--to,0)*1px)}}
#tour.pz svg *{animation-play-state:paused!important}
#tour.still svg *{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important}
#tour.still{animation:none}
`;
const GI={snd:'<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',mute:'<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M17 9.5l4 5M21 9.5l-4 5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="M8 5l11 7-11 7z"/>',again:'<path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4"/>'};
const gi=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${GI[n]}</svg>`;
let T=null;
const reduced=()=>{ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
function scenesFor(id,o){ const all=SC[id]||[]; return all.map((f,i)=>i).filter(i=>{ const w=all[i].who; return !w||(w==='boss'&&(o.boss||o.partner))||(w==='partner'&&o.partner); }); }
function open(id,o){
  close(); o=o||{}; const idx=scenesFor(id,o); if(!idx.length) return false;
  if(!document.getElementById('tourcss')){ const st=document.createElement('style'); st.id='tourcss'; st.textContent=CSS; document.head.appendChild(st); }
  const X=o.text||{t:'',s:[]}, W=o.w||{}, el=document.createElement('div');
  el.id='tour'; el.tabIndex=-1; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label',X.t||'');
  el.innerHTML=`<div class="tr-wrap"><div class="tr-bar">${idx.map(()=>'<i><b></b></i>').join('')}</div>
   <div class="tr-hd"><h2>${X.t||''}</h2><span class="tr-n" dir="ltr"></span><button class="tr-snd" data-t="snd" hidden></button><button class="tr-x" data-t="x" aria-label="${W.close||'×'}">${gi('x')}</button></div>
   <div class="tr-stage" data-t="stage"><svg viewBox="0 0 360 270" role="img" aria-hidden="true"></svg><span class="tr-pz">${gi('play')}</span></div>
   <p class="tr-cap" aria-live="polite"></p>
   <div class="tr-ctl"><button class="tr-btn" data-t="prev">${W.prev||'‹'}</button><button class="tr-btn tr-rnd" data-t="play"></button><button class="tr-btn tr-pri" data-t="next"></button></div></div><i class="tr-spot"></i><i class="tr-tap"></i>`;
  T={id,o,el,idx,X,W,i:0,t:0,dur:6,paused:false,ended:false,still:!!o.still||reduced(),raf:0,last:0,nums:[],back:document.activeElement,ov:document.documentElement.style.overflow,snd:sndPref(),speaking:false,target:null,seq:0};
  if(o.live&&o.live.enter) o.live.enter();
  if(T.still) el.classList.add('still');
  document.documentElement.style.overflow='hidden'; document.body.appendChild(el);
  el.addEventListener('click',onClick); document.addEventListener('keydown',onKey,true); window.addEventListener('hashchange',close); window.addEventListener('resize',place);
  { const sb=el.querySelector('.tr-snd'); if(window.speechSynthesis&&window.SpeechSynthesisUtterance){ sb.hidden=false; sndBtn(); } }
  show(0); el.focus({preventScroll:true}); T.last=performance.now(); T.raf=requestAnimationFrame(tick); return true;
}
function close(){ if(!T) return; const s=T; T=null; cancelAnimationFrame(s.raf); document.removeEventListener('keydown',onKey,true); window.removeEventListener('hashchange',close); window.removeEventListener('resize',place); hush();
  if(s.o.live&&s.o.live.exit){ try{ s.o.live.exit(); }catch(e){} }
  document.documentElement.style.overflow=s.ov||''; s.el.remove(); try{ if(s.back&&s.back.isConnected) s.back.focus({preventScroll:true}); }catch(e){}
  if(s.o.closed) s.o.closed(s.id); }
/* الصوت: قراءة التعليق بصوت الجوال (إن وُجد صوت للغة). يُحفظ اختيار المستخدم */
const sndPref=()=>{ try{ return localStorage.getItem('subTour.snd')==='1'; }catch(e){ return false; } };
function hush(){ try{ if(window.speechSynthesis) window.speechSynthesis.cancel(); }catch(e){} }
function sndBtn(){ const s=T, b=s.el.querySelector('.tr-snd'); b.innerHTML=gi(s.snd?'snd':'mute'); b.setAttribute('aria-pressed',String(!!s.snd)); b.setAttribute('aria-label',s.W.sound||'sound'); }
function speak(txt){ const s=T; hush(); s.speaking=false; if(!s.snd||!txt||!window.speechSynthesis||!window.SpeechSynthesisUtterance) return;
  try{ const u=new SpeechSynthesisUtterance(txt.replace(/[«»]/g,'')), my=++s.seq; u.lang=s.o.speech||document.documentElement.lang||'ar'; u.rate=.95; s.speaking=true; u.onend=u.onerror=()=>{ if(T===s&&s.seq===my) s.speaking=false; }; window.speechSynthesis.speak(u); }catch(e){ s.speaking=false; } }
/* العرض الحي: الشرح فوق شاشة التطبيق الفعلية؛ إطار يضيء العنصر، والتعليق في لوحة أسفل الشاشة أو أعلاها */
function place(){ const s=T; if(!s||!s.target) return; const el=s.target, wrap=s.el.querySelector('.tr-wrap'), spot=s.el.querySelector('.tr-spot'), dot=s.el.querySelector('.tr-tap'), vh=window.innerHeight, vw=window.innerWidth;
  if(!el.isConnected){ return; } s.el.classList.remove('top'); const ph=wrap.getBoundingClientRect().height+20; let r=el.getBoundingClientRect();
  const fixed=(()=>{ let n=el; while(n&&n!==document.body){ if(getComputedStyle(n).position==='fixed') return true; n=n.parentElement; } return false; })();
  if(!fixed){ const room=vh-ph-16, want=r.height<room-70?Math.max(64,(room-r.height)/2):64; window.scrollBy(0,r.top-want); const t0=s.step&&s.step.tap?el.querySelector(s.step.tap):null; if(t0){ const q=t0.getBoundingClientRect(); if(q.bottom>room-6) window.scrollBy(0,q.bottom-(room-10)); } r=el.getBoundingClientRect(); }
  const t1=s.step&&s.step.tap?el.querySelector(s.step.tap):null; if(s.step&&s.step.dock==='top'||(r.top+Math.min(r.height,120)/2)>vh-ph||(t1&&t1.getBoundingClientRect().bottom>vh-ph+4)){ s.el.classList.add('top'); }
  const top=s.el.classList.contains('top'), lo=top?ph+6:8, hi=top?vh-8:vh-ph-2, y0=Math.max(lo,r.top-6), y1=Math.min(hi,r.bottom+6), x0=Math.max(6,r.left-6), x1=Math.min(vw-6,r.right+6);
  spot.style.cssText=`top:${y0}px;left:${x0}px;width:${Math.max(0,x1-x0)}px;height:${Math.max(24,y1-y0)}px`;
  const tp=s.step&&s.step.tap?el.querySelector(s.step.tap)||el:null; if(tp){ const q=tp.getBoundingClientRect(); dot.style.cssText=`left:${q.left+q.width/2}px;top:${Math.min(hi-10,Math.max(lo+10,q.top+q.height/2))}px`; } else dot.style.cssText='display:none'; }
function show(i){ const s=T; s.i=i; s.t=0; s.ended=false; const k=s.idx[i], html=SC[s.id][k](), cap=(s.X.s||[])[k]||''; let mx=0;
  const step=s.o.live&&s.o.live.steps?s.o.live.steps[k]:null, my=++s.seq; s.step=step; s.target=null;
  let tgt=null; if(step){ try{ tgt=s.o.live.show(step)||null; }catch(e){ tgt=null; } } else if(s.o.live&&s.o.live.rest){ try{ s.o.live.rest(); }catch(e){} }
  s.el.classList.toggle('live',!!tgt); s.el.classList.remove('top'); s.target=tgt; if(tgt){ requestAnimationFrame(()=>{ if(T===s&&s.seq===my){ place(); setTimeout(()=>{ if(T===s&&s.target===tgt) place(); },420); } }); }
  s.el.querySelector('.tr-stage svg').innerHTML=tgt?'':html; if(!tgt) html.replace(/--d:([\d.]+)/g,(m,v)=>{ mx=Math.max(mx,+v); return m; });
  s.dur=Math.max(5,mx+2.8,3+cap.length/14);
  s.nums=Array.from(s.el.querySelectorAll('[data-n]')).map(e=>({e,n:+e.dataset.n,d:+e.dataset.d,dec:+e.dataset.dec}));
  s.el.querySelector('.tr-cap').textContent=cap; s.el.querySelector('.tr-n').textContent=(i+1)+' / '+s.idx.length;
  s.el.querySelector('[data-t="prev"]').disabled=i===0;
  s.el.querySelector('[data-t="next"]').textContent=i===s.idx.length-1?(s.W.done||'✓'):(s.W.next||'›');
  if(i===s.idx.length-1&&s.o.done) s.o.done(s.id);
  if(s.still) s.t=s.dur;
  btn(); paint(); speak(cap); }
function btn(){ const s=T, b=s.el.querySelector('[data-t="play"]'), st=s.ended?'again':(s.paused||s.still)?'play':'pause'; b.innerHTML=gi(st); b.setAttribute('aria-label',s.W[st]||st); s.el.classList.toggle('pz',s.paused&&!s.ended); }
function paint(){ const s=T; s.el.querySelectorAll('.tr-bar b').forEach((x,k)=>{ x.style.width=(k<s.i?100:k>s.i?0:Math.min(100,s.t/s.dur*100)).toFixed(1)+'%'; });
  s.nums.forEach(q=>{ const k=Math.max(0,Math.min(1,(s.t-q.d)/.9)), v=q.n*(1-Math.pow(1-k,3)); q.e.style.opacity=s.t>=q.d?1:0; q.e.textContent=q.dec?v.toFixed(q.dec):String(Math.round(v)); }); }
function tick(now){ const s=T; if(!s) return; const dt=Math.min(.1,Math.max(0,(now-s.last)/1000)); s.last=now;
  if(!s.paused&&!s.still&&!s.ended){ s.t+=dt; paint(); if(s.t>=s.dur&&!(s.speaking&&s.t<s.dur+20)){ if(s.i<s.idx.length-1) show(s.i+1); else { s.ended=true; btn(); } } }
  s.raf=requestAnimationFrame(tick); }
function step(n){ const s=T, v=s.i+n; if(v<0) return; if(v>=s.idx.length){ close(); return; } s.paused=false; show(v); }
function voice(){ const s=T; try{ const sy=window.speechSynthesis; if(sy&&s.snd){ if(s.paused) sy.pause(); else sy.resume(); } }catch(e){} }
function toggle(){ const s=T; if(s.ended||s.still){ s.paused=false; show(s.ended&&s.i===s.idx.length-1?0:s.i); return; } s.paused=!s.paused; btn(); voice(); }
function onClick(e){ const b=e.target.closest('[data-t]'); if(!b||!T) return; const k=b.dataset.t;
  if(k==='x') close(); else if(k==='prev') step(-1); else if(k==='next') step(1); else if(k==='play') toggle(); else if(k==='stage'){ if(T.ended) show(T.i); else if(!T.still){ T.paused=!T.paused; btn(); voice(); } }
  else if(k==='snd'){ T.snd=!T.snd; try{ localStorage.setItem('subTour.snd',T.snd?'1':'0'); }catch(x){} sndBtn(); if(T.snd) speak(T.el.querySelector('.tr-cap').textContent); else { hush(); T.speaking=false; } } }
function onKey(e){ if(!T) return; const rtl=document.documentElement.dir==='rtl';
  if(e.key==='Escape'){ e.preventDefault(); close(); } else if(e.key==='ArrowRight'){ e.preventDefault(); step(rtl?-1:1); } else if(e.key==='ArrowLeft'){ e.preventDefault(); step(rtl?1:-1); }
  else if(e.key===' '&&!e.target.closest('button')){ e.preventDefault(); toggle(); }
  else if(e.key==='Tab'){ const f=Array.from(T.el.querySelectorAll('button:not(:disabled)')), a=document.activeElement, k=f.indexOf(a); if(!f.length) return; e.preventDefault(); f[(k+(e.shiftKey?-1:1)+f.length)%f.length].focus(); } }
/* للفحص فقط: يوقف المشهد عند ثانية بعينها */
function seek(i,sec){ const s=T; if(!s) return; s.paused=false; show(i); s.paused=true; s.t=Math.min(sec,s.dur); btn(); paint();
  s.el.querySelectorAll('.tr-stage svg *').forEach(e=>e.getAnimations().forEach(a=>{ try{ a.pause(); a.currentTime=sec*1000; }catch(x){} })); return s.dur; }
return {SC,open,close,seek,add:o=>Object.assign(SC,o),texts:{},kit:{a,r,c,p,tx,num,ico,blob,check,cross,tap,line,phone,wave,person,qr,coin,coins,note,drawer,safe,bag,paper,box3,cup,steam,bubble,cam,flash,pillt,cal,truck,bank,bin,dash,boss,partner,signp,K,A,M,B,W},count:(id,o)=>scenesFor(id,o||{}).length,icons:o=>{ ICN=Object.assign({},o,{lock:ICN.lock,edit:ICN.edit}); },get on(){ return !!T; }};
})();
