'use strict';
// ───────── 数据：角色、技能、道具、冰箱贴、敌人 ─────────
const G={log:[]};let S=null;
const NAMES={moxie:'莫克西',grace:'格蕾丝',flick:'弗莉克',buck:'巴克',madge:'玛吉',vinnie:'文尼',teen:'爆米花店员',janitor:'清洁工罗科',frog:'温斯洛太太',orson:'奥森·贝尔',lucky:'幸运星',still:'斯蒂尔韦尔局长',late:'故·莫克西',phone:'电话',truck:'十八轮',win:'窗口'};
const NCOL={moxie:'#6b4a12',grace:'#27336b',flick:'#7a2430',buck:'#6b3d1e',madge:'#17605f',vinnie:'#8a3358',late:'#4a6d8c',still:'#6b1f22',orson:'#53286b',lucky:'#7a2020'};
const BPM={bgm_battle:[150,.08],bgm_orson:[160,.02],bgm_lucky:[170,.071],bgm_still:[140,.08],bgm_late:[132,.081]};
const FACES={moxie:6,grace:6,flick:6,buck:6};
const faceImg=(w,f)=>IMG[`face_${w}${f||0}`]||IMG[`face_${w}0`]||(FOES[w]&&IMG['e_'+w]);
const XPT=[0,20,58,115,190,290,420,580,790,1040];
const BASE={moxie:{hp:[34,6],atk:[8,2],def:[2,.8]},grace:{hp:[29,5.2],atk:[8,1.8],def:[3,1]},flick:{hp:[28,5],atk:[8,2.1],def:[1,.7]},buck:{hp:[44,6.6],atk:[8,1.7],def:[4,1]}};
function stat(k){const b=BASE[k],l=S.lv-1;return{hp:Math.round(b.hp[0]+b.hp[1]*l),atk:Math.round(b.atk[0]+b.atk[1]*l),def:Math.round(b.def[0]+b.def[1]*l)}}
const mag=k=>S&&S.eq.includes(k);
const slots=()=>2+[3,5,7,9].filter(l=>S.lv>=l).length;
const newSave=()=>({v:VER,map:'road',x:0,y:0,party:['moxie'],lv:1,xp:0,hp:{moxie:34,grace:29,flick:28,buck:44},coins:0,items:{soda:2},mags:[],eq:[],flags:{},settled:{},done:{},ko:0,time:0,sign:0});

const ITEMS={
 soda:{n:'樱桃汽水',i:'soda',c:8,d:'自动贩卖机出品。恢复 30 点生命。',f(B,p){B.fitem(p,30)}},
 hotdog:{n:'公路热狗',i:'hotdog',c:16,d:'在烤架上转了很久很久。恢复 60 点生命。',f(B,p){B.fitem(p,60)}},
 coffee:{n:'隔夜咖啡',i:'coffee',c:14,d:'苦得能让人重新面对现实。胆量增加 45。',all:true,f(B){B.addNerve(45);B.pop(B.P[0].x,B.P[0].y-120,'胆量 +45',C.pink)}},
 salts:{n:'嗅盐',i:'salts',c:22,d:'一闻就醒。让倒下的同伴恢复一半生命。',f(B,p){B.fitem(p,stat(p.k).hp*.5)}},
 popcorn:{n:'分享装爆米花',i:'popcorn',c:30,d:'全队恢复 45 点生命。',all:true,f(B){B.P.forEach(p=>S.hp[p.k]>0&&B.fitem(p,45))}},
 pie:{n:'樱桃派',i:'pie',c:40,d:'据说能让死人坐起来要第二块。全队恢复 90 点生命。',all:true,f(B){B.P.forEach(p=>B.fitem(p,90))}}};
const MAGS={
 flamingo:{n:'草坪火烈鸟',d:'擦弹范围变大。它单脚站着看你躲来躲去。'},
 lobster:{n:'缅因龙虾',d:'每轮第一次中弹只受一半伤害。'},
 route:{n:'九号公路盾牌',d:'战斗开始时多带 25 点胆量。'},
 piecup:{n:'樱桃派大赛冠军',d:'每轮弹幕结束后，全队恢复少量生命。'},
 dice:{n:'绒毛骰子',d:'完美出手的伤害更高。'},
 bigfoot:{n:'大脚怪目击地',d:'装死更省胆量。大脚怪也是这么躲过去的。'},
 ufo:{n:'飞碟观测站',d:'附近的金色照片会自动飘向你。'},
 jackalope:{n:'鹿角兔',d:'躲弹幕时跑得更快。'},
 flytrap:{n:'捕蝇纸',d:'绿色弹幕造成的伤害减半。'},
 rabbit:{n:'幸运兔脚',d:'每场战斗限一次，受到致命伤害时保留一点生命。'},
 alarm:{n:'汽旅闹钟',d:'“装得真像”的判定更宽松。'},
 tape:{n:'公路磁带',d:'技能消耗的胆量减少两成。'}};
