// Gitaartab uit een MIDI. Uitleg: uitleg/gitaartab.md
'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lees=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},zet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const b64in=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b64uit=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const melding=s=>$('melding').textContent=s;
const VOORBEELD={naam:'Slopen! (voorbeeld)',url:'../midi/slopen-eigen-nummer.mid'};
const INS={distortion_guitar:'gitaar',overdriven_guitar:'gitaar',acoustic_guitar_nylon:'gitaar',electric_bass_pick:'bas',acoustic_bass:'bas',acoustic_grand_piano:'piano',string_ensemble_1:'strijkers',accordion:'orgel',clarinet:'blazer',violin:'viool',cello:'cello',glockenspiel:'klokkenspel',tuba:'tuba'};
const GIT={'Gewoon (E A D G B e)':[40,45,50,55,59,64],'Halve toon lager (Eb)':[39,44,49,54,58,63],'Drop D':[38,45,50,55,59,64],'Hele toon lager (D)':[38,43,48,53,57,62],'Drop C':[36,43,48,53,57,62]},BAS={'Gewoon (E A D G)':[28,33,38,43],'Drop D':[26,33,38,43],'Halve toon lager (Eb)':[27,32,37,42],'Vijfsnarig (B E A D G)':[23,28,33,38,43]};
let nummers=[],D=null,partij=0,stem=null,tijden=[],aantal=0,groepen=[],greep=[];

// ---------- nummers: wat je in Break the Wall geladen hebt, plus wat je hier laadt ----------
function maakLijst(){const gezien=new Set();nummers=[...lees('gitaartab_nummers',[]),...lees('breakthewall_eigen',[]).filter(e=>e&&e.data)].filter(e=>!gezien.has(e.naam)&&gezien.add(e.naam)).concat(VOORBEELD);
 $('kNummer').innerHTML=nummers.map((n,i)=>`<option value="${i}">${esc(n.naam)}</option>`).join('')}
async function open(i){stop();const n=nummers[i];$('kNummer').value=i;let u;try{u=n.url?new Uint8Array(await(await fetch(n.url)).arrayBuffer()):b64in(n.data);D=MidiStijl.lees(u)}catch(e){melding('Dit nummer kan ik niet openen.');return}
 try{localStorage.setItem('gitaartab_laatst',n.naam)}catch(e){}
 $('titel').textContent=n.naam;document.title=n.naam+' · gitaartab';
 // tel -> seconde, uit alle noten samen (werkt ook als het tempo wisselt)
 const m=new Map();for(const s of D.sporen)for(const a of s.noten)m.set(a[4],a[0]);tijden=[...m].sort((a,b)=>a[0]-b[0]);
 aantal=Math.ceil((Math.max(...D.sporen.flatMap(s=>s.noten.map(a=>a[4])))+.001)/D.maat);
 const keus=D.sporen.map((s,k)=>({s,k})).filter(q=>!q.s.drum),punt=q=>{const t=q.s.naam.toLowerCase(),g=INS[q.s.ins];return(g=='gitaar'?4:g=='bas'?2:0)+(/guitar|gitaar/.test(t)?3:0)+(/rhythm|rythm|slag/.test(t)?3:0)+(/voice|vocal|zang/.test(t)?-6:0)};
 $('kPartij').innerHTML=keus.map(q=>`<option value="${q.k}">${esc(q.s.naam||'Spoor '+(q.k+1))} (${INS[q.s.ins]||'instrument'})</option>`).join('');
 if(!keus.length){melding('In dit nummer zitten alleen drums.');return}
 $('sVan').value=1;$('sTot').value=aantal;$('sVan').max=$('sTot').max=aantal;kiesPartij(keus.slice().sort((a,b)=>punt(b)-punt(a))[0].k)}
