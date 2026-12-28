// Gitaartab uit een MIDI. Uitleg: uitleg/gitaartab.md
'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const melding=s=>$('melding').textContent=s;
const INS={distortion_guitar:'gitaar',overdriven_guitar:'gitaar',acoustic_guitar_nylon:'gitaar',electric_bass_pick:'bas',acoustic_bass:'bas',acoustic_grand_piano:'piano',string_ensemble_1:'strijkers',accordion:'orgel',clarinet:'blazer',violin:'viool',cello:'cello',glockenspiel:'klokkenspel',tuba:'tuba'};
const GIT={'Gewoon (E A D G B e)':[40,45,50,55,59,64],'Halve toon lager (Eb)':[39,44,49,54,58,63],'Drop D':[38,45,50,55,59,64],'Hele toon lager (D)':[38,43,48,53,57,62],'Drop C':[36,43,48,53,57,62]},BAS={'Gewoon (E A D G)':[28,33,38,43],'Drop D':[26,33,38,43],'Halve toon lager (Eb)':[27,32,37,42],'Vijfsnarig (B E A D G)':[23,28,33,38,43]};
let nummers=[],D=null,partij=0,stem=null,tijden=[],aantal=0,groepen=[],greep=[],druk=false;

// ---------- nummers: wat je in Break the Wall geladen hebt, plus wat je hier laadt ----------
function maakLijst(){nummers=Nummers.midi();$('kNummer').innerHTML=nummers.map((n,i)=>`<option value="${i}">${esc(n.naam)}</option>`).join('')}
async function open(i){stop();const n=nummers[i];$('kNummer').value=i;let u;try{u=n.url?new Uint8Array(await(await fetch(n.url)).arrayBuffer()):Nummers.b64in(n.data);D=MidiStijl.lees(u)}catch(e){melding('Dit nummer kan ik niet openen.');return}
 try{localStorage.setItem('gitaartab_laatst',n.naam)}catch(e){}
 $('titel').textContent=n.naam;$('kSpotify').hidden=!!n.url;$('kSpotify').href=Nummers.spotify(n.naam);$('kSpotify').target=$('kSpotify').href.startsWith('https')?'spotify':'';document.title=n.naam+' · gitaartab';
 // tel -> seconde, uit alle noten samen (werkt ook als het tempo wisselt)
 const m=new Map();for(const s of D.sporen)for(const a of s.noten)m.set(a[4],a[0]);tijden=[...m].sort((a,b)=>a[0]-b[0]);
 aantal=Math.ceil((Math.max(...D.sporen.flatMap(s=>s.noten.map(a=>a[4])))+.001)/D.maat);
 const keus=D.sporen.map((s,k)=>({s,k})).filter(q=>!q.s.drum),punt=q=>{const t=q.s.naam.toLowerCase(),g=INS[q.s.ins];return(g=='gitaar'?4:g=='bas'?2:0)+(/guitar|gitaar/.test(t)?3:0)+(/rhythm|rythm|slag/.test(t)?3:0)+(/voice|vocal|zang/.test(t)?-6:0)};
 $('kPartij').innerHTML=keus.map(q=>`<option value="${q.k}">${esc(q.s.naam||'Spoor '+(q.k+1))} (${INS[q.s.ins]||'instrument'})</option>`).join('');
 if(!keus.length){melding('In dit nummer zitten alleen drums.');return}
 $('sVan').value=1;$('sTot').value=aantal;$('sVan').max=$('sTot').max=aantal;$('cdTpm').value=Nummers.cd(n.naam)||Math.round(tpm());stop();kiesPartij(keus.slice().sort((a,b)=>punt(b)-punt(a))[0].k)}
