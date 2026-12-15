// Synthetic street recordings. Mono sources go through a stereo pan and two
// independent early / late reflection paths. Distance is in route metres.
const rate = 24000, TAU = 2 * Math.PI;
const { abs, cos, exp, min, max, PI, sin } = Math;
const clamp = x => max(0, min(1, x));
const around = (x, center, width) => 1 / (1 + ((x - center) / width) ** 2);
const fade = (t, attack, duration, release) => clamp(t / attack) * clamp((duration - t) / release);
function rand(seed) {
  return () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
}
// Narrow resonator with controllable bandwidth, normalized at the centre.
function band(frequency, width) {
  const w = TAU * frequency / rate, r = exp(-PI * width / rate);
  const a = 2 * r * cos(w), b = r*r, gain = (1-b)*sin(w);
  let z = 0, prev = 0;
  return input => {
    const next = gain * input + a*z - b*prev;
    prev = z;
    return z = next;
  };
}
function low(frequency) {
  const coeff = 1-exp(-TAU*frequency/rate);
  let z = 0;
  return x => z += coeff*(x-z);
}
function sample(ctx, duration, synth, channels=1, hz=rate) {
  const buffer = ctx.createBuffer(channels, Math.ceil(duration*hz), hz);
  for (let c=0;c<channels;c++){
    const data = buffer.getChannelData(c);
    for(let i=0;i<data.length;i++) data[i] = synth(i/hz,c,i);
  }
  return buffer;
}
// Receding taps from opposing walls precede a diffuse tail. More high frequency
// energy is lost with each reflection, especially in the open courtyards.
function impulse(ctx, narrow) {
  const r = rand(4254), duration = narrow ? 2.38 : 3.7;
  const warm = low(narrow ? 4400 : 2600), deep = low(950);
  const buffer = sample(ctx, duration, t => {
    const a = warm(2*r()-1), b = deep(a), f = exp(-15*t);
    return (a*f+b*(1-f))*clamp((t-.016)*42)*exp(-6*t/duration)*.039;
  },2,ctx.sampleRate);
  for (let c=0;c<2;c++){
    const data = buffer.getChannelData(c);
    for (let i=1;i<=9;i++){
      const delay = (.002 + i*(narrow ? .0063 : .0115) + r()*.0032);
      const index = Math.floor(delay*buffer.sampleRate);
      const s = (r()<.5?-1:1)*.47*exp(-.205*i);
      for(let j=0;j<=i;j++) data[index+j]+=s/(1+i*.59);
    }
  }
  return buffer;
}
function shoe(ctx, surface, seed) {
  const r=rand(seed), metal=surface==='grate', brick=surface==='brick', stone=surface==='stone';
  const f = stone ? 89 : brick ? 127 : metal ? 162 : 97;
  const bump = band(f,49), sole = band(f*3.31,142), scrape = band(brick ? 2680 : 1890,1260);
  const grit = low(stone ? 1900 : 3000);
  const gap = .068+.028*r();
  let clicks=0;
  return sample(ctx,metal?.89:.47, t=>{
    const n = r()*2-1;
    const u = max(0,t-gap);
    const heel = exp(-35*t)*clamp(t*510);
    const toe = exp(-22*u)*clamp(u*197);
    const shuf = exp(-19*u)*clamp((u-.019)*17);
    const force=heel + .49*toe;
    clicks=clicks*.87+(r()<(brick?.026:.013)?n:0);
    let value = bump(n*force)*2.74 + sole(n*force)*1.01;
    value += (.15*sin(TAU*f*t*(1.14-.54*t))+.051*sin(TAU*f*2.03*t))*force;
    value += grit(n*force)*.128+scrape(n)*(.072*force+.15*shuf);
    value += clicks*shuf*(brick?.46:stone?.135:.24);
    if(metal){
      value += (.21*sin(773*t)+.105*sin(3022*t)+.054*sin(7144*t))*exp(-7*t);
      value += (.11*sin(4460*u)+.073*sin(10211*u))*exp(-15*u);
    }
    return value;
  });
}
// Two slowly beating fundamentals beneath filtered air. Integer cycles close the loop.
function night(ctx) {
  const r=rand(913),air=band(345,117),bass=low(155);
  return sample(ctx,16,t=>{
    const x=TAU*t/16,n=r()*2-1;
    return (.15*sin(879*x)+.12*sin(887*x)+.08*sin(1322*x+sin(3*x))+
      .043*sin(1763*x+sin(x)))*(.63+.23*cos(3*x)+.12*sin(7*x))
      +(.7*bass(n)+.23*air(n))*(.56+.3*sin(2*x))*fade(t,.28,16,.28);
  });
}
// An unvoiced breath passes through changing mouth resonances.
function whisper(ctx,seed) {
  const r=rand(seed),hiss=band(4420,1820),mouth=band(890,260),throat=band(480,145),lip=band(1850,380);
  return sample(ctx,3.8,t=>{
    const n=r()*2-1;
    const syllable=around(t,.62,.18)+.81*around(t,1.1,.1)+around(t,1.76,.28)+.65*around(t,2.98,.32);
    const vowel=.5+.5*sin(7*t+sin(12*t));
    return (.42*hiss(n)*(1-vowel)+mouth(n)*vowel+.8*lip(n)+1.18*throat(n))*syllable*fade(t,.5,3.8,.91);
  });
}
// A pair of detuned voices slide apart on a falling vowel.
function lament(ctx) {
  const r=rand(811),breath=band(760,190);
  let a=0,b=0;
  return sample(ctx,6.7,t=>{
    const u=around(t,2.1,1.36),f=224+103*u-8*t+3.4*sin(29*t)*u+5*sin(4*t);
    a+=TAU*f/rate;b+=TAU*(f*1.015+4*sin(2*t))/rate;
    const voice=.29*sin(a)+.19*sin(b)+.12*sin(2*a)+.07*sin(3*b)+.045*sin(4*a);
    return (voice+.46*breath(r()*2-1))*(.31+.69*u)*fade(t,2.3,6.7,3.5);
  });
}
// Short syllables from a glottal pulse train and three vowel formants.
// Overlapping conversations give an indistinct crowd without intelligible lines.
function voices(ctx, seed) {
  const random=rand(seed), duration=11.43+random()*3;
  const buffer=ctx.createBuffer(1,Math.ceil(rate*duration),rate), data=buffer.getChannelData(0);
  const vowels=[[710,1310,2460],[315,880,2220],[418,1860,2730],[488,1050,2410],[310,2110,2930]];
  const pick=values=>values[Math.floor(random()*values.length)];
  for(let voice=0;voice<7;voice++){
    const pitch=(voice%2?166:94)+random()*56;
    let time=random()*1.4;
    while(time<duration-.8){
      const phrase=3+Math.floor(9*random()),base=(1+.12*random())*pitch;
      for(let j=0;j<phrase;j++) {
        const length=.078+.152*random(), breath=.018+.045*random();
        const scale=pitch>160?1.17:1;
        const [a,b,c]=pick(vowels).map((f,i)=>band(f*scale,104+i*75));
        const f=base*(1+random()*.17-.168*j/phrase), gain=.08+.14*random();
        const fricative=band(3470*scale,1640), stress=.16+.74*random(), bend=random()*.43-.22;
        let phase=0, last=0;
        const start=Math.floor(time*rate), end=min(data.length,start+Math.floor(length*rate));
        for(let i=start;i<end;i++){
          const t=(i-start)/rate;
          phase=(phase+f*(1+bend*t/length+.048*sin(PI*t/length))/rate)%1;
          const glottis=phase<.46?(.5-.5*cos(TAU*phase/.46)):0;
          const noise=random()-.5;
          const source=(glottis-last)*6+.053*noise;
          last=glottis;
          const hiss=stress*fricative(noise)*clamp(1-t/breath);
          const vowel=(a(source)+.9*b(source)+.56*c(source)) *clamp(t/breath);
          data[i]+=(hiss+vowel)*gain*fade(t,.012,length,.043)*fade(i/rate,.5,duration,.51);
        }
        time+=length+random()*.047;
      }
      time+=.26+1.47*random();
    }
  }
  return buffer;
}
function bell(ctx) {
  const r=rand(214);
  const modes=[[456,1.43,.26],[688,1.6,.19],[921,1.04,.286],[1217,.86,.182],[1901,.639,.117],[2657,.43,.092],[3602,.32,.047],[4428,.145,.037]];
  return sample(ctx,6.85,t=>{
    let y=.14*(r()-.5)*exp(-127*t);
    for(let i=0;i<modes.length;i++){
      const [f,d,a]=modes[i];
      y+=a*sin(f*TAU*t)*cos(t*(2.02+.124*i))*exp(-t/d);
    }
    return y*fade(t,.003,6.85,.68);
  });
}
function steam(ctx) {
  const r=rand(44172), vent=band(4690,2790), hiss=band(1950,1110);
  let phase=0;
  return sample(ctx,3.92,t=>{
    const air=fade(t,.29,3.92,1.712),n=2*r()-1;
    phase+=TAU*(948+677*air+19*sin(49*t)+13*n)/rate;
    return (vent(n)*.46+hiss(n)*.49+.146*sin(phase)*air)*(.81+.12*sin(91*t)+.064*cos(t*18)+.04*cos(t*37))*air;
  });
}

