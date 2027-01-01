'use strict';
// ───────── 剧情 ─────────
const Fl=()=>S.flags,has=k=>S.party.includes(k);
const M=(f,t)=>say('moxie',f,t),Gr=(f,t)=>say('grace',f,t),Fk=(f,t)=>say('flick',f,t),Bk=(f,t)=>say('buck',f,t);
// 表情：莫克西 0平常 1慌 2疼 3笑 4低落 5晕；格蕾丝 0平常 1慌 2严肃 3得意 4晕 5感动；弗莉克 0平常 1兴奋 2惊 3低落 4坏笑 5晕；巴克 0平常 1唱 2得意 3低落 4晕 5疼
const guestN=()=>Object.keys(FOES).filter(k=>!FOES[k].big&&Fl()['g_'+k]).length;
function objective(){const f=Fl();if(S.map==='dawn')return'走过去';if(!f.grace)return'电话亭在响，去接电话';if(!f.madge1)return'沿公路往东走，去末路旅馆登记';if(f.ch3done)return'回旅馆前台找玛吉，准备签最后一个字';
 if(!f.flick)return'第一位见证人：公路西边的汽车影院';if(!f.ch1done)return f.pass?'从银幕底下进摄影棚，见导演奥森':'找一张群演证，才能进银幕后面的摄影棚';if(!f.ch1rep)return'把奥森的签字拿给旅馆前台的玛吉看';if(!f.buck)return'第二位见证人：旅馆东边的县集市';if(!f.ch2done)return(f.tk||0)>=3?'带着奖券进游戏厅，见幸运星':`凑齐三张奖券，才能进游戏厅（已有 ${f.tk||0} 张）`;if(!f.ch2rep)return'把幸运星的签字拿给玛吉看';if(!f.lift)return S.map==='lobby'?'想办法乘电梯去档案层':'旅馆最里面的房间通往亡故事务局';if(!f.copier)return'在档案层找到自己的档案';return'推开档案层尽头的大门，见局长'}
function notes(){const f=Fl(),n=[];n.push({t:'继续存活声明',d:'日出之前，请三位见证人签字，证明莫克西真正活过。当前：'+objective()+'。',done:f.end});
 if(f.flick){const L=[['演一次电影',f.w_film],['赢一只毛绒玩具',f.w_plush],['跟人跳一支舞',f.w_dance],['看一次日出',f.w_sun]];n.push({t:'弗莉克的愿望清单',d:L.map(l=>(l[1]?'●':'○')+l[0]).join('　')+(f.w_plush?'':'。集市的抓娃娃摊可以试试。')+(f.w_dance?'':'。旅馆前台有一台点唱机。'),done:L.every(l=>l[1])})}
 if(f.madge1)n.push({t:'住满末路旅馆',d:`在战斗中替对方了却心事，它们就会搬进旅馆。已入住 ${guestN()} 位，共有 12 间客房。`,done:guestN()>=12});
 if(f.frog1)n.push({t:'温斯洛太太的行李',d:'旅馆长椅上的老太太在等一只行李箱。公路上那只没人认领的箱子也许可以跟她聊聊。',done:f.frog2});
 if(f.ch3done)n.push({t:'路肩上的车灯',d:'九号公路西头停着一辆不肯熄火的十八轮。它很强，可以不去。',done:f.truckdone});
 return n}
// ── 开场 ──
class Pic{constructor(k){this.k=k;this.t=0;this.z=1.04}draw(){const im=IMG[this.k];if(!im){g.fillStyle='#000';g.fillRect(0,0,W,H);return}const s=1.02+this.t*.004;g.drawImage(im,(W-W*s)/2,(H-H*s)/2,W*s,W*s*im.height/im.width);if(this.over)this.over()}update(dt){this.t+=dt}bg(dt){this.t+=dt}}
async function newGame(){Inp.p={};const m0=MEM;S=newSave();MEM=null;await fadeOut(.6);Eng.scene=new Pic('title');Snd.play(null,1.2);
 Eng.scene={draw(){g.fillStyle='#07040f';g.fillRect(0,0,W,H)},update(){}};await fadeIn(.3);
 let d,c;for(;;){d=await choose(['轻松：主要想看故事','标准：弹幕和故事都要','困难：我玩过很多同类游戏','返回标题画面'],{title:'请选择战斗难度。之后可以随时在设置里更改。',cancel:3});if(d===3){MEM=m0;return toTitle()}
  c=await choose(['正常显示','减少闪烁和震动','返回上一步'],{title:'游戏中有闪光和画面震动。对光线敏感的玩家请选择第二项。',cancel:2});if(c<2)break}Opt.diff=d;Opt.calm=c===1;saveOpt();
 await narr('负鼠在遇到危险的时候会倒在地上装死。这件事它们自己做不了主，就像人打喷嚏一样。');
 await narr('莫克西就是这样的一只负鼠。老板发火的时候装死，电话响了装死，有人说“我们得谈谈”的时候，也装死。\n每次都管用，所以莫克西从来没有学过别的办法。');
 sfx('horn');Eng.scene=new Pic('title');Eng.flash=1;await wait(.7);
 await narr('今天晚上，九号公路上开来了一辆大卡车。');
 await M(0,'没事，没事的，我就躺一下，等它过去就好了……');
 sfx('horn');Eng.shake=12;await tween(.8,k=>{Eng.fadeC='#e8fff8';Eng.fadeV=k});await wait(.4);
 Eng.scene={draw(){g.fillStyle='#07040f';g.fillRect(0,0,W,H)},update(){}};await fadeIn(.8);
 await narr('这一次，莫克西装得实在太像了。');await fadeOut(.3);
 WLD=new World();Eng.scene=WLD;WLD.enter('road',240,470,'d');WLD.run(async()=>{WLD.hide=true;WLD.ents.push({id:'lie',x:240,y:470,img:'b_moxie_dead',h:50});await fadeIn(1);await wait(.6);
  await narr('不知什么时候下起了雨。你睁开一只眼睛，卡车已经不见了。');WLD.hide=false;WLD.ents=WLD.ents.filter(e=>e.id!=='lie');sfx('revive');
  await M(0,'走了？走了。你看，我就说这招有用。');await M(2,'……等等，我耳朵上挂的这是什么？');
  await narr('一张纸质标签，用棉线系着，上面盖了红章：“已故”。');await M(2,'这肯定是搞错了吧？');sfx('ring');await wait(.5);
  await narr('前面的电话亭响了起来。你下意识地想躺下，可是它一直响，一直响。\n\n用方向键或 WASD 走动，Z 键互动。按住 X 可以装死，敌人会对你失去兴趣。')})}
async function phone(){const f=Fl();if(f.grace){await narr(f.ch3done?'听筒里只有拨号音，听着像有人在轻轻打呼噜。':'“您好，亡故事务局目前业务繁忙，您前面还有——”\n你把电话挂了，动作很轻。');return}
 sfx('ring');await M(0,'……喂？');await say('phone',0,'您好，这里是亡故事务局。恭喜您已顺利去世，请在原地平躺，稍后会有专员上门为您服务。');
 await M(0,'不好意思，我觉得我应该没有去世。我现在正站着跟您说话。');await say('phone',0,'如对去世结果有异议，请按井号键。');await M(0,'这个电话没有井号键。');await say('phone',0,'感谢您的来电。');
 f.graceE=1;WLD.ents.push({id:'gtmp',x:1010,y:380,walkSpr:'grace',face:'s',fl:-1});sfx('door');await say('grace',1,'请您不要挂！请您先不要挂电话！');
 await Gr(0,'您好，我是亡故事务局的实习办事员格蕾丝。我来收取遗体一具，负鼠，姓名莫克西，死因为卡车。请问遗体在……');await Gr(1,'……您怎么是站着的？');
 await M(3,'因为我没死。我刚才是在装死，就是，你知道的，负鼠嘛。');await Gr(1,'装死。可是证明书已经签发了，章也盖了，章还是我亲手盖的。');
 await M(0,'那你盖章之前，没有摸一下脉搏什么的？');await Gr(1,'手册第四章写明，办事员应当核对脉搏。我当时……下着雨，您又躺得那么标准，我就在“已核对”那一栏打了勾。');
 const c=await choose(['“没关系，谁都会犯错。”','“所以我是因为你偷懒才死的？”','当场躺下装死'],{});
 if(c===0){await M(3,'没关系的，换成我，我也会打勾。');await Gr(5,'您这么说，我更想辞职了。')}else if(c===1){await M(1,'所以我现在是死人，就因为你怕淋雨？');await Gr(3,'严格来说，是因为我怕弄湿手册。')}else{sfx('dead');await narr('你躺了下去。格蕾丝低头看了你很久，然后翻开手册，把“已核对”那一栏又看了一遍。');await Gr(5,'请您起来。我不会再上第二次当了。')}
 await Gr(0,'补救办法是有的。手册第十九条：当事人可以在日出之前递交《继续存活声明》，由三位见证人签字，证明当事人真正活过。');await M(0,'活过？这还要证明？我活了这么多年呢。');
 await Gr(0,'许多人都这么说，填到“事迹”那一栏就开始咬笔头。总之，请您跟我来。前面有一家旅馆，像您这样手续没办完的客人都住在那里。');
 await M(0,'要是到了日出还没凑齐呢？');await Gr(1,'那证明书就会自动生效，而我会被调去地下室管回形针。那地下室没有窗户，我实在不想去。');
 f.grace=1;WLD.ents=WLD.ents.filter(e=>e.id!=='gtmp');join('grace');await wait(.3);await narr('格蕾丝加入了队伍。她的出手方式是盖章：圆圈缩到红圈上时按下 Z。\n往东走，就能到末路旅馆。')}
