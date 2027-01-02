// Gitaartab uit een MIDI. Uitleg: uitleg/gitaartab.md
'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const melding=s=>$('melding').textContent=s;
const INS={distortion_guitar:'gitaar',overdriven_guitar:'gitaar',acoustic_guitar_nylon:'gitaar',electric_bass_pick:'bas',acoustic_bass:'bas',acoustic_grand_piano:'piano',string_ensemble_1:'strijkers',accordion:'orgel',clarinet:'blazer',violin:'viool',cello:'cello',glockenspiel:'klokkenspel',tuba:'tuba'};
const{GIT,BAS}=Greep;
let nummers=[],D=null,partij=0,stem=null,tijden=[],aantal=0,groepen=[],greep=[],druk=false,mijn=null,mijnSpoor=null,gp=null,hals={};
const blad=s=>s.blad||s.noten; // blad = noten uit een Guitar Pro-bestand: [,, midi,, tel, tellen, snaar, fret, vlag (1 dood, 2 gedempt, 4 slide, 8 hammer-on of pull-off, 16 opdrukken, 32 vibrato), stemming]
const spoor=()=>partij=='mijn'?mijnSpoor:D.sporen[partij],spoorNaam=k=>D.sporen[k].naam||'Spoor '+(k+1);

// ---------- nummers: wat je in Break the Wall geladen hebt, plus wat je hier laadt ----------
let oef=new URLSearchParams(location.search).has('oef')&&Oefen.lees(); // toonladders en arpeggio's
function maakLijst(){nummers=oef?[{naam:Oefen.naam(oef),oef}]:Nummers.midi();$('kNummer').innerHTML=Nummers.perStemming(nummers).map(([kop,snaren,l])=>`<optgroup label="${esc(kop)}">${l.map(n=>`<option value="${nummers.indexOf(n)}">${esc(n.naam)}</option>`).join('')}</optgroup>`).join('')}
async function open(i){stop();const n=nummers[i];$('kNummer').value=i;let u;try{if(n.oef){gp=null;D=Oefen.maak(n.oef)}else{u=n.url?new Uint8Array(await(await fetch(n.url)).arrayBuffer()):Nummers.b64in(n.data);gp=n.gp||null;if(gp&&gp.stukken&&gp.stukken.length&&gp.stukken[0][0]==2)gp={...gp,opmaat:1,stukken:[[1,gp.stukken[0][1]],...gp.stukken.slice(1)]};if(gp)u=Nummers.b64in(gp.data);D=MidiStijl.lees(u)}}catch(e){melding('Dit nummer kan ik niet openen.');return}
 if(!n.oef)try{localStorage.setItem('gitaartab_laatst',n.naam)}catch(e){}
 $('titel').textContent=n.naam;$('kSpotify').hidden=!!n.url||!!n.oef||!!(gp&&gp.level);$('sWat').querySelectorAll('[value=echt]').forEach(e=>e.textContent=gp&&gp.level?'de dj-mix':'het echte nummer (mp3)');$('kSpotify').href=Nummers.spotify(n.naam);$('kSpotify').target=$('kSpotify').href.startsWith('https')?'spotify':'';document.title=n.naam+' · gitaartab';
 // tel -> seconde, uit alle noten samen (werkt ook als het tempo wisselt)
 const m=new Map();for(const s of D.sporen)for(const a of s.noten)m.set(a[4],a[0]);tijden=[...m].sort((a,b)=>a[0]-b[0]);
 {const nul=seconde(0);for(const s of D.sporen)for(const a of s.noten)a[0]-=nul;for(const q of tijden)q[1]-=nul} // seconde 0 = maat 1, ook als het nummer met rust begint
 if(gp)for(const g of gp.sporen){const s=D.sporen.find(s=>s.naam==g.naam);if(s){s.stem=g.stem;s.bundel=g.bundel; // bundel = dit spoor vat die andere samen: klinkt alleen als je het zelf speelt
 s.blad=g.noten.map(([b,d,q,f,v])=>[0,0,g.stem[q]+f,0,b,d,q,f,v,g.stem])}}
 // capo: de tab telt vanaf de capo; sporen die alleen uit de MIDI komen gaan dus evenveel omlaag op het blad
 if(gp&&gp.capo)for(const s of D.sporen)if(!s.blad&&!s.drum)s.blad=s.noten.map(a=>{const c=[...a];c[2]-=gp.capo;return c});
 akkSpoor=-1;aantal=Math.ceil((Math.max(...D.sporen.flatMap(s=>s.noten.map(a=>a[4])))+.001)/D.maat);
 if(gp&&gp.akkoorden&&gp.akkoorden.every(a=>Akkoord.kan(a[1]))&&D.maat==4){akkSpoor=D.sporen.length;const st=(gp.sporen.find(g=>gp.begeleidt.includes(g.naam)&&g.stem.length==6)||{stem:Object.values(GIT)[0]}).stem;D.sporen.push({naam:'Akkoorden',akk:1,ins:'acoustic_guitar_nylon',vol:.4,drum:false,stem:st,bundel:gp.begeleidt,noten:[]});zetSlagen()}
 // Makkelijk: een eenvoudige versie uit het pakket; klinkt alleen als je hem zelf speelt
 makSpoor=-1;if(gp&&gp.makkelijk&&D.maat==4){makSpoor=D.sporen.length;const st=GIT['Gewoon (E A D G B e)'],l=gp.makkelijk.noten;D.sporen.push({naam:'Makkelijk',mak:1,ins:'overdriven_guitar',vol:.5,drum:false,stem:st,bundel:gp.makkelijk.voor,noten:l.map(([b,d,q,f])=>[seconde(b),seconde(b+d)-seconde(b),st[q]+f+(gp.capo||0),.8,b,d]),blad:l.map(([b,d,q,f,v])=>[0,0,st[q]+f,0,b,d,q,f,0,st,v])})}
 const keus=D.sporen.map((s,k)=>({s,k})).filter(q=>!q.s.drum&&!q.s.akk&&!q.s.mak),punt=q=>{const t=q.s.naam.toLowerCase(),g=INS[q.s.ins];return(q.s.bundel?20:0)+(g=='gitaar'?4:g=='bas'?2:0)+(/guitar|gitaar/.test(t)?3:0)+(/rhythm|rythm|slag/.test(t)?3:0)+(/voice|vocal|zang/.test(t)?-6:0)};
 if(!keus.length){melding('In dit nummer zitten alleen drums.');return}
 $('sVan').value=1;hervat=null;$('sTot').value=aantal;$('sVan').max=$('sTot').max=aantal;leer=null;leerBalk();$('sLus').checked=!!n.oef;if(!n.oef)$('sTempo').value='1';zelfWat=false;$('sWat').value=Nummers.bron(n.naam)&&Nummers.maattijd(n.naam)&&Nummers.sleutel()?'echt':'alles';$('cdTpm').value=Nummers.cd(n.naam)||Math.round(tpm());stop();laadEcht(n.naam);mijn=Nummers.mijn(n.naam);$('mPaneel').hidden=true;bouwMijn();gewonePartij=mijn?'mijn':keus.slice().sort((a,b)=>punt(b)-punt(a))[0].k;if(n.oef)gewonePartij=0;$('stand').hidden=akkSpoor<0&&makSpoor<0;$('stAkk').hidden=akkSpoor<0;$('stMak').hidden=makSpoor<0;let st='';try{st=(JSON.parse(localStorage.getItem('gitaartab_stand'))||{})[n.naam]}catch(e){}const al=gp&&gp.akkoordlied;$('stTab').textContent=al?'Uitgeschreven':'Echte partij';kiesPartij(st=='mak'&&makSpoor>=0?makSpoor:(st=='akk'||al&&st!='tab')&&akkSpoor>=0?akkSpoor:gewonePartij)}
// ---------- stand Akkoorden: een extra spoor met hele grepen in plaats van de slaggitaar ----------
let akkSpoor=-1,makSpoor=-1,gewonePartij=0;
function zetSlagen(){const s=D.sporen[akkSpoor];s.slagen=Akkoord.slagen(gp.akkoorden,aantal*D.maat,$('kAanslag').value,D.maat,gp.swing).filter(q=>!gp.rust||!gp.rust.includes(Math.floor(q.b/D.maat+1e-6)+1)||Math.abs(q.b%D.maat)<.01||gp.akkoorden.some(k=>Math.abs(k[0]-q.b)<.01));if(gp.rust)s.slagen.forEach((q,i)=>q.d=(s.slagen[i+1]?s.slagen[i+1].b:aantal*D.maat)-q.b);s.noten=Akkoord.noten(s.slagen,s.stem.map(x=>x+(gp.capo||0)),seconde)}
function zetStand(wat){stop();const naam=nummers[$('kNummer').value].naam;try{const l=JSON.parse(localStorage.getItem('gitaartab_stand'))||{};l[naam]=wat;localStorage.setItem('gitaartab_stand',JSON.stringify(l))}catch(e){}kiesPartij(wat=='akk'?akkSpoor:wat=='mak'?makSpoor:gewonePartij)}
$('stAkk').onclick=()=>zetStand('akk');$('stMak').onclick=()=>zetStand('mak');$('stTab').onclick=()=>zetStand('tab');
// ---------- mijn partij: per stuk van het nummer een ander spoor, samen één doorlopende tab ----------
const wieIk=b=>{const m=Math.floor(b/D.maat+1e-6)+1;let k=-1;for(const s of mijn)if(s.van<=m)k=s.k;return k};
function bouwMijn(){const keus=D.sporen.map((s,k)=>k).filter(k=>!D.sporen[k].drum&&!D.sporen[k].akk&&!D.sporen[k].mak);
 if(mijn){mijn=mijn.map(s=>({van:Math.max(1,Math.min(aantal,Math.round(s.van)||1)),p:s.p,k:keus.find(k=>spoorNaam(k)==s.p)??-1})).filter(s=>s.k>=0).sort((a,b)=>a.van-b.van);if(mijn.length)mijn[0].van=1;else mijn=null}
 mijnSpoor=mijn&&{naam:'Mijn partij',ins:'',blad:keus.flatMap(k=>blad(D.sporen[k]).filter(n=>wieIk(n[4])==k)).sort((a,b)=>a[4]-b[4]),stem:D.sporen[mijn[0].k].stem};
 $('kPartij').innerHTML=(mijn?'<option value="mijn">★ Mijn partij</option>':'')+keus.map(k=>`<option value="${k}">${esc(spoorNaam(k))} (${INS[D.sporen[k].ins]||'instrument'})</option>`).join('');
 $('mKnop').textContent=mijn?'Mijn partij wijzigen':'Mijn partij maken';
 $('mLijst').innerHTML=(mijn||[]).map((s,i)=>`<div class="mRij">Vanaf maat ${i?`<input type="number" min="2" max="${aantal}" value="${s.van}" data-van="${i}" aria-label="Vanaf maat">`:'<b>1</b>'} speel ik <select data-wie="${i}" aria-label="Welke partij">${keus.map(k=>`<option value="${k}"${k==s.k?' selected':''}>${esc(spoorNaam(k))}</option>`).join('')}</select>${i?`<button class="knop licht" data-weg="${i}">Weg</button>`:''}</div>`).join('');
 $('mLijst').querySelectorAll('[data-van]').forEach(e=>e.onchange=()=>{mijn[e.dataset.van].van=Math.max(2,+e.value||2);zetMijn()});
 $('mLijst').querySelectorAll('[data-wie]').forEach(e=>e.onchange=()=>{mijn[e.dataset.wie].p=spoorNaam(+e.value);zetMijn()});
 $('mLijst').querySelectorAll('[data-weg]').forEach(e=>e.onclick=()=>{mijn.splice(+e.dataset.weg,1);zetMijn()})}
function zetMijn(){stop();bouwMijn();Nummers.zetMijn(nummers[$('kNummer').value].naam,mijn&&mijn.map(({van,p})=>({van,p})));if(mijn)kiesPartij('mijn')}
$('mKnop').onclick=()=>{if(!mijn){mijn=[{van:1,p:spoorNaam(partij)}];zetMijn();$('mPaneel').hidden=false}else{$('mPaneel').hidden=!$('mPaneel').hidden;if(partij!='mijn'){stop();kiesPartij('mijn')}}};
$('mErbij').onclick=()=>{const l=mijn.at(-1);if(l.van>=aantal){melding('Het laatste stuk begint al bij de laatste maat.');return}mijn.push({van:Math.min(aantal,l.van+8),p:l.p});zetMijn()};
$('mKlaar').onclick=()=>$('mPaneel').hidden=true;
$('mWeg').onclick=()=>{if(!confirm('Je eigen verdeling van dit nummer weggooien?'))return;const k=mijn[0].k;mijn=null;zetMijn();$('mPaneel').hidden=true;kiesPartij(k)};
const seconde=b=>{let i=0,j=tijden.length-1;if(j<1)return b*D.tel;while(i<j-1){const k=(i+j)>>1;if(tijden[k][0]<=b)i=k;else j=k}const[p,q]=[tijden[i],tijden[j]];return p[1]+(b-p[0])*(q[1]-p[1])/(q[0]-p[0])};
const telVan=t=>{let i=0,j=tijden.length-1;if(j<1)return t/D.tel;while(i<j-1){const k=(i+j)>>1;if(tijden[k][1]<=t)i=k;else j=k}const[p,q]=[tijden[i],tijden[j]];return p[0]+(t-p[1])*(q[0]-p[0])/(q[1]-p[1]||1)};

