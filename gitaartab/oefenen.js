// Toonladders en arpeggio's om te oefenen: maakt er een "nummer" van dat het speelscherm gewoon kan afspelen. Uitleg: uitleg/gitaartab.md
const Oefen=(()=>{
 // t = tonen (halve stappen boven de grondtoon), g = trap van elke toon (voor de notennaam), mol = mineurachtig, E / A = de schuifbare vorm vanaf de dikke E-snaar / A-snaar:
 // per snaar 'vakje+vinger' ten opzichte van de grondtoon (I wijs, M middel, R ring, P pink)
 const SOORT={
  pm:{naam:'mineur pentatonisch',t:[0,3,5,7,10],g:[0,2,3,4,6],mol:1,ak:[0,3,7],E:'0I 3P|0I 2R|0I 2R|0I 2R|0I 3P|0I 3P',A:'|0I 3P|0I 2R|0I 2R|1M 3P|0I 3P'},
  bl:{naam:'blues',t:[0,3,5,6,7,10],g:[0,2,3,4,4,6],mol:1,ak:[0,7],E:'0I 3P|0I 1M 2R|0I 2R|0I 2R 3P|0I 3P|0I 3P',A:'|0I 3P|0I 1M 2R|0I 2R||'},
  pj:{naam:'majeur pentatonisch',t:[0,2,4,7,9],g:[0,1,2,4,5],ak:[0,4,7],E:'0M 2P|-1I 2P|-1I 2P|-1I 1R|0M 2P|0M 2P',A:'|0M 2P|-1I 2P|-1I 2P|0M 2P|0M 2P'},
  mj:{naam:'majeur',t:[0,2,4,5,7,9,11],g:[0,1,2,3,4,5,6],ak:[0,4,7],E:'0M 2P|-1I 0M 2P|-1I 1R 2P|-1I 1R 2P|0M 2P|-1I 0M',A:'|0M 2P|-1I 0M 2P|-1I 1R 2P|0I 2R 3P|0I 2R'},
  mi:{naam:'mineur',t:[0,2,3,5,7,8,10],g:[0,1,2,3,4,5,6],mol:1,ak:[0,3,7],E:'0I 2R 3P|0I 2R 3P|0I 2R|-1I 0M 2P|0I 1M 3P|0I',A:'|0I 2R 3P|0I 2R 3P|0I 2R|0I 1M 3P|0I 1M 3P'},
  aj:{naam:'majeur',arp:'',t:[0,4,7],g:[0,2,4],ak:[0,4,7],E:'0M|-1I 2P|2R|1M|0I|0I',A:'|0M|-1I 2R|2R|2P|0I'},
  am:{naam:'mineur',arp:'m',t:[0,3,7],g:[0,2,4],mol:1,ak:[0,3,7],E:'0I 3P|2R|2R|0I|0I|0I',A:'|0I 3P|2R|2R|1M|0I'},
  a7:{naam:'septiem',arp:'7',t:[0,4,7,10],g:[0,2,4,6],ak:[0,4,7,10],E:'0M|-1I 2P|0M 2P|1R|0I 3P|0I',A:'|0M|-1I 2P|0M 2P|2R|0I 3P'},
  m7:{naam:'mineur septiem',arp:'m7',t:[0,3,7,10],g:[0,2,4,6],mol:1,ak:[0,3,7,10],E:'0I 3P|2R|0I 2R|0I|0I 3P|0I',A:'|0I 3P|2R|0I 2R|1M|0I 3P'},
  j7:{naam:'majeur septiem',arp:'maj7',t:[0,4,7,11],g:[0,2,4,6],ak:[0,4,7,11],E:'0M|-1I 2P|1R 2P|1R|0M|-1I 0M',A:'|0M|-1I 2P|1R 2P|2P|0M'}};
 const STEM=[40,45,50,55,59,64],LET='CDEFGAB',WIT=[0,2,4,5,7,9,11],DUR=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],MOL=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
 const PLEK={laag:'Laag op de hals',E:'Vanaf de dikke E-snaar',A:'Vanaf de A-snaar'},VOLG={op:'Op en neer',drie:'In groepjes van drie',omhoog:'Alleen omhoog',jam:'Jammen: speel zelf wat je wilt'};
 const grond=(s,r)=>(SOORT[s].mol?MOL:DUR)[r],naam=q=>grond(q.s,q.r)+(SOORT[q.s].arp!=null?SOORT[q.s].arp+' arpeggio':' '+SOORT[q.s].naam);
 const tonen=q=>{const S=SOORT[q.s],w=grond(q.s,q.r),l=LET.indexOf(w[0]);return S.t.map((t,i)=>{const k=(l+S.g[i])%7,h=(q.r+t)%12,v=((h-WIT[k]+18)%12)-6;return Math.abs(v)>1?DUR[h]:LET[k]+(v>0?'#':v<0?'b':'')})};
 // de noten van laag naar hoog: {s: snaar, f: vakje, v: vinger, g: is grondtoon}
 function vorm(q){const S=SOORT[q.s],uit=[];
  if(q.p=='laag'){let m=40+(q.r+8)%12;const in_=x=>S.t.includes(((x-q.r)%12+12)%12);for(let x=m;x<=67;x++)if(in_(x)){let s=5;while(STEM[s]>x)s--;const f=x-STEM[s];uit.push({s,f,v:'OIMRP'[f],g:x%12==q.r})}return uit}
  const k=q.p=='A'?1:0,laag=(q.r-STEM[k]%12+12)%12,f0=laag||12;
  S[q.p].split('|').forEach((d,s)=>d&&d.split(' ').forEach(w=>{const f=f0+parseInt(w);uit.push({s,f,v:f?w.at(-1):'O',g:(STEM[s]+f)%12==q.r})}));return uit}
 function rij(q){const l=vorm(q),i=[...l.keys()],drie=i.slice(0,-2).flatMap(k=>[k,k+1,k+2]),terug=i.slice(2).reverse().flatMap(k=>[k,k-1,k-2]);
  return(q.v=='drie'?[...drie,...terug.slice(terug[0]==drie.at(-1)?1:0)]:q.v=='omhoog'?i:[...i,...i.slice(0,-1).reverse()]).map(k=>l[k])}
 // jammen: een eenvoudig schema in deze toonsoort; per maat [halve stappen boven de grondtoon, soort]. Eén ladder past bij het hele schema.
 const schema=q=>(q.s=='bl'?[0,0,0,0,5,5,0,0,7,5,0,7].map(x=>[x,'7',[0,4,7,10]]):SOORT[q.s].mol?[0,0,8,8,3,3,10,10].map(x=>x?[x,'',[0,4,7]]:[0,'m',[0,3,7]]):[0,0,7,7,9,9,5,5].map(x=>x==9?[x,'m',[0,3,7]]:[x,'',[0,4,7]])).map(([x,w,t])=>({r:(q.r+x)%12,naam:(x?DUR[(q.r+x)%12]:grond(q.s,q.r))+w,t}));
 // hetzelfde als wat MidiStijl.lees teruggeeft, met de tab erbij
 function maak(q){const jam=q.v=='jam'&&schema(q),r=jam?[]:rij(q),d=1/q.n,M=4,maten=jam?jam.length:Math.ceil(r.length*d/M),T=.75,S=SOORT[q.s],noot=(b,l,m,v)=>[b*T,l*T,m,v,b,l],E=maten*M;
  const ik=r.map((x,i)=>({b:i*d,l:i==r.length-1?Math.max(d,Math.min(4,E-i*d)):d,...x})),B=[],A=[],dr=[];
  for(let b=0;b<E;b++){const c=jam?jam[b/M|0]:{r:q.r,t:S.ak},bas=28+(c.r+8)%12,ak=48+(c.r>6?c.r-12:c.r);dr.push(noot(b,.25,42,.5));if(b%4==0||b%4==2)dr.push(noot(b,.25,36,.5));else dr.push(noot(b,.25,38,.35));if(b%2==0)B.push(noot(b,1.8,bas,.6));if(b%4==0)for(const t of c.t)A.push(noot(b,3.6,ak+t,.35))}
  return{duur:E*T,tel:T,maat:M,sporen:[{naam:'Oefening',oef:1,ins:'overdriven_guitar',vol:.5,drum:false,stem:STEM,hoog:90,jam:jam&&jam.map((c,i)=>jam[i-1]&&jam[i-1].naam==c.naam?'':c.naam),noten:ik.map(x=>noot(x.b,x.l,STEM[x.s]+x.f,.85)),blad:ik.map(x=>[0,0,STEM[x.s]+x.f,0,x.b,x.l,x.s,x.f,0,STEM,x.v])},
   {naam:'Bas',ins:'electric_bass_pick',vol:.6,drum:false,hoog:36,noten:B},{naam:'Akkoord',ins:'acoustic_guitar_nylon',vol:.4,drum:false,hoog:55,noten:A},{naam:'',drum:true,noten:dr,hoog:0}]}}
 // de hals met de hele vorm: kleur en letter = vinger, witte rand = grondtoon
 function hals(q){const l=vorm(q),fs=l.map(x=>x.f).filter(f=>f),van=Math.max(1,Math.min(...fs)),tot=Math.max(van+3,...fs),open=l.some(x=>!x.f)||van==1,B=70,H=26,X=34,br=X+(tot-van+1)*B+14,Y=s=>18+(5-s)*H;
  let u=`<svg viewBox="0 0 ${br} ${18+5*H+34}" style="width:100%;max-width:${br*1.15}px" role="img" aria-label="Vorm op de hals">`;for(let s=0;s<6;s++)u+=`<path d="M${X} ${Y(s)}H${br-14}" stroke="var(--dof)" stroke-width="${1+(5-s)*.35}"/><text x="2" y="${Y(s)+4}" font-size="12" fill="var(--dof)">${'EADGBe'[s]}</text>`;
  for(let f=van;f<=tot+1;f++)u+=`<path d="M${X+(f-van)*B} 18V${18+5*H}" stroke="var(--inkt)" stroke-width="${f==1&&open?5:1.2}"/>`;for(let f=van;f<=tot;f++)u+=`<text x="${X+(f-van+.5)*B}" y="${18+5*H+28}" text-anchor="middle" font-size="13" fill="var(--dof)">${f}</text>`;
  for(const x of l){const cx=x.f?X+(x.f-van+.5)*B:X-10,c=x.v=='O'?'var(--papier)':`var(--${x.v})`;u+=`<circle cx="${cx}" cy="${Y(x.s)}" r="${x.f?11:8}" fill="${c}" stroke="var(--inkt)" stroke-width="${x.g?3:x.f?0:1}"/><text x="${cx}" y="${Y(x.s)+4.5}" text-anchor="middle" font-size="${x.f?12:10}" font-weight="800" fill="${x.f?'#fff':'var(--inkt)'}">${x.f?x.v:0}</text>`}
  return u+'</svg>'}
 const STD={s:'pm',r:9,p:'E',v:'op',n:1};function lees(){let q={};try{q=JSON.parse(localStorage.getItem('gitaartab_oef'))||{}}catch(e){}q={...STD,...q};return SOORT[q.s]&&PLEK[q.p]&&VOLG[q.v]&&q.r>=0&&q.r<12&&(q.n==1||q.n==2)?q:{...STD}}
 const bewaar=q=>{try{localStorage.setItem('gitaartab_oef',JSON.stringify(q))}catch(e){}};
 // akkoord van een nummer -> arpeggio
 const akkoord=a=>{const m=/^([A-G])([#b]?)(maj7|m7|7|m)?$/.exec(a);return m&&{s:{'':'aj',m:'am',7:'a7',m7:'m7',maj7:'j7'}[m[3]||''],r:(WIT[LET.indexOf(m[1])]+(m[2]=='#'?1:m[2]=='b'?11:0))%12}};
 return{schema,SOORT,PLEK,VOLG,STEM,naam,grond,tonen,vorm,rij,maak,hals,lees,bewaar,akkoord}})();
