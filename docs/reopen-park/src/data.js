// 全部可调数据：设备、店铺、设施、造景、研究、目标、寻访、来信、人物与想法
export const PAL=[ // 设备配色
 {n:'红白',a:'#e23d36',b:'#fff4e0',c:'#ffc531',d:'#2f7fc1'},{n:'湖蓝',a:'#2a8fd0',b:'#f5fbff',c:'#ffd34d',d:'#ef6a4c'},{n:'薄荷',a:'#36b59a',b:'#fff9ea',c:'#ff9d5c',d:'#e8547a'},
 {n:'葡萄',a:'#7d5bc4',b:'#fdf3ff',c:'#ffcf4a',d:'#3fc1c9'},{n:'橘子',a:'#ff8a2b',b:'#fffaf0',c:'#26a69a',d:'#d84343'},{n:'樱花',a:'#f27a9b',b:'#fffafc',c:'#ffd166',d:'#5aa9e6'},
 {n:'墨绿',a:'#2f6b4f',b:'#f6ecd2',c:'#d9a441',d:'#b8402f'},{n:'夜空',a:'#2b3a67',b:'#e9eefc',c:'#ffcb45',d:'#ef5da8'}];
// 设备：w,d 占地（格，每格 4 米）；exc 好玩 int 刺激 nau 眩晕；cap 每轮人数；dur 每轮秒数
export const RIDES={
 carousel:{n:'旋转木马',w:4,d:4,cost:6500,cap:24,dur:24,exc:2.6,int:1.0,nau:.8,up:190,pal:0,lights:1,desc:'老人和孩子都喜欢，几乎不挑客人。'},
 teacup:{n:'咖啡杯',w:4,d:4,cost:7800,cap:24,dur:22,exc:3.0,int:2.4,nau:3.4,up:220,pal:5,desc:'自己转方向盘，转得越快越晕。'},
 slide:{n:'螺旋滑梯',w:3,d:3,cost:5200,cap:8,dur:18,exc:2.7,int:1.7,nau:1.0,up:110,pal:4,desc:'占地小，便宜，小朋友可以连着滑很多次。'},
 bumper:{n:'碰碰车',w:5,d:4,cost:11500,cap:16,dur:26,exc:3.9,int:2.6,nau:1.4,up:300,pal:1,rain:1,desc:'有顶棚，下雨天也能照常营业。'},
 swing:{n:'空中飞椅',w:4,d:4,cost:13500,cap:32,dur:24,exc:4.3,int:3.3,nau:2.9,up:340,pal:2,desc:'转起来像撑开的一把伞，晚上开灯特别好看。'},
 ferris:{n:'摩天轮',w:6,d:3,cost:24000,cap:32,dur:46,exc:4.6,int:1.2,nau:.5,up:510,pal:0,lights:1,view:1,desc:'情侣和一家人的首选。周围风景越好，评分越高。'},
 boat:{n:'龙船',w:5,d:3,cost:19000,cap:30,dur:26,exc:5.0,int:4.4,nau:4.6,up:420,pal:6,desc:'越荡越高，坐在船头船尾的人叫得最响。'},
 octopus:{n:'大章鱼',w:4,d:4,cost:22000,cap:24,dur:26,exc:5.3,int:4.9,nau:4.9,up:460,pal:3,desc:'八条手臂忽高忽低，坐完需要找个长椅缓一缓。'},
 balloon:{n:'热气球塔',w:4,d:4,cost:20500,cap:24,dur:34,exc:4.2,int:1.6,nau:.9,up:380,pal:5,lights:1,view:1,desc:'慢慢升到高处再转几圈，适合怕高又想看风景的人。'},
 ghost:{n:'鬼屋',w:5,d:5,cost:28000,cap:16,dur:28,exc:5.6,int:3.7,nau:1.0,up:480,pal:3,rain:1,desc:'老宅子里有动静。天黑以后更受欢迎。'},
 drop:{n:'跳楼机',w:3,d:3,cost:33000,cap:16,dur:22,exc:6.5,int:6.6,nau:3.2,up:610,pal:7,desc:'四十米高，站在园外也能看见。'},
 pendulum:{n:'大摆锤',w:5,d:4,cost:41000,cap:30,dur:28,exc:7.1,int:7.4,nau:5.6,up:740,pal:4,desc:'全园最刺激的非轨道设备，附近一定要有医务室。'},
 plane:{n:'小飞机',w:4,d:4,cost:0,cap:16,dur:26,exc:4.4,int:2.1,nau:1.2,up:180,pal:0,old:1,lights:1,desc:'八十年代公园里的转转飞机，拉操纵杆能升高。'},
 oldcar:{n:'一九五八年的木马',w:4,d:4,cost:0,cap:24,dur:26,exc:4.6,int:1.0,nau:.6,up:190,pal:6,old:1,lights:1,desc:'全手工雕刻的木马，每一匹的表情都不同。'},
 rocket:{n:'登月火箭',w:4,d:4,cost:0,cap:24,dur:28,exc:5.2,int:3.0,nau:1.8,up:240,pal:7,old:1,lights:1,desc:'铁皮火箭绕着月亮飞，排队的多半是小时候坐过它的人。'},
 oldwheel:{n:'风车摩天轮',w:6,d:3,cost:0,cap:32,dur:44,exc:5.8,int:1.4,nau:.6,up:420,pal:2,old:1,lights:1,view:1,desc:'轮辐做成风车的样子，曾是一座海边小城的标志。'},
};
export const COASTERS={mine:{up:580},wood:{up:990},steel:{up:1310},flume:{up:670}};
// 店铺：need 满足的需要，cost 成本，price 建议价，svc 服务秒数
export const SHOPS={
 soda:{n:'橘子汽水',w:1,d:1,cost:2200,need:{thirst:.75},unit:4,price:8,svc:2.4,up:40,item:'cup',model:'shop_soda',h:5,rot:0,desc:'玻璃瓶装的橘子味汽水，天热时卖得最快。'},
 popcorn:{n:'爆米花',w:1,d:1,cost:2600,need:{hunger:.4},unit:5,price:12,svc:2.6,up:40,item:'box',thirst:.15,model:'shop_popcorn',h:4.6,rot:1,desc:'边走边吃，吃完会口渴。'},
 icecream:{n:'冰淇淋',w:1,d:1,cost:3000,need:{hunger:.25,thirst:.3},unit:6,price:14,svc:2.8,up:45,item:'cone',joy:.05,model:'shop_icecream',h:4.6,rot:0,desc:'心情会变好。冷天和雨天生意会差一些。'},
 baozi:{n:'包子铺',w:1,d:1,cost:3600,need:{hunger:.75},unit:7,price:15,svc:2.8,up:55,item:'bun',model:'shop_baozi',h:4.6,rot:0,desc:'顶饱，出餐快，早上一开园就有人排。'},
 skewer:{n:'烤串摊',w:1,d:1,cost:4200,need:{hunger:.65},unit:10,price:20,svc:3.4,up:60,item:'stick',thirst:.25,joy:.03,model:'shop_skewer',h:4.8,rot:1,desc:'傍晚以后香味能飘很远。最好旁边有卖喝的。'},
 boba:{n:'奶茶站',w:1,d:1,cost:4800,need:{thirst:.6,hunger:.15},unit:9,price:20,svc:3.2,up:65,item:'cup',joy:.05,model:'shop_boba',h:5,rot:1,desc:'年轻人愿意为它排队，利润不错。'},
 gift:{n:'纪念品商店',w:2,d:2,cost:9000,need:{gift:1},unit:24,price:45,svc:4,up:110,item:'balloon',joy:.08,model:'shop_gift',h:7,rot:1,desc:'心情好的客人才会买。气球会跟着他们在园里走来走去。'},
 noodle:{n:'面馆',w:2,d:2,cost:12000,need:{hunger:1,thirst:.2,rest:.4},unit:16,price:32,svc:3.6,up:160,item:'',joy:.05,model:'shop_noodle',h:7.5,rot:0,desc:'坐下来吃一碗热的，体力也能恢复一些。'},
};
export const FACIL={
 toilet:{n:'洗手间',w:1,d:1,cost:2400,up:40,price:0,cap:8,svc:6,model:'shop_toilet',h:4.6,rot:1,desc:'找不到洗手间的客人会很快离开。'},
 firstaid:{n:'医务室',w:1,d:1,cost:4000,up:80,price:0,cap:6,svc:7,model:'shop_firstaid',h:4.6,rot:1,desc:'帮头晕的客人缓过来。建在刺激设备的出口附近最有用。'},
 lounge:{n:'员工休息室',w:2,d:1,cost:3200,up:30,staff:1,desc:'员工在这里恢复体力。客人看见它会觉得有些扫兴，放在树后面更好。'},
 workshop:{n:'修复车间',w:3,d:2,cost:9000,up:120,staff:1,one:1,desc:'寻访带回来的老设备在这里修复。'},
 firework:{n:'烟花台',w:2,d:2,cost:18000,up:0,one:1,desc:'每天晚上九点放一场烟花，全园都会停下来看。每场花费 600 元。'},
 stage:{n:'露天舞台',w:3,d:2,cost:14000,up:180,desc:'演员会来这里演出，看演出的客人心情会变好。'},
};
export const SCEN={ // 造景：b 美观度 r 影响半径（格）；onPath 贴着路边摆
 bench:{n:'长椅',cost:80,b:.5,r:1,onPath:1,desc:'走累的客人会坐下休息。'},bin:{n:'垃圾桶',cost:60,b:0,r:0,onPath:1,desc:'吃东西的地方附近一定要有。'},lamp:{n:'路灯',cost:120,b:.6,r:2,onPath:1,desc:'天黑后，照得到的地方客人才安心。'},
 tree1:{n:'榕树',cost:150,b:1.4,r:2,m:'n_tree1',h:8.5},tree2:{n:'樟树',cost:140,b:1.3,r:2,m:'n_tree2',h:8},birch:{n:'白桦',cost:150,b:1.4,r:2,m:'n_birch',h:9},pine:{n:'云杉',cost:130,b:1.2,r:2,m:'n_pine2',h:9.5},twist:{n:'红枫',cost:260,b:2.2,r:2,m:'n_twist',h:8},cherry:{n:'樱花树',cost:320,b:2.6,r:2,m:'n_tree3',h:7.5,tint:'#ffb3cf'},
 bush:{n:'灌木',cost:40,b:.6,r:1,m:'n_bush',h:1.2},hedge:{n:'绿篱',cost:50,b:.7,r:1,m:'n_hedge',h:1.3,long:1},bushf:{n:'花丛',cost:90,b:1.2,r:1,m:'n_bushf',h:1.7},flower3:{n:'朱槿',cost:60,b:1,r:1,m:'n_flower3',h:1.1,clump:1},flower5:{n:'百合',cost:60,b:1,r:1,m:'n_flower5',h:1.0,clump:1},flower4:{n:'风信子',cost:60,b:1,r:1,m:'n_flower4',h:1.0,clump:1},
 fountain:{n:'喷泉',cost:3200,b:6,r:4,m:'n_fountain',h:3.4,big:2,lights:1},statue:{n:'小红马雕像',cost:4500,b:7,r:4,big:2},arch:{n:'灯笼架',cost:600,b:2,r:2,lights:1},flagp:{n:'彩旗杆',cost:200,b:1,r:2},topiary:{n:'修剪树球',cost:180,b:1.2,r:1},clock:{n:'钟楼',cost:6800,b:9,r:5,big:2,lights:1},pinw:{n:'大风车',cost:380,b:1.6,r:2},lolly:{n:'糖果柱',cost:240,b:1.2,r:1},mush:{n:'蘑菇灯',cost:220,b:1.2,r:1,lights:1},
 bike:{n:'旧自行车',cost:0,b:4,r:3,old:1},radio:{n:'大喇叭',cost:0,b:4,r:3,old:1},tbus:{n:'老公交车',cost:0,b:8,r:4,old:1,big:2},moon:{n:'霓虹月亮',cost:0,b:8,r:4,old:1,big:2,lights:1},
};
export const STAFF={
 clean:{n:'保洁员',wage:120,hire:300,desc:'清扫垃圾和污渍，倒空垃圾桶。'},fix:{n:'维修员',wage:200,hire:600,desc:'检修设备，故障时赶去修理，也能外出寻访。'},act:{n:'演员',wage:170,hire:400,desc:'在园里巡游，附近的客人会停下来看。有舞台时会登台演出。'},
};
export const TRAITS=[['手脚麻利',{spd:1.25}],['不怕累',{tire:.6}],['经验老到',{skill:1.35}],['嗓门大',{joy:1.3}],['爱聊天',{spd:.9,joy:1.25}],['老厂出身',{skill:1.2,exp:1.3}],['慢工细活',{spd:.85,skill:1.4}],['记路很准',{exp:1.4}]];
export const SUR='王李张刘陈杨赵黄周吴徐孙胡朱高林何郭马罗梁宋郑谢韩唐冯于董萧程曹袁邓许傅沈曾彭吕'.split('');
export const GIV='建国 桂英 志强 秀兰 晓峰 雨晴 子涵 浩然 梓萱 思远 佳怡 俊杰 欣然 海涛 美玲 一鸣 可欣 小军 文静 天宇 若琳 嘉豪 丽华 明远 诗涵 宇轩 春梅 立新 安安 乐乐 念慈 德胜 玉珍 卫东 小满 阿宁'.split(' ');
// 客人类型：wt 权重 n 人数 I 可承受强度区间 cash 每人钱包
export const GUESTS=[
 {k:'family',n:'一家人',wt:34,mem:'AAK AK AAKK',I:[.5,4.6],cash:[90,170],nau:1.1},{k:'teen',n:'学生',wt:22,mem:'YYY YY YYYY',I:[3.2,9.6],cash:[80,140],nau:.8},{k:'couple',n:'情侣',wt:18,mem:'YY AA',I:[1.2,7.4],cash:[130,220],nau:1},
 {k:'old',n:'老人',wt:9,mem:'EE E EEK',I:[.3,2.9],cash:[80,150],nau:1.25,old:1},{k:'fan',n:'过山车爱好者',wt:7,mem:'Y YY',I:[5,11],cash:[170,280],nau:.55},{k:'solo',n:'独自来的客人',wt:10,mem:'A Y',I:[1.5,8],cash:[110,190],nau:1}];
