const {Chess}=require('chess.js'),fs=require('fs');
const key=f=>f.split(' ').slice(0,4).join(' ');
const pos=new Map();
for(const v of 'abcde'){for(const l of fs.readFileSync(`data/${v}.tsv`,'utf8').trim().split('\n').slice(1)){
 const [eco,name,pgn]=l.split('\t');const c=new Chess();c.loadPgn(pgn);const h=c.history({verbose:true});
 h.forEach((m,i)=>{const b=key(m.before),a=key(m.after);
  if(!pos.has(b))pos.set(b,{m:{}});if(!pos.has(a))pos.set(a,{m:{}});
  pos.get(b).m[m.san]=(pos.get(b).m[m.san]||0)+1;
  if(i==h.length-1){pos.get(a).n=name;pos.get(a).e=eco}});}}
const rows=[...pos].map(([k,v])=>{const o={k};const m=Object.entries(v.m).sort((a,b)=>b[1]-a[1]);if(v.n){o.n=v.n;o.e=v.e}if(m.length)o.m=m.map(([s,c])=>s+' '+c).join(',');return JSON.stringify(o)});
fs.writeFileSync('site/book.json','[\n'+rows.join(',\n')+'\n]\n');console.log(rows.length,fs.statSync('site/book.json').size);