function kiesPartij(k){partij=k=='mijn'?k:+k;const akk=partij===akkSpoor,mak=partij===makSpoor;if(!akk&&!mak){gewonePartij=partij;$('kPartij').value=k}document.body.classList.toggle('akkoorden',akk);document.body.classList.toggle('makkelijk',mak);$('stMak').setAttribute('aria-pressed',mak);$('stAkk').setAttribute('aria-pressed',akk);$('stTab').setAttribute('aria-pressed',!akk&&!mak);$('kAanslag').options[0].text=akk?'Meespeelritme (↓ ↓↑ ↑↓↑)':'Om en om (↓ ↑)';$('kAanslag').options[1].text=akk?'Rustig (vier keer ↓)':'Alles naar beneden (↓)';const s=spoor(),laag=Math.min(...blad(s).map(a=>a[2])),isBas=q=>/bass|bas\b/i.test(q.naam)||INS[q.ins]=='bas',bas=partij=='mijn'?mijn.every(q=>isBas(D.sporen[q.k])):isBas(s),L={...(bas?BAS:GIT)};let echte=s.stem&&Object.keys(L).find(n=>L[n].join()==s.stem.join());if(s.stem&&!echte)L[echte='Zoals in de tab ('+s.stem.map(Greep.naam).join(' ')+')']=s.stem;const namen=Object.keys(L);hals=L;
 $('kStem').innerHTML=namen.map(n=>`<option>${n}</option>`).join('');$('kStem').value=echte||namen.find(n=>L[n][0]<=laag)||namen.at(-1);stem=L[$('kStem').value];teken()}

// ---------- het blad ----------
// Schuif: de snaren staan verder uit elkaar als het scherm hoog genoeg is (kop, woorden en knoppen nemen samen ongeveer 390 punten)
const strookRij=(smal,ns)=>{const[a,z]=smal?[26,28]:[31,34];return Math.max(a,Math.min(z,Math.floor((innerHeight-390)/ns)))};
function teken(){const s=spoor(),akk=s.akk,M=D.maat,per=new Map(),vier=x=>Math.round(x*48)/48;
 for(const a of akk?[]:blad(s)){const b=vier(a[4]);if(!per.has(b))per.set(b,[]);per.get(b).push(a)}
 groepen=[...per].sort((p,q)=>p[0]-q[0]).map(([b,l])=>({b,m:l.filter(a=>!(a[8]&1)).map(a=>a[2]),l,vast:l.every(a=>a[9]&&a[9].join()==stem.join())?l.map(a=>({s:a[6],f:a[8]&1?0:a[7],x:a[8]&1})).sort((p,q)=>p.s-q.s):null})).filter(g=>g.vast||g.m.length);greep=Greep.bereken(groepen,stem,LIGGEN.includes(nummers[$('kNummer').value].naam)&&stem.length==6?.06:undefined);
 // vaste vingers uit het pakket voor een riedel van losse noten, zodat elke herhaling gelijk is
 if(gp&&gp.vingers&&stem.length==6)for(const w of gp.vingers)groepen.forEach((g,i)=>{const m=Math.floor(g.b/D.maat+1e-6)+1,n=greep[i].n;if(m<w.van||m>w.tot||n.length!=1)return;const v=w.v[n[0].s+'.'+n[0].f];if(v)greep[i]={...greep[i],n:[{...n[0],v}]}});
 if((s.mak||s.oef)&&s.stem.join()==stem.join())groepen.forEach((g,i)=>greep[i]={...greep[i],n:greep[i].n.map(n=>{const a=g.l.find(a=>a[6]==n.s);return a&&a[10]?{...n,v:a[10]}:n})}); // vingers staan bij de makkelijke versie vast
 strook=schuiven()&&!druk;const smal=matchMedia('(max-width:760px)').matches,ns=stem.length,rij=strook?strookRij(smal,ns):ns==6?18:19,hn=strook?Math.round(rij*.42):8,Y=q=>(ns-1-q)*rij+(strook?rij>>1:9),maten=Array.from({length:aantal},()=>({h:'',sl:[]}));let mist=0,ak='',akB=-9,akT=-99,bnT=-99,slag=null; // slag = vorige aanslag; bij triolen (swing) om en om
 const zestien=new Set(groepen.filter(g=>Math.abs(g.b*4-Math.round(g.b*4))<.02&&Math.round(g.b*4)%2).map(g=>Math.floor(g.b/M+1e-6))),hoe=ns==6?$('kAanslag').value:'geen';
 if(!strook)$('maten').style.width=''; // anders meet hij nog de breedte van Schuif
 blok=/blok/.test(weergave)&&ns==6&&!akk&&!s.oef;blokLijst=[];const bl=blok?blokken():[],dub=dubbele(bl),begint=nr=>!!gp&&gp.stukken.some(q=>q[0]==nr+1),mpx=strook?telBreed()*M:$('maten').clientWidth/(!druk&&smal?2:4);
 groepen.forEach((g,i)=>{const r=greep[i];let aan=0;mist+=r.mist;const volg=groepen[i+1]?groepen[i+1].b:1e9,nr=Math.floor(g.b/M+1e-6);if(!maten[nr])return;
  let naam=g.m.length>1&&!blok?makNaam(g.b)||noemAkk(g.m):'';if(naam==ak+'5')naam=ak; // zelfde greep, alleen de dikke snaren
  if(naam&&naam+'5'==ak&&g.b-akB<1.1&&nr==Math.floor(akB/M+1e-6)&&maten[nr].h.includes(`>${ak}</span>`)){const q=maten[nr].h.lastIndexOf(`>${ak}</span>`);maten[nr].h=maten[nr].h.slice(0,q)+`>${naam}</span>`+maten[nr].h.slice(q+ak.length+8);ak=naam}
  if(naam&&(naam!=ak||Math.abs(g.b-nr*M)<.01&&!maten[nr].ak)){const weer=naam==ak&&g.b-akT<8&&!begint(nr)&&i&&g.b-groepen[i-1].b<=2;if(!weer)akT=g.b;maten[nr].h+=`<span class="ak"${weer?' data-weer':''} style="left:${(g.b/M-nr)*100}%">${naam}</span>`;maten[nr].ak=1;maten[nr].vol=g.b/M-nr>.7;akB=g.b}if(naam)ak=naam;
  if(bl[i]){const k=bl[i],e=Math.min(g.b+Math.max(.2,...g.l.map(a=>a[5])),Math.max(g.b+.2,volg)),S=k.S||r.n.map(n=>n.s),y=Y(Math.max(...S))-hn,hg=Y(Math.min(...S))+hn+1-y,eind=Math.min(e,(nr+1)*M),vorig=bl[i-1]&&bl[i-1].naam==k.naam&&groepen[i-1].b>=nr*M;
   if(!vorig&&k.naam){let p=i-1;while(p>=0&&!(bl[p]&&bl[p].naam))p--;const weer=p>=0&&bl[p].naam==k.naam&&bl[p].waar==k.waar&&g.b-groepen[p].b<=2&&g.b-bnT<8&&!begint(nr),inMaat=weer&&groepen[p].b>=nr*M;if(!weer)bnT=g.b;const bij=b=>{if(!dub.has(k.naam))return['',0];const w=k.waar,q=w.split(' ');for(const[past,h,kl,t]of[[b>=w.length*7.2,16,'',w],[b>=w.length*5.6,12,'smal',w],[b>=Math.max(...q.map(x=>x.length))*6,11*q.length+1,'smal',q.join('<br>')]])if(past&&hg-h>=17)return[`<small class="${kl}">${t}</small>`,h];return['',0]}; // waar op de hals, alleen als het in het blok past
    let j=i,los=false;const eindVan=q=>Math.min(groepen[q].b+Math.max(.2,...groepen[q].l.map(a=>a[5])),(nr+1)*M,groepen[q+1]?groepen[q+1].b:1e9);while(bl[j+1]&&bl[j+1].naam==k.naam&&groepen[j+1].b<(nr+1)*M){if(groepen[j+1].b-eindVan(j)>.15)los=true;j++}
    // naam over het hele rijtje; zit er stilte tussen de aanslagen (ska), dan in elk blokje
    if(!inMaat)for(const[v,t]of los?Array.from({length:j-i+1},(_,q)=>[groepen[i+q].b,eindVan(i+q)]):[[g.b,eindVan(j)]])maten[nr].na=(maten[nr].na||'')+`<b class="bn"${weer?' data-weer':''}${k.eerst?` data-ga="${g.b}"`:''} style="left:${(v/M-nr)*100}%;width:calc(${(t-v)/M*100}% - 1px);top:${20+y}px;height:${hg}px;font-size:${Math.max(9,Math.min(strook?28:20,(hg-bij((t-v)/M*mpx)[1])/1.25,(t-v)/M*mpx/([...k.naam].reduce((w,c)=>w+(c=='m'?1:.8),0)))).toFixed(1)}px">${k.naam}${bij((t-v)/M*mpx)[0]}</b>`}
   maten[nr].h+=`<span class="bk ${k.naam?'k'+k.naam[0]:'X'}" style="left:${(g.b/M-nr)*100}%;width:calc(${(eind-g.b)/M*100}% - 1px);top:${20+y}px;height:${hg}px">${k.naam?'':'×'}</span>`;
   if(e>(nr+1)*M+.05&&maten[nr+1])maten[nr+1].h+=`<span class="bk door ${k.naam?'k'+k.naam[0]:'X'}" style="left:0;width:calc(${Math.min(1,e/M-nr-1)*100}% - 1px);top:${20+y}px;height:${hg}px"></span>`;
   aan=1;maten[nr].sl.push(Math.round((g.b-nr*M)*48)+':'+r.n.map(n=>n.s+'.'+n.f).join()+(k.naam||'x'))}
  else for(const n of r.n){const a=g.vast?g.l.find(a=>a[6]==n.s):g.l.find(a=>a[2]==stem[n.s]+n.f),vl=a[8]||0,cijfer=vl&1?'x':n.f+(vl&16?'b':'')+(vl&32?'~':'')+(vl&8?'h':'')+(vl&4?'/':'');let e=Math.min(g.b+Math.max(.2,a[5]),Math.max(g.b+.2,volg)); // tot de volgende aanslag
   for(let q=nr;q<maten.length&&q*M<e-.05;q++){const van=Math.max(g.b,q*M),tot=Math.min(e,(q+1)*M);maten[q].h+=`<span class="n ${vl&1?'X':n.v}${vl&2?' pm':''}${q>nr?' door':''}" style="left:${(van/M-q)*100}%;width:calc(${(tot-van)/M*100}% - 1px);top:${20+Y(n.s)-hn}px">${q>nr?'':cijfer}</span>`}
   aan||=1;maten[nr].sl.push(Math.round((g.b-nr*M)*48)+':'+n.s+':'+cijfer+(vl&2?'m':''))}
  if(aan&&hoe!='geen'){const op=hoe=='omenom'&&(gp&&gp.swing?g.b%M>.01&&slag&&g.b-slag.b<.4?!slag.op:g.b%1>.5:Math.round(g.b*(zestien.has(nr)?4:2))%2);slag={b:g.b,op};maten[nr].aan=(maten[nr].aan||'')+`<i class="${op?'op':'neer'}" style="left:${(g.b/M-nr)*100}%">${op?'↑':'↓'}</i>`}});
 for(const m of maten)if(m.na)m.h+=m.na; // namen als laatste: het tekenvel van Schuif tekent op volgorde
 if(s.jam)s.jam.forEach((n,i)=>{maten[i].h+=`<b class="ga" style="left:4px;top:${20+ns*rij/2-19}px">${n||'<span style="opacity:.3">%</span>'}</b>`;maten[i].sl.push(n||'%')});
 if(akk){const eerst=new Set();for(const[q,[b,n]]of gp.akkoorden.entries()){const nr=Math.floor(b/M+1e-6),kort=gp.akkoorden[q+1]&&gp.akkoorden[q+1][0]-b<.9?' kort':'',laat=b%M>M-.6,na=gp.akkoorden[q+1],voor=!laat&&na&&na[0]-b<.6&&na[0]%M>M-.6;if(maten[nr]){maten[nr].h+=`<b class="ga${laat?' kort':kort}" data-ga="${b}" style="${laat?'right:2px;padding:0':voor?'right:46px;padding:0':`left:${(b/M-nr)*100}%`}">${n}</b>`;if(b==nr*M)eerst.add(nr)}}
  let l='';maten.forEach((m,i)=>{for(const[b,n]of gp.akkoorden)if(b<=i*M+.01)l=n;if(l&&!eerst.has(i))m.h=`<b class="ga nog" style="left:0">${l}</b>`+m.h});
  if(hoe!='geen')for(const q of s.slagen){const nr=Math.floor(q.b/M+1e-6);if(maten[nr])maten[nr].aan=(maten[nr].aan||'')+`<i class="${q.op?'op':'neer'}" style="left:${(q.b/M-nr)*100}%">${q.op?'↑':'↓'}</i>`}}
 const zang=gp&&gp.tekst;if(zang)zang.forEach((r,i)=>r[2].forEach(([b,w],j)=>{const q=maten[Math.floor(b/M+1e-6)];if(q)q.t=(q.t||'')+`<span${!j&&b%M>=2?' class="op"':''} data-w="${i}.${j}">${esc(w)}</span> `}));
 $('grepen').hidden=!akk&&!blokLijst.length;if(blok){const zien=new Map();const L=p=>p[0].map((f,i)=>f+','+i).filter(x=>x[0]!='x');for(const[,n,p]of blokLijst)if(p){const w=dub.has(n)?waarOp(p[0],n):'',in_=(a,b)=>L(a).every(x=>L(b).includes(x));let op=false;for(const[k,q]of zien)if(q[0]==n){if(in_(p,q[1]))op=true;else if(in_(q[1],p)){zien.delete(k)}}if(!op)zien.set(n+p[0],[n,p,w&&`<small>${w}${dub.get(n).get(w)?.size?': '+[...dub.get(n).get(w)].join(', '):''}</small>`])}$('grepen').innerHTML='<b>De grepen in dit nummer</b><div class="rijg">'+[...zien.values()].map(([n,p,w])=>`<figure>${Akkoord.plaat(p,74)}<figcaption>${n}${w||''}</figcaption></figure>`).join('')+'</div>'+(stem[0]==39?'<p>De namen zijn de grepen zoals je ze pakt. Je gitaar staat een halve toon lager, dus Em klinkt als Ebm.</p>':'')}if(akk)$('grepen').innerHTML='<div class="rijg">'+[...new Set(gp.akkoorden.map(a=>a[1]))].map(n=>`<figure>${Akkoord.plaat(n,74)}<figcaption>${n}</figcaption></figure>`).join('')+'</div>'+(stem[0]==39?'<p>De namen zijn de grepen zoals je ze pakt. Je gitaar staat een halve toon lager, dus Em klinkt als Ebm.</p>':'');
 if(partij=='mijn'&&mijn.length>1)for(const q of mijn)maten[q.van-1].stuk=`Vanaf maat ${q.van}: ${spoorNaam(q.k)}`;
 if(gp)gp.stukken.forEach(([m,naam],i)=>{const q=maten[m-1];if(q){q.stuk=naam+(q.stuk?' · '+q.stuk.replace(/^Vanaf maat \d+: /,''):'');q.tot=(gp.stukken[i+1]||[aantal+1])[0]-1}});{const gewoon=[GIT,BAS].some(L=>Object.values(L)[0].join()==stem.join()),d=stem.map(x=>x-Object.values(stem.length==6?GIT:BAS)[0][stem.indexOf(x)]);$('stemRegel').hidden=!!nummers[$('kNummer').value].url;$('stemTekst').innerHTML=gewoon?`Stemming: <b>${stem.map(x=>Greep.snaar(x,stem)).join(' ')}</b> (gewoon)`:`<b>Stem je ${stem.length==6?'gitaar':'bas'} eerst anders: ${stem.map(x=>Greep.snaar(x,stem)).join(' ')}</b><br>${d.every(x=>x==-1)?'Alle snaren een halve toon lager dan gewoon.':d.every(x=>x==-2)?'Alle snaren een hele toon lager dan gewoon.':'Van dik naar dun.'}`;if(gp&&gp.capo&&stem.length==6)$('stemTekst').innerHTML+=`<br><b>Zet een capo op vakje ${gp.capo}.</b> De cijfers tellen vanaf de capo: 0 is de losse snaar met capo.`;$('stemRegel').classList.toggle('let',!gewoon||!!(gp&&gp.capo&&stem.length==6));$('stemKnop').href='stemmen.html?s='+stem.join()+'&n='+encodeURIComponent(nummers[$('kNummer').value].naam)}
 {const v=(s.blad||[]).reduce((q,a)=>q|a[8],0);$('uitlegGp').hidden=!v;$('uitlegGp').querySelectorAll('[data-v]').forEach(e=>e.hidden=!(v&e.dataset.v))}
 const namen=d=>stem.map((x,q)=>`<span class="snaar" style="top:${Y(q)+d}px">${Greep.snaar(x,stem)}</span>`).join('');$('snaren').innerHTML=strook&&!akk?namen(KOP+14):'';$('snaren').hidden=!strook||akk;
 const eerder={};$('blad').className='blad'+(ns<6?' bas':'');document.body.classList.toggle('strook',strook);$('blad').style.setProperty('--nh',2*hn+'px');const kol=strook?1e9:!druk&&smal?2:4;$('blad').style.setProperty('--kol',kol);
 let lijnen='';for(let q=0;q<ns;q++)lijnen+=`<i class="sn" style="top:${Y(q)}px"></i>`;for(let t=1;t<M;t++)lijnen+=`<i class="tl" style="left:${t/M*100}%"></i>`;
 let kolom=0,over=0;$('maten').innerHTML=maten.map((m,i)=>{if(over){over--;return''}
  const kop=m.stuk?`<div class="stukkop">${m.tot?`<button class="leer" data-van="${i+1}">${esc(m.stuk)}</button> <button class="oefen" data-van="${i+1}">Leer dit stuk</button>`:esc(m.stuk)}</div>`:'';if(kop)kolom=0;
  let r=0;while(maten[i+r]&&!maten[i+r].h&&!maten[i+r].t&&!(r&&maten[i+r].stuk))r++;if(r>1){over=r-1;kolom=0;return kop+`<div class="rust" data-m="${i}" data-n="${r}">Maat ${i+1} t/m ${i+r}: <span>${r} maten rust</span></div>`}
  const naOp=gp&&gp.opmaat&&i==1;if(naOp)kolom=0; // na de opmaat een nieuwe regel, dan staan de zinnen onder elkaar
  const c=kolom++%kol;const k=m.sl.sort().join(),z=k&&eerder[k];if(k&&!z)eerder[k]=i+1;
  const sn=c==0&&!akk&&!strook?namen(14):'';
  return kop+`<div class="maat${c==kol-1||gp&&gp.opmaat&&!i||i==aantal-1||maten[i+1].stuk||maten[i+1]&&maten[i+2]&&!maten[i+1].h&&!maten[i+2].h?' eind':''}" data-m="${i}" style="${naOp?'grid-column-start:1;':''}${ns==6||m.t?'':'min-height:115px'}"><span class="nr">${i+1}</span>${sn}${z&&!m.vol?`<span class="net">als ${z}</span>`:''}<div class="balk" style="height:${akk?44:ns*rij}px">${akk?lijnen.replace(/<i class="sn".*?<\/i>/g,'')+m.h:lijnen}</div>${akk?'':m.h}${hoe=='geen'?'':`<div class="aan">${m.aan||''}</div>`}${m.t?`<div class="tk">${m.t}</div>`:''}</div>`}).join('');
 // een naam die in de vorige maat al begon (je speelt hem nog) staat er niet nog eens, behalve aan het begin van een regel
 $('maten').querySelectorAll('[data-weer]').forEach(e=>{if(strook||!e.closest('.maat').querySelector('.snaar'))e.remove()});
 // akkoordnaam en "als maat" naast het maatnummer
 $('maten').querySelectorAll('.ak').forEach(e=>{if(parseFloat(e.style.left)<8)e.style.left='26px'});
 $('maten').querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>{if(leer){if(+e.dataset.m+1>=leer.van&&+e.dataset.m<leer.tot){spring(+e.dataset.m);return}leerUit()}$('sVan').value=+e.dataset.m+1;hervat=null;if(+$('sTot').value<=+e.dataset.m)$('sTot').value=aantal;lusKleur();if(speelt&&speelt.cd)cdStart(+e.dataset.m);else if(speelt)speel();else{stop();naarVan(1);lijnBij(begin())}});
 $('maten').querySelectorAll('.oefen,.leer').forEach(e=>e.onclick=()=>leerVan(+e.dataset.van));
 $('sub').textContent=`${akk?'Akkoorden om mee te spelen':s.mak?'Makkelijke versie':s.naam||'Partij'}, ${aantal} maten, ${Math.round(60/((seconde(aantal*M)-seconde(0))/(aantal*M)))} tellen per minuut, ${M}/4`;
 melding(mist?`${mist} noten passen niet op deze hals en staan er niet bij. Probeer een andere stemming.`:'');lusKleur();plekken=null;legStrook();zetWoorden();if(strook){$('maten').style.height=Math.max(...[...$('maten').children].map(e=>e.offsetTop+e.offsetHeight))+'px';if(!speelt){naarVan();strookRaam()}else if(document.body.classList.contains('schuift')){plek(0);for(const p of[...plekken,...koppen])toonMaat(p.e,false);schetsWeg();$('vel').width=0}}lijnMaak()}
