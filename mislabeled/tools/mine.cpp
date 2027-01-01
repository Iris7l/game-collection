// C++ 版引擎 + 进化挖掘。规则与 engine.js 一一对应，产物由 verify.mjs 用 JS 引擎复核。
#include <bits/stdc++.h>
using namespace std;
enum{NONE,HEAVY,FLOATS,GHOST,ALIVE,HOT,SLIPPERY,STICKY,EXIT_,DITTO,CHARGE};
enum{VOID_,FLOOR,WALL,WATER,TRAP,DRY,ICE,PA,PB,GA,GB};
static const char*TC=" .#~_%*abAB";static const char*LC=" hfgvtskedc";
const int DX[4]={0,1,0,-1},DY[4]={-1,0,1,0};const int MO=7;
struct LV{int w,h,n;uint8_t c[80];bool fx[MO];bool all;int iceN=0;int8_t iceI[80];vector<int>pa,pb;};
struct S{int8_t hp,hd,hl;int8_t op[MO];int8_t ol[MO];uint32_t melt;bool won;};
struct Ev{int k,i,a,b;};// k:0move 1swap 2sink 3fall 4burn 5melt 6left 7win 8turn
struct Ctx{const LV&v;S&s;int d;bool ga,gb;bool moved=false;vector<Ev>*ev;};
static inline int nb(const LV&v,int p,int d){int x=p%v.w+DX[d],y=p/v.w+DY[d];return x<0||y<0||x>=v.w||y>=v.h?-1:y*v.w+x;}
static inline int eff(const S&s,int l){return l==DITTO?(s.hl==DITTO?0:s.hl):l;}
static inline int he_(const S&s){return s.hl==DITTO?0:s.hl;}
static inline int terr(const LV&v,const S&s,int p){int t=v.c[p];return t==ICE&&(s.melt>>v.iceI[p]&1)?FLOOR:t;}
static bool pressed(const LV&v,const S&s,int p){if(s.hp==p&&he_(s)==HEAVY)return true;for(int i=0;i<v.n;i++)if(s.op[i]==p&&eff(s,s.ol[i])==HEAVY)return true;return false;}
static bool gopen(const LV&v,const S&s,const vector<int>&ps){if(ps.empty())return false;for(int p:ps)if(!pressed(v,s,p))return false;return true;}
static bool tok(const Ctx&c,int p,bool gh){if(p<0)return false;int t=terr(c.v,c.s,p);if(t==VOID_||t==WALL||t==ICE)return false;if(t==DRY)return gh;if(t==GA)return c.ga;if(t==GB)return c.gb;return true;}
static int solid(const LV&v,const S&s,int p,int ex){for(int i=0;i<v.n;i++)if(s.op[i]==p&&i!=ex&&eff(s,s.ol[i])!=GHOST)return i;return -1;}
static int objAt(const LV&v,const S&s,int p){int g=-1;for(int i=0;i<v.n;i++)if(s.op[i]==p){if(eff(s,s.ol[i])!=GHOST)return i;g=i;}return g;}
static bool raft(const LV&v,const S&s,int i){return v.c[s.op[i]]==WATER&&eff(s,s.ol[i])==FLOATS;}
static bool aliveO(const LV&v,const S&s,int i){return s.op[i]>=0&&!v.fx[i]&&(eff(s,s.ol[i])==ALIVE||(s.hl==CHARGE&&s.ol[i]==0));}
static void E(Ctx&c,int k,int i,int a,int b){if(c.ev)c.ev->push_back({k,i,a,b});}
static void mv(Ctx&c,int i,int to){E(c,0,i,i<0?c.s.hp:c.s.op[i],to);if(i<0)c.s.hp=to;else c.s.op[i]=to;c.moved=true;}
static unsigned clus(const LV&v,const S&s,unsigned seed){unsigned set=seed;int q[16],n=0;for(int i=0;i<v.n;i++)if(seed>>i&1)q[n++]=i;while(n){int c=q[--n];if(eff(s,s.ol[c])!=STICKY)continue;for(int d=0;d<4;d++){int p=nb(v,s.op[c],d);if(p<0)continue;int j=solid(v,s,p,c);if(j>=0&&!(set>>j&1)){set|=1u<<j;q[n++]=j;}}}return set;}
static bool clOK(Ctx&c,unsigned set,bool strong){for(int o=0;o<c.v.n;o++)if(set>>o&1){if(c.v.fx[o])return false;if(eff(c.s,c.s.ol[o])==HEAVY&&!strong)return false;int t=nb(c.v,c.s.op[o],c.d);if(!tok(c,t,false))return false;int j=solid(c.v,c.s,t,o);if(j>=0&&!(set>>j&1))return false;}return true;}
static bool push(Ctx&c,int i,bool strong){const LV&v=c.v;S&s=c.s;int d=c.d;
 if(eff(s,s.ol[i])==STICKY){unsigned set=clus(v,s,1u<<i);if(!clOK(c,set,strong))return false;for(int o=0;o<v.n;o++)if(set>>o&1&&nb(v,s.op[o],d)==s.hp)return false;int to[MO];for(int o=0;o<v.n;o++)if(set>>o&1)to[o]=nb(v,s.op[o],d);for(int o=0;o<v.n;o++)if(set>>o&1)mv(c,o,to[o]);return true;}
 int ch[MO],n=0,x=i;for(;;){int e=eff(s,s.ol[x]);if(v.fx[x]||e==EXIT_)return false;if(e==HEAVY&&!strong)return false;if(e==STICKY&&x!=i)return false;ch[n++]=x;int t=nb(v,s.op[x],d);if(!tok(c,t,false))return false;int j=solid(v,s,t,x);if(j<0)break;if(!strong)return false;x=j;}
 for(int k=n-1;k>=0;k--){int o=ch[k];bool sl=eff(s,s.ol[o])==SLIPPERY;int m=0;for(;;){int t=nb(v,s.op[o],d);if(m>0&&(!tok(c,t,false)||solid(v,s,t,o)>=0||t==s.hp))break;mv(c,o,t);m++;if(!sl||v.c[t]==WATER||m>30)break;}}return true;}
