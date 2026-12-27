/* Chess companion: screens, games, analysis and training. */
{
const $=id=>document.getElementById(id),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const Chess=ChessLib.Chess,START=ChessLib.DEFAULT_POSITION,E=new Engine(),pos=f=>f.split(" ").slice(0,4).join(" ");
const IC={play:'<path d="M12 3.500a3 3 0 0 1 1.800 5.400c.3 3 1.200 4.600 3.200 6.100H7c2-1.500 2.900-3.100 3.200-6.100A3 3 0 0 1 12 3.500zM5.500 20.500v-2.500h13v2.500z"/>',an:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M8 12l2-2.500 1.800 1.500L13.500 8.500"/>',book:'<path d="M12 6c-2-1.600-5-2-8-1.500v13c3-.5 6-.1 8 1.500 2-1.600 5-2 8-1.500v-13c-3-.5-6-.1-8 1.500zM12 6v13"/>',list:'<path d="M4 6h16M4 12h16M4 18h10"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2.500"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',ask:'<path d="M4 5h16v11H11l-4.500 4V16H4z"/><path d="M8.500 9h7M8.500 12h4.500"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/>',prev:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',undo:'<path d="M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-4"/>',bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500.9 1.200.9 2.100h5.200c0-.9.300-1.600.9-2.100A6 6 0 0 0 12 3z"/>',flip:'<path d="M7 4v14M3.500 14.500L7 18l3.500-3.500M17 20V6M13.500 9.500L17 6l3.500 3.500"/>',more:'<path d="M5 7h14M5 12h14M5 17h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',flag:'<path d="M6 21V4h11l-2.500 4L17 12H6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>',redo:'<path d="M20 11a8 8 0 1 0-2.300 6.300M20 5v6h-6"/>'};
const I=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- state and storage ---------- */
const DEF={theme:"green",look:"auto",pieces:"modern",sound:true,sMe:true,sOpp:true,sBar:true,opp:"auto",rated:true,lv:2,side:"w",mode:"cpu",tc:"0"};
let S={set:{...DEF},setT:0,prog:{},games:[],hist:[],tab:"play",play:null,an:null,draft:""};
const KEY="chess-companion-v2",remote=new Remote(),cloud=new Cloud(),coachAI=new Coach();let saveT=0;
class Tree{
 constructor(fen=START){this.root={fen,kids:[],ply:0};this.cur=this.root}
 add(mv,at=this.cur){const g=new Chess(at.fen);let m;try{m=g.move(mv)}catch(e){return null}
  let n=at.kids.find(k=>k.san===m.san);if(!n){n={san:m.san,from:m.from,to:m.to,promo:m.promotion,piece:m.piece,cap:m.captured,fen:g.fen(),kids:[],par:at,ply:at.ply+1};at.kids.push(n)}return this.cur=n}
 main(){const r=[];let n=this.root;while((n=n.kids[0])&&!n.alt)r.push(n);return r}
 path(n=this.cur){const r=[];while(n.par){r.unshift(n);n=n.par}return r}
 static from(o){const t=new Tree(o.fen||START);for(const s of o.m||[])if(!t.add(s))break;return t}
 pack(){return{fen:this.root.fen,m:this.main().map(n=>n.san)}}}
const packPlay=P=>P&&P.tree?{...P,tree:P.tree.pack(),tip:undefined,think:undefined,hint:undefined}:null;
const unpackPlay=o=>{const t=Tree.from(o.tree),P={...o,tree:t,tip:t.cur};if(P.clock)P.clock.at=null;if(P.mode==="cpu"&&!P.over&&!(P.cal>2)){P.elo=human(P.cal?P.elo:between(WORTH,P.elo));P.cal=3}return P};
const shared=()=>JSON.parse(JSON.stringify({v:1,setT:S.setT,set:S.set,prog:S.prog,games:S.games,hist:S.hist,play:live(S.play)?null:packPlay(S.play)}));
/* an online game under way belongs to this device only */
const live=P=>!!P&&P.mode==="online"&&!P.over,vs=P=>P.mode!=="friend";
function snapshot(){const A=S.an;return{...shared(),play:packPlay(S.play),tab:S.tab,draft:S.draft,an:A?{tv:2,flip:A.flip,view:A.view,names:A.names,me:A.me,gid:A.gid,rt:A.rt,sum:A.sum&&A.sum.txt?{txt:A.sum.txt,ai:A.sum.ai}:null,tree:A.tree.pack(),at:A.tree.path().every((n,i,a)=>(i?a[i-1]:A.tree.root).kids[0]===n)?A.tree.cur.ply:0}:null}}
const slot=()=>remote.user?KEY+":"+remote.user.slug:KEY;
function store(){try{localStorage.setItem(slot(),JSON.stringify(snapshot()))}catch(e){}}
/* save() keeps things on this device at once and in the repository a few seconds later. save("set") marks a settings change. */
function save(k){if(k==="set")S.setT=Date.now();clearTimeout(saveT);saveT=setTimeout(()=>{store();later()},300)}
function restore(o){if(!o)return;Object.assign(S.set,o.set);S.setT=o.setT||0;S.prog=o.prog||{};S.games=o.games||[];S.hist=o.hist||[];S.tab=o.tab||"play";S.draft=o.draft||"";if(o.play&&o.play.tree)S.play=unpackPlay(o.play);
 if(o.an){const t=Tree.from(o.an.tree),m=t.main();t.cur=o.an.at?m[o.an.at-1]||t.root:t.root;const g=S.games.find(x=>x.id===o.an.gid);if(g)applyRv(t,g.rs===6&&g.rv,g.tv!==2);S.an={...o.an,sum:o.an.tv===2?o.an.sum:null,tree:t}}}

/* ---------- sync with the repository ---------- */
let syncT=0,busy=false,again=false,sync={st:"local",at:0};
const canon=o=>JSON.stringify(o,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).filter(x=>x[1]!==undefined).sort((a,b)=>a[0]<b[0]?-1:1)):v);
function later(){clearTimeout(syncT);if(remote.on&&remote.user)syncT=setTimeout(doSync,4000)}
async function doSync(){if(!remote.on){status("local");return}if(busy){again=true;return}busy=true;clearTimeout(syncT);if(remote.user)status("sync");
 try{for(let i=0;;i++){let a=await remote.me();const had=coachAI.site;coachAI.site=!!a.coach;coachAI.device=remote.device;if(!had&&a.coach&&S.tab==="an")render();if(!a.name){if(!remote.user){status("guest");break}a=await remote.join(remote.user.name)}
   if(!remote.user||remote.user.slug!==a.slug){store();remote.user={name:a.name,slug:a.slug};openSlot()}T.dev=a.devices;adopt(a.data);const mine=shared();if(a.data&&canon(mine)===canon(a.data)){status("ok");break}
   try{await remote.put(mine,a.rev);status("ok");break}catch(e){if(e.status===409&&i<4)continue;throw e}}}
 catch(e){status(remote.user?"offline":"guest")}
 busy=false;if(again){again=false;later()}}
/* load what this browser holds for the current account or guest */
function openSlot(){E.drop("cpu");E.drop("live");E.drop("an");E.drop("coach");const tab=S.tab;S={set:{...DEF},setT:0,prog:{},games:[],hist:[],tab,play:null,an:null,draft:""};T.run=null;T.view="home";board.key=null;try{restore(JSON.parse(localStorage.getItem(slot())))}catch(e){}S.tab=tab;ladderC=null;applySet()}
/* a new name keeps this guest's progress; an existing name opens that account */
async function joinName(name){while(busy)await new Promise(z=>setTimeout(z,80));busy=true;try{store();const guest=!remote.user,a=await remote.join(name);if(a.created&&guest){remote.user={name:a.name,slug:a.slug};store();localStorage.removeItem(KEY)}else{remote.user={name:a.name,slug:a.slug};openSlot();adopt(a.data);store()}return a}finally{busy=false}}
function adopt(d){if(!d)return;const mine=shared(),m=mergeState(mine,d);if(canon(m)===canon(mine))return;const newer=(d.play&&d.play.t||0)>(S.play&&S.play.t||0);
 S.set={...DEF,...m.set};S.setT=m.setT;S.prog=m.prog;S.games=m.games;S.hist=m.hist;if(newer&&!live(S.play)&&d.play&&d.play.tree){E.drop("cpu");E.drop("live");S.play=unpackPlay(d.play)}applySet();store();
 if(!$("dlg").open&&!(S.tab==="open"&&(T.run||T.q))&&!(S.an&&S.an.edit)&&!board.drag){render();if(newer&&S.tab==="play"){liveEval(S.play.tip);cpuTurn()}}}
function status(st){sync={st,at:st==="ok"?Date.now():sync.at};paintStatus();const e=$("syst");if(e)e.textContent=syncText()}
const syncText=()=>({local:"On this device only",guest:"Guest, on this device only",sync:"Saving",ok:"Saved",offline:"Offline, will save later"})[sync.st];
function paintStatus(){const e=$("eng"),t=E.state==="loading"?`Loading engine ${Math.round((E.p||0)*100)}%`:E.state==="failed"?"Engine unavailable. Reload the page.":"";e.textContent=t;e.hidden=!t}

/* ---------- rating ---------- */
let ladderC=null;
/* Elo replayed from the history, so every device computes the same number. Early games move it faster. */
/* Before 27 December 2026 the opponents were much stronger than their label. Measured against Stockfish 1320, this is what they were worth. */
const WORTH=[[250,1090],[500,1200],[800,1380],[1100,1480],[1350,1700],[2000,2050],[3000,3000]],
 /* until 27 December 2026 the levels followed Stockfish's own scale, which is far more generous than people's ratings below 2000 */
 HUMAN=[[250,250],[600,430],[850,510],[1100,775],[1320,880],[1650,1230],[2050,1600],[3000,3000]],human=e=>Math.round(between(HUMAN,e)),worth=e=>e.v>2?e.opp:human(e.v?e.opp:between(WORTH,e.opp));
function ladder(){const k=S.hist.map(e=>e.id).join();if(ladderC&&ladderC.k===k)return ladderC;let r=800,n=0;const pts=[];
 for(const e of[...S.hist].sort((a,b)=>a.t-b.t)){const o=r;if(e.set!=null){r=e.set;n=0}else{r=Math.max(100,Math.round(r+(n<6?64:n<20?40:24)*(e.s-1/(1+10**((worth(e)-r)/400)))));n++}pts.push({t:e.t,r,d:r-o,e})}
 return ladderC={k,r,pts}}
const myRating=()=>ladder().r;
const score1=g=>g.r==="½-½"?.5:(g.r==="1-0")===(g.me==="w")?1:0;
/* Adaptive opponent: your rating, nudged by your current run of wins or losses */
function adaptive(){let f=0;const g=S.games.filter(g=>g.opp&&g.me).slice(0,3).map(score1);if(g[0]===1||g[0]===0)for(const x of g){if(x!==g[0])break;f+=x?20:-20}return Math.max(250,Math.min(2900,Math.round((myRating()+f)/10)*10))}
const oppElo=()=>S.set.opp==="auto"?adaptive():LEVELS[S.set.lv].elo;

/* ---------- opening data ---------- */
let BOOK=null,LIB=null;
const bookP=fetch("book.json").then(r=>r.json()).then(a=>{BOOK=new Map(a.map(o=>[o.k,{n:o.n,e:o.e,m:(o.m||"").split(",").filter(Boolean).map(x=>{const i=x.lastIndexOf(" ");return[x.slice(0,i),+x.slice(i+1)]})}]));render()}).catch(()=>{});
let libP=null;const loadLib=()=>libP||(libP=fetch("library.json").then(r=>r.json()).then(a=>{LIB=a;render()}).catch(()=>{libP=null}));
/* What people play: counts from real games, by rating band. See tools/explorer.js */
let EXP=null,expP=null,TRAPS=null;const h53=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const loadExp=()=>expP||(expP=Promise.all([fetch("explorer.json").then(r=>r.json()),fetch("traps.json").then(r=>r.json())]).then(([a,b])=>{EXP=a;TRAPS=b;FREQ.clear();if(!board.drag)render()}).catch(()=>{expP=null}));
const BANDS=["Under 1200","1200 to 1800","Over 1800"],myBand=()=>{const r=lichess(myRating());return r<1200?0:r<1800?1:2},band=()=>S.set.band??myBand();
function played(fen,b=band()){const x=EXP&&EXP.p[h53(pos(fen))];if(!x)return null;const a=x.split(" ").map(y=>{const[s,...v]=y.split(",");return{s,n:+v[b*3]||0,w:+v[b*3+1]||0,l:+v[b*3+2]||0}}),n=a.reduce((t,y)=>t+y.n,0);return n<20?null:{n,mv:a.filter(y=>y.n).sort((p,q)=>q.n-p.n).map(y=>({...y,p:y.n/n}))}}
const pct=x=>x>=.0995?Math.round(x*100)+"%":x>=.001?(x*100).toFixed(1)+"%":"<0.1%";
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
 if((n.r&&!n.r.old)||!n.par)return n.r;const p=n.par,u=n.from+n.to+(n.promo||"");await bookP;if(!await evalNode(p,owner))return null;let B=p.ev,A=null,l=null;const g=new Chess(n.fen);
 if(g.isGameOver())A={lines:[endLine(g)],depth:99};else{l=B.lines.find(x=>x.pv[0]===u);
  if(!l&&B.src==="cloud"){B=await E.search(p.fen,{depth:DEPTH,mpv:3,owner});if(!B)return null;l=B.lines.find(x=>x.pv[0]===u)} /* never compare two online scores: their depths differ */
  if(!A&&!l){const x=await E.search(p.fen,{depth:DEPTH,mpv:1,moves:[u],owner});if(!x||!x.lines.length)return null;l=x.lines[0]}
  if(!A)A={lines:[{cp:l.cp,mate:l.mate,pv:l.pv.slice(1)}],depth:l.depth}}
 const q=p.r,book=S_isStd(n)&&n.ply<=30&&bookPath(n),o={book,rating:rating||myRating(),prevLoss:q?q.loss:0,prevE:q?1-q.eB:.5,prevTo:p.to};let x=rate(p.fen,n,B,A,o);
 /* a second, deeper look before calling a move bad on a narrow margin */
 if(!n.r&&B.src!=="cloud"&&x.loss<=.16&&["inaccuracy","miss","mistake"].includes(x.cls)){const b=await E.search(p.fen,{depth:17,mpv:2,owner});if(!b||!b.lines.length)return null;let k=b.lines.find(y=>y.pv[0]===u);
  if(!k){const y=await E.search(p.fen,{depth:17,mpv:1,moves:[u],owner});if(!y||!y.lines.length)return null;k=y.lines[0]}
  B=b;if(!g.isGameOver())A={lines:[{cp:k.cp,mate:k.mate,pv:k.pv.slice(1)}],depth:k.depth};x=rate(p.fen,n,B,A,o)}
 if(n.r){n.r.txt=explain(p.fen,n,B,A,{...x,cls:n.r.cls});n.r.old=false;return n.r} /* saved rating, comment from an older version */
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
function drawEval(ev){const b=$("evb");if(ev===false){b.hidden=true;return}b.hidden=false;const l=ev&&ev.lines[0];if(!l)return;const w=ep(l,true);$("evw").style.width=l.mate!=null?(w>.5?"100%":"0%"):Math.max(3,Math.min(97,w*100))+"%"}
function captured(n,c){const std=S_isStd(n),C=std?{p:8,n:2,b:2,r:2,q:1}:{p:0,n:0,b:0,r:0,q:0},g=pieces(new Chess(n.fen)),o=c==="w"?"b":"w";let h="",v=0;for(const t of"pnbrq"){const lost=Math.max(0,C[t]-g.filter(p=>p.color===o&&p.type===t).length);h+=`<i class="${o+t}"></i>`.repeat(lost)}
 v=material(new Chess(n.fen))*(c==="w"?1:-1);return`<span class="cap">${h}${v>0?`<em>+${v}</em>`:""}</span>`}
