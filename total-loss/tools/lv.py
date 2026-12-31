import os
D='/root/tl_game/game/levels/'
def w(n,t): open(D+n+'.txt','w').write(t.strip('\n')+'\n')
w('1-1','''
size 30 17
rect A crash 0 3 9 10
rect B lab 9 0 8 7
rect C hall 9 7 8 6
rect D office 17 0 8 8
rect E lobby 17 8 13 7
rect F storage 25 1 5 7
dry A C .3 .7
door A B .6
glass B C .2 .8
door C E .5
door B D .5
dry D E .1 .3
door D F .5
door F E .5
glass E . .2 .3
car W 8
start A 3 2
at +barrier A 7 8
at +tripod A 6 1
at +spare A 1 0
at +console B 4 0 h
at !bat A 5 5
at m C 4 2 >
at g D 4 3 *
at g E 2 4 >
at m E 6 1 <
at g F 2 2 v
at m E 10 5 %
at !pistol B 5 3
tip A 3 2 2.2 WASD 走路，鼠标瞄准。右键把球棒捡起来。
tip A 7 5 2.4 黄黑条纹的石膏板是空心的。对着它按空格，一头撞过去。
tip C 2 2 2.6 左键挥棒。被撞倒的敌人躺着的时候补一脚，他就起不来了。
tip C 6 3 2.0 屋里有枪手。隔着墙先看清楚，再开门。
tip E 2 2 3.0 子弹打空了就按右键，把枪扔到他脸上。
tip F 2 4 2.6 按住 Shift 可以放慢时间，胶片用完要靠击倒敌人补回来。
''')
w('1-2','''
size 31 18
rect A garage 0 5 7 8
rect B hall 7 7 17 4
rect C lab 7 0 8 7
rect D office 15 0 9 7
rect E server 7 11 7 7
rect F lab 14 11 10 7
rect G office 24 2 7 14
door A B .5
door B C .2
door B D .7
door C D .6
glass B D .05 .55
glass B F .15 .75
door B E .5
dry E F .3 .7
door F G .4
door D G .4
wide B G .5 2
dry C . .3 .5
car W 9
start A 3 2
at !iron A 5 2
at g B 10 1 <
at m C 2 3 %
at h D 5 3 *
at g D 2 1 v
at m E 3 4 ^
at g F 3 2 ^
at m F 7 4 *
at g G 3 3 <
at s G 4 9 *
at m G 2 7 %
at !nail C 5 1
''')
w('1-3','''
size 32 19
rect A garage 0 6 8 8
rect B storage 8 0 9 8
rect C storage 8 8 9 5
rect D storage 8 13 12 6
rect E garage 17 0 9 9
rect F crash 17 9 15 4
rect G storage 20 13 12 6
rect H lab 26 0 6 9
door A C .5
dry B C .2 .5
door B E .4
dry A B .3 .9
wide C F .4 2
door C D .3
dry D G .3 .7
door F G .6
door E F .3
glass E H .2 .8
door H F .5
car W 10
start A 3 2
at !axe A 5 6
at d C 6 1 <
at d C 6 3 <
at m B 5 3 *
at g E 3 4 *
at s E 7 6 v
at d F 9 1 %
at m D 5 3 *
at m D 9 2 <
at h G 4 3 <
at g G 9 2 %
at g H 3 3 v
at d H 3 6 v
at +redbarrel G 6 1
at +redbarrel E 5 3
at !pistol B 2 1
tip A 5 5 2.4 气球狗跑得比你快。站稳了等它扑过来，或者拿东西砸它。
''')
w('1-4','''
size 26 19
boss fender
rect A crash 0 0 26 19 bare
car W 9
start A 4 9
entry A 19 9
entry A 24 1
entry A 24 17
entry A 1 1
at +barrier A 8 4
at +barrier A 8 14
at +barrier A 16 4
at +barrier A 16 14
at +pillar A 12 9
at +tires A 21 2
at +tires A 21 16
at +console A 12 0 h
at +console A 14 0 h
at +rack A 10 0
at +rack A 17 0
at !shotgun A 5 6
at !pistol A 5 12
at !rifle A 12 3
at !pistol A 12 15
at !smg A 20 9
tip A 4 9 3 碰碰车正面挡子弹。引他撞墙，他晕住的时候再动手。
''')
w('2-1','''
size 30 18
rect A lot 0 4 7 11
rect B diner 7 3 14 9
rect C kitchen 7 12 14 6
rect D bath 21 3 5 5
rect E diner 21 8 9 6
rect F storage 21 14 9 4
rect G corridor 26 3 4 5
glass A B .1 .35
door A B .6
glass A B .75 1
wide B C .3 2
door B D .5
wide B E .5 2
door C F .5
door E F .6
door G E .5
door D G .5
glass B . .1 .5
car W 9
start A 3 6
at !pan A 5 8
at g B 3 2 v
at g B 8 5 *
at h B 11 2 <
at m C 4 2 *
at m C 9 3 <
at g D 2 2 <
at s E 5 3 <
at m E 7 1 %
at d F 5 1 <
at g G 1 2 v
at +counter B 5 6
at +counter B 6 6
at +counter B 7 6
at +register B 8 6
at !cleaver C 6 1
tip A 3 6 2.6 平底锅可以把子弹打回去，要看准了再挥。
''')
w('2-2','''
size 34 16
rect A lot 0 10 34 6
rect B motelroom 0 3 6 7
rect C motelroom 6 3 6 7
rect D motelroom 12 3 6 7
rect E motelroom 18 3 6 7
rect F lobby 24 0 10 10
rect G bath 0 0 6 3
rect H bath 6 0 6 3
rect I bath 12 0 12 3
door A B .5
door A C .5
door A D .5
door A E .5
wide A F .5 2
dry B C .4 .7
dry C D .3 .6
dry D E .4 .7
dry E F .55 .8
door B G .5
door C H .5
door D I .2
door E I .8
glass A B .1 .3
glass A D .1 .3
glass A E .7 .9
glass A F .75 1
car W 13
start A 5 2
at !golf A 7 1
at m B 2 2 v
at g C 3 2 v
at m C 4 5 %
at h D 2 2 >
at g E 3 3 *
at g E 4 1 v
at s F 5 3 *
at g F 7 6 <
at m F 2 7 <
at d A 17 2 <
at d A 26 3 <
at g I 6 1 *
at +carpink A 14 3 r
at +carblue A 22 3 r
at !revolver G 3 1
tip A 5 2 3 房间之间只隔着一层石膏板，从隔壁撞进去，他们都盯着门呢。
''')
w('2-3','''
size 34 20
rect A lot 0 0 24 20
rect B store 24 4 10 12
rect C office 24 0 10 4
rect D garage 24 16 10 4
glass A B .1 .4
wide A B .55 2
glass A B .7 .95
door B C .3
door B D .6
door A D .5
car W 10
start A 4 10
at !iron A 5 7
at +carred A 8 3
at +caryellow A 11 3
at +carblue A 14 3
at +carpink A 17 3
at +carblue A 8 16
at +carred A 11 16
at +caryellow A 14 16
at +carpink A 17 16
at +statue A 12 10
at g A 9 9 *
at m A 13 7 %
at s A 16 9 <
at d A 19 6 %
at d A 19 13 %
at h A 20 10 <
at j A 10 13
at j A 14 6
at j A 21 3
at g B 3 5 <
at r B 6 8 *
at m B 5 2 %
at g C 5 1 v
at m D 6 2 <
at g D 3 1 ^
at !pistol A 6 14
tip A 6 9 3 弹簧盒子会炸。把人引过去，比自己动手省事。
''')
w('2-4','''
size 26 18
boss skip
rect A lot 0 0 26 18 bare
car W 9
start A 4 9
entry A 19 9
entry A 24 1
entry A 24 16
entry A 12 1
at +caryellow A 9 3
at +carpink A 16 14
at +carblue A 16 3 r
at +carred A 9 14 r
at +crate A 13 8
at +crate A 13 10
at +dumpster A 22 0
at +palm A 1 1
at +palm A 1 16
at !revolver A 5 6
at !shotgun A 5 12
at !pistol A 12 5
at !rifle A 12 13
at !smg A 20 5
tip A 4 9 3 他一轮打六枪。数着，枪声一停就是装弹的空档。
''')
w('3-1','''
size 34 20
rect A mallhall 0 7 34 6
rect B store 0 0 10 7
rect C store 10 0 9 7
rect D toy 19 0 9 7
rect E bath 28 0 6 7
rect F store 0 13 12 7
rect G food 12 13 13 7
rect H storage 25 13 9 7
wide A B .5 3
wide A C .5 2
glass A C .05 .35
glass A D .1 .4
door A D .7
door A E .5
glass A F .1 .4
wide A F .7 2
wide A G .5 4
door G H .5
door A H .6
dry B C .3 .7
dry F G .3 .6
dry C D .3 .7
car W 10
start A 4 1
at !bat A 6 2
at k A 13 2
at g A 17 3 <
at m A 21 1 %
at g B 5 3 v
at m C 4 2 v
at s C 6 4 *
at h D 4 3 *
at g E 3 3 v
at m F 5 3 *
at g F 9 4 %
at r G 6 4 *
at m G 10 2 <
at d H 4 3 <
at g H 6 5 <
tip A 5 2 3 敲钹的猴子一看见你就会把整层楼叫来，先对付它。
''')
w('3-2','''
size 32 20
rect A toy 0 6 7 8
rect B toy 7 0 18 8
rect C toy 7 8 18 5
rect D toy 7 13 11 7
rect E storage 18 13 14 7
rect F office 25 0 7 13
door A C .5
wide B C .2 2
wide B C .8 2
door C D .3
wide C E .7 2
dry D E .3 .7
door B F .4
door F E .5
glass C F .2 .9
dry A B .2 .9
car W 10
start A 3 1
at !sign A 5 6
at n C 16 2 <
at n B 15 2 <
at m B 3 3 %
at m B 8 5 >
at j B 11 2
at j C 7 1
at k D 8 4
at g D 4 3 *
at m D 2 5 >
at h E 4 3 *
at g E 10 2 <
at n E 12 5 <
at r F 3 4 *
at g F 4 9 <
at !tshirt B 2 6
tip A 3 1 3 胡桃夹子的红线亮起来，过一会儿才会开枪。别站在线上。
''')
w('3-3','''
size 32 19
rect A mallhall 0 6 7 7
rect B arcade 7 2 15 15
rect C arcade 22 0 10 8
rect D food 22 8 10 5
rect E storage 22 13 10 6
door A B .5
glass A B .1 .3
dry A B .75 1
wide B C .5 2
door B D .5
door C D .4
door D E .6
dry B E .3 .8
car W 9
start A 3 1
at !golf A 5 5
at +pillar B 7 7
at b B 4 7 <
at m B 3 2 >
at s B 8 3 *
at g B 11 11 *
at m B 6 12 ^
at m B 12 6 %
at b C 4 4 <
at s C 7 2 *
at g D 4 2 <
at h D 8 3 <
at r E 5 3 *
at d E 3 2 <
at d E 7 4 <
at !nail B 2 13
tip A 4 1 3 摇头警察的盾挡得住子弹，挡不住你一头撞上去。
''')
w('3-4','''
size 28 20
rect A mallhall 4 4 20 12 bare
rect B store 0 0 8 4
rect C toy 8 0 12 4
rect D store 20 0 8 4
rect E food 0 16 14 4
rect F arcade 14 16 14 4
rect G storage 24 4 4 12
rect H bath 0 4 4 12 bare
wide A B .5 2
glass A C .1 .4
wide A C .6 2
wide A D .5 2
wide A E .4 2
glass A F .1 .35
wide A F .6 2
door A G .3
dry A G .55 .8
door A H .5
start A 9 6
exit H 1 6
at +pillar A 5 3
at +pillar A 14 3
at +pillar A 5 8
at +pillar A 14 8
at +mallbench A 9 3 h
at +mallbench A 9 9 h
at !shotgun A 9 5
at !bat A 11 6
at !pistol A 7 6
at !smg A 12 8
at !axe A 3 6
entry B 2 1
entry C 6 1
entry D 5 1
entry E 3 2
entry F 10 2
entry G 2 9
wave m3 g1
wave g3 d2
wave m3 h1 s1
wave d3 g2 b1
wave c1 m3 g2
wave r2 h2 m3
tip A 9 6 3 商场打烊了，门全锁着。守在这里，等他们来完为止。
''')
w('4-1','''
size 33 19
rect A lot 0 5 7 9
rect B backstage 7 0 11 8
rect C corridor 7 8 26 3
rect D dressing 18 0 7 8
rect E dressing 25 0 8 8
rect F backstage 7 11 12 8
rect G storage 19 11 14 8
door A C .5
dry A B .2 .6
door B C .6
door D C .5
door E C .5
door F C .3
wide G C .5 2
dry D E .3 .7
door F G .5
glass C E .1 .3
car W 10
start A 3 2
at !sign A 5 6
at g C 5 1 *
at r C 18 1 <
at m B 5 3 *
at m B 8 5 <
at s D 3 3 v
at m D 5 5 %
at h E 4 3 *
at v F 6 4 *
at m F 9 2 <
at g F 3 5 ^
at b G 4 3 <
at g G 8 2 *
at d G 11 5 <
at !revolver B 2 1
tip F 3 1 3 口技师倒下以后，别忘了他手上那只木偶。
''')
w('4-2','''
size 34 21
rect A hall 0 8 6 6
rect B studio 6 2 20 17
rect C control 26 0 8 8
rect D dressing 26 8 8 6
rect E backstage 26 14 8 7
wide A B .5 2
door B C .6
glass B C .1 .45
door B D .5
door B E .4
dry D E .3 .6
dry C D .4 .7
car W 11
start A 3 1
at !axe A 4 4
at +hostdesk B 12 8
at +seats B 5 3 h
at +seats B 5 5 h
at +seats B 5 11 h
at +seats B 5 13 h
at +tvcam B 9 6
at +tvcam B 9 11
at +speaker B 14 0
at +speaker B 14 16
at g B 12 6 <
at s B 14 10 <
at k B 11 9
at m B 7 2 %
at m B 7 14 %
at r B 17 5 *
at n B 18 13 <
at b B 16 8 <
at g C 4 3 v
at s C 6 5 *
at v D 4 3 <
at m E 3 3 *
at h E 5 4 <
at !flare B 2 1
''')
w('4-3','''
size 32 20
rect A backstage 0 0 9 7
rect B control 9 0 10 9
rect C server 19 0 13 6
rect D corridor 0 7 9 6
rect E control 9 9 10 11
rect F office 19 6 13 7
rect G studio 19 13 13 7
rect H storage 0 13 9 7
door A D .5
door A B .5
dry B C .2 .6
glass B E .2 .8
door D E .3
door D H .5
door E H .7
wide E F .3 2
door B F .3
door C F .5
glass F G .1 .5
door F G .75
dry E G .4 .8
car N 4
start A 6 3
at !nail A 7 5
at g B 5 4 *
at b B 7 2 <
at r C 6 2 *
at n C 11 3 <
at m D 4 3 ^
at m D 6 4 *
at s E 5 3 *
at g E 3 8 *
at v F 6 3 *
at g F 10 5 <
at c G 6 3 <
at m G 9 2 %
at h H 4 4 *
at d H 6 2 ^
at j E 7 6
at !shotgun H 2 2
tip G 2 2 6 大个查克皮厚，撞他没有用。多打几枪，或者点一把火。
''')
w('4-4','''
size 26 19
boss applause
rect A studio 0 0 26 19 bare
car W 9
start A 4 9
entry A 17 9
entry A 22 3
entry A 22 15
entry A 10 3
entry A 10 15
at +tvcam A 7 5
at +tvcam A 7 13
at +speaker A 25 9
at +spotstand A 13 1
at +spotstand A 13 17
at +pillar A 14 6
at +pillar A 14 12
at +hostdesk A 20 9 r
at !smg A 5 6
at !rifle A 5 12
at !pistol A 12 9
at !shotgun A 18 4
at !revolver A 18 14
tip A 4 9 3 弹幕总会留一道缝。撞他也管用。
''')
w('5-1','''
size 34 19
rect A lot 0 0 9 19
rect B lobby 9 4 12 11
rect C bar 9 0 12 4
rect D vip 9 15 12 4
rect E casino 21 0 13 10
rect F corridor 21 10 13 3
rect G storage 21 13 13 6
glass A B .05 .35
wide A B .5 2
glass A B .7 .95
door B C .4
door B D .6
wide B E .3 2
door B F .5
door E F .6
door F G .4
dry D G .2 .7
car W 9
start A 4 6
at !golf A 5 9
at +carpink A 5 3
at +caryellow A 5 15
at b B 3 5 <
at g B 7 3 *
at g B 8 8 *
at v B 10 5 <
at m C 6 1 *
at s C 9 2 <
at h D 6 1 <
at c E 6 5 <
at r E 9 2 *
at m E 3 7 %
at k E 11 7
at g F 9 1 <
at d G 6 3 ^
at d G 8 3 ^
at !revolver C 2 1
''')
w('5-2','''
size 36 22
rect A lobby 0 8 6 6
rect B casino 6 3 21 16
rect C bar 6 0 21 3
rect D vip 27 0 9 9
rect E vault 27 9 9 5
rect F bar 27 14 9 8
rect G corridor 6 19 21 3
wide A B .5 2
wide B C .3 2
wide B C .8 2
wide B D .4 2
door D E .5
door B F .5
door E F .4
door B G .2
door B G .8
door G F .5
dry B E .3 .7
car W 11
start A 3 1
at !tshirt A 4 4
at +statue B 10 7
at c B 6 7 <
at g B 4 2 >
at s B 14 3 *
at b B 9 11 <
at r B 17 8 *
at m B 13 12 %
at m B 5 12 %
at n C 18 1 <
at m C 9 1 *
at v D 4 4 *
at h D 6 6 <
at c E 4 2 <
at s F 4 3 *
at g F 6 5 *
at d G 9 1 *
at g G 16 1 <
at !axe B 2 13
at !flare C 2 1
''')
w('5-3','''
size 33 20
rect A corridor 0 7 8 5
rect B server 0 0 8 7
rect C office 0 12 8 8
rect D vault 8 3 9 14
rect E corridor 17 7 4 6
rect F vault 21 0 12 8
rect G vault 21 12 12 8
rect H vault 21 8 12 4
rect I storage 8 0 13 3
rect J storage 8 17 13 3
door A D .5
door A B .5
door A C .5
door B I .5
door C J .5
door D I .6
door D J .6
wide D E .5 2
door E H .5
dry F H .2 .5
dry G H .5 .8
door F H .8
door G H .2
door I F .5
door J G .5
glass A B .1 .3
car W 9
start A 4 3
at !nail A 6 1
at n D 7 7 <
at j D 3 3
at j D 3 10
at b D 5 5 <
at m D 6 11 *
at g B 4 3 *
at m B 6 5 v
at s C 4 3 *
at h C 5 6 ^
at r I 9 1 <
at g J 9 1 <
at c H 6 2 <
at v F 6 3 *
at s F 9 5 *
at r G 6 4 *
at m G 9 2 %
at m G 3 6 %
at b E 2 3 <
at !shotgun C 2 2
''')
w('5-4','''
size 30 21
rect A casino 5 4 20 13 bare
rect B bar 0 0 10 4
rect C vip 10 0 10 4
rect D bar 20 0 10 4
rect E lobby 0 17 15 4
rect F vip 15 17 15 4
rect G corridor 0 4 5 13 bare
rect H vault 25 4 5 13
wide A B .5 2
glass A C .1 .35
wide A C .6 2
wide A D .5 2
wide A E .5 2
wide A F .5 2
door A G .5
door A H .3
dry A H .6 .85
start A 9 6
exit G 1 6
at +roulette A 4 3
at +blackjack A 14 3
at +blackjack A 4 9
at +roulette A 14 9
at +slot A 8 0
at +slot2 A 9 0
at +slot A 10 0
at +statue A 9 6 
at !lmg A 9 4
at !bat A 11 7
at !pistol A 7 7
at !shotgun A 12 9
at !sign A 6 5
at !flare A 13 5
entry B 4 1
entry C 5 1
entry D 5 1
entry E 5 2
entry F 9 2
entry H 2 6
wave m4 g2
wave s2 d3
wave b2 h1 m2
wave v1 r2 d2
wave c1 g3 m3
wave b2 s2 r1 m2
wave c2 v1 h2 d3
tip A 9 6 3 整座赌场都在找你。桌子挡不住子弹，柱子可以。
''')
w('6-1','''
size 35 20
rect A marble 0 5 13 10
rect B marble 13 5 9 10
rect C office 13 0 9 5
rect D office 13 15 9 5
rect E board 22 0 13 9
rect F corridor 22 9 13 3
rect G server 22 12 13 8
wide A B .5 4
door B C .4
door B D .6
wide B F .5 2
door C E .5
door E F .3
door F G .6
glass B E .1 .8
glass B G .3 .9
dry D G .3 .7
car W 10
start A 4 2
at !sign A 6 7
at n A 11 1 <
at n A 11 8 <
at b B 3 3 <
at b B 3 6 <
at r B 6 5 *
at g C 4 2 *
at s C 6 3 v
at h D 4 2 *
at m D 6 3 ^
at v E 5 4 *
at m E 9 2 %
at g E 10 6 <
at r F 9 1 <
at c G 5 3 *
at s G 9 5 *
at d G 3 5 ^
at !rifle C 1 1
''')
w('6-2','''
size 36 21
rect A office 0 6 9 9
rect B office 9 0 11 8
rect C office 9 8 11 6
rect D office 9 14 11 7
rect E corridor 20 0 4 21
rect F exec 24 0 12 7
rect G board 24 7 12 7
rect H exec 24 14 12 7
door A C .5
dry A B .2 .8
dry A D .2 .8
door B C .3
door C D .7
door B E .4
wide C E .5 2
door D E .6
door E F .4
wide E G .5 2
door E H .6
dry F G .3 .6
dry G H .4 .7
glass C D .1 .5
glass E F .6 .9
car W 10
start A 4 2
at !iron A 6 7
at g B 4 3 *
at s B 8 4 *
at m B 6 6 %
at b C 5 2 <
at g C 8 4 <
at m C 3 3 %
at r D 6 3 *
at m D 3 4 ^
at n E 1 1 v
at n E 2 19 ^
at k E 2 10
at v F 5 3 *
at h F 8 4 <
at c G 6 3 <
at r G 9 2 *
at s H 5 3 *
at g H 9 4 *
at d H 7 5 %
at !tshirt B 1 1
''')
w('6-3','''
size 36 22
rect A server 0 0 10 8
rect B corridor 0 8 10 6
rect C server 0 14 10 8
rect D marble 10 3 13 16
rect E exec 23 0 13 8
rect F board 23 8 13 7
rect G vip 23 15 13 7
wide B D .5 2
door A B .5
door B C .5
dry A D .3 .8
dry C D .2 .6
door D E .5
glass D F .1 .9
door D G .5
door E F .3
door F G .7
car W 11
start B 4 1
at !axe B 6 4
at +statue D 6 7
at n D 11 2 <
at n D 11 13 <
at b D 4 5 <
at b D 4 10 <
at c D 9 8 <
at r D 7 2 *
at s D 7 13 *
at m A 5 3 *
at m A 7 5 v
at g C 5 3 *
at h C 7 2 ^
at v E 5 3 *
at r E 9 4 *
at c F 6 3 <
at b F 9 3 <
at s F 4 5 *
at v G 5 3 *
at m G 9 2 %
at m G 3 5 %
at r G 10 5 <
at !lmg A 2 2
at !flare C 2 5
''')
w('6-4','''
size 28 20
boss paragon
rect A exec 0 0 28 20 bare
car W 10
start A 4 10
entry A 21 10
entry A 25 2
entry A 25 17
entry A 9 2
entry A 9 17
at +pillar A 9 6
at +pillar A 9 13
at +pillar A 18 6
at +pillar A 18 13
at +sculpture A 13 0
at +sculpture A 13 19
at +bookshelf A 20 0 h
at +bookshelf A 20 19 hu
at +execdesk A 25 10 r
at !rifle A 5 6
at !shotgun A 5 14
at !smg A 13 5
at !revolver A 13 15
at !lmg A 13 10
''')
