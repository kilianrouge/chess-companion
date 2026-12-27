/* Maia: small networks trained by the University of Toronto's CSSLab on millions of Lichess games to choose the move a person of a given level
   would play (github.com/CSSLab/maia-chess, GPL-3). Runs here in plain JavaScript. Files made by tools/maia/conv.py. */
class Maia{
 constructor(buf){let o=0;const F=n=>{const a=new Float32Array(buf.slice(o,o+4*n));o+=4*n;return a},put=(r,c)=>{const s=F(r),q=new Int8Array(buf,o,r*c),w=new Float32Array(r*c);o+=r*c;for(let i=0;i<r;i++)for(let j=0;j<c;j++)w[i*c+j]=q[i*c+j]*s[i];return w},
   conv=(n,m)=>({n,m,w:put(n,m*9),b:F(n)});
  this.inp=conv(64,112);this.res=[];for(let i=0;i<6;i++)this.res.push({a:conv(64,64),b:conv(64,64),w1:put(8,64),b1:F(8),w2:put(128,8),b2:F(128)});this.p1=conv(64,64);this.p2=conv(80,64);
  if(o!==buf.byteLength)throw Error("Maia file "+o+"/"+buf.byteLength)}
 conv(x,k){const{n,m,w,b}=k,y=new Float32Array(n*64);
  for(let c=0;c<n;c++){const y0=c*64;for(let s=0;s<64;s++)y[y0+s]=b[c]}
  /* on a board with an empty border, so that no edge test is needed */
  const P=new Float32Array(100);
  for(let i=0;i<m;i++){let any=0;for(let r=0;r<8;r++)for(let f=0;f<8;f++){const v=x[i*64+r*8+f];P[(r+1)*10+f+1]=v;if(v)any=1}if(!any)continue;
   for(let c=0;c<n;c++){const q=(c*m+i)*9,a=w[q],d=w[q+1],e=w[q+2],g=w[q+3],h=w[q+4],j=w[q+5],l=w[q+6],t=w[q+7],u=w[q+8],y0=c*64;
    for(let r=0;r<8;r++){let p=r*10,z=y0+r*8;for(let f=0;f<8;f++,p++,z++)y[z]+=a*P[p]+d*P[p+1]+e*P[p+2]+g*P[p+10]+h*P[p+11]+j*P[p+12]+l*P[p+20]+t*P[p+21]+u*P[p+22]}}}
  return y}
 run(x){const relu=a=>{for(let i=0;i<a.length;i++)if(a[i]<0)a[i]=0;return a};x=relu(this.conv(x,this.inp));
  for(const R of this.res){const y=this.conv(relu(this.conv(x,R.a)),R.b),g=new Float32Array(64),h=new Float32Array(8);for(let c=0;c<64;c++){let s=0;for(let i=0;i<64;i++)s+=y[c*64+i];g[c]=s/64}
   for(let i=0;i<8;i++){let s=R.b1[i];for(let c=0;c<64;c++)s+=R.w1[i*64+c]*g[c];h[i]=s>0?s:0}
   for(let c=0;c<64;c++){let u=R.b2[c],v=R.b2[c+64];for(let i=0;i<8;i++){u+=R.w2[c*8+i]*h[i];v+=R.w2[(c+64)*8+i]*h[i]}u=1/(1+Math.exp(-u));for(let i=c*64;i<c*64+64;i++){const s=y[i]*u+v+x[i];y[i]=s>0?s:0}}x=y}
  return this.conv(relu(this.conv(x,this.p1)),this.p2)}
 /* fens: the game so far, last one the position to play. Seen from the side to move, with up to 8 positions of history. */
 static planes(fens){const x=new Float32Array(112*64),H=fens.slice(-8).reverse(),last=H[0].split(" "),blk=last[1]==="b",key=f=>f.split(" ").slice(0,4).join(" "),fill=(p,v)=>x.fill(v,p*64,p*64+64);
  H.forEach((f,h)=>{let r=7,c=0;for(const t of f.split(" ")[0]){if(t==="/"){r--;c=0}else if(t>"0"&&t<"9")c+=+t;else{const own=(t===t.toLowerCase())===blk;x[(h*13+"pnbrqk".indexOf(t.toLowerCase())+(own?0:6))*64+(blk?7-r:r)*8+c]=1;c++}}
   const at=fens.length-1-h;if(fens.slice(0,at).some(g=>key(g)===key(f)))fill(h*13+12,1)});
  const k=last[2],[K,Q,q1,q2]=blk?["k","q","K","Q"]:["K","Q","k","q"];if(k.includes(Q))fill(104,1);if(k.includes(K))fill(105,1);if(k.includes(q2))fill(106,1);if(k.includes(q1))fill(107,1);if(blk)fill(108,1);fill(109,+last[4]||0);fill(111,1);return x}
 /* where the network writes a move: direction and distance, or knight jump, or promotion, times the square it leaves */
 static slot(u,blk){const f=u.charCodeAt(0)-97,t=u.charCodeAt(2)-97,r0=u[1]-1,r1=u[3]-1,r=blk?7-r0:r0,dx=t-f,dy=(blk?7-r1:r1)-r,sq=r*8+f;
  if(u[4]&&u[4]!=="n")return(64+(dx+1)*3+"rbq".indexOf(u[4]))*64+sq;
  if(dx*dy&&Math.abs(dx)!==Math.abs(dy))return(56+["1,2","2,1","2,-1","1,-2","-1,-2","-2,-1","-2,1","-1,2"].indexOf(dx+","+dy))*64+sq;
  const n=Math.max(Math.abs(dx),Math.abs(dy)),d=["0,1","1,1","1,0","1,-1","0,-1","-1,-1","-1,0","-1,1"].indexOf(Math.sign(dx)+","+Math.sign(dy));return(d*7+n-1)*64+sq}
 /* chance of each legal move, most likely first */
 think(fens){const fen=fens[fens.length-1],blk=fen.split(" ")[1]==="b",y=this.run(Maia.planes(fens)),g=new ChessLib.Chess(fen),L=g.moves({verbose:true}).map(m=>{const u=m.from+m.to+(m.promotion||""),castle=m.piece==="k"&&Math.abs(m.from.charCodeAt(0)-m.to.charCodeAt(0))===2?m.from+(m.to[0]==="g"?"h":"a")+m.to[1]:u;return{u,san:m.san,v:y[Maia.slot(castle,blk)]}});
  const top=Math.max(...L.map(m=>m.v));let s=0;for(const m of L)s+=m.p=Math.exp(m.v-top);for(const m of L)m.p/=s;return L.sort((a,b)=>b.p-a.p)}}
