import json
C=json.load(open('/home/claude/game/cards_v2.json'));E=json.load(open('/home/claude/game/enemies.json'))
ids=['bone','rat','pumpkin','deer','spider','heavy','zombie','chain','whelp','mino','flame','necro','puppet','king','doll']
rar=['初始','普通','罕见','稀有'];typ=['攻击','技能','能力']
T=lambda s:s.replace('对全体敌人','对所有敌人').replace('再打一次','再攻击一次').replace('在手里','在手牌中')
cards=[dict(name=c['name'],g='HGL'.index(c['g']),rar=rar.index(c['rar']),typ=typ.index(c['typ']),base=c['base'],up=c['up'],text=T(c['text']),textUp=T(c['textUp'])) for c in C]
for i,e in enumerate(E): e['id']=ids[i]; e.update({k:e[k] for k in e}); e['p']=[{k:v for k,v in a.items() if v or k=='h'} for a in e['p']]; e['p2']=[{k:v for k,v in a.items() if v or k=='h'} for a in e['p2']]
open('/home/claude/game/web/js/data.js','w').write('// 卡牌与敌人数据，由策划数据表生成，与平衡模拟器一致\nexport const CARDS = '+json.dumps(cards,ensure_ascii=False).replace('}, {"name"','},\n {"name"')+';\nexport const ENEMIES = '+json.dumps(E,ensure_ascii=False).replace('}, {"name"','},\n {"name"')+''';
export const HERO = [
 {id:'hanami', name:'花见', role:'输出', front:'下回合获得 2 层剑意', ult:'樱断·三闪', ultText:'对一名敌人造成 8 点伤害 3 次，每段伤害受剑意加成', color:'#ff7fb0'},
 {id:'hizuki', name:'绯月', role:'防御', front:'受到的每段伤害减少 2', ult:'绯红壁垒', ultText:'获得 20 护甲，给予所有敌人 2 回合虚弱', color:'#ff5a4a'},
 {id:'akari', name:'灯里', role:'辅助', front:'下回合额外抽 1 张牌', ult:'万灯齐明', ultText:'抽 2 张牌，获得 2 能量和 6 层灯火，清除虚弱和易伤', color:'#7fb2ff'}];
export const RELICS = [
 ['蓝宝石锤','每场战斗的第一张攻击牌，首段伤害 +8'],['绿色药水瓶','每场战斗胜利后，回复 4 点生命'],['守夜提灯','每场战斗的第一回合，额外抽 2 张牌'],['雪景球','每场战斗开始时，获得 10 护甲'],['发条钥匙','每 4 个回合，获得 1 点额外能量'],['旧八音盒','每回合每更换 3 次前排，对所有敌人造成 3 点伤害'],['樱花结','每场战斗开始时，获得 2 层剑意'],['盾徽','绯月位于前排时，受到的每段伤害额外减少 1'],['灯油壶','回合结束时若灯里位于前排，下回合获得 3 层灯火'],['金缮漆','每场战斗开始时，修复 1 道裂痕。若没有裂痕，获得 8 护甲'],['磨刀石','初始攻击牌的每段伤害 +1'],['旧胶带','终结技所需的聚光减少 2 点'],['价签枪','拾取时获得 80 金币。战斗获得的金币增加 50%'],['姜饼','拾取时，生命上限 +8']];
export const POTIONS = [
 ['火漆弹','对一名敌人造成 18 点伤害',1],['护甲蜡','获得 14 护甲',0],['能量糖','获得 2 能量',0],['抽奖券','抽 3 张牌',0],['修补胶','回复 12 点生命',0]];
export const START_DECK = [0,0,0,1,2,18,19,19,20,36,37,38].map(i => i * 2);
export const ENC = {early:[[0,0],[2],[1,1,1]], mid:[[3],[4],[6],[8],[0,0,1],[2,1]], hard:[[5],[7],[5,1],[6,1],[8,0],[3,1]], elite:[[9],[10],[11,0]], boss:[[12],[13]]};
''')