export class Sound {
  constructor() {
    this.night=true;
    this.muted=false;
    this.position=0;
    this.random=rand(2284);
    this.next={steam:0,bell:0,whisper:.42,lament:3.8};
    this.left=1;
    this.stride=.31;
  }
  setNight(night) {
    this.night=night;
    this.follow=false;
    if(!this.ctx)return;
    const t=this.ctx.currentTime;
    this.next.bell=t+.3;
    this.next.whisper=t+.48;
    this.next.lament=t+3.8;
    this.nightBus.gain.setTargetAtTime(night?1:0,t,.08);
    this.dayBus.gain.setTargetAtTime(night?0:1,t,.08);
  }
  start() {
    if(this.ctx){this.ctx.resume();return;}
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    const ctx=this.ctx=new Audio();
    ctx.resume();
    const gain=dest=>{const node=ctx.createGain();node.connect(dest);return node;};
    const master=this.master=gain(ctx.destination);
    master.gain.value=0;
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-17;
    limiter.ratio.value=4;
    limiter.knee.value=13;
    limiter.connect(master);
    this.room=gain(limiter);
    this.reverbs=[true,false].map(tight=>{
      const node=ctx.createConvolver();
      node.normalize=false;
      node.buffer=impulse(ctx,tight);
      node.connect(limiter);
      return gain(node);
    });
    this.reverbs.forEach(node=>this.room.connect(node));
    this.far=ctx.createBiquadFilter();
    this.far.type='lowpass';
    this.far.Q.value=.17;
    
    this.nightBus=gain(this.room);
    this.far.connect(this.nightBus);
    this.dayBus=gain(this.room);
    this.nightBus.gain.value=this.night?1:0;
    this.dayBus.gain.value=this.night?0:1;
    this.samples={steam:steam(ctx),whisper:whisper(ctx,441),lament:lament(ctx),bell:bell(ctx)};
    this.wind=this.source(night(ctx),.24,0,1,true,this.nightBus);
    this.crowds=[];
    for(let i=0;i<2;i++)setTimeout(()=>{
      this.crowds.push(this.source(voices(ctx,50+94*i),0,i===0?-.61:.55,1,true,this.dayBus));
    },150+290*i);
    this.shoes={};
    for(const key of ['concrete','brick','grate','stone']){
      this.shoes[key]=[0,1,2].map(j=>shoe(ctx,key,267+j*51));
    }
    this.mute(this.muted);
    this.update(this.position,0,0);
  }
  mute(value) {
    this.muted=!!value;
    if(this.master)this.master.gain.setTargetAtTime(this.muted?0:1.17,this.ctx.currentTime,.051);
  }
  source(buffer,volume,pan,rate,loop=false,dest=this.room,delay=0) {
    const ctx=this.ctx, src=ctx.createBufferSource(), gain=ctx.createGain(), stereo=ctx.createStereoPanner();
    src.buffer=buffer;
    src.loop=loop;
    src.playbackRate.value=rate;
    gain.gain.value=volume;
    stereo.pan.value=pan;
    src.connect(stereo);
    stereo.connect(gain);
    gain.connect(dest);
    src.start(ctx.currentTime+delay);
    if(buffer===this.samples.whisper){
      stereo.pan.linearRampToValueAtTime(-pan*.8,ctx.currentTime+3.7/rate);
    }
    return gain;
  }
  update(routeMeters,speed,dt) {
    this.position=routeMeters;
    if(!this.ctx)return;
    const t=this.ctx.currentTime, r=this.random, p=routeMeters;
    const smooth=(param,value)=>param.setTargetAtTime(value,t,.132);
    const tunnel=clamp((13.4-p)/3.8), steps=around(p,59.85,4.8), market=clamp((p-62)/7);
    const tight=.26+.721*tunnel+.46*steps-.21*market;
    smooth(this.reverbs[0].gain,.76*tight);
    smooth(this.reverbs[1].gain,.431*(1-tight));
    smooth(this.far.frequency,1560-530*tunnel+860*market);
    smooth(this.wind.gain,.23+.095*steps+.055*tunnel);
    if(this.muted)return;
    if(!this.night){
      for(const crowd of this.crowds)smooth(crowd.gain,.004+.37*market+.06*around(p,66,4));
      if(steps>.22&&t>=this.next.bell){
        this.source(this.samples.bell,.18*steps,.44,1,false,this.dayBus);
        this.next.bell=t+6+4*r();
      }
      if(market>.35&&t>=this.next.steam){
        this.source(this.samples.steam,.14*market*around(p,72.3,4.2),-.63,.98,false,this.dayBus);
        this.next.steam=t+14+7*r();
      }
    }else{
    if(t>=this.next.whisper){
      this.source(this.samples.whisper,.28+.16*tunnel+.1*market,r()<.5?-.94:.94,.68+.42*r(),false,this.nightBus);
      this.next.whisper=t+8+8*r();
    }
    if(t>=this.next.lament){
      this.source(this.samples.lament,.137+.09*around(p,36,7)+.067*market,r()-.5,.66+.38*r(),false,this.far);
      this.next.lament=t+13+9*r();
    }
    if(steps>.26&&t>=this.next.bell){
      this.source(this.samples.bell,.125,.44,.49,false,this.nightBus);
      this.next.bell=t+12+4*r();
    }
    }
    const walking=abs(speed);
    if(this.night&&walking>.18){
      this.lastMove=t;
      this.follow=true;
    }else if(this.follow&&t-this.lastMove>.63){
      this.follow=false;
      const pan=r()<.5?-.66:.66;
      this.source(this.shoes.stone[1],.21,pan,.77,false,this.far);
      this.source(this.shoes.stone[2],.15,pan*.7,.68,false,this.far,.71);
    }
    if(walking<.068){this.stride=min(.38,this.stride);return;}
    this.stride-=walking*min(.13,max(0,dt));
    if(this.stride<=0){
      const grate=abs(p-54.5)<.387, stair=p>56.91&&p<61.86;
      const material=grate?'grate':p>=53.05&&p<67.05?'stone':p>=12&&p<53.05?'brick':'concrete';
      const samples=this.shoes[material];
      this.left*=-1;
      this.source(samples[Math.floor(r()*samples.length)],(.107+.18*clamp(walking/1.43))*(.88+.21*r()),this.left*.158,.888+.201*r());
      this.stride+=stair?.405:.624+r()*.065;
    }
  }
}
