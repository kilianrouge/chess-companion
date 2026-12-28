/* Move ratings. Cutoffs are the expected-points limits Chess.com publishes for its Classification V2
   (support.chess.com, "How are moves classified?"). Its exact curve is not public: this uses the open one from Lichess, the same for every player. */
var CLS={
 brilliant:{n:"Brilliant",g:"!!",c:"#1fb5a8"},great:{n:"Great",g:"!",c:"#5a86c4"},best:{n:"Best",g:"*",c:"#7faf45"},
 excellent:{n:"Excellent",g:"+",c:"#7faf45"},good:{n:"Good",g:"v",c:"#86a873"},book:{n:"Book",g:"b",c:"#b08a68"},
 forced:{n:"Forced",g:">",c:"#8f9894"},
 inaccuracy:{n:"Inaccuracy",g:"?!",c:"#edbf45"},mistake:{n:"Mistake",g:"?",c:"#f0913f"},miss:{n:"Miss",g:"x",c:"#f2705f"},blunder:{n:"Blunder",g:"??",c:"#e5392f"}};
var VAL={p:1,n:3,b:3,r:5,q:9,k:100},PN={p:"pawn",n:"knight",b:"bishop",r:"rook",q:"queen",k:"king"};
var MY_RATING=800;
/* Expected points for White or Black, 0 to 1. The same advantage is worth less to players who convert it less often. Measured on 31,000
   games with computer scores (tools/curve.py): three pawns up wins about 60% at 1000 on Lichess and 70% at 2200. That includes losses on
   time and games turned around, so the curve used here stays between those results and the open Lichess curve. */
const steep=()=>.00368; /* one curve for everyone: see tools/fit.md */
function ep(l,white,R){
 let v;if(l.mate!=null)v=l.mate>0?1:l.mate<0?0:.5;else v=1/(1+Math.exp(-steep(R)*l.cp));
 return white?v:1-v}
function endLine(g){return g.isCheckmate()?{cp:null,mate:g.turn()==="w"?-1:1,pv:[],end:g.turn()==="w"?"0-1":"1-0"}:{cp:0,mate:null,pv:[],end:"½-½"}}
/* material the side `by` wins by starting captures on sq */
function see(g,sq,by){
 const p=g.get(sq);if(!p||p.color===by)return 0;const o=by==="w"?"b":"w";
 const vs=c=>g.attackers(sq,c).map(s=>VAL[g.get(s).type]).sort((a,b)=>a-b);
 const rec=(v,a,d)=>!a.length||(a[0]===100&&d.length)?0:Math.max(0,v-rec(a[0],d,a.slice(1)));
 return rec(VAL[p.type],vs(by),vs(o))}
function pieces(g){const r=[];for(const row of g.board())for(const p of row)if(p)r.push(p);return r}
function hanging(g,color){const by=color==="w"?"b":"w";return pieces(g).filter(p=>p.color===color&&p.type!=="k").map(p=>({...p,loss:see(g,p.square,by)})).filter(p=>p.loss>0).sort((a,b)=>b.loss-a.loss)}
function material(g){let v=0;for(const p of pieces(g))if(p.type!=="k")v+=(p.color==="w"?1:-1)*VAL[p.type];return v}
const matOf=fen=>{let v=0;for(const c of fen.split(" ")[0]){const x=VAL[c.toLowerCase()];if(x&&x<100)v+=c<"a"?x:-x}return v};
/* What the last moves did to the material, seen by the side to move at node n. An exchange that is still going on is not a gain
   or a loss: up and dn compare with the balance before the exchange began. top and low also look back a few moves, to tell winning
   material from winning it back. n: {fen,san,to,cap,par} */
