/* Scores are shown and rated exactly as Stockfish gives them. Only the weak opponents below use this conversion: their mix of errors was
   measured on Lichess, whose scale is wider (3.2 here is about 5.9 there). Knots fitted on 1,816 positions (tools/fit.md). */
var SCALE=[[0,0],[45,30],[80,78],[125,155],[175,275],[250,450],[350,620],[450,745],[575,900],[800,1240]];
function rescale(cp){const a=Math.abs(cp);let i=1;while(i<SCALE.length-1&&a>SCALE[i][0])i++;const[p,q]=[SCALE[i-1],SCALE[i]],v=q[1]+(a-q[0])*(q[1]-p[1])/(q[0]-p[0]);return Math.round(cp<0?-v:v)}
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

/* Computer strength. Stockfish scores every legal move, then the computer picks one that costs about as much as a real player's would.
   DECKS: what 16 successive moves cost players of each Lichess rating, in expected points, smallest to largest, measured on
   510,000 moves of computer-checked games (tools/decks.py). A deck is dealt over 16 moves, so each game gets the same share of
   good moves and errors for its level, instead of depending on luck. */
var DECKS=[[400,[0,0,.001,.006,.012,.022,.033,.048,.065,.084,.113,.154,.222,.324,.412,.63]],[600,[0,0,0,.003,.007,.013,.021,.033,.048,.067,.09,.118,.162,.23,.339,.573]],[800,[0,0,0,.001,.005,.009,.015,.024,.035,.05,.07,.096,.135,.195,.3,.525]],
[1000,[0,0,0,.001,.004,.007,.012,.018,.027,.039,.054,.076,.106,.154,.244,.459]],[1200,[0,0,0,0,.003,.006,.01,.015,.022,.032,.046,.064,.09,.132,.212,.424]],[1400,[0,0,0,0,.002,.005,.009,.013,.02,.028,.04,.057,.08,.117,.188,.388]],
[1600,[0,0,0,0,.002,.004,.008,.012,.017,.025,.035,.049,.07,.103,.165,.358]],[1800,[0,0,0,0,.001,.004,.006,.01,.015,.022,.031,.043,.062,.091,.148,.329]],[2000,[0,0,0,0,.001,.003,.005,.009,.013,.018,.026,.037,.054,.081,.132,.301]],[2200,[0,0,0,0,0,.002,.004,.007,.011,.015,.022,.031,.046,.07,.117,.276]]];
/* From 1320 up, the opponent is Stockfish's own UCI_Elo setting, untouched. Stockfish has no lower setting, so below that the level comes
   from the decks, and CAL gives the deck that scores what each rating should in matches (tools/ladder.js). */
var UCI_FROM=1320,CAL=[[250,-340],[300,-300],[412,-200],[759,-100],[1118,0],[1320,45]];
/* An error must be something to overlook: a move may not look worse than this at first sight (two half-moves deep), in expected points.
   Leaving a knight to be taken looks about .16 worse, so only the lowest levels still do it. */
var BLIND=[[-200,.4],[-100,.28],[0,.15],[100,.09],[200,.07],[400,.05],[1000,.03]];
var LEVELS=[["First steps",250],["Beginner",450],["Casual",650],["Improving",850],["Club newcomer",1100],["Club player",1350],["Strong club",1650],["Expert",2050],["Full strength",3000]].map(([n,elo])=>({n,elo}));
const between=(T,x)=>{let i=1;while(i<T.length-1&&x>T[i][0])i++;const[p,q]=[T[i-1],T[i]];return p[1]+(x-p[0])*(q[1]-p[1])/(q[0]-p[0])};
/* Lichess ratings run higher than Chess.com's, mostly at the bottom. Approximate. */
const lichess=elo=>Math.max(400,Math.min(2200,elo<650?400+(elo-250)*1.5:1000+(elo-650)*.87));
/* y: the Lichess rating whose deck is used. Below 400, the weakest deck measured, errors simply come more often */
function deal(y,rnd=Math.random){
 const L=Math.max(400,Math.min(2200,y));let i=0;while(i<DECKS.length-2&&L>DECKS[i+1][0])i++;const[a,b]=[DECKS[i],DECKS[i+1]],f=(L-a[0])/(b[0]-a[0]),d=a[1].map((x,k)=>x+(b[1][k]-x)*f),w=y<400?Math.exp((y-400)/500):1,
  c=d.map((_,k)=>{const u=Math.pow((k+.5)/16,w)*16-.5,j=Math.min(14,Math.floor(u));return d[j]+(d[j+1]-d[j])*(u-j)});
 /* two halves of equal weight, so that errors do not bunch up */
 const h=[[],[]];for(let k=15,s=rnd()<.5?1:0;k>0;k-=2,s^=1){h[s].push(c[k]);h[s^1].push(c[k-1])}
 return h.flatMap(x=>{for(let k=x.length-1;k;k--){const j=Math.floor(rnd()*(k+1));[x[k],x[j]]=[x[j],x[k]]}return x})}
