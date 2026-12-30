(function(){
const sid = localStorage.getItem('it_logged_id'); if(!sid) return;
const admin = sid==='24-11086250' && localStorage.getItem('it_admin_mode')==='true';
const $ = x => document.getElementById(x);
const el = (tag,text,cls) => { const e=document.createElement(tag); if(text) e.textContent=text; if(cls) e.className=cls; return e; };
const link = (text,url) => { const a=el('a',text,'btn-custom'); if(/^(https:\/\/|course-details)/.test(url||'')){ a.href=url; a.target='_blank'; a.rel='noopener'; } return a; };
const box = (id,title) => '<div class="extra"><div class="section-title">'+title+'</div><div id="'+id+'">جاري التحميل...</div></div>';
const fill = (id,nodes,empty) => $(id).replaceChildren(...(nodes.length?nodes:[el('p',empty)]));
const docs = snap => { const a=[]; snap.forEach(d=>a.push(Object.assign({id:d.id},d.data()))); return a; };

document.querySelector('.dash-cols').insertAdjacentHTML('beforebegin',
 '<div id="att-warn" class="extra hidden-element" style="border-color:#dc2626;color:#dc2626;font-weight:800"></div>'+
 '<div class="stats-grid">'+box('p-schedule','جدول المحاضرات')+box('p-task','الواجبات والمواعيد')+box('p-last','آخر محاضرة')+box('p-file','مكتبة الملفات')+box('p-quiz','اختبارات قصيرة')+
 '<div class="extra"><div class="section-title">الدرجات</div><p>🔒 تُفتح بعد تأمين تسجيل الدخول.</p></div></div>'+
 (admin?'<div class="extra"><div class="section-title">إضافة محتوى (الإدارة)</div><select id="n-type" class="ann-input"><option value="schedule">محاضرة أسبوعية</option><option value="task">واجب</option><option value="file">ملف</option><option value="quiz">سؤال اختبار</option><option value="exam">امتحان</option><option value="event">موعد أكاديمي</option></select><input id="n-title" class="ann-input" placeholder="العنوان أو نص السؤال"><input id="n-date" type="datetime-local" class="ann-input"><input id="n-url" class="ann-input" placeholder="رابط الملف https"><input id="n-options" class="ann-input" placeholder="خيارات السؤال مفصولة بـ | والأول هو الصحيح"><button class="btn-custom" id="n-save">حفظ</button></div>':''));

const q = x => document.querySelector(x), card = id => $(id).closest('.extra');
const grades=[...document.querySelectorAll('.extra')].find(e=>e.textContent.includes('الدرجات'));
const groups=[
 ['home','fa-house','الرئيسية',[q('#next-card'),$('att-warn'),q('#att-num').closest('.stats-grid'),q('.chart-card'),q('.badges').closest('.extra')]],
 ['study','fa-book','المقررات',[q('.dash-cols>section'),card('p-last'),card('p-file'),card('p-quiz')]],
 ['plan','fa-calendar-days','جدولي',[card('p-schedule'),card('p-task'),card('task-list'),grades]],
 ['news','fa-bullhorn','الإعلانات',[q('.announcements-card'),$('n-save')&&card('n-save'),q('.support-card')]]];
const nav=el('nav','','tabs'), panels=el('main'), old=[q('.dash-cols'),card('p-schedule').parentElement];
function show(key){ document.querySelectorAll('.panel').forEach(p=>p.hidden=true); document.querySelectorAll('.tabs button').forEach(b=>b.classList.remove('on')); groups.forEach(g=>{ const on=g[0]===key; $('tab-'+g[0]).hidden=!on; $('btn-'+g[0]).classList.toggle('on',on); $('btn-'+g[0]).setAttribute('aria-current',on); }); scrollTo(0,0); }
groups.forEach(([key,icon,name,nodes])=>{
  const b=el('button'); b.id='btn-'+key; b.innerHTML='<i class="fa-solid '+icon+'"></i>'+name; b.onclick=()=>show(key); nav.append(b);
  const p=el('div','','panel'); p.id='tab-'+key; p.append(...nodes.filter(Boolean)); panels.append(p);
});
q('.welcome-card').after(nav,panels); old.forEach(o=>o.remove()); show('home');

async function loadItems(){
  try{
    const items = docs(await db.collection('portal').get()), now=Date.now(), week=604800000;
    const when = t => new Date(t).toLocaleString('ar',{weekday:'long',hour:'2-digit',minute:'2-digit'});
    const next = t => { let n=Date.parse(t); while(n<now) n+=week; return n; };
    const of = type => items.filter(i=>i.type===type);
    fill('p-schedule',of('schedule').sort((a,b)=>next(a.date)-next(b.date)).slice(0,5).map(i=>el('p',i.title+'، '+when(next(i.date)))),'لا توجد محاضرات مجدولة.');
    fill('p-task',of('task').filter(i=>Date.parse(i.date)>now).sort((a,b)=>a.date.localeCompare(b.date)).map(i=>{ const h=Math.ceil((Date.parse(i.date)-now)/36e5); return el('p',i.title+': باقي '+(h>48?Math.ceil(h/24)+' يوم':h+' ساعة')); }),'لا توجد واجبات حالياً.');
    fill('p-file',of('file').map(i=>link(i.title,i.url)),'لا توجد ملفات بعد.');
    fill('p-quiz',of('quiz').map(i=>{ const d=el('div'); d.append(el('p',i.title)); const res=el('b'); [...i.options].sort(()=>Math.random()-.5).forEach(o=>{ const b=el('button',o,'btn-custom'); b.onclick=()=>res.textContent=o===i.options[0]?'✅ صحيح':'❌ حاول مرة أخرى'; d.append(b); }); d.append(res); return d; }),'لا توجد اختبارات بعد.');
  }catch(e){ ['p-schedule','p-task','p-file','p-quiz'].forEach(i=>$(i).textContent='تعذر التحميل'); }
}
async function loadActivity(){
  try{
    const a=(await db.collection('activity').doc(sid).get()).data()||{};
    fill('p-last',a.last?[el('p',a.last.title),link('متابعة','course-details.html?course='+encodeURIComponent(a.last.course))]:[],'لم تفتح أي محاضرة بعد.');
    if(a.total && a.attended/a.total<.75){ $('att-warn').textContent='⚠️ حضورك أقل من 75%، راجع إدارة الكلية.'; $('att-warn').classList.remove('hidden-element'); }
  }catch(e){ $('p-last').textContent='تعذر التحميل'; }
}
async function loadUnread(){
  try{
    const seen=Number(localStorage.getItem('it_seen_ann')||0);
    const n=docs(await db.collection('announcements').orderBy('createdAt','desc').limit(20).get()).filter(a=>a.createdAt&&a.createdAt.toMillis()>seen).length;
    if(!n) return;
    const b=el('button','🔔 '+n+' إعلان جديد','btn-custom');
    b.onclick=()=>{ localStorage.setItem('it_seen_ann',Date.now()); show('news'); b.remove(); };
    document.querySelector('.header-actions').prepend(b);
  }catch(e){}
}
if(admin) $('n-save').onclick=async()=>{
  const v=k=>$('n-'+k).value.trim(), item={type:v('type'),title:v('title'),date:v('date'),url:v('url'),options:v('options').split('|').map(x=>x.trim()).filter(Boolean)};
  if(!item.title || (['schedule','task','exam','event'].includes(item.type)&&!item.date) || (item.type==='file'&&!item.url.startsWith('https://')) || (item.type==='quiz'&&item.options.length<2)) return showToast('أكمل الحقول المطلوبة','warning');
  try{ await db.collection('portal').add(item); showToast('تم الحفظ'); loadItems(); }catch(e){ showToast('فشل الحفظ','error'); }
};
loadItems(); loadActivity(); loadUnread();
if('serviceWorker' in navigator && location.protocol==='https:') navigator.serviceWorker.register('sw.js');
})();
