// All characters in this story are fictional adults.
const S=(chapter,room,actor,pose,speaker,line,next=null,choices=null,cue='hold')=>
  ({chapter,room,actor,pose,speaker,line,next,choices,cue});
const C=(label,to,flag=null)=>({label,to,flag});
const I='01 · The Invitation', M='02 · Silk & Secrets', V='03 · The Director’s Game';

export const nodes={
  arrival:S(I,'lounge','vera-formal','smile','Narration',
    'The city has gone quiet beyond the windows. Inside the Velvet Room, the last of the amber lights are just coming on.','veraWelcome',null,'enter'),
  veraWelcome:S(I,'lounge','vera-formal','smirk','Vera',
    'You must be our guest. I’m Vera, the director. Thirty-five years old and still fond of a well-kept secret. May I take your coat?','rules'),
  rules:S(I,'lounge','vera-formal','talk','Vera',
    'Before anything else, we agree on boundaries. Green means continue, yellow means slow down, and red means stop. You can always change your mind.','irisEnter'),
  irisEnter:S(I,'hall','iris','run','Narration',
    'Iris, the twenty-nine-year-old performer, hurries through the hall, laughing as the curtain rises on tonight’s show.','irisHello',null,'cross'),
  irisHello:S(I,'hall','iris','idle','Iris',
    'Perfect timing. The room is yours tonight. Vera has the lounge, and Mara is waiting in the suite. Where would you like to go?',null,[
      C('Visit Mara in the suite','maraMeet','mara'),
      C('Stay with Vera in the lounge','veraMeet','vera'),
      C('Watch the show from the hall','showEnd','show')
    ]),
  maraMeet:S(M,'suite','mara','hold','Mara',
    'Mara, thirty-two, turns from the window. “I chose the silk tonight. You look as though you’re wondering what the collar means.”','maraTease',null,'enter'),
  maraTease:S(M,'suite','mara-suite','hold','Mara',
    '“It’s a promise I make by choice. Tonight I’d like to play with the idea of giving up control. Only if that interests you, too.”','maraLimits',null,'lean'),
  maraLimits:S(M,'suite','mara','hold','Mara',
    'She lays a pair of silk cuffs on the table. “What would make you comfortable? We can keep this to conversation, or agree on a scene.”',null,[
      C('Ask to negotiate a gentle scene','maraNegotiate','scene'),
      C('Choose conversation and a slow dance','maraDance','dance')
    ]),
  maraNegotiate:S(M,'suite','mara-suite','hold','Mara',
    '“No surprises. We’ll use the cuffs only if we both still want to, and either of us can call red. Would you prefer silk or the leather collar as our focus?”',null,[
      C('The silk cuffs','maraSilk','silk'),
      C('The collar and a spoken invitation','maraCollar','collar'),
      C('Actually, let’s just talk','maraTalk','talk')
    ]),
  maraSilk:S(M,'suite','mara','hold','Mara',
    'She draws the silk through her fingers. “Try asking me, properly.” Her smile is a dare, and her steady gaze leaves the answer entirely yours.','maraCheck',null,'lean'),
  maraCollar:S(M,'suite','mara','hold','Mara',
    '“The collar stays where it is. Tonight you can give me a direction, and I’ll tell you whether it suits me.” She waits, amused, for your invitation.','maraCheck',null,'lean'),
  maraCheck:S(M,'suite','mara-suite','hold','Mara',
    'A quiet moment passes between you. “Green?” she asks. You check in together, then draw the curtain on the rest of the world.','maraAfter'),
  maraAfter:S(M,'suite','mara','hold','Mara',
    'Later, she brings water and settles beside you. “I like that you listened. Stay for the sunrise?”','maraEnd',null,'hold'),
  maraDance:S(M,'suite','mara','hold','Mara',
    '“A dance it is.” She offers her hand. The music is slow enough that neither of you has to hurry the space between steps.','maraTalk'),
  maraTalk:S(M,'suite','mara-suite','hold','Mara',
    'Over tea, she tells you why she loves the club. The conversation drifts toward the morning, with no need to promise anything more.','maraEnd'),
  maraEnd:S(M,'suite','mara','hold','Ending · Silk & Secrets',
    'The room grows pale with dawn. Whatever shape the night took, Mara’s last smile is an invitation to meet again. The end.'),
  veraMeet:S(V,'lounge','vera','smirk','Vera',
    'Vera sets down two glasses of water. “I run the room, but I’m not always the one who wants to give the orders.”','veraOutfit',null,'enter'),
  veraOutfit:S(V,'lounge','vera-formal','talk','Vera',
    'She gestures toward a mirror. “Formal silk for the guests. A little black for the private hours. Which version of me would you like to meet?”',null,[
      C('The director in black','veraBlack','black'),
      C('The director in silk','veraSilk','formal')
    ]),
  veraBlack:S(V,'suite','vera','smirk','Vera',
    '“Better?” She adjusts the velvet at her throat. “I enjoy a little restraint in the rules. Tell me what you would never want to try.”','veraLimits',null,'lean'),
  veraSilk:S(V,'lounge','vera-formal','smile','Vera',
    '“Then let’s keep the mystery.” Her smile softens. “Even a dance needs a little trust. What boundaries shall we set?”','veraLimits'),
  veraLimits:S(V,'lounge','vera','talk','Vera',
    'You agree on a stop signal, a check-in, and what is off limits. Vera nods. “Good. The most interesting game is one we can both leave.”',null,[
      C('Invite a playful, verbal scene','veraGame','verbal'),
      C('Ask for a quiet evening together','veraQuiet','quiet')
    ]),
  veraGame:S(V,'suite','vera','smirk','Vera',
    '“Then I’ll give you one rule. Ask for what you want, and listen to the answer.” She lets the silence linger until you both laugh.','veraCheck',null,'lean'),
  veraCheck:S(V,'suite','vera','talk','Vera',
    '“Still green?” You check in. She smiles, takes your hand, and closes the door. The scene fades into the soft pulse of the music.','veraAfter'),
  veraAfter:S(V,'suite','vera-formal','smile','Vera',
    'Afterward, she wraps herself in a robe and offers you a drink. “I hope you feel cared for. Tell me what you liked, and what you’d change.”','veraEnd'),
  veraQuiet:S(V,'lounge','vera-formal','smile','Vera',
    'You talk until the music stops. Vera tells you about the first night she opened the club, and you trade stories over the last of the tea.','veraEnd'),
  veraEnd:S(V,'lounge','vera','smile','Ending · The Director’s Game',
    'The lights come up. Vera presses an invitation into your hand. “Next time, you can choose the music.” The end.'),
  showEnd:S(I,'hall','iris','idle','Iris',
    'The curtain opens. You watch the performance from the best seat in the hall, then thank Iris for a wonderful evening. The end.',null,[
      C('Visit Mara instead','maraMeet','mara'),
      C('Find Vera in the lounge','veraMeet','vera'),
      C('End the evening here','quietEnd','show')
    ],'hold'),
  quietEnd:S(I,'hall','iris','idle','Ending · Curtain Call',
    'You leave the club with the melody still in your head. The invitation remains open for another night. The end.')
};

export const gallery=[
  {id:'veraWelcome',name:'The lounge',room:'lounge',actor:'vera-formal'},
  {id:'irisEnter',name:'Curtain hall',room:'hall',actor:'iris'},
  {id:'maraMeet',name:'Mara’s suite',room:'suite',actor:'mara'},
  {id:'maraSilk',name:'Silk invitation',room:'suite',actor:'mara'},
  {id:'veraBlack',name:'Velvet collar',room:'suite',actor:'vera'},
  {id:'veraEnd',name:'Director’s ending',room:'lounge',actor:'vera'}
];