static bool heroCan(Ctx&c,int p,int he){if(!tok(c,p,he==GHOST))return false;if(c.v.c[p]==WATER&&he!=FLOATS){int i=solid(c.v,c.s,p,-1);if(i<0||!raft(c.v,c.s,i))return false;}if(terr(c.v,c.s,p)==TRAP&&he==HEAVY)return false;return true;}
static void sticky(Ctx&c){const LV&v=c.v;S&s=c.s;unsigned seed=0;for(int k=0;k<4;k++){int n=nb(v,s.hp,k);if(n<0)continue;int j=solid(v,s,n,-1);if(j>=0)seed|=1u<<j;}unsigned set=clus(v,s,seed);int t=nb(v,s.hp,c.d);int u=solid(v,s,s.hp,-1);if(u>=0)set&=~(1u<<u);for(int i=0;i<v.n;i++)if(v.fx[i])set&=~(1u<<i);
 if(t<0||!tok(c,t,false))return;int j=solid(v,s,t,-1);if(j>=0&&!(set>>j&1)&&!raft(v,s,j))return;if(v.c[t]==WATER){if(!(j>=0&&raft(v,s,j)))return;set&=~(1u<<j);}if(!clOK(c,set,false))return;int to[MO];for(int o=0;o<v.n;o++)if(set>>o&1)to[o]=nb(v,s.op[o],c.d);for(int o=0;o<v.n;o++)if(set>>o&1)mv(c,o,to[o]);mv(c,-1,t);}
