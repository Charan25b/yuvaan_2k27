import math,os,sys
INK="#17120f"
OUT=sys.argv[1]
def P(d,fill="none",sw=9,off=(6,5),extra=""):
    f="" if fill=="none" else f'<path d="{d}" fill="{fill}" transform="translate({off[0]} {off[1]})"/>'
    s="" if not sw else f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{sw}" {extra}/>'
    return f+s
def L(d,sw=6,c=INK):return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{sw}"/>'
def F(d,c,o=1):return f'<path d="{d}" fill="{c}" opacity="{o}"/>'
def E(x,y,a,b=None):
    b=b or a;return f"M{x-a} {y}A{a} {b} 0 1 0 {x+a} {y}A{a} {b} 0 1 0 {x-a} {y}Z"
def star(x,y,n,r1,r2,rot=0,jit=0):
    q=[]
    for i in range(n*2):
        r=(r1*(1+jit*math.sin(i*2.7)) if i%2==0 else r2);a=rot+math.pi*i/n;q.append(f"{x+r*math.cos(a):.1f} {y+r*math.sin(a):.1f}")
    return "M"+"L".join(q)+"Z"
def rays(x,y,n,c,rot=0,r=1200):
    d=""
    for i in range(n):
        a=rot+2*math.pi*i/n;b=a+math.pi/n;d+=f"M{x} {y}L{x+r*math.cos(a):.0f} {y+r*math.sin(a):.0f}L{x+r*math.cos(b):.0f} {y+r*math.sin(b):.0f}Z"
    return F(d,c)
def dots(c,fn,step=20,mx=9.5):
    o="";row=0;y=0
    while y<620:
        x=(step/2 if row%2 else 0)
        while x<1090:
            r=mx*max(0,min(1,fn(x,y)))
            if r>1:o+=f"M{x-r:.1f} {y:.1f}a{r:.1f} {r:.1f} 0 1 0 {2*r:.1f} 0a{r:.1f} {r:.1f} 0 1 0 {-2*r:.1f} 0"
            x+=step
        y+=step*.866;row+=1
    return F(o,c)
def bg(c):return f'<rect width="1080" height="608" fill="{c}"/>'
def G(t,s):return f'<g transform="{t}">{s}</g>'
def clip(i,d,s):return f'<clipPath id="{i}"><path d="{d}"/></clipPath><g clip-path="url(#{i})">{s}</g>'
A={}

skirt="M492 282L588 282C628 356 716 440 768 552C716 580 668 556 620 574C566 594 514 594 460 574C412 556 364 580 312 552C364 440 452 356 492 282Z"
bod="M462 168C490 196 520 176 540 192C560 176 590 196 618 168L612 214C606 244 592 260 588 282L492 282C488 260 474 244 468 214Z"
A["fashion-show"]=bg("#f7a8bd")+F("M540 -60L1010 640L70 640Z","#fde3df")+dots("#ec7f9f",lambda x,y:(abs(x-540)-(y+60)*.67)/330)+F(E(540,570,330,46),"#ec7f9f")+\
 P("M514 172L518 92C530 84 550 84 562 92L566 172C600 176 612 184 622 196L612 230L468 230L458 196C468 184 480 176 514 172Z","#fff1dc")+P(E(540,84,30,12),"#e6b04a")+P("M540 72L540 52",sw=9)+P(E(540,46,9),"#e6b04a",7)+\
 P(skirt,"#c8203f")+clip("a",skirt,F("M588 282C628 356 716 440 768 552L700 600L600 600C640 480 610 370 560 282Z","#8e1433"))+\
 L("M514 300C494 390 440 480 400 556")+L("M536 310C532 400 516 490 510 580")+L("M562 300C592 390 622 470 640 562")+L("M582 296C626 380 676 460 712 556",5)+\
 P(bod,"#c8203f")+clip("b",bod,F("M560 160L640 160L620 290L556 290Z","#8e1433"))+\
 P("M488 270L592 270L594 296L486 296Z","#e6b04a",7)+P("M540 283C510 246 474 250 470 268C468 292 506 304 540 283ZM540 283C570 246 606 250 610 268C612 292 574 304 540 283Z","#e6b04a",7)+P(E(540,283,11),"#fff1dc",6)