function lusKleur(){const a=+$('sVan').value,b=+$('sTot').value,aan=$('sLus').checked;$('maten').querySelectorAll('[data-m]').forEach(e=>{const m=+e.dataset.m+1;e.classList.toggle('lus',aan&&m+(+e.dataset.n||1)>a&&m<=b)})}

// ---------- weergave Blokken: een greep is één gekleurd blok met de naam erin, losse noten blijven cijfers (zoals Marcels eigen tabblad van Black Summer) ----------
// per groep {naam, eerst} of niets (losse noten); '' = gedempte slag. Een kleinere aanslag uit een greep van dezelfde maat hoort bij die greep.
let blok=false,blokLijst=[];
// staan de akkoorden van het nummer met kruisen (G#), noem ze dan overal zo en niet Ab
function noemAkk(m){const n=Greep.akkoord(m);return gp&&gp.akkoorden&&gp.akkoorden.some(a=>/^[GDA]#/.test(a[1]))?n.replace(/^Ab/,'G#').replace(/^Eb/,'D#').replace(/^Bb/,'A#'):n}
// in de makkelijke versie heet een greep zoals het akkoord van dat moment, ook als je er maar een paar snaren van pakt
const makNaam=b=>{if(!spoor().mak||!gp.akkoorden)return'';let n='';for(const a of gp.akkoorden)if(a[0]<=b+.02)n=a[1];return n};
function blokken(){const M=D.maat,gedempt=(i,q)=>{const g=groepen[i];return!!g.vast&&!g.vast.every(v=>v.x)&&g.vast.some(v=>v.s==q&&v.x)},vorm=greep.map((r,i)=>new Map(r.n.filter(n=>!gedempt(i,n.s)).map(n=>[n.s,n]))),maatVan=groepen.map(g=>Math.floor(g.b/M+1e-6)),std=Object.values(GIT)[0],dof=groepen.map(g=>!!g.vast&&g.vast.every(v=>v.x));
 const noem=v=>noemAkk([...v.values()].map(n=>std[n.s]+n.f)),past=(a,b)=>[...a].every(([s,n])=>b.has(s)&&b.get(s).f==n.f);let laatst='',alleen=0;
 return groepen.map((g,i)=>{const v=vorm[i];if(dof[i])return v.size>1?{naam:''}:null;
  if(v.size<2){const b=j=>vorm[j]&&vorm[j].size>1&&!dof[j]&&Math.abs(groepen[j].b-g.b)<=M;if(!b(i-1)&&!b(i+1)&&!b(i+2)&&!b(i-2)&&laatst!='los'&&!groepen.some((q,j)=>b(j))){laatst='los';blokLijst.push([g.b,'losse noten',null])}return null}
  let best=v;for(let j=i;j>=0&&maatVan[j]==maatVan[i];j--)if(!dof[j]&&vorm[j].size>best.size&&past(v,vorm[j])&&noem(vorm[j]))best=vorm[j];for(let j=i+1;j<groepen.length&&maatVan[j]==maatVan[i];j++)if(!dof[j]&&vorm[j].size>best.size&&past(v,vorm[j])&&noem(vorm[j]))best=vorm[j];
  const naam=best.size>2&&makNaam(g.b)||noem(best);if(!naam)return null;const F=[0,1,2,3,4,5].map(s=>best.has(s)?best.get(s).f:'x'),k=naam+F,eerst=k!=laatst;if(eerst){laatst=k;blokLijst.push([g.b,naam,[F,[0,1,2,3,4,5].map(s=>best.has(s)?best.get(s).v:'-')]])}return{naam,eerst,S:[...best.keys()],F,waar:waarOp(F,naam)}})}
// waar op de hals: 'open' (laag, met losse snaren) of 'vakje 5'
const waarOp=(F,naam)=>{const l=F.filter(f=>f>0),m=Math.min(...l),q=F.findIndex(f=>f!='x'),T=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'],g='C D EF G A B'.indexOf(naam[0])+(naam[1]=='#'?1:naam[1]=='b'?-1:0),t=(Object.values(GIT)[0][q]+F[q])%12;if(!l.length||m<4&&F.includes(0))return q<2&&F[q]>0&&t!=(g+12)%12?'met lage '+T[t]:'open';return'vakje '+m};
// akkoorden die op meer plekken voorkomen: naam -> {plek: stukken van het nummer}
function dubbele(bl){const m=new Map();bl.forEach((k,i)=>{if(!k||!k.naam)return;if(!m.has(k.naam))m.set(k.naam,new Map());const w=m.get(k.naam);if(!w.has(k.waar))w.set(k.waar,new Set());let st='';for(const[v,n]of gp&&gp.stukken||[])if((v-1)*D.maat<=groepen[i].b+.6)st=n;if(st)w.get(k.waar).add(st.replace(/ \d+$/,'').toLowerCase())});for(const[n,w]of m)if(w.size<2)m.delete(n);return m}

// ---------- weergave Schuif: alle maten op één lange regel die onder een vaste streep door schuift ----------
// Elke maat staat los op zijn plek; tijdens het spelen staan alleen de maten in beeld aan (elk een eigen laag), anders wordt de laag te groot voor een iPad.
// Spelen = tekenvel #vel, stilstaan = gewoon met de vinger schuiven (scrollLeft van #baan).
// nummers waarin de hand zo lang mogelijk blijft liggen (Marcel bij Popcorn: maat 3 en 9 met de pink)
const LIGGEN=['Popcorn (Treble Spankers)'];
const KOP=30,RUIMTE=[.6,.75,.9,1,1.2,1.45,1.75];const voor=()=>document.body.classList.contains('voor');let zelfWat=false,strook=false,hervat=null,kopX=0,baanX=0,koppen=[];
const bewaard=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}},bewaar=(k,w)=>{try{localStorage.setItem(k,w)}catch(e){}};
const schuiven=()=>weergave=='strook'||weergave=='schuifblok',telBreed=()=>Math.max(50,Math.min(100,$('baan').clientWidth/15)*Math.max(.75,Math.min(1,125/tpm())))*ruimte; // een snel nummer iets smaller, dan schuift het niet harder en zie je verder vooruit
let weergave=['strook','blok','schuifblok'].find(w=>w==bewaard('gitaartab_weergave'))||'blad',ruimte=+bewaard('gitaartab_ruimte')||1;
function legStrook(){const M=$('maten'),baan=$('baan');koppen=[];M.style.transform='';if(!strook){M.style.width=M.style.height='';return}
 const W=baan.clientWidth,tel=telBreed(),mb=tel*D.maat;kopX=Math.round(Math.max(60,W*.2));let x=kopX;
 for(const e of M.children){e.style.left=x+'px';if(e.dataset.m){const w=mb*(e.classList.contains('rust')?2:1);e.style.width=w+'px';x+=w}else koppen.push({e,x})}
 M.style.width=x+W-kopX+'px';$('streep').style.left=kopX+'px'}
const toonMaat=(e,aan)=>{if(e._uit!==!aan){e._uit=!aan;e.style.display=aan?'':'none'}};
// Geheugen: het hele nummer als één strook is op een oudere iPad te veel (haperen, pagina valt om). Daarom:
//  - stilstaan: alleen de maten rond het beeld bestaan (strookRaam), de rest staat op display:none;
//  - spelen: de maten worden één keer als plaatje getekend en per beeld op één vast tekenvel (#vel) gezet. Geen animatie, geen lagen.
function strookRaam(){if(!strook||speelt)return;plek(0);if(!plekken)return;const b=$('baan'),W=b.clientWidth,l=b.scrollLeft-W*1.5,r=b.scrollLeft+W*2.5;for(const p of plekken)toonMaat(p.e,p.x<r&&p.x+p.w>l);for(const p of koppen)toonMaat(p.e,p.x<r&&p.x+400>l)}
const schets=new Map(),RAND=70;let fijn=2,traagheid=[0,0]; // fijn = hoogstens zoveel beeldpunten per punt; op een traag apparaat vanzelf 1
const schetsWeg=e=>{for(const[k,q]of e?[[e,schets.get(e)]]:[...schets]){if(q)q.c.width=q.c.height=0;schets.delete(k)}}; // breedte 0: iOS geeft het geheugen anders pas veel later vrij
// plaatje per maat (of kop); RAND = ruimte ernaast voor woorden die uitsteken
// een stukje html natekenen: vlakken, randen en tekst, meer zit er niet in een maat
function schetsMaak(e,dpr){const had=e.style.display;e.style.display='';const R=e.getBoundingClientRect(),H=$('maten').clientHeight,y0=$('maten').getBoundingClientRect().top,c=document.createElement('canvas'),w=Math.max(R.width,1)+2*RAND+(e.dataset.m?0:160);c.width=Math.ceil(w*dpr);c.height=Math.ceil(H*dpr);const g=c.getContext('2d');g.scale(dpr,dpr);g.translate(RAND-R.left,-y0);
 const knop=[],dicht=k=>!k||k=='transparent'||/, 0\)$/.test(k);
 const doe=(el,op)=>{const s=getComputedStyle(el);if(s.display=='none')return;op*=+s.opacity;g.globalAlpha=op;const r=el.getBoundingClientRect(),rond=Math.min(parseFloat(s.borderTopLeftRadius)||0,r.width/2,r.height/2),vlak=(x,y,b,h,q)=>{g.beginPath();q=Math.max(0,q);g.moveTo(x+q,y);g.arcTo(x+b,y,x+b,y+h,q);g.arcTo(x+b,y+h,x,y+h,q);g.arcTo(x,y+h,x,y,q);g.arcTo(x,y,x+b,y,q);g.closePath()};
  if(el.tagName=='BUTTON')knop.push({el,x:r.left-R.left,b:r.width,y:r.top-y0,h:r.height});
  if(!dicht(s.backgroundColor)){g.fillStyle=s.backgroundColor;if(rond){vlak(r.left,r.top,r.width,r.height,rond);g.fill()}else g.fillRect(r.left,r.top,r.width,r.height)}
  const sch=/^(rgba?\([^)]*\)) 0px 0px 0px ([\d.]+)px inset/.exec(s.boxShadow);if(sch){const d=+sch[2];g.strokeStyle=sch[1];g.lineWidth=d;vlak(r.left+d/2,r.top+d/2,r.width-d,r.height-d,rond-d/2);g.stroke()}
  const rondom=rond&&parseFloat(s.borderBottomWidth);if(rondom){g.save();vlak(r.left,r.top,r.width,r.height,rond);g.clip()}
  for(const[k,x,y,b,h]of[['Left',r.left,r.top,0,r.height],['Right',r.right,r.top,0,r.height],['Top',r.left,r.top,r.width,0],['Bottom',r.left,r.bottom,r.width,0]]){const d=parseFloat(s['border'+k+'Width']);if(!d||s['border'+k+'Style']=='none')continue;g.fillStyle=s['border'+k+'Color'];if(s['border'+k+'Style']=='double'){const e=Math.max(1,d/3);g.fillRect(x,y-d,b,e);g.fillRect(x,y-e,b,e);continue}const st=s['border'+k+'Style']=='dashed'?6:1e9,lang=b||h;for(let q=0;q<lang;q+=st*2){const v=Math.min(st,lang-q);b?g.fillRect(x+q,k=='Top'?y:y-d,v,d):g.fillRect(k=='Left'?x:x-d,y+q,d,v)}}
  if(rondom)g.restore();
  for(const n of el.childNodes)if(n.nodeType==1)doe(n,op);else if(n.nodeType==3&&n.data.trim()){const o=document.createRange();o.selectNodeContents(n);const t=o.getBoundingClientRect();if(!t.width)continue;g.globalAlpha=op;g.fillStyle=s.color;g.font=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;g.textBaseline='alphabetic';const m=g.measureText(n.data.trim()),a=m.fontBoundingBoxAscent||parseFloat(s.fontSize)*.95;g.fillText(n.data.trim(),t.left,t.top+a);if(s.textDecorationLine=='underline')g.fillRect(t.left,t.top+a+2,t.width,1.5)}};
 doe(e,1);e.style.display=had;return{c,w,knop,oud:false}}
