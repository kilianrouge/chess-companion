/* Chess companion: screens, games, analysis and training. */
{
const $=id=>document.getElementById(id),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const Chess=ChessLib.Chess,START=ChessLib.DEFAULT_POSITION,E=new Engine(),pos=f=>f.split(" ").slice(0,4).join(" ");
const IC={play:'<path d="M12 3.500a3 3 0 0 1 1.800 5.400c.3 3 1.200 4.600 3.200 6.100H7c2-1.500 2.900-3.100 3.200-6.100A3 3 0 0 1 12 3.500zM5.500 20.500v-2.500h13v2.500z"/>',an:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M8 12l2-2.500 1.800 1.500L13.500 8.500"/>',book:'<path d="M12 6c-2-1.600-5-2-8-1.500v13c3-.5 6-.1 8 1.500 2-1.600 5-2 8-1.500v-13c-3-.5-6-.1-8 1.500zM12 6v13"/>',list:'<path d="M4 6h16M4 12h16M4 18h10"/>',
 prev:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',undo:'<path d="M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-4"/>',bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500.9 1.200.9 2.100h5.200c0-.9.300-1.600.9-2.100A6 6 0 0 0 12 3z"/>',flip:'<path d="M7 4v14M3.500 14.500L7 18l3.500-3.500M17 20V6M13.500 9.500L17 6l3.500 3.500"/>',more:'<path d="M5 7h14M5 12h14M5 17h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',flag:'<path d="M6 21V4h11l-2.500 4L17 12H6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>',redo:'<path d="M20 11a8 8 0 1 0-2.300 6.300M20 5v6h-6"/>'};
const I=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- state and storage ---------- */
const DEF={theme:"green",pieces:"modern",sound:true,sMe:true,sOpp:true,sBar:true,opp:"auto",rated:true,lv:2,side:"w",mode:"cpu",tc:"0"};
let S={set:{...DEF},setT:0,prog:{},games:[],hist:[],tab:"play",play:null,an:null,draft:""};
const KEY="chess-companion-v2",remote=new Remote(),cloud=new Cloud(),coachAI=new Coach();let saveT=0;
class Tree{
 constructor(fen=START){this.root={fen,kids:[],ply:0};this.cur=this.root}
 add(mv,at=this.cur){const g=new Chess(at.fen);let m;try{m=g.move(mv)}catch(e){return null}
  let n=at.kids.find(k=>k.san===m.san);if(!n){n={san:m.san,from:m.from,to:m.to,promo:m.promotion,piece:m.piece,cap:m.captured,fen:g.fen(),kids:[],par:at,ply:at.ply+1};at.kids.push(n)}return this.cur=n}
 main(){const r=[];let n=this.root;while(n=n.kids[0])r.push(n);return r}
 path(n=this.cur){const r=[];while(n.par){r.unshift(n);n=n.par}return r}
 static from(o){const t=new Tree(o.fen||START);for(const s of o.m||[])if(!t.add(s))break;return t}
 pack(){return{fen:this.root.fen,m:this.main().map(n=>n.san)}}}
const packPlay=P=>P&&P.tree?{...P,tree:P.tree.pack(),tip:undefined,think:undefined,hint:undefined}:null;
const unpackPlay=o=>{const t=Tree.from(o.tree),P={...o,tree:t,tip:t.cur};if(P.clock)P.clock.at=null;return P};
const shared=()=>JSON.parse(JSON.stringify({v:1,setT:S.setT,set:S.set,prog:S.prog,games:S.games,hist:S.hist,play:packPlay(S.play)}));
function snapshot(){const A=S.an;return{...shared(),tab:S.tab,draft:S.draft,an:A?{flip:A.flip,view:A.view,names:A.names,me:A.me,gid:A.gid,rt:A.rt,tree:A.tree.pack(),at:A.tree.path().every((n,i,a)=>(i?a[i-1]:A.tree.root).kids[0]===n)?A.tree.cur.ply:0}:null}}
function store(){try{localStorage.setItem(KEY,JSON.stringify(snapshot()))}catch(e){}}
/* save() keeps things on this device at once and in the repository a few seconds later. save("set") marks a settings change. */
function save(k){if(k==="set")S.setT=Date.now();clearTimeout(saveT);saveT=setTimeout(()=>{store();later()},300)}
function restore(o){if(!o)return;Object.assign(S.set,o.set);S.setT=o.setT||0;S.prog=o.prog||{};S.games=o.games||[];S.hist=o.hist||[];S.tab=o.tab||"play";S.draft=o.draft||"";if(o.play&&o.play.tree)S.play=unpackPlay(o.play);
 if(o.an){const t=Tree.from(o.an.tree),m=t.main();t.cur=o.an.at?m[o.an.at-1]||t.root:t.root;const g=S.games.find(x=>x.id===o.an.gid);if(g)applyRv(t,g.rv);S.an={...o.an,tree:t}}}

/* ---------- sync with the repository ---------- */
let syncT=0,busy=false,again=false,sync={st:"local",at:0};
const canon=o=>JSON.stringify(o,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).filter(x=>x[1]!==undefined).sort((a,b)=>a[0]<b[0]?-1:1)):v);
function later(){clearTimeout(syncT);if(remote.token)syncT=setTimeout(doSync,5000)}
async function doSync(){if(busy){again=true;return}busy=true;clearTimeout(syncT);status(remote.token?"sync":"local");
 try{for(let i=0;;i++){const{sha,data}=await remote.pull();adopt(data);if(!remote.token){status("local");break}const mine=shared();if(data&&canon(mine)===canon(data)){status("ok");break}
   try{await remote.push(mine,sha);status("ok");break}catch(e){if((e.status===409||e.status===422)&&i<3)continue;throw e}}}
 catch(e){status(!remote.token?"local":e.status===401||e.status===403||e.status===404?"denied":"offline")}
 busy=false;if(again){again=false;later()}}
function adopt(d){if(!d)return;const mine=shared(),m=mergeState(mine,d);if(canon(m)===canon(mine))return;const newer=(d.play&&d.play.t||0)>(S.play&&S.play.t||0);
 S.set={...DEF,...m.set};S.setT=m.setT;S.prog=m.prog;S.games=m.games;S.hist=m.hist;if(newer&&d.play&&d.play.tree){E.drop("cpu");E.drop("live");S.play=unpackPlay(d.play)}applySet();store();
 if(!$("dlg").open&&!(S.tab==="open"&&(T.run||T.q))&&!(S.an&&S.an.edit)&&!board.drag){render();if(newer&&S.tab==="play"){liveEval(S.play.tip);cpuTurn()}}}
function status(st){sync={st,at:st==="ok"?Date.now():sync.at};paintStatus();const e=$("syst");if(e)e.textContent=syncText()}
const syncText=()=>({local:"Saved on this device only",sync:"Syncing",ok:"Saved to GitHub",denied:"GitHub refused the token",offline:"Offline, will sync later"})[sync.st];
function paintStatus(){const e=$("eng");e.textContent=E.state==="loading"?`Loading engine ${Math.round((E.p||0)*100)}%`:E.state==="failed"?"Engine unavailable":sync.st==="local"?"":syncText()}

/* ---------- rating ---------- */
let ladderC=null;
/* Elo replayed from the history, so every device computes the same number. Early games move it faster. */
function ladder(){const k=S.hist.map(e=>e.id).join();if(ladderC&&ladderC.k===k)return ladderC;let r=800,n=0;const pts=[];
 for(const e of[...S.hist].sort((a,b)=>a.t-b.t)){const o=r;if(e.set!=null){r=e.set;n=0}else{r=Math.max(100,Math.round(r+(n<6?64:n<20?40:24)*(e.s-1/(1+10**((e.opp-r)/400)))));n++}pts.push({t:e.t,r,d:r-o,e})}
 return ladderC={k,r,pts}}
const myRating=()=>ladder().r;
const score1=g=>g.r==="½-½"?.5:(g.r==="1-0")===(g.me==="w")?1:0;
/* Adaptive opponent: your rating, nudged by your current run of wins or losses */
function adaptive(){let f=0;const g=S.games.filter(g=>g.opp&&g.me).slice(0,3).map(score1);if(g[0]===1||g[0]===0)for(const x of g){if(x!==g[0])break;f+=x?35:-35}return Math.max(250,Math.min(2900,Math.round((myRating()+f)/10)*10))}
const oppElo=()=>S.set.opp==="auto"?adaptive():LEVELS[S.set.lv].elo;

/* ---------- opening data ---------- */
let BOOK=null,LIB=null;
const bookP=fetch("book.json").then(r=>r.json()).then(a=>{BOOK=new Map(a.map(o=>[o.k,{n:o.n,e:o.e,m:(o.m||"").split(",").filter(Boolean).map(x=>{const i=x.lastIndexOf(" ");return[x.slice(0,i),+x.slice(i+1)]})}]));render()}).catch(()=>{});
let libP=null;const loadLib=()=>libP||(libP=fetch("library.json").then(r=>r.json()).then(a=>{LIB=a;render()}).catch(()=>{libP=null}));
const inBook=n=>!!BOOK&&BOOK.has(pos(n.fen));
function openingOf(path){if(!BOOK)return null;let r=null;for(const n of path){const b=BOOK.get(pos(n.fen));if(b&&b.n)r=b}return r}
let CIDX=null;function courseIdx(){if(CIDX)return CIDX;CIDX=new Map();for(const c of COURSES)for(const l of c.lines){const g=new Chess();for(const m of l.moves){const k=pos(g.fen());if(g.turn()===c.side){if(!CIDX.has(k))CIDX.set(k,[]);CIDX.get(k).push({c,l,s:m.s})}g.move(m.s)}}return CIDX}
/* where a game left known theory */
function departure(nodes,me){if(!BOOK||!nodes.length)return null;let i=0;while(i<nodes.length&&inBook(nodes[i]))i++;if(i>=nodes.length)return{name:(openingOf(nodes)||{}).n,ply:i};
 const n=nodes[i],k=pos(n.par?n.par.fen:START),b=BOOK.get(k),by=n.ply%2?"w":"b",rec=(courseIdx().get(k)||[]).filter(x=>x.c.side===by);
 return{name:(openingOf(nodes)||{}).n,ply:i,san:n.san,no:Math.ceil(n.ply/2),by,alts:b?b.m.slice(0,3).map(x=>x[0]):[],rec:rec[0],node:n}}

/* ---------- evaluation ---------- */
const gameEnd=n=>{const g=new Chess(n.fen);if(g.isGameOver())return true;return false};
const DEPTH=14;
/* Position score: Lichess cloud when it knows the position, otherwise Stockfish here at a fixed depth. */
async function evalNode(n,owner){
 if(n.ev&&n.ev.full)return n.ev;const g=new Chess(n.fen);if(g.isGameOver())return n.ev={lines:[endLine(g)],depth:99,best:null,full:true};
 const seen=n.par?n.par.miss||0:0;let r=null;if(seen<3&&n.ply<=40&&S_isStd(n)){r=await cloud.get(n.fen);n.miss=r?0:seen+1}else n.miss=seen;
 if(!r)r=await E.search(n.fen,{depth:DEPTH,mpv:3,owner});if(!r||!r.lines.length)return null;return n.ev={...r,full:true}}
