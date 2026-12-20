export class Ambience{
  constructor(){this.ctx=null;this.gain=null;this.on=false;this.volume=.23;}
  async toggle(force){
    const want=force??!this.on;
    if(want&&!this.ctx){
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
      this.ctx=new AC();const c=this.ctx;
      this.gain=c.createGain();this.gain.gain.value=0;this.gain.connect(c.destination);
      for(const [freq,level] of [[55,.16],[82.4,.065],[110,.035]]){
        const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=freq;g.gain.value=level;
        o.connect(g).connect(this.gain);o.start();
      }
      const buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate),data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      const noise=c.createBufferSource(),filter=c.createBiquadFilter(),g=c.createGain();
      noise.buffer=buffer;noise.loop=true;filter.type='lowpass';filter.frequency.value=280;g.gain.value=.075;
      noise.connect(filter).connect(g).connect(this.gain);noise.start();
    }
    if(!this.ctx)return false;
    await this.ctx.resume();this.on=want;
    this.gain.gain.setTargetAtTime(want?this.volume:0,this.ctx.currentTime,.25);
    return this.on;
  }
  setVolume(v){this.volume=v;if(this.on&&this.ctx)this.gain.gain.setTargetAtTime(v,this.ctx.currentTime,.15);}
  chime(){
    if(!this.on||!this.ctx)return;
    const c=this.ctx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime;
    o.type='sine';o.frequency.value=440;g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.001,t+.45);
    o.connect(g).connect(this.gain);o.start(t);o.stop(t+.46);
  }
}
