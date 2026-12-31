// Bingo op de familie-pagina als de quiz dicht is. Elke telefoon een eigen kaart, bewaard in localStorage 'bingo2026'.
const B_AVOND=['Iemand zegt "wat gaat het jaar toch snel"','Poedersuiker op een zwarte trui','Iemand valt in slaap op de bank','"Nog één oliebol dan"','De hond is bang','Er valt een glas om','Iemand zingt vals mee','"Vroeger was het vuurwerk mooier"','Goede voornemens die niemand gelooft','Iemand is zijn telefoon kwijt','Het over het weer hebben','Rij voor de wc','Iemand noemt AI','De bubbels zijn te vroeg open','"Dit is mijn laatste biertje"','Opa of oma wint','Discussie over de quiz','Ongevraagd advies','Verkeerd afgeteld','Iemand kust de verkeerde','Appje: gelukkig nieuwjaar!','Iemand plast buiten','Kaarsvet op tafel','Flappie komt voorbij','De oliebollen zijn op','Iemand gaat "even uitbuiken"','Polonaise','Sterretje bijna in het haar'];
let BI={};try{BI=JSON.parse(localStorage.getItem('bingo2026')||'{}')||{}}catch(e){}
const bBewaar=()=>{try{localStorage.setItem('bingo2026',JSON.stringify(BI))}catch(e){}};
function bNieuw(soort){
  if(soort==='g'){const K=[0,1,2,3,4].map(k=>hussel(Array.from({length:15},(_,i)=>k*15+i+1)).slice(0,5).sort((a,b)=>a-b));
    BI[soort]={k:Array.from({length:25},(_,i)=>i===12?'★':K[i%5][i/5|0]),aan:[12]}}
  else BI[soort]={k:hussel(B_AVOND).slice(0,16),aan:[]};
  bBewaar();
}
function bRijen(n){const r=[...Array(n).keys()];return [...r.map(y=>r.map(x=>y*n+x)),...r.map(x=>r.map(y=>y*n+x)),r.map(i=>i*n+i),r.map(i=>i*n+n-1-i)]}
function bingo(){
  const so=BI.nu||'a';if(!BI[so])bNieuw(so);const n=so==='g'?5:4,K=BI[so],T=BI.trek||[];
  const vol=bRijen(n).filter(r=>r.every(i=>K.aan.includes(i))),rood=new Set(vol.flat()),y=scrollY;
  zet(`<h1>${vol.length?'BINGO!':'Oudejaars<br><b>bingo</b>'}</h1><p style="margin-top:12px" role="status">${vol.length?'Roep het hard, en laat je kaart zien.':so==='g'?'Tik het getal aan als het getrokken is.':'Gebeurt het vanavond? Tik het aan. Vier op een rij is bingo.'}</p>
  <div class="navr" style="margin-top:14px"><button class="hoofd ${so==='a'?'':'dof'}" data-s="a" aria-pressed="${so==='a'}">Vanavond</button><button class="hoofd ${so==='g'?'':'dof'}" data-s="g" aria-pressed="${so==='g'}">Getallen</button></div>
  <div class="bingo ${so}" lang="nl" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${K.k.map((t,i)=>`<button data-i="${i}" aria-pressed="${K.aan.includes(i)}" class="${rood.has(i)?'rij':K.aan.includes(i)?'aan':''}">${esc(t)}</button>`).join('')}</div>
  ${so==='g'?`<h2>Getallen trekken</h2><p>Eén telefoon trekt en roept, de rest speelt.</p>${T.length?`<div class="antgetal groot" style="font-size:80px;text-align:center">${T[T.length-1]}</div><p>Al geweest: ${T.slice().sort((a,b)=>a-b).join(', ')}</p>`:''}<button class="hoofd" id="trek" ${T.length>74?'disabled':''}>Trek een getal</button>${T.length?'<button class="stil" id="leeg">Trekking opnieuw beginnen</button>':''}`:''}
  <button class="stil" id="bn">Nieuwe kaart</button>`);
  scrollTo(0,y);
  app.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{BI.nu=b.dataset.s;bBewaar();bingo()});
  app.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(so==='g'&&i===12)return;K.aan=K.aan.includes(i)?K.aan.filter(x=>x!==i):[...K.aan,i];bBewaar();bingo()});
  $('#bn').onclick=()=>{if(K.aan.length<=(so==='g'?1:0)||confirm('Deze kaart weggooien?')){bNieuw(so);bingo()}};
  if($('#trek'))$('#trek').onclick=()=>{BI.trek=[...T,hussel(Array.from({length:75},(_,i)=>i+1).filter(x=>!T.includes(x)))[0]];bBewaar();bingo()};
  if($('#leeg'))$('#leeg').onclick=()=>{if(confirm('Alle getrokken getallen wissen?')){BI.trek=[];bBewaar();bingo()}};
}