// ── 旅馆 ──
async function madge(){const f=Fl();
 if(!f.madge1){f.madge1=1;await say('madge',0,'欢迎光临末路旅馆。单人间，双人间，还是只想找个地方躺一躺，亲爱的？');await M(0,'我不住店，我还活着。');await say('madge',0,'大家刚来的时候都这么说。没事，前台有纸巾。');
  await Gr(5,'玛吉女士，这位确实是活的。是我……是局里出了一点差错。');await say('madge',0,'哎哟，格蕾丝宝贝，这回又是没摸脉搏？');await Gr(5,'“又”字可以不用说出来。');
  await say('madge',0,'让我想想，三位见证人。这附近还说得上话的，西边汽车影院有个导演，叫奥森，东边县集市的游戏厅里有个管事的，叫幸运星。这两位要是肯签字，分量够重。');await M(0,'那第三位呢？');await say('madge',0,'第三位啊，等你走到那一步，自然就知道是谁了。现在跟你说了，你也不会信的，亲爱的。');
  await say('madge',0,'门口的制冰机可以歇脚，也能送你去到过的地方，别问它是怎么做到的，它自己也说不清楚。还有，路上那些闹腾的家伙，个个都有放不下的事，打一顿能让它们安静，听它们说说话，它们就肯来住店了。');
  await say('madge',0,'我这儿空房多得很。你要是能替我把那块“有空房”的牌子换下来，我会很感激的。');await narr('战斗中使用「交谈」，并在弹幕里捡起金色照片，可以替对方了却心事。了却心事的对手会搬进旅馆。');return}
 if(f.ch1done&&!f.ch1rep){f.ch1rep=1;await say('madge',0,'奥森肯签字了？让我看看……还真是他的笔迹，写得这么大，生怕后排看不清。');await M(3,'他还让我演了一场戏。我演尸体，他说我有天赋。');await say('madge',0,'亲爱的，你进门的时候一直贴着墙走，现在站到屋子中间来了，你自己发现没有？');await M(0,'啊？我……地毯中间比较软。');
  await say('madge',0,'那就继续往软的地方走。下一站是东边的县集市，从旅馆前面的公路一直往右就到。这个你拿着，睡过头的人都用它。');give('alarm');await narr('得到冰箱贴「汽旅闹钟」。');await Fk(3,'快走快走快走，我听说集市上有棉花糖！我没有嘴，可是我想看它转！');return}
 if(f.ch2done&&!f.ch2rep){f.ch2rep=1;await say('madge',0,'两个签字，这可是我来这儿以后头一回见。');await Bk(0,'那是因为有我出面，女士。我在这一带还是有点名气的。');await say('madge',0,'我知道，巴克。你的演出海报还贴在我储藏室里，垫桌脚呢。');await Bk(4,'……垫得稳吗？');await say('madge',0,'稳极了。');
  await M(0,'玛吉，第三位到底是谁？');await say('madge',0,'这我可说不好。不过你们的局长手里有每个人的档案，签过什么字，漏了哪个字，上面都有。走廊最里头那间，挂着“请勿打扰”的，推门进去就是亡故事务局。');await Gr(1,'那扇门一直都在旅馆里？我每天坐两个小时的班车上班。');await say('madge',0,'你从来没问过呀，宝贝。');give('pie');await narr('玛吉切了一大块派让你们带上，得到「樱桃派」。\n旅馆最里面的房门打开了。');return}
 if(f.ch3done){await say('madge',0,'都办妥了？只差最后一个签名。你想好了的话，沿着门口的公路一直走，它在你躺下的那个地方等你。');
  const op=['去签最后一个字','再准备一会儿'];if(guestN()>=6)op.push('“玛吉，这里还缺人手吗？”');const c=await choose(op,{cancel:1});
  if(c===0){const y=await choose(['走吧','再等等'],{title:'离开以后就不能再回头，剩下的愿望和住客也来不及照看了。',cancel:1});if(y===0)return dawn();return}
  if(c===2){await say('madge',0,'你是说，你想留下来？');await M(3,'他们搬进来以后，大厅里一直有人说话。我以前很怕这样的地方，现在好像……挺喜欢的。');await say('madge',0,'留下来的话，证明书就得生效了，亲爱的。你会一直待在这里，天亮就跟你没关系了。');
   const y=await choose(['留下来，当夜班经理','还是算了，我得去签字'],{title:'这是一个结局。选择之后，故事会在这里结束。',cancel:1});if(y===0)return endDesk();await say('madge',0,'好孩子。工作我给你留着，晚个几十年再来报到也行。')}return}
 const n=guestN(),L=n>=12?['客满了。我把牌子换上去的时候，手都在抖，当然，我这双手本来就容易散架。']:n>=6?['刚才有人在走廊上笑，我差点报警，拿起电话才想起来，旅馆热闹的时候就是这个动静。','你带来的客人都不错，就是那个路锥，非要在制冰机前面排队，哪怕只有它一个。']:['我在这儿干了多久？亲爱的，我来的时候身上还有肉呢。','要是觉得累，就去门口的制冰机旁边歇一会儿。它嗡嗡响，像有人在旁边打呼噜，听着安心。','客人落下的东西我都收着，光雨伞就塞了满满一柜子，也不知道他们后来淋着没有。'];await say('madge',0,pick(L))}
const HEALP=[['road','九号公路',928,372,'grace'],['motel','末路旅馆',690,262,'madge1'],['drivein','星光汽车影院',1205,428,'flick'],['fair','县集市',1140,520,'buck'],['lobby','受理大厅',1000,315,'inlobby'],['archive','档案层',640,618,'lift']];
const restAt=(id,line)=>async()=>{const f=Fl();if(!f['r_'+id]){f['r_'+id]=1;await narr(line)}
 const ch=CHATS.find(c=>!f['c_'+c.id]&&c.if());const op=['休息，恢复全队生命并存档','乘冰块去别的地方'];if(ch)op.push(`跟${NAMES[ch.w]}聊聊`);op.push('离开');const c=await choose(op,{cancel:op.length-1});
 if(c===0){await heal();toast('全队生命已恢复，进度已保存')}
 else if(c===1){const P=HEALP.filter(p=>f[p[4]]&&p[0]!==id&&!(p[0]==='road'&&!f.madge1));if(!P.length){await narr('你还没去过别的地方，冰块不认识路。');return}const k=await choose([...P.map(p=>p[1]),'算了'],{cancel:P.length});if(k<P.length)await go(P[k][0],P[k][2],P[k][3],'d')}
 else if(ch&&c===2){f['c_'+ch.id]=1;await ch.f()}};
const CHATS=[
 {id:'g1',w:'grace',if:()=>Fl().madge1,f:async()=>{await M(0,'格蕾丝，你为什么会去亡故事务局上班？');await Gr(0,'因为他们的手册写得非常好。每一种情况都有对应的条款，每一条都有编号。');await M(3,'听起来挺让人放心的。');await Gr(3,'对吧！遇到问题，翻到那一页，照着做就可以了。');await Gr(1,'……直到今天晚上。我把手册从头到尾翻了，里面没有写，如果当事人站起来跟你说话，应该怎么办。');await M(0,'那你当时怎么办的？');await Gr(3,'我说了“您怎么是站着的”。这句话是我自己想的，手册里没有。')}},
 {id:'f1',w:'flick',if:()=>has('flick')&&Fl().ch1done,f:async()=>{await M(4,'弗莉克，你真的……只有今天晚上了？');await Fk(0,'嗯！月形天蚕蛾长大以后就只能活几天，我们连嘴都没长，因为根本来不及吃饭。');await M(1,'你怎么能说得这么轻松？');await Fk(1,'我当虫子的时候，每天都在吃叶子，吃啊吃啊，心想，等我长出翅膀，一定要把想做的事全做一遍。后来真长出来了，结果头几天我光顾着害怕，躲在放映室里数胶片。');await Fk(4,'数到最后一盘的时候我想，完了，我把最好的日子拿来数数了。');await M(0,'……我懂。');await Fk(3,'所以现在谁都别拦我。来，下一件事是什么？')}},
 {id:'b1',w:'buck',if:()=>has('buck'),f:async()=>{await Bk(0,'小家伙，我给你唱首新歌，叫《我只是在休息》。');await M(0,'巴克，你有没有想过……你的身体在哪里？');await Bk(0,'巡演呢。我的身体先去下一站了，我在这儿等通知。');await M(0,'它去了多久了？');await Bk(3,'……有一阵子了。');await Bk(0,'你知道，有些事情，我心里是有数的。可是台底下只要还有一个人在听，我就不能当着他的面说破，这是规矩。');await M(3,'那我听着呢。你唱吧。');await Bk(1,'这就对了！第一段，我只——是——在——休——息——')}},
 {id:'g2',w:'grace',if:()=>Fl().ch2done,f:async()=>{await Gr(3,'我需要向您汇报一件事。我今天违反了规定，一共……算了，我没有数。');await M(3,'你没数？你？');await Gr(1,'我发现的时候也很震惊。陪弗莉克去看棉花糖机的时候，我把手册忘在旋转木马上了，走出很远才想起来。');await M(2,'那要不要回去拿？');await Gr(3,'我想过。可是手册我早就背熟了，今天晚上碰到的事，偏偏大半都没写在里面，拿回来好像也……用不上。')}},
 {id:'f2',w:'flick',if:()=>Fl().ch2done&&has('flick'),f:async()=>{await Fk(0,'莫克西，你以前最喜欢做什么？');await M(0,'我？我喜欢……聚会快结束的时候。大家都走了，我可以从沙发后面出来，把剩下的薯片吃完。');await Fk(2,'你为什么不在薯片还多的时候出来？');await M(0,'因为那时候有人啊。');await Fk(3,'可是有人的时候薯片才好吃！虽然我没吃过，不过我看了那么多电影，电影里都是这么演的。');await M(3,'……下次我试试。');await Fk(5,'你要答应我。我去不了，你得替我看看是不是真的。')}},
 {id:'b2',w:'buck',if:()=>Fl().lift&&has('buck'),f:async()=>{await Bk(3,'这地方有股味道，跟我最后一场演出的后台一模一样。');await M(0,'最后一场？你不是说你还在巡演吗？');await Bk(0,'……那天雨很大，台下就坐了一桌人，还在打牌。我唱完最后一首，心想，下一站会好的，然后就上路了。前面有两盏灯，特别亮，我还以为是舞台。');await M(4,'巴克……');await Bk(0,'别这么看着我，小家伙。那两盏灯是真好看，我就写了首歌，你想听吗？');await M(3,'想。这回我坐第一排。')}},
 {id:'g3',w:'grace',if:()=>Fl().ch3done,f:async()=>{await Gr(0,'我把工牌交上去的时候，局长问我以后打算做什么。我说我不知道。');await Gr(3,'我说完就等着自己发慌，结果等了半天，什么也没发生。');await M(3,'恭喜你。第一次不知道该怎么办的时候，是有点吓人的，后面会好一些。');await Gr(3,'您现在倒是很有经验了。');await M(3,'一个晚上的经验。')}},
 {id:'f3',w:'flick',if:()=>Fl().ch3done&&has('flick'),f:async()=>{await Fk(0,'天边有一点点发灰了，你看见没有？');await M(4,'看见了。你怕不怕？');await Fk(4,'怕呀。我刚才手抖得胶片都装不上。');await Fk(1,'可是我发现，怕的时候也能看东西，也能走路，还能跟你说话。怕就怕着呗，它又不占地方！');await M(3,'……我真想早点认识你。');await Fk(3,'早几天我还是一只毛毛虫呢，你会拿我当零食的。')}}];
