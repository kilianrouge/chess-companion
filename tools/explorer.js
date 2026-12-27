/* Builds explorer.json, and adds popularity to library.json, from the move tree written by tools/tree.c.
   Source: rated blitz, rapid and classical games of November 2026, database.lichess.org (CC0). Bands are average Lichess ratings.
   Usage: node tools/explorer.js tree.tsv */
const {Chess}=require('chess.js'),fs=require('fs'),D=__dirname+'/../';
const pos=f=>f.split(' ').slice(0,4).join(' '),h53=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const P=new Map(),g=new Chess();let cur=[],n=0;
for(const l of fs.readFileSync(process.argv[2],'utf8').split('\n')){if(!l)continue;const[p,c]=l.split('\t'),m=p.split(' '),v=c.trim().split(' ').map(Number);let k=0;while(k<cur.length&&k<m.length-1&&cur[k]===m[k])k++;while(cur.length>k){g.undo();cur.pop()}
 while(cur.length<m.length-1){g.move(m[cur.length]);cur.push(m[cur.length])}
 const s=m[m.length-1],key=pos(g.fen());g.move(s);cur.push(s);let e=P.get(key);if(!e)P.set(key,e={});const q=e[s]=e[s]||Array(9).fill(0);v.forEach((x,i)=>q[i]+=x);n++}
const all=[0,1,2].map(b=>Object.values(P.get(pos(new Chess().fen()))).reduce((t,v)=>t+v[b*3]+v[b*3+1]+v[b*3+2],0));
const out={},seen=new Map();let mv=0;const T=+process.argv[3]||60;
for(const[k,e]of P){const a=Object.entries(e).map(([s,v])=>[s,v,v.reduce((x,y)=>x+y)]).filter(x=>x[2]>=T).sort((a,b)=>b[2]-a[2]);if(!a.length||a.reduce((t,x)=>t+x[2],0)<T*2)continue;const h=h53(k);if(seen.has(h))throw Error('hash clash');seen.set(h,k);mv+=a.length;
 out[h]=a.map(([s,v])=>[s,...[0,1,2].flatMap(b=>{const[w,d,l]=v.slice(b*3,b*3+3),t=w+d+l;return t?[t,Math.round(100*w/t),Math.round(100*l/t)]:[0,0,0]})].join(',').replace(/(,0)+$/,'')).join(' ')}
fs.writeFileSync(D+'explorer.json','{"n":'+JSON.stringify(all)+',"p":{\n'+Object.entries(out).map(([h,s])=>`"${h}":"${s}"`).join(',\n')+'\n}}\n');
const lib=JSON.parse(fs.readFileSync(D+'library.json'));let hit=0;for(const x of lib){const c=new Chess(),m=x.m.split(' ');for(const s of m.slice(0,-1))c.move(s);const v=(P.get(pos(c.fen()))||{})[m[m.length-1]];delete x.g;if(v){x.g=[0,1,2].map(b=>Math.round(1e4*(v[b*3]+v[b*3+1]+v[b*3+2])/all[b]));if(x.g.some(y=>y))hit++;else delete x.g}}
fs.writeFileSync(D+'library.json','[\n'+lib.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
console.log('paths',n,'positions',Object.keys(out).length,'moves',mv,'games',all,'size',fs.statSync(D+'explorer.json').size,'library lines with data',hit);