const fmt=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000);return ms<10000?(ms/1000).toFixed(1):Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
function strip(el,n,c,name,sub,o={}){el.hidden=false;el.innerHTML=`<i class="dotc ${c}"></i><span class="nm">${esc(name)}</span><small>${esc(sub||"")}</small>${captured(n,c)}${o.clk!=null?`<span class="clk ${o.on?"on":""} ${o.on&&o.clk<20000?"low":""}" id="clk${c}">${fmt(o.clk)}</span>`:o.think?`<span class="think" role="status" aria-label="Thinking"><i></i><i></i><i></i></span>`:""}`}
const ART=c=>({best:"best move",book:"book move",forced:"only move"})[c]||CLS[c].n.toLowerCase();
const NOTED=["brilliant","great","inaccuracy","mistake","miss","blunder"];
function moveBtns(nodes,cur,one,show){return nodes.map(n=>`${n.ply%2?`<i>${Math.ceil(n.ply/2)}.</i>`:n===nodes[0]?`<i>${Math.ceil(n.ply/2)}...</i>`:""}<button data-n="${reg(n)}" class="${n===cur?"on":""}">${n.san}${n.r&&(!show||show(n))&&NOTED.includes(n.r.cls)?badgeSvg(n.r.cls,16):""}</button>${one?"":n.par.kids[0]===n?n.par.kids.slice(1).map(k=>`<span class="var">(${varLine(k,cur)})</span>`).join(" "):""}`).join("")}
function varLine(k,cur){const a=[k];let n=k;while(n=n.kids[0])a.push(n);return moveBtns(a,cur,true)}
let NR=[];const reg=n=>(NR.push(n),NR.length-1);
function scrollOn(){const o=document.querySelector(".mv .on");if(o)o.parentNode.closest(".mv").scrollLeft=o.offsetLeft-o.closest(".mv").clientWidth/2}
function act(list){$("act").innerHTML=list.map(([id,ic,t,o={}])=>`<button data-a="${id}" ${o.off?"disabled":""} class="${o.on?"on":""} ${o.pri?"pri":""}" aria-label="${t}" title="${t}">${I(ic)}</button>`).join("")}
function sheet(title,html){$("dlgb").innerHTML=`<div class="dh"><h2>${title}</h2><button class="ico" data-a="close" aria-label="Close">${I("x")}</button></div>${html}`;if(!$("dlg").open)$("dlg").showModal()}
const closeSheet=()=>$("dlg").open&&$("dlg").close();
const seg=(id,opts,v)=>`<div class="seg" role="group">${opts.map(([k,t])=>`<button data-a="${id}" data-v="${k}" aria-pressed="${k===String(v)}">${t}</button>`).join("")}</div>`;
let AC;function snd(k){if(!S.set.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const t=AC.currentTime,hit=(f,d,v,at=0,ty="triangle")=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t+at);o.frequency.exponentialRampToValueAtTime(f*.55,t+at+d);g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+d);o.connect(g).connect(AC.destination);o.start(t+at);o.stop(t+at+d)};
 if(k==="move")hit(240,.07,.35);if(k==="cap"){hit(330,.06,.4);hit(170,.09,.35,.03)}if(k==="check"){hit(520,.09,.25);hit(660,.1,.2,.07)}if(k==="end"){hit(392,.25,.2,0,"sine");hit(523,.35,.2,.16,"sine")}if(k==="no")hit(140,.16,.3,0,"sawtooth");if(k==="ok"){hit(660,.1,.16,0,"sine");hit(880,.16,.16,.08,"sine")}}catch(e){}}
const sndFor=n=>snd(new Chess(n.fen).inCheck()?"check":n.cap?"cap":"move");

/* ---------- play ---------- */
const TC={"0":"No clock","5":"5 min","10":"10 min","15":"15 | 10"};
function newGame(cfg={}){stopFind();
 const s=S.set,mode=cfg.mode||s.mode,side=mode==="friend"?"w":(cfg.side||s.side)==="r"?(Math.random()<.5?"w":"b"):cfg.side||s.side,tree=new Tree();
 if(cfg.moves)for(const m of cfg.moves)tree.add(m);
 E.drop("cpu");E.drop("live");const m=+s.tc;S.play={id:"g"+Date.now().toString(36),t:Date.now(),mode,side,elo:oppElo(),cal:3,rated:mode==="cpu"&&s.rated&&!cfg.moves,rt:myRating(),tree,tip:tree.cur,flip:side==="b",over:null,clock:mode==="friend"&&m?{w:m*6e4,b:m*6e4,inc:m===15?1e4:0,at:null}:null};
 S.tab="play";E.load();save();render();$("main").scrollTop=0;liveEval(S.play.tip);cpuTurn()}
/* leaving a rated game that has really started counts as a loss */
const inRated=()=>{const P=S.play;return live(P)||P&&P.rated&&!P.over&&P.tree.main().length>3};
function guard(fn){if(!inRated())return fn();T.then=fn;const on=live(S.play);sheet(on?"Leave this game?":"Leave this rated game?",`<p>${on?"You resign if you start another game now.":"It counts as a loss if you start another game now."}</p><button class="btn pri" data-a="close">Keep playing</button><button class="btn" data-a="leave">Resign and continue</button>`)}
const showsN=n=>S.play.mode==="cpu"&&(turnOf(n.par)===S.play.side?S.set.sMe:S.set.sOpp),showsAny=()=>S.play.mode==="cpu"&&(S.set.sMe||S.set.sOpp||S.set.sBar);
const turnOf=n=>n.fen.split(" ")[1];
function playMove(mv){const P=S.play,t=P.tree;t.cur=P.tip;const n=t.add(mv);if(!n)return;const c=P.clock;if(c){const now=Date.now(),who=turnOf(n.par);if(c.at)c[who]-=now-c.at;c[who]+=c.inc;c.at=now}
 P.tip=n;P.hint=0;P.why=false;P.t=Date.now();E.drop("coach");sndFor(n);if(P.mode==="online"){render();save();return netKick()}const g=new Chess(n.fen);let over=null;if(g.isCheckmate())over={r:turnOf(n)==="w"?"0-1":"1-0",why:"checkmate"};else if(g.isStalemate())over={r:"½-½",why:"stalemate"};else if(g.isInsufficientMaterial())over={r:"½-½",why:"not enough material"};else if(+n.fen.split(" ")[4]>=100)over={r:"½-½",why:"50 moves without progress"};
 else if([t.root,...t.path(n)].filter(x=>pos(x.fen)===pos(n.fen)).length>=3)over={r:"½-½",why:"the position repeated three times"};
 render();liveEval(n);if(over)endGame(over);else{save();cpuTurn()}}
async function liveEval(n){const P=S.play;if(!P||!n||!showsAny())return;const show=()=>S.play===P&&S.tab==="play"&&render();
 if(n.par){if(n.par.par&&!n.par.r)await judge(n.par,"live",P.rt);if(S.play!==P)return;await judge(n,"live",P.rt);show()}if(S.play===P&&await evalNode(n,"live"))show()}
/* the positions that led here, for the opponent */
const line=(t,n)=>[t.root,...t.path(n)].map(x=>x.fen);
async function cpuTurn(){const P=S.play;if(!P||P.over||P.mode!=="cpu"||turnOf(P.tip)===P.side||P.think)return;P.think=true;render();const tip=P.tip,t0=Date.now();await bookP;
 const b=BOOK&&BOOK.get(pos(tip.fen)),bm=b&&tip.ply<10&&S_isStd(tip)?b.m:null;const san=await cpuMove(E,line(P.tree,tip),P.elo,bm);await new Promise(r=>setTimeout(r,Math.max(0,450-(Date.now()-t0))));
 P.think=false;if(S.play!==P||P.tip!==tip||P.over){if(S.play===P&&!P.over)cpuTurn();return}if(san)playMove(san);else if(S.tab==="play")render()}
function endGame(o){const P=S.play;if(P.over)return;P.over=o;if(P.mode==="online"&&$("dlg").open&&T.sh!=="set")closeSheet();P.t=Date.now();P.think=false;if(P.clock)P.clock.at=null;snd("end");const N=P.tree.main();
 if(o.r!=="*"&&N.length>1){const cm=vs(P),cpu=P.mode==="online"?"Opponent":`Computer (${P.elo})`,g={id:P.id,date:Date.now(),w:!cm?"White":P.side==="w"?"You":cpu,b:!cm?"Black":P.side==="b"?"You":cpu,me:cm?P.side:null,r:o.r,why:o.why,fen:P.tree.root.fen,m:N.map(n=>n.san),rt:P.rt,...(P.mode==="cpu"?{opp:P.elo,rated:!!P.rated}:{})};
  S.games.unshift(g);S.games.splice(80);if(P.rated){S.hist.push({id:P.id,t:g.date,opp:P.elo,s:score1(g),v:P.cal||0});P.delta=ladder().pts.find(p=>p.e.id===P.id).d;MY_RATING=myRating()}}else P.rated=false;
 save();render()}
function takeBack(){const P=S.play;if(P.over||P.rated||P.mode==="online"||!P.tip.par)return;E.drop("cpu");let n=P.tip.par;if(P.mode==="cpu"&&turnOf(n)!==P.side&&n.par)n=n.par;if(P.mode==="cpu"&&turnOf(n)!==P.side)return;n.kids=[];P.tip=P.tree.cur=n;P.t=Date.now();P.hint=0;save();render();liveEval(n)}
async function hint(){const P=S.play;if(P.over||P.rated||P.mode==="online")return;P.tree.cur=P.tip;P.hint=Math.min(2,(P.hint||0)+1);await evalNode(P.tip,"live");render()}
setInterval(()=>{const P=S.play;if(!P||!P.clock||!P.clock.at||P.over)return;const c=turnOf(P.tip),left=P.clock[c]-(Date.now()-P.clock.at),el=$("clk"+c);if(el&&S.tab==="play"){el.textContent=fmt(left);el.classList.toggle("low",left<20000)}if(left<=0&&P.mode!=="online"){P.clock[c]=0;endGame({r:c==="w"?"0-1":"1-0",why:"time"})}},100);

const sw=(id,t)=>`<label class="rw"><span>${t}</span><input type="checkbox" class="sw" id="${id}" ${S.set[id]?"checked":""}></label>`;
const switches=()=>`<div class="rows">${sw("sMe","Rate my moves")}${sw("sOpp","Rate the opponent's moves")}${sw("sBar","Evaluation bar")}</div>`;
function setupHtml(){const s=S.set;return`${seg("mode",[["cpu","Computer"],...(remote.on?[["online","Online"]]:[]),["friend","Same phone"]],s.mode)}${s.mode==="online"?'<p class="dim">You are paired with the next person looking for a game. 10 minutes each, unrated. The other player only sees "Opponent".</p>':""}<div class="rows">${s.mode==="online"?"":s.mode==="cpu"?`<button class="rw" data-a="oppset"><span>Opponent</span><em>${s.opp==="auto"?"Adapts to me, ":""}${oppElo()}</em>${I("next")}</button>
 <div class="rw"><span>I play</span><span class="cols">${[["w","White"],["r","Random"],["b","Black"]].map(([k,t])=>`<button data-a="side" data-v="${k}" class="c${k}" aria-pressed="${s.side===k}" aria-label="${t}"></button>`).join("")}</span></div>${sw("rated","Rated")}`:`<div class="rw"><span>Clock</span><select id="tc" aria-label="Clock">${Object.entries(TC).map(([k,t])=>`<option value="${k}" ${k===s.tc?"selected":""}>${t}</option>`).join("")}</select></div>`}</div>`}
function oppSheet(){T.sh="opp";const s=S.set,l=LEVELS[s.lv];sheet("Opponent",`${seg("opp",[["auto","Adapts to me"],["fixed","I choose"]],s.opp)}${s.opp==="auto"?`<p class="dim">Next opponent: ${adaptive()}. It follows your rating and last results.</p>`:`<label class="f"><span>${l.n} <small>${l.elo}</small></span><input type="range" id="lv" min="0" max="${LEVELS.length-1}" value="${s.lv}" aria-label="Computer strength"></label>`}<button class="btn pri" data-a="oppdone">Done</button>`)}
function renderPlay(){const P=S.play;if(T.find)return renderFind();
 if(!P){const s=S.set,b=s.mode==="cpu"&&s.side==="b";drawBoard({fen:START},{flip:b});drawEval(false);$("sTop").hidden=$("sBot").hidden=true;$("panel").innerHTML=setupHtml();$("act").innerHTML='<button class="btn pri" data-a="start">'+goText()+"</button>";return}
 const n=P.tree.cur,tip=n===P.tip,ev=n.ev,cpu=P.mode==="cpu",vis=n.par&&n.r&&showsN(n),arrows=[],marks=[],mine=!P.over&&tip&&(!vs(P)||turnOf(n)===P.side),w=whyNode();
 if(tip&&P.hint&&ev&&ev.best){if(P.hint>1)arrows.push([ev.best,"#37a3d8"]);else marks.push(ev.best.slice(0,2))}
 else if(P.why&&w&&w.r&&w.r.best&&NOTED.slice(2).includes(w.r.cls))arrows.push([w.r.best,"#7fa85c"]);
 const duo=cpu&&tip&&!P.over&&n.par&&n.par.par&&turnOf(n)===P.side&&n.par.r&&showsN(n.par)?n.par:null;
 drawBoard(n,{flip:P.flip,legal:mine,badge:vis?n.r.cls:null,badge2:duo&&duo.to!==n.to&&duo.to!==n.from?[duo.to,duo.r.cls]:null,arrows,marks});drawEval(cpu&&S.set.sBar?ev||null:false);
 const nm=c=>P.mode==="online"?[c===P.side?"You":"Opponent",""]:!cpu?[c==="w"?"White":"Black",""]:c===P.side?["You",P.over&&P.delta!=null?String(P.rt+P.delta):String(P.rt||myRating())]:["Computer",String(P.elo)],left=c=>P.clock?P.clock[c]-(P.clock.at&&turnOf(P.tip)===c?Date.now()-P.clock.at:0):null,bot=P.flip?"b":"w",top=P.flip?"w":"b";
 for(const[el,c]of[[$("sTop"),top],[$("sBot"),bot]])strip(el,n,c,...nm(c),{clk:left(c),on:P.clock&&turnOf(P.tip)===c&&!P.over,think:P.think&&c!==P.side});
 const nodes=P.tree.main();let H=nodes.length?`<div class="mv">${moveBtns(nodes,n,true,showsN)}</div>`:"";
 if(P.over){const won=P.over.r==="*"?"Game ended":P.over.r==="½-½"?"Draw":!vs(P)?(P.over.r==="1-0"?"White wins":"Black wins"):(P.over.r==="1-0")===(P.side==="w")?"You won":"You lost";
  H+=`<div class="end"><h2>${won}</h2><p class="dim">${P.over.why.replace(/^./,c=>c.toUpperCase())}${P.delta!=null?` · rating ${P.rt+P.delta} (${P.delta>=0?"+":""}${P.delta})`:""}</p><div class="row"><button class="btn pri" data-a="review">Review</button><button class="btn" data-a="rematch">New game</button></div><button class="btn sm" data-a="copygame"><span>Copy game</span></button></div>`}
 if(live(P))H+=netHtml(P);
 if(P.why)H+=w?sayMove(w):'<p class="dim">Play a move first.</p>';
 $("panel").innerHTML=H;scrollOn();
 act([["pmenu","more","Menu"],...(P.over||P.rated||!cpu?(P.mode==="friend"&&!P.over?[["undo","undo","Take back",{off:!P.tip.par}]]:[]):[["undo","undo","Take back",{off:!P.tip.par}],["hint","bulb","Hint",{off:!mine}]]),...(cpu||P.over?[["why","ask","Explain the last move",{on:P.why}]]:[]),["prev","prev","Back",{off:!n.par}],["next","next","Forward",{off:!n.kids[0]}]])}