const seconde=b=>{let i=0,j=tijden.length-1;if(j<1)return b*D.tel;while(i<j-1){const k=(i+j)>>1;if(tijden[k][0]<=b)i=k;else j=k}const[p,q]=[tijden[i],tijden[j]];return p[1]+(b-p[0])*(q[1]-p[1])/(q[0]-p[0])};
const telVan=t=>{let i=0,j=tijden.length-1;if(j<1)return t/D.tel;while(i<j-1){const k=(i+j)>>1;if(tijden[k][1]<=t)i=k;else j=k}const[p,q]=[tijden[i],tijden[j]];return p[0]+(t-p[1])*(q[0]-p[0])/(q[1]-p[1]||1)};

function kiesPartij(k){partij=+k;$('kPartij').value=k;const s=D.sporen[partij],laag=Math.min(...s.noten.map(a=>a[2])),bas=/bass|bas\b/i.test(s.naam)||INS[s.ins]=='bas',L=bas?BAS:GIT,namen=Object.keys(L);
 $('kStem').innerHTML=namen.map(n=>`<option>${n}</option>`).join('');$('kStem').value=namen.find(n=>L[n][0]<=laag)||namen.at(-1);stem=L[$('kStem').value];teken()}

// ---------- het blad ----------
function teken(){const s=D.sporen[partij],M=D.maat,per=new Map(),vier=x=>Math.round(x*48)/48;
 for(const a of s.noten){const b=vier(a[4]);if(!per.has(b))per.set(b,[]);per.get(b).push(a)}
 groepen=[...per].sort((p,q)=>p[0]-q[0]).map(([b,l])=>({b,m:l.map(a=>a[2]),l}));greep=Greep.bereken(groepen,stem);
 const ns=stem.length,rij=ns==6?18:19,Y=q=>(ns-1-q)*rij+9,maten=Array.from({length:aantal},()=>({h:'',sl:[]}));let mist=0,ak='';
 const zestien=new Set(groepen.filter(g=>Math.abs(g.b*4-Math.round(g.b*4))<.02&&Math.round(g.b*4)%2).map(g=>Math.floor(g.b/M+1e-6))),hoe=ns==6?$('kAanslag').value:'geen';
 groepen.forEach((g,i)=>{const r=greep[i];let aan=0;mist+=r.mist;const volg=groepen[i+1]?groepen[i+1].b:1e9,nr=Math.floor(g.b/M+1e-6);if(!maten[nr])return;
  const naam=g.m.length>1?Greep.akkoord(g.m):'';if(naam&&(naam!=ak||Math.abs(g.b-nr*M)<.01&&!maten[nr].ak)){maten[nr].h+=`<span class="ak" style="left:${(g.b/M-nr)*100}%">${naam}</span>`;maten[nr].ak=1;maten[nr].vol=g.b/M-nr>.7}if(naam)ak=naam;
  for(const n of r.n){const a=g.l.find(a=>a[2]==stem[n.s]+n.f);let e=Math.min(g.b+Math.max(.2,a[5]),Math.max(g.b+.2,volg)); // tot de volgende aanslag
   for(let q=nr;q<maten.length&&q*M<e-.05;q++){const van=Math.max(g.b,q*M),tot=Math.min(e,(q+1)*M);maten[q].h+=`<span class="n ${n.v}${q>nr?' door':''}" style="left:${(van/M-q)*100}%;width:calc(${(tot-van)/M*100}% - 1px);top:${20+Y(n.s)-8}px">${q>nr?'':n.f}</span>`}
   aan||=1;maten[nr].sl.push(Math.round((g.b-nr*M)*48)+':'+n.s+':'+n.f)}
  if(aan&&hoe!='geen'){const op=hoe=='omenom'&&Math.round(g.b*(zestien.has(nr)?4:2))%2;maten[nr].aan=(maten[nr].aan||'')+`<i class="${op?'op':'neer'}" style="left:${(g.b/M-nr)*100}%">${op?'↑':'↓'}</i>`}});
 const eerder={};$('blad').className='blad'+(ns<6?' bas':'');const kol=!druk&&matchMedia('(max-width:760px)').matches?2:4;$('blad').style.setProperty('--kol',kol);
 let lijnen='';for(let q=0;q<ns;q++)lijnen+=`<i class="sn" style="top:${Y(q)}px"></i>`;for(let t=1;t<M;t++)lijnen+=`<i class="tl" style="left:${t/M*100}%"></i>`;
 let kolom=0,over=0;$('maten').innerHTML=maten.map((m,i)=>{if(over){over--;return''}
  let r=0;while(maten[i+r]&&!maten[i+r].h)r++;if(r>1){over=r-1;kolom=0;return`<div class="rust" data-m="${i}" data-n="${r}">Maat ${i+1} t/m ${i+r}: <span>${r} maten rust</span></div>`}
  const c=kolom++%kol;const k=m.sl.sort().join(),z=k&&eerder[k];if(k&&!z)eerder[k]=i+1;
  const sn=c==0?stem.map((x,q)=>`<span class="snaar" style="top:${Y(q)+14}px">${q==5?'e':Greep.naam(x)}</span>`).join(''):'';
  return`<div class="maat${c==kol-1||i==aantal-1||maten[i+1]&&maten[i+2]&&!maten[i+1].h&&!maten[i+2].h?' eind':''}" data-m="${i}" style="${ns==6?'':'min-height:115px'}"><span class="nr">${i+1}</span>${sn}${z&&!m.vol?`<span class="net">als ${z}</span>`:''}<div class="balk" style="height:${ns*rij}px">${lijnen}</div>${m.h}${hoe=='geen'?'':`<div class="aan">${m.aan||''}</div>`}</div>`}).join('');
 // akkoordnaam en "als maat" naast het maatnummer
 $('maten').querySelectorAll('.ak').forEach(e=>{if(parseFloat(e.style.left)<8)e.style.left='26px'});
 $('maten').querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>{$('sVan').value=+e.dataset.m+1;if(+$('sTot').value<=+e.dataset.m)$('sTot').value=aantal;lusKleur();if(speelt&&speelt.cd)cdStart(+e.dataset.m);else if(speelt)speel();else stop()});
 $('sub').textContent=`${s.naam||'Partij'}, ${aantal} maten, ${Math.round(60/((seconde(aantal*M)-seconde(0))/(aantal*M)))} tellen per minuut, ${M}/4`;
 melding(mist?`${mist} noten passen niet op deze hals en staan er niet bij. Probeer een andere stemming.`:'');lusKleur()}