/* Move rating: both moves are scored from the same position, by the same source, at the same depth. Never redone. */
async function judge(n,owner,rating){
 if(n.r||!n.par)return n.r;const p=n.par,u=n.from+n.to+(n.promo||"");await bookP;if(!await evalNode(p,owner))return null;let B=p.ev,A=null,l=null;const g=new Chess(n.fen);
 if(g.isGameOver())A={lines:[endLine(g)],depth:99};else{l=B.lines.find(x=>x.pv[0]===u);
  if(!l&&B.src==="cloud"){await evalNode(n,owner);if(n.ev&&n.ev.src==="cloud")A=n.ev;else{B=await E.search(p.fen,{depth:DEPTH,mpv:3,owner});if(!B)return null;l=B.lines.find(x=>x.pv[0]===u)}}
  if(!A&&!l){const x=await E.search(p.fen,{depth:DEPTH,mpv:1,moves:[u],owner});if(!x||!x.lines.length)return null;l=x.lines[0]}
  if(!A)A={lines:[{cp:l.cp,mate:l.mate,pv:l.pv.slice(1)}],depth:l.depth}}
 const q=p.r,book=S_isStd(n)&&n.ply<=30&&bookPath(n),x=rate(p.fen,n,B,A,{book,rating:rating||myRating(),prevLoss:q?q.loss:0,prevE:q?1-q.eB:.5,prevTo:p.to});
 x.txt=explain(p.fen,n,B,A,x);x.sc=A.lines[0];x.best=B.lines[0].pv[0];return n.r=x}
const S_isStd=n=>{while(n.par)n=n.par;return n.fen===START},bookPath=n=>{while(n.par){if(!inBook(n))return false;n=n.par}return true};
const score=l=>l.end?l.end:l.mate!=null?(l.mate===0?"#":"M"+Math.abs(l.mate)):(l.cp>=0?"+":"−")+(Math.abs(l.cp)/100).toFixed(l.cp&&Math.abs(l.cp)>=1000?0:1);
const scoreHtml=l=>{const w=l.mate!=null?l.mate>0:l.cp>=0;return`<span class="e ${w?"":"b"}">${score(l)}</span>`};

/* ---------- shared drawing ---------- */
const board=new Board($("board"),{move:(a,b,p)=>onMove(a,b,p),cancel:()=>render(),tap:s=>S.tab==="an"&&S.an&&S.an.edit?(editTap(s),true):false});
function drawBoard(n,o={}){const g=new Chess(n.fen),chk=g.inCheck()&&pieces(g).find(p=>p.type==="k"&&p.color===g.turn()).square;board.setFlip(!!o.flip);
 const key=n.fen+"|"+o.flip;const x={last:n.from?[n.from,n.to]:null,check:chk||null,badge:o.badge&&n.to?[n.to,o.badge]:null,badge2:o.badge2||null,arrows:o.arrows,marks:o.marks,legal:o.legal?g.moves({verbose:true}):[]};
 if(board.key===key&&!o.force)board.update(x);else{board.set(n.fen,x);board.key=key}
 $("board").setAttribute("aria-label",`Chess board. ${g.turn()==="w"?"White":"Black"} to move.${n.san?" Last move "+n.san+".":""}`)}
function drawEval(ev){const b=$("evb");if(ev===false){b.hidden=true;return}b.hidden=false;const l=ev&&ev.lines[0];if(!l)return;const w=ep(l,true,2300);$("evw").style.width=Math.max(4,Math.min(96,w*100))+(l.mate!=null?0:0)+"%";if(l.mate!=null)$("evw").style.width=w>.5?"100%":"0%";const t=$("evt");t.textContent=score(l).replace("−","");t.className=w<.5?"b":""}
function captured(n,c){const std=S_isStd(n),C=std?{p:8,n:2,b:2,r:2,q:1}:{p:0,n:0,b:0,r:0,q:0},g=pieces(new Chess(n.fen)),o=c==="w"?"b":"w";let h="",v=0;for(const t of"pnbrq"){const lost=Math.max(0,C[t]-g.filter(p=>p.color===o&&p.type===t).length);h+=`<i class="${o+t}"></i>`.repeat(lost)}
 v=material(new Chess(n.fen))*(c==="w"?1:-1);return`<span class="cap">${h}${v>0?`<em>+${v}</em>`:""}</span>`}
const fmt=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000);return ms<10000?(ms/1000).toFixed(1):Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
function strip(el,n,c,name,sub,o={}){el.innerHTML=`<span class="av ${c}${o.pc||"k"}"></span><span class="g"><span class="nm">${esc(name)} <small>${esc(sub||"")}</small></span>${captured(n,c)}</span>${o.clk!=null?`<span class="clk ${o.on?"on":""} ${o.on&&o.clk<20000?"low":""}" id="clk${c}">${fmt(o.clk)}</span>`:o.think?`<span class="think">thinking</span>`:""}`}
function coach(face,html,sc){return`<div class="coach" aria-live="polite">${face}<div class="bub">${sc?`<span class="sc">${sc}</span>`:""}${html}</div></div>`}
const face=(cls)=>cls?`<span class="face">${badgeSvg(cls,36)}</span>`:`<span class="face pn wn"></span>`;
function ratingBubble(n){const r=n.r;return coach(face(r.cls),`<p><b>${n.san} is ${r.cls==="best"?"the":r.cls==="forced"?"a":/^[aeiou]/i.test(CLS[r.cls].n)?"an":"a"} ${({best:"best move",excellent:"excellent move",good:"good move",great:"great move",brilliant:"brilliant move",tricky:"tricky move",book:"book move",forced:"forced move"})[r.cls]||CLS[r.cls].n.toLowerCase()}</b></p><p>${esc(r.txt)}</p>`.replace("a miss</b>","a missed chance</b>"),n.r.sc?score(n.r.sc):"")}
const NOTED=["brilliant","great","tricky","inaccuracy","mistake","miss","blunder"];
function moveBtns(nodes,cur,one,show){return nodes.map(n=>`${n.ply%2?`<i>${Math.ceil(n.ply/2)}.</i>`:n===nodes[0]?`<i>${Math.ceil(n.ply/2)}...</i>`:""}<button data-n="${reg(n)}" class="${n===cur?"on":""}">${n.san}${n.r&&(!show||show(n))&&NOTED.includes(n.r.cls)?badgeSvg(n.r.cls,16):""}</button>${one?"":n.par.kids[0]===n?n.par.kids.slice(1).map(k=>`<span class="var">(${varLine(k,cur)})</span>`).join(" "):""}`).join("")}
function varLine(k,cur){const a=[k];let n=k;while(n=n.kids[0])a.push(n);return moveBtns(a,cur,true)}
let NR=[];const reg=n=>(NR.push(n),NR.length-1);
function scrollOn(){const o=document.querySelector(".mv.one .on");if(o)o.parentNode.scrollLeft=o.offsetLeft-o.parentNode.clientWidth/2}
function act(list){$("act").innerHTML=list.map(([id,ic,t,o={}])=>`<button data-a="${id}" ${o.off?"disabled":""} class="${o.pri?"pri":""}">${I(ic)}${t}</button>`).join("")}
function sheet(title,html){$("dlgb").innerHTML=`<div class="dh"><h2>${title}</h2><button class="ico" data-a="close" aria-label="Close">${I("x")}</button></div>${html}`;if(!$("dlg").open)$("dlg").showModal()}
const closeSheet=()=>$("dlg").open&&$("dlg").close();
const seg=(id,opts,v)=>`<div class="seg" role="group">${opts.map(([k,t])=>`<button data-a="${id}" data-v="${k}" aria-pressed="${k===String(v)}">${t}</button>`).join("")}</div>`;
let AC;function snd(k){if(!S.set.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const t=AC.currentTime,hit=(f,d,v,at=0,ty="triangle")=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t+at);o.frequency.exponentialRampToValueAtTime(f*.55,t+at+d);g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+d);o.connect(g).connect(AC.destination);o.start(t+at);o.stop(t+at+d)};
 if(k==="move")hit(240,.07,.35);if(k==="cap"){hit(330,.06,.4);hit(170,.09,.35,.03)}if(k==="check"){hit(520,.09,.25);hit(660,.1,.2,.07)}if(k==="end"){hit(392,.25,.2,0,"sine");hit(523,.35,.2,.16,"sine")}if(k==="no")hit(140,.16,.3,0,"sawtooth");if(k==="ok"){hit(660,.1,.16,0,"sine");hit(880,.16,.16,.08,"sine")}}catch(e){}}
const sndFor=n=>snd(new Chess(n.fen).inCheck()?"check":n.cap?"cap":"move");

/* ---------- play ---------- */
const TC={"0":"No clock","5":"5 min","10":"10 min","15":"15 | 10"};
function newGame(cfg={}){
 const s=S.set,mode=cfg.mode||s.mode,side=mode==="friend"?"w":(cfg.side||s.side)==="r"?(Math.random()<.5?"w":"b"):cfg.side||s.side,tree=new Tree();
 if(cfg.moves)for(const m of cfg.moves)tree.add(m);
 E.drop("cpu");E.drop("live");const m=+s.tc;S.play={id:"g"+Date.now().toString(36),t:Date.now(),mode,side,elo:oppElo(),rated:mode==="cpu"&&s.rated&&!cfg.moves,rt:myRating(),tree,tip:tree.cur,flip:side==="b",over:null,clock:mode==="friend"&&m?{w:m*6e4,b:m*6e4,inc:m===15?1e4:0,at:null}:null};
 S.tab="play";E.load();save();render();$("main").scrollTop=0;liveEval(S.play.tip);cpuTurn()}
/* leaving a rated game that has really started counts as a loss */
const inRated=()=>{const P=S.play;return P&&P.rated&&!P.over&&P.tree.main().length>3};
function guard(fn){if(!inRated())return fn();T.then=fn;sheet("Leave this rated game?",`<p>It counts as a loss if you start another game now.</p><button class="btn pri wide" data-a="close">Keep playing</button><button class="btn wide" data-a="leave">Resign and continue</button>`)}
const showsN=n=>S.play.mode==="cpu"&&(turnOf(n.par)===S.play.side?S.set.sMe:S.set.sOpp),showsAny=()=>S.play.mode==="cpu"&&(S.set.sMe||S.set.sOpp||S.set.sBar);
const turnOf=n=>n.fen.split(" ")[1];
function playMove(mv){const P=S.play,t=P.tree;t.cur=P.tip;const n=t.add(mv);if(!n)return;const c=P.clock;if(c){const now=Date.now(),who=turnOf(n.par);if(c.at)c[who]-=now-c.at;c[who]+=c.inc;c.at=now}
 P.tip=n;P.hint=0;P.t=Date.now();sndFor(n);const g=new Chess(n.fen);let over=null;if(g.isCheckmate())over={r:turnOf(n)==="w"?"0-1":"1-0",why:"checkmate"};else if(g.isStalemate())over={r:"½-½",why:"stalemate"};else if(g.isInsufficientMaterial())over={r:"½-½",why:"not enough material"};else if(+n.fen.split(" ")[4]>=100)over={r:"½-½",why:"50 moves without progress"};
 else if([t.root,...t.path(n)].filter(x=>pos(x.fen)===pos(n.fen)).length>=3)over={r:"½-½",why:"the position repeated three times"};
 render();liveEval(n);if(over)endGame(over);else{save();cpuTurn()}}
async function liveEval(n){const P=S.play;if(!P||!n||!showsAny())return;const show=()=>S.play===P&&S.tab==="play"&&render();
 if(n.par){if(n.par.par&&!n.par.r)await judge(n.par,"live",P.rt);if(S.play!==P)return;await judge(n,"live",P.rt);show()}if(S.play===P&&await evalNode(n,"live"))show()}
