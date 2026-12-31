// Samen op afstand: rondes op de klok, tussenstand via het gedeelde scorebord (extra/scorebord.gs, ongewijzigd).
// Een spel zit helemaal in de link: ?spel=<deel>.<startminuut base36>.<seconden per vraag>. Per vraag 20 s antwoorden (deel 1 en 2: 30 s) en 8 s het antwoord, iedereen tegelijk. Na 15 vragen 15 s rekenen, 45 s tussenstand.
// Laatste ronde = slotspel: de nieuwscentrifuge (MIX in rondes.js), 90 s, 10 punten per kop (meer als je achterstaat, zie perKop) en bij alle vier 1 punt per 5 s die over is.
// Ingestuurd wordt het totaal + 1 (het script weigert 0) als onderdeel kwis_<deel>_<startminuut>_r<ronde>; r0 = aangemeld.
const BORD_URL='https://script.google.com/macros/s/AKfycbzo6b4TQRiL2j1ZhEtBa6xpbNcBxmL7IIIB6e1FdYWnswDIxJ1MphWAlAjm12aK_J9U/exec';
const MIN=60000, REKEN=15000, STANDT=45000, VR_UIT=8000, SNEL=10000, BONUS=3, SLOT=90000;
const getalNL=x=>x.toLocaleString('nl-NL',{maximumFractionDigits:2});
const gNaam=g=>g.d===7?'Familie-quiz':g.d===6?'Proefronde voetbal':'Deel '+g.d;
const gCode=g=>`${g.d}.${(g.t0/MIN).toString(36)}.${g.min}`;
const gLees=c=>{const m=/^([1-467])\.([0-9a-z]{4,7})\.(20|25|30)$/.exec(c||'');return m&&{d:+m[1],t0:parseInt(m[2],36)*MIN,min:+m[3]}};
// Tijdplan: per ronde de start (s), de vragen (s = start, in = antwoordtijd), de duur en hoelang de tussenstand erna duurt.
// g.min = seconden per vraag; volgordevragen krijgen er 10 bij. Finale (deel 3): korte tussenstanden en pauze na ronde 3.
const PAUZE=150000;
function gPlan(g){
  let t=0;const RS=gRondes(g);
  return RS.map((L,r)=>{const R={s:t,L,q:[],dur:0,slot:!!L[0].slot};
    if(R.slot)R.dur=SLOT;else for(const v of L){const i=(g.min+(v.rij&&g.min<30?10:0))*1000;R.q.push({s:R.dur,in:i});R.dur+=i+VR_UIT}
    R.na=g.d!==3||r===RS.length-1?STANDT:r===2?PAUZE:RS[r+1][0].slot?35000:25000;
    t+=R.dur+REKEN+R.na;return R})}
const gRondes=g=>{if(g.d===7)return FAM_RONDES;const L=vanDeel(g.d),R=Math.round(L.length/(g.d===6?3:15)),k=MIXD.indexOf(g.d);return [...Array.from({length:R},(x,r)=>L.slice(Math.round(r*L.length/R),Math.round((r+1)*L.length/R))),...(k<0?[]:[[{id:'slot'+g.d,slot:MIX[k]}]])]};
const gTekst=g=>{const R=gRondes(g),V=R.filter(x=>!x[0].slot);return `${g.d===7?`3 rondes, samen ${V.flat().length} vragen`:`${V.length} rondes van ${new Set(V.map(x=>x.length)).size===1?V[0].length:'ongeveer '+V[0].length} vragen`}, ${g.min} seconden per vraag${g.d===3?' (volgorde 30), pauze na ronde 3':''}${R.length>V.length?', en een slotspel':''}`};
const gEind=g=>{const L=gPlan(g).pop();return g.t0+L.s+L.dur+REKEN+STANDT};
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
async function gDelen(g,knop){const tekst=`${g.d===7?'Familie-quiz 2026':'Kwistraining, '+gNaam(g).toLowerCase()}. We beginnen om ${klokTijd(g.t0)}. Doe mee: ${gLink(g)}`;
  try{if(navigator.share)await navigator.share({text:tekst});else{await navigator.clipboard.writeText(tekst);knop.textContent='Gekopieerd, plak hem in de app'}}catch(e){}}

