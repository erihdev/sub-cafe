/* سلامة الغذاء والمعدات في تطبيق الفريق (طلب ضيف الله 8 ديسمبر 2026: «تقدر تسوي هالمميزات في برنامجنا»، المجموعة الأولى 1 إلى 8).
   يعمل مع الخدمة من المستوى 8. المجموعات:
   op_temp  قراءات الحرارة (تُكتب مرة، والقراءة خارج الحد لا تُقبل بلا خطوة تصحيح)
   op_label ملصقات الأغذية المطبوعة
   op_food  أصناف الملصقات والتحضير (عمر الصنف بعد الفتح أو التحضير، مسببات الحساسية، ووصفة الدفعة)
   op_asset سجل المعدات (الثلاجات والمجمّدات وحدود حرارتها، الضمان، الصيانة الدورية وسجلها)
   op_insp  التفتيش الذاتي، وop_act إجراءاته التصحيحية، وop_cfg/insp نماذجه
   المصادر: حدود الحرارة وملصق تاريخ الفتح من اشتراطات المطاعم والمقاهي (وزارة البلديات والإسكان 5.5.3-9 و5.5.3-10)،
   ومسببات الحساسية الأربع عشرة وصيغتا «يحتوي على» و«قد يحتوي على» من اللائحة SFDA.FD 56 (دليل الهيئة العامة للغذاء والدواء للمطاعم). */
const SVC8=()=>!!(DEMO.on||(S.me&&S.me.v>=8));
const FDIC={therm:'<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v8"/>',
  label:'<path d="M3.5 12.2V4.5h7.7l9.3 9.3-7.7 7.7z"/><circle cx="8" cy="9" r="1.4"/>',
  shield:'<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12.2l2.3 2.3 4.3-4.6"/>',
  wrench:'<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 0-2-2z"/>',
  flask:'<path d="M9.5 3h5M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  qr:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>',
  print:'<path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2"/><path d="M7 14h10v6H7z"/>'};
/* يُستدعى من الصفحة بعد تعريف أيقوناتها وصورها (هذا الملف يُحمَّل قبلها) */
function fdInit(){ Object.assign(IC,FDIC); Object.assign(PICL,{act:'fdActPic',pf:'pfPic'}); }
const ALG=['gluten','crust','egg','fish','mustard','peanut','sesame','nuts','mollusc','milk','lupin','sulph','soy','celery'];   // SFDA.FD 56
const algN=(k,lang)=>(((lang?SUBL[lang]:L)||L).ui.alg||{})[k]||k;
const algTxt=(a,lang)=>(a||[]).filter(k=>ALG.includes(k)).map(k=>algN(k,lang)).join(lang==='en'?', ':'، ');
const AKIND=['fridge','freezer','machine','other'];
const FD={tab:'',t:{},fix:{},asset:'',aedit:'',af:{},log:{},iss:'',run:null,tpl:'',fedit:'',ff:null,lab:{fid:'',name:'',life:'',lu:'h',alg:[],may:[],n:1},bat:{},last:null,act:'',actNote:'',pf:'',pfv:'',pfnote:'',tmr:0,tmrT:null,tf:{tx:'',tpl:''}};
const fdStay=()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); };
const bizOf=ts=>{ const d=new Date(ts); if(d.getHours()<6) d.setDate(d.getDate()-1); return iso(d); };
const ymdhm=ts=>{ const d=new Date(ts); return iso(d)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); };
const canBatch=()=>!!S.me&&(isBoss()||['barista','kitchen'].includes(role())||myJobs().some(j=>j==='barista'||j==='kitchen'));
const fdNum=v=>{ const s=String(v==null?'':v).trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫','.').replace('−','-'); return s===''?NaN:Number(s); };
/* حدود الحرارة: نفس حساب الخادم (tempRange_). الثلاجة 0 إلى 4، والمجمّد 18 تحت الصفر أو أبرد، ما لم يضبط المدير التشغيلي غيرها. */
function tRange(a){ if(!a||(a.kind!=='fridge'&&a.kind!=='freezer')) return null; const v=x=>x===''||x==null||!isFinite(+x)?null:+x; let lo=v(a.lo), hi=v(a.hi);
  if(a.kind==='fridge'){ if(lo==null) lo=0; if(hi==null) hi=4; } else if(hi==null) hi=-18; return {lo,hi}; }
const tOut=(r,t)=>(r.lo!=null&&t<r.lo)||(r.hi!=null&&t>r.hi);
const deg=n=>(n<0?'−':'')+fq(Math.abs(n))+'°';
const rTxt=r=>r.lo==null?t('fdColder',{d:deg(r.hi)}):t('fdBetween',{a:deg(r.lo),b:deg(r.hi)});
const units=()=>col('op_asset').filter(a=>a.kind==='fridge'||a.kind==='freezer').sort((a,b)=>String(a.name).localeCompare(String(b.name),L.locale));
const readsOf=id=>col('op_temp').filter(x=>x.asset===id).sort((a,b)=>(b.ts||0)-(a.ts||0));
const myActs=()=>S.me?col('op_act').filter(a=>a.key===S.me.key&&!a.done).sort((a,b)=>String(a.due||'').localeCompare(String(b.due||''))):[];
const team=()=>col('op_team').filter(m=>m&&m.name).sort((a,b)=>String(a.name).localeCompare(String(b.name),L.locale));
/* ---------- الصفحة ---------- */
function vFood(){
  const head=`<div class="rvhead"><h1>${t('fdTitle')}</h1></div>`;
  if(!S.pin||!S.me) return head+`<div class="card stack"><p>${t('loginNote')}</p><button class="btn" data-go="home">${t('loginTitle')}</button></div>`;
  if(role()==='guest') return head+`<div class="card"><p>${t('notAllowed')}</p></div>`;   // حساب «بدون صلاحية» لا يفتح الصفحة ولو بالرابط المباشر (#food أو #asset=)
  if(!SVC8()) return head+`<div class="card"><p>${t('fdNeedSvc')}</p></div>`;
  const tabs=[['temp','therm','fdTemp'],['label','label','fdLabel']].concat(canBatch()?[['batch','flask','fdBatch']]:[],[['asset','wrench','fdAsset']],isBoss()?[['insp','shield','fdInsp']]:[]);
  if(!tabs.some(x=>x[0]===FD.tab)) FD.tab='temp';
  let h=head+actCard()+`<div class="seg rv sc fdtabs">${tabs.map(x=>`<button data-fdt="${x[0]}" aria-pressed="${FD.tab===x[0]}">${ic(x[1])} ${t(x[2])}</button>`).join('')}</div>`;
  h+=FD.tab==='temp'?vTemp():FD.tab==='label'?vLabel():FD.tab==='batch'?vBatch():FD.tab==='asset'?vAsset():vInsp();
  return `<div class="fdp">${h}</div>`;
}
/* ---------- 1. سجل الحرارة ---------- */
function gauge(r,v){ const lo=r.lo==null?r.hi-12:r.lo-6, hi=r.lo==null?r.hi+12:r.hi+6, p=v==null?0:Math.max(0,Math.min(1,(v-lo)/(hi-lo))), a=r.lo==null?0:(r.lo-lo)/(hi-lo), b=(r.hi-lo)/(hi-lo), bad=v!=null&&tOut(r,v);
  return `<span class="fdg ${bad?'bad':''}" aria-hidden="true"><i class="ok" style="--a:${(a*100).toFixed(1)}%;--b:${(b*100).toFixed(1)}%"></i><i class="lv" style="--p:${(p*100).toFixed(1)}%"></i></span>`; }
function vTemp(){
  const U=units(), td=bizToday();
  let h=`<p class="note fdsrc">${t('fdTempSrc')}</p>`;
  if(!U.length) return h+`<div class="card stack"><p>${t('fdNoUnits')}</p>${isBoss()?`<button class="btn" id="fdUnits">${ic('plus')}${t('fdAddUnits')}</button>`:''}</div>`;
  h+=U.map((a,i)=>{ const r=tRange(a), rs=readsOf(a.id), last=rs[0], tdy=rs.filter(x=>bizOf(x.ts)===td), v=FD.t[a.id], n=fdNum(v), out=isFinite(n)&&tOut(r,n);
    return `<div class="card fdu" style="--i:${i}"><div class="hd2">${ic(a.kind==='freezer'?'moon':'therm')}<b>${esc(a.name)}</b><span class="tag">${rTxt(r)}</span></div>
      <div class="fdrow">${gauge(r,last?+last.t:null)}<div class="fdlast">${last?`<b dir="ltr">${deg(+last.t)}</b><small>${esc(last.name||'')} · ${dtime(last.sts||last.ts)}</small>${last.out?`<span class="tag dk">${t('fdOut')}</span>`:''}`:`<small>${t('fdNoRead')}</small>`}<small class="note">${t('fdTodayN',{n:tdy.length})}</small></div></div>
      <div class="row fdin"><input class="txt" type="text" inputmode="decimal" dir="ltr" placeholder="${t('fdReadPh')}" data-ft="${esc(a.id)}" value="${esc(v||'')}"><button class="btn" data-fts="${esc(a.id)}">${ic('ok')}${t('fdSave')}</button></div>
      <div class="fdfix" data-ffx="${esc(a.id)}" ${out?'':'hidden'}><p class="warn">${t('fdFixNeed')}</p><textarea class="txt" rows="2" maxlength="300" data-ff="${esc(a.id)}" placeholder="${t('fdFixPh')}">${esc(FD.fix[a.id]||'')}</textarea></div></div>`; }).join('');
  const all=col('op_temp').sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,25), nm={}; U.forEach(a=>nm[a.id]=a.name);
  h+=`<details class="fold"><summary>${ic('clock')}<b>${t('fdLog')}</b><i>${all.length}</i></summary>${all.length?all.map(x=>`<div class="mrow2"><div class="hd2"><b>${esc(nm[x.asset]||x.aname||'')}</b><span class="tag ${x.out?'dk':'ok'}" dir="ltr">${deg(+x.t)}</span></div><small class="note">${esc(x.name||'')} · ${dtime(x.sts||x.ts)}</small>${x.out?`<small>${t('fdFixW')}: ${esc(x.fix||'')}</small>`:''}</div>`).join(''):`<p>${t('nothingYet')}</p>`}</details>`;
  return h;
}
/* ---------- 2. الملصقات ---------- */
const foods=()=>col('op_food').filter(f=>f&&f.name).sort((a,b)=>String(a.name).localeCompare(String(b.name),L.locale));
const lifeTxt=hrs=>{ hrs=+hrs||0; if(!hrs) return t('fdNoLife'); return hrs%24===0?t('fdDays',{n:hrs/24}):t('fdHours',{n:hrs}); };
function labFrom(f){ const B=FD.lab; B.fid=f?f.id:''; B.name=f?f.name:''; const l=f?+f.life||0:0; B.lu=l&&l%24===0?'d':'h'; B.life=l?String(B.lu==='d'?l/24:l):''; B.alg=f?(f.alg||[]).slice():[]; B.may=f?(f.may||[]).slice():[]; }
const algChips=(sel,attr)=>`<div class="jbc">${ALG.map(k=>`<button type="button" class="jbb" data-${attr}="${k}" aria-pressed="${sel.includes(k)}">${algN(k)}</button>`).join('')}</div>`;
function vLabel(){
  const B=FD.lab, F=foods(), lh=fdNum(B.life)*(B.lu==='d'?24:1), now=Date.now();
  let h=`<p class="note fdsrc">${t('fdLabelSrc')}</p><div class="card stack"><label><span class="lbl">${t('fdItem')}</span><select class="txt" id="fdLf"><option value="">${t('fdOther')}</option>${F.map(f=>`<option value="${esc(f.id)}" ${B.fid===f.id?'selected':''}>${esc(f.name)}</option>`).join('')}</select></label>
    <input class="txt" data-fl="name" maxlength="60" placeholder="${t('fdItemPh')}" value="${esc(B.name)}">
    <div class="row"><label><span class="lbl">${t('fdLife')}</span><input class="txt" data-fl="life" type="text" inputmode="decimal" dir="ltr" value="${esc(B.life)}" placeholder="0"></label><label><span class="lbl">&nbsp;</span><select class="txt" data-fl="lu"><option value="h" ${B.lu==='h'?'selected':''}>${t('fdHoursW')}</option><option value="d" ${B.lu==='d'?'selected':''}>${t('fdDaysW')}</option></select></label></div>
    <p class="lbl">${t('fdHas')}</p>${algChips(B.alg,'fla')}<p class="lbl">${t('fdMay')}</p>${algChips(B.may,'flm')}
    <div class="row"><label><span class="lbl">${t('fdCopies')}</span><input class="txt" data-fl="n" type="number" min="1" max="20" dir="ltr" value="${esc(B.n)}"></label></div>
    <div class="fdprev">${labHtml({item:B.name||'—',open:now,use:lh>0?now+lh*3600000:0,alg:B.alg,may:B.may,by:S.me.name})}</div>
    <button class="btn" id="fdLp">${ic('print')}${t('fdPrint')}</button></div>`;
  if(isBoss()) h+=foodAdmin();
  const L0=col('op_label').sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,20);
  h+=`<details class="fold"><summary>${ic('clock')}<b>${t('fdLabLog')}</b><i>${L0.length}</i></summary>${L0.length?L0.map(x=>`<div class="mrow2"><div class="hd2"><b>${esc(x.item||'')}</b><span class="tag">×${+x.n||1}</span></div><small class="note">${esc(x.name||'')} · ${dtime(x.ts)}${x.use?' · '+t('fdUseBy')+' '+ymdhm(x.use):''}</small></div>`).join(''):`<p>${t('nothingYet')}</p>`}</details>`;
  return h;
}
/* الملصق نفسه بالعربية والإنجليزية: تاريخ الفتح أو التحضير، «يُستخدم قبل»، ومسببات الحساسية بصيغتي اللائحة */
function labHtml(x){ const A=algTxt(x.alg,'ar'), M=algTxt(x.may,'ar'), Ae=algTxt(x.alg,'en'), Me=algTxt(x.may,'en');
  return `<div class="lab1"><b class="ln">${esc(x.item)}</b><div class="lr"><span>فُتح/حُضّر · Opened</span><b dir="ltr">${ymdhm(x.open)}</b></div><div class="lr use"><span>يُستخدم قبل · Use by</span><b dir="ltr">${x.use?ymdhm(x.use):'—'}</b></div>
    ${A?`<div class="la">يحتوي على: ${esc(A)}<br><span dir="ltr">Contains: ${esc(Ae)}</span></div>`:''}${M?`<div class="la may">قد يحتوي على: ${esc(M)}<br><span dir="ltr">May contain: ${esc(Me)}</span></div>`:''}<small>${esc(x.by||'')}</small></div>`; }
