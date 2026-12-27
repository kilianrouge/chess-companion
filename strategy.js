/* Turns a position into words: verdict, urgent matters, plans for each side. */
function strategy(fen,ev,threat,pr){
 const g=new ChessLib.Chess(fen),W="w",B="b",N={w:"White",b:"Black"},op=c=>c==="w"?"b":"w",turn=g.turn();
 const P=pieces(g),of=(c,t)=>P.filter(p=>p.color===c&&(!t||t.includes(p.type))),file=s=>s.charCodeAt(0)-97,rank=(s,c)=>c==="w"?+s[1]:9-+s[1];
 const eg=endgame(g),mv=+fen.split(" ")[5],top=ev&&ev.lines[0];pr=pr||flat(fen);const mat=calm(g,pr);
 const sq=(f,r,c)=>String.fromCharCode(97+f)+(c==="w"?r:9-r),king={w:of(W,"k")[0].square,b:of(B,"k")[0].square},cr=fen.split(" ")[2];
 const S={};
 for(const c of[W,B]){const o=op(c),s=S[c]={},ps=of(c,"p"),fs=ps.map(p=>file(p.square)),os=of(o,"p");
  s.isolated=ps.filter(p=>!fs.includes(file(p.square)-1)&&!fs.includes(file(p.square)+1));
  s.doubled=[...new Set(fs.filter((f,i)=>fs.indexOf(f)!==i))];s.passed=ps.filter(p=>passed(g,p.square,c));
  s.backward=ps.filter(p=>{const f=file(p.square),r=rank(p.square,c);if(r>4||s.isolated.includes(p))return false;const nb=ps.filter(q=>Math.abs(file(q.square)-f)===1);
   if(nb.some(q=>rank(q.square,c)<=r))return false;return os.some(q=>Math.abs(file(q.square)-f)===1&&rank(q.square,c)===r+2)&&!os.some(q=>file(q.square)===f)});
  s.undev=of(c,"nb").filter(p=>rank(p.square,c)===1&&(p.type==="n"?"bg":"cf").includes(p.square[0]));
  const kf=file(king[c]),kr=rank(king[c],c);s.wing=kr<=2&&kf>=5&&!(kf===4)?"k":kr<=2&&kf<=2?"q":"c";s.canCastle=c==="w"?/[KQ]/.test(cr):/[kq]/.test(cr);
  s.shield=ps.filter(p=>Math.abs(file(p.square)-kf)<2&&rank(p.square,c)<=3&&rank(p.square,c)>kr).length;
  s.openRooks=of(c,"r").filter(r=>fileState(g,r.square[0],c)!=="closed");s.bpair=of(c,"b").length===2&&of(o,"b").length<2;
  s.hang=hanging(g,c);s.minors=of(c,"nb").length;s.q=of(c,"q").length;
  const bs=of(c,"b");s.bad=bs.length===1?(()=>{const col=x=>(file(x)+ +x[1])%2,b=bs[0],n=ps.filter(p=>col(p.square)===col(b.square)).length;return n>=5?b:null})():null;
  s.outposts=[];if(of(c,"n").length)for(let f=1;f<7;f++)for(let r=4;r<=6;r++){const x=sq(f,r,c),sup=ps.some(p=>Math.abs(file(p.square)-f)===1&&rank(p.square,c)===r-1),hit=os.some(p=>Math.abs(file(p.square)-f)===1&&rank(p.square,c)>r),occ=g.get(x);
   if(sup&&!hit&&!(occ&&occ.type==="p"&&occ.color===c))s.outposts.push({x,here:occ&&occ.color===c&&occ.type==="n",r})}
  s.outposts.sort((a,b)=>b.r-a.r);
  s.lead=0;for(const p of of(c,"nbrq"))if(rank(p.square,c)>1)s.lead++}
 const pawnAt=(x,c)=>{const p=g.get(x);return p&&p.type==="p"&&p.color===c};
 const lockE=pawnAt("e5",W)&&pawnAt("e6",B)&&pawnAt("d5",B)&&pawnAt("d4",W),lockD=pawnAt("d5",W)&&pawnAt("d6",B)&&pawnAt("e5",B)&&pawnAt("e4",W);
 const openC=pawns(g).filter(p=>"de".includes(p.square[0])).length<2;
 const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];

 /* verdict */
 let v;const nm=x=>x>0?"White":"Black";
 if(g.isCheckmate())v=`Checkmate. ${N[op(turn)]} wins.`;else if(g.isStalemate())v="Stalemate. The game is drawn.";else if(g.isInsufficientMaterial())v="Neither side can give mate. The game is drawn.";
 else if(top){const x=top.mate??top.cp;
  if(top.mate!=null)v=`${nm(x)} has a forced checkmate in ${Math.abs(x)}.`;
  else{const a=Math.abs(x);v=a<35?"The position is about equal.":a<90?`${nm(x)} is slightly better.`:a<200?`${nm(x)} has a clear advantage.`:a<500?`${nm(x)} is winning with careful play.`:`${nm(x)} is completely winning.`;
   const why=[];const m=mat*Math.sign(x);
   if(m>=1)why.push(m===1?"an extra pawn":m===2?"extra material":m===3?"an extra piece":"a big material lead");
   if(a>=35){const c=x>0?"w":"b",o=op(c);if(mv<=16&&S[c].lead-S[o].lead>=2)why.push("faster development");if(!eg&&S[c].wing!=="c"&&S[o].wing==="c"&&S[o].q+S[c].q>0)why.push("a safer king");if(S[c].passed.length&&eg)why.push("a passed pawn");if(S[c].bpair)why.push("the bishop pair");if(S[o].isolated.length+S[o].doubled.length>S[c].isolated.length+S[c].doubled.length+1)why.push("the healthier pawns")}
   if(why.length)v+=` Main reason${why.length>1?"s":""}: ${list(why.slice(0,3))}.`;
   if(m<=-1&&a>=35&&Math.abs(settle(fen,top.pv).bal-mat)<1)v+=` This is despite being down ${amount(m)}, so activity matters more than material here.`;
   if(a<35&&Math.abs(mat)>=1&&Math.abs(settle(fen,top.pv).bal-mat)<1)v+=` ${nm(mat)} has ${amount(mat)} more, and ${N[mat>0?"b":"w"]} has compensation in activity.`}}
 else v="Waiting for the engine's evaluation.";

 /* urgent */
 const now=[];
 if(!g.isGameOver()){
  if(g.inCheck())now.push({t:`${N[turn]} is in check`,d:"Dealing with the check comes before any plan.",sq:[king[turn]]});
  if(top){const i=ideas(fen,top.pv[0],pr),me=turn==="w"?1:-1,G=gained(settle(fen,top.pv).bal*me,pr),gain=G.v,line=()=>`The line is ${numbered(fen,pvSan(fen,top.pv,6))}.`;
   if(top.mate!=null&&top.mate*me>0)now.push({t:`${N[turn]} can force mate`,d:`Start with ${i.san}: ${numbered(fen,pvSan(fen,top.pv,7))}.`,ar:[top.pv[0]]});
   else if(gain>=2||(gain>=1&&i.m&&i.m.captured))now.push({t:`${N[turn]} can ${G.k==="wins"?"win":"win back"} ${amount(gain)}`,d:line(),ar:[top.pv[0]]});
   else if(G.k==="even"&&i.m&&i.m.captured&&i.m.to===pr.to)now.push({t:`${N[turn]} can recapture on ${pr.to}`,d:`${i.san} completes the exchange.`,ar:[top.pv[0]]})}
  if(threat&&threat.lines[0]){const o=op(turn),s=o==="w"?1:-1,tl=threat.lines[0],i=ideas(threat.fen,tl.pv[0]),G=gained(settle(threat.fen,tl.pv).bal*s,other(pr)),gain=G.v;
   if(tl.mate!=null&&tl.mate*s>0&&Math.abs(tl.mate)<6)now.push({t:`${N[o]} threatens checkmate`,d:`If ${N[turn]} does nothing, ${i.san} leads to mate in ${Math.abs(tl.mate)}.`,ar:[tl.pv[0]],bad:1});
   else if(i.san&&i.m&&gain>=1&&(i.m.captured||gain>=3)&&!i.list.some(x=>x.startsWith("moves the")||x.startsWith("trades")))now.push({t:`${N[o]} threatens ${i.san}`,d:`Left alone, it ${G.k} ${amount(gain)}.`,ar:[tl.pv[0]],bad:1})}
  if(!now.length){const h=S[turn].hang[0];if(h&&h.loss>=2)now.push({t:`The ${PN[h.type]} on ${h.square} needs attention`,d:"It is attacked more than it is defended.",sq:[h.square],bad:1})}}

 /* plans */
 const plans={};
 for(const c of[W,B]){const o=op(c),s=S[c],e=S[o],L=[],add=(w,t,d,q,ar)=>L.push({w,t,d,sq:q||[],ar:ar||[]}),ahead=mat*(c==="w"?1:-1);
  if(!eg&&mv<=16&&s.undev.length)add(90+s.undev.length,"Finish development",`${list(["n","b"].map(t=>{const q=s.undev.filter(p=>p.type===t);return q.length&&`the ${PN[t]}${q.length>1?"s":""} on ${list(q.map(p=>p.square))}`}).filter(Boolean)).replace(/^t/,"T")} ${s.undev.length>1?"have":"has"} not moved yet. Bring new pieces out before moving the same one twice.`,s.undev.map(p=>p.square));
  if(!eg&&mv<=4&&!of(c,"p").some(p=>"de".includes(p.square[0])&&rank(p.square,c)>=4)&&of(c,"p").filter(p=>"de".includes(p.square[0])).length===2)add(99,"Take space in the centre",`A pawn on ${sq(4,4,c)} or ${sq(3,4,c)} controls key squares and opens lines for the queen and a bishop.`,[sq(4,4,c),sq(3,4,c)]);
  if(!eg&&s.wing==="c"&&s.q+e.q>0)s.canCastle?add(94,"Castle soon",`The king on ${king[c]} is exposed if the centre opens.${openC?" The centre is already open, so this is urgent.":""}`,[king[c]]):add(75,"Look after the king","Castling is no longer possible. Keep the centre closed and trade queens if you can.",[king[c]]);
  if(!eg&&e.wing==="c"&&!e.canCastle&&e.q+s.q>0)add(80,"Open the centre",`${N[o]}'s king cannot castle. Pawn breaks and open files in the middle give an attack.`,[king[o]]);
  if(!eg&&s.wing!=="c"&&e.wing!=="c"&&s.wing!==e.wing)add(88,`Storm the ${e.wing==="k"?"kingside":"queenside"}`,`The kings are on opposite sides. Push the pawns in front of ${N[o]}'s king, since your own king does not live there. Speed matters more than material.`,[king[o]]);
  else if(!eg&&e.wing!=="c"&&e.shield<=1&&s.q&&s.minors>=1)add(78,"Attack the weakened king",`Few pawns protect ${N[o]}'s king. Bring the queen and one or two more pieces to that side.`,[king[o]]);
  if(!eg&&s.wing!=="c"&&s.shield<=1&&e.q)add(66,"Keep a defender near the king","The pawn cover is thin. Avoid moving the pawns that remain in front of the king.",[king[c]]);
  const dw=of(W,"p").some(p=>p.square[0]==="d"),db=of(B,"p").some(p=>p.square[0]==="d"),dd=dw&&db;
  const ip=dd?null:s.isolated.find(p=>p.square[0]==="d"),io=dd?null:e.isolated.find(p=>p.square[0]==="d");
  if(!eg&&ip&&rank(ip.square,c)>=4){const n=sq(3,rank(ip.square,c)+1,c);add(76,"Play actively around the isolated d pawn",`It gives open lines and a knight post on ${sq(4,5,c)}. Aim to push it to ${n} at a good moment and avoid trading many pieces.`,[ip.square,n])}
  if(io){const b=sq(3,rank(io.square,o)+1,o);add(74,`Blockade the isolated pawn on ${io.square}`,`Put a knight on ${b}, trade minor pieces, then attack the pawn with rooks.`,[io.square,b])}
  if(lockE){if(c==="w")add(77,"Play on the kingside","Your pawns on d4 and e5 point there and give space. Typical moves are Bd3, h4 or f4-f5.",["d4","e5"]);else if(pawnAt("c5",B))add(82,"Keep the pressure on d4","The pawn on c5 already attacks the base of White's chain. Pile up on d4 with ...Nc6 and ...Qb6, and trade on d4 when it suits you. The later break is ...f6.",["c5","d4"]);else add(82,"Break with ...c5","Attack the base of White's pawn chain at d4, then pile up on it with ...Nc6 and ...Qb6. The later break is ...f6.",["c5","d4"])}
  if(lockD){if(c==="w"&&pawnAt("c5",W))add(80,"Open the c file","The pawn on c5 already attacks d6. Trade when your rooks are ready to use the file.",["c5","d6"]);else if(c==="b"&&pawnAt("f5",B))add(82,"Keep pushing on the kingside","The pawn on f5 already attacks e4. Bring pieces toward White's king and consider ...f4.",["f5","e4"]);else if(c==="w")add(80,"Break with c5","Your pawns point to the queenside. Prepare c4 and c5 to open the c file.",["c5","d6"]);else add(82,"Break with ...f5","The centre is closed and your pawns point to the kingside. Prepare ...f5 and bring pieces toward White's king.",["f5","e4"])}
  const best=s.passed.slice().sort((a,b)=>rank(b.square,c)-rank(a.square,c))[0];
  if(best){const f=file(best.square),nx=sq(f,Math.min(8,rank(best.square,c)+1),c);add(eg?92:60,`Advance the passed pawn on ${best.square}`,`No enemy pawn can stop it. Support it with a rook from behind${eg?" and with the king":""}, and clear ${nx}.`,[best.square,nx])}
  const ob=e.passed.slice().sort((a,b)=>rank(b.square,o)-rank(a.square,o))[0];
  if(ob&&(eg||rank(ob.square,o)>=5)){const nx=sq(file(ob.square),Math.min(8,rank(ob.square,o)+1),o);add(eg?86:64,`Stop the pawn on ${ob.square}`,`Block it on ${nx}, best with a knight or the king.`,[ob.square,nx])}
  if(eg)add(ahead>=0?84:80,"Bring the king to the centre","With few pieces left the king is a strong fighter. Walk it toward the pawns.",[king[c]]);
  if(ahead>=3)add(85,"Trade pieces, keep pawns","You are ahead. Every trade brings you closer to a simple win. Avoid complications.");
  else if(ahead<=-3)add(83,"Avoid trades and set problems","You are behind, so keep pieces on the board, look for threats and make the win hard.");
  const of1=["c","d","e","f","b","a","g","h"].find(f=>fileState(g,f,c)!=="closed"&&!of(c,"r").some(r=>r.square[0]===f));
  if(of(c,"r").length&&of1&&!s.openRooks.length&&(mv>8||eg)){const st=fileState(g,of1,c);add(62,`Put a rook on the ${of1} file`,`It is ${st}, and rooks need open lines.${st==="half-open"?" There it presses the enemy pawn.":" Aim for the seventh rank."}`,[1,8].map(r=>of1+r))}
  if(s.outposts[0]&&!eg){const x=s.outposts[0];x.here?add(52,`Keep the knight on ${x.x}`,"No enemy pawn can chase it away. Build the attack around it.",[x.x]):add(63,`Bring a knight to ${x.x}`,"A pawn supports that square and no enemy pawn can attack it. A knight there is hard to remove.",[x.x])}
  const weak=[...e.backward,...e.isolated.filter(p=>p!==io)].filter(p=>!e.passed.includes(p)&&!of(c,"p").some(q=>q.square[0]===p.square[0]))[0];
  if(weak)add(58,`Target the pawn on ${weak.square}`,"No other pawn can defend it. Attack it with pieces and force the defenders to be passive.",[weak.square]);
  if(s.bpair&&!eg)add(50,"Open the position for the two bishops","Pawn trades suit you. Avoid locking the centre.",of(c,"b").map(p=>p.square));
  if(s.bad)add(48,`Improve the bishop on ${s.bad.square}`,"Many of your own pawns stand on its colour. Trade it, or place it in front of the pawns.",[s.bad.square]);
  if(!eg&&mv>6&&mv<=18&&s.wing!=="c"&&!lockE&&!lockD&&s.undev.length<=2){const br=c==="w"?["d4","e4","c4","f4"]:["d5","e5","c5","f5"],b=br.find(x=>{const f=x[0];const q=of(c,"p").find(p=>p.square[0]===f);return q&&rank(q.square,c)<4&&!g.get(x)&&[-1,1].some(k=>{const f2=file(x)+k;return f2>=0&&f2<8&&pawnAt(sq(f2,rank(x,c)+1,c),o)})});if(b)add(56,`Prepare the break ${c==="b"?"...":""}${b}`,"It challenges an enemy pawn and opens lines for your pieces. Support it first, then play it.",[b])}
  if(L.length<2&&!eg)add(30,"Improve the worst piece","Ask which piece does the least and find it a better square. Check every move for loose pieces first.");
  plans[c]=L.sort((a,b)=>b.w-a.w).slice(0,4)}

 /* candidate moves */
 const cand=ev?ev.lines.slice(0,3).map(l=>{const i=ideas(fen,l.pv[0],pr);return{u:l.pv[0],san:i.san,why:phrase(i,2),l,line:numbered(fen,pvSan(fen,l.pv,6))}}).filter(x=>x.san):[];
 return{verdict:v,now,plans,cand,S,phase:eg?"Endgame":mv<=10?"Opening":"Middlegame"}}