function strookTeken(alles){const vel=$('vel'),b=$('baan'),W=b.clientWidth,H=$('maten').clientHeight,dpr=Math.min(fijn,devicePixelRatio||1);if(vel.width!=Math.round(W*dpr)||vel.height!=Math.round(H*dpr)){vel.width=Math.round(W*dpr);vel.height=Math.round(H*dpr);vel.style.width=W+'px';vel.style.height=H+'px';const o=$('blad').getBoundingClientRect(),z=$('maten').getBoundingClientRect();vel.style.left=b.getBoundingClientRect().left-o.left-$('blad').clientLeft+'px';vel.style.top=z.top-o.top-$('blad').clientTop+'px';schetsWeg()}
 const g=vel.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);let nieuw=0;
 const zet=(p,br)=>{const x=p.x-baanX;if(x>W+W*.7||x+br<-RAND-40){if(schets.has(p.e))schetsWeg(p.e);return}let q=schets.get(p.e);const ziet=x<W+RAND;if(!q||q.oud){if(!alles&&nieuw&&!ziet)return;nieuw++;if(q)schetsWeg(p.e);q=schetsMaak(p.e,dpr);schets.set(p.e,q)}if(ziet)g.drawImage(q.c,x-RAND,0,q.c.width/dpr,H)}; // wat eraan komt alvast, één per beeld
 for(const p of plekken)zet(p,p.w);for(const p of koppen)zet(p,400)}
// beelden per seconde tijdens Schuif; te traag = grover tekenen. De uitslag komt klein onder de knoppen te staan (handig bij klachten, want een echte iPad hebben we niet om te testen)
const M0={n:0,t:0,v:0,gat:0};function meet(k){if(M0.v&&k-M0.v<2){const d=k-M0.v;M0.n++;M0.t+=d;M0.gat=Math.max(M0.gat,d);if(fijn>1){traagheid[0]++;traagheid[1]+=d;if(traagheid[0]>=45){if(traagheid[1]/45>.03)fijn=1;traagheid=[0,0]}}}M0.v=k}
function meetUit(){M0.v=0;if(M0.n>60)zet($('beeld'),`Schuif liep op ${Math.round(M0.n/M0.t)} beelden per seconde, langste hapering ${M0.gat.toFixed(1).replace('.',',')} s${fijn<2?', grof getekend':''}.`);M0.n=M0.t=M0.gat=0}
// viel de pagina vorige keer om tijdens het spelen? (het vlaggetje gaat weg bij stoppen en bij netjes verlaten)
const vlag=w=>{try{w?localStorage.setItem('gitaartab_bezig',w):localStorage.removeItem('gitaartab_bezig')}catch(e){}};if(bewaard('gitaartab_bezig')){$('beeld').textContent=`De pagina is de vorige keer omgevallen tijdens het spelen (${bewaard('gitaartab_bezig')}).`;vlag('')}addEventListener('pagehide',()=>vlag(''));
// verandert er iets in een maat (woord dat gezongen wordt, akkoord van nu, aftellen in een rust), dan alleen die opnieuw tekenen
const velKijk=new MutationObserver(l=>{for(const r of l){const n=r.target.nodeType==1?r.target:r.target.parentNode,e=n&&n.closest&&n.closest('#maten>*'),q=e&&schets.get(e);if(q)q.oud=true}});
function strookKlaar(m){if(!strook)return;const q=plek(m);if(!q)return;if(!document.body.classList.contains('schuift')){baanX=$('baan').scrollLeft;document.body.classList.add('schuift');for(const p of[...plekken,...koppen])toonMaat(p.e,false);schetsWeg();$('vel').width=0;velKijk.observe($('maten'),{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});strookTeken(true)}}
function strookLos(){if(!strook||!document.body.classList.contains('schuift'))return;velKijk.disconnect();meetUit();schetsWeg();document.body.classList.remove('schuift');$('baan').scrollLeft=baanX;const s=speelt;speelt=null;strookRaam();speelt=s}
$('vel').onclick=e=>{const r=$('vel').getBoundingClientRect(),x=e.clientX-r.left+baanX,y=e.clientY-r.top;for(const p of koppen){const q=schets.get(p.e),k=q&&q.knop.find(k=>x>=p.x+k.x&&x<=p.x+k.x+k.b&&y>=k.y&&y<=k.y+k.h);if(k){k.el.click();return}}const p=(plekken||[]).find(p=>x>=p.x&&x<p.x+p.w);if(p)p.e.click()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)schetsWeg()});
function naarVan(zacht){if(!strook||speelt)return;const q=plek(begin());if(q)$('baan').scrollTo({left:q.x-kopX,behavior:zacht&&Math.abs(q.x-kopX-$('baan').scrollLeft)<$('baan').clientWidth?'smooth':'instant'})}
// zelf schuiven kiest de maat waar je begint
{let hand=0,wacht=0;const baan=$('baan');for(const k of['pointerdown','wheel','touchmove'])baan.addEventListener(k,()=>hand=performance.now(),{passive:true});
 baan.addEventListener('scroll',strookRaam,{passive:true});baan.addEventListener('scroll',()=>{if(!strook||speelt||performance.now()-hand>2500)return;clearTimeout(wacht);wacht=setTimeout(()=>{if(speelt||!strook)return;let k=null;plek(0);for(const p of plekken)if(p.x<=baan.scrollLeft+kopX+p.w*.5)k=p;if(k)spring(k.m,1)},180)},{passive:true})}