const SKILLS={
 moxie:[{n:'装可怜',lv:1,c:20,tg:'foe',d:'让敌人心软，三轮内攻击力下降，并少量增加「了结」进度。',async f(B,p,e){p.pose='hurt';e.st.weak=3;B.pop(e.x,e.y-120,'心软了',C.teal);if(!e.b.keep)B.addSet(e,8);await wait(.5)}},
  {n:'全垒打',lv:2,c:32,tg:'foe',d:'抡圆了来一棒，造成大量伤害。',async f(B,p,e,at){const q=await B.timing('moxie');await B.lunge(p,e,async()=>{p.pose='atk';sfx('swing');await wait(.1);await B.hurtFoe(e,(at*2-e.b.def)*[1.6,2.4,3.1][q],true);await wait(.15)})}},
  {n:'垃圾桶盛宴',lv:4,c:30,tg:'ally',d:'负鼠的看家本领，翻出还能吃的东西。恢复一名同伴的生命。',async f(B,p,a){sfx('heal');B.fitem(a,30+S.lv*7);await wait(.4)}},
  {n:'回光返照',lv:7,c:55,tg:'all',d:'从地上弹起来，把所有敌人都吓一大跳，并让它们攻击力下降。',async f(B,p,e,at){p.pose='dead';sfx('dead');await wait(.6);p.pose='atk';Eng.flash=.8;for(const x of[...B.foes()]){x.st.weak=2;await B.hurtFoe(x,(at*2-x.b.def)*1.8,true)}await wait(.2)}}],
 grace:[{n:'搁置审批',lv:1,c:34,tg:'foe',d:'把对方的行动申请压在文件堆底下，使其下一轮无法行动。对首领只能减弱攻势。',async f(B,p,e){sfx('stamp');e.st.pend=1;B.pop(e.x,e.y-130,'搁置',C.teal,34);await wait(.4)}},
  {n:'红章',lv:3,c:26,tg:'foe',d:'盖章并留下印记，三轮内目标受到的伤害增加。',async f(B,p,e,at){const q=await B.timing('grace');await B.lunge(p,e,async()=>{p.pose='atk';sfx('stamp');await B.hurtFoe(e,(at*2-e.b.def)*[1,1.4,1.8][q],q===2);if(e.alive)e.st.mark=3;await wait(.15)})}},
  {n:'加急处理',lv:6,c:46,tg:'foe',d:'连盖三个章，一个比一个重。',async f(B,p,e,at){await B.lunge(p,e,async()=>{for(let i=0;i<3&&e.alive;i++){p.pose='idle';await wait(.08);p.pose='atk';sfx('stamp');await B.hurtFoe(e,(at*2-e.b.def)*(.9+i*.35),i===2);await wait(.1)}})}},
  {n:'员工福利',lv:8,c:40,tg:'all',d:'动用从没人领过的员工福利，恢复全队生命。',async f(B){sfx('heal');B.P.forEach(p=>S.hp[p.k]>0&&B.fitem(p,30+S.lv*4));await wait(.4)}}],
 flick:[{n:'聚光灯',lv:1,c:20,tg:'foe',d:'照亮目标，三轮内它受到的伤害大幅增加。',async f(B,p,e){sfx('beam');B.beamFx(p,e);e.st.spot=3;B.pop(e.x,e.y-130,'主角登场',C.gold);await wait(.45)}},
  {n:'特写镜头',lv:3,c:34,tg:'all',d:'给每个人一个特写，恢复全队生命。',async f(B){sfx('heal');B.P.forEach(p=>S.hp[p.k]>0&&B.fitem(p,20+S.lv*4));await wait(.4)}},
  {n:'闪回',lv:5,c:36,tg:'all',d:'强光扫过全场，伤害所有敌人。',async f(B,p,e,at){sfx('beam');for(const x of[...B.foes()]){B.beamFx(p,x);await B.hurtFoe(x,(at*2-x.b.def)*1.35)}await wait(.2)}},
  {n:'最后一卷',lv:8,c:60,tg:'foe',d:'把整卷胶片的光一次放完。',async f(B,p,e,at){const q=await B.timing('flick');Eng.flash=.9;sfx('beam');for(let i=0;i<4&&e.alive;i++){B.beamFx(p,e);await B.hurtFoe(e,(at*2-e.b.def)*[.6,.85,1.1][q],i===3);await wait(.06)}}}],
 buck:[{n:'乡村老歌',lv:1,c:28,tg:'all',d:'唱得大家热血上头，三轮内全队伤害提高。',async f(B,p){sfx('strum');B.song=3;B.P.forEach(q=>B.pop(q.x,q.y-120,'♪',C.gold,34));await wait(.5)}},
  {n:'高音破窗',lv:6,c:38,tg:'all',d:'一嗓子震到所有敌人。',async f(B,p,e,at){sfx('strum');Eng.shake=10;for(const x of[...B.foes()]){B.noteFx(p,x);await wait(.15);await B.hurtFoe(x,(at*2-x.b.def)*1.5)}}},
  {n:'安可',lv:7,c:42,tg:'all',d:'返场曲目，全队恢复生命，倒下的人也会被吵醒。',async f(B){sfx('heal');B.P.forEach(p=>B.fitem(p,24+S.lv*3));await wait(.5)}}]};

// ───── 弹幕片段 ─────
const V={
 *fall(P,o){const n=o.n||16;for(let i=0;i<n;i++){P.b({img:o.img,x:rnd(P.L+10,P.R-10),y:P.T-20,vy:rnd(...(o.v||[100,150])),vx:rnd(-14,14),vr:rnd(-3,3),r:o.r||9,s:o.s||28,k:o.k||'w',ay:o.g||0});yield(o.e||.32)/P.dn}},
 *sides(P,o){for(let i=0;i<(o.n||12);i++){const d=i%2?1:-1;P.b({img:o.img,x:P.cx-d*(P.w.box.w/2+20),y:o.aim?P.py:rnd(P.T+12,P.B2-12),vx:d*(o.v||150),vr:d*(o.vr===undefined?4:o.vr),r:o.r||9,s:o.s||28,k:o.k||'w',flip:d>0&&o.fl});yield(o.e||.42)/P.dn}},
 *burst(P,o){for(let i=0;i<(o.n||4);i++){const x=o.x?o.x(P,i):rnd(P.L+30,P.R-30),y=o.y?o.y(P,i):P.T+rnd(10,30),m=o.m||10,a0=rnd(TAU);const seed=P.b({img:o.img,x,y,r:3,s:20,life:.55,hush:true,up(q){q.s=20+q.t*34}});yield .55;for(let j=0;j<m;j++)P.b({img:o.img,x,y,vx:Math.cos(a0+j/m*TAU)*(o.v||110),vy:Math.sin(a0+j/m*TAU)*(o.v||110),vr:3,r:o.r||8,s:o.s||24,k:o.k||'w'});yield(o.e||.8)/P.dn}},
 *walls(P,o){for(let i=0;i<(o.n||6);i++){const N=o.N||7,gap=irnd(N-1),d=o.flip?(i%2?1:-1):-1;for(let j=0;j<N;j++)if(j!==gap&&j!==gap+1)P.b({img:o.img,x:d<0?P.R+20:P.L-20,y:P.T+(j+.5)*P.w.box.h/N,vx:d*(o.v||120),r:o.r||10,s:o.s||28,vr:o.vr||0,k:o.k||'w'});yield(o.e||1.05)/P.dn}},
 *flies(P,o){for(let i=0;i<(o.n||6);i++){const a=rnd(TAU);P.b({img:'fly',k:'g',x:P.cx+Math.cos(a)*230,y:P.cy+Math.sin(a)*170,r:10,s:30,life:o.life||5,stay:true,up(q,dt){const w=P.w,b=Math.atan2(w.y-q.y,w.x-q.x),v=w.dead?150:58;q.vx=lerp(q.vx,Math.cos(b)*v+Math.sin(q.t*7+i)*50,dt*3);q.vy=lerp(q.vy,Math.sin(b)*v+Math.cos(q.t*6+i)*50,dt*3);q.rot=Math.atan2(q.vy,q.vx)+Math.PI/2}});yield(o.e||.6)/P.dn}},
 *aim(P,o){for(let i=0;i<(o.n||8);i++){const c=o.c||1;const x=o.x?o.x(P,i):P.R+16,y=o.y?o.y(P,i):rnd(P.T,P.B2);for(let j=0;j<c;j++)P.aim(x,y,o.v||150,{img:o.img,da:(j-(c-1)/2)*(o.sp||.3),r:o.r||9,s:o.s||28,vr:o.vr||0,k:o.k||'w'});yield(o.e||.6)/P.dn}},
 *text(P,o){const L=o.L;for(let i=0;i<(o.n||8);i++){const d=i%2?1:-1,s=L[i%L.length];P.text(s,P.cx-d*(P.w.box.w/2+70),rnd(P.T+18,P.B2-18),d*(o.v||105),0,{k:o.k||'w'});yield(o.e||.75)/P.dn}},
 *rings(P,o){for(let i=0;i<(o.n||5);i++){P.ring(o.x?o.x(P,i):rnd(P.L+40,P.R-40),o.y?o.y(P,i):P.T+10,o.v||95,{gw:o.gw||1.15});sfx('tick');yield(o.e||1)/P.dn}},
 *stampsAt(P,o){for(let i=0;i<(o.n||6);i++){const s=o.s||78;P.beam(clamp(P.px,P.L+s/2,P.R-s/2),clamp(P.py,P.T+s/2,P.B2-s/2),s,s,o.w||.7,.28,{img:o.img||'stamp',c:o.c||'#ff5a4ecc',sh:4,m:1.1});yield(o.e||.62)/P.dn}},
 *cols(P,o){for(let i=0;i<(o.n||5);i++){const N=o.N||5,g=irnd(N),w=P.w.box.w/N;for(let j=0;j<N;j++)if(j!==g)P.beam(P.L+(j+.5)*w,P.cy,w-6,P.w.box.h,o.w||.8,.3,{k:o.k||'w',snd:j===(g?0:1)?(o.snd||'swing'):0,c:o.c});yield(o.e||1.15)/P.dn}},
 *flashAll(P,o){P.beam(P.cx,P.cy,P.w.box.w,P.w.box.h,o.w||1.1,.35,{snd:'beam',c:o.c||'#fffbe0'});yield o.e||1.4},
};
// 并行运行几个片段
function*par(...gs){const q=gs.map(x=>({g:x,w:0}));while(q.some(x=>!x.e)){let m=9;for(const x of q)if(!x.e){while(x.w<=0){const r=x.g.next();if(r.done){x.e=true;break}x.w+=r.value||.05}if(!x.e)m=Math.min(m,x.w)}if(m===9)return;for(const x of q)x.w-=m;yield m}}
function*seq(...gs){for(const x of gs)yield*x()}
const beats=(P,n)=>P.spb()*n;

