/* Progress lives in progress.json on the "progress" branch of the repository.
   Anyone can read it. Writing needs a GitHub token that the owner enters once per device; it stays in that browser. */
var REPO={owner:"kilianrouge",name:"chess-companion",branch:"progress",file:"progress.json"};
class Remote{
 constructor(){this.k="chess-companion-token"}
 get token(){try{return localStorage.getItem(this.k)||""}catch(e){return""}}
 set token(v){try{v?localStorage.setItem(this.k,v):localStorage.removeItem(this.k)}catch(e){}}
 get url(){return`https://api.github.com/repos/${REPO.owner}/${REPO.name}/contents/${REPO.file}`}
 head(accept){const h={Accept:accept||"application/vnd.github+json"};if(this.token)h.Authorization="Bearer "+this.token;return h}
 fail(r){const e=Error("GitHub "+r.status);e.status=r.status;return e}
 async pull(){
  const q="?ref="+REPO.branch+"&t="+Date.now(),r=await fetch(this.url+q,{headers:this.head(),cache:"no-store"});if(r.status===404)return{sha:null,data:null};if(!r.ok)throw this.fail(r);const j=await r.json();
  let text;if(j.content)text=new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g,"")),c=>c.charCodeAt(0)));else{const w=await fetch(this.url+q,{headers:this.head("application/vnd.github.raw+json"),cache:"no-store"});if(!w.ok)throw this.fail(w);text=await w.text()}
  return{sha:j.sha,data:text.trim()?JSON.parse(text):null}}
 async push(data,sha){
  const b=new TextEncoder().encode(JSON.stringify(data));let s="";for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));
  const r=await fetch(this.url,{method:"PUT",headers:{...this.head(),"Content-Type":"application/json"},body:JSON.stringify({message:"Save progress",content:btoa(s),branch:REPO.branch,...(sha?{sha}:{})})});if(!r.ok)throw this.fail(r)}
}
/* Newest wins per training line; games and rating history are united by id. */
function mergeState(a,b){
 if(!b)return a;const o={v:1,setT:a.setT||0,set:a.set,prog:{...a.prog}};if((b.setT||0)>o.setT){o.setT=b.setT;o.set={...a.set,...b.set}}
 for(const k in b.prog||{})if(!o.prog[k]||(o.prog[k].t||0)<(b.prog[k].t||0))o.prog[k]=b.prog[k];
 const join=(x=[],y=[],better)=>{const m=new Map(x.map(g=>[g.id,g]));for(const g of y){const h=m.get(g.id);if(!h||better(g,h))m.set(g.id,g)}return[...m.values()]};
 o.games=join(a.games,b.games,(g,h)=>!!g.rv&&!h.rv).sort((x,y)=>y.date-x.date).slice(0,80).map((g,i)=>i<30||!g.rv?g:{...g,rv:undefined});
 o.hist=join(a.hist,b.hist,()=>false).sort((x,y)=>x.t-y.t);
 o.play=(b.play&&b.play.t||0)>(a.play&&a.play.t||0)?b.play:a.play||null;return o}
if(typeof module!=="undefined")module.exports={mergeState};