async function vinnie(){const f=Fl();if(!f.vin){f.vin=1;await say('vinnie',0,'朋友！别走，别走，看我一眼！冰凉的汽水，热乎的热狗，都在我肚子里，互不打扰！');await M(2,'机器说话了。');await say('vinnie',0,'我叫文尼，做点小买卖。您今晚刚去世吧？哎呀，新客户！那我得给您算便宜一点。');await Gr(5,'文尼先生，您上次也说便宜一点，后来我算过了，一分都没便宜。');await say('vinnie',0,'所以我说的是“一点”嘛，格蕾丝小姐！')}
 const L=[['soda',8],['hotdog',16],['coffee',14],['salts',22]];if(f.ch1done)L.push(['popcorn',30]);if(f.ch2done)L.push(['pie',40]);const A=L.map(([k,c])=>({k,c}));A.push({k:'jackalope',c:55,mag:1});if(f.ch1done)A.push({k:'tape',c:80,mag:1});await shop(A)}
async function frog(){const f=Fl();if(!f.frog1){f.frog1=1;await say('frog',0,'年轻人，你挡着我看路了。……不要紧，反正车也没来。');await M(0,'对不起对不起。您在等车？');await say('frog',0,'等我的行李。我寄出去一只箱子，里面什么都没装，心想等它回来的时候，总该带点什么了吧。');await M(0,'它长什么样？');await say('frog',0,'棕色的，贴满了贴纸，脾气有点黏人。你要是在公路上见到它，好好跟它说话，别动手。');return}
 if(!f.frog2&&f.g_luggage){f.frog2=1;await say('frog',0,'它回来了！你看看，胖了一圈，还学会吐舌头了。');await say('luggage',0,'这位太太没有问我里面装了什么！她问我路上冷不冷！');await say('frog',0,'这个你收着，是我在缅因州买的。那年我一个人开车去看海，所有人都说我疯了，结果我在海边高兴得差点不想回来。');give('lobster');await narr('得到冰箱贴「缅因龙虾」。');return}
 await say('frog',0,f.frog2?pick(['我们商量好了，天气一好就出发，去哪儿还没定，它说想看看不是机场的地方。','年轻人，出门别带太多东西。你看它，空着肚子出去的，不也贴了一身贴纸回来。']):(S.done.r2===1?'我听见公路上有动静，好像有谁哭了……你要是再遇到别的箱子，替我好好问一声。':'棕色的箱子，贴着贴纸。不着急，我带了毛线，坐在这儿正好把围巾织完。'))}
async function janitor(){const f=Fl();if(!f.jan){f.jan=1;await say('janitor',0,'嘘，别踩那块，我刚拖过。这停车场我拖了一晚上了，雨一直下，你说气不气人。');await M(0,'那你为什么不等雨停了再拖？');await say('janitor',0,'等雨停？小兄弟，我在局里和旅馆两头干活，我要是样样都等合适了才动手，这会儿还在家里坐着呢。');return}
 await say('janitor',0,f.ch2rep?'走廊尽头那扇门开了吧？我跟你说个事，局里那部电梯只认躺着的，站着的按烂了按钮它都不理。这话可不是我说的啊。':pick(['我收垃圾的时候，老能翻出只写了个开头的信。我都没扔，压平了收着呢。','泳池里没有水，可是半夜有人跳水，我都听见了。那只火烈鸟知道内情，就是不肯讲。','你看那块粉色的招牌，坏了好些年了，每到半夜就闪两下，像在跟谁打招呼。']))}
async function jukebox(){const f=Fl();if(has('flick')&&!f.w_dance){await Fk(1,'点唱机！莫克西，莫克西，它还亮着！');await Fk(0,'我放过那么多电影，里面的人一高兴就跳舞，不高兴也跳舞。我一直想知道，跳舞到底是什么感觉。');
   const c=await choose(['“我来跟你跳。”','“我跳得很难看……”','装死']);if(c===2){await narr('你躺到了地毯上。弗莉克想了想，也在你旁边躺下来，跟着音乐晃起了脚。');await Fk(3,'这样也算！躺着跳也算！不过起来跳更好，来嘛。')}else if(c===1){await M(0,'我跳得真的很难看，上次跳舞，有人问我需不需要叫救护车。');await Fk(3,'太好了，我也不会！我们一起跳，比比看谁跳得更难看！')}else await M(3,'我来跟你跳。先说好，我只会左右晃。');
   await tween(.4,k=>{Eng.fadeV=k*.5});WLD.dance=1;Snd.play('bgm_drivein');for(let i=0;i<8;i++){WLD.fl=i%2?1:-1;WLD.dir='s';WLD.walk+=.13;WLD.trail.forEach(q=>{q[3]=i%2?-1:1;q[2]='s'});sfx('tick');glowPulse=1;await wait(.34)}Eng.fadeV=0;WLD.dir='d';
   await narr('你踩了她好几脚，她笑得翅膀上的粉都掉了下来，落在地毯上，亮晶晶的一片。');if(has('buck'))await Bk(0,'小家伙，我这辈子看人跳舞也看得不少了，难看成这样的还是头一回，回头我得给它写首歌。');await Fk(3,'跟电影里一点都不像，电影里不会有人踩我。');await Fk(1,'比电影好！');f.w_dance=1;S.xp+=0;toast('愿望清单：跟人跳一支舞');Snd.play('bgm_motel');return}
 await narr(f.w_dance?'点唱机还停在那首歌上。你的脚自己动了一下。':'一台老式点唱机，灯光慢慢换着颜色。歌单上每首歌后面都有人用铅笔写了名字，像是点歌的人怕被忘掉。')}
let glowPulse=0;
// ── 第一章 ──
async function flick1(){const f=Fl();if(f.flick)return;await Fk(1,'你们是来看电影的？是真的观众？！等等，别动，让我看清楚一点，你长得好像一个主角！');await M(0,'我？我不是，我一般都在画面外面。');
 await Fk(0,'我叫弗莉克，是这里的放映员。今晚放《月球来的沼泽怪物》，已经放到怪物把船长逼到悬崖边上了，然后——');await Fk(4,'然后就没了，每次都断在这里。导演奥森去世的时候，差最后一场没拍。他不肯写结局，也不让人走，外面那些车里的观众，等了好多好多年。');
 await M(0,'我们正好要找他签字。他在哪里？');await Fk(0,'银幕后面就是他的摄影棚，不过得有群演证才进得去。小卖部那个小鬼有一张，他老说自己快要红了。');await Gr(5,'那么我们去借。感谢您的配合，请您留在岗位上。');
 await Fk(2,'不要！');await Fk(1,'我是说，带上我吧！我是蛾子，今晚是我的最后一个晚上，我不想待在放映室里过。我有一张清单，你看，都写好了，一样都还没做。');await M(2,'最后一个晚上？那你怎么还……这么高兴？');await Fk(3,'因为它还没过完呀！走走走，边走边说！');f.flick=1;join('flick');await narr('弗莉克加入了队伍。她的出手方式是蓄光：按住 Z，到粉色区域松开。\n她的愿望清单记在菜单的「待办」里。')}
async function teen(){const f=Fl();if(!f.teen){f.teen=1;await say('teen',0,'欢迎光临。爆米花没了。其实还有，就是它们不让我卖。');await M(0,'它们？');await say('teen',0,'就那边那一对。上礼拜它们活了，说自己是艺术品。我也不想管，一小时才给我那么点钱，还是生前的价。');await Fk(1,'我们想借你的群演证！');await say('teen',0,'行吧。你们把小卖部旁边那两桶爆米花弄走，证就给你们，反正导演也没叫过我。')}
 if(!f.pass&&S.done.d2){f.pass=1;await say('teen',0,'哇，真走了。给，群演证，照片有点糊，那天我打了个喷嚏。');await M(3,'谢谢。你不想自己去演吗？');await say('teen',0,'想啊。可是万一我演得不好呢？现在我跟人说我快红了，好歹还没人能说我吹牛。');await M(0,'……“万一不好呢”，这话我也老说。');await narr('得到「群演证」。银幕底下的门可以进去了。');return}
 await say('teen',0,f.w_film?'我看见你们了，在银幕上，躺得真好。……下回要是还招人，你跟导演提一句我，行吗？':f.pass?'门在银幕底下。进去之前记得把手机关了，哦，你们也没有手机。':'那两桶在小卖部左边。小心，焦的那几粒脾气最大。')}
async function setIn(){if(!Fl().pass){await narr('银幕底下有一扇小门，贴着告示：“凭群演证入场。没有证的请回到车里继续等待。”');return}await go('set',690,630,'u')}
async function orson(){const f=Fl();if(f.ch1done){await say('orson',0,pick(['“全剧终”三个字，我想用手写体。你觉得呢？……不，你别说，让我自己决定，哈！自己决定！','观众散场的时候，有个人在车里坐了很久才走。我就当他是喜欢吧，孩子。']));return}
 if(!f.orson1){f.orson1=1;await say('orson',0,'停！停停停！是谁把门打开的？光都跑进来了！');await M(2,'对、对不起，我们是来——');await say('orson',0,'别动！就是这个表情！惊恐，心虚，随时准备倒下……你是演员？');await M(0,'我不是，我只是想请您签个字。');await say('orson',0,'签字？可以！先演戏，后签字。我正缺一具尸体，前面那些都不行，一喊开机就呼吸，毫无职业道德！');
  await Fk(1,'莫克西！演电影！这是清单上的第一条，我也要演！');await say('orson',0,'蛾子演月光，乌鸦演不祥的预兆，负鼠演尸体。全体就位！');await M(3,'……演尸体的话，我可能真的行。');
  await narr('红灯亮起时正在拍摄，请按住 X 装死。\n红灯熄灭后松开 X，抓紧时间换气。');let ok;for(;;){ok=await playMini(new CorpseGame());if(ok)break;await say('orson',0,'停！尸体咳嗽了！没事，没事，伟大的演员都咳嗽过。再来一条！')}
  f.w_film=1;toast('愿望清单：演一次电影');await say('orson',0,'……过。过了！我入行这么多年，从来没见过死得这么投入的人！');await Fk(1,'我演了月光！我站在那里，亮着！莫克西你看见了吗！');await M(3,'我闭着眼睛呢，不过我感觉到了，暖暖的。');
  await Gr(5,'那么，奥森先生，请您在这里签字。');await say('orson',0,'急什么，我们还有下一场，再下一场，还有很多场！');}
 else await say('orson',0,'尸体回来了！各部门准备，我们接着拍！');
 await Fk(4,'奥森先生，下一场就是结局了。胶片只剩最后一小卷，您一直没舍得用。');await say('orson',0,'结局？谁说要有结局了！只要我不喊停，这部电影就永远没有拍坏！');await M(0,'可是……也就永远没有拍完。');await say('orson',0,'尸体不许有台词——！灯光！给我把他们全都拍进去！');
 const r=await battle('b_orson');f.ch1done=1;f.b_orson=r.settled.length?2:1;f.orsonE=1;WLD.enter('set',S.x,S.y,'u');
 await say('orson',0,'……好了。摄影机停了。你们听，好安静。');await say('orson',0,'其实我早就想好结局了。天亮了，怪物没有咬船长，它走过去，坐在他旁边，两个人一起看太阳出来。就这么简单，简单得我不敢拍。');await M(3,'我觉得很好看。');await Fk(1,'我来放！就用最后这一卷，我来放！');
 await fadeOut(.6);Eng.scene=new Pic('bb_drivein');Eng.scene.over=()=>{T('全剧终',W/2,H/2,{a:'center',s:72,o:8})};await fadeIn(1);sfx('settle');await wait(1.6);await narr('停车场里先是一点声音都没有，然后不知道是谁按了一下喇叭，接着所有的车都响了起来。');await fadeOut(.6);Eng.scene=WLD;await fadeIn(.5);
 await say('orson',0,'来，声明给我。“事迹”这一栏我替你写：此人站到了灯光底下，并且没有逃跑。');S.sign=1;sfx('stamp');give('ufo');await narr('第一位见证人已签字。得到冰箱贴「飞碟观测站」，这是影片里用过的道具。\n回旅馆告诉玛吉吧。')}
