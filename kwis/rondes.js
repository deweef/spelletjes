// Speelrondes naar De Kwis (tv-quiz van Joep en Rob). Uitleg: LEESMIJ.md.
// BAND: w = vier voorwerpen van vaag naar duidelijk [plaatje, woord]; o = eerste antwoord is goed.
const BAND=[
{w:[['🌡️','thermometer'],['✈️','vliegveld'],['💶','goksite'],['💨','föhn']],o:['Gokkers en de opgewarmde weermeter in Parijs','Code rood voor hitte in Nederland','Schiphol ligt plat door de sneeuw','Tweede vakantiegeld wordt afgeschaft'],u:'De meter bij Charles de Gaulle sprong in april ineens omhoog. Het vermoeden: een föhn.'},
{w:[['🐀','rattenvanger'],['🚧','hek van twee meter'],['🐴','paardentrailer'],['🪶','veren']],o:['Kasuaris Daisy ontsnapt in Elst','Een aap ontsnapt uit de Beekse Bergen','Bruiloft op de manege in Elst','Rattenplaag bij een kinderboerderij'],u:'Ze liep in november een half uur los rond.'},
{w:[['💰','miljonair'],['🇩🇰','Deens eiland'],['🚢','duwbak'],['🌊','Oostzee']],o:['De redding van bultrug Timmy','Miljonair zinkt met zijn jacht','Trump wil Groenland','Excursie van het koningspaar'],u:'Naar de Noordzee gebracht in mei. Bij Anholt spoelde later toch een dode bultrug aan.'},
{w:[['🤝','deal met verdachten'],['🇷🇴','Roemenië'],['📿','armbanden'],['🪖','goud op je hoofd']],o:['De gouden helm is terug','Een Roemeen wint het Songfestival','Kroonjuwelen gevonden in Assen','Skelet van een musketier gevonden'],u:'In april, met twee van de drie armbanden.'},
{w:[['🗳️','stemactie'],['📺','talkshow'],['🎄','kerst'],['🐇','konijn']],o:['Flappie stijgt in de Top 2000','De verkiezing Dier van het Jaar','De Bondgenoten wint de Televizier-Ring','Het Woord van het Jaar'],u:'Van plek 1656 naar 56, dankzij Youp van \'t Hek en Eva Jinek.'},
{w:[['☎️','belletje'],['🧑‍💻','nep-collega van de IT'],['💸','losgeld'],['📱','telefoonprovider']],o:['De hack bij Odido','De storing bij Tikkie','De nepberichten van PostNL','De stakende helpdesk'],u:'De gegevens van 6,2 miljoen klanten lagen in februari op straat.'},
{w:[['🔨','veiling'],['🤷','misverstand'],['🏘️','Pijnacker'],['⛸️','schaatsen']],o:['Het pak van Jutta Leerdam','De condooms van Cortina','Het nieuwe dak van Thialf','Het goud van Femke Kok'],u:'195.000 euro voor een pak dat ze op de Spelen niet bleek te hebben gedragen.'},
{w:[['🚚','vrachtwagen'],['🇮🇹','Italië'],['🐣','Pasen'],['🍫','chocola']],o:['De gestolen KitKats','Tekort aan paaseieren','Python in de wc','De boycot van Nutella'],u:'12 ton, spoorloos op weg naar Polen.'},
{w:[['🎓','hoogleraar'],['🪱','bodemleven'],['🏆','prijs'],['🩲','onderbroek']],o:['De Ig Nobelprijs voor begraven onderbroeken','De beste kapper van Nederland','Het WK tuinieren','De nieuwe collectie van Zeeman'],u:'Hoe minder onderbroek er overblijft, hoe gezonder de bodem.'},
{w:[['🏟️','Madison Square Garden'],['🏈','American football'],['🎤','zangeres'],['💍','ringen']],o:['Taylor Swift trouwt','De rustshow van de WK-finale','De scheiding van Beyoncé','Tien keer Harry Styles'],u:'Met Travis Kelce, begin juli in New York.'},
];
// d = pas te zien als dat deel gespeeld is (zonder d: deel 1)
BAND[BAND.length-1].d=2;
const bandPool=()=>BAND.filter(b=>gespeeld(b.d||1));
// MIX: vier koppen in drie stukken
// (MIXD = het deel dat gespeeld moet zijn; de eerste set van een deel is het slotspel in groep.js)
const MIX=[
[['Dorp','steelt elkaars','opblaasbare kerstman'],['Hoogleraar','begraaft wereldwijd','onderbroeken'],['Wolfhond','rent mee over','olympische finish'],['Pizzaketen','belegt pizza met','HEMA-rookworst']],
[['Jongen (9)','maakt met AI','python in de wc'],['Kasuaris','springt over hek en','wandelt door Elst'],['Dieven','gaan ervandoor met','12 ton KitKats'],['Talkshow','helpt konijn','hoog in Top 2000']],
[['Student','eet uit protest','AI-kunst op'],['Statenlid','declareert 117','etentjes'],['Robot','legt geloften af in','boeddhistische tempel'],['Ontsnapte aap','trapt na vier weken in','kooi met eten']],
[['Smokkelaar','verstopt in sokken','vogelspinnen'],['Cybercriminelen','ontdooien','vriezers van supermarkten'],['Laboratorium','gaat een eindje rijden met','antimaterie'],['AI-baas','bestelt voor café 3000','rubberen handschoenen']],
[['Paarden','nemen in Detroit','de stadsbus'],['Dansende robot','maait van tafel','al het servies'],['Kamerlid','draagt op haar hoed','bladzijden uit kinderboek'],['Vogelbescherming','vraagt leeftijd voor','webcam met parende vogels']],
];
const MIXD=[1,1,2,3,4];
const mixPool=()=>MIX.filter((m,i)=>gespeeld(MIXD[i]));
const kopje=(t,p)=>`<div class="kop"><button class="terug" id="stop" aria-label="Terug naar het beginscherm">‹</button><span style="white-space:nowrap">${t}</span><span><span class="punt">${naam(0)} ${p[0]}</span><span class="punt b">${naam(1)} ${p[1]}</span></span></div>`;
const beurtVan=k=>{const i=(S[k]||0);S[k]=i+1;bewaar();return i};
function uitslag(kop,zin,nog){
  zet(`<h1 style="font-size:clamp(46px,14vw,76px);margin-top:20px">${kop}</h1><p style="margin-top:12px;font-size:19px">${zin}</p><button class="hoofd" id="nog">Nog een ronde</button><button class="stil" id="thuis">Naar het begin</button>`);
  $('#nog').onclick=nog;$('#thuis').onclick=start;
}
const wint=(p,nog)=>uitslag(p[0]===p[1]?`Gelijk: ${p[0]} – ${p[1]}`:`${naam(p[0]>p[1]?0:1)} wint`,`${naam(0)} ${p[0]}, ${naam(1)} ${p[1]}.`,nog);