function prior(n){const s=n.fen.split(" ")[1]==="w"?1:-1,X=[];for(let q=n;q&&X.length<10;q=q.par)X.push(q);const b=X.map(x=>matOf(x.fen)*s),chk=x=>/[+#]/.test(x.san||""),cap=x=>x.cap||x.promo;let k=0;
 for(let i=0;i<Math.min(7,X.length-1);i++){if(cap(X[i]))k=i+1;else if(!chk(X[i])&&!chk(X[i+1]))break}
 const up=Math.max(b[0],b[k]),dn=Math.min(b[0],b[k]);let top=up,low=dn;for(let j=k+1;j<X.length;j++)if(!(cap(X[j])&&cap(X[j-1]))){top=Math.max(top,b[j]);low=Math.min(low,b[j])}
 return{to:n.cap?n.to:null,cap:n.cap||null,now:b[0],up,dn,top,low}}
const flat=fen=>{const v=matOf(fen)*(fen.split(" ")[1]==="w"?1:-1);return{to:null,cap:null,now:v,up:v,dn:v,top:v,low:v}};
/* the same history for the other side */
const other=p=>({to:null,cap:null,now:-p.now,up:-p.dn,dn:-p.up,top:-p.low,low:-p.top});
/* what a line that ends with balance bal really brings: new material, material won back, or only the end of an exchange */
function gained(bal,p){if(bal-p.now<1)return{k:"",v:0};if(bal-p.top>=1)return{k:"wins",v:bal-p.top};if(bal-p.up>=1)return{k:"wins back",v:bal-p.up};return{k:"even",v:0,part:bal<=p.up-1}}
/* balance if the side to move first finishes the exchange the opponent has just made */
function calm(g,p){const s=g.turn()==="w"?1:-1;return material(g)+(p&&p.to?s*see(g,p.to,g.turn()):0)}
/* material balance (White minus Black) once a line calms down. If the line stops on a capture, the recapture is counted too */
function settle(fen,pv,max=9){
 const g=new ChessLib.Chess(fen);let bal=material(g),n=0;
 for(let i=0;i<Math.min(pv.length,max);i++){let m;try{m=g.move({from:pv[i].slice(0,2),to:pv[i].slice(2,4),promotion:pv[i][4]})}catch(e){break}
  const nx=pv[i+1],t=nx&&g.get(nx.slice(2,4));if(!(t||(nx&&nx[4]))&&(!g.inCheck()||!nx)){bal=material(g);if(!nx&&m.captured)bal+=(m.color==="w"?-1:1)*see(g,m.to,g.turn());n=i+1}}
 return{bal,n}}
function amount(v){v=Math.abs(v);return v<1?"nothing":v===1?"a pawn":v===2?"about two pawns' worth of material":v===3?"a minor piece":v===4?"a piece and a pawn":v===5?"a rook":v<8?"more than a rook's worth of material":v<=10?"a queen's worth of material":"a lot of material"}
function pvSan(fen,pv,n=6){const g=new ChessLib.Chess(fen),r=[];for(const u of pv.slice(0,n)){try{r.push(g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san)}catch(e){break}}return r}
function numbered(fen,sans){const p=fen.split(" ");let n=+p[5],w=p[1]==="w",o="";sans.forEach((s,i)=>{if(w)o+=(o?" ":"")+n+"."+s;else{o+=(o?" ":"")+(i?"":n+"...")+s;n++}w=!w});return o}
/* What a move does, as verb phrases */
/* prev: what prior() returns, or just the square of the capture that came before */
function ideas(fen,mv,prev){
 const g=new ChessLib.Chess(fen),me=g.turn(),op=me==="w"?"b":"w",hb=hanging(g,me);let m;
 try{m=g.move(typeof mv==="string"&&/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(mv)?{from:mv.slice(0,2),to:mv.slice(2,4),promotion:mv[4]}:mv)}catch(e){return{san:"",list:[],m:null}}
 const L=[],p=m.piece,home=me==="w"?"1":"8";
 if(g.isCheckmate())return{san:m.san,m,list:["is checkmate"]};
 const risk=see(g,m.to,op),cv=m.captured?VAL[m.captured]:0;
 if(m.captured){const free=!risk,net=cv-risk,to=prev&&typeof prev==="object"?prev.to:prev,owed=prev&&typeof prev==="object"?prev.top-prev.now:0;L.push(to===m.to?`recaptures the ${PN[m.captured]}`:owed>=1&&net>0&&net<=owed?(net>=cv?`wins back a ${PN[m.captured]}`:`wins back material by taking the ${PN[m.captured]}`):free?`takes the ${PN[m.captured]} for free`:net>0?`wins material by taking the ${PN[m.captured]}`:net<0?`gives up the ${PN[m.piece]} for a ${PN[m.captured]}`:`trades on ${m.to}`)}
 if(m.promotion)L.push(`promotes to a ${PN[m.promotion]}`);
 if(m.isKingsideCastle()||m.isQueensideCastle())L.push("brings the king to safety");
 const hit=pieces(g).filter(t=>t.color===op&&(t.type==="k"?g.inCheck()&&g.attackers(t.square,me).includes(m.to):g.attackers(t.square,me).includes(m.to)&&(see(g,t.square,me)>0)));
 if(!risk&&hit.length>1)L.push(`forks the ${hit.sort((a,b)=>VAL[b.type]-VAL[a.type]).slice(0,2).map(t=>PN[t.type]+(t.type==="k"?"":" on "+t.square)).join(" and the ")}`);
 else{if(g.inCheck())L.push("gives check");const t=hit.find(t=>t.type!=="k");if(t&&!risk)L.push(`attacks the ${PN[t.type]} on ${t.square}`)}
 /* pieces of mine that now see through the square just left */
 const old=new ChessLib.Chess(fen);for(const t of pieces(g)){if(t.color!==op||L.length>2)continue;const was=old.attackers(t.square,me),by=g.attackers(t.square,me).find(s=>s!==m.to&&!was.includes(s)&&"brq".includes(g.get(s).type));
  if(by&&(t.type==="k"||see(g,t.square,me)>0))L.push(t.type==="k"?`uncovers a check from the ${PN[g.get(by).type]} on ${by}`:`uncovers an attack by the ${PN[g.get(by).type]} on the ${PN[t.type]} on ${t.square}`)}
 const ha=new Set(hanging(g,me).map(x=>x.square)),sv=hb.find(x=>x.square===m.from?!ha.has(m.to):!ha.has(x.square)&&g.get(x.square)&&g.get(x.square).color===me);
 if(sv)L.push(sv.square===m.from?`moves the ${PN[sv.type]} out of danger`:`protects the ${PN[sv.type]} on ${sv.square}`);
 if((p==="n"||p==="b")&&m.from[1]===home&&!m.captured)L.push(`develops the ${PN[p]}`);
 if(p==="p"&&"de".includes(m.to[0])&&"45".includes(m.to[1])&&!m.captured)L.push("takes space in the centre");
 else if(p==="n"&&["d4","e4","d5","e5"].includes(m.to))L.push("puts the knight on a strong central square");
 if(p==="p"&&passed(g,m.to,me))L.push("pushes a passed pawn");
 if(p==="r"&&fileState(g,m.to[0],me)!=="closed"&&m.from[0]!==m.to[0])L.push(`puts the rook on the ${fileState(g,m.to[0],me)} ${m.to[0]} file`);
 if(p==="k"&&endgame(g)&&!L.length)L.push("activates the king");
 return{san:m.san,m,list:L,risk,hit}}
function phrase(i,max=2){const l=i.list.slice(0,max);return l.length?l.join(" and "):""}
function pawns(g,c){return pieces(g).filter(p=>p.type==="p"&&(!c||p.color===c))}
function passed(g,sq,c){const f=sq.charCodeAt(0),r=+sq[1];return!pawns(g,c==="w"?"b":"w").some(p=>Math.abs(p.square.charCodeAt(0)-f)<2&&(c==="w"?+p.square[1]>r:+p.square[1]<r))}
function fileState(g,f,c){const a=pawns(g).filter(p=>p.square[0]===f);return!a.length?"open":!a.some(p=>p.color===c)?"half-open":"closed"}
function endgame(g){let w=0,b=0;for(const p of pieces(g))if(!"pk".includes(p.type))p.color==="w"?w+=VAL[p.type]:b+=VAL[p.type];return w<=13&&b<=13}

function safeExit(g,from,op){return g.moves({square:from,verbose:true}).some(m=>{g.move(m);const ok=!see(g,m.to,op);g.undo();return ok&&!m.captured})}
/* prev: {ev, loss} of the position before the opponent's move. Returns {cls,loss} */
/* Today's Stockfish reports milder numbers than the version Lichess's winning-chance curve was made for: its +3.0 is that version's +4.8.
   MILD translates before the curve is applied (medians over 2,081 moves). Below one pawn the two agree. Shown scores are not touched. */
const MILD=[[0,0],[45,30],[80,78],[125,155],[175,275],[250,450],[350,620],[450,745],[575,900],[800,1240]];
function unmild(cp){const a=Math.abs(cp);let i=1;while(i<MILD.length-1&&a>MILD[i][0])i++;const[p,q]=[MILD[i-1],MILD[i]];return Math.sign(cp)*(p[1]+(a-p[0])*(q[1]-p[1])/(q[0]-p[0]))}
const cpOf=l=>l.end?(l.end==="½-½"?0:l.mate>0?1500:-1500):l.mate!=null?(l.mate>0?1500:-1500):Math.max(-1500,Math.min(1500,l.cp)); /* a mate is a very large score, so a slower win is not an error */
const chance=(l,white)=>ep({cp:unmild(cpOf(l))},white); /* for accuracy, which follows Lichess's formula */
/* Chess.com's model: its published cutoffs in expected points (.02 .05 .10 .20), on a curve that depends on the player's rating. Curve, Miss, Great and
   Blunder rules were worked out from published Chess.com reviews (about 1,000 games of titled players, 17 of players rated 400 to 830): tools/fit.md.
   LINK puts the scores of the Stockfish used here on the scale of Chess.com's engine. */
const LINK=[[0,0],[32,30],[53,59],[86,98],[121,148],[165,220],[219,315],[281,410],[340,490],[446,643],[585,793],[800,1050]];
function link(cp){const a=Math.abs(cp);let i=1;while(i<LINK.length-1&&a>LINK[i][0])i++;const[p,q]=[LINK[i-1],LINK[i]];return Math.sign(cp)*(p[1]+(a-p[0])*(q[1]-p[1])/(q[0]-p[0]))}
const bend=R=>.003+.0019*(Math.max(300,Math.min(2800,R||800))-765)/1000;
const points=(l,white,R)=>1/(1+Math.exp(-bend(R)*link(cpOf(l))*(white?1:-1)));
/* Pawns lost that each praise allows: a base in centipawns, plus a share of the score. Only matters once a game is nearly decided. */
const ROOM=[[30,.05],[80,.15],[170,.40]];
function rate(fenBefore,node,evB,evA,opt={}){
 const g=new ChessLib.Chess(fenBefore),white=g.turn()==="w",legal=g.moves().length,u=node.from+node.to+(node.promo||"");
 const L=evB.lines,top=L[0],R=opt.rating||MY_RATING,novice=R<1200;
 const s=white?1:-1,E=l=>points(l,white,R);
 const eB=E(top),src=evA.lines[0],same=u===top.pv[0];
 const eA=E(src),loss=same?0:Math.max(0,eB-eA),cB=cpOf(top)*s,cA=cpOf(src)*s,drop=same?0:Math.max(0,cB-cA),out={loss,eB,eA,acc:accuracy(chance(top,white),same?chance(top,white):Math.min(chance(top,white),chance(src,white)))};
 if(opt.book&&loss<=.10&&!new ChessLib.Chess(node.fen).isCheckmate()){out.cls="book";return out}
 if(legal===1){out.cls="forced";return out}
 const after=new ChessLib.Chess(node.fen),op=white?"b":"w",me=white?"w":"b";
 const mated=after.isCheckmate(),recapture=opt.prevTo===node.to&&node.cap;
 /* offer: a piece newly left en prise. A piece already under attack counts only if it had a safe square to go to. */
 let sac=0,offer=0;if(!mated){const loose=new Set(hanging(g,me).map(x=>x.square));for(const p of hanging(after,me))if(p.type!=="p"){const v=p.loss-(node.cap?VAL[node.cap]:0),mine=p.square===node.to;sac=Math.max(sac,v);
   if(!loose.has(mine?node.from:p.square)||(mine&&safeExit(g,node.from,op)))offer=Math.max(offer,v)}}
 const second=L[1],e2=second?E(second):0;
 if((same||loss<.02&&drop<=30)&&offer>=(novice?1.9:2.5)&&eA>=.5&&(e2<.9||!second)&&!recapture&&node.piece!=="k"){out.cls="brilliant";return out}
 const pl=opt.prevLoss||0,given=opt.prevE==null?.5:opt.prevE; /* what the opponent's last move lost, and how I stood before it */
 /* Great: the one good move, above all when it punishes an error. Not a recapture, nor simply taking a piece left there. */
 if(same&&second&&!mated&&eA>=.45&&!recapture&&!(node.cap&&pl<.10&&see(g,node.to,me)>=3)&&eB-e2>=.13){out.cls="great";return out}
 if(same||loss<=.002&&drop<=5){out.cls="best";return out}
 const far=Math.min(1000,Math.abs(cB)),k=ROOM.findIndex(([c,m])=>drop<=c+m*far),byE=loss<=.02?0:loss<=.05?1:loss<=.10?2:3;
 let sev=Math.max(byE,k<0?3:k);if(sev===3&&byE<3&&(cB<-600||cB>600&&cA>600))sev=2;
 /* What the move gives away for good, against the position before it and against the best line, followed for 7 and for 14 plies */
 const open=l=>l.mate==null||Math.abs(l.mate)>3,pr=node.par?prior(node.par):flat(fenBefore),bal=(f,l,n)=>settle(f,l.pv||[],n).bal*s,soon=bal(node.fen,src,7),fin=bal(node.fen,src,14),
  gone=pr.dn-fin,gone7=pr.dn-soon,extra=open(src)&&open(top)?Math.min(bal(fenBefore,top,7)-soon,bal(fenBefore,top,14)-fin):0,gift=drop>=100&&open(src)&&sure(fin,cA)?Math.min(gone,extra):0;
 const mateIn=l=>l.mate==null||l.end?0:l.mate*s,down=mateIn(src)<0&&mateIn(top)>=0?-mateIn(src):0;if(down)sev=3;
 out.gift=gift;out.cls=["excellent","good","inaccuracy","mistake"][sev];
 if(mateIn(top)>0&&!(mateIn(src)>0)&&!src.end&&(mateIn(top)<=2||pl>=.10&&drop>=300))out.cls="miss"; /* a checkmate not seen */
 else if(sev===3&&loss>.10&&pl>=.10&&eA>=given-.10)out.cls="miss"; /* hands back what the opponent's last error gave */
 else if(sev===3&&loss>=.22&&eB>=.3&&(Math.min(gone,gone7)>=1||loss>=.5||down))out.cls="blunder"; /* a big swing with material lost, from a position that was not lost already */
 else if(down===1||gift>=5&&eB>=.1)out.cls="blunder"; /* on purpose stricter than Chess.com: a queen or rook given away, or mate in one allowed */
 else if(gift>=2.5||eB<.25&&gone>=2&&gone7>=1&&drop>=40)out.cls="mistake"; /* a piece given away in a lost position */
 return out}
/* public Lichess accuracy formula, on expected points */
function accuracy(b,a){return Math.max(0,Math.min(100,103.1668*Math.exp(-4.354*(b-a))-3.1669+1))}
function gameAccuracy(a){if(!a.length)return null;const m=a.reduce((x,y)=>x+y,0)/a.length,h=a.length/a.reduce((x,y)=>x+1/Math.max(y,5),0);return(m+h)/2}

/* Is a claim about material in line with the engine's score? bal and cp are seen by the same side */
const sure=(bal,cp)=>bal>=1?cp>=45*Math.min(bal,6):bal<=-1?cp<=-45*Math.min(-bal,6):true;
const home=(g,c)=>pieces(g).filter(p=>p.color===c&&"nb".includes(p.type)&&p.square[1]!==(c==="w"?"1":"8")).length;
const kingSq=(g,c)=>pieces(g).find(p=>p.type==="k"&&p.color===c).square;
/* What side c gets out of an engine line: a check or fork, a break in the centre against an uncastled king, or a target that falls.
   Returns the number of half-moves needed to show it, and the words. */
function point(fen,pv,c,node){
 const o=c==="w"?"b":"w",C=c==="w"?"White":"Black",O=c==="w"?"Black":"White",g0=new ChessLib.Chess(fen),k0=kingSq(g0,o),stuck="de".includes(k0[0])&&k0[1]===(o==="w"?"1":"8"),lead=home(g0,c)-home(g0,o),mine=kingSq(g0,c),safe="abcgh".includes(mine[0]);
 let n={fen,san:"",to:node&&node.to,cap:node&&node.cap,par:node&&node.par||null},tac=null,brk=null,hit=null;const gone=new Set();
 for(let k=0;k<Math.min(pv.length,11);k++){const g=new ChessLib.Chess(n.fen),own=g.turn()===c,u=pv[k],to=u.slice(2,4),t=g.get(to),win=own&&t&&n.to!==to?see(g,to,c):0,i=ideas(n.fen,u,prior(n));if(!i.m)break;
  if(own){
   if(!tac&&k<5){const x=i.list.find(l=>/^(forks|uncovers|is checkmate)/.test(l))||(k<3&&i.list.find(l=>/^attacks the (queen|rook)/.test(l)));if(x)tac={k,t:x,san:i.san}}
   if(!brk&&k<6&&stuck&&(safe||lead>=2)&&i.m.piece==="p"&&("de".includes(to[0])&&"45".includes(to[1])))brk={k,san:i.san};
   if(!hit&&win>=1)hit={k,sq:to,p:t.type,san:i.san,win}}
  n={fen:i.m.after,san:i.san,to:i.m.to,cap:i.m.captured,promo:i.m.promotion,par:n}}
 /* no single blow: which enemy piece or pawn comes under more pressure? */
 let press=null;if(!tac&&!brk&&!hit){const m=Math.min(pv.length-1,4),g1=new ChessLib.Chess(fen);try{for(const u of pv.slice(0,m+1))g1.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch(e){}
  for(const q of pieces(g1))if(q.color===o&&q.type!=="k"){const a=g1.attackers(q.square,c).length,b=g0.attackers(q.square,c).length,d=g1.attackers(q.square,o).length;if(a>b&&a>=2&&(!press||a-d>press.v))press={v:a-d,sq:q.square,p:q.type}}}
 return{tac,brk,hit,press,lead,C,O,k0,devC:home(g0,c),devO:home(g0,o)}}
/* tells the line up to its point. start: the text before it, bal: material the line wins, if any */
function tellPoint(fen,pv,p,won){
 const show=k=>numbered(fen,pvSan(fen,pv,k+1));let t="",dev=false;
 if(p.tac&&p.tac.k<3&&!(p.brk&&p.brk.k<p.tac.k)){t=`${show(p.tac.k)}${p.tac.k?`, and ${p.tac.san}`:", which"} ${p.tac.t}`;if(won)t+=`${p.tac.k?" and":" and"} ${won}`}
 else if(p.brk){t=`${show(p.brk.k)}, which opens the centre while ${p.O}'s king is still on ${p.k0}`;dev=p.lead>=1;if(won&&p.hit)t+=`, and ${won}`}
 else if(p.hit){t=won?`${show(p.hit.k)}, which ${won}`:`${show(p.hit.k)}, taking the ${PN[p.hit.p]} on ${p.hit.sq}`}
 else{t=show(Math.min(p.press?4:2,pv.length-1));t+=won?`, which ${won}`:p.press?`, with growing pressure on the ${PN[p.press.p]} on ${p.press.sq}`:""}
 return t+"."+(dev?` ${p.C} has developed ${p.devC} minor piece${p.devC>1?"s":""}, ${p.O} ${p.devO?"only "+p.devO:"none"}.`:"")}
/* One short coach paragraph about a move */
function explain(fenBefore,node,evB,evA,r){
 const g=new ChessLib.Chess(fenBefore),white=g.turn()==="w",s=white?1:-1,me=white?"w":"b",op=white?"b":"w",pr=node.par?prior(node.par):flat(fenBefore),it=ideas(fenBefore,node.san,pr),does=phrase(it),top=evB.lines[0];
 const after=new ChessLib.Chess(node.fen);
 /* a good move that leaves a piece to be taken needs a word about it */
 const loose=()=>{const a=evA.lines[0];if(!a||!a.pv||!a.pv[0]||a.mate!=null)return"";const h=hanging(after,me).filter(x=>x.type!=="p"&&see(after,x.square,op)-(node.cap&&x.square===node.to?VAL[node.cap]:0)>=2).sort((x,y)=>VAL[y.type]-VAL[x.type])[0];if(!h)return"";
  const O=white?"Black":"White",take=a.pv[0].slice(2,4)===h.square,fall=pr.dn-settle(node.fen,a.pv,7).bal*s>=2,line=numbered(node.fen,pvSan(node.fen,a.pv,4));
  return take&&fall?` The ${PN[h.type]} on ${h.square} is lost, but no move saves the material.`:take?` The ${PN[h.type]} on ${h.square} can be taken, but you get the material back: ${line}.`.replace("you get",`${white?"White":"Black"} gets`):` The ${PN[h.type]} on ${h.square} is attacked, but ${O} has something better or more urgent: ${line}.`};
 if(after.isCheckmate())return"Checkmate.";if(after.isStalemate())return"Stalemate. The game is a draw.";
 const best=top.pv[0],bi=ideas(fenBefore,best,pr),forced=top.mate!=null&&top.mate*s>0,end=settle(fenBefore,top.pv,14).bal*s,G=gained(end,pr),okB=forced||top.mate==null&&sure(end,top.cp*s),won=okB&&G.v?`${G.k} ${amount(G.v)}`:"";
 /* the best move, with what it prepares */
 const own=pvSan(fenBefore,top.pv,6).filter((x,i)=>i%2===0),castle=own.slice(1).some(x=>x.startsWith("O-O"))&&"de".includes(kingSq(g,me)[0]),bl=bi.list.slice(0,2).join(" and ")+(castle&&bi.list.length<2?`${bi.list.length?" and ":""}prepares to castle`:"");
 const bestTxt=forced?`${bi.san} forces checkmate in ${Math.abs(top.mate)}.`:won?`${bi.san} was best and ${won}.`:`${bi.san} was best${bl?": it "+bl:""}.`,c=r.cls;
 if(c==="book")return does?`Known opening theory. It ${does}.`:"Known opening theory.";
 if(c==="forced")return"The only legal move.";
 if(c==="brilliant")return`A sound sacrifice. ${node.san} offers material, and taking it does not help the opponent.`;
 if(c==="great")return`The only move that keeps the ${r.eA>=.58?"advantage":"balance"} here${does?". It "+does:""}.`;
 if(c==="best"||c==="excellent"||c==="good"){let t=does?`${node.san} ${does}.`:c==="best"?"The engine's first choice.":"A sound move.";if(c==="good")t+=" "+bestTxt.replace(" was best"," was a little better");return t+loose()}
 const OP=white?"Black":"White",l=evA.lines[0];if(!l||!l.pv[0])return bestTxt;
 if(l.mate!=null&&l.mate*s<0)return`This allows checkmate in ${Math.abs(l.mate)}, starting with ${ideas(node.fen,l.pv[0]).san}. ${bestTxt}`;
 const fin=settle(node.fen,l.pv,14).bal*s,lost=l.mate==null&&sure(fin,l.cp*s)?pr.dn-fin:0,missed=forced||r.eB>=.6&&r.eA>=.42;
 if(lost<1&&missed){if(forced)return`It misses a forced checkmate. ${bestTxt}`;
  if(G.k==="even"&&bi.m&&bi.m.to===pr.to)return`It does not take back. ${bi.san} recaptures the ${PN[bi.m.captured]}${G.part?"":" and completes the exchange"}.`;
  const p=point(fenBefore,top.pv,me,node.par);return`${white?"White":"Black"} had a chance here. Stronger was ${tellPoint(fenBefore,top.pv,p,won)}`}
 const p=point(node.fen,l.pv,op,node.par?node:null);let t=`${OP}'s best answer is ${tellPoint(node.fen,l.pv,p,lost>=1?"wins "+amount(lost):"")}`;
 /* did the piece that moved stop guarding what falls? */
 if(p.hit&&p.hit.sq!==node.to&&g.attackers(p.hit.sq,me).includes(node.from)&&!after.attackers(p.hit.sq,me).includes(node.to))t+=` The ${PN[node.piece||"p"]} no longer protects ${p.hit.sq}.`;
 return`${t} ${bestTxt}`}