function zetWeergave(w){weergave=w;bewaar('gitaartab_weergave',w);strookLos();weergKnoppen();$('nu').hidden=true;nuAk=nuR=nuW=null;if(D)teken()}
const weergKnoppen=()=>{$('wBlad').setAttribute('aria-pressed',weergave=='blad');$('wBlok').setAttribute('aria-pressed',weergave=='blok');$('wStrook').setAttribute('aria-pressed',weergave=='strook');$('wBeide').setAttribute('aria-pressed',weergave=='schuifblok');$('wRuimte').hidden=!schuiven();$('wMin').disabled=ruimte<=RUIMTE[0];$('wPlus').disabled=ruimte>=RUIMTE.at(-1)};
$('wBlad').onclick=()=>zetWeergave('blad');$('wBlok').onclick=()=>zetWeergave('blok');$('wBeide').onclick=()=>zetWeergave('schuifblok');$('wStrook').onclick=()=>zetWeergave('strook');
const zetRuimte=d=>{let i=RUIMTE.findIndex(r=>r>=ruimte-.01);i=Math.max(0,Math.min(RUIMTE.length-1,i+d));ruimte=RUIMTE[i];bewaar('gitaartab_ruimte',ruimte);weergKnoppen();if(D)teken()};$('wMin').onclick=()=>zetRuimte(-1);$('wPlus').onclick=()=>zetRuimte(1);weergKnoppen();

// ---------- pauze en de balk van het nummer: schuiven = daar verder spelen ----------
// hervat = maat (vanaf 0) waar Speel verdergaat; leeg = vanaf "Maat .." (dat blijft ook het begin van Herhaal)
function begin(){return hervat!=null?Math.min(hervat,aantal-1):Math.max(1,Math.min(aantal,Math.round(+$('sVan').value)||1))-1}
const maatNu=()=>speelt&&speelt.maat>=0?speelt.maat:begin();
function pauze(){const m=maatNu();stop();hervat=m;lijnBij(m);$('cdTik').textContent=`Tik op de eerste tel van maat ${m+1}`}
function klaar(){const eind=speelt&&speelt.uit&&!leer&&gp&&gp.level;stop();hervat=null;naarVan();lijnBij(begin());if(eind)mixKlaar()} // het nummer of het stuk is uit
function spring(m,zelf){m=Math.max(0,Math.min(aantal-1,m));if(leer){if(m<leer.van-1&&m>=leer.van-3)m=leer.van-1;if(m<leer.van-1||m>=leer.tot)leerUit()}if(m>=(+$('sTot').value||aantal)){$('sTot').value=aantal;lusKleur()}hervat=m;const s=speelt;
 if(s&&s.cd)cdStart(m);else if(s&&s.echt){echtNaar(m);s.maat=-1;hervat=null}else if(s)speel();else{stop();if(!zelf)naarVan();lijnBij(m)}}
const stukVan=m=>{const l=gp&&gp.stukken||[];let n='';for(const[b,t]of l)if(b<=m+1)n=t;return n};
let sleept=0;
function lijnTekst(m){zet($('lMaat'),'Maat '+(m+1));zet($('lStuk'),stukVan(m))}
function lijnBij(m){if(!sleept){$('lBalk').value=m+1;lijnTekst(m)}document.querySelectorAll('.verder').forEach(e=>e.classList.remove('verder'));if(speelt||hervat==null)return;const q=plek(m);if(!q)return;q.e.classList.add('verder');
 if(!strook&&!voor()){const r=q.e.getBoundingClientRect();if(r.top<20||r.bottom>document.querySelector('.speler').getBoundingClientRect().top-10)scrollBy({top:r.top-90,behavior:'smooth'})}}
function lijnMaak(){$('lBalk').max=aantal;const l=gp&&gp.stukken||[];$('lMerk').innerHTML=l.map(([b,t],i)=>{const p=q=>(q-1)/Math.max(1,aantal-1)*100;return`<i style="left:${p(b)}%;width:${p(l[i+1]?l[i+1][0]:aantal)-p(b)}%">${esc(t)}</i>`}).join('');lijnBij(maatNu());leerRij()}
$('lBalk').oninput=()=>{sleept=1;lijnTekst($('lBalk').value-1)};$('lBalk').onchange=()=>{sleept=0;spring($('lBalk').value-1)};
$('lTerug').onclick=()=>spring(maatNu()-2);

// ---------- leren per stuk: eerst Thema 1, langzaam en in een lus, steeds iets sneller, dan het volgende stuk ----------
const LEER=['.3','.4','.5','.6','.75','.9','1'],LEERSTART=4;let leer=null; // { van, tot, naam, t: plek in LEER, af }
const stukken=()=>(gp&&gp.stukken||[]).map(([van,naam],i,l)=>({van,naam,tot:(l[i+1]||[aantal+1])[0]-1})),leerLijst=()=>stukken().filter((q,i,l)=>l.findIndex(o=>o.naam==q.naam)==i); // een stuk dat terugkomt staat er één keer in
const leerSleutel=()=>nummers[$('kNummer').value].naam+'|'+(partij=='mijn'?'mijn':spoor().naam);
const geleerd=zet=>{let a={};try{a=JSON.parse(localStorage.getItem('gitaartab_geleerd'))||{}}catch(e){}const k=leerSleutel(),l=a[k]||[];if(zet&&!l.includes(zet)){a[k]=[...l,zet];bewaar('gitaartab_geleerd',JSON.stringify(a))}return a[k]||[]};
function leerRij(){const l=leerLijst(),G=l.length?geleerd():[];$('leerRij').hidden=l.length<2;$('leerRij').innerHTML='<span>Leren per stuk</span>'+l.map(q=>`<button data-van="${q.van}" class="${G.includes(q.naam)?'af':''}" aria-pressed="${!!leer&&leer.naam==q.naam}">${G.includes(q.naam)?'✓ ':''}${esc(q.naam)}</button>`).join('')}
$('leerRij').onclick=e=>{const b=e.target.closest('button');if(b)leerVan(+b.dataset.van)};
const leerStraks=()=>{const l=leerLijst(),G=geleerd(),i=l.findIndex(q=>q.naam==leer.naam);return[...l.slice(i+1),...l.slice(0,i)].find(q=>!G.includes(q.naam))};
function leerBalk(){document.querySelector('.speler').classList.toggle('leert',!!leer);$('leer').hidden=!leer;if(!leer)return;const w=leer.af&&leerStraks();
 $('leWat').innerHTML=leer.af?`${esc(leer.naam)} zit erin!${w?'':' <small>Je hebt alle stukken gehad.</small>'}`:`${esc(leer.naam)} leren <small>maat ${leer.van} t/m ${leer.tot}</small>`;
 $('leTerug').hidden=!leer.af;$('leTempo').hidden=leer.af;$('leTempo').innerHTML=LEER.map((q,i)=>`<button data-t="${i}" aria-pressed="${i==leer.t}">${Math.round(q*100)}%</button>`).join('');$('leGoed').textContent=leer.af?w?'Nu '+w.naam:'Speel het hele nummer':leer.t<LEER.length-1?'Ging goed, sneller':'Ging goed, klaar'}
function leerSpeel(){$('sVan').value=leer.van;$('sTot').value=leer.tot;$('sLus').checked=true;$('sTempo').value=LEER[leer.t];hervat=null;lusKleur();leerBalk();leerRij();
 if($('sWat').value=='cd'||$('sWat').value=='echt'&&!haalt)$('sWat').value=echtNaam&&echtTijd?'echt':'alles';stop();naarVan();lijnBij(leer.van-1);speel()}
function leerVan(van){const q=stukken().find(q=>q.van==van);if(!q)return;naarTab();leer={...q,van:q.van-(gp.opmaat&&q.van>1?1:0),t:LEERSTART,af:false};leerSpeel()}
function leerUit(){if(!leer)return;const m=leer.van-1;leer=null;stop();$('sVan').value=1;$('sTot').value=aantal;$('sLus').checked=false;$('sTempo').value='1';hervat=m;lusKleur();leerBalk();leerRij();lijnBij(m)}
$('leStop').onclick=leerUit;$('leTerug').onclick=()=>{leer.af=false;leer.t=LEER.length-1;leerSpeel()};$('leTempo').onclick=e=>{const b=e.target.closest('button');if(b){leer.t=+b.dataset.t;leerSpeel()}};
$('leGoed').onclick=()=>{if(leer.af){const w=leerStraks();if(w){leerVan(w.van);return}leerUit();hervat=null;naarVan();speel();return}
 if(leer.t<LEER.length-1){leer.t++;leerSpeel();return}geleerd(leer.naam);leer.af=true;stop();leerBalk();leerRij()};

// ---------- meespelen ----------
let ac=null,speelt=null,beurt=0,wijzer=null;
function stop(){beurt++;strookLos();$('cd').hidden=$('sWat').value!='cd';echt.pause();echtKnoppen();document.querySelector('.speler').classList.toggle('cdaan',!$('cd').hidden);$('sSpeel').hidden=!$('cd').hidden;document.querySelector('.speler').classList.remove('loopt','echtloopt');$('cdLoopt').hidden=true;$('cdTik').textContent=`Tik op de eerste tel van maat ${begin()+1}`;$('cdStand').textContent='Zet je muziek op en tik mee.';slaap();vlag('');if(speelt&&!speelt.cd&&!speelt.echt&&ac)Muziek.stop(ac,.15);speelt=null;$('sSpeel').textContent='Speel';if(wijzer)wijzer.remove();nuBij(null);document.querySelectorAll('.rust span').forEach(e=>e._t=e.textContent=e.parentNode.dataset.n+' maten rust')}
async function speel(verder){if($('sWat').value=='cd'){stop();$('cdTik').scrollIntoView({block:'nearest'});return}if($('sWat').value=='echt'){echtSpeel();return}wakker();const ik=++beurt;if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!='running')ac.resume();
 if(speelt&&!verder)Muziek.stop(ac,.1);speelt=null;$('sSpeel').textContent='Pauze';
 const wat=$('sWat').value,snel=+$('sTempo').value,wie=n=>partij=='mijn'?wieIk(n[4]):partij,mee=(s,k,n)=>{if(wat=='solo')return wie(n)==k;if(s.bundel)return false;if(wat=='alles')return true;const w=wie(n),b=D.sporen[w]&&D.sporen[w].bundel;return w!=k&&!(b&&b.includes(s.naam))},sp=D.sporen.map((s,k)=>({...s,noten:s.noten.filter(n=>mee(s,k,n))})).filter(s=>s.noten.length);
 if(!sp.length){melding('Er spelen geen andere instrumenten mee in dit nummer.');stop();return}
 if(!await Muziek.laadInstrumenten(sp.filter(s=>s.ins).map(s=>s.ins),ac)){if(ik==beurt){melding('De instrumenten laden niet. Heb je internet?');stop()}return}
 if(ik!=beurt)return;
 const lusVan=Math.max(1,Math.min(aantal,Math.round(+$('sVan').value)||1)),van=verder?lusVan:begin()+1,tot=Math.max(van,Math.min(aantal,Math.round(+$('sTot').value)||aantal)),b0=(van-1)*D.maat,a=seconde(b0),z=seconde(tot*D.maat);
 const knip={...D,duur:z-a,sporen:sp.map(s=>({...s,noten:s.noten.filter(n=>n[4]>=b0-.02&&n[4]<tot*D.maat-.02).map(n=>[Math.max(0,n[0]-a),Math.min(n[1],z-n[0]),n[2],n[3]])})).filter(s=>s.noten.length)};
 let t0=ac.currentTime+.15;if(!verder){const tel=(seconde(b0+1)-a)/snel;t0+=.1;for(let i=0;i<D.maat;i++)Muziek.slag(ac,'hihat',t0+i*tel,i?.35:.6);t0+=D.maat*tel} // aftellen
 if(knip.sporen.length)Muziek.speelMidi(ac,knip,t0,'klassiek',undefined,snel,undefined,.85);
 hervat=null;speelt={nu:()=>ac.currentTime,ik,t0,a,z,snel,eind:t0+(z-a)/snel,maat:-1};if(!verder)requestAnimationFrame(volg)}
