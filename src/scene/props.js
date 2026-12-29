// Built at human scale. Positive local z points into each street.
export function build(g) {
  const {box,ball,ring,rod,line,tri,group,block,sign,light,random:r} = g;
  const {PI,cos,sin}=Math, tau=2*PI, pick=a=>a[Math.floor(r()*a.length)];
  const white=0xffffff, iron=0x72736a, brass=0xc69b42, coir=0xb19262;
  function quad(a,b,c,d,col,m){tri(a,b,c,col,m);tri(a,c,d,col,m)}
  // Closed or open profiles with a shared seam and optional cloth displacement.
  function skin(n,count,sample,col,m) {
    let prev;
    for(let i=0;i<count;i++) {
      const row=Array.from({length:n},(_,j)=>sample(i,j*tau/n,j));
      if(prev)for(let j=0;j<n;j++){
        const k=(j+1)%n;
        quad(prev[j],prev[k],row[k],row[j],typeof col==='function'?col(i,j):col,m);
      }
      prev=row;
    }
  }
  function profile(x,y,z,p,col,m,n=12){
    skin(n,p.length,(i,a)=>[x+p[i][1]*cos(a),y+p[i][0],z+p[i][1]*sin(a)],col,m);
  }
  function pail(x,y,z,c,s=1) {
    const h=.31*s,R=.16*s;
    profile(x,y,z,[[0,R*.73],[h*.88,R*.98],[h*.9,R*1.06],[h,R*1.06],[h,R],[h*.1,R*.71],[h*.1,0]],c,'clean',16);
    line(Array.from({length:12},(_,j)=>[x-R*1.07*cos(j*PI/11),y+.91*h-.105*s*sin(j*PI/11),z-R*sin(j*PI/11)]),.004*s,0x949494,'metal');
    ring(x,y+.76*h,z,R*.95,.004*s,'y',c,'paint',16,4);
  }
  function pump() {
    block(1.16,3.9,.94,2.82);
    box(1.14,.085,3.9,.99,.17,2.8,white,'concrete');
    box(1.13,.35,5.24,.99,.7,.13,0xedead8,'concrete');
    box(1.13,.37,2.58,1,.74,.16,0xdad3b7,'concrete');
    box(.699,.34,3.14,.12,.68,1.06,0x99978c,'plaster');
    box(.7,.684,3.1,.145,.047,1.18,white,'stone');
    box(1.538,.32,3.9,.154,.64,2.66,0xcac8ba,'concrete');
    rod([1.103,.167,3.3],[1.103,.21,3.3],.39,0x292e21);
    profile(1.103,.165,3.3,[[0,.428],[.27,.414],[.29,.422],[.31,.399],[.31,.327],[.277,.31],[0,.319]],white,'stone',26);
    group(.89,.17,4.41,0,()=>{
      const body=0x678077;
      profile(0,0,0,[[0,.163],[.04,.16],[.08,.098],[.14,.092],[.16,.065],[.62,.061],[.625,.083],[.665,.084],[.67,.061],[.98,.06],[1.02,.081],[1.04,.081],[1.04,.025]],body,'paint',16);
      for(let i=0;i<6;i++) {
        const a=i*PI/3,x=.123*cos(a),z=.123*sin(a);
        rod([x,.04,z],[x,.064,z],.014,iron,'rust',6);
      }
      rod([-.04,.837,0],[-.358,.794,0],.046,body);
      rod([-.36,.808,0],[-.36,.728,0],.049,body);
      ring(-.36,.727,0,.042,.009,'y',iron,'metal',12);
      rod([0,.96,0],[0,1.24,0],.017,iron,'metal');
      for(const z of [-.044,.044]){
        box(.071,1.10,z,.143,.24,.019,body,'paint',0,0,-.49);
        box(.169,1.191,z,.193,.079,.023,body);
      }
      rod([.13,1.2,-.082],[.13,1.2,.082],.026,iron,'rust');
      g.mark("handle",()=>{
      line([[0,1.244,0],[.14,1.203,0],[.269,1.11,0],[.399,.912,0],[.437,.752,0],[.47,.601,0]],.025,iron,'rust',8);
      rod([.45,.69,0],[.485,.46,0],.032,0x37312c,'rubber');
      })
      ring(0,.55,0,.066,.01,'y',0xdd7a2b,'fabric',12);
    });
    pail(.514,.004,4.41,0x166897);
    pail(.794,.172,4.879,0xa53229,.44);
    ring(.7,.242,4.88,.048,.009,'z',0xa53229,'clean',12);
    line([[1.471,.26,4.16],[1.39,.2,4.12],[1.36,.22,4.61],[1.25,.183,4.75],[.9,.20,4.92],[.72,.194,4.76],[.594,.078,4.72],[.389,.019,4.751],[.266,.019,4.94]],.017,0x4e7354,'rubber');
    for(let i=0;i<4;i++) ring(1.18,.19+i*.032,4.317,.253,.017,'y',0x4e7354,'rubber',16,4);
  }
  function plants(x,y,z,side,s=1){
    group(x,y,z,side*PI/2,()=>{
      for(let branch=0;branch<9;branch++){
        const a=r()*tau,D=.08+r()*.31,H=.1+r()*.56;
        let pt=[0,0,0];
        for(let j=1;j<=7;j++){
          const t=j/7,dx=s*t*D*cos(a),dy=s*(H*t-.23*t*t),dz=-s*t*(.16+D*Math.abs(sin(a)));
          const curr=[dx,dy,dz];
          if(j%2===0 || j===7) {rod(pt,curr,.005*s,0x5a5130,'paint',4,.003*s);pt=curr;}
          const u=a+j*PI,L=(.055+r()*.136)*s,X=L*cos(u),Z=L*sin(u);
          const mid=[dx+X*.41,dy+.021*s,dz+Z*.41],end=[dx+X,dy-.065*s,dz+Z];
          const c=pick([0x657326,0x586a25,0x436122,0x355126,0x8a8e38]);
          for(let k of [-.27,.27]) {
            const v=[mid[0]+Z*k,mid[1]-.017*s,mid[2]-X*k];
            tri(curr,mid,v,c,'fabric');tri(end,mid,v,c,'fabric');
          }
        }
      }
    });
  }
  const papers=[0xd6cfb4,0xbbb79e,0xe6dfda,0xa38660,0x675342,0xe7ddbe,0x87764a];
  const plastic=[0xac2b23,0x205878,0x3f8572,0xb6c0b5,0xc88218,0xa4a59d,0x25221d,0x932d45];
  function wrapper(x,y,z,size,foil=false){
    const pickCol=pick(foil?plastic:papers),col=size===.158?0xc64118:pickCol;
    group(x,y,z,r()*tau,()=>{
      const p=[],h=size*.36;
      for(let j=0;j<=4;j++){
        const xx=size*(j*.25-.5);
        p.push([[-h,.004+r()*h*.42,xx],[0,.004+r()*h*.42,xx],[h,.004+r()*h*.42,xx]]);
        if(j>0)for(let k=0;k<2;k++)quad(p[j-1][k],p[j-1][k+1],p[j][k+1],p[j][k],foil&&j===3?pick(papers):col,foil?'clean':'fabric');
      }
      if(foil) {
        box(.0001,h*.434,-.203*size,h*1.52,.001,.013,pick([0xeee8cb,0xe98017,0x17194c]));
        for(let k=0;k<4;k++)box(h*(k-1.5)*.24,h*.455,-.193*size,h*.16,.001,.012,0xfaf7e4);
      }
    });
  }
  function scraps(x,z,num,range){
    for(let i=0;i<num;i++){
      const d=z+(r()-.5)*range;
      wrapper(x+(r()-.5)*.32,g.floor(d)+r()*.02,d,.042+r()*.167,r()<.47);
    }
  }
  function broom(x,z,side) {
    const a=[x,.011,z],b=[x+.043*side,.42,z+.15],c=[x+.166*side,1.013,z+.387];
    for(let i=0;i<44;i++) {
      const t=r()-.5;
      rod([a[0]+r()*.064,a[1]+r()*.029,a[2]+t*.36],[b[0]+r()*.034,b[1],b[2]+t*.03],.006,pick([coir,0x998054,0xc1a772]),'fabric',4,.003);
    }
    rod(b,c,.025,coir,'paint',9,.015);
    rod([x+.046*side,.39,z+.14],[x+.062*side,.479,z+.173],.034,0x7e2924);
  }
  function slippers(x,z,side){
    for(let j of [-1,1])group(x,.015,z+j*.093,side*PI/2+j*.18,()=>{
      ball(0,0,.059,.045,.014,.079,0x29383a,'rubber');
      ball(0,0,-.046,.056,.015,.09,0x27363e,'rubber');
      line([[-.043,0,.026],[-.041,.034,-.027],[.009*j,.04,-.087],[.04,.03,-.032],[.042,0,.023]],.009,0x98765c);
      rod([.009*j,0,-.083],[.009*j,.04,-.087],.008,0x68402d);
    });
  }
  function bulb(x,y,z){
    rod([x+.22,y+.22,z],[x,y+.22,z],.011,iron);
    rod([x,y+.22,z],[x,y,z],.008,0x302922);
    rod([x,y+.07,z],[x,y,z],.035,0x373536);
    profile(x,y,z,[[.03,.039],[-.015,.128],[-.018,.128],[.024,.033]],0xc1c1a8,'metal');
    ball(x,y-.044,z,.045,.061,.045,0xffde96,'glow');
    light(x,y-.081,z,0xffbf73,.79);
  }
  function shrine(){
    const base=g.floor(6.8)+.83, red=0xc4441e, dark=0x87211a;
    group(1.35,base,6.8,PI/2,()=>{
      box(0,.4,-.052,.84,1.05,.147,red,'plaster');
      box(0,.433,-.13,.597,.856,.026,0x6f1b11);
      for (const side of [-1,1]) {
        const x=side*.352;
        box(x,.48,-.179,.108,.91,.119,red);
        profile(x,0,-.244,[[0,.084],[.123,.077],[.163,.057],[.19,.068],[.203,.044],[.686,.042],[.706,.06],[.74,.047],[.813,.082],[.869,.076]],red,'plaster');
        for(let t of [.128,.691,.754])ring(x,t,-.244,.059,.009,'y',brass,'metal',12,4);
        box(x,.891,-.178,.174,.082,.28,dark);
      }
      box(0,.926,-.166,.91,.08,.348,red);
      for(let i=0;i<7;i++){
        const w=.834-i*.108;
        box(0,.991+.057*i,-w*.178,w,.061,.48*w,i%3===1?dark:red);
      }
      profile(0,1.357,-.08,[[0,.078],[.021,.043],[.067,.065],[.098,.042],[.211,0]],brass,'metal');
      rod([.197,1.12,-.086],[.197,1.79,-.086],.009,brass);
      tri([.197,1.79,-.086],[.197,1.54,-.086],[.622,1.71,-.181],0xf57712,'fabric');
      for(let j=0;j<3;j++)box(0,-.13+j*.055,-.173,.823+j*.085,.056,.263+j*.087,j===1?dark:red);
      sign(0,.437,-.157,.508,.726,0,(ctx,w,h)=>{
        ctx.fillStyle='#561b08';ctx.fillRect(0,0,w,h);
        ctx.strokeStyle='#cb8d34';ctx.lineWidth=20;ctx.strokeRect(20,20,w-40,h-40);
        const grad=ctx.createRadialGradient(w*.5,h*.45,25,w*.5,h*.45,w*.46);
        grad.addColorStop(0,'#fac53e');grad.addColorStop(1,'#be2e12');ctx.fillStyle=grad;ctx.fillRect(55,55,w-110,h-110);
        for(let i=0;i<72;i++){
          ctx.fillStyle='#f7d76b';ctx.save();ctx.translate(w/2,h*.465);ctx.rotate(tau*i/72);ctx.fillRect(232,-3,67,5);ctx.restore();
        }
        ctx.fillStyle='#741406';ctx.textAlign='center';ctx.font='bold 395px sans-serif';ctx.fillText('ॐ',w*.5,h*.57);
        ctx.font='bold 76px sans-serif';ctx.fillStyle='#ffdd73';ctx.fillText('हर हर महादेव',w*.5,h*.865);
      });
      for(let i=0;i<=32;i++) {
        const t=i/32,y=.859-.489*sin(t*PI),x=.413*(2*t-1),z=-.326+.038*sin(t*PI);
        const c=i%5===0?0xa22919:pick([0xe08513,0xffb716,0xf0600e]);
        for(let k=0;k<3;k++)ball(x+(r()-.5)*.029,y+r()*.022,z+r()*.025,.023,.024,.019,c,'fabric',5);
      }
      profile(-.125,.011,-.325,[[0,.041],[.023,.033],[.067,.079],[.07,.069],[.037,.029],[.037,0]],0x92411d);
      ball(-.142,.084,-.383,.014,.031,.014,0xffb74d,'glow');
      ball(-.143,.102,-.38,.008,.029,.008,0xffdc67,'glow');
      light(-.14,.13,-.4,0xff8022,.43);
      profile(.185,.01,-.29,[[0,.069],[.047,.08],[.126,.046],[.148,.057],[.148,.037],[.13,0]],0xa96e3a,'metal');
      for(let i=0;i<6;i++)rod([.19,.119,-.292],[.138+r()*.119,.282+r()*.065,-.29+r()*.078],.002,0x3c2814);
      for(let i=0;i<33;i++)ball((r()-.5)*.756,.02,-.22-r()*.148,.012,.008,.017,pick([0xffab1c,dark,0xcd420e]),'fabric',5);
    });
  }
  function drape(){
    block(-.969,2.8,.807,1.72);
    box(-.992,.167,2.838,.751,.336,1.82,0xcac8ba,'concrete');
    box(-.985,.344,2.816,.78,.064,1.862,white,'stone');
    group(-.93,.389,2.58,.023,()=>{
      // Alternating pleats hang from rounded shoulders. Extra cloth puddles at the lip.
      const wave=a=>sin(9*a+.41)*.61+cos(16*a-.6)*.4+sin(a*27)*.35;
      const patch=(n,col,drop,dist)=>{
        g.smooth(()=>skin(120,44,(i,a)=>{
          const u=i/43,t=u**1.1;
          const b=(.48+.27*t+.34*t*t)*Math.min(1,u*20)+wave(a+.32*u*u)*(.024+.109*u)+.023*sin(u*26+a*3)*Math.min(1,u*10);
          const edge=sin(a)**4;
          const y=(.998+.11*cos(a*3)*u+.069*sin(a)*t)*(1-t**1.86)*drop-.016*t**4*wave(2*a);
          return [b*cos(a)*dist-.069+.065*sin(a*2+u*5)+.032*sin(a*3)*t,y+(n===2?.165*t**3*(.86+.54*cos(a*3+.4))-.014:0),b*sin(a)*.8];
        },col,'fabric'));
      };
      patch(1,0x244a3c,.15,.425);
      patch(2,0x775649,1.06,.48);
      for(let i=0;i<4;i++)line([[-.14,.82,-.38],[-.09,1.003,-.05],[.065,.86,.232],[.103,.742,.36],[.234,.342,.341],[.282,.073,.327]].map(([x,y,z])=>[x+.011*i,y,z]),.005,coir,'fabric');
    });
    group(.45,g.floor(5.8)+.113,5.8,-.22,()=>{
      skin(24,11,(i,a)=>{
        const d=.104*(1-.34*Math.max(0,cos(3*a))*sin(PI*i/10)**4);
        return [(i-5)*.061,d*cos(a),d*sin(a)];
      },i=>i<3||i>8?0x739480:i===5?0xa7742d:0xc4bfae,'rust');
      for(const x of [-.305,-.247,.245,.305])ring(x,0,0,.104,.007,'x',0xcfcab6,'metal',18,4);
      rod([-.306,0,0],[-.294,0,0],.102,0x696d63,'metal',18);
      rod([.277,0,0],[.304,0,0],.101,0xb7b3a5,'metal',18);
      rod([.299,.059,0],[.32,.059,0],.026,0x9e391d);
    });
  }
  function seat(x,z,yaw,c){
    block(x,z,.51,.58);
    group(x,0,z,yaw,()=>{
      box(0,.422,0,.474,.04,.462,c,'clean');
      for(let k of [-1,1]) {
        for(let end of [-1,1]){
          line([[.238*k,.005,.244*end],[.206*k,.345,.191*end],[.209*k,.429,.197*end]],.026,c,'paint',5);
        }
        box(k*.218,.382,.011,.033,.074,.442,c);
        line([[k*.214,.427,-.186],[k*.221,.587,-.183],[k*.221,.628,-.157],[k*.217,.634,.24]],.022,c,'clean',7);
        line([[k*.214,.409,.211],[k*.214,.817,.299],[k*.177,.869,.304],[k*.117,.89,.31],[0,.897,.317]],.026,c,'clean',7);
      }
      for(let i=-4;i<=4;i++)box(.042*i,.637,.261,.024,.419-Math.abs(i)*.011,.017,c,'clean',0,.209);
      box(0,.813,.3,.378,.067,.021,c);
    });
  }
  function sack(x,y,z,yaw,vertical=false){
    group(x,y,z,yaw,()=>{
      const c=pick([0xd9cba7,0xb5a37f,0xd9c8a2,0x99805a,0xc6b99e]);
      const accent=pick([0x556549,0x785241,0x847958]);
      skin(20,14,(i,a)=>{
        const t=i/13,q=1-.22*Math.cos(t*tau)**5+.035*sin(a*5)+r()*.064;
        const s=i===0||i===13?.02:q;
        if(vertical)return [.238*s*cos(a),t*.717,.245*s*sin(a)];
        return [.231*s*cos(a),.128+.125*s*sin(a),.716*(t-.5)];
      },(i,j)=>(j===2||j===4)&&i>1&&i<13?accent:c,'fabric');
      if(vertical){
        ring(0,.661,0,.189,.017,'y',c,'fabric',16,5);
        ball(0,.688,0,.188,.069,.195,0xd3a754,'stone');
      }
    });
  }
  function sacks(side,z,n=4){
    const x=side*2.62;
    block(x,z,.834,1.37);
    for(let j=0;j<n;j++)sack(x,j*.232,z+r()*.08,(r()-.5)*.48);
    sack(x,z===0?0:.005,z+.667,side*PI*.5,true);
    sack(x-.381*side,.005,z-.298,side*PI*.41,true);
  }
  function display(side,z,count) {
    const x=side*2.34;
    rod([x,2.29,z],[x,2.29,z+count*.233],.021,iron,'metal');
    for(let d of [0,count*.233])rod([x,2.29,z+d],[side*3.11,2.29,z+d],.018,iron);
    for(let i=0;i<count;i++){
      const hanging=z+(i+.5)*.233;
      const h=2.21-r()*.359;
      line([[x,2.297,hanging],[x,h,hanging],[x+.03,h-.032,hanging]],.005,coir);
      group(x+.148*sin(i*7.73),h+.073*sin(i*2.9),hanging,side*(.41+r()*1.42),()=>{
        const c=pick([0xb95526,0x108eaa,0xce8923,0x23816c,0xe4ddbd,0x932c24,0x38568b]);
        if(r()>.48){
          for(let j=0;j<5;j++) {
            const y=-.138*j;
            box(0,y,0,.107,.138,.014,c,'clean',0,.162*sin(j));
            ball(0,y,0,.056,.052,.025,c,'clean',6);
            box(0,y+.009,-.024,.086,.032,.002,0xedd995,'fabric');
            box(0,y-.04,-.016,.091,.012,.003,0x8e291e);
          }
        } else {
          line([[-.077,-.147,0],[-.059,-.03,0],[0,0,0],[.054,-.015,0],[.081,-.147,0]],.013,c);
          skin(12,8,(j,a)=>[(.102+.028*sin(j*.47)+r()*.011)*cos(a),-.131-.049*j,.048*sin(a)+.028*sin(j*.739)],c,'clean');
          ball(0,-.471,-.017,.103,.014,.052,c,'clean',6);
        }
      });
    }
  }
  // Torn print advertisements, with ragged corners punched out using canvas alpha.
  function poster(side,x,y,z,index) {
    const ink = ['#275373','#8c1e14','#c13118','#36483f'][index];
    const wording=[
      ['सूचना','कूड़ा यहाँ','न डालें','नगर निगम'],
      ['भव्य','रामलीला','महोत्सव','प्रवेश निःशुल्क'],
      ['सस्ता','मोबाइल','रिपेयर','मुख्य बाजार'],
      ['शुद्ध देसी','घी व तेल','उपलब्ध है','किराना भंडार']
    ][index];
    let seed=7013+index;
    const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
    sign(x,y,z,.407,.538,side*PI/2,(ctx,w,h)=>{
      ctx.translate(w/2,h/2);ctx.rotate((index-1.5)*.039);ctx.translate(-w/2,-h/2);
      ctx.fillStyle=['#c5c0aa','#d29956','#e6c664','#c6cec5'][index];ctx.fillRect(36,40,w-72,h-80);
      ctx.strokeStyle=ink;ctx.lineWidth=9;ctx.strokeRect(59,65,w-118,h-130);
      ctx.fillStyle=ink;ctx.fillRect(81,91,w-162,159);ctx.fillRect(81,h-245,w-162,152);
      ctx.fillStyle='#efe6cb';ctx.font='bold 94px sans-serif';ctx.textAlign='center';
      ctx.fillText(wording[0],w/2,199,564);ctx.fillText(wording[3],w/2,h-125,549);
      ctx.font='bold 156px sans-serif';ctx.fillStyle=ink;
      ctx.fillText(wording[1],w/2,481,593);ctx.fillText(wording[2],w/2,694,593);
      for(let j=0;j<1800;j++) {
        const u=rand(),v=rand(),a=rand(),len=a**4*(u<.14||u>.85||v>.9?81:23);
        ctx.clearRect(u*w,v*h,len,rand()*len);
      }
      ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.moveTo(w,616);
      for(let k=0;k<24;k++)ctx.lineTo(w-12*k,670+17*k+rand()*59);
      ctx.lineTo(w,h);ctx.fill();
    });
  }
  function bazaarPots(side,z) {
    block(side*2.68,z,.401,1.965);
    group(side*2.68,0,z,side*PI*.5,()=>{
      box(0,.279,0,1.89,.549,.392,0xd6d4ca,'wood');
      box(0,.58,0,1.925,.071,.45,0xb2a785,'concrete');
      for(let i=-3;i<=3;i++){
        const n=3+Math.floor(r()*4),x=.263*i;
        for(let j=0;j<n;j++) {
          const y=.62+j*.038;
          profile(x,y,0,[[0,.082],[.013,.091],[.117,.105],[.126,.116],[.134,.118],[.134,.098],[.02,.084],[.02,0]],0xc7bfb3,'metal');
        }
      }
      for(let j of [-1,1])rod([j*.919,.611,-.195],[j*.919,.972,-.195],.019,iron,'metal');
      for(let j=0;j<2;j++)rod([-.919,.691+j*.212,-.195],[.919,.691+j*.212,-.195],.014,iron,'metal');
    });
  }
  g.lane(1);
  bulb(.688,2.331,3.49);
  slippers(.585,3.429,1);
  broom(.711,2.417,1);
  wrapper(.111,.003,2.01,.158,true);
  wrapper(.382,.001,4.065,.114,true);
  wrapper(-.483,.003,3.69,.112);
  scraps(.594,6.371,6,1.2);
  scraps(-.645,8.871,4,.91);
  g.lane(2);
  pump();
  plants(1.582,2.194,4.774,1,1.19);
  plants(1.576,2.145,4.862,1,.75);
  plants(-1.554,.319,5.203,-1,.59);
  poster(1,1.612,1.588,5.584,0);
  slippers(-1.286,8.59,-1);
  scraps(.976,3.91,39,.445);
  scraps(.638,5.517,17,.751);
  scraps(-1.342,5.058,26,.857);
  for(let i=0;i<39;i++)wrapper(r()*2.18-1.09,0,r()*10+4,r()*.139+.026,r()<.26);
  pail(-1.278,.012,9.271,0x915635);
  g.lane(3);
  for(let i=0;i<122;i++){
    const x=r()>.35?(r()<.5?-1:1)*(1.545+r()*.304):r()*2.8-1.4;
    wrapper(x,.003,r()*21+.49,r()*.122+.034,r()<.23);
  }
  scraps(-1.725,4.41,11,.697);scraps(1.476,10.64,9,.683);
  plants(-2.014,3.115,13.047,-1,.731);
  poster(-1,-2.039,1.58,24.171,2);
  g.lane(4);
  drape();
  shrine();
  poster(1,1.337,3.325,8.536,1);
  plants(-1.304,4.029,10.489,-1,.931);
  for(let z of [3.32,4.213,5.012,6.213,7.012,8.211,9.018,10.492]){
    scraps(r()>.54?1.045:-1.056,z,Math.floor(7*r())+1,.091);
    wrapper(r()-.5,g.floor(z),z,.101,r()>.75);
  }
  g.lane(5);
  sacks(1,1.271,4);sacks(1,6.771,3);sacks(-1,11.81,5);sacks(-1,18.927,3);
  seat(2.027,7.834,1.22,0xb99875);
  seat(-2.361,3.719,-2.05,0x9e4333);
  seat(-2.449,4.695,-1.57,0xa23827);
  seat(2.18,17.44,1.819,0xbab69d);
  display(1,4.21,11);display(-1,1.233,8);display(1,8.849,9);
  display(-1,12.51,12);display(1,18.46,7);
  bazaarPots(1,2.972);bazaarPots(-1,6.808);
  for(let i=0;i<3;i++)pail(-2.578,.32*i*.18,2.951,[0x694634,0x3f706a,0x999483][i],1.29-i*.1);
  pail(2.179,.003,9.795,0x427579,1.212);
  pail(-2.078,.003,13.058,0xb65727,.92);
  for(let i=0;i<83;i++)wrapper(r()*5.38-2.69,.002,r()*22,r()*.133+.026,r()<.23);
}