base="M330 396L330 446C330 540 750 540 750 446L750 396Z"
dome="M388 380C388 188 692 188 692 380C692 436 388 436 388 380Z"
A["game-show"]=bg("#2aa9e0")+F("M540 0L1080 0L1080 608L470 608Z","#ffd22e")+dots("#1678bd",lambda x,y:(330-x)/330)+dots("#f3a712",lambda x,y:(x-750)/330)+\
 P(star(540,290,14,318,218,.1,.07),"#fff6df",9)+P(base,"#26346b")+clip("c",base,F("M600 390L760 390L760 560L560 560Z","#151d44"))+P(E(540,396,210,64),"#4a5da3")+P(E(540,390,168,48),"#151d44",7)+\
 P(dome,"#e5342b")+clip("d",dome,F("M610 190C680 260 670 400 560 430L720 440L720 180Z","#a81a22")+F("M424 330C430 280 460 250 496 240C500 252 498 258 490 264C466 278 454 300 450 334C444 344 426 344 424 330Z","#fff6df"))+\
 "".join(L(f"M{540+x1} {y1}L{540+x2} {y2}",9) for x1,y1,x2,y2 in((-96,172,-116,126),(-34,152,-40,100),(34,152,40,100),(96,172,116,126)))

cook=E(540,262,176)
umb="M430 262C430 130 650 130 650 262C636 244 608 244 595 262C582 244 553 244 540 262C527 244 498 244 485 262C472 244 444 244 430 262Z"
A["squid-game"]=bg("#1f9d8f")+dots("#157a72",lambda x,y:(y-250)/380)+\
 "".join(f'<path d="{d}" fill="none" stroke="#ff5c93" stroke-width="22"/>' for d in(E(150,200,74),"M930 120L1016 270L844 270Z","M92 420L226 420L226 554L92 554Z"))+\
 P(E(540,276,236),"#dfe3df")+P(E(540,270,206),"#aab4b0",6)+P(cook,"#e9a23b")+clip("e",cook,F("M640 80C720 200 700 360 560 450L760 460L760 80Z","#c97a1f"))+\
 f'<path d="{umb}" fill="none" stroke="#8a4a10" stroke-width="13"/><path d="M540 150L540 134M540 262L540 344C540 384 486 384 486 348" fill="none" stroke="#8a4a10" stroke-width="13"/>'+\
 L("M368 300L402 292L418 312L446 306",6)+L("M402 292L408 270",5)+\
 P("M838 128L646 334L626 342L632 322L826 116Z","#f6f3ea",6,(0,0))+P(E(842,114,17),"#ff5c93",7)+\
 "".join(P(E(x,y,r),"#e9a23b",5,(3,3)) for x,y,r in((352,470,9),(378,496,6),(700,478,8)))

hand="M500 214C500 180 556 180 556 214L556 318C584 306 606 316 608 336C634 330 652 344 652 366C670 368 682 382 680 402C676 452 660 486 640 512L640 640L468 640L468 520C430 484 408 448 398 420C390 392 424 378 444 398L500 446Z"
A["yuvaans-got-latent"]=bg("#7b4bb7")+F("M540 640L250 -40L830 -40Z","#9a6bd3")+dots("#5b3192",lambda x,y:(abs(x-540)-250)/300)+\
 L("M330 96C420 40 660 40 750 96",7,"#ffc53d")+L("M296 216C340 262 420 280 470 282",7,"#ffc53d")+L("M784 216C740 262 660 280 610 282",7,"#ffc53d")+\
 P(hand,"#c98352")+clip("f",hand,F("M556 318C600 400 610 470 580 640L720 640L720 300Z","#a5613a"))+L("M556 318L556 388")+L("M608 336C606 366 606 380 604 396")+L("M652 366C648 390 646 400 640 414",6)+L("M500 446C520 470 550 476 580 468")+L("M514 206C520 194 536 194 542 206",5)+\
 P("M446 536L662 536L668 640L440 640Z","#e23b3b")+L("M446 566L664 566",6)+\
 P("M336 160C380 214 700 214 744 160L640 206C600 222 480 222 440 206Z","#e8dcc3")+P(E(540,158,206,46),"#fff6e2")+P(E(540,154,120,24),"#f3e2bd",6)+L("M392 150C420 134 450 128 480 126",6,"#ffffff")