// Het balkje: een laag boven de maten die alleen met transform verschuift (geen opmaakwerk per beeldje), en een gladde klok, want de tijd van een
// audiospeler verspringt op een iPad. Schrijf hier per beeldje alleen iets in de pagina als het echt verandert (zet).
const zet=(e,t)=>{if(e&&e._t!==t){e._t=t;e.textContent=t}};
let plekken=null,hier=null;
const plek=m=>{if(!plekken&&strook)for(const e of $('maten').children)toonMaat(e,true);if(!plekken)plekken=[...$('maten').children].filter(e=>e.dataset.m).map(e=>({e,m:+e.dataset.m,n:+e.dataset.n||1,x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight,rust:e.classList.contains('rust')}));let k=null;for(const p of plekken)if(p.m<=m)k=p;else break;return k};
// ruw = gemeten tijd, k = tijd van dit beeldje, g = [vorige waarde, vorige k]: loop gelijkmatig door en trek langzaam bij; bij een echte sprong meteen
const glad=(ruw,k,g,snel)=>{const d=k-g[1],v=g[0]+d*snel,f=ruw-v,w=d>0&&d<.5&&Math.abs(f)<.25?v+f*Math.min(1,d*3):ruw;g[0]=w;g[1]=k;return w};
// het blad schuift zo dat de volgende regel al in beeld staat voordat je er bent; regels die geweest zijn blijven staan zolang er plek is
function schuifBlad(s,q,terug){const onder=document.querySelector('.speler').getBoundingClientRect().top-10,r=(strook?$('blad'):q.e).getBoundingClientRect();let d=0;
 if(strook){if(r.top<20||r.bottom>onder)d=r.top-54}
 else{const lus=$('sLus').checked,tot=Math.round(+$('sTot').value)||aantal,v=plekken.find(p=>p.m>q.m&&p.y>q.y+5&&!(lus&&p.m>=tot)),b=v?v.e.getBoundingClientRect().bottom:r.bottom;
  if(r.top<20)d=r.top-60;else if(b>onder)d=Math.min(b-onder,r.top-44);if(d>0&&d<4)d=0}
 if(d)scrollBy({top:d,behavior:terug?'instant':'smooth'})}
// wordt de balk onderin hoger (songtekst erbij), dan het blad meteen bijschuiven
if(window.ResizeObserver)new ResizeObserver(()=>{if(speelt&&hier&&speelt.maat>=0)schuifBlad(speelt,hier)}).observe(document.querySelector('.speler'));
function volg(k){if(!speelt){return}k=(k||performance.now())/1000;const s=speelt;let nu=s.nu(k);if(s.lus&&nu>=s.eind&&k-s.lus<1.5&&!echt.ended){requestAnimationFrame(volg);return} // teruggesprongen, maar de speler geeft nog even de oude tijd
 if(!s.echt&&!s.cd)nu=glad(nu,k,s.gl=s.gl||[0,-9],1);
 if(s.echt){if(echt.ended||nu>=s.eind&&($('sLus').checked||!s.uit)){if($('sLus').checked){echtNaar(s.van);if(echt.paused)echt.play().catch(stop);s.lus=k;requestAnimationFrame(volg);return}else{klaar();return}}}
 else if(nu>=s.eind-.12&&$('sLus').checked&&!s.weer&&!s.cd){s.weer=1;const w=speelt;speel(true).then(()=>requestAnimationFrame(volg));speelt=w;return}
 if(!s.echt&&nu>=s.eind+.2){klaar();return}
 const b=telVan(s.a+Math.max(0,nu-s.t0)*s.snel),m=Math.min(aantal-1,Math.floor(b/D.maat+1e-4)),q=plek(m);
 if(q){const{e:el,n}=q;if(!wijzer){wijzer=document.createElement('i');wijzer.id='wijzer'}
  if(m!=s.maat||q!=hier||!strook&&!wijzer.isConnected){const terug=s.maat>m||!s.gezien;s.gezien=1;s.maat=m;hier=q;lijnBij(m);if(strook)strookKlaar(m);else{wijzer.style.height=(q.rust?q.h:q.h-16)+'px';if(!wijzer.isConnected)$('maten').append(wijzer)}schuifBlad(s,q,terug)}
  if(s.echt&&nu<0){zet($('eStand'),`Maat 1 begint over ${Math.ceil(-nu*tpm()/echtTijd.tempo/echt.playbackRate)}`);s.tik=-1}else if(s.cd||s.echt){const t=Math.min(D.maat-1,Math.floor(b-m*D.maat+1e-3));if(t!=s.tik||m!=s.tm){s.tik=t;s.tm=m;const st=$(s.cd?'cdStand':'eStand'),oud=m==s.sm&&st.querySelector('.aan1');s.sm=m;if(oud){oud.classList.remove('aan1');st.querySelectorAll('i')[t].classList.add('aan1')}else{st._t=null;st.innerHTML=`Maat ${m+1} <span>${Array.from({length:D.maat},(_,q)=>`<i class="${q==t?'aan1':''}">${q+1}</i>`).join('')}</span>${n>1?` nog ${q.m+n-m} maten rust`:''}`}}}
  const p=Math.max(0,Math.min(1,(b/D.maat-q.m)/n));wijzer._p=p*100;if(strook){baanX=q.x+p*q.w-kopX;strookTeken();meet(k)}else wijzer.style.transform=`translate3d(${(q.x+p*q.w).toFixed(2)}px,${q.y+(q.rust?0:18)}px,0)`;
  if(n>1){const o=q.m+n-m;zet(el.querySelector('span'),o>1?`nog ${o} maten rust`:'let op, je mag zo')}}
 nuBij(s.echt&&nu<0?0:b);if(s.vlag!==m){s.vlag=m;vlag((strook?'Schuif':'Klassiek')+', maat '+(m+1))}requestAnimationFrame(volg)}
// ---------- tekst onder de tel: elk woord begint waar het gezongen wordt; past het niet, dan schuiven de woorden zo weinig mogelijk op ----------
function zetWoorden(){if(druk||!gp||!gp.tekst)return;const W=$('maten').clientWidth,rijen=new Map(),alle=[...document.querySelectorAll('#maten .tk')];for(const t of alle){t.classList.remove('los');t.style.fontSize=''}
 for(const t of alle){const m=t.parentNode,y=m.offsetTop,l=rijen.get(y)||rijen.set(y,[]).get(y);for(const e of t.children){const[i,j]=e.dataset.w.split('.');l.push({t,e,x0:m.offsetLeft,wil:m.offsetLeft+2+(gp.tekst[i][2][j][0]/D.maat-+m.dataset.m)*m.offsetWidth,w:e.offsetWidth+3})}}
 for(const l of rijen.values()){l.sort((a,b)=>a.wil-b.wil);const som=l.reduce((s,q)=>s+q.w,0),k=Math.min(1,(W-4)/som);if(k<.8)continue; // te vol: gewoon achter elkaar laten staan
  const B=[];for(const q of l){q.w*=k;let c={l:[q],len:q.w,som:q.wil};const px=c=>Math.max(0,Math.min(W-c.len,c.som/c.l.length));while(B.length&&px(B.at(-1))+B.at(-1).len>px(c)){const v=B.pop();c={l:[...v.l,...c.l],len:v.len+c.len,som:v.som+c.som-c.l.length*v.len}}c.x=px(c);B.push(c)}
  for(const c of B){let x=c.x;for(const q of c.l){q.t.classList.add('los');if(k<1)q.t.style.fontSize=13*k+'px';q.e.style.left=(x-q.x0).toFixed(1)+'px';x+=q.w}}}}
let breedte=0;addEventListener('resize',()=>{plekken=null;if(D&&innerWidth!=breedte){breedte=innerWidth;if(strook)teken();else zetWoorden()}});
// strook boven de knoppen tijdens het spelen: greep van nu en de volgende, en de regel die gezongen wordt
let nuAk=null,nuR=null,nuW=null,komt=[];
// de volgende vier andere akkoorden; staat hetzelfde akkoord er twee keer achter elkaar (met meer of minder snaren), dan één keer met de volste greep
function straksLijst(A,i){const l=[],vol=q=>q[2]&&q[2][0]?[...q[2][0]].filter(f=>f!='x').length:0;let was=A[i][1];for(let j=i+1;j<A.length;j++){const q=A[j];if(q[1]==was){const h=l.at(-1);if(h&&vol(q)>vol(h))h[2]=q[2];continue}if(l.length==4)break;was=q[1];l.push([...q])}return l}
function nuBij(b){const el=$('nu'),akk=D&&spoor()&&spoor().akk,zang=gp&&gp.tekst,A=akk?gp.akkoorden:blok&&blokLijst.length?blokLijst:null;if(b==null||!A&&!zang){if(!el.hidden||nuW!=null){el.hidden=true;nuAk=nuR=nuW=null;document.querySelectorAll('.zing,.ganu').forEach(e=>e.classList.remove('zing','ganu'))}return}
 if(el.hidden){el.hidden=false;$('nuAkk').hidden=!A;$('nuTekst').hidden=!zang;$('nuTekst').innerHTML=''}
 if(A){const P=(q,w)=>q[2]===null?'':Akkoord.plaat(q[2]||q[1],w);let i=A.length-1;while(i>0&&A[i][0]>b+.02)i--;if(i!==nuAk){nuAk=i;$('nuG').innerHTML=P(A[i],62)+`<b>${A[i][1]}</b>`;$('straksG').innerHTML=(komt=straksLijst(A,i)).map(q=>`<span class="sk"><small></small><b>${q[1]}</b>${P(q,42)}</span>`).join('');document.querySelectorAll('.ganu').forEach(e=>e.classList.remove('ganu'));document.querySelectorAll(`[data-ga="${A[i][0]}"]`).forEach(g=>g.classList.add('ganu'))}
  // de vier die eraan komen, met hoe lang het nog duurt
  $('straksG').querySelectorAll('small').forEach((e,j)=>{const over=Math.max(1,Math.ceil(komt[j][0]-b-.02));zet(e,over>8?`${Math.round(over/D.maat)} maten`:over==1?'1 tel':over+' tellen')})}
 if(zang){let r=zang.findIndex(q=>q[1]+.5>b);if(r<0)r=zang.length;const q=zang[r],pauze=q&&q[0]-b>6,k=r+(pauze?'p':'');
  if(k!==nuR){nuR=k;const regel=(q,i)=>q?q[2].map(([,w],j)=>`<span data-n="${i}.${j}">${esc(w)}</span>`).join(' '):'';$('nuTekst').innerHTML=pauze?`<div class="rg wacht">♪</div><div class="rg straks">${regel(q,r)}</div>`:`<div class="rg">${regel(q,r)}</div><div class="rg straks">${regel(zang[r+1],r+1)}</div>`}
  if(pauze){const m=Math.ceil((q[0]-b)/D.maat);zet($('nuTekst').firstChild,`♪ over ${m} ${m==1?'maat':'maten'} zang`)}
  let w='';if(q&&!pauze)q[2].forEach(([t],j)=>{if(t<=b+.05)w=r+'.'+j});if(w!==nuW){nuW=w;document.querySelectorAll('.zing').forEach(e=>e.classList.remove('zing'));if(w){document.querySelectorAll(`[data-w="${w}"]`).forEach(e=>e.classList.add('zing'));const[,j]=w.split('.');$('nuTekst').querySelectorAll(`[data-n^="${r}."]`).forEach((e,i)=>e.classList.toggle('zing',i<=+j))}}}}

// ---------- het echte nummer (eigen mp3 of m4a): de browser speelt het langzamer op dezelfde toonhoogte, de maattijden zeggen waar maat 1 begint ----------
const echt=new Audio();echt.preload='auto';echt.preservesPitch=echt.webkitPreservesPitch=true;let echtTijd=null,echtNaam='',echtUrl='',echtKlok=[0,0];
// Onder de 50% loopt een iPad niet meer gelijk (het geluid gaat harder dan de klok en valt dan stil). Daarom maken we dan zelf een bestand op halve
// snelheid (rek.js) en speelt dat op het dubbele tempo. De rest van de app merkt er niets van: currentTime en playbackRate blijven die van het gewone nummer.
let rek=1,rekUrl='',rekBezig=null;
for(const k of['currentTime','playbackRate','defaultPlaybackRate']){const e=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,k);Object.defineProperty(echt,k,{configurable:true,get:()=>e.get.call(echt)/rek,set:w=>e.set.call(echt,w*rek)})}
function rekWeg(){rek=1;rekBezig=null;if(rekUrl)URL.revokeObjectURL(rekUrl);rekUrl=''}
function maakRek(){if(rekBezig)return rekBezig;const u=echtUrl,b=(async()=>{const d=await(await fetch(u)).arrayBuffer(),sr=32000,O=window.OfflineAudioContext||window.webkitOfflineAudioContext,o=new O(1,1,sr),a=await new Promise((ok,nee)=>{const q=o.decodeAudioData(d,ok,nee);if(q&&q.catch)q.catch(nee)});
 const x=new Float32Array(a.length),n=a.numberOfChannels;for(let c=0;c<n;c++){const y=a.getChannelData(c);for(let i=0;i<x.length;i++)x[i]+=y[i]/n}
 const w=new Worker('rek.js');try{const r=await new Promise((ok,nee)=>{w.onmessage=e=>ok(e.data);w.onerror=nee;w.postMessage({x,sr:a.sampleRate},[x.buffer])});if(u==echtUrl)rekUrl=URL.createObjectURL(new Blob([r],{type:'audio/wav'}))}finally{w.terminate()}})();
 rekBezig=b;b.catch(()=>{if(rekBezig==b)rekBezig=null});return b}
