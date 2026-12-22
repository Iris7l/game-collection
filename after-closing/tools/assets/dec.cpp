#include "mo/src/meshoptimizer.h"
#include <vector>
#include <cstring>
#include <cstdint>
extern "C" long dec(float*P,float*N,float*U,long nv,uint32_t*I,long ni,long target,float*oP,float*oN,float*oU,uint32_t*oI,long*onv){
 struct V{float p[3],n[3],u[2];};std::vector<V>v(nv);for(long i=0;i<nv;i++){memcpy(v[i].p,P+3*i,12);memcpy(v[i].n,N+3*i,12);memcpy(v[i].u,U+2*i,8);}
 std::vector<unsigned>rm(nv);size_t c=meshopt_generateVertexRemap(rm.data(),I,ni,v.data(),nv,sizeof(V));std::vector<V>w(c);meshopt_remapVertexBuffer(w.data(),v.data(),nv,sizeof(V),rm.data());std::vector<unsigned>idx(ni),o(ni);meshopt_remapIndexBuffer(idx.data(),I,ni,rm.data());v.clear();v.shrink_to_fit();
 float wt[5]={.35f,.35f,.35f,1.2f,1.2f};float err;size_t k=meshopt_simplifyWithAttributes(o.data(),idx.data(),ni,w[0].p,c,sizeof(V),w[0].n,sizeof(V),wt,5,nullptr,target,.05f,meshopt_SimplifyPermissive,&err);
 if(k>target*13/10){idx.assign(o.begin(),o.begin()+k);std::vector<unsigned>q(k);size_t k2=meshopt_simplifySloppy(q.data(),idx.data(),k,w[0].p,c,sizeof(V),target,.05f,&err);if(k2>target/2&&getenv("SLOPPY")){o=q;k=k2;}}
 meshopt_optimizeVertexCache(o.data(),o.data(),k,c);std::vector<V>x(c);size_t f=meshopt_optimizeVertexFetch(x.data(),o.data(),k,w.data(),c,sizeof(V));
 for(size_t i=0;i<f;i++){memcpy(oP+3*i,x[i].p,12);memcpy(oN+3*i,x[i].n,12);memcpy(oU+2*i,x[i].u,8);}memcpy(oI,o.data(),k*4);*onv=f;return k;}
