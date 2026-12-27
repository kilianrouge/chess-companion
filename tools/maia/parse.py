import gzip,sys,struct,numpy as np
def fields(b):
    i=0
    def vi():
        nonlocal i;r=s=0
        while 1:
            c=b[i];i+=1;r|=(c&127)<<s;s+=7
            if c<128:return r
    while i<len(b):
        k=vi();t=k&7;f=k>>3
        if t==0:v=vi()
        elif t==5:v=b[i:i+4];i+=4
        elif t==1:v=b[i:i+8];i+=8
        else:n=vi();v=b[i:i+n];i+=n
        yield f,v
def layer(b):
    d=dict(fields(b));lo,hi=struct.unpack('<f',d[1])[0],struct.unpack('<f',d[2])[0];return lo+np.frombuffer(d[3],'<u2').astype(np.float32)/65535*(hi-lo)
def msg(b,sub=layer):return {f:sub(v) for f,v in fields(b)}
def load(p):
    top={f:v for f,v in fields(gzip.open(p).read())};return top
if __name__=='__main__':
    t=load(sys.argv[1]);print({k:(len(v) if isinstance(v,bytes) else v) for k,v in t.items()})
    for f,v in t.items():
        if isinstance(v,bytes) and len(v)<200 and f in(4,5): 
            print(f,[(a,list(fields(c)) if isinstance(c,bytes) else c) for a,c in fields(v)])
    for f,v in fields(t[10]):
        try:
            if f==2:
                r={k:x for k,x in fields(v)};print('res',{k:{a:c.shape for a,c in msg(x).items()} for k,x in r.items()})
            elif f in(1,3,6,11,12):print(f,{a:c.shape for a,c in msg(v).items()})
            else:print(f,layer(v).shape)
        except Exception as e:print(f,'?',e)