export const TH={ // 想法文案，{r}=名称
 dear:['{r}要价太高了，还是算了','{r}这个价钱，我得想一想'],scary:['{r}看着就腿软，我不敢上去','{r}太吓人了'],mild:['{r}对我来说太平淡了'],great:['{r}太好玩了，还想再坐一次','从{r}上下来，心还在怦怦跳','{r}比我想的还要好'],ok:['{r}挺有意思的','{r}还不错'],bad:['{r}也就那样吧'],
 cheap:['{r}这么便宜，值得多坐几次'],queue:['{r}的队伍半天没动，不排了'],qlong:['{r}排队的人太多了，待会儿再来'],hungry:['肚子饿了，附近怎么没有吃的'],thirst:['想喝点东西，走了半天没看到卖水的'],toilet:['洗手间到底在哪儿'],tired:['腿都走酸了，想找张椅子坐坐'],sick:['有点想吐','头晕得厉害，先缓一缓'],
 dirty:['地上怎么这么脏','垃圾都没有人收拾'],pretty:['这一片布置得真漂亮','这里拍照很好看'],dark:['这段路太黑了'],food:['{r}味道不错'],lost:['转了一圈，没找到想玩的'],broke:['{r}坏了，真扫兴'],show:['刚才的演出真热闹','那位演员还跟我们打了招呼'],fw:['烟花真好看'],nostal:['小时候就坐过{r}，没想到还能再见到它'],leave:['今天玩得很开心，下次还来'],leaveb:['今天有点失望'],staff:['后面那间员工休息室有点煞风景'],rain:['雨下大了，先找个有顶的地方'],gate:['门票有点贵，不进去了'],heal:['在医务室坐了一会儿，好多了']};
