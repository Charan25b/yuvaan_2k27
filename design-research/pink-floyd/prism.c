// Ray-traced equilateral glass prism with chamfered edges, studio softboxes, per-channel IOR.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V;
static V v(float x,float y,float z){V a={x,y,z};return a;}static V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V nrm(V a){return mul(a,1/sqrtf(dot(a,a)));}
static V cr(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
#define NP 14
V N[NP];float D[NP];int np=0;const float R=0.57735f,DEP=.27f;
void pl(V n,float d){N[np]=nrm(n);D[np++]=d;}
void build(){V s[3]={v(-.8660254f,.5f,0),v(.8660254f,.5f,0),v(0,-1,0)};float r=R*.5f;for(int i=0;i<3;i++)pl(s[i],r);pl(v(0,0,1),DEP);pl(v(0,0,-1),DEP);
 for(int i=0;i<3;i++){V n=nrm(add(s[i],s[(i+1)%3]));pl(n,R-.016f);}
 for(int i=0;i<3;i++)for(int k=-1;k<=1;k+=2){V n=nrm(add(s[i],v(0,0,k)));pl(n,(r+DEP)*.70710678f-.0085f);}}
static float box(V d,V c,V up,float w,float h,float soft){c=nrm(c);float t=dot(d,c);if(t<=0)return 0;V r=nrm(cr(up,c)),u=cr(c,r);float a=fabsf(dot(d,r)/t),b=fabsf(dot(d,u)/t);float p=1-fminf(1,fmaxf(0,(a-w)/soft)),q=1-fminf(1,fmaxf(0,(b-h)/soft));return p*p*(3-2*p)*q*q*(3-2*q);}
static float env(V d,int c){float e=.0035f;V Y=v(0,1,0);
 e+=3.4f*box(d,v(-1,.35f,.55f),Y,.16f,.9f,.12f);      // tall strip, left front
 e+=3.2f*box(d,v(1,.75f,.35f),Y,.10f,.7f,.10f);       // strip, right
 e+=1.5f*box(d,v(-.35f,.5f,-1),Y,.05f,.8f,.22f);       // edge light behind
 e+=.9f*box(d,v(.1f,1,.15f),v(0,0,1),.7f,.22f,.25f);  // overhead
 e+=.16f*box(d,v(-.5f,.35f,1),Y,.5f,.35f,.5f);         // weak fill for the front sheen
 // spill from the spectrum, low right
 V q=nrm(v(1,-.32f,-.05f));float t=dot(d,q);if(t>.3f){float y=d.y/t+.33f,z=fabsf(d.z/t);if(z<.75f&&fabsf(y)<.42f){float h=(.42f-y)/.84f;float k[3]={fmaxf(0,1-fabsf(h-.12f)/.30f)+.35f*fmaxf(0,1-fabsf(h-.95f)/.14f),fmaxf(0,1-fabsf(h-.46f)/.27f),fmaxf(0,1-fabsf(h-.80f)/.28f)};e+=1.5f*k[c]*(1-z/.75f)*fminf(1,(.42f-fabsf(y))*8);}}
 return e;}
static inline float rnd(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return (*s>>8)/16777216.f;}
static float fres(float ci,float n1,float n2,float*ct){float s=n1/n2*sqrtf(fmaxf(0,1-ci*ci));if(s>=1)return 1;*ct=sqrtf(1-s*s);float a=(n1*ci-n2**ct)/(n1*ci+n2**ct),b=(n1**ct-n2*ci)/(n1**ct+n2*ci);return .5f*(a*a+b*b);}
int main(int ac,char**av){int W=atoi(av[1]),H=W,spp=atoi(av[2]);build();float ior[3]={1.500f,1.522f,1.550f};
 float yaw=atof(av[3]),pit=atof(av[4]);V cam=mul(v(sinf(yaw)*cosf(pit),sinf(pit),cosf(yaw)*cosf(pit)),4.6f);V f=nrm(mul(cam,-1)),rt=nrm(cr(f,v(0,1,0))),up=cr(rt,f);float fov=.166f;V tgt=v(0,.06f,0);cam=add(cam,tgt);
 V pts[5]={v(0,R,0),v(-.5f,-R/2,0),v(.5f,-R/2,0),v(-.25f,R/4,0),v(.25f,R/4,0)};const char*nm[5]={"apex","left","right","entry","exit"};
 for(int i=0;i<5;i++){V p=add(pts[i],mul(cam,-1));float t=dot(p,f);printf("%s %.4f %.4f\n",nm[i],.5+dot(p,rt)/t/fov/2,.5-dot(p,up)/t/fov/2);}
 float*im=calloc(W*H*4,4);
#pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){unsigned sd=(y*7919+x*104729+17)*2654435761u|1;float acc[3]={0},cov=0;for(int s=0;s<spp;s++){float wl=(rnd(&sd)-.5f)*.026f;float px=((x+rnd(&sd))/W*2-1)*fov,py=(1-(y+rnd(&sd))/H*2)*fov;V d0=nrm(add(f,add(mul(rt,px),mul(up,py))));
  float tn=-1e9,tf=1e9;int in=-1;for(int i=0;i<np;i++){float dn=dot(d0,N[i]),h=D[i]-dot(cam,N[i]);if(fabsf(dn)<1e-7f){if(h<0)tf=-1e9;continue;}float t=h/dn;if(dn<0){if(t>tn){tn=t;in=i;}}else if(t<tf)tf=t;}
  if(tn>=tf||in<0)continue;cov+=1;V p0=add(cam,mul(d0,tn));V n=N[in];float ci=-dot(d0,n);
  for(int c=0;c<3;c++){float ct,F=fres(ci,1,(ior[c]+wl),&ct);acc[c]+=F*env(add(d0,mul(n,2*ci)),c);float th=1-F;float e=1/(ior[c]+wl);V d=nrm(add(mul(d0,e),mul(n,e*ci-ct)));V p=p0;
   for(int b=0;b<14;b++){float tm=1e9;int k=-1;for(int i=0;i<np;i++){float dn=dot(d,N[i]);if(dn>1e-6f){float t=(D[i]-dot(p,N[i]))/dn;if(t<tm){tm=t;k=i;}}}if(k<0)break;tm=fmaxf(tm,0);p=add(p,mul(d,tm));th*=expf(-tm*(c==1?.10f:.16f));float c1=dot(d,N[k]),c2=0,G=fres(c1,(ior[c]+wl),1,&c2);V rd=add(d,mul(N[k],-2*c1));
     if(G<1){V o=nrm(add(mul(d,(ior[c]+wl)),mul(N[k],c2-(ior[c]+wl)*c1)));acc[c]+=th*(1-G)*env(o,c);}
     th*=G;if(th<.002f)break;d=rd;}}}
  for(int c=0;c<3;c++)im[(y*W+x)*4+c]=acc[c]/spp;im[(y*W+x)*4+3]=cov/spp;}
 FILE*o=fopen(av[5],"wb");fprintf(o,"P6 %d %d 255\n",W,H);unsigned q=1;for(int i=0;i<W*H;i++)for(int c=0;c<3;c++){float a=im[i*4+c]*1.15f;a=a*(2.51f*a+.03f)/(a*(2.43f*a+.59f)+.14f);a=powf(fminf(1,fmaxf(0,a)),1/2.2f)*255+rnd(&q);fputc(a>255?255:(int)a,o);}fclose(o);}