function groepNieuw(proef){
  const fam=proef==='fam';
  if(S.groep&&Date.now()<gEind(S.groep))return groepSpeel();
  let ik=S.ikNaam||'',d=fam?7:proef?6:DELEN.find(x=>isOpen(x)&&vanDeel(x).some(v=>!S.antw[v.id]))||1,min=fam?25:20,t0=Math.ceil((Date.now()+3*MIN)/MIN)*MIN;
  const teken=()=>{const y=scrollY,g={d,t0,min};
    zet(`<div class="kop"><button class="terug" id="stop" aria-label="Terug naar het beginscherm">‹</button></div><h1 style="font-size:46px">${fam?'Familie-quiz 2026':proef?'Proefronde voetbal':'Samen, waar je ook bent'}</h1>
    <p style="margin-top:12px">Eén iemand maakt het spel en stuurt de link naar de rest. Daarna gaat alles vanzelf op de klok, met na elke ronde de tussenstand.</p>
    <h2>Jouw naam</h2><input id="ik" class="ikveld" maxlength="14" autocomplete="off" placeholder="Typ je naam" aria-label="Jouw naam">
    ${proef?'':`<h2>Welk deel?</h2><div class="navr">${DELEN.map(x=>`<button class="hoofd groot ${x===d?'':'dof'}" data-n="${x}" aria-pressed="${x===d}" ${isOpen(x)?'':'disabled'}>${isOpen(x)?x:'🔒'}</button>`).join('')}</div>`}
    <p style="margin-top:8px">${gTekst(g)}. Klaar om ${klokTijd(gEind(g)-STANDT)}.</p>
    <h2>Start om ${klokTijd(t0)}</h2><div class="navr"><button class="hoofd dof" data-t="-1">1 min eerder</button><button class="hoofd dof" data-t="1">1 min later</button><button class="hoofd dof" data-t="10">10 min later</button></div>
    <p id="mis" role="alert" style="margin:10px 0 0"></p><button class="hoofd" id="go">${fam?'Maak het spel en speel mee':'Maak het spel'}</button>${fam?'<button class="hoofd dof" id="qm">Maak het spel, ik ben quizmaster</button><p style="margin-top:10px">Als quizmaster zie je alle vragen en de stand, maar speel je niet mee. Ook handig voor op de tv.</p>':''}`);
    scrollTo(0,y);$('#stop').onclick=start;$('#ik').value=ik;$('#ik').oninput=e=>ik=e.target.value;
    app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{d=+b.dataset.n;teken()});
    app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const n=t0+b.dataset.t*MIN;if(n>Date.now()+20000)t0=n;teken()});
    if(fam)$('#qm').onclick=()=>gKijk({d,t0:Math.max(t0,Math.ceil((Date.now()+20000)/MIN)*MIN),min});
    $('#go').onclick=()=>{if(!nette(ik)){$('#mis').textContent='Typ eerst je naam.';$('#ik').focus();return}
      if(t0<Date.now()+20000){t0=Math.ceil((Date.now()+2*MIN)/MIN)*MIN;teken();$('#mis').textContent='Die tijd was voorbij. Dit is de nieuwe starttijd.';return}
      groepMee({d,t0,min},nette(ik))}};
  teken();
}
function groepMee(g,ik){
  const wie=g.d===7?{me:0,gast:true}:wieBenIk(ik);if(g.d===6)wie.gast=true;S.ikNaam=ik;gBewaar(S.groep);S.groep={...g,naam:ik,...wie,a:{},verz:{}};bewaar();gBewaar(S.groep);groepSpeel();
}
const gKijk=g=>{gBewaar(S.groep);S.groep={...g,naam:'',kijk:true,gast:true,a:{},verz:{}};bewaar();groepSpeel()}; // quizmaster of tv
function groepLink(g){
  if(g.d===7&&!isOpen(7)&&Date.now()<gEind(g)-STANDT)return start();
  if(S.groep&&gCode(S.groep)===gCode(g))return groepSpeel();
  if(g.d!==7&&!isOpen(g.d,g.t0))return start();
  if(Date.now()>=gEind(g)-STANDT)return groepSpeel({...g,kijk:true,naam:'',a:{},verz:{}});
  zet(`<div class="kop"><a class="terug" href="./" aria-label="Naar het beginscherm">‹</a></div><h1 style="font-size:46px">${g.d===7?'Familie-quiz 2026':'Kwistraining 2026'}</h1><p style="margin-top:12px;font-size:19px">Je bent uitgenodigd voor: ${gNaam(g).toLowerCase()}. ${Date.now()<g.t0?'We beginnen om '+klokTijd(g.t0)+'.':'Ze zijn al begonnen, maar je kunt nog instappen.'}</p><p>${gTekst(g)}. Na elke ronde zie je de tussenstand en gaat het vanzelf verder.</p>
  <h2>Jouw naam</h2><input id="ik" class="ikveld" maxlength="14" autocomplete="off" placeholder="Typ je naam" aria-label="Jouw naam"><p id="mis" role="alert" style="margin:10px 0 0"></p><button class="hoofd" id="go">Doe mee</button>${g.d===7?'<button class="stil" id="qm">Alleen meekijken (quizmaster of tv)</button>':''}`);
  if($('#qm'))$('#qm').onclick=()=>gKijk(g);
  $('#ik').value=S.ikNaam||'';
  $('#go').onclick=()=>{const n=nette($('#ik').value);if(!n){$('#mis').textContent='Typ eerst je naam.';$('#ik').focus();return}groepMee(g,n)};
}

