"use strict";
const pref = matchMedia("(prefers-reduced-motion: reduce)"),
  small = matchMedia("(max-width:819px)"),
  pin = $(".pinned"), frame = $(".film-frame"), screenLayer = $(".screen"),
  veil = $(".veil"), words = $(".headline"), deck = $(".deck"),
  foot = $(".hero-base"), pause = $(".pause"), modal = $("#detail"),
  book = $("#examples"), channel = $("#campaign"),
  clamp = n=>Math.max(0,Math.min(1,n)),
  ease = n=>n*n*(3-2*n);
let paused=pref.matches, previous=-1, travel=0, scheduled=false, lastW=innerWidth, lastH=0;
function render(force=false) {
  scheduled=false;
  const h=pin.clientHeight,w=pin.clientWidth,y=Math.max(0,scrollY);
  if (!force && y===previous && lastW===innerWidth && lastH===h) return;
  const t=clamp(y/h), dy=y-previous;
  const wasNear=previous<h+60;
  lastW=innerWidth;lastH=h;previous=y;
  const paper=(y>=h*.88 && $("#analytics").getBoundingClientRect().top>47) ||
    ($("#faq").getBoundingClientRect().top<=47 && $("footer").getBoundingClientRect().top>47);
  if(travel*dy<0) travel=0;
  travel+=dy;
  head.classList.toggle("paper",paper);
  head.classList.toggle("past",y>95);
  document.body.classList.toggle("below-hero",y>h*.4);
  if(!openMenu && mobile.hidden){
    if (y<95 || travel< -16) head.classList.remove("away");
    if (y>=95 && travel>24 || !paused && t>.19 && t<.96) head.classList.add("away");
  }
  if(!force && y>h+60 && !wasNear) return;
  if(paused){
    pin.classList.remove("landed");
    pin.style.visibility="";
    frame.style.cssText=deck.style.cssText=words.style.cssText=screenLayer.style.cssText=veil.style.cssText="";
    pin.style.removeProperty("--base");
    frame.inert=false;
    return;
  }
  const p=ease(clamp((t-.035)/.775));
  if (pin.classList.contains('landed') !== (t>=.995)) {
    pin.classList.toggle('landed',t>=.995);
    pin.dispatchEvent(new Event("filmvisibility"));
  }
  pin.style.visibility=t>=.995?'hidden':'';
  pin.style.setProperty('--base',1-clamp((t-.02)/.22));
  frame.inert=t>.34;
  deck.style.setProperty("--arrival",ease(clamp((t-.55)/.24)));
  deck.style.transform='translateY('+(-.96*(h-Math.min(y,h)))+'px)';
  deck.style.opacity=clamp((t-.065)/.32);
  if(t>=.995) return;
  const dest=$(".chosen .cover").getBoundingClientRect();
  const l=dest.left*p, r=(w-dest.right)*p, a=dest.top*p, b=(h-dest.bottom)*p;
  const scale=Math.max(1-(l+r)/w,1-(a+b)/h);
  frame.style.clipPath='inset('+a+'px '+r+'px '+b+'px '+l+'px round '+(29*p)+'px '+(29*p)+'px '+Math.round(32*p*(1-p)*4)+'px '+Math.round(32*p*(1-p)*4)+'px)';
  frame.style.opacity=1-ease(clamp((t-.73)/.17));
  screenLayer.style.transform='translate3d('+((l-r)/2)+'px,'+((a-b)/2)+'px,0) scale('+scale+')';
  words.style.setProperty('--scale',1-.36*p);
  words.style.opacity=1-clamp((t-.18)/.26);
  veil.style.opacity=1-p;
}
book.addEventListener('focusin',()=>{
 if(!paused && scrollY<pin.clientHeight*.78) window.scrollTo({top:pin.clientHeight,behavior:'instant'});
});
function updateFrame(){
 if(!scheduled){scheduled=true;requestAnimationFrame(()=>render(true))}
}
addEventListener("scroll",()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>render())}},{passive:true});
addEventListener("resize",()=>{if(innerWidth!==lastW) closeNav();updateFrame()});
document.fonts.ready.then(updateFrame);
addEventListener("pageshow",updateFrame);
const stickerObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
    entry.target.dataset.visible=entry.isIntersecting?"yes":"no";
    sticker(entry.target);
  }
});
function sticker(el){
  const run=el.dataset.visible==="yes" && !paused && !document.hidden && !modal.open;
  const path="/customers-site/assets/"+el.dataset.loop+(run?"-loop":"")+".webp";
  if(el.getAttribute("src")!==path) el.src=path;
}
function updateStickers(){ $$("[data-loop]").forEach(sticker); }
$$("[data-loop]").forEach(el=>stickerObserver.observe(el));
document.addEventListener("visibilitychange",updateStickers);
function motion(){
  document.documentElement.classList.toggle("paused",paused);
  const label=paused?"Play motion":"Pause motion";
  pause.innerHTML=svg(paused?'play':'pause');
  pause.setAttribute("aria-label",label);
  pause.title=label;
  $("#motion").textContent=label;
  updateStickers();
  render(true);
}
pause.onclick=$("#motion").onclick=()=>{paused=!paused;motion()};
pref.addEventListener('change',()=>{paused=pref.matches;motion()});
motion();
function mark(group,active){
  $$("button",group).forEach(btn=>btn.setAttribute("aria-pressed",btn===active));
}
$$("[data-person]").forEach(btn=>btn.onclick=()=>{
 mark($(".choose"),btn);
 $$(".profile").forEach(el=>el.classList.toggle("chosen",el.id===btn.dataset.person));
 render(true);
});
small.addEventListener("change",()=>{
 if(!small.matches) $(".choose [data-person="+PAGE.middle+"]")?.click();
});
/* Illustrative Cards. Each action stays on this page until someone chooses sign-up. */
const demos=PAGE.demos;
let opener;
function showDemo(btn){
 opener=btn;
 const item=demos[btn.dataset.demo];
 $("#modal-inner").innerHTML=(item.art||"")+'<div class="body"><div class="caption">'+item.name+' · Card example</div><h2 id="modal-title">'+item.title+'</h2><p>'+item.copy+'</p>'+(item.controls||'')+'<a class="btn" href="'+signup+'">Create your own Card</a></div>';
 modal.showModal();
 modal.scrollTop=0;
 updateStickers();
 $$("[data-slot]",modal).forEach(button=>button.onclick=()=>{
   mark(button.parentNode,button);
   $(".result",modal).textContent=(item.slotText||"{slot}").replace("{slot}",button.dataset.slot);
 });
 $$("[data-filter]",modal).forEach(button=>button.onclick=()=>{
   mark(button.parentNode,button);
   $(".art",modal).className="art "+button.dataset.filter;
 });
 const form=$("form",modal);
 if(form) form.onsubmit=e=>{
   e.preventDefault();
   $(".result",modal).textContent=item.formText||"Preview only. Nothing was sent.";
 };
}
$$("[data-demo]").forEach(button=>button.onclick=()=>showDemo(button));
$(".dismiss").onclick=()=>modal.close();
modal.addEventListener("click",e=>{if(e.target===modal)modal.close()});
modal.addEventListener("close",()=>{
 $("#modal-inner").replaceChildren();
 updateStickers();
 opener?.focus({preventScroll:true});
});
/* One offer, three ways to reach it. */
$$(".choices [data-channel]").forEach(btn=>btn.onclick=()=>{
 const id=btn.dataset.channel, data=PAGE.sources[id];
 mark(btn.parentNode,btn);
 $(".visual").dataset.channel=id;
 $$("[data-art]").forEach(art=>art.hidden=art.dataset.art!==id);
 $("#use-title").textContent=data[0];$("#use-copy").textContent=data[1];
 $("#use-link").textContent=data[2];$("#use-link").href=data[3];
});
function showReport(period){
 const item=PAGE.report[period], data=item.rows;
 const top=Math.max(...data.map(r=>r[1]));
 $("#numbers").innerHTML=data.map(([label,views,clicks])=>{
  return '<div class="stat-label">'+label+'<span>'+views.toLocaleString("en-GB")+' visits · '+clicks.toLocaleString("en-GB")+' clicks</span></div><div class="bar" aria-hidden="true"><b style="width:'+100*views/top+'%"><i style="width:'+100*clicks/views+'%"></i></b></div>';
 }).join('');
 $("#insight").textContent=item.insight;
}
$$("[data-period]").forEach(btn=>btn.onclick=()=>{mark(btn.parentNode,btn);showReport(btn.dataset.period)});
showReport("week");
$(".chartnote").innerHTML="<span>Card visits</span><span>"+PAGE.clicks+"</span>";
const matrix=QRCode.create(PAGE.qr,{errorCorrectionLevel:"M"}).modules;
let marks="";
for(let i=0;i<matrix.data.length;i++)if(matrix.data[i])marks+="M"+(i%matrix.size)+" "+Math.floor(i/matrix.size)+"h1v1h-1z";
$("#code").innerHTML='<svg aria-hidden="true" viewBox="0 0 '+matrix.size+' '+matrix.size+'" shape-rendering="crispEdges"><path d="'+marks+'"/></svg>';
