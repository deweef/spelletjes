// De eigen nummers op dit apparaat, gedeeld door het muziekmenu (muziek/) en de tab. Uitleg: uitleg/gitaartab.md
'use strict';
const Nummers=(()=>{
const lees=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},zet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const b64in=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b64uit=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const VOORBEELD={naam:'Slopen! (voorbeeld)',url:'../midi/slopen-eigen-nummer.mid'};
const midi=()=>{const g=new Set();return[...lees('gitaartab_nummers',[]),...lees('breakthewall_eigen',[]).filter(e=>e&&e.data)].filter(e=>!g.has(e.naam)&&g.add(e.naam)).concat(VOORBEELD)};
const bladen=()=>lees('muziek_bladen',[]); // kant-en-klare tabpagina's uit een pakket: {naam, html}
const cd=n=>lees('gitaartab_cd',{})[n],zetCd=(n,v)=>{const a=lees('gitaartab_cd',{});a[n]=v;zet('gitaartab_cd',a)};
// hoe moet de gitaar staan voor dit nummer: {kop, snaren, rang} (rang = volgorde in de lijsten: gewoon, capo, lager gestemd); null als het niet in het nummer staat
function stemming(n){if(n&&n.gp&&n.gp.level)return{kop:'Oefenmix',snaren:'',rang:-1};const g=n&&n.gp,G=g?g.sporen.filter(s=>s.stem.length==6):[];if(!G.length)return null;const mp=(mijn(n.naam)||g.mijn||[])[0],s=G.find(s=>mp&&s.naam==mp.p)||G[0],d=s.stem.map((x,i)=>x-[40,45,50,55,59,64][i]),N=d[0]==-1?['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']:['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'],snaren=s.stem.map((x,i)=>i==5?N[x%12].toLowerCase():N[x%12]).join(' '),al=k=>d.every(x=>x==k);
 const kop=al(0)?'Gewone stemming':al(-1)?'Halve toon lager':al(-2)?'Hele toon lager':d[0]==-2&&d.slice(1).every(x=>!x)?'Drop D':'Andere stemming',c=g.capo||0;return{kop:kop+(c?`, capo op vakje ${c}`:''),snaren,rang:(al(0)?0:100-d.reduce((a,x)=>a+x,0))+c}}
// lijst in groepjes per stemming: [[kop, snaren, nummers], ..]; zonder stemming achteraan
function perStemming(l){const m=new Map();for(const n of l){const t=stemming(n)||{kop:'Overige nummers',snaren:'',rang:999},k=t.kop+t.snaren;if(!m.has(k))m.set(k,{...t,l:[]});m.get(k).l.push(n)}return[...m.values()].sort((a,b)=>a.rang-b.rang).map(g=>[g.kop,g.snaren,g.l])}
// mijn partij: [{van: maat, p: naam van het spoor}], per nummer
const mijn=n=>lees('gitaartab_mijn',{})[n]||null,zetMijn=(n,v)=>{const a=lees('gitaartab_mijn',{});if(v)a[n]=v;else delete a[n];zet('gitaartab_mijn',a)};
// het echte nummer (mp3 of m4a) blijft op dit apparaat, in IndexedDB; de maattijden {begin: seconde van maat 1, tempo} staan in localStorage
const db=(soort,doe)=>new Promise((ok,mis)=>{const o=indexedDB.open('muziek_geluid',1);o.onupgradeneeded=()=>o.result.createObjectStore('g');o.onerror=()=>mis(o.error);
 o.onsuccess=()=>{const d=o.result,t=d.transaction('g',soort),r=doe(t.objectStore('g'));t.oncomplete=()=>{d.close();ok(r.result)};t.onerror=t.onabort=()=>{d.close();mis(t.error)}}});
const geluid=n=>db('readonly',s=>s.get(n)),zetGeluid=(n,v)=>db('readwrite',s=>v?s.put(v,n):s.delete(n));
const maattijd=n=>lees('gitaartab_maattijd',{})[n]||null,zetMaattijd=(n,v)=>{const a=lees('gitaartab_maattijd',{});a[n]=v;zet('gitaartab_maattijd',a)};
// waar de opname in de privémap staat (uit het pakket)
const zetBron=(n,p)=>{const a=lees('gitaartab_bron',{});if(/^geluid\/[\w .-]+\.(mp3|m4a)$/i.test(p||''))a[n]=p;else delete a[n];zet('gitaartab_bron',a)},bron=n=>lees('gitaartab_bron',{})[n]||'';
// Spotify: het nummer openen (geen koppeling). Het id komt uit het pakket; anders zoeken op naam. Op iPhone en iPad meteen de app.
const zetSpotify=(n,id)=>{if(/^[A-Za-z0-9]{22}$/.test(id||'')){const a=lees('gitaartab_spotify',{});a[n]=id;zet('gitaartab_spotify',a)}};
const spotify=n=>{const id=lees('gitaartab_spotify',{})[n],ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1,p=id?['track',id]:['search',encodeURIComponent(n)];return ios?'spotify:'+p.join(':'):'https://open.spotify.com/'+p.join('/')};
const matenLees=m=>Array.isArray(m)&&m.length>1&&m.every((x,i)=>typeof x=='number'&&(!i||x>m[i-1]))?m:undefined;
// uit een Guitar Pro-bestand: eigen MIDI, namen van de stukken en per gitaar of bas de echte snaren en frets [tel, duur, snaar, fret, vlag]
const gpLees=g=>{if(!g||!g.data||!Array.isArray(g.sporen))return null;MidiStijl.lees(b64in(g.data));return{bron:String(g.bron),data:g.data,begin:+g.begin||0,tempo:+g.tempo||0,maten:matenLees(g.maten),akkoorden:Array.isArray(g.akkoorden)&&g.akkoorden.length?g.akkoorden.map(a=>[+a[0],String(a[1])]):undefined,begeleidt:(g.begeleidt||[]).map(String),swing:g.swing?1:undefined,akkoordlied:g.akkoordlied?1:undefined,level:+g.level||undefined,over:g.over?String(g.over).slice(0,80):undefined,makkelijk:g.makkelijk&&Array.isArray(g.makkelijk.noten)&&g.makkelijk.noten.length?{voor:(g.makkelijk.voor||[]).map(String),noten:g.makkelijk.noten.map(a=>[+a[0],+a[1],+a[2],+a[3],/^[IMRPO]$/.test(a[4])?a[4]:'O'])}:undefined,vingers:Array.isArray(g.vingers)?g.vingers.map(w=>({van:+w.van,tot:+w.tot,v:Object.fromEntries(Object.entries(w.v).filter(([k,x])=>/^\d\.\d+$/.test(k)&&/^[IMRP]$/.test(x)))})):undefined,rust:Array.isArray(g.rust)?g.rust.map(Number):undefined,tekst:Array.isArray(g.tekst)&&g.tekst.length?g.tekst.map(q=>[+q[0],+q[1],q[2].map(w=>[+w[0],String(w[1])])]):undefined,stukken:(g.stukken||[]).map(s=>[+s[0]||1,String(s[1])]),mijn:(g.mijn||[]).map(m=>({van:+m.van||1,p:String(m.p)})),
 capo:+(g.sporen.find(s=>s.capo&&s.stem.length==6)||{}).capo||undefined,sporen:g.sporen.map(s=>({naam:String(s.naam),bundel:Array.isArray(s.bundel)?s.bundel.map(String):undefined,stem:s.stem.map(Number),noten:s.noten.map(a=>a.map(Number))}))}};
// ander tabbestand dan op dit apparaat stond: de maten tellen anders, dus maattijden en mijn partij opnieuw (eigen bijstelling van het balkje blijft)
function gpNieuw(q){const had=lees('gitaartab_nummers',[]).find(o=>o.naam==q.naam);if(!q.gp)return;if(had&&had.gp&&had.gp.bron==q.gp.bron){ // zelfde tabbestand: alleen een nieuwe voorzet voor mijn partij overnemen, als de speler de oude niet zelf had veranderd
  const plat=l=>(l||[]).map(a=>a.van+a.p).join(),nu=mijn(q.naam);if(q.gp.mijn.length&&plat(q.gp.mijn)!=plat(had.gp.mijn)&&(!nu||plat(nu)==plat(had.gp.mijn)))zetMijn(q.naam,q.gp.mijn);return}
 const m=maattijd(q.naam),was=had&&had.gp?had.gp.begin:q.oud,d=m&&was?m.begin-was:0,mp=mijn(q.naam);
 if(q.gp.tempo)zetMaattijd(q.naam,{begin:q.gp.begin+(Math.abs(d)<.5?d:0),tempo:q.gp.tempo,maten:q.gp.maten});if(!(had&&had.gp&&mp&&mp.every(a=>q.gp.sporen.some(s=>s.naam==a.p))))zetMijn(q.naam,q.gp.mijn.length?q.gp.mijn:null)}
// .mid of muziekpakket inlezen -> {namen, bladen} ; gooit een tekst voor de speler als het niet lukt
async function laad(f){if(/^audio\/(?!mid|x-mid)/.test(f.type)||/\.(mp3|m4a|wav|aac|flac)$/i.test(f.name))throw'Dit is een geluidsbestand. Open eerst het nummer en kies daar bij Je hoort: het echte nummer.';if(f.size>5e6)throw'Dat bestand is te groot.';let l=[],bl=[];
 try{if(/\.json$/i.test(f.name)){const p=JSON.parse(await f.text());if(p.soort!='breakthewall-muziek')throw 0;l=(p.liedjes||[]).slice(0,40).map(q=>({naam:String(q.naam).slice(0,80),data:q.data,cd:+q.cd||0,geluid:q.geluid&&+q.geluid.tempo?{begin:+q.geluid.begin||0,tempo:+q.geluid.tempo,maten:matenLees(q.geluid.maten),bestand:q.geluid.bestand,zonder:q.geluid.zonder,gitaar:q.geluid.gitaar}:null,spotify:q.spotify,gp:gpLees(q.gp),oud:q.geluid&&+q.geluid.begin,mijn:Array.isArray(q.mijn)?q.mijn.map(m=>({van:+m.van||1,p:String(m.p)})):null}));bl=(p.bladen||[]).slice(0,20).map(q=>({naam:String(q.naam).slice(0,80),html:String(q.html),spotify:q.spotify}))}
  else l=[{naam:f.name.replace(/\.(midi?|kar)$/i,'').replace(/_/g,' '),data:b64uit(new Uint8Array(await f.arrayBuffer())),cd:0}];
  if(!l.length&&!bl.length)throw 0;l.forEach(q=>MidiStijl.lees(b64in(q.data)))}catch(e){throw'Dit is geen MIDI of muziekpakket dat ik kan lezen.'}
 const nieuw=(k,erbij)=>zet(k,[...erbij,...lees(k,[]).filter(o=>!erbij.some(q=>q.naam==o.naam))]);
 l.forEach(gpNieuw);if(l.length&&!nieuw('gitaartab_nummers',l.map(({naam,data,gp})=>gp?{naam,data,gp}:{naam,data}))||bl.length&&!nieuw('muziek_bladen',bl))throw'Er is geen plek meer op dit apparaat.';
 [...l,...bl].forEach(q=>zetSpotify(q.naam,q.spotify));l.forEach(q=>{const g=q.gp&&q.gp.tempo?q.gp:q.geluid;if(g&&!maattijd(q.naam))zetMaattijd(q.naam,{begin:g.begin,tempo:g.tempo,maten:g.maten})});l.forEach(q=>{const g=q.geluid||{};zetBron(q.naam,g.bestand);zetBron(q.naam+'|zonder',g.zonder);zetBron(q.naam+'|gitaar',g.gitaar)});l.forEach(q=>q.mijn&&!mijn(q.naam)&&zetMijn(q.naam,q.mijn));l.forEach(q=>q.cd&&!cd(q.naam)&&zetCd(q.naam,q.cd));return{namen:l.map(q=>q.naam),bladen:bl.map(q=>q.naam)}}
// het pakket uit Marcels privémap op GitHub, met een sleutel (fijnmazig token, alleen lezen). De sleutel gaat alleen naar api.github.com.
const MAP='https://api.github.com/repos/deweef/Muziek/contents/',BRON=MAP+'break-the-wall/muziek%20van%20Marcel.json',S='muziek_sleutel';
const sleutel=()=>{try{return localStorage.getItem(S)||''}catch(e){return''}},zetSleutel=k=>{try{k?localStorage.setItem(S,k):localStorage.removeItem(S)}catch(e){}};
async function haalTekst(k=sleutel()){let r;try{r=await fetch(BRON,{headers:{Authorization:'Bearer '+k,Accept:'application/vnd.github.raw+json'},cache:'no-store',signal:AbortSignal.timeout?AbortSignal.timeout(15000):undefined})}catch(e){throw{offline:true,uit:'Geen verbinding met GitHub. Je hoort en ziet wat er al op dit apparaat staat.'}}
 if(r.status==401)throw{sleutel:true,uit:'GitHub kent deze sleutel niet. Is hij helemaal gekopieerd, of verlopen?'};
 if(r.status==404)throw{sleutel:true,uit:'Deze sleutel mag niet in de map Muziek. Kies bij het maken de repository Muziek en geef Contents leesrecht.'};
 if(!r.ok)throw{uit:'GitHub geeft nu geen antwoord. Probeer het straks nog eens.'};return r.text()}
// de opname één keer ophalen en op het apparaat bewaren
async function haalGeluid(n,stap){const p=bron(n),k=sleutel();if(!p||!k)return false;const r=await fetch(MAP+p.split('/').map(encodeURIComponent).join('/'),{headers:{Authorization:'Bearer '+k,Accept:'application/vnd.github.raw'}});if(!r.ok)throw r.status;
 const tot=+r.headers.get('content-length'),rd=r.body.getReader(),st=[];let heb=0;for(;;){const{done,value}=await rd.read();if(done)break;st.push(value);heb+=value.length;stap(tot&&heb<=tot?Math.round(heb/tot*100)+'%':(heb/1e6).toFixed(1)+' MB')}
 await zetGeluid(n,{naam:p.split('/').pop(),bron:p,type:/m4a$/i.test(p)?'audio/mp4':'audio/mpeg',data:await new Blob(st).arrayBuffer()});return true}
async function haal(k){const t=await haalTekst(k);let r;try{r=await laad({name:'pakket.json',size:t.length,text:async()=>t})}catch(e){throw{uit:String(e)}}
 const nu=[...r.namen,...r.bladen];for(const n of lees('muziek_gehaald',[]))if(!nu.includes(n)){weg(n);weg(n,1)} // uit de privémap gehaald: hier ook weg
 zet('muziek_gehaald',nu);return r}
function weg(naam,blad){if(!blad)for(const v of['','|zonder','|gitaar']){zetGeluid(naam+v).catch(()=>{});zetBron(naam+v)}const k=blad?'muziek_bladen':'gitaartab_nummers';zet(k,lees(k,[]).filter(q=>q.naam!=naam))}
// oefenmix: hoogste level dat de speler zelf heeft afgetikt
const level=()=>+lees('muziek_level',0)||0,zetLevel=n=>n>level()&&zet('muziek_level',n);
return{level,zetLevel,midi,bladen,stemming,perStemming,laad,weg,haal,haalTekst,sleutel,zetSleutel,spotify,bron,haalGeluid,geluid,zetGeluid,maattijd,zetMaattijd,mijn,zetMijn,gehaald:n=>!!sleutel()&&lees('muziek_gehaald',[]).includes(n),b64in,cd,zetCd,vanHier:n=>lees('gitaartab_nummers',[]).some(q=>q.naam==n)}})();