static void hero(Ctx&c){const LV&v=c.v;S&s=c.s;int he=he_(s);if(he==STICKY){sticky(c);return;}int st=0;for(;;){int t=nb(v,s.hp,c.d);if(!heroCan(c,t,he))break;if(he!=GHOST){int i=solid(v,s,t,-1);if(i>=0&&!raft(v,s,i)){if(st>0)break;if(eff(s,s.ol[i])==EXIT_){if(s.hl)break;if(v.all){bool b=false;for(int j=0;j<v.n;j++)if(s.op[j]>=0&&s.ol[j]==0)b=true;if(b)break;}s.won=true;c.moved=true;E(c,7,i,t,0);return;}if(he==SLIPPERY)break;if(!push(c,i,he==HEAVY))break;}}mv(c,-1,t);st++;if(he!=SLIPPERY||st>30)break;}}
static void alive(Ctx&c,int i){const LV&v=c.v;S&s=c.s;int t=nb(v,s.op[i],c.d);if(!tok(c,t,false))return;if(t==s.hp){if(he_(s)==EXIT_){E(c,6,i,t,0);s.op[i]=-1;c.moved=true;}return;}int j=solid(v,s,t,i);if(j>=0){if(eff(s,s.ol[j])==EXIT_){E(c,6,i,t,0);s.op[i]=-1;c.moved=true;return;}if(raft(v,s,j)||aliveO(v,s,j)||nb(v,t,c.d)==s.hp||!push(c,j,false))return;}else if(v.c[t]==WATER)return;mv(c,i,t);}
static bool settle(const LV&v,S&s,vector<Ev>*ev){int he=he_(s),ht=terr(v,s,s.hp);auto e_=[&](int k,int i,int a){if(ev)ev->push_back({k,i,a,0});};
 for(int i=0;i<v.n;i++){int p=s.op[i];if(p<0)continue;int e=eff(s,s.ol[i]);int t=terr(v,s,p);if(v.c[p]==WATER&&e!=FLOATS&&e!=GHOST){if(p==s.hp&&he!=FLOATS)return true;e_(2,i,p);s.op[i]=-1;}else if(t==TRAP&&e==HEAVY){e_(3,i,p);s.op[i]=-1;}else if(t==DRY&&e!=GHOST)return true;}
 if(ht==DRY&&he!=GHOST)return true;if(ht==TRAP&&he==HEAVY)return true;if(v.c[s.hp]==WATER&&he!=FLOATS){int r=solid(v,s,s.hp,-1);if(r<0||!raft(v,s,r))return true;}
 if(he!=GHOST){int r=solid(v,s,s.hp,-1);if(r>=0&&!raft(v,s,r))return true;}
 for(int i=0;i<v.n;i++)if(s.op[i]>=0)for(int j=i+1;j<v.n;j++)if(s.op[j]==s.op[i]&&eff(s,s.ol[i])!=GHOST&&eff(s,s.ol[j])!=GHOST)return true;
 int hot[MO+1],n=0;if(he==HOT)hot[n++]=s.hp;for(int i=0;i<v.n;i++)if(s.op[i]>=0&&eff(s,s.ol[i])==HOT)hot[n++]=s.op[i];
 unsigned burn=0;for(int h=0;h<n;h++)for(int d=0;d<4;d++){int p=nb(v,hot[h],d);if(p<0)continue;if(v.c[p]==ICE&&!(s.melt>>v.iceI[p]&1)){s.melt|=1u<<v.iceI[p];e_(5,-1,p);}for(int i=0;i<v.n;i++)if(s.op[i]==p&&s.ol[i]==0)burn|=1u<<i;}
 for(int i=0;i<v.n;i++)if(burn>>i&1){e_(4,i,s.op[i]);s.op[i]=-1;}return false;}
