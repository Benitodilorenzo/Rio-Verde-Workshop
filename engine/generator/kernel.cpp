// Tree generator, core: fuses trunk, root ridge, strands, tubers and holes into ONE surface.
// Call: core <Text> <Output> [part k N -finished N]. "part" calculates a portion of the surface (several processes simultaneously), "finished" composes.
// Input: Body text list. Output: Network with three distance steps on the same points,
// Normals from the fine shape, bark coordinates along each strand and included shading.
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <vector>
#include <map>
#include <unordered_map>
#include <algorithm>
#include <queue>
#include <string>
#include <array>
#include <functional>
#include <iterator>
using namespace std;
typedef float f;
struct V{f x,y,z;};
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}
static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator*(V a,f s){return{a.x*s,a.y*s,a.z*s};}
static inline f dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline f len(V a){return sqrtf(dot(a,a));}
static inline V norm(V a){f l=len(a);return l>1e-9f?a*(1/l):V{0,1,0};}
static inline f sat(f x){return x<0?0:x>1?1:x;}
static inline f sm(f a,f b,f x){x=sat((x-a)/(b-a));return x*x*(3-2*x);}
static inline f mixf(f a,f b,f t){return a+(b-a)*t;}
// Rauschen
static inline unsigned hs(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u*3u+z*1274126177u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static inline f rn(int x,int y,int z){return (hs(x,y,z)&0xffffff)*(2.f/16777215.f)-1;}
static f noise(f x,f y,f z){int i=(int)floorf(x),j=(int)floorf(y),k=(int)floorf(z);f u=x-i,v=y-j,w=z-k;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);w=w*w*w*(w*(w*6-15)+10);
 f a=mixf(mixf(rn(i,j,k),rn(i+1,j,k),u),mixf(rn(i,j+1,k),rn(i+1,j+1,k),u),v),b=mixf(mixf(rn(i,j,k+1),rn(i+1,j,k+1),u),mixf(rn(i,j+1,k+1),rn(i+1,j+1,k+1),u),v);return mixf(a,b,w);}
static inline f noise(V p,f s,f o=0){return noise(p.x*s+o,p.y*s+o*1.7f,p.z*s-o);}
struct Ast{V p;f r;V up;f s,g;V tu;};            // Strand sample with position, radius, upper surface and arc length
struct Strang{bool halten=false,tragend=false;f fr=1,r0=.05f;bool ast=false;int art;f k,furche,wulst;vector<Ast> a;int id;}; // Type 0 is round, type 1 reaches the ground as a wall
struct Knolle{V p,q;f r,k,runzel;};       // q: Streckung je Achse
struct Loch{V p,d;f r,t,k;};
struct Stamm{vector<array<f,4>>a;vector<array<f,4>>rippe;f k;f furche;} T; // Axis (y,x,z,R) and rib (angle,height,width,end)
static vector<Strang> S;static vector<Knolle> K;static vector<Loch> L;
static f H=.03f,top=3.2f,boden=-.16f,verzug=.05f;static int ST_N=4;static bool folge=false,zus=false,eigen=false;static f ende=1e9,endk=.3f;static vector<int> ziel={30000,9000,2500,1000};static int seed=1;static bool frueh=false;
static void achse(f y,f&x,f&z,f&R){auto&a=T.a;size_t i=0;while(i+2<a.size()&&a[i+1][0]<y)i++;f t=(y-a[i][0])/(a[i+1][0]-a[i][0]);t=max(-1.f,min(1.5f,t));
 auto c=[&](int q){f p0=a[i?i-1:0][q],p1=a[i][q],p2=a[i+1][q],p3=a[min(a.size()-1,i+2)][q];f u=sat(t);return .5f*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u*u*u);};x=c(1);z=c(2);R=c(3);}
static inline f smin(f a,f b,f k){if(k<=0)return min(a,b);f h=max(k-fabsf(a-b),0.f)/k;return min(a,b)-h*h*h*k*(1/6.f);}
static inline f smax(f a,f b,f k){return -smin(-a,-b,k);}
struct Trf{f d;int id;f u,v,quer;};        // Abstand, Besitzer, Rindenkoordinaten, Halbmesser
static f stammR(f w,f y,f R){f g=0;for(auto&q:T.rippe){f d=remainderf(w-q[0]-.12f*sinf(y*1.3f+q[0]*3),6.2831853f);f a=q[1]*(1-sm(q[3]*.35f,q[3],y));g=max(g,a*expf(-d*d/(q[2]*q[2])));}return R+g;}
static inline f smax(f a,f b,f k);
static f stamm(V p,f*u,f*v){f x,z,R;achse(p.y,x,z,R);f dx=p.x-x,dz=p.z-z,l=sqrtf(dx*dx+dz*dz),w=atan2f(dz,dx);f r=stammR(w,p.y,R);if(u){*u=w*R;*v=p.y;}f d=(l-r)*.93f;if(p.y>ende-1)d=smax(d,p.y-ende,endk);return d;}
// Distance to a piece of strand
static f stueck(const Strang&s,int i,V p,f*t0){const Ast&A=s.a[i],&B=s.a[i+1];V d=B.p-A.p;f t=sat(dot(p-A.p,d)/max(1e-9f,dot(d,d)));V c=A.p+d*t;f r=mixf(A.r,B.r,t);f e=len(p-c)-r;if(t0)*t0=t;
 if(s.art){f lx=d.x*d.x+d.z*d.z;f u=lx>1e-8f?sat(((p.x-A.p.x)*d.x+(p.z-A.p.z)*d.z)/lx):0;V q=A.p+d*u;if(p.y<q.y){f rr=mixf(A.r,B.r,u),h=q.y-p.y;f lat=hypotf(p.x-q.x,p.z-q.z);
   f dick=rr*(.60f+.40f*expf(-h/(rr*1.1f)))+.55f*rr*expf(-max(0.f,p.y)/(.16f+rr*.5f))*sat(h/.3f);if(s.art==2)dick=rr*(1+.75f*(1-expf(-h/(rr*2.2f))));f w=lat-dick;if(s.art==2)w*=.88f;if(w<e){e=w;if(t0)*t0=u;}}}
 return e;}
// Bark coordinates of a strand. Return: 1 on the wall surface under a ridge
static int koord(const Strang&s,int bi,f bt,V p,f&u,f&v,f&r){const Ast&A=s.a[bi],&B=s.a[bi+1];V c0=A.p+(B.p-A.p)*bt,ta=norm(B.p-A.p),up=norm(A.up*(1-bt)+B.up*bt);up=norm(up-ta*dot(up,ta));V si=cross(ta,up);r=mixf(A.r,B.r,bt);V d0=p-c0;f h=dot(d0,up),l=dot(d0,si);v=mixf(A.s,B.s,bt);
 if(s.art&&d0.y<-.75f*r&&fabsf(ta.y)<.96f&&fabsf(l)>.1f*r){u=mixf(A.g,B.g,bt)*(l>0?1:-1)+s.id*.37f;v=p.y;return l>0?1:2;}u=atan2f(l,h)*max(r,.02f);return 0;}