const prog=e=>Math.min(e.hp/e.mhp,1-e.set/100);
// ───── 敌人 ─────
const FOES={
 cone:{name:'路锥',hp:34,atk:7,def:2,xp:8,coin:5,look:'路锥，守着一段早就修好的路，没有人来通知它下班。\n它想听到的大概是一句正式的收工通知。',
  bark:['前方施工，禁止通行！','绕行！听见没有，绕行！','我可是有反光条的。'],bye:'原来早就修好了啊。那我这些年……算了，先回家睡一觉。',hush:['路锥说起它站岗的那段路，说到一半，自己先不出声了。'],
  waves:[{d:6,f:P=>V.walls(P,{img:'cone',n:5,N:6,e:1.15,v:105})},{d:6,f:P=>V.rings(P,{n:5,e:1.05,v:85,x:P=>P.cx,gw:1.4}),say:['哔——！']}],
  talk:[{t:'告诉它路已经修好了',s:'那个……这条路早就修好了，车都从上面开过去了。',f:1,p:45,r:'修好了？那怎么没人来跟我说一声？'},{t:'宣布它可以下班了',s:'我代表……呃，代表路上的所有人，宣布你可以下班了。',p:45,r:'下班。你再说一遍，我想听清楚一点。'},{t:'夸它的反光条',s:'你这反光条擦得真亮。',f:3,p:25,n:5,r:'哼，算你有眼光。每天晚上都要擦的。'},{t:'从它旁边绕过去',s:'那我从旁边走，行吗？',p:0,r:'绕行也得登记！你这种不守规矩的，我见得多了！'}]},
 luggage:{name:'无主行李箱',hp:46,atk:7,def:3,xp:12,coin:9,look:'一只在转盘上转了很多年、始终没人来认领的行李箱。\n它很在意自己是不是被忘了，还特别怕别人问里面装的是什么。',
  bark:['是你吗？你是来接我的吗？','我很轻的，提起来一点都不费劲！','我可以等，我最会等了。'],bye:'谢谢。你知道吗，我刚才把自己的标签翻过来看了，上面写的地址，就是我自己想去的地方。',hush:['行李箱讲起机场的转盘。它说半夜关灯以后，那里其实挺安静的。'],
  waves:[{d:6.5,f:P=>V.fall(P,{img:'sock',n:17,e:.32,r:10,s:32})},{d:6,f:P=>V.sides(P,{img:'sock',n:13,e:.42,v:140,s:32,r:10})}],
  talk:[{t:'看看它的行李牌',s:'你身上有行李牌，我帮你看看写的什么。',p:45,r:'别！我一直不敢看……好吧，你看，你轻点翻。'},{t:'说自己也常被忘记',s:'没人来接这种事，我熟。我朋友聚会散场的时候，也没人发现我还在沙发后面。',f:4,p:45,r:'那你后来怎么回家的？……自己走回去的啊。原来还可以自己走。'},{t:'夸它的贴纸',s:'这些贴纸都是你去过的地方？',p:25,r:'其实我只去过机场。贴纸是别人蹭上来的，不过我挺喜欢。'},{t:'问里面装了什么',s:'所以你里面到底装了什么？',f:1,p:0,r:'不许问！每次安检都这样，凭什么就查我一个！'}]},
 popcorn:{name:'爆米花幽灵',hp:105,atk:12,def:4,xp:15,coin:10,look:'散场以后被扫进垃圾桶的爆米花，一粒都没被尝过。\n它想知道自己到底好不好吃。',
  bark:['今晚的电影，就由我来演高潮！','砰！吓到了吧？','焦的那几粒也很努力好不好！'],bye:'你真的吃完了一整把……好了，我这辈子值了，记得把手擦擦。',hush:['爆米花幽灵小声说，它最喜欢的是开场前灯刚暗下来的那几秒。'],
  waves:[{d:6.5,*f(P){for(let i=0;i<18;i++){P.b({img:'kernel',x:rnd(P.L+15,P.R-15),y:P.B2+14,vy:-rnd(210,300),vx:rnd(-45,45),ay:230,vr:rnd(-6,6),r:8,s:22});yield .3/P.dn}}},{d:6.5,f:P=>V.burst(P,{img:'kernel',n:5,m:10,v:95,e:.5,y:P=>rnd(P.T+20,P.cy)})}],
  talk:[{t:'尝一口',s:'我能尝一口吗？……嗯，咸的，还有点焦香。',f:3,p:50,r:'你吃了？你真的吃了？等一下，你先别说话，让我高兴一会儿。'},{t:'问它听不听得见电影',s:'你在垃圾桶里能听见电影吗？',p:35,r:'能啊，台词我都会背了，就是从来没看见过画面。'},{t:'告诉它焦的也好吃',s:'我一般专挑焦的吃。',p:30,r:'你就是哄我开心……再哄两句。'},{t:'问它要不要加黄油',s:'要不要给你加点黄油？',f:1,p:0,r:'这是说我本身不够好吃吗？！'}]},
 speaker:{name:'尖叫音箱',hp:135,atk:12,def:6,xp:17,coin:12,look:'挂在车窗上的旧音箱，一辈子都在替别人尖叫，自己从没好好说过一句话。\n它或许想轻声说点什么。',
  bark:['啊啊啊啊啊——（配乐）','喂？喂？听得见吗？','本场电影禁止小声说话！'],bye:'……晚安。你听见了吗？我刚才说得很小声，你居然听见了。',hush:['你把耳朵贴过去。电流声底下，它在哼一首很轻的歌。'],
  waves:[{d:6.5,f:P=>V.rings(P,{n:6,e:.95,v:100,gw:1.15,x:(P,i)=>i%2?P.L+20:P.R-20,y:P=>P.cy})},{d:6,f:P=>V.text(P,{L:['啊','呀','救命','啊——','快跑'],n:9,e:.6,v:125})}],
  talk:[{t:'凑近了听',s:'你可以小声点说，我耳朵挺大的。',f:3,p:50,r:'真的？那我说了啊……我其实不喜欢恐怖片。'},{t:'把音量旋钮调小',s:'我帮你把这个转下来一点，疼就告诉我。',p:40,r:'哦……好安静。我都不知道我有这个旋钮。'},{t:'跟着它一起尖叫',s:'啊啊啊啊啊！',f:2,p:20,n:15,r:'对！就是这样！你这一嗓子比原版演员还好！'},{t:'捂住耳朵',s:'你吵死了！',f:1,p:0,r:'我吵？我不吵他们就把我换掉了！'}]},
 extra:{name:'橡皮怪人',hp:165,atk:13,def:5,xp:22,coin:16,look:'演了一辈子怪物的群众演员，拉链早就卡死了，脱不下来。\n他有一句台词，从来没机会说出口。',
  bark:['吼……对不起，我是说，吼！','我今天本来应该有台词的。','这衣服里面热得能煎鸡蛋。'],bye:'“船长，天亮了。”……就是这句，我准备了好久。谢谢你当我的船长。',hush:['他把剧本卷了又展开，说他老家的人都以为他是大明星。'],
  waves:[{d:6.5,f:P=>par(V.flies(P,{n:5,e:.9}),V.aim(P,{img:'paper',n:7,e:.85,v:130,vr:3})),say:['我这身橡皮有点招苍蝇，它们专叮不动的。']},{d:6.5,f:P=>V.walls(P,{img:'paper',n:6,N:6,e:1,v:125,flip:true})}],
  talk:[{t:'请他念那句台词',s:'你手里那句台词，念给我听听？我来搭戏。',p:50,r:'现在？在这儿？好，好……等我清清嗓子，我太紧张了。'},{t:'帮他拉拉链',s:'你转过去，我帮你拉。这个卡得真够死的。',f:1,p:40,r:'哎哟，轻点，夹到毛了……有风了！我后背有风了！'},{t:'说自己是他的影迷',s:'我看过你的戏！你就是那个……在后面跑过去的！',f:3,p:30,r:'第三幕！左边！你真的看见我了！'},{t:'问他怎么不换个工作',s:'你有没有想过换份工作？',p:0,r:'你这话跟我经纪人说的一模一样。我最烦的就是他！'}]},
 balloon:{name:'气球狗',hp:190,atk:19,def:5,xp:26,coin:16,look:'县集市上被人扭出来的气球狗，凶得很，一碰就吱吱叫。\n它最怕的是漏气，见不得尖的东西。',
  bark:['吱！吱吱吱！','再靠近我就爆给你看！','我只是看起来很软！'],bye:'没有爆……被人抱着，居然没有爆。那我以后不用一直龇牙了。',hush:['气球狗说，它其实记得把它扭出来的那双手，暖暖的。'],
  waves:[{d:6.5,*f(P){for(let i=0;i<9;i++){const q=P.b({img:'balloon',x:rnd(P.L+20,P.R-20),y:P.B2+20,vy:-rnd(60,85),r:13,s:38,life:2.1+rnd(.6),up(q){q.vx=Math.sin(q.t*3+i)*24;if(q.t>q.life-.06&&!q.z){q.z=1;sfx('hit');for(let j=0;j<7;j++)P.b({x:q.x,y:q.y,vx:Math.cos(j/7*TAU)*120,vy:Math.sin(j/7*TAU)*120,r:5})}}});yield .62/P.dn}}},{d:6.5,*f(P){for(let i=0;i<7;i++){const s=i%2?1:-1;P.b({img:'balloon',x:P.cx-s*170,y:rnd(P.T+20,P.B2-20),vx:s*190,r:14,s:40,vr:0,up(q,dt){q.vy+=(P.py-q.y)*dt*1.4}});yield .8/P.dn}}}],
  talk:[{t:'轻轻抱一下',s:'我没有指甲……呃，有一点，我收起来了。来，抱一下。',f:3,p:50,r:'吱——！……咦，没有爆。你怎么会抱得这么轻？'},{t:'保证身上没有尖东西',s:'你看，兜里就一张收据，一颗糖，还有半块饼干。',p:35,r:'别针呢？真没有？……饼干能给我闻闻吗？'},{t:'给它打点气',s:'你后腿有点瘪了，我帮你吹两口？',p:40,r:'这种事你怎么能当着大家说……快点吹，趁没人看见。'},{t:'夸它像腊肠',s:'你看着好像一串香肠。',f:3,p:0,r:'狗！我是狗！'}]},
 horse:{name:'旋转木马',hp:260,atk:19,def:8,xp:30,coin:18,look:'绕着同一个圈跑了大半辈子的木马，连集市大门长什么样都不知道。\n别跟它说“原地踏步”。',
  bark:['让开！我这圈还没跑完！','音乐一响，我就停不下来！','你们看，前面又是那个热狗摊。'],bye:'走直线的感觉真奇怪。前面居然没有那个热狗摊了……我去看看还有什么。',hush:['木马说它一直在追前面那匹白马。它知道追不上，可后面那匹也在追它。'],
  waves:[{d:6.8,*f(P){for(let i=0;i<5;i++){const n=5,g=irnd(n);for(let j=0;j<n;j++)if(j!==g&&j!==(g+1)%n)P.beam(P.L+(j+.5)*60,P.cy,14,P.w.box.h,.75,.4,{c:'#ffc94a',snd:j===0||j===1?'hit':0});yield .6;P.b({img:'shoe',x:P.R+20,y:P.py,vx:-190,vr:9,r:11,s:32});yield .65/P.dn}}},{d:6.5,f:P=>V.sides(P,{img:'shoe',n:14,e:.4,v:175,vr:9,s:32,r:11})}],
  talk:[{t:'指给它看大门在哪',s:'大门就在热狗摊后面，拐过去就是。你每圈都路过。',p:50,r:'那是门？我一直以为那是画！'},{t:'帮它解开金杆',s:'这根杆子底下就一颗螺丝，我用牙试试。',f:1,p:40,r:'你别把牙崩了……松了？我的天，它松了。'},{t:'陪它跑一圈',s:'我陪你跑，就一圈，跑完我们换个方向。',p:30,n:8,r:'你不坐上来？跟我一块儿跑？那你跑外圈，外圈风大，舒服！'},{t:'说它原地踏步',s:'可是你跑了半天，还是在原地啊。',f:1,p:0,r:'谁原地踏步了！我有里程的！'}]},
 ducks:{name:'三鸭成人',hp:240,atk:18,def:6,xp:28,coin:26,look:'三只橡皮鸭叠起来，穿着风衣冒充大人，想混进只许成年人玩的老虎机区。\n拆穿之前，最好想清楚怎么开口。',
  bark:['我们……我是一个普通的成年男子。','本人今天上班很累，嘎。','说到税，那可真是。'],bye:'你早就看出来了？那你还叫我们“先生”……嘎。你是个好人。',hush:['风衣里传出一阵小声争吵，好像在争谁当脑袋。'],
  waves:[{d:6.5,*f(P){for(let i=0;i<20;i++){P.b({img:'duck',x:P.R+20,y:P.cy,vx:-115,r:10,s:30,up(q){q.y=P.cy+Math.sin(q.t*2.6+i*.35)*P.w.box.h*.36}});yield .3/P.dn}}},{d:6.5,*f(P){for(let i=0;i<6;i++){const g=irnd(4);for(let j=0;j<4;j++)if(j!==g)P.b({img:'duck',x:P.L+37+j*75,y:P.T-20,vy:150,r:15,s:44});sfx('tick');yield .95/P.dn}}}],
  talk:[{t:'称呼它“先生”',s:'这位先生，晚上好，下班了？',p:45,r:'对，下班了！上班真是……有很多会议。嘎。我是说，唉。'},{t:'聊聊税的话题',s:'今年的税可真够受的。',f:3,p:40,r:'可不是嘛！那个税，它又大又……湿。'},{t:'夸风衣好看',s:'这件风衣剪裁不错。',p:30,r:'中间这位……我是说，我的肚子，很感谢你。'},{t:'问为什么有三个头',s:'那个，你怎么有三个头？',f:2,p:0,r:'被发现了！快，按计划，全体乱飞！'}]},
 shredder:{name:'狂犬碎纸机',hp:340,atk:26,def:9,xp:40,coin:22,look:'碎了太多不该碎的东西，情书、道歉信、画着小狗的贺卡，每个字它都记得。\n它想把其中一封念给人听。',
  bark:['嗡嗡嗡——下一份！','不要喂我回形针！','我记得，我全都记得。'],bye:'“亲爱的，我不生你的气了。”……就是这一封。总算有人收到了。',hush:['碎纸机的嗡嗡声低了下去，像是在默念什么。'],
  waves:[{d:7,f:P=>par(V.fall(P,{img:'paper',n:20,e:.28,v:[130,170],s:26}),(function*(){for(let i=0;i<4;i++){yield 1.4;P.beam(P.px,P.cy,34,P.w.box.h,.7,.3,{c:'#ffffffcc',snd:'swing'})}})())},{d:6.8,f:P=>V.aim(P,{img:'staple',n:9,c:3,sp:.35,e:.65,v:170,vr:6,s:24,r:7})}],
  talk:[{t:'问它记得哪一封',s:'你碎过那么多信，记得最清楚的是哪一封？',p:45,r:'有一封道歉信。写信的人后来又跑回来，趴在垃圾桶边上找了一夜。'},{t:'陪它把碎片拼起来',s:'拿来，我们拼拼看。这条应该接在那条后面。',p:45,r:'对，对，就是那句……你手真巧。'},{t:'把自己的死亡证明递过去',s:'正好，我有一份文件，麻烦你碎一下。',f:3,p:25,n:10,r:'这个不行。这个有存根。'},{t:'喂它一张菜单',s:'来，吃点菜单，今天有特价。',p:0,r:'我不是垃圾桶！'}]},
 cubicle:{name:'工位幽灵',hp:250,atk:25,def:6,xp:40,coin:20,look:'开着会就去世了，去世以后还在开会。\n它在等有人说一句“今天就到这里”。',
  bark:['这个我们会后再对一下。','不好意思，我刚才静音了。','再开五分钟，就五分钟。'],bye:'散会了？……散会了。天哪，外面居然是黑的，我都忘了外面会黑。',hush:['它捧着空杯子，说杯子里原来有咖啡，说完又喝了一口空气。'],
  waves:[{d:7,f:P=>V.text(P,{L:['再开五分钟','对齐一下','会后同步','请先静音','这个很急','辛苦了'],n:10,e:.66,v:115})},{d:6.8,f:P=>par(V.text(P,{L:['收到','收到','收到'],n:7,e:.95,v:140}),V.flies(P,{n:4,e:1.3}))}],
  talk:[{t:'宣布散会',s:'好了各位，今天就到这里，散会。',p:50,r:'你说什么？能不能……能不能再说一遍，我想录下来。'},{t:'关掉它的麦克风',s:'你麦克风一直开着。来，我帮你关了，你可以叹气了。',p:40,r:'唉————————。舒服多了。'},{t:'问它下班想干什么',s:'要是现在下班，你想去哪？',p:35,r:'我想去……我想不起来了。我先去停车场站一会儿，行吗？'},{t:'提一个新议题',s:'我还有最后一个问题。',f:3,p:0,r:'哦不。哦不，不，不。'}]},
 ticket:{name:'取号机',hp:350,atk:26,def:10,xp:38,coin:24,look:'给每个人都发了号，自己却从来没被叫过。\n它吐出来的纸条越来越长，其实是一封写给自己的信。',
  bark:['您前面还有很多很多人。','请取号！不许插队！','过号作废，概不解释。'],bye:'叫到我了？……是，在，我在。等了这么久，我都没想好要办什么。',hush:['取号机打出一张空白的纸条，在你手里慢慢变暖。'],
  waves:[{d:7,*f(P){for(let i=0;i<6;i++){const y=clamp(P.py,P.T+22,P.B2-22);P.beam(P.cx,y,P.w.box.w,36,.7,.35,{c:'#f6eedacc',snd:'swing'});yield .5;P.aim(P.R+16,P.T+rnd(P.w.box.h),150,{img:'tag',vr:4,s:26});yield .6/P.dn}}},{d:6.8,f:P=>V.walls(P,{img:'tag',n:7,N:7,e:.9,v:145,flip:true,s:26})}],
  talk:[{t:'叫它的号',s:'下一位，取号机，请到窗口！',f:3,p:50,r:'……你刚才是叫我？不是叫我后面那位？'},{t:'问纸条上写了什么',s:'你这纸条上好像有字，我能看看吗？',p:40,r:'“亲爱的自己，等一下就轮到你了。”……写着玩的，你别笑。'},{t:'安静地排队',s:'那我排你后面。',p:30,n:8,r:'你排我后面？那、那你别走啊，我这边很快的，马上就好。'},{t:'插队',s:'我就问一句话，很快的！',f:1,p:0,r:'所有人都说只问一句话！'}]},
 cabinet:{name:'吃人档案柜',hp:390,atk:27,def:12,xp:44,coin:30,look:'肚子里装着无数人的一生，却没有一份写着它自己的名字。\n它咬人，是因为怕抽屉被拉空。',
  bark:['归档！归档！把你也归档！','拉我抽屉之前先敲门！','按字母顺序排好！'],bye:'“档案柜，性格稳重，记性很好。”……这一份，我要放在最上面那格。',hush:['最底下那格抽屉轻轻开了一条缝，里面整整齐齐。'],
  waves:[{d:7,*f(P){for(let i=0;i<6;i++){const s=i%2,h=P.w.box.h/3,g=irnd(3);for(let j=0;j<3;j++)if(j!==g)P.beam(s?P.L+100:P.R-100,P.T+(j+.5)*h,200,h-8,.75,.35,{c:'#a9b4c8',snd:j===(g?0:1)?'stamp':0,sh:3});yield 1.05/P.dn}}},{d:7,f:P=>par(V.flies(P,{n:5,e:1}),V.sides(P,{img:'paper',n:10,e:.6,v:160,vr:4}))}],
  talk:[{t:'给它写一份档案',s:'姓名，档案柜。性格……稳重。你看这样写行吗？',p:50,r:'写我？把“记性很好”也写上，这个很重要。'},{t:'先敲敲门',s:'咚咚，打扰了，请问现在方便开抽屉吗？',p:40,r:'……请进。你是第一个敲门的。'},{t:'把文件摆整齐',s:'这几份放反了，我帮你理一下。',p:30,r:'左边，再左边……哦，就是那里。'},{t:'直接拉开抽屉',s:'我就看一眼！',f:1,p:0,r:'啊！流氓！'}]},
 // ── 首领 ──
 orson:{name:'奥森·贝尔',big:true,float:true,hp:600,atk:13,def:6,xp:85,coin:80,look:'B 级片导演奥森·贝尔。死在片场，电影差最后一场戏没拍完。\n他不肯写结局。白光闪起的时候，全场都得当尸体。',
  bark:['灯光！摄影！尸体准备！','不够惨！再来一条！','这场戏的情绪是：你们都完了！'],hush:['放映机的转盘慢了下来。他说胶片还剩最后一小卷，一直没舍得用。'],bye:'“全剧终”……你看，字打出来还挺好看的。我还以为会很可怕呢。',
  waves:[{d:7,box:[320,190],f:P=>V.sides(P,{img:'reel',n:14,e:.42,v:165,vr:6,s:36,r:14})},
   {d:7.5,box:[320,190],say:['停！大家都别动，这个镜头拍尸体！'],f:P=>par(V.fall(P,{img:'kernel',n:16,e:.4,s:22,r:7}),(function*(){for(let i=0;i<3;i++){yield 1.0;yield*V.flashAll(P,{w:1.1,e:1.1})}})())},
   {d:7.2,box:[280,210],say:['打板！再来一条！'],*f(P){for(let i=0;i<5;i++){const top=rnd(.25,.75),h=P.w.box.h,gap=62,y=P.T+gap/2+top*(h-gap);P.beam(P.cx,(P.T+y-gap/2)/2,P.w.box.w,y-gap/2-P.T,.85,.3,{c:'#e8e8f0',sh:6,snd:'stamp'});P.beam(P.cx,(P.B2+y+gap/2)/2,P.w.box.w,P.B2-y-gap/2,.85,.3,{c:'#e8e8f0',snd:0});yield 1.3}}},
   {d:8,box:[320,200],when:e=>prog(e)<.6,say:['群众演员！把苍蝇放进来，要真实！'],f:P=>par(V.flies(P,{n:5,e:.8,life:7}),V.burst(P,{img:'reel',n:5,m:9,v:120,e:.6,s:28,y:P=>rnd(P.T+20,P.B2-60)}))},
   {d:8,box:[320,200],when:e=>prog(e)<.4,say:['最后一场！全都给我上！'],f:P=>par(V.rings(P,{n:6,e:1.15,v:105,x:P=>P.cx,y:P=>P.cy}),(function*(){yield 2.2;yield*V.flashAll(P,{w:1.2,e:3});yield*V.flashAll(P,{w:1.1,e:1})})())}],
  talk:[{t:'问他结局是什么',s:'所以最后到底怎么样了？怪物赢了，还是船长赢了？',p:18,r:'结局？结局还在打磨！好东西是急不来的！'},{t:'说观众还在等',s:'外面那些车一直没走，他们都想看到最后。',p:18,r:'他们等了这么多年……没有退票？'},{t:'自告奋勇演尸体',s:'演尸体的话，我可以。我说真的，这是我唯一的特长。',f:3,p:22,n:10,r:'你这条件……天哪，这四肢，这舌头，你是个天才！'},{t:'夸他的打光',s:'第三幕那个月亮，光打得真好看。',p:14,r:'那是汽车前灯加一张床单！你居然注意到了！'},{t:'问他怕什么',s:'你是不是怕，拍完了就得走了？',f:4,p:22,r:'……停机。这段不要录。'},{t:'说自己也不敢结束',s:'我也这样。电话响了我就等它响完，这样就不算我挂的。',f:4,p:18,r:'等它响完。哈。你也是个导演啊，孩子。'},{t:'建议拍续集',s:'要不拍个续集？',f:3,p:0,r:'续集是对艺术的侮辱！……投资多少？'}]},
 lucky:{name:'幸运星',big:true,hp:1200,atk:20,def:8,xp:150,coin:120,look:'抓娃娃机幸运星。它的爪子天生就松，抓什么掉什么，于是再也不肯松手。\n银色的爪子抓活蹦乱跳的，绿色的爪子专抓软绵绵不动的。',
  bark:['再玩一次！求你了，再玩一次！','这次一定抓得住，这次一定！','你们也要走吗？'],hush:['玻璃后面那双眼睛眨了眨。它说每只娃娃它都起了名字。'],bye:'松开了，真的松开了……空空的，还有点不习惯。你们慢走，路上小心。',
  waves:[{d:7.2,box:[340,190],*f(P){for(let i=0;i<7;i++){const x=clamp(P.px,P.L+26,P.R-26);P.beam(x,P.cy,48,P.w.box.h,.72,.35,{img:'claw',c:'#cfd8e6',sh:4,snd:'hit'});yield .8/P.dn}}},
   {d:7.5,box:[340,190],say:['不动的最好抓了。软绵绵的，跟娃娃一样。'],*f(P){for(let i=0;i<6;i++){const g=i%2;P.beam(g?P.px:P.L+rnd(60,280),P.cy,g?74:60,P.w.box.h,.8,.4,{k:g?'g':'w',img:'claw',c:g?'#58d84e':'#cfd8e6',sh:4,snd:'hit'});yield .5;P.b({img:'duck',x:rnd(P.L+20,P.R-20),y:P.T-20,vy:130,r:11,s:32});yield .5/P.dn}}},
   {d:7.5,box:[360,170],say:['抓好了，我要摇了！'],*f(P){for(let i=0;i<16;i++){P.w.push=[Math.sin(i*.8)*95,0];P.b({img:pick(['duck','balloon','heart']),x:rnd(P.L,P.R),y:P.T-20,vy:rnd(120,170),vx:Math.sin(i*.8)*40,r:11,s:32,vr:2});yield .4/P.dn}P.w.push=null}},
   {d:8,box:[320,200],when:e=>prog(e)<.6,say:['不许走！一个都不许走！'],*f(P){for(let i=0;i<5;i++){const N=5,g=irnd(N),w=64;for(let j=0;j<N;j++)P.beam(P.L+(j+.5)*w,P.cy,w-6,P.w.box.h,.85,.35,{k:j===g?'g':'w',c:j===g?'#58d84e':'#cfd8e6',img:'claw',snd:j===0?'hit':0,sh:5});yield 1.3}}},
   {d:8,box:[340,200],when:e=>prog(e)<.45,f:P=>par(V.burst(P,{img:'coin',n:6,m:11,v:125,e:.55,s:24}),V.flies(P,{n:4,e:1.4,life:6}))}],
  talk:[{t:'说可以不抓东西',s:'你不抓东西的时候，灯也挺好看的。',f:3,p:18,r:'可是我是抓娃娃机。不抓，我是什么？灯柱吗？'},{t:'问娃娃的名字',s:'里面那只歪耳朵的熊，叫什么？',p:18,r:'叫史蒂夫。他本来要跟一个小姑娘走的，我没抓稳。'},{t:'把一只娃娃还给它',s:'这只掉在外面了，给你放回来。',p:15,r:'你不要？大家都是来把它们拿走的。'},{t:'讲松手的事',s:'我就是瞎猜啊……有的可能你抓得再稳也没用，人家本来就打算走的。',f:4,p:22,r:'那我怎么知道是哪一种？'},{t:'投一枚硬币，什么都不抓',s:'我就投个币，陪你待一局。爪子你放着就行。',f:3,p:22,n:10,r:'……三十秒，什么都不做？你确定不亏？'},{t:'替它跟娃娃道别',s:'史蒂夫，你可以走了。它会没事的。',f:4,p:20,r:'……他会想我的，对吧？'},{t:'说它坏了',s:'你这爪子是不是坏了？',f:1,p:0,r:'没坏！是手感！手感你懂吗！'}]},
 still:{name:'斯蒂尔韦尔局长',big:true,hp:1650,atk:26,def:11,xp:220,coin:200,look:'亡故事务局局长，一只红头美洲鹫。礼貌，准时，只吃不会动的东西。\n他的绿色羽毛专挑装死的人下手。',
  bark:['请您保持安静，躺平即可。','流程是对逝者最大的尊重。','您这样配合的当事人，如今不多见了。'],hush:['局长扶了扶眼镜，说他已经很久没有听过心跳声了，说完低头去翻文件。'],bye:'……驳回。好，很好。我批了一辈子文件，头一次见到有人自己来改。',
  waves:[{d:7.2,box:[320,200],f:P=>V.stampsAt(P,{n:9,e:.68,w:.7,s:84})},
   {d:7.5,box:[320,200],say:['您躺着就好，剩下的交给羽毛。'],*f(P){for(let i=0;i<20;i++){const gk=i%2;P.b({img:'feather',k:gk?'g':'w',x:rnd(P.L+10,P.R-10),y:P.T-20,vy:rnd(105,145),r:9,s:32,up(q){q.vx=Math.sin(q.t*3+i)*50;q.rot=Math.sin(q.t*3+i)*.6}});yield .32/P.dn}}},
   {d:7.5,box:[340,190],say:['请逐条阅读，逐条签字。'],f:P=>V.text(P,{L:['已故','请签字','不予受理','归档','无人认领','材料不全'],n:12,e:.58,v:140})},
   {d:8,box:[330,200],when:e=>prog(e)<.65,say:['我闻到了。您身上那股想放弃的味道。'],*f(P){for(let i=0;i<5;i++){P.beam(P.cx,P.cy,P.w.box.w,P.w.box.h,.95,.3,{k:i%2?'g':'w',c:i%2?'#58d84e':'#fff3e0',snd:'beam'});yield .55;P.aim(P.R+16,P.T+rnd(P.w.box.h),150,{img:'staple',vr:5,s:22,r:7});yield .95}}},
   {d:8.2,box:[340,200],when:e=>prog(e)<.45,f:P=>par(V.walls(P,{img:'paper',n:8,N:7,e:1,v:150,flip:true}),V.flies(P,{n:6,e:.9,life:6}),(function*(){yield 3;yield*V.stampsAt(P,{n:4,e:1.1,s:70})})())}],
  talk:[{t:'要求当面核对',s:'按规定，当事人有权当面核对材料。格蕾丝告诉我的。',p:18,r:'确有这一条。她居然真的把手册读完了。'},{t:'把手放在胸口',s:'您听，咚咚的，就这个……您的表格里，有地方填这个吗？',f:0,p:20,r:'……咚，咚。真是不规范的节奏。'},{t:'问他自己的档案在哪',s:'那您呢？您的档案放在哪个柜子？',p:20,r:'我？没有人受理过我。这个问题我建议您撤回。'},{t:'说自己想改主意',s:'我以前是签过。现在我不想签了，可以改吗？',f:4,p:22,r:'表格上没有这一栏。请稍等，我再翻一翻……确实没有。'},{t:'让格蕾丝说几句',s:'格蕾丝，你来说。你比我懂。',p:20,r:'实习生，您要说什么，请说完整的句子。'},{t:'请他吃薄荷糖',s:'您要不要来颗薄荷糖？',f:3,p:8,n:10,r:'……谢谢。我任职以来，还是第一次有人请我吃东西。'},{t:'求他通融',s:'就不能通融一下吗？',f:1,p:0,r:'通融？您知道通融两个字，要填几份表吗？'}]},
 late:{name:'故·莫克西',big:true,float:true,keep:true,hp:2000,atk:27,def:9,xp:0,coin:0,look:'你每一次装死，它就多一张标签。它什么都不怕，因为它什么都不在乎。\n它的绿色百合只会落在躺着的人身上。',hush:['它哼着一首摇篮曲，调子你很熟，是你每次闭上眼睛时心里数的拍子。'],bark:['躺下来吧，地上不冷。','你已经很累了，对不对？'],
  waves:[{d:7.5,box:[330,200],say:['嘘。闭上眼睛，一会儿就过去了。'],*f(P){for(let i=0;i<26;i++){const a=i*.52;P.b({img:'lily',x:P.cx+Math.cos(a)*200,y:P.cy+Math.sin(a)*150,vx:-Math.cos(a)*88,vy:-Math.sin(a)*66,vr:1,r:10,s:32});yield .24}}},
   {d:7.5,box:[330,200],say:['电话又响了。你看，它自己会停的。'],*f(P){for(let i=0;i<7;i++){P.ring(i%2?P.L+30:P.R-30,P.T+20,115,{gw:1.05});sfx('ring');yield .55;P.b({img:'tag',x:P.px,y:P.T-20,vy:170,r:9,s:28});yield .45}}},
   {d:8,box:[330,200],when:e=>e.phase>=1,say:['为什么不躺下？你一直都会躺下的。'],*f(P){for(let i=0;i<24;i++){const g=i%3!==0;P.b({img:'lily',k:g?'g':'w',x:rnd(P.L,P.R),y:P.T-20,vy:rnd(95,135),r:11,s:34,up(q){q.vx=Math.sin(q.t*2+i)*34}});yield .3}}},
   {d:8,box:[340,200],when:e=>e.phase>=1,say:['你会搞砸的。每次都会。'],f:P=>par(V.text(P,{L:['算了吧','会丢脸的','别接电话','没人发现','明天再说','躺下'],n:10,e:.75,v:128}),V.flies(P,{n:4,e:1.6,life:6}))},
   {d:8.5,box:[340,200],when:e=>e.phase>=2,say:['别丢下我一个人。'],f:P=>par(V.burst(P,{img:'tag',n:8,m:12,v:128,e:.45,s:24,x:P=>P.cx+rnd(-70,70),y:P=>P.cy+rnd(-50,20)}),(function*(){for(let i=0;i<4;i++){yield 1.7;P.beam(P.cx,P.cy,P.w.box.w,P.w.box.h,.9,.3,{k:'g',c:'#58d84e',snd:'beam'})}})())}],
  talk:[{t:'承认自己害怕',s:'我怕。我一直都怕，怕得要命。',f:4,p:20,r:'那就躺下。躺下就不怕了。'},{t:'谢谢它',s:'那些时候……要不是你，我可能真的撑不过来。',f:4,p:25,r:'……你在跟我道谢？'},{t:'讲讲今晚的事',s:'我今晚演了一部电影，还弄丢了一只叫史蒂夫的熊，它自己走的。你都错过了。',f:3,p:20,r:'……好看吗？那部电影。'},{t:'邀它一起走',s:'你不用留在这儿。你跟我一起回去，就是……换我来站着。',p:25,r:'我只会躺着。'},{t:'问它痛不痛',s:'一直躺着，你背痛不痛？',f:0,p:15,r:'……有一点。这块地，其实挺硬的。'}]},
 truck:{name:'十八轮',big:true,hp:2500,atk:27,def:12,xp:0,coin:500,look:'就是今晚开过去的那辆卡车。它其实没有撞到你，可是它自己不知道，越想越不敢往前开。\n车灯照过来时要看清颜色。',bark:['嘟————————！','你们有没有看见一只负鼠！','我刹车了！我真的刹车了！'],hush:['引擎低低地响着。它说从刚才起它就停在这里，一步也没敢再往前开。'],bye:'你没事……你一直都没事。那我可以去送货了。车上这批火烈鸟，再不送就真的要迟到了。',
  waves:[{d:7.5,box:[360,190],*f(P){for(let i=0;i<8;i++){P.beam(P.cx,clamp(P.py,P.T+30,P.B2-30),P.w.box.w,56,.62,.3,{c:'#fff6c8',snd:'beam',sh:5,m:1.1});yield .78}}},
   {d:7.5,box:[340,200],say:['嘟————！让一让！让一让！'],f:P=>par(V.rings(P,{n:7,e:.95,v:130,gw:.95,x:P=>P.R-20,y:P=>P.cy}),V.walls(P,{img:'cone',n:6,N:7,e:1.2,v:150}))},
   {d:8,box:[340,200],*f(P){for(let i=0;i<7;i++){const k=Math.random()<.45;P.beam(P.cx,P.T+50,P.w.box.w,96,.72,.3,{k:k?'g':'w',c:k?'#58d84e':'#fff6c8',snd:'beam'});P.beam(P.cx,P.B2-50,P.w.box.w,96,.72,.3,{k:k?'w':'g',c:k?'#fff6c8':'#58d84e',snd:0});yield 1.05}}},
   {d:8.5,box:[360,200],when:e=>prog(e)<.5,say:['我刹不住了——！'],f:P=>par(V.sides(P,{img:'shoe',n:18,e:.42,v:220,vr:10,s:30,r:11}),V.flies(P,{n:6,e:1,life:7}),V.fall(P,{img:'cone',n:12,e:.62,v:[150,190],r:11,s:32}))}],
  talk:[{t:'告诉它没撞到',s:'你没有撞到我，我是自己躺下的。',p:22,r:'自己躺下的？！谁会自己躺在公路上！'},{t:'道歉',s:'对不起，刚才在路上吓到你了。',f:4,p:26,r:'……你在跟我道歉？我停在这儿练了大半夜，就想着怎么跟你道歉。'},{t:'站直了给它看',s:'你看，胳膊，腿，尾巴，都在。',f:3,p:26,r:'尾巴也在……尾巴也在！'},{t:'问车上装了什么',s:'你车上拉的什么货？',p:14,r:'草坪火烈鸟，一整车。它们也吓坏了。'},{t:'问它的保险',s:'你有保险吧？',f:3,p:0,r:'别提保险——！'}]}
};
const FIGHTS={
 f_cone:{bg:'bb_road',e:['cone'],tut:true},f_lug:{bg:'bb_road',e:['luggage']},f_road3:{bg:'bb_road',e:['cone','luggage']},f_road4:{bg:'bb_road',e:['luggage','cone','cone']},
 f_pop:{bg:'bb_drivein',e:['popcorn']},f_pop2:{bg:'bb_drivein',e:['popcorn','popcorn']},f_spk:{bg:'bb_drivein',e:['speaker']},f_spk2:{bg:'bb_drivein',e:['speaker','popcorn']},f_ext:{bg:'bb_drivein',e:['extra']},f_ext2:{bg:'bb_drivein',e:['extra','speaker']},
 f_bal:{bg:'bb_fair',e:['balloon']},f_horse:{bg:'bb_fair',e:['horse']},f_duck:{bg:'bb_fair',e:['ducks']},f_fair4:{bg:'bb_fair',e:['balloon','horse']},f_fair5:{bg:'bb_fair',e:['ducks','balloon','balloon']},
 f_shr:{bg:'bb_dept',e:['shredder']},f_cub:{bg:'bb_dept',e:['cubicle','cubicle']},f_tic:{bg:'bb_dept',e:['ticket']},f_cab:{bg:'bb_dept',e:['cabinet']},f_dept5:{bg:'bb_dept',e:['shredder','cubicle']},f_dept6:{bg:'bb_dept',e:['cabinet','ticket']},
 b_orson:{bg:'bb_drivein',bgm:'bgm_orson',e:['orson']},b_lucky:{bg:'bb_fair',bgm:'bgm_lucky',e:['lucky']},b_still:{bg:'bb_dept',bgm:'bgm_still',e:['still']},b_late:{bg:'bb_dawn',bgm:'bgm_late',e:['late'],dawn:true},b_truck:{bg:'bb_road',bgm:'bgm_orson',e:['truck']}};