static bool act(const LV&v,const S&s0,int a,S&s,vector<Ev>*ev=nullptr){s=s0;if(ev)ev->clear();
 if(a==4){int t=nb(v,s.hp,s.hd),i=t<0?-1:objAt(v,s,t);if(i<0||v.fx[i]||(!s.hl&&!s.ol[i]))return false;swap(s.hl,s.ol[i]);if(ev)ev->push_back({1,i,s.hl,s.ol[i]});return !settle(v,s,ev);}
 int t=nb(v,s.hp,a),he=he_(s);if(t>=0&&he!=GHOST&&s.hd!=a){int i=solid(v,s,t,-1);if(i>=0&&!raft(v,s,i)){s.hd=a;if(ev)ev->push_back({8,0,0,0});return true;}}
 bool turned=s.hd!=a;s.hd=a;Ctx c{v,s,a,gopen(v,s,v.pa),gopen(v,s,v.pb),false,ev};auto pr=[&](int p){return (p%v.w)*DX[a]+(p/v.w)*DY[a];};
 int m[MO+1],n=0;m[n++]=-1;for(int i=0;i<v.n;i++)if(aliveO(v,s,i))m[n++]=i;if(n>1){S sn=s;stable_sort(m,m+n,[&](int x,int y){return pr(x<0?sn.hp:sn.op[x])>pr(y<0?sn.hp:sn.op[y]);});}
 for(int k=0;k<n;k++){if(m[k]<0){hero(c);if(s.won)return true;}else if(s.op[m[k]]>=0)alive(c,m[k]);}
 if(!c.moved)return turned;return !settle(v,s,ev);}
typedef array<uint16_t,MO+4> K;struct KH{size_t operator()(const K&k)const{uint64_t h=1469598103934665603ull;for(auto x:k){h^=x;h*=1099511628211ull;}return h^h>>31;}};
static K key(const LV&v,const S&s){K k;k.fill(0xffff);int n=0;for(int i=0;i<v.n;i++)if(s.op[i]>=0)k[n++]=(v.fx[i]?4096:0)+s.op[i]*16+s.ol[i];sort(k.begin(),k.begin()+n);k[MO]=s.hp*4+s.hd;k[MO+1]=s.hl;k[MO+2]=s.melt;k[MO+3]=s.melt>>16;return k;}
struct Sol{bool ok=false,over=false;string a;int n=0;};
static Sol solve(const LV&v,const S&st,int maxN){static vector<S>q;static vector<int>par;static vector<char>how;static unordered_set<K,KH>seen;q.clear();par.clear();how.clear();seen.clear();q.push_back(st);par.push_back(-1);how.push_back(0);seen.insert(key(v,st));Sol r;S t;
 for(size_t h=0;h<q.size();h++){if((int)q.size()>maxN){r.over=true;r.n=q.size();return r;}S s=q[h];for(int a=0;a<5;a++){if(!act(v,s,a,t))continue;if(t.won){r.ok=true;r.a.push_back(a);for(int c=h;par[c]>=0;c=par[c])r.a.push_back(how[c]);reverse(r.a.begin(),r.a.end());r.n=q.size();return r;}if(seen.insert(key(v,t)).second){q.push_back(t);par.push_back(h);how.push_back(a);}}}r.n=q.size();return r;}
struct Tr{int swaps=0,push=0,raft=0,ghost=0,alive=0,melt=0,burn=0,slide=0,drag=0,ex=0,ditto=0,left=0,gate=0,sink=0,fall=0,acts=0;unsigned labs=0;};
static Tr trace(const LV&v,S s,const string&a){Tr t;S r;vector<Ev>ev;for(char x:a){act(v,s,x,r,&ev);int he=s.hl,hm=0,mvs=0,cnt[MO]={0};for(auto&e:ev)if(e.k==0)mvs++;
  for(auto&e:ev){if(e.k==1){t.swaps++;t.acts++;if(e.a==EXIT_||e.b==EXIT_)t.ex++;if(e.a)t.labs|=1u<<e.a;}if(e.k==5)t.melt++;if(e.k==4)t.burn++;if(e.k==6)t.left++;if(e.k==2)t.sink++;if(e.k==3)t.fall++;
   if(e.k==0){if(e.i<0){hm++;int c=v.c[e.b];if(c==WATER&&he!=FLOATS)t.raft++;if(c>=GA)t.gate++;bool ov=false;if(he==GHOST)for(int i=0;i<v.n;i++)if(s.op[i]==e.b)ov=true;if(c==DRY||ov)t.ghost++;}
    else{cnt[e.i]++;if(s.ol[e.i]==ALIVE||(he==CHARGE&&!s.ol[e.i]))t.alive++;else{t.push++;t.acts++;if(he==STICKY)t.drag++;}if(s.ol[e.i]==STICKY&&mvs>2)t.drag++;if(s.ol[e.i]==DITTO)t.ditto++;}}}
  if(hm>1)t.slide++;for(int i=0;i<v.n;i++)if(cnt[i]>1)t.slide++;s=r;for(int i=0;i<v.n;i++)if(s.op[i]>=0&&s.ol[i]==DITTO&&s.hl&&s.hl!=DITTO){int c=v.c[s.op[i]];if(c==PA||c==PB||c==WATER)t.ditto++;}}return t;}