// ── 第二章 ──
async function buck1(){const f=Fl();await Bk(1,'哦——九号公路——你带走了我的腿——和我最好的那条牛仔裤——');await M(2,'购物车里有一个……鹿头。它在唱歌。');await Bk(0,'晚上好，伙计们！别客气，掌声可以留到最后。我是巴克，来这儿演出的，正在等观众进场。');
 await Gr(5,'先生，我必须告知您，您是一件标本。');await Bk(0,'我是在休息。干我们这一行的，巡演中间都要休息。');await Gr(5,'您没有身体。');await Bk(0,'所以休息得特别彻底。');
 await Fk(1,'我喜欢他！我们能带上他吗？他有轮子！');await Bk(0,'你们也是要去那边的游戏厅吧？进门得凑三张奖券，集市上那几位手里就有。我早就想去要了，可惜啊，自己推不动自己。这么着，伙计，你们推车，我唱歌，就算合作演出。');await M(0,'呃……好，好像也行？那你坐稳了。');f.buck=1;join('buck');await narr('巴克加入了队伍。他的出手方式是跟着拍子：音符碰到竖线时按 Z，一共三下。')}
async function ticket(n=1){const f=Fl();f.tk=(f.tk||0)+n;sfx('item');toast(f.tk>=3?'奖券已凑齐，可以进游戏厅了':'得到一张奖券')}
async function claw(){const f=Fl();if(!f.claw1){f.claw1=1;await narr('抓娃娃摊的招牌掉了一半，机器却还亮着。玻璃后面坐着一只掉了纽扣眼睛的兔子，正看着你。')}
 if(S.coins<5){await narr('需要五枚硬币，你摸遍了口袋也凑不出来。');return}const c=await choose(['投五枚硬币玩一局','下次再说'],{cancel:1});if(c)return;S.coins-=5;sfx('coin');const r=await playMini(new ClawGame());
 if(r){if(!f.w_plush&&has('flick')){f.w_plush=1;await Fk(1,'抓到了！真的抓到了！是一只……这是什么？');await M(3,'好像是土豆。长了眼睛的土豆。');await Fk(1,'它是全世界最好看的土豆！我要抱着它看日出！');toast('愿望清单：赢一只毛绒玩具')}else await narr('你抓到了一只毛绒玩具，转手送给了排在后面的小鬼魂。');if(!f.clawtk){f.clawtk=1;await ticket();await narr('机器底下还吐出来一张奖券。')}else{S.coins+=8;toast('得到八枚硬币')}}
 else await narr(pick(['爪子在半空中松开了，娃娃掉回原处，连姿势都没变。','差一点。机器播放了一段很遗憾的音乐，听得出来练过很多遍。']))}
async function lucky(){const f=Fl();if(f.ch2done){await say('lucky',0,pick(['史蒂夫寄明信片来了！他在九号公路边上，跟一个路锥做了朋友。','我现在一没客人就练习张开爪子。你看，松开，再合上，再松开，练着练着就没那么怕了。']));return}
 if(!f.lucky1){f.lucky1=1;await say('lucky',0,'来客人了？来客人了！欢迎欢迎，别走别走，先别走！要不要玩一局？不玩也行，站着也行，站到天亮也行！');await M(0,'你好，我们想请你签个字。签完我们就……');await say('lucky',0,'就怎么样？');await M(0,'就……走了。');await say('lucky',0,'走了。大家都是这么说的，说玩完这一局就走。');
  await Bk(0,'伙计，你后面那一大堆，都是客人留下的？');await say('lucky',0,'都是我没抓稳的！我的爪子天生就松，抓一个掉一个，抓一个掉一个。所以后来我就想，只要不让他们出这个帐篷，就不算掉了，对不对？');
  await Fk(4,'他们……在这里面待了多久了？');await say('lucky',0,'不久，不久！也就从我开始数数到现在。');await M(0,'幸运星，你这样一直攥着，累不累？');await say('lucky',0,'累。可是我一松开，就什么都没有了。所以你们也别走了，好不好？我会抓得很轻的——')}else await say('lucky',0,'你们回来了！我就知道你们会回来的，这次我一定抓稳！');
 const r=await battle('b_lucky');f.ch2done=1;f.b_lucky=r.settled.length?2:1;WLD.enter('arcade',S.x,S.y,'u');await say('lucky',0,'……我松开了。你们看，我松开了，你们还在这儿。');await M(3,'嗯，还在。待会儿会走，可是现在还在。');await say('lucky',0,'我以前光顾着怕最后那一下，你们在这儿玩得开不开心，我一次都没好好看过。');
 await narr('娃娃堆里窸窸窣窣地动了起来。一只歪耳朵的熊第一个爬下来，拍了拍身上的灰，回头冲机器挥了挥手。');await say('lucky',0,'再见，史蒂夫！围巾戴好！……我没事，我没事，我就是漏了点机油。');await M(0,'我每次都是抢在别人走之前先躺下，这样就看不见谁走了。');await Bk(0,'那可亏了，小家伙。散场的时候大家会回头看你一眼，我唱了一辈子，就等着那一眼呢。');
 await say('lucky',0,'声明呢？我来签。事迹……“此人留下来陪我待了一局，走的时候说了再见”。');S.sign=2;sfx('stamp');give('rabbit');await narr('第二位见证人已签字。得到冰箱贴「幸运兔脚」。\n回旅馆告诉玛吉吧。')}
// ── 第三章 ──
async function room104(){const f=Fl();if(!f.ch2rep){await narr(f.ch2done?'门把手上挂着“请勿打扰”。门缝里透出绿莹莹的光，把门口的地毯都照绿了。':'门把手上挂着“请勿打扰”。你把耳朵贴上去，里面有人在盖章，一下接一下，很有耐心。');return}
 if(!f.inlobby){f.inlobby=1;await Gr(1,'我在这栋楼里上了那么久的班，从来没有从正门进来过。');await go('lobby',820,520,'u');await Fk(2,'哇，这里的灯光好难看。');await Gr(0,'这是受理大厅。局长在档案层，要乘电梯上去。各位请不要大声喧哗，也不要取号，取了号就得等。');return}await go('lobby',820,520,'u')}
async function kiosk(){sfx('tick');await narr('你按了一下屏幕，机器吐出一张号码条，上面印着：“您前面的人数过多，无法显示。”\n背面有人用圆珠笔写着：“我等过了，不值得。”')}
async function lift(){const f=Fl();if(f.lift){await go('archive',310,690,'u');return}sfx('no');await narr('电梯按钮没有反应，旁边贴着一行字：“本电梯仅供遗体使用。尚能走动者请走楼梯。楼梯维修中。”');await Gr(1,'这个规定的意思是……');await M(3,'等一下，这个我会。')}
async function liftDead(){const f=Fl();if(!f.lift){f.lift=1;await narr('你在电梯门口躺平，吐出舌头。头顶传来一声柔和的提示音。');await say('win',0,'检测到遗体一具，状态良好。电梯已到达，祝您一路平安。');await Gr(3,'它居然没有核对脉搏。这个问题我要写进报告里。');await Bk(0,'小家伙，你这本事要是拿去卖票，早就发财了。')}await go('archive',310,690,'u')}
async function copier(){const f=Fl();if(f.copier){await narr('复印机还是温的。出纸口最后一张纸上，是你自己的爪印。');return}
 await narr('复印机的绿光一明一暗，出纸口堆着厚厚的一摞纸。最上面一张写着你的名字。');await M(0,'这是我的档案？怎么会有这么厚？我什么都没做过啊。');await Gr(5,'请让我看看……“自愿放弃本次在场，由当事人签字”。日期是您上小学的时候。');await M(2,'什么叫放弃在场？');
 await Gr(0,'下一页，同样的内容。再下一页，也是。老师叫您上台的那天，朋友搬家来跟您道别的那天，您喜欢的人把电话打过来的那天……每一页底下，都有您的爪印。');
 await narr('你认得那些日子。每一次你都躺在地上，闭着眼睛，等它自己过去。\n原来它们真的过去了，一页一页，都收在这里。');await M(0,'我以为那样就算……躲过去了。');await Fk(4,'莫克西……');await M(0,'所以格蕾丝也不算盖错……我自己都签了这么多了，她就是，就是替我补了个章。');
 const c=await choose(['“也许我真的已经死了很久了。”','“……可是今晚这一页，还空着。”']);if(c===0){await M(0,'也许我早就死了，只是没人通知我。');await Gr(0,'请您看最后一页。');await narr('最后一页是空白的，日期是今天。')}else await narr('你翻到最底下。最后一页的日期是今天，签字栏空着。');
 await Gr(5,'今天晚上，您有很多次可以签字的机会，您一次都没有签。我一直在旁边，我可以作证。');await Bk(0,'我也看见了，小家伙。前排，好位置。');await M(0,'……走吧。我想去跟局长谈谈。我是说，站着谈。');f.copier=1;await narr('档案层尽头的大门打开了。')}
