#include <bits/stdc++.h>
using namespace std; typedef mt19937 Rn;
#include "cards.h"
#include "enemies.h"
#include "tune.h"
enum{RH=1,RV=2,RLN=4,RSN=8,RK=16,RMB=32,RTA=64,RSH=128,ROI=256,RGL=512,RWS=1024,RTP=2048,RPT=4096,RCK=8192};static const int NR=14;
static const char*RN[]={"蓝宝石锤","绿色药水瓶","守夜提灯","雪景球","发条钥匙","旧八音盒","樱花结","盾徽","灯油壶","金缮漆","磨刀石","旧胶带","价签枪","姜饼"};
enum{PF=0,PB,PE,PD,PH,NP};
struct En{int t,hp,mx,bk,str,w,v,k,ph,fly,gr;};
struct St{int hp,mx,bk,en,front,lastFront,it,bl,ct,played,gmask,turn,gauge,keep,kept,w,v,bind,used,first,sw,rel;int crack[3];
 int nodecay,jg,halo,zt,ztu,petal,thorn,flame; int pot[2];
 vector<uint8_t>hand,draw,disc;En e[5];int ne;};
static thread_local Rn rg(1);
int gmaxOf(int rel){return (rel&RTP)?13:GMAX;}
int alive(const St&s){int n=0;for(int i=0;i<s.ne;i++)n+=s.e[i].hp>0&&!ED[s.e[i].t].minion;return n;} // minions die with master
void spawn(St&s,int t,int n){while(n-->0){int c=0;for(int i=0;i<s.ne;i++)c+=s.e[i].hp>0;if(c>=3)return;int slot=-1;for(int i=0;i<s.ne;i++)if(s.e[i].hp<=0){slot=i;break;}if(slot<0){if(s.ne>=5)return;slot=s.ne++;}int h=ED[t].hp;s.e[slot]=En{t,h,h,0,0,0,0,0,0,0,0};}}
void hitE(St&s,int i,int d){auto&e=s.e[i];if(e.hp<=0)return;if(e.fly)d/=2;int x=min(e.bk,d);e.bk-=x;e.hp-=d-x;auto&D=ED[e.t];
 if(e.hp>0&&!D.p2.empty()&&!e.ph&&e.hp*2<=e.mx){e.ph=1;e.k=0;e.str+=2;e.w=e.v=0;}}