struct Rec{const char*nm;int w,h;const char*labs,*ter;char exit;int mn,bl;bool all;function<bool(const Tr&)>must;};
#define M [](const Tr&t)->bool
vector<Rec>R={
{"w1",6,5,"hh","##aA",'X',1,2,0,M{return t.gate;}},{"w1b",6,6,"hh","##aAbB_",'X',2,2,0,M{return t.gate&&t.push>1;}},
{"w2",6,6,"fh","##~~~~aA",'X',2,2,0,M{return t.raft;}},{"w2b",7,6,"ffh","##~~~~~aA",'X',2,2,0,M{return t.raft&&t.swaps>2;}},
{"w3",6,6,"gh","###%%aA",'X',2,2,0,M{return t.ghost;}},{"w3b",7,6,"ghf","###%%~~aA",'X',3,2,0,M{return t.ghost&&t.swaps>2;}},
{"w4",6,6,"vh","###aA~",'X',2,2,0,M{return t.alive>1;}},{"w4b",7,6,"vhfg","###aA~~%",'X',3,2,0,M{return t.alive>1;}},
{"w5",6,6,"th","###**aA",'X',2,3,0,M{return t.melt&&(t.gate||t.burn);}},{"w5s",7,6,"sh","###aA~",'X',2,2,0,M{return t.slide;}},{"w5b",7,6,"tshf","###**aA~~",'X',3,2,0,M{return t.slide&&(t.melt||t.burn);}},
{"w6",7,6,"kh","###aA~_",'X',2,3,0,M{return t.drag>1;}},{"w6b",7,6,"khfgv","###aA~~%",'X',3,2,0,M{return t.drag>1;}},
{"x1",6,6,"h","###aA_",'e',1,2,0,M{return t.ex;}},{"x2",6,6,"fh","###~~~aA",'e',2,2,0,M{return t.ex;}},{"x3",7,6,"ghfv","###~~%%aA",'e',2,2,0,M{return t.ex;}},{"x4",7,6,"tskhvf","###~~**aA",'e',3,2,0,M{return t.ex;}},
{"d1",6,6,"dh","###aA_~",'X',2,2,0,M{return t.ditto;}},{"d2",7,6,"dfhvg","###~~aA%",'X',3,2,0,M{return t.ditto;}},{"d3",7,6,"dkthsv","###~*aA",'e',3,2,0,M{return t.ditto&&t.ex;}},
{"c1",6,6,"c","###~",'X',1,4,1,M{return t.left;}},{"c2",7,6,"chf","###~~aA",'X',2,4,1,M{return t.left;}},{"c3",7,6,"cghtk","###%*aA",'e',2,4,1,M{return t.left>1;}}};
mt19937_64 rg;int ri(int n){return rg()%n;}double rd(){return (rg()>>11)*(1.0/9007199254740992.0);}
struct G{int w,h;string m;vector<pair<int,char>>o;int hero;};Rec*C;
char pt(){return C->ter[ri(strlen(C->ter))];}char pl(){return C->labs[ri(strlen(C->labs))];}
int code(const char*s,char c){return strchr(s,c)-s;}
void build(const G&g,LV&v,S&s){v.w=g.w;v.h=g.h;v.n=g.o.size();v.all=C->all;v.iceN=0;v.pa.clear();v.pb.clear();for(size_t i=0;i<g.m.size();i++){v.c[i]=code(TC,g.m[i]);v.iceI[i]=0;if(v.c[i]==ICE)v.iceI[i]=v.iceN++;if(v.c[i]==PA)v.pa.push_back(i);if(v.c[i]==PB)v.pb.push_back(i);}
 memset(&s,0,sizeof s);s.hp=g.hero;s.hd=2;for(int i=0;i<MO;i++)s.op[i]=-1;for(int i=0;i<v.n;i++){s.op[i]=g.o[i].first;char l=g.o[i].second;v.fx[i]=l=='X';s.ol[i]=l=='X'?EXIT_:l=='o'?0:code(LC,l);}}