export const WEATHER={sun:{n:'晴',g:1.05,p:46},cloud:{n:'多云',g:1,p:26},hot:{n:'炎热',g:.95,p:12,thirst:1.45},rain:{n:'有雨',g:.6,p:16}};
// 研究：cost 口碑，req 前置
export const TECH=[
 {id:'t_tea',b:'设备',n:'咖啡杯',cost:20,give:['teacup']},{id:'t_bump',b:'设备',n:'碰碰车',cost:35,give:['bumper'],req:'t_tea'},{id:'t_swing',b:'设备',n:'空中飞椅',cost:50,give:['swing'],req:'t_tea'},{id:'t_ferris',b:'设备',n:'摩天轮',cost:90,give:['ferris'],req:'t_swing'},{id:'t_boat',b:'设备',n:'龙船',cost:85,give:['boat'],req:'t_bump'},{id:'t_oct',b:'设备',n:'大章鱼',cost:130,give:['octopus'],req:'t_boat'},{id:'t_ball',b:'设备',n:'热气球塔',cost:120,give:['balloon'],req:'t_ferris'},{id:'t_ghost',b:'设备',n:'鬼屋',cost:180,give:['ghost'],req:'t_oct'},{id:'t_drop',b:'设备',n:'跳楼机',cost:260,give:['drop'],req:'t_ghost'},{id:'t_pend',b:'设备',n:'大摆锤',cost:380,give:['pendulum'],req:'t_drop'},
 {id:'c_mine',b:'轨道',n:'矿山小火车',cost:60,give:['c:mine']},{id:'c_flume',b:'轨道',n:'激流勇进',cost:140,give:['c:flume'],req:'c_mine'},{id:'c_wood',b:'轨道',n:'木质过山车',cost:220,give:['c:wood'],req:'c_mine'},{id:'c_steel',b:'轨道',n:'钢铁过山车',cost:380,give:['c:steel'],req:'c_wood'},{id:'c_train',b:'轨道',n:'双列发车',cost:300,note:'每条轨道可以同时跑两列车',req:'c_wood'},
 {id:'f_bao',b:'店铺',n:'包子铺',cost:15,give:['baozi']},{id:'f_ice',b:'店铺',n:'冰淇淋',cost:25,give:['icecream']},{id:'f_skew',b:'店铺',n:'烤串摊',cost:50,give:['skewer'],req:'f_bao'},{id:'f_boba',b:'店铺',n:'奶茶站',cost:70,give:['boba'],req:'f_ice'},{id:'f_gift',b:'店铺',n:'纪念品商店',cost:110,give:['gift'],req:'f_boba'},{id:'f_nood',b:'店铺',n:'面馆',cost:140,give:['noodle'],req:'f_skew'},
 {id:'d_tree',b:'园艺',n:'名贵树种',cost:20,give:['birch','twist','cherry']},{id:'d_orn',b:'园艺',n:'园林小品',cost:45,give:['topiary','arch','pinw','flagp'],req:'d_tree'},{id:'d_candy',b:'园艺',n:'糖果和蘑菇',cost:60,give:['lolly','mush'],req:'d_orn'},{id:'d_land',b:'园艺',n:'地标建筑',cost:130,give:['fountain','statue','clock'],req:'d_orn'},
 {id:'o_aid',b:'运营',n:'医务室',cost:40,give:['firstaid']},{id:'o_ad',b:'运营',n:'宣传推广',cost:60,note:'可以在经营面板里投放宣传'},{id:'o_stage',b:'运营',n:'露天舞台',cost:110,give:['stage'],req:'o_ad'},{id:'o_train',b:'运营',n:'员工培训',cost:120,note:'所有员工的工作效率提高四分之一',req:'o_aid'},{id:'o_fw',b:'运营',n:'烟花台',cost:240,give:['firework'],req:'o_stage'},
];
export const FREE=['carousel','slide','soda','popcorn','toilet','lounge','workshop','bench','bin','lamp','tree1','tree2','pine','bush','hedge','bushf','flower3','flower4','flower5'];
// 星级目标。test 收到 stat 返回 [当前,目标]
// 开局第一封信
export const OPENING=['街道办的来信','园长：\n\n　　湖滨乐园停业十一年，这几天路过大门，看见里面又亮起了灯，很多老街坊都来问是不是真的要重新开门。当年关园的时候，最后一班岗是您母亲站的，她把钥匙交到我手里，说总有一天会用得上。\n\n　　现在钥匙给您。先不用急着做大，把旋转木马转起来，让大家进来坐一坐，就很好了。\n\n　　　　　　　　　　　　　　湖滨街道办　老周'];
export const STARS=[
 {t:'把门打开',goals:[['建一台游乐设备并接上道路',s=>[s.rides,1]],['建一家卖吃喝的店',s=>[s.shops,1]],['建一间洗手间',s=>[s.toilets,1]],['雇一位保洁员',s=>[s.clean,1]],['一天内接待客人',s=>[s.dayGuests,60]]],reward:6000,
  letter:['售票员的留言','园长：\n\n　　今天的票根都收在抽屉里了。最后离开的是一位带着孙子的奶奶，她走到门口又折回来，问我明天还开不开门。我说开的，以后每天都开，她这才放心地走了。\n\n　　有几位客人问起能坐下歇脚的地方，我都记在本子上了，您有空的时候翻一翻。\n\n　　　　　　　　　　　　　　售票员　小许']},
 {t:'留住客人',goals:[['运营设备达到',s=>[s.rides,4]],['客人平均心情（%）',s=>[s.mood,62]],['一天内接待客人',s=>[s.dayGuests,220]],['完成一次外出寻访',s=>[s.trips,1]]],reward:12000,
  letter:['孙师傅的来信','园长：\n\n　　我姓孙，在湖滨乐园修了二十三年机器。听说园子又开了，我昨天悄悄买了张票进去，听了一会儿木马底下齿轮的声音，保养得不错。\n\n　　当年拆走的设备，其实没有全部进废品站。北边好几个县城的公园都收过我们的东西，有的现在还堆在仓库里。您要是愿意派人去找，我把记得的地方都写在背面了。\n\n　　　　　　　　　　　　　　孙有福']},
 {t:'远近闻名',goals:[['建成一条过山车或激流勇进',s=>[s.coasters,1]],['修复一台老设备',s=>[s.olds,1]],['一天内接待客人',s=>[s.dayGuests,480]],['园区美观度',s=>[s.beauty,40]]],reward:25000,
  letter:['一位乘客的来信','您好：\n\n　　我今年三十四岁，在外地上班。上周末带女儿回来看外婆，外婆说公园又开了，我们就去了。\n\n　　我在木马旁边站了很久，想起小时候父亲也站在这个位置给我拍照。那张照片我一直没有找到，但是那天我站在同一个地方，给女儿也拍了一张。\n\n　　谢谢您把它修好。\n\n　　　　　　　　　　　　　　一位以前的小朋友']},
 {t:'全城的周末',goals:[['好玩评分达到 7 的设备',s=>[s.top7,2]],['修复老设备',s=>[s.olds,3]],['一天内接待客人',s=>[s.dayGuests,850]],['园区口碑评分',s=>[s.rep,750]]],reward:50000,
  letter:['市文旅局的来信','湖滨乐园：\n\n　　本季度市民满意度调查里，“周末去处”一栏有将近一半的人写了你们的名字。经研究，拟将贵园列入本市夜间游览线路，届时会有更多外地客人前来，请提前做好餐饮、卫生和安全方面的准备。\n\n　　另外，局里有几位同事托我问一下，烟花一般几点开始。\n\n　　　　　　　　　　　　　　市文化和旅游局']},
 {t:'重新开园',goals:[['修复全部四台老设备',s=>[s.olds,4]],['收齐来信',s=>[s.letters,12]],['一天内接待客人',s=>[s.dayGuests,1200]],['园区口碑评分',s=>[s.rep,870]]],reward:100000,
  letter:['母亲留在售票亭里的信','写给以后打开这扇门的人：\n\n　　今天是最后一天营业，来了四十一位客人。木马多转了两圈，没有人催。\n\n　　我把每台机器的脾气都写在值班本里了，木马的三号立柱要常上油，飞机的操纵杆有一点向左偏。它们都不是坏了，只是老了，好好照顾还能转很多年。\n\n　　如果您愿意接着开下去，请替我跟大家说一声，让他们久等了。\n\n　　　　　　　　　　　　　　售票员　林秀云']},
];
// 寻访地点
export const SITES=[
 {id:'liu',n:'柳河县人民公园',x:26,y:66,star:1,days:1,cost:800,risk:.08,parts:[4,7],old:null,scen:'bike',letters:[0,1],desc:'骑车能到的小公园，角落里堆着一些拆下来的旧件。'},
 {id:'mill',n:'红旗纺织厂俱乐部',x:58,y:78,star:1,days:2,cost:1500,risk:.12,parts:[6,10],old:'plane',scen:'radio',letters:[2,3],desc:'厂里给职工子女建过一座小乐园，据说转转飞机还在车棚里。'},
 {id:'mine',n:'青石岭矿区',x:80,y:52,star:2,days:2,cost:2600,risk:.22,parts:[10,16],old:'oldcar',scen:'tbus',letters:[4,5],desc:'矿区搬迁以后只剩几户人家。礼堂后面锁着一间仓库。'},
 {id:'aero',n:'东郊航校旧址',x:44,y:40,star:3,days:3,cost:4200,risk:.25,parts:[14,20],old:'rocket',scen:'moon',letters:[6,7],desc:'航校的科普乐园在九十年代关闭，那枚火箭有三层楼高。'},
 {id:'sea',n:'望海角',x:84,y:22,star:3,days:4,cost:6800,risk:.3,parts:[20,30],old:'oldwheel',scen:null,letters:[8,9],desc:'海边小城的摩天轮停转很多年了，铁架一直没有拆。'},
 {id:'snow',n:'北站货场',x:22,y:20,star:4,days:3,cost:7500,risk:.32,parts:[26,38],old:null,scen:null,letters:[10,11],desc:'很多设备当年从这里装车运走，货场的老值班员留着全部的托运单。'},
];
export const OLDPARTS={plane:14,oldcar:26,rocket:42,oldwheel:60};
export const TRIPEV=[ // 途中遇到的事
 {t:'仓库的锁锈死了，看门的大爷说钥匙早就丢了，不过他知道后墙有一扇小窗。',o:[['从小窗翻进去',{parts:1.35,risk:.18}],['请锁匠来开门（花 500 元）',{cash:-500,parts:1.15}]]},
 {t:'当地有位收藏者也看中了这批零件，他说自己是真心喜欢，愿意和我们商量。',o:[['分他一半，交个朋友',{parts:.7,rep:14}],['加价全部买下（花 900 元）',{cash:-900,parts:1.4}]]},
 {t:'回程下起大雨，山路不好走。车上装得很满，司机问要不要先卸下一些。',o:[['卸下一部分，稳妥一点',{parts:.75}],['不卸，慢慢开回去',{parts:1.1,risk:.25}]]},
 {t:'镇上的小学听说我们在找老游乐设备，老师问能不能给孩子们讲一讲。',o:[['留下来讲一堂课',{rep:22}],['时间太紧，先去干活',{parts:1.2}]]},
 {t:'旧设备下面压着一窝刚出生的小猫，母猫在旁边守着，不肯走开。',o:[['等它们搬走再动手',{rep:16,parts:.95}],['轻轻挪到旁边的草堆里',{parts:1.15}]]}];