void drawN(St&s,int n){while(n-->0&&s.hand.size()<10){if(s.draw.empty()){if(s.disc.empty())return;s.draw=s.disc;s.disc.clear();shuffle(s.draw.begin(),s.draw.end(),rg);}s.hand.push_back(s.draw.back());s.draw.pop_back();}}
int rnd(St&s){int a[5],n=0;for(int i=0;i<s.ne;i++)if(s.e[i].hp>0)a[n++]=i;return n?a[rg()%n]:-1;}
void gainB(St&s,int b){s.bk+=b;if(s.jg&&b>0){int i=rnd(s);if(i>=0)hitE(s,i,s.jg);}}
int calc(const St&s,int base,const En&e){double x=base;if(s.w)x*=.75;if(e.v)x*=1.5;return max(0,(int)x);}
int cost(const St&s,int cc){const Card&c=CD[cc];return c.c+(s.bind==c.g?1:0);}
void play(St&s,int hi,int tg){int cc=s.hand[hi];s.hand.erase(s.hand.begin()+hi);const Card&c=CD[cc];s.en-=cost(s,cc);
 bool relay=s.front!=c.g;if(relay){s.sw++;for(int i=0;i<s.ne;i++)if(s.e[i].hp>0)s.e[i].str+=ED[s.e[i].t].rage;}s.front=c.g;bool was=s.gmask==7;s.gmask|=1<<c.g;bool trio=s.gmask==7;(void)was;
 int d=c.d,h=c.h,b=c.b,dr=c.dr;if(relay){s.it+=c.r_i;dr+=c.r_dr;b+=c.r_b;}else{h+=c.k_h;b+=c.k_b;d+=c.k_d;dr+=c.k_dr;}if(trio){d+=c.t_d;s.en+=c.t_e;}
 if((s.rel&RWS)&&c.rar==0&&h>0)d+=1;
 if(c.sp==1){if(b>0)gainB(s,b);d=s.bk;}if(c.sp==3)d+=c.x*s.played;if(c.sp==6&&s.played==0)d+=c.x;if(c.sp==7&&s.it>=c.x)h++;if(c.sp==8&&s.e[tg].v)h++;
 if(c.sp==2)s.it*=2;s.it+=c.i;if(c.sp==10)s.bl*=2;
 int bless=0;if(c.g!=2&&(h>0||b>0)){bless=s.bl;s.bl=s.flame?s.bl/2:0;}
 if((s.rel&RH)&&h>0&&!s.first){bless+=8;s.first=1;}
 int iq=c.g==0?s.it*(c.sp==4?c.x:1):0;
 if(h>0)for(int i=0;i<s.ne;i++)if(c.all||i==tg)for(int k=0;k<h&&s.e[i].hp>0;k++)hitE(s,i,calc(s,d+iq+(k==0?bless:0),s.e[i]));
 if(h==0)b+=bless;if(c.sp==9)b+=s.bk;if(b>0&&c.sp!=1)gainB(s,b);
 if(c.v||c.w)for(int i=0;i<s.ne;i++)if((c.all||i==tg)&&s.e[i].hp>0){s.e[i].v+=c.v;s.e[i].w+=c.w;}
 s.en+=c.e;s.bl+=c.bl;s.ct+=c.ct;if(c.sp==5)s.keep=1;
 switch(c.pw){case 1:s.nodecay=1;break;case 2:s.kept=max(s.kept,c.x);break;case 3:s.jg+=c.x;break;case 4:s.halo+=c.x;break;case 5:s.zt+=c.x;break;case 6:s.petal+=c.x;break;case 7:s.thorn+=c.x;s.ct+=c.x;break;case 8:s.flame=1;break;}
 if(trio&&s.zt&&!s.ztu){s.ztu=1;s.en+=1;gainB(s,s.zt);}
 s.played++;if(s.petal&&s.played%3==0){int i=rnd(s);if(i>=0)hitE(s,i,s.petal);}
 int gm=gmaxOf(s.rel);if(s.gauge<gm)s.gauge++;
 if((s.rel&RMB)&&relay&&s.sw%3==0)for(int i=0;i<s.ne;i++)hitE(s,i,3);
 if(c.typ!=2&&!c.ex)s.disc.push_back(cc);if(dr)drawN(s,dr);}
void ult(St&s,int tg){s.gauge=0;if(s.front==0){for(int k=0;k<3;k++)hitE(s,tg,calc(s,U0+s.it,s.e[tg]));}
 else if(s.front==1){gainB(s,U1);for(int i=0;i<s.ne;i++)if(s.e[i].hp>0)s.e[i].w+=2;}else{s.w=s.v=0;s.en+=2;s.bl+=6;drawN(s,2);}}
