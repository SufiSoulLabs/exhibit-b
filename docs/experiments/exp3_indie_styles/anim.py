# Six 5 s style samples. python3 anim.py still <name> t,t,.. | python3 anim.py <name>...   Beats: $100 .5, $65 2.76, "a whole year's worth" 3.86
import subprocess
from functools import lru_cache
from stills import *
import stills as six
six.noise=noise=lru_cache(400)(six.noise); six.xx=xx; FPS=30; N=160; B=2.76; Y=3.86
E=lambda t,a,b:(lambda u:u*u*(3-2*u))(min(1,max(0,(t-a)/(b-a))))
def pop(t,a,d=.28,o=.16): u=min(1,max(0,(t-a)/d)); return 0 if u<=0 else 1-(1-u)**3+o*math.sin(u*math.pi)*(1-u)*2
def aff(l,dx=0,dy=0,rot=0,s=1,cx=W/2,cy=H/2):
    M=cv2.getRotationMatrix2D((cx,cy),rot,s); M[:,2]+=(dx,dy); return cv2.warpAffine(l,M,(W,H),flags=cv2.INTER_LINEAR)
@lru_cache(64)
def TX(*a,**k): return text(*a,**k)
@lru_cache(32)
def LD(n,w,flip,rot,x,y): return layer(load(n,w,flip,rot),x,y)
def rnd(*a): return np.random.default_rng(abs(hash(a))%2**32)
def bustpaste(b,l,k=.55): return over(shadow(b,l,k=k),l)
P=lambda pts,s=1:[(x*s,y*s) for x,y in pts]

# 1 ---------------------------------------------------------------- sun print: every frame a fresh print, the sun develops it
@lru_cache(8)
def fern(k):
    im=Image.new('L',(W,H)); d=ImageDraw.Draw(im); sw=[0,2,4,2,0,-2][k%6]
    for bx,by,an,L in((90,560,-70+sw,470),(655,800,-100-sw,360),(40,1250,-62+sw,330)):
        for j in range(60):
            t=j/60; a=math.radians(an+22*t); px,py=bx+L*t*math.cos(a),by+L*t*math.sin(a); ln=L*.2*(1-t)**.8*min(1,.3+t*4)
            for s in(-1,1):
                b=a+s*1.05; ex,ey=px+ln*math.cos(b),py+ln*math.sin(b); d.line((px,py,ex,ey),fill=225,width=2)
                for q in range(2,9): u=q/9; mx,my=px+(ex-px)*u,py+(ey-py)*u; rr=5.5*(1-u)+1.5; d.ellipse((mx-rr,my-rr,mx+rr,my+rr),fill=225)
    return .9*blur(np.asarray(im,np.float32)/255,.9)
@lru_cache(8)
def sheet(k):
    edge=np.minimum.reduce([xx-34,W-34-xx,yy-60,H-60-yy])+60*(noise(60,3+k)-.5)+26*(warp(noise(9,4+k),6,20,5)-.5)
    st=blur(cv2.resize(np.random.default_rng(6+k).random((H,30)).astype(np.float32),(W,H)),1.2)
    return np.clip(edge/7,0,1),.86+.16*st+.12*(noise(140,8+k)-.5)
def cyan(i):
    t=i/FPS; q=i//3; k=q%6; r=rnd('c',q); j=r.normal(0,1.6,4); T=q*3/FPS
    coat,st=sheet(k); tv=aff(LD('ep019_tv.png',470,False,-4,190,215),j[0],j[1],j[2]*.25+1.5*math.sin(T*2)); expo=1-tv[...,3]*(.25+.75*np.clip(lum(tv)*1.5,0,1))
    scr=TX('$100','bod',76,348,500,4) if T<B else TX('$65','bod',100,348,500,4)
    expo=1-(1-expo)*(1-aff(scr,j[0],j[1])*(.9 if T>.45 else 0)); expo*=1-aff(fern(k),j[2],j[3])*E(T,0,1.1)
    if T>=B-.01:
        u=E(T,B,B+.35); n=TX('$65','bod',180,505,1040); expo*=1-aff(n,j[1]*.6,j[2]*.6,0,1.1-.1*u,505,1040)*.97; expo*=1-TX('INTEREST, EXPOSED','mono',25,505,1150)*E(T,Y,Y+.3)
    dev=E(T,-.25,1.0); 
    if B-.1<=T<B+.6: dev*=.35+.65*E(T,B-.1,B+.6)            # the second exposure: the sun comes out
    v=np.clip(expo*st,0,1)*coat; paper=hx('EDE8DA')*(.95+.08*noise(5,2+k)[...,None]); raw=hx('9DA86A')*(1-dev)+hx('0B2C5C')*dev
    b=paper*(1-v[...,None])+raw*(.8+.5*noise(90,7+k)[...,None])*v[...,None]; b*=1+.35*math.exp(-((t-B)/.12)**2)
    return bustpaste(b,LD('mascot_bust.png',330,True,0,30,640))