G rnd(){G g;g.w=C->w;g.h=C->h;for(int i=0;i<g.w*g.h;i++)g.m+=rd()<.6?'.':pt();set<int>u;auto fp=[&]{int p;do p=ri(g.w*g.h);while(u.count(p));u.insert(p);g.m[p]='.';return p;};g.hero=fp();g.o.push_back({fp(),C->exit});int n=C->mn+ri(2);for(int i=0;i<n;i++)g.o.push_back({fp(),i<1?C->labs[0]:pl()});int b=ri(C->bl+1)+(C->exit=='e'||C->all);for(int i=0;i<b&&g.o.size()<MO;i++)g.o.push_back({fp(),'o'});return g;}
G mut(G g){int k=1+ri(3);auto occ=[&](int p){if(p==g.hero)return true;for(auto&o:g.o)if(o.first==p)return true;return false;};for(int i=0;i<k;i++){double r=rd();if(r<.5){int p=ri(g.m.size());g.m[p]=rd()<.45?'.':pt();if(occ(p))g.m[p]='.';}else if(r<.75){auto&o=g.o[ri(g.o.size())];int p=ri(g.m.size());if(!occ(p)&&strchr(".~aAb",g.m[p])){o.first=p;if(g.m[p]=='~'&&o.second!='f')g.m[p]='.';}}else if(r<.83){int p=ri(g.m.size());if(!occ(p)){g.hero=p;g.m[p]='.';}}else if(r<.9){int j=ri(g.o.size());if(j)g.o[j].second=rd()<.3?'o':pl();}else if(r<.95){if(g.o.size()<6){int p=ri(g.m.size());if(!occ(p)){g.m[p]='.';g.o.push_back({p,rd()<.5?'o':pl()});}}}else if(g.o.size()>2)g.o.erase(g.o.begin()+1+ri(g.o.size()-1));}return g;}
int TG=7;struct Ev2{double f=-50;Sol s;Tr t;};long evals=0;
Ev2 ev_(const G&g,int mx=14000){evals++;LV v;S s;build(g,v,s);Ev2 e;e.s=solve(v,s,mx);if(!e.s.ok){e.f=e.s.over?-45:-50+log2(e.s.n+1)*.4;return e;}e.t=trace(v,s,e.s.a);auto&t=e.t;double L=e.s.a.size();
 e.f=3.2*min(t.swaps,TG)-5*max(0,t.swaps-TG)+1.1*min(t.push,TG+2)-1.0*max(0,t.push-TG-3)+1.6*min(t.alive,6)+3*__builtin_popcount(t.labs)+2.5*log2(e.s.n+1.)+2*min(t.ex,3)+1.5*min(t.gate+t.melt+t.burn+t.sink+t.left,5);e.f-=.28*max(0.,L-t.acts*3.5-6)+1.1*g.o.size();{double LM=TG*7+6;if(L>LM)e.f-=(L-LM)*.8;}if(!C->must(t))e.f-=30;if(t.swaps<1)e.f-=12;return e;}
