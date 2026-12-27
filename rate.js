/* Move ratings. Cutoffs are the expected-points limits Chess.com publishes for its Classification V2
   (support.chess.com, "How are moves classified?"). Its exact rating curve is not public, so the slope is an estimate. */
var CLS={
 brilliant:{n:"Brilliant",g:"!!",c:"#1fb5a8"},great:{n:"Great",g:"!",c:"#5a86c4"},best:{n:"Best",g:"*",c:"#7faf45"},
 excellent:{n:"Excellent",g:"+",c:"#7faf45"},good:{n:"Good",g:"v",c:"#86a873"},book:{n:"Book",g:"b",c:"#b08a68"},
 tricky:{n:"Tricky",g:"!?",c:"#a579d6"},forced:{n:"Forced",g:">",c:"#8f9894"},
 inaccuracy:{n:"Inaccuracy",g:"?!",c:"#edbf45"},mistake:{n:"Mistake",g:"?",c:"#f0913f"},miss:{n:"Miss",g:"x",c:"#f2705f"},blunder:{n:"Blunder",g:"??",c:"#e5392f"}};
var VAL={p:1,n:3,b:3,r:5,q:9,k:100},PN={p:"pawn",n:"knight",b:"bishop",r:"rook",q:"queen",k:"king"};
var MY_RATING=800;
/* expected points for White or Black, 0 to 1 */
function ep(l,white,rating=MY_RATING){
 let v;if(l.mate!=null)v=l.mate>0?1:l.mate<0?0:.5;else{const k=.00368-(2300-Math.max(300,Math.min(2800,rating)))*7.9e-7;v=1/(1+Math.exp(-k*l.cp))}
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
/* material balance (White minus Black) once a line calms down */
function settle(fen,pv,max=9){
 const g=new ChessLib.Chess(fen);let bal=material(g),n=0;
 for(let i=0;i<Math.min(pv.length,max);i++){let m;try{m=g.move({from:pv[i].slice(0,2),to:pv[i].slice(2,4),promotion:pv[i][4]})}catch(e){break}
  const nx=pv[i+1],t=nx&&g.get(nx.slice(2,4));if(!(t||(nx&&nx[4]))&&!g.inCheck()){bal=material(g);n=i+1}}
 return{bal,n}}
function amount(v){v=Math.abs(v);return v<1?"nothing":v===1?"a pawn":v===2?"about two pawns' worth of material":v===3?"a minor piece":v===4?"a piece and a pawn":v===5?"a rook":v<8?"several pieces' worth of material":v<=10?"a queen's worth of material":"a lot of material"}
function pvSan(fen,pv,n=6){const g=new ChessLib.Chess(fen),r=[];for(const u of pv.slice(0,n)){try{r.push(g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san)}catch(e){break}}return r}
function numbered(fen,sans){const p=fen.split(" ");let n=+p[5],w=p[1]==="w",o="";sans.forEach((s,i)=>{if(w)o+=(o?" ":"")+n+"."+s;else{o+=(o?" ":"")+(i?"":n+"...")+s;n++}w=!w});return o}
/* What a move does, as verb phrases */
function ideas(fen,mv,prevTo){
 const g=new ChessLib.Chess(fen),me=g.turn(),op=me==="w"?"b":"w",hb=hanging(g,me);let m;
 try{m=g.move(typeof mv==="string"&&/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(mv)?{from:mv.slice(0,2),to:mv.slice(2,4),promotion:mv[4]}:mv)}catch(e){return{san:"",list:[],m:null}}
 const L=[],p=m.piece,home=me==="w"?"1":"8";
 if(g.isCheckmate())return{san:m.san,m,list:["is checkmate"]};
 const risk=see(g,m.to,op),cv=m.captured?VAL[m.captured]:0;
 if(m.captured){const free=!risk,net=cv-risk;L.push(prevTo===m.to?`recaptures the ${PN[m.captured]}`:free?`takes the ${PN[m.captured]} for free`:net>0?`wins material by taking the ${PN[m.captured]}`:net<0?`gives up the ${PN[m.piece]} for a ${PN[m.captured]}`:`trades on ${m.to}`)}
 if(m.promotion)L.push(`promotes to a ${PN[m.promotion]}`);
 if(m.isKingsideCastle()||m.isQueensideCastle())L.push("brings the king to safety");
 const hit=pieces(g).filter(t=>t.color===op&&(t.type==="k"?g.inCheck()&&g.attackers(t.square,me).includes(m.to):g.attackers(t.square,me).includes(m.to)&&(see(g,t.square,me)>0)));
 if(!risk&&hit.length>1)L.push(`forks the ${hit.sort((a,b)=>VAL[b.type]-VAL[a.type]).slice(0,2).map(t=>PN[t.type]).join(" and the ")}`);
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
function rate(fenBefore,node,evB,evA,opt={}){
 const g=new ChessLib.Chess(fenBefore),white=g.turn()==="w",legal=g.moves().length,u=node.from+node.to+(node.promo||"");
 const L=evB.lines,top=L[0],R=opt.rating||MY_RATING,novice=R<1200;
 const eB=ep(top,white,R),src=evA.lines[0],same=u===top.pv[0];
 const eA=ep(src,white,R);let loss=same?0:Math.max(0,eB-eA);const out={loss,eB,eA,acc:accuracy(ep(top,white,2300),same?ep(top,white,2300):Math.min(ep(top,white,2300),ep(src,white,2300)))};
 if(opt.book&&loss<=.10&&!new ChessLib.Chess(node.fen).isCheckmate()){out.cls="book";return out}
 if(legal===1){out.cls="forced";return out}
 const after=new ChessLib.Chess(node.fen),op=white?"b":"w",me=white?"w":"b";
 const mated=after.isCheckmate(),recapture=opt.prevTo===node.to&&node.cap;
 /* offer: a piece newly left en prise. A piece already under attack counts only if it had a safe square to go to. */
 let sac=0,offer=0;if(!mated){const loose=new Set(hanging(g,me).map(x=>x.square));for(const p of hanging(after,me))if(p.type!=="p"){const v=p.loss-(node.cap?VAL[node.cap]:0),mine=p.square===node.to;sac=Math.max(sac,v);
   if(!loose.has(mine?node.from:p.square)||(mine&&safeExit(g,node.from,op)))offer=Math.max(offer,v)}}
 const second=L[1],e2=second?ep(second,white,R):0;
 if((same||loss<.02)&&offer>=(novice?1.9:2.5)&&eA>=.5&&(e2<.9||!second)&&!recapture&&node.piece!=="k"){out.cls="brilliant";return out}
 if(same&&second&&(!g.inCheck()||legal>3)&&!recapture&&!mated&&eB-e2>=(novice?.12:.16)&&eA>=.4&&!(node.cap&&!sac&&see(g,node.to,me)>=2)){out.cls="great";return out}
 if(same||loss<=.001){out.cls="best";return out}
 if(loss<=.02){out.cls="excellent";return out}
 if(opt.prevLoss>=.10&&loss>=.10&&eA<=.62&&eA>=(opt.prevE??0)-.08){out.cls="miss";return out}
 if(loss<=.10){const i=ideas(fenBefore,node.san),retreat=white?node.to[1]<node.from[1]:node.to[1]>node.from[1];
  if(!recapture&&!retreat&&((offer>=2&&(evA.lines[0].pv[0]||"").slice(2,4)!==node.to)||i.list.some(x=>x.startsWith("forks")))){out.cls="tricky";return out}
  out.cls=loss<=.05?"good":"inaccuracy";return out}
 out.cls=loss<=.20?"mistake":"blunder";return out}
/* public Lichess accuracy formula, on expected points */
function accuracy(b,a){return Math.max(0,Math.min(100,103.1668*Math.exp(-4.354*(b-a))-3.1669+1))}
function gameAccuracy(a){if(!a.length)return null;const m=a.reduce((x,y)=>x+y,0)/a.length,h=a.length/a.reduce((x,y)=>x+1/Math.max(y,5),0);return(m+h)/2}

/* One short coach paragraph about a move */
function explain(fenBefore,node,evB,evA,r){
 const g=new ChessLib.Chess(fenBefore),white=g.turn()==="w",s=white?1:-1,it=ideas(fenBefore,node.san),me=phrase(it),top=evB.lines[0];
 const after=new ChessLib.Chess(node.fen);
 if(after.isCheckmate())return"Checkmate.";if(after.isStalemate())return"Stalemate. The game is a draw.";
 const best=top.pv[0],bi=ideas(fenBefore,best),bp=phrase(bi),bal0=material(g)*s,bs=settle(fenBefore,top.pv).bal*s-bal0;
 const bestTxt=top.mate!=null&&top.mate*s>0?`${bi.san} forces checkmate in ${Math.abs(top.mate)}.`:bs>=1?`${bi.san} was best and wins ${amount(bs)}.`:`${bi.san} was best${bp?": it "+bp:""}.`;
 const c=r.cls;
 if(c==="book")return me?`Known opening theory. It ${me}.`:"Known opening theory.";
 if(c==="forced")return"The only legal move.";
 if(c==="brilliant")return`A sound sacrifice. ${node.san} offers material, and taking it does not help the opponent.`;
 if(c==="great")return`The only move that keeps the ${r.eA>=.58?"advantage":"balance"} here${me?". It "+me:""}.`;
 if(c==="best"||c==="excellent"||c==="good"){let t=me?`${node.san} ${me}.`:c==="best"?"The engine's first choice.":"A sound move.";if(c==="good")t+=" "+bestTxt.replace(" was best"," was a little better");return t}
 const l=evA.lines[0],reply=l&&l.pv[0]?ideas(node.fen,l.pv[0],node.cap?node.to:null):null;let why="";
 if(l&&l.mate!=null&&l.mate*s<0)why=`This allows checkmate in ${Math.abs(l.mate)}, starting with ${reply.san}.`;
 else if(reply){const lost=bal0-settle(node.fen,l.pv).bal*s,rp=phrase(reply);
  if(lost>=1)why=`After ${reply.san} it loses ${amount(lost)}.`;else if(bs>=1&&!(top.mate!=null&&top.mate*s>0))return`It misses ${bi.san}, which wins ${amount(bs)}${bp?" and "+bp:""}.`.replace(/ and (takes|wins)[^.]*(?=\.)/,"");
  else why=`It gives the opponent ${reply.san}${rp?", which "+rp:""}.`}
 if(c==="tricky")return`${me?node.san+" "+me+". ":""}It sets a problem, though it is not the most accurate. ${bestTxt}`;
 return`${why} ${bestTxt}`}
