// Welke toon klinkt er? (stemapparaat, gitaartab/stemmen.html). Methode YIN: zoek de kortste trilling die zich goed herhaalt.
//   Toon.zoek(samples, hz, laagste, hoogste) -> frequentie, of 0 als er geen duidelijke toon is
const Toon=(()=>{
'use strict';
function zoek(x,hz,laag=28,hoog=400,stil=.0025){
 const n=x.length>>1,y=new Float32Array(n);let gem=0;for(let i=0;i<n;i++)gem+=y[i]=(x[2*i]+x[2*i+1])/2;gem/=n;hz/=2; // helft van de punten is genoeg voor een gitaar
 let kracht=0;for(let i=0;i<n;i++){y[i]-=gem;kracht+=y[i]*y[i]}if(Math.sqrt(kracht/n)<stil)return 0;
 const max=Math.min(n>>1,Math.ceil(hz/laag)+2),min=Math.max(2,Math.floor(hz/hoog)),W=n-max,d=new Float32Array(max+1);let som=0,t=0;d[0]=1;
 for(let k=1;k<=max;k++){let s=0;for(let i=0;i<W;i++){const v=y[i]-y[i+k];s+=v*v}som+=s;d[k]=som?s*k/som:1}
 for(let k=min;k<max;k++)if(d[k]<.15){while(k+1<max&&d[k+1]<d[k])k++;t=k;break}
 if(!t)return 0;
 const a=d[t-1],b=d[t],c=d[t+1],q=a+c-2*b;return hz/(t+(q?(a-c)/(2*q):0))}
return{zoek,midi:f=>69+12*Math.log2(f/440),hz:m=>440*2**((m-69)/12)}})();
if(typeof module!='undefined')module.exports=Toon;
