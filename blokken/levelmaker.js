// Noppenschuif levelmaker. Maakt levels door ACHTERUIT te spelen: begin met een leeg bord, schuif stenen door hun
// eigen uitgang naar binnen en hussel ze daarna door elkaar. Omdat elke stap terug te draaien is, is elk level oplosbaar.
// Daarna zoekt de oplosser het kleinste aantal zetten.
// Gebruik: node blokken/levelmaker.js '{"w":5,"h":5,"kleuren":3,"stukken":8,"min":6,"max":9,"aantal":3,"vormen":"1,2h,2v,O","zaad":1}'
const M=require('./motor-laden.js');
const VORMEN={
  '1':[[0,0]],'2h':[[0,0],[1,0]],'2v':[[0,0],[0,1]],'3h':[[0,0],[1,0],[2,0]],'3v':[[0,0],[0,1],[0,2]],
  'O':[[0,0],[1,0],[0,1],[1,1]],'L1':[[0,0],[0,1],[1,1]],'L2':[[0,0],[1,0],[0,1]],'L3':[[0,0],[1,0],[1,1]],'L4':[[1,0],[0,1],[1,1]],
  'T':[[0,0],[1,0],[2,0],[1,1]],'Tv':[[1,0],[0,1],[1,1],[1,2]],'R':[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],'Rh':[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],
  'O3':[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],
  // grote stukken voor reddingslevels (de bank, het luchtbed, ...)
  'B32':[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],'B23':[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],
  'B42':[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1]],'B24':[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2],[0,3],[1,3]],
  'BL':[[0,0],[0,1],[0,2],[1,2],[2,2]],'BU':[[0,0],[2,0],[0,1],[1,1],[2,1]],'BT':[[0,0],[1,0],[2,0],[1,1],[1,2]],
  'BE':[[0,0],[1,0],[2,0],[0,1],[0,2],[1,2],[2,2],[0,3],[0,4],[1,4],[2,4]],
  // chocoladeletters (Pakjesavond): A van Anja, B van Ben, D van Dana, M van Marcel
  'LA':[[1,0],[0,1],[1,1],[2,1],[0,2],[2,2],[0,3],[1,3],[2,3],[0,4],[2,4]],
  'LB':[[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2],[0,3],[2,3],[0,4],[1,4],[2,4]],
  'LD':[[0,0],[1,0],[2,0],[0,1],[2,1],[3,1],[0,2],[3,2],[0,3],[2,3],[3,3],[0,4],[1,4],[2,4]],
  'LM':[[0,0],[1,0],[3,0],[4,0],[0,1],[1,1],[2,1],[3,1],[4,1],[0,2],[2,2],[4,2],[0,3],[4,3]]
};
const KL=['r','b','g','n','p','o','z','w','k'];
const O=Object.assign({kleuren:2,stukken:4,min:1,max:99,aantal:3,vormen:'1,2h,2v,O,L1,L2,L3,L4',hussel:3,naHussel:40,maxStaten:600000,pogingen:3000,uitgangen:1,breedMax:3},JSON.parse(process.argv[2]||'{}'));
let zaad=(O.zaad||1)>>>0;const rnd=()=>{zaad=(zaad+0x6D2B79F5)>>>0;let t=zaad;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const kies=a=>a[Math.floor(rnd()*a.length)];
const LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const reden={};const telR=r=>(reden[r]=(reden[r]||0)+1,null);
function poging(){const{w,h}=O;
  const kleuren=[...KL.slice(0,Math.max(O.kleuren,1))].sort(()=>rnd()-.5).slice(0,O.kleuren);
  const uit=[],bezet={boven:[],onder:[],links:[],rechts:[]};
  for(const k of kleuren)for(let e=0;e<O.uitgangen;e++){for(let t=0;t<80;t++){const kant=kies(['boven','onder','links','rechts']),lang=(kant==='boven'||kant==='onder')?w:h;
    const len=1+Math.floor(rnd()*Math.min(O.breedMax,lang)),van=Math.floor(rnd()*(lang-len+1));
    if(bezet[kant].some(([a,b])=>!(van+len-1<a-0||van>b)))continue;bezet[kant].push([van,van+len-1]);uit.push({kant,van,tot:van+len-1,k});break}}
  if(new Set(uit.map(u=>u.k)).size<O.kleuren)return telR('uitgangen');
  // het level als lijst blokken; we bouwen een lv-object direct op
  const lv={w,h,blokken:[],uit},pos=[];const vormen=O.vormen.split(',');let mislukt=0;
  while(lv.blokken.length<O.stukken&&mislukt<200){
    const u=kies(uit),v=VORMEN[kies(vormen)],langs=(u.kant==='boven'||u.kant==='onder')?0:1,breed=Math.max(...v.map(c=>c[langs]))+1;
    if(breed>u.tot-u.van+1){mislukt++;continue}
    const vw=Math.max(...v.map(c=>c[0]))+1,vh=Math.max(...v.map(c=>c[1]))+1,s=u.van+Math.floor(rnd()*(u.tot-u.van+2-breed));
    const x=u.kant==='links'?0:u.kant==='rechts'?w-vw:s,y=u.kant==='boven'?0:u.kant==='onder'?h-vh:s;
    const i=lv.blokken.length;lv.blokken.push({id:i,k:u.k,cellen:v,x,y});pos.push(null);
    const g=M.rooster(lv,pos);  // zonder de nieuwe steen
    if(!M.vrij(lv,g,i,x,y)||!M.uitgang(lv,g,i,x,y)){lv.blokken.pop();pos.pop();mislukt++;continue}
    pos[i]=[x,y];
    // hussel: verschuif een paar willekeurige stenen naar een willekeurige bereikbare plek (geen plek waar hij meteen weg kan)
    for(let n=0;n<O.hussel;n++){const j=Math.floor(rnd()*pos.length),g2=M.rooster(lv,pos);
      const plek=M.bereik(lv,g2,j,pos[j][0],pos[j][1]).filter(([a,b])=>!M.uitgang(lv,g2,j,a,b));if(plek.length)pos[j]=kies(plek)}
    // de nieuwe steen moet nu niet meer zomaar weg kunnen? (mag wel, oplosser bepaalt de moeilijkheid)
  }
  if(lv.blokken.length<O.stukken)return telR('vol');
  // naar het eind toe nog flink husselen
  for(let n=0;n<O.naHussel;n++){const j=Math.floor(rnd()*pos.length),g2=M.rooster(lv,pos);
    const plek=M.bereik(lv,g2,j,pos[j][0],pos[j][1]).filter(([a,b])=>!M.uitgang(lv,g2,j,a,b));if(plek.length)pos[j]=kies(plek)}
  // terug naar kaart-vorm
  const kaart=Array.from({length:h},()=>Array(w).fill('.')),k={};
  lv.blokken.forEach((b,i)=>{const L=LETTERS[i];k[L]=b.k;for(const[cx,cy]of b.cellen)kaart[pos[i][1]+cy][pos[i][0]+cx]=L});
  const L={kaart:kaart.map(r=>r.join('')),k,uit};const lv2=M.maakLevel(L);
  // niet te makkelijk: hoogstens één steen kan meteen weg
  const p2=lv2.blokken.map(b=>[b.x,b.y]),g=M.rooster(lv2,p2);
  if(lv2.blokken.filter((b,i)=>M.bereik(lv2,g,i,b.x,b.y).some(([x,y])=>M.uitgang(lv2,g,i,x,y))).length>1)return telR('teMakkelijk');
  const r=M.los(lv2,O.maxStaten);if(r.zetten==null)return r.teGroot?telR('teGroot'):(console.error('FOUT: onoplosbaar?!',JSON.stringify(L)),null);
  const extra=r.zetten-lv2.blokken.length;if(r.zetten<O.min||r.zetten>O.max||extra<(O.extraMin||0)||extra>(O.extraMax??99))return telR('extra'+extra);
  L.min=r.zetten;L.extra=extra;L.staten=r.staten;return L}
// Methode 'vol': vul het hele bord met stenen (op een paar lege vakjes na) en kijk of het oplosbaar is.
function pogingVol(){const{w,h}=O;const kaart=Array.from({length:h},()=>Array(w).fill(null)),k={};
  const leeg=O.leeg||0;for(let n=0;n<leeg;n++)kaart[Math.floor(rnd()*h)][Math.floor(rnd()*w)]='.';
  const kleuren=KL.filter(c=>!(O.zonder||'').includes(c)).sort(()=>rnd()-.5).slice(0,O.kleuren),vormen=O.vormen.split(',');let n=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(kaart[y][x])continue;
    let v=null;for(let t=0;t<12&&!v;t++){const c=VORMEN[kies(vormen)],a=c.slice().sort((p,q)=>p[1]-q[1]||p[0]-q[0])[0];
      const ok=c.every(([cx,cy])=>{const X=x+cx-a[0],Y=y+cy-a[1];return X>=0&&Y>=0&&X<w&&Y<h&&!kaart[Y][X]});if(ok)v=c.map(([cx,cy])=>[x+cx-a[0],y+cy-a[1]])}
    if(!v)v=[[x,y]];const L=LETTERS[n++];if(!L)return telR('teVeel');v.forEach(([X,Y])=>kaart[Y][X]=L);k[L]=O.alleKleuren&&n<=kleuren.length?kleuren[n-1]:kies(kleuren)}
  if(O.alleKleuren){const ks=Object.keys(k),kl=ks.map(c=>k[c]).sort(()=>rnd()-.5);ks.forEach((c,i)=>k[c]=kl[i])}
  if(new Set(Object.values(k)).size<O.kleuren)return telR('kleuren');
  // uitgangen: per kleur één (of meer), breed genoeg voor de smalste steen van die kleur? Nee: elke steen moet passen.
  const L0={kaart:kaart.map(r=>r.join('')),k,uit:[]},lv0=M.maakLevel(L0),bezet={boven:[],onder:[],links:[],rechts:[]},uit=[];
  for(const kl of kleuren)for(let e=0;e<O.uitgangen;e++){let gelukt=false;
    for(let t=0;t<80&&!gelukt;t++){const kant=kies(['boven','onder','links','rechts']),hor=kant==='boven'||kant==='onder',lang=hor?w:h;
      const nodig=Math.max(...lv0.blokken.filter(b=>b.k===kl).map(b=>Math.max(...b.cellen.map(c=>c[hor?0:1]))+1));
      const len=Math.min(lang,nodig+Math.floor(rnd()*2)),van=Math.floor(rnd()*(lang-len+1));
      if(bezet[kant].some(([a,b])=>!(van+len-1<a||van>b)))continue;bezet[kant].push([van,van+len-1]);uit.push({kant,van,tot:van+len-1,k:kl});gelukt=true}
    if(!gelukt)return telR('uitgangen')}
  const L={kaart:L0.kaart,k,uit};
  // kauwgomstenen: zitten vast tot er 'plak' andere stenen weg zijn
  if(O.kauwgom){L.plak={};const letters=Object.keys(k).sort(()=>rnd()-.5).slice(0,O.kauwgom);
    for(const c of letters)L.plak[c]=1+Math.floor(rnd()*(O.plakMax||2))}
  const lv2=M.maakLevel(L);
  const p2=lv2.blokken.map(b=>[b.x,b.y]),g=M.rooster(lv2,p2);
  const meteen=lv2.blokken.filter((b,i)=>M.bereik(lv2,g,i,b.x,b.y).some(([x,y])=>M.uitgang(lv2,g,i,x,y))).length;
  if(meteen<1)return telR('geenBegin');if(meteen>(O.meteenMax||2))return telR('teMakkelijk');
  // genoeg keus bij de start (anders voelt het als vastzitten): tel de mogelijke eerste zetten
  if(O.minBegin){let keus=0;lv2.blokken.forEach((b,i)=>{if(!M.vast(lv2,p2,i))keus+=M.bereik(lv2,g,i,b.x,b.y).length-1});if(keus<O.minBegin)return telR('weinigKeus')}
  const r=M.los(lv2,O.maxStaten);if(r.zetten==null)return telR(r.teGroot?'teGroot':'onoplosbaar');
  const extra=r.zetten-lv2.blokken.length;if(extra<(O.extraMin||0)||extra>(O.extraMax??99))return telR('extra'+extra);
  if(O.kauwgom){const zonder=M.los(M.maakLevel({kaart:L.kaart,k,uit}),O.maxStaten);if(zonder.zetten!=null&&zonder.zetten>=r.zetten)return telR('kauwgomZinloos')}
  L.min=r.zetten;L.extra=extra;L.staten=r.staten;return L}