async function bossDoor(){const f=Fl();if(!f.copier){await narr('两扇厚重的木门，铜把手擦得很亮。门后面有翻纸的声音，不紧不慢。\n你想先弄清楚自己的档案里写了些什么。');return}
 if(f.ch3done){await narr('门虚掩着。局长坐在窗边，没有在看文件，好像在听什么。');return}
 WLD.ents.push({id:'stmp',x:690,y:205,img:'e_still',h:165});sfx('door');if(!f.still1){f.still1=1;await say('still',0,'晚上好，请进。您比预计时间来得早，这很难得，大多数当事人都是被抬进来的。');await Gr(1,'局、局长。我来提交一份《继续存活声明》，已经有两位见证人签字。');await say('still',0,'实习生格蕾丝，脉搏您没有核对，倒是陪着当事人走了整整一个晚上。这份用心我看在眼里，只是很遗憾，考核表上没有这一栏。');
  await say('still',0,'莫克西，请允许我表达最诚挚的慰问。您的档案我读过很多遍，非常工整。这么多年，您几乎没有给任何人添过麻烦，连活着都很小声。');await M(4,'……我知道。我看过了。');await say('still',0,'那么您一定也同意，今晚只是一点小小的波折。请躺下吧，这是您最擅长的事。我会处理好剩下的部分，我一向只处理不会动的东西。');
  await M(0,'我……');await narr('地板看起来很舒服，凉凉的。你的膝盖已经开始发软了。');const c=await choose(['“我不想躺下。”','“我害怕，可是我不躺。”']);await M(c?4:0,c?'我现在怕得要命，腿都在抖。可是我不躺。':'我不想躺下。今晚还没过完呢。');await Gr(2,'局长，手册里写得很清楚，当事人有权站着听完全部决定。还有……还有就是，我要辞职。');await say('still',0,'……真叫人为难。当事人不肯躺下，我的办事员又要辞职，看来只好由我亲自归档了。')}else await say('still',0,'您又站起来了。我不得不说，这已经超出了常规流程。');
 const r=await battle('b_still');f.ch3done=1;f.b_still=r.settled.length?2:1;WLD.enter('archive',S.x,S.y,'u');WLD.ents.push({id:'stmp',x:690,y:205,img:'e_still',h:165});
 await say('still',0,'您的心跳很吵。我坐在那头都听得见，咚，咚，咚。我已经很多年没有被什么声音打扰过了。');await M(0,'那您愿意签字吗？');await say('still',0,'我无权签这个字。第三位见证人必须全程在场。您每一次倒下，它都在。');await M(2,'有这么一位？是谁啊？');
 await say('still',0,'您每放弃一次，它就替您躺在那里。现在它还在九号公路上，就在您今晚倒下的地方。只要它肯签字，您的档案就可以改，当然，这要看它愿不愿意。');await Gr(1,'局长，那我的辞职……');await say('still',0,'批准。格蕾丝，您是我见过最不合格的办事员。……请不要改。');give('flytrap');await narr('得到冰箱贴「捕蝇纸」。\n天快亮了。回旅馆前台找玛吉，准备签最后一个字吧。');await go('motel',1200,250,'d')}
async function truck(){const f=Fl();await narr('一辆十八轮停在路肩上，引擎没有熄，车灯直直地照着前面空荡荡的路面。');const c=await choose(['走到车灯前面去','悄悄离开'],{title:'这是全游戏最强的对手，可以准备好了再来。',cancel:1});if(c)return;await say('truck',0,'是你！不对，不是你，你怎么会站着！我、我刚才在路上——！');const r=await battle('b_truck');f.truckdone=1;f.g_truck=r.settled.length?1:0;await say('truck',0,'你没事。那我就……那我就去送货了。你以后过马路，千万先看看有没有车啊。');S.coins+=0;give('dice');await narr('卡车小心地按了一声喇叭，慢慢开进了雾里。');}
// ── 终章 ──
async function dawn(){const f=Fl();await say('madge',0,'去吧。鞋带系好，路滑。');await fadeOut(.8);Snd.play(null,1);f.ch4=1;WLD.enter('dawn',90,470,'s');for(const k of S.party)S.hp[k]=stat(k).hp;autosave();await wait(.5);await fadeIn(1.2);await narr('雨停了。你沿着公路往前走，天边有一道很细的光。\n你躺下的那个地方，有人还躺在那里。')}
async function late(){const f=Fl();if(!f.late1){f.late1=1;await say('late',0,'你回来了。来，我给你留了位置，地上我都躺暖了。');await M(2,'你是……我？');await say('late',0,'你每次一闭上眼睛，就换成我了。老师叫你名字那回是我，电话响的时候也是我。你走开了，我就替你躺着。');await M(4,'我都不知道你一直在。');await say('late',0,'没关系。我什么都不介意，这就是我的好处。');
  await say('late',0,'你今晚累坏了吧？又是演戏，又是说再见，还顶撞了局长，多吓人啊。躺下，剩下的我来，跟以前一样。');await M(0,'我是来请你签字的。');await say('late',0,'签了字，我就没有地方去了，你也再没有地方躲了。你真的想好了吗？以后每一次电话响，你都得自己接。');await Fk(4,'莫克西，我们在这儿。');await say('late',0,'他们会走的。那只蛾子，天一亮就走。到时候你会来找我的。……不如现在就别起来了。')}
 const r=await battle('b_late');if(r==='rest')return endRest();return finale()}
async function finale(){const f=Fl();WLD.enter('dawn',S.x,S.y,'s');WLD.ents=WLD.ents.filter(e=>e.id!=='late');WLD.ents.push({id:'l2',x:S.x+90,y:S.y,img:'e_late',h:88,ghost:.8});Snd.play('bgm_title',1);
 await say('late',0,'……你一直没有躺下。');await M(0,'有好几次差一点。');await say('late',0,'我看见了。每次你都晃得好厉害，像刚学会走路的小鹿，你的那位鹿头朋友在后面唱歌，跑调跑得好远。');await M(3,'你其实都听见了嘛。');
 const c=await choose(['抱住它','“谢谢你替我躺了这么久。”','躺在它旁边']);if(c===2){await narr('你在它旁边躺了下来，睁着眼睛。云正在散开，露出一小块很淡很淡的蓝色。');await say('late',0,'躺了这么久，我一次都没睁开过眼睛。上面一直都有这个吗？');await M(3,'嗯。看完了我们就起来。')}else if(c===1){await M(4,'谢谢你。那些时候我真的撑不住，是你替我撑的。现在换我站一会儿吧，你也该歇歇了。');await say('late',0,'……从来没有人叫我歇歇。')}else{await narr('它轻得出乎你的意料，身上凉凉的。你抱了一会儿，它的肩膀慢慢放了下来。');await say('late',0,'好暖和。活着这么暖和，你怎么从来不告诉我。');await M(0,'我也是今天晚上才知道的。')}
 await say('late',0,'笔给我吧。“事迹”……你想让我写什么？');const w=await choose(['“写我害怕了一晚上，还是来了。”','“写我交到了朋友。”','“空着吧，我自己慢慢填。”']);f.deed=w;sfx('stamp');S.sign=3;await narr(['它写得很慢：“此人害怕了一整晚，还是来了。”','它写得很慢：“此人交到了朋友。”写完，它看了你身后的几个人一眼。','它想了想，在那一栏里只画了一颗小小的心，把剩下的地方都留给了你。'][w]);
 await say('late',0,'以后要是实在撑不住，偶尔躺一躺也没关系的。躺完记得起来就行。');await tween(1.2,k=>{const e=WLD.ents.find(e=>e.id==='l2');if(e){e.ghost=.8*(1-k)||.01;e.y=S.y-k*30}});sfx('settle');WLD.ents=WLD.ents.filter(e=>e.id!=='l2');await narr('耳朵上的标签自己松开了。风把它吹到公路中间，翻了几下，不见了。');return endDawn()}
async function endDawn(){const f=Fl(),full=f.w_film&&f.w_plush&&f.w_dance;f.w_sun=1;f.end='dawn';await fadeOut(1,'#ffd9a8');Eng.scene=new Pic('cg_dawn');Snd.play('bgm_late',2);await fadeIn(1.6);
 await Bk(0,'快来，车顶上视野最好。推我一把，推我一把，别让我背对着太阳。');await Gr(3,'按规定，日出时分我应该在打卡。……这个颜色，手册里没有写过。');await Fk(1,'出来了，出来了，你们看！');
 if(full){await Fk(1,'电影演过了，土豆抱过了，舞也跳过了，现在这个，也看见了。');await Fk(0,'莫克西，我的清单做完了！');}else await Fk(0,'清单上还有几样没做完。没关系，莫克西，剩下的归你了，你要替我做完，然后讲给别人听。');
 await M(4,'弗莉克，你的翅膀……');await fadeOut(.8,'#fff3c8');Eng.scene=new Pic('cg_flick');await fadeIn(1.4);await Fk(4,'嗯，我知道，我感觉到了，痒痒的。');await M(4,'我不想……我现在好想躺下。');await Fk(0,'可是你没有躺。你看着我呢。');await Fk(1,'你知道吗，刚才放奥森先生那个结局的时候，我偷偷闭上了眼睛，舍不得看。早知道结局这么亮，我就睁开了！');
 await M(4,'再见，弗莉克。');await Fk(4,full?'再见！土豆留给你，它怕黑，睡觉的时候给它留盏灯！':'再见！下次聚会，要在薯片还多的时候出来！');await wait(.4);sfx('settle');await tween(2.2,k=>{Eng.fadeC='#fff8e0';Eng.fadeV=k});await wait(.8);
 Eng.scene=new Pic('cg_dawn');Eng.fadeC='#07040f';await fadeOut(.01);Eng.scene={draw(){g.fillStyle='#07040f';g.fillRect(0,0,W,H)},update(){}};await fadeIn(.6);
 await narr('格蕾丝后来自己写了一本手册，第一页只有一句话：“先摸摸脉搏，再说别的。”');await narr('巴克终于承认，他确实是死了。他把这件事写成了一首歌，成了他这辈子最红的一首。');const n=guestN();
 await narr(n>=12?'末路旅馆门口的牌子换成了“客满”。玛吉说，那天早上的走廊里，光是互道早安就花了大半个钟头。':n>=6?'末路旅馆的走廊里，晚上总有人说话。玛吉说，照这样下去，那块牌子很快就要换了。':'末路旅馆还有很多空房。玛吉说不着急，她一直都在。');
 if(f.g_truck)await narr('那辆十八轮把一整车草坪火烈鸟送到了地方。据说有一只，一直摆在驾驶座旁边。');
 await narr('莫克西走回家的时候，天已经大亮了。门一打开，屋里的电话正在响。');sfx('ring');await wait(.6);await narr('莫克西的腿软了一下，爪子抬起来，在半空停了好一会儿，才又往前伸了一点。');await M(0,'……喂？');await M(3,'我在。你说吧，我听着呢。');return credits('退房')}
