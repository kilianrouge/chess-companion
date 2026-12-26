/* Stockfish wrapper: one worker, a job queue, scores always from White's side. */
class Engine{
 constructor(){this.q=[];this.job=null;this.w=null;this.state="idle";this.cache=new Map();this.onstate=()=>{}}
 set(s,p){this.state=s;this.p=p;this.onstate(s,p)}
 async load(){
  if(this.loading)return this.loading;
  return this.loading=(async()=>{
   this.set("loading",0);
   const base="engine/stockfish-18-lite-single";
   const tries=[()=>this.viaBlob(base),async()=>new Worker(base+".js")];
   for(const t of tries){try{const w=await t();await this.hello(w);this.w=w;w.onmessage=e=>this.line(String(e.data));w.onerror=()=>this.crash();
     this.send("setoption name Hash value 32");this.set("ready");this.next();return true}catch(e){console.warn("engine start:",e&&e.message||e)}}
   this.set("failed");this.loading=null;for(const j of this.q.splice(0))j.res(null);return false})()}
 async viaBlob(base){
  const js=await(await fetch(base+".js")).text(),r=await fetch(base+".wasm");if(!r.ok)throw Error("engine file "+r.status);
  const total=7295411,parts=[];let got=0;
  if(r.body){const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;this.set("loading",Math.min(1,got/total))}}else parts.push(await r.arrayBuffer());
  const u=(b,t)=>URL.createObjectURL(new Blob(b,{type:t}));
  return new Worker(u([js],"text/javascript")+"#"+encodeURIComponent(u(parts,"application/wasm")))}
 hello(w){return new Promise((ok,no)=>{const t=setTimeout(()=>{w.terminate();no(Error("no answer"))},30000);
  w.onmessage=e=>{if(String(e.data).includes("uciok")){clearTimeout(t);ok()}};w.onerror=e=>{clearTimeout(t);w.terminate();no(Error(e.message||"worker error"))};w.postMessage("uci")})}
 crash(){const j=this.job;this.job=null;if(j)j.res(null);this.w&&this.w.terminate();this.w=null;this.loading=null;if((this.crashes=(this.crashes||0)+1)<4)this.load();else this.set("failed")}
 send(s){this.w&&this.w.postMessage(s)}
 /* o:{depth,nodes,mpv,owner,info,elo,moves}. Always a fixed depth on a cleared table, never a time limit,
    so a position gets the same score on every device and every time. */
 search(fen,o={}){
  const key=[fen,o.depth||12,o.mpv||1,(o.moves||[]).join()].join("|"),c=!o.elo&&this.cache.get(key);
  if(c){o.info&&o.info(c);return Promise.resolve(c)}
  return new Promise(res=>{const j={fen,o,res,key,lines:[]};o.first?this.q.unshift(j):this.q.push(j);if(this.state==="failed")return res(null);this.w?this.next():this.load()})}
 drop(owner){this.q=this.q.filter(j=>{if(j.o.owner===owner){j.res(null);return false}return true});if(this.job&&this.job.o.owner===owner&&!this.job.stop){this.job.stop=true;this.send("stop")}}
 next(){
  if(this.job||!this.w||!this.q.length)return;const j=this.job=this.q.shift(),o=j.o;
  const c=!o.elo&&this.cache.get(j.key);if(c){this.job=null;j.res(c);return this.next()}
  j.turn=j.fen.split(" ")[1]==="w"?1:-1;
  this.send("ucinewgame");this.send("setoption name MultiPV value "+(o.mpv||1));
  this.send("setoption name UCI_LimitStrength value "+(o.elo?"true":"false"));if(o.elo)this.send("setoption name UCI_Elo value "+o.elo);
  this.send("position fen "+j.fen);this.send("go"+(o.nodes?" nodes "+o.nodes:" depth "+(o.depth||12))+(o.moves?" searchmoves "+o.moves.join(" "):""))}
 line(s){
  const j=this.job;if(!j)return;
  if(s.startsWith("info")&&s.includes(" pv ")&&!s.includes("bound")){
   const d=+/ depth (\d+)/.exec(s)[1],m=/ score (cp|mate) (-?\d+)/.exec(s),k=+(/ multipv (\d+)/.exec(s)||[0,1])[1];
   j.lines[k-1]={cp:m[1]==="cp"?+m[2]*j.turn:null,mate:m[1]==="mate"?+m[2]*j.turn:null,pv:s.split(" pv ")[1].trim().split(" "),depth:d};
   j.depth=j.lines[0]?j.lines[0].depth:d;
   if(j.o.info&&!j.stop&&d>=8&&k===1)j.o.info(this.pack(j));
  }else if(s.startsWith("bestmove")){
   const b=s.split(" ")[1];this.job=null;
   if(j.stop&&!j.lines.length)j.res(null);else{const r=this.pack(j);r.best=b==="(none)"?null:b;
    if(!j.o.elo&&!j.stop){this.cache.set(j.key,r);if(this.cache.size>600)this.cache.delete(this.cache.keys().next().value)}
    j.res(j.stop?null:r)}
   this.next()}}
 pack(j){const l=j.lines.filter(Boolean);return{fen:j.fen,lines:l,depth:j.depth||0,best:l[0]?l[0].pv[0]:null}}
}
/* Lichess cloud evaluations: Stockfish at great depth for positions many people have analysed.
   One request at a time, a full minute of silence after a 429, as the Lichess API asks. */