// Methode 'klim': begin met een oplosbaar vol bord en verander telkens één ding (kleur van een steen, een deur verschuiven
// of verbreden, kauwgom verplaatsen). Houd de verandering als het level oplosbaar blijft en niet makkelijker wordt.
function meet(L){const lv=M.maakLevel(L),p=lv.blokken.map(b=>[b.x,b.y]),g=M.rooster(lv,p);
  if(L.doel){const r=M.los(lv,O.maxStaten);return r.zetten==null?null:{min:r.zetten,extra:r.zetten,staten:r.staten}}
  // elke steen moet door een deur van zijn kleur passen
  for(const b of lv.blokken)if(!L.uit.some(u=>M.deurPast(b,u)||(L.verf||[]).some(v=>M.deurPast({...b,k:v.k},u))))return null;
  const meteen=lv.blokken.filter((b,i)=>!M.vast(lv,p,i)&&M.bereik(lv,g,i,b.x,b.y).some(([x,y])=>M.uitgang(lv,g,i,x,y))).length;
  if(meteen<1||meteen>(O.meteenMax||2))return null;
  const r=M.los(lv,O.maxStaten);if(r.zetten==null)return null;
  // hoeveel zetten kost de kauwgom extra?
  return{min:r.zetten,extra:r.zetten-lv.blokken.length,staten:r.staten}}