/* ---------- online games ---------- */
/* Pairing by the server with whoever is looking at the same moment. The server never sends a name or a rating. */
let finder=null,net=null;const nap=ms=>new Promise(z=>setTimeout(z,ms));
function stopFind(){const f=finder;finder=null;T.find=null;if(f&&f.id)remote.call("POST","/act",JSON.stringify({id:f.id,do:"cancel"})).catch(()=>{})}
async function findGame(){stopFind();const f=finder={id:null},t0=Date.now();T.find={msg:""};S.tab="play";render();$("main").scrollTop=0;
 while(finder===f){if(!document.hidden){let g=null;try{g=await remote.call("POST","/match","{}")}catch(e){T.find&&finder===f&&(T.find.msg=e.status===507?"Too many games are running. Trying again.":"The server cannot be reached. Trying again.")}
   if(finder!==f){if(g&&g.st===0)remote.call("POST","/act",JSON.stringify({id:g.id,do:"cancel"})).catch(()=>{});return}
   if(g&&g.st===1){finder=null;T.find=null;return startOnline(g)}
   if(g){f.id=g.id;T.find.msg=""}
   if(Date.now()-t0>3e5){stopFind();T.find={none:true};if(S.tab==="play")render();return}
   if(S.tab==="play")render()}
  await nap(3000)}}
function renderFind(){drawBoard({fen:START},{flip:false});drawEval(false);$("sTop").hidden=$("sBot").hidden=true;const f=T.find;
 $("panel").innerHTML=f.none?`<div class="end"><h2>No one is looking right now</h2><p class="dim">Both players need to search at the same time.</p><button class="btn pri" data-a="start">Search again</button><button class="btn" data-a="findcpu">Play the computer</button></div>`:`<div class="end" role="status"><h2>Looking for an opponent</h2><p class="dim">${esc(f.msg||"The game starts as soon as someone else searches. Keep the app open.")}</p><div class="wait"></div><button class="btn" data-a="findoff">Cancel</button></div>`;act([])}
function startOnline(g){E.drop("cpu");E.drop("live");closeSheet();const tree=new Tree(),P=S.play={id:"o"+g.id.replace(/-/g,"").slice(0,14),t:Date.now(),mode:"online",side:g.side,rated:false,rt:myRating(),tree,tip:tree.cur,flip:g.side==="b",over:null,clock:{w:g.w,b:g.b,inc:0,at:null},net:{id:g.id,v:-1,n:0}};
 S.tab="play";T.run=null;netApply(P,g);snd("ok");save();render();$("main").scrollTop=0;netLoop(P)}
/* bring this phone in line with what the server knows */
function netApply(P,g,force){if(S.play!==P||P.over)return;if(!(g.st>0)){endGame({r:"*",why:"this game is no longer available"});return}if(g.v<P.net.v)return;
 Object.assign(P.net,{v:g.v,n:g.n,draw:g.draw,away:g.away,off:false});const A=g.moves?g.moves.split(" "):[],L=P.tree.main().map(n=>n.san);let k=0;while(k<A.length&&k<L.length&&A[k]===L[k])k++;
 const own=L.length-k===1&&k===A.length&&(k%2?"b":"w")===P.side&&g.st===1&&!force; /* my last move is still on its way */
 if(!own&&k<L.length){P.tree=Tree.from({m:A});P.tip=P.tree.cur}else for(const s of A.slice(k)){P.tree.cur=P.tip;const n=P.tree.add(s);if(!n)break;P.tip=n;sndFor(n)}
 if(!own)P.clock={w:g.w,b:g.b,inc:0,at:g.st===1?Date.now():null};P.t=Date.now();if(g.st===2)endGame({r:g.res,why:g.why});else{save();if(S.tab==="play"&&!board.drag)render()}}
async function netLoop(P){if(net&&net.P===P)return;const me=net={P,ac:null};
 while(net===me&&S.play===P&&live(P)){const L=P.tree.main(),send=L.length>P.net.n,ac=me.ac=new AbortController(),t=setTimeout(()=>ac.abort(),send?1e4:3e4);me.wait=!send;let bad=null;
  try{const g=send?await remote.call("POST","/move",JSON.stringify({id:P.net.id,n:P.net.n,san:L[P.net.n].san}),{},ac.signal):await remote.call("GET",`/game?id=${P.net.id}&v=${P.net.v}`,null,{},ac.signal);if(net===me)netApply(P,g,P.net.fix);P.net.fix=false}catch(e){bad=e}
  clearTimeout(t);if(!bad||me.kick){me.kick=false;continue}
  if(bad.status===404){netApply(P,{st:-1});break}if(bad.status===400&&send){P.net.fix=true;P.net.n=1e9;P.net.v=-1;continue}
  if(S.play===P&&net===me){P.net.off=true;if(S.tab==="play"&&!board.drag)render();await nap(2000)}}
 if(net===me)net=null}
function netKick(){const P=S.play;if(!live(P))return;if(net&&net.P===P){if(net.wait){net.kick=true;net.ac.abort()}}else netLoop(P)}
const netSend=(P,what)=>remote.call("POST","/act",JSON.stringify({id:P.net.id,do:what}));
async function netAct(what){const P=S.play;if(!live(P))return;try{netApply(P,await netSend(P,what))}catch(e){if(e.status===404)netApply(P,{st:-1});else{P.net.off=true;render()}}}
function netHtml(P){const N=P.net;return N.off?'<p class="dim" role="status">Connection lost. Trying again.</p>':N.draw==="opp"?`<div class="end" role="status"><p>Your opponent offers a draw.</p><div class="row"><button class="btn pri" data-a="netdraw">Accept</button><button class="btn" data-a="netnodraw">Decline</button></div></div>`:N.away?`<div class="end" role="status"><p>Your opponent has left the game.</p><button class="btn pri" data-a="netclaim">Claim the win</button></div>`:N.draw==="me"?'<p class="dim">You offered a draw.</p>':P.tip.ply<2?`<p class="dim">You play ${NAME[P.side]}.</p>`:""}

/* the move a comment is about: my own last move, or the one on screen. In a rated game, only my moves */
function whyNode(){const P=S.play,n=P.tree.cur;if(!n.par)return null;const own=x=>!vs(P)||turnOf(x.par)===P.side;if(!P.over&&n===P.tip&&!own(n))return n.par.par?n.par:null;return own(n)||P.over||!P.rated?n:null}

/* ---------- analyse ---------- */
function openAn(tree,o={}){E.drop("an");E.drop("rev");S.an={tree,flip:!!o.flip,view:o.view||"pos",names:o.names||null,me:o.me||null,gid:o.gid||null,rt:o.rt||myRating(),sum:o.sum||null};S.tab="an";save();render();think();if(S.an.view==="game"&&S.an.tree.main().length&&S.an.tree.main().every(n=>n.r))talkGame(S.an);$("main").scrollTop=0}
const flipFen=f=>{const p=f.split(" ");p[1]=p[1]==="w"?"b":"w";p[3]="-";return p.join(" ")};
let thinkId=0;
async function think(){const A=S.an;if(!A||A.edit||A.rev)return;const id=++thinkId,n=A.tree.cur;E.drop("an");const ok=()=>id===thinkId&&S.an===A&&S.tab==="an";
 if(A.view==="key"&&n.par){for(const f of[()=>evalNode(n.par,"an"),()=>judge(n,"an",A.rt),()=>evalNode(n,"an")]){await f();if(!ok())return}render();return talk(n,"move")}
 if(!n.dv){await evalNode(n,"an");if(!ok())return;render();if(n.par){await judge(n,"an",A.rt);if(!ok())return;render()}}
 if(isGame(A)&&n.r&&FLAG.includes(n.r.cls))talk(n,"move");
 if(!n.dv&&n.ev&&n.ev.src!=="cloud"&&!new Chess(n.fen).isGameOver()){let last=0;const d=await E.search(n.fen,{depth:18,mpv:3,owner:"an",info:e=>{if(ok()&&e.depth>last&&e.depth>DEPTH){last=e.depth;drawEval(e)}}});if(!ok())return;if(d){n.dv=d;render()}}}
const FLAG=["brilliant","great","mistake","miss","blunder"],isGame=A=>!!(A.gid||A.names);
function renderAn(){loadExp();let A=S.an;if(!A)A=S.an={tree:new Tree(),flip:false,view:"pos"};if(A.edit)return renderEdit();if(A.view==="key"&&!A.rev&&isGame(A)&&A.tree.main().length&&A.tree.main().every(n=>n.r))return renderKey(A);if(A.view!=="game")A.view="pos";const n=A.tree.cur,ev=n.dv||n.ev,h=A.hl||{},nodes=A.tree.main(),flagged=isGame(A)&&n.r&&FLAG.includes(n.r.cls);
 if(A.view==="game"&&!A.rev&&nodes.length&&nodes.every(n=>n.r))return renderSummary(A,n,nodes,ev);
 const arrows=(h.ar||[]).map(u=>[u,h.bad?"#e58a3c":"#37a3d8"]);if(!A.hl&&n.r&&NOTED.slice(2).includes(n.r.cls)&&n.r.best)arrows.push([n.r.best,"#7fa85c"]);
 drawBoard(n,{flip:A.flip,legal:!A.rev,badge:n.r&&!A.hl?n.r.cls:null,arrows,marks:h.sq});drawEval(ev||null);
 const nm=A.names,bot=A.flip?"b":"w",top=A.flip?"w":"b";if(nm){strip($("sTop"),n,top,nm[top],"");strip($("sBot"),n,bot,nm[bot],"")}else $("sTop").hidden=$("sBot").hidden=true;
 let H="";if(A.rev)H=`<div class="end"><h2>Reviewing</h2><div class="bar"><i style="width:${A.rev.p*100}%"></i></div><button class="btn" data-a="stoprev">Stop</button></div>`;
 else{if(nodes.length)H+=`<div class="mv">${moveBtns(nodes,n)}</div>`;if(isGame(A)||nodes.length>5)H+=viewSeg(A,nodes);if(n.alt)H+='<button class="btn pri" data-a="offline">Back to the game</button>';H+=A.view==="game"&&nodes.length?reportHtml(A,nodes):posHtml(A,n,ev,flagged)}
 $("panel").innerHTML=H;scrollOn();if(A.view==="game")graph(A,nodes);
 act([["amenu","plus","Load or share"],["flip","flip","Turn the board"],["explain","ask","Explain this position",{on:n.open}],["prev","prev","Back",{off:!n.par}],["next","next","Forward",{off:!n.kids[0]}]])}
const viewSeg=(A,N)=>seg("view",[["game","Summary"],...(isGame(A)&&N.length&&N.every(n=>n.r)?[["key","Key moves"]]:[]),["pos","Moves"]],A.view);
/* The moves that mattered most, at most eight, in game order. My own count more than my opponent's. */
function bigMoves(A,N){const w=n=>{const c=n.r.cls,mine=!A.me||turnOf(n.par)===A.me;return["mistake","miss","blunder"].includes(c)?n.r.loss*(mine?1:.7):c==="brilliant"?(mine?.35:.2):c==="great"?(mine?.2:.08):c==="inaccuracy"&&mine?n.r.loss*.6:0},
  a=N.map(n=>[w(n),n]).filter(x=>x[0]>=.03).sort((p,q)=>q[0]-p[0]),big=a.filter(x=>x[0]>=.08);return(big.length>=3?big.slice(0,8):a.slice(0,3)).map(x=>x[1]).sort((p,q)=>p.ply-q.ply)}
const KN=c=>c==="great"||c==="brilliant"?c+" move":ART(c);
const moveNo=n=>numbered(n.par.fen,[n.san]);
/* the turn of the game in words, for the student when we know who that is */
function turned(A,n){const say=(l,c)=>{if(l.end)return l.end==="½-½"?"a draw":(l.mate>0)===(c==="w")?"checkmate":"being checkmated";const v=(l.mate!=null?(l.mate>0?9e3:-9e3):l.cp)*(c==="w"?1:-1),a=Math.abs(v),b=v>0;if(l.mate!=null)return b?"a forced checkmate":"facing a forced checkmate";return a<35?"an equal position":a<90?`a slightly ${b?"better":"worse"} position`:a<200?`a clearly ${b?"better":"worse"} position`:a<500?`a ${b?"winning":"losing"} position`:`a completely ${b?"won":"lost"} position`};
 const c=A.me||turnOf(n.par),x=say(n.par.ev.lines[0],c),y=say(n.r.sc,c);return x===y?"":`${A.me?"You":NAME[c]} went from ${x} to ${y}.`}
/* how the other side answered an error */
function answered(A,n){const k=n.kids[0],b=n.ev&&n.ev.lines[0]&&n.ev.lines[0].pv[0];if(!k||!k.r||!b||!["mistake","miss","blunder"].includes(n.r.cls))return"";const who=A.me?turnOf(n)===A.me?"You":"Your opponent":NAME[turnOf(n)],best=pvSan(n.fen,[b],1)[0];
 return k.san===best||k.r.loss<=.02?`${who} found a good answer, ${k.san}.`:k.r.loss>.05?`${who} played ${k.san} and missed ${best}.`:""}
/* the review is a row of cards to swipe through: the comment on the game, then its key moves */
const cards=(k,i)=>`<div class="dots" aria-hidden="true">${Array.from({length:k+1},(_,j)=>`<i class="${j===i?"on":""}"></i>`).join("")}</div>`;
function renderSummary(A,n,N,ev){const K=bigMoves(A,N);drawBoard(n,{flip:A.flip,badge:n.r?n.r.cls:null});drawEval(ev||null);$("sTop").hidden=$("sBot").hidden=true;
 $("panel").innerHTML=viewSeg(A,N)+cards(K.length,0)+reportHtml(A,N);graph(A,N);
 act([["amenu","plus","Load or copy"],["flip","flip","Turn the board"],["copygame","copy","Copy game"],["kprev","prev","Back",{off:true}],["knext","next",K.length?"First key move":"Next",{off:!K.length}]])}
function renderKey(A){const N=A.tree.main(),K=bigMoves(A,N);if(K.length&&!K.includes(A.tree.cur))A.tree.cur=K[0];const n=A.tree.cur,i=K.indexOf(n);if(T.tr&&T.tr.n===n)return renderTry(A,n);let H=viewSeg(A,N);
 if(i<0){drawBoard(n,{flip:A.flip});drawEval(n.ev||null);H+="<p>No move changed the course of this game.</p>"}
 else{const c=n.r.cls,bad=NOTED.slice(2).includes(c),L=T.kp&&T.kp.n===n?T.kp:null,u=n.from+n.to,by=A.me?turnOf(n.par)===A.me?" by you":" by your opponent":` by ${NAME[turnOf(n.par)]}`;
  drawBoard(L?L.path[L.i]:n.par,{flip:A.flip,legal:!L,arrows:L?[]:[[u,bad?CLS[c].c:"#7fa85c"],...(bad&&n.r.best&&n.r.best!==u?[[n.r.best,"#7fa85c"]]:[])]});drawEval(L?null:n.par.ev||null);
  const pv=n.par.ev.lines[0].pv,after=n.ev&&n.ev.full?n.ev.lines[0].pv:[],row=(k,t,sans)=>`<button class="ln kl" data-a="kline" data-v="${k}" aria-pressed="${!!L&&L.k===k}"><span class="e">${t}</span><span class="t">${esc(numbered(n.par.fen,sans))}</span></button>`;
  n.kv={a:[n.san,...pvSan(n.fen,after,Math.max(3,Math.min(6,settle(n.fen,after).n)))],b:bad&&n.par.ev.full&&n.r.best!==u?pvSan(n.par.fen,pv,Math.max(3,Math.min(7,settle(n.par.fen,pv).n))):null};
  H+=cards(K.length,i+1)+`<div class="now">${badgeSvg(c,24)}<span><b>${esc(moveNo(n))}</b> ${KN(c)}${by}</span><small>${i+1} of ${K.length}</small></div>
  <div class="say">${sayBox(n.cm&&n.cm.move)}<p class="dim">${esc([turned(A,n),answered(A,n)].filter(Boolean).join(" "))}</p></div>
  <div>${n.kv.b?row("b","Better",n.kv.b):""}${row("a","Played",n.kv.a)}</div><p class="dim">Move a piece to try something else.</p>`}
 $("sTop").hidden=$("sBot").hidden=true;
 $("panel").innerHTML=H;scrollOn();
 act([["amenu","plus","Load or share"],["flip","flip","Turn the board"],["explain","ask","Explain this position"],["kprev","prev",i>0?"Previous key move":"Comment on the game"],["knext","next","Next key move",{off:i<0||i>=K.length-1}]])}