crown="M300 246L372 330L430 176L488 330L560 246L540 424L320 424Z"
tia="M556 440C550 380 570 350 590 346C600 366 612 372 622 366C628 330 648 306 666 290C684 306 704 330 710 366C720 372 732 366 742 346C762 350 782 380 776 440C710 418 622 418 556 440Z"
A["mr-ms-yuvaan"]=bg("#1c2a5e")+rays(540,330,14,"#25387a",.1)+dots("#121b42",lambda x,y:(math.hypot(x-540,(y-300)*1.3)-300)/300)+\
 "".join(G(f"translate({x} {y}) rotate({r})",F("M-13 -7L13 -7L13 7L-13 7Z",c)) for x,y,r,c in((90,120,20,"#f4c64a"),(210,330,60,"#f7efe0"),(150,500,-30,"#e2596b"),(260,90,-20,"#e2596b"),(960,150,40,"#f4c64a"),(850,70,10,"#f7efe0"),(900,360,-50,"#e2596b"),(1000,510,30,"#f4c64a"),(590,90,25,"#f4c64a"),(700,180,-35,"#f7efe0"),(320,150,45,"#f7efe0")))+\
 G("translate(0 -62)",P(crown,"#f4b92f")+clip("g",crown,F("M470 160L600 160L600 440L450 440Z","#cc8516"))+P("M316 392L544 392L540 440L320 440Z","#f7d36b")+\
 "".join(P(E(x,y,r),"#f7efe0",7) for x,y,r in((300,240,15),(430,168,18),(560,240,15)))+P("M430 398L448 416L430 434L412 416Z","#d8324a",6)+P(E(366,416,10),"#3f7fd0",5)+P(E(494,416,10),"#3f7fd0",5)+\
 P(tia,"#eef0f4")+clip("h",tia,F("M690 280L800 280L800 450L700 450Z","#b7bfd0"))+P("M666 326L688 360L666 396L644 360Z","#e2596b",6)+P(E(666,282,12),"#f4b92f",6)+P(E(600,392,10),"#f4b92f",5)+P(E(732,392,10),"#f4b92f",5))

def mic(body,shade,i):
    h="M-27 -60L27 -60L20 210C18 226 -18 226 -20 210Z";b=E(0,-126,64,68)
    mesh="".join(L(f"M-80 {y}L80 {y+60}M-80 {y+60}L80 {y}",3.5) for y in range(-250,-20,22))
    return P(h,body)+clip(i+"1",h,F("M6 -70L40 -70L30 230L4 230Z",shade))+P("M-6 10L6 10L6 44L-6 44Z","#f7efe0",5,(2,2))+P(b,"#d9dcdc")+clip(i+"2",b,F("M20 -200C50 -150 40 -90 0 -56L80 -50L80 -200Z","#9ea6a8")+mesh)+P("M-44 -84L44 -84L34 -52L-34 -52Z","#f7efe0",8)
A["rap-battle-cypher"]=bg("#e2402c")+F("M0 0L540 0L540 608L0 608Z","#f58a2a")+dots("#d9641a",lambda x,y:(260-x)/260+(y-300)/500)+dots("#a81f24",lambda x,y:(x-820)/260+(y-300)/500)+\
 P(star(540,262,11,236,112,-.3,.16),"#ffe08a",9)+P(star(540,262,11,126,60,.1,.12),"#fff8e8",0,(0,0))+\
 G("translate(540 372) rotate(-40) translate(0 -56)",mic("#2b2f77","#191c4c","m"))+G("translate(540 372) rotate(40) translate(0 -56)",mic("#2a2320","#120e0c","n"))

