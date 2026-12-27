"""Maia network (lc0 file) to a compact file for maia.js: batch norm folded in, 8 bits per weight, one scale per output channel. Usage: conv.py in.pb.gz out.bin"""
import sys,numpy as np
sys.path.insert(0,sys.path[0] or '.')
from parse import fields,load,layer,msg
def conv(b,nout,out):
    d=msg(b);w=d[1].reshape(nout,-1);
    if 4 in d:g=d[5]/np.sqrt(d[4]+1e-5);w=w*g[:,None];bias=d[6]-d[3]*g
    else:bias=d[2]
    put(w,out);out.append(bias.astype('<f4').tobytes())
err=[]
def put(w,out):
    s=np.maximum(np.abs(w).max(1),1e-9)/127;q=np.clip(np.rint(w/s[:,None]),-127,127).astype(np.int8);err.append(float(np.abs(q*s[:,None]-w).max()));f32=s.astype('<f4').tobytes();out.append(f32);out.append(q.tobytes())
def main(a,o):
    W=load(a)[10];inp=pol1=pol=None;res=[]
    for f,v in fields(W):
        if f==1:inp=v
        elif f==2:res.append(dict(fields(v)))
        elif f==11:pol1=v
        elif f==3:pol=v
    out=[];conv(inp,64,out)
    for r in res:
        conv(r[1],64,out);conv(r[2],64,out);s=msg(r[3]);put(s[1].reshape(8,64),out);out.append(s[2].astype('<f4').tobytes());put(s[3].reshape(128,8),out);out.append(s[4].astype('<f4').tobytes())
    conv(pol1,64,out);conv(pol,80,out);b=b''.join(out);open(o,'wb').write(b);print(o,len(b),'worst rounding',max(err))
main(sys.argv[1],sys.argv[2])
