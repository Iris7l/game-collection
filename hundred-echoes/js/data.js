/* 数据：流派、道具、兵器、角色、敌人、房间 */
const SCH={tang:{n:'糖水',c:'#ff6f7d',d:'恢复体力时触发攻击'},qian:{n:'铜钱',c:'#ffc53d',d:'获得铜钱时触发攻击'},lei:{n:'雷',c:'#5cc8ff',d:'落雷触发更多效果'},pao:{n:'爆竹',c:'#ff8a3c',d:'范围爆炸伤害'},ci:{n:'瓷',c:'#8ef0d8',d:'获得护盾并反击'},zhi:{n:'纸人',c:'#c79bff',d:'召唤纸人作战'},yin:{n:'通用',c:'#f3ead2',d:'基础属性'}};
const EVN={hit:'命中',crit:'暴击',kill:'击败敌人',dash:'冲刺',djump:'二段跳',hurt:'受伤',heal:'恢复体力',coin:'获得铜钱',shield:'获得护盾',soak:'护盾抵挡伤害',zap:'落雷',boom:'爆炸',mini:'召唤纸人',mhit:'纸人命中',shoot:'攻击',clear:'清空房间'};
// on 触发事件  ev 每几次  do [效果,数值,数值2]  st 常驻属性  r 稀有度0-2  cd 冷却
const IT={
 hulu:{n:'冰糖葫芦',s:'tang',on:'kill',ev:3,do:[['heal',3]]},
 shao:{n:'热汤勺',s:'tang',on:'heal',do:[['note',2,16]]},
 tuan:{n:'糯米团子',s:'tang',on:'heal',do:[['shield',4]]},
 niang:{n:'甜酒酿',s:'tang',on:'heal',do:[['haste',.3,3]]},
 guan:{n:'空药罐',s:'tang',on:'hurt',do:[['heal',6]],cd:1},
 dou:{n:'红豆沙',s:'tang',on:'clear',do:[['heal',9]],st:{hp:15}},
 wei:{n:'大胃口',s:'tang',r:1,st:{hp:25,healx:.4}},
 gui:{n:'桂花蜜',s:'tang',r:1,on:'hit',ev:14,do:[['heal',2]]},
 yan:{n:'满月宴',s:'tang',r:2,on:'heal',do:[['boom',150,34]],st:{hp:20}},
 chuan:{n:'铜板串',s:'qian',on:'hit',ev:8,do:[['coin',1]]},
 zhua:{n:'招财爪',s:'qian',on:'coin',do:[['note',1,27]]},
 pen:{n:'聚宝盆',s:'qian',on:'crit',ev:2,do:[['coin',1]],st:{crit:.05}},
 lu:{n:'买路钱',s:'qian',on:'hurt',do:[['coin',4]],cd:1},
 suan:{n:'算盘',s:'qian',on:'coin',ev:3,do:[['zap',2,28]]},
 dai:{n:'钱袋子',s:'qian',r:1,st:{rich:1}},
 bao:{n:'金元宝',s:'qian',r:1,on:'coin',ev:2,do:[['heal',1]],st:{coinx:.4}},
 zhi1:{n:'一掷千金',s:'qian',r:2,on:'shoot',ev:9,do:[['spend',3,42]],cd:.4},
 zheng:{n:'风筝线',s:'lei',on:'hit',ev:7,do:[['zap',2,23]]},
 zhen:{n:'避雷针',s:'lei',on:'dash',do:[['zap',3,26]]},
 shi:{n:'打火石',s:'lei',on:'crit',do:[['zap',1,25]],st:{crit:.05}},
 gu:{n:'雷公小鼓',s:'lei',on:'zap',do:[['boom',85,20]]},
 yi:{n:'湿衣裳',s:'lei',on:'zap',do:[['stun',.7,190]],cd:1.2},
 quan:{n:'铜丝圈',s:'lei',on:'zap',ev:2,do:[['coin',1]]},
 jing:{n:'电母镜',s:'lei',r:1,st:{zapn:1,zapx:.35}},
 xing:{n:'满天星斗',s:'lei',r:2,on:'zap',ev:2,do:[['zap',6,24]],cd:.5},
 bian:{n:'小鞭炮',s:'pao',on:'kill',do:[['boom',105,24]]},
 hou:{n:'窜天猴',s:'pao',on:'shoot',ev:11,do:[['rocket',1,26]]},
 ti:{n:'二踢脚',s:'pao',on:'djump',do:[['boom',120,26]]},
 xie:{n:'红纸屑',s:'pao',on:'boom',ev:2,do:[['haste',.25,2.5]]},
 ya:{n:'哑炮',s:'pao',on:'boom',ev:2,do:[['shield',4]]},
 juan:{n:'回礼鞭',s:'pao',on:'hurt',do:[['boom',190,45]],cd:1},
 tong:{n:'火药桶',s:'pao',r:1,st:{boomx:.4,boomr:.25}},
 nian:{n:'大年三十',s:'pao',r:2,on:'boom',do:[['scatter',4,20]],cd:.4},
 wan:{n:'青瓷碗',s:'ci',on:'tick',do:[['shield',5]],cd:6},
 pian:{n:'碎瓷片',s:'ci',on:'shield',do:[['ring',7,13]],cd:.5},
 ding:{n:'锔碗钉',s:'ci',on:'soak',do:[['heal',4]]},
 bu:{n:'护心镜',s:'ci',on:'dash',do:[['shield',4]]},
 mian:{n:'镜面釉',s:'ci',on:'soak',do:[['zap',4,34]]},
 ling:{n:'檐下风铃',s:'ci',on:'shield',do:[['note',2,15]]},
 you:{n:'厚釉',s:'ci',r:1,st:{shmax:20,arm:.1}},
 shan:{n:'金缮',s:'ci',r:2,on:'shield',do:[['haste',.2,3]],st:{shmax:15,shdmg:1}},
 ren:{n:'剪纸人',s:'zhi',on:'kill',ev:3,do:[['mini',1]]},
 ying:{n:'皮影',s:'zhi',on:'dash',ev:2,do:[['mini',1]]},
 ma:{n:'纸马',s:'zhi',on:'mhit',ev:6,do:[['heal',2]]},
 deng:{n:'灯笼鬼',s:'zhi',on:'mhit',ev:5,do:[['coin',1]]},
 hu:{n:'糊窗纸',s:'zhi',on:'mini',do:[['boom',110,32]]},
 men:{n:'回门饼',s:'zhi',on:'heal',ev:3,do:[['mini',1]]},
 xian:{n:'提线',s:'zhi',r:1,st:{minx:.5,mint:3}},
 ye:{n:'百鬼夜行',s:'zhi',r:2,on:'mini',ev:2,do:[['mini',2]],cd:2,st:{minx:.2}},
 bei:{n:'回音贝',s:'yin',on:'hit',ev:6,do:[['note',1,16]]},
 chui:{n:'定音锤',s:'yin',st:{crit:.1,critx:.25}},
 mo:{n:'磨刀石',s:'yin',st:{dmg:.14}},
 shou:{n:'快手',s:'yin',st:{rate:.13}},
 xie1:{n:'千层底',s:'yin',st:{sp:.1,dcd:-.18}},
 feng:{n:'穿堂风',s:'yin',r:1,st:{pierce:1,dmg:.08}},
 bi:{n:'回音壁',s:'yin',r:1,st:{bounce:2,dmg:.06}},
 pu:{n:'老曲谱',s:'yin',r:1,st:{chain:.08}},
 liang:{n:'余音绕梁',s:'yin',r:2,st:{twice:1,chain:.05}}
};
const OUT={heal:'heal',coin:'coin',shield:'shield',zap:'zap',boom:'boom',scatter:'boom',mini:'mini',note:'hit',ring:'hit',rocket:'boom',spend:'hit'};
const outs=k=>[...new Set((IT[k].do||[]).map(d=>OUT[d[0]]).filter(Boolean))];
const STN={hp:v=>'体力上限 +'+v,healx:v=>'体力恢复量 +'+pc(v),crit:v=>'暴击率 +'+pc(v),critx:v=>'暴击伤害 +'+pc(v),dmg:v=>'伤害 +'+pc(v),rate:v=>'攻击速度 +'+pc(v),sp:v=>'移动速度 +'+pc(v),dcd:v=>'冲刺冷却 '+pc(v),coinx:v=>'铜钱收入 +'+pc(v),zapn:v=>'落雷目标 +'+v,zapx:v=>'落雷伤害 +'+pc(v),boomx:v=>'爆炸伤害 +'+pc(v),boomr:v=>'爆炸范围 +'+pc(v),shmax:v=>'护盾上限 +'+v,arm:v=>'受到的伤害 -'+pc(v),minx:v=>'纸人伤害 +'+pc(v),mint:v=>'纸人持续时间 +'+v+' 秒',pierce:v=>'穿透 +'+v,bounce:v=>'子弹反弹 +'+v,chain:v=>'每层连锁伤害 +'+pc(v),rich:v=>'每持有 10 铜钱，伤害 +2%，最多 +'+Math.round(30+10*v)+'%',shdmg:()=>'有护盾时伤害 +25%',twice:()=>'一次连锁中，每件道具可触发两次'};
const pc=v=>Math.round(v*100)+'%';
const DON={heal:v=>'恢复 '+v+' 点体力',coin:v=>'获得 '+v+' 铜钱',shield:v=>'获得 '+v+' 点护盾',zap:(v,w)=>'对 '+v+' 个敌人落雷，'+(v>1?'每个 ':'')+w+' 伤害',boom:(v,w)=>'产生爆炸，'+w+' 伤害',note:(v,w)=>'发射 '+v+' 枚追踪音符，'+(v>1?'每枚 ':'')+w+' 伤害',haste:(v,w)=>'攻击速度 +'+pc(v)+'，持续 '+w+' 秒',rocket:(v,w)=>'发射一枚爆炸火箭，'+w+' 伤害',scatter:(v,w)=>'周围追加 '+v+' 次小爆炸，每次 '+w+' 伤害',mini:v=>'召唤 '+v+' 个纸人',ring:(v,w)=>'向四周发射 '+v+' 枚瓷片，每枚 '+w+' 伤害',stun:v=>'眩晕附近敌人 '+v+' 秒',spend:(v,w)=>'消耗 '+v+' 铜钱，发射 5 枚追踪音符，每枚 '+w+' 伤害'};
const LV=l=>1+.5*(l-1);
function valOf(d,l){const k=d[0],m=LV(l),a=d.slice(1);if(['note','zap','boom','rocket','scatter','ring','spend'].includes(k))a[1]=Math.round(a[1]*m);else if(k=='mini')a[0]=a[0]+(l>2?1:0);else if(k=='haste')a[0]=+(a[0]*m).toFixed(2);else if(k=='stun')a[0]=+(a[0]*m).toFixed(1);else a[0]=Math.round(a[0]*m);return a}
function desc(k,l=1){const d=IT[k];let s=[];if(d.on){const w=d.on=='tick'?'每 '+d.cd+' 秒':(d.ev>1?(d.on=='kill'?'每击败 '+d.ev+' 个敌人':d.on=='mhit'?'纸人每命中 '+d.ev+' 次':'每'+EVN[d.on]+' '+d.ev+' 次'):EVN[d.on]+'时');s.push(w+'，'+d.do.map(x=>DON[x[0]](...valOf(x,l))).join('，'))}if(d.st)for(const q in d.st)s.push(STN[q](['twice','shdmg','pierce','bounce','zapn','rich'].includes(q)?(q=='rich'?l:d.st[q]+(l>2&&q!='twice'&&q!='shdmg'?1:0)):+(d.st[q]*LV(l)).toFixed(3)));return s.join('；')+'。'}
/* 兵器：k 类型，调音 m */
const WP={
 gong0:{n:'弹弓铃',k:'shot',dmg:15,cd:.25,sp:1000,n1:1,spr:.02,r:7,life:.9,d:'单发射击，射程远',m:{san:['三连珠','每次发射 3 发，单发伤害 -35%'],yun:['穿云','穿透 +2，伤害 +15%'],da:['大铃铛','子弹变大，伤害 +60%，攻击速度 -15%'],hui:['回头铃','子弹到达最远处后返回，可再次命中']}},
 drum:{n:'大腰鼓',arm:.15,k:'shot',dmg:12,cd:.56,sp:820,n1:7,spr:.36,r:8,life:.38,kb:240,d:'近距离散射，受到的伤害 -15%',m:{lei:['擂鼓','攻击速度 +35%'],yuan:['远声','射程 +60%'],zhen:['震地','每攻击 4 次产生一次爆炸'],tie:['贴脸','近距离伤害 +60%']}},
 flute:{n:'竹笛',k:'shot',dmg:6,cd:.09,sp:900,n1:1,spr:.09,r:5,life:.7,d:'高速连射，单发伤害低',m:{gen:['缠声','子弹自动追踪敌人'],shuang:['双管','每次发射 2 发，单发伤害 -30%'],ji:['急板','持续攻击时攻速提升，最多 +60%'],chang:['长音','穿透 +1，伤害 +15%']}},
 luo:{n:'铜锣',arm:.3,k:'arc',dmg:48,cd:.4,r:135,kb:300,d:'近战横扫，可清除子弹，受到的伤害 -30%',m:{da:['大锣面','攻击范围 +30%'],fan:['回敬','清除的子弹会反弹给敌人'],lang:['气浪','每次攻击释放一道穿透气浪'],lian:['连打','攻击速度 +35%']}},
 fork:{n:'音叉',k:'beam',dmg:44,cd:.72,r:13,len:950,d:'直线光束，穿透所有敌人',m:{shuang:['双叉','同时射出两道光束，单道伤害 -30%'],gong:['共振','每穿透一个敌人，伤害 +30%'],lei:['引雷','命中敌人时触发落雷'],kuai:['快叉','攻击速度 +35%']}}
};
const HERO=[
 {k:'xiang',n:'阿响',t:'敲钟人的徒弟',w:'gong0',it:'bei',hp:100,sp:1,d:'属性均衡，适合新手。',q:null},
 {k:'tang',n:'糖婆婆',t:'糖水铺掌柜',w:'drum',it:'hulu',hp:125,sp:.95,d:'体力高，击败敌人可恢复体力。',q:null},
 {k:'qian',n:'钱串子',t:'街头艺人',w:'flute',it:'chuan',hp:95,sp:1.06,coin:25,d:'移动快，初始携带铜钱。',q:'q1'},
 {k:'lei',n:'小雷',t:'追雷人',w:'fork',it:'zheng',hp:90,sp:1.03,d:'体力低，擅长穿透和落雷。',q:'q2'},
 {k:'wu',n:'武生',t:'戏班武生',w:'luo',it:'wan',hp:110,sp:1.04,d:'近战角色，自带护盾道具。',q:'q3'}];
