// Local convention for all chassis: the steering wheel is at negative z.
// The kickstand leans the chassis around its contact line. A second rotation
// turns the bars, front fork, guard and wheel as an assembly.
export function build(g) {
  const {PI, cos, sin, abs} = Math, tau=2*PI
  const steel=0xc6bfb2, tin=0x8c897f, dark=0x282621, soot=0x191919
  const tyre=0x292829, leather=0x312c29, glass=0xc4d1cf
  const pick = list => list[Math.floor(g.random()*list.length)]
  let tilt=0, steer=0, pivot=0, hero=false, close=false
  function point([x,y,z]){
    const u=x*cos(steer)+(z-pivot)*sin(steer)
    return [u*cos(tilt)-y*sin(tilt),y*cos(tilt)+u*sin(tilt),
            pivot+(z-pivot)*cos(steer)-x*sin(steer)]
  }
  const rod=(a,b,r,c=steel,m='metal',n=7,r2=r)=>g.rod(point(a),point(b),r,c,m,n,r2)
  const bar=(pts,r,c=steel,m='metal',n=5)=>g.line(pts.map(point),r,c,m,n)
  const box=(x,y,z,w,h,d,c,m='paint',rx=0)=>g.box(...point([x,y,z]),w,h,d,c,m,steer,rx,tilt)
  const ball=(x,y,z,w,h,d,c,m='paint',n=10)=>g.ball(...point([x,y,z]),w,h,d,c,m,n)
  const sides=fn=>{fn(-1);fn(1)}

  // Join profile sections with quads. u is angular position, v is the profile.
  function shell(...args){g.smooth(()=>makeShell(...args))}
  function makeShell(cols,rows,fn,col,mat='paint'){
    let prev
    for(let v=0;v<=rows;v++){
      let row=[]
      for(let u=0;u<=cols;u++){
        row.push(point(fn(u/cols,v/rows,v)))
        if(v && u){
          let c=typeof col==='function'?col(u,v):col
          g.tri(prev[u-1],prev[u],row[u],c,mat)
          g.tri(prev[u-1],row[u],row[u-1],c,mat)
        }
      }
      prev=row
    }
  }
  // Sections [longitudinal station, height of centre, half width, half height]
  function body(profile,c,m='paint',x=0,shape=1,n=16){
    const pow=a=>Math.sign(a)*Math.pow(abs(a),shape)
    shell(n,profile.length-1,(u,v,i)=>{
      const [z,y,w,h]=profile[i]
      return [x+w*pow(cos(tau*u)),y+h*pow(sin(tau*u)),z]
    },c,m)
  }
  function ring(x,y,z,r,w,c,m='metal',n=26,k=5){
    if(g.bake)return
    shell(n,k,(u,v)=>[x+w*sin(v*tau),y+(r+w*cos(v*tau))*cos(u*tau),z+(r+w*cos(v*tau))*sin(u*tau)],c,m)
  }
  function guard(x,y,z,r,w,a,b,c,m='paint'){
    if(g.bake)return
    shell(20,7,(u,v)=> {
      let d=r+w*.48*sin(PI*v), ang=a+(b-a)*u
      return [x-w*cos(PI*v),y+d*cos(ang),z+d*sin(ang)]
    },c,m)
    for(const ang of [a,b])rod([x-w,y+r*cos(ang),z+r*sin(ang)],[x+w,y+r*cos(ang),z+r*sin(ang)],.004,tin)
  }
  function wheel(x,z,r,w,type){
    const scooter=type==='s', cycle=type==='c'
    const rim=r-2*w, hub=cycle?.028:scooter?.069:.081
    let alloy=pick([steel,0xb6ae9e,0x877b69])
    if(g.bake){
      if(!cycle)rod([x-w,r,z],[x+w,r,z],r,tyre,'rubber',10)
      return
    }
    ring(x,r,z,r-w,w,cycle?tyre:0x393634,'rubber',close?56:36,12)
    // Dust on shoulder lugs and fine grooves in the sidewall
    if(close&&!cycle){
      for(let i=0;i<72;i++){
        const a=i*tau/72
        sides(s=>{
          const sample=(t,q)=>[x+s*w*sin(t),r+(r-w+(w+.001)*cos(t))*cos(q),z+(r-w+(w+.001)*cos(t))*sin(q)]
          rod(sample(.08,a),sample(.82,a+.042),.0029,i%7===0?0x756c5e:0x504b42,'rubber',4)
        })
      }
      sides(s=>{
        ring(x+s*w*.985,r,z,r-w,.0024,0x514b40,'rubber',48,4)
        ring(x+s*w*.92,r,z,r-w*1.41,.0022,0x231f1a,'rubber',48,4)
        for(let i=0;i<6;i++){
          const a=i*tau/6,Y=r+hub*.63*sin(a),Z=z+hub*.63*cos(a)
          rod([s*.082,Y,Z],[s*.092,Y,Z],.006,0x58473a,'paint',6)
        }
      })
    }
    ring(x,r,z,rim+.002,w*.42,alloy,'metal',32)
    if(!cycle) sides(s=>{
      ring(x+s*w*.83,r,z,rim+w*.47,.0055,dark,'rubber',32,4)
      ring(x+s*w*.58,r,z,rim+.004,.008,0xbeb6a1,'paint',40,4)
    })
    const axle=(half,radius,c,n=16)=>rod([x-half,r,z],[x+half,r,z],radius,c,'metal',n)
    axle(cycle?.055:.074,hub,alloy)
    axle(cycle?.08:.105,.013,tin,6)
    axle(cycle?.064:.085,hub*.77,0x676055)
    if(scooter){
      axle(.031,rim,alloy,24)
      for(let i=0;i<8;i++){
        const a=i*tau/8, y=r+.093*sin(a), zz=z+.093*cos(a)
        rod([x-.034,y,zz],[x+.034,y,zz],.016,dark,'rubber',7)
      }
    }else{
      // Tangential lacing pattern, alternating hub flanges.
      for(let i=0;i<36;i++){
        const a=i*tau/36, b=a+(i%2?-.97:.97)
        rod([x+((i%4<2)?1:-1)*(cycle?.043:.053),r+hub*cos(b),z+hub*sin(b)],
          [x,r+rim*cos(a),z+rim*sin(a)],cycle?.00155:.00195,i%5===1?0x736556:alloy,i%3?'paint':'metal',3)
      }
    }
  }
  g.plates=[]
  function plate(y,z,rear=false){
    const id='UP 65 '+pick(['AL','CT','B','AS','DM','P'])+' '+Math.floor(g.random()*8999+1000)
    const w=.222,h=rear?.088:.058
    box(0,y,z,w+.01,h+.008,.014,dark)
    function paint(ctx,W,H,number){
      ctx.fillStyle='#e7e1cb';ctx.fillRect(0,0,W,H)
      ctx.fillStyle='#201c17';ctx.textAlign='center';ctx.textBaseline='middle'
      if(number!=null){
        ctx.font='700 '+H*1.08+'px Noto, sans-serif'
        ctx.textBaseline='alphabetic'
        ctx.fillText(String.fromCharCode(2406+number),W/2,H*.87,W*.9)
        return
      }
      ctx.font='bold '+H*(rear?.51:.66)+'px sans-serif'
      if(rear){
        ctx.fillText(id.slice(0,-4),W/2,H*.27,W*.90)
        ctx.fillText(id.slice(-4),W/2,H*.76,W*.85)
      }else ctx.fillText(id,W/2,H*.53,W*.91)
    }
    const repaint=g.sign(...point([0,y,z+(rear?.012:-.012)]),w,h,rear?PI:0,paint)
    if(repaint)g.plates.push(number=>repaint((ctx,W,H)=>paint(ctx,W,H,number)))
  }
  function rack(y,z,w=.171){
    for(let i=-2;i<=2;i++)rod([i*w/2,y,z-.145],[i*w/2,y,z+.145],i%2?.006:.009)
    for(let i=-1;i<=1;i++)rod([-w,y,z+.14*i],[w,y,z+.14*i],.009)
  }
  function handles(y,z,motor=true){
    for(let s of [-1,1]){
      const x=s*(motor?.34:.29)
      bar([[0,y-.03,z],[.35*x,y-.023,z],[.54*x,y+.047,z+.04],[x,y+.05,z+.11]],.013)
      rod([.68*x,y+.047,z+.06],[x*1.024,y+.05,z+.11],.019,soot,'rubber')
      rod([.66*x,y+.047,z+.058],[.71*x,y+.047,z+.065],.029,dark)
      bar([[.66*x,y+.047,z+.06],[.64*x,y+.033,z+.005],[x,y+.038,z+.05]],.006)
      ball(x,y+.038,z+.05,.01,.01,.01,tin,'metal',6)
      bar([[.65*x,y+.028,z+.028],[.44*x,y+.01,z-.064],[.16*x,y-.06,z-.13],
           [-.24*x,y-.16,z-.08],[-.08*x,y-.29,z-.07],[0,y-.32,z-.093]],.004,soot,'rubber',4)
      if(motor && (s===1||g.random()>.34)){
        const yy=y+.249+g.random()*.06
        if(hero&&s===-1)continue
        bar([[.68*x,y+.05,z+.05],[.63*x,y+.16,z+.02],[.92*x,yy,z]],.007,tin)
        ball(x,yy,z,.067,.048,.026,soot,'rubber',9)
        ball(x,yy,z+.013,.06,.041,.017,glass,'metal',9)
      }
    }
  }
  function lamp(y,z,r){
    rod([0,y,z+.057],[0,y,z],r,steel,'metal',20,r*1.05)
    ball(0,y,z,r*.948,r*.94,.028,0x827e70,'glass',20)
    rod([0,y,z-.014],[0,y,z-.016],r*.80,0xaaa695,'paint',18)
    ball(0,y,z-.025,r*.23,r*.19,.006,0xbfb5a2,'paint',9)
    for(let i=-3;i<=3;i++){
      let d=r*i*.23, h=Math.sqrt(r*r-d*d)
      rod([d,y-h*.86,z-.021],[d,y+h*.86,z-.021],.0014,0x716b5b,'paint',4)
    }
  }
  function tail(y,z,w){
    box(0,y,z,w*.83,.10,.064,dark,'rubber')
    box(0,y,z+.03,w*.74,.074,.034,0xad2113,'clean')
    box(0,y-.022,z+.048,w*.52,.012,.004,0xec4926,'clean')
    sides(s=>{
      let x=s*w*.66
      rod([0,y,z],[x,y,z],.012,dark)
      box(x,y,z,.068,.059,.065,soot)
      box(x,y,z+.033,.064,.053,.014,0xe58318,'clean')
    })
  }
  function stand(){
    let x=tilt>0?-.255:.255
    let h=-x*Math.tan(tilt)
    rod([x,h,.19],[0,.26,.05],.012,0x403632,'paint')
    box(x,h,.19,.072,.012,.047,soot)
  }
  function saddleCover(color){
    // Cloth draped over a passenger seat, tucked around the grab rail.
    if(g.bake)return
    shell(24,23,(u,v)=>{
      let a=(u-.5)*2, t=abs(a)
      let wave=sin(v*36+1.9*a)*.009+cos(v*23-a*4)*.006
      let x=Math.sign(a)*(Math.min(t,.62)*.272+wave*t+.055*Math.max(t-.62,0))
      let z=(hero?.036:.191)+(hero?.665:.428)*v+.052*sin(3*a+v*1.7)+.046*a
      let y=.839+.019*v+wave+.007*cos(a*42-v*7)+.022*sin(v*9.3+a*.3)
      y-=Math.max(t-.61,0)*(.32+.23*v+.121*sin(11*v+1.1)-.13*a)
      return [x,y,z]
    },(i,j)=>[2,5,21].includes(j)?0x867864:color,'fabric')
  }
  function motorcycle(color){
    const stripe=pick([0xb99a68,0xa9b9c5,0xc23521,0xf4d79b])
    const f=-.632, back=.632, r=.319
    wheel(0,back,r,.048,'m')
    guard(0,r,back,.344,.069,-1.1,1.37,tin,'metal')
    box(0,.346,.974,.145,.2,.015,soot,'rubber',.086)
    sides(s=>{
      const x=s*.095
      const top=[x,.709,.451]
      bar([[x,r,back],[x,.32,-.11],[x,.435,-.32],[0,.87,-.46],[x,.68,.02],top,[x,.68,.778]],.023,dark)
      rod([x,.33,.12],top,.018,dark)
      rod([x,.34,back],top,.027,steel)
      rod([x,.525,.545],top,.039,color,'paint')
      let spring=[]
      for(let j=0;j<=56;j++){
        let t=j/56
        spring.push([x+.036*cos(t*14*PI),.352+t*.175,.622-t*.078+.036*sin(t*14*PI)])
      }
      bar(spring,.005,tin,'metal',4)
      bar([[x,.659,.62],[s*.143,.77,.665],[s*.16,.776,.893]],.012)
      for(let zz of [.005,.329])rod([x,.29,zz],[x*2.44,.29,zz],.022,soot,'rubber')
      // Enamel side panel and printed stripe
      ball(x,.573,.203,.046,.115,.198,color,'paint',10)
      bar([[x*1.4,.596,.104],[x*1.5,.584,.22],[x*1.34,.602,.31]],.006,stripe,'paint')
    })
    rack(.78,.824,.16)
    // Finned single cylinder, crankcase, intake, chain case and exhaust
    rod([-.138,.373,.018],[.138,.373,.018],.117,tin,'metal',16)
    sides(s=>{
      rod([s*.125,.373,.018],[s*.152,.373,.018],.071,steel,'metal',14,.064)
      for(let i=0;i<6;i++){
        let a=tau*i/6,y=.373+.093*cos(a),z=.018+.093*sin(a)
        rod([s*.135,y,z],[s*.148,y,z],.007,dark,'metal',6)
      }
    })
    box(0,.46,-.136,.16,.22,.147,soot,'paint',-.31)
    for(let i=0;i<10;i++)box(0,.39+.019*i,-.094-.0065*i,.184+.014*sin(i*.35),.008,.15,i%3?0x726f64:0x49453e,'paint',-.31)
    ball(0,.583,-.16,.116,.056,.099,0x786d5a,'paint',12)
    bar([[0,.57,-.192],[0,.64,-.17],[0,.677,-.061]],.012,dark,'rubber')
    bar([[0,.5,-.194],[0,.44,-.292],[0,.297,-.27],[.079,.22,-.14],[.16,.221,.18]],.025,tin)
    rod([.16,.221,.154],[.166,.288,.36],.026,steel,'metal',12,.054)
    rod([.166,.288,.36],[.166,.35,.901],.054,steel,'metal',14)
    rod([.166,.35,.901],[.166,.351,.905],.041,soot)
    rod([-.106,.34,.09],[-.106,r,back],.058,dark)
    // Stepped bench and tank with coach lines
    body([[-.114,.76,0,0],[-.045,.75,.107,.063],[.171,.74,.145,.065],
          [.44,.778,.156,.062],[.674,.783,.137,.055],[.714,.785,0,0]],leather,'rubber',0,.62)
    box(0,.783,.404,.308,.125,.042,soot,'rubber',-.08)
    body([[-.47,.781,0,0],[-.41,.771,.133,.101],[-.326,.766,.172,.123],
          [-.20,.765,.161,.11],[-.084,.746,.119,.081],[.024,.724,0,0]],color,'paint')
    rod([0,.883,-.289],[0,.895,-.289],.046,steel,'metal',12)
    sides(s=>{
      bar([[s*.133,.784,-.405],[s*.173,.759,-.329],[s*.162,.75,-.20],[s*.12,.712,-.084]],.009,stripe,'paint')
      ball(s*.167,.79,-.281,.013,.018,.047,steel,'metal',7)
    })
    if(color===0x202b30||color===0x302a25)saddleCover(color===0x202b30?0x48443d:0x80513a)
    if(!g.bake){
      // Auxiliary rail around the motor, folded kick lever, loom and brake lines
      sides(s=>{
        bar([[s*.112,.548,-.338],[s*.198,.505,-.343],[s*.241,.413,-.321],[s*.233,.272,-.255],[s*.158,.21,-.141],[s*.111,.216,.015]],.013,0x675c4d,'paint',7)
        bar([[s*.17,.31,.045],[s*.188,.35,.109],[s*.184,.491,.201],[s*.238,.5,.21]],.009,tin)
        rod([s*.175,.491,.205],[s*.242,.5,.212],.015,soot,'rubber')
        bar([[s*.091,.592,-.181],[s*.116,.55,-.099],[s*.106,.518,.022],[s*.123,.407,.077]],.009,soot,'rubber')
        bar([[s*.071,.641,-.14],[s*.092,.602,-.202],[s*.114,.562,-.23],[s*.118,.371,-.19],[s*.123,.31,-.146]],.005,0x41372b,'paint')
        for(let j=0;j<4;j++){
          let z=.019*j-.197
          rod([s*.099,.383,z+.052],[s*.099,.57,z],.004,j%2?0x504b40:0x977b56,'paint')
        }
        rod([s*.036,.422,-.291],[s*.058,.683,-.362],.019,0x36312a,'paint')
      })
      if(hero){
        bar([[-.072,.485,-.241],[-.102,.345,-.26],[-.143,.257,-.207],[-.166,.216,-.094],[-.186,.216,.105]],.024,0x79664d,'paint',10)
        rod([-.186,.216,.105],[-.19,.236,.315],.025,0x7c7565,'metal',12,.056)
        rod([-.19,.236,.315],[-.195,.337,.985],.056,0xa59988,'metal',16)
        rod([-.195,.337,.985],[-.195,.34,.996],.041,0x26211b,'rubber')
        for(let z of [.34,.81,.96]){
          let y=.236+.15*(z-.315)
          rod([-.193,y,z],[-.193,y+.003,z+.019],.058,0x857663,'paint',16)
        }
        bar([[-.119,.537,.42],[-.18,.392,.522],[-.196,.279,.615]],.013,tin)
      }
    }
    pivot=f;steer=(g.random()-.56)*.92
    if(hero)steer=-.235
    wheel(0,f,r,.045,'m')
    let finish=pick([color,steel])
    guard(0,r,f,.338,.064,-1.09,1.36,hero?0x8d897e:finish,hero||finish===color?'paint':'metal')
    sides(s=>{
      const x=s*.079
      rod([x,.283,f-.01],[x,.615,-.539],.028,0xaca799,'paint',10)
      for(let j=0;j<8;j++)rod([x,.671+.012*j,-.525+j*.003],[x,.678+.012*j,-.523+j*.003],.027,0x26221e,'rubber')
      rod([x,.61,-.541],[x,.636,-.533],.032,0x6a5440,'paint')
      bar([[x,.346,f],[s*.07,.517,-.79],[s*.053,.575,-.853]],.005,0x6c6559,'paint')
      bar([[x,.344,f],[x,.449,-.512],[s*.131,.611,-.464],[s*.117,.868,-.488],[s*.204,1.07,-.374]],.005,soot,'rubber')
      rod([x,.615,-.539],[x,.994,-.434],.021,steel)
      rod([x,.767,-.50],[x,.941,-.449],.037,color,'paint')
      rod([x,.36,f],[x,.529,-.352],.005,tin)
      rod([x,.901,-.554],[s*.185,.901,-.554],.011,dark)
      ball(s*.179,.901,-.554,.041,.034,.042,0xda6b13,'clean',8)
      rod([s*.049,.96,-.509],[s*.049,1.05,-.483],.046,soot,'rubber',10)
    })
    box(0,.967,-.44,.199,.05,.063,dark)
    if(hero){
      shell(42,13,(u,v)=>{
        let a=tau*u, radius=.103+.021*sin(v*PI)+.007*sin(5*a+v)
        return [radius*cos(a),.871+.182*v+.021*cos(a*3),-.536+.063*v+radius*sin(a)]
      },0x393630,'rubber')
    }
    ball(0,.896,-.535,.108,.108,.097,soot)
    lamp(.896,-.607,.096)
    plate(.748,-.596)
    handles(1.042,-.438)
    steer=0
    tail(.661,.929,.25)
    plate(.553,.992,true)
    stand()
  }
  function scooter(color){
    const r=.217,f=-.578,b=.603,cream=pick([0x978e75,0xbbb192,0xb2afab])
    wheel(0,b,r,.046,'s')
    rod([0,.24,.097],[0,.25,.604],.097,dark)
    rod([.12,.239,.275],[.123,.247,.792],.066,tin,'metal',12)
    rod([.123,.247,.79],[.123,.247,.823],.05,soot)
    rod([-.125,.24,.216],[-.125,.219,b],.082,tin)
    // Pressed steel engine cowling, side vents, side bars and passenger rail
    body([[-.028,.432,.012,.018],[.07,.46,.146,.208],[.272,.509,.207,.194],
          [.6,.552,.184,.183],[.777,.517,.125,.161],[.86,.525,0,0]],color,'paint',0,.72)
    sides(s=>{
      body([[.083,.47,0,0],[.15,.47,.049,.096],[.343,.487,.077,.158],[.563,.486,.074,.145],
            [.78,.494,.048,.113],[.803,.514,0,0]],color,'paint',.162*s,.82)
      for(let i=0;i<5;i++){
        let z=.475+i*.038,x=s*(.242-i*.003)
        bar([[x,.512,z],[x,.465,z+.023],[x*.956,.441,z+.025]],.007,dark,'rubber',4)
      }
      bar([[s*.187,.287,.079],[s*.241,.373,.256],[s*.253,.371,.651],[s*.202,.395,.845],[0,.426,.871]],.012)
      bar([[s*.162,.659,.375],[s*.183,.716,.588],[s*.158,.808,.814],[0,.808,.824]],.014)
      bar([[s*.178,.27,-.274],[s*.189,.328,-.404],[s*.194,.669,-.522],[s*.189,.879,-.441],[s*.09,.928,-.426]],.011,tin)
    })
    body([[-.052,.719,0,0],[-.011,.718,.112,.049],[.23,.72,.151,.068],
          [.44,.743,.169,.069],[.667,.75,.145,.071],[.726,.737,0,0]],leather,'rubber',0,.57)
    box(0,.738,.31,.325,.142,.042,soot,'rubber',-.09)
    box(0,.392,.836,.158,.271,.029,soot,'rubber')
    tail(.622,.825,.21)
    if(close){
      rack(.826,.797,.157)
      for(let i=0;i<5;i++)box(0,.601+i*.011,.878,.137,.0025,.004,0x581d14)
      for(let i=0;i<2;i++)bar([[-.169,.798,.689+i*.061],[-.062,.846,.702+i*.061],[.15,.835,.723+i*.061],[.2,.586,.675+i*.061]],.005,0x3f372f,'rubber')
      sides(s=>{
        bar([[s*.11,.746,.648],[s*.157,.681,.716],[s*.171,.591,.755],[s*.17,.466,.753],[s*.143,.419,.783],[0,.423,.875]],.009,tin)
        bar([[s*.172,.574,.209],[s*.21,.608,.338],[s*.21,.606,.527],[s*.178,.594,.691]],.004,0x857867,'paint')
        ball(s*.202,.534,.311,.016,.024,.056,0x766751,'metal',8)
      })
    }
    plate(.446,.869,true)
    box(0,.222,-.108,.368,.067,.532,color)
    box(0,.263,-.108,.335,.022,.503,soot,'rubber')
    for(let i=-4;i<=4;i++) rod([i*.034,.275,-.308],[i*.034,.275,.051],.004,cream)
    // Leg shield sweeping out over the mudguard
    shell(12,15,(u,v)=>{
      let x=2*u-1
      return [x*(.184+.027*sin(v*PI)-.042*Math.pow(v,8)),.215+v*.709,
              -.32-.132*sin(v*2.119)+x*x*.033-.046*Math.pow(sin(v*PI),5)]
    },color)
    sides(s=>bar(Array.from({length:16},(_,i)=>{
      const v=i/15
      return [s*(.184+.027*sin(v*PI)-.042*Math.pow(v,8)),.215+v*.709,
              -.287-.132*sin(v*2.119)-.046*Math.pow(sin(v*PI),5)]
    }),.008,steel))
    rod([0,.342,-.427],[0,.942,-.396],.087,color,'paint',12,.054)
    box(0,.692,-.512,.099,.307,.047,cream,'paint',.11)
    for(let i=0;i<5;i++)box(0,.711-.023*i,-.546,.066,.009,.011,dark)
    plate(.837,-.541)
    pivot=f;steer=(g.random()-.39)*.79
    wheel(0,f,r,.046,'s')
    guard(0,r,f,.244,.104,-1.32,.928,color)
    rod([-.082,r,f],[-.082,.645,-.441],.038,tin)
    rod([-.082,.24,f+.047],[-.082,.457,f+.008],.028,steel)
    bar([[0,.414,f+.046],[0,.624,f+.121],[0,.972,f+.164]],.044,color,'paint')
    handles(.977,-.419)
    body([[-.548,1.015,.093,.063],[-.504,1.017,.177,.077],[-.389,1.017,.207,.072],
          [-.321,1.021,0,0]],color,'paint',0,.67)
    lamp(1.019,-.561,.079)
    ball(0,1.088,-.392,.072,.016,.051,soot,'glass')
    sides(s=>box(s*.154,1.012,-.503,.057,.048,.026,0xee921c,'clean'))
    steer=0
    stand()
  }
  function bicycle(color,cab=false){
    const r=.343,f=-.57,b=cab?1.198:.575
    const saddle=pick([0x533629,0x241e17,0x342721])
    // Lugged diamond frame shared by roadsters and passenger cycles
    const head=[0,.793,-.376], bottom=[0,.285,.08], seat=[0,.804,.165]
    rod(head,seat,.014,color,'paint')
    rod(bottom,seat,.017,color,'paint')
    rod(bottom,[0,.676,-.42],.018,color,'paint')
    rod([0,.618,-.446],[0,.847,-.361],.021,color,'paint')
    rod(seat,[0,.91,.187],.014)
    body([[.044,.92,0,0],[.082,.912,.035,.026],[.19,.909,.081,.033],
          [.267,.917,.091,.041],[.291,.921,0,0]],saddle,'rubber',0,.68,10)
    rod([-.086,.285,.08],[.086,.285,.08],.023,tin)
    ring(.064,.285,.08,.096,.008,steel,'metal',20)
    sides(s=>{
      rod([.064,.285,.08],[.064,.285+.092*s,.08],.006)
      let pedal=[s*.083,.285+s*.11,.08-s*.106]
      rod([s*.083,.285,.08],pedal,.011,tin)
      box(s*.135,pedal[1],pedal[2],.108,.019,.064,soot,'rubber')
      bar([[.064,.285+s*.094,.08],[.064,r+s*.046,b]],.005,soot)
      rod([0,.285,.08],[s*.061,r,b],cab?.025:.011,color,'paint')
      rod([0,.777,.163],[s*.061,r,b],.009,color,'paint')
    })
    if(!cab){
      wheel(0,b,r,.018,'c')
      guard(0,r,b,.361,.032,-1.2,1.62,color)
      rack(.744,b,.084)
      if(!g.bake&&(color===0x252721||color===0x34433d)){
        // Welded vegetable basket lashed to a cycle carrier.
        for(let i=0;i<9;i++){
          let y=.75+i*.025,w=.126+i*.006,d=.129+i*.004
          bar([[-w,y,b-d],[-w,y,b+d],[w,y,b+d],[w,y,b-d],[-w,y,b-d]],.0036,tin)
        }
        for(let i=-4;i<=4;i++)sides(s=>{
          rod([i*.0315,.75,b+s*.129],[i*.0435,.95,b+s*.161],.0028,steel,'metal',4)
          rod([s*.126,.75,b+i*.032],[s*.174,.95,b+i*.04],.0028,steel,'metal',4)
        })
      }
      sides(s=>{
        bar([[s*.062,r,b],[s*.077,.74,b+.106],[s*.069,.746,.272],[0,.752,.158]],.006,color,'paint')
        rod([s*.064,r,b],[s*.024,.461,b+.337],.003)
      })
      box(0,.462,b+.348,.048,.05,.015,0x9b1e0a)
      rod([tilt>0?-.257:.257,.257*abs(Math.tan(tilt)),.32],[-.019,.294,.15],.009,dark)
    }
    pivot=f;steer=cab?.053:(g.random()-.52)*.82
    wheel(0,f,r,.018,'c')
    guard(0,r,f,.358,.031,-.755,1.212,color)
    sides(s=>{
      bar([[s*.055,r,f],[s*.044,.428,f+.074],[s*.026,.67,-.421],[0,.756,-.394]],.012,color,'paint')
      rod([s*.055,r,f],[s*.024,.497,-.249],.003)
      rod([s*.03,.655,-.426],[s*.041,.532,-.46],.013,steel)
    })
    rod([0,.846,-.362],[0,.98,-.322],.013)
    handles(.992,-.331,false)
    ball(.126,1.074,-.286,.032,.028,.032,tin,'metal',7)
    steer=0
  }
  function rickshaw(){
    const yellow=0xe7a622, red=0xa52e19, green=0x285947
    bicycle(yellow,true)
    rod([-.504,.342,1.198],[.504,.342,1.198],.034,dark)
    box(0,.477,.956,.852,.089,1.085,yellow)
    for(let i=-4;i<=4;i++)box(i*.092,.529,.645,.087,.026,.457,0x735133)
    box(0,.708,1.155,.836,.369,.627,green)
    box(0,.91,1.155,.848,.108,.635,red,'fabric')
    box(0,1.207,1.436,.858,.596,.087,red,'fabric',.095)
    box(0,1.207,1.486,.868,.604,.043,yellow,'paint',.095)
    for(let i=-4;i<=4;i++)box(i*.089,1.202,1.375,.008,.536,.005,yellow,'paint',.095)
    sides(s=>{
      const x=s*.51
      wheel(x,1.198,.343,.022,'c')
      guard(x,.343,1.198,.372,.061,-1.24,1.44,yellow)
      rod([x,.351,1.198],[x*.74,.497,1.42],.023,green)
      bar([[x*.807,.492,.432],[x*.841,1.107,.846],[x*.841,1.162,1.301],[x*.813,1.23,1.408]],.019,yellow)
      box(x*.84,1.158,1.086,.073,.053,.432,red,'fabric')
      bar([[x*.8,.804,1.424],[x*.92,1.49,1.534],[x*.95,1.802,1.522]],.017,yellow)
      bar([[x*.8,.804,1.424],[x*.924,1.796,.688]],.014,tin)
      bar([[x*.806,.534,1.447],[x*.885,1.414,1.48],[x*.939,1.8,1.13]],.01,tin)
    })
    // Waxed canvas hood, stitch lines over the supporting hoops and fringe
    const hood=(u,v)=>{
      let a=(u-.5)*PI
      return [.508*sin(a),1.774+.224*cos(a)-.041*abs(sin(PI*v*2)),.634+.958*v]
    }
    shell(24,16,hood,(u,v)=>u%6===1?yellow:0x804e34,'fabric')
    for(let v of [0,.5,1]) bar(Array.from({length:25},(_,i)=>hood(i/24,v)),.011,yellow)
    shell(24,3,(u,v)=>{
      let [x,y,z]=hood(u,0)
      return [x,y-v*(.076+.023*sin(21*PI*u)),z-.009*v]
    },(u)=>u%2?red:yellow,'fabric')
    for(let i=0;i<4;i++){
      let v=i/3
      rod([-.436,.95+.171*v*3,1.497+.047*v],[.436,.95+.171*v*3,1.497+.047*v],.011,red,'paint')
    }
    for(let i=-3;i<=3;i++){
      const x=i*.114
      rod([x,1.213,1.521],[x,1.213,1.529],.044,green,'paint',9)
      rod([x,1.213,1.528],[x,1.213,1.534],.028,red,'paint',9)
    }
    box(0,.695,1.493,.803,.243,.064,red)
    g.sign(0,.696,1.53,.76,.186,PI,(ctx,W,H)=>{
      ctx.fillStyle='#df9a1b';ctx.fillRect(0,0,W,H)
      ctx.fillStyle='#6f1515';ctx.font='bold '+H*.72+'px sans-serif';ctx.textAlign='center'
      ctx.fillText('जय माँ गंगा',W/2,H*.8,W*.90)
    })
    sides(s=>ball(.382*s,.694,1.532,.027,.036,.014,0xaf190d,'clean',8))
  }
  function park(draw,x,z,angle,color,lean=.115){
    tilt=lean; hero=color===0x202b30;close=hero||color===0xaba18b||color===0x632824||color===0x29303a
    g.group(x,0,z,angle,()=>{
      draw(color)
      if(draw===rickshaw){
        g.block(0,.997,1.075,1.207)
        g.block(0,-.239,.369,1.324)
      }else{
        // Small separate footprints keep the corners free on angled parking.
        const w=draw===bicycle?.246:draw===scooter?.486:.395
        g.block(-lean,-.524,.506,.41)
        g.block(-lean*.51,.026,w,.718)
        g.block(-lean*.46,.588,w*.89,.531)
      }
    })
  }
  g.lane(1)
  park(scooter,.508,10.65,-.035,0x5c4944,.071)
  g.lane(2)
  park(motorcycle,1.158,1.306,PI-.096,0x29303a,-.094)
  park(scooter,-1.13,2.873,-.245,0xc1b69d,-.095)
  park(bicycle,-1.115,11.236,PI+.213,0x33463d,.091)
  g.lane(3)
  park(motorcycle,1.081,3.273,-.55,0x202b30,.126)
  park(motorcycle,1.095,5.991,.772,0x632824,.132)
  park(bicycle,1.26,7.87,.658,0x252721,.109)
  park(motorcycle,1.224,9.654,.595,0x302a25,.138)
  park(scooter,1.237,11.803,PI-.558,0x59716f,-.107)
  park(motorcycle,1.197,14.06,.627,0x21282e,.171)
  park(bicycle,1.314,15.91,.589,0x33342b,.145)
  park(motorcycle,1.125,17.84,.739,0x3a3835,.097)
  park(bicycle,1.212,19.79,.698,0x513725,.125)
  park(bicycle,-1.371,15.045,-.489,0x252a29,-.083)
  park(motorcycle,-1.168,17.493,-.652,0x2b3431,-.13)
  g.lane(5)
  park(scooter,1.981,3.75,PI-.287,0xaba18b,-.134)
  park(scooter,2.19,5.403,.339,0x852822,.104)
  park(rickshaw,-1.209,8.581,PI+.053,0,0)
  park(scooter,2.327,12.737,.412,0xe2dabc,.136)
  park(motorcycle,2.09,15.047,.608,0x2b3131,.097)
  park(bicycle,-2.257,17.211,-.352,0x34433d,-.108)
}