// Kauwgom erbij: probeer elke steen met een getal en neem de klodder die het meeste extra zetten kost.
function kauwgomErbij(L,m,kg){const max=(O.extraMax??99),zonder=m.min;L.plak={};
  for(let n=0;n<kg;n++){let best=null,bm=null;
    for(const c of Object.keys(L.k)){if(L.plak[c])continue;for(let p=1;p<=Math.min((O.plakMax||2)+2,Object.keys(L.k).length-1);p++){
      const N=JSON.parse(JSON.stringify(L));N.plak[c]=p;const nm=meet(N);if(!nm||nm.extra>max)continue;
      if(!bm||nm.min>bm.min||(nm.min===bm.min&&rnd()<.3)){best=N;bm=nm}}}
    if(!best||bm.min<=m.min)return telR('kauwgomZinloos');L=best;m=bm}
  m.effect=m.min-zonder;if(m.extra<O.extraMin)return telR('metKauwgomTeLaag'+m.extra);return{L,m}}
// Pakjes op volgorde: geef stenen één voor één de letters A, B, C... en kies steeds de steen die het meeste extra zetten kost.
function volgordeErbij(L,m,aantal){const max=(O.extraMax??99),zonder=m.min;L.volg={};
  for(let n=1;n<=aantal;n++){let best=null,bm=null;
    for(const c of Object.keys(L.k)){if(L.volg[c]||(L.plak&&L.plak[c])||c===L.doel)continue;
      const N=JSON.parse(JSON.stringify(L));N.volg[c]=n;const nm=meet(N);if(!nm||nm.extra>max)continue;
      if(!bm||nm.min>bm.min||(nm.min===bm.min&&rnd()<.3)){best=N;bm=nm}}
    if(!best)return telR('volgordeKanNiet');L=best;m=bm}
  m.effect=(m.effect||0)+m.min-zonder;if(m.min<=zonder)return telR('volgordeZinloos');return{L,m}}
