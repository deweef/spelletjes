// Akkoorden om mee te spelen: grepen, aanslagritme, grepenplaatje. Uitleg: uitleg/gitaartab.md
const Akkoord=(()=>{
'use strict';
// fret per snaar van dik naar dun (x = niet raken), vinger per snaar (I wijs, M middel, R ring, P pink, - geen)
const GREEP={Em:['022000','-MR---'],E:['022100','-MRI--'],Am:['x02210','--MRI-'],A:['x02220','--IMR-'],Dm:['xx0231','---MRI'],D:['xx0232','---IRM'],G:['320003','MI---R'],C:['x32010','-RM-I-'],
 Bm:['x24432','-IRPMI'],'D/F#':['200232','M--IRP'],'C/D':['xx0010','----I-'],
 'E5':['022xxx','-MR---'],'F#5':['244xxx','IRP---'],'A5':['x022xx','--MR--'],'B5':['x244xx','-IRP--'],'C#5':['x466xx','-IRP--'],'D5':['xx023x','---IR-'],
 // powerchords vanaf de dikke E-snaar: één vorm die over de hals schuift (I Sat by the Ocean). \u200b = onzichtbaar teken, want A5 en B5 bestaan al op een andere plek
 'G#5':['466xxx','IRP---'],'A#5':['688xxx','IRP---'],'B5\u200b':['799xxx','IRP---'],'A5\u200b':['577xxx','IRP---'],
 // kleine grepen op de D-, G- en B-snaar (Heart in a Cage): van de ene naar de andere gaat maar één of twee vingers
 Cm:[['x','x','10','8','8','x'],'--RII-'],Ab:[['x','x','10','8','9','x'],'--RIM-'],Eb:['xx888x','--III-'],Fm:[['x','x','10','10','9','x'],'--MRI-'],Gm:['xx533x','--RII-'],'Cm/A':['xx754x','--RMI-'],F:['xx3211','--RMII']}; // powerchords: de andere snaren niet raken
// aanslagen in achtsten van een maat van vier: [achtste, omhoog]
const RITME={omenom:[[0],[2],[3,1],[5,1],[6],[7,1]],neer:[[0],[2],[4],[6]]};
const snaren=n=>[...GREEP[n][0]].map((f,s)=>f=='x'?null:{s,f:+f,v:GREEP[n][1][s]}).filter(Boolean);
// swing = triolen: de tussenslag komt op twee derde van de tel.
// alle aanslagen van het nummer: {b: tel, n: akkoord, op, d: tellen tot de volgende}; het laatste akkoord sla je één keer aan
function slagen(akk,tellen,ritme,maat=4,swing=0){const uit=[],R=(RITME[ritme]||RITME.omenom).filter(r=>r[0]<maat*2);
 for(let m=0;m*maat<tellen;m++)for(const[a,op]of R){const b=m*maat+a/2+(swing&&a%2?1/6:0);let i=akk.length-1;while(i>=0&&akk[i][0]>b+.01)i--;if(i<0||i==akk.length-1&&uit.length&&uit.at(-1).i==i)continue;uit.push({b,i,n:akk[i][1],op:!!op})}
 uit.forEach((s,k)=>s.d=(uit[k+1]?uit[k+1].b:tellen)-s.b);return uit}
// aanslagen -> noten zoals in een spoor: [seconde, duur, midi, sterkte, tel, tellen]; omlaag van dik naar dun, omhoog alleen de dunne snaren
function noten(sl,stem,seconde){return sl.flatMap(({b,n,op,d})=>{let l=snaren(n);if(op)l=l.slice(-4).reverse();const t=seconde(b),e=seconde(b+d);return l.map((x,i)=>[t+i*.011,Math.max(.1,e-t-i*.011),stem[x.s]+x.f,op?.5:b%4?.62:.75,b,d])})}
// plaatje van de greep; kleuren van de vingers komen uit de pagina
// ligt de greep hoger op de hals, dan begint het plaatje daar en staat het vak ernaast
function plaat(n,breed=64){const X=s=>12+s*8,g=GREEP[n]||n,F=[...g[0]].filter(f=>f>0).map(Number),van=Math.max(...F)>4?Math.min(...F)-1:0;let h=van?`<text x="8" y="22" text-anchor="end" font-size="7" font-weight="800" fill="var(--dof)" stroke="none">${van+1}</text>`:'';for(let s=0;s<6;s++)h+=`<path d="M${X(s)} 14V58" stroke="var(--dof)" stroke-width="${1.6-s*.14}"/>`;for(let f=0;f<5;f++)h+=`<path d="M12 ${14+f*11}H52" stroke="${f||van?'var(--lijn2)':'var(--inkt)'}" stroke-width="${f||van?1:3}"/>`;
 [...g[0]].forEach((f,s)=>{if(f=='x')h+=`<path d="M${X(s)-2.5} 5l5 5m0-5l-5 5" stroke="var(--dof)" stroke-width="1.4"/>`;else if(f=='0')h+=`<circle cx="${X(s)}" cy="7.5" r="2.6" fill="none" stroke="var(--inkt)" stroke-width="1.3"/>`;else h+=`<circle cx="${X(s)}" cy="${8.5+(f-van)*11}" r="4.6" fill="var(--${g[1][s]})"/><text x="${X(s)}" y="${10.8+(f-van)*11}" font-size="6.4" font-weight="800" text-anchor="middle" fill="#fff" stroke="none">${g[1][s]}</text>`});
 return `<svg viewBox="4 0 56 60" width="${breed}" height="${breed*60/56}" style="overflow:visible" role="img" aria-label="${GREEP[n]?'Greep '+n:'Greep'}">${h}</svg>`}
return{GREEP,slagen,noten,plaat,kan:n=>n in GREEP}})();
if(typeof module!='undefined')module.exports=Akkoord;
