// clang++ -std=c++17 -O3 -ffast-math trace.cpp -o /tmp/gali-trace
// node export.mjs | /tmp/gali-trace 40
#include <algorithm>
#include <cmath>
#include <vector>
#include <cstdio>
#include <thread>
#include <atomic>
#include <cstdint>
#include <cstdlib>
using namespace std;
struct V {
 float x,y,z;
 float operator[](int i)const{return i==0?x:i==1?y:z;}
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}
 V operator*(float k)const{return{x*k,y*k,z*k};}
 V operator*(V b)const{return{x*b.x,y*b.y,z*b.z};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return{y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V norm()const{return *this*(1.f/sqrtf(dot(*this)+1.e-20f));}
};
V vmin(V a,V b){return{min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
V vmax(V a,V b){return{max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
struct Tri{V p,e,f,rho;};
struct Node{V lo,hi;int left,right;};
struct Patch{float x,y,w,h;V origin,b,c,n;};
vector<Tri> triangles;
vector<Node> tree;
vector<Patch> patches;
int build(int lo,int hi){
 int id=tree.size();tree.push_back({});
 V a{1e6f,1e6f,1e6f},b=a*(-1);
 for(int i=lo;i<hi;i++){
  auto &t=triangles[i];
  a=vmin(a,vmin(t.p,vmin(t.e,t.f)));
  b=vmax(b,vmax(t.p,vmax(t.e,t.f)));
 }
 if(hi-lo<=6){
  tree[id]={a,b,-lo,hi};
  for(int i=lo;i<hi;i++){
   auto &t=triangles[i];t.e=t.e-t.p;t.f=t.f-t.p;
  }
 }else{
  V d=b-a;int axis=d.x>d.y?0:1;if(d.z>d[axis])axis=2;
  auto key=[&](const Tri&t){return t.p[axis]+t.e[axis]+t.f[axis];};
  int m=(lo+hi)/2;
  nth_element(triangles.begin()+lo,triangles.begin()+m,triangles.begin()+hi,[&](const Tri&x,const Tri&y){return key(x)<key(y);});
  int l=build(lo,m),r=build(m,hi);tree[id]={a,b,l,r};
 }
 return id;
}
template<bool any> int cast(V o,V d,float&dist){
 V inv{1/(d.x+1.e-19f),1/(d.y+1.e-19f),1/(d.z+1.e-19f)};
 int stack[64]={},size=1,hit=-1;
 while(size){
  Node b=tree[stack[--size]];
  V a=(b.lo-o)*inv,c=(b.hi-o)*inv,l=vmin(a,c),h=vmax(a,c);
  if(max(max(l.x,l.y),max(l.z,0.f))>min(min(h.x,h.y),min(h.z,dist)))continue;
  if(b.left>0){
   auto &q=tree[b.left];
   bool first=d.dot(q.lo+q.hi-b.lo-b.hi)<0;
   stack[size++]=first?b.right:b.left;stack[size++]=first?b.left:b.right;
   continue;
  }
  for(int j=-b.left;j<b.right;j++){
   auto &t=triangles[j];V p=d.cross(t.f),s=o-t.p;
   float det=t.e.dot(p);if(fabsf(det)<1.e-10f)continue;
   float u=s.dot(p)/det;if(u<0||u>1)continue;
   V q=s.cross(t.e);float v=d.dot(q)/det;if(v<0||u+v>1)continue;
   float z=t.f.dot(q)/det;
   if(z>.0004f&&z<dist){if(any)return j;dist=z;hit=j;}
  }
 }
 return hit;
}
struct Rng{
 uint32_t s;
 float r(){s^=s<<13;s^=s>>17;s^=s<<5;return float(s>>8)*5.96046448e-8f;}
 V dir(V n,float z,float phi){
  float radius=sqrtf(max(0.f,1-z*z));
  return (n+V{radius*cosf(phi),radius*sinf(phi),z}).norm();
 }
};
V light(V p,V n,Rng& rng,int samples){
 V sum{},sky{.88f,1.05f,1.35f};
 float a=rng.r(),b=rng.r();
 for(int j=0;j<samples;j++){
  float rot=b+j*.61803399f;
  V d=rng.dir(n,2*(j+a)/samples-1,6.2831853f*(rot-floorf(rot)));
  V rho{1,1,1},o=p;
  for(int depth=0;depth<3;depth++){
   float dist=95;int id=cast<false>(o,d,dist);
   if(id<0){if(d.y>0)sum=sum+rho*sky*(.55f+.6f*d.y);break;}
   auto &t=triangles[id];V normal=t.e.cross(t.f).norm();
   if(d.dot(normal)>0)normal=normal*(-1);
   rho=rho*t.rho;
   o=o+d*dist+normal*.003f;
   V sun=(o.z>-12?V{.075f,1,-.34f}:o.x<2.05f?V{.18f,1,-1.42f}:V{1.26f,1,-.154f}).norm();
   float nl=normal.dot(sun);
   float far=80;
   if(nl>0&&cast<true>(o,sun,far)<0)
    sum=sum+rho*V{6.7f,5.68f,4.11f}*nl;
   if(depth==2||rho.x+rho.y+rho.z<.042f)break;
   d=rng.dir(normal,rng.r()*2-1,rng.r()*6.2831853f);
  }
 }
 return sum*(1.f/samples);
}
const int A=1536;
vector<V> raw(A*A);
uint8_t output[A*A*4];
atomic<int> nextRow{0};
vector<pair<int,int>> rows;
void worker(int samples){
 while(true){
  int row=nextRow++;if(row>=rows.size())break;
  auto [id,y]=rows[row];auto &p=patches[id];
  for(int x=0;x<p.w;x++){
   int idx=int(p.y+y)*A+int(p.x)+x;
   Rng rng{uint32_t(idx)*2654435761u};
   V o=p.origin+(p.b-p.origin)*((x+.5f)/p.w)+(p.c-p.origin)*((y+.5f)/p.h)+p.n*.004f;
   raw[idx]=light(o,p.n,rng,samples);
  }
 }
}
int main(int argc,char**argv){
 unsigned counts[2];if(fread(counts,4,2,stdin)!=2)return 1;
 triangles.resize(counts[0]);patches.resize(counts[1]);
 if(fread(triangles.data(),sizeof(Tri),triangles.size(),stdin)!=triangles.size())return 1;
 if(fread(patches.data(),sizeof(Patch),patches.size(),stdin)!=patches.size())return 1;
 build(0,triangles.size());
 for(int i=0;i<patches.size();i++)for(int y=0;y<patches[i].h;y++)rows.emplace_back(i,y);
 vector<thread> pool;int samples=argc>1?atoi(argv[1]):40;
 for(int i=0;i<8;i++)pool.emplace_back(worker,samples);
 for(auto&t:pool)t.join();
 // Smooth over adjacent texels on the same surface only, preserving dark contacts.
 for(auto&p:patches)for(int y=-1;y<=p.h;y++)for(int x=-1;x<=p.w;x++){
  int dst=(p.y+y)*A+p.x+x;
  int u=clamp(x,0,int(p.w)-1),v=clamp(y,0,int(p.h)-1);
  int src=(p.y+v)*A+p.x+u;
  V sum{};float weight=0;
  for(int j=max(-v,-2);j<=min(int(p.h)-1-v,2);j++)
  for(int i=max(-u,-2);i<=min(int(p.w)-1-u,2);i++){
    V c=raw[src+j*A+i],delta=c-raw[src];
    float w=expf(-.49f*(i*i+j*j))/(1+delta.dot(delta)*(samples>20?2.f:.25f));
    sum=sum+c*w;weight+=w;
  }
  for(int c=0;c<3;c++)output[4*dst+c]=min(255.f,sqrtf(sum[c]/weight)*150.f+.5f);
  output[4*dst+3]=255;
 }
 auto fp=fopen(argc>2?argv[2]:"assets/lighting/surface.bin","wb");
 fwrite(output,1,sizeof(output),fp);fclose(fp);
}
