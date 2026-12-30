(function(){
const sid=localStorage.getItem('it_logged_id'); if(!sid || !document.getElementById('tab-tools')) return;
const $=x=>document.getElementById(x);
const make=(tag,cls,text)=>{ const e=document.createElement(tag); if(cls) e.className=cls; if(text) e.textContent=text; return e; };

// 1) الأدوات: شبكة أيقونات ونافذة سفلية
const icons=['fa-link','fa-stopwatch','fa-bullseye','fa-hourglass-half','fa-calendar','fa-calculator','fa-note-sticky','fa-palette'];
const grid=make('div','tool-grid');
[...$('tab-tools').children].forEach((card,i)=>{
  const sheet=make('dialog','sheet'), close=make('button','btn-custom','إغلاق'), open=make('button','tool');
  close.onclick=()=>sheet.close(); sheet.onclick=e=>{ if(e.target===sheet) sheet.close(); };
  open.append(make('i','fa-solid '+icons[i]), make('span','',card.querySelector('.section-title').textContent));
  open.onclick=()=>{ sheet.append($('pretty-toast')); sheet.showModal(); };
  sheet.onclose=()=>document.body.append($('pretty-toast'));
  if(card.querySelector('#x-lib')) card.querySelector('#x-lib').addEventListener('click',()=>sheet.close());
  sheet.append(card,close); document.body.append(sheet); grid.append(open);
});
$('tab-tools').append(grid);

// 2) البطاقة الذكية: أقرب موعد
db.collection('portal').get().then(snap=>{
  const now=Date.now(), list=[];
  snap.forEach(d=>{ const i=d.data(); if(!['schedule','task','exam'].includes(i.type)) return; let t=Date.parse(i.date); if(i.type==='schedule') while(t<now) t+=6048e5; if(t>now) list.push({...i,t}); });
  const n=list.sort((a,b)=>a.t-b.t)[0]; if(!n) return;
  const card=make('div','next-card smart');
  card.append(make('span','',{schedule:'المحاضرة القادمة: ',task:'أقرب واجب: ',exam:'أقرب امتحان: '}[n.type]+n.title), make('span','',new Date(n.t).toLocaleString('ar-SD',{weekday:'long',hour:'2-digit',minute:'2-digit'})));
  $('tab-home').prepend(card); document.body.classList.add('has-smart');
}).catch(console.error);

// 3) شعار الجامعة: يظهر إذا أضفت logo.jpg
const logo=new Image(); logo.alt='شعار الجامعة'; logo.onload=()=>document.querySelector('.avatar-box').replaceChildren(logo); logo.src='logo.jpg';

// 4) أيقونة ولون لكل مقرر
const looks=[['fa-database','#2563eb'],['fa-square-root-variable','#7c3aed'],['fa-screwdriver-wrench','#059669'],['fa-network-wired','#0891b2'],['fa-code','#db2777'],['fa-landmark','#b45309']];
const keys=['بيانات','رياض','صيانة','شبكات','برمج','سودان'];
function decorate(){ document.querySelectorAll('.course-card-item:not([data-look])').forEach((c,n)=>{
  const title=c.querySelector('.course-name-title'); let k=keys.findIndex(w=>title.textContent.includes(w)); if(k<0) k=n%6;
  c.dataset.look=k; c.style.borderTop='4px solid '+looks[k][1];
  const i=make('i','fa-solid '+looks[k][0]+' course-icon'); i.style.color=looks[k][1]; title.before(i);
}); }
new MutationObserver(decorate).observe($('courses-container'),{childList:true}); decorate();

// 5 و 6) هياكل تحميل وشاشات فارغة مفيدة
['p-schedule','p-task','p-last','p-file','p-quiz','x-exams','x-events','courses-container','announcements-list'].forEach(id=>{
  const el=$(id); if(!el) return;
  const check=()=>{
    const t=el.textContent.trim();
    if((t.startsWith('لا توجد')||t.startsWith('لم تفتح')) && !el.querySelector('button')){
      const last=id==='p-last', b=make('button','btn-custom',last?'تصفح المقررات':'شاهد الإعلانات');
      b.onclick=()=>{ b.closest('dialog')?.close(); $(last?'btn-study':'btn-news').click(); }; el.append(b);
    }
  };
  if(el.textContent.includes('جاري')) el.replaceChildren(make('span','skel'));
  new MutationObserver(check).observe(el,{childList:true}); check();
});
})();