async function cpuMove(engine,fen,elo,bookMoves,rnd=Math.random,mem={}){
 const g=new ChessLib.Chess(fen),all=g.moves({verbose:true});if(!all.length)return null;if(all.length===1)return all[0].san;
 if(bookMoves&&bookMoves.length&&(elo>600||rnd()<.6)){let s=0;const w=bookMoves.map(([m,c])=>(s+=Math.sqrt(c)));const x=rnd()*s,m=bookMoves[w.findIndex(v=>v>=x)];if(m)return m[0]}
 const y=mem.y??between(CAL,elo);if(elo>=UCI_FROM&&mem.y==null){const full=elo>=2900,r=await engine.search(fen,{owner:"cpu",elo:full?0:elo,...(full?{depth:17}:{nodes:120000})});return r&&r.best&&uciToSan(g,r.best)}
 const n=all.length,look=await engine.search(fen,{owner:"cpu",depth:2,mpv:n}),r=look&&await engine.search(fen,{owner:"cpu",depth:7,mpv:n});if(!r||!r.lines.length)return r&&r.best?uciToSan(g,r.best):null;
 const wide=l=>l.cp==null?l:{...l,cp:rescale(l.cp)},me=g.turn()==="w",first=new Map(look.lines.map(l=>[l.pv[0],ep(wide(l),me)])),fb=Math.max(...first.values()),c=r.lines.map(l=>({u:l.pv[0],e:ep(wide(l),me)})),top=Math.max(...c.map(x=>x.e));
 for(const x of c){x.loss=Math.max(0,top-x.e);x.plain=Math.max(0,fb-(first.get(x.u)??0))} /* plain: how much worse it looks at first sight */
 if(!mem.deck||!mem.deck.length||mem.elo!==elo){mem.deck=deal(y,rnd);mem.elo=elo}
 /* the same slip costs fewer expected points when the game is nearly decided, so the cards shrink with it */
 const flatter=Math.max(.02,Math.min(1,4.4*top*(1-top)));
 const lim=between(BLIND,Math.max(-200,Math.min(1000,y))),sane=c.filter(x=>x.plain<=lim*flatter),C=sane.length?sane:c,D=mem.deck,fits=w=>w<.03||C.some(x=>Math.abs(x.loss-w*flatter)<=.4*w*flatter);let k=D.findIndex(fits);if(k<0)k=0;const want=D.splice(k,1)[0]*flatter;
 const w=C.map(x=>Math.exp(-Math.abs(x.loss-want)/(.006*flatter+.16*want)-x.plain/(.05*flatter+want*.3)));let s=w.reduce((a,b)=>a+b,0);if(!(s>1e-12))return uciToSan(g,C.reduce((a,b)=>Math.abs(b.loss-want)<Math.abs(a.loss-want)?b:a).u);
 let x=rnd()*s,i=0;while((x-=w[i])>0&&i<w.length-1)i++;return uciToSan(g,C[i].u)}
function uciToSan(g,u){try{const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});g.undo();return m.san}catch(e){return null}}
