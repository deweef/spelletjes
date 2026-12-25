// Ieder op de eigen telefoon. Geen server: beide telefoons rekenen vanaf dezelfde starttijd uit welke vraag aan de beurt is.
const DUO_VRAAG=20, DUO_ANTW=10, DUO_T=(DUO_VRAAG+DUO_ANTW)*1000;
const duoVragen=n=>vanDeel(n).filter(v=>!v.sp&&!v.rij&&v.g===undefined);
let wakker=null;
const klokTijd=t=>new Date(t).toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});
function duo(){
  if(S.live&&Date.now()<S.live.t0+duoVragen(S.live.n).length*DUO_T)return duoSpeel();
  let me=S.ik??-1,n=[1,2,3,4,5].find(x=>duoVragen(x).some(v=>!S.antw[v.id]))||1,t0=Math.ceil((Date.now()+25000)/60000)*60000;
  const teken=()=>{const L=duoVragen(n).length;
    zet(`<div class="kop"><button class="terug" id="stop" aria-label="Terug naar het beginscherm">‹</button></div><h1 style="font-size:46px">Ieder op de eigen telefoon</h1>
    <p style="margin-top:12px">Open deze pagina op allebei de telefoons en kies hetzelfde deel en dezelfde starttijd. De vragen lopen dan vanzelf gelijk. Snel én goed levert de meeste punten op.</p>
    <h2>Wie ben jij?</h2><div class="navr">${[0,1].map(i=>`<button class="hoofd ik ${i?'b':''} ${me===i?'':'uit'}" data-me="${i}" aria-pressed="${me===i}">${naam(i)}</button>`).join('')}</div>
    <h2>Welk deel?</h2><div class="navr">${[1,2,3,4,5].map(x=>`<button class="hoofd groot ${x===n?'':'dof'}" data-n="${x}" aria-pressed="${x===n}">${x}</button>`).join('')}</div><p style="margin-top:8px">${L} vragen, ongeveer ${Math.round(L*DUO_T/60000)} minuten. Muziek, schatten en volgorde doen jullie daarna samen op één telefoon.</p>
    <h2>Start om ${klokTijd(t0)}</h2><div class="navr"><button class="hoofd dof" id="min">Eerder</button><button class="hoofd dof" id="plus">Later</button></div>
    <button class="hoofd" id="go" ${me<0?'disabled':''}>${me<0?'Kies eerst wie je bent':'Klaarzetten'}</button>`);
    $('#stop').onclick=start;
    app.querySelectorAll('[data-me]').forEach(b=>b.onclick=()=>{me=+b.dataset.me;hou()});
    app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{n=+b.dataset.n;hou()});
    $('#min').onclick=()=>{if(t0-60000>Date.now()+3000)t0-=60000;hou()};$('#plus').onclick=()=>{t0+=60000;hou()};
    $('#go').onclick=()=>{if(t0<Date.now()+2000){t0=Math.ceil((Date.now()+25000)/60000)*60000;return hou()}S.ik=me;S.live={n,t0,me,p:0,a:{}};bewaar();duoSpeel()}};
  const hou=()=>{const y=scrollY;teken();scrollTo(0,y)};
  teken();
}
function duoSpeel(){
  const l=S.live,L=duoVragen(l.n);let vorige='';
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>wakker=w).catch(()=>{})}catch(e){}
  const kop=t=>`<div class="kop"><button class="terug" id="stop" aria-label="Stoppen">‹</button><span>${t}</span><span class="punt ${l.me?'b':''}">${naam(l.me)} ${l.p}</span></div>`;
  const stop=()=>{if(confirm('Stoppen met deze ronde?')){S.live=null;bewaar();start()}};
  const tik=()=>{
    const d=Date.now()-l.t0;
    if(d<0){if(vorige!=='wacht'){vorige='wacht';teken(kop('Deel '+l.n)+`<div class="kaart" style="text-align:center"><div class="vraag">Klaar voor de start om ${klokTijd(l.t0)}</div><div class="groot" id="af" style="font-size:110px;color:var(--rood)"></div><p>Staat op de andere telefoon dezelfde tijd?</p></div>`)}$('#af').textContent=Math.ceil(-d/1000);return}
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
      const ok=o[k]===goedV(v),pt=ok?10+Math.round(10*(1-r/DUO_VRAAG)):0;l.a[v.id]={t:o[k],pt};bewaar();vast(o[k])})};
  const toonA=(v,i)=>{const a=l.a[v.id];if(a&&!a.tel){a.tel=1;l.p+=a.pt;bewaar()}
    teken(vraagKop(v,i)+`<div class="opt goed">${esc(goedV(v))}</div><div class="uitleg"><strong>${!a?'Geen antwoord':a.pt?'Goed, '+a.pt+' punten':'Fout: '+esc(a.t)}</strong><p>${esc(v.u||'')}</p></div></div>`)};
  const einde=()=>{let g=0;l.p=0;for(const v of L){const a=l.a[v.id],ok=!!(a&&a.pt);if(ok){g++;l.p+=a.pt}if(!S.antw[v.id])S.antw[v.id]=l.me?[null,ok]:[ok,null]}
    S.deel[l.n]=S.deel[l.n]||{p:[0,0]};S.live=null;bewaar();try{wakker&&wakker.release()}catch(e){}
    zet(`<h1 style="font-size:46px;margin-top:20px">${naam(l.me)}</h1><div class="groot" style="font-size:min(44vw,220px);color:var(--${l.me?'b':'a'})">${l.p}</div><p style="font-size:19px">${g} van de ${L.length} goed. Leg de telefoons naast elkaar: de hoogste wint.</p><button class="hoofd" id="thuis">Naar het begin</button>`);$('#thuis').onclick=start};
  stopAlles();tik();if(S.live)klok=setInterval(tik,100);
}