void potion(St&s,int k,int tg){int p=s.pot[k];s.pot[k]=-1;s.used++;if(p==PF)hitE(s,tg,18);if(p==PB)gainB(s,14);if(p==PE)s.en+=2;if(p==PD)drawN(s,3);if(p==PH)s.hp=min(s.mx,s.hp+12);}
void endTurn(St&s){for(auto x:s.hand){if(x==201){int d=2,z=min(s.bk,d);s.bk-=z;s.hp-=d-z;}s.disc.push_back(x);}s.hand.clear();
 bool fp=s.crack[s.front]<3;int hp0=s.hp;int fs=FS+((s.rel&RSH)?1:0);int nb=-1;
 for(int i=0;i<s.ne;i++)if(s.e[i].hp>0)s.e[i].bk=0;
 int ne0=s.ne;
 for(int i=0;i<ne0&&s.hp>0;i++){if(s.e[i].hp<=0)continue;auto&D=ED[s.e[i].t];auto&P=s.e[i].ph?D.p2:D.p;const Act a=P[s.e[i].k%P.size()];int ph=s.e[i].ph;s.e[i].fly=0;int H=a.h+((D.grow&&a.h>1)?s.e[i].gr:0);
  if(a.d>0)for(int k=0;k<H&&s.e[i].hp>0;k++){int d=a.d+s.e[i].str;if(a.gaze&&s.front==s.lastFront)d+=a.gaze;double x=d;if(s.e[i].w)x*=.75;if(s.v)x*=1.5;d=(int)x;if(fp&&s.front==1)d=max(0,d-fs);
   int z=min(d,s.bk);s.bk-=z;s.hp-=d-z;if(D.leech)s.e[i].hp=min(s.e[i].mx,s.e[i].hp+d-z);if(s.ct)hitE(s,i,s.ct);}
  if(s.e[i].hp<=0)continue;if(D.grow&&a.h>1)s.e[i].gr++;
  s.e[i].bk+=a.b+D.metal;s.e[i].str+=a.str;if(a.allstr)for(int q=0;q<s.ne;q++)if(s.e[q].hp>0)s.e[q].str+=a.allstr;
  if(a.w)s.w=max(s.w,a.w+1);if(a.v)s.v=max(s.v,a.v+1);for(int k=0;k<a.noise;k++)s.disc.push_back(200);for(int k=0;k<a.burn;k++)s.disc.push_back(201);
  if(a.bind)nb=s.front;if(a.fly)s.e[i].fly=1;if(a.summon)spawn(s,D.sum,a.summon);
  if(s.e[i].ph==ph)s.e[i].k++;if(s.e[i].w)s.e[i].w--;if(s.e[i].v)s.e[i].v--;}
 int lost=hp0-s.hp,ck=CRK;if(lost>=ck&&s.crack[s.front]<3)s.crack[s.front]++;if(lost>0&&s.gauge<gmaxOf(s.rel))s.gauge++;
 s.bind=nb;s.lastFront=s.front;if(!s.nodecay)s.it/=2;if(fp&&s.front==0)s.it+=FQ;if(fp&&s.front==2&&(s.rel&ROI))s.bl+=3;}
void startTurn(St&s,bool first){s.turn++;if(!first){if(s.keep)s.keep=0;else s.bk=s.bk*s.kept/100;if(s.w)s.w--;if(s.v)s.v--;}
 s.ct=s.thorn;s.en=3;s.played=0;s.gmask=0;s.sw=0;s.ztu=0;if((s.rel&RK)&&s.turn%4==0)s.en++;
 int n=5+(s.halo>0);s.bl+=s.halo;if(!first&&s.front==2&&s.crack[2]<3)n+=FZ;if(first&&(s.rel&RLN))n+=2;drawN(s,n);}
double evalEnd(St s){double pv=0;for(int i=0;i<2;i++)if(s.pot[i]>=0)pv+=11;
 if(alive(s)==0)return 1000+pv+s.hp*2.2-4*(s.crack[0]+s.crack[1]+s.crack[2])+s.gauge*.3;
 endTurn(s);if(s.hp<=0)return -1000+s.hp;if(alive(s)==0)return 1000+pv+s.hp*2.2;
 double v=pv+s.hp*2.2,en=0;for(int i=0;i<s.ne;i++)if(s.e[i].hp>0){double wt=ED[s.e[i].t].minion?.6:1;en+=s.e[i].hp*wt;v-=5+s.e[i].str*2.2;v+=min(3,s.e[i].v)*3+min(3,s.e[i].w)*2.5;if(s.e[i].fly)v-=4;}v-=en;
 double rem=min(1.0,en/60.0);v+=s.it*1.6*rem+min(s.bl,14)*.6+(s.nodecay*14+s.kept*.24+s.jg*3+s.halo*4.5+s.zt*2+(s.zt?4:0)+s.petal*1.6+s.thorn*2.5+s.flame*8)*rem+s.gauge*.5;
 if(s.front==2&&s.crack[2]<3)v+=5;v+=s.bk*(s.keep?1.:s.kept/100.)*.7;v-=5*(s.crack[0]+s.crack[1]+s.crack[2]);if(s.bind>=0)v-=s.bind==1?5:4;int bn=0;for(auto x:s.disc)bn+=x>=200;for(auto x:s.draw)bn+=x>=200;v-=bn*1.5;return v;}
