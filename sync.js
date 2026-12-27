/* Accounts. A browser is a guest until someone enters a name; the server then links this device to that account. */
class Remote{
 constructor(){this.k="chess-companion-device";this.u="chess-companion-user"}
 get on(){return!!SERVER}
 get device(){let d="";try{d=localStorage.getItem(this.k)||"";if(!d){d=crypto.randomUUID?crypto.randomUUID():[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,"0")).join("");localStorage.setItem(this.k,d)}}catch(e){d=this.tmp=this.tmp||[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,"0")).join("")}return d}
 get user(){try{return JSON.parse(localStorage.getItem(this.u))||null}catch(e){return null}}
 set user(v){try{v?localStorage.setItem(this.u,JSON.stringify(v)):localStorage.removeItem(this.u)}catch(e){}}
 async call(method,path,body,head={},signal){const r=await fetch(SERVER.replace(/\/+$/,"")+path,{method,cache:"no-store",signal,headers:{"X-Device":this.device,...(body!=null?{"Content-Type":"application/json"}:{}),...head},body});if(!r.ok){const e=Error("server "+r.status);e.status=r.status;throw e}return r.json()}
 me(){return this.call("GET","/me")}
 join(name){return this.call("POST","/join",JSON.stringify({name}))}
 leave(){return this.call("POST","/leave","{}")}
 put(data,rev){return this.call("PUT","/data",JSON.stringify(data),{"X-Rev":String(rev)})}
}
/* Newest wins per training line; games and rating history are united by id. */
function mergeState(a,b){
 if(!b)return a;const o={v:1,setT:a.setT||0,set:a.set,prog:{...a.prog}};if((b.setT||0)>o.setT){o.setT=b.setT;o.set={...a.set,...b.set}}
 for(const k in b.prog||{})if(!o.prog[k]||(o.prog[k].t||0)<(b.prog[k].t||0))o.prog[k]=b.prog[k];
 const join=(x=[],y=[],better)=>{const m=new Map(x.map(g=>[g.id,g]));for(const g of y){const h=m.get(g.id);if(!h||better(g,h))m.set(g.id,g)}return[...m.values()]};
 const full=g=>(g.rv?1:0)+(g.sum?1:0);
 o.games=join(a.games,b.games,(g,h)=>full(g)>full(h)).sort((x,y)=>y.date-x.date).slice(0,80).map((g,i)=>i<30||!g.rv?g:{...g,rv:undefined});
 o.hist=join(a.hist,b.hist,()=>false).sort((x,y)=>x.t-y.t);
 o.play=(b.play&&b.play.t||0)>(a.play&&a.play.t||0)?b.play:a.play||null;return o}
if(typeof module!=="undefined")module.exports={mergeState};