/* الطباعة: صفحة بمقاس الملصق (58 × 40 مم) تُبنى وتُطبع ثم تُزال */
function printBlocks(html,size){ let p=$('#fdPrint'); if(p) p.remove(); p=document.createElement('div'); p.id='fdPrint'; p.innerHTML=html; document.body.appendChild(p);
  let st=$('#fdPage'); if(!st){ st=document.createElement('style'); st.id='fdPage'; document.head.appendChild(st); } st.textContent='@page{size:'+size+';margin:2mm}';
  document.body.classList.add('fdprinting'); const done=()=>{ document.body.classList.remove('fdprinting'); const a=$('#fdPrint'); if(a) a.remove(); const b=$('#fdPage'); if(b) b.remove(); window.removeEventListener('afterprint',done); };
  window.addEventListener('afterprint',done); setTimeout(()=>{ try{ window.print(); }catch(e){ done(); } },60); }
function foodAdmin(){ const F=foods(), E=FD.ff, items=col('op_stock').filter(i=>i&&i.name).sort((a,b)=>String(a.name).localeCompare(String(b.name),L.locale)), opt=(v)=>`<option value="">—</option>`+items.map(i=>`<option value="${esc(i.id)}" ${v===i.id?'selected':''}>${esc(i.name)} (${esc(i.unit||'')})</option>`).join('');
  let h=`<details class="fold" ${E?'open':''}><summary>${ic('box')}<b>${t('fdFoods')}</b><i>${F.length}</i></summary><p class="note">${t('fdFoodsNote')}</p>`;
  h+=F.map(f=>`<div class="mrow2"><div class="hd2"><b>${esc(f.name)}</b><span class="tag">${lifeTxt(f.life)}</span>${(f.ins||[]).length?`<span class="tag ok">${t('fdRecipeW')}</span>`:''}<button class="mini" data-fde="${esc(f.id)}">${t('editWord')}</button></div>${(f.alg||[]).length?`<small>${t('fdHas')} ${esc(algTxt(f.alg))}</small>`:''}${(f.may||[]).length?`<small>${t('fdMay')} ${esc(algTxt(f.may))}</small>`:''}</div>`).join('');
  if(!E) return h+`<button class="btn ghost" id="fdFn">${ic('plus')}${t('fdFoodAdd')}</button></details>`;
  h+=`<div class="stack fdform"><input class="txt" data-fe="name" maxlength="60" placeholder="${t('fdItemPh')}" value="${esc(E.name||'')}">
    <div class="row"><label><span class="lbl">${t('fdLife')}</span><input class="txt" data-fe="life" type="text" inputmode="decimal" dir="ltr" value="${esc(E.life||'')}"></label><label><span class="lbl">&nbsp;</span><select class="txt" data-fe="lu"><option value="h" ${E.lu!=='d'?'selected':''}>${t('fdHoursW')}</option><option value="d" ${E.lu==='d'?'selected':''}>${t('fdDaysW')}</option></select></label></div>
    <p class="lbl">${t('fdHas')}</p>${algChips(E.alg||[],'fea')}<p class="lbl">${t('fdMay')}</p>${algChips(E.may||[],'fem')}
    <h3>${t('fdRecipe')}</h3><p class="note">${t('fdRecipeNote')}</p>
    ${(E.ins||[]).map((x,i)=>`<div class="row"><select class="txt" data-fei="${i}">${opt(x.id)}</select><input class="txt" data-feq="${i}" type="text" inputmode="decimal" dir="ltr" placeholder="${t('fdQtySmall')}" value="${esc(x.qty||'')}"><button class="mini" data-fex="${i}">${t('remove')}</button></div>`).join('')}
    <button class="btn ghost" id="fdIa" ${items.length?'':'disabled'}>${ic('plus')}${t('fdInAdd')}</button>
    <div class="row"><label><span class="lbl">${t('fdOutItem')}</span><select class="txt" data-fe="out">${opt(E.out)}</select></label><label><span class="lbl">${t('fdYield')}</span><input class="txt" data-fe="yield" type="text" inputmode="decimal" dir="ltr" value="${esc(E.yield||'')}"></label></div>
    <div class="row"><button class="btn" id="fdFs">${t('saveWord')}</button><button class="btn ghost" id="fdFc">${t('cancelWord')}</button></div>${E.id?`<button class="x" data-fdx="${esc(E.id)}">${t('remove')}</button>`:''}</div></details>`;
  return h; }