static f knolle(const Knolle&k,V p){V d=p-k.p;d={d.x/k.q.x,d.y/k.q.y,d.z/k.q.z};f l=len(d);f m=min(k.q.x,min(k.q.y,k.q.z));f w=k.runzel*k.r*(noise(p,2.6f/k.r,k.r*31)*.6f+.4f*(1-2*fabsf(noise(p,5.f/k.r,7))));return (l-k.r)*m-w;}
static f loch(const Loch&h,V p){V d=p-h.p;f t=dot(d,h.d);V q=d-h.d*t;f l=len(q)*(1+.22f*noise(p,5/h.r,3));f a=l-h.r*(1-.35f*sat(-t/h.t));return smax(a,max(-t-h.t,t-h.t),.04f);}
// Cell grid for quick search
struct Kiste{vector<pair<int,int>>s;vector<int>k,l;bool st=false;};
static const f G=.36f;static unordered_map<long long,Kiste> R;
static inline long long key(int x,int y,int z){return ((long long)(x+4096)<<40)|((long long)(y+4096)<<20)|(z+4096);}
static void rein(V lo,V hi,function<void(Kiste&)>fn);
#include <functional>
static void rein(V lo,V hi,function<void(Kiste&)>fn){for(int x=floorf(lo.x/G);x<=floorf(hi.x/G);x++)for(int y=floorf(lo.y/G);y<=floorf(hi.y/G);y++)for(int z=floorf(lo.z/G);z<=floorf(hi.z/G);z++)fn(R[key(x,y,z)]);}
static V verz(V p){f a=verzug;return {p.x+a*(noise(p,1.7f,11)+.5f*noise(p,4.1f,3)),p.y+.7f*a*noise(p,1.9f,29),p.z+a*(noise(p,1.6f,47)+.5f*noise(p,3.9f,61))};}
static f feld(V o,Trf*q=nullptr,bool fein=true){V p=verz(o);auto it=R.find(key(floorf(p.x/G),floorf(p.y/G),floorf(p.z/G)));if(it==R.end())return .5f;const Kiste&c=it->second;
 f u=0,v=0;f d=stamm(p,&u,&v);f best=d;if(q){q->id=0;q->u=u;q->v=v;q->quer=1;}
 f furche=T.furche,fu=u,fv=v,dk=1,mark=1.e10f;
 size_t i=0;while(i<c.s.size()){int id=c.s[i].first;const Strang&s=S[id];f e=1e9,bt=0;int bi=0;for(;i<c.s.size()&&c.s[i].first==id;i++){f t;f w=stueck(s,c.s[i].second,p,&t);if(w<e){e=w;bi=c.s[i].second;bt=t;}}
  const Ast&A=s.a[bi],&B=s.a[bi+1];
  // In the case of a thin tip, crack and lacing together
  // do not press the entire mark from the sampler.
  // before the bark details provides a narrow, protected core.
  if(s.tragend&&e<.107f){
   f r=mixf(A.r,B.r,bt);
   mark=min(mark,e+r-max(.96f*H,.47f*r));
  }
  // A bead reaches even at its highest point
  // 1.5 * wulst * r0. Only with greater distance the evaluation may
  // the bark structure. It can then neither the owner
  // the surface still change smoothed union.
  if(frueh&&e>max(best,d+s.k+1.501f*s.wulst*s.r0)+.001f)continue;
  if(frueh?((fein||q)&&e<best):(e<best+.02f)){f uu,vv,r;int wd=koord(s,bi,bt,p,uu,vv,r);if(e<best){best=e;dk=r;fu=uu;fv=vv;furche=s.furche;if(q){q->id=id+1+5000*wd;q->u=uu;q->v=vv;q->quer=r;}}}
  // Inclusions and curling along the strand
  if(s.wulst>0&&s.a[bi].r>.018f){f vv=mixf(A.s,B.s,bt);e-=s.wulst*sm(.012f,.05f,mixf(A.r,B.r,bt))*mixf(A.r,B.r,bt)*(noise(vv*3.1f*s.fr,id*7.7f,1)+.5f*noise(vv*7.9f*s.fr,id*3.1f,5));}
  d=smin(d,e,s.k);}
 for(int j:c.k){f e=knolle(K[j],p);d=smin(d,e,K[j].k);}
 for(int j:c.l){f e=loch(L[j],p);if(e<.3f)d=smax(d,-e,L[j].k);}
 if(fein&&d<.12f&&d>-.12f){ // Longitudinal furrows and bumps follow the strand
  f a=noise(fu*9.f,fv*1.5f,seed*3.f)*.6f+noise(fu*21.f,fv*3.2f,seed*5.f)*.4f;f riss=1-fabsf(noise(fu*6.5f+.6f*noise(fu*3,fv*3,9),fv*1.1f,seed*9.f));{f r2=riss*riss,r3=r2*riss;riss=r2*r2*r3;}
  d-=min(1.f,dk*7.f)*(furche*(a-.9f*riss)+.012f*noise(p,5.2f,17)+.020f*noise(p,2.3f,71)+.005f*noise(p,13.f,5));}
 return min(d,mark);}
static V grad(V p,f e){f a=feld({p.x+e,p.y-e,p.z-e}),b=feld({p.x-e,p.y-e,p.z+e}),c=feld({p.x-e,p.y+e,p.z-e}),d=feld({p.x+e,p.y+e,p.z+e});return norm({a-b-c+d,-a-b+c+d,-a+b-c+d});}
// Simplify by pulling edges to existing points
struct Q{double a[10]={0};void add(const Q&o){for(int i=0;i<10;i++)a[i]+=o.a[i];}void pl(double x,double y,double z,double w,double g){a[0]+=g*x*x;a[1]+=g*x*y;a[2]+=g*x*z;a[3]+=g*x*w;a[4]+=g*y*y;a[5]+=g*y*z;a[6]+=g*y*w;a[7]+=g*z*z;a[8]+=g*z*w;a[9]+=g*w*w;}
 double e(V p)const{double x=p.x,y=p.y,z=p.z;return a[0]*x*x+2*a[1]*x*y+2*a[2]*x*z+2*a[3]*x+a[4]*y*y+2*a[5]*y*z+2*a[6]*y+a[7]*z*z+2*a[8]*z+a[9];}};