static thread_local int nodes;
double dfs(St&s,int dep,int*ba,int*bt){double best=evalEnd(s);if(ba)*ba=-1;if(best>=900&&alive(s)==0)return best;if(nodes<=0||dep>10)return best;
 bool seen[210]={0};vector<pair<int,int>>mv;for(int i=0;i<(int)s.hand.size();i++){int cc=s.hand[i];if(cc>=200||seen[cc])continue;seen[cc]=1;const Card&c=CD[cc];if(cost(s,cc)>s.en)continue;
  bool t=(c.h>0||c.v||c.w)&&!c.all;if(!t){mv.push_back({i,0});continue;}for(int q=0;q<s.ne;q++)if(s.e[q].hp>0)mv.push_back({i,q});}
 if(s.gauge>=gmaxOf(s.rel)&&s.crack[s.front]<3){if(s.front==0){for(int q=0;q<s.ne;q++)if(s.e[q].hp>0)mv.push_back({99,q});}else mv.push_back({99,0});}
 for(int k=0;k<2;k++)if(s.pot[k]>=0&&dep<2){if(s.pot[k]==PF){for(int q=0;q<s.ne;q++)if(s.e[q].hp>0)mv.push_back({100+k,q});}else mv.push_back({100+k,0});}
 if(dep>0)shuffle(mv.begin(),mv.end(),rg);int per=mv.empty()?0:max(1,nodes/(int)mv.size()),pool=nodes;
 for(auto&m:mv){if(pool<=0)break;St t=s;nodes=per-1;pool-=per;shuffle(t.draw.begin(),t.draw.end(),rg);if(m.first==99)ult(t,m.second);else if(m.first>=100)potion(t,m.first-100,m.second);else play(t,m.first,m.second);
  double v=dfs(t,dep+1,nullptr,nullptr);if(v>best+1e-9){best=v;if(ba){*ba=m.first;*bt=m.second;}}}
 return best;}
