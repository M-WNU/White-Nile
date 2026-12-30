(function(){
const sid=localStorage.getItem('it_logged_id'); if(!sid || !document.getElementById('tab-tools')) return;
const $=x=>document.getElementById(x), q=x=>document.querySelector(x);
const make=(tag,cls,text)=>{ const e=document.createElement(tag); if(cls) e.className=cls; if(text) e.textContent=text; return e; };
const home=$('tab-home');

// 1) خط زمني لليوم
db.collection('portal').get().then(snap=>{
  const start=new Date().setHours(0,0,0,0), list=[];
  snap.forEach(d=>{ const i=d.data(); if(!['schedule','task','exam'].includes(i.type)) return; const t=new Date(i.date);
    if(i.type==='schedule'){ if(t.getDay()!==new Date().getDay() || t.getTime()>start+864e5) return; }
    else if(new Date(i.date).setHours(0,0,0,0)!==start) return;
    list.push({title:i.title,time:t.toTimeString().slice(0,5)}); });
  const card=make('div','extra'); card.append(make('div','section-title','يومك'));
  if(!list.length) card.append(make('p','','لا توجد محاضرات أو مواعيد اليوم.'));
  list.sort((a,b)=>a.time.localeCompare(b.time)).forEach(i=>{ const row=make('div','line-item'); row.append(make('b','',i.time),make('span','',i.title)); card.append(row); });
  home.append(card);
}).catch(console.error);

// 2) دائرة واحدة للأداء
const stats=$('att-num').closest('.stats-grid'), ring=make('button','extra perf');
ring.append(make('span','perf-ring'),make('span','','أداؤك العام، اضغط للتفاصيل'));
stats.before(ring); stats.hidden=true; ring.setAttribute('aria-expanded','false');
ring.onclick=()=>{ stats.hidden=!stats.hidden; ring.setAttribute('aria-expanded',!stats.hidden); };
const update=()=>{ const v=['att-num','vid-num'].map(i=>parseInt($(i).textContent)).filter(n=>!isNaN(n)); const p=v.length?Math.round(v.reduce((a,b)=>a+b)/v.length):0; const r=ring.firstChild; r.textContent=v.length?p+'%':'—'; r.style.setProperty('--p',p); };
['att-num','vid-num'].forEach(i=>new MutationObserver(update).observe($(i),{childList:true})); update();

// 3 و 6) ملف الطالب وحجم الخط
const size=v=>document.documentElement.style.fontSize=v;
size(localStorage.getItem('it_font')||'16px');
const sheet=make('dialog','sheet');
sheet.append(make('h3','','ملفي'),make('p','','الرقم الجامعي: '+sid),make('p','','التخصص: تقانة المعلومات'),make('p','','حجم الخط'));
[['صغير','14px'],['متوسط','16px'],['كبير','18px']].forEach(([n,v])=>{ const b=make('button','btn-custom',n); b.onclick=()=>{ size(v); localStorage.setItem('it_font',v); }; sheet.append(b); });
const dark=make('button','btn-custom','تبديل الوضع الداكن'); dark.onclick=()=>$('theme-btn').click();
const close=make('button','btn-custom','إغلاق'); close.onclick=()=>sheet.close();
sheet.append(dark,close); document.body.append(sheet);
const av=q('.avatar-box'); av.tabIndex=0; av.setAttribute('role','button'); av.setAttribute('aria-label','ملفي');
av.onclick=()=>sheet.showModal(); av.onkeydown=e=>{ if(e.key==='Enter') sheet.showModal(); };

// 5) السحب بين التبويبات
const keys=['home','study','plan','news','tools']; let x=null,y=0;
addEventListener('touchstart',e=>{ x=e.target.closest('dialog,input,textarea,select,.tabs')?null:e.touches[0].clientX; y=e.touches[0].clientY; },{passive:true});
addEventListener('touchend',e=>{ if(x===null) return; const dx=e.changedTouches[0].clientX-x, dy=e.changedTouches[0].clientY-y; if(Math.abs(dx)<70 || Math.abs(dx)<Math.abs(dy)*2) return;
  const cur=keys.indexOf(q('.tabs button.on')?.id.slice(4)), next=cur+(dx>0?1:-1); if(keys[next]) $('btn-'+keys[next]).click(); },{passive:true});

// 8) احتفال بالشارة الجديدة
const key='it_badges_'+sid;
document.querySelectorAll('.badges span').forEach(b=>new MutationObserver(()=>{
  const got=(localStorage.getItem(key)||'').split(',');
  if(!b.classList.contains('on') || got.includes(b.id)) return;
  localStorage.setItem(key,[...got,b.id].join(',')); showToast('مبروك! شارة جديدة: '+b.textContent);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for(let i=0;i<30;i++){ const c=make('i','confetti'); c.style.cssText='left:'+Math.random()*100+'vw;background:hsl('+i*47+' 85% 55%);animation-delay:'+Math.random()*.4+'s'; document.body.append(c); setTimeout(()=>c.remove(),2500); }
}).observe(b,{attributes:true}));
})();