const seconde=b=>{let i=0,j=tijden.length-1;if(j<1)return b*D.tel;while(i<j-1){const k=(i+j)>>1;if(tijden[k][0]<=b)i=k;else j=k}const[p,q]=[tijden[i],tijden[j]];return p[1]+(b-p[0])*(q[1]-p[1])/(q[0]-p[0])};
const telVan=t=>{let i=0,j=tijden.length-1;if(j<1)return t/D.tel;while(i<j-1){const k=(i+j)>>1;if(tijden[k][1]<=t)i=k;else j=k}const[p,q]=[tijden[i],tijden[j]];return p[0]+(t-p[1])*(q[0]-p[0])/(q[1]-p[1]||1)};

function kiesPartij(k){partij=+k;$('kPartij').value=k;const s=D.sporen[partij],laag=Math.min(...s.noten.map(a=>a[2])),bas=/bass|bas\b/i.test(s.naam)||INS[s.ins]=='bas',L=bas?BAS:GIT,namen=Object.keys(L);
 $('kStem').innerHTML=namen.map(n=>`<option>${n}</option>`).join('');$('kStem').value=namen.find(n=>L[n][0]<=laag)||namen.at(-1);stem=L[$('kStem').value];teken()}

// ---------- het blad ----------
function teken(){const s=D.sporen[partij],M=D.maat,per=new Map(),vier=x=>Math.round(x*48)/48;
 for(const a of s.noten){const b=vier(a[4]);if(!per.has(b))per.set(b,[]);per.get(b).push(a)}
 groepen=[...per].sort((p,q)=>p[0]-q[0]).map(([b,l])=>({b,m:l.map(a=>a[2]),l}));greep=Greep.bereken(groepen,stem);
 const ns=stem.length,rij=ns==6?18:19,Y=q=>(ns-1-q)*rij+9,maten=Array.from({length:aantal},()=>({h:'',sl:[]}));let mist=0,ak='';
 groepen.forEach((g,i)=>{const r=greep[i];mist+=r.mist;const volg=groepen[i+1]?groepen[i+1].b:1e9,nr=Math.floor(g.b/M+1e-6);if(!maten[nr])return;
  const naam=g.m.length>1?Greep.akkoord(g.m):'';if(naam&&(naam!=ak||Math.abs(g.b-nr*M)<.01&&!maten[nr].ak)){maten[nr].h+=`<span class="ak" style="left:${(g.b/M-nr)*100}%">${naam}</span>`;maten[nr].ak=1}if(naam)ak=naam;
  for(const n of r.n){const a=g.l.find(a=>a[2]==stem[n.s]+n.f);let e=Math.min(g.b+Math.max(.2,a[5]),Math.max(g.b+.2,volg)); // tot de volgende aanslag
   for(let q=nr;q<maten.length&&q*M<e-.05;q++){const van=Math.max(g.b,q*M),tot=Math.min(e,(q+1)*M);maten[q].h+=`<span class="n ${n.v}${q>nr?' door':''}" style="left:${(van/M-q)*100}%;width:calc(${(tot-van)/M*100}% - 1px);top:${20+Y(n.s)-8}px">${q>nr?'':n.f}</span>`}
   maten[nr].sl.push(Math.round((g.b-nr*M)*48)+':'+n.s+':'+n.f)}});
 const eerder={};$('blad').className='blad'+(ns<6?' bas':'');const kol=matchMedia('(max-width:760px)').matches?2:4;
 let lijnen='';for(let q=0;q<ns;q++)lijnen+=`<i class="sn" style="top:${Y(q)}px"></i>`;for(let t=1;t<M;t++)lijnen+=`<i class="tl" style="left:${t/M*100}%"></i>`;
 let kolom=0,over=0;$('maten').innerHTML=maten.map((m,i)=>{if(over){over--;return''}
  let r=0;while(maten[i+r]&&!maten[i+r].h)r++;if(r>1){over=r-1;kolom=0;return`<div class="rust" data-m="${i}" data-n="${r}">Maat ${i+1} t/m ${i+r}: <span>${r} maten rust</span></div>`}
  const c=kolom++%kol;const k=m.sl.sort().join(),z=k&&eerder[k];if(k&&!z)eerder[k]=i+1;
  const sn=c==0?stem.map((x,q)=>`<span class="snaar" style="top:${Y(q)+14}px">${q==5?'e':Greep.naam(x)}</span>`).join(''):'';
  return`<div class="maat${c==kol-1||i==aantal-1||maten[i+1]&&maten[i+2]&&!maten[i+1].h&&!maten[i+2].h?' eind':''}" data-m="${i}" style="${ns==6?'':'min-height:115px'}"><span class="nr">${i+1}</span>${sn}${z?`<span class="net">als ${z}</span>`:''}<div class="balk" style="height:${ns*rij}px">${lijnen}</div>${m.h}</div>`}).join('');
 // akkoordnaam en "als maat" naast het maatnummer
 $('maten').querySelectorAll('.ak').forEach(e=>{if(parseFloat(e.style.left)<8)e.style.left='26px'});
 $('maten').querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>{$('sVan').value=+e.dataset.m+1;if(+$('sTot').value<=+e.dataset.m)$('sTot').value=aantal;lusKleur();if(speelt)speel()});
 $('sub').textContent=`${s.naam||'Partij'}, ${aantal} maten, ${Math.round(60/((seconde(aantal*M)-seconde(0))/(aantal*M)))} tellen per minuut, ${M}/4`;
 melding(mist?`${mist} noten passen niet op deze hals en staan er niet bij. Probeer een andere stemming.`:'');lusKleur()}