int BUD=400;double NOISE=0;int POL=0,ROUTE=1,FORCEB=-1;double DM=1,HM=1,RT[80],RR[20];bool TR=false;
int ASC=0;atomic<long>FR[3],SW,TN,UL,MAXP,PH_[12];
struct Run{int hp,mx,gauge,rel,gold,rmc;int crack[3];int pot[2];vector<uint8_t>deck;};
struct BR{bool win;int turns,loss;};
FILE*LOGF=nullptr;void jst(FILE*f,St&s){auto V=[&](vector<uint8_t>&v){fprintf(f,"[");for(size_t i=0;i<v.size();i++)fprintf(f,"%s%d",i?",":"",v[i]);fprintf(f,"]");};fprintf(f,"{\"v\":[%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d],\"h\":",s.hp,s.mx,s.bk,s.en,s.front,s.lastFront,s.it,s.bl,s.ct,s.played,s.gmask,s.turn,s.gauge,s.keep,s.kept,s.w,s.v,s.bind,s.first,s.sw,s.rel,s.crack[0],s.crack[1],s.crack[2],s.nodecay,s.jg,s.halo,s.zt,s.ztu,s.petal,s.thorn,s.flame,s.ne);V(s.hand);fprintf(f,",\"d\":");V(s.draw);fprintf(f,",\"x\":");V(s.disc);fprintf(f,",\"e\":[");for(int i=0;i<s.ne;i++){auto&e=s.e[i];fprintf(f,"%s[%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d]",i?",":"",e.t,e.hp,e.mx,e.bk,e.str,e.w,e.v,e.k,e.ph,e.fly,e.gr);}fprintf(f,"]}");}
void trace(St&s){printf("  HP%d 护%d 能%d 剑意%d 灯火%d 聚%d|",s.hp,s.bk,s.en,s.it,s.bl,s.gauge);for(int i=0;i<s.ne;i++)if(s.e[i].hp>0)printf(" %s %d/%d 力%d 弱%d易%d",ED[s.e[i].t].n,s.e[i].hp,s.e[i].bk,s.e[i].str,s.e[i].w,s.e[i].v);puts("");}
BR battle(Run&r,const vector<int>&enc){St s{};s.hp=r.hp;s.mx=r.mx;s.front=1;s.lastFront=-1;s.bind=-1;s.gauge=r.gauge;s.rel=r.rel;for(int i=0;i<3;i++)s.crack[i]=r.crack[i];s.pot[0]=r.pot[0];s.pot[1]=r.pot[1];
 s.ne=enc.size();for(int i=0;i<s.ne;i++){int h=ED[enc[i]].hp;if(ASC>=2&&(enc[0]>=MINO&&enc[0]<=NECRO))h=h*112/100;if(ASC>=8&&(enc[0]==PUPPET||enc[0]==KING))h=h*112/100;h+=(int)(rg()%(h/10+1))-h/20;s.e[i]=En{enc[i],h,h,0,0,0,0,(s.ne>1)?i:0,0,0,0};}
 s.draw=r.deck;shuffle(s.draw.begin(),s.draw.end(),rg);if(s.rel&RSN)s.bk=10;if(s.rel&RGL){int m=max_element(s.crack,s.crack+3)-s.crack;if(s.crack[m])s.crack[m]--;else s.bk+=8;}if(s.rel&RTA)s.it=2;startTurn(s,true);int hp0=s.hp;
 while(1){while(1){int a,t;nodes=BUD;dfs(s,0,&a,&t);
   if(NOISE>0&&(rg()%1000)<NOISE*1000){vector<int>q;for(int i=0;i<(int)s.hand.size();i++)if(s.hand[i]<200&&cost(s,s.hand[i])<=s.en)q.push_back(i);if(q.size()){a=q[rg()%q.size()];do t=rg()%s.ne;while(s.e[t].hp<=0);}}
   if(TR){trace(s);if(a==-1)printf("  == 结束，前排%d\n",s.front);else if(a==99)puts("  >大招");else if(a>=100)printf("  >道具%d\n",s.pot[a-100]);else printf("  >%s%s ->%d\n",NM[s.hand[a]/2],s.hand[a]&1?"+":"",t);}
   if(a==-1)break;St bf=s;if(a==99){UL++;ult(s,t);}else if(a>=100)potion(s,a-100,t);else play(s,a,t);if(LOGF){fprintf(LOGF,"{\"a\":%d,\"t\":%d,\"p\":%d,\"b\":",a,t,a>=100?bf.pot[a-100]:0);jst(LOGF,bf);fprintf(LOGF,",\"r\":");jst(LOGF,s);fprintf(LOGF,"}\n");}if(alive(s)==0||s.played>60)break;}
  if(alive(s)==0)break;FR[s.front]++;SW+=s.sw;TN++;PH_[min(11,s.played)]++;St bf=s;endTurn(s);if(LOGF){fprintf(LOGF,"{\"a\":-1,\"b\":");jst(LOGF,bf);fprintf(LOGF,",\"r\":");jst(LOGF,s);fprintf(LOGF,"}\n");}if(s.hp<=0||s.turn>50)return{false,s.turn,hp0-s.hp};if(alive(s)==0)break;startTurn(s,false);}
 r.hp=s.hp;r.gauge=s.gauge;for(int i=0;i<3;i++)r.crack[i]=s.crack[i];r.pot[0]=s.pot[0];r.pot[1]=s.pot[1];int l=hp0-s.hp;if(r.rel&RV)r.hp=min(r.mx,r.hp+4);return{true,s.turn,l};}