/* Trying other moves from a key position. The game itself is not touched: this is a separate line that starts where the key move was played. */
function tryMove(a,b,p){const n=S.an.tree.cur;if(!n.par)return;if(!T.tr||T.tr.n!==n){const root={...n.par,kids:[]};T.tr={n,root,cur:root}}const t=T.tr,m=Tree.prototype.add.call(t,{from:a,to:b,promotion:p},t.cur);if(!m)return;sndFor(m);tryShow()}
const tryPath=t=>{const r=[];for(let n=t.cur;n!==t.root;n=n.par)r.unshift(n);return r};
function tryShow(){E.drop("an");E.drop("coach");render();tryThink()}
async function tryThink(){const t=T.tr,A=S.an;if(!t)return;const c=t.cur,ok=()=>T.tr===t&&t.cur===c&&S.tab==="an"&&S.an===A&&A.view==="key";if(c===t.root)return;for(const f of[()=>judge(c,"an",A.rt),()=>evalNode(c,"an")]){await f();if(!ok())return;if(!board.drag)render()}}
function tryBack(){T.tr=null;E.drop("an");render();think()}
function renderTry(A,n){const t=T.tr,c=t.cur,N=tryPath(t),bad=c.r&&NOTED.slice(2).includes(c.r.cls),l=c.ev&&c.ev.full&&c.ev.lines[0],ev=c.ev||null;drawBoard(c,{flip:A.flip,legal:true,badge:N.length&&c.r?c.r.cls:null,arrows:bad&&c.r.best?[[c.r.best,"#7fa85c"]]:[]});drawEval(ev);$("sTop").hidden=$("sBot").hidden=true;
 $("panel").innerHTML=`<button class="btn pri" data-a="tryback">Back to the game</button>${N.length?`<div class="mv">${N.map(x=>`<button data-n="${reg(x)}" data-try="1" class="${x===c?"on":""}">${esc(x===N[0]||turnOf(x.par)==="w"?moveNo(x):x.san)}</button>`).join("")}</div>`:""}
 ${!N.length?'<p>Move a piece to try something else.</p>':!c.r?'<div class="wait"></div>':`<div class="now">${badgeSvg(c.r.cls,24)}<span><b>${esc(moveNo(c))}</b> ${KN(c.r.cls)}</span>${l?`<b class="sc">${score(l)}</b>`:""}</div><p class="tx">${esc(toYou(c.r.txt,A.me))}</p>${N.length===1?`<p class="dim">In the game: ${esc(moveNo(n))} ${KN(n.r.cls)}.</p>`:""}`}
 ${N.length&&l&&l.pv.length?`<div><h2>Best answers</h2>${c.ev.lines.slice(0,2).map(x=>`<button class="ln" data-a="trycand" data-v="${x.pv[0]}"><span class="e">${score(x)}</span><span class="t"><b>${pvSan(c.fen,x.pv,1)[0]||""}</b> ${esc(pvSan(c.fen,x.pv,6).slice(1).join(" "))}</span></button>`).join("")}</div>`:""}`;scrollOn();
 act([["tryback","x","Back to the game"],["flip","flip","Turn the board"],["tryprev","prev","Back",{off:c===t.root}],["trynext","next","Forward",{off:!c.kids[0]}]])}
/* plays a line on the board, one move at a time; the same button brings the position back */
function keyLine(k){const n=S.an.tree.cur;if(T.kp&&T.kp.n===n&&T.kp.k===k){T.kp=null;return render()}$("main").scrollTop=0;const t=new Tree(n.par.fen);for(const s of n.kv[k])if(!t.add(s))break;const P=T.kp={n,k,path:[t.root,...t.path()],i:0};
 const go1=()=>{if(T.kp!==P||S.tab!=="an"||S.an.view!=="key"||S.an.tree.cur!==n)return;P.i++;sndFor(P.path[P.i]);render();if(P.i<P.path.length-1)setTimeout(go1,900)};render();if(P.path.length>1)setTimeout(go1,250)}
function keyStep(d){const A=S.an,K=bigMoves(A,A.tree.main()),i=A.view==="key"?K.indexOf(A.tree.cur):-1,j=i+d;if(j<-1||j>=K.length)return;T.kp=T.tr=null;$("main").scrollTop=0;
 if(j<0){A.view="game";save();render();talkGame(A)}else{A.view="key";go(K[j])}const p=$("panel");p.classList.remove("sl","sr");void p.offsetWidth;p.classList.add(d>0?"sl":"sr")}
/* swipe left or right anywhere on a review card, except on what scrolls or draws by itself */
{let t0=null;const on=()=>S.tab==="an"&&S.an&&!S.an.rev&&!S.an.edit&&(S.an.view==="key"||S.an.view==="game")&&S.an.tree.main().length&&S.an.tree.main().every(n=>n.r)&&!$("dlg").open;
 $("main").addEventListener("touchstart",e=>{const t=e.touches[0];t0=e.touches.length===1&&on()&&t.clientX>20&&!T.tr&&!e.target.closest(".mv,input,textarea")&&!(e.target.closest("#board")&&board.can(board.at(t)))?{x:t.clientX,y:t.clientY,at:Date.now()}:null},{passive:true});
 $("main").addEventListener("touchend",e=>{if(!t0||!on())return;const t=e.changedTouches[0],dx=t.clientX-t0.x,dy=t.clientY-t0.y;if(Math.abs(dx)>45&&Math.abs(dx)>1.6*Math.abs(dy)&&Date.now()-t0.at<900)keyStep(dx<0?1:-1);t0=null},{passive:true})}
/* score, best lines, and a comment only if it was asked for or belongs to a finished game */
function posHtml(A,n,ev,flagged){if(!ev)return E.state==="failed"?"<p>The engine could not start in this browser.</p>":'<div class="wait"></div>';const l=ev.lines[0],op=openingOf(A.tree.path());
 let H=`<div class="now">${n.r?badgeSvg(n.r.cls,22):""}<span>${n.r?`<b>${n.san}</b> ${ART(n.r.cls)}`:op?esc(op.n):"Best moves"}</span><b class="sc">${score(l)}</b></div>`;
 if(flagged)H+=sayMove(n,true);
 if(l.pv.length)H+=`<div>${ev.lines.slice(0,3).map(x=>`<button class="ln" data-a="cand" data-v="${x.pv[0]}"><span class="e">${score(x)}</span><span class="t"><b>${pvSan(n.fen,x.pv,1)[0]||""}</b> ${esc(pvSan(n.fen,x.pv,7).slice(1).join(" "))}</span></button>`).join("")}</div>`;
 const x=n.ply<20?played(n.fen):null;const X=x?`<details id="xp" ${T.xp?"open":""}><summary>Played here, ${x.n.toLocaleString("en-GB")} games</summary>${tally(x,nextName(n.fen))}</details>`:"";
 if(!n.open)return H+(l.pv.length?`<button class="btn" data-a="explain">Explain</button>`:"")+X;
 return H+sayPosition(n)}
/* ---------- comments: rules first, then the AI coach if one is connected ---------- */
const sayBox=c=>!c||(!c.txt&&!c.err)?'<div class="wait"></div>':`<p class="tx">${esc(c.txt||"")}${c.wait?'<span class="think"><i></i><i></i><i></i></span>':""}</p>${c.err?`<p class="dim">${esc(c.err)}</p>`:""}`;
function sayMove(n,bare){const c=n.cm&&n.cm.move;return`<div class="say">${bare?"":n.r?`<div class="now">${badgeSvg(n.r.cls,22)}<span><b>${n.san}</b> ${ART(n.r.cls)}</span></div>`:""}${sayBox(c)}</div>`}
function sayPosition(n){HL=[];const c=n.cm&&n.cm.position,s=n.fx&&n.fx.st;return`<div class="say">${sayBox(c)}</div>${(n.qa||[]).map(q=>`<div class="say"><p class="q">${esc(q.q)}</p>${sayBox(q)}</div>`).join("")}
 <form id="askf" class="askf"><input type="text" id="askq" placeholder="Ask, e.g. why not Nxe4?" autocomplete="off" aria-label="Ask about this position"><button class="ico" aria-label="Send">${I("next")}</button></form>
 ${s&&(s.plans.w.length||s.plans.b.length)?`<details ${T.pl?"open":""} id="pls"><summary>Plans for both sides</summary>${["w","b"].map(c=>s.plans[c].length?`<h3>${NAME[c]}</h3>${s.plans[c].slice(0,3).map(p=>`<button class="pl" data-a="hl" data-v="${hl(p)}"><b>${esc(p.t)}</b><span>${esc(p.d)}</span></button>`).join("")}`:"").join("")}</details>`:""}`}
/* everything the comment needs, computed at fixed depth. null if the player moved on */
async function facts(n,owner="coach"){
 if(n.fx)return n.fx;if(!await evalNode(n,owner))return null;const ctx=S.tab==="play"?S.play:S.an,g=new Chess(n.fen),x={rating:ctx&&ctx.rt||myRating(),me:S.tab==="play"?(vs(S.play)?S.play.side:null):S.an.me||null,ev:n.dv||n.ev};
 if(!g.isGameOver()){if(!g.inCheck()){let f=flipFen(n.fen);try{new Chess(f)}catch(e){f=null}if(f&&!(x.threat=await E.search(f,{depth:11,owner})))return null}
  const t=tempting(n.fen,x.ev);if(t.length&&!(x.tempt=await E.search(n.fen,{depth:12,mpv:t.length,moves:t,owner})))return null}
 x.pr=prior(n);x.st=strategy(n.fen,x.ev,x.threat,x.pr);if(n.par){if(!await judge(n,owner,x.rating)||!await evalNode(n.par,owner))return null;x.last={fen:n.par.fen,pr:prior(n.par),u:n.from+n.to+(n.promo||""),cls:n.r.cls,bestU:n.r.best,txt:n.r.txt,bestPv:n.par.ev.lines[0].pv[0]===n.r.best?n.par.ev.lines[0].pv:[n.r.best]}}return n.fx=x}
async function talk(n,kind,q){let c;if(kind==="question"){c={q};(n.qa=n.qa||[]).push(c)}else{n.cm=n.cm||{};c=n.cm[kind]=n.cm[kind]||{}}if(c.run||(c.txt&&(c.ai||!coachAI.cfg)&&!c.err))return;c.run=true;c.err="";const show=()=>(S.tab==="an"||S.tab==="play")&&!board.drag&&render();show();
 let x=await facts(n);if(x&&kind==="question"){x={...x,asked:[]};for(const m of movesIn(n.fen,q)){const l=x.ev.lines.find(l=>l.pv[0]===m.u)||((await E.search(n.fen,{depth:DEPTH,moves:[m.u],owner:"coach"}))||{lines:[]}).lines[0];if(l)x.asked.push({san:m.san,line:l})}}
 if(!x){c.run=false;show();return}
 const own=kind==="question"?(x.asked.length?x.asked.map(a=>onMoveText(n.fen,x,a)).join(" "):""):kind==="move"?toYou(n.r.txt,x.me):plain(n.fen,x);if(!c.ai)c.txt=own;
 if(coachAI.cfg){c.wait=true;show();try{const a=await coachAI.read({kind,q,fen:n.fen,x});c.txt=a;c.ai=true}catch(e){c.err=e instanceof TypeError?"The coach could not be reached.":e.message}c.wait=false}
 else if(kind==="question"&&!own)c.txt="Without an AI coach I can only answer about a move you name, such as Nxe4. You can connect one in Settings.";
 c.run=false;show()}
/* a short account of the whole game */
async function talkGame(A){if(A.sum&&(A.sum.txt||A.sum.run))return;const c=A.sum={run:true},N=A.tree.main();if(!N.every(n=>n.r))return;const show=()=>S.tab==="an"&&S.an===A&&render();for(const n of keyMoves(A,N))if(n.par.ev&&!n.par.ev.full){if(!await evalNode(n.par,"coach")){A.sum=null;return}}
 for(const n of keyMoves(A,N))if(n.r.old&&!await judge(n,"coach",A.rt)){A.sum=null;return}
 const d=gameDossier(A,N,{acc:stats(N),dep:departure(N,A.me),key:keyMoves(A,N)});c.txt=d.plain;show();if(coachAI.cfg){c.wait=true;show();try{c.txt=await coachAI.read({kind:"game",fen:A.tree.root.fen+N.length+N[N.length-1].fen,text:d.text,k:d.k,x:{rating:A.rt||myRating()}});c.ai=true}catch(e){c.err=e instanceof TypeError?"The coach could not be reached.":e.message}c.wait=false}
 c.run=false;const g=S.games.find(g=>g.id===A.gid);if(g&&c.ai){g.sum=c.txt;g.sv=2}save();show()}
const keyMoves=(A,N)=>N.filter(n=>["mistake","miss","blunder"].includes(n.r.cls)&&(!A.me||turnOf(n.par)===A.me)).sort((a,b)=>b.r.loss-a.r.loss).slice(0,4).sort((a,b)=>a.ply-b.ply);
let HL=[];const hl=o=>(HL.push(o),HL.length-1);
function stats(nodes){const o={w:{a:[],c:{}},b:{a:[],c:{}}};for(const n of nodes)if(n.r){const s=o[n.ply%2===(nodes[0].par.fen.split(" ")[1]==="w"?1:0)?"w":"b"];if(n.r.cls!=="book"&&n.r.cls!=="forced")s.a.push(n.r.acc);else s.a.push(100);s.c[n.r.cls]=(s.c[n.r.cls]||0)+1}return o}
function reportHtml(A,nodes){if(!nodes.every(n=>n.r))return`${A.err?`<p class="warn">${A.err}</p>`:""}<button class="btn pri" data-a="review2">Review this game</button>`;
 const s=stats(nodes),aw=gameAccuracy(s.w.a),ab=gameAccuracy(s.b.a),d=departure(nodes,A.me),nm=A.names||{w:"White",b:"Black"},key=bigMoves(A,nodes),f=v=>v==null?"-":Math.round(v);
 return`<div class="say">${sayBox(A.sum)}</div>
 <svg id="gr" role="img" aria-label="Evaluation through the game"></svg><div class="acc"><div><b>${f(aw)}</b><span>${esc(nm.w)}</span></div><div><b>${f(ab)}</b><span>${esc(nm.b)}</span></div></div>
 ${key.length?`<div><h2>Key moves</h2>${key.map(n=>`<button class="km" data-n="${reg(n)}" data-pos="key">${badgeSvg(n.r.cls,24)}<span><b>${esc(moveNo(n))}</b> ${KN(n.r.cls)}${A.me&&turnOf(n.par)!==A.me?" by your opponent":""}${n.r.old?"":`<small>${esc(toYou(n.r.txt,A.me))}</small>`}</span></button>`).join("")}</div>`:""}
 <details><summary>All ratings</summary><table class="cl"><tbody>${Object.keys(CLS).filter(k=>s.w.c[k]||s.b.c[k]).map(k=>`<tr><td>${s.w.c[k]||0}</td><td>${badgeSvg(k,20)}<span>${CLS[k].n}</span></td><td>${s.b.c[k]||0}</td></tr>`).join("")}</tbody></table></details>
 ${d?`<details><summary>Opening${d.name?": "+esc(d.name):""}</summary>${depHtml(d,A.me)}</details>`:""}
 ${!A.gid?`<div class="rw"><span>Save, I played</span><span class="cols"><button data-a="keep" data-v="w" class="cw" aria-label="White"></button><button data-a="keep" data-v="b" class="cb" aria-label="Black"></button></span></div>`:""}`}
