var x1=Object.defineProperty;var v1=(n,e)=>{for(var t in e)x1(n,t,{get:e[t],enumerable:!0})};var Ps={};v1(Ps,{B:()=>le,CYC:()=>Es,D:()=>_1,DECO:()=>cn,DK:()=>Rs,EV:()=>$n,FALL:()=>po,FOLK:()=>Ts,GATE:()=>$r,GOODS:()=>oo,GROUPS:()=>ea,H:()=>b1,JOBS:()=>Cp,KEYS:()=>Li,LAND:()=>Lt,LK:()=>As,LVM:()=>sf,LVP:()=>qu,MARK:()=>Ci,MAXN:()=>wp,NEED:()=>Il,NX:()=>Nt,NY:()=>Jt,NZ:()=>Di,OX:()=>pn,OZ:()=>cr,PLAN:()=>Ki,RC:()=>ln,ROOMS:()=>Pl,SC:()=>Xl,SD:()=>rr,SEASON:()=>Ai,SIZE:()=>Si,SN2:()=>gr,STAR:()=>li,SUP:()=>Ii,TOWN:()=>Ei,TR:()=>fo,TRAIT:()=>ra,W:()=>M1,WX:()=>_s,answer:()=>lf,assign:()=>Vl,base:()=>Vn,beds:()=>mr,bedsOf:()=>Yr,begin:()=>$l,beside:()=>Mp,build:()=>dr,buy:()=>Kr,buyLand:()=>ef,buyP:()=>lr,canRemove:()=>Hu,canUp:()=>rf,capOf:()=>jr,capS:()=>Ss,check:()=>fr,connect:()=>ju,cost:()=>ws,crew:()=>ti,crewNeed:()=>es,decoCheck:()=>zl,decoOk:()=>kl,decorate:()=>Gl,docks:()=>xo,doors:()=>Ju,evMoney:()=>Jl,flood:()=>Ku,floors:()=>Wn,flow:()=>Ip,fresh:()=>hr,fx:()=>Bl,giveOffer:()=>Kl,grow:()=>jl,hand:()=>yo,house:()=>Cs,inside:()=>B1,join:()=>nf,key:()=>st,landAt:()=>Ji,landCost:()=>sa,landOpen:()=>ia,landing:()=>mo,liftCap:()=>Fp,linked:()=>Pi,makes:()=>or,man:()=>Ds,mid:()=>na,mods:()=>Zl,nbr:()=>I1,near:()=>vo,openness:()=>ho,output:()=>bo,owned:()=>co,pay:()=>cf,pick:()=>of,plan:()=>Ol,pop:()=>Nl,price:()=>Jr,pull:()=>Pp,quit:()=>Dp,reach:()=>Ul,relink:()=>ur,remove:()=>$u,rent:()=>ql,rfx:()=>In,rnd:()=>pt,rock:()=>ut,room0:()=>Ql,sday:()=>Ll,season:()=>hi,serve:()=>Mo,served:()=>Wl,shaft:()=>Np,sizeOf:()=>Zu,span:()=>ta,state:()=>mn,stilt:()=>Fl,tick:()=>wo,touch:()=>Gn,townOf:()=>pr,towns:()=>$i,un:()=>He,undeco:()=>tf,unlocked:()=>ei,upCheck:()=>Yl,upCost:()=>_o,upRoom:()=>af,upgrade:()=>hf,wage:()=>Hl,walk:()=>ji,want:()=>Dl,wx:()=>ci});var Al={W:3,H:2.6,D:3,NX:62,NY:20,NZ:8,fall:38,pil:[57,61,2,6,6],rock:[[7,7,7,7,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,7,7,7,6,5,3,2,1,2,3,5,6,8,8,8,8,8,8,8,8,8,8,8,5,-1,-3,-5,-5,-5,-5,-5],[5,5,6,6,5,5,5,4,4,4,5,5,5,5,5,5,5,5,5,5,4,4,3,3,3,3,3,2,2,2,3,3,3,3,2,2,1,0,-1,0,1,2,2,4,4,3,2,2,2,2,2,2,2,2,2,-3,-3,-5,-5,-5,-5,-5],[5,5,6,6,5,5,5,4,4,4,5,5,5,5,5,5,5,5,5,5,4,4,3,3,3,3,3,2,2,2,3,3,3,3,2,2,1,0,-1,0,1,2,2,4,4,3,2,2,2,2,2,2,2,2,2,-3,-3,-5,-5,-5,-5,-5],[5,5,6,6,5,5,5,4,4,4,5,5,4,4,4,4,4,4,3,3,3,3,3,3,3,3,3,2,2,2,3,3,3,3,2,2,1,0,-1,0,1,2,2,4,4,3,2,2,2,2,2,2,2,2,2,-3,-3,-5,-5,-5,-5,-5],[4,4,4,5,5,5,5,5,3,3,3,5,4,4,4,4,4,4,3,3,3,3,3,3,3,2,2,2,2,2,2,2,2,2,2,1,0,-1,-2,-1,0,1,1,4,4,3,2,2,2,2,2,2,2,2,2,-3,-3,-5,-5,-5,-5,-5],[4,4,4,5,5,5,5,5,3,3,3,5,3,3,3,3,4,4,3,3,3,3,3,3,3,2,2,2,2,2,2,2,2,2,2,1,0,-1,-2,-1,0,1,1,4,3,1,2,2,2,2,2,2,1,1,2,-3,-3,-5,-5,-5,-5,-5],[4,4,4,5,5,5,5,5,3,3,3,5,3,3,3,3,3,3,3,2,2,3,3,3,3,2,2,2,2,1,2,2,2,2,2,1,0,-1,-2,-1,0,1,1,3,3,1,2,2,2,2,2,1,1,1,1,-3,-3,-5,-5,-5,-5,-5],[4,4,4,4,4,5,5,5,3,3,3,5,4,4,4,2,3,3,3,2,2,2,2,2,2,2,2,2,2,1,2,2,2,2,2,1,0,-1,-2,-1,0,1,1,3,3,1,2,2,2,1,1,1,1,1,1,-3,-3,-5,-5,-5,-5,-5],[4,4,4,4,4,4,2,5,3,2,2,4,4,4,4,2,2,2,2,2,2,2,2,2,2,2,2,1,2,1,1,2,2,2,2,1,0,-1,-2,-1,0,1,1,3,3,1,2,2,2,1,1,1,1,1,1,-3,-3,-5,-5,-5,-5,-5],[4,4,2,3,3,4,2,2,2,2,2,4,2,3,3,3,2,2,2,2,2,2,2,2,1,1,1,1,2,1,1,2,1,1,2,2,1,-1,-2,-1,0,1,1,3,2,1,2,2,2,1,1,1,1,1,1,-3,-3,-5,-5,-5,-5,-5],[2,2,2,3,3,2,2,2,2,1,1,1,2,3,3,3,3,2,2,1,1,2,2,2,1,1,1,1,2,1,1,1,1,1,2,2,1,-1,-2,-1,0,1,2,2,2,1,1,2,2,1,1,1,1,1,1,-3,-3,-5,-5,-5,-5,-5],[2,2,2,3,3,2,2,2,2,1,1,1,2,2,2,2,3,2,2,1,1,1,2,2,1,1,1,1,2,1,1,1,1,1,2,2,1,-1,-2,-1,1,2,2,2,2,1,1,2,2,2,2,1,1,1,1,-3,-3,-5,-5,-5,-5,-5],[2,2,1,2,2,2,2,2,2,1,1,1,2,2,2,2,2,2,1,1,1,1,2,2,1,1,1,1,2,1,1,1,1,1,2,1,0,-1,-2,-1,1,2,2,2,2,1,1,2,2,2,2,1,1,1,1,-3,-3,-5,-5,-5,-5,-5],[1,1,1,2,2,2,1,2,2,1,1,1,2,2,2,2,2,2,1,1,1,1,2,2,2,4,4,4,4,4,4,4,4,2,1,1,0,-1,-2,-1,1,2,1,2,0,0,1,2,2,2,2,1,0,0,1,-3,-3,-5,-5,-5,-5,-5],[1,1,1,2,2,2,1,1,1,1,1,1,1,1,1,1,2,2,1,1,1,1,2,2,2,4,4,4,4,4,4,4,4,2,1,1,0,-1,-2,-1,0,1,1,0,0,0,0,0,2,2,2,0,0,0,0,-3,-3,-5,-5,-5,-5,-5],[1,1,1,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,2,4,4,4,4,4,4,4,4,2,1,0,0,-1,-2,-1,0,1,1,0,0,0,0,0,1,1,0,0,0,0,0,-3,-3,-5,-5,-5,-5,-5],[1,1,1,1,0,2,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-1,-1,-1,0,1,0,0,0,0,0,0,1,1,0,0,0,0,0,-3,-3,-5,-5,-5,-5,-5],[1,1,1,1,0,0,0,1,1,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-1,-1,-1,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,-3,-3,-5,-5,-5,-5,-5],[1,1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-1,-1,-1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-3,-3,-5,-5,-5,-5,-5],[1,1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-1,-1,-1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-3,-3,-5,-5,-5,-5,-5],[1,1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-1,-1,-1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-3,-3,-5,-5,-5,-5,-5]]};var Lt={gate:{n:"\u8FCE\u5BA2\u5D16",b:[22,33,0,7],c:0,d:"\u4E0A\u5C71\u7684\u77F3\u9636\u5230\u8FD9\u91CC\u4E3A\u6B62\uFF0C\u5730\u52BF\u5E73\u7F13\uFF0C\u6700\u9002\u5408\u843D\u811A\u3002"},bamboo:{n:"\u7AF9\u6797\u5761",b:[12,21,0,7],c:1500,m:"bamboo",at:[13,0,6],d:"\u4E00\u5C42\u5C42\u7684\u53F0\u5730\u4E0A\u957F\u6EE1\u4E86\u7AF9\u5B50\uFF0C\u5730\u65B9\u5BBD\u655E\uFF0C\u76D6\u4F5C\u574A\u548C\u5F00\u7530\u90FD\u5408\u9002\u3002",g:"\u5761\u4E0A\u7684\u7AF9\u6728\u574A\u4EA7\u91CF\u7FFB\u500D",on:n=>{n.mod.bamboo=1}},falls:{n:"\u98DE\u7011\u6DA7",b:[34,42,0,11],c:4e3,m:"cave",at:[35,0,3],d:"\u4E24\u9762\u5C71\u5D16\u5939\u7740\u4E00\u9053\u7011\u5E03\uFF0C\u811A\u4E0B\u5C31\u662F\u4E91\u6D77\uFF0C\u8981\u67B6\u7D22\u6865\u624D\u80FD\u8FC7\u53BB\uFF0C\u623F\u5B50\u4E5F\u5F97\u60AC\u7A7A\u6491\u7740\u76D6\u3002\u6C34\u6C7D\u8DB3\uFF0C\u662F\u4FEE\u6C64\u6C60\u7684\u597D\u5730\u65B9\u3002",g:"\u6C64\u6C60\u4EF7\u683C\u63D0\u9AD8\u4E8C\u6210",on:n=>{n.mul.bath*=1.2}},wind:{n:"\u542C\u98CE\u5CA9",b:[22,33,8,11],c:6e3,m:"pavilion",at:[24,8,1],d:"\u8FCE\u5BA2\u5D16\u4E0A\u65B9\u7684\u4E00\u6BB5\u9AD8\u5CA9\uFF0C\u5C71\u98CE\u5F88\u5927\uFF0C\u671B\u5F97\u4E5F\u8FDC\u3002",g:"\u666F\u8272\u5E26\u6765\u7684\u52A0\u6210\u63D0\u9AD8\u4E00\u6210",on:n=>{n.mod.view*=1.1}},teahill:{n:"\u91CE\u8336\u5761",b:[12,21,8,19],c:1e4,m:"teabush",at:[15,10,2],d:"\u51E0\u5C42\u7A84\u7A84\u7684\u77F3\u53F0\uFF0C\u4E0A\u9762\u6709\u8BB8\u591A\u6CA1\u4EBA\u7167\u7BA1\u7684\u8001\u8336\u6811\u3002",g:"\u5761\u4E0A\u7684\u68AF\u7530\u4EA7\u91CF\u7FFB\u500D",on:n=>{n.mod.teahill=1}},quarry:{n:"\u65E7\u77F3\u77FF",b:[43,54,0,8],c:18e3,m:"quarry",at:[51,0,3],d:"\u65E9\u5E74\u5F00\u5C71\u91C7\u77F3\u7559\u4E0B\u7684\u5927\u5E73\u53F0\uFF0C\u662F\u6574\u5EA7\u5C71\u6700\u5BBD\u7684\u4E00\u5757\u5E73\u5730\u3002",g:"\u5EFA\u9020\u8D39\u7528\u964D\u4F4E\u4E00\u6210",on:n=>{n.mod.cost*=.9}},kiln:{n:"\u5E9F\u7A91\u5773",b:[0,11,0,8],c:3e4,m:"kiln",at:[8,0,5],d:"\u5C71\u5773\u91CC\u6709\u4E00\u5EA7\u7184\u4E86\u706B\u7684\u8001\u7A91\uFF0C\u6536\u62FE\u4E00\u4E0B\u8FD8\u80FD\u70E7\u51FA\u597D\u74F7\u5668\u3002",g:"\u6742\u8D27\u94FA\u53EF\u4EE5\u51FA\u552E\u9752\u74F7",on:n=>{n.rcs.push("cela")}},nest:{n:"\u9E64\u5DE2\u5CA9",b:[43,54,9,19],c:46e3,m:"nest",at:[46,9,1],d:"\u5CA9\u9876\u6709\u68F5\u8001\u677E\uFF0C\u5E38\u6709\u767D\u9E64\u5728\u4E0A\u9762\u8FC7\u591C\u3002",g:"\u5F00\u653E\u88C5\u9970\u300C\u767D\u9E64\u300D\uFF0C\u5BA2\u623F\u4EF7\u683C\u63D0\u9AD8\u4E8C\u6210",on:n=>{n.mul.inn*=1.2}},stele:{n:"\u77F3\u523B\u58C1",b:[0,11,9,19],c:66e3,m:"stele",at:[5,9,2],d:"\u6574\u9762\u77F3\u58C1\u523B\u6EE1\u4E86\u524D\u4EBA\u9898\u7684\u5B57\uFF0C\u5230\u73B0\u5728\u8FD8\u770B\u5F97\u6E05\u6E05\u695A\u695A\u3002",g:"\u5C71\u795E\u5E99\u548C\u4E66\u9662\u4EF7\u683C\u63D0\u9AD8\u4E09\u6210",on:n=>{n.mul.shrine*=1.3,n.mul.school*=1.3}},peak:{n:"\u5B64\u5CF0",b:[55,61,0,19],c:9e4,m:"bridge",at:[59,7,3],d:"\u4E91\u6D77\u5F53\u4E2D\u5B64\u96F6\u96F6\u5730\u7ACB\u7740\u4E00\u6839\u77F3\u67F1\uFF0C\u7AD9\u5728\u4E0A\u9762\u5F80\u54EA\u8FB9\u770B\u666F\u8272\u90FD\u597D\uFF0C\u4E0D\u8FC7\u5F97\u67B6\u7D22\u6865\u624D\u80FD\u8FC7\u53BB\u3002",g:"\u5BA2\u4EBA\u589E\u52A0\u4E00\u6210\u4E94",on:n=>{n.mod.flow*=1.15}},top:{n:"\u4E91\u9876",b:[22,42,12,19],c:13e4,m:"beacon",at:[26,15,1],d:"\u6574\u5EA7\u5C71\u7684\u6700\u9AD8\u5904\uFF0C\u5929\u6C14\u597D\u7684\u65F6\u5019\uFF0C\u51E0\u5341\u91CC\u5916\u90FD\u80FD\u770B\u89C1\u8FD9\u91CC\u7684\u706F\u3002",g:"\u5BA2\u4EBA\u589E\u52A0\u4E8C\u6210\u4E94",on:n=>{n.mod.flow*=1.25}}},Si=[[0,"\u5D16\u8FB9\u5C0F\u5C4B"],[6,"\u5C71\u8170\u5C0F\u96C6"],[14,"\u5D16\u4E0A\u6751\u843D"],[26,"\u60AC\u5D16\u5C0F\u9547"],[44,"\u4E91\u4E0A\u96C6\u9547"],[70,"\u5343\u706F\u9547"],[110,"\u4E91\u4E2D\u57CE"],[170,"\u5929\u4E0A\u4EBA\u95F4"],[240,"\u4E07\u5BB6\u706F\u706B"],[330,"\u4E91\u6D77\u540D\u90FD"],[450,"\u5929\u4E0B\u5947\u89C2"]],ln={t0:{n:"\u7C97\u8336",t:"tea",p:1,use:1},wild:{n:"\u91CE\u5C71\u8336",t:"tea",p:1.3,use:1.4,like:1,pop:18},spring:{n:"\u4E91\u96FE\u8336",t:"tea",p:1.65,use:1.7,like:7,pop:48},f0:{n:"\u7D20\u9762",t:"food",p:1,use:1},bamboo:{n:"\u7AF9\u7B52\u996D",t:"food",p:1.25,use:1.3,like:0,pop:14},mush:{n:"\u91CE\u83CC\u9505",t:"food",p:1.6,use:1.7,like:2,pop:40},s0:{n:"\u571F\u4EA7",t:"shop",p:1,use:1},fan:{n:"\u7AF9\u6247\u706F\u7B3C",t:"shop",p:1.3,use:1.4,like:2,pop:30},cela:{n:"\u9752\u74F7",t:"shop",p:1.75,use:1.6,like:6},b0:{n:"\u6E05\u6C64",t:"bath",p:1,use:1},herb:{n:"\u836F\u6C64",t:"bath",p:1.4,use:1.4,like:3,pop:36},c0:{n:"\u7F16\u7AF9\u5668",t:"craft",p:1,use:0},c1:{n:"\u70E7\u6728\u70AD",t:"craft",p:1,use:0},g0:{n:"\u79CD\u8336",t:"field",p:1,use:0},g1:{n:"\u79CD\u7A3B",t:"field",p:1,use:0}},Ei={snack:{n:"\u5C0F\u5403\u8857",a:"food",h:"\u9762\u9986\u591A\u4E86\uFF0C\u518D\u914D\u4E0A\u51E0\u95F4\u6742\u8D27\u94FA\uFF0C\u95FB\u7740\u5473\u9053\u6765\u7684\u4EBA\u81EA\u7136\u4E0D\u5C11\u3002",ok:n=>n.food>=4&&n.shop>=2,d:"\u56DB\u95F4\u9762\u9986\u548C\u4E24\u95F4\u6742\u8D27\u94FA\u76F8\u90BB"},garden:{n:"\u82B1\u95F4\u8336\u5EA7",a:"tea",h:"\u559D\u8336\u7684\u5730\u65B9\u603B\u8BE5\u6709\u4E9B\u82B1\u8349\u548C\u5C0F\u52A8\u7269\u3002",ok:n=>n.tea>=2&&n.deco>=2,d:"\u8336\u697C\u5468\u56F4\u6709\u4E24\u4EF6\u88C5\u9970"},market:{n:"\u5C71\u8D27\u96C6",a:"shop",h:"\u4F5C\u574A\u505A\u51FA\u6765\u7684\u4E1C\u897F\uFF0C\u6700\u597D\u9694\u58C1\u5C31\u6709\u4EBA\u5356\u3002",ok:n=>n.shop>=3&&n.craft>=2,d:"\u4E09\u95F4\u6742\u8D27\u94FA\u548C\u4E24\u95F4\u7AF9\u6728\u574A\u76F8\u90BB"},spa:{n:"\u6E29\u6CC9\u65C5\u820D",a:"bath",h:"\u6CE1\u5B8C\u6C64\u7684\u4EBA\u61D2\u5F97\u8D70\u8FDC\u8DEF\uFF0C\u53EA\u60F3\u5C31\u8FD1\u8EBA\u4E0B\u3002",ok:(n,e,t)=>n.bath>=2&&n.inn>=3&&!t.smoke,d:"\u4E24\u95F4\u6C64\u6C60\u548C\u4E09\u95F4\u5BA2\u623F\u76F8\u90BB\uFF0C\u6CA1\u6709\u6CB9\u70DF"},falls:{n:"\u7011\u8FB9\u6C64\u5C4B",a:"bath",h:"\u8981\u662F\u628A\u6C64\u6C60\u4FEE\u5230\u7011\u5E03\u8DDF\u524D\uFF0C\u6CE1\u7740\u6C64\u90FD\u80FD\u6E85\u5230\u6C34\u82B1\uFF0C\u5BA2\u4EBA\u4E00\u5B9A\u559C\u6B22\u3002",ok:(n,e,t)=>n.bath>=3&&t.damp>=.75,d:"\u4E09\u95F4\u6C64\u6C60\u7D27\u6328\u7740\u7011\u5E03"},lane:{n:"\u5320\u4EBA\u5DF7",a:"craft",h:"\u624B\u827A\u4EBA\u559C\u6B22\u4F4F\u5728\u4F5C\u574A\u65C1\u8FB9\uFF0C\u65E9\u4E0A\u63A8\u5F00\u95E8\u5C31\u80FD\u5E72\u6D3B\u3002",ok:n=>n.craft>=3&&n.home>=3,d:"\u4E09\u95F4\u7AF9\u6728\u574A\u548C\u4E09\u95F4\u6C11\u5C45\u76F8\u90BB"},teahill:{n:"\u8336\u5C71\u4EBA\u5BB6",a:"tea",h:"\u628A\u8336\u697C\u5F00\u5230\u8336\u7530\u8FB9\u4E0A\uFF0C\u73B0\u91C7\u73B0\u7092\u3002",ok:n=>n.tea>=2&&n.field>=4,d:"\u4E24\u95F4\u8336\u697C\u548C\u56DB\u5757\u68AF\u7530\u76F8\u90BB"},opera:{n:"\u68A8\u56ED",a:"stage",h:"\u770B\u620F\u7684\u4EBA\u5C11\u4E0D\u4E86\u559D\u53E3\u70ED\u8336\uFF0C\u53F0\u524D\u4E5F\u5F97\u7559\u5757\u5730\u65B9\uFF0C\u597D\u8BA9\u5927\u5BB6\u7AD9\u7740\u770B\u3002",ok:n=>n.stage>=2&&n.tea>=2&&n.deck>=3,d:"\u4E24\u95F4\u620F\u53F0\uFF0C\u65C1\u8FB9\u6709\u4E24\u95F4\u8336\u697C\u548C\u4E09\u5757\u6728\u53F0"},temple:{n:"\u5E99\u524D\u9999\u5E02",a:"shrine",h:"\u5E99\u95E8\u53E3\u4E00\u5411\u5C11\u4E0D\u4E86\u5356\u9999\u70DB\u7684\u94FA\u5B50\u548C\u6B47\u811A\u7684\u7A7A\u5730\u3002",ok:n=>n.shrine>=1&&n.shop>=2&&n.deck>=3,d:"\u5C71\u795E\u5E99\u65C1\u6709\u4E24\u95F4\u6742\u8D27\u94FA\u548C\u4E09\u5757\u6728\u53F0"},study:{n:"\u542C\u677E\u4E66\u658B",a:"school",h:"\u8BFB\u4E66\u8BFB\u7D2F\u4E86\uFF0C\u80FD\u5230\u9694\u58C1\u559D\u676F\u8336\u6700\u597D\uFF0C\u53EA\u662F\u5468\u56F4\u4E0D\u80FD\u592A\u5435\u3002",ok:(n,e,t)=>n.school>=2&&n.tea>=1&&t.noise<=.3,d:"\u4E24\u95F4\u4E66\u9662\u548C\u4E00\u95F4\u8336\u697C\u76F8\u90BB\uFF0C\u73AF\u5883\u5B89\u9759"},home:{n:"\u706F\u706B\u4EBA\u5BB6",a:"home",h:"\u6C11\u5C45\u4E00\u95F4\u6328\u4E00\u95F4\u5730\u5F80\u4E0A\u645E\uFF0C\u5230\u4E86\u591C\u91CC\u4EAE\u8D77\u706F\uFF0C\u8FDC\u8FDC\u671B\u8FC7\u53BB\u6700\u6F02\u4EAE\u3002",ok:n=>n.home>=8,d:"\u516B\u95F4\u6C11\u5C45\u805A\u5728\u4E00\u8D77"},cliff:{n:"\u4E91\u4E0A\u5BA2\u6808",a:"inn",h:"\u628A\u5BA2\u623F\u5F00\u5728\u9AD8\u5904\uFF0C\u8FD8\u8981\u8FDE\u6210\u4E00\u7247\u3002",ok:(n,e)=>n.inn>=6&&e.y>=6,d:"\u7B2C\u4E03\u5C42\u4EE5\u4E0A\u6709\u516D\u95F4\u5BA2\u623F\u805A\u5728\u4E00\u8D77"},dock:{n:"\u6E21\u53E3\u96C6\u5E02",a:"dock",h:"\u521A\u4E0B\u8239\u7684\u4EBA\u809A\u5B50\u6B63\u997F\uFF0C\u770B\u4EC0\u4E48\u53C8\u90FD\u89C9\u5F97\u65B0\u9C9C\uFF0C\u89C1\u4E86\u94FA\u5B50\u5C31\u60F3\u8FDB\u53BB\u3002",ok:n=>n.food>=2&&n.shop>=2,d:"\u6E21\u53E3\u65C1\u6709\u4E24\u95F4\u9762\u9986\u548C\u4E24\u95F4\u6742\u8D27\u94FA"},star:{n:"\u6458\u661F\u53F0",a:"tower",h:"\u5854\u76D6\u9AD8\u4E86\uFF0C\u603B\u6709\u4EBA\u60F3\u7AD9\u5728\u5E95\u4E0B\u4EF0\u5934\u770B\u4E00\u770B\uFF0C\u5F97\u7ED9\u4ED6\u4EEC\u7559\u5757\u7A7A\u5730\u3002",ok:(n,e,t,i,s)=>s>=6&&n.deck>=3,d:"\u516D\u5C42\u4EE5\u4E0A\u7684\u671B\u4E91\u5854\uFF0C\u65C1\u8FB9\u6709\u4E09\u5757\u6728\u53F0"}},li={gourmet:{n:"\u94B1\u6EE1\u4ED3",job:"\u98DF\u5BA2",m:"gourmet",h:"\u4ED6\u628A\u5C71\u4E0B\u7684\u9986\u5B50\u5403\u4E86\u4E2A\u904D\uFF0C\u8FD8\u6CA1\u78B0\u4E0A\u4E00\u7897\u771F\u6B63\u5408\u53E3\u5473\u7684\u9762\u3002",d:"\u6211\u5728\u5C71\u4E0B\u5C31\u542C\u8BF4\u8FD9\u513F\u7684\u9762\u505A\u5F97\u597D\uFF0C\u4ECA\u5929\u4E00\u5C1D\uFF0C\u679C\u7136\u6CA1\u767D\u722C\u8FD9\u4E9B\u53F0\u9636\u3002\u4F60\u8981\u662F\u4E0D\u5ACC\u6211\u5403\u5F97\u591A\uFF0C\u6211\u5C31\u5728\u8FD9\u513F\u4F4F\u4E0B\u4E86\u3002",g:"\u9762\u9986\u4EF7\u683C\u63D0\u9AD8\u4E00\u6210\u4E94",ok:(n,e)=>e.best("food")>=2.1,on:n=>{n.mul.food*=1.15}},painter:{n:"\u987E\u4E91\u5C71",job:"\u753B\u5E08",m:"painter",h:"\u4ED6\u60F3\u753B\u4E91\u6D77\uFF0C\u53EF\u4E00\u76F4\u6CA1\u627E\u5230\u4E00\u95F4\u7A97\u5916\u666F\u8272\u591F\u597D\u7684\u5BA2\u623F\u3002",d:"\u4F60\u4EEC\u8FD9\u95F4\u5BA2\u623F\u7684\u7A97\u6237\u5F00\u5F97\u771F\u597D\uFF0C\u6211\u5149\u987E\u7740\u770B\u4E91\uFF0C\u5750\u4E86\u4E00\u65E9\u4E0A\u4E00\u7B14\u90FD\u6CA1\u753B\u3002\u6211\u60F3\u957F\u4F4F\u4E0B\u6765\uFF0C\u623F\u94B1\u7167\u4ED8\uFF0C\u753B\u597D\u4E86\u518D\u9001\u4F60\u51E0\u5F20\u6302\u7740\uFF0C\u884C\u4E0D\u884C\uFF1F",g:"\u666F\u8272\u5E26\u6765\u7684\u52A0\u6210\u63D0\u9AD8\u4E00\u6210",ok:(n,e)=>e.view("inn")>=1.05,on:n=>{n.mod.view*=1.1}},qin:{n:"\u6C88\u662D",job:"\u7434\u5E08",m:"qin",h:"\u5979\u5F39\u7434\u65F6\u542C\u4E0D\u5F97\u5435\u95F9\uFF0C\u60F3\u627E\u4E00\u95F4\u5B89\u9759\u4E9B\u3001\u5E03\u7F6E\u4E5F\u8BB2\u7A76\u7684\u8336\u697C\u3002",d:"\u96BE\u5F97\u6709\u8FD9\u4E48\u6E05\u9759\u7684\u8336\u697C\uFF0C\u5F39\u7434\u7684\u65F6\u5019\u4E00\u70B9\u6742\u97F3\u90FD\u542C\u4E0D\u89C1\u3002\u5F80\u540E\u6211\u6BCF\u5929\u508D\u665A\u8FC7\u6765\u5F39\u4E00\u4F1A\u513F\uFF0C\u4F60\u770B\u884C\u4E0D\u884C\uFF1F",g:"\u8336\u697C\u4EF7\u683C\u63D0\u9AD8\u4E00\u6210\u4E94",ok:(n,e)=>e.quiet("tea")>=1.9,on:n=>{n.mul.tea*=1.15}},herb:{n:"\u767D\u82B7",job:"\u836F\u5E08",m:"herb",h:"\u5979\u914D\u836F\u6C64\u5BF9\u6C34\u5F88\u6311\u5254\uFF0C\u6B63\u5230\u5904\u627E\u597D\u6CC9\u6C34\u3002",d:"\u8FD9\u91CC\u7684\u6C34\u517B\u4EBA\uFF0C\u6211\u7239\u627E\u4E86\u4E00\u8F88\u5B50\u90FD\u6CA1\u627E\u7740\u8FD9\u6837\u7684\u3002\u8BA9\u6211\u7559\u4E0B\u6765\u914D\u836F\u6C64\u5427\uFF0C\u6765\u6CE1\u6C64\u7684\u4EBA\u53EA\u4F1A\u66F4\u591A\u3002",g:"\u6C64\u6C60\u4EF7\u683C\u63D0\u9AD8\u4E00\u6210\u4E94",ok:(n,e)=>e.best("bath")>=2.2,on:n=>{n.mul.bath*=1.15}},opera:{n:"\u7389\u6D41\u971C",job:"\u540D\u4F36",m:"opera",h:"\u5979\u56DB\u5904\u642D\u73ED\u5531\u620F\uFF0C\u542C\u8BF4\u54EA\u91CC\u6709\u597D\u620F\u53F0\uFF0C\u603B\u8981\u53BB\u770B\u4E00\u770B\u3002",d:"\u6211\u8FD8\u662F\u5934\u4E00\u56DE\u5728\u5D16\u8FB9\u5531\u620F\uFF0C\u4E00\u5F00\u55D3\u6EE1\u5C71\u90FD\u662F\u56DE\u58F0\uFF0C\u542C\u7740\u771F\u75DB\u5FEB\u3002\u4F60\u8FD9\u620F\u53F0\u6211\u559C\u6B22\uFF0C\u5F80\u540E\u522B\u5904\u518D\u6765\u8BF7\uFF0C\u6211\u4E5F\u4E0D\u53BB\u4E86\u3002",g:"\u620F\u53F0\u4EF7\u683C\u63D0\u9AD8\u4E8C\u6210",ok:(n,e)=>e.best("stage")>=1.9,on:n=>{n.mul.stage*=1.2}},builder:{n:"\u9C81\u5927\u5C71",job:"\u8001\u6728\u5320",m:"builder",h:"\u4ED6\u542C\u8BF4\u6709\u4EBA\u628A\u623F\u5B50\u4E00\u5C42\u5C42\u645E\u5728\u60AC\u5D16\u4E0A\uFF0C\u60F3\u4EB2\u773C\u770B\u770B\u3002",d:"\u6211\u5E72\u4E86\u4E00\u8F88\u5B50\u6728\u5320\uFF0C\u8FD8\u6CA1\u89C1\u8FC7\u8C01\u6562\u8FD9\u4E48\u76D6\u623F\u5B50\u3002\u4F60\u8FD9\u513F\u7F3A\u4E0D\u7F3A\u4EBA\u624B\uFF1F\u6211\u60F3\u7559\u4E0B\u6765\uFF0C\u770B\u770B\u8FD9\u9547\u5B50\u5230\u5E95\u80FD\u76D6\u5230\u591A\u5927\u3002",g:"\u5EFA\u9020\u8D39\u7528\u964D\u4F4E\u4E00\u6210",ok:(n,e)=>e.cells()>=60,on:n=>{n.mod.cost*=.9}},general:{n:"\u97E9\u8001\u5C06\u519B",job:"\u8001\u5C06\u519B",m:"general",h:"\u4ED6\u5E74\u7EAA\u5927\u4E86\uFF0C\u53EA\u6C42\u4E00\u95F4\u5B89\u9759\u53C8\u8212\u670D\u7684\u5BA2\u623F\u3002",d:"\u6211\u7761\u89C9\u4E00\u5411\u5F88\u8F7B\uFF0C\u6628\u665A\u5012\u662F\u4E00\u89C9\u5230\u5929\u4EAE\u3002\u8FD9\u513F\u7684\u4EBA\u548C\u6C14\uFF0C\u5730\u65B9\u4E5F\u6E05\u9759\uFF0C\u6211\u6253\u7B97\u628A\u884C\u674E\u90FD\u642C\u8FC7\u6765\u3002",g:"\u53E3\u7891\u6BCF\u5929\u81EA\u7136\u63D0\u9AD8\u4E00\u4E9B",ok:(n,e)=>e.quiet("inn")>=1.9,on:n=>{n.mod.fame=1}},taoist:{n:"\u6E05\u865A\u9053\u957F",job:"\u9053\u58EB",m:"taoist",h:"\u4ED6\u542C\u8BF4\u6709\u4EBA\u628A\u5E99\u4FEE\u5230\u4E86\u534A\u7A7A\u4E2D\uFF0C\u60F3\u4E0A\u6765\u770B\u770B\u662F\u4E0D\u662F\u771F\u7684\u3002",d:"\u8D2B\u9053\u8D70\u8FC7\u4E0D\u5C11\u540D\u5C71\uFF0C\u628A\u5E99\u4FEE\u5230\u8FD9\u4E48\u9AD8\u7684\u5730\u65B9\uFF0C\u5012\u8FD8\u662F\u7B2C\u4E00\u6B21\u89C1\u3002\u9999\u706B\u8FD9\u6837\u65FA\uFF0C\u603B\u5F97\u6709\u4E2A\u4EBA\u6BCF\u65E5\u6253\u626B\uFF0C\u5C31\u8BA9\u6211\u6765\u5427\u3002",g:"\u5C71\u795E\u5E99\u4EF7\u683C\u63D0\u9AD8\u4E8C\u6210",ok:(n,e)=>e.high("shrine")>=9,on:n=>{n.mul.shrine*=1.2}}},Ai=[{n:"\u6625",f:1,y:1.2,m:{tea:1.15},d:"\u65B0\u8336\u4E0A\u5E02\uFF0C\u8336\u697C\u7684\u4EF7\u683C\u4E0A\u6DA8\uFF0C\u68AF\u7530\u6536\u6210\u597D\u3002"},{n:"\u590F",f:1.12,y:1,m:{bath:.85,stage:1.15},d:"\u4E0A\u5C71\u907F\u6691\u7684\u4EBA\u591A\u4E86\uFF0C\u665A\u4E0A\u7684\u620F\u4E5F\u66F4\u53D7\u6B22\u8FCE\uFF0C\u6C64\u6C60\u7A0D\u51B7\u6E05\u4E00\u4E9B\u3002"},{n:"\u79CB",f:1.18,y:1.1,m:{inn:1.15},d:"\u6EE1\u5C71\u7EA2\u53F6\uFF0C\u6765\u770B\u666F\u548C\u8FC7\u591C\u7684\u5BA2\u4EBA\u6700\u591A\u3002"},{n:"\u51AC",f:.86,y:.35,m:{bath:1.45,food:1.12,inn:1.1},d:"\u4E0B\u96EA\u4E86\uFF0C\u5BA2\u4EBA\u5C11\u4E00\u4E9B\uFF0C\u4F46\u6C64\u6C60\u548C\u70ED\u6C64\u9762\u6700\u53D7\u6B22\u8FCE\u3002\u68AF\u7530\u6536\u6210\u5F88\u5C11\u3002"}],rr=7,Ki={p_tea:{n:"\u660E\u524D\u8336",d:"\u8336\u697C\u4EF7\u683C\u63D0\u9AD8\u4E09\u6210\u4E94",on:n=>{n.mul.tea*=1.35}},p_broth:{n:"\u8001\u6C64\u5E95",d:"\u9762\u9986\u4EF7\u683C\u63D0\u9AD8\u4E09\u6210",on:n=>{n.mul.food*=1.3}},p_silk:{n:"\u65B0\u88AB\u8925",d:"\u5BA2\u623F\u4EF7\u683C\u63D0\u9AD8\u4E09\u6210",on:n=>{n.mul.inn*=1.3}},p_troupe:{n:"\u540D\u89D2\u513F",d:"\u620F\u53F0\u4EF7\u683C\u63D0\u9AD8\u4E94\u6210\uFF0C\u566A\u97F3\u4E5F\u4F1A\u589E\u5927",on:n=>{n.mul.stage*=1.5,n.mod.loud+=.25}},p_spring:{n:"\u5F15\u4E00\u773C\u70ED\u6CC9",d:"\u6C64\u6C60\u4E0D\u518D\u53D7\u7011\u5E03\u8DDD\u79BB\u5F71\u54CD",on:n=>{n.mod.spring=1}},p_chimney:{n:"\u9AD8\u70DF\u56F1",d:"\u6CB9\u70DF\u53EA\u5F71\u54CD\u6B63\u4E0A\u65B9\u4E00\u5C42",on:n=>{n.mod.smoke=1}},p_wall:{n:"\u539A\u677F\u58C1",d:"\u6240\u6709\u566A\u97F3\u51CF\u534A",on:n=>{n.mod.quiet*=.5}},p_stall:{n:"\u8D76\u96C6",d:"\u9762\u9986\u548C\u6742\u8D27\u94FA\u6BCF\u6709\u4E00\u79CD\u76F8\u90BB\u5E97\u94FA\uFF0C\u4EF7\u683C\u518D\u63D0\u9AD8\u4E00\u6210",on:n=>{n.mod.adj+=.1}},p_stair:{n:"\u7F13\u6B65\u77F3\u9636",d:"\u5BA2\u4EBA\u722C\u697C\u68AF\u6D88\u8017\u7684\u4F53\u529B\u51CF\u5C11\u56DB\u6210",on:n=>{n.mod.climb*=.6}},p_beam:{n:"\u5927\u6728\u4F5C",d:"\u60AC\u7A7A\u5EFA\u9020\u53EF\u4EE5\u591A\u4F38\u51FA\u4E00\u683C",on:n=>{n.mod.reach+=1}},p_lift:{n:"\u53CC\u7EDE\u76D8",d:"\u6BCF\u53E3\u540A\u7BEE\u4E95\u7684\u8F7D\u5BA2\u4EBA\u6570\u7FFB\u500D",on:n=>{n.mod.lift*=2}},p_field:{n:"\u5F15\u6C34\u6E20",d:"\u68AF\u7530\u548C\u7AF9\u6728\u574A\u7684\u4EA7\u91CF\u63D0\u9AD8\u4E94\u6210",on:n=>{n.mod.yield*=1.5}},p_fame:{n:"\u6E38\u8BB0",d:"\u5BA2\u4EBA\u589E\u52A0\u4E8C\u6210",on:n=>{n.mod.flow*=1.2}},p_view:{n:"\u843D\u5730\u957F\u7A97",d:"\u666F\u8272\u5E26\u6765\u7684\u52A0\u6210\u63D0\u9AD8\u4E09\u6210",on:n=>{n.mod.view*=1.3}},p_incense:{n:"\u5F00\u5149",d:"\u5C71\u795E\u5E99\u6BCF\u9AD8\u4E00\u5C42\uFF0C\u4EF7\u683C\u518D\u63D0\u9AD8\u534A\u6210",on:n=>{n.mod.shrine+=.05}},p_house:{n:"\u5939\u5C42\u9601\u697C",d:"\u6BCF\u95F4\u6C11\u5C45\u591A\u4F4F\u4E00\u4F4D\u4F4F\u6237",on:n=>{n.mod.bed+=1}},p_cheap:{n:"\u7701\u6599\u7684\u69AB\u536F",d:"\u5EFA\u9020\u8D39\u7528\u964D\u4F4E\u4E00\u6210",on:n=>{n.mod.cost*=.9}},p_boat:{n:"\u5927\u5E06",d:"\u6BCF\u8258\u4E91\u821F\u5E26\u6765\u7684\u5BA2\u4EBA\u589E\u52A0\u4E00\u534A",on:n=>{n.mod.boat*=1.5}}},$n={purse:{n:"\u9057\u843D\u7684\u94B1\u888B",w:"waiter",d:"\u8336\u697C\u6253\u70CA\u65F6\uFF0C\u6709\u4EBA\u5728\u684C\u5B50\u5E95\u4E0B\u6361\u5230\u4E00\u53EA\u94B1\u888B\uFF0C\u6382\u7740\u633A\u6C89\uFF0C\u5931\u4E3B\u8FD8\u6CA1\u56DE\u6765\u627E\u3002",o:[["\u6258\u4EBA\u9001\u8FD8",(n,e)=>{n.rep+=3},"\u5931\u4E3B\u5F53\u665A\u5C31\u8D76\u4E86\u56DE\u6765\uFF0C\u62C9\u7740\u4EBA\u8C22\u4E86\u53C8\u8C22\uFF0C\u9022\u4EBA\u4FBF\u8BF4\u8D77\u8FD9\u4EF6\u4E8B\u3002\u53E3\u7891\u63D0\u9AD8\u3002"],["\u5148\u6536\u7740",(n,e)=>{n.money+=e,n.rep-=3},"\u94B1\u662F\u7559\u4E0B\u4E86\uFF0C\u53EF\u6CA1\u8FC7\u4E24\u5929\uFF0C\u5C31\u6709\u4EBA\u5728\u5C71\u8DEF\u4E0A\u8BF4\u8D77\u8FD9\u4EF6\u4E8B\uFF0C\u8BDD\u8BF4\u5F97\u4E0D\u592A\u597D\u542C\u3002\u5F97\u5230\u4E00\u7B14\u94B1\uFF0C\u53E3\u7891\u4E0B\u964D\u3002",1]]},mother:{n:"\u6572\u95E8\u7684\u6BCD\u5B50",w:"mother",d:"\u508D\u665A\u6765\u4E86\u4E00\u5BF9\u6BCD\u5B50\uFF0C\u8BF4\u8001\u5BB6\u906D\u4E86\u6C34\u707E\uFF0C\u8D70\u4E86\u597D\u4E9B\u5929\u624D\u5230\u8FD9\u91CC\uFF0C\u95EE\u80FD\u4E0D\u80FD\u7559\u4E0B\u6765\u5E72\u6D3B\u3002",o:[["\u7559\u4ED6\u4EEC\u4F4F\u4E0B",(n,e,t)=>{t.join(1)},"\u5979\u628A\u5B69\u5B50\u54C4\u7761\u4EE5\u540E\uFF0C\u5C31\u53BB\u53A8\u623F\u5E2E\u5FD9\u6D17\u7897\u4E86\uFF0C\u62E6\u90FD\u62E6\u4E0D\u4F4F\u3002\u591A\u4E86\u4E00\u4F4D\u4F4F\u6237\u3002"],["\u9001\u4E9B\u76D8\u7F20",(n,e)=>{n.money=Math.max(0,n.money-e*.5),n.rep+=2},"\u4F60\u7ED9\u4E86\u4E9B\u94B1\uFF0C\u53C8\u5305\u4E86\u5E72\u7CAE\uFF0C\u4ED6\u4EEC\u6B47\u4E86\u4E00\u665A\u624D\u8D70\u3002\u53E3\u7891\u63D0\u9AD8\u3002",-.5]],if:(n,e)=>e.free()>0},teaman:{n:"\u6025\u7740\u8131\u624B\u7684\u8336\u5546",w:"merchant",d:"\u4E00\u4F4D\u8336\u5546\u7684\u9AA1\u5B50\u75C5\u4E86\uFF0C\u518D\u5F80\u524D\u8D70\u4E0D\u52A8\uFF0C\u613F\u610F\u628A\u5269\u4E0B\u7684\u8336\u53F6\u534A\u4EF7\u8BA9\u7ED9\u4F60\u3002",o:[["\u90FD\u4E70\u4E0B\u6765",(n,e,t)=>{n.money-=Math.min(n.money,e),t.stock("tea",e*2)},"\u8336\u53F6\u5F53\u5929\u5C31\u642C\u8FDB\u4E86\u5E93\u623F\uFF0C\u4ED6\u4E5F\u603B\u7B97\u80FD\u8F7B\u88C5\u8D76\u8DEF\u4E86\u3002",-1],["\u8FD9\u6B21\u5148\u4E0D\u4E70",()=>{},"\u4ED6\u4E5F\u4E0D\u52C9\u5F3A\uFF0C\u9053\u4E86\u58F0\u8C22\uFF0C\u5750\u5230\u8DEF\u8FB9\u63A5\u7740\u7B49\u4EBA\u3002"]]},rock:{n:"\u591C\u91CC\u7684\u843D\u77F3",w:"builder",d:"\u6628\u591C\u5C71\u4E0A\u6EDA\u4E0B\u51E0\u5757\u77F3\u5934\uFF0C\u628A\u4E00\u95F4\u94FA\u5B50\u7684\u5C4B\u6A90\u7838\u574F\u4E86\uFF0C\u597D\u5728\u6CA1\u6709\u4F24\u5230\u4EBA\u3002",o:[["\u9A6C\u4E0A\u8BF7\u4EBA\u62A2\u4FEE",(n,e)=>{n.money-=Math.min(n.money,e*.8)},"\u5DE5\u5320\u5929\u4E00\u4EAE\u5C31\u52A8\u624B\uFF0C\u6CA1\u803D\u8BEF\u751F\u610F\u3002",-.8],["\u5148\u505C\u4E1A\u6536\u62FE",(n,e,t)=>{t.shut(2)},"\u90A3\u95F4\u94FA\u5B50\u56F4\u4E86\u8D77\u6765\uFF0C\u8FC7\u4E24\u5929\u624D\u80FD\u91CD\u65B0\u5F00\u95E8\u3002"]],if:n=>n.rooms.length>12},poet:{n:"\u5899\u4E0A\u7684\u8BD7",w:"scholar",d:"\u6709\u4E2A\u559D\u591A\u4E86\u7684\u4E66\u751F\uFF0C\u5728\u8336\u697C\u7684\u767D\u5899\u4E0A\u9898\u4E86\u4E00\u9996\u8BD7\uFF0C\u5B57\u5012\u5199\u5F97\u4E0D\u9519\uFF0C\u53EA\u662F\u5FD8\u4E86\u4ED8\u8D26\u3002",o:[["\u628A\u8BD7\u7559\u7740",n=>{n.mod.flow*=1.02},"\u540E\u6765\u771F\u6709\u4EBA\u4E13\u95E8\u6765\u770B\u8FD9\u9762\u5899\uFF0C\u8FD8\u6709\u4EBA\u7AD9\u5728\u5E95\u4E0B\u6284\u3002\u5BA2\u4EBA\u589E\u52A0\u3002"],["\u8BA9\u4ED6\u8D54\u94B1",(n,e)=>{n.money+=e*.7},"\u4E66\u751F\u9152\u9192\u4EE5\u540E\u7EA2\u7740\u8138\u8D54\u4E86\u94B1\uFF0C\u5899\u4E5F\u91CD\u65B0\u5237\u767D\u4E86\u3002",.7]],if:n=>n.rooms.some(e=>e.t==="tea")},rival:{n:"\u5C71\u4E0B\u7684\u65B0\u8336\u8086",w:"porter",d:"\u5C71\u811A\u4E0B\u65B0\u5F00\u4E86\u4E00\u95F4\u8336\u8086\uFF0C\u6D3E\u4EBA\u5728\u8DEF\u53E3\u62C9\u5BA2\uFF0C\u8336\u94B1\u8FD8\u53EA\u6536\u4E00\u534A\u3002",o:[["\u8BF7\u4EBA\u6765\u8BF4\u4E66",(n,e)=>{n.money-=Math.min(n.money,e),n.rep+=2},"\u8BF4\u4E66\u5148\u751F\u8FDE\u8BB2\u4E86\u51E0\u5929\uFF0C\u540D\u58F0\u4F20\u5230\u5C71\u4E0B\uFF0C\u8FDE\u90A3\u95F4\u8336\u8086\u7684\u5BA2\u4EBA\u90FD\u8DD1\u4E0A\u6765\u542C\u4E86\u3002\u53E3\u7891\u63D0\u9AD8\u3002",-1],["\u968F\u4ED6\u53BB\u5427",n=>{n.slow=n.day+3},"\u8FD9\u51E0\u5929\u4E0A\u5C71\u7684\u5BA2\u4EBA\u4F1A\u5C11\u4E00\u4E9B\uFF0C\u7B49\u65B0\u9C9C\u52B2\u8FC7\u53BB\u5C31\u597D\u4E86\u3002"]],if:n=>n.day>8},officer:{n:"\u5DE1\u68C0\u5230\u8BBF",w:"officer",d:"\u5DE1\u68C0\u5E26\u7740\u968F\u4ECE\u4E0A\u6765\uFF0C\u8BF4\u8981\u770B\u770B\u8FD9\u4E9B\u697C\u68AF\u548C\u680F\u6746\u7ED3\u4E0D\u7ED3\u5B9E\uFF0C\u770B\u5B8C\u4E86\u8FD8\u60F3\u5750\u4E0B\u6B47\u6B47\u811A\u3002",o:[["\u597D\u597D\u62DB\u5F85",(n,e)=>{n.money-=Math.min(n.money,e*.8),n.rep+=4},"\u5DE1\u68C0\u5403\u5F97\u9AD8\u5174\uFF0C\u56DE\u53BB\u4EE5\u540E\u6CA1\u5C11\u66FF\u4F60\u8BF4\u597D\u8BDD\u3002\u53E3\u7891\u63D0\u9AD8\u3002",-.8],["\u6309\u4EF7\u6536\u94B1",(n,e)=>{n.money+=e*.4,n.rep-=1},"\u4ED6\u7167\u6570\u4ED8\u4E86\u94B1\uFF0C\u8138\u8272\u4E0D\u592A\u597D\u770B\uFF0C\u5012\u4E5F\u6CA1\u8BF4\u4EC0\u4E48\u3002",.4]],if:n=>n.day>10}};var{W:M1,H:b1,D:_1,NX:Nt,NY:Jt,NZ:Di,fall:po}=Al,st=(n,e,t)=>n+","+e+","+t,pp=new Map,He=n=>{let e=pp.get(n);return e||pp.set(n,e=n.split(",").map(Number)),e},[w1,T1,S1,E1,A1]=Al.pil,ut=(n,e,t)=>n<0||n>=Nt?t<1:n>=w1&&n<=T1&&t>=S1&&t<=E1&&e<=A1?!0:e>=Jt?t<1:t<Al.rock[Math.max(0,e+1)][n],pn=22,cr=3,$r=[pn,0,cr+4],Ri=(n,e,t)=>Math.max(e,Math.min(t,n)),lo=(n,e,t)=>n>=0&&n<Nt&&e>=0&&e<Jt&&t>=0&&t<Di,R1=Array.from({length:Nt*Jt},(n,e)=>{let t=e%Nt,i=e/Nt|0;for(let s in Lt){let[r,a,o,c]=Lt[s].b;if(t>=r&&t<=a&&i>=o&&i<=c)return s}return""}),Ji=(n,e)=>n<0||n>=Nt||e<0||e>=Jt?"":R1[n+Nt*e],Ci=new Map(Object.entries(Lt).filter(([,n])=>n.at).map(([n,e])=>[st(...e.at),n])),As=Object.keys(Lt),Mp=(n,e)=>{let[t,i,s,r]=Lt[n].b,[a,o,c,l]=Lt[e].b;return t<=o+1&&a<=i+1&&s<=l+1&&c<=r+1&&!((t===o+1||a===i+1)&&(s===l+1||c===r+1))},le={deck:{n:"\u6728\u53F0",c:70,open:1,g:"path",d:"\u9732\u5929\u5E73\u53F0\uFF0C\u7528\u6765\u8FDE\u901A\u9053\u8DEF\uFF0C\u4E5F\u80FD\u8BA9\u5BA2\u4EBA\u505C\u4E0B\u6765\u770B\u666F\u3002\u6A2A\u5411\u6216\u524D\u540E\u62D6\u52A8\u53EF\u4EE5\u8FDE\u7EED\u94FA\u8BBE\u3002"},stair:{n:"\u697C\u68AF",c:140,open:1,g:"path",d:"\u901A\u5F80\u4E0A\u4E00\u5C42\uFF0C\u9876\u7AEF\u81EA\u5E26\u4E00\u5757\u6728\u53F0\u3002\u5BA2\u4EBA\u6BCF\u722C\u4E00\u5C42\u90FD\u4F1A\u6D88\u8017\u4E0D\u5C11\u4F53\u529B\u3002"},bridge:{n:"\u7D22\u6865",c:110,open:1,pop:4,g:"path",d:"\u4E24\u7AEF\u7CFB\u7262\u5C31\u80FD\u8DE8\u8FC7\u6DF1\u8C37\uFF0C\u6700\u957F\u5341\u683C\u3002\u6865\u4E0B\u4ECD\u53EF\u7167\u5E38\u5EFA\u9020\uFF0C\u6865\u9762\u4E0A\u4E0D\u80FD\u76D6\u623F\u3002"},lift:{n:"\u540A\u7BEE",c:240,open:1,pop:12,g:"path",d:"\u5411\u4E0A\u62D6\u52A8\u4FEE\u4E00\u53E3\u7AD6\u4E95\uFF0C\u5BA2\u4EBA\u4E58\u540A\u7BEE\u4E0A\u4E0B\u51E0\u4E4E\u4E0D\u8D39\u4F53\u529B\u3002\u540C\u65F6\u80FD\u8F7D\u7684\u4EBA\u6709\u9650\uFF0C\u4EBA\u591A\u4E86\u8981\u6392\u961F\u3002"},dock:{n:"\u4E91\u821F\u6E21",c:3600,own:1,pop:52,wk:9,loud:.3,g:"path",d:"\u4E91\u6D77\u4E0A\u7684\u6E21\u53E3\uFF0C\u5BA2\u4EBA\u4E58\u8239\u76F4\u63A5\u5230\u8FBE\u8FD9\u4E00\u5C42\uFF0C\u4E0D\u5FC5\u4ECE\u5C71\u95E8\u722C\u4E0A\u6765\u3002\u524D\u65B9\u5FC5\u987B\u5F00\u9614\u3002"},home:{n:"\u6C11\u5C45",c:210,own:1,loud:0,g:"live",d:"\u6709\u7A7A\u5E8A\u4F4D\u5C31\u4F1A\u6709\u4EBA\u642C\u6765\uFF0C\u4F4F\u6237\u4F1A\u81EA\u5DF1\u53BB\u5E97\u91CC\u5E72\u6D3B\uFF0C\u4E5F\u4EA4\u623F\u79DF\u3002\u666F\u8272\u8D8A\u597D\u3001\u73AF\u5883\u8D8A\u5B89\u9759\uFF0C\u623F\u79DF\u8D8A\u9AD8\u3002"},tea:{n:"\u8336\u697C",c:240,need:"thirst",p:17,cap:3,stay:50,loud:.12,rest:38,wk:3,g:"shop",d:"\u4F9B\u5BA2\u4EBA\u4F11\u606F\u996E\u8336\u3002\u89C6\u91CE\u8D8A\u5F00\u9614\u3001\u73AF\u5883\u8D8A\u5B89\u9759\uFF0C\u8336\u4EF7\u8D8A\u9AD8\u3002"},food:{n:"\u9762\u9986",c:270,need:"hunger",p:16,cap:4,stay:40,loud:.35,smoke:1,rest:16,wk:3,g:"shop",d:"\u5468\u56F4\u8D8A\u70ED\u95F9\uFF0C\u751F\u610F\u8D8A\u597D\u3002\u6CB9\u70DF\u4F1A\u5F71\u54CD\u6B63\u4E0A\u65B9\u7684\u4E09\u5C42\u697C\u3002"},shop:{n:"\u6742\u8D27\u94FA",c:300,pop:5,need:"fun",p:20,cap:3,stay:20,loud:.2,rest:0,wk:3,g:"shop",d:"\u51FA\u552E\u706F\u7B3C\u548C\u571F\u4EA7\u3002\u76F8\u90BB\u7684\u5E97\u94FA\u79CD\u7C7B\u8D8A\u591A\uFF0C\u6536\u5165\u8D8A\u9AD8\u3002"},inn:{n:"\u5BA2\u623F",c:340,pop:8,need:"sleep",p:98,cap:1,stay:540,loud:0,rest:100,wk:3,g:"shop",d:"\u4F9B\u5BA2\u4EBA\u8FC7\u591C\u3002\u7A97\u5916\u666F\u8272\u8D8A\u597D\uFF0C\u623F\u4EF7\u8D8A\u9AD8\uFF0C\u566A\u97F3\u3001\u6CB9\u70DF\u548C\u6F6E\u6C14\u90FD\u4F1A\u8BA9\u623F\u4EF7\u4E0B\u964D\u3002"},bath:{n:"\u6C64\u6C60",c:560,pop:20,need:"bath",p:44,cap:3,stay:70,loud:.1,damp:.25,rest:55,wk:3,g:"shop",d:"\u79BB\u7011\u5E03\u8D8A\u8FD1\uFF0C\u4EF7\u683C\u8D8A\u9AD8\u3002\u4F1A\u4F7F\u76F8\u90BB\u7684\u623F\u95F4\u53D7\u6F6E\u3002"},stage:{n:"\u620F\u53F0",c:700,pop:28,need:"opera",p:18,cap:6,stay:90,loud:1,rest:10,wk:3,g:"shop",d:"\u566A\u97F3\u5F88\u5927\uFF0C\u4F46\u80FD\u7ED9\u76F8\u90BB\u7684\u8336\u697C\u548C\u9762\u9986\u5E26\u6765\u751F\u610F\u3002\u53F0\u524D\u94FA\u4E0A\u6728\u53F0\uFF0C\u89C2\u4F17\u5C31\u6709\u5730\u65B9\u7AD9\u7740\u770B\u620F\u3002"},shrine:{n:"\u5C71\u795E\u5E99",c:620,pop:36,need:"pray",p:26,cap:4,stay:30,loud:.05,rest:5,wk:3,g:"shop",d:"\u5EFA\u5F97\u8D8A\u9AD8\u9999\u706B\u8D8A\u65FA\uFF0C\u4F46\u5468\u56F4\u4E0D\u80FD\u592A\u5435\u3002"},school:{n:"\u4E66\u9662",c:780,pop:42,need:"learn",p:30,cap:4,stay:80,loud:.05,rest:20,wk:3,g:"shop",d:"\u4F9B\u8BFB\u4E66\u4EBA\u843D\u811A\uFF0C\u9644\u8FD1\u7684\u4F4F\u6237\u5B66\u624B\u827A\u4E5F\u66F4\u5FEB\u3002\u5468\u56F4\u9700\u8981\u4FDD\u6301\u5B89\u9759\u3002"},field:{n:"\u68AF\u7530",c:130,own:1,pop:10,wk:5,loud:0,g:"make",d:"\u53EA\u80FD\u5F00\u5728\u9732\u5929\u7684\u5C71\u77F3\u5730\u9762\u4E0A\u3002\u6BCF\u5929\u51FA\u4EA7\u8336\u53F6\u6216\u7C73\u9762\uFF0C\u4E0D\u7528\u518D\u82B1\u94B1\u8FDB\u8D27\u3002"},craft:{n:"\u7AF9\u6728\u574A",c:360,own:1,pop:16,wk:2,loud:.45,g:"make",d:"\u6BCF\u5929\u51FA\u4EA7\u571F\u4EA7\u6216\u67F4\u70AD\uFF0C\u7528\u4E0D\u5B8C\u7684\u81EA\u52A8\u5356\u51FA\u3002\u5E72\u6D3B\u7684\u58F0\u97F3\u4E0D\u5C0F\u3002"},tower:{n:"\u671B\u4E91\u5854",c:1500,pop:64,need:"climb",p:30,cap:5,stay:45,loud:.05,rest:0,wk:99,g:"make",d:"\u53EF\u4EE5\u5728\u5854\u9876\u4E00\u5C42\u4E00\u5C42\u7EE7\u7EED\u5F80\u4E0A\u52A0\u3002\u5854\u8D8A\u9AD8\uFF0C\u95E8\u7968\u8D8A\u8D35\uFF0C\u8FDC\u8FDC\u770B\u89C1\u5854\u3001\u7279\u610F\u8D76\u6765\u7684\u4EBA\u4E5F\u8D8A\u591A\u3002"}},Li=Object.keys(le),Pl=Li.filter(n=>le[n].need),ea=[["path","\u9053\u8DEF"],["live","\u4F4F\u5904"],["shop","\u5E97\u94FA"],["make","\u4F5C\u574A\u4E0E\u9AD8\u5854"],["deco","\u88C5\u9970"]],Il={thirst:"\u60F3\u559D\u8336",hunger:"\u60F3\u5403\u996D",fun:"\u60F3\u901B\u901B",opera:"\u60F3\u542C\u620F",sleep:"\u60F3\u8FC7\u591C",bath:"\u60F3\u6CE1\u6C64",pray:"\u6765\u4E0A\u9999",learn:"\u6765\u8BFB\u4E66",climb:"\u60F3\u767B\u9AD8"},Ts=[{k:"porter",n:"\u811A\u592B",w:5,purse:60,st:150,need:{hunger:1,thirst:.7},view:.3},{k:"scholar",n:"\u4E66\u751F",w:4,purse:120,st:85,need:{thirst:1,learn:.8,fun:.3,opera:.3,sleep:.5},view:1.5},{k:"family",n:"\u4E00\u5BB6\u5B50",w:4,purse:170,st:80,need:{hunger:.9,fun:.8,opera:.45,thirst:.5,sleep:.2,climb:.4},view:.8},{k:"pilgrim",n:"\u9999\u5BA2",w:3,purse:110,st:130,need:{pray:1,thirst:.6,hunger:.5,sleep:.2},view:.6},{k:"merchant",n:"\u5546\u4EBA",w:2,purse:360,st:65,need:{sleep:.8,bath:.8,hunger:.7,fun:.4,opera:.4},view:1},{k:"fan",n:"\u620F\u8FF7",w:2,purse:190,st:90,need:{opera:1.2,thirst:.8,hunger:.4},view:.4},{k:"noble",n:"\u8D35\u5BA2",w:1.6,purse:900,st:48,need:{sleep:.9,bath:.9,opera:.6,fun:.7,thirst:.5,climb:.5},view:1.2,rep:45},{k:"artist",n:"\u96C5\u58EB",w:2,purse:320,st:75,need:{thirst:1,climb:.9,learn:.4,sleep:.7},view:2,rep:35}],_s={sun:{n:"\u6674",w:5,f:1,m:{},d:""},sea:{n:"\u4E91\u6D77",w:2,f:1.1,m:{tea:1.3,inn:1.25,tower:1.4},g:{artist:2.5},d:"\u4E91\u6D77\u6F2B\u4E0A\u5C71\u8170\uFF0C\u6765\u770B\u666F\u7684\u5BA2\u4EBA\u589E\u591A\uFF0C\u8336\u697C\u3001\u5BA2\u623F\u548C\u671B\u4E91\u5854\u7684\u4EF7\u683C\u4E0A\u6DA8\u3002"},rain:{n:"\u96E8",w:2.2,f:.75,m:{tea:1.3,bath:1.4,inn:1.2},d:"\u5C71\u8DEF\u6E7F\u6ED1\uFF0C\u5BA2\u4EBA\u51CF\u5C11\uFF0C\u4F46\u8336\u697C\u3001\u6C64\u6C60\u548C\u5BA2\u623F\u7684\u4EF7\u683C\u4E0A\u6DA8\u3002"},snow:{n:"\u96EA",w:3.2,f:.8,m:{bath:1.3,food:1.2},d:"\u4E0B\u96EA\u4E86\uFF0C\u8D70\u5C71\u8DEF\u7684\u4EBA\u5C11\u4E86\uFF0C\u6765\u6CE1\u6C64\u548C\u5403\u70ED\u9762\u7684\u53CD\u5012\u66F4\u591A\u3002"},fair:{n:"\u5E99\u4F1A",w:1.4,f:1.4,m:{shrine:1.4,shop:1.3,stage:1.2},g:{pilgrim:3,fan:2},d:"\u9999\u5BA2\u548C\u620F\u8FF7\u7EB7\u7EB7\u4E0A\u5C71\uFF0C\u5C71\u795E\u5E99\u3001\u6742\u8D27\u94FA\u548C\u620F\u53F0\u7684\u4EF7\u683C\u4E0A\u6DA8\uFF0C\u665A\u4E0A\u8FD8\u6709\u70DF\u706B\u3002"},caravan:{n:"\u5546\u961F",w:1.4,f:1.05,m:{inn:1.15},g:{merchant:5},d:"\u6709\u5546\u961F\u9014\u7ECF\u6B64\u5730\uFF0C\u51FA\u624B\u9614\u7EF0\u7684\u5546\u4EBA\u589E\u591A\u3002"}},hi=n=>Math.floor((n.day-1)/rr)%4,Ll=n=>(n.day-1)%rr+1,ci=n=>_s[n.wx]||_s.sun,C1=(n,e)=>{if(e<3)return"sun";let t=Math.floor((e-1)/rr)%4===3,i=Object.keys(_s).filter(r=>(r==="sun"||r!==n.nx)&&r!==(t?"rain":"snow")),s=pt(n)*i.reduce((r,a)=>r+_s[a].w,0);for(let r of i)if((s-=_s[r].w)<=0)return r;return"sun"},pt=n=>{n.rs=n.rs+1831565813|0;let e=Math.imul(n.rs^n.rs>>>15,1|n.rs);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296},Qu=()=>({wage:0,buy:0,build:0,rent:0,sell:0});function hr(n=1,e=!1){let t={v:3,free:e,rs:n|0,day:1,min:420,wx:"sun",nx:"sun",money:e?999999:2e3,rep:12,land:e?As.slice():["gate"],rooms:[],nid:1,staff:[],sid:1,guests:[],gid:1,spawn:0,stock:{tea:40,rice:40,ware:0,wood:0},auto:1,mk:{tea:1,rice:1,ware:1,wood:1},used:{},use0:{},rcs:["t0","f0","s0","b0","c0","c1","g0","g1"],deco:{},plans:[],offer:null,owe:0,sz:0,top:0,town:[],stars:[],evs:[],ask:null,askd:0,evday:5,slow:0,miss:{},missY:{},led:Qu(),mul:Object.fromEntries(Pl.map(i=>[i,1])),mod:{loud:0,spring:0,smoke:3,quiet:1,adj:0,climb:1,reach:0,cost:1,flow:1,view:1,shrine:0,lift:1,yield:1,bed:0,boat:1,bamboo:0,teahill:0,fame:0},cnt:{top:0,all:0,maxg:0,maxi:0},today:{inc:0,guests:0},hist:[]};return ur(t),e&&(t.rcs=Object.keys(ln),t.mod.bamboo=t.mod.teahill=1),t}function ur(n){Object.defineProperty(n,"grid",{value:new Map,enumerable:!1,writable:!0,configurable:!0}),Object.defineProperty(n,"byId",{value:new Map,enumerable:!1,writable:!0,configurable:!0});for(let e of n.rooms){n.byId.set(e.id,e);for(let t of e.cells)n.grid.set(t,e)}Hn(n)}var yt=(n,e,t,i)=>n.grid.get(st(e,t,i)),co=(n,e,t)=>n.land.includes(Ji(e,t)),Nl=n=>n.staff.length,Zu=n=>{let e=0;for(;e<Si.length-1&&Nl(n)>=Si[e+1][0];)e++;return e},ei=(n,e)=>n.free||!le[e].pop||n.top>=le[e].pop,ji=(n,e,t,i)=>lo(e,t,i)&&!ut(e,t,i)&&co(n,e,t)&&(!!yt(n,e,t,i)||ut(e,t-1,i))&&!(!n.free&&t===0&&i===$r[2]&&e===pn+3),Ou=(n,e)=>n===po&&e<2;function Fl(n,e,t,i){for(let s=1;s<=4;s++){if(ut(e,t-s,i))return s-1;if(yt(n,e,t-s,i)||t-s<-1)return-1}return-1}function Bu(n,e,t,i){if(ut(e,t-1,i))return 0;let s=yt(n,e,t-1,i);if(s)return s.t==="bridge"?99:s.sup||0;if(Fl(n,e,t,i)>=0)return 0;let r=99;if(i>0&&ut(e,t,i-1))return 1;for(let[a,o]of[[e,i-1],[e-1,i],[e+1,i]]){let c=yt(n,a,t,o);c&&a>=0&&c.t!=="bridge"&&(r=Math.min(r,(c.sup||0)+1))}return r}var bp=(n,e)=>n.rooms.reduce((t,i)=>t+(le[i.t].open===le[e].open?i.n:0),0),Vn=(n,e)=>{let t=e,i;for(;(i=yt(n,t.x,t.y-1,t.z))&&i.t==="tower";)t=i;return t},Wn=(n,e)=>{let t=1;for(;(yt(n,e.x,e.y+t,e.z)||0).t==="tower";)t++;return t},_p=(n,e)=>e?1+n*.004:1+n*.012+(n/90)**2,ws=(n,e,t,i,s)=>{if(n.free)return 0;let r=le[e].c*t*(1+i*.05)*_p(bp(n,e),le[e].open)*n.mod.cost;if(e==="tower"&&s){let a=yt(n,s[0],s[1]-1,s[2]);a&&a.t==="tower"&&(r*=1.17**Wn(n,Vn(n,a)))}return e==="dock"&&(r*=1+.8*n.rooms.filter(a=>a.t==="dock").length),Math.round(r/5)*5},wp={deck:8,bridge:10,lift:8,field:6};function ta(n,e,t){let[i,s,r]=n,a=[],o=(wp[t]||5)-1;if(t==="stair"||t==="tower"||t==="dock")return[n];if(t==="lift"){let d=Ri(e[1]-s,0,o);for(let p=0;p<=d;p++)a.push([i,s+p,r]);return a}let c=(t==="deck"||t==="bridge")&&e[2]!=null&&Math.abs(e[2]-r)>Math.abs(e[0]-i),l=c?e[2]-r:e[0]-i,h=Math.sign(l),u=Math.min(o,Math.abs(l));for(let d=0;d<=u;d++)a.push(c?[i,s,r+h*d]:[i+h*d,s,r]);return a.sort((d,p)=>d[0]-p[0]||d[2]-p[2])}var D1=(n,e,t,i,s)=>{if(ut(e,t,i)||ut(e,t-1,i))return!0;let r=yt(n,e,t,i);return!!r&&r!==s&&r.t!=="bridge"},P1=n=>{let e=n[0],t=n[n.length-1],i=n.length>1&&e[2]!==t[2];return n.length===1?null:i?[[e[0],e[1],e[2]-1],[t[0],t[1],t[2]+1]]:[[e[0]-1,e[1],e[2]],[t[0]+1,t[1],t[2]]]},Tp=(n,e,t)=>{let i=r=>D1(n,...r,t);if(e.length===1){let[r,a,o]=e[0];return i([r-1,a,o])&&i([r+1,a,o])||i([r,a,o-1])&&i([r,a,o+1])}let s=P1(e);return(i(s[0])||ut(e[0][0],e[0][1]-1,e[0][2]))&&(i(s[1])||ut(e.at(-1)[0],e.at(-1)[1]-1,e.at(-1)[2]))};function fr(n,e,t){let i=(u,d)=>({ok:0,m:u,c:d}),s=t[0][1];if(!ei(n,e))return i(`\u4F4F\u6237\u8FBE\u5230${le[e].pop}\u4EBA\u540E\u5F00\u653E`);for(let[u,d,p]of t){if(!lo(u,d,p))return i("\u8D85\u51FA\u53EF\u5EFA\u9020\u8303\u56F4");if(ut(u,d,p))return i("\u6B64\u5904\u662F\u5C71\u4F53");if(yt(n,u,d,p))return i("\u6B64\u5904\u5DF2\u6709\u5EFA\u7B51");if(!co(n,u,d))return i(`\u300C${Lt[Ji(u,d)].n}\u300D\u5C1A\u672A\u4E70\u4E0B`);if(Ou(u,p))return i("\u6B64\u5904\u662F\u7011\u5E03");if(Ci.has(st(u,d,p)))return i(`\u6B64\u5904\u662F${Lt[Ci.get(st(u,d,p))].n}\u7684\u53E4\u8FF9`);if(Ci.has(st(u,d-1,p)))return i("\u53E4\u8FF9\u4E0A\u65B9\u4E0D\u80FD\u5EFA\u9020");if(d===0&&p===$r[2]&&u>=pn&&u<pn+4)return i(u===pn?"\u5C71\u95E8\u524D\u9700\u8981\u4FDD\u7559\u901A\u9053":"\u8FD9\u91CC\u662F\u8D27\u573A\u548C\u8FCE\u5BA2\u7684\u7A7A\u5730");let g=yt(n,u,d-1,p),x=yt(n,u,d+1,p);if(g&&(g.t==="bridge"||g.t==="field"))return i(`${le[g.t].n}\u4E0A\u65B9\u4E0D\u80FD\u5EFA\u9020`);if(g&&g.t==="shrine")return i("\u5C71\u795E\u5E99\u4E0A\u65B9\u4E0D\u80FD\u518D\u5EFA\u9020");if(g&&g.t==="tower"&&e!=="tower")return i("\u5854\u9876\u53EA\u80FD\u7EE7\u7EED\u52A0\u9AD8");if(e==="stair"&&(d+1>=Jt||ut(u,d+1,p)||Ou(u,p)))return i("\u4E0A\u65B9\u6CA1\u6709\u7A7A\u95F4\uFF0C\u65E0\u6CD5\u4FEE\u5EFA\u697C\u68AF");if(e==="stair"&&!co(n,u,d+1))return i(`\u4E0A\u65B9\u7684\u300C${Lt[Ji(u,d+1)].n}\u300D\u5C1A\u672A\u4E70\u4E0B`);if(e==="field"){if(!ut(u,d-1,p))return i("\u68AF\u7530\u53EA\u80FD\u5F00\u5728\u5C71\u77F3\u5730\u9762\u4E0A");for(let m=1;m<6;m++)if(yt(n,u,d+m,p)||ut(u,d+m,p))return i("\u68AF\u7530\u4E0A\u65B9\u5FC5\u987B\u9732\u5929")}if(e==="dock"){for(let m=p+1;m<Di;m++)if(yt(n,u,d,m)||ut(u,d,m)||ut(u,d-1,m)||ut(u,d-2,m))return i("\u6E21\u53E3\u524D\u65B9\u5FC5\u987B\u662F\u5F00\u9614\u7684\u4E91\u6D77")}if(le[e].g!=="path"||e==="deck")for(let m=2;m<6;m++){let f=yt(n,u,d-m,p);if(f&&f.t==="field")return i("\u4F1A\u906E\u4F4F\u4E0B\u65B9\u7684\u68AF\u7530");if(f)break}}if(e==="bridge"){if(!Tp(n,t))return i("\u7D22\u6865\u4E24\u7AEF\u90FD\u8981\u7CFB\u5728\u5C71\u77F3\u6216\u5EFA\u7B51\u4E0A");let u=ws(n,e,t.length,s);return n.money<u?{ok:0,c:u,sup:0,m:"\u91D1\u94B1\u4E0D\u8DB3"}:{ok:1,c:u,sup:0}}if(e==="lift"){let u=0,d=Bu(n,...t[0]);if(d>2+n.mod.reach)return i("\u4E0B\u65B9\u7F3A\u5C11\u652F\u6491");for(let p of t)u+=ws(n,e,1,p[1]);return n.money<u?{ok:0,c:u,sup:d,m:"\u91D1\u94B1\u4E0D\u8DB3"}:{ok:1,c:u,sup:d}}let r=t.map(u=>Bu(n,...u)),a=Math.min(...r),o=Math.max(...r.map((u,d)=>Math.min(u,a+Math.min(...r.map((p,g)=>p===a?Math.abs(d-g):99))))),c=2+n.mod.reach;if(o>c)return i(a>90?"\u4E0B\u65B9\u7F3A\u5C11\u652F\u6491":"\u60AC\u7A7A\u4F38\u51FA\u8FC7\u8FDC\uFF0C\u65E0\u6CD5\u652F\u6491");let l=0;for(let[u,,d]of t){let p=0;for(;yt(n,u,s-1-p,d);)p++;l=Math.max(l,p)}if(o>0&&l>=5-Math.min(2,o))return i("\u60AC\u7A7A\u7684\u5E95\u5C42\u65E0\u6CD5\u627F\u53D7\u66F4\u591A\u697C\u5C42");let h=ws(n,e,t.length,s,t[0]);return n.money<h?{ok:0,c:h,sup:o,m:"\u91D1\u94B1\u4E0D\u8DB3"}:{ok:1,c:h,sup:o}}function Rl(n,e,t,i,s){let r={id:n.nid++,t:e,x:t[0][0],y:t[0][1],z:t[0][2],n:t.length,cells:t.map(a=>st(...a)),sup:i,paid:s,inc:0,last:0};n.rooms.push(r),n.byId.set(r.id,r);for(let a of r.cells)n.grid.set(a,r);return r}var na=n=>{let e=0,t=0;for(let i of n.cells){let s=He(i);e+=s[0],t+=s[2]}return[e/n.n+.5,n.y,t/n.n+.5]};function mo(n){let e=0;for(let t of n.rooms.slice())t.t==="stair"&&t.y+1<Jt&&!ut(t.x,t.y+1,t.z)&&!yt(n,t.x,t.y+1,t.z)&&(Rl(n,"deck",[[t.x,t.y+1,t.z]],t.sup,0).auto=1,e++);return e&&Hn(n),e}function dr(n,e,t){let i=fr(n,e,t);if(!i.ok)return i;n.money-=i.c,n.led.build+=i.c;let s=[];if(e==="lift"||e==="deck"&&t.length>1&&t[0][2]!==t[1][2])for(let r of t)s.push(Rl(n,e,[r],e==="lift"?i.sup:Math.min(i.sup,Bu(n,...r)),Math.round(i.c/t.length)));else s.push(Rl(n,e,t,i.sup,i.c));if(e==="stair"&&mo(n),!n.free&&!le[e].open)for(let r of s)r.wip=60+30*r.n;return Hn(n),Ds(n),{ok:1,room:s[0],all:s,c:i.c}}var ui=new WeakMap;function Hn(n){ui.set(n,{fx:new Map,pr:new Map,fl:new Map,reach:null,crew:null,town:null,wk:null})}function Gn(n){let e=ui.get(n);e.pr.clear(),e.crew=null,e.pull=null}var Cl=Nt*Jt*Di,go=(n,e,t)=>n+Nt*(e+Jt*t),Sp=n=>[n%Nt,(n/Nt|0)%Jt,n/(Nt*Jt)|0],ku=n=>go(...He(n)),zu=n=>st(...Sp(n));function Ep(){let n=[],e=[];return{push(t,i){let s=n.length;for(n.push(t),e.push(i);s;){let r=s-1>>1;if(e[r]<=i)break;n[s]=n[r],e[s]=e[r],s=r}n[s]=t,e[s]=i},pop(){let t=[n[0],e[0]],i=n.pop(),s=e.pop(),r=n.length;if(r){let a=0;for(;;){let o=2*a+1;if(o>=r||(o+1<r&&e[o+1]<e[o]&&o++,e[o]>=s))break;n[a]=n[o],e[a]=e[o],a=o}n[a]=i,e[a]=s}return t},get n(){return n.length}}}var Yu=[[1,0],[-1,0],[0,1],[0,-1]];function I1(n,e,t,i){let s=[];for(let[c,l]of Yu)ji(n,e+c,t,i+l)&&s.push([e+c,t,i+l,1]);let r=yt(n,e,t,i),a=yt(n,e,t+1,i),o=yt(n,e,t-1,i);return r&&r.t==="stair"&&ji(n,e,t+1,i)&&s.push([e,t+1,i,7*n.mod.climb]),o&&o.t==="stair"&&s.push([e,t-1,i,3]),r&&r.t==="lift"&&(a&&a.t==="lift"&&s.push([e,t+1,i,1.5]),o&&o.t==="lift"&&s.push([e,t-1,i,1.5])),s}function L1(n){let e=ui.get(n);if(e.wk)return e.wk;let t=e.wk=new Uint8Array(Cl);for(let i=0,s=0;i<Di;i++)for(let r=0;r<Jt;r++)for(let a=0;a<Nt;a++,s++)!ut(a,r,i)&&ut(a,r-1,i)&&ji(n,a,r,i)&&(t[s]=1);for(let i of n.rooms)for(let s of i.cells){let[r,a,o]=He(s);ji(n,r,a,o)&&(t[go(r,a,o)]=1|(i.t==="stair"?2:i.t==="lift"?4:0))}return t}var ar=Nt,Uu=Nt*Jt;function Ku(n,e){let t=L1(n),i=new Float32Array(Cl).fill(1/0),s=new Int32Array(Cl).fill(-1),r=Ep(),a=7*n.mod.climb;for(let h of e){let u=go(...h);i[u]=0,r.push(u,0)}let o,c,l=(h,u)=>{t[h]&&c+u<i[h]-1e-4&&(i[h]=c+u,s[h]=o,r.push(h,c+u))};for(;r.n;){if([o,c]=r.pop(),c>i[o]+1e-4)continue;let h=o%Nt,u=(o/Nt|0)%Jt,d=o/Uu|0,p=t[o];h+1<Nt&&l(o+1,1),h&&l(o-1,1),d+1<Di&&l(o+Uu,1),d&&l(o-Uu,1),u+1<Jt&&(p&2&&l(o+ar,a),p&4&&t[o+ar]&4&&l(o+ar,1.5)),u&&(t[o-ar]&2&&l(o-ar,3),p&4&&t[o-ar]&4&&l(o-ar,1.5))}return{d:i,p:s,get:h=>i[ku(h)],has:h=>i[ku(h)]<1/0}}var Ap=(n,e)=>{let t=ui.get(n).fl,i=t.get(e);return i||(t.size>120&&t.delete(t.keys().next().value),t.set(e,i=Ku(n,[He(e)]))),i},xo=n=>n.rooms.filter(e=>e.t==="dock"&&!(e.wip>0)),Ju=n=>[$r,...xo(n).map(e=>[e.x,e.y,e.z])];function Ul(n){let e=ui.get(n);return e.reach||(e.reach=Ku(n,Ju(n)))}var Pi=(n,e)=>{let t=Ul(n);return e.cells.some(i=>t.has(i))},N1=(n,e)=>{let t=[e],i=ku(e),s=0;for(;n.p[i]>=0&&s++<600;)i=n.p[i],t.push(zu(i));return t.reverse()},vo=(n,e)=>{let t=Ul(n),i=(s,r,a)=>lo(s,r,a)&&t.d[go(s,r,a)]<1/0;return e.some(([s,r,a])=>i(s,r,a)||Yu.some(([o,c])=>i(s+o,r,a+c)))};function Ol(n,e){if(Pi(n,e))return{ok:0,steps:[],c:0};let t=new Set,i=new Set(e.cells),s=JSON.stringify({...n,guests:[],hist:[],staff:[]}),r=Ul(n),a=(o,c,l)=>lo(o,c,l)&&!ut(o,c,l)&&co(n,o,c)&&!Ou(o,l)&&!Ci.has(st(o,c,l))&&!(yt(n,o,c-1,l)&&["bridge","field","tower","shrine"].includes(yt(n,o,c-1,l).t));for(let o=0;o<12;o++){let c=new Map,l=new Map,h=Ep();for(let b=0;b<Cl;b++)r.d[b]<1/0&&(c.set(zu(b),0),h.push(b,0));let u=null;for(;h.n;){let[b,w]=h.pop(),_=zu(b);if(w>c.get(_))continue;if(i.has(_)){u=_;break}let[T,E,M]=Sp(b),S=yt(n,T,E,M),C=(U,F,O,H,ne)=>{let G=ji(n,U,F,O);if(!G&&!a(U,F,O))return;let ee=st(U,F,O);if(!G&&t.has(ee))return;let se=w+H+(G?.01:ne?1:le.deck.c);c.get(ee)<=se||(c.set(ee,se),l.set(ee,[_,ne]),h.push(go(U,F,O),se))};for(let[U,F]of Yu)lo(T+U,E,M+F)&&!ut(T+U,E,M+F)&&C(T+U,E,M+F,0,0);E+1<Jt&&!ut(T,E+1,M)&&(S&&S.t==="stair"?C(T,E+1,M,0,0):(!S||S.t==="deck"&&S.n===1)&&!t.has("^"+_)&&!(M===$r[2]&&E===0&&T<pn+4&&T>=pn)&&a(T,E+1,M)&&C(T,E+1,M,le.stair.c,1));let I=yt(n,T,E-1,M);I&&I.t==="stair"?C(T,E-1,M,0,0):!I&&E>0&&!ut(T,E-1,M)&&!t.has("^"+st(T,E-1,M))&&a(T,E-1,M)&&C(T,E-1,M,le.stair.c,2)}if(!u)return null;let d=[];for(let b=u;b;b=l.has(b)?l.get(b)[0]:null)d.push([b,l.has(b)?l.get(b)[1]:0]);d.reverse();let p=new Map;d.forEach(([b,w],_)=>{w===1&&p.set(d[_-1][0],"stair"),w===2?p.set(b,"stair"):!ji(n,...He(b))&&!p.has(b)&&p.set(b,"deck")});let g=JSON.parse(s);ur(g),g.money=1e12;let x=[...p],m=null,f=x.slice(),v=0;for(;f.length&&v++<60;){let b=f.length;if(f=f.filter(([w,_])=>{let T=He(w),E=yt(g,...T);return E&&_==="deck"?!1:E&&_==="stair"?(E.t==="stair"||Rp(g,E),!1):!dr(g,_,[T]).ok}),f.length===b){m=f[0];break}}if(m){t.add(m[0]),m[1]==="stair"&&t.add("^"+m[0]);continue}let y=g.byId.get(e.id);if(!Pi(g,y)){t.add(x[0]?x[0][0]:"");continue}return{ok:1,steps:x,c:n.free?0:Math.round(1e12-g.money)}}return null}function Rp(n,e){let t=[e.x,e.y,e.z];Gu(n,e);let i=ws(n,"stair",1,e.y);n.money-=i,n.led.build+=i,Rl(n,"stair",[t],e.sup,i+e.paid),mo(n),Hn(n)}function ju(n,e){let t=Ol(n,e);if(!t||!t.ok)return{m:"\u9644\u8FD1\u6CA1\u6709\u5408\u9002\u7684\u4F4D\u7F6E\uFF0C\u8BF7\u624B\u52A8\u4FEE\u5EFA"};if(n.money<t.c)return{m:"\u91D1\u94B1\u4E0D\u8DB3"};let i=t.steps,s=0,r=[];for(;i.length&&s++<60;)i=i.filter(([a,o])=>{let c=He(a),l=yt(n,...c);return r.push(c,[c[0],c[1]+1,c[2]]),l&&o==="deck"?!1:l?(l.t!=="stair"&&Rp(n,l),!1):!dr(n,o,[c]).ok});return{ok:1,c:t.c,cs:r}}function Gu(n,e){n.rooms.splice(n.rooms.indexOf(e),1),n.byId.delete(e.id);for(let t of e.cells)n.grid.delete(t)}function Hu(n,e){if(e.t!=="bridge")for(let i of e.cells){let[s,r,a]=He(i);if(yt(n,s,r+1,a))return"\u4E0A\u65B9\u8FD8\u6709\u5EFA\u7B51\uFF0C\u65E0\u6CD5\u62C6\u9664"}let t=n.rooms.filter(i=>i!==e&&i.y===e.y);return t.some(i=>i.t==="bridge"&&e.t!=="bridge"&&!Tp(n,i.cells.map(He),e))?"\u6709\u7D22\u6865\u7CFB\u5728\u8FD9\u91CC\uFF0C\u65E0\u6CD5\u62C6\u9664":t.some(i=>i.sup>e.sup&&i.cells.some(s=>{let[r,,a]=He(s);return e.cells.some(o=>{let[c,,l]=He(o);return Math.abs(c-r)+Math.abs(l-a)===1})}))?"\u76F8\u90BB\u7684\u60AC\u7A7A\u5EFA\u7B51\u4F9D\u9760\u5B83\u652F\u6491\uFF0C\u65E0\u6CD5\u62C6\u9664":""}function $u(n,e){if(e.t==="stair"){let i=yt(n,e.x,e.y+1,e.z);i&&i.auto&&!Hu(n,i)&&(Gu(n,i),Hn(n))}let t=Hu(n,e);if(t)return t;Gu(n,e);for(let i of n.staff)i.r===e.id&&(i.r=0),i.h===e.id&&(i.h=0);for(let i of e.cells)delete n.deco[i];n.free||(n.money+=Math.round(e.paid*.7));for(let i of n.guests)(i.in===e.id||i.go===e.id)&&(i.in=0,i.go=0,i.path=null,i.wait=0);return Hn(n),Cs(n),Ds(n),""}var ia=(n,e)=>!n.land.includes(e)&&n.land.some(t=>Mp(t,e)),sa=(n,e)=>n.free?0:Math.round(Lt[e].c*(1+.12*Math.max(0,n.land.length-1))/50)*50;function ef(n,e){if(!ia(n,e))return"\u8981\u5148\u4E70\u4E0B\u76F8\u90BB\u7684\u5C71\u5D16";let t=sa(n,e);return n.money<t?"\u91D1\u94B1\u4E0D\u8DB3":(n.money-=t,n.led.build+=t,n.land.push(e),Lt[e].on(n),Hn(n),"")}function ho(n,e,t,i){let s=1;for(let r=i+1;r<Di+1;r++){if(r<Di&&ut(e,t,r))return .05;let a=yt(n,e,t,r);a&&(s*=a.t==="bridge"?.95:le[a.t].open||a.t==="field"?.8:.28)}return s}var mp=new WeakMap,F1=n=>{let e=mp.get(n);return(!e||e.length!==n.cells.length)&&mp.set(n,e=n.cells.map(He)),e},Vu=(n,e)=>{let t=9801,i=F1(n);for(let s=0;s<i.length;s++){let r=i[s];for(let a=0;a<e.length;a++){let o=e[a],c=r[0]-o[0],l=(r[1]-o[1])*1.1,h=r[2]-o[2],u=c*c+l*l+h*h;u<t&&(t=u)}}return Math.sqrt(t)};function Bl(n,e,t,i){let s=t[0][1],r=le[e],a=[],o=.55+Math.min(s,13)*.1,c=0;for(let m of t)c=Math.max(c,ho(n,...m));if(r.open)return{q:1,list:a,view:c*(1+s*.09)};c*=o*n.mod.view*(Ji(t[0][0],s)==="peak"?1.25:1);let l=0,h=0,u=Ri(1.15-Math.min(...t.map(m=>Math.abs(m[0]-po)))/5,0,1),d=new Set,p=0;for(let m of n.rooms){if(m===i||Math.abs(m.y-s)>5||Math.abs(m.x-t[0][0])>15)continue;let f=le[m.t];if(f.open&&m.t!==e&&!f.loud&&!f.smoke&&!f.damp)continue;if(f.smoke)for(let y of m.cells){let[b,w,_]=He(y);for(let[T,E,M]of t)b===T&&Math.abs(_-M)<2&&E>w&&E-w<=n.mod.smoke&&(h=Math.max(h,1-(E-w-1)*.3))}let v=Vu(m,t);f.loud&&(l+=(f.loud+(m.t==="stage"?n.mod.loud:0))/(1+v*v*.45)),f.damp&&v<1.6&&(u=Math.max(u,.4)),v<1.6&&!f.open&&!f.own&&m.t!==e&&d.add(m.t),m.t===e&&v<3.3&&(p+=m.n),m.t==="stage"&&v<2.3&&m.y===s&&(d.stage=1)}l=Ri(l*n.mod.quiet,0,1.2);let g=(m,f)=>{Math.abs(f-1)>.03&&a.push([m,f])};if(e==="home"&&(g("\u98CE\u666F",.7+c*.5),g("\u566A\u97F3",1-.5*Math.min(1,l)),h&&g("\u6CB9\u70DF",1-h*.4)),e==="tea"&&(g("\u98CE\u666F",.6+c*.75),g("\u566A\u97F3",1-.5*Math.min(1,l)),d.stage&&g("\u90BB\u8FD1\u620F\u53F0",1.6)),e==="food"&&(g("\u98CE\u666F",.85+c*.2),g("\u70ED\u95F9",1+Math.min(1,l)*.3),g("\u76F8\u90BB\u5E97\u94FA",1+d.size*(.1+n.mod.adj)),d.stage&&g("\u90BB\u8FD1\u620F\u53F0",1.35)),e==="shop"&&(g("\u76F8\u90BB\u5E97\u94FA",.8+d.size*(.2+n.mod.adj)),g("\u70ED\u95F9",1+Math.min(1,l)*.2)),e==="inn"&&(g("\u7A97\u5916\u666F\u8272",.45+c*.85),g("\u566A\u97F3",1-.7*Math.min(1,l)),h&&g("\u6CB9\u70DF",1-h*.5),u>.1&&g("\u6F6E\u6C14",1-u*.35)),e==="bath"&&(g("\u6C34\u6C7D",n.mod.spring?1.9:.75+u*1.15),g("\u98CE\u666F",.65+c*.6),h&&g("\u6CB9\u70DF",1-h*.3)),e==="stage"){g("\u76F8\u90BB\u8336\u697C\u9762\u9986",.8+[...d].filter(f=>f==="tea"||f==="food").length*.35);let m=0;for(let f of n.rooms)f.t==="deck"&&f.y===s&&Vu(f,t)<1.1&&(m+=f.n);g("\u53F0\u524D\u6728\u53F0",1+Math.min(4,m)*.1)}if(e==="shrine"&&(g("\u6240\u5728\u9AD8\u5EA6",.55+Math.min(s,15)*(.1+n.mod.shrine)),g("\u566A\u97F3",1-.6*Math.min(1,l)),h&&g("\u6CB9\u70DF",1-h*.4)),e==="school"&&(g("\u566A\u97F3",1.25-.8*Math.min(1,l)),g("\u98CE\u666F",.8+c*.3),h&&g("\u6CB9\u70DF",1-h*.4)),e==="tower"){let m=i?Wn(n,i):1;g("\u5854\u7684\u9AD8\u5EA6",m**.85),g("\u89C6\u91CE",.6+Math.min(Jt,s+m)*.06)}if(e==="field"){let m=0;for(let f of t)m+=ho(n,...f)>.5?1:.7;g("\u65E5\u7167",m/t.length),Ji(t[0][0],s)==="teahill"&&n.mod.teahill&&g("\u91CE\u8336\u5761",2)}e==="craft"&&Ji(t[0][0],s)==="bamboo"&&n.mod.bamboo&&g("\u7AF9\u6797\u5761",2);for(let m in cn)cn[m].f[e]&&Object.keys(n.deco).some(f=>{if(n.deco[f]!==m)return!1;let[v,y,b]=He(f);return t.some(([w,_,T])=>y===_&&Math.hypot(v-w,b-T)<1.6)})&&g(cn[m].n,cn[m].f[e]);s&&r.need&&e!=="shrine"&&e!=="tower"&&g("\u697C\u5C42\u9AD8\u5EA6",1+s*.04),p&&r.need&&g("\u9644\u8FD1\u540C\u7C7B\u5E97\u94FA",Math.max(.5,1-p*.055));let x=n.mul[e]||1;Math.abs(x-1)>.01&&a.push(["\u56FE\u7EB8\u548C\u540D\u58F0",n.mul[e]]);for(let m of a)m[0]!=="\u56FE\u7EB8\u548C\u540D\u58F0"&&(x*=m[1]);return{q:Ri(x,.2,30),list:a,view:c,noise:l,smoke:h,damp:u,near:d.size}}function In(n,e){let t=ui.get(n),i=t.fx.get(e.id);return i||(i=Bl(n,e.t,e.cells.map(He),e),t.fx.set(e.id,i)),i}var cn={bonsai:{n:"\u677E\u6811\u76C6\u666F",c:180,pop:9,f:{tea:1.15,inn:1.12,home:1.1,school:1.1},d:"\u76F8\u90BB\u7684\u8336\u697C\u3001\u5BA2\u623F\u3001\u4E66\u9662\u548C\u6C11\u5C45\u66F4\u53D7\u6B22\u8FCE\u3002"},lantern:{n:"\u77F3\u706F",c:160,pop:9,f:{food:1.12,shop:1.12,stage:1.1,shrine:1.1},d:"\u76F8\u90BB\u7684\u9762\u9986\u3001\u6742\u8D27\u94FA\u3001\u620F\u53F0\u548C\u5C71\u795E\u5E99\u66F4\u53D7\u6B22\u8FCE\u3002"},cat:{n:"\u82B1\u732B",c:260,pop:14,f:{tea:1.1,inn:1.1,home:1.25},d:"\u76F8\u90BB\u7684\u8336\u697C\u3001\u5BA2\u623F\u548C\u6C11\u5C45\u66F4\u53D7\u6B22\u8FCE\u3002"},crane:{n:"\u767D\u9E64",c:900,land:"nest",f:{bath:1.2,shrine:1.2,inn:1.15},d:"\u76F8\u90BB\u7684\u6C64\u6C60\u3001\u5C71\u795E\u5E99\u548C\u5BA2\u623F\u66F4\u53D7\u6B22\u8FCE\u3002"}},Rs=Object.keys(cn),kl=(n,e)=>n.free||(cn[e].land?n.land.includes(cn[e].land):n.top>=cn[e].pop);function zl(n,e,t){let i=n.grid.get(t);if(!i||i.t!=="deck")return"\u88C5\u9970\u53EA\u80FD\u653E\u5728\u6728\u53F0\u4E0A";let[s,r,a]=He(t),o=yt(n,s,r-1,a);return o&&o.t==="stair"?"\u697C\u68AF\u53E3\u9700\u8981\u4FDD\u7559\u901A\u9053":n.deco[t]?"\u8FD9\u91CC\u5DF2\u6709\u88C5\u9970":kl(n,e)?n.free||n.money>=cn[e].c?"":"\u91D1\u94B1\u4E0D\u8DB3":"\u5C1A\u672A\u5F00\u653E"}function Gl(n,e,t){let i=zl(n,e,t);if(i)return{m:i};let s=n.free?0:cn[e].c;return n.money-=s,n.led.build+=s,n.deco[t]=e,Hn(n),{ok:1,c:s,y:He(t)[1]}}function tf(n,e){n.deco[e]&&(n.money+=n.free?0:Math.round(cn[n.deco[e]].c*.7),delete n.deco[e],Hn(n))}function $i(n){let e=ui.get(n);if(e.town)return e.town;let t=[],i=new Set;e.town=t;for(let s in Ei){let r=Ei[s];for(let a of n.rooms){if(a.t!==r.a||a.wip>0||i.has(s+a.id)||r.a==="tower"&&Vn(n,a)!==a)continue;let o=a.cells.map(He),c={deco:0},l=[];for(let h of n.rooms)if(!(Math.abs(h.y-a.y)>2||Math.abs(h.x-a.x)>14||h.wip>0||Vu(h,o)>2.45)){c[h.t]=(c[h.t]||0)+h.n,l.push(h);for(let u of h.cells)n.deco[u]&&c.deco++}if(r.ok(c,a,In(n,a),n,r.a==="tower"?Wn(n,a):0)){for(let h of l)h.t===r.a&&i.add(s+h.id);t.push({k:s,r:a.id,m:new Set(l.filter(h=>!le[h.t].open&&h.t!=="field").map(h=>h.id)),at:na(a)})}}}return t}var pr=(n,e)=>$i(n).find(t=>t.m.has(e.id)),gp="\u9648\u6797\u5468\u5434\u90D1\u738B\u51AF\u6768\u8BB8\u4F55\u5415\u65BD\u5F20\u5B54\u66F9\u4E25\u91D1\u9B4F\u9676\u59DC\u8C22\u90B9\u82CF\u6F58\u845B\u8303\u5F6D\u9C81\u97E6\u9A6C\u65B9\u4FDE\u4EFB\u8881\u67F3",xp=["\u963F\u798F","\u9752\u5C71","\u6625\u751F","\u957F\u987A","\u77F3\u5934","\u5927\u6709","\u6E05\u6CC9","\u963F\u8D35","\u5B88\u7530","\u6765\u559C","\u5C0F\u5DDD","\u6C34\u751F","\u5C0F\u6EE1","\u79CB\u6708","\u5DE7\u4E91","\u51AC\u6885","\u5C0F\u6843","\u6708\u5A25","\u91C7\u83B2","\u7389\u7AF9","\u4E91\u8212","\u674F\u513F","\u4E39\u9752","\u6620\u96EA","\u7AF9\u541B"],ra={quick:["\u52E4\u5FEB","\u53EF\u591A\u7167\u770B\u4E00\u95F4\u623F"],sweet:["\u5634\u751C","\u5BA2\u4EBA\u66F4\u6EE1\u610F"],thrifty:["\u8282\u4FED","\u7528\u6599\u51CF\u5C11\u56DB\u5206\u4E4B\u4E00"],keen:["\u597D\u5B66","\u624B\u827A\u957F\u8FDB\u66F4\u5FEB"],plain:["\u8E0F\u5B9E","\u5DE5\u94B1\u8F83\u4F4E"]},Hl=n=>Math.round((n.tr==="plain"?.75:1)*[16,20,30,44,62,84][n.lv]),Cp=Li.filter(n=>le[n].wk&&le[n].wk<99);function Wu(n,e,t){let i=Math.floor(pt(n)*xp.length),s=gp[Math.floor(pt(n)*gp.length)]+xp[i],r=Object.keys(ra),a=Cp.filter(l=>ei(n,l)),o=a.filter(l=>n.rooms.some(h=>h.t===l&&ti(n,h).length<es(h))),c=o.length&&pt(n)<.6?o:a;return{id:n.sid++,n:s,k:c[Math.floor(pt(n)*c.length)],lv:e+Math.floor(pt(n)*(t-e+1)),xp:0,tr:r[Math.floor(pt(n)*r.length)],r:0,h:0,d:n.day,m:i>11?1:[0,2,3][Math.floor(pt(n)*3)]}}var Yr=(n,e)=>e.t==="home"&&!(e.wip>0)?e.n*(1+(e.lv||1)+n.mod.bed):0,mr=n=>n.rooms.reduce((e,t)=>e+Yr(n,t),0);function Cs(n){let e=new Map;for(let t of n.staff){let i=t.h&&n.byId.get(t.h);!i||(e.get(i.id)||0)>=Yr(n,i)?t.h=0:e.set(i.id,(e.get(i.id)||0)+1)}for(let t of n.staff)if(!t.h){for(let i of n.rooms)if((e.get(i.id)||0)<Yr(n,i)){t.h=i.id,e.set(i.id,(e.get(i.id)||0)+1);break}}}function nf(n,e,t){let i=Wu(n,e,t||e);return n.staff.push(i),n.top=Math.max(n.top,n.staff.length),Cs(n),Ds(n),i}function Dp(n,e){n.staff.splice(n.staff.indexOf(e),1),Gn(n),Ds(n)}var ti=(n,e)=>{let t=ui.get(n);if(!t.crew){t.crew=new Map;for(let i of n.staff)if(i.r){let s=t.crew.get(i.r);s||t.crew.set(i.r,s=[]),s.push(i)}}return t.crew.get(e.id)||[]},es=n=>le[n.t].wk&&le[n.t].wk<99?Math.ceil(n.n/le[n.t].wk):0,uo=(n,e)=>n.k===e?n.lv:Math.max(0,n.lv-1.5);function Ds(n){if(n.free)return;for(let i of n.staff)i.r&&!n.byId.has(i.r)&&(i.r=0);Gn(n);let e=n.staff.filter(i=>!i.r&&!i.hold);if(!e.length)return;let t={tea:1,food:1,inn:2,shop:2,bath:2,field:4,craft:4,dock:0};for(let i of n.rooms.slice().sort((s,r)=>(t[s.t]??3)-(t[r.t]??3))){let s=es(i)-ti(n,i).length;for(;s-- >0;){if(!e.length){Gn(n);return}e.sort((r,a)=>uo(a,i.t)-uo(r,i.t)),e.shift().r=i.id}}Gn(n)}function Vl(n,e,t){if(e.hold=!t,e.r=0,Gn(n),t){let i=ti(n,t);i.length>=es(t)&&(i.slice().sort((s,r)=>uo(s,t.t)-uo(r,t.t))[0].r=0),e.r=t.id}Ds(n)}var U1={quick:1},Wl=(n,e)=>n.free?e.n:Math.min(e.n,ti(n,e).reduce((t,i)=>t+le[e.t].wk+(U1[i.tr]||0),0)),yo=(n,e)=>{let t=ti(n,e);return t.length?t.reduce((i,s)=>i+uo(s,e.t),0)/t.length:0},Mo=(n,e)=>{let t=ui.get(n),i="s"+e.id;if(t.pr.has(i))return t.pr.get(i);let s=0,r=Ap(n,e.cells[0]),a=new Set;for(let o of n.rooms)le[o.t].need&&o.t!=="inn"&&!a.has(o.t)&&r.get(o.cells[0])<34&&a.add(o.t);return s=a.size,t.pr.set(i,s),s},ql=(n,e)=>Math.round(7*In(n,e).q*[1,1,1.5,2.2][e.lv||1]*(1+Mo(n,e)*.12)*(pr(n,e)?1.2:1)),Ii={tea:"tea",food:"rice",shop:"ware",bath:"wood"},gr={tea:"\u8336\u53F6",rice:"\u7C73\u9762",ware:"\u571F\u4EA7",wood:"\u67F4\u70AD"},Xl={tea:5,rice:5,ware:8,wood:12},oo=Object.keys(Xl),or=n=>n.t==="field"?n.rc==="g1"?"rice":"tea":n.rc==="c1"?"wood":"ware",bo=(n,e)=>Math.round({tea:7,rice:7,ware:9,wood:6}[or(e)]*Wl(n,e)*In(n,e).q*(.8+.1*yo(n,e))*(1+((e.lv||1)-1)*.5)*n.mod.yield*(e.t==="field"?Ai[hi(n)].y:1)*(pr(n,e)?1.2:1)),Ql=n=>n.rc||{tea:"t0",food:"f0",shop:"s0",bath:"b0",craft:"c0",field:"g0"}[n.t],Ss=n=>160+Nl(n)*12,lr=(n,e)=>Math.max(1,Math.round(Xl[e]*n.mk[e]));function Kr(n,e,t){if(t=Math.min(Math.round(t),Math.floor(Ss(n)-n.stock[e]),Math.floor(n.money/lr(n,e))),t<=0)return 0;let i=t*lr(n,e);return n.money-=i,n.led.buy+=i,n.stock[e]+=t,n.mk[e]=Math.min(2,n.mk[e]+t/(900+Nl(n)*60)),t}var Dl=(n,e)=>Math.min(Ss(n),Math.round(24+Math.max(n.use0[e]||0,n.used[e]||0)*1.4)),vp=(n,e)=>n.rooms.some(t=>Ii[t.t]===e);function mn(n,e){if(e.t==="tower"&&(yt(n,e.x,e.y-1,e.z)||0).t==="tower")return"part";if(le[e.t].open)return"";if(e.wip>0)return"wip";if(n.free)return"";if(e.shut>n.day)return"shut";if(es(e)&&!Wl(n,e))return"staff";let t=Ii[e.t];return t&&n.stock[t]<1?"stock":""}var fo=[["\u5E73\u4EF7",.78],["\u5BFB\u5E38\u4EF7",1],["\u4E0A\u7B49\u4EF7",1.3]],sf=[1,1,1.25,1.6],Zl=(n,e)=>{let t=[],i=yo(n,e);!n.free&&e.t!=="tower"&&t.push(["\u4F19\u8BA1\u624B\u827A",.82+.09*i]),(e.lv||1)>1&&t.push(["\u623F\u95F4\u7B49\u7EA7",sf[e.lv]]);let s=ln[e.rc];s&&s.p!==1&&t.push([s.n,s.p]);let r=pr(n,e);r&&t.push([Ei[r.k].n,1.2]),e.pr!=null&&e.pr!==1&&t.push([fo[e.pr][0],fo[e.pr][1]]);let a=Ai[hi(n)];return a.m[e.t]&&t.push([a.n+"\u5B63",a.m[e.t]]),ci(n).m[e.t]&&t.push(["\u4ECA\u65E5"+(n.wx==="rain"||n.wx==="snow"?"\u6709":"\u662F")+ci(n).n,ci(n).m[e.t]]),t},Jr=(n,e)=>{let t=ui.get(n),i=t.pr.get(e.id);return i==null&&t.pr.set(e.id,i=Math.max(1,Math.round(le[e.t].p*Zl(n,e).reduce((s,r)=>s*r[1],In(n,e).q)))),i},qu=[0,0,18,50],_o=(n,e)=>Math.round(le[e.t].c*e.n*[0,1.6,4][e.lv||1]*(.4+.6*_p(bp(n,e.t)))*n.mod.cost/5)*5,rf=n=>!le[n.t].open&&n.t!=="tower"&&n.t!=="dock";function Yl(n,e){let t=e.lv||1;return t>=3?"\u5DF2\u662F\u6700\u9AD8\u7B49\u7EA7":n.free?"":n.top<qu[t+1]?`\u4F4F\u6237\u8FBE\u5230${qu[t+1]}\u4EBA\u540E\u5F00\u653E`:n.money<_o(n,e)?"\u91D1\u94B1\u4E0D\u8DB3":""}function af(n,e){let t=Yl(n,e);if(t)return t;if(!n.free){let i=_o(n,e);n.money-=i,n.led.build+=i,e.paid+=i}return e.lv=(e.lv||1)+1,Gn(n),""}function Pp(n){let e=ui.get(n);if(e.pull!=null)return e.pull;let t={},i=21;for(let r of n.rooms)le[r.t].need&&mn(n,r)!=="part"&&!(r.wip>0)&&Pi(n,r)&&(t[r.t]=(t[r.t]||0)+(r.t==="tower"?Wn(n,r)*1.6:r.n)*Math.min(4,In(n,r).q)*(1+((r.lv||1)-1)*.25));for(let r in t)i+=7.5*Math.sqrt(t[r]);let s=new Set($i(n).map(r=>r.k));return i+=s.size*7+($i(n).length-s.size)*2+(n.land.length-1)*6+Math.min(40,Object.keys(n.deco).length)*.7+n.stars.length*5,e.pull=i}var Ip=n=>Pp(n)*(.5+n.rep/110)*n.mod.flow*ci(n).f*Ai[hi(n)].f*(n.slow>n.day?.75:1);function Kl(n){if(n.offer||!n.owe||n.free)return;let e=Object.keys(Ki).filter(t=>!n.plans.includes(t)&&(t!=="p_troupe"||ei(n,"stage"))&&(t!=="p_spring"||ei(n,"bath"))&&(t!=="p_incense"||ei(n,"shrine"))&&(t!=="p_lift"||ei(n,"lift"))&&(t!=="p_boat"||ei(n,"dock"))&&(t!=="p_field"||ei(n,"field")));if(!e.length){n.owe=0;return}for(n.owe--,n.offer=[];n.offer.length<3&&e.length;)n.offer.push(e.splice(Math.floor(pt(n)*e.length),1)[0])}function of(n,e){!n.offer||!n.offer.includes(e)||(n.offer=null,n.plans.push(e),Ki[e].on(n),Hn(n),Cs(n))}var Jl=n=>Math.max(120,Math.round((n.hist.slice(-3).reduce((e,t)=>e+t.inc,0)/Math.max(1,Math.min(3,n.hist.length))||300)*.35/10)*10),Lp=n=>{let e=s=>n.rooms.filter(r=>r.t===s&&!(r.wip>0)&&Pi(n,r)),t=(s,r)=>s.reduce((a,o)=>Math.max(a,r(o)),0),i=s=>In(n,s).q*(.82+.09*yo(n,s))*sf[s.lv||1];return{best:s=>t(e(s),i),view:s=>t(e(s),r=>In(n,r).view),quiet:s=>t(e(s).filter(r=>In(n,r).noise<=.3),i),high:s=>t(e(s),r=>r.y+1),cells:()=>n.rooms.reduce((s,r)=>s+(le[r.t].open?0:r.n),0),free:()=>mr(n)-n.staff.length,join:s=>nf(n,s),stock:(s,r)=>{n.stock[s]=Math.min(Ss(n)*1.5,n.stock[s]+r/4)},shut:s=>{let r=n.rooms.filter(a=>le[a.t].need&&a.t!=="tower"&&!(a.wip>0));r.length&&(r[Math.floor(pt(n)*r.length)].shut=n.day+s,Gn(n))}}};function lf(n,e){let t=$n[n.ask];return t?(t.o[e][1](n,Jl(n),Lp(n)),n.rep=Ri(n.rep,0,100),n.money=Math.max(0,Math.round(n.money)),n.ask=null,n.evday=n.day+3+Math.floor(pt(n)*3),Gn(n),t.o[e][2]):""}function O1(n,e){let t=(o,c={})=>{e&&e.push({k:o,...c})};for(let o of oo)n.use0[o]=Math.max(n.used[o]||0,(n.use0[o]||0)*.5),n.used[o]=0,n.mk[o]=Ri(n.mk[o]*.7+.3+(pt(n)-.5)*.3,.65,1.6);if(n.free){for(let o of oo)n.stock[o]=Ss(n);n.today.make=0;return}for(let o of n.rooms)if((o.t==="field"||o.t==="craft")&&!mn(n,o)){let c=or(o),l=bo(n,o);o.yes=l,n.stock[c]+=l}for(let o of oo){let c=vp(n,o)?Math.min(Ss(n),Dl(n,o)*1.6):0;if(n.stock[o]>c&&n.rooms.some(l=>(l.t==="field"||l.t==="craft")&&or(l)===o)){let l=n.stock[o]-c,h=Math.round(l*Xl[o]*n.mk[o]*.8);n.stock[o]=c,n.money+=h,n.led.sell+=h}}if(n.auto)for(let o of oo)vp(n,o)&&Kr(n,o,Dl(n,o)-n.stock[o]);let i=0;for(let o of n.staff){let c=n.byId.get(o.h);c&&(i+=ql(n,c))}n.money+=i,n.led.rent+=i;for(let o of n.staff)if(o.r&&o.lv<5){let c=n.byId.get(o.h),l=n.byId.get(o.r);if(!l)continue;let h=c&&n.rooms.some(u=>u.t==="school"&&Math.abs(u.y-c.y)<5&&Math.abs(u.x-c.x)<10&&!mn(n,u));o.xp+=(o.k===l.t?1:.55)*(c?Ri(In(n,c).q,.5,1.8):.5)*(o.tr==="keen"?1.6:1)*(h?1.6:1),o.xp>=[0,4,9,16,26][o.lv]&&(o.xp=0,o.lv++,o.k!==l.t&&o.lv>=2&&(o.k=l.t),t("skill",{w:o}))}let s=mr(n)-n.staff.length;if(s>0){let o=Math.min(s,1+Math.floor(n.rep/22)+Math.floor(n.staff.length/16)),c=[];for(let l=0;l<o;l++)c.push(nf(n,1,n.top>=60?3:n.top>=20?2:1));t("come",{L:c})}for(let o in ln)ln[o].pop&&n.top>=ln[o].pop&&!n.rcs.includes(o)&&(n.rcs.push(o),t("rc",{c:o}));n.mod.fame&&(n.rep=Math.min(100,n.rep+.5));let r=Lp(n),a=Object.keys(li).filter(o=>!n.stars.includes(o)&&li[o].ok(n,r));if(a.length&&n.day>(n.stard||0)){let o=a[Math.floor(pt(n)*a.length)];n.stars.push(o),li[o].on(n),n.stard=n.day+1,Hn(n),t("star",{s:o})}if(n.ask&&n.day>n.askd&&(n.ask=null,n.evday=n.day+2),!n.ask&&n.day>=n.evday){let o=Object.keys($n).filter(c=>!n.evs.slice(-4).includes(c)&&(!$n[c].if||$n[c].if(n,r)));if(o.length){let c=o[Math.floor(pt(n)*o.length)];n.evs.push(c),n.ask=c,n.askd=n.day+1,t("ask",{e:c})}}Gn(n)}function jl(n,e){for(let s of $i(n))n.town.includes(s.k)||(n.town.push(s.k),n.rep=Math.min(100,n.rep+1.5),e&&e.push({k:"town",t:s}));if(n.free)return;let t=n.sz;for(;t<Si.length-1&&n.top>=Si[t+1][0];)t++;let i=Math.max(0,Math.floor((n.top-170)/60));for(;n.sz<t;)n.sz++,n.owe++,e&&e.push({k:"size",i:n.sz});for(;(n.szx||0)<i;)n.szx=(n.szx||0)+1,n.owe++}var jr=(n,e)=>e.t==="tower"?le.tower.cap+2*Wn(n,e):Math.floor(le[e.t].cap*Wl(n,e)*(e.t==="inn"?1:1+((e.lv||1)-1)*.15)),B1=(n,e)=>{let t=0;for(let i of n.guests)(i.in===e.id||i.go===e.id)&&t++;return t},Xu=(n,e)=>{let t={id:n.gid++,f:0,at:st(...$r),need:{},purse:0,st:100,joy:0,spent:0,top:0,in:0,go:0,path:null,i:0,u:0,wait:0,seed:pt(n),out:0,n:0,...e};return n.guests.push(t),t};function yp(n,e,t=1){let i=Ts.map(l=>(l.rep&&n.rep<l.rep?0:l.w)*((ci(n).g||{})[l.k]||1)*(l.k==="merchant"?.4+n.rep/50:l.k==="pilgrim"?n.rooms.some(h=>h.t==="shrine")?1.6:.7:l.k==="noble"?e?2.4:.5:1)),s=0,r=pt(n)*i.reduce((l,h)=>l+h);for(;s<i.length-1&&(r-=i[s])>0;)s++;let a=Ts[s],o={};for(let l in a.need)pt(n)<Math.min(1,a.need[l]+.1)&&(o[l]=.6+pt(n)*.6);let c=Xu(n,{f:s,need:o,purse:Math.round(a.purse*(.75+pt(n)*.6)*(1+n.rep/160)+(o.sleep?120:0)),st:a.st});return c.co=t,e&&(c.at=e.cells[0]),n.today.guests+=t,n.cnt.all+=t,c}function k1(n){if(n.stars.length&&pt(n)<.3){let a=n.stars[Math.floor(pt(n)*n.stars.length)],o=n.rooms.find(c=>c.t==="home"&&Pi(n,c));if(o&&!n.guests.some(c=>c.star===a)){Xu(n,{f:7,rs:"s"+a,star:a,hm:o.cells[0],at:o.cells[0],need:{thirst:1,climb:.6,opera:.5},purse:9999,st:300});return}}let e=n.staff.filter(a=>a.h&&!n.guests.some(o=>o.rs===a.id));if(!e.length)return;let t=e[Math.floor(pt(n)*e.length)],i=n.byId.get(t.h),s=["thirst","hunger","fun","opera","bath"],r={};r[s[Math.floor(pt(n)*s.length)]]=1,pt(n)<.5&&(r[s[Math.floor(pt(n)*s.length)]]=.8),Xu(n,{f:2,rs:t.id,m:t.m,hm:i.cells[0],at:i.cells[Math.floor(pt(n)*i.n)],need:r,purse:40+t.lv*25,st:160})}function z1(n,e){let t=Ap(n,e.at),i=null,s=n.min>1080,r=Ts[e.f],a=(l,h)=>{e.go=l,e.path=N1(t,h),e.i=0,e.u=0};if(e.st>6)for(let l of n.rooms){let h=le[l.t];if(!h.need||!e.need[h.need]||h.need==="sleep"&&!s)continue;let u=null,d=1/0;for(let f of l.cells){let v=t.get(f);v<d&&(d=v,u=f)}if(!u||d>e.st*1.05||mn(n,l))continue;let g=cf(n,e,l);if(g>e.purse||(n._occ.get(l.id)||0)>=jr(n,l))continue;let x=In(n,l),m=e.need[h.need]*(1.1+Math.log2(1+x.q))+x.view*r.view*.15-d*.028+pt(n)*.25-g/r.purse*.7+(l.pr===0?.35:0)+(ln[l.rc]&&ln[l.rc].like===e.f?.7:0);(!i||m>i.v)&&(i={v:m,r:l,k:u,d})}if(!i&&(!e.rs||e.star)&&e.st>40&&e.n<2&&!s){let l=null,h=0;for(let u of n.rooms)if(u.t==="deck"||u.t==="bridge")for(let d of u.cells){let p=t.get(d);if(!(p<=e.st*.8))continue;let[g,x,m]=He(d),f=ho(n,g,x,m)*(1+x*.2)*r.view-p*.02+pt(n)*.4;x>e.top&&f>h&&(h=f,l=d)}for(let[u,d]of Ci)if(n.land.includes(d)){let p=t.get(u),g=2.2-p*.02+pt(n);p<=e.st*.8&&g>h&&(h=g,l=u)}if(l){e.n++,a(-1,l);return}}if(!i&&e.need.sleep&&!s&&n.min>720&&n.rooms.some(l=>l.t==="inn"&&!mn(n,l)&&(n._occ.get(l.id)||0)<jr(n,l))){e.wait=25,e.st=Math.min(r.st,e.st+4);return}if(i){n._occ.set(i.r.id,(n._occ.get(i.r.id)||0)+(e.co||1)),a(i.r.id,i.k);return}!n.free&&!e.rs&&G1(n,e,s);let o=null,c=1/0;if(e.rs)o=t.has(e.hm)?e.hm:null;else for(let l of Ju(n)){let h=st(...l),u=t.get(h);u<c&&(c=u,o=h)}e.out=1,o?a(0,o):(e.path=[e.at],e.i=0)}var cf=(n,e,t)=>e.rs?Math.max(1,Math.round(Jr(n,t)*.5)):Jr(n,t);function G1(n,e,t){for(let i in e.need){if(i==="sleep"&&!t)continue;let s=n.rooms.filter(o=>le[o.t].need===i&&mn(n,o)!=="part"),r;if(!s.length)r="none";else{let o=s.filter(c=>!mn(n,c));o.length?o.every(c=>Jr(n,c)>e.purse)?r="dear":o.every(c=>(n._occ.get(c.id)||0)>=jr(n,c))?r="full":r="far":r="shut"}let a=n.miss[i]||(n.miss[i]={});a[r]=(a[r]||0)+(e.co||1)}if(e.jam){let i=n.miss.lift||(n.miss.lift={});i.jam=(i.jam||0)+1}}function H1(n,e){if(e.dead=1,e.rs)return;let t=Object.keys(e.need).length,i=Ri(14+e.joy*20+Math.min(12,e.top)*2-(e.spent?0:20)-t*5-(e.jam?10:0),0,100);n.rep=Ri(n.rep+(i-n.rep)*Math.max(.0035,.9*(e.co||1)/(60+n.today.guests+(n.hist.at(-1)||{g:0}).g)),0,100)}function V1(n,e,t){let i=n.byId.get(e.in);if(e.in=0,!i)return;let s=le[i.t],r=In(n,i);e.st=Math.min(Ts[e.f].st,e.st+s.rest),delete e.need[s.need],e.joy+=.35+Math.log2(1+r.q*(.82+.09*yo(n,i)))*.4+(i.pr===0?.2:i.pr===2?-.3:0)+(ti(n,i).some(a=>a.tr==="sweet")?.2:0)+((i.lv||1)-1)*.15+(pr(n,i)?.2:0),i.t==="inn"&&(e.need.hunger=1),t&&t.push({k:"done",g:e,r:i})}var Es=120,Np=(n,e,t)=>e+","+t,Fp=n=>5*n.mod.lift;function wo(n,e,t){n.min+=e;for(let o of n.rooms)if(o.wip>0&&(o.wip-=e)<=0){o.wip=0,Hn(n),o.t==="home"&&Cs(n),Ds(n);let c=Ii[o.t];c&&n.auto&&!n.free&&n.stock[c]<12&&Kr(n,c,30),t&&t.push({k:"built",r:o})}let i=n.min>420&&n.min<1260;n._occ||Object.defineProperty(n,"_occ",{value:new Map,enumerable:!1,writable:!0});let s=n._occ,r=new Map;s.clear();for(let o of n.guests){let c=o.in>0?o.in:o.go>0?o.go:0;c&&s.set(c,(s.get(c)||0)+(o.co||1)),o.lf&&r.set(o.lf,(r.get(o.lf)||0)+1)}let a=xo(n);if(i){let o=n.min/60,c=.55+Math.exp(-((o-11)**2)/6)+.7*Math.exp(-((o-18)**2)/4),l=Ip(n),h=Math.max(1,l/380),u=l/870*c/h,d=()=>h>1?Math.floor(h)+(pt(n)<h%1?1:0):1;for(n.spawn+=e*u;n.spawn>=1;)n.spawn--,n.guests.length<330&&yp(n,null,d());for(let p of a)if(!mn(n,p)&&(p.bt=(p.bt??Es*.5)-e,p.q=Math.min(18,(p.q||0)+e*(u*.22+.012)*n.mod.boat),p.bt<=0)){p.bt+=Es;let g=Math.floor(p.q);for(p.q-=g;g-- >0&&n.guests.length<350;)yp(n,p,d());t&&t.push({k:"boat",r:p})}n.staff.length>3&&(o<9||o>16.5)&&pt(n)<e*Math.min(.12,n.staff.length*.0016)&&k1(n)}for(let o of n.guests){if(o.wait>0){o.wait-=e,o.wait<=0&&(o.in>0&&V1(n,o,t),o.go=0,o.path=null);continue}if(!o.path&&(z1(n,o),!o.path))continue;if(o.i>=o.path.length-1){if(o.path=null,o.lf=0,o.out){H1(n,o);continue}if(o.go>0){let g=n.byId.get(o.go);if(o.go=0,!g)continue;let x=cf(n,o,g);if(x>o.purse||mn(n,g)){delete o.need[le[g.t].need];continue}let m=Ii[g.t];if(m&&!n.free){let v=(ln[g.rc]?ln[g.rc].use:1)*(ti(n,g).some(y=>y.tr==="thrifty")?.75:1)*(o.co||1);n.used[m]=(n.used[m]||0)+v,n.stock[m]=Math.max(0,n.stock[m]-v),n.stock[m]<1&&(n.auto&&n.money>lr(n,m)*30?Kr(n,m,Math.max(20,Dl(n,m)*.5)):t&&t.push({k:"dry",s:m}))}let f=x*(o.co||1);o.purse-=x,o.spent+=x,n.money+=f,n.today.inc+=f,g.inc+=f,g.last=(g.last||0)+f,o.in=g.id,o.wait=g.t==="inn"?Math.max(120,1860-n.min):le[g.t].stay*(.8+o.seed*.4),t&&t.push({k:"pay",g:o,r:g,p:f})}else if(o.go===-1){o.go=0,o.wait=18;let[g,x,m]=He(o.at);o.joy+=Ci.has(o.at)?.5:.12+ho(n,g,x,m)*x*.06*Ts[o.f].view}continue}let c=o.path[o.i],l=o.path[o.i+1],h=He(c),u=He(l),d=u[1]-h[1];if(!ji(n,...u)){o.path=null,o.go=0,o.lf=0,ji(n,...He(o.at))||(o.dead=1);continue}let p=d&&(n.grid.get(c)||0).t==="lift"&&(n.grid.get(l)||0).t==="lift";if(p&&!o.lf){let g=Np(n,h[0],h[2]),x=r.get(g)||0;if(x>=Fp(n)){o.qw=(o.qw||0)+e,o.qw>45&&!o.jam&&(o.jam=1,t&&t.push({k:"jam",at:h}));continue}r.set(g,x+1),o.lf=g,o.qw=0}else p||(o.lf=0);o.u+=e*(p?.42:d?.11:.2)*(!p&&o.st<15?.7:1),o.u>=1&&(o.u=0,o.i++,o.at=l,o.st-=p?.8:d>0?7*n.mod.climb:d<0?2:1,u[1]>o.top&&(o.top=u[1],o.top>n.cnt.top&&(n.cnt.top=o.top)))}if(n.guests.some(o=>o.dead)&&(n.guests=n.guests.filter(o=>!o.dead)),n.min>=1440){let o=n.free?0:n.staff.reduce((h,u)=>h+(u.r?Hl(u):0),0)+Math.round(n.rooms.reduce((h,u)=>h+(le[u.t].open?.4:le[u.t].c*.02*(u.lv||1))*u.n,0));if(n.led.wage+=o,n.money>=o)n.owed=0;else if(!n.owed)n.owed=1,t&&t.push({k:"short"});else if(n.staff.length>3){let h=n.staff.slice().sort((u,d)=>d.lv-u.lv)[0];Dp(n,h),t&&t.push({k:"quit",w:h})}n.money=Math.max(0,n.money-o),n.money<60&&n.today.inc<40&&!n.free&&(n.money+=260,t&&t.push({k:"gift"}));let c=n.today;n.day++,n.min=360,n.wx=n.nx||"sun",n.nx=C1(n,n.day+1);for(let h of n.guests)if(h.in>0){let u=n.byId.get(h.in);u&&u.t==="inn"&&(h.wait=40+h.seed*130)}let l=n.led;n.led=Qu(),n.missY=n.miss,n.miss={};for(let h of n.rooms)h.t!=="field"&&h.t!=="craft"&&(h.yes=h.last||0),h.last=0;n.today={inc:0,guests:0},O1(n,t),n.cnt.maxg=Math.max(n.cnt.maxg,c.guests),n.cnt.maxi=Math.max(n.cnt.maxi,c.inc),n.hist.push({d:n.day-1,inc:c.inc,g:c.guests,p:n.staff.length,...l}),n.hist.length>60&&n.hist.shift(),t&&t.push({k:"day",inc:c.inc,g:c.guests,w:l.wage,b:l.buy,r:n.led.rent+n.led.sell}),Ll(n)===1&&n.day>1&&t&&t.push({k:"season",s:hi(n)})}(n._gr=(n._gr||0)+e)>20&&(n._gr=0,jl(n,t))}function $l(n){let e=hr(n);return e.money=9e5,dr(e,"home",[[25,0,4]]),e.money=2e3,e.rooms[0].wip=0,e.led=Qu(),Hn(e),e.staff.push({...Wu(e,1,1),k:"tea",tr:"keen",m:1,n:"\u67F3\u5C0F\u6EE1"},{...Wu(e,1,1),k:"food",tr:"quick",m:0,n:"\u5468\u77F3\u5934"}),e.top=2,Cs(e),Ds(e),e}function hf(n){if(!n||n.v>=3)return n;let e=$l(n.rs||1),t=Math.round((n.rooms||[]).reduce((i,s)=>i+(s.paid||0),0));return e.money=Math.min(6e4,2e3+Math.round(n.money||0)+t),e.rep=Ri(n.rep||12,12,60),e.from={m:e.money,d:n.day},e}var d0=0,Xf=1,p0=2;var el=1,m0=2,ki=3,ls=0,xn=1,vn=2,vi=0,_r=1,Ir=2,Qf=3,Zf=4,g0=5,zs=100,x0=101,v0=102,y0=103,M0=104,b0=200,_0=201,w0=202,T0=203,Rc=204,Cc=205,S0=206,E0=207,A0=208,R0=209,C0=210,D0=211,P0=212,I0=213,L0=214,nh=0,ih=1,sh=2,wr=3,rh=4,ah=5,oh=6,lh=7,Yf=0,N0=1,F0=2,ms=0,ch=1,hh=2,uh=3,Fa=4,fh=5,dh=6,ph=7;var Kf=300,Lr=301,Nr=302,mh=303,gh=304,tl=306,Ui=1e3,Bs=1001,Dc=1002,St=1003,U0=1004;var nl=1005;var At=1006,xh=1007;var zi=1008;var yi=1009,Jf=1010,jf=1011,Ua=1012,vh=1013,si=1014,Fn=1015,Kt=1016,yh=1017,Mh=1018,qs=1020,$f=35902,ed=35899,td=1021,nd=1022,Vt=1023,cs=1026,Xs=1027,Fr=1028,bh=1029,id=1030,_h=1031;var wh=1033,il=33776,sl=33777,rl=33778,al=33779,Th=35840,Sh=35841,Eh=35842,Ah=35843,Rh=36196,Ch=37492,Dh=37496,Ph=37808,Ih=37809,Lh=37810,Nh=37811,Fh=37812,Uh=37813,Oh=37814,Bh=37815,kh=37816,zh=37817,Gh=37818,Hh=37819,Vh=37820,Wh=37821,qh=36492,Xh=36494,Qh=36495,Zh=36283,Yh=36284,Kh=36285,Jh=36286;var No=2300,Pc=2301,Ec=2302,Of=2400,Bf=2401,kf=2402;var O0=3200,B0=3201;var sd=0,k0=1,Mi="",un="srgb",Tr="srgb-linear",Fo="linear",gt="srgb";var br=7680;var zf=519,z0=512,G0=513,H0=514,rd=515,V0=516,W0=517,q0=518,X0=519,Ic=35044,ad=35048;var ol="300 es",mi=2e3,Uo=2001;var hs=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},bn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var uf=Math.PI/180,Lc=180/Math.PI;function ks(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(bn[n&255]+bn[n>>8&255]+bn[n>>16&255]+bn[n>>24&255]+"-"+bn[e&255]+bn[e>>8&255]+"-"+bn[e>>16&15|64]+bn[e>>24&255]+"-"+bn[t&63|128]+bn[t>>8&255]+"-"+bn[t>>16&255]+bn[t>>24&255]+bn[i&255]+bn[i>>8&255]+bn[i>>16&255]+bn[i>>24&255]).toLowerCase()}function ht(n,e,t){return Math.max(e,Math.min(t,n))}function W1(n,e){return(n%e+e)%e}function ff(n,e,t){return(1-t)*n+t*e}function Fi(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function _t(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var be=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ht(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ht(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Nn=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let c=i[s+0],l=i[s+1],h=i[s+2],u=i[s+3],d=r[a+0],p=r[a+1],g=r[a+2],x=r[a+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=d,e[t+1]=p,e[t+2]=g,e[t+3]=x;return}if(u!==x||c!==d||l!==p||h!==g){let m=1-o,f=c*d+l*p+h*g+u*x,v=f>=0?1:-1,y=1-f*f;if(y>Number.EPSILON){let w=Math.sqrt(y),_=Math.atan2(w,f*v);m=Math.sin(m*_)/w,o=Math.sin(o*_)/w}let b=o*v;if(c=c*m+d*b,l=l*m+p*b,h=h*m+g*b,u=u*m+x*b,m===1-o){let w=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=w,l*=w,h*=w,u*=w}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],c=i[s+1],l=i[s+2],h=i[s+3],u=r[a],d=r[a+1],p=r[a+2],g=r[a+3];return e[t]=o*g+h*u+c*p-l*d,e[t+1]=c*g+h*d+l*u-o*p,e[t+2]=l*g+h*p+o*d-c*u,e[t+3]=h*g-o*u-c*d-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(i/2),h=o(s/2),u=o(r/2),d=c(i/2),p=c(s/2),g=c(r/2);switch(a){case"XYZ":this._x=d*h*u+l*p*g,this._y=l*p*u-d*h*g,this._z=l*h*g+d*p*u,this._w=l*h*u-d*p*g;break;case"YXZ":this._x=d*h*u+l*p*g,this._y=l*p*u-d*h*g,this._z=l*h*g-d*p*u,this._w=l*h*u+d*p*g;break;case"ZXY":this._x=d*h*u-l*p*g,this._y=l*p*u+d*h*g,this._z=l*h*g+d*p*u,this._w=l*h*u-d*p*g;break;case"ZYX":this._x=d*h*u-l*p*g,this._y=l*p*u+d*h*g,this._z=l*h*g-d*p*u,this._w=l*h*u+d*p*g;break;case"YZX":this._x=d*h*u+l*p*g,this._y=l*p*u+d*h*g,this._z=l*h*g-d*p*u,this._w=l*h*u-d*p*g;break;case"XZY":this._x=d*h*u-l*p*g,this._y=l*p*u-d*h*g,this._z=l*h*g+d*p*u,this._w=l*h*u+d*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],u=t[10],d=i+o+u;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-c)*p,this._y=(r-l)*p,this._z=(a-s)*p}else if(i>o&&i>u){let p=2*Math.sqrt(1+i-o-u);this._w=(h-c)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+l)/p}else if(o>u){let p=2*Math.sqrt(1+o-i-u);this._w=(r-l)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(c+h)/p}else{let p=2*Math.sqrt(1+u-i-o);this._w=(a-s)/p,this._x=(r+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ht(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=i*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-i*l,this._z=r*h+a*l+i*c-s*o,this._w=a*h-i*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let i=this._x,s=this._y,r=this._z,a=this._w,o=a*e._w+i*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=i,this._y=s,this._z=r,this;let c=1-o*o;if(c<=Number.EPSILON){let p=1-t;return this._w=p*a+t*this._w,this._x=p*i+t*this._x,this._y=p*s+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,o),u=Math.sin((1-t)*h)/l,d=Math.sin(t*h)/l;return this._w=a*u+this._w*d,this._x=i*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},k=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Up.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Up.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*i),h=2*(o*t-r*s),u=2*(r*i-a*t);return this.x=t+c*l+a*u-o*h,this.y=i+c*h+o*l-r*u,this.z=s+c*u+r*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this.z=ht(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this.z=ht(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ht(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-i*c,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return df.copy(this).projectOnVector(e),this.sub(df)}reflect(e){return this.sub(df.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ht(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},df=new k,Up=new Nn,Ye=class n{constructor(e,t,i,s,r,a,o,c,l){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,c,l)}set(e,t,i,s,r,a,o,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=c,h[6]=i,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],c=i[6],l=i[1],h=i[4],u=i[7],d=i[2],p=i[5],g=i[8],x=s[0],m=s[3],f=s[6],v=s[1],y=s[4],b=s[7],w=s[2],_=s[5],T=s[8];return r[0]=a*x+o*v+c*w,r[3]=a*m+o*y+c*_,r[6]=a*f+o*b+c*T,r[1]=l*x+h*v+u*w,r[4]=l*m+h*y+u*_,r[7]=l*f+h*b+u*T,r[2]=d*x+p*v+g*w,r[5]=d*m+p*y+g*_,r[8]=d*f+p*b+g*T,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-i*r*h+i*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=h*a-o*l,d=o*c-h*r,p=l*r-a*c,g=t*u+i*d+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return e[0]=u*x,e[1]=(s*l-h*i)*x,e[2]=(o*i-s*a)*x,e[3]=d*x,e[4]=(h*t-s*c)*x,e[5]=(s*r-o*t)*x,e[6]=p*x,e[7]=(i*c-l*t)*x,e[8]=(a*t-i*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(pf.makeScale(e,t)),this}rotate(e){return this.premultiply(pf.makeRotation(-e)),this}translate(e,t){return this.premultiply(pf.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},pf=new Ye;function od(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Sa(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Q0(){let n=Sa("canvas");return n.style.display="block",n}var Op={};function Ea(n){n in Op||(Op[n]=!0,console.warn(n))}function Z0(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Bp=new Ye().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),kp=new Ye().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function q1(){let n={enabled:!0,workingColorSpace:Tr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===gt&&(s.r=os(s.r),s.g=os(s.g),s.b=os(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===gt&&(s.r=Ta(s.r),s.g=Ta(s.g),s.b=Ta(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Mi?Fo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Ea("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Ea("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Tr]:{primaries:e,whitePoint:i,transfer:Fo,toXYZ:Bp,fromXYZ:kp,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:un},outputColorSpaceConfig:{drawingBufferColorSpace:un}},[un]:{primaries:e,whitePoint:i,transfer:gt,toXYZ:Bp,fromXYZ:kp,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:un}}}),n}var ct=q1();function os(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Ta(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var aa,Nc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{aa===void 0&&(aa=Sa("canvas")),aa.width=e.width,aa.height=e.height;let s=aa.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=aa}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Sa("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=os(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(os(t[i]/255)*255):t[i]=os(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},X1=0,Aa=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:X1++}),this.uuid=ks(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(mf(s[a].image)):r.push(mf(s[a]))}else r=mf(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function mf(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Nc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Q1=0,gf=new k,wn=class n extends hs{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=Bs,s=Bs,r=At,a=zi,o=Vt,c=yi,l=n.DEFAULT_ANISOTROPY,h=Mi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Q1++}),this.uuid=ks(),this.name="",this.source=new Aa(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new be(0,0),this.repeat=new be(1,1),this.center=new be(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ye,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(gf).x}get height(){return this.source.getSize(gf).y}get depth(){return this.source.getSize(gf).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Kf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ui:e.x=e.x-Math.floor(e.x);break;case Bs:e.x=e.x<0?0:1;break;case Dc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ui:e.y=e.y-Math.floor(e.y);break;case Bs:e.y=e.y<0?0:1;break;case Dc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};wn.DEFAULT_IMAGE=null;wn.DEFAULT_MAPPING=Kf;wn.DEFAULT_ANISOTROPY=1;var Ut=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,c=e.elements,l=c[0],h=c[4],u=c[8],d=c[1],p=c[5],g=c[9],x=c[2],m=c[6],f=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(g+m)<.1&&Math.abs(l+p+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(l+1)/2,b=(p+1)/2,w=(f+1)/2,_=(h+d)/4,T=(u+x)/4,E=(g+m)/4;return y>b&&y>w?y<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(y),s=_/i,r=T/i):b>w?b<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),i=_/s,r=E/s):w<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),i=T/r,s=E/r),this.set(i,s,r,t),this}let v=Math.sqrt((m-g)*(m-g)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(u-x)/v,this.z=(d-h)/v,this.w=Math.acos((l+p+f-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this.z=ht(this.z,e.z,t.z),this.w=ht(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this.z=ht(this.z,e,t),this.w=ht(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ht(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Fc=class extends hs{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:At,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Ut(0,0,e,t),this.scissorTest=!1,this.viewport=new Ut(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new wn(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:At,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Aa(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},xt=class extends Fc{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Oo=class extends wn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=St,this.minFilter=St,this.wrapR=Bs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ra=class extends wn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=St,this.minFilter=St,this.wrapR=Bs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Oi=class{constructor(e=new k(1/0,1/0,1/0),t=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(fi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(fi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=fi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,fi):fi.fromBufferAttribute(r,a),fi.applyMatrix4(e.matrixWorld),this.expandByPoint(fi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ec.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ec.copy(i.boundingBox)),ec.applyMatrix4(e.matrixWorld),this.union(ec)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,fi),fi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(To),tc.subVectors(this.max,To),oa.subVectors(e.a,To),la.subVectors(e.b,To),ca.subVectors(e.c,To),Is.subVectors(la,oa),Ls.subVectors(ca,la),xr.subVectors(oa,ca);let t=[0,-Is.z,Is.y,0,-Ls.z,Ls.y,0,-xr.z,xr.y,Is.z,0,-Is.x,Ls.z,0,-Ls.x,xr.z,0,-xr.x,-Is.y,Is.x,0,-Ls.y,Ls.x,0,-xr.y,xr.x,0];return!xf(t,oa,la,ca,tc)||(t=[1,0,0,0,1,0,0,0,1],!xf(t,oa,la,ca,tc))?!1:(nc.crossVectors(Is,Ls),t=[nc.x,nc.y,nc.z],xf(t,oa,la,ca,tc))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,fi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(fi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ts[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ts[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ts[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ts[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ts[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ts[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ts[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ts[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ts),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ts=[new k,new k,new k,new k,new k,new k,new k,new k],fi=new k,ec=new Oi,oa=new k,la=new k,ca=new k,Is=new k,Ls=new k,xr=new k,To=new k,tc=new k,nc=new k,vr=new k;function xf(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){vr.fromArray(n,r);let o=s.x*Math.abs(vr.x)+s.y*Math.abs(vr.y)+s.z*Math.abs(vr.z),c=e.dot(vr),l=t.dot(vr),h=i.dot(vr);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var Z1=new Oi,So=new k,vf=new k,ii=class{constructor(e=new k,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Z1.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;So.subVectors(e,this.center);let t=So.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(So,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(vf.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(So.copy(e.center).add(vf)),this.expandByPoint(So.copy(e.center).sub(vf))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ns=new k,yf=new k,ic=new k,Ns=new k,Mf=new k,sc=new k,bf=new k,Sr=class{constructor(e=new k,t=new k(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ns)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ns.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ns.copy(this.origin).addScaledVector(this.direction,t),ns.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){yf.copy(e).add(t).multiplyScalar(.5),ic.copy(t).sub(e).normalize(),Ns.copy(this.origin).sub(yf);let r=e.distanceTo(t)*.5,a=-this.direction.dot(ic),o=Ns.dot(this.direction),c=-Ns.dot(ic),l=Ns.lengthSq(),h=Math.abs(1-a*a),u,d,p,g;if(h>0)if(u=a*c-o,d=a*o-c,g=r*h,u>=0)if(d>=-g)if(d<=g){let x=1/h;u*=x,d*=x,p=u*(u+a*d+2*o)+d*(a*u+d+2*c)+l}else d=r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*c)+l;else d=-r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*c)+l;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-c),r),p=-u*u+d*(d+2*c)+l):d<=g?(u=0,d=Math.min(Math.max(-r,-c),r),p=d*(d+2*c)+l):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-c),r),p=-u*u+d*(d+2*c)+l);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(yf).addScaledVector(ic,d),p}intersectSphere(e,t){ns.subVectors(e.center,this.origin);let i=ns.dot(this.direction),s=ns.dot(ns)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,c=i+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(i=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(i=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,c=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,c=(e.min.z-d.z)*u),i>c||o>s)||((o>i||i!==i)&&(i=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,ns)!==null}intersectTriangle(e,t,i,s,r){Mf.subVectors(t,e),sc.subVectors(i,e),bf.crossVectors(Mf,sc);let a=this.direction.dot(bf),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Ns.subVectors(this.origin,e);let c=o*this.direction.dot(sc.crossVectors(Ns,sc));if(c<0)return null;let l=o*this.direction.dot(Mf.cross(Ns));if(l<0||c+l>a)return null;let h=-o*Ns.dot(bf);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Be=class n{constructor(e,t,i,s,r,a,o,c,l,h,u,d,p,g,x,m){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,c,l,h,u,d,p,g,x,m)}set(e,t,i,s,r,a,o,c,l,h,u,d,p,g,x,m){let f=this.elements;return f[0]=e,f[4]=t,f[8]=i,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=c,f[2]=l,f[6]=h,f[10]=u,f[14]=d,f[3]=p,f[7]=g,f[11]=x,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,s=1/ha.setFromMatrixColumn(e,0).length(),r=1/ha.setFromMatrixColumn(e,1).length(),a=1/ha.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=a*h,p=a*u,g=o*h,x=o*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=p+g*l,t[5]=d-x*l,t[9]=-o*c,t[2]=x-d*l,t[6]=g+p*l,t[10]=a*c}else if(e.order==="YXZ"){let d=c*h,p=c*u,g=l*h,x=l*u;t[0]=d+x*o,t[4]=g*o-p,t[8]=a*l,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=p*o-g,t[6]=x+d*o,t[10]=a*c}else if(e.order==="ZXY"){let d=c*h,p=c*u,g=l*h,x=l*u;t[0]=d-x*o,t[4]=-a*u,t[8]=g+p*o,t[1]=p+g*o,t[5]=a*h,t[9]=x-d*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let d=a*h,p=a*u,g=o*h,x=o*u;t[0]=c*h,t[4]=g*l-p,t[8]=d*l+x,t[1]=c*u,t[5]=x*l+d,t[9]=p*l-g,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let d=a*c,p=a*l,g=o*c,x=o*l;t[0]=c*h,t[4]=x-d*u,t[8]=g*u+p,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=p*u+g,t[10]=d-x*u}else if(e.order==="XZY"){let d=a*c,p=a*l,g=o*c,x=o*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=d*u+x,t[5]=a*h,t[9]=p*u-g,t[2]=g*u-p,t[6]=o*h,t[10]=x*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Y1,e,K1)}lookAt(e,t,i){let s=this.elements;return qn.subVectors(e,t),qn.lengthSq()===0&&(qn.z=1),qn.normalize(),Fs.crossVectors(i,qn),Fs.lengthSq()===0&&(Math.abs(i.z)===1?qn.x+=1e-4:qn.z+=1e-4,qn.normalize(),Fs.crossVectors(i,qn)),Fs.normalize(),rc.crossVectors(qn,Fs),s[0]=Fs.x,s[4]=rc.x,s[8]=qn.x,s[1]=Fs.y,s[5]=rc.y,s[9]=qn.y,s[2]=Fs.z,s[6]=rc.z,s[10]=qn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],c=i[8],l=i[12],h=i[1],u=i[5],d=i[9],p=i[13],g=i[2],x=i[6],m=i[10],f=i[14],v=i[3],y=i[7],b=i[11],w=i[15],_=s[0],T=s[4],E=s[8],M=s[12],S=s[1],C=s[5],I=s[9],U=s[13],F=s[2],O=s[6],H=s[10],ne=s[14],G=s[3],ee=s[7],se=s[11],xe=s[15];return r[0]=a*_+o*S+c*F+l*G,r[4]=a*T+o*C+c*O+l*ee,r[8]=a*E+o*I+c*H+l*se,r[12]=a*M+o*U+c*ne+l*xe,r[1]=h*_+u*S+d*F+p*G,r[5]=h*T+u*C+d*O+p*ee,r[9]=h*E+u*I+d*H+p*se,r[13]=h*M+u*U+d*ne+p*xe,r[2]=g*_+x*S+m*F+f*G,r[6]=g*T+x*C+m*O+f*ee,r[10]=g*E+x*I+m*H+f*se,r[14]=g*M+x*U+m*ne+f*xe,r[3]=v*_+y*S+b*F+w*G,r[7]=v*T+y*C+b*O+w*ee,r[11]=v*E+y*I+b*H+w*se,r[15]=v*M+y*U+b*ne+w*xe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],u=e[6],d=e[10],p=e[14],g=e[3],x=e[7],m=e[11],f=e[15];return g*(+r*c*u-s*l*u-r*o*d+i*l*d+s*o*p-i*c*p)+x*(+t*c*p-t*l*d+r*a*d-s*a*p+s*l*h-r*c*h)+m*(+t*l*u-t*o*p-r*a*u+i*a*p+r*o*h-i*l*h)+f*(-s*o*h-t*c*u+t*o*d+s*a*u-i*a*d+i*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=e[9],d=e[10],p=e[11],g=e[12],x=e[13],m=e[14],f=e[15],v=u*m*l-x*d*l+x*c*p-o*m*p-u*c*f+o*d*f,y=g*d*l-h*m*l-g*c*p+a*m*p+h*c*f-a*d*f,b=h*x*l-g*u*l+g*o*p-a*x*p-h*o*f+a*u*f,w=g*u*c-h*x*c-g*o*d+a*x*d+h*o*m-a*u*m,_=t*v+i*y+s*b+r*w;if(_===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/_;return e[0]=v*T,e[1]=(x*d*r-u*m*r-x*s*p+i*m*p+u*s*f-i*d*f)*T,e[2]=(o*m*r-x*c*r+x*s*l-i*m*l-o*s*f+i*c*f)*T,e[3]=(u*c*r-o*d*r-u*s*l+i*d*l+o*s*p-i*c*p)*T,e[4]=y*T,e[5]=(h*m*r-g*d*r+g*s*p-t*m*p-h*s*f+t*d*f)*T,e[6]=(g*c*r-a*m*r-g*s*l+t*m*l+a*s*f-t*c*f)*T,e[7]=(a*d*r-h*c*r+h*s*l-t*d*l-a*s*p+t*c*p)*T,e[8]=b*T,e[9]=(g*u*r-h*x*r-g*i*p+t*x*p+h*i*f-t*u*f)*T,e[10]=(a*x*r-g*o*r+g*i*l-t*x*l-a*i*f+t*o*f)*T,e[11]=(h*o*r-a*u*r-h*i*l+t*u*l+a*i*p-t*o*p)*T,e[12]=w*T,e[13]=(h*x*s-g*u*s+g*i*d-t*x*d-h*i*m+t*u*m)*T,e[14]=(g*o*s-a*x*s-g*i*c+t*x*c+a*i*m-t*o*m)*T,e[15]=(a*u*s-h*o*s+h*i*c-t*u*c-a*i*d+t*o*d)*T,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,c=e.z,l=r*a,h=r*o;return this.set(l*a+i,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+i,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,h=a+a,u=o+o,d=r*l,p=r*h,g=r*u,x=a*h,m=a*u,f=o*u,v=c*l,y=c*h,b=c*u,w=i.x,_=i.y,T=i.z;return s[0]=(1-(x+f))*w,s[1]=(p+b)*w,s[2]=(g-y)*w,s[3]=0,s[4]=(p-b)*_,s[5]=(1-(d+f))*_,s[6]=(m+v)*_,s[7]=0,s[8]=(g+y)*T,s[9]=(m-v)*T,s[10]=(1-(d+x))*T,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements,r=ha.set(s[0],s[1],s[2]).length(),a=ha.set(s[4],s[5],s[6]).length(),o=ha.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],di.copy(this);let l=1/r,h=1/a,u=1/o;return di.elements[0]*=l,di.elements[1]*=l,di.elements[2]*=l,di.elements[4]*=h,di.elements[5]*=h,di.elements[6]*=h,di.elements[8]*=u,di.elements[9]*=u,di.elements[10]*=u,t.setFromRotationMatrix(di),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=mi,c=!1){let l=this.elements,h=2*r/(t-e),u=2*r/(i-s),d=(t+e)/(t-e),p=(i+s)/(i-s),g,x;if(c)g=r/(a-r),x=a*r/(a-r);else if(o===mi)g=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Uo)g=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=u,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=mi,c=!1){let l=this.elements,h=2/(t-e),u=2/(i-s),d=-(t+e)/(t-e),p=-(i+s)/(i-s),g,x;if(c)g=1/(a-r),x=a/(a-r);else if(o===mi)g=-2/(a-r),x=-(a+r)/(a-r);else if(o===Uo)g=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=u,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=g,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},ha=new k,di=new Be,Y1=new k(0,0,0),K1=new k(1,1,1),Fs=new k,rc=new k,qn=new k,zp=new Be,Gp=new Nn,Qn=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],u=s[2],d=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(ht(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ht(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ht(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ht(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(ht(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-ht(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return zp.makeRotationFromQuaternion(e),this.setFromRotationMatrix(zp,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Gp.setFromEuler(this),this.setFromQuaternion(Gp,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Qn.DEFAULT_ORDER="XYZ";var Ca=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},J1=0,Hp=new k,ua=new Nn,is=new Be,ac=new k,Eo=new k,j1=new k,$1=new Nn,Vp=new k(1,0,0),Wp=new k(0,1,0),qp=new k(0,0,1),Xp={type:"added"},eg={type:"removed"},fa={type:"childadded",child:null},_f={type:"childremoved",child:null},tn=class n extends hs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:J1++}),this.uuid=ks(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new k,t=new Qn,i=new Nn,s=new k(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Be},normalMatrix:{value:new Ye}}),this.matrix=new Be,this.matrixWorld=new Be,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ca,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ua.setFromAxisAngle(e,t),this.quaternion.multiply(ua),this}rotateOnWorldAxis(e,t){return ua.setFromAxisAngle(e,t),this.quaternion.premultiply(ua),this}rotateX(e){return this.rotateOnAxis(Vp,e)}rotateY(e){return this.rotateOnAxis(Wp,e)}rotateZ(e){return this.rotateOnAxis(qp,e)}translateOnAxis(e,t){return Hp.copy(e).applyQuaternion(this.quaternion),this.position.add(Hp.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Vp,e)}translateY(e){return this.translateOnAxis(Wp,e)}translateZ(e){return this.translateOnAxis(qp,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(is.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?ac.copy(e):ac.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Eo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?is.lookAt(Eo,ac,this.up):is.lookAt(ac,Eo,this.up),this.quaternion.setFromRotationMatrix(is),s&&(is.extractRotation(s.matrixWorld),ua.setFromRotationMatrix(is),this.quaternion.premultiply(ua.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Xp),fa.child=e,this.dispatchEvent(fa),fa.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(eg),_f.child=e,this.dispatchEvent(_f),_f.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),is.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),is.multiply(e.parent.matrixWorld)),e.applyMatrix4(is),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Xp),fa.child=e,this.dispatchEvent(fa),fa.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Eo,e,j1),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Eo,$1,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),p=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};tn.DEFAULT_UP=new k(0,1,0);tn.DEFAULT_MATRIX_AUTO_UPDATE=!0;tn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var pi=new k,ss=new k,wf=new k,rs=new k,da=new k,pa=new k,Qp=new k,Tf=new k,Sf=new k,Ef=new k,Af=new Ut,Rf=new Ut,Cf=new Ut,as=class n{constructor(e=new k,t=new k,i=new k){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),pi.subVectors(e,t),s.cross(pi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){pi.subVectors(s,t),ss.subVectors(i,t),wf.subVectors(e,t);let a=pi.dot(pi),o=pi.dot(ss),c=pi.dot(wf),l=ss.dot(ss),h=ss.dot(wf),u=a*l-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,p=(l*c-o*h)*d,g=(a*h-o*c)*d;return r.set(1-p-g,g,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,rs)===null?!1:rs.x>=0&&rs.y>=0&&rs.x+rs.y<=1}static getInterpolation(e,t,i,s,r,a,o,c){return this.getBarycoord(e,t,i,s,rs)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,rs.x),c.addScaledVector(a,rs.y),c.addScaledVector(o,rs.z),c)}static getInterpolatedAttribute(e,t,i,s,r,a){return Af.setScalar(0),Rf.setScalar(0),Cf.setScalar(0),Af.fromBufferAttribute(e,t),Rf.fromBufferAttribute(e,i),Cf.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Af,r.x),a.addScaledVector(Rf,r.y),a.addScaledVector(Cf,r.z),a}static isFrontFacing(e,t,i,s){return pi.subVectors(i,t),ss.subVectors(e,t),pi.cross(ss).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return pi.subVectors(this.c,this.b),ss.subVectors(this.a,this.b),pi.cross(ss).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;da.subVectors(s,i),pa.subVectors(r,i),Tf.subVectors(e,i);let c=da.dot(Tf),l=pa.dot(Tf);if(c<=0&&l<=0)return t.copy(i);Sf.subVectors(e,s);let h=da.dot(Sf),u=pa.dot(Sf);if(h>=0&&u<=h)return t.copy(s);let d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return a=c/(c-h),t.copy(i).addScaledVector(da,a);Ef.subVectors(e,r);let p=da.dot(Ef),g=pa.dot(Ef);if(g>=0&&p<=g)return t.copy(r);let x=p*l-c*g;if(x<=0&&l>=0&&g<=0)return o=l/(l-g),t.copy(i).addScaledVector(pa,o);let m=h*g-p*u;if(m<=0&&u-h>=0&&p-g>=0)return Qp.subVectors(r,s),o=(u-h)/(u-h+(p-g)),t.copy(s).addScaledVector(Qp,o);let f=1/(m+x+d);return a=x*f,o=d*f,t.copy(i).addScaledVector(da,a).addScaledVector(pa,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Y0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Us={h:0,s:0,l:0},oc={h:0,s:0,l:0};function Df(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Ue=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=un){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ct.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=ct.workingColorSpace){return this.r=e,this.g=t,this.b=i,ct.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=ct.workingColorSpace){if(e=W1(e,1),t=ht(t,0,1),i=ht(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=Df(a,r,e+1/3),this.g=Df(a,r,e),this.b=Df(a,r,e-1/3)}return ct.colorSpaceToWorking(this,s),this}setStyle(e,t=un){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=un){let i=Y0[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=os(e.r),this.g=os(e.g),this.b=os(e.b),this}copyLinearToSRGB(e){return this.r=Ta(e.r),this.g=Ta(e.g),this.b=Ta(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=un){return ct.workingToColorSpace(_n.copy(this),e),Math.round(ht(_n.r*255,0,255))*65536+Math.round(ht(_n.g*255,0,255))*256+Math.round(ht(_n.b*255,0,255))}getHexString(e=un){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ct.workingColorSpace){ct.workingToColorSpace(_n.copy(this),t);let i=_n.r,s=_n.g,r=_n.b,a=Math.max(i,s,r),o=Math.min(i,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case i:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-i)/u+2;break;case r:c=(i-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=ct.workingColorSpace){return ct.workingToColorSpace(_n.copy(this),t),e.r=_n.r,e.g=_n.g,e.b=_n.b,e}getStyle(e=un){ct.workingToColorSpace(_n.copy(this),e);let t=_n.r,i=_n.g,s=_n.b;return e!==un?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Us),this.setHSL(Us.h+e,Us.s+t,Us.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Us),e.getHSL(oc);let i=ff(Us.h,oc.h,t),s=ff(Us.s,oc.s,t),r=ff(Us.l,oc.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},_n=new Ue;Ue.NAMES=Y0;var tg=0,gi=class extends hs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:tg++}),this.uuid=ks(),this.name="",this.type="Material",this.blending=_r,this.side=ls,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Rc,this.blendDst=Cc,this.blendEquation=zs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ue(0,0,0),this.blendAlpha=0,this.depthFunc=wr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=zf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=br,this.stencilZFail=br,this.stencilZPass=br,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==_r&&(i.blending=this.blending),this.side!==ls&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Rc&&(i.blendSrc=this.blendSrc),this.blendDst!==Cc&&(i.blendDst=this.blendDst),this.blendEquation!==zs&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==wr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==zf&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==br&&(i.stencilFail=this.stencilFail),this.stencilZFail!==br&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==br&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},us=class extends gi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ue(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.combine=Yf,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var jt=new k,lc=new be,ng=0,rt=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ng++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Ic,this.updateRanges=[],this.gpuType=Fn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)lc.fromBufferAttribute(this,t),lc.applyMatrix3(e),this.setXY(t,lc.x,lc.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)jt.fromBufferAttribute(this,t),jt.applyMatrix3(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)jt.fromBufferAttribute(this,t),jt.applyMatrix4(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)jt.fromBufferAttribute(this,t),jt.applyNormalMatrix(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)jt.fromBufferAttribute(this,t),jt.transformDirection(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Fi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=_t(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Fi(t,this.array)),t}setX(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Fi(t,this.array)),t}setY(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Fi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Fi(t,this.array)),t}setW(e,t){return this.normalized&&(t=_t(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=_t(t,this.array),i=_t(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=_t(t,this.array),i=_t(i,this.array),s=_t(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=_t(t,this.array),i=_t(i,this.array),s=_t(s,this.array),r=_t(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ic&&(e.usage=this.usage),e}};var Bo=class extends rt{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var ko=class extends rt{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var Yt=class extends rt{constructor(e,t,i){super(new Float32Array(e),t,i)}},ig=0,ni=new Be,Pf=new tn,ma=new k,Xn=new Oi,Ao=new Oi,hn=new k,kt=class n extends hs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ig++}),this.uuid=ks(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(od(e)?ko:Bo)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Ye().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return ni.makeRotationFromQuaternion(e),this.applyMatrix4(ni),this}rotateX(e){return ni.makeRotationX(e),this.applyMatrix4(ni),this}rotateY(e){return ni.makeRotationY(e),this.applyMatrix4(ni),this}rotateZ(e){return ni.makeRotationZ(e),this.applyMatrix4(ni),this}translate(e,t,i){return ni.makeTranslation(e,t,i),this.applyMatrix4(ni),this}scale(e,t,i){return ni.makeScale(e,t,i),this.applyMatrix4(ni),this}lookAt(e){return Pf.lookAt(e),Pf.updateMatrix(),this.applyMatrix4(Pf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ma).negate(),this.translate(ma.x,ma.y,ma.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Yt(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Oi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Xn.setFromBufferAttribute(r),this.morphTargetsRelative?(hn.addVectors(this.boundingBox.min,Xn.min),this.boundingBox.expandByPoint(hn),hn.addVectors(this.boundingBox.max,Xn.max),this.boundingBox.expandByPoint(hn)):(this.boundingBox.expandByPoint(Xn.min),this.boundingBox.expandByPoint(Xn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ii);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(e){let i=this.boundingSphere.center;if(Xn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Ao.setFromBufferAttribute(o),this.morphTargetsRelative?(hn.addVectors(Xn.min,Ao.min),Xn.expandByPoint(hn),hn.addVectors(Xn.max,Ao.max),Xn.expandByPoint(hn)):(Xn.expandByPoint(Ao.min),Xn.expandByPoint(Ao.max))}Xn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)hn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(hn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)hn.fromBufferAttribute(o,l),c&&(ma.fromBufferAttribute(e,l),hn.add(ma)),s=Math.max(s,i.distanceToSquared(hn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new rt(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],c=[];for(let E=0;E<i.count;E++)o[E]=new k,c[E]=new k;let l=new k,h=new k,u=new k,d=new be,p=new be,g=new be,x=new k,m=new k;function f(E,M,S){l.fromBufferAttribute(i,E),h.fromBufferAttribute(i,M),u.fromBufferAttribute(i,S),d.fromBufferAttribute(r,E),p.fromBufferAttribute(r,M),g.fromBufferAttribute(r,S),h.sub(l),u.sub(l),p.sub(d),g.sub(d);let C=1/(p.x*g.y-g.x*p.y);isFinite(C)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(u,-p.y).multiplyScalar(C),m.copy(u).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(C),o[E].add(x),o[M].add(x),o[S].add(x),c[E].add(m),c[M].add(m),c[S].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let E=0,M=v.length;E<M;++E){let S=v[E],C=S.start,I=S.count;for(let U=C,F=C+I;U<F;U+=3)f(e.getX(U+0),e.getX(U+1),e.getX(U+2))}let y=new k,b=new k,w=new k,_=new k;function T(E){w.fromBufferAttribute(s,E),_.copy(w);let M=o[E];y.copy(M),y.sub(w.multiplyScalar(w.dot(M))).normalize(),b.crossVectors(_,M);let C=b.dot(c[E])<0?-1:1;a.setXYZW(E,y.x,y.y,y.z,C)}for(let E=0,M=v.length;E<M;++E){let S=v[E],C=S.start,I=S.count;for(let U=C,F=C+I;U<F;U+=3)T(e.getX(U+0)),T(e.getX(U+1)),T(e.getX(U+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new rt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,p=i.count;d<p;d++)i.setXYZ(d,0,0,0);let s=new k,r=new k,a=new k,o=new k,c=new k,l=new k,h=new k,u=new k;if(e)for(let d=0,p=e.count;d<p;d+=3){let g=e.getX(d+0),x=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,x),a.fromBufferAttribute(t,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,g),c.fromBufferAttribute(i,x),l.fromBufferAttribute(i,m),o.add(h),c.add(h),l.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(x,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,p=t.count;d<p;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)hn.fromBufferAttribute(e,t),hn.normalize(),e.setXYZ(t,hn.x,hn.y,hn.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,u=o.normalized,d=new l.constructor(c.length*h),p=0,g=0;for(let x=0,m=c.length;x<m;x++){o.isInterleavedBufferAttribute?p=c[x]*o.data.stride+o.offset:p=c[x]*h;for(let f=0;f<h;f++)d[g++]=l[p++]}return new rt(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,i);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,u=l.length;h<u;h++){let d=l[h],p=e(d,i);c.push(p)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let c in i){let l=i[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){let p=l[u];h.push(p.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],u=r[l];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,h=a.length;l<h;l++){let u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Zp=new Be,yr=new Sr,cc=new ii,Yp=new k,hc=new k,uc=new k,fc=new k,If=new k,dc=new k,Kp=new k,pc=new k,mt=class extends tn{constructor(e=new kt,t=new us){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){dc.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=o[c],u=r[c];h!==0&&(If.fromBufferAttribute(u,e),a?dc.addScaledVector(If,h):dc.addScaledVector(If.sub(t),h))}t.add(dc)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),cc.copy(i.boundingSphere),cc.applyMatrix4(r),yr.copy(e.ray).recast(e.near),!(cc.containsPoint(yr.origin)===!1&&(yr.intersectSphere(cc,Yp)===null||yr.origin.distanceToSquared(Yp)>(e.far-e.near)**2))&&(Zp.copy(r).invert(),yr.copy(e.ray).applyMatrix4(Zp),!(i.boundingBox!==null&&yr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,yr)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,x=d.length;g<x;g++){let m=d[g],f=a[m.materialIndex],v=Math.max(m.start,p.start),y=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let b=v,w=y;b<w;b+=3){let _=o.getX(b),T=o.getX(b+1),E=o.getX(b+2);s=mc(this,f,e,i,l,h,u,_,T,E),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),x=Math.min(o.count,p.start+p.count);for(let m=g,f=x;m<f;m+=3){let v=o.getX(m),y=o.getX(m+1),b=o.getX(m+2);s=mc(this,a,e,i,l,h,u,v,y,b),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,x=d.length;g<x;g++){let m=d[g],f=a[m.materialIndex],v=Math.max(m.start,p.start),y=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let b=v,w=y;b<w;b+=3){let _=b,T=b+1,E=b+2;s=mc(this,f,e,i,l,h,u,_,T,E),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),x=Math.min(c.count,p.start+p.count);for(let m=g,f=x;m<f;m+=3){let v=m,y=m+1,b=m+2;s=mc(this,a,e,i,l,h,u,v,y,b),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function sg(n,e,t,i,s,r,a,o){let c;if(e.side===xn?c=i.intersectTriangle(a,r,s,!0,o):c=i.intersectTriangle(s,r,a,e.side===ls,o),c===null)return null;pc.copy(o),pc.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(pc);return l<t.near||l>t.far?null:{distance:l,point:pc.clone(),object:n}}function mc(n,e,t,i,s,r,a,o,c,l){n.getVertexPosition(o,hc),n.getVertexPosition(c,uc),n.getVertexPosition(l,fc);let h=sg(n,e,t,i,hc,uc,fc,Kp);if(h){let u=new k;as.getBarycoord(Kp,hc,uc,fc,u),s&&(h.uv=as.getInterpolatedAttribute(s,o,c,l,u,new be)),r&&(h.uv1=as.getInterpolatedAttribute(r,o,c,l,u,new be)),a&&(h.normal=as.getInterpolatedAttribute(a,o,c,l,u,new k),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new k,materialIndex:0};as.getNormal(hc,uc,fc,d.normal),h.face=d,h.barycoord=u}return h}var Bi=class n extends kt{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],u=[],d=0,p=0;g("z","y","x",-1,-1,i,t,e,a,r,0),g("z","y","x",1,-1,i,t,-e,a,r,1),g("x","z","y",1,1,e,i,t,s,a,2),g("x","z","y",1,-1,e,i,-t,s,a,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new Yt(l,3)),this.setAttribute("normal",new Yt(h,3)),this.setAttribute("uv",new Yt(u,2));function g(x,m,f,v,y,b,w,_,T,E,M){let S=b/T,C=w/E,I=b/2,U=w/2,F=_/2,O=T+1,H=E+1,ne=0,G=0,ee=new k;for(let se=0;se<H;se++){let xe=se*C-U;for(let ke=0;ke<O;ke++){let te=ke*S-I;ee[x]=te*v,ee[m]=xe*y,ee[f]=F,l.push(ee.x,ee.y,ee.z),ee[x]=0,ee[m]=0,ee[f]=_>0?1:-1,h.push(ee.x,ee.y,ee.z),u.push(ke/T),u.push(1-se/E),ne+=1}}for(let se=0;se<E;se++)for(let xe=0;xe<T;xe++){let ke=d+xe+O*se,te=d+xe+O*(se+1),J=d+(xe+1)+O*(se+1),q=d+(xe+1)+O*se;c.push(ke,te,q),c.push(te,J,q),G+=6}o.addGroup(p,G,M),p+=G,d+=ne}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ur(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function Tn(n){let e={};for(let t=0;t<n.length;t++){let i=Ur(n[t]);for(let s in i)e[s]=i[s]}return e}function rg(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function ld(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ct.workingColorSpace}var gs={clone:Ur,merge:Tn},ag=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,og=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ot=class extends gi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ag,this.fragmentShader=og,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ur(e.uniforms),this.uniformsGroups=rg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},zo=class extends tn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Be,this.projectionMatrix=new Be,this.projectionMatrixInverse=new Be,this.coordinateSystem=mi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Os=new k,Jp=new be,jp=new be,$t=class extends zo{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Lc*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(uf*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Lc*2*Math.atan(Math.tan(uf*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Os.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Os.x,Os.y).multiplyScalar(-e/Os.z),Os.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Os.x,Os.y).multiplyScalar(-e/Os.z)}getViewSize(e,t){return this.getViewBounds(e,Jp,jp),t.subVectors(jp,Jp)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(uf*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*i/l,s*=a.width/c,i*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ga=-90,xa=1,Uc=class extends tn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new $t(ga,xa,e,t);s.layers=this.layers,this.add(s);let r=new $t(ga,xa,e,t);r.layers=this.layers,this.add(r);let a=new $t(ga,xa,e,t);a.layers=this.layers,this.add(a);let o=new $t(ga,xa,e,t);o.layers=this.layers,this.add(o);let c=new $t(ga,xa,e,t);c.layers=this.layers,this.add(c);let l=new $t(ga,xa,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===mi)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Uo)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,c),e.setRenderTarget(i,4,s),e.render(t,l),i.texture.generateMipmaps=x,e.setRenderTarget(i,5,s),e.render(t,h),e.setRenderTarget(u,d,p),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},Go=class extends wn{constructor(e=[],t=Lr,i,s,r,a,o,c,l,h){super(e,t,i,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Oc=class extends xt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Go(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Bi(5,5,5),r=new ot({name:"CubemapFromEquirect",uniforms:Ur(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:xn,blending:vi});r.uniforms.tEquirect.value=t;let a=new mt(s,r),o=t.minFilter;return t.minFilter===zi&&(t.minFilter=At),new Uc(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},Ln=class extends tn{constructor(){super(),this.isGroup=!0,this.type="Group"}},lg={type:"move"},Da=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ln,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ln,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ln,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let x of e.hand.values()){let m=t.getJointPose(x,i),f=this._getHandJoint(l,x);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),p=.02,g=.005;l.inputState.pinching&&d>p+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=p-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(lg)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Ln;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var Er=class extends tn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Qn,this.environmentIntensity=1,this.environmentRotation=new Qn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Bc=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Ic,this.updateRanges=[],this.version=0,this.uuid=ks()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ks()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(t,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ks()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Dn=new k,Ho=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)Dn.fromBufferAttribute(this,t),Dn.applyMatrix4(e),this.setXYZ(t,Dn.x,Dn.y,Dn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Dn.fromBufferAttribute(this,t),Dn.applyNormalMatrix(e),this.setXYZ(t,Dn.x,Dn.y,Dn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Dn.fromBufferAttribute(this,t),Dn.transformDirection(e),this.setXYZ(t,Dn.x,Dn.y,Dn.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=Fi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=_t(i,this.array)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=_t(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Fi(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Fi(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Fi(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Fi(t,this.array)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=_t(t,this.array),i=_t(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=_t(t,this.array),i=_t(i,this.array),s=_t(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=_t(t,this.array),i=_t(i,this.array),s=_t(s,this.array),r=_t(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new rt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Gs=class extends gi{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ue(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},va,Ro=new k,ya=new k,Ma=new k,ba=new be,Co=new be,K0=new Be,gc=new k,Do=new k,xc=new k,$p=new be,Lf=new be,e0=new be,Ar=class extends tn{constructor(e=new Gs){if(super(),this.isSprite=!0,this.type="Sprite",va===void 0){va=new kt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Bc(t,5);va.setIndex([0,1,2,0,2,3]),va.setAttribute("position",new Ho(i,3,0,!1)),va.setAttribute("uv",new Ho(i,2,3,!1))}this.geometry=va,this.material=e,this.center=new be(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ya.setFromMatrixScale(this.matrixWorld),K0.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Ma.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ya.multiplyScalar(-Ma.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let a=this.center;vc(gc.set(-.5,-.5,0),Ma,a,ya,s,r),vc(Do.set(.5,-.5,0),Ma,a,ya,s,r),vc(xc.set(.5,.5,0),Ma,a,ya,s,r),$p.set(0,0),Lf.set(1,0),e0.set(1,1);let o=e.ray.intersectTriangle(gc,Do,xc,!1,Ro);if(o===null&&(vc(Do.set(-.5,.5,0),Ma,a,ya,s,r),Lf.set(0,1),o=e.ray.intersectTriangle(gc,xc,Do,!1,Ro),o===null))return;let c=e.ray.origin.distanceTo(Ro);c<e.near||c>e.far||t.push({distance:c,point:Ro.clone(),uv:as.getInterpolation(Ro,gc,Do,xc,$p,Lf,e0,new be),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function vc(n,e,t,i,s,r){ba.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(Co.x=r*ba.x-s*ba.y,Co.y=s*ba.x+r*ba.y):Co.copy(ba),n.copy(e),n.x+=Co.x,n.y+=Co.y,n.applyMatrix4(K0)}var fs=class extends wn{constructor(e=null,t=1,i=1,s,r,a,o,c,l=St,h=St,u,d){super(null,a,o,c,l,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Rr=class extends rt{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},_a=new Be,t0=new Be,yc=[],n0=new Oi,cg=new Be,Po=new mt,Io=new ii,xi=class extends mt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Rr(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,cg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Oi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,_a),n0.copy(e.boundingBox).applyMatrix4(_a),this.boundingBox.union(n0)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ii),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,_a),Io.copy(e.boundingSphere).applyMatrix4(_a),this.boundingSphere.union(Io)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(Po.geometry=this.geometry,Po.material=this.material,Po.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Io.copy(this.boundingSphere),Io.applyMatrix4(i),e.ray.intersectsSphere(Io)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,_a),t0.multiplyMatrices(i,_a),Po.matrixWorld=t0,Po.raycast(e,yc);for(let a=0,o=yc.length;a<o;a++){let c=yc[a];c.instanceId=r,c.object=this,t.push(c)}yc.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Rr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new fs(new Float32Array(s*this.count),s,this.count,Fr,Fn));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<i.length;l++)a+=i[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*e;r[c]=o,r.set(i,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Nf=new k,hg=new k,ug=new Ye,Ni=class{constructor(e=new k(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Nf.subVectors(i,t).cross(hg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(Nf),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||ug.getNormalMatrix(e),s=this.coplanarPoint(Nf).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Mr=new ii,fg=new be(.5,.5),Mc=new k,Pa=class{constructor(e=new Ni,t=new Ni,i=new Ni,s=new Ni,r=new Ni,a=new Ni){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=mi,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],u=r[5],d=r[6],p=r[7],g=r[8],x=r[9],m=r[10],f=r[11],v=r[12],y=r[13],b=r[14],w=r[15];if(s[0].setComponents(l-a,p-h,f-g,w-v).normalize(),s[1].setComponents(l+a,p+h,f+g,w+v).normalize(),s[2].setComponents(l+o,p+u,f+x,w+y).normalize(),s[3].setComponents(l-o,p-u,f-x,w-y).normalize(),i)s[4].setComponents(c,d,m,b).normalize(),s[5].setComponents(l-c,p-d,f-m,w-b).normalize();else if(s[4].setComponents(l-c,p-d,f-m,w-b).normalize(),t===mi)s[5].setComponents(l+c,p+d,f+m,w+b).normalize();else if(t===Uo)s[5].setComponents(c,d,m,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Mr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Mr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Mr)}intersectsSprite(e){Mr.center.set(0,0,0);let t=fg.distanceTo(e.center);return Mr.radius=.7071067811865476+t,Mr.applyMatrix4(e.matrixWorld),this.intersectsSphere(Mr)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(Mc.x=s.normal.x>0?e.max.x:e.min.x,Mc.y=s.normal.y>0?e.max.y:e.min.y,Mc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Mc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var kc=class extends gi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ue(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},zc=new k,Gc=new k,i0=new Be,Lo=new Sr,bc=new ii,Ff=new k,s0=new k,Hc=class extends tn{constructor(e=new kt,t=new kc){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)zc.fromBufferAttribute(t,s-1),Gc.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=zc.distanceTo(Gc);e.setAttribute("lineDistance",new Yt(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),bc.copy(i.boundingSphere),bc.applyMatrix4(s),bc.radius+=r,e.ray.intersectsSphere(bc)===!1)return;i0.copy(s).invert(),Lo.copy(e.ray).applyMatrix4(i0);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=i.index,d=i.attributes.position;if(h!==null){let p=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let x=p,m=g-1;x<m;x+=l){let f=h.getX(x),v=h.getX(x+1),y=_c(this,e,Lo,c,f,v,x);y&&t.push(y)}if(this.isLineLoop){let x=h.getX(g-1),m=h.getX(p),f=_c(this,e,Lo,c,x,m,g-1);f&&t.push(f)}}else{let p=Math.max(0,a.start),g=Math.min(d.count,a.start+a.count);for(let x=p,m=g-1;x<m;x+=l){let f=_c(this,e,Lo,c,x,x+1,x);f&&t.push(f)}if(this.isLineLoop){let x=_c(this,e,Lo,c,g-1,p,g-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function _c(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(zc.fromBufferAttribute(o,s),Gc.fromBufferAttribute(o,r),t.distanceSqToSegment(zc,Gc,Ff,s0)>i)return;Ff.applyMatrix4(n.matrixWorld);let l=e.ray.origin.distanceTo(Ff);if(!(l<e.near||l>e.far))return{distance:l,point:s0.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var r0=new k,a0=new k,Vo=class extends Hc{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)r0.fromBufferAttribute(t,s),a0.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+r0.distanceTo(a0);e.setAttribute("lineDistance",new Yt(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Ia=class extends gi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ue(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},o0=new Be,Gf=new Sr,wc=new ii,Tc=new k,Wo=class extends tn{constructor(e=new kt,t=new Ia){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),wc.copy(i.boundingSphere),wc.applyMatrix4(s),wc.radius+=r,e.ray.intersectsSphere(wc)===!1)return;o0.copy(s).invert(),Gf.copy(e.ray).applyMatrix4(o0);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=i.index,u=i.attributes.position;if(l!==null){let d=Math.max(0,a.start),p=Math.min(l.count,a.start+a.count);for(let g=d,x=p;g<x;g++){let m=l.getX(g);Tc.fromBufferAttribute(u,m),l0(Tc,m,c,s,e,t,this)}}else{let d=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let g=d,x=p;g<x;g++)Tc.fromBufferAttribute(u,g),l0(Tc,g,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function l0(n,e,t,i,s,r,a){let o=Gf.distanceSqToPoint(n);if(o<t){let c=new k;Gf.closestPointToPoint(n,c),c.applyMatrix4(i);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var qo=class extends wn{constructor(e,t,i,s,r,a,o,c,l){super(e,t,i,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},ds=class extends wn{constructor(e,t,i=si,s,r,a,o=St,c=St,l,h=cs,u=1){if(h!==cs&&h!==Xs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,s,r,a,o,c,h,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Aa(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Xo=class extends wn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var Vc=class n extends kt{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],p=[],g=0,x=[],m=i/2,f=0;v(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new Yt(u,3)),this.setAttribute("normal",new Yt(d,3)),this.setAttribute("uv",new Yt(p,2));function v(){let b=new k,w=new k,_=0,T=(t-e)/i;for(let E=0;E<=r;E++){let M=[],S=E/r,C=S*(t-e)+e;for(let I=0;I<=s;I++){let U=I/s,F=U*c+o,O=Math.sin(F),H=Math.cos(F);w.x=C*O,w.y=-S*i+m,w.z=C*H,u.push(w.x,w.y,w.z),b.set(O,T,H).normalize(),d.push(b.x,b.y,b.z),p.push(U,1-S),M.push(g++)}x.push(M)}for(let E=0;E<s;E++)for(let M=0;M<r;M++){let S=x[M][E],C=x[M+1][E],I=x[M+1][E+1],U=x[M][E+1];(e>0||M!==0)&&(h.push(S,C,U),_+=3),(t>0||M!==r-1)&&(h.push(C,I,U),_+=3)}l.addGroup(f,_,0),f+=_}function y(b){let w=g,_=new be,T=new k,E=0,M=b===!0?e:t,S=b===!0?1:-1;for(let I=1;I<=s;I++)u.push(0,m*S,0),d.push(0,S,0),p.push(.5,.5),g++;let C=g;for(let I=0;I<=s;I++){let F=I/s*c+o,O=Math.cos(F),H=Math.sin(F);T.x=M*H,T.y=m*S,T.z=M*O,u.push(T.x,T.y,T.z),d.push(0,S,0),_.x=O*.5+.5,_.y=H*.5*S+.5,p.push(_.x,_.y),g++}for(let I=0;I<s;I++){let U=w+I,F=C+I;b===!0?h.push(F,F+1,U):h.push(F+1,F,U),E+=3}l.addGroup(f,E,b===!0?1:2),f+=E}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Qo=class n extends Vc{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Hs=class n extends kt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),c=Math.floor(s),l=o+1,h=c+1,u=e/o,d=t/c,p=[],g=[],x=[],m=[];for(let f=0;f<h;f++){let v=f*d-a;for(let y=0;y<l;y++){let b=y*u-r;g.push(b,-v,0),x.push(0,0,1),m.push(y/o),m.push(1-f/c)}}for(let f=0;f<c;f++)for(let v=0;v<o;v++){let y=v+l*f,b=v+l*(f+1),w=v+1+l*(f+1),_=v+1+l*f;p.push(y,b,_),p.push(b,w,_)}this.setIndex(p),this.setAttribute("position",new Yt(g,3)),this.setAttribute("normal",new Yt(x,3)),this.setAttribute("uv",new Yt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};var Zo=class n extends kt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let c=Math.min(a+o,Math.PI),l=0,h=[],u=new k,d=new k,p=[],g=[],x=[],m=[];for(let f=0;f<=i;f++){let v=[],y=f/i,b=0;f===0&&a===0?b=.5/t:f===i&&c===Math.PI&&(b=-.5/t);for(let w=0;w<=t;w++){let _=w/t;u.x=-e*Math.cos(s+_*r)*Math.sin(a+y*o),u.y=e*Math.cos(a+y*o),u.z=e*Math.sin(s+_*r)*Math.sin(a+y*o),g.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),m.push(_+b,1-y),v.push(l++)}h.push(v)}for(let f=0;f<i;f++)for(let v=0;v<t;v++){let y=h[f][v+1],b=h[f][v],w=h[f+1][v],_=h[f+1][v+1];(f!==0||a>0)&&p.push(y,b,_),(f!==i-1||c<Math.PI)&&p.push(b,w,_)}this.setIndex(p),this.setAttribute("position",new Yt(g,3)),this.setAttribute("normal",new Yt(x,3)),this.setAttribute("uv",new Yt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Yo=class extends ot{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},gn=class extends gi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ue(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ue(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=sd,this.normalScale=new be(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Wc=class extends gi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=O0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},qc=class extends gi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Sc(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function dg(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Cr=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let c=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Xc=class extends Cr{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Of,endingEnd:Of}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Bf:r=e,o=2*t-i;break;case kf:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(c===void 0)switch(this.getSettings_().endingEnd){case Bf:a=e,c=2*i-t;break;case kf:a=1,c=i+s[1]-s[0];break;default:a=e-1,c=t}let l=(i-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,p=this._weightNext,g=(i-t)/(s-t),x=g*g,m=x*g,f=-d*m+2*d*x-d*g,v=(1+d)*m+(-1.5-2*d)*x+(-.5+d)*g+1,y=(-1-p)*m+(1.5+p)*x+.5*g,b=p*m-p*x;for(let w=0;w!==o;++w)r[w]=f*a[h+w]+v*a[l+w]+y*a[c+w]+b*a[u+w];return r}},Qc=class extends Cr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(i-t)/(s-t),u=1-h;for(let d=0;d!==o;++d)r[d]=a[l+d]*u+a[c+d]*h;return r}},Zc=class extends Cr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Zn=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Sc(t,this.TimeBufferType),this.values=Sc(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Sc(e.times,Array),values:Sc(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Zc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Qc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Xc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case No:t=this.InterpolantFactoryMethodDiscrete;break;case Pc:t=this.InterpolantFactoryMethodLinear;break;case Ec:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return No;case this.InterpolantFactoryMethodLinear:return Pc;case this.InterpolantFactoryMethodSmooth:return Ec}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=i[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&dg(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Ec,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(s)c=!0;else{let u=o*i,d=u-i,p=u+i;for(let g=0;g!==i;++g){let x=t[u+g];if(x!==t[d+g]||x!==t[p+g]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let u=o*i,d=a*i;for(let p=0;p!==i;++p)t[d+p]=t[u+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,c=a*i,l=0;l!==i;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};Zn.prototype.ValueTypeName="";Zn.prototype.TimeBufferType=Float32Array;Zn.prototype.ValueBufferType=Float32Array;Zn.prototype.DefaultInterpolation=Pc;var Vs=class extends Zn{constructor(e,t,i){super(e,t,i)}};Vs.prototype.ValueTypeName="bool";Vs.prototype.ValueBufferType=Array;Vs.prototype.DefaultInterpolation=No;Vs.prototype.InterpolantFactoryMethodLinear=void 0;Vs.prototype.InterpolantFactoryMethodSmooth=void 0;var Yc=class extends Zn{constructor(e,t,i,s){super(e,t,i,s)}};Yc.prototype.ValueTypeName="color";var Kc=class extends Zn{constructor(e,t,i,s){super(e,t,i,s)}};Kc.prototype.ValueTypeName="number";var Jc=class extends Cr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(i-t)/(s-t),l=e*o;for(let h=l+o;l!==h;l+=4)Nn.slerpFlat(r,0,a,l-o,a,l,c);return r}},Ko=class extends Zn{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Jc(this.times,this.values,this.getValueSize(),e)}};Ko.prototype.ValueTypeName="quaternion";Ko.prototype.InterpolantFactoryMethodSmooth=void 0;var Ws=class extends Zn{constructor(e,t,i){super(e,t,i)}};Ws.prototype.ValueTypeName="string";Ws.prototype.ValueBufferType=Array;Ws.prototype.DefaultInterpolation=No;Ws.prototype.InterpolantFactoryMethodLinear=void 0;Ws.prototype.InterpolantFactoryMethodSmooth=void 0;var jc=class extends Zn{constructor(e,t,i,s){super(e,t,i,s)}};jc.prototype.ValueTypeName="vector";var Ac={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(this.files[n]=e)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},$c=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this.abortController=new AbortController,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){let p=l[u],g=l[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},J0=new $c,La=class{constructor(e){this.manager=e!==void 0?e:J0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};La.DEFAULT_MATERIAL_NAME="__DEFAULT";var wa=new WeakMap,eh=class extends La{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Ac.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let u=wa.get(a);u===void 0&&(u=[],wa.set(a,u)),u.push({onLoad:t,onError:s})}return a}let o=Sa("img");function c(){h(),t&&t(this);let u=wa.get(this)||[];for(let d=0;d<u.length;d++){let p=u[d];p.onLoad&&p.onLoad(this)}wa.delete(this),r.manager.itemEnd(e)}function l(u){h(),s&&s(u),Ac.remove(`image:${e}`);let d=wa.get(this)||[];for(let p=0;p<d.length;p++){let g=d[p];g.onError&&g.onError(u)}wa.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Ac.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var Jo=class extends La{constructor(e){super(e)}load(e,t,i,s){let r=new wn,a=new eh(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},jo=class extends tn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ue(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Dr=class extends jo{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(tn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ue(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Uf=new Be,c0=new k,h0=new k,Hf=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new be(512,512),this.mapType=yi,this.map=null,this.mapPass=null,this.matrix=new Be,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Pa,this._frameExtents=new be(1,1),this._viewportCount=1,this._viewports=[new Ut(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;c0.setFromMatrixPosition(e.matrixWorld),t.position.copy(c0),h0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(h0),t.updateMatrixWorld(),Uf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Uf,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Uf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var ps=class extends zo{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Vf=class extends Hf{constructor(){super(new ps(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Pr=class extends jo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(tn.DEFAULT_UP),this.updateMatrix(),this.target=new tn,this.shadow=new Vf}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var th=class extends $t{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},$o=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};var cd="\\[\\]\\.:\\/",pg=new RegExp("["+cd+"]","g"),hd="[^"+cd+"]",mg="[^"+cd.replace("\\.","")+"]",gg=/((?:WC+[\/:])*)/.source.replace("WC",hd),xg=/(WCOD+)?/.source.replace("WCOD",mg),vg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",hd),yg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",hd),Mg=new RegExp("^"+gg+xg+vg+yg+"$"),bg=["material","materials","bones","map"],Wf=class{constructor(e,t,i){let s=i||Ft.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Ft=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(pg,"")}static parseTrackName(e){let t=Mg.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);bg.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=i(o.children);if(c)return c}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=t.objectIndex;switch(i){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ft.Composite=Wf;Ft.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ft.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ft.prototype.GetterByBindingType=[Ft.prototype._getValue_direct,Ft.prototype._getValue_array,Ft.prototype._getValue_arrayElement,Ft.prototype._getValue_toArray];Ft.prototype.SetterByBindingTypeAndVersioning=[[Ft.prototype._setValue_direct,Ft.prototype._setValue_direct_setNeedsUpdate,Ft.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ft.prototype._setValue_array,Ft.prototype._setValue_array_setNeedsUpdate,Ft.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ft.prototype._setValue_arrayElement,Ft.prototype._setValue_arrayElement_setNeedsUpdate,Ft.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ft.prototype._setValue_fromArray,Ft.prototype._setValue_fromArray_setNeedsUpdate,Ft.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var x5=new Float32Array(1);var u0=new Be,Na=class{constructor(e,t,i=0,s=1/0){this.ray=new Sr(e,t),this.near=i,this.far=s,this.camera=null,this.layers=new Ca,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return u0.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(u0),this}intersectObject(e,t=!0,i=[]){return qf(e,this,i,t),i.sort(f0),i}intersectObjects(e,t=!0,i=[]){for(let s=0,r=e.length;s<r;s++)qf(e[s],this,i,t);return i.sort(f0),i}};function f0(n,e){return n.distance-e.distance}function qf(n,e,t,i){let s=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let a=0,o=r.length;a<o;a++)qf(r[a],e,t,!0)}}function ud(n,e,t,i){let s=_g(i);switch(t){case td:return n*e;case Fr:return n*e/s.components*s.byteLength;case bh:return n*e/s.components*s.byteLength;case id:return n*e*2/s.components*s.byteLength;case _h:return n*e*2/s.components*s.byteLength;case nd:return n*e*3/s.components*s.byteLength;case Vt:return n*e*4/s.components*s.byteLength;case wh:return n*e*4/s.components*s.byteLength;case il:case sl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case rl:case al:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Sh:case Ah:return Math.max(n,16)*Math.max(e,8)/4;case Th:case Eh:return Math.max(n,8)*Math.max(e,8)/2;case Rh:case Ch:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Dh:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ph:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ih:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Lh:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Nh:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Fh:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Uh:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Oh:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Bh:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case kh:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case zh:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Gh:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Hh:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Vh:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Wh:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case qh:case Xh:case Qh:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Zh:case Yh:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Kh:case Jh:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function _g(n){switch(n){case yi:case Jf:return{byteLength:1,components:1};case Ua:case jf:case Kt:return{byteLength:2,components:1};case yh:case Mh:return{byteLength:2,components:4};case si:case vh:case Fn:return{byteLength:4,components:1};case $f:case ed:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function bm(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function wg(n){let e=new WeakMap;function t(o,c){let l=o.array,h=o.usage,u=l.byteLength,d=n.createBuffer();n.bindBuffer(c,d),n.bufferData(c,l,h),o.onUploadCallback();let p;if(l instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=n.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=n.SHORT;else if(l instanceof Uint32Array)p=n.UNSIGNED_INT;else if(l instanceof Int32Array)p=n.INT;else if(l instanceof Int8Array)p=n.BYTE;else if(l instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,c,l){let h=c.array,u=c.updateRanges;if(n.bindBuffer(l,o),u.length===0)n.bufferSubData(l,0,h);else{u.sort((p,g)=>p.start-g.start);let d=0;for(let p=1;p<u.length;p++){let g=u[d],x=u[p];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++d,u[d]=x)}u.length=d+1;for(let p=0,g=u.length;p<g;p++){let x=u[p];n.bufferSubData(l,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(n.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var Tg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Sg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Eg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ag=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Rg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Cg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Dg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Pg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ig=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Lg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ng=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Fg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ug=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Og=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Bg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,kg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,zg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Gg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Hg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Vg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Wg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,qg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Xg=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Qg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Zg=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Yg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Kg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Jg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,jg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,$g=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,e2="gl_FragColor = linearToOutputTexel( gl_FragColor );",t2=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,n2=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,i2=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,s2=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,r2=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,a2=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,o2=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,l2=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,c2=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,h2=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,u2=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,f2=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,d2=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,p2=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,m2=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,g2=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,x2=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,v2=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,y2=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,M2=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,b2=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,_2=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,w2=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,T2=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,S2=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,E2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,A2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,R2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,C2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,D2=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,P2=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,I2=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,L2=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,N2=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,F2=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,U2=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,O2=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,B2=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,k2=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,z2=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,G2=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,H2=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,V2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,W2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,q2=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,X2=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Q2=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Z2=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Y2=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,K2=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,J2=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,j2=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,$2=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ex=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,tx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,nx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ix=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,sx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,rx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,ax=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,ox=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,lx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,cx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,hx=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,ux=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,fx=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,dx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,px=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,mx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,gx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,xx=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,vx=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,yx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Mx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,bx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,_x=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,wx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Tx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ex=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ax=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Rx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Dx=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Px=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Ix=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Lx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Nx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fx=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ux=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ox=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Bx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,zx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gx=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Hx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Wx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,qx=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Zx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Yx=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jx=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,jx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,$x=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ev=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,tv=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,nv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,et={alphahash_fragment:Tg,alphahash_pars_fragment:Sg,alphamap_fragment:Eg,alphamap_pars_fragment:Ag,alphatest_fragment:Rg,alphatest_pars_fragment:Cg,aomap_fragment:Dg,aomap_pars_fragment:Pg,batching_pars_vertex:Ig,batching_vertex:Lg,begin_vertex:Ng,beginnormal_vertex:Fg,bsdfs:Ug,iridescence_fragment:Og,bumpmap_pars_fragment:Bg,clipping_planes_fragment:kg,clipping_planes_pars_fragment:zg,clipping_planes_pars_vertex:Gg,clipping_planes_vertex:Hg,color_fragment:Vg,color_pars_fragment:Wg,color_pars_vertex:qg,color_vertex:Xg,common:Qg,cube_uv_reflection_fragment:Zg,defaultnormal_vertex:Yg,displacementmap_pars_vertex:Kg,displacementmap_vertex:Jg,emissivemap_fragment:jg,emissivemap_pars_fragment:$g,colorspace_fragment:e2,colorspace_pars_fragment:t2,envmap_fragment:n2,envmap_common_pars_fragment:i2,envmap_pars_fragment:s2,envmap_pars_vertex:r2,envmap_physical_pars_fragment:g2,envmap_vertex:a2,fog_vertex:o2,fog_pars_vertex:l2,fog_fragment:c2,fog_pars_fragment:h2,gradientmap_pars_fragment:u2,lightmap_pars_fragment:f2,lights_lambert_fragment:d2,lights_lambert_pars_fragment:p2,lights_pars_begin:m2,lights_toon_fragment:x2,lights_toon_pars_fragment:v2,lights_phong_fragment:y2,lights_phong_pars_fragment:M2,lights_physical_fragment:b2,lights_physical_pars_fragment:_2,lights_fragment_begin:w2,lights_fragment_maps:T2,lights_fragment_end:S2,logdepthbuf_fragment:E2,logdepthbuf_pars_fragment:A2,logdepthbuf_pars_vertex:R2,logdepthbuf_vertex:C2,map_fragment:D2,map_pars_fragment:P2,map_particle_fragment:I2,map_particle_pars_fragment:L2,metalnessmap_fragment:N2,metalnessmap_pars_fragment:F2,morphinstance_vertex:U2,morphcolor_vertex:O2,morphnormal_vertex:B2,morphtarget_pars_vertex:k2,morphtarget_vertex:z2,normal_fragment_begin:G2,normal_fragment_maps:H2,normal_pars_fragment:V2,normal_pars_vertex:W2,normal_vertex:q2,normalmap_pars_fragment:X2,clearcoat_normal_fragment_begin:Q2,clearcoat_normal_fragment_maps:Z2,clearcoat_pars_fragment:Y2,iridescence_pars_fragment:K2,opaque_fragment:J2,packing:j2,premultiplied_alpha_fragment:$2,project_vertex:ex,dithering_fragment:tx,dithering_pars_fragment:nx,roughnessmap_fragment:ix,roughnessmap_pars_fragment:sx,shadowmap_pars_fragment:rx,shadowmap_pars_vertex:ax,shadowmap_vertex:ox,shadowmask_pars_fragment:lx,skinbase_vertex:cx,skinning_pars_vertex:hx,skinning_vertex:ux,skinnormal_vertex:fx,specularmap_fragment:dx,specularmap_pars_fragment:px,tonemapping_fragment:mx,tonemapping_pars_fragment:gx,transmission_fragment:xx,transmission_pars_fragment:vx,uv_pars_fragment:yx,uv_pars_vertex:Mx,uv_vertex:bx,worldpos_vertex:_x,background_vert:wx,background_frag:Tx,backgroundCube_vert:Sx,backgroundCube_frag:Ex,cube_vert:Ax,cube_frag:Rx,depth_vert:Cx,depth_frag:Dx,distanceRGBA_vert:Px,distanceRGBA_frag:Ix,equirect_vert:Lx,equirect_frag:Nx,linedashed_vert:Fx,linedashed_frag:Ux,meshbasic_vert:Ox,meshbasic_frag:Bx,meshlambert_vert:kx,meshlambert_frag:zx,meshmatcap_vert:Gx,meshmatcap_frag:Hx,meshnormal_vert:Vx,meshnormal_frag:Wx,meshphong_vert:qx,meshphong_frag:Xx,meshphysical_vert:Qx,meshphysical_frag:Zx,meshtoon_vert:Yx,meshtoon_frag:Kx,points_vert:Jx,points_frag:jx,shadow_vert:$x,shadow_frag:ev,sprite_vert:tv,sprite_frag:nv},me={common:{diffuse:{value:new Ue(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ye},alphaMap:{value:null},alphaMapTransform:{value:new Ye},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ye}},envmap:{envMap:{value:null},envMapRotation:{value:new Ye},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ye}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ye}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ye},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ye},normalScale:{value:new be(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ye},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ye}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ye}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ye}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ue(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ue(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ye},alphaTest:{value:0},uvTransform:{value:new Ye}},sprite:{diffuse:{value:new Ue(16777215)},opacity:{value:1},center:{value:new be(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ye},alphaMap:{value:null},alphaMapTransform:{value:new Ye},alphaTest:{value:0}}},Gi={basic:{uniforms:Tn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:et.meshbasic_vert,fragmentShader:et.meshbasic_frag},lambert:{uniforms:Tn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new Ue(0)}}]),vertexShader:et.meshlambert_vert,fragmentShader:et.meshlambert_frag},phong:{uniforms:Tn([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new Ue(0)},specular:{value:new Ue(1118481)},shininess:{value:30}}]),vertexShader:et.meshphong_vert,fragmentShader:et.meshphong_frag},standard:{uniforms:Tn([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new Ue(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:et.meshphysical_vert,fragmentShader:et.meshphysical_frag},toon:{uniforms:Tn([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new Ue(0)}}]),vertexShader:et.meshtoon_vert,fragmentShader:et.meshtoon_frag},matcap:{uniforms:Tn([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:et.meshmatcap_vert,fragmentShader:et.meshmatcap_frag},points:{uniforms:Tn([me.points,me.fog]),vertexShader:et.points_vert,fragmentShader:et.points_frag},dashed:{uniforms:Tn([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:et.linedashed_vert,fragmentShader:et.linedashed_frag},depth:{uniforms:Tn([me.common,me.displacementmap]),vertexShader:et.depth_vert,fragmentShader:et.depth_frag},normal:{uniforms:Tn([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:et.meshnormal_vert,fragmentShader:et.meshnormal_frag},sprite:{uniforms:Tn([me.sprite,me.fog]),vertexShader:et.sprite_vert,fragmentShader:et.sprite_frag},background:{uniforms:{uvTransform:{value:new Ye},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:et.background_vert,fragmentShader:et.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ye}},vertexShader:et.backgroundCube_vert,fragmentShader:et.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:et.cube_vert,fragmentShader:et.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:et.equirect_vert,fragmentShader:et.equirect_frag},distanceRGBA:{uniforms:Tn([me.common,me.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:et.distanceRGBA_vert,fragmentShader:et.distanceRGBA_frag},shadow:{uniforms:Tn([me.lights,me.fog,{color:{value:new Ue(0)},opacity:{value:1}}]),vertexShader:et.shadow_vert,fragmentShader:et.shadow_frag}};Gi.physical={uniforms:Tn([Gi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ye},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ye},clearcoatNormalScale:{value:new be(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ye},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ye},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ye},sheen:{value:0},sheenColor:{value:new Ue(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ye},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ye},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ye},transmissionSamplerSize:{value:new be},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ye},attenuationDistance:{value:0},attenuationColor:{value:new Ue(0)},specularColor:{value:new Ue(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ye},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ye},anisotropyVector:{value:new be},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ye}}]),vertexShader:et.meshphysical_vert,fragmentShader:et.meshphysical_frag};var jh={r:0,b:0,g:0},Or=new Qn,iv=new Be;function sv(n,e,t,i,s,r,a){let o=new Ue(0),c=r===!0?0:1,l,h,u=null,d=0,p=null;function g(y){let b=y.isScene===!0?y.background:null;return b&&b.isTexture&&(b=(y.backgroundBlurriness>0?t:e).get(b)),b}function x(y){let b=!1,w=g(y);w===null?f(o,c):w&&w.isColor&&(f(w,1),b=!0);let _=n.xr.getEnvironmentBlendMode();_==="additive"?i.buffers.color.setClear(0,0,0,1,a):_==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||b)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(y,b){let w=g(b);w&&(w.isCubeTexture||w.mapping===tl)?(h===void 0&&(h=new mt(new Bi(1,1,1),new ot({name:"BackgroundCubeMaterial",uniforms:Ur(Gi.backgroundCube.uniforms),vertexShader:Gi.backgroundCube.vertexShader,fragmentShader:Gi.backgroundCube.fragmentShader,side:xn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(_,T,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Or.copy(b.backgroundRotation),Or.x*=-1,Or.y*=-1,Or.z*=-1,w.isCubeTexture&&w.isRenderTargetTexture===!1&&(Or.y*=-1,Or.z*=-1),h.material.uniforms.envMap.value=w,h.material.uniforms.flipEnvMap.value=w.isCubeTexture&&w.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(iv.makeRotationFromEuler(Or)),h.material.toneMapped=ct.getTransfer(w.colorSpace)!==gt,(u!==w||d!==w.version||p!==n.toneMapping)&&(h.material.needsUpdate=!0,u=w,d=w.version,p=n.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):w&&w.isTexture&&(l===void 0&&(l=new mt(new Hs(2,2),new ot({name:"BackgroundMaterial",uniforms:Ur(Gi.background.uniforms),vertexShader:Gi.background.vertexShader,fragmentShader:Gi.background.fragmentShader,side:ls,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=w,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=ct.getTransfer(w.colorSpace)!==gt,w.matrixAutoUpdate===!0&&w.updateMatrix(),l.material.uniforms.uvTransform.value.copy(w.matrix),(u!==w||d!==w.version||p!==n.toneMapping)&&(l.material.needsUpdate=!0,u=w,d=w.version,p=n.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function f(y,b){y.getRGB(jh,ld(n)),i.buffers.color.setClear(jh.r,jh.g,jh.b,b,a)}function v(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,b=1){o.set(y),c=b,f(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(y){c=y,f(o,c)},render:x,addToRenderList:m,dispose:v}}function rv(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,a=!1;function o(S,C,I,U,F){let O=!1,H=u(U,I,C);r!==H&&(r=H,l(r.object)),O=p(S,U,I,F),O&&g(S,U,I,F),F!==null&&e.update(F,n.ELEMENT_ARRAY_BUFFER),(O||a)&&(a=!1,b(S,C,I,U),F!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(F).buffer))}function c(){return n.createVertexArray()}function l(S){return n.bindVertexArray(S)}function h(S){return n.deleteVertexArray(S)}function u(S,C,I){let U=I.wireframe===!0,F=i[S.id];F===void 0&&(F={},i[S.id]=F);let O=F[C.id];O===void 0&&(O={},F[C.id]=O);let H=O[U];return H===void 0&&(H=d(c()),O[U]=H),H}function d(S){let C=[],I=[],U=[];for(let F=0;F<t;F++)C[F]=0,I[F]=0,U[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:I,attributeDivisors:U,object:S,attributes:{},index:null}}function p(S,C,I,U){let F=r.attributes,O=C.attributes,H=0,ne=I.getAttributes();for(let G in ne)if(ne[G].location>=0){let se=F[G],xe=O[G];if(xe===void 0&&(G==="instanceMatrix"&&S.instanceMatrix&&(xe=S.instanceMatrix),G==="instanceColor"&&S.instanceColor&&(xe=S.instanceColor)),se===void 0||se.attribute!==xe||xe&&se.data!==xe.data)return!0;H++}return r.attributesNum!==H||r.index!==U}function g(S,C,I,U){let F={},O=C.attributes,H=0,ne=I.getAttributes();for(let G in ne)if(ne[G].location>=0){let se=O[G];se===void 0&&(G==="instanceMatrix"&&S.instanceMatrix&&(se=S.instanceMatrix),G==="instanceColor"&&S.instanceColor&&(se=S.instanceColor));let xe={};xe.attribute=se,se&&se.data&&(xe.data=se.data),F[G]=xe,H++}r.attributes=F,r.attributesNum=H,r.index=U}function x(){let S=r.newAttributes;for(let C=0,I=S.length;C<I;C++)S[C]=0}function m(S){f(S,0)}function f(S,C){let I=r.newAttributes,U=r.enabledAttributes,F=r.attributeDivisors;I[S]=1,U[S]===0&&(n.enableVertexAttribArray(S),U[S]=1),F[S]!==C&&(n.vertexAttribDivisor(S,C),F[S]=C)}function v(){let S=r.newAttributes,C=r.enabledAttributes;for(let I=0,U=C.length;I<U;I++)C[I]!==S[I]&&(n.disableVertexAttribArray(I),C[I]=0)}function y(S,C,I,U,F,O,H){H===!0?n.vertexAttribIPointer(S,C,I,F,O):n.vertexAttribPointer(S,C,I,U,F,O)}function b(S,C,I,U){x();let F=U.attributes,O=I.getAttributes(),H=C.defaultAttributeValues;for(let ne in O){let G=O[ne];if(G.location>=0){let ee=F[ne];if(ee===void 0&&(ne==="instanceMatrix"&&S.instanceMatrix&&(ee=S.instanceMatrix),ne==="instanceColor"&&S.instanceColor&&(ee=S.instanceColor)),ee!==void 0){let se=ee.normalized,xe=ee.itemSize,ke=e.get(ee);if(ke===void 0)continue;let te=ke.buffer,J=ke.type,q=ke.bytesPerElement,N=J===n.INT||J===n.UNSIGNED_INT||ee.gpuType===vh;if(ee.isInterleavedBufferAttribute){let B=ee.data,K=B.stride,ue=ee.offset;if(B.isInstancedInterleavedBuffer){for(let pe=0;pe<G.locationSize;pe++)f(G.location+pe,B.meshPerAttribute);S.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=B.meshPerAttribute*B.count)}else for(let pe=0;pe<G.locationSize;pe++)m(G.location+pe);n.bindBuffer(n.ARRAY_BUFFER,te);for(let pe=0;pe<G.locationSize;pe++)y(G.location+pe,xe/G.locationSize,J,se,K*q,(ue+xe/G.locationSize*pe)*q,N)}else{if(ee.isInstancedBufferAttribute){for(let B=0;B<G.locationSize;B++)f(G.location+B,ee.meshPerAttribute);S.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let B=0;B<G.locationSize;B++)m(G.location+B);n.bindBuffer(n.ARRAY_BUFFER,te);for(let B=0;B<G.locationSize;B++)y(G.location+B,xe/G.locationSize,J,se,xe*q,xe/G.locationSize*B*q,N)}}else if(H!==void 0){let se=H[ne];if(se!==void 0)switch(se.length){case 2:n.vertexAttrib2fv(G.location,se);break;case 3:n.vertexAttrib3fv(G.location,se);break;case 4:n.vertexAttrib4fv(G.location,se);break;default:n.vertexAttrib1fv(G.location,se)}}}}v()}function w(){E();for(let S in i){let C=i[S];for(let I in C){let U=C[I];for(let F in U)h(U[F].object),delete U[F];delete C[I]}delete i[S]}}function _(S){if(i[S.id]===void 0)return;let C=i[S.id];for(let I in C){let U=C[I];for(let F in U)h(U[F].object),delete U[F];delete C[I]}delete i[S.id]}function T(S){for(let C in i){let I=i[C];if(I[S.id]===void 0)continue;let U=I[S.id];for(let F in U)h(U[F].object),delete U[F];delete I[S.id]}}function E(){M(),a=!0,r!==s&&(r=s,l(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:E,resetDefaultState:M,dispose:w,releaseStatesOfGeometry:_,releaseStatesOfProgram:T,initAttributes:x,enableAttribute:m,disableUnusedAttributes:v}}function av(n,e,t){let i;function s(l){i=l}function r(l,h){n.drawArrays(i,l,h),t.update(h,i,1)}function a(l,h,u){u!==0&&(n.drawArraysInstanced(i,l,h,u),t.update(h,i,u))}function o(l,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,h,0,u);let p=0;for(let g=0;g<u;g++)p+=h[g];t.update(p,i,1)}function c(l,h,u,d){if(u===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<l.length;g++)a(l[g],h[g],d[g]);else{p.multiDrawArraysInstancedWEBGL(i,l,0,h,0,d,0,u);let g=0;for(let x=0;x<u;x++)g+=h[x]*d[x];t.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function ov(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let T=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(T){return!(T!==Vt&&i.convert(T)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(T){let E=T===Kt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(T!==yi&&i.convert(T)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==Fn&&!E)}function c(T){if(T==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),f=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),y=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),w=g>0,_=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,vertexTextures:w,maxSamples:_}}function lv(n){let e=this,t=null,i=0,s=!1,r=!1,a=new Ni,o=new Ye,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let p=u.length!==0||d||i!==0||s;return s=d,i=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,p){let g=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,f=n.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):l();else{let v=r?0:i,y=v*4,b=f.clippingState||null;c.value=b,b=h(g,d,y,p);for(let w=0;w!==y;++w)b[w]=t[w];f.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,d,p,g){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=c.value,g!==!0||m===null){let f=p+x*4,v=d.matrixWorldInverse;o.getNormalMatrix(v),(m===null||m.length<f)&&(m=new Float32Array(f));for(let y=0,b=p;y!==x;++y,b+=4)a.copy(u[y]).applyMatrix4(v,o),a.normal.toArray(m,b),m[b+3]=a.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}function cv(n){let e=new WeakMap;function t(a,o){return o===mh?a.mapping=Lr:o===gh&&(a.mapping=Nr),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===mh||o===gh)if(e.has(a)){let c=e.get(a).texture;return t(c,a.mapping)}else{let c=a.image;if(c&&c.height>0){let l=new Oc(c.height);return l.fromEquirectangularTexture(n,a),e.set(a,l),a.addEventListener("dispose",s),t(l.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var Ba=4,j0=[.125,.215,.35,.446,.526,.582],zr=20,fd=new ps,$0=new Ue,dd=null,pd=0,md=0,gd=!1,kr=(1+Math.sqrt(5))/2,Oa=1/kr,em=[new k(-kr,Oa,0),new k(kr,Oa,0),new k(-Oa,0,kr),new k(Oa,0,kr),new k(0,kr,-Oa),new k(0,kr,Oa),new k(-1,1,-1),new k(1,1,-1),new k(-1,1,1),new k(1,1,1)],hv=new k,tu=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=hv}=r;dd=this._renderer.getRenderTarget(),pd=this._renderer.getActiveCubeFace(),md=this._renderer.getActiveMipmapLevel(),gd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,i,s,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=im(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=nm(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(dd,pd,md),this._renderer.xr.enabled=gd,e.scissorTest=!1,$h(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Lr||e.mapping===Nr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),dd=this._renderer.getRenderTarget(),pd=this._renderer.getActiveCubeFace(),md=this._renderer.getActiveMipmapLevel(),gd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:At,minFilter:At,generateMipmaps:!1,type:Kt,format:Vt,colorSpace:Tr,depthBuffer:!1},s=tm(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=tm(e,t,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=uv(r)),this._blurMaterial=fv(r,e,t)}return s}_compileMaterial(e){let t=new mt(this._lodPlanes[0],e);this._renderer.compile(t,fd)}_sceneToCubeUV(e,t,i,s,r){let c=new $t(90,1,t,i),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,p=u.toneMapping;u.getClearColor($0),u.toneMapping=ms,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));let x=new us({name:"PMREM.Background",side:xn,depthWrite:!1,depthTest:!1}),m=new mt(new Bi,x),f=!1,v=e.background;v?v.isColor&&(x.color.copy(v),e.background=null,f=!0):(x.color.copy($0),f=!0);for(let y=0;y<6;y++){let b=y%3;b===0?(c.up.set(0,l[y],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[y],r.y,r.z)):b===1?(c.up.set(0,0,l[y]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[y],r.z)):(c.up.set(0,l[y],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[y]));let w=this._cubeSize;$h(s,b*w,y>2?w:0,w,w),u.setRenderTarget(s),f&&u.render(m,c),u.render(e,c)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=p,u.autoClear=d,e.background=v}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===Lr||e.mapping===Nr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=im()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=nm());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new mt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;$h(t,0,0,3*c,2*c),i.setRenderTarget(t),i.render(a,fd)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=em[(s-r-1)%em.length];this._blur(e,r-1,r,a,o)}t.autoClear=i}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){let c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new mt(this._lodPlanes[s],l),d=l.uniforms,p=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*zr-1),x=r/g,m=isFinite(r)?1+Math.floor(h*x):zr;m>zr&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${zr}`);let f=[],v=0;for(let T=0;T<zr;++T){let E=T/x,M=Math.exp(-E*E/2);f.push(M),T===0?v+=M:T<m&&(v+=2*M)}for(let T=0;T<f.length;T++)f[T]=f[T]/v;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=f,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:y}=this;d.dTheta.value=g,d.mipInt.value=y-i;let b=this._sizeLods[s],w=3*b*(s>y-Ba?s-y+Ba:0),_=4*(this._cubeSize-b);$h(t,w,_,3*b,2*b),c.setRenderTarget(t),c.render(u,fd)}};function uv(n){let e=[],t=[],i=[],s=n,r=n-Ba+1+j0.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let c=1/o;a>n-Ba?c=j0[a-n+Ba-1]:a===0&&(c=0),i.push(c);let l=1/(o-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,g=6,x=3,m=2,f=1,v=new Float32Array(x*g*p),y=new Float32Array(m*g*p),b=new Float32Array(f*g*p);for(let _=0;_<p;_++){let T=_%3*2/3-1,E=_>2?0:-1,M=[T,E,0,T+2/3,E,0,T+2/3,E+1,0,T,E,0,T+2/3,E+1,0,T,E+1,0];v.set(M,x*g*_),y.set(d,m*g*_);let S=[_,_,_,_,_,_];b.set(S,f*g*_)}let w=new kt;w.setAttribute("position",new rt(v,x)),w.setAttribute("uv",new rt(y,m)),w.setAttribute("faceIndex",new rt(b,f)),e.push(w),s>Ba&&s--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function tm(n,e,t){let i=new xt(n,e,t);return i.texture.mapping=tl,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function $h(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function fv(n,e,t){let i=new Float32Array(zr),s=new k(0,1,0);return new ot({name:"SphericalGaussianBlur",defines:{n:zr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ed(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:vi,depthTest:!1,depthWrite:!1})}function nm(){return new ot({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ed(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:vi,depthTest:!1,depthWrite:!1})}function im(){return new ot({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ed(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:vi,depthTest:!1,depthWrite:!1})}function Ed(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function dv(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let c=o.mapping,l=c===mh||c===gh,h=c===Lr||c===Nr;if(l||h){let u=e.get(o),d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new tu(n)),u=l?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{let p=o.image;return l&&p&&p.height>0||h&&p&&s(p)?(t===null&&(t=new tu(n)),u=l?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let c=0,l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function r(o){let c=o.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function pv(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Ea("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function mv(n,e,t,i){let s={},r=new WeakMap;function a(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let g in d.attributes)e.remove(d.attributes[g]);d.removeEventListener("dispose",a),delete s[d.id];let p=r.get(d);p&&(e.remove(p),r.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function c(u){let d=u.attributes;for(let p in d)e.update(d[p],n.ARRAY_BUFFER)}function l(u){let d=[],p=u.index,g=u.attributes.position,x=0;if(p!==null){let v=p.array;x=p.version;for(let y=0,b=v.length;y<b;y+=3){let w=v[y+0],_=v[y+1],T=v[y+2];d.push(w,_,_,T,T,w)}}else if(g!==void 0){let v=g.array;x=g.version;for(let y=0,b=v.length/3-1;y<b;y+=3){let w=y+0,_=y+1,T=y+2;d.push(w,_,_,T,T,w)}}else return;let m=new(od(d)?ko:Bo)(d,1);m.version=x;let f=r.get(u);f&&e.remove(f),r.set(u,m)}function h(u){let d=r.get(u);if(d){let p=u.index;p!==null&&d.version<p.version&&l(u)}else l(u);return r.get(u)}return{get:o,update:c,getWireframeAttribute:h}}function gv(n,e,t){let i;function s(d){i=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function c(d,p){n.drawElements(i,p,r,d*a),t.update(p,i,1)}function l(d,p,g){g!==0&&(n.drawElementsInstanced(i,p,r,d*a,g),t.update(p,i,g))}function h(d,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,d,0,g);let m=0;for(let f=0;f<g;f++)m+=p[f];t.update(m,i,1)}function u(d,p,g,x){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let f=0;f<d.length;f++)l(d[f]/a,p[f],x[f]);else{m.multiDrawElementsInstancedWEBGL(i,p,0,r,d,0,x,0,g);let f=0;for(let v=0;v<g;v++)f+=p[v]*x[v];t.update(f,i,1)}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function xv(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function vv(n,e,t){let i=new WeakMap,s=new Ut;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(o);if(d===void 0||d.count!==u){let M=function(){T.dispose(),i.delete(o),o.removeEventListener("dispose",M)};d!==void 0&&d.texture.dispose();let p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],y=0;p===!0&&(y=1),g===!0&&(y=2),x===!0&&(y=3);let b=o.attributes.position.count*y,w=1;b>e.maxTextureSize&&(w=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);let _=new Float32Array(b*w*4*u),T=new Oo(_,b,w,u);T.type=Fn,T.needsUpdate=!0;let E=y*4;for(let S=0;S<u;S++){let C=m[S],I=f[S],U=v[S],F=b*w*4*S;for(let O=0;O<C.count;O++){let H=O*E;p===!0&&(s.fromBufferAttribute(C,O),_[F+H+0]=s.x,_[F+H+1]=s.y,_[F+H+2]=s.z,_[F+H+3]=0),g===!0&&(s.fromBufferAttribute(I,O),_[F+H+4]=s.x,_[F+H+5]=s.y,_[F+H+6]=s.z,_[F+H+7]=0),x===!0&&(s.fromBufferAttribute(U,O),_[F+H+8]=s.x,_[F+H+9]=s.y,_[F+H+10]=s.z,_[F+H+11]=U.itemSize===4?s.w:1)}}d={count:u,texture:T,size:new be(b,w)},i.set(o,d),o.addEventListener("dispose",M)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let p=0;for(let x=0;x<l.length;x++)p+=l[x];let g=o.morphTargetsRelative?1:1-p;c.getUniforms().setValue(n,"morphTargetBaseInfluence",g),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function yv(n,e,t,i){let s=new WeakMap;function r(c){let l=i.render.frame,h=c.geometry,u=e.get(c,h);if(s.get(u)!==l&&(e.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return u}function a(){s=new WeakMap}function o(c){let l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:a}}var _m=new wn,sm=new ds(1,1),wm=new Oo,Tm=new Ra,Sm=new Go,rm=[],am=[],om=new Float32Array(16),lm=new Float32Array(9),cm=new Float32Array(4);function za(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=rm[s];if(r===void 0&&(r=new Float32Array(s),rm[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function nn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function sn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function su(n,e){let t=am[e];t===void 0&&(t=new Int32Array(e),am[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Mv(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function bv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(nn(t,e))return;n.uniform2fv(this.addr,e),sn(t,e)}}function _v(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(nn(t,e))return;n.uniform3fv(this.addr,e),sn(t,e)}}function wv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(nn(t,e))return;n.uniform4fv(this.addr,e),sn(t,e)}}function Tv(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(nn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),sn(t,e)}else{if(nn(t,i))return;cm.set(i),n.uniformMatrix2fv(this.addr,!1,cm),sn(t,i)}}function Sv(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(nn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),sn(t,e)}else{if(nn(t,i))return;lm.set(i),n.uniformMatrix3fv(this.addr,!1,lm),sn(t,i)}}function Ev(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(nn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),sn(t,e)}else{if(nn(t,i))return;om.set(i),n.uniformMatrix4fv(this.addr,!1,om),sn(t,i)}}function Av(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Rv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(nn(t,e))return;n.uniform2iv(this.addr,e),sn(t,e)}}function Cv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(nn(t,e))return;n.uniform3iv(this.addr,e),sn(t,e)}}function Dv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(nn(t,e))return;n.uniform4iv(this.addr,e),sn(t,e)}}function Pv(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Iv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(nn(t,e))return;n.uniform2uiv(this.addr,e),sn(t,e)}}function Lv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(nn(t,e))return;n.uniform3uiv(this.addr,e),sn(t,e)}}function Nv(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(nn(t,e))return;n.uniform4uiv(this.addr,e),sn(t,e)}}function Fv(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(sm.compareFunction=rd,r=sm):r=_m,t.setTexture2D(e||r,s)}function Uv(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Tm,s)}function Ov(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||Sm,s)}function Bv(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||wm,s)}function kv(n){switch(n){case 5126:return Mv;case 35664:return bv;case 35665:return _v;case 35666:return wv;case 35674:return Tv;case 35675:return Sv;case 35676:return Ev;case 5124:case 35670:return Av;case 35667:case 35671:return Rv;case 35668:case 35672:return Cv;case 35669:case 35673:return Dv;case 5125:return Pv;case 36294:return Iv;case 36295:return Lv;case 36296:return Nv;case 35678:case 36198:case 36298:case 36306:case 35682:return Fv;case 35679:case 36299:case 36307:return Uv;case 35680:case 36300:case 36308:case 36293:return Ov;case 36289:case 36303:case 36311:case 36292:return Bv}}function zv(n,e){n.uniform1fv(this.addr,e)}function Gv(n,e){let t=za(e,this.size,2);n.uniform2fv(this.addr,t)}function Hv(n,e){let t=za(e,this.size,3);n.uniform3fv(this.addr,t)}function Vv(n,e){let t=za(e,this.size,4);n.uniform4fv(this.addr,t)}function Wv(n,e){let t=za(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function qv(n,e){let t=za(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Xv(n,e){let t=za(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Qv(n,e){n.uniform1iv(this.addr,e)}function Zv(n,e){n.uniform2iv(this.addr,e)}function Yv(n,e){n.uniform3iv(this.addr,e)}function Kv(n,e){n.uniform4iv(this.addr,e)}function Jv(n,e){n.uniform1uiv(this.addr,e)}function jv(n,e){n.uniform2uiv(this.addr,e)}function $v(n,e){n.uniform3uiv(this.addr,e)}function e3(n,e){n.uniform4uiv(this.addr,e)}function t3(n,e,t){let i=this.cache,s=e.length,r=su(t,s);nn(i,r)||(n.uniform1iv(this.addr,r),sn(i,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||_m,r[a])}function n3(n,e,t){let i=this.cache,s=e.length,r=su(t,s);nn(i,r)||(n.uniform1iv(this.addr,r),sn(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Tm,r[a])}function i3(n,e,t){let i=this.cache,s=e.length,r=su(t,s);nn(i,r)||(n.uniform1iv(this.addr,r),sn(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Sm,r[a])}function s3(n,e,t){let i=this.cache,s=e.length,r=su(t,s);nn(i,r)||(n.uniform1iv(this.addr,r),sn(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||wm,r[a])}function r3(n){switch(n){case 5126:return zv;case 35664:return Gv;case 35665:return Hv;case 35666:return Vv;case 35674:return Wv;case 35675:return qv;case 35676:return Xv;case 5124:case 35670:return Qv;case 35667:case 35671:return Zv;case 35668:case 35672:return Yv;case 35669:case 35673:return Kv;case 5125:return Jv;case 36294:return jv;case 36295:return $v;case 36296:return e3;case 35678:case 36198:case 36298:case 36306:case 35682:return t3;case 35679:case 36299:case 36307:return n3;case 35680:case 36300:case 36308:case 36293:return i3;case 36289:case 36303:case 36311:case 36292:return s3}}var vd=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=kv(t.type)}},yd=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=r3(t.type)}},Md=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},xd=/(\w+)(\])?(\[|\.)?/g;function hm(n,e){n.seq.push(e),n.map[e.id]=e}function a3(n,e,t){let i=n.name,s=i.length;for(xd.lastIndex=0;;){let r=xd.exec(i),a=xd.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){hm(t,l===void 0?new vd(o,n,e):new yd(o,n,e));break}else{let u=t.map[o];u===void 0&&(u=new Md(o),hm(t,u)),t=u}}}var ka=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);a3(r,a,this)}}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=i[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function um(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var o3=37297,l3=0;function c3(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var fm=new Ye;function h3(n){ct._getMatrix(fm,ct.workingColorSpace,n);let e=`mat3( ${fm.elements.map(t=>t.toFixed(4))} )`;switch(ct.getTransfer(n)){case Fo:return[e,"LinearTransferOETF"];case gt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function dm(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+c3(n.getShaderSource(e),o)}else return r}function u3(n,e){let t=h3(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function f3(n,e){let t;switch(e){case ch:t="Linear";break;case hh:t="Reinhard";break;case uh:t="Cineon";break;case Fa:t="ACESFilmic";break;case dh:t="AgX";break;case ph:t="Neutral";break;case fh:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var eu=new k;function d3(){ct.getLuminanceCoefficients(eu);let n=eu.x.toFixed(4),e=eu.y.toFixed(4),t=eu.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function p3(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ll).join(`
`)}function m3(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function g3(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function ll(n){return n!==""}function pm(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function mm(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var x3=/^[ \t]*#include +<([\w\d./]+)>/gm;function bd(n){return n.replace(x3,y3)}var v3=new Map;function y3(n,e){let t=et[e];if(t===void 0){let i=v3.get(e);if(i!==void 0)t=et[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return bd(t)}var M3=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function gm(n){return n.replace(M3,b3)}function b3(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function xm(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function _3(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===el?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===m0?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===ki&&(e="SHADOWMAP_TYPE_VSM"),e}function w3(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Lr:case Nr:e="ENVMAP_TYPE_CUBE";break;case tl:e="ENVMAP_TYPE_CUBE_UV";break}return e}function T3(n){let e="ENVMAP_MODE_REFLECTION";return n.envMap&&n.envMapMode===Nr&&(e="ENVMAP_MODE_REFRACTION"),e}function S3(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Yf:e="ENVMAP_BLENDING_MULTIPLY";break;case N0:e="ENVMAP_BLENDING_MIX";break;case F0:e="ENVMAP_BLENDING_ADD";break}return e}function E3(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function A3(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=_3(t),l=w3(t),h=T3(t),u=S3(t),d=E3(t),p=p3(t),g=m3(r),x=s.createProgram(),m,f,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(ll).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(ll).join(`
`),f.length>0&&(f+=`
`)):(m=[xm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ll).join(`
`),f=[xm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ms?"#define TONE_MAPPING":"",t.toneMapping!==ms?et.tonemapping_pars_fragment:"",t.toneMapping!==ms?f3("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",et.colorspace_pars_fragment,u3("linearToOutputTexel",t.outputColorSpace),d3(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ll).join(`
`)),a=bd(a),a=pm(a,t),a=mm(a,t),o=bd(o),o=pm(o,t),o=mm(o,t),a=gm(a),o=gm(o),t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",t.glslVersion===ol?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ol?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let y=v+m+a,b=v+f+o,w=um(s,s.VERTEX_SHADER,y),_=um(s,s.FRAGMENT_SHADER,b);s.attachShader(x,w),s.attachShader(x,_),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function T(C){if(n.debug.checkShaderErrors){let I=s.getProgramInfoLog(x)||"",U=s.getShaderInfoLog(w)||"",F=s.getShaderInfoLog(_)||"",O=I.trim(),H=U.trim(),ne=F.trim(),G=!0,ee=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(G=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,w,_);else{let se=dm(s,w,"vertex"),xe=dm(s,_,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+O+`
`+se+`
`+xe)}else O!==""?console.warn("THREE.WebGLProgram: Program Info Log:",O):(H===""||ne==="")&&(ee=!1);ee&&(C.diagnostics={runnable:G,programLog:O,vertexShader:{log:H,prefix:m},fragmentShader:{log:ne,prefix:f}})}s.deleteShader(w),s.deleteShader(_),E=new ka(s,x),M=g3(s,x)}let E;this.getUniforms=function(){return E===void 0&&T(this),E};let M;this.getAttributes=function(){return M===void 0&&T(this),M};let S=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=s.getProgramParameter(x,o3)),S},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=l3++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=w,this.fragmentShader=_,this}var R3=0,_d=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new wd(e),t.set(e,i)),i}},wd=class{constructor(e){this.id=R3++,this.code=e,this.usedTimes=0}};function C3(n,e,t,i,s,r,a){let o=new Ca,c=new _d,l=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(M){return l.add(M),M===0?"uv":`uv${M}`}function m(M,S,C,I,U){let F=I.fog,O=U.geometry,H=M.isMeshStandardMaterial?I.environment:null,ne=(M.isMeshStandardMaterial?t:e).get(M.envMap||H),G=ne&&ne.mapping===tl?ne.image.height:null,ee=g[M.type];M.precision!==null&&(p=s.getMaxPrecision(M.precision),p!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",p,"instead."));let se=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,xe=se!==void 0?se.length:0,ke=0;O.morphAttributes.position!==void 0&&(ke=1),O.morphAttributes.normal!==void 0&&(ke=2),O.morphAttributes.color!==void 0&&(ke=3);let te,J,q,N;if(ee){let vt=Gi[ee];te=vt.vertexShader,J=vt.fragmentShader}else te=M.vertexShader,J=M.fragmentShader,c.update(M),q=c.getVertexShaderID(M),N=c.getFragmentShaderID(M);let B=n.getRenderTarget(),K=n.state.buffers.depth.getReversed(),ue=U.isInstancedMesh===!0,pe=U.isBatchedMesh===!0,we=!!M.map,Qe=!!M.matcap,L=!!ne,Ve=!!M.aoMap,Ne=!!M.lightMap,qe=!!M.bumpMap,Re=!!M.normalMap,Bt=!!M.displacementMap,Ce=!!M.emissiveMap,$e=!!M.metalnessMap,on=!!M.roughnessMap,Zt=M.anisotropy>0,P=M.clearcoat>0,A=M.dispersion>0,X=M.iridescence>0,$=M.sheen>0,re=M.transmission>0,j=Zt&&!!M.anisotropyMap,Le=P&&!!M.clearcoatMap,fe=P&&!!M.clearcoatNormalMap,De=P&&!!M.clearcoatRoughnessMap,Pe=X&&!!M.iridescenceMap,ce=X&&!!M.iridescenceThicknessMap,ye=$&&!!M.sheenColorMap,We=$&&!!M.sheenRoughnessMap,Ie=!!M.specularMap,ge=!!M.specularColorMap,Je=!!M.specularIntensityMap,z=re&&!!M.transmissionMap,he=re&&!!M.thicknessMap,de=!!M.gradientMap,Te=!!M.alphaMap,ae=M.alphaTest>0,ie=!!M.alphaHash,Ae=!!M.extensions,Ze=ms;M.toneMapped&&(B===null||B.isXRRenderTarget===!0)&&(Ze=n.toneMapping);let Et={shaderID:ee,shaderType:M.type,shaderName:M.name,vertexShader:te,fragmentShader:J,defines:M.defines,customVertexShaderID:q,customFragmentShaderID:N,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:p,batching:pe,batchingColor:pe&&U._colorsTexture!==null,instancing:ue,instancingColor:ue&&U.instanceColor!==null,instancingMorph:ue&&U.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:B===null?n.outputColorSpace:B.isXRRenderTarget===!0?B.texture.colorSpace:Tr,alphaToCoverage:!!M.alphaToCoverage,map:we,matcap:Qe,envMap:L,envMapMode:L&&ne.mapping,envMapCubeUVHeight:G,aoMap:Ve,lightMap:Ne,bumpMap:qe,normalMap:Re,displacementMap:d&&Bt,emissiveMap:Ce,normalMapObjectSpace:Re&&M.normalMapType===k0,normalMapTangentSpace:Re&&M.normalMapType===sd,metalnessMap:$e,roughnessMap:on,anisotropy:Zt,anisotropyMap:j,clearcoat:P,clearcoatMap:Le,clearcoatNormalMap:fe,clearcoatRoughnessMap:De,dispersion:A,iridescence:X,iridescenceMap:Pe,iridescenceThicknessMap:ce,sheen:$,sheenColorMap:ye,sheenRoughnessMap:We,specularMap:Ie,specularColorMap:ge,specularIntensityMap:Je,transmission:re,transmissionMap:z,thicknessMap:he,gradientMap:de,opaque:M.transparent===!1&&M.blending===_r&&M.alphaToCoverage===!1,alphaMap:Te,alphaTest:ae,alphaHash:ie,combine:M.combine,mapUv:we&&x(M.map.channel),aoMapUv:Ve&&x(M.aoMap.channel),lightMapUv:Ne&&x(M.lightMap.channel),bumpMapUv:qe&&x(M.bumpMap.channel),normalMapUv:Re&&x(M.normalMap.channel),displacementMapUv:Bt&&x(M.displacementMap.channel),emissiveMapUv:Ce&&x(M.emissiveMap.channel),metalnessMapUv:$e&&x(M.metalnessMap.channel),roughnessMapUv:on&&x(M.roughnessMap.channel),anisotropyMapUv:j&&x(M.anisotropyMap.channel),clearcoatMapUv:Le&&x(M.clearcoatMap.channel),clearcoatNormalMapUv:fe&&x(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:De&&x(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Pe&&x(M.iridescenceMap.channel),iridescenceThicknessMapUv:ce&&x(M.iridescenceThicknessMap.channel),sheenColorMapUv:ye&&x(M.sheenColorMap.channel),sheenRoughnessMapUv:We&&x(M.sheenRoughnessMap.channel),specularMapUv:Ie&&x(M.specularMap.channel),specularColorMapUv:ge&&x(M.specularColorMap.channel),specularIntensityMapUv:Je&&x(M.specularIntensityMap.channel),transmissionMapUv:z&&x(M.transmissionMap.channel),thicknessMapUv:he&&x(M.thicknessMap.channel),alphaMapUv:Te&&x(M.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(Re||Zt),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!O.attributes.uv&&(we||Te),fog:!!F,useFog:M.fog===!0,fogExp2:!!F&&F.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:K,skinning:U.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:xe,morphTextureStride:ke,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:Ze,decodeVideoTexture:we&&M.map.isVideoTexture===!0&&ct.getTransfer(M.map.colorSpace)===gt,decodeVideoTextureEmissive:Ce&&M.emissiveMap.isVideoTexture===!0&&ct.getTransfer(M.emissiveMap.colorSpace)===gt,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===vn,flipSided:M.side===xn,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Ae&&M.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ae&&M.extensions.multiDraw===!0||pe)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Et.vertexUv1s=l.has(1),Et.vertexUv2s=l.has(2),Et.vertexUv3s=l.has(3),l.clear(),Et}function f(M){let S=[];if(M.shaderID?S.push(M.shaderID):(S.push(M.customVertexShaderID),S.push(M.customFragmentShaderID)),M.defines!==void 0)for(let C in M.defines)S.push(C),S.push(M.defines[C]);return M.isRawShaderMaterial===!1&&(v(S,M),y(S,M),S.push(n.outputColorSpace)),S.push(M.customProgramCacheKey),S.join()}function v(M,S){M.push(S.precision),M.push(S.outputColorSpace),M.push(S.envMapMode),M.push(S.envMapCubeUVHeight),M.push(S.mapUv),M.push(S.alphaMapUv),M.push(S.lightMapUv),M.push(S.aoMapUv),M.push(S.bumpMapUv),M.push(S.normalMapUv),M.push(S.displacementMapUv),M.push(S.emissiveMapUv),M.push(S.metalnessMapUv),M.push(S.roughnessMapUv),M.push(S.anisotropyMapUv),M.push(S.clearcoatMapUv),M.push(S.clearcoatNormalMapUv),M.push(S.clearcoatRoughnessMapUv),M.push(S.iridescenceMapUv),M.push(S.iridescenceThicknessMapUv),M.push(S.sheenColorMapUv),M.push(S.sheenRoughnessMapUv),M.push(S.specularMapUv),M.push(S.specularColorMapUv),M.push(S.specularIntensityMapUv),M.push(S.transmissionMapUv),M.push(S.thicknessMapUv),M.push(S.combine),M.push(S.fogExp2),M.push(S.sizeAttenuation),M.push(S.morphTargetsCount),M.push(S.morphAttributeCount),M.push(S.numDirLights),M.push(S.numPointLights),M.push(S.numSpotLights),M.push(S.numSpotLightMaps),M.push(S.numHemiLights),M.push(S.numRectAreaLights),M.push(S.numDirLightShadows),M.push(S.numPointLightShadows),M.push(S.numSpotLightShadows),M.push(S.numSpotLightShadowsWithMaps),M.push(S.numLightProbes),M.push(S.shadowMapType),M.push(S.toneMapping),M.push(S.numClippingPlanes),M.push(S.numClipIntersection),M.push(S.depthPacking)}function y(M,S){o.disableAll(),S.supportsVertexTextures&&o.enable(0),S.instancing&&o.enable(1),S.instancingColor&&o.enable(2),S.instancingMorph&&o.enable(3),S.matcap&&o.enable(4),S.envMap&&o.enable(5),S.normalMapObjectSpace&&o.enable(6),S.normalMapTangentSpace&&o.enable(7),S.clearcoat&&o.enable(8),S.iridescence&&o.enable(9),S.alphaTest&&o.enable(10),S.vertexColors&&o.enable(11),S.vertexAlphas&&o.enable(12),S.vertexUv1s&&o.enable(13),S.vertexUv2s&&o.enable(14),S.vertexUv3s&&o.enable(15),S.vertexTangents&&o.enable(16),S.anisotropy&&o.enable(17),S.alphaHash&&o.enable(18),S.batching&&o.enable(19),S.dispersion&&o.enable(20),S.batchingColor&&o.enable(21),S.gradientMap&&o.enable(22),M.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),M.push(o.mask)}function b(M){let S=g[M.type],C;if(S){let I=Gi[S];C=gs.clone(I.uniforms)}else C=M.uniforms;return C}function w(M,S){let C;for(let I=0,U=h.length;I<U;I++){let F=h[I];if(F.cacheKey===S){C=F,++C.usedTimes;break}}return C===void 0&&(C=new A3(n,S,M,r),h.push(C)),C}function _(M){if(--M.usedTimes===0){let S=h.indexOf(M);h[S]=h[h.length-1],h.pop(),M.destroy()}}function T(M){c.remove(M)}function E(){c.dispose()}return{getParameters:m,getProgramCacheKey:f,getUniforms:b,acquireProgram:w,releaseProgram:_,releaseShaderCache:T,programs:h,dispose:E}}function D3(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,c){n.get(a)[o]=c}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function P3(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function vm(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function ym(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(u,d,p,g,x,m){let f=n[e];return f===void 0?(f={id:u.id,object:u,geometry:d,material:p,groupOrder:g,renderOrder:u.renderOrder,z:x,group:m},n[e]=f):(f.id=u.id,f.object=u,f.geometry=d,f.material=p,f.groupOrder=g,f.renderOrder=u.renderOrder,f.z=x,f.group=m),e++,f}function o(u,d,p,g,x,m){let f=a(u,d,p,g,x,m);p.transmission>0?i.push(f):p.transparent===!0?s.push(f):t.push(f)}function c(u,d,p,g,x,m){let f=a(u,d,p,g,x,m);p.transmission>0?i.unshift(f):p.transparent===!0?s.unshift(f):t.unshift(f)}function l(u,d){t.length>1&&t.sort(u||P3),i.length>1&&i.sort(d||vm),s.length>1&&s.sort(d||vm)}function h(){for(let u=e,d=n.length;u<d;u++){let p=n[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:c,finish:h,sort:l}}function I3(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new ym,n.set(i,[a])):s>=r.length?(a=new ym,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function L3(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new k,color:new Ue};break;case"SpotLight":t={position:new k,direction:new k,color:new Ue,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new k,color:new Ue,distance:0,decay:0};break;case"HemisphereLight":t={direction:new k,skyColor:new Ue,groundColor:new Ue};break;case"RectAreaLight":t={color:new Ue,position:new k,halfWidth:new k,halfHeight:new k};break}return n[e.id]=t,t}}}function N3(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new be};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new be};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new be,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var F3=0;function U3(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function O3(n){let e=new L3,t=N3(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new k);let s=new k,r=new Be,a=new Be;function o(l){let h=0,u=0,d=0;for(let M=0;M<9;M++)i.probe[M].set(0,0,0);let p=0,g=0,x=0,m=0,f=0,v=0,y=0,b=0,w=0,_=0,T=0;l.sort(U3);for(let M=0,S=l.length;M<S;M++){let C=l[M],I=C.color,U=C.intensity,F=C.distance,O=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=I.r*U,u+=I.g*U,d+=I.b*U;else if(C.isLightProbe){for(let H=0;H<9;H++)i.probe[H].addScaledVector(C.sh.coefficients[H],U);T++}else if(C.isDirectionalLight){let H=e.get(C);if(H.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let ne=C.shadow,G=t.get(C);G.shadowIntensity=ne.intensity,G.shadowBias=ne.bias,G.shadowNormalBias=ne.normalBias,G.shadowRadius=ne.radius,G.shadowMapSize=ne.mapSize,i.directionalShadow[p]=G,i.directionalShadowMap[p]=O,i.directionalShadowMatrix[p]=C.shadow.matrix,v++}i.directional[p]=H,p++}else if(C.isSpotLight){let H=e.get(C);H.position.setFromMatrixPosition(C.matrixWorld),H.color.copy(I).multiplyScalar(U),H.distance=F,H.coneCos=Math.cos(C.angle),H.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),H.decay=C.decay,i.spot[x]=H;let ne=C.shadow;if(C.map&&(i.spotLightMap[w]=C.map,w++,ne.updateMatrices(C),C.castShadow&&_++),i.spotLightMatrix[x]=ne.matrix,C.castShadow){let G=t.get(C);G.shadowIntensity=ne.intensity,G.shadowBias=ne.bias,G.shadowNormalBias=ne.normalBias,G.shadowRadius=ne.radius,G.shadowMapSize=ne.mapSize,i.spotShadow[x]=G,i.spotShadowMap[x]=O,b++}x++}else if(C.isRectAreaLight){let H=e.get(C);H.color.copy(I).multiplyScalar(U),H.halfWidth.set(C.width*.5,0,0),H.halfHeight.set(0,C.height*.5,0),i.rectArea[m]=H,m++}else if(C.isPointLight){let H=e.get(C);if(H.color.copy(C.color).multiplyScalar(C.intensity),H.distance=C.distance,H.decay=C.decay,C.castShadow){let ne=C.shadow,G=t.get(C);G.shadowIntensity=ne.intensity,G.shadowBias=ne.bias,G.shadowNormalBias=ne.normalBias,G.shadowRadius=ne.radius,G.shadowMapSize=ne.mapSize,G.shadowCameraNear=ne.camera.near,G.shadowCameraFar=ne.camera.far,i.pointShadow[g]=G,i.pointShadowMap[g]=O,i.pointShadowMatrix[g]=C.shadow.matrix,y++}i.point[g]=H,g++}else if(C.isHemisphereLight){let H=e.get(C);H.skyColor.copy(C.color).multiplyScalar(U),H.groundColor.copy(C.groundColor).multiplyScalar(U),i.hemi[f]=H,f++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=me.LTC_FLOAT_1,i.rectAreaLTC2=me.LTC_FLOAT_2):(i.rectAreaLTC1=me.LTC_HALF_1,i.rectAreaLTC2=me.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let E=i.hash;(E.directionalLength!==p||E.pointLength!==g||E.spotLength!==x||E.rectAreaLength!==m||E.hemiLength!==f||E.numDirectionalShadows!==v||E.numPointShadows!==y||E.numSpotShadows!==b||E.numSpotMaps!==w||E.numLightProbes!==T)&&(i.directional.length=p,i.spot.length=x,i.rectArea.length=m,i.point.length=g,i.hemi.length=f,i.directionalShadow.length=v,i.directionalShadowMap.length=v,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=b,i.spotShadowMap.length=b,i.directionalShadowMatrix.length=v,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=b+w-_,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=_,i.numLightProbes=T,E.directionalLength=p,E.pointLength=g,E.spotLength=x,E.rectAreaLength=m,E.hemiLength=f,E.numDirectionalShadows=v,E.numPointShadows=y,E.numSpotShadows=b,E.numSpotMaps=w,E.numLightProbes=T,i.version=F3++)}function c(l,h){let u=0,d=0,p=0,g=0,x=0,m=h.matrixWorldInverse;for(let f=0,v=l.length;f<v;f++){let y=l[f];if(y.isDirectionalLight){let b=i.directional[u];b.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(m),u++}else if(y.isSpotLight){let b=i.spot[p];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(m),b.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(m),p++}else if(y.isRectAreaLight){let b=i.rectArea[g];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(m),a.identity(),r.copy(y.matrixWorld),r.premultiply(m),a.extractRotation(r),b.halfWidth.set(y.width*.5,0,0),b.halfHeight.set(0,y.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),g++}else if(y.isPointLight){let b=i.point[d];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(m),d++}else if(y.isHemisphereLight){let b=i.hemi[x];b.direction.setFromMatrixPosition(y.matrixWorld),b.direction.transformDirection(m),x++}}}return{setup:o,setupView:c,state:i}}function Mm(n){let e=new O3(n),t=[],i=[];function s(h){l.camera=h,t.length=0,i.length=0}function r(h){t.push(h)}function a(h){i.push(h)}function o(){e.setup(t)}function c(h){e.setupView(t,h)}let l={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function B3(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new Mm(n),e.set(s,[o])):r>=a.length?(o=new Mm(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var k3=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,z3=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function G3(n,e,t){let i=new Pa,s=new be,r=new be,a=new Ut,o=new Wc({depthPacking:B0}),c=new qc,l={},h=t.maxTextureSize,u={[ls]:xn,[xn]:ls,[vn]:vn},d=new ot({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new be},radius:{value:4}},vertexShader:k3,fragmentShader:z3}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let g=new kt;g.setAttribute("position",new rt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new mt(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=el;let f=this.type;this.render=function(_,T,E){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||_.length===0)return;let M=n.getRenderTarget(),S=n.getActiveCubeFace(),C=n.getActiveMipmapLevel(),I=n.state;I.setBlending(vi),I.buffers.depth.getReversed()===!0?I.buffers.color.setClear(0,0,0,0):I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);let U=f!==ki&&this.type===ki,F=f===ki&&this.type!==ki;for(let O=0,H=_.length;O<H;O++){let ne=_[O],G=ne.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",ne,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let ee=G.getFrameExtents();if(s.multiply(ee),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ee.x),s.x=r.x*ee.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ee.y),s.y=r.y*ee.y,G.mapSize.y=r.y)),G.map===null||U===!0||F===!0){let xe=this.type!==ki?{minFilter:St,magFilter:St}:{};G.map!==null&&G.map.dispose(),G.map=new xt(s.x,s.y,xe),G.map.texture.name=ne.name+".shadowMap",G.camera.updateProjectionMatrix()}n.setRenderTarget(G.map),n.clear();let se=G.getViewportCount();for(let xe=0;xe<se;xe++){let ke=G.getViewport(xe);a.set(r.x*ke.x,r.y*ke.y,r.x*ke.z,r.y*ke.w),I.viewport(a),G.updateMatrices(ne,xe),i=G.getFrustum(),b(T,E,G.camera,ne,this.type)}G.isPointLightShadow!==!0&&this.type===ki&&v(G,E),G.needsUpdate=!1}f=this.type,m.needsUpdate=!1,n.setRenderTarget(M,S,C)};function v(_,T){let E=e.update(x);d.defines.VSM_SAMPLES!==_.blurSamples&&(d.defines.VSM_SAMPLES=_.blurSamples,p.defines.VSM_SAMPLES=_.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),_.mapPass===null&&(_.mapPass=new xt(s.x,s.y)),d.uniforms.shadow_pass.value=_.map.texture,d.uniforms.resolution.value=_.mapSize,d.uniforms.radius.value=_.radius,n.setRenderTarget(_.mapPass),n.clear(),n.renderBufferDirect(T,null,E,d,x,null),p.uniforms.shadow_pass.value=_.mapPass.texture,p.uniforms.resolution.value=_.mapSize,p.uniforms.radius.value=_.radius,n.setRenderTarget(_.map),n.clear(),n.renderBufferDirect(T,null,E,p,x,null)}function y(_,T,E,M){let S=null,C=E.isPointLight===!0?_.customDistanceMaterial:_.customDepthMaterial;if(C!==void 0)S=C;else if(S=E.isPointLight===!0?c:o,n.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){let I=S.uuid,U=T.uuid,F=l[I];F===void 0&&(F={},l[I]=F);let O=F[U];O===void 0&&(O=S.clone(),F[U]=O,T.addEventListener("dispose",w)),S=O}if(S.visible=T.visible,S.wireframe=T.wireframe,M===ki?S.side=T.shadowSide!==null?T.shadowSide:T.side:S.side=T.shadowSide!==null?T.shadowSide:u[T.side],S.alphaMap=T.alphaMap,S.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,S.map=T.map,S.clipShadows=T.clipShadows,S.clippingPlanes=T.clippingPlanes,S.clipIntersection=T.clipIntersection,S.displacementMap=T.displacementMap,S.displacementScale=T.displacementScale,S.displacementBias=T.displacementBias,S.wireframeLinewidth=T.wireframeLinewidth,S.linewidth=T.linewidth,E.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let I=n.properties.get(S);I.light=E}return S}function b(_,T,E,M,S){if(_.visible===!1)return;if(_.layers.test(T.layers)&&(_.isMesh||_.isLine||_.isPoints)&&(_.castShadow||_.receiveShadow&&S===ki)&&(!_.frustumCulled||i.intersectsObject(_))){_.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,_.matrixWorld);let U=e.update(_),F=_.material;if(Array.isArray(F)){let O=U.groups;for(let H=0,ne=O.length;H<ne;H++){let G=O[H],ee=F[G.materialIndex];if(ee&&ee.visible){let se=y(_,ee,M,S);_.onBeforeShadow(n,_,T,E,U,se,G),n.renderBufferDirect(E,null,U,se,_,G),_.onAfterShadow(n,_,T,E,U,se,G)}}}else if(F.visible){let O=y(_,F,M,S);_.onBeforeShadow(n,_,T,E,U,O,null),n.renderBufferDirect(E,null,U,O,_,null),_.onAfterShadow(n,_,T,E,U,O,null)}}let I=_.children;for(let U=0,F=I.length;U<F;U++)b(I[U],T,E,M,S)}function w(_){_.target.removeEventListener("dispose",w);for(let E in l){let M=l[E],S=_.target.uuid;S in M&&(M[S].dispose(),delete M[S])}}}var H3={[nh]:ih,[sh]:oh,[rh]:lh,[wr]:ah,[ih]:nh,[oh]:sh,[lh]:rh,[ah]:wr};function V3(n,e){function t(){let z=!1,he=new Ut,de=null,Te=new Ut(0,0,0,0);return{setMask:function(ae){de!==ae&&!z&&(n.colorMask(ae,ae,ae,ae),de=ae)},setLocked:function(ae){z=ae},setClear:function(ae,ie,Ae,Ze,Et){Et===!0&&(ae*=Ze,ie*=Ze,Ae*=Ze),he.set(ae,ie,Ae,Ze),Te.equals(he)===!1&&(n.clearColor(ae,ie,Ae,Ze),Te.copy(he))},reset:function(){z=!1,de=null,Te.set(-1,0,0,0)}}}function i(){let z=!1,he=!1,de=null,Te=null,ae=null;return{setReversed:function(ie){if(he!==ie){let Ae=e.get("EXT_clip_control");ie?Ae.clipControlEXT(Ae.LOWER_LEFT_EXT,Ae.ZERO_TO_ONE_EXT):Ae.clipControlEXT(Ae.LOWER_LEFT_EXT,Ae.NEGATIVE_ONE_TO_ONE_EXT),he=ie;let Ze=ae;ae=null,this.setClear(Ze)}},getReversed:function(){return he},setTest:function(ie){ie?B(n.DEPTH_TEST):K(n.DEPTH_TEST)},setMask:function(ie){de!==ie&&!z&&(n.depthMask(ie),de=ie)},setFunc:function(ie){if(he&&(ie=H3[ie]),Te!==ie){switch(ie){case nh:n.depthFunc(n.NEVER);break;case ih:n.depthFunc(n.ALWAYS);break;case sh:n.depthFunc(n.LESS);break;case wr:n.depthFunc(n.LEQUAL);break;case rh:n.depthFunc(n.EQUAL);break;case ah:n.depthFunc(n.GEQUAL);break;case oh:n.depthFunc(n.GREATER);break;case lh:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Te=ie}},setLocked:function(ie){z=ie},setClear:function(ie){ae!==ie&&(he&&(ie=1-ie),n.clearDepth(ie),ae=ie)},reset:function(){z=!1,de=null,Te=null,ae=null,he=!1}}}function s(){let z=!1,he=null,de=null,Te=null,ae=null,ie=null,Ae=null,Ze=null,Et=null;return{setTest:function(vt){z||(vt?B(n.STENCIL_TEST):K(n.STENCIL_TEST))},setMask:function(vt){he!==vt&&!z&&(n.stencilMask(vt),he=vt)},setFunc:function(vt,Yi,Ti){(de!==vt||Te!==Yi||ae!==Ti)&&(n.stencilFunc(vt,Yi,Ti),de=vt,Te=Yi,ae=Ti)},setOp:function(vt,Yi,Ti){(ie!==vt||Ae!==Yi||Ze!==Ti)&&(n.stencilOp(vt,Yi,Ti),ie=vt,Ae=Yi,Ze=Ti)},setLocked:function(vt){z=vt},setClear:function(vt){Et!==vt&&(n.clearStencil(vt),Et=vt)},reset:function(){z=!1,he=null,de=null,Te=null,ae=null,ie=null,Ae=null,Ze=null,Et=null}}}let r=new t,a=new i,o=new s,c=new WeakMap,l=new WeakMap,h={},u={},d=new WeakMap,p=[],g=null,x=!1,m=null,f=null,v=null,y=null,b=null,w=null,_=null,T=new Ue(0,0,0),E=0,M=!1,S=null,C=null,I=null,U=null,F=null,O=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,ne=0,G=n.getParameter(n.VERSION);G.indexOf("WebGL")!==-1?(ne=parseFloat(/^WebGL (\d)/.exec(G)[1]),H=ne>=1):G.indexOf("OpenGL ES")!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),H=ne>=2);let ee=null,se={},xe=n.getParameter(n.SCISSOR_BOX),ke=n.getParameter(n.VIEWPORT),te=new Ut().fromArray(xe),J=new Ut().fromArray(ke);function q(z,he,de,Te){let ae=new Uint8Array(4),ie=n.createTexture();n.bindTexture(z,ie),n.texParameteri(z,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(z,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ae=0;Ae<de;Ae++)z===n.TEXTURE_3D||z===n.TEXTURE_2D_ARRAY?n.texImage3D(he,0,n.RGBA,1,1,Te,0,n.RGBA,n.UNSIGNED_BYTE,ae):n.texImage2D(he+Ae,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ae);return ie}let N={};N[n.TEXTURE_2D]=q(n.TEXTURE_2D,n.TEXTURE_2D,1),N[n.TEXTURE_CUBE_MAP]=q(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),N[n.TEXTURE_2D_ARRAY]=q(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),N[n.TEXTURE_3D]=q(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),B(n.DEPTH_TEST),a.setFunc(wr),qe(!1),Re(Xf),B(n.CULL_FACE),Ve(vi);function B(z){h[z]!==!0&&(n.enable(z),h[z]=!0)}function K(z){h[z]!==!1&&(n.disable(z),h[z]=!1)}function ue(z,he){return u[z]!==he?(n.bindFramebuffer(z,he),u[z]=he,z===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=he),z===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=he),!0):!1}function pe(z,he){let de=p,Te=!1;if(z){de=d.get(he),de===void 0&&(de=[],d.set(he,de));let ae=z.textures;if(de.length!==ae.length||de[0]!==n.COLOR_ATTACHMENT0){for(let ie=0,Ae=ae.length;ie<Ae;ie++)de[ie]=n.COLOR_ATTACHMENT0+ie;de.length=ae.length,Te=!0}}else de[0]!==n.BACK&&(de[0]=n.BACK,Te=!0);Te&&n.drawBuffers(de)}function we(z){return g!==z?(n.useProgram(z),g=z,!0):!1}let Qe={[zs]:n.FUNC_ADD,[x0]:n.FUNC_SUBTRACT,[v0]:n.FUNC_REVERSE_SUBTRACT};Qe[y0]=n.MIN,Qe[M0]=n.MAX;let L={[b0]:n.ZERO,[_0]:n.ONE,[w0]:n.SRC_COLOR,[Rc]:n.SRC_ALPHA,[C0]:n.SRC_ALPHA_SATURATE,[A0]:n.DST_COLOR,[S0]:n.DST_ALPHA,[T0]:n.ONE_MINUS_SRC_COLOR,[Cc]:n.ONE_MINUS_SRC_ALPHA,[R0]:n.ONE_MINUS_DST_COLOR,[E0]:n.ONE_MINUS_DST_ALPHA,[D0]:n.CONSTANT_COLOR,[P0]:n.ONE_MINUS_CONSTANT_COLOR,[I0]:n.CONSTANT_ALPHA,[L0]:n.ONE_MINUS_CONSTANT_ALPHA};function Ve(z,he,de,Te,ae,ie,Ae,Ze,Et,vt){if(z===vi){x===!0&&(K(n.BLEND),x=!1);return}if(x===!1&&(B(n.BLEND),x=!0),z!==g0){if(z!==m||vt!==M){if((f!==zs||b!==zs)&&(n.blendEquation(n.FUNC_ADD),f=zs,b=zs),vt)switch(z){case _r:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ir:n.blendFunc(n.ONE,n.ONE);break;case Qf:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Zf:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}else switch(z){case _r:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ir:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Qf:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Zf:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}v=null,y=null,w=null,_=null,T.set(0,0,0),E=0,m=z,M=vt}return}ae=ae||he,ie=ie||de,Ae=Ae||Te,(he!==f||ae!==b)&&(n.blendEquationSeparate(Qe[he],Qe[ae]),f=he,b=ae),(de!==v||Te!==y||ie!==w||Ae!==_)&&(n.blendFuncSeparate(L[de],L[Te],L[ie],L[Ae]),v=de,y=Te,w=ie,_=Ae),(Ze.equals(T)===!1||Et!==E)&&(n.blendColor(Ze.r,Ze.g,Ze.b,Et),T.copy(Ze),E=Et),m=z,M=!1}function Ne(z,he){z.side===vn?K(n.CULL_FACE):B(n.CULL_FACE);let de=z.side===xn;he&&(de=!de),qe(de),z.blending===_r&&z.transparent===!1?Ve(vi):Ve(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),a.setFunc(z.depthFunc),a.setTest(z.depthTest),a.setMask(z.depthWrite),r.setMask(z.colorWrite);let Te=z.stencilWrite;o.setTest(Te),Te&&(o.setMask(z.stencilWriteMask),o.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),o.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),Ce(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?B(n.SAMPLE_ALPHA_TO_COVERAGE):K(n.SAMPLE_ALPHA_TO_COVERAGE)}function qe(z){S!==z&&(z?n.frontFace(n.CW):n.frontFace(n.CCW),S=z)}function Re(z){z!==d0?(B(n.CULL_FACE),z!==C&&(z===Xf?n.cullFace(n.BACK):z===p0?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):K(n.CULL_FACE),C=z}function Bt(z){z!==I&&(H&&n.lineWidth(z),I=z)}function Ce(z,he,de){z?(B(n.POLYGON_OFFSET_FILL),(U!==he||F!==de)&&(n.polygonOffset(he,de),U=he,F=de)):K(n.POLYGON_OFFSET_FILL)}function $e(z){z?B(n.SCISSOR_TEST):K(n.SCISSOR_TEST)}function on(z){z===void 0&&(z=n.TEXTURE0+O-1),ee!==z&&(n.activeTexture(z),ee=z)}function Zt(z,he,de){de===void 0&&(ee===null?de=n.TEXTURE0+O-1:de=ee);let Te=se[de];Te===void 0&&(Te={type:void 0,texture:void 0},se[de]=Te),(Te.type!==z||Te.texture!==he)&&(ee!==de&&(n.activeTexture(de),ee=de),n.bindTexture(z,he||N[z]),Te.type=z,Te.texture=he)}function P(){let z=se[ee];z!==void 0&&z.type!==void 0&&(n.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function A(){try{n.compressedTexImage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function X(){try{n.compressedTexImage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function $(){try{n.texSubImage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function re(){try{n.texSubImage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function j(){try{n.compressedTexSubImage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Le(){try{n.compressedTexSubImage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function fe(){try{n.texStorage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function De(){try{n.texStorage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Pe(){try{n.texImage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function ce(){try{n.texImage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function ye(z){te.equals(z)===!1&&(n.scissor(z.x,z.y,z.z,z.w),te.copy(z))}function We(z){J.equals(z)===!1&&(n.viewport(z.x,z.y,z.z,z.w),J.copy(z))}function Ie(z,he){let de=l.get(he);de===void 0&&(de=new WeakMap,l.set(he,de));let Te=de.get(z);Te===void 0&&(Te=n.getUniformBlockIndex(he,z.name),de.set(z,Te))}function ge(z,he){let Te=l.get(he).get(z);c.get(he)!==Te&&(n.uniformBlockBinding(he,Te,z.__bindingPointIndex),c.set(he,Te))}function Je(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},ee=null,se={},u={},d=new WeakMap,p=[],g=null,x=!1,m=null,f=null,v=null,y=null,b=null,w=null,_=null,T=new Ue(0,0,0),E=0,M=!1,S=null,C=null,I=null,U=null,F=null,te.set(0,0,n.canvas.width,n.canvas.height),J.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:B,disable:K,bindFramebuffer:ue,drawBuffers:pe,useProgram:we,setBlending:Ve,setMaterial:Ne,setFlipSided:qe,setCullFace:Re,setLineWidth:Bt,setPolygonOffset:Ce,setScissorTest:$e,activeTexture:on,bindTexture:Zt,unbindTexture:P,compressedTexImage2D:A,compressedTexImage3D:X,texImage2D:Pe,texImage3D:ce,updateUBOMapping:Ie,uniformBlockBinding:ge,texStorage2D:fe,texStorage3D:De,texSubImage2D:$,texSubImage3D:re,compressedTexSubImage2D:j,compressedTexSubImage3D:Le,scissor:ye,viewport:We,reset:Je}}function W3(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new be,h=new WeakMap,u,d=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,A){return p?new OffscreenCanvas(P,A):Sa("canvas")}function x(P,A,X){let $=1,re=Zt(P);if((re.width>X||re.height>X)&&($=X/Math.max(re.width,re.height)),$<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let j=Math.floor($*re.width),Le=Math.floor($*re.height);u===void 0&&(u=g(j,Le));let fe=A?g(j,Le):u;return fe.width=j,fe.height=Le,fe.getContext("2d").drawImage(P,0,0,j,Le),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+re.width+"x"+re.height+") to ("+j+"x"+Le+")."),fe}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+re.width+"x"+re.height+")."),P;return P}function m(P){return P.generateMipmaps}function f(P){n.generateMipmap(P)}function v(P){return P.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?n.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(P,A,X,$,re=!1){if(P!==null){if(n[P]!==void 0)return n[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let j=A;if(A===n.RED&&(X===n.FLOAT&&(j=n.R32F),X===n.HALF_FLOAT&&(j=n.R16F),X===n.UNSIGNED_BYTE&&(j=n.R8)),A===n.RED_INTEGER&&(X===n.UNSIGNED_BYTE&&(j=n.R8UI),X===n.UNSIGNED_SHORT&&(j=n.R16UI),X===n.UNSIGNED_INT&&(j=n.R32UI),X===n.BYTE&&(j=n.R8I),X===n.SHORT&&(j=n.R16I),X===n.INT&&(j=n.R32I)),A===n.RG&&(X===n.FLOAT&&(j=n.RG32F),X===n.HALF_FLOAT&&(j=n.RG16F),X===n.UNSIGNED_BYTE&&(j=n.RG8)),A===n.RG_INTEGER&&(X===n.UNSIGNED_BYTE&&(j=n.RG8UI),X===n.UNSIGNED_SHORT&&(j=n.RG16UI),X===n.UNSIGNED_INT&&(j=n.RG32UI),X===n.BYTE&&(j=n.RG8I),X===n.SHORT&&(j=n.RG16I),X===n.INT&&(j=n.RG32I)),A===n.RGB_INTEGER&&(X===n.UNSIGNED_BYTE&&(j=n.RGB8UI),X===n.UNSIGNED_SHORT&&(j=n.RGB16UI),X===n.UNSIGNED_INT&&(j=n.RGB32UI),X===n.BYTE&&(j=n.RGB8I),X===n.SHORT&&(j=n.RGB16I),X===n.INT&&(j=n.RGB32I)),A===n.RGBA_INTEGER&&(X===n.UNSIGNED_BYTE&&(j=n.RGBA8UI),X===n.UNSIGNED_SHORT&&(j=n.RGBA16UI),X===n.UNSIGNED_INT&&(j=n.RGBA32UI),X===n.BYTE&&(j=n.RGBA8I),X===n.SHORT&&(j=n.RGBA16I),X===n.INT&&(j=n.RGBA32I)),A===n.RGB&&(X===n.UNSIGNED_INT_5_9_9_9_REV&&(j=n.RGB9_E5),X===n.UNSIGNED_INT_10F_11F_11F_REV&&(j=n.R11F_G11F_B10F)),A===n.RGBA){let Le=re?Fo:ct.getTransfer($);X===n.FLOAT&&(j=n.RGBA32F),X===n.HALF_FLOAT&&(j=n.RGBA16F),X===n.UNSIGNED_BYTE&&(j=Le===gt?n.SRGB8_ALPHA8:n.RGBA8),X===n.UNSIGNED_SHORT_4_4_4_4&&(j=n.RGBA4),X===n.UNSIGNED_SHORT_5_5_5_1&&(j=n.RGB5_A1)}return(j===n.R16F||j===n.R32F||j===n.RG16F||j===n.RG32F||j===n.RGBA16F||j===n.RGBA32F)&&e.get("EXT_color_buffer_float"),j}function b(P,A){let X;return P?A===null||A===si||A===qs?X=n.DEPTH24_STENCIL8:A===Fn?X=n.DEPTH32F_STENCIL8:A===Ua&&(X=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===si||A===qs?X=n.DEPTH_COMPONENT24:A===Fn?X=n.DEPTH_COMPONENT32F:A===Ua&&(X=n.DEPTH_COMPONENT16),X}function w(P,A){return m(P)===!0||P.isFramebufferTexture&&P.minFilter!==St&&P.minFilter!==At?Math.log2(Math.max(A.width,A.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?A.mipmaps.length:1}function _(P){let A=P.target;A.removeEventListener("dispose",_),E(A),A.isVideoTexture&&h.delete(A)}function T(P){let A=P.target;A.removeEventListener("dispose",T),S(A)}function E(P){let A=i.get(P);if(A.__webglInit===void 0)return;let X=P.source,$=d.get(X);if($){let re=$[A.__cacheKey];re.usedTimes--,re.usedTimes===0&&M(P),Object.keys($).length===0&&d.delete(X)}i.remove(P)}function M(P){let A=i.get(P);n.deleteTexture(A.__webglTexture);let X=P.source,$=d.get(X);delete $[A.__cacheKey],a.memory.textures--}function S(P){let A=i.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),i.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(A.__webglFramebuffer[$]))for(let re=0;re<A.__webglFramebuffer[$].length;re++)n.deleteFramebuffer(A.__webglFramebuffer[$][re]);else n.deleteFramebuffer(A.__webglFramebuffer[$]);A.__webglDepthbuffer&&n.deleteRenderbuffer(A.__webglDepthbuffer[$])}else{if(Array.isArray(A.__webglFramebuffer))for(let $=0;$<A.__webglFramebuffer.length;$++)n.deleteFramebuffer(A.__webglFramebuffer[$]);else n.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&n.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&n.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let $=0;$<A.__webglColorRenderbuffer.length;$++)A.__webglColorRenderbuffer[$]&&n.deleteRenderbuffer(A.__webglColorRenderbuffer[$]);A.__webglDepthRenderbuffer&&n.deleteRenderbuffer(A.__webglDepthRenderbuffer)}let X=P.textures;for(let $=0,re=X.length;$<re;$++){let j=i.get(X[$]);j.__webglTexture&&(n.deleteTexture(j.__webglTexture),a.memory.textures--),i.remove(X[$])}i.remove(P)}let C=0;function I(){C=0}function U(){let P=C;return P>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),C+=1,P}function F(P){let A=[];return A.push(P.wrapS),A.push(P.wrapT),A.push(P.wrapR||0),A.push(P.magFilter),A.push(P.minFilter),A.push(P.anisotropy),A.push(P.internalFormat),A.push(P.format),A.push(P.type),A.push(P.generateMipmaps),A.push(P.premultiplyAlpha),A.push(P.flipY),A.push(P.unpackAlignment),A.push(P.colorSpace),A.join()}function O(P,A){let X=i.get(P);if(P.isVideoTexture&&$e(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&X.__version!==P.version){let $=P.image;if($===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if($.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{N(X,P,A);return}}else P.isExternalTexture&&(X.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,X.__webglTexture,n.TEXTURE0+A)}function H(P,A){let X=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&X.__version!==P.version){N(X,P,A);return}t.bindTexture(n.TEXTURE_2D_ARRAY,X.__webglTexture,n.TEXTURE0+A)}function ne(P,A){let X=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&X.__version!==P.version){N(X,P,A);return}t.bindTexture(n.TEXTURE_3D,X.__webglTexture,n.TEXTURE0+A)}function G(P,A){let X=i.get(P);if(P.version>0&&X.__version!==P.version){B(X,P,A);return}t.bindTexture(n.TEXTURE_CUBE_MAP,X.__webglTexture,n.TEXTURE0+A)}let ee={[Ui]:n.REPEAT,[Bs]:n.CLAMP_TO_EDGE,[Dc]:n.MIRRORED_REPEAT},se={[St]:n.NEAREST,[U0]:n.NEAREST_MIPMAP_NEAREST,[nl]:n.NEAREST_MIPMAP_LINEAR,[At]:n.LINEAR,[xh]:n.LINEAR_MIPMAP_NEAREST,[zi]:n.LINEAR_MIPMAP_LINEAR},xe={[z0]:n.NEVER,[X0]:n.ALWAYS,[G0]:n.LESS,[rd]:n.LEQUAL,[H0]:n.EQUAL,[q0]:n.GEQUAL,[V0]:n.GREATER,[W0]:n.NOTEQUAL};function ke(P,A){if(A.type===Fn&&e.has("OES_texture_float_linear")===!1&&(A.magFilter===At||A.magFilter===xh||A.magFilter===nl||A.magFilter===zi||A.minFilter===At||A.minFilter===xh||A.minFilter===nl||A.minFilter===zi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(P,n.TEXTURE_WRAP_S,ee[A.wrapS]),n.texParameteri(P,n.TEXTURE_WRAP_T,ee[A.wrapT]),(P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY)&&n.texParameteri(P,n.TEXTURE_WRAP_R,ee[A.wrapR]),n.texParameteri(P,n.TEXTURE_MAG_FILTER,se[A.magFilter]),n.texParameteri(P,n.TEXTURE_MIN_FILTER,se[A.minFilter]),A.compareFunction&&(n.texParameteri(P,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(P,n.TEXTURE_COMPARE_FUNC,xe[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===St||A.minFilter!==nl&&A.minFilter!==zi||A.type===Fn&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||i.get(A).__currentAnisotropy){let X=e.get("EXT_texture_filter_anisotropic");n.texParameterf(P,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,s.getMaxAnisotropy())),i.get(A).__currentAnisotropy=A.anisotropy}}}function te(P,A){let X=!1;P.__webglInit===void 0&&(P.__webglInit=!0,A.addEventListener("dispose",_));let $=A.source,re=d.get($);re===void 0&&(re={},d.set($,re));let j=F(A);if(j!==P.__cacheKey){re[j]===void 0&&(re[j]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,X=!0),re[j].usedTimes++;let Le=re[P.__cacheKey];Le!==void 0&&(re[P.__cacheKey].usedTimes--,Le.usedTimes===0&&M(A)),P.__cacheKey=j,P.__webglTexture=re[j].texture}return X}function J(P,A,X){return Math.floor(Math.floor(P/X)/A)}function q(P,A,X,$){let j=P.updateRanges;if(j.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,A.width,A.height,X,$,A.data);else{j.sort((ce,ye)=>ce.start-ye.start);let Le=0;for(let ce=1;ce<j.length;ce++){let ye=j[Le],We=j[ce],Ie=ye.start+ye.count,ge=J(We.start,A.width,4),Je=J(ye.start,A.width,4);We.start<=Ie+1&&ge===Je&&J(We.start+We.count-1,A.width,4)===ge?ye.count=Math.max(ye.count,We.start+We.count-ye.start):(++Le,j[Le]=We)}j.length=Le+1;let fe=n.getParameter(n.UNPACK_ROW_LENGTH),De=n.getParameter(n.UNPACK_SKIP_PIXELS),Pe=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,A.width);for(let ce=0,ye=j.length;ce<ye;ce++){let We=j[ce],Ie=Math.floor(We.start/4),ge=Math.ceil(We.count/4),Je=Ie%A.width,z=Math.floor(Ie/A.width),he=ge,de=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Je),n.pixelStorei(n.UNPACK_SKIP_ROWS,z),t.texSubImage2D(n.TEXTURE_2D,0,Je,z,he,de,X,$,A.data)}P.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,fe),n.pixelStorei(n.UNPACK_SKIP_PIXELS,De),n.pixelStorei(n.UNPACK_SKIP_ROWS,Pe)}}function N(P,A,X){let $=n.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&($=n.TEXTURE_2D_ARRAY),A.isData3DTexture&&($=n.TEXTURE_3D);let re=te(P,A),j=A.source;t.bindTexture($,P.__webglTexture,n.TEXTURE0+X);let Le=i.get(j);if(j.version!==Le.__version||re===!0){t.activeTexture(n.TEXTURE0+X);let fe=ct.getPrimaries(ct.workingColorSpace),De=A.colorSpace===Mi?null:ct.getPrimaries(A.colorSpace),Pe=A.colorSpace===Mi||fe===De?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,A.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,A.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pe);let ce=x(A.image,!1,s.maxTextureSize);ce=on(A,ce);let ye=r.convert(A.format,A.colorSpace),We=r.convert(A.type),Ie=y(A.internalFormat,ye,We,A.colorSpace,A.isVideoTexture);ke($,A);let ge,Je=A.mipmaps,z=A.isVideoTexture!==!0,he=Le.__version===void 0||re===!0,de=j.dataReady,Te=w(A,ce);if(A.isDepthTexture)Ie=b(A.format===Xs,A.type),he&&(z?t.texStorage2D(n.TEXTURE_2D,1,Ie,ce.width,ce.height):t.texImage2D(n.TEXTURE_2D,0,Ie,ce.width,ce.height,0,ye,We,null));else if(A.isDataTexture)if(Je.length>0){z&&he&&t.texStorage2D(n.TEXTURE_2D,Te,Ie,Je[0].width,Je[0].height);for(let ae=0,ie=Je.length;ae<ie;ae++)ge=Je[ae],z?de&&t.texSubImage2D(n.TEXTURE_2D,ae,0,0,ge.width,ge.height,ye,We,ge.data):t.texImage2D(n.TEXTURE_2D,ae,Ie,ge.width,ge.height,0,ye,We,ge.data);A.generateMipmaps=!1}else z?(he&&t.texStorage2D(n.TEXTURE_2D,Te,Ie,ce.width,ce.height),de&&q(A,ce,ye,We)):t.texImage2D(n.TEXTURE_2D,0,Ie,ce.width,ce.height,0,ye,We,ce.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){z&&he&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Te,Ie,Je[0].width,Je[0].height,ce.depth);for(let ae=0,ie=Je.length;ae<ie;ae++)if(ge=Je[ae],A.format!==Vt)if(ye!==null)if(z){if(de)if(A.layerUpdates.size>0){let Ae=ud(ge.width,ge.height,A.format,A.type);for(let Ze of A.layerUpdates){let Et=ge.data.subarray(Ze*Ae/ge.data.BYTES_PER_ELEMENT,(Ze+1)*Ae/ge.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ae,0,0,Ze,ge.width,ge.height,1,ye,Et)}A.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ae,0,0,0,ge.width,ge.height,ce.depth,ye,ge.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ae,Ie,ge.width,ge.height,ce.depth,0,ge.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else z?de&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ae,0,0,0,ge.width,ge.height,ce.depth,ye,We,ge.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ae,Ie,ge.width,ge.height,ce.depth,0,ye,We,ge.data)}else{z&&he&&t.texStorage2D(n.TEXTURE_2D,Te,Ie,Je[0].width,Je[0].height);for(let ae=0,ie=Je.length;ae<ie;ae++)ge=Je[ae],A.format!==Vt?ye!==null?z?de&&t.compressedTexSubImage2D(n.TEXTURE_2D,ae,0,0,ge.width,ge.height,ye,ge.data):t.compressedTexImage2D(n.TEXTURE_2D,ae,Ie,ge.width,ge.height,0,ge.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):z?de&&t.texSubImage2D(n.TEXTURE_2D,ae,0,0,ge.width,ge.height,ye,We,ge.data):t.texImage2D(n.TEXTURE_2D,ae,Ie,ge.width,ge.height,0,ye,We,ge.data)}else if(A.isDataArrayTexture)if(z){if(he&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Te,Ie,ce.width,ce.height,ce.depth),de)if(A.layerUpdates.size>0){let ae=ud(ce.width,ce.height,A.format,A.type);for(let ie of A.layerUpdates){let Ae=ce.data.subarray(ie*ae/ce.data.BYTES_PER_ELEMENT,(ie+1)*ae/ce.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,ie,ce.width,ce.height,1,ye,We,Ae)}A.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ce.width,ce.height,ce.depth,ye,We,ce.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Ie,ce.width,ce.height,ce.depth,0,ye,We,ce.data);else if(A.isData3DTexture)z?(he&&t.texStorage3D(n.TEXTURE_3D,Te,Ie,ce.width,ce.height,ce.depth),de&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ce.width,ce.height,ce.depth,ye,We,ce.data)):t.texImage3D(n.TEXTURE_3D,0,Ie,ce.width,ce.height,ce.depth,0,ye,We,ce.data);else if(A.isFramebufferTexture){if(he)if(z)t.texStorage2D(n.TEXTURE_2D,Te,Ie,ce.width,ce.height);else{let ae=ce.width,ie=ce.height;for(let Ae=0;Ae<Te;Ae++)t.texImage2D(n.TEXTURE_2D,Ae,Ie,ae,ie,0,ye,We,null),ae>>=1,ie>>=1}}else if(Je.length>0){if(z&&he){let ae=Zt(Je[0]);t.texStorage2D(n.TEXTURE_2D,Te,Ie,ae.width,ae.height)}for(let ae=0,ie=Je.length;ae<ie;ae++)ge=Je[ae],z?de&&t.texSubImage2D(n.TEXTURE_2D,ae,0,0,ye,We,ge):t.texImage2D(n.TEXTURE_2D,ae,Ie,ye,We,ge);A.generateMipmaps=!1}else if(z){if(he){let ae=Zt(ce);t.texStorage2D(n.TEXTURE_2D,Te,Ie,ae.width,ae.height)}de&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ye,We,ce)}else t.texImage2D(n.TEXTURE_2D,0,Ie,ye,We,ce);m(A)&&f($),Le.__version=j.version,A.onUpdate&&A.onUpdate(A)}P.__version=A.version}function B(P,A,X){if(A.image.length!==6)return;let $=te(P,A),re=A.source;t.bindTexture(n.TEXTURE_CUBE_MAP,P.__webglTexture,n.TEXTURE0+X);let j=i.get(re);if(re.version!==j.__version||$===!0){t.activeTexture(n.TEXTURE0+X);let Le=ct.getPrimaries(ct.workingColorSpace),fe=A.colorSpace===Mi?null:ct.getPrimaries(A.colorSpace),De=A.colorSpace===Mi||Le===fe?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,A.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,A.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,De);let Pe=A.isCompressedTexture||A.image[0].isCompressedTexture,ce=A.image[0]&&A.image[0].isDataTexture,ye=[];for(let ie=0;ie<6;ie++)!Pe&&!ce?ye[ie]=x(A.image[ie],!0,s.maxCubemapSize):ye[ie]=ce?A.image[ie].image:A.image[ie],ye[ie]=on(A,ye[ie]);let We=ye[0],Ie=r.convert(A.format,A.colorSpace),ge=r.convert(A.type),Je=y(A.internalFormat,Ie,ge,A.colorSpace),z=A.isVideoTexture!==!0,he=j.__version===void 0||$===!0,de=re.dataReady,Te=w(A,We);ke(n.TEXTURE_CUBE_MAP,A);let ae;if(Pe){z&&he&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Te,Je,We.width,We.height);for(let ie=0;ie<6;ie++){ae=ye[ie].mipmaps;for(let Ae=0;Ae<ae.length;Ae++){let Ze=ae[Ae];A.format!==Vt?Ie!==null?z?de&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Ae,0,0,Ze.width,Ze.height,Ie,Ze.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Ae,Je,Ze.width,Ze.height,0,Ze.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):z?de&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Ae,0,0,Ze.width,Ze.height,Ie,ge,Ze.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Ae,Je,Ze.width,Ze.height,0,Ie,ge,Ze.data)}}}else{if(ae=A.mipmaps,z&&he){ae.length>0&&Te++;let ie=Zt(ye[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Te,Je,ie.width,ie.height)}for(let ie=0;ie<6;ie++)if(ce){z?de&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,0,0,ye[ie].width,ye[ie].height,Ie,ge,ye[ie].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,Je,ye[ie].width,ye[ie].height,0,Ie,ge,ye[ie].data);for(let Ae=0;Ae<ae.length;Ae++){let Et=ae[Ae].image[ie].image;z?de&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Ae+1,0,0,Et.width,Et.height,Ie,ge,Et.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Ae+1,Je,Et.width,Et.height,0,Ie,ge,Et.data)}}else{z?de&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,0,0,Ie,ge,ye[ie]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,Je,Ie,ge,ye[ie]);for(let Ae=0;Ae<ae.length;Ae++){let Ze=ae[Ae];z?de&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Ae+1,0,0,Ie,ge,Ze.image[ie]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Ae+1,Je,Ie,ge,Ze.image[ie])}}}m(A)&&f(n.TEXTURE_CUBE_MAP),j.__version=re.version,A.onUpdate&&A.onUpdate(A)}P.__version=A.version}function K(P,A,X,$,re,j){let Le=r.convert(X.format,X.colorSpace),fe=r.convert(X.type),De=y(X.internalFormat,Le,fe,X.colorSpace),Pe=i.get(A),ce=i.get(X);if(ce.__renderTarget=A,!Pe.__hasExternalTextures){let ye=Math.max(1,A.width>>j),We=Math.max(1,A.height>>j);re===n.TEXTURE_3D||re===n.TEXTURE_2D_ARRAY?t.texImage3D(re,j,De,ye,We,A.depth,0,Le,fe,null):t.texImage2D(re,j,De,ye,We,0,Le,fe,null)}t.bindFramebuffer(n.FRAMEBUFFER,P),Ce(A)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,$,re,ce.__webglTexture,0,Bt(A)):(re===n.TEXTURE_2D||re>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&re<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,$,re,ce.__webglTexture,j),t.bindFramebuffer(n.FRAMEBUFFER,null)}function ue(P,A,X){if(n.bindRenderbuffer(n.RENDERBUFFER,P),A.depthBuffer){let $=A.depthTexture,re=$&&$.isDepthTexture?$.type:null,j=b(A.stencilBuffer,re),Le=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,fe=Bt(A);Ce(A)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,fe,j,A.width,A.height):X?n.renderbufferStorageMultisample(n.RENDERBUFFER,fe,j,A.width,A.height):n.renderbufferStorage(n.RENDERBUFFER,j,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Le,n.RENDERBUFFER,P)}else{let $=A.textures;for(let re=0;re<$.length;re++){let j=$[re],Le=r.convert(j.format,j.colorSpace),fe=r.convert(j.type),De=y(j.internalFormat,Le,fe,j.colorSpace),Pe=Bt(A);X&&Ce(A)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Pe,De,A.width,A.height):Ce(A)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Pe,De,A.width,A.height):n.renderbufferStorage(n.RENDERBUFFER,De,A.width,A.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function pe(P,A){if(A&&A.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,P),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let $=i.get(A.depthTexture);$.__renderTarget=A,(!$.__webglTexture||A.depthTexture.image.width!==A.width||A.depthTexture.image.height!==A.height)&&(A.depthTexture.image.width=A.width,A.depthTexture.image.height=A.height,A.depthTexture.needsUpdate=!0),O(A.depthTexture,0);let re=$.__webglTexture,j=Bt(A);if(A.depthTexture.format===cs)Ce(A)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,re,0,j):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,re,0);else if(A.depthTexture.format===Xs)Ce(A)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,re,0,j):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,re,0);else throw new Error("Unknown depthTexture format")}function we(P){let A=i.get(P),X=P.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==P.depthTexture){let $=P.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),$){let re=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,$.removeEventListener("dispose",re)};$.addEventListener("dispose",re),A.__depthDisposeCallback=re}A.__boundDepthTexture=$}if(P.depthTexture&&!A.__autoAllocateDepthBuffer){if(X)throw new Error("target.depthTexture not supported in Cube render targets");let $=P.texture.mipmaps;$&&$.length>0?pe(A.__webglFramebuffer[0],P):pe(A.__webglFramebuffer,P)}else if(X){A.__webglDepthbuffer=[];for(let $=0;$<6;$++)if(t.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer[$]),A.__webglDepthbuffer[$]===void 0)A.__webglDepthbuffer[$]=n.createRenderbuffer(),ue(A.__webglDepthbuffer[$],P,!1);else{let re=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,j=A.__webglDepthbuffer[$];n.bindRenderbuffer(n.RENDERBUFFER,j),n.framebufferRenderbuffer(n.FRAMEBUFFER,re,n.RENDERBUFFER,j)}}else{let $=P.texture.mipmaps;if($&&$.length>0?t.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=n.createRenderbuffer(),ue(A.__webglDepthbuffer,P,!1);else{let re=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,j=A.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,j),n.framebufferRenderbuffer(n.FRAMEBUFFER,re,n.RENDERBUFFER,j)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Qe(P,A,X){let $=i.get(P);A!==void 0&&K($.__webglFramebuffer,P,P.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),X!==void 0&&we(P)}function L(P){let A=P.texture,X=i.get(P),$=i.get(A);P.addEventListener("dispose",T);let re=P.textures,j=P.isWebGLCubeRenderTarget===!0,Le=re.length>1;if(Le||($.__webglTexture===void 0&&($.__webglTexture=n.createTexture()),$.__version=A.version,a.memory.textures++),j){X.__webglFramebuffer=[];for(let fe=0;fe<6;fe++)if(A.mipmaps&&A.mipmaps.length>0){X.__webglFramebuffer[fe]=[];for(let De=0;De<A.mipmaps.length;De++)X.__webglFramebuffer[fe][De]=n.createFramebuffer()}else X.__webglFramebuffer[fe]=n.createFramebuffer()}else{if(A.mipmaps&&A.mipmaps.length>0){X.__webglFramebuffer=[];for(let fe=0;fe<A.mipmaps.length;fe++)X.__webglFramebuffer[fe]=n.createFramebuffer()}else X.__webglFramebuffer=n.createFramebuffer();if(Le)for(let fe=0,De=re.length;fe<De;fe++){let Pe=i.get(re[fe]);Pe.__webglTexture===void 0&&(Pe.__webglTexture=n.createTexture(),a.memory.textures++)}if(P.samples>0&&Ce(P)===!1){X.__webglMultisampledFramebuffer=n.createFramebuffer(),X.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let fe=0;fe<re.length;fe++){let De=re[fe];X.__webglColorRenderbuffer[fe]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,X.__webglColorRenderbuffer[fe]);let Pe=r.convert(De.format,De.colorSpace),ce=r.convert(De.type),ye=y(De.internalFormat,Pe,ce,De.colorSpace,P.isXRRenderTarget===!0),We=Bt(P);n.renderbufferStorageMultisample(n.RENDERBUFFER,We,ye,P.width,P.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+fe,n.RENDERBUFFER,X.__webglColorRenderbuffer[fe])}n.bindRenderbuffer(n.RENDERBUFFER,null),P.depthBuffer&&(X.__webglDepthRenderbuffer=n.createRenderbuffer(),ue(X.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(j){t.bindTexture(n.TEXTURE_CUBE_MAP,$.__webglTexture),ke(n.TEXTURE_CUBE_MAP,A);for(let fe=0;fe<6;fe++)if(A.mipmaps&&A.mipmaps.length>0)for(let De=0;De<A.mipmaps.length;De++)K(X.__webglFramebuffer[fe][De],P,A,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,De);else K(X.__webglFramebuffer[fe],P,A,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0);m(A)&&f(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Le){for(let fe=0,De=re.length;fe<De;fe++){let Pe=re[fe],ce=i.get(Pe),ye=n.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(ye=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ye,ce.__webglTexture),ke(ye,Pe),K(X.__webglFramebuffer,P,Pe,n.COLOR_ATTACHMENT0+fe,ye,0),m(Pe)&&f(ye)}t.unbindTexture()}else{let fe=n.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(fe=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(fe,$.__webglTexture),ke(fe,A),A.mipmaps&&A.mipmaps.length>0)for(let De=0;De<A.mipmaps.length;De++)K(X.__webglFramebuffer[De],P,A,n.COLOR_ATTACHMENT0,fe,De);else K(X.__webglFramebuffer,P,A,n.COLOR_ATTACHMENT0,fe,0);m(A)&&f(fe),t.unbindTexture()}P.depthBuffer&&we(P)}function Ve(P){let A=P.textures;for(let X=0,$=A.length;X<$;X++){let re=A[X];if(m(re)){let j=v(P),Le=i.get(re).__webglTexture;t.bindTexture(j,Le),f(j),t.unbindTexture()}}}let Ne=[],qe=[];function Re(P){if(P.samples>0){if(Ce(P)===!1){let A=P.textures,X=P.width,$=P.height,re=n.COLOR_BUFFER_BIT,j=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Le=i.get(P),fe=A.length>1;if(fe)for(let Pe=0;Pe<A.length;Pe++)t.bindFramebuffer(n.FRAMEBUFFER,Le.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pe,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Le.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pe,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Le.__webglMultisampledFramebuffer);let De=P.texture.mipmaps;De&&De.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Le.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Le.__webglFramebuffer);for(let Pe=0;Pe<A.length;Pe++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(re|=n.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(re|=n.STENCIL_BUFFER_BIT)),fe){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Le.__webglColorRenderbuffer[Pe]);let ce=i.get(A[Pe]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ce,0)}n.blitFramebuffer(0,0,X,$,0,0,X,$,re,n.NEAREST),c===!0&&(Ne.length=0,qe.length=0,Ne.push(n.COLOR_ATTACHMENT0+Pe),P.depthBuffer&&P.resolveDepthBuffer===!1&&(Ne.push(j),qe.push(j),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,qe)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Ne))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),fe)for(let Pe=0;Pe<A.length;Pe++){t.bindFramebuffer(n.FRAMEBUFFER,Le.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pe,n.RENDERBUFFER,Le.__webglColorRenderbuffer[Pe]);let ce=i.get(A[Pe]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Le.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pe,n.TEXTURE_2D,ce,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Le.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&c){let A=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[A])}}}function Bt(P){return Math.min(s.maxSamples,P.samples)}function Ce(P){let A=i.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function $e(P){let A=a.render.frame;h.get(P)!==A&&(h.set(P,A),P.update())}function on(P,A){let X=P.colorSpace,$=P.format,re=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||X!==Tr&&X!==Mi&&(ct.getTransfer(X)===gt?($!==Vt||re!==yi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",X)),A}function Zt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=U,this.resetTextureUnits=I,this.setTexture2D=O,this.setTexture2DArray=H,this.setTexture3D=ne,this.setTextureCube=G,this.rebindTextures=Qe,this.setupRenderTarget=L,this.updateRenderTargetMipmap=Ve,this.updateMultisampleRenderTarget=Re,this.setupDepthRenderbuffer=we,this.setupFrameBufferTexture=K,this.useMultisampledRTT=Ce}function q3(n,e){function t(i,s=Mi){let r,a=ct.getTransfer(s);if(i===yi)return n.UNSIGNED_BYTE;if(i===yh)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Mh)return n.UNSIGNED_SHORT_5_5_5_1;if(i===$f)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===ed)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Jf)return n.BYTE;if(i===jf)return n.SHORT;if(i===Ua)return n.UNSIGNED_SHORT;if(i===vh)return n.INT;if(i===si)return n.UNSIGNED_INT;if(i===Fn)return n.FLOAT;if(i===Kt)return n.HALF_FLOAT;if(i===td)return n.ALPHA;if(i===nd)return n.RGB;if(i===Vt)return n.RGBA;if(i===cs)return n.DEPTH_COMPONENT;if(i===Xs)return n.DEPTH_STENCIL;if(i===Fr)return n.RED;if(i===bh)return n.RED_INTEGER;if(i===id)return n.RG;if(i===_h)return n.RG_INTEGER;if(i===wh)return n.RGBA_INTEGER;if(i===il||i===sl||i===rl||i===al)if(a===gt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===il)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===sl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===rl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===al)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===il)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===sl)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===rl)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===al)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Th||i===Sh||i===Eh||i===Ah)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Th)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Sh)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Eh)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ah)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Rh||i===Ch||i===Dh)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Rh||i===Ch)return a===gt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Dh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Ph||i===Ih||i===Lh||i===Nh||i===Fh||i===Uh||i===Oh||i===Bh||i===kh||i===zh||i===Gh||i===Hh||i===Vh||i===Wh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Ph)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ih)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Lh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Nh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Fh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Uh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Oh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Bh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===kh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===zh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Gh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Hh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Vh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Wh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===qh||i===Xh||i===Qh)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===qh)return a===gt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Xh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Qh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Zh||i===Yh||i===Kh||i===Jh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Zh)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Yh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Kh)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Jh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===qs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var X3=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Q3=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Td=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Xo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new ot({vertexShader:X3,fragmentShader:Q3,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new mt(new Hs(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Sd=class extends hs{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,d=null,p=null,g=null,x=typeof XRWebGLBinding<"u",m=new Td,f={},v=t.getContextAttributes(),y=null,b=null,w=[],_=[],T=new be,E=null,M=new $t;M.viewport=new Ut;let S=new $t;S.viewport=new Ut;let C=[M,S],I=new th,U=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(N){let B=w[N];return B===void 0&&(B=new Da,w[N]=B),B.getTargetRaySpace()},this.getControllerGrip=function(N){let B=w[N];return B===void 0&&(B=new Da,w[N]=B),B.getGripSpace()},this.getHand=function(N){let B=w[N];return B===void 0&&(B=new Da,w[N]=B),B.getHandSpace()};function O(N){let B=_.indexOf(N.inputSource);if(B===-1)return;let K=w[B];K!==void 0&&(K.update(N.inputSource,N.frame,l||a),K.dispatchEvent({type:N.type,data:N.inputSource}))}function H(){s.removeEventListener("select",O),s.removeEventListener("selectstart",O),s.removeEventListener("selectend",O),s.removeEventListener("squeeze",O),s.removeEventListener("squeezestart",O),s.removeEventListener("squeezeend",O),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",ne);for(let N=0;N<w.length;N++){let B=_[N];B!==null&&(_[N]=null,w[N].disconnect(B))}U=null,F=null,m.reset();for(let N in f)delete f[N];e.setRenderTarget(y),p=null,d=null,u=null,s=null,b=null,q.stop(),i.isPresenting=!1,e.setPixelRatio(E),e.setSize(T.width,T.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(N){r=N,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(N){o=N,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(N){l=N},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(N){if(s=N,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",O),s.addEventListener("selectstart",O),s.addEventListener("selectend",O),s.addEventListener("squeeze",O),s.addEventListener("squeezestart",O),s.addEventListener("squeezeend",O),s.addEventListener("end",H),s.addEventListener("inputsourceschange",ne),v.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(T),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let K=null,ue=null,pe=null;v.depth&&(pe=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,K=v.stencil?Xs:cs,ue=v.stencil?qs:si);let we={colorFormat:t.RGBA8,depthFormat:pe,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(we),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),b=new xt(d.textureWidth,d.textureHeight,{format:Vt,type:yi,depthTexture:new ds(d.textureWidth,d.textureHeight,ue,void 0,void 0,void 0,void 0,void 0,void 0,K),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let K={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,K),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),b=new xt(p.framebufferWidth,p.framebufferHeight,{format:Vt,type:yi,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),q.setContext(s),q.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ne(N){for(let B=0;B<N.removed.length;B++){let K=N.removed[B],ue=_.indexOf(K);ue>=0&&(_[ue]=null,w[ue].disconnect(K))}for(let B=0;B<N.added.length;B++){let K=N.added[B],ue=_.indexOf(K);if(ue===-1){for(let we=0;we<w.length;we++)if(we>=_.length){_.push(K),ue=we;break}else if(_[we]===null){_[we]=K,ue=we;break}if(ue===-1)break}let pe=w[ue];pe&&pe.connect(K)}}let G=new k,ee=new k;function se(N,B,K){G.setFromMatrixPosition(B.matrixWorld),ee.setFromMatrixPosition(K.matrixWorld);let ue=G.distanceTo(ee),pe=B.projectionMatrix.elements,we=K.projectionMatrix.elements,Qe=pe[14]/(pe[10]-1),L=pe[14]/(pe[10]+1),Ve=(pe[9]+1)/pe[5],Ne=(pe[9]-1)/pe[5],qe=(pe[8]-1)/pe[0],Re=(we[8]+1)/we[0],Bt=Qe*qe,Ce=Qe*Re,$e=ue/(-qe+Re),on=$e*-qe;if(B.matrixWorld.decompose(N.position,N.quaternion,N.scale),N.translateX(on),N.translateZ($e),N.matrixWorld.compose(N.position,N.quaternion,N.scale),N.matrixWorldInverse.copy(N.matrixWorld).invert(),pe[10]===-1)N.projectionMatrix.copy(B.projectionMatrix),N.projectionMatrixInverse.copy(B.projectionMatrixInverse);else{let Zt=Qe+$e,P=L+$e,A=Bt-on,X=Ce+(ue-on),$=Ve*L/P*Zt,re=Ne*L/P*Zt;N.projectionMatrix.makePerspective(A,X,$,re,Zt,P),N.projectionMatrixInverse.copy(N.projectionMatrix).invert()}}function xe(N,B){B===null?N.matrixWorld.copy(N.matrix):N.matrixWorld.multiplyMatrices(B.matrixWorld,N.matrix),N.matrixWorldInverse.copy(N.matrixWorld).invert()}this.updateCamera=function(N){if(s===null)return;let B=N.near,K=N.far;m.texture!==null&&(m.depthNear>0&&(B=m.depthNear),m.depthFar>0&&(K=m.depthFar)),I.near=S.near=M.near=B,I.far=S.far=M.far=K,(U!==I.near||F!==I.far)&&(s.updateRenderState({depthNear:I.near,depthFar:I.far}),U=I.near,F=I.far),I.layers.mask=N.layers.mask|6,M.layers.mask=I.layers.mask&3,S.layers.mask=I.layers.mask&5;let ue=N.parent,pe=I.cameras;xe(I,ue);for(let we=0;we<pe.length;we++)xe(pe[we],ue);pe.length===2?se(I,M,S):I.projectionMatrix.copy(M.projectionMatrix),ke(N,I,ue)};function ke(N,B,K){K===null?N.matrix.copy(B.matrixWorld):(N.matrix.copy(K.matrixWorld),N.matrix.invert(),N.matrix.multiply(B.matrixWorld)),N.matrix.decompose(N.position,N.quaternion,N.scale),N.updateMatrixWorld(!0),N.projectionMatrix.copy(B.projectionMatrix),N.projectionMatrixInverse.copy(B.projectionMatrixInverse),N.isPerspectiveCamera&&(N.fov=Lc*2*Math.atan(1/N.projectionMatrix.elements[5]),N.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(d===null&&p===null))return c},this.setFoveation=function(N){c=N,d!==null&&(d.fixedFoveation=N),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=N)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(I)},this.getCameraTexture=function(N){return f[N]};let te=null;function J(N,B){if(h=B.getViewerPose(l||a),g=B,h!==null){let K=h.views;p!==null&&(e.setRenderTargetFramebuffer(b,p.framebuffer),e.setRenderTarget(b));let ue=!1;K.length!==I.cameras.length&&(I.cameras.length=0,ue=!0);for(let L=0;L<K.length;L++){let Ve=K[L],Ne=null;if(p!==null)Ne=p.getViewport(Ve);else{let Re=u.getViewSubImage(d,Ve);Ne=Re.viewport,L===0&&(e.setRenderTargetTextures(b,Re.colorTexture,Re.depthStencilTexture),e.setRenderTarget(b))}let qe=C[L];qe===void 0&&(qe=new $t,qe.layers.enable(L),qe.viewport=new Ut,C[L]=qe),qe.matrix.fromArray(Ve.transform.matrix),qe.matrix.decompose(qe.position,qe.quaternion,qe.scale),qe.projectionMatrix.fromArray(Ve.projectionMatrix),qe.projectionMatrixInverse.copy(qe.projectionMatrix).invert(),qe.viewport.set(Ne.x,Ne.y,Ne.width,Ne.height),L===0&&(I.matrix.copy(qe.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),ue===!0&&I.cameras.push(qe)}let pe=s.enabledFeatures;if(pe&&pe.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=i.getBinding();let L=u.getDepthInformation(K[0]);L&&L.isValid&&L.texture&&m.init(L,s.renderState)}if(pe&&pe.includes("camera-access")&&x){e.state.unbindTexture(),u=i.getBinding();for(let L=0;L<K.length;L++){let Ve=K[L].camera;if(Ve){let Ne=f[Ve];Ne||(Ne=new Xo,f[Ve]=Ne);let qe=u.getCameraImage(Ve);Ne.sourceTexture=qe}}}}for(let K=0;K<w.length;K++){let ue=_[K],pe=w[K];ue!==null&&pe!==void 0&&pe.update(ue,B,l||a)}te&&te(N,B),B.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:B}),g=null}let q=new bm;q.setAnimationLoop(J),this.setAnimationLoop=function(N){te=N},this.dispose=function(){}}},Br=new Qn,Z3=new Be;function Y3(n,e){function t(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function i(m,f){f.color.getRGB(m.fogColor.value,ld(n)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function s(m,f,v,y,b){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(m,f):f.isMeshToonMaterial?(r(m,f),u(m,f)):f.isMeshPhongMaterial?(r(m,f),h(m,f)):f.isMeshStandardMaterial?(r(m,f),d(m,f),f.isMeshPhysicalMaterial&&p(m,f,b)):f.isMeshMatcapMaterial?(r(m,f),g(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),x(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(a(m,f),f.isLineDashedMaterial&&o(m,f)):f.isPointsMaterial?c(m,f,v,y):f.isSpriteMaterial?l(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,t(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,t(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===xn&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,t(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===xn&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,t(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,t(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);let v=e.get(f),y=v.envMap,b=v.envMapRotation;y&&(m.envMap.value=y,Br.copy(b),Br.x*=-1,Br.y*=-1,Br.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Br.y*=-1,Br.z*=-1),m.envMapRotation.value.setFromMatrix4(Z3.makeRotationFromEuler(Br)),m.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,m.aoMapTransform))}function a(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,t(f.map,m.mapTransform))}function o(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function c(m,f,v,y){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*v,m.scale.value=y*.5,f.map&&(m.map.value=f.map,t(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function l(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,t(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,t(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function h(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function u(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function d(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,v){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===xn&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function x(m,f){let v=e.get(f).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function K3(n,e,t,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function c(v,y){let b=y.program;i.uniformBlockBinding(v,b)}function l(v,y){let b=s[v.id];b===void 0&&(g(v),b=h(v),s[v.id]=b,v.addEventListener("dispose",m));let w=y.program;i.updateUBOMapping(v,w);let _=e.render.frame;r[v.id]!==_&&(d(v),r[v.id]=_)}function h(v){let y=u();v.__bindingPointIndex=y;let b=n.createBuffer(),w=v.__size,_=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,w,_),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,y,b),b}function u(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(v){let y=s[v.id],b=v.uniforms,w=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,y);for(let _=0,T=b.length;_<T;_++){let E=Array.isArray(b[_])?b[_]:[b[_]];for(let M=0,S=E.length;M<S;M++){let C=E[M];if(p(C,_,M,w)===!0){let I=C.__offset,U=Array.isArray(C.value)?C.value:[C.value],F=0;for(let O=0;O<U.length;O++){let H=U[O],ne=x(H);typeof H=="number"||typeof H=="boolean"?(C.__data[0]=H,n.bufferSubData(n.UNIFORM_BUFFER,I+F,C.__data)):H.isMatrix3?(C.__data[0]=H.elements[0],C.__data[1]=H.elements[1],C.__data[2]=H.elements[2],C.__data[3]=0,C.__data[4]=H.elements[3],C.__data[5]=H.elements[4],C.__data[6]=H.elements[5],C.__data[7]=0,C.__data[8]=H.elements[6],C.__data[9]=H.elements[7],C.__data[10]=H.elements[8],C.__data[11]=0):(H.toArray(C.__data,F),F+=ne.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,I,C.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(v,y,b,w){let _=v.value,T=y+"_"+b;if(w[T]===void 0)return typeof _=="number"||typeof _=="boolean"?w[T]=_:w[T]=_.clone(),!0;{let E=w[T];if(typeof _=="number"||typeof _=="boolean"){if(E!==_)return w[T]=_,!0}else if(E.equals(_)===!1)return E.copy(_),!0}return!1}function g(v){let y=v.uniforms,b=0,w=16;for(let T=0,E=y.length;T<E;T++){let M=Array.isArray(y[T])?y[T]:[y[T]];for(let S=0,C=M.length;S<C;S++){let I=M[S],U=Array.isArray(I.value)?I.value:[I.value];for(let F=0,O=U.length;F<O;F++){let H=U[F],ne=x(H),G=b%w,ee=G%ne.boundary,se=G+ee;b+=ee,se!==0&&w-se<ne.storage&&(b+=w-se),I.__data=new Float32Array(ne.storage/Float32Array.BYTES_PER_ELEMENT),I.__offset=b,b+=ne.storage}}}let _=b%w;return _>0&&(b+=w-_),v.__size=b,v.__cache={},this}function x(v){let y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=48,y.storage=48):v.isMatrix4?(y.boundary=64,y.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),y}function m(v){let y=v.target;y.removeEventListener("dispose",m);let b=a.indexOf(y.__bindingPointIndex);a.splice(b,1),n.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function f(){for(let v in s)n.deleteBuffer(s[v]);a=[],s={},r={}}return{bind:c,update:l,dispose:f}}var nu=class{constructor(e={}){let{canvas:t=Q0(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;let g=new Uint32Array(4),x=new Int32Array(4),m=null,f=null,v=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ms,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let b=this,w=!1;this._outputColorSpace=un;let _=0,T=0,E=null,M=-1,S=null,C=new Ut,I=new Ut,U=null,F=new Ue(0),O=0,H=t.width,ne=t.height,G=1,ee=null,se=null,xe=new Ut(0,0,H,ne),ke=new Ut(0,0,H,ne),te=!1,J=new Pa,q=!1,N=!1,B=new Be,K=new k,ue=new Ut,pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},we=!1;function Qe(){return E===null?G:1}let L=i;function Ve(R,V){return t.getContext(R,V)}try{let R={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",de,!1),t.addEventListener("webglcontextrestored",Te,!1),t.addEventListener("webglcontextcreationerror",ae,!1),L===null){let V="webgl2";if(L=Ve(V,R),L===null)throw Ve(V)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let Ne,qe,Re,Bt,Ce,$e,on,Zt,P,A,X,$,re,j,Le,fe,De,Pe,ce,ye,We,Ie,ge,Je;function z(){Ne=new pv(L),Ne.init(),Ie=new q3(L,Ne),qe=new ov(L,Ne,e,Ie),Re=new V3(L,Ne),qe.reversedDepthBuffer&&d&&Re.buffers.depth.setReversed(!0),Bt=new xv(L),Ce=new D3,$e=new W3(L,Ne,Re,Ce,qe,Ie,Bt),on=new cv(b),Zt=new dv(b),P=new wg(L),ge=new rv(L,P),A=new mv(L,P,Bt,ge),X=new yv(L,A,P,Bt),ce=new vv(L,qe,$e),fe=new lv(Ce),$=new C3(b,on,Zt,Ne,qe,ge,fe),re=new Y3(b,Ce),j=new I3,Le=new B3(Ne),Pe=new sv(b,on,Zt,Re,X,p,c),De=new G3(b,X,qe),Je=new K3(L,Bt,qe,Re),ye=new av(L,Ne,Bt),We=new gv(L,Ne,Bt),Bt.programs=$.programs,b.capabilities=qe,b.extensions=Ne,b.properties=Ce,b.renderLists=j,b.shadowMap=De,b.state=Re,b.info=Bt}z();let he=new Sd(b,L);this.xr=he,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let R=Ne.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=Ne.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(R){R!==void 0&&(G=R,this.setSize(H,ne,!1))},this.getSize=function(R){return R.set(H,ne)},this.setSize=function(R,V,Q=!0){if(he.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=R,ne=V,t.width=Math.floor(R*G),t.height=Math.floor(V*G),Q===!0&&(t.style.width=R+"px",t.style.height=V+"px"),this.setViewport(0,0,R,V)},this.getDrawingBufferSize=function(R){return R.set(H*G,ne*G).floor()},this.setDrawingBufferSize=function(R,V,Q){H=R,ne=V,G=Q,t.width=Math.floor(R*Q),t.height=Math.floor(V*Q),this.setViewport(0,0,R,V)},this.getCurrentViewport=function(R){return R.copy(C)},this.getViewport=function(R){return R.copy(xe)},this.setViewport=function(R,V,Q,Y){R.isVector4?xe.set(R.x,R.y,R.z,R.w):xe.set(R,V,Q,Y),Re.viewport(C.copy(xe).multiplyScalar(G).round())},this.getScissor=function(R){return R.copy(ke)},this.setScissor=function(R,V,Q,Y){R.isVector4?ke.set(R.x,R.y,R.z,R.w):ke.set(R,V,Q,Y),Re.scissor(I.copy(ke).multiplyScalar(G).round())},this.getScissorTest=function(){return te},this.setScissorTest=function(R){Re.setScissorTest(te=R)},this.setOpaqueSort=function(R){ee=R},this.setTransparentSort=function(R){se=R},this.getClearColor=function(R){return R.copy(Pe.getClearColor())},this.setClearColor=function(){Pe.setClearColor(...arguments)},this.getClearAlpha=function(){return Pe.getClearAlpha()},this.setClearAlpha=function(){Pe.setClearAlpha(...arguments)},this.clear=function(R=!0,V=!0,Q=!0){let Y=0;if(R){let W=!1;if(E!==null){let oe=E.texture.format;W=oe===wh||oe===_h||oe===bh}if(W){let oe=E.texture.type,ve=oe===yi||oe===si||oe===Ua||oe===qs||oe===yh||oe===Mh,Ee=Pe.getClearColor(),_e=Pe.getClearAlpha(),Ge=Ee.r,Xe=Ee.g,Fe=Ee.b;ve?(g[0]=Ge,g[1]=Xe,g[2]=Fe,g[3]=_e,L.clearBufferuiv(L.COLOR,0,g)):(x[0]=Ge,x[1]=Xe,x[2]=Fe,x[3]=_e,L.clearBufferiv(L.COLOR,0,x))}else Y|=L.COLOR_BUFFER_BIT}V&&(Y|=L.DEPTH_BUFFER_BIT),Q&&(Y|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",de,!1),t.removeEventListener("webglcontextrestored",Te,!1),t.removeEventListener("webglcontextcreationerror",ae,!1),Pe.dispose(),j.dispose(),Le.dispose(),Ce.dispose(),on.dispose(),Zt.dispose(),X.dispose(),ge.dispose(),Je.dispose(),$.dispose(),he.dispose(),he.removeEventListener("sessionstart",Ti),he.removeEventListener("sessionend",lp),ir.stop()};function de(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function Te(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;let R=Bt.autoReset,V=De.enabled,Q=De.autoUpdate,Y=De.needsUpdate,W=De.type;z(),Bt.autoReset=R,De.enabled=V,De.autoUpdate=Q,De.needsUpdate=Y,De.type=W}function ae(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function ie(R){let V=R.target;V.removeEventListener("dispose",ie),Ae(V)}function Ae(R){Ze(R),Ce.remove(R)}function Ze(R){let V=Ce.get(R).programs;V!==void 0&&(V.forEach(function(Q){$.releaseProgram(Q)}),R.isShaderMaterial&&$.releaseShaderCache(R))}this.renderBufferDirect=function(R,V,Q,Y,W,oe){V===null&&(V=pe);let ve=W.isMesh&&W.matrixWorld.determinant()<0,Ee=u1(R,V,Q,Y,W);Re.setMaterial(Y,ve);let _e=Q.index,Ge=1;if(Y.wireframe===!0){if(_e=A.getWireframeAttribute(Q),_e===void 0)return;Ge=2}let Xe=Q.drawRange,Fe=Q.attributes.position,at=Xe.start*Ge,bt=(Xe.start+Xe.count)*Ge;oe!==null&&(at=Math.max(at,oe.start*Ge),bt=Math.min(bt,(oe.start+oe.count)*Ge)),_e!==null?(at=Math.max(at,0),bt=Math.min(bt,_e.count)):Fe!=null&&(at=Math.max(at,0),bt=Math.min(bt,Fe.count));let Wt=bt-at;if(Wt<0||Wt===1/0)return;ge.setup(W,Y,Ee,Q,_e);let It,Tt=ye;if(_e!==null&&(It=P.get(_e),Tt=We,Tt.setIndex(It)),W.isMesh)Y.wireframe===!0?(Re.setLineWidth(Y.wireframeLinewidth*Qe()),Tt.setMode(L.LINES)):Tt.setMode(L.TRIANGLES);else if(W.isLine){let ze=Y.linewidth;ze===void 0&&(ze=1),Re.setLineWidth(ze*Qe()),W.isLineSegments?Tt.setMode(L.LINES):W.isLineLoop?Tt.setMode(L.LINE_LOOP):Tt.setMode(L.LINE_STRIP)}else W.isPoints?Tt.setMode(L.POINTS):W.isSprite&&Tt.setMode(L.TRIANGLES);if(W.isBatchedMesh)if(W._multiDrawInstances!==null)Ea("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Tt.renderMultiDrawInstances(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount,W._multiDrawInstances);else if(Ne.get("WEBGL_multi_draw"))Tt.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let ze=W._multiDrawStarts,Gt=W._multiDrawCounts,dt=W._multiDrawCount,kn=_e?P.get(_e).bytesPerElement:1,Zr=Ce.get(Y).currentProgram.getUniforms();for(let zn=0;zn<dt;zn++)Zr.setValue(L,"_gl_DrawID",zn),Tt.render(ze[zn]/kn,Gt[zn])}else if(W.isInstancedMesh)Tt.renderInstances(at,Wt,W.count);else if(Q.isInstancedBufferGeometry){let ze=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,Gt=Math.min(Q.instanceCount,ze);Tt.renderInstances(at,Wt,Gt)}else Tt.render(at,Wt)};function Et(R,V,Q){R.transparent===!0&&R.side===vn&&R.forceSinglePass===!1?(R.side=xn,R.needsUpdate=!0,El(R,V,Q),R.side=ls,R.needsUpdate=!0,El(R,V,Q),R.side=vn):El(R,V,Q)}this.compile=function(R,V,Q=null){Q===null&&(Q=R),f=Le.get(Q),f.init(V),y.push(f),Q.traverseVisible(function(W){W.isLight&&W.layers.test(V.layers)&&(f.pushLight(W),W.castShadow&&f.pushShadow(W))}),R!==Q&&R.traverseVisible(function(W){W.isLight&&W.layers.test(V.layers)&&(f.pushLight(W),W.castShadow&&f.pushShadow(W))}),f.setupLights();let Y=new Set;return R.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let oe=W.material;if(oe)if(Array.isArray(oe))for(let ve=0;ve<oe.length;ve++){let Ee=oe[ve];Et(Ee,Q,W),Y.add(Ee)}else Et(oe,Q,W),Y.add(oe)}),f=y.pop(),Y},this.compileAsync=function(R,V,Q=null){let Y=this.compile(R,V,Q);return new Promise(W=>{function oe(){if(Y.forEach(function(ve){Ce.get(ve).currentProgram.isReady()&&Y.delete(ve)}),Y.size===0){W(R);return}setTimeout(oe,10)}Ne.get("KHR_parallel_shader_compile")!==null?oe():setTimeout(oe,10)})};let vt=null;function Yi(R){vt&&vt(R)}function Ti(){ir.stop()}function lp(){ir.start()}let ir=new bm;ir.setAnimationLoop(Yi),typeof self<"u"&&ir.setContext(self),this.setAnimationLoop=function(R){vt=R,he.setAnimationLoop(R),R===null?ir.stop():ir.start()},he.addEventListener("sessionstart",Ti),he.addEventListener("sessionend",lp),this.render=function(R,V){if(V!==void 0&&V.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),V.parent===null&&V.matrixWorldAutoUpdate===!0&&V.updateMatrixWorld(),he.enabled===!0&&he.isPresenting===!0&&(he.cameraAutoUpdate===!0&&he.updateCamera(V),V=he.getCamera()),R.isScene===!0&&R.onBeforeRender(b,R,V,E),f=Le.get(R,y.length),f.init(V),y.push(f),B.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),J.setFromProjectionMatrix(B,mi,V.reversedDepth),N=this.localClippingEnabled,q=fe.init(this.clippingPlanes,N),m=j.get(R,v.length),m.init(),v.push(m),he.enabled===!0&&he.isPresenting===!0){let oe=b.xr.getDepthSensingMesh();oe!==null&&Nu(oe,V,-1/0,b.sortObjects)}Nu(R,V,0,b.sortObjects),m.finish(),b.sortObjects===!0&&m.sort(ee,se),we=he.enabled===!1||he.isPresenting===!1||he.hasDepthSensing()===!1,we&&Pe.addToRenderList(m,R),this.info.render.frame++,q===!0&&fe.beginShadows();let Q=f.state.shadowsArray;De.render(Q,R,V),q===!0&&fe.endShadows(),this.info.autoReset===!0&&this.info.reset();let Y=m.opaque,W=m.transmissive;if(f.setupLights(),V.isArrayCamera){let oe=V.cameras;if(W.length>0)for(let ve=0,Ee=oe.length;ve<Ee;ve++){let _e=oe[ve];hp(Y,W,R,_e)}we&&Pe.render(R);for(let ve=0,Ee=oe.length;ve<Ee;ve++){let _e=oe[ve];cp(m,R,_e,_e.viewport)}}else W.length>0&&hp(Y,W,R,V),we&&Pe.render(R),cp(m,R,V);E!==null&&T===0&&($e.updateMultisampleRenderTarget(E),$e.updateRenderTargetMipmap(E)),R.isScene===!0&&R.onAfterRender(b,R,V),ge.resetDefaultState(),M=-1,S=null,y.pop(),y.length>0?(f=y[y.length-1],q===!0&&fe.setGlobalState(b.clippingPlanes,f.state.camera)):f=null,v.pop(),v.length>0?m=v[v.length-1]:m=null};function Nu(R,V,Q,Y){if(R.visible===!1)return;if(R.layers.test(V.layers)){if(R.isGroup)Q=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(V);else if(R.isLight)f.pushLight(R),R.castShadow&&f.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||J.intersectsSprite(R)){Y&&ue.setFromMatrixPosition(R.matrixWorld).applyMatrix4(B);let ve=X.update(R),Ee=R.material;Ee.visible&&m.push(R,ve,Ee,Q,ue.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||J.intersectsObject(R))){let ve=X.update(R),Ee=R.material;if(Y&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),ue.copy(R.boundingSphere.center)):(ve.boundingSphere===null&&ve.computeBoundingSphere(),ue.copy(ve.boundingSphere.center)),ue.applyMatrix4(R.matrixWorld).applyMatrix4(B)),Array.isArray(Ee)){let _e=ve.groups;for(let Ge=0,Xe=_e.length;Ge<Xe;Ge++){let Fe=_e[Ge],at=Ee[Fe.materialIndex];at&&at.visible&&m.push(R,ve,at,Q,ue.z,Fe)}}else Ee.visible&&m.push(R,ve,Ee,Q,ue.z,null)}}let oe=R.children;for(let ve=0,Ee=oe.length;ve<Ee;ve++)Nu(oe[ve],V,Q,Y)}function cp(R,V,Q,Y){let W=R.opaque,oe=R.transmissive,ve=R.transparent;f.setupLightsView(Q),q===!0&&fe.setGlobalState(b.clippingPlanes,Q),Y&&Re.viewport(C.copy(Y)),W.length>0&&Sl(W,V,Q),oe.length>0&&Sl(oe,V,Q),ve.length>0&&Sl(ve,V,Q),Re.buffers.depth.setTest(!0),Re.buffers.depth.setMask(!0),Re.buffers.color.setMask(!0),Re.setPolygonOffset(!1)}function hp(R,V,Q,Y){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[Y.id]===void 0&&(f.state.transmissionRenderTarget[Y.id]=new xt(1,1,{generateMipmaps:!0,type:Ne.has("EXT_color_buffer_half_float")||Ne.has("EXT_color_buffer_float")?Kt:yi,minFilter:zi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ct.workingColorSpace}));let oe=f.state.transmissionRenderTarget[Y.id],ve=Y.viewport||C;oe.setSize(ve.z*b.transmissionResolutionScale,ve.w*b.transmissionResolutionScale);let Ee=b.getRenderTarget(),_e=b.getActiveCubeFace(),Ge=b.getActiveMipmapLevel();b.setRenderTarget(oe),b.getClearColor(F),O=b.getClearAlpha(),O<1&&b.setClearColor(16777215,.5),b.clear(),we&&Pe.render(Q);let Xe=b.toneMapping;b.toneMapping=ms;let Fe=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),f.setupLightsView(Y),q===!0&&fe.setGlobalState(b.clippingPlanes,Y),Sl(R,Q,Y),$e.updateMultisampleRenderTarget(oe),$e.updateRenderTargetMipmap(oe),Ne.has("WEBGL_multisampled_render_to_texture")===!1){let at=!1;for(let bt=0,Wt=V.length;bt<Wt;bt++){let It=V[bt],Tt=It.object,ze=It.geometry,Gt=It.material,dt=It.group;if(Gt.side===vn&&Tt.layers.test(Y.layers)){let kn=Gt.side;Gt.side=xn,Gt.needsUpdate=!0,up(Tt,Q,Y,ze,Gt,dt),Gt.side=kn,Gt.needsUpdate=!0,at=!0}}at===!0&&($e.updateMultisampleRenderTarget(oe),$e.updateRenderTargetMipmap(oe))}b.setRenderTarget(Ee,_e,Ge),b.setClearColor(F,O),Fe!==void 0&&(Y.viewport=Fe),b.toneMapping=Xe}function Sl(R,V,Q){let Y=V.isScene===!0?V.overrideMaterial:null;for(let W=0,oe=R.length;W<oe;W++){let ve=R[W],Ee=ve.object,_e=ve.geometry,Ge=ve.group,Xe=ve.material;Xe.allowOverride===!0&&Y!==null&&(Xe=Y),Ee.layers.test(Q.layers)&&up(Ee,V,Q,_e,Xe,Ge)}}function up(R,V,Q,Y,W,oe){R.onBeforeRender(b,V,Q,Y,W,oe),R.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),W.onBeforeRender(b,V,Q,Y,R,oe),W.transparent===!0&&W.side===vn&&W.forceSinglePass===!1?(W.side=xn,W.needsUpdate=!0,b.renderBufferDirect(Q,V,Y,W,R,oe),W.side=ls,W.needsUpdate=!0,b.renderBufferDirect(Q,V,Y,W,R,oe),W.side=vn):b.renderBufferDirect(Q,V,Y,W,R,oe),R.onAfterRender(b,V,Q,Y,W,oe)}function El(R,V,Q){V.isScene!==!0&&(V=pe);let Y=Ce.get(R),W=f.state.lights,oe=f.state.shadowsArray,ve=W.state.version,Ee=$.getParameters(R,W.state,oe,V,Q),_e=$.getProgramCacheKey(Ee),Ge=Y.programs;Y.environment=R.isMeshStandardMaterial?V.environment:null,Y.fog=V.fog,Y.envMap=(R.isMeshStandardMaterial?Zt:on).get(R.envMap||Y.environment),Y.envMapRotation=Y.environment!==null&&R.envMap===null?V.environmentRotation:R.envMapRotation,Ge===void 0&&(R.addEventListener("dispose",ie),Ge=new Map,Y.programs=Ge);let Xe=Ge.get(_e);if(Xe!==void 0){if(Y.currentProgram===Xe&&Y.lightsStateVersion===ve)return dp(R,Ee),Xe}else Ee.uniforms=$.getUniforms(R),R.onBeforeCompile(Ee,b),Xe=$.acquireProgram(Ee,_e),Ge.set(_e,Xe),Y.uniforms=Ee.uniforms;let Fe=Y.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Fe.clippingPlanes=fe.uniform),dp(R,Ee),Y.needsLights=d1(R),Y.lightsStateVersion=ve,Y.needsLights&&(Fe.ambientLightColor.value=W.state.ambient,Fe.lightProbe.value=W.state.probe,Fe.directionalLights.value=W.state.directional,Fe.directionalLightShadows.value=W.state.directionalShadow,Fe.spotLights.value=W.state.spot,Fe.spotLightShadows.value=W.state.spotShadow,Fe.rectAreaLights.value=W.state.rectArea,Fe.ltc_1.value=W.state.rectAreaLTC1,Fe.ltc_2.value=W.state.rectAreaLTC2,Fe.pointLights.value=W.state.point,Fe.pointLightShadows.value=W.state.pointShadow,Fe.hemisphereLights.value=W.state.hemi,Fe.directionalShadowMap.value=W.state.directionalShadowMap,Fe.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Fe.spotShadowMap.value=W.state.spotShadowMap,Fe.spotLightMatrix.value=W.state.spotLightMatrix,Fe.spotLightMap.value=W.state.spotLightMap,Fe.pointShadowMap.value=W.state.pointShadowMap,Fe.pointShadowMatrix.value=W.state.pointShadowMatrix),Y.currentProgram=Xe,Y.uniformsList=null,Xe}function fp(R){if(R.uniformsList===null){let V=R.currentProgram.getUniforms();R.uniformsList=ka.seqWithValue(V.seq,R.uniforms)}return R.uniformsList}function dp(R,V){let Q=Ce.get(R);Q.outputColorSpace=V.outputColorSpace,Q.batching=V.batching,Q.batchingColor=V.batchingColor,Q.instancing=V.instancing,Q.instancingColor=V.instancingColor,Q.instancingMorph=V.instancingMorph,Q.skinning=V.skinning,Q.morphTargets=V.morphTargets,Q.morphNormals=V.morphNormals,Q.morphColors=V.morphColors,Q.morphTargetsCount=V.morphTargetsCount,Q.numClippingPlanes=V.numClippingPlanes,Q.numIntersection=V.numClipIntersection,Q.vertexAlphas=V.vertexAlphas,Q.vertexTangents=V.vertexTangents,Q.toneMapping=V.toneMapping}function u1(R,V,Q,Y,W){V.isScene!==!0&&(V=pe),$e.resetTextureUnits();let oe=V.fog,ve=Y.isMeshStandardMaterial?V.environment:null,Ee=E===null?b.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:Tr,_e=(Y.isMeshStandardMaterial?Zt:on).get(Y.envMap||ve),Ge=Y.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,Xe=!!Q.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Fe=!!Q.morphAttributes.position,at=!!Q.morphAttributes.normal,bt=!!Q.morphAttributes.color,Wt=ms;Y.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(Wt=b.toneMapping);let It=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,Tt=It!==void 0?It.length:0,ze=Ce.get(Y),Gt=f.state.lights;if(q===!0&&(N===!0||R!==S)){let Cn=R===S&&Y.id===M;fe.setState(Y,R,Cn)}let dt=!1;Y.version===ze.__version?(ze.needsLights&&ze.lightsStateVersion!==Gt.state.version||ze.outputColorSpace!==Ee||W.isBatchedMesh&&ze.batching===!1||!W.isBatchedMesh&&ze.batching===!0||W.isBatchedMesh&&ze.batchingColor===!0&&W.colorTexture===null||W.isBatchedMesh&&ze.batchingColor===!1&&W.colorTexture!==null||W.isInstancedMesh&&ze.instancing===!1||!W.isInstancedMesh&&ze.instancing===!0||W.isSkinnedMesh&&ze.skinning===!1||!W.isSkinnedMesh&&ze.skinning===!0||W.isInstancedMesh&&ze.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&ze.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&ze.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&ze.instancingMorph===!1&&W.morphTexture!==null||ze.envMap!==_e||Y.fog===!0&&ze.fog!==oe||ze.numClippingPlanes!==void 0&&(ze.numClippingPlanes!==fe.numPlanes||ze.numIntersection!==fe.numIntersection)||ze.vertexAlphas!==Ge||ze.vertexTangents!==Xe||ze.morphTargets!==Fe||ze.morphNormals!==at||ze.morphColors!==bt||ze.toneMapping!==Wt||ze.morphTargetsCount!==Tt)&&(dt=!0):(dt=!0,ze.__version=Y.version);let kn=ze.currentProgram;dt===!0&&(kn=El(Y,V,W));let Zr=!1,zn=!1,ao=!1,Ht=kn.getUniforms(),Jn=ze.uniforms;if(Re.useProgram(kn.program)&&(Zr=!0,zn=!0,ao=!0),Y.id!==M&&(M=Y.id,zn=!0),Zr||S!==R){Re.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),Ht.setValue(L,"projectionMatrix",R.projectionMatrix),Ht.setValue(L,"viewMatrix",R.matrixWorldInverse);let Pn=Ht.map.cameraPosition;Pn!==void 0&&Pn.setValue(L,K.setFromMatrixPosition(R.matrixWorld)),qe.logarithmicDepthBuffer&&Ht.setValue(L,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&Ht.setValue(L,"isOrthographic",R.isOrthographicCamera===!0),S!==R&&(S=R,zn=!0,ao=!0)}if(W.isSkinnedMesh){Ht.setOptional(L,W,"bindMatrix"),Ht.setOptional(L,W,"bindMatrixInverse");let Cn=W.skeleton;Cn&&(Cn.boneTexture===null&&Cn.computeBoneTexture(),Ht.setValue(L,"boneTexture",Cn.boneTexture,$e))}W.isBatchedMesh&&(Ht.setOptional(L,W,"batchingTexture"),Ht.setValue(L,"batchingTexture",W._matricesTexture,$e),Ht.setOptional(L,W,"batchingIdTexture"),Ht.setValue(L,"batchingIdTexture",W._indirectTexture,$e),Ht.setOptional(L,W,"batchingColorTexture"),W._colorsTexture!==null&&Ht.setValue(L,"batchingColorTexture",W._colorsTexture,$e));let jn=Q.morphAttributes;if((jn.position!==void 0||jn.normal!==void 0||jn.color!==void 0)&&ce.update(W,Q,kn),(zn||ze.receiveShadow!==W.receiveShadow)&&(ze.receiveShadow=W.receiveShadow,Ht.setValue(L,"receiveShadow",W.receiveShadow)),Y.isMeshGouraudMaterial&&Y.envMap!==null&&(Jn.envMap.value=_e,Jn.flipEnvMap.value=_e.isCubeTexture&&_e.isRenderTargetTexture===!1?-1:1),Y.isMeshStandardMaterial&&Y.envMap===null&&V.environment!==null&&(Jn.envMapIntensity.value=V.environmentIntensity),zn&&(Ht.setValue(L,"toneMappingExposure",b.toneMappingExposure),ze.needsLights&&f1(Jn,ao),oe&&Y.fog===!0&&re.refreshFogUniforms(Jn,oe),re.refreshMaterialUniforms(Jn,Y,G,ne,f.state.transmissionRenderTarget[R.id]),ka.upload(L,fp(ze),Jn,$e)),Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(ka.upload(L,fp(ze),Jn,$e),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&Ht.setValue(L,"center",W.center),Ht.setValue(L,"modelViewMatrix",W.modelViewMatrix),Ht.setValue(L,"normalMatrix",W.normalMatrix),Ht.setValue(L,"modelMatrix",W.matrixWorld),Y.isShaderMaterial||Y.isRawShaderMaterial){let Cn=Y.uniformsGroups;for(let Pn=0,Fu=Cn.length;Pn<Fu;Pn++){let sr=Cn[Pn];Je.update(sr,kn),Je.bind(sr,kn)}}return kn}function f1(R,V){R.ambientLightColor.needsUpdate=V,R.lightProbe.needsUpdate=V,R.directionalLights.needsUpdate=V,R.directionalLightShadows.needsUpdate=V,R.pointLights.needsUpdate=V,R.pointLightShadows.needsUpdate=V,R.spotLights.needsUpdate=V,R.spotLightShadows.needsUpdate=V,R.rectAreaLights.needsUpdate=V,R.hemisphereLights.needsUpdate=V}function d1(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return _},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(R,V,Q){let Y=Ce.get(R);Y.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,Y.__autoAllocateDepthBuffer===!1&&(Y.__useRenderToTexture=!1),Ce.get(R.texture).__webglTexture=V,Ce.get(R.depthTexture).__webglTexture=Y.__autoAllocateDepthBuffer?void 0:Q,Y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,V){let Q=Ce.get(R);Q.__webglFramebuffer=V,Q.__useDefaultFramebuffer=V===void 0};let p1=L.createFramebuffer();this.setRenderTarget=function(R,V=0,Q=0){E=R,_=V,T=Q;let Y=!0,W=null,oe=!1,ve=!1;if(R){let _e=Ce.get(R);if(_e.__useDefaultFramebuffer!==void 0)Re.bindFramebuffer(L.FRAMEBUFFER,null),Y=!1;else if(_e.__webglFramebuffer===void 0)$e.setupRenderTarget(R);else if(_e.__hasExternalTextures)$e.rebindTextures(R,Ce.get(R.texture).__webglTexture,Ce.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let Fe=R.depthTexture;if(_e.__boundDepthTexture!==Fe){if(Fe!==null&&Ce.has(Fe)&&(R.width!==Fe.image.width||R.height!==Fe.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");$e.setupDepthRenderbuffer(R)}}let Ge=R.texture;(Ge.isData3DTexture||Ge.isDataArrayTexture||Ge.isCompressedArrayTexture)&&(ve=!0);let Xe=Ce.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Xe[V])?W=Xe[V][Q]:W=Xe[V],oe=!0):R.samples>0&&$e.useMultisampledRTT(R)===!1?W=Ce.get(R).__webglMultisampledFramebuffer:Array.isArray(Xe)?W=Xe[Q]:W=Xe,C.copy(R.viewport),I.copy(R.scissor),U=R.scissorTest}else C.copy(xe).multiplyScalar(G).floor(),I.copy(ke).multiplyScalar(G).floor(),U=te;if(Q!==0&&(W=p1),Re.bindFramebuffer(L.FRAMEBUFFER,W)&&Y&&Re.drawBuffers(R,W),Re.viewport(C),Re.scissor(I),Re.setScissorTest(U),oe){let _e=Ce.get(R.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+V,_e.__webglTexture,Q)}else if(ve){let _e=V;for(let Ge=0;Ge<R.textures.length;Ge++){let Xe=Ce.get(R.textures[Ge]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+Ge,Xe.__webglTexture,Q,_e)}}else if(R!==null&&Q!==0){let _e=Ce.get(R.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,_e.__webglTexture,Q)}M=-1},this.readRenderTargetPixels=function(R,V,Q,Y,W,oe,ve,Ee=0){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _e=Ce.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&ve!==void 0&&(_e=_e[ve]),_e){Re.bindFramebuffer(L.FRAMEBUFFER,_e);try{let Ge=R.textures[Ee],Xe=Ge.format,Fe=Ge.type;if(!qe.textureFormatReadable(Xe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!qe.textureTypeReadable(Fe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}V>=0&&V<=R.width-Y&&Q>=0&&Q<=R.height-W&&(R.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+Ee),L.readPixels(V,Q,Y,W,Ie.convert(Xe),Ie.convert(Fe),oe))}finally{let Ge=E!==null?Ce.get(E).__webglFramebuffer:null;Re.bindFramebuffer(L.FRAMEBUFFER,Ge)}}},this.readRenderTargetPixelsAsync=async function(R,V,Q,Y,W,oe,ve,Ee=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _e=Ce.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&ve!==void 0&&(_e=_e[ve]),_e)if(V>=0&&V<=R.width-Y&&Q>=0&&Q<=R.height-W){Re.bindFramebuffer(L.FRAMEBUFFER,_e);let Ge=R.textures[Ee],Xe=Ge.format,Fe=Ge.type;if(!qe.textureFormatReadable(Xe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!qe.textureTypeReadable(Fe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let at=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,at),L.bufferData(L.PIXEL_PACK_BUFFER,oe.byteLength,L.STREAM_READ),R.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+Ee),L.readPixels(V,Q,Y,W,Ie.convert(Xe),Ie.convert(Fe),0);let bt=E!==null?Ce.get(E).__webglFramebuffer:null;Re.bindFramebuffer(L.FRAMEBUFFER,bt);let Wt=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await Z0(L,Wt,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,at),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,oe),L.deleteBuffer(at),L.deleteSync(Wt),oe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,V=null,Q=0){let Y=Math.pow(2,-Q),W=Math.floor(R.image.width*Y),oe=Math.floor(R.image.height*Y),ve=V!==null?V.x:0,Ee=V!==null?V.y:0;$e.setTexture2D(R,0),L.copyTexSubImage2D(L.TEXTURE_2D,Q,0,0,ve,Ee,W,oe),Re.unbindTexture()};let m1=L.createFramebuffer(),g1=L.createFramebuffer();this.copyTextureToTexture=function(R,V,Q=null,Y=null,W=0,oe=null){oe===null&&(W!==0?(Ea("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),oe=W,W=0):oe=0);let ve,Ee,_e,Ge,Xe,Fe,at,bt,Wt,It=R.isCompressedTexture?R.mipmaps[oe]:R.image;if(Q!==null)ve=Q.max.x-Q.min.x,Ee=Q.max.y-Q.min.y,_e=Q.isBox3?Q.max.z-Q.min.z:1,Ge=Q.min.x,Xe=Q.min.y,Fe=Q.isBox3?Q.min.z:0;else{let jn=Math.pow(2,-W);ve=Math.floor(It.width*jn),Ee=Math.floor(It.height*jn),R.isDataArrayTexture?_e=It.depth:R.isData3DTexture?_e=Math.floor(It.depth*jn):_e=1,Ge=0,Xe=0,Fe=0}Y!==null?(at=Y.x,bt=Y.y,Wt=Y.z):(at=0,bt=0,Wt=0);let Tt=Ie.convert(V.format),ze=Ie.convert(V.type),Gt;V.isData3DTexture?($e.setTexture3D(V,0),Gt=L.TEXTURE_3D):V.isDataArrayTexture||V.isCompressedArrayTexture?($e.setTexture2DArray(V,0),Gt=L.TEXTURE_2D_ARRAY):($e.setTexture2D(V,0),Gt=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,V.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,V.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,V.unpackAlignment);let dt=L.getParameter(L.UNPACK_ROW_LENGTH),kn=L.getParameter(L.UNPACK_IMAGE_HEIGHT),Zr=L.getParameter(L.UNPACK_SKIP_PIXELS),zn=L.getParameter(L.UNPACK_SKIP_ROWS),ao=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,It.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,It.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Ge),L.pixelStorei(L.UNPACK_SKIP_ROWS,Xe),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Fe);let Ht=R.isDataArrayTexture||R.isData3DTexture,Jn=V.isDataArrayTexture||V.isData3DTexture;if(R.isDepthTexture){let jn=Ce.get(R),Cn=Ce.get(V),Pn=Ce.get(jn.__renderTarget),Fu=Ce.get(Cn.__renderTarget);Re.bindFramebuffer(L.READ_FRAMEBUFFER,Pn.__webglFramebuffer),Re.bindFramebuffer(L.DRAW_FRAMEBUFFER,Fu.__webglFramebuffer);for(let sr=0;sr<_e;sr++)Ht&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ce.get(R).__webglTexture,W,Fe+sr),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ce.get(V).__webglTexture,oe,Wt+sr)),L.blitFramebuffer(Ge,Xe,ve,Ee,at,bt,ve,Ee,L.DEPTH_BUFFER_BIT,L.NEAREST);Re.bindFramebuffer(L.READ_FRAMEBUFFER,null),Re.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(W!==0||R.isRenderTargetTexture||Ce.has(R)){let jn=Ce.get(R),Cn=Ce.get(V);Re.bindFramebuffer(L.READ_FRAMEBUFFER,m1),Re.bindFramebuffer(L.DRAW_FRAMEBUFFER,g1);for(let Pn=0;Pn<_e;Pn++)Ht?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,jn.__webglTexture,W,Fe+Pn):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,jn.__webglTexture,W),Jn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Cn.__webglTexture,oe,Wt+Pn):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Cn.__webglTexture,oe),W!==0?L.blitFramebuffer(Ge,Xe,ve,Ee,at,bt,ve,Ee,L.COLOR_BUFFER_BIT,L.NEAREST):Jn?L.copyTexSubImage3D(Gt,oe,at,bt,Wt+Pn,Ge,Xe,ve,Ee):L.copyTexSubImage2D(Gt,oe,at,bt,Ge,Xe,ve,Ee);Re.bindFramebuffer(L.READ_FRAMEBUFFER,null),Re.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else Jn?R.isDataTexture||R.isData3DTexture?L.texSubImage3D(Gt,oe,at,bt,Wt,ve,Ee,_e,Tt,ze,It.data):V.isCompressedArrayTexture?L.compressedTexSubImage3D(Gt,oe,at,bt,Wt,ve,Ee,_e,Tt,It.data):L.texSubImage3D(Gt,oe,at,bt,Wt,ve,Ee,_e,Tt,ze,It):R.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,oe,at,bt,ve,Ee,Tt,ze,It.data):R.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,oe,at,bt,It.width,It.height,Tt,It.data):L.texSubImage2D(L.TEXTURE_2D,oe,at,bt,ve,Ee,Tt,ze,It);L.pixelStorei(L.UNPACK_ROW_LENGTH,dt),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,kn),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Zr),L.pixelStorei(L.UNPACK_SKIP_ROWS,zn),L.pixelStorei(L.UNPACK_SKIP_IMAGES,ao),oe===0&&V.generateMipmaps&&L.generateMipmap(Gt),Re.unbindTexture()},this.initRenderTarget=function(R){Ce.get(R).__webglFramebuffer===void 0&&$e.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?$e.setTextureCube(R,0):R.isData3DTexture?$e.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?$e.setTexture2DArray(R,0):$e.setTexture2D(R,0),Re.unbindTexture()},this.resetState=function(){_=0,T=0,E=null,Re.reset(),ge.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return mi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ct._getDrawingBufferColorSpace(e),t.unpackColorSpace=ct._getUnpackColorSpace()}};var Ga={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Yn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},j3=new ps(-1,1,1,-1,0,1),Ad=class extends kt{constructor(){super(),this.setAttribute("position",new Yt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Yt([0,2,0,0,2,0],2))}},$3=new Ad,Qs=class{constructor(e){this._mesh=new mt($3,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,j3)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Ha=class extends Yn{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof ot?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=gs.clone(e.uniforms),this.material=new ot({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Qs(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var cl=class extends Yn{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let s=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},ru=class extends Yn{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var au=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let i=e.getSize(new be);this._width=i.width,this._height=i.height,t=new xt(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Kt}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Ha(Ga),this.copyPass.material.blending=vi,this.clock=new $o}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let s=0,r=this.passes.length;s<r;s++){let a=this.passes[s];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),a.needsSwap){if(i){let o=this.renderer.getContext(),c=this.renderer.state.buffers.stencil;c.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),c.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}cl!==void 0&&(a instanceof cl?i=!0:a instanceof ru&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new be);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(i,s),this.renderTarget2.setSize(i,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(i,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Em={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Ue(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var Va=class n extends Yn{constructor(e,t=1,i,s){super(),this.strength=t,this.radius=i,this.threshold=s,this.resolution=e!==void 0?new be(e.x,e.y):new be(256,256),this.clearColor=new Ue(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new xt(r,a,{type:Kt}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let u=new xt(r,a,{type:Kt});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);let d=new xt(r,a,{type:Kt});d.texture.name="UnrealBloomPass.v"+h,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),a=Math.round(a/2)}let o=Em;this.highPassUniforms=gs.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new ot({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let c=[3,5,7,9,11];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(c[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new be(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let l=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=l,this.bloomTintColors=[new k(1,1,1),new k(1,1,1),new k(1,1,1),new k(1,1,1),new k(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=gs.clone(Ga.uniforms),this.blendMaterial=new ot({uniforms:this.copyUniforms,vertexShader:Ga.vertexShader,fragmentShader:Ga.fragmentShader,blending:Ir,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Ue,this._oldClearAlpha=1,this._basic=new us,this._fsQuad=new Qs(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(i,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(i,s),this.renderTargetsVertical[r].setSize(i,s),this.separableBlurMaterials[r].uniforms.invSize.value=new be(1/i,1/s),i=Math.round(i/2),s=Math.round(s/2)}render(e,t,i,s,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let o=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this._fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[c].uniforms.direction.value=n.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[c]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=n.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[c]),e.clear(),this._fsQuad.render(e),o=this.renderTargetsVertical[c];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=a}_getSeparableBlurMaterial(e){let t=[];for(let i=0;i<e;i++)t.push(.39894*Math.exp(-.5*i*i/(e*e))/e);return new ot({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new be(.5,.5)},direction:{value:new be(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}_getCompositeMaterial(e){return new ot({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}};Va.BlurDirectionX=new be(1,0);Va.BlurDirectionY=new be(0,1);var hl={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var ou=class extends Yn{constructor(){super(),this.uniforms=gs.clone(hl.uniforms),this.material=new Yo({name:hl.name,uniforms:this.uniforms,vertexShader:hl.vertexShader,fragmentShader:hl.fragmentShader}),this._fsQuad=new Qs(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ct.getTransfer(this._outputColorSpace)===gt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===ch?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===hh?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===uh?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Fa?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===dh?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===ph?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===fh&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};function qt(n){return n&&n.__esModule?n.default:n}var Cd=class extends kt{boundingSphere=new ii;constructor(){super(),this.setAttribute("position",new rt(new Float32Array([-1,-1,3,-1,-1,3]),2)),this.setAttribute("uv",new rt(new Float32Array([0,0,2,0,0,2]),2))}computeBoundingSphere(){}},ey=new Cd,ty=new ps,xs=class{constructor(e){this._mesh=new mt(ey,e),this._mesh.frustumCulled=!1}render(e){e.render(this._mesh,ty)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}dispose(){this._mesh.material.dispose(),this._mesh.geometry.dispose()}},Wa=6,ny=4,iy={uniforms:{sceneDepth:{value:null},levels:{value:[]},baseSize:{value:new be}},depthWrite:!1,depthTest:!1,vertexShader:`
    void main() {
        gl_Position = vec4(position, 1.0);
    }`,fragmentShader:`
    #define DEPTH_MIP_LEVELS ${Wa}
    uniform highp sampler2D sceneDepth;
    uniform vec4 levels[DEPTH_MIP_LEVELS];
    uniform vec2 baseSize;
    void main() {
        ivec2 atlasTexel = ivec2(gl_FragCoord.xy);
        float depth = 0.0;
        for (int level = DEPTH_MIP_LEVELS - 1; level >= 0; level--) {
            ivec2 texel = atlasTexel - ivec2(levels[level].xy);
            if (any(lessThan(texel, ivec2(0))) || any(greaterThanEqual(texel, ivec2(levels[level].zw)))) {
                continue;
            }
            // Level k + 1 texel (x, y) keeps level k texel (2x + (y & 1 ^ 1), 2y + (x & 1 ^ 1)).
            for (int below = level - 1; below >= -1; below--) {
                ivec2 belowSize = below < 0 ? ivec2(baseSize) : ivec2(levels[max(below, 0)].zw);
                texel = min(2 * texel + ivec2((texel.y & 1) ^ 1, (texel.x & 1) ^ 1), belowSize - 1);
            }
            depth = texelFetch(sceneDepth, texel, 0).x;
            break;
        }
        gl_FragColor = vec4(depth, 0.0, 0.0, 1.0);
    }`},Dd=class{constructor(){this.levels=Array.from({length:Wa},()=>new Ut),this.baseSize=new be,this.target=null,this.quad=new xs(new ot(iy))}resize(e,t){if(e=Math.max(1,Math.floor(e)),t=Math.max(1,Math.floor(t)),this.target&&this.baseSize.x===e&&this.baseSize.y===t)return;this.baseSize.set(e,t);let i=e,s=t,r=0;for(let c=0;c<Wa;c++)i=Math.max(1,i>>1),s=Math.max(1,s>>1),c===0?this.levels[c].set(0,0,i,s):(this.levels[c].set(r,this.levels[0].w,i,s),r+=i);let a=Math.max(this.levels[0].z,r),o=this.levels[0].w+(Wa>1?this.levels[1].w:0);this.target?.dispose(),this.target=new xt(a,o,{type:Fn,format:Fr,minFilter:St,magFilter:St,depthBuffer:!1,generateMipmaps:!1})}update(e,t,i,s){this.resize(i,s);let r=this.quad.material.uniforms;r.sceneDepth.value=t,r.levels.value=this.levels,r.baseSize.value=this.baseSize,e.setRenderTarget(this.target),this.quad.render(e)}releaseTarget(){this.target?.dispose(),this.target=null}dispose(){this.releaseTarget(),this.quad.dispose()}},sy={uniforms:{sceneDiffuse:{value:null},sceneDepth:{value:null},sceneNormal:{value:null},projMat:{value:new Be},viewMat:{value:new Be},projViewMat:{value:new Be},projectionMatrixInv:{value:new Be},viewMatrixInv:{value:new Be},cameraPos:{value:new k},resolution:{value:new be},biasAdjustment:{value:new be},time:{value:0},samples:{value:[]},bluenoise:{value:null},distanceFalloff:{value:1},radius:{value:5},near:{value:.1},far:{value:1e3},ortho:{value:!1},screenSpaceRadius:{value:!1},frame:{value:0},depthMipAtlas:{value:null},depthMipLevels:{value:[]}},depthWrite:!1,depthTest:!1,vertexShader:`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1);
}`,fragmentShader:`
    #define SAMPLES 16
    #define FSAMPLES 16.0
uniform sampler2D sceneDiffuse;
uniform highp sampler2D sceneNormal;
uniform highp sampler2D sceneDepth;
uniform mat4 projectionMatrixInv;
uniform mat4 viewMatrixInv;
uniform mat4 projMat;
uniform mat4 viewMat;
uniform mat4 projViewMat;
uniform vec3 cameraPos;
uniform vec2 resolution;
uniform vec2 biasAdjustment;
uniform float time;
uniform vec3[SAMPLES] samples;
uniform float radius;
uniform float distanceFalloff;
uniform float near;
uniform float far;
uniform float frame;
uniform bool ortho;
uniform bool screenSpaceRadius;
uniform sampler2D bluenoise;
#ifdef DEPTH_MIP
uniform highp sampler2D depthMipAtlas;
uniform vec4 depthMipLevels[${Wa}];
#endif
    varying vec2 vUv;
    highp float linearize_depth(highp float d, highp float zNear,highp float zFar)
    {
        return (zFar * zNear) / (zFar - d * (zFar - zNear));
    }
    highp float linearize_depth_ortho(highp float d, highp float nearZ, highp float farZ) {
      return nearZ + (farZ - nearZ) * d;
    }
    highp float linearize_depth_log(highp float d, highp float nearZ,highp float farZ) {
      float depth = pow(2.0, d * log2(farZ + 1.0)) - 1.0;
      float a = farZ / (farZ - nearZ);
      float b = farZ * nearZ / (nearZ - farZ);
      float linDepth = a + b / depth;
      /*return ortho ? linearize_depth_ortho(
        linDepth,
        nearZ,
        farZ
      ) :linearize_depth(linDepth, nearZ, farZ);*/
       #ifdef ORTHO

       return linearize_depth_ortho(d, nearZ, farZ);

        #else
        return linearize_depth(linDepth, nearZ, farZ);
        #endif
    }

    vec3 getWorldPosLog(vec3 posS) {
      vec2 uv = posS.xy;
      float z = posS.z;
      float nearZ =near;
      float farZ = far;
      float depth = pow(2.0, z * log2(farZ + 1.0)) - 1.0;
      float a = farZ / (farZ - nearZ);
      float b = farZ * nearZ / (nearZ - farZ);
      float linDepth = a + b / depth;
      vec4 clipVec = vec4(uv, linDepth, 1.0) * 2.0 - 1.0;
      vec4 wpos = projectionMatrixInv * clipVec;
      return wpos.xyz / wpos.w;
    }
    float depthToClipZ(float depth) {
      #ifdef REVERSEDEPTH
        return depth;
      #else
        return depth * 2.0 - 1.0;
      #endif
    }
    bool isBackgroundDepth(float depth) {
      #ifdef REVERSEDEPTH
        return depth == 0.0;
      #else
        return depth == 1.0;
      #endif
    }
    vec3 getWorldPos(float depth, vec2 coord) {
      #ifdef LOGDEPTH
        #ifndef ORTHO
          return getWorldPosLog(vec3(coord, depth));
        #endif
      #endif
      #ifdef ORTHO
        float z = depthToClipZ(depth);
        vec4 clipSpacePosition = vec4(coord * 2. - 1., z, 1.);
        vec4 viewSpacePosition = projectionMatrixInv * clipSpacePosition;
        viewSpacePosition.xyz /= viewSpacePosition.w;
        return viewSpacePosition.xyz;
      #else
        vec2 ndc = coord * 2. - 1.;
        float ndcZ = depthToClipZ(depth);
        mat4 Q = projectionMatrixInv;
        vec3 view = vec3(Q[0][0] * ndc.x + Q[3][0], Q[1][1] * ndc.y + Q[3][1], Q[3][2]);
        float invW = 1. / (Q[2][3] * ndcZ + Q[3][3]);
        return view * invW;
      #endif
  }

  vec3 computeNormal(vec3 worldPos, vec2 vUv) {
    ivec2 p = ivec2(vUv * resolution);
    float c0 = texelFetch(sceneDepth, p, 0).x;
    float l2 = texelFetch(sceneDepth, p - ivec2(2, 0), 0).x;
    float l1 = texelFetch(sceneDepth, p - ivec2(1, 0), 0).x;
    float r1 = texelFetch(sceneDepth, p + ivec2(1, 0), 0).x;
    float r2 = texelFetch(sceneDepth, p + ivec2(2, 0), 0).x;
    float b2 = texelFetch(sceneDepth, p - ivec2(0, 2), 0).x;
    float b1 = texelFetch(sceneDepth, p - ivec2(0, 1), 0).x;
    float t1 = texelFetch(sceneDepth, p + ivec2(0, 1), 0).x;
    float t2 = texelFetch(sceneDepth, p + ivec2(0, 2), 0).x;

    float dl = abs((2.0 * l1 - l2) - c0);
    float dr = abs((2.0 * r1 - r2) - c0);
    float db = abs((2.0 * b1 - b2) - c0);
    float dt = abs((2.0 * t1 - t2) - c0);

    vec3 ce = getWorldPos(c0, vUv).xyz;

    vec3 dpdx = (dl < dr) ? ce - getWorldPos(l1, (vUv - vec2(1.0 / resolution.x, 0.0))).xyz
                          : -ce + getWorldPos(r1, (vUv + vec2(1.0 / resolution.x, 0.0))).xyz;
    vec3 dpdy = (db < dt) ? ce - getWorldPos(b1, (vUv - vec2(0.0, 1.0 / resolution.y))).xyz
                          : -ce + getWorldPos(t1, (vUv + vec2(0.0, 1.0 / resolution.y))).xyz;

    return normalize(cross(dpdx, dpdy));
}

mat3 makeRotationZ(float theta) {
	float c = cos(theta);
	float s = sin(theta);
	return mat3(c, - s, 0,
			s,  c, 0,
			0,  0, 1);
  }

void main() {
      vec4 diffuse = texture2D(sceneDiffuse, vUv);
      float depth = texture2D(sceneDepth, vUv).x;
      if (isBackgroundDepth(depth)) {
        gl_FragColor = vec4(vec3(1.0), 1.0);
        return;
      }
      vec3 worldPos = getWorldPos(depth, vUv);
      #ifdef HALFRES
        vec3 normal = texture2D(sceneNormal, vUv).rgb;
      #else
        vec3 normal = computeNormal(worldPos, vUv);
      #endif
      vec4 noise = texture2D(bluenoise, gl_FragCoord.xy / 128.0);
      vec2 harmoniousNumbers = vec2(
        1.618033988749895,
        1.324717957244746
      );
      noise.rg += harmoniousNumbers * frame;
      noise.rg = fract(noise.rg);
        vec3 helperVec = vec3(0.0, 1.0, 0.0);
        if (dot(helperVec, normal) > 0.99) {
          helperVec = vec3(1.0, 0.0, 0.0);
        }
        vec3 tangent = normalize(cross(helperVec, normal));
        vec3 bitangent = cross(normal, tangent);
        mediump mat3 tbn = mat3(tangent, bitangent, normal) *  makeRotationZ( noise.r * 3.1415962 * 2.0) ;

      mediump float occluded = 0.0;
      mediump float totalWeight = 0.0;
      float radiusToUse = screenSpaceRadius ? distance(
        worldPos,
        getWorldPos(depth, vUv +
          vec2(radius, 0.0) / resolution)
      ) : radius;
      float distanceFalloffToUse =screenSpaceRadius ?
          radiusToUse * distanceFalloff
      : radiusToUse * distanceFalloff * 0.2;
      float bias = (min(
        0.1,
        distanceFalloffToUse * 0.1
      ) / near) * fwidth(length(worldPos)) / radiusToUse;
      bias = biasAdjustment.x + biasAdjustment.y * bias;
      mediump float offsetMove = noise.g;
      mediump float offsetMoveInv = 1.0 / FSAMPLES;
      float farTimesNear = far * near;
      float farMinusNear = far - near;
      
      for(int i = 0; i < SAMPLES; i++) {
        mediump vec3 sampleDirection = tbn * samples[i];

        float moveAmt = fract(offsetMove);
        offsetMove += offsetMoveInv;
        vec3 samplePos = worldPos + radiusToUse * moveAmt * sampleDirection;
        vec4 offset = projMat * vec4(samplePos, 1.0);
        offset.xyz /= offset.w;
        offset.xy = offset.xy * 0.5 + 0.5;
        #ifndef REVERSEDEPTH
        offset.z = offset.z * 0.5 + 0.5;
        #endif
        
        // Every sample reads depth (clamped on screen) and off-screen ones are dropped with a
        // select, not a branch, so the compiler can issue all depth reads up front.
        bool insideScreen = all(greaterThan(offset.xyz * (1.0 - offset.xyz), vec3(0.0)));
        {
          vec2 sampleUv = clamp(offset.xy, 0.0, 1.0);
          #ifdef DEPTH_MIP
          // Far samples read a coarser depth level (see DepthMipAtlas.js) to stay in cache.
          vec2 screenDelta = (offset.xy - vUv) * resolution;
          int mipLevel = int(clamp(
            floor(0.5 * log2(max(dot(screenDelta, screenDelta), 1.0))) - ${ny}.0,
            0.0,
            ${Wa}.0
          ));
          float sampleDepth;
          if (mipLevel == 0) {
            sampleDepth = textureLod(sceneDepth, sampleUv, 0.0).x;
          } else {
            vec4 level = depthMipLevels[mipLevel - 1];
            ivec2 texel = min(ivec2(sampleUv * level.zw), ivec2(level.zw) - 1);
            sampleDepth = texelFetch(depthMipAtlas, ivec2(level.xy) + texel, 0).x;
          }
          #else
          float sampleDepth = textureLod(sceneDepth, sampleUv, 0.0).x;
          #endif

          /*#ifdef LOGDEPTH
          float distSample = linearize_depth_log(sampleDepth, near, far);
      #else
          #ifdef ORTHO
              float distSample = near + farMinusNear * sampleDepth;
          #else
              float distSample = (farTimesNear) / (far - sampleDepth * farMinusNear);
          #endif
      #endif*/
      #ifdef REVERSEDEPTH
          float distSample = -getWorldPos(sampleDepth, offset.xy).z;
      #else
        #ifdef ORTHO
          float distSample = near + sampleDepth * farMinusNear;
        #else
          #ifdef LOGDEPTH
              float distSample = linearize_depth_log(sampleDepth, near, far);
          #else
              float distSample = (farTimesNear) / (far - sampleDepth * farMinusNear);
          #endif
        #endif
      #endif
      
      #ifdef REVERSEDEPTH
          float distWorld = -samplePos.z;
      #else
        #ifdef ORTHO
          float distWorld = near + offset.z * farMinusNear;
        #else
          float distWorld = (farTimesNear) / (far - offset.z * farMinusNear);
        #endif
      #endif
          
          mediump float rangeCheck = smoothstep(0.0, 1.0, distanceFalloffToUse / (abs(distSample - distWorld)));
          vec2 diff = gl_FragCoord.xy - floor(offset.xy * resolution);
          occluded += insideScreen ? rangeCheck * float(distSample != distWorld) * float(sampleDepth != depth) * step(distSample + bias, distWorld) * step(
            1.0,
            dot(diff, diff)
          ) : 0.0;
          
          totalWeight += insideScreen ? 1.0 : 0.0;
        }
      }
      float occ = clamp(1.0 - occluded / (totalWeight == 0.0 ? 1.0 : totalWeight), 0.0, 1.0);
      gl_FragColor = vec4(occ, 0.5 + 0.5 * normal);
}`},ry={uniforms:{sceneDiffuse:{value:null},sceneDepth:{value:null},tDiffuse:{value:null},transparencyDWFalse:{value:null},transparencyDWTrue:{value:null},transparencyDWTrueDepth:{value:null},transparencyAware:{value:!1},projMat:{value:new Be},viewMat:{value:new Be},projectionMatrixInv:{value:new Be},resolution:{value:new be},color:{value:new k(0,0,0)},blueNoise:{value:null},downsampledDepth:{value:null},time:{value:0},intensity:{value:5},renderMode:{value:0},gammaCorrection:{value:!1},ortho:{value:!1},near:{value:.1},far:{value:1e3},screenSpaceRadius:{value:!1},radius:{value:0},distanceFalloff:{value:1},fog:{value:!1},fogExp:{value:!1},fogDensity:{value:0},fogNear:{value:1/0},fogFar:{value:1/0},colorMultiply:{value:!0},aoTones:{value:0}},depthWrite:!1,depthTest:!1,vertexShader:`
		varying vec2 vUv;
		void main() {
			vUv = uv;
			gl_Position = vec4(position, 1);
		}`,fragmentShader:`
		uniform sampler2D sceneDiffuse;
    uniform highp sampler2D sceneDepth;
    uniform highp sampler2D downsampledDepth;
    uniform highp sampler2D transparencyDWFalse;
    uniform highp sampler2D transparencyDWTrue;
    uniform highp sampler2D transparencyDWTrueDepth;
    uniform sampler2D tDiffuse;
    uniform sampler2D blueNoise;
    uniform vec2 resolution;
    uniform vec3 color;
    uniform mat4 projectionMatrixInv;
    uniform float intensity;
    uniform float renderMode;
    uniform float near;
    uniform float far;
    uniform float aoTones;
    uniform bool gammaCorrection;
    uniform bool ortho;
    uniform bool screenSpaceRadius;
    uniform bool fog;
    uniform bool fogExp;
    uniform bool colorMultiply;
    uniform bool transparencyAware;
    uniform float fogDensity;
    uniform float fogNear;
    uniform float fogFar;
    uniform float radius;
    uniform float distanceFalloff;
    varying vec2 vUv;
    highp float linearize_depth(highp float d, highp float zNear,highp float zFar)
    {
        return (zFar * zNear) / (zFar - d * (zFar - zNear));
    }
    highp float linearize_depth_ortho(highp float d, highp float nearZ, highp float farZ) {
      return nearZ + (farZ - nearZ) * d;
    }
    highp float linearize_depth_log(highp float d, highp float nearZ,highp float farZ) {
      float depth = pow(2.0, d * log2(farZ + 1.0)) - 1.0;
      float a = farZ / (farZ - nearZ);
      float b = farZ * nearZ / (nearZ - farZ);
      float linDepth = a + b / depth;
      return ortho ? linearize_depth_ortho(
        linDepth,
        nearZ,
        farZ
      ) :linearize_depth(linDepth, nearZ, farZ);
    }
    vec3 getWorldPosLog(vec3 posS) {
        vec2 uv = posS.xy;
        float z = posS.z;
        float nearZ =near;
        float farZ = far;
        float depth = pow(2.0, z * log2(farZ + 1.0)) - 1.0;
        float a = farZ / (farZ - nearZ);
        float b = farZ * nearZ / (nearZ - farZ);
        float linDepth = a + b / depth;
        vec4 clipVec = vec4(uv, linDepth, 1.0) * 2.0 - 1.0;
        vec4 wpos = projectionMatrixInv * clipVec;
        return wpos.xyz / wpos.w;
      }
      float depthToClipZ(float depth) {
        #ifdef REVERSEDEPTH
          return depth;
        #else
          return depth * 2.0 - 1.0;
        #endif
      }
      bool isBackgroundDepth(float depth) {
        #ifdef REVERSEDEPTH
          return depth == 0.0;
        #else
          return depth == 1.0;
        #endif
      }
      vec3 getWorldPos(float depth, vec2 coord) {
        #ifdef LOGDEPTH
          #ifndef ORTHO
            return getWorldPosLog(vec3(coord, depth));
          #endif
        #endif
      //  }
        #ifdef ORTHO
          float z = depthToClipZ(depth);
          vec4 clipSpacePosition = vec4(coord * 2. - 1., z, 1.);
          vec4 viewSpacePosition = projectionMatrixInv * clipSpacePosition;
          viewSpacePosition.xyz /= viewSpacePosition.w;
          return viewSpacePosition.xyz;
        #else
          vec2 ndc = coord * 2. - 1.;
          float ndcZ = depthToClipZ(depth);
          mat4 Q = projectionMatrixInv;
          vec3 view = vec3(Q[0][0] * ndc.x + Q[3][0], Q[1][1] * ndc.y + Q[3][1], Q[3][2]);
          float invW = 1. / (Q[2][3] * ndcZ + Q[3][3]);
          return view * invW;
        #endif
    }
  
    vec3 computeNormal(vec3 worldPos, vec2 vUv) {
      ivec2 p = ivec2(vUv * resolution);
      float c0 = texelFetch(sceneDepth, p, 0).x;
      float l2 = texelFetch(sceneDepth, p - ivec2(2, 0), 0).x;
      float l1 = texelFetch(sceneDepth, p - ivec2(1, 0), 0).x;
      float r1 = texelFetch(sceneDepth, p + ivec2(1, 0), 0).x;
      float r2 = texelFetch(sceneDepth, p + ivec2(2, 0), 0).x;
      float b2 = texelFetch(sceneDepth, p - ivec2(0, 2), 0).x;
      float b1 = texelFetch(sceneDepth, p - ivec2(0, 1), 0).x;
      float t1 = texelFetch(sceneDepth, p + ivec2(0, 1), 0).x;
      float t2 = texelFetch(sceneDepth, p + ivec2(0, 2), 0).x;
  
      float dl = abs((2.0 * l1 - l2) - c0);
      float dr = abs((2.0 * r1 - r2) - c0);
      float db = abs((2.0 * b1 - b2) - c0);
      float dt = abs((2.0 * t1 - t2) - c0);
  
      vec3 ce = getWorldPos(c0, vUv).xyz;
  
      vec3 dpdx = (dl < dr) ? ce - getWorldPos(l1, (vUv - vec2(1.0 / resolution.x, 0.0))).xyz
                            : -ce + getWorldPos(r1, (vUv + vec2(1.0 / resolution.x, 0.0))).xyz;
      vec3 dpdy = (db < dt) ? ce - getWorldPos(b1, (vUv - vec2(0.0, 1.0 / resolution.y))).xyz
                            : -ce + getWorldPos(t1, (vUv + vec2(0.0, 1.0 / resolution.y))).xyz;
  
      return normalize(cross(dpdx, dpdy));
  }

#ifdef NEURAL_UPSAMPLE
    __N8AO_NEURAL_UPSAMPLE__
#endif
    #include <common>
    #include <dithering_pars_fragment>
    void main() {
        //vec4 texel = texture2D(tDiffuse, vUv);//vec3(0.0);
        vec4 sceneTexel = texture2D(sceneDiffuse, vUv);
        float depth = texture2D(sceneDepth, vUv).x;
        #ifdef HALFRES 
        vec4 texel = vec4(0.0);
        if (isBackgroundDepth(depth)) {
            texel = vec4(1.0, 0.0, 0.0, 1.0);
        } else {
        vec3 worldPos = getWorldPos(depth, vUv);
        vec3 normal = computeNormal(getWorldPos(depth, vUv), vUv);
       // vec4 texel = texture2D(tDiffuse, vUv);
       // Find closest depth;
       float totalWeight = 0.0;
       float radiusToUse = screenSpaceRadius ? distance(
        worldPos,
        getWorldPos(depth, vUv +
          vec2(radius, 0.0) / resolution)
      ) : radius;
      float distanceFalloffToUse =screenSpaceRadius ?
          radiusToUse * distanceFalloff
      : distanceFalloff;
#ifdef NEURAL_UPSAMPLE
        texel = vec4(neuralUpsample(worldPos, normal), 0.0, 0.0, 1.0);
#else
        ivec2 halfSize = textureSize(tDiffuse, 0);
        ivec2 base = min(ivec2(vUv * resolution * 0.5), halfSize - 1);
        for(int x = -1; x <= 1; x++) {
            for(int y = -1; y <= 1; y++) {
                ivec2 p = clamp(base + ivec2(x, y), ivec2(0), halfSize - 1);
                // Half-res depth and normals describe the half-res pixel's center.
                vec2 pUv = (vec2(p) + 0.5) / vec2(halfSize);
                float sampleDepth = texelFetch(downsampledDepth,p, 0).x;
                vec4 sampleInfo = texelFetch(tDiffuse, p, 0);
                // The AO target keeps only the normal's x and y (its alpha is the accumulation
                // weight), so z is rebuilt facing the camera.
                vec2 normalXY = sampleInfo.gb * 2.0 - 1.0;
                vec3 normalSample = vec3(normalXY, sqrt(max(1.0 - dot(normalXY, normalXY), 0.0)));
                vec3 worldPosSample = getWorldPos(sampleDepth, pUv);
                float tangentPlaneDist = abs(dot(worldPosSample - worldPos, normal));
                float rangeCheck = exp(-1.0 * tangentPlaneDist * (1.0 / distanceFalloffToUse)) * max(dot(normal, normalSample), 0.0);
                float weight = rangeCheck;
                totalWeight += weight;
                texel += sampleInfo * weight;
            }
        }
        if (totalWeight == 0.0) {
            texel = texture2D(tDiffuse, vUv);
        } else {
            texel /= totalWeight;
        }
#endif
    }
        #else
        vec4 texel = texture2D(tDiffuse, vUv);
        #endif

        #ifdef LOGDEPTH
        texel.r = clamp(texel.r, 0.0, 1.0);
        if (texel.r == 0.0) {
          texel.r = 1.0;
        }
        #endif
     
        float finalAo = pow(texel.r, intensity);
        if (aoTones > 0.0) {
            finalAo = ceil(finalAo * aoTones) / aoTones;
        }
        float fogFactor = 0.0;
        if (fog) {
            float fogDepth = -getWorldPos(depth, vUv).z;
            if (fogExp) {
                fogFactor = 1.0 - exp( - fogDensity * fogDensity * fogDepth * fogDepth );
            } else {
                fogFactor = smoothstep( fogNear, fogFar, fogDepth );
            }
        }
        if (transparencyAware) {
            float transparencyDWOff = texture2D(transparencyDWFalse, vUv).a;
            float transparencyDWOn = texture2D(transparencyDWTrue, vUv).a;
            float adjustmentFactorOff = transparencyDWOff;
            float depthSample = texture2D(sceneDepth, vUv).r;
            float trueDepthSample = texture2D(transparencyDWTrueDepth, vUv).r;
            float adjustmentFactorOn = (1.0 - transparencyDWOn) * (
                trueDepthSample == depthSample ? 1.0 : 0.0
            );
            float adjustmentFactor = max(adjustmentFactorOff, adjustmentFactorOn);
            finalAo = mix(finalAo, 1.0, adjustmentFactor);
        }
        finalAo = mix(finalAo, 1.0, fogFactor);
        vec3 aoApplied = color * mix(vec3(1.0), sceneTexel.rgb, float(colorMultiply));
        if (renderMode == 0.0) {
            gl_FragColor = vec4( mix(sceneTexel.rgb, aoApplied, 1.0 - finalAo), sceneTexel.a);
        } else if (renderMode == 1.0) {
            gl_FragColor = vec4( mix(vec3(1.0), aoApplied, 1.0 - finalAo), sceneTexel.a);
        } else if (renderMode == 2.0) {
            gl_FragColor = vec4( sceneTexel.rgb, sceneTexel.a);
        } else if (renderMode == 3.0) {
            if (vUv.x < 0.5) {
                gl_FragColor = vec4( sceneTexel.rgb, sceneTexel.a);
            } else if (abs(vUv.x - 0.5) < 1.0 / resolution.x) {
                gl_FragColor = vec4(1.0);
            } else {
                gl_FragColor = vec4( mix(sceneTexel.rgb, aoApplied, 1.0 - finalAo), sceneTexel.a);
            }
        } else if (renderMode == 4.0) {
            if (vUv.x < 0.5) {
                gl_FragColor = vec4( sceneTexel.rgb, sceneTexel.a);
            } else if (abs(vUv.x - 0.5) < 1.0 / resolution.x) {
                gl_FragColor = vec4(1.0);
            } else {
                gl_FragColor = vec4( mix(vec3(1.0), aoApplied, 1.0 - finalAo), sceneTexel.a);
            }
        }
        #include <dithering_fragment>
        if (gammaCorrection) {
            gl_FragColor = sRGBTransferOETF(gl_FragColor);
        }
    }
    `},ay={uniforms:{sceneDiffuse:{value:null},sceneDepth:{value:null},tDiffuse:{value:null},projMat:{value:new Be},viewMat:{value:new Be},projectionMatrixInv:{value:new Be},viewMatrixInv:{value:new Be},cameraPos:{value:new k},resolution:{value:new be},time:{value:0},r:{value:5},blueNoise:{value:null},radius:{value:12},worldRadius:{value:5},index:{value:0},poissonDisk:{value:[]},distanceFalloff:{value:1},near:{value:.1},far:{value:1e3},screenSpaceRadius:{value:!1}},depthWrite:!1,depthTest:!1,vertexShader:`
		varying vec2 vUv;
		void main() {
			vUv = uv;
			gl_Position = vec4(position, 1.0);
		}`,fragmentShader:`
		uniform sampler2D sceneDiffuse;
    uniform highp sampler2D sceneDepth;
    uniform sampler2D tDiffuse;
    uniform sampler2D blueNoise;
    uniform mat4 projectionMatrixInv;
    uniform mat4 viewMatrixInv;
    uniform vec2 resolution;
    uniform float r;
    uniform float radius;
     uniform float worldRadius;
    uniform float index;
     uniform float near;
     uniform float far;
     uniform float distanceFalloff;
    uniform bool screenSpaceRadius;
    varying vec2 vUv;

    highp float linearize_depth(highp float d, highp float zNear,highp float zFar)
    {
        highp float z_n = 2.0 * d - 1.0;
        return 2.0 * zNear * zFar / (zFar + zNear - z_n * (zFar - zNear));
    }
    highp float linearize_depth_log(highp float d, highp float nearZ,highp float farZ) {
     float depth = pow(2.0, d * log2(farZ + 1.0)) - 1.0;
     float a = farZ / (farZ - nearZ);
     float b = farZ * nearZ / (nearZ - farZ);
     float linDepth = a + b / depth;
     return linearize_depth(linDepth, nearZ, farZ);
   }
   highp float linearize_depth_ortho(highp float d, highp float nearZ, highp float farZ) {
     return nearZ + (farZ - nearZ) * d;
   }
   float depthToClipZ(float depth) {
     #ifdef REVERSEDEPTH
       return depth;
     #else
       return depth * 2.0 - 1.0;
     #endif
   }
   bool isBackgroundDepth(float depth) {
     #ifdef REVERSEDEPTH
       return depth == 0.0;
     #else
       return depth == 1.0;
     #endif
   }
   vec3 getWorldPosLog(vec3 posS) {
     vec2 uv = posS.xy;
     float z = posS.z;
     float nearZ =near;
     float farZ = far;
     float depth = pow(2.0, z * log2(farZ + 1.0)) - 1.0;
     float a = farZ / (farZ - nearZ);
     float b = farZ * nearZ / (nearZ - farZ);
     float linDepth = a + b / depth;
     vec4 clipVec = vec4(uv, linDepth, 1.0) * 2.0 - 1.0;
     vec4 wpos = projectionMatrixInv * clipVec;
     return wpos.xyz / wpos.w;
   }
    vec3 getWorldPos(float depth, vec2 coord) {
     #ifdef LOGDEPTH
      #ifndef ORTHO
          return getWorldPosLog(vec3(coord, depth));
      #endif
     #endif
        
        #ifdef ORTHO
          float z = depthToClipZ(depth);
          vec4 clipSpacePosition = vec4(coord * 2. - 1., z, 1.);
          vec4 viewSpacePosition = projectionMatrixInv * clipSpacePosition;
          viewSpacePosition.xyz /= viewSpacePosition.w;
          return viewSpacePosition.xyz;
        #else
          vec2 ndc = coord * 2. - 1.;
          float ndcZ = depthToClipZ(depth);
          mat4 Q = projectionMatrixInv;
          vec3 view = vec3(Q[0][0] * ndc.x + Q[3][0], Q[1][1] * ndc.y + Q[3][1], Q[3][2]);
          float invW = 1.0 / (Q[2][3] * ndcZ + Q[3][3]);
          return view * invW;
        #endif
    }

#ifdef NEURAL_DENOISE
    __N8AO_NEURAL_DENOISE__

    vec3 neuralSafeNormalize(vec3 value, vec3 fallback) {
        float lengthSquared = dot(value, value);
        return lengthSquared > 1e-12 ? value * inversesqrt(lengthSquared) : fallback;
    }

    mat3 neuralLocalFrame(vec3 inputNormal) {
        vec3 frameNormal = neuralSafeNormalize(inputNormal, vec3(0.0, 0.0, 1.0));
        vec3 helper = abs(frameNormal.z) < 0.999
            ? vec3(0.0, 0.0, 1.0)
            : vec3(0.0, 1.0, 0.0);
        vec3 tangent = neuralSafeNormalize(
            cross(helper, frameNormal),
            vec3(1.0, 0.0, 0.0)
        );
        vec3 bitangent = cross(frameNormal, tangent);
        return transpose(mat3(tangent, bitangent, frameNormal));
    }
#endif

    #include <common>
    #define NUM_SAMPLES __N8AO_DENOISE_SAMPLES__
    uniform vec2 poissonDisk[NUM_SAMPLES];
    void main() {
        const float pi = 3.14159;
        vec2 texelSize = vec2(1.0 / resolution.x, 1.0 / resolution.y);
        vec2 uv = vUv;
        vec4 data = texture2D(tDiffuse, vUv);
        float occlusion = data.r;
        float baseOcc = data.r;
        vec3 normal = data.gba * 2.0 - 1.0;
        float count = 1.0;
        float d = texture2D(sceneDepth, vUv).x;
        if (isBackgroundDepth(d)) {
          gl_FragColor = data;
          return;
        }
        vec3 worldPos = getWorldPos(d, vUv);
        float size = radius;
        float angle;
#ifdef NEURAL_DENOISE
        // The neural material is only bound for denoise iteration two.
        angle = texture2D(blueNoise, gl_FragCoord.xy / 128.0).z * PI2;
#else
        if (index == 0.0) {
             angle = texture2D(blueNoise, gl_FragCoord.xy / 128.0).w * PI2;
        } else if (index == 1.0) {
             angle = texture2D(blueNoise, gl_FragCoord.xy / 128.0).z * PI2;
        } else if (index == 2.0) {
             angle = texture2D(blueNoise, gl_FragCoord.xy / 128.0).y * PI2;
        } else {
             angle = texture2D(blueNoise, gl_FragCoord.xy / 128.0).x * PI2;
        }
#endif

        mat2 rotationMatrix = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
        float radiusToUse = screenSpaceRadius ? distance(
          worldPos,
          getWorldPos(d, vUv +
            vec2(worldRadius, 0.0) / resolution)
        ) : worldRadius;
        float distanceFalloffToUse =screenSpaceRadius ?
        radiusToUse * distanceFalloff
    : radiusToUse * distanceFalloff * 0.2;

        float invDistance = (1.0 / distanceFalloffToUse);
#ifdef NEURAL_DENOISE
        vec3 neuralNormal = neuralSafeNormalize(normal, vec3(0.0, 0.0, 1.0));
        float neuralInverseRadius = 1.0 / max(radiusToUse, 1e-6);
        float neuralInverseDistance = 1.0 / max(distanceFalloffToUse, 1e-6);
        // View direction in the center's tangent frame, as in training.
        vec3 neuralView = neuralLocalFrame(normal)
            * neuralSafeNormalize(-worldPos, vec3(0.0, 0.0, 1.0));
        float neuralLogRadius = log(max(worldRadius, 1e-6));
        float neuralLogFalloff = log(max(distanceFalloff, 1e-6));
        // Queries come from the center's first-pass AO, which is known before the tap loop.
        float neuralToken[NEURAL_TOKEN_WIDTH];
        neuralEncodeCenter(float[6](
            baseOcc,
            neuralLogRadius,
            neuralLogFalloff,
            neuralView.x,
            neuralView.y,
            neuralView.z
        ), neuralToken);
        float neuralQueries[NEURAL_QUERY_WIDTH];
        neuralMakeQueries(neuralToken, neuralQueries);
        float neuralSummary[NEURAL_QUERY_WIDTH] = NEURAL_ZERO_SUMMARY;
        float neuralDenominator[NEURAL_QUERY_COUNT] = NEURAL_ZERO_DENOMINATOR;
#endif
        for(int i = 0; i < NUM_SAMPLES; i++) {
            vec2 offset = (rotationMatrix * poissonDisk[i]) * texelSize * size;
            vec4 dataSample = texture2D(tDiffuse, uv + offset);
            float occSample = dataSample.r;
            vec3 normalSample = dataSample.gba * 2.0 - 1.0;
            float dSample = texture2D(sceneDepth, uv + offset).x;
            vec3 worldPosSample = getWorldPos(dSample, uv + offset);
            float tangentPlaneDist = abs(dot(worldPosSample - worldPos, normal));
            float rangeCheck = float(!isBackgroundDepth(dSample)) * exp(-1.0 * tangentPlaneDist * invDistance ) * max(dot(normal, normalSample), 0.0);
            occlusion += occSample * rangeCheck;
            count += rangeCheck;
#ifdef NEURAL_DENOISE
            if (!isBackgroundDepth(dSample)) {
                vec3 neuralDelta = worldPosSample - worldPos;
                float neuralHeight = dot(neuralDelta, neuralNormal);
                neuralEncodeTap(float[5](
                    sqrt(max(dot(neuralDelta, neuralDelta) - neuralHeight * neuralHeight, 0.0))
                        * neuralInverseRadius,
                    neuralHeight * neuralInverseRadius,
                    dot(neuralSafeNormalize(normalSample, vec3(0.0, 0.0, 1.0)), neuralNormal),
                    occSample,
                    tangentPlaneDist * neuralInverseDistance
                ), neuralToken);
                neuralAttend(neuralToken, neuralQueries, neuralSummary, neuralDenominator);
            }
#endif
        }
        if (count > 0.0) {
          occlusion /= count;
        }
        occlusion = clamp(occlusion, 0.0, 1.0);
        if (occlusion == 0.0) {
          occlusion = 1.0;
        }
#ifdef NEURAL_DENOISE
        // The center token sees the final bilateral AO and is attended to last.
        neuralEncodeCenter(float[6](
            occlusion,
            neuralLogRadius,
            neuralLogFalloff,
            neuralView.x,
            neuralView.y,
            neuralView.z
        ), neuralToken);
        neuralAttend(neuralToken, neuralQueries, neuralSummary, neuralDenominator);
        occlusion = clamp(occlusion + neuralHead(neuralSummary, neuralDenominator), 0.0, 1.0);
#endif
        gl_FragColor = vec4(occlusion, 0.5 + 0.5 * normal);
    }
    `},Lm={};Lm=JSON.parse('{"architecture":"attention-v3-pilot","attention":"softmax","dynamicQueries":true,"formatVersion":5,"globalBias":[0.43783164,0.390473098,-0.366750836,0.457545847,1.24783957,0.00699784793],"globalFeatureInverseStandardDeviation":[10.7762499,1.88629949,1.64968634,3.29934478,3.21772695,4.03633451],"globalFeatureMean":[0.919787943,-0.511195958,0.0420053862,-0.00501916651,0.605369925,0.619415224],"globalWeights":[-0.498237908,0.00670673652,0.00152060343,0.00128561188,0.00402788538,0.00678816251,-0.0771772712,-0.0279826578,0.0977897272,0.00205942709,-0.0353725255,-0.182206243,0.190576792,-0.0336237699,-0.00070780341,0.0742666349,0.173491925,0.145801112,-0.329374939,-0.0119222291,-0.0662056282,0.0013825919,0.00677041663,0.0263287611,0.0992663652,0.0201859679,0.0383115783,-0.000026359543,-0.00154593715,-0.0176638458,0.0704428256,0.0043666712,0.0124633005,-0.0001957161,0.0172951035,0.0125593673],"headBias":[-0.18811132,0.0948965773,-0.150786236,-0.428572297,-0.00361282472,-0.0960760415],"headWeights":[-0.349779695,-0.677614272,-3.78093934,1.48417652,1.78316295,0.60994488,-0.288706988,0.444337457,-3.04828668,0.999919236,0.297454536,2.67425728,1.08167505,-0.211544037,1.94777036,-2.04720473,-1.61533034,-1.81531906,-0.268871456,-1.20682883,0.586696744,0.227941558,1.23713028,-0.84190625,0.180674821,0.381884187,0.599859357,0.418890119,-0.745973527,0.140275851,0.912337899,-0.469980091,-1.29117024,-0.33387661,-0.44176051,-0.569980681,-0.0321310423,-0.940412164,1.12141001,0.311931401,-0.0938786566,-0.372619629,-0.846192956,1.06840897,0.411292642,-0.28959462,0.549422562,0.665704966,-1.43473649,-0.926213086,-3.85320234,2.13647246,4.16946936,2.28430319,0.588012576,0.62458235,0.94133085,-0.169601411,0.492336214,-0.474020123,1.69022059,-0.638055801,-1.68348992,-1.15128028,-2.47793055,-1.34734607,0.529119134,-1.73358035,0.523224115,-0.403759301,3.13058639,0.303418279,-0.56067276,-1.78167748,-2.9246037,1.78488731,2.90296459,0.368824869,0.331644475,0.83219707,-0.573884368,-0.00551610626,-0.354529232,1.12002647,0.302889019,0.321854949,-2.37430382,-0.667644799,-1.48869014,-0.385823399,0.0377837978,-1.04985082,1.54539227,0.000523873721,2.00845528,-0.349108458,-0.870733619,-0.272413194,-1.36521316,1.2990303,1.95638001,-0.188038722,2.37597728,-0.85083878,4.10536909,-2.24729896,-2.61444163,-2.2991221,0.985709906,-0.822150469,1.76610732,0.471102774,-0.672168076,2.13004088,-2.19398046,1.77379632,-2.80547023,0.770871639,0.179960966,0.744262457,-0.174077839,-2.23472333,-0.768576086,1.2851423,0.0923231766,3.01212621,-3.76283717,0.036338076,-1.36663747,1.42400813,-0.524636805,1.24904919,3.52172256,0.470047891,4.02753925,-2.8899672,-0.43113178,-1.76285839,1.62054408,0.93694371,-0.310192972,-0.37270534,-0.217828333,-1.79468119],"headWidth":6,"keyProjectionWeights":[-3.33902812,-0.536267698,2.01714158,1.52569818,0.234675318,-0.0199190751,-0.522996366,0.777009666,-2.96427703,-1.68269777,-1.74668443,-1.21742725,-0.149665803,-0.253768742,-0.130375057,-2.44589424,2.78267646,0.564957738,-0.106041111,1.34391129,2.39121079,-1.09815037,-0.0162310768,-0.94102025,0.592346966,-0.877611339,0.822100461,-0.396209598,1.37087905,0.662701786,-0.33238855,1.07927334,1.17617404,2.15566349,0.447210789,-1.01478684],"name":"frame-invariant-w6-10m","outputBias":-0.000645435241,"outputWeights":[-0.372818261,-0.117125496,-0.0229131225,0.205260545,0.0575807579,0.0352538787],"queryCount":4,"queryFromFirstPassAO":true,"queryProjectionWeights":[0.975692391,-0.855476856,-2.6112597,-1.33616245,0.3828471,3.75650811,-3.08311939,-0.183637097,0.799926639,5.05472469,-0.380684286,1.42757761,-0.550761044,-0.420882851,-2.77289224,0.530017316,0.332260936,6.08533239,-0.96134764,-0.0830586925,-3.43319321,1.98897922,0.527699769,10.3556395,3.0345726,-3.55960488,-1.13525546,-3.76720428,1.21770573,12.4426403,-2.60355425,-2.64093018,0.656545401,4.99599934,1.86864853,-6.22469091,-1.83889711,-0.437748134,0.187218606,4.74110746,2.51226878,8.91660213,-3.11046505,-0.588799357,-0.207253695,2.83699632,0.271253496,18.6212864,1.72839391,-1.38337183,1.96843684,-2.33901262,2.90269828,-1.4839524,-1.8591361,2.04251933,1.77161074,5.4193306,-1.36599183,-3.14757466,-0.182765603,1.29674315,-1.05521429,2.25401402,-0.206811205,-0.963144422,5.71507502,-5.14344263,-0.273849398,-4.3076787,6.69000673,3.99203897,0.315123528,-1.32465971,-3.10114861,-0.0378758125,1.19637573,4.44451952,-3.18032098,1.86546385,-2.12358069,4.2800293,-0.502741039,2.31843925,-6.06618166,2.66684651,4.63418913,9.45241642,-1.13186729,-1.45928359,4.54390574,-3.34962153,4.75198603,-6.77375507,2.47302985,12.7788935,3.34261918,-0.862356305,-1.74229538,-4.1722517,1.20036793,11.4210844,-0.552534938,0.389627963,3.99119306,2.24200583,-0.331534415,-5.28202963,0.189935967,0.173227698,2.12633395,0.24529539,-0.0643746853,3.959975,2.03217721,-1.84745824,0.705346525,-1.83792317,0.959801376,-2.78693771,1.99272621,-1.12983501,1.57759488,-5.68606377,0.390426129,1.56775129,-4.77044725,1.86877048,-1.27339029,8.22656536,-2.00721741,4.65022182,-0.240057006,-1.57647789,0.402640164,1.49630237,1.89653265,-2.45852304,1.37989998,-3.74320769,2.44625449,-2.83335567,6.08127356,-1.23896909],"summaryQueries":[0.105387516,0.454028875,-0.430081159,-0.00702179037,0.264354616,-0.228132203,-0.205108106,-0.776229739,-0.466881812,-0.23857826,0.0964843929,-0.13933751,-0.360518366,-0.146551028,0.245282218,0.021966394,0.156582892,-0.213874325,-0.596480668,-0.122390099,0.559692681,-0.455402851,-0.391503394,0.411942124],"supportedAOSamples":[4,64],"supportedDenoiseSamples":[2,16],"tapCountFeature":false,"tapEncoder":"linear-relu","tapFeatureInverseStandardDeviation":[0.804488063,0.790003598,2.48642254,10.2363062,0.122284018],"tapFeatureMean":[0.467297286,0.156966567,0.804100096,0.919606507,1.74726188],"tapFeatureVersion":5,"tapInputBias":[0.0971546993,-0.196101248,-0.284570098,-0.523338139,0.00586045114,0.0224223025],"tapInputWeights":[0.00661610765,-0.472614795,-0.0546437837,-0.533988655,-1.52223134,-3.41688681,10.5672903,-0.0541227944,0.0142248608,-3.16285706,-0.262887836,-0.757909834,0.036780443,-0.0345010608,-2.91157413,-0.578761101,0.264023542,0.585413754,-0.157820433,-1.02857625,0.0244998131,0.0972569212,0.384179115,0.0317516029,-1.87528634,-2.34754252,11.6873474,-0.0754929557,-0.0365382731,-3.03491616],"tokenWidth":6,"valueProjectionWeights":[1.72991586,0.549711049,-3.3594563,-2.85523748,0.253419191,-1.82095242,1.27579415,0.107942834,-2.52012038,-1.24624097,-0.0739918947,1.59550142,0.0109700505,-0.268934995,0.866448998,0.158989862,0.0336840302,1.64906037,0.925075948,0.61349386,-3.0673039,-2.29413342,0.776243091,-0.186843738,0.648555934,-0.561347127,0.0298922714,-0.641319573,0.356067508,1.07836664,-0.447507739,-0.293157369,0.91070205,0.472602487,-1.01833785,0.504232585],"viewFeatures":true}');var Nm={};Nm=JSON.parse('{"aoCountFeature":true,"architecture":"attention-v3-pilot","attention":"softmax","dynamicQueries":true,"formatVersion":5,"globalBias":[-0.23487520217895508,0.48950883746147156,-0.30546849966049194,0.3173615634441376,0.40140286087989807,0.13670527935028076],"globalFeatureInverseStandardDeviation":[10.773446083068848,1.9641679525375366,1.6521402597427368,3.2980902194976807,3.2336764335632324,4.083446502685547,2.738823413848877],"globalFeatureMean":[0.9217362403869629,-0.4923144578933716,0.025043003261089325,-0.005237828008830547,0.6033159494400024,0.6232529282569885,2.4497241973876953],"globalWeights":[0.0254850871860981,-0.005317260976880789,-0.007180850952863693,-0.011134599335491657,0.16255147755146027,0.09508438408374786,-0.03838718682527542,-0.3525480031967163,-0.0013057778123766184,-0.16403229534626007,-0.0007288795313797891,0.037009816616773605,-0.009373570792376995,-0.01332339271903038,0.014168626628816128,-0.017612656578421593,-0.03153218328952789,-0.06766011565923691,0.0719003677368164,0.15814851224422455,0.0037323313299566507,-0.07866669446229935,0.06905446946620941,0.19048629701137543,0.02467098832130432,0.16497652232646942,-0.14165738224983215,0.09195740520954132,-0.35943859815597534,0.008146993815898895,0.0015961445169523358,0.0015487642958760262,0.01159310806542635,0.06655143946409225,0.005057391710579395,0.018260549753904343,0.033460550010204315,0.02979891747236252,0.0037130878772586584,0.04297925531864166,0.17526447772979736,0.009302761405706406],"headBias":[-0.49185827374458313,0.01934732310473919,0.0871024876832962,-0.21218806505203247,-0.602699875831604,-0.12136935442686081],"headWeights":[1.1111266613006592,-0.22586572170257568,0.7198730707168579,-1.0440499782562256,0.6581113338470459,-0.5818682909011841,-0.6787620186805725,-0.23400487005710602,1.6469072103500366,0.49851536750793457,-0.30568569898605347,-0.9663941264152527,0.5640100836753845,0.6568309664726257,-1.4944493770599365,-0.6121277809143066,0.026223815977573395,1.0962004661560059,-0.2954123020172119,-0.7416629195213318,-1.0015654563903809,0.1011672243475914,-0.2750880718231201,0.18900208175182343,1.8824331760406494,-0.26637592911720276,1.5055253505706787,-1.4948325157165527,0.7318506240844727,0.6958283185958862,-2.680665969848633,0.649141788482666,-0.4300307631492615,2.736664295196533,-2.1459434032440186,-0.18622294068336487,-0.15705765783786774,0.1756553202867508,-0.8836584687232971,-1.3167157173156738,0.48064854741096497,0.24636563658714294,0.8171942830085754,-0.96866375207901,-0.12311527878046036,0.08907859772443771,1.195731520652771,-0.6010469794273376,-0.31442177295684814,0.06256319582462311,-1.1403552293777466,1.0083950757980347,-0.576816201210022,-0.25378674268722534,0.6654301285743713,0.16491831839084625,-0.6477665305137634,-0.08394690603017807,-1.187951922416687,2.8633618354797363,-1.0537290573120117,-0.6821820735931396,-0.27677592635154724,-0.4933861494064331,0.21415925025939941,-0.6251292824745178,1.0035784244537354,0.8126304745674133,1.3597149848937988,-0.7649092674255371,1.516508936882019,-1.4109125137329102,-0.7758139967918396,-0.0921848714351654,-0.44705119729042053,0.5487695932388306,-0.3681693375110626,-0.3481566309928894,-3.7185323238372803,1.2142832279205322,-0.9279266595840454,2.0219886302948,0.7140060663223267,2.4866034984588623,2.372790575027466,-0.6958968639373779,0.3724961578845978,-0.9226368069648743,-1.1621181964874268,-1.0456132888793945,-0.3726767897605896,-0.6010353565216064,-0.5882084369659424,0.04617524892091751,-1.1128591299057007,-0.7252252697944641,0.13949793577194214,0.21132798492908478,-0.0711992084980011,-0.9696488380432129,0.810234785079956,-0.2613503932952881,-1.744551420211792,-1.3586777448654175,0.23254269361495972,2.1415467262268066,-1.0351390838623047,1.022532343864441,1.313363790512085,0.4526016414165497,-0.748141348361969,-1.034693956375122,0.25396692752838135,-0.07268429547548294,0.5651341676712036,0.349802166223526,0.82906174659729,-0.6540957689285278,1.0928452014923096,-0.6196309924125671,-2.2302732467651367,0.3302135467529297,-2.3436026573181152,2.132598876953125,-0.9235839247703552,-0.6759827136993408,2.1004369258880615,-1.3787437677383423,1.6141383647918701,-3.3350090980529785,3.1086294651031494,0.2884121239185333,0.6482406854629517,-0.13405828177928925,0.6876323819160461,1.7825440168380737,-0.6432068943977356,-0.7366701364517212,0.15928620100021362,1.4169843196868896,0.14321061968803406,-0.9000707268714905,-1.8254214525222778,0.9403988122940063],"headWidth":6,"keyProjectionWeights":[1.968758225440979,0.06029555946588516,1.6496589183807373,0.1969003528356552,0.5812652707099915,-0.49263983964920044,-1.4162286520004272,0.6467267870903015,0.9389017820358276,-0.5666568279266357,0.09210626035928726,0.0154453469440341,1.9790271520614624,-0.6524197459220886,0.3852829337120056,-1.0139862298965454,1.4543485641479492,-1.4742259979248047,0.8402373790740967,-1.6299901008605957,0.5867784023284912,0.180627703666687,0.055871233344078064,-0.4523128867149353,-0.5280774235725403,1.2441636323928833,-1.3873804807662964,0.446940541267395,-1.6125956773757935,0.6829583644866943,-0.19958287477493286,0.5077139139175415,1.8004628419876099,-1.0888164043426514,-2.082960844039917,1.764892339706421],"name":"low-end-ao4-8-taps2-8-w6-10m","outputBias":-0.00394976744428277,"outputWeights":[0.09832457453012466,-0.1482764333486557,-0.08873635530471802,-0.403469443321228,-0.07190576940774918,0.09040576219558716],"queryCount":4,"queryFromFirstPassAO":true,"queryProjectionWeights":[-0.7426049709320068,-0.5719303488731384,-3.193450927734375,-0.9577654600143433,0.40415704250335693,-6.56830358505249,-1.1922619342803955,2.4809250831604004,1.2940878868103027,3.264608383178711,-3.5458452701568604,1.3190993070602417,0.7067117691040039,0.32265281677246094,3.1459200382232666,-2.2284884452819824,1.82660710811615,-2.1711184978485107,-2.0983083248138428,-1.545684814453125,-0.24569042026996613,0.03336392343044281,-0.7557753324508667,-4.336874008178711,0.7772427201271057,1.1340705156326294,0.39808061718940735,-0.6557901501655579,-0.717821478843689,0.36376991868019104,-4.532812595367432,2.2300631999969482,-2.299959421157837,-0.1159333810210228,-1.139514684677124,2.038274049758911,-2.1567769050598145,-1.2255606651306152,-2.2613525390625,-0.06955213844776154,0.686713695526123,-2.4105632305145264,1.5480830669403076,0.08907312154769897,2.8444554805755615,0.7416970729827881,-0.2882023751735687,-0.07773427665233612,1.5392664670944214,1.045050024986267,1.26668119430542,-0.4849325120449066,0.35273799300193787,-0.03617783635854721,-0.13010932505130768,-1.1637448072433472,0.429253488779068,0.06385817378759384,0.2689800560474396,-1.339846134185791,-0.4639604985713959,1.805208683013916,0.8485044836997986,0.4042709171772003,-2.134558916091919,0.14060381054878235,0.7928856015205383,-0.014814537018537521,-0.7591497898101807,-0.09340336173772812,0.33959105610847473,0.3742930293083191,-1.9727059602737427,-0.8598183393478394,-1.752785086631775,0.2700415551662445,1.018426537513733,-2.5465080738067627,0.39994364976882935,-0.2866238057613373,1.853872537612915,-0.18617753684520721,0.3271365165710449,-0.4264972507953644,0.15499892830848694,0.7698414325714111,-2.9017550945281982,-0.3716241717338562,-0.46667245030403137,0.051073987036943436,0.25917312502861023,-0.4696865975856781,-1.3365131616592407,0.13455919921398163,0.09333230555057526,-0.7994267344474792,-1.4478063583374023,1.7429078817367554,0.47980016469955444,0.34636157751083374,-1.822554588317871,-1.5870182514190674,-0.9792371988296509,-0.2771056294441223,-3.4887828826904297,0.16184262931346893,0.11151053011417389,0.016441740095615387,0.4298795163631439,-0.012944431975483894,-2.3875114917755127,0.1880328208208084,-0.6474562883377075,-2.384657621383667,0.10586823523044586,0.09706966578960419,2.174907922744751,0.2628093659877777,-0.39121437072753906,0.8147315382957458,-0.21277876198291779,-0.3848346173763275,2.1808743476867676,-0.6166099309921265,1.595718502998352,0.0595792680978775,-0.6556687951087952,-1.1998558044433594,-1.393308401107788,0.17007943987846375,0.4996064305305481,0.14873987436294556,0.3305904269218445,0.3763549327850342,2.4247405529022217,-0.1099848523736,-0.4249989688396454,-1.2989078760147095,-0.6244494318962097,-0.6966514587402344,-3.378746509552002,-0.09526723623275757,0.9617002606391907,0.18756191432476044],"summaryQueries":[-1.3059139251708984,0.4513107240200043,-2.322615385055542,-0.4083015024662018,0.5291218757629395,-0.4556257128715515,-1.1942349672317505,0.32890892028808594,-0.21246710419654846,0.02615520730614662,0.20038092136383057,-0.6428561210632324,-0.34424054622650146,-0.26338937878608704,-0.0962071642279625,-0.018075427040457726,1.3589818477630615,-0.06518024206161499,-0.22449712455272675,0.1584227979183197,-0.4284190237522125,-0.6464412808418274,-0.17804966866970062,-0.6673154830932617],"supportedAOSamples":[4,8],"supportedDenoiseSamples":[2,8],"tapCountFeature":false,"tapEncoder":"linear-relu","tapFeatureInverseStandardDeviation":[0.8376936316490173,0.8167747855186462,2.484034538269043,10.07677173614502,0.11785588413476944],"tapFeatureMean":[0.46911320090293884,0.15568889677524567,0.8032788038253784,0.9206308126449585,1.809395432472229],"tapFeatureVersion":5,"tapInputBias":[0.5654292702674866,0.7262413501739502,-1.026995301246643,-0.14545153081417084,0.08620049804449081,-0.32537832856178284],"tapInputWeights":[0.017292853444814682,0.769314169883728,-0.2591651678085327,-0.15575125813484192,0.7818280458450317,-0.8210893869400024,0.4458440840244293,-0.06454126536846161,0.030049528926610947,-0.8847028017044067,-0.10588371008634567,-7.126821517944336,0.036367520689964294,0.034571573138237,-1.8666346073150635,-2.680792808532715,2.527808666229248,0.06735005229711533,-0.004615016747266054,1.3495070934295654,-0.0020523848943412304,-2.1540005207061768,-0.04858970269560814,-0.7296149730682373,-1.3557016849517822,-1.03042733669281,-0.8479847311973572,-0.07003267109394073,-0.9329867959022522,-2.451733350753784],"tokenWidth":6,"valueProjectionWeights":[0.8635621070861816,-0.3634067177772522,1.4282466173171997,-0.16784507036209106,0.8722880482673645,-0.7474117279052734,-1.572554349899292,0.011807848699390888,0.14296934008598328,0.8244637250900269,-0.1024855449795723,0.3010793924331665,0.21295760571956635,-0.36780381202697754,1.778749942779541,0.27103766798973083,-0.1235288754105568,0.37399497628211975,1.1257693767547607,-0.9169410467147827,3.380439043045044,0.12439541518688202,-0.1989397555589676,-0.15462400019168854,1.5927190780639648,0.41355714201927185,-0.569654643535614,0.8420050144195557,-0.8163355588912964,0.333870530128479,1.0588184595108032,-1.1987265348434448,0.4775378108024597,-0.05230499058961868,1.1195310354232788,-0.7227171063423157],"viewFeatures":true}');var Fm={};Fm=JSON.parse('{"aoCountFeature":false,"architecture":"attention-v3-pilot","attention":"softmax","dynamicQueries":true,"formatVersion":5,"globalBias":[0.3415367603302002,0.4082188010215759,-0.16684558987617493,-0.09623096138238907,0.40162110328674316,0.6870759725570679],"globalFeatureInverseStandardDeviation":[14.32778263092041,1.884121298789978,1.652080774307251,3.365184783935547,3.1075286865234375,4.699100494384766],"globalFeatureMean":[0.9555400013923645,-0.5114423036575317,0.04568067193031311,0.001569038606248796,0.5547776818275452,0.6745914220809937],"globalWeights":[-0.22830034792423248,-0.051094744354486465,-0.344512015581131,0.007089327555149794,-0.043348051607608795,-0.09276396036148071,-0.05486375093460083,0.18106424808502197,0.1694583147764206,-0.023197153583168983,0.09547806531190872,0.05922706425189972,-0.15566955506801605,0.0845736637711525,0.11941134184598923,-0.01296475250273943,-0.09078185260295868,-0.4673057794570923,-0.07078322023153305,0.03164277970790863,0.02300436422228813,0.007936311885714531,0.031124748289585114,0.6225715279579163,0.1750756949186325,0.10866374522447586,0.08524356782436371,0.00658439751714468,-0.0668456107378006,-0.13015305995941162,0.3342185914516449,0.1907544583082199,0.20439626276493073,-0.018428325653076172,0.18159537017345428,0.22900885343551636],"halfResolution":true,"headBias":[-0.11416810005903244,0.07964055985212326,-0.06806863099336624,0.0038501343224197626,0.040354009717702866,0.06674038618803024],"headWeights":[-0.4640994369983673,0.018926702439785004,-0.13533449172973633,-0.22938643395900726,0.009525771252810955,-0.3001689016819,0.02202548086643219,0.2453767955303192,0.2933403551578522,0.24952922761440277,-0.7516289949417114,-0.01392917800694704,0.9657450914382935,1.0238590240478516,-0.36432692408561707,-0.06545613706111908,-0.16991490125656128,-0.4894498586654663,-0.3495199680328369,-0.6644460558891296,0.053451452404260635,-0.14739912748336792,0.14740459620952606,1.1581701040267944,-0.9495205879211426,0.30856919288635254,-0.8731852769851685,-0.5671781897544861,0.13287201523780823,-0.2512269616127014,1.2776426076889038,-0.07583127170801163,0.8658038973808289,0.6850570440292358,-0.47873616218566895,0.5940101146697998,-0.3332737684249878,0.5447549819946289,-0.559345543384552,-0.4433456063270569,-0.08191245049238205,-0.4857386350631714,0.235487699508667,-0.7909494042396545,0.661185622215271,-0.09463835507631302,0.4860266149044037,0.06314943730831146,-0.9830819964408875,0.06097106263041496,-0.3883771300315857,-1.0524128675460815,-0.0041238171979784966,-0.5205481052398682,-0.12415190041065216,0.1452372521162033,0.023789944127202034,1.2265452146530151,-0.43104827404022217,-0.2516288161277771,0.15755632519721985,0.11786606907844543,0.20667603611946106,-1.383582353591919,-0.1548992246389389,-0.26000967621803284,0.9690282940864563,-0.5563746094703674,0.43293341994285583,0.9071518778800964,0.69586580991745,0.49070027470588684,0.7428987622261047,-0.08652815222740173,0.7734517455101013,0.4622238278388977,-0.40358197689056396,-0.156002014875412,-0.7825685739517212,-0.23884020745754242,-0.5168832540512085,-0.5263991355895996,0.47761040925979614,0.6888848543167114,1.8525972366333008,0.40238267183303833,-0.10582409799098969,-1.480552315711975,1.047361135482788,-0.19110719859600067,-1.2935211658477783,0.14398373663425446,-0.24178177118301392,0.9450215101242065,-1.0469677448272705,-0.36496612429618835,0.15291893482208252,-0.23055820167064667,0.32076141238212585,-0.0033461370039731264,0.08584912866353989,-0.028479479253292084,-0.7471737265586853,-0.05064994469285011,0.3379823863506317,-0.25828948616981506,-0.6537284851074219,-0.694736123085022,0.4832485318183899,0.840389609336853,-0.45775526762008667,0.10633621364831924,-0.06729532778263092,-0.48524561524391174,0.08653950691223145,-0.44572219252586365,-0.10908707976341248,-0.03414439037442207,0.4199244976043701,1.0342738628387451,0.7314791679382324,-0.13269861042499542,0.4169081747531891,0.5329394340515137,0.0542592778801918,0.1498338282108307,-1.1465983390808105,0.09329517930746078,-0.9296138286590576,-1.5018470287322998,0.35964053869247437,-0.13306088745594025,0.21683169901371002,0.001978742890059948,-0.003005517413839698,0.08595708012580872,0.10927268117666245,0.14567796885967255,0.4596860706806183,-0.017128631472587585,0.4522404074668884,0.40431687235832214,-0.2267376035451889,-0.15480786561965942],"headWidth":6,"keyProjectionWeights":[1.0743968486785889,-0.31522753834724426,-0.13789422810077667,-0.6588653326034546,-0.07561295479536057,-0.9335454702377319,-0.01487213745713234,-1.3802809715270996,0.8195410370826721,1.102952241897583,-0.8498378396034241,0.706190288066864,-1.966288447380066,1.1210136413574219,-0.5516120791435242,-1.0897433757781982,1.0223802328109741,-1.3140889406204224,0.20167534053325653,0.9976780414581299,0.4491519331932068,-0.40820834040641785,0.8151915669441223,-0.7031775116920471,-0.23721280694007874,0.008917578496038914,-1.076572060585022,0.03306635841727257,-0.2085762768983841,-0.43795111775398254,0.09096845239400864,0.8193746209144592,0.09645097702741623,-0.5284878015518188,-0.6070249676704407,0.952181339263916],"name":"halfres-r24-w6-10m","outputBias":-0.001141887973062694,"outputWeights":[-0.08033348619937897,-0.11312445253133774,0.05444560572504997,0.05276890844106674,-0.06606808304786682,0.07891061902046204],"queryCount":4,"queryFromFirstPassAO":true,"queryProjectionWeights":[-0.8364990949630737,-3.0233566761016846,-0.3442854583263397,-1.083615779876709,1.6908210515975952,-0.9886903166770935,1.1950870752334595,0.6742460131645203,-0.6858260035514832,1.6143404245376587,3.0980851650238037,4.898868560791016,0.5032519102096558,-2.0328736305236816,0.0007768122013658285,-0.1973840743303299,2.993817090988159,-0.18793244659900665,-0.6154602766036987,-1.5944818258285522,0.3907843828201294,2.5655364990234375,-1.063948631286621,1.5036771297454834,-1.1844741106033325,-1.8838146924972534,0.6615119576454163,0.5850620269775391,-3.0083751678466797,0.9452061057090759,1.6498812437057495,-0.04793442785739899,-0.6147639155387878,-4.572556018829346,5.464226722717285,1.0062377452850342,0.6215742826461792,-0.7856212854385376,0.41761279106140137,0.1742991805076599,-1.1416757106781006,0.5232507586479187,1.8533458709716797,-0.46134254336357117,-0.436107337474823,0.508152186870575,2.248513698577881,1.1985458135604858,0.44868004322052,-0.4089008867740631,0.447164386510849,0.03767639771103859,0.8541422486305237,0.5278031826019287,0.561639130115509,-1.3058439493179321,0.24192160367965698,0.24033910036087036,0.5725159645080566,1.3959643840789795,-1.3122018575668335,0.684934675693512,0.3693007230758667,-0.02337006852030754,-0.002009764313697815,0.2245292216539383,1.8006508350372314,-0.9181729555130005,0.7256668210029602,-0.5521589517593384,-0.770067572593689,0.5162780284881592,-0.0628119558095932,-0.3567149341106415,0.4567009210586548,-0.09375373274087906,-1.1909592151641846,0.2829681932926178,0.3646962642669678,-0.35244184732437134,-0.7048134803771973,0.274361789226532,1.7396624088287354,0.9223706126213074,-0.07499420642852783,-0.06437613070011139,0.07612618058919907,-0.35587361454963684,-0.9122102856636047,0.38134026527404785,0.00507856672629714,-0.47192129492759705,-0.17764882743358612,-0.5668477416038513,1.3999978303909302,0.4975797235965729,-0.2864972651004791,0.28085026144981384,0.1488514244556427,-0.5350532531738281,-0.4610328674316406,0.3033447265625,1.2363266944885254,-0.5562520027160645,-0.666741132736206,-0.12524576485157013,0.530405580997467,0.3076270520687103,-0.25928106904029846,0.20386068522930145,0.11411076039075851,0.356564998626709,-1.474789023399353,-0.0022542462684214115,0.769967794418335,-0.21853111684322357,-0.16907602548599243,1.2655582427978516,2.348046064376831,0.9514631628990173,-0.002333088079467416,0.2552780508995056,0.07524729520082474,0.3060106039047241,-1.007356882095337,0.39073076844215393,-0.3431692123413086,-0.7208309769630432,-0.07652191072702408,0.8514524698257446,1.5842790603637695,0.7932853102684021,-0.49217814207077026,0.11068519949913025,0.4871797263622284,0.05158176273107529,1.0105245113372803,0.7907965779304504,-0.16744866967201233,0.20696884393692017,-1.7004191875457764,0.5724795460700989,-0.28956687450408936,-0.38299575448036194],"summaryQueries":[-0.6831215620040894,0.6311867833137512,-0.8240194320678711,-0.21020881831645966,0.37452322244644165,0.7811359763145447,-0.8128119111061096,-0.037001919001340866,0.6393308043479919,-0.30988550186157227,-0.293872594833374,-0.6090259552001953,-0.42756932973861694,0.12270799279212952,0.09413067996501923,0.13644303381443024,0.6673937439918518,-0.06420466303825378,-0.04550953954458237,0.7849200963973999,0.11615078151226044,-0.8335475325584412,-0.18970483541488647,-0.8479589223861694],"supportedAOSamples":[4,64],"supportedDenoiseSamples":[2,16],"tapCountFeature":false,"tapEncoder":"linear-relu","tapFeatureInverseStandardDeviation":[1.129726529121399,1.0906636714935303,3.25871205329895,13.365403175354004,0.169048473238945],"tapFeatureMean":[0.393989235162735,0.02706373855471611,0.8846182823181152,0.9539855718612671,0.9779379367828369],"tapFeatureVersion":5,"tapInputBias":[-0.05968135967850685,0.40128645300865173,0.3676106631755829,0.43632081151008606,0.2667112648487091,-0.28360697627067566],"tapInputWeights":[0.1367875188589096,-0.11661709100008011,-0.3707384467124939,-0.08733858168125153,1.951775312423706,-2.295248031616211,3.7642486095428467,-0.14622488617897034,0.2124585211277008,-1.09938383102417,0.27411553263664246,-0.9121370315551758,0.2122669517993927,0.15696923434734344,-4.478344917297363,-3.043544054031372,1.72374427318573,-0.17449459433555603,0.22755563259124756,-1.3451639413833618,0.16430269181728363,-0.37391841411590576,-0.014916449785232544,-0.625052809715271,-1.0245423316955566,-0.9597188234329224,1.5213099718093872,0.1632615476846695,-0.42775213718414307,-0.5722843408584595],"tokenWidth":6,"valueProjectionWeights":[-0.5791106224060059,-0.5383517742156982,-0.42644476890563965,0.8547752499580383,0.13658058643341064,-0.6452930569648743,-0.34030798077583313,0.16021066904067993,-1.0805267095565796,0.5308062434196472,0.2891160547733307,-0.295070081949234,-0.30386441946029663,0.5528252124786377,0.3455732464790344,-0.6142981648445129,-0.011208402924239635,-0.3313365876674652,1.2750017642974854,-0.15464529395103455,0.45798465609550476,0.015851326286792755,-1.2394341230392456,1.51675283908844,0.7760326862335205,-1.568787693977356,0.698053240776062,0.8221307992935181,-0.3420703709125519,0.5127549171447754,-0.6207800507545471,0.027017507702112198,0.4534338414669037,-0.22769692540168762,-0.43250134587287903,0.6465526223182678],"viewFeatures":true}');var Um={};Um=JSON.parse('{"aoCountFeature":true,"architecture":"attention-v3-pilot","attention":"softmax","dynamicQueries":true,"formatVersion":5,"globalBias":[-0.3198130428791046,0.4621964693069458,0.11979507654905319,-0.3362836241722107,-0.03246693313121796,0.36117494106292725],"globalFeatureInverseStandardDeviation":[13.75318431854248,1.9015464782714844,1.5972281694412231,3.3482253551483154,3.1128716468811035,4.714102745056152,2.82527494430542],"globalFeatureMean":[0.9555054903030396,-0.5014526844024658,0.02391631156206131,0.002844449831172824,0.5547052025794983,0.6744586825370789,2.4688093662261963],"globalWeights":[-0.011659174226224422,0.03575826436281204,0.0659068375825882,-0.005945529788732529,0.09485199302434921,0.7067717909812927,-0.013656503520905972,0.10924661159515381,-0.0021182671189308167,0.0011400303337723017,-0.0005970761412754655,-0.014494558796286583,-0.05558965355157852,-0.009519142098724842,0.13093283772468567,-0.0008799858624115586,-0.06892896443605423,0.006082552019506693,-0.021069327369332314,-0.008815400302410126,-0.031907256692647934,1.0449752807617188,-0.06077992171049118,0.018840966746211052,-0.0030590512324124575,-0.02545272558927536,-0.06604462116956711,-0.01738095097243786,-0.3082149922847748,-0.12470187246799469,-0.3938072621822357,-0.006867499090731144,-0.0894615650177002,-0.1576204150915146,-0.06304008513689041,-0.02727997489273548,-0.09531105309724808,0.16344937682151794,-0.0011814470635727048,-0.11285676062107086,-0.20248013734817505,0.007925343699753284],"halfResolution":true,"headBias":[-0.005491150077432394,0.09067370742559433,0.38472336530685425,0.3219999670982361,-0.3463800251483917,0.1648607850074768],"headWeights":[0.12697002291679382,1.486151933670044,-0.6321180462837219,1.0358647108078003,0.19681382179260254,1.0987634658813477,-2.400468349456787,2.185788869857788,0.3948235809803009,-0.07627931237220764,1.1911675930023193,2.200221300125122,0.6626771092414856,-0.37286797165870667,-1.6102510690689087,0.040450505912303925,-0.7545972466468811,-2.2289867401123047,1.1527806520462036,-0.26928940415382385,0.6136049032211304,-1.1754579544067383,-0.4376399517059326,-0.5459316372871399,0.0010903991060331464,0.6588382124900818,-0.34718120098114014,-0.37239518761634827,0.024124285206198692,0.6609070301055908,-0.710561990737915,0.21747325360774994,0.6900713443756104,0.4795707166194916,0.3859097361564636,0.06570284813642502,0.3022500276565552,0.011044642888009548,-0.07519306242465973,-0.217575803399086,-0.7890531420707703,-0.7999507188796997,0.5893385410308838,-0.840714693069458,-0.12399818748235703,0.07027088850736618,0.12362434715032578,0.1724563091993332,-0.16638433933258057,0.479497492313385,-0.1266680806875229,0.07807710021734238,0.19778770208358765,0.9826390147209167,0.0045632487162947655,-0.9945358037948608,0.4166831076145172,-0.6617562174797058,0.435362845659256,-0.4251214265823364,0.042026881128549576,1.0004266500473022,-0.42482319474220276,0.10521756112575531,-0.6241959929466248,-0.08027149736881256,-0.029701415449380875,-0.001538985874503851,-0.032443657517433167,0.20462368428707123,0.01400839164853096,-0.07756165415048599,-0.35733434557914734,-0.07182656973600388,-0.03510478883981705,-0.03367917984724045,-0.6418298482894897,-0.16706225275993347,0.009849101305007935,0.7374500632286072,-1.7371770143508911,-0.9573900103569031,-1.595025897026062,-0.32510197162628174,0.21796202659606934,-0.061913639307022095,-0.04327717050909996,0.4143458902835846,1.2904736995697021,0.38356146216392517,-0.568250834941864,0.1093679741024971,0.6875637173652649,-0.020610814914107323,0.5238576531410217,0.7289501428604126,-0.09038779139518738,0.7243658900260925,-0.5790347456932068,-0.05818081647157669,-0.21121671795845032,0.2240002304315567,-0.5271614193916321,-0.6503554582595825,0.13784991204738617,0.083452507853508,0.20016145706176758,0.17993955314159393,0.08826418966054916,0.4003436863422394,-0.104472815990448,-0.17553770542144775,-0.38760995864868164,0.03262068331241608,0.8973648548126221,-0.4956895112991333,0.23113630712032318,0.2059357762336731,0.16896586120128632,-0.4677483141422272,0.21322685480117798,-0.19283628463745117,0.4886004626750946,0.2877121567726135,0.229716956615448,-0.4374759793281555,0.43165263533592224,-0.14368227124214172,-0.8074246048927307,0.03832073509693146,0.8028852343559265,-0.4065983295440674,-0.9018722772598267,0.5889996290206909,1.1141420602798462,-0.8406279683113098,-0.581637442111969,1.268032431602478,0.21262231469154358,-0.0448884479701519,-0.5887182354927063,0.20177946984767914,-0.4357456862926483,-0.7045614123344421],"headWidth":6,"keyProjectionWeights":[0.3196025788784027,0.41115787625312805,0.5520728826522827,1.5160213708877563,-0.1650206744670868,-0.6802523136138916,-0.6249227523803711,-0.8044249415397644,0.8723970651626587,-0.1537444293498993,0.978257954120636,0.5356707572937012,0.38293805718421936,-0.7429642081260681,-0.14657729864120483,-0.8046625256538391,0.5713147521018982,-1.272758960723877,-0.8102282881736755,0.2579136788845062,1.8006619215011597,-3.361179828643799,-0.12005804479122162,-0.5009894967079163,-1.1810256242752075,-0.3583584427833557,-0.0739733874797821,0.15955999493598938,0.40309274196624756,-0.37445375323295593,0.3187107741832733,0.6644556522369385,-0.07355386018753052,-1.1062809228897095,0.08947483450174332,0.08639319241046906],"name":"halfres-lowend-ao4-8-taps2-8-r24-w6-10m","outputBias":-0.008064254187047482,"outputWeights":[0.05921441689133644,-0.11912118643522263,0.12144560366868973,0.07663485407829285,-0.15401549637317657,0.08530080318450928],"queryCount":4,"queryFromFirstPassAO":true,"queryProjectionWeights":[0.9439855813980103,0.2634672522544861,-2.798868179321289,1.28986394405365,0.015298767015337944,-1.0957112312316895,0.22253455221652985,-0.9855132102966309,-0.11677511036396027,-0.7050121426582336,-0.5463969111442566,0.36258527636528015,0.404987096786499,0.8095003366470337,-0.3161497712135315,1.5516482591629028,0.3189839720726013,-0.519627571105957,-0.43169212341308594,-2.062901020050049,2.0220491886138916,-2.6193349361419678,-0.5738628506660461,-0.007839156314730644,0.20730368793010712,0.3266517221927643,1.0123913288116455,1.2757887840270996,0.7285013794898987,-1.5216072797775269,-0.18242749571800232,-0.1601787954568863,-0.3352344334125519,1.1276977062225342,0.22801077365875244,-0.19539566338062286,-0.14803293347358704,-2.357962131500244,-2.9891157150268555,0.5116599202156067,-0.505539059638977,-0.28880056738853455,0.14494404196739197,-0.9457935690879822,-2.6363792419433594,-0.03499924764037132,-0.20277877151966095,-0.40832045674324036,0.7324828505516052,0.5909420251846313,0.05086839199066162,0.7301332354545593,0.4303695857524872,0.016722282394766808,-0.8610791563987732,-1.8339946269989014,1.310667634010315,-1.5207628011703491,-0.009985758922994137,0.4485096335411072,-0.04359700158238411,-0.6340705156326294,2.8351168632507324,-0.012090243399143219,0.48313698172569275,-0.5672005414962769,0.2623421251773834,-1.9412641525268555,-4.415369033813477,1.308350920677185,0.34898725152015686,-1.304937720298767,-0.7426295876502991,0.9071046113967896,1.6402188539505005,-0.8991245031356812,-0.5255399346351624,0.2967768609523773,0.17994362115859985,1.6290701627731323,-1.4749226570129395,-0.3682224154472351,0.053420890122652054,-0.5845384001731873,0.8563029170036316,-1.2358616590499878,-0.5046566724777222,0.7880385518074036,0.25138530135154724,0.05738065391778946,-0.46602511405944824,-0.43377381563186646,0.24630382657051086,-0.9830443859100342,0.1665915995836258,0.6318179965019226,-0.5698667168617249,-1.0392647981643677,1.8079851865768433,0.24400252103805542,0.3969854414463043,0.0694936141371727,-0.2979617416858673,-0.1347111314535141,0.014600541442632675,0.20383712649345398,0.4279293417930603,-0.056503064930438995,-0.12996114790439606,-1.782130241394043,-0.10443630814552307,1.2110345363616943,-0.0820847675204277,-0.36476296186447144,0.39254459738731384,0.09328363090753555,-2.6527786254882812,0.05625227466225624,0.027634616941213608,-1.1020320653915405,0.29280638694763184,0.6204910278320312,-1.8372011184692383,0.5345343947410583,0.11145419627428055,0.40972527861595154,0.26381367444992065,0.40174195170402527,0.5196073651313782,-1.3149847984313965,0.133244127035141,-0.14544466137886047,0.18221737444400787,-0.2907179594039917,2.59808611869812,1.2028559446334839,0.16173136234283447,-0.04112636297941208,-0.577499508857727,-0.349185585975647,0.9895521998405457,0.07286140322685242,0.13262540102005005,0.728203296661377],"summaryQueries":[-0.6004841923713684,0.4441118538379669,-0.5248870849609375,-0.4831331670284271,0.3529265820980072,0.4784294664859772,-0.26624274253845215,0.47364991903305054,0.20335544645786285,-0.34292635321617126,0.2609531283378601,-0.9677605628967285,-0.5737055540084839,0.28534114360809326,0.161922886967659,0.3595702052116394,0.8298744559288025,-0.25901392102241516,-0.26474785804748535,0.6882280111312866,0.2539561688899994,-0.7672181725502014,-0.335147887468338,-0.7452542185783386],"supportedAOSamples":[4,8],"supportedDenoiseSamples":[2,8],"tapCountFeature":false,"tapEncoder":"linear-relu","tapFeatureInverseStandardDeviation":[1.1515717506408691,1.0871944427490234,3.143930435180664,12.819302558898926,0.16889989376068115],"tapFeatureMean":[0.4169483482837677,0.027962181717157364,0.8749999403953552,0.9536586403846741,1.0255751609802246],"tapFeatureVersion":5,"tapInputBias":[0.19159507751464844,0.6269030570983887,0.6338620781898499,0.5564900636672974,0.35316258668899536,-0.2602163851261139],"tapInputWeights":[0.896274209022522,-6.723811626434326,-0.5586385726928711,0.18324045836925507,1.0927767753601074,0.07140769809484482,5.00568151473999,-0.27998945116996765,-0.13933396339416504,1.2269103527069092,0.6970008611679077,-5.501674175262451,0.18685966730117798,0.044365085661411285,-1.9498289823532104,0.12290377169847488,-0.9575690627098083,0.41391539573669434,0.32891175150871277,-1.7544350624084473,-3.2326886653900146,5.646435737609863,-0.16970933973789215,-0.040028393268585205,-1.3030297756195068,-5.924145221710205,-0.22688867151737213,-0.05720207467675209,0.27684393525123596,-2.4887847900390625],"tokenWidth":6,"valueProjectionWeights":[-0.17890113592147827,0.035887137055397034,-0.6631529331207275,0.7090420126914978,0.5978066325187683,-0.21369442343711853,-0.248879536986351,-0.4442882537841797,-0.3240104913711548,-0.08670275658369064,0.12696222960948944,0.08949488401412964,-0.6833963990211487,0.1935519278049469,1.2395929098129272,-0.8060399889945984,-0.37402594089508057,-0.0259151142090559,-0.17773492634296417,0.5507774949073792,-0.18875859677791595,0.38419610261917114,-0.5286281704902649,0.39932018518447876,0.47954198718070984,-0.21882106363773346,-0.3402658998966217,0.9642471075057983,-0.10009662806987762,-0.1036665216088295,-0.06740610301494598,0.10254493355751038,-0.5368606448173523,0.5164257884025574,-0.0014515522634610534,-0.30093300342559814],"viewFeatures":true}');var Xa=[qt(Nm),qt(Lm),qt(Um),qt(Fm)],fl=5,Pd=6,oy=n=>{let e=n.tokenWidth,t=n.queryCount*e,i=Pd+(n.aoCountFeature?1:0);return[["tapInputWeights",e*fl],["tapInputBias",e],["tapFeatureMean",fl],["tapFeatureInverseStandardDeviation",fl],["globalWeights",e*i],["globalBias",e],["globalFeatureMean",i],["globalFeatureInverseStandardDeviation",i],["summaryQueries",t],["queryProjectionWeights",t*e],["keyProjectionWeights",e*e],["valueProjectionWeights",e*e],["headWeights",n.headWidth*t],["headBias",n.headWidth],["outputWeights",n.headWidth]]},Am=n=>n?.length===2&&n.every(Number.isInteger)&&n[0]>=1&&n[0]<=n[1];for(let n of Xa)if(n.architecture!=="attention-v3-pilot"||n.formatVersion!==5||n.halfResolution!==void 0&&typeof n.halfResolution!="boolean"||!Am(n.supportedAOSamples)||!Am(n.supportedDenoiseSamples)||n.supportedDenoiseSamples[1]>16||!n.dynamicQueries||!n.queryFromFirstPassAO||!n.viewFeatures||n.tapCountFeature||n.tapFeatureVersion!==5||n.tapEncoder!=="linear-relu"||n.attention!=="softmax"||![n.tokenWidth,n.queryCount,n.headWidth].every(e=>Number.isInteger(e)&&e>0)||!Number.isFinite(n.outputBias)||oy(n).some(([e,t])=>n[e]?.length!==t||n[e].some(i=>!Number.isFinite(i))))throw new Error(`The bundled N8AO neural denoise model ${n.name} has an unsupported layout.`);var Rm=([n,e],t)=>t>=n&&t<=e,Om=(n,e,t=!1)=>Xa.find(i=>!!i.halfResolution==!!t&&Rm(i.supportedAOSamples,n)&&Rm(i.supportedDenoiseSamples,e))??null,Bm=n=>{if(!Number.isFinite(n))throw new Error("The bundled N8AO neural model contains a non-finite value.");if(n===0)return"0.0";let e=Math.fround(n).toPrecision(9).replace(/\.?0+(e|$)/,"$1");return/[.eE]/.test(e)?e:`${e}.0`},hu=(n,e)=>n===0?null:`${Bm(n)} * ${e}`,uu=n=>n===0?null:Bm(n),fu=n=>n.filter(Boolean).join(" + ")||"0.0",Un=n=>Array.from({length:n},(e,t)=>t),Cm=(n,e,t,i,s,r,a=[])=>{let o=r+a.length;return Un(s).map(c=>{let l=e[c],h=Un(o).map(u=>{let d=n[c*o+u]*i[u];return l-=d*t[u],d});return a.forEach((u,d)=>{l+=h[r+d]*u}),{offset:l,coefficients:h.slice(0,r)}})},Dm=(n,e,t)=>`
    void ${n}(float raw[${t}], out float token[NEURAL_TOKEN_WIDTH]) {
${e.map(({offset:i,coefficients:s},r)=>`        token[${r}] = max(${fu([uu(i),...s.map((a,o)=>hu(a,`raw[${o}]`))])}, 0.0);`).join(`
`)}
    }
`,Pm=n=>`float[${n}](${new Array(n).fill("0.0").join(", ")})`,ly=(n,e)=>{let t=n.tokenWidth,i=n.queryCount,s=n.headWidth,r=i*t,a=Dm("neuralEncodeTap",Cm(n.tapInputWeights,n.tapInputBias,n.tapFeatureMean,n.tapFeatureInverseStandardDeviation,t,fl),fl),o=Dm("neuralEncodeCenter",Cm(n.globalWeights,n.globalBias,n.globalFeatureMean,n.globalFeatureInverseStandardDeviation,t,Pd,n.aoCountFeature?[Math.log2(e)]:[]),Pd),c=1/Math.sqrt(t),l=(f,v)=>n.keyProjectionWeights[f*t+v],h=(f,v)=>n.valueProjectionWeights[f*t+v],u=(f,v)=>{let y=Math.floor(f/t),b=f%t;return c*Un(t).reduce((w,_)=>w+l(_,b)*n.queryProjectionWeights[(y*t+_)*t+v],0)},d=f=>{let v=Math.floor(f/t),y=f%t;return c*Un(t).reduce((b,w)=>b+l(w,y)*n.summaryQueries[v*t+w],0)},p=(f,v)=>{let y=Math.floor(v/t),b=v%t;return Un(t).reduce((w,_)=>w+n.headWeights[f*r+y*t+_]*h(_,b),0)},g=`
    void neuralMakeQueries(float token[NEURAL_TOKEN_WIDTH], out float queries[NEURAL_QUERY_WIDTH]) {
${Un(r).map(f=>`        queries[${f}] = ${fu([uu(d(f)),...Un(t).map(v=>hu(u(f,v),`token[${v}]`))])};`).join(`
`)}
    }
`,x=`
    void neuralAttend(
        float token[NEURAL_TOKEN_WIDTH],
        float queries[NEURAL_QUERY_WIDTH],
        inout float summary[NEURAL_QUERY_WIDTH],
        inout float denominator[NEURAL_QUERY_COUNT]
    ) {
        float weight;
${Un(i).map(f=>[`        weight = exp(min(${Un(t).map(v=>`queries[${f*t+v}] * token[${v}]`).join(" + ")}, 60.0));`,`        denominator[${f}] += weight;`,...Un(t).map(v=>`        summary[${f*t+v}] += weight * token[${v}];`)].join(`
`)).join(`
`)}
    }
`,m=`
    float neuralHead(float summary[NEURAL_QUERY_WIDTH], float denominator[NEURAL_QUERY_COUNT]) {
${Un(i).map(f=>`        float inverseDenominator${f} = 1.0 / max(denominator[${f}], 1e-12);`).join(`
`)}
${Un(s).map(f=>`        float head${f} = max(${fu([uu(n.headBias[f]),...Un(r).map(v=>hu(p(f,v),`summary[${v}] * inverseDenominator${Math.floor(v/t)}`))])}, 0.0);`).join(`
`)}
        return ${fu([uu(n.outputBias),...Un(s).map(f=>hu(n.outputWeights[f],`head${f}`))])};
    }
`;return[`
    #define NEURAL_TOKEN_WIDTH ${t}
    #define NEURAL_QUERY_COUNT ${i}
    #define NEURAL_QUERY_WIDTH ${r}
    #define NEURAL_ZERO_SUMMARY ${Pm(r)}
    #define NEURAL_ZERO_DENOMINATOR ${Pm(i)}
`,a,o,g,x,m].join(`
`)},Rd=new Map,cy=(n,e,t=!1)=>{let i=Om(n,e,t);if(!i)return null;let s=`${i.name}:${i.aoCountFeature?n:""}`;return Rd.has(s)||Rd.set(s,ly(i,n)),Rd.get(s)};var hy=[Math.min(...Xa.map(n=>n.supportedAOSamples[0])),Math.max(...Xa.map(n=>n.supportedAOSamples[1]))],uy=[Math.min(...Xa.map(n=>n.supportedDenoiseSamples[0])),Math.max(...Xa.map(n=>n.supportedDenoiseSamples[1]))],du={aoSamples:{range:hy,fallback:16},denoiseSamples:{range:uy,fallback:8},denoiseRadius:{range:[12,12],fallback:12},denoiseIterations:{range:[2,2],fallback:2}},km=(n,e)=>{let[t,i]=du[n].range;return e>=t&&e<=i},fy=(n,e)=>{if(!(n in du)||km(n,e))return null;let[t,i]=du[n].range,s=t===i?`stays ${t}`:`is ${t}-${i}`;return`[N8AO] ${n} ${s} while neuralDenoise is on, so ${e} was ignored. Turn neuralDenoise off to change it.`},dy=n=>{let e={};for(let[t,{fallback:i}]of Object.entries(du))km(t,n[t])||(e[t]={from:n[t],to:i},n[t]=i);return e},py=(n,e)=>{for(let[t,{from:i,to:s}]of Object.entries(e))n[t]===s&&(n[t]=i)},Im=!1,my=n=>{!n&&!Im&&(console.warn("[N8AO] depthAwareUpsampling is always on; setting it to false does nothing."),Im=!0)},gy=n=>{let e=n.configuration,t=n.shouldUseNeuralDenoise(),i=e.denoiseIterations;return Object.freeze({aoSamples:e.aoSamples,resolution:e.halfRes?"half":"full",denoiser:i<=0?"none":t?"neural":"bilateral",neuralModel:t?Om(e.aoSamples,e.denoiseSamples,e.halfRes).name:null,denoiseSamples:e.denoiseSamples,denoiseIterations:i,denoiseRadius:e.denoiseRadius*(e.halfRes&&t?2:1),upsampling:e.halfRes?t?"learned":"depth-aware":"none",depthMips:n.depthMipsSupported})},rn={};rn=JSON.parse('{"architecture":"upsample-attention","featureInverseStandardDeviation":[2.15287184715271,2.1782360076904297,1.764146089553833,2.1500561237335205,1.5223102569580078,1.5223102569580078],"featureMean":[0.2157563716173172,-0.009060523472726345,0.4620492160320282,0.2185668796300888,-0.00004641203850042075,-0.00017390046559739858],"features":["neighbour AO","signed log1p height / half-res pixel","log1p in-plane distance / half-res pixel","normal agreement (neighbour z rebuilt from x, y)","screen offset x (half-res pixels)","screen offset y (half-res pixels, image-down)"],"formatVersion":1,"headBias":[-0.49836212396621704,-0.43638864159584045,-0.3448403477668762,0.0033751260489225388],"headWeights":[-0.23859690129756927,-0.2528063654899597,0.22717684507369995,0.08138161152601242,-0.062013860791921616,-0.01890455186367035,0.2710539996623993,-0.27808088064193726,0.3076658844947815,-1.5691200494766235,0.026774078607559204,0.38608577847480774,-0.5885924100875854,-0.40551555156707764,-0.17834876477718353,-0.5946246981620789],"headWidth":4,"logitBias":0.08565108478069305,"logitWeights":[-3.3090972900390625,-1.2691282033920288,-1.1384304761886597,-1.8641293048858643],"name":"upsample-attn-4-4-rebuilt-z-9.6m","outputBias":0.0016174089396372437,"outputWeights":[0.04738158732652664,-0.06951392441987991,-0.3849789500236511,-0.11321425437927246],"tokenBias":[2.5444843769073486,1.410379409790039,0.4129602015018463,-0.38071635365486145],"tokenWeights":[0.3278087079524994,0.14286136627197266,0.2755000591278076,-1.5989429950714111,-0.02162809856235981,0.01151680201292038,-0.4501010775566101,-0.6712762117385864,0.30405083298683167,-0.4180987775325775,0.05493999272584915,-0.054325446486473083,0.28790152072906494,0.27217385172843933,-0.9258096814155579,-0.31214186549186707,0.06527978926897049,0.08434554189443588,0.8333116769790649,-0.9605820178985596,-0.5541027188301086,-0.638063371181488,-0.0674639567732811,0.020165318623185158],"tokenWidth":4,"trainedOn":"600 scenes at half resolution, 4-64 AO samples, 2-16 denoise samples, shipped neural denoisers"}');var Hr=6,ri=qt(rn).tokenWidth,qa=qt(rn).headWidth,xy=[["featureMean",Hr],["featureInverseStandardDeviation",Hr],["tokenWeights",ri*Hr],["tokenBias",ri],["logitWeights",ri],["headWeights",qa*ri],["headBias",qa],["outputWeights",qa]];if(qt(rn).architecture!=="upsample-attention"||qt(rn).formatVersion!==1||![ri,qa].every(n=>Number.isInteger(n)&&n>0)||!Number.isFinite(qt(rn).logitBias)||!Number.isFinite(qt(rn).outputBias)||xy.some(([n,e])=>qt(rn)[n]?.length!==e||qt(rn)[n].some(t=>!Number.isFinite(t))))throw new Error("The bundled N8AO neural upsample model has an unsupported layout.");var ul=n=>{if(n===0)return"0.0";let e=Math.fround(n).toPrecision(9).replace(/\.?0+(e|$)/,"$1");return/[.eE]/.test(e)?e:`${e}.0`},lu=(n,e)=>n===0?null:`${ul(n)} * ${e}`,cu=n=>n.filter(Boolean).join(" + ")||"0.0",Gr=n=>Array.from({length:n},(e,t)=>t),vy=Gr(ri).map(n=>{let e=qt(rn).tokenBias[n],t=Gr(Hr).map(i=>{let s=qt(rn).tokenWeights[n*Hr+i]*qt(rn).featureInverseStandardDeviation[i];return e-=s*qt(rn).featureMean[i],s});return{offset:e,coefficients:t}}),yy=n=>`float[${n}](${new Array(n).fill("0.0").join(", ")})`,My=`
    float neuralUpsample(vec3 worldPos, vec3 normal) {
        ivec2 halfSize = textureSize(tDiffuse, 0);
        vec2 pixelCenter = vUv * resolution * 0.5;
        ivec2 base = min(ivec2(pixelCenter), halfSize - 1);
        // View-space width of one half-res pixel at this depth.
        float footprint = max(2.0 * abs(worldPos.z) * projectionMatrixInv[1][1] / float(halfSize.y), 1e-6);
        float total = 0.0;
        float blendedAO = 0.0;
        float summary[${ri}] = ${yy(ri)};
        for (int y = -1; y <= 1; y++) {
            for (int x = -1; x <= 1; x++) {
                ivec2 p = clamp(base + ivec2(x, y), ivec2(0), halfSize - 1);
                vec4 sampleInfo = texelFetch(tDiffuse, p, 0);
                vec3 delta = getWorldPos(texelFetch(downsampledDepth, p, 0).x, (vec2(p) + 0.5) / vec2(halfSize))
                    - worldPos;
                float height = dot(delta, normal) / footprint;
                float inPlane = sqrt(max(dot(delta, delta) / (footprint * footprint) - height * height, 0.0));
                vec2 screen = vec2(p) + 0.5 - pixelCenter;
                vec2 normalXY = sampleInfo.gb * 2.0 - 1.0;
                vec3 sampleNormal = vec3(normalXY, sqrt(max(1.0 - dot(normalXY, normalXY), 0.0)));
                float f[${Hr}] = float[${Hr}](
                    sampleInfo.r,
                    sign(height) * log(1.0 + abs(height)),
                    log(1.0 + inPlane),
                    dot(normal, sampleNormal),
                    screen.x,
                    -screen.y
                );
${vy.map(({offset:n,coefficients:e},t)=>`                float token${t} = max(${cu([ul(n),...e.map((i,s)=>lu(i,`f[${s}]`))])}, 0.0);`).join(`
`)}
                // Logits stay small, so the softmax needs no running maximum; the clamp only
                // guards against overflow.
                float weight = exp(clamp(${cu([ul(qt(rn).logitBias),...Gr(ri).map(n=>lu(qt(rn).logitWeights[n],`token${n}`))])}, -60.0, 60.0));
                total += weight;
                blendedAO += weight * sampleInfo.r;
${Gr(ri).map(n=>`                summary[${n}] += weight * token${n};`).join(`
`)}
            }
        }
        float inverseTotal = 1.0 / total;
${Gr(qa).map(n=>`        float head${n} = max(${cu([ul(qt(rn).headBias[n]),...Gr(ri).map(e=>lu(qt(rn).headWeights[n*ri+e],`summary[${e}] * inverseTotal`))])}, 0.0);`).join(`
`)}
        return clamp(blendedAO * inverseTotal + ${cu([ul(qt(rn).outputBias),...Gr(qa).map(n=>lu(qt(rn).outputWeights[n],`head${n}`))])}, 0.0, 1.0);
    }
`,by={uniforms:{sceneDepth:{value:null},resolution:{value:new be},near:{value:.1},far:{value:1e3},viewMatrixInv:{value:new Be},projectionMatrixInv:{value:new Be},projMat:{value:new Be},logDepth:{value:!1},ortho:{value:!1}},depthWrite:!1,depthTest:!1,vertexShader:`
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = vec4(position, 1);
    }`,fragmentShader:`
    uniform highp sampler2D sceneDepth;
    uniform vec2 resolution;
    uniform float near;
    uniform float far;
    uniform bool logDepth;
    uniform bool ortho;
    uniform mat4 viewMatrixInv;
    uniform mat4 projectionMatrixInv;
    uniform mat4 projMat;
    varying vec2 vUv;
    layout(location = 1) out vec4 gNormal;
    vec3 getWorldPosLog(vec3 posS) {
        vec2 uv = posS.xy;
        float z = posS.z;
        float nearZ =near;
        float farZ = far;
        float depth = pow(2.0, z * log2(farZ + 1.0)) - 1.0;
        float a = farZ / (farZ - nearZ);
        float b = farZ * nearZ / (nearZ - farZ);
        float linDepth = a + b / depth;
        vec4 clipVec = vec4(uv, linDepth, 1.0) * 2.0 - 1.0;
        vec4 wpos = projectionMatrixInv * clipVec;
        return wpos.xyz / wpos.w;
      }
      vec3 getWorldPos(float depth, vec2 coord) {
        if (logDepth && !ortho) {
          return getWorldPosLog(vec3(coord, depth));
        }
        if (ortho) {
          #ifdef REVERSEDEPTH
          float z = depth;
          #else
          float z = depth * 2. - 1.;
          #endif
          vec4 clipSpacePosition = vec4(coord * 2. - 1., z, 1.);
          vec4 viewSpacePosition = projectionMatrixInv * clipSpacePosition;
          viewSpacePosition.xyz /= viewSpacePosition.w;
          return viewSpacePosition.xyz;
        }
        vec2 ndc = coord * 2. - 1.;
        #ifdef REVERSEDEPTH
        float ndcZ = depth;
        #else
        float ndcZ = depth * 2. - 1.;
        #endif
        mat4 Q = projectionMatrixInv;
        vec3 view = vec3(Q[0][0] * ndc.x + Q[3][0], Q[1][1] * ndc.y + Q[3][1], Q[3][2]);
        float invW = 1. / (Q[2][3] * ndcZ + Q[3][3]);
        return view * invW;
    }
  
    vec3 computeNormal(vec3 worldPos, vec2 vUv) {
      ivec2 p = ivec2(vUv * resolution);
      float c0 = texelFetch(sceneDepth, p, 0).x;
      float l2 = texelFetch(sceneDepth, p - ivec2(2, 0), 0).x;
      float l1 = texelFetch(sceneDepth, p - ivec2(1, 0), 0).x;
      float r1 = texelFetch(sceneDepth, p + ivec2(1, 0), 0).x;
      float r2 = texelFetch(sceneDepth, p + ivec2(2, 0), 0).x;
      float b2 = texelFetch(sceneDepth, p - ivec2(0, 2), 0).x;
      float b1 = texelFetch(sceneDepth, p - ivec2(0, 1), 0).x;
      float t1 = texelFetch(sceneDepth, p + ivec2(0, 1), 0).x;
      float t2 = texelFetch(sceneDepth, p + ivec2(0, 2), 0).x;
  
      float dl = abs((2.0 * l1 - l2) - c0);
      float dr = abs((2.0 * r1 - r2) - c0);
      float db = abs((2.0 * b1 - b2) - c0);
      float dt = abs((2.0 * t1 - t2) - c0);
  
      vec3 ce = getWorldPos(c0, vUv).xyz;
  
      vec3 dpdx = (dl < dr) ? ce - getWorldPos(l1, (vUv - vec2(1.0 / resolution.x, 0.0))).xyz
                            : -ce + getWorldPos(r1, (vUv + vec2(1.0 / resolution.x, 0.0))).xyz;
      vec3 dpdy = (db < dt) ? ce - getWorldPos(b1, (vUv - vec2(0.0, 1.0 / resolution.y))).xyz
                            : -ce + getWorldPos(t1, (vUv + vec2(0.0, 1.0 / resolution.y))).xyz;
  
      return normalize(cross(dpdx, dpdy));
  }
    bool isBackgroundDepth(float depth) {
      #ifdef REVERSEDEPTH
        return depth == 0.0;
      #else
        return depth == 1.0;
      #endif
    }
    // Later passes rebuild each half-res pixel's position at the pixel's center, but the chosen
    // depth belongs to one of its four full-res samples. On sloped surfaces that puts the position
    // in front of or behind the surface, so the depth is moved along the sample's tangent plane to
    // the center.
    float depthAtCenter(float depth, vec3 position, vec3 normal) {
        if (isBackgroundDepth(depth)) {
            return depth;
        }
        // The center's view ray, through the point at the same depth.
        vec3 center = getWorldPos(depth, vUv);
        vec3 origin = ortho ? center : vec3(0.0);
        vec3 direction = ortho ? vec3(0.0, 0.0, -1.0) : center;
        float facing = dot(direction, normal);
        if (abs(facing) < 1e-6 * length(direction)) {
            return depth;
        }
        vec3 onPlane = origin + direction * (dot(position - origin, normal) / facing);
        // Near grazing angles the plane runs almost along the ray; keep the sample there.
        if (distance(onPlane, center) > 4.0 * distance(position, center)) {
            return depth;
        }
        float centerDepth;
        if (logDepth && !ortho) {
            centerDepth = log2(1.0 - onPlane.z) / log2(far + 1.0);
        } else {
            vec4 clip = projMat * vec4(onPlane, 1.0);
            #ifdef REVERSEDEPTH
            centerDepth = clip.z / clip.w;
            #else
            centerDepth = clip.z / clip.w * 0.5 + 0.5;
            #endif
        }
        // Never move a surface onto or past the near and far planes.
        return centerDepth > 0.0 && centerDepth < 1.0 ? centerDepth : depth;
    }
    void main() {
        vec2 uv = vUv - vec2(0.5) / resolution;
        vec2 pixelSize = vec2(1.0) / resolution;
        highp vec2[4] uvSamples;
        uvSamples[0] = uv;
        uvSamples[1] = uv + vec2(pixelSize.x, 0.0);
        uvSamples[2] = uv + vec2(0.0, pixelSize.y);
        uvSamples[3] = uv + pixelSize;
        float depth00 = texture2D(sceneDepth, uvSamples[0]).r;
        float depth10 = texture2D(sceneDepth, uvSamples[1]).r;
        float depth01 = texture2D(sceneDepth, uvSamples[2]).r;
        float depth11 = texture2D(sceneDepth, uvSamples[3]).r;
        float minDepth = min(min(depth00, depth10), min(depth01, depth11));
        float maxDepth = max(max(depth00, depth10), max(depth01, depth11));
        float targetDepth = minDepth;
        // Checkerboard pattern to avoid artifacts
        if (mod(gl_FragCoord.x + gl_FragCoord.y, 2.0) > 0.5) { 
            targetDepth = maxDepth;
        }
        int chosenIndex = 0;
        float[4] samples;
        samples[0] = depth00;
        samples[1] = depth10;
        samples[2] = depth01;
        samples[3] = depth11;
        for(int i = 0; i < 4; ++i) {
            if (samples[i] == targetDepth) {
                chosenIndex = i;
                break;
            }
        }
        vec3 chosenPos = getWorldPos(samples[chosenIndex], uvSamples[chosenIndex]);
        vec3 chosenNormal = computeNormal(chosenPos, uvSamples[chosenIndex]);
        gl_FragColor = vec4(depthAtCenter(samples[chosenIndex], chosenPos, chosenNormal), 0.0, 0.0, 1.0);
        gNormal = vec4(chosenNormal, 0.0);
    }`},_y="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",wy=Uint8Array.from(atob(_y),n=>n.charCodeAt(0)),Ty=wy,Sy=parseInt("180".replace(/\D+/g,"")),Ey=Sy>=162?class extends xt{constructor(n=1,e=1,t=1,i={}){super(n,e,{...i,count:t}),this.isWebGLMultipleRenderTargets=!0}}:class extends xt{constructor(n=1,e=1,t=1,i={}){super(n,e,i),this.isWebGLMultipleRenderTargets=!0;let s=this.texture;this.texture=[];for(let r=0;r<t;r++)this.texture[r]=s.clone(),this.texture[r].isRenderTargetTexture=!0}setSize(n,e,t=1){if(this.width!==n||this.height!==e||this.depth!==t){this.width=n,this.height=e,this.depth=t;for(let i=0,s=this.texture.length;i<s;i++)this.texture[i].image.width=n,this.texture[i].image.height=e,this.texture[i].image.depth=t;this.dispose()}this.viewport.set(0,0,n,e),this.scissor.set(0,0,n,e)}copy(n){this.dispose(),this.width=n.width,this.height=n.height,this.depth=n.depth,this.scissor.copy(n.scissor),this.scissorTest=n.scissorTest,this.viewport.copy(n.viewport),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,n.depthTexture!==null&&(this.depthTexture=n.depthTexture.clone()),this.texture.length=0;for(let e=0,t=n.texture.length;e<t;e++)this.texture[e]=n.texture[e].clone(),this.texture[e].isRenderTargetTexture=!0;return this}};function zm(n,e,t){if(e.getQueryParameter(n,e.QUERY_RESULT_AVAILABLE)){let r=e.getQueryParameter(n,e.QUERY_RESULT)/1e6;t.lastTime=t.lastTime===0?r:t.timeRollingAverage*t.lastTime+(1-t.timeRollingAverage)*r}else setTimeout(()=>{zm(n,e,t)},1)}var yn={Default:1,Log:2,Reverse:3},pu=class extends Yn{constructor(e,t,i=512,s=512){super(),this.width=Math.floor(i),this.height=Math.floor(s),this.clear=!0,this._neuralReplaced={},this.camera=t,this.scene=e,this.configuration=new Proxy({aoSamples:16,aoRadius:5,aoTones:0,denoiseSamples:8,denoiseRadius:12,distanceFalloff:1,intensity:5,denoiseIterations:2,renderMode:0,biasOffset:0,biasMultiplier:0,color:new Ue(0,0,0),gammaCorrection:!0,depthBufferType:yn.Default,screenSpaceRadius:!1,halfRes:!1,depthAwareUpsampling:!0,autoRenderBeauty:!0,colorMultiply:!0,transparencyAware:!1,stencil:!1,accumulate:!1,neuralDenoise:!1,depthMips:!0},{set:(r,a,o)=>{if(a==="depthAwareUpsampling")return my(o),!0;let c=r.neuralDenoise?fy(a,o):null;if(c)return console.error(c),!0;let l=r[a];if(r[a]=o,o.equals?o.equals(l)||this.firstFrame():l!==o&&this.firstFrame(),a==="aoSamples"&&l!==o&&(this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),r.neuralDenoise&&this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera)),a==="denoiseSamples"&&l!==o&&this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),a==="neuralDenoise"&&l!==o){let h=r.aoSamples;o?this._neuralReplaced=dy(r):(py(r,this._neuralReplaced),this._neuralReplaced={}),r.aoSamples!==h&&this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera)}return a==="halfRes"&&l!==o&&(this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),r.neuralDenoise&&this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureHalfResTargets(),this.configureEffectCompositer(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.setSize(this.width,this.height)),a==="transparencyAware"&&l!==o&&(this.autoDetectTransparency=!1,this.configureTransparencyTarget()),a==="stencil"&&l!==o&&(this.beautyRenderTarget.dispose(),this.beautyRenderTarget=new xt(this.width,this.height,{minFilter:At,magFilter:St,type:Kt,format:Vt,stencilBuffer:o}),this.beautyRenderTarget.depthTexture=new ds(this.width,this.height,o?qs:si),this.beautyRenderTarget.depthTexture.format=o?Xs:cs),!0}}),this.depthMipsSupported=!0,this.depthMipAtlas=new Dd,this.samples=[],this.samplesDenoise=[],this.autoDetectTransparency=!0,this.frame=0,this.lastViewMatrix=new Be,this.lastProjectionMatrix=new Be,this.beautyRenderTarget=new xt(this.width,this.height,{minFilter:At,magFilter:St,type:Kt,format:Vt,stencilBuffer:!1}),this.beautyRenderTarget.depthTexture=new ds(this.width,this.height,si),this.beautyRenderTarget.depthTexture.format=cs,this.configureEffectCompositer(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureSampleDependentPasses(),this.configureHalfResTargets(),this.detectTransparency(),this.configureTransparencyTarget(),this.writeTargetInternal=new xt(this.width,this.height,{minFilter:At,magFilter:At,depthBuffer:!1,format:Vt}),this.readTargetInternal=new xt(this.width,this.height,{minFilter:At,magFilter:At,depthBuffer:!1,format:Vt}),this.accumulationRenderTarget=new xt(this.width,this.height,{minFilter:At,magFilter:At,depthBuffer:!1,format:Vt,type:Kt,stencilBuffer:!1,depthBuffer:!1,alpha:!0}),this.bluenoise=new fs(Ty,128,128),this.accumulationQuad=new xs(new ot({uniforms:{frame:{value:0},tDiffuse:{value:null}},transparent:!0,opacity:1,vertexShader:`
             varying vec2 vUv;
             void main() {
                 vUv = uv;
                 gl_Position = vec4(position, 1);
             }`,fragmentShader:`
             uniform sampler2D tDiffuse;
             uniform float frame;
                varying vec2 vUv;
                void main() {
                    vec4 color = texture2D(tDiffuse, vUv);
                    gl_FragColor = vec4(color.rgb, 1.0 / (frame + 1.0));
                }
                `})),this.bluenoise.colorSpace=Mi,this.bluenoise.wrapS=Ui,this.bluenoise.wrapT=Ui,this.bluenoise.minFilter=St,this.bluenoise.magFilter=St,this.bluenoise.needsUpdate=!0,this.lastTime=0,this.timeRollingAverage=.99,this._r=new be,this._c=new Ue}configureDepthDownsample(){let e={...by};this.configuration.depthBufferType===yn.Reverse&&(e.fragmentShader=`#define REVERSEDEPTH
`+e.fragmentShader),this.depthDownsampleQuad?.dispose(),this.depthDownsampleQuad=new xs(new ot(e))}configureHalfResTargets(){this.firstFrame(),this.configuration.halfRes?(this.depthDownsampleTarget=new Ey(Math.floor(this.width/2),Math.floor(this.height/2),2),"180"<=161&&(this.depthDownsampleTarget.textures=this.depthDownsampleTarget.texture),this.depthDownsampleTarget.textures[0].format=Fr,this.depthDownsampleTarget.textures[0].type=Fn,this.depthDownsampleTarget.textures[0].minFilter=St,this.depthDownsampleTarget.textures[0].magFilter=St,this.depthDownsampleTarget.textures[0].depthBuffer=!1,this.depthDownsampleTarget.textures[1].format=Vt,this.depthDownsampleTarget.textures[1].type=Kt,this.depthDownsampleTarget.textures[1].minFilter=St,this.depthDownsampleTarget.textures[1].magFilter=St,this.depthDownsampleTarget.textures[1].depthBuffer=!1,this.configureDepthDownsample()):(this.depthDownsampleTarget&&(this.depthDownsampleTarget.dispose(),this.depthDownsampleTarget=null),this.depthDownsampleQuad&&(this.depthDownsampleQuad.dispose(),this.depthDownsampleQuad=null))}detectTransparency(){if(this.autoDetectTransparency){let e=!1;this.scene.traverse(t=>{t.material&&t.material.transparent&&(e=!0)}),this.configuration.transparencyAware=e}}configureTransparencyTarget(){this.configuration.transparencyAware?(this.transparencyRenderTargetDWFalse=new xt(this.width,this.height,{minFilter:At,magFilter:St,type:Kt,format:Vt}),this.transparencyRenderTargetDWTrue=new xt(this.width,this.height,{minFilter:At,magFilter:St,type:Kt,format:Vt}),this.transparencyRenderTargetDWTrue.depthTexture=new ds(this.width,this.height,si),this.depthCopyPass=new xs(new ot({uniforms:{depthTexture:{value:this.depthTexture},reverseDepthBuffer:{value:this.configuration.depthBufferType===yn.Reverse}},vertexShader:`
                        varying vec2 vUv;
                        void main() {
                            vUv = uv;
                            gl_Position = vec4(position, 1);
                        }`,fragmentShader:`
                        uniform sampler2D depthTexture;
                        uniform bool reverseDepthBuffer;
                        varying vec2 vUv;
                        void main() {
                            if (reverseDepthBuffer) {
                           float d = 1.0 - texture2D(depthTexture, vUv).r;
                       
                           d += 0.00001;
                           gl_FragDepth = 1.0 - d;
                        } else {
                            float d = texture2D(depthTexture, vUv).r;
                            d += 0.00001;
                            gl_FragDepth = d;
                        }
                           gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
                        }
                        `}))):(this.transparencyRenderTargetDWFalse&&(this.transparencyRenderTargetDWFalse.dispose(),this.transparencyRenderTargetDWFalse=null),this.transparencyRenderTargetDWTrue&&(this.transparencyRenderTargetDWTrue.dispose(),this.transparencyRenderTargetDWTrue=null),this.depthCopyPass&&(this.depthCopyPass.dispose(),this.depthCopyPass=null))}renderTransparency(e){let t=this.scene.background,i=e.getClearColor(new Ue),s=e.getClearAlpha(),r=new Map,a=e.autoClearDepth;this.scene.traverse(o=>{r.set(o,o.visible)}),this.scene.background=null,e.autoClearDepth=!1,e.setClearColor(new Ue(0,0,0),0),this.depthCopyPass.material.uniforms.depthTexture.value=this.beautyRenderTarget.depthTexture,this.depthCopyPass.material.uniforms.reverseDepthBuffer.value=this.configuration.depthBufferType===yn.Reverse,e.setRenderTarget(this.transparencyRenderTargetDWFalse),this.scene.traverse(o=>{o.material&&(o.visible=r.get(o)&&(o.material.transparent&&!o.material.depthWrite&&!o.userData.treatAsOpaque||!!o.userData.cannotReceiveAO))}),e.clear(!0,!0,!0),this.depthCopyPass.render(e),e.render(this.scene,this.camera),e.setRenderTarget(this.transparencyRenderTargetDWTrue),this.scene.traverse(o=>{o.material&&(o.visible=r.get(o)&&o.material.transparent&&o.material.depthWrite&&!o.userData.treatAsOpaque)}),e.clear(!0,!0,!0),this.depthCopyPass.render(e),e.render(this.scene,this.camera),this.scene.traverse(o=>{o.visible=r.get(o)}),e.setClearColor(i,s),this.scene.background=t,e.autoClearDepth=a}configureSampleDependentPasses(){this.firstFrame(),this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera)}configureAOPass(e=yn.Default,t=!1){this.firstFrame(),this.samples=this.generateHemisphereSamples(this.configuration.aoSamples);let i={...sy};i.fragmentShader=i.fragmentShader.replace("16",this.configuration.aoSamples).replace("16.0",this.configuration.aoSamples+".0"),e===yn.Log?i.fragmentShader=`#define LOGDEPTH
`+i.fragmentShader:e===yn.Reverse&&(i.fragmentShader=`#define REVERSEDEPTH
`+i.fragmentShader),t&&(i.fragmentShader=`#define ORTHO
`+i.fragmentShader),this.configuration.halfRes&&(i.fragmentShader=`#define HALFRES
`+i.fragmentShader),this.depthMipsSupported&&(i.fragmentShader=`#define DEPTH_MIP
`+i.fragmentShader),this.effectShaderQuad?(this.effectShaderQuad.material.dispose(),this.effectShaderQuad.material=new ot(i)):this.effectShaderQuad=new xs(new ot(i))}configureDenoisePass(e=yn.Default,t=!1){this.firstFrame(),this.samplesDenoise=this.generateDenoiseSamples(this.configuration.denoiseSamples,11);let i={...ay};i.fragmentShader=i.fragmentShader.replace("__N8AO_DENOISE_SAMPLES__",this.configuration.denoiseSamples);let s=this.configuration.neuralDenoise?cy(this.configuration.aoSamples,this.configuration.denoiseSamples,this.configuration.halfRes):null;e===yn.Log?i.fragmentShader=`#define LOGDEPTH
`+i.fragmentShader:e===yn.Reverse&&(i.fragmentShader=`#define REVERSEDEPTH
`+i.fragmentShader),t&&(i.fragmentShader=`#define ORTHO
`+i.fragmentShader),this.standardDenoiseMaterial&&this.standardDenoiseMaterial.dispose(),this.neuralDenoiseMaterial&&this.neuralDenoiseMaterial.dispose(),this.standardDenoiseMaterial=new ot({...i,fragmentShader:i.fragmentShader.replace("__N8AO_NEURAL_DENOISE__","")}),this.neuralDenoiseMaterial=s?new ot({...i,glslVersion:ol,fragmentShader:`#define NEURAL_DENOISE
layout(location = 0) out highp vec4 neuralFragColor;
#define gl_FragColor neuralFragColor
`+i.fragmentShader.replace("__N8AO_NEURAL_DENOISE__",s)}):null,this.poissonBlurQuad?this.poissonBlurQuad.material=this.standardDenoiseMaterial:this.poissonBlurQuad=new xs(this.standardDenoiseMaterial)}shouldUseNeuralDenoise(){return!!this.configuration.neuralDenoise&&this.neuralDenoiseMaterial!==null}get effectiveConfiguration(){return gy(this)}configureEffectCompositer(e=yn.Default,t=!1){this.firstFrame();let i={...ry};e===yn.Log?i.fragmentShader=`#define LOGDEPTH
`+i.fragmentShader:e===yn.Reverse&&(i.fragmentShader=`#define REVERSEDEPTH
`+i.fragmentShader),t&&(i.fragmentShader=`#define ORTHO
`+i.fragmentShader),this.configuration.halfRes&&(i.fragmentShader=`#define HALFRES
`+i.fragmentShader),this.standardCompositerMaterial?.dispose(),this.neuralCompositerMaterial?.dispose(),this.standardCompositerMaterial=new ot({...i,fragmentShader:i.fragmentShader.replace("__N8AO_NEURAL_UPSAMPLE__","")}),this.neuralCompositerMaterial=this.configuration.halfRes?new ot({...i,fragmentShader:`#define NEURAL_UPSAMPLE
`+i.fragmentShader.replace("__N8AO_NEURAL_UPSAMPLE__",My)}):null,this.effectCompositerQuad?this.effectCompositerQuad.material=this.standardCompositerMaterial:this.effectCompositerQuad=new xs(this.standardCompositerMaterial)}generateHemisphereSamples(e){let t=[];for(let i=0;i<e;i++){let s=2.399963*i,r=Math.sqrt(i+.5)/Math.sqrt(e),a=r*Math.cos(s),o=r*Math.sin(s),c=Math.sqrt(1-(a*a+o*o));t.push(new k(a,o,c))}return t}generateDenoiseSamples(e,t){let i=2*Math.PI*t/e,s=1/e,r=s,a=[],o=s,c=0;for(let l=0;l<e;l++)a.push(new be(Math.cos(c),Math.sin(c)).multiplyScalar(Math.pow(o,.75))),o+=r,c+=i;return a}setSize(e,t){this.firstFrame(),this.width=Math.floor(e),this.height=Math.floor(t);let i=this.configuration.halfRes?Math.floor(this.width/2):this.width,s=this.configuration.halfRes?Math.floor(this.height/2):this.height;this.beautyRenderTarget.setSize(this.width,this.height),this.writeTargetInternal.setSize(i,s),this.readTargetInternal.setSize(i,s),this.accumulationRenderTarget.setSize(i,s),this.configuration.halfRes&&this.depthDownsampleTarget.setSize(i,s),this.configuration.transparencyAware&&(this.transparencyRenderTargetDWFalse.setSize(this.width,this.height),this.transparencyRenderTargetDWTrue.setSize(this.width,this.height))}firstFrame(){this.needsFrame=!0}render(e,t,i,s,r){let o=e.capabilities.reversedDepthBuffer===!0||e.capabilities.reverseDepthBuffer===!0?yn.Reverse:e.capabilities.logarithmicDepthBuffer?yn.Log:yn.Default;this.configuration.depthBufferType!==o&&(this.configuration.depthBufferType=o,this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureEffectCompositer(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configuration.halfRes&&this.configureDepthDownsample());let c=!!this.configuration.depthMips&&e.extensions.has("EXT_color_buffer_float");this.depthMipsSupported!==c&&(this.depthMipsSupported=c,this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),c||(this.effectShaderQuad.material.uniforms.depthMipAtlas.value=null,this.depthMipAtlas.releaseTarget())),this.detectTransparency(),this.camera.updateMatrixWorld(),this.lastViewMatrix.equals(this.camera.matrixWorldInverse)&&this.lastProjectionMatrix.equals(this.camera.projectionMatrix)&&this.configuration.accumulate&&!this.needsFrame?this.frame++:(this.configuration.accumulate&&(e.setRenderTarget(this.accumulationRenderTarget),e.clear(!0,!0,!0)),this.frame=0,this.needsFrame=!1),this.lastViewMatrix.copy(this.camera.matrixWorldInverse),this.lastProjectionMatrix.copy(this.camera.projectionMatrix);let l,h,u;this.debugMode&&(l=e.getContext(),h=l.getExtension("EXT_disjoint_timer_query_webgl2"),h===null&&(console.error("EXT_disjoint_timer_query_webgl2 not available, disabling debug mode."),this.debugMode=!1)),this.configuration.autoRenderBeauty&&(e.setRenderTarget(this.beautyRenderTarget),e.render(this.scene,this.camera),this.configuration.transparencyAware&&this.renderTransparency(e)),this.debugMode&&(u=l.createQuery(),l.beginQuery(h.TIME_ELAPSED_EXT,u));let d=e.xr.enabled;e.xr.enabled=!1,this._r.set(this.width,this.height);let p=this.configuration.aoRadius;if(this.configuration.halfRes&&this.configuration.screenSpaceRadius&&(p*=.5),this.frame<1024/this.configuration.aoSamples){if(this.configuration.halfRes&&(e.setRenderTarget(this.depthDownsampleTarget),this.depthDownsampleQuad.material.uniforms.sceneDepth.value=this.beautyRenderTarget.depthTexture,this.depthDownsampleQuad.material.uniforms.resolution.value=this._r,this.depthDownsampleQuad.material.uniforms.near.value=this.camera.near,this.depthDownsampleQuad.material.uniforms.far.value=this.camera.far,this.depthDownsampleQuad.material.uniforms.projectionMatrixInv.value=this.camera.projectionMatrixInverse,this.depthDownsampleQuad.material.uniforms.projMat.value=this.camera.projectionMatrix,this.depthDownsampleQuad.material.uniforms.viewMatrixInv.value=this.camera.matrixWorld,this.depthDownsampleQuad.material.uniforms.logDepth.value=this.configuration.depthBufferType===yn.Log,this.depthDownsampleQuad.material.uniforms.ortho.value=this.camera.isOrthographicCamera,this.depthDownsampleQuad.render(e)),this.depthMipsSupported){let x=this.configuration.halfRes?this.depthDownsampleTarget.textures[0]:this.beautyRenderTarget.depthTexture,m=this.configuration.halfRes?Math.floor(this._r.x/2):this._r.x,f=this.configuration.halfRes?Math.floor(this._r.y/2):this._r.y;this.depthMipAtlas.update(e,x,m,f),this.effectShaderQuad.material.uniforms.depthMipAtlas.value=this.depthMipAtlas.target.texture,this.effectShaderQuad.material.uniforms.depthMipLevels.value=this.depthMipAtlas.levels}this.effectShaderQuad.material.uniforms.sceneDiffuse.value=this.beautyRenderTarget.texture,this.effectShaderQuad.material.uniforms.sceneDepth.value=this.configuration.halfRes?this.depthDownsampleTarget.textures[0]:this.beautyRenderTarget.depthTexture,this.effectShaderQuad.material.uniforms.sceneNormal.value=this.configuration.halfRes?this.depthDownsampleTarget.textures[1]:null,this.effectShaderQuad.material.uniforms.projMat.value=this.camera.projectionMatrix,this.effectShaderQuad.material.uniforms.viewMat.value=this.camera.matrixWorldInverse,this.effectShaderQuad.material.uniforms.projViewMat.value=this.camera.projectionMatrix.clone().multiply(this.camera.matrixWorldInverse.clone()),this.effectShaderQuad.material.uniforms.projectionMatrixInv.value=this.camera.projectionMatrixInverse,this.effectShaderQuad.material.uniforms.viewMatrixInv.value=this.camera.matrixWorld,this.effectShaderQuad.material.uniforms.cameraPos.value=this.camera.getWorldPosition(new k),this.effectShaderQuad.material.uniforms.biasAdjustment.value=new be(this.configuration.biasOffset,this.configuration.biasMultiplier),this.effectShaderQuad.material.uniforms.resolution.value=this.configuration.halfRes?this._r.clone().multiplyScalar(.5).floor():this._r,this.effectShaderQuad.material.uniforms.time.value=performance.now()/1e3,this.effectShaderQuad.material.uniforms.samples.value=this.samples,this.effectShaderQuad.material.uniforms.bluenoise.value=this.bluenoise,this.effectShaderQuad.material.uniforms.radius.value=p,this.effectShaderQuad.material.uniforms.distanceFalloff.value=this.configuration.distanceFalloff,this.effectShaderQuad.material.uniforms.near.value=this.camera.near,this.effectShaderQuad.material.uniforms.far.value=this.camera.far,this.effectShaderQuad.material.uniforms.ortho.value=this.camera.isOrthographicCamera,this.effectShaderQuad.material.uniforms.screenSpaceRadius.value=this.configuration.screenSpaceRadius,this.effectShaderQuad.material.uniforms.frame.value=this.frame,e.setRenderTarget(this.writeTargetInternal),this.effectShaderQuad.render(e);let g=this.shouldUseNeuralDenoise();for(let x=0;x<this.configuration.denoiseIterations;x++)[this.writeTargetInternal,this.readTargetInternal]=[this.readTargetInternal,this.writeTargetInternal],this.poissonBlurQuad.material=g&&x===1?this.neuralDenoiseMaterial:this.standardDenoiseMaterial,this.poissonBlurQuad.material.uniforms.tDiffuse.value=this.readTargetInternal.texture,this.poissonBlurQuad.material.uniforms.sceneDepth.value=this.configuration.halfRes?this.depthDownsampleTarget.textures[0]:this.beautyRenderTarget.depthTexture,this.poissonBlurQuad.material.uniforms.projMat.value=this.camera.projectionMatrix,this.poissonBlurQuad.material.uniforms.viewMat.value=this.camera.matrixWorldInverse,this.poissonBlurQuad.material.uniforms.projectionMatrixInv.value=this.camera.projectionMatrixInverse,this.poissonBlurQuad.material.uniforms.viewMatrixInv.value=this.camera.matrixWorld,this.poissonBlurQuad.material.uniforms.cameraPos.value=this.camera.getWorldPosition(new k),this.poissonBlurQuad.material.uniforms.resolution.value=this.configuration.halfRes?this._r.clone().multiplyScalar(.5).floor():this._r,this.poissonBlurQuad.material.uniforms.time.value=performance.now()/1e3,this.poissonBlurQuad.material.uniforms.blueNoise.value=this.bluenoise,this.poissonBlurQuad.material.uniforms.radius.value=this.configuration.denoiseRadius*(this.configuration.halfRes&&!g?.5:1),this.poissonBlurQuad.material.uniforms.worldRadius.value=p,this.poissonBlurQuad.material.uniforms.distanceFalloff.value=this.configuration.distanceFalloff,this.poissonBlurQuad.material.uniforms.index.value=x,this.poissonBlurQuad.material.uniforms.poissonDisk.value=this.samplesDenoise,this.poissonBlurQuad.material.uniforms.near.value=this.camera.near,this.poissonBlurQuad.material.uniforms.far.value=this.camera.far,this.poissonBlurQuad.material.uniforms.screenSpaceRadius.value=this.configuration.screenSpaceRadius,e.setRenderTarget(this.writeTargetInternal),this.poissonBlurQuad.render(e);if(this.configuration.accumulate){e.setRenderTarget(this.accumulationRenderTarget);let x=e.autoClear;e.autoClear=!1,this.accumulationQuad.material.uniforms.tDiffuse.value=this.writeTargetInternal.texture,this.accumulationQuad.material.uniforms.frame.value=this.frame,this.accumulationQuad.render(e),e.autoClear=x}}this.effectCompositerQuad.material=this.neuralCompositerMaterial&&this.shouldUseNeuralDenoise()?this.neuralCompositerMaterial:this.standardCompositerMaterial,this.configuration.transparencyAware&&(this.effectCompositerQuad.material.uniforms.transparencyDWFalse.value=this.transparencyRenderTargetDWFalse.texture,this.effectCompositerQuad.material.uniforms.transparencyDWTrue.value=this.transparencyRenderTargetDWTrue.texture,this.effectCompositerQuad.material.uniforms.transparencyDWTrueDepth.value=this.transparencyRenderTargetDWTrue.depthTexture,this.effectCompositerQuad.material.uniforms.transparencyAware.value=!0),this.effectCompositerQuad.material.uniforms.sceneDiffuse.value=this.beautyRenderTarget.texture,this.effectCompositerQuad.material.uniforms.sceneDepth.value=this.beautyRenderTarget.depthTexture,this.effectCompositerQuad.material.uniforms.aoTones.value=this.configuration.aoTones,this.effectCompositerQuad.material.uniforms.near.value=this.camera.near,this.effectCompositerQuad.material.uniforms.far.value=this.camera.far,this.effectCompositerQuad.material.uniforms.projectionMatrixInv.value=this.camera.projectionMatrixInverse,this.effectCompositerQuad.material.uniforms.ortho.value=this.camera.isOrthographicCamera,this.effectCompositerQuad.material.uniforms.downsampledDepth.value=this.configuration.halfRes?this.depthDownsampleTarget.textures[0]:this.beautyRenderTarget.depthTexture,this.effectCompositerQuad.material.uniforms.resolution.value=this._r,this.effectCompositerQuad.material.uniforms.blueNoise.value=this.bluenoise,this.effectCompositerQuad.material.uniforms.intensity.value=this.configuration.intensity,this.effectCompositerQuad.material.uniforms.renderMode.value=this.configuration.renderMode,this.effectCompositerQuad.material.uniforms.screenSpaceRadius.value=this.configuration.screenSpaceRadius,this.effectCompositerQuad.material.uniforms.radius.value=p,this.effectCompositerQuad.material.uniforms.distanceFalloff.value=this.configuration.distanceFalloff,this.effectCompositerQuad.material.uniforms.gammaCorrection.value=this.configuration.gammaCorrection,this.effectCompositerQuad.material.uniforms.tDiffuse.value=this.configuration.accumulate?this.accumulationRenderTarget.texture:this.writeTargetInternal.texture,this.effectCompositerQuad.material.uniforms.color.value=this._c.copy(this.configuration.color).convertSRGBToLinear(),this.effectCompositerQuad.material.uniforms.colorMultiply.value=this.configuration.colorMultiply,this.effectCompositerQuad.material.uniforms.fog.value=!!this.scene.fog,this.scene.fog&&(this.scene.fog.isFog?(this.effectCompositerQuad.material.uniforms.fogExp.value=!1,this.effectCompositerQuad.material.uniforms.fogNear.value=this.scene.fog.near,this.effectCompositerQuad.material.uniforms.fogFar.value=this.scene.fog.far):this.scene.fog.isFogExp2?(this.effectCompositerQuad.material.uniforms.fogExp.value=!0,this.effectCompositerQuad.material.uniforms.fogDensity.value=this.scene.fog.density):console.error(`Unsupported fog type ${this.scene.fog.constructor.name} in SSAOPass.`)),e.setRenderTarget(this.renderToScreen?null:t),this.effectCompositerQuad.render(e),this.debugMode&&(l.endQuery(h.TIME_ELAPSED_EXT),zm(u,l,this)),e.xr.enabled=d}enableDebugMode(){this.debugMode=!0}disableDebugMode(){this.debugMode=!1}setDisplayMode(e){this.configuration.renderMode=["Combined","AO","No AO","Split","Split AO"].indexOf(e)}setQualityMode(e){e==="Performance"?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=8,this.configuration.denoiseSamples=4,this.configuration.denoiseRadius=12,this.configuration.denoiseIterations=2):e==="Low"?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=16,this.configuration.denoiseSamples=4,this.configuration.denoiseRadius=12,this.configuration.denoiseIterations=2):e==="Medium"?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=16,this.configuration.denoiseSamples=8,this.configuration.denoiseRadius=12,this.configuration.denoiseIterations=2):e==="High"?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=64,this.configuration.denoiseSamples=8,this.configuration.denoiseRadius=6,this.configuration.denoiseIterations=2):e==="Ultra"?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=64,this.configuration.denoiseSamples=16,this.configuration.denoiseRadius=6,this.configuration.denoiseIterations=2):["Neural-Performance","Neural-Low","Neural-Medium","Neural-High"].includes(e)&&(this.configuration.neuralDenoise=!0,[this.configuration.aoSamples,this.configuration.denoiseSamples]={"Neural-Performance":[8,4],"Neural-Low":[16,4],"Neural-Medium":[16,8],"Neural-High":[16,16]}[e])}};var{W:Ke,H:Se,D:Xt}=Ps;var xu=6,Ay=n=>[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255].map(e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4),Gm=new Map,Hm=n=>{let e=Gm.get(n);return e||Gm.set(n,e=Ay(n)),e},Hi=(n,e,t,i=0)=>{let s=Math.imul(n*73856093^e*19349663^t*83492791^i*2654435761,1597334677);return s^=s>>>15,s=Math.imul(s,2246822519),((s^s>>>13)>>>0)/4294967296},On=class{constructor(){this.b=Array.from({length:xu},()=>({p:[],n:[],c:[]})),this.m=null,this.lamps=[]}tri(e,t,i,s,r,a=1){let o=this.b[e],c=i[0]-t[0],l=i[1]-t[1],h=i[2]-t[2],u=s[0]-t[0],d=s[1]-t[1],p=s[2]-t[2],g=l*p-h*d,x=h*u-c*p,m=c*d-l*u,f=Math.hypot(g,x,m)||1;g/=f,x/=f,m/=f;let v=Hm(r);for(let y of[t,i,s])o.p.push(y[0],y[1],y[2]),o.n.push(g,x,m),o.c.push(v[0]*a,v[1]*a,v[2]*a)}quad(e,t,i,s,r,a,o){this.tri(e,t,i,s,a,o),this.tri(e,t,s,r,a,o)}sq(e,t,i,s,r=1){let a=this.b[e],o=Hm(s);for(let c of[0,1,2,0,2,3]){a.p.push(...t[c]),a.n.push(...i[c]);let l=Array.isArray(r)?r[c]:r;a.c.push(o[0]*l,o[1]*l,o[2]*l)}}bar(e,t,i,s,r,a,o=[0,1,0],c=1,l=0){let h=i[0]-t[0],u=i[1]-t[1],d=i[2]-t[2],p=Math.hypot(h,u,d)||1;h/=p,u/=p,d/=p;let g=u*o[2]-d*o[1],x=d*o[0]-h*o[2],m=h*o[1]-u*o[0],f=Math.hypot(g,x,m);f<1e-4?(g=1,x=m=0):(g/=f,x/=f,m/=f);let v=x*d-m*u,y=m*h-g*d,b=g*u-x*h,w=Math.min(s,r)*.16,_=(C,I,U)=>[C[0]+g*I+v*U,C[1]+x*I+y*U,C[2]+m*I+b*U],T=s/2,E=r/2,M=!l&&Math.min(s,r)>.1?[[T-w,-E],[T,-E+w],[T,E-w],[T-w,E],[-T+w,E],[-T,E-w],[-T,-E+w],[-T+w,-E]]:[[T,-E],[T,E],[-T,E],[-T,-E]],S=M.length;for(let C=0;C<S;C++){let[I,U]=M[C],[F,O]=M[(C+1)%S];this.quad(e,_(t,I,U),_(t,F,O),_(i,F,O),_(i,I,U),a,c)}for(let C=1;C<S-1;C++)this.tri(e,_(t,...M[0]),_(t,...M[C+1]),_(t,...M[C]),a,c),this.tri(e,_(i,...M[0]),_(i,...M[C]),_(i,...M[C+1]),a,c)}box(e,t,i,s,r,a,o,c,l){let h=(s+o)/2,u=(i+a)/2,d=(t+r)/2;r-t>=o-s?this.bar(e,[t,u,h],[r,u,h],o-s,a-i,c,[0,1,0],l):this.bar(e,[d,u,s],[d,u,o],r-t,a-i,c,[0,1,0],l)}cyl(e,t,i,s,r,a,o,c,l=8,h=1){for(let u=0;u<l;u++){let d=u/l*6.2832,p=(u+1)/l*6.2832,g=[Math.cos(d),0,Math.sin(d)],x=[Math.cos(p),0,Math.sin(p)];this.sq(e,[[t+g[0]*a,i,r+g[2]*a],[t+g[0]*o,s,r+g[2]*o],[t+x[0]*o,s,r+x[2]*o],[t+x[0]*a,i,r+x[2]*a]],[g,g,x,x],c,h),this.tri(e,[t,s,r],[t+x[0]*o,s,r+x[2]*o],[t+g[0]*o,s,r+g[2]*o],c,h)}}lathe(e,t,i,s,r,a,o=10,c=1){for(let l=0;l<r.length-1;l++){let[h,u]=r[l],[d,p]=r[l+1],g=Math.hypot(p-u,h-d)||1,x=(h-d)/g,m=(p-u)/g;for(let f=0;f<o;f++){let v=f/o*6.2832,y=(f+1)/o*6.2832,b=[Math.cos(v),Math.sin(v)],w=[Math.cos(y),Math.sin(y)],_=(E,M,S)=>[t+E[0]*M,i+S,s+E[1]*M],T=E=>[E[0]*m,x,E[1]*m];this.sq(e,[_(b,h,u),_(b,d,p),_(w,d,p),_(w,h,u)],[T(b),T(b),T(w),T(w)],a,c)}}}lantern(e,t,i,s=1,r=15220778){this.bar(0,[e,t+.52*s,i],[e,t+.3*s,i],.025,.025,2759186),this.lathe(4,e,t,i,[[.09,-.2],[.2,-.13],[.25,0],[.2,.13],[.09,.2]].map(a=>[a[0]*s,a[1]*s]),r,9),this.cyl(0,e,t+.19*s,t+.24*s,i,.1*s,.1*s,13081146,7),this.cyl(0,e,t-.24*s,t-.19*s,i,.1*s,.1*s,13081146,7),this.bar(5,[e,t-.24*s,i],[e,t-.46*s,i],.05*s,.05*s,14197306),this.lamps.push([e,t,i,s])}},en=6962466,Rt=9066032,tt=4400666,Sn=10234654,Fd=15260349,dl=9275260,pl=16768926,Kn={blue:[4218991,3231067,2506314],g:[4608602,3621450,2897212],gold:[12158255,10119714,8213018],green:[4156248,3233606,2442551]};function mu(n,e,t,i,s,r,a,o,c,l=4,h=3){let u=Math.hypot(t[0]-e[0],t[2]-e[2]),d=Math.max(1,Math.round(u/.33)),p=Kn[o],g=(v,y)=>{let b=(e[0]+(t[0]-e[0])*v)*(1-y)+(i[0]+(s[0]-i[0])*v)*y,w=(e[2]+(t[2]-e[2])*v)*(1-y)+(i[2]+(s[2]-i[2])*v)*y,_=e[1]+(i[1]-e[1])*y-r*Math.sin(y*Math.PI)*(1-y*.35),T=a[0]*Math.max(0,1-v*u/1.7)**2.2+a[1]*Math.max(0,1-(1-v)*u/1.7)**2.2;return[b,_+T*(1-y)**2,w]},x=Math.max(2,d),m=(v,y)=>{let w=g(v,y),_=g(Math.min(1,v+.02),y),T=g(v,Math.min(1,y+.02)),E=v+.02>1?g(v-.02,y):null,M=y+.02>1?g(v,y-.02):null,S=E?[w[0]-E[0],w[1]-E[1],w[2]-E[2]]:[_[0]-w[0],_[1]-w[1],_[2]-w[2]],C=M?[w[0]-M[0],w[1]-M[1],w[2]-M[2]]:[T[0]-w[0],T[1]-w[1],T[2]-w[2]],I=S[1]*C[2]-S[2]*C[1],U=S[2]*C[0]-S[0]*C[2],F=S[0]*C[1]-S[1]*C[0],O=Math.hypot(I,U,F)||1,H=U<0?-1/O:1/O;return[I*H,U*H,F*H]},f=[t[0]-e[0],t[2]-e[2]].map(v=>v/(u||1));for(let v=0;v<x;v++)for(let y=0;y<l;y++){let b=v/x,w=(v+1)/x,_=y/l,T=(y+1)/l,E=[g(b,_),g(w,_),g(w,T),g(b,T)],M=[m(b,_),m(w,_),m(w,T),m(b,T)],S=(E[1][0]-E[0][0])*(E[3][2]-E[0][2])-(E[1][2]-E[0][2])*(E[3][0]-E[0][0]);S>0?n.sq(2,[E[0],E[3],E[2],E[1]],[M[0],M[3],M[2],M[1]],p[2]):n.sq(2,E,M,p[2]);let C=E.map(U=>[U[0],U[1]-.11,U[2]]),I=[0,-1,0];S>0?n.sq(0,C,[I,I,I,I],tt,.9):n.sq(0,[C[0],C[3],C[2],C[1]],[I,I,I,I],tt,.9)}for(let v=0;v<=d;v++){let y=v/d,b=p[(v*7+(e[0]*3|0))%5===0?1:0],w=.078,_=null;for(let M=0;M<=l;M++){let S=M/l,C=g(y,S),I=m(y,S),U=Array.from({length:h+1},(F,O)=>O).map(F=>{let O=F/h*Math.PI,H=Math.cos(O)*w,ne=Math.sin(O)*w;return{v:[C[0]+f[0]*H+I[0]*ne,C[1]+I[1]*ne,C[2]+f[1]*H+I[2]*ne],n:[f[0]*Math.cos(O)+I[0]*Math.sin(O),I[1]*Math.sin(O),f[1]*Math.cos(O)+I[2]*Math.sin(O)]}});if(_)for(let F=0;F<h;F++){let O=_[F],H=_[F+1],ne=U[F+1],G=U[F],ee=.88+.24*((v*13+M*7)%5)/5,se=[H.v[0]-O.v[0],H.v[1]-O.v[1],H.v[2]-O.v[2]],xe=[G.v[0]-O.v[0],G.v[1]-O.v[1],G.v[2]-O.v[2]],ke=se[1]*xe[2]-se[2]*xe[1],te=se[2]*xe[0]-se[0]*xe[2],J=se[0]*xe[1]-se[1]*xe[0];ke*O.n[0]+te*O.n[1]+J*O.n[2]>0?n.sq(2,[O.v,H.v,ne.v,G.v],[O.n,H.n,ne.n,G.n],b,ee):n.sq(2,[O.v,G.v,ne.v,H.v],[O.n,G.n,ne.n,H.n],b,ee)}_=U}let T=g(y,0),E=c;if(n.bar(2,[T[0]-E[0]*.02,T[1]+.02,T[2]-E[2]*.02],[T[0]+E[0]*.05,T[1]+.01,T[2]+E[2]*.05],.17,.17,p[1],[0,1,0],1,1),v<d){let M=g((v+.5)/d,0);n.bar(2,[M[0],M[1]-.02,M[2]],[M[0]+E[0]*.05,M[1]-.03,M[2]+E[2]*.05],.15,.07,p[2])}}return g}function Ud(n,e,t,i,s,r=1){for(let a=0;a<e.length-1;a++)n.bar(2,e[a],e[a+1],t,i,Kn[s][1],[0,1,0],r)}function Id(n,e,t,i,s,r,a,o,c=1){let l=e-a[0],h=t+a[1],u=i-a[2],d=s+a[3],p=h-l,g=d-u,x=p>=g*.92,m=x?g:p,f=x?p:g,v=m*.36*c+.35,y=Math.min(m*.27,f*.3),b=v*.46,w=G=>a[G]>.3?.55:.12,_=(l+h)/2,T=(u+d)/2,E=r-.1,M=x?(G,ee,se)=>[l+G,E+se,u+ee]:(G,ee,se)=>[l+ee,E+se,u+G],S=x?{u0:0,u1:1,v0:2,v1:3}:{u0:2,u1:3,v0:0,v1:1},C=(G,ee)=>x?[G,0,ee]:[ee,0,G],I=(G,ee)=>Math.min(w(S[G]),w(S[ee])),U=m/2,F=Math.min(y+.35,f/2-.02);for(let G of[1,-1]){let ee=G>0?m:0,se=G>0?m-y:y,xe=I("u0",G>0?"v1":"v0"),ke=I("u1",G>0?"v1":"v0");mu(n,M(0,ee,0),M(f,ee,0),M(y,se,b),M(f-y,se,b),.1,[xe,ke],o,C(0,G)),mu(n,M(F-.35-.22,se,b-.02),M(f-F+.35+.22,se,b-.02),M(F-.35-.22,U,v),M(f-F+.35+.22,U,v),.09,[0,0],o,C(0,G))}for(let G of[1,-1]){let ee=G>0?f:0,se=G>0?f-y:y,xe=I(G>0?"u1":"u0","v0"),ke=I(G>0?"u1":"u0","v1");mu(n,M(ee,0,0),M(ee,m,0),M(se,y,b),M(se,m-y,b),.08,[xe,ke],o,C(G,0));let te=se-G*.06,J=M(te,y,b),q=M(te,m-y,b),N=M(te,U,v-.06);n.tri(1,J,q,N,12166531),n.tri(1,J,N,q,12166531);let B=se+G*.16;n.bar(0,M(B,y-.1,b-.02),M(B,U,v-.02),.07,.2,Sn),n.bar(0,M(B,m-y+.1,b-.02),M(B,U,v-.02),.07,.2,Sn);for(let[K,ue,pe]of[[0,y,xe],[m,m-y,ke]]){let we=[M(se,ue,b+.12)];for(let Ve=1;Ve<=5;Ve++){let Ne=Ve/5;we.push(M(se+(ee-se)*Ne,ue+(K-ue)*Ne,b*(1-Ne)+.13-.1*Math.sin(Ne*3.1)+pe*Ne*Ne))}let Qe=(ee-se)/y*.16,L=(K-ue)/y*.16;pe>.3&&(we.push(M(ee+Qe,K+L,.13+pe*1.32)),we.push(M(ee+Qe*1.6,K+L*1.6,.13+pe*1.8))),Ud(n,we,.16,.17,o)}}let O=F-.35-.26,H=M(O,U,v+.12),ne=M(f-O,U,v+.12);n.bar(2,H,ne,.2,.34,Kn[o][1]),n.bar(2,[H[0],H[1]+.2,H[2]],[ne[0],ne[1]+.2,ne[2]],.27,.09,Kn[o][0]);for(let[G,ee]of[[O,-1],[f-O,1]]){let se=[[0,.1],[.12,.4],[.02,.66],[-.16,.74]].map(([xe,ke])=>M(G+ee*xe,U,v+.1+ke));Ud(n,se,.15,.2,o)}if(c>1.05){let G=M(f/2,U,v+.36);n.lathe(2,G[0],G[1],G[2],[[.16,0],[.24,.1],[.1,.24],[.18,.38],[.02,.7]],13212218,8)}}function Ld(n,e,t,i,s,r,a,o,c,l,h){let u=[a,0,o],d=Math.hypot(s-e,r-i),p=(s-e)/d,g=(r-i)/d,x=[e+a*h-p*(c?h:0),t-.42,i+o*h-g*(c?h:0)],m=[s+a*h+p*(l?h:0),t-.42,r+o*h+g*(l?h:0)];mu(n,x,m,[e,t+.12,i],[s,t+.12,r],.06,[c?.42:0,l?.42:0],"g",u,2,3);for(let[f,v,y,b]of[[c,x,[e,t+.2,i],-1],[l,m,[s,t+.2,r],1]])if(f){let w=_=>[y[0]+(v[0]-y[0])*_,y[1]+(v[1]-y[1])*_-.06*Math.sin(_*3.1)+.5*_**3,y[2]+(v[2]-y[2])*_];Ud(n,[0,.3,.6,.85,1.08,1.2].map(w),.13,.14,"g")}n.bar(2,[e,t+.17,i],[s,t+.17,r],.12,.14,Kn.g[1])}function bi(n,e,t,i,s,r,a){n.quad(3,e(0,0,0),e(t,0,0),e(t,i,0),e(0,i,0),pl),n.quad(3,e(0,0,-.05),e(0,i,-.05),e(t,i,-.05),e(t,0,-.05),pl);let o=.05,c=(l,h,u=o)=>n.bar(0,e(...l,.03),e(...h,.03),u,u,a);c([0,0],[t,0],.1),c([0,i],[t,i],.1),c([0,0],[0,i],.1),c([t,0],[t,i],.1);for(let l=1;l<s;l++)c([t*l/s,0],[t*l/s,i],.035);for(let l=1;l<r;l++)c([0,i*l/r],[t,i*l/r],.035)}function Zs(n,e,t,i,s,r){let a=Math.max(2,Math.round(t/.75)),o=(c,l,h,u=0)=>n.bar(0,e(...c,u),e(...l,u),h,h,s);o([0,i+.78],[t,i+.78],.085),o([0,i+.55],[t,i+.55],.045),o([0,i+.14],[t,i+.14],.055);for(let c=0;c<=a;c++)if(o([t*c/a,i],[t*c/a,i+.86],.075),c<a)for(let l=1;l<4;l++)o([t*(c+l/4)/a,i+.14],[t*(c+l/4)/a,i+.55],.03);r&&n.bar(0,e(.05,i+.36,-.18),e(t-.05,i+.36,-.18),.26,.05,Rt)}function Nd(n,e,t,i,s,r,a){let o=Se-.3,c=s==="stage"||s==="shrine"?Sn:en,l=(d,p,g)=>e(d,i+p,g),h=(d,p,g,x,m,f,v)=>{n.quad(m,l(d,p,0),l(g,p,0),l(g,x,0),l(d,x,0),f,v)},u=(d,p,g,x=c,m=.02)=>n.bar(0,l(...d,m),l(...p,m),g,g,x);if(u([0,.06],[t,.06],.14),u([0,o-.05],[t,o-.05],.2),a&&(s==="food"||s==="shop")){if(u([0,.82],[t,.82],.1,Rt,.22),n.bar(0,l(.05,.42,.16),l(t-.05,.42,.16),.12,.78,Rt),s==="food"){for(let x=0;x<3;x++){let m=l(.5+x*(t-1)/2,.87,.22);n.lathe(1,m[0],m[1],m[2],[[.1,0],[.17,.1],[.17,.12]],14673898,8)}let g=l(t*.5,.9,-.05);n.lathe(0,g[0],g[1],g[2],[[.3,0],[.32,.16],[.3,.2],[.32,.36],[.02,.46]],12159566,10)}else for(let g=0;g<6;g++){let x=l(.25+g*(t-.5)/5,.96,.2),m=[14174508,15118908,4161414,13200010][(g+(r*7|0))%4];n.lathe(5,x[0],x[1],x[2],[[.05,-.1],[.12,0],[.12,.1],[.04,.2]],m,7)}let d=7,p=s==="food"?[12728870,15786692]:[3108728,15786692];for(let g=0;g<d;g++){let x=t*g/d,m=t*(g+1)/d,f=l(x,o-.12,.05),v=l(m,o-.12,.05),y=l(m,o-.5,.42),b=l(x,o-.5,.42),w=l((x+m)/2,o-.7,.44);n.quad(5,f,b,y,v,p[g%2]),n.quad(5,f,v,y,b,p[g%2],.6),n.tri(5,b,w,y,p[g%2]),n.tri(5,b,y,w,p[g%2])}return}if(a&&s==="stage"){for(let d of[0,1])for(let p=0;p<3;p++){let g=d?t-.12-p*.14:.12+p*.14,x=l(g,.1,.1+p%2*.08),m=l(g+(d?.3:-.02)*0,o-.2,.1+p%2*.08);n.bar(5,x,m,.15,.07,p%2?11740700:9182232)}u([0,o-.3],[t,o-.3],.22,13079090,.12);return}if(s==="bath"){let d=Math.round(t/.24);for(let p=0;p<d;p++)u([t*(p+.5)/d,.1],[t*(p+.5)/d,o-.1],.2,p%3?Rt:8146476,-.06);if(a){let p=l(t/2,.1,.06),g=.95;n.quad(5,l(t/2-g/2,.1,.08),l(t/2+g/2,.1,.08),l(t/2+g/2,1.75,.08),l(t/2-g/2,1.75,.08),3430510),bi(n,(x,m,f)=>l(.16+x,1.25+m,f+.06),.62,.5,3,2,tt),bi(n,(x,m,f)=>l(t-.78+x,1.25+m,f+.06),.62,.5,3,2,tt)}return}if(s==="craft"){if(a){u([0,.5],[t,.5],.09,Rt,.05);for(let p=0;p<6;p++)u([t*(p+.5)/6,.06],[t*(p+.5)/6,.5],.05,11901525,.05);for(let p=0;p<3;p++){let g=l(t*(p+.3)/3,o-.14,.06),x=l(t*(p+.3)/3,o-.62-p%2*.12,.06);n.bar(5,g,x,.52,.025,[13084776,11901525,13677688][p],[1,0,0])}return}h(0,0,t,o,1,12757106);let d=Math.round(t/.26);for(let p=0;p<=d;p++)u([t*p/d,.06],[t*p/d,o-.06],.05,10322504,.03);return}if(s==="school"){if(h(0,0,t,o,1,15788246),a){let d=Math.max(3,Math.round(t/.6)),p=t/d;for(let g=0;g<d;g++)bi(n,(x,m,f)=>l(g*p+.03+x,.62+m,f+.02),p-.06,1.42,2,6,3351580),n.bar(0,l(g*p+p/2,.12,.03),l(g*p+p/2,.56,.03),p-.08,.05,4400666)}else bi(n,(d,p,g)=>l(t/2-.55+d,.8+p,g+.02),1.1,1.1,5,5,3351580);return}if(s==="shrine"){if(h(0,0,t,o,1,10697256),a){for(let d=0;d<4;d++)bi(n,(p,g,x)=>l(t/2-.98+d*.49+p,.55+g,x+.03),.47,1.35,2,5,8134422);for(let d=0;d<4;d++)n.bar(0,l(t/2-.98+d*.49+.235,.3,.03),l(t/2-.98+d*.49+.235,.5,.03),.42,.04,8134422)}return}if(s==="home"){if(h(0,0,t,o,1,15326400),u([0,.62],[t,.62],.08),a){let d=t/2;for(let p of[-1,1]){let g=d+p*.33;n.bar(0,l(g,.06,.05),l(g,1.72,.05),.62,.06,9187106);for(let x=0;x<3;x++)for(let m=0;m<2;m++)n.bar(2,l(g-.16+m*.32,.5+x*.42,.09),l(g-.16+m*.32,.56+x*.42,.09),.06,.04,14262586);bi(n,(x,m,f)=>l(d+p*(d-.42)-.33+x,.8+m,f+.02),.66,1.05,4,4,c)}u([d-.72,1.76],[d+.72,1.76],.12,9187106,.06),n.bar(0,l(d-.55,2.02,.12),l(d+.55,2.02,.12),.34,.07,1912634,[0,0,1]),n.bar(2,l(d-.4,2.02,.17),l(d+.4,2.02,.17),.05,.02,14723902)}else bi(n,(d,p,g)=>l(t/2-.5+d,.85+p,g+.02),1,1,4,4,c);return}if(s==="tea"){if(a||r>.3){let d=Math.max(2,Math.round(t/.72)),p=t/d;for(let g=0;g<d;g++)bi(n,(x,m,f)=>l(g*p+.04+x,.78+m,f),p-.08,1.3,3,4,c),n.bar(0,l(g*p+p/2,.16,0),l(g*p+p/2,.7,0),p-.1,.05,Rt)}else h(0,0,t,o,1,Fd),bi(n,(d,p,g)=>l(t/2-.5+d,.9+p,g+.02),1,1,4,4,c);return}if(h(0,0,t,o,1,Fd),u([t*.5,0],[t*.5,.62],.07),u([0,.66],[t,.66],.08),r<.3){let p=t/2,g=1.33,x=16;for(let m=0;m<x;m++){let f=m/x*6.2832,v=(m+1)/x*6.2832;n.tri(3,l(p,g,.02),l(p+Math.cos(f)*.62,g+Math.sin(f)*.62,.02),l(p+Math.cos(v)*.62,g+Math.sin(v)*.62,.02),pl),n.bar(0,l(p+Math.cos(f)*.62,g+Math.sin(f)*.62,.04),l(p+Math.cos(v)*.62,g+Math.sin(v)*.62,.04),.1,.1,c)}u([p-.62,g],[p+.62,g],.04,c,.04),u([p,g-.62],[p,g+.62],.04,c,.04)}else{let d=a?.74:.5;bi(n,(p,g,x)=>l(.24+p,.82+g,x+.02),d,1.05,3,4,c),bi(n,(p,g,x)=>l(t-.24-d+p,.82+g,x+.02),d,1.05,3,4,c)}}var ml={food:1,shop:1,stage:1,craft:1},gu={field:1,dock:1,tower:1};function Od(n,e,t,i){if(n==="home")return[];let s=e*Ke,r=t*Se,a=i*Xt,o=Math.PI,c=(l,h,u)=>s+h+l*u;return n==="tea"?[[s+.72,r+.44,a+1.2,o/2,1],[s+2.28,r+.44,a+1.2,-o/2,1],[s+1.5,r+.44,a+.5,0,1]]:n==="food"?[0,2,1,3].map(l=>[c(l,.42,.72),r+.5,a+2.62,o,1]):n==="shop"?[0,1,2].map(l=>[c(l,.6,.9),r,a+2.6,o+(l-1)*.3,0]):n==="inn"?[[s+1,r+.66,a+.7,0,3]]:n==="bath"?[[s+.85,r-.04,a+1.05,.6,4],[s+2.15,r-.04,a+1.05,-.6,4],[s+1.5,r-.04,a+.66,0,4]]:n==="stage"?[0,1,2,3,4,5,6].map(l=>[c(l,.3,.4),r+(l%2?.02:.3),a+(l%2?2.38:2.72),o,l%2?2:1]):n==="shrine"?[0,1,2,3].map(l=>[c(l,.48,.68),r+.1,a+1.72,o,2]):n==="school"?[[s+.62,r+.44,a+1.55,o,1],[s+1.5,r+.44,a+1.55,o,1],[s+2.38,r+.44,a+1.55,o,1],[s+1.06,r,a+1.98,o,0]]:n==="tower"?[0,1,2,3,4,5,6].map(l=>{let h=(l-3)*.42;return[s+1.5+Math.sin(h)*1.18,r+.02,a+1.5+Math.cos(h)*1.18,h,0]}):[]}var Za=["waiter","lady","scholar","porter"];function Vm(n,e){let t=[];if(e&&n.t==="home")return(e.min>1290||e.min<420)&&e.staff.filter(o=>o.h===n.id).slice(0,n.n*2).forEach((o,c)=>{let[l,h,u]=He(n.cells[c>>1]);t.push([l*Ke+(c%2?2.25:1.5),h*Se,u*Xt+1.35,c%2?-.5:.3,Za[o.m],0,o])}),t;let i=e&&!e.free?ti(e,n):null;if(i&&!i.length)return t;let s=a=>i?Za[i[a%i.length].m]:"waiter",r=Math.PI;for(let a of n.cells){let[o,c,l]=He(a),h=o-n.x,u=o*Ke,d=c*Se,p=l*Xt,g=x=>i?i[x%i.length]:null;if(n.t==="food"&&h%2===0&&t.push([u+1.9,d,p+1.35,0,s(h),6,g(h)]),n.t==="shop"&&h%2===0&&t.push([u+1.5,d,p+1.4,0,s(h),6,g(h)]),n.t==="tea"&&h===0&&t.push([u+2.52,d,p+.42,-.6,s(h),6,g(0)]),["inn","bath","shrine"].includes(n.t)&&h===0&&i&&t.push([u+2.6,d,p+1.5,-.7,s(0),0,g(0)]),n.t==="school"&&h===0&&t.push([u+1.5,d,p+.62,0,s(0),5,g(0)]),n.t==="craft"){let x=g(h);(!i||h<i.length)&&t.push([u+1.2,d,p+1.75,r*.9,s(h),6,x])}n.t==="field"&&h%2===0&&(!i||h/2<i.length*2)&&t.push([u+1.4,d+.02,p+1.5+h%3*.3,h,s(h),6,g(h/2)]),n.t==="dock"&&t.push([u+.6,d,p+1.9,.4,s(0),5,g(0)]),n.t==="stage"&&t.push([u+(h%2?1.1:1.6),d+.52,p+1.3,0,h%3===1?"scholar":"opera",5,h?null:g(0)])}return t}function Ry(n,e,t,i,s,r,a,o,c){let l=t+Ke,h=s+.13,u=e==="stage"||e==="shrine"?11026476:Fd,d=e==="stage"||e==="shrine"?Sn:en,p=(f,v,y,b,w,_,T,E,M)=>n.box(f,t+v,i+y,s+b,t+w,i+_,s+T,E,M),g=(f,v,y,b=.07)=>n.bar(0,[t+f,i,s+v],[t+f,i+y,s+v],b,b,tt);n.quad(1,[t,i,h],[l,i,h],[l,i+Se-.3,h],[t,i+Se-.3,h],e==="bath"?10119745:u),n.bar(0,[t,i+.5,h+.03],[l,i+.5,h+.03],.05,.09,d),n.bar(0,[t,i+Se-.4,h+.05],[l,i+Se-.4,h+.05],.12,.16,d),n.quad(0,[t,i+Se-.31,s],[l,i+Se-.31,s],[l,i+Se-.31,s+2.2],[t,i+Se-.31,s+2.2],tt),a.l!=="same"&&n.quad(1,[t+.14,i,s+2.15],[t+.14,i,s],[t+.14,i+Se-.3,s],[t+.14,i+Se-.3,s+2.15],u,.92),a.r!=="same"&&n.quad(1,[l-.14,i,s],[l-.14,i,s+2.15],[l-.14,i+Se-.3,s+2.15],[l-.14,i+Se-.3,s],u,.92);let x=(f,v)=>{p(5,f,.95,.15,f+.5,1.95,.18,15985362),p(5,f+.08,1.1,.18,f+.42,1.8,.19,v),n.bar(0,[t+f-.05,i+1.97,s+.2],[t+f+.55,i+1.97,s+.2],.05,.05,tt),n.bar(0,[t+f-.05,i+.93,s+.2],[t+f+.55,i+.93,s+.2],.05,.05,tt)},m=(f,v,y,b,w=1)=>n.lathe(1,t+f,i+v,s+y,[[.05,0],[.12,.06],[.13,.14],[.06,.22],[.07,.25]].map(_=>[_[0]*w,_[1]*w]),b,9);if(e==="tea"){n.cyl(0,t+1.5,i+.66,i+.73,s+1.2,.52,.52,8013094,14),n.cyl(0,t+1.5,i,i+.66,s+1.2,.09,.07,tt,8),n.cyl(0,t+1.5,i,i+.06,s+1.2,.3,.26,tt,10);for(let[f,v]of[[.72,1.2],[2.28,1.2],[1.5,.5]])n.cyl(0,t+f,i+.36,i+.43,s+v,.21,.21,Rt,10),n.cyl(0,t+f,i,i+.36,s+v,.17,.15,tt,10);m(1.5,.73,1.2,4157304,.85);for(let[f,v]of[[1.22,1.2],[1.78,1.2],[1.5,.95]])n.lathe(1,t+f,i+.73,s+v,[[.03,0],[.055,.06]],15921382,7);r<.6?x(r<.3?.35:2.1,8231562):(p(0,.3,.75,.15,1.05,.8,.38,Rt),m(.5,.8,.27,11552814,.8),m(.82,.8,.27,14266970,.7))}if(e==="food"){p(1,.3,0,.2,1.5,.72,.85,10246720),p(1,.26,.72,.16,1.54,.8,.9,12102550);for(let f of[.62,1.18])n.lathe(0,t+f,i+.8,s+.52,[[.2,0],[.27,.08],[.27,.13],[.24,.13]],3354670,12),n.cyl(1,t+f,i+.86,i+.88,s+.52,.23,.23,15325614,12);n.quad(3,[t+.5,i+.12,s+.86],[t+.82,i+.12,s+.86],[t+.82,i+.4,s+.86],[t+.5,i+.4,s+.86],16751173);for(let f of[1.15,1.6]){p(0,1.65,f,.15,2.85,f+.05,.45,Rt);for(let v=0;v<5;v++)n.lathe(1,t+1.8+v*.22,i+f+.05,s+.3,[[.04,0],[.09,.08],[.08,.1]],v%2?15133928:6262691,7)}for(let f=0;f<3;f++)n.lathe(1,t+1.9+f*.38,i,s+.4,[[.12,0],[.2,.14],[.19,.34],[.1,.44],[.11,.48]],f===1?7031344:8871996,9);for(let f=0;f<4;f++){let v=.42+f*.72;n.cyl(0,t+v,i+.42,i+.48,s+2.62,.17,.17,Rt,9),n.cyl(0,t+v,i,i+.42,s+2.62,.13,.1,tt,8)}}if(e==="shop"){for(let f of[.35,.85,1.35]){p(0,.2,f,.14,2.8,f+.05,.5,Rt);for(let v=0;v<8;v++){let y=[14174508,15118908,4161414,13200010,8231498,15787208][(v*5+Math.floor(f*7)+Math.floor(r*9))%6],b=.38+v*.32;(v+Math.floor(f*4))%3===0?p(5,b-.11,f+.05,.2,b+.11,f+.3,.42,y):m(b,f+.05,.32,y,1.05)}}for(let f of[.2,1.5,2.8])n.bar(0,[t+f,i,s+.32],[t+f,i+1.85,s+.32],.07,.36,tt)}if(e==="home"){p(0,.2,.66,.4,1.25,.74,1,6961698);for(let[f,v]of[[.26,.46],[1.19,.46],[.26,.94],[1.19,.94]])g(f,v,.66,.06);p(5,.45,.74,.55,.8,.77,.85,15985362),n.cyl(4,t+1.05,i+.74,i+.92,s+.6,.04,.03,16761955,7),n.lamps.push([t+1.05,i+1.1,s+1,.6]);for(let f of[.1,.6,1.1,1.6]){p(0,1.75,f,.14,2.8,f+.05,.5,tt);for(let v=0;v<8;v++)p(5,1.82+v*.11,f+.05,.2,1.9+v*.11,f+.3+(v*7+o)%3*.04,.44,[4157304,10107436,13214810,6122828][(v*3+Math.floor(r*9))%4])}for(let f of[1.75,2.8])n.bar(0,[t+f,i,s+.32],[t+f,i+1.95,s+.32],.06,.36,tt);x(.5,8231562)}if(e==="inn"){p(0,.2,.18,.2,2,.42,1.2,6961698),p(5,.24,.42,.24,1.96,.56,1.16,16050902),p(5,.8,.54,.22,1.98,.84,1.18,[11680308,3828364,6126924][Math.floor(r*3)]),p(5,.28,.52,.36,.6,.6,1.04,15324068);for(let[f,v]of[[.22,.22],[1.98,.22],[.22,1.18],[1.98,1.18]])g(f,v,1.85,.06);p(0,.16,1.82,.16,2.04,1.9,1.24,en);for(let f of[.24,1.86])p(5,f,.5,1.18,f+.12,1.82,1.22,15255968);p(0,2.3,.5,.3,2.8,.56,.8,Rt);for(let[f,v]of[[2.34,.34],[2.76,.34],[2.34,.76],[2.76,.76]])g(f,v,.5,.05);n.cyl(4,t+2.55,i+.56,i+.74,s+.55,.035,.03,16761955,7),n.lamps.push([t+2.55,i+.9,s+.9,.5]),x(2.28,10124130)}if(e==="bath"){for(let v=0;v<18;v++){let y=v/18*6.2832,b=(v+1)/18*6.2832,w=(O,H)=>[t+1.5+Math.cos(O)*H*1.2,s+1.08+Math.sin(O)*H*.88],[_,T]=w(y,1),[E,M]=w(b,1),[S,C]=w(y,.92),[I,U]=w(b,.92),F=v%2?11040326:9856312;n.quad(0,[E,i,M],[_,i,T],[_,i+.62,T],[E,i+.62,M],F),n.quad(0,[_,i+.62,T],[S,i+.62,C],[I,i+.62,U],[E,i+.62,M],12619352),n.quad(0,[S,i+.4,C],[I,i+.4,U],[I,i+.62,U],[S,i+.62,C],F),n.tri(2,[t+1.5,i+.5,s+1.08],[I,i+.5,U],[S,i+.5,C],6271925)}p(0,.2,1.1,.15,.9,1.15,.4,Rt);for(let v=0;v<3;v++)p(5,.28+v*.2,1.15,.18,.44+v*.2,1.28,.36,[15919832,9416880,14861978][v]);n.lathe(0,t+2.7,i,s+1.85,[[.12,0],[.16,.24],[.13,.24]],12159566,9)}if(e==="stage"){p(0,0,0,.15,Ke,.52,2.02,10115636),p(0,.15,.2,2.62,2.85,.27,2.84,8013094);let f=12;for(let v=0;v<f;v++)p(5,Ke*v/f,.3,.16+v%2*.06,Ke*(v+1)/f,2.1,.24+v%2*.06,v%2?11544607:9379098);p(5,0,1.75,.26,Ke,2.12,.34,14262586),o===0&&(n.cyl(5,t+.45,i+.75,i+1.05,s+.75,.24,.24,11743263,12),n.cyl(1,t+.45,i+1.05,i+1.07,s+.75,.22,.22,15852482,12),g(.3,.75,.75),g(.6,.75,.75)),o===c-1&&(p(0,2.35,.52,.5,2.8,.95,.95,8003352),m(2.57,.95,.72,14266970)),n.lamps.push([t+1.5,i+1.8,s+1.4,1])}if(e==="school"){for(let f of[.15,.7,1.25,1.75]){p(0,.2,f,.14,2.8,f+.05,.46,3022616);for(let v=0;v<15;v++)(v*5+Math.floor(f*9)+o)%7&&p(5,.3+v*.165,f+.05,.2,.42+v*.165,f+.28+v*7%3*.05,.42,[4157304,9058860,13214810,6122828,15129792][(v*3+Math.floor(f*5))%5])}for(let f of[.62,1.5,2.38]){p(0,f-.34,.52,1,f+.34,.58,1.36,6961698);for(let v of[-.28,.28])g(f+v,1.18,.52,.06);p(5,f-.2,.58,1.08,f+.16,.6,1.3,15985362),n.cyl(0,t+f,i+.36,i+.43,s+1.55,.19,.19,Rt,9),n.cyl(0,t+f,i,i+.36,s+1.55,.15,.13,tt,9)}n.lamps.push([t+1.5,i+1.5,s+1.2,.6])}if(e==="craft"){p(0,.5,.62,1.05,2,.72,1.5,10119745);for(let[f,v]of[[.58,1.12],[1.92,1.12],[.58,1.43],[1.92,1.43]])g(f,v,.62,.08);for(let f=0;f<4;f++)n.cyl(0,t+.75+f*.3,i+.72,i+.82+f%2*.1,s+1.22,.1,.12,[11901525,13084776][f%2],8);for(let f=0;f<9;f++)n.bar(0,[t+2.35+f%3*.15,i,s+.3+(f/3|0)*.14],[t+2.3+f%3*.17,i+1.9+f%4*.08,s+.22+(f/3|0)*.1],.09,.09,[11117658,9411148,12562018][f%3],[0,1,0],1,1);for(let f=0;f<3;f++)n.lathe(0,t+.45+f*.5,i+1.2,s+.26,[[.12,0],[.2,.1],[.18,.22],[.13,.24]],13084776,9);p(0,.2,1.14,.14,1.9,1.2,.42,Rt);for(let f=0;f<2;f++)n.lathe(5,t+.7+f*.62,i,s+.55,[[.16,0],[.26,.16],[.24,.34],[.1,.4]],[14174508,15118908][f],9)}if(e==="shrine"){p(0,.7,0,.25,2.3,.72,.9,8134422),p(5,.8,.1,.9,2.2,.7,.93,14262586),n.lathe(2,t+1.5,i+.72,s+.5,[[.34,0],[.36,.1],[.26,.16],[.3,.36],[.24,.62],[.12,.72],[.15,.82],[.16,.96],[.1,1.08],[.03,1.16]],14723902,14);for(let f of[.85,2.15])n.cyl(5,t+f,i+.72,i+1,s+.7,.04,.035,13121322,7),n.cyl(4,t+f,i+1,i+1.07,s+.7,.025,.005,16761955,6);n.lathe(2,t+1.5,i,s+1.3,[[.1,0],[.2,.1],[.24,.3],[.26,.36],[.2,.36]],9071156,10);for(let f of[-.06,0,.06])n.bar(0,[t+1.5+f,i+.34,s+1.3],[t+1.5+f*1.4,i+.66,s+1.3],.018,.018,11878444);for(let f=0;f<4;f++)n.cyl(5,t+.48+f*.68,i,i+.1,s+1.72,.24,.22,14262586,10);n.lamps.push([t+1.5,i+1.3,s+1.2,.9])}}var vu=(n,e,t)=>{let i=He(n.cells[0]),s=He(n.cells[n.n-1]),r=i[2]!==s[2],a=r?(t-i[2]*Xt)/(n.n*Xt):(e-i[0]*Ke)/(n.n*Ke);return n.n<2?0:-.11*n.n*4*Math.max(0,a*(1-a))};function Cy(n,e,t,i,s,r){let o=u=>{let d=(u+.5)/8*6.2832;return[Math.cos(d),Math.sin(d)]},c=(u,d,p)=>{let[g,x]=o(u);return[e+g*d,t+p,i+x*d]},l=Se-.02,h=1;for(let u=0;u<8;u++){n.tri(0,[e,t,i],c(u+1,1.42,0),c(u,1.42,0),Rt),n.quad(0,c(u,1.42,0),c(u+1,1.42,0),c(u+1,1.42,-.16),c(u,1.42,-.16),tt);let d=c(u,h,0),p=c(u+1,h,0),g=Math.hypot(p[0]-d[0],p[2]-d[2]),x=(p[0]-d[0])/g,m=(p[2]-d[2])/g,f=-m,v=x,y=f*(d[0]-e)+v*(d[2]-i)>0?1:-1,b=(I,U,F)=>[d[0]+x*I+f*y*F,t+U,d[2]+m*I+v*y*F];if(n.cyl(0,d[0],t,t+l-.35,d[2],.085,.075,Sn,6),r){n.bar(0,c(u,1.36,-.1),c(u,1.36,l+.3),.06,.06,11901525,[1,0,0],1,1);continue}((I,U,F,O,H,ne)=>y>0?n.quad(I,b(O,F,0),b(U,F,0),b(U,H,0),b(O,H,0),ne):n.quad(I,b(U,F,0),b(O,F,0),b(O,H,0),b(U,H,0),ne))(1,0,0,g,l-.3,u%2?15326400:10697256);let _=(I,U,F)=>b(.1+I,.5+U,F+.02);n.quad(3,_(g-.2,0,0),_(0,0,0),_(0,1.1,0),_(g-.2,1.1,0),pl),n.quad(3,_(0,0,0),_(g-.2,0,0),_(g-.2,1.1,0),_(0,1.1,0),pl);for(let I=0;I<=3;I++)n.bar(0,_((g-.2)*I/3,0,.02),_((g-.2)*I/3,1.1,.02),.035,.035,en,[1,0,0],1,1);for(let I of[0,.55,1.1])n.bar(0,_(0,I,.02),_(g-.2,I,.02),.04,.04,en,[0,1,0],1,1);for(let I of[.42,.8])n.bar(0,c(u,1.36,I),c(u+1,1.36,I),.06,.06,Sn,[0,1,0],1,1);n.bar(0,c(u,1.36,0),c(u,1.36,.88),.08,.08,Sn,[1,0,0],1,1),u%2&&n.lantern(...c(u,1.5,l-.75),.62);let T=c(u,1.72,l-.52),E=c(u+1,1.72,l-.52),M=c(u,.92,l-.12),S=c(u+1,.92,l-.12);T[1]+=.12,E[1]+=.12;let C=[(T[0]+E[0])/2,t+l-.56,(T[2]+E[2])/2];for(let[I,U,F]of[[T,C,M],[C,E,S],[C,S,M]])n.tri(2,I,F,U,Kn.green[0]),n.tri(0,I,U,F,tt);if(n.bar(2,M,[T[0]+(T[0]-e)*.06,T[1]+.1,T[2]+(T[2]-i)*.06],.1,.12,Kn.green[1],[0,1,0],1,1),n.bar(2,T,C,.09,.09,Kn.green[1],[0,1,0],1,1),n.bar(2,C,E,.09,.09,Kn.green[1],[0,1,0],1,1),s){let I=[e,t+l+1.35,i],U=c(u,1.5,l-.3),F=c(u+1,1.5,l-.3),O=c(u,.62,l+.3),H=c(u+1,.62,l+.3);n.quad(2,U,O,H,F,Kn.green[0]),n.tri(2,O,I,H,Kn.green[0],1.1),n.bar(2,U,O,.1,.12,Kn.green[1],[0,1,0],1,1),n.bar(2,O,I,.1,.12,Kn.green[1],[0,1,0],1,1)}}s&&!r&&(n.lathe(2,e,t+l+1.25,i,[[.2,0],[.26,.12],[.1,.22],[.2,.36],[.22,.5],[.08,.64],[.14,.76],[.05,.92],[.02,1.5]],14723902,9),n.lamps.push([e,t+l+1,i,1.4])),n.lamps.push([e,t+1.3,i+1.2,1])}var Qa=8;function gl(n,e,t,i,s){let r=Bd(n,e,t,i,s);for(;;){let a=r.next();if(a.done)return a.value}}function*Bd(n,e,t,i,s){let r=new On;r.face=new On,r.in=new On,r.in.lamps=r.lamps;let a=e*Se,o=(m,f,v)=>n.grid.get(st(m,f,v)),c=[];for(let m of n.rooms)if(m.y===e&&!(i&&i.has(m))&&(!t||m===t))for(let f of m.cells){let v=He(f);(s==null||(v[0]/Qa|0)===s||!le[m.t].open)&&c.push([...v,m])}let l=(m,f,v,y)=>{if(ut(m,f,v))return"rock";let b=o(m,f,v);return!b||i&&i.has(b)?"air":b===y?"same":le[b.t].open||gu[b.t]?"open":"room"},h=new Set,u=[];for(let[m,,f,v]of c){if(yield,s!=null&&(m/Qa|0)!==s){if(!le[v.t].open&&!gu[v.t]&&!(v.wip>0)){let te=o(m,e+1,f);(!te||i&&i.has(te))&&u.push([m,f,v.t])}continue}let y=v.t,b=le[y].open,w=m*Ke,_=f*Xt,T=w+Ke,E=_+Xt,M=Hi(m,e,f),S={l:l(m-1,e,f,v),r:l(m+1,e,f,v),b:l(m,e,f-1,v),f:l(m,e,f+1,v)},C=o(m,e+1,f),I=C&&!(i&&i.has(C))?C:null,U=o(m,e-1,f),F=U&&U.t==="stair",O=y==="stage"||y==="shrine"?Sn:en,H=te=>S[te]==="air",ne=te=>S[te]==="air"||S[te]==="open";if(y==="bridge"){let te=He(v.cells[0]),J=He(v.cells[v.n-1]),q=v.n>1?te[2]!==J[2]:S.b!=="air"&&S.f!=="air"&&(S.l==="air"||S.r==="air"),N=q?Xt:Ke,B=(we,Qe,L)=>{let Ve=q?w+Ke/2+Qe:w+we,Ne=q?_+we:_+1.95+Qe;return[Ve,a+L+vu(v,Ve,Ne),Ne]},K=9,ue=.62;for(let we=0;we<K;we++){let Qe=N*(we+.5)/K,L=B(Qe-.13,0,0),Ve=B(Qe+.13,0,0);r.bar(0,[(L[0]+Ve[0])/2-(q?ue:0),(L[1]+Ve[1])/2-.05,(L[2]+Ve[2])/2-(q?0:ue)],[(L[0]+Ve[0])/2+(q?ue:0),(L[1]+Ve[1])/2-.05,(L[2]+Ve[2])/2+(q?0:ue)],.27,.06,[10119745,9066032,11040326][(we*7+m+f)%3],[0,1,0],.85+Hi(m,e,f,we)*.25,1)}for(let we of[-1,1]){for(let Qe of[-.1,.45,.86])for(let L=0;L<4;L++)r.bar(0,B(N*L/4,we*ue,Qe),B(N*(L+1)/4,we*ue,Qe),Qe<0?.09:.05,Qe<0?.09:.05,11573866,[0,1,0],1,1);for(let Qe=0;Qe<4;Qe++)r.bar(0,B(N*(Qe+.5)/4,we*ue,-.08),B(N*(Qe+.5)/4,we*ue,.86),.035,.035,11573866,[1,0,0],1,1)}let pe=v.cells.indexOf(st(m,e,f));for(let[we,Qe]of[[pe===0,.1],[pe===v.n-1,N-.1]])if(we)for(let L of[-1,1]){let Ve=B(Qe,L*(ue+.06),0);r.cyl(0,Ve[0],a-.35,a+1.25,Ve[2],.11,.1,Sn,7),r.lathe(2,Ve[0],a+1.25,Ve[2],[[.13,0],[.15,.07],[.03,.2]],14262586,7),L>0&&r.lantern(Ve[0],a+.95,Ve[2]+.2,.6)}continue}if(y==="field"){let J=v.rc==="g1",q=v.wip>0;r.box(1,w+.04,a-.2,_+.06,T-.04,a+.1,E-.2,J&&!q?4932659:5915952),S.l!=="same"&&r.box(1,w,a-.2,_,w+.2,a+.24,E-.1,dl),S.r!=="same"&&r.box(1,T-.2,a-.2,_,T,a+.24,E-.1,dl);for(let N=0;N<6;N++){let B=w+Ke*N/6,K=Hi(m,e,f,N+20);r.box(1,B+.01,a-.3,E-.28-K*.06,B+Ke/6-.01,a+.18+K*.1,E-.05,dl,.85+K*.25)}if(J&&!q&&r.quad(2,[w+.2,a+.125,E-.3],[T-.2,a+.125,E-.3],[T-.2,a+.125,_+.1],[w+.2,a+.125,_+.1],7314080),!q)for(let N=0;N<(J?7:5);N++)for(let B=0;B<(J?6:4);B++){let K=Hi(m*9+N,e,f*9+B,31),ue=w+.38+N*(J?.37:.56)+(K-.5)*.08,pe=_+.35+B*(J?.4:.6);if(J)for(let we=0;we<4;we++){let Qe=we*1.57+K*3,L=Math.cos(Qe)*.12,Ve=Math.sin(Qe)*.12,Ne=.34+K*.16;r.tri(5,[ue-.025,a+.1,pe],[ue+.025,a+.1,pe],[ue+L,a+.1+Ne,pe+Ve],we%2?8364090:10334794),r.tri(5,[ue,a+.1,pe-.025],[ue,a+.1,pe+.025],[ue+Ve,a+.1+Ne*.9,pe+L],9087040)}else r.lathe(5,ue,a+.08,pe,[[.17,0],[.24,.12],[.2,.27],[.09,.35],[.01,.37]],[4155948,5077554,5999162][K*3|0],7,.85+K*.3)}S.r==="air"&&!q&&(r.bar(0,[T-.35,a,_+.4],[T-.35,a+1.15,_+.4],.06,.06,Rt),r.lathe(0,T-.35,a+1.1,_+.4,[[.34,0],[.03,.22]],13084776,9));continue}if(y==="lift"){for(let te=0;te<3;te++)r.box(0,w,a-.1,_+1.62+te*.46,T,a,_+1.62+(te+1)*.46-.02,10119745,.86+Hi(m,e,f*9+te,3)*.25);r.box(0,w,a-.1,_,w+.5,a,_+1.6,Rt),r.box(0,T-.5,a-.1,_,T,a,_+1.6,Rt)}else if(F&&b)r.box(0,w,a-.16,_,T,a,_+1.65,Rt);else for(let J=0;J<5;J++)r.box(0,w,a-.1,_+Xt*J/5+.012,T,a-Hi(m,e,f*9+J)*.012,_+Xt*(J+1)/5-.012,b?10119745:Rt,.86+Hi(m,e,f*9+J,3)*.25);if(r.box(0,w,a-.34,E-.2,T,a-.1,E-.03,tt),r.box(0,w,a-.3,_+.05,T,a-.1,_+.2,tt),H("l")&&r.box(0,w+.02,a-.3,_,w+.18,a-.1,E,tt),H("r")&&r.box(0,T-.18,a-.3,_,T-.02,a-.1,E,tt),!ut(m,e-1,f)&&!U){let te=Fl(n,m,e,f);if(te>0){let J=a-te*Se-.5,q=[[w+.16,E-.14],[T-.16,E-.14],[w+.16,_+.3],[T-.16,_+.3]];for(let[N,B]of q)r.cyl(0,N,J,a-.3,B,.15,.12,tt,8),r.cyl(1,N,J,J+.75,B,.24,.2,dl,8);for(let N=0;N<te;N++){let B=a-N*Se-.45,K=B-Se+.5;r.bar(0,[q[0][0],B,q[0][1]],[q[1][0],K,q[1][1]],.09,.12,tt),r.bar(0,[q[1][0],B,q[1][1]],[q[0][0],K,q[0][1]],.09,.12,tt),r.bar(0,[q[0][0],B,q[0][1]],[q[2][0],K,q[2][1]],.09,.12,tt),r.bar(0,[q[1][0],B,q[1][1]],[q[3][0],K,q[3][1]],.09,.12,tt),r.bar(0,[q[0][0],K,q[0][1]],[q[1][0],K,q[1][1]],.11,.13,tt)}}else{let J=f*Xt-(l(m,e-1,f-1)==="rock"||o(m,e-1,f-1)?0:.2);for(let q of[w+.2,T-.2])r.bar(0,[q,a-.25,E-.25],[q,a-1.95,J],.15,.2,tt),r.bar(0,[q,a-.3,_+Xt*.55],[q,a-1.2,J+.1],.11,.14,tt);r.bar(0,[w+.1,a-.42,E-.3],[T-.1,a-.42,E-.3],.16,.18,tt),H("f")&&Hi(m,e,f,8)>.35&&(r.cyl(0,w+Ke/2,a-1,a-.3,E-.12,.09,.11,O,7),r.lathe(0,w+Ke/2,a-1.28,E-.12,[[.02,0],[.12,.1],[.14,.2],[.08,.3]],O,8))}}if(y==="lift"){let te=[[w+.52,_+.18],[T-.52,_+.18],[w+.52,_+1.6],[T-.52,_+1.6]],J=I&&I.t==="lift",q=U&&U.t==="lift";for(let[B,K]of te)r.bar(0,[B,a-.1,K],[B,a+Se+(J?-.1:.35),K],.15,.15,Sn,[1,0,0]);for(let B of[.04,Se*.5]){r.bar(0,[te[0][0],a+B+.9,te[0][1]],[te[1][0],a+B+.9,te[1][1]],.08,.1,en,[0,1,0],1,1);for(let K of[0,1])r.bar(0,[te[K][0],a+B+.9,te[K][1]],[te[K+2][0],a+B+.9,te[K+2][1]],.08,.1,en,[0,1,0],1,1)}r.bar(0,[te[0][0],a+.1,te[0][1]],[te[1][0],a+Se-.4,te[1][1]],.06,.08,tt,[0,1,0],1,1),r.bar(0,[te[1][0],a+.1,te[1][1]],[te[0][0],a+Se-.4,te[0][1]],.06,.08,tt,[0,1,0],1,1),r.bar(0,[te[2][0],a+Se-.5,te[2][1]],[te[3][0],a+Se-.5,te[3][1]],.14,.2,Sn);for(let B of[-.5,.5])r.bar(0,[w+Ke/2+B,a-.1,_+.88],[w+Ke/2+B*(J?1:.4),a+Se+(J?0:.3),_+.88],.03,.03,13085546,[1,0,0],1,1);if(r.lantern(te[3][0]+.1,a+Se-.85,te[3][1]+.16,.7),!J){r.bar(0,[w+Ke/2,a+Se+.32,_+.1],[w+Ke/2,a+Se+.32,_+1.68],.14,.14,tt);for(let B of[_+.55,_+1.2])for(let K=0;K<10;K++){let ue=K/10*6.2832,pe=(K+1)/10*6.2832,we=Qe=>[w+Ke/2+Math.cos(Qe)*.42,a+Se+.32+Math.sin(Qe)*.42,B];r.bar(0,we(ue),we(pe),.09,.09,Rt,[0,0,1],1,1),K%2&&r.bar(0,we(ue),[w+Ke/2,a+Se+.32,B],.05,.05,Rt,[0,0,1],1,1)}Id(r,te[0][0],te[1][0],_+.18,_+1.6,a+Se+.95,[.45,.45,.2,.45],"g",.9);for(let[B,K]of te)r.bar(0,[B,a+Se+.3,K],[B,a+Se+.95,K],.12,.12,Sn,[1,0,0])}let N=(B,K,ue)=>{H(B)&&Zs(r,K,ue,0,en)};N("f",(B,K,ue)=>[w+B,a+K,E-.1+ue],Ke),N("l",(B,K,ue)=>[w+.1-ue,a+K,_+B],Xt),N("r",(B,K,ue)=>[T-.1+ue,a+K,E-B],Xt);continue}if(y==="tower"){let te=Vn(n,v);if(Cy(r,w+1.5,a,_+1.5,!(I&&I.t==="tower")&&!(v.wip>0),v.wip>0),te===v)for(let J of["f","l","r"])H(J)&&Zs(r,J==="f"?(q,N,B)=>[w+q,a+N,E-.08+B]:J==="l"?(q,N,B)=>[w+.08-B,a+N,_+q]:(q,N,B)=>[T-.08+B,a+N,E-q],J==="f"?Ke:Xt,0,en);continue}if(y==="dock"){for(let J=0;J<6;J++)r.box(0,w+.5+J*.335,a-.12,E-.1,w+.5+(J+1)*.335-.02,a-.02,E+1.5,[10119745,9066032][J%2]);for(let J of[w+.5,T-.5]){r.bar(0,[J,a-.25,E-.4],[J,a-.25,E+1.5],.14,.18,tt),r.bar(0,[J,a-.3,E+1.1],[J,a-1.7,E-.3],.12,.14,tt);for(let q of[.5,1.38])r.cyl(0,J,a-.2,a+.72,E+q,.1,.09,Sn,7),r.lathe(0,J,a+.3,E+q,[[.13,0],[.15,.06],[.13,.12]],13085546,8)}for(let J of["l","r"])H(J)&&Zs(r,J==="l"?(q,N,B)=>[w+.1-B,a+N,_+q]:(q,N,B)=>[T-.1+B,a+N,E-q],Xt,0,en);if(H("f"))for(let[J,q]of[[w,.5],[T-.5,.5]])Zs(r,(N,B,K)=>[J+N,a+B,E-.1+K],q,0,en);let te=T-.35;r.bar(0,[te,a,_+.5],[te,a+3.6,_+.5],.13,.13,tt,[1,0,0]);for(let J=0;J<3;J++)r.bar(5,[te-.06,a+3.45-J*.62,_+.5],[te-.06-.62+J*.1,a+3.3-J*.62,_+.56],.03,.5,[12728870,15118908,3108728][J],[0,1,0]);r.lantern(te-.3,a+1.3,_+.7,1);for(let[J,q]of[[w+.25,_+.25],[w+1.75,_+.25],[w+.25,_+1.45],[w+1.75,_+1.45]])r.cyl(0,J,a,a+2,q,.08,.08,Sn,7);Id(r,w+.25,w+1.75,_+.25,_+1.45,a+2.05,[.4,.4,.15,.4],"blue",.9);for(let[J,q]of[[.5,.5],[1.05,.45],[.75,.95]])r.box(0,w+J,a,_+q,w+J+.45,a+.4,_+q+.4,11040326);r.lamps.push([w+1.5,a+1.2,E+.8,1]);continue}if(b){let te=(J,q,N)=>{H(J)&&Zs(r,q,N,0,en,y==="deck"&&J==="f"&&M>.4)};if(te("f",(J,q,N)=>[w+J,a+q,E-.1+N],Ke),te("l",(J,q,N)=>[w+.1-N,a+q,_+J],Xt),te("r",(J,q,N)=>[T-.1+N,a+q,E-J],Xt),F&&Zs(r,(J,q,N)=>[w+J,a+q,_+1.62+N],Ke*.74,0,en),y==="stair"){let q=_+1.75,N=1.05;for(let B=0;B<11;B++){let K=w+.22+(Ke-.44)*B/11,ue=a+Se*(B+1)/11;r.box(0,K,ue-.08,q,K+(Ke-.44)/11+.05,ue,q+N,Rt,.85+B%3*.1)}for(let B of[q,q+N]){r.bar(0,[w+.2,a+.02,B],[T-.15,a+Se-.06,B],.09,.26,en),r.bar(0,[w+.2,a+.85,B],[T-.15,a+Se+.78,B],.07,.08,Sn);for(let K=0;K<5;K++){let ue=w+.25+K*.62,pe=a+Se*(ue-w-.2)/(Ke-.35);r.bar(0,[ue,pe,B],[ue,pe+.84,B],.05,.05,Sn)}}for(let[B,K]of[[w+.12,E-.12],[T-.12,E-.12],[w+.12,_+.2],[T-.12,_+.2]])I&&r.cyl(0,B,a,a+Se-.1,K,.1,.1,en,7)}else if(!I&&!F&&!(n.deco&&n.deco[st(m,e,f)])){let J=Hi(m,e,f,5);if(J<.3){let q=w+Ke/2,N=_+1.35;r.cyl(0,q,a+.5,a+.56,N,.42,.42,Rt,10),r.cyl(0,q,a,a+.5,N,.1,.08,en,6),r.lathe(1,q,a+.56,N,[[.08,0],[.12,.07],[.05,.15]],5078918,8);for(let B of[-1,1])r.cyl(0,q+B*.72,a,a+.3,N+.1,.16,.18,tt,8)}else if(J<.52){let q=w+Ke*.3,N=_+.8;r.lathe(1,q,a,N,[[.22,0],[.34,.1],[.36,.34],[.3,.36]],4090744,9),r.pots=r.pots||[],r.pots.push([q,a+.32,N,J])}if(H("f")&&J>.45){let q=T-.14;r.bar(0,[q,a,E-.12],[q,a+1.95,E-.12],.08,.08,en),r.bar(0,[q+.05,a+1.88,E-.12],[q-.55,a+1.94,E-.12],.06,.06,en),r.lantern(q-.45,a+1.4,E-.12,.85)}}if(I&&y==="deck")for(let[J,q,N]of[[w+.1,E-.12,H("f")||H("l")],[T-.1,E-.12,H("f")||H("r")]])N&&h.add([J,q,en,0].join());continue}if(v.wip>0){let J=[[w+.1,_+.15],[T-.1,_+.15],[w+.1,E-.12],[T-.1,E-.12]];for(let[N,B]of J)r.cyl(0,N,a,a+Se-.3,B,.125,.11,O,9);for(let N of[_+.15,E-.12])r.bar(0,[w,a+Se-.4,N],[T,a+Se-.4,N],.14,.2,O);for(let N of[w+.1,T-.1])r.bar(0,[N,a+Se-.4,_],[N,a+Se-.4,E],.12,.18,O);let q=E+.25;for(let N=0;N<4;N++)r.cyl(0,w+.1+N*(Ke-.2)/3,a-.1,a+Se+.5,q,.05,.045,11901525,6);for(let N of[.7,1.5,2.3,2.9])r.bar(0,[w-.15,a+N,q],[T+.15,a+N,q],.06,.06,11901525);r.bar(0,[w,a+.1,q+.03],[T,a+Se+.3,q+.03],.05,.05,11901525),r.box(0,w-.1,a+1.5,q-.35,T+.1,a+1.56,q+.05,11040326);for(let N=0;N<5;N++)r.box(0,w+.5,a+N*.1,_+.5+N%2*.05,w+2.3-N*.12,a+.09+N*.1,_+.75+N%2*.05,N%2?12159573:11040326);for(let N=0;N<3;N++)for(let B=0;B<3-N;B++)r.box(2,T-.9+B*.22+N*.1,a+N*.12,_+1.2,T-.7+B*.22+N*.1,a+.11+N*.12,_+1.6,4608602);continue}let G=S.f==="air"||S.f==="open",ee=G?E-.82:E-.06,se=S.l==="same"?w:w+.06,xe=S.r==="same"?T:T-.06;if(Ry(ml[y]&&G?r:r.in,y,w,a,_,M,S,m-v.x,v.n),G){Nd(ml[y]?r:r.face,(q,N,B)=>[se+q,a+N,ee+B],xe-se,0,y,M,1),S.f==="air"&&!(e===0&&ut(m,-1,f+1))&&y!=="stage"&&Zs(r,(q,N,B)=>[w+q,a+N,E-.1+B],Ke,0,O,M>.55);for(let q of[w+.1,T-.1])h.add([q,E-.12,O,1].join());r.box(0,w,a+Se-.5,E-.2,T,a+Se-.3,E-.05,O);for(let q of[0,1]){let N=q?T-.12:w+.12,B=q?-1:1;r.bar(0,[N,a+Se-.85,E-.12],[N+B*.42,a+Se-.5,E-.12],.06,.12,Rt)}let te=v.lv||1;if(te>1||y==="school"){let q=te>2?14723902:9187106;r.bar(0,[w+Ke/2-.5,a+Se-.5,E+.02],[w+Ke/2+.5,a+Se-.5,E+.02],.3,.06,q,[0,0,1]);for(let N of[.18,Ke-.18])r.bar(5,[w+N,a+Se-.55,E+.06],[w+N,a+Se-1.45,E+.06],.26,.03,te>2?14262586:11743263,[1,0,0])}let J=y==="inn"?1:y==="stage"||y==="shrine"?3:2;for(let q=0;q<J;q++)r.lantern(w+Ke*(q+.5)/J,a+Se-.98,E-.1,y==="stage"?1.05:.82,y==="inn"?16761955:15220778);y==="tea"&&v.cells[Math.floor(v.n/2)]===st(m,e,f)&&(r.bar(5,[w+.32,a+Se-.62,E+.1],[w+.32,a+.95,E+.1],.42,.03,3104080,[1,0,0]),r.bar(0,[w+.32,a+Se-.6,E-.1],[w+.32,a+Se-.6,E+.16],.05,.05,tt))}let ke=(te,J)=>{if(S[te]==="air"||S[te]==="open"){let q=G?Xt-.82:Xt-.06;Nd(r,J,q,0,y,Hi(m,e,f,te==="l"?1:2),0),G&&Zs(r,te==="l"?(N,B,K)=>[w+.1-K,a+B,ee+N]:(N,B,K)=>[T-.1+K,a+B,E-.1-N],.72,0,O),h.add([te==="l"?w+.1:T-.1,_+.12,O,0].join()),h.add([te==="l"?w+.1:T-.1,ee-.02,O,0].join())}};if(ke("l",(te,J,q)=>[w+.08-q,a+J,_+te]),ke("r",(te,J,q)=>[T-.08+q,a+J,ee-te]),S.b==="air"&&Nd(r,(te,J,q)=>[T-te,a+J,_+.08-q],Ke,0,y,M,0),I){let te=a+Se-.1;(S.f==="air"||S.f==="open")&&Ld(r,w,te,E-.04,T,E-.04,0,1,S.l==="air"&&l(m-1,e,f+1)!=="room",S.r==="air"&&l(m+1,e,f+1)!=="room",.8),S.l==="air"&&Ld(r,w+.04,te,_,w+.04,E,-1,0,!1,S.f==="air",.8),S.r==="air"&&Ld(r,T-.04,te,E,T-.04,_,1,0,S.f==="air",!1,.8)}else u.push([m,f,y])}for(let m of h){let[f,v,y,b]=m.split(",").map(Number);r.cyl(0,f,a,a+Se-.3,v,.125,.11,y,9),r.lathe(1,f,a,v,[[.2,0],[.21,.08],[.15,.17]],dl,9)}let d=new Map(u.map(m=>[m[0]+","+m[1],m[2]])),p=new Set,g=m=>m==="shrine"?"gold":m==="stage"?"green":m==="home"||m==="school"?"blue":"g",x=0;for(let[m,f,v]of u.sort((y,b)=>y[1]-b[1]||y[0]-b[0])){let y=m+","+f;if(p.has(y))continue;yield;let b=s==null||(m/Qa|0)===s,w=g(v),_=(F,O)=>d.has(F+","+O)&&!p.has(F+","+O)&&g(d.get(F+","+O))===w,T=1;for(;_(m+T,f)&&T<6;)T++;let E=1,M=F=>{for(let O=0;O<T;O++)if(!_(m+O,F))return!1;return!0};for(;M(f+E)&&E<3;)E++;for(let F=0;F<T;F++)for(let O=0;O<E;O++)p.add(m+F+","+(f+O));let S=(F,O)=>{let H=l(F,e,O);return H==="room"||H==="rock"},C=(F,O)=>{for(let H=0;H<F;H++)if(O(H))return!0;return!1},I=.92,U=[C(E,F=>S(m-1,f+F))?.1:I,C(E,F=>S(m+T,f+F))?.1:I,C(T,F=>S(m+F,f-1))?.05:I*.7,C(T,F=>l(m+F,e,f+E)==="room")?.1:I];b&&Id(r,m*Ke,(m+T)*Ke,f*Xt,(f+E)*Xt,a+Se-.12+x++%2*.015,U,w,v==="shrine"?1.28:v==="stage"?1.15:1)}return r}function Wm(n){let e=new On,t=(a,o,c,l,h)=>e.bar(0,a,o,c,l,h,Math.abs(o[1]-a[1])>Math.abs(o[0]-a[0])?[1,0,0]:[0,1,0],1,0),i=(a,o,c)=>{for(let l=0;l<a.length-1;l++)t(a[l],a[l+1],o,o,c)},s=(a,o,c,l,h,u,d)=>Array.from({length:d+1},(p,g)=>{let x=h+(u-h)*g/d;return[a+Math.cos(x)*l,o+Math.sin(x)*l,c]}),r=(a,o,c)=>i(Array.from({length:9},(l,h)=>[a+Math.sin(h*.95)*.09,o+h*.085,c]),.075,16777215);if(n==="tea"&&(e.lathe(0,-.12,0,0,[[.3,0],[.5,.12],[.6,.34],[.52,.58],[.3,.72],[.3,.76]],3112838,22),e.lathe(0,-.12,.74,0,[[.34,0],[.26,.08],[.07,.13],[.1,.2],[.06,.27],[.01,.28]],4167840,18),i([[.36,.28,0],[.62,.4,0],[.78,.66,0],[.92,.74,0]],.17,3112838),i(s(-.7,.4,0,.3,1.2,5.1,9),.1,12618309),e.lathe(0,.72,0,.62,[[.12,0],[.24,.12],[.29,.3]],16249830,16),e.cyl(0,.72,.24,.26,.62,.25,.25,13141550,16)),n==="food"){e.lathe(0,0,0,0,[[.3,0],[.32,.1],[.62,.3],[.8,.62],[.84,.66]],12859944,26),e.lathe(0,0,.56,0,[[.815,0],[.85,.05],[.86,.1]],16182484,26),e.cyl(0,0,.5,.6,0,.8,.8,14852682,26);for(let a=0;a<7;a++)i(s(-.12+a%3*.1,.42,-.34+a*.1,.42-Math.abs(a-3)*.04,.5,2.7,8),.075,a%2?16311200:15782524);e.lathe(0,.42,.6,.26,[[.2,0],[.17,.05],[.01,.09]],16644330,14),e.lathe(0,.42,.66,.27,[[.1,0],[.08,.04],[.01,.06]],15765804,12);for(let a of[0,.17])t([.3+a,.78,-.2],[.62+a,1.42,-.3],.06,.06,5909018);e.cyl(0,-.42,.6,.68,.4,.12,.12,5212730,8)}if(n==="shop"){let l=(h,u,d)=>{let p=Math.PI*(.93-.86*h/12);return[Math.cos(p)*u,.06+Math.sin(p)*u,d]};for(let h=0;h<12;h++){let u=h%2?.07:0,d=h%2?0:.07,p=.3+(1.12-.3)*.72,g=h%2?13580842:14699060;e.quad(0,l(h,.3,u),l(h+1,.3,d),l(h+1,p,d),l(h,p,u),g),e.quad(0,l(h,p,u),l(h+1,p,d),l(h+1,1.12,d),l(h,1.12,u),h%2?15250492:15976534)}for(let h=0;h<=12;h+=2)t(l(h,0,.1),l(h,1.12*.98,.1),.045,.045,6961692);e.cyl(0,0,-.02,.12,.1,.1,.1,3809302,10)}if(n==="inn"){let c=s(.02,.98,0,.5,.95,5.35,14),l=s(.24,1.1,0,.42,1.25,5,14);for(let h=0;h<14;h++){let[u,d,p,g]=[c[h],c[h+1],l[h+1],l[h]],x=(m,f)=>[m[0],m[1],f];e.quad(0,x(u,.14),x(d,.14),x(p,.14),x(g,.14),16766046),e.quad(0,x(d,.14),x(u,.14),x(u,-.14),x(d,-.14),14722352),e.quad(0,x(g,.14),x(p,.14),x(p,-.14),x(g,-.14),14722352)}e.box(0,-.92,0,-.5,.92,.2,.5,8013094),e.box(0,-.9,.2,-.46,.9,.36,.46,16248796),e.box(0,-.18,.3,-.49,.93,.5,.52,3829664),e.box(0,-.3,.32,-.5,-.12,.52,.53,16248796),e.box(0,-.82,.34,-.34,-.4,.54,.34,16777215)}if(n==="bath"){for(let o=0;o<20;o++){let c=o/20*6.2832,l=(o+1)/20*6.2832,h=(u,d,p)=>[Math.cos(u)*d,p,Math.sin(u)*d*.85];e.quad(0,h(l,.82,0),h(c,.82,0),h(c,.94,.66),h(l,.94,.66),o%2?13208140:11695416),e.quad(0,h(l,.94,.66),h(c,.94,.66),h(c,.82,.66),h(l,.82,.66),14723174),e.tri(0,[0,.56,0],h(l,.86,.56),h(c,.86,.56),4635844);for(let u of[.14,.46])e.bar(0,h(c,.85+u*.18,u),h(l,.85+u*.18,u),.05,.08,5911584,[0,1,0],1,1)}r(-.42,.74,.1),r(0,.84,0),r(.42,.74,.1)}if(n==="stage"){let c=(u,d)=>{let p=(u-.5)*2.7,g=(d-.5)*2.7,x=.7*(1-.34*Math.max(0,.55-d)*1.6);return[Math.sin(p)*Math.cos(g*.92)*x,.84+Math.sin(g)*.84,Math.cos(p)*Math.cos(g)*.42]},l=(u,d,p,g,x,m,f)=>{let v=Math.cos(f),y=Math.sin(f),b=u-p,w=(d-g)*1.25;return((b*v+w*y)/x)**2+((w*v-b*y)/m)**2<1},h=(u,d)=>{let p=Math.abs(u-.5)*2,g=d;return l(p,g,.34,.55,.13,.045,.35)?l(p,g,.33,.55,.05,.05,0)?1380366:16777215:l(p,g,.37,.56,.25,.11,.45)||l(p,g,.4,.72,.27,.055,.75)?1380366:l(p,g,0,.8,.07,.12,0)?15775804:l(p,g,.43,.62,.38,.27,.6)?16644334:l(p,g,0,.24,.17,.045,0)?1380366:p<.085&&g>.33&&g<.66||l(p,g,.16,.37,.09,.05,.5)||g<.13?16644334:13904412};for(let u=0;u<64;u++)for(let d=0;d<72;d++)e.quad(0,c(u/64,d/72),c((u+1)/64,d/72),c((u+1)/64,(d+1)/72),c(u/64,(d+1)/72),h((u+.5)/64,(d+.5)/72));e.bar(0,[-.66,1.42,.12],[.66,1.42,.12],.16,.16,15250492);for(let u=-2;u<3;u++)e.lathe(0,u*.29,1.5+(2-Math.abs(u))*.09,.1,[[.02,0],[.12,.05],[.15,.14],[.1,.24],[.01,.28]],u%2?3112880:14699060,12)}if(n==="shrine"){for(let a of[-.42,.42])t([a,0,.2],[a*.9,.3,.12],.15,.15,12092460);t([0,0,-.3],[0,.3,-.2],.15,.15,12092460),e.lathe(0,0,.22,0,[[.3,0],[.56,.12],[.64,.34],[.54,.5],[.72,.6],[.72,.68]],14723902,22),e.cyl(0,0,.84,.87,0,.62,.62,9075304,20);for(let a of[-1,1])i(s(a*.68,.8,0,.2,a>0?-1:4.1,a>0?2.2:.9,6),.1,14723902);for(let a of[-.24,0,.24])t([a*.7,.86,0],[a,1.5,0],.075,.075,13121322),e.lathe(0,a,1.48,0,[[.06,0],[.075,.06],[.01,.14]],16753980,8)}if(n==="school"){let a=(o,c,l,h,u,d)=>{e.box(0,o-l,c,-h,o+l,c+.055,h,u),e.box(0,o-l,c+.24,-h,o+l,c+.295,h,u),e.box(0,o-l+.05,c+.05,-h+.05,o+l-.06,c+.245,h-.05,16446172),e.box(0,o-l,c,-h,o-l+.07,c+.295,h,u)};a(0,0,.82,.55,3104646),a(.08,.3,.74,.5,11680298),a(-.05,.6,.68,.46,4160076),e.lathe(0,.3,.9,0,[[.2,0],[.25,.1],[.23,.42],[.26,.5]],3495530,16);for(let[o,c]of[[-.1,8013094],[.12,12618309]])t([.3+o*.4,1.2,0],[.3+o*2,1.78,0],.06,.06,c),e.lathe(0,.3+o*2.05,1.76,0,[[.05,0],[.08,.08],[.01,.26]],2300954,8)}if(n==="craft"){for(let[a,o,c]of[[-.62,1.62,6265404],[-.36,1.36,8041034],[-.86,1.2,7185988]])for(let l=0;l<o;l+=.34)e.cyl(0,a,l,l+.31,-.1,.125,.125,c,10),e.cyl(0,a,l+.3,l+.35,-.1,.145,.145,12046202,10);for(let[a,o,c]of[[-.5,1.56,1],[-.2,1.34,1],[-.95,1.2,-1]])for(let l of[0,.22])e.tri(0,[a,o+l,0],[a+c*.42,o+l+.02,.04],[a+c*.2,o+l+.16,0],5212724),e.tri(0,[a,o+l,0],[a+c*.2,o+l+.16,0],[a+c*.42,o+l+.02,.04],5212724);e.lathe(0,.32,0,.3,[[.36,0],[.52,.2],[.56,.44],[.5,.6]],13805664,18);for(let a of[.08,.24,.4,.55])e.lathe(0,.32,a,.3,[[.5+(a<.1?-.07:a>.5?.03:.06),0],[.52+(a<.1?-.07:a>.5?.03:.06),.05]],9398832,18);e.cyl(0,.32,.5,.56,.3,.48,.48,6965796,18),i(s(.32,.56,.3,.46,0,Math.PI,10),.08,12159556)}return e.b[0].p.length?e:null}var{W:je,H:Mt,D:ft,NX:Vi,NY:ys,NZ:Gd}=Ps,fn=n=>new Ue(n),_i=(n,e,t)=>n+(e-n)*t,xl=(n,e,t)=>Math.max(e,Math.min(t,n)),Bn=(n,e,t)=>(t=xl((t-n)/(e-n),0,1),t*t*(3-2*t)),yu=[[0,660016,2042453,9415662,1.1,4874928,2501452,1.15,1779017,1],[5,1450058,5525630,9214680,.5,3951238,2104884,.8,3883376,.9],[6.4,4878254,16168076,16757370,2,9413846,7166552,1,14924200,.3],[8.5,5214160,13624302,16769720,3.3,11127022,8747624,1.15,13360616,0],[13,4163276,13887472,16773334,3.6,11850482,9274224,1.2,13821164,0],[16.5,4883392,15785920,16766872,3.4,11584224,9402976,1.1,14867659,0],[18.2,4085142,16751202,16748366,2.6,9407684,8016198,1,15048578,.45],[19.4,1845856,10115704,11901664,1.1,6713532,4469838,1.15,5982840,.95],[21,791862,2568799,9678576,1.15,5006512,2764368,1.2,2239572,1],[24,660016,2042453,9415662,1.1,4874928,2501452,1.15,1779017,1]],lt={uT:{value:0},uNight:{value:0},uFog:{value:fn(16777215)},uSunD:{value:new k(0,1,0)},uSunC:{value:fn(16777215)},uGrid:{value:null},uRock:{value:null},uRockN:{value:null},uWood:{value:null},uWoodN:{value:null},uGrass:{value:null},uOld:{value:null},uNoise:{value:null},uOwn:{value:null},uSnow:{value:0},uAut:{value:0},uLeaf:{value:fn(6265402)},uFar:{value:96},uCloud:{value:fn(16777215)},uCloudD:{value:fn(8952234)}},Ya=Vi*2+4,Ka=ys*2+6,vl=Gd*2+4,Qm=Vi*je,qm=28.5*je,Dy=`varying vec3 vWP; varying vec3 vWN; uniform float uT,uNight,uSnow,uAut,uFar; uniform vec3 uFog,uSunC,uSunD,uLeaf; uniform mediump sampler3D uGrid; uniform sampler2D uOwn; uniform sampler2D uRock,uWood,uNoise,uRockN,uWoodN,uGrass,uOld;
vec4 lampAt(vec3 p){ vec3 u=(p-vec3(${(-je).toFixed(2)},${(-Mt*1.5).toFixed(2)},${(-ft*.5).toFixed(2)}))/vec3(${(Ya*je/2).toFixed(2)},${(Ka*Mt/2).toFixed(2)},${(vl*ft/2).toFixed(2)}); if(any(lessThan(u,vec3(0.)))||any(greaterThan(u,vec3(1.))))return vec4(0.); return texture(uGrid,u); }
float ownAt(vec3 p){ vec2 u=p.xy/vec2(${Qm.toFixed(1)},${(ys*Mt).toFixed(1)}); vec2 o=max(vec2(0.),max(-u,u-1.))*vec2(8.,5.); return max(texture2D(uOwn,clamp(u,vec2(.002),vec2(.998))).r,0.)*(1.-clamp(max(o.x,o.y),0.,1.)); }`;function vs(n,e={}){return n.onBeforeCompile=t=>{Object.assign(t.uniforms,lt),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWP; varying vec3 vWN; uniform float uT; ${e.vhead||""}`).replace("#include <begin_vertex>",`#include <begin_vertex>
${e.vert||""}`).replace("#include <project_vertex>",`#include <project_vertex>
vec4 wq=vec4(transformed,1.); vec3 wn=objectNormal;
#ifdef USE_INSTANCING
wq=instanceMatrix*wq; wn=mat3(instanceMatrix)*wn;
#endif
vWP=(modelMatrix*wq).xyz; vWN=normalize(mat3(modelMatrix)*wn);`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
`+Dy+(e.head||"")).replace("#include <color_fragment>",`#include <color_fragment>
`+(e.color||"")).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
${e.flip?"normal=normalize(vNormal);":""}${e.facet?"{ vec3 fc=cross(dFdx(vViewPosition),dFdy(vViewPosition)); float fl=length(fc); if(fl>1e-12) normal=normalize(mix(normal,fc/fl,.34)+vec3(0.,0.,1e-5)); }":""}${e.nmap?`{ vec3 b=pow(abs(vWN),vec3(4.)); b/=b.x+b.y+b.z; vec2 a=texture2D(${e.nmap},vWP.zy*${e.ns}).xy*2.-1., c=texture2D(${e.nmap},vWP.xz*${e.ns}).xy*2.-1., e=texture2D(${e.nmap},vWP.xy*${e.ns}).xy*2.-1.; vec3 dn=b.x*vec3(0.,a.y,a.x)+b.y*vec3(c.x,0.,-c.y)+b.z*vec3(e.x,e.y,0.); normal=normalize(normal+(viewMatrix*vec4(dn,0.)).xyz*${e.nk}); }`:""}`).replace("#include <opaque_fragment>",`
      { vec4 lp=lampAt(vWP+vWN*.6); float k=lp.a*uNight*1.9; outgoingLight+=diffuseColor.rgb*vec3(1.,.5,.17)*k*${(e.lamp??1).toFixed(2)}*(.75+.25*sin(uT*2.3+vWP.x*.7)*sin(uT*1.7+vWP.y)); }
      ${e.out||""}
      ${e.own?"{ float ow=ownAt(vWP); float l=dot(outgoingLight,vec3(.3,.5,.2)); outgoingLight=mix(mix(vec3(l),outgoingLight,.42)*.78+uFog*.10,outgoingLight,ow); }":""}
      { float d=length(vWP-cameraPosition); float low=smoothstep(.5,-15.,vWP.y); float f=1.-exp(-max(0.,d-uFar)*.0050); float a=max(low*.97,f); float sun=pow(max(dot(normalize(vWP-cameraPosition),uSunD),0.),6.); outgoingLight=mix(outgoingLight,uFog+uSunC*sun*.12,clamp(a,0.,1.)); if(!(outgoingLight.r+outgoingLight.g+outgoingLight.b<1e4)) outgoingLight=uFog; }
      #include <opaque_fragment>`)},n.customProgramCacheKey=()=>JSON.stringify(e),n}var kd="vec3 bw=pow(abs(vWN),vec3(4.)); bw/=bw.x+bw.y+bw.z; ",bu=class{constructor(e,t){this.low=t;let i=this.r=new nu({canvas:e,antialias:t,powerPreference:"high-performance"});i.setPixelRatio(Math.min(devicePixelRatio,t?1.5:1.75)),i.shadowMap.enabled=!0,i.shadowMap.type=el,i.toneMapping=Fa,i.toneMappingExposure=1.3,this.s=new Er,this.cam=new $t(27,1,1,900),this.tgt=new k(21,12.5,6),this.yaw=-.42,this.pitch=.07,this.dist=84,this.cur={t:this.tgt.clone(),y:this.yaw,p:this.pitch,d:74},this.lv=new Map,this.fly=[],this.fx=[],this.dirty=new Set,this.todo=new Map,this.job=null,this.air=new Set,this.down=[],this.sun=new Pr(16777215,3),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(t?2048:4096,t?2048:4096);let s=this.sun.shadow.camera;s.left=-40,s.right=40,s.top=40,s.bottom=-40,s.near=1,s.far=300,i.shadowMap.autoUpdate=!1,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.06,this.sun.shadow.radius=2.4,this.s.add(this.sun,this.sun.target),this.hemi=new Dr(16777215,8947848,1),this.s.add(this.hemi),this.grid=new Uint8Array(Ya*Ka*vl*4);let r=this.gt=new Ra(this.grid,Ya,Ka,vl);r.format=Vt,r.minFilter=r.magFilter=At,r.unpackAlignment=1,r.needsUpdate=!0,lt.uGrid.value=r}async load(e,t){let i=new Jo,s=(p,g)=>i.loadAsync(e+p).then(x=>(x.wrapS=x.wrapT=Ui,x.anisotropy=4,g&&(x.colorSpace=un),x)),r=async(p,g)=>Uy(Zm(window.CLIFF[p]),await s((g||p)+".webp",1)),a=p=>vs(new gn({map:p,roughness:.85}),{}),[o,c,l,h,u]=await Promise.all([s("rock.webp",1),s("wood.webp",1),r("peak"),r("gate"),r("lion")]);lt.uRock.value=o,lt.uWood.value=c,[lt.uRockN.value,lt.uWoodN.value,lt.uGrass.value,lt.uOld.value]=await Promise.all([s("rockn.webp"),s("woodn.webp"),s("grass.webp",1),s("old.webp",1)]),lt.uNoise.value=ky(),this.ownTex(),this.mats(),this.cliff(await Fy(window.CLIFF.cliff)),this.sky(),this.clouds(),this.peaks(l),this.plants(),this.fall(),this.props(h,u);let d=["scholar","porter","lady","merchant","child","pilgrim","waiter","opera","painter","gourmet","qin","general","herb","taoist","banker","mother","officer","builder"];this.folkG={},await Promise.all(d.map(async p=>{this.folkG[p]=await r("f_"+p)})),this.folk(),this.dg={},await Promise.all(Rs.map(async p=>{let g=await r("d_"+p);this.dg[p]=[g,a(g.userData.map)]})),this.gd={},await Promise.all(["tea","rice","ware","wood"].map(async p=>{let g=await r("g_"+p),x=this.gd[p]=new xi(g,a(g.userData.map),9);x.count=0,x.castShadow=x.receiveShadow=!0,x.frustumCulled=!1,this.s.add(x)})),this.lm={},await Promise.all([...Ci].map(async([p,g])=>{let x=Lt[g].m,m=await r("s_"+x),f=vs(new gn({map:m.userData.map,roughness:.88}),{own:1}),[v,y,b]=He(p),w=Ly[x];m.computeBoundingBox();let _=m.boundingBox,T=Math.max(_.max.x-_.min.x,_.max.z-_.min.z),E=Math.min(w,4.1/T),M=new mt(m,f);M.scale.setScalar(E),M.position.set((v+.5)*je,y*Mt-.12,(b+.5)*ft),M.rotation.y=Ny[x]||0,M.castShadow=M.receiveShadow=!0,this.s.add(M),this.lm[g]=[M.position.x,y*Mt+E*.8,M.position.z]})),this.boatG=this.boatGeo(),this.boats=new Map,this.dq=new Ln,this.s.add(this.dq),this.post()}ownTex(){this.ow=new Uint8Array(Vi*ys*4),this.oa={};let e=this.owt=new fs(this.ow,Vi,ys);e.minFilter=e.magFilter=At,e.needsUpdate=!0,lt.uOwn.value=e}lands(e,t){this.land=e.land.slice(),this.od=1,t&&(this.oa=Object.fromEntries(As.map(i=>[i,e.land.includes(i)?1:0])))}ownStep(e){if(!this.od)return;let t=0;for(let i of As){let s=this.land.includes(i)?1:0,r=this.oa[i]||0;r!==s&&(this.oa[i]=Math.abs(s-r)<.01?s:r+(s-r)*Math.min(1,e*1.6),t=1)}for(let i=0;i<ys;i++)for(let s=0;s<Vi;s++){let r=255*(this.oa[Ji(s,i)]||0),a=(s+Vi*i)*4;this.ow[a]=this.ow[a+1]=this.ow[a+2]=r,this.ow[a+3]=255}this.owt.needsUpdate=!0,this.od=t}mats(){let e=(s,r)=>vs(new gn(Object.assign({vertexColors:!0},s)),r),t=kd+"{ vec2 q=bw.x>.5?vWP.zy:bw.y>.5?vWP.zx:vWP.xy; vec3 w=texture2D(uWood,q*.55).rgb*2.38; float n=texture2D(uNoise,q*.06).r; diffuseColor.rgb*=mix(vec3(1.),w,.95)*mix(.9,1.22,n); }{ float sn=uSnow*smoothstep(.35,.8,vWN.y+texture2D(uNoise,vWP.xz*.12).r*.35-.12); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.89,.95),sn*.85); }",i=kd+"{ vec2 q=bw.x>.5?vWP.zy:bw.y>.5?vWP.xz:vWP.xy; float n=texture2D(uNoise,q*.11).r*.65+texture2D(uNoise,q*.5).r*.35; diffuseColor.rgb*=mix(.82,1.12,smoothstep(.2,.75,n))*mix(vec3(1.),texture2D(uOld,q*.4).rgb*2.38,.6); }";this.m=[e({roughness:.72},{color:t,nmap:"uWoodN",ns:".55",nk:".45"}),e({roughness:.94},{color:i}),e({roughness:.5,metalness:.02},{color:i+"{ float ms=smoothstep(.56,.74,texture2D(uNoise,vWP.xz*.045+vWP.y*.02).r); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.12,.05),ms*.45*max(0.,vWN.y)); }{ float sn=uSnow*smoothstep(.35,.8,vWN.y+texture2D(uNoise,vWP.xz*.12).r*.35-.12); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.89,.95),sn*.95); }"}),e({roughness:.9},{lamp:.4,out:`{ float h=fract(sin(dot(floor(vec3(vWP.x/${je.toFixed(1)},vWP.y/${Mt.toFixed(1)},vWP.z/${ft.toFixed(1)})),vec3(12.98,78.23,37.7)))*43758.5); float on=smoothstep(h*.45,h*.45+.25,uNight-.05); outgoingLight+=diffuseColor.rgb*vec3(1.,.63,.26)*on*(1.0+.35*texture2D(uNoise,vWP.xy*.13).r); }`}),e({roughness:.6},{lamp:.3,out:"outgoingLight+=diffuseColor.rgb*(.15+uNight*2.1);"}),e({roughness:.95,side:vn},{})],this.cliffM=e({roughness:.96},{facet:1,own:1,nmap:"uRockN",ns:".17",nk:".85",color:`
      float ao=vColor.r; ${kd} vec3 r1=texture2D(uRock,vWP.zy*.17).rgb*bw.x+texture2D(uRock,vWP.xz*.17).rgb*bw.y+texture2D(uRock,vWP.xy*.17).rgb*bw.z; vec3 r2=texture2D(uRock,vWP.zy*vec2(.043,.03)).rgb*bw.x+texture2D(uRock,vWP.xz*.04).rgb*bw.y+texture2D(uRock,vWP.xy*vec2(.043,.03)).rgb*bw.z;
      float l1=dot(r1,vec3(.33)),l2=dot(r2,vec3(.33)); float st=texture2D(uNoise,vec2(vWP.x*.012+vWP.z*.01,vWP.y*.1)).r; vec3 base=mix(vec3(.40,.36,.31),vec3(.66,.60,.52),st); base=mix(base,vec3(.60,.44,.31),smoothstep(.55,.8,texture2D(uNoise,vWP.xy*.02).r)*.6);
      base*=mix(.74,1.16,smoothstep(.25,.75,texture2D(uNoise,vWP.xy*vec2(.0061,.0043)+.37).r)); base*=mix(vec3(1.),r1*2.38,.95)*mix(vec3(1.),r2*2.38,.6); float nn=texture2D(uNoise,vWP.xz*.09+vWP.y*.05).r; float mo=smoothstep(.42,.78,vWN.y+nn*.45-.12); float dr=smoothstep(.62,.8,texture2D(uNoise,vec2(vWP.x*.09+vWP.z*.07,vWP.y*.013)).r)*.55*(1.-bw.y); vec3 moss=mix(vec3(.13,.19,.055),vec3(.30,.35,.12),nn)*mix(vec3(1.),texture2D(uGrass,vWP.xz*.22).rgb*2.38,.8); moss=mix(moss,moss*vec3(1.35,.86,.55),uAut*.85); base=mix(base,moss,mo); base=mix(base,base*vec3(.42,.46,.4),dr); { float sn=uSnow*smoothstep(.38,.72,vWN.y+nn*.4-.1); base=mix(base,vec3(.80,.86,.93),sn); } diffuseColor.rgb=base*mix(.34,1.15,ao); `}),this.ghostM=[8380576,16743014].map(s=>new us({color:s,transparent:!0,opacity:.42,depthWrite:!1}))}cliff(e){let t=new DataView(e),i=t.getUint32(0,!0),s=4;this.rocks=[];let r=a=>a+(4-a%4)%4;for(let a=0;a<i;a++){let o=t.getUint32(s,!0),c=t.getUint32(s+4,!0),l=t.getFloat32(s+8,!0);s+=12;let h=new Int16Array(e,s,o*3);s+=r(o*6);let u=new Uint8Array(e,s,o);s+=r(o);let d=new Int8Array(e,s,o*4);s+=o*4;let p=new Uint16Array(e,s,c);s+=r(c*2);let g=new Float32Array(o*3),x=new Float32Array(o*3);for(let v=0;v<o;v++)g[v*3]=h[v*3]/400+l,g[v*3+1]=h[v*3+1]/400+10,g[v*3+2]=h[v*3+2]/400,x[v*3]=x[v*3+1]=x[v*3+2]=1-Bn(.3,1.05,u[v]/255);let m=new kt;m.setAttribute("position",new rt(g,3)),m.setAttribute("color",new rt(x,3)),m.setAttribute("normal",new rt(d,4,!0)),m.setIndex(new rt(p,1));let f=new mt(m,this.cliffM);f.castShadow=f.receiveShadow=!0,this.s.add(f),this.rocks.push(f)}}sky(){let e=this.skyM=new ot({side:xn,depthWrite:!1,uniforms:Object.assign({a:{value:fn(0)},b:{value:fn(0)},moon:{value:new k(.4,.24,-.85).normalize()}},lt),vertexShader:"varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }",fragmentShader:"varying vec3 d; uniform vec3 a,b,uSunD,uSunC,moon,uFog; uniform float uNight,uT; uniform sampler2D uNoise; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} void main(){ vec3 n=normalize(d); float y=n.y; vec3 c=mix(b,a,pow(clamp(y*1.7,0.,1.),.62)); c=mix(uFog,c,smoothstep(-.06,.1,y)); float s=max(dot(n,uSunD),0.); c+=uSunC*(pow(s,900.)*8.+pow(s,24.)*.16)*(1.-uNight); vec2 q=n.xz/max(.12,y+.12); float w=texture2D(uNoise,q*.05+uT*.0006).r*.6+texture2D(uNoise,q*.13-uT*.0009).r*.4; c=mix(c,mix(b,vec3(1.),.35)*(1.-uNight*.75),smoothstep(.52,.78,w)*.55*smoothstep(.02,.3,y)); float mo=dot(n,moon); c+=uNight*(vec3(1.,.95,.8)*smoothstep(.99962,.99975,mo)*1.4+vec3(.5,.6,.9)*pow(max(mo,0.),180.)*.35); vec2 g=vec2(atan(n.x,n.z)*60.,n.y*90.); vec2 gi=floor(g); float r=h(gi); vec2 f=fract(g)-.5-(vec2(h(gi+3.),h(gi+7.))-.5)*.6; c+=uNight*step(.955,r)*smoothstep(.09,.0,length(f))*(.5+.5*sin(uT*2.+r*90.))*smoothstep(.05,.3,y); gl_FragColor=vec4(c,1.); }"}),t=new mt(new Zo(400,32,20),e);t.frustumCulled=!1,t.renderOrder=-10,this.s.add(t)}clouds(){this.cl=[];let e=this.low?7:12;for(let s=0;s<e;s++){let r=s/(e-1),a=new ot({transparent:!0,depthWrite:!1,side:vn,uniforms:Object.assign({k:{value:r}},lt),vertexShader:"varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",fragmentShader:"varying vec3 p; uniform float k,uT,uNight; uniform vec3 uCloud,uCloudD,uFog,uSunD,uSunC; uniform sampler2D uNoise; float f(vec2 q){ return texture2D(uNoise,q*.0042+uT*vec2(.0011,.0003)).r*.56+texture2D(uNoise,q*.0135-uT*vec2(.0009,-.0006)).r*.29+texture2D(uNoise,q*.041+uT*.0014).r*.15; } void main(){ vec2 q=p.xz; float n=f(q), e=f(q-uSunD.xz*5.); float a=smoothstep(.30+k*.29,.42+k*.29,n); float li=clamp((n-e)*5.+.5+k*.3,0.,1.); vec3 c=mix(uCloudD,uCloud,li*.75+k*.25); float d=length(p-cameraPosition); float fa=smoothstep(130.,330.,d); c=mix(c,uFog,fa*.9); a=mix(a,1.,fa*(1.-k)); a*=1.-smoothstep(340.,395.,d); gl_FragColor=vec4(c,a*.9); }"}),o=new mt(new Hs(900,900),a);o.rotation.x=-Math.PI/2,o.position.set(qm,-15.5+r*7.4,0),o.renderOrder=s+1,this.s.add(o),this.cl.push(o)}let t=Mu(),i=Wi(5);this.puffs=[];for(let s=0;s<26;s++){let r=new Gs({map:t,transparent:!0,depthWrite:!1,opacity:.3}),a=new Ar(r);a.userData={x:i()*260-40,y:-6+i()*50,z:s<7?26+i()*8:-26-i()*60,v:.25+i()*.5,o:s<7?.1:.5};let o=s<7?16:40;a.scale.set(o*(1+i()),o*.36,1),a.renderOrder=20,this.s.add(a),this.puffs.push(a)}}peaks(e){if(!e)return;let t=Xm(e),i=Wi(9),s=[];t.computeBoundingBox();let r=t.boundingBox,a=r.max.y-r.min.y,o=[[-52,-34,62],[-38,-70,78],[-84,-60,70],[70,-30,58],[88,-62,80],[62,-84,90],[112,-24,52],[-104,-20,50],[14,-110,98],[-20,-130,84],[128,-90,88],[-130,-84,76],[46,-140,92],[-68,-150,100],[96,-150,96],[104,18,40],[-72,6,44]].map(([u,d,p])=>[qm+(u-21)*1.55+(u>21?34:-34),d*1.25-14,p*1.35]),c=vs(new gn({map:t.userData.map,roughness:.95,color:14998731}),{}),l=new xi(t,c,o.length),h=new Be;o.forEach(([u,d,p],g)=>{let x=p/a,m=x*(1+i()*.5);h.compose(new k(u,-34-r.min.y*x,d),new Nn().setFromAxisAngle(new k(0,1,0),Math.floor(i()*4)*1.57+i()*.5),new k(m,x,m)),l.setMatrixAt(g,h)}),l.frustumCulled=!1,this.s.add(l)}plants(){let e=Wi(21);this.spots=[];let t=(u,d,p,g,x,m)=>this.spots.push({x:u,y:d,z:p,k:g,s:x,r:m,c:st(Math.floor(u/je),Math.round(d/Mt),Math.floor(p/ft))});for(let u=0;u<Vi;u++)for(let d=0;d<Gd;d++)for(let p=0;p<ys;p++)if(!ut(u,p,d)&&ut(u,p-1,d)){let g=p===0&&u>=pn&&u<pn+4&&d>5,x=Ci.has(st(u,p,d));if(!g&&!x){let f=e();f<.15?t(u*je+1.5+e()-.5,p*Mt,d*ft+1.2+e()*.8,"pine",.75+e()*.5,e()*6.3):f<.27&&t(u*je+1.5+e()-.5,p*Mt,d*ft+1.2+e()*.8,"leaf",.75+e()*.55,e()*6.3)}let m=g?3:5;for(let f=0;f<m;f++)t(u*je+e()*je,p*Mt-.05,d*ft+e()*ft,"tuft",.7+e()*.8,e()*6.3);e()<.55&&!x&&t(u*je+e()*je,p*Mt,d*ft+.3+e()*.8,"bush",.6+e()*.7,e()*6.3)}let i=new Na;for(let u of this.rocks)u.updateMatrixWorld();let s=this.low?160:460;for(let u=0;u<s;u++){let d=-22+e()*(Qm+40),p=-8+e()*72;i.set(new k(d,p+.1,40),new k(0,-.12,-1).normalize());let g=i.intersectObjects(this.rocks)[0];if(g&&g.face.normal.y>.12){let x=e();this.spots.push({x:g.point.x,y:g.point.y-.1,z:g.point.z,k:x<.16?"pine":x<.3?"leaf":"bush",s:.5+e()*.75,r:e()*6.3,c:st(Math.floor(g.point.x/je),Math.floor(g.point.y/Mt),Math.floor(g.point.z/ft))})}}let r="transformed.x+=sin(uT*1.3+position.y*2.+instanceMatrix[3].x)*.022*max(0.,position.y); transformed.z+=cos(uT*1.1+instanceMatrix[3].x)*.014*max(0.,position.y);",a="float sw=uSnow*smoothstep(.2,.9,vWN.y+.35); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.90,.96),sw*.8);",o=u=>vs(new gn({vertexColors:!0,roughness:.9,side:vn}),{vert:r,flip:1,own:1,color:u+a}),c=o(""),l=o("diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.75,.92,.5),uAut*.7); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.2,1.,.75),uSnow*.6);"),h=o("if(vColor.r>.45) diffuseColor.rgb*=uLeaf*mix(.75,1.3,fract(vWP.x*3.7+vWP.y*2.3+vWP.z*5.1));");this.pl={};for(let[u,d,p]of[["pine",zy(3),c],["leaf",Gy(5),h],["bush",Hy(4),l],["tuft",Vy(),l]]){let g=this.spots.filter(m=>m.k===u).length,x=new xi(d,p,g);x.castShadow=u!=="tuft",x.receiveShadow=!0,x.frustumCulled=!1,this.s.add(x),this.pl[u]=x}}growth(e){let t={pine:0,leaf:0,bush:0,tuft:0},i=new Be,s=new Nn,r=new k(0,1,0),a=new Ue;for(let o of this.spots){if(e.grid.has(o.c))continue;let[c,l,h]=He(o.c);if(o.k!=="bush"&&o.k!=="tuft"&&[-1,0,1].some(p=>e.grid.has(st(c+p,l,h-1))||e.grid.has(st(c+p,l,h-2)))||o.k!=="tuft"&&(e.grid.has(st(c+1,l,h))&&o.k!=="bush"&&o.x%je>1.6||e.grid.has(st(c-1,l,h))&&o.k!=="bush"&&o.x%je<1.4))continue;let u=this.pl[o.k],d=t[o.k]++;s.setFromAxisAngle(r,o.r),i.compose(new k(o.x,o.y,o.z),s,new k(o.s,o.s,o.s)),u.setMatrixAt(d,i),u.setColorAt(d,a.setHSL(0,0,.82+o.r%1*.36))}for(let o in t)this.pl[o].count=t[o],this.pl[o].instanceMatrix.needsUpdate=!0,this.pl[o].instanceColor&&(this.pl[o].instanceColor.needsUpdate=!0)}fall(){let e=(po+.5)*je,t=new Hs(3.4,78,10,100),i=t.attributes.position;for(let r=0;r<i.count;r++){let o=i.getY(r)+12;i.setZ(r,Math.cos(i.getX(r)*.9)*.7+Math.min(6.5,Math.max(0,5-o)*.7)+Math.max(0,14-o)*.03)}t.computeVertexNormals(),this.fallM=new ot({transparent:!0,depthWrite:!1,side:vn,uniforms:lt,vertexShader:"varying vec2 u; varying vec3 p; void main(){ u=uv; p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",fragmentShader:"varying vec2 u; varying vec3 p; uniform float uT,uNight; uniform vec3 uFog,uSunC,uCloud; uniform sampler2D uNoise; void main(){ float a=texture2D(uNoise,vec2(u.x*.55,u.y*1.7+uT*.19)).r, b=texture2D(uNoise,vec2(u.x*1.5+.3,u.y*3.4+uT*.33)).r; float e=smoothstep(0.,.22,u.x+(b-.5)*.3)*smoothstep(1.,.78,u.x+(a-.5)*.3); float d=smoothstep(.32,.7,a*.6+b*.5); vec3 c=mix(uCloud*vec3(.55,.68,.78),uCloud,d); float low=smoothstep(3.,-13.,p.y); c=mix(c,uFog,low); gl_FragColor=vec4(c,e*(.45+.55*d)*smoothstep(0.,.05,u.y)*smoothstep(1.,.985,u.y)); }"});let s=new mt(t,this.fallM);s.position.set(e,12,-2.2),s.renderOrder=15,this.s.add(s)}props(e,t){let i=(o,c,l,h,u,d,p)=>{if(!o)return;let g=Xm(o),x=(g.computeBoundingBox(),g.boundingBox),m=u/(x.max.y-x.min.y),f=new mt(g,vs(new gn({map:g.userData.map,roughness:.85}),{}));return f.scale.setScalar(m),f.rotation.y=d,f.position.set(c,l-x.min.y*m,h),f.castShadow=f.receiveShadow=!0,this.s.add(f),f},s=pn*je,r=cr*ft;this.gate=i(e,s+1.5,0,r+13.7,4.7,-Math.PI/2),i(t,s+4.1,0,r+14.3,1.25,-Math.PI/2+.25),i(t,s-1.1,0,r+14.3,1.25,-Math.PI/2-.25);let a=new On;for(let o=0;o<16;o++)a.box(1,s-1.3+o*.03,-.42-o*.34,r+14.6+o*.52,s+4.3-o*.03,-.02-o*.34,r+15.25+o*.52,12169890,.95+o%3*.06);this.s.add(...this.mesh(a))}mesh1(e,t){let i=new kt;i.setAttribute("position",new rt(new Float32Array(e.p),3)),i.setAttribute("normal",new rt(Oy(e.n),3,!0)),i.setAttribute("color",new rt(By(e.c),3,!0));let s=new mt(i,this.m[t]);return s.castShadow=t!==3,s.receiveShadow=!0,s}mesh(e){let t=[];for(let i=0;i<xu;i++)e.b[i].p.length&&t.push(this.mesh1(e.b[i],i));return t}*storeyG(e){let t=new Ln;for(let[i,s,r]of[["",1,e],["face",!this.cut,e.face],["in",!!this.cut,e.in]]){let a=i?new Ln:t;i&&(a.name=i,a.visible=s,t.add(a));for(let o=0;o<xu;o++)r.b[o].p.length&&(a.add(this.mesh1(r.b[o],o)),yield)}return t.lamps=e.lamps,t}storey(e){let t=this.storeyG(e);for(;;){let i=t.next();if(i.done)return i.value}}setCut(e){this.cut=e;for(let t of this.lv.values())t.traverse(i=>{i.name==="face"&&(i.visible=!e),i.name==="in"&&(i.visible=e)})}decos(e){this.dq.clear();for(let t in e.deco){let i=e.deco[t],[s,r]=this.dg[i],[a,o,c]=He(t),l={bonsai:1.15,lantern:1.35,cat:.5,crane:1.35}[i],h=new mt(s,r);h.scale.setScalar(l),h.position.set((a+.5)*je,o*Mt,(c+.42)*ft),h.rotation.y=((a*7+c*3)%5-2)*.22,h.castShadow=h.receiveShadow=!0,this.dq.add(h)}}goods(e){let t=new Be,i=new Nn,s=new k(0,1,0),r=pn*je,a=cr*ft,o={tea:[r+9.4,a+12.75],rice:[r+11.1,a+12.85],ware:[r+9.4,a+14.15],wood:[r+11.1,a+14.15]},c=l=>e.free||l==="ware"&&e.top<5||l==="wood"&&e.top<20;if(!this.pal){this.pal={};let l=vs(new gn({color:9068346,roughness:.9}),{});for(let h in o){let u=this.pal[h]=new Ln;for(let d=0;d<5;d++){let p=new mt(new Bi(1.4,.05,.19),l);p.position.set(o[h][0],.09,o[h][1]-.5+d*.25),p.castShadow=p.receiveShadow=!0,u.add(p)}for(let d of[-.55,.55]){let p=new mt(new Bi(.1,.08,1.2),l);p.position.set(o[h][0]+d,.03,o[h][1]),u.add(p)}this.s.add(u)}}for(let l in this.pal)this.pal[l].visible=!c(l);for(let l in this.gd){let h=c(l)||e.stock[l]<1?0:Math.min(9,Math.ceil(e.stock[l]/(Ss(e)/9))),u=this.gd[l];if(!(u.count===h&&u._n===h)){u._n=h;for(let d=0;d<h;d++){let p=d<4?0:d<7?1:2,g=p===0?d:p===1?d-4:d-7,x={tea:.5,rice:.55,ware:.6,wood:.42}[l],m=o[l][0]+(p===0?(g%2-.5)*.62:p===1?(g-1)*.42:(g-.5)*.4),f=o[l][1]+(p===0?((g>>1)-.5)*.5:0);i.setFromAxisAngle(s,(d*7%5-2)*.13+(l==="wood"?0:.2)),t.compose(new k(m,p*x*.82+.11,f),i,new k(x,x,x)),u.setMatrixAt(d,t)}u.count=h,u.instanceMatrix.needsUpdate=!0}}this.gp=o}chunks(e){let t=new Set,i=Math.ceil(Vi/Qa);if(!e){for(let s=0;s<ys;s++)for(let r=0;r<i;r++)t.add(s+"|"+r);return t}for(let[s,r]of e)for(let a=r-1;a<=r+1;a++)for(let o=s-1;o<=s+1;o++)a>=0&&a<ys&&o>=0&&o<Vi&&t.add(a+"|"+(o/Qa|0));return t}swap(e,t){let i=this.lv.get(e);i&&(this.s.remove(i),i.traverse(s=>s.geometry&&s.geometry.dispose()),this.lv.delete(e));for(let s of t.children)s.name&&(s.visible=s.name==="in"==!!this.cut);t.children.some(s=>s.isMesh||s.children.length)&&(this.lv.set(e,t),this.s.add(t))}one(e,t){let[i,s]=t.split("|").map(Number);this.swap(t,this.storey(gl(e,i,null,this.air,s)))}rebuild(e,t,i){if(!t){this.todo.clear(),this.job=null;for(let s of this.chunks(null))this.one(e,s);this.lazy=0,this.growth(e),this.decos(e),this.ld=1,this._S=e;return}if(i){this.air.add(i);let s=gl(e,i.y,i),r=this.storey(s),a=[(i.x+i.n/2)*je,i.y*Mt,(i.z+.5)*ft],o=r.children.slice();r.position.set(...a),o.forEach(c=>c.position.set(-a[0],-a[1],-a[2])),this.s.add(r),this.fly.push({e:r,r:i,t:0,base:a[1],cs:i.cells.map(He),S:e}),this.dust(i)}for(let s of this.chunks(t))this.later(e,s);this.lazy=1,this._S=e}later(e,t){this.job&&this.job.k===t&&(this.job=null),this.todo.set(t,e)}land1(e){e.wait=new Set(this.chunks(e.cs)),this.air.delete(e.r),e.e.scale.set(1,1,1),e.e.position.y=e.base,this.down.push(e);for(let t of e.wait)this.later(e.S,t)}gone(e){this.s.remove(e.e),e.e.traverse(t=>t.geometry&&t.geometry.dispose())}work(e){let t=performance.now()+e;for(;this.job||this.todo.size;){if(!this.job){let[s,r]=this.todo.entries().next().value,[a,o]=s.split("|").map(Number);this.todo.delete(s),this.job={k:s,it:Bd(r,a,null,this.air,o)}}let i=this.job.it.next();if(i.done&&!this.job.g)this.job.g=i.value,this.job.it=this.storeyG(i.value);else if(i.done){let s=this.job.k;this.swap(s,i.value),this.job=null,this.ld=1;for(let r of this.down.slice())r.wait.delete(s),r.wait.size||(this.gone(r),this.down.splice(this.down.indexOf(r),1))}if(performance.now()>t)return}this.lazy&&(this.lazy=0,this.growth(this._S),this.decos(this._S))}clear(){this.todo.clear(),this.job=null,this.air.clear();for(let e of this.lv.values())this.s.remove(e),e.traverse(t=>t.geometry&&t.geometry.dispose());for(let e of[...this.fly,...this.down])this.gone(e);this.lv.clear(),this.fly=[],this.down=[]}dust(e){for(let t=0;t<10*e.n;t++){let i=new Ar(new Gs({map:this.pt||(this.pt=Mu()),transparent:!0,depthWrite:!1,opacity:.5,color:14206886}));i.position.set((e.x+Math.random()*e.n)*je,e.y*Mt+.2,(e.z+.9+Math.random()*.3)*ft),i.renderOrder=30,this.s.add(i),this.fx.push({e:i,t:0,l:.7+Math.random()*.4,v:[(Math.random()-.5)*3,1+Math.random(),1.5*Math.random()],k:1+Math.random()})}}smoke(e){for(let t of e.rooms)if((t.t==="food"||t.t==="bath")&&Math.random()<.5){let i=new Ar(new Gs({map:this.pt||(this.pt=Mu()),transparent:!0,depthWrite:!1,opacity:.22,color:t.t==="bath"?16777215:13616827}));i.position.set((t.x+Math.random()*t.n)*je,t.y*Mt+1.9,(t.z+1)*ft+.2),i.renderOrder=30,this.s.add(i),this.fx.push({e:i,t:0,l:2.6,v:[.3,.9,.25],k:.8,o:.22})}}lights(){let e=new Float32Array(Ya*Ka*vl),t=(r,a,o,c)=>{let l=(r+je)/je*2-.5,h=(a+Mt*1.5)/Mt*2-.5,u=(o+ft*.5)/ft*2-.5;for(let d=-3;d<=3;d++)for(let p=-3;p<=3;p++)for(let g=-3;g<=3;g++){let x=Math.round(l)+d,m=Math.round(h)+p,f=Math.round(u)+g;if(x<0||m<0||f<0||x>=Ya||m>=Ka||f>=vl)continue;let v=(x-l)**2+(m-h)**2*.8+(f-u)**2;e[x+Ya*(m+Ka*f)]+=c*.42/(1+v*1.05)*Math.max(0,1-v/13)}};for(let r of this.lv.values())for(let[a,o,c,l]of r.lamps)t(a,o,c,l);let i=pn*je,s=cr*ft;t(i+.4,1.8,s+13.6,1),t(i+2.6,1.8,s+13.6,1);for(let r=0;r<e.length;r++)this.grid[r*4+3]=Math.min(255,255*(1-Math.exp(-e[r]*.95)));this.gt.needsUpdate=!0}folk(){this.fk={};let e=this.N=130,t=`
      float hip=.3, sd=clamp(position.x*14.,-1.,1.), ph=st.x, arm=smoothstep(.13,.2,abs(position.x))*smoothstep(.24,.34,position.y)*(1.-smoothstep(.5,.62,position.y)), leg=1.-smoothstep(.0,hip,position.y);
      if(st.y<.5||st.y>4.5){ transformed.z+=sd*sin(ph)*.12*leg*st.z; transformed.y+=max(0.,sd*cos(ph))*.045*leg*st.z; transformed.z-=sd*sin(ph)*.1*arm*st.z; transformed.x+=sin(ph)*.018*position.y*st.z; }
      if(st.y>.5&&st.y<1.5&&position.y<hip){ float k=hip-position.y; transformed.z+=min(k,.16)*1.0; transformed.y=hip-.02-max(0.,k-.1)*.9; }
      if(st.y>1.5&&st.y<2.5&&position.y<hip){ transformed.y=position.y*.35+hip*.65; transformed.z-=(hip-position.y)*.5; }
      if(st.y>4.5&&st.y<5.5){ transformed.y+=arm*(.13+.13*sin(uT*2.2+sd*1.3+ph)); transformed.z+=arm*.09*cos(uT*1.9+ph); transformed.x+=sin(uT*1.4+ph)*.05*position.y; }
      if(st.y>5.5){ transformed.z+=arm*(.1+.05*sin(uT*5.+ph)); transformed.y+=arm*.04*sin(uT*5.+ph+sd); }`;for(let i in this.folkG){let s=this.folkG[i],r=new Rr(new Float32Array(e*4),4);r.setUsage(ad),s.setAttribute("st",r);let a=vs(new gn({map:s.userData.map,roughness:.82}),{vhead:"attribute vec4 st;",vert:t,who:1}),o=new xi(s,a,e);o.count=0,o.castShadow=!0,o.receiveShadow=!0,o.frustumCulled=!1,o.setColorAt(0,new Ue(1,1,1)),this.s.add(o),this.fk[i]=o}this.slots=new Map}who(e){if(e.star)return li[e.star].m;if(e.rs)return Za[e.m];let t=Math.floor(e.seed*50)%5;return["porter","scholar",["lady","child","scholar","mother","child"][t],e.seed<.6?"pilgrim":"lady","merchant",e.seed<.5?"lady":"scholar",["officer","banker","lady","banker","merchant"][t],["scholar","lady","pilgrim","scholar","lady"][t]][e.f]}people(e,t){let i=this._M||(this._M=new Be),s=this._q||(this._q=new Nn),r=this._e||(this._e=new Qn),a=new k,o=new k,c=this._c||(this._c=new Ue),l=lt.uT.value,h={},u=0;if(!this.um){let x=new Qo(.52,.26,12,1,!0);this.um=new xi(x,new gn({roughness:.7,side:vn,flatShading:!0}),360),this.um.count=0,this.um.castShadow=!0,this.um.frustumCulled=!1,this.s.add(this.um)}for(let x in this.fk)h[x]=0;this.hit=[],this.bas=[];let d=(x,m,f,v,y,b,w,_,T,E)=>{let M=this.fk[x],S=h[x];if(!M||S>=this.N)return;h[x]++;let C=1.28*T,I=f;b===1&&(I-=.28*C),b===2&&(I-=.19*C),b===3?i.set(0,-C,0,m+.62,0,0,C,I,-C,0,0,v,0,0,0,1):(r.set(0,y,0),s.setFromEuler(r),i.compose(a.set(m,I,v),s,o.setScalar(C))),M.setMatrixAt(S,i),M.setColorAt(S,c.setHSL(E*7.3%1,.22,.86+E*3.1%1*.1)),M.geometry.attributes.st.setXYZW(S,w,b,_,0)};for(let[x,m]of this.slots)for(let f=0;f<m.length;f++)m[f]&&(m[f].in!==x||m[f].dead)&&(m[f]=null);for(let x of e.guests){let m=this.who(x),f=(m==="child"?.72:.94)+x.seed*.1;if(x.in>0){let T=e.rooms.find(O=>O.id===x.in);if(x._p=null,!T)continue;let E=this.slots.get(T.id);E||this.slots.set(T.id,E=[]);let M=E.indexOf(x);if(M<0&&(M=E.findIndex(O=>!O),M<0&&(M=E.length),E[M]=x),!ml[T.t]&&T.t!=="tower"&&!this.cut)continue;if(T.t==="tower"){let O=Wn(e,T),[H,ne,G]=He(T.cells[0]),ee=Od("tower",H,ne+(O-1-(M/7|0)%O),G)[M%7];d(m,ee[0],ee[1],ee[2],ee[3],0,x.seed*9,0,f,x.seed),this.hit.push([x,ee[0],ee[1]+.5,ee[2]]);continue}let S=le[T.t].cap,[C,I,U]=He(T.cells[M%T.n]),F=Od(T.t,C,I,U)[Math.floor(M/T.n)%S];if(!F)continue;d(m,F[0],F[1],F[2],F[3]+Math.sin(l*.5+x.seed*20)*.12*(F[4]===3?0:1),F[4],x.seed*9,0,f,x.seed),this.hit.push([x,F[0],F[1]+.5,F[2]]);continue}let v=this.where(x),y=x._p||(x._p=v.slice()),b=Math.min(1,t*14);for(let T=0;T<3;T++)y[T]+=(v[T]-y[T])*b;let w=x.path&&x.i<x.path.length-1&&!x.lf&&!(x.qw>0);x.lf&&this.bas.push([y[0],y[1],y[2]]);let _=v[3]-(x._a??v[3]);for(;_>Math.PI;)_-=6.2832;for(;_<-Math.PI;)_+=6.2832;if(x._a=(x._a??v[3])+_*Math.min(1,t*9),x._w=(x._w||0)+((w?1:0)-(x._w||0))*Math.min(1,t*8),x._h=(x._h??x.seed*9)+t*9*(x._w>.05?1:0),d(m,y[0],y[1]+Math.abs(Math.sin(x._h))*.035*x._w,y[2],x._a,0,x._h,x._w,f,x.seed),x.co>1&&!x.lf&&h[m]<this.N-45)for(let T=0;T<(x.co>3?2:1);T++){let E=x.seed<.5==!T?1:-1,M=Math.cos(x._a)*.46*E-Math.sin(x._a)*.22,S=-Math.sin(x._a)*.46*E-Math.cos(x._a)*.22;d(m,y[0]+M,y[1]+Math.abs(Math.sin(x._h+1.3))*.035*x._w,y[2]+S*.5,x._a,0,x._h+1.3+T,x._w,f*(.96-T*.05),(x.seed*3.7+T*.41)%1)}if(this.hit.push([x,y[0],y[1]+.6,y[2]]),this.wx==="rain"&&this.um&&u<360){let T=e.grid.get(x.at);if(!T||le[T.t].open){let E=m==="child"?.8:1;this.um.setMatrixAt(u,i.makeScale(E,E,E).setPosition(y[0]+.06,y[1]+1.34*f,y[2]+.05)),this.um.setColorAt(u++,c.setHex([13124911,14260794,4157304,15127464,8231514][x.seed*5|0]))}}}let p=pn*je,g=cr*ft;if(e.free)this.goods(e);else{let x=e.min>1290||e.min<420,m=new Map;if(!x)for(let f of e.staff){if(f.r||this.hold&&this.hold.w===f)continue;let v=e.byId.get(f.h);if(!v||v.wip>0)continue;let y=m.get(v.id)||0;if(y>=v.n*3)continue;m.set(v.id,y+1);let b=v.x*je+.55+y*.82,w=v.y*Mt,_=v.z*ft+2.5;d(Za[f.m],b,w,_,Math.sin(l*.5+y)*.3,0,y,0,.96,f.id*.17%1),this.hit.push([{wk:f},b,w+.6,_])}e.ask&&!x&&(d($n[e.ask].w,p+6.4,0,g+11.7,.3,0,1,0,1,.5),this.hit.push([{ask:1},p+6.4,.6,g+11.7]));for(let f of e.rooms)if(f.wip>0)for(let v=0;v<Math.min(3,f.n+1);v++){let y=(f.x+.5+v*.95)*je*1,b=Math.min(y,(f.x+f.n)*je-.5),w=v%2&&f.t!=="field";d("builder",b,f.y*Mt+(w?1.56:0),f.z*ft+(w?3.05:2.3),w?Math.PI:Math.PI+(v-1)*.4,6,v*2,0,.98,.5)}if(this.hold){let f=this.hold;d(Za[f.w.m],f.x,f.y+.25+Math.sin(l*9)*.04,f.z,0,5,1,0,1.05,.5)}this.goods(e);for(let f in this.gp)this.pal[f].visible&&this.hit.push([{good:f},this.gp[f][0],.4,this.gp[f][1]])}this.baskets(e),this.sail(e),this.um&&(this.um.count=u,this.um.instanceMatrix.needsUpdate=!0,this.um.instanceColor&&(this.um.instanceColor.needsUpdate=!0));for(let x of e.rooms)!le[x.t].open&&!(x.wip>0)&&(ml[x.t]||gu[x.t]||this.cut)&&Vm(x,e).forEach((m,f)=>{if(m[6]){if(this.hold&&this.hold.w===m[6])return;this.hit.push([{wk:m[6]},m[0],m[1]+.6,m[2]])}let v=(x.id*.37+f*.21)%1;d(m[4],m[0]+(m[5]===5?Math.sin(l*.7+v*9)*.35:0),m[1],m[2],m[3]+(m[5]===5?Math.sin(l*.9+v*5)*.5:Math.sin(l*.6+v*9)*.3),m[5],v*9,0,.96,v)});for(let x in this.fk){let m=this.fk[x];m.count=h[x],m.instanceMatrix.needsUpdate=!0,m.instanceColor.needsUpdate=!0,m.geometry.attributes.st.needsUpdate=!0}}where(e){let t=.55+e.seed*.5,i=u=>{let[d,p,g]=He(u);return[d*je+1+e.seed*7%1,p*Mt,(g+1)*ft-t]};if(!e.path||e.i>=e.path.length-1){let u=i(e.at),d=this._S&&this._S.grid.get(e.at);return d&&d.t==="bridge"&&(u[1]+=vu(d,u[0],u[2])),[...u,e._a??0]}let s=i(e.path[e.i]),r=i(e.path[e.i+1]),a=e.u,o=He(e.path[e.i]);if(e.lf||Math.abs(r[1]-s[1])>.1&&this.isLift(e.path[e.i],e.path[e.i+1]))return[(o[0]+.5)*je,_i(s[1],r[1],a),(o[2]+.29)*ft,0];if(Math.abs(r[1]-s[1])>.1){let u=o[0]*je,d=r[1]>s[1],p=d?a:1-a,g=Math.min(s[1],r[1]),x=(o[2]+1)*ft-.72,m=Bn(0,.18,p),f=Bn(.85,1,p);return[_i(_i(s[0],u+.25+(je-.5)*p,m),r[0],d?f:0),g+Mt*xl((p-.04)/.92,0,1),x,d?Math.PI/2:-Math.PI/2]}let c=_i(s[0],r[0],a),l=_i(s[2],r[2],a),h=this._S&&this._S.grid.get(a<.5?e.path[e.i]:e.path[e.i+1]);return[c,s[1]+(h&&h.t==="bridge"?vu(h,c,l):0),l,Math.atan2(r[0]-s[0],r[2]-s[2])]}isLift(e,t){let i=this._S.grid,s=i.get(e),r=i.get(t);return!!s&&!!r&&s.t==="lift"&&r.t==="lift"}baskets(e){if(!this.bk){let r=new On;r.box(0,-.62,0,-.5,.62,.06,.5,9066032);for(let a of[.18,.32,.46,.6])for(let[o,c]of[[[-.62,-.5],[.62,-.5]],[[-.62,.5],[.62,.5]],[[-.62,-.5],[-.62,.5]],[[.62,-.5],[.62,.5]]])r.bar(0,[o[0],a,o[1]],[c[0],a,c[1]],.05,.11,13084776,[0,1,0],1,1);for(let[a,o]of[[-.62,-.5],[.62,-.5],[-.62,.5],[.62,.5]])r.bar(0,[a,0,o],[a,.68,o],.08,.08,10234654,[1,0,0],1,1),r.bar(0,[a,.66,o],[a*.15,1.95,o*.15],.03,.03,13085546,[1,0,0],1,1);this.bk=new xi(Ja(r),vs(new gn({vertexColors:!0,roughness:.8}),{}),160),this.bk.castShadow=!0,this.bk.frustumCulled=!1,this.s.add(this.bk)}let t=this._M,i=new Set,s=0;for(let[r,a,o]of this.bas){let c=r.toFixed(0)+"|"+(a*1.6|0)+"|"+o.toFixed(0);i.has(c)||s>150||(i.add(c),i.add("s"+Math.floor(r/je)+","+Math.floor(o/ft)),this.bk.setMatrixAt(s++,t.makeTranslation(r,a,o)))}for(let r of e.rooms)if(r.t==="lift"&&s<158){let a=e.grid.get(st(r.x,r.y-1,r.z));if(a&&a.t==="lift"||i.has("s"+r.x+","+r.z))continue;this.bk.setMatrixAt(s++,t.makeTranslation((r.x+.5)*je,r.y*Mt,(r.z+.29)*ft))}this.bk.count=s,this.bk.instanceMatrix.needsUpdate=!0}boatGeo(){let e=new On,t=10,i=(s,r)=>{let a=Math.sin(Math.min(1,.12+s*.88*(2-s)*.98)*Math.PI)**.55*.95;return[(s-.5)*6.2,.55*(2*s-1)**4+(s>.5?.25:.1)*(2*s-1)**2,r*a]};for(let s=0;s<t;s++)for(let r of[-1,1]){let a=i(s/t,r),o=i((s+1)/t,r),c=[a[0]*.86,a[1]-.75,a[2]*.45],l=[o[0]*.86,o[1]-.75,o[2]*.45],h=s%2?8013094:9065008;e.quad(0,a,o,l,c,h),e.quad(0,a,c,l,o,h),e.quad(0,c,l,[l[0],l[1],0],[c[0],c[1],0],zd),e.quad(0,c,[c[0],c[1],0],[l[0],l[1],0],l,zd),e.bar(0,a,o,.12,.12,10234654,[0,1,0],1,1),e.quad(0,[a[0],-.1,a[2]*.94],[a[0],-.1,0],[o[0],-.1,0],[o[0],-.1,o[2]*.94],11040326),e.quad(0,[a[0],-.1,a[2]*.94],[o[0],-.1,o[2]*.94],[o[0],-.1,0],[a[0],-.1,0],11040326)}e.bar(0,[-.1,-.1,0],[-.1,4.4,0],.14,.14,zd,[1,0,0]);for(let s=0;s<5;s++){let r=.95+s*.62,a=1.75-s*.16,o=[[-.1-a,r,.1],[-.1+a*.75,r+.1,.1],[-.1+(a-.16)*.75,r+.7,.22],[-.1-a+.16,r+.6,.22]],c=s%2?14268810:15126436;e.quad(5,...o,c),e.quad(5,o[3],o[2],o[1],o[0],c,.8),e.bar(0,o[0],o[1],.06,.06,5979434,[0,1,0],1,1)}for(let s of[-1,1])e.bar(0,[1.25,-.1,s*.6],[1.25,1.1,s*.6],.08,.08,10234654,[1,0,0],1,1),e.bar(0,[2.45,-.1,s*.5],[2.45,1.1,s*.5],.08,.08,10234654,[1,0,0],1,1),e.quad(2,[1.05,1.08,s*.85],[2.65,1.08,s*.75],[2.6,1.55,0],[1.1,1.55,0],3432570),e.quad(2,[1.05,1.08,s*.85],[1.1,1.55,0],[2.6,1.55,0],[2.65,1.08,s*.75],3432570);return e.lantern(-2.7,.85,0,.8),e.lantern(2.8,1,0,.8),e}sail(e){let t=e.rooms.filter(i=>i.t==="dock"&&!(i.wip>0));for(let[i,s]of this.boats)t.some(r=>r.id===i)||(this.s.remove(s),this.boats.delete(i));for(let i of t){let s=this.boats.get(i.id);if(!s){s=new Ln;for(let u of this.mesh(this.boatG))u.castShadow=!0,s.add(u);this.boats.set(i.id,s),this.s.add(s)}let r=i.bt??Es*.5,a=Es-r,o=a<16?0:a<52?Bn(16,52,a):r<34?Bn(0,34,r):1,c=a<60;s.visible=o<.995;let l=lt.uT.value,h=c?1:-1;if(s.position.set((i.x+.5)*je+h*o*o*46,i.y*Mt-.42-o*7+Math.sin(l*1.1+i.id)*.1,(i.z+1)*ft+2.75+o*20),s.rotation.set(0,Math.PI+h*o*-.35,Math.sin(l*.8)*.03),s.visible)for(let u of t);}}post(){let e=new be;if(this.r.getDrawingBufferSize(e),this.low)return;let t=this.cp=new au(this.r,new xt(e.x,e.y,{type:Kt})),i=this.ao=new pu(this.s,this.cam,e.x,e.y);i.configuration.aoRadius=1.6,i.configuration.distanceFalloff=.8,i.configuration.intensity=1.9,i.configuration.color=fn(1708560),i.configuration.gammaCorrection=!1,i.configuration.halfRes=!0,i.setQualityMode("Medium"),t.addPass(i),this.bl=new Va(e,.4,.65,.92),t.addPass(this.bl),this.ts=new Ha({uniforms:{tDiffuse:{value:null},px:{value:new be},f:{value:.5},k:{value:1}},vertexShader:"varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 u; uniform sampler2D tDiffuse; uniform vec2 px; uniform float f,k; void main(){ float b=smoothstep(.3,.7,abs(u.y-f))*k; vec3 c=texture2D(tDiffuse,u).rgb; if(b>.02){ float w=1.; for(int i=0;i<16;i++){ float a=float(i)*2.39996; float r=sqrt(float(i)+.5)*.95*b; vec3 s=texture2D(tDiffuse,u+vec2(cos(a),sin(a))*r*px).rgb; float q=1.+dot(s,vec3(.5)); c+=s*q; w+=q; } c/=w; } vec2 v=u-.5; c*=1.-dot(v,v)*.42; gl_FragColor=vec4(c,1.); }"}),t.addPass(this.ts),t.addPass(new ou)}size(e,t){this.r.setSize(e,t,!1),this.cam.aspect=e/t,this.cam.fov=e<t?38:27,this.cam.updateProjectionMatrix(),this.cp&&(this.cp.setPixelRatio(this.r.getPixelRatio()),this.cp.setSize(e,t),this.ts.uniforms.px.value.set(1.6/e,1.6/t))}time(e){this.time0(e);let t=this.wet||0;if(t<.01)return;let i=fn(9280166).lerp(fn(1844544),lt.uNight.value);this.sun.intensity*=1-t*.72,this.hemi.intensity*=1+t*.12,this.hemi.color.lerp(i,t*.4),lt.uFog.value.lerp(i,t*.75),lt.uSunC.value.multiplyScalar(1-t*.8),this.skyM.uniforms.a.value.lerp(i,t*.8),this.skyM.uniforms.b.value.lerp(i,t*.8),lt.uCloud.value.lerp(i,t*.6);for(let s of this.puffs)s.material.color.lerp(i,t*.6)}time0(e){let t=e/60,i=0;for(;i<yu.length-2&&yu[i+1][0]<=t;)i++;let s=yu[i],r=yu[i+1],a=xl((t-s[0])/(r[0]-s[0]),0,1),o=m=>fn(s[m]).lerp(fn(r[m]),a),c=m=>_i(s[m],r[m],a),l=t>5.6&&t<19.2,h=l?(t-5.6)/13.6:(t+24-19.2)%24/10.4,u=_i(-1.15,1.05,h),d=l?.2+Math.sin(h*Math.PI)*.72:.75,p=new k(Math.sin(u)*Math.cos(d),Math.sin(d),Math.cos(u)*Math.cos(d)*.85).normalize();lt.uSunD.value.copy(p),this.sd=p.clone(),this.sun.color.copy(o(3)),this.sun.intensity=c(4),this.hemi.color.copy(o(5)),this.hemi.groundColor.copy(o(6)),this.hemi.intensity=c(7)*1.9,lt.uNight.value=c(9),lt.uFog.value.copy(o(8)),lt.uSunC.value.copy(o(3)).multiplyScalar(Math.min(1,c(4)/3)),this.skyM.uniforms.a.value.copy(o(1)),this.skyM.uniforms.b.value.copy(o(2));let g=o(8).multiplyScalar(.72).lerp(o(5),.35),x=fn(16777215).lerp(o(3),.5).multiplyScalar(_i(1.05,.26,c(9))).lerp(o(2),.25);lt.uCloud.value.copy(x),lt.uCloudD.value.copy(g);for(let m of this.puffs)m.material.color.copy(x);this.bl&&(this.bl.strength=_i(.12,.62,c(9)))}frame(e){lt.uT.value+=e;let t=this.cur,i=1-Math.exp(-e*7);if(t.t.lerp(this.tgt,i),t.y+=(this.yaw-t.y)*i,t.p+=(this.pitch-t.p)*i,t.d+=(this.dist-t.d)*(1-Math.exp(-e*4)),this.cam.position.set(t.t.x+Math.sin(t.y)*Math.cos(t.p)*t.d,t.t.y+Math.sin(t.p)*t.d,t.t.z+Math.cos(t.y)*Math.cos(t.p)*t.d),this.cam.lookAt(t.t),this.ownStep(e),this.work(6),this.ld&&!this.todo.size&&!this.job&&(this.lt=(this.lt||0)+e)>.25&&(this.ld=0,this.lt=0,this.lights()),lt.uFar.value=Math.max(96,t.d*1.12),this.sd&&(this.fn=(this.fn||0)+1)%2){let s=Math.round(xl(t.d*.5*Math.max(1,this.cam.aspect*.62),24,105)/6)*6,r=this.sun.shadow.camera,a=s*2/this.sun.shadow.mapSize.x;r.right!==s&&(r.left=-s,r.right=s,r.top=s,r.bottom=-s,r.updateProjectionMatrix());let o=this._sx||(this._sx=[new k,new k,new k(0,1,0)]),c=this.sun.target.position.set(t.t.x,xl(t.t.y,4,46),8);o[0].crossVectors(o[2],this.sd).normalize(),o[1].crossVectors(this.sd,o[0]);let l=c.dot(o[0]),h=c.dot(o[1]);c.addScaledVector(o[0],Math.round(l/a)*a-l).addScaledVector(o[1],Math.round(h/a)*a-h),this.sun.position.copy(c).addScaledVector(this.sd,150),this.sun.shadow.normalBias=.05+s*.0012,this.r.shadowMap.needsUpdate=!0}for(let s of this.fly.slice()){s.t+=e*2.1;let r=Math.min(1,s.t),a=r<1?1-Math.pow(1-r,3):1,o=Math.sin(r*Math.PI*2.2)*(1-r)*.14;s.e.position.y=s.base+(1-a)*2.4,s.e.scale.set(1-o*.5,Math.max(.05,a)+o,1-o*.5),r>=1&&(this.fly.splice(this.fly.indexOf(s),1),this.land1(s))}for(let s of this.fx.slice()){s.t+=e;let r=s.t/s.l;if(r>=1){this.s.remove(s.e),s.e.material.dispose(),this.fx.splice(this.fx.indexOf(s),1);continue}s.e.position.x+=s.v[0]*e,s.e.position.y+=s.v[1]*e,s.e.position.z+=s.v[2]*e;let a=s.k*(.6+r*1.8);s.e.scale.set(a,a,1),s.e.material.opacity=(s.o||.5)*(1-r)*Math.min(1,r*6)}for(let s of this.puffs){let r=s.userData;r.x+=r.v*e,r.x>235&&(r.x=-60),s.position.set(r.x,r.y,r.z),s.material.opacity=r.o*Bn(-60,-35,r.x)*(1-Bn(205,235,r.x))}this.sky2(e),this.works(e),this.cp?this.cp.render(e):this.r.render(this.s,this.cam)}works(e){if(!this.fw){let a=new kt;a.setAttribute("position",new rt(new Float32Array(900*3),3)),a.setAttribute("color",new rt(new Float32Array(900*3),3)),this.fw=new Wo(a,new Ia({size:.55,map:this.pt||(this.pt=Mu()),vertexColors:!0,transparent:!0,depthWrite:!1,blending:Ir})),this.fw.frustumCulled=!1,this.fw.renderOrder=28,this.fp=Array.from({length:900},()=>({l:0})),this.fi=0,this.ft=0,this.s.add(this.fw)}if(this.party&&(this.ft-=e,this.ft<=0)){this.ft=.35+Math.random()*.9;let a=this.cur.t.x+(Math.random()-.5)*this.cur.d*.75,o=this.cur.t.y+this.cur.d*(.08+Math.random()*.16),c=13+Math.random()*5,l=fn([16757322,16738890,9425151,16769162,13081599][Math.random()*5|0]),h=3.4+this.cur.d*.035;for(let u=0;u<90;u++){let d=Math.acos(2*Math.random()-1),p=Math.random()*6.283,g=this.fp[this.fi++%900];g.x=a,g.y=o,g.z=c;let x=h*(.85+Math.random()*.3);g.u=Math.sin(d)*Math.cos(p)*x,g.v=Math.cos(d)*x,g.w=Math.sin(d)*Math.sin(p)*x,g.l=g.m=1.2+Math.random()*.6,g.c=l}this.onBang&&this.onBang()}let i=this.fw.geometry.attributes.position,s=this.fw.geometry.attributes.color,r=0;this.fp.forEach((a,o)=>{if(a.l<=0){s.setXYZ(o,0,0,0);return}r=1,a.l-=e;let c=Math.exp(-e*1.5);a.u*=c,a.v=a.v*c-e*1.6,a.w*=c,a.x+=a.u*e,a.y+=a.v*e,a.z+=a.w*e;let l=Math.max(0,a.l/a.m)*1.7;i.setXYZ(o,a.x,a.y,a.z),s.setXYZ(o,a.c.r*l,a.c.g*l,a.c.b*l)}),this.fw.visible=!!r,r&&(i.needsUpdate=!0,s.needsUpdate=!0)}season(e,t){let i=hi(e),s=(Ll(e)-1+e.min/1440)/rr,r=[15771836,7319102,14704682,12166282],a=(i+1)%4,o=Bn(.82,1,s),c=t==null?1:Math.min(1,t*1.2),l=this._lf||(this._lf=fn(0));l.copy(fn(r[i])).lerp(fn(r[a]),o),i===0&&l.lerp(fn(r[1]),Bn(.4,.9,s)),lt.uLeaf.value.lerp(l,c);let h=i===3?Bn(0,.16,s)*(1-.55*Bn(.86,1,s)):i===0&&e.day>7?.45*(1-Bn(0,.12,s)):0,u=i===2?Bn(0,.3,s):i===3?1:i===0&&e.day>7?1-Bn(0,.2,s):0;lt.uSnow.value+=(h-lt.uSnow.value)*c,lt.uAut.value+=(u-lt.uAut.value)*c}sky2(e){let t=1-Math.exp(-e*.9),i=this.wet=_i(this.wet||0,this.wx==="rain"?1:this.wx==="snow"?.8:0,t),s=_i(this.seaK||0,this.wx==="sea"?1:0,t);if(Math.abs(s-(this.seaK||0))>1e-5&&(this.seaK=s,this.cl.forEach((a,o)=>{a.position.y=-15.5+o/(this.cl.length-1)*(7.4+s*3.4)+s*3.6})),!this.rn){let a=this.low?1100:2400,o=new Float32Array(a*6),c=new Float32Array(a*2),l=Wi(9);for(let u=0;u<a;u++){let d=l(),p=l(),g=l();o.set([d,p,g,d,p,g],u*6),c[u*2+1]=1}let h=new kt;h.setAttribute("position",new rt(o,3)),h.setAttribute("e",new rt(c,1)),this.rn=new Vo(h,new ot({transparent:!0,depthWrite:!1,uniforms:Object.assign({c:{value:new k},sp:{value:60},o:{value:0},sn:{value:0}},lt),vertexShader:"attribute float e; uniform float uT,sp,sn; uniform vec3 c; varying float a; void main(){ vec3 s=vec3(sp*1.3,sp*.8,34.); vec3 q=position*s; q.x+=sin(uT*1.2+position.z*40.)*.9*sn; q.y=mod(q.y-uT*(30.+position.x*8.)*mix(1.,.09,sn)-c.y,s.y)-s.y*.5; q.x=mod(q.x-c.x,s.x)-s.x*.5; vec3 w=vec3(c.x+q.x,c.y+q.y,q.z+6.); w+=mix(vec3(.10,1.,0.)*.9,vec3(.10,.12,0.),sn)*e; a=mix(1.-e*.8,1.6,sn); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",fragmentShader:"uniform float o,uNight; varying float a; void main(){ gl_FragColor=vec4(mix(vec3(.86,.91,.96),vec3(.45,.52,.7),uNight),a*o); }"})),this.rn.frustumCulled=!1,this.rn.renderOrder=30,this.s.add(this.rn)}this.rn.visible=i>.02;let r=this.rn.material.uniforms;r.o.value=i*.42,r.sn.value=this.wx==="snow"||this.wx!=="rain"&&r.sn.value>.5?1:0,r.c.value.copy(this.cur.t),r.sp.value=Math.max(26,this.cur.d*.8)}ray(e,t){let i=this.rc||(this.rc=new Na);return i.setFromCamera(new be(e,t),this.cam),i.ray}pick(e,t,i){let{origin:s,direction:r}=this.ray(e,t),a=[],o="",c=0;for(let l=5;l<420;l+=.12){let h=Math.floor((s.x+r.x*l)/je),u=Math.floor((s.y+r.y*l)/Mt),d=Math.floor((s.z+r.z*l)/ft);if(d<0)break;if(h<0||h>=Vi||u>=ys||d>=Gd)continue;if(u<0){if(ut(h,u,d))break;continue}let p=st(h,u,d),g=p===o&&!c?null:i.grid.get(p);if(g&&(g.t==="deck"||g.t==="bridge"||g.t==="field")){if(c=1,o=p,s.y+r.y*l-u*Mt<.32)return{air:a,hit:g,at:[h,u,d]};continue}if(c=0,p!==o){if(o=p,g)return{air:a,hit:g,at:[h,u,d]};if(ut(h,u,d))break;a.push([h,u,d])}}return{air:a,hit:null}}plane(e,t,i){let{origin:s,direction:r}=this.ray(e,t),a=(i-s.z)/r.z;return[s.x+r.x*a,s.y+r.y*a]}floorAt(e,t,i){let{origin:s,direction:r}=this.ray(e,t);if(Math.abs(r.y)<1e-4)return null;let a=(i-s.y)/r.y;return a>0?[s.x+r.x*a,s.z+r.z*a]:null}ghost(e,t){if(this.gh||(this.gh=new xi(new Bi(je-.1,Mt-.1,ft-.1),this.ghostM[0],12),this.gh.frustumCulled=!1,this.gh.renderOrder=40,this.s.add(this.gh)),this.gh.visible=!!e,!e)return;this.gh.material=this.ghostM[t?0:1],this.gh.count=e.length;let i=new Be;e.forEach((s,r)=>this.gh.setMatrixAt(r,i.makeTranslation((s[0]+.5)*je,(s[1]+.5)*Mt,(s[2]+.5)*ft))),this.gh.instanceMatrix.needsUpdate=!0}thumbs(){let e={},t=this.r,i=176,s=new xt(i,i,{samples:4,colorSpace:un}),r=new Er,a=new $t(24,1,1,100),o=new Pr(16773336,3.4),c=new Uint8Array(i*i*4);o.position.set(-6,9,10),r.add(o,new Dr(13623541,10127988,2.2));let l=lt.uNight.value;lt.uNight.value=0;let h=34,u=4,d=16;for(let p of Li){let g=hr(1,!0);g.rooms=[{id:1,t:p,x:h,y:d,z:u,n:1,cells:[st(h,d,u)],sup:0}],p==="bridge"&&(g.rooms[0].n=2,g.rooms[0].cells.push(st(h+1,d,u)));let x=p==="stair"?"deck":p==="lift"||p==="tower"?p:0;x&&g.rooms.push({id:2,t:x,x:h,y:d+1,z:u,n:1,cells:[st(h,d+1,u)],sup:0}),ur(g);let m=new Ln;for(let M of this.mesh(gl(g,d)))M.castShadow=M.receiveShadow=!1,m.add(M);if(x)for(let M of this.mesh(gl(g,d+1)))m.add(M);r.add(m);let f=(h+(p==="bridge"?1:.5))*je,v=d*Mt+(Py[p]??1.7),y=(u+.5)*ft,b=Iy[p]||17;a.position.set(f-b*.42,v+b*.24,y+b*.87),a.lookAt(f,v,y);let w=t.toneMapping;t.setRenderTarget(s),t.setClearColor(0,0),t.clear(),t.render(r,a),t.readRenderTargetPixels(s,0,0,i,i,c),t.setRenderTarget(null);let _=document.createElement("canvas");_.width=_.height=i;let T=_.getContext("2d"),E=T.createImageData(i,i);for(let M=0;M<i;M++)for(let S=0;S<i*4;S+=4){let C=(i-1-M)*i*4+S,I=M*i*4+S,U=c[C+3]/255;for(let F=0;F<3;F++)E.data[I+F]=255*Math.pow(Math.min(1,c[C+F]/255/(U||1)*1.05),1/1.12);E.data[I+3]=c[C+3]}T.putImageData(E,0,0),r.remove(m),e[p]=this.sign(p,_,r,s,c),m.traverse(M=>M.geometry&&M.geometry.dispose())}{let p=new $t(24,1,.1,50);for(let g of Rs){let x=new mt(this.dg[g][0],new gn({map:this.dg[g][0].userData.map,roughness:.85}));r.add(x),p.position.set(-1.1,1.2,3.1),p.lookAt(0,.48,0),e[g]=this.snap(r,p,s,i,c),r.remove(x)}}return lt.uNight.value=l,s.dispose(),e}sign(e,t,i,s,r){let a=Wm(e),o=t.width;if(!a)return t.toDataURL("image/webp",.9);let c=new $t(24,1,.1,50),l=new mt(Ja(a),new gn({vertexColors:!0,roughness:.62,side:vn}));l.rotation.y=e==="stage"||e==="shop"?-.12:-.32,i.add(l),c.position.set(0,2.15,5.1),c.lookAt(0,.76,0);let h=this.snapC(i,c,s,o,r);i.remove(l),l.geometry.dispose(),l.material.dispose();let u=document.createElement("canvas");u.width=u.height=o;let d=u.getContext("2d");d.globalAlpha=.92,d.drawImage(t,-o*.07,o*0,o*.78,o*.78),d.globalAlpha=1,d.shadowColor="rgba(40,24,14,.6)",d.shadowBlur=9;let p=o*.82;for(let g=0;g<2;g++)d.drawImage(h,o-p*.97,o-p*.93,p,p);return u.toDataURL("image/webp",.9)}snap(...e){return this.snapC(...e).toDataURL("image/webp",.9)}snapC(e,t,i,s,r){let a=this.r;a.setRenderTarget(i),a.setClearColor(0,0),a.clear(),a.render(e,t),a.readRenderTargetPixels(i,0,0,s,s,r),a.setRenderTarget(null);let o=document.createElement("canvas");o.width=o.height=s;let c=o.getContext("2d"),l=c.createImageData(s,s);for(let h=0;h<s;h++)l.data.set(r.subarray((s-1-h)*s*4,(s-h)*s*4),h*s*4);return c.putImageData(l,0,0),o}faces(){let e={},t=this.r,i=144,s=new xt(i,i,{samples:4,colorSpace:un}),r=new Er,a=new $t(20,1,.1,20),o=new Pr(16773336,2.6),c=new Uint8Array(i*i*4);o.position.set(-2,3,4),r.add(o,new Dr(14674165,11573888,2)),a.position.set(.25,.86,1.75),a.lookAt(0,.74,0);for(let l in this.folkG){let h=new mt(this.folkG[l],new gn({map:this.folkG[l].userData.map,roughness:.85}));r.add(h),t.setRenderTarget(s),t.setClearColor(0,0),t.clear(),t.render(r,a),t.readRenderTargetPixels(s,0,0,i,i,c),t.setRenderTarget(null),r.remove(h);let u=document.createElement("canvas");u.width=u.height=i;let d=u.getContext("2d"),p=d.createImageData(i,i);for(let g=0;g<i;g++)p.data.set(c.subarray((i-1-g)*i*4,(i-g)*i*4),g*i*4);d.putImageData(p,0,0),e[l]=u.toDataURL("image/webp",.9)}return s.dispose(),e}proj(e,t,i){let s=new k(e,t,i).project(this.cam);return[(s.x+1)/2,(1-s.y)/2,s.z]}},Py={deck:.4,stair:2,bridge:.4,lift:3,tower:3.2,field:.2,dock:1.5},Iy={deck:13,stair:19,shrine:20,stage:19,bridge:17,lift:27,tower:29,field:12,dock:21,school:18},zd=4400666,Ly={bamboo:4.2,pavilion:3.9,teabush:2.1,bridge:1.5,cave:4,kiln:3,quarry:3,nest:4.4,stele:3.6,beacon:4.6},Ny={pavilion:.3,kiln:-.4,cave:.3,quarry:-.3},Wi=n=>()=>{n=n+1831565813|0;let e=Math.imul(n^n>>>15,1|n);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296},Fy=async n=>new Response(new Blob([Zm(n)]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),Zm=n=>{let e=atob(n),t=new Uint8Array(e.length);for(let i=0;i<t.length;i++)t[i]=e.charCodeAt(i);return t.buffer};function Uy(n,e){e.flipY=!1,e.needsUpdate=!0;let[t,i]=new Uint32Array(n,0,2),s=new kt,r=8;return s.setAttribute("position",new rt(new Float32Array(n,r,t*3),3)),r+=t*12,s.setAttribute("uv",new rt(new Float32Array(n,r,t*2),2)),r+=t*8,s.setAttribute("normal",new rt(new Int8Array(n,r,t*4),4,!0)),r+=t*4,s.setIndex(new rt(new Uint16Array(n,r,i),1)),s.userData.map=e,s}var Xm=n=>n,Oy=n=>{let e=n.length,t=new Int8Array(e);for(let i=0;i<e;i++)t[i]=n[i]*127;return t},By=n=>{let e=n.length,t=new Uint16Array(e);for(let i=0;i<e;i++){let s=n[i]*65535;t[i]=s>65535?65535:s}return t};function ky(){let e=new Uint8Array(262144),t=Wi(3),i=[4,8,16,32,64].map(c=>[c,Float32Array.from({length:c*c},t)]),s=new Float32Array(256*256),r=9,a=-9;for(let c=0;c<256;c++)for(let l=0;l<256;l++){let h=0,u=.5;for(let[d,p]of i){let g=l/256*d,x=c/256*d,m=g|0,f=x|0,v=g-m,y=x-f,b=v*v*(3-2*v),w=y*y*(3-2*y),_=(T,E)=>p[T%d+E%d*d];h+=u*((_(m,f)*(1-b)+_(m+1,f)*b)*(1-w)+(_(m,f+1)*(1-b)+_(m+1,f+1)*b)*w),u*=.52}s[c*256+l]=h,r=Math.min(r,h),a=Math.max(a,h)}for(let c=0;c<256*256;c++){let l=(s[c]-r)/(a-r)*255;e[c*4]=e[c*4+1]=e[c*4+2]=l,e[c*4+3]=255}let o=new fs(e,256,256);return o.wrapS=o.wrapT=Ui,o.minFilter=zi,o.magFilter=At,o.generateMipmaps=!0,o.needsUpdate=!0,o}function Mu(){let n=document.createElement("canvas");n.width=n.height=128;let e=n.getContext("2d"),t=Wi(8);for(let s=0;s<26;s++){let r=t()*6.3,a=t()*30,o=64+Math.cos(r)*a,c=64+Math.sin(r)*a*.8,l=14+t()*20,h=e.createRadialGradient(o,c,0,o,c,l);h.addColorStop(0,"rgba(255,255,255,.2)"),h.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=h,e.fillRect(0,0,128,128)}let i=new qo(n);return i.colorSpace=un,i}function Ja(n,e){let t=[],i=[],s=[];for(let a of n.b){for(let o of a.p)t.push(o);for(let o of a.n)i.push(o);for(let o of a.c)s.push(o)}let r=new kt;return r.setAttribute("position",new rt(new Float32Array(t),3)),r.setAttribute("normal",new rt(new Float32Array(i),3)),r.setAttribute("color",new rt(new Float32Array(s),3)),r}function Hd(n,e,t,i,s,r,a,o,c,l,h=.34){for(let u=0;u<o;u++){let d=e()*6.283,p=Math.sqrt(e())*r,g=p/r,x=t+Math.cos(d)*p,m=s+Math.sin(d)*p,f=i+a*(1-g*g)*(.55+e()*.45),v=d+(e()-.5)*1.4,y=.35+e()*.7,b=h*(.7+e()*.6),w=Math.cos(v)*b*(1-y*.4),_=Math.sin(v)*b*(1-y*.4),T=b*y*.7,E=h*.24,M=-Math.sin(v)*E,S=Math.cos(v)*E,C=Math.cos(d)*g*.8,I=Math.sin(d)*g*.8,U=1,F=Math.hypot(C,U,I),O=[C/F,U/F,I/F],H=e()<.5?c:l,ne=.62+(f-i)/a*.5,G=[x+M,f,m+S],ee=[x-M,f,m-S],se=[x+w,f+T,m+_],xe=[x+w*.55+M*1.5,f+T*.7,m+_*.55+S*1.5],ke=[x+w*.55-M*1.5,f+T*.7,m+_*.55-S*1.5];n.sq(5,[G,xe,se,ke],[O,O,O,O],H,ne)}}function zy(n){let e=Wi(n),t=new On,i=[0,-.3,0],s=[.25,1,.15],r=[i];for(let o=0;o<7;o++)i=[i[0]+s[0]*.42,i[1]+s[1]*.42,i[2]+s[2]*.42],r.push(i),s=[s[0]*.6+(e()-.42)*.85,.75+e()*.3,s[2]*.6+(e()-.3)*.5];for(let o=0;o<7;o++)t.bar(0,r[o],r[o+1],.2-o*.02,.2-o*.02,5979434);let a=(o,c,l,h)=>{Hd(t,e,o,c,l,h,h*.42,Math.round(120*h),3103280,4684346,.26)};a(i[0],i[1]-.05,i[2],.95);for(let o=3;o<7;o++){let c=o*2.4+e(),l=.8+e()*.7,h=r[o],u=[h[0]+Math.cos(c)*l,h[1]+.1+e()*.2,h[2]+Math.sin(c)*l*.8+.25];t.bar(0,h,u,.08,.08,5979434),a(u[0],u[1]-.03,u[2],.55+e()*.35)}return Ja(t)}function Gy(n){let e=Wi(n),t=new On,i=[0,-.3,0],s=[.12,1,.1],r=[i];for(let o=0;o<5;o++)i=[i[0]+s[0]*.5,i[1]+s[1]*.46,i[2]+s[2]*.5],r.push(i),s=[s[0]*.5+(e()-.5)*.6,.85,s[2]*.5+(e()-.4)*.4];for(let o=0;o<5;o++)t.bar(0,r[o],r[o+1],.2-o*.025,.2-o*.025,4863014,[0,1,0],1,1);let a=(o,c,l,h)=>Hd(t,e,o,c,l,h,h*.95,Math.round(120*h),16777215,15263976,.24);a(i[0],i[1]-.3,i[2],.8);for(let o=2;o<5;o++)for(let c of[0,1]){let l=o*2.1+c*3.1+e(),h=.65+e()*.45,u=r[o],d=[u[0]+Math.cos(l)*h,u[1]+.3+e()*.25,u[2]+Math.sin(l)*h*.8+.1];t.bar(0,u,d,.07,.07,4863014,[0,1,0],1,1),a(d[0],d[1]-.25,d[2],.42+e()*.25)}return Ja(t)}function Hy(n){let e=Wi(n),t=new On;for(let i=0;i<5;i++)Hd(t,e,(e()-.5)*.9,e()*.2,(e()-.5)*.6,.38+e()*.2,.34+e()*.2,34,4615728,7771455,.2);return Ja(t)}function Vy(){let n=Wi(6),e=new On;for(let t=0;t<15;t++){let i=n()*6.3,s=n()*.22,r=Math.cos(i)*s,a=Math.sin(i)*s,o=.16+n()*.24,c=(n()-.5)*.25,l=(n()-.5)*.25,h=.028,u=[0,1,0],d=n()<.5?6258483:9083976;e.sq(5,[[r-h,0,a],[r+h,0,a],[r+c,o,a+l],[r+c,o,a+l]],[u,u,u,u],d)}return Ja(e)}var it=n=>document.getElementById(n),t1="yashang-v1",{W:wi,H:$s,D:Ms}=Ps,an=(n,e,t)=>Math.max(e,Math.min(t,n)),_u="\u96F6\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341",Ct=n=>n<=10?_u[n]:n<20?"\u5341"+_u[n-10]:n<100?_u[n/10|0]+"\u5341"+(n%10?_u[n%10]:""):String(n),zt=n=>Math.floor(n).toLocaleString("en-US"),n1=n=>"\xD7"+n.toFixed(2).replace(/0$/,"").replace(/\.0$/,""),bl=null,Qi={},D=null,Z=null,Pt={v:1,runs:{},opt:{snd:1,mus:1,tilt:1},seen:0},Me=null,er="shop",Dt=null,eo=null,ai=1,Oe=null,Wr=!1,Mn=[0,0],i1={},Au=!1,Ym=0,Qt=!0;try{let n=JSON.parse(localStorage.getItem(t1));n&&n.v===1&&(Pt=Object.assign(Pt,n,{opt:Object.assign(Pt.opt,n.opt)}))}catch{}var Wy=()=>JSON.parse(JSON.stringify(D,(n,e)=>n[0]==="_"?void 0:e)),oi=()=>{D&&!Qt&&(Pt.runs[D.free?"free":"main"]=Wy());try{localStorage.setItem(t1,JSON.stringify(Pt))}catch{}},wt=null,no,Qd,qy=n=>()=>(n=n*1664525+1013904223>>>0,n/4294967296);function tp(){if(wt){wt.state==="suspended"&&wt.resume().catch(()=>{});return}try{wt=new(window.AudioContext||window.webkitAudioContext),no=wt.createGain(),no.gain.value=.6,no.connect(wt.destination),Qd=wt.createBuffer(1,wt.sampleRate*2,wt.sampleRate);let n=Qd.getChannelData(0),e=0;for(let t=0;t<n.length;t++)e=e*.97+(Math.random()*2-1)*.2,n[t]=e;Xy(),setInterval(Qy,200)}catch{wt=null}}var qr,Ks;function Xy(){let n=wt.createBufferSource();n.buffer=Qd,n.loop=!0,Ks=wt.createBiquadFilter(),Ks.type="lowpass",Ks.frequency.value=500,qr=wt.createGain(),qr.gain.value=0,n.connect(Ks),Ks.connect(qr),qr.connect(no),n.start()}function Js(n,e,t=0,i=2.4){if(!wt)return;let s=wt.currentTime+t,r=440*2**((n-69)/12);for(let[a,o]of[[1,1],[2,.42],[3,.2],[4.01,.09]]){let c=wt.createOscillator(),l=wt.createGain();c.frequency.setValueAtTime(r*a*1.012,s),c.frequency.exponentialRampToValueAtTime(r*a,s+.06),l.gain.setValueAtTime(0,s),l.gain.linearRampToValueAtTime(e*o,s+.006),l.gain.exponentialRampToValueAtTime(4e-4,s+i/a),c.connect(l),l.connect(no),c.start(s),c.stop(s+i/a+.05)}}function yl(n,e,t=0){if(!wt||!Pt.opt.snd)return;let i=wt.currentTime+t,s=wt.createOscillator(),r=wt.createGain();s.type="triangle",s.frequency.setValueAtTime(n,i),s.frequency.exponentialRampToValueAtTime(n*.55,i+.09),r.gain.setValueAtTime(e,i),r.gain.exponentialRampToValueAtTime(5e-4,i+.14),s.connect(r),r.connect(no),s.start(i),s.stop(i+.16)}var nt={build:n=>{for(let e=0;e<3+n;e++)yl(320-e*26+Math.random()*40,.34,e*.085);Pt.opt.snd&&Js(62,.1,.3)},no:()=>yl(150,.3),pick:()=>yl(560,.16),coin:()=>{Pt.opt.snd&&(Js(86,.035,0,.5),Js(91,.03,.06,.6))},good:()=>{Pt.opt.snd&&[62,66,69,74].forEach((n,e)=>Js(n,.16,e*.11))},gone:()=>{yl(210,.3),yl(150,.3,.09)}},Km=0,Jm=0,ja=qy(77),wu=[50,57,62,64,66,69,71,74,76,78,81],Tu=5;function Qy(){if(!wt||document.hidden)return;if(D&&qr){qr.gain.setTargetAtTime(Pt.opt.snd?.1+Z.cur.d*.0011:0,wt.currentTime,.5);let e=D.wx==="rain"&&!Qt;Ks.type=e?"bandpass":"lowpass",e?(qr.gain.setTargetAtTime(Pt.opt.snd?.5:0,wt.currentTime,.5),Ks.frequency.setTargetAtTime(2600,wt.currentTime,.8)):Ks.frequency.setTargetAtTime(380+Math.sin(performance.now()/5200)*160,wt.currentTime,.8)}if(!Pt.opt.mus||wt.currentTime<Km)return;let n=Jm%16;n===0&&Js(wu[ja()<.5?0:1],.13,.02,4),(n%2===0||ja()<.22)&&ja()<.68&&(Tu=an(Tu+Math.round((ja()-.5)*5),2,wu.length-1),Js(wu[Tu],.06+ja()*.05,0,2.6),ja()<.13&&Js(wu[Math.max(0,Tu-2)],.05,.03,2.4)),Jm++,Km=wt.currentTime+(n===15?1.9:.37)}var Ot=(n,e)=>{for(let i of it("ts").children)if(i.textContent===n)return;let t=document.createElement("div");for(t.textContent=n,e&&(t.className=e),it("ts").append(t);it("ts").children.length>4;)it("ts").firstChild.remove();setTimeout(()=>t.remove(),4200)},En=(n,e)=>{n._h!==e&&(n._h=e,n.innerHTML=e)},bs=n=>!!n&&Rs.includes(n),so=n=>bs(n)?cn[n]:le[n],Pu=n=>bs(n)?kl(D,n):ei(D,n),Zd=n=>n==="deco"?Rs:Li.filter(e=>le[e].g===n),s1=n=>bs(n)?cn[n].c:ws(D,n,1,0),ro=new Set;function Zi(){if(!D)return;let n=`<div class="gp">${ea.map(([e,t])=>`<button data-gp="${e}" class="${er===e?"on":""} ${Zd(e).some(i=>ro.has(i))?"nw":""}">${t}</button>`).join("")}</div><div class="it">${Zd(er).map((e,t)=>{let i=so(e),s=Pu(e);return`<button data-t="${e}" class="${Me===e?"on":""} ${s?"":"lk"} ${ro.has(e)?"nw":""}" aria-label="${i.n}"><img src="${i1[e]}" alt="" draggable="false"><b>${i.n}</b>${D.free?"":s?`<i>${zt(s1(e))}</i>`:`<i>${i.land?`\u4E70\u4E0B${Lt[i.land].n}`:`\u4F4F\u6237${i.pop}\u4EBA`}</i>`}</button>`}).join("")}</div>`;En(it("bar"),n)}var Rn="";function Zy(){let n=Math.floor(D.min/60)%24,e=Math.floor(D.min%60/10)*10,t=[D.day,n,e,D.money|0,D.rep|0,D.today.inc,D.today.guests,D.staff.length,ai,D.rooms.length,D.offer,D.land.length,D.guests.length].join();t!==Rn&&(Rn=t,it("dy").textContent=`\u7B2C${Ct(D.day)}\u5929`,it("tm").textContent=`${Ai[hi(D)].n}\u5B63 ${n}:${String(e).padStart(2,"0")} ${ci(D).n}`,it("mo").textContent=D.free?"\u4E0D\u9650":zt(D.money),it("re").textContent=Math.round(D.rep),it("pp").textContent=D.free?"":D.staff.length,it("td").textContent=`\u4ECA\u65E5\u63A5\u5F85 ${D.today.guests} \u4F4D\u5BA2\u4EBA\uFF0C\u6536\u5165 ${zt(D.today.inc)} \u6587${D.nx?`\uFF0C\u660E\u65E5${D.nx==="sun"?"\u6674":"\u6709"+_s[D.nx].n}`:""}`,document.querySelectorAll("[data-sp]").forEach(i=>i.classList.toggle("on",+i.dataset.sp===ai)),document.querySelectorAll("#bar [data-t]").forEach(i=>i.classList.toggle("dim",!D.free&&Pu(i.dataset.t)&&D.money<s1(i.dataset.t))),Jy())}function Yy(){let n=Li.filter(e=>le[e].pop>D.top).sort((e,t)=>le[e].pop-le[t].pop);return n.length?[le[n[0]].pop,n.filter(e=>le[e].pop===le[n[0]].pop).map(e=>le[e].n).join("\u3001")]:null}function Ky(){if(D.free)return"";let n=r=>D.rooms.some(a=>a.t===r),e=mr(D)-D.staff.length,t=D.staff.filter(r=>!r.r).length,i=D.rooms.some(r=>mn(D,r)==="staff");if(!D.rooms.some(r=>le[r.t].need))return"\u5148\u76D6\u4E00\u95F4\u8336\u697C\u6216\u9762\u9986\uFF0C\u4E0A\u5C71\u7684\u5BA2\u4EBA\u624D\u6709\u5730\u65B9\u82B1\u94B1";if(i&&e<=0)return"\u6709\u5E97\u94FA\u7F3A\u4EBA\u624B\uFF0C\u518D\u76D6\u4E00\u95F4\u6C11\u5C45\uFF0C\u5C31\u4F1A\u6709\u4EBA\u642C\u6765\u5E72\u6D3B";if(D.top<14&&e<=0&&!t&&!D.rooms.some(r=>r.t==="home"&&r.wip>0))return"\u5E8A\u4F4D\u4F4F\u6EE1\u4E86\uFF0C\u518D\u76D6\u4E00\u95F4\u6C11\u5C45\uFF0C\u4F1A\u6709\u66F4\u591A\u4EBA\u642C\u6765";if(D.top>=5&&D.top<16&&!n("shop"))return"\u6742\u8D27\u94FA\u5DF2\u7ECF\u5F00\u653E\uFF0C\u6328\u7740\u522B\u7684\u5E97\u94FA\u6536\u5165\u66F4\u9AD8";let s=Object.entries(D.missY).map(([r,a])=>{let o=Object.entries(a).sort((c,l)=>l[1]-c[1])[0];return[r,o[0],o[1]]}).sort((r,a)=>a[2]-r[2])[0];if(s&&s[2]>Math.max(5,(D.hist.at(-1)||{g:0}).g*.14)){let r=Pl.find(o=>le[o].need===s[0]);return s[1]==="jam"?"\u6628\u5929\u540A\u7BEE\u6392\u961F\u592A\u4E45\uFF0C\u6709\u5BA2\u4EBA\u4E0D\u9AD8\u5174\uFF0C\u53EF\u4EE5\u518D\u4FEE\u4E00\u53E3\u4E95":r&&!ei(D,r)?"":{none:`\u6628\u5929\u4E0D\u5C11\u5BA2\u4EBA${Il[s[0]]}\uFF0C\u5C71\u4E0A\u8FD8\u6CA1\u6709${r?le[r].n:""}`,full:`\u6628\u5929${r?le[r].n:""}\u5BA2\u6EE1\uFF0C\u4E0D\u5C11\u5BA2\u4EBA\u6CA1\u7B49\u5230\u4F4D\u7F6E`,dear:`\u6628\u5929\u4E0D\u5C11\u5BA2\u4EBA\u5ACC${r?le[r].n:""}\u592A\u8D35`,far:`\u6628\u5929\u4E0D\u5C11\u5BA2\u4EBA\u8D70\u4E0D\u52A8\u4E86\uFF0C\u6CA1\u80FD\u5230${r?le[r].n:""}`,shut:`\u6628\u5929${r?le[r].n:""}\u6CA1\u6709\u5F00\u95E8\uFF0C\u5BA2\u4EBA\u767D\u8DD1\u4E86\u4E00\u8D9F`}[s[1]]||""}return""}function Jy(){let n=it("goal");if(n.hidden=D.free,D.free)return;let e=Yy(),t=Zu(D),i=Si[t+1],s=Ky(),r=e?e[0]:i?i[0]:0,a=Math.max(0,...Li.map(o=>le[o].pop||0).filter(o=>o<=D.top));En(n,`<p><b class="sz">${Si[t][1]}</b><span>\u4F4F\u6237 ${D.staff.length} / \u5E8A\u4F4D ${mr(D)}</span></p>${r?`<div class="mt"><u style="width:${an((D.top-a)/Math.max(1,r-a)*100,2,100)}%"></u></div><p class="mu">${e?`\u4F4F\u6237\u5230 ${e[0]} \u4EBA\u65F6\u5F00\u653E${e[1]}`:`\u4F4F\u6237\u5230 ${i[0]} \u4EBA\u65F6\u6210\u4E3A\u300C${i[1]}\u300D`}</p>`:""}${s?`<p class="tu">${s}</p>`:""}`),it("of").hidden=!D.offer}var Iu=0;it("card").addEventListener("pointerdown",()=>{Iu=1});addEventListener("pointerup",()=>setTimeout(()=>{Iu=0},60));addEventListener("pointercancel",()=>{Iu=0});var Vd={};function jy(n){let e=n.id+":"+D.nid+":"+D.rooms.length+D.land.length;Vd.k!==e&&(Vd={k:e,p:Ol(D,n)});let t=Vd.p;return t&&t.ok?`<button class="go" data-a="link">\u81EA\u52A8\u4FEE\u8DEF${D.free?"":`\uFF0C${zt(t.c)} \u6587`}</button>`:"<p>\u9644\u8FD1\u6CA1\u6709\u5408\u9002\u7684\u4F4D\u7F6E\uFF0C\u8BF7\u624B\u52A8\u4FEE\u5EFA\u697C\u68AF\u548C\u6728\u53F0\u3002</p>"}var _l=n=>n.length?`<ul>${n.map(([e,t])=>`<li class="${t>=1?"up":"dn"}"><span>${e}</span><b>${n1(t)}</b></li>`).join("")}</ul>`:"",$y={tea:"\u6B63\u5728\u8336\u697C\u559D\u8336\u3002",food:"\u6B63\u5728\u9762\u9986\u5403\u996D\u3002",shop:"\u6B63\u5728\u6742\u8D27\u94FA\u6311\u9009\u4E1C\u897F\u3002",inn:"\u6B63\u5728\u5BA2\u623F\u4F11\u606F\u3002",bath:"\u6B63\u5728\u6C64\u6C60\u6CE1\u6C64\u3002",stage:"\u6B63\u5728\u542C\u620F\u3002",shrine:"\u6B63\u5728\u4E0A\u9999\u3002",school:"\u6B63\u5728\u4E66\u9662\u8BFB\u4E66\u3002",tower:"\u6B63\u5728\u5854\u4E0A\u770B\u98CE\u666F\u3002"},np=["waiter","lady","scholar","porter"],ip=n=>"\u25CF".repeat(n)+"\u25CB".repeat(5-n);function sp(n){let e=D.byId.get(n.r);return e?`\u5728${le[e.t].n}\u5E72\u6D3B\uFF0C\u7B2C${Ct(e.y+1)}\u5C42`:n.hold?"\u4F11\u606F":"\u7A7A\u95F2"}function dn(){let n=it("card");if(!Oe){n.hidden=!0;return}n.hidden=!1;let e='<button data-a="x">\u5173\u95ED</button>';if(Oe.l){let v=Oe.l,y=Lt[v],b=sa(D,v),w=D.land.includes(v),_=ia(D,v);En(n,`<h3>${y.n}</h3><p>${y.d}</p>${y.g?`<dl><dt>\u4E70\u4E0B\u4EE5\u540E</dt><dd class="hi2">${y.g}</dd></dl>`:""}${w?'<p class="mu">\u8FD9\u7247\u5C71\u5D16\u5DF2\u7ECF\u662F\u4F60\u7684\u4E86\u3002</p>':_?`<button class="${D.money<b?"off":"go"}" data-land="${v}">\u4E70\u4E0B\u8FD9\u7247\u5C71\u5D16\uFF0C${zt(b)} \u6587</button>`:'<p class="mu">\u5148\u4E70\u4E0B\u65C1\u8FB9\u7684\u5C71\u5D16\uFF0C\u624D\u80FD\u8FC7\u5230\u8FD9\u91CC\u6765\u3002</p>'}${e}`);return}if(Oe.g){let v=Oe.g;if(!D.guests.includes(v)){Oe=null,n.hidden=!0;return}if(v.star){let _=li[v.star];En(n,`<div class="wh"><img src="${Qi[_.m]}" alt=""><h3>${_.n}<small>${_.job}</small></h3></div><p>${_.g}\u3002</p><p class="mu">\u5DF2\u7ECF\u5728\u9547\u4E0A\u4F4F\u4E0B\uFF0C\u8FD9\u4F1A\u513F\u6B63\u5728\u56DB\u5904\u95F2\u901B\u3002</p>${e}`);return}if(v.rs){let _=D.staff.find(T=>T.id===v.rs);_?(Oe={s:_},dn()):(Oe=null,n.hidden=!0);return}let y=Ts[v.f],b=v.in>0&&D.byId.get(v.in),w=Object.keys(v.need).map(_=>Il[_]);En(n,`<div class="wh"><img src="${Qi[Z.who(v)]}" alt=""><h3>${y.n}</h3></div><p>${b?$y[b.t]:v.qw>0?"\u6B63\u5728\u7B49\u540A\u7BEE\u3002":v.out?"\u6E38\u89C8\u7ED3\u675F\uFF0C\u6B63\u5728\u4E0B\u5C71\u3002":w.length?w.join("\uFF0C")+"\u3002":"\u6B63\u5728\u6E38\u89C8\u3002"}</p><dl>${v.co>1?`<dt>\u540C\u884C</dt><dd>\u4E00\u884C${Ct(v.co)}\u4EBA</dd>`:""}<dt>\u5269\u4F59\u91D1\u94B1</dt><dd>${zt(v.purse*(v.co||1))} \u6587</dd><dt>\u5DF2\u82B1\u8D39</dt><dd>${zt(v.spent*(v.co||1))} \u6587</dd><dt>\u4F53\u529B</dt><dd><i class="mt"><u style="width:${an(v.st/y.st*100,0,100)}%"></u></i></dd></dl>${e}`);return}if(Oe.k){let v=Oe.k,y={tea:"\u8336\u697C",rice:"\u9762\u9986",ware:"\u6742\u8D27\u94FA",wood:"\u6C64\u6C60"}[v],b=D.mk[v],w=lr(D,v),_=D.rooms.filter(T=>(T.t==="field"||T.t==="craft")&&or(T)===v&&!mn(D,T)).reduce((T,E)=>T+bo(D,E),0);En(n,`<h3>${gr[v]}<small>${y}\u7528</small></h3><dl><dt>\u5B58\u8D27</dt><dd>${Math.floor(D.stock[v])} \u4EFD</dd><dt>\u6628\u65E5\u7528\u6389</dt><dd>${Math.round(D.use0[v]||0)} \u4EFD</dd><dt>\u81EA\u5BB6\u6BCF\u65E5\u51FA\u4EA7</dt><dd>${_} \u4EFD</dd><dt>\u4ECA\u65E5\u884C\u60C5</dt><dd class="${b<.85?"lo":b>1.2?"hi":""}">\u6BCF\u4EFD ${w} \u6587</dd></dl><p class="mu">\u6BCF\u5929\u65E9\u4E0A\u6309\u7528\u91CF\u81EA\u52A8\u8865\u8D27\uFF0C\u81EA\u5BB6\u51FA\u4EA7\u7684\u5148\u7528\uFF0C\u7528\u4E0D\u5B8C\u7684\u4F1A\u5356\u6389\u3002</p><button data-buy="${v}">\u73B0\u5728\u591A\u4E70\u4E8C\u5341\u4EFD\uFF0C${zt(w*20)} \u6587</button>${e}`);return}if(Oe.s){let v=Oe.s;if(!D.staff.includes(v)){Oe=null,n.hidden=!0;return}let y=D.byId.get(v.h);En(n,`<div class="wh"><img src="${Qi[np[v.m]]}" alt=""><h3>${v.n}</h3></div><p>\u7B2C${Ct(v.d)}\u5929\u4E0A\u5C71\uFF0C${sp(v)}\u3002</p><dl><dt>\u64C5\u957F</dt><dd>${le[v.k].n}</dd><dt>\u624B\u827A</dt><dd>${ip(v.lv)}</dd><dt>\u6027\u683C</dt><dd>${ra[v.tr][0]}\uFF0C${ra[v.tr][1]}</dd><dt>\u4F4F\u5904</dt><dd>${y?`\u7B2C${Ct(y.y+1)}\u5C42`:"\u8FD8\u6CA1\u6709\u5E8A\u4F4D"}</dd><dt>\u6BCF\u65E5\u5DE5\u94B1</dt><dd>${Hl(v)} \u6587</dd></dl><p class="mu">\u6309\u4F4F\u4F4F\u6237\uFF0C\u53EF\u4EE5\u628A\u4EBA\u62D6\u5230\u522B\u7684\u5E97\u91CC\u3002</p>${e}`);return}let t=Oe,i=le[t.t];if(!D.byId.has(t.id)){Oe=null,n.hidden=!0;return}let s=`<div class="rw"><button data-a="del">\u62C6\u9664${D.free?"":`\uFF0C\u9000\u8FD8 ${zt(t.paid*.7)} \u6587`}</button>${e}</div>`;if(i.open){let v=bl&&t.cells.includes(bl)?bl:t.cells[0],y=D.deco[v];En(n,`<h3>${i.n}<small>\u7B2C${Ct(t.y+1)}\u5C42</small></h3><p>${y?`\u8FD9\u91CC\u6446\u7740${cn[y].n}\u3002${cn[y].d}`:i.d}</p>${y?'<button data-a="undeco">\u79FB\u8D70\u88C5\u9970</button>':""}${s}`);return}let r=In(D,t),a=Pi(D,t),o=pr(D,t),c=`<h3>${i.n}<small>\u7B2C${Ct(t.y+1)}\u5C42${t.t==="tower"?"":`\uFF0C${Ct(t.n)}\u95F4`}${(t.lv||1)>1?`\uFF0C${Ct(t.lv)}\u7B49`:""}</small></h3>${a||t.t==="tower"&&Vn(D,t)!==t?"":`<p class="warn">\u5BA2\u4EBA\u65E0\u6CD5\u5230\u8FBE\u8FD9\u91CC\u3002</p>${jy(t)}`}${o?`<p class="tn">${Ei[o.k].n}</p>`:""}`,l=Yl(D,t),h=rf(t)&&(t.lv||1)<3?`<button data-a="up" class="${l?"off":"go"}">${l&&l!=="\u91D1\u94B1\u4E0D\u8DB3"?l:`\u5347\u4E3A${Ct((t.lv||1)+1)}\u7B49${D.free?"":`\uFF0C${zt(_o(D,t))} \u6587`}`}</button>`:"",u=ti(D,t),d=es(t),p=d&&!D.free?`<div class="cw"><span>${u.length?u.map(v=>`${v.n}<i>${le[v.k].n}${Ct(v.lv)}\u7EA7</i>`).join(""):"\u6CA1\u6709\u4F19\u8BA1"}${u.length<d?`<i class="warn">\u8FD8\u5DEE${Ct(d-u.length)}\u4EBA</i>`:""}</span><button data-a="crew">\u6362\u4EBA</button></div>`:"";if(t.wip>0){En(n,`${c}<p>\u5DE5\u5320\u6B63\u5728\u65BD\u5DE5\uFF0C\u8FD8\u8981${Ct(Math.max(1,Math.ceil(t.wip/60)))}\u4E2A\u65F6\u8FB0\u5DE6\u53F3\u3002</p>${s}`);return}if(t.t==="home"){let v=D.staff.filter(y=>y.h===t.id);En(n,`${c}<p>${D.free?i.d:v.length?`\u4F4F\u7740${v.map(y=>y.n).join("\u3001")}\u3002`:"\u8FD8\u6CA1\u6709\u4EBA\u4F4F\u8FDB\u6765\u3002"}</p>${D.free?"":`<div class="pr"><span>\u6BCF\u4F4D\u4F4F\u6237\u623F\u79DF</span><b>${ql(D,t)} \u6587</b></div>`}${_l([...(t.lv||1)>1?[["\u623F\u5C4B\u7B49\u7EA7",[1,1,1.5,2.2][t.lv]]]:[],...D.free?[]:[[`\u9644\u8FD1${Ct(Mo(D,t))}\u79CD\u5E97`,1+Mo(D,t)*.12]],...r.list])}<p class="mu">${D.free?"":`\u53EF\u4EE5\u4F4F${Ct(Yr(D,t))}\u4EBA\uFF0C\u5347\u7EA7\u540E\u80FD\u4F4F\u66F4\u591A\u3002`}</p>${h}${s}`);return}if(t.t==="field"||t.t==="craft"){let v=D.rcs.filter(y=>ln[y].t===t.t);En(n,`${c}${mn(D,t)==="staff"?'<p class="warn">\u6CA1\u6709\u4EBA\u624B\uFF0C\u6682\u65F6\u6CA1\u6709\u51FA\u4EA7\u3002</p>':""}<div class="pr"><span>\u6BCF\u65E5\u51FA\u4EA7</span><b>${bo(D,t)} \u4EFD${gr[or(t)]}</b></div>${_l([...t.t==="field"?[[Ai[hi(D)].n+"\u5B63",Ai[hi(D)].y]]:[],...r.list])}<div class="sg">${v.map(y=>`<button data-rc="${y}" class="${Ql(t)===y?"on":""}">${ln[y].n}</button>`).join("")}</div>${p}${h}${s}`);return}if(t.t==="dock"){En(n,`${c}<p>${mn(D,t)==="staff"?'<span class="warn">\u6CA1\u6709\u4EBA\u624B\uFF0C\u8239\u65E0\u6CD5\u9760\u5CB8\u3002</span>':`\u4E0B\u4E00\u8D9F\u4E91\u821F\u5927\u7EA6${(t.bt||0)>60?"\u4E24\u4E2A":"\u4E00\u4E2A"}\u65F6\u8FB0\u540E\u9760\u5CB8\uFF0C\u7801\u5934\u4E0A\u5DF2\u7ECF\u6709${Ct(Math.floor(t.q||0))}\u4F4D\u5BA2\u4EBA\u7684\u8239\u4F4D\u3002`}</p>${p}${s}`);return}if(t.t==="tower"&&Vn(D,t)!==t){Oe=Vn(D,t),dn();return}let g=D.guests.filter(v=>v.in===t.id).length,x=mn(D,t),m=D.rcs.filter(v=>ln[v].t===t.t),f={staff:"\u6CA1\u6709\u4F19\u8BA1\uFF0C\u65E0\u6CD5\u5F00\u95E8\u3002",stock:`${gr[Ii[t.t]]}\u7528\u5B8C\u4E86\uFF0C\u65E0\u6CD5\u5F00\u95E8\u3002`,shut:`\u6B63\u5728\u4FEE\u7F2E\uFF0C\u7B2C${Ct(t.shut||0)}\u5929\u91CD\u65B0\u5F00\u95E8\u3002`};En(n,`${c}${x?`<p class="warn">${f[x]}</p>${x==="stock"?`<button class="go" data-gd="${Ii[t.t]}">\u53BB\u8FDB\u8D27</button>`:""}`:""}${t.t==="tower"?`<p>\u4E00\u5171${Ct(Wn(D,t))}\u5C42\uFF0C\u5728\u5854\u9876\u8FD8\u80FD\u7EE7\u7EED\u5F80\u4E0A\u52A0\u3002</p>`:""}<div class="pr"><span>\u6BCF\u4F4D\u5BA2\u4EBA</span><b>${zt(Jr(D,t))} \u6587</b><em>\u57FA\u7840\u4EF7 ${i.p}</em></div>${_l([...Zl(D,t),...r.list])}${D.free?"":`<div class="sg">${fo.map((v,y)=>`<button data-pr="${y}" class="${(t.pr??1)===y?"on":""}">${v[0]}</button>`).join("")}</div>${m.length>1?`<div class="sg">${m.map(v=>`<button data-rc="${v}" class="${Ql(t)===v?"on":""}">${ln[v].n}</button>`).join("")}</div>`:""}${p}${h}`}<dl><dt>\u5F53\u524D\u5BA2\u4EBA</dt><dd>${g} / ${jr(D,t)} \u4F4D</dd><dt>\u4ECA\u65E5\u6536\u5165</dt><dd>${zt(t.last||0)} \u6587</dd><dt>\u6628\u65E5\u6536\u5165</dt><dd>${zt(t.yes||0)} \u6587</dd></dl>${s}`)}var Vr="sum",e5={thirst:"\u559D\u8336",hunger:"\u5403\u996D",fun:"\u901B\u5E97",opera:"\u542C\u620F",sleep:"\u8FC7\u591C",bath:"\u6CE1\u6C64",pray:"\u4E0A\u9999",learn:"\u8BFB\u4E66",climb:"\u767B\u9AD8",lift:"\u5750\u540A\u7BEE"},t5={none:"\u8FD8\u6CA1\u6709\u8FD9\u79CD\u5E97",shut:"\u5E97\u6CA1\u6709\u5F00\u95E8",dear:"\u4EF7\u683C\u592A\u8D35",full:"\u5BA2\u6EE1",far:"\u8D70\u4E0D\u52A8\u4E86",jam:"\u6392\u961F\u592A\u4E45"},jm=(n,e)=>{let t=n.length,i=Math.max(1,...n),s=a=>t<2?300:a/(t-1)*292+4,r=a=>64-a/i*54;return`<svg viewBox="0 0 300 70" class="ch"><path d="M${n.map((a,o)=>s(o).toFixed(1)+" "+r(a).toFixed(1)).join("L")}L${s(t-1).toFixed(1)} 66L4 66Z" fill="${e}" opacity=".16"/><path d="M${n.map((a,o)=>s(o).toFixed(1)+" "+r(a).toFixed(1)).join("L")}" fill="none" stroke="${e}" stroke-width="2.5" stroke-linejoin="round"/></svg>`};function Tl(n){n&&(Vr=n);let e="";if(Vr==="sum"){let t=D.hist.at(-1),i=D.led,s=(o,c)=>c+o.rent+o.sell-o.wage-o.buy-o.build,r=(o,c,l)=>`<tr><td>${o}</td><td>${zt(c)}</td><td>${l==null?"":zt(l)}</td></tr>`,a=Object.entries(D.missY).map(([o,c])=>[o,Object.entries(c).sort((l,h)=>h[1]-l[1])[0],Object.values(c).reduce((l,h)=>l+h,0)]).sort((o,c)=>c[2]-o[2]).slice(0,5);e=`<div class="kp"><div><small>\u4F4F\u6237</small><b>${D.staff.length}</b></div><div><small>\u6BCF\u65E5\u5BA2\u4EBA</small><b>${t?t.g:0}</b></div><div><small>\u53E3\u7891</small><b>${Math.round(D.rep)}</b></div><div><small>\u623F\u5C4B</small><b>${D.rooms.reduce((o,c)=>o+(le[c.t].open?0:c.n),0)}</b></div></div>${D.hist.length>2?`<div class="c2"><div><small>\u4F4F\u6237\u53D8\u5316</small>${jm(D.hist.map(o=>o.p),"#3d6b55")}</div><div><small>\u6BCF\u65E5\u6536\u5165</small>${jm(D.hist.map(o=>o.inc),"#b8392b")}</div></div>`:""}<table><tr><th></th><th>\u4ECA\u65E5</th><th>\u6628\u65E5</th></tr>${r("\u5E97\u94FA\u6536\u5165",D.today.inc,t&&t.inc)}${r("\u623F\u79DF",i.rent,t&&t.rent)}${r("\u5356\u51FA\u7684\u51FA\u4EA7",i.sell,t&&t.sell)}${r("\u5DE5\u94B1\u548C\u4FEE\u7F2E",i.wage,t&&t.wage)}${r("\u8FDB\u8D27",i.buy,t&&t.buy)}${r("\u5EFA\u9020",i.build,t&&t.build)}${r("\u7ED3\u4F59",s(i,D.today.inc),t&&s(t,t.inc))}</table><h4>\u6628\u65E5\u6CA1\u6709\u505A\u6210\u7684\u751F\u610F</h4>${a.length?`<ul class="rq">${a.map(([o,c,l])=>`<li><span>\u60F3${e5[o]}\u7684\u5BA2\u4EBA ${l} \u4F4D</span><b>\u591A\u56E0${t5[c[0]]}</b></li>`).join("")}</ul>`:'<p class="mu">\u8FD8\u6CA1\u6709\u8BB0\u5F55\u3002</p>'}${D.plans.length?`<h4>\u7528\u8FC7\u7684\u56FE\u7EB8</h4><p>${D.plans.map(o=>Ki[o].n).join("\u3001")}</p>`:""}`}if(Vr==="town"){let t=new Set($i(D).map(i=>i.k));e=`<p>\u51E0\u79CD\u623F\u5B50\u51D1\u5230\u4E00\u8D77\uFF0C\u4F1A\u6E10\u6E10\u805A\u6210\u70ED\u95F9\u7684\u8857\u574A\u3002\u91CC\u9762\u7684\u5E97\u94FA\u4EF7\u683C\u63D0\u9AD8\u4E8C\u6210\uFF0C\u6765\u5C71\u4E0A\u7684\u5BA2\u4EBA\u4E5F\u66F4\u591A\u3002</p><div class="tg">${Object.entries(Ei).map(([i,s])=>D.town.includes(i)?`<button data-tw="${i}" class="${t.has(i)?"ok":""}"><b>${s.n}</b><span>${s.d}</span><i>${t.has(i)?"\u53BB\u770B\u770B":"\u5DF2\u7ECF\u6563\u4E86"}</i></button>`:`<div><b>\u5C1A\u672A\u51FA\u73B0</b><span>${s.h}</span></div>`).join("")}</div>`}if(Vr==="star"&&(e=`<p>\u9547\u5B50\u6709\u4E86\u540D\u58F0\uFF0C\u5C31\u4F1A\u6709\u4EBA\u81EA\u5DF1\u627E\u4E0A\u95E8\u6765\u4F4F\u4E0B\u3002</p><div class="pp">${Object.entries(li).map(([t,i])=>D.stars.includes(t)?`<div><img src="${Qi[i.m]}" alt=""><span><b>${i.n}</b><i>${i.job}\uFF0C\u5DF2\u7ECF\u4F4F\u4E0B</i><i>${i.g}</i></span></div>`:`<div class="un"><img src="${Qi[i.m]}" alt=""><span><b>${i.job}</b><i>${i.h}</i></span></div>`).join("")}</div>`),Vr==="staff"){let t=D.staff.slice().sort((i,s)=>s.lv-i.lv||i.id-s.id);e=`<p>\u4F4F\u7740 ${D.staff.length} \u4EBA\uFF0C\u5171\u6709 ${mr(D)} \u4E2A\u5E8A\u4F4D\uFF0C${D.staff.filter(i=>!i.r).length} \u4EBA\u7A7A\u95F2\u3002\u6709\u7A7A\u5E8A\u4F4D\u65F6\uFF0C\u6BCF\u5929\u65E9\u4E0A\u90FD\u4F1A\u6709\u4EBA\u642C\u6765\uFF0C\u7F3A\u4EBA\u7684\u5E97\u4F1A\u81EA\u52A8\u5B89\u6392\u3002</p><div class="pp">${t.slice(0,80).map(i=>`<div><img src="${Qi[np[i.m]]}" alt=""><span><b>${i.n}</b><i>${le[i.k].n} ${ip(i.lv)}</i><i>${ra[i.tr][0]}\uFF0C${sp(i)}</i></span></div>`).join("")}</div>${t.length>80?`<p class="mu">\u53E6\u5916\u8FD8\u6709 ${t.length-80} \u4EBA\u3002</p>`:""}`}Vr==="land"&&(e=`<p>\u5C71\u5D16\u60F3\u5148\u4E70\u54EA\u4E00\u7247\u90FD\u53EF\u4EE5\uFF0C\u53EA\u8981\u6328\u7740\u5DF2\u7ECF\u4E70\u4E0B\u7684\u5730\u65B9\u3002</p><div class="lm">${As.map(t=>{let[i,s,r,a]=Lt[t].b,o=D.land.includes(t),c=ia(D,t);return`<button data-lk="${t}" class="${o?"ok":c?"can":""}" style="left:${i/Nt*100}%;width:${(s-i+1)/Nt*100}%;bottom:${r/Jt*100}%;height:${(a-r+1)/Jt*100}%"><b>${Lt[t].n}</b>${o?"":`<i>${zt(sa(D,t))}</i>`}</button>`}).join("")}</div><p class="mu">\u70B9\u51FB\u4E00\u7247\u5C71\u5D16\uFF0C\u53EF\u4EE5\u8FC7\u53BB\u770B\u770B\u3002</p>`),An(`<div class="tb">${[["sum","\u8D26\u76EE"],["land","\u5C71\u5D16"],["town","\u8857\u574A"],["star","\u6765\u5BA2"],["staff","\u4F4F\u6237"]].map(([t,i])=>`<button data-tab="${t}" class="${Vr===t?"on":""}">${i}</button>`).join("")}</div>${e}<button data-a="shut">\u5173\u95ED</button>`,"wide")}function r1(){let n=Oe,e=D.staff.slice().sort((t,i)=>(i.r===n.id)-(t.r===n.id)||(i.k===n.t)-(t.k===n.t)||i.lv-t.lv).slice(0,40);An(`<h2>${le[n.t].n}\u7684\u4EBA\u624B</h2><p>\u9700\u8981${Ct(es(n))}\u4F4D\u4F19\u8BA1\u3002\u64C5\u957F${le[n.t].n}\u7684\u4F19\u8BA1\u80FD\u8BA9\u6536\u5165\u66F4\u9AD8\u3002</p><div class="pp">${e.map(t=>`<div><img src="${Qi[np[t.m]]}" alt=""><span><b>${t.n}</b><i>${le[t.k].n} ${ip(t.lv)}</i><i>${sp(t)}</i></span>${t.r===n.id?`<button data-asg="${t.id},0">\u64A4\u4E0B</button>`:`<button class="main" data-asg="${t.id},1">\u6D3E\u6765\u8FD9\u91CC</button>`}</div>`).join("")}</div><button data-a="shut">\u5B8C\u6210</button>`,"wide")}function a1(){let n=$n[D.ask];n&&An(`<div class="wh"><img src="${Qi[n.w]}" alt=""><h2>${n.n}</h2></div><p>${n.d}</p><div class="pl">${n.o.map((e,t)=>`<button data-ans="${t}"><b>${e[0]}</b>${e[3]?`<small>${e[3]<0?"\u82B1\u8D39":"\u5F97\u5230"} ${zt(Math.round(Jl(D)*Math.abs(e[3])))} \u6587</small>`:""}</button>`).join("")}</div>`)}var Ru=[];var Yd=(n,e,t="\u7EE7\u7EED",i)=>Ru.push(()=>An(`${i?`<div class="wh"><img src="${i}" alt=""><h2>${n}</h2></div>`:`<h2>${n}</h2>`}${e}<button class="main" data-a="shut">${t}</button>`));function o1(){Qt||Wr||!it("md").hidden||!D||Me||Ru.length&&Ru.shift()()}var Su=(n,e,t,i)=>{let s=it(i?"dawn":"ban");s.innerHTML=`${n}${e?`<small>${e}</small>`:""}${t?`<small class="wx">${t}</small>`:""}`,s.className="",s.offsetWidth,s.className="go"};function wl(n,e){let t=it("tip");if(!n){t.hidden=!0;return}let i=so(Me),s;if(bs(Me))s=`<b>${i.n}</b>${D.free?"":`<span>${i.c} \u6587</span>`}${e.ok?`<p>${i.d}</p>`:`<p class="warn">${e.m}</p>`}`;else{let l=e.c??ws(D,Me,n.length,n[0][1],n[0]);if(s=`<b>${i.n}${n.length>1?`\uFF0C${Ct(n.length)}${Me==="lift"?"\u5C42":i.open||Me==="field"?"\u683C":"\u95F4"}`:""}</b>${D.free?"":`<span>${zt(l)} \u6587</span>`}`,!e.ok)s+=`<p class="warn">${e.m}</p>`;else if(!i.open){let h=Bl(D,Me,n),u=Me==="tower"?D.grid.get(st(n[0][0],n[0][1]-1,n[0][2])):null;u&&u.t==="tower"?s+=`<p>\u52A0\u5230\u7B2C${Ct(Wn(D,Vn(D,u))+1)}\u5C42</p>`:i.need?s+=`<p>\u6BCF\u4F4D\u5BA2\u4EBA <b>${Math.round(i.p*h.q)}</b> \u6587</p>${_l(h.list)}`:Me!=="dock"&&(s+=`<p>${Me==="home"?"\u623F\u79DF":"\u51FA\u4EA7"} <b>${n1(h.q)}</b></p>${_l(h.list)}`)}e.ok&&!vo(D,n)&&!(Me==="tower"&&n[0][1]&&D.grid.get(st(n[0][0],n[0][1]-1,n[0][2])))&&(s+='<p class="warn">\u672A\u4E0E\u9053\u8DEF\u76F8\u90BB</p>')}En(t,s),t.hidden=!1;let r=Mn[0],a=Mn[1],o=t.offsetWidth,c=t.offsetHeight;t.style.left=an(r+24,8,innerWidth-o-8)+"px",t.style.top=an(a-c-18<60?a+26:a-c-18,60,innerHeight-c-150)+"px"}var js=(n,e)=>[n/innerWidth*2-1,1-e/innerHeight*2];function rp(n,e){let t=Z.pick(...js(n,e),D);if(bs(Me))return t.hit?t.at:null;if(Me==="tower"&&t.hit&&t.hit.t==="tower"){let s=Vn(D,t.hit);return[s.x,s.y+Wn(D,s),s.z]}let i=null;for(let s=t.air.length-1;s>=0;s--){let r=fr(D,Me,[t.air[s]]);if(r.ok||r.m==="\u91D1\u94B1\u4E0D\u8DB3"){if(vo(D,[t.air[s]]))return t.air[s];i=i||t.air[s]}if(Me==="bridge"&&r.m==="\u7D22\u6865\u4E24\u7AEF\u90FD\u8981\u7CFB\u5728\u5C71\u77F3\u6216\u5EFA\u7B51\u4E0A"&&vo(D,[t.air[s]]))return t.air[s]}return i||t.air[t.air.length-1]||null}function Qr(){if(!Me||!D){Z.ghost(null),wl(null);return}let n=null;if(Dt&&Dt.c){let t=Dt.c;if(bs(Me))n=[t];else if(Me==="lift"){let[,i]=Z.plane(...js(...Mn),(t[2]+.8)*Ms);n=ta(t,[t[0],Math.floor(i/$s),t[2]],Me)}else if(Me==="deck"||Me==="bridge"){let i=Z.floorAt(...js(...Mn),t[1]*$s+.1),s=Z.plane(...js(...Mn),(t[2]+.8)*Ms),r=i?an(Math.floor(i[1]/Ms),0,Di-1):t[2],a=an(Math.floor(s[0]/wi),0,Nt-1);n=ta(t,Math.abs(a-t[0])>=Math.abs(r-t[2])?[a,t[1],t[2]]:[t[0],t[1],r],Me)}else{let[i]=Z.plane(...js(...Mn),(t[2]+.8)*Ms);n=ta(t,[an(Math.floor(i/wi),0,Nt-1),t[1],t[2]],Me)}}else{let t=rp(...Mn);t&&(n=[t])}if(eo=n,!n){Z.ghost(null),wl(null);return}if(n.length>1&&Dt&&Dt.c&&Me!=="bridge"){let t=Dt.c,i=r=>Math.abs(r[0]-t[0])+Math.abs(r[1]-t[1])+Math.abs(r[2]-t[2]),s=n.slice();for(;s.length>1;){let r=fr(D,Me,s);if(r.ok||r.m==="\u91D1\u94B1\u4E0D\u8DB3")break;i(s[0])>i(s[s.length-1])?s.shift():s.pop()}(s.length>1||fr(D,Me,s).ok)&&(eo=n=s)}let e=bs(Me)?(t=>({ok:t?0:1,m:t}))(zl(D,Me,st(...n[0]))):fr(D,Me,n);return Z.ghost(n,e.ok),wl(n,e),e}function n5(){if(!eo)return;if(bs(Me)){let t=Gl(D,Me,st(...eo[0]));if(!t.ok){nt.no(),Ot(t.m,"bad");return}nt.build(1),Z.rebuild(D,eo),$m();return}let n=dr(D,Me,eo);if(!n.ok){nt.no(),Ot(n.m,"bad");return}ro.delete(Me),nt.build(n.room.n);let e=n.all.flatMap(t=>t.cells.map(He));if(Me==="stair"&&e.push([n.room.x,n.room.y+1,n.room.z]),Me==="tower"&&e.push([n.room.x,n.room.y-1,n.room.z]),Z.rebuild(D,e,n.all.length===1?n.room:null),n.all.length>1)for(let t of n.all)Z.dust(t);l1(n.room,D.free?"":"-"+zt(n.c),"out"),!le[Me].open&&!Pi(D,n.room)&&!(Me==="tower"&&Vn(D,n.room)!==n.room)&&Ot("\u8FD9\u91CC\u8FD8\u6CA1\u6709\u8FDE\u901A\uFF0C\u70B9\u51FB\u300C\u672A\u8FDE\u901A\u300D\u53EF\u4EE5\u81EA\u52A8\u4FEE\u8DEF"),$m()}var Kd=0,$m=()=>{Rn="",Zi(),Kd=3},io=[];function l1(n,e,t){if(!e||it("fls").children.length>26)return;let i=na(n),s=Z.proj(i[0]*wi,i[1]*$s+1.9,(i[2]+.5)*Ms);if(s[2]>1)return;let r=document.createElement("div");r.className="fl "+(t||""),r.textContent=e,r.style.left=s[0]*innerWidth+"px",r.style.top=s[1]*innerHeight+"px",it("fls").append(r),setTimeout(()=>r.remove(),1500)}function tr(n){if(n&&!Pu(n)){let e=so(n);nt.no(),Ot(e.land?`\u4E70\u4E0B\u300C${Lt[e.land].n}\u300D\u540E\u5F00\u653E`:`\u4F4F\u6237\u8FBE\u5230${e.pop}\u4EBA\u540E\u5F00\u653E`);return}Me=Me===n?null:n,document.body.classList.toggle("blding",!!Me),Me&&(er=bs(Me)?"deco":le[Me].g),Oe=null,dn(),it("hint").textContent=Me?so(Me).d:"",it("hint").hidden=!Me,Zi(),Rn="",Lu(),Qr(),Me&&nt.pick()}var Xi=new Map,qi=null,nr=it("cv");nr.addEventListener("contextmenu",n=>n.preventDefault());nr.addEventListener("pointerdown",n=>{if(tp(),!(!D||Qt)){try{nr.setPointerCapture(n.pointerId)}catch{}if(Xi.set(n.pointerId,[n.clientX,n.clientY]),Mn=[n.clientX,n.clientY],Xi.size===2){let[e,t]=[...Xi.values()];qi={d:Math.hypot(e[0]-t[0],e[1]-t[1]),m:[(e[0]+t[0])/2,(e[1]+t[1])/2],a:Math.atan2(t[1]-e[1],t[0]-e[0])},Dt=null,Qr();return}if(Dt={x:n.clientX,y:n.clientY,b:n.button,mv:0,c:null,touch:n.pointerType!=="mouse"},!Me&&n.button===0&&!D.free){let e=Dt.touch?34:24;for(let[t,i,s,r]of Z.hit||[])if(t.wk){let a=Z.proj(i,s,r),o=Math.hypot(a[0]*innerWidth-Mn[0],a[1]*innerHeight-Mn[1]);o<e&&(e=o,Dt.w=t.wk)}}Me&&n.button===0&&(Dt.c=rp(...Mn),Qr())}});nr.addEventListener("pointermove",n=>{if(!D||Qt)return;let e=Xi.get(n.pointerId);if(e&&Xi.set(n.pointerId,[n.clientX,n.clientY]),qi&&Xi.size>=2){let[t,i]=[...Xi.values()],s=Math.hypot(t[0]-i[0],t[1]-i[1]),r=[(t[0]+i[0])/2,(t[1]+i[1])/2],a=Math.atan2(i[1]-t[1],i[0]-t[0]);c1(qi.d/s),to(r[0]-qi.m[0],r[1]-qi.m[1]);let o=a-qi.a;Math.abs(o)<.5&&(Z.yaw=an(Z.yaw+o*1.2,-1.15,1.15)),qi={d:s,m:r,a};return}if(Mn=[n.clientX,n.clientY],Dt&&e){let t=n.clientX-e[0],i=n.clientY-e[1];if(Dt.mv+=Math.abs(t)+Math.abs(i),Dt.b===2){Z.yaw=an(Z.yaw-t*.005,-1.15,1.15),Z.pitch=an(Z.pitch+i*.004,-.05,.95);return}if(Dt.w&&Dt.mv>8){s5();return}if(!Me||Dt.b===1){Dt.mv>5&&to(t,i);return}}Me&&Qr()});var i5=n=>{let e=Xi.delete(n.pointerId);if(Xi.size<2&&(qi=null),!e||!Dt)return;let t=Dt;if(Dt=null,!(t.b===2||t.b===1)){if(t.w&&Z.hold){r5(t.w);return}if(Me){t.c&&(Dt=t,Mn=[n.clientX,n.clientY],Qr(),Dt=null,n5()),t.touch?(Z.ghost(null),wl(null)):Qr();return}t.mv<9&&a5(n.clientX,n.clientY)}};nr.addEventListener("pointerup",i5);nr.addEventListener("pointercancel",n=>{Xi.delete(n.pointerId),Dt=null,qi=null,Z.hold=null,Qr()});function s5(){let n=Dt.w,e=Z.pick(...js(...Mn),D),t=e.hit&&es(e.hit)&&!(e.hit.wip>0)?e.hit:null,i=t?(t.z+1)*Ms:Z.hold?Z.hold.z:17,[s,r]=Z.plane(...js(...Mn),i);Z.hold||(Oe=null,dn(),nt.pick()),Z.hold={w:n,x:s,y:r-.6,z:i+.3,r:t},Z.ghost(t?t.cells.map(He):null,!0);let a=it("tip");t?(En(a,`<b>${n.n}\u53BB${le[t.t].n}</b><p>${n.k===t.t?"\u6B63\u597D\u662F\u62FF\u624B\u7684\u6D3B":`\u66F4\u64C5\u957F${le[n.k].n}`}</p>`),a.hidden=!1,a.style.left=an(Mn[0]+24,8,innerWidth-220)+"px",a.style.top=an(Mn[1]-90,60,innerHeight-200)+"px"):a.hidden=!0}function r5(n){let e=Z.hold.r;Z.hold=null,Z.ghost(null),wl(null),e&&(Vl(D,n,e),nt.build(0),Ot(`${n.n}\u53BB${le[e.t].n}\u5E72\u6D3B\u4E86`,"good")),Rn="",oi()}function a5(n,e){let t=null,i=26;for(let[s,r,a,o]of Z.hit||[]){let c=Z.proj(r,a,o),l=Math.hypot(c[0]*innerWidth-n,c[1]*innerHeight-e);l<i&&(i=l,t=s)}if(t&&t.ask){D.ask&&(nt.pick(),a1());return}if(t)Oe=t.wk?{s:t.wk}:t.good?{k:t.good}:{g:t};else{let s=Z.pick(...js(n,e),D);Oe=s.hit,bl=s.at?st(...s.at):null}Oe&&nt.pick(),dn()}function to(n,e){let t=Z.cur.d*2*Math.tan(Z.cam.fov*Math.PI/360)/innerHeight;Z.tgt.x=an(Z.tgt.x-n*t*Math.cos(Z.yaw),-8,Nt*wi+6),Z.tgt.y=an(Z.tgt.y+e*t,-2,58),Z.cur.t.copy(Z.tgt)}function c1(n){Z.dist=an(Z.dist*n,16,innerWidth<innerHeight?260:215),qi&&(Z.cur.d=Z.dist)}var ap=(n,e,t,i)=>{Z.tgt.set(n,e,t),i&&(Z.dist=i)},h1=n=>{let[e,t,i,s]=Lt[n].b;ap((e+t+1)/2*wi,(i+Math.min(s,i+7)+1)/2*$s,6,66),Z.yaw=n==="peak"?.5:-.25,Z.pitch=.14};nr.addEventListener("wheel",n=>{n.preventDefault(),D&&!Qt&&c1(Math.exp(an(n.deltaY,-120,120)*.0016))},{passive:!1});it("mks").addEventListener("pointerdown",n=>{let e=n.target.closest("button");if(!e)return;n.preventDefault(),tp();let t=e.dataset;Me&&tr(Me),nt.pick(),t.n?a1():t.lk?(Oe={l:t.lk},dn()):t.gd?(Oe={k:t.gd},dn()):t.m&&(Oe=D.byId.get(+t.m)||null,dn())});addEventListener("keydown",n=>{if(n.ctrlKey||n.metaKey||!D||Qt)return;let e=n.key.toLowerCase();if(e==="escape")it("md").hidden?Wr?Xr.photo():Me?tr(Me):(Oe=null,dn()):An(null);else if(it("md").hidden)if(e===" ")n.preventDefault(),ai=ai?0:1,Rn="";else if(e==="tab"){n.preventDefault();let t=ea.findIndex(i=>i[0]===er);er=ea[(t+1)%ea.length][0],Zi()}else if(e>="1"&&e<="9"){let t=Zd(er)[+e-1];t&&tr(t)}else e==="b"&&!D.free?Tl():e==="m"&&!D.free?Tl("land"):e==="q"?Z.yaw=an(Z.yaw-.25,-1.15,1.15):e==="e"?Z.yaw=an(Z.yaw+.25,-1.15,1.15):e==="h"?Xr.photo():e==="i"?Xr.cut():e==="arrowleft"||e==="a"?to(60,0):e==="arrowright"||e==="d"?to(-60,0):e==="arrowup"||e==="w"?to(0,60):(e==="arrowdown"||e==="s")&&to(0,-60);else return});var Ys=()=>{Rn="",dn(),oi()},Xr={biz:()=>D.free||Tl(),offer:()=>o5(),crew:()=>Oe&&r1(),up:()=>{let n=af(D,Oe);if(n){nt.no(),Ot(n,"bad");return}nt.build(3),Z.rebuild(D,Oe.cells.map(He)),Z.dust(Oe),Ot(`${le[Oe.t].n}\u5347\u4E3A${Ct(Oe.lv)}\u7B49`,"good"),Oe.t==="home"&&Cs(D),Ys()},undeco:()=>{let n=bl||Oe.cells[0];tf(D,n),nt.gone(),Z.rebuild(D,[He(n)]),Ys()},link:()=>{if(!Oe||Oe.g)return;let n=ju(D,Oe);if(!n.ok){nt.no(),Ot(n.m,"bad");return}nt.build(3),Z.rebuild(D,n.cs),Ot("\u5DF2\u8FDE\u901A","good"),Rn="",dn(),Lu(),oi()},x:()=>{Oe=null,dn()},del:()=>{if(!Oe||Oe.g)return;let n=Oe;if(n.t==="tower"){let i=Vn(D,n);n=D.grid.get(st(i.x,i.y+Wn(D,i)-1,i.z))}let e=n.cells.map(He),t=$u(D,n);if(t){nt.no(),Ot(t,"bad");return}nt.gone(),Z.dust(n),n.t==="stair"&&e.push([n.x,n.y+1,n.z]),Z.rebuild(D,e),Oe=null,dn(),Rn="",Zi(),oi()},cut:()=>{Z.setCut(!Z.cut),document.querySelector("[data-a=cut]").classList.toggle("on",!!Z.cut),Z.cut&&Z.dist>46&&(Z.dist=38)},photo:()=>{Wr=!Wr,document.body.classList.toggle("photo",Wr),Wr&&(Me&&tr(Me),Ot("\u6309 H \u952E\u6216\u70B9\u51FB\u53F3\u4E0A\u89D2\u8FD4\u56DE"))},menu:()=>{oi(),Cu()},set:()=>{An(`<h2>\u8BBE\u7F6E</h2>${["snd","mus","tilt"].map(n=>`<button class="op" data-o="${n}" aria-pressed="${!!Pt.opt[n]}"><span>${{snd:"\u58F0\u97F3",mus:"\u97F3\u4E50",tilt:"\u8FDC\u8FD1\u865A\u5316"}[n]}</span><b>${Pt.opt[n]?"\u5F00":"\u5173"}</b></button>`).join("")}<div class="rw"><button data-a="menu">\u8FD4\u56DE\u6807\u9898</button><button data-a="help">\u8BF4\u660E</button><button class="main" data-a="shut">\u5B8C\u6210</button></div>`)},shut:()=>{Qt?Cu():An(null)},help:()=>An('<h2>\u73A9\u6CD5\u8BF4\u660E</h2><p>\u4ECE\u4E00\u95F4\u5C0F\u5C4B\u5F00\u59CB\uFF0C\u5728\u60AC\u5D16\u4E0A\u4E00\u5C42\u4E00\u5C42\u5F80\u5916\u76D6\u3002\u6CA1\u6709\u5FC5\u987B\u5B8C\u6210\u7684\u4EFB\u52A1\uFF0C\u4E5F\u4E0D\u4F1A\u5931\u8D25\uFF0C\u60F3\u600E\u4E48\u53D1\u5C55\u90FD\u53EF\u4EE5\u3002</p><p>\u6C11\u5C45\u6709\u7A7A\u5E8A\u4F4D\u65F6\uFF0C\u4F1A\u6709\u4EBA\u81EA\u5DF1\u642C\u6765\u4F4F\u3002\u4F4F\u6237\u4F1A\u53BB\u7F3A\u4EBA\u7684\u5E97\u91CC\u5E72\u6D3B\uFF0C\u4E5F\u4EA4\u623F\u79DF\uFF0C\u95F2\u4E0B\u6765\u8FD8\u4F1A\u51FA\u95E8\u82B1\u94B1\u3002\u4F4F\u7684\u4EBA\u8D8A\u591A\uFF0C\u80FD\u76D6\u7684\u4E1C\u897F\u5C31\u8D8A\u591A\u3002</p><p>\u5BA2\u4EBA\u4ECE\u5C71\u95E8\u4E0A\u6765\uFF0C\u6CBF\u7740\u6728\u53F0\u548C\u697C\u68AF\u5230\u5404\u5904\u6D88\u8D39\u3002\u6BCF\u722C\u4E00\u5C42\u90FD\u8D39\u4F53\u529B\uFF0C\u9547\u5B50\u76D6\u9AD8\u4EE5\u540E\uFF0C\u53EF\u4EE5\u4FEE\u540A\u7BEE\uFF0C\u6216\u8005\u5728\u9AD8\u5904\u5EFA\u4E91\u821F\u6E21\uFF0C\u8BA9\u5BA2\u4EBA\u76F4\u63A5\u5750\u8239\u4E0A\u6765\u3002</p><p>\u540C\u4E00\u95F4\u623F\u76D6\u5728\u4E0D\u540C\u4F4D\u7F6E\uFF0C\u6536\u5165\u53EF\u4EE5\u76F8\u5DEE\u6570\u500D\u3002\u8336\u697C\u3001\u5BA2\u623F\u548C\u4E66\u9662\u9002\u5408\u5F00\u5728\u666F\u8272\u597D\u53C8\u5B89\u9759\u7684\u5730\u65B9\uFF0C\u9762\u9986\u9002\u5408\u5F00\u5728\u70ED\u95F9\u5904\uFF0C\u53EA\u662F\u4F1A\u6709\u6CB9\u70DF\uFF0C\u6C64\u6C60\u5E94\u9760\u8FD1\u7011\u5E03\uFF0C\u5C71\u795E\u5E99\u548C\u671B\u4E91\u5854\u8D8A\u9AD8\u8D8A\u597D\u3002</p><p>\u51E0\u79CD\u623F\u5B50\u51D1\u5230\u4E00\u8D77\uFF0C\u4F1A\u6E10\u6E10\u805A\u6210\u70ED\u95F9\u7684\u8857\u574A\uFF0C\u4EF7\u683C\u66F4\u9AD8\uFF0C\u6765\u7684\u4EBA\u4E5F\u66F4\u591A\u3002\u6709\u54EA\u4E9B\u8857\u574A\uFF0C\u53EF\u4EE5\u81EA\u5DF1\u6162\u6162\u8BD5\u51FA\u6765\u3002</p><p>\u88AB\u4E91\u96FE\u7F69\u7740\u7684\u5C71\u5D16\u8981\u5148\u4E70\u4E0B\u624D\u80FD\u5EFA\u9020\uFF0C\u6BCF\u7247\u5404\u6709\u5404\u7684\u597D\u5904\uFF0C\u5148\u4E70\u54EA\u7247\u90FD\u884C\u3002</p><dl class="ky"><dt>\u62D6\u52A8</dt><dd>\u79FB\u52A8\u89C6\u89D2\u3002\u9009\u4E2D\u5EFA\u7B51\u540E\u62D6\u52A8\uFF0C\u53EF\u4E00\u6B21\u4FEE\u5EFA\u591A\u683C</dd><dt>\u6EDA\u8F6E\u3001\u53CC\u6307</dt><dd>\u7F29\u653E</dd><dt>\u53F3\u952E\u62D6\u52A8\uFF0CQ\u3001E</dt><dd>\u65CB\u8F6C\u89C6\u89D2</dd><dt>\u6570\u5B57\u952E\u3001Tab</dt><dd>\u9009\u62E9\u5EFA\u7B51\u3001\u5207\u6362\u7C7B\u522B\uFF0CEsc \u53D6\u6D88</dd><dt>B \u952E\u3001M \u952E</dt><dd>\u8D26\u76EE\u3001\u5C71\u5D16</dd><dt>I \u952E\u3001H \u952E</dt><dd>\u5BA4\u5185\u89C6\u56FE\u3001\u89C2\u666F</dd><dt>\u7A7A\u683C</dt><dd>\u6682\u505C</dd></dl><button class="main" data-a="shut">\u77E5\u9053\u4E86</button>'),cont:()=>Ml(Pt.runs.main),new:()=>Ml(null),newq:()=>Pt.runs.main?An('<h2>\u91CD\u65B0\u5F00\u59CB</h2><p>\u5F53\u524D\u7684\u7ECF\u8425\u8FDB\u5EA6\u5C06\u88AB\u6E05\u9664\uFF0C\u81EA\u7531\u5EFA\u9020\u7684\u8FDB\u5EA6\u4E0D\u53D7\u5F71\u54CD\u3002</p><div class="rw"><button data-a="shut">\u53D6\u6D88</button><button class="main" data-a="new">\u91CD\u65B0\u5F00\u59CB</button></div>'):Ml(null),free:()=>Ml(Pt.runs.free,!0)};function An(n,e){let t=n&&!it("md").hidden?it("mb").scrollTop:0;it("md").hidden=!n,it("mb").className="pn "+(e||""),n&&(it("mb").innerHTML=n,it("mb").scrollTop=t),Au=!!n}function o5(){D.offer&&An(`<h2>\u9009\u62E9\u4E00\u5F20\u56FE\u7EB8</h2><p>\u9547\u5B50\u53D8\u5927\u4E86\uFF0C\u5DE5\u5320\u9001\u6765\u4E09\u5F20\u56FE\u7EB8\u3002\u53EA\u80FD\u9009\u4E00\u5F20\uFF0C\u6548\u679C\u4E00\u76F4\u6709\u6548\u3002</p><div class="pl">${D.offer.map(n=>`<button data-p="${n}"><b>${Ki[n].n}</b><span>${Ki[n].d}</span></button>`).join("")}</div><button data-a="shut">\u665A\u70B9\u518D\u9009</button>`)}document.addEventListener("click",n=>{let e=n.target.closest("button");if(!e||e.closest("#mks"))return;tp();let t=e.dataset;if(t.t)ro.delete(t.t),tr(t.t);else if(t.gp)er=t.gp,Me&&tr(Me),nt.pick(),Zi(),Rn="";else if(t.sp!=null)ai=+t.sp,Rn="",nt.pick();else if(t.a)nt.pick(),Xr[t.a]();else if(t.o)Pt.opt[t.o]=Pt.opt[t.o]?0:1,Z.ts&&(Z.ts.uniforms.k.value=Pt.opt.tilt),oi(),Xr.set();else if(t.gd)Oe={k:t.gd},nt.pick(),dn();else if(t.tab)it("mb").scrollTop=0,Tl(t.tab);else if(t.land){let i=ef(D,t.land);if(i)nt.no(),Ot(i,"bad");else{nt.good(),nt.build(4),Z.lands(D);let s=Lt[t.land];Su(s.n,"\u8FD9\u7247\u5C71\u5D16\u73B0\u5728\u662F\u4F60\u7684\u4E86",s.g),Oe=null,Zi(),Ys(),Lu()}}else if(t.lk)An(null),h1(t.lk),Oe={l:t.lk},nt.pick(),dn();else if(t.tw){let i=$i(D).find(s=>s.k===t.tw);i&&(An(null),ap(i.at[0]*wi,i.at[1]*$s+1,i.at[2]*Ms,32),nt.pick())}else if(t.buy)Kr(D,t.buy,20)?nt.coin():(nt.no(),Ot(D.money<lr(D,t.buy)?"\u91D1\u94B1\u4E0D\u8DB3":"\u5E93\u623F\u5DF2\u6EE1","bad")),Ys();else if(t.asg){let[i,s]=t.asg.split(",").map(Number),r=D.staff.find(a=>a.id===i);Vl(D,r,s?Oe:null),nt.pick(),r1(),Ys()}else if(t.pr)Oe.pr=+t.pr,Gn(D),nt.pick(),Ys();else if(t.rc)Oe.rc=t.rc,Gn(D),nt.pick(),Oe.t==="field"&&Z.rebuild(D,Oe.cells.map(He)),Ys();else if(t.ans){let i=lf(D,+t.ans);nt.pick(),An(`<h2>\u540E\u6765</h2><p>${i}</p><button class="main" data-a="shut">\u77E5\u9053\u4E86</button>`),Ys()}else t.p&&(of(D,t.p),nt.good(),An(null),Ot("\u5DF2\u91C7\u7528\u300C"+Ki[t.p].n+"\u300D","good"),Kl(D),Rn="",Zi(),oi());e.blur&&e.blur()});var l5=[["food",[26,0,3],[29,0,3]],["shop",[30,0,3],[31,0,3]],["stair",[32,0,3]],["tea",[26,1,3],[28,1,3]],["inn",[29,1,3],[30,1,3]],["deck",[31,1,3]],["stair",[33,1,3]],["home",[26,2,3],[28,2,3]],["tea",[29,2,3],[31,2,3]],["deck",[34,2,3]],["stair",[32,2,3]],["home",[27,3,3],[30,3,3]],["deck",[31,3,3]],["stair",[33,3,3]],["inn",[27,4,3],[29,4,3]],["school",[30,4,3],[31,4,3]],["deck",[32,4,3]],["shrine",[28,5,3]],["tea",[30,5,3],[31,5,3]],["deck",[25,0,4],[32,0,4]],["stage",[26,0,6],[27,0,6]],["deck",[26,0,5],[29,0,5]],["lift",[33,0,4],[33,5,4]],["deck",[32,5,3],[33,5,3]],["tower",[21,0,5]],["tower",[21,1,5]],["tower",[21,2,5]],["tower",[21,3,5]],["tower",[21,4,5]],["tower",[21,5,5]],["field",[14,0,7],[19,0,7]],["field",[15,0,6],[19,0,6]],["craft",[16,0,5],[18,0,5]],["home",[15,1,5],[18,1,5]],["stair",[19,0,5]],["stair",[14,1,5]],["home",[15,2,5],[17,2,5]],["deck",[34,1,3],[34,1,4]],["deck",[43,1,4]],["stair",[42,1,4]],["bridge",[35,1,4],[41,1,4]],["bath",[35,1,2],[37,1,2]],["bath",[36,2,2],[37,2,2]],["deck",[36,1,3],[37,1,3]],["inn",[41,2,3],[42,2,3]],["tea",[41,3,3],[42,3,3]],["stair",[43,2,4]],["deck",[42,3,4]],["food",[45,0,4],[47,0,4]],["shop",[48,0,4],[49,0,4]],["home",[45,1,4],[47,1,4]],["stair",[44,1,4]],["home",[45,2,4],[47,2,4]],["inn",[48,1,4],[49,1,4]],["stair",[44,0,4]],["stair",[50,0,4]],["deck",[44,0,6],[50,0,6]],["dock",[52,0,7]],["deck",[51,0,6],[53,0,6]],["bridge",[34,4,3],[42,4,3]],["tea",[25,8,1],[27,8,1]],["inn",[25,9,1],[27,9,1]],["deck",[25,8,2],[27,8,2]],["home",[27,15,2],[29,15,2]],["tea",[30,15,2],[31,15,2]],["shrine",[28,16,2]],["tower",[32,15,2]],["tower",[32,16,2]],["tower",[32,17,2]],["dock",[30,15,3]],["dock",[60,7,6]],["inn",[57,7,5],[59,7,5]],["tea",[57,8,5],[58,8,5]],["deck",[57,7,6],[59,7,6]],["stair",[60,7,5]]];function c5(){let n=hr(5,!0);for(let[e,t,i]of l5)dr(n,e,ta(t,i||t,e));for(let[e,t]of[["bonsai","27,0,5"],["lantern","30,0,4"],["cat","34,2,3"],["lantern","46,0,6"],["bonsai","49,0,6"],["crane","42,3,4"],["bonsai","26,8,2"]])Gl(n,e,t);return xo(n).forEach(e=>{e.bt=Es-5}),n.min=18.4*60,n.rep=60,n.day=9,n}function op(n){D=n,Z.clear(),Z.boats.forEach(e=>Z.s.remove(e)),Z.boats.clear(),Z.lands(D,1),Z.rebuild(D,null),Z.lights(),Rn="",Oe=null,dn(),Z.season(D),Z.time(D.min)}function Cu(){Qt=!0,Z.cut&&Xr.cut(),An(null),Me&&tr(Me),Oe=null,dn(),op(c5()),document.body.classList.add("home"),it("home").innerHTML=`<h1>\u5D16\u4E0A\u4EBA\u5BB6</h1><div class="bt">${Pt.runs.main?`<button class="main" data-a="cont">${Pt.runs.main.v>=3?`\u7EE7\u7EED\u7ECF\u8425\uFF0C\u7B2C${Ct(Pt.runs.main.day)}\u5929`:"\u5E26\u7740\u539F\u6765\u7684\u5BB6\u5F53\u4E0A\u5C71"}</button><button data-a="newq">\u91CD\u65B0\u5F00\u59CB</button>`:'<button class="main" data-a="new">\u5F00\u59CB\u7ECF\u8425</button>'}<button data-a="free">\u81EA\u7531\u5EFA\u9020</button><button data-a="help">\u73A9\u6CD5\u8BF4\u660E</button><button data-a="set">\u8BBE\u7F6E</button></div>`;let n=innerWidth<innerHeight;Z.tgt.set(n?84:78,n?9:10.5,12),Z.dist=n?86:66,Z.yaw=n?-.3:-.46,Z.pitch=.05}function Ml(n,e){Qt=!1,An(null),document.body.classList.remove("home");let t,i=0;Ru=[],io.length=0,ro.clear(),n&&n.v<3&&(Pt.runs[e?"oldfree":"old"]=n,e?n=null:(n=hf(n),Yd("\u5C71\u5D16\u6362\u4E86\u6A21\u6837",`<p>\u8FD9\u5EA7\u5C71\u6BD4\u4ECE\u524D\u5927\u4E86\u597D\u51E0\u500D\uFF0C\u539F\u6765\u7684\u623F\u5B50\u6CA1\u6CD5\u7167\u539F\u6837\u642C\u8FC7\u6765\uFF0C\u5DF2\u7ECF\u6309\u539F\u4EF7\u6298\u6210\u4E86\u94B1\uFF0C\u8FDE\u540C\u4F60\u7684\u79EF\u84C4\u4E00\u5171 ${zt(n.money)} \u6587\uFF0C\u53E3\u7891\u4E5F\u5E26\u4E86\u8FC7\u6765\u3002</p><p>\u5F80\u540E\u4E0D\u7528\u8FD8\u503A\uFF0C\u4E5F\u6CA1\u6709\u4EBA\u518D\u6765\u63D0\u8981\u6C42\uFF0C\u5B89\u5FC3\u76D6\u5C31\u662F\u4E86\u3002</p>`,"\u4E0A\u5C71"))),n?(t=n,ur(t),mo(t),t.guests.forEach(r=>{r.path=null,r.go=0,r.lf=0,r.in||(r.wait=0)})):(t=e?hr(Math.random()*1e9|0,!0):$l(Math.random()*1e9|0),i=!e),e&&(t.day=Math.max(1,t.day)),op(t),er="shop";let s=pn*wi;Z.tgt.set(s+13,4.6,15),Z.dist=innerWidth<innerHeight?62:48,Z.yaw=-.3,Z.pitch=.15,i&&(Z.cur.d=190,Z.cur.t.set(93,26,8),Yd("\u5D16\u4E0A\u4EBA\u5BB6","<p>\u4F60\u7528\u6512\u4E0B\u7684\u94B1\uFF0C\u5728\u534A\u5C71\u8170\u76D6\u4E86\u4E00\u95F4\u5C0F\u5C4B\u3002\u4E24\u4E2A\u670B\u53CB\u4E5F\u8DDF\u4E86\u4E0A\u6765\uFF0C\u8BF4\u53CD\u6B63\u5728\u54EA\u91CC\u90FD\u662F\u5E72\u6D3B\uFF0C\u4E0D\u5982\u4E00\u8D77\u628A\u8FD9\u5730\u65B9\u5F04\u51FA\u4E2A\u6837\u5B50\u3002</p><p>\u5C71\u8DEF\u4E0A\u5076\u5C14\u6709\u4EBA\u7ECF\u8FC7\uFF0C\u5E38\u6709\u4EBA\u95EE\u80FD\u4E0D\u80FD\u6B47\u4E2A\u811A\u3001\u5403\u53E3\u70ED\u7684\u3002</p>","\u5F00\u59CB")),ai=1,Zi(),document.body.classList.toggle("free",!!D.free),oi(),setTimeout(o1,i?2600:300)}function Jd(n){if(n.k==="pay")Z.dist<90&&l1(n.r,"+"+(n.g.rs?Math.round(n.p):n.p)),Math.random()<.3&&nt.coin();else if(n.k==="built")Z.rebuild(D,n.r.cells.map(He),n.r),nt.build(n.r.n),Rn="";else if(n.k==="come"){let e=n.L.length;Ot(e===1?`${n.L[0].n}\u642C\u4E86\u8FDB\u6765\uFF0C\u64C5\u957F${le[n.L[0].k].n}`:`${n.L[0].n}\u7B49${Ct(e)}\u4EBA\u642C\u4E86\u8FDB\u6765`,"good"),h5(),Rn=""}else if(n.k==="size")nt.good(),Z.party2=7,Su(Si[n.i][1],"\u9547\u5B50\u53C8\u5927\u4E86\u4E00\u5708"),Kl(D),Ot("\u5DE5\u5320\u9001\u6765\u4E86\u65B0\u56FE\u7EB8\uFF0C\u5728\u5DE6\u4E0A\u89D2\u53EF\u4EE5\u6311\u9009","good"),Rn="",Zi();else if(n.k==="town"){let e=n.t,t=Ei[e.k];nt.good(),Su(t.n,t.d+"\uFF0C\u6E10\u6E10\u805A\u6210\u4E86\u4E00\u7247\u70ED\u95F9\u7684\u8857\u574A","\u91CC\u9762\u7684\u5E97\u94FA\u4EF7\u683C\u63D0\u9AD8\u4E8C\u6210\uFF0C\u5BA2\u4EBA\u4E5F\u66F4\u591A")}else if(n.k==="star"){let e=li[n.s];nt.good(),Yd(e.n,`<p>${e.d}</p><p class="mu">${e.job}${e.n}\u5728\u9547\u4E0A\u4F4F\u4E0B\u4E86\uFF0C${e.g}\u3002</p>`,"\u6B22\u8FCE",Qi[e.m])}else if(n.k==="rc")Ot(`${le[ln[n.c].t].n}\u53EF\u4EE5\u6539\u5356${ln[n.c].n}\u4E86`,"good");else if(n.k==="ask")Ot(`\u5C71\u95E8\u8FB9\u6709\u4EBA\u627E\u4F60\uFF1A${$n[n.e].n}`);else if(n.k==="skill")n.w.lv>=4&&Ot(`${n.w.n}\u7684\u624B\u827A\u5347\u5230\u4E86${Ct(n.w.lv)}\u7EA7`,"good");else if(n.k==="dry")Ot(`${gr[n.s]}\u7528\u5B8C\u4E86\uFF0C\u94B1\u4E5F\u4E0D\u591F\u8865\u8D27`,"bad");else if(n.k==="quit")Ot(`\u8FDE\u7EED\u53D1\u4E0D\u51FA\u5DE5\u94B1\uFF0C${n.w.n}\u4E0B\u5C71\u53BB\u4E86`,"bad");else if(n.k==="short")Ot("\u6628\u65E5\u7684\u5DE5\u94B1\u6CA1\u6709\u53D1\u9F50\uFF0C\u518D\u6709\u4E00\u6B21\u5C31\u4F1A\u6709\u4EBA\u79BB\u5F00","bad");else if(n.k==="gift")Ot("\u5C71\u4E0B\u7684\u4E61\u90BB\u51D1\u4E86\u4E9B\u94B1\u9001\u4E0A\u6765\uFF0C\u5E2E\u4F60\u6E21\u8FC7\u96BE\u5173","good");else if(n.k==="jam")D.day!==D._jam&&(D._jam=D.day,Ot("\u540A\u7BEE\u524D\u6392\u8D77\u4E86\u957F\u961F\uFF0C\u53EF\u4EE5\u518D\u4FEE\u4E00\u53E3\u4E95","bad"));else if(n.k==="boat")Math.abs(na(n.r)[0]*wi-Z.cur.t.x)<60&&Pt.opt.snd&&Js(57,.08,0,3);else if(n.k==="season"){let e=Ai[n.s];Wd=`<b>${e.n}\u5B63</b>${e.d}`}else n.k==="day"&&(Su(`\u7B2C${Ct(D.day)}\u5929`,`\u6628\u65E5\u63A5\u5F85 ${n.g} \u4F4D\u5BA2\u4EBA\uFF0C\u6536\u5165 ${zt(n.inc)} \u6587${D.free?"":`\uFF0C\u623F\u79DF\u548C\u51FA\u4EA7 ${zt(n.r)} \u6587\uFF0C\u5DE5\u94B1 ${zt(n.w)} \u6587`}`,Wd||(ci(D).d?`<b>${ci(D).n}</b>${ci(D).d}`:""),1),Wd="",oi(),jd=0)}var Wd="",qd=new Set;function h5(){let n=[...Li.filter(i=>le[i].pop),...Rs.filter(i=>cn[i].pop)].filter(i=>Pu(i)&&!qd.has(i)),e=!qd.size&&D.top<4;for(let i of n)qd.add(i);if(e||!n.length)return;let t=n.filter(i=>(so(i).pop||0)>(D.seenp||0));if(D.seenp=D.top,t.length){for(let i of t)ro.add(i);Ot(`\u65B0\u5F00\u653E\uFF1A${t.map(i=>so(i).n).join("\u3001")}`,"good"),Zi()}}var jd=9,$d=0,e1=0,Xd=0,$a=0,ep=0;function Eu(n){ep||requestAnimationFrame(Eu);let e=(n-$d)/1e3,t=Math.min(.06,e||0);if($d=n,!D||document.hidden)return;Kd&&!--Kd&&!Qt&&(jl(D,io),oi());let i=io;if(!Au||Qt)if(Qt){let s=D.min;wo(D,t*5,null),D.min=s,Z.yaw+=Math.sin(n/9e3)*18e-5}else for(let s=0;s<ai;s++)wo(D,t*6,i);for(;i.length;){let s=i.shift();Qt||Jd(s)}jd+=t,jd>3.6&&!Qt&&!Dt&&o1(),Xd+=t,Xd>.25&&(Xd=0,Qt||(Zy(),Oe&&!Iu&&dn(),Lu()),Math.random()<.6&&ai&&Z.smoke(D)),n-e1>60&&(e1=n,Z.season(D,.06),Z.time(D.min)),n-Ym>2e4&&!Qt&&(Ym=n,oi()),Z.people(D,t*(Qt?1:Math.max(1,ai))),Z.party2>0&&(Z.party2-=t),Z.party=!Qt&&!Au&&(Z.party2>0||D.wx==="fair"&&D.min>19.4*60&&D.min<1320),Z.wx=Qt?"sun":D.wx||"sun",Z.frame(t),e>.055&&e<1?$a++:$a=Math.max(0,$a-.5),$a>70&&!Z.eased?(Z.eased=1,Z.r.setPixelRatio(Math.max(.75,Z.r.getPixelRatio()*.7)),Du(),$a=0):$a>70&&Z.eased===1&&(Z.eased=2,Z.cp=null,Z.r.setPixelRatio(1),Du())}function Lu(){let n=[],e=(i,s,r)=>Z.proj(i,s,r),t=(i,s,r,a)=>{i[2]<1&&i[0]>-.05&&i[0]<1.05&&i[1]>-.05&&i[1]<1.05&&n.push(`<button class="mk ${s}" ${r} style="left:${(i[0]*innerWidth).toFixed(0)}px;top:${(i[1]*innerHeight).toFixed(0)}px">${a}</button>`)};if(!Wr){for(let[i,s,r,a]of Z.hit||[])i.ask&&D.ask&&t(e(s,r+1.15,a),"ev",'data-n="1"',$n[D.ask].n);if(!D.free&&!Me){for(let i of As)if(ia(D,i)){let[s,r,a,o]=Lt[i].b,c=Z.lm[i];t(e(c?c[0]:(s+r+1)/2*wi,c?c[1]+2.4:(a+4)*$s,c?c[2]:8),"ld",`data-lk="${i}"`,`<b>${Lt[i].n}</b>${zt(sa(D,i))} \u6587`)}}if(!Me&&Z.dist>52){let i=new Set;for(let s of $i(D))!i.has(s.k)&&i.add(s.k)&&t(e(s.at[0]*wi,s.at[1]*$s+3.1,s.at[2]*Ms),"tw",`data-m="${s.r}"`,Ei[s.k].n)}for(let i of D.rooms){if(le[i.t].open)continue;let s=mn(D,i);if(s==="part")continue;let r=Pi(D,i);if(r&&(!s||s==="wip"&&Z.dist>70))continue;let a=na(i);t(e(a[0]*wi,a[1]*$s+1.6,(a[2]+.5)*Ms),r&&s==="wip"?"wp":"",r&&s==="stock"?`data-gd="${Ii[i.t]}"`:`data-m="${i.id}"`,r?s==="wip"?"\u65BD\u5DE5\u4E2D":s==="staff"?"\u7F3A\u4EBA\u624B":s==="shut"?"\u4FEE\u7F2E\u4E2D":"\u7F3A"+gr[Ii[i.t]]:"\u672A\u8FDE\u901A")}}En(it("mks"),n.join(""))}var Du=()=>{Z.size(innerWidth,innerHeight),Z.ts&&(Z.ts.uniforms.k.value=Pt.opt.tilt)};(async()=>{let n=matchMedia("(pointer:coarse)").matches||/low/.test(location.search);try{Z=new bu(nr,n),await Z.load(document.body.dataset.base||"assets/")}catch(e){it("ld").innerHTML="\u5F53\u524D\u8BBE\u5907\u65E0\u6CD5\u663E\u793A 3D \u753B\u9762\uFF0C\u8BF7\u66F4\u6362\u6D4F\u89C8\u5668\u3002",console.error(e);return}i1=Z.thumbs(),Qi=Z.faces(),Du(),addEventListener("resize",Du),document.addEventListener("visibilitychange",()=>{document.hidden&&!Qt&&oi()}),Cu(),Z.cur.t.copy(Z.tgt),Z.cur.d=Z.dist*1.25,Z.cur.y=Z.yaw,Z.cur.p=Z.pitch,requestAnimationFrame(Eu),it("ld").className="off",setTimeout(()=>it("ld").remove(),900),/^(127\.0\.0\.1|localhost)$/.test(location.hostname)&&(window.Y={aim:(e,t,i)=>{let s=Me;Me=e;let r=rp(t,i);return Me=s,r},get S(){return D},w:Z,G:Ps,start:Ml,use:op,ACT:Xr,setTool:tr,set halt(e){let t=ep;ep=e,t&&!e&&requestAnimationFrame(Eu)},step(e=50){Eu($d+e)},sim(e){let t=ai;for(let i=0;i<e;i++)for(wo(D,1,io);io.length;){let s=io.shift();s.k!=="pay"&&Jd(s)}},hap:Jd,home:Cu,biz:Tl,look:ap,lookLand:h1,get menu(){return Qt},get speed(){return ai},set speed(e){ai=e},get paused(){return Au}})})();export{l5 as DEMO};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
