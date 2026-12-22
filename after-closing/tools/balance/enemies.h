struct Act{int d=0,h=1,b=0,str=0,w=0,v=0,noise=0,gaze=0,burn=0,bind=0,summon=0,fly=0,allstr=0;};
struct EDef{const char*n;int hp;vector<Act>p;vector<Act>p2={};int rage=0,metal=0,leech=0,grow=0,sum=-1,minion=0;};
enum{BONE,RAT,PUMP,DEER,SPID,HEAVY,ZOMB,CHAIN,WHELP,MINO,FLAME,NECRO,PUPPET,KING,DOLL};
static vector<EDef> ED={
{.n="骨兵",.hp=26,.p={{.d=9},{.d=6,.b=6}}},
{.n="机械鼠",.hp=17,.p={{.d=6},{.d=5,.str=1}}},
{.n="南瓜稻草人",.hp=54,.p={{.d=14},{.d=9,.w=1},{.d=19}}},
{.n="鹿角骷髅",.hp=64,.p={{.d=19},{.d=13,.b=10},{.d=11,.h=2}}},
{.n="发条蜘蛛",.hp=60,.p={{.d=6,.h=4},{.d=12,.v=1},{.d=8,.h=3}}},
{.n="骸骨重甲",.hp=70,.p={{.d=17},{.d=13,.str=2},{.d=25}},.metal=5},
{.n="机械僵尸",.hp=66,.p={{.d=16},{.d=9,.h=2},{.d=21}},.leech=1},
{.n="锁链囚徒",.hp=78,.p={{.d=8,.h=2},{.d=15,.w=1}},.grow=1},
{.n="幼龙",.hp=62,.p={{.d=15},{.h=0,.fly=1},{.d=28}}},
{.n="牛头人",.hp=114,.p={{.d=13},{.d=9,.v=1},{.d=17}},.rage=1},
{.n="炎刃女武者",.hp=116,.p={{.d=9,.h=2,.burn=1},{.d=20,.burn=1},{.d=8,.h=3}}},
{.n="死灵法师",.hp=86,.p={{.d=12,.w=1},{.d=0,.h=0,.b=8,.allstr=1},{.d=16,.summon=1}},.sum=BONE},
{.n="提线人偶师",.hp=236,.p={{.d=15,.gaze=6},{.d=8,.b=10,.bind=1},{.d=5,.h=4},{.d=21,.gaze=6}},.p2={{.d=9,.bind=1,.summon=2},{.d=5,.h=4},{.d=24,.gaze=6}},.sum=DOLL},
{.n="骸骨之王",.hp=226,.p={{.d=8,.w=1,.v=1},{.d=8,.h=2},{.d=13,.b=8},{.d=30}},.p2={{.d=8,.h=2,.str=1},{.d=11,.b=8,.v=1},{.d=31}},.metal=2},
{.n="小人偶",.hp=18,.p={{.d=6},{.d=4,.w=1}},.minion=1},
};
typedef vector<vector<int>> E;
static E ENC_E={{BONE,BONE},{PUMP},{RAT,RAT,RAT}};
static E ENC_N={{DEER},{SPID},{ZOMB},{WHELP},{BONE,BONE,RAT},{PUMP,RAT}};
static E ENC_L={{HEAVY},{CHAIN},{HEAVY,RAT},{ZOMB,RAT},{WHELP,BONE},{DEER,RAT}};
static E ENC_X={{MINO},{FLAME},{NECRO,BONE}};
static E ENC_B={{PUPPET},{KING}};
