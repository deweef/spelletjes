// Samen op afstand: rondes op de klok, tussenstand via het gedeelde scorebord (extra/scorebord.gs, ongewijzigd).
// Een spel zit helemaal in de link: ?spel=<deel>.<startminuut base36>.<minuten per ronde>. Ronde = invullen (15 vragen in 7,5 minuut), 15 s rekenen, 45 s tussenstand.
// Laatste ronde = slotspel: de nieuwscentrifuge (MIX in rondes.js), 90 s, 10 punten per kop en bij alle vier 1 punt per 5 s die over is.
// Ingestuurd wordt het totaal + 1 (het script weigert 0) als onderdeel kwis_<deel>_<startminuut>_r<ronde>; r0 = aangemeld.
const BORD_URL='https://script.google.com/macros/s/AKfycbzo6b4TQRiL2j1ZhEtBa6xpbNcBxmL7IIIB6e1FdYWnswDIxJ1MphWAlAjm12aK_J9U/exec';
const MIN=60000, REKEN=15000, STANDT=45000, PER={2:3,7.5:15}, SLOT=90000;
const gNaam=g=>g.d===6?'Proefronde voetbal':'Deel '+g.d;
const gCode=g=>`${g.d}.${(g.t0/MIN).toString(36)}.${g.min}`;
const gLees=c=>{const m=/^([1-46])\.([0-9a-z]{4,7})\.(2|7\.5)$/.exec(c||'');return m&&{d:+m[1],t0:parseInt(m[2],36)*MIN,min:+m[3]}};
const gCyc=g=>g.min*MIN+REKEN+STANDT;
const gRondes=g=>{const L=vanDeel(g.d),R=Math.round(L.length/PER[g.min]),k=MIXD.indexOf(g.d);return [...Array.from({length:R},(x,r)=>L.slice(Math.round(r*L.length/R),Math.round((r+1)*L.length/R))),...(k<0?[]:[[{id:'slot'+g.d,slot:MIX[k]}]])]};
const gDuur=(g,RS,r)=>RS[r][0].slot?SLOT:g.min*MIN;
const gTekst=g=>{const R=gRondes(g),V=R.filter(x=>!x[0].slot);return `${V.length} rondes van ${String(g.min).replace('.',',')} minuten, met ${new Set(V.map(x=>x.length)).size===1?V[0].length:'ongeveer '+V[0].length} vragen per ronde${R.length>V.length?', en een slotspel':''}`};
const gEind=g=>{const R=gRondes(g),n=R.length-1;return g.t0+n*gCyc(g)+gDuur(g,R,n)+REKEN+STANDT};
const gLink=g=>`${location.origin}${location.pathname}?spel=${gCode(g)}`;
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const nette=t=>t.replace(/[<>]/g,'').replace(/^[=+\-@'\s]+/,'').trim().slice(0,14);
let BORD=null;
async function bord(q=''){
  const af=new AbortController(),t=setTimeout(()=>af.abort(),15000);
  try{const r=await fetch(BORD_URL+q,{redirect:'follow',signal:af.signal});BORD=await r.json();return BORD}catch(e){return null}finally{clearTimeout(t)}
}
const gSleutel=(g,r)=>`kwis_${g.d}_${g.t0/MIN}_r${r}`;
const gLijst=(g,r)=>(BORD&&BORD[gSleutel(g,r)+'_kwis'])||[];
async function gDelen(g,knop){const tekst=`Kwistraining, ${gNaam(g).toLowerCase()}. We beginnen om ${klokTijd(g.t0)}. Doe mee: ${gLink(g)}`;
  try{if(navigator.share)await navigator.share({text:tekst});else{await navigator.clipboard.writeText(tekst);knop.textContent='Gekopieerd, plak hem in de app'}}catch(e){}}

function groepNieuw(proef){
  if(S.groep&&Date.now()<gEind(S.groep))return groepSpeel();
  let ik=S.ikNaam||'',d=proef?6:DELEN.find(x=>isOpen(x)&&vanDeel(x).some(v=>!S.antw[v.id]))||1,min=proef?2:7.5,t0=Math.ceil((Date.now()+3*MIN)/MIN)*MIN;
  const teken=()=>{const y=scrollY,g={d,t0,min};
    zet(`<div class="kop"><button class="terug" id="stop" aria-label="Terug naar het beginscherm">‹</button></div><h1 style="font-size:46px">${proef?'Proefronde voetbal':'Samen, waar je ook bent'}</h1>
    <p style="margin-top:12px">Eén iemand maakt het spel en stuurt de link naar de rest. Daarna gaat alles vanzelf op de klok, met na elke ronde de tussenstand.</p>
    <h2>Jouw naam</h2><input id="ik" class="ikveld" maxlength="14" autocomplete="off" placeholder="Typ je naam" aria-label="Jouw naam">
    ${proef?'':`<h2>Welk deel?</h2><div class="navr">${DELEN.map(x=>`<button class="hoofd groot ${x===d?'':'dof'}" data-n="${x}" aria-pressed="${x===d}" ${isOpen(x)?'':'disabled'}>${isOpen(x)?x:'🔒'}</button>`).join('')}</div>`}
    <p style="margin-top:8px">${gTekst(g)}. Klaar om ${klokTijd(gEind(g)-STANDT)}.</p>
    <h2>Start om ${klokTijd(t0)}</h2><div class="navr"><button class="hoofd dof" data-t="-1">1 min eerder</button><button class="hoofd dof" data-t="1">1 min later</button><button class="hoofd dof" data-t="10">10 min later</button></div>
    <p id="mis" role="alert" style="margin:10px 0 0"></p><button class="hoofd" id="go">Maak het spel</button>`);
    scrollTo(0,y);$('#stop').onclick=start;$('#ik').value=ik;$('#ik').oninput=e=>ik=e.target.value;
    app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{d=+b.dataset.n;teken()});
    app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const n=t0+b.dataset.t*MIN;if(n>Date.now()+20000)t0=n;teken()});
    $('#go').onclick=()=>{if(!nette(ik)){$('#mis').textContent='Typ eerst je naam.';$('#ik').focus();return}
      if(t0<Date.now()+20000){t0=Math.ceil((Date.now()+2*MIN)/MIN)*MIN;teken();$('#mis').textContent='Die tijd was voorbij. Dit is de nieuwe starttijd.';return}
      groepMee({d,t0,min},nette(ik))}};
  teken();
}
function groepMee(g,ik){
  const wie=wieBenIk(ik);if(g.d===6)wie.gast=true;S.ikNaam=ik;S.groep={...g,naam:ik,...wie,a:{},verz:{}};bewaar();groepSpeel();
}
function groepLink(g){
  if(S.groep&&gCode(S.groep)===gCode(g))return groepSpeel();
  if(!isOpen(g.d,g.t0))return start();
  if(Date.now()>=gEind(g)-STANDT)return groepSpeel({...g,kijk:true,naam:'',a:{},verz:{}});
  zet(`<div class="kop"><a class="terug" href="./" aria-label="Naar het beginscherm">‹</a></div><h1 style="font-size:46px">Kwistraining 2026</h1><p style="margin-top:12px;font-size:19px">Je bent uitgenodigd voor: ${gNaam(g).toLowerCase()}. ${Date.now()<g.t0?'We beginnen om '+klokTijd(g.t0)+'.':'Ze zijn al begonnen, maar je kunt nog instappen.'}</p><p>${gTekst(g)}. Na elke ronde zie je de tussenstand en gaat het vanzelf verder.</p>
  <h2>Jouw naam</h2><input id="ik" class="ikveld" maxlength="14" autocomplete="off" placeholder="Typ je naam" aria-label="Jouw naam"><p id="mis" role="alert" style="margin:10px 0 0"></p><button class="hoofd" id="go">Doe mee</button>`);
  $('#ik').value=S.ikNaam||'';
  $('#go').onclick=()=>{const n=nette($('#ik').value);if(!n){$('#mis').textContent='Typ eerst je naam.';$('#ik').focus();return}groepMee(g,n)};
}

