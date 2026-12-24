import math,random,sys
OUT=sys.argv[1];INK="#120c18"
PAL={"fashion-show":("#ffa7ca","#ed216d","#5a0a3a"),"game-show":("#6ff3ff","#1b7cff","#062a72"),"squid-game":("#8affd6","#00b386","#04473d"),"yuvaans-got-latent":("#e9a8ff","#9a3df5","#350c5c"),"mr-ms-yuvaan":("#ffeeb0","#e2a52f","#6b3d0c"),"rap-battle-cypher":("#ffb27a","#f5333a","#5e0a1e"),"singing":("#bfe4ff","#5b74ff","#1c1f6e"),"dance":("#fff08a","#ff9418","#7a3006")}
h=lambda c:[int(c[i:i+2],16) for i in(1,3,5)]
def mix(a,b,t):
    a,b=h(a),h(b);return "#%02x%02x%02x"%tuple(round(x+(y-x)*t) for x,y in zip(a,b))
LX,LY=-.55,-.83
def draw(name,seed):
    acc,gem,base=PAL[name];r=random.Random(seed)
    stops=[mix(base,"#07040d",.35),base,mix(base,gem,.55),gem,mix(gem,acc,.55),acc,mix(acc,"#ffffff",.6)]
    def tone(v):
        v=max(0,min(1,v))*(len(stops)-1);i=min(int(v),len(stops)-2);return mix(stops[i],stops[i+1],round((v-i)*2)/2)
    pg=lambda p:" ".join(f"{x:.1f},{y:.1f}" for x,y in p)
    def fill(p,c,s=1.2,sc=None):return f'<polygon points="{pg(p)}" fill="{c}" stroke="{sc or c}" stroke-width="{s}"/>'
    def shard(bx,by,a,L,w,dim=0):
        dx,dy=math.cos(a),math.sin(a);nx,ny=-dy,dx
        q=lambda u,v:(bx+dx*L*u+nx*w*v,by+dy*L*u+ny*w*v)
        sl,sr=r.uniform(.56,.72),r.uniform(.62,.8);tp=r.uniform(-.3,.3);k1,k2=r.uniform(-.42,-.2),r.uniform(.22,.45)
        A,B=q(0,-1),q(0,1);C,D=q(sl,-1),q(sr,1);T=q(1,tp);M,N=q(0,k1),q(0,k2);P,Q=q(sl+.1,k1),q(sr+.04,k2)
        lit=lambda v:.5+.36*(nx*v*LX+ny*v*LY)+.12*(dx*LX+dy*LY)-dim
        o=fill([A,C,P,M],tone(lit(-1)))+fill([M,P,Q,N],tone(lit(-.1)+.08))+fill([N,Q,D,B],tone(lit(1)))+fill([C,T,P],tone(lit(-1)+.24))+fill([P,T,Q],tone(lit(0)+.34))+fill([Q,T,D],tone(lit(1)-.1))
        v0=-.86 if lit(-1)>lit(1) else .56
        o+=f'<polygon points="{pg([q(.12,v0),q(sl*.86,v0),q(sl*.8,v0+.2),q(.2,v0+.2)])}" fill="#fff" opacity="{.62-dim*1.6:.2f}"/>'
        o+=f'<polygon points="{pg([A,C,T,D,B])}" fill="none" stroke="{INK}" stroke-width="5.5"/>'
        return o
    W,H,M=460,520,90
    oct_=lambda i,c:[(i+c,i),(W-i-c,i),(W-i,i+c),(W-i,H-i-c),(W-i-c,H-i),(i+c,H-i),(i,H-i-c),(i,i+c)]
    win=oct_(38,40)
    def along(poly,t):
        seg=[math.dist(poly[i],poly[(i+1)%8]) for i in range(8)];s=t%1*sum(seg)
        for i,l in enumerate(seg):
            if s<=l:
                a,b=poly[i],poly[(i+1)%8];return a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l
            s-=l
        return poly[0]
    o="";mid=oct_(26,44);cx,cy=W/2,H/2
    def corner(x,y):return min(1,abs((x-cx)/(W/2))*abs((y-cy)/(H/2))*1.25)
    back=[]
    for i in range(26):
        x,y=along(mid,(i+r.uniform(-.3,.3))/26);a=math.atan2((y-cy)*.95,x-cx)+r.uniform(-.3,.3);c=corner(x,y)
        back.append((c,shard(x-math.cos(a)*16,y-math.sin(a)*16,a,46+88*c**1.4+r.uniform(0,20),17+13*c+r.uniform(0,6),.16)))
    for _,s in sorted(back,key=lambda k:r.random()):o+=s
    front=[]
    for i in range(22):
        x,y=along(mid,(i+.5+r.uniform(-.3,.3))/22);a=math.atan2(y-cy,x-cx)+r.uniform(-.5,.5);c=corner(x,y)
        front.append(shard(x-math.cos(a)*12,y-math.sin(a)*12,a,34+48*c+r.uniform(0,16),14+8*c+r.uniform(0,6),0))
    r.shuffle(front);o+="".join(front)
    n=30;ou=[];inn=[]
    for i in range(n):
        ou.append(tuple(v+r.uniform(-5,5) for v in along(oct_(13,42),i/n)));inn.append(along(win,(i+.5)/n))
    for k in range(8):
        j=min(range(n),key=lambda i:math.dist(inn[i],win[k]));inn[j]=win[k]
    for i in range(n):
        a,b=ou[i],ou[(i+1)%n];c,d=inn[i],inn[i-1]
        for t in([a,b,c],[a,c,d]):
            mx=sum(p[0] for p in t)/3-cx;my=sum(p[1] for p in t)/3-cy;l=math.hypot(mx,my)
            o+=fill(t,tone(.55+.3*(mx/l*LX+my/l*LY)+r.uniform(-.2,.24)),1.6,mix(gem,INK,.45))
    o+=f'<polygon points="{pg(ou)}" fill="none" stroke="{INK}" stroke-width="5"/>'
    cut=f'<mask id="m"><rect x="-90" y="-90" width="640" height="700" fill="#fff"/><polygon points="{pg(win)}" fill="#000"/></mask>'
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-90 -90 640 700" width="640" height="700"><defs>{cut}</defs><g mask="url(#m)" stroke-linejoin="round">{o}</g><polygon points="{pg(win)}" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/><polygon points="{pg(oct_(43,38))}" fill="none" stroke="{acc}" stroke-width="2.5" opacity=".85"/></svg>'
    open(f"{OUT}/{name}.svg","w").write(s)
for i,k in enumerate(PAL):draw(k,20+i)