function lusKleur(){const a=+$('sVan').value,b=+$('sTot').value,aan=$('sLus').checked;$('maten').querySelectorAll('[data-m]').forEach(e=>{const m=+e.dataset.m+1;e.classList.toggle('lus',aan&&m+(+e.dataset.n||1)>a&&m<=b)})}

// ---------- meespelen ----------
let ac=null,speelt=null,beurt=0,wijzer=null;
function stop(){beurt++;if(speelt&&ac)Muziek.stop(ac,.15);speelt=null;$('sSpeel').textContent='Speel';if(wijzer)wijzer.remove();document.querySelectorAll('.rust span').forEach(e=>e.textContent=e.parentNode.dataset.n+' maten rust')}
async function speel(verder){const ik=++beurt;if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!='running')ac.resume();
 if(speelt&&!verder)Muziek.stop(ac,.1);speelt=null;$('sSpeel').textContent='Stop';
 const wat=$('sWat').value,snel=+$('sTempo').value,sp=D.sporen.filter((s,k)=>wat=='alles'||(wat=='solo')==(k==partij));
 if(!sp.length){melding('Er spelen geen andere instrumenten mee in dit nummer.');stop();return}
 if(!await Muziek.laadInstrumenten(sp.filter(s=>s.ins).map(s=>s.ins),ac)){if(ik==beurt){melding('De instrumenten laden niet. Heb je internet?');stop()}return}
 if(ik!=beurt)return;
 const van=Math.max(1,Math.min(aantal,Math.round(+$('sVan').value)||1)),tot=Math.max(van,Math.min(aantal,Math.round(+$('sTot').value)||aantal)),b0=(van-1)*D.maat,a=seconde(b0),z=seconde(tot*D.maat);
 const knip={...D,duur:z-a,sporen:sp.map(s=>({...s,noten:s.noten.filter(n=>n[4]>=b0-.02&&n[4]<tot*D.maat-.02).map(n=>[Math.max(0,n[0]-a),Math.min(n[1],z-n[0]),n[2],n[3]])})).filter(s=>s.noten.length)};
 let t0=ac.currentTime+.15;if(!verder){const tel=(seconde(b0+1)-a)/snel;t0+=.1;for(let i=0;i<D.maat;i++)Muziek.slag(ac,'hihat',t0+i*tel,i?.35:.6);t0+=D.maat*tel} // aftellen
 if(knip.sporen.length)Muziek.speelMidi(ac,knip,t0,'klassiek',undefined,snel,undefined,.85);
 speelt={ik,t0,a,z,snel,eind:t0+(z-a)/snel,maat:-1};if(!verder)requestAnimationFrame(volg)}
