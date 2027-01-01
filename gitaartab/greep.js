// Van noten naar snaar, fret en vinger. Uitleg: uitleg/gitaartab.md
//   Greep.bereken(groepen, stemming) ; groep = { b: tel, m: [midi laag naar hoog] } ; stemming = [midi per snaar, laag naar hoog]
//   -> per groep { p: positie van de wijsvinger, n: [{ s: snaar (0 = laagste), f: fret, v: 'I'|'M'|'R'|'P'|'O' } of null als de noot niet op de hals past] }
const Greep=(()=>{
'use strict';
const MAXFRET=19,MAXPOS=15,geheugen=new Map();
function opties(m,st){const uit=[];
 const zoek=(i,vanaf,g)=>{if(i==m.length){const h=g.filter(x=>x.f).map(x=>x.f);if(!h.length||Math.max(...h)-Math.min(...h)<=4)uit.push(g);return}
  for(let s=vanaf;s<st.length;s++){const f=m[i]-st[s];if(f>=0&&f<=MAXFRET)zoek(i+1,s+1,[...g,{s,f}])}};
 zoek(0,0,[]);return uit}
// alle manieren om deze noten te pakken, met de hand op positie p en de kosten van de greep zelf
// vast = de greep staat al vast (uit een Guitar Pro-bestand): alleen de positie van de hand is nog te kiezen
function standen(m,st,vast,los=.35){const k=los+'|'+(vast?'v'+vast.map(x=>x.s+':'+x.f).join():m.join()+'|'+st.join());if(geheugen.has(k))return geheugen.get(k);const r=[];
 for(const g of vast?[vast]:opties(m,st)){const h=g.filter(x=>x.f).map(x=>x.f);let c=0;for(const x of g)c+=x.f*.06+(x.f>12?.35:0);for(let i=1;i<g.length;i++)c+=(g[i].s-g[i-1].s-1)*1.2;
  if(!h.length){for(let p=1;p<=MAXPOS;p++)r.push({g,p,c});continue}
  const lo=Math.min(...h),hi=Math.min(lo+4,Math.max(...h));for(let p=Math.max(1,hi-4);p<=Math.min(lo,MAXFRET);p++)r.push({g,p,c:c+(lo-p)*(h.length>1?2.5:los)+(hi-p==4?2.5:0)})}
 geheugen.set(k,r);return r}
function vingers(g,p){const tel=o=>g.filter(x=>x.f&&x.f-p==o).length,uit=[],gehad={};
 for(const x of g){if(!x.f){uit.push({...x,v:'O'});continue}const o=Math.min(3,x.f-p),k=gehad[o]=(gehad[o]||0)+1;let v='IMRP'[o];
  if(o==2&&k==2&&tel(2)==2&&!tel(3)&&!tel(4))v='P';if(o==1&&k==2&&tel(1)==2&&!tel(2))v='R';uit.push({...x,v})}
 return uit}
// het riedeltje waar een partij mee begint (6 aanslagen) krijgt overal de vingers die het de meeste keren heeft; anders pakt het begin, of de plek na een rust, een andere hand
const RIEDEL=6;
// los = wat het kost als de wijsvinger niet op zijn plek ligt: laag (.06) = hand laten liggen en de pink gebruiken, hoog (.35) = eerder meeschuiven
function bereken(groepen,st,los){const r=reken(groepen,st,los),n=r.length,plek=[],stem={};if(n<RIEDEL*2)return r;
 const zelfde=j=>{for(let i=0;i<RIEDEL;i++){const a=r[i].n,b=r[j+i].n;if(a.length!=b.length||a.some((x,k)=>x.s!=b[k].s||x.f!=b[k].f)||Math.abs(groepen[i].b-groepen[0].b-groepen[j+i].b+groepen[j].b)>.03)return false}return true};
 for(let j=0;j+RIEDEL<=n;j++)if(zelfde(j)){const k=r.slice(j,j+RIEDEL).map(x=>x.p).join();plek.push([j,k]);(stem[k]=stem[k]||[]).push(j)}
 const t=Object.entries(stem).sort((a,b)=>b[1].length-a[1].length);if(t.length<2||t[0][1].length==t[1][1].length)return r;const goed=t[0][1][0];
 for(const[j,k]of plek){if(k==t[0][0])continue;let l=0;while(l<RIEDEL&&r[j+l].p!=r[goed+l].p)l++;if(l<RIEDEL)for(let i=0;i<l;i++)r[j+i]={...r[j+i],p:r[goed+i].p,n:r[goed+i].n}} // alleen tot ze weer gelijk lopen
 return r}
// dezelfde vinger meteen op een andere snaar (rollen), of ook nog op een ander vak (springen), zonder rust ertussen: dat is waar je in de knoop raakt
function sprong(a,b){if(a.g.length!=1||b.g.length!=1)return 0;const x=a.g[0],y=b.g[0];if(!x.f||!y.f||x.s==y.s||Math.min(3,x.f-a.p)!=Math.min(3,y.f-b.p))return 0;return x.f==y.f?ROL:SPRING}
const ROL=.3,SPRING=.8;
function reken(groepen,st,los){let vorig=null;const lagen=[];
 for(const gr of groepen){let m=[...new Set(gr.m)].sort((a,b)=>a-b),r=standen(m,st,gr.vast,los);const past=x=>x>=st[0]&&x<=st[st.length-1]+MAXFRET;
  if(!r.length){m=m.filter(past);while(m.length&&!(r=standen(m,st,null,los)).length)m=m.slice(1)} // te veel tegelijk of buiten de hals: laat de laagste weg
  if(!r.length)r=[{g:[],p:0,c:0}];
  const dt=vorig?Math.max(.25,Math.min(4,gr.b-vorig.b)):1,laag=r.map(s=>{let beste=0,van=-1;if(vorig){beste=1e9;vorig.l.forEach((q,i)=>{const d=s.p&&q.s.p?Math.abs(s.p-q.s.p):0,k=q.k+(los?(d&&.5+d*.1)+(dt<=.5?sprong(q.s,s):0):d*.7)/Math.sqrt(dt);if(k<beste){beste=k;van=i}})}return{s,k:beste+s.c,van}});
  lagen.push(laag);vorig={b:gr.b,l:laag}}
 const uit=[];if(!lagen.length)return uit;let i=lagen.at(-1).reduce((a,q,j,l)=>q.k<l[a].k?j:a,0);
 for(let k=lagen.length-1;k>=0;k--){const q=lagen[k][i];uit[k]={p:q.s.p,n:vingers(q.s.g,q.s.p),mist:groepen[k].vast?0:new Set(groepen[k].m).size-q.s.g.length};i=q.van}
 return uit}
// akkoordnaam uit de noten (laag naar hoog); leeg als het geen gewoon akkoord is
const N=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'],V={'0,7':[0,'5'],'0,5':[5,'5'],'0,4,7':[0,''],'0,3,7':[0,'m'],'0,5,9':[5,''],'0,3,8':[8,''],'0,5,8':[5,'m'],'0,4,9':[9,'m'],'0,5,7':[0,'sus4'],'0,2,7':[0,'sus2'],'0,4,7,10':[0,'7'],'0,3,7,10':[0,'m7'],'0,4,7,11':[0,'maj7'],'0,4,10':[0,'7']};
function akkoord(m){const l=Math.min(...m),k=V[[...new Set(m.map(x=>(x-l)%12))].sort((a,b)=>a-b).join()];return k?N[(l+k[0])%12]+k[1]:''}
// stemmingen, laag naar hoog
const GIT={'Gewoon (E A D G B e)':[40,45,50,55,59,64],'Halve toon lager (Eb)':[39,44,49,54,58,63],'Drop D':[38,45,50,55,59,64],'Hele toon lager (D)':[38,43,48,53,57,62],'Drop C':[36,43,48,53,57,62]},BAS={'Gewoon (E A D G)':[28,33,38,43],'Drop D':[26,33,38,43],'Halve toon lager (Eb)':[27,32,37,42],'Vijfsnarig (B E A D G)':[23,28,33,38,43]};
// naam van een losse snaar; bij Eb-stemming met mollen (Db, Gb), de dunste gitaarsnaar met een kleine letter
const snaar=(m,st)=>{const n=st&&st[0]%12==3?{'C#':'Db','F#':'Gb'}[N[m%12]]||N[m%12]:N[m%12];return st&&st.length==6&&m==st[5]?n.toLowerCase():n};
return{bereken,akkoord,GIT,BAS,snaar,naam:m=>N[m%12]}})();
if(typeof module!='undefined')module.exports=Greep;