// true = de goede versie staat klaar; anders wordt hij gemaakt en begint het spelen vanzelf
function rekKlaar(){const traag=+$('sTempo').value<.5;if(traag==rek>1)return true;if(!traag||rekUrl){rek=traag?2:1;echt.src=traag?rekUrl:echtUrl;return true}
 const ik=beurt;echt.play().catch(()=>{});echt.pause(); // iPad: het afspelen nu vast toestaan, want straks is het geen tik meer
 $('eStand').classList.remove('stil');$('eStand').textContent='Ik maak eerst een langzame versie, een paar tellen geduld…';$('sSpeel').textContent='Wacht…';
 maakRek().then(()=>{if(ik==beurt)echtSpeel()},()=>{if(ik!=beurt)return;if(leer)leer.t=LEER.indexOf('.5');$('sTempo').value='.5';leerBalk();echtSpeel();melding('Langzamer dan 50% lukt niet met dit bestand.')});return false}
// versies van de opname: '' hele band, '|zonder' zonder gitaar, '|gitaar' alleen gitaar
const versie=()=>$('eVersie').value,echtSleutel=()=>nummers[$('kNummer').value].naam+versie();
async function laadEcht(naam){echt.pause();echtNaam='';echtTijd=Nummers.maattijd(naam);if(versie()&&!Nummers.bron(naam+versie()))$('eVersie').value='';const k=naam+versie();let g=null;try{g=await Nummers.geluid(k)}catch(e){}if(echtSleutel()!=k)return;
 rekWeg();if(echtUrl)URL.revokeObjectURL(echtUrl);echtUrl='';if(g){echtUrl=URL.createObjectURL(new Blob([g.data],{type:g.type}));echt.src=echtUrl;echtNaam=g.naam}else echt.removeAttribute('src');if(echtNaam&&echtTijd&&!zelfWat&&!speelt&&$('sWat').value=='alles')$('sWat').value='echt';echtKnoppen();if($('sWat').value=='echt')haalEcht()}
let haalt='',haalStand='';
async function haalEcht(){const naam=echtSleutel();if(echtNaam||haalt||!Nummers.bron(naam)||!Nummers.sleutel())return;haalt=naam;const zeg=s=>{haalStand=s;echtKnoppen()};zeg('Het nummer wordt opgehaald…');let ok=false,fout='';
 try{ok=await Nummers.haalGeluid(naam,s=>zeg('Het nummer wordt opgehaald: '+s))}catch(e){fout='Ophalen lukt nu niet. Heb je internet? Je kunt ook zelf een bestand kiezen.'}
 haalt=haalStand='';if(fout&&!zelfWat&&$('sWat').value=='echt'){$('sWat').value='alles';fout='Het echte nummer ophalen lukt nu niet. Je hoort zolang de hele band (midi).'}if(fout||ok)melding(fout);const nu=echtSleutel();if(ok&&nu==naam&&!echtNaam)await laadEcht(nummers[$('kNummer').value].naam);else{echtKnoppen();if(nu!=naam&&$('sWat').value=='echt')haalEcht()}}
function echtKnoppen(){const aan=$('sWat').value=='echt';$('echt').hidden=!aan;$('eVersieL').hidden=!aan||!Nummers.bron(nummers[$('kNummer').value].naam+'|zonder');$('eWeg').hidden=!aan||!echtNaam;$('eTijd').hidden=!aan||!echtNaam||!echtTijd;$('eKies').textContent=echtNaam?'Ander bestand':'Bestand kiezen (mp3 of m4a)';if(!aan)return;
 $('eStand').textContent=!echtNaam&&haalt==echtSleutel()?haalStand:!echtNaam?'Kies het geluidsbestand van dit nummer.':echtTijd?'Klaar om mee te spelen.':'Zet hem aan en tik op de eerste tel van de maat.';
 $('eStand').classList.toggle('stil',$('eStand').textContent=='Klaar om mee te spelen.');eNul();$('eTik').hidden=!echtNaam||!!echtTijd;$('eTik').textContent=`Tik: dit is tel 1 van maat ${$('sVan').value}`}
async function kiesEcht(f){if(!f)return;const naam=nummers[$('kNummer').value].naam;stop();
 if(f.size>6e7){melding('Dat bestand is te groot.');return}
 const data=await f.arrayBuffer(),type=f.type||(/m4a|mp4|aac/i.test(f.name)?'audio/mp4':'audio/mpeg'),u=URL.createObjectURL(new Blob([data],{type}));
 const kan=await new Promise(ok=>{const a=new Audio();a.onloadedmetadata=()=>ok(true);a.onerror=()=>ok(false);setTimeout(()=>ok(false),8000);a.preload='metadata';a.src=u;a.load()});URL.revokeObjectURL(u);
 if(!kan){melding('Dit geluidsbestand kan ik niet afspelen. Een mp3 of m4a zonder beveiliging werkt wel.');return}
 try{await Nummers.zetGeluid(naam+versie(),{naam:f.name,type,data})}catch(e){melding('Er is geen plek meer op dit apparaat.');return}
 $('sWat').value='echt';melding('');await laadEcht(naam);stop()}
// andere versie: gewoon doorspelen op dezelfde plek
$('eVersie').onchange=async()=>{const p=echt.currentTime,liep=!echt.paused,m=maatNu();stop();await laadEcht(nummers[$('kNummer').value].naam);if(liep&&echtNaam){hervat=m;echtSpeel();if(speelt||!echtTijd)echtSpring(p)}};
// seconde in het bestand <-> seconde in de tab
// echtTijd.maten (mag weg) = seconde waarop elke maat begint, voor opnames waarvan het tempo verloopt; begin schuift het geheel
const maatPlek=x=>{const l=echtTijd.maten,i=Math.max(0,Math.min(l.length-2,Math.floor(x)));return echtTijd.begin+l[i]-l[0]+(x-i)*(l[i+1]-l[i])};
const plekMaat=p=>{const l=echtTijd.maten,q=p-echtTijd.begin+l[0];let i=0,j=l.length-1;while(i<j-1){const k=(i+j)>>1;if(l[k]<=q)i=k;else j=k}return i+(q-l[i])/(l[i+1]-l[i])};
const echtPlek=s=>!echtTijd?0:echtTijd.maten?maatPlek(telVan(s)/D.maat):echtTijd.begin+s*tpm()/echtTijd.tempo;
const echtGlad=[0,-9];
// Een iPad zet kort na het starten soms zijn klok een stukje terug terwijl het geluid gewoon doorloopt (gemeten in een video van Marcel: 0,27 s). Dat vangen we
// hier op: valt de klok terug zonder dat wij springen, dan tellen we dat verschil erbij op; haalt hij het zelf weer in, dan vervalt het.
let scheef=0,rauw=null;
function echtKlokNu(t){const c=echt.currentTime;if(echt.paused||echt.seeking){rauw=null;return c+scheef}
 if(rauw&&c!=rauw[0]){const wacht=rauw[0]+Math.min(1,t-rauw[1])*echt.playbackRate,d=wacht-c;if(c<rauw[0]-.04&&d<1.2)scheef+=d;else if(scheef&&d<-.1&&Math.abs(-d-scheef)<.1)scheef=0}
 if(!rauw||c!=rauw[0])rauw=[c,t];return c+scheef}
function echtNu(k){const t=performance.now()/1000,c=echtKlokNu(t);if(c!=echtKlok[0])echtKlok=[c,t];let plek=c+(echt.paused||echt.seeking?0:Math.min(.3,t-echtKlok[1])*echt.playbackRate);if(k&&!echt.paused&&!echt.seeking)plek=glad(plek,k,echtGlad,echt.playbackRate);else echtGlad[1]=-9;return!echtTijd?0:echtTijd.maten?seconde(plekMaat(plek)*D.maat):(plek-echtTijd.begin)*echtTijd.tempo/tpm()}
function echtNaar(m){const s=seconde(m*D.maat);echtSpring(m?echtPlek(s):0)}
// iPhone en iPad laden pas bij het afspelen: dan pas springen als het bestand bekend is
function echtSpring(p){p=Math.max(0,p);echtKlok=[-1,0];scheef=0;rauw=null;echt.onloadedmetadata=echt.readyState<1?()=>{echt.onloadedmetadata=null;echt.currentTime=p}:null;echt.currentTime=p}
// eerst springen, dan pas spelen: tegelijk brengt de klok van een iPad in de war. Staat hij al goed, dan niet springen.
let magSpelen=false;
function echtStart(p,ik){echtKlok=[-1,0];scheef=0;rauw=null;echt.onloadedmetadata=null;const ga=()=>{if(ik==beurt)echt.play().then(()=>magSpelen=true).catch(()=>{if(ik==beurt){stop();melding('Het nummer wil niet starten. Tik nog een keer op Speel.')}})};
 if(Math.abs(echt.currentTime-p)<.02&&!echt.seeking&&!echt.ended){ga();return}
 if(!magSpelen){echt.play().catch(()=>{});echt.pause()} // iPad: toestemming hoort bij de tik, en dit begint ook het laden
 const spring=()=>{if(ik!=beurt)return;let al=false;const door=()=>{if(al)return;al=true;echt.removeEventListener('seeked',door);ga()};echt.addEventListener('seeked',door);echt.currentTime=p;setTimeout(door,1500)};
 if(echt.readyState<1){echt.onloadedmetadata=()=>{echt.onloadedmetadata=null;spring()}}else spring()}
function echtSpeel(){stop();if(!echtNaam){if(haalt)return;$('eBestand').click();return}wakker();if(!rekKlaar())return;
 const lusVan=Math.max(1,Math.min(aantal,Math.round(+$('sVan').value)||1)),van=begin()+1,tot=Math.max(van,Math.min(aantal,Math.round(+$('sTot').value)||aantal));hervat=null;
 echt.playbackRate=echt.defaultPlaybackRate=+$('sTempo').value;const vanaf=Math.max(0,van>1?echtPlek(seconde((van-(echtTijd?2:1))*D.maat)):0); // één maat aanloop
 if(echtTijd)strookKlaar(Math.max(0,van-2));echtStart(vanaf,beurt);$('sSpeel').textContent='Pauze';
 if(!echtTijd)return;$('eStand').classList.remove('stil');document.querySelector('.speler').classList.add('echtloopt');speelt={echt:1,nu:echtNu,t0:0,a:0,snel:1,z:seconde(tot*D.maat),eind:seconde(tot*D.maat),uit:tot==aantal,van:lusVan-1,maat:-1};requestAnimationFrame(volg)}
echt.onended=()=>{if(!speelt&&$('sWat').value=='echt')klaar()};
const zetEcht=v=>{echtTijd=v;Nummers.zetMaattijd(nummers[$('kNummer').value].naam,v)};
$('eTik').onclick=()=>{if(echt.paused){melding('Zet het nummer eerst aan met Speel.');return}const v=(Math.max(1,+$('sVan').value||1)-1)*D.maat*60/cdTempo();zetEcht({begin:echt.currentTime-v,tempo:cdTempo()});const p=echt.currentTime;echtSpeel();echt.currentTime=p};
const eSchuif=d=>{zetEcht({...echtTijd,begin:Math.round((echtTijd.begin+d)*1000)/1000});eNul()};
// hoeveel heb je het balkje zelf verschoven (wordt per nummer onthouden)? laat het zien, en één tik zet het terug
function eNul(){const v=gp&&gp.tempo&&echtTijd?gp.begin-echtTijd.begin:0,k=$('eNul');k.hidden=Math.abs(v)<.01;k.textContent=`${Math.abs(v).toFixed(2).replace('.',',')} s ${v>0?'eerder':'later'}: zet terug`}
$('eNul').onclick=()=>{zetEcht({...echtTijd,begin:gp.begin});eNul()};$('eEerder').onclick=()=>eSchuif(-.04);$('eLater').onclick=()=>eSchuif(.04);
$('eKies').onclick=()=>$('eBestand').click();$('eBestand').onchange=()=>{const f=$('eBestand').files[0];$('eBestand').value='';kiesEcht(f)};
$('eWeg').onclick=async()=>{if(!confirm('De opname van dit apparaat halen?'))return;const n=nummers[$('kNummer').value].naam;stop();$('sWat').value='alles';for(const v of['','|zonder','|gitaar'])await Nummers.zetGeluid(n+v);await laadEcht(n);stop()};

