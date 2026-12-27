/* reads PGN on stdin, builds a move tree of the first PLY half-moves with results per rating band */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#define PLY 20
#define BANDS 3
typedef struct{unsigned child,next;unsigned c[BANDS][3];char san[8];}Node;
static Node*N;static unsigned n=1,cap=60000000;
static unsigned kid(unsigned p,const char*s){unsigned*q=&N[p].child;while(*q){if(!strcmp(N[*q].san,s))return*q;q=&N[*q].next;}
 unsigned t=0;for(int b=0;b<BANDS;b++)for(int r=0;r<3;r++)t+=N[p].c[b][r];if(p&&t<6)return 0;if(n>=cap)return 0;unsigned k=n++;*q=k;strcpy(N[k].san,s);return k;}
static void dump(unsigned x,char*path,int len,int min){for(unsigned k=N[x].child;k;k=N[k].next){unsigned t=0;for(int b=0;b<BANDS;b++)for(int r=0;r<3;r++)t+=N[k].c[b][r];if(t<(unsigned)min)continue;int l=len+sprintf(path+len,"%s%s",len?" ":"",N[k].san);
 printf("%s\t",path);for(int b=0;b<BANDS;b++)for(int r=0;r<3;r++)printf("%u ",N[k].c[b][r]);puts("");dump(k,path,l,min);path[len]=0;}}
int main(int a,char**v){N=calloc(cap,sizeof(Node));char*L=NULL;size_t z=0;int we=0,be=0,ok=0,res=-1;unsigned long games=0,used[BANDS]={0};
 while(getline(&L,&z,stdin)>0){
  if(L[0]=='['){if(!strncmp(L,"[Event ",7)){games++;we=be=0;res=-1;ok=!strstr(L,"Bullet")&&(strstr(L,"Blitz")||strstr(L,"Rapid")||strstr(L,"Classical"));}
   else if(!strncmp(L,"[WhiteElo ",10))we=atoi(L+11);else if(!strncmp(L,"[BlackElo ",10))be=atoi(L+11);else if(!strncmp(L,"[Result ",8))res=L[9]=='1'&&L[10]=='-'?0:L[9]=='1'?1:L[9]=='0'?2:-1;else if(!strncmp(L,"[Termination \"Aban",18))ok=0;continue;}
  if(!isdigit(L[0])||!ok||res<0||!we||!be)continue;ok=0;
  int avg=(we+be)/2,b=avg<1200?0:avg<1800?1:2;if(abs(we-be)>300)continue;used[b]++;
  unsigned x=0;int ply=0;for(char*p=L;*p&&ply<PLY;){if(*p=='{'){while(*p&&*p!='}')p++;if(*p)p++;continue;}if(isspace(*p)){p++;continue;}char*e=p;while(*e&&!isspace(*e)&&*e!='{')e++;
   if(isdigit(*p)){p=e;continue;}char s[8];int l=0;for(char*q=p;q<e&&l<7;q++)if(*q!='!'&&*q!='?')s[l++]=*q;s[l]=0;p=e;if(!l)continue;x=kid(x,s);if(!x)break;N[x].c[b][res]++;ply++;}}
 fprintf(stderr,"games %lu used %lu %lu %lu nodes %u\n",games,used[0],used[1],used[2],n);char path[400]="";dump(0,path,0,atoi(v[1]));}