// Maatdeuren erbij (Kledingkast): maak een deur een maatdeur (precies zo breed als een steen van die kleur) of zet er een
// grijze maatdeur bij (elke kleur, precies de goede breedte). Steeds de verandering die het meeste extra zetten kost.
function maatErbij(L,m,aantal,grijs){const max=(O.extraMax??99),zonder=m.min,{w,h}=O,kanten=['boven','onder','links','rechts'];
  const vrijPlek=(uit,kant,van,tot,zelf)=>uit.every(v=>v===zelf||v.kant!==kant||tot<v.van||van>v.tot);
  for(let n=0;n<aantal;n++){let best=null,bm=null;const lv=M.maakLevel(L),kand=[];
    L.uit.forEach((u,ui)=>{if(u.maat||u.k==='x')return;const lang=(u.kant==='boven'||u.kant==='onder')?w:h;
      for(const b of lv.blokken){if(b.k!==u.k)continue;const bw=M.breedte(b,u);
        for(let van=Math.max(0,u.van-1);van<=Math.min(lang-bw,u.van+1);van++){if(!vrijPlek(L.uit,u.kant,van,van+bw-1,u))continue;
          kand.push(N=>{Object.assign(N.uit[ui],{van,tot:van+bw-1,maat:true})})}}});
    if(grijs)for(const kant of kanten){const lang=(kant==='boven'||kant==='onder')?w:h;
      for(let bw=1;bw<=3;bw++)for(let van=0;van+bw<=lang;van++)if(vrijPlek(L.uit,kant,van,van+bw-1))kand.push(N=>{N.uit.push({kant,van,tot:van+bw-1,k:'x'})})}
    for(const f of kand){const N=JSON.parse(JSON.stringify(L));f(N);const nm=meet(N);if(!nm||nm.extra>max)continue;
      if(!bm||nm.min>bm.min||(nm.min===bm.min&&rnd()<.3)){best=N;bm=nm}}
    if(!best||bm.min<m.min)break;L=best;m=bm}
  m.effect=m.min-zonder;if(m.effect<(O.maatEffect||1))return telR('maatZinloos');if(!L.uit.some(u=>u.maat||u.k==='x'))return telR('maatZinloos');return{L,m}}
