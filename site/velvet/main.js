import {Stage} from './stage.js';
import {Ambience} from './audio.js';
import {nodes,gallery} from './story.js';
import {ClubUI} from './club-ui.js';
import {newClub,validClub} from './club.js';

const $=id=>document.getElementById(id);
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('velvet2-'+key))??fallback;}catch{return fallback;}};
const write=(key,value)=>{try{localStorage.setItem('velvet2-'+key,JSON.stringify(value));}catch{notice('Browser storage is unavailable.');}};
const stage=new Stage(),audio=new Ambience();
const settings={motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,type:true,volume:.23,...read('settings',{})};
let saveData=read('auto',null),slots=read('slots',[null,null,null]),seen=new Set(read('seen',[]));
let clubData=read('club',null);
let state=null,mode='title',auto=false,autoTimer=0,typing=0,fullLine='',lineDone=true,noticeTimer=0,preview=null;
const club=new ClubUI(stage,{
  save:s=>{clubData=structuredClone(s);write('club',clubData);updateContinue();},
  exit:()=>showTitle(),chime:()=>audio.chime()
});
const castNames={
  'vera-formal':['Vera Ash','DIRECTOR · 35'],
  vera:['Vera Ash','DIRECTOR · 35'],
  mara:['Mara Vale','GUEST · 32'],
  'mara-suite':['Mara Vale','GUEST · 32'],
  iris:['Iris Lane','PERFORMER · 29']
};
function notice(text){
  $('notice').textContent=text;$('notice').classList.add('show');
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').classList.remove('show'),2200);
}
function setMotion(){
  stage.still=!settings.motion;document.body.classList.toggle('still',!settings.motion);
}
setMotion();audio.setVolume(settings.volume);stage.preload();
for(let i=0;i<36;i++){
  const d=document.createElement('i');
  d.style.left=((i*43.71)%100)+'%';d.style.top=((i*31.37)%100)+'%';
  d.style.setProperty('--duration',(12+(i*7%13))+'s');d.style.setProperty('--delay',(-i*.71)+'s');
  $('dust').append(d);
}
function valid(s){return !!(s&&nodes[s.node]&&Array.isArray(s.history)&&s.flags&&typeof s.flags==='object');}
function fresh(){return {node:'arrival',flags:{},stats:{lust:0},history:[],steps:0};}
function snapshot(){return {node:state.node,flags:{...state.flags},stats:{...state.stats},steps:state.steps};}
function lust(){return Math.max(0,Number(state?.stats?.lust)||0);}
function updateLust(){
  $('lust-meter').hidden=mode!=='story';$('lust-value').textContent=String(lust());
}
function persist(){
  if(!state)return;
  saveData=structuredClone(state);write('auto',saveData);write('seen',[...seen]);updateContinue();
}
function updateContinue(){
  $('continue-btn').disabled=!valid(saveData);
  $('club-continue-btn').hidden=!validClub(clubData);
}
function labelCast(actor){
  const [name,sub]=castNames[actor]||castNames.vera;
  const label=$('cast-label');label.replaceChildren();
  const strong=document.createElement('strong');strong.textContent=name;label.append(strong,document.createTextNode(sub));
}
function stopTimers(){clearTimeout(typing);clearTimeout(autoTimer);typing=0;autoTimer=0;}
function stopAuto(){auto=false;$('auto-btn').setAttribute('aria-pressed','false');clearTimeout(autoTimer);}
function showTitle(){
  stopTimers();stopAuto();mode='title';preview?.remove();preview=null;
  document.body.classList.remove('playing');$('title-screen').hidden=false;$('story-screen').hidden=true;
  $('club-screen').hidden=true;
  $('cinema').classList.remove('dimmed');
  stage.select('lounge','vera','smirk');labelCast('vera');$('cast-label').hidden=false;updateContinue();updateLust();
}
function enterStory(s){
  if(!valid(s))return;
  state=structuredClone(s);state.stats??={lust:0};mode='story';preview?.remove();preview=null;
  document.body.classList.add('playing');$('title-screen').hidden=true;$('story-screen').hidden=false;$('cast-label').hidden=true;
  render();persist();
}
function finishLine(){
  clearTimeout(typing);lineDone=true;$('line').textContent=fullLine;
  $('choices').hidden=false;
  if(auto&&!nodes[state.node].choices)queueAuto();
}
function queueAuto(){
  clearTimeout(autoTimer);
  if(!auto||mode!=='story'||$('modal').open)return;
  autoTimer=setTimeout(()=>{if(auto&&!$('modal').open)advance();},Math.max(2600,fullLine.length*34));
}
function typeLine(text){
  stopTimers();fullLine=text;lineDone=false;$('choices').hidden=true;
  $('line').setAttribute('aria-label',text);
  if(!settings.type||!settings.motion){finishLine();return;}
  let i=0;$('line').textContent='';
  function tick(){
    i=Math.min(text.length,i+3);$('line').textContent=text.slice(0,i);
    if(i===text.length)finishLine();else typing=setTimeout(tick,25);
  }
  tick();
}
function render(){
  const n=nodes[state.node];seen.add(state.node);
  updateLust();
  $('chapter').textContent=n.chapter;$('location').textContent={lounge:'Velvet Lounge',suite:'Private Suite',hall:'Curtain Hall'}[n.room];
  $('speaker').textContent=n.speaker;$('beat').textContent='SCENE '+String(state.steps+1).padStart(2,'0');
  const wardrobe={
    maraMeet:'wrapped',maraDrinks:'wrapped',maraMusic:'wrapped',maraWrap:'wrapped',
    maraOpen:'open',maraPrivate:'private',maraRest:'wrapped',
    maraAfter:'wrapped',maraDawn:'wrapped',maraMorning:'wrapped',maraLetter:'wrapped',
    maraDanceNight:'wrapped',maraLate:'wrapped',maraEnd:'wrapped'
  }[state.node]??null;
  $('cinema').classList.toggle('dimmed',!!state.flags.dimLights&&n.room==='suite');
  stage.select(n.room,n.actor,n.pose,n.cue,wardrobe);
  const choices=$('choices');choices.replaceChildren();
  if(n.choices)for(const c of n.choices){
    const b=document.createElement('button');b.className='choice';
    const earned=c.flag&&state.flags[c.flag],gain=earned?0:(c.lust||0);
    b.textContent=c.label+(gain?'  ·  +'+gain+' Lust':'');
    if(c.min>lust()){
      b.disabled=true;const hint=document.createElement('span');hint.className='requirement';
      hint.textContent='Requires '+c.min+' Lust';b.append(hint);
    }
    b.onclick=()=>go(c.to,c.flag,c.lust||0);choices.append(b);
  }
  $('next-btn').hidden=!!n.choices;$('next-btn').innerHTML=n.next?'Next <span>→</span>':'Title <span>→</span>';
  $('back-btn').disabled=!state.history.length;
  typeLine(n.line);
}
function go(id,flag=null,gain=0){
  if(!nodes[id]||mode!=='story')return;
  const prior=snapshot();state.history.push(prior);
  if(state.history.length>100)state.history.shift();
  if(flag&&!state.flags[flag]&&gain){state.stats.lust=lust()+gain;notice('+'+gain+' Lust');}
  if(flag)state.flags[flag]=true;
  state.node=id;state.steps++;audio.chime();render();persist();
}
function advance(){
  if(mode!=='story'||$('modal').open)return;
  if(!lineDone){finishLine();return;}
  const n=nodes[state.node];if(n.choices)return;
  if(n.next)go(n.next);else showTitle();
}
function back(){
  if(mode!=='story'||!state.history.length)return;
  const p=state.history.pop();state.node=p.node;state.flags=p.flags;state.stats=p.stats||{lust:0};state.steps=p.steps;
  render();persist();
}
function modal(kicker,title,text){
  const root=$('modal-content');root.replaceChildren();
  const k=document.createElement('div');k.className='eyebrow';k.textContent=kicker;
  const h=document.createElement('h2');h.textContent=title;
  root.append(k,h);
  if(text){const p=document.createElement('p');p.textContent=text;root.append(p);}
  if(!$('modal').open)$('modal').showModal();
  clearTimeout(autoTimer);return root;
}
function actions(root,items){
  const group=document.createElement('div');group.className='modal-actions';
  for(const [label,fn] of items){
    const b=document.createElement('button');b.className='menu-link';b.textContent=label;b.onclick=fn;group.append(b);
  }
  root.append(group);
}
function closeModal(){
  $('modal').close();
  if(auto&&mode==='story'&&lineDone)queueAuto();
}
$('modal-close').onclick=closeModal;
$('modal').addEventListener('close',()=>{if(auto&&mode==='story'&&lineDone)queueAuto();});
function adultGate(fn){
  if(read('adult',false)){fn();return;}
  const root=modal('PRIVATE ACCESS','Adults only','This story contains adult romance, BDSM themes and suggestive dialogue. All characters are adults. Please confirm you are 18 or older.');
  actions(root,[['I am 18 or older',()=>{write('adult',true);closeModal();fn();}],['Return to title',closeModal]]);
}
function begin(){
  adultGate(()=>{
    if(valid(saveData)){
      const root=modal('NEW STORY','Start a new invitation?','Your automatic save will be replaced. Manual save slots will remain.');
      actions(root,[['Begin new story',()=>{closeModal();enterStory(fresh());}],['Cancel',closeModal]]);
    }else enterStory(fresh());
  });
}
$('new-btn').onclick=begin;
$('club-new-btn').onclick=()=>adultGate(()=>{
  if(validClub(clubData)&&!clubData.ended){
    const root=modal('CLUB EXPLORATION','Start a new evening?','Your current club autosave will be replaced.');
    actions(root,[['Start new evening',()=>{closeModal();startClub(newClub());}],['Cancel',closeModal]]);
  }else startClub(newClub());
});
function startClub(s){
  stopTimers();stopAuto();mode='club';document.body.classList.add('playing');
  $('title-screen').hidden=true;$('story-screen').hidden=true;$('club-screen').hidden=false;$('cast-label').hidden=true;
  club.start(s);
}
$('club-continue-btn').onclick=()=>adultGate(()=>startClub(clubData));
$('club-map').onclick=()=>club.map();$('club-journal').onclick=()=>club.journal();
$('club-home').onclick=()=>club.home();$('club-end').onclick=()=>club.end();
$('continue-btn').onclick=()=>adultGate(()=>enterStory(saveData));
$('next-btn').onclick=advance;$('back-btn').onclick=back;
$('auto-btn').onclick=()=>{
  auto=!auto;$('auto-btn').setAttribute('aria-pressed',String(auto));
  if(auto&&lineDone)queueAuto();else clearTimeout(autoTimer);
};
function titleRequest(){
  if(mode==='title'){if(preview)endPreview();return;}
  const root=modal('NAVIGATION','Return to title?','Your current scene is saved automatically.');
  actions(root,[['Return to title',()=>{closeModal();showTitle();}],['Stay in story',closeModal]]);
}
$('home-btn').onclick=titleRequest;
function slotPanel(saveMode){
  const root=modal(saveMode?'SAVE GAME':'LOAD GAME',saveMode?'Save a scene':'Load a scene','Choose a manual save slot.');
  actions(root,slots.map((s,i)=>[
    'Slot '+(i+1)+' · '+(valid(s?.state)?nodes[s.state.node].chapter:'Empty'),
    ()=>{
      if(saveMode&&state){
        slots[i]={state:structuredClone(state),date:Date.now()};write('slots',slots);closeModal();notice('Saved to slot '+(i+1)+'.');
      }else if(valid(s?.state)){closeModal();enterStory(s.state);}
      else notice('That slot is empty.');
    }
  ]));
}
$('save-btn').onclick=()=>slotPanel(true);$('load-btn').onclick=()=>slotPanel(false);
function updateSound(){
  $('sound-btn').textContent=audio.on?'♫':'♬';
  $('sound-btn').setAttribute('aria-label',audio.on?'Mute ambient sound':'Enable ambient sound');
  $('sound-btn').setAttribute('aria-pressed',String(audio.on));
}
$('sound-btn').onclick=async()=>{try{await audio.toggle();updateSound();notice(audio.on?'Ambient sound on':'Ambient sound off');}catch{notice('Audio unavailable.');}};
function settingRow(root,label,key){
  const row=document.createElement('label');row.className='setting';row.textContent=label;
  const input=document.createElement('input');input.type='checkbox';input.checked=settings[key];
  input.onchange=()=>{settings[key]=input.checked;write('settings',settings);setMotion();};
  row.append(input);root.append(row);
}
$('settings-btn').onclick=()=>{
  const root=modal('PREFERENCES','Settings','Adjust the cinematic presentation.');
  settingRow(root,'Character and camera motion','motion');settingRow(root,'Animated dialogue text','type');
  const row=document.createElement('label');row.className='setting';row.textContent='Ambient volume';
  const slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=100;slider.value=settings.volume*100;
  slider.oninput=()=>{settings.volume=Number(slider.value)/100;audio.setVolume(settings.volume);write('settings',settings);};
  row.append(slider);root.append(row);
  actions(root,[['Credits and earlier builds',credits]]);
};
function credits(){
  const root=modal('PRODUCTION','Credits','Velvet Afterhours · Cinematic edition');
  const p=document.createElement('p');p.className='credits';
  p.innerHTML='Character assets by <a href="https://spicylyon.itch.io/rachel-free-character-sprite">SpicyLyon</a> (Rachel) and <a href="https://spicylyon.itch.io/tactical-bikini-agent">SpicyLyon</a> (Amelia), CC0. Mara artwork supplied by the project owner. Interior panoramas by <a href="https://polyhaven.com/">Poly Haven</a>, CC0. All story characters are adults.';
  root.append(p);
  const group=document.createElement('div');group.className='modal-actions';
  const a=document.createElement('a');a.href='archive.html';a.textContent='Earlier village and Ren’Py builds';group.append(a);root.append(group);
}
function endPreview(){
  preview?.remove();preview=null;showTitle();
}
function galleryPanel(){
  adultGate(()=>{
    const root=modal('COLLECTION','Scene gallery','Scenes unlock as you explore the story.');
    const grid=document.createElement('div');grid.className='gallery-grid';
    for(const g of gallery){
      const b=document.createElement('button'),unlocked=seen.has(g.id);b.className='gallery-card'+(unlocked?'':' locked');
      const im=document.createElement('img');im.src='velvet/assets/'+g.room+'.webp';im.alt='';
      b.append(im,document.createTextNode(unlocked?g.name:'Locked · '+g.name));b.disabled=!unlocked;
      b.onclick=()=>{
        closeModal();mode='preview';$('title-screen').hidden=true;stage.select(g.room,g.actor,'smile','enter');labelCast(g.actor);
        preview=document.createElement('div');preview.className='scene-heading';
        const btn=document.createElement('button');btn.className='menu-link';btn.textContent='← Back to gallery';
        btn.onclick=()=>{endPreview();galleryPanel();};preview.append(btn);document.body.append(preview);
      };
      grid.append(b);
    }
    root.append(grid);
  });
}
$('gallery-btn').onclick=galleryPanel;
window.addEventListener('keydown',e=>{
  if($('modal').open||e.target instanceof HTMLInputElement||e.target instanceof HTMLButtonElement&&(e.key==='Enter'||e.key===' '))return;
  if((e.key===' '||e.key==='Enter')&&mode==='story'){e.preventDefault();advance();}
  else if(e.key==='ArrowLeft'&&mode==='story'){e.preventDefault();back();}
  else if(e.key==='Escape'&&mode==='preview')endPreview();
});
showTitle();
