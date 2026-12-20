import fs from 'node:fs';
let s=42;
function rnd(){s=(s*1664525+1013904223)>>>0;return s/4294967296;}
let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 760">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#6da4b3"/><stop offset=".65" stop-color="#e6c6a5"/><stop offset="1" stop-color="#f8d8a6"/></linearGradient>
<linearGradient id="sea" x2=".2" y2="1"><stop stop-color="#73b9bf"/><stop offset="1" stop-color="#22697e"/></linearGradient>
<linearGradient id="hill" x2=".5" y2="1"><stop stop-color="#a0b775"/><stop offset="1" stop-color="#547d58"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#ffe6ad" stop-opacity=".75"/><stop offset="1" stop-color="#ffe6ad" stop-opacity="0"/></radialGradient>
</defs>
<path fill="url(#sky)" d="M0 0h1600v360H0z"/>
<circle cx="1240" cy="158" r="220" fill="url(#glow)"/><circle cx="1240" cy="158" r="47" fill="#ffe1aa"/>
<g fill="#f3dcc3" opacity=".52">
<path d="M700 110q55-22 98-5 25-32 69-17 35 6 55 21 41-7 74 9H700z"/>
<path d="M1295 74q52-18 83-7 31-23 74-11 38 3 55 17 42-5 79 9h-291z"/>
</g>
<path d="M0 282l90-25 55 12 95-55 69 44 71-24 67 31 94-42 94 49 75-23 70 27 80-40 64 29 99-17 85 34H0z" fill="#718e92"/>
<path d="M0 300h1600v460H0z" fill="url(#sea)"/>
<path d="M520 337l102-17 74 8 103-46 88 20 85-53 77 18 97-60 80 46 62-22 90 44 62-12 160 55v54H520z" fill="#64897c"/>
<path d="M0 760V694l196-74 169-24 170-83 169-30 139-71 147-29 170-55 170-12 154 30 166 62v352z" fill="#cbb586"/>
<path d="M0 760V710l208-76 169-20 174-86 159-30 139-69 145-31 171-53 163-13 151 30 160 65v333z" fill="url(#hill)"/>
<path d="M380 760q230-143 475-193t375-165" fill="none" stroke="#bca87c" stroke-width="31"/>
<path d="M380 760q230-143 475-193t375-165" fill="none" stroke="#d3bd8e" stroke-width="21"/>
<g fill="none" stroke="#a8d1cd" opacity=".55">`;
for(let i=0;i<190;i++){
  const x=rnd()*1600,y=307+rnd()*240,w=5+rnd()*39;
  svg+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}" stroke-width="${(.7+rnd()*1.7).toFixed(1)}"/>`;
}
svg+='</g>';
function tree(x,y,k){
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 0l2-31h7L6 0z" fill="#71543b"/><path d="M-33-28l-8-16 7-20 20-12 20-4 23 14 11 22-7 16-23 9-27 2z" fill="#4d7650"/><path d="M-34-47l10-20 23-10 19 4 15 13-21 7-21-1-16 16z" fill="#75945b"/><path d="M-19-65l17-10 16 3 9 10-17 5z" fill="#91ab6b"/></g>`;
}
function house(x,y,k,wall,roof){
  return `<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M-54-9l74 13 40-20-74-12z" fill="#46634a" opacity=".35"/>
  <path d="M-45-57l67 11v48l-67-11z" fill="${wall}"/>
  <path d="M22-46l29-21v48L22 2z" fill="#ae8d70"/>
  <path d="M-52-57l73 13 37-24-73-14z" fill="${roof}"/>
  <path d="M-52-57l37-25 73 14-37 24z" fill="${roof}"/>
  <path d="M-52-57l73 13 37-24" fill="none" stroke="#6b5548" stroke-width="3"/>
  <path d="M-18-28l13 2v25l-13-2z" fill="#725746"/>
  <path d="M-37-43l14 3v15l-14-2zM1-36l14 2v15L1-21z" fill="#82b3bb" stroke="#ead1a0" stroke-width="2"/>
  <path d="M-30-42v16M8-35v15" stroke="#e9cfa1" stroke-width="1.5"/>
  </g>`;
}
for(const a of [[1410,370,.8],[1480,391,1.1],[1535,408,1.2],[1320,375,.7],[1100,398,.65],[1005,429,.75],[875,449,.75]])svg+=tree(...a);
svg+=house(1295,405,1.05,'#e3bc91','#a56854');
svg+=house(1145,441,1.2,'#e7c89e','#976052');
svg+=house(953,500,1.45,'#d7b18b','#756f60');
svg+=house(1365,482,1.35,'#ebc898','#a56350');
for(let i=0;i<35;i++){
  const x=850+rnd()*750,y=485+rnd()*275;
  if(x>1100&&x<1450&&y<560)continue;
  svg+=tree(x.toFixed(1),y.toFixed(1),(.42+rnd()*(y/760)).toFixed(2));
}
svg+='<g opacity=".8">';
for(let i=0;i<500;i++){
  const x=600+rnd()*1000,y=570+rnd()*190;
  if(rnd()<.55)svg+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l3-7 2 7" fill="#668856"/>`;
  else svg+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1+rnd()*2.2).toFixed(1)}" fill="${rnd()<.5?'#e8c178':'#e3a79a'}"/>`;
}
svg+='</g></svg>';
fs.writeFileSync(new URL('./cover.svg',import.meta.url),svg);
