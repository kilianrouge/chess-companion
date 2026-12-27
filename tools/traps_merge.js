/* Merges the parts written by "traps.js ... 0/2" and "1/2", and keeps only instructive answers. */
const fs=require('fs'),seen=new Set();
const o=process.argv.slice(2).flatMap(f=>JSON.parse(fs.readFileSync(f))).sort((x,y)=>y.z-x.z).filter(t=>{const m=t.m.split(' '),k=m.slice(-2).join(' ');if(seen.has(k))return false;seen.add(k);
 return !(/^(Develops|Moves the queen|Takes space|Protects|Trades)/.test(t.t)&&/much better/.test(t.t))})
 .map(({z,...t})=>{t.t=t.t.replace(/ 0% of players[^.]*\./,'');if(t.c==='e4others'&&t.m.startsWith('e4 e5'))t.c=null;if(t.p>90)t.p=0;return t});
fs.writeFileSync(__dirname+'/../traps.json','[\n'+o.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');console.log(o.length);
