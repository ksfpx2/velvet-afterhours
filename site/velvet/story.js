// All characters in this story are fictional adults.
const S=(chapter,room,actor,pose,speaker,line,next=null,choices=null,cue='hold')=>
  ({chapter,room,actor,pose,speaker,line,next,choices,cue});
const C=(label,to,flag=null,lust=0,min=0)=>({label,to,flag,lust,min});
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
    'Mara, thirty-two, turns from the window in a plum silk robe. “Welcome to my suite. Shall we settle in?”','maraDrinks',null,'enter'),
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
    'Later, in her silk robe, she brings water and settles beside you. “I like that you listened. Stay for the sunrise?”','maraDawn',null,'hold'),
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
      C('Invite a playful, verbal scene','veraGame','verbal',2),
      C('Ask for a quiet evening together','veraQuiet','quiet')
    ]),
  veraGame:S(V,'suite','vera','smirk','Vera',
    '“Then I’ll give you one rule. Ask for what you want, and listen to the answer.” She lets the silence linger until you both laugh.','veraMirror',null,'lean'),
  veraCheck:S(V,'suite','vera','talk','Vera',
    '“Still green?” You check in. She smiles, takes your hand, and closes the door. The scene fades into the soft pulse of the music.','veraAfter'),
  veraAfter:S(V,'suite','vera-formal','smile','Vera',
    'Afterward, she offers you a drink. “I hope you feel cared for. Tell me what you liked, and what you’d change.”','veraDawn'),
  veraQuiet:S(V,'lounge','vera-formal','smile','Vera',
    'You talk until the music stops. Vera tells you about the first night she opened the club, and you trade stories over the last of the tea.','veraEnd'),
  veraEnd:S(V,'lounge','vera','smile','Ending · The Director’s Game',
    'The lights come up. Vera presses an invitation into your hand. “Next time, you can choose the music.” The end.'),
  showEnd:S(I,'hall','iris','idle','Iris',
    'The curtain opens. You watch the performance from the best seat in the hall, then thank Iris for a wonderful evening. The end.',null,[
      C('Visit Mara instead','maraMeet','mara'),
      C('Find Vera in the lounge','veraMeet','vera'),
      C('Ask Iris about backstage','irisBackstage','backstage',1),
      C('End the evening here','quietEnd','show')
    ],'hold'),
  quietEnd:S(I,'hall','iris','idle','Ending · Curtain Call',
    'You leave the club with the melody still in your head. The invitation remains open for another night. The end.')
};