export const LETTERS=[
 ['值班本的第一页','三号立柱每周上一次油。木马一共二十四匹，靠里圈那匹灰的，左耳朵断过，是我用木胶粘回去的，摸的时候轻一点。\n\n——摘自湖滨乐园值班本'],
 ['夹在售票窗下的纸条','阿姨，我的钱不够买两张票，弟弟个子很小，能不能让他坐在我腿上。\n\n（背面是另一种字迹）可以。坐稳了，别让他乱动。'],
 ['纺织厂的广播稿','各位职工同志，俱乐部的转转飞机修好了，今天下班以后免费开放一小时。请带孩子的同志先上，单身的同志也不要不好意思，排队就行。'],
 ['一封没有寄出的信','小芸，飞机转到最高的地方，能看见你家的阳台。我每次都会朝那边挥手，你大概一次也没有看见。下个月我就要调到北边去了，这封信还是不寄了吧。'],
 ['矿区子弟的作文','我最难忘的一件事是父亲下夜班以后带我去骑木马。他的脸没有洗干净，只有眼睛和牙齿是白的，坐在小小的木马上，整个矿上的人都笑了，他自己也笑了。'],
 ['仓库墙上的字','此处木马二十四匹，已用油布包好。哪天有人来拿，请替我们看看它们还能不能转。\n\n矿工会　一九九九年冬'],
 ['航校学员的日记','今天给来参观的小学生讲火箭。有个男孩问，这个真的能飞到月亮上去吗，我说现在不能。他想了想说，那我等它修好了再来。'],
 ['火箭舱里的刻字','王亮到此一飞。\n\n（下面另有一行）王亮的儿子也到此一飞。'],
 ['望海角管理员的来信','摩天轮停的那天风很大，它自己又慢慢转了半圈才停下来。大家都说是风吹的。我在这里守了十七年，总觉得它是不大情愿。'],
 ['明信片','从最高的地方能看见船进港。我数了，一共十一艘，你说过你坐的那艘是白色的，所以我每一圈都在找。'],
 ['托运单存根','品名：游乐设备（旧）。件数：四十六。收货地址一栏是空的，备注写着“先存着，会有人来取”。'],
 ['老值班员的来信','你们来拿托运单的那天，我高兴得一晚上没有睡好。这一柜子单据我搬了三次家都没有舍得扔，老伴总说没有用了。\n\n现在可以告诉她，有用了。']];
