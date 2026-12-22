import numpy as np, cv2, sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from concurrent.futures import ProcessPoolExecutor
R='/home/user/exhibit-b/'; W,H=720,1280; F=R+'node_modules/@fontsource/'
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def font(n,s): return ImageFont.truetype({'bod':F+'bodoni-moda/files/bodoni-moda-latin-700-normal.woff','pen':F+'nanum-pen-script/files/nanum-pen-script-latin-400-normal.woff','rb':F+'reenie-beanie/files/reenie-beanie-latin-400-normal.woff','mono':F+'ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff'}[n],s)
def hx(h): return np.array([int(h[i:i+2],16) for i in (0,2,4)],np.float32)/255
def noise(sc,seed,oct=4):
    r=np.random.default_rng(seed); o=np.zeros((H,W),np.float32); a=1;t=0
    for k in range(oct):
        s=max(2,sc/2**k); g=r.random((int(H/s)+4,int(W/s)+4)).astype(np.float32)
        o+=a*cv2.resize(g,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC)[:H,:W]; t+=a; a*=.5
    return o/t
def load(n,w,flip=False,rot=0):
    i=Image.open(R+'assets/props/'+n).convert('RGBA'); i=i.crop(i.getchannel('A').point(lambda v:255*(v>20)).getbbox())
    if flip: i=i.transpose(Image.FLIP_LEFT_RIGHT)
    i=i.resize((w,int(i.height*w/i.width)),Image.LANCZOS)
    return i.rotate(rot,expand=True,resample=Image.BICUBIC) if rot else i
def layer(i,x,y):   # RGBA float, full frame
    c=Image.new('RGBA',(W,H)); c.paste(i,(int(x),int(y))); return np.asarray(c,np.float32)/255
def text(s,f,size,x,y,rot=0,stroke=0,anchor='mm'):
    m=Image.new('L',(W,H)); ImageDraw.Draw(m).text((x,y),s,font=font(f,size),fill=255,anchor=anchor,stroke_width=stroke)
    if rot: m=m.rotate(rot,center=(x,y),resample=Image.BICUBIC)
    return np.asarray(m,np.float32)/255