int pick1(Rn&g,int g_,int m){int x=g()%100;int rar=m==1?(x<50?1:x<87?2:3):(x<62?1:x<95?2:3);vector<int>c;for(int i=0;i<NC;i++)if(CD[i*2].g==g_&&CD[i*2].rar==rar)c.push_back(i);return c[g()%c.size()];}
double cval(int id,Run&r){int dup=0;for(auto x:r.deck)dup+=x/2==id;return RT[id]-dup*(CD[id*2].typ==2?6.:1.);}
struct Out{int floor=0;Run r;vector<pair<int,BR>>b;int el=0,rel=0;vector<pair<int,int>>offer;int skips=0;string path;};
void addCard(Run&r,Rn&g,int m,Out&o){int a[3];for(int i=0;i<3;i++)a[i]=pick1(g,i,m);int k=g()%3;if(POL){k=0;for(int i=1;i<3;i++)if(cval(a[i],r)>cval(a[k],r))k=i;if((int)r.deck.size()>=20&&cval(a[k],r)<0.5){o.skips++;return;}}else if(g()%100<8){o.skips++;return;}r.deck.push_back(a[k]*2+m);}
void upg(Run&r,Rn&g){vector<int>c;for(int i=0;i<(int)r.deck.size();i++)if(!(r.deck[i]&1))c.push_back(i);if(c.empty())return;int b=c[g()%c.size()];if(POL){double bv=-99;for(int i:c){double v=RT[r.deck[i]/2]+(CD[r.deck[i]].rar==0?-2:0);if(v>bv){bv=v;b=i;}}}r.deck[b]|=1;}
bool rmBasic(Run&r){for(int t:{0,18*2,36*2,1*2,37*2})for(int i=0;i<(int)r.deck.size();i++)if(r.deck[i]==t){r.deck.erase(r.deck.begin()+i);return true;}return false;}
void relic(Run&r,Rn&g){vector<int>c;for(int i=0;i<NR;i++)if(!(r.rel>>i&1))c.push_back(i);if(c.empty())return;int k=c[g()%c.size()];r.rel|=1<<k;if((1<<k)==RPT)r.gold+=80;if((1<<k)==RCK){r.mx+=8;r.hp+=8;}}
void givePot(Run&r,Rn&g){for(int i=0;i<2;i++)if(r.pot[i]<0){r.pot[i]=g()%NP;return;}}
void rest(Run&r,Rn&g){int m=max_element(r.crack,r.crack+3)-r.crack;if(r.hp<r.mx*64/100||r.crack[m]>=3){r.hp=min(r.mx,r.hp+r.mx*(ASC>=3?22:30)/100);r.crack[m]=0;}else upg(r,g);}
void shop(Run&r,Rn&g){double mk=ASC>=6?1.25:1;int rc=(75+25*r.rmc)*mk;if(r.gold>=rc&&rmBasic(r)){r.gold-=rc;r.rmc++;}if(r.gold>=150*mk){r.gold-=150*mk;relic(r,g);}
 for(int t=0;t<3;t++){int g_=t,c=pick1(g,g_,1);int pr=CD[c*2].rar==1?50:CD[c*2].rar==2?75:140;pr*=mk;if(r.gold>=pr&&(POL==0?(g()%2):cval(c,r)>1.5)){r.gold-=pr;r.deck.push_back(c*2);}}
 if(r.gold>=50&&(r.pot[0]<0||r.pot[1]<0)){r.gold-=50;givePot(r,g);}}
void event(Run&r,Rn&g,Out&o){switch(g()%6){
 case 0:if(r.hp>30){r.hp-=8;upg(r,g);upg(r,g);}break;
 case 1:r.gold+=60;r.deck.push_back(200);break;
 case 2:if(r.hp<r.mx*.55)r.hp=min(r.mx,r.hp+18);else rmBasic(r);break;
 case 3:if(r.gold>=50){r.gold-=50;if(g()%2)relic(r,g);else givePot(r,g);}break;
 case 4:r.mx-=8;r.hp=min(r.hp,r.mx);relic(r,g);break;
 case 5:if(rmBasic(r))r.deck.push_back(pick1(g,g()%3,1)*2);break;}}