function depHtml(d,me){const who=!d.by?"":me?(d.by===me?"You":"Your opponent"):d.by==="w"?"White":"Black";
 return`<p>${d.name?`<b>${esc(d.name)}</b>. `:""}${d.san?`${who} left known theory on move ${d.no} with ${esc(d.san)}.${d.alts.length?` Known continuations: ${d.alts.map(esc).join(", ")}.`:" The named lines end around here, so this is normal."}`:"The whole game stayed in known theory."}</p>${d.rec?`<button class="btn sm" data-a="line" data-v="${d.rec.l.key}" style="margin-top:8px">Practise ${esc(d.rec.c.name)}: ${esc(d.rec.s)}</button>`:""}`}
function graph(A,nodes){const sv=$("gr");if(!sv)return;const w=sv.clientWidth||340,h=92,pts=[A.tree.root,...nodes].map((n,i,a)=>[i*w/Math.max(1,a.length-1),h-(n.ev&&n.ev.lines[0]?ep(n.ev.lines[0],true,1500):.5)*h,n]);sv.setAttribute("viewBox",`0 0 ${w} ${h}`);const cur=pts.find(p=>p[2]===A.tree.cur);
 sv.innerHTML=`<path fill="#f3f5ef" d="M0 ${h}${pts.map(p=>`L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("")}L${w} ${h}z"/><path stroke="#8a948d" d="M0 ${h/2}H${w}"/>${cur?`<path stroke="#37b8e8" stroke-width="2" d="M${cur[0]} 0V${h}"/>`:""}${pts.filter(p=>p[2].r&&["brilliant","great","mistake","miss","blunder"].includes(p[2].r.cls)).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.500" fill="${CLS[p[2].r.cls].c}" stroke="#1d2320"/>`).join("")}`;
 sv.onclick=e=>{const r=sv.getBoundingClientRect(),i=Math.max(0,Math.min(pts.length-1,Math.round((e.clientX-r.left)/r.width*(pts.length-1))));go(pts[i][2])}}
/* a finished review is stored with the game, so it opens instantly next time */
const packRv=N=>N.map(n=>{const l=n.ev.lines[0],r=n.r;return[l.cp,l.mate,l.pv[0]||"",l.end||"",...(r?[r.cls,+r.acc.toFixed(1),+r.loss.toFixed(3),+r.eB.toFixed(3),r.txt,r.best||"",r.sc.cp,r.sc.mate,r.sc.end||""]:[])]});
function applyRv(t,rv,old){const N=[t.root,...t.main()];if(!rv||rv.length!==N.length)return;rv.forEach((x,i)=>{const n=N[i];n.ev={lines:[{cp:x[0],mate:x[1],pv:x[2]?[x[2]]:[],...(x[3]?{end:x[3]}:{})}],depth:1,best:x[2]||null};if(x[4])n.r={cls:x[4],acc:x[5],loss:x[6],eB:x[7],txt:x[8],old,best:x[9],sc:{cp:x[10],mate:x[11],...(x[12]?{end:x[12]}:{})}}})}
async function review(){const A=S.an;if(!A||A.rev)return;await bookP;E.drop("an");thinkId++;const N=[A.tree.root,...A.tree.main()];A.err="";A.rev={i:0,p:0};render();
 for(let i=0;i<N.length;i++){for(let k=0;k<3&&(!N[i].ev||!N[i].ev.lines.length||(i&&!N[i].r));k++){await evalNode(N[i],"rev");if(S.an!==A||!A.rev)return;if(i)await judge(N[i],"rev",A.rt);if(S.an!==A||!A.rev)return}if(!N[i].ev||(i&&!N[i].r)){A.rev=null;A.err=E.state==="failed"?"The engine could not start on this device. Close the app and open it again.":"The review stopped before the end. Try again.";if(S.tab==="an")render();return}A.rev.i=i;A.rev.p=i/N.length;if(S.tab==="an"){A.tree.cur=N[i];render()}}
 A.rev=null;A.view="game";A.tree.cur=N[N.length-1];const g=S.games.find(g=>g.id===A.gid);if(g){const s=stats(N.slice(1));g.acc={w:gameAccuracy(s.w.a),b:gameAccuracy(s.b.a)};g.rv=packRv(N);g.rs=5;g.tv=2;save()}if(S.tab==="an"){render();$("main").scrollTop=0}talkGame(A);snd("ok")}
/* position editor */
function startEdit(){const A=S.an,p={};pieces(new Chess(A.tree.cur.fen)).forEach(x=>p[x.square]=x.color+x.type);const f=A.tree.cur.fen.split(" ");A.edit={p,tool:"wp",turn:f[1],cr:f[2]};render()}
function editFen(e){let r=[];for(let y=8;y;y--){let s="",k=0;for(const f of"abcdefgh"){const p=e.p[f+y];if(!p)k++;else{s+=(k||"")+(p[0]==="w"?p[1].toUpperCase():p[1]);k=0}}r.push(s+(k||""))}const has=(s,p)=>e.p[s]===p;let c="";if(has("e1","wk")){if(e.cr.includes("K")&&has("h1","wr"))c+="K";if(e.cr.includes("Q")&&has("a1","wr"))c+="Q"}if(has("e8","bk")){if(e.cr.includes("k")&&has("h8","br"))c+="k";if(e.cr.includes("q")&&has("a8","br"))c+="q"}return`${r.join("/")} ${e.turn} ${c||"-"} - 0 1`}
function editTap(s){const e=S.an.edit;if(e.tool==="x"||e.p[s]===e.tool)delete e.p[s];else e.p[s]=e.tool;e.err="";render()}
function checkFen(f){const v=ChessLib.validateFen(f);if(!v.ok)return v.error.replace(/^Invalid FEN: /,"").replace(/^./,c=>c.toUpperCase())+".";try{const g=new Chess(f),o=g.turn()==="w"?"b":"w",k=pieces(g).find(p=>p.type==="k"&&p.color===o);if(g.isAttacked(k.square,g.turn()))return`${o==="w"?"White":"Black"} is in check but it is not ${o==="w"?"White":"Black"}'s turn. Change the side to move.`}catch(e){return"This position is not valid."}return""}
function renderEdit(){const A=S.an,e=A.edit,fen=editFen(e);board.setFlip(A.flip);board.set(fen,{anim:false});board.key="edit";drawEval(false);$("sTop").hidden=$("sBot").hidden=true;
 $("panel").innerHTML=`<div class="pal">${["w","b"].map(c=>"kqrbnp".split("").map(t=>`<button class="${c+t}" data-a="tool" data-v="${c+t}" aria-pressed="${e.tool===c+t}" aria-label="${NAME[c]} ${PN[t]}"></button>`).join("")+(c==="w"?`<button data-a="tool" data-v="x" aria-pressed="${e.tool==="x"}" aria-label="Erase">${I("x")}</button>`:`<button data-a="clearb" aria-label="Clear the board">${I("redo")}</button>`)).join("")}</div>
 ${seg("eturn",[["w","White to move"],["b","Black to move"]],e.turn)}<details><summary>Castling rights</summary><div class="seg">${[["K","White O-O"],["Q","White O-O-O"],["k","Black O-O"],["q","Black O-O-O"]].map(([k,t])=>`<button data-a="cr" data-v="${k}" aria-pressed="${e.cr.includes(k)}">${t}</button>`).join("")}</div></details>
 ${e.err?`<p role="alert" class="warn">${esc(e.err)}</p>`:""}<div class="row"><button class="btn pri" data-a="editok">Analyse</button><button class="btn" data-a="editno">Cancel</button></div>`;act([])}
function loadText(t){t=t.trim();if(!t)return"Paste a game or a position first.";if(/^[pnbrqkPNBRQK1-8\/]+\s+[wb]\b/.test(t)){const p=t.split(/\s+/);const f=[p[0],p[1]||"w",p[2]||"-",p[3]||"-",p[4]||"0",p[5]||"1"].join(" "),e=checkFen(f);if(e)return e;closeSheet();openAn(new Tree(new Chess(f).fen()),{flip:p[1]==="b"});return""}
 const g=new Chess();try{g.loadPgn(t)}catch(e){try{g.loadPgn(t.replace(/\{[^}]*\}/g,""))}catch(e2){return"This text could not be read as a PGN or a FEN. Check that it was copied in full."}}
 const h=g.history();if(!h.length)return"No moves were found in this text.";const H=g.getHeaders(),nm=x=>H[x]&&H[x]!=="?"?H[x].slice(0,40):x;const tree=Tree.from({fen:H.FEN,m:h});tree.cur=tree.root;closeSheet();openAn(tree,{names:{w:nm("White"),b:nm("Black")},view:"game"});S.an.res=H.Result;return""}
/* The game as plain text to paste in a chat: players, moves with their marks, comments, and the position on screen */
const MARK={brilliant:"!!",great:"!",inaccuracy:"?!",mistake:"?",miss:"?",blunder:"??"};
function gameText(){const P=S.tab==="play"?S.play:null,A=P?null:S.an,t=(P||A).tree,N=t.main(),g=A&&S.games.find(x=>x.id===A.gid),cpu=P&&P.mode==="cpu",hide=P&&P.rated&&!P.over;
 const nm=P&&P.mode==="online"?{w:P.side==="w"?"Me":"Opponent",b:P.side==="b"?"Me":"Opponent"}:P?{w:cpu?(P.side==="w"?`Me (${P.rt||myRating()})`:`Computer (${P.elo})`):"White",b:cpu?(P.side==="b"?`Me (${P.rt||myRating()})`:`Computer (${P.elo})`):"Black"}:A.names||{w:"White",b:"Black"},me=P?(vs(P)?P.side:null):A.me,over=P?P.over:g&&g.r&&g.r!=="*"?g:A.res&&A.res!=="*"?{r:A.res}:null;
 let o=`Chess Companion game\n${nm.w} vs ${nm.b}.${me?` I play ${NAME[me]}.`:""} ${over?`Finished: ${over.r}${over.why?", "+over.why:""}`:"Not finished"}.\n\n`;if(t.root.fen!==START)o+=`Start position: ${t.root.fen}\n`;
 const mk=n=>n.san+(!hide&&n.r&&MARK[n.r.cls]||"");o+=numbered(t.root.fen,N.map(mk)).replace(/(\d)\.(?=[^.\s])/g,"$1. ")||"No move yet";
 const c=hide?[]:N.filter(n=>n.r&&MARK[n.r.cls]);if(c.length)o+="\n\nWhat the app says:\n"+c.map(n=>{const b=n.par.ev&&n.par.ev.lines[0];return`${moveNo(n)} ${KN(n.r.cls)}${b?` (${score(b)} to ${score(n.r.sc)})`:""}: ${n.r.old?"":n.r.txt}${n.cm&&n.cm.move&&n.cm.move.ai?` Coach: ${n.cm.move.txt}`:""}`}).join("\n");
 return o+`\n\nPosition on screen${t.cur.par?` after ${moveNo(t.cur)}`:""}: ${t.cur.fen}\n`}