/* ---------- 7. تحضير الدفعات ---------- */
function vBatch(){
  const R=foods().filter(f=>(f.ins||[]).length&&f.out);
  let h=`<p class="note fdsrc">${t('fdBatchNote')}</p>`;
  if(FD.last){ const o=FD.last; h+=`<div class="card stack fdok"><h3>${ic('ok')} ${t('fdBatchDone',{q:fq(o.qty)+' '+esc(o.unit||''),n:esc(o.name)})}</h3>${o.exp?`<p class="note">${t('fdExpOn',{d:o.exp})}</p>`:''}<button class="btn" id="fdBl">${ic('print')}${t('fdBatchLabel')}</button><button class="btn ghost" id="fdBx">${t('cancelWord')}</button></div>`; }
  if(!R.length) return h+`<div class="card"><p>${t('fdNoRecipe')}</p></div>`;
  h+=R.map((f,i)=>{ const n=FD.bat[f.id]||'1'; return `<div class="card stack fdu" style="--i:${i}"><div class="hd2">${ic('flask')}<b>${esc(f.name)}</b><span class="tag">${lifeTxt(f.life)}</span></div>
    <small class="note">${t('fdPerBatch')}: ${(f.ins||[]).map(x=>esc(x.name||'')+' '+fq(x.qty)+' '+esc(x.unit||'')).join(' + ')} → ${fq(f.yield)} ${esc(f.outUnit||'')} ${esc(f.outName||'')}</small>
    <div class="row"><label><span class="lbl">${t('fdBatchN')}</span><input class="txt" data-fbn="${esc(f.id)}" type="text" inputmode="decimal" dir="ltr" value="${esc(n)}"></label><button class="btn" data-fbg="${esc(f.id)}">${ic('flask')}${t('fdBatchGo')}</button></div></div>`; }).join('');
  if(isBoss()){ const mv=col('op_moves').filter(m=>m.kind==='batch').sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,15);
    h+=`<details class="fold"><summary>${ic('clock')}<b>${t('fdBatchLog')}</b><i>${mv.length}</i></summary>${mv.length?mv.map(m=>`<div class="mrow2 ${m.void?'voided':''}"><div class="hd2"><b>${esc(m.fname||'')} ×${fq(m.n)}</b><span class="tag">${dtime(m.ts)}</span></div><small class="note">${esc(m.byName||'')}</small><small>${(m.lines||[]).map(l=>(l.dir==='in'?'+':'−')+' '+esc(l.name)+' '+qtxt(l,l.qty)).join(' · ')}</small></div>`).join(''):`<p>${t('nothingYet')}</p>`}</details>`; }
  return h;
}
/* ---------- 6. سجل المعدات ---------- */
const assetUrl=id=>location.origin+location.pathname.replace(/[^/]*$/,'')+'#asset='+id;
const nextSvc=a=>(+a.every>0&&/^\d{4}-\d\d-\d\d$/.test(String(a.last||'')))?addD(a.last,+a.every):'';
const woOf=id=>col('op_issue').filter(x=>x.asset===id).sort((a,b)=>(b.ts||0)-(a.ts||0));
const QRS={};
function vAsset(){
  const A=col('op_asset').sort((a,b)=>String(a.name).localeCompare(String(b.name),L.locale)), td=today();
  if(FD.asset&&NET.docs['op_asset/'+FD.asset]) return assetOne(Object.assign({id:FD.asset},NET.docs['op_asset/'+FD.asset]));
  let h=`<p class="note fdsrc">${t('fdAssetNote')}</p>`;
  h+=`<div class="card">${A.length?A.map(a=>{ const nx=nextSvc(a), wo=woOf(a.id).filter(x=>x.st!=='closed').length, wr=/^\d{4}-/.test(String(a.warr||''))?a.warr:'';
    return `<button class="trow al fda" data-fda="${esc(a.id)}">${ic(a.kind==='fridge'||a.kind==='freezer'?'therm':'wrench')}<b>${esc(a.name)}</b>${nx?`<span class="tag ${nx<=td?'dk':''}">${nx<=td?t('fdSvcDue'):t('fdSvcOn',{d:dfmt(nx,{day:'numeric',month:'short'})})}</span>`:''}${wo?`<span class="tag dk">${t('fdWoN',{n:wo})}</span>`:''}${wr&&wr<td?`<span class="tag mut">${t('fdWarrEnd')}</span>`:''}${ic('chev','arr')}</button>`; }).join(''):`<p>${t('fdNoAsset')}</p>`}</div>`;
  if(isBoss()) h+=FD.aedit==='new'?assetForm({}):`<button class="btn ghost" id="fdAn">${ic('plus')}${t('fdAssetAdd')}</button>`;
  return h;
}
function assetForm(a){ const F=FD.af, v=k=>F[k]!=null?F[k]:(a[k]!=null?a[k]:''), kind=v('kind')||'machine', r=tRange({kind:kind,lo:v('lo'),hi:v('hi')});
  return `<div class="card stack fdform"><h3>${a.id?t('editWord'):t('fdAssetAdd')}</h3><input class="txt" data-fa="name" maxlength="60" placeholder="${t('fdAssetName')}" value="${esc(v('name'))}">
   <div class="jbc">${AKIND.map(k=>`<button type="button" class="jbb" data-fak="${k}" aria-pressed="${kind===k}">${t('fdK_'+k)}</button>`).join('')}</div>
   ${r?`<div class="row"><label><span class="lbl">${t('fdLo')}</span><input class="txt" data-fa="lo" type="text" inputmode="decimal" dir="ltr" placeholder="${r.lo==null?'—':fq(r.lo)}" value="${esc(v('lo'))}"></label><label><span class="lbl">${t('fdHi')}</span><input class="txt" data-fa="hi" type="text" inputmode="decimal" dir="ltr" placeholder="${fq(r.hi)}" value="${esc(v('hi'))}"></label></div><p class="note">${t('fdRangeDef')}</p>`:''}
   <div class="row"><label><span class="lbl">${t('fdBuy')}</span><input class="txt" data-fa="buy" type="date" value="${esc(v('buy'))}"></label><label><span class="lbl">${t('fdPrice')}</span><input class="txt" data-fa="price" type="text" inputmode="decimal" dir="ltr" value="${esc(v('price'))}"></label></div>
   <div class="row"><label><span class="lbl">${t('fdWarr')}</span><input class="txt" data-fa="warr" type="date" value="${esc(v('warr'))}"></label><label><span class="lbl">${t('fdSerial')}</span><input class="txt" data-fa="serial" maxlength="40" dir="ltr" value="${esc(v('serial'))}"></label></div>
   <div class="row"><label><span class="lbl">${t('fdEvery')}</span><input class="txt" data-fa="every" type="number" min="0" max="730" dir="ltr" value="${esc(v('every'))}"></label><label><span class="lbl">${t('fdLast')}</span><input class="txt" data-fa="last" type="date" value="${esc(v('last'))}"></label></div>
   <input class="txt" data-fa="vendor" maxlength="60" placeholder="${t('fdVendor')}" value="${esc(v('vendor'))}">
   <div class="row"><button class="btn" id="fdAs">${t('saveWord')}</button><button class="btn ghost" id="fdAc">${t('cancelWord')}</button></div>${a.id?`<button class="x" data-fax="${esc(a.id)}">${t('remove')}</button>`:''}</div>`; }
function assetOne(a){ const nx=nextSvc(a), td=today(), wo=woOf(a.id), r=tRange(a), lg=(a.log||[]).slice().reverse(), url=assetUrl(a.id);
  if(!QRS[a.id]) loadJs('qr-make.js').then(()=>{ QRS[a.id]=qrData(url); if(route()==='food'||/^asset=/.test(route())) fdStay(); }).catch(()=>{});
  let h=`<button class="back" data-fda=""><span class="arr">‹</span> ${t('fdAsset')}</button>`;
  if(FD.aedit===a.id&&isBoss()) return h+assetForm(a);
  h+=`<div class="card stack fdone"><div class="hd2">${ic(r?'therm':'wrench')}<h3 style="flex:1">${esc(a.name)}</h3><span class="tag">${t('fdK_'+(a.kind||'other'))}</span></div>
    <div class="sgrid">${[[t('fdBuy'),a.buy?dfmt(a.buy,{day:'numeric',month:'short',year:'numeric'}):'—'],[t('fdWarr'),a.warr?dfmt(a.warr,{day:'numeric',month:'short',year:'numeric'}):'—'],[t('fdNext'),nx?dfmt(nx,{day:'numeric',month:'short'}):'—']].map((x,i)=>`<div class="${i===2&&nx&&nx<=td?'bad':''}"><b>${x[1]}</b><small>${x[0]}</small></div>`).join('')}</div>
    ${r?`<p class="note">${t('fdRangeW')}: ${rTxt(r)}</p>`:''}${isBoss()&&+a.price?`<p class="note">${t('fdPrice')}: ${f2(+a.price)} ${t('sar')}</p>`:''}${a.serial?`<p class="note" dir="ltr">${esc(a.serial)}</p>`:''}${a.vendor?`<p class="note">${t('fdVendor')}: ${esc(a.vendor)}</p>`:''}
    ${QRS[a.id]?`<div class="fdqr"><img src="${QRS[a.id]}" alt="QR"><small>${t('fdQrNote')}</small></div><button class="btn ghost" data-fdq="${esc(a.id)}">${ic('print')}${t('fdQrPrint')}</button>`:''}
    ${isBoss()?`<button class="btn ghost" data-fae="${esc(a.id)}">${t('editWord')}</button>`:''}</div>`;
  h+=`<div class="card stack"><h3>${ic('wrench')} ${t('fdWo')}</h3>${wo.length?wo.map(x=>`<div class="mrow2"><div class="hd2"><b>${esc(x.text||'')}</b><span class="tag ${x.st==='closed'?'ok':'dk'}">${t(x.st==='closed'?'fdWoDone':'fdWoOpen')}</span></div><small class="note">${esc(x.name||'')} · ${dtime(x.ts)}${x.closeNote?' · '+esc(x.closeNote):''}</small></div>`).join(''):`<p class="note">${t('fdWoNone')}</p>`}
    ${FD.iss===a.id?`<textarea class="txt" rows="2" maxlength="400" id="fdWt" placeholder="${t('fdWoPh')}"></textarea><div class="row"><button class="btn" data-fws="${esc(a.id)}">${t('fdWoSend')}</button><button class="btn ghost" id="fdWx">${t('cancelWord')}</button></div>`:`<button class="btn ghost" data-fwo="${esc(a.id)}">${ic('alert')}${t('fdWoNew')}</button>`}</div>`;
  h+=`<div class="card stack"><h3>${ic('clock')} ${t('fdMlog')}</h3>${lg.length?lg.map(x=>`<div class="mrow2"><div class="hd2"><b>${esc(x.note||'')}</b><span class="tag ${x.svc?'ok':''}">${x.svc?t('fdSvcW'):t('fdFixW2')}</span></div><small class="note">${x.date?dfmt(x.date,{day:'numeric',month:'short',year:'numeric'}):''} · ${esc(x.by||'')}${isBoss()&&+x.cost?' · '+f2(+x.cost)+' '+t('sar'):''}</small></div>`).join(''):`<p class="note">${t('nothingYet')}</p>`}
    ${isBoss()?`<div class="stack fdform"><input class="txt" data-fm="note" maxlength="200" placeholder="${t('fdMnote')}" value="${esc(FD.log.note||'')}"><div class="row"><input class="txt" data-fm="date" type="date" value="${esc(FD.log.date||today())}"><input class="txt" data-fm="cost" type="text" inputmode="decimal" dir="ltr" placeholder="${t('fdCost')}" value="${esc(FD.log.cost||'')}"></div>
      <div class="jbc"><button type="button" class="jbb" data-fms="1" aria-pressed="${FD.log.svc!==false}">${t('fdSvcW')}</button><button type="button" class="jbb" data-fms="0" aria-pressed="${FD.log.svc===false}">${t('fdFixW2')}</button></div><button class="btn" data-fml="${esc(a.id)}">${t('fdMadd')}</button></div>`:''}</div>`;
  return h; }
