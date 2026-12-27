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

/* Computer strength. Maia (maia.js) says which moves people consider here and how often they play them. A quick look by Stockfish then
   removes the errors a player of this level would see. PLAY, by Lichess rating: network, depth of the look, how large an error may
   be before it is ruled out (expected points), and how widely the choice is spread. Placed by matches: tools/fit.md. */
var PLAY=[[400,1100,1,2,10],[555,1100,1,1.2,8],[745,1100,1,.5,5],[975,1100,2,.3,5],[1195,1100,3,.16,5],[1415,1100,3,.12,5],[1605,1100,4,.1,3],[1985,1500,5,.08,2],[2290,1900,6,.06,1.5],[2630,1900,8,.04,1]];
var LEVELS=[["First steps",250],["Beginner",450],["Casual",650],["Improving",850],["Club newcomer",1100],["Club player",1350],["Strong club",1650],["Expert",2050],["Full strength",3000]].map(([n,elo])=>({n,elo}));
const between=(T,x)=>{let i=1;while(i<T.length-1&&x>T[i][0])i++;const[p,q]=[T[i-1],T[i]];return p[1]+(x-p[0])*(q[1]-p[1])/(q[0]-p[0])};
/* Lichess ratings run higher than Chess.com's, mostly at the bottom. Approximate. */
const lichess=elo=>Math.max(400,Math.min(2200,elo<650?400+(elo-250)*1.5:1000+(elo-650)*.87));
const MAIA={};
function maia(n){return MAIA[n]=MAIA[n]||fetch(`engine/maia-${n}.bin`).then(r=>{if(!r.ok)throw Error("maia "+r.status);return r.arrayBuffer()}).then(b=>new Maia(b)).catch(()=>{delete MAIA[n];return null})}
/* the settings for a Chess.com-like rating */
function style(elo){const L=elo<650?lichess(elo):1000+(elo-650)*.87;let i=1;while(i<PLAY.length-1&&L>PLAY[i][0])i++;const[p,q]=[PLAY[i-1],PLAY[i]],f=Math.max(0,Math.min(1,(L-p[0])/(q[0]-p[0]))),mix=k=>p[k]+(q[k]-p[k])*f;return{net:f<.5?p[1]:q[1],d:Math.round(mix(2)),tau:mix(3),T:mix(4)}}
/* fens: the game so far, ending with the position to play */
async function cpuMove(engine,fens,elo,bookMoves,rnd=Math.random){
 const fen=fens[fens.length-1],g=new ChessLib.Chess(fen),all=g.moves({verbose:true});if(!all.length)return null;if(all.length===1)return all[0].san;
 if(elo>=2900){const r=await engine.search(fen,{owner:"cpu",depth:17});return r&&r.best&&uciToSan(g,r.best)}
 if(bookMoves&&bookMoves.length&&(elo>600||rnd()<.6)){let s=0;const w=bookMoves.map(([m,c])=>(s+=Math.sqrt(c)));const x=rnd()*s,m=bookMoves[w.findIndex(v=>v>=x)];if(m)return m[0]}
 const o=style(elo),me=g.turn()==="w",net=await maia(o.net),r=await engine.search(fen,{owner:"cpu",depth:o.d,mpv:all.length});if(!r||!r.lines.length)return null;
 const v=new Map(r.lines.map(l=>[l.pv[0],ep(l,me)])),top=Math.max(...v.values()),L=net?net.think(fens):all.map(m=>({u:m.from+m.to+(m.promotion||""),san:m.san,p:1/all.length}));
 /* the same slip costs fewer expected points once the game is nearly decided, so less is let through */
 const lim=o.tau*Math.max(.15,Math.min(1,4.4*top*(1-top))),w=L.map((m,i)=>net&&m.p<.01&&i>2?0:Math.pow(m.p,1/o.T)*Math.exp(-(((top-(v.get(m.u)??0))/lim)**4)));
 let s=w.reduce((a,b)=>a+b,0);if(!(s>1e-9))return uciToSan(g,r.lines[0].pv[0]);let x=rnd()*s,i=0;while((x-=w[i])>0&&i<w.length-1)i++;return L[i].san}
function uciToSan(g,u){try{const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});g.undo();return m.san}catch(e){return null}}
