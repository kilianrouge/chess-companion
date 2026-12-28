/* games between beginners (the app's own human-like opponent), each move rated by the app, then checked by material counting that knows nothing of Stockfish */
require('./maia/lib.js');const fs=require('fs');const K=process.argv[2],N=+process.argv[3];
const V1={p:1,n:3,b:3,r:5,q:9,k:0};
const mat=(g,c)=>{let s=0;for(const r of g.board())for(const p of r)if(p)s+=(p.color===c?1:-1)*V1[p.type];return s};
/* best the side to move can reach by captures only, at most d plies */
const cap=(g,d)=>{const c=g.turn();let b=mat(g,c);if(!d)return b;const M=g.moves({verbose:true}).filter(m=>m.captured||m.promotion==='q').sort((a,b)=>V1[b.captured]-V1[a.captured]).slice(0,6);for(const m of M){g.move(m);const v=g.isCheckmate()?99:-cap(g,d-1);g.undo();if(v>b)b=v}return b};
const LV=[[450,650],[650,850],[765,750],[850,1100],[765,600],[1100,1100]];
(async()=>{const E=mk(),out=[];for(let k=0;k<N;k++){const g=new ChessLib.Chess(),F=[g.fen()];let p={fen:g.fen(),ply:0},pto=null;const lv=LV[k%6];while(!g.isGameOver()&&p.ply<100){const f=g.fen(),w=g.turn()==='w',san=await cpuMove(E,F,lv[(p.ply+k)%2],null);const m=g.move(san),u=m.from+m.to+(m.promotion||'');F.push(g.fen());
 const n={san:m.san,from:m.from,to:m.to,promo:m.promotion,piece:m.piece,cap:m.captured,fen:g.fen(),par:p,ply:p.ply+1};const B=await E.search(f,{depth:16,mpv:2});let l;if(g.isGameOver())l=endLine(g);else{const x=B.lines.find(l=>l.pv[0]===u)||(await E.search(f,{depth:16,mpv:1,moves:[u]})).lines[0];l={cp:x.cp,mate:x.mate,pv:x.pv.slice(1)}}
 out.push({k,f,n:{...n,par:undefined},pn:p.san?{san:p.san}:null,B:B.lines,l,pto});p=n;pto=m.captured?m.to:null}fs.writeFileSync(`/home/claude/exp/aud${K}.json`,JSON.stringify(out))}process.exit()})()