async function cpuTurn(){const P=S.play;if(!P||P.over||P.mode!=="cpu"||turnOf(P.tip)===P.side||P.think)return;P.think=true;render();const tip=P.tip,t0=Date.now();await bookP;
 const b=BOOK&&BOOK.get(pos(tip.fen)),bm=b&&tip.ply<10&&S_isStd(tip)?b.m:null;const san=await cpuMove(E,tip.fen,P.elo,bm);await new Promise(r=>setTimeout(r,Math.max(0,450-(Date.now()-t0))));
 P.think=false;if(S.play!==P||P.tip!==tip||P.over){if(S.play===P&&!P.over)cpuTurn();return}if(san)playMove(san);else if(S.tab==="play")render()}
function endGame(o){const P=S.play;if(P.over)return;P.over=o;P.t=Date.now();P.think=false;if(P.clock)P.clock.at=null;snd("end");const N=P.tree.main();
 if(N.length>1){const cm=P.mode==="cpu",cpu=`Computer (${P.elo})`,g={id:P.id,date:Date.now(),w:!cm?"White":P.side==="w"?"You":cpu,b:!cm?"Black":P.side==="b"?"You":cpu,me:cm?P.side:null,r:o.r,why:o.why,fen:P.tree.root.fen,m:N.map(n=>n.san),rt:P.rt,...(cm?{opp:P.elo,rated:!!P.rated}:{})};
  S.games.unshift(g);S.games.splice(80);if(P.rated){S.hist.push({id:P.id,t:g.date,opp:P.elo,s:score1(g)});P.delta=ladder().pts.find(p=>p.e.id===P.id).d;MY_RATING=myRating()}}else P.rated=false;
 save();render()}
function takeBack(){const P=S.play;if(P.over||P.rated||!P.tip.par)return;E.drop("cpu");let n=P.tip.par;if(P.mode==="cpu"&&turnOf(n)!==P.side&&n.par)n=n.par;if(P.mode==="cpu"&&turnOf(n)!==P.side)return;n.kids=[];P.tip=P.tree.cur=n;P.t=Date.now();P.hint=0;save();render();liveEval(n)}
async function hint(){const P=S.play;if(P.over||P.rated)return;P.tree.cur=P.tip;P.hint=Math.min(2,(P.hint||0)+1);await evalNode(P.tip,"live");render()}
setInterval(()=>{const P=S.play;if(!P||!P.clock||!P.clock.at||P.over)return;const c=turnOf(P.tip),left=P.clock[c]-(Date.now()-P.clock.at),el=$("clk"+c);if(el&&S.tab==="play"){el.textContent=fmt(left);el.classList.toggle("low",left<20000)}if(left<=0){P.clock[c]=0;endGame({r:c==="w"?"0-1":"1-0",why:"time"})}},100);

const sw=(id,t,sub)=>`<label class="sw"><span>${t}${sub?`<small>${sub}</small>`:""}</span><input type="checkbox" id="${id}" ${S.set[id]?"checked":""}></label>`;
const switches=()=>`<div><h3>Show during the game</h3>${sw("sMe","Ratings for my moves")}${sw("sOpp","Ratings for the opponent's moves")}${sw("sBar","Evaluation bar")}</div>`;
function setupHtml(bar){const s=S.set,l=LEVELS[s.lv];return`<h2>New game</h2>${seg("mode",[["cpu","Computer"],["friend","Two players"]],s.mode)}
 ${s.mode==="cpu"?`<div class="f"><span>Opponent strength</span>${seg("opp",[["auto","Adapts to me"],["fixed","I choose"]],s.opp)}${s.opp==="auto"?`<small>Next opponent: about ${adaptive()}. It follows your rating and your last results.</small>`:`<label class="f"><span>${l.n} <small>about ${l.elo}</small></span><input type="range" id="lv" min="0" max="${LEVELS.length-1}" value="${s.lv}" aria-label="Computer strength"></label>`}</div>
 ${sw("rated","Rated game",s.rated?`Your rating is ${myRating()}. No hints or take back.`:"Hints and take back allowed. Your rating will not change.")}
 <div class="f"><span>You play</span>${seg("side",[["w","White"],["r","Random"],["b","Black"]],s.side)}</div>${switches()}`:
 `<div class="f"><span>Clock</span>${seg("tc",Object.entries(TC),s.tc)}</div><p class="dim">Moves are not rated during the game, so neither player gets help. Review it together afterwards.</p>`}
 ${bar?"":'<button class="btn pri wide" data-a="start">Start game</button>'}`}
function renderPlay(){const P=S.play;
 if(!P){const n={fen:START},s=S.set;drawBoard(n,{flip:s.mode==="cpu"&&s.side==="b"});drawEval(false);const y=s.mode==="cpu"&&s.side==="b"?"b":"w",o=y==="w"?"b":"w";strip($("sTop"),n,o,s.mode==="cpu"?"Computer":"Black",s.mode==="cpu"?"about "+oppElo():"");strip($("sBot"),n,y,s.mode==="cpu"?"You":"White",s.mode==="cpu"?String(myRating()):"");$("panel").innerHTML=setupHtml(true);$("act").innerHTML='<button class="btn pri" data-a="start">Start game</button>';return}
 const n=P.tree.cur,tip=n===P.tip,ev=n.ev,vis=n.par&&n.r&&showsN(n),arrows=[],marks=[];let bub="";
 if(tip&&P.hint&&ev&&ev.best){if(P.hint>1)arrows.push([ev.best,"#37b8e8"]);else marks.push(ev.best.slice(0,2))}
 const duo=P.mode==="cpu"&&tip&&!P.over&&n.par&&n.par.par&&turnOf(n)===P.side&&n.par.r&&showsN(n.par)?n.par:null;
 if(!duo&&vis&&NOTED.slice(3).includes(n.r.cls)&&n.r.best&&(P.over||turnOf(n.par)===P.side))arrows.push([n.r.best,"#8fc04f"]);
 const mine=!P.over&&tip&&(P.mode==="friend"||turnOf(n)===P.side);
 drawBoard(n,{flip:P.flip,legal:mine,badge:vis?n.r.cls:null,badge2:duo&&duo.to!==n.to&&duo.to!==n.from?[duo.to,duo.r.cls]:null,arrows,marks});drawEval(P.mode==="cpu"&&S.set.sBar?ev||null:false);
 const nm=c=>P.mode==="friend"?[c==="w"?"White":"Black",""]:c===P.side?["You",P.over&&P.delta!=null?`${P.rt+P.delta} (${P.delta>=0?"+":""}${P.delta})`:String(P.rt||myRating())]:["Computer",`about ${P.elo}`];
 const left=c=>P.clock?P.clock[c]-(P.clock.at&&turnOf(P.tip)===c?Date.now()-P.clock.at:0):null,bot=P.flip?"b":"w",top=P.flip?"w":"b";
 for(const[el,c]of[[$("sTop"),top],[$("sBot"),bot]])strip(el,n,c,...nm(c),{clk:left(c),on:P.clock&&turnOf(P.tip)===c&&!P.over,think:P.think&&c!==P.side});
 const nodes=P.tree.main(),op=openingOf(P.tree.path());
 if(P.over){const won=P.over.r==="½-½"?"Draw":P.mode==="friend"?(P.over.r==="1-0"?"White wins":"Black wins"):(P.over.r==="1-0")===(P.side==="w")?"You won":"The computer won";bub=coach(face(),`<p><b>${won}</b> by ${P.over.why}.</p>`.replace("Draw</b> by","Draw</b>:")+(P.delta!=null?`<p>Rating: ${P.rt} to <b>${P.rt+P.delta}</b> (${P.delta>=0?"+":""}${P.delta}). Next opponent: about ${oppElo()}.</p>`:P.mode==="cpu"?"<p>Unrated game. Your rating stays the same.</p>":""))+`<div class="row"><button class="btn pri" data-a="review">Review the game</button><button class="btn" data-a="rematch">Play again</button></div>`;if(vis&&!tip)bub=ratingBubble(n)+bub}
 else if(P.hint&&tip&&ev&&ev.best){const i=ideas(n.fen,ev.best);bub=coach(face(),P.hint>1?`<p><b>Try ${i.san}.</b> ${phrase(i)?`It ${phrase(i)}.`:"It is the engine's first choice."}</p>`:`<p>Look at your ${PN[i.m.piece]} on ${i.m.from}. Tap Hint again to see the move.</p>`)}
 else if(duo)bub=ratingBubble(duo).replace(/<\/div><\/div>$/,vis&&["brilliant","great","mistake","miss","blunder"].includes(n.r.cls)?`<p class="opp">${badgeSvg(n.r.cls,18)}<span>The computer's <b>${n.san}</b>: ${CLS[n.r.cls].n.toLowerCase()}. ${/mistake|miss|blunder/.test(n.r.cls)?"Look for a way to punish it.":""}</span></p></div></div>`:"</div></div>");
 else if(vis)bub=ratingBubble(n);
 else if(P.mode==="cpu"&&n.par&&!n.r&&showsN(n))bub=coach(face(),E.state==="failed"?"<p>The engine could not start in this browser, so moves cannot be rated. Reload the page to try again.</p>":"<p>Looking at that move.</p>");
 else bub=coach(face(),P.mode==="friend"?`<p>${turnOf(n)==="w"?"White":"Black"} to move.</p>`:turnOf(n)===P.side?`<p>Your move.${!n.par&&S.set.sMe?" Each move gets a rating as soon as you play it.":""}</p>`:`<p>${n.par?"The computer is thinking.":"The computer moves first."}</p>`);
 $("panel").innerHTML=`<div class="mv one">${nodes.length?moveBtns(nodes,n,true,showsN):'<i>Moves appear here</i>'}</div>${bub}<p class="dim">${P.mode==="cpu"?(P.rated?"Rated game":"Unrated game"):""}${op?`${P.mode==="cpu"?" · ":""}${esc(op.e)} · ${esc(op.n)}`:""}</p>`;scrollOn();
 act([["pmenu","more","Game"],...(P.over||P.rated?[]:[["undo","undo","Take back",{off:!P.tip.par}],["hint","bulb","Hint",{off:!mine}]]),["prev","prev","Back",{off:!n.par}],["next","next","Forward",{off:!n.kids[0]}]])}

/* ---------- analyse ---------- */
function openAn(tree,o={}){E.drop("an");E.drop("rev");S.an={tree,flip:!!o.flip,view:o.view||"ideas",names:o.names||null,me:o.me||null,gid:o.gid||null,rt:o.rt||myRating()};S.tab="an";save();render();think();$("main").scrollTop=0}
const flipFen=f=>{const p=f.split(" ");p[1]=p[1]==="w"?"b":"w";p[3]="-";return p.join(" ")};
let thinkId=0;
async function think(){const A=S.an;if(!A||A.edit||A.rev)return;const id=++thinkId,n=A.tree.cur;E.drop("an");const ok=()=>id===thinkId&&S.an===A&&S.tab==="an";if(n.st){render();coachAuto();return}
 await evalNode(n,"an");if(!ok())return;render();if(n.par){await judge(n,"an",A.rt);if(!ok())return;render()}
 const g=new Chess(n.fen);if(!g.isGameOver()){if(!g.inCheck())try{const f=flipFen(n.fen);new Chess(f);n.th=await E.search(f,{depth:11,owner:"an"})}catch(e){}if(!ok())return;
  if(n.ev&&n.ev.src!=="cloud"){let last=0;const d=await E.search(n.fen,{depth:18,mpv:3,owner:"an",info:e=>{if(ok()&&e.depth>last&&e.depth>DEPTH){last=e.depth;drawEval(e)}}});if(!ok())return;if(d)n.dv=d}}
 if(n.ev)n.st=strategy(n.fen,n.dv||n.ev,n.th);render();coachAuto()}