// ---- De lopende band ----
function band(){
  const P=bandPool(),r=beurtVan('rBand')*5,L=[0,1,2,3,4].map(k=>P[(r+k)%P.length]),p=[0,0];let i=0;
  const toon=()=>{
    const b=L[i];let n=0,vast=-1,mis=[];
    zet(kopje(`${i+1} van ${L.length}`,p)+`<div class="kaart"><div class="soort">De lopende band</div><div class="vraag">Welk nieuws rolt hier voorbij?</div><div class="band" id="band" aria-live="polite"></div><div id="onder"></div></div>`);
    $('#stop').onclick=start;
    const erbij=()=>{if(n>=4)return;const [e,w]=b.w[n++];$('#band').insertAdjacentHTML('beforeend',`<div class="ding"><b>${e}</b>${w}</div>`);
      if($('#waard'))$('#waard').textContent=`Nu ${5-n} ${n===4?'punt':'punten'} waard`;if(n===4){clearInterval(klok);klok=null;if($('#pas'))$('#pas').hidden=false}};
    const druk=()=>{$('#onder').innerHTML=`<p id="waard"></p><div class="navr"><button class="hoofd ik" data-s="0">${naam(0)} weet het</button><button class="hoofd ik b" data-s="1">${naam(1)} weet het</button></div><button class="stil" id="pas" hidden style="color:inherit">Geen idee, laat maar zien</button>`;
      $('#onder').querySelectorAll('.ik').forEach(k=>k.onclick=()=>{clearInterval(klok);klok=null;kies(+k.dataset.s,hussel(b.o))});$('#pas').onclick=()=>af(-1)};
    const kies=(s,opt)=>{$('#onder').innerHTML=`<div class="beurt ${s?'b':'a'}">${naam(s)} kiest, voor ${5-n} ${n===4?'punt':'punten'}</div>`+opt.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join('');
      const t0=Date.now();$('#onder').querySelectorAll('.opt').forEach(k=>k.onclick=()=>{if(Date.now()-t0<400)return;const o=opt[+k.dataset.k];
        if(o===b.o[0]){p[s]+=5-n;return af(s)}mis.push(s);mis.length<2?kies(1-s,opt.filter(x=>x!==o)):af(-1)})};
    const af=s=>{while(n<4)erbij();document.querySelectorAll('.kop .punt').forEach((e,k)=>e.textContent=(S.namen[k]||'').trim()+' '+p[k]);
      $('#onder').innerHTML=`<div class="uitleg"><strong>${s<0?'Niemand':naam(s)+' heeft het goed'}</strong><p><b>${esc(b.o[0])}.</b> ${esc(b.u)}</p></div><button class="hoofd" id="ver">${i<L.length-1?'Volgende band':'Naar de uitslag'}</button>`;
      $('#ver').onclick=()=>{i++;i<L.length?toon():wint(p,band)}};
    druk();erbij();klok=setInterval(erbij,4000);
  };toon();
}

