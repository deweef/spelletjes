// De eigen nummers op dit apparaat, gedeeld door het muziekmenu (muziek/) en de tab. Uitleg: uitleg/gitaartab.md
'use strict';
const Nummers=(()=>{
const lees=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},zet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const b64in=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b64uit=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const VOORBEELD={naam:'Slopen! (voorbeeld)',url:'../midi/slopen-eigen-nummer.mid'};
const midi=()=>{const g=new Set();return[...lees('gitaartab_nummers',[]),...lees('breakthewall_eigen',[]).filter(e=>e&&e.data)].filter(e=>!g.has(e.naam)&&g.add(e.naam)).concat(VOORBEELD)};
const bladen=()=>lees('muziek_bladen',[]); // kant-en-klare tabpagina's uit een pakket: {naam, html}
const cd=n=>lees('gitaartab_cd',{})[n],zetCd=(n,v)=>{const a=lees('gitaartab_cd',{});a[n]=v;zet('gitaartab_cd',a)};
// .mid of muziekpakket inlezen -> {namen, bladen} ; gooit een tekst voor de speler als het niet lukt
async function laad(f){if(f.size>5e6)throw'Dat bestand is te groot.';let l=[],bl=[];
 try{if(/\.json$/i.test(f.name)){const p=JSON.parse(await f.text());if(p.soort!='breakthewall-muziek')throw 0;l=(p.liedjes||[]).slice(0,40).map(q=>({naam:String(q.naam).slice(0,80),data:q.data,cd:+q.cd||0}));bl=(p.bladen||[]).slice(0,20).map(q=>({naam:String(q.naam).slice(0,80),html:String(q.html)}))}
  else l=[{naam:f.name.replace(/\.(midi?|kar)$/i,'').replace(/_/g,' '),data:b64uit(new Uint8Array(await f.arrayBuffer())),cd:0}];
  if(!l.length&&!bl.length)throw 0;l.forEach(q=>MidiStijl.lees(b64in(q.data)))}catch(e){throw'Dit is geen MIDI of muziekpakket dat ik kan lezen.'}
 const nieuw=(k,erbij)=>zet(k,[...erbij,...lees(k,[]).filter(o=>!erbij.some(q=>q.naam==o.naam))]);
 if(l.length&&!nieuw('gitaartab_nummers',l.map(({naam,data})=>({naam,data})))||bl.length&&!nieuw('muziek_bladen',bl))throw'Er is geen plek meer op dit apparaat.';
 l.forEach(q=>q.cd&&!cd(q.naam)&&zetCd(q.naam,q.cd));return{namen:l.map(q=>q.naam),bladen:bl.map(q=>q.naam)}}
function weg(naam,blad){const k=blad?'muziek_bladen':'gitaartab_nummers';zet(k,lees(k,[]).filter(q=>q.naam!=naam))}
return{midi,bladen,laad,weg,b64in,cd,zetCd,vanHier:n=>lees('gitaartab_nummers',[]).some(q=>q.naam==n)}})();