class Cloud{
 constructor(){this.m=new Map();this.q=Promise.resolve();this.until=0;this.bad=0}
 get(fen){if(this.m.has(fen))return this.m.get(fen);const p=this.q=this.q.then(()=>this.ask(fen));this.m.set(fen,p);return p}
 async ask(fen){
  if(this.bad>1||Date.now()<this.until)return null;const c=new AbortController(),t=setTimeout(()=>c.abort(),2500);
  try{const r=await fetch("https://lichess.org/api/cloud-eval?multiPv=3&fen="+encodeURIComponent(fen),{signal:c.signal});
   if(r.status===429){this.until=Date.now()+61000;this.m.delete(fen);return null}this.bad=0;if(!r.ok)return null;const j=await r.json();
   const g=new ChessLib.Chess(fen),lines=j.pvs.map(p=>({cp:p.cp??null,mate:p.mate??null,pv:fixPv(g,p.moves.split(" ")),depth:j.depth})).filter(l=>l.pv.length);
   return lines.length?{fen,lines,depth:j.depth,best:lines[0].pv[0],src:"cloud"}:null}
  catch(e){this.bad++;this.m.delete(fen);return null}finally{clearTimeout(t)}}
}
/* Lichess writes castling as king takes rook */
function fixPv(g0,pv){const g=new ChessLib.Chess(g0.fen()),out=[],C={e1h1:"e1g1",e1a1:"e1c1",e8h8:"e8g8",e8a8:"e8c8"};
 for(let u of pv){const p=g.get(u.slice(0,2));if(p&&p.type==="k"&&C[u])u=C[u];try{g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch(e){break}out.push(u)}return out}

/* Computer strength, continuous in rating. Below the last row, moves come from a shallow Stockfish search:
   t spreads the choice over good moves, b is the chance of a slip, cap the largest slip (in expected points).
   Above it, Stockfish limits its own strength. Rows were ordered by self-play. */
var CURVE=[[250,1,.30,.30,.70],[450,2,.21,.19,.52],[650,2.7,.16,.14,.44],[850,3.3,.115,.10,.37],[1100,4,.083,.07,.32],[1350,4,.065,.05,.27],[1500,4.5,.052,.035,.22]];
var UCI_FROM=1500,UCI_SHIFT=0;
var LEVELS=[["First steps",250],["Beginner",450],["Casual",650],["Improving",850],["Club newcomer",1100],["Club player",1350],["Strong club",1650],["Expert",2050],["Full strength",3000]].map(([n,elo])=>({n,elo}));
function strength(elo){
 if(elo>=2900)return{full:true};if(elo>UCI_FROM)return{uci:Math.round(Math.max(1320,elo+UCI_SHIFT))};
 let i=0;while(i<CURVE.length-2&&elo>CURVE[i+1][0])i++;const a=CURVE[i],b=CURVE[i+1],f=Math.max(0,Math.min(1,(elo-a[0])/(b[0]-a[0]))),m=k=>a[k]+(b[k]-a[k])*f;return{d:a[1]+(b[1]-a[1])*f,t:m(2),b:m(3),cap:m(4)}}
async function cpuMove(engine,fen,elo,bookMoves,rnd=Math.random){
 const g=new ChessLib.Chess(fen),all=g.moves({verbose:true});if(!all.length)return null;if(all.length===1)return all[0].san;const L=strength(elo);
 if(bookMoves&&bookMoves.length&&(elo>600||rnd()<.6)){let s=0;const w=bookMoves.map(([m,c])=>(s+=Math.sqrt(c)));const x=rnd()*s,m=bookMoves[w.findIndex(v=>v>=x)];if(m)return m[0]}
 if(L.full||L.uci){const r=await engine.search(fen,{owner:"cpu",elo:L.uci,...(L.uci?{nodes:120000}:{depth:17})});return r&&r.best&&uciToSan(g,r.best)}
 const d=Math.floor(L.d)+(rnd()<L.d%1?1:0),r=await engine.search(fen,{owner:"cpu",depth:d,mpv:Math.min(all.length,30)});if(!r||!r.lines.length)return r&&r.best?uciToSan(g,r.best):null;
 const me=g.turn()==="w",c=r.lines.map(l=>({u:l.pv[0],e:ep(l,me,1500)})),top=Math.max(...c.map(x=>x.e));
 if(rnd()<L.b){const s=c.filter(x=>top-x.e>.04&&top-x.e<=L.cap);if(s.length)return uciToSan(g,s[Math.floor(rnd()*s.length)].u)}
 const w=c.map(x=>Math.exp((x.e-top)/L.t*2.2));let x=rnd()*w.reduce((a,b)=>a+b,0),i=0;while((x-=w[i])>0&&i<w.length-1)i++;return uciToSan(g,c[i].u)}
function uciToSan(g,u){try{const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});g.undo();return m.san}catch(e){return null}}
