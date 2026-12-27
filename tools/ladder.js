require('./t5.js');const fs=require('fs');const [,,out,n,...M]=process.argv;
const OP=['e4 e5 Nf3 Nc6','d4 d5 c4 e6','e4 c5 Nf3 d6','d4 Nf6 c4 g6','e4 e6 d4 d5','Nf3 d5 g3 Nf6','e4 c6 d4 d5','c4 e5 Nc3 Nf6','e4 e5 Bc4 Nf6','d4 d5 Bf4 Nf6','e4 d5 exd5 Qxd5','e4 e5 Nc3 Nf6'];
(async()=>{const E=mk(),mvOf=async(p,g,m)=>{if(p[0]==='s'){const x=await E.search(g.fen(),{owner:'cpu',elo:+p.slice(1),nodes:25000});return x.best&&uciToSan(g,x.best)}m.y=+p;return cpuMove(E,g.fen(),800,null,Math.random,m)};
for(const mt of M){const [a,b]=mt.split(':');let s=0;for(let k=0;k<+n;k++){const g=new ChessLib.Chess(),ma={},mb={};for(const x of OP[(k>>1)%12].split(' '))g.move(x);const aw=k%2===0;let p=0,r=null;
while(!g.isGameOver()&&p<180){const A=(g.turn()==='w')===aw;g.move(await mvOf(A?a:b,g,A?ma:mb));p++;if(p>16&&Math.abs(material(g))>=8&&p%2===0){const l=(await E.search(g.fen(),{depth:7})).lines[0],e=l?ep(l,true):.5;if(e>.97||e<.03){r=e>.5?1:0;break}}}
if(r==null)r=g.isCheckmate()?(g.turn()==='b'?1:0):.5;s+=aw?r:1-r}fs.appendFileSync(out,`${a} ${b} ${s} ${n}\n`)}E.kill();process.exit()})()