// meelopen met de cd, Sonos of Spotify: het scherm loopt op een ingesteld tempo en wordt met tikken gelijkgezet
const tpm=()=>60/((seconde(aantal*D.maat)-seconde(0))/(aantal*D.maat)),klokNu=()=>performance.now()/1000,cdTempo=()=>Math.max(30,Math.min(300,+$('cdTpm').value||tpm()));
function cdStart(m){stop();hervat=null;const a=seconde(m*D.maat),z=seconde(aantal*D.maat),snel=cdTempo()/tpm(),t0=klokNu();speelt={cd:1,nu:klokNu,t0,a,z,snel,eind:t0+(z-a)/snel,maat:-1,anker:[t0,a]};$('sSpeel').textContent='Pauze';$('sSpeel').hidden=false;$('cdLoopt').hidden=false;document.querySelector('.speler').classList.add('loopt');$('cdTik').textContent='Gelijkzetten: tik op tel 1 van een maat';wakker();requestAnimationFrame(volg)}
function cdZet(plek,snel){const s=speelt,t=klokNu();s.a=plek;s.t0=t;s.snel=snel||s.snel;s.eind=t+(s.z-plek)/s.snel}
function cdPlek(){return speelt.a+(klokNu()-speelt.t0)*speelt.snel}
// één tik is één tik: de klik die na het tikken nog volgt, mag niet op iets anders vallen als de balk verspringt
let tikTot=0;document.addEventListener('click',e=>{if(performance.now()<tikTot&&e.detail){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('pointerup',()=>{if(tikTot>performance.now())tikTot=performance.now()+400},true);
document.addEventListener('pointerdown',e=>{if(e.target!=$('cdTik'))tikTot=0},true);
$('cdTik').onclick=e=>{if(!e.detail)tikMee()}; // toetsenbord
$('cdTik').onpointerdown=e=>{e.preventDefault();tikTot=performance.now()+1500;tikMee()};
function tikMee(){if(!speelt||!speelt.cd){cdStart(begin());return}
 const s=speelt,plek=seconde(Math.round(telVan(cdPlek())/D.maat)*D.maat),t=klokNu(),duur=t-s.anker[0];let snel=0;
 if(duur>12){const n=(plek-s.anker[1])/duur;if(Math.abs(n/s.snel-1)<.06){snel=n;const v=Math.round(n*tpm()*10)/10;$('cdTpm').value=v;Nummers.zetCd(nummers[$('kNummer').value].naam,v)}else s.anker=[t,plek]} // lang genoeg gelopen: het tempo ook bijstellen
 cdZet(plek,snel)}
const schuif=n=>{if(speelt&&speelt.cd){const d=n*60/tpm();speelt.anker[1]+=d;cdZet(cdPlek()+d)}};$('cdTerug').onclick=()=>schuif(-.5);$('cdVooruit').onclick=()=>schuif(.5);
$('cdTpm').onchange=()=>{const v=cdTempo();$('cdTpm').value=Math.round(v*10)/10;Nummers.zetCd(nummers[$('kNummer').value].naam,v);if(speelt&&speelt.cd){const p=cdPlek();speelt.anker=[klokNu(),p];cdZet(p,v/tpm())}};
const wakker=()=>Wakker.aan($('sWat').value!='cd',()=>{if(speelt&&speelt.echt&&echtLiep==beurt&&echt.paused&&!echt.seeking){echt.play().catch(()=>{});return true}return false}),slaap=()=>Wakker.af($('sWat').value=='cd');let echtLiep=-1;echt.addEventListener('playing',()=>{echtLiep=beurt});addEventListener('click',()=>setTimeout(()=>{if(!speelt)zet($('wak'),Wakker.zin())},1500));Wakker.blad(()=>$('sWat').value!='cd'&&!(speelt&&speelt.cd)); // echtLiep: de opname liep al echt (op een trage iPad duurt het zoeken langer dan een halve seconde)

// ---------- voorscherm (alle keuzes) en speelscherm (alleen de tab en de knoppen onderin) ----------
// "Je hoort" en Versie staan op het voorscherm en tijdens het spelen onder Meer: één blok dat meeverhuist
function naarTab(){if(!voor())return;if(oef)$('blad').after($('oefHals'));document.body.classList.remove('voor');document.querySelector('.terug').setAttribute('aria-label','Terug naar alle keuzes');$('meer').prepend($('hoor'));$('meer').hidden=true;meerKnop();scrollTo(0,0);if(strook)teken();else lijnBij(begin())}
function naarVoor(){if(voor())return;if(leer)leerUit();if(speelt||$('sSpeel').textContent!='Speel')pauze();if(oef)$('oef').append($('oefHals'));document.body.classList.add('voor');document.querySelector('.terug').setAttribute('aria-label','Terug naar het muziekmenu');$('keus').insertBefore($('hoor'),$('kPartij').parentNode.nextSibling);scrollTo(0,0)}
const meerKnop=()=>{$('sMeer').setAttribute('aria-expanded',!$('meer').hidden);$('sMeer').textContent=$('meer').hidden?'Meer':'Minder'};
$('naarTab').onclick=naarTab;$('sMeer').onclick=()=>{$('meer').hidden=!$('meer').hidden;meerKnop()};
document.querySelector('.terug').onclick=e=>{if(!voor()){e.preventDefault();naarVoor()}};

// ---------- knoppen ----------
$('sSpeel').onclick=()=>speelt||$('sSpeel').textContent=='Pauze'?pauze():speel();
for(const k of['sTempo','sWat','sVan','sTot'])$(k).onchange=()=>{if(k=='sWat')zelfWat=true;lusKleur();if(k=='sVan')hervat=null;else if(speelt)hervat=maatNu();if(speelt&&speelt.cd){if(k=='sWat')stop();if($('sWat').value=='echt')haalEcht();return}if(k=='sWat'&&$('sWat').value=='echt'&&!echtNaam){stop();haalEcht();return}if(speelt&&$('sWat').value!='cd')speel();else{stop();if(k=='sVan')naarVan(1);lijnBij(begin())}};$('sLus').onchange=lusKleur;
$('kNummer').onchange=()=>open(+$('kNummer').value);$('kPartij').onchange=()=>{stop();kiesPartij($('kPartij').value)};
$('kStem').onchange=()=>{stem=hals[$('kStem').value];teken()};
$('kSpotify').onclick=()=>{zelfWat=true;$('sWat').value='cd';stop();naarTab()};$('kPrint').onclick=()=>print();$('kAanslag').onchange=()=>{if(akkSpoor>=0){zetSlagen();if(spoor().akk&&speelt&&!speelt.cd&&!speelt.echt)stop()}teken()};
window.addEventListener('beforeprint',()=>{druk=true;teken()});window.addEventListener('afterprint',()=>{druk=false;teken()});
let breed=matchMedia('(max-width:760px)');breed.onchange=()=>D&&teken();
$('kBestand').onchange=async()=>{const f=$('kBestand').files[0];$('kBestand').value='';if(!f)return;if(/^audio\/(?!mid|x-mid)/.test(f.type)||/\.(mp3|m4a|wav|aac|flac)$/i.test(f.name)){kiesEcht(f);return}let r;try{r=await Nummers.laad(f)}catch(e){melding(String(e));return}
 maakLijst();if(r.namen.length)open(nummers.findIndex(n=>n.naam==r.namen[0]));if(r.bladen.length)melding(r.bladen.join(', ')+' vind je in het muziekmenu.')};
// ---------- oefenmix: na het laatste akkoord zelf aantikken of het level gehaald is ----------
const mixNa=()=>nummers.findIndex(n=>n.gp&&n.gp.level==gp.level+1);
function mixKlaar(){const na=mixNa();$('mixKop').textContent=`Level ${gp.level} uit. Hoe ging het?`;$('mixGoed').textContent=na<0?'Gehaald!':`Gehaald, door naar level ${gp.level+1}`;$('mixUit').textContent='';$('mixKnoppen').hidden=false;$('mixKlaar').showModal()}
$('mixWeer').onclick=()=>{$('mixKlaar').close();speel()};$('mixDicht').onclick=()=>$('mixKlaar').close();
$('mixGoed').onclick=()=>{Nummers.zetLevel(gp.level);const na=mixNa();if(na<0){$('mixUit').textContent=`Lekker gespeeld! Level ${gp.level+1} is nog in de maak.`;$('mixKnoppen').hidden=true;return}$('mixKlaar').close();open(na).then(naarTab)};
// ---------- toonladders en arpeggio's (?oef): eigen keuzes op het voorscherm, verder hetzelfde speelscherm ----------
function oefToon(){const q=oef,S=Oefen.SOORT,jam=q.v=='jam';const op=(l,w)=>l.map(([k,t])=>`<option value="${k}"${k==w?' selected':''}>${t}</option>`).join('');
 $('oSoort').innerHTML=`<optgroup label="Toonladder">${op(Object.entries(S).filter(([,x])=>x.arp==null).map(([k,x])=>[k,x.naam[0].toUpperCase()+x.naam.slice(1)]),q.s)}</optgroup><optgroup label="Arpeggio (losse tonen van een akkoord)">${op(Object.entries(S).filter(([,x])=>x.arp!=null).map(([k,x])=>[k,x.naam[0].toUpperCase()+x.naam.slice(1)+' ('+Oefen.grond(k,q.r)+x.arp+')']),q.s)}</optgroup>`;
 $('oGrond').innerHTML=op([...Array(12).keys()].map(r=>[r,Oefen.grond(q.s,r)]),q.r);$('oPlek').innerHTML=op(Object.entries(Oefen.PLEK),q.p);$('oVolg').innerHTML=op(Object.entries(Oefen.VOLG),q.v);$('oRitme').value=q.n;$('oRitme').parentNode.hidden=jam;document.body.classList.toggle('jam',jam);if(jam&&$('sWat').value!='alles')$('sWat').value='alles';
 const w=Oefen.grond(q.s,q.r);$('oefHals').innerHTML=`<p>${jam?`De band speelt <b>${[...new Set(Oefen.schema(q).map(c=>c.naam))].join(', ')}</b>. Deze noten passen daar steeds bij: `:'Noten: '}<b>${Oefen.tonen(q).join(' ')}</b></p>${Oefen.hals(q)}<p>Dikke rand is de grondtoon (${w}).${jam?' Begin en eindig daarop, dan klinkt het af.':' De letter is je vinger.'}</p>`}
function oefZet(){Oefen.bewaar(oef);maakLijst();open(0);oefToon()}
if(oef){document.body.classList.add('oefen');$('oef').hidden=false;$('sWat').querySelectorAll('[value=echt],[value=cd]').forEach(e=>e.remove());for(const[k,t]of[['alles','de oefening met de band'],['zonder','alleen de band'],['solo','alleen de oefening']])$('sWat').querySelector(`[value=${k}]`).textContent=t;
 for(const[id,k]of[['oSoort','s'],['oGrond','r'],['oPlek','p'],['oVolg','v'],['oRitme','n']])$(id).onchange=()=>{oef[k]=k=='r'||k=='n'?+$(id).value:$(id).value;oefZet()};
 const l=Nummers.midi().map(n=>[n.naam,[...new Set((n.gp&&n.gp.akkoorden||[]).map(a=>a[1]))].filter(Oefen.akkoord)]).filter(q=>q[1].length);$('oUit').hidden=!l.length;$('oNummer').innerHTML='<option value="">Kies een nummer</option>'+l.map(([n],i)=>`<option value="${i}">${esc(n)}</option>`).join('');
 $('oNummer').onchange=()=>{const q=l[$('oNummer').value];$('oAkk').innerHTML=(q?q[1]:[]).map(a=>`<button>${esc(a)}</button>`).join('')};$('oAkk').onclick=e=>{const b=e.target.closest('button');if(!b)return;Object.assign(oef,Oefen.akkoord(b.textContent));if(oef.v=='jam')oef.v='op';oefZet()};oefToon()}
maakLijst();{let w=new URLSearchParams(location.search).get('n');try{w=w||localStorage.getItem('gitaartab_laatst')}catch(e){}open(Math.max(0,nummers.findIndex(n=>n.naam==w)))}
window.__test={scherm:w=>w=='voor'?naarVoor():naarTab(),get strookX(){return baanX+kopX},get plekken(){return plekken},get hier(){return hier&&hier.e},get D(){return D},get greep(){return greep},get groepen(){return groepen},get speelt(){return speelt},get aantal(){return aantal},get mijn(){return mijn},echt,get echtTijd(){return echtTijd},get stem(){return stem},seconde,telVan};
