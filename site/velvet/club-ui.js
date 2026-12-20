import {people,rooms,activities,privateActivities,newClub,validClub,clock,totalLust,viewOf,applyClub,ending} from './club.js';

const $=id=>document.getElementById(id);
export class ClubUI{
  constructor(stage,{save,exit,chime}){
    this.stage=stage;this.save=save;this.exit=exit;this.chime=chime;this.state=null;this.view='home';this.topic=0;
  }
  start(s){
    this.state=validClub(s)?structuredClone(s):newClub();this.view='home';this.save(this.state);this.render();
  }
  action(a){
    const next=applyClub(this.state,a);
    if(next===this.state)return;
    this.state=next;this.view='home';this.save(next);this.chime();this.render();
  }
  button(label,fn,disabled=false,detail=''){
    const b=document.createElement('button');b.className='choice';b.disabled=disabled;b.textContent=label;
    if(detail){const small=document.createElement('span');small.className='requirement';small.textContent=detail;b.append(small);}
    b.onclick=fn;$('club-choices').append(b);
  }
  page(title,text){
    $('club-speaker').textContent=title;$('club-line').textContent=text;$('club-choices').replaceChildren();
  }
  go(view){this.view=view;this.render();}
  backButton(){this.button('← Back to interactions',()=>this.go('home'));}
  render(){
    const s=this.state;if(!s)return;
    const v=viewOf(s),p=people[v.person],stat=s.stats[v.person];
    this.stage.select(s.room,v.actor,'smile','hold',s.privateMoment?'private':v.wardrobe);
    $('cinema').classList.toggle('dimmed',s.dim);
    $('club-clock').textContent=clock(s.turn)+' · '+(12-s.turn)+' turns left';
    $('club-location').textContent=rooms[s.room].name;
    $('club-person').textContent=p.name+' · '+p.age;
    $('club-stats').textContent='Trust '+stat.trust+'/5 · Lust '+stat.lust+'/5';
    $('lust-meter').hidden=false;$('lust-value').textContent=String(totalLust(s));
    if(s.ended){
      const [title,text]=ending(s);this.page('Ending · '+title,(s.turn===12?s.last+' ':'')+text);
      this.button('Play another evening',()=>this.start(newClub()));
      this.button('Return to title',this.exit);return;
    }
    if(this.view==='map'){
      this.page('Club map','Choose where to go. Moving takes one turn.');
      for(const [id,r] of Object.entries(rooms)){
        const who=people[r.person];this.button(r.name+' · '+who.name,()=>this.action({type:'move',room:id}),id===s.room,id===s.room?'You are here':'Move · 1 turn');
      }
      this.backButton();return;
    }
    if(this.view==='journal'){
      this.page('Evening journal','Relationships and invitations are saved with your evening.');
      for(const [id,person] of Object.entries(people)){
        const t=s.stats[id];this.button(person.name,()=>{},true,'Trust '+t.trust+'/5 · Lust '+t.lust+'/5'+(s.invited[id]?' · Invitation accepted':''));
      }
      this.backButton();return;
    }
    if(this.view==='topics'){
      this.page(p.name,'What would you like to talk about? Each topic can earn points once.');
      p.topics.forEach((t,i)=>this.button(t[0],()=>{this.topic=i;this.go('reply');},!!s.seen[v.person+':'+i],s.seen[v.person+':'+i]?'Discussed':'Conversation'));
      this.backButton();return;
    }
    if(this.view==='reply'){
      const t=p.topics[this.topic];this.page(p.name,t[1]);
      this.button(t[2],()=>this.action({type:'reply',topic:this.topic,reply:0}),false,'+'+t[4]+' Trust · +'+t[5]+' Lust');
      this.button(t[6],()=>this.action({type:'reply',topic:this.topic,reply:1}),false,'+'+t[8]+' Trust · +'+t[9]+' Lust');
      this.button('← Choose another topic',()=>this.go('topics'));return;
    }
    if(this.view==='outfits'){
      this.page('Wardrobe','Ask '+p.name.split(' ')[0]+' about an outfit. They choose to change in private.');
      for(const [id,label] of p.outfits){
        this.button(label,()=>this.action({type:'outfit',outfit:id}),s.outfits[v.person]===id,s.outfits[v.person]===id?'Wearing now':'Request outfit · 1 turn');
      }
      this.backButton();return;
    }
    if(this.view==='activities'){
      this.page('Club activities','Choose an activity with '+p.name.split(' ')[0]+'. Each takes one turn.');
      activities[v.person].forEach((a,i)=>this.button(a[0],()=>this.action({type:'activity',index:i}),!!s.seen[v.person+':activity:'+i],
        s.seen[v.person+':activity:'+i]?'Completed':'+'+a[2]+' Trust · +'+a[3]+' Lust'));
      this.backButton();return;
    }
    if(this.view==='private'){
      this.page('Private invitation',p.name.split(' ')[0]+' accepted your invitation. Choose how to spend the time.');
      privateActivities[v.person].forEach((label,i)=>this.button(label,()=>this.action({type:'private',index:i}),!!s.seen[v.person+':private:'+i],
        s.seen[v.person+':private:'+i]?'Completed':'1 turn'));
      this.backButton();return;
    }
    if(this.view==='invite'){
      this.page('Invitation','Offer an invitation. '+p.name.split(' ')[0]+' can accept or decline.');
      this.button('Invite them to spend the evening together',()=>this.action({type:'invite'}),stat.trust<2||stat.lust<1||!!s.invited[v.person],
        s.invited[v.person]?'Invitation already accepted':'Requires 2 Trust and 1 Lust');
      this.backButton();return;
    }
    if(this.view==='end'){
      this.page('End the evening','You can finish now and see your ending.');
      this.button('Finish evening',()=>this.action({type:'end'}));
      this.backButton();return;
    }
    this.page(s.speaker,s.last);
    this.button('Conversation',()=>this.go('topics'),false,'Choose a topic and response');
    this.button('Club activities',()=>this.go('activities'),false,'Dance, music and shared activities');
    this.button('Offer an invitation',()=>this.go('invite'),false,stat.trust>=2&&stat.lust>=1?'Available':'Requires 2 Trust and 1 Lust');
    if(s.invited[v.person])this.button('Spend private time together',()=>this.go('private'),false,'Invitation accepted');
    if(p.outfits.length)this.button('Discuss outfits',()=>this.go('outfits'));
    this.button(s.dim?'Brighten the lights':'Dim the lights',()=>this.action({type:'light'}),false,'1 turn');
  }
  map(){this.go('map');}
  journal(){this.go('journal');}
  end(){this.go('end');}
  home(){this.go('home');}
}