function groepSpeel(kijk){
  const g=kijk||S.groep;kijk=kijk||g.kijk;const FAM=g.d===7,OFF=FAM?1000:1,P=gPlan(g),RS=P.map(p=>p.L),slaOp=()=>{if(!kijk)bewaar()};let fase='',bezig=false,laatst=0;
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>wakker=w).catch(()=>{})}catch(e){}
  const plek=()=>{const d=Date.now()-g.t0;let r=-1;while(r<P.length-1&&d>=P[r+1].s)r++;if(r<0)return{d,r,x:0,k:0,y:0};
    const x=d-P[r].s,q=P[r].q;let k=0;while(k<q.length-1&&x>=q[k+1].s)k++;return{d,r,x,k,y:q.length?x-q[k].s:0}};
  const totaal=r=>RS.slice(0,r+1).flat().reduce((s,v)=>s+(g.a[v.id]?g.a[v.id].pt:0),0);
  const muziekUit=()=>{if(ctl){try{ctl.pause();ctl.destroy()}catch(e){}ctl=null}};
  const teken=h=>{muziekUit();app.innerHTML=h;scrollTo(0,0);if($('#stop'))$('#stop').onclick=()=>{if(kijk)return start();if(confirm('Naar het beginscherm? Het spel loopt door; je kunt terugkomen.'))start()}};
  const kop=t=>`<div class="kop"><button class="terug" id="stop" aria-label="Terug naar het beginscherm">‹</button><span>${t}</span><span class="punt" id="tijd"></span></div>`;
  // Insturen (blijft proberen tot het op het bord staat) en ophalen, hooguit één verzoek tegelijk
  const net=async(r,elke)=>{
    if(bezig||Date.now()-laatst<elke)return;bezig=true;laatst=Date.now();
    const moet=!kijk&&r>=0&&!g.verz[r],w=(r?totaal(r-1):0)+OFF; // de familie-quiz kan onder nul komen
    const ok=await bord(moet?`?actie=opslaan&naam=${encodeURIComponent(g.naam)}&onderdeel=${gSleutel(g,r)}&modus=kwis&score=${w}`:'');
    if(moet&&ok&&gLijst(g,r).some(x=>x.naam===g.naam||gLijst(g,r).length>=10)){g.verz[r]=1;slaOp()}
    bezig=false;if($('#wie'))toonWie();if($('#stand'))toonStand();
  };
  const af=v=>g.a[v.id]&&!g.a[v.id].bezig,klaarRonde=r=>RS[r].every(af),duur=r=>P[r].dur,rNaam=r=>RS[r][0].slot?'Slotspel':'Ronde '+(r+1);
  let wieR=0;
  const toonWie=()=>{const l=gLijst(g,wieR);$('#wie').innerHTML=l.length?l.map(x=>`<span class="punt ${x.naam===g.naam?'':'b'}">${esc(x.naam)}</span>`).join(' '):BORD?'Nog niemand':'Even kijken…'};
  let standR=0;
  const standen=q=>{const m={};for(let k=0;k<=q+1;k++)for(const x of gLijst(g,k)){const o=m[x.naam]||(m[x.naam]={t:0,v:0,k:-1});o.v=o.k<0?0:o.t;o.t=x.score-OFF;o.k=k}
    if(!kijk&&!(m[g.naam]&&m[g.naam].k===q+1))m[g.naam]={t:totaal(q),v:q?totaal(q-1):0,k:q+1};return m};
  // Inhalen in het slotspel: driekwart van je achterstand op de koploper, verdeeld over de vier koppen (hooguit 60 per kop)
  const perKop=r=>{const m=standen(r-1);return Math.min(60,10+Math.round((Math.max(...Object.values(m).map(o=>o.t))-totaal(r-1))*.75/4))};
  const toonStand=()=>{const m=standen(standR);
    const l=Object.entries(m).sort((a,b)=>b[1].t-a[1].t),top=Math.max(1,...l.map(x=>x[1].t));let pl=0;
    $('#stand').innerHTML=l.map(([n,o],i)=>{if(!i||o.t<l[i-1][1].t)pl=i+1;const deze=o.k===standR+1;return`<div class="srij ${n===g.naam?'ik':''}"><span class="groot">${FAM&&standR===RS.length-1&&pl<4?['🥇','🥈','🥉'][pl-1]:pl}</span><span><b>${esc(n)}</b><span class="baan"><i style="width:${Math.max(0,o.t/top*100)}%"></i></span><small>${deze?(standR?(o.t<o.v?'':'+')+(o.t-o.v)+(RS[standR][0].slot?' in het slotspel':' deze ronde'):''):'deze ronde (nog) niet binnen'}</small></span><span class="groot">${o.t}</span></div>`}).join('')+(BORD?'':'<p>Het scorebord is even niet bereikbaar. Ik blijf het proberen.</p>')};

  const punten=(v,x)=>{ // x = antwoord
    if(FAM){const w=plek().r+1;return v.alles||(v.rij?x.every((o,p)=>o===p):x===goedVan(v))?w:w>1?-w:0}
    if(v.g!==undefined){const f=Math.abs(x-v.g)/v.g;return f<=.1?10:f<=.25?7:f<=.5?4:0}
    if(v.rij){const n=x.filter((o,p)=>o===p).length;return n===v.rij.length?10:n*2}
    return x===goedVan(v)?10:0};
  const goedVan=v=>v.nep!==undefined?(v.nep?'Verzonnen':'Echt gebeurd'):v.o&&v.o[0];
  // Eén vraag tegelijk voor iedereen: VR_IN om te antwoorden (wisselen mag), daarna VR_UIT het antwoord.
  let orde={},opScherm='';
  const zetAntw=(v,x)=>{if(kijk)return;if(x===null)delete g.a[v.id];else{const w=g.a[v.id];if(w&&String(w.x)===String(x))return;const pt=punten(v,x),snel=pt===10&&plek().y<=SNEL;g.a[v.id]={x,pt:pt+(snel?BONUS:0),snel}}slaOp()};
  const tel=(v,ok)=>{if(g.gast||S.antw[v.id])return;S.antw[v.id]=g.me?[null,ok]:[ok,null];S.deel[g.d]=S.deel[g.d]||{p:[0,0]};slaOp()};
  const vraagG=(r,k)=>{
    const L=RS[r],v=L[k],oud=g.a[v.id];opScherm=v.id;
    const o=orde[v.id]=v.g!==undefined?[]:v.rij?hussel(v.rij.map((x,q)=>q)):v.nep!==undefined?['Echt gebeurd','Verzonnen']:hussel(v.o);
    teken(kop(`Ronde ${r+1}, ${k+1} van ${L.length}`)+`<div class="klok"><i style="width:100%"></i></div><div class="kaart"><div class="soort" style="display:flex;justify-content:space-between;gap:10px"><span>${CAT[v.c]||v.kop}</span>${FAM?`<span>${r?`goed +${r+1}, fout −${r+1}`:'goed +1'}</span>`:`<span id="snel">⚡ snel: +${BONUS}</span>`}</div>${v.e?`<div class="emoji">${v.e}</div>`:''}<div class="vraag ${v.nep!==undefined?'kop-nep':''}">${esc(v.v)}</div>${v.foto?`<img src="foto/${v.foto}.jpg" alt="Foto bij de vraag" style="max-height:28vh">`:''}${v.sp?'<div id="muziek"><div id="speler"></div><div id="afdek">Tik rechts op ▶ voor de muziek</div></div>':''}<div id="opties" class="${v.rij?'rij':''}"></div><div id="na" role="status"></div></div>`);
    if(v.sp)muziek(v.sp);const op=$('#opties'),na=t=>$('#na').innerHTML=`<p>${t}</p>`;
    if(v.g!==undefined){
      op.innerHTML=`<form id="gok"><label>Jouw schatting${v.eh?' ('+esc(v.eh)+')':''}<input id="getal" inputmode="decimal" autocomplete="off"></label></form>`;
      if(oud)$('#getal').value=String(oud.x).replace('.',',');
      const lees=()=>{const x=leesGetal($('#getal').value);zetAntw(v,x);na(x===null?'Vul een getal in, bijvoorbeeld 1500.':'Genoteerd: '+getalNL(x)+'. Aanpassen mag tot de tijd om is.')};
      $('#getal').oninput=lees;$('#gok').onsubmit=e=>{e.preventDefault();$('#getal').blur()};return}
    if(v.rij){const vol=oud?oud.x.map(x=>o.indexOf(x)):[];op.innerHTML=o.map(x=>`<button class="opt"><span class="nr"></span><span>${esc(v.rij[x][1])}</span></button>`).join('');const kn=[...op.children];
      const zien=()=>{kn.forEach((b,j)=>{const q=vol.indexOf(j);b.classList.toggle('gekozen',q>=0);b.querySelector('.nr').textContent=q>=0?q+1:''});na(vol.length===kn.length?'Genoteerd. Aanpassen mag tot de tijd om is.'+(FAM&&r?' Toch niet gokken? Tik er eentje weg.':''):'Tik aan in de goede volgorde, het eerste eerst.')};
      kn.forEach((b,j)=>b.onclick=()=>{if(kijk)return;const q=vol.indexOf(j);q>=0?vol.splice(q,1):vol.push(j);zetAntw(v,vol.length===kn.length?vol.map(y=>o[y]):null);zien()});zien();return}
    op.innerHTML=o.map(x=>`<button class="opt"><span>${esc(x)}</span></button>`).join('');const kn=[...op.children];
    const zien=x=>{kn.forEach((b,j)=>{b.classList.toggle('gekozen',o[j]===x);b.setAttribute('aria-pressed',o[j]===x)});na(x===null?'Niets ingevuld, dus 0 punten.':'Genoteerd. Wisselen mag tot de tijd om is.'+(FAM&&r?' Toch niet gokken? Tik nog een keer.':''))};
    kn.forEach((b,j)=>b.onclick=()=>{if(kijk)return;if(FAM&&r&&g.a[v.id]&&g.a[v.id].x===o[j]){zetAntw(v,null);zien(null);return}zetAntw(v,o[j]);zien(o[j])});if(oud)zien(oud.x);
  };
  const onthul=(r,k)=>{
    const v=RS[r][k];if(opScherm!==v.id||!$('#opties'))vraagG(r,k);
    const A=g.a[v.id],op=$('#opties'),o=orde[v.id],pt=A?A.pt:0;tel(v,pt>=10);
    if($('#afdek'))$('#afdek').remove();if($('.klok'))$('.klok').style.visibility='hidden';if($('#snel'))$('#snel').remove();
    if(v.g!==undefined)op.innerHTML=`<div class="antgetal groot">${getalNL(v.g)}${v.eh?' '+esc(v.eh):''}</div>${A?`<p>Jij zei ${getalNL(A.x)}. Binnen 10% is 10 punten, binnen 25% 7, binnen 50% 4.</p>`:''}`;
    else if(v.rij)op.innerHTML=v.rij.map((y,q)=>`<div class="opt ${A&&A.x[q]===q?'goed':''}"><span class="nr">${q+1}</span><span>${esc(y[1])} <b>(${MND[y[0]-1]})</b></span></div>`).join('');
    else [...op.children].forEach((b,j)=>{const ja=v.alles||o[j]===goedVan(v);b.disabled=true;b.classList.remove('gekozen');b.classList.add(ja?'goed':'fout');b.classList.toggle('gekozen',!!A&&A.x===o[j]&&!ja)});
    $('#na').innerHTML=`<div class="uitleg"><strong>${kijk?v.alles?'Alles is goed!':v.rij?'De goede volgorde':'Het goede antwoord: '+esc(goedVan(v)):FAM&&A?(pt>0?`Goed! +${pt}`:`Helaas${pt?', −'+-pt:''}`):FAM?'Niets ingevuld, 0 punten':!A?'Tijd om, geen antwoord':A.snel?`Goed en snel: ${pt} punten!`:pt===10?'Goed, 10 punten!':pt?'Bijna, '+pt+' punten':'Helaas'}</strong><p>${esc(v.u||'')}</p></div>`;
    $('#na').scrollIntoView({block:'nearest'});
  };
  const slotspel=(r,v)=>{
    const K=v.slot,A=g.a[v.id]||(g.a[v.id]={pt:0,gev:[],bezig:1,per:perKop(r)}),st=hussel(K.flatMap((k,i)=>k.map((t,j)=>({t,i})))).filter(x=>!A.gev.includes(x.i));let sel=[];
    const regel=i=>`<p class="gevkop ja">${esc(K[i].join(' '))}</p>`;
    teken(kop('Slotspel')+`<div class="kaart"><div class="soort">De nieuwscentrifuge</div><div class="vraag">Vier krantenkoppen door elkaar. Tik drie stukken aan die samen één kop zijn.</div><p id="hint" role="status">${A.per>10?`Inhaalbonus: jij krijgt ${A.per} punten per kop!`:'Jij staat bovenaan: 10 punten per kop.'} Alle vier? Dan telt elke 5 seconden die over is voor een extra punt.</p><div class="blokjes">${st.map(x=>`<button>${esc(x.t)}</button>`).join('')}</div><div id="gev">${A.gev.map(regel).join('')}</div></div>`);
    const kn=[...app.querySelectorAll('.blokjes button')];
    kn.forEach((k,x)=>k.onclick=()=>{if(!A.bezig)return;sel.includes(x)?sel=sel.filter(y=>y!==x):sel.push(x);
      if(sel.length===3){const i=st[sel[0]].i;if(sel.every(y=>st[y].i===i)){A.gev.push(i);A.pt=A.per*A.gev.length;sel.forEach(y=>kn[y].hidden=true);$('#gev').insertAdjacentHTML('beforeend',regel(i));$('#hint').textContent='Klopt!'}else $('#hint').textContent='Dat zou mooi zijn, maar nee.';sel=[]}
      kn.forEach((b,y)=>{b.classList.toggle('gekozen',sel.includes(y));b.setAttribute('aria-pressed',sel.includes(y))});
      if(A.gev.length===K.length){A.pt+=Math.max(0,Math.floor((g.t0+P[r].s+SLOT-Date.now())/5000));delete A.bezig}
      slaOp();if(!A.bezig)wacht(r)});slaOp()};
  const wacht=r=>{wieR=r+1;laatst=0;teken(kop(`${rNaam(r)} klaar`)+`<div class="kaart" style="text-align:center"><div class="vraag">Jij bent klaar! ${RS[r][0].slot?'Slotspel':'Deze ronde'}: ${totaal(r)-(r?totaal(r-1):0)} punten</div><p>De rest heeft nog</p><div class="groot" id="af" style="font-size:80px;color:var(--rood)"></div><p>Ook klaar:</p><p id="wie">Even kijken…</p></div>`)};
  const tik=()=>{
    const nu=Date.now(),{d,r,x,k:vk,y}=plek(),N=RS.length;
    let f=d<0?'lobby':x<duur(r)?'v'+r:x<duur(r)+REKEN?'r'+r:r===N-1?'einde':'s'+r;
    const slot=r>=0&&P[r].slot,VR_IN=r>=0&&!slot?P[r].q[vk].in:0,VR=VR_IN+VR_UIT;if(f[0]==='v'&&!slot)f+=(y<VR_IN?'?':'!')+vk;
    const nieuw=f!==fase;fase=f;const tijd=t=>{if($('#tijd'))$('#tijd').textContent=mmss(t);if($('#af'))$('#af').textContent=mmss(t)};
    if(f==='lobby'){
      if(nieuw){wieR=0;teken(kop(gNaam(g))+`<div class="kaart" style="text-align:center"><div class="vraag">We beginnen om ${klokTijd(g.t0)}</div><div class="groot" id="af" style="font-size:90px;color:var(--rood)"></div><p>Wie doen er mee?</p><p id="wie" aria-live="polite">Even kijken…</p><button class="hoofd" id="deel">Stuur de link naar de rest</button></div><p style="margin-top:14px">${gTekst(g)}. ${FAM?'Ronde 1: goed is 1 punt. Ronde 2: 2 erbij of 2 eraf. Ronde 3: 3 erbij of 3 eraf. Niets invullen is 0.':`Goed is 10 punten, en binnen 10 seconden goed ${10+BONUS}.`} Zit je naast elkaar? Dan niet voorzeggen!</p>`);$('#deel').onclick=e=>gDelen(g,e.target)}
      tijd(-d);net(0,8000);
    }else if(f[0]==='v'){
      if(slot){if(nieuw)klaarRonde(r)?wacht(r):slotspel(r,RS[r][0]);tijd(duur(r)-x)}
      else if(y<VR_IN){if(nieuw)vraagG(r,vk);tijd(VR_IN-y);if($('#snel'))$('#snel').style.visibility=y<=SNEL?'':'hidden';const b=$('.klok i');if(b)b.style.width=(1-y/VR_IN)*100+'%'}
      else{if(nieuw)onthul(r,vk);tijd(VR-y)}
      if($('#wie'))net(r+1,10000);else if(!g.verz[0])net(0,15000);
    }else if(f[0]==='r'){
      if(nieuw){laatst=0;wieR=r+1;if(!RS[r][0].slot)RS[r].forEach(v=>g.a[v.id]&&tel(v,g.a[v.id].pt>=10));teken(kop(rNaam(r))+`<div class="kaart" style="text-align:center"><div class="vraag">${slot?'Zo meteen de eindstand!':'Pennen neer! We zijn aan het rekenen.'}</div><div class="groot" id="af" style="font-size:90px;color:var(--rood)"></div><p>Binnen:</p><p id="wie">Even kijken…</p></div>${slot&&g.d===3?'<p style="margin-top:16px;font-size:18px"><b>Morgen nog oefenen?</b> Op het beginscherm gaat nu <b>Het jaar in 12 minuten</b> open: de ideale voorbereiding. Je eigen <b>foute vragen</b> staan daar ook.</p>':''}`)}
      tijd(duur(r)+REKEN-x);net(r+1,3500);
    }else{
      const eind=f==='einde',q=eind?N-1:r;
      if(nieuw){laatst=0;standR=q;teken(kop(eind?'Eindstand':`Na ronde ${q+1}`)+`<h1 style="font-size:44px;margin-bottom:14px">${eind?'De eindstand':r===2&&g.d===3?'Pauze!':'Tussenstand'}</h1>${!eind&&r===2&&g.d===3?`<p style="margin-bottom:14px;font-size:18px">Snel een drankje halen óf naar de wc. Allebei red je bijna niet, maar de telefoon mag mee. Om ${klokTijd(g.t0+P[r+1].s)} gaan we verder.</p>`:''}<div id="stand" aria-live="polite"></div>${eind?`${!kijk&&g.d===3?`<h2>Klaar voor morgen</h2><p style="margin-bottom:10px">De ideale voorbereiding op de show. Je vindt ze ook op het beginscherm.</p><button class="knop2 op" id="ejaar"><b>Het jaar in 12 minuten</b><small>Per maand wat je moet weten</small></button>${foute().length?`<button class="knop2" id="efout"><b>Jouw foute vragen</b><small>${foute().length} om nog eens te proberen, in je eentje</small></button>`:''}`:''}<button class="hoofd" id="thuis">Naar het begin</button>`:`<p style="text-align:center;margin-top:16px;font-size:19px">${RS[q+1][0].slot?'Het slotspel':rNaam(q+1)} begint over <b id="af"></b></p>${RS[q+1][0].slot?'<p style="text-align:center">Vier krantenkoppen in stukjes, 90 seconden. Hoe verder je achterstaat, hoe meer punten per kop!</p>':''}${FAM?`<p style="text-align:center;font-size:19px"><b>Nu telt alles ${q?'driedubbel':'dubbel'}: goed +${q+2}, fout −${q+2}.</b><br>Weet je het echt niet? Niets invullen kost geen punten.</p>`:''}`}`);toonStand();
        if(eind){if(!kijk){gBewaar(g);gStuur()}$('#tijd').hidden=true;$('#thuis').onclick=start;if($('#ejaar'))$('#ejaar').onclick=()=>jaar(0);if($('#efout'))$('#efout').onclick=oefenFout;try{wakker&&wakker.release()}catch(e){}}}
      if(!eind)tijd(duur(r)+REKEN+P[r].na-x);
      if(!eind||nu<gEind(g)+5*MIN||!BORD)net(q+1,eind?12000:5000);
    }
  };
  stopAlles();tik();klok=setInterval(tik,250);
}