// Verfpotten erbij: steeds één steen kaal hout maken (of een verkeerde kleur geven) met een verfpot op een leeg vakje,
// en de keuze nemen die de meeste zetten kost. Opties: verf (aantal potten), hout (1 = kaal hout, anders verkeerde kleur mag ook).
function verfErbij(L,m,aantal){const max=(O.extraMax??99),zonder=m.min;L.verf=L.verf||[];
  for(let n=0;n<aantal;n++){let best=null,bm=null;const leeg=[];L.kaart.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='.'&&!L.verf.some(v=>v.x===x&&v.y===y))leeg.push([x,y])}));
    const deurKl=[...new Set(L.uit.map(u=>u.k).filter(k=>k!=='x'))],letters=Object.keys(L.k).filter(c=>L.k[c]!=='h');
    for(const[x,y]of leeg)for(const X of deurKl)for(const c of letters){if(L.k[c]===X)continue;
      for(const nk of O.hout===1?['h']:['h',...deurKl.filter(q=>q!==X&&q!==L.k[c])]){
        const N=JSON.parse(JSON.stringify(L));N.verf.push({x,y,k:X});N.k[c]=nk;const nm=meet(N);if(!nm||nm.extra>max)continue;
        if(!bm||nm.min>bm.min||(nm.min===bm.min&&rnd()<.3)){best=N;bm=nm}}}
    if(!best||bm.min<m.min)break;L=best;m=bm}
  m.effect=m.min-zonder;if(!L.verf.length||m.effect<(O.verfEffect||1))return telR('verfZinloos');return{L,m}}
function pogingVolExtra(){const kg=O.kauwgom,vg=O.volgorde,e=O.extraMin||0,ex=O.extraMax;O.kauwgom=0;O.volgorde=0;O.extraMin=Math.max(0,e-(O.maat?6:3));if(O.maat)O.extraMax=99;let L;if(O.verf){O.extraMin=Math.max(0,e-6);O.extraMax=99}
  try{L=pogingVol()}finally{O.kauwgom=kg;O.volgorde=vg;O.extraMin=e;O.extraMax=ex}
  if(!L)return null;delete L.plak;let m=meet(L);if(!m)return telR('meetNull');
  if(kg){const r=kauwgomErbij(L,m,kg);if(!r)return null;L=r.L;m=r.m}
  if(vg){const r=volgordeErbij(L,m,vg);if(!r)return null;L=r.L;m=r.m}
  if(O.verf){const r=verfErbij(L,m,O.verf);if(!r)return null;L=r.L;m=r.m;L.verfEffect=m.effect}
  if(O.maat){const r=maatErbij(L,m,O.maat,O.grijs);if(!r)return null;L=r.L;m=r.m;L.maatEffect=m.effect}
  if(m.extra<e)return telR('teMakkelijk'+m.extra);
  Object.assign(L,{min:m.min,extra:m.extra,staten:m.staten});return L}
function pogingVolKauwgom(){const kg=O.kauwgom,e=O.extraMin;O.kauwgom=0;O.extraMin=Math.max(0,e-3);let L;
  try{L=pogingVol()}finally{O.kauwgom=kg;O.extraMin=e}
  if(!L)return null;delete L.plak;const m=meet(L);if(!m)return telR('meetNull');
  const r=kauwgomErbij(L,m,kg);if(!r)return null;Object.assign(r.L,{min:r.m.min,extra:r.m.extra,staten:r.m.staten,kauwgomEffect:r.m.effect});return r.L}