/* ---------- 5. التفتيش الذاتي ---------- */
const TPLS=()=>{ const c=NET.docs['op_cfg/insp']; return c&&Array.isArray(c.tpl)?c.tpl:(L.ui.inspTpl||[]).map(x=>({id:x.id,name:x.name,items:x.items.map((tx,i)=>({id:x.id+i,tx:tx}))})); };
const tplSave=tp=>{ put('op_cfg/insp',{tpl:tp.slice(0,12).map(x=>({id:x.id,name:String(x.name).slice(0,60),items:(x.items||[]).slice(0,40)}))},'set'); };
function vInsp(){
  const TP=TPLS(), runs=col('op_insp').sort((a,b)=>(b.ts||0)-(a.ts||0)), acts=col('op_act').sort((a,b)=>String(a.due||'').localeCompare(String(b.due||''))), open=acts.filter(a=>!a.done), td=today();
  let h=`<p class="note fdsrc">${t('fdInspSrc')}</p>`;
  if(FD.run){ const R=FD.run, tp=TP.find(x=>x.id===R.tpl); if(!tp){ FD.run=null; return vInsp(); } const v=Object.values(R.res), p=v.filter(x=>x.r==='p').length, f=v.filter(x=>x.r==='f').length, sc=p+f?Math.round(p/(p+f)*100):0;
    h+=`<div class="card stack"><div class="hd2"><h3 style="flex:1">${esc(tp.name)}</h3>${ringS(sc/100,'sm',`<b>${sc}</b>`)}</div>${(tp.items||[]).map(it=>{ const x=R.res[it.id]||{};
      return `<div class="mrow2 fdit"><b>${esc(it.tx)}</b><div class="jbc">${[['p','fdPass'],['f','fdFail'],['n','fdNa']].map(o=>`<button type="button" class="jbb ${o[0]}" data-fir="${esc(it.id)}.${o[0]}" aria-pressed="${x.r===o[0]}">${t(o[1])}</button>`).join('')}</div>
        ${x.r==='f'?`<input class="txt" data-fin="${esc(it.id)}" maxlength="200" placeholder="${t('fdFailNote')}" value="${esc(x.note||'')}"><div class="row"><select class="txt" data-fio="${esc(it.id)}"><option value="">${t('fdOwner')}</option>${team().map(m=>`<option value="${esc(m.id)}" ${x.own===m.id?'selected':''}>${esc(m.name)}</option>`).join('')}</select><input class="txt" type="date" data-fid="${esc(it.id)}" value="${esc(x.due||addD(td,2))}"></div>`:''}</div>`; }).join('')}
      <textarea class="txt" rows="2" maxlength="300" id="fdIn" placeholder="${t('fdInspNote')}">${esc(R.note||'')}</textarea>
      <div class="row"><button class="btn" id="fdIs">${ic('ok')}${t('fdInspSave')}</button><button class="btn ghost" id="fdIc">${t('cancelWord')}</button></div></div>`;
    return h; }
  h+=`<div class="tiles fdtpl">${TP.map((x,i)=>{ const last=runs.find(r=>r.tpl===x.id); return `<button class="tile" data-fis="${esc(x.id)}" style="--i:${i}">${ringS(last?last.score/100:0,'sm'+(last?'':' lt'),last?`<b>${last.score}</b>`:ic('shield'))}<b>${esc(x.name)}</b><small class="note">${last?dfmt(bizOf(last.ts),{day:'numeric',month:'short'}):t('fdNever')} · ${(x.items||[]).length}</small></button>`; }).join('')}</div>`;
  h+=`<div class="card"><h3>${t('fdActs')}</h3>${open.length?open.map(a=>`<div class="mrow2"><div class="hd2"><b>${esc(a.tx||'')}</b><span class="tag ${a.due&&a.due<td?'dk':''}">${a.due?dfmt(a.due,{day:'numeric',month:'short'}):''}</span></div><small class="note">${esc(a.oname||'')} · ${esc(a.tname||'')}</small><div class="hd2"><button class="mini" data-fak2="${esc(a.id)}">${t('fdActDone')}</button><button class="mini" data-fakx="${esc(a.id)}">${t('remove')}</button></div></div>`).join(''):`<p class="note">${t('fdActNone')}</p>`}</div>`;
  const since=Date.now()-90*86400000, cnt={}; runs.filter(r=>r.ts>=since).forEach(r=>Object.keys(r.res||{}).forEach(k=>{ if(r.res[k].r==='f'){ const z=cnt[r.tpl+'|'+k]||(cnt[r.tpl+'|'+k]={n:0,tx:r.res[k].tx||'',tn:r.tname||''}); z.n++; } }));
  const rep=Object.values(cnt).filter(z=>z.n>=2).sort((a,b)=>b.n-a.n);
  h+=`<div class="card"><h3>${t('fdRepeat')}</h3><p class="note">${t('fdRepeatNote')}</p>${rep.length?rep.map(z=>`<div class="trow">${ic('alert')}<b>${esc(z.tx)}</b><small>${esc(z.tn)}</small><span class="tag dk">×${z.n}</span></div>`).join(''):`<p class="note" style="margin-top:8px">${t('fdRepeatNone')}</p>`}</div>`;
  h+=`<details class="fold"><summary>${ic('clock')}<b>${t('fdInspLog')}</b><i>${runs.length}</i></summary>${runs.slice(0,20).map(r=>{ const fl=Object.values(r.res||{}).filter(x=>x.r==='f'); return `<div class="mrow2"><div class="hd2"><b>${esc(r.tname||'')}</b><span class="tag ${r.score<80?'dk':'ok'}">${r.score}%</span></div><small class="note">${esc(r.byName||'')} · ${dtime(r.ts)}</small>${fl.length?`<small>${fl.map(x=>esc(x.tx||'')+(x.note?' ('+esc(x.note)+')':'')).join(' · ')}</small>`:''}${r.note?`<small>${esc(r.note)}</small>`:''}</div>`; }).join('')||`<p>${t('nothingYet')}</p>`}</details>`;
  h+=`<details class="fold"><summary>${ic('set')}<b>${t('fdTpl')}</b></summary><p class="note">${t('fdTplNote')}</p>${TP.map(x=>`<div class="mrow2"><div class="hd2"><b>${esc(x.name)}</b><button class="mini" data-ftd="${esc(x.id)}">${t('remove')}</button></div>${(x.items||[]).map(it=>`<div class="hd2"><small style="flex:1">${esc(it.tx)}</small><button class="mini" data-fti="${esc(x.id)}|${esc(it.id)}">×</button></div>`).join('')}</div>`).join('')}
    <div class="stack fdform"><select class="txt" data-ftf="tpl"><option value="">${t('fdTplNew')}</option>${TP.map(x=>`<option value="${esc(x.id)}" ${FD.tf.tpl===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select><input class="txt" data-ftf="tx" maxlength="160" placeholder="${t(FD.tf.tpl?'fdTplItem':'fdTplName')}" value="${esc(FD.tf.tx)}"><button class="btn ghost" id="fdTa">${ic('plus')}${t('add')}</button></div></details>`;
  return h;
}
/* الإجراءات التصحيحية لصاحبها: تظهر أعلى الصفحة وفي التنبيهات */
function actCard(){ const A=myActs(); if(!A.length) return ''; const td=today();
  return `<div class="card stack fdact"><h3>${ic('alert')} ${t('fdMyActs')}</h3>${A.map(a=>`<div class="mrow2"><div class="hd2"><b>${esc(a.tx||'')}</b><span class="tag ${a.due&&a.due<td?'dk':''}">${a.due?dfmt(a.due,{day:'numeric',month:'short'}):''}</span></div><small class="note">${esc(a.tname||'')} · ${esc(a.by||'')}</small>
    ${FD.act===a.id?`<textarea class="txt" rows="2" maxlength="300" id="fdAn2" placeholder="${t('fdActNote')}">${esc(FD.actNote)}</textarea>${picBox('act')}<div class="row"><button class="btn" data-fas="${esc(a.id)}">${t('fdActDone')}</button><button class="btn ghost" id="fdAx">${t('cancelWord')}</button></div>`:`<button class="mini" data-fao="${esc(a.id)}">${t('fdActDone')}</button>`}</div>`).join('')}</div>`; }
function foodAlerts(){ if(!S.me||role()==='guest'||!SVC8()||DEMO.on) return []; const a=[], td=today();
  const A=myActs(); if(A.length) a.push(['alert',t('fdAlMy',{n:A.length}),'food']);
  if(isBoss()){ const nx=col('op_asset').filter(x=>{ const n=nextSvc(x); return n&&n<=td; }); if(nx.length) a.push(['wrench',t('fdAlSvc',{n:nx.length}),'food']);
    const late=col('op_act').filter(x=>!x.done&&x.due&&x.due<td); if(late.length) a.push(['alert',t('fdAlLate',{n:late.length}),'food']);
    const bt=bizToday(), miss=units().filter(u=>!readsOf(u.id).some(x=>bizOf(x.ts)===bt)); if(miss.length&&new Date().getHours()>=10) a.push(['therm',t('fdAlTemp',{n:miss.length}),'food']); }
  else if(units().length&&(['barista','kitchen'].includes(role())||myJobs().some(j=>j==='barista'||j==='kitchen'))){ const bt=bizToday(), miss=units().filter(u=>!readsOf(u.id).some(x=>bizOf(x.ts)===bt)); if(miss.length&&meRow()&&startOn(meRow(),bt)!=null) a.push(['therm',t('fdAlTemp',{n:miss.length}),'food']); }
  return a; }
/* ---------- 8. قيمة المخزون: الكمية مضروبة في آخر سعر شراء (السعر لوحدة الشراء) ---------- */
const valOf=i=>+i.lastPrice>0?(hasPack(i)?(+i.qty||0)/i.per:(+i.qty||0))*(+i.lastPrice):null;
function stockValue(items){ let s=0, miss=0; items.forEach(i=>{ const v=valOf(i); if(v==null) miss++; else s+=v; });
  return `<div class="card fdval"><div class="sgrid two"><div><b>${f2(s)}</b><small>${t('fdValTot')}</small></div><div class="${miss?'bad':''}"><b>${miss}</b><small>${t('fdValMiss')}</small></div></div><p class="note">${t('fdValNote')}</p></div>`; }

/* ---------- الأحداث ---------- */
document.addEventListener('input',e=>{ const x=e.target; if(!x||!x.dataset) return; const d=x.dataset;
  if(d.ft!==undefined){ FD.t[d.ft]=x.value; const a=NET.docs['op_asset/'+d.ft], r=tRange(a), n=fdNum(x.value), box=document.querySelector('[data-ffx="'+d.ft+'"]'); if(box) box.hidden=!(r&&isFinite(n)&&tOut(r,n)); return; }
  if(d.ff!==undefined){ FD.fix[d.ff]=x.value; return; }
  if(d.fl!==undefined){ FD.lab[d.fl]=x.value; if(d.fl!=='n'){ const pv=$('.fdprev'), B=FD.lab, lh=fdNum(B.life)*(B.lu==='d'?24:1), now=Date.now(); if(pv) pv.innerHTML=labHtml({item:B.name||'—',open:now,use:lh>0?now+lh*3600000:0,alg:B.alg,may:B.may,by:S.me?S.me.name:''}); } return; }
  if(d.fe!==undefined&&FD.ff){ FD.ff[d.fe]=x.value; return; }
  if(d.feq!==undefined&&FD.ff){ FD.ff.ins[+d.feq].qty=x.value; return; }
  if(d.fa!==undefined){ FD.af[d.fa]=x.value; return; }
  if(d.fm!==undefined){ FD.log[d.fm]=x.value; return; }
  if(d.fbn!==undefined){ FD.bat[d.fbn]=x.value; return; }
  if(d.fin!==undefined&&FD.run){ (FD.run.res[d.fin]||(FD.run.res[d.fin]={})).note=x.value; return; }
  if(d.ftf!==undefined){ FD.tf[d.ftf]=x.value; return; }
  if(x.id==='fdIn'&&FD.run){ FD.run.note=x.value; return; }
  if(x.id==='fdAn2'){ FD.actNote=x.value; return; }
});
document.addEventListener('change',e=>{ const x=e.target; if(!x||!x.dataset) return; const d=x.dataset;
  if(x.id==='fdLf'){ labFrom(foods().find(f=>f.id===x.value)||null); fdStay(); return; }
  if(d.fl==='lu'){ FD.lab.lu=x.value; fdStay(); return; }
  if(d.fe!==undefined&&FD.ff&&x.tagName==='SELECT'){ FD.ff[d.fe]=x.value; return; }
  if(d.fei!==undefined&&FD.ff){ FD.ff.ins[+d.fei].id=x.value; return; }
  if(d.fio!==undefined&&FD.run){ (FD.run.res[d.fio]||(FD.run.res[d.fio]={})).own=x.value; return; }
  if(d.fid!==undefined&&FD.run){ (FD.run.res[d.fid]||(FD.run.res[d.fid]={})).due=x.value; return; }
  if(d.ftf!==undefined){ FD.tf[d.ftf]=x.value; fdStay(); return; }
});
document.addEventListener('click',e=>{ const q=s=>e.target.closest(s); let b;
  if((b=q('[data-fdt]'))){ FD.tab=b.dataset.fdt; FD.asset=''; FD.aedit=''; if(route()!=='food') go('food'); else fdStay(); return; }
  if(!S.me||route()!=='food'&&!/^asset=/.test(route())) return;
  const me=S.me, now=Date.now();
  /* الحرارة */
  if((b=q('[data-fts]'))){ const id=b.dataset.fts, a=NET.docs['op_asset/'+id], r=tRange(a), n=fdNum(FD.t[id]); if(!r) return;
    if(!isFinite(n)||n<-50||n>40){ toast(t('fdReadBad')); return; } const out=tOut(r,n), fix=String(FD.fix[id]||'').trim();
    if(out&&fix.length<3){ toast(t('fdFixNeed')); const f=document.querySelector('[data-ff="'+id+'"]'); if(f) f.focus(); return; }
    put('op_temp/'+now+'_'+me.key,Object.assign({key:me.key,name:me.name,asset:id,aname:a.name||'',t:n,lo:r.lo,hi:r.hi,out:out,ts:now},out?{fix:fix.slice(0,300)}:{}));
    delete FD.t[id]; delete FD.fix[id]; toast(out?t('fdSavedOut'):t('saved')); fdStay(); return; }
  if(q('#fdUnits')&&isBoss()){ put('op_asset/a'+now,{name:t('fdK_fridge'),kind:'fridge',ts:now}); put('op_asset/a'+(now+1),{name:t('fdK_freezer'),kind:'freezer',ts:now}); toast(t('saved')); fdStay(); return; }
  /* الملصقات */
  if((b=q('[data-fla],[data-flm]'))){ const k=b.dataset.fla||b.dataset.flm, arr=b.dataset.fla?FD.lab.alg:FD.lab.may, i=arr.indexOf(k); if(i>=0) arr.splice(i,1); else arr.push(k); fdStay(); return; }
  if(q('#fdLp')){ const B=FD.lab, nm=String(B.name||'').trim(), lh=fdNum(B.life)*(B.lu==='d'?24:1), n=Math.max(1,Math.min(20,parseInt(B.n,10)||1));
    if(!nm){ toast(t('fdItemPh')); return; } const use=isFinite(lh)&&lh>0?now+lh*3600000:0, x={item:nm.slice(0,60),open:now,use:use,alg:B.alg.slice(),may:B.may.slice(),by:me.name};
    put('op_label/'+now+'_'+me.key,{key:me.key,name:me.name,item:x.item,fid:B.fid||'',open:now,use:use,alg:x.alg,may:x.may,n:n,ts:now});
    printBlocks(Array.from({length:n},()=>labHtml(x)).join(''),'58mm 40mm'); return; }
  /* أصناف الملصقات والتحضير (المدير التشغيلي والشركاء) */
  if(isBoss()){
    if(q('#fdFn')){ FD.ff={name:'',life:'',lu:'h',alg:[],may:[],ins:[],out:'',yield:''}; fdStay(); return; }
    if((b=q('[data-fde]'))){ const f=NET.docs['op_food/'+b.dataset.fde]||{}, l=+f.life||0; FD.ff={id:b.dataset.fde,name:f.name||'',lu:l&&l%24===0?'d':'h',life:l?String(l%24===0?l/24:l):'',alg:(f.alg||[]).slice(),may:(f.may||[]).slice(),ins:(f.ins||[]).map(x=>({id:x.id,qty:String(x.qty)})),out:f.out||'',yield:f.yield?String(f.yield):''}; fdStay(); return; }
    if((b=q('[data-fea],[data-fem]'))&&FD.ff){ const k=b.dataset.fea||b.dataset.fem, arr=b.dataset.fea?FD.ff.alg:FD.ff.may, i=arr.indexOf(k); if(i>=0) arr.splice(i,1); else arr.push(k); fdStay(); return; }
    if(q('#fdIa')&&FD.ff){ FD.ff.ins.push({id:'',qty:''}); fdStay(); return; }
    if((b=q('[data-fex]'))&&FD.ff){ FD.ff.ins.splice(+b.dataset.fex,1); fdStay(); return; }
    if(q('#fdFc')){ FD.ff=null; fdStay(); return; }
    if((b=q('[data-fdx]'))){ if(sure(b,'tapRemove')){ put('op_food/'+b.dataset.fdx,null,'delete'); FD.ff=null; toast(t('saved')); fdStay(); } return; }
    if(q('#fdFs')&&FD.ff){ const E=FD.ff, nm=String(E.name||'').trim(), lv=fdNum(E.life), life=isFinite(lv)&&lv>0?Math.round(lv*(E.lu==='d'?24:1)*100)/100:0, st=id=>NET.docs['op_stock/'+id];
      if(!nm){ toast(t('fdItemPh')); return; }
      const ins=E.ins.filter(x=>x.id||String(x.qty).trim()).map(x=>({id:x.id,qty:fdNum(x.qty)}));
      if(ins.some(x=>!st(x.id)||!(x.qty>0))||(ins.length&&(!st(E.out)||!(fdNum(E.yield)>0)||ins.some(x=>x.id===E.out)))){ toast(t('fdRecipeBad')); return; }
      const o=st(E.out), doc={name:nm.slice(0,60),life:life,alg:E.alg,may:E.may,by:me.name,ts:now};
      if(ins.length) Object.assign(doc,{ins:ins.map(x=>({id:x.id,qty:x.qty,name:st(x.id).name||'',unit:st(x.id).unit||''})),out:E.out,outName:o.name||'',outUnit:o.unit||'',yield:fdNum(E.yield)});
      put('op_food/'+(E.id||'f'+now),doc,'set'); FD.ff=null; toast(t('saved')); fdStay(); return; }
  }
  /* الدفعات */
  if((b=q('[data-fbg]'))){ const id=b.dataset.fbg, f=NET.docs['op_food/'+id]||{}, n=fdNum(FD.bat[id]||'1'); if(!(n>0&&n<=50)){ toast(t('fdBatchBad')); return; } if(!sure(b,'tapSure')) return;
    b.disabled=true; call({op:'batch',pin:S.pin,id:id,n:Math.round(n*100)/100}).then(r=>{ if(r&&r.ok){ FD.last=Object.assign({fid:id,life:+f.life||0,alg:f.alg||[],may:f.may||[]},r.out); toast(t('saved')); sync().then(fdStay); }
      else { b.disabled=false; toast(r&&r.code==='not_enough'?t('slShort',{n:r.name||''}):r&&r.code==='not_found'?t('fdRecipeBad'):t('notAllowed')); } }).catch(()=>{ b.disabled=false; toast(t('noNet')); }); return; }
  if(q('#fdBx')){ FD.last=null; fdStay(); return; }
  if(q('#fdBl')&&FD.last){ const o=FD.last, x={item:o.name,open:o.ts,use:o.life>0?o.ts+o.life*3600000:0,alg:o.alg,may:o.may,by:me.name};
    put('op_label/'+now+'_'+me.key,{key:me.key,name:me.name,item:String(o.name).slice(0,60),fid:o.fid,open:o.ts,use:x.use,alg:o.alg,may:o.may,n:1,batch:1,ts:now}); printBlocks(labHtml(x),'58mm 40mm'); return; }
  /* المعدات */
  if((b=q('[data-fda]'))){ FD.asset=b.dataset.fda; FD.aedit=''; FD.iss=''; if(route()!=='food'){ try{ history.replaceState(null,'',location.pathname+location.search+'#food'); }catch(er){} } render(); window.scrollTo(0,0); return; }
  if((b=q('[data-fwo]'))){ FD.iss=b.dataset.fwo; fdStay(); const w=$('#fdWt'); if(w) w.focus(); return; }
  if(q('#fdWx')){ FD.iss=''; fdStay(); return; }
  if((b=q('[data-fws]'))){ const a=NET.docs['op_asset/'+b.dataset.fws]||{}, tx=String(($('#fdWt')||{}).value||'').trim(); if(!tx){ toast(t('isNeedText')); return; }
    put('op_issue/'+now+'_'+me.key,{key:me.key,name:me.name,role:me.role,kind:'machine',text:(a.name?a.name+': ':'')+tx.slice(0,380),asset:b.dataset.fws,ts:now}); FD.iss=''; toast(t('isSent')); fdStay(); return; }
  if((b=q('[data-fdq]'))){ const a=NET.docs['op_asset/'+b.dataset.fdq]||{}, img=QRS[b.dataset.fdq]; if(!img) return; printBlocks(`<div class="lab1 qr"><img src="${img}" alt=""><b>${esc(a.name||'')}</b><small>صُب · Sub</small></div>`,'58mm 58mm'); return; }
  if(isBoss()){
    if(q('#fdAn')){ FD.aedit='new'; FD.af={kind:'machine'}; fdStay(); return; }
    if((b=q('[data-fae]'))){ FD.aedit=b.dataset.fae; FD.af={}; fdStay(); return; }
    if((b=q('[data-fak]'))){ FD.af.kind=b.dataset.fak; fdStay(); return; }
    if(q('#fdAc')){ FD.aedit=''; FD.af={}; fdStay(); return; }
    if((b=q('[data-fax]'))){ if(sure(b,'tapRemove')){ put('op_asset/'+b.dataset.fax,null,'delete'); FD.aedit=''; FD.asset=''; toast(t('saved')); fdStay(); } return; }
    if(q('#fdAs')){ const id=FD.aedit==='new'?'a'+now:FD.aedit, cur=NET.docs['op_asset/'+id]||{}, F=Object.assign({},cur,FD.af), nm=String(F.name||'').trim();
      if(!nm){ toast(t('fdAssetName')); return; } const nv=k=>{ const v=fdNum(F[k]); return isFinite(v)?v:''; }, dv=k=>/^\d{4}-\d\d-\d\d$/.test(String(F[k]||''))?F[k]:'';
      const doc={name:nm.slice(0,60),kind:AKIND.includes(F.kind)?F.kind:'other',lo:nv('lo'),hi:nv('hi'),buy:dv('buy'),price:nv('price'),warr:dv('warr'),serial:String(F.serial||'').slice(0,40),every:Math.max(0,Math.min(730,parseInt(F.every,10)||0)),last:dv('last'),vendor:String(F.vendor||'').slice(0,60),log:cur.log||[],ts:cur.ts||now};
      put('op_asset/'+id,doc,'set'); FD.aedit=''; FD.af={}; FD.asset=id; toast(t('saved')); fdStay(); return; }
    if((b=q('[data-fms]'))){ FD.log.svc=b.dataset.fms==='1'; fdStay(); return; }
    if((b=q('[data-fml]'))){ const id=b.dataset.fml, a=NET.docs['op_asset/'+id]||{}, nt=String(FD.log.note||'').trim(), dt=/^\d{4}-\d\d-\d\d$/.test(FD.log.date||'')?FD.log.date:today(), svc=FD.log.svc!==false, c=fdNum(FD.log.cost);
      if(!nt){ toast(t('fdMnote')); return; } const lg=(a.log||[]).concat([{date:dt,note:nt.slice(0,200),svc:svc,cost:isFinite(c)?c:'',by:me.name,ts:now}]).slice(-60), up={log:lg};
      if(svc&&(!a.last||dt>a.last)) up.last=dt; put('op_asset/'+id,up,'update'); FD.log={}; toast(t('saved')); fdStay(); return; }
    /* التفتيش */
    if((b=q('[data-fis]'))){ const tp=TPLS().find(x=>x.id===b.dataset.fis); if(!tp||!(tp.items||[]).length){ toast(t('fdTplEmpty')); return; } FD.run={tpl:b.dataset.fis,res:{},note:''}; render(); window.scrollTo(0,0); return; }
    if(q('#fdIc')){ FD.run=null; fdStay(); return; }
    if((b=q('[data-fir]'))&&FD.run){ const a=b.dataset.fir.split('.'), r=a.pop(), id=a.join('.'), x=FD.run.res[id]||(FD.run.res[id]={}); x.r=r; fdStay(); return; }
    if(q('#fdIs')&&FD.run){ const R=FD.run, tp=TPLS().find(x=>x.id===R.tpl); if(!tp) return; const items=tp.items||[];
      if(items.some(it=>!(R.res[it.id]||{}).r)){ toast(t('fdInspAll')); return; }
      const fails=items.filter(it=>R.res[it.id].r==='f'); if(fails.some(it=>!String(R.res[it.id].note||'').trim())){ toast(t('fdFailNote')); return; }
      const res={}; let p=0, f=0; items.forEach(it=>{ const x=R.res[it.id]; res[it.id]={r:x.r,tx:it.tx}; if(x.r==='p') p++; if(x.r==='f'){ f++; res[it.id].note=String(x.note||'').trim().slice(0,200); } });
      const sc=p+f?Math.round(p/(p+f)*100):100, iid=now+'_'+me.key, acts=[];
      fails.forEach((it,i)=>{ const x=R.res[it.id]; if(!x.own) return; const m=NET.docs['op_team/'+x.own]||{}, aid=now+'_'+x.own+'_'+i; acts.push(aid);
        put('op_act/'+aid,{tx:it.tx+' — '+String(x.note||'').trim().slice(0,160),due:/^\d{4}-\d\d-\d\d$/.test(x.due||'')?x.due:addD(today(),2),key:x.own,oname:m.name||'',insp:iid,tname:tp.name,by:me.name,ts:now}); });
      put('op_insp/'+iid,{tpl:tp.id,tname:tp.name,res:res,score:sc,note:String(R.note||'').trim().slice(0,300),acts:acts,by:me.key,byName:me.name,ts:now});
      FD.run=null; toast(t('fdInspDone',{s:sc})); render(); window.scrollTo(0,0); return; }
    if((b=q('[data-fak2]'))){ put('op_act/'+b.dataset.fak2,{done:true,doneNote:t('fdActByBoss',{n:me.name}),doneTs:now},'update'); toast(t('saved')); fdStay(); return; }
    if((b=q('[data-fakx]'))){ if(sure(b,'tapRemove')){ put('op_act/'+b.dataset.fakx,null,'delete'); fdStay(); } return; }
    if(q('#fdTa')){ const tx=String(FD.tf.tx||'').trim(), TP=TPLS().map(x=>({id:x.id,name:x.name,items:(x.items||[]).slice()})); if(tx.length<3){ toast(t(FD.tf.tpl?'fdTplItem':'fdTplName')); return; }
      if(FD.tf.tpl){ const tp=TP.find(x=>x.id===FD.tf.tpl); if(tp) tp.items.push({id:'i'+now.toString(36),tx:tx.slice(0,160)}); } else { const id='t'+now.toString(36); TP.push({id:id,name:tx.slice(0,60),items:[]}); FD.tf.tpl=id; }
      FD.tf.tx=''; tplSave(TP); toast(t('saved')); fdStay(); return; }
    if((b=q('[data-ftd]'))){ if(sure(b,'tapRemove')){ tplSave(TPLS().filter(x=>x.id!==b.dataset.ftd)); fdStay(); } return; }
    if((b=q('[data-fti]'))){ const a=b.dataset.fti.split('|'); tplSave(TPLS().map(x=>x.id!==a[0]?x:{id:x.id,name:x.name,items:(x.items||[]).filter(it=>it.id!==a[1])})); fdStay(); return; }
  }
  /* إنجاز الإجراء التصحيحي من صاحبه */
  if((b=q('[data-fao]'))){ FD.act=b.dataset.fao; FD.actNote=''; fdStay(); return; }
  if(q('#fdAx')){ FD.act=''; delete PICS.act; picsSave(); fdStay(); return; }
  if((b=q('[data-fas]'))){ const id=b.dataset.fas, nt=String(FD.actNote||'').trim(); if(nt.length<2){ toast(t('fdActNote')); return; }
    const send=pic=>{ put('op_act/'+id,Object.assign({done:true,doneNote:nt.slice(0,300),doneTs:Date.now()},pic?{donePic:pic}:{}),'update'); FD.act=''; FD.actNote=''; delete PICS.act; picsSave(); toast(t('saved')); fdStay(); };
    if(PICS.act){ b.disabled=true; call({op:'upload',pin:S.pin,data:PICS.act.split(',')[1],mime:'image/jpeg',name:iso(new Date())+' '+t('fdActPic')+'.jpg'}).then(x=>{ if(!x||!x.ok) throw new Error('upload'); send(x.id); }).catch(()=>{ b.disabled=false; toast(t('noNet')); }); } else send(''); return; }
});

/* ---------- 4. الإثبات في بنود القوائم ----------
   المدير التشغيلي يختار لكل بند نوع إثبات (op_cfg/tasks ← pf): صورة، أو رقم بحدّين، أو توقيع، أو مؤقّت بثوانٍ.
   البند الذي له إثبات لا يُعلَّم إلا به، ويُحفظ مع العلامة في قائمة الوردية المشتركة. */
const PFK=['pic','num','sig','tmr'];
const pfOf=id=>((TCFG().pf||{})[id])||null;
function pfRow(x,key,v,sh){ const p=pfOf(x.id); if(!p) return null;
  const done=!!v, tag=done?(p.k==='num'?`<span class="tag ${v.out?'dk':'ok'}" dir="ltr">${esc(v.v)}</span>`:p.k==='tmr'?`<span class="tag ok" dir="ltr">${fq(v.sec)}s</span>`:`<button class="mini" data-pfv="${esc(key)}">${t(p.k==='pic'?'pfSeePic':'pfSeeSig')}</button>`):`<span class="tag mut">${t('pf_'+p.k)}</span>`;
  let h=`<div class="check pfc ${done?'done':''}"><button class="pfb" data-pfo="${esc(key)}" ${done?'disabled':''} aria-label="${t('pf_'+p.k)}">${done?ic('ok'):ic(p.k==='pic'?'cam':p.k==='num'?'therm':p.k==='sig'?'pin':'clock')}</button><span>${esc(x.tx)}${done?`<small class="by">${esc(v.n)} · ${hhmm(v.t)}${v.note?' · '+esc(v.note):''}</small>`:''}</span>${tag}${done&&(isBoss()||v.n===S.me.name)?`<button class="mini" data-pfu="${esc(key)}">×</button>`:''}</div>`;
  if(ADM.pics['pf_'+key]) h+=`<div class="cpics"><img src="${ADM.pics['pf_'+key]}" alt=""></div>`;
  if(FD.pf===key&&!done){ h+=`<div class="pfbox">`;
    if(p.k==='pic') h+=picBox('pf');
    else if(p.k==='num'){ const n=fdNum(FD.pfv), out=isFinite(n)&&((p.lo!==''&&p.lo!=null&&n<+p.lo)||(p.hi!==''&&p.hi!=null&&n>+p.hi)); h+=`<input class="txt" id="pfV" type="text" inputmode="decimal" dir="ltr" placeholder="${(p.lo!==''&&p.lo!=null?fq(p.lo):'')+' – '+(p.hi!==''&&p.hi!=null?fq(p.hi):'')}" value="${esc(FD.pfv)}"><div id="pfOut" ${out?'':'hidden'}><p class="warn">${t('pfOut')}</p><input class="txt" id="pfN" maxlength="160" placeholder="${t('fdFixPh')}" value="${esc(FD.pfnote)}"></div>`; }
    else if(p.k==='sig') h+=sigPad();
    else { const s=+p.s||60, left=FD.tmr?Math.max(0,Math.ceil((FD.tmr+s*1000-Date.now())/1000)):s; h+=`<div class="pftmr"><b id="pfT" dir="ltr">${left}s</b>${FD.tmr?'':`<button class="btn ghost" id="pfGo">${ic('clock')}${t('pfStart')}</button>`}</div>`; }
    h+=`<div class="row"><button class="btn" data-pfs="${esc(key)}" ${p.k==='tmr'&&!(FD.tmr&&Date.now()-FD.tmr>=(+p.s||60)*1000)?'disabled':''}>${ic('ok')}${t('pfDone')}</button><button class="btn ghost" id="pfX">${t('cancelWord')}</button></div></div>`; }
  return h; }
function pfAdmin(){ const c=TCFG(), pf=c.pf||{}, kinds=[['start','startList'],['end','endList'],['once','onceList']];
  return `<details class="fold" id="pfFold" ${FD.pfOpen?'open':''}><summary>${ic('cam')}<b>${t('pfxTitle')}</b><i>${Object.keys(pf).length}</i></summary><p class="note">${t('pfNote')}</p>
   ${['all'].concat(JOBS).map(j=>{ const rows=kinds.flatMap(k=>taskList(j,k[0]).map(x=>Object.assign({kind:k[1]},x))); if(!rows.length) return ''; return `<h3 class="jbh">${j==='all'?t('jobAll'):L.roles[j]}</h3>`+rows.map(x=>{ const p=pf[x.id]||{};
     return `<div class="mrow2"><small>${esc(x.tx)} <span class="note">· ${t(x.kind)}</span></small><div class="row pfr"><select class="txt" data-pfk="${esc(x.id)}"><option value="">${t('pf_none')}</option>${PFK.map(k=>`<option value="${k}" ${p.k===k?'selected':''}>${t('pf_'+k)}</option>`).join('')}</select>${p.k==='num'?`<input class="txt" data-pflo="${esc(x.id)}" type="text" inputmode="decimal" dir="ltr" placeholder="${t('fdLo')}" value="${esc(p.lo==null?'':p.lo)}"><input class="txt" data-pfhi="${esc(x.id)}" type="text" inputmode="decimal" dir="ltr" placeholder="${t('fdHi')}" value="${esc(p.hi==null?'':p.hi)}">`:p.k==='tmr'?`<input class="txt" data-pfs2="${esc(x.id)}" type="number" min="5" max="1800" dir="ltr" placeholder="${t('pfSec')}" value="${esc(p.s||'')}">`:''}</div></div>`; }).join(''); }).join('')}</details>`; }
const pfSet=(id,p)=>{ const c=TCFG(), pf=Object.assign({},c.pf||{}); if(p) pf[id]=p; else delete pf[id]; FD.pfOpen=1; tcfgSave({extra:c.extra,jobs:c.jobs,pf:pf}); };
document.addEventListener('change',e=>{ const x=e.target; if(!x||!x.dataset||!isBoss()) return; const d=x.dataset, c=TCFG(), cur=Object.assign({},((c.pf||{})[d.pfk||d.pflo||d.pfhi||d.pfs2])||{});
  if(d.pfk!==undefined){ pfSet(d.pfk,x.value?Object.assign(x.value==='num'?{lo:'',hi:''}:x.value==='tmr'?{s:60}:{},{k:x.value}):null); return; }
  if(d.pflo!==undefined){ const v=fdNum(x.value); cur.lo=isFinite(v)?v:''; pfSet(d.pflo,cur); return; }
  if(d.pfhi!==undefined){ const v=fdNum(x.value); cur.hi=isFinite(v)?v:''; pfSet(d.pfhi,cur); return; }
  if(d.pfs2!==undefined){ cur.s=Math.max(5,Math.min(1800,parseInt(x.value,10)||60)); pfSet(d.pfs2,cur); return; }
});
document.addEventListener('toggle',e=>{ if(e.target&&e.target.id==='pfFold') FD.pfOpen=e.target.open?1:0; },true);
document.addEventListener('input',e=>{ const x=e.target; if(!x) return; if(x.id==='pfV'){ FD.pfv=x.value; const p=pfOf(FD.pf.split('.').slice(1).join('.'))||pfOf(FD.pf.replace(/^once\./,'')), n=fdNum(x.value), o=$('#pfOut'); if(p&&o) o.hidden=!(isFinite(n)&&((p.lo!==''&&p.lo!=null&&n<+p.lo)||(p.hi!==''&&p.hi!=null&&n>+p.hi))); return; } if(x.id==='pfN'){ FD.pfnote=x.value; } });
const pfIdOf=key=>key.replace(/^(once|[MEN])\./,'');
function pfTick(){ clearTimeout(FD.tmrT); const el=$('#pfT'), p=pfOf(pfIdOf(FD.pf)); if(!el||!p||!FD.tmr) return; const s=+p.s||60, left=Math.max(0,Math.ceil((FD.tmr+s*1000-Date.now())/1000)); el.textContent=left+'s'; if(left<=0){ fdStay(); return; } FD.tmrT=setTimeout(pfTick,250); }
document.addEventListener('click',e=>{ const q=s=>e.target.closest(s); let b;
  if((b=q('[data-pfo]'))){ if(!S.pin||!S.me){ toast(t('loginNote')); return; } FD.pf=b.dataset.pfo; FD.pfv=''; FD.pfnote=''; FD.tmr=0; delete PICS.pf; fdStay(); return; }
  if(q('#pfX')){ FD.pf=''; FD.tmr=0; clearTimeout(FD.tmrT); fdStay(); return; }
  if(q('#pfGo')){ FD.tmr=Date.now(); fdStay(); pfTick(); return; }
  if((b=q('[data-pfu]'))){ if(sure(b,'tapRemove')){ put('op_shift/'+bizToday(),{[b.dataset.pfu]:null},'update'); fdStay(); } return; }
  if((b=q('[data-pfv]'))){ const key=b.dataset.pfv, v=(NET.docs['op_shift/'+bizToday()]||{})[key]||{}, fid=v.pic||v.sig; if(!fid||ADM.pics['pf_'+key]) return; b.disabled=true;
    call({op:'file',pin:S.pin,id:fid}).then(x=>{ if(!(x&&x.ok)) throw new Error('file'); ADM.pics['pf_'+key]='data:'+(x.mime||'image/jpeg')+';base64,'+x.data; fdStay(); }).catch(()=>{ b.disabled=false; toast(t('noNet')); }); return; }
  if((b=q('[data-pfs]'))){ const key=b.dataset.pfs, p=pfOf(pfIdOf(key)); if(!p||!S.me) return; const base={n:S.me.name,t:Date.now(),pf:p.k}, done=d=>{ put('op_shift/'+bizToday(),{[key]:Object.assign(base,d)},'update'); FD.pf=''; FD.tmr=0; delete PICS.pf; picsSave(); toast(t('saved')); fdStay(); };
    const up=(data,mime,ext)=>{ b.disabled=true; return call({op:'upload',pin:S.pin,data:data,mime:mime,name:bizToday()+' '+t('pf_'+p.k)+'.'+ext}).then(x=>{ if(!x||!x.ok) throw new Error('upload'); return x.id; }).catch(er=>{ b.disabled=false; toast(t('noNet')); throw er; }); };
    if(p.k==='pic'){ if(!PICS.pf){ toast(t('pfNeedPic')); return; } up(PICS.pf.split(',')[1],'image/jpeg','jpg').then(id=>done({pic:id})).catch(()=>{}); return; }
    if(p.k==='sig'){ const s=sigData(); if(!s){ toast(t('signHere')); return; } up(s.split(',')[1],'image/png','png').then(id=>done({sig:id})).catch(()=>{}); return; }
    if(p.k==='num'){ const n=fdNum(FD.pfv); if(!isFinite(n)){ toast(t('fdReadBad')); return; } const out=(p.lo!==''&&p.lo!=null&&n<+p.lo)||(p.hi!==''&&p.hi!=null&&n>+p.hi), nt=String(FD.pfnote||'').trim(); if(out&&nt.length<3){ toast(t('pfOut')); return; } done(Object.assign({v:n,out:out},out?{note:nt.slice(0,160)}:{})); return; }
    if(p.k==='tmr'){ const s=+p.s||60; if(!(FD.tmr&&Date.now()-FD.tmr>=s*1000)) return; done({sec:Math.round((Date.now()-FD.tmr)/1000)}); return; }
  }
});

/* ---------- 3. مسببات الحساسية في المنيو ---------- */
const menuAlg=m=>(m.alg||[]).length||(m.may||[]).length?`<small class="malg">${(m.alg||[]).length?`<span>${t('fdHas')} ${esc(algTxt(m.alg))}</span>`:''}${(m.may||[]).length?`<span class="may">${t('fdMay')} ${esc(algTxt(m.may))}</span>`:''}</small>`:'';

/* ---------- التنسيق ---------- */
(()=>{ const st=document.createElement('style'); st.textContent=`
.fdp .card,.fdp .fold,.fdp .tile{animation:fdIn .45s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*60ms)}
@keyframes fdIn{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.fdp .card,.fdp .fold,.fdp .tile{animation:none}}
.fdtabs{margin-bottom:12px}.fdtabs button{display:inline-flex;align-items:center;gap:4px}
.fdsrc{margin:0 4px 10px;line-height:1.6}
.fdrow{display:flex;align-items:center;gap:14px;margin:10px 0}
.fdu .hd2,.fdone .hd2{display:flex;align-items:center;gap:8px}.fdu .hd2 b,.fdone .hd2 h3{flex:1;min-width:0;margin:0}.fdu .hd2>.ic,.fdone .hd2>.ic{width:20px;height:20px;color:var(--accent);flex:none}
.fdg{position:relative;flex:none;width:18px;height:86px;border-radius:9px;background:var(--line);overflow:hidden;box-shadow:inset 0 0 0 1.5px var(--line)}
.fdg .ok{position:absolute;inset-inline:0;bottom:var(--a);height:calc(var(--b) - var(--a));background:color-mix(in srgb,var(--accent) 35%,transparent)}
.fdg .lv{position:absolute;inset-inline:3px;bottom:3px;height:calc(var(--p) - 6px);min-height:6px;border-radius:6px;background:var(--accent);animation:fdFill 1s cubic-bezier(.2,.8,.2,1) both;transform-origin:bottom}
.fdg.bad .lv{background:var(--ink)}
@keyframes fdFill{from{transform:scaleY(0)}to{transform:scaleY(1)}}
.fdlast{display:flex;flex-direction:column;gap:2px;min-width:0}.fdlast b{font-size:26px;font-variant-numeric:tabular-nums;line-height:1.1}
.fdin{align-items:stretch}.fdin .btn{flex:0 1 130px}
.fdfix{margin-top:8px;animation:fdIn .3s both}.warn{font-size:13px;font-weight:600;margin:0 0 6px}
.fdprev{display:flex;justify-content:center;padding:6px 0}
.lab1{width:58mm;max-width:100%;box-sizing:border-box;border:1.5px dashed var(--line);border-radius:6px;padding:2.2mm 2.6mm;background:#fff;color:#000;font-size:9.5pt;line-height:1.35;display:flex;flex-direction:column;gap:1mm}
.lab1 .ln{font-size:13pt;font-weight:800;line-height:1.2}.lab1 .lr{display:flex;justify-content:space-between;gap:6px}.lab1 .lr span{font-size:8pt}.lab1 .use{border-top:1px solid #000;padding-top:1mm}.lab1 .use b{font-size:11pt}
.lab1 .la{font-size:8pt;font-weight:700}.lab1 .la.may{font-weight:500}.lab1 small{font-size:7pt;color:#333}
.lab1.qr{align-items:center;text-align:center}.lab1.qr img{width:40mm;height:40mm}
#fdPrint{display:none}
@media print{body.fdprinting>*:not(#fdPrint){display:none!important}body.fdprinting #fdPrint{display:block}body.fdprinting{background:#fff!important}#fdPrint .lab1{border:0;break-after:page;page-break-after:always;width:auto}}
.fdform{padding:6px 0}.fdok{border:2px solid var(--accent)}
.fda .tag{margin-inline-start:4px}.fdqr{display:flex;flex-direction:column;align-items:center;gap:6px}.fdqr img{width:170px;height:170px;border-radius:12px;background:#fff;padding:6px;animation:fdIn .5s both}
.fdit .jbb.p[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.fdit .jbb.f[aria-pressed="true"]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.fdtpl{grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:12px}.fdtpl .tile small{font-size:11px}
.fdact{border:2px solid var(--ink)}
.pfc{align-items:center}.pfb{flex:none;width:34px;height:34px;border-radius:10px;border:2px dashed var(--accent);background:var(--bg);color:var(--accent);display:grid;place-items:center;padding:0}
.pfb .ic{width:18px;height:18px}.pfc.done .pfb{border-style:solid;background:var(--accent);color:var(--accent-ink)}.pfc>span:not(.tag){flex:1;min-width:0}.pfc>.tag{flex:none;max-width:40%}
.pfbox{border:1px solid var(--line);border-radius:12px;padding:10px;margin:0 0 10px;display:flex;flex-direction:column;gap:8px;animation:fdIn .3s both}
.pftmr{display:flex;align-items:center;gap:12px}.pftmr b{font-size:30px;font-variant-numeric:tabular-nums;min-width:70px}
.pfr select{flex:2 1 140px}.pfr input{flex:1 1 70px}
.malg{display:flex;flex-direction:column;gap:1px;font-size:11.5px;color:var(--muted);grid-column:1/-1;flex:1 0 100%;min-width:0;white-space:normal;overflow-wrap:anywhere}.mrow:has(.malg),.mv:has(.malg){flex-wrap:wrap}.malg .may{opacity:.85}
`; document.head.appendChild(st); })();