// ---- Wie weet wat, van iedereen ----
// Elke telefoon stuurt na afloop het aantal goede antwoorden per onderwerp in: vier onderwerpen per getal (16-tallig, + 1)
// als kwis_<deel>_<startminuut>_g<0..3>, in de volgorde van CAT. S.spellen = gespeelde spellen, S.stuur = wat nog ingestuurd moet worden.
const gTel=(d,c)=>vanDeel(d).filter(v=>v.c===c&&!v.rij);
function gBewaar(g){
  if(!g||g.d>5||!g.naam)return;
  const c=gCode(g);S.spellen=S.spellen||[];if(!S.spellen.includes(c))S.spellen.push(c);
  if(!g.stat&&Object.keys(g.a).length&&Date.now()>=gEind(g)-STANDT-REKEN){
    g.stat=1;S.stuur=S.stuur||[];const C=Object.keys(CAT);
    for(let k=0;k*4<C.length;k++){let w=0;C.slice(k*4,k*4+4).forEach((c,i)=>w+=gTel(g.d,c).filter(v=>g.a[v.id]&&g.a[v.id].pt>=10).length*16**i);S.stuur.push({o:`kwis_${g.d}_${g.t0/MIN}_g${k}`,naam:g.naam,w:w+1})}
  }
  bewaar();
}
let stuurt=false;
async function gStuur(){
  if(stuurt)return;stuurt=true;let mis=0;
  while(S.stuur&&S.stuur.length&&mis<3){
    const x=S.stuur[0],b=await bord(`?actie=opslaan&naam=${encodeURIComponent(x.naam)}&onderdeel=${x.o}&modus=kwis&score=${x.w}`),l=b&&b[x.o+'_kwis'];
    if(l&&(l.length>=10||l.some(y=>y.naam===x.naam))){S.stuur.shift();bewaar()}else{mis++;await new Promise(r=>setTimeout(r,2000))}
  }
  stuurt=false;
}
let spelKeus=null; // per avond een eigen overzicht, er wordt niets doorgeteld
function wieWeetTekst(){
  const C=Object.keys(CAT),M={},wacht=new Set(),sp=(S.spellen||[]).map(gLees).filter(g=>g&&Date.now()>=gEind(g)-STANDT-REKEN).sort((a,b)=>b.t0-a.t0);
  const nu=sp.find(g=>gCode(g)===spelKeus)||sp[0];
  for(const g of nu?[nu]:[]){
    const l=k=>(BORD&&BORD[`kwis_${g.d}_${g.t0/MIN}_g${k}_kwis`])||[],er=new Set();
    for(let k=0;k*4<C.length;k++)for(const x of l(k)){const id=x.naam.toLowerCase(),m=M[id]||(M[id]={naam:x.naam,t:{}});er.add(id);
      C.slice(k*4,k*4+4).forEach((c,i)=>{const n=gTel(g.d,c).length;if(!n)return;const t=m.t[c]||(m.t[c]=[0,0]);t[0]+=Math.min(n,Math.floor((x.score-1)/16**i)%16);t[1]+=n})}
    if(Date.now()>=gEind(g)-STANDT)for(const x of gLijst(g,0))if(!er.has(x.naam.toLowerCase()))wacht.add(x.naam);
  }
  const P=Object.values(M);if(!P.length)return'';
  const h=C.map(c=>{const L=P.filter(p=>p.t[c]).map(p=>({naam:p.naam,g:p.t[c][0],n:p.t[c][1]})).sort((a,b)=>b.g/b.n-a.g/a.n);if(!L.length)return'';
    const top=L[0].g/L[0].n,b=L.filter(x=>x.g/x.n===top),wie=L[0].n<3?'Nog te weinig vragen':!top?'Niemand, oeps':L.length>1&&b.length===L.length?'Even sterk: overleggen':'Vertrouw op '+b.map(x=>esc(x.naam)).join(' of ');
    return `<div class="balk"><strong>${CAT[c]} <span>${wie}</span></strong>${L.map(x=>`<div class="${top&&x.g/x.n===top?'':'b'}"><div class="baan"><i style="width:${x.g/x.n*100}%"></i></div><span>${esc(x.naam)} ${x.g} van ${x.n}</span></div>`).join('')}</div>`}).join('');
  const dag=g=>new Date(g.t0).toLocaleDateString('nl-NL',{weekday:'long'});
  return `<h2>Wie weet wat?</h2>${sp.length>1?`<div class="navr" style="margin-bottom:14px;flex-wrap:wrap">${sp.map(g=>`<button class="hoofd ${g===nu?'':'dof'}" data-spel="${gCode(g)}" aria-pressed="${g===nu}">Deel ${g.d}, ${dag(g)}</button>`).join('')}</div>`:`<p style="font-size:15px;margin-bottom:12px">Deel ${nu.d}, ${dag(nu)}</p>`}${wacht.size?`<p style="font-size:15px;margin-bottom:12px">Nog niet binnen: ${[...wacht].map(esc).join(', ')}. Dat komt vanzelf zodra zij deze pagina openen op de telefoon waarmee ze speelden.</p>`:''}${h}`;
}
async function wieWeetWat(){
  const el=$('#wieweet');if(!(S.spellen||[]).length){el.innerHTML=sterk();return}
  el.onclick=e=>{const b=e.target.closest('[data-spel]');if(b){spelKeus=b.dataset.spel;el.innerHTML=wieWeetTekst()}};
  el.innerHTML=wieWeetTekst()||'<h2>Wie weet wat?</h2><p>Even de scores ophalen…</p>';
  await gStuur();await bord();if($('#wieweet')===el)el.innerHTML=wieWeetTekst()||sterk();
}