function pogingKlim(){let L=null,m=null;const kg=O.kauwgom;O.kauwgom=0;
  try{
  for(let t=0;t<200&&!m;t++){const O2=O.extraMin,O3=O.extraMax;O.extraMin=0;O.extraMax=99;
    L=pogingVol();O.extraMin=O2;O.extraMax=O3;if(L){delete L.min;delete L.extra;delete L.staten;delete L.plak;m=meet(L)}}
  if(!m)return telR('geenStart');
  const kl=[...new Set(Object.values(L.k))],kanten=['boven','onder','links','rechts'];
  // met kauwgom erbij mag het level zonder kauwgom iets makkelijker zijn
  const doel=O.extraMin-(kg?2:0),max=(O.extraMax??99);
  for(let stap=0;stap<(O.stappen||300);stap++){const N=JSON.parse(JSON.stringify(L)),r=rnd(),letters=Object.keys(N.k);
    if(r<.45){const c=kies(letters);N.k[c]=kies(kl)}
    else{const u=kies(N.uit);if(rnd()<.3)u.kant=kies(kanten);const hor=u.kant==='boven'||u.kant==='onder',lang=hor?O.w:O.h;
      const len=Math.max(1,Math.min(u.tot-u.van+1+(rnd()<.5?-1:rnd()<.5?1:0),lang,3));u.van=Math.floor(rnd()*(lang-len+1));u.tot=u.van+len-1;
      if(N.uit.some(v=>v!==u&&v.kant===u.kant&&!(u.tot<v.van||u.van>v.tot)))continue}
    const nm=meet(N);if(!nm||nm.extra>max)continue;
    if(nm.extra>=m.extra){L=N;m=nm}
    if(m.extra>=doel&&rnd()<.1)break}
  if(m.extra<doel)return telR('klimTeLaag'+m.extra);
  if(kg){const r=kauwgomErbij(L,m,kg);if(!r)return null;L=r.L;m=r.m}
  Object.assign(L,{min:m.min,extra:m.extra,staten:m.staten});if(kg)L.kauwgomEffect=m.effect;return L
  }finally{O.kauwgom=kg}}