Out run(unsigned seed){Rn g(seed);rg.seed(seed*7+1);Run r{};r.hp=r.mx=TH;r.gold=GOLD0;r.pot[0]=r.pot[1]=-1;for(int x:{0,0,0,1,2,18,19,19,20,36,37,38})r.deck.push_back(x*2);if(ASC>=4)r.deck.push_back(200);Out o;int last=-1;
 for(int f=1;f<=13;f++){o.floor=f;char c;auto roll=[&]()->char{int x=g()%100;if(f<=4)return x<56?'F':(x<86||f<3)?'?':'$';return x<38?'F':x<60?'?':x<79?'X':x<93?'R':'$';};
  if(f==1)c='F';else if(f==7)c='T';else if(f==12)c='R';else if(f==13)c='B';else{char a=roll(),b=roll(),d=roll();double hp=(double)r.hp/r.mx;auto val=[&](char q){double v=0;switch(q){case'F':v=hp>.45?3:1;break;case'?':v=2.6;break;case'X':v=ROUTE==2?(hp>.45?9:0):ROUTE==0?-9:(hp>.72?5:hp>.6&&__builtin_popcount(r.rel)>1?3.2:-3);break;case'R':v=hp<.6?6:2.8;break;case'$':v=r.gold>=150?5:r.gold>=75?3.1:.5;break;}return v;};
   c=a;if(POL==0&&NOISE>.2){}else{if(val(b)>val(c))c=b;if(val(d)>val(c))c=d;}}
  o.path+=c;if(c=='R'){rest(r,g);continue;}if(c=='$'){shop(r,g);continue;}if(c=='?'){event(r,g,o);continue;}if(c=='T'){relic(r,g);r.gold+=25;continue;}
  int tier=c=='B'?4:c=='X'?3:f<=3?0:f<=7?1:2;E&L=tier==0?ENC_E:tier==1?ENC_N:tier==2?ENC_L:tier==3?ENC_X:ENC_B;int k;do k=g()%L.size();while(k==last&&tier<4);if(tier==4&&FORCEB>=0)k=FORCEB;last=k;
  BR b=battle(r,L[k]);o.b.push_back({tier*10+k,b});if(c=='X')o.el++;if(!b.win){o.r=r;return o;}if(c=='B')break;
  r.gold+=(c=='X'?25+g()%11:10+g()%11)*((r.rel&RPT)?3:2)/2;if(g()%100<40)givePot(r,g);addCard(r,g,c=='X',o);if(c=='X')relic(r,g);}
 o.floor=99;o.r=r;return o;}