// ---- De nieuwscentrifuge ----
function mix(){
  const M=mixPool(),K=M[beurtVan('rMix')%M.length], st=hussel(K.flatMap((k,i)=>k.map((t,j)=>({t,i,j})))), gev=[];let sel=[];const TIJD=90;
  zet(`<div class="kop"><button class="terug" id="stop" aria-label="Terug naar het beginscherm">‹</button><span class="punt" id="tel">0 van 4</span></div><div class="klok"><i style="width:100%"></i></div><div class="kaart"><div class="soort">De nieuwscentrifuge</div><div class="vraag">Vier koppen door elkaar. Tik drie stukken aan die samen één kop zijn.</div><p id="hint" role="status"></p><div class="blokjes">${st.map((x,k)=>`<button data-k="${k}">${esc(x.t)}</button>`).join('')}</div><div id="gev"></div><div id="na"></div></div>`);
  $('#stop').onclick=start;const kn=[...document.querySelectorAll('.blokjes button')];
  const regel=(i,c)=>`<p class="gevkop ${c}">${esc(K[i].join(' '))}</p>`;
  const af=()=>{clearInterval(klok);klok=null;kn.forEach(k=>k.hidden=true);$('#hint').textContent=gev.length===4?'Alle vier, binnen de tijd!':`Tijd om. Jullie hadden er ${gev.length}.`;
    $('#gev').innerHTML=K.map((k,i)=>regel(i,gev.includes(i)?'ja':'')).join('');$('#na').innerHTML='<p>En ja, ze zijn alle vier echt.</p><button class="hoofd" id="nog">Nog een ronde</button>';$('#nog').onclick=mix};
  kn.forEach((k,x)=>k.onclick=()=>{sel.includes(x)?sel=sel.filter(y=>y!==x):sel.push(x);
    if(sel.length===3){const i=st[sel[0]].i;if(sel.every(y=>st[y].i===i)){gev.push(i);sel.forEach(y=>kn[y].hidden=true);$('#gev').insertAdjacentHTML('beforeend',regel(i,'ja'));$('#hint').textContent='Klopt!';$('#tel').textContent=gev.length+' van 4'}else $('#hint').textContent='Dat zou mooi zijn, maar nee.';sel=[]}
    kn.forEach((b,y)=>{b.classList.toggle('gekozen',sel.includes(y));b.setAttribute('aria-pressed',sel.includes(y))});if(gev.length===4)af()});
  const t0=Date.now();klok=setInterval(()=>{const r=1-(Date.now()-t0)/(TIJD*1000);$('.klok i').style.width=Math.max(0,r*100)+'%';if(r<=0)af()},100);
}

