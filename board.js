/* Board: tap or drag pieces, animated moves, arrows, highlights and move badges. */
function badgeSvg(cls,size=26){const c=CLS[cls];if(!c)return"";const T=(t,s=15)=>`<text x="12" y="17.4" text-anchor="middle" font-size="${s}" font-weight="800" fill="#fff" font-family="Figtree,system-ui,sans-serif">${t}</text>`;
 const p={"*":`<path fill="#fff" d="M12 4.6l2.2 4.7 5.1.6-3.8 3.5 1 5.1L12 16l-4.5 2.5 1-5.1L4.7 9.9l5.1-.6z"/>`,"+":`<path fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5.2 12.6l3 3 5.4-6.4M11.8 15.4l.6.4 6-7"/>`,"v":`<path fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="M6.6 12.6l3.6 3.6 7.2-8"/>`,
 "b":`<path fill="#fff" d="M5 7c2.6-.9 5-.6 6.4.7v10C10 16.600 7.600 16.300 5 17zM19 7c-2.600-.9-5-.6-6.400.7v10c1.400-1.100 3.800-1.400 6.400-.7z"/>`,">":`<path fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="M6 12h11M12.800 7.600L17.200 12l-4.400 4.400"/>`,"x":`<path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" d="M8 8l8 8M16 8l-8 8"/>`}[c.g]||T(c.g,c.g.length>1?13:16);
 return`<svg width="${size}" height="${size}" viewBox="0 0 24 24" role="img" aria-label="${c.n}"><circle cx="12" cy="12" r="11.500" fill="${c.c}"/>${p}</svg>`}