const DIFF=[{n:'普通',hp:1,dmg:1,d:'标准难度'},{n:'困难',hp:1.35,dmg:1.25,d:'敌人体力 +35%，伤害 +25%',q:'q5'},{n:'噩梦',hp:1.8,dmg:1.55,d:'敌人体力 +80%，伤害 +55%',q:'q6'}];
const QUEST=[['q1','击败哑钟','钱串子'],['q2','单次连锁触发 6 件道具','小雷'],['q3','同时持有 100 铜钱','武生'],['q4','单次连锁触发 9 件道具','刷新次数 +1'],['q5','击败静先生','困难难度'],['q6','在困难难度击败静先生','噩梦难度'],['q7','一局内集齐同一流派 5 件道具','初始铜钱 +20'],['q8','无伤击败任意头目','体力上限 +10']];
const EN={
 mote:{n:'尘团',hp:34,r:19,sp:95,dmg:9,c:1,d:'跳跃接近玩家'},
 moth:{n:'哑蛾',hp:24,r:17,sp:125,dmg:8,c:1,fl:1,d:'飞行，直接撞击'},
 spit:{n:'闷罐',hp:46,r:21,sp:45,dmg:10,c:2,d:'瞄准后发射三枚子弹'},
 ram:{n:'堵门牛',hp:80,r:26,sp:60,dmg:15,c:3,d:'蓄力后直线冲撞'},
 lob:{n:'丢沙包的',hp:52,r:21,sp:50,dmg:11,c:2,d:'抛射沙包，可越过平台'},
 lamp:{n:'灭灯鬼',hp:60,r:22,sp:55,dmg:10,c:3,fl:1,d:'定时向四周发射子弹'},
 shd:{n:'捂耳兵',hp:72,r:23,sp:70,dmg:12,c:3,d:'正面格挡，需从背后攻击'},
 blink:{n:'影子',hp:54,r:20,sp:0,dmg:13,c:3,fl:1,d:'瞬移到玩家身边突袭'},
 fat:{n:'大尘团',hp:105,r:32,sp:70,dmg:13,c:3,d:'被击败后分裂成三个尘团'},
 cond:{n:'噤声使',hp:64,r:21,sp:60,dmg:8,c:3,fl:1,d:'为其他敌人添加护盾'}
};
const BOSS=[{k:'bell',n:'哑钟',hp:1300,r:78},{k:'phon',n:'收声匣',hp:4600,r:74},{k:'jing',n:'静先生',hp:10500,r:52}];
const FLR=[{n:'旧钟房',pool:['mote','moth','spit','ram','lob']},{n:'空戏台',pool:['mote','moth','spit','ram','lob','lamp','shd','fat']},{n:'云顶',pool:['moth','spit','ram','lamp','shd','blink','fat','cond','lob']}];
/* 房间：格子 60，p 单向台 s 实心 k 尖刺，地面在 13 行 */
const RM=[
 {w:30,p:[[4,10.7,5],[21,10.7,5],[11,8.6,8],[3,6.4,4],[23,6.4,4]]},
 {w:28,s:[[12,10.6,4,2.4]],p:[[4,9,5],[19,9,5],[10,6.6,8]]},
 {w:32,s:[[0,9.4,5,3.6],[27,9.4,5,3.6]],p:[[8,10.7,4],[20,10.7,4],[12,8.4,8],[14,6,4]]},
 {w:30,k:[[13,4]],p:[[3,10.7,4],[8,8.7,4],[13,6.7,4],[18,8.7,4],[23,10.7,4],[13,10.6,4]]},
 {w:34,s:[[9,11.2,3,1.8],[22,11.2,3,1.8]],p:[[13,9,8],[4,8.7,4],[26,8.7,4],[15,6.6,4]]},
 {w:26,p:[[2,10.7,5],[19,10.7,5],[9,9.2,8],[4,7,5],[17,7,5],[10.5,5,5]]},
 {w:32,k:[[13,6]],p:[[12,10.4,8],[5,8.7,5],[22,8.7,5],[13,6.5,6]]},
 {w:30,s:[[14,9.4,2,3.6]],p:[[9,10.2,3.5],[17.5,10.2,3.5],[3,7.6,5],[22,7.6,5],[12,6.4,6]]},
 {w:36,p:[[3,10.7,3],[8,9,3],[13,10.7,3],[16.5,8.2,3],[20,10.7,3],[25,9,3],[30,10.7,3],[10,6.6,3],[23,6.6,3]]},
 {w:30,p:[[11,8,8],[4,10.6,4],[22,10.6,4],[6,8,3],[21,8,3],[12,5.6,6]]},
 {w:32,s:[[7,11.4,4,1.6],[21,11.4,4,1.6]],k:[[14,4]],p:[[13,9.4,6],[2,9.2,4],[26,9.2,4],[7,7,4],[21,7,4]]},
 {w:28,s:[[0,10.4,4,2.6]],p:[[6,8.4,4],[12,10.6,5],[13,6.6,5],[20,8.6,5],[21,5.8,4]]}];
const RB={w:26,p:[[3,10,5],[18,10,5],[10,7.8,6]]},RS={w:20,p:[]};
if(typeof module!='undefined')module.exports={};
