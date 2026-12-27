import zstandard,io,re,math
from collections import defaultdict
f=open('/tmp/s.zst','rb');r=io.TextIOWrapper(zstandard.ZstdDecompressor(max_window_size=2**31).stream_reader(f),'utf8',errors='ignore')
w=lambda s:(0. if s[1]=='-' else 1.) if s[0]=='#' else 1/(1+math.exp(-.368*float(s)))
Q=defaultdict(list);D=defaultdict(list);H=defaultdict(lambda:[0]*6);h={}
try:
    for l in r:
        if l.startswith('['):
            k,v=l[1:-2].split(' ',1);h[k]=v.strip('"')
        elif l.startswith('1.'):
            if '%eval' in l and ('Rapid' in h['Event'] or 'Blitz' in h['Event']):
                ev=[w(x) for x in re.findall(r'%eval ([^\]]+)\]',l)]
                if len(ev)>=30:
                    for c,k in ((0,'WhiteElo'),(1,'BlackElo')):
                        b=int(h[k])//200*200;ls=[]
                        for i in range(10,len(ev)):
                            if i%2==c and .1<ev[i-1]<.9:ls.append(max(0,(ev[i-1]-ev[i])*(1 if c==0 else -1)))
                        pass
                        Q[b]+=ls
            h={}
except ValueError:pass
for b in sorted(Q):
    a=sorted(Q[b]);n=len(a);print(b,n,"mean %.4f"%(sum(a)/n),"deck",[round(sum(a[i*n//16:(i+1)*n//16])/max(1,(i+1)*n//16-i*n//16),3) for i in range(16)])