function volg(){if(!speelt){return}const s=speelt,nu=ac.currentTime;
 if(nu>=s.eind-.12&&$('sLus').checked&&!s.weer){s.weer=1;const w=speelt;speel(true).then(()=>requestAnimationFrame(volg));speelt=w;return}
 if(nu>=s.eind+.2){stop();return}
 const b=telVan(s.a+Math.max(0,nu-s.t0)*s.snel),m=Math.min(aantal-1,Math.floor(b/D.maat+1e-4)),el=[...$('maten').children].reverse().find(e=>+e.dataset.m<=m),n=el?+el.dataset.n||1:1;
 if(el){if(!wijzer){wijzer=document.createElement('i');wijzer.id='wijzer'}if(m!=s.maat){s.maat=m;el.append(wijzer);const r=el.getBoundingClientRect();if(r.top<20||r.bottom>innerHeight-170)scrollBy({top:r.top-90,behavior:'smooth'})}wijzer.style.left=(b/D.maat-el.dataset.m)/n*100+'%';if(n>1){const o=+el.dataset.m+n-m;el.querySelector('span').textContent=o>1?`nog ${o} maten rust`:'let op, je mag zo'}}
 requestAnimationFrame(volg)}

// ---------- knoppen ----------
$('sSpeel').onclick=()=>speelt||$('sSpeel').textContent=='Stop'?stop():speel();
for(const k of['sTempo','sWat','sVan','sTot'])$(k).onchange=()=>{lusKleur();if(speelt)speel()};$('sLus').onchange=lusKleur;
$('kNummer').onchange=()=>open(+$('kNummer').value);$('kPartij').onchange=()=>{stop();kiesPartij($('kPartij').value)};
$('kStem').onchange=()=>{stem=(GIT[$('kStem').value]&&$('kStem').value in GIT&&stem.length==6?GIT:BAS)[$('kStem').value];teken()};
$('kPrint').onclick=()=>print();
let breed=matchMedia('(max-width:760px)');breed.onchange=()=>D&&teken();
$('kBestand').onchange=async()=>{const f=$('kBestand').files[0];$('kBestand').value='';if(!f)return;if(f.size>5e6){melding('Dat bestand is te groot.');return}
 let l;try{if(/\.json$/i.test(f.name)){const p=JSON.parse(await f.text());if(p.soort!='breakthewall-muziek')throw 0;l=p.liedjes.slice(0,40).map(q=>({naam:String(q.naam).slice(0,80),data:q.data}))}else l=[{naam:f.name.replace(/\.(midi?|kar)$/i,'').replace(/_/g,' '),data:b64uit(new Uint8Array(await f.arrayBuffer()))}];
  if(!l.length)throw 0;l.forEach(q=>MidiStijl.lees(b64in(q.data)))}catch(e){melding('Dit is geen MIDI of muziekpakket dat ik kan lezen.');return}
 const oud=lees('gitaartab_nummers',[]).filter(o=>!l.some(q=>q.naam==o.naam));const past=zet('gitaartab_nummers',[...l,...oud]);maakLijst();if(!past){nummers=[...l,...nummers];$('kNummer').innerHTML=nummers.map((n,i)=>`<option value="${i}">${esc(n.naam)}</option>`).join('')}
 await open(nummers.findIndex(n=>n.naam==l[0].naam));if(!past)melding('Er is geen plek om dit te bewaren. Je kunt het nu wel gebruiken.')};
maakLijst();{let w='';try{w=localStorage.getItem('gitaartab_laatst')}catch(e){}open(Math.max(0,nummers.findIndex(n=>n.naam==w)))}
window.__test={get D(){return D},get greep(){return greep},get groepen(){return groepen},get speelt(){return speelt},get aantal(){return aantal},get stem(){return stem},seconde,telVan};
