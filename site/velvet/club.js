// The club runs entirely in the browser. Actions are immutable and can be saved as JSON.
export const people={
  vera:{
    name:'Vera Ash',age:35,room:'lounge',role:'Club director',
    outfits:[['black','Black evening outfit','vera'],['formal','Formal suit','vera-formal']],
    topics:[
      ['The club’s history','“I opened the doors on a rainy Tuesday. Nobody came until midnight.”','Ask what happened at midnight','A pianist arrived and played until sunrise.',1,0,'Share a memory of your own','She listens closely to your story.',1,0],
      ['Her favorite music','“A record sounds better when someone else is listening.”','Ask her to choose a song','She selects a warm, slow jazz number.',1,0,'Tell her you love her taste','Her smile turns mischievous.',0,1],
      ['Behind the desk','“Everyone thinks I have the whole night planned.”','Offer to help with the club','She thanks you for noticing the work.',1,0,'Tell her she is captivating','She holds your gaze a moment longer.',0,2],
      ['A future evening','“I like invitations that leave room for surprises.”','Ask about her ideal evening','She describes a quiet walk after closing.',1,0,'Invite her for a dance sometime','She considers the invitation with a smile.',0,2]
    ],
    welcome:'Vera looks up from the lounge bar. “What brings you my way?”',
    invitation:'Vera takes your hand. “One dance, and then we can see where the evening goes.”'
  },
  mara:{
    name:'Mara Vale',age:32,room:'suite',role:'Private guest',
    outfits:[['robe','Plum silk robe','mara'],['lavender','Lavender lace set','mara'],['black','Black lace set','mara-suite']],
    topics:[
      ['The record collection','“I collect songs the way other people collect postcards.”','Ask about her first record','She remembers finding it at a street market.',1,0,'Say her enthusiasm is charming','She laughs and leans closer.',0,1],
      ['The view','“This window is my favorite part of the suite.”','Watch the city together','She points out the places she loves.',1,0,'Tell her she is the best view','She smiles at your playful compliment.',0,2],
      ['The silk sash','“I choose what I wear and when I change it.”','Tell her you respect that','She appreciates your attention to her boundaries.',1,0,'Admire her evening look','She gives you a warm, teasing smile.',0,1],
      ['A letter at dawn','“I once left a letter inside a record sleeve.”','Ask what it said','She tells you a story about an old friend.',1,0,'Offer to write her a note','She hands you a card and a pen.',1,1]
    ],
    welcome:'Mara sets down her tea. “I was hoping for a little company.”',
    invitation:'Mara draws the curtains for privacy. “I’d like to spend the rest of the evening with you.”'
  },
  iris:{
    name:'Iris Lane',age:29,room:'hall',role:'Performer',outfits:[],
    topics:[
      ['The performance','“That last turn took me weeks to learn.”','Ask how she practiced','She demonstrates the steps slowly.',1,0,'Tell her she stole the show','She grins and gives a theatrical bow.',0,2],
      ['Backstage music','“A good encore needs the right song.”','Help choose a record','You agree on a lively number.',1,0,'Ask her for a private encore','She smiles. “I might be persuaded.”',0,1],
      ['Her day off','“I usually forget to take one.”','Suggest a relaxing day','She describes a picnic by the river.',1,0,'Invite her on a future date','She blushes and asks what you have in mind.',0,2],
      ['The empty hall','“It feels different when the audience leaves.”','Listen to her story','She tells you what she loves about the stage.',1,0,'Offer her a slow dance','She offers her hand.',0,2]
    ],
    welcome:'Iris waves from the stage. “You caught me between routines.”',
    invitation:'Iris puts on a slow song. “Stay for the encore. I’d like that.”'
  }
};
export const rooms={
  lounge:{name:'Velvet Lounge',person:'vera'},
  suite:{name:'Private Suite',person:'mara'},
  hall:{name:'Curtain Hall',person:'iris'}
};
export const activities={
  vera:[
    ['Choose tonight’s opening record','Vera cues up the record. “Now the club sounds like itself.”',1,0],
    ['Dance in the empty lounge','Vera follows your lead for a few steps, then playfully changes the rhythm.',0,2],
    ['Help arrange the invitation cards','She shows you the handwritten cards and lets you choose the ribbon.',1,0]
  ],
  mara:[
    ['Explore the record collection','Mara pulls out a favorite and tells you where she found it.',1,0],
    ['Share a slow dance','She offers her hand. You find the rhythm together.',0,2],
    ['Write a note for the morning','She smiles as you compare what you hope tomorrow will bring.',1,0]
  ],
  iris:[
    ['Learn a step from the show','Iris breaks the routine into easy steps and cheers when you get it.',1,0],
    ['Ask for a playful encore','Iris gives you a dazzling smile and performs a short encore.',0,2],
    ['Help put away the stage props','She tells you a funny story about the first time a prop went missing.',1,0]
  ]
};
export const privateActivities={
  vera:['Share a private dance','Talk over a quiet nightcap'],
  mara:['Spend a private evening together','Share a quiet moment by the window'],
  iris:['Share a private encore','Talk after the show']
};
const privateLines={
  vera:['Vera closes the lounge door. “I’m glad you stayed.” The music carries on softly.','Vera shares the story of her first night at the club.'],
  mara:['Mara draws the curtains for privacy. The rest of the evening belongs to the two of you.','Mara settles beside the window and tells you what she hopes the morning brings.'],
  iris:['Iris closes the stage curtain for a private encore. She bows with a delighted smile.','Iris sits beside you and talks about the routines she wants to try next.']
};
export function newClub(){
  return {version:1,turn:0,room:'lounge',stats:{vera:{trust:0,lust:0},mara:{trust:0,lust:0},iris:{trust:0,lust:0}},
    outfits:{vera:'black',mara:'robe'},seen:{},invited:{},dim:false,last:people.vera.welcome,speaker:'Vera',ended:false};
}
export function validClub(s){
  return !!(s&&s.version===1&&rooms[s.room]&&Number.isInteger(s.turn)&&s.turn>=0&&s.turn<=12&&
    s.stats&&Object.keys(people).every(p=>Number.isFinite(s.stats[p]?.trust)&&Number.isFinite(s.stats[p]?.lust))&&s.seen&&s.invited&&s.outfits);
}
export function clock(turn){const minutes=18*60+turn*30;return String(Math.floor(minutes/60)%24).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');}
export function totalLust(s){return Object.values(s.stats).reduce((a,p)=>a+p.lust,0);}
export function viewOf(s){
  const p=rooms[s.room].person,person=people[p],outfit=person.outfits.find(x=>x[0]===s.outfits[p]);
  return {person:p,actor:outfit?.[2]||'iris',wardrobe:p==='mara'&&s.outfits.mara==='robe'?'wrapped':null};
}
export function applyClub(previous,action){
  if(!validClub(previous)||previous.ended)return previous;
  const s=structuredClone(previous),p=rooms[s.room].person,person=people[p],stat=s.stats[p];
  s.privateMoment=false;
  if(action.type==='move'&&rooms[action.room]&&action.room!==s.room){
    s.room=action.room;s.speaker=people[rooms[s.room].person].name.split(' ')[0];s.last=people[rooms[s.room].person].welcome;
  }else if(action.type==='reply'){
    const topic=person.topics[action.topic];if(!topic||![0,1].includes(action.reply))return previous;
    const i=action.reply===0?2:6,key=p+':'+action.topic;
    if(!s.seen[key]){
      stat.trust=Math.min(5,stat.trust+topic[i+2]);stat.lust=Math.min(5,stat.lust+topic[i+3]);s.seen[key]=true;
    }
    s.speaker=person.name.split(' ')[0];s.last=topic[i+1];
  }else if(action.type==='outfit'){
    if(!person.outfits.some(x=>x[0]===action.outfit)||s.outfits[p]===action.outfit)return previous;
    s.outfits[p]=action.outfit;s.speaker=person.name.split(' ')[0];s.last='“Sure, I’ll change into '+person.outfits.find(x=>x[0]===action.outfit)[1].toLowerCase()+'. Give me a moment.”';
  }else if(action.type==='invite'){
    if(stat.trust<2||stat.lust<1||s.invited[p])return previous;
    s.invited[p]=true;s.speaker=person.name.split(' ')[0];s.last=person.invitation;
  }else if(action.type==='activity'){
    const a=activities[p][action.index],key=p+':activity:'+action.index;
    if(!a||s.seen[key])return previous;
    s.seen[key]=true;stat.trust=Math.min(5,stat.trust+a[2]);stat.lust=Math.min(5,stat.lust+a[3]);
    s.speaker=person.name.split(' ')[0];s.last=a[1];
  }else if(action.type==='private'){
    const line=privateLines[p][action.index],key=p+':private:'+action.index;
    if(!s.invited[p]||!line||s.seen[key])return previous;
    s.seen[key]=true;s.speaker=person.name.split(' ')[0];s.last=line;
    s.privateMoment=action.index===0;
    if(action.index===0)stat.lust=Math.min(5,stat.lust+1);else stat.trust=Math.min(5,stat.trust+1);
  }else if(action.type==='light'){
    s.dim=!s.dim;s.speaker='Narration';s.last=s.dim?'The lights sink to a warm glow.':'The room brightens again.';
  }else if(action.type==='end'){
    s.ended=true;return s;
  }else return previous;
  s.turn=Math.min(12,s.turn+1);if(s.turn>=12)s.ended=true;return s;
}
export function ending(s){
  const names=Object.keys(s.invited).filter(p=>s.invited[p]);
  if(names.length>1)return ['A night to remember','You leave with several invitations for another evening and a whole club of new friends.'];
  if(names.length===1){const name=people[names[0]].name.split(' ')[0];return [name+'’s invitation','You and '+name+' make plans to meet again. The club closes on a warm goodbye.'];}
  const closest=Object.keys(people).sort((a,b)=>s.stats[b].trust-s.stats[a].trust)[0];
  if(s.stats[closest].trust>=2)return ['A new friendship','You leave with '+people[closest].name.split(' ')[0]+'’s promise to keep in touch.'];
  return ['The quiet evening','You explore the club at your own pace and leave the invitation open for another night.'];
}