async function endDesk(){Fl().end='desk';await fadeOut(1);Eng.scene=new Pic('cg_desk');Snd.play('bgm_motel',1);await fadeIn(1.2);await narr('日出的时候，证明书生效了。你站在柜台后面，正在教旋转木马怎么填登记表，根本没有注意到。');await say('madge',0,'亲爱的，窗帘要不要拉上？');await M(3,'留一条缝吧，弗莉克想看。');await Fk(1,'看见了！虽然是从窗户里看的，也算！');
 await narr('那天早上，弗莉克化成了一小片光，落在点唱机上。从那以后，它每天都会自己放一首跳舞的歌。');await Gr(0,'我来应聘。上一家单位没有给我写推荐信，不过我会盖章。');await Bk(0,'大厅里正好缺个驻唱。墙上那位我也认识，他当年给我弹过贝斯。');
 await narr('路过九号公路的人，偶尔会看见一块粉红色的招牌。要是你正好累了，进去的时候，会有一只负鼠抬起头来看你。');await M(3,'欢迎光临末路旅馆。单人间，双人间，还是先坐下来说说话？');return credits('客满')}
async function endRest(){Fl().end='rest';await fadeOut(1.2);Eng.scene=new Pic('bb_dawn');Snd.play('bgm_title',2);await fadeIn(1.5);await narr('你躺了下来。地上真的是暖的。');await say('late',0,'这就对了。睡吧，电话响了我会替你听着。');await narr('有人在很远的地方喊你的名字，喊了很久。后来天亮了，阳光落在公路上，照着两个并排躺着的影子。');
 await narr('你其实听见了。你想，等一下就起来，再等一下。');const c=await choose(['就这样吧','……起来'],{});if(c===1){sfx('revive');Eng.flash=1;await M(1,'不行，我得起来，他们还在等我！');loadGame('auto');toast('你重新站了起来');throw'reload'}return credits('安息')}
async function credits(name){const f=Fl(),ends=store.get('possum_ends')||[];if(!ends.includes(name)){ends.push(name);store.set('possum_ends',ends)}await fadeOut(.8);const st=fmtT(S.time),L=[['结局',name],['',''],['《末路旅馆》','LAST STOP MOTEL'],['',''],['游玩时间',st],['住进旅馆的客人',guestN()+' 位'],['装死的总时长',Math.round((f.pdT||0))+' 秒'],['已见过的结局',ends.length+' / 3'],['',''],['故事、程序、关卡','Claude'],['图像与音乐','由 Astrocade 生成'],['点阵字体','缝合像素字体（OFL 许可）'],['',''],['谢谢你站着看到这里。','']];S.noSave=true;
 const sc={t:0,draw(){g.fillStyle='#07040f';g.fillRect(0,0,W,H);const im=IMG[f.end==='desk'?'cg_desk':f.end==='rest'?'bb_dawn':'cg_dawn'];g.globalAlpha=.35;g.drawImage(im,0,0,W,H);g.globalAlpha=1;L.forEach((l,i)=>{const y=H+40+i*52-this.t*46,q=Math.max(y,0);if(i===L.length-1){T(l[0],W/2,Math.max(y,H/2),{a:'center',s:36,c:C.gold});return}if(l[1]){T(l[0],W/2-20,y,{a:'right',c:C.dim});T(l[1],W/2+20,y)}})},update(dt){this.t+=dt*(held('a')||held('b')?4:1)}};
 Eng.over.length=0;Eng.scene=sc;await fadeIn(.8);await until(()=>sc.t>24);await until(()=>hit('a'));toTitle();throw'reload'}
// ── 首领战脚本 ──
FIGHTS.f_cone.intro=async B=>{await narr('战斗开始了。先选「攻击」，指针走到粉色区域时按下 Z，伤害最高。\n也可以选「交谈」，听听对方放不下什么。')};
FIGHTS.f_cone.turn=async B=>{if(B.turn===1&&!Fl().t1){Fl().t1=1}else if(B.turn===2&&!Fl().t2){Fl().t2=1;await narr('刚才对方出招时，你可以移动躲避，也可以按住 X 装死，让白色弹幕穿过身体。装死会消耗胆量，贴着弹幕擦过去、完美出手和防守都能攒胆量。')}else if(B.turn===3&&!Fl().t3){Fl().t3=1;await narr('在白色弹幕快要打中的一瞬间装死，对方会以为自己真的闯了祸。攒满三枚标签，你就能突然跳起来，把所有敌人吓得不轻。')}};
FIGHTS.f_lug.intro=FIGHTS.f_road3.intro=null;
FIGHTS.f_pop.intro=async()=>{if(!Fl().t4){Fl().t4=1;await narr('弹幕中出现的金色照片是对方的记忆，交谈之后会变多。在没有装死的状态下碰到它，可以增加「了结」进度。')}};
FIGHTS.f_ext.intro=async()=>{if(!Fl().t5){Fl().t5=1;await narr('注意，绿色弹幕只对装死的人有效。看到绿色就站起来，跑动着穿过去。')}};
FIGHTS.b_late.intro=async B=>{await say('late',0,'别紧张。你只要闭上眼睛就行，你最会这个了。')};
FIGHTS.b_late.turn=async B=>{const e=B.E[0],p=e.hp/e.mhp,q=e.set;if(e.phase<1&&(p<.68||q>=40)){e.phase=1;e.pat=2;Eng.flash=.6;await say('late',0,'你为什么还站着？你的腿在抖，我看得见。');await M(1,'是在抖，抖得厉害。没事，我还撑得住。');await narr('绿色的百合开始落下来。它们只会落在躺着的人身上。')}
 else if(e.phase<2&&(p<.36||q>=75)){e.phase=2;e.pat=0;B.noDead=true;Eng.flash=.8;await say('late',0,'别丢下我一个人。求你了。你走了，就再也没有人需要我了。');await narr('你的膝盖弯了一下，又直了起来。\n你不想再装死了。');await Gr(2,'我作证，当事人站着！');await Bk(1,'我只是——在休息——可是你没有——');await Fk(1,'莫克西，看前面！天要亮了！');for(const k of S.party)S.hp[k]=stat(k).hp;B.nerve=100;sfx('heal');B.P.forEach(x=>B.pop(x.x,x.y-120,'♥',C.pink,34));B.song=3}};