function lusKleur(){const a=+$('sVan').value,b=+$('sTot').value,aan=$('sLus').checked;$('maten').querySelectorAll('[data-m]').forEach(e=>{const m=+e.dataset.m+1;e.classList.toggle('lus',aan&&m+(+e.dataset.n||1)>a&&m<=b)})}

// ---------- meespelen ----------
let ac=null,speelt=null,beurt=0,wijzer=null;
function stop(){beurt++;$('cd').hidden=$('sWat').value!='cd';document.querySelector('.speler').classList.toggle('cdaan',!$('cd').hidden);$('sSpeel').hidden=!$('cd').hidden;document.querySelector('.speler').classList.remove('loopt');$('cdLoopt').hidden=true;$('cdTik').textContent=`Tik op de eerste tel van maat ${$('sVan').value}`;slaap();if(speelt&&!speelt.cd&&ac)Muziek.stop(ac,.15);speelt=null;$('sSpeel').textContent='Speel';if(wijzer)wijzer.remove();document.querySelectorAll('.rust span').forEach(e=>e.textContent=e.parentNode.dataset.n+' maten rust')}
async function speel(verder){if($('sWat').value=='cd'){stop();$('cdTik').scrollIntoView({block:'nearest'});return}wakker();const ik=++beurt;if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!='running')ac.resume();
 if(speelt&&!verder)Muziek.stop(ac,.1);speelt=null;$('sSpeel').textContent='Stop';
 const wat=$('sWat').value,snel=+$('sTempo').value,sp=D.sporen.filter((s,k)=>wat=='alles'||(wat=='solo')==(k==partij));
 if(!sp.length){melding('Er spelen geen andere instrumenten mee in dit nummer.');stop();return}
 if(!await Muziek.laadInstrumenten(sp.filter(s=>s.ins).map(s=>s.ins),ac)){if(ik==beurt){melding('De instrumenten laden niet. Heb je internet?');stop()}return}
 if(ik!=beurt)return;
 const van=Math.max(1,Math.min(aantal,Math.round(+$('sVan').value)||1)),tot=Math.max(van,Math.min(aantal,Math.round(+$('sTot').value)||aantal)),b0=(van-1)*D.maat,a=seconde(b0),z=seconde(tot*D.maat);
 const knip={...D,duur:z-a,sporen:sp.map(s=>({...s,noten:s.noten.filter(n=>n[4]>=b0-.02&&n[4]<tot*D.maat-.02).map(n=>[Math.max(0,n[0]-a),Math.min(n[1],z-n[0]),n[2],n[3]])})).filter(s=>s.noten.length)};
 let t0=ac.currentTime+.15;if(!verder){const tel=(seconde(b0+1)-a)/snel;t0+=.1;for(let i=0;i<D.maat;i++)Muziek.slag(ac,'hihat',t0+i*tel,i?.35:.6);t0+=D.maat*tel} // aftellen
 if(knip.sporen.length)Muziek.speelMidi(ac,knip,t0,'klassiek',undefined,snel,undefined,.85);
 speelt={nu:()=>ac.currentTime,ik,t0,a,z,snel,eind:t0+(z-a)/snel,maat:-1};if(!verder)requestAnimationFrame(volg)}