# 2 ---------------------------------------------------------------- embroidery: the thread pulled out of NO sews the $65
def stitches(m,colf,ang,ln,st,r):
    a=math.radians(ang); c,s=math.cos(a),math.sin(a); D=W+H; J=np.arange(-D//2,D//2,st); out=[]
    j,i=np.meshgrid(J,np.arange(-D//2,D//2,ln),indexing='ij'); i=i+((np.round(j/st)%3)*ln/3); X=c*i-s*j+W/2; Yy=s*i+c*j+H/2
    ok=(X>=0)&(X<W)&(Yy>=0)&(Yy<H); ok[ok]=m[Yy[ok].astype(int),X[ok].astype(int)]>.5
    for x,y in zip(X[ok],Yy[ok]): out.append((x,y,ln*.5+r.normal(0,.7),c,s,np.clip(colf(int(x),int(y))*r.uniform(.9,1.1),0,1.1)))
    return out
def sew(d,S):
    for x,y,e,c,s,col in S:
        nx,ny=-s,c; q=[x-e*c,y-e*s,x+e*c,y+e*s]; f=lambda k,o=0:tuple(int(min(255,v*k+o)) for v in col)
        d.line((q[0]+nx,q[1]+ny,q[2]+nx,q[3]+ny),fill=f(115),width=3); d.line(q,fill=f(225),width=2); d.line((x-e*.4*c-nx*.5,y-e*.4*s-ny*.5,x+e*.4*c-nx*.5,y+e*.4*s-ny*.5),fill=f(225,48),width=1)
@lru_cache(1)
def cloth():
    r=np.random.default_rng(3); V=[]
    for v in range(3):
        n=np.repeat(np.repeat(r.normal(0,5,(H//3+1,W//3+1)),3,0),3,1)[:H,:W]+np.where((xx//3+yy//3)%3==0,6,-4); im=Image.fromarray(np.clip(np.stack([38+n,47+n,74+n],-1),0,255).astype(np.uint8)); d=ImageDraw.Draw(im)
        for x in range(40,W-30,30): d.line((x+v,1132,x+17+v,1132),fill=(214,68,52),width=5); d.line((x-v,70,x+17-v,70),fill=(214,68,52),width=5)
        for x in range(60,W-40,75):
            for a in range(0,360,45): p=math.radians(a+v*5); d.line((x+4*math.cos(p),1180+4*math.sin(p),x+22*math.cos(p),1180+22*math.sin(p)),fill=(233,164,75),width=5)
            d.ellipse((x-5,1175,x+5,1185),fill=(200,60,48))
        S={'sun':stitches(((xx-430)**2+(yy-430)**2<268**2).astype(float),lambda x,y:hx('D9A441'),18+v*2,20,3,r)}
        tv=LD('ep019_tv.png',430,False,3,220,190); pal=np.stack([hx(c) for c in('1E1A1C','7A2A22','C8452F','E9843F','F1DFB8','2C6E73')]); q=((cv2.medianBlur((tv[...,:3]*255).astype(np.uint8),9)[:,:,None]/255.*1.35-pal)**2).sum(-1).argmin(-1); q[blur(tv[...,3],1)<.6]=9
        S['tv']=sum([stitches((q==k).astype(float),lambda x,y,k=k:pal[k],an+v*2,14,3,r) for k,an in enumerate((80,60,-35,40,5,90))],[])
        S['100']=stitches(TX('$100','bod',70,348,472,3,1),lambda x,y:hx('1E1A1C'),70+v*3,11,2.4,r); S['s65']=stitches(TX('$65','bod',90,348,472,3,2),lambda x,y:hx('C22A22'),70+v*3,11,2.4,r)
        S['no']=stitches(TX('NO','bod',50,336,1040,0,2),lambda x,y:hx('F1E4C6'),65+v*2,12,2.6,r); S['int']=stitches(TX('INTEREST','bod',46,545,1040,0,2),lambda x,y:hx('F1E4C6'),65+v*2,12,2.6,r)
        S['65']=stitches(TX('$65','bod',178,518,850,0,3),lambda x,y:hx('D8342C'),62+v*2,24,2.8,r)
        for k,f in(('sun',lambda s:s[1]+s[0]*.02),('tv',lambda s:s[0]+s[1]*.25),('no',lambda s:s[0]),('65',lambda s:s[0]+s[1]*.05),('100',lambda s:s[0]),('s65',lambda s:s[0]),('int',lambda s:s[0])): S[k].sort(key=f)
        d0=ImageDraw.Draw(im); sew(d0,S['int']); V.append([im,S,{'sun':0,'tv':0}])
    return V
def stitch(i):
    q=i//2; t=q*2/FPS; V=cloth(); im,S,done=V[(q//2)%3]; d=ImageDraw.Draw(im)
    for k,a,b in(('sun',-.5,.75),('tv',.05,1.25)):
        if k=='tv' and done['sun']<len(S['sun']): 
            n=len(S['sun']); sew(d,S['sun'][done['sun']:n]) if t>.75 else None; done['sun']=n if t>.75 else done['sun']
        n=int(len(S[k])*min(1,max(0,(t-a)/(b-a)))); 
        if n>done[k]: sew(d,S[k][done[k]:n]); done[k]=n
        if k=='sun' and done['tv']: sew(d,S['tv'][:done['tv']])
    f=im.copy(); d=ImageDraw.Draw(f); lin=lambda a,b:min(1,max(0,(t-a)/(b-a))); u=lin(1.9,3.55); no=S['no'][:len(S['no'])-int(len(S['no'])*u)]; sew(d,no); n65=int(len(S['65'])*u); sew(d,S['65'][:n65])
    sew(d,S['100'][:int(len(S['100'])*lin(.75,1.35))] if t<B else S['s65'])
    b=np.asarray(f,np.float32)/255; b=bustpaste(b,LD('mascot_bust.png',320,True,0,14,530))
    if .0<u<1:      # the live thread and the needle
        x0,y0=(no[-1][0],no[-1][1]) if no else (400,1040); x1,y1=S['65'][max(0,n65-1)][:2]; up=q%2*26; m=Image.new('L',(W,H)); dd=ImageDraw.Draw(m)
        mx,my=(x0+x1)/2+30*math.sin(t*9),max(y0,y1)+14; pt=[((1-s)**2*x0+2*s*(1-s)*mx+s*s*(x1+16),(1-s)**2*y0+2*s*(1-s)*my+s*s*(y1-20-up)) for s in np.linspace(0,1,30)]; dd.line(pt,fill=255,width=4,joint='curve')
        m=np.asarray(m,np.float32)/255; b*=1-.45*np.roll(blur(m,3),7,0)[...,None]; b=ink(b,m,hx('E8463A'))
        nd=Image.new('L',(W,H)); dd=ImageDraw.Draw(nd); dd.polygon([(x1,y1-up),(x1+12,y1-34-up),(x1+92,y1-150-up),(x1+100,y1-146-up),(x1+22,y1-28-up)],fill=255); nm=np.asarray(nd,np.float32)/255; b*=1-.4*np.roll(blur(nm,5),(14,8),(0,1))[...,None]; b=ink(b,nm,hx('E9EDF2'))
    return b

# 3 ---------------------------------------------------------------- shadow puppets: the set eats the coin, the banker's hand has the sticks
HAND=None
def puppet(i):
    global HAND
    q=i//2; t=q*2/FPS; r=rnd('p',q); fl=1+.05*math.sin(t*23)+.05*r.normal(); g=np.exp(-((xx-400)/330)**2-((yy-520)/430)**2); weave=.95+.05*np.sin(xx*1.6)*np.sin(yy*1.6)
    b=(hx('2A0D06')*(1-g[...,None])+hx('FFC36A')*fl*g[...,None])*weave[...,None]*(.9+.2*noise(160,2)[...,None])
    jaw=.35+.65*E(t,.6,1.6) if t<2.5 else 1-1.0*E(t,2.5,2.72)+.95*E(t,2.95,3.2)      # opens for the coin, snaps shut, opens on $65
    lean=5*E(t,1.2,2.4)-3*E(t,2.7,2.95); hop=-26*math.sin(math.pi*min(1,max(0,(t-2.72)/.3))); S=2
    im=Image.new('L',(W*S,H*S)); d=ImageDraw.Draw(im); cut=Image.new('L',(W*S,H*S)); c=ImageDraw.Draw(cut); ex=lambda bb:tuple(v*S for v in bb)
    d.rounded_rectangle(ex((250,300,640,600)),60,fill=255); wob=10*math.sin(t*6)
    for x,y in((350+wob,190),(545+wob,175)): d.line(P([(440,300),(x,y)],S),fill=255,width=12); d.ellipse(ex((x-9,y-9,x+9,y+9)),fill=255)
    for x0 in(290,590): s=-1 if x0<400 else 1; d.line(P([(x0,590),(x0+s*26,668),(x0+s*52,672)],S),fill=255,width=22)
    c.rounded_rectangle(ex((280,335,540,565)),50,fill=255); up=62+(1-jaw)*58
    c.rectangle(ex((278,333,542,333+up-60)),fill=0); c.rectangle(ex((278,567-up+60,542,567)),fill=0)
    for k in range(6):
        x=279+k*44; o=22*(jaw<.5)*0; c.polygon(P([(x,331+up-62),(x+44,331+up-62),(x+22,331+up)],S),fill=0); c.polygon(P([(x,569-up+62),(x+44,569-up+62),(x+22,569-up)],S),fill=0)
    for k in range(3):
        for a in range(0,360,45): p=math.radians(a+t*70*(1 if k%2 else -1)); cx,cy=590+19*math.cos(p),365+k*85+19*math.sin(p); c.ellipse(ex((cx-5,cy-5,cx+5,cy+5)),fill=255)
        c.ellipse(ex((583,358+k*85,597,372+k*85)),fill=255)
    f=lambda z:np.asarray(z.resize((W,H),Image.LANCZOS),np.float32)/255
    tv=f(im)*(1-f(cut)); 
    if t>=3.0: tv=np.clip(tv+aff(TX('$65','bod',92,410,452),0,0,0,.4+.6*pop(t,3.0),410,452),0,1)
    tv=aff(tv,0,hop,lean,1,440,600)
    im=Image.new('L',(W*S,H*S)); e=ImageDraw.Draw(im); w=E(t,-.3,.9); bx=-90*(1-w); by=-8*abs(math.sin(t*11))*(w<1); sh=16*E(t,3.0,3.3)      # the buyer walks in, pays, cowers
    e.ellipse(ex((372+bx,700+by+sh,428+bx,762+by+sh)),fill=255); O=lambda pts:P([(x+bx,y+by+sh) for x,y in pts],S)
    e.polygon(O([(428,722),(446,738),(426,744)]),fill=255); e.polygon(O([(362,706),(438,700),(420,672),(380,676)]),fill=255); e.polygon(O([(385,756),(420,756),(452,900),(352,900)]),fill=255)
    ar=E(t,.9,1.7)*(1-E(t,2.8,3.1)); hx_,hy=490+40*ar,790-120*ar; e.line(O([(405,780),((405+hx_)/2+12,(780+hy)/2+20),(hx_,hy)]),fill=255,width=26)
    sw=12*math.sin(t*11)*(w<1)
    for x0,s in((378,1),(425,-1)): e.line(O([(x0,895),(x0-10+s*sw,985-sh),(x0+16+s*sw,988-sh)]),fill=255,width=24)
    cn=E(t,1.75,2.5); cx,cy=(hx_+bx)*(1-cn)+410*cn,(hy-14)*(1-cn)+450*cn-60*math.sin(cn*math.pi)
    hole=None
    if t<2.62: R=27; e.ellipse(ex((cx-R,cy-R,cx+R,cy+R)),fill=255); hole=TX('$100','bod',20,360,640)
    for x0,y0,x1,y1 in((410+bx,850,470+bx,1300),(hx_+bx,hy+8+sh,600,1300),(610,560+hop,690,1300)): e.line(P([(x0,y0),(x1,y1)],S),fill=255,width=7)
    fig=f(im); 
    if hole is not None: fig=np.clip(fig-aff(hole,cx-360,cy-640),0,1)
    m=np.clip(tv+fig,0,1); m=.8*blur(m,1.3)+.2*blur(m,9)
    if t>3.3:      # the banker
        if HAND is None: HAND=layer(load('hand.png',470,False,-24).convert('RGBA'),452,640)[...,3]
        u=E(t,3.3,4.1); h=blur(aff(HAND,330*(1-u)+5*math.sin(t*4),70*(1-u)+4*math.sin(t*5),0,1),2.5+9*(1-u)); m=np.clip(m+h*.86*(1-m),0,1)
    b=b*(1-.96*m[...,None])+hx('170503')*.5*m[...,None]; b=ink(b,np.clip(1-np.abs(yy-1010)/3,0,1)*.6,hx('1a0703')); b*=np.where(yy>1012,.5,1)[...,None]
    bu=LD('mascot_bust.png',350,True,0,-20,760).copy(); bu[...,:3]*=np.array([1.0,.74,.5],np.float32)*fl*(.35+.75*np.clip((xx-20)/300,0,1))[...,None]; b=over(shadow(b,bu,-10,10,24,.6),bu)
    return ink(b,TX('It only looks free.','bod',40,515,1085)*E(t,Y,Y+.35),hx('FFD694'))

# 4 ---------------------------------------------------------------- Polish poster: the painted set lands on his head
@lru_cache(8)
def brush(k): return warp(cv2.resize(np.random.default_rng(8+k).random((210,24)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC),30,220,4+k)
def polish(i):
    q=i//4; t=q*4/FPS; k=q%4; br=brush(k); tt=i/FPS
    paint=lambda c,a=.16:hx(c)*(1-a/2+a*br+.10*(noise(24,5+k)-.5))[...,None]
    def mask(pts,amp,seed):
        im=Image.new('L',(W,H)); ImageDraw.Draw(im).polygon([(float(x),float(y)) for x,y in pts],fill=255); m=np.clip((blur(warp(np.asarray(im,np.float32)/255,amp,46,seed+k*40),1.6)-.35)*4,0,1)
        return m*np.clip(1.25-np.clip(noise(5,seed+30)-.62,0,1)*3*(m<.99)-(blur(m,9)<.7)*np.clip(br-.55,0,1)*2,0,1)
    b=paint('E3B23C',.2); m=mask([(0,900),(W,840),(W,H),(0,H)],14,2); b=b*(1-m[...,None])+paint('B5341F',.2)*m[...,None]
    land=.55; sq=.05*math.exp(-max(0,tt-land)*7)*math.cos((tt-land)*24) if tt>land else 0
    bl=LD('mascot_bust.png',560,True,0,80,390); bl=aff(bl,0,14*(sq>0)*sq*20,0,1-sq*.4,360,1200) if sq else bl; b=over(shadow(b,bl,20,14,20,.35),bl)
    dy=-780*(1-min(1,max(0,(tt-.2)/(land-.2)))**2) if tt<land else sq*260; T=np.zeros((H,W,3),np.float32); A=np.zeros((H,W),np.float32)
    def sh(pts,c,amp=9,seed=1):
        nonlocal T,A; m=mask(pts,amp,seed); T=T*(1-m[...,None])+paint(c,.2)*m[...,None]; A=np.maximum(A,m)
    ell=lambda cx,cy,rx,ry,n=70:[(cx+rx*math.cos(a),cy+ry*math.sin(a)) for a in np.linspace(0,6.283,n)]
    if dy>-700:
        for p,e in(((300,165),(225,40)),((400,155),(500,28))): w=12*math.sin(t*9)*math.exp(-max(0,t-land)*1.2); sh([p,(p[0]+14,p[1]),(e[0]+8+w,e[1]),(e[0]+w,e[1])],'1C1B22',7,11)
        sh([(120,175),(585,140),(622,545),(140,590)],'1C1B22',12,3); sh([(150,205),(558,172),(590,515),(168,556)],'C9402B',10,4)
        lid=1-max(math.exp(-((t-1.15)/.09)**2),math.exp(-((t-2.62)/.09)**2)); wide=1+.10*E(t,B,B+.15); ry=max(6,135*lid*wide); sh(ell(345,370,170*wide,ry),'F2E6C9',9,5)
        gx=-55*E(t,.75,.95)+100*E(t,1.3,1.6)-45*E(t,2.5,2.75); gy=62*E(t,2.65,2.85)-10
        if lid>.45: sh(ell(362+gx,372+gy*.7,86,min(90,ry)),'2B6F78',8,6); pr=46-14*E(t,B,B+.12); sh(ell(368+gx*1.15,374+gy*.85,pr,min(pr+4,ry)),'141318',6,7); sh(ell(390+gx,348+gy*.8,14,15),'F2E6C9',3,8)
        for a in range(7): x=205+a*47; yb=262-28*math.sin((a+.5)/7*3.14); sh([(x,yb),(x+13,yb),(x+(a-3)*9+8,yb-60*lid-14)],'1C1B22',5,20+a)
        sh(ell(532,300,19,20),'E3B23C',4,12); sh(ell(538,370,19,20),'E3B23C',4,13)
        A2=aff(A,0,dy); T=aff(T,0,dy); b=b*(1-.35*np.roll(blur(A2,16),(16,12),(0,1))[...,None]); b=b*(1-A2[...,None])+T
    if t>=2.45:      # one tear, and it is the bill
        fall=E(tt,B-.12,B+.28)**1.6; y0=500; ln=130*E(t,2.45,B); yb=y0+ln+620*fall; T=T*0; A=A*0; g=1-.0*fall
        if fall<1: sh([(372,yb-ln-10),(388,yb-ln-10),(408,yb-34),(390,yb+4),(368,yb-32)],'2B6F78',5,14); b=b*(1-A[...,None])+T
    def word(s,sz,x,y,rot,st,c,a,z):
        nonlocal b
        if t<a: return
        m=np.clip((blur(warp(TX(s,'pen',sz,x,y,rot,st),7,40,15+k),1)-.3)*3,0,1)*np.clip((x-sz*1.9+sz*3.9*E(t,a,z)-xx)/30,0,1); b=b*(1-m[...,None])+paint(c)*m[...,None]
    if t<B+.14: word('$100',300,360,1050,-3,9,'F2E6C9',.7,1.3); word('$100',300,354,1043,-3,2,'1C1B22',.7,1.3)
    else: word('$65',430,360,1050,-3,12,'F2E6C9',B+.14,B+.3); word('$65',430,352,1040,-3,3,'1C1B22',B+.14,B+.3)
    return b

# 5 ---------------------------------------------------------------- liquid light: the numbers are projected on him
RL=np.random.default_rng(5); CE=[(RL.random()*W,RL.random()*H,RL.gamma(2,15)+6,RL.integers(0,6),RL.random()*6.28,RL.uniform(.4,1.2)) for _ in range(95)]
ST=np.stack([hx(h) for h in('2A0650','D3125F','FF5A1F','FFC22E','1FB5A6','15206E')])
@lru_cache(8)
def big(seed): return cv2.resize(noise(330,seed),(W*2,H*2),interpolation=cv2.INTER_CUBIC)[::2,::2]
def liquid(i):
    t=i/FPS; p=t*1.1; kick=.9*math.exp(-max(0,t-B)*2.4)*(t>=B); RM=lambda n,x,y:cv2.remap(n,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    q1=RM(noise(330,11),xx+90*np.sin(p*.9+yy/300),yy+80*p); q2=RM(noise(330,12),xx-70*p,yy+90*np.cos(p*.8+xx/260)); A=520*(1+kick*.8)
    a=RM(noise(300,13),xx+A*(q1-.5),yy+A*(q2-.5)-60*p); c=RM(noise(420,14),xx+700*(q2-.5)+50*p,yy+600*(a-.5)); a=np.clip((a-.2)/.6,0,1); c=np.clip((c-.2)/.6,0,1)
    v=np.clip(a*1.15+c*.55-.35+.10*math.sin(p*1.3)+kick*.12,0,.999)*5; k=v.astype(int); f=v-k; f=(f*f*(3-2*f))[...,None]; b=ST[k]*(1-f)+ST[k+1 if 0 else np.minimum(k+1,5)]*f
    for cx,cy,R,col,ph,sp in CE:
        cx=cx+26*math.sin(p*sp+ph)+(cx-360)*kick*.25; cy=(cy-34*sp*p+60)%(H+120)-60+(cy-600)*kick*.12; R=R*(1+.12*math.sin(p*2*sp+ph)+.3*kick); q=int(R*1.5+30); x0,x1,y0,y1=max(0,int(cx)-q),min(W,int(cx)+q),max(0,int(cy)-q),min(H,int(cy)+q)
        if x1<=x0 or y1<=y0: continue
        s=(slice(y0,y1),slice(x0,x1)); X,Yy=xx[s],yy[s]; dd=np.hypot(X-cx+88*(q1[s]-.5),Yy-cy+88*(q2[s]-.5))/R; ins=np.clip((1-dd)*R/2,0,1)[...,None]; z=b[s]; z=z*(1-ins*.72)+(ST[col]*(.75+.5*np.clip(dd,0,1)[...,None]**3))*ins*.72
        rim=np.exp(-((dd-1)*R/2.2)**2)[...,None]; z=z*(1-.6*rim)+rim*.12; b[s]=z+(np.exp(-(np.hypot(X-cx+R*.35,Yy-cy+R*.4)/(R*.16))**2)*.5)[...,None]
    b*=np.clip(1.1-np.hypot((xx-360)/560,(yy-600)/820)**2.4,0,1)[...,None]
    tv=aff(LD('ep019_tv.png',330,False,-5,365,250),0,10*math.sin(t*1.7),2*math.sin(t*1.3),1+.12*kick,530,400); L=lum(tv)[...,None]; b=b*(1-tv[...,3:])+tv[...,3:]*(L*1.5*(b*1.25+.18))
    bu=LD('mascot_bust.png',500,True,0,-20,430); L=np.clip(lum(bu)*1.35,0,1.2)[...,None]; pj=blur(RM(b,xx-90,yy-60),3)*1.5+.12; b=shadow(b,bu,20,10,30,.6); b=b*(1-bu[...,3:])+bu[...,3:]*(L*pj*.75+bu[...,:3]*.25)
    def melt(s,sz,k,al):
        nonlocal b; amp=16+260*k; m=RM(TX(s,'bod',sz,466,985,0,4),xx+16*np.sin(yy/38+t*3)+(20+amp*2*k)*(q1-.5)*2,yy+20*np.sin(xx/75+t*2.2)+amp*2*k*(q2-.5)); m=m*al; b=b*(1-.7*blur(m,14)[...,None]); b=ink(b,m,hx('FFF1C9'))
    o=E(t,2.35,B); 
    if t<B: melt('$100',160,(1-E(t,.1,.6))*.7+o,E(t,.1,.5)*(1-o*.6))
    else: melt('$65',235,1-E(t,B,B+.45),.4+.6*E(t,B,B+.3))
    return b

# 6 ---------------------------------------------------------------- scratched film: drawn with a pin, frame by frame
@lru_cache(1)
def tvc():
    tv=LD('ep019_tv.png',400,False,4,265,170); g=(np.clip(lum(tv)*tv[...,3],0,1)*255).astype(np.uint8); ed=cv2.Canny(cv2.GaussianBlur(g,(0,0),2.4),18,46)|cv2.Canny((tv[...,3]*255).astype(np.uint8),50,150)
    return [c[::9,0].astype(np.float32) for c in sorted((c for c in cv2.findContours(ed,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0] if len(c)>=40),key=lambda c:c[:,0,0].min())]
@lru_cache(4)
def num(s,sz,x,y):
    n=(TX(s,'bod',sz,x,y)*255).astype(np.uint8); runs=[]
    for yy_ in range(int(y-sz*.6),int(y+sz*.6),7):
        on=np.flatnonzero(np.diff(np.r_[0,(n[yy_]>128).astype(int),0])); runs+=[(yy_,a,b) for a,b in zip(on[::2],on[1::2])]
    return [c[::max(3,int(sz/16)),0].astype(np.float32) for c in cv2.findContours(n,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0]],runs
def scratch(i):
    q=i//2; t=q*2/FPS; r=rnd('s',q); hit=B<=t<B+.14; L=np.zeros((H,W),np.uint8); dye=np.zeros((H,W,3),np.float32); g=q//2
    def blob(cx,cy,rx,ry,c,s,al=1):
        w=noise(90,s+g%5*7); m=np.clip((1-np.hypot((xx-cx-r.normal(0,5))/rx,(yy-cy-r.normal(0,5))/ry)+(warp(w,40,90,s+g%5)-.5)*1.1)*3,0,1)*al; dye[...]=dye*(1-m[...,None])+hx(c)*m[...,None]*(.7+.6*noise(40,s+3)[...,None])
    blob(470,390,250*(.6+.4*E(t,.1,.7)),220,'D8202C',21,E(t,.1,.5)); blob(170,250,120,110,'1C6E8C',23,1 if g%4 else 0)
    if t>=B: blob(430,980,300+40*r.random(),150,'E9A51E',22)
    pl=lambda p,w,close=False:cv2.polylines(L,[np.int32(p*8)],close,255,w,cv2.LINE_AA,3); C=tvc(); tot=sum(map(len,C)); vis=tot*E(t,-.15,.55); jy=-14*abs(math.sin((t-B)*14))*math.exp(-(t-B)*3) if t>=B else 0
    for k in range(3):
        a=0
        for c in C:
            n=int(min(len(c),max(0,vis-a))); a+=len(c)
            if n>2: pl(c[:n]+r.normal(0,1.4+k*.8,(n,2))+[0,jy],1+int(k==0))
    def numeral(s,sz,x,y,u,w=2):
        cs,runs=num(s,sz,x,y)
        for c in cs: pl(c+r.normal(0,1.3 if sz>100 else .8,c.shape),w,True)
        for y_,a,b in runs[:int(len(runs)*u)]: cv2.line(L,(int(a+r.normal(0,3)),int(y_+r.normal(0,2)+4)),(int(b+r.normal(0,4)),int(y_+r.normal(0,2)-4)),255,2,cv2.LINE_AA)
    if t<B and t>.45: numeral('$100',68,395,452,1,1)
    if t>=B: numeral('$65',74,395,452,1,1); numeral('$65',178,500,1010,E(t,B,B+.5))
    pw=.55+.45*abs(math.sin(t*7))+(.8 if t>=B else 0)*math.exp(-max(0,t-B)*2)
    for k in range(26): a=k/26*6.283+r.normal(0,.03); z=200+r.random()*60*pw; cv2.line(L,(int(200+150*math.cos(a)),int(690+200*math.sin(a))),(int(200+z*math.cos(a)),int(690+(z+60)*math.sin(a))),255,int(r.integers(1,4)),cv2.LINE_AA)
    if t>=Y:   # the year, as a tally
        for k in range(int(12*E(t,Y,Y+.9)+.01)): x=378+k*22+(k//5)*8; cv2.line(L,(int(x+r.normal(0,2)),1108),(int(x+r.normal(0,3)-4),1150),255,3,cv2.LINE_AA)
    for _ in range(9): x=r.random()*W; cv2.line(L,(int(x),0),(int(x+r.normal(0,8)),H),int(r.integers(50,140)),1,cv2.LINE_AA)
    for _ in range(160): x,y=r.random()*W,r.random()*H; cv2.line(L,(int(x),int(y)),(int(x+r.normal(0,7)),int(y+r.normal(0,12))),200,1,cv2.LINE_AA)
    b=hx('08070a')*np.ones((H,W,3),np.float32)+.05*noise(200,3)[...,None]*hx('5a4a3a')+dye*.8; l=L.astype(np.float32)/255; b=ink(b,l,hx('F6F0DC')); b+=blur(l,5)[...,None]*hx('ff7a3a')*.25
    if hit: b=hx('F6EBD0')-b*.8
    bu=LD('mascot_bust.png',340,True,0,20,500); b=b*(1-(.75 if not hit else .3)*blur(bu[...,3],14)[...,None]); b=over(b,bu)
    m=Image.new('L',(W,H)); d=ImageDraw.Draw(m); o=int(r.normal(0,3))
    for y in range(-20+o,H,118): d.rounded_rectangle((10,y,40,y+46),8,fill=255); d.rounded_rectangle((W-40,y,W-10,y+46),8,fill=255)
    return aff(ink(b,np.asarray(m,np.float32)/255,hx('F3E9D2')),r.normal(0,1.2),r.normal(0,1.8),r.normal(0,.12),1.012)

A=dict(cyan=cyan,stitch=stitch,puppet=puppet,polish=polish,liquid=liquid,scratch=scratch)
def frame(n,i):
    b=np.asarray(A[n](i),np.float32); t=i/FPS; z=1+.03*E(t,0,5.3)+.012*math.exp(-max(0,t-B)*9)*(t>=B)
    b=cv2.warpAffine(b,cv2.getRotationMatrix2D((360,620),0,z),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    return (np.clip(b+np.random.default_rng(i//2).normal(0,.012,(H,W,1)),0,1)*255).astype(np.uint8)
def movie(n):
    cv2.setNumThreads(1); p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {FPS} -i - -i audio.wav -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -vf scale=1080:1920:flags=lanczos,format=yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart {n}.mp4',shell=True,stdin=subprocess.PIPE)
    for i in range(N): p.stdin.write(frame(n,i).tobytes())
    p.stdin.close(); p.wait()
def strip(a):
    n,ts=a; cv2.setNumThreads(1); fr=[int(round(float(t)*FPS)) for t in ts.split(',')]; out=[]
    if n=='stitch': 
        for i in range(max(fr)+1):
            f=frame(n,i) if i in fr or i%2==0 else None
            if i in fr: out.append(f)
    else: out=[frame(n,i) for i in fr]
    Image.fromarray(np.hstack([cv2.resize(f,(270,480),interpolation=cv2.INTER_AREA) for f in out])).save(f'st_{n}.png')
if __name__=='__main__':
    if sys.argv[1]=='still':
        ns=sys.argv[3:] or list(A)
        with ProcessPoolExecutor(4) as ex: list(ex.map(strip,[(n,sys.argv[2]) for n in ns]))
    else:
        with ProcessPoolExecutor(4) as ex: list(ex.map(movie,sys.argv[1:] if sys.argv[1]!='all' else list(A)))
