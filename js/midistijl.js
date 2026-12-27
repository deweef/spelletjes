// MIDI lezen en in een andere stijl zetten (27 dec, Break the Wall). Gebruikt samen met js/muziek.js (Muziek.speelMidi). Uitleg: uitleg/breakthewall.md
//   const d = MidiStijl.lees(uint8array)            .mid -> { duur, tel (sec), maat (3|4), sporen: [{ naam, drum, ins, vol, hoog, noten: [[start, duur, midi, sterkte, tel, tellen]] }] }
//   MidiStijl.omzetten(d, 'jazz' | 'metal' | 'reggae', { tel, start, rondes, tellen })   tel/start alleen nodig bij de klank/liedjes/*.json (die kennen geen tellen)
const MidiStijl=(()=>{
// General MIDI-instrument -> [ons instrument, volume]
function gm(p){const P='acoustic_grand_piano',S='string_ensemble_1',g='acoustic_guitar_nylon';
 return p<8?[P,.34]:p<16?['glockenspiel',.2]:p<24?['accordion',.22]:p<28?[g,.34]:p==28?[g,.3]:p==29?['overdriven_guitar',.17]:p<32?['distortion_guitar',.15]:p==32?['acoustic_bass',.46]:p<40?['electric_bass_pick',.42]:p<42?['violin',.26]:p<44?['cello',.3]:p<56?[S,.2]:p==58?['tuba',.36]:p<80?['clarinet',.24]:p<88?['overdriven_guitar',.13]:p<104?[S,.17]:p<112?[g,.3]:null}
function lees(b){ // Uint8Array -> { duur, sporen } voor Muziek.speelMidi; per kanaal en instrument een spoor
 const u32=i=>b[i]*16777216+(b[i+1]<<16)+(b[i+2]<<8)+b[i+3],u16=i=>b[i]<<8|b[i+1];if(b.length<22||u32(0)!=0x4d546864)throw Error('geen midi');
 const div=u16(12);if(div&0x8000)throw Error('tijdcode');let i=8+u32(4);const ev=[],namen={};let volg=0,maat=0;
 while(i+8<=b.length){const mtrk=u32(i)==0x4d54726b,eind=Math.min(b.length,i+8+u32(i+4));let j=i+8;i=eind;if(!mtrk)continue;let tik=0,run=0,naam='';
  const vlq=()=>{let v=0,c;do{c=b[j++];v=v*128+(c&127)}while(c&128&&j<eind);return v};
  while(j<eind){tik+=vlq();let st=b[j];if(st==0xff){const ty=b[j+1];j+=2;const l=vlq();if(ty==0x51&&l==3)ev.push([tik,volg++,'t',b[j]<<16|b[j+1]<<8|b[j+2]]);if(ty==3&&!naam)naam=String.fromCharCode(...b.subarray(j,Math.min(j+l,j+60)));if(ty==0x58&&!maat)maat=b[j]*4/(1<<b[j+1]);j+=l;continue}
   if(st==0xf0||st==0xf7){j++;const l=vlq();j+=l;continue}
   if(st&128){run=st;j++}if(!run)throw Error('kapot');const ty=run>>4,k=run&15,x1=b[j++];let x2=0;if(ty!=12&&ty!=13)x2=b[j++];
   if(ty==9&&naam)namen[k]=naam;if(ty==9||ty==8)ev.push([tik,volg++,ty==9&&x2?'aan':'uit',k,x1,x2]);else if(ty==12)ev.push([tik,volg++,'p',k,x1]);else if(ty==11&&(x1==7||x1==11))ev.push([tik,volg++,'v',k,x1,x2])}}
 ev.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
 let t=0,vt=0,us=500000;const prog=Array(16).fill(0),vol=Array(16).fill(1),expr=Array(16).fill(1),open={},sp={};let n=0,eerste=1e9,duur=0;
 for(const e of ev){t+=(e[0]-vt)*us/div/1e6;vt=e[0];const k=e[3];
  if(e[2]=='t')us=e[3];else if(e[2]=='p')prog[k]=e[4];else if(e[2]=='v'){if(e[4]==7)vol[k]=Math.min(1.25,e[5]/100);else expr[k]=e[5]/127}
  else{const key=k*128+e[4],o=open[key];if(o){o[1]=Math.max(.04,t-o[0]);o[5]=e[0]/div-o[4];duur=Math.max(duur,t);delete open[key]}
   if(e[2]=='aan'){const drum=k==9,ins=drum?null:gm(prog[k]);if(!drum&&!ins)continue;const id=drum?'d':k+'/'+ins[0];const s=sp[id]=sp[id]||{drum,naam:namen[k]||'',noten:[],som:0,ins:drum?undefined:ins[0],vol:drum?0:ins[1]};
    let m=e[4];if(drum){if(m==37||m==39||m==48||m==50||m==47)m=38;else if(m==41||m==43||m==45)m=36}
    const a=[t,.25,m,Math.max(.02,Math.min(1,e[5]/127*vol[k]*expr[k])),e[0]/div,.25];s.noten.push(a);s.som+=m;open[key]=a;eerste=Math.min(eerste,t);if(++n>60000)throw Error('te groot')}}}
 if(!n)throw Error('geen noten');const sporen=Object.values(sp);for(const s of sporen){s.hoog=s.som/s.noten.length;delete s.som;for(const a of s.noten){a[0]-=eerste;duur=Math.max(duur,a[0]+a[1]+eerste)}}
 return{duur:duur-eerste+.3,sporen,tel:sporen.length&&vt?t/(vt/div):.5,maat:maat==3||maat==6?3:4}}

// ---------- omzetten ----------
// 1. alles in tellen, 2. de melodie zoeken, 3. per twee tellen het akkoord raden, 4. daaromheen een nieuwe begeleiding schrijven
function omzetten(d,stijl,o={}){
 const maat=d.maat||4,trager=(o.tel||d.tel||.5)>.62&&maat==4?2:1,tel=(o.tel||d.tel||.5)/trager,start=o.start||0; // langzaam genoteerd (zoals ragtime in zestienden): reken in halve tellen
 const tl=o.tellen; // tellen = lijst met het tijdstip van elke tel, voor stukken die versnellen
 const naarTel=t=>{if(!tl)return(t-start)/tel;let i=0,j=tl.length-1;while(i<j-1){const k=(i+j)>>1;if(tl[k]<=t)i=k;else j=k}return i+(t-tl[i])/(tl[j]-tl[i]||tel)};
 const sp=d.sporen.filter(s=>!s.drum&&s.noten.length).map(s=>({s,n:s.noten.map(a=>a[4]===undefined?{b:naarTel(a[0]),d:naarTel(a[0]+a[1])-naarTel(a[0]),m:a[2]}:{b:a[4]*trager,d:a[5]*trager,m:a[2]}).sort((p,q)=>p.b-q.b||q.m-p.m)}));
 if(!sp.length)return d;
 for(const x of sp){const g=x.n.length,samen=x.n.filter((a,i)=>i&&Math.abs(a.b-x.n[i-1].b)<.03).length/g,hoog=x.n.reduce((q,a)=>q+a.m,0)/g;x.hoog=hoog;
  x.punt=Math.min(g,200)/200*2-samen*2.5-Math.abs(hoog-70)/12+(/vocal|voice|vox|zang|sing|melod/i.test(x.s.naam||'')?5:/lead|solo/i.test(x.s.naam||'')?2:0)-(hoog<52?4:0)}
 sp.sort((p,q)=>q.punt-p.punt);
 const q4=v=>Math.round(v*4)/4;
 const lijn=x=>{const u=[];for(const a of x.n){const b=q4(a.b),v=u[u.length-1];if(v&&v.b==b)continue;if(v&&v.b+v.d>b)v.d=b-v.b;u.push({b,d:Math.max(.25,q4(a.d)),m:a.m})}return u};
 let mel=lijn(sp[0]);
 for(const x of sp.slice(1,4)){if(x.hoog<52)continue;const vrij=a=>!mel.some(m=>m.b<a.b+3&&m.b+m.d>a.b-3);const erbij=lijn(x).filter(vrij);mel=mel.concat(erbij).sort((p,q)=>p.b-q.b)} // stil stuk (intro, solo): een ander spoor neemt het over
 let begin=Math.min(...sp.map(x=>x.n[0].b)),eind=Math.max(...sp.map(x=>Math.max(...x.n.map(a=>a.b+a.d))));begin=Math.floor(begin/maat)*maat;eind=Math.ceil((eind-.3)/maat)*maat;
 // akkoorden
 const stap=maat==3?3:2,akk=[];
 for(let b=begin;b<eind;b+=stap){const w=Array(12).fill(0);let laag=null;
  for(const x of sp)for(const a of x.n){const l=Math.min(a.b+a.d,b+stap)-Math.max(a.b,b);if(l<=.05)continue;w[a.m%12]+=l*(a.m<52?1.6:1);if(a.m<56&&(laag===null||a.m<laag))laag=a.m}
  let best=null,bs=.01;const som=w.reduce((p,q)=>p+q,0);if(som)for(let r=0;r<12;r++)for(const[soort,ts]of[['groot',[0,4,7]],['klein',[0,3,7]],['zeven',[0,4,7,10]]]){let sc=0;for(let i=0;i<12;i++)sc+=ts.includes((i-r+12)%12)?w[i]:-w[i]*.55;sc+=w[r]*.35;if(soort=='zeven')sc-=som*.12;if(laag!==null&&laag%12==r)sc+=som*.3;if(sc>bs){bs=sc;best={r,ts,soort}}}
  akk.push(best||akk[akk.length-1]||null)}
 for(let i=akk.length-1;i>=0;i--)if(!akk[i])akk[i]=akk[i+1]||{r:0,ts:[0,4,7],soort:'groot'};
 const bij=b=>akk[Math.max(0,Math.min(akk.length-1,Math.floor((b-begin)/stap)))];
 const klem=(v,a,b)=>v<a?a:v>b?b:v,gem=mel.reduce((q,a)=>q+a.m,0)/(mel.length||1);
 const naast=(m,b,diep)=>{const a=bij(b);for(let k=m-diep;k>m-diep-12;k--)if(a.ts.includes((k-a.r+120)%12))return k;return m-12}; // akkoordtoon onder de melodie
 const tussen=(pc,lo)=>lo+((pc-lo)%12+12)%12;
 const L=eind-begin,rondes=o.rondes||(L*tel<60?2:1),uit={};const zet=(k,b,du,m,v)=>uit[k].push([b,du,m,v]);
 let spb,sporen;
 if(stijl=='jazz'){ // kroegpiano: links hoempa (stride), rechts de melodie met gaten opgevuld met gebroken akkoorden
  spb=klem(tel/1.3,.34,.5);uit.r=[];uit.l=[];
  for(let q=0;q<rondes;q++){const T=q*L-begin,op=q?2:0; // tweede ronde een toon hoger
   let schuif=12*Math.round((74-gem)/12)+op;
   for(let b=begin;b<eind;b++){const a=bij(b),i=(b-begin)%maat,r=tussen(a.r+op,34);
    if(i==0||(maat==4&&i==2)){const n=i==2&&bij(b-2)==a?r+7-(r>41?12:0):r;const w=i==2&&a.r==bij(b-1).r?tussen(a.r+7+op,31):r;zet('l',b+T,.9,w,.78);zet('l',b+T,.9,w+12,.6)}
    else for(const t of a.ts.length>3?a.ts.slice(1):a.ts)zet('l',b+T,.42,tussen(a.r+t+op,53),.5)}
   mel.forEach((n,i)=>{const m=n.m+schuif,vol=mel[i+1],lang=Math.min(vol?vol.b-n.b:maat,Math.max(n.d,vol&&vol.b-n.b<=2?vol.b-n.b:n.d),8),hele=Math.abs(n.b-Math.round(n.b))<.01,t=n.b+T;
    const boven=(b,k)=>naast(n.m,b,k)+schuif;
    if(lang>=2){ // cakewalk: kort-lang-kort, daarna een loopje
     zet('r',t,.45,m,.95);zet('r',t,.45,m-12,.7);zet('r',t+.5,.9,boven(n.b+.5,3),.68);zet('r',t+1.5,.45,m,.85);
     for(let k=2;k<lang-.4;k+=.5)zet('r',t+k,.45,k%2==0?boven(n.b+k,3):k%2==.5?boven(n.b+k,6):k%2==1?boven(n.b+k,3):m,.66)}
    else if(lang>=1){zet('r',t,.45,m,.95);if(hele)zet('r',t,.45,boven(n.b,3),.66);zet('r',t+.5,Math.min(.45,lang-.5),lang>1?m:boven(n.b+.5,3),.66)}
    else{zet('r',t,lang*.92,m,hele?.95:.82);if(hele)zet('r',t,lang*.92,q?m-12:boven(n.b,3),.62)}})}
  const P='acoustic_grand_piano';sporen=[{naam:'rechts',ins:P,vol:.36,noten:uit.r},{naam:'links',ins:P,vol:.3,noten:uit.l}];
 }else if(stijl=='reggae'){ // slome tel, akkoord op de nahakken, basdrum pas op de derde tel (one drop), zangerige bas, melodie op de melodica (accordeon)
  spb=klem(tel*1.35,.42,.54);uit.m=[];uit.a=[];uit.o=[];uit.b=[];uit.d=[];const zw=.62; // zw = luie achtsten
  for(let q=0;q<rondes;q++){const T=q*L-begin,schuif=12*Math.round((72-gem)/12);
   for(let b=begin;b<eind;b++){const a=bij(b),n=b-begin,i=n%4,t=b+T,r=tussen(a.r,31),ak=a.ts.map(x=>tussen(a.r+x,57)),bar=Math.floor(n/4);
    if(i%2){for(const m of ak){zet('a',t,.2,m,.9);zet('o',t,.16,m,.7)}if(bar%4==3&&i==3)for(const[e,v]of[[.5,.4],[1,.22],[1.5,.12]])for(const m of ak)zet('a',t+e,.12,m,v)} // echo
    zet('o',t+zw,.14,ak[1],.4);
    const vijf=r+7>45?r-5:r+7,drie=r+a.ts[1];
    if(i==0)zet('b',t,.85,r,1);else if(i==1)zet('b',t+zw,.3,vijf,.8);else if(i==2){zet('b',t,.55,r,.95);zet('b',t+zw,.3,drie,.8)}else zet('b',t+zw,.3,bar%2?vijf:r,.75);
    if(i==2){zet('d',t,.1,36,1);zet('d',t,.1,38,.55)}zet('d',t,.05,42,i%2?.8:.5);zet('d',t+zw,.05,42,.4);
    if(n==0||bar%8==7&&i==3)for(const[e,v]of[[0,.7],[.25,.5],[.5,.75],[.75,.9]])zet('d',t+e,.1,38,v)}
   for(const n of mel){const heel=Math.floor(n.b),f=n.b-heel,plek=heel+(f==.5?zw:f>.5?.82:f),vo=n.b+n.d;zet('m',plek+T,Math.max(.2,Math.min(n.d,4)*.86),n.m+schuif,.9);if(n.d>=1.5)zet('m',plek+T+.06,Math.min(n.d,4)*.8,naast(n.m,n.b,3)+schuif,.5)}}
  sporen=[{naam:'melodica',ins:'accordion',vol:.24,noten:uit.m},{naam:'gitaar',ins:'acoustic_guitar_nylon',vol:.3,noten:uit.a},{naam:'orgeltje',ins:'acoustic_grand_piano',vol:.15,noten:uit.o},{naam:'bas',ins:'electric_bass_pick',vol:.55,noten:uit.b},{naam:'drums',drum:true,noten:uit.d}];
 }else{ // metal: hakkende gitaren op de grondtoon, bas mee, dubbele basdrum, melodie als gitaarsolo
  spb=klem(tel/1.08,.3,.5);uit.g=[];uit.b=[];uit.s=[];uit.d=[];
  for(let q=0;q<rondes;q++){const T=q*L-begin,schuif=12*Math.round((71-gem)/12);
   for(let b=begin;b<eind;b++){const a=bij(b),i=(b-begin)%maat,bar=Math.floor((b-begin)/maat),r=tussen(a.r,40),t=b+T;
    const slag=i==0||(maat==4&&i==2&&bij(b-1)!=a);
    if(slag){for(const h of[0,7,12])zet('g',t,.7,r+h,.95);zet('b',t,.45,r-12,1)}else{zet('g',t,.2,r,.8);zet('g',t,.2,r+7,.55);zet('b',t,.4,r-12,.85)}
    zet('g',t+.5,.2,r,.72);if(i%2)zet('g',t+.75,.18,r,.68);zet('b',t+.5,.4,r-12,.8);
    const vul=bar%4==3&&i==maat-1;
    zet('d',t,.1,i%2&&maat==4||maat==3&&i==2?38:36,1);if(!(i%2))zet('d',t+.5,.1,36,.8);if(i%2)zet('d',t+.75,.1,36,.75);
    for(const h of[0,.5])zet('d',t+h,.05,42,h?.55:.8);if(vul)for(const h of[.25,.5,.75])zet('d',t+h,.1,38,.85)}
   for(const n of mel){const m=n.m+schuif;zet('s',n.b+T,n.d*.98,m,.95);if(n.d>=1)zet('s',n.b+T,n.d*.98,naast(n.m,n.b,3)+schuif,.55)}}
  sporen=[{naam:'solo',ins:'overdriven_guitar',vol:.2,noten:uit.s},{naam:'gitaar',ins:'distortion_guitar',vol:.15,noten:uit.g},{naam:'bas',ins:'electric_bass_pick',vol:.36,noten:uit.b},{naam:'drums',drum:true,noten:uit.d}]}
 let nul=1e9;for(const s of sporen)for(const a of s.noten)nul=Math.min(nul,a[0]);
 for(const s of sporen){s.noten=s.noten.map(([b,du,m,v])=>[(b-nul)*spb,du*spb,m,v]).sort((p,q)=>p[0]-q[0]);s.hoog=s.noten.reduce((q,a)=>q+a[2],0)/(s.noten.length||1)}
 return{spb,luid:{metal:.7,reggae:.95}[stijl]||2.1,duur:(L*rondes-nul)*spb,sporen,maat,akkoorden:akk.map(a=>['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][a.r]+(a.soort=='klein'?'m':a.soort=='zeven'?'7':''))}}
return{lees,omzetten,gm}})();
if(typeof module!='undefined')module.exports=MidiStijl;
