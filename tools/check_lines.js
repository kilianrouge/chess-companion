const {Chess}=require('chess.js'),{spawn}=require('child_process');const C=require('./site/openings.js');
const p=spawn('node',['node_modules/stockfish/bin/stockfish-18-lite-single.js']);let buf='',cb;
p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i);buf=buf.slice(i+1);cb&&cb(l)}});
const cache={};
function ev(f){if(cache[f])return Promise.resolve(cache[f]);return new Promise(r=>{let s=0,pv='';cb=l=>{const m=l.match(/score (cp|mate) (-?\d+).* pv (.*)/);if(m){s=m[1]=='cp'?+m[2]:Math.sign(+m[2])*10000;pv=m[3]}if(l.startsWith('bestmove'))r(cache[f]={s,pv})};p.stdin.write(`position fen ${f}\ngo depth 15\n`)})}
(async()=>{let n=0;for(const c of C)for(const l of c.lines){const g=new Chess();let last;for(const [i,m] of l.moves.entries()){const b=await ev(g.fen());const side=g.turn();let r;try{r=g.move(m.s)}catch(e){console.log('ILLEGAL',l.key,i,m.s);break}
 if(r.san!==m.s)console.log('SAN',l.key,m.s,r.san);if(!m.n&&side===c.side)console.log('no note',l.key,i+1,m.s);
 const a=await ev(g.fen());const loss=b.s+a.s;if(side===c.side&&loss>45)console.log(l.key,Math.floor(i/2)+1,m.s,'loss',loss,'best',b.pv.split(' ').slice(0,3).join(' '));last=(g.turn()==='w'?1:-1)*a.s}
 console.log(l.key.padEnd(22),'final (White) ',last);n++}
console.log(n,'lines');p.kill()})();