export const EVENTS=[
 {id:'lost',w:3,t:'走失的孩子',x:'一个穿黄雨靴的男孩在售票亭旁边站了很久，说找不到妈妈了。他不肯哭，只是一直看着大门。',o:[['请演员陪着他，用广播找人',{rep:12,mood:.03},'妈妈跑过来的时候，男孩正戴着演员的帽子。她临走前买了三份爆米花，分给了在场的员工。'],['让保洁员带他在园里找',{rep:5},'转了半个园子，在滑梯下面遇到了同样在找他的妈妈。']]},
 {id:'school',w:3,t:'小学想来春游',x:'附近的小学打来电话，想带一百多个孩子来玩，但经费不多，问能不能便宜一些。',o:[['免掉门票，欢迎他们来',{rep:20,rush:60},'大巴一早就到了，园里全是红领巾。'],['按团体票收费',{cash:2400,rush:40},'老师爽快地答应了，还夸我们回复得很快。'],['婉拒',{rep:-6},'对方说没关系，下次有机会再联系。']]},
 {id:'blog',w:2,t:'有人想来拍视频',x:'一位拍游乐园的博主想在园里拍一整天，希望您先关掉一台设备给他单独取景。',o:[['答应他',{rep:18,cash:-800},'视频发出来以后，评论里有很多人在问地址。'],['欢迎来拍，但设备不能停',{rep:8},'他排了四十分钟的队，把排队的过程也剪进了视频，反而很受欢迎。']]},
 {id:'swap',w:2,t:'隔壁公园的提议',x:'邻市的公园愿意用一批旧零件，换我们借一位维修员过去帮忙半天。',o:[['答应',{parts:9,rep:4},'师傅傍晚就回来了，后备箱里装满了零件，说那边的木马也该上油了。'],['最近太忙，谢绝',{},'对方表示理解，说零件会先替我们留着。']]},
 {id:'inspect',w:2,t:'安全检查',x:'安检员下午会来抽查设备，您想怎么准备？',o:[['请外面的公司先检修一遍（花 1500 元）',{cash:-1500,inspect:1,rep:8},'所有设备都做了检修，安检员在表格上连着打了一排勾。'],['照常营业，不用准备',{inspectRisk:1},'']]},
 {id:'old',w:3,t:'一位老人',x:'一位老人每天开园就来，只在长椅上坐着看木马，从来不玩。售票员问，要不要请他坐一次。',o:[['请他免费坐一圈',{rep:10,letter:1},'他选了靠里圈那匹灰的，下来以后说，左耳朵还是粘过的那只。'],['不去打扰他',{rep:3},'他坐到太阳下山才走，走之前把旁边的空瓶子也带走了。']]},
 {id:'power',w:2,t:'线路老化',x:'电工说东边的线路已经老化，今天不换也能撑过去，但说不好会不会跳闸。',o:[['马上更换（花 2200 元）',{cash:-2200,rep:4},'换完以后，路灯比以前亮了不少。'],['先撑过今天',{breakOne:1},'']]}];
export const FEST=[[7,'周年庆'],[14,'灯会'],[21,'烟火节'],[28,'老友日']];
