// Maakt een opname twee keer zo lang op dezelfde toonhoogte (WSOLA). Nodig omdat een iPad onder de 50% niet meer gelijk loopt:
// het geluid gaat dan sneller dan de klok. tab.js speelt dit halve tempo daarna op 80% of 60% af. Draait als worker; geeft een wav terug.
function rek(x,sr){const N=Math.round(sr*.06)&~1,H=N>>1,I=H>>1,Z=Math.round(sr*.012),n=x.length,uit=new Float32Array(n*2+N),v=new Float32Array(N);for(let i=0;i<N;i++)v[i]=.5-.5*Math.cos(2*Math.PI*i/N);
 const X=i=>i>=0&&i<n?x[i]:0;let p=0;
 for(let k=0;k*H<n*2;k++){const doel=k*I-I;let best=doel;
  if(k){const w=p+H; // zo zou het vorige stukje vanzelf doorlopen: zoek rond de goede plek het stukje dat daar het meest op lijkt
   const lijkt=(q,s)=>{let a=0,e=1e-6;if(q<0||q+H>=n||w<0||w+H>=n)return-9;for(let i=0;i<H;i+=s){a+=x[q+i]*x[w+i];e+=x[q+i]*x[q+i]}return a/Math.sqrt(e)};
   let m=-9;for(let d=-Z;d<=Z;d+=4){const c=lijkt(doel+d,4);if(c>m){m=c;best=doel+d}}const g=best;m=-9;for(let d=-3;d<=3;d++){const c=lijkt(g+d,2);if(c>m){m=c;best=g+d}}}
  // -I hierboven: het midden van elk stukje moet precies op de dubbele tijd uitkomen
  p=best;const o=k*H;for(let i=0;i<N&&o+i<uit.length;i++)uit[o+i]+=X(p+i)*v[i]}
 return uit.subarray(0,n*2)}
function wav(x,sr){const b=new ArrayBuffer(44+x.length*2),d=new DataView(b),s=(o,t)=>{for(let i=0;i<t.length;i++)d.setUint8(o+i,t.charCodeAt(i))};s(0,'RIFF');d.setUint32(4,36+x.length*2,true);s(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,sr,true);d.setUint32(28,sr*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);s(36,'data');d.setUint32(40,x.length*2,true);const i=new Int16Array(b,44);for(let k=0;k<x.length;k++)i[k]=Math.max(-1,Math.min(1,x[k]))*32767;return b}
if(typeof module!='undefined')module.exports={rek,wav};else onmessage=e=>{const b=wav(rek(e.data.x,e.data.sr),e.data.sr);postMessage(b,[b])};