def over(b,l,k=1): a=l[...,3:]*k; return b*(1-a)+l[...,:3]*a
def ink(b,m,c): return b*(1-m[...,None])+np.asarray(c,np.float32)*m[...,None]
def blur(m,s): return cv2.GaussianBlur(m,(0,0),s)
def shadow(b,l,dx=14,dy=18,s=16,k=.55): return b*(1-k*np.roll(blur(l[...,3],s),(dy,dx),(0,1))[...,None])
def warp(m,amp,sc,seed): return cv2.remap(m,xx+amp*(noise(sc,seed)-.5)*2,yy+amp*(noise(sc,seed+9)-.5)*2,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def lum(l): return l[...,:3]@np.array([.3,.59,.11],np.float32)
def save(b,n):
    b=b+np.random.default_rng(1).normal(0,.012,(H,W,1)); Image.fromarray((np.clip(b,0,1)*255).astype(np.uint8)).save(n+'.png')

def cyan():
    paper=hx('EDE8DA')*(.95+.08*noise(5,2)[...,None]); edge=np.minimum.reduce([xx-34,W-34-xx,yy-60,H-60-yy])+60*(noise(60,3)-.5)+26*(warp(noise(9,4),6,20,5)-.5)
    coat=np.clip(edge/7,0,1); streak=cv2.resize(np.random.default_rng(6).random((H,30)).astype(np.float32),(W,H)); streak=blur(streak,1.2)
    expo=np.ones((H,W),np.float32)
    tv=layer(load('ep019_tv.png',470,rot=-4),190,215); expo*=1-tv[...,3]*(.25+.75*np.clip(lum(tv)*1.5,0,1))
    r=np.random.default_rng(4); im=Image.new('L',(W,H)); d=ImageDraw.Draw(im)
    for bx,by,an,L in((655,800,-100,360),(90,560,-70,470)):      # fern photograms
        for k in range(60):
            t=k/60; a=math.radians(an+22*t); px,py=bx+L*t*math.cos(a),by+L*t*math.sin(a); ln=95*(1-t)**.8*min(1,.3+t*4)
            for s in(-1,1):
                b=a+s*1.05; ex,ey=px+ln*math.cos(b),py+ln*math.sin(b); d.line((px,py,ex,ey),fill=225,width=2)
                for q in range(2,9): u=q/9; mx,my=px+(ex-px)*u,py+(ey-py)*u; rr=5.5*(1-u)+1.5; d.ellipse((mx-rr,my-rr,mx+rr,my+rr),fill=225)
            d.ellipse((px-2,py-2,px+2,py+2),fill=235)
    expo*=1-.9*blur(np.asarray(im,np.float32)/255,.9)
    n=text('$65','bod',185,515,1040); expo*=1-n*.97; expo*=1-text('INTEREST, EXPOSED','mono',25,515,1150)
    v=np.clip(expo*(.86+.16*streak+.12*(noise(140,8)-.5)),0,1)*coat
    b=paper*(1-v[...,None])+(hx('0B2C5C')*(.8+.5*noise(90,7)[...,None]))*v[...,None]
    bu=layer(load('mascot_bust.png',330,True),30,640); b=shadow(b,bu); b=over(b,bu); save(b,'cyan')

def stitch():
    r=np.random.default_rng(3); im=Image.new('RGB',(W,H),(27,33,52)); d=ImageDraw.Draw(im)
    for y in range(0,H,3):
        for x in range(0,W,3): v=int(r.normal(0,5))+(6 if (x//3+y//3)%3==0 else -4); d.rectangle((x,y,x+2,y+2),fill=(38+v,47+v,74+v))
    def thread(m,colf,ang,ln=20,st=3.0):
        a=math.radians(ang); c,s=math.cos(a),math.sin(a); D=int(W+H)
        for j in np.arange(-D,D,st):
            off=(int(j/st)%3)*ln/3
            for i in np.arange(-D+off,D,ln):
                x,y=c*i-s*j+W/2,s*i+c*j+H/2
                if not(0<=x<W and 0<=y<H) or m[int(y),int(x)]<.5: continue
                e=ln*.5+r.normal(0,.7); q=[(x+t*e*c,y+t*e*s) for t in(-1,1)]; col=colf(int(x),int(y))*r.uniform(.9,1.1)
                nx,ny=-s*1.0,c*1.0
                d.line((q[0][0]+nx,q[0][1]+ny,q[1][0]+nx,q[1][1]+ny),fill=tuple(int(v) for v in np.clip(col*115,0,255)),width=3)
                d.line(q,fill=tuple(int(v) for v in np.clip(col*225,0,255)),width=2)
                d.line((x-e*.4*c-nx*.5,y-e*.4*s-ny*.5,x+e*.4*c-nx*.5,y+e*.4*s-ny*.5),fill=tuple(int(v) for v in np.clip(col*225+48,0,255)),width=1)
    thread(((xx-430)**2+(yy-430)**2<268**2).astype(float),lambda x,y:hx('D9A441'),18)
    tv=layer(load('ep019_tv.png',430,rot=3),220,190); pal=np.stack([hx(c) for c in('1E1A1C','7A2A22','C8452F','E9843F','F1DFB8','2C6E73')])
    sm=cv2.medianBlur((tv[...,:3]*255).astype(np.uint8),9)/255.; q=((sm[:,:,None]*1.35-pal)**2).sum(-1).argmin(-1)
    for k,an in enumerate((80,60,-35,40,5,90)): thread(((q==k)&(tv[...,3]>.6)).astype(float),lambda x,y,k=k:pal[k],an,14)
    thread(text('$65','bod',190,530,850,stroke=3),lambda x,y:hx('D8342C'),62,24,2.8); thread(text('NO INTEREST','bod',58,500,1040,stroke=2),lambda x,y:hx('F1E4C6'),65,12,2.6)
    for a in range(0,360,12):   # running-stitch border flowers
        pass
    for x in range(40,W-30,30): d.line((x,1132,x+17,1132),fill=(214,68,52),width=5); d.line((x,70,x+17,70),fill=(214,68,52),width=5)
    for x in range(60,W-40,75):
        for a in range(0,360,45): p=math.radians(a); d.line((x+4*math.cos(p),1180+4*math.sin(p),x+22*math.cos(p),1180+22*math.sin(p)),fill=(233,164,75),width=5)
        d.ellipse((x-5,1175,x+5,1185),fill=(200,60,48))
    b=np.asarray(im,np.float32)/255; bu=layer(load('mascot_bust.png',320,True),14,530); b=shadow(b,bu); b=over(b,bu)
    # one loose red thread round his neck to the dollar sign
    m=Image.new('L',(W,H)); p=[(255+t*110,905+70*math.sin(t*5)-t*20) for t in np.linspace(0,1,40)]; ImageDraw.Draw(m).line(p,fill=255,width=5,joint='curve')
    m=np.asarray(m,np.float32)/255; b=ink(b*(1-.4*np.roll(blur(m,3),6,0)[...,None]),m,hx('D8342C')); save(b,'stitch')

def puppet():
    g=np.exp(-((xx-400)/330)**2-((yy-520)/430)**2); weave=.95+.05*np.sin(xx*1.6)*np.sin(yy*1.6)
    b=(hx('2A0D06')*(1-g[...,None])+hx('FFC36A')*g[...,None])*weave[...,None]*(.9+.2*noise(160,2)[...,None])
    s=4; im=Image.new('L',(W*2,H*2)); d=ImageDraw.Draw(im); P=lambda pts:[(x*2,y*2) for x,y in pts]; cut=Image.new('L',(W*2,H*2)); c=ImageDraw.Draw(cut)
    d.rounded_rectangle((250*2,300*2,640*2,600*2),60,fill=255); d.line(P([(430,300),(350,190)]),fill=255,width=12); d.line(P([(450,300),(545,175)]),fill=255,width=12)
    for x,y in((350,190),(545,175)): d.ellipse(((x-9)*2,(y-9)*2,(x+9)*2,(y+9)*2),fill=255)
    for x0 in(290,590): d.line(P([(x0,590),(x0+(-26 if x0<400 else 26),668),(x0+(-52 if x0<400 else 52),672)]),fill=255,width=22)   # legs
    # screen is a mouth with teeth, side pierced like leather puppets
    c.rounded_rectangle((280*2,335*2,540*2,565*2),50,fill=255)
    for i in range(6):
        x=284+i*43; c.polygon(P([(x,333),(x+42,333),(x+21,395)]),fill=0); c.polygon(P([(x,567),(x+42,567),(x+21,505)]),fill=0)
    for k in range(3): 
        for a in range(0,360,45): p=math.radians(a); cx,cy=590+19*math.cos(p),365+k*85+19*math.sin(p); c.ellipse(((cx-5)*2,(cy-5)*2,(cx+5)*2,(cy+5)*2),fill=255)
        c.ellipse((583*2,(358+k*85)*2,597*2,(372+k*85)*2),fill=255)
    d2=Image.new('L',(W*2,H*2)); e=ImageDraw.Draw(d2)   # buyer puppet, offering a coin
    e.ellipse((372*2,700*2,428*2,762*2),fill=255); e.polygon(P([(428,722),(446,738),(426,744)]),fill=255); e.polygon(P([(362,706),(438,700),(420,672),(380,676)]),fill=255); e.polygon(P([(385,756),(420,756),(452,900),(352,900)]),fill=255)
    e.line(P([(405,780),(470,745),(520,680)]),fill=255,width=26); e.line(P([(378,895),(368,985),(392,988)]),fill=255,width=24); e.line(P([(425,895),(440,985),(464,988)]),fill=255,width=24)
    e.ellipse((512*2,630*2,560*2,678*2),fill=255)
    for x0,y0,x1,y1 in((410,850,470,1280),(520,690,600,1280),(610,560,690,1280)): e.line(P([(x0,y0),(x1,y1)]),fill=255,width=7)
    c.rectangle((534*2,640*2,538*2,668*2),fill=255); 
    for i in range(5): c.ellipse(((388+i*11)*2,850*2,(393+i*11)*2,860*2),fill=255)
    f=lambda i:np.asarray(i.resize((W,H),Image.LANCZOS),np.float32)/255
    m=np.clip(f(im)+f(d2),0,1)*(1-f(cut)); num=text('$65','bod',92,410,452); m=np.clip(m+num,0,1)
    m=.8*blur(m,1.3)+.2*blur(m,9); b=b*(1-.96*m[...,None])+hx('170503')*.5*m[...,None]
    b=ink(b,np.clip(1-np.abs(yy-1010)/3,0,1)*.6,hx('1a0703'))
    b*=np.where(yy>1012,.5,1)[...,None]
    bu=layer(load('mascot_bust.png',350,True),-20,760); bu[...,:3]*=np.array([1.0,.74,.5])*(.35+.75*np.clip((xx-20)/300,0,1))[...,None]; b=shadow(b,bu,-10,10,24,.6); b=over(b,bu)
    cap=text('It only looks free.','bod',42,528,1085); b=ink(b,cap,hx('FFD694')); save(b,'puppet')

def polish():
    n=noise(260,3); br=cv2.resize(np.random.default_rng(8).random((210,24)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); br=warp(br,30,220,4)
    paint=lambda c,k=.16:hx(c)*(1-k/2+k*br+.10*(noise(24,5)-.5))[...,None]
    b=paint('E3B23C',.2); 
    def shape(pts,c,b,amp=9,seed=1,k=.2):
        im=Image.new('L',(W,H)); ImageDraw.Draw(im).polygon(pts,fill=255); m=np.clip((blur(warp(np.asarray(im,np.float32)/255,amp,46,seed),1.6)-.35)*4,0,1)
        dry=np.clip(1.25-np.clip(noise(5,seed+30)-.62,0,1)*3*(m<.99)-(blur(m,9)<.7)*np.clip(br-.55,0,1)*2,0,1); m=m*np.clip(dry,0,1); return b*(1-m[...,None])+paint(c,k)*m[...,None]
    ell=lambda cx,cy,rx,ry,n=70:[(cx+rx*math.cos(t),cy+ry*math.sin(t)) for t in np.linspace(0,6.283,n)]
    b=shape([(0,900),(W,840),(W,H),(0,H)],'B5341F',b,14,2)
    bu=load('mascot_bust.png',560,True); bl=layer(bu,80,390); b=shadow(b,bl,20,14,20,.35); b=over(b,bl)
    # his head is replaced by the set: a painted TV with one eye for a screen
    b=shape([(120,175),(585,140),(622,545),(140,590)],'1C1B22',b,12,3); b=shape([(150,205),(558,172),(590,515),(168,556)],'C9402B',b,10,4)
    b=shape(ell(345,370,170,135),'F2E6C9',b,9,5); b=shape(ell(362,372,86,90),'2B6F78',b,8,6); b=shape(ell(368,374,46,50),'141318',b,6,7); b=shape(ell(392,346,14,15),'F2E6C9',b,3,8)
    for i in range(7): x=205+i*47; b=shape([(x,262-28*math.sin((i+.5)/7*3.14)),(x+13,262-28*math.sin((i+.5)/7*3.14)),(x+(i-3)*9+8,188)],'1C1B22',b,5,20+i)
    for p,q in(((300,165),(225,40)),((400,155),(500,28))): b=shape([p,(p[0]+14,p[1]),(q[0]+8,q[1]),q],'1C1B22',b,7,11)
    b=shape(ell(532,300,19,20),'E3B23C',b,4,12); b=shape(ell(538,370,19,20),'E3B23C',b,4,13)
    b=shape([(368,480),(395,478),(410,560),(388,612),(362,570)],'2B6F78',b,6,14)   # a tear
    for s,sz,x,y,c in(('no interest','pen',148,1010,'F2E6C9') and [('no interest',150,360,1035,'1C1B22'),('$65',150,622,1190,'E3B23C')]):
        m=np.clip((blur(warp(text(s,'pen',sz,x,y,-2 if sz>160 else 3,stroke=5),7,40,15),1)-.3)*3,0,1); b=b*(1-m[...,None])+paint(c)*m[...,None]
    save(b,'polish')

def liquid():
    q1,q2=noise(330,11),noise(330,12); a=cv2.remap(noise(300,13),xx+520*(q1-.5),yy+520*(q2-.5),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT); c=cv2.remap(noise(420,14),xx+700*(q2-.5),yy+600*(a-.5),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    a=(a-a.min())/np.ptp(a); c=(c-c.min())/np.ptp(c); stops=[hx(h) for h in('2A0650','D3125F','FF5A1F','FFC22E','1FB5A6','15206E')]
    t=np.clip(a*1.15+c*.55-.35,0,.999)*5; i=t.astype(int); f=(t-i); f=(f*f*(3-2*f))[...,None]; S=np.stack(stops); b=S[i]*(1-f)+S[i+1]*f
    r=np.random.default_rng(5); 
    for _ in range(120):   # oil cells
        cx,cy=r.random()*W,r.random()*H; R=r.gamma(2,15)+6; dd=np.hypot(xx-cx+22*(q1-.5)*4,yy-cy+22*(q2-.5)*4)/R; ins=np.clip((1-dd)*R/2,0,1)[...,None]; col=S[r.integers(0,6)]
        b=b*(1-ins*.72)+(col*(.75+.5*np.clip(dd,0,1)[...,None]**3))*ins*.72; rim=np.exp(-((dd-1)*R/2.2)**2)[...,None]; b=b*(1-.6*rim)+rim*.12
        b+=(np.exp(-(np.hypot(xx-cx+R*.35,yy-cy+R*.4)/(R*.16))**2)*.5)[...,None]
    lens=np.clip(1.1-np.hypot((xx-360)/560,(yy-600)/820)**2.4,0,1)[...,None]; b=b*lens
    tv=layer(load('ep019_tv.png',330,rot=-5),365,250); L=lum(tv)[...,None]; b=b*(1-tv[...,3:])+tv[...,3:]*(L*1.5*(b*1.25+.18))
    bu=layer(load('mascot_bust.png',500,True),-20,430); L=np.clip(lum(bu)*1.35,0,1.2)[...,None]; pj=np.roll(b,(60,90),(0,1)); pj=blur(pj,3)*1.5+.12; b=shadow(b,bu,20,10,30,.6); b=b*(1-bu[...,3:])+bu[...,3:]*(L*pj*.75+bu[...,:3]*.25)
    m=text('$65','bod',250,480,985,stroke=4); m=cv2.remap(m,xx+16*np.sin(yy/38)+20*(q1-.5),yy+20*np.sin(xx/75),cv2.INTER_LINEAR); hal=blur(m,14); b=b*(1-.7*hal[...,None]); b=ink(b,m,hx('FFF1C9')); save(b,'liquid')

def scratch():
    r=np.random.default_rng(9); base=hx('08070a')*np.ones((H,W,3),np.float32); b=base+.05*noise(200,3)[...,None]*hx('5a4a3a')
    im=np.zeros((H,W),np.float32); dye=np.zeros((H,W,3),np.float32)
    def blob(cx,cy,rx,ry,c,s):
        m=np.clip((1-np.hypot((xx-cx)/rx,(yy-cy)/ry)+(warp(noise(90,s),40,90,s)-.5)*1.1)*3,0,1); dye[...]=dye*(1-m[...,None])+hx(c)*m[...,None]*(.7+.6*noise(40,s+3)[...,None])
    blob(470,390,250,220,'D8202C',21); blob(430,980,270,120,'E9A51E',22); blob(170,250,120,110,'1C6E8C',23)
    tv=layer(load('ep019_tv.png',400,rot=4),265,170); g=(np.clip(lum(tv)*tv[...,3],0,1)*255).astype(np.uint8); ed=cv2.Canny(cv2.GaussianBlur(g,(0,0),2.4),18,46); al=cv2.Canny((tv[...,3]*255).astype(np.uint8),50,150)
    cs,_=cv2.findContours(ed|al,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE); L=np.zeros((H,W),np.uint8)
    for k in range(3):
        for c in cs:
            if len(c)<40: continue
            p=c[::9,0].astype(np.float32)+r.normal(0,1.5+k*.8,(len(c[::9]),2)); cv2.polylines(L,[np.int32(p*8)],False,255,1+int(k==0),cv2.LINE_AA,3)
    n=(text('$65','bod',190,520,1010)*255).astype(np.uint8); cs,_=cv2.findContours(n,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)
    for y in range(900,1110,7):   # hatch scratched inside the numeral
        run=None
        for x in range(100,W):
            on=n[y,x]>128
            if on and run is None: run=x
            if not on and run is not None: cv2.line(L,(int(run+r.normal(0,4)),int(y+r.normal(0,3)+5)),(int(x+r.normal(0,5)),int(y+r.normal(0,3)-5)),255,2,cv2.LINE_AA); run=None
    for c in cs: p=c[::12,0].astype(np.float32)+r.normal(0,1.6,(len(c[::12]),2)); cv2.polylines(L,[np.int32(p*8)],True,255,2,cv2.LINE_AA,3)
    for k in range(26): a=k/26*6.283; q=210+r.random()*60; cv2.line(L,(int(200+140*math.cos(a)),int(690+190*math.sin(a))),(int(200+q*math.cos(a)),int(690+(q+60)*math.sin(a))),255,r.integers(1,4),cv2.LINE_AA)   # rays round him
    for _ in range(9): x=r.random()*W; cv2.line(L,(int(x),0),(int(x+r.normal(0,8)),H),int(r.integers(50,140)),1,cv2.LINE_AA)
    for _ in range(160): x,y=r.random()*W,r.random()*H; cv2.line(L,(int(x),int(y)),(int(x+r.normal(0,7)),int(y+r.normal(0,12))),200,1,cv2.LINE_AA)
    b=b+dye*.8; l=L.astype(np.float32)/255; b=ink(b,np.clip(l,0,1),hx('F6F0DC')); b+=blur(l,5)[...,None]*hx('ff7a3a')*.25
    bu=layer(load('mascot_bust.png',340,True),20,500); b=b*(1-.75*blur(bu[...,3],14)[...,None]); b=over(b,bu)
    for y in range(-20,H,118): 
        m=Image.new('L',(W,H)); d=ImageDraw.Draw(m); d.rounded_rectangle((10,y,40,y+46),8,fill=255); d.rounded_rectangle((W-40,y,W-10,y+46),8,fill=255); b=ink(b,np.asarray(m,np.float32)/255,hx('F3E9D2'))
    save(b,'scratch')
A=dict(cyan=cyan,stitch=stitch,puppet=puppet,polish=polish,liquid=liquid,scratch=scratch)
def go(n): 
    try: A[n]()
    except Exception as e: import traceback; return n+traceback.format_exc()
if __name__=='__main__':
    ns=sys.argv[1:] or list(A)
    with ProcessPoolExecutor(4) as ex: [print(x) for x in ex.map(go,ns) if x]
    N=['1 Sun print','2 Embroidery','3 Shadow puppets','4 Polish poster','5 Liquid light','6 Scratched film']; s=Image.new('RGB',(3*W+4*30,2*(H+90)+30),(16,16,18)); d=ImageDraw.Draw(s)
    for i,n in enumerate(A): x,y=30+(i%3)*(W+30),30+(i//3)*(H+90); s.paste(Image.open(n+'.png'),(x,y)); d.text((x,y+H+12),N[i],font=font('mono',40),fill=(240,232,214))
    s.save('six.png'); s.resize((s.width//2,s.height//2),Image.LANCZOS).save('six_s.png')