string sig(const Ev2&e){return to_string(e.t.swaps)+"|"+to_string(e.t.push)+"|"+to_string(e.t.ex)+"|"+to_string(e.t.alive)+"|"+to_string(e.t.sink);}
void simp(G&g,Ev2&e){string s0=sig(e);for(int j=g.o.size()-1;j>0;j--){G q=g;q.o.erase(q.o.begin()+j);auto x=ev_(q,60000);if(x.s.ok&&x.s.a.size()>=e.s.a.size()&&sig(x)==s0&&x.f>0){g=q;e=x;}}
 for(int ps=0;ps<2;ps++)for(size_t p=0;p<g.m.size();p++){char c=g.m[p];bool oc=(int)p==g.hero;for(auto&o:g.o)if(o.first==(int)p)oc=true;if(c=='#'||oc)continue;for(const char*to=c=='.'?"#":".#";*to;to++){G q=g;q.m[p]=*to;auto x=ev_(q,60000);if(x.s.ok&&x.s.a.size()==e.s.a.size()&&sig(x)==s0&&x.f>0&&C->must(x.t)){g=q;e=x;break;}}}}
int main(int c,char**a){string nm=a[1];double secs=atof(a[2]);int seed=atoi(a[3]);for(auto&r:R)if(nm==r.nm)C=&r;if(c>4)TG=atoi(a[4]);rg.seed(seed*7919+hash<string>()(nm));auto t0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
 struct B{G g;Ev2 e;double f;};map<string,B>best;int runs=0;while(el()<secs){runs++;G g;Ev2 e;int tr=0;do{g=rnd();e=ev_(g);}while(e.f<-20&&++tr<400&&el()<secs);double T=5;G b=g;Ev2 be=e;for(int i=0;i<2500&&el()<secs;i++){G q=mut(g);auto x=ev_(q);if(x.f>=e.f||rd()<exp((x.f-e.f)/T)){g=q;e=x;}if(e.f>be.f){b=g;be=e;}T=max(.3,T*.998);}
  if(!be.s.ok||!C->must(be.t))continue;simp(b,be);int miss=0;for(size_t j=1;j<b.o.size();j++){G q=b;q.o.erase(q.o.begin()+j);auto x=ev_(q,60000);if(x.s.ok)miss++;}double f=be.f-8*miss;string bk=to_string(be.s.a.size()/5)+"|"+to_string(be.t.swaps)+"|"+to_string(be.t.push/2);if(!best.count(bk)||best[bk].f<f)best[bk]={b,be,f};}
 vector<B>o;for(auto&p:best)o.push_back(p.second);sort(o.begin(),o.end(),[](const B&x,const B&y){return x.f>y.f;});string fn="out/"+nm+"_"+to_string(seed)+".json";FILE*F=fopen(fn.c_str(),"w");fprintf(F,"[");bool first=true;for(auto&b:o){fprintf(F,"%s{\"f\":%.1f,\"L\":%zu,\"n\":%d,\"sol\":\"",first?"":",\n",b.f,b.e.s.a.size(),b.e.s.n);first=false;for(char x:b.e.s.a)fputc("URDLX"[(int)x],F);auto&t=b.e.t;fprintf(F,"\",\"t\":{\"swaps\":%d,\"push\":%d,\"alive\":%d,\"ex\":%d,\"sink\":%d,\"burn\":%d,\"left\":%d},\"def\":{\"map\":[",t.swaps,t.push,t.alive,t.ex,t.sink,t.burn,t.left);for(int y=0;y<b.g.h;y++)fprintf(F,"%s\"%s\"",y?",":"",b.g.m.substr(y*b.g.w,b.g.w).c_str());fprintf(F,"],%s\"objs\":[",C->all?"\"all\":true,":"");for(size_t i=0;i<b.g.o.size();i++)fprintf(F,"%s\"%d,%d,%c\"",i?",":"",b.g.o[i].first%b.g.w,b.g.o[i].first/b.g.w,b.g.o[i].second);fprintf(F,"],\"hero\":\"%d,%d,o,2\"}}",b.g.hero%b.g.w,b.g.hero/b.g.w);}fprintf(F,"]\n");fclose(F);
 printf("%s_%d runs %d evals %ld kept %zu top",nm.c_str(),seed,runs,evals,o.size());for(size_t i=0;i<o.size()&&i<3;i++)printf(" %.1f/L%zu/s%d",o[i].f,o[i].e.s.a.size(),o[i].e.t.swaps);puts("");}