function pgn(A){const n=A.names||{w:"White",b:"Black"},g=S.games.find(x=>x.id===A.gid),r=((g&&g.r)||A.res||"*").replace("½-½","1/2-1/2"),q=s=>s.replace(/["\\]/g,"");let out=`[White "${q(n.w)}"]\n[Black "${q(n.b)}"]\n[Result "${r}"]\n`;if(A.tree.root.fen!==START)out+=`[SetUp "1"]\n[FEN "${A.tree.root.fen}"]\n`;return out+"\n"+numbered(A.tree.root.fen,A.tree.main().map(x=>x.san)).replace(/\.(?=[^.])/g,". ")+" "+r}
/* coach text from a language model, only if a service is connected */
function coachSheet(p){const c=coachAI.cfg,L=Object.entries(COACHES).filter(([a])=>a!=="site"||coachAI.site),k=p||(c&&c.p)||L[0][0],d=COACHES[k],same=c&&c.p===k;T.cp=k;sheet("Coach",`<p>Explains positions and answers questions, using Stockfish's analysis.</p>${seg("cprov",L.map(([a,b])=>[a,b.n]),k)}
 ${k==="site"?`<p class="dim">Nothing to set up. It works for everyone on this site, with a daily limit.</p>${same?"":'<button class="btn pri" data-a="coachsite">Use this coach</button>'}${c?'<button class="btn" data-a="coachoff">Turn the coach off</button>':""}`:`${d.keys?`<p class="dim">Create a key at <a href="${d.keys}" target="_blank" rel="noopener">${d.n}</a>. It stays in this browser.</p>`:`<p class="dim">Any service compatible with the OpenAI chat format that accepts calls from web pages. The key stays in this browser.</p>`}
 ${d.url?"":`<label class="f"><span>Service address</span><input type="url" id="curl" value="${esc(same?c.url:"")}" placeholder="https://"></label>`}
 <label class="f"><span>Key</span><input type="password" id="ckey" autocomplete="off" value="${esc(same?c.key:"")}"></label><label class="f"><span>Model</span><input type="text" id="cmod" autocapitalize="off" autocorrect="off" value="${esc(same?c.model:d.model)}"></label><p id="cerr" role="alert" class="warn"></p>
 <button class="btn pri" data-a="coachsave">Test and connect</button>${c?`<button class="btn" data-a="coachoff">Turn the coach off</button>`:""}`}`)}
async function coachSave(b){const k=T.cp,d=COACHES[k],cfg={p:k,n:k==="other"?"your service":d.n,url:(d.url||($("curl")||{value:""}).value).trim(),key:$("ckey").value.trim(),model:$("cmod").value.trim()},er=t=>{const e=$("cerr");if(e){e.textContent=t;b.disabled=false;b.textContent="Test and connect"}};
 if(!/^https:\/\//.test(cfg.url))return er("The address must start with https://");if(!cfg.key||!cfg.model)return er("Fill in every field.");b.disabled=true;b.textContent="Testing";
 try{if(!await coachAI.say([{role:"user",content:"Reply with the single word ready."}],cfg))throw Error("The service gave an empty answer. Try another model.");coachAI.cfg=cfg;coachAI.cache.clear();closeSheet();render()}catch(e){er(e instanceof TypeError?"The service could not be reached from this page. Check the address.":e.message)}}

/* ---------- openings ---------- */
const T={view:"home",fam:null,q:"",run:null};
const day=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)},GAP=[1,1,3,7,16,35,90];
const lineOf=key=>{if(key.startsWith("trap/")){const t=(TRAPS||[]).find(t=>"trap/"+t.k===key)||(S.prog[key]&&S.prog[key].trap);return t?trapLine(t):null}for(const c of COURSES)for(const l of c.lines)if(l.key===key)return{...l,side:c.side,course:c};const p=S.prog[key];return p&&p.lib?libLine(p.lib.n,p.lib.m,p.lib.side):null};
function libLine(n,m,side){const t=new Tree(),mv=m.split(" ").map(s=>{const par=t.cur,x=t.add(s),b=BOOK&&BOOK.get(pos(x.fen)),i=ideas(par.fen,s,prior(par)),ph=phrase(i);return{s,n:(ph?ph[0].toUpperCase()+ph.slice(1)+".":"")+(b&&b.n?` ${ph?"This is":"This is"} the ${b.n}.`.replace("the The","The"):"")}});return{key:"lib:"+side+":"+m,name:n,side,moves:mv,lib:{n,m,side}}}
const due=()=>Object.entries(S.prog).filter(([k,p])=>p.due<=day()).sort((a,b)=>a[1].due-b[1].due).map(x=>x[0]);
const st=k=>{const p=S.prog[k];return`<i class="lv" aria-label="${!p?"New":p.due<=day()?"To review":"Learned"}" style="--p:${p?Math.min(1,.15+p.box/6):0}" ${p&&p.due<=day()?'data-due="1"':""}></i>`};
function grade(k,l,miss){const o=S.prog[k]||{box:0,n:0,miss:0},box=miss?Math.max(0,Math.min(o.box,2)-1):Math.min(6,o.box+1);S.prog[k]={box,due:day()+GAP[box],n:o.n+1,miss:o.miss+miss,t:Date.now(),...(l.lib?{lib:l.lib}:{}),...(l.trap?{trap:l.trap}:{})};save()}
function runLine(l,mode,queue){const t=new Tree(),i=l.from?l.from-1:0;for(let k=0;k<i;k++)t.add(l.moves[k].s);T.run={l,mode,i,miss:0,bad:0,tree:t,queue:queue||[],done:false};S.tab="open";$("main").scrollTop=0;render();step()}
function step(){const R=T.run;if(!R)return;if(R.i>=R.l.moves.length){R.done=true;if(R.mode==="drill"){grade(R.l.key,R.l,R.miss);snd("ok")}render();return}const mine=(R.i%2?"b":"w")===R.l.side;if(mine){render();return}
 const i=R.i;setTimeout(()=>{if(T.run!==R||R.i!==i||R.done)return;const n=R.tree.add(R.l.moves[i].s);R.i++;if(S.tab==="open"){sndFor(n);render()}step()},i&&!l0(R)?620:l0(R)?800:350)}
const l0=R=>R.l.from&&R.i===R.l.from-1;
function trainMove(a,b,p){const R=T.run;if(R.kind==="exp"){const n=R.tree.add({from:a,to:b,promotion:p});if(n)sndFor(n);return render()}if(R.kind==="spar")return sparMove(a,b,p);const m=R.l.moves[R.i];if(!m||R.done)return render();const g=new Chess(R.tree.cur.fen);let x;try{x=g.move({from:a,to:b,promotion:p})}catch(e){return render()}
 if(x.san===m.s){const n=R.tree.add(m.s);R.i++;R.bad=0;R.msg="";sndFor(n);render();step();return}
 const k=pos(R.tree.cur.fen),alt=(courseIdx().get(k)||[]).find(y=>y.s===x.san&&y.c.side===R.l.side),bk=BOOK&&BOOK.get(k),known=bk&&bk.m.some(y=>y[0]===x.san);
 if(R.l.trap&&(alt||known))R.msg=`${x.san} is playable, but there is something stronger.`;else if(alt||known)R.msg=`${x.san} is also known theory${alt?` (${alt.l.name})`:""}, but this line continues differently.`;else{R.bad++;if(R.mode==="drill")R.miss++;R.msg=`${x.san} is not the move here.`}
 if(alt||known)R.soft=(R.soft||0)+1;snd("no");board.key=null;render();board.shake()}
function renderOpen(){const R=T.run;if(R)return R.kind==="exp"?renderExp(R):R.kind==="spar"?renderSpar(R):renderRun(R);loadExp();let H="";
 if(T.view==="home"){const d=due(),order=["italian","e5black","qgd","e4others","caro","london","queensgambit","scotch","scandi"].map(i=>COURSES.find(c=>c.id===i)).flatMap(c=>c.lines.map(l=>({key:l.key,name:l.name,c:c.name}))),nx=order.find(l=>!S.prog[l.key])||order[0];
  H=`<h1>Openings</h1><button class="btn pri" data-a="${d.length?"due":"line"}" data-v="${nx.key}">${d.length?`Review ${d.length} line${d.length>1?"s":""}`:`Learn ${esc(nx.c)}: ${esc(nx.name)}`}</button>
  <div class="rows"><button class="rw" data-a="exp"><span>Explorer<small>What people play, move by move</small></span>${I("next")}</button><button class="rw" data-a="traps"><span>Punish mistakes<small>Common errors from real games</small></span>${TRAPS?`<em>${TRAPS.filter(t=>S.prog["trap/"+t.k]).length}/${TRAPS.length}</em>`:""}</button></div>
  ${[["w","As White"],["b","As Black"]].map(([sd,t])=>`<div><h2>${t}</h2><div class="rows">${COURSES.filter(c=>c.side===sd).map(c=>{const k=c.lines.filter(l=>S.prog[l.key]).length;return`<button class="rw" data-a="course" data-v="${c.id}"><span>${c.name}</span><em>${k}/${c.lines.length}</em></button>`}).join("")}</div></div>`).join("")}
  <input type="search" id="libq" placeholder="Search 3,865 openings" value="${esc(T.q)}" aria-label="Search openings"><div id="libr">${libHtml()}</div>`;loadLib()}
 else if(T.view==="course"){const c=COURSES.find(c=>c.id===T.c);H=`${back()}<h1>${c.name}</h1><p class="dim">${c.blurb}</p><details><summary>Plans to remember</summary>${c.plan.map(p=>`<p>${p}</p>`).join("")}</details><button class="btn" data-a="spar" data-v="${c.id}">Practise against real replies</button>${trapsOf(c).length?`<div class="rows"><button class="rw" data-a="traps" data-v="${c.id}"><span>Punish mistakes<small>Common errors in this opening</small></span><em>${trapsOf(c).filter(t=>S.prog["trap/"+t.k]).length}/${trapsOf(c).length}</em></button></div>`:""}<div><h2>Lines</h2><div class="rows">${c.lines.map(l=>{const f=freq(c,l);return`<button class="rw" data-a="line" data-v="${l.key}"><span>${l.name}<small>${f!=null?`In ${pct(f)} of these games. `:""}${l.why}</small></span>${st(l.key)}</button>`}).join("")}</div></div>`}
 else if(T.view==="fam"){const a=(LIB||[]).map((x,i)=>[x,i]).filter(([x])=>x.n.split(":")[0]===T.fam);H=`${back()}<h1>${esc(T.fam)}</h1><div>${rowsHtml(a.sort((p,q)=>gl(q[0])-gl(p[0])||p[0].m.length-q[0].m.length),T.more||40)}</div>`}
 $("panel").innerHTML=H;act([])}
const back=()=>`<button class="ico back" data-a="home" aria-label="All openings">${I("prev")}</button>`;
/* share of all games, in 1/100 of a percent, that reach a library line in my rating band */
const gl=x=>x.g?x.g[band()]:0;
/* how often a line comes up: the opponent's choices up to where it leaves the other lines of the course */
const FREQ=new Map();function common(c){const a=c.lines.map(l=>l.moves.map(m=>m.s));let k=0;while(a.every(x=>x[k]!=null&&x[k]===a[0][k]))k++;return a[0].slice(0,k)}
function freq(c,l){const id=l.key+band();if(FREQ.has(id))return FREQ.get(id);if(!EXP)return null;const o=c.lines.filter(x=>x!==l),k0=common(c).length,t=new Tree();let f=1,r=null;
 for(let i=0;i<l.moves.length;i++){const opp=(i%2?"b":"w")!==c.side,s=l.moves[i].s;if(i>=k0&&opp){const e=played(t.cur.fen),m=e&&e.mv.find(y=>y.s===s);if(!m){f=null;break}f*=m.p;const same=o.some(x=>x.moves.length>i&&x.moves.slice(0,i+1).every((y,j)=>y.s===l.moves[j].s));if(!same){r=f;break}}t.add(s)}
 FREQ.set(id,r);return r}
function trapLine(t){return{key:"trap/"+t.k,name:t.n,side:t.s,from:t.f,trap:t,moves:t.m.split(" ").map((s,i)=>({s,n:i===t.f?t.t:i===t.f-1&&t.p?`Played in ${t.p}% of games here, under 1200.`:""}))}}
const trapsOf=c=>(TRAPS||[]).filter(t=>t.c===c.id);
function rowsHtml(a,max){return a.slice(0,max).map(([x,i])=>`<button class="ln two" data-a="lib" data-v="${i}"><span><b>${esc(T.view==="fam"&&x.n.includes(":")?x.n.split(": ").slice(1).join(": "):x.n)}</b><small>${esc(numbered(START,x.m.split(" ")))}</small></span><em>${gl(x)?pct(gl(x)/1e4):""}</em></button>`).join("")+(a.length>max?`<button class="btn" data-a="more">Show more</button>`:"")}
function libHtml(){if(!LIB)return'<div class="wait"></div>';const q=T.q.trim().toLowerCase();
 if(q){const w=q.split(/\s+/),a=LIB.map((x,i)=>[x,i]).filter(([x])=>{const h=(x.e+" "+x.n).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");return w.every(y=>h.includes(y.normalize("NFD").replace(/[\u0300-\u036f]/g,"")))});return a.length?rowsHtml(a.sort((p,q)=>gl(q[0])-gl(p[0])),T.more||40):`<p>No opening matches “${esc(T.q)}”. Try a shorter name or an ECO code.</p>`}
 const f={};LIB.forEach(x=>{const k=x.n.split(":")[0];f[k]=Math.max(f[k]||0,gl(x))});return Object.entries(f).sort((a,b)=>b[1]-a[1]).slice(0,T.more||20).map(([k,n])=>`<button class="rw" data-a="fam" data-v="${esc(k)}"><span>${esc(k)}</span><em>${n?pct(n/1e4):""}</em></button>`).join("")+`<button class="btn" data-a="more">Show more</button>`}
function renderRun(R){const n=R.tree.cur,l=R.l,mine=!R.done&&(R.i%2?"b":"w")===l.side,m=l.moves[R.i],learn=R.mode==="learn",show=learn||R.bad>=2||R.soft>=2,arrows=[];
 if(mine&&show){const x=ideas(n.fen,m.s).m;if(x)arrows.push([x.from+x.to,"#7fa85c"])}
 drawBoard(n,{flip:l.side==="b",legal:mine,arrows});drawEval(false);$("sTop").hidden=$("sBot").hidden=true;
 const prev=R.i?l.moves[R.i-1]:null,opp=prev&&((R.i-1)%2?"b":"w")!==l.side,g=S.prog[l.key];let b="";
 if(R.done)b=learn?`<h2>End of the line</h2><p>${esc(prev.n)}</p>`:`<h2>${R.miss?`${R.miss} miss${R.miss>1?"es":""}`:l.trap?"Well found":"No mistakes"}</h2>${l.trap?`<p>${esc(l.trap.t)}</p>`:""}<p class="dim">Next review in ${GAP[g.box]} day${GAP[g.box]>1?"s":""}</p>`;
 else if(mine)b=`${R.msg?`<p class="warn">${esc(R.msg)}</p>`:learn&&opp&&prev.n?`<p class="dim"><b>${prev.s}</b> ${esc(prev.n)}</p>`:""}${learn||R.bad?`<p class="big"><b>${learn||R.bad>1?m.s:"Hint"}</b> ${esc(m.n)}</p>`:`<p class="big">${l.trap?`<b>${prev.s}</b> is a mistake. ${prev.n} `:""}Your move</p>`}`;
 $("panel").innerHTML=`<div class="bar" aria-hidden="true"><i style="width:${R.i/l.moves.length*100}%"></i></div><p class="dim">${esc((l.course?l.course.name+": ":"")+l.name)}</p><div class="les" aria-live="polite">${b}</div>${R.done?`<div class="row">${learn?`<button class="btn pri" data-a="drill">Play from memory</button>`:R.queue.length?`<button class="btn pri" data-a="nextq">Next (${R.queue.length})</button>`:`<button class="btn pri" data-a="again">Again</button>`}<button class="btn" data-a="playon">Play on</button><button class="btn" data-a="anline">Analyse</button></div>`:""}`;
 act([["quit","x","Close"],[learn?"drill":"learn",learn?"bulb":"book",learn?"Play from memory":"Show the lesson"],["again","redo","Restart"],["rback","prev","Back",{off:R.i<=(l.from||0)||!learn}],["rnext","next",learn?"Next":"Show the move",{off:R.done||!mine}]])}
function rback(){const R=T.run,lo=R.l.from||0;if(R.i<=lo)return;R.done=false;do{if(R.i<=lo)break;R.i--;R.tree.cur=R.tree.cur.par}while(R.i&&(R.i%2?"b":"w")!==R.l.side);R.msg="";render();step()}
function rnext(){const R=T.run,m=R.l.moves[R.i];if(R.mode==="drill"){R.miss++;R.bad=2;R.msg="";render();return}const n=R.tree.add(m.s);R.i++;R.msg="";sndFor(n);render();step()}

/* explorer */
const tally=(x,go)=>`<div>${x.mv.filter(m=>m.p>=.005).slice(0,12).map(m=>{const nm=go(m.s);return`<button class="ex" data-a="xm" data-v="${esc(m.s)}"><b>${esc(m.s)}</b><span class="p">${pct(m.p)}</span><span class="wdl" aria-label="White wins ${m.w}%, draw ${100-m.w-m.l}%, Black wins ${m.l}%"><i style="width:${m.w}%">${m.w>=18?m.w+"%":""}</i><i style="width:${100-m.w-m.l}%"></i><i style="width:${m.l}%">${m.l>=18?m.l+"%":""}</i></span>${nm?`<small>${esc(nm)}</small>`:""}</button>`}).join("")}</div>`;
function nextName(fen){const g=new Chess(fen),cur=BOOK&&BOOK.get(pos(fen));return s=>{try{g.move(s)}catch(e){return""}const b=BOOK&&BOOK.get(pos(g.fen()));g.undo();return b&&b.n&&!(cur&&cur.n===b.n)?b.n:""}}
const bandSeg=()=>seg("band",BANDS.map((t,i)=>[i,t]),band());
function renderExp(R){const n=R.tree.cur,x=played(n.fen),op=openingOf(R.tree.path()),N=R.tree.main();drawBoard(n,{flip:R.flip,legal:true});drawEval(false);$("sTop").hidden=$("sBot").hidden=true;
 $("panel").innerHTML=`${N.length?`<div class="mv">${moveBtns(R.tree.path(),n,true)}</div>`:""}<div><h2>${op?esc(op.n):"Explorer"}</h2><p class="dim">${x?`${x.n.toLocaleString("en-GB")} games from here`:EXP?"":"Loading"}</p></div>${x?tally(x,nextName(n.fen)):EXP?`<p>${new Chess(n.fen).isGameOver()?"The game is over.":"Too few games reached this position. Go back, or analyse it."}</p>`:'<div class="wait"></div>'}${bandSeg()}<p class="dim">Lichess ratings, blitz and longer. Bars show wins for White, draws and wins for Black.</p>`;scrollOn();
 act([["quit","x","Close"],["xflip","flip","Turn the board"],["xan","an","Analyse"],["xprev","prev","Back",{off:!n.par}],["xnext","next","Forward",{off:!n.kids[0]}]])}
/* practice: the opponent answers with moves people really play, in proportion */
async function spar(c){if(!EXP)await loadExp();if(!EXP)return;const R=T.run={kind:"spar",c,tree:new Tree(),pre:common(c),ok:0,tot:0,bad:0,msg:""};S.tab="open";$("main").scrollTop=0;render();sparStep(R)}
function sparStep(R){const n=R.tree.cur,g=new Chess(n.fen),mine=g.turn()===R.c.side,end=()=>{R.done=true;snd("ok");render()};if(g.isGameOver()||(n.ply>=(R.c.side==="w"?20:21)&&mine))return end();const auto=R.pre[n.ply];if(mine&&!auto){R.bad=0;return render()}
 let m=auto?{s:auto}:null;if(!m){const x=played(n.fen),a=x&&x.mv.filter(y=>y.p>=.03);if(!a||!a.length){R.opp=null;cpuMove(E,line(R.tree,n),myRating(),null).then(s=>{if(T.run!==R||R.tree.cur!==n)return;if(!s)return end();const k=R.tree.add(s);if(S.tab==="open"){sndFor(k);render()}sparStep(R)});return}let r=Math.random()*a.reduce((t,y)=>t+y.p,0);m=a.find(y=>(r-=y.p)<=0)||a[0]}
 setTimeout(()=>{if(T.run!==R||R.tree.cur!==n)return;const k=R.tree.add(m.s);R.opp=auto?null:m;if(S.tab==="open"){sndFor(k);render()}sparStep(R)},auto?320:700)}
const sparBook=R=>(courseIdx().get(pos(R.tree.cur.fen))||[]).filter(y=>y.c===R.c);
async function sparMove(a,b,p){const R=T.run,n0=R.tree.cur;if(R.done||R.wait||turnOf(n0)!==R.c.side)return render();const bk=sparBook(R),n=R.tree.add({from:a,to:b,promotion:p});if(!n)return render();sndFor(n);if(!R.bad)R.tot++;const hit=bk.find(y=>y.s===n.san);
 if(hit){const note=hit.l.moves[n0.ply].n;if(!R.bad)R.ok++;R.msg=`${n.san}. ${note||"The course move."}`;R.cls="best";render();return sparStep(R)}
 R.wait=true;R.msg="";render();const r=await judge(n,"open");if(T.run!==R)return;R.wait=false;if(!r){render();return}R.cls=r.cls;
 if(["inaccuracy","mistake","miss","blunder"].includes(r.cls)){R.bad++;R.msg=`${n.san} is ${r.cls==="inaccuracy"?"an":"a"} ${r.cls}. ${r.txt}`;R.best=r.best;n0.kids=n0.kids.filter(k=>k!==n);R.tree.cur=n0;snd("no");board.key=null;render();board.shake();return}
 if(!R.bad)R.ok++;R.msg=`${n.san} is fine.${bk.length?` The course plays ${bk[0].s}.`:""}`;render();sparStep(R)}
function renderSpar(R){const n=R.tree.cur,mine=!R.done&&!R.wait&&turnOf(n)===R.c.side&&n.ply>=R.pre.length,arrows=mine&&R.bad>1&&R.best?[[R.best,"#7fa85c"]]:[];drawBoard(n,{flip:R.c.side==="b",legal:mine,arrows});drawEval(false);$("sTop").hidden=$("sBot").hidden=true;const op=openingOf(R.tree.path());
 $("panel").innerHTML=`<p class="dim">${esc(R.c.name)}: practice</p><div class="les" aria-live="polite">${R.done?`<h2>${R.ok} of ${R.tot} right first time</h2><p class="dim">${op?esc(op.n):""}</p>`:`${R.wait?'<div class="wait"></div>':R.msg?`<p class="${R.bad?"warn":"dim"}">${esc(R.msg)}</p>`:""}${mine?`<p class="big">${R.opp?`<b>${esc(R.opp.s)}</b>, played in ${pct(R.opp.p)} of games here. `:n.ply>R.pre.length?`<b>${esc(n.san)}</b>. `:""}Your move</p>`:""}`}</div>${R.done?`<button class="btn pri" data-a="spar" data-v="${R.c.id}">Again</button><div class="row"><button class="btn" data-a="sparon">Play on</button><button class="btn" data-a="sparan">Analyse</button></div>`:""}`;act([["quit","x","Close"],["spar","redo","Restart",{v:R.c.id}]])}

/* ---------- games ---------- */
function gameNodes(g){return Tree.from(g).main()}
let RG="all";
function ratingHtml(){const L=ladder(),g=L.pts.filter(p=>p.e.set==null),c=[1,.5,0].map(v=>g.filter(p=>p.e.s===v).length);
 return`<div class="rate"><div class="hd"><div><p class="dim">${remote.user?esc(remote.user.name):"Your rating"}</p><b>${L.r}</b></div><button class="ico" data-a="settings" aria-label="Settings">${I("gear")}</button></div>${g.length?`<p id="rgt" class="dim" aria-live="polite"></p><svg id="rg" role="img" aria-label="Rating after each rated game"></svg><div class="hd">${seg("rg",[["all","All"],["90","90 d"],["30","30 d"]],RG)}<p class="dim">${c[0]} won, ${c[1]} drawn, ${c[2]} lost</p></div>`:'<p class="dim">Your rating moves after each rated game.</p>'}</div>`}
function ratingGraph(){const v=$("rg");if(!v)return;const L=ladder().pts,from=RG==="all"?0:Date.now()-RG*864e5,f=L.filter(p=>p.t>=from),i0=L.length-f.length,first=i0?L[i0-1].r:f[0]&&f[0].e.set==null?f[0].r-f[0].d:null;
 const P=(first!=null?[{r:first,start:1}]:[]).concat(f),w=v.clientWidth||340,h=150,R=42,top=10,bot=h-10;v.setAttribute("viewBox",`0 0 ${w} ${h}`);if(P.length<2){v.innerHTML=`<text x="0" y="${h/2}" class="ax">No rated games in this period</text>`;$("rgt").textContent="";return}
 const lo=Math.min(...P.map(p=>p.r)),hi=Math.max(...P.map(p=>p.r)),st=[10,20,50,100,200,500].find(x=>(hi-lo)/x<=3)||1000,a=Math.floor((lo-4)/st)*st,b=Math.max(a+st,Math.ceil((hi+4)/st)*st),X=i=>6+i*(w-R-12)/(P.length-1),Y=r=>bot-(r-a)/(b-a)*(bot-top);
 let H="";for(let y=a;y<=b;y+=st)H+=`<path class="gl" d="M0 ${Y(y)}H${w-R}"/><text class="ax" x="${w}" y="${Y(y)+4}" text-anchor="end">${y}</text>`;
 H+=`<path class="rl" d="M${P.map((p,i)=>X(i).toFixed(1)+" "+Y(p.r).toFixed(1)).join("L")}"/><g id="rgc"></g>`;v.innerHTML=H;
 const pick=i=>{const p=P[i];$("rgc").innerHTML=`<path class="cx" d="M${X(i)} ${top}V${bot}"/><circle cx="${X(i)}" cy="${Y(p.r)}" r="5"/>`;$("rgt").textContent=p.start?`Before: ${p.r}`:`${new Date(p.t).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}: ${p.r}${p.e.set!=null?", set by hand":` (${p.d>=0?"+":""}${p.d}), ${p.e.s===1?"won against":p.e.s?"drew with":"lost to"} ${p.e.opp}`}`};
 pick(P.length-1);const at=e=>{const x=v.getBoundingClientRect();pick(Math.max(0,Math.min(P.length-1,Math.round((e.clientX-x.left-6)/(w-R-12)*(P.length-1)))))};v.onpointermove=at;v.onpointerdown=at}
const syncBox=()=>remote.on&&!remote.user?`<button class="rw" data-a="nameset"><span>Guest<small>Progress stays on this device</small></span><em>Add a name</em>${I("next")}</button>`:"";
function renderGames(){const G=S.games;act([]);const dl=Object.fromEntries(ladder().pts.map(p=>[p.e.id,p.d]));
 const fix=G.filter(g=>g.me&&(g.fen||START)===START).slice(0,20).map(g=>({g,d:departure(gameNodes(g),g.me)})).filter(x=>x.d&&x.d.san&&x.d.by===x.g.me&&x.d.alts.length).slice(0,3);
 $("panel").innerHTML=ratingHtml()+syncBox()+(fix.length?`<h2>Openings to fix</h2><div class="rows">${fix.map(({g,d})=>`<button class="rw" data-a="${d.rec?"line":"gopen"}" data-v="${d.rec?d.rec.l.key:g.id}" ${d.rec?"":`data-p="${d.ply}"`}><span>${esc(d.name||"Opening")}<small>Move ${d.no}: ${esc(d.san)}, theory is ${esc(d.rec?d.rec.s:d.alts[0])}</small></span>${I("next")}</button>`).join("")}</div>`:"")
 +`<div class="hd"><h2>Games</h2><button class="ico" data-a="amenu" aria-label="Load a game">${I("plus")}</button></div>`+(G.length?`<div class="rows">${G.map(g=>{const op=openingOf(gameNodes(g)),v=g.me?score1(g):null,opp=g.me?(g.me==="w"?g.b:g.w):g.w+" vs "+g.b;return`<button class="rw" data-a="gopen" data-v="${g.id}"><i class="res ${v===1?"win":v===0?"los":""}" aria-label="${v===1?"Won":v===0?"Lost":"Draw"}"></i><span>${esc(opp)}<small>${op?esc(op.n.split(":")[0])+" · ":""}${new Date(g.date).toLocaleDateString(undefined,{day:"numeric",month:"short"})}</small></span><em>${dl[g.id]!=null?(dl[g.id]>=0?"+":"")+dl[g.id]:""}</em></button>`}).join("")}</div>`:'<p class="dim">Your finished games will appear here.</p>');ratingGraph()}
function openGame(id,ply){const g=S.games.find(g=>g.id===id);if(!g)return;const t=Tree.from(g);applyRv(t,g.rs===6&&g.rv,g.tv!==2);t.cur=ply!=null?(t.main()[ply-1]||t.root):t.root;openAn(t,{names:{w:g.w,b:g.b},me:g.me,gid:g.id,rt:g.rt,flip:g.me==="b",sum:g.sum&&g.sv===2?{txt:g.sum,ai:true}:null,view:ply!=null?"pos":"game"})}

/* ---------- controls ---------- */
function onMove(a,b,p){if(S.tab==="play")return playMove({from:a,to:b,promotion:p});if(S.tab==="open")return trainMove(a,b,p);const A=S.an;if(A.view==="key")return tryMove(a,b,p);const was=A.tree.cur,k=was.kids.length,n=A.tree.add({from:a,to:b,promotion:p});if(n&&isGame(A)&&(was.alt||was.kids.length>k))n.alt=true; /* a try, not part of the game */
 A.hl=null;sndFor(n);save();render();think()}
function go(n){if(!n)return;E.drop("coach");if(S.tab==="play"){S.play.tree.cur=n;render();const w=S.play.why&&whyNode();if(w)talk(w,"move")}else if(S.tab==="an"){T.kp=T.tr=null;S.an.tree.cur=n;S.an.hl=null;save();render();think()}else if(T.run&&T.run.kind==="exp"){T.run.tree.cur=n;render()}}
const tree=()=>S.tab==="play"?S.play&&S.play.tree:S.tab==="an"?S.an.tree:null;
async function copy(t,b){try{await navigator.clipboard.writeText(t);(b.querySelector("span")||b).textContent="Copied"}catch(e){sheet("Copy this text",`<textarea readonly id="cp">${esc(t)}</textarea>`);$("cp").select()}}
const ACT={
 close:closeSheet,start(){guard(()=>{closeSheet();S.set.mode==="online"&&remote.on?findGame():newGame()})},findoff(){stopFind();S.tab="play";render()},findcpu(){stopFind();S.set.mode="cpu";save("set");newGame()},netdraw(){closeSheet();netAct("draw")},netnodraw:()=>netAct("nodraw"),netclaim:()=>netAct("claim"),leave(){closeSheet();const P=S.play;if(live(P))netSend(P,"resign").catch(()=>{});endGame({r:P.side==="w"?"0-1":"1-0",why:"resignation"});const f=T.then;T.then=null;f&&f()},opp:v=>{S.set.opp=v;save("set");oppSheet()},oppset(){T.back=$("dlg").open;oppSheet()},oppdone(){T.sh="";T.back?sheetSetup():closeSheet()},settings:()=>settings(),look:v=>{S.set.look=v;applySet();save("set");settings()},
 why(){const P=S.play;P.why=!P.why;render();const w=P.why&&whyNode();if(w)talk(w,"move")},explain(){const n=S.an.tree.cur;S.an.view="pos";n.open=!n.open;render();if(n.open)talk(n,"position")},
 rg:v=>{RG=v;const y=$("main").scrollTop;render();$("main").scrollTop=y},coachset:()=>coachSheet(),cprov:v=>coachSheet(v),coachsave:(v,b)=>coachSave(b),coachoff(){coachAI.cfg={p:"off"};closeSheet();render()},coachsite(){coachAI.cfg=null;coachAI.cache.clear();closeSheet();render()},nameset:()=>nameSheet(),async nameoff(){store();try{await remote.leave()}catch(e){const m=$("nmerr");if(m)m.textContent="You need to be online to sign out.";return}remote.user=null;openSlot();status("guest");closeSheet();render();if(S.tab==="play"&&S.play){liveEval(S.play.tip);cpuTurn()}},
 mode:v=>{S.set.mode=v;setupRefresh()},side:v=>{S.set.side=v;setupRefresh()},tc:v=>{S.set.tc=v;setupRefresh()},
 rematch(){sheetSetup()},undo:takeBack,hint,prev(){const t=tree();if(t&&t.cur.par)go(t.cur.par)},next(){const t=tree();if(t&&t.cur.kids[0]){const n=t.cur.kids[0];sndFor(n);go(n)}},
 first(){go(tree().root)},flip(){S.an.flip=!S.an.flip;save();render()},pflip(){S.play.flip=!S.play.flip;closeSheet();render()},
 pmenu(){const P=S.play;sheet("Game",`${P.mode==="cpu"?switches():""}<div class="rows"><button class="rw" data-a="pflip"><span>Turn the board</span></button>${(P.rated||live(P))&&!P.over?"":`<button class="rw" data-a="anplay"><span>Analyse</span></button>`}${P.over?"":`${P.mode==="friend"?`<button class="rw" data-a="draw"><span>Agree a draw</span></button>`:""}${live(P)&&!P.net.draw?`<button class="rw" data-a="netdraw"><span>Offer a draw</span></button>`:""}<button class="rw" data-a="resign"><span>Resign</span></button>`}<button class="rw" data-a="copygame"><span>Copy game</span></button><button class="rw" data-a="rematch"><span>New game</span></button></div>`)},copygame:(v,b)=>copy(gameText(),b),
 resign(){closeSheet();if(live(S.play))return netAct("resign");const P=S.play,c=P.mode==="friend"?turnOf(P.tip):P.side;endGame({r:c==="w"?"0-1":"1-0",why:"resignation"})},draw(){closeSheet();endGame({r:"½-½",why:"agreement"})},
 anplay(){closeSheet();const P=S.play,t=Tree.from(P.tree.pack()),k=P.tree.cur.ply;t.cur=k?t.main()[k-1]:t.root;openAn(t,{flip:P.flip,me:vs(P)?P.side:null})},
 review(){const g=S.play.id;if(S.games.some(x=>x.id===g)){openGame(g);review()}else ACT.anplay()},review2:review,stoprev(){S.an.rev=null;E.drop("rev");render();think()},
 kline:keyLine,tryback:tryBack,tryprev(){const t=T.tr;if(t.cur!==t.root){t.cur=t.cur.par;tryShow()}},trynext(){const t=T.tr;if(t.cur.kids[0]){t.cur=t.cur.kids[0];sndFor(t.cur);tryShow()}},trycand:v=>tryMove(v.slice(0,2),v.slice(2,4),v[4]),offline(){const A=S.an;let n=A.tree.cur;while(n.alt)n=n.par;go(n)},kprev(){keyStep(-1)},knext(){keyStep(1)},view:v=>{S.an.view=v;T.kp=T.tr=null;save();render();if(v!=="game")think();if(v==="game"){const N=S.an.tree.main();if(N.length&&N.every(n=>n.r))talkGame(S.an)}},hl:v=>{T.pl=true;const h=HL[v];S.an.hl=S.an.hl===h?null:h;const y=$("panel");render();$("main").scrollTo({top:0,behavior:"smooth"})},
 cand:v=>{if(!v)return;onMove(v.slice(0,2),v.slice(2,4),v[4])},copypgn:(v,b)=>copy(pgn(S.an),b),copyfen:(v,b)=>copy(S.an.tree.cur.fen,b),
 keep:v=>{const A=S.an,N=A.tree.main(),nm=A.names||{w:"White",b:"Black"},id="g"+Date.now().toString(36),s=stats(N);A.me=v;A.gid=id;const last=new Chess(N[N.length-1].fen);const r=(A.res&&A.res!=="*"?A.res:last.isCheckmate()?(last.turn()==="w"?"0-1":"1-0"):"*").replace("1/2-1/2","½-½");S.games.unshift({id,date:Date.now(),w:nm.w,b:nm.b,me:v,r,...(A.sum&&A.sum.ai?{sum:A.sum.txt}:{}),why:"",fen:A.tree.root.fen,m:N.map(n=>n.san),acc:{w:gameAccuracy(s.w.a),b:gameAccuracy(s.b.a)},rv:packRv([A.tree.root,...N]),rs:6,tv:2,...(A.sum&&A.sum.ai?{sv:2}:{})});save();render()},
 amenu(){const has=S.tab==="an"&&S.an;sheet(has?"Load or copy":"Load",`<textarea id="ptxt" spellcheck="false" placeholder="Paste a PGN or a FEN" aria-label="PGN or FEN">${esc(S.draft)}</textarea><p id="perr" role="alert" class="warn"></p><button class="btn pri" data-a="loadtxt">Load</button><div class="rows"><button class="rw" data-a="edit"><span>Set up a position</span></button><button class="rw" data-a="fresh"><span>Starting position</span></button>${has?`<button class="rw" data-a="copygame"><span>Copy game<small>Moves, ratings and comments, to paste in a chat</small></span></button><button class="rw" data-a="copypgn"><span>Copy PGN</span></button><button class="rw" data-a="copyfen"><span>Copy FEN</span></button>`:""}</div>`)},
 loadtxt(){const e=loadText($("ptxt").value);if(e)$("perr").textContent=e;else{S.draft="";save()}},edit(){closeSheet();if(!S.an)S.an={tree:new Tree(),flip:false,view:"pos"};S.tab="an";E.drop("an");startEdit()},fresh(){closeSheet();openAn(new Tree())},
 tool:v=>{S.an.edit.tool=v;render()},clearb(){S.an.edit.p={};render()},eturn:v=>{S.an.edit.turn=v;render()},cr:v=>{const e=S.an.edit;e.cr=e.cr.includes(v)?e.cr.replace(v,""):e.cr.replace("-","")+v;render()},
 editok(){const e=S.an.edit,f=editFen(e),x=checkFen(f);if(x){e.err=x;render();return}openAn(new Tree(new Chess(f).fen()),{flip:S.an.flip})},editno(){S.an.edit=null;board.key=null;render();think()},
 home(){T.view="home";T.more=0;render();$("main").scrollTop=T.y||0},course:v=>{T.y=$("main").scrollTop;T.view="course";T.c=v;render();$("main").scrollTop=0},fam:v=>{T.y=$("main").scrollTop;T.view="fam";T.fam=v;T.more=0;render();$("main").scrollTop=0},more(){T.more=(T.more||(T.view==="fam"||T.q?40:20))+60;if(T.view==="home")$("libr").innerHTML=libHtml();else render()},
 line:v=>{const l=lineOf(v);if(l)runLine(l,S.prog[v]?"drill":"learn")},due(){const q=due();const l=lineOf(q.shift());if(l)runLine(l,"drill",q)},nextq(){const q=T.run.queue;const l=lineOf(q.shift());l?runLine(l,"drill",q):ACT.quit()},
 lib:v=>{const x=LIB[v],b=/Defen[cs]e|Defended|Declined|Accepted|Countergambit/.test(x.n.split(":")[0])&&!/Gambit Accepted.*Attack/.test(x.n)?"b":"w";sheet(esc(x.n),`<p>${esc(numbered(START,x.m.split(" ")))}</p><p class="dim">${x.e} · ${x.v>40?"better for White":x.v<-40?"better for Black":"about equal"} (${score({cp:x.v})})</p><div class="f"><span>Train as</span>${seg("lside",[["w","White"],["b","Black"]],T.ls=b)}</div><div class="row"><button class="btn pri" data-a="lrun" data-v="learn">Learn it</button><button class="btn" data-a="lrun" data-v="drill">Test me</button></div><button class="btn" data-a="lan">Open in analysis</button>`);T.lib=x},
 lside:(v,b)=>{T.ls=v;for(const x of b.parentNode.children)x.setAttribute("aria-pressed",x===b)},async lrun(v){await bookP;closeSheet();runLine(libLine(T.lib.n,T.lib.m,T.ls),v)},lan(){closeSheet();const t=Tree.from({m:T.lib.m.split(" ")});openAn(t,{flip:T.ls==="b"})},
 exp(){loadExp();T.y=$("main").scrollTop;T.run={kind:"exp",tree:new Tree(),flip:false};render();$("main").scrollTop=0},xm:v=>{if(S.tab==="an"){const n=S.an.tree.add(v);if(!n)return;S.an.hl=null;sndFor(n);save();render();return think()}const n=T.run.tree.add(v);if(n)sndFor(n);render()},xflip(){T.run.flip=!T.run.flip;render()},xprev(){const t=T.run.tree;if(t.cur.par)t.cur=t.cur.par;render()},xnext(){const t=T.run.tree;if(t.cur.kids[0]){t.cur=t.cur.kids[0];sndFor(t.cur)}render()},xan(){const R=T.run,m=R.tree.path().map(n=>n.san);T.run=null;const t=Tree.from({m});openAn(t,{flip:R.flip})},
 band:v=>{S.set.band=+v;save("set");render()},spar:v=>{const c=COURSES.find(c=>c.id===(v||T.run.c.id));spar(c)},sparon(){const R=T.run;guard(()=>{T.run=null;newGame({mode:"cpu",side:R.c.side,moves:R.tree.path().map(n=>n.san)})})},sparan(){const R=T.run;T.run=null;openAn(Tree.from({m:R.tree.path().map(n=>n.san)}),{flip:R.c.side==="b"})},
 traps:v=>{if(!TRAPS)return loadExp();const a=v?TRAPS.filter(t=>t.c===v):TRAPS,nw=a.filter(t=>!S.prog["trap/"+t.k]),q=(nw.length?nw:a.slice().sort((p,q)=>S.prog["trap/"+p.k].due-S.prog["trap/"+q.k].due)).slice(0,10).map(t=>"trap/"+t.k);const l=lineOf(q.shift());if(l)runLine(l,"drill",q)},
 quit(){T.run=null;render()},learn(){runLine(T.run.l,"learn",T.run.queue)},drill(){runLine(T.run.l,"drill",T.run.queue)},again(){runLine(T.run.l,T.run.mode,T.run.queue)},rback,rnext,
 playon(){const l=T.run.l;guard(()=>{T.run=null;newGame({mode:"cpu",side:l.side,moves:l.moves.map(m=>m.s)})})},anline(){const l=T.run.l;T.run=null;openAn(Tree.from({m:l.moves.map(m=>m.s)}),{flip:l.side==="b"})},
 gopen:(v,b)=>openGame(v,b.dataset.p!=null?+b.dataset.p:null),goplay(){S.tab="play";render()},pset:v=>{S.set.pieces=v;applySet();save("set");settings()},theme:v=>{S.set.theme=v;applySet();save("set");settings()}};
const setupRefresh=()=>{save("set");if($("dlg").open)sheetSetup();else render()},sheetSetup=()=>{T.sh="";sheet("New game",setupHtml()+`<button class="btn pri" data-a="start">${goText()}</button>`)},goText=()=>S.set.mode==="online"&&remote.on?"Find an opponent":"Play";
function settings(){T.sh="";const s=S.set,C={green:["#eef0e2","#7b9e64"],walnut:["#f0e0c6","#b0835a"],blue:["#e6ebf0","#7394b3"],slate:["#e4e6e5","#8d9692"]};sheet("Settings",`<div class="rows"><button class="rw" data-a="nameset"><span>${remote.user?esc(remote.user.name):"Guest"}<small id="syst">${syncText()}</small></span><em>${remote.user?"Account":remote.on?"Add a name":""}</em>${I("next")}</button><label class="rw"><span>Rating</span><input type="number" id="rat" min="100" max="2900" step="10" inputmode="numeric" value="${myRating()}"></label>
 <div class="rw"><span>Look</span>${seg("look",[["auto","Auto"],["light","Light"],["dark","Dark"]],s.look)}</div><div class="rw"><span>Board</span><span class="sws">${Object.entries(C).map(([k,c])=>`<button data-a="theme" data-v="${k}" aria-pressed="${s.theme===k}" aria-label="${k} board" style="background:repeating-conic-gradient(${c[1]} 0 25%,${c[0]} 0 50%) 0 0/50% 50%"></button>`).join("")}</span></div>
 <label class="rw"><span>Pieces</span><select id="pcset">${[["modern","Modern"],["rounded","Rounded"],["classic","Classic"]].map(([k,t])=>`<option value="${k}" ${k===s.pieces?"selected":""}>${t}</option>`).join("")}</select></label><label class="rw"><span>Sounds</span><input type="checkbox" class="sw" id="snd" ${s.sound?"checked":""}></label></div>
 <h3>During a game</h3>${switches()}
 <div class="rows"><button class="rw" data-a="coachset"><span>AI coach</span><em>${coachAI.cfg?esc(coachAI.cfg.n):"Not connected"}</em>${I("next")}</button></div>
 <details><summary>How moves are rated</summary><p class="dim">Your move and Stockfish's first choice are scored in the same search, then turned into expected points, from 0 (lost) to 1 (won). Points lost, using Chess.com's published limits plus 0.01 for engine noise: excellent up to 0.03, good up to 0.06, inaccuracy up to 0.11, mistake above. Before a move is criticised on a narrow margin, Stockfish looks again, deeper. A blunder loses more than 0.20 and also material, a checkmate or the game. A miss is a good chance let go without becoming worse. Chess.com's exact method is not public, so labels can differ.</p></details><p class="dim">Version of 27 December 2026, 23:30</p>
 <details><summary>Credits</summary><p class="dim"><a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">Stockfish.js 18</a> (GPLv3), <a href="https://lichess.org/api" target="_blank" rel="noopener">Lichess cloud evaluations</a>, <a href="https://github.com/lichess-org/chess-openings" target="_blank" rel="noopener">Lichess openings</a> (CC0), move percentages from 2.5 million games of the <a href="https://database.lichess.org" target="_blank" rel="noopener">Lichess database</a>, November 2026 (CC0), computer opponent built on <a href="https://github.com/CSSLab/maia-chess" target="_blank" rel="noopener">Maia</a> by the University of Toronto's CSSLab (GPLv3), <a href="https://github.com/jhlywa/chess.js" target="_blank" rel="noopener">chess.js</a> (BSD). Pieces: Staunty and Tatiana by sadsnake1 (CC BY-NC-SA 4.0), Classic by Colin M.L. Burnett (GPLv2+). Not affiliated with Chess.com or Lichess.</p></details>`)}
function applySet(){document.documentElement.dataset.board=S.set.theme;document.documentElement.dataset.pieces=S.set.pieces;if(S.set.look==="auto")delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=S.set.look;MY_RATING=myRating()}
function nameSheet(){T.sh="";const u=remote.user;if(!remote.on)return sheet("Account",'<p>Accounts are not switched on yet. Your progress is kept on this device.</p>');
 sheet(u?esc(u.name):"Your name",`${u?`<p class="dim">${syncText()}${T.dev?`, ${T.dev} device${T.dev>1?"s":""} linked`:""}.</p>`:""}<form id="nmf" class="fm"><input type="text" id="nm" maxlength="30" autocomplete="nickname" autocapitalize="words" placeholder="${u?"Switch to another name":"Name"}" aria-label="Name"><p id="nmerr" role="alert" class="warn"></p><button class="btn pri">Continue</button></form>
 <p class="dim">A new name creates an account${u?"":" and keeps this device's progress"}. A name that exists opens that account here. There is no password, so anyone who types a name can open it.</p>${u?`<button class="btn" data-a="nameoff">Sign out on this device</button>`:""}`)}
document.addEventListener("submit",async e=>{e.preventDefault();if(e.target.id==="askf"){const q=$("askq").value.trim().slice(0,300);$("askq").value="";if(q)talk(S.an.tree.cur,"question",q);return}if(e.target.id!=="nmf")return;const v=$("nm").value.trim(),b=e.target.querySelector("button");if(!v)return;b.disabled=true;
 try{await joinName(v);closeSheet();render();doSync();if(S.tab==="an")think();if(S.tab==="play"&&S.play){liveEval(S.play.tip);cpuTurn()}}catch(x){const m=$("nmerr");if(m){m.textContent=x.status===400?"Use letters, digits and spaces, 30 at most.":x.status===507?"This site has reached its limit of accounts.":"The server could not be reached. Try again.";b.disabled=false}}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-a],[data-n],[data-tab]");if(!b||b.disabled)return;if(b.dataset.tab){const t=b.dataset.tab;if(t==="open"&&S.tab==="open"){T.run=null;T.view="home"}S.tab=t;save();render();$("main").scrollTop=0;if(t==="an")think();if(t==="play")cpuTurn();return}
 if(b.dataset.try){T.tr.cur=NR[b.dataset.n];return tryShow()}if(b.dataset.n!=null){if(b.dataset.pos)S.an.view=b.dataset.pos==="key"?"key":"pos";$("main").scrollTop=0;return go(NR[b.dataset.n])}const f=ACT[b.dataset.a];f&&f(b.dataset.v,b)});
document.addEventListener("input",e=>{const t=e.target;if(t.id==="lv"){S.set.lv=+t.value;const l=LEVELS[t.value];t.previousElementSibling.innerHTML=`${l.n} <small>${l.elo}</small>`;save("set")}
 if(t.id==="libq"){T.q=t.value;T.more=0;$("libr").innerHTML=libHtml()}if(t.id==="ptxt"){S.draft=t.value.slice(0,60000);save()}});
document.addEventListener("change",e=>{const t=e.target;if(["sMe","sOpp","sBar","rated"].includes(t.id)){S.set[t.id]=t.checked;save("set");if(t.id==="rated")setupRefresh();else if(S.tab==="play"){render();if(S.play)liveEval(S.play.tip)}}if(t.id==="rat"){const v=Math.round(+t.value);if(v>=100&&v<=2900&&v!==myRating()){const now=Date.now();S.hist.push({id:"s"+now.toString(36),t:now,set:v});MY_RATING=v;save()}else t.value=myRating()}if(t.id==="snd"){S.set.sound=t.checked;save("set");snd("move")}if(t.id==="tc"){S.set.tc=t.value;save("set")}if(t.id==="pcset"){S.set.pieces=t.value;applySet();save("set")}});
$("dlg").addEventListener("click",e=>{if(e.target===$("dlg"))closeSheet()});
document.addEventListener("keydown",e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$("dlg").open)return;if(e.key==="ArrowLeft")S.tab==="open"?T.run&&T.run.kind==="exp"?ACT.xprev():T.run&&T.run.i&&T.run.mode==="learn"&&rback():tree()&&ACT.prev();if(e.key==="ArrowRight")S.tab==="open"?0:tree()&&ACT.next()});
$("dlg").addEventListener("close",()=>render());
document.addEventListener("toggle",e=>{if(e.target.id==="pls")T.pl=e.target.open;if(e.target.id==="xp")T.xp=e.target.open},true);
E.onstate=s=>{paintStatus();if(s==="failed"&&S.tab!=="open")render()};
function render(){NR=[];const t=S.tab,q=$("askq"),keep=q&&{v:q.value,f:document.activeElement===q};$("tabs").innerHTML=[["play","play","Play"],["an","an","Analyse"],["open","book","Openings"],["games","me","Me"]].map(([k,i,n])=>`<button data-tab="${k}" ${k===t?'aria-current="page"':""}>${I(i)}<span>${n}</span></button>`).join("");
 const solo=t==="games"||(t==="open"&&!T.run);$("stage").hidden=solo;$("main").classList.toggle("solo",solo);
 t==="play"?renderPlay():t==="an"?renderAn():t==="open"?renderOpen():renderGames();const p=$("askq");if(p&&keep){p.value=keep.v;if(keep.f)p.focus()}}
function boot(){let o=null;try{o=JSON.parse(localStorage.getItem(slot()))}catch(e){}try{restore(o)}catch(e){console.warn(e)}applySet();render();E.load();doSync();
 if(S.tab==="an")think();if(S.tab==="play"&&S.play){liveEval(S.play.tip);cpuTurn()}netKick()}
document.addEventListener("visibilitychange",()=>{if(document.hidden){store();if(remote.user)doSync()}else{netKick();if(Date.now()-sync.at>20000)doSync()}});
window.addEventListener("online",netKick);
boot();
if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
}
