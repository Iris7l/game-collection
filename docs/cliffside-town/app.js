(()=>{var cp=Object.defineProperty;var Mg=(i,e,t)=>e in i?cp(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var _g=(i,e)=>{for(var t in e)cp(i,t,{get:e[t],enumerable:!0})};var hp=(i,e,t)=>Mg(i,typeof e!="symbol"?e+"":e,t);var as={};_g(as,{B:()=>ye,CURIO:()=>$n,D:()=>Tg,DEBT:()=>Lr,DECO:()=>Kt,END:()=>Ru,EV:()=>jn,FALL:()=>dp,FOLK:()=>Ps,FURN:()=>Cs,GATE:()=>sn,H:()=>wg,INTRO:()=>Au,KEYS:()=>ar,LOSE:()=>Cu,LV:()=>ri,LVM:()=>xp,NEED:()=>Lu,NX:()=>ns,NY:()=>ts,NZ:()=>ao,PAGES:()=>Cl,PK:()=>pp,PLAN:()=>or,RC:()=>tn,ROOMS:()=>Dl,SC:()=>gp,SITES:()=>Ht,SN2:()=>Ns,SUP:()=>Ln,TR:()=>so,TRAIT:()=>Mn,VIP:()=>nn,VMODEL:()=>Nr,W:()=>Sg,WX:()=>Ds,answer:()=>Yu,assign:()=>po,beds:()=>In,begin:()=>zl,build:()=>es,buy:()=>Nl,buyP:()=>Ur,canRemove:()=>Pu,capOf:()=>sr,capS:()=>Gi,check:()=>lo,connect:()=>Uu,cost:()=>Or,crew:()=>_n,crewNeed:()=>lr,decoOk:()=>Ll,decorate:()=>ku,dueDay:()=>Fs,dueNow:()=>Vr,explore:()=>Qu,flood:()=>Ku,fresh:()=>ss,furnish:()=>Gu,fx:()=>ho,giveOffer:()=>Ju,hand:()=>mo,has:()=>Ai,hire:()=>Hu,hireFee:()=>kr,inside:()=>eo,key:()=>it,landing:()=>co,linked:()=>Is,man:()=>Ri,mods:()=>Fl,nbr:()=>yp,near:()=>Fu,nextLv:()=>Gr,openness:()=>to,payDebt:()=>go,pick:()=>ju,plan:()=>Il,price:()=>zr,quit:()=>fo,reach:()=>Bl,relink:()=>Ls,remove:()=>Ou,reqs:()=>Hr,rfx:()=>is,rnd:()=>_t,rock:()=>qt,roll:()=>uo,room0:()=>Wu,served:()=>Vu,siteDays:()=>ro,siteOpen:()=>cr,span:()=>oo,state:()=>yn,stilt:()=>Pl,tick:()=>kl,un:()=>rt,undeco:()=>zu,unlocked:()=>Br,upCheck:()=>Ul,upCost:()=>nr,upHome:()=>Xu,upRoom:()=>qu,upgrade:()=>$u,vipRoom:()=>Ol,wage:()=>rs,walk:()=>rr,wx:()=>vn});var Rl={W:3,H:2.6,D:3,NX:16,NY:12,NZ:5,rock:[[5,5,5,5,4,4,4,3,3,3,2,2,2,3,3,2],[3,2,2,2,2,2,1,1,1,2,2,1,1,2,2,2],[3,2,2,2,2,2,1,1,1,2,2,1,1,2,2,2],[2,2,1,1,1,1,1,1,1,1,1,1,1,1,2,2],[2,2,1,1,1,1,1,1,1,1,1,1,1,1,2,2],[2,2,1,1,1,1,1,1,1,1,1,1,1,1,2,2],[2,1,1,0,0,1,1,0,0,0,1,1,0,0,1,1],[2,1,1,0,0,1,1,0,0,0,1,1,0,0,1,1],[2,1,1,0,0,1,1,0,0,0,1,1,0,0,1,1],[1,1,0,0,0,0,1,1,0,0,0,0,0,0,0,1],[1,1,0,0,0,0,1,1,0,0,0,0,0,0,0,1],[1,1,0,0,0,0,1,1,0,0,0,0,0,0,0,1],[1,1,0,0,0,0,1,1,0,0,0,0,0,0,0,1]]};var ri=[null,{n:"\u843D\u811A\u5904",h:3,hm:2,open:"\u8336\u697C\u3001\u9762\u9986\u3001\u5B85\u9662\uFF0C\u53EF\u5EFA\u4E09\u5C42"},{n:"\u5C71\u95F4\u5C0F\u5E97",h:5,hm:4,c:800,open:"\u6742\u8D27\u94FA\u3001\u5BA2\u623F\uFF0C\u623F\u95F4\u53EF\u5347\u5230\u4E8C\u7B49\uFF0C\u53EF\u5EFA\u4E94\u5C42\uFF0C\u7956\u7236\u7684\u65E7\u8BC6\u5F00\u59CB\u6765\u8BBF",need:i=>[["\u5B85\u9662\u95F4\u6570",i.homes,2],["\u5355\u65E5\u5BA2\u4EBA\u6700\u591A",i.cnt.maxg,25],["\u540D\u58F0",i.rep,18]]},{n:"\u5D16\u4E0A\u5BA2\u6808",h:7,hm:7,c:2600,open:"\u6C64\u6C60\u3001\u88C5\u9970\uFF0C\u53EF\u5EFA\u4E03\u5C42",need:i=>[["\u5B85\u9662\u95F4\u6570",i.homes,3],["\u7D2F\u8BA1\u8FC7\u591C\u5BA2\u4EBA",i.cnt.sleep,6],["\u63A2\u660E\u5730\u70B9",i.sites.length,3],["\u540D\u58F0",i.rep,26]]},{n:"\u4E91\u4E2D\u96C6\u5E02",h:9,hm:10,c:9e3,open:"\u620F\u53F0\uFF0C\u623F\u95F4\u53EF\u5347\u5230\u4E09\u7B49\uFF0C\u53EF\u5EFA\u4E5D\u5C42",need:i=>[["\u5B85\u9662\u95F4\u6570",i.homes,5],["\u62DB\u5F85\u65E7\u8BC6",i.vdone.length,2],["\u540D\u58F0",i.rep,38]]},{n:"\u5929\u4E0B\u540D\u80DC",h:12,hm:14,c:28e3,open:"\u5C71\u795E\u5E99\uFF0C\u53EF\u5EFA\u5341\u4E8C\u5C42",need:i=>[["\u5B85\u9662\u95F4\u6570",i.homes,7],["\u62DB\u5F85\u65E7\u8BC6",i.vdone.length,4],["\u63A2\u660E\u5730\u70B9",i.sites.length,8],["\u540D\u58F0",i.rep,52]]}],Lr=[500,1600,3600,1e4,26e3],Au=["\u7956\u7236\u53BB\u4E16\u540E\uFF0C\u4F60\u6536\u5230\u4E00\u5C01\u4ECE\u5C71\u91CC\u5BC4\u6765\u7684\u4FE1\u3002\u4FE1\u4E2D\u8BF4\uFF0C\u4ED6\u5728\u4E91\u6D77\u8FB9\u7684\u60AC\u5D16\u4E0A\u7559\u4E0B\u4E00\u5904\u65E7\u5B85\u3001\u4E00\u95F4\u8336\u697C\u548C\u4E00\u95F4\u9762\u9986\uFF0C\u5982\u4ECA\u90FD\u5F52\u4F60\u6240\u6709\u3002","\u540C\u4FE1\u9644\u7740\u4E00\u5F20\u501F\u636E\u3002\u7956\u7236\u751F\u524D\u5411\u5C71\u4E0B\u7684\u6C38\u548C\u94B1\u5E84\u501F\u8FC7\u4E00\u5927\u7B14\u94B1\uFF0C\u5206\u4E94\u671F\u507F\u8FD8\uFF0C\u6BCF\u5341\u5929\u4E00\u671F\u3002\u5018\u82E5\u4E00\u518D\u62D6\u6B20\uFF0C\u94B1\u5E84\u5C31\u4F1A\u6536\u8D70\u8FD9\u5EA7\u5B85\u5B50\u3002","\u4ED6\u4E3A\u4EC0\u4E48\u8981\u5728\u8FD9\u6837\u7684\u5730\u65B9\u501F\u94B1\u76D6\u623F\uFF0C\u4FE1\u91CC\u6CA1\u6709\u63D0\u3002"],Ht={bamboo:{n:"\u540E\u5C71\u7AF9\u6797",x:16,y:80,day:1,d:"\u51FA\u95E8\u4E0D\u8FDC\u7684\u4E00\u7247\u7AF9\u6797\uFF0C\u9002\u5408\u521D\u6B21\u63A2\u8DEF\u3002",f:"\u7AF9\u5B50\u957F\u5F97\u5F88\u5BC6\uFF0C\u780D\u4E0B\u4E00\u4E9B\u5E26\u4E86\u56DE\u6765\u3002\u4F19\u8BA1\u8FD8\u5B66\u4F1A\u4E86\u7528\u7AF9\u7B52\u716E\u996D\u3002",g:"\u67F4\u70AD\u4E09\u5341\u4EFD\uFF0C\u65B0\u83DC\u300C\u7AF9\u7B52\u996D\u300D"},pavilion:{n:"\u53E4\u9053\u6B8B\u4EAD",x:47,y:87,day:1,d:"\u65E7\u65F6\u7684\u5C71\u8DEF\u8FB9\u6709\u4E00\u5EA7\u584C\u4E86\u534A\u8FB9\u7684\u4EAD\u5B50\u3002",f:"\u6E05\u7406\u5E72\u51C0\u4E4B\u540E\uFF0C\u53E4\u9053\u53C8\u80FD\u8D70\u4EBA\u4E86\u3002\u4EAD\u67F1\u7684\u7F1D\u9699\u91CC\u585E\u7740\u4E00\u5F20\u53D1\u9EC4\u7684\u7EB8\uFF0C\u662F\u7956\u7236\u7684\u5B57\u8FF9\u3002",g:"\u7956\u7236\u7684\u624B\u672D\uFF0C\u5BA2\u4EBA\u589E\u52A0"},tea:{n:"\u91CE\u8336\u5761",x:13,y:58,day:1,pre:["bamboo"],d:"\u542C\u6A35\u592B\u8BF4\uFF0C\u7AF9\u6797\u4E0A\u65B9\u6709\u51E0\u5341\u682A\u6CA1\u4EBA\u7BA1\u7684\u8001\u8336\u6811\u3002",f:"\u8336\u6811\u867D\u8001\uFF0C\u65B0\u82BD\u5374\u5F88\u597D\u3002\u7092\u51FA\u6765\u7684\u8336\u5E26\u7740\u4E00\u70B9\u677E\u6728\u7684\u9999\u6C14\u3002",g:"\u65B0\u8336\u300C\u91CE\u5C71\u8336\u300D"},herb:{n:"\u91C7\u836F\u5F84",x:32,y:68,day:2,pre:["bamboo"],d:"\u4E00\u6761\u91C7\u836F\u4EBA\u8E29\u51FA\u6765\u7684\u5C0F\u8DEF\uFF0C\u96E8\u540E\u5F88\u6ED1\u3002",f:"\u6CBF\u8DEF\u8BA4\u5F97\u4E86\u5341\u51E0\u79CD\u8349\u836F\uFF0C\u62FF\u6765\u6CE1\u6C64\u6B63\u5408\u9002\u3002",g:"\u65B0\u6C64\u300C\u836F\u6C64\u300D"},bridge:{n:"\u65AD\u6865",x:62,y:80,day:2,pre:["pavilion"],c:300,d:"\u77F3\u6865\u65AD\u4E86\u4E00\u5B54\uFF0C\u8981\u5E26\u4E0A\u94F6\u94B1\u8BF7\u4EBA\u4FEE\u8865\u3002",f:"\u6865\u4FEE\u597D\u4E86\uFF0C\u5BF9\u5CB8\u6751\u5B50\u91CC\u7684\u4EBA\u5F53\u5929\u5C31\u8D70\u4E86\u8FC7\u6765\u3002\u6865\u680F\u4E0B\u538B\u7740\u4E00\u53EA\u6CB9\u7EB8\u5305\uFF0C\u91CC\u9762\u53C8\u662F\u4E00\u9875\u624B\u672D\u3002",g:"\u7956\u7236\u7684\u624B\u672D\uFF0C\u5BA2\u4EBA\u589E\u52A0"},cave:{n:"\u7011\u5E03\u540E\u7684\u77F3\u6D1E",x:22,y:40,day:2,pre:["tea"],d:"\u7011\u5E03\u540E\u9762\u4F3C\u4E4E\u6709\u4E00\u4E2A\u6D1E\u53E3\uFF0C\u9690\u7EA6\u80FD\u542C\u89C1\u6C34\u58F0\u3002",f:"\u6D1E\u91CC\u6709\u4E00\u773C\u51B7\u6CC9\uFF0C\u6C34\u8D28\u6E05\u751C\u3002\u6CC9\u8FB9\u7684\u77F3\u53F0\u4E0A\u653E\u7740\u4E00\u76CF\u65E7\u706F\uFF0C\u706F\u5EA7\u4E0B\u538B\u7740\u4E00\u9875\u624B\u672D\u3002",g:"\u7956\u7236\u7684\u624B\u672D\uFF0C\u65B0\u8336\u300C\u51B7\u6CC9\u8336\u300D"},pines:{n:"\u9ED1\u677E\u6797",x:70,y:60,day:2,pre:["bridge"],d:"\u8FC7\u4E86\u77F3\u6865\u5C31\u662F\u5927\u7247\u677E\u6797\uFF0C\u96E8\u540E\u5E38\u6709\u83CC\u5B50\u3002",f:"\u91C7\u5230\u6EE1\u6EE1\u4E00\u7BD3\u83CC\u5B50\uFF0C\u7528\u6765\u716E\u9762\uFF0C\u9C9C\u5473\u5F88\u8DB3\u3002",g:"\u65B0\u83DC\u300C\u91CE\u83CC\u9762\u300D"},quarry:{n:"\u65E7\u77F3\u77FF",x:88,y:72,day:2,pre:["bridge"],d:"\u65E9\u5E74\u4FEE\u5C71\u95E8\u65F6\u5F00\u91C7\u8FC7\u7684\u77F3\u77FF\uFF0C\u5DF2\u7ECF\u8352\u5E9F\u591A\u5E74\u3002",f:"\u77FF\u91CC\u8FD8\u5269\u4E0B\u4E0D\u5C11\u5207\u597D\u7684\u77F3\u6599\uFF0C\u8DB3\u591F\u7528\u4E0A\u5F88\u4E45\u3002",g:"\u5EFA\u9020\u8D39\u7528\u964D\u4F4E\u4E00\u6210"},crane:{n:"\u9E64\u5DE2\u677E",x:38,y:30,day:2,pre:["cave"],d:"\u5D16\u8FB9\u6709\u4E00\u68F5\u8001\u677E\uFF0C\u5E38\u6709\u767D\u9E64\u505C\u5728\u4E0A\u9762\u3002",f:"\u5728\u6811\u4E0B\u5B88\u4E86\u4E00\u591C\uFF0C\u767D\u9E64\u5E76\u4E0D\u6015\u4EBA\uFF0C\u7B2C\u4E8C\u5929\u7ADF\u8DDF\u7740\u4F19\u8BA1\u98DE\u4E86\u56DE\u6765\u3002",g:"\u88C5\u9970\u300C\u767D\u9E64\u300D\uFF0C\u666F\u8272\u52A0\u6210\u63D0\u9AD8"},kiln:{n:"\u5E9F\u7A91\u5740",x:86,y:48,day:3,pre:["quarry"],d:"\u77F3\u77FF\u518D\u5F80\u91CC\u8D70\uFF0C\u636E\u8BF4\u6709\u4E00\u5EA7\u70E7\u8FC7\u9752\u74F7\u7684\u7A91\u3002",f:"\u7A91\u8FD8\u80FD\u7528\u3002\u8BD5\u7740\u70E7\u4E86\u4E00\u7A91\uFF0C\u9752\u8272\u5F88\u6B63\u3002",g:"\u65B0\u8D27\u300C\u9752\u74F7\u300D"},carving:{n:"\u6469\u5D16\u77F3\u523B",x:58,y:34,day:3,pre:["pines","crane"],d:"\u534A\u5C71\u7684\u77F3\u58C1\u4E0A\u523B\u7740\u5B57\uFF0C\u4ECE\u5C71\u4E0B\u770B\u4E0D\u6E05\u695A\u3002",f:"\u77F3\u58C1\u4E0A\u523B\u7684\u662F\u4E00\u4EFD\u540D\u5355\uFF0C\u90FD\u662F\u5F53\u5E74\u5728\u5C71\u4E2D\u9047\u96BE\u7684\u4EBA\u3002\u6700\u4E0B\u9762\u7684\u77F3\u7F1D\u91CC\u85CF\u7740\u4E00\u9875\u624B\u672D\u3002",g:"\u7956\u7236\u7684\u624B\u672D\uFF0C\u5C71\u795E\u5E99\u4EF7\u683C\u63D0\u9AD8"},summit:{n:"\u4E91\u9876",x:50,y:12,day:3,pre:["carving"],d:"\u5C71\u7684\u6700\u9AD8\u5904\uFF0C\u7EC8\u5E74\u90FD\u5728\u4E91\u91CC\u3002",f:"\u5C71\u9876\u6709\u4E00\u6839\u77F3\u67F1\uFF0C\u67F1\u4E0A\u6302\u8FC7\u706F\u7684\u94C1\u94A9\u8FD8\u5728\u3002\u6700\u540E\u4E00\u9875\u624B\u672D\u5C31\u6536\u5728\u77F3\u67F1\u4E0B\u7684\u94C1\u76D2\u91CC\u3002",g:"\u7956\u7236\u7684\u624B\u672D"}},Cl=["\u521D\u5230\u6B64\u5730\u65F6\uFF0C\u5C71\u8DEF\u4E0A\u8FD8\u6CA1\u6709\u706F\u3002\u5165\u591C\u8D77\u96FE\uFF0C\u8D70\u5C71\u8DEF\u7684\u4EBA\u53EA\u80FD\u6276\u7740\u77F3\u58C1\u4E00\u6B65\u4E00\u6B65\u5F80\u524D\u632A\uFF0C\u6BCF\u5E74\u603B\u6709\u51E0\u4E2A\u4EBA\u518D\u4E5F\u6CA1\u6709\u56DE\u6765\u3002","\u6211\u5728\u5D16\u8FB9\u6302\u4E86\u4E00\u76CF\u706F\uFF0C\u672C\u6765\u53EA\u60F3\u7167\u4E00\u7167\u81EA\u5DF1\u7684\u95E8\u53E3\u3002\u8C01\u77E5\u7B2C\u4E8C\u5929\u6E05\u65E9\uFF0C\u6709\u4E2A\u6D51\u8EAB\u6E7F\u900F\u7684\u5E74\u8F7B\u4EBA\u6765\u6572\u95E8\uFF0C\u8BF4\u4ED6\u662F\u770B\u7740\u90A3\u70B9\u5149\u624D\u8D70\u51FA\u6765\u7684\u3002","\u706F\u6CB9\u4E0D\u4FBF\u5B9C\uFF0C\u53EF\u662F\u65E2\u7136\u6302\u4E0A\u4E86\uFF0C\u5C31\u4E0D\u597D\u518D\u7184\u3002\u540E\u6765\u8FC7\u8DEF\u7684\u4EBA\u8D8A\u6765\u8D8A\u591A\uFF0C\u6211\u4FBF\u716E\u4E9B\u8336\uFF0C\u518D\u540E\u6765\u53C8\u6DFB\u4E86\u4E00\u9505\u9762\u3002","\u77F3\u58C1\u4E0A\u523B\u7684\u90FD\u662F\u6CA1\u80FD\u8D70\u5230\u706F\u4E0B\u7684\u4EBA\u3002\u6211\u628A\u5C71\u4E0B\u80FD\u501F\u7684\u94B1\u90FD\u501F\u4E86\uFF0C\u8BF7\u4EBA\u4FEE\u77F3\u9636\u3001\u67B6\u77F3\u6865\uFF0C\u5F80\u540E\u8FD9\u4EFD\u540D\u5355\u4E0D\u8BE5\u518D\u53D8\u957F\u4E86\u3002","\u82E5\u6709\u4E00\u5929\u4F60\u8BFB\u5230\u8FD9\u91CC\uFF0C\u503A\u5927\u7EA6\u5DF2\u7ECF\u5FEB\u8FD8\u6E05\u4E86\u3002\u8FD9\u5904\u5B85\u5B50\u80FD\u4E0D\u80FD\u8D5A\u94B1\u5E76\u4E0D\u8981\u7D27\uFF0C\u53EA\u8BF7\u4F60\u8BB0\u5F97\uFF0C\u5929\u9ED1\u4EE5\u540E\u8981\u628A\u706F\u70B9\u4E0A\u3002"],tn={t0:{n:"\u7C97\u8336",t:"tea",p:1,use:1},wild:{n:"\u91CE\u5C71\u8336",t:"tea",p:1.3,use:1.4,like:1},spring:{n:"\u51B7\u6CC9\u8336",t:"tea",p:1.65,use:1.6,like:4},f0:{n:"\u7D20\u9762",t:"food",p:1,use:1},bamboo:{n:"\u7AF9\u7B52\u996D",t:"food",p:1.22,use:1.2,like:0},mush:{n:"\u91CE\u83CC\u9762",t:"food",p:1.55,use:1.6,like:2},s0:{n:"\u571F\u4EA7",t:"shop",p:1,use:1},cela:{n:"\u9752\u74F7",t:"shop",p:1.7,use:1.5,like:4},b0:{n:"\u6E05\u6C64",t:"bath",p:1,use:1},herb:{n:"\u836F\u6C64",t:"bath",p:1.35,use:1.3,like:3}},nn={painter:{n:"\u987E\u4E91\u5C71",job:"\u753B\u5E08",lv:2,t:"inn",m:600,d:"\u6211\u5E74\u8F7B\u65F6\u5728\u8FD9\u91CC\u753B\u8FC7\u4E00\u5E45\u4E91\u6D77\uFF0C\u753B\u8FD8\u6CA1\u6709\u5B8C\u6210\uFF0C\u4F60\u7956\u7236\u7684\u706F\u5C31\u706D\u4E86\u3002\u6211\u60F3\u4F4F\u8FDB\u4E00\u95F4\u770B\u5F97\u89C1\u4E91\u7684\u5BA2\u623F\uFF0C\u628A\u5B83\u753B\u5B8C\u3002",q:["\u7B2C\u4E09\u5C42\u6216\u66F4\u9AD8","\u7A97\u5916\u89C6\u91CE\u5F00\u9614"],ok:(i,e)=>[i.y>=2,e.view>=.75],th:"\u90A3\u5E45\u4E91\u6D77\u753B\u5B8C\u4E86\uFF0C\u6302\u5728\u4F60\u7684\u5B85\u9662\u91CC\u6700\u5408\u9002\u3002\u753B\u7684\u89D2\u843D\u6709\u4E00\u76CF\u706F\uFF0C\u4F60\u7956\u7236\u4E00\u76F4\u8BF4\u6211\u6F0F\u753B\u4E86\u5B83\u3002"},gourmet:{n:"\u94B1\u6EE1\u4ED3",job:"\u98DF\u5BA2",lv:2,t:"food",m:700,d:"\u5F53\u5E74\u6211\u843D\u9B44\u7684\u65F6\u5019\uFF0C\u5728\u8FD9\u91CC\u6B20\u8FC7\u4F60\u7956\u7236\u5341\u4E00\u7897\u9762\u3002\u5982\u4ECA\u60F3\u518D\u5403\u4E00\u7897\uFF0C\u4E0D\u8FC7\u6211\u7684\u5634\u6BD4\u4ECE\u524D\u6311\u5254\u591A\u4E86\u3002",q:["\u4F19\u8BA1\u624B\u827A\u8FBE\u5230\u4E09\u7EA7","\u65C1\u8FB9\u6709\u4E24\u79CD\u5E97\u94FA"],ok:(i,e,t)=>[t>=3,e.near>=2],th:"\u8FD8\u662F\u90A3\u4E2A\u5473\u9053\u3002\u90A3\u5341\u4E00\u7897\u9762\u94B1\uFF0C\u6211\u8FDE\u672C\u5E26\u5229\u653E\u5728\u684C\u4E0A\u4E86\u3002"},qin:{n:"\u6C88\u662D",job:"\u7434\u5E08",lv:2,t:"tea",m:900,d:"\u6211\u7684\u7434\u662F\u4F60\u7956\u7236\u66FF\u6211\u4FEE\u597D\u7684\uFF0C\u4ED6\u8BF4\u4FEE\u7434\u4E0D\u6536\u94B1\uFF0C\u4F46\u8981\u6211\u56DE\u6765\u5F39\u4E00\u66F2\u3002\u8BF7\u66FF\u6211\u627E\u4E00\u5904\u5B89\u9759\u7684\u8336\u697C\u3002",q:["\u7B2C\u4E09\u5C42\u6216\u66F4\u9AD8","\u56DB\u5468\u8DB3\u591F\u5B89\u9759","\u623F\u95F4\u8FBE\u5230\u4E8C\u7B49"],ok:(i,e)=>[i.y>=2,e.noise<=.25,(i.lv||1)>=2],th:"\u4E00\u66F2\u5F39\u5B8C\uFF0C\u7A97\u5916\u7684\u4E91\u6B63\u597D\u6563\u5F00\u3002\u4ED6\u82E5\u8FD8\u5728\uFF0C\u5927\u6982\u53C8\u8981\u8BF4\u6211\u5F39\u5F97\u592A\u6162\u3002"},general:{n:"\u97E9\u8001\u5C06\u519B",job:"\u8001\u5C06\u519B",lv:3,t:"inn",m:1600,d:"\u6211\u7684\u817F\u4F24\u662F\u5728\u8FD9\u5EA7\u5C71\u91CC\u843D\u4E0B\u7684\uFF0C\u90A3\u4E00\u591C\u662F\u4F60\u7956\u7236\u628A\u6211\u80CC\u56DE\u6765\u7684\u3002\u5982\u4ECA\u6211\u722C\u4E0D\u52A8\u697C\u68AF\u4E86\uFF0C\u53EA\u60F3\u5728\u4F4E\u5904\u5B89\u9759\u5730\u4F4F\u4E00\u665A\u3002",q:["\u7B2C\u4E8C\u5C42\u6216\u66F4\u4F4E","\u56DB\u5468\u8DB3\u591F\u5B89\u9759","\u4F19\u8BA1\u624B\u827A\u8FBE\u5230\u4E09\u7EA7"],ok:(i,e,t)=>[i.y<=1,e.noise<=.35,t>=3],th:"\u6211\u7761\u5F97\u5F88\u597D\uFF0C\u8BB8\u591A\u5E74\u6CA1\u6709\u8FD9\u6837\u7761\u8FC7\u4E86\u3002\u5F80\u540E\u5C71\u91CC\u82E5\u6709\u96BE\u5904\uFF0C\u53EA\u7BA1\u5199\u4FE1\u7ED9\u6211\u3002"},herbw:{n:"\u767D\u82B7",job:"\u836F\u5E08",lv:3,t:"bath",m:2e3,d:"\u4F60\u7956\u7236\u665A\u5E74\u54B3\u5F97\u5389\u5BB3\uFF0C\u5374\u603B\u628A\u836F\u8BA9\u7ED9\u8FC7\u8DEF\u7684\u4EBA\u3002\u6211\u60F3\u7528\u8FD9\u91CC\u7684\u6C34\u8BD5\u4E00\u4E2A\u65B9\u5B50\uFF0C\u8BF7\u5907\u597D\u836F\u6C64\u3002",q:["\u63D0\u4F9B\u300C\u836F\u6C64\u300D","\u6C34\u6C7D\u5145\u8DB3","\u6CA1\u6709\u6CB9\u70DF"],ok:(i,e)=>[i.rc==="herb",e.damp>=.4,!e.smoke],th:"\u65B9\u5B50\u6210\u4E86\uFF0C\u6211\u7559\u4E00\u4EFD\u7ED9\u4F60\u3002\u8981\u662F\u65E9\u51E0\u5E74\u914D\u51FA\u6765\u5C31\u597D\u4E86\u3002"},taoist:{n:"\u6E05\u865A\u9053\u957F",job:"\u9053\u58EB",lv:5,t:"shrine",m:5e3,d:"\u77F3\u58C1\u4E0A\u90A3\u4EFD\u540D\u5355\uFF0C\u6700\u521D\u662F\u8D2B\u9053\u4E0E\u4F60\u7956\u7236\u4E00\u8D77\u523B\u7684\u3002\u6211\u60F3\u5728\u6700\u9AD8\u5904\u4E3A\u4ED6\u4EEC\u70B9\u4E00\u70B7\u9999\uFF0C\u4E5F\u4E3A\u4ED6\u70B9\u4E00\u70B7\u3002",q:["\u7B2C\u516B\u5C42\u6216\u66F4\u9AD8","\u56DB\u5468\u8DB3\u591F\u5B89\u9759"],ok:(i,e)=>[i.y>=7,e.noise<=.3],th:"\u9999\u5DF2\u7ECF\u70B9\u4E0A\u4E86\u3002\u4ED6\u6258\u6211\u5E26\u7684\u8BDD\u53EA\u6709\u4E00\u53E5\uFF0C\u8BF4\u706F\u4E0D\u8981\u70B9\u5F97\u592A\u65E9\uFF0C\u8D39\u6CB9\u3002"}},Nr={painter:"painter",gourmet:"gourmet",qin:"qin",general:"general",herbw:"herb",taoist:"taoist"},jn={purse:{n:"\u9057\u843D\u7684\u94B1\u888B",d:"\u6253\u626B\u8336\u697C\u65F6\uFF0C\u4F19\u8BA1\u5728\u684C\u4E0B\u6361\u5230\u4E00\u53EA\u6C89\u7538\u7538\u7684\u94B1\u888B\uFF0C\u91CC\u9762\u5927\u7EA6\u6709\u4E8C\u767E\u6587\u3002\u5931\u4E3B\u8FD8\u6CA1\u6709\u56DE\u6765\u3002",o:[["\u6258\u4EBA\u9001\u8FD8",i=>{i.rep+=3},"\u5931\u4E3B\u8FDE\u591C\u8D76\u56DE\u6765\u9053\u8C22\uFF0C\u9022\u4EBA\u4FBF\u8BF4\u8D77\u8FD9\u4EF6\u4E8B\u3002\u540D\u58F0\u63D0\u9AD8\u3002"],["\u6536\u4E0B",i=>{i.money+=200,i.rep-=4},"\u94B1\u6536\u4E0B\u4E86\uFF0C\u4E0D\u8FC7\u7B2C\u4E8C\u5929\u5C31\u6709\u4EBA\u5728\u8BAE\u8BBA\u3002\u83B7\u5F97\u4E8C\u767E\u6587\uFF0C\u540D\u58F0\u4E0B\u964D\u3002"]]},mother:{n:"\u6572\u95E8\u7684\u6BCD\u5B50",d:"\u508D\u665A\u6709\u4E00\u5BF9\u6BCD\u5B50\u6765\u6572\u95E8\uFF0C\u8BF4\u5BB6\u4E61\u906D\u4E86\u6C34\u707E\uFF0C\u60F3\u627E\u4E2A\u5730\u65B9\u843D\u811A\uFF0C\u613F\u610F\u7559\u4E0B\u6765\u5E72\u6D3B\u3002",o:[["\u7559\u4E0B\u5979",(i,e)=>{e.join(i,1)},"\u5979\u628A\u5B69\u5B50\u5B89\u987F\u597D\uFF0C\u5F53\u665A\u5C31\u53BB\u53A8\u623F\u5E2E\u5FD9\u4E86\u3002\u591A\u4E86\u4E00\u4F4D\u4F19\u8BA1\u3002"],["\u9001\u4E9B\u76D8\u7F20",i=>{i.money=Math.max(0,i.money-80),i.rep+=2},"\u4F60\u7ED9\u4E86\u5979\u516B\u5341\u6587\uFF0C\u53C8\u5305\u4E86\u4E9B\u5E72\u7CAE\u3002\u540D\u58F0\u63D0\u9AD8\u3002"]],if:(i,e)=>e.beds(i)>i.staff.length},teaman:{n:"\u6025\u7740\u8131\u624B\u7684\u8336\u5546",d:"\u4E00\u4F4D\u8336\u5546\u7684\u9AA1\u5B50\u75C5\u4E86\uFF0C\u8D70\u4E0D\u52A8\u5C71\u8DEF\uFF0C\u613F\u610F\u628A\u516B\u5341\u4EFD\u8336\u53F6\u4F4E\u4EF7\u8BA9\u7ED9\u4F60\uFF0C\u53EA\u6536\u4E8C\u767E\u6587\u3002",o:[["\u4E70\u4E0B",(i,e)=>{i.money-=200,i.stock.tea=Math.min(e.cap(i),i.stock.tea+80)},"\u8336\u53F6\u5DF2\u7ECF\u642C\u8FDB\u5E93\u623F\u3002"],["\u4E0D\u4E70",()=>{},"\u8336\u5546\u8C22\u8FC7\u4F60\uFF0C\u5750\u5728\u8DEF\u8FB9\u7EE7\u7EED\u7B49\u4EBA\u3002"]],if:i=>i.money>=200},rock:{n:"\u591C\u91CC\u7684\u843D\u77F3",d:"\u6628\u591C\u5C71\u4E0A\u6EDA\u4E0B\u51E0\u5757\u77F3\u5934\uFF0C\u7838\u574F\u4E86\u4E00\u95F4\u623F\u7684\u5C4B\u6A90\u3002",o:[["\u82B1\u94B1\u62A2\u4FEE",(i,e)=>{i.money-=Math.min(i.money,60+i.lv*90)},"\u5DE5\u5320\u4E00\u65E9\u5C31\u8865\u597D\u4E86\u5C4B\u6A90\uFF0C\u6CA1\u6709\u803D\u8BEF\u751F\u610F\u3002"],["\u5148\u505C\u4E1A\u4E24\u5929",(i,e)=>{e.shut(i,2)},"\u90A3\u95F4\u623F\u56F4\u4E86\u8D77\u6765\uFF0C\u4E24\u5929\u540E\u624D\u80FD\u91CD\u65B0\u5F00\u95E8\u3002"]],if:i=>i.rooms.length>6},raise:{n:"\u6DA8\u5DE5\u94B1",d:"\u4E00\u4F4D\u624B\u827A\u4E0D\u9519\u7684\u4F19\u8BA1\u79C1\u4E0B\u6765\u627E\u4F60\uFF0C\u8BF4\u5C71\u4E0B\u6709\u4EBA\u51FA\u66F4\u9AD8\u7684\u5DE5\u94B1\u8BF7\u4ED6\u3002",o:[["\u7ED9\u4ED6\u6DA8\u5DE5\u94B1",(i,e)=>{e.best(i).w+=18},"\u4ED6\u5B89\u5FC3\u7559\u4E86\u4E0B\u6765\uFF0C\u6BCF\u5929\u5DE5\u94B1\u591A\u5341\u516B\u6587\u3002"],["\u529D\u4ED6\u7559\u4E0B",(i,e)=>{e.rnd(i)<.5&&e.quit(i,e.best(i))},"\u4F60\u6CA1\u6709\u7B54\u5E94\u6DA8\u4EF7\uFF0C\u53EA\u597D\u770B\u4ED6\u81EA\u5DF1\u7684\u6253\u7B97\u3002"]],if:(i,e)=>i.staff.length>2&&e.best(i)},poet:{n:"\u5899\u4E0A\u7684\u8BD7",d:"\u6709\u4E2A\u9189\u9152\u7684\u4E66\u751F\u5728\u8336\u697C\u7684\u767D\u5899\u4E0A\u9898\u4E86\u4E00\u9996\u8BD7\uFF0C\u5B57\u5199\u5F97\u5012\u4E0D\u9519\uFF0C\u53EA\u662F\u6CA1\u6709\u4ED8\u9152\u94B1\u3002",o:[["\u7559\u7740\u8FD9\u9996\u8BD7",i=>{i.mod.flow*=1.04},"\u540E\u6765\u9646\u7EED\u6709\u4EBA\u4E13\u7A0B\u6765\u770B\u8FD9\u9762\u5899\u3002\u5BA2\u4EBA\u589E\u52A0\u3002"],["\u8BA9\u4ED6\u8D54\u94B1",i=>{i.money+=120},"\u4E66\u751F\u9152\u9192\u540E\u8D54\u4E86\u4E00\u767E\u4E8C\u5341\u6587\uFF0C\u5899\u4E5F\u91CD\u65B0\u5237\u767D\u4E86\u3002"]]},rival:{n:"\u5C71\u4E0B\u7684\u65B0\u8336\u8086",d:"\u5C71\u811A\u4E0B\u65B0\u5F00\u4E86\u4E00\u95F4\u8336\u8086\uFF0C\u6B63\u5728\u8DEF\u53E3\u62DB\u63FD\u5BA2\u4EBA\uFF0C\u534A\u4EF7\u5356\u8336\u3002",o:[["\u8BF7\u8BF4\u4E66\u4EBA\u5750\u9547",i=>{i.money-=Math.min(i.money,160+i.lv*60),i.rep+=2},"\u8BF4\u4E66\u4EBA\u8FDE\u8BB2\u4E09\u5929\uFF0C\u5BA2\u4EBA\u4E0D\u51CF\u53CD\u589E\u3002\u540D\u58F0\u63D0\u9AD8\u3002"],["\u4E0D\u53BB\u7406\u4F1A",i=>{i.slow=i.day+3},"\u63A5\u4E0B\u6765\u4E09\u5929\uFF0C\u4E0A\u5C71\u7684\u5BA2\u4EBA\u4F1A\u5C11\u4E00\u4E9B\u3002"]],if:i=>i.day>8},officer:{n:"\u5DE1\u68C0\u5230\u8BBF",d:"\u5DE1\u68C0\u5927\u4EBA\u5E26\u7740\u968F\u4ECE\u4E0A\u5C71\uFF0C\u8BF4\u8981\u770B\u770B\u8FD9\u91CC\u7684\u697C\u68AF\u548C\u680F\u6746\u662F\u5426\u7262\u56FA\uFF0C\u987A\u4FBF\u6B47\u811A\u3002",o:[["\u597D\u597D\u62DB\u5F85",i=>{i.money-=Math.min(i.money,150),i.rep+=4},"\u5DE1\u68C0\u5F88\u6EE1\u610F\uFF0C\u56DE\u53BB\u540E\u66FF\u4F60\u8BF4\u4E86\u4E0D\u5C11\u597D\u8BDD\u3002\u82B1\u53BB\u4E00\u767E\u4E94\u5341\u6587\uFF0C\u540D\u58F0\u63D0\u9AD8\u3002"],["\u7167\u5E38\u6536\u94B1",i=>{i.money+=90,i.rep-=1},"\u4ED6\u4ED8\u4E86\u94B1\uFF0C\u6CA1\u6709\u591A\u8BF4\u4EC0\u4E48\u3002"]]}},Ru=["\u7B2C\u4E94\u671F\u6B20\u6B3E\u9001\u5230\u94B1\u5E84\u7684\u90A3\u5929\uFF0C\u638C\u67DC\u628A\u501F\u636E\u7FFB\u8FC7\u6765\u770B\u4E86\u5F88\u4E45\uFF0C\u53C8\u63A8\u8FD8\u7ED9\u4F60\u3002","\u501F\u636E\u80CC\u9762\u6709\u4E00\u884C\u5C0F\u5B57\uFF0C\u662F\u4ED6\u7236\u4EB2\u5199\u7684\uFF1A\u67D0\u5E74\u5927\u96FE\uFF0C\u5FAA\u706F\u800C\u5F52\uFF0C\u6B64\u503A\u4E0D\u5FC5\u50AC\u3002","\u638C\u67DC\u8BF4\uFF0C\u4ED6\u7236\u4EB2\u76F4\u5230\u53BB\u4E16\u524D\u90FD\u5728\u5FF5\u53E8\uFF0C\u5E94\u8BE5\u4EB2\u81EA\u4E0A\u5C71\u9053\u4E00\u58F0\u8C22\u3002","\u90A3\u5929\u665A\u4E0A\uFF0C\u4F60\u628A\u5D16\u8FB9\u7684\u706F\u70B9\u4EAE\u3002\u5C71\u8DEF\u4E0A\u9646\u7EED\u6709\u4EBA\u505C\u4E0B\u811A\u6B65\uFF0C\u62AC\u5934\u770B\u4E86\u4E00\u4F1A\u513F\uFF0C\u53C8\u7EE7\u7EED\u5F80\u4E0A\u8D70\u3002"],Cu=["\u94B1\u5E84\u7684\u4EBA\u6765\u5230\u5C71\u4E0A\uFF0C\u628A\u5C01\u6761\u8D34\u5728\u4E86\u5B85\u9662\u95E8\u53E3\u3002","\u4F19\u8BA1\u4EEC\u6536\u62FE\u884C\u674E\u4E0B\u5C71\uFF0C\u4E34\u8D70\u65F6\u6709\u4EBA\u628A\u5D16\u8FB9\u7684\u706F\u64E6\u4E86\u4E00\u904D\u3002"],Cs={cot:{n:"\u53A2\u623F\u5E8A\u94FA",c:320,lv:1,d:"\u591A\u4F4F\u4E00\u4F4D\u4F19\u8BA1"},stove:{n:"\u6696\u7089",c:450,lv:2,d:"\u4F19\u8BA1\u624B\u827A\u957F\u8FDB\u66F4\u5FEB"},rack:{n:"\u50A8\u7269\u67B6",c:500,lv:2,d:"\u6BCF\u79CD\u8D27\u591A\u5B58\u516D\u5341\u4EFD"},desk:{n:"\u7B97\u76D8",c:700,lv:2,d:"\u5EFA\u9020\u8D39\u7528\u964D\u4F4E\u4E94\u4E2A\u767E\u5206\u70B9"},chart:{n:"\u5C71\u56FE",c:1200,lv:3,d:"\u63A2\u5C71\u5C11\u8D70\u4E00\u5929"},teaset:{n:"\u5F85\u5BA2\u8336\u5E2D",c:1400,lv:3,d:"\u4E0A\u5C71\u7684\u5BA2\u4EBA\u589E\u52A0"},bunk:{n:"\u96D5\u82B1\u5927\u5E8A",c:1800,lv:3,d:"\u591A\u4F4F\u4E24\u4F4D\u4F19\u8BA1"},censer:{n:"\u94DC\u9999\u7089",c:3200,lv:4,d:"\u540D\u58F0\u6BCF\u5929\u81EA\u7136\u63D0\u9AD8\u4E00\u4E9B"},lamp:{n:"\u7956\u7236\u7684\u65E7\u706F",gift:"\u5728\u7011\u5E03\u540E\u7684\u77F3\u6D1E\u627E\u5230",d:"\u4E0A\u5C71\u7684\u5BA2\u4EBA\u589E\u52A0"},scroll:{n:"\u4E91\u6D77\u56FE",gift:"\u987E\u4E91\u5C71\u8D60",d:"\u666F\u8272\u5E26\u6765\u7684\u52A0\u6210\u63D0\u9AD8"},bowl:{n:"\u7B2C\u5341\u4E8C\u53EA\u9762\u7897",gift:"\u94B1\u6EE1\u4ED3\u8D60",d:"\u9762\u9986\u4EF7\u683C\u63D0\u9AD8"},qin:{n:"\u4FEE\u597D\u7684\u7434",gift:"\u6C88\u662D\u8D60",d:"\u8336\u697C\u4EF7\u683C\u63D0\u9AD8"},sword:{n:"\u65E7\u4F69\u5200",gift:"\u97E9\u8001\u5C06\u519B\u8D60",d:"\u96E8\u5929\u4E5F\u80FD\u7EE7\u7EED\u63A2\u5C71"},recipe:{n:"\u6B62\u54B3\u836F\u65B9",gift:"\u767D\u82B7\u8D60",d:"\u5BA2\u623F\u548C\u6C64\u6C60\u4EF7\u683C\u63D0\u9AD8"},bell:{n:"\u94DC\u94C3",gift:"\u6E05\u865A\u9053\u957F\u8D60",d:"\u5C71\u795E\u5E99\u4EF7\u683C\u63D0\u9AD8"}},$n={coin:["\u65E7\u94DC\u94B1","\u94B1\u6587\u5DF2\u7ECF\u78E8\u5E73\uFF0C\u53EA\u5269\u4E0B\u4E00\u4E2A\u65B9\u5B54\u3002"],comb:["\u6843\u6728\u68B3","\u68B3\u80CC\u4E0A\u523B\u7740\u4E00\u6735\u5C0F\u5C0F\u7684\u6885\u82B1\u3002"],shard:["\u9752\u74F7\u6B8B\u7247","\u788E\u53E3\u5F88\u65E7\uFF0C\u91C9\u8272\u4ECD\u50CF\u96E8\u540E\u7684\u5929\u3002"],ink:["\u534A\u622A\u677E\u70DF\u58A8","\u95FB\u8D77\u6765\u8FD8\u6709\u4E00\u70B9\u677E\u6728\u7684\u5473\u9053\u3002"],hook:["\u6302\u706F\u94C1\u94A9","\u548C\u5D16\u8FB9\u90A3\u4E00\u53EA\u662F\u540C\u4E00\u4E2A\u5F0F\u6837\u3002"],flute:["\u7AF9\u7B1B","\u7B2C\u516D\u4E2A\u97F3\u5B54\u88C2\u4E86\uFF0C\u8FD8\u80FD\u5439\u54CD\u3002"],token:["\u9A7F\u7AD9\u6728\u724C","\u8BF4\u660E\u8FD9\u6761\u8DEF\u66FE\u7ECF\u901A\u5F80\u5F88\u8FDC\u7684\u5730\u65B9\u3002"],stone:["\u4E91\u7EB9\u77F3","\u7EB9\u8DEF\u50CF\u4E00\u7247\u6B63\u5728\u6563\u5F00\u7684\u4E91\u3002"],shoe:["\u5B69\u5B50\u7684\u864E\u5934\u978B","\u53EA\u6709\u4E00\u53EA\uFF0C\u9488\u811A\u7EC6\u5BC6\u3002"],letter:["\u6CA1\u6709\u5BC4\u51FA\u7684\u4FE1","\u5B57\u8FF9\u88AB\u6C34\u6D07\u5F00\uFF0C\u53EA\u8BA4\u5F97\u51FA\u300C\u5E73\u5B89\u300D\u4E24\u4E2A\u5B57\u3002"],compass:["\u65E7\u7F57\u76D8","\u6307\u9488\u8F6C\u5F97\u5F88\u6162\uFF0C\u65B9\u5411\u5012\u8FD8\u662F\u51C6\u7684\u3002"],seal:["\u5C0F\u77F3\u5370","\u5370\u6587\u662F\u7956\u7236\u7684\u540D\u5B57\u3002"]};var{W:Sg,H:wg,D:Tg,NX:ns,NY:ts,NZ:ao}=Rl,it=(i,e,t)=>i+","+e+","+t,rt=i=>i.split(",").map(Number),qt=(i,e,t)=>i<0||i>=ns?t<1:e<0?t<Rl.rock[0][i]:e>=ts?t<1:t<Rl.rock[e+1][i],sn=[0,0,4],dp=ns-.2,Fr=(i,e,t)=>Math.max(e,Math.min(t,i)),ye={deck:{n:"\u6728\u53F0",c:80,open:1,d:"\u9732\u5929\u5E73\u53F0\uFF0C\u7528\u6765\u8FDE\u63A5\u9053\u8DEF\u548C\u89C2\u666F\uFF0C\u4E0D\u4F1A\u906E\u6321\u540E\u65B9\u623F\u95F4\u7684\u89C6\u91CE\u3002"},stair:{n:"\u697C\u68AF",c:160,open:1,d:"\u901A\u5F80\u4E0A\u4E00\u5C42\uFF0C\u9876\u7AEF\u81EA\u5E26\u4E00\u5757\u6728\u53F0\u3002\u8BF7\u8BA9\u6728\u53F0\u4E0E\u697C\u4E0A\u7684\u623F\u95F4\u5DE6\u53F3\u6216\u524D\u540E\u76F8\u90BB\u3002"},home:{n:"\u5B85\u9662",c:210,own:1,cap:0,loud:0,d:"\u4F60\u7684\u5BB6\uFF0C\u4E5F\u662F\u4F19\u8BA1\u7684\u4F4F\u5904\uFF0C\u6BCF\u95F4\u53EF\u4F4F\u4E24\u4F4D\u4F19\u8BA1\u3002\u666F\u8272\u8D8A\u597D\u3001\u73AF\u5883\u8D8A\u5B89\u9759\uFF0C\u4F19\u8BA1\u7684\u624B\u827A\u957F\u8FDB\u8D8A\u5FEB\u3002"},tea:{n:"\u8336\u697C",c:240,lv:1,need:"thirst",p:17,cap:3,stay:50,loud:.12,rest:38,d:"\u4F9B\u5BA2\u4EBA\u4F11\u606F\u996E\u8336\u3002\u89C6\u91CE\u8D8A\u5F00\u9614\u3001\u73AF\u5883\u8D8A\u5B89\u9759\uFF0C\u8336\u4EF7\u8D8A\u9AD8\u3002"},food:{n:"\u9762\u9986",c:270,need:"hunger",p:16,cap:4,stay:40,loud:.35,smoke:1,rest:16,d:"\u5468\u56F4\u8D8A\u70ED\u95F9\uFF0C\u751F\u610F\u8D8A\u597D\u3002\u6CB9\u70DF\u4F1A\u5F71\u54CD\u6B63\u4E0A\u65B9\u7684\u4E09\u5C42\u697C\u3002"},shop:{n:"\u6742\u8D27\u94FA",c:300,lv:2,need:"fun",p:20,cap:3,stay:20,loud:.2,rest:0,d:"\u51FA\u552E\u706F\u7B3C\u548C\u571F\u4EA7\u3002\u76F8\u90BB\u7684\u5E97\u94FA\u79CD\u7C7B\u8D8A\u591A\uFF0C\u6536\u5165\u8D8A\u9AD8\u3002"},inn:{n:"\u5BA2\u623F",c:320,lv:2,need:"sleep",p:98,cap:1,stay:540,loud:0,rest:100,d:"\u4F9B\u5BA2\u4EBA\u8FC7\u591C\u3002\u770B\u91CD\u7A97\u5916\u7684\u666F\u8272\uFF0C\u4F1A\u53D7\u566A\u97F3\u3001\u6CB9\u70DF\u548C\u6F6E\u6C14\u5F71\u54CD\u3002"},bath:{n:"\u6C64\u6C60",c:560,lv:3,need:"bath",p:44,cap:3,stay:70,loud:.1,damp:.25,rest:55,d:"\u79BB\u7011\u5E03\u8D8A\u8FD1\uFF0C\u4EF7\u683C\u8D8A\u9AD8\u3002\u4F1A\u4F7F\u76F8\u90BB\u7684\u623F\u95F4\u53D7\u6F6E\u3002"},stage:{n:"\u620F\u53F0",c:700,lv:4,need:"opera",p:19,cap:7,stay:90,loud:1,rest:10,d:"\u566A\u97F3\u5F88\u5927\uFF0C\u4F46\u80FD\u5E26\u52A8\u76F8\u90BB\u7684\u8336\u697C\u548C\u9762\u9986\uFF0C\u53F0\u524D\u7684\u6728\u53F0\u53EF\u4F9B\u89C2\u4F17\u7AD9\u7ACB\u3002"},shrine:{n:"\u5C71\u795E\u5E99",c:620,lv:5,need:"pray",p:26,cap:4,stay:30,loud:.05,rest:5,d:"\u4F4D\u7F6E\u8D8A\u9AD8\uFF0C\u9999\u706B\u8D8A\u65FA\uFF0C\u9700\u8981\u5B89\u9759\u7684\u73AF\u5883\u3002"}},ar=Object.keys(ye),Dl=ar.filter(i=>!ye[i].open&&!ye[i].own),Lu={thirst:"\u60F3\u559D\u8336",hunger:"\u60F3\u5403\u9762",fun:"\u60F3\u901B\u901B",opera:"\u60F3\u542C\u620F",sleep:"\u60F3\u8FC7\u591C",bath:"\u60F3\u6CE1\u6C64",pray:"\u6765\u4E0A\u9999"},Ps=[{k:"porter",n:"\u811A\u592B",w:5,purse:60,st:150,need:{hunger:1,thirst:.7},view:.3},{k:"scholar",n:"\u4E66\u751F",w:4,purse:110,st:85,need:{thirst:1,fun:.3,opera:.3,sleep:.5},view:1.5},{k:"family",n:"\u4E00\u5BB6\u5B50",w:4,purse:150,st:80,need:{hunger:.9,fun:.8,opera:.45,thirst:.5,sleep:.2},view:.8},{k:"pilgrim",n:"\u9999\u5BA2",w:3,purse:100,st:130,need:{pray:1,thirst:.6,hunger:.5},view:.6},{k:"merchant",n:"\u5546\u4EBA",w:2,purse:320,st:65,need:{sleep:.8,bath:.8,hunger:.7,fun:.4,opera:.4},view:1},{k:"fan",n:"\u620F\u8FF7",w:2,purse:170,st:90,need:{opera:1.2,thirst:.8,hunger:.4},view:.4}],or={p_tea:{n:"\u660E\u524D\u8336",d:"\u8336\u697C\u4EF7\u683C\u63D0\u9AD8\u4E94\u6210",on:i=>i.mul.tea*=1.5},p_broth:{n:"\u8001\u6C64\u5E95",d:"\u9762\u9986\u4EF7\u683C\u63D0\u9AD8\u56DB\u6210",on:i=>i.mul.food*=1.4},p_silk:{n:"\u65B0\u88AB\u8925",d:"\u5BA2\u623F\u4EF7\u683C\u63D0\u9AD8\u56DB\u6210",on:i=>i.mul.inn*=1.4},p_troupe:{n:"\u540D\u89D2\u513F",d:"\u620F\u53F0\u4EF7\u683C\u63D0\u9AD8\u516D\u6210\uFF0C\u566A\u97F3\u4E5F\u4F1A\u589E\u5927",on:i=>{i.mul.stage*=1.6,i.mod.loud+=.25}},p_spring:{n:"\u5F15\u4E00\u773C\u70ED\u6CC9",d:"\u6C64\u6C60\u4E0D\u518D\u53D7\u7011\u5E03\u8DDD\u79BB\u5F71\u54CD",on:i=>i.mod.spring=1},p_chimney:{n:"\u9AD8\u70DF\u56F1",d:"\u6CB9\u70DF\u53EA\u5F71\u54CD\u6B63\u4E0A\u65B9\u4E00\u5C42",on:i=>i.mod.smoke=1},p_wall:{n:"\u539A\u677F\u58C1",d:"\u6240\u6709\u566A\u97F3\u51CF\u534A",on:i=>i.mod.quiet*=.5},p_stall:{n:"\u8D76\u96C6",d:"\u9762\u9986\u548C\u6742\u8D27\u94FA\u6BCF\u6709\u4E00\u79CD\u76F8\u90BB\u5E97\u94FA\uFF0C\u4EF7\u683C\u518D\u63D0\u9AD8\u4E00\u6210\u4E94",on:i=>i.mod.adj+=.15},p_lift:{n:"\u6ED1\u7AFF",d:"\u5BA2\u4EBA\u4E0A\u697C\u6D88\u8017\u7684\u4F53\u529B\u51CF\u5C11\u56DB\u6210",on:i=>i.mod.climb*=.6},p_beam:{n:"\u5927\u6728\u5320",d:"\u60AC\u7A7A\u5EFA\u9020\u53EF\u591A\u4F38\u51FA\u4E00\u683C\uFF0C\u5EFA\u9020\u8D39\u7528\u964D\u4F4E\u4E00\u6210",on:i=>{i.mod.reach+=1,i.mod.cost*=.9}},p_fame:{n:"\u6E38\u8BB0",d:"\u5BA2\u4EBA\u6570\u91CF\u589E\u52A0\u4E09\u6210",on:i=>i.mod.flow*=1.3},p_view:{n:"\u671B\u4E91\u4EAD",d:"\u666F\u8272\u5E26\u6765\u7684\u52A0\u6210\u63D0\u9AD8\u56DB\u6210",on:i=>i.mod.view*=1.4},p_incense:{n:"\u5F00\u5149",d:"\u5C71\u795E\u5E99\u6BCF\u9AD8\u4E00\u5C42\uFF0C\u4EF7\u683C\u518D\u63D0\u9AD8\u4E00\u6210",on:i=>i.mod.shrine+=.1}},pp=Object.keys(or),Ds={sun:{n:"\u6674",w:5,f:1,m:{},d:""},sea:{n:"\u4E91\u6D77",w:2,f:1.1,m:{tea:1.3,inn:1.25},d:"\u4E91\u6D77\u6F2B\u4E0A\u5C71\u8170\uFF0C\u6765\u770B\u666F\u7684\u5BA2\u4EBA\u589E\u591A\uFF0C\u8336\u697C\u548C\u5BA2\u623F\u7684\u4EF7\u683C\u4E0A\u6DA8\u3002"},rain:{n:"\u96E8",w:2.2,f:.75,m:{tea:1.3,bath:1.4,inn:1.2},d:"\u5C71\u8DEF\u6E7F\u6ED1\uFF0C\u5BA2\u4EBA\u51CF\u5C11\uFF0C\u4F46\u8336\u697C\u3001\u6C64\u6C60\u548C\u5BA2\u623F\u7684\u4EF7\u683C\u4E0A\u6DA8\u3002"},fair:{n:"\u5E99\u4F1A",w:1.4,f:1.35,m:{shrine:1.4,shop:1.3,stage:1.2},g:{pilgrim:3,fan:2},d:"\u9999\u5BA2\u548C\u620F\u8FF7\u7EB7\u7EB7\u4E0A\u5C71\uFF0C\u5C71\u795E\u5E99\u3001\u6742\u8D27\u94FA\u548C\u620F\u53F0\u7684\u4EF7\u683C\u4E0A\u6DA8\u3002"},caravan:{n:"\u5546\u961F",w:1.4,f:1.05,m:{inn:1.15},g:{merchant:5},d:"\u6709\u5546\u961F\u9014\u7ECF\u6B64\u5730\uFF0C\u51FA\u624B\u9614\u7EF0\u7684\u5546\u4EBA\u589E\u591A\u3002"}},vn=i=>Ds[i.wx]||Ds.sun,Eg=(i,e)=>{if(e<3)return"sun";let t=Object.keys(Ds).filter(s=>s==="sun"||s!==i.nx),n=_t(i)*t.reduce((s,r)=>s+Ds[r].w,0);for(let s of t)if((n-=Ds[s].w)<=0)return s;return"sun"},_t=i=>{i.rs=i.rs+1831565813|0;let e=Math.imul(i.rs^i.rs>>>15,1|i.rs);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296};function ss(i=1,e=!1){let t={v:2,lv:e?5:1,staff:[],pool:[],sid:1,stock:{tea:40,rice:40,ware:0,wood:0},auto:{tea:60,rice:60,ware:40,wood:40},mk:{tea:1,rice:1,ware:1,wood:1},sites:[],out:null,rcs:["t0","f0","s0","b0"],pages:0,vdone:[],vip:null,vday:0,evs:[],ask:null,evday:3,owe:0,slow:0,paid:0,due:0,grace:1,deco:{},fp:{},own:[],curio:[],miss:{},missY:{},led:null,rs:i|0,free:e,wx:"sun",nx:"sun",day:1,min:480,money:e?999999:1400,rep:10,rooms:[],nid:1,guests:[],gid:1,spawn:0,mul:Object.fromEntries(Dl.map(n=>[n,1])),mod:{loud:0,spring:0,smoke:3,quiet:1,adj:0,climb:1,reach:0,cost:1,flow:1,view:1,shrine:0},plans:[],offer:null,cnt:{top:0,sleep:0,all:0,maxg:0,maxi:0},today:{inc:0,guests:0,up:0},hist:[]};return t.led=Zu(),Ls(t),t}function Ls(i){Object.defineProperty(i,"grid",{value:new Map,enumerable:!1,writable:!0,configurable:!0});for(let e of i.rooms)for(let t of e.cells)i.grid.set(t,e);Object.defineProperty(i,"homes",{get:()=>i.rooms.reduce((e,t)=>e+(t.t==="home"?t.n:0),0),enumerable:!1,configurable:!0}),Ni(i)}var ai=(i,e,t,n)=>i.grid.get(it(e,t,n)),rr=(i,e,t,n)=>e>=0&&e<ns&&n>=0&&n<ao&&t>=0&&t<ts&&!qt(e,t,n)&&!(e===3&&t===0&&n===4&&!i.free)&&(!!ai(i,e,t,n)||qt(e,t-1,n));function Pl(i,e,t,n){for(let s=1;s<=4;s++){if(qt(e,t-s,n))return s-1;if(ai(i,e,t-s,n)||t-s<-1)return-1}return-1}function Ag(i,e,t,n,s){let r=(c,l,h)=>ai(i,c,l,h)||s&&s.has(it(c,l,h));if(qt(e,t-1,n))return 0;let a=ai(i,e,t-1,n);if(a)return a.sup||0;if(Pl(i,e,t,n)>=0)return 0;let o=99;if(n>0&&qt(e,t,n-1))return 1;for(let[c,l]of[[e,n-1],[e-1,n],[e+1,n]]){let h=ai(i,c,t,l);h&&c>=0&&(o=Math.min(o,(h.sup||0)+1))}return o}var Ai=(i,e)=>i.own.includes(e),Du={food:"bowl",tea:"qin",inn:"recipe",bath:"recipe",shrine:"bell"},Rg=(i,e)=>i.rooms.reduce((t,n)=>t+(ye[n.t].open===ye[e].open?n.n:0),0),Or=(i,e,t,n)=>i.free?0:Math.round(ye[e].c*t*(1+n*.07)*(1+Rg(i,e)*(ye[e].open?.006:.03))*i.mod.cost*(Ai(i,"desk")?.95:1)/5)*5;function oo(i,e,t){let[n,s,r]=i;if(t==="stair")return[i];let a=Math.sign(e[0]-n),o=Math.min(4,Math.abs(e[0]-n)),c=[];for(let l=0;l<=o;l++)c.push([n+a*l,s,r]);return c.sort((l,h)=>l[0]-h[0])}var Br=(i,e)=>i.free||!ye[e].lv||i.lv>=ye[e].lv;function lo(i,e,t){let n=t[0][1],s=0,r=99;if(!Br(i,e))return{ok:0,m:`\u5B85\u9662\u5347\u4E3A\u300C${ri[ye[e].lv].n}\u300D\u540E\u5F00\u653E`};if(n>=ri[i.lv].h||e==="stair"&&n+1>=ri[i.lv].h)return{ok:0,m:`\u76EE\u524D\u6700\u9AD8\u53EF\u5EFA${ri[i.lv].h}\u5C42\uFF0C\u5347\u7EA7\u5B85\u9662\u540E\u53EF\u4EE5\u66F4\u9AD8`};for(let[h,m,f]of t){if(h<0||h>=ns||m<0||m>=ts||f<0||f>=ao)return{ok:0,m:"\u8D85\u51FA\u53EF\u5EFA\u9020\u8303\u56F4"};if(qt(h,m,f))return{ok:0,m:"\u6B64\u5904\u662F\u5C71\u4F53"};if(ai(i,h,m,f))return{ok:0,m:"\u6B64\u5904\u5DF2\u6709\u5EFA\u7B51"};if(h===sn[0]&&m===0&&f===sn[2])return{ok:0,m:"\u5C71\u95E8\u524D\u9700\u8981\u4FDD\u7559\u901A\u9053"};if(!i.free&&m===0&&f===sn[2]&&h<4)return{ok:0,m:"\u8FD9\u91CC\u662F\u8D27\u573A\u548C\u8FCE\u5BA2\u7684\u7A7A\u5730"};let u=ai(i,h,m-1,f);if(e==="stair"&&(m+1>=ts||qt(h,m+1,f)))return{ok:0,m:"\u4E0A\u65B9\u6CA1\u6709\u7A7A\u95F4\uFF0C\u65E0\u6CD5\u4FEE\u5EFA\u697C\u68AF"};if(u&&u.t==="shrine")return{ok:0,m:"\u5C71\u795E\u5E99\u4E0A\u65B9\u4E0D\u80FD\u518D\u5EFA\u9020"}}if(e==="home"&&!i.free&&i.homes+t.length>ri[i.lv].hm)return{ok:0,m:`\u300C${ri[i.lv].n}\u300D\u6700\u591A\u4FEE\u5EFA${ri[i.lv].hm}\u95F4\u5B85\u9662`};let a=t.map(h=>Ag(i,...h));r=Math.min(...a),s=Math.max(...a.map((h,m)=>Math.min(h,r+Math.min(...a.map((f,u)=>f===r?Math.abs(m-u):99)))));let o=2+i.mod.reach;if(s>o)return{ok:0,m:r>90?"\u4E0B\u65B9\u7F3A\u5C11\u652F\u6491":"\u60AC\u7A7A\u4F38\u51FA\u8FC7\u8FDC\uFF0C\u65E0\u6CD5\u652F\u6491"};let c=0;for(let[h,,m]of t){let f=0;for(;ai(i,h,n-1-f,m);)f++;c=Math.max(c,f)}if(s>0&&c>=5-Math.min(2,s))return{ok:0,m:"\u60AC\u7A7A\u7684\u5E95\u5C42\u65E0\u6CD5\u627F\u53D7\u66F4\u591A\u697C\u5C42"};let l=Or(i,e,t.length,n);return i.money<l?{ok:0,c:l,sup:s,m:"\u91D1\u94B1\u4E0D\u8DB3"}:{ok:1,c:l,sup:s}}function Nu(i,e,t,n,s){let r={id:i.nid++,t:e,x:t[0][0],y:t[0][1],z:t[0][2],n:t.length,cells:t.map(a=>it(...a)),sup:n,paid:s,inc:0,use:0,last:0};i.rooms.push(r);for(let a of r.cells)i.grid.set(a,r);return r}function co(i){let e=0;for(let t of i.rooms.slice())t.t==="stair"&&t.y+1<ts&&!qt(t.x,t.y+1,t.z)&&!ai(i,t.x,t.y+1,t.z)&&(Nu(i,"deck",[[t.x,t.y+1,t.z]],t.sup,0).auto=1,e++);return e&&Ni(i),e}function es(i,e,t){let n=lo(i,e,t);if(!n.ok)return n;i.money-=n.c,i.led.build+=n.c;let s=Nu(i,e,t,n.sup,n.c);return e==="stair"&&co(i),!i.free&&!ye[e].open&&(s.wip=60+40*s.n),Ni(i),Ri(i),{ok:1,room:s,c:n.c}}var Fu=(i,e)=>{let t=Bl(i).d;return e.some(([n,s,r])=>t.has(it(n,s,r))||[[1,0],[-1,0],[0,1],[0,-1]].some(([a,o])=>t.has(it(n+a,s,r+o))))};function Il(i,e){if(Is(i,e))return{ok:0,steps:[],c:0};let t=new Set,n=new Set(e.cells),s=JSON.stringify({...i,guests:[],hist:[]});for(let r=0;r<24;r++){let a=new Map,o=new Map,c=new Set;for(let y of Bl(i).d.keys())a.set(y,0);let l=null;for(;;){let y=null,E=1e9;for(let[A,N]of a)!c.has(A)&&N<E&&(E=N,y=A);if(!y)break;if(n.has(y)){l=y;break}c.add(y);let[M,b,_]=rt(y),x=ai(i,M,b,_),S=(A,N,L,I,U)=>{if(A<0||A>=ns||N<0||N>=ts||L<0||L>=ao||qt(A,N,L))return;let G=it(A,N,L),j=rr(i,A,N,L);if(!j&&t.has(G))return;let V=E+I+(j?.01:U?1:ye.deck.c);a.get(G)<=V||(a.set(G,V),o.set(G,[y,U]))};for(let[A,N]of[[1,0],[-1,0],[0,1],[0,-1]])S(M+A,b,_+N,0,0);x&&x.t==="stair"?S(M,b+1,_,0,0):(!x||x.t==="deck"&&x.n===1)&&!t.has("^"+y)&&!(M===sn[0]&&b===0&&_===sn[2])&&S(M,b+1,_,ye.stair.c,1);let R=ai(i,M,b-1,_);R&&R.t==="stair"?S(M,b-1,_,0,0):!R&&b>0&&!qt(M,b-1,_)&&!t.has("^"+it(M,b-1,_))&&S(M,b-1,_,ye.stair.c,2)}if(!l)return null;let h=[];for(let y=l;y;y=o.has(y)?o.get(y)[0]:null)h.push([y,o.has(y)?o.get(y)[1]:0]);h.reverse();let m=new Map;h.forEach(([y,E],M)=>{E===1&&m.set(h[M-1][0],"stair"),E===2?m.set(y,"stair"):!rr(i,...rt(y))&&!m.has(y)&&m.set(y,"deck")});let f=JSON.parse(s);Ls(f),f.money=1e9;let u=[...m],p=null,v=u.slice(),g=0;for(;v.length&&g++<60;){let y=v.length;if(v=v.filter(([E,M])=>{let b=rt(E),_=ai(f,...b);return _&&M==="deck"?!1:_&&M==="stair"?(_.t==="stair"||mp(f,_),!1):!es(f,M,[b]).ok}),v.length===y){p=v[0];break}}if(p){t.add(p[0]),p[1]==="stair"&&t.add("^"+p[0]);continue}let d=f.rooms.find(y=>y.id===e.id);if(!Is(f,d)){t.add(u[0]?u[0][0]:"");continue}return{ok:1,steps:u,c:i.free?0:1e9-f.money}}return null}function mp(i,e){let t=[e.x,e.y,e.z];i.rooms.splice(i.rooms.indexOf(e),1),i.grid.delete(it(...t));let n=Or(i,"stair",1,e.y);i.money-=n,Nu(i,"stair",[t],e.sup,n+e.paid),co(i),Ni(i)}function Uu(i,e){let t=Il(i,e);if(!t||!t.ok)return{m:"\u9644\u8FD1\u6CA1\u6709\u5408\u9002\u7684\u4F4D\u7F6E\uFF0C\u8BF7\u624B\u52A8\u4FEE\u5EFA"};if(i.money<t.c)return{m:"\u91D1\u94B1\u4E0D\u8DB3"};let n=t.steps,s=0,r=new Set;for(;n.length&&s++<60;)n=n.filter(([a,o])=>{let c=rt(a),l=ai(i,...c);return r.add(c[1]),l&&o==="deck"?!1:l?(l.t!=="stair"&&mp(i,l),!1):!es(i,o,[c]).ok});return{ok:1,c:t.c,ys:[...r]}}function Pu(i,e){for(let n of e.cells){let[s,r,a]=rt(n);if(ai(i,s,r+1,a))return"\u4E0A\u65B9\u8FD8\u6709\u5EFA\u7B51\uFF0C\u65E0\u6CD5\u62C6\u9664"}return i.rooms.filter(n=>n!==e&&n.y===e.y&&n.sup>0).some(n=>n.sup>e.sup&&n.cells.some(s=>{let[r,,a]=rt(s);return e.cells.some(o=>{let[c,,l]=rt(o);return Math.abs(c-r)+Math.abs(l-a)===1})}))?"\u76F8\u90BB\u7684\u60AC\u7A7A\u5EFA\u7B51\u4F9D\u9760\u5B83\u652F\u6491\uFF0C\u65E0\u6CD5\u62C6\u9664":""}function Ou(i,e){if(e.t==="home"&&!i.free&&In(i)-e.n*2<i.staff.length)return"\u4F19\u8BA1\u8FD8\u4F4F\u5728\u8FD9\u91CC\uFF0C\u5E8A\u4F4D\u4E0D\u8DB3\u65F6\u65E0\u6CD5\u62C6\u9664";if(e.t==="stair"){let s=ai(i,e.x,e.y+1,e.z);s&&s.auto&&!Pu(i,s)&&(i.rooms.splice(i.rooms.indexOf(s),1),s.cells.forEach(r=>i.grid.delete(r)),Ni(i))}let t=Pu(i,e);if(t)return t;i.rooms.splice(i.rooms.indexOf(e),1),e.cells.forEach(s=>i.grid.delete(s));for(let s of i.staff)s.r===e.id&&(s.r=0);for(let s of e.cells)delete i.deco[s];let n=Math.round(e.paid*.6);i.money+=i.free?0:n;for(let s of i.guests)(s.in===e.id||s.go===e.id)&&(s.in=0,s.go=0,s.path=null,s.wait=0);return Ni(i),Ri(i),""}var Bu=new WeakMap;function Ni(i){Bu.set(i,{fx:new Map,dist:null})}function to(i,e,t,n){let s=1;for(let r=n+1;r<ao+1;r++){if(qt(e,t,r))return .05;let a=ai(i,e,t,r);a&&(s*=ye[a.t].open?.8:.28)}return s}function ho(i,e,t,n){let s=t[0][1],r=ye[e],a=[];if(r.open)return{q:1,list:a,view:Math.max(...t.map(v=>to(i,...v)))*(1+s*.09)};let o=0;for(let v of t)o=Math.max(o,to(i,...v));o*=(.55+s*.13)*i.mod.view;let c=0,l=0,h=Fr(1-(dp-t[t.length-1][0])/5,0,1),m=new Set,f=0;for(let v of i.rooms){if(v===n)continue;let g=ye[v.t],d=99;for(let y of v.cells){let[E,M,b]=rt(y);for(let[_,x,S]of t){let R=M-x,A=Math.hypot(E-_,R*1.1,b-S);d=Math.min(d,A),g.smoke&&E===_&&Math.abs(b-S)<2&&x>M&&x-M<=i.mod.smoke&&(l=Math.max(l,1-(x-M-1)*.3))}}g.loud&&(c+=(g.loud+(v.t==="stage"?i.mod.loud:0))/(1+d*d*.45)),g.damp&&d<1.6&&(h=Math.max(h,.4)),d<1.6&&!g.open&&!g.own&&v.t!==e&&m.add(v.t),v.t===e&&d<3.3&&(f+=v.n),v.t==="stage"&&d<2.3&&v.y===s&&(m.stage=1)}c=Fr(c*i.mod.quiet,0,1.2);let u=(v,g)=>{Math.abs(g-1)>.03&&a.push([v,g])};if(e==="home"&&(u("\u98CE\u666F",.7+o*.5),u("\u566A\u97F3",1-.5*Math.min(1,c)),l&&u("\u6CB9\u70DF",1-l*.4)),e==="tea"&&(u("\u98CE\u666F",.6+o*.75),u("\u566A\u97F3",1-.5*Math.min(1,c)),m.stage&&u("\u90BB\u8FD1\u620F\u53F0",1.7)),e==="food"&&(u("\u98CE\u666F",.85+o*.2),u("\u70ED\u95F9",1+Math.min(1,c)*.3),u("\u76F8\u90BB\u5E97\u94FA",1+m.size*(.1+i.mod.adj)),m.stage&&u("\u90BB\u8FD1\u620F\u53F0",1.35)),e==="shop"&&(u("\u76F8\u90BB\u5E97\u94FA",.8+m.size*(.2+i.mod.adj)),u("\u70ED\u95F9",1+Math.min(1,c)*.2)),e==="inn"&&(u("\u7A97\u5916\u666F\u8272",.45+o*.85),u("\u566A\u97F3",1-.7*Math.min(1,c)),l&&u("\u6CB9\u70DF",1-l*.5),h>.1&&u("\u6F6E\u6C14",1-h*.35)),e==="bath"&&(u("\u6C34\u6C7D",i.mod.spring?1.9:.75+h*1.15),u("\u98CE\u666F",.65+o*.6),l&&u("\u6CB9\u70DF",1-l*.3)),e==="stage"){u("\u76F8\u90BB\u8336\u697C\u9762\u9986",.8+[...m].filter(g=>g==="tea"||g==="food").length*.35);let v=0;for(let g of i.rooms)g.t==="deck"&&g.y===s&&g.cells.some(d=>{let[y,,E]=rt(d);return t.some(M=>Math.abs(M[0]-y)+Math.abs(M[2]-E)<=1)})&&(v+=g.n);u("\u53F0\u524D\u6728\u53F0",1+Math.min(4,v)*.1)}e==="shrine"&&(u("\u6240\u5728\u9AD8\u5EA6",.55+s*(.15+i.mod.shrine)),u("\u566A\u97F3",1-.6*Math.min(1,c)),l&&u("\u6CB9\u70DF",1-l*.4));for(let v in Kt)Kt[v].f[e]&&Object.keys(i.deco).some(g=>{if(i.deco[g]!==v)return!1;let[d,y,E]=rt(g);return t.some(([M,b,_])=>y===b&&Math.hypot(d-M,E-_)<1.6)})&&u(Kt[v].n,Kt[v].f[e]);s&&e!=="shrine"&&e!=="home"&&u("\u697C\u5C42\u9AD8\u5EA6",1+s*.06),f&&e!=="home"&&u("\u9644\u8FD1\u540C\u7C7B\u5E97\u94FA",Math.max(.45,1-f*.07));let p=i.mul[e]||1;p!==1&&a.push(["\u56FE\u7EB8",i.mul[e]]);for(let v of a)v[0]!=="\u56FE\u7EB8"&&(p*=v[1]);return{q:Fr(p,.2,9),list:a,view:o,noise:c,smoke:l,damp:h,near:[...m].length}}function is(i,e){let t=Bu.get(i),n=t.fx.get(e.id);return n||(n=ho(i,e.t,e.cells.map(rt),e),t.fx.set(e.id,n)),n}var Kt={bonsai:{n:"\u677E\u6811\u76C6\u666F",c:180,f:{tea:1.15,inn:1.12,home:1.1},d:"\u76F8\u90BB\u7684\u8336\u697C\u3001\u5BA2\u623F\u548C\u5B85\u9662\u66F4\u53D7\u6B22\u8FCE\u3002"},lantern:{n:"\u77F3\u706F",c:160,f:{food:1.12,shop:1.12,stage:1.1},d:"\u76F8\u90BB\u7684\u9762\u9986\u3001\u6742\u8D27\u94FA\u548C\u620F\u53F0\u66F4\u53D7\u6B22\u8FCE\u3002"},cat:{n:"\u82B1\u732B",c:260,f:{tea:1.1,inn:1.1,home:1.25},d:"\u76F8\u90BB\u7684\u8336\u697C\u548C\u5BA2\u623F\u66F4\u53D7\u6B22\u8FCE\uFF0C\u4F19\u8BA1\u7684\u624B\u827A\u4E5F\u957F\u8FDB\u66F4\u5FEB\u3002"},crane:{n:"\u767D\u9E64",c:900,site:"crane",f:{bath:1.2,shrine:1.2,inn:1.15},d:"\u76F8\u90BB\u7684\u6C64\u6C60\u3001\u5C71\u795E\u5E99\u548C\u5BA2\u623F\u66F4\u53D7\u6B22\u8FCE\u3002"}},Ll=(i,e)=>i.free||i.lv>=3&&(!Kt[e].site||i.sites.includes(Kt[e].site));function ku(i,e,t){let n=i.grid.get(t);if(!n||n.t!=="deck")return{m:"\u88C5\u9970\u53EA\u80FD\u653E\u5728\u6728\u53F0\u4E0A"};let[s,r,a]=rt(t),o=i.grid.get(it(s,r-1,a));if(o&&o.t==="stair")return{m:"\u697C\u68AF\u53E3\u9700\u8981\u4FDD\u7559\u901A\u9053"};if(i.deco[t])return{m:"\u8FD9\u91CC\u5DF2\u6709\u88C5\u9970"};let c=i.free?0:Kt[e].c;return i.money<c?{m:"\u91D1\u94B1\u4E0D\u8DB3"}:(i.money-=c,i.led.build+=c,i.deco[t]=e,Ni(i),{ok:1,c,y:r})}function zu(i,e){i.deco[e]&&(i.money+=i.free?0:Math.round(Kt[i.deco[e]].c*.6),delete i.deco[e],Ni(i))}var up="\u9648\u6797\u5468\u5434\u90D1\u738B\u51AF\u6768\u8BB8\u4F55\u5415\u65BD\u5F20\u5B54\u66F9\u4E25\u91D1\u9B4F\u9676\u59DC\u8C22\u90B9\u82CF\u6F58\u845B\u8303\u5F6D\u9C81\u97E6\u9A6C\u65B9\u4FDE\u4EFB\u8881\u67F3",fp=["\u963F\u798F","\u9752\u5C71","\u6625\u751F","\u957F\u987A","\u77F3\u5934","\u5927\u6709","\u6E05\u6CC9","\u963F\u8D35","\u5B88\u7530","\u6765\u559C","\u5C0F\u5DDD","\u6C34\u751F","\u5C0F\u6EE1","\u79CB\u6708","\u5DE7\u4E91","\u51AC\u6885","\u5C0F\u6843","\u6708\u5A25","\u91C7\u83B2","\u7389\u7AF9"],Mn={quick:["\u52E4\u5FEB","\u53EF\u591A\u7167\u770B\u4E00\u95F4\u623F"],sweet:["\u5634\u751C","\u5BA2\u4EBA\u66F4\u6EE1\u610F"],thrifty:["\u8282\u4FED","\u7528\u6599\u51CF\u5C11\u56DB\u5206\u4E4B\u4E00"],keen:["\u597D\u5B66","\u624B\u827A\u957F\u8FDB\u66F4\u5FEB"],legs:["\u811A\u529B\u597D","\u63A2\u5C71\u5C11\u8D70\u4E00\u5929"],plain:["\u8E0F\u5B9E","\u5DE5\u94B1\u8F83\u4F4E"]},rs=i=>Math.round((i.tr==="plain"?.75:1)*[30,50,78,115,165,230][i.lv])+(i.w||0);function io(i,e,t){let n=Math.floor(_t(i)*fp.length),s=up[Math.floor(_t(i)*up.length)]+fp[n],r=Object.keys(Mn),a=Dl.filter(o=>Br(i,o));return{id:i.sid++,n:s,k:a[Math.floor(_t(i)*a.length)],lv:e+Math.floor(_t(i)*(t-e+1)),xp:0,tr:r[Math.floor(_t(i)*r.length)],r:0,w:0,m:n>11?1:[0,2,3][Math.floor(_t(i)*3)]}}var In=i=>i.homes*2+(i.bed0||0)+(Ai(i,"cot")?1:0)+(Ai(i,"bunk")?2:0);function Gu(i,e){let t=Cs[e];return!t||t.gift||Ai(i,e)?"\u5DF2\u7ECF\u6709\u4E86":i.lv<t.lv?"\u5B85\u9662\u7B49\u7EA7\u4E0D\u8DB3":i.money<t.c?"\u91D1\u94B1\u4E0D\u8DB3":(i.money-=t.c,i.led.build+=t.c,i.own.push(e),Ni(i),"")}function uo(i){i.pool=[];for(let e=0;e<3;e++){let t=io(i,1,i.lv>=4?3:i.lv>=2?2:1);t.m!==1&&(t.m=[0,2,3][(e+i.day)%3]),i.pool.push(t)}}var kr=i=>rs(i)*2;function Hu(i,e){let t=i.pool.find(s=>s.id===e);if(!t)return"";if(i.staff.length>=In(i))return"\u5E8A\u4F4D\u4E0D\u8DB3\uFF0C\u8BF7\u6269\u5EFA\u5B85\u9662";let n=kr(t);return i.money<n?"\u91D1\u94B1\u4E0D\u8DB3":(i.money-=n,i.led.wage+=n,i.pool.splice(i.pool.indexOf(t),1),i.staff.push(t),Ri(i),"")}function fo(i,e){i.staff.splice(i.staff.indexOf(e),1),i.out&&i.out.w===e.id&&(i.out=null),Ri(i)}var _n=(i,e)=>i.staff.filter(t=>t.r===e.id),lr=i=>Math.ceil(i.n/3),Iu=(i,e)=>i.out&&i.out.w===e.id,no=(i,e)=>i.k===e?i.lv:Math.max(0,i.lv-2);function Ri(i){if(!i.free){for(let e of i.staff)(!(e.r&&i.rooms.find(n=>n.id===e.r))||Iu(i,e))&&(e.r=0);for(let e of i.rooms){if(ye[e.t].open||ye[e.t].own)continue;let t=lr(e)-_n(i,e).length;for(;t-- >0;){let n=i.staff.filter(s=>!s.r&&!Iu(i,s)&&!s.hold).sort((s,r)=>no(r,e.t)-no(s,e.t));if(!n.length)return;n[0].r=e.id}}}}function po(i,e,t){if(e.hold=!t,e.r=0,t){let n=_n(i,t);n.length>=lr(t)&&(n.sort((s,r)=>no(s,t.t)-no(r,t.t))[0].r=0),e.r=t.id}Ri(i)}var Vu=(i,e)=>i.free?e.n:Math.min(e.n,_n(i,e).reduce((t,n)=>t+(n.tr==="quick"?4:3),0)),mo=(i,e)=>{let t=_n(i,e);return t.length?t.reduce((n,s)=>n+no(s,e.t),0)/t.length:0},Ln={tea:"tea",food:"rice",shop:"ware",bath:"wood"},Ns={tea:"\u8336\u53F6",rice:"\u7C73\u9762",ware:"\u571F\u4EA7",wood:"\u67F4\u70AD"},gp={tea:5,rice:5,ware:8,wood:12},Wu=i=>i.rc||{tea:"t0",food:"f0",shop:"s0",bath:"b0"}[i.t],Gi=i=>60+i.lv*60+(Ai(i,"rack")?60:0),Ur=(i,e)=>Math.max(1,Math.round(gp[e]*i.mk[e]));function Nl(i,e,t){if(t=Math.min(Math.round(t),Math.floor(Gi(i)-i.stock[e]),Math.floor(i.money/Ur(i,e))),t<=0)return 0;let n=t*Ur(i,e);return i.money-=n,i.led.buy+=n,i.stock[e]+=t,i.mk[e]=Math.min(2,i.mk[e]+t/700),t}function yn(i,e){if(i.free||ye[e.t].open)return"";if(ye[e.t].own)return e.wip>0?"wip":"";if(e.wip>0)return"wip";if(e.shut>i.day)return"shut";if(!Vu(i,e))return"staff";let t=Ln[e.t];return t&&i.stock[t]<1?"stock":""}var so=[["\u5E73\u4EF7",.78],["\u5BFB\u5E38\u4EF7",1],["\u4E0A\u7B49\u4EF7",1.35]],xp=[1,1,1.22,1.5],Fl=(i,e)=>{let t=[],n=mo(i,e);i.free||t.push(["\u4F19\u8BA1\u624B\u827A",.82+.09*n]),Du[e.t]&&Ai(i,Du[e.t])&&t.push([Cs[Du[e.t]].n,1.15]),(e.lv||1)>1&&t.push(["\u623F\u95F4\u7B49\u7EA7",xp[e.lv]]);let s=tn[e.rc];return s&&s.p!==1&&t.push([s.n,s.p]),e.pr!=null&&e.pr!==1&&t.push([so[e.pr][0],so[e.pr][1]]),vn(i).m[e.t]&&t.push(["\u4ECA\u65E5\u6709"+vn(i).n,vn(i).m[e.t]]),t},zr=(i,e)=>Math.max(1,Math.round(ye[e.t].p*Fl(i,e).reduce((t,n)=>t*n[1],is(i,e).q))),nr=i=>Math.round(ye[i.t].c*i.n*[0,1.3,2.8][i.lv||1]/5)*5;function Ul(i,e){let t=e.lv||1;return t>=3?"\u5DF2\u662F\u6700\u9AD8\u7B49\u7EA7":!i.free&&i.lv<(t===1?2:4)?`\u5B85\u9662\u5347\u4E3A\u300C${ri[t===1?2:4].n}\u300D\u540E\u5F00\u653E`:!i.free&&mo(i,e)<t+1?`\u9700\u8981\u4F19\u8BA1\u624B\u827A\u8FBE\u5230${t===1?"\u4E8C":"\u4E09"}\u7EA7`:!i.free&&i.money<nr(e)?"\u91D1\u94B1\u4E0D\u8DB3":""}function qu(i,e){let t=Ul(i,e);return t||(i.free||(i.money-=nr(e),i.led.build+=nr(e),e.paid+=nr(e)),e.lv=(e.lv||1)+1,"")}var Gr=i=>i.lv<5?ri[i.lv+1]:null,Hr=i=>{let e=Gr(i);return e?e.need(i).map(([t,n,s])=>[t,Math.floor(n),s,n>=s]):[["\u8FD8\u6E05\u6B20\u6B3E",i.paid,5,i.paid>=5],["\u62DB\u5F85\u65E7\u8BC6",i.vdone.length,6,i.vdone.length>=6],["\u7956\u7236\u7684\u624B\u672D",i.pages,5,i.pages>=5]]};function Xu(i){let e=Gr(i);return!e||i.free?"\u5DF2\u662F\u6700\u9AD8\u7B49\u7EA7":Hr(i).some(t=>!t[3])?"\u6761\u4EF6\u5C1A\u672A\u6EE1\u8DB3":i.money<e.c?"\u91D1\u94B1\u4E0D\u8DB3":(i.money-=e.c,i.led.build+=e.c,i.lv++,i.owe++,uo(i),i.lv===2&&(i.stock.ware=30,i.vday=i.day+1),i.lv===3&&(i.stock.wood=30),Ni(i),"")}var Vr=i=>i.paid<5?Lr[i.paid]+(i.due||0):0,Fs=i=>(i.paid+1)*10+(i.shift||0);function go(i){let e=Vr(i);return!e||i.money<e?0:(i.money-=e,i.led.debt+=e,i.paid++,i.due=0,i.grace=1,e)}var cr=(i,e)=>!i.sites.includes(e)&&(!Ht[e].pre||Ht[e].pre.some(t=>i.sites.includes(t))),ro=(i,e,t)=>Math.max(1,Ht[t].day-(e.tr==="legs"?1:0)-(Ai(i,"chart")?1:0));function Qu(i,e,t){let n=i.staff.find(o=>o.id===t),s=Ht[e],r=i.sites.includes(e);if(!n||i.out||!r&&!cr(i,e))return"\u73B0\u5728\u4E0D\u80FD\u51FA\u53D1";let a=r?0:s.c||0;return i.money<a?"\u91D1\u94B1\u4E0D\u8DB3":(i.money-=a,i.led.build+=a,n.r=0,i.out={k:e,w:t,left:ro(i,n,e),tot:ro(i,n,e)},Ri(i),"")}var Cg={bamboo:i=>{i.stock.wood=Math.min(Gi(i),i.stock.wood+30),i.rcs.push("bamboo")},pavilion:i=>{i.pages++,i.mod.flow*=1.08},tea:i=>i.rcs.push("wild"),herb:i=>i.rcs.push("herb"),bridge:i=>{i.pages++,i.mod.flow*=1.1},cave:i=>{i.pages++,i.rcs.push("spring"),i.own.push("lamp"),i.mod.flow*=1.05},pines:i=>i.rcs.push("mush"),quarry:i=>i.mod.cost*=.9,crane:i=>i.mod.view*=1.08,kiln:i=>i.rcs.push("cela"),carving:i=>{i.pages++,i.mod.shrine+=.04},summit:i=>i.pages++},Ol=(i,e)=>{let t=i.vip&&nn[i.vip.k];return!t||e.t!==t.t?[]:t.ok(e,is(i,e),mo(i,e))},vp={beds:In,cap:Gi,rnd:_t,quit:fo,best:i=>i.staff.filter(e=>e.lv>=2&&!Iu(i,e)).sort((e,t)=>t.lv-e.lv)[0],join:(i,e)=>{i.staff.push(io(i,e,e)),Ri(i)},shut:(i,e)=>{let t=i.rooms.filter(n=>!ye[n.t].open&&!ye[n.t].own);t.length&&(t[Math.floor(_t(i)*t.length)].shut=i.day+e)}};function Yu(i,e){let t=jn[i.ask];return t?(i.ask=null,t.o[e][1](i,vp),Ni(i),Ri(i),t.o[e][2]):""}function Zu(){return{wage:0,buy:0,debt:0,build:0}}function Ju(i){if(i.offer||i.owe<1)return;let e=pp.filter(t=>!i.plans.includes(t));if(!e.length){i.owe=0;return}for(i.owe--,i.offer=[];i.offer.length<3&&e.length;)i.offer.push(e.splice(Math.floor(_t(i)*e.length),1)[0])}function Dg(i,e){if(i.free)return;let t=(n,s)=>e&&e.push({k:n,...s});for(let n of i.staff){let s=i.rooms.find(o=>o.id===n.r),r=i.rooms.filter(o=>o.t==="home"),a=r.length?r.reduce((o,c)=>o+is(i,c).q*c.n,0)/i.homes:.8;s&&n.lv<5&&(n.xp+=Fr(a,.5,2)*(n.tr==="keen"?1.6:1)*(Ai(i,"stove")?1.2:1),s.t!==n.k&&n.xp>1&&(n.xp-=.4),n.xp>=2+n.lv*2.2&&(n.xp=0,n.lv++,t("skill",{w:n})))}for(let n in i.mk)i.mk[n]=Fr(i.mk[n]*(.8+_t(i)*.45)*.85+.15+(i.wx==="rain"?.08:0),.55,1.8);if(i.money<150)for(let n of["tea","rice"])i.stock[n]<25&&(i.stock[n]=25,t("gift",{}));if(i.used)for(let n in i.auto)(i.aset||{})[n]||(i.auto[n]=Math.min(Gi(i),Math.max(i.auto[n],Math.ceil((i.used[n]||0)*1.35/10)*10)));i.used={};for(let n in i.auto)Dl.some(s=>Ln[s]===n&&i.rooms.some(r=>r.t===s))&&Nl(i,n,Math.min(i.auto[n],Gi(i))-i.stock[n]);if(i.out&&(i.wx!=="rain"||Ai(i,"sword"))&&--i.out.left<=0){let{k:n,w:s}=i.out;if(i.out=null,i.sites.includes(n)){i.trips=(i.trips||0)+1;let r=Object.keys($n).filter(o=>!i.curio.includes(o)),a={s:n,w:s,again:1};if(r.length&&_t(i)<.3+Ht[n].day*.1)a.curio=r[Math.floor(_t(i)*r.length)],i.curio.push(a.curio),i.rep=Math.min(100,i.rep+2),i.curio.length%4===0&&(i.owe++,a.plan=1);else if(_t(i)<.5)a.gold=Math.round((60+_t(i)*90)*Ht[n].day*i.lv/10)*10,i.money+=a.gold;else{let o=["tea","rice","ware","wood"][Math.floor(_t(i)*Math.min(4,i.lv+1))];a.sup=o,a.n=Math.round((12+_t(i)*14)*Ht[n].day*(1+i.lv*.3)),i.stock[o]=Math.min(Gi(i),i.stock[o]+a.n)}Ri(i),t("trip",a)}else i.sites.push(n),Cg[n](i),Ni(i),Ri(i),t("found",{s:n,w:s})}if(Ai(i,"censer")&&(i.rep=Math.min(100,i.rep+.4)),i.vip&&i.day>i.vip.until&&!i.guests.some(n=>n.vip&&n.go>0||n.vip&&n.in>0)&&(i.guests=i.guests.filter(n=>!n.vip),t("vipgo",{v:i.vip.k}),i.vlast=i.vip.k,i.vip=null,i.vday=i.day+2),!i.vip&&i.lv>=2&&i.day>=i.vday){let n=Object.keys(nn).filter(s=>nn[s].lv<=i.lv&&!i.vdone.includes(s)&&(s!==i.vlast||i.vdone.length===5)&&(s!=="herbw"||i.rcs.includes("herb")));if(n.length){let s=n[Math.floor(_t(i)*n.length)];i.vip={k:s,until:i.day+8},i.guests.push({id:i.gid++,f:1,vip:s,at:it(1,0,4),need:{},purse:9999,st:400,joy:0,spent:0,top:0,in:0,go:0,path:null,i:0,u:0,wait:0,seed:.5,out:0,n:0}),t("vip",{v:s})}}if(!i.ask&&i.day>=i.evday&&i.day%10){let n=Object.keys(jn).filter(s=>!i.evs.includes(s)&&(!jn[s].if||jn[s].if(i,vp)));if(!n.length&&i.evs.length>5&&(i.evs=i.evs.slice(-2)),n.length){let s=n[Math.floor(_t(i)*n.length)];i.evs.push(s),i.ask=s,i.evday=i.day+3+Math.floor(_t(i)*2),t("ask",{})}}i.paid<5&&i.day>Fs(i)&&(go(i)?t("paid",{n:i.paid}):i.grace>0?(i.grace--,i.due=Math.round(Lr[i.paid]*.2),i.shift=(i.shift||0)+5,t("grace",{})):(i.lost=1,t("lost",{}))),(i.day%2===1||!i.pool.length)&&uo(i),!i.won&&i.lv>=5&&Hr(i).every(n=>n[3])&&(i.won=1,t("won",{}))}function yp(i,e,t,n){let s=[];for(let[o,c]of[[1,0],[-1,0],[0,1],[0,-1]])rr(i,e+o,t,n+c)&&s.push([e+o,t,n+c,1]);let r=ai(i,e,t,n);r&&r.t==="stair"&&rr(i,e,t+1,n)&&s.push([e,t+1,n,7]);let a=ai(i,e,t-1,n);return a&&a.t==="stair"&&s.push([e,t-1,n,3]),s}function Ku(i,e){let t=new Map([[it(...e),0]]),n=new Map,s=[[0,e]];for(;s.length;){let r=0;for(let l=1;l<s.length;l++)s[l][0]<s[r][0]&&(r=l);let[a,o]=s.splice(r,1)[0],c=it(...o);if(!(a>t.get(c)))for(let[l,h,m,f]of yp(i,...o)){let u=it(l,h,m),p=a+(f===7?7*i.mod.climb:f);t.get(u)<=p||(t.set(u,p),n.set(u,c),s.push([p,[l,h,m]]))}}return{d:t,p:n}}function Bl(i){let e=Bu.get(i);return e.dist||(e.dist=Ku(i,sn))}var Is=(i,e)=>{let t=Bl(i).d;return e.cells.some(n=>t.has(n))},$a=(i,e)=>{let t=[e],n=e,s=0;for(;i.p.has(n)&&s++<400;)n=i.p.get(n),t.push(n);return t.reverse()},sr=(i,e)=>ye[e.t].cap*Vu(i,e),eo=(i,e)=>i.guests.reduce((t,n)=>t+(n.in===e.id||n.go===e.id?1:0),0);function Pg(i){let e=0,t=Ps.map(o=>o.w*((vn(i).g||{})[o.k]||1)*(o.k==="merchant"?.4+i.rep/50:o.k==="pilgrim"?i.rooms.some(c=>c.t==="shrine")?1.6:.7:1)),n=_t(i)*t.reduce((o,c)=>o+c);for(;e<t.length-1&&(n-=t[e])>0;)e++;let s=Ps[e],r={};for(let o in s.need)_t(i)<Math.min(1,s.need[o]+.1)&&(r[o]=.6+_t(i)*.6);let a={id:i.gid++,f:e,at:it(...sn),need:r,purse:Math.round(s.purse*(.75+_t(i)*.6)+(r.sleep?110:0)),st:s.st,joy:0,spent:0,top:0,in:0,go:0,path:null,i:0,u:0,wait:0,seed:_t(i),out:0,n:0};return i.guests.push(a),i.today.guests++,i.cnt.all++,a}function Ig(i,e){let t=Ku(i,rt(e.at)),n=null,s=i.min>1080,r=Ps[e.f];if(e.vip){if(e.done)e.out=1,e.path=t.d.has(it(...sn))?$a(t,it(...sn)):[e.at];else{for(let a of i.rooms){let o=Ol(i,a);if(!(!o.length||o.includes(!1)||yn(i,a)||eo(i,a)>=sr(i,a)))for(let c of a.cells){let l=t.d.get(c);l!=null&&(!n||l<n.d)&&(n={r:a,k:c,d:l})}}if(!n){e.wait=15;return}e.go=n.r.id,e.path=$a(t,n.k)}e.i=0,e.u=0;return}if(e.st>6)for(let a of i.rooms){let o=ye[a.t];if(o.open||!e.need[o.need]||o.need==="sleep"&&!s)continue;let c=zr(i,a);if(!(c>e.purse||yn(i,a)||eo(i,a)>=sr(i,a)))for(let l of a.cells){let h=t.d.get(l);if(h==null||h>e.st*1.05)continue;let m=e.need[o.need]*(1.1+Math.log2(1+is(i,a).q))+is(i,a).view*r.view*.15-h*.028+_t(i)*.25-c/r.purse*.7+(a.pr===0?.35:0)+(tn[a.rc]&&tn[a.rc].like===e.f?.7:0);(!n||m>n.v)&&(n={v:m,r:a,k:l,d:h})}}if(!n&&e.st>40&&e.n<2&&!s){let a=null,o=0;for(let c of i.rooms)if(c.t==="deck")for(let l of c.cells){let h=t.d.get(l);if(h==null||h>e.st*.8)continue;let[m,f,u]=rt(l),p=to(i,m,f,u)*(1+f*.2)*r.view-h*.02+_t(i)*.4;f>e.top&&p>o&&(o=p,a=l)}if(a){e.n++,e.go=-1,e.path=$a(t,a),e.i=0,e.u=0;return}}if(!n&&e.need.sleep&&!s&&i.min>720&&i.rooms.some(a=>a.t==="inn"&&!yn(i,a)&&eo(i,a)<sr(i,a))){e.wait=25,e.st=Math.min(r.st,e.st+4);return}n?(e.go=n.r.id,e.path=$a(t,n.k)):(e.out=1,e.go=0,i.free||Lg(i,e,t,s),e.path=t.d.has(it(...sn))?$a(t,it(...sn)):[e.at]),e.i=0,e.u=0}function Lg(i,e,t,n){for(let s in e.need){let r=i.rooms.filter(c=>ye[c.t].need===s),a;if(!r.length)a="none";else{let c=r.filter(l=>!yn(i,l));if(!c.length)a="shut";else if(c.every(l=>zr(i,l)>e.purse))a="dear";else{if(s==="sleep"&&!n)continue;c.every(l=>eo(i,l)>=sr(i,l))?a="full":a="far"}}let o=i.miss[s]||(i.miss[s]={});o[a]=(o[a]||0)+1}}function Ng(i,e){if(e.vip){e.dead=1;return}let t=e.joy-(e.spent?0:.8)-Object.keys(e.need).length*.22,n=Fr(12+e.joy*21+e.top*3.2-(e.spent?0:20)-Object.keys(e.need).length*6,0,100);i.rep+=(n-i.rep)*.011,i.today.up+=t>0?1:0,e.dead=1}function Fg(i,e,t){let n=i.rooms.find(a=>a.id===e.in);if(e.in=0,!n)return;let s=ye[n.t],r=is(i,n);if(e.st=Math.min(Ps[e.f].st,e.st+s.rest),delete e.need[s.need],e.joy+=.35+Math.log2(1+r.q*(.82+.09*mo(i,n)))*.4+(n.pr===0?.2:n.pr===2?-.3:0)+(_n(i,n).some(a=>a.tr==="sweet")?.2:0)+((n.lv||1)-1)*.12,e.vip){e.done=1;let a=nn[e.vip];i.vdone.push(e.vip),i.own.push({painter:"scroll",gourmet:"bowl",qin:"qin",general:"sword",herbw:"recipe",taoist:"bell"}[e.vip]),e.vip==="painter"&&(i.mod.view*=1.08),Ni(i),i.vip=null,i.vday=i.day+2,i.money+=a.m,i.today.inc+=a.m,i.rep=Math.min(100,i.rep+4),i.owe++,e.need={},t&&t.push({k:"vipok",v:e.vip});return}n.t==="inn"&&(i.cnt.sleep++,e.need.hunger=1),t&&t.push({k:"done",g:e,r:n})}function kl(i,e,t){i.min+=e;for(let s of i.rooms)s.wip>0&&(s.wip-=e)<=0&&(s.wip=0,t&&t.push({k:"built",r:s}));if(i.min>420&&i.min<1260){let s=i.min/60,r=.55+Math.exp(-((s-11)**2)/6)+.7*Math.exp(-((s-18)**2)/4);for(i.spawn+=e*(.026+i.rep*.0015)*i.mod.flow*vn(i).f*(Ai(i,"teaset")?1.06:1)*[1,1,1.15,1.3,1.45,1.6][i.lv]*(i.slow>i.day?.75:1)*r;i.spawn>=1;)i.spawn--,i.guests.length<220&&Pg(i)}for(let s of i.guests){if(s.wait>0){s.wait-=e,s.wait<=0&&(s.in>0&&Fg(i,s,t),s.go=0,s.path=null);continue}if(!s.path&&(Ig(i,s),!s.path))continue;if(s.i>=s.path.length-1){if(s.path=null,s.out){Ng(i,s);continue}if(s.go>0){let h=i.rooms.find(u=>u.id===s.go);if(s.go=0,!h)continue;let m=zr(i,h);if(m>s.purse||yn(i,h)){s.vip||delete s.need[ye[h.t].need];continue}let f=Ln[h.t];f&&!i.free&&(i.used=i.used||{},i.used[f]=(i.used[f]||0)+(tn[h.rc]?tn[h.rc].use:1),i.stock[f]=Math.max(0,i.stock[f]-(tn[h.rc]?tn[h.rc].use:1)*(_n(i,h).some(u=>u.tr==="thrifty")?.75:1)),i.stock[f]<1&&t&&t.push({k:"dry",s:f})),s.purse-=m,s.spent+=m,i.money+=m,i.today.inc+=m,h.inc+=m,h.use++,h.last=(h.last||0)+m,s.in=h.id,s.wait=s.vip?90:h.t==="inn"?Math.max(120,1860-i.min):ye[h.t].stay*(.8+s.seed*.4),t&&t.push({k:"pay",g:s,r:h,p:m})}else if(s.go===-1){s.go=0,s.wait=18;let[h,m,f]=rt(s.at);s.joy+=.12+to(i,h,m,f)*m*.07*Ps[s.f].view}continue}let r=s.path[s.i],a=s.path[s.i+1],o=rt(r),c=rt(a),l=c[1]-o[1];if(!rr(i,...c)){s.path=null,s.go=0,rr(i,...rt(s.at))||(s.dead=1);continue}s.u+=e*(l?.11:.2)*(s.st<15?.7:1),s.u>=1&&(s.u=0,s.i++,s.at=a,s.st-=l>0?7*i.mod.climb:l<0?2:1,c[1]>s.top&&(s.top=c[1],s.top>i.cnt.top&&(i.cnt.top=s.top)))}if(i.guests.some(s=>s.dead)&&(i.guests=i.guests.filter(s=>!s.dead)),i.min>=1440){let s=i.free?0:i.staff.reduce((o,c)=>o+rs(c),0)+Math.round(i.rooms.reduce((o,c)=>o+(ye[c.t].open?.5:ye[c.t].c*.02)*c.n,0));if(i.led.wage+=s,i.money>=s)i.owed=0;else if(!i.owed)i.owed=1,t&&t.push({k:"short"});else if(i.staff.length>2){let o=i.staff.slice().sort((c,l)=>l.lv-c.lv)[0];fo(i,o),t&&t.push({k:"quit",w:o})}i.money=Math.max(0,i.money-s),i.cnt.maxg=Math.max(i.cnt.maxg,i.today.guests),i.cnt.maxi=Math.max(i.cnt.maxi,i.today.inc),i.hist.push({d:i.day,inc:i.today.inc,g:i.today.guests,...i.led});let r=i.led;i.led=Zu(),i.missY=i.miss,i.miss={},i.hist.length>30&&i.hist.shift();let a=i.today;i.day++,i.min=360,i.wx=i.nx||"sun",i.nx=Eg(i,i.day+1);for(let o of i.guests)if(o.in>0){let c=i.rooms.find(l=>l.id===o.in);c&&c.t==="inn"&&(o.wait=Math.max(20,o.wait-360)>300?90:Math.min(150,o.wait))}i.today={inc:0,guests:0,up:0};for(let o of i.rooms)o.yes=o.last||0,o.last=0;Dg(i,t),t&&t.push({k:"day",inc:a.inc,g:a.guests,w:r.wage,b:r.buy,bd:r.build,db:r.debt})}}function ju(i,e){!i.offer||!i.offer.includes(e)||(i.offer=null,i.plans.push(e),or[e].on(i),Ni(i))}function $u(i){if(i.v>=2)return i;let e=ss(i.rs,i.free);for(let s in e)s in i||(i[s]=e[s]);i.cnt={...e.cnt,...i.cnt},i.v=2,Ls(i);let t=Math.max(0,...i.rooms.map(s=>s.y))+1,n=1;for(let s of i.rooms)n=Math.max(n,ye[s.t].lv||1);for(;n<5&&ri[n].h<t;)n++;if(i.lv=i.free?5:n,i.offer=null,i.shift=Math.max(0,i.day-1),i.cnt.maxg=Math.max(0,...i.hist.map(s=>s.g)),i.vday=i.day+1,i.evday=i.day+2,!i.free){for(let s of i.rooms)if(!ye[s.t].open)for(let r=0;r<lr(s);r++)i.staff.push({...io(i,2,2),k:s.t});i.bed0=i.staff.length;for(let s in i.stock)i.stock[s]=i.auto[s]=Math.min(Gi(i),120);uo(i),Ri(i)}return i}function zl(i){let e=ss(i);e.money=9e5,es(e,"home",[[2,0,2]]),es(e,"tea",oo([3,0,2],[4,0,2],"tea")),es(e,"food",[[6,0,2]]),e.money=1300;for(let t of e.rooms)t.wip=0;return e.led=Zu(),e.staff.push({...io(e,1,1),k:"tea",tr:"keen"},{...io(e,1,1),k:"food",tr:"legs"}),uo(e),Ri(e),e}var a0=0,Uf=1,o0=2;var vr=1,l0=2,Sa=3,Xs=0,mi=1,ci=2,vs=0,wa=1,yr=2,Of=3,Bf=4,c0=5;var Mr=100,h0=101,u0=102,f0=103,d0=104,p0=200,m0=201,g0=202,x0=203,kf=204,zf=205,v0=206,y0=207,M0=208,_0=209,b0=210,S0=211,w0=212,T0=213,E0=214,Sc=0,wc=1,Tc=2,ha=3,Ec=4,Ac=5,Rc=6,Cc=7,Gf=0,A0=1,R0=2,Hn=0,Yo=1,Zo=2,Jo=3,_r=4,Ko=5,jo=6,$o=7;var Hf=300,ys=301,Qs=302,el=303,tl=304,Bn=1e3,Un=1001,Dc=1002,st=1003,nh=1004;var Vf=1005;var xt=1006,C0=1007;var Ms=1008;var Ui=1009,Wf=1010,qf=1011,Ta=1012,sh=1013,Pi=1014,bi=1015,Pt=1016,rh=1017,ah=1018,_s=1020,Xf=35902,Qf=35899,Yf=1021,Zf=1022,Vt=1023,Wi=1026,cn=1027,br=1028,oh=1029,Ys=1030,lh=1031;var ch=1033,il=33776,nl=33777,sl=33778,rl=33779,hh=35840,uh=35841,fh=35842,dh=35843,ph=36196,mh=37492,gh=37496,xh=37488,vh=37489,al=37490,yh=37491,Mh=37808,_h=37809,bh=37810,Sh=37811,wh=37812,Th=37813,Eh=37814,Ah=37815,Rh=37816,Ch=37817,Dh=37818,Ph=37819,Ih=37820,Lh=37821,Nh=36492,Fh=36494,Uh=36495,Oh=36283,Bh=36284,ol=36285,kh=36286;var Ao=2300,Pc=2301,Mc=2302,Af=2303,Rf=2400,Cf=2401,Df=2402;var D0=3200;var zh=0,P0=1,Dn="",oi="srgb",Ro="srgb-linear",Co="linear",dt="srgb";var _c=7680;var I0=519,L0=512,N0=513,F0=514,Jf=515,U0=516,O0=517,Kf=518,jf=519,$f=35044,ed=35048;var ll="300 es",an=2e3,ua=2001;function Ug(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}var Og={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Og.Float16Array=Float16Array);function Bg(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function fa(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function B0(){let i=fa("canvas");return i.style.display="block",i}var Mp={},da=null;function Do(...i){let e="THREE."+i.shift();da?da("log",e,...i):console.log(e,...i)}function k0(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Oe(...i){i=k0(i);let e="THREE."+i.shift();if(da)da("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Ue(...i){i=k0(i);let e="THREE."+i.shift();if(da)da("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function On(...i){let e=i.join(" ");e in Mp||(Mp[e]=!0,Oe(...i))}function z0(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var G0={[Sc]:Sc,[Tc]:Rc,[Ec]:Ec,[ha]:Ac,[wc]:wc,[Rc]:Tc,[Cc]:Cc,[Ac]:ha},kn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},yi=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ef=Math.PI/180,Ic=180/Math.PI;function Sr(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(yi[i&255]+yi[i>>8&255]+yi[i>>16&255]+yi[i>>24&255]+"-"+yi[e&255]+yi[e>>8&255]+"-"+yi[e>>16&15|64]+yi[e>>24&255]+"-"+yi[t&63|128]+yi[t>>8&255]+"-"+yi[t>>16&255]+yi[t>>24&255]+yi[n&255]+yi[n>>8&255]+yi[n>>16&255]+yi[n>>24&255]).toLowerCase()}function nt(i,e,t){return Math.max(e,Math.min(t,i))}function kg(i,e){return(i%e+e)%e}function tf(i,e,t){return(1-t)*i+t*e}function Gh(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Hh(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function H0(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=Hh(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function V0(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=Hh(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var rd=class rd{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};rd.prototype.isVector2=!0;var Se=rd,$t=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],m=n[s+3],f=r[a+0],u=r[a+1],p=r[a+2],v=r[a+3];if(m!==v||c!==f||l!==u||h!==p){let g=c*f+l*u+h*p+m*v;g<0&&(f=-f,u=-u,p=-p,v=-v,g=-g);let d=1-o;if(g<.9995){let y=Math.acos(g),E=Math.sin(y);d=Math.sin(d*y)/E,o=Math.sin(o*y)/E,c=c*d+f*o,l=l*d+u*o,h=h*d+p*o,m=m*d+v*o}else{c=c*d+f*o,l=l*d+u*o,h=h*d+p*o,m=m*d+v*o;let y=1/Math.sqrt(c*c+l*l+h*h+m*m);c*=y,l*=y,h*=y,m*=y}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=m}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],m=r[a],f=r[a+1],u=r[a+2],p=r[a+3];return e[t]=o*p+h*m+c*u-l*f,e[t+1]=c*p+h*f+l*m-o*u,e[t+2]=l*p+h*u+o*f-c*m,e[t+3]=h*p-o*m-c*f-l*u,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),m=o(r/2),f=c(n/2),u=c(s/2),p=c(r/2);switch(a){case"XYZ":this._x=f*h*m+l*u*p,this._y=l*u*m-f*h*p,this._z=l*h*p+f*u*m,this._w=l*h*m-f*u*p;break;case"YXZ":this._x=f*h*m+l*u*p,this._y=l*u*m-f*h*p,this._z=l*h*p-f*u*m,this._w=l*h*m+f*u*p;break;case"ZXY":this._x=f*h*m-l*u*p,this._y=l*u*m+f*h*p,this._z=l*h*p+f*u*m,this._w=l*h*m-f*u*p;break;case"ZYX":this._x=f*h*m-l*u*p,this._y=l*u*m+f*h*p,this._z=l*h*p-f*u*m,this._w=l*h*m+f*u*p;break;case"YZX":this._x=f*h*m+l*u*p,this._y=l*u*m+f*h*p,this._z=l*h*p-f*u*m,this._w=l*h*m-f*u*p;break;case"XZY":this._x=f*h*m-l*u*p,this._y=l*u*m-f*h*p,this._z=l*h*p+f*u*m,this._w=l*h*m+f*u*p;break;default:Oe("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],m=t[10],f=n+o+m;if(f>0){let u=.5/Math.sqrt(f+1);this._w=.25/u,this._x=(h-c)*u,this._y=(r-l)*u,this._z=(a-s)*u}else if(n>o&&n>m){let u=2*Math.sqrt(1+n-o-m);this._w=(h-c)/u,this._x=.25*u,this._y=(s+a)/u,this._z=(r+l)/u}else if(o>m){let u=2*Math.sqrt(1+o-n-m);this._w=(r-l)/u,this._x=(s+a)/u,this._y=.25*u,this._z=(c+h)/u}else{let u=2*Math.sqrt(1+m-n-o);this._w=(a-s)/u,this._x=(r+l)/u,this._y=(c+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(nt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},ad=class ad{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(_p.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(_p.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),h=2*(o*t-r*s),m=2*(r*n-a*t);return this.x=t+c*l+a*m-o*h,this.y=n+c*h+o*l-r*m,this.z=s+c*m+r*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this.z=nt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this.z=nt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return nf.copy(this).projectOnVector(e),this.sub(nf)}reflect(e){return this.sub(nf.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};ad.prototype.isVector3=!0;var O=ad,nf=new O,_p=new $t,od=class od{constructor(e,t,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],m=n[7],f=n[2],u=n[5],p=n[8],v=s[0],g=s[3],d=s[6],y=s[1],E=s[4],M=s[7],b=s[2],_=s[5],x=s[8];return r[0]=a*v+o*y+c*b,r[3]=a*g+o*E+c*_,r[6]=a*d+o*M+c*x,r[1]=l*v+h*y+m*b,r[4]=l*g+h*E+m*_,r[7]=l*d+h*M+m*x,r[2]=f*v+u*y+p*b,r[5]=f*g+u*E+p*_,r[8]=f*d+u*M+p*x,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],m=h*a-o*l,f=o*c-h*r,u=l*r-a*c,p=t*m+n*f+s*u;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/p;return e[0]=m*v,e[1]=(s*l-h*n)*v,e[2]=(o*n-s*a)*v,e[3]=f*v,e[4]=(h*t-s*c)*v,e[5]=(s*r-o*t)*v,e[6]=u*v,e[7]=(n*c-l*t)*v,e[8]=(a*t-n*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return On("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(sf.makeScale(e,t)),this}rotate(e){return On("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(sf.makeRotation(-e)),this}translate(e,t){return On("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(sf.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};od.prototype.isMatrix3=!0;var We=od,sf=new We,bp=new We().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Sp=new We().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function zg(){let i={enabled:!0,workingColorSpace:Ro,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===dt&&(s.r=fs(s.r),s.g=fs(s.g),s.b=fs(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===dt&&(s.r=ca(s.r),s.g=ca(s.g),s.b=ca(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Dn?Co:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ro]:{primaries:e,whitePoint:n,transfer:Co,toXYZ:bp,fromXYZ:Sp,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:oi},outputColorSpaceConfig:{drawingBufferColorSpace:oi}},[oi]:{primaries:e,whitePoint:n,transfer:dt,toXYZ:bp,fromXYZ:Sp,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:oi}}}),i}var $e=zg();function fs(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ca(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Wr,Lc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Wr===void 0&&(Wr=fa("canvas")),Wr.width=e.width,Wr.height=e.height;let s=Wr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Wr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=fa("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=fs(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(fs(t[n]/255)*255):t[n]=fs(t[n]);return{data:t,width:e.width,height:e.height}}else return Oe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Gg=0,pa=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Gg++}),this.uuid=Sr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(rf(s[a].image)):r.push(rf(s[a]))}else r=rf(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function rf(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Lc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Oe("Texture: Unable to serialize Texture."),{})}var Hg=0,af=new O,_i=class i extends kn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Un,s=Un,r=xt,a=Ms,o=Vt,c=Ui,l=i.DEFAULT_ANISOTROPY,h=Dn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Hg++}),this.uuid=Sr(),this.name="",this.source=new pa(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Se(0,0),this.repeat=new Se(1,1),this.center=new Se(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new We,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(af).x}get height(){return this.source.getSize(af).y}get depth(){return this.source.getSize(af).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Oe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Oe(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Hf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Bn:e.x=e.x-Math.floor(e.x);break;case Un:e.x=e.x<0?0:1;break;case Dc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Bn:e.y=e.y-Math.floor(e.y);break;case Un:e.y=e.y<0?0:1;break;case Dc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};_i.DEFAULT_IMAGE=null;_i.DEFAULT_MAPPING=Hf;_i.DEFAULT_ANISOTROPY=1;var ld=class ld{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=nt(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],m=c[8],f=c[1],u=c[5],p=c[9],v=c[2],g=c[6],d=c[10];if(Math.abs(h-f)<.01&&Math.abs(m-v)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(m+v)<.1&&Math.abs(p+g)<.1&&Math.abs(l+u+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let E=(l+1)/2,M=(u+1)/2,b=(d+1)/2,_=(h+f)/4,x=(m+v)/4,S=(p+g)/4;return E>M&&E>b?E<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(E),s=_/n,r=x/n):M>b?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=_/s,r=S/s):b<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(b),n=x/r,s=S/r),this.set(n,s,r,t),this}let y=Math.sqrt((g-p)*(g-p)+(m-v)*(m-v)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(m-v)/y,this.z=(f-h)/y,this.w=Math.acos((l+u+d-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this.z=nt(this.z,e.z,t.z),this.w=nt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this.z=nt(this.z,e,t),this.w=nt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};ld.prototype.isVector4=!0;var bt=ld,Nc=class extends kn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new bt(0,0,e,t),this.scissorTest=!1,this.viewport=new bt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new _i({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:xt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],c=o.images?o.images[0]:o.image;c.width=e,c.height=t,c.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new pa(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},at=class extends Nc{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Po=class extends _i{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=st,this.minFilter=st,this.wrapR=Un,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var ma=class extends _i{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=st,this.minFilter=st,this.wrapR=Un,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var ih=class ih{constructor(e,t,n,s,r,a,o,c,l,h,m,f,u,p,v,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,h,m,f,u,p,v,g)}set(e,t,n,s,r,a,o,c,l,h,m,f,u,p,v,g){let d=this.elements;return d[0]=e,d[4]=t,d[8]=n,d[12]=s,d[1]=r,d[5]=a,d[9]=o,d[13]=c,d[2]=l,d[6]=h,d[10]=m,d[14]=f,d[3]=u,d[7]=p,d[11]=v,d[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ih().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/qr.setFromMatrixColumn(e,0).length(),r=1/qr.setFromMatrixColumn(e,1).length(),a=1/qr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),m=Math.sin(r);if(e.order==="XYZ"){let f=a*h,u=a*m,p=o*h,v=o*m;t[0]=c*h,t[4]=-c*m,t[8]=l,t[1]=u+p*l,t[5]=f-v*l,t[9]=-o*c,t[2]=v-f*l,t[6]=p+u*l,t[10]=a*c}else if(e.order==="YXZ"){let f=c*h,u=c*m,p=l*h,v=l*m;t[0]=f+v*o,t[4]=p*o-u,t[8]=a*l,t[1]=a*m,t[5]=a*h,t[9]=-o,t[2]=u*o-p,t[6]=v+f*o,t[10]=a*c}else if(e.order==="ZXY"){let f=c*h,u=c*m,p=l*h,v=l*m;t[0]=f-v*o,t[4]=-a*m,t[8]=p+u*o,t[1]=u+p*o,t[5]=a*h,t[9]=v-f*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let f=a*h,u=a*m,p=o*h,v=o*m;t[0]=c*h,t[4]=p*l-u,t[8]=f*l+v,t[1]=c*m,t[5]=v*l+f,t[9]=u*l-p,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let f=a*c,u=a*l,p=o*c,v=o*l;t[0]=c*h,t[4]=v-f*m,t[8]=p*m+u,t[1]=m,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=u*m+p,t[10]=f-v*m}else if(e.order==="XZY"){let f=a*c,u=a*l,p=o*c,v=o*l;t[0]=c*h,t[4]=-m,t[8]=l*h,t[1]=f*m+v,t[5]=a*h,t[9]=u*m-p,t[2]=p*m-u,t[6]=o*h,t[10]=v*m+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Vg,e,Wg)}lookAt(e,t,n){let s=this.elements;return Hi.subVectors(e,t),Hi.lengthSq()===0&&(Hi.z=1),Hi.normalize(),Us.crossVectors(n,Hi),Us.lengthSq()===0&&(Math.abs(n.z)===1?Hi.x+=1e-4:Hi.z+=1e-4,Hi.normalize(),Us.crossVectors(n,Hi)),Us.normalize(),Gl.crossVectors(Hi,Us),s[0]=Us.x,s[4]=Gl.x,s[8]=Hi.x,s[1]=Us.y,s[5]=Gl.y,s[9]=Hi.y,s[2]=Us.z,s[6]=Gl.z,s[10]=Hi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],m=n[5],f=n[9],u=n[13],p=n[2],v=n[6],g=n[10],d=n[14],y=n[3],E=n[7],M=n[11],b=n[15],_=s[0],x=s[4],S=s[8],R=s[12],A=s[1],N=s[5],L=s[9],I=s[13],U=s[2],G=s[6],j=s[10],V=s[14],Y=s[3],W=s[7],ee=s[11],Z=s[15];return r[0]=a*_+o*A+c*U+l*Y,r[4]=a*x+o*N+c*G+l*W,r[8]=a*S+o*L+c*j+l*ee,r[12]=a*R+o*I+c*V+l*Z,r[1]=h*_+m*A+f*U+u*Y,r[5]=h*x+m*N+f*G+u*W,r[9]=h*S+m*L+f*j+u*ee,r[13]=h*R+m*I+f*V+u*Z,r[2]=p*_+v*A+g*U+d*Y,r[6]=p*x+v*N+g*G+d*W,r[10]=p*S+v*L+g*j+d*ee,r[14]=p*R+v*I+g*V+d*Z,r[3]=y*_+E*A+M*U+b*Y,r[7]=y*x+E*N+M*G+b*W,r[11]=y*S+E*L+M*j+b*ee,r[15]=y*R+E*I+M*V+b*Z,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],m=e[6],f=e[10],u=e[14],p=e[3],v=e[7],g=e[11],d=e[15],y=c*u-l*f,E=o*u-l*m,M=o*f-c*m,b=a*u-l*h,_=a*f-c*h,x=a*m-o*h;return t*(v*y-g*E+d*M)-n*(p*y-g*b+d*_)+s*(p*E-v*b+d*x)-r*(p*M-v*_+g*x)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],c=e[2],l=e[6],h=e[10];return t*(a*h-o*l)-n*(r*h-o*c)+s*(r*l-a*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],m=e[9],f=e[10],u=e[11],p=e[12],v=e[13],g=e[14],d=e[15],y=t*o-n*a,E=t*c-s*a,M=t*l-r*a,b=n*c-s*o,_=n*l-r*o,x=s*l-r*c,S=h*v-m*p,R=h*g-f*p,A=h*d-u*p,N=m*g-f*v,L=m*d-u*v,I=f*d-u*g,U=y*I-E*L+M*N+b*A-_*R+x*S;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let G=1/U;return e[0]=(o*I-c*L+l*N)*G,e[1]=(s*L-n*I-r*N)*G,e[2]=(v*x-g*_+d*b)*G,e[3]=(f*_-m*x-u*b)*G,e[4]=(c*A-a*I-l*R)*G,e[5]=(t*I-s*A+r*R)*G,e[6]=(g*M-p*x-d*E)*G,e[7]=(h*x-f*M+u*E)*G,e[8]=(a*L-o*A+l*S)*G,e[9]=(n*A-t*L-r*S)*G,e[10]=(p*_-v*M+d*y)*G,e[11]=(m*M-h*_-u*y)*G,e[12]=(o*R-a*N-c*S)*G,e[13]=(t*N-n*R+s*S)*G,e[14]=(v*E-p*b-g*y)*G,e[15]=(h*b-m*E+f*y)*G,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,h=a+a,m=o+o,f=r*l,u=r*h,p=r*m,v=a*h,g=a*m,d=o*m,y=c*l,E=c*h,M=c*m,b=n.x,_=n.y,x=n.z;return s[0]=(1-(v+d))*b,s[1]=(u+M)*b,s[2]=(p-E)*b,s[3]=0,s[4]=(u-M)*_,s[5]=(1-(f+d))*_,s[6]=(g+y)*_,s[7]=0,s[8]=(p+E)*x,s[9]=(g-y)*x,s[10]=(1-(f+v))*x,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=qr.set(s[0],s[1],s[2]).length(),o=qr.set(s[4],s[5],s[6]).length(),c=qr.set(s[8],s[9],s[10]).length();r<0&&(a=-a),bn.copy(this);let l=1/a,h=1/o,m=1/c;return bn.elements[0]*=l,bn.elements[1]*=l,bn.elements[2]*=l,bn.elements[4]*=h,bn.elements[5]*=h,bn.elements[6]*=h,bn.elements[8]*=m,bn.elements[9]*=m,bn.elements[10]*=m,t.setFromRotationMatrix(bn),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=an,c=!1){let l=this.elements,h=2*r/(t-e),m=2*r/(n-s),f=(t+e)/(t-e),u=(n+s)/(n-s),p,v;if(c)p=r/(a-r),v=a*r/(a-r);else if(o===an)p=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===ua)p=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=m,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=v,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=an,c=!1){let l=this.elements,h=2/(t-e),m=2/(n-s),f=-(t+e)/(t-e),u=-(n+s)/(n-s),p,v;if(c)p=1/(a-r),v=a/(a-r);else if(o===an)p=-2/(a-r),v=-(a+r)/(a-r);else if(o===ua)p=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=m,l[9]=0,l[13]=u,l[2]=0,l[6]=0,l[10]=p,l[14]=v,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};ih.prototype.isMatrix4=!0;var Le=ih,qr=new O,bn=new Le,Vg=new O(0,0,0),Wg=new O(1,1,1),Us=new O,Gl=new O,Hi=new O,wp=new Le,Tp=new $t,An=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],m=s[2],f=s[6],u=s[10];switch(t){case"XYZ":this._y=Math.asin(nt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-nt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,u),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-m,r),this._z=0);break;case"ZXY":this._x=Math.asin(nt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-m,u),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-nt(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(f,u),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(nt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-m,r)):(this._x=0,this._y=Math.atan2(o,u));break;case"XZY":this._z=Math.asin(-nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:Oe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return wp.makeRotationFromQuaternion(e),this.setFromRotationMatrix(wp,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Tp.setFromEuler(this),this.setFromQuaternion(Tp,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};An.DEFAULT_ORDER="XYZ";var ga=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},qg=0,Ep=new O,Xr=new $t,os=new Le,Hl=new O,xo=new O,Xg=new O,Qg=new $t,Ap=new O(1,0,0),Rp=new O(0,1,0),Cp=new O(0,0,1),Dp={type:"added"},Yg={type:"removed"},Qr={type:"childadded",child:null},of={type:"childremoved",child:null},lf=!0,cf=!0,pi=class i extends kn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:qg++}),this.uuid=Sr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new O,t=new An,n=new $t,s=new O(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Le},normalMatrix:{value:new We}}),this.matrix=new Le,this.matrixWorld=new Le,this.matrixAutoUpdate=lf,this.matrixWorldAutoUpdate=cf,this.matrixWorldNeedsUpdate=!1,this.layers=new ga,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Xr.setFromAxisAngle(e,t),this.quaternion.multiply(Xr),this}rotateOnWorldAxis(e,t){return Xr.setFromAxisAngle(e,t),this.quaternion.premultiply(Xr),this}rotateX(e){return this.rotateOnAxis(Ap,e)}rotateY(e){return this.rotateOnAxis(Rp,e)}rotateZ(e){return this.rotateOnAxis(Cp,e)}translateOnAxis(e,t){return Ep.copy(e).applyQuaternion(this.quaternion),this.position.add(Ep.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ap,e)}translateY(e){return this.translateOnAxis(Rp,e)}translateZ(e){return this.translateOnAxis(Cp,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(os.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Hl.copy(e):Hl.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),xo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?os.lookAt(xo,Hl,this.up):os.lookAt(Hl,xo,this.up),this.quaternion.setFromRotationMatrix(os),s&&(os.extractRotation(s.matrixWorld),Xr.setFromRotationMatrix(os),this.quaternion.premultiply(Xr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ue("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Dp),Qr.child=e,this.dispatchEvent(Qr),Qr.child=null):Ue("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Yg),of.child=e,this.dispatchEvent(of),of.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),os.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),os.multiply(e.parent.matrixWorld)),e.applyMatrix4(os),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Dp),Qr.child=e,this.dispatchEvent(Qr),Qr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xo,e,Xg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xo,Qg,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let m=c[l];r(e.shapes,m)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),m=a(e.shapes),f=a(e.skeletons),u=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),m.length>0&&(n.shapes=m),f.length>0&&(n.skeletons=f),u.length>0&&(n.animations=u),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return On('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),lf}static set DEFAULT_MATRIX_AUTO_UPDATE(e){On('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),lf=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return On('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),cf}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){On('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),cf=e}};pi.DEFAULT_UP=new O(0,1,0);var Di=class extends pi{constructor(){super(),this.isGroup=!0,this.type="Group"}},Zg={type:"move"},xa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Di,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Di,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Di,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let v of e.hand.values()){let g=t.getJointPose(v,n),d=this._getHandJoint(l,v);g!==null&&(d.matrix.fromArray(g.transform.matrix),d.matrix.decompose(d.position,d.quaternion,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=g.radius),d.visible=g!==null}let h=l.joints["index-finger-tip"],m=l.joints["thumb-tip"],f=h.position.distanceTo(m.position),u=.02,p=.005;l.inputState.pinching&&f>u+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=u-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Zg)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Di;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},W0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Sn={h:0,s:0,l:0},hr={h:0,s:0,l:0};function hf(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Pe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=oi){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,$e.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=$e.workingColorSpace){return this.r=e,this.g=t,this.b=n,$e.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=$e.workingColorSpace){if(e=kg(e,1),t=nt(t,0,1),n=nt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=hf(a,r,e+1/3),this.g=hf(a,r,e),this.b=hf(a,r,e-1/3)}return $e.colorSpaceToWorking(this,s),this}setStyle(e,t=oi){function n(r){r!==void 0&&parseFloat(r)<1&&Oe("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Oe("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Oe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=oi){let n=W0[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Oe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=fs(e.r),this.g=fs(e.g),this.b=fs(e.b),this}copyLinearToSRGB(e){return this.r=ca(e.r),this.g=ca(e.g),this.b=ca(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=oi){return $e.workingToColorSpace(Mi.copy(this),e),Math.round(nt(Mi.r*255,0,255))*65536+Math.round(nt(Mi.g*255,0,255))*256+Math.round(nt(Mi.b*255,0,255))}getHexString(e=oi){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=$e.workingColorSpace){$e.workingToColorSpace(Mi.copy(this),t);let n=Mi.r,s=Mi.g,r=Mi.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let m=a-o;switch(l=h<=.5?m/(a+o):m/(2-a-o),a){case n:c=(s-r)/m+(s<r?6:0);break;case s:c=(r-n)/m+2;break;case r:c=(n-s)/m+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=$e.workingColorSpace){return $e.workingToColorSpace(Mi.copy(this),t),e.r=Mi.r,e.g=Mi.g,e.b=Mi.b,e}getStyle(e=oi){$e.workingToColorSpace(Mi.copy(this),e);let t=Mi.r,n=Mi.g,s=Mi.b;return e!==oi?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Sn),this.setHSL(Sn.h+e,Sn.s+t,Sn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Sn),e.getHSL(hr),Sn.s===0&&(Sn.h=hr.h),hr.s===0&&(hr.h=Sn.h);let n=tf(Sn.h,hr.h,t),s=tf(Sn.s,hr.s,t),r=tf(Sn.l,hr.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Mi=new Pe;Pe.NAMES=W0;var ds=class extends pi{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new An,this.environmentIntensity=1,this.environmentRotation=new An,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},wn=new O,ls=new O,uf=new O,cs=new O,Yr=new O,Zr=new O,Pp=new O,ff=new O,df=new O,pf=new O,mf=new bt,gf=new bt,xf=new bt,va=class i{constructor(e=new O,t=new O,n=new O){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),wn.subVectors(e,t),s.cross(wn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){wn.subVectors(s,t),ls.subVectors(n,t),uf.subVectors(e,t);let a=wn.dot(wn),o=wn.dot(ls),c=wn.dot(uf),l=ls.dot(ls),h=ls.dot(uf),m=a*l-o*o;if(m===0)return r.set(0,0,0),null;let f=1/m,u=(l*c-o*h)*f,p=(a*h-o*c)*f;return r.set(1-u-p,p,u)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,cs)===null?!1:cs.x>=0&&cs.y>=0&&cs.x+cs.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,cs)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,cs.x),c.addScaledVector(a,cs.y),c.addScaledVector(o,cs.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return mf.setScalar(0),gf.setScalar(0),xf.setScalar(0),mf.fromBufferAttribute(e,t),gf.fromBufferAttribute(e,n),xf.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(mf,r.x),a.addScaledVector(gf,r.y),a.addScaledVector(xf,r.z),a}static isFrontFacing(e,t,n,s){return wn.subVectors(n,t),ls.subVectors(e,t),wn.cross(ls).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return wn.subVectors(this.c,this.b),ls.subVectors(this.a,this.b),wn.cross(ls).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Yr.subVectors(s,n),Zr.subVectors(r,n),ff.subVectors(e,n);let c=Yr.dot(ff),l=Zr.dot(ff);if(c<=0&&l<=0)return t.copy(n);df.subVectors(e,s);let h=Yr.dot(df),m=Zr.dot(df);if(h>=0&&m<=h)return t.copy(s);let f=c*m-h*l;if(f<=0&&c>=0&&h<=0&&c-h>0)return a=c/(c-h),t.copy(n).addScaledVector(Yr,a);pf.subVectors(e,r);let u=Yr.dot(pf),p=Zr.dot(pf);if(p>=0&&u<=p)return t.copy(r);let v=u*l-c*p;if(v<=0&&l>=0&&p<=0)return o=l/(l-p),t.copy(n).addScaledVector(Zr,o);let g=h*p-u*m;if(g<=0&&m-h>=0&&u-p>=0)return Pp.subVectors(r,s),o=(m-h)/(m-h+(u-p)),t.copy(s).addScaledVector(Pp,o);let d=1/(g+v+f);return a=v*d,o=f*d,t.copy(n).addScaledVector(Yr,a).addScaledVector(Zr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},zn=class{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Tn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Tn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Tn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Tn):Tn.fromBufferAttribute(r,a),Tn.applyMatrix4(e.matrixWorld),this.expandByPoint(Tn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Vl.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Vl.copy(n.boundingBox)),Vl.applyMatrix4(e.matrixWorld),this.union(Vl)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Tn),Tn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(vo),Wl.subVectors(this.max,vo),Jr.subVectors(e.a,vo),Kr.subVectors(e.b,vo),jr.subVectors(e.c,vo),!vf(Jg,Jr,Kr,jr,Wl)))return!1;Os.subVectors(Kr,Jr),Bs.subVectors(jr,Kr),ur.subVectors(Jr,jr);let t=[0,-Os.z,Os.y,0,-Bs.z,Bs.y,0,-ur.z,ur.y,Os.z,0,-Os.x,Bs.z,0,-Bs.x,ur.z,0,-ur.x,-Os.y,Os.x,0,-Bs.y,Bs.x,0,-ur.y,ur.x,0];return vf(t,Jr,Kr,jr,Wl)?(ql.crossVectors(Os,Bs),t=[ql.x,ql.y,ql.z],vf(t,Jr,Kr,jr,Wl)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Tn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Tn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(hs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),hs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),hs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),hs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),hs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),hs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),hs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),hs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(hs),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},hs=[new O,new O,new O,new O,new O,new O,new O,new O],Tn=new O,Vl=new zn,Jr=new O,Kr=new O,jr=new O,Os=new O,Bs=new O,ur=new O,vo=new O,Wl=new O,ql=new O,fr=new O,Jg=[1,0,0,0,1,0,0,0,1];function vf(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){fr.fromArray(i,r);let o=s.x*Math.abs(fr.x)+s.y*Math.abs(fr.y)+s.z*Math.abs(fr.z),c=e.dot(fr),l=t.dot(fr),h=n.dot(fr);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var Yt=new O,Xl=new Se,Kg=0,ht=class extends kn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Kg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=$f,this.updateRanges=[],this.gpuType=bi,this.version=0,this._normalizationScale=e!==void 0?Hh(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Xl.fromBufferAttribute(this,t),Xl.applyMatrix3(e),this.setXY(t,Xl.x,Xl.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyMatrix3(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyMatrix4(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.applyNormalMatrix(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Yt.fromBufferAttribute(this,t),Yt.transformDirection(e),this.setXYZ(t,Yt.x,Yt.y,Yt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):H0(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):V0(e,this.array)}};var Io=class extends ht{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Lo=class extends ht{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Ct=class extends ht{constructor(e,t,n){super(new Float32Array(e),t,n)}},jg=new zn,yo=new O,yf=new O,on=class{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):jg.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;yo.subVectors(e,this.center);let t=yo.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(yo,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(yf.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(yo.copy(e.center).add(yf)),this.expandByPoint(yo.copy(e.center).sub(yf))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},$g=0,rn=new Le,Mf=new pi,$r=new O,Vi=new zn,Mo=new zn,Nn=new O,Ql=new O,Yl=new O,Dt=class i extends kn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:$g++}),this.uuid=Sr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ug(e)?Lo:Io)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new We().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return rn.makeRotationFromQuaternion(e),this.applyMatrix4(rn),this}rotateX(e){return rn.makeRotationX(e),this.applyMatrix4(rn),this}rotateY(e){return rn.makeRotationY(e),this.applyMatrix4(rn),this}rotateZ(e){return rn.makeRotationZ(e),this.applyMatrix4(rn),this}translate(e,t,n){return rn.makeTranslation(e,t,n),this.applyMatrix4(rn),this}scale(e,t,n){return rn.makeScale(e,t,n),this.applyMatrix4(rn),this}lookAt(e){return Mf.lookAt(e),Mf.updateMatrix(),this.applyMatrix4(Mf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter($r).negate(),this.translate($r.x,$r.y,$r.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ct(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Oe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new zn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ue("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Vi.setFromBufferAttribute(r),this.morphTargetsRelative?(Ql.addVectors(this.boundingBox.min,Vi.min),Yl.addVectors(this.boundingBox.max,Vi.max),this.boundingBox.expandByPoint(Ql),this.boundingBox.expandByPoint(Yl)):(this.boundingBox.expandByPoint(Vi.min),this.boundingBox.expandByPoint(Vi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ue('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new on);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ue("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){let n=this.boundingSphere.center;if(Vi.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Mo.setFromBufferAttribute(o),this.morphTargetsRelative?(Ql.addVectors(Vi.min,Mo.min),Yl.addVectors(Vi.max,Mo.max),Vi.expandByPoint(Ql),Vi.expandByPoint(Yl)):(Vi.expandByPoint(Mo.min),Vi.expandByPoint(Mo.max))}Vi.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Nn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Nn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Nn.fromBufferAttribute(o,l),c&&($r.fromBufferAttribute(e,l),Nn.add($r)),s=Math.max(s,n.distanceToSquared(Nn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ue('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ue("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new ht(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let R=0;R<n.count;R++)o[R]=new O,c[R]=new O;let h=new O,m=new O,f=new O,u=new Se,p=new Se,v=new Se,g=new O,d=new O;function y(R,A,N){l[R]=l[A]=l[N]=1,h.fromBufferAttribute(n,R),m.fromBufferAttribute(n,A),f.fromBufferAttribute(n,N),u.fromBufferAttribute(r,R),p.fromBufferAttribute(r,A),v.fromBufferAttribute(r,N),m.sub(h),f.sub(h),p.sub(u),v.sub(u);let L=1/(p.x*v.y-v.x*p.y);isFinite(L)&&(g.copy(m).multiplyScalar(v.y).addScaledVector(f,-p.y).multiplyScalar(L),d.copy(f).multiplyScalar(p.x).addScaledVector(m,-v.x).multiplyScalar(L),o[R].add(g),o[A].add(g),o[N].add(g),c[R].add(d),c[A].add(d),c[N].add(d))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let R=0,A=E.length;R<A;++R){let N=E[R],L=N.start,I=N.count;for(let U=L,G=Math.min(e.count,L+I);U<G;U+=3)y(e.getX(U+0),e.getX(U+1),e.getX(U+2))}let M=new O,b=new O,_=new O,x=new O;function S(R){_.fromBufferAttribute(s,R),x.copy(_);let A=o[R];M.copy(A),M.sub(_.multiplyScalar(_.dot(A))).normalize(),M.lengthSq()===0&&(Math.abs(x.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(x,M).normalize()),b.crossVectors(x,A);let L=b.dot(c[R])<0?-1:1;a.setXYZW(R,M.x,M.y,M.z,L)}for(let R=0,A=n.count;R<A;++R)l[R]&&S(R);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new ht(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,u=n.count;f<u;f++)n.setXYZ(f,0,0,0);let s=new O,r=new O,a=new O,o=new O,c=new O,l=new O,h=new O,m=new O;if(e)for(let f=0,u=e.count;f<u;f+=3){let p=e.getX(f+0),v=e.getX(f+1),g=e.getX(f+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,g),h.subVectors(a,r),m.subVectors(s,r),h.cross(m),o.fromBufferAttribute(n,p),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,g),o.add(h),c.add(h),l.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,u=t.count;f<u;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),m.subVectors(s,r),h.cross(m),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Nn.fromBufferAttribute(e,t),Nn.normalize(),e.setXYZ(t,Nn.x,Nn.y,Nn.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,m=o.normalized,f=new l.constructor(c.length*h),u=0,p=0;for(let v=0,g=c.length;v<g;v++){o.isInterleavedBufferAttribute?u=c[v]*o.data.stride+o.offset:u=c[v]*h;for(let d=0;d<h;d++)f[p++]=l[u++]}return new ht(f,h,m)}if(this.index===null)return Oe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,m=l.length;h<m;h++){let f=l[h],u=e(f,n);c.push(u)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let m=0,f=l.length;m<f;m++){let u=l[m];h.push(u.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],m=r[l];for(let f=0,u=m.length;f<u;f++)h.push(m[f].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,h=a.length;l<h;l++){let m=a[l];this.addGroup(m.start,m.count,m.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Fc=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=$f,this.updateRanges=[],this.version=0,this.uuid=Sr()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Ip(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Ip(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Ip(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Sr()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Ci=new O,No=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Hh(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Ci.fromBufferAttribute(this,t),Ci.applyMatrix4(e),this.setXYZ(t,Ci.x,Ci.y,Ci.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ci.fromBufferAttribute(this,t),Ci.applyNormalMatrix(e),this.setXYZ(t,Ci.x,Ci.y,Ci.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ci.fromBufferAttribute(this,t),Ci.transformDirection(e),this.setXYZ(t,Ci.x,Ci.y,Ci.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Do("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new ht(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Do("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):H0(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):V0(e,this.data.array)}},_f=new O,e1=new O,t1=new We,En=class{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=_f.subVectors(n,t).cross(e1.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(_f),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||t1.getNormalMatrix(e),s=this.coplanarPoint(_f).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},i1=0,Rn=class extends kn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:i1++}),this.uuid=Sr(),this.name="",this.type="Material",this.blending=wa,this.side=Xs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=kf,this.blendDst=zf,this.blendEquation=Mr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Pe(0,0,0),this.blendAlpha=0,this.depthFunc=ha,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=I0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=_c,this.stencilZFail=_c,this.stencilZPass=_c,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Oe(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Oe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Pe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new En().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Se().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Se().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Cn=class extends Rn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Pe(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ea,_o=new O,ta=new O,ia=new O,na=new Se,bo=new Se,q0=new Le,Zl=new O,So=new O,Jl=new O,Lp=new Se,bf=new Se,Np=new Se,Gn=class extends pi{constructor(e=new Cn){if(super(),this.isSprite=!0,this.type="Sprite",ea===void 0){ea=new Dt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Fc(t,5);ea.setIndex([0,1,2,0,2,3]),ea.setAttribute("position",new No(n,3,0,!1)),ea.setAttribute("uv",new No(n,2,3,!1))}this.geometry=ea,this.material=e,this.center=new Se(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Ue('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ta.setFromMatrixScale(this.matrixWorld),q0.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ia.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ta.multiplyScalar(-ia.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;Kl(Zl.set(-.5,-.5,0),ia,a,ta,s,r),Kl(So.set(.5,-.5,0),ia,a,ta,s,r),Kl(Jl.set(.5,.5,0),ia,a,ta,s,r),Lp.set(0,0),bf.set(1,0),Np.set(1,1);let o=e.ray.intersectTriangle(Zl,So,Jl,!1,_o);if(o===null&&(Kl(So.set(-.5,.5,0),ia,a,ta,s,r),bf.set(0,1),o=e.ray.intersectTriangle(Zl,Jl,So,!1,_o),o===null))return;let c=e.ray.origin.distanceTo(_o);c<e.near||c>e.far||t.push({distance:c,point:_o.clone(),uv:va.getInterpolation(_o,Zl,So,Jl,Lp,bf,Np,new Se),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function Kl(i,e,t,n,s,r){na.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(bo.x=r*na.x-s*na.y,bo.y=s*na.x+r*na.y):bo.copy(na),i.copy(e),i.x+=bo.x,i.y+=bo.y,i.applyMatrix4(q0)}var us=new O,Sf=new O,jl=new O,$l=new O,mr=class{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,us)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=us.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(us.copy(this.origin).addScaledVector(this.direction,t),us.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Sf.copy(e).add(t).multiplyScalar(.5),jl.copy(t).sub(e).normalize(),$l.copy(this.origin).sub(Sf);let r=e.distanceTo(t)*.5,a=-this.direction.dot(jl),o=$l.dot(this.direction),c=-$l.dot(jl),l=$l.lengthSq(),h=Math.abs(1-a*a),m,f,u,p;if(h>0)if(m=a*c-o,f=a*o-c,p=r*h,m>=0)if(f>=-p)if(f<=p){let v=1/h;m*=v,f*=v,u=m*(m+a*f+2*o)+f*(a*m+f+2*c)+l}else f=r,m=Math.max(0,-(a*f+o)),u=-m*m+f*(f+2*c)+l;else f=-r,m=Math.max(0,-(a*f+o)),u=-m*m+f*(f+2*c)+l;else f<=-p?(m=Math.max(0,-(-a*r+o)),f=m>0?-r:Math.min(Math.max(-r,-c),r),u=-m*m+f*(f+2*c)+l):f<=p?(m=0,f=Math.min(Math.max(-r,-c),r),u=f*(f+2*c)+l):(m=Math.max(0,-(a*r+o)),f=m>0?r:Math.min(Math.max(-r,-c),r),u=-m*m+f*(f+2*c)+l);else f=a>0?-r:r,m=Math.max(0,-(a*f+o)),u=-m*m+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,m),s&&s.copy(Sf).addScaledVector(jl,f),u}intersectSphere(e,t){if(e.radius<0)return null;us.subVectors(e.center,this.origin);let n=us.dot(this.direction),s=us.dot(us)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,m=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),m>=0?(o=(e.min.z-f.z)*m,c=(e.max.z-f.z)*m):(o=(e.max.z-f.z)*m,c=(e.min.z-f.z)*m),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,us)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,h=o.z,m=e.x-a.x,f=e.y-a.y,u=e.z-a.z,p=t.x-a.x,v=t.y-a.y,g=t.z-a.z,d=n.x-a.x,y=n.y-a.y,E=n.z-a.z,M=Math.abs(c),b=Math.abs(l),_=Math.abs(h),x,S,R,A,N,L,I,U,G,j,V,Y;if(M>=b&&M>=_?(R=c,L=m,G=p,Y=d,c>=0?(x=l,S=h,A=f,N=u,I=v,U=g,j=y,V=E):(x=h,S=l,A=u,N=f,I=g,U=v,j=E,V=y)):b>=_?(R=l,L=f,G=v,Y=y,l>=0?(x=h,S=c,A=u,N=m,I=g,U=p,j=E,V=d):(x=c,S=h,A=m,N=u,I=p,U=g,j=d,V=E)):(R=h,L=u,G=g,Y=E,h>=0?(x=c,S=l,A=m,N=f,I=p,U=v,j=d,V=y):(x=l,S=c,A=f,N=m,I=v,U=p,j=y,V=d)),R===0)return null;let W=x/R,ee=S/R,Z=1/R,H=A-W*L,te=N-ee*L,D=I-W*G,k=U-ee*G,J=j-W*Y,oe=V-ee*Y,re=J*k-oe*D,Re=H*oe-te*J,et=D*te-k*H;if(s){if(re<0||Re<0||et<0)return null}else if((re<0||Re<0||et<0)&&(re>0||Re>0||et>0))return null;let Ce=re+Re+et;if(Ce===0)return null;let Ke=Z*(re*L+Re*G+et*Y);return(Ce>0?Ke<0:Ke>0)?null:this.at(Ke/Ce,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},zs=class extends Rn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Pe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new An,this.combine=Gf,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Fp=new Le,dr=new mr,ec=new on,Up=new O,tc=new O,ic=new O,nc=new O,Op=new O,Bp=new O,kp=new O,sc=new Se,rc=new Se,ac=new Se,wf=new bt,oc=new bt,zp=new O,lc=new O,gt=class extends pi{constructor(e=new Dt,t=new zs){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);let c=this.morphTargetInfluences;if(a&&c){oc.setScalar(0);for(let l=0,h=a.length;l<h;l++){let m=c[l];m!==0&&(wf.fromBufferAttribute(a[l],t),o?oc.addScaledVector(wf,m):oc.addScaledVector(wf.sub(n),m))}n.add(oc)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ec.copy(n.boundingSphere),ec.applyMatrix4(r),dr.copy(e.ray).recast(e.near),!(ec.containsPoint(dr.origin)===!1&&(dr.intersectSphere(ec,Up)===null||dr.origin.distanceToSquared(Up)>(e.far-e.near)**2))&&(Fp.copy(r).invert(),dr.copy(e.ray).applyMatrix4(Fp),!(n.boundingBox!==null&&dr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,dr)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,m=r.attributes.normal,f=r.groups,u=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,v=f.length;p<v;p++){let g=f[p],d=a[g.materialIndex],y=Math.max(g.start,u.start),E=Math.min(o.count,Math.min(g.start+g.count,u.start+u.count));for(let M=y,b=E;M<b;M+=3){let _=o.getX(M),x=o.getX(M+1),S=o.getX(M+2);s=cc(this,d,e,n,l,h,m,_,x,S),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let p=Math.max(0,u.start),v=Math.min(o.count,u.start+u.count);for(let g=p,d=v;g<d;g+=3){let y=o.getX(g),E=o.getX(g+1),M=o.getX(g+2);s=cc(this,a,e,n,l,h,m,y,E,M),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let p=0,v=f.length;p<v;p++){let g=f[p],d=a[g.materialIndex],y=Math.max(g.start,u.start),E=Math.min(c.count,Math.min(g.start+g.count,u.start+u.count));for(let M=y,b=E;M<b;M+=3){let _=M,x=M+1,S=M+2;s=cc(this,d,e,n,l,h,m,_,x,S),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let p=Math.max(0,u.start),v=Math.min(c.count,u.start+u.count);for(let g=p,d=v;g<d;g+=3){let y=g,E=g+1,M=g+2;s=cc(this,a,e,n,l,h,m,y,E,M),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function n1(i,e,t,n,s,r,a,o){let c;if(e.side===mi?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===Xs,o),c===null)return null;lc.copy(o),lc.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(lc);return l<t.near||l>t.far?null:{distance:l,point:lc.clone(),object:i}}function cc(i,e,t,n,s,r,a,o,c,l){i.getVertexAttribute("position",o,tc),i.getVertexAttribute("position",c,ic),i.getVertexAttribute("position",l,nc);let h=n1(i,e,t,n,tc,ic,nc,zp);if(h){let m=new O;va.getBarycoord(zp,tc,ic,nc,m),s&&(i.getVertexAttribute("uv",o,sc),i.getVertexAttribute("uv",c,rc),i.getVertexAttribute("uv",l,ac),h.uv=new Se().addScaledVector(sc,m.x).addScaledVector(rc,m.y).addScaledVector(ac,m.z)),r&&(i.getVertexAttribute("uv1",o,sc),i.getVertexAttribute("uv1",c,rc),i.getVertexAttribute("uv1",l,ac),h.uv1=new Se().addScaledVector(sc,m.x).addScaledVector(rc,m.y).addScaledVector(ac,m.z)),a&&(i.getVertexAttribute("normal",o,Op),i.getVertexAttribute("normal",c,Bp),i.getVertexAttribute("normal",l,kp),h.normal=new O().addScaledVector(Op,m.x).addScaledVector(Bp,m.y).addScaledVector(kp,m.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:c,c:l,normal:new O,materialIndex:0};va.getNormal(tc,ic,nc,f.normal),h.face=f,h.barycoord=m}return h}var ps=class extends _i{constructor(e=null,t=1,n=1,s,r,a,o,c,l=st,h=st,m,f){super(null,a,o,c,l,h,s,r,m,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var gr=class extends ht{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},sa=new Le,Gp=new Le,hc=[],Hp=new zn,s1=new Le,wo=new gt,To=new on,Fi=class extends gt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new gr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,s1)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new zn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,sa),Hp.copy(e.boundingBox).applyMatrix4(sa),this.boundingBox.union(Hp)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new on),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,sa),To.copy(e.boundingSphere).applyMatrix4(sa),this.boundingSphere.union(To)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(wo.geometry=this.geometry,wo.material=this.material,wo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),To.copy(this.boundingSphere),To.applyMatrix4(n),e.ray.intersectsSphere(To)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,sa),Gp.multiplyMatrices(n,sa),wo.matrixWorld=Gp,wo.raycast(e,hc);for(let a=0,o=hc.length;a<o;a++){let c=hc[a];c.instanceId=r,c.object=this,t.push(c)}hc.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new gr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ps(new Float32Array(s*this.count),s,this.count,br,bi));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*e;return r[c]=o,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},pr=new on,r1=new Se(.5,.5),uc=new O,Gs=class{constructor(e=new En,t=new En,n=new En,s=new En,r=new En,a=new En){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=an,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],m=r[5],f=r[6],u=r[7],p=r[8],v=r[9],g=r[10],d=r[11],y=r[12],E=r[13],M=r[14],b=r[15];if(s[0].setComponents(l-a,u-h,d-p,b-y).normalize(),s[1].setComponents(l+a,u+h,d+p,b+y).normalize(),s[2].setComponents(l+o,u+m,d+v,b+E).normalize(),s[3].setComponents(l-o,u-m,d-v,b-E).normalize(),n)s[4].setComponents(c,f,g,M).normalize(),s[5].setComponents(l-c,u-f,d-g,b-M).normalize();else if(s[4].setComponents(l-c,u-f,d-g,b-M).normalize(),t===an)s[5].setComponents(l+c,u+f,d+g,b+M).normalize();else if(t===ua)s[5].setComponents(c,f,g,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),pr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),pr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(pr)}intersectsSprite(e){pr.center.set(0,0,0);let t=r1.distanceTo(e.center);return pr.radius=.7071067811865476+t,pr.applyMatrix4(e.matrixWorld),this.intersectsSphere(pr)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(uc.x=s.normal.x>0?e.max.x:e.min.x,uc.y=s.normal.y>0?e.max.y:e.min.y,uc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(uc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Vp=new Le,Uc=class i{constructor(){this.coordinateSystem=an,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Vp.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Gs),n[s].setFromProjectionMatrix(Vp,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Gs),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Oc=class extends Rn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Pe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Bc=new O,kc=new O,Wp=new Le,Eo=new mr,fc=new on,Tf=new O,qp=new O,zc=class extends pi{constructor(e=new Dt,t=new Oc){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Bc.fromBufferAttribute(t,s-1),kc.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Bc.distanceTo(kc);e.setAttribute("lineDistance",new Ct(n,1))}else Oe("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),fc.copy(n.boundingSphere),fc.applyMatrix4(s),fc.radius+=r,e.ray.intersectsSphere(fc)===!1)return;Wp.copy(s).invert(),Eo.copy(e.ray).applyMatrix4(Wp);let o=r/s.getMaxScaleOnAxis(),c=o*o,l=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let u=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let v=u,g=p-1;v<g;v+=l){let d=h.getX(v),y=h.getX(v+1),E=dc(this,e,Eo,c,d,y,v);E&&t.push(E)}if(this.isLineLoop){let v=h.getX(p-1),g=h.getX(u),d=dc(this,e,Eo,c,v,g,p-1);d&&t.push(d)}}else{let u=Math.max(0,a.start),p=Math.min(f.count,a.start+a.count);for(let v=u,g=p-1;v<g;v+=l){let d=dc(this,e,Eo,c,v,v+1,v);d&&t.push(d)}if(this.isLineLoop){let v=dc(this,e,Eo,c,p-1,u,p-1);v&&t.push(v)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function dc(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(Bc.fromBufferAttribute(o,s),kc.fromBufferAttribute(o,r),t.distanceSqToSegment(Bc,kc,Tf,qp)>n)return;Tf.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Tf);if(!(l<e.near||l>e.far))return{distance:l,point:qp.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Xp=new O,Qp=new O,Fo=class extends zc{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Xp.fromBufferAttribute(t,s),Qp.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Xp.distanceTo(Qp);e.setAttribute("lineDistance",new Ct(n,1))}else Oe("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var ya=class extends Rn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Pe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Yp=new Le,Pf=new mr,pc=new on,mc=new O,Uo=class extends pi{constructor(e=new Dt,t=new ya){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),pc.copy(n.boundingSphere),pc.applyMatrix4(s),pc.radius+=r,e.ray.intersectsSphere(pc)===!1)return;Yp.copy(s).invert(),Pf.copy(e.ray).applyMatrix4(Yp);let o=r/s.getMaxScaleOnAxis(),c=o*o,l=n.index,m=n.attributes.position;if(l!==null){let f=Math.max(0,a.start),u=Math.min(l.count,a.start+a.count);for(let p=f,v=u;p<v;p++){let g=l.getX(p);mc.fromBufferAttribute(m,g),Zp(mc,g,c,s,e,t,this)}}else{let f=Math.max(0,a.start),u=Math.min(m.count,a.start+a.count);for(let p=f,v=u;p<v;p++)mc.fromBufferAttribute(m,p),Zp(mc,p,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Zp(i,e,t,n,s,r,a){let o=Pf.distanceSqToPoint(i);if(o<t){let c=new O;Pf.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Oo=class extends _i{constructor(e=[],t=ys,n,s,r,a,o,c,l,h){super(e,t,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Bo=class extends _i{constructor(e,t,n,s,r,a,o,c,l){super(e,t,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var qi=class extends _i{constructor(e,t,n=Pi,s,r,a,o=st,c=st,l,h=Wi,m=1){if(h!==Wi&&h!==cn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:m};super(f,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new pa(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},ko=class extends qi{constructor(e,t=Pi,n=ys,s,r,a=st,o=st,c,l=Wi){let h={width:e,height:e,depth:1},m=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,c,l),this.image=m,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},zo=class extends _i{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ln=class i extends Dt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],m=[],f=0,u=0;p("z","y","x",-1,-1,n,t,e,a,r,0),p("z","y","x",1,-1,n,t,-e,a,r,1),p("x","z","y",1,1,e,n,t,s,a,2),p("x","z","y",1,-1,e,n,-t,s,a,3),p("x","y","z",1,-1,e,t,n,s,r,4),p("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Ct(l,3)),this.setAttribute("normal",new Ct(h,3)),this.setAttribute("uv",new Ct(m,2));function p(v,g,d,y,E,M,b,_,x,S,R){let A=M/x,N=b/S,L=M/2,I=b/2,U=_/2,G=x+1,j=S+1,V=0,Y=0,W=new O;for(let ee=0;ee<j;ee++){let Z=ee*N-I;for(let H=0;H<G;H++){let te=H*A-L;W[v]=te*y,W[g]=Z*E,W[d]=U,l.push(W.x,W.y,W.z),W[v]=0,W[g]=0,W[d]=_>0?1:-1,h.push(W.x,W.y,W.z),m.push(H/x),m.push(1-ee/S),V+=1}}for(let ee=0;ee<S;ee++)for(let Z=0;Z<x;Z++){let H=f+Z+G*ee,te=f+Z+G*(ee+1),D=f+(Z+1)+G*(ee+1),k=f+(Z+1)+G*ee;c.push(H,te,k),c.push(te,D,k),Y+=6}o.addGroup(u,Y,R),u+=Y,f+=V}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Gc=class i extends Dt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],m=[],f=[],u=[],p=0,v=[],g=n/2,d=0;y(),a===!1&&(e>0&&E(!0),t>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new Ct(m,3)),this.setAttribute("normal",new Ct(f,3)),this.setAttribute("uv",new Ct(u,2));function y(){let M=new O,b=new O,_=0,x=(t-e)/n;for(let S=0;S<=r;S++){let R=[],A=S/r,N=A*(t-e)+e;for(let L=0;L<=s;L++){let I=L/s,U=I*c+o,G=Math.sin(U),j=Math.cos(U);b.x=N*G,b.y=-A*n+g,b.z=N*j,m.push(b.x,b.y,b.z),M.set(G,x,j).normalize(),f.push(M.x,M.y,M.z),u.push(I,1-A),R.push(p++)}v.push(R)}for(let S=0;S<s;S++)for(let R=0;R<r;R++){let A=v[R][S],N=v[R+1][S],L=v[R+1][S+1],I=v[R][S+1];(e>0||R!==0)&&(h.push(A,N,I),_+=3),(t>0||R!==r-1)&&(h.push(N,L,I),_+=3)}l.addGroup(d,_,0),d+=_}function E(M){let b=p,_=new Se,x=new O,S=0,R=M===!0?e:t,A=M===!0?1:-1;for(let L=1;L<=s;L++)m.push(0,g*A,0),f.push(0,A,0),u.push(.5,.5),p++;let N=p;for(let L=0;L<=s;L++){let U=L/s*c+o,G=Math.cos(U),j=Math.sin(U);x.x=R*j,x.y=g*A,x.z=R*G,m.push(x.x,x.y,x.z),f.push(0,A,0),_.x=G*.5+.5,_.y=j*.5*A+.5,u.push(_.x,_.y),p++}for(let L=0;L<s;L++){let I=b+L,U=N+L;M===!0?h.push(U,U+1,I):h.push(U+1,U,I),S+=3}l.addGroup(d,S,M===!0?1:2),d+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Go=class i extends Gc{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Hs=class i extends Dt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,m=e/o,f=t/c,u=[],p=[],v=[],g=[];for(let d=0;d<h;d++){let y=d*f-a;for(let E=0;E<l;E++){let M=E*m-r;p.push(M,-y,0),v.push(0,0,1),g.push(E/o),g.push(1-d/c)}}for(let d=0;d<c;d++)for(let y=0;y<o;y++){let E=y+l*d,M=y+l*(d+1),b=y+1+l*(d+1),_=y+1+l*d;u.push(E,M,_),u.push(M,b,_)}this.setIndex(u),this.setAttribute("position",new Ct(p,3)),this.setAttribute("normal",new Ct(v,3)),this.setAttribute("uv",new Ct(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var Ho=class i extends Dt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,h=[],m=new O,f=new O,u=[],p=[],v=[],g=[];for(let d=0;d<=n;d++){let y=[],E=d/n,M=a+E*o,b=e*Math.cos(M),_=Math.sqrt(e*e-b*b),x=0;d===0&&a===0?x=.5/t:d===n&&c===Math.PI&&(x=-.5/t);for(let S=0;S<=t;S++){let R=S/t,A=s+R*r;m.x=-_*Math.cos(A),m.y=b,m.z=_*Math.sin(A),p.push(m.x,m.y,m.z),f.copy(m).normalize(),v.push(f.x,f.y,f.z),g.push(R+x,1-E),y.push(l++)}h.push(y)}for(let d=0;d<n;d++)for(let y=0;y<t;y++){let E=h[d][y+1],M=h[d][y],b=h[d+1][y],_=h[d+1][y+1];(d!==0||a>0)&&u.push(E,M,_),(d!==n-1||c<Math.PI)&&u.push(M,b,_)}this.setIndex(u),this.setAttribute("position",new Ct(p,3)),this.setAttribute("normal",new Ct(v,3)),this.setAttribute("uv",new Ct(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function wr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Jp(s))s.isRenderTargetTexture?(Oe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Jp(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Si(i){let e={};for(let t=0;t<i.length;t++){let n=wr(i[t]);for(let s in n)e[s]=n[s]}return e}function Jp(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function a1(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function td(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:$e.workingColorSpace}var bs={clone:wr,merge:Si},o1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,l1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ot=class extends Rn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=o1,this.fragmentShader=l1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=wr(e.uniforms),this.uniformsGroups=a1(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Pe().setHex(s.value);break;case"v2":this.uniforms[n].value=new Se().fromArray(s.value);break;case"v3":this.uniforms[n].value=new O().fromArray(s.value);break;case"v4":this.uniforms[n].value=new bt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new We().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Le().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ma=class extends ot{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},li=class extends Rn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Pe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Pe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=zh,this.normalScale=new Se(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new An,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Hc=class extends Rn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=D0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Vc=class extends Rn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ra(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function gc(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Vs=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];i:{e:{let a;t:{n:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break n;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break i}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Wc=class extends Vs{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Rf,endingEnd:Rf}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Cf:r=e,o=2*t-n;break;case Df:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Cf:a=e,c=2*n-t;break;case Df:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,m=this._offsetNext,f=this._weightPrev,u=this._weightNext,p=(n-t)/(s-t),v=p*p,g=v*p,d=-f*g+2*f*v-f*p,y=(1+f)*g+(-1.5-2*f)*v+(-.5+f)*p+1,E=(-1-u)*g+(1.5+u)*v+.5*p,M=u*g-u*v;for(let b=0;b!==o;++b)r[b]=d*a[h+b]+y*a[l+b]+E*a[c+b]+M*a[m+b];return r}},qc=class extends Vs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(s-t),m=1-h;for(let f=0;f!==o;++f)r[f]=a[l+f]*m+a[c+f]*h;return r}},Xc=class extends Vs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Qc=class extends Vs{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this.inTangents,m=this.outTangents;if(!h||!m){let p=(n-t)/(s-t),v=1-p;for(let g=0;g!==o;++g)r[g]=a[l+g]*v+a[c+g]*p;return r}let f=o*2,u=e-1;for(let p=0;p!==o;++p){let v=a[l+p],g=a[c+p],d=u*f+p*2,y=m[d],E=m[d+1],M=e*f+p*2,b=h[M],_=h[M+1],x=h1(n,t,y,b,s);r[p]=X0(x,v,E,_,g)}return r}};function X0(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function c1(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function h1(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=X0(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let c=c1(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var Xi=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ra(t,this.TimeBufferType),this.values=ra(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ra(e.times,Array),values:ra(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),gc(e.settings)&&(n.settings={inTangents:ra(e.settings.inTangents,Array),outTangents:ra(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Xc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new qc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Wc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Qc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Ao:t=this.InterpolantFactoryMethodDiscrete;break;case Pc:t=this.InterpolantFactoryMethodLinear;break;case Mc:t=this.InterpolantFactoryMethodSmooth;break;case Af:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Oe("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ao;case this.InterpolantFactoryMethodLinear:return Pc;case this.InterpolantFactoryMethodSmooth:return Mc;case this.InterpolantFactoryMethodBezier:return Af}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;gc(this.settings)&&(Kp(this.settings.inTangents,e),Kp(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;gc(this.settings)&&(jp(this.settings.inTangents,e),jp(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ue("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ue("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Ue("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){Ue("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&Bg(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){Ue("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Mc,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(s)c=!0;else{let m=o*n,f=m-n,u=m+n;for(let p=0;p!==n;++p){let v=t[m+p];if(v!==t[f+p]||v!==t[u+p]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let m=o*n,f=a*n;for(let u=0;u!==n;++u)t[f+u]=t[m+u]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,gc(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Kp(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function jp(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Xi.prototype.ValueTypeName="";Xi.prototype.TimeBufferType=Float32Array;Xi.prototype.ValueBufferType=Float32Array;Xi.prototype.DefaultInterpolation=Pc;var Ws=class extends Xi{constructor(e,t,n){super(e,t,n)}};Ws.prototype.ValueTypeName="bool";Ws.prototype.ValueBufferType=Array;Ws.prototype.DefaultInterpolation=Ao;Ws.prototype.InterpolantFactoryMethodLinear=void 0;Ws.prototype.InterpolantFactoryMethodSmooth=void 0;var Yc=class extends Xi{constructor(e,t,n,s){super(e,t,n,s)}};Yc.prototype.ValueTypeName="color";var Zc=class extends Xi{constructor(e,t,n,s){super(e,t,n,s)}};Zc.prototype.ValueTypeName="number";var Jc=class extends Vs{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let h=l+o;l!==h;l+=4)$t.slerpFlat(r,0,a,l-o,a,l,c);return r}},Vo=class extends Xi{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Jc(this.times,this.values,this.getValueSize(),e)}};Vo.prototype.ValueTypeName="quaternion";Vo.prototype.InterpolantFactoryMethodSmooth=void 0;var qs=class extends Xi{constructor(e,t,n){super(e,t,n)}};qs.prototype.ValueTypeName="string";qs.prototype.ValueBufferType=Array;qs.prototype.DefaultInterpolation=Ao;qs.prototype.InterpolantFactoryMethodLinear=void 0;qs.prototype.InterpolantFactoryMethodSmooth=void 0;var Kc=class extends Xi{constructor(e,t,n,s){super(e,t,n,s)}};Kc.prototype.ValueTypeName="vector";var bc={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&($p(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!$p(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function $p(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var jc=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,m){return l.push(h,m),this},this.removeHandler=function(h){let m=l.indexOf(h);return m!==-1&&l.splice(m,2),this},this.getHandler=function(h){for(let m=0,f=l.length;m<f;m+=2){let u=l[m],p=l[m+1];if(u.global&&(u.lastIndex=0),u.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Q0=new jc,_a=class{constructor(e){this.manager=e!==void 0?e:Q0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};_a.DEFAULT_MATERIAL_NAME="__DEFAULT";var aa=new WeakMap,$c=class extends _a{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=bc.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let m=aa.get(a);m===void 0&&(m=[],aa.set(a,m)),m.push({onLoad:t,onError:s})}return a}let o=fa("img");function c(){h(),t&&t(this);let m=aa.get(this)||[];for(let f=0;f<m.length;f++){let u=m[f];u.onLoad&&u.onLoad(this)}aa.delete(this),r.manager.itemEnd(e)}function l(m){h(),s&&s(m),bc.remove(`image:${e}`);let f=aa.get(this)||[];for(let u=0;u<f.length;u++){let p=f[u];p.onError&&p.onError(m)}aa.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),bc.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var Wo=class extends _a{constructor(e){super(e)}load(e,t,n,s){let r=new _i,a=new $c(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},qo=class extends pi{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Pe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},ms=class extends qo{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(pi.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Pe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Ef=new Le,e0=new O,t0=new O,eh=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Se(512,512),this.mapType=Ui,this.map=null,this.mapPass=null,this.matrix=new Le,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Gs,this._frameExtents=new Se(1,1),this._viewportCount=1,this._viewports=[new bt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;e0.setFromMatrixPosition(e.matrixWorld),t.position.copy(e0),t0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(t0),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Ef.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Ef,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;e.coordinateSystem===ua||e.reversedDepth?t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),t.multiply(Ef)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},xc=new O,vc=new $t,Fn=new O,Xo=class extends pi{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Le,this.projectionMatrix=new Le,this.projectionMatrixInverse=new Le,this.coordinateSystem=an,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(xc,vc,Fn),Fn.x===1&&Fn.y===1&&Fn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xc,vc,Fn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(xc,vc,Fn),Fn.x===1&&Fn.y===1&&Fn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xc,vc,Fn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},ks=new O,i0=new Se,n0=new Se,jt=class extends Xo{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ic*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ef*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ic*2*Math.atan(Math.tan(ef*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ks.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ks.x,ks.y).multiplyScalar(-e/ks.z),ks.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ks.x,ks.y).multiplyScalar(-e/ks.z)}getViewSize(e,t){return this.getViewBounds(e,i0,n0),t.subVectors(n0,i0)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ef*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var gs=class extends Xo{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},If=class extends eh{constructor(){super(new gs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},xs=class extends qo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(pi.DEFAULT_UP),this.updateMatrix(),this.target=new pi,this.shadow=new If}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var oa=-90,la=1,ba=class extends pi{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new jt(oa,la,e,t);s.layers=this.layers,this.add(s);let r=new jt(oa,la,e,t);r.layers=this.layers,this.add(r);let a=new jt(oa,la,e,t);a.layers=this.layers,this.add(a);let o=new jt(oa,la,e,t);o.layers=this.layers,this.add(o);let c=new jt(oa,la,e,t);c.layers=this.layers,this.add(c);let l=new jt(oa,la,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===an)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===ua)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,m=e.getRenderTarget(),f=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=v,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(m,f,u),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},th=class extends jt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Qo=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=u1.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function u1(){this._document.hidden===!1&&this.reset()}var id="\\[\\]\\.:\\/",f1=new RegExp("["+id+"]","g"),nd="[^"+id+"]",d1="[^"+id.replace("\\.","")+"]",p1=/((?:WC+[\/:])*)/.source.replace("WC",nd),m1=/(WCOD+)?/.source.replace("WCOD",d1),g1=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",nd),x1=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",nd),v1=new RegExp("^"+p1+m1+g1+x1+"$"),y1=["material","materials","bones","map"],yc=["__proto__","constructor","prototype"],Lf=class{constructor(e,t,n){let s=n||Nt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Nt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(f1,"")}static parseTrackName(e){let t=v1.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);y1.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Oe("PropertyBinding: No target node found for track: "+this.path+".");return}if(yc.includes(n)||yc.includes(t.objectIndex)||yc.includes(s)||yc.includes(r)){Ue("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){Ue("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ue("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ue("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ue("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ue("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ue("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){Ue("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;Ue("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ue("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ue("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){Ue("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Nt.Composite=Lf;Nt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Nt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Nt.prototype.GetterByBindingType=[Nt.prototype._getValue_direct,Nt.prototype._getValue_array,Nt.prototype._getValue_arrayElement,Nt.prototype._getValue_toArray];Nt.prototype.SetterByBindingTypeAndVersioning=[[Nt.prototype._setValue_direct,Nt.prototype._setValue_direct_setNeedsUpdate,Nt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Nt.prototype._setValue_array,Nt.prototype._setValue_array_setNeedsUpdate,Nt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Nt.prototype._setValue_arrayElement,Nt.prototype._setValue_arrayElement_setNeedsUpdate,Nt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Nt.prototype._setValue_fromArray,Nt.prototype._setValue_fromArray_setNeedsUpdate,Nt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var gM=new Float32Array(1);var s0=new Le,xr=class{constructor(e,t,n=0,s=1/0){this.ray=new mr(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new ga,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Ue("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return s0.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(s0),this}intersectObject(e,t=!0,n=[]){return Nf(e,this,n,t),n.sort(r0),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Nf(e[s],this,n,t);return n.sort(r0),n}};function r0(i,e){return i.distance-e.distance}function Nf(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Nf(r[a],e,t,!0)}}var cd=class cd{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};cd.prototype.isMatrix2=!0;var Ff=cd;function sd(i,e,t,n){let s=M1(n);switch(t){case Yf:return i*e;case br:return i*e/s.components*s.byteLength;case oh:return i*e/s.components*s.byteLength;case Ys:return i*e*2/s.components*s.byteLength;case lh:return i*e*2/s.components*s.byteLength;case Zf:return i*e*3/s.components*s.byteLength;case Vt:return i*e*4/s.components*s.byteLength;case ch:return i*e*4/s.components*s.byteLength;case il:case nl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case sl:case rl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case uh:case dh:return Math.max(i,16)*Math.max(e,8)/4;case hh:case fh:return Math.max(i,8)*Math.max(e,8)/2;case ph:case mh:case xh:case vh:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case gh:case al:case yh:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Mh:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case _h:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case bh:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Sh:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case wh:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Th:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Eh:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Ah:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Rh:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Ch:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Dh:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Ph:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Ih:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Lh:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Nh:case Fh:case Uh:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Oh:case Bh:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ol:case kh:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function M1(i){switch(i){case Ui:case Wf:return{byteLength:1,components:1};case Ta:case qf:case Pt:return{byteLength:2,components:1};case rh:case ah:return{byteLength:2,components:4};case Pi:case sh:case bi:return{byteLength:4,components:1};case Xf:case Qf:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Oe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function mm(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function _1(i){let e=new WeakMap;function t(c,l){let h=c.array,m=c.usage,f=h.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,h,m),c.onUploadCallback();let p;if(h instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=i.HALF_FLOAT;else if(h instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=i.SHORT;else if(h instanceof Uint32Array)p=i.UNSIGNED_INT;else if(h instanceof Int32Array)p=i.INT;else if(h instanceof Int8Array)p=i.BYTE;else if(h instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:u,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:f}}function n(c,l,h){let m=l.array,f=l.updateRanges;if(i.bindBuffer(h,c),f.length===0)i.bufferSubData(h,0,m);else{f.sort(s);let u=0;for(let p=1;p<f.length;p++){let v=f[u],g=f[p];g.start<=v.start+v.count+1?v.count=Math.max(v.count,g.start+g.count-v.start):(++u,f[u]=g)}f.length=u+1;for(let p=0,v=f.length;p<v;p++){let g=f[p];i.bufferSubData(h,g.start*m.BYTES_PER_ELEMENT,m,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=e.get(c);l&&(i.deleteBuffer(l.buffer),e.delete(c))}function o(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let m=e.get(c);(!m||m.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let h=e.get(c);if(h===void 0)e.set(c,t(c,l));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,c,l),h.version=c.version}}return{get:r,remove:a,update:o}}var b1=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,S1=`#ifdef USE_ALPHAHASH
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
#endif`,w1=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,T1=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,E1=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,A1=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,R1=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,C1=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,D1=`#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,P1=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,I1=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,L1=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,N1=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,F1=`#ifdef USE_IRIDESCENCE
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
#endif`,U1=`#ifdef USE_BUMPMAP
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
#endif`,O1=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,B1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,k1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,z1=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,G1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,H1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,V1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,W1=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,q1=`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,X1=`vec3 transformedNormal = objectNormal;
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
#endif`,Q1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Y1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Z1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,J1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,K1="gl_FragColor = linearToOutputTexel( gl_FragColor );",j1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,$1=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,e2=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,t2=`#ifdef USE_ENVMAP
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
#endif`,i2=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,n2=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,s2=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,r2=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,a2=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,o2=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,l2=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,c2=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,h2=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,u2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,f2=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,d2=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,p2=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,m2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,g2=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,x2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,v2=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,y2=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,M2=`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,_2=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,b2=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,S2=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,w2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,T2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,E2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,A2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,R2=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,C2=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,D2=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,P2=`#if defined( USE_POINTS_UV )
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
#endif`,I2=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,L2=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,N2=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,F2=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,U2=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,O2=`#ifdef USE_MORPHTARGETS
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
#endif`,B2=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,k2=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,z2=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,G2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,H2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,V2=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,W2=`#ifdef USE_NORMALMAP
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
#endif`,q2=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,X2=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Q2=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Y2=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Z2=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,J2=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,K2=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,j2=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,$2=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ex=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,tx=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ix=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,nx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,sx=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,rx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,ax=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,ox=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,lx=`#ifdef USE_SKINNING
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
#endif`,cx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,hx=`#ifdef USE_SKINNING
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
#endif`,ux=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,fx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,dx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,px=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,mx=`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,gx=`#ifdef USE_TRANSMISSION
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
#endif`,xx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,vx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,yx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,Mx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,_x=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,bx=`uniform sampler2D t2D;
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
}`,wx=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Tx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ex=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ax=`#include <common>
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
}`,Rx=`#if DEPTH_PACKING == 3200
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
}`,Cx=`#define DISTANCE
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
}`,Dx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Px=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ix=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lx=`uniform float scale;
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
}`,Nx=`uniform vec3 diffuse;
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
}`,Fx=`#include <common>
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
}`,Ux=`uniform vec3 diffuse;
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
}`,Ox=`#define LAMBERT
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
}`,Bx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,kx=`#define MATCAP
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
}`,zx=`#define MATCAP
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
}`,Gx=`#define NORMAL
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
}`,Hx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Vx=`#define PHONG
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
}`,Wx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,qx=`#define STANDARD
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
}`,Xx=`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,Qx=`#define TOON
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
}`,Yx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,Zx=`uniform float size;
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
}`,Jx=`uniform vec3 diffuse;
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
}`,Kx=`#include <common>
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
}`,jx=`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,$x=`uniform float rotation;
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
}`,ev=`uniform vec3 diffuse;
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
}`,Ze={alphahash_fragment:b1,alphahash_pars_fragment:S1,alphamap_fragment:w1,alphamap_pars_fragment:T1,alphatest_fragment:E1,alphatest_pars_fragment:A1,aomap_fragment:R1,aomap_pars_fragment:C1,batching_pars_vertex:D1,batching_vertex:P1,begin_vertex:I1,beginnormal_vertex:L1,bsdfs:N1,iridescence_fragment:F1,bumpmap_pars_fragment:U1,clipping_planes_fragment:O1,clipping_planes_pars_fragment:B1,clipping_planes_pars_vertex:k1,clipping_planes_vertex:z1,color_fragment:G1,color_pars_fragment:H1,color_pars_vertex:V1,color_vertex:W1,common:q1,defaultnormal_vertex:X1,displacementmap_pars_vertex:Q1,displacementmap_vertex:Y1,emissivemap_fragment:Z1,emissivemap_pars_fragment:J1,colorspace_fragment:K1,colorspace_pars_fragment:j1,envmap_fragment:$1,envmap_common_pars_fragment:e2,envmap_pars_fragment:t2,envmap_pars_vertex:i2,envmap_physical_pars_fragment:d2,envmap_vertex:n2,fog_vertex:s2,fog_pars_vertex:r2,fog_fragment:a2,fog_pars_fragment:o2,gradientmap_pars_fragment:l2,lightmap_pars_fragment:c2,lights_lambert_fragment:h2,lights_lambert_pars_fragment:u2,lights_pars_begin:f2,lights_toon_fragment:p2,lights_toon_pars_fragment:m2,lights_phong_fragment:g2,lights_phong_pars_fragment:x2,lights_physical_fragment:v2,lights_physical_pars_fragment:y2,lights_fragment_begin:M2,lights_fragment_maps:_2,lights_fragment_end:b2,lightprobes_pars_fragment:S2,logdepthbuf_fragment:w2,logdepthbuf_pars_fragment:T2,logdepthbuf_pars_vertex:E2,logdepthbuf_vertex:A2,map_fragment:R2,map_pars_fragment:C2,map_particle_fragment:D2,map_particle_pars_fragment:P2,metalnessmap_fragment:I2,metalnessmap_pars_fragment:L2,morphinstance_vertex:N2,morphcolor_vertex:F2,morphnormal_vertex:U2,morphtarget_pars_vertex:O2,morphtarget_vertex:B2,normal_fragment_begin:k2,normal_fragment_maps:z2,normal_pars_fragment:G2,normal_pars_vertex:H2,normal_vertex:V2,normalmap_pars_fragment:W2,clearcoat_normal_fragment_begin:q2,clearcoat_normal_fragment_maps:X2,clearcoat_pars_fragment:Q2,iridescence_pars_fragment:Y2,opaque_fragment:Z2,packing:J2,premultiplied_alpha_fragment:K2,project_vertex:j2,dithering_fragment:$2,dithering_pars_fragment:ex,roughnessmap_fragment:tx,roughnessmap_pars_fragment:ix,shadowmap_pars_fragment:nx,shadowmap_pars_vertex:sx,shadowmap_vertex:rx,shadowmask_pars_fragment:ax,skinbase_vertex:ox,skinning_pars_vertex:lx,skinning_vertex:cx,skinnormal_vertex:hx,specularmap_fragment:ux,specularmap_pars_fragment:fx,tonemapping_fragment:dx,tonemapping_pars_fragment:px,transmission_fragment:mx,transmission_pars_fragment:gx,uv_pars_fragment:xx,uv_pars_vertex:vx,uv_vertex:yx,worldpos_vertex:Mx,background_vert:_x,background_frag:bx,backgroundCube_vert:Sx,backgroundCube_frag:wx,cube_vert:Tx,cube_frag:Ex,depth_vert:Ax,depth_frag:Rx,distance_vert:Cx,distance_frag:Dx,equirect_vert:Px,equirect_frag:Ix,linedashed_vert:Lx,linedashed_frag:Nx,meshbasic_vert:Fx,meshbasic_frag:Ux,meshlambert_vert:Ox,meshlambert_frag:Bx,meshmatcap_vert:kx,meshmatcap_frag:zx,meshnormal_vert:Gx,meshnormal_frag:Hx,meshphong_vert:Vx,meshphong_frag:Wx,meshphysical_vert:qx,meshphysical_frag:Xx,meshtoon_vert:Qx,meshtoon_frag:Yx,points_vert:Zx,points_frag:Jx,shadow_vert:Kx,shadow_frag:jx,sprite_vert:$x,sprite_frag:ev},ul=class extends at{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Oo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ln(5,5,5),r=new ot({name:"CubemapFromEquirect",uniforms:wr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:mi,blending:vs});r.uniforms.tEquirect.value=t;let a=new gt(s,r),o=t.minFilter;return t.minFilter===Ms&&(t.minFilter=xt),new ba(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},qh=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new ba(1,10,null),this._boxMesh=new gt(new ln(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===ys||e.mapping===Qs?(this._cubemapMaterial===null&&(this._cubemapMaterial=Z0(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Y0(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Z0(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Y0(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Xh(i,e,t){return new ul(i,{minFilter:Ms,generateMipmaps:e,type:Pt,colorSpace:Ro,depthBuffer:t})}function Aa(i,e,t){return new ot({name:i,uniforms:e,vertexShader:Ze.cube_vert,fragmentShader:t,side:mi,blending:vs,depthTest:!1,depthWrite:!1})}function Y0(i){return Aa(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Z0(i){return Aa(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var tv=256,J0=256,iv=512,fd=class{constructor(e){this._cubeMapGenerator=new qh(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Gh(6/r),16),tv),o=Math.min(2*a,J0),c=2/o,l=2/a,h=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Xh(a,!1,!1),n.texture.minFilter=xt);let m=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=nv());let f=this._blurMaterial.uniforms;return f.envMap.value=m.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(m.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*h/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===ys||e.mapping===Qs?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Gh(s),J0),iv);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Xh(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function nv(){return Aa("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var be={common:{diffuse:{value:new Pe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new We}},envmap:{envMap:{value:null},envMapRotation:{value:new We},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new We}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new We}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new We},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new We},normalScale:{value:new Se(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new We},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new We}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new We}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new We}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Pe(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Pe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0},uvTransform:{value:new We}},sprite:{diffuse:{value:new Pe(16777215)},opacity:{value:1},center:{value:new Se(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}}},Wn={basic:{uniforms:Si([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.fog]),vertexShader:Ze.meshbasic_vert,fragmentShader:Ze.meshbasic_frag},lambert:{uniforms:Si([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.fog,be.lights,{emissive:{value:new Pe(0)},envMapIntensity:{value:1}}]),vertexShader:Ze.meshlambert_vert,fragmentShader:Ze.meshlambert_frag},phong:{uniforms:Si([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.fog,be.lights,{emissive:{value:new Pe(0)},specular:{value:new Pe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ze.meshphong_vert,fragmentShader:Ze.meshphong_frag},standard:{uniforms:Si([be.common,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.roughnessmap,be.metalnessmap,be.fog,be.lights,{emissive:{value:new Pe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ze.meshphysical_vert,fragmentShader:Ze.meshphysical_frag},toon:{uniforms:Si([be.common,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.gradientmap,be.fog,be.lights,{emissive:{value:new Pe(0)}}]),vertexShader:Ze.meshtoon_vert,fragmentShader:Ze.meshtoon_frag},matcap:{uniforms:Si([be.common,be.bumpmap,be.normalmap,be.displacementmap,be.fog,{matcap:{value:null}}]),vertexShader:Ze.meshmatcap_vert,fragmentShader:Ze.meshmatcap_frag},points:{uniforms:Si([be.points,be.fog]),vertexShader:Ze.points_vert,fragmentShader:Ze.points_frag},dashed:{uniforms:Si([be.common,be.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ze.linedashed_vert,fragmentShader:Ze.linedashed_frag},depth:{uniforms:Si([be.common,be.displacementmap]),vertexShader:Ze.depth_vert,fragmentShader:Ze.depth_frag},normal:{uniforms:Si([be.common,be.bumpmap,be.normalmap,be.displacementmap,{opacity:{value:1}}]),vertexShader:Ze.meshnormal_vert,fragmentShader:Ze.meshnormal_frag},sprite:{uniforms:Si([be.sprite,be.fog]),vertexShader:Ze.sprite_vert,fragmentShader:Ze.sprite_frag},background:{uniforms:{uvTransform:{value:new We},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ze.background_vert,fragmentShader:Ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new We}},vertexShader:Ze.backgroundCube_vert,fragmentShader:Ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ze.cube_vert,fragmentShader:Ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ze.equirect_vert,fragmentShader:Ze.equirect_frag},distance:{uniforms:Si([be.common,be.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ze.distance_vert,fragmentShader:Ze.distance_frag},shadow:{uniforms:Si([be.lights,be.fog,{color:{value:new Pe(0)},opacity:{value:1}}]),vertexShader:Ze.shadow_vert,fragmentShader:Ze.shadow_frag}};Wn.physical={uniforms:Si([Wn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new We},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new We},clearcoatNormalScale:{value:new Se(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new We},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new We},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new We},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new We},sheen:{value:0},sheenColor:{value:new Pe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new We},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new We},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new We},transmissionSamplerSize:{value:new Se},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new We},attenuationDistance:{value:0},attenuationColor:{value:new Pe(0)},specularColor:{value:new Pe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new We},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new We},anisotropyVector:{value:new Se},anisotropyMap:{value:null},anisotropyMapTransform:{value:new We}}]),vertexShader:Ze.meshphysical_vert,fragmentShader:Ze.meshphysical_frag};var Vh={r:0,b:0,g:0},sv=new Le,gm=new We;gm.set(-1,0,0,0,1,0,0,0,1);function rv(i,e,t,n,s,r){let a=new Pe(0),o=s===!0?0:1,c,l,h=null,m=0,f=null,u=new WeakMap,p=null;function v(b){let _=b.isScene===!0?b.background:null;if(_&&_.isTexture){let x=_.mapping;(x===ys||x===Qs||x===el||x===tl)&&b.backgroundBlurriness>0&&_.isPMREMTexture===!1?_=g(b):_=e.get(_)}return _}function g(b){let _=b.background,x=u.get(b);x===void 0&&(x={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){x.texture.removeEventListener("dispose",x.onTextureDispose),x.texture=null,x.renderTarget.dispose(),x.renderTarget=null}},u.set(b,x));let S=b.backgroundBlurriness;if(x.texture!==_||x.version!==_.pmremVersion||x.blurriness!==S){let R=_.image;if(!(R&&(_.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;p===null&&(p=new fd(i)),x.renderTarget=p.fromTexture(_,S,x.renderTarget),x.texture!==_&&(x.texture!==null&&x.texture.removeEventListener("dispose",x.onTextureDispose),_.addEventListener("dispose",x.onTextureDispose),x.texture=_),x.version=_.pmremVersion,x.blurriness=S}return x.renderTarget.texture}function d(b){let _=!1,x=v(b);x===null?E(a,o):x&&x.isColor&&(E(x,1),_=!0);let S=i.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||_)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(b,_){let x=v(_);x&&x.isCubeTexture?(l===void 0&&(l=new gt(new ln(1,1,1),new ot({name:"BackgroundCubeMaterial",uniforms:wr(Wn.backgroundCube.uniforms),vertexShader:Wn.backgroundCube.vertexShader,fragmentShader:Wn.backgroundCube.fragmentShader,side:mi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(S,R,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=x,l.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(sv.makeRotationFromEuler(_.backgroundRotation)).transpose(),x.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(gm),l.material.toneMapped=$e.getTransfer(x.colorSpace)!==dt,(h!==x||m!==x.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,h=x,m=x.version,f=i.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new gt(new Hs(2,2),new ot({name:"BackgroundMaterial",uniforms:wr(Wn.background.uniforms),vertexShader:Wn.background.vertexShader,fragmentShader:Wn.background.fragmentShader,side:Xs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=$e.getTransfer(x.colorSpace)!==dt,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||m!==x.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=x,m=x.version,f=i.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null))}function E(b,_){b.getRGB(Vh,td(i)),t.buffers.color.setClear(Vh.r,Vh.g,Vh.b,_,r)}function M(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),u=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(b,_=1){a.set(b),o=_,E(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(b){o=b,E(a,o)},render:d,addToRenderList:y,dispose:M}}function av(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(N,L,I,U,G){let j=!1,V=m(N,U,I,L);r!==V&&(r=V,l(r.object)),j=u(N,U,I,G),j&&p(N,U,I,G),G!==null&&e.update(G,i.ELEMENT_ARRAY_BUFFER),(j||a)&&(a=!1,M(N,L,I,U),G!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(G).buffer))}function c(){return i.createVertexArray()}function l(N){return i.bindVertexArray(N)}function h(N){return i.deleteVertexArray(N)}function m(N,L,I,U){let G=U.wireframe===!0,j=n[L.id];j===void 0&&(j={},n[L.id]=j);let V=N.isInstancedMesh===!0?N.id:0,Y=j[V];Y===void 0&&(Y={},j[V]=Y);let W=Y[I.id];W===void 0&&(W={},Y[I.id]=W);let ee=W[G];return ee===void 0&&(ee=f(c()),W[G]=ee),ee}function f(N){let L=[],I=[],U=[];for(let G=0;G<t;G++)L[G]=0,I[G]=0,U[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:I,attributeDivisors:U,object:N,attributes:{},index:null}}function u(N,L,I,U){let G=r.attributes,j=L.attributes,V=0,Y=I.getAttributes();for(let W in Y)if(Y[W].location>=0){let Z=G[W],H=j[W];if(H===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(H=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(H=N.instanceColor)),Z===void 0||Z.attribute!==H||H&&Z.data!==H.data)return!0;V++}return r.attributesNum!==V||r.index!==U}function p(N,L,I,U){let G={},j=L.attributes,V=0,Y=I.getAttributes();for(let W in Y)if(Y[W].location>=0){let Z=j[W];Z===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(Z=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(Z=N.instanceColor));let H={};H.attribute=Z,Z&&Z.data&&(H.data=Z.data),G[W]=H,V++}r.attributes=G,r.attributesNum=V,r.index=U}function v(){let N=r.newAttributes;for(let L=0,I=N.length;L<I;L++)N[L]=0}function g(N){d(N,0)}function d(N,L){let I=r.newAttributes,U=r.enabledAttributes,G=r.attributeDivisors;I[N]=1,U[N]===0&&(i.enableVertexAttribArray(N),U[N]=1),G[N]!==L&&(i.vertexAttribDivisor(N,L),G[N]=L)}function y(){let N=r.newAttributes,L=r.enabledAttributes;for(let I=0,U=L.length;I<U;I++)L[I]!==N[I]&&(i.disableVertexAttribArray(I),L[I]=0)}function E(N,L,I,U,G,j,V){V===!0?i.vertexAttribIPointer(N,L,I,G,j):i.vertexAttribPointer(N,L,I,U,G,j)}function M(N,L,I,U){v();let G=U.attributes,j=I.getAttributes(),V=L.defaultAttributeValues;for(let Y in j){let W=j[Y];if(W.location>=0){let ee=G[Y];if(ee===void 0&&(Y==="instanceMatrix"&&N.instanceMatrix&&(ee=N.instanceMatrix),Y==="instanceColor"&&N.instanceColor&&(ee=N.instanceColor)),ee!==void 0){let Z=ee.normalized,H=ee.itemSize,te=e.get(ee);if(te===void 0)continue;let D=te.buffer,k=te.type,J=te.bytesPerElement,oe=k===i.INT||k===i.UNSIGNED_INT||ee.gpuType===sh;if(ee.isInterleavedBufferAttribute){let re=ee.data,Re=re.isInterleavedBuffer===!0?re.stride:re.itemSize,et=ee.offset;if(re.isInstancedInterleavedBuffer||re.isInstancedBufferAttribute){for(let Ce=0;Ce<W.locationSize;Ce++)d(W.location+Ce,re.meshPerAttribute);N.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let Ce=0;Ce<W.locationSize;Ce++)g(W.location+Ce);i.bindBuffer(i.ARRAY_BUFFER,D);for(let Ce=0;Ce<W.locationSize;Ce++)E(W.location+Ce,H/W.locationSize,k,Z,Re*J,(et+H/W.locationSize*Ce)*J,oe)}else{if(ee.isInstancedBufferAttribute){for(let re=0;re<W.locationSize;re++)d(W.location+re,ee.meshPerAttribute);N.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let re=0;re<W.locationSize;re++)g(W.location+re);i.bindBuffer(i.ARRAY_BUFFER,D);for(let re=0;re<W.locationSize;re++)E(W.location+re,H/W.locationSize,k,Z,H*J,H/W.locationSize*re*J,oe)}}else if(V!==void 0){let Z=V[Y];if(Z!==void 0)switch(Z.length){case 2:i.vertexAttrib2fv(W.location,Z);break;case 3:i.vertexAttrib3fv(W.location,Z);break;case 4:i.vertexAttrib4fv(W.location,Z);break;default:i.vertexAttrib1fv(W.location,Z)}}}}y()}function b(){R();for(let N in n){let L=n[N];for(let I in L){let U=L[I];for(let G in U){let j=U[G];for(let V in j)h(j[V].object),delete j[V];delete U[G]}}delete n[N]}}function _(N){if(n[N.id]===void 0)return;let L=n[N.id];for(let I in L){let U=L[I];for(let G in U){let j=U[G];for(let V in j)h(j[V].object),delete j[V];delete U[G]}}delete n[N.id]}function x(N){for(let L in n){let I=n[L];for(let U in I){let G=I[U];if(G[N.id]===void 0)continue;let j=G[N.id];for(let V in j)h(j[V].object),delete j[V];delete G[N.id]}}}function S(N){for(let L in n){let I=n[L],U=N.isInstancedMesh===!0?N.id:0,G=I[U];if(G!==void 0){for(let j in G){let V=G[j];for(let Y in V)h(V[Y].object),delete V[Y];delete G[j]}delete I[U],Object.keys(I).length===0&&delete n[L]}}}function R(){A(),a=!0,r!==s&&(r=s,l(r.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:R,resetDefaultState:A,dispose:b,releaseStatesOfGeometry:_,releaseStatesOfObject:S,releaseStatesOfProgram:x,initAttributes:v,enableAttribute:g,disableUnusedAttributes:y}}function ov(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function a(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),t.update(l,n,h))}function o(c,l,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let f=0;for(let u=0;u<h;u++)f+=l[u];t.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function lv(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let x=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(x){return!(x!==Vt&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let S=x===Pt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(x!==Ui&&x!==bi&&!S&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(x){if(x==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(Oe("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let m=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&m===!1;t.reversedDepthBuffer===!0&&m===!1&&Oe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&m===!0&&Oe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),d=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),E=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),b=i.getParameter(i.MAX_SAMPLES),_=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:m,maxTextures:u,maxVertexTextures:p,maxTextureSize:v,maxCubemapSize:g,maxAttributes:d,maxVertexUniforms:y,maxVaryings:E,maxFragmentUniforms:M,maxSamples:b,samples:_}}function cv(i){let e=this,t=null,n=0,s=!1,r=!1,a=new En,o=new We,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(m,f){let u=m.length!==0||f||n!==0||s;return s=f,n=m.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(m,f){t=h(m,f,0)},this.setState=function(m,f,u){let p=m.clippingPlanes,v=m.clipIntersection,g=m.clipShadows,d=i.get(m);if(!s||p===null||p.length===0||r&&!g)r?h(null):l();else{let y=r?0:n,E=y*4,M=d.clippingState||null;c.value=M,M=h(p,f,E,u);for(let b=0;b!==E;++b)M[b]=t[b];d.clippingState=M,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(m,f,u,p){let v=m!==null?m.length:0,g=null;if(v!==0){if(g=c.value,p!==!0||g===null){let d=u+v*4,y=f.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<d)&&(g=new Float32Array(d));for(let E=0,M=u;E!==v;++E,M+=4)a.copy(m[E]).applyMatrix4(y,o),a.normal.toArray(g,M),g[M+3]=a.constant}c.value=g,c.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,g}}var K0=256,hv=3,uv=20,xm=256,vm=16,fv=3,dv=new O,pv=new Pe,Qh=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new qh(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=dv}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let m=c.autoClear,f=c.autoClearColor,u=c.autoClearDepth,p=c.autoClearStencil,v=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,v===null&&(e.background=c.getClearColor(pv));let g=new ba(n,s,h);return g.position.copy(o),g.update(c,e),c.autoClear=m,c.autoClearColor=f,c.autoClearDepth=u,c.autoClearStencil=p,e.background=v,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(K0,Gh(e))}_fromTexture(e,t){e.mapping===ys||e.mapping===Qs?this._setSize(e.image.length===0?K0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Xh(e,!1,!1),n=Math.log2(e)-hv;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Xh(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=mv(),this._integrationMaterial=gv());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/vm);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-fv)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let c=o>0?Math.log2(t)+.5*Math.log2(6/(xm*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=xv());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}};function mv(){return Aa("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${xm}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function gv(){return Aa("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:vm}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function xv(){return Aa("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${uv}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function vv(i){let e=new WeakMap,t=new WeakMap,n=null;function s(f,u=!1){return f==null?null:u?a(f):r(f)}function r(f){if(f&&f.isTexture){let u=f.mapping;if(u===el||u===tl)if(e.has(f)){let p=e.get(f).texture;return o(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let v=new ul(p.height);return v.fromEquirectangularTexture(i,f),e.set(f,v),f.addEventListener("dispose",l),o(v.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let u=f.mapping,p=u===el||u===tl,v=u===ys||u===Qs;if(p||v){let g=t.get(f),d=g!==void 0?g.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==d)return n===null&&(n=new Qh(i)),g=p?n.fromEquirectangular(f,g):n.fromCubemap(f,g),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),g.texture;if(g!==void 0)return g.texture;{let y=f.image;return p&&y&&y.height>0||v&&y&&c(y)?(n===null&&(n=new Qh(i)),g=p?n.fromEquirectangular(f):n.fromCubemap(f),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),f.addEventListener("dispose",h),g.texture):null}}}return f}function o(f,u){return u===el?f.mapping=ys:u===tl&&(f.mapping=Qs),f}function c(f){let u=0,p=6;for(let v=0;v<p;v++)f[v]!==void 0&&u++;return u===p}function l(f){let u=f.target;u.removeEventListener("dispose",l);let p=e.get(u);p!==void 0&&(e.delete(u),p.dispose())}function h(f){let u=f.target;u.removeEventListener("dispose",h);let p=t.get(u);p!==void 0&&(t.delete(u),p.dispose())}function m(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:m}}function yv(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&On("WebGLRenderer: "+n+" extension not supported."),s}}}function Mv(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){c(p.target)}function c(p){p.index!==null&&e.remove(p.index);for(let g in p.attributes)e.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let v=r.get(p);v&&(e.remove(v),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function l(p,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),t.memory.geometries++),v}function h(p){let v=p.attributes;for(let g in v)e.update(v[g],i.ARRAY_BUFFER)}function m(p){let v=p.index,g=p.attributes.position,d=0;if(g===void 0)return;let y=v!==null?v.count:g.count-1,E=g.count>=65535?Lo:Io,M=new E(Math.ceil(y/3)*6,1),b=M.array;if(v!==null){let x=v.array;d=v.version;for(let S=0,R=0;S<y;S+=3){let A=x[S+0],N=x[S+1],L=x[S+2];b[R++]=A,b[R++]=N,b[R++]=N,b[R++]=L,b[R++]=L,b[R++]=A}}else{d=g.version;for(let x=0,S=0;x<y;x+=3){let R=x+0,A=x+1,N=x+2;b[S++]=R,b[S++]=A,b[S++]=A,b[S++]=N,b[S++]=N,b[S++]=R}}M.version=d;let _=r.get(p);_&&e.remove(_),r.set(p,M)}function f(p){let v=r.get(p);if(v){let g=p.index;g!==null&&v.version<g.version&&m(p)}else m(p);return r.get(p)}function u(){for(let p in s){let v=s[p].deref();v!==void 0&&c(v)}}return{get:l,update:h,getWireframeAttribute:f,dispose:u}}function _v(i,e,t){let n;function s(m){n=m}let r,a;function o(m){r=m.type,a=m.bytesPerElement}function c(m,f){i.drawElements(n,f,r,m*a),t.update(f,n,1)}function l(m,f,u){u!==0&&(i.drawElementsInstanced(n,f,r,m*a,u),t.update(f,n,u))}function h(m,f,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,m,0,u);let v=0;for(let g=0;g<u;g++)v+=f[g];t.update(v,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function bv(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Ue("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Sv(i,e,t){let n=new WeakMap,s=new bt;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,m=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==m){let R=function(){x.dispose(),n.delete(o),o.removeEventListener("dispose",R)};f!==void 0&&f.texture.dispose();let u=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],d=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],E=0;u===!0&&(E=1),p===!0&&(E=2),v===!0&&(E=3);let M=o.attributes.position.count*E,b=1;M>e.maxTextureSize&&(b=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let _=new Float32Array(M*b*4*m),x=new Po(_,M,b,m);x.type=bi,x.needsUpdate=!0;let S=E*4;for(let A=0;A<m;A++){let N=g[A],L=d[A],I=y[A],U=M*b*4*A;for(let G=0;G<N.count;G++){let j=G*S;u===!0&&(s.fromBufferAttribute(N,G),_[U+j+0]=s.x,_[U+j+1]=s.y,_[U+j+2]=s.z,_[U+j+3]=0),p===!0&&(s.fromBufferAttribute(L,G),_[U+j+4]=s.x,_[U+j+5]=s.y,_[U+j+6]=s.z,_[U+j+7]=0),v===!0&&(s.fromBufferAttribute(I,G),_[U+j+8]=s.x,_[U+j+9]=s.y,_[U+j+10]=s.z,_[U+j+11]=I.itemSize===4?s.w:1)}}f={count:m,texture:x,size:new Se(M,b)},n.set(o,f),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let u=0;for(let v=0;v<l.length;v++)u+=l[v];let p=o.morphTargetsRelative?1:1-u;c.getUniforms().setValue(i,"morphTargetBaseInfluence",p),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function wv(i,e,t,n,s){let r=new WeakMap;function a(l){let h=s.render.frame,m=l.geometry,f=e.get(l,m);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let u=l.skeleton;r.get(u)!==h&&(u.update(),r.set(u,h))}return f}function o(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var Tv={[Yo]:"LINEAR_TONE_MAPPING",[Zo]:"REINHARD_TONE_MAPPING",[Jo]:"CINEON_TONE_MAPPING",[_r]:"ACES_FILMIC_TONE_MAPPING",[jo]:"AGX_TONE_MAPPING",[$o]:"NEUTRAL_TONE_MAPPING",[Ko]:"CUSTOM_TONE_MAPPING"};function Ev(i,e,t,n,s,r){let a=new at(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,h=new Dt;h.setAttribute("position",new Ct([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Ct([0,2,0,0,2,0],2));let m=new Ma({uniforms:{tDiffuse:{value:null}},vertexShader:`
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

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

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

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new gt(h,m),u=new gs(-1,1,1,-1,0,1),p=null,v=null,g=!1,d,y=null,E=[],M=!1,b=performance.now();this.setSize=function(_,x){a.setSize(_,x),o!==null&&o.setSize(_,x),c!==null&&c.setSize(_,x);for(let S=0;S<E.length;S++){let R=E[S];R.setSize&&R.setSize(_,x)}},this.setEffects=function(_){E=_,M=E.length>0&&E[0].isRenderPass===!0;let x=a.width,S=a.height;E.length>0&&o===null&&(o=new at(x,S,{type:Pt,depthBuffer:!1,stencilBuffer:!1}),c=new at(x,S,{type:Pt,depthBuffer:!1,stencilBuffer:!1}));let R=s===!0&&E.some(A=>A.needsDepthTexture===!0);R!==(a.depthTexture!==null)&&(R===!0&&l===null&&(l=new qi(x,S),r===!0&&(l.format=cn,l.type=_s)),a.dispose(),a.depthTexture=R?l:null,a.resolveDepthBuffer=R,a.storeMultisampledDepthBuffer=R);for(let A=0;A<E.length;A++){let N=E[A];N.setSize&&N.setSize(x,S),R&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(l)}},this.begin=function(_,x){if(g||_.toneMapping===Hn&&E.length===0)return!1;if(y=x,x!==null){let S=x.width,R=x.height;(a.width!==S||a.height!==R)&&this.setSize(S,R)}return M===!1&&_.setRenderTarget(a),d=_.toneMapping,_.toneMapping=Hn,!0},this.hasRenderPass=function(){return M},this.end=function(_){_.toneMapping=d,g=!0;let x=performance.now(),S=(x-b)/1e3;b=x;let R=a,A=o;for(let N=0;N<E.length;N++){let L=E[N];L.enabled!==!1&&(L.render(_,A,R,S),L.needsSwap!==!1&&(R=A,A=A===o?c:o))}if(p!==_.outputColorSpace||v!==_.toneMapping){p=_.outputColorSpace,v=_.toneMapping,m.defines={},$e.getTransfer(p)===dt&&(m.defines.SRGB_TRANSFER="");let N=Tv[v];N&&(m.defines[N]=""),m.needsUpdate=!0}m.uniforms.tDiffuse.value=R.texture,_.setRenderTarget(y),_.render(f,u),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),h.dispose(),m.dispose()}}var ym=new _i,Mm=new qi(1,1),_m=new ko(1),bm=new Po,Sm=new ma,wm=new Oo,j0=[],$0=[],em=new Float32Array(16),tm=new Float32Array(9),im=new Float32Array(4);function Ra(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=j0[s];if(r===void 0&&(r=new Float32Array(s),j0[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function ei(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function ti(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Jh(i,e){let t=$0[e];t===void 0&&(t=new Int32Array(e),$0[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Av(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Rv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ei(t,e))return;i.uniform2fv(this.addr,e),ti(t,e)}}function Cv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(ei(t,e))return;i.uniform3fv(this.addr,e),ti(t,e)}}function Dv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ei(t,e))return;i.uniform4fv(this.addr,e),ti(t,e)}}function Pv(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(ei(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),ti(t,e)}else{if(ei(t,n))return;im.set(n),i.uniformMatrix2fv(this.addr,!1,im),ti(t,n)}}function Iv(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(ei(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),ti(t,e)}else{if(ei(t,n))return;tm.set(n),i.uniformMatrix3fv(this.addr,!1,tm),ti(t,n)}}function Lv(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(ei(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),ti(t,e)}else{if(ei(t,n))return;em.set(n),i.uniformMatrix4fv(this.addr,!1,em),ti(t,n)}}function Nv(i,e){let t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Fv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ei(t,e))return;i.uniform2iv(this.addr,e),ti(t,e)}}function Uv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ei(t,e))return;i.uniform3iv(this.addr,e),ti(t,e)}}function Ov(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ei(t,e))return;i.uniform4iv(this.addr,e),ti(t,e)}}function Bv(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function kv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ei(t,e))return;i.uniform2uiv(this.addr,e),ti(t,e)}}function zv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ei(t,e))return;i.uniform3uiv(this.addr,e),ti(t,e)}}function Gv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ei(t,e))return;i.uniform4uiv(this.addr,e),ti(t,e)}}function Kh(i){return i.version===0&&(i.compareFunction=jf,i.needsUpdate=!0),i}function Hv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Kh(Mm):r=ym,t.setTexture2D(e||r,s)}function Vv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Sm,s)}function Wv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Kh(_m):r=wm,t.setTextureCube(e||r,s)}function qv(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||bm,s)}function Xv(i){switch(i){case 5126:return Av;case 35664:return Rv;case 35665:return Cv;case 35666:return Dv;case 35674:return Pv;case 35675:return Iv;case 35676:return Lv;case 5124:case 35670:return Nv;case 35667:case 35671:return Fv;case 35668:case 35672:return Uv;case 35669:case 35673:return Ov;case 5125:return Bv;case 36294:return kv;case 36295:return zv;case 36296:return Gv;case 35678:case 36198:case 36298:case 36306:case 35682:return Hv;case 35679:case 36299:case 36307:return Vv;case 35680:case 36300:case 36308:case 36293:return Wv;case 36289:case 36303:case 36311:case 36292:return qv}}function Qv(i,e){i.uniform1fv(this.addr,e)}function Yv(i,e){let t=Ra(e,this.size,2);i.uniform2fv(this.addr,t)}function Zv(i,e){let t=Ra(e,this.size,3);i.uniform3fv(this.addr,t)}function Jv(i,e){let t=Ra(e,this.size,4);i.uniform4fv(this.addr,t)}function Kv(i,e){let t=Ra(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function jv(i,e){let t=Ra(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function $v(i,e){let t=Ra(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function e3(i,e){i.uniform1iv(this.addr,e)}function t3(i,e){i.uniform2iv(this.addr,e)}function i3(i,e){i.uniform3iv(this.addr,e)}function n3(i,e){i.uniform4iv(this.addr,e)}function s3(i,e){i.uniform1uiv(this.addr,e)}function r3(i,e){i.uniform2uiv(this.addr,e)}function a3(i,e){i.uniform3uiv(this.addr,e)}function o3(i,e){i.uniform4uiv(this.addr,e)}function l3(i,e,t){let n=this.cache,s=e.length,r=Jh(t,s);ei(n,r)||(i.uniform1iv(this.addr,r),ti(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Kh(Mm):a=ym;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function c3(i,e,t){let n=this.cache,s=e.length,r=Jh(t,s);ei(n,r)||(i.uniform1iv(this.addr,r),ti(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Sm,r[a])}function h3(i,e,t){let n=this.cache,s=e.length,r=Jh(t,s);ei(n,r)||(i.uniform1iv(this.addr,r),ti(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Kh(_m):a=wm;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function u3(i,e,t){let n=this.cache,s=e.length,r=Jh(t,s);ei(n,r)||(i.uniform1iv(this.addr,r),ti(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||bm,r[a])}function f3(i){switch(i){case 5126:return Qv;case 35664:return Yv;case 35665:return Zv;case 35666:return Jv;case 35674:return Kv;case 35675:return jv;case 35676:return $v;case 5124:case 35670:return e3;case 35667:case 35671:return t3;case 35668:case 35672:return i3;case 35669:case 35673:return n3;case 5125:return s3;case 36294:return r3;case 36295:return a3;case 36296:return o3;case 35678:case 36198:case 36298:case 36306:case 35682:return l3;case 35679:case 36299:case 36307:return c3;case 35680:case 36300:case 36308:case 36293:return h3;case 36289:case 36303:case 36311:case 36292:return u3}}var dd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Xv(t.type)}},pd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=f3(t.type)}},md=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},hd=/(\w+)(\])?(\[|\.)?/g;function nm(i,e){i.seq.push(e),i.map[e.id]=e}function d3(i,e,t){let n=i.name,s=n.length;for(hd.lastIndex=0;;){let r=hd.exec(n),a=hd.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){nm(t,l===void 0?new dd(o,i,e):new pd(o,i,e));break}else{let m=t.map[o];m===void 0&&(m=new md(o),nm(t,m)),t=m}}}var Ea=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);d3(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function sm(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var p3=37297,m3=0;function g3(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var rm=new We;function x3(i){$e._getMatrix(rm,$e.workingColorSpace,i);let e=`mat3( ${rm.elements.map(t=>t.toFixed(4))} )`;switch($e.getTransfer(i)){case Co:return[e,"LinearTransferOETF"];case dt:return[e,"sRGBTransferOETF"];default:return Oe("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function am(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+g3(i.getShaderSource(e),o)}else return r}function v3(i,e){let t=x3(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var y3={[Yo]:"Linear",[Zo]:"Reinhard",[Jo]:"Cineon",[_r]:"ACESFilmic",[jo]:"AgX",[$o]:"Neutral",[Ko]:"Custom"};function M3(i,e){let t=y3[e];return t===void 0?(Oe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Wh=new O;function _3(){$e.getLuminanceCoefficients(Wh);let i=Wh.x.toFixed(4),e=Wh.y.toFixed(4),t=Wh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function b3(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(hl).join(`
`)}function S3(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function w3(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function hl(i){return i!==""}function om(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function lm(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var T3=/^[ \t]*#include +<([\w\d./]+)>/gm;function gd(i){return i.replace(T3,E3)}function E3(i,e){let t=Ze[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return gd(t)}var A3=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function cm(i){return i.replace(A3,R3)}function R3(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function hm(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var C3={[vr]:"SHADOWMAP_TYPE_PCF",[Sa]:"SHADOWMAP_TYPE_VSM"};function D3(i){return C3[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var P3={[Qs]:"ENVMAP_MODE_REFRACTION"};function I3(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":P3[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var L3={[Gf]:"ENVMAP_BLENDING_MULTIPLY",[A0]:"ENVMAP_BLENDING_MIX",[R0]:"ENVMAP_BLENDING_ADD"};function N3(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":L3[i.combine]||"ENVMAP_BLENDING_NONE"}function F3(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=D3(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=I3(t),m=N3(t),f=b3(t),u=S3(r),p=s.createProgram(),v,g,d=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u].filter(hl).join(`
`),v.length>0&&(v+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u].filter(hl).join(`
`),g.length>0&&(g+=`
`)):(v=[hm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(hl).join(`
`),g=[hm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+m:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Hn?"#define TONE_MAPPING":"",t.toneMapping!==Hn?Ze.tonemapping_pars_fragment:"",t.toneMapping!==Hn?M3("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ze.colorspace_pars_fragment,v3("linearToOutputTexel",t.outputColorSpace),_3(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(hl).join(`
`)),a=gd(a),a=om(a,t),a=lm(a,t),o=gd(o),o=om(o,t),o=lm(o,t),a=cm(a),o=cm(o),t.isRawShaderMaterial!==!0&&(d=`#version 300 es
`,v=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,g=["#define varying in",t.glslVersion===ll?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ll?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=d+v+a,E=d+g+o,M=sm(s,s.VERTEX_SHADER,y),b=sm(s,s.FRAGMENT_SHADER,E);s.attachShader(p,M),s.attachShader(p,b),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function _(A){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(p)||"",L=s.getShaderInfoLog(M)||"",I=s.getShaderInfoLog(b)||"",U=N.trim(),G=L.trim(),j=I.trim(),V=!0,Y=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,M,b);else{let W=am(s,M,"vertex"),ee=am(s,b,"fragment");Ue("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+U+`
`+W+`
`+ee)}else U!==""?Oe("WebGLProgram: Program Info Log:",U):(G===""||j==="")&&(Y=!1);Y&&(A.diagnostics={runnable:V,programLog:U,vertexShader:{log:G,prefix:v},fragmentShader:{log:j,prefix:g}})}s.deleteShader(M),s.deleteShader(b),x=new Ea(s,p),S=w3(s,p)}let x;this.getUniforms=function(){return x===void 0&&_(this),x};let S;this.getAttributes=function(){return S===void 0&&_(this),S};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=s.getProgramParameter(p,p3)),R},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=m3++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=b,this}var U3=0,xd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new vd(e),t.set(e,n)),n}},vd=class{constructor(e){this.id=U3++,this.code=e,this.usedTimes=0}};function O3(i){return i===Ys||i===al||i===ol}function B3(i,e,t,n,s,r){let a=new ga,o=new xd,c=new Set,l=[],h=new Map,m=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function u(x){return c.add(x),x===0?"uv":`uv${x}`}function p(x,S,R,A,N,L){let I=A.fog,U=N.geometry,G=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?A.environment:null,j=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,V=e.get(x.envMap||G,j),Y=f[x.type],W=n.precision;x.precision!==null&&(W=n.getMaxPrecision(x.precision),W!==x.precision&&Oe("WebGLProgram.getParameters:",x.precision,"not supported, using",W,"instead."));let ee=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,Z=ee!==void 0?ee.length:0,H=0;U.morphAttributes.position!==void 0&&(H=1),U.morphAttributes.normal!==void 0&&(H=2),U.morphAttributes.color!==void 0&&(H=3);let te,D,k,J;if(Y){let _e=Wn[Y];te=_e.vertexShader,D=_e.fragmentShader}else{te=x.vertexShader,D=x.fragmentShader;let _e=o.getVertexShaderStage(x),Ye=o.getFragmentShaderStage(x);o.update(x,_e,Ye),k=_e.id,J=Ye.id}let oe=i.getRenderTarget(),re=i.state.buffers.depth.getReversed(),Re=N.isInstancedMesh===!0,et=N.isBatchedMesh===!0,Ce=!!x.map,Ke=!!x.matcap,ft=!!V,Xe=ft&&V.isPMREMTexture===!0,Ut=!!x.aoMap,zt=!!x.lightMap,Ki=!!x.bumpMap&&x.wireframe===!1,Ot=!!x.normalMap,mn=!!x.displacementMap,di=!!x.emissiveMap,zi=!!x.metalnessMap,ji=!!x.roughnessMap,$i=x.anisotropy>0,z=x.clearcoat>0,en=x.diffuseRoughness>0,Bt=x.dispersion>0,kt=x.retroreflectivity>0,pe=x.iridescence>0,Zt=x.sheen>0,Be=x.transmission>0,qe=$i&&!!x.anisotropyMap,C=z&&!!x.clearcoatMap,w=z&&!!x.clearcoatNormalMap,q=z&&!!x.clearcoatRoughnessMap,le=en&&!!x.diffuseRoughnessMap,ae=pe&&!!x.iridescenceMap,fe=pe&&!!x.iridescenceThicknessMap,me=Zt&&!!x.sheenColorMap,ne=Zt&&!!x.sheenRoughnessMap,se=!!x.specularMap,de=!!x.specularColorMap,Te=!!x.specularIntensityMap,F=Be&&!!x.transmissionMap,ie=Be&&!!x.thicknessMap,ce=!!x.gradientMap,ue=!!x.alphaMap,ve=x.alphaTest>0,Me=!!x.alphaHash,ke=!!x.extensions,he=Hn;x.toneMapped&&(oe===null||oe.isXRRenderTarget===!0)&&(he=i.toneMapping);let Qe=Xe?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Ie={shaderID:Y,shaderType:x.type,shaderName:x.name,vertexShader:te,fragmentShader:D,defines:x.defines,customVertexShaderID:k,customFragmentShaderID:J,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:W,batching:et,batchingColor:et&&N._colorsTexture!==null,instancing:Re,instancingColor:Re&&N.instanceColor!==null,instancingMorph:Re&&N.morphTexture!==null,outputColorSpace:oe===null?i.outputColorSpace:oe.isXRRenderTarget===!0?oe.texture.colorSpace:$e.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:Ce,matcap:Ke,envMap:ft,envMapMode:ft&&V.mapping,envMapPMREM:Xe,envMapMaxLod:Xe?Qe.length-1:null,envMapSize:Xe?Qe[0].width:null,aoMap:Ut,lightMap:zt,bumpMap:Ki,normalMap:Ot,displacementMap:mn,emissiveMap:di,normalMapObjectSpace:Ot&&x.normalMapType===P0,normalMapTangentSpace:Ot&&x.normalMapType===zh,packedNormalMap:Ot&&x.normalMapType===zh&&O3(x.normalMap.format),metalnessMap:zi,roughnessMap:ji,anisotropy:$i,anisotropyMap:qe,clearcoat:z,clearcoatMap:C,clearcoatNormalMap:w,clearcoatRoughnessMap:q,diffuseRoughness:en,diffuseRoughnessMap:le,dispersion:Bt,retroreflection:kt,iridescence:pe,iridescenceMap:ae,iridescenceThicknessMap:fe,sheen:Zt,sheenColorMap:me,sheenRoughnessMap:ne,specularMap:se,specularColorMap:de,specularIntensityMap:Te,transmission:Be,transmissionMap:F,thicknessMap:ie,gradientMap:ce,opaque:x.transparent===!1&&x.blending===wa&&x.alphaToCoverage===!1,alphaMap:ue,alphaTest:ve,alphaHash:Me,combine:x.combine,mapUv:Ce&&u(x.map.channel),aoMapUv:Ut&&u(x.aoMap.channel),lightMapUv:zt&&u(x.lightMap.channel),bumpMapUv:Ki&&u(x.bumpMap.channel),normalMapUv:Ot&&u(x.normalMap.channel),displacementMapUv:mn&&u(x.displacementMap.channel),emissiveMapUv:di&&u(x.emissiveMap.channel),metalnessMapUv:zi&&u(x.metalnessMap.channel),roughnessMapUv:ji&&u(x.roughnessMap.channel),anisotropyMapUv:qe&&u(x.anisotropyMap.channel),clearcoatMapUv:C&&u(x.clearcoatMap.channel),clearcoatNormalMapUv:w&&u(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&u(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:le&&u(x.diffuseRoughnessMap.channel),iridescenceMapUv:ae&&u(x.iridescenceMap.channel),iridescenceThicknessMapUv:fe&&u(x.iridescenceThicknessMap.channel),sheenColorMapUv:me&&u(x.sheenColorMap.channel),sheenRoughnessMapUv:ne&&u(x.sheenRoughnessMap.channel),specularMapUv:se&&u(x.specularMap.channel),specularColorMapUv:de&&u(x.specularColorMap.channel),specularIntensityMapUv:Te&&u(x.specularIntensityMap.channel),transmissionMapUv:F&&u(x.transmissionMap.channel),thicknessMapUv:ie&&u(x.thicknessMap.channel),alphaMapUv:ue&&u(x.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(Ot||$i),vertexNormals:!!U.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!U.attributes.uv&&(Ce||ue),fog:!!I,useFog:x.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||U.attributes.normal===void 0&&Ot===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:m,reversedDepthBuffer:re,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:Z,morphTextureStride:H,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:L.filter(_e=>_e.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:he,decodeVideoTexture:Ce&&x.map.isVideoTexture===!0&&$e.getTransfer(x.map.colorSpace)===dt,decodeVideoTextureEmissive:di&&x.emissiveMap.isVideoTexture===!0&&$e.getTransfer(x.emissiveMap.colorSpace)===dt,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===ci,flipSided:x.side===mi,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:ke&&x.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ke&&x.extensions.multiDraw===!0||et)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Ie.vertexUv1s=c.has(1),Ie.vertexUv2s=c.has(2),Ie.vertexUv3s=c.has(3),c.clear(),Ie}function v(x){let S=[];if(x.shaderID?S.push(x.shaderID):(S.push(x.customVertexShaderID),S.push(x.customFragmentShaderID)),x.defines!==void 0)for(let R in x.defines)S.push(R),S.push(x.defines[R]);return x.isRawShaderMaterial===!1&&(g(S,x),d(S,x)),S.push(x.customProgramCacheKey),S.join()}function g(x,S){x.push(S.precision),x.push(S.outputColorSpace),x.push(S.envMapMode),x.push(S.envMapPMREM),x.push(S.envMapMaxLod),x.push(S.envMapSize),x.push(S.mapUv),x.push(S.alphaMapUv),x.push(S.lightMapUv),x.push(S.aoMapUv),x.push(S.bumpMapUv),x.push(S.normalMapUv),x.push(S.displacementMapUv),x.push(S.emissiveMapUv),x.push(S.metalnessMapUv),x.push(S.roughnessMapUv),x.push(S.anisotropyMapUv),x.push(S.clearcoatMapUv),x.push(S.clearcoatNormalMapUv),x.push(S.clearcoatRoughnessMapUv),x.push(S.diffuseRoughnessMapUv),x.push(S.iridescenceMapUv),x.push(S.iridescenceThicknessMapUv),x.push(S.sheenColorMapUv),x.push(S.sheenRoughnessMapUv),x.push(S.specularMapUv),x.push(S.specularColorMapUv),x.push(S.specularIntensityMapUv),x.push(S.transmissionMapUv),x.push(S.thicknessMapUv),x.push(S.combine),x.push(S.fogExp2),x.push(S.sizeAttenuation),x.push(S.morphTargetsCount),x.push(S.numSunLights),x.push(S.numDirLights),x.push(S.numPointLights),x.push(S.numSpotLights),x.push(S.numSpotLightMaps),x.push(S.numHemiLights),x.push(S.numRectAreaLights),x.push(S.numSunLightShadows),x.push(S.numDirLightShadows),x.push(S.numPointLightShadows),x.push(S.numSpotLightShadows),x.push(S.numSpotLightShadowsWithMaps),x.push(S.numLightProbeGrids),x.push(S.shadowMapType),x.push(S.toneMapping),x.push(S.numClippingPlanes),x.push(S.numClipIntersection),x.push(S.depthPacking)}function d(x,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function y(x){let S=f[x.type],R;if(S){let A=Wn[S];R=bs.clone(A.uniforms)}else R=x.uniforms;return R}function E(x,S){let R=h.get(S);return R!==void 0?++R.usedTimes:(R=new F3(i,S,x,s),l.push(R),h.set(S,R)),R}function M(x){if(--x.usedTimes===0){let S=l.indexOf(x);l[S]=l[l.length-1],l.pop(),h.delete(x.cacheKey),x.destroy()}}function b(x){o.remove(x)}function _(){o.dispose()}return{getParameters:p,getProgramCacheKey:v,getUniforms:y,acquireProgram:E,releaseProgram:M,releaseShaderCache:b,programs:l,dispose:_}}function k3(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function z3(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function um(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function fm(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(f){let u=0;return f.isInstancedMesh&&(u+=2),f.isSkinnedMesh&&(u+=1),u}function o(f,u,p,v,g,d){let y=i[e];return y===void 0?(y={id:f.id,object:f,geometry:u,material:p,materialVariant:a(f),groupOrder:v,renderOrder:f.renderOrder,z:g,group:d},i[e]=y):(y.id=f.id,y.object=f,y.geometry=u,y.material=p,y.materialVariant=a(f),y.groupOrder=v,y.renderOrder=f.renderOrder,y.z=g,y.group=d),e++,y}function c(f,u,p,v,g,d,y){y.reversedDepth===!0&&(g=-g);let E=o(f,u,p,v,g,d);p.transmission>0?n.push(E):p.transparent===!0?s.push(E):t.push(E)}function l(f,u,p,v,g,d){let y=o(f,u,p,v,g,d);p.transmission>0?n.unshift(y):p.transparent===!0?s.unshift(y):t.unshift(y)}function h(f,u){t.length>1&&t.sort(f||z3),n.length>1&&n.sort(u||um),s.length>1&&s.sort(u||um)}function m(){for(let f=e,u=i.length;f<u;f++){let p=i[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:m,sort:h}}function G3(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new fm,i.set(n,[a])):s>=r.length?(a=new fm,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function H3(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new O,color:new Pe};break;case"SpotLight":t={position:new O,direction:new O,color:new Pe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new O,color:new Pe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new O,skyColor:new Pe,groundColor:new Pe};break;case"RectAreaLight":t={color:new Pe,position:new O,halfWidth:new O,halfHeight:new O};break}return i[e.id]=t,t}}}function V3(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Se};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Se};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Se,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var W3=0;function q3(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function X3(i){let e=new H3,t=V3(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new O,r=new Le,a=new Le;function o(l){let h=0,m=0,f=0,u=0,p=0,v=0,g=0,d=0,y=0,E=0,M=0,b=0,_=0,x=0,S=0,R=0;l.sort(q3);for(let N=0,L=l.length;N<L;N++){let I=l[N],U=I.color,G=I.intensity,j=I.distance,V=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===Ys?V=I.shadow.map.texture:V=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=U.r*G,m+=U.g*G,f+=U.b*G;else if(I.isSunLight){let Y=e.get(I);if(Y.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let W=I.shadow,ee=t.get(I);ee.shadowIntensity=W.intensity,ee.shadowBias=W.bias,ee.shadowNormalBias=W.normalBias,ee.shadowRadius=W.radius,ee.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),n.sunShadow[p]=ee,n.sunShadowMap[p]=V;let Z=W.getViewportCount();for(let H=0;H<Z;H++)n.sunShadowMatrix[v+H]=W.getMatrix(H),n.sunShadowCascade[v+H]=W._cascadeData[H];v+=Z,p++}n.sun[u]=Y,u++}else if(I.isDirectionalLight){let Y=e.get(I);if(Y.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let W=I.shadow,ee=t.get(I);ee.shadowIntensity=W.intensity,ee.shadowBias=W.bias,ee.shadowNormalBias=W.normalBias,ee.shadowRadius=W.radius,ee.shadowMapSize=W.mapSize,n.directionalShadow[g]=ee,n.directionalShadowMap[g]=V,n.directionalShadowMatrix[g]=I.shadow.matrix,b++}n.directional[g]=Y,g++}else if(I.isSpotLight){let Y=e.get(I);Y.position.setFromMatrixPosition(I.matrixWorld),Y.color.copy(U).multiplyScalar(G),Y.distance=j,Y.coneCos=Math.cos(I.angle),Y.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),Y.decay=I.decay,n.spot[y]=Y;let W=I.shadow;if(I.map&&(n.spotLightMap[S]=I.map,S++,W.updateMatrices(I),I.castShadow&&R++),n.spotLightMatrix[y]=W.matrix,I.castShadow){let ee=t.get(I);ee.shadowIntensity=W.intensity,ee.shadowBias=W.bias,ee.shadowNormalBias=W.normalBias,ee.shadowRadius=W.radius,ee.shadowMapSize=W.mapSize,n.spotShadow[y]=ee,n.spotShadowMap[y]=V,x++}y++}else if(I.isRectAreaLight){let Y=e.get(I);Y.color.copy(U).multiplyScalar(G),Y.halfWidth.set(I.width*.5,0,0),Y.halfHeight.set(0,I.height*.5,0),n.rectArea[E]=Y,E++}else if(I.isPointLight){let Y=e.get(I);if(Y.color.copy(I.color).multiplyScalar(I.intensity),Y.distance=I.distance,Y.decay=I.decay,I.castShadow){let W=I.shadow,ee=t.get(I);ee.shadowIntensity=W.intensity,ee.shadowBias=W.bias,ee.shadowNormalBias=W.normalBias,ee.shadowRadius=W.radius,ee.shadowMapSize=W.mapSize,ee.shadowCameraNear=W.camera.near,ee.shadowCameraFar=W.camera.far,n.pointShadow[d]=ee,n.pointShadowMap[d]=V,n.pointShadowMatrix[d]=I.shadow.matrix,_++}n.point[d]=Y,d++}else if(I.isHemisphereLight){let Y=e.get(I);Y.skyColor.copy(I.color).multiplyScalar(G),Y.groundColor.copy(I.groundColor).multiplyScalar(G),n.hemi[M]=Y,M++}}E>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=be.LTC_FLOAT_1,n.rectAreaLTC2=be.LTC_FLOAT_2):(n.rectAreaLTC1=be.LTC_HALF_1,n.rectAreaLTC2=be.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=m,n.ambient[2]=f;let A=n.hash;(A.sunLength!==u||A.directionalLength!==g||A.pointLength!==d||A.spotLength!==y||A.rectAreaLength!==E||A.hemiLength!==M||A.numSunShadows!==p||A.numDirectionalShadows!==b||A.numPointShadows!==_||A.numSpotShadows!==x||A.numSpotMaps!==S)&&(n.sun.length=u,n.directional.length=g,n.spot.length=y,n.rectArea.length=E,n.point.length=d,n.hemi.length=M,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.directionalShadowMatrix.length=b,n.pointShadow.length=_,n.pointShadowMap.length=_,n.pointShadowMatrix.length=_,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+S-R,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=R,A.sunLength=u,A.directionalLength=g,A.pointLength=d,A.spotLength=y,A.rectAreaLength=E,A.hemiLength=M,A.numSunShadows=p,A.numDirectionalShadows=b,A.numPointShadows=_,A.numSpotShadows=x,A.numSpotMaps=S,n.version=W3++)}function c(l,h){let m=0,f=0,u=0,p=0,v=0,g=0,d=h.matrixWorldInverse;for(let y=0,E=l.length;y<E;y++){let M=l[y];if(M.isSunLight){let b=n.sun[m];b.direction.setFromMatrixPosition(M.matrixWorld),b.direction.transformDirection(d),m++}else if(M.isDirectionalLight){let b=n.directional[f];b.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(d),f++}else if(M.isSpotLight){let b=n.spot[p];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(d),b.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(d),p++}else if(M.isRectAreaLight){let b=n.rectArea[v];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(d),a.identity(),r.copy(M.matrixWorld),r.premultiply(d),a.extractRotation(r),b.halfWidth.set(M.width*.5,0,0),b.halfHeight.set(0,M.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),v++}else if(M.isPointLight){let b=n.point[u];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(d),u++}else if(M.isHemisphereLight){let b=n.hemi[g];b.direction.setFromMatrixPosition(M.matrixWorld),b.direction.transformDirection(d),g++}}}return{setup:o,setupView:c,state:n}}function dm(i){let e=new X3(i),t=[],n=[],s=[];function r(m){h.camera=m,t.length=0,n.length=0,s.length=0}function a(m){m.isLightProbeGrid?s.push(m):t.push(m)}function o(m){n.push(m)}function c(){e.setup(t),s.sort((m,f)=>m.priority-f.priority||m.id-f.id)}function l(m){e.setupView(t,m)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function Q3(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new dm(i),e.set(s,[o])):r>=a.length?(o=new dm(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var Y3=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Z3=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,J3=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],K3=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],pm=new Le,cl=new O,ud=new O;function j3(i,e,t){let n=new Gs,s=new Se,r=new Se,a=new bt,o=new Hc,c=new Vc,l={},h=t.maxTextureSize,m={[Xs]:mi,[mi]:Xs,[ci]:ci},f=new ot({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Se},radius:{value:4}},vertexShader:Y3,fragmentShader:Z3}),u=f.clone();u.defines.HORIZONTAL_PASS=1;let p=new Dt;p.setAttribute("position",new ht(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new gt(p,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=vr;let d=this.type;this.render=function(_,x,S){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||_.length===0)return;this.type===l0&&(Oe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=vr);let R=i.getRenderTarget(),A=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),L=i.state;L.setBlending(vs),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let I=d!==this.type;I&&x.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(G=>G.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,G=_.length;U<G;U++){let j=_[U],V=j.shadow;if(V===void 0){Oe("WebGLShadowMap:",j,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let Y=V.getFrameExtents();s.multiply(Y),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Y.x),s.x=r.x*Y.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Y.y),s.y=r.y*Y.y,V.mapSize.y=r.y));let W=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=W,V.map===null||I===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Sa){if(j.isPointLight){Oe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new at(s.x,s.y,{format:Ys,type:Pt,minFilter:xt,magFilter:xt,generateMipmaps:!1}),V.map.texture.name=j.name+".shadowMap",V.map.depthTexture=new qi(s.x,s.y,bi),V.map.depthTexture.name=j.name+".shadowMapDepth",V.map.depthTexture.format=Wi,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=st,V.map.depthTexture.magFilter=st}else j.isPointLight?(V.map=new ul(s.x),V.map.depthTexture=new ko(s.x,Pi)):(V.map=new at(s.x,s.y),V.map.depthTexture=new qi(s.x,s.y,Pi)),V.map.depthTexture.name=j.name+".shadowMap",V.map.depthTexture.format=Wi,this.type===vr?(V.map.depthTexture.compareFunction=W?Kf:Jf,V.map.depthTexture.minFilter=xt,V.map.depthTexture.magFilter=xt):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=st,V.map.depthTexture.magFilter=st);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let ee=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();j.isPointLight!==!0&&V.updateMatrices(j,S);let Z=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:S.layers;for(let H=0;H<ee;H++){let te=V.getCamera(H);if(j.isPointLight){let D=V.camera,k=V.matrix,J=j.distance||D.far;J!==D.far&&(D.far=J,D.updateProjectionMatrix()),cl.setFromMatrixPosition(j.matrixWorld),D.position.copy(cl),ud.copy(D.position),ud.add(J3[H]),D.up.copy(K3[H]),D.lookAt(ud),D.updateMatrixWorld(),k.makeTranslation(-cl.x,-cl.y,-cl.z),pm.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),V._frustum.setFromProjectionMatrix(pm,D.coordinateSystem,D.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,H),i.clear();else{H===0&&(i.setRenderTarget(V.map),i.clear());let D=V.getViewport(H);a.set(r.x*D.x,r.y*D.y,r.x*D.z,r.y*D.w),L.viewport(a)}n=V.getFrustum(H),M(x,S,te,j,Z,this.type)}V.isPointLightShadow!==!0&&this.type===Sa&&y(V,S),V.needsUpdate=!1}d=this.type,g.needsUpdate=!1,i.setRenderTarget(R,A,N)};function y(_,x){let S=e.update(v);f.defines.VSM_SAMPLES!==_.blurSamples&&(f.defines.VSM_SAMPLES=_.blurSamples,u.defines.VSM_SAMPLES=_.blurSamples,f.needsUpdate=!0,u.needsUpdate=!0),_.mapPass===null?_.mapPass=new at(s.x,s.y,{format:Ys,type:Pt}):(_.mapPass.width!==_.map.width||_.mapPass.height!==_.map.height)&&_.mapPass.setSize(_.map.width,_.map.height),f.uniforms.shadow_pass.value=_.map.depthTexture,f.uniforms.resolution.value.set(_.map.width,_.map.height),f.uniforms.radius.value=_.radius,i.setRenderTarget(_.mapPass),i.clear(),i.renderBufferDirect(x,null,S,f,v,null),u.uniforms.shadow_pass.value=_.mapPass.texture,u.uniforms.resolution.value.set(_.map.width,_.map.height),u.uniforms.radius.value=_.radius,i.setRenderTarget(_.map),i.clear(),i.renderBufferDirect(x,null,S,u,v,null)}function E(_,x,S,R){let A=null,N=S.isPointLight===!0?_.customDistanceMaterial:_.customDepthMaterial;if(N!==void 0)A=N;else if(A=S.isPointLight===!0?c:o,i.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let L=A.uuid,I=x.uuid,U=l[L];U===void 0&&(U={},l[L]=U);let G=U[I];G===void 0&&(G=A.clone(),U[I]=G,x.addEventListener("dispose",b)),A=G}if(A.visible=x.visible,A.wireframe=x.wireframe,R===Sa?A.side=x.shadowSide!==null?x.shadowSide:x.side:A.side=x.shadowSide!==null?x.shadowSide:m[x.side],A.alphaMap=x.alphaMap,A.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,A.map=x.map,A.clipShadows=x.clipShadows,A.clippingPlanes=x.clippingPlanes,A.clipIntersection=x.clipIntersection,A.displacementMap=x.displacementMap,A.displacementScale=x.displacementScale,A.displacementBias=x.displacementBias,A.wireframeLinewidth=x.wireframeLinewidth,A.linewidth=x.linewidth,S.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let L=i.properties.get(A);L.light=S}return A}function M(_,x,S,R,A,N){if(_.visible===!1)return;if(_.layers.test(A)&&(_.isMesh||_.isLine||_.isPoints)&&(_.castShadow||_.receiveShadow&&N===Sa)&&(!_.frustumCulled||_.intersectsFrustum(n))){_.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,_.matrixWorld);let U=e.update(_),G=_.material;if(Array.isArray(G)){let j=U.groups;for(let V=0,Y=j.length;V<Y;V++){let W=j[V],ee=G[W.materialIndex];if(ee&&ee.visible){let Z=E(_,ee,R,N);_.onBeforeShadow(i,_,x,S,U,Z,W),i.renderBufferDirect(S,null,U,Z,_,W),_.onAfterShadow(i,_,x,S,U,Z,W)}}}else if(G.visible){let j=E(_,G,R,N);_.onBeforeShadow(i,_,x,S,U,j,null),i.renderBufferDirect(S,null,U,j,_,null),_.onAfterShadow(i,_,x,S,U,j,null)}}let I=_.children;for(let U=0,G=I.length;U<G;U++)M(I[U],x,S,R,A,N)}function b(_){_.target.removeEventListener("dispose",b);for(let S in l){let R=l[S],A=_.target.uuid;A in R&&(R[A].dispose(),delete R[A])}}}function $3(i,e){function t(){let F=!1,ie=new bt,ce=null,ue=new bt(0,0,0,0);return{setMask:function(ve){ce!==ve&&!F&&(i.colorMask(ve,ve,ve,ve),ce=ve)},setLocked:function(ve){F=ve},setClear:function(ve,Me,ke,he,Qe){Qe===!0&&(ve*=he,Me*=he,ke*=he),ie.set(ve,Me,ke,he),ue.equals(ie)===!1&&(i.clearColor(ve,Me,ke,he),ue.copy(ie))},reset:function(){F=!1,ce=null,ue.set(-1,0,0,0)}}}function n(){let F=!1,ie=!1,ce=null,ue=null,ve=null;return{setReversed:function(Me){if(ie!==Me){let ke=e.get("EXT_clip_control");Me?ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.ZERO_TO_ONE_EXT):ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.NEGATIVE_ONE_TO_ONE_EXT),ie=Me;let he=ve;ve=null,this.setClear(he)}},getReversed:function(){return ie},setTest:function(Me){Me?re(i.DEPTH_TEST):Re(i.DEPTH_TEST)},setMask:function(Me){ce!==Me&&!F&&(i.depthMask(Me),ce=Me)},setFunc:function(Me){if(ie&&(Me=G0[Me]),ue!==Me){switch(Me){case Sc:i.depthFunc(i.NEVER);break;case wc:i.depthFunc(i.ALWAYS);break;case Tc:i.depthFunc(i.LESS);break;case ha:i.depthFunc(i.LEQUAL);break;case Ec:i.depthFunc(i.EQUAL);break;case Ac:i.depthFunc(i.GEQUAL);break;case Rc:i.depthFunc(i.GREATER);break;case Cc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ue=Me}},setLocked:function(Me){F=Me},setClear:function(Me){ve!==Me&&(ve=Me,ie&&(Me=1-Me),i.clearDepth(Me))},reset:function(){F=!1,ce=null,ue=null,ve=null,ie=!1}}}function s(){let F=!1,ie=null,ce=null,ue=null,ve=null,Me=null,ke=null,he=null,Qe=null;return{setTest:function(Ie){F||(Ie?re(i.STENCIL_TEST):Re(i.STENCIL_TEST))},setMask:function(Ie){ie!==Ie&&!F&&(i.stencilMask(Ie),ie=Ie)},setFunc:function(Ie,_e,Ye){(ce!==Ie||ue!==_e||ve!==Ye)&&(i.stencilFunc(Ie,_e,Ye),ce=Ie,ue=_e,ve=Ye)},setOp:function(Ie,_e,Ye){(Me!==Ie||ke!==_e||he!==Ye)&&(i.stencilOp(Ie,_e,Ye),Me=Ie,ke=_e,he=Ye)},setLocked:function(Ie){F=Ie},setClear:function(Ie){Qe!==Ie&&(i.clearStencil(Ie),Qe=Ie)},reset:function(){F=!1,ie=null,ce=null,ue=null,ve=null,Me=null,ke=null,he=null,Qe=null}}}let r=new t,a=new n,o=new s,c={},l=new WeakMap,h={},m={},f={},u=new WeakMap,p=[],v=null,g=!1,d=null,y=null,E=null,M=null,b=null,_=null,x=null,S=new Pe(0,0,0),R=0,A=!1,N=null,L=null,I=null,U=null,G=null,j=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,Y=0,W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(W)[1]),V=Y>=1):W.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),V=Y>=2);let ee=null,Z={},H=i.getParameter(i.SCISSOR_BOX),te=i.getParameter(i.VIEWPORT),D=new bt().fromArray(H),k=new bt().fromArray(te);function J(F,ie,ce,ue){let ve=new Uint8Array(4),Me=i.createTexture();i.bindTexture(F,Me),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ke=0;ke<ce;ke++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(ie,0,i.RGBA,1,1,ue,0,i.RGBA,i.UNSIGNED_BYTE,ve):i.texImage2D(ie+ke,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ve);return Me}let oe={};oe[i.TEXTURE_2D]=J(i.TEXTURE_2D,i.TEXTURE_2D,1),oe[i.TEXTURE_CUBE_MAP]=J(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[i.TEXTURE_2D_ARRAY]=J(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),oe[i.TEXTURE_3D]=J(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),re(i.DEPTH_TEST),a.setFunc(ha),Ot(!1),mn(Uf),re(i.CULL_FACE),zt(vs);function re(F){h[F]!==!0&&(i.enable(F),h[F]=!0)}function Re(F){h[F]!==!1&&(i.disable(F),h[F]=!1)}function et(F,ie){return F===i.FRAMEBUFFER?f[i.DRAW_FRAMEBUFFER]===ie&&f[i.READ_FRAMEBUFFER]===ie?!1:(i.bindFramebuffer(i.FRAMEBUFFER,ie),f[i.DRAW_FRAMEBUFFER]=ie,f[i.READ_FRAMEBUFFER]=ie,!0):f[F]===ie?!1:(i.bindFramebuffer(F,ie),f[F]=ie,!0)}function Ce(F){return F===i.FRAMEBUFFER&&(F=i.DRAW_FRAMEBUFFER),f[F]||null}function Ke(F,ie){let ce=p,ue=!1;if(F){ce=u.get(ie),ce===void 0&&(ce=[],u.set(ie,ce));let ve=F.textures;if(ce.length!==ve.length||ce[0]!==i.COLOR_ATTACHMENT0){for(let Me=0,ke=ve.length;Me<ke;Me++)ce[Me]=i.COLOR_ATTACHMENT0+Me;ce.length=ve.length,ue=!0}}else ce[0]!==i.BACK&&(ce[0]=i.BACK,ue=!0);ue&&i.drawBuffers(ce)}function ft(F){return v!==F?(i.useProgram(F),v=F,!0):!1}let Xe={[Mr]:i.FUNC_ADD,[h0]:i.FUNC_SUBTRACT,[u0]:i.FUNC_REVERSE_SUBTRACT};Xe[f0]=i.MIN,Xe[d0]=i.MAX;let Ut={[p0]:i.ZERO,[m0]:i.ONE,[g0]:i.SRC_COLOR,[kf]:i.SRC_ALPHA,[b0]:i.SRC_ALPHA_SATURATE,[M0]:i.DST_COLOR,[v0]:i.DST_ALPHA,[x0]:i.ONE_MINUS_SRC_COLOR,[zf]:i.ONE_MINUS_SRC_ALPHA,[_0]:i.ONE_MINUS_DST_COLOR,[y0]:i.ONE_MINUS_DST_ALPHA,[S0]:i.CONSTANT_COLOR,[w0]:i.ONE_MINUS_CONSTANT_COLOR,[T0]:i.CONSTANT_ALPHA,[E0]:i.ONE_MINUS_CONSTANT_ALPHA};function zt(F,ie,ce,ue,ve,Me,ke,he,Qe,Ie){if(F===vs){g===!0&&(Re(i.BLEND),g=!1);return}if(g===!1&&(re(i.BLEND),g=!0),F!==c0){if(F!==d||Ie!==A){if((y!==Mr||b!==Mr)&&(i.blendEquation(i.FUNC_ADD),y=Mr,b=Mr),Ie)switch(F){case wa:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case yr:i.blendFunc(i.ONE,i.ONE);break;case Of:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Bf:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ue("WebGLState: Invalid blending: ",F);break}else switch(F){case wa:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case yr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Of:Ue("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Bf:Ue("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ue("WebGLState: Invalid blending: ",F);break}E=null,M=null,_=null,x=null,S.set(0,0,0),R=0,d=F,A=Ie}return}ve=ve||ie,Me=Me||ce,ke=ke||ue,(ie!==y||ve!==b)&&(i.blendEquationSeparate(Xe[ie],Xe[ve]),y=ie,b=ve),(ce!==E||ue!==M||Me!==_||ke!==x)&&(i.blendFuncSeparate(Ut[ce],Ut[ue],Ut[Me],Ut[ke]),E=ce,M=ue,_=Me,x=ke),(he.equals(S)===!1||Qe!==R)&&(i.blendColor(he.r,he.g,he.b,Qe),S.copy(he),R=Qe),d=F,A=!1}function Ki(F,ie){F.side===ci?Re(i.CULL_FACE):re(i.CULL_FACE);let ce=F.side===mi;ie&&(ce=!ce),Ot(ce),F.blending===wa&&F.transparent===!1?zt(vs):zt(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);let ue=F.stencilWrite;o.setTest(ue),ue&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),zi(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?re(i.SAMPLE_ALPHA_TO_COVERAGE):Re(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ot(F){N!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),N=F)}function mn(F){F!==a0?(re(i.CULL_FACE),F!==L&&(F===Uf?i.cullFace(i.BACK):F===o0?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Re(i.CULL_FACE),L=F}function di(F){F!==I&&(V&&i.lineWidth(F),I=F)}function zi(F,ie,ce){F?(re(i.POLYGON_OFFSET_FILL),(U!==ie||G!==ce)&&(U=ie,G=ce,a.getReversed()&&(ie=-ie,ce=-ce),i.polygonOffset(ie,ce))):Re(i.POLYGON_OFFSET_FILL)}function ji(F){F?re(i.SCISSOR_TEST):Re(i.SCISSOR_TEST)}function $i(F){F===void 0&&(F=i.TEXTURE0+j-1),ee!==F&&(i.activeTexture(F),ee=F)}function z(F,ie,ce){ce===void 0&&(ee===null?ce=i.TEXTURE0+j-1:ce=ee);let ue=Z[ce];ue===void 0&&(ue={type:void 0,texture:void 0},Z[ce]=ue),(ue.type!==F||ue.texture!==ie)&&(ee!==ce&&(i.activeTexture(ce),ee=ce),i.bindTexture(F,ie||oe[F]),ue.type=F,ue.texture=ie)}function en(){let F=Z[ee];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function Bt(){try{i.compressedTexImage2D(...arguments)}catch(F){Ue("WebGLState:",F)}}function kt(){try{i.compressedTexImage3D(...arguments)}catch(F){Ue("WebGLState:",F)}}function pe(){try{i.texSubImage2D(...arguments)}catch(F){Ue("WebGLState:",F)}}function Zt(){try{i.texSubImage3D(...arguments)}catch(F){Ue("WebGLState:",F)}}function Be(){try{i.compressedTexSubImage2D(...arguments)}catch(F){Ue("WebGLState:",F)}}function qe(){try{i.compressedTexSubImage3D(...arguments)}catch(F){Ue("WebGLState:",F)}}function C(){try{i.texStorage2D(...arguments)}catch(F){Ue("WebGLState:",F)}}function w(){try{i.texStorage3D(...arguments)}catch(F){Ue("WebGLState:",F)}}function q(){try{i.texImage2D(...arguments)}catch(F){Ue("WebGLState:",F)}}function le(){try{i.texImage3D(...arguments)}catch(F){Ue("WebGLState:",F)}}function ae(F){return m[F]!==void 0?m[F]:i.getParameter(F)}function fe(F,ie){m[F]!==ie&&(i.pixelStorei(F,ie),m[F]=ie)}function me(F){D.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),D.copy(F))}function ne(F){k.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),k.copy(F))}function se(F,ie){let ce=l.get(ie);ce===void 0&&(ce=new WeakMap,l.set(ie,ce));let ue=ce.get(F);ue===void 0&&(ue=i.getUniformBlockIndex(ie,F.name),i.uniformBlockBinding(ie,ue,ue),ce.set(F,ue))}function de(F,ie,ce){let ve=l.get(ie).get(F);c[ve]!==ce&&(i.bindBufferBase(i.UNIFORM_BUFFER,ve,ce),c[ve]=ce)}function Te(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},m={},ee=null,Z={},f={},c={},u=new WeakMap,p=[],v=null,g=!1,d=null,y=null,E=null,M=null,b=null,_=null,x=null,S=new Pe(0,0,0),R=0,A=!1,N=null,L=null,I=null,U=null,G=null,D.set(0,0,i.canvas.width,i.canvas.height),k.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:re,disable:Re,bindFramebuffer:et,getBoundFramebuffer:Ce,drawBuffers:Ke,useProgram:ft,setBlending:zt,setMaterial:Ki,setFlipSided:Ot,setCullFace:mn,setLineWidth:di,setPolygonOffset:zi,setScissorTest:ji,activeTexture:$i,bindTexture:z,unbindTexture:en,compressedTexImage2D:Bt,compressedTexImage3D:kt,texImage2D:q,texImage3D:le,pixelStorei:fe,getParameter:ae,updateUBOMapping:se,uniformBlockBinding:de,texStorage2D:C,texStorage3D:w,texSubImage2D:pe,texSubImage3D:Zt,compressedTexSubImage2D:Be,compressedTexSubImage3D:qe,scissor:me,viewport:ne,reset:Te}}function ey(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Se,h=new WeakMap,m=new Set,f,u=new WeakMap,p=new Set,v=new FinalizationRegistry(C=>p.delete(C)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function d(C,w){return g?new OffscreenCanvas(C,w):fa("canvas")}function y(C,w,q){let le=1,ae=qe(C);if((ae.width>q||ae.height>q)&&(le=q/Math.max(ae.width,ae.height)),le<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let fe=Math.floor(le*ae.width),me=Math.floor(le*ae.height);f===void 0&&(f=d(fe,me));let ne=w?d(fe,me):f;return ne.width=fe,ne.height=me,ne.getContext("2d").drawImage(C,0,0,fe,me),Oe("WebGLRenderer: Texture has been resized from ("+ae.width+"x"+ae.height+") to ("+fe+"x"+me+")."),ne}else return"data"in C&&Oe("WebGLRenderer: Image in DataTexture is too big ("+ae.width+"x"+ae.height+")."),C;return C}function E(C){return C.type===bi&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function M(C){i.generateMipmap(C)}function b(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function _(C,w,q,le,ae,fe=!1){if(C!==null){if(i[C]!==void 0)return i[C];Oe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let me;le&&(me=e.get("EXT_texture_norm16"),me||Oe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ne=w;if(w===i.RED&&(q===i.FLOAT&&(ne=i.R32F),q===i.HALF_FLOAT&&(ne=i.R16F),q===i.UNSIGNED_BYTE&&(ne=i.R8),q===i.UNSIGNED_SHORT&&me&&(ne=me.R16_EXT),q===i.SHORT&&me&&(ne=me.R16_SNORM_EXT)),w===i.RED_INTEGER&&(q===i.UNSIGNED_BYTE&&(ne=i.R8UI),q===i.UNSIGNED_SHORT&&(ne=i.R16UI),q===i.UNSIGNED_INT&&(ne=i.R32UI),q===i.BYTE&&(ne=i.R8I),q===i.SHORT&&(ne=i.R16I),q===i.INT&&(ne=i.R32I)),w===i.RG&&(q===i.FLOAT&&(ne=i.RG32F),q===i.HALF_FLOAT&&(ne=i.RG16F),q===i.UNSIGNED_BYTE&&(ne=i.RG8),q===i.UNSIGNED_SHORT&&me&&(ne=me.RG16_EXT),q===i.SHORT&&me&&(ne=me.RG16_SNORM_EXT)),w===i.RG_INTEGER&&(q===i.UNSIGNED_BYTE&&(ne=i.RG8UI),q===i.UNSIGNED_SHORT&&(ne=i.RG16UI),q===i.UNSIGNED_INT&&(ne=i.RG32UI),q===i.BYTE&&(ne=i.RG8I),q===i.SHORT&&(ne=i.RG16I),q===i.INT&&(ne=i.RG32I)),w===i.RGB_INTEGER&&(q===i.UNSIGNED_BYTE&&(ne=i.RGB8UI),q===i.UNSIGNED_SHORT&&(ne=i.RGB16UI),q===i.UNSIGNED_INT&&(ne=i.RGB32UI),q===i.BYTE&&(ne=i.RGB8I),q===i.SHORT&&(ne=i.RGB16I),q===i.INT&&(ne=i.RGB32I)),w===i.RGBA_INTEGER&&(q===i.UNSIGNED_BYTE&&(ne=i.RGBA8UI),q===i.UNSIGNED_SHORT&&(ne=i.RGBA16UI),q===i.UNSIGNED_INT&&(ne=i.RGBA32UI),q===i.BYTE&&(ne=i.RGBA8I),q===i.SHORT&&(ne=i.RGBA16I),q===i.INT&&(ne=i.RGBA32I)),w===i.RGB&&(q===i.UNSIGNED_SHORT&&me&&(ne=me.RGB16_EXT),q===i.SHORT&&me&&(ne=me.RGB16_SNORM_EXT),q===i.UNSIGNED_INT_5_9_9_9_REV&&(ne=i.RGB9_E5),q===i.UNSIGNED_INT_10F_11F_11F_REV&&(ne=i.R11F_G11F_B10F)),w===i.RGBA){let se=fe?Co:$e.getTransfer(ae);q===i.FLOAT&&(ne=i.RGBA32F),q===i.HALF_FLOAT&&(ne=i.RGBA16F),q===i.UNSIGNED_BYTE&&(ne=se===dt?i.SRGB8_ALPHA8:i.RGBA8),q===i.UNSIGNED_SHORT&&me&&(ne=me.RGBA16_EXT),q===i.SHORT&&me&&(ne=me.RGBA16_SNORM_EXT),q===i.UNSIGNED_SHORT_4_4_4_4&&(ne=i.RGBA4),q===i.UNSIGNED_SHORT_5_5_5_1&&(ne=i.RGB5_A1)}return(ne===i.R16F||ne===i.R32F||ne===i.RG16F||ne===i.RG32F||ne===i.RGBA16F||ne===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ne}function x(C,w){let q;return C?w===null||w===Pi||w===_s?q=i.DEPTH24_STENCIL8:w===bi?q=i.DEPTH32F_STENCIL8:w===Ta&&(q=i.DEPTH24_STENCIL8,Oe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Pi||w===_s?q=i.DEPTH_COMPONENT24:w===bi?q=i.DEPTH_COMPONENT32F:w===Ta&&(q=i.DEPTH_COMPONENT16),q}function S(C,w){return E(C)===!0||C.isFramebufferTexture&&C.minFilter!==st&&C.minFilter!==xt?Math.log2(Math.max(w.width,w.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?w.mipmaps.length:1}function R(C){let w=new WeakRef(C);n.get(C).__ref=w,p.add(w),v.register(C,w,w)}function A(C){let w=n.get(C).__ref;w!==void 0&&(p.delete(w),v.unregister(w))}function N(C){I(C.target)}function L(C){U(C.target)}function I(C){C.removeEventListener("dispose",N),A(C),j(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&m.delete(C)}function U(C){C.removeEventListener("dispose",L),A(C),Y(C)}function G(){for(let C of p){let w=C.deref();w!==void 0&&(w.isRenderTarget===!0?U(w):I(w))}p.clear(),m.clear()}function j(C){let w=n.get(C);if(w.__webglInit===void 0)return;let q=C.source,le=u.get(q);if(le){let ae=le[w.__cacheKey];ae.usedTimes--,ae.usedTimes===0&&V(C),Object.keys(le).length===0&&u.delete(q)}n.remove(C)}function V(C){let w=n.get(C);i.deleteTexture(w.__webglTexture);let q=C.source,le=u.get(q);delete le[w.__cacheKey],a.memory.textures--}function Y(C){let w=n.get(C);w.__depthDisposeCallback&&w.__depthDisposeCallback();let q=C.depthTexture;if(q&&q.renderTarget===C&&I(q),C.isWebGLCubeRenderTarget)for(let ae=0;ae<6;ae++){if(Array.isArray(w.__webglFramebuffer[ae]))for(let fe=0;fe<w.__webglFramebuffer[ae].length;fe++)i.deleteFramebuffer(w.__webglFramebuffer[ae][fe]);else i.deleteFramebuffer(w.__webglFramebuffer[ae]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[ae])}else{if(Array.isArray(w.__webglFramebuffer))for(let ae=0;ae<w.__webglFramebuffer.length;ae++)i.deleteFramebuffer(w.__webglFramebuffer[ae]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let ae=0;ae<w.__webglColorRenderbuffer.length;ae++)w.__webglColorRenderbuffer[ae]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[ae]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let le=C.textures;for(let ae=0,fe=le.length;ae<fe;ae++){let me=n.get(le[ae]);me.__webglTexture&&(i.deleteTexture(me.__webglTexture),a.memory.textures--),n.remove(le[ae])}n.remove(C)}let W=0;function ee(){W=0}function Z(){return W}function H(C){W=C}function te(){let C=W;return C>=s.maxTextures&&Oe("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,C}function D(C){let w=[];return w.push(C.wrapS),w.push(C.wrapT),w.push(C.wrapR||0),w.push(C.magFilter),w.push(C.minFilter),w.push(C.anisotropy),w.push(C.internalFormat),w.push(C.format),w.push(C.type),w.push(C.generateMipmaps),w.push(C.mipmapsAutoUpdate),w.push(C.premultiplyAlpha),w.push(C.flipY),w.push(C.unpackAlignment),w.push(C.colorSpace),w.join()}function k(C,w){let q=n.get(C);if(C.isVideoTexture&&Zt(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&q.__version!==C.version){let le=C.image;if(le===null)Oe("WebGLRenderer: Texture marked for update but no image data found.");else if(le.complete===!1)Oe("WebGLRenderer: Texture marked for update but image is incomplete");else{zt(q,C,w);return}}else C.isExternalTexture&&(q.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,q.__webglTexture,i.TEXTURE0+w)}function J(C,w){let q=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&q.__version!==C.version){zt(q,C,w);return}else C.isExternalTexture&&(q.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,q.__webglTexture,i.TEXTURE0+w)}function oe(C,w){let q=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&q.__version!==C.version){zt(q,C,w);return}t.bindTexture(i.TEXTURE_3D,q.__webglTexture,i.TEXTURE0+w)}function re(C,w){let q=n.get(C);if(C.version>0&&q.__version!==C.version){Ki(q,C,w);return}t.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture,i.TEXTURE0+w)}let Re={[Bn]:i.REPEAT,[Un]:i.CLAMP_TO_EDGE,[Dc]:i.MIRRORED_REPEAT},et={[st]:i.NEAREST,[nh]:i.NEAREST_MIPMAP_NEAREST,[Vf]:i.NEAREST_MIPMAP_LINEAR,[xt]:i.LINEAR,[C0]:i.LINEAR_MIPMAP_NEAREST,[Ms]:i.LINEAR_MIPMAP_LINEAR},Ce={[L0]:i.NEVER,[jf]:i.ALWAYS,[N0]:i.LESS,[Jf]:i.LEQUAL,[F0]:i.EQUAL,[Kf]:i.GEQUAL,[U0]:i.GREATER,[O0]:i.NOTEQUAL};function Ke(C,w){let q=w.magFilter,le=w.minFilter;if(w.type===bi&&w.format!==Wi&&w.format!==cn&&e.has("OES_texture_float_linear")===!1&&((q!==st||le!==st&&le!==nh)&&On("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),q=st,le=le!==st&&le!==xt&&w.mipmaps.length>0?nh:st),i.texParameteri(C,i.TEXTURE_WRAP_S,Re[w.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,Re[w.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,Re[w.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,et[q]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,et[le]),w.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,Ce[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===st||w.minFilter!==Vf&&w.minFilter!==Ms||w.type===bi&&e.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let ae=e.get("EXT_texture_filter_anisotropic");i.texParameterf(C,ae.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function ft(C,w){let q=!1;C.__webglInit===void 0&&(C.__webglInit=!0,w.addEventListener("dispose",N),R(w));let le=w.source,ae=u.get(le);ae===void 0&&(ae={},u.set(le,ae));let fe=D(w);if(fe!==C.__cacheKey){ae[fe]===void 0&&(ae[fe]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,q=!0),ae[fe].usedTimes++;let me=ae[C.__cacheKey];me!==void 0&&(ae[C.__cacheKey].usedTimes--,me.usedTimes===0&&V(w)),C.__cacheKey=fe,C.__webglTexture=ae[fe].texture}return q}function Xe(C,w,q){return Math.floor(Math.floor(C/q)/w)}function Ut(C,w,q,le){let fe=C.updateRanges;if(fe.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,q,le,w.data);else{fe.sort((Te,F)=>Te.start-F.start);let me=0;for(let Te=1;Te<fe.length;Te++){let F=fe[me],ie=fe[Te],ce=F.start+F.count,ue=Xe(ie.start,w.width,4),ve=Xe(F.start,w.width,4);ie.start<=ce+1&&ue===ve&&Xe(ie.start+ie.count-1,w.width,4)===ue?F.count=Math.max(F.count,ie.start+ie.count-F.start):(++me,fe[me]=ie)}fe.length=me+1;let ne=t.getParameter(i.UNPACK_ROW_LENGTH),se=t.getParameter(i.UNPACK_SKIP_PIXELS),de=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let Te=0,F=fe.length;Te<F;Te++){let ie=fe[Te],ce=Math.floor(ie.start/4),ue=Math.ceil(ie.count/4),ve=ce%w.width,Me=Math.floor(ce/w.width),ke=ue,he=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,ve),t.pixelStorei(i.UNPACK_SKIP_ROWS,Me),t.texSubImage2D(i.TEXTURE_2D,0,ve,Me,ke,he,q,le,w.data)}C.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,ne),t.pixelStorei(i.UNPACK_SKIP_PIXELS,se),t.pixelStorei(i.UNPACK_SKIP_ROWS,de)}}function zt(C,w,q){let le=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(le=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(le=i.TEXTURE_3D);let ae=ft(C,w),fe=w.source;t.bindTexture(le,C.__webglTexture,i.TEXTURE0+q);let me=n.get(fe);if(fe.version!==me.__version||ae===!0){if(t.activeTexture(i.TEXTURE0+q),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){let he=$e.getPrimaries($e.workingColorSpace),Qe=w.colorSpace===Dn?null:$e.getPrimaries(w.colorSpace),Ie=w.colorSpace===Dn||he===Qe?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ie)}t.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment);let se=y(w.image,!1,s.maxTextureSize);se=Be(w,se);let de=r.convert(w.format,w.colorSpace),Te=r.convert(w.type),F=_(w.internalFormat,de,Te,w.normalized,w.colorSpace,w.isVideoTexture);Ke(le,w);let ie,ce=w.mipmaps,ue=w.isVideoTexture!==!0,ve=me.__version===void 0||ae===!0,Me=fe.dataReady,ke=S(w,se);if(w.isDepthTexture)F=x(w.format===cn,w.type),ve&&(ue?t.texStorage2D(i.TEXTURE_2D,1,F,se.width,se.height):t.texImage2D(i.TEXTURE_2D,0,F,se.width,se.height,0,de,Te,null));else if(w.isDataTexture)if(ce.length>0){ue&&ve&&t.texStorage2D(i.TEXTURE_2D,ke,F,ce[0].width,ce[0].height);for(let he=0,Qe=ce.length;he<Qe;he++)ie=ce[he],ue?Me&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,ie.width,ie.height,de,Te,ie.data):t.texImage2D(i.TEXTURE_2D,he,F,ie.width,ie.height,0,de,Te,ie.data);w.generateMipmaps=!1}else ue?(ve&&t.texStorage2D(i.TEXTURE_2D,ke,F,se.width,se.height),Me&&Ut(w,se,de,Te)):t.texImage2D(i.TEXTURE_2D,0,F,se.width,se.height,0,de,Te,se.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){ue&&ve&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ke,F,ce[0].width,ce[0].height,se.depth);for(let he=0,Qe=ce.length;he<Qe;he++)if(ie=ce[he],w.format!==Vt)if(de!==null)if(ue){if(Me)if(w.layerUpdates.size>0){let Ie=sd(ie.width,ie.height,w.format,w.type);for(let _e of w.layerUpdates){let Ye=ie.data.subarray(_e*Ie/ie.data.BYTES_PER_ELEMENT,(_e+1)*Ie/ie.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,_e,ie.width,ie.height,1,de,Ye)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,0,ie.width,ie.height,se.depth,de,ie.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,he,F,ie.width,ie.height,se.depth,0,ie.data,0,0);else Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ue?Me&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,0,ie.width,ie.height,se.depth,de,Te,ie.data):t.texImage3D(i.TEXTURE_2D_ARRAY,he,F,ie.width,ie.height,se.depth,0,de,Te,ie.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{ue&&ve&&t.texStorage2D(i.TEXTURE_2D,ke,F,ce[0].width,ce[0].height);for(let he=0,Qe=ce.length;he<Qe;he++)ie=ce[he],w.format!==Vt?de!==null?ue?Me&&t.compressedTexSubImage2D(i.TEXTURE_2D,he,0,0,ie.width,ie.height,de,ie.data):t.compressedTexImage2D(i.TEXTURE_2D,he,F,ie.width,ie.height,0,ie.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ue?Me&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,ie.width,ie.height,de,Te,ie.data):t.texImage2D(i.TEXTURE_2D,he,F,ie.width,ie.height,0,de,Te,ie.data)}else if(w.isDataArrayTexture)if(ue){if(ve&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ke,F,se.width,se.height,se.depth),Me)if(w.layerUpdates.size>0){let he=sd(se.width,se.height,w.format,w.type);for(let Qe of w.layerUpdates){let Ie=se.data.subarray(Qe*he/se.data.BYTES_PER_ELEMENT,(Qe+1)*he/se.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Qe,se.width,se.height,1,de,Te,Ie)}w.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,se.width,se.height,se.depth,de,Te,se.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,F,se.width,se.height,se.depth,0,de,Te,se.data);else if(w.isData3DTexture)ue?(ve&&t.texStorage3D(i.TEXTURE_3D,ke,F,se.width,se.height,se.depth),Me&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,se.width,se.height,se.depth,de,Te,se.data)):t.texImage3D(i.TEXTURE_3D,0,F,se.width,se.height,se.depth,0,de,Te,se.data);else if(w.isFramebufferTexture){if(ve)if(ue)t.texStorage2D(i.TEXTURE_2D,ke,F,se.width,se.height);else{let he=se.width,Qe=se.height;for(let Ie=0;Ie<ke;Ie++)t.texImage2D(i.TEXTURE_2D,Ie,F,he,Qe,0,de,Te,null),he>>=1,Qe>>=1}}else if(w.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let he=i.canvas;if(he.getAttribute("content")!=="drawable"&&he.setAttribute("content","drawable"),se.hasAttribute("drawable")||se.setAttribute("drawable",""),se.parentNode!==he){he.appendChild(se),m.add(w),he.onpaint=Ye=>{let Qt=Ye.changedElements;for(let gn of m)Qt.includes(gn.image)&&(gn.needsUpdate=!0)},he.requestPaint();return}let Qe;try{Qe=he.getElementImageDefaultSize(se)}catch(Ye){if(Ye.name!=="InvalidStateError")throw Ye;he.requestPaint();return}let Ie=Math.ceil(Qe.width),_e=Math.ceil(Qe.height);if(Ie===0||_e===0)return;(ve||C.__width!==Ie||C.__height!==_e)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Ie,_e,0,i.RGBA,i.UNSIGNED_BYTE,null),C.__width=Ie,C.__height=_e),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,se,{width:Ie,height:_e}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ce.length>0){if(ue&&ve){let he=qe(ce[0]);t.texStorage2D(i.TEXTURE_2D,ke,F,he.width,he.height)}for(let he=0,Qe=ce.length;he<Qe;he++)ie=ce[he],ue?Me&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,de,Te,ie):t.texImage2D(i.TEXTURE_2D,he,F,de,Te,ie);w.generateMipmaps=!1}else if(ue){if(ve){let he=qe(se);t.texStorage2D(i.TEXTURE_2D,ke,F,he.width,he.height)}Me&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,de,Te,se)}else t.texImage2D(i.TEXTURE_2D,0,F,de,Te,se);E(w)&&w.mipmapsAutoUpdate===!0&&M(le),me.__version=fe.version,w.onUpdate&&w.onUpdate(w)}C.__version=w.version}function Ki(C,w,q){if(w.image.length!==6)return;let le=ft(C,w),ae=w.source;t.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+q);let fe=n.get(ae);if(ae.version!==fe.__version||le===!0){t.activeTexture(i.TEXTURE0+q);let me=$e.getPrimaries($e.workingColorSpace),ne=w.colorSpace===Dn?null:$e.getPrimaries(w.colorSpace),se=w.colorSpace===Dn||me===ne?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,se);let de=w.isCompressedTexture||w.image[0].isCompressedTexture,Te=w.image[0]&&w.image[0].isDataTexture,F=[];for(let _e=0;_e<6;_e++)!de&&!Te?F[_e]=y(w.image[_e],!0,s.maxCubemapSize):F[_e]=Te?w.image[_e].image:w.image[_e],F[_e]=Be(w,F[_e]);let ie=F[0],ce=r.convert(w.format,w.colorSpace),ue=r.convert(w.type),ve=_(w.internalFormat,ce,ue,w.normalized,w.colorSpace),Me=w.isVideoTexture!==!0,ke=fe.__version===void 0||le===!0,he=ae.dataReady,Qe=S(w,ie);Ke(i.TEXTURE_CUBE_MAP,w);let Ie;if(w.isDepthTexture){if(ve=x(w.format===cn,w.type),ke)if(Me)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,ve,ie.width,ie.height);else for(let _e=0;_e<6;_e++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,ve,ie.width,ie.height,0,ce,ue,null)}else if(de){Me&&ke&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Qe,ve,ie.width,ie.height);for(let _e=0;_e<6;_e++){Ie=F[_e].mipmaps;for(let Ye=0;Ye<Ie.length;Ye++){let Qt=Ie[Ye];w.format!==Vt?ce!==null?Me?he&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ye,0,0,Qt.width,Qt.height,ce,Qt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ye,ve,Qt.width,Qt.height,0,Qt.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Me?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ye,0,0,Qt.width,Qt.height,ce,ue,Qt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ye,ve,Qt.width,Qt.height,0,ce,ue,Qt.data)}}}else{if(Ie=w.mipmaps,Me&&ke){Ie.length>0&&Qe++;let _e=qe(F[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Qe,ve,_e.width,_e.height)}for(let _e=0;_e<6;_e++)if(Te){Me?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,F[_e].width,F[_e].height,ce,ue,F[_e].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,ve,F[_e].width,F[_e].height,0,ce,ue,F[_e].data);for(let Ye=0;Ye<Ie.length;Ye++){let gn=Ie[Ye].image[_e].image;Me?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ye+1,0,0,gn.width,gn.height,ce,ue,gn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ye+1,ve,gn.width,gn.height,0,ce,ue,gn.data)}}else{Me?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,ce,ue,F[_e]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,ve,ce,ue,F[_e]);for(let Ye=0;Ye<Ie.length;Ye++){let Qt=Ie[Ye];Me?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ye+1,0,0,ce,ue,Qt.image[_e]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ye+1,ve,ce,ue,Qt.image[_e])}}}E(w)&&w.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),fe.__version=ae.version,w.onUpdate&&w.onUpdate(w)}C.__version=w.version}function Ot(C,w,q,le,ae,fe){let me=r.convert(q.format,q.colorSpace),ne=r.convert(q.type),se=_(q.internalFormat,me,ne,q.normalized,q.colorSpace),de=n.get(w),Te=n.get(q);if(Te.__renderTarget=w,!de.__hasExternalTextures){let F=Math.max(1,w.width>>fe),ie=Math.max(1,w.height>>fe);ae===i.TEXTURE_3D||ae===i.TEXTURE_2D_ARRAY?t.texImage3D(ae,fe,se,F,ie,w.depth,0,me,ne,null):t.texImage2D(ae,fe,se,F,ie,0,me,ne,null)}t.bindFramebuffer(i.FRAMEBUFFER,C),pe(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,le,ae,Te.__webglTexture,0,kt(w)):(ae===i.TEXTURE_2D||ae>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ae<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,le,ae,Te.__webglTexture,fe),t.bindFramebuffer(i.FRAMEBUFFER,null)}function mn(C,w,q){if(i.bindRenderbuffer(i.RENDERBUFFER,C),w.depthBuffer){let le=w.depthTexture,ae=le&&le.isDepthTexture?le.type:null,fe=x(w.stencilBuffer,ae),me=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;pe(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,kt(w),fe,w.width,w.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,kt(w),fe,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,fe,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,me,i.RENDERBUFFER,C)}else{let le=w.textures;for(let ae=0;ae<le.length;ae++){let fe=le[ae],me=r.convert(fe.format,fe.colorSpace),ne=r.convert(fe.type),se=_(fe.internalFormat,me,ne,fe.normalized,fe.colorSpace);pe(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,kt(w),se,w.width,w.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,kt(w),se,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,se,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function di(C,w,q){let le=w.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,C),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ae=n.get(w.depthTexture);ae.__renderTarget=w;let fe=le?w.depthTexture.image[0]:w.depthTexture.image;(!ae.__webglTexture||fe.width!==w.width||fe.height!==w.height)&&(fe.width=w.width,fe.height=w.height,w.depthTexture.needsUpdate=!0),le?re(w.depthTexture,0):k(w.depthTexture,0);let me=ae.__webglTexture,ne=kt(w),se=le?i.TEXTURE_CUBE_MAP_POSITIVE_X+q:i.TEXTURE_2D,de=w.depthTexture.format===cn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(w.depthTexture.format===Wi)pe(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,de,se,me,0,ne):i.framebufferTexture2D(i.FRAMEBUFFER,de,se,me,0);else if(w.depthTexture.format===cn)pe(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,de,se,me,0,ne):i.framebufferTexture2D(i.FRAMEBUFFER,de,se,me,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function zi(C){let w=n.get(C),q=C.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==C.depthTexture){let le=C.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),le){let ae=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,le.removeEventListener("dispose",ae)};le.addEventListener("dispose",ae),w.__depthDisposeCallback=ae}w.__boundDepthTexture=le}if(C.depthTexture&&!w.__autoAllocateDepthBuffer)if(q)for(let le=0;le<6;le++)di(w.__webglFramebuffer[le],C,le);else C.texture.mipmaps.length>0?di(w.__webglFramebuffer[0],C,0):di(w.__webglFramebuffer,C,0);else if(q){w.__webglDepthbuffer=[];for(let le=0;le<6;le++)if(t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[le]),w.__webglDepthbuffer[le]===void 0)w.__webglDepthbuffer[le]=i.createRenderbuffer(),mn(w.__webglDepthbuffer[le],C,!1);else{let ae=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=w.__webglDepthbuffer[le];i.bindRenderbuffer(i.RENDERBUFFER,fe),i.framebufferRenderbuffer(i.FRAMEBUFFER,ae,i.RENDERBUFFER,fe)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),mn(w.__webglDepthbuffer,C,!1);else{let ae=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,fe),i.framebufferRenderbuffer(i.FRAMEBUFFER,ae,i.RENDERBUFFER,fe)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function ji(C,w,q){let le=n.get(C);w!==void 0&&Ot(le.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),q!==void 0&&zi(C)}function $i(C){let w=C.texture,q=n.get(C),le=n.get(w);C.addEventListener("dispose",L),R(C);let ae=C.textures,fe=C.isWebGLCubeRenderTarget===!0,me=ae.length>1;if(me||(le.__webglTexture===void 0&&(le.__webglTexture=i.createTexture()),le.__version=w.version,a.memory.textures++),fe){q.__webglFramebuffer=[];for(let ne=0;ne<6;ne++)if(w.mipmaps.length>0){q.__webglFramebuffer[ne]=[];for(let se=0;se<w.mipmaps.length;se++)q.__webglFramebuffer[ne][se]=i.createFramebuffer()}else q.__webglFramebuffer[ne]=i.createFramebuffer()}else{if(w.mipmaps.length>0){q.__webglFramebuffer=[];for(let ne=0;ne<w.mipmaps.length;ne++)q.__webglFramebuffer[ne]=i.createFramebuffer()}else q.__webglFramebuffer=i.createFramebuffer();if(me)for(let ne=0,se=ae.length;ne<se;ne++){let de=n.get(ae[ne]);de.__webglTexture===void 0&&(de.__webglTexture=i.createTexture(),a.memory.textures++)}if(C.samples>0&&pe(C)===!1){q.__webglMultisampledFramebuffer=i.createFramebuffer(),q.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let ne=0;ne<ae.length;ne++){let se=ae[ne];q.__webglColorRenderbuffer[ne]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,q.__webglColorRenderbuffer[ne]);let de=r.convert(se.format,se.colorSpace),Te=r.convert(se.type),F=_(se.internalFormat,de,Te,se.normalized,se.colorSpace,C.isXRRenderTarget===!0),ie=kt(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,ie,F,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ne,i.RENDERBUFFER,q.__webglColorRenderbuffer[ne])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(q.__webglDepthRenderbuffer=i.createRenderbuffer(),mn(q.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(fe){t.bindTexture(i.TEXTURE_CUBE_MAP,le.__webglTexture),Ke(i.TEXTURE_CUBE_MAP,w);for(let ne=0;ne<6;ne++)if(w.mipmaps.length>0)for(let se=0;se<w.mipmaps.length;se++)Ot(q.__webglFramebuffer[ne][se],C,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,se);else Ot(q.__webglFramebuffer[ne],C,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0);E(w)?M(i.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),t.unbindTexture()}else if(me){for(let ne=0,se=ae.length;ne<se;ne++){let de=ae[ne],Te=n.get(de),F=i.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(F=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(F,Te.__webglTexture),Ke(F,de),Ot(q.__webglFramebuffer,C,de,i.COLOR_ATTACHMENT0+ne,F,0),E(de)&&M(F)}t.unbindTexture()}else{let ne=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ne=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ne,le.__webglTexture),Ke(ne,w),w.mipmaps.length>0)for(let se=0;se<w.mipmaps.length;se++)Ot(q.__webglFramebuffer[se],C,w,i.COLOR_ATTACHMENT0,ne,se);else Ot(q.__webglFramebuffer,C,w,i.COLOR_ATTACHMENT0,ne,0);E(w)?M(ne):w.mipmaps.length>0&&i.texParameteri(ne,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&zi(C)}function z(C){let w=C.textures;for(let q=0,le=w.length;q<le;q++){let ae=w[q];if(E(ae)&&ae.mipmapsAutoUpdate===!0){let fe=b(C),me=n.get(ae).__webglTexture;t.bindTexture(fe,me),M(fe),t.unbindTexture()}}}let en=[];function Bt(C){if(C.samples>0){if(pe(C)===!1){let w=C.textures,q=C.width,le=C.height,ae=i.COLOR_BUFFER_BIT,fe=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,me=n.get(C),ne=w.length>1;if(ne)for(let de=0;de<w.length;de++)t.bindFramebuffer(i.FRAMEBUFFER,me.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,me.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,me.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,me.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,me.__webglFramebuffer);for(let de=0;de<w.length;de++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(ae|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(ae|=i.STENCIL_BUFFER_BIT)),ne){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,me.__webglColorRenderbuffer[de]);let Te=n.get(w[de]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Te,0)}i.blitFramebuffer(0,0,q,le,0,0,q,le,ae,i.NEAREST),c===!0&&(en.length=0,en.push(i.COLOR_ATTACHMENT0+de),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&en.push(fe),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,en))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ne)for(let de=0;de<w.length;de++){t.bindFramebuffer(i.FRAMEBUFFER,me.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.RENDERBUFFER,me.__webglColorRenderbuffer[de]);let Te=n.get(w[de]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,me.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+de,i.TEXTURE_2D,Te,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,me.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&c){let w=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function kt(C){return Math.min(s.maxSamples,C.samples)}function pe(C){let w=n.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Zt(C){let w=a.render.frame;h.get(C)!==w&&(h.set(C,w),C.update())}function Be(C,w){let q=C.colorSpace,le=C.format,ae=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||q!==Ro&&q!==Dn&&($e.getTransfer(q)===dt?(le!==Vt||ae!==Ui)&&Oe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ue("WebGLTextures: Unsupported texture color space:",q)),w}function qe(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(l.width=C.naturalWidth||C.width,l.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(l.width=C.displayWidth,l.height=C.displayHeight):(l.width=C.width,l.height=C.height),l}this.allocateTextureUnit=te,this.resetTextureUnits=ee,this.getTextureUnits=Z,this.setTextureUnits=H,this.setTexture2D=k,this.setTexture2DArray=J,this.setTexture3D=oe,this.setTextureCube=re,this.rebindTextures=ji,this.setupRenderTarget=$i,this.updateRenderTargetMipmap=z,this.updateMultisampleRenderTarget=Bt,this.setupDepthRenderbuffer=zi,this.setupFrameBufferTexture=Ot,this.useMultisampledRTT=pe,this.dispose=G}function ty(i,e){function t(n,s=Dn){let r,a=$e.getTransfer(s);if(n===Ui)return i.UNSIGNED_BYTE;if(n===rh)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ah)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Xf)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Qf)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Wf)return i.BYTE;if(n===qf)return i.SHORT;if(n===Ta)return i.UNSIGNED_SHORT;if(n===sh)return i.INT;if(n===Pi)return i.UNSIGNED_INT;if(n===bi)return i.FLOAT;if(n===Pt)return i.HALF_FLOAT;if(n===Yf)return i.ALPHA;if(n===Zf)return i.RGB;if(n===Vt)return i.RGBA;if(n===Wi)return i.DEPTH_COMPONENT;if(n===cn)return i.DEPTH_STENCIL;if(n===br)return i.RED;if(n===oh)return i.RED_INTEGER;if(n===Ys)return i.RG;if(n===lh)return i.RG_INTEGER;if(n===ch)return i.RGBA_INTEGER;if(n===il||n===nl||n===sl||n===rl)if(a===dt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===il)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===nl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===sl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===rl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===il)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===nl)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===sl)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===rl)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===hh||n===uh||n===fh||n===dh)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===hh)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===uh)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===fh)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===dh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ph||n===mh||n===gh||n===xh||n===vh||n===al||n===yh)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ph||n===mh)return a===dt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===gh)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===xh)return r.COMPRESSED_R11_EAC;if(n===vh)return r.COMPRESSED_SIGNED_R11_EAC;if(n===al)return r.COMPRESSED_RG11_EAC;if(n===yh)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Mh||n===_h||n===bh||n===Sh||n===wh||n===Th||n===Eh||n===Ah||n===Rh||n===Ch||n===Dh||n===Ph||n===Ih||n===Lh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Mh)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===_h)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===bh)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Sh)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===wh)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Th)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Eh)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ah)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Rh)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ch)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Dh)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ph)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ih)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Lh)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Nh||n===Fh||n===Uh)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Nh)return a===dt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Fh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Uh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Oh||n===Bh||n===ol||n===kh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Oh)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Bh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ol)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===kh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===_s?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var iy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ny=`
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

}`,yd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new zo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ot({vertexShader:iy,fragmentShader:ny,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new gt(new Hs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Md=class extends kn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,m=null,f=null,u=null,p=null,v=typeof XRWebGLBinding<"u",g=new yd,d={},y=t.getContextAttributes(),E=null,M=null,b=[],_=[],x=new Se,S=null,R=null,A=new jt;A.viewport=new bt;let N=new jt;N.viewport=new bt;let L=[A,N],I=new th,U=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(D){let k=b[D];return k===void 0&&(k=new xa,b[D]=k),k.getTargetRaySpace()},this.getControllerGrip=function(D){let k=b[D];return k===void 0&&(k=new xa,b[D]=k),k.getGripSpace()},this.getHand=function(D){let k=b[D];return k===void 0&&(k=new xa,b[D]=k),k.getHandSpace()};function j(D){let k=_.indexOf(D.inputSource);if(k===-1)return;let J=b[k];J!==void 0&&(J.update(D.inputSource,D.frame,l||a),J.dispatchEvent({type:D.type,data:D.inputSource}))}function V(){s.removeEventListener("select",j),s.removeEventListener("selectstart",j),s.removeEventListener("selectend",j),s.removeEventListener("squeeze",j),s.removeEventListener("squeezestart",j),s.removeEventListener("squeezeend",j),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",Y);for(let D=0;D<b.length;D++){let k=_[D];k!==null&&(_[D]=null,b[D].disconnect(k))}U=null,G=null,g.reset();for(let D in d)delete d[D];if(e.setRenderTarget(E),u=null,f=null,m=null,s=null,M=null,te.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(x.width,x.height,!1),R!==null){let D=R.camera;D.fov=R.fov,D.zoom=R.zoom,D.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(D){r=D,n.isPresenting===!0&&Oe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(D){o=D,n.isPresenting===!0&&Oe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(D){l=D},this.getBaseLayer=function(){return f!==null?f:u},this.getBinding=function(){return m===null&&v&&(m=new XRWebGLBinding(s,t)),m},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(D){if(s=D,s!==null){if(E=e.getRenderTarget(),s.addEventListener("select",j),s.addEventListener("selectstart",j),s.addEventListener("selectend",j),s.addEventListener("squeeze",j),s.addEventListener("squeezestart",j),s.addEventListener("squeezeend",j),s.addEventListener("end",V),s.addEventListener("inputsourceschange",Y),y.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(x),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let J=null,oe=null,re=null;y.depth&&(re=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,J=y.stencil?cn:Wi,oe=y.stencil?_s:Pi);let Re={colorFormat:t.RGBA8,depthFormat:re,scaleFactor:r};m=this.getBinding(),f=m.createProjectionLayer(Re),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),M=new at(f.textureWidth,f.textureHeight,{format:Vt,type:Ui,depthTexture:new qi(f.textureWidth,f.textureHeight,oe,void 0,void 0,void 0,void 0,void 0,void 0,J),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let J={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,t,J),s.updateRenderState({baseLayer:u}),e.setPixelRatio(1),e.setSize(u.framebufferWidth,u.framebufferHeight,!1),M=new at(u.framebufferWidth,u.framebufferHeight,{format:Vt,type:Ui,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),te.setContext(s),te.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function Y(D){for(let k=0;k<D.removed.length;k++){let J=D.removed[k],oe=_.indexOf(J);oe>=0&&(_[oe]=null,b[oe].disconnect(J))}for(let k=0;k<D.added.length;k++){let J=D.added[k],oe=_.indexOf(J);if(oe===-1){for(let Re=0;Re<b.length;Re++)if(Re>=_.length){_.push(J),oe=Re;break}else if(_[Re]===null){_[Re]=J,oe=Re;break}if(oe===-1)break}let re=b[oe];re&&re.connect(J)}}function W(D,k){k===null?D.matrixWorld.copy(D.matrix):D.matrixWorld.multiplyMatrices(k.matrixWorld,D.matrix),D.matrixWorldInverse.copy(D.matrixWorld).invert()}this.updateCamera=function(D){if(s===null)return;let k=D.near,J=D.far;g.texture!==null&&(g.depthNear>0&&(k=g.depthNear),g.depthFar>0&&(J=g.depthFar)),I.near=N.near=A.near=k,I.far=N.far=A.far=J,(U!==I.near||G!==I.far)&&(s.updateRenderState({depthNear:I.near,depthFar:I.far}),U=I.near,G=I.far),I.layers.mask=D.layers.mask|6,A.layers.mask=I.layers.mask&-5,N.layers.mask=I.layers.mask&-3;let oe=D.parent,re=I.cameras;W(I,oe);for(let Re=0;Re<re.length;Re++)W(re[Re],oe);I.projectionMatrix.copy(A.projectionMatrix),I.projectionMatrixInverse.copy(A.projectionMatrixInverse),R===null&&D.isPerspectiveCamera&&(R={camera:D,fov:D.fov,zoom:D.zoom}),ee(D,I,oe)};function ee(D,k,J){J===null?D.matrix.copy(k.matrixWorld):(D.matrix.copy(J.matrixWorld),D.matrix.invert(),D.matrix.multiply(k.matrixWorld)),D.matrix.decompose(D.position,D.quaternion,D.scale),D.updateMatrixWorld(!0),D.projectionMatrix.copy(k.projectionMatrix),D.projectionMatrixInverse.copy(k.projectionMatrixInverse),D.isPerspectiveCamera&&(D.fov=Ic*2*Math.atan(1/D.projectionMatrix.elements[5]),D.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(f===null&&u===null))return c},this.setFoveation=function(D){c=D,f!==null&&(f.fixedFoveation=D),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=D)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(I)},this.getCameraTexture=function(D){return d[D]};let Z=null;function H(D,k){if(h=k.getViewerPose(l||a),p=k,h!==null){let J=h.views;u!==null&&(e.setRenderTargetFramebuffer(M,u.framebuffer),e.setRenderTarget(M));let oe=!1;J.length!==I.cameras.length&&(I.cameras.length=0,oe=!0);for(let Ce=0;Ce<J.length;Ce++){let Ke=J[Ce],ft=null;if(u!==null)ft=u.getViewport(Ke);else{let Ut=m.getViewSubImage(f,Ke);ft=Ut.viewport,Ce===0&&(e.setRenderTargetTextures(M,Ut.colorTexture,Ut.depthStencilTexture),e.setRenderTarget(M))}let Xe=L[Ce];Xe===void 0&&(Xe=new jt,Xe.layers.enable(Ce),Xe.viewport=new bt,L[Ce]=Xe),Xe.matrix.fromArray(Ke.transform.matrix),Xe.matrix.decompose(Xe.position,Xe.quaternion,Xe.scale),Xe.projectionMatrix.fromArray(Ke.projectionMatrix),Xe.projectionMatrixInverse.copy(Xe.projectionMatrix).invert(),Xe.viewport.set(ft.x,ft.y,ft.width,ft.height),Ce===0&&(I.matrix.copy(Xe.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),oe===!0&&I.cameras.push(Xe)}let re=s.enabledFeatures;if(re&&re.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){m=n.getBinding();let Ce=m.getDepthInformation(J[0]);Ce&&Ce.isValid&&Ce.texture&&g.init(Ce,s.renderState)}if(re&&re.includes("camera-access")&&v){e.state.unbindTexture(),m=n.getBinding();for(let Ce=0;Ce<J.length;Ce++){let Ke=J[Ce].camera;if(Ke){let ft=d[Ke];ft||(ft=new zo,d[Ke]=ft);let Xe=m.getCameraImage(Ke);ft.sourceTexture=Xe}}}}for(let J=0;J<b.length;J++){let oe=_[J],re=b[J];oe!==null&&re!==void 0&&re.update(oe,k,l||a)}Z&&Z(D,k),k.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:k}),p=null}let te=new mm;te.setAnimationLoop(H),this.setAnimationLoop=function(D){Z=D},this.dispose=function(){}}},sy=new Le,Tm=new We;Tm.set(-1,0,0,0,1,0,0,0,1);function ry(i,e){function t(g,d){g.matrixAutoUpdate===!0&&g.updateMatrix(),d.value.copy(g.matrix)}function n(g,d){d.color.getRGB(g.fogColor.value,td(i)),d.isFog?(g.fogNear.value=d.near,g.fogFar.value=d.far):d.isFogExp2&&(g.fogDensity.value=d.density)}function s(g,d,y,E,M){d.isNodeMaterial?d.uniformsNeedUpdate=!1:d.isMeshBasicMaterial?r(g,d):d.isMeshLambertMaterial?(r(g,d),d.envMap&&(g.envMapIntensity.value=d.envMapIntensity)):d.isMeshToonMaterial?(r(g,d),m(g,d)):d.isMeshPhongMaterial?(r(g,d),h(g,d),d.envMap&&(g.envMapIntensity.value=d.envMapIntensity)):d.isMeshStandardMaterial?(r(g,d),f(g,d),d.isMeshPhysicalMaterial&&u(g,d,M)):d.isMeshMatcapMaterial?(r(g,d),p(g,d)):d.isMeshDepthMaterial?r(g,d):d.isMeshDistanceMaterial?(r(g,d),v(g,d)):d.isMeshNormalMaterial?r(g,d):d.isLineBasicMaterial?(a(g,d),d.isLineDashedMaterial&&o(g,d)):d.isPointsMaterial?c(g,d,y,E):d.isSpriteMaterial?l(g,d):d.isShadowMaterial?(g.color.value.copy(d.color),g.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(g,d){g.opacity.value=d.opacity,d.color&&g.diffuse.value.copy(d.color),d.emissive&&g.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(g.map.value=d.map,t(d.map,g.mapTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,t(d.alphaMap,g.alphaMapTransform)),d.bumpMap&&(g.bumpMap.value=d.bumpMap,t(d.bumpMap,g.bumpMapTransform),g.bumpScale.value=d.bumpScale,d.side===mi&&(g.bumpScale.value*=-1)),d.normalMap&&(g.normalMap.value=d.normalMap,t(d.normalMap,g.normalMapTransform),g.normalScale.value.copy(d.normalScale),d.side===mi&&g.normalScale.value.negate()),d.displacementMap&&(g.displacementMap.value=d.displacementMap,t(d.displacementMap,g.displacementMapTransform),g.displacementScale.value=d.displacementScale,g.displacementBias.value=d.displacementBias),d.emissiveMap&&(g.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,g.emissiveMapTransform)),d.specularMap&&(g.specularMap.value=d.specularMap,t(d.specularMap,g.specularMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest);let y=e.get(d),E=y.envMap,M=y.envMapRotation;E&&(g.envMap.value=E,g.envMapRotation.value.setFromMatrix4(sy.makeRotationFromEuler(M)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Tm),g.reflectivity.value=d.reflectivity,g.ior.value=d.ior,g.refractionRatio.value=d.refractionRatio),d.lightMap&&(g.lightMap.value=d.lightMap,g.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,g.lightMapTransform)),d.aoMap&&(g.aoMap.value=d.aoMap,g.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,g.aoMapTransform))}function a(g,d){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,d.map&&(g.map.value=d.map,t(d.map,g.mapTransform))}function o(g,d){g.dashSize.value=d.dashSize,g.totalSize.value=d.dashSize+d.gapSize,g.scale.value=d.scale}function c(g,d,y,E){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,g.size.value=d.size*y,g.scale.value=E*.5,d.map&&(g.map.value=d.map,t(d.map,g.uvTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,t(d.alphaMap,g.alphaMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest)}function l(g,d){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,g.rotation.value=d.rotation,d.map&&(g.map.value=d.map,t(d.map,g.mapTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,t(d.alphaMap,g.alphaMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest)}function h(g,d){g.specular.value.copy(d.specular),g.shininess.value=Math.max(d.shininess,1e-4)}function m(g,d){d.gradientMap&&(g.gradientMap.value=d.gradientMap)}function f(g,d){g.metalness.value=d.metalness,d.metalnessMap&&(g.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,g.metalnessMapTransform)),g.roughness.value=d.roughness,d.roughnessMap&&(g.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,g.roughnessMapTransform)),d.envMap&&(g.envMapIntensity.value=d.envMapIntensity)}function u(g,d,y){g.ior.value=d.ior,d.diffuseRoughness>0&&(g.diffuseRoughness.value=d.diffuseRoughness,d.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=d.diffuseRoughnessMap,t(d.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),d.sheen>0&&(g.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),g.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(g.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,g.sheenColorMapTransform)),d.sheenRoughnessMap&&(g.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,g.sheenRoughnessMapTransform))),d.clearcoat>0&&(g.clearcoat.value=d.clearcoat,g.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(g.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,g.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(g.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===mi&&g.clearcoatNormalScale.value.negate())),d.dispersion>0&&(g.dispersion.value=d.dispersion),d.retroreflectivity>0&&(g.retroreflectivity.value=d.retroreflectivity),d.iridescence>0&&(g.iridescence.value=d.iridescence,g.iridescenceIOR.value=d.iridescenceIOR,g.iridescenceThicknessMinimum.value=d.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=d.iridescenceThicknessMaximum,d.iridescenceMap&&(g.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,g.iridescenceMapTransform)),d.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),d.transmission>0&&(g.transmission.value=d.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),d.transmissionMap&&(g.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,g.transmissionMapTransform)),g.thickness.value=d.thickness,d.thicknessMap&&(g.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=d.attenuationDistance,g.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(g.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(g.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=d.specularIntensity,g.specularColor.value.copy(d.specularColor),d.specularColorMap&&(g.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,g.specularColorMapTransform)),d.specularIntensityMap&&(g.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,d){d.matcap&&(g.matcap.value=d.matcap)}function v(g,d){let y=e.get(d).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function ay(i,e,t,n){let s={},r={};function a(y,E){let M=E.program;n.uniformBlockBinding(y,M,s[y.id])}function o(y,E){let M=s[y.id];M===void 0&&(p(y),M=c(y),s[y.id]=M,y.addEventListener("dispose",g));let b=E.program;n.updateUBOMapping(y,b);let _=e.render.frame;r[y.id]!==_&&(l(y),r[y.id]=_)}function c(y){let E=i.createBuffer(),M=y.__size,b=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,E),i.bufferData(i.UNIFORM_BUFFER,M,b),i.bindBuffer(i.UNIFORM_BUFFER,null),E}function l(y){let E=s[y.id],M=y.uniforms,b=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,E);for(let _=0,x=M.length;_<x;_++){let S=M[_];if(Array.isArray(S))for(let R=0,A=S.length;R<A;R++)h(S[R],_,R,b);else h(S,_,0,b)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(y,E,M,b){if(f(y,E,M,b)===!0){let _=y.__offset,x=y.value;if(Array.isArray(x)){let S=0;for(let R=0;R<x.length;R++){let A=x[R],N=v(A,!0);m(A,y.__data,S),S+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else m(x,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,_,y.__data)}}function m(y,E,M){typeof y=="number"||typeof y=="boolean"?E[M]=y:y.isMatrix3?(E[M]=y.elements[0],E[M+1]=y.elements[1],E[M+2]=y.elements[2],E[M+3]=0,E[M+4]=y.elements[3],E[M+5]=y.elements[4],E[M+6]=y.elements[5],E[M+7]=0,E[M+8]=y.elements[6],E[M+9]=y.elements[7],E[M+10]=y.elements[8],E[M+11]=0):ArrayBuffer.isView(y)?E.set(y.subarray(0,E.length-M),M):y.toArray(E,M)}function f(y,E,M,b){let _=y.value,x=E+"_"+M;if(Array.isArray(_)){b[x]===void 0&&(b[x]=[]);let S=b[x],R=!1;for(let A=0;A<_.length;A++)u(_[A],S,A)===!0&&(R=!0);return R}return u(_,b,x)}function u(y,E,M){if(E[M]===void 0)return typeof y=="number"||typeof y=="boolean"?E[M]=y:ArrayBuffer.isView(y)?E[M]=y.slice():E[M]=y.clone(),!0;{let b=E[M];if(typeof y=="number"||typeof y=="boolean"){if(b!==y)return E[M]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(b.equals(y)===!1)return b.copy(y),!0}}return!1}function p(y){let E=y.uniforms,M=0,b=16;for(let x=0,S=E.length;x<S;x++){let R=Array.isArray(E[x])?E[x]:[E[x]];for(let A=0,N=R.length;A<N;A++){let L=R[A],I=Array.isArray(L.value)?L.value:[L.value],U=Array.isArray(E[x])||Array.isArray(L.value),G=M;for(let V=0,Y=I.length;V<Y;V++){let W=I[V],ee=v(W,U),Z=M%b,H=Z%ee.boundary,te=Z+H;M+=H,te!==0&&b-te<ee.storage&&(M+=b-te),V===0&&(G=M),M+=ee.storage}let j=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new j((M-G)/Float32Array.BYTES_PER_ELEMENT),L.__offset=G}}let _=M%b;return _>0&&(M+=b-_),y.__size=M,y.__cache={},this}function v(y,E){let M={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(M.boundary=4,M.storage=4):y.isVector2?(M.boundary=8,M.storage=8):y.isVector3||y.isColor?(M.boundary=16,M.storage=12):y.isVector4?(M.boundary=16,M.storage=16):y.isMatrix3?(M.boundary=16,M.storage=48):y.isMatrix4?(M.boundary=16,M.storage=64):y.isTexture?Oe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(M.boundary=16,M.storage=y.byteLength):Oe("WebGLRenderer: Unsupported uniform value type.",y),E===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function g(y){let E=y.target;E.removeEventListener("dispose",g),i.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function d(){for(let y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:o,dispose:d}}var oy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Vn=null;function ly(){return Vn===null&&(Vn=new ps(oy,16,16,Ys,Pt),Vn.name="DFG_LUT",Vn.minFilter=xt,Vn.magFilter=xt,Vn.wrapS=Un,Vn.wrapT=Un,Vn.generateMipmaps=!1,Vn.needsUpdate=!0),Vn}var Yh=class{constructor(e={}){let{canvas:t=B0(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:m=!1,reversedDepthBuffer:f=!1,outputBufferType:u=Ui}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let v=u,g=new Set([ch,lh,oh]),d=new Set([Ui,Pi,Ta,_s,rh,ah]),y=new Uint32Array(4),E=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,_=null,x=[],S=[],R=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Hn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,N=!1,L=null,I=null,U=null,G=null;this._outputColorSpace=oi;let j=0,V=0,Y=null,W=-1,ee=null,Z=new bt,H=new bt,te=null,D=new Pe(0),k=0,J=t.width,oe=t.height,re=1,Re=null,et=null,Ce=new bt(0,0,J,oe),Ke=new bt(0,0,J,oe),ft=!1,Xe=new Gs,Ut=new Uc,zt=!1,Ki=!1,Ot=new Le,mn=new O,di=new bt,zi={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ji=!1;function $i(){return Y===null?re:1}let z=n;function en(T,B){return t.getContext(T,B)}let Bt,kt,pe,Zt,Be,qe,C,w,q,le,ae,fe,me,ne,se,de,Te,F,ie,ce,ue,ve,Me;try{let T={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:m};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",Qe,!1),t.addEventListener("webglcontextrestored",Ie,!1),t.addEventListener("webglcontextcreationerror",_e,!1),z===null){let B="webgl2";if(z=en(B,T),z===null)throw en(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ke()}catch(T){throw t.removeEventListener("webglcontextlost",Qe,!1),t.removeEventListener("webglcontextrestored",Ie,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),Ue("WebGLRenderer: "+T.message),T}function ke(){Bt=new yv(z),Bt.init(),ue=new ty(z,Bt),kt=new lv(z,Bt,e,ue),pe=new $3(z,Bt),kt.reversedDepthBuffer&&f&&pe.buffers.depth.setReversed(!0),I=z.createFramebuffer(),U=z.createFramebuffer(),G=z.createFramebuffer(),Zt=new bv(z),Be=new k3,qe=new ey(z,Bt,pe,Be,kt,ue,Zt),C=new vv(A),w=new _1(z),ve=new av(z,w),q=new Mv(z,w,Zt,ve),le=new wv(z,q,w,ve,Zt),F=new Sv(z,kt,qe),se=new cv(Be),ae=new B3(A,C,Bt,kt,ve,se),fe=new ry(A,Be),me=new G3,ne=new Q3(Bt),Te=new rv(A,C,pe,le,p,c),de=new j3(A,le,kt),Me=new ay(z,Zt,kt,pe),ie=new ov(z,Bt,Zt),ce=new _v(z,Bt,Zt),Zt.programs=ae.programs,A.capabilities=kt,A.extensions=Bt,A.properties=Be,A.renderLists=me,A.shadowMap=de,A.state=pe,A.info=Zt}v!==Ui&&(R=new Ev(v,t.width,t.height,o,s,r));let he=new Md(A,z);this.xr=he,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let T=Bt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=Bt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return re},this.setPixelRatio=function(T){T===void 0||T===re||(re=T,this.setSize(J,oe,!1))},this.getSize=function(T){return T.set(J,oe)},this.setSize=function(T,B,$=!0){if(he.isPresenting){Oe("WebGLRenderer: Can't change size while VR device is presenting.");return}J=T,oe=B,t.width=Math.floor(T*re),t.height=Math.floor(B*re),$===!0&&(t.style.width=T+"px",t.style.height=B+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,T,B)},this.getDrawingBufferSize=function(T){return T.set(J*re,oe*re).floor()},this.setDrawingBufferSize=function(T,B,$){J=T,oe=B,re=$,t.width=Math.floor(T*$),t.height=Math.floor(B*$),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,T,B)},this.setEffects=function(T){if(v===Ui){Ue("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let B=0;B<T.length;B++)if(T[B].isOutputPass===!0){Oe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(Z)},this.getViewport=function(T){return T.copy(Ce)},this.setViewport=function(T,B,$,X){T.isVector4?Ce.set(T.x,T.y,T.z,T.w):Ce.set(T,B,$,X),pe.viewport(Z.copy(Ce).multiplyScalar($i()).round())},this.getScissor=function(T){return T.copy(Ke)},this.setScissor=function(T,B,$,X){T.isVector4?Ke.set(T.x,T.y,T.z,T.w):Ke.set(T,B,$,X),pe.scissor(H.copy(Ke).multiplyScalar($i()).round())},this.getScissorTest=function(){return ft},this.setScissorTest=function(T){pe.setScissorTest(ft=T)},this.setOpaqueSort=function(T){Re=T},this.setTransparentSort=function(T){et=T},this.getClearColor=function(T){return T.copy(Te.getClearColor())},this.setClearColor=function(){Te.setClearColor(...arguments)},this.getClearAlpha=function(){return Te.getClearAlpha()},this.setClearAlpha=function(){Te.setClearAlpha(...arguments)},this.clear=function(T=!0,B=!0,$=!0){let X=0;if(T){let Q=!1;if(Y!==null){let ge=Y.texture.format;Q=g.has(ge)}if(Q){let ge=Y.texture.type,Ee=d.has(ge),xe=Te.getClearColor(),we=Te.getClearAlpha(),Ne=xe.r,ze=xe.g,tt=xe.b;Ee?(y[0]=Ne,y[1]=ze,y[2]=tt,y[3]=we,z.clearBufferuiv(z.COLOR,0,y)):(E[0]=Ne,E[1]=ze,E[2]=tt,E[3]=we,z.clearBufferiv(z.COLOR,0,E))}else X|=z.COLOR_BUFFER_BIT}B&&(X|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(X|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&z.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),L=T},this.dispose=function(){t.removeEventListener("webglcontextlost",Qe,!1),t.removeEventListener("webglcontextrestored",Ie,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),R!==null&&R.dispose(),Te.dispose(),me.dispose(),ne.dispose(),qe.dispose(),Be.dispose(),C.dispose(),le.dispose(),q.dispose(),ve.dispose(),Me.dispose(),ae.dispose(),he.dispose(),he.removeEventListener("sessionstart",$d),he.removeEventListener("sessionend",ep),er.stop()};function Qe(T){T.preventDefault(),Do("WebGLRenderer: Context Lost."),N=!0}function Ie(){Do("WebGLRenderer: Context Restored."),N=!1;let T=Zt.autoReset,B=de.enabled,$=de.autoUpdate,X=de.needsUpdate,Q=de.type;ke(),Zt.autoReset=T,de.enabled=B,de.autoUpdate=$,de.needsUpdate=X,de.type=Q}function _e(T){Ue("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Ye(T){let B=T.target;B.removeEventListener("dispose",Ye),Qt(B)}function Qt(T){gn(T),Be.remove(T)}function gn(T){let B=Be.get(T).programs;B!==void 0&&(B.forEach(function($){ae.releaseProgram($)}),(T.isShaderMaterial||T.isNodeMaterial)&&ae.releaseShaderCache(T))}this.renderBufferDirect=function(T,B,$,X,Q,ge){B===null&&(B=zi);let Ee=Q.isMesh&&Q.matrixWorld.determinantAffine()<0,xe=xg(T,B,$,X,Q);pe.setMaterial(X,Ee);let we=$.index,Ne=1;if(X.wireframe===!0){if(we=q.getWireframeAttribute($),we===void 0)return;Ne=2}let ze=$.drawRange,tt=$.attributes.position,De=ze.start*Ne,je=(ze.start+ze.count)*Ne;ge!==null&&(De=Math.max(De,ge.start*Ne),je=Math.min(je,(ge.start+ge.count)*Ne)),we!==null?(De=Math.max(De,0),je=Math.min(je,we.count)):tt!=null&&(De=Math.max(De,0),je=Math.min(je,tt.count));let Gt=je-De;if(Gt<0||Gt===1/0)return;ve.setup(Q,X,xe,$,we);let Rt,At=ie;if(we!==null&&(Rt=w.get(we),At=ce,At.setIndex(Rt)),Q.isMesh)X.wireframe===!0?(pe.setLineWidth(X.wireframeLinewidth*$i()),At.setMode(z.LINES)):At.setMode(z.TRIANGLES);else if(Q.isLine){let xi=X.linewidth;xi===void 0&&(xi=1),pe.setLineWidth(xi*$i()),Q.isLineSegments?At.setMode(z.LINES):Q.isLineLoop?At.setMode(z.LINE_LOOP):At.setMode(z.LINE_STRIP)}else Q.isPoints?At.setMode(z.POINTS):Q.isSprite&&At.setMode(z.TRIANGLES);if(Q.isBatchedMesh)if(Bt.get("WEBGL_multi_draw"))At.renderMultiDraw(Q._multiDrawStarts,Q._multiDrawCounts,Q._multiDrawCount);else{let xi=Q._multiDrawStarts,Ae=Q._multiDrawCounts,Ei=Q._multiDrawCount,mt=we?w.get(we).bytesPerElement:1,tr=Be.get(X).currentProgram.getUniforms();for(let vi=0;vi<Ei;vi++)tr.setValue(z,"_gl_DrawID",vi),At.render(xi[vi]/mt,Ae[vi])}else if(Q.isInstancedMesh)At.renderInstances(De,Gt,Q.count);else if($.isInstancedBufferGeometry){let xi=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Ae=Math.min($.instanceCount,xi);At.renderInstances(De,Gt,Ae)}else At.render(De,Gt)};function jd(T,B,$,X){L!==null&&T.isNodeMaterial&&L.setObject(X,T),zt===!0&&se.setState(T,$,!1),T.transparent===!0&&T.side===ci&&T.forceSinglePass===!1?(T.side=mi,T.needsUpdate=!0,ja(T,B,X),T.side=Xs,T.needsUpdate=!0,ja(T,B,X),T.side=ci):ja(T,B,X)}this.compile=function(T,B,$=null){$===null&&($=T),L!==null&&L.renderStart(T,B,$),_=ne.get($),_.init(B),S.push(_),$.traverseVisible(function(Q){Q.isLight&&Q.layers.test(B.layers)&&(_.pushLight(Q),Q.castShadow&&_.pushShadow(Q))}),T!==$&&T.traverseVisible(function(Q){Q.isLight&&Q.layers.test(B.layers)&&(_.pushLight(Q),Q.castShadow&&_.pushShadow(Q))}),_.setupLights(),L!==null&&L.updateLights(_.state.lightsArray),Ki=this.localClippingEnabled,zt=se.init(this.clippingPlanes,Ki),zt===!0&&se.setGlobalState(this.clippingPlanes,B),L!==null&&de.render(_.state.shadowsArray,$,B);let X=new Set;return T.traverse(function(Q){if(!(Q.isMesh||Q.isPoints||Q.isLine||Q.isSprite))return;let ge=Q.material;if(ge)if(Array.isArray(ge))for(let Ee=0;Ee<ge.length;Ee++){let xe=ge[Ee];jd(xe,$,B,Q),X.add(xe)}else jd(ge,$,B,Q),X.add(ge)}),_=S.pop(),L!==null&&L.renderEnd(),X},this.compileAsync=function(T,B,$=null){let X=this.compile(T,B,$);return new Promise(Q=>{function ge(){if(X.forEach(function(Ee){let we=Be.get(Ee).currentProgram;(we===void 0||we.isReady())&&X.delete(Ee)}),X.size===0){Q(T);return}setTimeout(ge,10)}Bt.get("KHR_parallel_shader_compile")!==null?ge():setTimeout(ge,10)})};let Tu=null;function mg(T){Tu&&Tu(T)}function $d(){er.stop()}function ep(){er.start()}let er=new mm;er.setAnimationLoop(mg),typeof self<"u"&&er.setContext(self),this.setAnimationLoop=function(T){Tu=T,he.setAnimationLoop(T),T===null?er.stop():er.start()},he.addEventListener("sessionstart",$d),he.addEventListener("sessionend",ep),this.render=function(T,B){if(B!==void 0&&B.isCamera!==!0){Ue("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;L!==null&&L.renderStart(T,B);let $=he.enabled===!0&&he.isPresenting===!0,X=R!==null&&(Y===null||$)&&R.begin(A,Y);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),he.enabled===!0&&he.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(he.cameraAutoUpdate===!0&&he.updateCamera(B),B=he.getCamera()),T.isScene===!0&&T.onBeforeRender(A,T,B,Y),_=ne.get(T,S.length),_.init(B),_.state.textureUnits=qe.getTextureUnits(),S.push(_),Ot.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),B.isArrayCamera?Ut.setFromArrayCamera(B):Xe.setFromProjectionMatrix(Ot,an,B.reversedDepth),Ki=this.localClippingEnabled,zt=se.init(this.clippingPlanes,Ki),b=me.get(T,x.length),b.init(),x.push(b),this.info.render.frame++,he.enabled===!0&&he.isPresenting===!0){let Ee=A.xr.getDepthSensingMesh();Ee!==null&&Eu(Ee,B,-1/0,A.sortObjects)}Eu(T,B,0,A.sortObjects),b.finish(),L!==null&&L.updateLights(_.state.lightsArray),A.sortObjects===!0&&b.sort(Re,et),ji=he.enabled===!1||he.isPresenting===!1||he.hasDepthSensing()===!1,ji&&Te.addToRenderList(b,T),this.info.autoReset===!0&&this.info.reset(),zt===!0&&se.beginShadows();let Q=_.state.shadowsArray;if(de.render(Q,T,B),zt===!0&&se.endShadows(),(X&&R.hasRenderPass())===!1){let Ee=b.opaque,xe=b.transmissive;if(_.setupLights(),B.isArrayCamera){let we=B.cameras;if(xe.length>0)for(let Ne=0,ze=we.length;Ne<ze;Ne++){let tt=we[Ne];ip(Ee,xe,T,tt)}ji&&Te.render(T);for(let Ne=0,ze=we.length;Ne<ze;Ne++){let tt=we[Ne];tp(b,T,tt,tt.viewport)}}else xe.length>0&&ip(Ee,xe,T,B),ji&&Te.render(T),tp(b,T,B)}Y!==null&&V===0&&(qe.updateMultisampleRenderTarget(Y),qe.updateRenderTargetMipmap(Y)),X&&R.end(A),T.isScene===!0&&T.onAfterRender(A,T,B),ve.resetDefaultState(),W=-1,ee=null,S.pop(),S.length>0?(_=S[S.length-1],qe.setTextureUnits(_.state.textureUnits),zt===!0&&se.setGlobalState(A.clippingPlanes,_.state.camera)):_=null,x.pop(),x.length>0?b=x[x.length-1]:b=null,L!==null&&L.renderEnd()};function Eu(T,B,$,X){if(T.visible===!1)return;if(T.layers.test(B.layers)){if(T.isGroup)$=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(B);else if(T.isLight)_.pushLight(T),T.castShadow&&_.pushShadow(T);else if(T.isSprite){let Ee=B.isArrayCamera?Ut:Xe;if(!T.frustumCulled||T.intersectsFrustum(Ee)){X&&di.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Ot);let xe=le.update(T),we=T.material;we.visible&&b.push(T,xe,we,$,di.z,null,B)}}else if(T.isMesh||T.isLine||T.isPoints){let Ee=B.isArrayCamera?Ut:Xe;if(!T.frustumCulled||T.intersectsFrustum(Ee)){let xe=le.update(T),we=T.material;if(X&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),di.copy(T.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),di.copy(xe.boundingSphere.center)),di.applyMatrix4(T.matrixWorld).applyMatrix4(Ot)),Array.isArray(we)){let Ne=xe.groups;for(let ze=0,tt=Ne.length;ze<tt;ze++){let De=Ne[ze],je=we[De.materialIndex];je&&je.visible&&b.push(T,xe,je,$,di.z,De,B)}}else we.visible&&b.push(T,xe,we,$,di.z,null,B)}}}let ge=T.children;for(let Ee=0,xe=ge.length;Ee<xe;Ee++)Eu(ge[Ee],B,$,X)}function tp(T,B,$,X){let{opaque:Q,transmissive:ge,transparent:Ee}=T;_.setupLightsView($),zt===!0&&se.setGlobalState(A.clippingPlanes,$),X&&pe.viewport(Z.copy(X)),Q.length>0&&El(Q,B,$),ge.length>0&&El(ge,B,$),Ee.length>0&&El(Ee,B,$),pe.buffers.depth.setTest(!0),pe.buffers.depth.setMask(!0),pe.buffers.color.setMask(!0),pe.setPolygonOffset(!1)}function ip(T,B,$,X){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(_.state.transmissionRenderTarget[X.id]===void 0){let De=Bt.has("EXT_color_buffer_half_float")||Bt.has("EXT_color_buffer_float");_.state.transmissionRenderTarget[X.id]=new at(1,1,{generateMipmaps:!0,type:De?Pt:Ui,minFilter:Ms,samples:Math.max(4,kt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:$e.workingColorSpace})}let ge=_.state.transmissionRenderTarget[X.id],Ee=X.viewport||Z;ge.setSize(Ee.z*A.transmissionResolutionScale,Ee.w*A.transmissionResolutionScale);let xe=A.getRenderTarget(),we=A.getActiveCubeFace(),Ne=A.getActiveMipmapLevel();A.setRenderTarget(ge),A.getClearColor(D),k=A.getClearAlpha(),k<1&&A.setClearColor(16777215,.5),A.clear(),ji&&Te.render($);let ze=A.toneMapping;A.toneMapping=Hn;let tt=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),_.setupLightsView(X),zt===!0&&se.setGlobalState(A.clippingPlanes,X),El(T,$,X),qe.updateMultisampleRenderTarget(ge),qe.updateRenderTargetMipmap(ge),Bt.has("WEBGL_multisampled_render_to_texture")===!1){let De=!1;for(let je=0,Gt=B.length;je<Gt;je++){let Rt=B[je],{object:At,geometry:xi,material:Ae,group:Ei}=Rt;if(Ae.side===ci&&At.layers.test(X.layers)){let mt=Ae.side;Ae.side=mi,Ae.needsUpdate=!0,np(At,$,X,xi,Ae,Ei),Ae.side=mt,Ae.needsUpdate=!0,De=!0}}De===!0&&(qe.updateMultisampleRenderTarget(ge),qe.updateRenderTargetMipmap(ge))}A.setRenderTarget(xe,we,Ne),A.setClearColor(D,k),tt!==void 0&&(X.viewport=tt),A.toneMapping=ze}function El(T,B,$){let X=B.isScene===!0?B.overrideMaterial:null;for(let Q=0,ge=T.length;Q<ge;Q++){let Ee=T[Q],{object:xe,geometry:we,group:Ne}=Ee,ze=Ee.material;ze.allowOverride===!0&&X!==null&&(ze=X),xe.layers.test($.layers)&&np(xe,B,$,we,ze,Ne)}}function np(T,B,$,X,Q,ge){L!==null&&Q.isNodeMaterial&&L.setObject(T,Q),T.onBeforeRender(A,B,$,X,Q,ge),T.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),Q.onBeforeRender(A,B,$,X,T,ge),Q.transparent===!0&&Q.side===ci&&Q.forceSinglePass===!1?(Q.side=mi,Q.needsUpdate=!0,A.renderBufferDirect($,B,X,Q,T,ge),Q.side=Xs,Q.needsUpdate=!0,A.renderBufferDirect($,B,X,Q,T,ge),Q.side=ci):A.renderBufferDirect($,B,X,Q,T,ge),T.onAfterRender(A,B,$,X,Q,ge)}function sp(T){let B=0;for(let $ of T)$.texture!==null&&B++;return B}function ja(T,B,$){B.isScene!==!0&&(B=zi);let X=Be.get(T),Q=_.state.lights,ge=_.state.shadowsArray,Ee=Q.state.version,xe=ae.getParameters(T,Q.state,ge,B,$,_.state.lightProbeGridArray),we=ae.getProgramCacheKey(xe),Ne=X.programs;X.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?B.environment:null,X.fog=B.fog;let ze=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;X.envMap=C.get(T.envMap||X.environment,ze),X.envMapRotation=X.environment!==null&&T.envMap===null?B.environmentRotation:T.envMapRotation,Ne===void 0&&(T.addEventListener("dispose",Ye),Ne=new Map,X.programs=Ne,X.programVariants=new Map);let tt=Ne.get(we);if(tt!==void 0){if(X.currentProgram===tt&&X.lightsStateVersion===Ee)return ap(T,xe),tt}else xe.uniforms=ae.getUniforms(T),L!==null&&T.isNodeMaterial&&L.build(T,$,xe),T.onBeforeCompile(xe,A),tt=ae.acquireProgram(xe,we),Ne.set(we,tt),X.uniforms=xe.uniforms;let De=X.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(De.clippingPlanes=se.uniform),ap(T,xe),X.needsLights=yg(T),X.lightsStateVersion=Ee,X.needsLights&&(De.ambientLightColor.value=Q.state.ambient,De.sunLights.value=Q.state.sun,De.sunLightShadows.value=Q.state.sunShadow,De.directionalLights.value=Q.state.directional,De.directionalLightShadows.value=Q.state.directionalShadow,De.spotLights.value=Q.state.spot,De.spotLightShadows.value=Q.state.spotShadow,De.rectAreaLights.value=Q.state.rectArea,De.ltc_1.value=Q.state.rectAreaLTC1,De.ltc_2.value=Q.state.rectAreaLTC2,De.pointLights.value=Q.state.point,De.pointLightShadows.value=Q.state.pointShadow,De.hemisphereLights.value=Q.state.hemi,De.sunShadowMatrix.value=Q.state.sunShadowMatrix,De.sunShadowCascade.value=Q.state.sunShadowCascade,De.directionalShadowMatrix.value=Q.state.directionalShadowMatrix,De.spotLightMatrix.value=Q.state.spotLightMatrix,De.spotLightMap.value=Q.state.spotLightMap,De.pointShadowMatrix.value=Q.state.pointShadowMatrix),X.numLightProbeGrids=sp(_.state.lightProbeGridArray),X.currentProgram=tt,X.uniformsList=null,tt}function gg(T,B,$,X,Q){let ge=Be.get(T),Ee=ge.currentProgram.id+","+X+","+Q,xe=ge.programVariants.get(Ee);return xe===void 0?(xe=ja(T,B,$),ge.programVariants.set(Ee,xe)):(ge.currentProgram=xe,ge.uniformsList=null,ge.outputColorSpace=X,ge.toneMapping=Q),xe}function rp(T){if(T.uniformsList===null){let B=T.currentProgram.getUniforms();T.uniformsList=Ea.seqWithValue(B.seq,T.uniforms)}return T.uniformsList}function ap(T,B){let $=Be.get(T);$.outputColorSpace=B.outputColorSpace,$.batching=B.batching,$.batchingColor=B.batchingColor,$.instancing=B.instancing,$.instancingColor=B.instancingColor,$.instancingMorph=B.instancingMorph,$.skinning=B.skinning,$.morphTargets=B.morphTargets,$.morphNormals=B.morphNormals,$.morphColors=B.morphColors,$.morphTargetsCount=B.morphTargetsCount,$.numClippingPlanes=B.numClippingPlanes,$.numIntersection=B.numClipIntersection,$.vertexAlphas=B.vertexAlphas,$.vertexTangents=B.vertexTangents,$.toneMapping=B.toneMapping}function xg(T,B,$,X,Q){B.isScene!==!0&&(B=zi),qe.resetTextureUnits();let ge=B.fog,Ee=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?B.environment:null,xe=Y===null?A.outputColorSpace:Y.isXRRenderTarget===!0?Y.texture.colorSpace:$e.workingColorSpace,we=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,Ne=C.get(X.envMap||Ee,we),ze=X.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,tt=!!$.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),De=!!$.morphAttributes.position,je=!!$.morphAttributes.normal,Gt=!!$.morphAttributes.color,Rt=Hn;X.toneMapped&&(Y===null||Y.isXRRenderTarget===!0)&&(Rt=A.toneMapping);let At=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,xi=At!==void 0?At.length:0,Ae=Be.get(X),Ei=_.state.lights;if(zt===!0&&(Ki===!0||T!==ee)){let Lt=T===ee&&X.id===W;se.setState(X,T,Lt)}let mt=!1,tr=!1;X.version===Ae.__version?Ae.needsLights&&Ae.lightsStateVersion!==Ei.state.version||Q.isBatchedMesh&&Ae.batching===!1||!Q.isBatchedMesh&&Ae.batching===!0||Q.isBatchedMesh&&Ae.batchingColor===!0&&Q._colorsTexture===null||Q.isBatchedMesh&&Ae.batchingColor===!1&&Q._colorsTexture!==null||Q.isInstancedMesh&&Ae.instancing===!1||!Q.isInstancedMesh&&Ae.instancing===!0||Q.isSkinnedMesh&&Ae.skinning===!1||!Q.isSkinnedMesh&&Ae.skinning===!0||Q.isInstancedMesh&&Ae.instancingColor===!0&&Q.instanceColor===null||Q.isInstancedMesh&&Ae.instancingColor===!1&&Q.instanceColor!==null||Q.isInstancedMesh&&Ae.instancingMorph===!0&&Q.morphTexture===null||Q.isInstancedMesh&&Ae.instancingMorph===!1&&Q.morphTexture!==null||Ae.envMap!==Ne||X.fog===!0&&Ae.fog!==ge||Ae.numClippingPlanes!==void 0&&(Ae.numClippingPlanes!==se.numPlanes||Ae.numIntersection!==se.numIntersection)||Ae.vertexAlphas!==ze||Ae.vertexTangents!==tt||Ae.morphTargets!==De||Ae.morphNormals!==je||Ae.morphColors!==Gt||Ae.morphTargetsCount!==xi||Ae.numLightProbeGrids!==sp(_.state.lightProbeGridArray)?mt=!0:(Ae.outputColorSpace!==xe||Ae.toneMapping!==Rt)&&(tr=!0):(mt=!0,Ae.__version=X.version);let vi=Ae.currentProgram;(mt===!0||tr===!0)&&(vi=tr===!0?gg(X,B,Q,xe,Rt):ja(X,B,Q),L&&X.isNodeMaterial&&L.onUpdateProgram(X,vi,Ae));let Al=!1,Rs=!1,ir=!1,ct=vi.getUniforms(),si=Ae.uniforms;if(pe.useProgram(vi.program)&&(Al=!0,Rs=!0,ir=!0),X.id!==W&&(W=X.id,Rs=!0),Al||ee!==T){pe.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),ct.setValue(z,"projectionMatrix",T.projectionMatrix),ct.setValue(z,"viewMatrix",T.matrixWorldInverse);let Jt=ct.map.cameraPosition;Jt!==void 0&&Jt.setValue(z,mn.setFromMatrixPosition(T.matrixWorld)),kt.logarithmicDepthBuffer&&ct.setValue(z,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&ct.setValue(z,"isOrthographic",T.isOrthographicCamera===!0),ee!==T&&(ee=T,Rs=!0,ir=!0)}if(Ae.needsLights&&(Ei.state.sunShadowMap.length>0&&ct.setValue(z,"sunShadowMap",Ei.state.sunShadowMap,qe),Ei.state.directionalShadowMap.length>0&&ct.setValue(z,"directionalShadowMap",Ei.state.directionalShadowMap,qe),Ei.state.spotShadowMap.length>0&&ct.setValue(z,"spotShadowMap",Ei.state.spotShadowMap,qe),Ei.state.pointShadowMap.length>0&&ct.setValue(z,"pointShadowMap",Ei.state.pointShadowMap,qe)),Q.isSkinnedMesh){ct.setOptional(z,Q,"bindMatrix"),ct.setOptional(z,Q,"bindMatrixInverse");let Lt=Q.skeleton;Lt&&(Lt.boneTexture===null&&Lt.computeBoneTexture(),ct.setValue(z,"boneTexture",Lt.boneTexture,qe))}Q.isBatchedMesh&&(ct.setOptional(z,Q,"batchingTexture"),ct.setValue(z,"batchingTexture",Q._matricesTexture,qe),ct.setOptional(z,Q,"batchingIdTexture"),ct.setValue(z,"batchingIdTexture",Q._indirectTexture,qe),ct.setOptional(z,Q,"batchingColorTexture"),Q._colorsTexture!==null&&ct.setValue(z,"batchingColorTexture",Q._colorsTexture,qe));let xn=$.morphAttributes;if((xn.position!==void 0||xn.normal!==void 0||xn.color!==void 0)&&F.update(Q,$,vi),(Rs||Ae.receiveShadow!==Q.receiveShadow)&&(Ae.receiveShadow=Q.receiveShadow,ct.setValue(z,"receiveShadow",Q.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&B.environment!==null&&(si.envMapIntensity.value=B.environmentIntensity),si.dfgLUT!==void 0&&(si.dfgLUT.value=ly()),Rs){if(ct.setValue(z,"toneMappingExposure",A.toneMappingExposure),Ae.needsLights&&vg(si,ir),ge&&X.fog===!0&&fe.refreshFogUniforms(si,ge),fe.refreshMaterialUniforms(si,X,re,oe,_.state.transmissionRenderTarget[T.id]),Ae.needsLights&&Ae.numLightProbeGrids>0){let Lt=M,Jt=0;for(let Pn of _.state.lightProbeGridArray)Pn.texture!==null&&(Lt.textures[Jt]=Pn.texture,Lt.min[Jt]=Pn.boundingBox.min,Lt.max[Jt]=Pn.boundingBox.max,Lt.resolution[Jt]=Pn.resolution,Lt.intensity[Jt]=Pn.intensity,Jt++);for(let Pn in Lt)Lt[Pn].length=Jt;si.probesSH.value=Lt.textures,si.probesMin.value=Lt.min,si.probesMax.value=Lt.max,si.probesResolution.value=Lt.resolution,si.probesIntensity.value=Lt.intensity}Ea.upload(z,rp(Ae),si,qe)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Ea.upload(z,rp(Ae),si,qe),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&ct.setValue(z,"center",Q.center),ct.setValue(z,"modelViewMatrix",Q.modelViewMatrix),ct.setValue(z,"normalMatrix",Q.normalMatrix),ct.setValue(z,"modelMatrix",Q.matrixWorld),X.uniformsGroups!==void 0){let Lt=X.uniformsGroups;for(let Jt=0,Pn=Lt.length;Jt<Pn;Jt++){let lp=Lt[Jt];Me.update(lp,vi),Me.bind(lp,vi)}}return vi}function vg(T,B){T.ambientLightColor.needsUpdate=B,T.sunLights.needsUpdate=B,T.sunLightShadows.needsUpdate=B,T.directionalLights.needsUpdate=B,T.directionalLightShadows.needsUpdate=B,T.pointLights.needsUpdate=B,T.pointLightShadows.needsUpdate=B,T.spotLights.needsUpdate=B,T.spotLightShadows.needsUpdate=B,T.rectAreaLights.needsUpdate=B,T.hemisphereLights.needsUpdate=B}function yg(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return Y},this.setRenderTargetTextures=function(T,B,$){let X=Be.get(T);X.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Be.get(T.texture).__webglTexture=B,Be.get(T.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:$,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,B){let $=Be.get(T);$.__webglFramebuffer=B,$.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(T,B=0,$=0){Y=T,j=B,V=$;let X=null,Q=!1,ge=!1;if(T){let xe=Be.get(T);if(xe.__useDefaultFramebuffer!==void 0){pe.bindFramebuffer(z.FRAMEBUFFER,xe.__webglFramebuffer),Z.copy(T.viewport),H.copy(T.scissor),te=T.scissorTest,pe.viewport(Z),pe.scissor(H),pe.setScissorTest(te),W=-1;return}else if(xe.__webglFramebuffer===void 0)qe.setupRenderTarget(T);else if(xe.__hasExternalTextures)qe.rebindTextures(T,Be.get(T.texture).__webglTexture,Be.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let ze=T.depthTexture;if(xe.__boundDepthTexture!==ze){if(ze!==null&&Be.has(ze)&&(T.width!==ze.image.width||T.height!==ze.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");qe.setupDepthRenderbuffer(T)}}let we=T.texture;(we.isData3DTexture||we.isDataArrayTexture||we.isCompressedArrayTexture)&&(ge=!0);let Ne=Be.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Ne[B])?X=Ne[B][$]:X=Ne[B],Q=!0):T.samples>0&&qe.useMultisampledRTT(T)===!1?X=Be.get(T).__webglMultisampledFramebuffer:Array.isArray(Ne)?X=Ne[$]:X=Ne,Z.copy(T.viewport),H.copy(T.scissor),te=T.scissorTest}else Z.copy(Ce).multiplyScalar(re).round(),H.copy(Ke).multiplyScalar(re).round(),te=ft;if($!==0&&(X=I),pe.bindFramebuffer(z.FRAMEBUFFER,X)&&pe.drawBuffers(T,X),pe.viewport(Z),pe.scissor(H),pe.setScissorTest(te),Q){let xe=Be.get(T.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+B,xe.__webglTexture,$)}else if(ge){let xe=B;for(let we=0;we<T.textures.length;we++){let Ne=Be.get(T.textures[we]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+we,Ne.__webglTexture,$,xe)}}else if(T!==null&&$!==0){let xe=Be.get(T.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,xe.__webglTexture,$)}W=-1};function op(T){let B=Be.get(T);return(B.__readFormat!==T.format||B.__readType!==T.type)&&(B.__readFormat=T.format,B.__readType=T.type,B.__formatReadable=kt.textureFormatReadable(T.format),B.__typeReadable=kt.textureTypeReadable(T.type)),B}this.readRenderTargetPixels=function(T,B,$,X,Q,ge,Ee,xe=0){if(!(T&&T.isWebGLRenderTarget)){Ue("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let we=Be.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Ee!==void 0&&(we=we[Ee]),Array.isArray(we)&&(we=we[0]),we){let Ne=pe.getBoundFramebuffer(z.READ_FRAMEBUFFER);pe.bindFramebuffer(z.READ_FRAMEBUFFER,we);try{let ze=T.textures[xe],tt=ze.format,De=ze.type;T.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+xe);let je=op(ze);if(je.__formatReadable===!1){Ue("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(je.__typeReadable===!1){Ue("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=T.width-X&&$>=0&&$<=T.height-Q&&z.readPixels(B,$,X,Q,ue.convert(tt),ue.convert(De),ge)}finally{pe.bindFramebuffer(z.READ_FRAMEBUFFER,Ne)}}},this.readRenderTargetPixelsAsync=async function(T,B,$,X,Q,ge,Ee,xe=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let we=Be.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Ee!==void 0&&(we=we[Ee]),Array.isArray(we)&&(we=we[0]),we)if(B>=0&&B<=T.width-X&&$>=0&&$<=T.height-Q){let Ne=pe.getBoundFramebuffer(z.READ_FRAMEBUFFER);pe.bindFramebuffer(z.READ_FRAMEBUFFER,we);let ze=T.textures[xe],tt=ze.format,De=ze.type;T.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+xe);let je=op(ze);if(je.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(je.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Gt=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,Gt),z.bufferData(z.PIXEL_PACK_BUFFER,ge.byteLength,z.STREAM_READ),z.readPixels(B,$,X,Q,ue.convert(tt),ue.convert(De),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),pe.bindFramebuffer(z.READ_FRAMEBUFFER,Ne);let Rt=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await z0(z,Rt,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,Gt),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,ge),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(Gt),z.deleteSync(Rt),ge}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,B=null,$=0){let X=Math.pow(2,-$),Q=Math.floor(T.image.width*X),ge=Math.floor(T.image.height*X),Ee=B!==null?B.x:0,xe=B!==null?B.y:0;qe.setTexture2D(T,0),pe.activeTexture(z.TEXTURE0),z.copyTexSubImage2D(z.TEXTURE_2D,$,0,0,Ee,xe,Q,ge),pe.unbindTexture()},this.copyTextureToTexture=function(T,B,$=null,X=null,Q=0,ge=0){let Ee,xe,we,Ne,ze,tt,De,je,Gt,Rt=T.isCompressedTexture?T.mipmaps[ge]:T.image;if($!==null)Ee=$.max.x-$.min.x,xe=$.max.y-$.min.y,we=$.isBox3?$.max.z-$.min.z:1,Ne=$.min.x,ze=$.min.y,tt=$.isBox3?$.min.z:0;else{let ct=Math.pow(2,-Q);Ee=Math.floor(T.width*ct),xe=Math.floor(T.height*ct),T.isDataArrayTexture?we=Rt.depth:T.isData3DTexture?we=Math.floor(Rt.depth*ct):we=1,Ne=0,ze=0,tt=0}X!==null?(De=X.x,je=X.y,Gt=X.z):(De=0,je=0,Gt=0);let At=ue.convert(B.format),xi=ue.convert(B.type),Ae;B.isData3DTexture?(qe.setTexture3D(B,0),Ae=z.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(qe.setTexture2DArray(B,0),Ae=z.TEXTURE_2D_ARRAY):(qe.setTexture2D(B,0),Ae=z.TEXTURE_2D),pe.activeTexture(z.TEXTURE0),pe.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,B.flipY),pe.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),pe.pixelStorei(z.UNPACK_ALIGNMENT,B.unpackAlignment);let Ei=pe.getParameter(z.UNPACK_ROW_LENGTH),mt=pe.getParameter(z.UNPACK_IMAGE_HEIGHT),tr=pe.getParameter(z.UNPACK_SKIP_PIXELS),vi=pe.getParameter(z.UNPACK_SKIP_ROWS),Al=pe.getParameter(z.UNPACK_SKIP_IMAGES);pe.pixelStorei(z.UNPACK_ROW_LENGTH,Rt.width),pe.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Rt.height),pe.pixelStorei(z.UNPACK_SKIP_PIXELS,Ne),pe.pixelStorei(z.UNPACK_SKIP_ROWS,ze),pe.pixelStorei(z.UNPACK_SKIP_IMAGES,tt);let Rs=T.isDataArrayTexture||T.isData3DTexture,ir=B.isDataArrayTexture||B.isData3DTexture;if(T.isDepthTexture){let ct=Be.get(T),si=Be.get(B),xn=Be.get(ct.__renderTarget),Lt=Be.get(si.__renderTarget);pe.bindFramebuffer(z.READ_FRAMEBUFFER,xn.__webglFramebuffer),pe.bindFramebuffer(z.DRAW_FRAMEBUFFER,Lt.__webglFramebuffer);for(let Jt=0;Jt<we;Jt++)Rs&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Be.get(T).__webglTexture,Q,tt+Jt),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Be.get(B).__webglTexture,ge,Gt+Jt)),z.blitFramebuffer(Ne,ze,Ne+Ee,ze+xe,De,je,De+Ee,je+xe,z.DEPTH_BUFFER_BIT,z.NEAREST);pe.bindFramebuffer(z.READ_FRAMEBUFFER,null),pe.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(Q!==0||T.isRenderTargetTexture||Be.has(T)){let ct=Be.get(T),si=Be.get(B);pe.bindFramebuffer(z.READ_FRAMEBUFFER,U),pe.bindFramebuffer(z.DRAW_FRAMEBUFFER,G);for(let xn=0;xn<we;xn++)Rs?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,ct.__webglTexture,Q,tt+xn):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,ct.__webglTexture,Q),ir?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,si.__webglTexture,ge,Gt+xn):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,si.__webglTexture,ge),Q!==0?z.blitFramebuffer(Ne,ze,Ne+Ee,ze+xe,De,je,De+Ee,je+xe,z.COLOR_BUFFER_BIT,z.NEAREST):ir?z.copyTexSubImage3D(Ae,ge,De,je,Gt+xn,Ne,ze,Ee,xe):z.copyTexSubImage2D(Ae,ge,De,je,Ne,ze,Ee,xe);pe.bindFramebuffer(z.READ_FRAMEBUFFER,null),pe.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else ir?T.isDataTexture||T.isData3DTexture?z.texSubImage3D(Ae,ge,De,je,Gt,Ee,xe,we,At,xi,Rt.data):B.isCompressedArrayTexture?z.compressedTexSubImage3D(Ae,ge,De,je,Gt,Rt.width,Rt.height,we,At,Rt.data):z.texSubImage3D(Ae,ge,De,je,Gt,Ee,xe,we,At,xi,Rt):T.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,ge,De,je,Ee,xe,At,xi,Rt.data):T.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,ge,De,je,Rt.width,Rt.height,At,Rt.data):z.texSubImage2D(z.TEXTURE_2D,ge,De,je,Ee,xe,At,xi,Rt);pe.pixelStorei(z.UNPACK_ROW_LENGTH,Ei),pe.pixelStorei(z.UNPACK_IMAGE_HEIGHT,mt),pe.pixelStorei(z.UNPACK_SKIP_PIXELS,tr),pe.pixelStorei(z.UNPACK_SKIP_ROWS,vi),pe.pixelStorei(z.UNPACK_SKIP_IMAGES,Al),ge===0&&B.generateMipmaps===!0&&B.mipmapsAutoUpdate===!0&&z.generateMipmap(Ae),pe.unbindTexture()},this.initRenderTarget=function(T){Be.get(T).__webglFramebuffer===void 0&&qe.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?qe.setTextureCube(T,0):T.isData3DTexture?qe.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?qe.setTexture2DArray(T,0):qe.setTexture2D(T,0),pe.unbindTexture()},this.resetState=function(){j=0,V=0,Y=null,pe.reset(),ve.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return an}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=$e._getDrawingBufferColorSpace(e),t.unpackColorSpace=$e._getUnpackColorSpace()}};var Ca={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var Qi=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},cy=new gs(-1,1,1,-1,0,1),_d=class extends Dt{constructor(){super(),this.setAttribute("position",new Ct([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Ct([0,2,0,0,2,0],2))}},hy=new _d,Zs=class{constructor(e){this._mesh=new gt(hy,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,cy)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Da=class extends Qi{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof ot?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=bs.clone(e.uniforms),this.material=new ot({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Zs(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var fl=class extends Qi{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let s=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},jh=class extends Qi{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var $h=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new Se);this._width=n.width,this._height=n.height,t=new at(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Pt}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Da(Ca),this.copyPass.material.blending=vs,this.timer=new Qo}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let a=this.passes[s];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),a.needsSwap){if(n){let o=this.renderer.getContext(),c=this.renderer.state.buffers.stencil;c.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),c.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}fl!==void 0&&(a instanceof fl?n=!0:a instanceof jh&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new Se);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Am={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Pe(0)},defaultOpacity:{value:0}},vertexShader:`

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

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var Pa=class i extends Qi{constructor(e,t=1,n,s){super(),this.strength=t,this.radius=n,this.threshold=s,this.resolution=e!==void 0?new Se(e.x,e.y):new Se(256,256),this.clearColor=new Pe(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new at(r,a,{type:Pt,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let m=new at(r,a,{type:Pt,depthBuffer:!1});m.texture.name="UnrealBloomPass.h"+h,m.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(m);let f=new at(r,a,{type:Pt,depthBuffer:!1});f.texture.name="UnrealBloomPass.v"+h,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),r=Math.round(r/2),a=Math.round(a/2)}let o=Am;this.highPassUniforms=bs.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new ot({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let c=[6,10,14,18,22];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(c[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new Se(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let l=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=l,this.bloomTintColors=[new O(1,1,1),new O(1,1,1),new O(1,1,1),new O(1,1,1),new O(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=bs.clone(Ca.uniforms),this.blendMaterial=new ot({uniforms:this.copyUniforms,vertexShader:Ca.vertexShader,fragmentShader:Ca.fragmentShader,premultipliedAlpha:!0,blending:yr,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Pe,this._oldClearAlpha=1,this._basic=new zs,this._fsQuad=new Zs(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new Se(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(e,t,n,s,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let o=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this._fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[c].uniforms.direction.value=i.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[c]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=i.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[c]),e.clear(),this._fsQuad.render(e),o=this.renderTargetsVertical[c];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=a}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let a=0;a<e;a++)t.push(.39894*Math.exp(-.5*a*a/(n*n))/n);let s=[],r=[];for(let a=1;a<e;a+=2){let o=t[a],c=a+1<e?t[a+1]:0,l=o+c;s.push((a*o+(a+1)*c)/l),r.push(l)}return new ot({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new Se(.5,.5)},direction:{value:new Se(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:s},gaussianWeights:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new ot({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Pa.BlurDirectionX=new Se(1,0);Pa.BlurDirectionY=new Se(0,1);var dl={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var eu=class extends Qi{constructor(){super(),this.isOutputPass=!0,this.uniforms=bs.clone(dl.uniforms),this.material=new Ma({name:dl.name,uniforms:this.uniforms,vertexShader:dl.vertexShader,fragmentShader:dl.fragmentShader}),this._fsQuad=new Zs(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},$e.getTransfer(this._outputColorSpace)===dt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Yo?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Zo?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Jo?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===_r?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===jo?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===$o?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Ko&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};function Wt(i){return i&&i.__esModule?i.default:i}var Sd=class extends Dt{constructor(){super();hp(this,"boundingSphere",new on);this.setAttribute("position",new ht(new Float32Array([-1,-1,3,-1,-1,3]),2)),this.setAttribute("uv",new ht(new Float32Array([0,0,2,0,0,2]),2))}computeBoundingSphere(){}},uy=new Sd,fy=new gs,Ss=class{constructor(e){this._mesh=new gt(uy,e),this._mesh.frustumCulled=!1}render(e){e.render(this._mesh,fy)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}dispose(){this._mesh.material.dispose(),this._mesh.geometry.dispose()}},Ia=6,dy=4,py={uniforms:{sceneDepth:{value:null},levels:{value:[]},baseSize:{value:new Se}},depthWrite:!1,depthTest:!1,vertexShader:`
    void main() {
        gl_Position = vec4(position, 1.0);
    }`,fragmentShader:`
    #define DEPTH_MIP_LEVELS ${Ia}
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
    }`},wd=class{constructor(){this.levels=Array.from({length:Ia},()=>new bt),this.baseSize=new Se,this.target=null,this.quad=new Ss(new ot(py))}resize(e,t){if(e=Math.max(1,Math.floor(e)),t=Math.max(1,Math.floor(t)),this.target&&this.baseSize.x===e&&this.baseSize.y===t)return;this.baseSize.set(e,t);let n=e,s=t,r=0;for(let c=0;c<Ia;c++)n=Math.max(1,n>>1),s=Math.max(1,s>>1),c===0?this.levels[c].set(0,0,n,s):(this.levels[c].set(r,this.levels[0].w,n,s),r+=n);let a=Math.max(this.levels[0].z,r),o=this.levels[0].w+(Ia>1?this.levels[1].w:0);this.target?.dispose(),this.target=new at(a,o,{type:bi,format:br,minFilter:st,magFilter:st,depthBuffer:!1,generateMipmaps:!1})}update(e,t,n,s){this.resize(n,s);let r=this.quad.material.uniforms;r.sceneDepth.value=t,r.levels.value=this.levels,r.baseSize.value=this.baseSize,e.setRenderTarget(this.target),this.quad.render(e)}releaseTarget(){this.target?.dispose(),this.target=null}dispose(){this.releaseTarget(),this.quad.dispose()}},my={uniforms:{sceneDiffuse:{value:null},sceneDepth:{value:null},sceneNormal:{value:null},projMat:{value:new Le},viewMat:{value:new Le},projViewMat:{value:new Le},projectionMatrixInv:{value:new Le},viewMatrixInv:{value:new Le},cameraPos:{value:new O},resolution:{value:new Se},biasAdjustment:{value:new Se},time:{value:0},samples:{value:[]},bluenoise:{value:null},distanceFalloff:{value:1},radius:{value:5},near:{value:.1},far:{value:1e3},ortho:{value:!1},screenSpaceRadius:{value:!1},frame:{value:0},depthMipAtlas:{value:null},depthMipLevels:{value:[]}},depthWrite:!1,depthTest:!1,vertexShader:`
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
uniform vec4 depthMipLevels[${Ia}];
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
            floor(0.5 * log2(max(dot(screenDelta, screenDelta), 1.0))) - ${dy}.0,
            0.0,
            ${Ia}.0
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
}`},gy={uniforms:{sceneDiffuse:{value:null},sceneDepth:{value:null},tDiffuse:{value:null},transparencyDWFalse:{value:null},transparencyDWTrue:{value:null},transparencyDWTrueDepth:{value:null},transparencyAware:{value:!1},projMat:{value:new Le},viewMat:{value:new Le},projectionMatrixInv:{value:new Le},resolution:{value:new Se},color:{value:new O(0,0,0)},blueNoise:{value:null},downsampledDepth:{value:null},time:{value:0},intensity:{value:5},renderMode:{value:0},gammaCorrection:{value:!1},ortho:{value:!1},near:{value:.1},far:{value:1e3},screenSpaceRadius:{value:!1},radius:{value:0},distanceFalloff:{value:1},fog:{value:!1},fogExp:{value:!1},fogDensity:{value:0},fogNear:{value:1/0},fogFar:{value:1/0},colorMultiply:{value:!0},aoTones:{value:0}},depthWrite:!1,depthTest:!1,vertexShader:`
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
    `},xy={uniforms:{sceneDiffuse:{value:null},sceneDepth:{value:null},tDiffuse:{value:null},projMat:{value:new Le},viewMat:{value:new Le},projectionMatrixInv:{value:new Le},viewMatrixInv:{value:new Le},cameraPos:{value:new O},resolution:{value:new Se},time:{value:0},r:{value:5},blueNoise:{value:null},radius:{value:12},worldRadius:{value:5},index:{value:0},poissonDisk:{value:[]},distanceFalloff:{value:1},near:{value:.1},far:{value:1e3},screenSpaceRadius:{value:!1}},depthWrite:!1,depthTest:!1,vertexShader:`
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
    `},Nm={};Nm=JSON.parse('{"architecture":"attention-v3-pilot","attention":"softmax","dynamicQueries":true,"formatVersion":5,"globalBias":[0.43783164,0.390473098,-0.366750836,0.457545847,1.24783957,0.00699784793],"globalFeatureInverseStandardDeviation":[10.7762499,1.88629949,1.64968634,3.29934478,3.21772695,4.03633451],"globalFeatureMean":[0.919787943,-0.511195958,0.0420053862,-0.00501916651,0.605369925,0.619415224],"globalWeights":[-0.498237908,0.00670673652,0.00152060343,0.00128561188,0.00402788538,0.00678816251,-0.0771772712,-0.0279826578,0.0977897272,0.00205942709,-0.0353725255,-0.182206243,0.190576792,-0.0336237699,-0.00070780341,0.0742666349,0.173491925,0.145801112,-0.329374939,-0.0119222291,-0.0662056282,0.0013825919,0.00677041663,0.0263287611,0.0992663652,0.0201859679,0.0383115783,-0.000026359543,-0.00154593715,-0.0176638458,0.0704428256,0.0043666712,0.0124633005,-0.0001957161,0.0172951035,0.0125593673],"headBias":[-0.18811132,0.0948965773,-0.150786236,-0.428572297,-0.00361282472,-0.0960760415],"headWeights":[-0.349779695,-0.677614272,-3.78093934,1.48417652,1.78316295,0.60994488,-0.288706988,0.444337457,-3.04828668,0.999919236,0.297454536,2.67425728,1.08167505,-0.211544037,1.94777036,-2.04720473,-1.61533034,-1.81531906,-0.268871456,-1.20682883,0.586696744,0.227941558,1.23713028,-0.84190625,0.180674821,0.381884187,0.599859357,0.418890119,-0.745973527,0.140275851,0.912337899,-0.469980091,-1.29117024,-0.33387661,-0.44176051,-0.569980681,-0.0321310423,-0.940412164,1.12141001,0.311931401,-0.0938786566,-0.372619629,-0.846192956,1.06840897,0.411292642,-0.28959462,0.549422562,0.665704966,-1.43473649,-0.926213086,-3.85320234,2.13647246,4.16946936,2.28430319,0.588012576,0.62458235,0.94133085,-0.169601411,0.492336214,-0.474020123,1.69022059,-0.638055801,-1.68348992,-1.15128028,-2.47793055,-1.34734607,0.529119134,-1.73358035,0.523224115,-0.403759301,3.13058639,0.303418279,-0.56067276,-1.78167748,-2.9246037,1.78488731,2.90296459,0.368824869,0.331644475,0.83219707,-0.573884368,-0.00551610626,-0.354529232,1.12002647,0.302889019,0.321854949,-2.37430382,-0.667644799,-1.48869014,-0.385823399,0.0377837978,-1.04985082,1.54539227,0.000523873721,2.00845528,-0.349108458,-0.870733619,-0.272413194,-1.36521316,1.2990303,1.95638001,-0.188038722,2.37597728,-0.85083878,4.10536909,-2.24729896,-2.61444163,-2.2991221,0.985709906,-0.822150469,1.76610732,0.471102774,-0.672168076,2.13004088,-2.19398046,1.77379632,-2.80547023,0.770871639,0.179960966,0.744262457,-0.174077839,-2.23472333,-0.768576086,1.2851423,0.0923231766,3.01212621,-3.76283717,0.036338076,-1.36663747,1.42400813,-0.524636805,1.24904919,3.52172256,0.470047891,4.02753925,-2.8899672,-0.43113178,-1.76285839,1.62054408,0.93694371,-0.310192972,-0.37270534,-0.217828333,-1.79468119],"headWidth":6,"keyProjectionWeights":[-3.33902812,-0.536267698,2.01714158,1.52569818,0.234675318,-0.0199190751,-0.522996366,0.777009666,-2.96427703,-1.68269777,-1.74668443,-1.21742725,-0.149665803,-0.253768742,-0.130375057,-2.44589424,2.78267646,0.564957738,-0.106041111,1.34391129,2.39121079,-1.09815037,-0.0162310768,-0.94102025,0.592346966,-0.877611339,0.822100461,-0.396209598,1.37087905,0.662701786,-0.33238855,1.07927334,1.17617404,2.15566349,0.447210789,-1.01478684],"name":"frame-invariant-w6-10m","outputBias":-0.000645435241,"outputWeights":[-0.372818261,-0.117125496,-0.0229131225,0.205260545,0.0575807579,0.0352538787],"queryCount":4,"queryFromFirstPassAO":true,"queryProjectionWeights":[0.975692391,-0.855476856,-2.6112597,-1.33616245,0.3828471,3.75650811,-3.08311939,-0.183637097,0.799926639,5.05472469,-0.380684286,1.42757761,-0.550761044,-0.420882851,-2.77289224,0.530017316,0.332260936,6.08533239,-0.96134764,-0.0830586925,-3.43319321,1.98897922,0.527699769,10.3556395,3.0345726,-3.55960488,-1.13525546,-3.76720428,1.21770573,12.4426403,-2.60355425,-2.64093018,0.656545401,4.99599934,1.86864853,-6.22469091,-1.83889711,-0.437748134,0.187218606,4.74110746,2.51226878,8.91660213,-3.11046505,-0.588799357,-0.207253695,2.83699632,0.271253496,18.6212864,1.72839391,-1.38337183,1.96843684,-2.33901262,2.90269828,-1.4839524,-1.8591361,2.04251933,1.77161074,5.4193306,-1.36599183,-3.14757466,-0.182765603,1.29674315,-1.05521429,2.25401402,-0.206811205,-0.963144422,5.71507502,-5.14344263,-0.273849398,-4.3076787,6.69000673,3.99203897,0.315123528,-1.32465971,-3.10114861,-0.0378758125,1.19637573,4.44451952,-3.18032098,1.86546385,-2.12358069,4.2800293,-0.502741039,2.31843925,-6.06618166,2.66684651,4.63418913,9.45241642,-1.13186729,-1.45928359,4.54390574,-3.34962153,4.75198603,-6.77375507,2.47302985,12.7788935,3.34261918,-0.862356305,-1.74229538,-4.1722517,1.20036793,11.4210844,-0.552534938,0.389627963,3.99119306,2.24200583,-0.331534415,-5.28202963,0.189935967,0.173227698,2.12633395,0.24529539,-0.0643746853,3.959975,2.03217721,-1.84745824,0.705346525,-1.83792317,0.959801376,-2.78693771,1.99272621,-1.12983501,1.57759488,-5.68606377,0.390426129,1.56775129,-4.77044725,1.86877048,-1.27339029,8.22656536,-2.00721741,4.65022182,-0.240057006,-1.57647789,0.402640164,1.49630237,1.89653265,-2.45852304,1.37989998,-3.74320769,2.44625449,-2.83335567,6.08127356,-1.23896909],"summaryQueries":[0.105387516,0.454028875,-0.430081159,-0.00702179037,0.264354616,-0.228132203,-0.205108106,-0.776229739,-0.466881812,-0.23857826,0.0964843929,-0.13933751,-0.360518366,-0.146551028,0.245282218,0.021966394,0.156582892,-0.213874325,-0.596480668,-0.122390099,0.559692681,-0.455402851,-0.391503394,0.411942124],"supportedAOSamples":[4,64],"supportedDenoiseSamples":[2,16],"tapCountFeature":false,"tapEncoder":"linear-relu","tapFeatureInverseStandardDeviation":[0.804488063,0.790003598,2.48642254,10.2363062,0.122284018],"tapFeatureMean":[0.467297286,0.156966567,0.804100096,0.919606507,1.74726188],"tapFeatureVersion":5,"tapInputBias":[0.0971546993,-0.196101248,-0.284570098,-0.523338139,0.00586045114,0.0224223025],"tapInputWeights":[0.00661610765,-0.472614795,-0.0546437837,-0.533988655,-1.52223134,-3.41688681,10.5672903,-0.0541227944,0.0142248608,-3.16285706,-0.262887836,-0.757909834,0.036780443,-0.0345010608,-2.91157413,-0.578761101,0.264023542,0.585413754,-0.157820433,-1.02857625,0.0244998131,0.0972569212,0.384179115,0.0317516029,-1.87528634,-2.34754252,11.6873474,-0.0754929557,-0.0365382731,-3.03491616],"tokenWidth":6,"valueProjectionWeights":[1.72991586,0.549711049,-3.3594563,-2.85523748,0.253419191,-1.82095242,1.27579415,0.107942834,-2.52012038,-1.24624097,-0.0739918947,1.59550142,0.0109700505,-0.268934995,0.866448998,0.158989862,0.0336840302,1.64906037,0.925075948,0.61349386,-3.0673039,-2.29413342,0.776243091,-0.186843738,0.648555934,-0.561347127,0.0298922714,-0.641319573,0.356067508,1.07836664,-0.447507739,-0.293157369,0.91070205,0.472602487,-1.01833785,0.504232585],"viewFeatures":true}');var Fm={};Fm=JSON.parse('{"aoCountFeature":true,"architecture":"attention-v3-pilot","attention":"softmax","dynamicQueries":true,"formatVersion":5,"globalBias":[-0.23487520217895508,0.48950883746147156,-0.30546849966049194,0.3173615634441376,0.40140286087989807,0.13670527935028076],"globalFeatureInverseStandardDeviation":[10.773446083068848,1.9641679525375366,1.6521402597427368,3.2980902194976807,3.2336764335632324,4.083446502685547,2.738823413848877],"globalFeatureMean":[0.9217362403869629,-0.4923144578933716,0.025043003261089325,-0.005237828008830547,0.6033159494400024,0.6232529282569885,2.4497241973876953],"globalWeights":[0.0254850871860981,-0.005317260976880789,-0.007180850952863693,-0.011134599335491657,0.16255147755146027,0.09508438408374786,-0.03838718682527542,-0.3525480031967163,-0.0013057778123766184,-0.16403229534626007,-0.0007288795313797891,0.037009816616773605,-0.009373570792376995,-0.01332339271903038,0.014168626628816128,-0.017612656578421593,-0.03153218328952789,-0.06766011565923691,0.0719003677368164,0.15814851224422455,0.0037323313299566507,-0.07866669446229935,0.06905446946620941,0.19048629701137543,0.02467098832130432,0.16497652232646942,-0.14165738224983215,0.09195740520954132,-0.35943859815597534,0.008146993815898895,0.0015961445169523358,0.0015487642958760262,0.01159310806542635,0.06655143946409225,0.005057391710579395,0.018260549753904343,0.033460550010204315,0.02979891747236252,0.0037130878772586584,0.04297925531864166,0.17526447772979736,0.009302761405706406],"headBias":[-0.49185827374458313,0.01934732310473919,0.0871024876832962,-0.21218806505203247,-0.602699875831604,-0.12136935442686081],"headWeights":[1.1111266613006592,-0.22586572170257568,0.7198730707168579,-1.0440499782562256,0.6581113338470459,-0.5818682909011841,-0.6787620186805725,-0.23400487005710602,1.6469072103500366,0.49851536750793457,-0.30568569898605347,-0.9663941264152527,0.5640100836753845,0.6568309664726257,-1.4944493770599365,-0.6121277809143066,0.026223815977573395,1.0962004661560059,-0.2954123020172119,-0.7416629195213318,-1.0015654563903809,0.1011672243475914,-0.2750880718231201,0.18900208175182343,1.8824331760406494,-0.26637592911720276,1.5055253505706787,-1.4948325157165527,0.7318506240844727,0.6958283185958862,-2.680665969848633,0.649141788482666,-0.4300307631492615,2.736664295196533,-2.1459434032440186,-0.18622294068336487,-0.15705765783786774,0.1756553202867508,-0.8836584687232971,-1.3167157173156738,0.48064854741096497,0.24636563658714294,0.8171942830085754,-0.96866375207901,-0.12311527878046036,0.08907859772443771,1.195731520652771,-0.6010469794273376,-0.31442177295684814,0.06256319582462311,-1.1403552293777466,1.0083950757980347,-0.576816201210022,-0.25378674268722534,0.6654301285743713,0.16491831839084625,-0.6477665305137634,-0.08394690603017807,-1.187951922416687,2.8633618354797363,-1.0537290573120117,-0.6821820735931396,-0.27677592635154724,-0.4933861494064331,0.21415925025939941,-0.6251292824745178,1.0035784244537354,0.8126304745674133,1.3597149848937988,-0.7649092674255371,1.516508936882019,-1.4109125137329102,-0.7758139967918396,-0.0921848714351654,-0.44705119729042053,0.5487695932388306,-0.3681693375110626,-0.3481566309928894,-3.7185323238372803,1.2142832279205322,-0.9279266595840454,2.0219886302948,0.7140060663223267,2.4866034984588623,2.372790575027466,-0.6958968639373779,0.3724961578845978,-0.9226368069648743,-1.1621181964874268,-1.0456132888793945,-0.3726767897605896,-0.6010353565216064,-0.5882084369659424,0.04617524892091751,-1.1128591299057007,-0.7252252697944641,0.13949793577194214,0.21132798492908478,-0.0711992084980011,-0.9696488380432129,0.810234785079956,-0.2613503932952881,-1.744551420211792,-1.3586777448654175,0.23254269361495972,2.1415467262268066,-1.0351390838623047,1.022532343864441,1.313363790512085,0.4526016414165497,-0.748141348361969,-1.034693956375122,0.25396692752838135,-0.07268429547548294,0.5651341676712036,0.349802166223526,0.82906174659729,-0.6540957689285278,1.0928452014923096,-0.6196309924125671,-2.2302732467651367,0.3302135467529297,-2.3436026573181152,2.132598876953125,-0.9235839247703552,-0.6759827136993408,2.1004369258880615,-1.3787437677383423,1.6141383647918701,-3.3350090980529785,3.1086294651031494,0.2884121239185333,0.6482406854629517,-0.13405828177928925,0.6876323819160461,1.7825440168380737,-0.6432068943977356,-0.7366701364517212,0.15928620100021362,1.4169843196868896,0.14321061968803406,-0.9000707268714905,-1.8254214525222778,0.9403988122940063],"headWidth":6,"keyProjectionWeights":[1.968758225440979,0.06029555946588516,1.6496589183807373,0.1969003528356552,0.5812652707099915,-0.49263983964920044,-1.4162286520004272,0.6467267870903015,0.9389017820358276,-0.5666568279266357,0.09210626035928726,0.0154453469440341,1.9790271520614624,-0.6524197459220886,0.3852829337120056,-1.0139862298965454,1.4543485641479492,-1.4742259979248047,0.8402373790740967,-1.6299901008605957,0.5867784023284912,0.180627703666687,0.055871233344078064,-0.4523128867149353,-0.5280774235725403,1.2441636323928833,-1.3873804807662964,0.446940541267395,-1.6125956773757935,0.6829583644866943,-0.19958287477493286,0.5077139139175415,1.8004628419876099,-1.0888164043426514,-2.082960844039917,1.764892339706421],"name":"low-end-ao4-8-taps2-8-w6-10m","outputBias":-0.00394976744428277,"outputWeights":[0.09832457453012466,-0.1482764333486557,-0.08873635530471802,-0.403469443321228,-0.07190576940774918,0.09040576219558716],"queryCount":4,"queryFromFirstPassAO":true,"queryProjectionWeights":[-0.7426049709320068,-0.5719303488731384,-3.193450927734375,-0.9577654600143433,0.40415704250335693,-6.56830358505249,-1.1922619342803955,2.4809250831604004,1.2940878868103027,3.264608383178711,-3.5458452701568604,1.3190993070602417,0.7067117691040039,0.32265281677246094,3.1459200382232666,-2.2284884452819824,1.82660710811615,-2.1711184978485107,-2.0983083248138428,-1.545684814453125,-0.24569042026996613,0.03336392343044281,-0.7557753324508667,-4.336874008178711,0.7772427201271057,1.1340705156326294,0.39808061718940735,-0.6557901501655579,-0.717821478843689,0.36376991868019104,-4.532812595367432,2.2300631999969482,-2.299959421157837,-0.1159333810210228,-1.139514684677124,2.038274049758911,-2.1567769050598145,-1.2255606651306152,-2.2613525390625,-0.06955213844776154,0.686713695526123,-2.4105632305145264,1.5480830669403076,0.08907312154769897,2.8444554805755615,0.7416970729827881,-0.2882023751735687,-0.07773427665233612,1.5392664670944214,1.045050024986267,1.26668119430542,-0.4849325120449066,0.35273799300193787,-0.03617783635854721,-0.13010932505130768,-1.1637448072433472,0.429253488779068,0.06385817378759384,0.2689800560474396,-1.339846134185791,-0.4639604985713959,1.805208683013916,0.8485044836997986,0.4042709171772003,-2.134558916091919,0.14060381054878235,0.7928856015205383,-0.014814537018537521,-0.7591497898101807,-0.09340336173772812,0.33959105610847473,0.3742930293083191,-1.9727059602737427,-0.8598183393478394,-1.752785086631775,0.2700415551662445,1.018426537513733,-2.5465080738067627,0.39994364976882935,-0.2866238057613373,1.853872537612915,-0.18617753684520721,0.3271365165710449,-0.4264972507953644,0.15499892830848694,0.7698414325714111,-2.9017550945281982,-0.3716241717338562,-0.46667245030403137,0.051073987036943436,0.25917312502861023,-0.4696865975856781,-1.3365131616592407,0.13455919921398163,0.09333230555057526,-0.7994267344474792,-1.4478063583374023,1.7429078817367554,0.47980016469955444,0.34636157751083374,-1.822554588317871,-1.5870182514190674,-0.9792371988296509,-0.2771056294441223,-3.4887828826904297,0.16184262931346893,0.11151053011417389,0.016441740095615387,0.4298795163631439,-0.012944431975483894,-2.3875114917755127,0.1880328208208084,-0.6474562883377075,-2.384657621383667,0.10586823523044586,0.09706966578960419,2.174907922744751,0.2628093659877777,-0.39121437072753906,0.8147315382957458,-0.21277876198291779,-0.3848346173763275,2.1808743476867676,-0.6166099309921265,1.595718502998352,0.0595792680978775,-0.6556687951087952,-1.1998558044433594,-1.393308401107788,0.17007943987846375,0.4996064305305481,0.14873987436294556,0.3305904269218445,0.3763549327850342,2.4247405529022217,-0.1099848523736,-0.4249989688396454,-1.2989078760147095,-0.6244494318962097,-0.6966514587402344,-3.378746509552002,-0.09526723623275757,0.9617002606391907,0.18756191432476044],"summaryQueries":[-1.3059139251708984,0.4513107240200043,-2.322615385055542,-0.4083015024662018,0.5291218757629395,-0.4556257128715515,-1.1942349672317505,0.32890892028808594,-0.21246710419654846,0.02615520730614662,0.20038092136383057,-0.6428561210632324,-0.34424054622650146,-0.26338937878608704,-0.0962071642279625,-0.018075427040457726,1.3589818477630615,-0.06518024206161499,-0.22449712455272675,0.1584227979183197,-0.4284190237522125,-0.6464412808418274,-0.17804966866970062,-0.6673154830932617],"supportedAOSamples":[4,8],"supportedDenoiseSamples":[2,8],"tapCountFeature":false,"tapEncoder":"linear-relu","tapFeatureInverseStandardDeviation":[0.8376936316490173,0.8167747855186462,2.484034538269043,10.07677173614502,0.11785588413476944],"tapFeatureMean":[0.46911320090293884,0.15568889677524567,0.8032788038253784,0.9206308126449585,1.809395432472229],"tapFeatureVersion":5,"tapInputBias":[0.5654292702674866,0.7262413501739502,-1.026995301246643,-0.14545153081417084,0.08620049804449081,-0.32537832856178284],"tapInputWeights":[0.017292853444814682,0.769314169883728,-0.2591651678085327,-0.15575125813484192,0.7818280458450317,-0.8210893869400024,0.4458440840244293,-0.06454126536846161,0.030049528926610947,-0.8847028017044067,-0.10588371008634567,-7.126821517944336,0.036367520689964294,0.034571573138237,-1.8666346073150635,-2.680792808532715,2.527808666229248,0.06735005229711533,-0.004615016747266054,1.3495070934295654,-0.0020523848943412304,-2.1540005207061768,-0.04858970269560814,-0.7296149730682373,-1.3557016849517822,-1.03042733669281,-0.8479847311973572,-0.07003267109394073,-0.9329867959022522,-2.451733350753784],"tokenWidth":6,"valueProjectionWeights":[0.8635621070861816,-0.3634067177772522,1.4282466173171997,-0.16784507036209106,0.8722880482673645,-0.7474117279052734,-1.572554349899292,0.011807848699390888,0.14296934008598328,0.8244637250900269,-0.1024855449795723,0.3010793924331665,0.21295760571956635,-0.36780381202697754,1.778749942779541,0.27103766798973083,-0.1235288754105568,0.37399497628211975,1.1257693767547607,-0.9169410467147827,3.380439043045044,0.12439541518688202,-0.1989397555589676,-0.15462400019168854,1.5927190780639648,0.41355714201927185,-0.569654643535614,0.8420050144195557,-0.8163355588912964,0.333870530128479,1.0588184595108032,-1.1987265348434448,0.4775378108024597,-0.05230499058961868,1.1195310354232788,-0.7227171063423157],"viewFeatures":true}');var Um={};Um=JSON.parse('{"aoCountFeature":false,"architecture":"attention-v3-pilot","attention":"softmax","dynamicQueries":true,"formatVersion":5,"globalBias":[0.3415367603302002,0.4082188010215759,-0.16684558987617493,-0.09623096138238907,0.40162110328674316,0.6870759725570679],"globalFeatureInverseStandardDeviation":[14.32778263092041,1.884121298789978,1.652080774307251,3.365184783935547,3.1075286865234375,4.699100494384766],"globalFeatureMean":[0.9555400013923645,-0.5114423036575317,0.04568067193031311,0.001569038606248796,0.5547776818275452,0.6745914220809937],"globalWeights":[-0.22830034792423248,-0.051094744354486465,-0.344512015581131,0.007089327555149794,-0.043348051607608795,-0.09276396036148071,-0.05486375093460083,0.18106424808502197,0.1694583147764206,-0.023197153583168983,0.09547806531190872,0.05922706425189972,-0.15566955506801605,0.0845736637711525,0.11941134184598923,-0.01296475250273943,-0.09078185260295868,-0.4673057794570923,-0.07078322023153305,0.03164277970790863,0.02300436422228813,0.007936311885714531,0.031124748289585114,0.6225715279579163,0.1750756949186325,0.10866374522447586,0.08524356782436371,0.00658439751714468,-0.0668456107378006,-0.13015305995941162,0.3342185914516449,0.1907544583082199,0.20439626276493073,-0.018428325653076172,0.18159537017345428,0.22900885343551636],"halfResolution":true,"headBias":[-0.11416810005903244,0.07964055985212326,-0.06806863099336624,0.0038501343224197626,0.040354009717702866,0.06674038618803024],"headWeights":[-0.4640994369983673,0.018926702439785004,-0.13533449172973633,-0.22938643395900726,0.009525771252810955,-0.3001689016819,0.02202548086643219,0.2453767955303192,0.2933403551578522,0.24952922761440277,-0.7516289949417114,-0.01392917800694704,0.9657450914382935,1.0238590240478516,-0.36432692408561707,-0.06545613706111908,-0.16991490125656128,-0.4894498586654663,-0.3495199680328369,-0.6644460558891296,0.053451452404260635,-0.14739912748336792,0.14740459620952606,1.1581701040267944,-0.9495205879211426,0.30856919288635254,-0.8731852769851685,-0.5671781897544861,0.13287201523780823,-0.2512269616127014,1.2776426076889038,-0.07583127170801163,0.8658038973808289,0.6850570440292358,-0.47873616218566895,0.5940101146697998,-0.3332737684249878,0.5447549819946289,-0.559345543384552,-0.4433456063270569,-0.08191245049238205,-0.4857386350631714,0.235487699508667,-0.7909494042396545,0.661185622215271,-0.09463835507631302,0.4860266149044037,0.06314943730831146,-0.9830819964408875,0.06097106263041496,-0.3883771300315857,-1.0524128675460815,-0.0041238171979784966,-0.5205481052398682,-0.12415190041065216,0.1452372521162033,0.023789944127202034,1.2265452146530151,-0.43104827404022217,-0.2516288161277771,0.15755632519721985,0.11786606907844543,0.20667603611946106,-1.383582353591919,-0.1548992246389389,-0.26000967621803284,0.9690282940864563,-0.5563746094703674,0.43293341994285583,0.9071518778800964,0.69586580991745,0.49070027470588684,0.7428987622261047,-0.08652815222740173,0.7734517455101013,0.4622238278388977,-0.40358197689056396,-0.156002014875412,-0.7825685739517212,-0.23884020745754242,-0.5168832540512085,-0.5263991355895996,0.47761040925979614,0.6888848543167114,1.8525972366333008,0.40238267183303833,-0.10582409799098969,-1.480552315711975,1.047361135482788,-0.19110719859600067,-1.2935211658477783,0.14398373663425446,-0.24178177118301392,0.9450215101242065,-1.0469677448272705,-0.36496612429618835,0.15291893482208252,-0.23055820167064667,0.32076141238212585,-0.0033461370039731264,0.08584912866353989,-0.028479479253292084,-0.7471737265586853,-0.05064994469285011,0.3379823863506317,-0.25828948616981506,-0.6537284851074219,-0.694736123085022,0.4832485318183899,0.840389609336853,-0.45775526762008667,0.10633621364831924,-0.06729532778263092,-0.48524561524391174,0.08653950691223145,-0.44572219252586365,-0.10908707976341248,-0.03414439037442207,0.4199244976043701,1.0342738628387451,0.7314791679382324,-0.13269861042499542,0.4169081747531891,0.5329394340515137,0.0542592778801918,0.1498338282108307,-1.1465983390808105,0.09329517930746078,-0.9296138286590576,-1.5018470287322998,0.35964053869247437,-0.13306088745594025,0.21683169901371002,0.001978742890059948,-0.003005517413839698,0.08595708012580872,0.10927268117666245,0.14567796885967255,0.4596860706806183,-0.017128631472587585,0.4522404074668884,0.40431687235832214,-0.2267376035451889,-0.15480786561965942],"headWidth":6,"keyProjectionWeights":[1.0743968486785889,-0.31522753834724426,-0.13789422810077667,-0.6588653326034546,-0.07561295479536057,-0.9335454702377319,-0.01487213745713234,-1.3802809715270996,0.8195410370826721,1.102952241897583,-0.8498378396034241,0.706190288066864,-1.966288447380066,1.1210136413574219,-0.5516120791435242,-1.0897433757781982,1.0223802328109741,-1.3140889406204224,0.20167534053325653,0.9976780414581299,0.4491519331932068,-0.40820834040641785,0.8151915669441223,-0.7031775116920471,-0.23721280694007874,0.008917578496038914,-1.076572060585022,0.03306635841727257,-0.2085762768983841,-0.43795111775398254,0.09096845239400864,0.8193746209144592,0.09645097702741623,-0.5284878015518188,-0.6070249676704407,0.952181339263916],"name":"halfres-r24-w6-10m","outputBias":-0.001141887973062694,"outputWeights":[-0.08033348619937897,-0.11312445253133774,0.05444560572504997,0.05276890844106674,-0.06606808304786682,0.07891061902046204],"queryCount":4,"queryFromFirstPassAO":true,"queryProjectionWeights":[-0.8364990949630737,-3.0233566761016846,-0.3442854583263397,-1.083615779876709,1.6908210515975952,-0.9886903166770935,1.1950870752334595,0.6742460131645203,-0.6858260035514832,1.6143404245376587,3.0980851650238037,4.898868560791016,0.5032519102096558,-2.0328736305236816,0.0007768122013658285,-0.1973840743303299,2.993817090988159,-0.18793244659900665,-0.6154602766036987,-1.5944818258285522,0.3907843828201294,2.5655364990234375,-1.063948631286621,1.5036771297454834,-1.1844741106033325,-1.8838146924972534,0.6615119576454163,0.5850620269775391,-3.0083751678466797,0.9452061057090759,1.6498812437057495,-0.04793442785739899,-0.6147639155387878,-4.572556018829346,5.464226722717285,1.0062377452850342,0.6215742826461792,-0.7856212854385376,0.41761279106140137,0.1742991805076599,-1.1416757106781006,0.5232507586479187,1.8533458709716797,-0.46134254336357117,-0.436107337474823,0.508152186870575,2.248513698577881,1.1985458135604858,0.44868004322052,-0.4089008867740631,0.447164386510849,0.03767639771103859,0.8541422486305237,0.5278031826019287,0.561639130115509,-1.3058439493179321,0.24192160367965698,0.24033910036087036,0.5725159645080566,1.3959643840789795,-1.3122018575668335,0.684934675693512,0.3693007230758667,-0.02337006852030754,-0.002009764313697815,0.2245292216539383,1.8006508350372314,-0.9181729555130005,0.7256668210029602,-0.5521589517593384,-0.770067572593689,0.5162780284881592,-0.0628119558095932,-0.3567149341106415,0.4567009210586548,-0.09375373274087906,-1.1909592151641846,0.2829681932926178,0.3646962642669678,-0.35244184732437134,-0.7048134803771973,0.274361789226532,1.7396624088287354,0.9223706126213074,-0.07499420642852783,-0.06437613070011139,0.07612618058919907,-0.35587361454963684,-0.9122102856636047,0.38134026527404785,0.00507856672629714,-0.47192129492759705,-0.17764882743358612,-0.5668477416038513,1.3999978303909302,0.4975797235965729,-0.2864972651004791,0.28085026144981384,0.1488514244556427,-0.5350532531738281,-0.4610328674316406,0.3033447265625,1.2363266944885254,-0.5562520027160645,-0.666741132736206,-0.12524576485157013,0.530405580997467,0.3076270520687103,-0.25928106904029846,0.20386068522930145,0.11411076039075851,0.356564998626709,-1.474789023399353,-0.0022542462684214115,0.769967794418335,-0.21853111684322357,-0.16907602548599243,1.2655582427978516,2.348046064376831,0.9514631628990173,-0.002333088079467416,0.2552780508995056,0.07524729520082474,0.3060106039047241,-1.007356882095337,0.39073076844215393,-0.3431692123413086,-0.7208309769630432,-0.07652191072702408,0.8514524698257446,1.5842790603637695,0.7932853102684021,-0.49217814207077026,0.11068519949913025,0.4871797263622284,0.05158176273107529,1.0105245113372803,0.7907965779304504,-0.16744866967201233,0.20696884393692017,-1.7004191875457764,0.5724795460700989,-0.28956687450408936,-0.38299575448036194],"summaryQueries":[-0.6831215620040894,0.6311867833137512,-0.8240194320678711,-0.21020881831645966,0.37452322244644165,0.7811359763145447,-0.8128119111061096,-0.037001919001340866,0.6393308043479919,-0.30988550186157227,-0.293872594833374,-0.6090259552001953,-0.42756932973861694,0.12270799279212952,0.09413067996501923,0.13644303381443024,0.6673937439918518,-0.06420466303825378,-0.04550953954458237,0.7849200963973999,0.11615078151226044,-0.8335475325584412,-0.18970483541488647,-0.8479589223861694],"supportedAOSamples":[4,64],"supportedDenoiseSamples":[2,16],"tapCountFeature":false,"tapEncoder":"linear-relu","tapFeatureInverseStandardDeviation":[1.129726529121399,1.0906636714935303,3.25871205329895,13.365403175354004,0.169048473238945],"tapFeatureMean":[0.393989235162735,0.02706373855471611,0.8846182823181152,0.9539855718612671,0.9779379367828369],"tapFeatureVersion":5,"tapInputBias":[-0.05968135967850685,0.40128645300865173,0.3676106631755829,0.43632081151008606,0.2667112648487091,-0.28360697627067566],"tapInputWeights":[0.1367875188589096,-0.11661709100008011,-0.3707384467124939,-0.08733858168125153,1.951775312423706,-2.295248031616211,3.7642486095428467,-0.14622488617897034,0.2124585211277008,-1.09938383102417,0.27411553263664246,-0.9121370315551758,0.2122669517993927,0.15696923434734344,-4.478344917297363,-3.043544054031372,1.72374427318573,-0.17449459433555603,0.22755563259124756,-1.3451639413833618,0.16430269181728363,-0.37391841411590576,-0.014916449785232544,-0.625052809715271,-1.0245423316955566,-0.9597188234329224,1.5213099718093872,0.1632615476846695,-0.42775213718414307,-0.5722843408584595],"tokenWidth":6,"valueProjectionWeights":[-0.5791106224060059,-0.5383517742156982,-0.42644476890563965,0.8547752499580383,0.13658058643341064,-0.6452930569648743,-0.34030798077583313,0.16021066904067993,-1.0805267095565796,0.5308062434196472,0.2891160547733307,-0.295070081949234,-0.30386441946029663,0.5528252124786377,0.3455732464790344,-0.6142981648445129,-0.011208402924239635,-0.3313365876674652,1.2750017642974854,-0.15464529395103455,0.45798465609550476,0.015851326286792755,-1.2394341230392456,1.51675283908844,0.7760326862335205,-1.568787693977356,0.698053240776062,0.8221307992935181,-0.3420703709125519,0.5127549171447754,-0.6207800507545471,0.027017507702112198,0.4534338414669037,-0.22769692540168762,-0.43250134587287903,0.6465526223182678],"viewFeatures":true}');var Om={};Om=JSON.parse('{"aoCountFeature":true,"architecture":"attention-v3-pilot","attention":"softmax","dynamicQueries":true,"formatVersion":5,"globalBias":[-0.3198130428791046,0.4621964693069458,0.11979507654905319,-0.3362836241722107,-0.03246693313121796,0.36117494106292725],"globalFeatureInverseStandardDeviation":[13.75318431854248,1.9015464782714844,1.5972281694412231,3.3482253551483154,3.1128716468811035,4.714102745056152,2.82527494430542],"globalFeatureMean":[0.9555054903030396,-0.5014526844024658,0.02391631156206131,0.002844449831172824,0.5547052025794983,0.6744586825370789,2.4688093662261963],"globalWeights":[-0.011659174226224422,0.03575826436281204,0.0659068375825882,-0.005945529788732529,0.09485199302434921,0.7067717909812927,-0.013656503520905972,0.10924661159515381,-0.0021182671189308167,0.0011400303337723017,-0.0005970761412754655,-0.014494558796286583,-0.05558965355157852,-0.009519142098724842,0.13093283772468567,-0.0008799858624115586,-0.06892896443605423,0.006082552019506693,-0.021069327369332314,-0.008815400302410126,-0.031907256692647934,1.0449752807617188,-0.06077992171049118,0.018840966746211052,-0.0030590512324124575,-0.02545272558927536,-0.06604462116956711,-0.01738095097243786,-0.3082149922847748,-0.12470187246799469,-0.3938072621822357,-0.006867499090731144,-0.0894615650177002,-0.1576204150915146,-0.06304008513689041,-0.02727997489273548,-0.09531105309724808,0.16344937682151794,-0.0011814470635727048,-0.11285676062107086,-0.20248013734817505,0.007925343699753284],"halfResolution":true,"headBias":[-0.005491150077432394,0.09067370742559433,0.38472336530685425,0.3219999670982361,-0.3463800251483917,0.1648607850074768],"headWeights":[0.12697002291679382,1.486151933670044,-0.6321180462837219,1.0358647108078003,0.19681382179260254,1.0987634658813477,-2.400468349456787,2.185788869857788,0.3948235809803009,-0.07627931237220764,1.1911675930023193,2.200221300125122,0.6626771092414856,-0.37286797165870667,-1.6102510690689087,0.040450505912303925,-0.7545972466468811,-2.2289867401123047,1.1527806520462036,-0.26928940415382385,0.6136049032211304,-1.1754579544067383,-0.4376399517059326,-0.5459316372871399,0.0010903991060331464,0.6588382124900818,-0.34718120098114014,-0.37239518761634827,0.024124285206198692,0.6609070301055908,-0.710561990737915,0.21747325360774994,0.6900713443756104,0.4795707166194916,0.3859097361564636,0.06570284813642502,0.3022500276565552,0.011044642888009548,-0.07519306242465973,-0.217575803399086,-0.7890531420707703,-0.7999507188796997,0.5893385410308838,-0.840714693069458,-0.12399818748235703,0.07027088850736618,0.12362434715032578,0.1724563091993332,-0.16638433933258057,0.479497492313385,-0.1266680806875229,0.07807710021734238,0.19778770208358765,0.9826390147209167,0.0045632487162947655,-0.9945358037948608,0.4166831076145172,-0.6617562174797058,0.435362845659256,-0.4251214265823364,0.042026881128549576,1.0004266500473022,-0.42482319474220276,0.10521756112575531,-0.6241959929466248,-0.08027149736881256,-0.029701415449380875,-0.001538985874503851,-0.032443657517433167,0.20462368428707123,0.01400839164853096,-0.07756165415048599,-0.35733434557914734,-0.07182656973600388,-0.03510478883981705,-0.03367917984724045,-0.6418298482894897,-0.16706225275993347,0.009849101305007935,0.7374500632286072,-1.7371770143508911,-0.9573900103569031,-1.595025897026062,-0.32510197162628174,0.21796202659606934,-0.061913639307022095,-0.04327717050909996,0.4143458902835846,1.2904736995697021,0.38356146216392517,-0.568250834941864,0.1093679741024971,0.6875637173652649,-0.020610814914107323,0.5238576531410217,0.7289501428604126,-0.09038779139518738,0.7243658900260925,-0.5790347456932068,-0.05818081647157669,-0.21121671795845032,0.2240002304315567,-0.5271614193916321,-0.6503554582595825,0.13784991204738617,0.083452507853508,0.20016145706176758,0.17993955314159393,0.08826418966054916,0.4003436863422394,-0.104472815990448,-0.17553770542144775,-0.38760995864868164,0.03262068331241608,0.8973648548126221,-0.4956895112991333,0.23113630712032318,0.2059357762336731,0.16896586120128632,-0.4677483141422272,0.21322685480117798,-0.19283628463745117,0.4886004626750946,0.2877121567726135,0.229716956615448,-0.4374759793281555,0.43165263533592224,-0.14368227124214172,-0.8074246048927307,0.03832073509693146,0.8028852343559265,-0.4065983295440674,-0.9018722772598267,0.5889996290206909,1.1141420602798462,-0.8406279683113098,-0.581637442111969,1.268032431602478,0.21262231469154358,-0.0448884479701519,-0.5887182354927063,0.20177946984767914,-0.4357456862926483,-0.7045614123344421],"headWidth":6,"keyProjectionWeights":[0.3196025788784027,0.41115787625312805,0.5520728826522827,1.5160213708877563,-0.1650206744670868,-0.6802523136138916,-0.6249227523803711,-0.8044249415397644,0.8723970651626587,-0.1537444293498993,0.978257954120636,0.5356707572937012,0.38293805718421936,-0.7429642081260681,-0.14657729864120483,-0.8046625256538391,0.5713147521018982,-1.272758960723877,-0.8102282881736755,0.2579136788845062,1.8006619215011597,-3.361179828643799,-0.12005804479122162,-0.5009894967079163,-1.1810256242752075,-0.3583584427833557,-0.0739733874797821,0.15955999493598938,0.40309274196624756,-0.37445375323295593,0.3187107741832733,0.6644556522369385,-0.07355386018753052,-1.1062809228897095,0.08947483450174332,0.08639319241046906],"name":"halfres-lowend-ao4-8-taps2-8-r24-w6-10m","outputBias":-0.008064254187047482,"outputWeights":[0.05921441689133644,-0.11912118643522263,0.12144560366868973,0.07663485407829285,-0.15401549637317657,0.08530080318450928],"queryCount":4,"queryFromFirstPassAO":true,"queryProjectionWeights":[0.9439855813980103,0.2634672522544861,-2.798868179321289,1.28986394405365,0.015298767015337944,-1.0957112312316895,0.22253455221652985,-0.9855132102966309,-0.11677511036396027,-0.7050121426582336,-0.5463969111442566,0.36258527636528015,0.404987096786499,0.8095003366470337,-0.3161497712135315,1.5516482591629028,0.3189839720726013,-0.519627571105957,-0.43169212341308594,-2.062901020050049,2.0220491886138916,-2.6193349361419678,-0.5738628506660461,-0.007839156314730644,0.20730368793010712,0.3266517221927643,1.0123913288116455,1.2757887840270996,0.7285013794898987,-1.5216072797775269,-0.18242749571800232,-0.1601787954568863,-0.3352344334125519,1.1276977062225342,0.22801077365875244,-0.19539566338062286,-0.14803293347358704,-2.357962131500244,-2.9891157150268555,0.5116599202156067,-0.505539059638977,-0.28880056738853455,0.14494404196739197,-0.9457935690879822,-2.6363792419433594,-0.03499924764037132,-0.20277877151966095,-0.40832045674324036,0.7324828505516052,0.5909420251846313,0.05086839199066162,0.7301332354545593,0.4303695857524872,0.016722282394766808,-0.8610791563987732,-1.8339946269989014,1.310667634010315,-1.5207628011703491,-0.009985758922994137,0.4485096335411072,-0.04359700158238411,-0.6340705156326294,2.8351168632507324,-0.012090243399143219,0.48313698172569275,-0.5672005414962769,0.2623421251773834,-1.9412641525268555,-4.415369033813477,1.308350920677185,0.34898725152015686,-1.304937720298767,-0.7426295876502991,0.9071046113967896,1.6402188539505005,-0.8991245031356812,-0.5255399346351624,0.2967768609523773,0.17994362115859985,1.6290701627731323,-1.4749226570129395,-0.3682224154472351,0.053420890122652054,-0.5845384001731873,0.8563029170036316,-1.2358616590499878,-0.5046566724777222,0.7880385518074036,0.25138530135154724,0.05738065391778946,-0.46602511405944824,-0.43377381563186646,0.24630382657051086,-0.9830443859100342,0.1665915995836258,0.6318179965019226,-0.5698667168617249,-1.0392647981643677,1.8079851865768433,0.24400252103805542,0.3969854414463043,0.0694936141371727,-0.2979617416858673,-0.1347111314535141,0.014600541442632675,0.20383712649345398,0.4279293417930603,-0.056503064930438995,-0.12996114790439606,-1.782130241394043,-0.10443630814552307,1.2110345363616943,-0.0820847675204277,-0.36476296186447144,0.39254459738731384,0.09328363090753555,-2.6527786254882812,0.05625227466225624,0.027634616941213608,-1.1020320653915405,0.29280638694763184,0.6204910278320312,-1.8372011184692383,0.5345343947410583,0.11145419627428055,0.40972527861595154,0.26381367444992065,0.40174195170402527,0.5196073651313782,-1.3149847984313965,0.133244127035141,-0.14544466137886047,0.18221737444400787,-0.2907179594039917,2.59808611869812,1.2028559446334839,0.16173136234283447,-0.04112636297941208,-0.577499508857727,-0.349185585975647,0.9895521998405457,0.07286140322685242,0.13262540102005005,0.728203296661377],"summaryQueries":[-0.6004841923713684,0.4441118538379669,-0.5248870849609375,-0.4831331670284271,0.3529265820980072,0.4784294664859772,-0.26624274253845215,0.47364991903305054,0.20335544645786285,-0.34292635321617126,0.2609531283378601,-0.9677605628967285,-0.5737055540084839,0.28534114360809326,0.161922886967659,0.3595702052116394,0.8298744559288025,-0.25901392102241516,-0.26474785804748535,0.6882280111312866,0.2539561688899994,-0.7672181725502014,-0.335147887468338,-0.7452542185783386],"supportedAOSamples":[4,8],"supportedDenoiseSamples":[2,8],"tapCountFeature":false,"tapEncoder":"linear-relu","tapFeatureInverseStandardDeviation":[1.1515717506408691,1.0871944427490234,3.143930435180664,12.819302558898926,0.16889989376068115],"tapFeatureMean":[0.4169483482837677,0.027962181717157364,0.8749999403953552,0.9536586403846741,1.0255751609802246],"tapFeatureVersion":5,"tapInputBias":[0.19159507751464844,0.6269030570983887,0.6338620781898499,0.5564900636672974,0.35316258668899536,-0.2602163851261139],"tapInputWeights":[0.896274209022522,-6.723811626434326,-0.5586385726928711,0.18324045836925507,1.0927767753601074,0.07140769809484482,5.00568151473999,-0.27998945116996765,-0.13933396339416504,1.2269103527069092,0.6970008611679077,-5.501674175262451,0.18685966730117798,0.044365085661411285,-1.9498289823532104,0.12290377169847488,-0.9575690627098083,0.41391539573669434,0.32891175150871277,-1.7544350624084473,-3.2326886653900146,5.646435737609863,-0.16970933973789215,-0.040028393268585205,-1.3030297756195068,-5.924145221710205,-0.22688867151737213,-0.05720207467675209,0.27684393525123596,-2.4887847900390625],"tokenWidth":6,"valueProjectionWeights":[-0.17890113592147827,0.035887137055397034,-0.6631529331207275,0.7090420126914978,0.5978066325187683,-0.21369442343711853,-0.248879536986351,-0.4442882537841797,-0.3240104913711548,-0.08670275658369064,0.12696222960948944,0.08949488401412964,-0.6833963990211487,0.1935519278049469,1.2395929098129272,-0.8060399889945984,-0.37402594089508057,-0.0259151142090559,-0.17773492634296417,0.5507774949073792,-0.18875859677791595,0.38419610261917114,-0.5286281704902649,0.39932018518447876,0.47954198718070984,-0.21882106363773346,-0.3402658998966217,0.9642471075057983,-0.10009662806987762,-0.1036665216088295,-0.06740610301494598,0.10254493355751038,-0.5368606448173523,0.5164257884025574,-0.0014515522634610534,-0.30093300342559814],"viewFeatures":true}');var Na=[Wt(Fm),Wt(Nm),Wt(Om),Wt(Um)],ml=5,Td=6,vy=i=>{let e=i.tokenWidth,t=i.queryCount*e,n=Td+(i.aoCountFeature?1:0);return[["tapInputWeights",e*ml],["tapInputBias",e],["tapFeatureMean",ml],["tapFeatureInverseStandardDeviation",ml],["globalWeights",e*n],["globalBias",e],["globalFeatureMean",n],["globalFeatureInverseStandardDeviation",n],["summaryQueries",t],["queryProjectionWeights",t*e],["keyProjectionWeights",e*e],["valueProjectionWeights",e*e],["headWeights",i.headWidth*t],["headBias",i.headWidth],["outputWeights",i.headWidth]]},Rm=i=>i?.length===2&&i.every(Number.isInteger)&&i[0]>=1&&i[0]<=i[1];for(let i of Na)if(i.architecture!=="attention-v3-pilot"||i.formatVersion!==5||i.halfResolution!==void 0&&typeof i.halfResolution!="boolean"||!Rm(i.supportedAOSamples)||!Rm(i.supportedDenoiseSamples)||i.supportedDenoiseSamples[1]>16||!i.dynamicQueries||!i.queryFromFirstPassAO||!i.viewFeatures||i.tapCountFeature||i.tapFeatureVersion!==5||i.tapEncoder!=="linear-relu"||i.attention!=="softmax"||![i.tokenWidth,i.queryCount,i.headWidth].every(e=>Number.isInteger(e)&&e>0)||!Number.isFinite(i.outputBias)||vy(i).some(([e,t])=>i[e]?.length!==t||i[e].some(n=>!Number.isFinite(n))))throw new Error(`The bundled N8AO neural denoise model ${i.name} has an unsupported layout.`);var Cm=([i,e],t)=>t>=i&&t<=e,Bm=(i,e,t=!1)=>Na.find(n=>!!n.halfResolution==!!t&&Cm(n.supportedAOSamples,i)&&Cm(n.supportedDenoiseSamples,e))??null,km=i=>{if(!Number.isFinite(i))throw new Error("The bundled N8AO neural model contains a non-finite value.");if(i===0)return"0.0";let e=Math.fround(i).toPrecision(9).replace(/\.?0+(e|$)/,"$1");return/[.eE]/.test(e)?e:`${e}.0`},nu=(i,e)=>i===0?null:`${km(i)} * ${e}`,su=i=>i===0?null:km(i),ru=i=>i.filter(Boolean).join(" + ")||"0.0",Oi=i=>Array.from({length:i},(e,t)=>t),Dm=(i,e,t,n,s,r,a=[])=>{let o=r+a.length;return Oi(s).map(c=>{let l=e[c],h=Oi(o).map(m=>{let f=i[c*o+m]*n[m];return l-=f*t[m],f});return a.forEach((m,f)=>{l+=h[r+f]*m}),{offset:l,coefficients:h.slice(0,r)}})},Pm=(i,e,t)=>`
    void ${i}(float raw[${t}], out float token[NEURAL_TOKEN_WIDTH]) {
${e.map(({offset:n,coefficients:s},r)=>`        token[${r}] = max(${ru([su(n),...s.map((a,o)=>nu(a,`raw[${o}]`))])}, 0.0);`).join(`
`)}
    }
`,Im=i=>`float[${i}](${new Array(i).fill("0.0").join(", ")})`,yy=(i,e)=>{let t=i.tokenWidth,n=i.queryCount,s=i.headWidth,r=n*t,a=Pm("neuralEncodeTap",Dm(i.tapInputWeights,i.tapInputBias,i.tapFeatureMean,i.tapFeatureInverseStandardDeviation,t,ml),ml),o=Pm("neuralEncodeCenter",Dm(i.globalWeights,i.globalBias,i.globalFeatureMean,i.globalFeatureInverseStandardDeviation,t,Td,i.aoCountFeature?[Math.log2(e)]:[]),Td),c=1/Math.sqrt(t),l=(d,y)=>i.keyProjectionWeights[d*t+y],h=(d,y)=>i.valueProjectionWeights[d*t+y],m=(d,y)=>{let E=Math.floor(d/t),M=d%t;return c*Oi(t).reduce((b,_)=>b+l(_,M)*i.queryProjectionWeights[(E*t+_)*t+y],0)},f=d=>{let y=Math.floor(d/t),E=d%t;return c*Oi(t).reduce((M,b)=>M+l(b,E)*i.summaryQueries[y*t+b],0)},u=(d,y)=>{let E=Math.floor(y/t),M=y%t;return Oi(t).reduce((b,_)=>b+i.headWeights[d*r+E*t+_]*h(_,M),0)},p=`
    void neuralMakeQueries(float token[NEURAL_TOKEN_WIDTH], out float queries[NEURAL_QUERY_WIDTH]) {
${Oi(r).map(d=>`        queries[${d}] = ${ru([su(f(d)),...Oi(t).map(y=>nu(m(d,y),`token[${y}]`))])};`).join(`
`)}
    }
`,v=`
    void neuralAttend(
        float token[NEURAL_TOKEN_WIDTH],
        float queries[NEURAL_QUERY_WIDTH],
        inout float summary[NEURAL_QUERY_WIDTH],
        inout float denominator[NEURAL_QUERY_COUNT]
    ) {
        float weight;
${Oi(n).map(d=>[`        weight = exp(min(${Oi(t).map(y=>`queries[${d*t+y}] * token[${y}]`).join(" + ")}, 60.0));`,`        denominator[${d}] += weight;`,...Oi(t).map(y=>`        summary[${d*t+y}] += weight * token[${y}];`)].join(`
`)).join(`
`)}
    }
`,g=`
    float neuralHead(float summary[NEURAL_QUERY_WIDTH], float denominator[NEURAL_QUERY_COUNT]) {
${Oi(n).map(d=>`        float inverseDenominator${d} = 1.0 / max(denominator[${d}], 1e-12);`).join(`
`)}
${Oi(s).map(d=>`        float head${d} = max(${ru([su(i.headBias[d]),...Oi(r).map(y=>nu(u(d,y),`summary[${y}] * inverseDenominator${Math.floor(y/t)}`))])}, 0.0);`).join(`
`)}
        return ${ru([su(i.outputBias),...Oi(s).map(d=>nu(i.outputWeights[d],`head${d}`))])};
    }
`;return[`
    #define NEURAL_TOKEN_WIDTH ${t}
    #define NEURAL_QUERY_COUNT ${n}
    #define NEURAL_QUERY_WIDTH ${r}
    #define NEURAL_ZERO_SUMMARY ${Im(r)}
    #define NEURAL_ZERO_DENOMINATOR ${Im(n)}
`,a,o,p,v,g].join(`
`)},bd=new Map,My=(i,e,t=!1)=>{let n=Bm(i,e,t);if(!n)return null;let s=`${n.name}:${n.aoCountFeature?i:""}`;return bd.has(s)||bd.set(s,yy(n,i)),bd.get(s)};var _y=[Math.min(...Na.map(i=>i.supportedAOSamples[0])),Math.max(...Na.map(i=>i.supportedAOSamples[1]))],by=[Math.min(...Na.map(i=>i.supportedDenoiseSamples[0])),Math.max(...Na.map(i=>i.supportedDenoiseSamples[1]))],au={aoSamples:{range:_y,fallback:16},denoiseSamples:{range:by,fallback:8},denoiseRadius:{range:[12,12],fallback:12},denoiseIterations:{range:[2,2],fallback:2}},zm=(i,e)=>{let[t,n]=au[i].range;return e>=t&&e<=n},Sy=(i,e)=>{if(!(i in au)||zm(i,e))return null;let[t,n]=au[i].range,s=t===n?`stays ${t}`:`is ${t}-${n}`;return`[N8AO] ${i} ${s} while neuralDenoise is on, so ${e} was ignored. Turn neuralDenoise off to change it.`},wy=i=>{let e={};for(let[t,{fallback:n}]of Object.entries(au))zm(t,i[t])||(e[t]={from:i[t],to:n},i[t]=n);return e},Ty=(i,e)=>{for(let[t,{from:n,to:s}]of Object.entries(e))i[t]===s&&(i[t]=n)},Lm=!1,Ey=i=>{!i&&!Lm&&(console.warn("[N8AO] depthAwareUpsampling is always on; setting it to false does nothing."),Lm=!0)},Ay=i=>{let e=i.configuration,t=i.shouldUseNeuralDenoise(),n=e.denoiseIterations;return Object.freeze({aoSamples:e.aoSamples,resolution:e.halfRes?"half":"full",denoiser:n<=0?"none":t?"neural":"bilateral",neuralModel:t?Bm(e.aoSamples,e.denoiseSamples,e.halfRes).name:null,denoiseSamples:e.denoiseSamples,denoiseIterations:n,denoiseRadius:e.denoiseRadius*(e.halfRes&&t?2:1),upsampling:e.halfRes?t?"learned":"depth-aware":"none",depthMips:i.depthMipsSupported})},ii={};ii=JSON.parse('{"architecture":"upsample-attention","featureInverseStandardDeviation":[2.15287184715271,2.1782360076904297,1.764146089553833,2.1500561237335205,1.5223102569580078,1.5223102569580078],"featureMean":[0.2157563716173172,-0.009060523472726345,0.4620492160320282,0.2185668796300888,-0.00004641203850042075,-0.00017390046559739858],"features":["neighbour AO","signed log1p height / half-res pixel","log1p in-plane distance / half-res pixel","normal agreement (neighbour z rebuilt from x, y)","screen offset x (half-res pixels)","screen offset y (half-res pixels, image-down)"],"formatVersion":1,"headBias":[-0.49836212396621704,-0.43638864159584045,-0.3448403477668762,0.0033751260489225388],"headWeights":[-0.23859690129756927,-0.2528063654899597,0.22717684507369995,0.08138161152601242,-0.062013860791921616,-0.01890455186367035,0.2710539996623993,-0.27808088064193726,0.3076658844947815,-1.5691200494766235,0.026774078607559204,0.38608577847480774,-0.5885924100875854,-0.40551555156707764,-0.17834876477718353,-0.5946246981620789],"headWidth":4,"logitBias":0.08565108478069305,"logitWeights":[-3.3090972900390625,-1.2691282033920288,-1.1384304761886597,-1.8641293048858643],"name":"upsample-attn-4-4-rebuilt-z-9.6m","outputBias":0.0016174089396372437,"outputWeights":[0.04738158732652664,-0.06951392441987991,-0.3849789500236511,-0.11321425437927246],"tokenBias":[2.5444843769073486,1.410379409790039,0.4129602015018463,-0.38071635365486145],"tokenWeights":[0.3278087079524994,0.14286136627197266,0.2755000591278076,-1.5989429950714111,-0.02162809856235981,0.01151680201292038,-0.4501010775566101,-0.6712762117385864,0.30405083298683167,-0.4180987775325775,0.05493999272584915,-0.054325446486473083,0.28790152072906494,0.27217385172843933,-0.9258096814155579,-0.31214186549186707,0.06527978926897049,0.08434554189443588,0.8333116769790649,-0.9605820178985596,-0.5541027188301086,-0.638063371181488,-0.0674639567732811,0.020165318623185158],"tokenWidth":4,"trainedOn":"600 scenes at half resolution, 4-64 AO samples, 2-16 denoise samples, shipped neural denoisers"}');var Er=6,hn=Wt(ii).tokenWidth,La=Wt(ii).headWidth,Ry=[["featureMean",Er],["featureInverseStandardDeviation",Er],["tokenWeights",hn*Er],["tokenBias",hn],["logitWeights",hn],["headWeights",La*hn],["headBias",La],["outputWeights",La]];if(Wt(ii).architecture!=="upsample-attention"||Wt(ii).formatVersion!==1||![hn,La].every(i=>Number.isInteger(i)&&i>0)||!Number.isFinite(Wt(ii).logitBias)||!Number.isFinite(Wt(ii).outputBias)||Ry.some(([i,e])=>Wt(ii)[i]?.length!==e||Wt(ii)[i].some(t=>!Number.isFinite(t))))throw new Error("The bundled N8AO neural upsample model has an unsupported layout.");var pl=i=>{if(i===0)return"0.0";let e=Math.fround(i).toPrecision(9).replace(/\.?0+(e|$)/,"$1");return/[.eE]/.test(e)?e:`${e}.0`},tu=(i,e)=>i===0?null:`${pl(i)} * ${e}`,iu=i=>i.filter(Boolean).join(" + ")||"0.0",Tr=i=>Array.from({length:i},(e,t)=>t),Cy=Tr(hn).map(i=>{let e=Wt(ii).tokenBias[i],t=Tr(Er).map(n=>{let s=Wt(ii).tokenWeights[i*Er+n]*Wt(ii).featureInverseStandardDeviation[n];return e-=s*Wt(ii).featureMean[n],s});return{offset:e,coefficients:t}}),Dy=i=>`float[${i}](${new Array(i).fill("0.0").join(", ")})`,Py=`
    float neuralUpsample(vec3 worldPos, vec3 normal) {
        ivec2 halfSize = textureSize(tDiffuse, 0);
        vec2 pixelCenter = vUv * resolution * 0.5;
        ivec2 base = min(ivec2(pixelCenter), halfSize - 1);
        // View-space width of one half-res pixel at this depth.
        float footprint = max(2.0 * abs(worldPos.z) * projectionMatrixInv[1][1] / float(halfSize.y), 1e-6);
        float total = 0.0;
        float blendedAO = 0.0;
        float summary[${hn}] = ${Dy(hn)};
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
                float f[${Er}] = float[${Er}](
                    sampleInfo.r,
                    sign(height) * log(1.0 + abs(height)),
                    log(1.0 + inPlane),
                    dot(normal, sampleNormal),
                    screen.x,
                    -screen.y
                );
${Cy.map(({offset:i,coefficients:e},t)=>`                float token${t} = max(${iu([pl(i),...e.map((n,s)=>tu(n,`f[${s}]`))])}, 0.0);`).join(`
`)}
                // Logits stay small, so the softmax needs no running maximum; the clamp only
                // guards against overflow.
                float weight = exp(clamp(${iu([pl(Wt(ii).logitBias),...Tr(hn).map(i=>tu(Wt(ii).logitWeights[i],`token${i}`))])}, -60.0, 60.0));
                total += weight;
                blendedAO += weight * sampleInfo.r;
${Tr(hn).map(i=>`                summary[${i}] += weight * token${i};`).join(`
`)}
            }
        }
        float inverseTotal = 1.0 / total;
${Tr(La).map(i=>`        float head${i} = max(${iu([pl(Wt(ii).headBias[i]),...Tr(hn).map(e=>tu(Wt(ii).headWeights[i*hn+e],`summary[${e}] * inverseTotal`))])}, 0.0);`).join(`
`)}
        return clamp(blendedAO * inverseTotal + ${iu([pl(Wt(ii).outputBias),...Tr(La).map(i=>tu(Wt(ii).outputWeights[i],`head${i}`))])}, 0.0, 1.0);
    }
`,Iy={uniforms:{sceneDepth:{value:null},resolution:{value:new Se},near:{value:.1},far:{value:1e3},viewMatrixInv:{value:new Le},projectionMatrixInv:{value:new Le},projMat:{value:new Le},logDepth:{value:!1},ortho:{value:!1}},depthWrite:!1,depthTest:!1,vertexShader:`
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
    }`},Ly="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",Ny=Uint8Array.from(atob(Ly),i=>i.charCodeAt(0)),Fy=Ny,Uy=parseInt("188".replace(/\D+/g,"")),Oy=Uy>=162?class extends at{constructor(i=1,e=1,t=1,n={}){super(i,e,{...n,count:t}),this.isWebGLMultipleRenderTargets=!0}}:class extends at{constructor(i=1,e=1,t=1,n={}){super(i,e,n),this.isWebGLMultipleRenderTargets=!0;let s=this.texture;this.texture=[];for(let r=0;r<t;r++)this.texture[r]=s.clone(),this.texture[r].isRenderTargetTexture=!0}setSize(i,e,t=1){if(this.width!==i||this.height!==e||this.depth!==t){this.width=i,this.height=e,this.depth=t;for(let n=0,s=this.texture.length;n<s;n++)this.texture[n].image.width=i,this.texture[n].image.height=e,this.texture[n].image.depth=t;this.dispose()}this.viewport.set(0,0,i,e),this.scissor.set(0,0,i,e)}copy(i){this.dispose(),this.width=i.width,this.height=i.height,this.depth=i.depth,this.scissor.copy(i.scissor),this.scissorTest=i.scissorTest,this.viewport.copy(i.viewport),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,i.depthTexture!==null&&(this.depthTexture=i.depthTexture.clone()),this.texture.length=0;for(let e=0,t=i.texture.length;e<t;e++)this.texture[e]=i.texture[e].clone(),this.texture[e].isRenderTargetTexture=!0;return this}};function Gm(i,e,t){if(e.getQueryParameter(i,e.QUERY_RESULT_AVAILABLE)){let r=e.getQueryParameter(i,e.QUERY_RESULT)/1e6;t.lastTime=t.lastTime===0?r:t.timeRollingAverage*t.lastTime+(1-t.timeRollingAverage)*r}else setTimeout(()=>{Gm(i,e,t)},1)}var gi={Default:1,Log:2,Reverse:3},ou=class extends Qi{constructor(e,t,n=512,s=512){super(),this.width=Math.floor(n),this.height=Math.floor(s),this.clear=!0,this._neuralReplaced={},this.camera=t,this.scene=e,this.configuration=new Proxy({aoSamples:16,aoRadius:5,aoTones:0,denoiseSamples:8,denoiseRadius:12,distanceFalloff:1,intensity:5,denoiseIterations:2,renderMode:0,biasOffset:0,biasMultiplier:0,color:new Pe(0,0,0),gammaCorrection:!0,depthBufferType:gi.Default,screenSpaceRadius:!1,halfRes:!1,depthAwareUpsampling:!0,autoRenderBeauty:!0,colorMultiply:!0,transparencyAware:!1,stencil:!1,accumulate:!1,neuralDenoise:!1,depthMips:!0},{set:(r,a,o)=>{if(a==="depthAwareUpsampling")return Ey(o),!0;let c=r.neuralDenoise?Sy(a,o):null;if(c)return console.error(c),!0;let l=r[a];if(r[a]=o,o.equals?o.equals(l)||this.firstFrame():l!==o&&this.firstFrame(),a==="aoSamples"&&l!==o&&(this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),r.neuralDenoise&&this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera)),a==="denoiseSamples"&&l!==o&&this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),a==="neuralDenoise"&&l!==o){let h=r.aoSamples;o?this._neuralReplaced=wy(r):(Ty(r,this._neuralReplaced),this._neuralReplaced={}),r.aoSamples!==h&&this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera)}return a==="halfRes"&&l!==o&&(this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),r.neuralDenoise&&this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureHalfResTargets(),this.configureEffectCompositer(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.setSize(this.width,this.height)),a==="transparencyAware"&&l!==o&&(this.autoDetectTransparency=!1,this.configureTransparencyTarget()),a==="stencil"&&l!==o&&(this.beautyRenderTarget.dispose(),this.beautyRenderTarget=new at(this.width,this.height,{minFilter:xt,magFilter:st,type:Pt,format:Vt,stencilBuffer:o}),this.beautyRenderTarget.depthTexture=new qi(this.width,this.height,o?_s:Pi),this.beautyRenderTarget.depthTexture.format=o?cn:Wi),!0}}),this.depthMipsSupported=!0,this.depthMipAtlas=new wd,this.samples=[],this.samplesDenoise=[],this.autoDetectTransparency=!0,this.frame=0,this.lastViewMatrix=new Le,this.lastProjectionMatrix=new Le,this.beautyRenderTarget=new at(this.width,this.height,{minFilter:xt,magFilter:st,type:Pt,format:Vt,stencilBuffer:!1}),this.beautyRenderTarget.depthTexture=new qi(this.width,this.height,Pi),this.beautyRenderTarget.depthTexture.format=Wi,this.configureEffectCompositer(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureSampleDependentPasses(),this.configureHalfResTargets(),this.detectTransparency(),this.configureTransparencyTarget(),this.writeTargetInternal=new at(this.width,this.height,{minFilter:xt,magFilter:xt,depthBuffer:!1,format:Vt}),this.readTargetInternal=new at(this.width,this.height,{minFilter:xt,magFilter:xt,depthBuffer:!1,format:Vt}),this.accumulationRenderTarget=new at(this.width,this.height,{minFilter:xt,magFilter:xt,depthBuffer:!1,format:Vt,type:Pt,stencilBuffer:!1,depthBuffer:!1,alpha:!0}),this.bluenoise=new ps(Fy,128,128),this.accumulationQuad=new Ss(new ot({uniforms:{frame:{value:0},tDiffuse:{value:null}},transparent:!0,opacity:1,vertexShader:`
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
                `})),this.bluenoise.colorSpace=Dn,this.bluenoise.wrapS=Bn,this.bluenoise.wrapT=Bn,this.bluenoise.minFilter=st,this.bluenoise.magFilter=st,this.bluenoise.needsUpdate=!0,this.lastTime=0,this.timeRollingAverage=.99,this._r=new Se,this._c=new Pe}configureDepthDownsample(){let e={...Iy};this.configuration.depthBufferType===gi.Reverse&&(e.fragmentShader=`#define REVERSEDEPTH
`+e.fragmentShader),this.depthDownsampleQuad?.dispose(),this.depthDownsampleQuad=new Ss(new ot(e))}configureHalfResTargets(){this.firstFrame(),this.configuration.halfRes?(this.depthDownsampleTarget=new Oy(Math.floor(this.width/2),Math.floor(this.height/2),2),"188"<=161&&(this.depthDownsampleTarget.textures=this.depthDownsampleTarget.texture),this.depthDownsampleTarget.textures[0].format=br,this.depthDownsampleTarget.textures[0].type=bi,this.depthDownsampleTarget.textures[0].minFilter=st,this.depthDownsampleTarget.textures[0].magFilter=st,this.depthDownsampleTarget.textures[0].depthBuffer=!1,this.depthDownsampleTarget.textures[1].format=Vt,this.depthDownsampleTarget.textures[1].type=Pt,this.depthDownsampleTarget.textures[1].minFilter=st,this.depthDownsampleTarget.textures[1].magFilter=st,this.depthDownsampleTarget.textures[1].depthBuffer=!1,this.configureDepthDownsample()):(this.depthDownsampleTarget&&(this.depthDownsampleTarget.dispose(),this.depthDownsampleTarget=null),this.depthDownsampleQuad&&(this.depthDownsampleQuad.dispose(),this.depthDownsampleQuad=null))}detectTransparency(){if(this.autoDetectTransparency){let e=!1;this.scene.traverse(t=>{t.material&&t.material.transparent&&(e=!0)}),this.configuration.transparencyAware=e}}configureTransparencyTarget(){this.configuration.transparencyAware?(this.transparencyRenderTargetDWFalse=new at(this.width,this.height,{minFilter:xt,magFilter:st,type:Pt,format:Vt}),this.transparencyRenderTargetDWTrue=new at(this.width,this.height,{minFilter:xt,magFilter:st,type:Pt,format:Vt}),this.transparencyRenderTargetDWTrue.depthTexture=new qi(this.width,this.height,Pi),this.depthCopyPass=new Ss(new ot({uniforms:{depthTexture:{value:this.depthTexture},reverseDepthBuffer:{value:this.configuration.depthBufferType===gi.Reverse}},vertexShader:`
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
                        `}))):(this.transparencyRenderTargetDWFalse&&(this.transparencyRenderTargetDWFalse.dispose(),this.transparencyRenderTargetDWFalse=null),this.transparencyRenderTargetDWTrue&&(this.transparencyRenderTargetDWTrue.dispose(),this.transparencyRenderTargetDWTrue=null),this.depthCopyPass&&(this.depthCopyPass.dispose(),this.depthCopyPass=null))}renderTransparency(e){let t=this.scene.background,n=e.getClearColor(new Pe),s=e.getClearAlpha(),r=new Map,a=e.autoClearDepth;this.scene.traverse(o=>{r.set(o,o.visible)}),this.scene.background=null,e.autoClearDepth=!1,e.setClearColor(new Pe(0,0,0),0),this.depthCopyPass.material.uniforms.depthTexture.value=this.beautyRenderTarget.depthTexture,this.depthCopyPass.material.uniforms.reverseDepthBuffer.value=this.configuration.depthBufferType===gi.Reverse,e.setRenderTarget(this.transparencyRenderTargetDWFalse),this.scene.traverse(o=>{o.material&&(o.visible=r.get(o)&&(o.material.transparent&&!o.material.depthWrite&&!o.userData.treatAsOpaque||!!o.userData.cannotReceiveAO))}),e.clear(!0,!0,!0),this.depthCopyPass.render(e),e.render(this.scene,this.camera),e.setRenderTarget(this.transparencyRenderTargetDWTrue),this.scene.traverse(o=>{o.material&&(o.visible=r.get(o)&&o.material.transparent&&o.material.depthWrite&&!o.userData.treatAsOpaque)}),e.clear(!0,!0,!0),this.depthCopyPass.render(e),e.render(this.scene,this.camera),this.scene.traverse(o=>{o.visible=r.get(o)}),e.setClearColor(n,s),this.scene.background=t,e.autoClearDepth=a}configureSampleDependentPasses(){this.firstFrame(),this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera)}configureAOPass(e=gi.Default,t=!1){this.firstFrame(),this.samples=this.generateHemisphereSamples(this.configuration.aoSamples);let n={...my};n.fragmentShader=n.fragmentShader.replace("16",this.configuration.aoSamples).replace("16.0",this.configuration.aoSamples+".0"),e===gi.Log?n.fragmentShader=`#define LOGDEPTH
`+n.fragmentShader:e===gi.Reverse&&(n.fragmentShader=`#define REVERSEDEPTH
`+n.fragmentShader),t&&(n.fragmentShader=`#define ORTHO
`+n.fragmentShader),this.configuration.halfRes&&(n.fragmentShader=`#define HALFRES
`+n.fragmentShader),this.depthMipsSupported&&(n.fragmentShader=`#define DEPTH_MIP
`+n.fragmentShader),this.effectShaderQuad?(this.effectShaderQuad.material.dispose(),this.effectShaderQuad.material=new ot(n)):this.effectShaderQuad=new Ss(new ot(n))}configureDenoisePass(e=gi.Default,t=!1){this.firstFrame(),this.samplesDenoise=this.generateDenoiseSamples(this.configuration.denoiseSamples,11);let n={...xy};n.fragmentShader=n.fragmentShader.replace("__N8AO_DENOISE_SAMPLES__",this.configuration.denoiseSamples);let s=this.configuration.neuralDenoise?My(this.configuration.aoSamples,this.configuration.denoiseSamples,this.configuration.halfRes):null;e===gi.Log?n.fragmentShader=`#define LOGDEPTH
`+n.fragmentShader:e===gi.Reverse&&(n.fragmentShader=`#define REVERSEDEPTH
`+n.fragmentShader),t&&(n.fragmentShader=`#define ORTHO
`+n.fragmentShader),this.standardDenoiseMaterial&&this.standardDenoiseMaterial.dispose(),this.neuralDenoiseMaterial&&this.neuralDenoiseMaterial.dispose(),this.standardDenoiseMaterial=new ot({...n,fragmentShader:n.fragmentShader.replace("__N8AO_NEURAL_DENOISE__","")}),this.neuralDenoiseMaterial=s?new ot({...n,glslVersion:ll,fragmentShader:`#define NEURAL_DENOISE
layout(location = 0) out highp vec4 neuralFragColor;
#define gl_FragColor neuralFragColor
`+n.fragmentShader.replace("__N8AO_NEURAL_DENOISE__",s)}):null,this.poissonBlurQuad?this.poissonBlurQuad.material=this.standardDenoiseMaterial:this.poissonBlurQuad=new Ss(this.standardDenoiseMaterial)}shouldUseNeuralDenoise(){return!!this.configuration.neuralDenoise&&this.neuralDenoiseMaterial!==null}get effectiveConfiguration(){return Ay(this)}configureEffectCompositer(e=gi.Default,t=!1){this.firstFrame();let n={...gy};e===gi.Log?n.fragmentShader=`#define LOGDEPTH
`+n.fragmentShader:e===gi.Reverse&&(n.fragmentShader=`#define REVERSEDEPTH
`+n.fragmentShader),t&&(n.fragmentShader=`#define ORTHO
`+n.fragmentShader),this.configuration.halfRes&&(n.fragmentShader=`#define HALFRES
`+n.fragmentShader),this.standardCompositerMaterial?.dispose(),this.neuralCompositerMaterial?.dispose(),this.standardCompositerMaterial=new ot({...n,fragmentShader:n.fragmentShader.replace("__N8AO_NEURAL_UPSAMPLE__","")}),this.neuralCompositerMaterial=this.configuration.halfRes?new ot({...n,fragmentShader:`#define NEURAL_UPSAMPLE
`+n.fragmentShader.replace("__N8AO_NEURAL_UPSAMPLE__",Py)}):null,this.effectCompositerQuad?this.effectCompositerQuad.material=this.standardCompositerMaterial:this.effectCompositerQuad=new Ss(this.standardCompositerMaterial)}generateHemisphereSamples(e){let t=[];for(let n=0;n<e;n++){let s=2.399963*n,r=Math.sqrt(n+.5)/Math.sqrt(e),a=r*Math.cos(s),o=r*Math.sin(s),c=Math.sqrt(1-(a*a+o*o));t.push(new O(a,o,c))}return t}generateDenoiseSamples(e,t){let n=2*Math.PI*t/e,s=1/e,r=s,a=[],o=s,c=0;for(let l=0;l<e;l++)a.push(new Se(Math.cos(c),Math.sin(c)).multiplyScalar(Math.pow(o,.75))),o+=r,c+=n;return a}setSize(e,t){this.firstFrame(),this.width=Math.floor(e),this.height=Math.floor(t);let n=this.configuration.halfRes?Math.floor(this.width/2):this.width,s=this.configuration.halfRes?Math.floor(this.height/2):this.height;this.beautyRenderTarget.setSize(this.width,this.height),this.writeTargetInternal.setSize(n,s),this.readTargetInternal.setSize(n,s),this.accumulationRenderTarget.setSize(n,s),this.configuration.halfRes&&this.depthDownsampleTarget.setSize(n,s),this.configuration.transparencyAware&&(this.transparencyRenderTargetDWFalse.setSize(this.width,this.height),this.transparencyRenderTargetDWTrue.setSize(this.width,this.height))}firstFrame(){this.needsFrame=!0}render(e,t,n,s,r){let o=e.capabilities.reversedDepthBuffer===!0||e.capabilities.reverseDepthBuffer===!0?gi.Reverse:e.capabilities.logarithmicDepthBuffer?gi.Log:gi.Default;this.configuration.depthBufferType!==o&&(this.configuration.depthBufferType=o,this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureEffectCompositer(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configuration.halfRes&&this.configureDepthDownsample());let c=!!this.configuration.depthMips&&e.extensions.has("EXT_color_buffer_float");this.depthMipsSupported!==c&&(this.depthMipsSupported=c,this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),c||(this.effectShaderQuad.material.uniforms.depthMipAtlas.value=null,this.depthMipAtlas.releaseTarget())),this.detectTransparency(),this.camera.updateMatrixWorld(),this.lastViewMatrix.equals(this.camera.matrixWorldInverse)&&this.lastProjectionMatrix.equals(this.camera.projectionMatrix)&&this.configuration.accumulate&&!this.needsFrame?this.frame++:(this.configuration.accumulate&&(e.setRenderTarget(this.accumulationRenderTarget),e.clear(!0,!0,!0)),this.frame=0,this.needsFrame=!1),this.lastViewMatrix.copy(this.camera.matrixWorldInverse),this.lastProjectionMatrix.copy(this.camera.projectionMatrix);let l,h,m;this.debugMode&&(l=e.getContext(),h=l.getExtension("EXT_disjoint_timer_query_webgl2"),h===null&&(console.error("EXT_disjoint_timer_query_webgl2 not available, disabling debug mode."),this.debugMode=!1)),this.configuration.autoRenderBeauty&&(e.setRenderTarget(this.beautyRenderTarget),e.render(this.scene,this.camera),this.configuration.transparencyAware&&this.renderTransparency(e)),this.debugMode&&(m=l.createQuery(),l.beginQuery(h.TIME_ELAPSED_EXT,m));let f=e.xr.enabled;e.xr.enabled=!1,this._r.set(this.width,this.height);let u=this.configuration.aoRadius;if(this.configuration.halfRes&&this.configuration.screenSpaceRadius&&(u*=.5),this.frame<1024/this.configuration.aoSamples){if(this.configuration.halfRes&&(e.setRenderTarget(this.depthDownsampleTarget),this.depthDownsampleQuad.material.uniforms.sceneDepth.value=this.beautyRenderTarget.depthTexture,this.depthDownsampleQuad.material.uniforms.resolution.value=this._r,this.depthDownsampleQuad.material.uniforms.near.value=this.camera.near,this.depthDownsampleQuad.material.uniforms.far.value=this.camera.far,this.depthDownsampleQuad.material.uniforms.projectionMatrixInv.value=this.camera.projectionMatrixInverse,this.depthDownsampleQuad.material.uniforms.projMat.value=this.camera.projectionMatrix,this.depthDownsampleQuad.material.uniforms.viewMatrixInv.value=this.camera.matrixWorld,this.depthDownsampleQuad.material.uniforms.logDepth.value=this.configuration.depthBufferType===gi.Log,this.depthDownsampleQuad.material.uniforms.ortho.value=this.camera.isOrthographicCamera,this.depthDownsampleQuad.render(e)),this.depthMipsSupported){let v=this.configuration.halfRes?this.depthDownsampleTarget.textures[0]:this.beautyRenderTarget.depthTexture,g=this.configuration.halfRes?Math.floor(this._r.x/2):this._r.x,d=this.configuration.halfRes?Math.floor(this._r.y/2):this._r.y;this.depthMipAtlas.update(e,v,g,d),this.effectShaderQuad.material.uniforms.depthMipAtlas.value=this.depthMipAtlas.target.texture,this.effectShaderQuad.material.uniforms.depthMipLevels.value=this.depthMipAtlas.levels}this.effectShaderQuad.material.uniforms.sceneDiffuse.value=this.beautyRenderTarget.texture,this.effectShaderQuad.material.uniforms.sceneDepth.value=this.configuration.halfRes?this.depthDownsampleTarget.textures[0]:this.beautyRenderTarget.depthTexture,this.effectShaderQuad.material.uniforms.sceneNormal.value=this.configuration.halfRes?this.depthDownsampleTarget.textures[1]:null,this.effectShaderQuad.material.uniforms.projMat.value=this.camera.projectionMatrix,this.effectShaderQuad.material.uniforms.viewMat.value=this.camera.matrixWorldInverse,this.effectShaderQuad.material.uniforms.projViewMat.value=this.camera.projectionMatrix.clone().multiply(this.camera.matrixWorldInverse.clone()),this.effectShaderQuad.material.uniforms.projectionMatrixInv.value=this.camera.projectionMatrixInverse,this.effectShaderQuad.material.uniforms.viewMatrixInv.value=this.camera.matrixWorld,this.effectShaderQuad.material.uniforms.cameraPos.value=this.camera.getWorldPosition(new O),this.effectShaderQuad.material.uniforms.biasAdjustment.value=new Se(this.configuration.biasOffset,this.configuration.biasMultiplier),this.effectShaderQuad.material.uniforms.resolution.value=this.configuration.halfRes?this._r.clone().multiplyScalar(.5).floor():this._r,this.effectShaderQuad.material.uniforms.time.value=performance.now()/1e3,this.effectShaderQuad.material.uniforms.samples.value=this.samples,this.effectShaderQuad.material.uniforms.bluenoise.value=this.bluenoise,this.effectShaderQuad.material.uniforms.radius.value=u,this.effectShaderQuad.material.uniforms.distanceFalloff.value=this.configuration.distanceFalloff,this.effectShaderQuad.material.uniforms.near.value=this.camera.near,this.effectShaderQuad.material.uniforms.far.value=this.camera.far,this.effectShaderQuad.material.uniforms.ortho.value=this.camera.isOrthographicCamera,this.effectShaderQuad.material.uniforms.screenSpaceRadius.value=this.configuration.screenSpaceRadius,this.effectShaderQuad.material.uniforms.frame.value=this.frame,e.setRenderTarget(this.writeTargetInternal),this.effectShaderQuad.render(e);let p=this.shouldUseNeuralDenoise();for(let v=0;v<this.configuration.denoiseIterations;v++)[this.writeTargetInternal,this.readTargetInternal]=[this.readTargetInternal,this.writeTargetInternal],this.poissonBlurQuad.material=p&&v===1?this.neuralDenoiseMaterial:this.standardDenoiseMaterial,this.poissonBlurQuad.material.uniforms.tDiffuse.value=this.readTargetInternal.texture,this.poissonBlurQuad.material.uniforms.sceneDepth.value=this.configuration.halfRes?this.depthDownsampleTarget.textures[0]:this.beautyRenderTarget.depthTexture,this.poissonBlurQuad.material.uniforms.projMat.value=this.camera.projectionMatrix,this.poissonBlurQuad.material.uniforms.viewMat.value=this.camera.matrixWorldInverse,this.poissonBlurQuad.material.uniforms.projectionMatrixInv.value=this.camera.projectionMatrixInverse,this.poissonBlurQuad.material.uniforms.viewMatrixInv.value=this.camera.matrixWorld,this.poissonBlurQuad.material.uniforms.cameraPos.value=this.camera.getWorldPosition(new O),this.poissonBlurQuad.material.uniforms.resolution.value=this.configuration.halfRes?this._r.clone().multiplyScalar(.5).floor():this._r,this.poissonBlurQuad.material.uniforms.time.value=performance.now()/1e3,this.poissonBlurQuad.material.uniforms.blueNoise.value=this.bluenoise,this.poissonBlurQuad.material.uniforms.radius.value=this.configuration.denoiseRadius*(this.configuration.halfRes&&!p?.5:1),this.poissonBlurQuad.material.uniforms.worldRadius.value=u,this.poissonBlurQuad.material.uniforms.distanceFalloff.value=this.configuration.distanceFalloff,this.poissonBlurQuad.material.uniforms.index.value=v,this.poissonBlurQuad.material.uniforms.poissonDisk.value=this.samplesDenoise,this.poissonBlurQuad.material.uniforms.near.value=this.camera.near,this.poissonBlurQuad.material.uniforms.far.value=this.camera.far,this.poissonBlurQuad.material.uniforms.screenSpaceRadius.value=this.configuration.screenSpaceRadius,e.setRenderTarget(this.writeTargetInternal),this.poissonBlurQuad.render(e);if(this.configuration.accumulate){e.setRenderTarget(this.accumulationRenderTarget);let v=e.autoClear;e.autoClear=!1,this.accumulationQuad.material.uniforms.tDiffuse.value=this.writeTargetInternal.texture,this.accumulationQuad.material.uniforms.frame.value=this.frame,this.accumulationQuad.render(e),e.autoClear=v}}this.effectCompositerQuad.material=this.neuralCompositerMaterial&&this.shouldUseNeuralDenoise()?this.neuralCompositerMaterial:this.standardCompositerMaterial,this.configuration.transparencyAware&&(this.effectCompositerQuad.material.uniforms.transparencyDWFalse.value=this.transparencyRenderTargetDWFalse.texture,this.effectCompositerQuad.material.uniforms.transparencyDWTrue.value=this.transparencyRenderTargetDWTrue.texture,this.effectCompositerQuad.material.uniforms.transparencyDWTrueDepth.value=this.transparencyRenderTargetDWTrue.depthTexture,this.effectCompositerQuad.material.uniforms.transparencyAware.value=!0),this.effectCompositerQuad.material.uniforms.sceneDiffuse.value=this.beautyRenderTarget.texture,this.effectCompositerQuad.material.uniforms.sceneDepth.value=this.beautyRenderTarget.depthTexture,this.effectCompositerQuad.material.uniforms.aoTones.value=this.configuration.aoTones,this.effectCompositerQuad.material.uniforms.near.value=this.camera.near,this.effectCompositerQuad.material.uniforms.far.value=this.camera.far,this.effectCompositerQuad.material.uniforms.projectionMatrixInv.value=this.camera.projectionMatrixInverse,this.effectCompositerQuad.material.uniforms.ortho.value=this.camera.isOrthographicCamera,this.effectCompositerQuad.material.uniforms.downsampledDepth.value=this.configuration.halfRes?this.depthDownsampleTarget.textures[0]:this.beautyRenderTarget.depthTexture,this.effectCompositerQuad.material.uniforms.resolution.value=this._r,this.effectCompositerQuad.material.uniforms.blueNoise.value=this.bluenoise,this.effectCompositerQuad.material.uniforms.intensity.value=this.configuration.intensity,this.effectCompositerQuad.material.uniforms.renderMode.value=this.configuration.renderMode,this.effectCompositerQuad.material.uniforms.screenSpaceRadius.value=this.configuration.screenSpaceRadius,this.effectCompositerQuad.material.uniforms.radius.value=u,this.effectCompositerQuad.material.uniforms.distanceFalloff.value=this.configuration.distanceFalloff,this.effectCompositerQuad.material.uniforms.gammaCorrection.value=this.configuration.gammaCorrection,this.effectCompositerQuad.material.uniforms.tDiffuse.value=this.configuration.accumulate?this.accumulationRenderTarget.texture:this.writeTargetInternal.texture,this.effectCompositerQuad.material.uniforms.color.value=this._c.copy(this.configuration.color).convertSRGBToLinear(),this.effectCompositerQuad.material.uniforms.colorMultiply.value=this.configuration.colorMultiply,this.effectCompositerQuad.material.uniforms.fog.value=!!this.scene.fog,this.scene.fog&&(this.scene.fog.isFog?(this.effectCompositerQuad.material.uniforms.fogExp.value=!1,this.effectCompositerQuad.material.uniforms.fogNear.value=this.scene.fog.near,this.effectCompositerQuad.material.uniforms.fogFar.value=this.scene.fog.far):this.scene.fog.isFogExp2?(this.effectCompositerQuad.material.uniforms.fogExp.value=!0,this.effectCompositerQuad.material.uniforms.fogDensity.value=this.scene.fog.density):console.error(`Unsupported fog type ${this.scene.fog.constructor.name} in SSAOPass.`)),e.setRenderTarget(this.renderToScreen?null:t),this.effectCompositerQuad.render(e),this.debugMode&&(l.endQuery(h.TIME_ELAPSED_EXT),Gm(m,l,this)),e.xr.enabled=f}enableDebugMode(){this.debugMode=!0}disableDebugMode(){this.debugMode=!1}setDisplayMode(e){this.configuration.renderMode=["Combined","AO","No AO","Split","Split AO"].indexOf(e)}setQualityMode(e){e==="Performance"?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=8,this.configuration.denoiseSamples=4,this.configuration.denoiseRadius=12,this.configuration.denoiseIterations=2):e==="Low"?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=16,this.configuration.denoiseSamples=4,this.configuration.denoiseRadius=12,this.configuration.denoiseIterations=2):e==="Medium"?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=16,this.configuration.denoiseSamples=8,this.configuration.denoiseRadius=12,this.configuration.denoiseIterations=2):e==="High"?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=64,this.configuration.denoiseSamples=8,this.configuration.denoiseRadius=6,this.configuration.denoiseIterations=2):e==="Ultra"?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=64,this.configuration.denoiseSamples=16,this.configuration.denoiseRadius=6,this.configuration.denoiseIterations=2):["Neural-Performance","Neural-Low","Neural-Medium","Neural-High"].includes(e)&&(this.configuration.neuralDenoise=!0,[this.configuration.aoSamples,this.configuration.denoiseSamples]={"Neural-Performance":[8,4],"Neural-Low":[16,4],"Neural-Medium":[16,8],"Neural-High":[16,16]}[e])}};var{W:St,H:Ge,D:Ii}=as;var Pd=6,By=i=>[(i>>16&255)/255,(i>>8&255)/255,(i&255)/255].map(e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4),Hm={},Vm=i=>Hm[i]||(Hm[i]=By(i)),Fa=(i,e,t,n=0)=>{let s=Math.imul(i*73856093^e*19349663^t*83492791^n*2654435761,1597334677);return s^=s>>>15,s=Math.imul(s,2246822519),((s^s>>>13)>>>0)/4294967296},fn=class{constructor(){this.b=Array.from({length:Pd},()=>({p:[],n:[],c:[]})),this.m=null,this.lamps=[]}tri(e,t,n,s,r,a=1){let o=this.b[e],c=n[0]-t[0],l=n[1]-t[1],h=n[2]-t[2],m=s[0]-t[0],f=s[1]-t[1],u=s[2]-t[2],p=l*u-h*f,v=h*m-c*u,g=c*f-l*m,d=Math.hypot(p,v,g)||1;p/=d,v/=d,g/=d;let y=Vm(r);for(let E of[t,n,s])o.p.push(E[0],E[1],E[2]),o.n.push(p,v,g),o.c.push(y[0]*a,y[1]*a,y[2]*a)}quad(e,t,n,s,r,a,o){this.tri(e,t,n,s,a,o),this.tri(e,t,s,r,a,o)}sq(e,t,n,s,r=1){let a=this.b[e],o=Vm(s);for(let c of[0,1,2,0,2,3]){a.p.push(...t[c]),a.n.push(...n[c]);let l=Array.isArray(r)?r[c]:r;a.c.push(o[0]*l,o[1]*l,o[2]*l)}}bar(e,t,n,s,r,a,o=[0,1,0],c=1){let l=n[0]-t[0],h=n[1]-t[1],m=n[2]-t[2],f=Math.hypot(l,h,m)||1;l/=f,h/=f,m/=f;let u=h*o[2]-m*o[1],p=m*o[0]-l*o[2],v=l*o[1]-h*o[0],g=Math.hypot(u,p,v);g<1e-4?(u=1,p=v=0):(u/=g,p/=g,v/=g);let d=p*m-v*h,y=v*l-u*m,E=u*h-p*l,M=Math.min(s,r)*.16,b=(A,N,L)=>[A[0]+u*N+d*L,A[1]+p*N+y*L,A[2]+v*N+E*L],_=s/2,x=r/2,S=Math.min(s,r)>.07?[[_-M,-x],[_,-x+M],[_,x-M],[_-M,x],[-_+M,x],[-_,x-M],[-_,-x+M],[-_+M,-x]]:[[_,-x],[_,x],[-_,x],[-_,-x]],R=S.length;for(let A=0;A<R;A++){let[N,L]=S[A],[I,U]=S[(A+1)%R];this.quad(e,b(t,N,L),b(t,I,U),b(n,I,U),b(n,N,L),a,c)}for(let A=1;A<R-1;A++)this.tri(e,b(t,...S[0]),b(t,...S[A+1]),b(t,...S[A]),a,c),this.tri(e,b(n,...S[0]),b(n,...S[A]),b(n,...S[A+1]),a,c)}box(e,t,n,s,r,a,o,c,l){let h=(s+o)/2,m=(n+a)/2,f=(t+r)/2;r-t>=o-s?this.bar(e,[t,m,h],[r,m,h],o-s,a-n,c,[0,1,0],l):this.bar(e,[f,m,s],[f,m,o],r-t,a-n,c,[0,1,0],l)}cyl(e,t,n,s,r,a,o,c,l=8,h=1){for(let m=0;m<l;m++){let f=m/l*6.2832,u=(m+1)/l*6.2832,p=[Math.cos(f),0,Math.sin(f)],v=[Math.cos(u),0,Math.sin(u)];this.sq(e,[[t+p[0]*a,n,r+p[2]*a],[t+p[0]*o,s,r+p[2]*o],[t+v[0]*o,s,r+v[2]*o],[t+v[0]*a,n,r+v[2]*a]],[p,p,v,v],c,h),this.tri(e,[t,s,r],[t+v[0]*o,s,r+v[2]*o],[t+p[0]*o,s,r+p[2]*o],c,h)}}lathe(e,t,n,s,r,a,o=10,c=1){for(let l=0;l<r.length-1;l++){let[h,m]=r[l],[f,u]=r[l+1],p=Math.hypot(u-m,h-f)||1,v=(h-f)/p,g=(u-m)/p;for(let d=0;d<o;d++){let y=d/o*6.2832,E=(d+1)/o*6.2832,M=[Math.cos(y),Math.sin(y)],b=[Math.cos(E),Math.sin(E)],_=(S,R,A)=>[t+S[0]*R,n+A,s+S[1]*R],x=S=>[S[0]*g,v,S[1]*g];this.sq(e,[_(M,h,m),_(M,f,u),_(b,f,u),_(b,h,m)],[x(M),x(M),x(b),x(b)],a,c)}}}lantern(e,t,n,s=1,r=15220778){this.bar(0,[e,t+.52*s,n],[e,t+.3*s,n],.025,.025,2759186),this.lathe(4,e,t,n,[[.09,-.2],[.2,-.13],[.25,0],[.2,.13],[.09,.2]].map(a=>[a[0]*s,a[1]*s]),r,9),this.cyl(0,e,t+.19*s,t+.24*s,n,.1*s,.1*s,13081146,7),this.cyl(0,e,t-.24*s,t-.19*s,n,.1*s,.1*s,13081146,7),this.bar(5,[e,t-.24*s,n],[e,t-.46*s,n],.05*s,.05*s,14197306),this.lamps.push([e,t,n,s])}},un=6962466,hi=9066032,pt=4400666,Ar=10234654,Rd=15260349,Wm=9275260,Cd=16768926,gl={blue:[3432570,2641510,2047314],g:[4608602,3621450,2897212],gold:[12158255,10119714,8213018],green:[4156248,3233606,2442551]};function cu(i,e,t,n,s,r,a,o,c){let l=Math.hypot(t[0]-e[0],t[2]-e[2]),h=Math.max(1,Math.round(l/.3)),m=6,f=gl[o],u=(d,y)=>{let E=(e[0]+(t[0]-e[0])*d)*(1-y)+(n[0]+(s[0]-n[0])*d)*y,M=(e[2]+(t[2]-e[2])*d)*(1-y)+(n[2]+(s[2]-n[2])*d)*y,b=e[1]+(n[1]-e[1])*y-r*Math.sin(y*Math.PI)*(1-y*.35),_=a[0]*Math.max(0,1-d*l/1.7)**2.2+a[1]*Math.max(0,1-(1-d)*l/1.7)**2.2;return[E,b+_*(1-y)**2,M]},p=Math.max(2,h),v=(d,y)=>{let M=u(d,y),b=u(Math.min(1,d+.02),y),_=u(d,Math.min(1,y+.02)),x=d+.02>1?u(d-.02,y):null,S=y+.02>1?u(d,y-.02):null,R=x?[M[0]-x[0],M[1]-x[1],M[2]-x[2]]:[b[0]-M[0],b[1]-M[1],b[2]-M[2]],A=S?[M[0]-S[0],M[1]-S[1],M[2]-S[2]]:[_[0]-M[0],_[1]-M[1],_[2]-M[2]],N=R[1]*A[2]-R[2]*A[1],L=R[2]*A[0]-R[0]*A[2],I=R[0]*A[1]-R[1]*A[0],U=Math.hypot(N,L,I)||1,G=L<0?-1/U:1/U;return[N*G,L*G,I*G]},g=[t[0]-e[0],t[2]-e[2]].map(d=>d/(l||1));for(let d=0;d<p;d++)for(let y=0;y<m;y++){let E=d/p,M=(d+1)/p,b=y/m,_=(y+1)/m,x=[u(E,b),u(M,b),u(M,_),u(E,_)],S=[v(E,b),v(M,b),v(M,_),v(E,_)],R=(x[1][0]-x[0][0])*(x[3][2]-x[0][2])-(x[1][2]-x[0][2])*(x[3][0]-x[0][0]);R>0?i.sq(2,[x[0],x[3],x[2],x[1]],[S[0],S[3],S[2],S[1]],f[2]):i.sq(2,x,S,f[2]);let A=x.map(L=>[L[0],L[1]-.11,L[2]]),N=[0,-1,0];R>0?i.sq(0,A,[N,N,N,N],pt,.9):i.sq(0,[A[0],A[3],A[2],A[1]],[N,N,N,N],pt,.9)}for(let d=0;d<=h;d++){let y=d/h,E=f[(d*7+(e[0]*3|0))%5===0?1:0],M=.078,b=null;for(let S=0;S<=m;S++){let R=S/m,A=u(y,R),N=v(y,R),L=[0,1,2,3,4].map(I=>{let U=I/4*Math.PI,G=Math.cos(U)*M,j=Math.sin(U)*M;return{v:[A[0]+g[0]*G+N[0]*j,A[1]+N[1]*j,A[2]+g[1]*G+N[2]*j],n:[g[0]*Math.cos(U)+N[0]*Math.sin(U),N[1]*Math.sin(U),g[1]*Math.cos(U)+N[2]*Math.sin(U)]}});if(b)for(let I=0;I<4;I++){let U=b[I],G=b[I+1],j=L[I+1],V=L[I],Y=.88+.24*((d*13+S*7)%5)/5,W=[G.v[0]-U.v[0],G.v[1]-U.v[1],G.v[2]-U.v[2]],ee=[V.v[0]-U.v[0],V.v[1]-U.v[1],V.v[2]-U.v[2]],Z=W[1]*ee[2]-W[2]*ee[1],H=W[2]*ee[0]-W[0]*ee[2],te=W[0]*ee[1]-W[1]*ee[0];Z*U.n[0]+H*U.n[1]+te*U.n[2]>0?i.sq(2,[U.v,G.v,j.v,V.v],[U.n,G.n,j.n,V.n],E,Y):i.sq(2,[U.v,V.v,j.v,G.v],[U.n,V.n,j.n,G.n],E,Y)}b=L}let _=u(y,0),x=c;if(i.bar(2,[_[0]-x[0]*.02,_[1]+.02,_[2]-x[2]*.02],[_[0]+x[0]*.05,_[1]+.01,_[2]+x[2]*.05],.17,.17,f[1],[0,1,0]),d<h){let S=u((d+.5)/h,0);i.bar(2,[S[0],S[1]-.02,S[2]],[S[0]+x[0]*.05,S[1]-.03,S[2]+x[2]*.05],.15,.07,f[2])}}return u}function Dd(i,e,t,n,s,r=1){for(let a=0;a<e.length-1;a++)i.bar(2,e[a],e[a+1],t,n,gl[s][1],[0,1,0],r)}function ky(i,e,t,n,s,r,a,o,c=1){let l=e-a[0],h=t+a[1],m=n-a[2],f=s+a[3],u=h-l,p=f-m,v=u>=p*.92,g=v?p:u,d=v?u:p,y=g*.36*c+.35,E=Math.min(g*.27,d*.3),M=y*.46,b=Y=>a[Y]>.3?.55:.12,_=(l+h)/2,x=(m+f)/2,S=r-.1,R=v?(Y,W,ee)=>[l+Y,S+ee,m+W]:(Y,W,ee)=>[l+W,S+ee,m+Y],A=v?{u0:0,u1:1,v0:2,v1:3}:{u0:2,u1:3,v0:0,v1:1},N=(Y,W)=>v?[Y,0,W]:[W,0,Y],L=(Y,W)=>Math.min(b(A[Y]),b(A[W])),I=g/2,U=Math.min(E+.35,d/2-.02);for(let Y of[1,-1]){let W=Y>0?g:0,ee=Y>0?g-E:E,Z=L("u0",Y>0?"v1":"v0"),H=L("u1",Y>0?"v1":"v0");cu(i,R(0,W,0),R(d,W,0),R(E,ee,M),R(d-E,ee,M),.1,[Z,H],o,N(0,Y)),cu(i,R(U-.35-.22,ee,M-.02),R(d-U+.35+.22,ee,M-.02),R(U-.35-.22,I,y),R(d-U+.35+.22,I,y),.09,[0,0],o,N(0,Y))}for(let Y of[1,-1]){let W=Y>0?d:0,ee=Y>0?d-E:E,Z=L(Y>0?"u1":"u0","v0"),H=L(Y>0?"u1":"u0","v1");cu(i,R(W,0,0),R(W,g,0),R(ee,E,M),R(ee,g-E,M),.08,[Z,H],o,N(Y,0));let te=ee-Y*.06,D=R(te,E,M),k=R(te,g-E,M),J=R(te,I,y-.06);i.tri(1,D,k,J,12166531),i.tri(1,D,J,k,12166531);let oe=ee+Y*.16;i.bar(0,R(oe,E-.1,M-.02),R(oe,I,y-.02),.07,.2,Ar),i.bar(0,R(oe,g-E+.1,M-.02),R(oe,I,y-.02),.07,.2,Ar);for(let[re,Re,et]of[[0,E,Z],[g,g-E,H]]){let Ce=[R(ee,Re,M+.12)];for(let Xe=1;Xe<=5;Xe++){let Ut=Xe/5;Ce.push(R(ee+(W-ee)*Ut,Re+(re-Re)*Ut,M*(1-Ut)+.13-.1*Math.sin(Ut*3.1)+et*Ut*Ut))}let Ke=(W-ee)/E*.16,ft=(re-Re)/E*.16;et>.3&&(Ce.push(R(W+Ke,re+ft,.13+et*1.32)),Ce.push(R(W+Ke*1.6,re+ft*1.6,.13+et*1.8))),Dd(i,Ce,.16,.17,o)}}let G=U-.35-.26,j=R(G,I,y+.12),V=R(d-G,I,y+.12);i.bar(2,j,V,.2,.34,gl[o][1]),i.bar(2,[j[0],j[1]+.2,j[2]],[V[0],V[1]+.2,V[2]],.27,.09,gl[o][0]);for(let[Y,W]of[[G,-1],[d-G,1]]){let ee=[[0,.1],[.12,.4],[.02,.66],[-.16,.74]].map(([Z,H])=>R(Y+W*Z,I,y+.1+H));Dd(i,ee,.15,.2,o)}if(c>1.05){let Y=R(d/2,I,y+.36);i.lathe(2,Y[0],Y[1],Y[2],[[.16,0],[.24,.1],[.1,.24],[.18,.38],[.02,.7]],13212218,8)}}function Ed(i,e,t,n,s,r,a,o,c,l,h){let m=[a,0,o],f=Math.hypot(s-e,r-n),u=(s-e)/f,p=(r-n)/f,v=[e+a*h-u*(c?h:0),t-.42,n+o*h-p*(c?h:0)],g=[s+a*h+u*(l?h:0),t-.42,r+o*h+p*(l?h:0)];cu(i,v,g,[e,t+.12,n],[s,t+.12,r],.06,[c?.42:0,l?.42:0],"g",m);for(let[d,y,E,M]of[[c,v,[e,t+.2,n],-1],[l,g,[s,t+.2,r],1]])if(d){let b=_=>[E[0]+(y[0]-E[0])*_,E[1]+(y[1]-E[1])*_-.06*Math.sin(_*3.1)+.5*_**3,E[2]+(y[2]-E[2])*_];Dd(i,[0,.3,.6,.85,1.08,1.2].map(b),.13,.14,"g")}i.bar(2,[e,t+.17,n],[s,t+.17,r],.12,.14,gl.g[1])}function ws(i,e,t,n,s,r,a){i.quad(3,e(0,0,0),e(t,0,0),e(t,n,0),e(0,n,0),Cd),i.quad(3,e(0,0,-.05),e(0,n,-.05),e(t,n,-.05),e(t,0,-.05),Cd);let o=.05,c=(l,h,m=o)=>i.bar(0,e(...l,.03),e(...h,.03),m,m,a);c([0,0],[t,0],.1),c([0,n],[t,n],.1),c([0,0],[0,n],.1),c([t,0],[t,n],.1);for(let l=1;l<s;l++)c([t*l/s,0],[t*l/s,n],.035);for(let l=1;l<r;l++)c([0,n*l/r],[t,n*l/r],.035)}function lu(i,e,t,n,s,r){let a=Math.max(2,Math.round(t/.75)),o=(c,l,h,m=0)=>i.bar(0,e(...c,m),e(...l,m),h,h,s);o([0,n+.78],[t,n+.78],.085),o([0,n+.55],[t,n+.55],.045),o([0,n+.14],[t,n+.14],.055);for(let c=0;c<=a;c++)if(o([t*c/a,n],[t*c/a,n+.86],.075),c<a)for(let l=1;l<4;l++)o([t*(c+l/4)/a,n+.14],[t*(c+l/4)/a,n+.55],.03);r&&i.bar(0,e(.05,n+.36,-.18),e(t-.05,n+.36,-.18),.26,.05,hi)}function Ad(i,e,t,n,s,r,a){let o=Ge-.3,c=s==="stage"||s==="shrine"?Ar:un,l=(f,u,p)=>e(f,n+u,p),h=(f,u,p,v,g,d,y)=>{i.quad(g,l(f,u,0),l(p,u,0),l(p,v,0),l(f,v,0),d,y)},m=(f,u,p,v=c,g=.02)=>i.bar(0,l(...f,g),l(...u,g),p,p,v);if(m([0,.06],[t,.06],.14),m([0,o-.05],[t,o-.05],.2),a&&(s==="food"||s==="shop")){if(m([0,.82],[t,.82],.1,hi,.22),i.bar(0,l(.05,.42,.16),l(t-.05,.42,.16),.12,.78,hi),s==="food"){for(let v=0;v<3;v++){let g=l(.5+v*(t-1)/2,.87,.22);i.lathe(1,g[0],g[1],g[2],[[.1,0],[.17,.1],[.17,.12]],14673898,8)}let p=l(t*.5,.9,-.05);i.lathe(0,p[0],p[1],p[2],[[.3,0],[.32,.16],[.3,.2],[.32,.36],[.02,.46]],12159566,10)}else for(let p=0;p<6;p++){let v=l(.25+p*(t-.5)/5,.96,.2),g=[14174508,15118908,4161414,13200010][(p+(r*7|0))%4];i.lathe(5,v[0],v[1],v[2],[[.05,-.1],[.12,0],[.12,.1],[.04,.2]],g,7)}let f=7,u=s==="food"?[12728870,15786692]:[3108728,15786692];for(let p=0;p<f;p++){let v=t*p/f,g=t*(p+1)/f,d=l(v,o-.12,.05),y=l(g,o-.12,.05),E=l(g,o-.5,.42),M=l(v,o-.5,.42),b=l((v+g)/2,o-.7,.44);i.quad(5,d,M,E,y,u[p%2]),i.quad(5,d,y,E,M,u[p%2],.6),i.tri(5,M,b,E,u[p%2]),i.tri(5,M,E,b,u[p%2])}return}if(a&&s==="stage"){for(let f of[0,1])for(let u=0;u<3;u++){let p=f?t-.12-u*.14:.12+u*.14,v=l(p,.1,.1+u%2*.08),g=l(p+(f?.3:-.02)*0,o-.2,.1+u%2*.08);i.bar(5,v,g,.15,.07,u%2?11740700:9182232)}m([0,o-.3],[t,o-.3],.22,13079090,.12);return}if(s==="bath"){let f=Math.round(t/.24);for(let u=0;u<f;u++)m([t*(u+.5)/f,.1],[t*(u+.5)/f,o-.1],.2,u%3?hi:8146476,-.06);if(a){let u=l(t/2,.1,.06),p=.95;i.quad(5,l(t/2-p/2,.1,.08),l(t/2+p/2,.1,.08),l(t/2+p/2,1.75,.08),l(t/2-p/2,1.75,.08),3430510),ws(i,(v,g,d)=>l(.16+v,1.25+g,d+.06),.62,.5,3,2,pt),ws(i,(v,g,d)=>l(t-.78+v,1.25+g,d+.06),.62,.5,3,2,pt)}return}if(s==="shrine"){if(h(0,0,t,o,1,10697256),a){for(let f=0;f<4;f++)ws(i,(u,p,v)=>l(t/2-.98+f*.49+u,.55+p,v+.03),.47,1.35,2,5,8134422);for(let f=0;f<4;f++)i.bar(0,l(t/2-.98+f*.49+.235,.3,.03),l(t/2-.98+f*.49+.235,.5,.03),.42,.04,8134422)}return}if(s==="home"){if(h(0,0,t,o,1,15326400),m([0,.62],[t,.62],.08),a){let f=t/2;for(let u of[-1,1]){let p=f+u*.33;i.bar(0,l(p,.06,.05),l(p,1.72,.05),.62,.06,9187106);for(let v=0;v<3;v++)for(let g=0;g<2;g++)i.bar(2,l(p-.16+g*.32,.5+v*.42,.09),l(p-.16+g*.32,.56+v*.42,.09),.06,.04,14262586);ws(i,(v,g,d)=>l(f+u*(f-.42)-.33+v,.8+g,d+.02),.66,1.05,4,4,c)}m([f-.72,1.76],[f+.72,1.76],.12,9187106,.06),i.bar(0,l(f-.55,2.02,.12),l(f+.55,2.02,.12),.34,.07,1912634,[0,0,1]),i.bar(2,l(f-.4,2.02,.17),l(f+.4,2.02,.17),.05,.02,14723902)}else ws(i,(f,u,p)=>l(t/2-.5+f,.85+u,p+.02),1,1,4,4,c);return}if(s==="tea"){if(a||r>.3){let f=Math.max(2,Math.round(t/.72)),u=t/f;for(let p=0;p<f;p++)ws(i,(v,g,d)=>l(p*u+.04+v,.78+g,d),u-.08,1.3,3,4,c),i.bar(0,l(p*u+u/2,.16,0),l(p*u+u/2,.7,0),u-.1,.05,hi)}else h(0,0,t,o,1,Rd),ws(i,(f,u,p)=>l(t/2-.5+f,.9+u,p+.02),1,1,4,4,c);return}if(h(0,0,t,o,1,Rd),m([t*.5,0],[t*.5,.62],.07),m([0,.66],[t,.66],.08),r<.3){let u=t/2,p=1.33,v=16;for(let g=0;g<v;g++){let d=g/v*6.2832,y=(g+1)/v*6.2832;i.tri(3,l(u,p,.02),l(u+Math.cos(d)*.62,p+Math.sin(d)*.62,.02),l(u+Math.cos(y)*.62,p+Math.sin(y)*.62,.02),Cd),i.bar(0,l(u+Math.cos(d)*.62,p+Math.sin(d)*.62,.04),l(u+Math.cos(y)*.62,p+Math.sin(y)*.62,.04),.1,.1,c)}m([u-.62,p],[u+.62,p],.04,c,.04),m([u,p-.62],[u,p+.62],.04,c,.04)}else{let f=a?.74:.5;ws(i,(u,p,v)=>l(.24+u,.82+p,v+.02),f,1.05,3,4,c),ws(i,(u,p,v)=>l(t-.24-f+u,.82+p,v+.02),f,1.05,3,4,c)}}var xl={food:1,shop:1,stage:1};function qm(i,e,t,n){if(i==="home")return[];let s=e*St,r=t*Ge,a=n*Ii,o=Math.PI,c=(l,h,m)=>s+h+l*m;return i==="tea"?[[s+.72,r+.44,a+1.2,o/2,1],[s+2.28,r+.44,a+1.2,-o/2,1],[s+1.5,r+.44,a+.5,0,1]]:i==="food"?[0,2,1,3].map(l=>[c(l,.42,.72),r+.5,a+2.62,o,1]):i==="shop"?[0,1,2].map(l=>[c(l,.6,.9),r,a+2.6,o+(l-1)*.3,0]):i==="inn"?[[s+1,r+.66,a+.7,0,3]]:i==="bath"?[[s+.85,r-.04,a+1.05,.6,4],[s+2.15,r-.04,a+1.05,-.6,4],[s+1.5,r-.04,a+.66,0,4]]:i==="stage"?[0,1,2,3,4,5,6].map(l=>[c(l,.3,.4),r+(l%2?.02:.3),a+(l%2?2.38:2.72),o,l%2?2:1]):i==="shrine"?[0,1,2,3].map(l=>[c(l,.48,.68),r+.1,a+1.72,o,2]):[]}var Ua=["waiter","lady","scholar","porter"];function Xm(i,e){let t=[];if(e&&i.t==="home"){let a=e.min>1290||e.min<420,o=e.staff.filter(h=>!(e.out&&e.out.w===h.id)&&!(h.r===0&&!a)&&a),c=e.rooms.filter(h=>h.t==="home").flatMap(h=>h.cells),l=c.indexOf(i.cells[0]);return i.cells.forEach((h,m)=>{let[f,u,p]=rt(h);for(let v=0;v<2;v++){let g=o[(l+m)*2+v];g&&t.push([f*St+(v?2.25:1.5),u*Ge,p*Ii+1.35,v?-.5:.3,Ua[g.m],0,g])}}),t}let n=e&&!e.free?_n(e,i):null;if(n&&!n.length)return t;let s=a=>n?Ua[n[a%n.length].m]:"waiter",r=Math.PI;for(let a of i.cells){let[o,c,l]=rt(a),h=o-i.x,m=o*St,f=c*Ge,u=l*Ii,p=v=>n?n[v%n.length]:null;i.t==="food"&&h%2===0&&t.push([m+1.9,f,u+1.35,0,s(h),6,p(h)]),i.t==="shop"&&h%2===0&&t.push([m+1.5,f,u+1.4,0,s(h),6,p(h)]),i.t==="tea"&&h===0&&t.push([m+2.52,f,u+.42,-.6,s(h),6,p(0)]),["inn","bath","shrine"].includes(i.t)&&h===0&&n&&t.push([m+2.6,f,u+1.5,-.7,s(0),0,p(0)]),i.t==="stage"&&t.push([m+(h%2?1.1:1.6),f+.52,u+1.3,0,h%3===1?"scholar":"opera",5,h?null:p(0)])}return t}function zy(i,e,t,n,s,r,a,o,c){let l=t+St,h=s+.13,m=e==="stage"||e==="shrine"?11026476:Rd,f=e==="stage"||e==="shrine"?Ar:un,u=(d,y,E,M,b,_,x,S,R)=>i.box(d,t+y,n+E,s+M,t+b,n+_,s+x,S,R),p=(d,y,E,M=.07)=>i.bar(0,[t+d,n,s+y],[t+d,n+E,s+y],M,M,pt);i.quad(1,[t,n,h],[l,n,h],[l,n+Ge-.3,h],[t,n+Ge-.3,h],e==="bath"?10119745:m),i.bar(0,[t,n+.5,h+.03],[l,n+.5,h+.03],.05,.09,f),i.bar(0,[t,n+Ge-.4,h+.05],[l,n+Ge-.4,h+.05],.12,.16,f),i.quad(0,[t,n+Ge-.31,s],[l,n+Ge-.31,s],[l,n+Ge-.31,s+2.2],[t,n+Ge-.31,s+2.2],pt),a.l!=="same"&&i.quad(1,[t+.14,n,s+2.15],[t+.14,n,s],[t+.14,n+Ge-.3,s],[t+.14,n+Ge-.3,s+2.15],m,.92),a.r!=="same"&&i.quad(1,[l-.14,n,s],[l-.14,n,s+2.15],[l-.14,n+Ge-.3,s+2.15],[l-.14,n+Ge-.3,s],m,.92);let v=(d,y)=>{u(5,d,.95,.15,d+.5,1.95,.18,15985362),u(5,d+.08,1.1,.18,d+.42,1.8,.19,y),i.bar(0,[t+d-.05,n+1.97,s+.2],[t+d+.55,n+1.97,s+.2],.05,.05,pt),i.bar(0,[t+d-.05,n+.93,s+.2],[t+d+.55,n+.93,s+.2],.05,.05,pt)},g=(d,y,E,M,b=1)=>i.lathe(1,t+d,n+y,s+E,[[.05,0],[.12,.06],[.13,.14],[.06,.22],[.07,.25]].map(_=>[_[0]*b,_[1]*b]),M,9);if(e==="tea"){i.cyl(0,t+1.5,n+.66,n+.73,s+1.2,.52,.52,8013094,14),i.cyl(0,t+1.5,n,n+.66,s+1.2,.09,.07,pt,8),i.cyl(0,t+1.5,n,n+.06,s+1.2,.3,.26,pt,10);for(let[d,y]of[[.72,1.2],[2.28,1.2],[1.5,.5]])i.cyl(0,t+d,n+.36,n+.43,s+y,.21,.21,hi,10),i.cyl(0,t+d,n,n+.36,s+y,.17,.15,pt,10);g(1.5,.73,1.2,4157304,.85);for(let[d,y]of[[1.22,1.2],[1.78,1.2],[1.5,.95]])i.lathe(1,t+d,n+.73,s+y,[[.03,0],[.055,.06]],15921382,7);r<.6?v(r<.3?.35:2.1,8231562):(u(0,.3,.75,.15,1.05,.8,.38,hi),g(.5,.8,.27,11552814,.8),g(.82,.8,.27,14266970,.7))}if(e==="food"){u(1,.3,0,.2,1.5,.72,.85,10246720),u(1,.26,.72,.16,1.54,.8,.9,12102550);for(let d of[.62,1.18])i.lathe(0,t+d,n+.8,s+.52,[[.2,0],[.27,.08],[.27,.13],[.24,.13]],3354670,12),i.cyl(1,t+d,n+.86,n+.88,s+.52,.23,.23,15325614,12);i.quad(3,[t+.5,n+.12,s+.86],[t+.82,n+.12,s+.86],[t+.82,n+.4,s+.86],[t+.5,n+.4,s+.86],16751173);for(let d of[1.15,1.6]){u(0,1.65,d,.15,2.85,d+.05,.45,hi);for(let y=0;y<5;y++)i.lathe(1,t+1.8+y*.22,n+d+.05,s+.3,[[.04,0],[.09,.08],[.08,.1]],y%2?15133928:6262691,7)}for(let d=0;d<3;d++)i.lathe(1,t+1.9+d*.38,n,s+.4,[[.12,0],[.2,.14],[.19,.34],[.1,.44],[.11,.48]],d===1?7031344:8871996,9);for(let d=0;d<4;d++){let y=.42+d*.72;i.cyl(0,t+y,n+.42,n+.48,s+2.62,.17,.17,hi,9),i.cyl(0,t+y,n,n+.42,s+2.62,.13,.1,pt,8)}}if(e==="shop"){for(let d of[.35,.85,1.35]){u(0,.2,d,.14,2.8,d+.05,.5,hi);for(let y=0;y<8;y++){let E=[14174508,15118908,4161414,13200010,8231498,15787208][(y*5+Math.floor(d*7)+Math.floor(r*9))%6],M=.38+y*.32;(y+Math.floor(d*4))%3===0?u(5,M-.11,d+.05,.2,M+.11,d+.3,.42,E):g(M,d+.05,.32,E,1.05)}}for(let d of[.2,1.5,2.8])i.bar(0,[t+d,n,s+.32],[t+d,n+1.85,s+.32],.07,.36,pt)}if(e==="home"){u(0,.2,.66,.4,1.25,.74,1,6961698);for(let[d,y]of[[.26,.46],[1.19,.46],[.26,.94],[1.19,.94]])p(d,y,.66,.06);u(5,.45,.74,.55,.8,.77,.85,15985362),i.cyl(4,t+1.05,n+.74,n+.92,s+.6,.04,.03,16761955,7),i.lamps.push([t+1.05,n+1.1,s+1,.6]);for(let d of[.1,.6,1.1,1.6]){u(0,1.75,d,.14,2.8,d+.05,.5,pt);for(let y=0;y<8;y++)u(5,1.82+y*.11,d+.05,.2,1.9+y*.11,d+.3+(y*7+o)%3*.04,.44,[4157304,10107436,13214810,6122828][(y*3+Math.floor(r*9))%4])}for(let d of[1.75,2.8])i.bar(0,[t+d,n,s+.32],[t+d,n+1.95,s+.32],.06,.36,pt);(!a.own.length||o||r<.5)&&v(.5,8231562)}if(e==="inn"){u(0,.2,.18,.2,2,.42,1.2,6961698),u(5,.24,.42,.24,1.96,.56,1.16,16050902),u(5,.8,.54,.22,1.98,.84,1.18,[11680308,3828364,6126924][Math.floor(r*3)]),u(5,.28,.52,.36,.6,.6,1.04,15324068);for(let[d,y]of[[.22,.22],[1.98,.22],[.22,1.18],[1.98,1.18]])p(d,y,1.85,.06);u(0,.16,1.82,.16,2.04,1.9,1.24,un);for(let d of[.24,1.86])u(5,d,.5,1.18,d+.12,1.82,1.22,15255968);u(0,2.3,.5,.3,2.8,.56,.8,hi);for(let[d,y]of[[2.34,.34],[2.76,.34],[2.34,.76],[2.76,.76]])p(d,y,.5,.05);i.cyl(4,t+2.55,n+.56,n+.74,s+.55,.035,.03,16761955,7),i.lamps.push([t+2.55,n+.9,s+.9,.5]),v(2.28,10124130)}if(e==="bath"){for(let y=0;y<18;y++){let E=y/18*6.2832,M=(y+1)/18*6.2832,b=(G,j)=>[t+1.5+Math.cos(G)*j*1.2,s+1.08+Math.sin(G)*j*.88],[_,x]=b(E,1),[S,R]=b(M,1),[A,N]=b(E,.92),[L,I]=b(M,.92),U=y%2?11040326:9856312;i.quad(0,[S,n,R],[_,n,x],[_,n+.62,x],[S,n+.62,R],U),i.quad(0,[_,n+.62,x],[A,n+.62,N],[L,n+.62,I],[S,n+.62,R],12619352),i.quad(0,[A,n+.4,N],[L,n+.4,I],[L,n+.62,I],[A,n+.62,N],U),i.tri(2,[t+1.5,n+.5,s+1.08],[L,n+.5,I],[A,n+.5,N],6271925)}u(0,.2,1.1,.15,.9,1.15,.4,hi);for(let y=0;y<3;y++)u(5,.28+y*.2,1.15,.18,.44+y*.2,1.28,.36,[15919832,9416880,14861978][y]);i.lathe(0,t+2.7,n,s+1.85,[[.12,0],[.16,.24],[.13,.24]],12159566,9)}if(e==="stage"){u(0,0,0,.15,St,.52,2.02,10115636),u(0,.15,.2,2.62,2.85,.27,2.84,8013094);let d=12;for(let y=0;y<d;y++)u(5,St*y/d,.3,.16+y%2*.06,St*(y+1)/d,2.1,.24+y%2*.06,y%2?11544607:9379098);u(5,0,1.75,.26,St,2.12,.34,14262586),o===0&&(i.cyl(5,t+.45,n+.75,n+1.05,s+.75,.24,.24,11743263,12),i.cyl(1,t+.45,n+1.05,n+1.07,s+.75,.22,.22,15852482,12),p(.3,.75,.75),p(.6,.75,.75)),o===c-1&&(u(0,2.35,.52,.5,2.8,.95,.95,8003352),g(2.57,.95,.72,14266970)),i.lamps.push([t+1.5,n+1.8,s+1.4,1])}if(e==="shrine"){u(0,.7,0,.25,2.3,.72,.9,8134422),u(5,.8,.1,.9,2.2,.7,.93,14262586),i.lathe(2,t+1.5,n+.72,s+.5,[[.34,0],[.36,.1],[.26,.16],[.3,.36],[.24,.62],[.12,.72],[.15,.82],[.16,.96],[.1,1.08],[.03,1.16]],14723902,14);for(let d of[.85,2.15])i.cyl(5,t+d,n+.72,n+1,s+.7,.04,.035,13121322,7),i.cyl(4,t+d,n+1,n+1.07,s+.7,.025,.005,16761955,6);i.lathe(2,t+1.5,n,s+1.3,[[.1,0],[.2,.1],[.24,.3],[.26,.36],[.2,.36]],9071156,10);for(let d of[-.06,0,.06])i.bar(0,[t+1.5+d,n+.34,s+1.3],[t+1.5+d*1.4,n+.66,s+1.3],.018,.018,11878444);for(let d=0;d<4;d++)i.cyl(5,t+.48+d*.68,n,n+.1,s+1.72,.24,.22,14262586,10);i.lamps.push([t+1.5,n+1.3,s+1.2,.9])}}function Qm(i){let e=new fn,t=0,n=0,s=0,r=0,a=0,o=0,c=(h,m,f,u,p,v,g,d,y)=>e.box(h,m,f,u,p,v,g,d,y),l=(h,m=.5,f=6961698)=>{c(0,a-m/2,h-.06,o-.2,a+m/2,h,o+.2,f);for(let u of[-1,1])e.bar(0,[t+u*(m/2-.06),n,s],[t+u*(m/2-.06),n+h,s],.06,.3,pt)};if(i==="cot"||i==="bunk")c(0,a-.45,.12,o-.3,a+.45,.3,o+.25,i==="bunk"?8134422:6961698),c(5,a-.42,.3,o-.28,a+.42,.4,o+.23,i==="bunk"?13207354:8231562),c(5,a-.4,.4,o-.2,a-.2,.47,o+.15,15787208);else if(i==="stove")e.lathe(2,t,n,s,[[.16,0],[.26,.1],[.28,.3],[.2,.4]],5916214,12),e.cyl(4,t,n+.34,n+.4,s,.17,.15,16747066,10),e.lamps.push([t,n+.7,s+.2,.5]);else if(i==="rack")for(let h of[.1,.45,.8]){c(0,a-.4,h,o-.15,a+.4,h+.05,o+.15,hi);for(let m=0;m<3;m++)e.lathe(1,t-.25+m*.25,n+h+.05,s,[[.06,0],[.1,.08],[.09,.2],[.05,.24]],[8871996,5078918,11552814][m],8)}else if(i==="desk"){l(.5,.8),c(0,a-.3,.5,o-.1,a+.3,.56,o+.12,4400666);for(let h=0;h<7;h++)e.cyl(5,t-.24+h*.08,n+.56,n+.61,s+(h%2?.05:-.02),.03,.03,11743263,6)}else if(i==="chart")l(.5,.8),c(5,a-.36,.5,o-.18,a+.36,.52,o+.18,15325614),e.bar(5,[t-.25,n+.53,s+.08],[t+.2,n+.53,s-.1],.03,.01,11743263);else if(i==="teaset"){l(.34,.8),e.lathe(1,t,n+.34,s,[[.06,0],[.11,.06],[.1,.13],[.04,.17]],4157304,9);for(let h of[-.22,.22])e.lathe(1,t+h,n+.34,s+.05,[[.03,0],[.055,.06]],15921382,7)}else if(i==="censer")l(.4,.5,8134422),e.lathe(2,t,n+.4,s,[[.07,0],[.15,.06],[.17,.18],[.12,.24],[.13,.28]],12159550,10);else if(i==="lamp")l(.5,.4),e.lantern(t,n+.78,s,1.05,16761955),e.lamps.push([t,n+.9,s+.2,.8]);else if(i==="scroll"){for(let h of[-.42,.42])e.bar(0,[t+h,n,s],[t+h,n+1.15,s],.06,.06,pt);c(5,a-.4,.3,o-.02,a+.4,1.1,o+.02,15788242),c(5,a-.36,.36,o+.02,a+.36,.62,o+.03,12175820),c(5,a-.2,.6,o+.02,a+.24,.85,o+.03,9348518),e.cyl(4,t+.22,n+.95,n+.99,s+.03,.03,.03,16757322,8)}else if(i==="bowl")l(.5,.5),e.lathe(1,t,n+.5,s,[[.07,0],[.17,.1],[.19,.17],[.17,.17]],15133928,12);else if(i==="qin"){l(.42,.9),c(0,a-.44,.42,o-.09,a+.44,.5,o+.09,3021330);for(let h=0;h<4;h++)e.bar(5,[t-.4,n+.51,s-.05+h*.035],[t+.4,n+.51,s-.05+h*.035],.01,.01,15787208)}else if(i==="sword")l(.45,.8),e.bar(0,[t-.38,n+.55,s],[t+.1,n+.55,s],.07,.05,8134422),e.bar(2,[t+.1,n+.55,s],[t+.16,n+.55,s],.16,.06,14262586),e.bar(0,[t+.16,n+.55,s],[t+.36,n+.55,s],.05,.05,3021330);else if(i==="recipe"){l(.5,.6),c(5,a-.16,.5,o-.12,a+.16,.52,o+.14,15985362);for(let h of[-.22,.24])e.lathe(1,t+h,n+.5,s,[[.05,0],[.08,.08],[.04,.16]],6126924,8)}else i==="bell"&&(l(.4,.4,8134422),e.lathe(2,t,n+.42,s,[[.17,0],[.15,.06],[.12,.24],[.05,.32],[.03,.4]],14262586,12));return e}function Oa(i,e,t,n){let s=new fn;s.face=new fn,s.in=new fn,s.in.lamps=s.lamps;let r=e*Ge,a=(v,g,d)=>i.grid.get(it(v,g,d)),o=[];for(let v of i.rooms)if(v.y===e&&v!==n&&(!t||v===t))for(let g of v.cells)o.push([...rt(g),v]);let c=(v,g,d,y)=>{if(qt(v,g,d))return"rock";let E=a(v,g,d);return!E||E===n?"air":E===y?"same":ye[E.t].open?"open":"room"},l=new Set,h=[];for(let[v,,g,d]of o){let y=d.t,E=ye[y].open,M=v*St,b=g*Ii,_=M+St,x=b+Ii,S=Fa(v,e,g),R={own:i.own||[],hi:y==="home"?i.rooms.filter(H=>H.t==="home").flatMap(H=>H.cells).indexOf(it(v,e,g)):0,l:c(v-1,e,g,d),r:c(v+1,e,g,d),b:c(v,e,g-1,d),f:c(v,e,g+1,d)},A=a(v,e+1,g),N=A&&A!==n?A:null,L=a(v,e-1,g),I=L&&L.t==="stair",U=y==="stage"||y==="shrine"?Ar:un,G=H=>R[H]==="air",j=H=>R[H]==="air"||R[H]==="open";if(I&&E)s.box(0,M,r-.16,b,_,r,b+1.65,hi);else for(let te=0;te<5;te++)s.box(0,M,r-.1,b+Ii*te/5+.012,_,r-Fa(v,e,g*9+te)*.012,b+Ii*(te+1)/5-.012,E?10119745:hi,.86+Fa(v,e,g*9+te,3)*.25);if(s.box(0,M,r-.34,x-.2,_,r-.1,x-.03,pt),s.box(0,M,r-.3,b+.05,_,r-.1,b+.2,pt),G("l")&&s.box(0,M+.02,r-.3,b,M+.18,r-.1,x,pt),G("r")&&s.box(0,_-.18,r-.3,b,_-.02,r-.1,x,pt),!qt(v,e-1,g)&&!L){let H=Pl(i,v,e,g);if(H>0){let te=r-H*Ge-.5,D=[[M+.16,x-.14],[_-.16,x-.14],[M+.16,b+.3],[_-.16,b+.3]];for(let[k,J]of D)s.cyl(0,k,te,r-.3,J,.15,.12,pt,8),s.cyl(1,k,te,te+.75,J,.24,.2,Wm,8);for(let k=0;k<H;k++){let J=r-k*Ge-.45,oe=J-Ge+.5;s.bar(0,[D[0][0],J,D[0][1]],[D[1][0],oe,D[1][1]],.09,.12,pt),s.bar(0,[D[1][0],J,D[1][1]],[D[0][0],oe,D[0][1]],.09,.12,pt),s.bar(0,[D[0][0],J,D[0][1]],[D[2][0],oe,D[2][1]],.09,.12,pt),s.bar(0,[D[1][0],J,D[1][1]],[D[3][0],oe,D[3][1]],.09,.12,pt),s.bar(0,[D[0][0],oe,D[0][1]],[D[1][0],oe,D[1][1]],.11,.13,pt)}}else{let te=g*Ii-(c(v,e-1,g-1)==="rock"||a(v,e-1,g-1)?0:.2);for(let D of[M+.2,_-.2])s.bar(0,[D,r-.25,x-.25],[D,r-1.95,te],.15,.2,pt),s.bar(0,[D,r-.3,b+Ii*.55],[D,r-1.2,te+.1],.11,.14,pt);s.bar(0,[M+.1,r-.42,x-.3],[_-.1,r-.42,x-.3],.16,.18,pt),G("f")&&Fa(v,e,g,8)>.35&&(s.cyl(0,M+St/2,r-1,r-.3,x-.12,.09,.11,U,7),s.lathe(0,M+St/2,r-1.28,x-.12,[[.02,0],[.12,.1],[.14,.2],[.08,.3]],U,8))}}if(E){let H=(te,D,k)=>{G(te)&&lu(s,D,k,0,un,y==="deck"&&te==="f"&&S>.4)};if(H("f",(te,D,k)=>[M+te,r+D,x-.1+k],St),H("l",(te,D,k)=>[M+.1-k,r+D,b+te],Ii),H("r",(te,D,k)=>[_-.1+k,r+D,x-te],Ii),I&&lu(s,(te,D,k)=>[M+te,r+D,b+1.62+k],St*.74,0,un),y==="stair"){let D=b+1.75,k=1.05;for(let J=0;J<11;J++){let oe=M+.22+(St-.44)*J/11,re=r+Ge*(J+1)/11;s.box(0,oe,re-.08,D,oe+(St-.44)/11+.05,re,D+k,hi,.85+J%3*.1)}for(let J of[D,D+k]){s.bar(0,[M+.2,r+.02,J],[_-.15,r+Ge-.06,J],.09,.26,un),s.bar(0,[M+.2,r+.85,J],[_-.15,r+Ge+.78,J],.07,.08,Ar);for(let oe=0;oe<5;oe++){let re=M+.25+oe*.62,Re=r+Ge*(re-M-.2)/(St-.35);s.bar(0,[re,Re,J],[re,Re+.84,J],.05,.05,Ar)}}for(let[J,oe]of[[M+.12,x-.12],[_-.12,x-.12],[M+.12,b+.2],[_-.12,b+.2]])N&&s.cyl(0,J,r,r+Ge-.1,oe,.1,.1,un,7)}else if(!N&&!I&&!(i.deco&&i.deco[it(v,e,g)])){let te=Fa(v,e,g,5);if(te<.3){let D=M+St/2,k=b+1.35;s.cyl(0,D,r+.5,r+.56,k,.42,.42,hi,10),s.cyl(0,D,r,r+.5,k,.1,.08,un,6),s.lathe(1,D,r+.56,k,[[.08,0],[.12,.07],[.05,.15]],5078918,8);for(let J of[-1,1])s.cyl(0,D+J*.72,r,r+.3,k+.1,.16,.18,pt,8)}else if(te<.52){let D=M+St*.3,k=b+.8;s.lathe(1,D,r,k,[[.22,0],[.34,.1],[.36,.34],[.3,.36]],4090744,9),s.pots=s.pots||[],s.pots.push([D,r+.32,k,te])}if(G("f")&&te>.45){let D=_-.14;s.bar(0,[D,r,x-.12],[D,r+1.95,x-.12],.08,.08,un),s.bar(0,[D+.05,r+1.88,x-.12],[D-.55,r+1.94,x-.12],.06,.06,un),s.lantern(D-.45,r+1.4,x-.12,.85)}}if(N&&y==="deck")for(let[te,D,k]of[[M+.1,x-.12,G("f")||G("l")],[_-.1,x-.12,G("f")||G("r")]])k&&l.add([te,D,un,0].join());continue}if(d.wip>0){let te=[[M+.1,b+.15],[_-.1,b+.15],[M+.1,x-.12],[_-.1,x-.12]];for(let[k,J]of te)s.cyl(0,k,r,r+Ge-.3,J,.125,.11,U,9);for(let k of[b+.15,x-.12])s.bar(0,[M,r+Ge-.4,k],[_,r+Ge-.4,k],.14,.2,U);for(let k of[M+.1,_-.1])s.bar(0,[k,r+Ge-.4,b],[k,r+Ge-.4,x],.12,.18,U);let D=x+.25;for(let k=0;k<4;k++)s.cyl(0,M+.1+k*(St-.2)/3,r-.1,r+Ge+.5,D,.05,.045,11901525,6);for(let k of[.7,1.5,2.3,2.9])s.bar(0,[M-.15,r+k,D],[_+.15,r+k,D],.06,.06,11901525);s.bar(0,[M,r+.1,D+.03],[_,r+Ge+.3,D+.03],.05,.05,11901525),s.box(0,M-.1,r+1.5,D-.35,_+.1,r+1.56,D+.05,11040326);for(let k=0;k<5;k++)s.box(0,M+.5,r+k*.1,b+.5+k%2*.05,M+2.3-k*.12,r+.09+k*.1,b+.75+k%2*.05,k%2?12159573:11040326);for(let k=0;k<3;k++)for(let J=0;J<3-k;J++)s.box(2,_-.9+J*.22+k*.1,r+k*.12,b+1.2,_-.7+J*.22+k*.1,r+.11+k*.12,b+1.6,4608602);continue}let V=R.f==="air"||R.f==="open",Y=V?x-.82:x-.06,W=R.l==="same"?M:M+.06,ee=R.r==="same"?_:_-.06;if(zy(xl[y]&&V?s:s.in,y,M,r,b,S,R,v-d.x,d.n),V){Ad(xl[y]?s:s.face,(D,k,J)=>[W+D,r+k,Y+J],ee-W,0,y,S,1),R.f==="air"&&!(e===0&&qt(v,-1,g+1))&&y!=="stage"&&lu(s,(D,k,J)=>[M+D,r+k,x-.1+J],St,0,U,S>.55);for(let D of[M+.1,_-.1])l.add([D,x-.12,U,1].join());s.box(0,M,r+Ge-.5,x-.2,_,r+Ge-.3,x-.05,U);for(let D of[0,1]){let k=D?_-.12:M+.12,J=D?-1:1;s.bar(0,[k,r+Ge-.85,x-.12],[k+J*.42,r+Ge-.5,x-.12],.06,.12,hi)}let H=d.lv||1;if(H>1){let D=H>2?14723902:9187106;s.bar(0,[M+St/2-.5,r+Ge-.5,x+.02],[M+St/2+.5,r+Ge-.5,x+.02],.3,.06,D,[0,0,1]);for(let k of[.18,St-.18])s.bar(5,[M+k,r+Ge-.55,x+.06],[M+k,r+Ge-1.45,x+.06],.26,.03,H>2?14262586:11743263,[1,0,0])}let te=y==="inn"?1:y==="stage"||y==="shrine"?3:2;for(let D=0;D<te;D++)s.lantern(M+St*(D+.5)/te,r+Ge-.98,x-.1,y==="stage"?1.05:.82,y==="inn"?16761955:15220778);y==="tea"&&d.cells[Math.floor(d.n/2)]===it(v,e,g)&&(s.bar(5,[M+.32,r+Ge-.62,x+.1],[M+.32,r+.95,x+.1],.42,.03,3104080,[1,0,0]),s.bar(0,[M+.32,r+Ge-.6,x-.1],[M+.32,r+Ge-.6,x+.16],.05,.05,pt))}let Z=(H,te)=>{if(R[H]==="air"||R[H]==="open"){let D=V?Ii-.82:Ii-.06;Ad(s,te,D,0,y,Fa(v,e,g,H==="l"?1:2),0),V&&lu(s,H==="l"?(k,J,oe)=>[M+.1-oe,r+J,Y+k]:(k,J,oe)=>[_-.1+oe,r+J,x-.1-k],.72,0,U),l.add([H==="l"?M+.1:_-.1,b+.12,U,0].join()),l.add([H==="l"?M+.1:_-.1,Y-.02,U,0].join())}};if(Z("l",(H,te,D)=>[M+.08-D,r+te,b+H]),Z("r",(H,te,D)=>[_-.08+D,r+te,Y-H]),R.b==="air"&&Ad(s,(H,te,D)=>[_-H,r+te,b+.08-D],St,0,y,S,0),N){let H=r+Ge-.1;(R.f==="air"||R.f==="open")&&Ed(s,M,H,x-.04,_,x-.04,0,1,R.l==="air"&&c(v-1,e,g+1)!=="room",R.r==="air"&&c(v+1,e,g+1)!=="room",.8),R.l==="air"&&Ed(s,M+.04,H,b,M+.04,x,-1,0,!1,R.f==="air",.8),R.r==="air"&&Ed(s,_-.04,H,x,_-.04,b,1,0,R.f==="air",!1,.8)}else h.push([v,g,y])}for(let v of l){let[g,d,y,E]=v.split(",").map(Number);s.cyl(0,g,r,r+Ge-.3,d,.125,.11,y,9),s.lathe(1,g,r,d,[[.2,0],[.21,.08],[.15,.17]],Wm,9)}let m=new Map(h.map(v=>[v[0]+","+v[1],v[2]])),f=new Set,u=v=>v==="shrine"?"gold":v==="stage"?"green":v==="home"?"blue":"g",p=0;for(let[v,g,d]of h.sort((y,E)=>y[1]-E[1]||y[0]-E[0])){let y=v+","+g;if(f.has(y))continue;let E=u(d),M=(L,I)=>m.has(L+","+I)&&!f.has(L+","+I)&&u(m.get(L+","+I))===E,b=1;for(;M(v+b,g)&&b<6;)b++;let _=1,x=L=>{for(let I=0;I<b;I++)if(!M(v+I,L))return!1;return!0};for(;x(g+_)&&_<3;)_++;for(let L=0;L<b;L++)for(let I=0;I<_;I++)f.add(v+L+","+(g+I));let S=(L,I)=>{let U=c(L,e,I);return U==="room"||U==="rock"},R=(L,I)=>{for(let U=0;U<L;U++)if(I(U))return!0;return!1},A=.92,N=[R(_,L=>S(v-1,g+L))?.1:A,R(_,L=>S(v+b,g+L))?.1:A,R(b,L=>S(v+L,g-1))?.05:A*.7,R(b,L=>c(v+L,e,g+_)==="room")?.1:A];ky(s,v*St,(v+b)*St,g*Ii,(g+_)*Ii,r+Ge-.12+p++%2*.015,N,E,d==="shrine"?1.28:d==="stage"?1.15:1)}return s}var Yi=600,Ba=76,Rr=58,Ym={bamboo:["bamboo",4.4],pavilion:["pavilion",4],tea:["teabush",2.1],herb:[null,0],bridge:["bridge",1.35],cave:["cave",4.2],pines:[null,0],quarry:["quarry",3.3],crane:["nest",4.6],kiln:["kiln",3.2],carving:["stele",4.6],summit:["beacon",5]},Gy={pavilion:.3,bridge:0,kiln:-.4,cave:.3,quarry:-.3,carving:-.1},Zm=[28,98],hu=class{constructor(e,t){this.w=e,this.T=t,this.on=0;let n=this.s=new ds;this.cam=new jt(30,1,1,400),this.yaw=0,this.cy=0,n.background=new Pe(14214378),this.sun=new xs(16771528,3.2),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048);let s=this.sun.shadow.camera;s.left=-46,s.right=46,s.top=36,s.bottom=-36,s.near=1,s.far=160,this.sun.shadow.bias=-8e-4,this.sun.shadow.normalBias=.09,this.sun.position.set(Yi-38,58,34),this.sun.target.position.set(Yi,4,0),this.hemi=new ms(12375280,9076070,2),n.add(this.sun,this.sun.target,this.hemi),this.ready=0}at(e,t){let n=(e-50)/100*Ba,s=(t-58)/100*Rr;return[Yi+n,this.hh(n,s),s]}raw(e,t){let n=e/Ba,s=(t+Rr*.58)/Rr,r=this.nz,a=25*Math.exp(-((n/.2)**2+((s-.07)/.36)**2))+11*Math.exp(-(((n+.27)/.2)**2+((s-.3)/.32)**2))+9.5*Math.exp(-(((n-.31)/.17)**2+((s-.42)/.3)**2))+2.6*Math.exp(-(((s-.8)/.5)**2)),o=(r(e*.11,t*.11)-.5)*8+(r(e*.3+9,t*.3)-.5)*3.2,c=Math.max(0,Math.abs(n)-.43)*95+Math.max(0,s-.98)*70+Math.max(0,-s)*60,l=a+o*(.34+a*.045),h=3.4,m=l/h,f=Math.floor(m),u=m-f;return l*.45+(f+Math.min(1,Math.max(0,(u-.3)/.42))**1.4)*h*.55-c}hh(e,t){let n=this.raw(e,t),s=0,r=0;for(let[c,l,h]of this.flat){let m=Math.hypot(c-e,l-t),f=1-this.T.ss(1.2,4.2,m);f>s&&(s=f,r=h)}n=n+(r-n)*s;let a=0,o=0;if(this.way)for(let[c,l,h]of this.way){let m=Math.hypot(c-e,l-t);if(m<2.2){let f=1-this.T.ss(.5,2.2,m);f>a&&(a=f,o=h)}}return n+(o-n)*a*(1-s)}async build(){if(this.ready)return;this.ready=1;let{dress:e,model:t,b64:n,tx:s,mul:r,pineGeo:a,bushGeo:o,tuftGeo:c,puffTex:l}=this.T,h=r(31),m=Array.from({length:4096},r(77)),f=(Z,H)=>m[(Z&63)+(H&63)*64];this.nz=(Z,H)=>{Z+=100,H+=100;let te=Math.floor(Z),D=Math.floor(H),k=re=>re*re*(3-2*re),J=k(Z-te),oe=k(H-D);return(f(te,D)*(1-J)+f(te+1,D)*J)*(1-oe)+(f(te,D+1)*(1-J)+f(te+1,D+1)*J)*oe};let u=Ht,p=(Z,H)=>[(Z-50)/100*Ba,(H-58)/100*Rr];this.flat=[];for(let Z in u){let[H,te]=p(u[Z].x,u[Z].y);this.flat.push([H,te,this.raw(H,te)])}{let[Z,H]=p(...Zm);this.flat.push([Z,H,this.raw(Z,H)])}this.seg={},this.way=null;let v=(Z,H,te)=>{let[D,k]=p(...Z),[J,oe]=p(...H),re=Math.hypot(J-D,oe-k),Re=Math.max(6,Math.round(re/.55)),et=[],Ce=(h()<.5?1:-1)*re*.13;for(let Ke=0;Ke<=Re;Ke++){let ft=Ke/Re,Xe=Math.sin(ft*Math.PI)*Ce+Math.sin(ft*Math.PI*3)*re*.035;et.push([D+(J-D)*ft-(oe-k)/re*Xe,k+(oe-k)*ft+(J-D)/re*Xe])}this.seg[te]=et};for(let Z in u)if(!u[Z].pre)v(Zm,[u[Z].x,u[Z].y],">"+Z);else for(let H of u[Z].pre)v([u[H].x,u[H].y],[u[Z].x,u[Z].y],H+">"+Z);let g=[];for(let Z in this.seg){let H=this.seg[Z],te=H.length,D=H.map(([k,J])=>this.hh(k,J));for(let k=0;k<14;k++)D=D.map((J,oe)=>oe&&oe<te-1?(D[oe-1]+J*2+D[oe+1])/4:J);H.forEach((k,J)=>{k[2]=D[J],g.push(k)})}this.way=g;let d=170,y=132,E=[],M=[],b=[];for(let Z=0;Z<=y;Z++)for(let H=0;H<=d;H++){let te=(H/d-.5)*Ba*1.12,D=(Z/y-.58)*Rr*1.12,k=this.hh(te,D),J=(h()-.5)*.28;E.push(Yi+te+J,k,D+(h()-.5)*.28);let oe=(this.hh(te+1.4,D)+this.hh(te-1.4,D)+this.hh(te,D+1.4)+this.hh(te,D-1.4))/4,re=Math.max(.35,Math.min(1,.82+(k-oe)*.3));M.push(re,re,re)}for(let Z=0;Z<y;Z++)for(let H=0;H<d;H++){let te=Z*(d+1)+H,D=te+1,k=te+d+1,J=k+1;b.push(te,k,D,D,k,J)}let _=new Dt;_.setAttribute("position",new Ct(E,3)),_.setAttribute("color",new Ct(M,3)),_.setIndex(b),_.computeVertexNormals();let x=this.land=new gt(_,this.w.cliffM);x.castShadow=x.receiveShadow=!0,this.s.add(x);let S=Object.values(this.seg).reduce((Z,H)=>Z+H.length,0),R=this.st=new Fi(new ln(.95,.16,.42),e(new li({color:14274230,roughness:.95}),{}),S);R.receiveShadow=!0,R.frustumCulled=!1,this.s.add(R),this.pr={};let A=(Z,H,te,D,k,J,oe=0)=>{let re=new gt(Z,H);return re.scale.setScalar(k),re.position.set(Yi+te,this.hh(te,D)-.08+oe,D),re.rotation.y=J,re.castShadow=re.receiveShadow=!0,this.s.add(re),re};await Promise.all(Object.keys(Ym).map(async Z=>{let[H,te]=Ym[Z];if(!H)return;let D=await s("s_"+H+".webp",1),k=t(n(window.CLIFF["s_"+H]),D),J=e(new li({map:D,roughness:.88}),{}),[oe,re]=p(u[Z].x,u[Z].y),Re=Z==="bridge"?0:-1.5;if(this.pr[Z]=[A(k,J,oe,re+Re,te,Gy[Z]||0)],Z==="bamboo")for(let[et,Ce,Ke]of[[-3,-1.4,3.6],[2.8,-2,3.9],[-1.6,-3.4,4],[1.2,-3.8,3.4]])A(k,J,oe+et,re+Ce,Ke,h()*6);if(Z==="tea")for(let[et,Ce]of[[-2.9,-.2],[2.7,-2.4]])A(k,J,oe+et,re+Ce,1.9,et*.1)}));let N=e(new li({vertexColors:!0,roughness:.9,side:ci}),{flip:1}),L=new Le,I=new $t,U=new O(0,1,0),G=(Z,H,te)=>{let D=new Fi(Z,N,H.length);H.forEach(([k,J,oe],re)=>{I.setFromAxisAngle(U,h()*6.3),L.compose(new O(Yi+k,this.hh(k,J)-.05,J),I,new O(oe,oe,oe)),D.setMatrixAt(re,L),D.setColorAt(re,new Pe().setHSL(0,0,.8+h()*.35))}),D.castShadow=te,D.receiveShadow=!0,D.frustumCulled=!1,this.s.add(D)},j=(Z,H,te)=>this.way.every(([D,k])=>Math.hypot(D-Z,k-H)>te)&&this.flat.every(([D,k])=>Math.hypot(D-Z,k-H)>te+1.6),V=(Z,H,te,D)=>{let k=[];for(let J=0;J<Z*5&&k.length<Z;J++){let oe=(h()-.5)*Ba*.92,re=(h()-.55)*Rr*.95;Math.hypot(this.hh(oe+.8,re)-this.hh(oe-.8,re),this.hh(oe,re+.8)-this.hh(oe,re-.8))<1.9&&j(oe,re,H)&&k.push([oe,re,te+h()*D])}return k},Y=V(60,1.5,.8,.6);{let[Z,H]=p(u.pines.x,u.pines.y);for(let te=0;te<16;te++){let D=h()*6.3,k=1.9+h()*3.6;Y.push([Z+Math.cos(D)*k,H+Math.sin(D)*k*.8,1.05+h()*.6])}}G(a(3),Y,!0);let W=V(130,1,.7,.7);{let[Z,H]=p(u.herb.x,u.herb.y);for(let te=0;te<14;te++){let D=h()*6.3,k=1.2+h()*2.4;W.push([Z+Math.cos(D)*k,H+Math.sin(D)*k,.6+h()*.4])}}G(o(4),W,!0),G(c(),V(this.w.low?400:900,.7,.8,.8),!1);let ee=l();this.fog={};for(let Z in u){let[H,te]=p(u[Z].x,u[Z].y),D=this.hh(H,te),k=[];for(let J=0;J<14;J++){let oe=new Gn(new Cn({map:ee,transparent:!0,depthWrite:!1,opacity:0,color:16054266})),re=J/7*6.283,Re=J?2.2+h()*1.6:0;oe.position.set(Yi+H+Math.cos(re)*Re*1.3,D+1.2+h()*2.6,te+1+Math.sin(re)*Re*.8);let et=8+h()*3.4;oe.scale.set(et,et*.72,1),oe.userData={x:oe.position.x,p:h()*6,k:.75+h()*.25},oe.renderOrder=20,this.s.add(oe),k.push(oe)}this.fog[Z]=k}this.sea=[];for(let Z=0;Z<46;Z++){let H=new Gn(new Cn({map:ee,transparent:!0,depthWrite:!1,opacity:.82,color:15922938})),te=h()*6.283,D=.86+h()*.5;H.position.set(Yi+Math.cos(te)*Ba*.56*D,-6+h()*3.5,Math.sin(te)*Rr*.56*D-3);let k=16+h()*14;H.scale.set(k,k*.42,1),H.userData={x:H.position.x,p:h()*6},H.renderOrder=10,this.s.add(H),this.sea.push(H)}this.man={},this.ready=2}route(e,t){let n=[],s=t,r=0;for(;r++<9;){let a=Ht[s];if(!a.pre){n.unshift(...this.seg[">"+s]);break}let o=a.pre.find(c=>e.sites.includes(c))||a.pre[0];n.unshift(...this.seg[o+">"+s]),s=o}return n}sync(e){let t=new Le,n=new $t,s=new O(0,1,0),r=0;for(let a in this.seg){let[o,c]=a.split(">"),l=e.sites.includes(c)&&(!o||e.sites.includes(o)),h=!l&&(!o||e.sites.includes(o))&&cr(e,c);if(!l&&!h)continue;let m=this.seg[a];m.forEach(([f,u,p],v)=>{if(h&&v%3===1)return;let g=Math.min(m.length-1,v+1),d=v===m.length-1?m[v-1]:m[g],y=v===m.length-1?-1:1;n.setFromAxisAngle(s,Math.atan2((d[0]-f)*y,(d[1]-u)*y)),t.compose(new O(Yi+f,p+.05,u),n,new O(1,1,1)),this.st.setMatrixAt(r++,t)})}this.st.count=r,this.st.instanceMatrix.needsUpdate=!0;for(let a in this.fog){let o=e.sites.includes(a)?0:cr(e,a)?.3:1;for(let c of this.fog[a])c.userData.v=o,this.first&&(c.material.opacity=o*c.userData.k)}this.first=0}async open(e){this.first=!this.on,await this.build(),this.on=1,this.S=e,this.t=0,this.sync(e),this.w.r.shadowMap.needsUpdate=!0}close(){this.on=0;for(let e in this.man)this.man[e].visible=!1}proj(e){let[t,n,s]=this.at(Ht[e].x,Ht[e].y),r=new O(t,n+.2,s+.9).project(this.cam);return[(r.x+1)/2,(1-r.y)/2]}frame(e){if(this.ready<2)return;let t=this.w,n=this.S,s=t.cam.aspect,r=this.T.U;this.t+=e,this.cy+=(this.yaw-this.cy)*Math.min(1,e*6);let a=this.cam;a.aspect=s,a.fov=s<1?68:30;let o=s<1?Math.min(122,58/s):Math.max(112,190/s),c=1+.25*Math.exp(-this.t*2.4);a.updateProjectionMatrix();let l=s<1?4:12;a.position.set(Yi+Math.sin(this.cy)*o*.82*c,l+o*.46*c,-3+Math.cos(this.cy)*o*.82*c),a.lookAt(Yi,l,-3);let h=r.uNight.value;this.sun.color.copy(t.sun.color).lerp(new Pe(16772818),.5),this.sun.intensity=Math.max(1.3,t.sun.intensity),this.hemi.color.copy(t.hemi.color),this.hemi.intensity=Math.max(1.5,t.hemi.intensity),this.s.background.copy(r.uFog.value);for(let m in this.fog)for(let f of this.fog[m]){let u=f.userData;f.material.opacity+=(u.v*u.k*(1-h*.35)-f.material.opacity)*Math.min(1,e*1.4),f.visible=f.material.opacity>.01,f.position.x=u.x+Math.sin(this.t*.25+u.p)*.5,f.material.color.copy(r.uCloud.value)}for(let m of this.sea)m.position.x=m.userData.x+Math.sin(this.t*.12+m.userData.p)*1.4,m.material.color.copy(r.uCloud.value);for(let m in this.man)this.man[m].visible=!1;if(n.out){let m=["waiter","lady","scholar","porter"][(n.staff.find(N=>N.id===n.out.w)||{m:0}).m],f=this.man[m];if(!f){let N=t.fk[m];f=this.man[m]=new Fi(N.geometry,N.material,1),f.setColorAt(0,new Pe(1,1,1)),f.castShadow=!0,f.frustumCulled=!1,this.s.add(f)}let u=this.route(n,n.out.k),p=Math.min(1,Math.max(0,(n.min-360)/1080)),v=n.out.tot||n.out.left,g=Math.min(.999,(v-n.out.left+p)/v),d=Math.min(1,g*1.25)*(u.length-1)+(Math.sin(this.t*.4)*.5+.5)*1.6,y=Math.min(u.length-2,Math.floor(d)),E=Math.min(1,d-y),M=u[y],b=u[y+1],_=M[0]+(b[0]-M[0])*E,x=M[1]+(b[1]-M[1])*E,S=M[2]+(b[2]-M[2])*E,R=new $t().setFromAxisAngle(new O(0,1,0),Math.atan2(b[0]-M[0],b[1]-M[1]));f.setMatrixAt(0,new Le().compose(new O(Yi+_,S+.12,x),R,new O(2.1,2.1,2.1))),f.instanceMatrix.needsUpdate=!0;let A=f.geometry.attributes.st;A.setXYZW(0,this.t*7,0,1,0),A.needsUpdate=!0,f.visible=!0,this.mp=[Yi+_,S+2.6,x]}else this.mp=null;t.r.render(this.s,a)}};var{W:lt,H:Ft,D:It,NX:Ga,NY:fu,NZ:Jm}=as,Zi=i=>new Pe(i),qn=(i,e,t)=>i+(e-i)*t,Ml=(i,e,t)=>Math.max(e,Math.min(t,i)),ka=(i,e,t)=>(t=Ml((t-i)/(e-i),0,1),t*t*(3-2*t)),uu=[[0,660016,2042453,9415662,1.1,4874928,2501452,1.15,1779017,1],[5,1450058,5525630,9214680,.5,3951238,2104884,.8,3883376,.9],[6.4,4878254,16168076,16757370,2,9413846,7166552,1,14924200,.3],[8.5,5214160,13624302,16769720,3.3,11127022,8747624,1.15,13360616,0],[13,4163276,13887472,16773334,3.6,11850482,9274224,1.2,13821164,0],[16.5,4883392,15785920,16766872,3.4,11584224,9402976,1.1,14867659,0],[18.2,4085142,16751202,16748366,2.6,9407684,8016198,1,15048578,.45],[19.4,1845856,10115704,11901664,1.1,6713532,4469838,1.15,5982840,.95],[21,791862,2568799,9678576,1.15,5006512,2764368,1.2,2239572,1],[24,660016,2042453,9415662,1.1,4874928,2501452,1.15,1779017,1]],vt={uT:{value:0},uNight:{value:0},uFog:{value:Zi(16777215)},uSunD:{value:new O(0,1,0)},uSunC:{value:Zi(16777215)},uGrid:{value:null},uRock:{value:null},uRockN:{value:null},uWood:{value:null},uWoodN:{value:null},uGrass:{value:null},uOld:{value:null},uNoise:{value:null},uCloud:{value:Zi(16777215)},uCloudD:{value:Zi(8952234)}},Ha=Ga*2+4,Va=fu*2+6,_l=14,Hy=`varying vec3 vWP; varying vec3 vWN; uniform float uT,uNight; uniform vec3 uFog,uSunC,uSunD; uniform mediump sampler3D uGrid; uniform sampler2D uRock,uWood,uNoise,uRockN,uWoodN,uGrass,uOld;
vec4 lampAt(vec3 p){ vec3 u=(p-vec3(${(-lt).toFixed(2)},${(-Ft*1.5).toFixed(2)},${(-It*.5).toFixed(2)}))/vec3(${(Ha*lt/2).toFixed(2)},${(Va*Ft/2).toFixed(2)},${(_l*It/2).toFixed(2)}); if(any(lessThan(u,vec3(0.)))||any(greaterThan(u,vec3(1.))))return vec4(0.); return texture(uGrid,u); }`;function Ts(i,e={}){return i.onBeforeCompile=t=>{Object.assign(t.uniforms,vt),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWP; varying vec3 vWN; uniform float uT; ${e.vhead||""}`).replace("#include <begin_vertex>",`#include <begin_vertex>
${e.vert||""}`).replace("#include <project_vertex>",`#include <project_vertex>
vec4 wq=vec4(transformed,1.); vec3 wn=objectNormal;
#ifdef USE_INSTANCING
wq=instanceMatrix*wq; wn=mat3(instanceMatrix)*wn;
#endif
vWP=(modelMatrix*wq).xyz; vWN=normalize(mat3(modelMatrix)*wn);`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
`+Hy+(e.head||"")).replace("#include <color_fragment>",`#include <color_fragment>
`+(e.color||"")).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
${e.flip?"normal=normalize(vNormal);":""}${e.facet?"normal=normalize(mix(normal,normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),.34));":""}${e.nmap?`{ vec3 b=pow(abs(vWN),vec3(4.)); b/=b.x+b.y+b.z; vec2 a=texture2D(${e.nmap},vWP.zy*${e.ns}).xy*2.-1., c=texture2D(${e.nmap},vWP.xz*${e.ns}).xy*2.-1., e=texture2D(${e.nmap},vWP.xy*${e.ns}).xy*2.-1.; vec3 dn=b.x*vec3(0.,a.y,a.x)+b.y*vec3(c.x,0.,-c.y)+b.z*vec3(e.x,e.y,0.); normal=normalize(normal+(viewMatrix*vec4(dn,0.)).xyz*${e.nk}); }`:""}`).replace("#include <opaque_fragment>",`
      { vec4 lp=lampAt(vWP+vWN*.6); float k=lp.a*uNight*1.9; outgoingLight+=diffuseColor.rgb*vec3(1.,.5,.17)*k*${(e.lamp??1).toFixed(2)}*(.75+.25*sin(uT*2.3+vWP.x*.7)*sin(uT*1.7+vWP.y)); }
      ${e.out||""}
      { float d=length(vWP-cameraPosition); float low=smoothstep(.5,-15.,vWP.y); float f=1.-exp(-max(0.,d-96.)*.0050); float a=max(low*.97,f); float sun=pow(max(dot(normalize(vWP-cameraPosition),uSunD),0.),6.); outgoingLight=mix(outgoingLight,uFog+uSunC*sun*.12,clamp(a,0.,1.)); }
      #include <opaque_fragment>`)},i.customProgramCacheKey=()=>JSON.stringify(e),i}var Id="vec3 bw=pow(abs(vWN),vec3(4.)); bw/=bw.x+bw.y+bw.z; ",du=class{constructor(e,t){this.low=t;let n=this.r=new Yh({canvas:e,antialias:t,powerPreference:"high-performance"});n.setPixelRatio(Math.min(devicePixelRatio,t?1.5:1.75)),n.shadowMap.enabled=!0,n.shadowMap.type=vr,n.toneMapping=_r,n.toneMappingExposure=1.3,this.s=new ds,this.cam=new jt(27,1,1,900),this.tgt=new O(21,12.5,6),this.yaw=-.42,this.pitch=.07,this.dist=84,this.cur={t:this.tgt.clone(),y:this.yaw,p:this.pitch,d:74},this.lv=[],this.fly=[],this.fx=[],this.dirty=new Set,this.sun=new xs(16777215,3),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(t?2048:4096,t?2048:4096);let s=this.sun.shadow.camera;s.left=-40,s.right=40,s.top=34,s.bottom=-34,s.near=1,s.far=190,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.06,this.sun.shadow.radius=2.4,this.s.add(this.sun,this.sun.target),this.hemi=new ms(16777215,8947848,1),this.s.add(this.hemi),this.grid=new Uint8Array(Ha*Va*_l*4);let r=this.gt=new ma(this.grid,Ha,Va,_l);r.format=Vt,r.minFilter=r.magFilter=xt,r.unpackAlignment=1,r.needsUpdate=!0,vt.uGrid.value=r}async load(e,t){let n=new Wo,s=(u,p)=>n.loadAsync(e+u).then(v=>(v.wrapS=v.wrapT=Bn,v.anisotropy=4,p&&(v.colorSpace=oi),v)),[r,a,o,c,l,h]=await Promise.all([s("rock.webp",1),s("wood.webp",1),za(window.CLIFF.cliff),...["peak","gate","lion"].map(async u=>vl(za(window.CLIFF[u]),await s(u+".webp",1)))]);vt.uRock.value=r,vt.uWood.value=a,[vt.uRockN.value,vt.uWoodN.value,vt.uGrass.value,vt.uOld.value]=await Promise.all([s("rockn.webp"),s("woodn.webp"),s("grass.webp",1),s("old.webp",1)]),vt.uNoise.value=qy(),this.mats(),this.cliff(o),this.sky(),this.clouds(),this.peaks(c),this.plants(),this.fall(),this.props(l,h);let m=["scholar","porter","lady","merchant","child","pilgrim","waiter","opera","painter","gourmet","qin","general","herb","taoist","banker","mother","officer","builder"],f=await Promise.all(m.map(u=>s("f_"+u+".webp",1)));this.folkG={},m.forEach((u,p)=>{this.folkG[u]=vl(za(window.CLIFF["f_"+u]),f[p])}),this.folk(),this.dg={},await Promise.all(Object.keys(Kt).map(async u=>{let p=await s("d_"+u+".webp",1);this.dg[u]=[vl(za(window.CLIFF["d_"+u]),p),Ts(new li({map:p,roughness:.8}),{})]})),this.gd={},await Promise.all(["tea","rice","ware","wood"].map(async u=>{let p=await s("g_"+u+".webp",1),v=this.gd[u]=new Fi(vl(za(window.CLIFF["g_"+u]),p),Ts(new li({map:p,roughness:.85}),{}),9);v.count=0,v.castShadow=v.receiveShadow=!0,v.frustumCulled=!1,this.s.add(v)})),this.hq=new Di,this.s.add(this.hq),this.trail=new hu(this,{dress:Ts,model:vl,b64:za,tx:s,mul:Xn,ss:ka,pineGeo:Ld,bushGeo:jm,tuftGeo:$m,puffTex:yl,U:vt}),this.dq=new Di,this.s.add(this.dq),this.post()}mats(){let e=(s,r)=>Ts(new li(Object.assign({vertexColors:!0},s)),r),t=Id+"{ vec2 q=bw.x>.5?vWP.zy:bw.y>.5?vWP.zx:vWP.xy; vec3 w=texture2D(uWood,q*.55).rgb*2.38; float n=texture2D(uNoise,q*.06).r; diffuseColor.rgb*=mix(vec3(1.),w,.95)*mix(.9,1.22,n); }",n=Id+"{ vec2 q=bw.x>.5?vWP.zy:bw.y>.5?vWP.xz:vWP.xy; float n=texture2D(uNoise,q*.11).r*.65+texture2D(uNoise,q*.5).r*.35; diffuseColor.rgb*=mix(.82,1.12,smoothstep(.2,.75,n))*mix(vec3(1.),texture2D(uOld,q*.4).rgb*2.38,.6); }";this.m=[e({roughness:.72},{color:t,nmap:"uWoodN",ns:".55",nk:".45"}),e({roughness:.94},{color:n}),e({roughness:.5,metalness:.02},{color:n+"{ float ms=smoothstep(.56,.74,texture2D(uNoise,vWP.xz*.045+vWP.y*.02).r); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.12,.05),ms*.45*max(0.,vWN.y)); }"}),e({roughness:.9},{lamp:.4,out:`{ float h=fract(sin(dot(floor(vec3(vWP.x/${lt.toFixed(1)},vWP.y/${Ft.toFixed(1)},vWP.z/${It.toFixed(1)})),vec3(12.98,78.23,37.7)))*43758.5); float on=smoothstep(h*.45,h*.45+.25,uNight-.05); outgoingLight+=diffuseColor.rgb*vec3(1.,.63,.26)*on*(1.0+.35*texture2D(uNoise,vWP.xy*.13).r); }`}),e({roughness:.6},{lamp:.3,out:"outgoingLight+=diffuseColor.rgb*(.15+uNight*2.1);"}),e({roughness:.95,side:ci},{})],this.cliffM=e({roughness:.96},{facet:1,nmap:"uRockN",ns:".17",nk:".85",color:`
      float ao=vColor.r; ${Id} vec3 r1=texture2D(uRock,vWP.zy*.17).rgb*bw.x+texture2D(uRock,vWP.xz*.17).rgb*bw.y+texture2D(uRock,vWP.xy*.17).rgb*bw.z; vec3 r2=texture2D(uRock,vWP.zy*vec2(.043,.03)).rgb*bw.x+texture2D(uRock,vWP.xz*.04).rgb*bw.y+texture2D(uRock,vWP.xy*vec2(.043,.03)).rgb*bw.z;
      float l1=dot(r1,vec3(.33)),l2=dot(r2,vec3(.33)); float st=texture2D(uNoise,vec2(vWP.x*.012+vWP.z*.01,vWP.y*.1)).r; vec3 base=mix(vec3(.40,.36,.31),vec3(.66,.60,.52),st); base=mix(base,vec3(.60,.44,.31),smoothstep(.55,.8,texture2D(uNoise,vWP.xy*.02).r)*.6);
      base*=mix(vec3(1.),r1*2.38,.95)*mix(vec3(1.),r2*2.38,.6); float nn=texture2D(uNoise,vWP.xz*.09+vWP.y*.05).r; float mo=smoothstep(.42,.78,vWN.y+nn*.45-.12); float dr=smoothstep(.62,.8,texture2D(uNoise,vec2(vWP.x*.09+vWP.z*.07,vWP.y*.013)).r)*.55*(1.-bw.y); vec3 moss=mix(vec3(.13,.19,.055),vec3(.30,.35,.12),nn)*mix(vec3(1.),texture2D(uGrass,vWP.xz*.22).rgb*2.38,.8); base=mix(base,moss,mo); base=mix(base,base*vec3(.42,.46,.4),dr); diffuseColor.rgb=base*mix(.34,1.15,ao); `}),this.ghostM=[8380576,16743014].map(s=>new zs({color:s,transparent:!0,opacity:.42,depthWrite:!1}))}cliff(e){let t=new Uint32Array(e,0,2),n=t[0],s=t[1],r=8,a=new Int16Array(e,r,n*3);r+=n*6,r+=(4-n*6%4)%4;let o=new Uint8Array(e,r,n);r+=n,r+=(4-n%4)%4;let c=new Uint16Array(e,r,s),l=new Float32Array(n*3),h=new Float32Array(n*3);for(let u=0;u<n*3;u++)l[u]=a[u]/400;for(let u=0;u<n;u++)h[u*3]=h[u*3+1]=h[u*3+2]=1-ka(.3,1.05,o[u]/255);let m=new Dt;m.setAttribute("position",new ht(l,3)),m.setAttribute("color",new ht(h,3)),m.setIndex(new ht(new Uint16Array(c),1)),m.computeVertexNormals();let f=this.rock=new gt(m,this.cliffM);f.castShadow=f.receiveShadow=!0,this.s.add(f)}sky(){let e=this.skyM=new ot({side:mi,depthWrite:!1,uniforms:Object.assign({a:{value:Zi(0)},b:{value:Zi(0)},moon:{value:new O(.4,.24,-.85).normalize()}},vt),vertexShader:"varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }",fragmentShader:"varying vec3 d; uniform vec3 a,b,uSunD,uSunC,moon,uFog; uniform float uNight,uT; uniform sampler2D uNoise; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} void main(){ vec3 n=normalize(d); float y=n.y; vec3 c=mix(b,a,pow(clamp(y*1.7,0.,1.),.62)); c=mix(uFog,c,smoothstep(-.06,.1,y)); float s=max(dot(n,uSunD),0.); c+=uSunC*(pow(s,900.)*8.+pow(s,24.)*.16)*(1.-uNight); vec2 q=n.xz/max(.12,y+.12); float w=texture2D(uNoise,q*.05+uT*.0006).r*.6+texture2D(uNoise,q*.13-uT*.0009).r*.4; c=mix(c,mix(b,vec3(1.),.35)*(1.-uNight*.75),smoothstep(.52,.78,w)*.55*smoothstep(.02,.3,y)); float mo=dot(n,moon); c+=uNight*(vec3(1.,.95,.8)*smoothstep(.99962,.99975,mo)*1.4+vec3(.5,.6,.9)*pow(max(mo,0.),180.)*.35); vec2 g=vec2(atan(n.x,n.z)*60.,n.y*90.); vec2 gi=floor(g); float r=h(gi); vec2 f=fract(g)-.5-(vec2(h(gi+3.),h(gi+7.))-.5)*.6; c+=uNight*step(.955,r)*smoothstep(.09,.0,length(f))*(.5+.5*sin(uT*2.+r*90.))*smoothstep(.05,.3,y); gl_FragColor=vec4(c,1.); }"}),t=new gt(new Ho(400,32,20),e);t.frustumCulled=!1,t.renderOrder=-10,this.s.add(t)}clouds(){this.cl=[];let e=this.low?7:12;for(let s=0;s<e;s++){let r=s/(e-1),a=new ot({transparent:!0,depthWrite:!1,side:ci,uniforms:Object.assign({k:{value:r}},vt),vertexShader:"varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",fragmentShader:"varying vec3 p; uniform float k,uT,uNight; uniform vec3 uCloud,uCloudD,uFog,uSunD,uSunC; uniform sampler2D uNoise; float f(vec2 q){ return texture2D(uNoise,q*.0042+uT*vec2(.0011,.0003)).r*.56+texture2D(uNoise,q*.0135-uT*vec2(.0009,-.0006)).r*.29+texture2D(uNoise,q*.041+uT*.0014).r*.15; } void main(){ vec2 q=p.xz; float n=f(q), e=f(q-uSunD.xz*5.); float a=smoothstep(.30+k*.29,.42+k*.29,n); float li=clamp((n-e)*5.+.5+k*.3,0.,1.); vec3 c=mix(uCloudD,uCloud,li*.75+k*.25); float d=length(p-cameraPosition); float fa=smoothstep(130.,330.,d); c=mix(c,uFog,fa*.9); a=mix(a,1.,fa*(1.-k)); a*=1.-smoothstep(340.,395.,d); gl_FragColor=vec4(c,a*.9); }"}),o=new gt(new Hs(900,900),a);o.rotation.x=-Math.PI/2,o.position.set(20,-15.5+r*7.4,0),o.renderOrder=s+1,this.s.add(o),this.cl.push(o)}let t=yl(),n=Xn(5);this.puffs=[];for(let s=0;s<16;s++){let r=new Cn({map:t,transparent:!0,depthWrite:!1,opacity:.3}),a=new Gn(r);a.userData={x:n()*130-45,y:-6+n()*34,z:s<5?15+n()*8:-26-n()*60,v:.25+n()*.5,o:s<5?.1:.5};let o=s<5?14:34;a.scale.set(o*(1+n()),o*.36,1),a.renderOrder=20,this.s.add(a),this.puffs.push(a)}}peaks(e){if(!e)return;let t=Km(e),n=Xn(9),s=[];t.computeBoundingBox();let r=t.boundingBox,a=r.max.y-r.min.y,o=[[-52,-34,62],[-38,-70,78],[-84,-60,70],[70,-30,58],[88,-62,80],[62,-84,90],[112,-24,52],[-104,-20,50],[14,-110,98],[-20,-130,84],[128,-90,88],[-130,-84,76],[46,-140,92],[-68,-150,100],[96,-150,96],[104,18,40],[-72,6,44]],c=Ts(new li({map:t.userData.map,roughness:.95,color:14998731}),{}),l=new Fi(t,c,o.length),h=new Le;o.forEach(([m,f,u],p)=>{let v=u/a,g=v*(1+n()*.5);h.compose(new O(m,-34-r.min.y*v,f),new $t().setFromAxisAngle(new O(0,1,0),Math.floor(n()*4)*1.57+n()*.5),new O(g,v,g)),l.setMatrixAt(p,h)}),l.frustumCulled=!1,this.s.add(l)}plants(){let e=Xn(21),t=new fn,n=Ld(3),s=Ld(8);this.spots=[];let r=(l,h,m,f,u,p)=>this.spots.push({x:l,y:h,z:m,k:f,s:u,r:p,c:it(Math.floor(l/lt),Math.round(h/Ft),Math.floor(m/It))});for(let l=0;l<Ga;l++)for(let h=0;h<Jm;h++)for(let m=0;m<fu;m++)if(!qt(l,m,h)&&qt(l,m-1,h)){let f=m===0&&l<2&&h>2;!f&&e()<.3&&r(l*lt+1.5+e()-.5,m*Ft,h*It+1.2+e()*.8,"pine",.75+e()*.5,e()*6.3);let u=f?3:7;for(let p=0;p<u;p++)r(l*lt+e()*lt,m*Ft-.05,h*It+e()*It,"tuft",.7+e()*.8,e()*6.3);e()<.7&&r(l*lt+e()*lt,m*Ft,h*It+.3+e()*.8,"bush",.6+e()*.7,e()*6.3)}let a=new xr;this.rock.updateMatrixWorld();for(let l=0;l<(this.low?90:190);l++){let h=-22+e()*(Ga*lt+44),m=-8+e()*48;a.set(new O(h,m+.1,30),new O(0,-.12,-1).normalize());let f=a.intersectObject(this.rock)[0];f&&f.face.normal.y>.12&&this.spots.push({x:f.point.x,y:f.point.y-.1,z:f.point.z,k:e()<.22?"pine":"bush",s:.5+e()*.75,r:e()*6.3,c:it(Math.floor(f.point.x/lt),Math.floor(f.point.y/Ft),Math.floor(f.point.z/It))})}let o="transformed.x+=sin(uT*1.3+position.y*2.+instanceMatrix[3].x)*.022*max(0.,position.y); transformed.z+=cos(uT*1.1+instanceMatrix[3].x)*.014*max(0.,position.y);",c=Ts(new li({vertexColors:!0,roughness:.9,side:ci}),{vert:o,flip:1});this.pl={};for(let[l,h]of[["pine",n],["bush",jm(4)],["tuft",$m()]]){let m=this.spots.filter(u=>u.k===l).length,f=new Fi(h,c,m);f.castShadow=l!=="tuft",f.receiveShadow=!0,f.frustumCulled=!1,this.s.add(f),this.pl[l]=f}}growth(e){let t={pine:0,bush:0,tuft:0},n=new Le,s=new $t,r=new O(0,1,0),a=new Pe;for(let o of this.spots){if(e.grid.has(o.c))continue;let[c,l,h]=rt(o.c);if(o.k==="pine"&&[-1,0,1].some(u=>e.grid.has(it(c+u,l,h-1))||e.grid.has(it(c+u,l,h-2)))||o.k!=="tuft"&&(e.grid.has(it(c+1,l,h))&&o.k==="pine"&&o.x%lt>1.6||e.grid.has(it(c-1,l,h))&&o.k==="pine"&&o.x%lt<1.4))continue;let m=this.pl[o.k],f=t[o.k]++;s.setFromAxisAngle(r,o.r),n.compose(new O(o.x,o.y,o.z),s,new O(o.s,o.s,o.s)),m.setMatrixAt(f,n),m.setColorAt(f,a.setHSL(0,0,.82+o.r%1*.36))}for(let o in t)this.pl[o].count=t[o],this.pl[o].instanceMatrix.needsUpdate=!0,this.pl[o].instanceColor&&(this.pl[o].instanceColor.needsUpdate=!0)}fall(){let e=Ga*lt-.3,t=new Hs(3.2,50,10,60),n=t.attributes.position;for(let r=0;r<n.count;r++){let a=n.getY(r);n.setZ(r,Math.cos(n.getX(r)*.9)*.7+Math.max(0,10-a)*.035)}t.computeVertexNormals(),this.fallM=new ot({transparent:!0,depthWrite:!1,side:ci,uniforms:vt,vertexShader:"varying vec2 u; varying vec3 p; void main(){ u=uv; p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",fragmentShader:"varying vec2 u; varying vec3 p; uniform float uT,uNight; uniform vec3 uFog,uSunC,uCloud; uniform sampler2D uNoise; void main(){ float a=texture2D(uNoise,vec2(u.x*.55,u.y*1.7+uT*.19)).r, b=texture2D(uNoise,vec2(u.x*1.5+.3,u.y*3.4+uT*.33)).r; float e=smoothstep(0.,.22,u.x+(b-.5)*.3)*smoothstep(1.,.78,u.x+(a-.5)*.3); float d=smoothstep(.32,.7,a*.6+b*.5); vec3 c=mix(uCloud*vec3(.55,.68,.78),uCloud,d); float low=smoothstep(3.,-13.,p.y); c=mix(c,uFog,low); gl_FragColor=vec4(c,e*(.45+.55*d)*smoothstep(0.,.05,u.y)*smoothstep(1.,.985,u.y)); }"});let s=new gt(t,this.fallM);s.position.set(e,7,6.2),s.renderOrder=15,this.s.add(s)}props(e,t){let n=(r,a,o,c,l,h,m)=>{if(!r)return;let f=Km(r),u=(f.computeBoundingBox(),f.boundingBox),p=l/(u.max.y-u.min.y),v=new gt(f,Ts(new li({map:f.userData.map,roughness:.85}),{}));return v.scale.setScalar(p),v.rotation.y=h,v.position.set(a,o-u.min.y*p,c),v.castShadow=v.receiveShadow=!0,this.s.add(v),v};this.gate=n(e,1.5,0,13.7,4.7,-Math.PI/2),n(t,4.1,0,14.3,1.25,-Math.PI/2+.25),n(t,-1.1,0,14.3,1.25,-Math.PI/2-.25);let s=new fn;for(let r=0;r<9;r++)s.box(1,-1.3+r*.03,-.42-r*.34,14.6+r*.52,4.3-r*.03,-.02-r*.34,15.25+r*.52,12169890,.95+r%3*.06);this.s.add(...this.mesh(s))}mesh(e){let t=[];for(let n=0;n<Pd;n++){let s=e.b[n];if(!s.p.length)continue;let r=new Dt;r.setAttribute("position",new ht(new Float32Array(s.p),3)),r.setAttribute("normal",new ht(new Float32Array(s.n),3)),r.setAttribute("color",new ht(new Float32Array(s.c),3));let a=new gt(r,this.m[n]);a.castShadow=n!==3,a.receiveShadow=!0,t.push(a)}return t}storey(e){let t=new Di;for(let n of this.mesh(e))t.add(n);for(let[n,s]of[["face",!this.cut],["in",!!this.cut]]){let r=new Di;r.name=n,r.visible=s;for(let a of this.mesh(e[n]))r.add(a);t.add(r)}return t}setCut(e){this.cut=e,this.hq.visible=!!e;for(let t of this.lv)t&&t.traverse(n=>{n.name==="face"&&(n.visible=!e),n.name==="in"&&(n.visible=e)})}decos(e){this.dq.clear();for(let t in e.deco){let n=e.deco[t],[s,r]=this.dg[n],[a,o,c]=rt(t),l={bonsai:1.15,lantern:1.35,cat:.5,crane:1.35}[n],h=new gt(s,r);h.scale.setScalar(l),h.position.set((a+.5)*lt,o*Ft,(c+.42)*It),h.rotation.y=((a*7+c*3)%5-2)*.22,h.castShadow=h.receiveShadow=!0,this.dq.add(h)}}furn(e){this.hq.clear();let t=e.rooms.filter(s=>s.t==="home"&&!(s.wip>0)).flatMap(s=>s.cells),n={};e.fp||(e.fp={});for(let s in e.fp)t.includes(e.fp[s][0])?n[e.fp[s][0]]=(n[e.fp[s][0]]||0)+1:delete e.fp[s];for(let s of e.own){let r=e.fp[s];if(!r){let h=t.slice().sort((f,u)=>(n[f]||0)-(n[u]||0))[0];if(!h)continue;let m=n[h]||0;n[h]=m+1,r=e.fp[s]=[h,[.5,1.5,2.5][m%3],m>2?1.35:1.85,0]}let[a,o,c]=rt(r[0]),l=new Di;for(let h of this.mesh(this.pg?.[s]||((this.pg=this.pg||{})[s]=Qm(s))))l.add(h);l.position.set(a*lt+r[1],o*Ft+.01,c*It+r[2]),l.rotation.y=r[3],l.userData.k=s,this.hq.add(l)}this.hq.visible=!!this.cut}pickProp(e,t){if(!this.cut)return null;let n=this.rc||(this.rc=new xr);n.setFromCamera(new Se(e,t),this.cam);let s=n.intersectObjects(this.hq.children,!0)[0];for(s=s&&s.object;s&&!s.userData.k;)s=s.parent;return s?s.userData.k:null}moveProp(e,t,n,s){let{origin:r,direction:a}=this.ray(n,s),o=null;for(let l of e.rooms)if(l.t==="home")for(let h of l.cells){let[m,f,u]=rt(h),p=(f*Ft+.3-r.y)/a.y;if(p<0)continue;let v=r.x+a.x*p-m*lt,g=r.z+a.z*p-u*It,d=Math.abs(v-1.5)+Math.abs(g-1.4);v>-.3&&v<3.3&&g>-.6&&g<3&&(!o||d<o.q)&&(o={q:d,c:h,x:m,y:f,z:u,px:Ml(v,.4,2.6),pz:Ml(g,.45,2.05)})}if(!o)return;e.fp[t]=[o.c,o.px,o.pz,e.fp[t][3]];let c=this.hq.children.find(l=>l.userData.k===t);c&&c.position.set(o.x*lt+o.px,o.y*Ft+.01,o.z*It+o.pz)}goods(e){let t=new Le,n=new $t,s=new O(0,1,0),r={tea:[9.4,12.75],rice:[11.1,12.85],ware:[9.4,14.15],wood:[11.1,14.15]};if(!this.pal){this.pal={};let a=Ts(new li({color:9068346,roughness:.9}),{});for(let o in r){let c=this.pal[o]=new Di;for(let l=0;l<5;l++){let h=new gt(new ln(1.4,.05,.19),a);h.position.set(r[o][0],.09,r[o][1]-.5+l*.25),h.castShadow=h.receiveShadow=!0,c.add(h)}for(let l of[-.55,.55]){let h=new gt(new ln(.1,.08,1.2),a);h.position.set(r[o][0]+l,.03,r[o][1]),c.add(h)}this.s.add(c)}}for(let a in this.pal)this.pal[a].visible=!e.free&&(a!=="ware"||e.lv>1)&&(a!=="wood"||e.lv>2);for(let a in this.gd){let o=e.free||a==="ware"&&e.lv<2||a==="wood"&&e.lv<3||e.stock[a]<1?0:Math.min(9,Math.ceil(e.stock[a]/(Gi(e)/9))),c=this.gd[a];if(!(c.count===o&&c._n===o)){c._n=o;for(let l=0;l<o;l++){let h=l<4?0:l<7?1:2,m=h===0?l:h===1?l-4:l-7,f={tea:.5,rice:.55,ware:.6,wood:.42}[a],u=r[a][0]+(h===0?(m%2-.5)*.62:h===1?(m-1)*.42:(m-.5)*.4),p=r[a][1]+(h===0?((m>>1)-.5)*.5:0);n.setFromAxisAngle(s,(l*7%5-2)*.13+(a==="wood"?0:.2)),t.compose(new O(u,h*f*.82+.11,p),n,new O(f,f,f)),c.setMatrixAt(l,t)}c.count=o,c.instanceMatrix.needsUpdate=!0}}this.gp=r}rebuild(e,t,n){let s=new Set;for(let r of t)for(let a of[r-1,r,r+1])a>=0&&a<fu&&s.add(a);for(let r of s){let a=Oa(e,r),o=this.lv[r];o&&(this.s.remove(o),o.traverse(l=>l.geometry&&l.geometry.dispose()));let c=this.storey(a);c.lamps=a.lamps,this.lv[r]=c,this.s.add(c)}n&&this.pop(e,n),this.lights(),this.growth(e),this.decos(e),this.furn(e),this._S=e}pop(e,t){let n=t.y,s=Oa(e,n,t),r=this.storey(s),a=Oa(e,n,null,t),o=this.storey(a);this.s.remove(this.lv[n]),this.lv[n].traverse(h=>h.geometry&&h.geometry.dispose()),o.lamps=[...a.lamps,...s.lamps],this.lv[n]=o,this.s.add(o,r);let c=[(t.x+t.n/2)*lt,n*Ft,(t.z+.5)*It],l=r.children.slice();r.position.set(...c),l.forEach(h=>{h.position.set(-c[0],-c[1],-c[2])}),this.fly.push({e:r,t:0,y:n,base:c[1]}),this.dust(t)}dust(e){for(let t=0;t<10*e.n;t++){let n=new Gn(new Cn({map:this.pt||(this.pt=yl()),transparent:!0,depthWrite:!1,opacity:.5,color:14206886}));n.position.set((e.x+Math.random()*e.n)*lt,e.y*Ft+.2,(e.z+.9+Math.random()*.3)*It),n.renderOrder=30,this.s.add(n),this.fx.push({e:n,t:0,l:.7+Math.random()*.4,v:[(Math.random()-.5)*3,1+Math.random(),1.5*Math.random()],k:1+Math.random()})}}smoke(e){for(let t of e.rooms)if((t.t==="food"||t.t==="bath")&&Math.random()<.5){let n=new Gn(new Cn({map:this.pt||(this.pt=yl()),transparent:!0,depthWrite:!1,opacity:.22,color:t.t==="bath"?16777215:13616827}));n.position.set((t.x+Math.random()*t.n)*lt,t.y*Ft+1.9,(t.z+1)*It+.2),n.renderOrder=30,this.s.add(n),this.fx.push({e:n,t:0,l:2.6,v:[.3,.9,.25],k:.8,o:.22})}}lights(){let e=new Float32Array(Ha*Va*_l),t=(n,s,r,a)=>{let o=(n+lt)/lt*2-.5,c=(s+Ft*1.5)/Ft*2-.5,l=(r+It*.5)/It*2-.5;for(let h=-3;h<=3;h++)for(let m=-3;m<=3;m++)for(let f=-3;f<=3;f++){let u=Math.round(o)+h,p=Math.round(c)+m,v=Math.round(l)+f;if(u<0||p<0||v<0||u>=Ha||p>=Va||v>=_l)continue;let g=(u-o)**2+(p-c)**2*.8+(v-l)**2;e[u+Ha*(p+Va*v)]+=a*.42/(1+g*1.05)*Math.max(0,1-g/13)}};for(let n of this.lv)if(n)for(let[s,r,a,o]of n.lamps)t(s,r,a,o);t(.4,1.8,13.6,1),t(2.6,1.8,13.6,1);for(let n=0;n<e.length;n++)this.grid[n*4+3]=Math.min(255,255*(1-Math.exp(-e[n]*.95)));this.gt.needsUpdate=!0}folk(){this.fk={};let e=60,t=`
      float hip=.3, sd=clamp(position.x*14.,-1.,1.), ph=st.x, arm=smoothstep(.13,.2,abs(position.x))*smoothstep(.24,.34,position.y)*(1.-smoothstep(.5,.62,position.y)), leg=1.-smoothstep(.0,hip,position.y);
      if(st.y<.5||st.y>4.5){ transformed.z+=sd*sin(ph)*.12*leg*st.z; transformed.y+=max(0.,sd*cos(ph))*.045*leg*st.z; transformed.z-=sd*sin(ph)*.1*arm*st.z; transformed.x+=sin(ph)*.018*position.y*st.z; }
      if(st.y>.5&&st.y<1.5&&position.y<hip){ float k=hip-position.y; transformed.z+=min(k,.16)*1.0; transformed.y=hip-.02-max(0.,k-.1)*.9; }
      if(st.y>1.5&&st.y<2.5&&position.y<hip){ transformed.y=position.y*.35+hip*.65; transformed.z-=(hip-position.y)*.5; }
      if(st.y>4.5&&st.y<5.5){ transformed.y+=arm*(.13+.13*sin(uT*2.2+sd*1.3+ph)); transformed.z+=arm*.09*cos(uT*1.9+ph); transformed.x+=sin(uT*1.4+ph)*.05*position.y; }
      if(st.y>5.5){ transformed.z+=arm*(.1+.05*sin(uT*5.+ph)); transformed.y+=arm*.04*sin(uT*5.+ph+sd); }`;for(let n in this.folkG){let s=this.folkG[n],r=new gr(new Float32Array(e*4),4);r.setUsage(ed),s.setAttribute("st",r);let a=Ts(new li({map:s.userData.map,roughness:.82}),{vhead:"attribute vec4 st;",vert:t,who:1}),o=new Fi(s,a,e);o.count=0,o.castShadow=!0,o.receiveShadow=!0,o.frustumCulled=!1,o.setColorAt(0,new Pe(1,1,1)),this.s.add(o),this.fk[n]=o}this.slots=new Map}who(e){return e.vip?Nr[e.vip]:["porter","scholar",["lady","child","scholar","lady","child"][Math.floor(e.seed*50)%5],e.seed<.6?"pilgrim":"lady","merchant",e.seed<.5?"lady":"scholar"][e.f]}people(e,t){let n=this._M||(this._M=new Le),s=this._q||(this._q=new $t),r=this._e||(this._e=new An),a=new O,o=new O,c=this._c||(this._c=new Pe),l=vt.uT.value,h={},m=0;if(!this.um){let u=new Go(.52,.26,12,1,!0);this.um=new Fi(u,new li({roughness:.7,side:ci,flatShading:!0}),200),this.um.count=0,this.um.castShadow=!0,this.um.frustumCulled=!1,this.s.add(this.um)}for(let u in this.fk)h[u]=0;this.hit=[];let f=(u,p,v,g,d,y,E,M,b,_)=>{let x=this.fk[u],S=h[u];if(!x||S>=60)return;h[u]++;let R=1.28*b,A=v;y===1&&(A-=.28*R),y===2&&(A-=.19*R),y===3?n.set(0,-R,0,p+.62,0,0,R,A,-R,0,0,g,0,0,0,1):(r.set(0,d,0),s.setFromEuler(r),n.compose(a.set(p,A,g),s,o.setScalar(R))),x.setMatrixAt(S,n),x.setColorAt(S,c.setHSL(_*7.3%1,.22,.86+_*3.1%1*.1)),x.geometry.attributes.st.setXYZW(S,E,y,M,0)};for(let[u,p]of this.slots)for(let v=0;v<p.length;v++)p[v]&&(p[v].in!==u||p[v].dead)&&(p[v]=null);for(let u of e.guests){let p=this.who(u),v=(p==="child"?.72:.94)+u.seed*.1;if(u.in>0){let b=e.rooms.find(I=>I.id===u.in);if(u._p=null,!b)continue;let _=this.slots.get(b.id);_||this.slots.set(b.id,_=[]);let x=_.indexOf(u);if(x<0&&(x=_.findIndex(I=>!I),x<0&&(x=_.length),_[x]=u),!xl[b.t]&&!this.cut)continue;let S=ye[b.t].cap,[R,A,N]=rt(b.cells[x%b.n]),L=qm(b.t,R,A,N)[Math.floor(x/b.n)%S];if(!L)continue;f(p,L[0],L[1],L[2],L[3]+Math.sin(l*.5+u.seed*20)*.12*(L[4]===3?0:1),L[4],u.seed*9,0,v,u.seed),this.hit.push([u,L[0],L[1]+.5,L[2]]);continue}let g=this.where(u),d=u._p||(u._p=g.slice()),y=Math.min(1,t*14);for(let b=0;b<3;b++)d[b]+=(g[b]-d[b])*y;let E=u.path&&u.i<u.path.length-1,M=g[3]-(u._a??g[3]);for(;M>Math.PI;)M-=6.2832;for(;M<-Math.PI;)M+=6.2832;if(u._a=(u._a??g[3])+M*Math.min(1,t*9),u._w=(u._w||0)+((E?1:0)-(u._w||0))*Math.min(1,t*8),u._h=(u._h??u.seed*9)+t*9*(u._w>.05?1:0),f(p,d[0],d[1]+Math.abs(Math.sin(u._h))*.035*u._w,d[2],u._a,0,u._h,u._w,v,u.seed),this.hit.push([u,d[0],d[1]+.6,d[2]]),this.wx==="rain"&&this.um&&m<200){let b=e.grid.get(u.at);if(!b||ye[b.t].open){let _=p==="child"?.8:1;this.um.setMatrixAt(m,n.makeScale(_,_,_).setPosition(d[0]+.06,d[1]+1.34*v,d[2]+.05)),this.um.setColorAt(m++,c.setHex([13124911,14260794,4157304,15127464,8231514][u.seed*5|0]))}}}if(e.free)this.goods(e);else{let u=e.rooms.filter(g=>g.t==="home"),p=u.find(g=>!(g.wip>0)),v=e.min>21.5*60||e.min<420;if(p&&!v&&e.staff.filter(g=>!g.r&&!(e.out&&e.out.w===g.id)).slice(0,6).forEach((g,d)=>{if(this.hold&&this.hold.w===g)return;let y=p.x*lt+.55+d*.62,E=p.y*Ft,M=p.z*It+2.5;f(Ua[g.m],y,E,M,Math.sin(l*.5+d)*.3,0,d,0,.96,d*.17),this.hit.push([{wk:g},y,E+.6,M])}),v||e.pool.forEach((g,d)=>{let y=6.3+d*.85,E=13.75+d%2*.35;f(Ua[g.m],y,0,E,.25+Math.sin(l*.6+d*2)*.25,0,d,0,.96,d*.23),this.hit.push([{pool:g},y,.6,E])}),e.ask&&!v){let g={purse:"waiter",mother:"mother",teaman:"merchant",rock:"builder",raise:"waiter",poet:"scholar",rival:"porter",officer:"officer"}[e.ask];f(g,6.4,0,11.7,.3,0,1,0,1,.5),this.hit.push([{ask:1},6.4,.6,11.7])}e.paid<5&&Fs(e)-e.day<=1&&!v&&(f("banker",3.2,0,10.9,.5,0,2,0,1,.5),this.hit.push([{bank:1},3.2,.6,10.9]));for(let g of e.rooms)if(g.wip>0)for(let d=0;d<Math.min(3,g.n+1);d++){let y=(g.x+.5+d*.95)*lt*1,E=Math.min(y,(g.x+g.n)*lt-.5),M=d%2;f("builder",E,g.y*Ft+(M?1.56:0),g.z*It+(M?3.05:2.3),M?Math.PI:Math.PI+(d-1)*.4,6,d*2,0,.98,.5)}if(this.hold){let g=this.hold;f(Ua[g.w.m],g.x,g.y+.25+Math.sin(l*9)*.04,g.z,0,5,1,0,1.05,.5)}this.goods(e);for(let g in this.gp)e.stock&&(g!=="ware"||e.lv>1)&&(g!=="wood"||e.lv>2)&&this.hit.push([{good:g},this.gp[g][0],.4,this.gp[g][1]])}this.um&&(this.um.count=m,this.um.instanceMatrix.needsUpdate=!0,this.um.instanceColor&&(this.um.instanceColor.needsUpdate=!0));for(let u of e.rooms)!ye[u.t].open&&(xl[u.t]||this.cut)&&Xm(u,e).forEach((p,v)=>{if(p[6]){if(this.hold&&this.hold.w===p[6])return;this.hit.push([{wk:p[6]},p[0],p[1]+.6,p[2]])}let g=(u.id*.37+v*.21)%1;f(p[4],p[0]+(p[5]===5?Math.sin(l*.7+g*9)*.35:0),p[1],p[2],p[3]+(p[5]===5?Math.sin(l*.9+g*5)*.5:Math.sin(l*.6+g*9)*.3),p[5],g*9,0,.96,g)});for(let u in this.fk){let p=this.fk[u];p.count=h[u],p.instanceMatrix.needsUpdate=!0,p.instanceColor.needsUpdate=!0,p.geometry.attributes.st.needsUpdate=!0}}where(e){let t=.55+e.seed*.5,n=c=>{let[l,h,m]=rt(c);return[l*lt+1+e.seed*7%1,h*Ft,(m+1)*It-t]};if(!e.path||e.i>=e.path.length-1)return[...n(e.at),e._a??0];let s=n(e.path[e.i]),r=n(e.path[e.i+1]),a=e.u,o=rt(e.path[e.i]);if(Math.abs(r[1]-s[1])>.1){let c=o[0]*lt,l=r[1]>s[1],h=l?a:1-a,m=Math.min(s[1],r[1]),f=(o[2]+1)*It-.72,u=ka(0,.18,h),p=ka(.85,1,h);return[qn(qn(s[0],c+.25+(lt-.5)*h,u),r[0],l?p:0),m+Ft*Ml((h-.04)/.92,0,1),f,l?Math.PI/2:-Math.PI/2]}return[qn(s[0],r[0],a),s[1],qn(s[2],r[2],a),Math.atan2(r[0]-s[0],r[2]-s[2])]}post(){let e=new Se;if(this.r.getDrawingBufferSize(e),this.low)return;let t=this.cp=new $h(this.r,new at(e.x,e.y,{type:Pt})),n=this.ao=new ou(this.s,this.cam,e.x,e.y);n.configuration.aoRadius=1.6,n.configuration.distanceFalloff=.8,n.configuration.intensity=1.9,n.configuration.color=Zi(1708560),n.configuration.gammaCorrection=!1,n.configuration.halfRes=!0,n.setQualityMode("Medium"),t.addPass(n),this.bl=new Pa(e,.4,.65,.92),t.addPass(this.bl),this.ts=new Da({uniforms:{tDiffuse:{value:null},px:{value:new Se},f:{value:.5},k:{value:1}},vertexShader:"varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 u; uniform sampler2D tDiffuse; uniform vec2 px; uniform float f,k; void main(){ float b=smoothstep(.3,.7,abs(u.y-f))*k; vec3 c=texture2D(tDiffuse,u).rgb; if(b>.02){ float w=1.; for(int i=0;i<16;i++){ float a=float(i)*2.39996; float r=sqrt(float(i)+.5)*.95*b; vec3 s=texture2D(tDiffuse,u+vec2(cos(a),sin(a))*r*px).rgb; float q=1.+dot(s,vec3(.5)); c+=s*q; w+=q; } c/=w; } vec2 v=u-.5; c*=1.-dot(v,v)*.42; gl_FragColor=vec4(c,1.); }"}),t.addPass(this.ts),t.addPass(new eu)}size(e,t){this.r.setSize(e,t,!1),this.cam.aspect=e/t,this.cam.fov=e<t?38:27,this.cam.updateProjectionMatrix(),this.cp&&(this.cp.setPixelRatio(this.r.getPixelRatio()),this.cp.setSize(e,t),this.ts.uniforms.px.value.set(1.6/e,1.6/t))}time(e){this.time0(e);let t=this.wet||0;if(t<.01)return;let n=Zi(9280166).lerp(Zi(1844544),vt.uNight.value);this.sun.intensity*=1-t*.72,this.hemi.intensity*=1+t*.12,this.hemi.color.lerp(n,t*.4),vt.uFog.value.lerp(n,t*.75),vt.uSunC.value.multiplyScalar(1-t*.8),this.skyM.uniforms.a.value.lerp(n,t*.8),this.skyM.uniforms.b.value.lerp(n,t*.8),vt.uCloud.value.lerp(n,t*.6);for(let s of this.puffs)s.material.color.lerp(n,t*.6)}time0(e){let t=e/60,n=0;for(;n<uu.length-2&&uu[n+1][0]<=t;)n++;let s=uu[n],r=uu[n+1],a=Ml((t-s[0])/(r[0]-s[0]),0,1),o=g=>Zi(s[g]).lerp(Zi(r[g]),a),c=g=>qn(s[g],r[g],a),l=t>5.6&&t<19.2,h=l?(t-5.6)/13.6:(t+24-19.2)%24/10.4,m=qn(-1.15,1.05,h),f=l?.2+Math.sin(h*Math.PI)*.72:.75,u=new O(Math.sin(m)*Math.cos(f),Math.sin(f),Math.cos(m)*Math.cos(f)*.85).normalize();vt.uSunD.value.copy(u),this.sun.target.position.set(Ga*lt/2,13,4),this.sun.position.copy(this.sun.target.position).addScaledVector(u,95),this.sun.color.copy(o(3)),this.sun.intensity=c(4),this.hemi.color.copy(o(5)),this.hemi.groundColor.copy(o(6)),this.hemi.intensity=c(7)*1.9,vt.uNight.value=c(9),vt.uFog.value.copy(o(8)),vt.uSunC.value.copy(o(3)).multiplyScalar(Math.min(1,c(4)/3)),this.skyM.uniforms.a.value.copy(o(1)),this.skyM.uniforms.b.value.copy(o(2));let p=o(8).multiplyScalar(.72).lerp(o(5),.35),v=Zi(16777215).lerp(o(3),.5).multiplyScalar(qn(1.05,.26,c(9))).lerp(o(2),.25);vt.uCloud.value.copy(v),vt.uCloudD.value.copy(p);for(let g of this.puffs)g.material.color.copy(v);this.bl&&(this.bl.strength=qn(.12,.62,c(9)))}frame(e){vt.uT.value+=e;let t=this.cur,n=1-Math.exp(-e*7);t.t.lerp(this.tgt,n),t.y+=(this.yaw-t.y)*n,t.p+=(this.pitch-t.p)*n,t.d+=(this.dist-t.d)*(1-Math.exp(-e*4)),this.cam.position.set(t.t.x+Math.sin(t.y)*Math.cos(t.p)*t.d,t.t.y+Math.sin(t.p)*t.d,t.t.z+Math.cos(t.y)*Math.cos(t.p)*t.d),this.cam.lookAt(t.t);for(let s of this.fly.slice()){s.t+=e*2.1;let r=Math.min(1,s.t),a=r<1?1-Math.pow(1-r,3):1,o=Math.sin(r*Math.PI*2.2)*(1-r)*.14;s.e.position.y=s.base+(1-a)*2.4,s.e.scale.set(1-o*.5,Math.max(.05,a)+o,1-o*.5),r>=1&&(this.fly.splice(this.fly.indexOf(s),1),s.e.position.y=s.base,s.e.scale.set(1,1,1),this.lv[s.y].add(s.e))}for(let s of this.fx.slice()){s.t+=e;let r=s.t/s.l;if(r>=1){this.s.remove(s.e),s.e.material.dispose(),this.fx.splice(this.fx.indexOf(s),1);continue}s.e.position.x+=s.v[0]*e,s.e.position.y+=s.v[1]*e,s.e.position.z+=s.v[2]*e;let a=s.k*(.6+r*1.8);s.e.scale.set(a,a,1),s.e.material.opacity=(s.o||.5)*(1-r)*Math.min(1,r*6)}for(let s of this.puffs){let r=s.userData;r.x+=r.v*e,r.x>95&&(r.x=-60),s.position.set(r.x,r.y,r.z),s.material.opacity=r.o*ka(-60,-35,r.x)*(1-ka(70,95,r.x))}if(this.sky2(e),this.works(e),this.trail.on){this.trail.frame(e);return}this.cp?this.cp.render(e):this.r.render(this.s,this.cam)}works(e){if(!this.fw){let a=new Dt;a.setAttribute("position",new ht(new Float32Array(900*3),3)),a.setAttribute("color",new ht(new Float32Array(900*3),3)),this.fw=new Uo(a,new ya({size:.55,map:this.pt||(this.pt=yl()),vertexColors:!0,transparent:!0,depthWrite:!1,blending:yr})),this.fw.frustumCulled=!1,this.fw.renderOrder=28,this.fp=Array.from({length:900},()=>({l:0})),this.fi=0,this.ft=0,this.s.add(this.fw)}if(this.party&&(this.ft-=e,this.ft<=0)){this.ft=.35+Math.random()*.9;let a=this.cur.t.x+(Math.random()-.5)*this.cur.d*.75,o=this.cur.t.y+this.cur.d*(.08+Math.random()*.16),c=13+Math.random()*5,l=Zi([16757322,16738890,9425151,16769162,13081599][Math.random()*5|0]),h=3.4+this.cur.d*.035;for(let m=0;m<90;m++){let f=Math.acos(2*Math.random()-1),u=Math.random()*6.283,p=this.fp[this.fi++%900];p.x=a,p.y=o,p.z=c;let v=h*(.85+Math.random()*.3);p.u=Math.sin(f)*Math.cos(u)*v,p.v=Math.cos(f)*v,p.w=Math.sin(f)*Math.sin(u)*v,p.l=p.m=1.2+Math.random()*.6,p.c=l}this.onBang&&this.onBang()}let n=this.fw.geometry.attributes.position,s=this.fw.geometry.attributes.color,r=0;this.fp.forEach((a,o)=>{if(a.l<=0){s.setXYZ(o,0,0,0);return}r=1,a.l-=e;let c=Math.exp(-e*1.5);a.u*=c,a.v=a.v*c-e*1.6,a.w*=c,a.x+=a.u*e,a.y+=a.v*e,a.z+=a.w*e;let l=Math.max(0,a.l/a.m)*1.7;n.setXYZ(o,a.x,a.y,a.z),s.setXYZ(o,a.c.r*l,a.c.g*l,a.c.b*l)}),this.fw.visible=!!r,r&&(n.needsUpdate=!0,s.needsUpdate=!0)}sky2(e){let t=1-Math.exp(-e*.9),n=this.wet=qn(this.wet||0,this.wx==="rain"?1:0,t),s=qn(this.seaK||0,this.wx==="sea"?1:0,t);if(Math.abs(s-(this.seaK||0))>1e-5&&(this.seaK=s,this.cl.forEach((a,o)=>{a.position.y=-15.5+o/(this.cl.length-1)*(7.4+s*3.4)+s*3.6})),!this.rn){let a=this.low?1100:2400,o=new Float32Array(a*6),c=new Float32Array(a*2),l=Xn(9);for(let m=0;m<a;m++){let f=l(),u=l(),p=l();o.set([f,u,p,f,u,p],m*6),c[m*2+1]=1}let h=new Dt;h.setAttribute("position",new ht(o,3)),h.setAttribute("e",new ht(c,1)),this.rn=new Fo(h,new ot({transparent:!0,depthWrite:!1,uniforms:Object.assign({c:{value:new O},sp:{value:60},o:{value:0}},vt),vertexShader:"attribute float e; uniform float uT,sp; uniform vec3 c; varying float a; void main(){ vec3 s=vec3(sp*1.3,sp*.8,34.); vec3 q=position*s; q.y=mod(q.y-uT*(30.+position.x*8.)-c.y,s.y)-s.y*.5; q.x=mod(q.x-c.x,s.x)-s.x*.5; vec3 w=vec3(c.x+q.x,c.y+q.y,q.z+3.); w+=vec3(.10,1.,0.)*e*.9; a=1.-e*.8; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",fragmentShader:"uniform float o,uNight; varying float a; void main(){ gl_FragColor=vec4(mix(vec3(.86,.91,.96),vec3(.45,.52,.7),uNight),a*o); }"})),this.rn.frustumCulled=!1,this.rn.renderOrder=30,this.s.add(this.rn)}this.rn.visible=n>.02;let r=this.rn.material.uniforms;r.o.value=n*.42,r.c.value.copy(this.cur.t),r.sp.value=Math.max(26,this.cur.d*.8)}ray(e,t){let n=this.rc||(this.rc=new xr);return n.setFromCamera(new Se(e,t),this.cam),n.ray}pick(e,t,n){let{origin:s,direction:r}=this.ray(e,t),a=[],o="";for(let c=5;c<260;c+=.1){let l=Math.floor((s.x+r.x*c)/lt),h=Math.floor((s.y+r.y*c)/Ft),m=Math.floor((s.z+r.z*c)/It);if(m<0)break;if(l<0||l>=Ga||h>=fu||m>=Jm)continue;if(h<0){if(qt(l,h,m))break;continue}let f=it(l,h,m);if(f===o)continue;o=f;let u=n.grid.get(f);if(u)return{air:a,hit:u,at:[l,h,m]};if(qt(l,h,m))break;a.push([l,h,m])}return{air:a,hit:null}}plane(e,t,n){let{origin:s,direction:r}=this.ray(e,t),a=(n-s.z)/r.z;return[s.x+r.x*a,s.y+r.y*a]}ghost(e,t){if(this.gh||(this.gh=new Fi(new ln(lt-.1,Ft-.1,It-.1),this.ghostM[0],6),this.gh.frustumCulled=!1,this.gh.renderOrder=40,this.s.add(this.gh)),this.gh.visible=!!e,!e)return;this.gh.material=this.ghostM[t?0:1],this.gh.count=e.length;let n=new Le;e.forEach((s,r)=>this.gh.setMatrixAt(r,n.makeTranslation((s[0]+.5)*lt,(s[1]+.5)*Ft,(s[2]+.5)*It))),this.gh.instanceMatrix.needsUpdate=!0}thumbs(){let e={},t=this.r,n=176,s=new at(n,n,{samples:4,colorSpace:oi}),r=new ds,a=new jt(24,1,1,100),o=new xs(16773336,3.4),c=new Uint8Array(n*n*4);o.position.set(-6,9,10),r.add(o,new ms(13623541,10127988,2.2));let l=vt.uNight.value;vt.uNight.value=0;let h=6,m=3;for(let f of ar){let u=ss(1,!0);u.rooms=[{id:1,t:f,x:h,y:9,z:m,n:1,cells:[it(h,9,m)],sup:0}],f==="stair"&&u.rooms.push({id:2,t:"deck",x:h,y:10,z:m,n:1,cells:[it(h,10,m)],sup:0}),Ls(u);let p=new Di;for(let x of this.mesh(Oa(u,9)))x.castShadow=x.receiveShadow=!1,p.add(x);if(f==="stair")for(let x of this.mesh(Oa(u,10)))p.add(x);r.add(p);let v=(h+.5)*lt,g=9*Ft+(Vy[f]??1.7),d=(m+.5)*It,y=Wy[f]||17;a.position.set(v-y*.42,g+y*.24,d+y*.87),a.lookAt(v,g,d);let E=t.toneMapping;t.setRenderTarget(s),t.setClearColor(0,0),t.clear(),t.render(r,a),t.readRenderTargetPixels(s,0,0,n,n,c),t.setRenderTarget(null);let M=document.createElement("canvas");M.width=M.height=n;let b=M.getContext("2d"),_=b.createImageData(n,n);for(let x=0;x<n;x++)for(let S=0;S<n*4;S+=4){let R=(n-1-x)*n*4+S,A=x*n*4+S,N=c[R+3]/255;for(let L=0;L<3;L++)_.data[A+L]=255*Math.pow(Math.min(1,c[R+L]/255/(N||1)*1.05),1/1.12);_.data[A+3]=c[R+3]}b.putImageData(_,0,0),e[f]=M.toDataURL("image/webp",.9),r.remove(p),p.traverse(x=>x.geometry&&x.geometry.dispose())}return vt.uNight.value=l,s.dispose(),e}faces(){let e={},t=this.r,n=144,s=new at(n,n,{samples:4,colorSpace:oi}),r=new ds,a=new jt(20,1,.1,20),o=new xs(16773336,2.6),c=new Uint8Array(n*n*4);o.position.set(-2,3,4),r.add(o,new ms(14674165,11573888,2)),a.position.set(.25,.86,1.75),a.lookAt(0,.74,0);for(let l in this.folkG){let h=new gt(this.folkG[l],new li({map:this.folkG[l].userData.map,roughness:.85}));r.add(h),t.setRenderTarget(s),t.setClearColor(0,0),t.clear(),t.render(r,a),t.readRenderTargetPixels(s,0,0,n,n,c),t.setRenderTarget(null),r.remove(h);let m=document.createElement("canvas");m.width=m.height=n;let f=m.getContext("2d"),u=f.createImageData(n,n);for(let p=0;p<n;p++)u.data.set(c.subarray((n-1-p)*n*4,(n-p)*n*4),p*n*4);f.putImageData(u,0,0),e[l]=m.toDataURL("image/webp",.9)}return s.dispose(),e}proj(e,t,n){let s=new O(e,t,n).project(this.cam);return[(s.x+1)/2,(1-s.y)/2,s.z]}},Vy={deck:.4,stair:2},Wy={deck:13,stair:19,shrine:20,stage:19},Xn=i=>()=>{i=i+1831565813|0;let e=Math.imul(i^i>>>15,1|i);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296},za=i=>{let e=atob(i),t=new Uint8Array(e.length);for(let n=0;n<t.length;n++)t[n]=e.charCodeAt(n);return t.buffer};function vl(i,e){e.flipY=!1,e.needsUpdate=!0;let[t,n]=new Uint32Array(i,0,2),s=new Dt,r=8;return s.setAttribute("position",new ht(new Float32Array(i,r,t*3),3)),r+=t*12,s.setAttribute("uv",new ht(new Float32Array(i,r,t*2),2)),r+=t*8,s.setAttribute("normal",new ht(new Int8Array(i,r,t*4),4,!0)),r+=t*4,s.setIndex(new ht(new Uint16Array(i,r,n),1)),s.userData.map=e,s}var Km=i=>i;function qy(){let e=new Uint8Array(262144),t=Xn(3),n=[4,8,16,32,64].map(c=>[c,Float32Array.from({length:c*c},t)]),s=new Float32Array(256*256),r=9,a=-9;for(let c=0;c<256;c++)for(let l=0;l<256;l++){let h=0,m=.5;for(let[f,u]of n){let p=l/256*f,v=c/256*f,g=p|0,d=v|0,y=p-g,E=v-d,M=y*y*(3-2*y),b=E*E*(3-2*E),_=(x,S)=>u[x%f+S%f*f];h+=m*((_(g,d)*(1-M)+_(g+1,d)*M)*(1-b)+(_(g,d+1)*(1-M)+_(g+1,d+1)*M)*b),m*=.52}s[c*256+l]=h,r=Math.min(r,h),a=Math.max(a,h)}for(let c=0;c<256*256;c++){let l=(s[c]-r)/(a-r)*255;e[c*4]=e[c*4+1]=e[c*4+2]=l,e[c*4+3]=255}let o=new ps(e,256,256);return o.wrapS=o.wrapT=Bn,o.minFilter=Ms,o.magFilter=xt,o.generateMipmaps=!0,o.needsUpdate=!0,o}function yl(){let i=document.createElement("canvas");i.width=i.height=128;let e=i.getContext("2d"),t=Xn(8);for(let s=0;s<26;s++){let r=t()*6.3,a=t()*30,o=64+Math.cos(r)*a,c=64+Math.sin(r)*a*.8,l=14+t()*20,h=e.createRadialGradient(o,c,0,o,c,l);h.addColorStop(0,"rgba(255,255,255,.2)"),h.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=h,e.fillRect(0,0,128,128)}let n=new Bo(i);return n.colorSpace=oi,n}function Nd(i,e){let t=[],n=[],s=[];for(let a of i.b){for(let o of a.p)t.push(o);for(let o of a.n)n.push(o);for(let o of a.c)s.push(o)}let r=new Dt;return r.setAttribute("position",new ht(new Float32Array(t),3)),r.setAttribute("normal",new ht(new Float32Array(n),3)),r.setAttribute("color",new ht(new Float32Array(s),3)),r}function eg(i,e,t,n,s,r,a,o,c,l,h=.34){for(let m=0;m<o;m++){let f=e()*6.283,u=Math.sqrt(e())*r,p=u/r,v=t+Math.cos(f)*u,g=s+Math.sin(f)*u,d=n+a*(1-p*p)*(.55+e()*.45),y=f+(e()-.5)*1.4,E=.35+e()*.7,M=h*(.7+e()*.6),b=Math.cos(y)*M*(1-E*.4),_=Math.sin(y)*M*(1-E*.4),x=M*E*.7,S=h*.24,R=-Math.sin(y)*S,A=Math.cos(y)*S,N=Math.cos(f)*p*.8,L=Math.sin(f)*p*.8,I=1,U=Math.hypot(N,I,L),G=[N/U,I/U,L/U],j=e()<.5?c:l,V=.62+(d-n)/a*.5,Y=[v+R,d,g+A],W=[v-R,d,g-A],ee=[v+b,d+x,g+_],Z=[v+b*.55+R*1.5,d+x*.7,g+_*.55+A*1.5],H=[v+b*.55-R*1.5,d+x*.7,g+_*.55-A*1.5];i.sq(5,[Y,Z,ee,H],[G,G,G,G],j,V)}}function Ld(i){let e=Xn(i),t=new fn,n=[0,-.3,0],s=[.25,1,.15],r=[n];for(let o=0;o<7;o++)n=[n[0]+s[0]*.42,n[1]+s[1]*.42,n[2]+s[2]*.42],r.push(n),s=[s[0]*.6+(e()-.42)*.85,.75+e()*.3,s[2]*.6+(e()-.3)*.5];for(let o=0;o<7;o++)t.bar(0,r[o],r[o+1],.2-o*.02,.2-o*.02,5979434);let a=(o,c,l,h)=>{eg(t,e,o,c,l,h,h*.42,Math.round(120*h),3103280,4684346,.26)};a(n[0],n[1]-.05,n[2],.95);for(let o=3;o<7;o++){let c=o*2.4+e(),l=.8+e()*.7,h=r[o],m=[h[0]+Math.cos(c)*l,h[1]+.1+e()*.2,h[2]+Math.sin(c)*l*.8+.25];t.bar(0,h,m,.08,.08,5979434),a(m[0],m[1]-.03,m[2],.55+e()*.35)}return Nd(t)}function jm(i){let e=Xn(i),t=new fn;for(let n=0;n<5;n++)eg(t,e,(e()-.5)*.9,e()*.2,(e()-.5)*.6,.38+e()*.2,.34+e()*.2,34,4615728,7771455,.2);return Nd(t)}function $m(){let i=Xn(6),e=new fn;for(let t=0;t<15;t++){let n=i()*6.3,s=i()*.22,r=Math.cos(n)*s,a=Math.sin(n)*s,o=.16+i()*.24,c=(i()-.5)*.25,l=(i()-.5)*.25,h=.028,m=[0,1,0],f=i()<.5?6258483:9083976;e.sq(5,[[r-h,0,a],[r+h,0,a],[r+c,o,a+l],[r+c,o,a+l]],[m,m,m,m],f)}return Nd(e)}var Ve=i=>document.getElementById(i),rg="yashang-v1",{W:Ja,H:bu,D:Ka}=as,ui=(i,e,t)=>Math.max(e,Math.min(t,i)),pu="\u96F6\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341",yt=i=>i<=10?pu[i]:i<20?"\u5341"+pu[i-10]:i<100?pu[i/10|0]+"\u5341"+(i%10?pu[i%10]:""):String(i),Mt=i=>Math.floor(i).toLocaleString("en-US"),qd=i=>"\xD7"+i.toFixed(2).replace(/0$/,"").replace(/\.0$/,""),js=null,pn={},P=null,K=null,Et={v:1,runs:{},opt:{snd:1,mus:1,tilt:1},seen:0},Je=null,wt=null,Bd=null,Jn=1,Fe=null,Zn=!1,wi=[0,0];var ag={},kd=!1,tg=0,Xt=!0;try{let i=JSON.parse(localStorage.getItem(rg));i&&i.v===1&&(Et=Object.assign(Et,i,{opt:Object.assign(Et.opt,i.opt)}))}catch{}var Ti=()=>{P&&(Et.runs[P.free?"free":"main"]=JSON.parse(JSON.stringify(P,(i,e)=>i[0]==="_"?void 0:e)));try{localStorage.setItem(rg,JSON.stringify(Et))}catch{}},Tt=null,Za,zd,Xy=i=>()=>(i=i*1664525+1013904223>>>0,i/4294967296);function Xd(){if(Tt){Tt.state==="suspended"&&Tt.resume().catch(()=>{});return}try{Tt=new(window.AudioContext||window.webkitAudioContext),Za=Tt.createGain(),Za.gain.value=.6,Za.connect(Tt.destination),zd=Tt.createBuffer(1,Tt.sampleRate*2,Tt.sampleRate);let i=zd.getChannelData(0),e=0;for(let t=0;t<i.length;t++)e=e*.97+(Math.random()*2-1)*.2,i[t]=e;Qy(),setInterval(Yy,200)}catch{Tt=null}}var Cr,Js;function Qy(){let i=Tt.createBufferSource();i.buffer=zd,i.loop=!0,Js=Tt.createBiquadFilter(),Js.type="lowpass",Js.frequency.value=500,Cr=Tt.createGain(),Cr.gain.value=0,i.connect(Js),Js.connect(Cr),Cr.connect(Za),i.start()}function Dr(i,e,t=0,n=2.4){if(!Tt)return;let s=Tt.currentTime+t,r=440*2**((i-69)/12);for(let[a,o]of[[1,1],[2,.42],[3,.2],[4.01,.09]]){let c=Tt.createOscillator(),l=Tt.createGain();c.frequency.setValueAtTime(r*a*1.012,s),c.frequency.exponentialRampToValueAtTime(r*a,s+.06),l.gain.setValueAtTime(0,s),l.gain.linearRampToValueAtTime(e*o,s+.006),l.gain.exponentialRampToValueAtTime(4e-4,s+n/a),c.connect(l),l.connect(Za),c.start(s),c.stop(s+n/a+.05)}}function bl(i,e,t=0){if(!Tt||!Et.opt.snd)return;let n=Tt.currentTime+t,s=Tt.createOscillator(),r=Tt.createGain();s.type="triangle",s.frequency.setValueAtTime(i,n),s.frequency.exponentialRampToValueAtTime(i*.55,n+.09),r.gain.setValueAtTime(e,n),r.gain.exponentialRampToValueAtTime(5e-4,n+.14),s.connect(r),r.connect(Za),s.start(n),s.stop(n+.16)}var He={build:i=>{for(let e=0;e<3+i;e++)bl(320-e*26+Math.random()*40,.34,e*.085);Et.opt.snd&&Dr(62,.1,.3)},no:()=>bl(150,.3),pick:()=>bl(560,.16),coin:()=>{Et.opt.snd&&(Dr(86,.035,0,.5),Dr(91,.03,.06,.6))},good:()=>{Et.opt.snd&&[62,66,69,74].forEach((i,e)=>Dr(i,.16,e*.11))},gone:()=>{bl(210,.3),bl(150,.3,.09)}},ig=0,ng=0,Wa=Xy(77),mu=[50,57,62,64,66,69,71,74,76,78,81],gu=5;function Yy(){if(!Tt||document.hidden)return;if(P&&Cr){Cr.gain.setTargetAtTime(Et.opt.snd?.1+K.cur.d*.0011:0,Tt.currentTime,.5);let e=P.wx==="rain"&&!Xt;Js.type=e?"bandpass":"lowpass",e?(Cr.gain.setTargetAtTime(Et.opt.snd?.5:0,Tt.currentTime,.5),Js.frequency.setTargetAtTime(2600,Tt.currentTime,.8)):Js.frequency.setTargetAtTime(380+Math.sin(performance.now()/5200)*160,Tt.currentTime,.8)}if(!Et.opt.mus||Tt.currentTime<ig)return;let i=ng%16;i===0&&Dr(mu[Wa()<.5?0:1],.13,.02,4),(i%2===0||Wa()<.22)&&Wa()<.68&&(gu=ui(gu+Math.round((Wa()-.5)*5),2,mu.length-1),Dr(mu[gu],.06+Wa()*.05,0,2.6),Wa()<.13&&Dr(mu[Math.max(0,gu-2)],.05,.03,2.4)),ng++,ig=Tt.currentTime+(i===15?1.9:.37)}var ut=(i,e)=>{let t=document.createElement("div");for(t.textContent=i,e&&(t.className=e),Ve("ts").append(t);Ve("ts").children.length>3;)Ve("ts").firstChild.remove();setTimeout(()=>t.remove(),3600)};function Qd(){Ve("bar").innerHTML=ar.map((i,e)=>`<button data-t="${i}" class="${Je===i?"on":""}" aria-label="${ye[i].n}\uFF0C${ye[i].c} \u6587"><img src="${ag[i]}" alt="" draggable="false"><b>${ye[i].n}</b>${P&&P.free?"":P&&!Br(P,i)?`<i class="lk">${ri[ye[i].lv].n}</i>`:`<i>${Or(P,i,1,0)}</i>`}</button>`).join("")}var Li="";function Zy(){let i=Math.floor(P.min/60)%24,e=Math.floor(P.min%60/10)*10,t=[P.day,i,e,P.money|0,P.rep|0,P.today.inc,P.today.guests,P.lv,P.paid,P.sites.length,P.homes,P.vdone.length,P.staff.length,Jn,P.guests.length].join();t!==Li&&(Li=t,Ve("dy").textContent="\u7B2C"+yt(P.day)+"\u5929",Ve("tm").textContent=i+":"+String(e).padStart(2,"0")+" "+vn(P).n,Ve("mo").textContent=P.free?"\u4E0D\u9650":Mt(P.money),Ve("re").textContent=Math.round(P.rep),Ve("td").textContent=`\u4ECA\u65E5\u63A5\u5F85 ${P.today.guests} \u4F4D\u5BA2\u4EBA\uFF0C\u6536\u5165 ${Mt(P.today.inc)} \u6587${P.nx?`\uFF0C\u660E\u65E5${P.nx==="sun"?"\u6674":"\u6709"+Ds[P.nx].n}`:""}`,Ky(),Ve("goal").hidden=P.free,document.querySelectorAll("[data-sp]").forEach(n=>n.classList.toggle("on",+n.dataset.sp===Jn)),document.querySelectorAll("#bar button").forEach(n=>{n.classList.toggle("dim",!P.free&&(!Br(P,n.dataset.t)||P.money<ye[n.dataset.t].c))}))}var Jy=()=>P.free?"":P.homes<2?"\u518D\u4FEE\u5EFA\u4E00\u95F4\u5B85\u9662\uFF0C\u624D\u6709\u5E8A\u4F4D\u96C7\u7B2C\u4E09\u4F4D\u4F19\u8BA1":P.staff.length<3&&In(P)>P.staff.length?"\u5C71\u95E8\u8FB9\u7AD9\u7740\u6765\u5E94\u52DF\u7684\u4EBA\uFF0C\u70B9\u51FB\u4ED6\u4EEC\u53EF\u4EE5\u96C7\u7528":P.rooms.some(i=>yn(P,i)==="staff")||P.staff.every(i=>i.r)?"":!P.sites.length&&!P.out?"\u5230\u300C\u63A2\u5C71\u300D\u91CC\u6D3E\u4E00\u4F4D\u4F19\u8BA1\u53BB\u540E\u5C71":"";function Ky(){let i=Ve("goal");if(i.hidden=P.free,P.free)return;let e=Gr(P),t=Hr(P),n=t.filter(o=>o[3]).length,s=Vr(P),r=Fs(P)-P.day,a=Jy();dn(i,`${a?`<p class="tu">${a}</p>`:""}<p><small>${e?`\u5347\u4E3A\u300C${e.n}\u300D`:P.won?"\u5DF2\u7ECF\u5706\u6EE1":"\u6700\u540E\u7684\u5FC3\u613F"}</small>${n===t.length&&e?`<b>\u6761\u4EF6\u5DF2\u6EE1\u8DB3\uFF0C\u9700\u8981 ${Mt(e.c)} \u6587</b>`:t.filter(o=>!o[3]).slice(0,2).map(o=>`${o[0]} ${o[1]}/${o[2]}`).join("\uFF0C")}</p>${s?`<p class="${r<=2?"warn":""}"><small>\u7B2C${yt(P.paid+1)}\u671F\u6B20\u6B3E</small>${Mt(s)} \u6587\uFF0C${r<=0?"\u4ECA\u65E5\u5230\u671F":r===1?"\u660E\u65E5\u5230\u671F":`${yt(r)}\u5929\u540E\u5230\u671F`}</p>`:""}`),Ve("goal").classList.toggle("rdy",!!e&&n===t.length&&P.money>=e.c)}var Su=0;Ve("card").addEventListener("pointerdown",()=>{Su=1});addEventListener("pointerup",()=>setTimeout(()=>{Su=0},60));addEventListener("pointercancel",()=>{Su=0});var Fd={};function jy(i){let e=i.id+":"+P.nid+":"+P.rooms.length;Fd.k!==e&&(Fd={k:e,p:Il(P,i)});let t=Fd.p;return t&&t.ok?`<button class="go" data-a="link">\u81EA\u52A8\u4FEE\u8DEF${P.free?"":`\uFF0C${Mt(t.c)} \u6587`}</button>`:"<p>\u9644\u8FD1\u6CA1\u6709\u5408\u9002\u7684\u4F4D\u7F6E\uFF0C\u8BF7\u624B\u52A8\u4FEE\u5EFA\u697C\u68AF\u548C\u6728\u53F0\u3002</p>"}var dn=(i,e)=>{i._h!==e&&(i._h=e,i.innerHTML=e)},vu=i=>i.length?`<ul>${i.map(([e,t])=>`<li class="${t>=1?"up":"dn"}"><span>${e}</span><b>${qd(t)}</b></li>`).join("")}</ul>`:"",$y={tea:"\u6B63\u5728\u8336\u697C\u559D\u8336\u3002",food:"\u6B63\u5728\u9762\u9986\u5403\u9762\u3002",shop:"\u6B63\u5728\u6742\u8D27\u94FA\u6311\u9009\u571F\u4EA7\u3002",inn:"\u6B63\u5728\u5BA2\u623F\u4F11\u606F\u3002",bath:"\u6B63\u5728\u6C64\u6C60\u6CE1\u6C64\u3002",stage:"\u6B63\u5728\u542C\u620F\u3002",shrine:"\u6B63\u5728\u4E0A\u9999\u3002"};function fi(){let i=Ve("card");if(!Fe){i.hidden=!0;return}if(i.hidden=!1,Fe.g){let p=Fe.g;if(!P.guests.includes(p)){Fe=null,i.hidden=!0;return}if(p.vip){let y=nn[p.vip],E=P.rooms.filter(_=>_.t===y.t),M=E.map(_=>Ol(P,_)).sort((_,x)=>x.filter(Boolean).length-_.filter(Boolean).length)[0],b=p.in>0||p.go>0;dn(i,`<div class="wh"><img src="${pn[K.who(p)]}" alt=""><h3>${y.n}<small>${y.job}</small></h3></div><p>${p.done?y.th:y.d}</p>${p.done?"":b?"<p>\u5DF2\u7ECF\u627E\u5230\u5408\u610F\u7684\u5730\u65B9\u3002</p>":`<h4>\u60F3\u8981\u4E00\u95F4${ye[y.t].n}</h4><ul>${y.q.map((_,x)=>`<li class="${M&&M[x]?"up":"dn"}"><span>${_}</span><b>${M&&M[x]?"\u7B26\u5408":"\u672A\u7B26\u5408"}</b></li>`).join("")}</ul><p class="mu">${E.length?`\u6309\u76EE\u524D\u6700\u63A5\u8FD1\u7684\u4E00\u95F4${ye[y.t].n}\u5224\u65AD\u3002`:`\u76EE\u524D\u8FD8\u6CA1\u6709${ye[y.t].n}\u3002`}${P.vip?`\u4F1A\u7B49\u5230\u7B2C${yt(P.vip.until)}\u5929\u3002`:""}</p>`}<button data-a="x">\u5173\u95ED</button>`);return}let v=Ps[p.f],g=p.in>0&&P.rooms.find(y=>y.id===p.in),d=Object.keys(p.need).map(y=>Lu[y]);dn(i,`<div class="wh"><img src="${pn[K.who(p)]}" alt=""><h3>${v.n}</h3></div><p>${g?$y[g.t]:p.out?"\u6E38\u89C8\u7ED3\u675F\uFF0C\u6B63\u5728\u4E0B\u5C71\u3002":d.length?d.join("\uFF0C")+"\u3002":"\u6B63\u5728\u6E38\u89C8\u3002"}</p><dl><dt>\u5269\u4F59\u91D1\u94B1</dt><dd>${Mt(p.purse)} \u6587</dd><dt>\u5DF2\u82B1\u8D39</dt><dd>${Mt(p.spent)} \u6587</dd><dt>\u4F53\u529B</dt><dd><i class="mt"><u style="width:${ui(p.st/v.st*100,0,100)}%"></u></i></dd></dl><button data-a="x">\u5173\u95ED</button>`);return}if(Fe.k){let p=Fe.k,v={tea:"\u8336\u697C",rice:"\u9762\u9986",ware:"\u6742\u8D27\u94FA",wood:"\u6C64\u6C60"}[p],g=P.mk[p],d=Ur(P,p);dn(i,`<h3>${Ns[p]}<small>${v}\u7528</small></h3><dl><dt>\u5B58\u8D27</dt><dd>${Math.floor(P.stock[p])} / ${Gi(P)} \u4EFD</dd><dt>\u4ECA\u65E5\u884C\u60C5</dt><dd class="${g<.85?"lo":g>1.2?"hi":""}">\u6BCF\u4EFD ${d} \u6587${g<.85?"\uFF0C\u4FBF\u5B9C":g>1.2?"\uFF0C\u504F\u8D35":""}</dd></dl><button class="go" data-buy="${p}">\u4E70\u4E8C\u5341\u4EFD\uFF0C${Mt(d*20)} \u6587</button><div class="cw"><span>\u6BCF\u5929\u65E9\u4E0A\u8865\u5230</span><button data-au="${p},-20" aria-label="\u51CF\u5C11">\u2212</button><b>${P.auto[p]}</b><button data-au="${p},20" aria-label="\u589E\u52A0">+</button></div><button data-a="x">\u5173\u95ED</button>`);return}if(Fe.p){let p=Fe.p,v=P.staff.length>=In(P),g=kr(p);if(!P.pool.includes(p)){Fe=null,i.hidden=!0;return}dn(i,`<div class="wh"><img src="${pn[Gd[p.m]]}" alt=""><h3>${p.n}</h3></div><p>\u524D\u6765\u5E94\u52DF\uFF0C\u64C5\u957F${ye[p.k].n}\u3002</p><dl><dt>\u624B\u827A</dt><dd>${wl(p.lv)}</dd><dt>\u6027\u683C</dt><dd>${Mn[p.tr][0]}\uFF0C${Mn[p.tr][1]}</dd><dt>\u6BCF\u65E5\u5DE5\u94B1</dt><dd>${rs(p)} \u6587</dd></dl>${v?'<p class="warn">\u5E8A\u4F4D\u4E0D\u8DB3\uFF0C\u518D\u4FEE\u5EFA\u4E00\u95F4\u5B85\u9662\u624D\u80FD\u96C7\u4EBA\u3002</p>':`<button class="${P.money<g?"off":"go"}" data-hire="${p.id}">\u96C7\u7528\uFF0C${g} \u6587</button>`}<button data-a="x">\u5173\u95ED</button>`);return}if(Fe.s){let p=Fe.s;if(!P.staff.includes(p)){Fe=null,i.hidden=!0;return}dn(i,`<div class="wh"><img src="${pn[Gd[p.m]]}" alt=""><h3>${p.n}</h3></div><p>${Yd(p)}\u3002\u6309\u4F4F\u4ED6\u53EF\u4EE5\u62D6\u5230\u522B\u7684\u5E97\u91CC\u3002</p><dl><dt>\u64C5\u957F</dt><dd>${ye[p.k].n}</dd><dt>\u624B\u827A</dt><dd>${wl(p.lv)}</dd><dt>\u6027\u683C</dt><dd>${Mn[p.tr][0]}\uFF0C${Mn[p.tr][1]}</dd><dt>\u6BCF\u65E5\u5DE5\u94B1</dt><dd>${rs(p)} \u6587</dd></dl><button data-a="x">\u5173\u95ED</button>`);return}if(Fe.b){let p=Vr(P),v=Fs(P)-P.day;if(!p){Fe=null,i.hidden=!0;return}dn(i,`<div class="wh"><img src="${pn.banker}" alt=""><h3>\u6C38\u548C\u94B1\u5E84</h3></div><p>${v<=0?"\u4ECA\u5929\u662F\u8FD8\u6B3E\u7684\u65E5\u5B50\uFF0C\u5929\u9ED1\u4EE5\u524D\u8BF7\u628A\u94B1\u5907\u597D\u3002":"\u660E\u5929\u5C31\u8981\u5230\u671F\u4E86\uFF0C\u6211\u5148\u4E0A\u6765\u7B49\u7740\uFF0C\u514D\u5F97\u8BEF\u4E86\u65F6\u8FB0\u3002"}</p><dl><dt>\u7B2C${yt(P.paid+1)}\u671F</dt><dd>${Mt(p)} \u6587</dd></dl><button class="${P.money<p?"off":"go"}" data-a="pay2">\u73B0\u5728\u507F\u8FD8</button><button data-a="x">\u5173\u95ED</button>`);return}let e=Fe,t=ye[e.t],n=`<div class="rw"><button data-a="del">\u62C6\u9664\uFF0C\u9000\u8FD8 ${P.free?0:Math.round(e.paid*.6)} \u6587</button><button data-a="x">\u5173\u95ED</button></div>`;if(t.open){let p=js&&e.cells.includes(js)?js:e.cells[0],v=e.t==="deck",g=P.deco[p];dn(i,`<h3>${t.n}</h3><p>${g?`\u8FD9\u91CC\u6446\u7740\u4E00${g==="crane"||g==="cat"?"\u53EA":"\u5EA7"}${Kt[g].n}\u3002${Kt[g].d}`:t.d}</p>${v&&g?'<button data-a="undeco">\u79FB\u8D70\u88C5\u9970</button>':v&&Object.keys(Kt).some(d=>Ll(P,d))?`<h4>\u6446\u653E\u88C5\u9970</h4><div class="dc">${Object.keys(Kt).filter(d=>Ll(P,d)).map(d=>`<button data-dc="${d}" title="${Kt[d].d}">${Kt[d].n}${P.free?"":`<i>${Kt[d].c}</i>`}</button>`).join("")}</div>`:""}${n}`);return}let s=is(P,e),r=Is(P,e),a=`<h3>${t.n}<small>\u7B2C${yt(e.y+1)}\u5C42\uFF0C${yt(e.n)}\u95F4${(e.lv||1)>1?`\uFF0C${yt(e.lv)}\u7B49`:""}</small></h3>${r?"":`<p class="warn">\u5BA2\u4EBA\u65E0\u6CD5\u5230\u8FBE\u8FD9\u91CC\u3002</p>${jy(e)}`}`;if(e.t==="home"&&!(e.wip>0)){dn(i,`${a}<p>${P.free?t.d:`\u300C${ri[P.lv].n}\u300D\uFF0C\u4F4F\u7740${yt(P.staff.length)}\u4F4D\u4F19\u8BA1\uFF0C\u5171\u6709${yt(In(P))}\u4E2A\u5E8A\u4F4D\u3002`}</p><div class="pr"><span>\u624B\u827A\u957F\u8FDB\u901F\u5EA6</span><b>${qd(s.q)}</b></div>${vu(s.list)}${P.free?"":'<button class="go" data-a="biz">\u6253\u5F00\u5B85\u9662</button>'}${n}`);return}if(e.wip>0){dn(i,`${a}<p>\u5DE5\u5320\u6B63\u5728\u65BD\u5DE5\uFF0C\u8FD8\u8981${yt(Math.max(1,Math.ceil(e.wip/60)))}\u4E2A\u65F6\u8FB0\u5DE6\u53F3\u3002</p>${n}`);return}let o=P.guests.filter(p=>p.in===e.id).length,c=yn(P,e),l=_n(P,e),h=lr(e),m=P.rcs.filter(p=>tn[p].t===e.t),f=Ul(P,e),u={staff:"\u6CA1\u6709\u4F19\u8BA1\uFF0C\u65E0\u6CD5\u5F00\u95E8\u3002",stock:`${Ns[Ln[e.t]]}\u7528\u5B8C\u4E86\uFF0C\u65E0\u6CD5\u5F00\u95E8\u3002`,shut:`\u505C\u4E1A\u4FEE\u7F2E\uFF0C\u7B2C${yt(e.shut||0)}\u5929\u91CD\u65B0\u5F00\u95E8\u3002`};dn(i,`${a}${c?`<p class="warn">${u[c]}</p>${c==="stock"?`<button class="go" data-gd="${Ln[e.t]}">\u53BB\u8FDB\u8D27</button>`:""}`:""}<div class="pr"><span>\u6BCF\u4F4D\u5BA2\u4EBA</span><b>${Mt(zr(P,e))} \u6587</b><em>\u57FA\u7840\u4EF7 ${t.p}</em></div>${vu([...Fl(P,e),...s.list])}${P.free?"":`<div class="sg">${so.map((p,v)=>`<button data-pr="${v}" class="${(e.pr??1)===v?"on":""}">${p[0]}</button>`).join("")}</div>${m.length>1?`<div class="sg">${m.map(p=>`<button data-rc="${p}" class="${Wu(e)===p?"on":""}">${tn[p].n}</button>`).join("")}</div>`:""}<div class="cw"><span>${l.length?l.map(p=>`${p.n}<i>${ye[p.k].n}${yt(p.lv)}\u7EA7</i>`).join(""):"\u6CA1\u6709\u4F19\u8BA1"}${l.length&&l.length<h?`<i class="warn">\u4EBA\u624B\u4E0D\u8DB3\uFF0C\u8FD8\u5DEE${yt(h-l.length)}\u4EBA</i>`:""}</span><button data-a="crew">\u6362\u4EBA</button></div>${(e.lv||1)<3?`<button data-a="up" ${f?'class="off"':'class="go"'}>${f&&f!=="\u91D1\u94B1\u4E0D\u8DB3"?f:`\u5347\u4E3A${yt((e.lv||1)+1)}\u7B49\uFF0C${Mt(nr(e))} \u6587`}</button>`:""}`}<dl><dt>\u5F53\u524D\u5BA2\u4EBA</dt><dd>${o} / ${sr(P,e)} \u4F4D</dd><dt>\u4ECA\u65E5\u6536\u5165</dt><dd>${Mt(e.last||0)} \u6587</dd><dt>\u6628\u65E5\u6536\u5165</dt><dd>${Mt(e.yes||0)} \u6587</dd></dl>${n}`)}var qa="home",eM={thirst:"\u559D\u8336",hunger:"\u5403\u9762",fun:"\u901B\u5E97",opera:"\u542C\u620F",sleep:"\u8FC7\u591C",bath:"\u6CE1\u6C64",pray:"\u4E0A\u9999"},tM={none:"\u6CA1\u6709\u8FD9\u79CD\u5E97",shut:"\u5E97\u6CA1\u6709\u5F00\u95E8",dear:"\u4EF7\u683C\u592A\u8D35",full:"\u5BA2\u6EE1",far:"\u8D70\u4E0D\u52A8\u4E86"},Gd=["waiter","lady","scholar","porter"],wl=i=>"\u25CF".repeat(i)+"\u25CB".repeat(5-i);function Yd(i){let e=P.rooms.find(n=>n.id===i.r);return P.out&&P.out.w===i.id?`\u6B63\u5728\u63A2${Ht[P.out.k].n}`:e?`\u5728${ye[e.t].n}\uFF0C\u7B2C${yt(e.y+1)}\u5C42`:i.hold?"\u4F11\u606F":"\u7A7A\u95F2"}function Ks(i){i&&(qa=i);let e="";if(qa==="home"){let t=Gr(P),n=Hr(P),s=Vr(P);e=`<div class="lv">${ri.slice(1).map((r,a)=>`<span class="${a+1<P.lv?"ps":a+1===P.lv?"on":""}">${r.n}</span>`).join("")}</div>${t?`<h4>\u5347\u4E3A\u300C${t.n}\u300D</h4><p>${t.open}\u3002</p>`:"<h4>\u6700\u540E\u7684\u5FC3\u613F</h4><p>\u8FD8\u6E05\u7956\u7236\u7684\u503A\uFF0C\u62DB\u5F85\u5B8C\u4ED6\u7684\u65E7\u8BC6\uFF0C\u96C6\u9F50\u4ED6\u7559\u4E0B\u7684\u624B\u672D\u3002</p>"}<ul class="rq">${n.map(r=>`<li class="${r[3]?"up":"dn"}"><span>${r[0]}</span><b>${r[1]} / ${r[2]}</b></li>`).join("")}</ul>${t?`<button class="main ${n.some(r=>!r[3])||P.money<t.c?"off":""}" data-a="uphome">\u5347\u7EA7\uFF0C${Mt(t.c)} \u6587</button>`:""}${s?`<h4>\u7956\u7236\u7684\u6B20\u6B3E</h4><p>\u7B2C${yt(P.paid+1)}\u671F ${Mt(s)} \u6587\uFF0C\u7B2C${yt(Fs(P))}\u5929\u7ED3\u675F\u65F6\u81EA\u52A8\u507F\u8FD8\u3002${P.grace?"\u5230\u671F\u94B1\u4E0D\u591F\uFF0C\u8FD9\u4E00\u671F\u53EF\u4EE5\u5BBD\u9650\u4E94\u5929\u3002":"\u8FD9\u4E00\u671F\u5DF2\u7ECF\u5BBD\u9650\u8FC7\uFF0C\u4E0D\u80FD\u518D\u62D6\u3002"}</p><button data-a="pay" class="${P.money<s?"off":""}">\u73B0\u5728\u507F\u8FD8</button>`:"<p>\u7956\u7236\u7684\u6B20\u6B3E\u5DF2\u7ECF\u8FD8\u6E05\u3002</p>"}${P.pages?`<button data-a="pages">\u9605\u8BFB\u7956\u7236\u7684\u624B\u672D\uFF0C\u5DF2\u6709${yt(P.pages)}\u9875</button>`:""}`}if(qa==="furn"){let t=Object.entries(Cs),n=t.filter(([o])=>Ai(P,o)),s=t.filter(([o,c])=>!c.gift&&!Ai(P,o)&&c.lv<=P.lv),r=t.filter(([o,c])=>!c.gift&&c.lv===P.lv+1),a=Object.entries($n);e=`<p>\u6DFB\u7F6E\u7684\u5BB6\u5177\u548C\u65E7\u8BC6\u9001\u6765\u7684\u4FE1\u7269\uFF0C\u90FD\u4F1A\u6446\u5728\u5B85\u9662\u91CC\u3002\u53EF\u4EE5\u6309\u81EA\u5DF1\u7684\u559C\u597D\u6446\u653E\u3002</p><button class="main" data-a="decor">\u53BB\u5E03\u7F6E</button>${n.length?`<h4>\u5DF2\u6709\u7684\u7269\u4EF6</h4><ul class="rq">${n.map(([,o])=>`<li><span>${o.n}${o.gift?`<i>${o.gift}</i>`:""}</span><b class="mu">${o.d}</b></li>`).join("")}</ul>`:""}${s.length?`<h4>\u53EF\u4EE5\u6DFB\u7F6E</h4><div class="pp">${s.map(([o,c])=>`<div><span><b>${c.n}</b><i>${c.d}</i></span><button class="${P.money<c.c?"off":"main"}" data-furn="${o}">${Mt(c.c)} \u6587</button></div>`).join("")}</div>`:""}${r.length?`<p class="mu">\u5347\u4E3A\u300C${ri[P.lv+1].n}\u300D\u540E\u8FD8\u53EF\u4EE5\u6DFB\u7F6E${r.map(([,o])=>o.n).join("\u3001")}\u3002</p>`:""}<h4>\u5C71\u4E2D\u53E4\u7269\uFF0C\u5DF2\u627E\u5230 ${P.curio.length} / ${a.length}</h4><p class="mu">\u63A2\u660E\u7684\u5730\u70B9\u53EF\u4EE5\u518D\u53BB\uFF0C\u6709\u65F6\u4F1A\u5E26\u56DE\u53E4\u7269\u3002\u6BCF\u96C6\u9F50\u56DB\u4EF6\uFF0C\u53EF\u4EE5\u5F97\u5230\u4E00\u5F20\u56FE\u7EB8\u3002</p>${P.curio.length?`<ul class="rq">${P.curio.map(o=>`<li><span>${$n[o][0]}</span><b class="mu">${$n[o][1]}</b></li>`).join("")}</ul>`:""}`}if(qa==="staff"){let t=P.staff.length>=In(P);e=`<p>\u5E8A\u4F4D ${P.staff.length} / ${In(P)}${t?"\uFF0C\u6269\u5EFA\u5B85\u9662\u540E\u624D\u80FD\u518D\u96C7\u4EBA":""}\u3002\u6BCF\u65E5\u5DE5\u94B1\u5171 ${Mt(P.staff.reduce((n,s)=>n+rs(s),0))} \u6587\u3002</p><div class="pp">${P.staff.map(n=>`<div><img src="${pn[["waiter","lady","scholar","porter"][n.m]]}" alt=""><span><b>${n.n}</b><i>${ye[n.k].n} ${wl(n.lv)}</i><i>${Mn[n.tr][0]}\uFF0C${Mn[n.tr][1]}</i><i>${Yd(n)}\uFF0C\u6BCF\u65E5 ${rs(n)} \u6587</i></span><button data-fire="${n.id}">\u8F9E\u9000</button></div>`).join("")}</div><h4>\u524D\u6765\u5E94\u52DF</h4><div class="pp">${P.pool.map(n=>`<div><img src="${pn[["waiter","lady","scholar","porter"][n.m]]}" alt=""><span><b>${n.n}</b><i>${ye[n.k].n} ${wl(n.lv)}</i><i>${Mn[n.tr][0]}\uFF0C${Mn[n.tr][1]}</i><i>\u6BCF\u65E5 ${rs(n)} \u6587</i></span><button class="${t||P.money<kr(n)?"off":"main"}" data-hire="${n.id}">\u96C7\u7528\uFF0C${kr(n)} \u6587</button></div>`).join("")||"<p>\u4ECA\u5929\u6CA1\u6709\u4EBA\u6765\uFF0C\u8FC7\u4E00\u4E24\u5929\u518D\u770B\u3002</p>"}</div>`}if(qa==="book"){let t=P.hist.at(-1),n=(o,c,l)=>`<tr><td>${o}</td><td>${Mt(c)}</td><td>${l==null?"":Mt(l)}</td></tr>`,s=P.led,r=o=>o.inc-o.wage-o.buy-o.build-o.debt,a=Object.entries(P.missY).map(([o,c])=>[o,Object.entries(c).sort((l,h)=>h[1]-l[1])[0],Object.values(c).reduce((l,h)=>l+h,0)]).sort((o,c)=>c[2]-o[2]).slice(0,6);e=`<table><tr><th></th><th>\u4ECA\u65E5</th><th>\u6628\u65E5</th></tr>${n("\u6536\u5165",P.today.inc,t&&t.inc)}${n("\u5DE5\u94B1\u548C\u4FEE\u7F2E",s.wage,t&&t.wage)}${n("\u8FDB\u8D27",s.buy,t&&t.buy)}${n("\u5EFA\u9020\u548C\u5347\u7EA7",s.build,t&&t.build)}${n("\u8FD8\u503A",s.debt,t&&t.debt)}${n("\u7ED3\u4F59",r({...s,inc:P.today.inc}),t&&r(t))}</table><h4>\u6628\u65E5\u6CA1\u6709\u505A\u6210\u7684\u751F\u610F</h4>${a.length?`<ul class="rq">${a.map(([o,c,l])=>`<li><span>\u60F3${eM[o]}\u7684\u5BA2\u4EBA ${l} \u4F4D</span><b>\u591A\u56E0${tM[c[0]]}</b></li>`).join("")}</ul>`:"<p>\u8FD8\u6CA1\u6709\u8BB0\u5F55\u3002</p>"}`}ni(`<div class="tb">${[["home","\u5B85\u9662"],["furn","\u5BB6\u4E2D"],["staff","\u4EBA\u624B"],["book","\u8D26\u672C"]].map(([t,n])=>`<button data-tab="${t}" class="${qa===t?"on":""}">${n}</button>`).join("")}</div>${e}<button data-a="shut">\u5173\u95ED</button>`,"wide")}function og(){let i=Fe;ni(`<h2>${ye[i.t].n}\u7684\u4EBA\u624B</h2><p>\u9700\u8981${yt(lr(i))}\u4F4D\u4F19\u8BA1\u3002\u64C5\u957F${ye[i.t].n}\u7684\u4F19\u8BA1\u80FD\u8BA9\u4EF7\u683C\u66F4\u9AD8\u3002</p><div class="pp">${P.staff.map(e=>`<div><img src="${pn[["waiter","lady","scholar","porter"][e.m]]}" alt=""><span><b>${e.n}</b><i>${ye[e.k].n} ${wl(e.lv)}</i><i>${Yd(e)}</i></span>${e.r===i.id?`<button data-asg="${e.id},0">\u64A4\u4E0B</button>`:P.out&&P.out.w===e.id?"":`<button class="main" data-asg="${e.id},1">\u6D3E\u6765\u8FD9\u91CC</button>`}</div>`).join("")}</div><button data-a="shut">\u5B8C\u6210</button>`,"wide")}var Es=null,ki=0,Hd="";async function lg(){ki||Xt||(ni(null),Je&&Kn(Je),Fe=null,fi(),ki=1,document.body.classList.add("trk"),ut.last=0,Ve("ld2").hidden=!!K.trail.ready,await K.trail.open(P),Ve("ld2").hidden=!0,Es=null,Hd="",wu(),Vd())}function Zd(){ki=0,K.trail.close(),document.body.classList.remove("trk"),Ve("tk").hidden=!0,Ve("mks").innerHTML="",Tl.s="",fi(),Li=""}function wu(){if(!ki)return;let i=Object.keys(Ht).filter(e=>P.sites.includes(e)||cr(P,e)).map(e=>{let t=K.trail.proj(e);return`<button class="sl ${P.sites.includes(e)?"kn":"nw"} ${Es===e?"se":""}" data-site="${e}" style="left:${(t[0]*innerWidth).toFixed(1)}px;top:${(t[1]*innerHeight).toFixed(1)}px">${Ht[e].n}</button>`}).join("");i!==Hd&&(Hd=i,Ve("mks").innerHTML=i)}function Vd(){let i=Ve("tk"),e=Es&&Ht[Es],t=P.out,n=Es&&P.sites.includes(Es);i.hidden=!1;let s=()=>`<div class="fp">${P.staff.map(r=>`<button data-go="${r.id}"><img src="${pn[Gd[r.m]]}" alt=""><b>${r.n}</b><i>${r.tr==="legs"?"\u811A\u529B\u597D":r.r?`\u5728${ye[P.rooms.find(a=>a.id===r.r).t].n}`:"\u7A7A\u95F2"}</i></button>`).join("")}</div>`;dn(i,t?`<h3>${Ht[t.k].n}</h3><p>${P.staff.find(r=>r.id===t.w).n}\u6B63\u5728\u8DEF\u4E0A\uFF0C\u8FD8\u8981\u8D70${yt(t.left)}\u5929\u3002\u96E8\u5929\u5C71\u8DEF\u96BE\u884C\uFF0C\u90A3\u4E00\u5929\u4E0D\u7B97\u5728\u5185\u3002</p>`:e?`<h3>${e.n}</h3><p>${n?e.f:e.d}</p><p class="mu">${n?"\u518D\u53BB\u4E00\u8D9F\u53EF\u80FD\u5E26\u56DE\u8D27\u7269\u3001\u94F6\u94B1\u6216\u53E4\u7269\uFF0C":""}\u5F80\u8FD4${yt(ro(P,{tr:""},Es))}\u5929${!n&&e.c?`\uFF0C\u82B1\u8D39 ${e.c} \u6587`:""}\u3002\u9009\u4E00\u4F4D\u4F19\u8BA1\u51FA\u53D1\uFF0C\u4ED6\u79BB\u5F00\u671F\u95F4\u4E0D\u80FD\u770B\u5E97\u3002</p>${s()}`:`<p>${P.sites.length?"\u70B9\u51FB\u5C71\u4E0A\u7684\u5730\u70B9\uFF0C\u6D3E\u4E00\u4F4D\u4F19\u8BA1\u524D\u53BB\u3002":"\u540E\u5C71\u8352\u5E9F\u591A\u5E74\uFF0C\u7956\u7236\u5F53\u5E74\u8D70\u8FC7\u7684\u5730\u65B9\u6216\u8BB8\u8FD8\u7559\u7740\u4E9B\u4EC0\u4E48\u3002\u70B9\u51FB\u5C71\u4E0A\u9732\u51FA\u6765\u7684\u5730\u70B9\uFF0C\u6D3E\u4E00\u4F4D\u4F19\u8BA1\u524D\u53BB\u3002"}</p>`)}function cg(){let i=jn[P.ask];ni(`<h2>${i.n}</h2><p>${i.d}</p><div class="pl">${i.o.map((e,t)=>`<button data-ans="${t}"><b>${e[0]}</b></button>`).join("")}</div>`)}var yu=[],Jd=i=>i.map(e=>`<p>${e}</p>`).join(""),Qn=(i,e,t="\u7EE7\u7EED",n)=>yu.push(()=>ni(`${n?`<div class="wh"><img src="${n}" alt=""><h2>${i}</h2></div>`:`<h2>${i}</h2>`}${e}<button class="main" data-a="shut">${t}</button>`));function hg(){if(!(Xt||Zn||ki||!Ve("md").hidden||!P)){if(yu.length){yu.shift()();return}if(P.lost){ni(`<h2>\u5B85\u9662\u6613\u4E3B</h2>${Jd(Cu)}<div class="rw">${Et.runs.ck?'<button class="main" data-a="back">\u56DE\u5230\u4E0A\u4E00\u6B21\u8FD8\u503A\u65F6</button>':""}<button ${Et.runs.ck?"":'class="main"'} data-a="new">\u91CD\u65B0\u5F00\u59CB</button></div>`);return}Ju(P),P.offer&&oM()}}function Sl(i,e){let t=Ve("tip");if(!i){t.hidden=!0;return}let n=ye[Je],s=e.c??Or(P,Je,i.length,i[0][1]),r=`<b>${n.n}${i.length>1?`\uFF0C${yt(i.length)}\u95F4`:""}</b>${P.free?"":`<span>${Mt(s)} \u6587</span>`}`;if(!e.ok)r+=`<p class="warn">${e.m}</p>`;else if(n.own){let h=ho(P,Je,i);r+=`<p>\u624B\u827A\u957F\u8FDB\u901F\u5EA6 <b>${qd(h.q)}</b></p>${vu(h.list)}`}else if(!n.open){let h=ho(P,Je,i);r+=`<p>\u6BCF\u4F4D\u5BA2\u4EBA <b>${Math.round(n.p*h.q)}</b> \u6587</p>${vu(h.list)}`}e.ok&&!Fu(P,i)&&(r+='<p class="warn">\u672A\u4E0E\u9053\u8DEF\u76F8\u90BB</p>'),t.innerHTML=r,t.hidden=!1;let a=wi[0],o=wi[1],c=t.offsetWidth,l=t.offsetHeight;t.style.left=ui(a+24,8,innerWidth-c-8)+"px",t.style.top=ui(o-l-18<60?o+26:o-l-18,60,innerHeight-l-110)+"px"}var Pr=(i,e)=>[i/innerWidth*2-1,1-e/innerHeight*2];function ug(i,e){let t=K.pick(...Pr(i,e),P);for(let n=t.air.length-1;n>=0;n--){let s=lo(P,Je,[t.air[n]]);if(s.ok||s.m==="\u91D1\u94B1\u4E0D\u8DB3")return t.air[n]}return t.air[t.air.length-1]||null}function Ir(){if(!Je||!P){K.ghost(null),Sl(null);return}let i=null;if(wt&&wt.c){let[t]=K.plane(...Pr(...wi),(wt.c[2]+.8)*Ka);i=oo(wt.c,[ui(Math.floor(t/Ja),0,ns-1)],Je)}else{let t=ug(...wi);t&&(i=[t])}if(Bd=i,!i){K.ghost(null),Sl(null);return}let e=lo(P,Je,i);return K.ghost(i,e.ok),Sl(i,e),e}function iM(){if(!Bd)return;let i=es(P,Je,Bd);if(!i.ok){He.no(),ut(i.m,"bad");return}He.build(i.room.n),K.rebuild(P,Je==="stair"?[i.room.y,i.room.y+1]:[i.room.y],i.room),fg(i.room,P.free?"":"-"+Mt(i.c),"out"),!P.free&&!ye[Je].open&&!ye[Je].own&&Is(P,i.room)&&yn(P,i.room)==="staff"&&ut("\u8FD8\u6CA1\u6709\u7A7A\u95F2\u7684\u4F19\u8BA1\u6765\u770B\u5E97"),!ye[Je].open&&!Is(P,i.room)&&ut("\u6B64\u623F\u95F4\u672A\u8FDE\u901A\uFF0C\u70B9\u51FB\u300C\u672A\u8FDE\u901A\u300D\u53EF\u81EA\u52A8\u4FEE\u8DEF"),Li="",Ti()}function fg(i,e,t){if(!e)return;let n=K.proj((i.x+i.n/2)*Ja,i.y*bu+1.9,(i.z+1)*Ka);if(n[2]>1)return;let s=document.createElement("div");s.className="fl "+(t||""),s.textContent=e,s.style.left=n[0]*innerWidth+"px",s.style.top=n[1]*innerHeight+"px",Ve("fls").append(s),setTimeout(()=>s.remove(),1500)}function Kn(i){Je=Je===i?null:i,Fe=null,fi(),Ve("hint").textContent=Je?ye[Je].d:"",Ve("hint").hidden=!Je,Qd(),Li="",Ir(),Je&&He.pick()}var Ji=new Map,Yn=null,$s=Ve("cv");$s.addEventListener("contextmenu",i=>i.preventDefault());$s.addEventListener("pointerdown",i=>{if(Xd(),!(!P||Xt)){if(ki){Ji.set(i.pointerId,[i.clientX,i.clientY]);return}try{$s.setPointerCapture(i.pointerId)}catch{}if(Ji.set(i.pointerId,[i.clientX,i.clientY]),wi=[i.clientX,i.clientY],Ji.size===2){let[e,t]=[...Ji.values()];Yn={d:Math.hypot(e[0]-t[0],e[1]-t[1]),m:[(e[0]+t[0])/2,(e[1]+t[1])/2],a:Math.atan2(t[1]-e[1],t[0]-e[0])},wt=null,Ir();return}if(wt={x:i.clientX,y:i.clientY,b:i.button,mv:0,c:null,touch:i.pointerType!=="mouse"},!Je&&i.button===0&&!P.free){let e=wt.touch?34:26,t=K.pickProp(...Pr(...wi));if(t)wt.k=t;else for(let[n,s,r,a]of K.hit||[])if(n.wk){let o=K.proj(s,r,a),c=Math.hypot(o[0]*innerWidth-wi[0],o[1]*innerHeight-wi[1]);c<e&&(e=c,wt.w=n.wk)}}if(Je&&i.button===0){let e=ug(...wi);wt.c=e,Ir()}}});$s.addEventListener("pointermove",i=>{if(!P||Xt)return;if(ki){let t=Ji.get(i.pointerId);t&&(K.trail.yaw=ui(K.trail.yaw-(i.clientX-t[0])*.003,-.6,.6),Ji.set(i.pointerId,[i.clientX,i.clientY]));return}let e=Ji.get(i.pointerId);if(e&&Ji.set(i.pointerId,[i.clientX,i.clientY]),Yn&&Ji.size>=2){let[t,n]=[...Ji.values()],s=Math.hypot(t[0]-n[0],t[1]-n[1]),r=[(t[0]+n[0])/2,(t[1]+n[1])/2],a=Math.atan2(n[1]-t[1],n[0]-t[0]);dg(Yn.d/s),Ya(r[0]-Yn.m[0],r[1]-Yn.m[1]);let o=a-Yn.a;Math.abs(o)<.5&&(K.yaw=ui(K.yaw+o*1.2,-1.15,1.15)),Yn={d:s,m:r,a};return}if(wi=[i.clientX,i.clientY],wt&&e){let t=i.clientX-e[0],n=i.clientY-e[1];if(wt.mv+=Math.abs(t)+Math.abs(n),wt.b===2){K.yaw=ui(K.yaw-t*.005,-1.15,1.15),K.pitch=ui(K.pitch+n*.004,-.05,.75);return}if(wt.k&&wt.mv>6){K.moveProp(P,wt.k,...Pr(...wi));return}if(wt.w&&wt.mv>8){sM();return}if(!Je||wt.b===1){wt.mv>5&&Ya(t,n);return}}Je&&Ir()});var nM=i=>{let e=Ji.delete(i.pointerId);if(Ji.size<2&&(Yn=null),!e||!wt)return;let t=wt;if(wt=null,!(t.b===2||t.b===1)){if(t.k){t.mv<7&&(P.fp[t.k][3]+=Math.PI/4,K.furn(P),ut(Cs[t.k].n)),He.pick(),Ti();return}if(t.w&&K.hold){rM(t.w);return}if(Je){t.c&&(wt=t,wi=[i.clientX,i.clientY],Ir(),wt=null,iM()),t.touch?(K.ghost(null),Sl(null)):Ir();return}t.mv<9&&aM(i.clientX,i.clientY)}};$s.addEventListener("pointerup",nM);$s.addEventListener("pointercancel",i=>{Ji.delete(i.pointerId),wt=null,Yn=null,K.hold=null,Ir()});function sM(){let i=wt.w,e=K.pick(...Pr(...wi),P),t=e.hit&&!ye[e.hit.t].open&&!ye[e.hit.t].own&&!(e.hit.wip>0)?e.hit:null,n=t?(t.z+1)*Ka:K.hold?K.hold.z:8,[s,r]=K.plane(...Pr(...wi),n);K.hold||(Fe=null,fi(),He.pick()),K.hold={w:i,x:s,y:r-.6,z:n+.3,r:t},K.ghost(t?t.cells.map(rt):null,!0);let a=Ve("tip");t?(a.innerHTML=`<b>${i.n}\u53BB${ye[t.t].n}</b><p>${i.k===t.t?"\u6B63\u662F\u4ED6\u64C5\u957F\u7684\u6D3B":`\u4ED6\u66F4\u64C5\u957F${ye[i.k].n}`}</p>`,a.hidden=!1,a.style.left=ui(wi[0]+24,8,innerWidth-220)+"px",a.style.top=ui(wi[1]-90,60,innerHeight-200)+"px"):a.hidden=!0}function rM(i){let e=K.hold.r;K.hold=null,K.ghost(null),Sl(null),e&&(po(P,i,e),He.build(0),ut(`${i.n}\u53BB${ye[e.t].n}\u770B\u5E97\u4E86`,"good")),Li="",Ti()}function aM(i,e){let t=null,n=30;for(let[s,r,a,o]of K.hit||[]){let c=K.proj(r,a,o),l=Math.hypot(c[0]*innerWidth-i,c[1]*innerHeight-e);l<n&&(n=l,t=s)}if(t&&t.ask){He.pick(),cg();return}if(t)Fe=t.wk?{s:t.wk}:t.pool?{p:t.pool}:t.good?{k:t.good}:t.bank?{b:1}:{g:t};else{let s=K.pick(...Pr(i,e),P);Fe=s.hit,js=s.at?it(...s.at):null}Fe&&He.pick(),fi()}function Ya(i,e){let t=K.cur.d*2*Math.tan(K.cam.fov*Math.PI/360)/innerHeight;K.tgt.x=ui(K.tgt.x-i*t*Math.cos(K.yaw),-8,ns*Ja+6),K.tgt.y=ui(K.tgt.y+e*t,-2,34),K.cur.t.copy(K.tgt)}function dg(i){K.dist=ui(K.dist*i,16,innerWidth<innerHeight?130:112),Yn&&(K.cur.d=K.dist)}$s.addEventListener("wheel",i=>{i.preventDefault(),P&&!Xt&&!ki&&dg(Math.exp(ui(i.deltaY,-120,120)*.0016))},{passive:!1});Ve("mks").addEventListener("pointerdown",i=>{let e=i.target.closest("[data-n]");if(e){i.preventDefault(),Je&&Kn(Je),e.dataset.n==="1"?cg():(Fe={b:1},fi());return}let t=i.target.closest("[data-v]");if(t){i.preventDefault(),Je&&Kn(Je),Fe={g:P.guests.find(s=>s.id===+t.dataset.v)},fi();return}let n=i.target.closest("[data-m],[data-gd]");n&&(i.preventDefault(),Xd(),Je&&Kn(Je),Fe=n.dataset.gd?{k:n.dataset.gd}:P.rooms.find(s=>s.id===+n.dataset.m)||null,He.pick(),fi())});addEventListener("keydown",i=>{if(i.ctrlKey||i.metaKey||!P||Xt)return;let e=i.key.toLowerCase();if(ki){(e==="escape"||e==="m")&&Zd();return}e==="escape"?Zn?As.photo():Je?Kn(Je):(Fe=null,fi()):e===" "?(i.preventDefault(),Jn=Jn?0:1,Li=""):e>="0"&&e<="9"?Kn(ar[(+e+9)%10]):e==="b"&&!P.free?Ks():e==="m"&&!P.free?lg():e==="q"?K.yaw=ui(K.yaw-.25,-1.15,1.15):e==="e"?K.yaw=ui(K.yaw+.25,-1.15,1.15):e==="h"?As.photo():e==="i"?As.cut():e==="arrowleft"||e==="a"?Ya(60,0):e==="arrowright"||e==="d"?Ya(-60,0):e==="arrowup"||e==="w"?Ya(0,60):(e==="arrowdown"||e==="s")&&Ya(0,-60)});var Bi=()=>{Li="",fi(),Ti()},As={biz:()=>P.free||Ks(),trek:()=>{P.free||lg()},tkx:()=>Zd(),decor:()=>{ni(null);let i=P.rooms.find(e=>e.t==="home");K.cut||As.cut(),K.tgt.set((i.x+i.n/2)*Ja,i.y*bu+1,(i.z+.5)*Ka),K.dist=18,K.yaw=0,K.pitch=.16,ut("\u6309\u4F4F\u5BB6\u5177\u53EF\u4EE5\u62D6\u52A8\uFF0C\u70B9\u51FB\u53EF\u4EE5\u8F6C\u5411")},pay2:()=>{let i=go(P);if(!i){He.no(),ut("\u91D1\u94B1\u4E0D\u8DB3","bad");return}He.good(),ut(`\u5DF2\u507F\u8FD8 ${Mt(i)} \u6587`,"good"),Wd(),Fe=null,Bi()},crew:()=>Fe&&og(),up:()=>{let i=qu(P,Fe);if(i){He.no(),ut(i,"bad");return}He.build(3),K.rebuild(P,[Fe.y]),K.dust(Fe),ut(`${ye[Fe.t].n}\u5347\u4E3A${yt(Fe.lv)}\u7B49`,"good"),Bi()},uphome:()=>{let i=Xu(P);if(i){He.no(),ut(i,"bad");return}He.good();let e=ri[P.lv];Qn(e.n,`<p>\u5B85\u9662\u5347\u7EA7\u4E86\uFF0C\u65B0\u5F00\u653E\u7684\u5185\u5BB9\uFF1A${e.open}\u3002</p>`),ni(null),Qd(),Bi()},pay:()=>{let i=go(P);if(!i){He.no(),ut("\u91D1\u94B1\u4E0D\u8DB3","bad");return}He.good(),ut(`\u5DF2\u507F\u8FD8 ${Mt(i)} \u6587`,"good"),Wd(),Ks(),Bi()},pages:()=>ni(`<h2>\u7956\u7236\u7684\u624B\u672D</h2>${Cl.slice(0,P.pages).map(i=>`<p class="pg">${i}</p>`).join("")}<button data-a="biz">\u8FD4\u56DE</button>`),undeco:()=>{zu(P,js||Fe.cells[0]),He.gone(),K.rebuild(P,[Fe.y]),Bi()},back:()=>{let i=JSON.parse(JSON.stringify(Et.runs.ck));Qa(i)},link:()=>{if(!Fe||Fe.g)return;let i=Uu(P,Fe);if(!i.ok){He.no(),ut(i.m,"bad");return}He.build(3),K.rebuild(P,i.ys);for(let e of P.rooms)i.ys.includes(e.y)&&ye[e.t].open&&e.id>Fe.id&&K.dust(e);ut("\u5DF2\u8FDE\u901A","good"),Li="",fi(),Tl(),Ti()},x:()=>{Fe=null,fi()},del:()=>{if(!Fe||Fe.g)return;let i=Fe,e=Ou(P,i);if(e){He.no(),ut(e,"bad");return}He.gone(),K.dust(i),K.rebuild(P,[i.y,i.y+1]),Fe=null,fi(),Li="",Ti()},cut:()=>{K.setCut(!K.cut),document.querySelector("[data-a=cut]").classList.toggle("on",!!K.cut),K.cut&&K.dist>40&&(K.dist=34)},photo:()=>{Zn=!Zn,document.body.classList.toggle("photo",Zn),Zn&&(Je&&Kn(Je),ut("\u6309 H \u952E\u6216\u70B9\u51FB\u53F3\u4E0A\u89D2\u8FD4\u56DE"))},menu:()=>{Ti(),Mu()},set:()=>{ni(`<h2>\u8BBE\u7F6E</h2>${["snd","mus","tilt"].map(i=>`<button class="op" data-o="${i}" aria-pressed="${!!Et.opt[i]}"><span>${{snd:"\u58F0\u97F3",mus:"\u97F3\u4E50",tilt:"\u8FDC\u8FD1\u865A\u5316"}[i]}</span><b>${Et.opt[i]?"\u5F00":"\u5173"}</b></button>`).join("")}<div class="rw"><button data-a="menu">\u8FD4\u56DE\u6807\u9898</button><button data-a="help">\u8BF4\u660E</button><button class="main" data-a="shut">\u5B8C\u6210</button></div>`)},shut:()=>{Xt?Mu():ni(null)},help:()=>ni('<h2>\u73A9\u6CD5\u8BF4\u660E</h2><p>\u5BA2\u4EBA\u4ECE\u5C71\u95E8\u8FDB\u5165\uFF0C\u6CBF\u6728\u53F0\u548C\u697C\u68AF\u4E0A\u5C71\uFF0C\u5728\u5404\u5904\u5E97\u94FA\u6D88\u8D39\u3002\u6BCF\u95F4\u5E97\u90FD\u8981\u6709\u4F19\u8BA1\u770B\u5E97\uFF0C\u8336\u697C\u3001\u9762\u9986\u3001\u6742\u8D27\u94FA\u548C\u6C64\u6C60\u8FD8\u9700\u8981\u8D27\u6E90\u3002</p><p>\u6765\u5E94\u52DF\u7684\u4EBA\u7AD9\u5728\u5C71\u95E8\u8FB9\uFF0C\u70B9\u51FB\u5C31\u80FD\u96C7\u7528\u3002\u4F19\u8BA1\u4F4F\u5728\u5B85\u9662\u91CC\uFF0C\u5E8A\u4F4D\u6709\u9650\u3002\u6309\u4F4F\u4F19\u8BA1\u53EF\u4EE5\u628A\u4ED6\u62D6\u5230\u522B\u7684\u5E97\uFF0C\u505A\u64C5\u957F\u7684\u4E8B\u624B\u827A\u957F\u8FDB\u66F4\u5FEB\u3002</p><p>\u5C71\u95E8\u8FB9\u7684\u8D27\u5806\u5C31\u662F\u5E93\u5B58\uFF0C\u70B9\u51FB\u53EF\u4EE5\u8FDB\u8D27\uFF0C\u4E5F\u53EF\u4EE5\u8BBE\u5B9A\u6BCF\u5929\u65E9\u4E0A\u81EA\u52A8\u8865\u5230\u591A\u5C11\u3002\u8336\u697C\u7528\u8336\u53F6\uFF0C\u9762\u9986\u7528\u7C73\u9762\uFF0C\u6742\u8D27\u94FA\u7528\u571F\u4EA7\uFF0C\u6C64\u6C60\u7528\u67F4\u70AD\u3002\u5E97\u95E8\u4E0A\u51FA\u73B0\u7F3A\u8D27\u7684\u63D0\u793A\u65F6\uFF0C\u70B9\u51FB\u63D0\u793A\u4E5F\u80FD\u76F4\u63A5\u8FDB\u8D27\u3002</p><p>\u540C\u4E00\u95F4\u623F\u5EFA\u5728\u4E0D\u540C\u4F4D\u7F6E\uFF0C\u4EF7\u683C\u53EF\u4EE5\u76F8\u5DEE\u6570\u500D\u3002\u8336\u697C\u548C\u5BA2\u623F\u9700\u8981\u5B89\u9759\u548C\u666F\u8272\uFF0C\u9762\u9986\u9002\u5408\u70ED\u95F9\u5904\u4F46\u6709\u6CB9\u70DF\uFF0C\u6C64\u6C60\u5E94\u9760\u8FD1\u7011\u5E03\uFF0C\u5C71\u795E\u5E99\u8D8A\u9AD8\u8D8A\u597D\u3002</p><p>\u7956\u7236\u7684\u6B20\u6B3E\u6BCF\u5341\u5929\u8981\u8FD8\u4E00\u671F\u3002\u6D3E\u4F19\u8BA1\u63A2\u5C71\u80FD\u627E\u5230\u65B0\u7684\u8336\u548C\u83DC\uFF0C\u4E5F\u80FD\u6162\u6162\u5F04\u6E05\u7956\u7236\u7684\u8FC7\u53BB\u3002</p><p>\u53EA\u60F3\u968F\u610F\u642D\u5EFA\u65F6\uFF0C\u53EF\u4EE5\u9009\u62E9\u6807\u9898\u9875\u7684\u81EA\u7531\u5EFA\u9020\u3002</p><dl class="ky"><dt>\u62D6\u52A8</dt><dd>\u79FB\u52A8\u89C6\u89D2\u3002\u9009\u4E2D\u5EFA\u7B51\u540E\u6A2A\u5411\u62D6\u52A8\uFF0C\u53EF\u4E00\u6B21\u4FEE\u5EFA\u591A\u95F4</dd><dt>\u6EDA\u8F6E\u3001\u53CC\u6307</dt><dd>\u7F29\u653E</dd><dt>\u53F3\u952E\u62D6\u52A8\uFF0CQ\u3001E</dt><dd>\u65CB\u8F6C\u89C6\u89D2</dd><dt>\u6570\u5B57\u952E</dt><dd>\u9009\u62E9\u5EFA\u7B51\uFF0CEsc \u53D6\u6D88</dd><dt>B \u952E\u3001M \u952E</dt><dd>\u7ECF\u8425\u3001\u63A2\u5C71</dd><dt>I \u952E</dt><dd>\u5BA4\u5185\u89C6\u56FE</dd><dt>\u7A7A\u683C</dt><dd>\u6682\u505C</dd></dl><button class="main" data-a="shut">\u77E5\u9053\u4E86</button>'),cont:()=>Qa(Et.runs.main),new:()=>Qa(null),newq:()=>Et.runs.main?ni('<h2>\u91CD\u65B0\u5F00\u59CB</h2><p>\u5F53\u524D\u7684\u7ECF\u8425\u8FDB\u5EA6\u5C06\u88AB\u6E05\u9664\uFF0C\u81EA\u7531\u5EFA\u9020\u7684\u8FDB\u5EA6\u4E0D\u53D7\u5F71\u54CD\u3002</p><div class="rw"><button data-a="shut">\u53D6\u6D88</button><button class="main" data-a="new">\u91CD\u65B0\u5F00\u59CB</button></div>'):Qa(null),free:()=>Qa(Et.runs.free,!0)},Wd=()=>{Et.runs.ck=JSON.parse(JSON.stringify(P,(i,e)=>i[0]==="_"?void 0:e)),Ti()};function ni(i,e){let t=i&&!Ve("md").hidden?Ve("mb").scrollTop:0;Ve("md").hidden=!i,Ve("mb").className="pn "+(e||""),i&&(Ve("mb").innerHTML=i,Ve("mb").scrollTop=t),kd=!!i}function oM(){ni(`<h2>\u9009\u62E9\u4E00\u5F20\u56FE\u7EB8</h2><p>\u53EA\u80FD\u9009\u62E9\u4E00\u5F20\uFF0C\u6548\u679C\u6301\u7EED\u6574\u5C40\u3002</p><div class="pl">${P.offer.map(i=>`<button data-p="${i}"><b>${or[i].n}</b><span>${or[i].d}</span></button>`).join("")}</div>`)}document.addEventListener("click",i=>{let e=i.target.closest("button");if(!e)return;Xd();let t=e.dataset;if(t.t)Kn(t.t);else if(t.sp!=null)Jn=+t.sp,Li="",He.pick();else if(t.a)He.pick(),As[t.a]();else if(t.o)Et.opt[t.o]=Et.opt[t.o]?0:1,K.ts&&(K.ts.uniforms.k.value=Et.opt.tilt),Ti(),As.set();else if(t.gd)Fe={k:t.gd},He.pick(),fi();else if(t.tab)Ve("mb").scrollTop=0,Ks(t.tab);else if(t.hire){let n=Hu(P,+t.hire);n?(He.no(),ut(n,"bad")):(He.good(),ut("\u65B0\u4F19\u8BA1\u6765\u4E86\uFF0C\u7F3A\u4EBA\u7684\u5E97\u4F1A\u81EA\u52A8\u5B89\u6392\u4ED6\u53BB"),Ve("md").hidden?Fe=null:Ks(),Bi())}else if(t.furn){let n=Gu(P,t.furn);if(n)He.no(),ut(n,"bad");else{He.build(1),Ri(P),K.furn(P),ni(null);let s=P.fp[t.furn];if(s){let[r,a,o]=rt(s[0]);K.cut||As.cut(),K.tgt.set((r+.5)*Ja,a*bu+1,(o+.5)*Ka),K.dist=16,K.yaw=0,K.pitch=.16}ut(`${Cs[t.furn].n}\u5DF2\u9001\u5230\u5BB6\u4E2D\uFF0C\u6309\u4F4F\u53EF\u4EE5\u62D6\u52A8\uFF0C\u70B9\u51FB\u53EF\u4EE5\u8F6C\u5411`),Bi()}}else if(t.fire){let n=P.staff.find(s=>s.id===+t.fire);if(e.dataset.sure)fo(P,n),Ks(),Bi();else{e.dataset.sure=1,e.textContent="\u786E\u5B9A\u8F9E\u9000";return}}else if(t.buy)Nl(P,t.buy,20)?He.coin():(He.no(),ut(P.money<Ur(P,t.buy)?"\u91D1\u94B1\u4E0D\u8DB3":"\u5E93\u623F\u5DF2\u6EE1","bad")),Ve("md").hidden||Ks(),Bi();else if(t.au){let[n,s]=t.au.split(",");P.auto[n]=ui(P.auto[n]+ +s,0,Gi(P)),(P.aset=P.aset||{})[n]=1,He.pick(),Ve("md").hidden||Ks(),fi(),Ti()}else if(t.asg){let[n,s]=t.asg.split(",").map(Number),r=P.staff.find(a=>a.id===n);s?po(P,r,Fe):po(P,r,null),He.pick(),og(),Bi()}else if(t.pr)Fe.pr=+t.pr,He.pick(),Bi();else if(t.rc)Fe.rc=t.rc,He.pick(),Bi();else if(t.dc){let n=ku(P,t.dc,js&&Fe.cells.includes(js)?js:Fe.cells[0]);n.ok?(He.build(1),K.rebuild(P,[n.y]),Bi()):(He.no(),ut(n.m,"bad"))}else if(t.site)Es=t.site,He.pick(),Vd(),wu();else if(t.go){let n=Qu(P,Es,+t.go);n?(He.no(),ut(n,"bad")):(He.good(),Vd(),K.trail.t=Math.max(K.trail.t,3),Li="",Ti())}else if(t.ans){let n=Yu(P,+t.ans);He.pick(),ni(`<h2>\u540E\u6765</h2><p>${n}</p><button class="main" data-a="shut">\u77E5\u9053\u4E86</button>`),Bi()}else t.p&&(ju(P,t.p),He.good(),ni(null),ut("\u5DF2\u91C7\u7528\u300C"+or[t.p].n+"\u300D"),Ti());e.blur&&e.blur()});function lM(){let i=ss(5,!0),e=(t,n,s)=>es(i,t,oo(n,s||n,t));for(let t of[["food",[3,0,2],[5,0,2]],["stair",[6,0,2]],["shop",[7,0,2],[8,0,2]],["deck",[3,0,3],[5,0,3]],["tea",[3,1,2],[5,1,2]],["deck",[6,1,2]],["stair",[7,1,2]],["inn",[8,1,2],[9,1,2]],["deck",[2,1,2]],["deck",[7,0,3]],["inn",[4,2,2],[5,2,2]],["stair",[6,2,2]],["deck",[7,2,2]],["tea",[8,2,2],[9,2,2]],["deck",[3,2,2]],["inn",[5,3,2]],["deck",[6,3,2]],["stair",[7,3,2]],["inn",[8,3,2],[9,3,2]],["tea",[4,3,2]],["stage",[10,0,2],[11,0,2]],["stage",[1,1,2]],["tea",[4,0,4]],["shrine",[1,8,1]],["deck",[0,8,1]],["bath",[14,1,2]],["deck",[13,1,2]]])e(...t);return i.min=18.5*60,i.rep=60,i}function Kd(i){P=i;for(let e of K.lv)e&&(K.s.remove(e),e.traverse(t=>t.geometry&&t.geometry.dispose()));K.lv=[],K.fly=[],K.rebuild(P,[...Array(ts).keys()]),Li="",Fe=null,fi(),K.time(P.min)}function Mu(){Xt=!0,ki&&Zd(),K.cut&&As.cut(),ni(null),Je&&Kn(Je),Fe=null,fi(),Kd(lM()),document.body.classList.add("home"),Ve("home").innerHTML=`<h1>\u5D16\u4E0A\u4EBA\u5BB6</h1><div class="bt">${Et.runs.main?`<button class="main" data-a="cont">\u7EE7\u7EED\u7ECF\u8425\uFF0C\u7B2C${yt(Et.runs.main.day)}\u5929</button><button data-a="newq">\u91CD\u65B0\u5F00\u59CB</button>`:'<button class="main" data-a="new">\u5F00\u59CB\u7ECF\u8425</button>'}<button data-a="free">\u81EA\u7531\u5EFA\u9020</button><button data-a="help">\u73A9\u6CD5\u8BF4\u660E</button><button data-a="set">\u8BBE\u7F6E</button></div>`;let i=innerWidth<innerHeight;K.tgt.set(i?19:11,i?9:10.5,6),K.dist=i?78:62,K.yaw=i?-.3:-.5,K.pitch=.05}function Qa(i,e){Xt=!1,ni(null),document.body.classList.remove("home");let t;if(yu=[],i){t=i,(!t.mul||!t.rooms)&&(t=e?ss(1,!0):zl(1)),Ls(t);let n=t.v<2;$u(t),n&&!t.free&&Qn("\u7ECF\u8425\u65B9\u5F0F\u6709\u4E86\u53D8\u5316","<p>\u4F60\u539F\u6765\u7684\u623F\u5C4B\u3001\u91D1\u94B1\u548C\u540D\u58F0\u90FD\u4FDD\u7559\u7740\uFF0C\u5E76\u6309\u73B0\u6709\u89C4\u6A21\u914D\u597D\u4E86\u4F19\u8BA1\u548C\u5B58\u8D27\u3002\u4ECE\u4ECA\u5929\u8D77\uFF0C\u6BCF\u95F4\u5E97\u90FD\u9700\u8981\u4F19\u8BA1\u548C\u8D27\u6E90\uFF0C\u7956\u7236\u7559\u4E0B\u7684\u6B20\u6B3E\u4E5F\u8981\u5206\u671F\u507F\u8FD8\u3002</p>"),co(t),t.guests.forEach(s=>{s.path=null,s.go=0,s.in||(s.wait=0)})}else t=e?ss(Math.random()*1e9|0,!0):zl(Math.random()*1e9|0),e||(delete Et.runs.ck,Qn("\u7956\u7236\u7684\u4FE1",Jd(Au),"\u4E0A\u5C71"));Kd(t),K.tgt.set(16,4.2,6),K.dist=innerWidth<innerHeight?60:46,K.yaw=-.34,K.pitch=.13,Jn=1,Qd(),document.body.classList.toggle("free",!!P.free),Ti(),hg()}var Ud=9,Od=0,sg=0,xu=0,Xa=0,cM=0;function pg(i){requestAnimationFrame(pg);let e=Math.min(.06,(i-Od)/1e3||0),t=(i-Od)/1e3;if(Od=i,!P||document.hidden)return;let n=[];if(!kd&&!ki||Xt){let s=Xt?1:Jn;if(Xt){let r=P.min;kl(P,e*5,null),P.min=r,K.yaw+=Math.sin(i/9e3)*18e-5}else for(let r=0;r<s;r++)kl(P,e*6,n)}for(let s of n)if(s.k==="pay")fg(s.r,"+"+s.p),Math.random()<.35&&He.coin();else if(s.k==="vip"){let r=nn[s.v];Qn(r.n,`<p>${r.d}</p><p class="mu">\u4ED6\u4F1A\u5728\u5C71\u95E8\u7B49\u5019\u3002\u70B9\u51FB\u4ED6\u53EF\u4EE5\u67E5\u770B\u4ED6\u7684\u8981\u6C42\u3002</p>`.replace("\u4ED6\u4F1A",s.v==="qin"||s.v==="herbw"?"\u5979\u4F1A":"\u4ED6\u4F1A").replace("\u70B9\u51FB\u4ED6",s.v==="qin"||s.v==="herbw"?"\u70B9\u51FB\u5979":"\u70B9\u51FB\u4ED6"),"\u77E5\u9053\u4E86",pn[Nr[s.v]])}else if(s.k==="vipok"){let r=nn[s.v];He.good(),K.furn(P),Qn(r.n,`<p>${r.th}</p><p class="mu">\u83B7\u5F97 ${Mt(r.m)} \u6587\u3001\u4E00\u5F20\u56FE\u7EB8\u548C\u4E00\u4EF6\u4FE1\u7269\uFF0C\u540D\u58F0\u63D0\u9AD8\u3002\u4FE1\u7269\u5DF2\u6446\u5728\u5B85\u9662\u91CC\u3002</p>`,"\u9053\u522B",pn[Nr[s.v]]),Li=""}else if(s.k==="vipgo")ut(nn[s.v].n+"\u7B49\u4E0D\u5230\u5408\u610F\u7684\u623F\u95F4\uFF0C\u5148\u4E0B\u5C71\u4E86\uFF0C\u8FC7\u4E9B\u65E5\u5B50\u8FD8\u4F1A\u518D\u6765");else if(s.k==="found"){let r=Ht[s.s],a=P.pages;He.good(),Qn(r.n,`<p>${r.f}</p>${r.g.includes("\u624B\u672D")?`<p class="pg">${Cl[a-1]}</p>`:""}<p class="mu">\u83B7\u5F97\uFF1A${r.g}\u3002</p>`)}else if(s.k==="trip"){let r=Ht[s.s];Qn(r.n,s.curio?`<p>\u4F19\u8BA1\u4ECE${r.n}\u5E26\u56DE\u4E00\u4EF6\u53E4\u7269\u3002</p><p class="pg">${$n[s.curio][0]}\u3002${$n[s.curio][1]}</p><p class="mu">\u540D\u58F0\u63D0\u9AD8${s.plan?"\uFF0C\u53C8\u96C6\u9F50\u56DB\u4EF6\u53E4\u7269\uFF0C\u83B7\u5F97\u4E00\u5F20\u56FE\u7EB8":""}\u3002</p>`:s.gold?`<p>\u4F19\u8BA1\u5728${r.n}\u66FF\u8FC7\u8DEF\u7684\u5546\u961F\u5F15\u8DEF\uFF0C\u5F97\u5230 ${Mt(s.gold)} \u6587\u8C22\u793C\u3002</p>`:`<p>\u4F19\u8BA1\u4ECE${r.n}\u5E26\u56DE${Ns[s.sup]} ${s.n} \u4EFD\u3002</p>`)}else s.k==="built"?(K.rebuild(P,[s.r.y],s.r),He.build(s.r.n),ut(`${ye[s.r.t].n}\u5B8C\u5DE5\u4E86`,"good"),Li=""):s.k==="skill"?ut(`${s.w.n}\u7684\u624B\u827A\u5347\u5230\u4E86${yt(s.w.lv)}\u7EA7`,"good"):s.k==="dry"?ut(`${Ns[s.s]}\u7528\u5B8C\u4E86\uFF0C\u8BF7\u5230\u5C71\u95E8\u8FB9\u7684\u8D27\u573A\u8FDB\u8D27`,"bad"):s.k==="quit"?ut(`\u8FDE\u7EED\u53D1\u4E0D\u51FA\u5DE5\u94B1\uFF0C${s.w.n}\u79BB\u5F00\u4E86`,"bad"):s.k==="short"?ut("\u6628\u65E5\u7684\u5DE5\u94B1\u6CA1\u6709\u53D1\u9F50\uFF0C\u518D\u6709\u4E00\u6B21\u5C31\u4F1A\u6709\u4EBA\u79BB\u5F00","bad"):s.k==="gift"?ut("\u4E61\u90BB\u9001\u6765\u4E00\u4E9B\u8336\u53F6\u548C\u7C73\u9762\uFF0C\u5E2E\u4F60\u6E21\u8FC7\u96BE\u5173"):s.k==="paid"?(He.good(),Wd(),Qn(`\u7B2C${yt(s.n)}\u671F\u6B20\u6B3E\u5DF2\u8FD8\u6E05`,`<p>${s.n<5?`\u8FD8\u5269${yt(5-s.n)}\u671F\uFF0C\u4E0B\u4E00\u671F ${Mt(Lr[s.n])} \u6587\u3002`:"\u7956\u7236\u7684\u503A\u5168\u90E8\u8FD8\u6E05\u4E86\u3002"}</p>`)):s.k==="grace"?Qn("\u94B1\u5E84\u6765\u4EBA","<p>\u671F\u9650\u5230\u4E86\uFF0C\u94B1\u5374\u6CA1\u6709\u51D1\u591F\u3002\u94B1\u5E84\u7B54\u5E94\u5BBD\u9650\u4E94\u5929\uFF0C\u4F46\u8981\u591A\u6536\u4E24\u6210\u5229\u94B1\uFF0C\u8FD9\u4E00\u671F\u4E0D\u80FD\u518D\u62D6\u4E86\u3002</p>"):s.k==="won"?(P.party=P.day,Qn("\u706F\u8FD8\u4EAE\u7740",Jd(Ru),"\u7EE7\u7EED\u7ECF\u8425")):s.k==="day"&&(cM=1,Ve("dawn").innerHTML=`\u7B2C${yt(P.day)}\u5929<small>\u6628\u65E5\u63A5\u5F85 ${s.g} \u4F4D\u5BA2\u4EBA\uFF0C\u6536\u5165 ${Mt(s.inc)} \u6587${P.free?"":`\uFF0C\u5DE5\u94B1 ${Mt(s.w)} \u6587\uFF0C\u8FDB\u8D27 ${Mt(s.b)} \u6587`}</small>${vn(P).d?`<small class="wx"><b>${vn(P).n}</b>${vn(P).d}</small>`:""}`,Ve("dawn").className="",Ve("dawn").offsetWidth,Ve("dawn").className="go",Ti(),Ud=0);Ud+=e,Ud>3.2&&!Xt&&!wt&&hg(),ki&&xu>.03&&wu(),xu+=e,xu>.25&&(xu=0,Xt||(Zy(),Fe&&!Su&&fi(),Tl()),Math.random()<.6&&Jn&&K.smoke(P)),i-sg>60&&(sg=i,K.time(P.min)),i-tg>15e3&&!Xt&&(tg=i,Ti()),ki||K.people(P,e*(Xt?1:Math.max(1,Jn))),K.party=!Xt&&(P.wx==="fair"&&P.min>19.4*60&&P.min<1320||P.party===P.day&&P.min<1320&&P.min>360&&!kd),K.wx=Xt?"sun":P.wx||"sun",K.frame(e),t>.055&&t<1?Xa++:Xa=Math.max(0,Xa-.5),Xa>70&&!K.eased?(K.eased=1,K.r.setPixelRatio(Math.max(.75,K.r.getPixelRatio()*.7)),K.ao&&(K.ao.enabled=!0),_u(),Xa=0):Xa>70&&K.eased===1&&(K.eased=2,K.cp=null,K.r.setPixelRatio(1),_u())}function Tl(){if(ki){wu();return}let i=[];if(!Zn){for(let[t,n,s,r]of K.hit||[])if(t.ask||t.bank){let a=K.proj(n,s+1.15,r);a[2]<1&&i.push(`<button class="mk ${t.ask?"ev":"bk"}" data-n="${t.ask?1:2}" style="left:${a[0]*innerWidth}px;top:${a[1]*innerHeight}px">${t.ask?jn[P.ask].n:"\u6C38\u548C\u94B1\u5E84"}</button>`)}}if(!Zn){for(let[t,n,s,r]of K.hit||[])if(t.vip&&!(t.in>0)){let a=K.proj(n,s+1.15,r);a[2]<1&&i.push(`<button class="mk vi" data-v="${t.id}" style="left:${a[0]*innerWidth}px;top:${a[1]*innerHeight}px">${nn[t.vip].n}</button>`)}}if(!Zn)for(let t of P.rooms){let n=ye[t.t].open||Is(P,t),s=n&&yn(P,t);if(n&&!s)continue;let r=K.proj((t.x+t.n/2)*Ja,t.y*bu+1.6,(t.z+1)*Ka);r[2]<1&&i.push(`<button class="mk ${n&&s==="wip"?"wp":""}" ${n&&s==="stock"?`data-gd="${Ln[t.t]}"`:`data-m="${t.id}"`} style="left:${r[0]*innerWidth}px;top:${r[1]*innerHeight}px">${n?s==="wip"?"\u65BD\u5DE5\u4E2D":s==="staff"?"\u7F3A\u4F19\u8BA1":s==="shut"?"\u505C\u4E1A":"\u7F3A"+Ns[Ln[t.t]]+"\uFF0C\u53BB\u8FDB\u8D27":"\u672A\u8FDE\u901A"}</button>`)}if(!Zn&&!P.free){for(let[t,n,s,r]of K.hit||[])if(t.good&&P.stock[t.good]<1&&P.rooms.some(a=>Ln[a.t]===t.good)){let a=K.proj(n,s+.5,r);a[2]<1&&i.push(`<button class="mk" data-gd="${t.good}" style="left:${a[0]*innerWidth}px;top:${a[1]*innerHeight}px">${Ns[t.good]}\u5DF2\u7528\u5B8C</button>`)}}let e=i.join("");e!==Tl.s&&(Tl.s=e,Ve("mks").innerHTML=e)}var _u=()=>{K.size(innerWidth,innerHeight),K.ts&&(K.ts.uniforms.k.value=Et.opt.tilt)};(async()=>{let i=matchMedia("(pointer:coarse)").matches||/low/.test(location.search);try{K=new du($s,i),await K.load(document.body.dataset.base||"assets/")}catch(e){Ve("ld").innerHTML="\u5F53\u524D\u8BBE\u5907\u65E0\u6CD5\u663E\u793A 3D \u753B\u9762\uFF0C\u8BF7\u66F4\u6362\u6D4F\u89C8\u5668\u3002",console.error(e);return}ag=K.thumbs(),pn=K.faces(),_u(),addEventListener("resize",_u),document.addEventListener("visibilitychange",()=>{document.hidden&&!Xt&&Ti()}),Mu(),K.cur.t.copy(K.tgt),K.cur.d=K.dist*1.25,K.cur.y=K.yaw,K.cur.p=K.pitch,requestAnimationFrame(pg),Ve("ld").className="off",setTimeout(()=>Ve("ld").remove(),900),/^(127\.0\.0\.1|localhost)$/.test(location.hostname)&&(window.Y={get S(){return P},w:K,G:as,start:Qa,use:Kd,ACT:As,setTool:Kn,home:Mu,get menu(){return Xt},set speed(e){Jn=e}})})();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
