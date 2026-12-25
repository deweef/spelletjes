// Ieder op de eigen telefoon. Geen server: beide telefoons rekenen vanaf dezelfde starttijd uit welke vraag aan de beurt is.
const DUO_VRAAG=20, DUO_ANTW=10, DUO_T=(DUO_VRAAG+DUO_ANTW)*1000;
const duoVragen=n=>vanDeel(n).filter(v=>!v.sp&&!v.rij&&v.g===undefined);
let wakker=null;
const klokTijd=t=>new Date(t).toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});
const zelfde=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase();
function duo(){
  if(S.live&&Date.now()<S.live.t0+duoVragen(S.live.n).length*DUO_T)return duoSpeel();
  let ik=S.ikNaam||'',n=[1,2,3,4,5].find(x=>duoVragen(x).some(v=>!S.antw[v.id]))||1,t0=Math.ceil((Date.now()+25000)/60000)*60000;
  const teken=()=>{const L=duoVragen(n).length;
    zet(`<div class="kop"><button class="terug" id="stop" aria-label="Terug naar het beginscherm">‹</button></div><h1 style="font-size:46px">Ieder op de eigen telefoon</h1>
    <p style="margin-top:12px">Speel alleen, of met zoveel mensen als je wilt. Kies dan allemaal hetzelfde deel en dezelfde starttijd, dan lopen de vragen vanzelf gelijk. Snel én goed levert de meeste punten op.</p>
    <h2>Wie ben jij?</h2><input id="ik" class="ikveld" maxlength="14" autocomplete="off" placeholder="Typ je naam" aria-label="Jouw naam">
    <h2>Welk deel?</h2><div class="navr">${[1,2,3,4,5].map(x=>`<button class="hoofd groot ${x===n?'':'dof'}" data-n="${x}" aria-pressed="${x===n}">${x}</button>`).join('')}</div><p style="margin-top:8px">${L} vragen, ongeveer ${Math.round(L*DUO_T/60000)} minuten. Muziek, schatten en volgorde zitten hier niet bij; die staan bij De delen.</p>
    <h2>Samen: start om ${klokTijd(t0)}</h2><div class="navr"><button class="hoofd dof" id="min">Eerder</button><button class="hoofd dof" id="plus">Later</button></div>
    <button class="hoofd" id="go">Klaarzetten voor ${klokTijd(t0)}</button><h2>Alleen</h2><button class="hoofd dof" id="solo" style="margin-top:0">Nu meteen beginnen</button><p id="ikmis" role="alert" style="margin-top:10px"></p>`);
    $('#ik').value=ik;$('#ik').oninput=e=>ik=e.target.value;
    $('#stop').onclick=start;
    app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{n=+b.dataset.n;hou()});
    $('#min').onclick=()=>{if(t0-60000>Date.now()+3000)t0-=60000;hou()};$('#plus').onclick=()=>{t0+=60000;hou()};
    const zet_=(solo)=>{ik=ik.trim();if(!ik){$('#ikmis').textContent='Typ eerst je naam.';$('#ik').focus();return}
      if(!solo&&t0<Date.now()+2000){t0=Math.ceil((Date.now()+25000)/60000)*60000;hou();$('#ikmis').textContent='Die tijd is net voorbij. Kies samen een nieuwe.';return}
      // Bekende naam = die speler. Nieuwe naam op een lege telefoon = speler 1. Anders telt de ronde niet mee in 'Wie weet wat?'.
      let me=S.namen.findIndex(x=>zelfde(x,ik)),gast=false;
      if(me<0){me=0;if(Object.keys(S.antw).length)gast=true;else S.namen=[ik,'']}
      S.ikNaam=ik;S.live={n,t0:solo?Date.now()+4000:t0,me,naam:ik,gast,solo,p:0,a:{}};bewaar();duoSpeel()};
    $('#go').onclick=()=>zet_(false);$('#solo').onclick=()=>zet_(true)};
  const hou=()=>{const y=scrollY;teken();scrollTo(0,y)};
  teken();
}
function duoSpeel(){
  const l=S.live,L=duoVragen(l.n),wie=l.naam?esc(l.naam):naam(l.me);let vorige='';
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>wakker=w).catch(()=>{})}catch(e){}
  const kop=t=>`<div class="kop"><button class="terug" id="stop" aria-label="Stoppen">‹</button><span>${t}</span><span class="punt ${l.me?'b':''}">${wie} ${l.p}</span></div>`;
  const stop=()=>{if(confirm('Stoppen met deze ronde?')){S.live=null;bewaar();start()}};
  const tik=()=>{
    const d=Date.now()-l.t0;
    if(d<0){if(vorige!=='wacht'){vorige='wacht';teken(kop('Deel '+l.n)+`<div class="kaart" style="text-align:center"><div class="vraag">${l.solo?'Daar gaan we':'Klaar voor de start om '+klokTijd(l.t0)}</div><div class="groot" id="af" style="font-size:110px;color:var(--rood)"></div>${l.solo?'':'<p>Staat op de andere telefoons dezelfde tijd en hetzelfde deel?</p>'}</div>`)}$('#af').textContent=Math.ceil(-d/1000);return}
    const i=Math.floor(d/DUO_T),r=(d%DUO_T)/1000;
    if(i>=L.length)return einde();
    const v=L[i],fase=r<DUO_VRAAG?'v':'a';
    if(vorige!==i+fase){vorige=i+fase;fase==='v'?toonV(v,i):toonA(v,i)}
    const b=$('.klok i');if(b)b.style.width=(fase==='v'?1-r/DUO_VRAAG:1-(r-DUO_VRAAG)/DUO_ANTW)*100+'%';
  };
  const teken=h=>{app.innerHTML=h;scrollTo(0,0);$('#stop').onclick=stop};
  const goedV=v=>v.nep!==undefined?(v.nep?'Verzonnen':'Echt gebeurd'):v.o[0];
  const vraagKop=(v,i)=>kop(`${i+1} van ${L.length}`)+`<div class="klok"><i style="width:100%"></i></div><div class="kaart"><div class="soort">${CAT[v.c]}</div><div class="vraag ${v.nep!==undefined?'kop-nep':''}">${esc(v.v)}</div>`;
  const toonV=(v,i)=>{const o=v.nep!==undefined?['Echt gebeurd','Verzonnen']:hussel(v.o);
    teken(vraagKop(v,i)+(v.foto?`<img src="foto/${v.foto}.jpg" alt="Foto bij de vraag" style="max-height:26vh">`:'')+o.map((x,k)=>`<button class="opt" data-k="${k}"><span>${esc(x)}</span></button>`).join('')+'<p id="gekozen" role="status"></p></div>');
    const kn=[...app.querySelectorAll('.opt')],vast=t=>{kn.forEach((b,k)=>{b.disabled=true;b.classList.toggle('gekozen',o[k]===t);b.classList.toggle('fout',o[k]!==t)});$('#gekozen').textContent='Staat vast. Pokerface!'};
    if(l.a[v.id])vast(l.a[v.id].t);
    kn.forEach((b,k)=>b.onclick=()=>{const r=(Date.now()-l.t0-i*DUO_T)/1000;if(l.a[v.id]||r>=DUO_VRAAG)return;
      const ok=o[k]===goedV(v),pt=ok?10+Math.round(10*(1-r/DUO_VRAAG)):0;l.a[v.id]={t:o[k],pt};bewaar();
      if(l.solo){l.t0=Date.now()-i*DUO_T-DUO_VRAAG*1000;bewaar();tik()}else vast(o[k])})};
  const toonA=(v,i)=>{const a=l.a[v.id];if(a&&!a.tel){a.tel=1;l.p+=a.pt;bewaar()}
    teken(vraagKop(v,i)+`<div class="opt goed">${esc(goedV(v))}</div><div class="uitleg"><strong>${!a?'Geen antwoord':a.pt?'Goed, '+a.pt+' punten':'Fout: '+esc(a.t)}</strong><p>${esc(v.u||'')}</p></div>${l.solo?'<button class="hoofd" id="ver">Volgende</button>':''}</div>`);
    if(l.solo)$('#ver').onclick=()=>{l.t0=Date.now()-(i+1)*DUO_T;bewaar();tik()}};
  const einde=()=>{let g=0;l.p=0;for(const v of L){const a=l.a[v.id],ok=!!(a&&a.pt);if(ok){g++;l.p+=a.pt}if(!l.gast&&!S.antw[v.id])S.antw[v.id]=l.me?[null,ok]:[ok,null]}
    if(!l.gast)S.deel[l.n]=S.deel[l.n]||{p:[0,0]};S.live=null;bewaar();try{wakker&&wakker.release()}catch(e){}
    zet(`<h1 style="font-size:46px;margin-top:20px">${wie}</h1><div class="groot" style="font-size:min(44vw,220px);color:var(--${l.me?'b':'a'})">${l.p}</div><p style="font-size:19px">${g} van de ${L.length} goed. ${l.solo?'Stuur je score naar de anderen en daag ze uit.':'Leg de telefoons naast elkaar: de hoogste wint.'}</p><button class="hoofd dof" id="deel">Score delen</button><button class="hoofd" id="thuis">Naar het begin</button>`);$('#thuis').onclick=start;
    const tekst=`Kwistraining 2026, deel ${l.n}: ${l.naam||S.namen[l.me]} haalde ${l.p} punten (${g} van de ${L.length} goed). Beter? ${location.origin+location.pathname}?vrienden`;
    $('#deel').onclick=async()=>{try{if(navigator.share)await navigator.share({text:tekst});else{await navigator.clipboard.writeText(tekst);$('#deel').textContent='Gekopieerd, plak hem in de app'}}catch(e){}}};
  stopAlles();tik();if(S.live)klok=setInterval(tik,100);
}

// Vriendenlink (?vrienden): op een nieuwe telefoon geen vaste namen, en meteen naar dit scherm.
if(new URLSearchParams(location.search).has('vrienden')){
  if(!S.ikNaam&&!Object.keys(S.antw).length&&!S.live)S.namen=['',''];
  duo();
}