int main(int ac,char**av){int N=atoi(av[1]);POL=atoi(av[2]);BUD=atoi(av[3]);NOISE=atof(av[4]);auto ge=[](const char*k,double d){const char*a=getenv(k);return a?atof(a):d;};
 DM=ge("DM",1);HM=ge("HM",1);ROUTE=ge("ROUTE",1);FORCEB=ge("BOSS",-1);ASC=ge("ASC",0);FS=ge("FS",FS);FQ=ge("FQ",FQ);FZ=ge("FZ",FZ);bool Q=getenv("Q");
 for(auto&e:ED){e.hp=lround(e.hp*HM);for(auto*p:{&e.p,&e.p2})for(auto&x:*p)x.d=lround(x.d*DM);}
 for(int i=0;i<(int)ED.size();i++)for(auto*p:{&ED[i].p,&ED[i].p2})for(auto&x:*p){bool bo=i==PUPPET||i==KING||i==DOLL,el=i>=MINO&&i<=NECRO;if(!bo&&!el&&ASC>=1)x.d=lround(x.d*1.1);if(bo&&ASC>=5)x.d=lround(x.d*1.1);}if(ASC>=7)CRK=8;
 {ifstream f("ratings.txt");for(int i=0;i<NC;i++)if(!(f>>RT[i]))RT[i]=0;else RT[i]*=100;}
 if(getenv("LOG")){LOGF=fopen(getenv("LOG"),"w");for(int i=0;i<N;i++)run(5000+i);fclose(LOGF);return 0;}
 if(getenv("TR")){TR=true;run(atoi(getenv("TR")));return 0;}
 vector<Out>O(N);vector<thread>T;atomic<int>q(0);for(int t=0;t<(int)thread::hardware_concurrency();t++)T.emplace_back([&]{int i;while((i=q++)<N)O[i]=run(i+1000);});for(auto&t:T)t.join();
 int w=0;map<int,array<double,5>>B;vector<double>cw(NC),cn(NC);double ds=0,el=0,nb=0,rl=0,gd=0,sk=0,rw[NR]={0},rn[NR]={0};map<int,array<int,2>>arch;int dt[5]={0};map<int,array<int,2>>be,br;
 for(auto&o:O){bool W=o.floor==99;w+=W;for(auto&b:o.b){auto&x=B[b.first];x[0]++;x[1]+=b.second.win;if(b.second.win){x[2]+=b.second.turns;x[3]+=b.second.loss;}else dt[b.first/10]++;}
  if(o.floor>=13){nb++;el+=o.el;ds+=o.r.deck.size();rl+=__builtin_popcount(o.r.rel);gd+=o.r.gold;sk+=o.skips;be[o.el][0]++;be[o.el][1]+=W;int cnt[3]={0};set<int>s;for(auto x:o.r.deck)if(x<200){if(CD[x].rar)cnt[CD[x].g]++;s.insert(x/2);}for(int x:s){cn[x]++;cw[x]+=W;}int m=max_element(cnt,cnt+3)-cnt;arch[m][0]++;arch[m][1]+=W;for(int i=0;i<NR;i++)if(o.r.rel>>i&1){rn[i]++;rw[i]+=W;}}}
 printf("WIN %.1f%% N=%d pol%d n%.2f route%d | reachBoss %.1f%% deaths early%d norm%d hard%d elite%d boss%d | deck%.1f relics%.1f elites%.2f gold%.0f skip%.1f\n",100.*w/N,N,POL,NOISE,ROUTE,100*nb/N,dt[0],dt[1],dt[2],dt[3],dt[4],ds/nb,rl/nb,el/nb,gd/nb,sk/nb);if(Q)return 0;
 for(auto&x:B){printf("%02d ",x.first);int k=x.first%10,t=x.first/10;E&L=t==0?ENC_E:t==1?ENC_N:t==2?ENC_L:t==3?ENC_X:ENC_B;for(int e:L[k])printf("%s ",ED[e].n);printf("n=%.0f win%.1f turns%.1f loss%.1f\n",x.second[0],100*x.second[1]/x.second[0],x.second[2]/x.second[1],x.second[3]/x.second[1]);}
 double base=w/nb;for(auto&a:arch)printf("主%c n%d %.1f%% ","HGL"[a.first],a.second[0],100.*a.second[1]/a.second[0]);printf("\nfront H%.0f G%.0f L%.0f sw%.2f ult%.1f base%.1f\n",100.*FR[0]/TN,100.*FR[1]/TN,100.*FR[2]/TN,(double)SW/TN,(double)UL/N,base*100);
 printf("elites taken:");for(auto&a:be)printf(" %d:%.0f%%(%d)",a.first,100.*a.second[1]/a.second[0],a.second[0]);printf("\nplays/turn:");for(int i=0;i<12;i++)printf(" %d:%.1f%%",i,100.*PH_[i]/TN);puts("");
 for(int i=0;i<NR;i++)printf("%s%+.1f ",RN[i],100*(rw[i]/max(1.,rn[i])-base));puts("");
 if(getenv("PAIR")){map<pair<int,int>,array<int,2>>pr;for(auto&o:O)if(o.floor>=13){set<int>s;for(auto x:o.r.deck)if(x<200&&CD[x].rar)s.insert(x/2);for(int a:s)for(int b:s)if(a<b){pr[{a,b}][0]++;pr[{a,b}][1]+=o.floor==99;}}vector<tuple<double,int,int,int>>v;for(auto&p:pr)if(p.second[0]>=N/220){int a=p.first.first,b=p.first.second;v.push_back({(double)p.second[1]/p.second[0]-cw[a]/cn[a]-cw[b]/cn[b]+base,a,b,p.second[0]});}sort(v.rbegin(),v.rend());for(int i=0;i<22;i++)printf("%s+%s %+.1f(%d) ",NM[get<1>(v[i])],NM[get<2>(v[i])],100*get<0>(v[i]),get<3>(v[i]));puts("");}
 ofstream f(getenv("SAVE")?"ratings.txt":"/dev/null");for(int i=0;i<NC;i++){double d=cn[i]?cw[i]/cn[i]-base:0;f<<d<<"\n";if(CD[i*2].rar)printf("%s%+.1f(%.0f) ",NM[i],d*100,cn[i]);if(i%18==17)puts("");}}