function groepSpeel(kijk){
  const g=kijk||S.groep,RS=gRondes(g),cyc=gCyc(g),slaOp=()=>{if(!kijk)bewaar()};let fase='',bezig=false,laatst=0;
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>wakker=w).catch(()=>{})}catch(e){}
  const totaal=r=>RS.slice(0,r+1).flat().reduce((s,v)=>s+(g.a[v.id]?g.a[v.id].pt:0),0);
  const muziekUit=()=>{if(ctl){try{ctl.pause();ctl.destroy()}catch(e){}ctl=null}};
  const teken=h=>{muziekUit();app.innerHTML=h;scrollTo(0,0);if($('#stop'))$('#stop').onclick=()=>{if(kijk)return start();if(confirm('Naar het beginscherm? Het spel loopt door; je kunt terugkomen.'))start()}};
  const kop=t=>`<div class="kop"><button class="terug" id="stop" aria-label="Terug naar het beginscherm">‹</button><span>${t}</span><span class="punt" id="tijd"></span></div>`;
  // Insturen (blijft proberen tot het op het bord staat) en ophalen, hooguit één verzoek tegelijk
  const net=async(r,elke)=>{
    if(bezig||Date.now()-laatst<elke)return;bezig=true;laatst=Date.now();
    const moet=!kijk&&r>=0&&!g.verz[r],w=(r?totaal(r-1):0)+1;
    const ok=await bord(moet?`?actie=opslaan&naam=${encodeURIComponent(g.naam)}&onderdeel=${gSleutel(g,r)}&modus=kwis&score=${w}`:'');
    if(moet&&ok&&gLijst(g,r).some(x=>x.naam===g.naam||gLijst(g,r).length>=10)){g.verz[r]=1;slaOp()}
    bezig=false;if($('#wie'))toonWie();if($('#stand'))toonStand();
  };
  const af=v=>g.a[v.id]&&!g.a[v.id].bezig,klaarRonde=r=>RS[r].every(af),duur=r=>gDuur(g,RS,r),rNaam=r=>RS[r][0].slot?'Slotspel':'Ronde '+(r+1);
  let wieR=0;
  const toonWie=()=>{const l=gLijst(g,wieR);$('#wie').innerHTML=l.length?l.map(x=>`<span class="punt ${x.naam===g.naam?'':'b'}">${esc(x.naam)}</span>`).join(' '):BORD?'Nog niemand':'Even kijken…'};
  let standR=0;
  const toonStand=()=>{const m={};for(let k=0;k<=standR+1;k++)for(const x of gLijst(g,k)){const o=m[x.naam]||(m[x.naam]={t:0,v:0,k:-1});o.v=o.k<0?0:o.t;o.t=x.score-1;o.k=k}
    if(!kijk&&!(m[g.naam]&&m[g.naam].k===standR+1))m[g.naam]={t:totaal(standR),v:standR?totaal(standR-1):0,k:standR+1};
    const l=Object.entries(m).sort((a,b)=>b[1].t-a[1].t),top=Math.max(1,...l.map(x=>x[1].t));let pl=0;
    $('#stand').innerHTML=l.map(([n,o],i)=>{if(!i||o.t<l[i-1][1].t)pl=i+1;const deze=o.k===standR+1;return`<div class="srij ${n===g.naam?'ik':''}"><span class="groot">${pl}</span><span><b>${esc(n)}</b><span class="baan"><i style="width:${o.t/top*100}%"></i></span><small>${deze?(standR?'+'+(o.t-o.v)+(RS[standR][0].slot?' in het slotspel':' deze ronde'):''):'deze ronde (nog) niet binnen'}</small></span><span class="groot">${o.t}</span></div>`}).join('')+(BORD?'':'<p>Het scorebord is even niet bereikbaar. Ik blijf het proberen.</p>')};

  const punten=(v,x)=>{ // x = antwoord
    if(v.g!==undefined){const f=Math.abs(x-v.g)/v.g;return f<=.1?10:f<=.25?7:f<=.5?4:0}
    if(v.rij){const n=x.filter((o,p)=>o===p).length;return n===v.rij.length?10:n*2}
    return x===goedVan(v)?10:0};
  const goedVan=v=>v.nep!==undefined?(v.nep?'Verzonnen':'Echt gebeurd'):v.o&&v.o[0];
  const vraagG=r=>{
    const L=RS[r],i=L.findIndex(v=>!af(v));if(i<0)return wacht(r);const v=L[i];if(v.slot)return slotspel(r,v);
    const o=v.g!==undefined?[]:v.rij?hussel(v.rij.map((x,k)=>k)):v.nep!==undefined?['Echt gebeurd','Verzonnen']:hussel(v.o);
    teken(kop(`Ronde ${r+1}, ${i+1} van ${L.length}`)+`<div class="kaart"><div class="soort">${CAT[v.c]}</div><div class="vraag ${v.nep!==undefined?'kop-nep':''}">${esc(v.v)}</div>${v.foto?`<img src="foto/${v.foto}.jpg" alt="Foto bij de vraag" style="max-height:28vh">`:''}${v.sp?'<div id="muziek"><div id="speler"></div><div id="afdek">Tik rechts op ▶ voor de muziek</div></div>':''}<div id="opties" class="${v.rij?'rij':''}"></div><div id="na"></div></div>`);
    if(v.sp)muziek(v.sp);const op=$('#opties');
    const leg=(x,html)=>{const pt=punten(v,x);g.a[v.id]={pt};if(!g.gast&&!S.antw[v.id])S.antw[v.id]=g.me?[null,pt===10]:[pt===10,null];if(!g.gast)S.deel[g.d]=S.deel[g.d]||{p:[0,0]};slaOp();
      if($('#afdek'))$('#afdek').remove();if(html)op.innerHTML=html;
      $('#na').innerHTML=`<div class="uitleg" aria-live="polite"><strong>${pt===10?'Goed, 10 punten!':pt?'Bijna, '+pt+' punten':'Helaas'}</strong><p>${esc(v.u||'')}</p></div><button class="hoofd" id="ver">${klaarRonde(r)?'Ronde klaar':'Volgende vraag'}</button>`;
      $('#ver').onclick=()=>vraagG(r);$('#ver').scrollIntoView({block:'end'})};
    if(v.g!==undefined){const nl=x=>x.toLocaleString('nl-NL',{maximumFractionDigits:2});
      op.innerHTML=`<form id="gok"><label>Jouw schatting${v.eh?' ('+esc(v.eh)+')':''}<input id="getal" inputmode="decimal" autocomplete="off"></label><p id="mis" role="alert"></p><button class="hoofd">Vastzetten</button></form>`;
      $('#gok').onsubmit=e=>{e.preventDefault();const x=leesGetal($('#getal').value);if(x===null){$('#mis').textContent='Vul een getal in, bijvoorbeeld 1500.';return}
        leg(x,`<div class="antgetal groot">${nl(v.g)}${v.eh?' '+esc(v.eh):''}</div><p>Jij zei ${nl(x)}. Binnen 10% is 10 punten, binnen 25% 7, binnen 50% 4.</p>`)};return}
    if(v.rij){const vol=[];op.innerHTML=o.map((x,k)=>`<button class="opt" data-k="${k}"><span class="nr"></span><span>${esc(v.rij[x][1])}</span></button>`).join('');const kn=[...op.children];
      const zien=()=>{kn.forEach((k,j)=>{const p=vol.indexOf(j);k.classList.toggle('gekozen',p>=0);k.querySelector('.nr').textContent=p>=0?p+1:''});$('#na').innerHTML=vol.length===kn.length?'<button class="hoofd" id="klopt">Vastzetten</button>':'<p>Tik aan in de goede volgorde, het eerste eerst.</p>';
        if($('#klopt'))$('#klopt').onclick=()=>{const x=vol.map(j=>o[j]);leg(x,v.rij.map((y,p)=>`<div class="opt ${x[p]===p?'goed':''}"><span class="nr">${p+1}</span><span>${esc(y[1])} <b>(${MND[y[0]-1]})</b></span></div>`).join(''))}};
      kn.forEach((k,j)=>k.onclick=()=>{const p=vol.indexOf(j);p>=0?vol.splice(p,1):vol.push(j);zien()});zien();return}
    op.innerHTML=o.map(x=>`<button class="opt"><span>${esc(x)}</span></button>`).join('');const kn=[...op.children];
    kn.forEach((k,j)=>k.onclick=()=>{if(g.a[v.id])return;kn.forEach((b,q)=>{b.disabled=true;b.classList.add(o[q]===goedVan(v)?'goed':'fout');b.classList.toggle('gekozen',q===j&&o[q]!==goedVan(v))});leg(o[j])});
  };
  const slotspel=(r,v)=>{
    const K=v.slot,A=g.a[v.id]||(g.a[v.id]={pt:0,gev:[],bezig:1}),st=hussel(K.flatMap((k,i)=>k.map((t,j)=>({t,i})))).filter(x=>!A.gev.includes(x.i));let sel=[];
    const regel=i=>`<p class="gevkop ja">${esc(K[i].join(' '))}</p>`;
    teken(kop('Slotspel')+`<div class="kaart"><div class="soort">De nieuwscentrifuge</div><div class="vraag">Vier krantenkoppen door elkaar. Tik drie stukken aan die samen één kop zijn.</div><p id="hint" role="status">10 punten per kop. Alle vier? Dan telt elke 5 seconden die over is voor een extra punt.</p><div class="blokjes">${st.map(x=>`<button>${esc(x.t)}</button>`).join('')}</div><div id="gev">${A.gev.map(regel).join('')}</div></div>`);
    const kn=[...app.querySelectorAll('.blokjes button')];
    kn.forEach((k,x)=>k.onclick=()=>{if(!A.bezig)return;sel.includes(x)?sel=sel.filter(y=>y!==x):sel.push(x);
      if(sel.length===3){const i=st[sel[0]].i;if(sel.every(y=>st[y].i===i)){A.gev.push(i);A.pt=10*A.gev.length;sel.forEach(y=>kn[y].hidden=true);$('#gev').insertAdjacentHTML('beforeend',regel(i));$('#hint').textContent='Klopt!'}else $('#hint').textContent='Dat zou mooi zijn, maar nee.';sel=[]}
      kn.forEach((b,y)=>{b.classList.toggle('gekozen',sel.includes(y));b.setAttribute('aria-pressed',sel.includes(y))});
      if(A.gev.length===K.length){A.pt+=Math.max(0,Math.floor((g.t0+r*cyc+SLOT-Date.now())/5000));delete A.bezig}
      slaOp();if(!A.bezig)wacht(r)});slaOp()};
  const wacht=r=>{wieR=r+1;laatst=0;teken(kop(`${rNaam(r)} klaar`)+`<div class="kaart" style="text-align:center"><div class="vraag">Jij bent klaar! ${RS[r][0].slot?'Slotspel':'Deze ronde'}: ${totaal(r)-(r?totaal(r-1):0)} punten</div><p>De rest heeft nog</p><div class="groot" id="af" style="font-size:80px;color:var(--rood)"></div><p>Ook klaar:</p><p id="wie">Even kijken…</p></div>`)};
  const tik=()=>{
    const nu=Date.now(),d=nu-g.t0,r=Math.floor(d/cyc),x=d-r*cyc,N=RS.length;
    const f=d<0?'lobby':r>=N?'einde':x<duur(r)?'v'+r:x<duur(r)+REKEN?'r'+r:r===N-1?'einde':'s'+r;
    const nieuw=f!==fase;fase=f;const tijd=t=>{if($('#tijd'))$('#tijd').textContent=mmss(t);if($('#af'))$('#af').textContent=mmss(t)};
    if(f==='lobby'){
      if(nieuw){wieR=0;teken(kop(gNaam(g))+`<div class="kaart" style="text-align:center"><div class="vraag">We beginnen om ${klokTijd(g.t0)}</div><div class="groot" id="af" style="font-size:90px;color:var(--rood)"></div><p>Wie doen er mee?</p><p id="wie" aria-live="polite">Even kijken…</p><button class="hoofd" id="deel">Stuur de link naar de rest</button></div><p style="margin-top:14px">${gTekst(g)}. Zit je naast elkaar? Dan niet voorzeggen!</p>`);$('#deel').onclick=e=>gDelen(g,e.target)}
      tijd(-d);net(0,8000);
    }else if(f[0]==='v'){
      if(nieuw)vraagG(r);tijd(duur(r)-x);
      if($('#wie'))net(r+1,10000);else if(!g.verz[0])net(0,15000);
    }else if(f[0]==='r'){
      if(nieuw){laatst=0;wieR=r+1;teken(kop(rNaam(r))+`<div class="kaart" style="text-align:center"><div class="vraag">Pennen neer! We zijn aan het rekenen.</div><div class="groot" id="af" style="font-size:90px;color:var(--rood)"></div><p>Binnen:</p><p id="wie">Even kijken…</p></div>`)}
      tijd(duur(r)+REKEN-x);net(r+1,3500);
    }else{
      const eind=f==='einde',q=eind?N-1:r;
      if(nieuw){laatst=0;standR=q;teken(kop(eind?'Eindstand':`Na ronde ${q+1}`)+`<h1 style="font-size:44px;margin-bottom:14px">${eind?'De eindstand':'Tussenstand'}</h1><div id="stand" aria-live="polite"></div>${eind?'<button class="hoofd" id="thuis">Naar het begin</button>':`<p style="text-align:center;margin-top:16px;font-size:19px">${RS[q+1][0].slot?'Het slotspel':rNaam(q+1)} begint over <b id="af"></b></p>`}`);toonStand();
        if(eind){$('#tijd').hidden=true;$('#thuis').onclick=start;try{wakker&&wakker.release()}catch(e){}}}
      if(!eind)tijd(cyc-x);
      if(!eind||nu<gEind(g)+5*MIN||!BORD)net(q+1,eind?12000:7000);
    }
  };
  stopAlles();tik();klok=setInterval(tik,250);
}