function volg(){if(!speelt){return}const s=speelt,nu=s.nu();
 if(nu>=s.eind-.12&&$('sLus').checked&&!s.weer&&!s.cd){s.weer=1;const w=speelt;speel(true).then(()=>requestAnimationFrame(volg));speelt=w;return}
 if(nu>=s.eind+.2){stop();return}
 const b=telVan(s.a+Math.max(0,nu-s.t0)*s.snel),m=Math.min(aantal-1,Math.floor(b/D.maat+1e-4)),el=[...$('maten').children].reverse().find(e=>+e.dataset.m<=m),n=el?+el.dataset.n||1:1;
 if(el){if(!wijzer){wijzer=document.createElement('i');wijzer.id='wijzer'}if(m!=s.maat){s.maat=m;el.append(wijzer);const r=el.getBoundingClientRect();if(r.top<20||r.bottom>innerHeight-170)scrollBy({top:r.top-90,behavior:'smooth'})}wijzer.style.left=(b/D.maat-el.dataset.m)/n*100+'%';if(n>1){const o=+el.dataset.m+n-m;el.querySelector('span').textContent=o>1?`nog ${o} maten rust`:'let op, je mag zo'}}
 requestAnimationFrame(volg)}

// meelopen met de cd, Sonos of Spotify: het scherm loopt op een ingesteld tempo en wordt met tikken gelijkgezet
const tpm=()=>60/((seconde(aantal*D.maat)-seconde(0))/(aantal*D.maat)),klokNu=()=>performance.now()/1000,cdTempo=()=>Math.max(30,Math.min(300,+$('cdTpm').value||tpm()));
function cdStart(m){stop();const a=seconde(m*D.maat),z=seconde(aantal*D.maat),snel=cdTempo()/tpm(),t0=klokNu();speelt={cd:1,nu:klokNu,t0,a,z,snel,eind:t0+(z-a)/snel,maat:-1,anker:[t0,a]};$('sSpeel').textContent='Stop';$('sSpeel').hidden=false;$('cdLoopt').hidden=false;document.querySelector('.speler').classList.add('loopt');$('cdTik').textContent='Gelijkzetten: tik op tel 1 van een maat';wakker();requestAnimationFrame(volg)}
function cdZet(plek,snel){const s=speelt,t=klokNu();s.a=plek;s.t0=t;s.snel=snel||s.snel;s.eind=t+(s.z-plek)/s.snel}
function cdPlek(){return speelt.a+(klokNu()-speelt.t0)*speelt.snel}
$('cdTik').onpointerdown=e=>{e.preventDefault();if(!speelt||!speelt.cd){cdStart(Math.max(1,Math.min(aantal,Math.round(+$('sVan').value)||1))-1);return}
 const s=speelt,plek=seconde(Math.round(telVan(cdPlek())/D.maat)*D.maat),t=klokNu(),duur=t-s.anker[0];let snel=0;
 if(duur>12){const n=(plek-s.anker[1])/duur;if(Math.abs(n/s.snel-1)<.06){snel=n;const v=Math.round(n*tpm()*10)/10;$('cdTpm').value=v;Nummers.zetCd(nummers[$('kNummer').value].naam,v)}else s.anker=[t,plek]} // lang genoeg gelopen: het tempo ook bijstellen
 cdZet(plek,snel)};