Object.assign(nodes,{
  maraDrinks:S(M,'suite','mara','hold','Mara',
    'She gestures toward a tray. “I have tea, sparkling water, and an excellent record collection. What sort of evening did you have in mind?”',null,[
      C('Share tea and conversation','maraMusic','tea'),
      C('Tell her you find her captivating','maraMusic','maraFlirt',2),
      C('Ask to keep things casual','maraRest','casual')
    ]),
  maraMusic:S(M,'suite','mara','hold','Mara',
    '“I can work with that.” She puts on a slow record. “Would you like the lights low, or should we stay here by the window?”',null,[
      C('Dim the lights together','maraWrap','dimLights'),
      C('Stay by the window and talk','maraWrap','windowTalk')
    ]),
  maraWrap:S(M,'suite','mara','hold','Mara',
    'She rests a hand on the sash. “If you’d like to see my private outfit, you can ask. I’ll decide what comes off.”',null,[
      C('Ask her to loosen the robe','maraOpen','loosenRobe',1),
      C('Keep the robe on and talk','maraRest','robeOn')
    ]),
  maraOpen:S(M,'suite','mara','hold','Mara',
    'Mara loosens the sash and opens the robe herself. “Like this?” She waits for your answer.',null,[
      C('Ask whether she wants to take the robe off','maraRobeOff','robeOff',1),
      C('Ask her to tie it again','maraWrap','retieRobe')
    ]),
  maraRobeOff:S(M,'suite','mara','hold','Mara',
    'She slips the robe from her shoulders and hangs it beside the chair. “I’m comfortable here. We can stop at any point.”',null,[
      C('Ask if she would like a completely private change','maraPrivate','privateChange'),
      C('Stay in the lounge outfit and talk','maraTease','stayOutfit'),
      C('Ask her to put the robe back on','maraRest','robeBack')
    ]),
  maraPrivate:S(M,'suite','mara','hold','Private moment',
    'At her invitation, the curtain closes. Mara chooses to take off the rest of her outfit in private. You wait for her invitation to continue.','maraAfter'),
  maraRest:S(M,'suite','mara','hold','Mara',
    'She draws the robe around herself and settles into the chair. “Then tell me something about yourself that nobody at the club knows.”',null,[
      C('Share a personal story','maraDawn','personalStory',1),
      C('Ask about her favorite music','maraMorning','musicTalk')
    ]),
  maraDawn:S('04 · The Long Night','suite','mara','hold','Mara',
    '“There’s still time before dawn.” She offers you a choice of records and a warm smile. “How shall we spend the next hour?”',null,[
      C('Ask her to dance','maraDanceNight','nightDance',2),
      C('Ask for a private invitation to another evening','maraLate','lateInvite',0,3),
      C('Trade secrets over tea','maraLetter','teaSecrets',1),
      C('Say goodnight','maraEnd','goodnight')
    ]),
  maraDanceNight:S('04 · The Long Night','suite','mara','hold','Mara',
    'You move slowly to the music. Mara laughs when you miss a step, then asks what song you would choose for a second dance.',null,[
      C('Let her choose the next song','maraMorning','herSong'),
      C('Choose a song that means something to you','maraLetter','yourSong',1)
    ]),
  maraLetter:S('04 · The Long Night','suite','mara','hold','Mara',
    'She tells you about a letter she once left in a record sleeve. “I never sent it. Perhaps some things are better said aloud.”',null,[
      C('Ask what she would write tonight','maraMorning','letterQuestion',1),
      C('Share a story of your own','maraMorning','yourLetter')
    ]),
  maraMorning:S('04 · The Long Night','suite','mara','hold','Mara',
    'The sky turns silver. Mara writes a song title on a card and hands it to you. “For next time, if you want there to be one.”','maraEnd'),
  maraLate:S('04 · The Long Night','suite','mara','hold','Mara',
    'She smiles at your invitation. “I’d like that.” She writes a date on the back of her card, then asks what you would like to do together next time.',null,[
      C('Suggest another private evening','maraMorning','anotherEvening'),
      C('Suggest a dance at the club','maraDanceNight','anotherDance')
    ]),
  veraMirror:S('05 · Behind the Mirror','suite','vera','smirk','Vera',
    'Vera opens a cabinet of velvet ribbons. “We can make a game of this. You choose the mood, and I’ll tell you what I’m comfortable with.”',null,[
      C('Ask for a playful challenge','veraChallenge','challenge',2),
      C('Keep the conversation gentle','veraCheck','gentle')
    ]),
  veraChallenge:S('05 · Behind the Mirror','suite','vera','talk','Vera',
    '“Three questions. One honest answer each. You can pass on any of them.” She asks what makes an invitation memorable to you.',null,[
      C('Tell her her confidence caught your attention','veraQuestion','veraFlirt',2),
      C('Tell her you appreciate her honesty','veraQuestion','honesty')
    ]),
  veraQuestion:S('05 · Behind the Mirror','suite','vera','smile','Vera',
    '“My turn to answer.” She sets the ribbon aside. “What would you like to know?”',null,[
      C('Ask about the club’s secret traditions','veraTradition','tradition'),
      C('Ask what she wants from tonight','veraInvitation','wants',1)
    ]),
  veraTradition:S('05 · Behind the Mirror','suite','vera','talk','Vera',
    '“Every guest gets to choose a song before dawn. Mine is always the first one played after the doors open.”','veraCheck'),
  veraInvitation:S('05 · Behind the Mirror','suite','vera','smirk','Vera',
    '“A night where I can be myself, without having to manage the room.” She offers her hand. “Would you stay a little longer?”',null,[
      C('Take her hand','veraCheck','veraHand',1),
      C('Suggest a quiet conversation','veraQuiet','veraConversation')
    ]),
  veraDawn:S('05 · Behind the Mirror','suite','vera','smile','Vera',
    'She opens the curtains a little. “Before the club wakes up, I usually take a walk. Join me?”',null,[
      C('Walk with her through the hall','veraWalk','walk'),
      C('Ask her to pick a final song','veraSong','finalSong',1),
      C('Wish her goodnight','veraEnd','veraGoodnight')
    ]),
  veraWalk:S('05 · Behind the Mirror','hall','vera','talk','Vera',
    'The empty hall echoes with your footsteps. She points out the old photographs and tells you which ones she wishes she could step into.','veraEnd'),
  veraSong:S('05 · Behind the Mirror','lounge','vera','smile','Vera',
    'She chooses a record and lets it play from the beginning. “There. That’s how I want to remember tonight.”','veraEnd'),
  irisBackstage:S('06 · Backstage','hall','iris','idle','Iris',
    'Behind the curtain, Iris checks her reflection. “The show is finished, but I’m not ready to go home. Want to help me choose an encore?”',null,[
      C('Ask for a private encore','irisEncore','encore',2),
      C('Help choose the music','irisRecords','records'),
      C('Ask about the show','irisStory','showStory')
    ]),
  irisEncore:S('06 · Backstage','hall','iris','idle','Iris',
    '“An encore just for you, then.” She marks out a few steps across the floor, inviting you to join only if you like.','irisRecords'),
  irisRecords:S('06 · Backstage','hall','iris','idle','Iris',
    'She finds two records in the cabinet. “Something lively, or something slow?”',null,[
      C('Pick the slow song','irisSlow','slowSong',1),
      C('Pick the lively song','irisStory','livelySong')
    ]),
  irisSlow:S('06 · Backstage','hall','iris','idle','Iris',
    'Iris hums along, then offers you a seat beside the stage. “I love this part of the night, when everything finally goes quiet.”','irisStory'),
  irisStory:S('06 · Backstage','hall','iris','idle','Iris',
    'She tells you how she learned the routine. “It took weeks. The first time I got it right, I laughed so hard I had to start again.”',null,[
      C('Ask to hear more over tea','irisTea','irisTea',1),
      C('Thank her for the performance','quietEnd','irisThanks')
    ]),
  irisTea:S('06 · Backstage','hall','iris','idle','Iris',
    'Over tea, you make plans to meet at the next show. Iris draws a star on the back of your invitation. “That’s your seat reservation.”','quietEnd')
});

export const gallery=[
  {id:'veraWelcome',name:'The lounge',room:'lounge',actor:'vera-formal'},
  {id:'irisEnter',name:'Curtain hall',room:'hall',actor:'iris'},
  {id:'maraMeet',name:'Mara’s suite',room:'suite',actor:'mara'},
  {id:'maraSilk',name:'Silk invitation',room:'suite',actor:'mara'},
  {id:'veraBlack',name:'Velvet collar',room:'suite',actor:'vera'},
  {id:'veraEnd',name:'Director’s ending',room:'lounge',actor:'vera'}
];
