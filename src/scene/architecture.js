// Street elevations. Within a facade, -Z is always out toward the lane.
export function build(g) {
  const {group,sign,box,ball,rod,ring,line}=g
  // Give the elevations their own random stream, preserving the other lanes' seeds.
  const samples=Array.from({length:4053},()=>g.random())
  let cursor=0
  const R=()=>samples[cursor++%samples.length]
  const P=Math.PI, select=a=>a[Math.floor(R()*a.length)]
  const white=0xfff8ea, concrete=0xcebfab, soot=0x2a2420, iron=0x393535
  const plaster=[0xe3cbb7,0xe5d5b8,0xcbdacf,0xedc697,0xd8a89c,0xffefcc]
  const trim=[0x735348,0x383933,0x394e4b,0x4a4d40,0x66574a,0x673e28]
  function face(side,half,z,fn,h=0) {group(side*half,h,z,side*P/2,fn)}
  const band=(x,y,w,h,d,c=concrete,m='concrete')=>box(x,y,-d*.46,w,h,d,c,m)
  const slab=(x,y,w,h,col,m='plaster',deep=1.9)=>box(x,y+h/2,deep/2,w,h,deep,col,m)
  const sill=(x,y,w,d=.15)=>{band(x,y,w,.09,d);band(x,y-.075,w-.06,.07,d*.71,0xb7a691)}
  function casing(w,h,d,c,f=.08) {
    for(let s of [-1,1]) band(s*(w-f)/2,h/2,f,h,d,c)
    // Seat the horizontal trim slightly proud of the uprights at the joints.
    for(let y of [h-f/2,f/2])box(0,y,-d*.46-.003,w,f,d,c,'concrete')
  }
  function gate(w=1,h=2.15,style=0) {
    const c=[0x563b2b,0x367a81,0x455b51,0x6f251e][style]
    band(0,h/2,w,h,.02,0x181416,'rubber')
    casing(w+.14,h+.06,.096,0xa3927f)
    casing(w,h,.087,soot,.054)
    for(let i=0;i<2;i++){
      const x=(i?1:-1)*w*.213
      group(x,.09,-.018,0,()=>{
        const b=w*.412,a=h-.22
        band(0,a/2,b,a,.025,style===1?0xe7ffff:c,style===1?'wood':'paint')
        for(let s of [-1,1])band(s*(b/2-.028),a/2,.054,a,.05,c)
        for(let yy of [0,.215,.49,.94])band(0,a*yy+.048,b,.096,.052,c)
        for(let yy of [.14,.38,.74])band(0,a*yy,b-.154,a*(yy===.74?.32:.106),.04,c)
        rod([-.028,.84,-.076],[-.028,1.02,-.076],.012,0x9b8a67,'metal')
        for(let y of [.84,1.02])box(-.028,y,-.058,.04,.03,.04,iron)
      })
    }
    box(0,1,-.104,.29,.044,.027,0x92908a,'metal')
    box(.03,.955,-.122,.055,.071,.04,0xbda276,'metal')
    sill(0,.071,w+.1,.115)
  }
  // Dark doorway with returns and deep-set timber leaves
  function entrance(w,h,style=0) {
    const d=.37
    slab(0,0,w,h,0x241f1a,'concrete',.03)
    group(0,0,-.012,0,()=>gate(w-.14,h-.07,style))
    // The opening is exactly d deep. Step the stone faces out from the
    // wall and from one another without changing their baked chart sizes.
    for(let s of [-1,1])box(s*(w/2+.03),h/2,-d/2-.009,.065,h,d,concrete,'stone')
    box(0,h,-d/2-.015,w+.09,.1,d,concrete,'stone')
    box(0,.061,-d/2-.046,w+.09,.12,d+.1,0xc0b3a4,'stone')
  }
  function jali(w,h,c) {
    const rows=Math.floor(h/.078),cols=Math.round(w/.073)
    // Expanded diamond lattice. Clip the two families to the frame.
    for(let s of [-1,1]) for(let i=1;i<rows+cols;i++) {
      const x0=Math.max(0,i-rows),x1=Math.min(cols,i)
      const ax=s*(x0/cols-.5)*w,ay=(i-x0)/rows*h,bx=s*(x1/cols-.5)*w,by=(i-x1)/rows*h
      box((ax+bx)/2,(ay+by)/2,-.07,Math.hypot(bx-ax,by-ay),.011,.013,c,'paint',0,0,Math.atan2(by-ay,bx-ax))
    }
    for(let x=-w/2;x<w/2+.01;x+=w/3)box(x,h/2,-.087,.029,h,.022,c)
    for(let i=0;i<rows;i+=2)box(0,i*h/rows,-.08,w,.017,.012,c)
  }
  function windowBay(x,y,w,h,style,frame=select(trim)){
    group(x,y,0,0,()=>{
      band(0,h/2,w,h,.029,0x1d1d1b,'rubber')
      casing(w+.12,h+.05,.065,select([0x98877a,0xc4ab91,frame]))
      casing(w,h,.07,frame,.045)
      sill(0,-.055,w+.21)
      const n=w>1.5?3:2
      if(style===2){
        jali(w,h,frame)
      } else {
        for(let i=0;i<n;i++){
          const a=w/n,b=(i-(n-1)/2)*a
          band(b,h/2,.04,h,.054,frame)
          if(style===1 || R()<.18){
            band(b,h/2,a-.05,h-.12,.053,frame)
            for(let j=0;j<8;j++)box(b,h*(j+.95)/9.4,-.062,a-.1,.073,.044,frame,'paint',0,.32)
          } else {
            band(b,h*.65,a,.045,.046,frame)
            if(R()>.46)band(b,h*.63,a-.08,h*.55,.041,select([0x474038,0x333636,0x262c2c]),'glass')
          }
        }
        if(style===0) {
          for(let i=-w/2+.08;i<w/2;i+=.115)box(i,h/2,-.077,.018,h,.019,iron)
          for(let j of [.15,.73])box(0,h*j,-.08,w,.027,.026,iron)
        }
      }
      if(style!==2&&R()<.39){
        sill(0,h+.14,w+.29,.26+R()*.24)
        for(let s of [-1,1])band(s*(w*.5-.05),h+.048,.085,.095,.22,concrete)
      }
    })
  }
  function balcony(w,d,railing){
    const c=select(trim)
    sill(0,0,w+.15,d)
    band(0,.05,w,.09,d,0xd6c7ad)
    for(let i of [-1,1]){
      band((w/2-.23)*i,-.18,.165,.23,d*.76)
      band((w/2-.23)*i,-.34,.128,.15,d*.4)
      box(w*.5*i,.56,-d*.5,.061,1,d,c)
      if(railing) box(w*.5*i,.59,-d,.056,1.09,.068,c)
    }
    if(railing){
      const n=Math.floor(w/.146)
      for(let i=0;i<=n;i++){
        const x=(i/n-.5)*w
        box(x,.55,-d,.023,.9,.021,c)
        if(i%2===0)box(x,.54,-d,.075,.075,.026,c,'paint',0,0,P/4)
      }
      for(let y of [.21,.84,1])box(0,y,-d,w,.038,.05,c)
    } else {
      for(let y of [.21,.87])box(0,y,-d,w,.19,.145,concrete,'plaster')
      for(let x=-w*.5+.045;x<w*.5;x+=.205){
        box(x,.53,-d,.097,.55,.099,concrete,'plaster')
        for(let y of [.345,.7])box(x,y,-d,.155,.107,.133,0x938173)
      }
    }
  }
  function aircon(x,y){
    group(x,y,-.23,0,()=>{
      const milk=select([0xd9cdb8,0xbeb8aa,0xaaa391])
      box(0,0,0,.84,.57,.33,milk)
      for(let i of [-1,1])box(.31*i,-.308,0,.045,.052,.49,iron)
      box(-.035,0,-.17,.017,.53,.016,0x8f8678)
      rod([.105,0,-.17],[.105,0,-.19],.234,0x443e38,'rubber',18)
      for(let i=0;i<4;i++)ring(.105,0,-.194,.068+i*.049,.0065,'z',milk,'paint',15,3)
      for(let i=0;i<4;i++)box(.105,0,-.201,.471,.009,.012,milk,'paint',0,0,i*P/4)
      box(-.275,.152,-.169,.156,.055,.02,0x89443a)
      for(let i=0;i<5;i++)box(-.277,-.15+i*.023,-.169,.164,.009,.022,iron)
      line([[.33,0,0],[.54,-.086,.03],[.575,-.4,.11],[.62,-.5,.24]],.027,soot)
    })
  }
  // The street was built plot by plot. Some later floors cantilever
  // over their neighbours, while others retain plain limewashed gables.
  let parcel=0
  function upper(w,h,col,base=3.05,levels=2,bal=.45,ac=.25){
    const id=parcel++,plain=id===0||id===3||id>=20&&id<=25
    const jump=2.69+R()*.74
    const top=base+levels*jump+.28+R()*.88
    const out=id===0?.59:plain?.05:.03+R()*.39
    const character=select([0,0,1,2,3])
    group(0,base,-out,0,()=>{
      slab(0,0,w,top-base,col,h)
      if(id===0){
        // Bullnose projecting blue room and exposed joist ends.
        band(0,.08,w,.16,.067,0xb1b9b6,'plaster')
        for(let x of [-.33,1.78])windowBay(x,.84,.76,1.54,0,0x456060)
        for(let j=0;j<5;j++)box(-w*.4+j*w*.2,-.08,.31,.124,.158,.51,0x716057,'stone')
        return
      }
      if(!plain&&R()<.75){
        let x=(R()<.5?-1:1)*(w/2-.16)
        line([[x,-.22,out*.7],[x,.03,-.09],[x,top-base,-.09]],.043,select([0x5b5447,0x6f6e5a,0xbbad94]),'rust')
        for(let i=0;i<levels;i++)box(x,i*jump+.69,-.056,.119,.064,.154,iron)
      }
      for(let i=0;i<levels;i++){
        let tier=i*jump
        if(character===2&&!plain)band(0,tier+.08,w,.175,.071,concrete)
        if(!plain&&R()<bal*.65){
          const bw=w*(.39+R()*.52)
          group((R()-.5)*(w-bw),tier+.034,0,0,()=>balcony(bw,.27+R()*.45,R()<.48))
        }
        let count=plain?1:character===3?1:Math.max(1,Math.floor(w/(1.37+R()*.74)))
        const style=character===1?1:0
        const frame=select(trim)
        const offset=(R()-.5)*w/count*.25
        for(let j=0;j<count;j++) {
          const x=w/count*(j-(count-1)*.5)+offset
          let ww=Math.min(1.57,w/count*(.46+R()*.23)),wh=plain?.94:1.18+R()*.74
          let y=tier+jump*.82-wh
          if(R()<.82||id===3)windowBay(x,y,ww,wh,style,frame)
          if(!plain&&i<2&&R()<ac)aircon(x+.105,tier+.48)
          if(!plain&&character===3&&i===0){
            for(let s of [-1,1])group(x+s*ww*.49,y,-.13,s*(1.09+R()*.43),()=>{
              band(s*ww*.22,wh*.5,ww*.43,wh,.055,frame,'paint')
              for(let y of [.13,wh-.13])band(s*ww*.22,y,ww*.43,.083,.09,soot)
            })
          }
        }
      }
      sill(0,top-base,w+.11,.26)
      if(R()<.58){
        rod([0,top-base,.83],[0,top-base+1.1,.83],.585,0x302e2c,'rubber',14)
        for(let i of [.18,.46,.74,.98])rod([0,top-base+i,.83],[0,top-base+i+.048,.83],.604,0x242220,'rubber',14)
        rod([0,top-base+1.1,.83],[0,top-base+1.17,.83],.34,soot)
      }
    })
  }
  function poster(x,y,w=.46,blue=false){
    function paint(c,a,b,mirrored=false){
      const col=blue?'#174d72':'#bd3622'
      c.fillStyle='#e9cf99';c.fillRect(0,0,a,b)
      c.fillStyle=col;c.fillRect(29,29,a-58,b-58)
      c.textAlign='center';c.fillStyle='#ffda54'
      // P2 mirrors the text only. Keep the central symbol and wear intact.
      const lettering=()=>{
        c.save()
        if(mirrored){c.translate(a,0);c.scale(-1,1)}
      }
      lettering()
      c.font='bold 110px sans-serif';c.fillText(blue?'शिक्षा केन्द्र':'श्री राम कथा',a/2,170,a*.86)
      c.fillStyle='#ffedd3';c.font='bold 54px sans-serif'
      c.fillText(blue?'कक्षा ६ से १२ तक':'श्री काशी धर्म सभा',a/2,258)
      c.restore()
      c.fillStyle='#e69339';c.beginPath();c.arc(a*.5,b*.52,185,0,P*2);c.fill()
      c.fillStyle='#73301d';c.font='bold 253px serif';c.fillText(blue?'अ':'ॐ',a*.5,b*.62)
      lettering()
      c.fillStyle='#ffefd5';c.font='bold 64px sans-serif'
      c.fillText(blue?'प्रवेश प्रारम्भ':'सोमवार, २३ मार्च',a/2,b-182)
      c.font='bold 51px sans-serif';c.fillText(blue?'गणित • विज्ञान • अंग्रेजी':'समय सायं ५ से ७ बजे',a/2,b-89)
      c.restore()
      for(let i=0;i<480;i++)c.clearRect(i*177.22%a,i*127.63%b,i%13,i%7)
    }
    const repaint=sign(x,y,-.017,w,w*1.27,0,paint)
    return mirrored=>repaint((c,a,b)=>paint(c,a,b,mirrored))
  }
  g.lane(1)
  for(let s of [-1,1]){
    const color=s<0?white:0xbbab98
    const mat=s<0?'tile':'plaster'
    const doors=s<0?[3.83,8.1]:[3.45,7.45,10.6]
    let end=-3.2
    for(let z of doors){
      face(s,.88,(z-.62+end)/2,()=>slab(0,-.14,z-.62-end,3.54,color,mat))
      face(s,1.25,z,()=>entrance(1.24,2.17,s>0?0:2))
      face(s,.88,z,()=>{
        slab(0,2.17,1.24,1.23,color,mat)
        sill(0,2.36,1.4,.19)
        band(0,2.63,.91,.36,.034,soot)
        for(let i=-4;i<=4;i++)band(i*.096,2.63,.019,.34,.065,iron)
      })
      end=z+.62
    }
    face(s,.88,(12+end)/2,()=>slab(0,-.14,12-end,3.54,color,mat))
    face(s,.88,4.5,()=>slab(0,3.4,15,3.5,concrete))
  }
  // Blue corner facade, slightly skewed to catch the eye through the pinch point
  g.lane(2)
  g.block(-1.21,.56,.85,.93)
  g.block(-.91,1.28,1.32,.69)
  g.block(-1.265,1.88,.72,.53)
  group(-.896,0,.84,-.636,()=>{
    slab(0,-.06,1.64,3.27,0x88dadf)
    gate(1.31,2.34,1)
    g.light(.29,1.74,-.86,0x9ce3ff,1.84)
    group(.286,1.46,-.139,0,()=>{g.kathaPoster=poster(0,0,.53)})
    sill(0,2.57,1.82,.34)
  })
  for(let s of [-1,1]){
    box(1.24*s,4.66,-.087,.76,9.4,.19,0xedc9a1,'plaster')
    const ranges=s<0?[0,5.49,10.32,15]:[0,5.93,11.49,15]
    for(let j=0;j<3;j++){
      const w=ranges[j+1]-ranges[j],z=ranges[j]+w/2
      const col=(s<0?[0xffc6b6,0xb8d1d4,0xf3cfab]:[0xffe398,0xe0ae99,0xe8e1bb])[j]
      face(s,1.62,z,()=>{
        slab(0,-.15,w,3.24,col)
        band(0,.185,w,.37,.044,0x9a8e7e,'stone')
        if(s<0&&!j){
          for(let x of [-.71,1.41])windowBay(x,.68,1.61,1.69,2,0x386673)
        } else if(s>0&&!j){
          windowBay(.25,1.54,1.28,.87,0)
          band(-2.39,1.49,.83,3,.27,0xeacf92,'plaster')
          band(-2.39,3.03,.9,.13,.3,concrete)
          for(let i=0;i<6;i++)band(-1.49,.81+i*.151,.83,.143,.063,0x855f48,'paint')
          rod([-1.93,0,-.08],[-1.93,3.92,-.08],.04,0x84745a,'rust')
          poster(-2,1.39,.42,true)
        } else {
          group(.695*s,0,-.044,0,()=>gate(1.03+R()*.41,2.04+R()*.37,j%3))
          windowBay(-.841*s,.84,1.27,1.29,j===1?2:0,0x315a64)
        }
        if(j===2)sill(0,2.94,w,.18)
        upper(w,'plaster',s<0&&!j?0xb3d0e5:col,3.08,2+j%2,.55)
      })
    }
  }
  function shutter(w,h,col){
    band(0,h/2,w,h,.045,0x433833,'rust')
    for(let i=0;i<h-.1;i+=.083){
      box(0,i+.087,-.058,w-.12,.078,.042,col,'rust',0,.157)
      box(0,i+.066,-.081,w-.12,.013,.015,0x766862,'rust')
    }
    for(let s of [-1,1]){
      band(s*(w/2-.04),h*.5,.09,h,.129,0x86705f,'rust')
      band(s*w*.27,.178,.167,.044,.126,iron)
      box(s*w*.27,.186,-.137,.16,.024,.046,iron)
    }
    band(0,.073,w,.095,.127,0x625854,'rust')
    band(0,h+.079,w+.094,.234,.29,col,'rust')
    box(.12,.124,-.133,.06,.11,.042,0x988565,'metal')
  }
  g.lane(3)
  for(let s of [-1,1]){
    box(1.83*s,4.4,-.091,.45,8.8,.18,concrete,'plaster')
    const L=s===1?22.65:25.35
    const count=s===1?6:7
    let a=0
    for(let j=0;j<count;j++){
      const b=j===count-1?L:L*(j+1)/count+(R()-.5)*1.25
      const w=b-a
      const col=select([0xc4c4b5,0xded1ba,0xc5b8a2,0xb7c9c1])
      const delta=(R()-.5)*.249
      face(s,2.05+delta,(b+a)/2,()=>{
        let lintel=2.17+R()*.56, reveal=.51+R()*.61, height=lintel+.4+R()*.43
        slab(0,-.07,w,height+.08,col)
        g.mark("shutter"+s+":"+j,()=>group((R()-.5)*(reveal-.45),0,-R()*.041,0,()=>shutter(w-reveal,lintel,select([0xefe2d3,0xbbaf9f,0xb3bfc1,0x8f9178,0x645b51,0x729895]))))
        if(j%3===1){
          band(0,lintel+.29,w-.56,.286,.08,0x3e5949)
          // Painted shutter panel below the hanging cables and roller housing.
          if(s===-1&&j===1){
            g.mark('lettering-1:1',()=>sign(0,1.22,-.14,2.34,.68,0,(c,W,H)=>{
              c.fillStyle='#123f3b';c.fillRect(0,0,W,H)
              c.strokeStyle='#f3bd64';c.lineWidth=6;c.strokeRect(9,9,W-18,H-18)
              c.textAlign='center';c.fillStyle='#fff2cb'
              c.font='700 88px Noto, sans-serif'
              c.fillText('काशी मशीन वर्क्स',W/2,115,W-66)
              c.fillStyle='#ffd184';c.font='bold 49px sans-serif'
              c.fillText('KASHI MACHINE WORKS',W/2,183,W-72)
            }))
          }else g.mark("lettering"+s+":"+j,()=>sign(0,lintel+.29,-.085,w-.58,.27,0,(c,W,H)=>{
            c.textAlign='center';c.fillStyle='#e7dba1';c.font='bold '+H*.77+'px serif'
            c.fillText(s===1?'गुप्ता ऑटो पार्ट्स':'काशी मशीन वर्क्स',W*.5,H*.8,W*.96)
            for(let n=0;n<390;n++)c.clearRect(n*7893.72%W,n*1264.3%H,n%13,n%5)
          }))
        }
        band(0,.023,w-.29,.071,.178,0x9a9289,'stone')
        band(w*.5-.18,height/2,.31,height,.09+R()*.133,col,'plaster')
        if(j%2===0){
          band(w*.5-.18,.84,.31,.38,.241,0x386957)
          rod([w*.5-.07,0,-.307],[w*.5-.07,height,-.307],.037,iron,'rust')
        }
        if(!(j%2))poster(-w*.5+.117,1.61,.207,j===2)
        if(j%3===2)sill(0,height-.12,w,.27+R()*.36)
        if(j%3===0)for(let n=0;n<26;n++)box(w*((n+.5)/26-.5),lintel+.24,-.341,w/26+.003,.028,.783,0xb2b3a5,'rust',0,-.18,n%2?.212:-.212)
        upper(w,j===4?'brick':'plaster',col,height,j%3?2:3,.42,.31)
      })
      a=b
    }
  }
  group(0,0,25.35,0,()=>{
    slab(0,-.09,4.11,3.22,0xf4dfb1)
    group(-.77,0,0,0,()=>gate(1.27,2.26,1))
    windowBay(.896,.97,1.27,1.31,0)
    upper(4.12,'plaster',0xf9dda5)
  })
  g.lane(4)
  for(let s of [-1,1]){
    const ranges=[0,4.24,8.97,14]
    for(let j=0;j<3;j++){
      const w=ranges[j+1]-ranges[j],z=ranges[j]+w/2,floor=[0,.97,1.92][j]
      const col=(s<0?[0xabc4da,0xb8cfda,0xf0e0ce]:[0xdbc6c1,0xecc9ba,0xe0b9af])[j]
      face(s,1.35,z,()=>{
        slab(0,-.23,w,3.53+floor,col)
        if(j===1){
          if(s<0)windowBay(-.83,2.23,1.18,.943,0)
        } else {
          band(0,.147+floor,w,.293,.047,0x99938c,'stone')
          if(s>0||j===2)group(.57,floor,-.046,0,()=>gate(1.12,2.26,j===2?2:0))
          if(s<0&&!j)windowBay(-.87,1.83,1.13,.85,0)
          if(j===2)windowBay(-1.148,3.06,1.32,1.18,0)
        }
        upper(w,'plaster',col,3.29+floor,2+j%2,.15,.12)
      })
    }
  }
  const names=[
    ['शंकर मेटल','S. Hari Metal','#234640','#fdd684'],
    ['भारत वस्त्र भंडार','BHARAT TEXTILES','#a53124','#fbe6ac'],
    ['जनता स्टोर','JANTA GENERAL STORE','#f4c460','#73271d'],
    ['श्री राम मिष्ठान','SRI RAM SWEETS','#982322','#fee491'],
    ['विकास इलेक्ट्रिक','VIKAS ELECTRICALS','#273959','#f9ecd8'],
    ['तुलसी किराना','TULSI PROVISIONS','#e9d8aa','#243630'],
    ['राजू टी स्टॉल','RAJU TEA STALL','#693022','#fedb8a'],
    ['रचना साड़ी सेंटर','RACHNA SAREES','#266766','#f8d99b'],
    ['माँ गंगा भंडार','MAA GANGA STORES','#dfb64e','#782a28'],
    ['गोपाल ट्रेडर्स','GOPAL TRADERS','#a11d15','#eee6cf'],
    ['गुप्ता ब्रदर्स','GUPTA BROTHERS','#184950','#ffd079'],
    ['मंगल चाट','MANGAL CHAAT','#dca74a','#88241f'],
    ['काशी पुस्तकालय','KASHI BOOK HOUSE','#a64628','#fff2df']
  ]
  function label(id,w,h){
    const [hi,en,bg,fg]=names[id]
    box(0,0,.042,w+.042,h+.042,.075,iron,'rust')
    sign(0,0,0,w,h,0,(c,W,H)=>{
      c.fillStyle=bg;c.fillRect(0,0,W,H)
      c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(6,6,W-12,H-12)
      c.textAlign='center';c.font='bold '+Math.floor(H*.47)+'px serif'
      c.fillStyle='#201d17';c.fillText(id===0?en:hi,W*.5+2,H*.545+2,W*.87)
      c.fillStyle=fg;c.fillText(id===0?en:hi,W*.5,H*.545,W*.87)
      c.font='bold '+Math.floor(H*.176)+'px sans-serif'
      c.fillText(id===0?'पीतल तांबा स्टील एवं बर्तन':en,W/2,H*.775)
      c.fillStyle='#a42414';c.fillRect(0,H*.82,W,H*.18)
      c.fillStyle='#ffe8c1';c.font='bold '+Math.floor(H*.116)+'px sans-serif'
      c.fillText('थोक व फुटकर विक्रेता     •     २'+id+' / ८१, पुरानी गली, चौक     •     वाराणसी',W/2,H*.955,W*.93)
      for(let i=0;i<850;i++){
        c.fillStyle=i%2?'#281d132e':'#eee3c038'
        c.fillRect(i*3719.43%W,i*1237.7%H,i%11,i%3)
      }
    })
  }
  function market(w,id){
    const hue=select(plaster),inner=select([0x7d6550,0x947d56,0x8f7960,0x605546])
    const shade=select([0xb3a190,0x736451,0xa99064,0x756956,0x554741])
    for(let s of [-1,1])box(s*(w/2-.153),1.544,.962,.305,3.35,2.006,hue,'plaster')
    box(0,.052,.944,w,.285,2.32,concrete,'stone')
    slab(0,2.58,w,.74,hue)
    box(0,1.37,2.05,w,2.65,.22,inner,'plaster')
    const panels=id===3||id===8?5:3
    for(let j=0;j<panels;j++){
      const y=.64+j*.364
      box(0,y,1.718,w-.57,.044,.44,soot)
      let x=-w*.5+.41
      while(x<w*.5-.57){
        const size=.109+R()*.251,h=.099+R()*.203
        const c=select([0xd5bb92,0xb19a6f,0xa36637,0x9d4140,0xa98b57,0x372d23,0x6f844f])
        box(x+size*.5,y+.025+h/2,1.74,size,h,.281,c)
        box(x+size*.5,y+.025+h/2,1.59,size*.84,.054,.023,0xead0a0)
        x+=size+.027
      }
    }
    box(.21,.567,.605,w*.59,.777,.55,0x724325,'wood')
    box(.21,.952,.605,w*.59+.05,.062,.626,0xada286,'metal')
    for(let s of [-1,1])band(s*(w*.5-.277),1.38,.058,2.64,.098,iron)
    if(id===1||id===6||id===0){
      box(0,2.404,.57,1.33,.079,.102,0xc1b6a6)
      rod([-.609,2.351,.51],[.609,2.351,.51],.028,0xe9fff4,'glow')
      g.light(0,2.222,.42,0xeaffee,1.5)
    }
    if(id===1||id===8)group(0,1.69,0,0,()=>shutter(w-.548,.89,0xb0aa9a))
    const d=id===0?.99:id%3===1?1.36:.32+R()*.59,tilt=.094+R()*.23
    if(id===0)group(0,2.99,-.96,.255,()=>{
      box(0,0,.048,w-.34,.75,.084,iron,'rust')
      label(id,w-.35,.74)
    })
    else if(id%4!==3)group((R()-.5)*.31,2.93+R()*.21,-.24-R()*.33,(R()-.5)*.094,()=>label(id,w-.18-R()*.63,.4+R()*.34))
    else group(0,2.97,-.19,0,()=>label(id,w*.62,.47))
    for(let i=0;i<15;i++){
      const x=(i-7)*w/15
      const c=(id===1||id===7)&&i%2?0xb54f42:shade
      let droop=id%2?.104*(1-(i-7)**2/49):0
      let angle=tilt+droop/d
      box(x,2.642-d*angle*.5,-d*.5,w/15+.003,.038,d+.04,c,id%2?'fabric':'rust',0,-angle)
      if(id%2)box(x,2.574-d*angle,-d,w/15+.001,.084+R()*.097,.023,c,'fabric',0,-.04+R()*.23)
      else rod([x,2.642,-.03],[x,2.634-d*tilt,-d],.014,0x958575,'rust',5)
    }
    for(let s of [-1,1]){
      const x=s*w*.46
      rod([x,2.01,0],[x,2.59-d*tilt,-d],.017,iron)
      rod([x,2.607,-.03],[x,2.609-d*tilt,-d],.019,iron)
    }
    upper(w,id%4===1?'brick':'plaster',id%4===1?white:hue,3.312,id%3===1?3:2,.39,.31)
  }
  g.lane(5)
  for(let s of [-1,1]){
    box(2.22*s,4.09,-.103,1.75,8.29,.212,0xedcfab,'plaster')
    for(let j=0;j<6;j++)face(s,3.1,(j+.5)*23/6,()=>market(23/6,j+(s>0?0:6)))
  }
  group(0,0,23,0,()=>{
    group(-1.12,0,0,0,()=>market(3.98,12))
    group(1.99,0,0,0,()=>{
      slab(0,-.06,2.24,3.18,0xd1cdc1)
      gate(1.41,2.32,2)
      upper(2.24,'plaster',0xd1cdc1)
    })
  })
}