function renderAn(){let A=S.an;if(!A)A=S.an={tree:new Tree(),flip:false,view:"ideas"};if(A.edit)return renderEdit();const n=A.tree.cur,ev=n.dv||n.ev,h=A.hl||{};
 const arrows=[...(h.ar||[]).map(u=>[u,h.bad?"#f0913f":"#37b8e8"])];if(!A.hl&&n.r&&NOTED.slice(3).includes(n.r.cls)&&n.r.best)arrows.push([n.r.best,"#8fc04f"]);
 drawBoard(n,{flip:A.flip,legal:!A.rev,badge:n.r&&!A.hl?n.r.cls:null,arrows,marks:h.sq});drawEval(ev||null);
 const nm=A.names||{w:"White",b:"Black"},bot=A.flip?"b":"w",top=A.flip?"w":"b";strip($("sTop"),n,top,nm[top],"");strip($("sBot"),n,bot,nm[bot],"");
 const nodes=A.tree.main(),op=openingOf(A.tree.path());let H="";
 if(A.rev)H=`<h2>Reviewing the game</h2><div class="bar"><i style="width:${A.rev.p*100}%"></i></div><p class="dim">Move ${Math.ceil(A.rev.i/2)} of ${Math.ceil(nodes.length/2)}</p><button class="btn" data-a="stoprev">Stop</button>`;
 else{
  if(n.r)H+=ratingBubble(n);
  H+=`<div class="seg" role="tablist">${[["ideas","Ideas"],["moves","Moves"],["report","Report"]].map(([k,t])=>`<button role="tab" data-a="view" data-v="${k}" aria-selected="${A.view===k}">${t}</button>`).join("")}</div>`;
  H+=A.view==="ideas"?ideasHtml(n):A.view==="moves"?movesHtml(A,nodes,n):reportHtml(A,nodes);
  if(op&&A.view!=="report")H+=`<p class="dim">${esc(op.e)} · ${esc(op.n)}</p>`}
 $("panel").innerHTML=H;if(A.view==="report")graph(A,nodes);
 act([["amenu","plus","Load"],["flip","flip","Flip"],["first","undo","Start",{off:!n.par}],["prev","prev","Back",{off:!n.par}],["next","next","Forward",{off:!n.kids[0]}]])}
let HL=[];const hl=o=>(HL.push(o),HL.length-1);
function planHtml(p,k=""){return`<button class="pl ${k}" data-a="hl" data-v="${hl(p)}"><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p></button>`}
function ideasHtml(n){HL=[];const s=n.st||(n.ev&&strategy(n.fen,n.dv||n.ev,null));if(!s)return E.state==="failed"?`<p>The engine could not start in this browser. Reload the page to try again.</p>`:`<p class="dim">Reading the position.</p>`;
 const t=turnOf(n),order=t==="w"?["w","b"]:["b","w"];
 return`<div><p class="dim">${s.phase}, ${t==="w"?"White":"Black"} to move</p><h2>${esc(s.verdict)}</h2></div>${coachHtml(n)}
 ${s.now.length?`<div>${s.now.map(p=>planHtml(p,p.bad?"bad":"good")).join("")}</div>`:""}
 ${order.map(c=>s.plans[c].length?`<div><div class="sidehd"><span class="${c}k"></span><h2>${c==="w"?"White":"Black"}'s plans</h2></div>${s.plans[c].map(p=>planHtml(p)).join("")}</div>`:"").join("")}
 ${s.cand.length?`<div><h2>Best moves now</h2>${s.cand.map(c=>`<button class="ln" data-a="cand" data-v="${c.u}">${scoreHtml(c.l)}<span><b>${c.san}</b>${c.why?" "+esc(c.why):""}<small>${esc(c.line)}</small></span></button>`).join("")}</div>`:""}`}
function movesHtml(A,nodes,n){const v=n.dv||n.ev,l=v?v.lines:[];return`<div>${l.map(x=>`<button class="ln" data-a="cand" data-v="${x.pv[0]||""}">${scoreHtml(x)}<span>${esc(numbered(n.fen,pvSan(n.fen,x.pv,8)))}</span></button>`).join("")||'<p class="dim">Waiting for the engine.</p>'}${v&&v.depth<90?`<p class="dim">${v.src==="cloud"?"Stockfish, from the Lichess cloud":"Stockfish 18 on this device"}, depth ${v.depth}</p>`:""}</div>
 <div class="mv">${nodes.length?moveBtns(nodes,n):'<span class="dim">Play a move on the board, or load a game.</span>'}</div>${nodes.length?`<div class="row"><button class="btn sm" data-a="copypgn">Copy PGN</button><button class="btn sm" data-a="copyfen">Copy FEN</button></div>`:""}`}
function stats(nodes){const o={w:{a:[],c:{}},b:{a:[],c:{}}};for(const n of nodes)if(n.r){const s=o[n.ply%2===(nodes[0].par.fen.split(" ")[1]==="w"?1:0)?"w":"b"];if(n.r.cls!=="book"&&n.r.cls!=="forced")s.a.push(n.r.acc);else s.a.push(100);s.c[n.r.cls]=(s.c[n.r.cls]||0)+1}return o}
function reportHtml(A,nodes){const done=nodes.length&&nodes.every(n=>n.r);if(!nodes.length)return`<p>Load a game or play moves on the board, then review them here.</p><button class="btn pri wide" data-a="amenu">Load a game</button>`;
 if(!done)return`<p>Rate all ${nodes.length} moves, find the turning points and see where the opening left theory.</p><button class="btn pri wide" data-a="review2">Review the game</button>`;
 const s=stats(nodes),aw=gameAccuracy(s.w.a),ab=gameAccuracy(s.b.a),d=departure(nodes,A.me),nm=A.names||{w:"White",b:"Black"},key=nodes.filter(n=>["brilliant","great","mistake","miss","blunder"].includes(n.r.cls));
 return`<svg id="gr" role="img" aria-label="Evaluation through the game"></svg><div class="acc"><div>${esc(nm.w)}<b>${aw==null?"-":aw.toFixed(1)}</b>accuracy</div><div>${esc(nm.b)}<b>${ab==null?"-":ab.toFixed(1)}</b>accuracy</div></div>
 <table class="cl"><tbody>${Object.keys(CLS).filter(k=>s.w.c[k]||s.b.c[k]).map(k=>`<tr><td>${s.w.c[k]||0}</td><td>${badgeSvg(k,22)}<span>${CLS[k].n}</span></td><td>${s.b.c[k]||0}</td></tr>`).join("")}</tbody></table>
 ${d?`<div><h2>Opening</h2>${depHtml(d,A.me)}</div>`:""}
 ${key.length?`<div><h2>Turning points</h2>${key.map(n=>`<button class="ln" data-n="${reg(n)}"><span>${badgeSvg(n.r.cls,22)}</span><span><b>${numbered(n.par.fen,[n.san])}</b><small>${esc(n.r.txt)}</small></span></button>`).join("")}</div>`:""}
 ${!A.gid?`<div class="f"><span>Save to your games. You played:</span><div class="row"><button class="btn sm" data-a="keep" data-v="w">White</button><button class="btn sm" data-a="keep" data-v="b">Black</button></div></div>`:""}`}
function depHtml(d,me){const who=!d.by?"":me?(d.by===me?"You":"Your opponent"):d.by==="w"?"White":"Black";
 return`<p>${d.name?`<b>${esc(d.name)}</b>. `:""}${d.san?`${who} left known theory on move ${d.no} with ${esc(d.san)}.${d.alts.length?` Known continuations: ${d.alts.map(esc).join(", ")}.`:" The named lines end around here, so this is normal."}`:"The whole game stayed in known theory."}</p>${d.rec?`<button class="btn sm" data-a="line" data-v="${d.rec.l.key}" style="margin-top:8px">Practise ${esc(d.rec.c.name)}: ${esc(d.rec.s)}</button>`:""}`}
function graph(A,nodes){const sv=$("gr");if(!sv)return;const w=sv.clientWidth||340,h=92,pts=[A.tree.root,...nodes].map((n,i,a)=>[i*w/Math.max(1,a.length-1),h-(n.ev&&n.ev.lines[0]?ep(n.ev.lines[0],true,1500):.5)*h,n]);sv.setAttribute("viewBox",`0 0 ${w} ${h}`);const cur=pts.find(p=>p[2]===A.tree.cur);
 sv.innerHTML=`<path fill="#f3f5ef" d="M0 ${h}${pts.map(p=>`L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("")}L${w} ${h}z"/><path stroke="#8a948d" d="M0 ${h/2}H${w}"/>${cur?`<path stroke="#37b8e8" stroke-width="2" d="M${cur[0]} 0V${h}"/>`:""}${pts.filter(p=>p[2].r&&["brilliant","great","mistake","miss","blunder"].includes(p[2].r.cls)).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.500" fill="${CLS[p[2].r.cls].c}" stroke="#1d2320"/>`).join("")}`;
 sv.onpointerdown=e=>{const r=sv.getBoundingClientRect(),i=Math.round((e.clientX-r.left)/r.width*(pts.length-1));go(pts[i][2])}}
/* a finished review is stored with the game, so it opens instantly next time */
const packRv=N=>N.map(n=>{const l=n.ev.lines[0],r=n.r;return[l.cp,l.mate,l.pv[0]||"",l.end||"",...(r?[r.cls,+r.acc.toFixed(1),+r.loss.toFixed(3),+r.eB.toFixed(3),r.txt,r.best||"",r.sc.cp,r.sc.mate,r.sc.end||""]:[])]});
function applyRv(t,rv){const N=[t.root,...t.main()];if(!rv||rv.length!==N.length)return;rv.forEach((x,i)=>{const n=N[i];n.ev={lines:[{cp:x[0],mate:x[1],pv:x[2]?[x[2]]:[],...(x[3]?{end:x[3]}:{})}],depth:1,best:x[2]||null};if(x[4])n.r={cls:x[4],acc:x[5],loss:x[6],eB:x[7],txt:x[8],best:x[9],sc:{cp:x[10],mate:x[11],...(x[12]?{end:x[12]}:{})}}})}
async function review(){const A=S.an;if(!A||A.rev)return;await bookP;E.drop("an");thinkId++;const N=[A.tree.root,...A.tree.main()];A.rev={i:0,p:0};render();
 for(let i=0;i<N.length;i++){await evalNode(N[i],"rev");if(S.an!==A||!A.rev)return;if(i)await judge(N[i],"rev",A.rt);if(S.an!==A||!A.rev)return;if(!N[i].ev||(i&&!N[i].r)){A.rev=null;render();return}A.rev.i=i;A.rev.p=i/N.length;if(S.tab==="an"){A.tree.cur=N[i];render()}}
 A.rev=null;A.view="report";A.tree.cur=N[N.length-1];const g=S.games.find(g=>g.id===A.gid);if(g){const s=stats(N.slice(1));g.acc={w:gameAccuracy(s.w.a),b:gameAccuracy(s.b.a)};g.rv=packRv(N);save()}if(S.tab==="an"){render();$("main").scrollTop=0}snd("ok")}
/* position editor */
function startEdit(){const A=S.an,p={};pieces(new Chess(A.tree.cur.fen)).forEach(x=>p[x.square]=x.color+x.type);const f=A.tree.cur.fen.split(" ");A.edit={p,tool:"wp",turn:f[1],cr:f[2]};render()}
function editFen(e){let r=[];for(let y=8;y;y--){let s="",k=0;for(const f of"abcdefgh"){const p=e.p[f+y];if(!p)k++;else{s+=(k||"")+(p[0]==="w"?p[1].toUpperCase():p[1]);k=0}}r.push(s+(k||""))}const has=(s,p)=>e.p[s]===p;let c="";if(has("e1","wk")){if(e.cr.includes("K")&&has("h1","wr"))c+="K";if(e.cr.includes("Q")&&has("a1","wr"))c+="Q"}if(has("e8","bk")){if(e.cr.includes("k")&&has("h8","br"))c+="k";if(e.cr.includes("q")&&has("a8","br"))c+="q"}return`${r.join("/")} ${e.turn} ${c||"-"} - 0 1`}
function editTap(s){const e=S.an.edit;if(e.tool==="x"||e.p[s]===e.tool)delete e.p[s];else e.p[s]=e.tool;e.err="";render()}
function checkFen(f){const v=ChessLib.validateFen(f);if(!v.ok)return v.error.replace(/^Invalid FEN: /,"").replace(/^./,c=>c.toUpperCase())+".";try{const g=new Chess(f),o=g.turn()==="w"?"b":"w",k=pieces(g).find(p=>p.type==="k"&&p.color===o);if(g.isAttacked(k.square,g.turn()))return`${o==="w"?"White":"Black"} is in check but it is not ${o==="w"?"White":"Black"}'s turn. Change the side to move.`}catch(e){return"This position is not valid."}return""}
function renderEdit(){const A=S.an,e=A.edit,fen=editFen(e);board.setFlip(A.flip);board.set(fen,{anim:false});board.key="edit";drawEval(false);$("sTop").innerHTML=$("sBot").innerHTML="";
 $("panel").innerHTML=`<p class="dim">Pick a piece, then tap squares to place it. Tap again to remove it.</p><div class="pal">${["w","b"].map(c=>"kqrbnp".split("").map(t=>`<button class="${c+t}" data-a="tool" data-v="${c+t}" aria-pressed="${e.tool===c+t}" aria-label="${c==="w"?"White":"Black"} ${PN[t]}"></button>`).join("")+(c==="w"?`<button data-a="tool" data-v="x" aria-pressed="${e.tool==="x"}">Erase</button>`:`<button data-a="clearb">Clear</button>`)).join("")}</div>
 <div class="f"><span>To move</span>${seg("eturn",[["w","White"],["b","Black"]],e.turn)}</div><div class="f"><span>Castling still allowed</span><div class="seg">${[["K","White O-O"],["Q","White O-O-O"],["k","Black O-O"],["q","Black O-O-O"]].map(([k,t])=>`<button data-a="cr" data-v="${k}" aria-pressed="${e.cr.includes(k)}">${t}</button>`).join("")}</div></div>
 ${e.err?`<p role="alert" style="color:#ffab66">${esc(e.err)}</p>`:""}<div class="row"><button class="btn pri" data-a="editok">Analyse this position</button><button class="btn" data-a="editno">Cancel</button></div>`;act([])}
function loadText(t){t=t.trim();if(!t)return"Paste a game or a position first.";if(/^[pnbrqkPNBRQK1-8\/]+\s+[wb]\b/.test(t)){const p=t.split(/\s+/);const f=[p[0],p[1]||"w",p[2]||"-",p[3]||"-",p[4]||"0",p[5]||"1"].join(" "),e=checkFen(f);if(e)return e;closeSheet();openAn(new Tree(new Chess(f).fen()),{flip:p[1]==="b"});return""}
 const g=new Chess();try{g.loadPgn(t)}catch(e){try{g.loadPgn(t.replace(/\{[^}]*\}/g,""))}catch(e2){return"This text could not be read as a PGN or a FEN. Check that it was copied in full."}}
 const h=g.history();if(!h.length)return"No moves were found in this text.";const H=g.getHeaders(),nm=x=>H[x]&&H[x]!=="?"?H[x].slice(0,40):x;const tree=Tree.from({fen:H.FEN,m:h});tree.cur=tree.root;closeSheet();openAn(tree,{names:{w:nm("White"),b:nm("Black")},view:"report"});S.an.res=H.Result;return""}
