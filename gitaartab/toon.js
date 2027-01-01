// Welke toon klinkt er? (stemapparaat, gitaartab/stemmen.html). Methode YIN: zoek de kortste trilling die zich goed herhaalt.
//   Toon.zoek(samples, hz, laagste, hoogste) -> frequentie, of 0 als er geen duidelijke toon is
const Toon=(()=>{
'use strict';
function zoek(x,hz,laag=28,hoog=400,stil=.0025,zeker=.15){
 const n=x.length>>1,y=new Float32Array(n);let gem=0;for(let i=0;i<n;i++)gem+=y[i]=(x[2*i]+x[2*i+1])/2;gem/=n;hz/=2; // helft van de punten is genoeg voor een gitaar
 let kracht=0;for(let i=0;i<n;i++){y[i]-=gem;kracht+=y[i]*y[i]}if(Math.sqrt(kracht/n)<stil)return 0;
 const max=Math.min(n>>1,Math.ceil(hz/laag)+2),min=Math.max(2,Math.floor(hz/hoog)),W=n-max,d=new Float32Array(max+1);let som=0,t=0;d[0]=1;
 for(let k=1;k<=max;k++){let s=0;for(let i=0;i<W;i++){const v=y[i]-y[i+k];s+=v*v}som+=s;d[k]=som?s*k/som:1}
 for(let k=min;k<max;k++)if(d[k]<zeker){while(k+1<max&&d[k+1]<d[k])k++;t=k;break}
 if(!t)return 0;
 const a=d[t-1],b=d[t],c=d[t+1],q=a+c-2*b;return hz/(t+(q?(a-c)/(2*q):0))}
// alles onder f weghalen (gerommel in de kamer, lichtnet): 2x een tweedegraads filter
function hoogAf(x,hz,f){const w=2*Math.PI*f/hz,c=Math.cos(w),a=Math.sin(w)/1.414,n=1+a,b0=(1+c)/2/n,b1=-(1+c)/n,a1=-2*c/n,a2=(1-a)/n;let y=x;
 for(let r=0;r<2;r++){const u=new Float32Array(y.length);let p=y[0],q=p,v=0,w2=0;for(let i=0;i<y.length;i++){const k=y[i],o=b0*k+b1*p+b0*q-a1*v-a2*w2;q=p;p=k;w2=v;v=o;u[i]=o}y=u}return y}
const sterk=(x,hz,f)=>{const n=x.length,w=2*Math.PI*f/hz,c=2*Math.cos(w);let a=0,b=0;for(let i=0;i<n;i++){const t=x[i]*(.5-.5*Math.cos(2*Math.PI*i/n))+c*a-b;b=a;a=t}return Math.sqrt(Math.max(0,a*a+b*b-c*a*b))*4/n};
// Een dikke snaar klinkt door een tablet soms bijna alleen als zijn boventoon, een octaaf te hoog. Zitten er tussen de boventonen van f nog tonen die alleen
// bij een octaaf lager horen, dan is dat de echte toon.
function octaaf(x,hz,f,snaren){const g=f/2,m=69+12*Math.log2(f/440),ver=q=>Math.min(...snaren.map(s=>Math.abs(s-q)));if(m-12<Math.min(...snaren)-4)return f;
 let on=0,ev=0,aan=0;for(let k=1;k<=7;k+=2){const a=sterk(x,hz,g*k),r=Math.max(sterk(x,hz,g*(k-.5)),sterk(x,hz,g*(k+.5)));if(a>3*r){aan++;on+=a}ev+=sterk(x,hz,g*(k+1))}
 return aan>=2&&on>ev*(ver(m-12)<ver(m)-.3?.02:.25)||aan&&ver(m-12)<1&&ver(m)>1.4&&on>ev*.02?g:f}
// De toon van een gitaarsnaar. vast = nummer van de gekozen snaar (-1 = zelf uitzoeken); vloer = hoe hard de stilte is. Geeft { f, kracht }
const rms=x=>{let s=0;for(const v of x)s+=v*v;return Math.sqrt(s/x.length)};
function hoor(x,hz,snaren,vast,vloer){const H=m=>440*2**((m-69)/12),L=Math.min(...snaren),T=Math.max(...snaren),G=Math.max(.00005,vloer*1.3);
 if(vast>=0){const m=snaren[vast],y=hoogAf(x,hz,H(m-9)),k=rms(y);let f=k<G?0:zoek(y,hz,H(m-7),H(m+7),0,.3);return{f,kracht:k}}
 const y=hoogAf(x,hz,H(L-7)),k=rms(y);let f=k<G?0:zoek(y,hz,H(L-6),H(T+7),0,.15);
 if(!f||f<H(L-2)){const z=hoogAf(x,hz,H(T-10));if(rms(z)>=G*.5)f=zoek(z,hz,H(T-9),H(T+7),0,.2)||f} // een zacht dun snaartje onder het gerommel
 f=f&&octaaf(y,hz,f,snaren);
 if(!f&&k>=G){f=zoek(y,hz,H(L-6),H(T+7),0,.3);f=f&&octaaf(y,hz,f,snaren);const m=69+12*Math.log2(f/440);if(!f||!snaren.some(s=>Math.abs(s-m)<1.2))f=0} // onzeker: alleen geloven vlak bij een snaar
 return{f,kracht:k}}
return{hoor,zoek,midi:f=>69+12*Math.log2(f/440),hz:m=>440*2**((m-69)/12)}})();
if(typeof module!='undefined')module.exports=Toon;