body="M462 150C462 70 618 70 618 150L618 300C618 372 462 372 462 300Z"
note="M0 0L0 -92L62 -108L62 -18"
def nt(x,y,r,s,c):return G(f"translate({x} {y}) rotate({r}) scale({s})",P(E(-17,2,20,15),c,7,(4,4))+P(E(45,-16,20,15),c,7,(4,4))+L("M1 0L1 -92L63 -108L63 -18",9)+L("M1 -76L63 -92",9))
A["singing"]=bg("#2457c5")+"".join(f'<circle cx="540" cy="220" r="{r}" fill="none" stroke="#3f7be8" stroke-width="26"/>' for r in(190,262,334,406,478,550))+dots("#183c94",lambda x,y:(y-330)/300)+\
 P("M524 372L556 372L556 640L524 640Z","#8f9db5")+P("M430 236L430 330C430 440 650 440 650 330L650 236L628 236L628 326C628 412 452 412 452 326L452 236Z","#c9d3e2",8)+\
 P(body,"#eef2f6")+clip("s",body,F("M572 60L640 60L640 380L556 380Z","#aebbd0")+"".join(L(f"M{x} 60L{x} 380",9) for x in(486,513,540,567,594)))+P("M452 206L628 206L628 244L452 244Z","#ffcf3f",8)+P("M526 92L554 92L554 206L526 206Z","#ffcf3f",7)+P(E(540,225,9),"#e5342b",5,(2,2))+\
 nt(352,190,-10,1,"#ffcf3f")+nt(700,320,9,.95,"#ffcf3f")+nt(180,420,8,1.1,"#eef2f6")+nt(880,170,-8,1.1,"#eef2f6")

up="M62 24C100 40 150 34 188 12C196 62 214 98 250 122C300 150 386 160 428 204C446 224 446 244 440 262L48 262C40 196 74 120 62 24Z"
shoe=P("M42 254L446 254C458 284 450 304 428 306L62 306C36 304 34 280 42 254Z","#fff4dd")+L("M48 282L446 282",5,"#d8352a")+P(up,"#d8352a")+clip("u",up,F("M40 200C160 250 300 220 450 236L450 270L40 270Z","#a01f22")+F("M120 262C150 200 210 190 262 262Z","#fff4dd"))+\
 L("M120 262C150 200 210 190 262 262",7)+P("M356 262C352 208 376 178 404 184C442 206 448 236 440 262Z","#fff4dd",8)+\
 P("M158 24L188 12C196 62 214 98 250 122C274 136 300 144 330 152L304 180C230 164 176 120 158 24Z","#fff4dd",7)+\
 "".join(L(d,9) for d in("M160 52L204 44","M172 84L216 74","M190 114L236 98","M216 138L262 118","M246 158L292 136"))+P("M70 96L146 128L150 150L62 114Z","#ffc629",7,(3,3))
A["dance"]=bg("#ffc629")+rays(560,300,9,"#ffd968",.2)+dots("#f08a1d",lambda x,y:(y-300)/330)+F(E(520,520,300,40),"#e06f14")+\
 G("translate(340 146) scale(.86) rotate(-17 240 200)",shoe)+L("M286 214C262 260 258 312 274 360",9)+L("M248 232C228 274 226 312 236 346",9)+L("M330 536C380 552 430 556 476 552",9)+\
 P(star(792,130,4,60,17,0),"#fff4dd",8)+P(star(238,120,4,44,13,0),"#fff4dd",7)+P(star(866,262,4,34,11,0),"#fff4dd",7)

for k,v in A.items():
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 608" width="1080" height="608"><defs><filter id="rough" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="{len(k)}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></defs><rect width="1080" height="608" fill="#f7efe0"/><g filter="url(#rough)" stroke-linecap="round" stroke-linejoin="round">{'<g transform="translate(-22 -12) scale(1.04)">'+v+'</g>'}</g></svg>'''
    open(f"{OUT}/{k}.svg","w").write(svg)
