import zstandard,io,re,math,subprocess
from collections import defaultdict
c=subprocess.Popen(['curl','-s','-r','0-170000000','https://database.lichess.org/standard/lichess_db_standard_rated_2026-11.pgn.zst'],stdout=subprocess.PIPE)
r=io.TextIOWrapper(io.BufferedReader(zstandard.ZstdDecompressor(max_window_size=2**31).stream_reader(c.stdout),1<<20),'utf8',errors='ignore')
D=defaultdict(lambda:defaultdict(lambda:[0,0.]));h={};G=defaultdict(int)
E=re.compile(r'%eval ([^\]]+)\]')
try:
    for l in r:
        if l[0]=='[':
            if l.startswith(('[Event ','[WhiteElo','[BlackElo','[Result ')):
                k,v=l[1:-2].split(' ',1);h[k]=v.strip('"')
        elif l.startswith('1.') and '%eval' in l and ('Rapid' in h['Event'] or 'Classical' in h['Event'] or 'Blitz' in h['Event']):
            try:a,b=int(h['WhiteElo']),int(h['BlackElo'])
            except:continue
            if abs(a-b)>100 or h['Result'] not in('1-0','0-1','1/2-1/2'):continue
            R=(a+b)//2//200*200;s={'1-0':1,'0-1':0}.get(h['Result'],.5);G[R]+=1
            for x in E.findall(l)[9:70:3]:
                if x[0]=='#':continue
                q=round(float(x)*2)/2
                if abs(q)<=12:
                    z=D[R][abs(q)];z[0]+=1;z[1]+=s if q>=0 else 1-s
except Exception as e:print('end',type(e).__name__)
for R in sorted(D):
    if G[R]<150:continue
    best=min((sum(n*(w/n-1/(1+math.exp(-k*1e-5*100*q)))**2 for q,(n,w) in D[R].items() if q<=8),k) for k in range(60,600,4))
    print(R,G[R],'k=%.5f'%(best[1]*1e-5),' '.join('%g:%.2f'%(q,D[R][q][1]/D[R][q][0]) for q in(1,2,3,4,5,6,8,10) if D[R][q][0]>30))