// ---- De spannende toon: inzetten, drie antwoorden, steeds minder tijd ----
const inzetVragen=()=>VRAGEN.filter(v=>v.o&&!v.sp&&!v.foto&&S.antw[v.id]);
function inzet(){
  const L=hussel(inzetVragen()).slice(0,6), T=[15,13,11,9,7,6], p=[0,0];let i=0;
  const toon=()=>{
    const v=L[i],in_=[];
    const zetIn=()=>{const s=in_.length;zet(kopje(`${i+1} van ${L.length}`,p)+`<div class="kaart"><div class="soort">De spannende toon</div><div class="vraag">${CAT[v.c]}${v.m?', iets uit '+MAAND[v.m-1]:''}</div><div class="beurt ${s?'b':'a'}">${naam(s)}, hoeveel zet je in?</div><div class="navr">${[1,2,3].map(n=>`<button class="hoofd groot" data-n="${n}">${n}</button>`).join('')}</div><p style="margin-top:12px">Goed is erbij, fout is eraf. Straks ${T[i]} seconden de tijd.</p></div>`);
      const t0=Date.now();$('#stop').onclick=start;app.querySelectorAll('[data-n]').forEach(k=>k.onclick=()=>{if(Date.now()-t0<400)return;in_.push(+k.dataset.n);in_.length<2?zetIn():klaarStaan(0)})};
    const opt=hussel([v.o[0],...hussel(v.o.slice(1)).slice(0,2)]),keus=[];
    const klaarStaan=s=>{zet(kopje(`${i+1} van ${L.length}`,p)+`<div class="kaart"><div class="soort">De spannende toon</div><div class="vraag">Telefoon naar ${naam(s)}. ${naam(1-s)} kijkt weg!</div><button class="hoofd" id="go">Ik ben er klaar voor</button></div>`);$('#stop').onclick=start;$('#go').onclick=()=>vraagS(s)};
    const vraagS=s=>{zet(kopje(`${i+1} van ${L.length}`,p)+`<div class="klok"><i style="width:100%"></i></div><div class="kaart"><div class="soort">${naam(s)} speelt om ${in_[s]}</div><div class="vraag">${esc(v.v)}</div>${opt.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>`);$('#stop').onclick=start;
      const kies=k=>{clearInterval(klok);klok=null;keus.push(k);s?af():klaarStaan(1)};
      app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>kies(+b.dataset.k));
      const t0=Date.now();klok=setInterval(()=>{const r=1-(Date.now()-t0)/(T[i]*1000);$('.klok i').style.width=Math.max(0,r*100)+'%';if(r<=0)kies(-1)},100)};
    const af=()=>{const g=keus.map(k=>opt[k]===v.o[0]);g.forEach((x,s)=>p[s]+=x?in_[s]:-in_[s]);
      zet(kopje(`${i+1} van ${L.length}`,p)+`<div class="kaart"><div class="soort">Het antwoord</div><div class="vraag">${esc(v.v)}</div><div class="opt goed">${esc(v.o[0])}</div>${g.map((x,s)=>`<p><b>${naam(s)}</b>: ${keus[s]<0?'te laat':esc(opt[keus[s]])} (${x?'+':'−'}${in_[s]})</p>`).join('')}<div class="uitleg"><p>${esc(v.u||'')}</p></div><button class="hoofd" id="ver">${i<L.length-1?'Volgende':'Naar de uitslag'}</button></div>`);
      $('#stop').onclick=start;$('#ver').onclick=()=>{i++;i<L.length?toon():wint(p,inzet)}};
    zetIn();
  };toon();
}
