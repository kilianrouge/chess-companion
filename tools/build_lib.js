const {Chess}=require('chess.js'),fs=require('fs');const rows=[];
for(const v of 'abcde')for(const l of fs.readFileSync(`data/${v}.tsv`,'utf8').trim().split('\n').slice(1)){const [e,n,pgn]=l.split('\t');const c=new Chess();c.loadPgn(pgn);rows.push({e,n,m:c.history().join(' ')})}
fs.writeFileSync('lib_raw.json',JSON.stringify(rows));const fam={};rows.forEach(r=>{const f=r.n.split(':')[0];fam[f]=(fam[f]||0)+1});
console.log(rows.length,Object.keys(fam).length,Object.entries(fam).sort((a,b)=>b[1]-a[1]).slice(0,45).map(x=>x.join(' ')).join('; '))