// Methode 'redding': één groot doelstuk (geel, letter A) moet eruit; de rest mag blijven liggen. Zwarte dozen hebben geen deur.
// Opties: doel (vorm, bv. "B32"), zwart (kans dat een steen een doos is), min/max (zetten), kauwgom.
function pogingRedding(){const{w,h}=O;const kaart=Array.from({length:h},()=>Array(w).fill(null)),k={};
  const dv=VORMEN[kies(O.doel.split(','))],dw=Math.max(...dv.map(c=>c[0]))+1,dh=Math.max(...dv.map(c=>c[1]))+1;
  const x0=Math.floor(rnd()*(w-dw+1)),y0=Math.floor(rnd()*(h-dh+1));dv.forEach(([a,b])=>kaart[y0+b][x0+a]='A');k.A=O.doelKleur||'g';
  // gaatjes in het doel (zoals in de B en de D) leeg laten: een steentje daarin kan nooit meer weg
  {const vol=new Set(dv.map(c=>c+'')),buiten=new Set(),rij=[];
    for(let y=-1;y<=dh;y++)for(let x=-1;x<=dw;x++)if(x<0||y<0||x>=dw||y>=dh){buiten.add(x+','+y);rij.push([x,y])}
    while(rij.length){const[x,y]=rij.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,s2=X+','+Y;
      if(X>=0&&Y>=0&&X<dw&&Y<dh&&!vol.has(s2)&&!buiten.has(s2)){buiten.add(s2);rij.push([X,Y])}}}
    for(let y=0;y<dh;y++)for(let x=0;x<dw;x++)if(!vol.has(x+','+y)&&!buiten.has(x+','+y))kaart[y0+y][x0+x]='.'}
  for(let n=0;n<(O.leeg||0);n++){const X=Math.floor(rnd()*w),Y=Math.floor(rnd()*h);if(!kaart[Y][X])kaart[Y][X]='.'}
  const kleuren=KL.filter(c=>c!=='g'&&c!=='k').sort(()=>rnd()-.5).slice(0,O.kleuren),vormen=O.vormen.split(',');let n=1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(kaart[y][x])continue;
    let v=null;for(let t=0;t<12&&!v;t++){const c=VORMEN[kies(vormen)],a=c.slice().sort((p,q)=>p[1]-q[1]||p[0]-q[0])[0];
      const ok=c.every(([cx,cy])=>{const X=x+cx-a[0],Y=y+cy-a[1];return X>=0&&Y>=0&&X<w&&Y<h&&!kaart[Y][X]});if(ok)v=c.map(([cx,cy])=>[x+cx-a[0],y+cy-a[1]])}
    if(!v)v=[[x,y]];const L=LETTERS[n++];if(!L)return telR('teVeel');v.forEach(([X,Y])=>kaart[Y][X]=L);k[L]=rnd()<(O.zwart||0)?'k':kies(kleuren)}
  const L0={kaart:kaart.map(r=>r.join('')),k,uit:[]},lv0=M.maakLevel(L0),bezet={boven:[],onder:[],links:[],rechts:[]},uit=[];
  const metDeur=[k.A,...new Set(Object.values(k).filter(c=>c!==k.A&&c!=='k'))];
  for(const kl of metDeur){let gelukt=false;
    for(let t=0;t<80&&!gelukt;t++){const kant=kies(['boven','onder','links','rechts']),hor=kant==='boven'||kant==='onder',lang=hor?w:h;
      const nodig=Math.max(...lv0.blokken.filter(b=>b.k===kl).map(b=>Math.max(...b.cellen.map(c=>c[hor?0:1]))+1));if(nodig>lang)continue;
      const len=Math.min(lang,nodig+(kl===k.A?0:Math.floor(rnd()*2))),van=Math.floor(rnd()*(lang-len+1));
      if(bezet[kant].some(([a,b])=>!(van+len-1<a||van>b)))continue;bezet[kant].push([van,van+len-1]);uit.push({kant,van,tot:van+len-1,k:kl});gelukt=true}
    if(!gelukt)return telR('uitgangen')}
  let L={kaart:L0.kaart,k,uit,doel:'A'};const lv=M.maakLevel(L),p=lv.blokken.map(b=>[b.x,b.y]),g=M.rooster(lv,p),d=lv.doel;
  if(M.bereik(lv,g,d,p[d][0],p[d][1]).some(([x,y])=>M.uitgang(lv,g,d,x,y)))return telR('doelMeteenWeg');
  const r=M.los(lv,O.maxStaten);if(r.zetten==null)return telR(r.teGroot?'teGroot':'onoplosbaar');
  if(r.zetten<(O.min||1)||r.zetten>(O.max||99))return telR('zetten'+r.zetten);
  let m={min:r.zetten,extra:r.zetten,staten:r.staten};
  if(O.kauwgom){const kk=kauwgomErbij(L,m,O.kauwgom);if(!kk)return null;L=kk.L;m=kk.m;if(m.min>(O.max||99)+3)return telR('teVeelMetKauwgom')}
  Object.assign(L,{min:m.min,extra:0,staten:m.staten});return L}
const toon=l=>{console.error(l.min+' zetten (extra '+l.extra+'), '+l.staten+' staten, uitgangen: '+l.uit.map(u=>u.kant+' '+u.van+'-'+u.tot+' '+u.k+(u.maat?'(maat)':'')).join(', '));
  console.error(l.kaart.map(r=>'   '+r+'   '+[...r].map(c=>c=='.'?'.':l.k[c]).join('')).join('\n')+(l.plak?'\n   kauwgom: '+JSON.stringify(l.plak):'')+(l.doel?'\n   doel: '+l.doel:'')+(l.volg?'\n   volgorde: '+JSON.stringify(l.volg):'')+(l.verf?'\n   verf: '+JSON.stringify(l.verf):''))};
const uit=[];for(let t=0;t<O.pogingen&&uit.length<O.aantal;t++){const L=O.methode==='redding'?pogingRedding():O.methode==='klim'?pogingKlim():O.methode==='vol'?(O.volgorde||O.maat||O.verf?pogingVolExtra():O.kauwgom?pogingVolKauwgom():pogingVol()):poging();
  if(L&&!uit.some(u=>u.kaart.join()===L.kaart.join())){uit.push(L);toon(L);require('fs').writeFileSync(O.uitvoer||'/dev/null',JSON.stringify(uit))}}
console.error('afgekeurd:',JSON.stringify(reden));console.log(JSON.stringify(uit));
