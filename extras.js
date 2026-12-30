(function(){
const sid = localStorage.getItem('it_logged_id'); if(!sid || !document.querySelector('.tabs')) return;
const $ = x => document.getElementById(x), q = x => document.querySelector(x);
const load = (k,d) => { try{ return JSON.parse(localStorage.getItem('it_'+k+'_'+sid)) ?? d; }catch(e){ return d; } };
const keep = (k,v) => localStorage.setItem('it_'+k+'_'+sid, JSON.stringify(v));
const box = (title,body) => '<div class="extra"><div class="section-title">'+title+'</div>'+body+'</div>';

const panel = document.createElement('div'); panel.id='tab-tools'; panel.className='panel'; panel.hidden=true;
panel.innerHTML =
 box('اختصارات سريعة','<button class="btn-custom" id="x-lib">المكتبة</button> <a class="btn-custom" href="https://t.me/it_white_nile" target="_blank" rel="noopener">تيليجرام</a> <a class="btn-custom" href="https://wa.me/249900623733" target="_blank" rel="noopener">واتساب</a>')+
 box('مؤقت المذاكرة','<div class="stat-num" id="x-clock">25:00</div><p id="x-mode">تركيز</p><button class="btn-custom" id="x-start">ابدأ</button> <button class="btn-custom" id="x-reset">إعادة</button>')+
 box('الهدف الأسبوعي','<p id="x-goaltext">جاري التحميل...</p><div class="meter-line"><i id="x-goalbar"></i></div><input id="x-goal" type="number" min="1" max="20" class="ann-input">')+
 box('عدّاد الامتحانات','<div id="x-exams">جاري التحميل...</div>')+
 box('التقويم الأكاديمي','<div id="x-events">جاري التحميل...</div>')+
 box('حاسبة المعدل','<input id="x-score" type="number" min="0" max="100" class="ann-input" placeholder="الدرجة من 100"><input id="x-hours" type="number" min="1" class="ann-input" placeholder="ساعات المقرر"><button class="btn-custom" id="x-add">إضافة</button> <button class="btn-custom" id="x-clear">مسح</button><p id="x-gpa"></p>')+
 box('ملاحظاتي','<select id="x-course" class="ann-input"></select><textarea id="x-note" rows="4" class="ann-textarea" placeholder="اكتب ملاحظتك، تُحفظ تلقائياً"></textarea>')+
 box('لون اللوحة','<div id="x-colors"></div>');
q('.panel').parentElement.append(panel);

const tab=document.createElement('button'); tab.id='btn-tools'; tab.innerHTML='<i class="fa-solid fa-toolbox"></i>أدواتي'; q('.tabs').append(tab);
function select(key){ document.querySelectorAll('.panel').forEach(p=>p.hidden=p.id!=='tab-'+key); document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.id==='btn-'+key)); scrollTo(0,0); }
q('.tabs').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) select(b.id.slice(4)); });
$('x-lib').onclick=()=>select('study');

let timer=null, left=1500, rest=false, end=0;
const draw=()=>{ $('x-clock').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0'); $('x-mode').textContent=rest?'راحة':'تركيز'; $('x-start').textContent=timer?'إيقاف مؤقت':'ابدأ'; };
const stop=()=>{ clearInterval(timer); timer=null; };
$('x-start').onclick=()=>{ if(timer) stop(); else { end=Date.now()+left*1000; timer=setInterval(()=>{ left=Math.max(0,Math.round((end-Date.now())/1000)); if(!left){ stop(); rest=!rest; left=rest?300:1500; showToast(rest?'خذ راحة 5 دقائق':'انتهت الراحة'); } draw(); },500); } draw(); };
$('x-reset').onclick=()=>{ stop(); rest=false; left=1500; draw(); };

let grades=load('gpa',[]);
const gpa=()=>{ const h=grades.reduce((s,g)=>s+g[1],0); $('x-gpa').textContent=h?'المعدل المئوي الموزون: '+(grades.reduce((s,g)=>s+g[0]*g[1],0)/h).toFixed(1)+'% ('+grades.length+' مقررات)':'أضف درجة كل مقرر.'; keep('gpa',grades); };
$('x-add').onclick=()=>{ const a=$('x-score').value, h=Number($('x-hours').value); if(a===''||a<0||a>100||!(h>0)) return showToast('راجع الدرجة والساعات','warning'); grades.push([Number(a),h]); $('x-score').value=$('x-hours').value=''; gpa(); };
$('x-clear').onclick=()=>{ grades=[]; gpa(); }; gpa();

const notes=load('notes',{}), sel=$('x-course');
function courses(){ const names=['عام',...[...document.querySelectorAll('.course-name-title')].map(e=>e.textContent)]; if(sel.options.length!==names.length){ const v=sel.value; sel.replaceChildren(...names.map(n=>new Option(n,n))); if(v) sel.value=v; } $('x-note').value=notes[sel.value]||''; }
sel.onchange=()=>$('x-note').value=notes[sel.value]||'';
$('x-note').oninput=e=>{ notes[sel.value]=e.target.value; keep('notes',notes); };
tab.addEventListener('click',courses); courses();

const paint=c=>document.documentElement.style.setProperty('--primary',c);
['#f97316','#2563eb','#059669','#7c3aed','#db2777'].forEach(c=>{ const b=document.createElement('button'); b.className='swatch'; b.style.background=c; b.setAttribute('aria-label','لون '+c); b.onclick=()=>{ paint(c); keep('color',c); }; $('x-colors').append(b); });
paint(load('color','#f97316'));

const day=new Date(); day.setDate(day.getDate()-(day.getDay()+1)%7); const week=day.toLocaleDateString('en-CA');
let done=0;
const goal=()=>{ const g=Number($('x-goal').value)||3; $('x-goaltext').textContent='فتحت '+done+' من '+g+' محاضرات هذا الأسبوع'; $('x-goalbar').style.width=Math.min(100,done/g*100)+'%'; };
$('x-goal').value=load('goal',3); $('x-goal').oninput=()=>{ keep('goal',$('x-goal').value); goal(); };
db.collection('activity').doc(sid).get().then(d=>{ done=(((d.data()||{}).week||{})[week]||[]).length; goal(); }).catch(()=>$('x-goaltext').textContent='تعذر التحميل');

db.collection('portal').get().then(snap=>{
  const items=[]; snap.forEach(d=>items.push(d.data()));
  const today=new Date().setHours(0,0,0,0);
  [['exam','x-exams','لا توجد امتحانات معلنة.'],['event','x-events','لا توجد مواعيد بعد.']].forEach(([type,id,empty])=>{
    const rows=items.filter(i=>i.type===type && Date.parse(i.date)>=today).sort((a,b)=>a.date.localeCompare(b.date)).map(i=>{ const p=document.createElement('p'); const n=Math.round((new Date(i.date).setHours(0,0,0,0)-today)/864e5); p.textContent=i.title+': '+(type==='exam'?(n?'باقي '+n+' يوم':'اليوم'):new Date(i.date).toLocaleDateString('ar-SD')); return p; });
    if(rows.length) $(id).replaceChildren(...rows); else $(id).textContent=empty;
  });
}).catch(()=>{ $('x-exams').textContent=$('x-events').textContent='تعذر التحميل'; });
})();