FIGHTS.b_late.after=async B=>{const e=B.E[0];if((e.hp<=1||e.set>=100)&&e.phase>=2){e.done=true;e.alive=false;e.out='settled';Eng.flash=1;sfx('settle');await tween(1.2,k=>{e.gold=k*.8});}else if((e.hp<=1||e.set>=100)){e.hp=Math.max(e.hp,2)}};
FIGHTS.b_late.end=FIGHTS.b_late.after;
FIGHTS.b_orson.intro=async()=>{await Fk(1,'注意看！白光亮起来的时候，他要拍尸体，全场都得躺下！')};
FIGHTS.b_lucky.intro=async()=>{await Bk(0,'银色的爪子抓会动的，绿色的爪子专挑躺着的。小家伙，你可得看清楚了再躺。')};
FIGHTS.b_still.intro=async()=>{await Gr(5,'局长的绿色羽毛只收不会动的东西。请您无论如何，不要在绿色里面躺下！')};
// ───────── 地图上的东西 ─────────
const N=t=>async()=>{await narr(typeof t==='function'?t():t)};
const pk=(id,k,line)=>({id,if:()=>!Fl()['p_'+id],label:'捡起来',act:async()=>{Fl()['p_'+id]=1;give(k);await narr(line+`\n得到${MAGS[k]?'冰箱贴':''}「${(MAGS[k]||ITEMS[k]).n}」。`+(MAGS[k]?'可以在菜单里贴上或取下。':''))}});
const coinbag=(id,x,y,n,line)=>({id,x,y,if:()=>!Fl()['p_'+id],label:'看看',act:async()=>{Fl()['p_'+id]=1;S.coins+=n;sfx('coin');await narr(line+`\n得到 ${n} 枚硬币。`)}});
const F1=(id,x,y,k,foe,o={})=>({id,x,y,img:'e_'+k,foe,h:o.h||undefined,...o});
const GUEST={cone:[640,430,'这个停车场没有划线，我在帮忙。你放心，这回是有人请我来的。',['coin',15]],luggage:[930,262,'我有房间了，钥匙是我自己拿的！我把贴纸都贴在了门上。',['soda',2]],popcorn:[540,560,'小卖部的小鬼来看过我，还带了黄油。我们正在考虑合作。',['popcorn',1]],speaker:[1010,300,'……晚上好。我正在练习小声说话，你听，这样行不行？',['coffee',2]],extra:[1060,400,'我把拉链修好了，可是又穿回去了。这回是我自己想穿的。',['mag','tape']],balloon:[760,470,'吱！……不好意思，这是高兴的意思。她们给我系了一条围巾！',['hotdog',2]],horse:[930,640,'我今天走了一条直线，走到路边，又走回来。明天我打算拐个弯。',['mag','jackalope']],ducks:[700,640,'本人已办理入住，三张床，嘎。我是说，一张床，我睡相不好。',['coin',40]],shredder:[1080,560,'我在学着把信拼回去。玛吉给了我一整盒胶带，这是我收到过最好的礼物。',['salts',2]],cubicle:[420,640,'我请了一天假，想了想，又多请了一天，居然没有人拦我！',['coffee',3]],ticket:[790,560,'今天有人叫了我的号，叫我去吃早饭。我把号码条裱起来了。',['pie',1]],cabinet:[560,350,'我给每位客人都建了档案，只写优点。你的那份最厚，不过你放心，这回里头全是好话。',['mag','piecup']]};
const guestEnts=Object.entries(GUEST).map(([k,[x,y,t,gf]])=>({id:'gu_'+k,x,y,img:'e_'+k,h:k==='cabinet'||k==='horse'?86:72,solid:24,label:'聊聊',if:()=>Fl()['g_'+k],mark:()=>!Fl()['gg_'+k],pd:async()=>{await say(k,0,pick(['你又来这一套！第一次我还真吓了一跳。','需要我帮你叫玛吉吗？……哦，你在装。装得真好。']))},act:async()=>{await say(k,0,t);if(!Fl()['gg_'+k]){Fl()['gg_'+k]=1;const[q,n]=gf;if(q==='coin'){S.coins+=n;sfx('coin');toast(`得到 ${n} 枚硬币`)}else if(q==='mag'){if(S.mags.includes(n)){S.coins+=40;sfx('coin');toast('得到 40 枚硬币')}else{give(n);toast(`得到冰箱贴「${MAGS[n].n}」`)}}else{S.items[q]=(S.items[q]||0)+n;sfx('item');toast(`得到${ITEMS[q].n} ×${n}`)}}}}));
const ENTS={
 road:[F1('r1',610,470,'cone','f_cone',{h:72,pre:async()=>{await say('cone',0,'站住！前方施工！没有许可证，谁都不许过！');await M(0,'这条路上……好像没有在施工。');await say('cone',0,'那是因为我守得好！')}}),F1('r2',1200,470,'luggage','f_lug',{if:()=>Fl().grace,pre:async()=>{await say('luggage',0,'是你吗？你是来接我的吗？你迟到了好久好久！');await Gr(5,'请您退后。无主行李有时会过度热情。')}}),F1('r3',1240,650,'luggage','f_road3',{if:()=>Fl().grace}),F1('r4',300,655,'cone','f_road4',{h:72,if:()=>Fl().madge1}),
  {id:'phone',x:928,y:352,label:'电话',r:90,act:phone,mark:()=>1},{x:1205,y:356,label:'广告牌',act:N('“超级棒热狗，前方不远，马上就到。”\n热狗的笑容非常灿烂，看得出来它对自己的处境一无所知。')},{x:52,y:352,act:N('路灯底下刻着一行小字：“某某到此一游，本来还想去更远的地方。”')},{x:380,y:330,act:N(()=>Fl().madge1?'林子里有个高大的影子，发现你在看它，立刻躺下来，装成一截木头。你决定尊重它。':'雾里的树一棵挨着一棵，再往里就看不清了。')},
  {x:855,y:372,act:N('路边堆着几只旧箱子，没有嘴，也不会说话。你松了一口气，又有点失望。'),if:()=>Fl().grace,hid:1},{...pk('m_route','route','草丛里有一枚掉了漆的公路盾牌。'),x:60,y:668},coinbag('c_r1',1040,665,12,'护栏后面有一只小布袋，写着“给下一个走到这里的人”。'),
  {id:'xe',zone:[1358,340,18,360],act:async()=>{if(!Fl().grace){S.x-=26;await narr('电话还在响。你走出去几步，又被铃声拽了回来。');return}await go('motel',60,870,'s')}},{id:'xw',zone:[0,300,12,400],act:async()=>{if(!Fl().madge1){S.x+=26;await narr('西边的雾浓得像一堵墙，还是先去旅馆登记吧。');return}await go('drivein',690,735,'u')}},
  {id:'truck',x:150,y:470,img:'e_truck',h:170,label:'十八轮',r:130,solid:60,if:()=>Fl().ch3done&&!Fl().truckdone,act:truck,mark:()=>1}],
 dawn:[{id:'late',x:820,y:470,img:'e_late',h:104,label:'走近',r:120,act:late,mark:()=>1},{id:'xw',zone:[0,300,12,400],act:async()=>{S.x+=26;await narr('来的路已经看不清了。')}},{id:'xe',zone:[1358,340,18,360],act:async()=>{S.x-=26;await narr('再往前走，天就要亮了，可是你还有一个字没签。')}}],
 motel:[{id:'office',x:500,y:246,label:'进前台',act:()=>go('office',690,560,'u'),mark:()=>!Fl().madge1||(Fl().ch1done&&!Fl().ch1rep)||(Fl().ch2done&&!Fl().ch2rep)||Fl().ch3done},{id:'vin',x:612,y:246,label:'文尼的贩卖机',act:vinnie,pd:async()=>{await say('vinnie',0,'哎哟！别死在我门口啊朋友，影响生意！……死了也能投币的，投币口在左边。')}},{id:'ice',x:690,y:246,label:'制冰机',act:restAt('motel','制冰机嗡嗡地响。你把手放上去，意外地觉得暖和。它好像很高兴有人来。')},
  {id:'r104',x:1200,y:238,label:'最里面的房间',act:room104,mark:()=>Fl().ch2rep&&!Fl().inlobby},{x:780,y:238,label:'敲门',act:N('里面有人说：“没人！”\n过了一会儿又补充：“真的没人！”')},{x:1040,y:250,label:'敲门',act:N('门缝里塞出来一张纸条：“我在练习出门，请不要催我，谢谢。”'),if:()=>!Fl().g_speaker},{x:1138,y:240,label:'敲门',act:N('里头的电视一直在放天气预报，说明天是晴天，说了好几年了。')},
  {id:'frog',x:862,y:252,img:'n_frog',h:66,label:'老太太',act:frog,mark:()=>!Fl().frog1||(!Fl().frog2&&Fl().g_luggage),pd:async()=>{await say('frog',0,'哎呀，这孩子睡着了。……我给你盖条围巾，你睡你的。')}},{id:'jan',x:500,y:700,img:'n_janitor',h:88,label:'清洁工',act:janitor,pd:async()=>{await say('janitor',0,'又来一个。小兄弟，地上湿，要死也上那边找块干的地方。')}},
  {x:225,y:505,label:'霓虹招牌',act:N(()=>guestN()>=12?'牌子换成了“客满”。换牌子的人把每个字都擦了一遍。':'粉红色的霓虹灯写着：“房间干净，价格低廉，尚有空房。”\n“尚有空房”那一行，看起来有点寂寞。')},{x:400,y:348,label:'绿色轿车',act:N('后座上整整齐齐地放着一套西装和一束干花，像是有人本来要去赴约，在停车场里犹豫到了现在。')},{x:1250,y:488,label:'粉色轿车',act:N('挡风玻璃上夹满了罚单，最早的一张已经看不清年份了。最上面那张写着：“算了，您停着吧。”')},
  {...pk('m_flam','flamingo','你把爪子伸进铁丝网，够到了一只塑料火烈鸟的底座，上面粘着一枚冰箱贴。火烈鸟没有意见。'),x:1165,y:585},coinbag('c_m1',300,700,18,'水坑里泡着几枚硬币，许愿的人大概把停车场当成了喷泉。你替他们把愿望留在了水里，把硬币捡了起来。'),
  {id:'xw',zone:[0,775,14,165],act:()=>go('road',1330,460,'s')},{id:'xe',zone:[1656,885,16,55],act:async()=>{if(!Fl().ch1rep){S.x-=26;await narr(Fl().ch1done?'先把奥森的签字拿给玛吉看吧。':'东边隐约能听见走调的手风琴声。还是先去西边的汽车影院，找那位奥森导演吧。');return}await go('fair',680,730,'u')}},...guestEnts],
 office:[{id:'madge',x:640,y:336,img:'n_madge',h:150,label:'玛吉',r:165,act:madge,mark:()=>!Fl().madge1||(Fl().ch1done&&!Fl().ch1rep)||(Fl().ch2done&&!Fl().ch2rep)||Fl().ch3done,pd:async()=>{await say('madge',0,'躺在地毯上的，房费打八折。……逗你的，亲爱的，起来吧，那块地毯我自己都不敢躺。')}},{x:330,y:446,label:'点唱机',r:80,act:jukebox,mark:()=>has('flick')&&!Fl().w_dance},{x:215,y:492,label:'明信片',act:N('架子上全是没有寄出去的明信片。你随手抽了一张，上面写着：“这里很好，就是有点想你。”没有写地址。')},
  {x:810,y:418,label:'墙上的鹿头',act:async()=>{await narr('墙上挂着一个鹿头，表情很平静。');if(has('buck')){await Bk(0,'哟，老搭档！他以前给我弹贝斯，话少，稳当。');await narr('墙上的鹿头没有说话，看起来确实很稳当。')}}},{x:930,y:425,label:'柜台电话',act:N(()=>Fl().ch3done?'电话没有响。你看着它，忽然有点希望它响。':'柜台上的电话响了一声，停了。你发现自己已经蹲到了柜台后面。')},{x:1130,y:515,label:'盆栽',act:N('标签上写着：“塑料植物，请勿浇水。”土是湿的，叶子也比上次长了一点。')},
  {id:'xo',zone:[630,612,115,40],act:()=>go('motel',500,262,'d')}],
 drivein:[{id:'flick',x:300,y:365,walkSpr:'flick',face:'d',label:'放映员',if:()=>!Fl().flick,act:flick1,mark:()=>1,pd:async()=>{await Fk(2,'你怎么了？你怎么了！……哦！是在演戏！演得真好，再来一遍！')}},{id:'teen',x:1075,y:408,img:'n_teen',h:84,float:1,ghost:.85,label:'爆米花店员',if:()=>Fl().flick,act:teen,mark:()=>!Fl().teen||(!Fl().pass&&S.done.d2),pd:async()=>{await say('teen',0,'哦。你死了。……我也死了，没什么大不了的。')}},
  F1('d1',640,440,'popcorn','f_pop',{if:()=>Fl().flick}),F1('d2',960,425,'popcorn','f_pop2',{if:()=>Fl().flick,pre:async()=>{await say('popcorn',0,'退后，凡人！我们不是零食，我们是艺术！');await say('popcorn',0,'对！艺术！你要不要尝一口？——不许尝！')}}),F1('d3',240,440,'speaker','f_spk',{if:()=>Fl().flick}),F1('d4',640,575,'speaker','f_spk2',{if:()=>Fl().ch1done}),F1('d5',860,570,'extra','f_ext',{if:()=>Fl().flick}),F1('d6',560,300,'extra','f_ext2',{if:()=>Fl().flick,pre:async()=>{await say('extra',0,'站住，吼！导演说了，没有通告的人不能靠近银幕。……请问你们有通告吗？我也没有。')}}),
  {id:'heal',x:1215,y:432,label:'汽水机',act:restAt('drivein','这台汽水机跟旅馆的制冰机是老朋友，两边的冰块总能通上话。')},{id:'door',x:690,y:238,label:'银幕底下的小门',act:setIn,mark:()=>Fl().pass&&!Fl().ch1done},{x:235,y:368,label:'放映室',act:N(()=>has('flick')?'墙上用铅笔画着许多小格子，一格一盘胶片。最后一格旁边写着：“够了！出去！”':'门上贴着排片表，每天晚上先放几部老片子，压轴的永远是《月球来的沼泽怪物》。')},
  {x:470,y:415,label:'绿色轿车',act:N('车里坐着一对透明的情侣，正为要不要等到结局小声争论，手一直牵着。')},{x:900,y:425,label:'橙色轿车',act:N('一个半透明的男人睡在方向盘上。仪表盘上贴着纸条：“演到结局请叫醒我。”')},{x:275,y:565,label:'敞篷车',act:N('后备箱里塞满了想逃票的鬼魂，挤得只剩下眼睛。它们请你小声一点。')},{x:1020,y:535,label:'粉色轿车',act:N(()=>Fl().ch1done?'座位空了，车窗上留着一行用手指写的字：“真好看，谢谢。”':'车窗上全是雾，有人在里面画了一个笑脸，又擦掉，又画了一个。')},{...pk('m_dice','dice','后视镜上挂着一对绒毛骰子，底下吊着一枚同款的冰箱贴。车主从车窗里伸出手，示意你拿走。'),x:748,y:562},coinbag('c_d1',160,585,20,'栅栏底下有一只爆米花桶，里面攒着别人找零时掉下的硬币。'),
  {id:'xs',zone:[575,752,230,16],act:()=>go('road',34,460,'s')}],
 set:[{id:'orson',x:640,y:450,img:'e_orson',h:170,float:1,label:'导演奥森',r:120,act:orson,mark:()=>!Fl().ch1done,pd:async()=>{await say('orson',0,'完美！别动！……可惜没开机。你下次死之前，能不能先跟我说一声？')}},{x:760,y:412,label:'道具棺材',act:N('棺材里垫着厚厚的软垫，边上放着靠枕和一本翻旧了的小说。看来有人经常来睡午觉。')},{x:560,y:408,label:'纸板墓碑',act:N('墓碑上写着：“此处长眠着一位配角，他的台词被剪掉了。”')},{x:1060,y:485,label:'微缩城市',act:N('纸板做的城市，窗户里都点着小灯。凑近了看，每扇窗后面都画了一个人，没有一个画得敷衍。')},{x:470,y:470,label:'导演椅',act:N('椅背上绣着“奥森·贝尔”，扶手磨得发亮。椅子底下压着一沓纸，写的全是“结局（暂定）”。')},coinbag('c_s1',300,600,22,'幕布后面藏着一只存钱罐，贴着标签：“杀青宴专用”。奥森摆摆手，让你拿去。'),{id:'xs',zone:[630,655,120,40],act:()=>go('drivein',690,262,'d')}],
 fair:[{id:'buck',x:690,y:600,walkSpr:'buck',face:'d',label:'会唱歌的鹿头',if:()=>!Fl().buck,act:buck1,mark:()=>1,pd:async()=>{await Bk(0,'哎，这位朋友也在休息。懂行，懂行。')}},F1('a1',420,540,'balloon','f_bal',{if:()=>Fl().buck,post:()=>ticket()}),F1('a2',930,430,'horse','f_horse',{h:104,if:()=>Fl().buck,post:()=>ticket(),pre:async()=>{await say('horse',0,'借过借过！我这一圈马上就跑完了，跑完就下班！');await Bk(0,'伙计，你这话我上一圈就听你说过。')}}),F1('a3',1040,570,'ducks','f_duck',{h:96,if:()=>Fl().buck,post:()=>ticket(),pre:async()=>{await say('ducks',0,'站住。本人是一名成年男子，正在……巡逻。嘎。');await Gr(5,'先生，您的胡子贴在了第二颗头上。')}}),F1('a4',560,460,'balloon','f_fair4',{if:()=>Fl().buck,post:()=>ticket()}),F1('a5',300,590,'ducks','f_fair5',{h:96,if:()=>Fl().ch2done,post:()=>ticket()}),
  {id:'claw',x:475,y:392,label:'抓娃娃摊',act:claw,mark:()=>has('flick')&&!Fl().w_plush},{x:352,y:466,label:'套圈摊',act:N('奖品架上只剩一只花瓶，花瓶上套着一个圈。看来最后一位客人赢了，却没舍得把它拿走。')},{x:230,y:570,label:'算命摊',act:async()=>{await narr('桌上的水晶球亮了一下，传出一个很没把握的声音：');await say('win',0,'我看见……你会遇到一个人。或者一只动物。也可能是一扇门。总之，记得打招呼。')}},{id:'heal',x:1140,y:480,label:'热可可摊',act:restAt('fair','没有人看摊，热可可却一直是热的。杯子上写着：“喝完请把杯子和心事一起留下。”')},{x:723,y:408,label:'旋转木马',act:N(()=>Fl().g_horse?'木马少了一匹。空出来的那个位置上，有人放了一张写着“旅行中”的牌子。':'木马转得很慢，音乐比木马还慢，两边都在等对方先停下来。')},
  {...pk('i_hay','hotdog','干草堆里插着一根热狗，还是热的。你决定不去想这件事。'),x:1085,y:432},coinbag('c_f1',860,590,25,'栅栏边散落着一地硬币，像是谁跑得太急，没有回头。'),
  {id:'tent',x:1055,y:326,label:'游戏厅帐篷',act:async()=>{const f=Fl();if((f.tk||0)<3&&!f.tkUsed){await narr('帐篷口的牌子上写着：“凭三张奖券入场。入场之后，概不退场。”\n集市上的家伙们手里应该有奖券，抓娃娃摊也能碰碰运气。');return}if(!f.tkUsed){f.tkUsed=1;await narr('你把三张奖券投进箱子。帐篷里的灯一盏一盏亮了起来，门帘自己掀开了一角。')}await go('arcade',690,560,'u')},mark:()=>(Fl().tk||0)>=3&&!Fl().ch2done},{id:'xs',zone:[575,752,210,16],act:()=>go('motel',1625,912,'s')}],
 arcade:[{id:'lucky',x:690,y:420,img:'e_lucky',h:215,label:'幸运星',r:140,solid:70,act:lucky,mark:()=>!Fl().ch2done,pd:async()=>{await say('lucky',0,'你怎么不动了？你是不是困了？要不要我把你放到娃娃上面去，那边软！')}},{x:180,y:600,label:'街机',act:N('屏幕上写着：“游戏结束。继续？”\n倒计时停在最后一秒，一直没有往下走。')},{x:1120,y:600,label:'弹珠台',act:N('最高分那一栏，名字填的是“别走啊”。你想了想，把球推了回去。')},{x:400,y:485,label:'兑奖柜台',act:N('柜台里摆着奖品，每一件上面都贴着小纸条：“留给下次再来的人。”')},{...pk('i_salts','salts','地上有一只小瓶子，标签写着：“叫醒玩了太久的客人。”'),x:930,y:470},{id:'xs',zone:[590,596,200,30],act:()=>go('fair',1055,350,'d')}],
 lobby:[F1('l1',560,640,'ticket','f_tic',{h:112,pre:async()=>{await say('ticket',0,'请取号！不取号的人，在本机看来是不存在的！')}}),F1('l2',1080,420,'cubicle','f_cub',{h:112,pre:async()=>{await say('cubicle',0,'你们也是来参加会议的吗？请坐，我们从昨天的议题开始。');await M(0,'昨天的？');await say('cubicle',0,'具体是哪个昨天，还需要再对一下。')}}),
  {id:'jan2',x:900,y:300,img:'n_janitor',h:116,label:'清洁工罗科',act:async()=>{await say('janitor',0,Fl().lift?'上去了？我就说嘛。局长那人不坏，就是太久没跟会喘气的说过话了。':'哟，走正门进来了。要坐电梯？那部电梯是拉遗体的，站着的它不认，你在门口躺一会儿，它保准来得比谁都快。')},pd:async()=>{await say('janitor',0,'别在这儿躺，去电梯门口躺，在这儿躺我还得拖。')}},{id:'heal',x:1010,y:312,label:'饮水机',act:restAt('lobby','饮水机咕咚响了一声。水有股旅馆制冰机的味道，它们果然是通着的。')},{x:655,y:338,label:'取号机',act:kiosk},{x:250,y:425,label:'窗口',act:async()=>{await say('win',0,'您好，本窗口暂停办理。请到旁边的窗口。');await say('win',0,'您好，请到旁边的窗口。');await narr('你站在两个窗口中间，忽然很理解这里为什么有这么多椅子。')}},{x:480,y:470,label:'等候的人',hid:1,if:()=>false,act:N('')},
  {id:'lift',x:1240,y:312,label:'电梯',r:100,act:lift,pdAct:liftDead,mark:()=>1},coinbag('c_l1',330,660,30,'枯掉的盆栽里埋着一把硬币，大概是等得太久的人种下的。'),{...pk('i_cof','coffee','椅子底下有一杯还冒着热气的咖啡，杯子上写着：“给夜班的你。”'),x:1160,y:640},{id:'xs',zone:[720,630,210,14],act:()=>go('motel',1200,256,'d')}],
 archive:[F1('v1',690,560,'shredder','f_shr',{h:98}),F1('v2',420,385,'cabinet','f_cab',{h:112,pre:async()=>{await say('cabinet',0,'谁在动抽屉？没人动？那为什么没人动？');}}),F1('v3',900,385,'shredder','f_dept5',{h:98}),F1('v4',690,285,'cabinet','f_dept6',{h:112}),{id:'copier',x:695,y:452,label:'复印机',act:copier,mark:()=>!Fl().copier},{id:'bdoor',x:690,y:190,label:'局长办公室',act:bossDoor,mark:()=>Fl().copier&&!Fl().ch3done},{id:'heal',x:640,y:626,label:'茶水间',r:60,act:restAt('archive','角落里有一只小冰箱，门上贴着：“请勿拿取他人的午餐和遗憾。”冰格里的冰块冲你晃了晃。')},
  {x:480,y:372,label:'工位',act:N('屏幕上开着一份没写完的文档，标题是《关于我想休息一天的申请》，修改过很多遍，措辞越来越客气。')},{x:930,y:552,label:'工位',act:N('便利贴上写着：“记得吃饭。”笔迹跟旁边签名的笔迹一样，是写给自己的。')},{x:1090,y:290,label:'废纸堆',act:async()=>{await narr('你在废纸堆里翻到一张被驳回的申请，申请人是斯蒂尔韦尔，申请事项是“想养一盆花”。');if(!Fl().paper){Fl().paper=1;await Gr(4,'日期是很久以前了。……他后来再也没有交过别的申请。')}}},coinbag('c_v1',210,600,35,'抽屉里有一只信封，写着“退休以后去海边”。信封很旧，你听见墙角有个声音说，拿去吧，我已经在海边了。'),
  {id:'xs',zone:[270,700,80,18],act:()=>go('lobby',1240,340,'d')}]};
const MAPDRAW={drivein(w){const f=Fl(),x=547,y=30,ww=284,hh=140;g.save();g.beginPath();g.rect(x,y,ww,hh);g.clip();const im=f.ch1done?IMG.cg_dawn:IMG.bb_drivein;if(im){const p=w.t*4%30;g.globalAlpha=.5;g.drawImage(im,x-10-p,y-10,ww+50,hh+34);g.globalAlpha=.9;const o=IMG.e_extra;if(o&&!f.ch1done)g.drawImage(o,x+150+Math.sin(w.t)*26,y+44,60,100);const c=IMG.b_moxie_dead;if(f.w_film&&!f.ch1done)g.drawImage(c,x+50,y+98,70,42)}g.globalAlpha=.08;g.fillStyle='#fff';if(!Opt.calm&&Math.random()<.4)g.fillRect(x,y+rnd(hh),ww,2);g.restore();g.globalAlpha=1;if(f.ch1done)T('全剧终',x+ww/2,y+84,{a:'center',s:36})},
 motel(w){if(guestN()>=12){g.fillStyle='#2a0f22';g.fillRect(116,374,94,18);T('NO VACANCY',163,390,{a:'center',s:20,c:'#ffd0e6',o:0})}}};
