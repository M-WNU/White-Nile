// الشبكة أولاً، وعند انقطاعها آخر نسخة محفوظة
const HOSTS=[location.hostname,'www.gstatic.com','cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET' || !HOSTS.includes(new URL(e.request.url).hostname)) return;
  e.respondWith(caches.open('it-v1').then(c=>fetch(e.request).then(r=>{c.put(e.request,r.clone());return r}).catch(()=>c.match(e.request))));
});
