#include <bits/stdc++.h>
using namespace std;
#include "enemies.h"
int main(){puts("[");for(size_t i=0;i<ED.size();i++){auto&e=ED[i];printf("%s{\"name\":\"%s\",\"hp\":%d,\"rage\":%d,\"metal\":%d,\"leech\":%d,\"grow\":%d,\"sum\":%d,\"minion\":%d",i?",\n":"",e.n,e.hp,e.rage,e.metal,e.leech,e.grow,e.sum,e.minion);for(int q=0;q<2;q++){printf(",\"%s\":[",q?"p2":"p");auto&P=q?e.p2:e.p;for(size_t k=0;k<P.size();k++){auto&a=P[k];printf("%s{\"d\":%d,\"h\":%d,\"b\":%d,\"str\":%d,\"w\":%d,\"v\":%d,\"noise\":%d,\"gaze\":%d,\"burn\":%d,\"bind\":%d,\"summon\":%d,\"fly\":%d,\"allstr\":%d}",k?",":"",a.d,a.h,a.b,a.str,a.w,a.v,a.noise,a.gaze,a.burn,a.bind,a.summon,a.fly,a.allstr);}printf("]");}printf("}");}puts("]");}