function pgn(A){const n=A.names||{w:"White",b:"Black"},g=S.games.find(x=>x.id===A.gid),r=((g&&g.r)||A.res||"*").replace("½-½","1/2-1/2"),q=s=>s.replace(/["\\]/g,"");let out=`[White "${q(n.w)}"]\n[Black "${q(n.b)}"]\n[Result "${r}"]\n`;if(A.tree.root.fen!==START)out+=`[SetUp "1"]\n[FEN "${A.tree.root.fen}"]\n`;return out+"\n"+numbered(A.tree.root.fen,A.tree.main().map(x=>x.san)).replace(/\.(?=[^.])/g,". ")+" "+r}
/* coach text from a language model, only if a service is connected */
let coachT=0;
function coachHtml(n){if(!coachAI.cfg)return`<button class="btn wide" data-a="coachset">Connect a coach</button>`;const c=n.co;return`<div class="note"><h3>Coach</h3><p style="white-space:pre-line">${c?esc(c.text||c.err):n.st?"Reading the position.":"Waiting for Stockfish."}</p>${c&&c.err?`<button class="btn sm" data-a="coachgo">Try again</button>`:""}${c&&c.text?`<small>Written by ${esc(coachAI.cfg.n)} from Stockfish's lines. It can be wrong.</small>`:""}</div>`}
/* waits until the player stays on a position, so stepping through a game does not send a request for each move */
function coachAuto(){clearTimeout(coachT);const n=S.an&&S.an.tree.cur;if(!coachAI.cfg||!n||!n.st||n.co||S.an.view!=="ideas"||new Chess(n.fen).isGameOver())return;coachT=setTimeout(()=>S.tab==="an"&&S.an.tree.cur===n&&coachGo(n),1500)}
async function coachGo(n){if(!coachAI.cfg||n.busy)return;n.busy=true;n.co=null;try{const x=await coachAI.read(n.fen,n.st,S.an.rt||myRating(),n.san?`${numbered(n.par.fen,[n.san])}. ${n.r?n.r.txt:""}`:"");n.co={text:x.text}}catch(e){n.co={err:e instanceof TypeError?"The coach could not be reached. Check your connection and the service address.":e.message}}n.busy=false;if(S.tab==="an"&&S.an.tree.cur===n)render()}
function coachSheet(p){const c=coachAI.cfg,k=p||(c&&c.p)||"albert",d=COACHES[k],same=c&&c.p===k;T.cp=k;sheet("Coach",`<p>A language model turns Stockfish's analysis into a short explanation. The key stays in this browser and is never saved to GitHub.</p>${seg("cprov",Object.entries(COACHES).map(([a,b])=>[a,b.n]),k)}
 ${k==="albert"?`<p class="dim">Albert does not accept calls from web pages, so it needs the small relay described in <a href="https://github.com/${REPO.owner}/${REPO.name}/tree/main/relay" target="_blank" rel="noopener">the relay folder</a>. Enter its address and your passphrase.</p>`:d.keys?`<p class="dim">Create a key at <a href="${d.keys}" target="_blank" rel="noopener">${d.n}</a>.</p>`:`<p class="dim">Any service compatible with the OpenAI chat format that accepts calls from web pages.</p>`}
 ${d.url?"":`<label class="f"><span>${k==="albert"?"Relay address":"Service address"}</span><input type="url" id="curl" value="${esc(same?c.url:"")}" placeholder="https://"></label>`}
 <label class="f"><span>${k==="albert"?"Passphrase":"Key"}</span><input type="password" id="ckey" autocomplete="off" value="${esc(same?c.key:"")}"></label><label class="f"><span>Model</span><input type="text" id="cmod" autocapitalize="off" autocorrect="off" value="${esc(same?c.model:d.model)}"></label><p id="cerr" role="alert" class="warn"></p>
 <button class="btn pri wide" data-a="coachsave">Test and connect</button>${c?`<button class="btn wide" data-a="coachoff">Disconnect the coach</button>`:""}`)}
async function coachSave(b){const k=T.cp,d=COACHES[k],cfg={p:k,n:k==="other"?"your service":d.n,url:(d.url||$("curl").value).trim(),key:$("ckey").value.trim(),model:$("cmod").value.trim()},er=t=>{const e=$("cerr");if(e){e.textContent=t;b.disabled=false;b.textContent="Test and connect"}};
 if(!/^https:\/\//.test(cfg.url))return er("The address must start with https://");if(!cfg.key||!cfg.model)return er("Fill in every field.");b.disabled=true;b.textContent="Testing";
 try{if(!await coachAI.say([{role:"user",content:"Reply with the single word ready."}],cfg))throw Error("The service gave an empty answer. Try another model.");coachAI.cfg=cfg;coachAI.cache.clear();closeSheet();if(S.tab==="an"){render();coachAuto()}}catch(e){er(e instanceof TypeError?"The service could not be reached from this page. Check the address.":e.message)}}

/* ---------- openings ---------- */
const T={view:"home",fam:null,q:"",run:null};
const day=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)},GAP=[1,1,3,7,16,35,90];
const lineOf=key=>{for(const c of COURSES)for(const l of c.lines)if(l.key===key)return{...l,side:c.side,course:c};const p=S.prog[key];return p&&p.lib?libLine(p.lib.n,p.lib.m,p.lib.side):null};
function libLine(n,m,side){const t=new Tree(),mv=m.split(" ").map(s=>{const par=t.cur,x=t.add(s),b=BOOK&&BOOK.get(pos(x.fen)),i=ideas(par.fen,s),ph=phrase(i);return{s,n:(ph?ph[0].toUpperCase()+ph.slice(1)+".":"")+(b&&b.n?` ${ph?"This is":"This is"} the ${b.n}.`.replace("the The","The"):"")}});return{key:"lib:"+side+":"+m,name:n,side,moves:mv,lib:{n,m,side}}}
const due=()=>Object.entries(S.prog).filter(([k,p])=>p.due<=day()).sort((a,b)=>a[1].due-b[1].due).map(x=>x[0]);
const st=k=>{const p=S.prog[k];return!p?'<span class="tag">New</span>':p.due<=day()?'<span class="tag go">Review</span>':`<span class="tag">${p.box>=4?"Known":"In "+(p.due-day())+" d"}</span>`};
function grade(k,l,miss){const o=S.prog[k]||{box:0,n:0,miss:0},box=miss?Math.max(0,Math.min(o.box,2)-1):Math.min(6,o.box+1);S.prog[k]={box,due:day()+GAP[box],n:o.n+1,miss:o.miss+miss,t:Date.now(),...(l.lib?{lib:l.lib}:{})};save()}
function runLine(l,mode,queue){T.run={l,mode,i:0,miss:0,bad:0,tree:new Tree(),queue:queue||[],done:false};S.tab="open";$("main").scrollTop=0;render();step()}
function step(){const R=T.run;if(!R)return;if(R.i>=R.l.moves.length){R.done=true;if(R.mode==="drill"){grade(R.l.key,R.l,R.miss);snd("ok")}render();return}const mine=(R.i%2?"b":"w")===R.l.side;if(mine){render();return}
 const i=R.i;setTimeout(()=>{if(T.run!==R||R.i!==i||R.done)return;const n=R.tree.add(R.l.moves[i].s);R.i++;if(S.tab==="open"){sndFor(n);render()}step()},i?620:350)}
function trainMove(a,b,p){const R=T.run,m=R.l.moves[R.i];if(!m||R.done)return render();const g=new Chess(R.tree.cur.fen);let x;try{x=g.move({from:a,to:b,promotion:p})}catch(e){return render()}
 if(x.san===m.s){const n=R.tree.add(m.s);R.i++;R.bad=0;R.msg="";sndFor(n);render();step();return}
 const k=pos(R.tree.cur.fen),alt=(courseIdx().get(k)||[]).find(y=>y.s===x.san&&y.c.side===R.l.side),bk=BOOK&&BOOK.get(k),known=bk&&bk.m.some(y=>y[0]===x.san);
 if(alt||known)R.msg=`${x.san} is also known theory${alt?` (${alt.l.name})`:""}, but this line continues differently.`;else{R.bad++;if(R.mode==="drill")R.miss++;R.msg=`${x.san} is not the move here.`}
 if(alt||known)R.soft=(R.soft||0)+1;snd("no");board.key=null;render();board.shake()}
function renderOpen(){const R=T.run;if(R)return renderRun(R);let H="";
 if(T.view==="home"){const d=due(),n=Object.keys(S.prog).length,order=["italian","e5black","qgd","e4others","caro","london"].map(i=>COURSES.find(c=>c.id===i)).flatMap(c=>c.lines.map(l=>({key:l.key,name:l.name,c:c.name}))),nx=order.find(l=>!S.prog[l.key])||order[0];H=`<div class="hero"><h2>${d.length?`${d.length} line${d.length>1?"s":""} to review today`:n?"Nothing due today":"Learn your first opening"}</h2><p>${d.length?"Play them from memory. Lines you miss come back sooner.":n?`You have trained ${n} line${n>1?"s":""}. Add another below.`:"Start with the Italian Game. Each move comes with the reason behind it."}</p><button class="btn pri" data-a="${d.length?"due":"line"}" data-v="${nx.key}">${d.length?"Start review":n?"Learn "+esc(nx.c+": "+nx.name):"Start the first lesson"}</button></div>
  <div><h2>Starter repertoire</h2><p class="dim">Six openings with a plain reason for every move, checked with Stockfish.</p>${COURSES.map(c=>{const k=c.lines.filter(l=>S.prog[l.key]).length;return`<button class="li" data-a="course" data-v="${c.id}"><span class="pcs1 ${c.side}${c.side==="w"?"n":"n"}"></span><span><b>${c.name}</b><small>As ${c.side==="w"?"White":"Black"} · ${c.first}</small></span><span class="tag ${k===c.lines.length?"go":""}">${k}/${c.lines.length}</span></button>`}).join("")}</div>
  <div class="f"><h2>Opening library</h2><p class="dim">3,865 named lines from the open Lichess database. Study or drill any of them.</p><input type="search" id="libq" placeholder="Search, e.g. Najdorf or B90" value="${esc(T.q)}" aria-label="Search openings"></div><div id="libr">${libHtml()}</div>`;loadLib()}
 else if(T.view==="course"){const c=COURSES.find(c=>c.id===T.c);H=`<button class="btn sm" data-a="home" style="justify-self:start">${I("prev")}All openings</button><div><h2>${c.name}</h2><p class="dim">As ${c.side==="w"?"White":"Black"}. ${c.level}.</p></div><p>${c.blurb}</p><div>${c.plan.map(p=>`<div class="pl"><p style="color:var(--ink)">${p}</p></div>`).join("")}</div><div><h2>Lines</h2>${c.lines.map(l=>`<button class="li" data-a="line" data-v="${l.key}"><span class="g"><b>${l.name}</b><small>${l.why}</small></span>${st(l.key)}</button>`).join("")}</div>`}
 else if(T.view==="fam"){const a=(LIB||[]).map((x,i)=>[x,i]).filter(([x])=>x.n.split(":")[0]===T.fam);H=`<button class="btn sm" data-a="home" style="justify-self:start">${I("prev")}All openings</button><div><h2>${esc(T.fam)}</h2><p class="dim">${a.length} named line${a.length>1?"s":""}, shortest first. The number is Stockfish's score.</p></div><div>${rowsHtml(a.sort((p,q)=>p[0].m.length-q[0].m.length),T.more||40)}</div>`}
 $("main").classList.add("solo");$("panel").innerHTML=H;act([])}
function rowsHtml(a,max){return a.slice(0,max).map(([x,i])=>`<button class="ln" data-a="lib" data-v="${i}">${scoreHtml(x.v>9000?{mate:1}:x.v<-9000?{mate:-1}:{cp:x.v}).replace("M1","M")}<span><b>${esc(T.view==="fam"&&x.n.includes(":")?x.n.split(": ").slice(1).join(": "):x.n)}</b><small>${x.e} · ${esc(numbered(START,x.m.split(" ")))}</small></span></button>`).join("")+(a.length>max?`<button class="btn wide" data-a="more">Show more</button>`:"")}
function libHtml(){if(!LIB)return'<p class="dim">Loading the library.</p>';const q=T.q.trim().toLowerCase();
 if(q){const w=q.split(/\s+/),a=LIB.map((x,i)=>[x,i]).filter(([x])=>{const h=(x.e+" "+x.n).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");return w.every(y=>h.includes(y.normalize("NFD").replace(/[\u0300-\u036f]/g,"")))});return a.length?rowsHtml(a,T.more||40):`<p>No opening matches “${esc(T.q)}”. Try a shorter name or an ECO code.</p>`}
 const f={};LIB.forEach(x=>{const k=x.n.split(":")[0];f[k]=(f[k]||0)+1});return Object.entries(f).sort((a,b)=>b[1]-a[1]).slice(0,T.more||20).map(([k,n])=>`<button class="li" data-a="fam" data-v="${esc(k)}"><span class="g"><b>${esc(k)}</b></span><span class="tag">${n}</span></button>`).join("")+`<button class="btn wide" data-a="more">Show more</button>`}
function renderRun(R){const n=R.tree.cur,l=R.l,mine=!R.done&&(R.i%2?"b":"w")===l.side,m=l.moves[R.i],learn=R.mode==="learn",show=learn||R.bad>=2||R.soft>=2,arrows=[];
 if(mine&&show){const x=ideas(n.fen,m.s).m;if(x)arrows.push([x.from+x.to,"#8fc04f"])}
 drawBoard(n,{flip:l.side==="b",legal:mine,arrows});drawEval(false);const bot=l.side,top=bot==="w"?"b":"w";strip($("sTop"),n,top,top==="w"?"White":"Black","");strip($("sBot"),n,bot,"You",bot==="w"?"White":"Black");
 const prev=R.i?l.moves[R.i-1]:null,prevOpp=prev&&((R.i-1)%2?"b":"w")!==l.side,who=l.side==="w"?"Black":"White";let b="";
 if(R.done)b=coach(R.mode==="drill"&&!R.miss?face("best"):face(),learn?`<p><b>End of the line.</b> ${esc(prev.n)}</p><p>Now play it from memory.</p>`:R.miss?`<p><b>${R.miss} miss${R.miss>1?"es":""}.</b> This line comes back tomorrow.</p>`:`<p><b>No mistakes.</b> Next review in ${GAP[S.prog[l.key].box]} day${GAP[S.prog[l.key].box]>1?"s":""}.</p>`);
 else{const opp=prevOpp?`<p><b>${who} played ${prev.s}.</b> ${esc(prev.n)}</p>`:"";
  b=coach(face(),`${R.msg?`<p><b>${esc(R.msg)}</b></p>`:opp}${mine?learn?`<p><b>Play ${m.s}.</b> ${esc(m.n)}</p>`:R.bad?`<p>${R.bad>1?`The move is <b>${m.s}</b>. `:"Hint: "}${esc(m.n)||"Follow the arrow."}</p>`:"<p>Your move. What comes next?</p>":prev&&!prevOpp?`<p>${esc(prev.n)}</p>`:"<p>Watch the first move.</p>"}`)}
 $("panel").innerHTML=`<div class="bar" aria-hidden="true"><i style="width:${R.i/l.moves.length*100}%"></i></div>${b}${R.done?`<div class="row">${learn?`<button class="btn pri" data-a="drill">Play from memory</button>`:R.queue.length?`<button class="btn pri" data-a="nextq">Next line (${R.queue.length})</button>`:`<button class="btn pri" data-a="again">Practise again</button>`}<button class="btn" data-a="playon">Play on vs computer</button><button class="btn" data-a="anline">Analyse</button></div>`:""}<p class="dim">${esc((l.course?l.course.name+": ":"")+l.name)} · ${learn?"lesson":"from memory"}</p>`;
 act([["quit","x","Close"],[learn?"drill":"learn",learn?"bulb":"book",learn?"Recall":"Lesson"],["again","redo","Restart"],["rback","prev","Back",{off:!R.i||R.mode==="drill"}],["rnext","next",learn?"Next":"Show",{pri:mine,off:R.done||!mine}]])}
function rback(){const R=T.run;R.done=false;do{if(!R.i)break;R.i--;R.tree.cur=R.tree.cur.par}while(R.i&&(R.i%2?"b":"w")!==R.l.side);R.msg="";render();step()}
function rnext(){const R=T.run,m=R.l.moves[R.i];if(R.mode==="drill"){R.miss++;R.bad=2;R.msg="";render();return}const n=R.tree.add(m.s);R.i++;R.msg="";sndFor(n);render();step()}

/* ---------- games ---------- */
function gameNodes(g){return Tree.from(g).main()}
let RG="all";
function ratingHtml(){const L=ladder(),g=L.pts.filter(p=>p.e.set==null);if(!g.length)return`<div class="note"><h2>Your rating: ${L.r}</h2><p>Play rated games against the computer to see it move. You can set the starting value in Settings.</p></div>`;
 const c=[1,.5,0].map(v=>g.filter(p=>p.e.s===v).length),best=Math.max(...g.map(p=>p.r)),l10=g.slice(-10).reduce((a,p)=>a+p.d,0);
 return`<div class="rate"><p>Your rating</p><b>${L.r}</b><p class="dim">${l10>=0?"+":""}${l10} over ${g.length>=10?"the last 10 rated games":`${g.length} rated game${g.length>1?"s":""}`} · best ${best}</p>${seg("rg",[["all","All"],["90","90 days"],["30","30 days"]],RG)}<svg id="rg" role="img" aria-label="Rating after each rated game"></svg><p id="rgt" class="dim" aria-live="polite"></p><p>${c[0]} won, ${c[1]} drawn, ${c[2]} lost</p></div>`}
function ratingGraph(){const v=$("rg");if(!v)return;const L=ladder().pts,from=RG==="all"?0:Date.now()-RG*864e5,f=L.filter(p=>p.t>=from),i0=L.length-f.length,first=i0?L[i0-1].r:f[0]&&f[0].e.set==null?f[0].r-f[0].d:null;
 const P=(first!=null?[{r:first,start:1}]:[]).concat(f),w=v.clientWidth||340,h=150,R=42,top=10,bot=h-10;v.setAttribute("viewBox",`0 0 ${w} ${h}`);if(P.length<2){v.innerHTML=`<text x="0" y="${h/2}" class="ax">No rated games in this period</text>`;$("rgt").textContent="";return}
 const lo=Math.min(...P.map(p=>p.r)),hi=Math.max(...P.map(p=>p.r)),st=[10,20,50,100,200,500].find(x=>(hi-lo)/x<=3)||1000,a=Math.floor((lo-4)/st)*st,b=Math.max(a+st,Math.ceil((hi+4)/st)*st),X=i=>6+i*(w-R-12)/(P.length-1),Y=r=>bot-(r-a)/(b-a)*(bot-top);
 let H="";for(let y=a;y<=b;y+=st)H+=`<path class="gl" d="M0 ${Y(y)}H${w-R}"/><text class="ax" x="${w}" y="${Y(y)+4}" text-anchor="end">${y}</text>`;
 H+=`<path class="rl" d="M${P.map((p,i)=>X(i).toFixed(1)+" "+Y(p.r).toFixed(1)).join("L")}"/><g id="rgc"></g>`;v.innerHTML=H;
 const pick=i=>{const p=P[i];$("rgc").innerHTML=`<path class="cx" d="M${X(i)} ${top}V${bot}"/><circle cx="${X(i)}" cy="${Y(p.r)}" r="5"/>`;$("rgt").textContent=p.start?`Before: ${p.r}`:`${new Date(p.t).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}: ${p.r}${p.e.set!=null?", set by hand":` (${p.d>=0?"+":""}${p.d}), ${p.e.s===1?"won against":p.e.s?"drew with":"lost to"} ${p.e.opp}`}`};
 pick(P.length-1);const at=e=>{const x=v.getBoundingClientRect();pick(Math.max(0,Math.min(P.length-1,Math.round((e.clientX-x.left-6)/(w-R-12)*(P.length-1)))))};v.onpointermove=at;v.onpointerdown=at}
const syncBox=()=>remote.token&&sync.st!=="denied"?"":`<div class="note"><h3>${sync.st==="denied"?"Saving to GitHub stopped":"Your progress is on this device only"}</h3><p>${sync.st==="denied"?"GitHub refused the token. It may have expired.":"Connect GitHub once per device to keep it in your repository and find it everywhere."}</p><button class="btn sm pri" data-a="syncset">Set up saving</button></div>`;
function renderGames(){const G=S.games;$("main").classList.add("solo");act([]);
 if(!G.length){$("panel").innerHTML=ratingHtml()+syncBox()+`<div class="hero" style="margin-top:0"><h2>Your games will appear here</h2><p>Finish a game against the computer, or load one you played elsewhere. You will see your accuracy and where you left opening theory.</p><div class="row"><button class="btn pri" data-a="goplay">Play a game</button><button class="btn" data-a="amenu">Load a PGN</button></div></div>`;ratingGraph();return}
 const D=G.filter(g=>(g.fen||START)===START).map(g=>({g,d:departure(gameNodes(g),g.me)})).filter(x=>x.d&&x.d.san),mine=D.filter(x=>x.g.me&&x.d.by===x.g.me&&x.d.alts.length);
 const dl=Object.fromEntries(ladder().pts.map(p=>[p.e.id,p.d]));
 $("panel").innerHTML=ratingHtml()+syncBox()+`<div><h2>Opening feedback</h2>${!BOOK?'<p class="dim">Loading the opening book.</p>':mine.length?`<p>You left theory before your opponent in ${mine.length} of ${D.filter(x=>x.g.me).length} games. These are the moves to look at.</p>${mine.slice(0,6).map(({g,d})=>`<div class="pl"><h3>${esc(d.name||"Unusual start")}</h3><p>Move ${d.no}: you played ${esc(d.san)}. ${d.rec?`Your repertoire says ${esc(d.rec.s)}.`:`Known moves: ${d.alts.map(esc).join(", ")}.`}</p><div class="row" style="margin-top:6px"><button class="btn sm" data-a="gopen" data-v="${g.id}" data-p="${d.ply}">See the position</button>${d.rec?`<button class="btn sm pri" data-a="line" data-v="${d.rec.l.key}">Practise the line</button>`:""}</div></div>`).join("")}`:"<p>You have not left known theory first in any saved game so far.</p>"}</div>
 <div><h2>Games</h2>${G.map(g=>{const op=openingOf(gameNodes(g)),win=g.me?g.r==="½-½"?"Draw":(g.r==="1-0")===(g.me==="w")?"Won":"Lost":g.r;return`<button class="li" data-a="gopen" data-v="${g.id}"><span class="tag ${win==="Won"?"go":""}" style="width:54px;text-align:center">${win}</span><span><b>${esc(g.w)} vs ${esc(g.b)}</b><small>${op?esc(op.n)+" · ":""}${Math.ceil(g.m.length/2)} move${g.m.length>2?"s":""} · ${new Date(g.date).toLocaleDateString(undefined,{day:"numeric",month:"short"})}${dl[g.id]!=null?` · rating ${dl[g.id]>=0?"+":""}${dl[g.id]}`:g.opp?" · unrated":""}</small></span>${g.acc&&g.me&&g.acc[g.me]!=null?`<span class="tag">${g.acc[g.me].toFixed(0)}%</span>`:""}</button>`}).join("")}</div><button class="btn wide" data-a="amenu">Load a PGN</button>`;ratingGraph()}
function openGame(id,ply){const g=S.games.find(g=>g.id===id);if(!g)return;const t=Tree.from(g);applyRv(t,g.rv);t.cur=ply!=null?(t.main()[ply-1]||t.root):t.root;openAn(t,{names:{w:g.w,b:g.b},me:g.me,gid:g.id,rt:g.rt,flip:g.me==="b",view:ply!=null?"ideas":"report"})}

/* ---------- controls ---------- */
function onMove(a,b,p){if(S.tab==="play")return playMove({from:a,to:b,promotion:p});if(S.tab==="open")return trainMove(a,b,p);const A=S.an,n=A.tree.add({from:a,to:b,promotion:p});A.hl=null;sndFor(n);save();render();think()}
function go(n){if(!n)return;if(S.tab==="play"){S.play.tree.cur=n;render()}else if(S.tab==="an"){S.an.tree.cur=n;S.an.hl=null;save();render();think()}}
const tree=()=>S.tab==="play"?S.play&&S.play.tree:S.tab==="an"?S.an.tree:null;
async function copy(t,b){try{await navigator.clipboard.writeText(t);b.textContent="Copied"}catch(e){sheet("Copy this text",`<textarea readonly id="cp">${esc(t)}</textarea>`);$("cp").select()}}
const ACT={
 close:closeSheet,start(){guard(()=>{closeSheet();newGame()})},leave(){closeSheet();const P=S.play;endGame({r:P.side==="w"?"0-1":"1-0",why:"resignation"});const f=T.then;T.then=null;f&&f()},opp:v=>{S.set.opp=v;setupRefresh()},
 rg:v=>{RG=v;const y=$("main").scrollTop;render();$("main").scrollTop=y},coachset:()=>coachSheet(),cprov:v=>coachSheet(v),coachsave:(v,b)=>coachSave(b),coachoff(){coachAI.cfg=null;closeSheet();render()},coachgo(){coachGo(S.an.tree.cur);render()},syncset:()=>syncSheet(),syncnow(){doSync()},syncoff(){remote.token="";status("local");closeSheet();render()},
 mode:v=>{S.set.mode=v;setupRefresh()},side:v=>{S.set.side=v;setupRefresh()},tc:v=>{S.set.tc=v;setupRefresh()},
 rematch(){sheetSetup()},undo:takeBack,hint,prev(){const t=tree();if(t&&t.cur.par)go(t.cur.par)},next(){const t=tree();if(t&&t.cur.kids[0]){const n=t.cur.kids[0];sndFor(n);go(n)}},
 first(){go(tree().root)},flip(){S.an.flip=!S.an.flip;save();render()},pflip(){S.play.flip=!S.play.flip;closeSheet();render()},
 pmenu(){const P=S.play;sheet("Game",`<button class="btn wide" data-a="pflip">Turn the board</button>${P.over?"":`<button class="btn wide" data-a="resign">Resign</button>${P.mode==="friend"?`<button class="btn wide" data-a="draw">Agree a draw</button>`:""}`}${P.rated&&!P.over?"":`<button class="btn wide" data-a="anplay">Analyse this position</button>`}<button class="btn wide pri" data-a="rematch">New game</button>${P.mode==="cpu"?switches():""}`)},
 resign(){closeSheet();const P=S.play,c=P.mode==="friend"?turnOf(P.tip):P.side;endGame({r:c==="w"?"0-1":"1-0",why:"resignation"})},draw(){closeSheet();endGame({r:"½-½",why:"agreement"})},
 anplay(){closeSheet();const P=S.play,t=Tree.from(P.tree.pack()),k=P.tree.cur.ply;t.cur=k?t.main()[k-1]:t.root;openAn(t,{flip:P.flip,me:P.mode==="cpu"?P.side:null})},
 review(){const g=S.play.id;if(S.games.some(x=>x.id===g)){openGame(g);review()}else ACT.anplay()},review2:review,stoprev(){S.an.rev=null;E.drop("rev");render();think()},
 view:v=>{S.an.view=v;save();render()},hl:v=>{const h=HL[v];S.an.hl=S.an.hl===h?null:h;const y=$("panel");render();$("main").scrollTo({top:0,behavior:"smooth"})},
 cand:v=>{if(!v)return;onMove(v.slice(0,2),v.slice(2,4),v[4])},copypgn:(v,b)=>copy(pgn(S.an),b),copyfen:(v,b)=>copy(S.an.tree.cur.fen,b),
 keep:v=>{const A=S.an,N=A.tree.main(),nm=A.names||{w:"White",b:"Black"},id="g"+Date.now().toString(36),s=stats(N);A.me=v;A.gid=id;const last=new Chess(N[N.length-1].fen);const r=(A.res&&A.res!=="*"?A.res:last.isCheckmate()?(last.turn()==="w"?"0-1":"1-0"):"*").replace("1/2-1/2","½-½");S.games.unshift({id,date:Date.now(),w:nm.w,b:nm.b,me:v,r,why:"",fen:A.tree.root.fen,m:N.map(n=>n.san),acc:{w:gameAccuracy(s.w.a),b:gameAccuracy(s.b.a)},rv:packRv([A.tree.root,...N])});save();render()},
 amenu(){sheet("Load a position or game",`<label class="f"><span>Paste a PGN or a FEN</span><textarea id="ptxt" spellcheck="false" placeholder="1. e4 e5 2. Nf3 ...">${esc(S.draft)}</textarea></label><p id="perr" role="alert" style="color:#ffab66"></p><button class="btn pri wide" data-a="loadtxt">Load</button><div class="row"><button class="btn" data-a="edit">Set up the board</button><button class="btn" data-a="fresh">Starting position</button></div>`)},
 loadtxt(){const e=loadText($("ptxt").value);if(e)$("perr").textContent=e;else{S.draft="";save()}},edit(){closeSheet();if(!S.an)S.an={tree:new Tree(),flip:false,view:"ideas"};S.tab="an";E.drop("an");startEdit()},fresh(){closeSheet();openAn(new Tree())},
 tool:v=>{S.an.edit.tool=v;render()},clearb(){S.an.edit.p={};render()},eturn:v=>{S.an.edit.turn=v;render()},cr:v=>{const e=S.an.edit;e.cr=e.cr.includes(v)?e.cr.replace(v,""):e.cr.replace("-","")+v;render()},
 editok(){const e=S.an.edit,f=editFen(e),x=checkFen(f);if(x){e.err=x;render();return}openAn(new Tree(new Chess(f).fen()),{flip:S.an.flip})},editno(){S.an.edit=null;board.key=null;render();think()},
 home(){T.view="home";T.more=0;render();$("main").scrollTop=T.y||0},course:v=>{T.y=$("main").scrollTop;T.view="course";T.c=v;render();$("main").scrollTop=0},fam:v=>{T.y=$("main").scrollTop;T.view="fam";T.fam=v;T.more=0;render();$("main").scrollTop=0},more(){T.more=(T.more||(T.view==="fam"||T.q?40:20))+60;if(T.view==="home")$("libr").innerHTML=libHtml();else render()},
 line:v=>{const l=lineOf(v);if(l)runLine(l,S.prog[v]?"drill":"learn")},due(){const q=due();const l=lineOf(q.shift());if(l)runLine(l,"drill",q)},nextq(){const q=T.run.queue;const l=lineOf(q.shift());l?runLine(l,"drill",q):ACT.quit()},
 lib:v=>{const x=LIB[v],b=/Defen[cs]e|Defended|Declined|Accepted|Countergambit/.test(x.n.split(":")[0])&&!/Gambit Accepted.*Attack/.test(x.n)?"b":"w";sheet(esc(x.n),`<p>${esc(numbered(START,x.m.split(" ")))}</p><p class="dim">${x.e} · ${x.v>40?"better for White":x.v<-40?"better for Black":"about equal"} (${score({cp:x.v})})</p><div class="f"><span>Train as</span>${seg("lside",[["w","White"],["b","Black"]],T.ls=b)}</div><div class="row"><button class="btn pri" data-a="lrun" data-v="learn">Learn it</button><button class="btn" data-a="lrun" data-v="drill">Test me</button></div><button class="btn wide" data-a="lan">Open in analysis</button>`);T.lib=x},
 lside:(v,b)=>{T.ls=v;for(const x of b.parentNode.children)x.setAttribute("aria-pressed",x===b)},async lrun(v){await bookP;closeSheet();runLine(libLine(T.lib.n,T.lib.m,T.ls),v)},lan(){closeSheet();const t=Tree.from({m:T.lib.m.split(" ")});openAn(t,{flip:T.ls==="b"})},
 quit(){T.run=null;render()},learn(){runLine(T.run.l,"learn",T.run.queue)},drill(){runLine(T.run.l,"drill",T.run.queue)},again(){runLine(T.run.l,T.run.mode,T.run.queue)},rback,rnext,
 playon(){const l=T.run.l;guard(()=>{T.run=null;newGame({mode:"cpu",side:l.side,moves:l.moves.map(m=>m.s)})})},anline(){const l=T.run.l;T.run=null;openAn(Tree.from({m:l.moves.map(m=>m.s)}),{flip:l.side==="b"})},
 gopen:(v,b)=>openGame(v,b.dataset.p!=null?+b.dataset.p:null),goplay(){S.tab="play";render()},pset:v=>{S.set.pieces=v;applySet();save("set");settings()},theme:v=>{S.set.theme=v;applySet();save("set");settings()}};
const setupRefresh=()=>{save("set");if($("dlg").open)sheetSetup();else render()},sheetSetup=()=>sheet("Play",setupHtml().replace("<h2>New game</h2>",""));
function settings(){const s=S.set,C={green:["#ecefd4","#6b9851"],walnut:["#efdcbd","#a9764b"],blue:["#e4eaf0","#5c86ad"],slate:["#dcdfdd","#7d8783"]};sheet("Settings",`<label class="f"><span>Your rating</span><input type="number" id="rat" min="100" max="2900" step="10" inputmode="numeric" value="${myRating()}"><small>It moves after each rated game. Change it here only to correct it. Move ratings adapt to it.</small></label>${switches()}<div class="f"><span>Board</span><div class="sws">${Object.entries(C).map(([k,c])=>`<button data-a="theme" data-v="${k}" aria-pressed="${s.theme===k}" aria-label="${k} board" style="background:repeating-conic-gradient(${c[1]} 0 25%,${c[0]} 0 50%) 0 0/50% 50%"></button>`).join("")}</div></div><div class="f"><span>Pieces</span>${seg("pset",[["modern","Modern"],["rounded","Rounded"],["classic","Classic"]],s.pieces)}</div><label class="sw">Sounds<input type="checkbox" id="snd" ${s.sound?"checked":""}></label><div class="f"><span>Saving</span><small id="syst">${syncText()}</small><button class="btn sm" data-a="syncset">${remote.token?"Change or remove the token":"Save to GitHub and sync devices"}</button></div><div class="f"><span>Coach</span><small>${coachAI.cfg?`Connected to ${esc(coachAI.cfg.n)}, model ${esc(coachAI.cfg.model)}`:"Not connected"}</small><button class="btn sm" data-a="coachset">${coachAI.cfg?"Change the coach":"Connect a coach"}</button></div>
 <div class="f"><span>How moves are rated</span><small>Stockfish scores your move and its own first choice at the same depth. Expected points lost: best 0, excellent up to 0.02, good up to 0.05, inaccuracy up to 0.10, mistake up to 0.20, blunder above. These are the cutoffs Chess.com publishes. Its rating curve is not public, so results can differ slightly.</small></div>
 <div class="f"><span>Credits</span><small>Engine: <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">Stockfish.js 18</a> (GPLv3), with evaluations from the <a href="https://lichess.org/api" target="_blank" rel="noopener">Lichess cloud</a> for known positions. Openings: <a href="https://github.com/lichess-org/chess-openings" target="_blank" rel="noopener">lichess-org/chess-openings</a> (CC0). Rules: <a href="https://github.com/jhlywa/chess.js" target="_blank" rel="noopener">chess.js</a> (BSD). Pieces: Staunty and Tatiana by sadsnake1 (CC BY-NC-SA 4.0, non-commercial use), Classic by Colin M.L. Burnett (GPLv2+). Not affiliated with Chess.com or Lichess.</small></div>`)}
function applySet(){document.documentElement.dataset.board=S.set.theme;document.documentElement.dataset.pieces=S.set.pieces;MY_RATING=myRating()}
function syncSheet(){sheet("Save to GitHub",`<p>Your progress is kept in this site's repository. A GitHub token lets this browser write there. Anyone can read the saved games and rating, but only you can change them.</p><ol><li><a href="https://github.com/settings/personal-access-tokens/new?name=Chess+companion&description=Saves+chess+progress&target_name=${REPO.owner}&expires_in=366&contents=write" target="_blank" rel="noopener">Open this GitHub page</a>. The form is already filled in.</li><li>Under Repository access, choose Only select repositories, then ${REPO.name}.</li><li>Generate the token and paste it below. Let your password manager keep it, then use it on your other devices.</li></ol>
 <form id="tokf"><input type="text" name="username" autocomplete="username" value="${REPO.name}" readonly hidden><label class="f"><span>Token</span><input type="password" id="tok" name="password" autocomplete="current-password" placeholder="github_pat_..."></label><p id="tokerr" role="alert" class="warn"></p><button class="btn pri wide">Save and sync</button></form>${remote.token?`<button class="btn wide" data-a="syncoff">Remove the token from this device</button>`:""}`)}
document.addEventListener("submit",async e=>{e.preventDefault();if(e.target.id!=="tokf")return;const v=$("tok").value.trim(),b=e.target.querySelector("button"),old=remote.token;if(!v)return;b.disabled=true;b.textContent="Checking";while(busy)await new Promise(z=>setTimeout(z,100));remote.token=v;S.setT=S.setT||Date.now();
 try{const{sha,data}=await remote.pull();adopt(data);await remote.push(shared(),sha);status("ok");closeSheet();render()}catch(x){remote.token=old;status(old?"offline":"local");const el=$("tokerr");if(el){el.textContent=x.status?"GitHub refused this token. Check that it covers "+REPO.name+" with Contents set to Read and write.":"GitHub could not be reached. Check your connection.";b.disabled=false;b.textContent="Save and sync"}}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-a],[data-n],[data-tab]");if(!b||b.disabled)return;if(b.dataset.tab){const t=b.dataset.tab;if(t==="open"&&S.tab==="open"){T.run=null;T.view="home"}S.tab=t;save();render();$("main").scrollTop=0;if(t==="an")think();if(t==="play")cpuTurn();return}
 if(b.dataset.n!=null)return go(NR[b.dataset.n]);const f=ACT[b.dataset.a];f&&f(b.dataset.v,b)});
document.addEventListener("input",e=>{const t=e.target;if(t.id==="lv"){S.set.lv=+t.value;const l=LEVELS[t.value];t.previousElementSibling.innerHTML=`${l.n} <small>about ${l.elo}</small>`;save("set")}
 if(t.id==="libq"){T.q=t.value;T.more=0;$("libr").innerHTML=libHtml()}if(t.id==="ptxt"){S.draft=t.value.slice(0,60000);save()}});
document.addEventListener("change",e=>{const t=e.target;if(["sMe","sOpp","sBar","rated"].includes(t.id)){S.set[t.id]=t.checked;save("set");if(t.id==="rated")setupRefresh();else if(S.tab==="play"){render();if(S.play)liveEval(S.play.tip)}}if(t.id==="rat"){const v=Math.round(+t.value);if(v>=100&&v<=2900&&v!==myRating()){const now=Date.now();S.hist.push({id:"s"+now.toString(36),t:now,set:v});MY_RATING=v;save()}else t.value=myRating()}if(t.id==="snd"){S.set.sound=t.checked;save("set");snd("move")}if(t.id==="lv"&&!$("dlg").open)render()});
$("dlg").addEventListener("click",e=>{if(e.target===$("dlg"))closeSheet()});
document.addEventListener("keydown",e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$("dlg").open)return;if(e.key==="ArrowLeft")S.tab==="open"?T.run&&T.run.i&&T.run.mode==="learn"&&rback():tree()&&ACT.prev();if(e.key==="ArrowRight")S.tab==="open"?0:tree()&&ACT.next()});
$("gear").innerHTML=I("gear");$("gear").onclick=settings;
E.onstate=s=>{paintStatus();if(s==="failed"&&S.tab!=="open")render()};
function render(){NR=[];const t=S.tab;$("tabs").innerHTML=[["play","play","Play"],["an","an","Analyse"],["open","book","Openings"],["games","list","Games"]].map(([k,i,n])=>`<button data-tab="${k}" ${k===t?'aria-current="page"':""}>${I(i)}${n}</button>`).join("");
 const solo=t==="games"||(t==="open"&&!T.run);$("stage").hidden=solo;$("main").classList.toggle("solo",solo);
 t==="play"?renderPlay():t==="an"?renderAn():t==="open"?renderOpen():renderGames()}
function boot(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}try{restore(o)}catch(e){console.warn(e)}applySet();render();E.load();doSync();
 if(S.tab==="an")think();if(S.tab==="play"&&S.play){liveEval(S.play.tip);cpuTurn()}}
document.addEventListener("visibilitychange",()=>{if(document.hidden){store();if(remote.token)doSync()}else if(Date.now()-sync.at>20000)doSync()});
boot();
if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
}
