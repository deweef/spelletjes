// Controleert of elk level van vatopjekop.html haalbaar is: node extra/vatopjekop_test.js [level] [breedte]
// Zoekt met een straalzoeker (beam search) op de echte spelregels: eerst een route met alle muntjes, anders met het benodigde aantal.
// Uitvoer: route als cijfers (0 op, 1 rechts, 2 neer, 3 links, 4 wachten).
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../vatopjekop.html'),'utf8');
const{LEVELS,maak,stap,kopie}=new Function(html.split('/*REGELS*/')[1].split('/*EINDE REGELS*/')[0]+';return{LEVELS,maak,stap,kopie}')();
function veld(s,doel){ // afstand van elke plek naar het dichtstbijzijnde doel
 const{g,w}=s,a=new Float64Array(g.length).fill(1e9),D=[-w,1,w,-1],rij=[];g.forEach((c,i)=>{if(c==doel){a[i]=0;rij.push(i)}});
 const kost=c=>c=='#'?1e9:c=='%'?25:c=='F'?(s.bier?2:1e9):c=='O'||c=='G'?5:c=='E'?(doel=='E'?1:1e9):1;
 for(let q=0;q<rij.length;q++){const i=rij[q];for(const d of D){let n=i+d;if(n<0||n>=g.length)continue;if(g[n]=='a'||g[n]=='c'){const m=g.findIndex((c,j)=>c==g[n]&&j!=n);n=m+d;if(n<0||n>=g.length)continue}const k=a[i]+kost(g[n]);if(k<a[n]){a[n]=k;rij.push(n)}}}
 return a[s.p]}
function zoek(L,doel,breed,max=700){let laag=[{s:maak(L),pad:null}];
 for(let t=0;t<max&&laag.length;t++){const nieuw=new Map();
  for(const k of laag)for(let r=0;r<5;r++){const s=stap(kopie(k.s),r==4?-1:r);if(s.dood)continue;const pad={r,v:k.pad};
   if(s.klaar){if(s.munt>=doel){let o='';for(let q=pad;q;q=q.v)o=q.r+o;return o}continue}
   if(r<4&&s.p==k.s.p&&!s.ev.length)continue;
   const sl=s.p+'|'+s.bier+'|'+s.tick%2+s.g.join('')+s.f.join('')+s.kevers.map(q=>q.i+'.'+q.d).join();if(nieuw.has(sl))continue;
   const klaar=s.munt>=doel;let af=veld(s,klaar?'E':'*');if(af>=1e9&&!s.bier)af=60+veld(s,'B'); // alleen nog via een vuurtje: eerst bier halen
   nieuw.set(sl,{s,pad,w:s.munt*40+s.bier*12+(s.g.filter(c=>c=='F').length)*-14-s.g.filter(c=>c=='%').length*4-Math.min(af,200)+(klaar?60:0)+Math.random()*3})}
  const per=new Map(); // per situatie (welke muntjes, vuurtjes en stenen er nog zijn) hooguit een paar varianten, anders sterft een goede volgorde te vroeg
  laag=[...nieuw.values()].sort((a,b)=>b.w-a.w).filter(k=>{const q=k.s.g.map((c,i)=>'*F%BG'.includes(c)?c+i:'').join(''),n=(per.get(q)||0)+1;per.set(q,n);return n<=12}).slice(0,breed)}
 return null}
if(require.main===module){const een=process.argv[2]&&process.argv[2]!='alle'?+process.argv[2]-1:-1,breed=+process.argv[3]||250;let fout=0;
 LEVELS.forEach((L,i)=>{if(een>=0&&i!=een)return;const b=L.kaart[0].length;L.kaart.forEach((r,y)=>{if(r.length!=b){console.log('level',i+1,'rij',y,'is',r.length,'breed in plaats van',b);fout=1}});
  const s=maak(L),T=s.totaal;let o=null,n=T;for(;n>=L.nodig&&!o;n--)o=zoek(L,n,breed);n++;if(!o||n<T)fout=1;
  console.log(i+1,L.naam,'| muntjes',T,'nodig',L.nodig,'|',o?'gehaald met '+n+(n<T?' (NIET ALLES)':''):'NIET HAALBAAR GEVONDEN','|',o?o.length+' stappen '+o:'')});
 process.exit(fout)}
module.exports={zoek,LEVELS};