int main(int c,char**v){ if(c<3)return 1;const string modus=c>3?v[3]:"";const int teilK=modus=="teil"?atoi(v[4]):0,teilN=modus=="teil"?atoi(v[5]):modus=="fertig"?atoi(v[4]):1;FILE*F=fopen(v[1],"r");char b[64];bool halte=false;vector<int> baumast;vector<int> pfeiler;bool sicher=false;
 while(fscanf(F,"%63s",b)==1){string s=b;
  if(s=="netz"){int z4[4];fscanf(F,"%f%f%f%f%d%d%d%d%d",&H,&top,&boden,&verzug,&z4[0],&z4[1],&z4[2],&z4[3],&seed);if(!folge&&!eigen)ziel.assign(z4,z4+4);}
  else if(s=="folge"){int n;fscanf(F,"%d",&n);ziel.resize(n);for(int&z:ziel)fscanf(F,"%d",&z);ST_N=n;folge=true;}
  else if(s=="ziele"){int n;fscanf(F,"%d",&n);ziel.resize(n);for(int&z:ziel)fscanf(F,"%d",&z);ST_N=n;zus=eigen=true;}
  else if(s=="zusatz"){int z;fscanf(F,"%d",&z);ziel.insert(ziel.begin()+1,z);ST_N=ziel.size();zus=true;}
  else if(s=="stamm"){int n;fscanf(F,"%d%f",&n,&T.furche);for(int i=0;i<n;i++){array<f,4>a;fscanf(F,"%f%f%f%f",&a[0],&a[1],&a[2],&a[3]);T.a.push_back(a);}}
  else if(s=="ende"){fscanf(F,"%f%f",&ende,&endk);}
  else if(s=="rippe"){array<f,4>a;fscanf(F,"%f%f%f%f",&a[0],&a[1],&a[2],&a[3]);T.rippe.push_back(a);}
  else if(s=="halten")halte=true;
  else if(s=="formschutz"){sicher=true;frueh=true;}
  else if(s=="baumast")baumast.push_back(S.size());
  else if(s=="pfeiler")pfeiler.push_back(S.size());
  else if(s=="strang"){Strang q;q.tragend=sicher&&!baumast.empty()&&baumast.back()==(int)S.size();q.halten=halte;halte=false;int n;fscanf(F,"%d%f%f%f%d",&q.art,&q.k,&q.furche,&q.wulst,&n);f l=0,gl=0;for(int i=0;i<n;i++){Ast a;fscanf(F,"%f%f%f%f%f%f%f",&a.p.x,&a.p.y,&a.p.z,&a.r,&a.up.x,&a.up.y,&a.up.z);if(i){l+=len(a.p-q.a.back().p);gl+=hypotf(a.p.x-q.a.back().p.x,a.p.z-q.a.back().p.z);}a.s=l;a.g=gl;q.a.push_back(a);}{f mr=0;for(auto&a:q.a)mr=max(mr,a.r);q.fr=min(1.f,.085f/mr);q.r0=max(.02f,mr);f my=0;for(auto&a:q.a)my+=a.p.y/q.a.size();q.ast=my>3.2f&&q.art==0;}q.id=S.size();if(n>1)S.push_back(q);}
  else if(s=="knolle"){Knolle k;fscanf(F,"%f%f%f%f%f%f%f%f%f",&k.p.x,&k.p.y,&k.p.z,&k.q.x,&k.q.y,&k.q.z,&k.r,&k.k,&k.runzel);K.push_back(k);}
  else if(s=="loch"){Loch k;fscanf(F,"%f%f%f%f%f%f%f%f%f",&k.p.x,&k.p.y,&k.p.z,&k.d.x,&k.d.y,&k.d.z,&k.r,&k.t,&k.k);k.d=norm(k.d);L.push_back(k);}}
 fclose(F);
 // Bark frame per strand without twist: facing upwards in the shallowest position, from there carried in both directions
 for(auto&s:S){auto&a=s.a;int n=a.size(),m=0;f fl=9;auto tan=[&](int i){return norm(a[min(n-1,i+1)].p-a[max(0,i-1)].p);};for(int i=0;i<n;i++){f t=fabsf(tan(i).y);if(t<fl){fl=t;m=i;}}
  V t=tan(m),u=fabsf(t.y)<.95f?V{0,1,0}:V{1,0,0};u=norm(u-t*dot(u,t));a[m].tu=u;V w=u;for(int i=m+1;i<n;i++){V q=tan(i);w=norm(w-q*dot(w,q));a[i].tu=w;}w=u;for(int i=m-1;i>=0;i--){V q=tan(i);w=norm(w-q*dot(w,q));a[i].tu=w;}}
 const f M=.36f;for(size_t i=0;i<S.size();i++)for(size_t j=0;j+1<S[i].a.size();j++){auto&A=S[i].a[j],&B=S[i].a[j+1];f r=max(A.r,B.r)*1.6f+M;V lo={min(A.p.x,B.p.x)-r,min(A.p.y,B.p.y)-r,min(A.p.z,B.p.z)-r},hi={max(A.p.x,B.p.x)+r,max(A.p.y,B.p.y)+r,max(A.p.z,B.p.z)+r};if(S[i].art)lo.y=boden-.4f;rein(lo,hi,[&](Kiste&k){k.s.push_back({(int)i,(int)j});});}
 for(size_t i=0;i<K.size();i++){f r=K[i].r*max(K[i].q.x,max(K[i].q.y,K[i].q.z))+M;rein(K[i].p-V{r,r,r},K[i].p+V{r,r,r},[&](Kiste&k){k.k.push_back(i);});}
 for(size_t i=0;i<L.size();i++){f r=max(L[i].r,L[i].t)*1.3f+M;rein(L[i].p-V{r,r,r},L[i].p+V{r,r,r},[&](Kiste&k){k.l.push_back(i);});}
 for(f y=boden-.4f;y<min(top,ende)+.5f;y+=G*.5f){f x,z,r;achse(y,x,z,r);r+=.5f;rein({x-r,y-.1f,z-r},{x+r,y+.1f,z+r},[](Kiste&k){k.st=true;});}
 // Surface Nets only in occupied boxes
 unordered_map<long long,f> W;W.reserve(4000000/teilN);auto wert=[&](int x,int y,int z){long long k=key(x,y,z);auto i=W.find(k);if(i!=W.end())return i->second;f d=feld({x*H,y*H,z*H});W.emplace(k,d);return d;};
 int y0=ceilf(boden/H),y1=floorf(top/H);unordered_map<long long,int> ZI;vector<V> P;int m=max(1,(int)ceilf(G/H/3));
 auto anteil=[&](const array<int,3>&a){unsigned h=hs(a[0]>>2,a[1]>>2,a[2]>>2);return (int)(h%teilN);};
 vector<array<int,3>> bl;if(modus!="fertig"){map<array<int,3>,bool> da;for(auto&e:R){int gx=(int)((e.first>>40)&0xfffff)-4096,gy=(int)((e.first>>20)&0xfffff)-4096,gz=(int)(e.first&0xfffff)-4096;for(int x=floorf(gx*G/H/m);x<=floorf((gx+1)*G/H/m);x++)for(int y=floorf(gy*G/H/m);y<=floorf((gy+1)*G/H/m);y++)for(int z=floorf(gz*G/H/m);z<=floorf((gz+1)*G/H/m);z++)da[{x,y,z}]=true;}
  for(auto&e:da){auto a=e.first;if(teilN>1&&anteil(a)!=teilK)continue;V q={(a[0]+.5f)*m*H,(a[1]+.5f)*m*H,(a[2]+.5f)*m*H};if(q.y<boden-H*m||q.y>top+H*m)continue;if(fabsf(feld(q,nullptr,false))<m*H*1.8f+.10f)bl.push_back(a);}}
 struct Zelle{int x,y,z,s;V p,n;f ao;};vector<Zelle> ZE;
 static const int EK[12][2]={{0,1},{2,3},{4,5},{6,7},{0,2},{1,3},{4,6},{5,7},{0,4},{1,5},{2,6},{3,7}};
 if(modus!="fertig"){for(auto&a:bl){for(int x=a[0]*m;x<a[0]*m+m;x++)for(int y=max(y0,a[1]*m);y<min(y1,a[1]*m+m);y++)for(int z=a[2]*m;z<a[2]*m+m;z++){f d[8];int s=0;for(int i=0;i<8;i++){d[i]=wert(x+(i&1),y+((i>>1)&1),z+(i>>2));if(d[i]<0)s|=1<<i;}if(!s||s==255)continue;
   V q={0,0,0};int n=0;for(auto&e:EK){f A=d[e[0]],B=d[e[1]];if((A<0)==(B<0))continue;f t=A/(A-B);V a0={(f)(e[0]&1),(f)((e[0]>>1)&1),(f)(e[0]>>2)},b0={(f)(e[1]&1),(f)((e[1]>>1)&1),(f)(e[1]>>2)};q=q+a0+(b0-a0)*t;n++;}
   q=q*(1.f/n);V p={(x+q.x)*H,(y+q.y)*H,(z+q.z)*H};
   for(int j=0;j<2;j++){V g=grad(p,H*.5f);f w=feld(p);w=max(-H,min(H,w));p=p-g*(w*.8f);}V n0=grad(p,H*.55f);
   f ab=0,g=0;for(f h:{.04f,.09f,.18f,.34f}){f d=min(feld(p+n0*h,nullptr,false),h);f w=1/(h+.05f)*.1f;ab+=w*max(0.f,1-d/h);g+=w;}f bo=sm(-.05f,.35f,p.y);
   ZE.push_back({x,y,z,s,p,n0,sat(1-1.15f*ab/g)*(.62f+.38f*bo)});}}
  if(modus=="teil"){FILE*Z=fopen(v[2],"wb");fwrite(ZE.data(),sizeof(Zelle),ZE.size(),Z);fclose(Z);return 0;}}
 else for(int k=0;k<teilN;k++){FILE*Z=fopen((string(v[2])+".t"+to_string(k)).c_str(),"rb");if(!Z)return 2;Zelle q;while(fread(&q,sizeof q,1,Z)==1)ZE.push_back(q);fclose(Z);}
 // fixed order so that the result does not depend on the number of helpers
 sort(ZE.begin(),ZE.end(),[](const Zelle&a,const Zelle&b){return a.x!=b.x?a.x<b.x:a.y!=b.y?a.y<b.y:a.z<b.z;});
 vector<V> N;vector<f> AO;ZI.reserve(ZE.size()*2);for(auto&q:ZE){ZI[key(q.x,q.y,q.z)]=P.size();P.push_back(q.p);N.push_back(q.n);AO.push_back(q.ao);}
 vector<array<int,3>> D;for(size_t i=0;i<ZE.size();i++){int a[3]={ZE[i].x,ZE[i].y,ZE[i].z};f d0=ZE[i].s&1?-1:1;for(int k=0;k<3;k++){f d1=ZE[i].s>>(1<<k)&1?-1:1;if((d0<0)==(d1<0))continue;int u=(k+1)%3,w=(k+2)%3;int q[4];int j=0;static const int du[4]={0,-1,-1,0},dw[4]={0,0,-1,-1};for(;j<4;j++){int g[3]={a[0],a[1],a[2]};g[u]+=du[j];g[w]+=dw[j];auto it=ZI.find(key(g[0],g[1],g[2]));if(it==ZI.end())break;q[j]=it->second;}if(j<4)continue;
   if(d0<0){D.push_back({q[0],q[1],q[2]});D.push_back({q[0],q[2],q[3]});}else{D.push_back({q[0],q[2],q[1]});D.push_back({q[0],q[3],q[2]});}}}
 // only the largest connected body
 {vector<int>u(P.size());for(size_t i=0;i<u.size();i++)u[i]=i;function<int(int)>fi=[&](int a){while(u[a]!=a)a=u[a]=u[u[a]];return a;};for(auto&t:D){u[fi(t[0])]=fi(t[1]);u[fi(t[1])]=fi(t[2]);}map<int,int>z;for(auto&t:D)z[fi(t[0])]++;int g=-1,mx=0;for(auto&e:z)if(e.second>mx){mx=e.second;g=e.first;}vector<array<int,3>>E;for(auto&t:D)if(fi(t[0])==g)E.push_back(t);D.swap(E);}
 int roh=D.size();{vector<char>da(P.size(),0);for(auto&t:D)for(int j:t)da[j]=1;int w=0;f mx=0;for(size_t i=0;i<P.size();i++)if(!da[i]&&P[i].y>1){w++;mx=max(mx,P[i].y);}if(w)printf("abgerissen %d Punkte bis %.1f m\n",w,mx);}
 // fine dots with direction and shade for the shape picture
 if(zus&&modus!="fertig"){FILE*Z4=fopen((string(v[2])+".fein").c_str(),"wb");vector<char>da(P.size(),0);for(auto&t:D)for(int j:t)da[j]=1;for(size_t i=0;i<P.size();i++)if(da[i]){f a[7]={P[i].x,P[i].y,P[i].z,N[i].x,N[i].y,N[i].z,AO[i]};fwrite(a,4,7,Z4);}fclose(Z4);}
 // Form picture: Direction and narrowness of each spot in a grid that is wide and narrow at the bottom (conical). RGBA8, x/z in units of wide(y)
 {const int nx=112,ny=128;const f yl=-.30f,yh=6.6f,streck=ende<50?max(1.f,(ende-.1f)/6.5f):1.f; // Stretch the grid vertically to reach the fork on tall trees.
  auto weite=[](f y){return 1.5f+2.65f*expf(-max(y,0.f)/.75f);};vector<f> A((size_t)nx*ny*nx*5,0.f);vector<char>da(P.size(),0);for(auto&t:D)for(int j:t)da[j]=1;
  const f hy=(yh-yl)/ny;for(size_t i=0;i<P.size();i++)if(da[i]&&P[i].y/streck<yh+.1f){V p=P[i];p.y/=streck;int j0=(int)floorf((p.y-yl)/hy-.5f);for(int j=max(0,j0-1);j<=min(ny-1,j0+2);j++){f y=yl+(j+.5f)*hy,w=weite(y),hx=2*w/nx,ry=max(hy,H/streck)*1.15f,rx=max(hx,H)*1.15f;f gx=(p.x+w)/hx-.5f,gz=(p.z+w)/hx-.5f;int r=(int)ceilf(rx/hx);
    for(int a=max(0,(int)floorf(gx)-r+1);a<=min(nx-1,(int)floorf(gx)+r);a++)for(int b=max(0,(int)floorf(gz)-r+1);b<=min(nx-1,(int)floorf(gz)+r);b++){f dx=(a-gx)*hx/rx,dz=(b-gz)*hx/rx,dy=(y-p.y)/ry,e=1-dx*dx-dy*dy-dz*dz;if(e<=0)continue;e=e*e;f*q=&A[((size_t)b*ny+j)*nx*5+a*5];q[0]+=e*N[i].x;q[1]+=e*N[i].y;q[2]+=e*N[i].z;q[3]+=e*AO[i];q[4]+=e;}}}
  size_t n=(size_t)nx*ny*nx;vector<f> B(n*4,0.f);vector<char> voll(n,0);for(size_t i=0;i<n;i++)if(A[i*5+4]>.004f){for(int k=0;k<4;k++)B[i*4+k]=A[i*5+k]/A[i*5+4];voll[i]=1;}
  // Continue inward and outward so that coarser surfaces can find the same spot
  for(int g=0;g<4;g++){vector<char> v2=voll;for(int b=1;b<nx-1;b++)for(int j=1;j<ny-1;j++)for(int a=1;a<nx-1;a++){size_t i=((size_t)b*ny+j)*nx+a;if(voll[i])continue;f s4[4]={0,0,0,0},w=0;for(int c1=-1;c1<2;c1++)for(int c2=-1;c2<2;c2++)for(int c3=-1;c3<2;c3++){size_t o=i+((ptrdiff_t)c1*ny+c2)*nx+c3;if(!voll[o])continue;f e=1.f/(c1*c1+c2*c2+c3*c3);w+=e;for(int k=0;k<4;k++)s4[k]+=e*B[o*4+k];}if(w>0){for(int k=0;k<4;k++)B[i*4+k]=s4[k]/w;v2[i]=1;}}voll.swap(v2);}
  vector<unsigned char> o(n*4);size_t bel=0;for(size_t i=0;i<n;i++){bel+=voll[i];for(int k=0;k<3;k++)o[i*4+k]=voll[i]?(unsigned char)lroundf(max(0.f,min(254.f,(B[i*4+k]*.5f+.5f)*254))):127;o[i*4+3]=voll[i]?(unsigned char)lroundf(sat(B[i*4+3])*255):0;}
  FILE*Z=fopen((string(v[2])+".form").c_str(),"wb");fwrite(o.data(),1,o.size(),Z);fclose(Z);printf("Formbild %dx%dx%d %.1f MB, belegt %.0f %%\n",nx,ny,nx,o.size()/1e6,100.*bel/n);}
 // How important is a place: foot and trunk full to fork, branches in leaves less
 auto rang=[&](V p){f h=sm(1.9f,3.6f,p.y);if(h<=0)return 0.f;f x,z,R;achse(min(p.y,ende),x,z,R);f l=hypotf(p.x-x,p.z-z);return h*max(sm(ende-.2f,ende+.9f,p.y),sm(R*1.25f,R*1.8f,l));};
 // Freestanding supports are seen from all directions.
 // the area defects in units of their respective radius.
 // Geometry, the existing triangles are distributed differently on wood.
 auto gewicht=[&](V p,f base){
  if(p.y<.03f)return base;
  f w=base;
  for(int id:pfeiler){
   if(id<0||id>=(int)S.size())continue;
   auto &a=S[id].a;
   if(p.y>a.front().p.y+.15f||a.size()<2)continue;
   size_t i=0;
   while(i+2<a.size()&&p.y<a[i+1].p.y)i++;
   f t=i+sat((a[i].p.y-p.y)/max(.001f,a[i].p.y-a[i+1].p.y));
   V u=a[i].p+(a[i+1].p-a[i].p)*(t-i);
   f r=mixf(a[i].r,a[i+1].r,t-i);
   f x=p.x-u.x,z=p.z-u.z,l2=x*x+z*z;
   if(l2>(r+.21f)*(r+.21f))continue;
   f tief=(.36f+.64f*sm(.03f,.31f,p.y))*(1-sm(a[0].p.y-.18f,a[0].p.y+.15f,p.y));
   f e=sat(1.f-(sqrtf(l2)-r-.07f)/.14f);
   w=max(w,tief*e*min(8.5f,.171f/(r*r)));
  }
  return w;
 };
 // On a cell boundary, two adjacent cells can practically
 // at a maximum of four micrometers
 // Distance is numerically no longer reliable. Before building the neighborhoods a single owner
 // Otherwise, an invisible triangle remains, whose
 // Ends when sliding get different targets and open up.
 if(sicher){
  vector<int> ursprung(P.size());
  for(size_t i=0;i<P.size();i++)ursprung[i]=(int)i;
  auto endeEcke=[&](int i){
   while(ursprung[i]!=i)i=ursprung[i]=ursprung[ursprung[i]];
   return i;
  };
  int ersetzt=0;
  for(const auto&t:D)for(int j=0;j<3;j++){
   int a=t[j],b=t[(j+1)%3];
   V d=P[a]-P[b];
   if(dot(d,d)>1.6e-11f)continue;
   a=endeEcke(a);b=endeEcke(b);
   if(a!=b){ursprung[max(a,b)]=min(a,b);ersetzt++;}
  }
  if(ersetzt){
   size_t n=0;
   for(auto t:D){
    for(auto&v:t)v=endeEcke(v);
    if(t[0]!=t[1]&&t[0]!=t[2]&&t[1]!=t[2])D[n++]=t;
   }
   D.resize(n);
  }
 }
 // Kanten zusammenziehen
 vector<Q> q(P.size());vector<vector<int>> an(P.size());vector<char> tot(D.size(),0),rand(P.size(),0);
 auto fl=[&](array<int,3>&t){return cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]]);};
 map<pair<int,int>,int> kn;for(size_t i=0;i<D.size();i++){auto&t=D[i];V n=fl(t);f A=len(n);if(A<1e-12f)continue;n=n*(1/A);
   f ym=(P[t[0]].y+P[t[1]].y+P[t[2]].y)/3;f w=A*mixf(1.f,folge?.30f:eigen?.09f:.13f,eigen?rang((P[t[0]]+P[t[1]]+P[t[2]])*(1/3.f)):sm(1.9f,3.6f,ym))*(ym<-.02f?.05f:1.f);if(!pfeiler.empty())w=A*gewicht((P[t[0]]+P[t[1]]+P[t[2]])*(1/3.f),w/A);Q e;e.pl(n.x,n.y,n.z,-dot(n,P[t[0]]),w);for(int j=0;j<3;j++){q[t[j]].add(e);an[t[j]].push_back(i);int a=t[j],b2=t[(j+1)%3];kn[{min(a,b2),max(a,b2)}]++;}}
 int lo=0;for(auto&e:kn)if(e.second==1){V m2=(P[e.first.first]+P[e.first.second])*.5f;if(m2.y<top-4*H&&m2.y>boden+4*H)lo++;}if(lo)printf("offene Kanten %d\n",lo);
 for(auto&e:kn)if(e.second==1){int a=e.first.first,b2=e.first.second;for(int s:{a,b2}){rand[s]=1;if(P[s].y>top-3*H)rand[s]=2;}}
 struct E{double e;int a,b,sa,sb;bool zweite=false;bool operator<(const E&o)const{return e>o.e;}};vector<int> st(P.size(),0);priority_queue<E> pq;
 // Thin branches: is a dot part of one, and how far out does it sit? From the fourth stage they pull back first, from the top so that the trunk retains its shape
 vector<int> dS(P.size(),-1);vector<f> dV(P.size(),0);bool stutz=false;if(eigen&&!sicher){vector<char>da(P.size(),0);for(auto&t:D)for(int j:t)da[j]=1;for(size_t i=0;i<P.size();i++)if(da[i]&&P[i].y>2.5f){Trf q0;feld(P[i],&q0,false);int id=q0.id>0?(q0.id-1)%5000:-1;if(id>=0&&S[id].ast&&!S[id].halten&&S[id].r0<.13f){f v0=q0.v,L0=S[id].a.back().s;if(v0>.35f){dS[i]=id;dV[i]=v0/max(.1f,L0);}}}}
 // Get a real end bud from every free-visible branch.
 // Vorher konnte das Verfahren einen fast zylindrischen Seitenast von
 // Pull back outside to the branch fork and leave a long triangle.
 vector<char> knospe(P.size());
 vector<f> leit(P.size(),0);
 vector<f> radius(P.size()),sehne(P.size());
 bool mantel=false;
 for(auto &k:T.a)if(k[3]<0)mantel=true;
 // In small budgets, the first simplification already extends to
 // The Astenians. There from the beginning hold the bud and two shoulders.
 const bool frueheSpitze=sicher&&ziel.size()>1;
 const int ankern=frueheSpitze&&ziel[1]<9400?3:1;
 if(frueheSpitze){
  for(int k:baumast){
   const auto &s=S[k];
   if(s.a.size()<4)continue;
   for(int l=0;l<ankern;l++){
    const auto &a=s.a[s.a.size()-1-l],&b=s.a[s.a.size()-2-l];
    V d=norm(a.p-b.p);
    V u=norm(cross(d,V{.36f,.61f,.41f}));
    V x=l==0?a.p+d*a.r:a.p+u*(l==1?a.r:-a.r);
    int h=-1;f klein=.053f;
    for(size_t j=0;j<P.size();j++)if(!an[j].empty()){
     V e=P[j]-x;
     f q=dot(e,e);
     if(q<klein){klein=q;h=j;}
    }
    if(h>=0)knospe[h]=1;
   }
  }
 }
 // Additional resolution only near raised tubers. The
 // Distance refers to the real stretched hull of the tuber.
 vector<f> beule(P.size());
 if(sicher&&!K.empty())for(size_t j=0;j<P.size();j++)if(!an[j].empty()){
  V p=verz(P[j]);
  auto t=R.find(key(floorf(p.x/G),floorf(p.y/G),floorf(p.z/G)));
  if(t==R.end())continue;
  for(int id:t->second.k){
   const auto &k=K[id];V v=p-k.p;
   V o={v.x/k.q.x,v.y/k.q.y,v.z/k.q.z};
   f e=fabsf(len(o)-k.r);
   beule[j]=max(beule[j],1-sm(.027f,.069f+.35f*k.r,e));
  }
 }
 int phase=0;
 auto kost=[&](int a,int b2){if(stutz){if(dS[a]>=0){if(dS[b2]==dS[a]&&dV[b2]>dV[a]+1e-4f)return 1e18;return 1e-12*(1+12*S[dS[a]].r0+.8*(1-dV[a]));}if(dS[b2]>=0)return 1e18;} // a verschwindet in b
   if(rand[a]==2&&rand[b2]!=2)return 1e18;if(rand[a]==1&&!rand[b2])return 1e18;Q s=q[a];s.add(q[b2]);double l=len(P[a]-P[b2]);double nd=1-dot(N[a],N[b2]);double hg=mixf(1.f,folge?.32f:eigen?.11f:.16f,eigen?rang(P[a]):sm(1.9f,3.6f,P[a].y));double c0=max(0.0,s.e(P[b2]))+1e-7*l*l+7e-6*l*nd*hg+(rand[a]==2?3e-6:0);
   // Flat, concealed undersides are less important in the near area
   // as the contour of the upper root edges and visible folds.
   if(!phase&&frueheSpitze&&knospe[a])c0+=.3+2*l*l;
   if(!phase&&sicher&&!mantel){
    const double d=l*l;
    const double v=sm(-.114f,.06f,P[a].y)*(1-sm(3.1f,5.1f,P[a].y));
    // A single little tuber is said to have a
    // Rounding, even where otherwise only flat root wall exists.
    const double k=max(.0,nd);
    c0+=(.000047*d+.00052*d*d+.0000018*k*k)*v;
    if(beule[a]>0)c0+=beule[a]*(.00034*d+.0000027*k*k+.000062*l*k);
   }
   if(phase){
    f u=P[a].y;
    double sichtbar=sm(-.065f,.052f,u),innen=1-rang(P[a]);
    double nah=phase==2?7.0:phase==3?2.45:1.55;
    c0+=(l*l*(1.9e-6+5.4e-5*l*l)+1.2e-5*l*max(0.,nd))*hg;
    c0*=(.027+.973*sichtbar)*(1+(nah-1)*innen);
    if(u<-.045f&&P[b2].y<-.014f)c0*=.03;
    if(phase==2){
     double a=sm(-.20f,-.104f,u)*(1-sm(min(2.64f,ende*.48f),min(5.04f,ende*.84f),u));
     c0*=1+26*a*a*a*a;
    }
    // The former host of a root mantle may be missing altogether.
    // each surrounding root has its own silhouette. Avoid
    // Cross-sectional losses regardless of the distance to the parent axis.
    if(sehne[a]>0){
     double r=sehne[a],fein=1-sm(.05f,.24f,r);
     double w=(.28+.72*sm(-.04f,.22f,u))*(.32+.94*fein);
     if(phase==2)w*=1+2*sm(2.24f,4.4f,u);
     c0*=1+(phase==2?.82:phase==3?.89:phase==4?1.23:.86)*w;
     c0+=w*(phase==2?.00000065:phase==3?.000001:.0000014)*(l*l/(r*r+1e-6)+nd*5);
    }
    if(knospe[a])c0+=.3+2*l*l;
    if(radius[a]==0&&u>.005&&phase>=3){
     double frei=sm(.01f,.17f,u)*(1-sm(ende*.615f,ende*1.04f,u));
     c0*=1+(phase==3?.27:phase==4?.69:.96)*frei;
    }
    if(phase>=4&&radius[a]>0){
     c0*=1+.75*(1.-sm(.43f,.94f,leit[a]));
    }
    if(phase>=4&&radius[a]>0)c0*=phase==4?1.01:.74;
    if(radius[a]>0){
     double d=l*l;
     c0*=1.+(1-sm(.058f,.17f,radius[a]))*(phase==2?10:phase==3?2.45:phase==4?1.45:.962);
     c0+=(.00028*d*d+.000059*d)*(phase==2?1:phase==3?1.5:phase==4?1.4:1.25);
     double mehr=0;
     for(int j:an[a])if(!tot[j])for(int i:D[j])if(i!=a&&i!=b2){
      const V ab=P[i]-P[b2],ac=P[i]-P[a];
      double L=dot(ab,ab),R=dot(ac,ac);
      if(L>R&&L>.15)mehr=max(mehr,(L*L-R*R)*L);
     }
     c0+=(phase==2?.0011:phase==3?.00057:phase==4?.000092:.000026)*mehr;
    }
   }
   return c0;};
 auto druck=[&](int a,int b2){double x=kost(a,b2),y=kost(b2,a);if(x<=y)pq.push({x,a,b2,st[a],st[b2]});else pq.push({y,b2,a,st[b2],st[a]});};
 for(auto&e:kn)druck(e.first.first,e.first.second);
 int leb=D.size();vector<vector<array<int,3>>> St;int stufe=0;vector<int> el(P.size());for(size_t i=0;i<el.size();i++)el[i]=i;vector<vector<int>> Re;const vector<array<int,3>> D0=D;vector<vector<array<int,4>>> StT;auto merk=[&]{vector<int> r(el.size());for(size_t i=0;i<el.size();i++){int j=i;while(el[j]!=j)j=el[j];r[i]=j;}Re.push_back(r);vector<array<int,4>> q4;for(size_t i=0;i<D.size();i++)if(!tot[i])q4.push_back({D[i][0],D[i][1],D[i][2],(int)i});StT.push_back(q4);};
 int locker=0,zuletzt=1<<30;while(stufe<ST_N){if(pq.empty()){if(leb>zuletzt*.995){if(locker>=3)break;locker++;}zuletzt=leb;for(size_t i=0;i<D.size();i++)if(!tot[i])for(int j=0;j<3;j++)druck(D[i][j],D[i][(j+1)%3]);continue;}while(stufe<ST_N&&leb<=ziel[stufe]){vector<array<int,3>>o;for(size_t i=0;i<D.size();i++)if(!tot[i])o.push_back(D[i]);St.push_back(o);merk();stufe++;}if(stufe>=ST_N)break;
  // After the first visible stage, the candidates will become current
  // Topology re-evaluated, including previously blocked edges.
  if(sicher&&stufe>=2&&phase!=stufe){
   phase=stufe;
   stutz=false;
   if(stufe==2){
    vector<char> istAst(S.size());for(int j:baumast)if(j>=0&&j<(int)S.size())istAst[j]=1;
    vector<int> beste(S.size(),-1);vector<f> wert(S.size(),1.e9f);
    vector<char> besucht(P.size(),0);
    for(size_t i=0;i<D.size();i++)if(!tot[i])for(int j:D[i]){
     if(besucht[j]||P[j].y<(mantel?-.04f:ende*.25f))continue;
     besucht[j]=1;
     Trf t;feld(P[j],&t,false);
     if(!t.id)continue;
     int id=(t.id-1)%5000;
     const auto&s=S[id];
     if(!istAst[id]){
      if(mantel&&s.art==0&&t.quer<.305f)sehne[j]=max(.023f,t.quer);
      continue;
     }
     if(P[j].y<ende*.25f)continue;
     radius[j]=t.quer;
     leit[j]=s.a.back().s-t.v;
     const auto &a=s.a.back(),&b=s.a[s.a.size()-2];
     f d=len(P[j]-(a.p+norm(a.p-b.p)*a.r));
     if(d<max(.11f,a.r*1.35f)&&d<wert[id]){beste[id]=j;wert[id]=d;}
    }
    // At waxings another surface can be the bud
    // In this case choose the nearest firm skin.
    for(int k:baumast){
     if(k<0||k>=(int)S.size()||beste[k]>=0)continue;
     const auto&s=S[k];
     const auto&a=s.a.back(),&b=s.a[s.a.size()-2];
     const V ziel=a.p+norm(a.p-b.p)*(a.r*.65f);
     for(size_t j=0;j<P.size();j++)if(besucht[j]){
      f d=len(P[j]-ziel);
      if(d<max(.19f,a.r*1.52f)&&d<wert[k]){beste[k]=j;wert[k]=d;}
     }
    }
    for(int j:beste)if(j>=0)knospe[j]=1;
    // Regardless of the branch number, cross-sections of the shaft shall be:
    // to be preserved over all stages. Only existing ones remain fixed
    // Corner points of the near surface. With an open root sheath
    // under the approach there is no continuous center.
    {
     const int ring=ziel.back()<720?4:ziel.back()<1300?6:8;
     const int etagen=max(3,min(15,ziel.back()/(ring*28)));
     vector<int> frei;
     vector<char> gesehen(P.size());
     for(size_t t=0;t<D.size();t++)if(!tot[t])for(int j:D[t]){
      if(!gesehen[j]&&P[j].y>-.01f&&P[j].y<ende&&radius[j]<=0){
       frei.push_back(j);gesehen[j]=1;
      }
     }
     for(int b=0;b<etagen;b++){
      f y=.29f+(ende-.73f)*b/(etagen-1),x,z,r;achse(y,x,z,r);
      if(r<.06f)continue;
      for(int l=0;l<ring;l++){
       f w=(l+.19f*(b%3))*(6.283185307f/ring);
       V a={cosf(w),0,sinf(w)};
       f dick=stammR(w,y,r);
       V ziel=V{x,y,z}+a*dick;
       int best=-1;f klein=.194f*dick*dick+.029f;
       for(int j:frei){
        V d=ziel-P[j];
        if(fabsf(d.y)>.26f||dot(N[j],a)<.40f)continue;
        f e=dot(d,d)+.92f*d.y*d.y;
        if(e<klein){klein=e;best=j;}
       }
       if(best>=0)knospe[best]=1;
      }
     }
    }

    // The floor line of a freestanding support remains round.
    // Underside is invisible, does not justify pulling together the
    // last visible centimeters up to a single tip.
    if(!pfeiler.empty()){
     vector<int> nahe;
     vector<char> bodenPunkt(P.size());
     for(size_t t=0;t<D.size();t++)if(!tot[t])for(int j:D[t]){
      if(!bodenPunkt[j]&&P[j].y>-.141f){nahe.push_back(j);bodenPunkt[j]=1;}
     }
     for(int k:pfeiler){
      const auto&a=S[k].a;
      if(a.size()<2||a.back().p.y>-.033f)continue;
      // Free standing pillars also hold their cross section directly
      // under the fork. The main curvature continues in wood.
      bool lang=a.front().p.y>2.75f&&a.front().p.y>.73f*a.back().s;
      int reihen=lang?(mantel?min(15,int(2.5f*a.front().p.y)):min(27,int(3.83f*a.front().p.y))):1;
      for(int s=0;s<reihen;s++){
      const f h=s==0?-.033f:a.front().p.y*(s+(mantel?-.15f:.23f))/reihen;
      int i=0;
      while(i+2<(int)a.size()&&a[i+1].p.y>h)i++;
      f t=sat((a[i].p.y-h)/max(.001f,a[i].p.y-a[i+1].p.y));
      V m=a[i].p+(a[i+1].p-a[i].p)*t;
      f r=mixf(a[i].r,a[i+1].r,t);
      const int n=s==0?8:mantel?5:6;
      for(int l=0;l<n;l++){
       f w=(l+.197f*(s%3))*(6.283185307f/n);
       V r0={cosf(w),0,sinf(w)};
       V ziel=m+r0*r;
       int best=-1;f klein=2.1f*r*r;
       for(int j:nahe){
        if(!s&&P[j].y>=.063f)continue;
        if(fabsf(P[j].y-h)>.143f||dot(N[j],r0)<.42f)continue;
        V e=ziel-P[j];
        f q=dot(e,e)+.7f*e.y*e.y;
        if(q<klein){klein=q;best=j;}
       }
       if(best>=0)knospe[best]=1;
      }
      }
     }
    }

   }
   pq=priority_queue<E>();
   // Only evaluate the additional error of the existing areas.
   // Already removed details don't get a second weight.
   {
    for(auto&v:q)v=Q();
    for(size_t i=0;i<D.size();i++)if(!tot[i]){
     auto t=D[i];V n=fl(t);f A=len(n);if(A<1e-10f)continue;
     n=n*(1/A);V p=(P[t[0]]+P[t[1]]+P[t[2]])*(1/3.f);
     f w=gewicht(p,mixf(1.f,.12f,rang(p))*(p.y<-.02f?.05f:1.f));
     Q plane;plane.pl(n.x,n.y,n.z,-dot(n,P[t[0]]),w*A);
     for(int j:t)q[j].add(plane);
    }
   }

   for(size_t i=0;i<D.size();i++)if(!tot[i]){
    auto t=D[i];
    if(el[t[0]]!=t[0]||el[t[1]]!=t[1]||el[t[2]]!=t[2]){
     tot[i]=1;leb--;continue;
    }
    for(int j=0;j<3;j++)druck(t[j],t[(j+1)%3]);
   }

   zuletzt=leb;locker=0;continue;
  }
  if(eigen&&!sicher&&!stutz&&stufe>=4){stutz=true;pq=priority_queue<E>();for(size_t i=0;i<D.size();i++)if(!tot[i])for(int j=0;j<3;j++)druck(D[i][j],D[i][(j+1)%3]);continue;}
  const int ph=folge?(leb>12000?0:leb>4200?1:2):phase?phase:zus&&stufe>1?stufe-1:stufe;E e=pq.top();pq.pop();if(st[e.a]!=e.sa||st[e.b]!=e.sb||e.e>1e17)continue;
  // Degenerated areas do not have a neighbourhood list.
  // the queue can be a replaced corner.
  // follow the target chain to its root.
  // Only a connection that would close a circle is inadmissible.
  if(phase&&(el[e.a]!=e.a||el[e.b]!=e.b||e.a==e.b))continue;
  if(el[e.b]!=e.b||e.a==e.b){
   int v=e.b;while(v!=e.a&&v!=el[v])v=el[v];
   if(v==e.a)continue;
  }int a=e.a,b2=e.b;
  // Prevent overturning, maintain connection
  vector<int> na,nb;for(int t:an[a])if(!tot[t])for(int j:D[t])if(j!=a)na.push_back(j);for(int t:an[b2])if(!tot[t])for(int j:D[t])if(j!=b2)nb.push_back(j);sort(na.begin(),na.end());na.erase(unique(na.begin(),na.end()),na.end());sort(nb.begin(),nb.end());nb.erase(unique(nb.begin(),nb.end()),nb.end());vector<int> ge;set_intersection(na.begin(),na.end(),nb.begin(),nb.end(),back_inserter(ge));if((int)ge.size()>((phase&&locker==0&&phase<=3&&(radius[a]>0||radius[b2]>0||sehne[a]>0||sehne[b2]>0))||P[a].y>4.f&&ph<=1&&!locker?2:ph>=1||locker?6:2))continue;
  // A thin branch must not be at the limit of a small budget
  // Force bottleneck in the tribe. Critical candidates with their own
  // Reclassify the supplement instead of taking away all the rest of the body.
  if(phase>=4&&!locker&&!e.zweite&&ge.size()>2&&(radius[a]>0||radius[b2]>0||sehne[a]>0||sehne[b2]>0)){
   double r=max(radius[a],radius[b2]),l=len(P[a]-P[b2]);
   e.zweite=true;e.e=(sehne[a]>0||sehne[b2]>0)?e.e*9+.00037:e.e*4.77+.000062*(1+l*l+7*r*r);pq.push(e);continue;
  }
  // A single target point is not a branch. Each end retains a
  // closed ring of at least three different neighbors.
  if((phase||frueheSpitze)&&locker==0){
   bool spitze=false;
   if(knospe[b2]&&na.size()+nb.size()-2-ge.size()<3)continue;
   for(int i:ge)if(knospe[i]){
    int grad=0;
    vector<int> basis;
    for(int t:an[i])if(!tot[t]){
     auto &v=D[t];
     if((v[0]==a||v[1]==a||v[2]==a)&&(v[0]==b2||v[1]==b2||v[2]==b2))continue;
     grad++;
     for(int k:v)if(k!=i)basis.push_back(k==a?b2:k);
    }
    sort(basis.begin(),basis.end());
    if(grad<3||unique(basis.begin(),basis.end())-basis.begin()<3||ge.size()>2)spitze=true;
   }
   if(spitze)continue;
  }
  bool ok=true;const bool st0=stutz&&dS[a]>=0;const f gr=locker>1?-2.f:ph>=2?-.7f:ph?-.35f:.10f;if(!st0)for(int t:an[a])if(!tot[t]){auto T2=D[t];if(T2[0]==b2||T2[1]==b2||T2[2]==b2)continue;V n0=norm(fl(T2));for(int&j:T2)if(j==a)j=b2;V x=fl(T2);V nx=norm(x);if(len(x)<1e-10f||dot(n0,nx)<(locker>1?-.2f:.2f)||(dot(nx,N[T2[0]])<gr&&dot(n0,N[T2[0]])>=gr)||(dot(nx,N[T2[1]])<gr&&dot(n0,N[T2[1]])>=gr)||(dot(nx,N[T2[2]])<gr&&dot(n0,N[T2[2]])>=gr)){ok=false;break;}}
  // no sails: the area must not grow significant when pulling together
  if(ok&&!st0&&(folge||ph>=1)&&locker<2){f A0=0,A1=0;for(int t:an[a])if(!tot[t]){auto T2=D[t];A0+=len(fl(T2));if(T2[0]==b2||T2[1]==b2||T2[2]==b2)continue;for(int&j:T2)if(j==a)j=b2;A1+=len(fl(T2));}if(A1>A0*1.12f+2e-4f)ok=false;}
  if(!ok)continue;
  for(int t:an[a])if(!tot[t]){auto&T2=D[t];if(T2[0]==b2||T2[1]==b2||T2[2]==b2){tot[t]=1;leb--;}else{for(int&j:T2)if(j==a)j=b2;an[b2].push_back(t);}}
  el[a]=b2;q[b2].add(q[a]);st[a]=-1;st[b2]++;an[a].clear();vector<int> nb2;for(int t:an[b2])if(!tot[t]){nb2.push_back(t);}an[b2]=nb2;vector<int> na2;for(int t:nb2)for(int j:D[t])if(j!=b2)na2.push_back(j);sort(na2.begin(),na2.end());na2.erase(unique(na2.begin(),na2.end()),na2.end());for(int j:na2)druck(b2,j);}
 while(St.size()<ST_N){vector<array<int,3>>o;for(size_t i=0;i<D.size();i++)if(!tot[i])o.push_back(D[i]);St.push_back(o);merk();}
 // Put each step back on the real surface: Large triangles cut curves, otherwise the trunk would be thinner and more edged from step to stage
 vector<vector<V>> PL(ST_N,P);if(eigen)for(int l=1;l<ST_N;l++){auto&X=PL[l];auto&T3=St[l];vector<V> n(P.size(),V{0,0,0});vector<f> num(P.size()),den(P.size());f vor=0,nach=0;static const f B[7][3]={{.8f,.1f,.1f},{.1f,.8f,.1f},{.1f,.1f,.8f},{.5f,.5f,0},{0,.5f,.5f},{.5f,0,.5f},{.334f,.333f,.333f}};
  for(int it=0;it<5;it++){fill(n.begin(),n.end(),V{0,0,0});for(auto&t:T3){V c=cross(X[t[1]]-X[t[0]],X[t[2]]-X[t[0]]);for(int j:t)n[j]=n[j]+c;}fill(num.begin(),num.end(),0.f);fill(den.begin(),den.end(),0.f);double e=0,g=0;
   for(auto&t:T3){V c=cross(X[t[1]]-X[t[0]],X[t[2]]-X[t[0]]);f A=len(c);if(A<1e-9f)continue;for(auto&b:B){V p=X[t[0]]*b[0]+X[t[1]]*b[1]+X[t[2]]*b[2];f d=feld(p);if(fabsf(d)>.22f)continue;e+=A*fabsf(d);g+=A;for(int j=0;j<3;j++){num[t[j]]+=A*b[j]*d;den[t[j]]+=A*b[j];}}}
   if(!it)vor=e/g;nach=e/g;if(it==4)break;for(size_t i=0;i<P.size();i++)if(den[i]>0&&!rand[i]){V m=norm(norm(n[i])+N[i]*.6f);X[i]=X[i]-m*(1.25f*num[i]/den[i]);V w=X[i]-P[i];f L=len(w);if(L>.14f)X[i]=P[i]+w*(.14f/L);}}
  // Unchanged corner points at the roots remain even after the
  // Attaching to the fine surface stationary.
  if(sicher&&(l==2||l==3)){
   for(size_t i=0;i<X.size();i++){
    f y=P[i].y;
    if(y>min(4.53f,ende*.8f))continue;
    f halte=1-sm(min(2.12f,ende*.388f),min(4.53f,ende*.8f),y);
    if(l==3)halte*=.40f;
    X[i]=X[i]+(PL[1][i]-X[i])*halte;
   }
  }
  if(sicher&&l>1)for(size_t i=0;i<X.size();i++)if(knospe[i])X[i]=PL[1][i];
  if(sicher&&l==1&&!mantel){
   // Strongly unevenly long edges create tips in the silhouette.
   // Locally limited smoothing shifts lofty corners at most
   // in the area of the bark. The correction belongs to the origin point.
   vector<V> delta(P.size());
   vector<f> w(P.size());
   for(auto&t:T3)for(int j=0;j<3;j++){
    int a=t[j],b=t[(j+1)%3];
    V d=X[b]-X[a];
    f l=len(d);
    if(l<1.e-6f)continue;
    f k=1/(.045f+l);
    delta[a]=delta[a]+d*k;w[a]+=k;
    delta[b]=delta[b]-d*k;w[b]+=k;
   }
   for(size_t j=0;j<X.size();j++)if(w[j]>0&&!rand[j]&&!knospe[j]){
    V d=delta[j]*(1/w[j]);
    f h=X[j].y;
    f k=sm(-.04f,.05f,h)*(1-sm(3.56f,5.67f,h));
    f z=dot(d,N[j]);
    V m=N[j]*z;
    f b=beule[j];
    V g=(d-m)*(.148f+.159f*b)+m*(.281f+.249f*b);
    X[j]=X[j]+g*(k*min(1.f,(.009f+b*.018f)/max(.00001f,len(g))));
   }
  }
  printf("Stufe %d Abweichung %.1f -> %.1f mm\n",l,vor*1000,nach*1000);}
 {vector<char>da(P.size(),0);for(auto&t:St[0])for(int j:t)da[j]=1;FILE*Z=fopen((string(v[2])+".haut").c_str(),"wb");for(size_t i=0;i<P.size();i++)if(da[i]&&P[i].y>-.1f){fwrite(&P[i],4,3,Z);fwrite(&N[i],4,3,Z);}fclose(Z);}
 const bool kurz=modus=="fertig";
 // Bark coordinates per owner; seams lie in the folds between the strands
 vector<Trf> TR(P.size());for(size_t i=0;i<P.size();i++)if(st[i]!=-1||true)feld(P[i],&TR[i]);
 struct Aus{V p,n;f u,v,ao;f besitz;};vector<Aus> O;vector<int> OP;map<array<int,3>,int> wo;vector<vector<int>> I(4);
 auto uvfuer=[&](int i,int id,f&u,f&w,f&r){ if(TR[i].id==id){u=TR[i].u;w=TR[i].v;r=TR[i].quer;return;}V p=verz(P[i]);if(id==0){stamm(p,&u,&w);r=1;return;}
   auto&s=S[(id-1)%5000];f e=1e9,bt=0;int bi=0;for(size_t j=0;j+1<s.a.size();j++){f t;f x=stueck(s,j,p,&t);if(x<e){e=x;bi=j;bt=t;}}koord(s,bi,bt,p,u,w,r);};
 if(!kurz)for(int l=0;l<4;l++)for(auto&t:St[l]){V fn=norm(cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]]));int id=TR[t[0]].id;if(TR[t[1]].id==TR[t[2]].id)id=TR[t[1]].id;f u0=0;for(int j=0;j<3;j++){f u,w,r;uvfuer(t[j],id,u,w,r);f um=6.2831853f*(id==0?max(.2f,T.a[T.a.size()/2][3]):max(r,.02f));int wr=0;if(j==0)u0=u;else if(id<5000){if(u-u0>um*.5f){u-=um;wr=-1;}else if(u-u0<-um*.5f){u+=um;wr=1;}}
   V nn=N[t[j]];if(dot(nn,fn)<.08f){nn=norm(nn+fn*(.35f-dot(nn,fn)));if(dot(nn,fn)<.05f)nn=fn;wr+=1000+(int)O.size();}array<int,3>k={t[j],id,wr};auto it=wo.find(k);int o;if(it==wo.end()){o=O.size();OP.push_back(t[j]);O.push_back({P[t[j]],nn,u,w,AO[t[j]],(f)id});wo[k]=o;}else o=it->second;I[l].push_back(o);}}
 // Slide targets: in which point each point is reached at the next stage (point number per output line)
 if(!kurz){FILE*Z2=fopen((string(v[2])+".ziel").c_str(),"wb");fwrite(OP.data(),4,OP.size(),Z2);for(int l=1;l<ST_N;l++){vector<int> r(O.size());for(size_t i=0;i<O.size();i++)r[i]=Re[l][OP[i]];fwrite(r.data(),4,r.size(),Z2);}fclose(Z2);}
 // Step file: each step with its own lines and exact sliding target. A triangle keeps its owner and bark coordinates over all stages.
 {map<pair<int,int>,array<f,3>> merke;auto uvT=[&](int i,int id){auto k=make_pair(i,id);auto it=merke.find(k);if(it!=merke.end())return it->second;array<f,3> o;V p=verz(P[i]);if(id==0){f x,z,R;achse(p.y,x,z,R);o={atan2f(p.z-z,p.x-x)*.71619724f,p.y,4.5f};}
   else{const Strang&s=S[(id-1)%5000];int mo=(id-1)/5000;f e=1e9,bt=0;int bi=0;for(size_t j=0;j+1<s.a.size();j++){f t;f x=stueck(s,j,p,&t);if(x<e){e=x;bi=j;bt=t;}}const Ast&A=s.a[bi],&B=s.a[bi+1];if(mo)o={mixf(A.g,B.g,bt)*(mo==1?1:-1)+s.id*.37f,p.y,0};
    else{V ta=norm(B.p-A.p),up=norm(A.tu*(1-bt)+B.tu*bt);up=norm(up-ta*dot(up,ta));V si=cross(ta,up),d0=p-(A.p+(B.p-A.p)*bt);f h=dot(d0,up),l=dot(d0,si);if(s.ast){h=-h;l=-l;}o={atan2f(l,h)*s.r0,mixf(A.s,B.s,bt),6.2831853f*s.r0};}}
   merke[k]=o;return o;};
  vector<int> tid(D0.size());vector<f> uref(D0.size());for(size_t t=0;t<D0.size();t++){auto&q=D0[t];tid[t]=TR[q[1]].id==TR[q[2]].id?TR[q[1]].id:TR[q[0]].id;uref[t]=1e9;}
  if(folge){map<array<int,4>,int> wo;vector<array<f,10>> R2;vector<vector<int>> I2(ST_N);int sonder=0;
   for(int l=0;l<ST_N;l++)for(auto&q:StT[l]){int t=q[3],id=tid[t];if(uref[t]>1e8)uref[t]=uvT(D0[t][0],id)[0];V fn=norm(cross(P[q[1]]-P[q[0]],P[q[2]]-P[q[0]]));
     for(int j=0;j<3;j++){auto a=uvT(q[j],id);int wa=a[2]>0?(int)lroundf((uref[t]-a[0])/a[2]):0,son=0;V n=N[q[j]];if(dot(n,fn)<.02f){n=norm(n+fn*(.3f-dot(n,fn)));if(dot(n,fn)<.05f)n=fn;son=1+t*512+((int)lroundf(n.x*3+3)*49+(int)lroundf(n.y*3+3)*7+(int)lroundf(n.z*3+3));sonder++;}
      array<int,4> k={q[j],id,wa,son};auto it=wo.find(k);int o;if(it==wo.end()){o=R2.size();wo[k]=o;V p=P[q[j]];R2.push_back({p.x,p.y,p.z,n.x,n.y,n.z,a[0]+wa*a[2],a[1],AO[q[j]],(f)(id?(id-1)%5000+1:0)});}else o=it->second;I2[l].push_back(o);}}
   // Deviation of each step from the fine shape: center and edges of each triangle against the field
   FILE*Z3=fopen((string(v[2])+".folge").c_str(),"wb");int h[2]={(int)R2.size(),ST_N};fwrite(h,4,2,Z3);fwrite(R2.data(),4,R2.size()*10,Z3);
   for(int l=0;l<ST_N;l++){vector<pair<f,f>> ab;double ges=0;for(auto&q:StT[l]){V A=P[q[0]],B=P[q[1]],C=P[q[2]];f F2=len(cross(B-A,C-A));for(V m:{(A+B+C)*(1/3.f),(A+B)*.5f,(B+C)*.5f,(C+A)*.5f}){ab.push_back({fabsf(feld(m)),F2});ges+=F2;}}sort(ab.begin(),ab.end());double w=0;f e95=0;for(auto&e:ab){w+=e.second;if(w>ges*.95){e95=e.first;break;}}
     int n=I2[l].size();fwrite(&n,4,1,Z3);fwrite(&e95,4,1,Z3);fwrite(I2[l].data(),4,n,Z3);printf("%d:%.1fmm ",n/3,e95*1000);}
   fclose(Z3);printf("\nFolge: %d Stufen, %zu Zeilen, %d Sonderzeilen\n",ST_N,R2.size(),sonder);}
  else{
  FILE*Z2=fopen((string(v[2])+".stufen").c_str(),"wb");
  for(int l=zus&&kurz?1:0;l<ST_N;l++){vector<array<int,3>> nae(D0.size(),{-1,-1,-1});if(l+1<ST_N)for(auto&t:StT[l+1])nae[t[3]]={t[0],t[1],t[2]};
   map<array<int,7>,int> wo;vector<array<f,18>> R2;vector<int> I2;
   auto ecke=[&](int i,int t,V fn,bool da,V&n,int&son){n=N[i];son=-1;if(da&&dot(n,fn)<.08f){n=norm(n+fn*(.35f-dot(n,fn)));if(dot(n,fn)<.05f)n=fn;son=t;}};
   for(auto&q:StT[l]){int t=q[3],id=tid[t];if(uref[t]>1e8)uref[t]=uvT(D0[t][0],id)[0];auto&P0=PL[l];auto&P1=PL[min(l+1,ST_N-1)];V fn=norm(cross(P0[q[1]]-P0[q[0]],P0[q[2]]-P0[q[0]]));bool lebt=nae[t][0]>=0;array<int,3> z;for(int j=0;j<3;j++)z[j]=lebt?nae[t][j]:l+1<ST_N?Re[l+1][q[j]]:q[j];V fz=lebt?norm(cross(P1[z[1]]-P1[z[0]],P1[z[2]]-P1[z[0]])):V{0,1,0};
    for(int j=0;j<3;j++){auto a=uvT(q[j],id),b=uvT(z[j],id);int wa=a[2]>0?(int)lroundf((uref[t]-a[0])/a[2]):0,wb=b[2]>0?(int)lroundf((uref[t]-b[0])/b[2]):0;V n1,n2;int s1,s2;ecke(q[j],t,fn,true,n1,s1);ecke(z[j],t,fz,lebt,n2,s2);if(!lebt&&l+1<ST_N&&z[j]==q[j]){n2=n1;s2=s1;}
     array<int,7> k={q[j],id,wa,s1,z[j],wb,s2};auto it=wo.find(k);int o;if(it==wo.end()){o=R2.size();wo[k]=o;V p=P0[q[j]],p2=P1[z[j]];f be=id?(id-1)%5000+1:0;R2.push_back({p.x,p.y,p.z,n1.x,n1.y,n1.z,a[0]+wa*a[2],a[1],AO[q[j]],be,p2.x,p2.y,p2.z,n2.x,n2.y,n2.z,b[0]+wb*b[2],b[1]});R2.back()[9]=be;}else o=it->second;I2.push_back(o);}
   }
   vector<f> az(R2.size());for(auto&e:wo)az[e.second]=AO[e.first[4]];int h[2]={(int)R2.size(),(int)I2.size()};fwrite(h,4,2,Z2);fwrite(R2.data(),4,R2.size()*18,Z2);fwrite(az.data(),4,az.size(),Z2);fwrite(I2.data(),4,I2.size(),Z2);printf("Stufe %d: %zu Zeilen  ",l,R2.size());}
  fclose(Z2);printf("\n");}}
 if(kurz)return 0;
 F=fopen(v[2],"wb");int kopf[6]={(int)O.size(),(int)I[0].size(),(int)I[1].size(),(int)I[2].size(),(int)I[3].size(),roh};fwrite(kopf,4,6,F);for(auto&o:O)fwrite(&o,4,10,F);for(auto&i:I)fwrite(i.data(),4,i.size(),F);fclose(F);
  {int sch=0;for(auto&t:St[0]){V x=norm(cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]]));if(dot(x,N[t[0]]+N[t[1]]+N[t[2]])<0)sch++;}if(sch)printf("verdreht %d\n",sch);}
 {const char*nm[4]={"dicht","nah","mittel","fern"};for(int l=0;l<4;l++){double A=0;for(auto&t:St[l])A+=len(cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]]))*.5;printf("Flaeche %s %.1f  ",nm[l],A);}for(int l=0;l<ST_N;l++){map<int,int>u;function<int(int)>fi=[&](int a){if(!u.count(a))u[a]=a;while(u[a]!=a)a=u[a];return a;};for(auto&t:St[l]){u[fi(t[0])]=fi(t[1]);u[fi(t[1])]=fi(t[2]);}map<int,int>z;for(auto&t:St[l])z[fi(t[0])]++;printf("Teile %d  ",(int)z.size());}printf("locker %d\n",locker);}
 printf("fein %d -> dicht %zu nah %zu mittel %zu fern %zu | Punkte %zu\n",roh,I[0].size()/3,I[1].size()/3,I[2].size()/3,I[3].size()/3,O.size());}