const schuif=n=>{if(speelt&&speelt.cd){const d=n*60/tpm();speelt.anker[1]+=d;cdZet(cdPlek()+d)}};$('cdTerug').onclick=()=>schuif(-.5);$('cdVooruit').onclick=()=>schuif(.5);
$('cdTpm').onchange=()=>{const v=cdTempo();$('cdTpm').value=Math.round(v*10)/10;Nummers.zetCd(nummers[$('kNummer').value].naam,v);if(speelt&&speelt.cd){const p=cdPlek();speelt.anker=[klokNu(),p];cdZet(p,v/tpm())}};
let slot=null;async function wakker(){try{if(!slot&&navigator.wakeLock){slot=await navigator.wakeLock.request('screen');slot.onrelease=()=>slot=null}}catch(e){}}
function slaap(){if(slot){slot.release();slot=null}}

// ---------- knoppen ----------
$('sSpeel').onclick=()=>speelt||$('sSpeel').textContent=='Stop'?stop():speel();
for(const k of['sTempo','sWat','sVan','sTot'])$(k).onchange=()=>{lusKleur();if(speelt&&speelt.cd){if(k=='sWat')stop();return}if(speelt&&$('sWat').value!='cd')speel();else stop()};$('sLus').onchange=lusKleur;
$('kNummer').onchange=()=>open(+$('kNummer').value);$('kPartij').onchange=()=>{stop();kiesPartij($('kPartij').value)};
$('kStem').onchange=()=>{stem=(GIT[$('kStem').value]&&$('kStem').value in GIT&&stem.length==6?GIT:BAS)[$('kStem').value];teken()};
$('kSpotify').onclick=()=>{$('sWat').value='cd';stop()};$('kPrint').onclick=()=>print();$('kAanslag').onchange=()=>teken();
window.addEventListener('beforeprint',()=>{druk=true;teken()});window.addEventListener('afterprint',()=>{druk=false;teken()});
let breed=matchMedia('(max-width:760px)');breed.onchange=()=>D&&teken();
$('kBestand').onchange=async()=>{const f=$('kBestand').files[0];$('kBestand').value='';if(!f)return;let r;try{r=await Nummers.laad(f)}catch(e){melding(String(e));return}
 maakLijst();if(r.namen.length)open(nummers.findIndex(n=>n.naam==r.namen[0]));if(r.bladen.length)melding(r.bladen.join(', ')+' vind je in het muziekmenu.')};
maakLijst();{let w=new URLSearchParams(location.search).get('n');try{w=w||localStorage.getItem('gitaartab_laatst')}catch(e){}open(Math.max(0,nummers.findIndex(n=>n.naam==w)))}
window.__test={get D(){return D},get greep(){return greep},get groepen(){return groepen},get speelt(){return speelt},get aantal(){return aantal},get stem(){return stem},seconde,telVan};