class Board{
 constructor(el,h){this.el=el;this.h=h;this.flip=false;this.map={};this.sel=null;this.legal=[];
  el.innerHTML=`<div class="sq"></div><div class="hl"></div><div class="pcs"></div><svg class="ar" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="bd"></div><div class="promo" hidden></div>`;
  [this.sqs,this.hl,this.pcs,this.ar,this.bd,this.pr]=el.children;this.coords();
  el.addEventListener("pointerdown",e=>this.down(e));el.addEventListener("pointermove",e=>this.move(e));
  el.addEventListener("pointerup",e=>this.up(e));el.addEventListener("pointercancel",()=>this.dropDrag());
  el.addEventListener("contextmenu",e=>e.preventDefault())}
 xy(s){let x=s.charCodeAt(0)-97,y=8-s[1];return this.flip?[7-x,7-y]:[x,y]}
 at(e){const r=this.el.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*8),y=Math.floor((e.clientY-r.top)/r.height*8);if(x<0||x>7||y<0||y>7)return null;return this.flip?String.fromCharCode(104-x)+(y+1):String.fromCharCode(97+x)+(8-y)}
 coords(){let h="";for(let i=0;i<8;i++){const f="abcdefgh"[this.flip?7-i:i],r=this.flip?i+1:8-i;h+=`<i class="r ${i%2?"d":"l"}" style="top:${i*12.5}%">${r}</i><i class="f ${i%2?"l":"d"}" style="left:${i*12.5+12.5}%">${f}</i>`}this.sqs.innerHTML=h}
 setFlip(f){if(this.flip===f)return;this.flip=f;this.coords();for(const s in this.map)this.place(this.map[s],s,false);this.paint()}
 place(p,s,anim=true){const[x,y]=this.xy(s);p.style.transition=anim?"":"none";p.style.transform=`translate(${x*100}%,${y*100}%)`;if(!anim){p.offsetWidth;p.style.transition=""}}
 /* o:{last:[from,to],check:sq,anim,badge:[sq,cls],arrows:[[uci,color]],marks:[sq],legal:[{from,to,...}]} */
 set(fen,o={}){
  const want={};fen.split(" ")[0].split("/").forEach((row,i)=>{let f=0;for(const ch of row){if(+ch)f+=+ch;else{want["abcdefgh"[f++]+(8-i)]=(ch<"a"?"w":"b")+ch.toLowerCase()}}});
  const old=this.map,now={},free=[];
  for(const s in old){if(want[s]===old[s].k){now[s]=old[s];delete want[s]}else free.push([s,old[s]])}
  for(const s in want){let b=-1,bd=99;const[x,y]=this.xy(s);free.forEach(([q,p],i)=>{if(p.k!==want[s])return;const[a,c]=this.xy(q);let d=Math.abs(a-x)+Math.abs(c-y);if(o.last&&(q===o.last[0]&&s===o.last[1]||q===o.last[1]&&s===o.last[0]))d=-1;if(d<bd){bd=d;b=i}});
   if(b>=0){const[,p]=free.splice(b,1)[0];now[s]=p;this.place(p,s,o.anim!==false&&p!==this.just)}
   else{const p=document.createElement("div");p.className="pc "+want[s];p.k=want[s];this.pcs.append(p);this.place(p,s,false);now[s]=p}}
  for(const[,p]of free)p.remove();this.just=null;this.map=now;this.o=o;this.legal=o.legal||[];this.sel=null;this.pr.hidden=true;this.paint()}
 update(o){this.o={...this.o,...o};if(o.legal)this.legal=o.legal;this.paint()}
 paint(){const o=this.o||{},S=(s,c,i="")=>{const[x,y]=this.xy(s);return`<b class="${c}" style="left:${x*12.5}%;top:${y*12.5}%">${i}</b>`};let h="";
  if(o.last)h+=o.last.map(s=>S(s,"last")).join("");
  if(o.badge&&o.last)h+=S(o.badge[0],"tint").replace('style="',`style="background:${CLS[o.badge[1]].c};`);
  for(const s of o.marks||[])h+=S(s,"mark");if(o.check)h+=S(o.check,"check");
  if(this.sel){h+=S(this.sel,"sel");for(const s of new Set(this.legal.filter(m=>m.from===this.sel).map(m=>m.to)))h+=S(s,this.map[s]?"ring":"dot")}
  this.hl.innerHTML=h;this.bd.innerHTML=[o.badge,o.badge2].filter(Boolean).map(b=>S(b[0],"badge",badgeSvg(b[1],100))).join("");
  this.ar.innerHTML=(o.arrows||[]).map(([u,c])=>{const[a,b]=this.xy(u.slice(0,2)),[x,y]=this.xy(u.slice(2,4)),dx=x-a,dy=y-b,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,sx=a+.5+ux*.3,sy=b+.5+uy*.3,ex=x+.5-ux*.38,ey=y+.5-uy*.38;
   return`<g opacity=".82" fill="${c}" stroke="${c}"><path stroke-width=".17" d="M${sx} ${sy}L${ex} ${ey}"/><path stroke="none" d="M${ex+ux*.32} ${ey+uy*.32}L${ex-uy*.24} ${ey+ux*.24}L${ex+uy*.24} ${ey-ux*.24}z"/></g>`}).join("")}
 can(s){return this.legal.some(m=>m.from===s)}
 down(e){if(e.button>0||!this.pr.hidden)return;const s=this.at(e);if(!s)return;if(this.h.tap&&this.h.tap(s)){e.preventDefault();return}
  if(this.sel&&this.sel!==s&&this.legal.some(m=>m.from===this.sel&&m.to===s)){this.go(this.sel,s);return}
  if(this.can(s)){this.was=this.sel===s;this.sel=s;this.drag={s,p:this.map[s],x:e.clientX,y:e.clientY,on:false};try{this.el.setPointerCapture(e.pointerId)}catch(_){}this.paint();e.preventDefault()}
  else{this.sel=null;this.paint()}}
 move(e){const d=this.drag;if(!d)return;if(!d.on&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;d.on=true;const r=this.el.getBoundingClientRect(),w=r.width/8;
  d.p.classList.add("drag");d.p.style.transition="none";d.p.style.transform=`translate(${e.clientX-r.left-w/2}px,${e.clientY-r.top-w/2}px) scale(1.25)`;const o=this.at(e);if(o!==d.over){d.over=o;this.paint();if(o&&this.legal.some(m=>m.from===d.s&&m.to===o)){const[x,y]=this.xy(o);this.hl.insertAdjacentHTML("beforeend",`<b class="over" style="left:${x*12.5}%;top:${y*12.5}%"></b>`)}}}
 up(e){const d=this.drag;if(!d)return;this.drag=null;d.p.classList.remove("drag");d.p.style.transition="";
  if(!d.on){if(this.was){this.sel=null;this.paint()}return}const s=this.at(e);
  if(s&&s!==d.s&&this.legal.some(m=>m.from===d.s&&m.to===s)){this.place(d.p,s,false);this.just=d.p;this.go(d.s,s)}else{this.place(d.p,d.s);if(s!==d.s)this.sel=null;this.paint()}}
 dropDrag(){const d=this.drag;if(!d)return;this.drag=null;d.p.classList.remove("drag");this.place(d.p,d.s)}
 go(a,b){const ms=this.legal.filter(m=>m.from===a&&m.to===b);this.sel=null;
  if(ms.length>1){const c=this.map[a].k[0],[x,y]=this.xy(b);this.pr.hidden=false;this.pr.style.left=x*12.5+"%";this.pr.style.top=y?"":"0";this.pr.style.bottom=y?"0":"";
   this.pr.innerHTML=["q","n","r","b"].map(t=>`<button class="${c+t}" data-t="${t}" aria-label="Promote to ${PN[t]}"></button>`).join("");this.paint();
   const done=ev=>{ev.stopPropagation();const t=ev.target.dataset.t;this.pr.hidden=true;this.el.removeEventListener("pointerdown",done,true);t?this.h.move(a,b,t):this.h.cancel&&this.h.cancel()};setTimeout(()=>this.el.addEventListener("pointerdown",done,true));return}
  this.h.move(a,b,undefined)}
 shake(){this.el.classList.remove("shake");this.el.offsetWidth;this.el.classList.add("shake")}
}
