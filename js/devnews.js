(function(){
if(window.__bcNews)return;window.__bcNews=true;
var URL='https://qdviglvmnqhdamymfwhs.supabase.co/rest/v1/dev_news_and_offers?select=slot,title,body&order=slot.asc';
var KEY='sb_publishable_uS1vL0jWipIXHYhL68fm1A_gBAenhXv';
var POS={1:'tl',2:'tr',3:'bl',4:'br'};
function seen(){try{return JSON.parse(localStorage.getItem('bc_news_x')||'{}')}catch(e){return {}}}
function mark(s,b){try{var m=seen();m[s]=b;localStorage.setItem('bc_news_x',JSON.stringify(m))}catch(e){}}
var css=document.createElement('style');
css.textContent='.bcn{position:fixed;z-index:20;max-width:min(280px,78vw);font:700 12px/1.35 Nunito,system-ui,sans-serif;color:#faf6ee;pointer-events:none}'
+'.bcn.tl{left:8px}.bcn.tr{right:8px}.bcn.bl{left:8px;bottom:46px}.bcn.br{right:8px;bottom:12px}'
+'.bcn.tr,.bcn.br{text-align:right}'
+'.bcn-box{pointer-events:auto;background:rgba(10,42,94,.88);border:2px solid #d4af37;border-radius:12px;box-shadow:0 2px 6px rgba(0,0,0,.3);overflow:hidden}'
+'.bcn-h{display:flex;align-items:center;gap:6px;padding:5px 6px 5px 9px}'
+'.bcn-t{flex:1;min-width:0;background:none;border:0;padding:0;margin:0;color:inherit;font:inherit;text-align:inherit;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px}'
+'.bcn-box.open .bcn-t{white-space:normal;max-width:none}'
+'.bcn-x{flex:none;background:none;border:0;color:#f4e4b3;font:900 14px/1 inherit;padding:2px 4px;cursor:pointer}'
+'.bcn-b{display:none;padding:0 10px 9px;white-space:pre-wrap;overflow-wrap:anywhere;max-height:40vh;overflow:auto;text-align:left}'
+'.bcn-box.open .bcn-b{display:block}'
+'body[style*="overflow: hidden"] .bcn{display:none}@media print{.bcn{display:none}}';
document.head.appendChild(css);
function topOffset(){var h=document.querySelector('header.top,header');return (h?Math.max(0,h.getBoundingClientRect().bottom):0)+8}
function build(rows){
  var x=seen(),boxes=[];
  rows.forEach(function(r){
    var body=String(r.body||'').trim();if(!body||x[r.slot]===body)return;
    var title=String(r.title||'').trim()||(body.length>28?body.slice(0,28)+'...':body);
    var wrap=document.createElement('div');wrap.className='bcn '+(POS[r.slot]||'br');wrap.setAttribute('role','complementary');
    var box=document.createElement('div');box.className='bcn-box';
    var h=document.createElement('div');h.className='bcn-h';
    var t=document.createElement('button');t.type='button';t.className='bcn-t';t.textContent='📢 '+title;t.setAttribute('aria-expanded','false');
    var c=document.createElement('button');c.type='button';c.className='bcn-x';c.textContent='×';c.setAttribute('aria-label','Dismiss');
    var b=document.createElement('div');b.className='bcn-b';b.textContent=body;
    t.onclick=function(){var o=box.classList.toggle('open');t.setAttribute('aria-expanded',o?'true':'false')};
    c.onclick=function(){mark(r.slot,body);wrap.remove()};
    h.appendChild(t);h.appendChild(c);box.appendChild(h);box.appendChild(b);wrap.appendChild(box);
    document.body.appendChild(wrap);boxes.push(wrap);
  });
  function place(){var top=topOffset()+'px';boxes.forEach(function(w){if(w.classList.contains('tl')||w.classList.contains('tr'))w.style.top=top})}
  place();addEventListener('resize',place);addEventListener('scroll',place,{passive:true});
}
fetch(URL,{headers:{apikey:KEY}}).then(function(r){return r.ok?r.json():[]}).then(function(rows){if(Array.isArray(rows)&&rows.length)build(rows)}).catch(function(){});
})();
