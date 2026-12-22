/* Mobile Crossing – ein gemütliches Insel-Lebensspiel */
{
'use strict';
// ================= Helfer =================
const $=s=>document.querySelector(s);
const TAU=Math.PI*2,PI=Math.PI;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rnd=Math.random,pick=(a,r=rnd)=>a[Math.floor(r()*a.length)];
const C=h=>new THREE.Color(h).convertSRGBToLinear();
const MC={},G={};
const WOOD='#c27a42',DWOOD='#8a4f29';// Holz wie Schild und Steg im Logo
function woodM(h){return MC['wood'+h]||(MC['wood'+h]=new THREE.MeshStandardMaterial({roughness:.82,color:C(h),map:geo('holz',()=>canvasTex(512,512,(x,s)=>{x.fillStyle='#d6d2ce';x.fillRect(0,0,s,s);const r=mulberry(17),K=[[120,150],[380,370],[300,60]],wob=(q,y,i)=>{let d=Math.sin(q/s*TAU+i*.21)*7+Math.sin(q/s*TAU*2+i*.1)*3;for(const [kx,ky] of K){const v=y-ky,e=Math.exp(-Math.pow((q-kx)/52,2))*Math.exp(-Math.abs(v)/46);d+=(v>=0?1:-1)*24*e}return y+d};
 for(let i=0;i<120;i++){const y=r()*s,w=1+r()*5;x.strokeStyle=r()<.52?`rgba(92,52,30,${.14+r()*.3})`:`rgba(255,244,226,${.3+r()*.4})`;x.lineWidth=w;for(const o of[-s,0,s]){x.beginPath();for(let q=0;q<=s;q+=8)x.lineTo(q,wob(q,y,i)+o);x.stroke()}}
 for(const [kx,ky] of K)for(let k=5;k>0;k--){x.fillStyle=k%2?'rgba(92,48,26,.5)':'rgba(196,150,112,.6)';x.beginPath();x.ellipse(kx,ky,k*5.4,k*3.4,0,0,TAU);x.fill()}
 for(let i=0;i<900;i++){x.fillStyle='rgba(74,40,22,.28)';x.fillRect(r()*s,r()*s,5+r()*16,1)}},[1,1],.5))}))}
// Alle Standard-Materialien teilen sich dasselbe Grafikprogramm (immer mit Textur und Eckfarben, notfalls weiß).
// Jedes weitere Programm kostet ein iPhone beim Laden rund eine Sekunde. Dazu gehört doubleSided in three.min.js und vertexAlphas (drei Stellen angepasst).
const WHITE=(()=>{const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,4,4);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();
{const Std=THREE.MeshStandardMaterial;THREE.MeshStandardMaterial=class extends Std{constructor(p){super(p);this.vertexColors=true;if(!this.map)this.map=WHITE;this.defaultAttributeValues={color:[1,1,1],uv:[1,1]}}};}
// Wiegen im Wind für alle vielfach gesetzten Teile, Stärke je Material (sway)
function windy(s){s.uniforms.uT=U.t;s.uniforms.uSway={value:this.sway||0};s.vertexShader='uniform float uT,uSway;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
vec3 ip=instanceMatrix[3].xyz;float wq=dot(ip.xz,vec2(.9,.43)),bo=.5+.5*sin(uT*.9-wq*.32);bo=.35+.65*bo*bo;vec3 wv=vec3(.9,0.,.43)*(.13+.11*sin(uT*2.3-wq*.9+ip.z*.7))*bo+vec3(-.43,0.,.9)*.045*sin(uT*1.7+ip.x*1.3);wv=wv*mat3(instanceMatrix)/length(instanceMatrix[0].xyz);transformed.xz+=wv.xz*position.y*(.35+position.y*1.7)*uSway;
#endif`);
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
#ifdef DOUBLE_SIDED
normal*=faceDirection;/* Halme: Rückseite so hell wie die Vorderseite */
#endif`)}
function M(h,o){if(!o&&(h===WOOD||h===DWOOD))return woodM(h);const k=h+(o?JSON.stringify(o):'');if(MC[k])return MC[k];const m=new THREE.MeshStandardMaterial({color:C(h),roughness:.82,metalness:0});if(o)for(const q in o){if(q==='emissive')m.emissive=C(o[q]);else m[q]=o[q]}return MC[k]=m}
// Die Helligkeit jeder Textur formt ein feines Relief (matte Flächen); glatte Dinge (Rauheit unter .5) bleiben glatt
THREE.ShaderChunk.normal_fragment_maps+=`
#if defined(STANDARD) && defined(USE_MAP)
{float rl=dot(texelColor.rgb,vec3(.3,.6,.1));vec2 dh=vec2(dFdx(rl),dFdy(rl))*.0045*smoothstep(.5,.8,roughness);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);dt*=float(gl_FrontFacing)*2.-1.;vec3 gr=sign(dt)*(dh.x*r1+dh.y*r2);normal=normalize(max(abs(dt),1e-7)*normal-gr);}
#endif`;
// Lampen ohne Reichweite bis hierher nicht berechnen (sieht gleich aus, spart viel Rechenzeit)
THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace('RE_Direct( directLight, geometry, material, reflectedLight );','if(directLight.visible&&directLight.color.r>0.){RE_Direct( directLight, geometry, material, reflectedLight );}');
const geo=(k,f)=>G[k]||(G[k]=f());
function mesh(g,m,x=0,y=0,z=0,sh=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;return o}
const sph=(r,w=20,h=14)=>geo(`s${r},${w},${h}`,()=>new THREE.SphereGeometry(r,w,h));
const cyl=(a,b,h,s=20,open=false)=>geo(`c${a},${b},${h},${s},${open}`,()=>new THREE.CylinderGeometry(a,b,h,s,1,open));
const cone=(r,h,s=16)=>geo(`k${r},${h},${s}`,()=>new THREE.ConeGeometry(r,h,s));
const tor=(r,t,a=TAU,rs=10,ts=28)=>geo(`t${r},${t},${a},${rs},${ts}`,()=>new THREE.TorusGeometry(r,t,rs,ts,a));
function rbox(w,h,d,b=.06){b=Math.min(b,w/2.2,h/2.2,d/2.2);return geo(`r${w},${h},${d},${b}`,()=>{const s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.lineTo(-x,-y);const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:b<.022?1:b<.045?2:b<.08?3:5,curveSegments:4});g.translate(0,0,-(d-2*b)/2);return g})}
// Oberflächen ruhig halten: q (0 bis 1) zieht das fertige Muster zu seiner mittleren Farbe hin, feines Korn wird weicher
function ruhig(c,q){const x=c.getContext('2d'),w=c.width,h=c.height,k=document.createElement('canvas');k.width=w/2;k.height=h/2;const y=k.getContext('2d');y.drawImage(c,0,0,w/2,h/2);x.globalAlpha=.5;x.drawImage(k,0,0,w,h);
 const d=y.getImageData(0,0,w/2,h/2).data,m=[0,0,0];let n=0;for(let i=0;i<d.length;i+=52){m[0]+=d[i];m[1]+=d[i+1];m[2]+=d[i+2];n++}x.globalAlpha=q;x.fillStyle=`rgb(${m.map(v=>Math.round(v/n)).join()})`;x.fillRect(0,0,w,h);x.globalAlpha=1}
function canvasTex(w,h,draw,rep,q){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);if(q)ruhig(c,q);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=PC?8:4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
function rrect(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function starPath(x,cx,cy,r1,r2,n=5){x.beginPath();for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=-PI/2+i*PI/n;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.closePath()}
function textTex(t,bg,fg,w=320,h=110,fs=50){return canvasTex(w,h,(x)=>{x.fillStyle=bg;rrect(x,6,6,w-12,h-12,30);x.fill();x.lineWidth=6;x.strokeStyle='rgba(255,255,255,.7)';x.stroke();x.fillStyle=fg;x.font=`800 ${fs}px "Baloo 2",Nunito,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2+4)})}
const glowTex=canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,'rgba(255,255,255,.75)');g.addColorStop(.5,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
glowTex.encoding=THREE.LinearEncoding;
// Weicher Lichthof um Lampen: heller Kern, langer Ausklang bis genau null am Rand
const haloTex=canvasTex(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=16;i++){const r=i/16,v=(.5*Math.exp(-r*r*26)+.5*Math.exp(-r*3.2))*Math.pow(1-r*r,1.6);g.addColorStop(r,`rgba(255,255,255,${v.toFixed(4)})`)}x.fillStyle=g;x.fillRect(0,0,128,128)});haloTex.encoding=THREE.LinearEncoding;

// ================= Gewölbte Welt (Rolling-Log-Effekt) =================
const CURVE_K=.0085,CURVE_OFF=15;
THREE.ShaderChunk.project_vertex=`vec4 mvPosition=vec4(transformed,1.0);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
#if !defined(DEPTH_PACKING)&&!defined(NOCURVE)
{vec4 cw=modelMatrix*mvPosition;vec2 cf=vec2(viewMatrix[0][2],viewMatrix[2][2]);float cl=length(cf);float dd=cl>1e-3?-dot(cw.xz+(viewMatrix[3].xyz*mat3(viewMatrix)).xz,cf/cl):0.0;float cdz=max(dd-${CURVE_OFF.toFixed(1)},0.0);cw.y-=${CURVE_K.toFixed(5)}*cdz*cdz;mvPosition=viewMatrix*cw;}
#else
mvPosition=modelViewMatrix*mvPosition;
#endif
gl_Position=projectionMatrix*mvPosition;`;
THREE.ShaderChunk.tonemapping_fragment=`#ifdef STANDARD
{float rim=1.-saturate(dot(normal,normalize(vViewPosition)));gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.,.62,.34)*rim*rim*.36*(hemisphereRim);float lu=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=max(vec3(0.),mix(vec3(lu),gl_FragColor.rgb,1.22));}
#endif
`+THREE.ShaderChunk.tonemapping_fragment;
THREE.ShaderChunk.lights_pars_begin+=`
#ifdef STANDARD
#if NUM_HEMI_LIGHTS>0
#define hemisphereRim (hemisphereLights[0].skyColor.r*.5)
#else
#define hemisphereRim .5
#endif
#endif
`;
// Lampenlicht: warme Lichtkreise der nächsten Laternen (uLp = Ort im Kameraraum + Stärke, uLq.x = 1/Reichweite²), glatte Dinge spiegeln den Himmel (uEv)
const LN=8,LICHT={p:[],q:[],w:[],e:[new THREE.Vector4(),new THREE.Vector4()],l:[],n:0};for(let i=0;i<LN;i++){LICHT.p.push(new THREE.Vector4());LICHT.q.push(new THREE.Vector4(.05,0,0,0));LICHT.w.push(new THREE.Vector4())}
Object.assign(THREE.ShaderLib.physical.uniforms,{uLp:{value:LICHT.p},uLq:{value:LICHT.q},uEv:{value:LICHT.e}});
THREE.ShaderChunk.lights_pars_begin+=`
#ifdef STANDARD
uniform vec4 uLp[${LN}];uniform vec4 uLq[${LN}];uniform vec4 uEv[2];
#endif
`;
THREE.ShaderChunk.lights_fragment_end+=`
#ifdef STANDARD
if(uLp[0].w>0.){float ls=0.;for(int i=0;i<${LN};i++){vec3 q=uLp[i].xyz-geometry.position;float d=dot(q,q),k=max(1.-d*uLq[i].x,0.);ls+=k*k*uLp[i].w*(.3+.7*max(dot(geometry.normal,q)*inversesqrt(d+.04),0.));}
reflectedLight.directDiffuse+=material.diffuseColor*vec3(1.,.62,.3)*ls;}
if(uEv[0].w>0.){float nu=dot(geometry.normal,viewMatrix[1].xyz);reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(.21,.18,.12)*(.22+.78*max(-nu,0.))*uEv[0].w;float fl=1.-saturate(dot(geometry.normal,geometry.viewDir));reflectedLight.indirectDiffuse+=material.diffuseColor*(fl*fl*fl*.34*(1.-saturate(nu*1.25))*uEv[0].w);
#if NUM_DIR_LIGHTS>0
float gr=saturate((diffuseColor.g-max(diffuseColor.r*.96,diffuseColor.b*1.7))*9.);if(gr>0.){float bl=dot(geometry.normal,directionalLights[0].direction);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.15,1.05,.5)*directionalLights[0].color*gr*(.1*(1.-abs(bl))+.13*max(-bl,0.));}
#endif
}
if(uEv[0].w>0.&&roughnessFactor<.5){vec3 rr=reflect(-geometry.viewDir,geometry.normal);float up=dot(rr,viewMatrix[1].xyz),fr=1.-saturate(dot(geometry.normal,geometry.viewDir));
vec3 sk=up>0.?mix(uEv[0].rgb,uEv[1].rgb,sqrt(up)):mix(uEv[0].rgb,vec3(.16,.13,.07)*uEv[0].w,min(-up*4.,1.));fr*=fr;reflectedLight.indirectSpecular+=sk*(.07+.6*fr*fr+metalnessFactor*.6)*(1.-smoothstep(.1,.5,roughnessFactor));}
#endif
`;
const CURVE_GLSL=`vec2 cf=vec2(viewMatrix[0][2],viewMatrix[2][2]);float cl=length(cf);float dd=cl>1e-3?-dot(w.xz-cameraPosition.xz,cf/cl):0.;float cdz=max(dd-${CURVE_OFF.toFixed(1)},0.);w.y-=${CURVE_K.toFixed(5)}*cdz*cdz;`;
// Lampenschein, Rauch und Lichtpunkte wölben sich mit der Insel. three.js gibt ihnen keine Kameradaten mit, darum reicht BLICK sie nach
const BLICK=[new THREE.Matrix4()],blickAn=(r,s,c)=>{BLICK[0].copy(c.matrixWorldInverse);SICHT.an(c);LOD.an(c)};
// Nur zeichnen, was man sieht. SICHT kennt die Wölbung der Welt: Ferne Dinge sinken im Bild ab und verschwinden irgendwann hinter dem Horizont.
// Das Bild bleibt dabei Punkt für Punkt gleich.
const GRUND=-3.4,SICHT={dt:99,akt:false,alle:false,p:new THREE.Vector3(),fx:0,fz:0,ks:new THREE.Sphere(),h:new THREE.Vector3(),
 an(c){const e=c.matrixWorld.elements,l=Math.hypot(e[8],e[10]);this.akt=l>1e-3;this.fx=-e[8]/l;this.fz=-e[10]/l;this.p.setFromMatrixPosition(c.matrixWorld);this.dt=Math.sqrt(Math.max(0,this.p.y-GRUND)/CURVE_K+CURVE_OFF*CURVE_OFF)},
 // Kugel um c (Halbmesser r) oder flacher Kasten k (halbe Maße): liegt alles samt Absinken neben dem Bild oder hinter dem Horizont?
 // Dort verdeckt es der Boden, der nirgends tiefer als GRUND liegt
 frei(P,c,r,k){const X=this.fx,Y=this.fz,w=k?Math.abs(X)*k.x+Math.abs(Y)*k.z:r,a=(c.x-this.p.x)*X+(c.z-this.p.z)*Y,m=a-w,q0=Math.max(m-CURVE_OFF,0),q1=Math.max(a+w-CURVE_OFF,0),q=Math.max(a-CURVE_OFF,0),d0=CURVE_K*q0*q0,d1=CURVE_K*q1*q1;
  if(m>this.dt&&c.y+(k?k.y:r)-d0<this.p.y-2*CURVE_K*(this.dt-CURVE_OFF)*m-.3)return true;
  // Absinken als Gerade genähert: für den oberen Rand die Sehne (nie zu wenig), für den unteren die Tangente (nie zu viel)
  for(let i=0;i<6;i++){const n=P[i].normal,o=n.y<=0,h=o?(d0+d1)/2:CURVE_K*q*q,t=-n.y*(o?(w>0?(d1-d0)/(2*w):0):2*CURVE_K*q),x=n.x+t*X,z=n.z+t*Y;
   if(n.x*c.x+n.y*(c.y-h)+n.z*c.z+P[i].constant<-(k?Math.abs(x)*k.x+Math.abs(n.y)*k.y+Math.abs(z)*k.z:r*Math.sqrt(x*x+n.y*n.y+z*z)))return true}return false}};
{const alt=THREE.Frustum.prototype.intersectsObject;THREE.Frustum.prototype.intersectsObject=function(o){const S=SICHT;if(!S.akt){if(o.geometry.basis)o.geometry=o.geometry.basis;return alt.call(this,o)}if(S.alle){if(LOD.zw>=0)LOD.wahl(o,1,S.p,null);return true}
 const g=o.geometry,k=S.ks,B=g.kasten;if(B){if(S.frei(this.planes,B.getCenter(k.center),0,B.getSize(S.h).multiplyScalar(.5)))return false;LOD.wahl(o,0,null,B);return true}
 if(g.boundingSphere===null)g.computeBoundingSphere();k.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);if(S.frei(this.planes,k.center,k.radius,null))return false;LOD.wahl(o,k.radius,k.center,null);
 // Winzige Teile (unter einem Bildpunkt) kosten nur Zeit
 return!o.isMesh||k.radius*LOD.k>.7*k.center.distanceTo(S.p)}}
// ================= Ferne Dinge schlanker zeichnen =================
// Zu jeder größeren Form rechnet ein Hintergrund-Thread drei schlankere Fassungen aus (gleiche Eckpunkte, weniger Dreiecke, Abweichung höchstens
// LOD.E Meter). Gezeichnet wird die schlankste, deren Abweichung im Bild unter gut einem halben Punkt bleibt.
function schlank(P,N,C,I,G,E,rand,LM,KW,U){const UT=.35,NT=1;const nv=P.length/3,H=new Map(),pid=new Int32Array(nv).fill(-1),rep=[];
 for(const i of I){if(pid[i]>=0)continue;const k=((Math.round(P[i*3]*2e3)+131072)*262144+Math.round(P[i*3+1]*2e3)+131072)*131072+(Math.round(P[i*3+2]*1e3)+65536);let p=H.get(k);if(p===undefined){p=rep.length;rep.push(i);H.set(k,p)}pid[i]=p}H.clear();
 const n=rep.length,X=new Float64Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)X[i*3+k]=P[rep[i]*3+k];
 let T=[],TG=[];(G||[[0,I.length]]).forEach(([s,c],g)=>{for(let i=s;i<s+c;i+=3){const a=I[i],b=I[i+1],d=I[i+2];if(pid[a]!==pid[b]&&pid[b]!==pid[d]&&pid[a]!==pid[d]){T.push(a,b,d);TG.push(g)}}});
 const Q=new Float64Array(n*10),W=new Float64Array(n),nr=new Float64Array(3);
 const norm=(a,b,c)=>{const x=X[b*3]-X[a*3],y=X[b*3+1]-X[a*3+1],z=X[b*3+2]-X[a*3+2],u=X[c*3]-X[a*3],v=X[c*3+1]-X[a*3+1],w=X[c*3+2]-X[a*3+2];nr[0]=y*w-z*v;nr[1]=z*u-x*w;nr[2]=x*v-y*u;const l=Math.hypot(nr[0],nr[1],nr[2]);if(l>0){nr[0]/=l;nr[1]/=l;nr[2]/=l}return l/2};
 const plane=(p,x,y,z,d,w)=>{const q=p*10;Q[q]+=w*x*x;Q[q+1]+=w*x*y;Q[q+2]+=w*x*z;Q[q+3]+=w*x*d;Q[q+4]+=w*y*y;Q[q+5]+=w*y*z;Q[q+6]+=w*y*d;Q[q+7]+=w*z*z;Q[q+8]+=w*z*d;Q[q+9]+=w*d*d};
 const err=(q,t)=>{const x=X[t*3],y=X[t*3+1],z=X[t*3+2];q*=10;return Q[q]*x*x+Q[q+4]*y*y+Q[q+7]*z*z+Q[q+9]+2*(Q[q+1]*x*y+Q[q+2]*x*z+Q[q+3]*x+Q[q+5]*y*z+Q[q+6]*y+Q[q+8]*z)};
 // Kantentabelle: Schlüssel aus beiden Ecken -> (Gruppe+1)*4 + wie oft benutzt (höchstens 3). Eigene Streutabelle, weil Map hier zu langsam ist
 let hb=1;while(hb<T.length*2)hb*=2;const hk=new Float64Array(hb),hv=new Int32Array(hb),hl=new Int32Array(T.length+1);let hn=0;
 const ort=q=>{let h=(Math.imul(q%4294967296|0,-1640531535)^Math.imul(q/n|0,40503))>>>0&hb-1;while(hv[h]&&hk[h]!==q)h=h+1&hb-1;return h};
 const kanten=()=>{for(let i=0;i<hn;i++)hv[hl[i]]=0;hn=0;for(let i=0;i<T.length;i+=3){const g=TG[i/3]+1;for(let k=0;k<3;k++){const a=pid[T[i+k]],b=pid[T[i+(k===2?0:k+1)]],q=a<b?a*n+b:b*n+a,h=ort(q),e=hv[h];if(!e){hk[h]=q;hv[h]=g*4+1;hl[hn++]=h}else hv[h]=e>>2!==g?e|3:(e&3)<3?e+1:e}}};
 for(let i=0;i<T.length;i+=3){const a=pid[T[i]],b=pid[T[i+1]],c=pid[T[i+2]],A=norm(a,b,c),d=-(nr[0]*X[a*3]+nr[1]*X[a*3+1]+nr[2]*X[a*3+2]);for(const p of[a,b,c]){plane(p,nr[0],nr[1],nr[2],d,A);W[p]+=A}}
 const out=[],kf=new Int32Array(T.length*2),kt=new Int32Array(T.length*2),ks=new Float64Array(T.length*2),kb=new Uint8Array(T.length*2),kr=new Int32Array(T.length*2),neu=new Int32Array(nv).fill(-1),na_=new Int32Array(8),nb_=new Int32Array(8),o=[0,0,0],fest=new Uint8Array(n),AE=new Float64Array(n);// AE: schon angesammelte Abweichung von Farbe und Rundung
 if(rand){kanten();for(let i=0;i<hn;i++)if((hv[hl[i]]&3)!==2){const q=hk[hl[i]];fest[Math.floor(q/n)]=1;fest[q%n]=1}}
 else{kanten();for(let i=0;i<T.length;i+=3){for(let k=0;k<3;k++){const a=pid[T[i+k]],b=pid[T[i+(k+1)%3]],e=hv[ort(a<b?a*n+b:b*n+a)];if((e&3)!==1)continue;const A=norm(a,b,pid[T[i+(k+2)%3]]);let x=X[b*3]-X[a*3],y=X[b*3+1]-X[a*3+1],z=X[b*3+2]-X[a*3+2],u=y*nr[2]-z*nr[1],v=z*nr[0]-x*nr[2],w=x*nr[1]-y*nr[0];const l=Math.hypot(u,v,w)||1;u/=l;v/=l;w/=l;const d=-(u*X[a*3]+v*X[a*3+1]+w*X[a*3+2]);plane(a,u,v,w,d,A*25);plane(b,u,v,w,d,A*25)}}}
 for(const tol of E){const t2=tol*tol;for(let pass=0;pass<14;pass++){const nt=T.length/3,cnt=new Int32Array(n+1);for(const v of T)cnt[pid[v]+1]++;for(let i=0;i<n;i++)cnt[i+1]+=cnt[i];const at=cnt.slice(),adj=new Int32Array(T.length);for(let i=0;i<T.length;i++)adj[at[pid[T[i]]]++]=i/3|0;
  kanten();const rk=new Uint8Array(n);for(let i=0;i<hn;i++)if((hv[hl[i]]&3)!==2){const q=hk[hl[i]];rk[Math.floor(q/n)]=1;rk[q%n]=1}
  // Kandidaten in 256 Fächer nach Abweichung sortieren
  let m=0;for(let i=0;i<hn;i++){const q=hk[hl[i]],r=(hv[hl[i]]&3)!==2,a=Math.floor(q/n),b=q%n;for(let z=0;z<2;z++){const f=z?b:a,t=z?a:b;if(fest[f]||rk[f]&&!r)continue;const w=W[f]+W[t];if(!(w>0))continue;let c=Math.max(0,err(f,t)+err(t,t))/w;if(c>t2)continue;
    const i=rep[f]*3,j=rep[t]*3;let s=0;if(C){const x=C[i]-C[j],y=C[i+1]-C[j+1],z=C[i+2]-C[j+2];s+=(x*x+y*y+z*z)*KW}if(N){const o=1-(N[i]*N[j]+N[i+1]*N[j+1]+N[i+2]*N[j+2]);s+=o*o*.0011}s+=AE[f];c+=s;if(c<=t2){kf[m]=f;kt[m]=t;ks[m]=s;kb[m++]=Math.sqrt(c/t2)*255}}}
  const fa=new Int32Array(257);for(let i=0;i<m;i++)fa[kb[i]+1]++;for(let i=0;i<256;i++)fa[i+1]+=fa[i];for(let i=0;i<m;i++)kr[fa[kb[i]]++]=i;const zu=new Uint8Array(n);let k=0;for(let i=0;i<nt*3;i++)neu[T[i]]=-1;
  next:for(let l=0;l<m;l++){const f=kf[kr[l]],t=kt[kr[l]],ae=ks[kr[l]];if(zu[f]||zu[t])continue;const A0=cnt[f],A1=cnt[f+1];let na=0;// jede Naht-Fassung von f braucht eine Entsprechung bei t im selben Dreieck
   for(let i=A0;i<A1;i++){const q=adj[i]*3;let a=-1,b=-1;for(let j=0;j<3;j++){const v=T[q+j];if(pid[v]===f)a=v;else if(pid[v]===t)b=v}if(b>=0){let y=0;while(y<na&&na_[y]!==a)y++;if(y===na&&na<8)na_[na++]=a;nb_[y&7]=b}}
   for(let i=A0;i<A1;i++){const q=adj[i]*3;let w=-1,has=false;for(let j=0;j<3;j++){const v=T[q+j],p=o[j]=pid[v];if(p===f)w=v;if(p===t)has=true}let y=0;while(y<na&&na_[y]!==w)y++;if(y===na)continue next;if(has)continue;
    const A=norm(o[0],o[1],o[2]),x=nr[0],yy=nr[1],z=nr[2];for(let j=0;j<3;j++){if(o[j]===f)o[j]=t;else{const u=X[o[j]*3]-X[t*3],v=X[o[j]*3+1]-X[t*3+1],w=X[o[j]*3+2]-X[t*3+2];if(u*u+v*v+w*w>LM*LM)continue next}}
    const B=norm(o[0],o[1],o[2]);if(A>1e-9&&(B<1e-9||x*nr[0]+yy*nr[1]+z*nr[2]<.55))continue next}
   // Muster, Licht und Farbe: Was die neue Fläche an der Stelle von f zeigt, muss zum Original passen, sonst springt das Bild beim Umschalten
   if(U||N)for(let y=0;y<na;y++){const w=na_[y];let bm=-9,b0=0,b1=0,b2=0,v0=0,v1=0,v2=0,fl=0,fu=0;
    for(let i=A0;i<A1;i++){const q=adj[i]*3;let j=0;while(j<3&&T[q+j]!==w)j++;if(j===3)continue;const e=T[q+(j+1)%3],d=T[q+(j+2)%3],F=f*3,a=t*3,b=pid[e]*3,c=pid[d]*3;fl+=norm(f,pid[e],pid[d]);if(U)fu+=Math.abs((U[e*2]-U[w*2])*(U[d*2+1]-U[w*2+1])-(U[d*2]-U[w*2])*(U[e*2+1]-U[w*2+1]))/2;if(b===a||c===a)continue;
     const x1=X[b]-X[a],y1=X[b+1]-X[a+1],z1=X[b+2]-X[a+2],x2=X[c]-X[a],y2=X[c+1]-X[a+1],z2=X[c+2]-X[a+2],x3=X[F]-X[a],y3=X[F+1]-X[a+1],z3=X[F+2]-X[a+2],d1=x1*x1+y1*y1+z1*z1,d2=x1*x2+y1*y2+z1*z2,d3=x2*x2+y2*y2+z2*z2,e1=x3*x1+y3*y1+z3*z1,e2=x3*x2+y3*y2+z3*z2,D=d1*d3-d2*d2;if(!(D>1e-18))continue;
     const m=(d3*e1-d2*e2)/D,n=(d1*e2-d2*e1)/D,l=1-m-n,k=Math.min(l,m,n);if(k>bm){bm=k;b0=l;b1=m;b2=n;v0=nb_[y];v1=e;v2=d}}
    if(bm<-8)continue;b0=Math.max(0,b0);b1=Math.max(0,b1);b2=Math.max(0,b2);const s=b0+b1+b2;b0/=s;b1/=s;b2/=s;
    if(U&&fu>1e-12){const x=U[v0*2]*b0+U[v1*2]*b1+U[v2*2]*b2-U[w*2],z=U[v0*2+1]*b0+U[v1*2+1]*b1+U[v2*2+1]*b2-U[w*2+1];if((x*x+z*z)*fl/fu>t2*UT)continue next}
    if(N){const x=N[v0*3]*b0+N[v1*3]*b1+N[v2*3]*b2,yy=N[v0*3+1]*b0+N[v1*3+1]*b1+N[v2*3+1]*b2,z=N[v0*3+2]*b0+N[v1*3+2]*b1+N[v2*3+2]*b2,h=Math.hypot(x,yy,z)*Math.hypot(N[w*3],N[w*3+1],N[w*3+2])||1,o=1-(x*N[w*3]+yy*N[w*3+1]+z*N[w*3+2])/h;if(o*fl>t2*NT)continue next}}
   for(let i=A0;i<A1;i++)for(let j=0;j<3;j++)zu[pid[T[adj[i]*3+j]]]=1;for(let i=cnt[t];i<cnt[t+1];i++)for(let j=0;j<3;j++)zu[pid[T[adj[i]*3+j]]]=1;
   for(let y=0;y<na;y++)neu[na_[y]]=nb_[y];for(let i=0;i<10;i++)Q[t*10+i]+=Q[f*10+i];W[t]+=W[f];if(ae>AE[t])AE[t]=ae;k++}
  if(!k)break;let nw=0;for(let i=0;i<nt;i++){let a=T[i*3],b=T[i*3+1],c=T[i*3+2];if(neu[a]>=0)a=neu[a];if(neu[b]>=0)b=neu[b];if(neu[c]>=0)c=neu[c];if(pid[a]!==pid[b]&&pid[b]!==pid[c]&&pid[a]!==pid[c]){T[nw*3]=a;T[nw*3+1]=b;T[nw*3+2]=c;TG[nw++]=TG[i]}}
  T.length=nw*3;TG.length=nw;if(k<nt*.012)break}
  // Nach Gruppen geordnet ausgeben
  const ng=G?G.length:1,B=[];for(let g=0;g<ng;g++)B.push([]);for(let i=0;i<TG.length;i++)B[TG[i]].push(T[i*3],T[i*3+1],T[i*3+2]);out.push({I:(nv>65535?Uint32Array:Uint16Array).from([].concat(...B)),G:B.map(b=>b.length)})}
 return out}
const g0=(b,p)=>Math.log2(Math.hypot(Math.max(b.min.x-p[12],p[12]-b.max.x,0),Math.max(b.min.y-p[13],p[13]-b.max.y,0),Math.max(b.min.z-p[14],p[14]-b.max.z,0))+1)*3|0;// Entfernungsstufe eines Kastens
const LOD={E:[.003,.008,.02],vor:[],px:.54,// erlaubte Abweichung in Bildpunkten; unter Last mehr (applyQ)

 // Fernfassungen nach und nach zur Grafikkarte bringen, wenige je Bild. Sonst käme alles auf einmal, sobald man zoomt oder losläuft
 hoch(s,c){for(let i=0;i<4&&this.vor.length;i++){const [g,o]=this.vor.shift();if(!o.parent||!g.basis||!g.basis.oben)continue;/* nur, wenn die Eckpunkte schon oben sind */g.setDrawRange(0,0);try{for(const m of[].concat(o.material))R.renderBufferDirect(c,s,g,m,o,null)}finally{g.setDrawRange(0,Infinity)}}},Q:new WeakMap(),reihe:[],w:null,busy:null,k:0,aus:false,zw:-1,
 // Bildpunkte je Meter in einem Meter Abstand; einmal je Bild
 an(c){this.k=c.projectionMatrix.elements[5]*VIEW.h/2*Math.min(1,R.getPixelRatio());this.c=c.matrixWorld.elements},
 wahl(o,r,c,B){if(!B){const p=this.c;o._nah=Math.max(0,Math.log2(Math.hypot(c.x-p[12],c.y-p[13],c.z-p[14])-r+1)*3|0)}else o._nah=g0(B,this.c);const g=o.geometry.basis||o.geometry;let e=g.lod;if(e===undefined)e=this.neu(g,o);let l=0;if(e){const p=this.c;let d,s;
   if(B){const b=g.kasten,x=Math.max(b.min.x-p[12],p[12]-b.max.x,0),y=Math.max(b.min.y-p[13],p[13]-b.max.y,0),z=Math.max(b.min.z-p[14],p[14]-b.max.z,0);d=Math.sqrt(x*x+y*y+z*z);s=g.mass||1}
   else{const q=o.matrixWorld.elements;d=Math.hypot(c.x-p[12],c.y-p[13],c.z-p[14])-r;s=Math.sqrt(Math.max(q[0]*q[0]+q[1]*q[1]+q[2]*q[2],q[4]*q[4]+q[5]*q[5]+q[6]*q[6]))}
   const alt=o.geometry.stufe||0,n=e.length;for(let i=0;i<n;i++)if(this.E[i]*s*this.k<this.px*(i<alt?.92:1)*d)l=i+1;if(this.zw>=0)l=Math.min(this.zw,n);o.geometry=l?e[l-1]:g}else if(o.geometry!==g)o.geometry=g},
 // Nur feste, größere Formen. Gleiche Dreieckslisten (Gras in mehreren Gegenden) werden einmal berechnet
 neu(g,o){if(this.aus)return g.lod=null;const P=g.attributes.position,I=g.index,n=I?I.count:P.count;if(n<(o.isInstancedMesh?90:600)||P.version>0&&!(g.kasten&&g.groups.length)||P.usage!==THREE.StaticDrawUsage||P.isInterleavedBufferAttribute||g.morphAttributes.position||!o.isMesh||o.material&&(o.material.isShaderMaterial||o.material.transparent))return g.lod=null;// Wasser und Glas bleiben immer gleich
  for(let u=o;u&&!g.fein;u=u.parent)if(u.fein)g.fein=true;// Figuren und Haustiere: nur behutsam vereinfachen
  const key=I||P;let q=this.Q.get(key);if(!q){q={key,g,geo:[],U:this.muster(g,o)};this.Q.set(key,q);this.reihe.push(q);this.los()}g.wer=o;if(q.r){this.fertig(g,q);return g.lod}q.geo.push(g);return g.lod=null},
 // Texturlage nur mitgeben, wo ein Bild zu sehen ist
 muster(g,o){const u=g.attributes.uv,m=[].concat(o.material||[]);return u&&u.itemSize===2&&!u.isInterleavedBufferAttribute&&m.some(m=>m.feld||m.map&&m.map!==WHITE)?u.array:null},
 fertig(g,q){g.lod=q.r.map((a,i)=>{if(!a)return g;const l=new THREE.BufferGeometry();for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.setIndex(a.at);if(g.groups.length)a.G.reduce((s,c,j)=>{l.addGroup(s,c,g.groups[j].materialIndex);return s+c},0);g.boundingSphere||g.computeBoundingSphere();l.boundingSphere=g.boundingSphere;l.kasten=g.kasten;l.basis=g;l.stufe=i+1;if(g.wer&&q.r.indexOf(a)===i)this.vor.push([l,g.wer]);return l});g.wer=null;
  if(!g.lodFrei){g.lodFrei=1;g.addEventListener('dispose',()=>{for(const l of g.lod||[])if(l!==g)l.dispose()})}},
 // Nach dem Laden: alles Sichtbare vormerken, das Größte zuerst, damit beim ersten Zoomen schon alles bereitliegt
 alles(w){const n=g=>g.index?g.index.count:0;w.traverseVisible(o=>{if(o.isMesh&&o.geometry.lod===undefined&&!o.geometry.basis){this.halt=true;this.neu(o.geometry,o)}});this.halt=false;this.reihe.sort((a,b)=>n(b.g)-n(a.g));this.los()},
 los(){if(this.halt||this.busy||!this.reihe.length||this.aus)return;try{if(!this.w){const u=URL.createObjectURL(new Blob([schlank.toString()+';onmessage=e=>{const d=e.data;let r=null;try{r=schlank(...d)}catch(x){}postMessage(r)}'],{type:'text/javascript'}));this.w=new Worker(u);this.w.onmessage=e=>this.da(e.data);this.w.onerror=()=>{this.aus=true;this.w.terminate()}}
   const q=this.busy=this.reihe.shift(),g=q.g,a=g.attributes,f=k=>a[k]&&a[k].itemSize>=3&&!a[k].isInterleavedBufferAttribute?a[k].itemSize===3?a[k].array:null:null,I=g.index?g.index.array:Uint32Array.from({length:a.position.count},(_,i)=>i),E=g.fein?this.E.map(x=>x*.3):this.E;
   this.w.postMessage([f('position'),f('normal'),f('color'),I,g.groups.length?g.groups.map(x=>[x.start,x.count]):null,E,!!g.kasten&&g.groups.length>0,g.groups.length?1.1:3,g.groups.length?.004:.06,q.U])}catch(e){this.aus=true}},
 da(r){const q=this.busy;this.busy=null;const n=q.g.index?q.g.index.count:q.g.attributes.position.count;let v=n;q.r=(r||[]).map(a=>{if(a.I.length>v*.8)return null;v=a.I.length;a.at=new THREE.BufferAttribute(a.I,1);return a});
  // Bringt eine Stufe nichts, gilt die davor
  for(let i=1;i<q.r.length;i++)if(!q.r[i])q.r[i]=q.r[i-1];if(!q.r.some(Boolean))q.r=[];for(const g of q.geo)if(q.r.length)this.fertig(g,q);q.geo=[];q.g=null;this.los()}};
// Ortsangaben nur neu berechnen, wenn sich wirklich etwas bewegt hat; Häuser, Deko und Steine stehen ja still
{const O=THREE.Object3D.prototype,U0=O.updateMatrix,add=O.add,rem=O.remove;O.updateMatrix=function(){const p=this.position,q=this.quaternion,s=this.scale,m=this._ort;
  if(!m)this._ort=[p.x,p.y,p.z,q._x,q._y,q._z,q._w,s.x,s.y,s.z];
  else if(m[0]===p.x&&m[1]===p.y&&m[2]===p.z&&m[3]===q._x&&m[4]===q._y&&m[5]===q._z&&m[6]===q._w&&m[7]===s.x&&m[8]===s.y&&m[9]===s.z)return;
  else{m[0]=p.x;m[1]=p.y;m[2]=p.z;m[3]=q._x;m[4]=q._y;m[5]=q._z;m[6]=q._w;m[7]=s.x;m[8]=s.y;m[9]=s.z}U0.call(this)};
 O.add=function(o){if(arguments.length===1&&o&&o.isObject3D)o.matrixWorldNeedsUpdate=true;return add.apply(this,arguments)};
 O.remove=function(o){if(arguments.length===1&&o&&o.isObject3D)o.matrixWorldNeedsUpdate=true;return rem.apply(this,arguments)}}
for(const [k,a,b] of[['points','#include <project_vertex>',THREE.ShaderChunk.project_vertex],['sprite','vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );',`vec4 mvPosition;{vec4 w=modelMatrix*vec4(0.,0.,0.,1.);${CURVE_GLSL.replace('-cameraPosition.xz','+(viewMatrix[3].xyz*mat3(viewMatrix)).xz')}mvPosition=viewMatrix*w;}`]]){const L=THREE.ShaderLib[k];L.uniforms.uVM={value:BLICK};L.vertexShader='uniform mat4 uVM[1];\n'+L.vertexShader.replace(a,b.replace(/viewMatrix/g,'uVM[0]'))}

// ================= Daten =================
const ITEMS={
 wood:{n:'Holz',p:30,cat:'res'},stone:{n:'Stein',p:40,cat:'res'},apple:{n:'Apfel',p:60,cat:'res'},pear:{n:'Birne',p:60,cat:'res'},
 shell:{n:'Muschel',p:80,cat:'res'},flower:{n:'Blume',p:40,cat:'res'},weed:{n:'Unkraut',p:10,cat:'res'},
 s_apple:{n:'Apfelsamen',p:45,kp:90,cat:'saat',baum:'apple'},s_pear:{n:'Birnensamen',p:45,kp:90,cat:'saat',baum:'pear'},s_oak:{n:'Eicheln',p:30,kp:60,cat:'saat',baum:'oak'},
 s_pine:{n:'Tannenzapfen',p:30,kp:60,cat:'saat',baum:'pine'},s_palm:{n:'Kokosnuss',p:60,kp:120,cat:'saat',baum:'palm'},
 s_blume:{n:'Wiesenblumen',p:20,kp:40,cat:'saat',blume:'blume'},s_tulpe:{n:'Tulpenzwiebeln',p:25,kp:50,cat:'saat',blume:'tulpe'},s_sonne:{n:'Sonnenblumen',p:30,kp:60,cat:'saat',blume:'sonne'},s_lavendel:{n:'Lavendelsamen',p:30,kp:60,cat:'saat',blume:'lavendel'},
 s_tomate:{n:'Tomatensamen',p:20,kp:40,cat:'saat',beet:'tomate'},s_karotte:{n:'Karottensamen',p:15,kp:30,cat:'saat',beet:'karotte'},s_kartoffel:{n:'Saatkartoffeln',p:15,kp:30,cat:'saat',beet:'kartoffel'},s_salat:{n:'Salatsamen',p:15,kp:30,cat:'saat',beet:'salat'},
 s_weizen:{n:'Weizenkörner',p:15,kp:30,cat:'saat',beet:'weizen'},s_erdbeere:{n:'Erdbeersamen',p:30,kp:60,cat:'saat',beet:'erdbeere'},s_kuerbis:{n:'Kürbiskerne',p:30,kp:60,cat:'saat',beet:'kuerbis'},
 tomate:{n:'Tomate',p:25,cat:'zutat'},karotte:{n:'Karotte',p:20,cat:'zutat'},kartoffel:{n:'Kartoffel',p:20,cat:'zutat'},salat:{n:'Salat',p:35,cat:'zutat'},weizen:{n:'Weizen',p:20,cat:'zutat'},erdbeere:{n:'Erdbeere',p:30,cat:'zutat'},kuerbis:{n:'Kürbis',p:90,cat:'zutat'},
 g_salat:{n:'Bunter Salat',p:150,cat:'essen'},g_tomsuppe:{n:'Tomatensuppe',p:160,cat:'essen'},g_kuersuppe:{n:'Kürbissuppe',p:260,cat:'essen'},g_eintopf:{n:'Gemüseeintopf',p:190,cat:'essen'},g_ofen:{n:'Ofenkartoffeln',p:120,cat:'essen'},g_fisch:{n:'Fisch mit Gemüse',p:280,cat:'essen'},
 g_brot:{n:'Frisches Brot',p:120,cat:'essen'},g_pizza:{n:'Tomatenpizza',p:200,cat:'essen'},g_spag:{n:'Spaghetti',p:180,cat:'essen'},g_erdtorte:{n:'Erdbeertorte',p:260,cat:'essen'},g_apfkuchen:{n:'Apfelkuchen',p:330,cat:'essen'},g_obst:{n:'Obstsalat',p:290,cat:'essen'},
 sardine:{n:'Sardine',a:'eine',p:90,cat:'fish',c:'#a9c2d2',s:.75,w:30},mackerel:{n:'Makrele',a:'eine',p:160,cat:'fish',c:'#5b8fb0',s:.9,w:25},
 perch:{n:'Barsch',a:'einen',p:240,cat:'fish',c:'#b9a95c',s:.95,w:20},puffer:{n:'Kugelfisch',a:'einen',p:380,cat:'fish',c:'#ecd27c',s:.8,w:11,puff:1},
 salmon:{n:'Lachs',a:'einen',p:520,cat:'fish',c:'#ee8f7e',s:1.15,w:10},tuna:{n:'Thunfisch',a:'einen',p:1200,cat:'fish',c:'#3e5f92',s:1.55,w:4},
 white:{n:'Kohlweißling',a:'einen',p:120,cat:'bug',c:'#fbfbf2',c2:'#9aa0a0',w:35},lemon:{n:'Zitronenfalter',a:'einen',p:180,cat:'bug',c:'#ffe55a',c2:'#e0a020',w:30},
 peacock:{n:'Tagpfauenauge',a:'ein',p:320,cat:'bug',c:'#d04a2e',c2:'#3a6ad8',w:20},morpho:{n:'Morphofalter',a:'einen',p:900,cat:'bug',c:'#2a92ff',c2:'#14245e',w:6}
};
const FURN={
 bed:{n:'Holzbett',p:1200,fp:[1,2],seat:.5},table:{n:'Runder Tisch',p:800,fp:[1,1]},chair:{n:'Holzstuhl',p:400,fp:[1,1],seat:.47},
 sofa:{n:'Sofa Mint',p:1500,fp:[2,1],seat:.5},lamp:{n:'Stehlampe',p:600,fp:[1,1]},plant:{n:'Zimmerpflanze',p:350,fp:[1,1]},
 shelf:{n:'Bücherregal',p:900,fp:[2,1]},rug:{n:'Runder Teppich',p:500,fp:[2,2],flat:1},radio:{n:'Retro-Radio',p:700,fp:[1,1]},
 aquarium:{n:'Aquarium',p:2000,fp:[2,1]},dresser:{n:'Kommode',p:700,fp:[1,1]},
 kitchen:{n:'Küche',p:1800,fp:[2,1]},campfire:{n:'Lagerfeuer',p:600,fp:[1,1]},bench:{n:'Parkbank',p:900,fp:[2,1],seat:.47},lantern:{n:'Laterne',p:700,fp:[1,1]},
 fence:{n:'Gartenzaun',p:150,fp:[1,1]},flowerbed:{n:'Blumenbeet',p:300,fp:[1,1]},fountain:{n:'Brunnen',p:3000,fp:[2,2]},
 parasol:{n:'Sonnenschirm',p:800,fp:[1,1]},gnome:{n:'Gartenzwerg',p:500,fp:[1,1]},mailbox:{n:'Briefkasten',p:400,fp:[1,1],special:1},
 starlamp:{n:'Sternlaterne',p:0,fp:[1,1],special:1}
};
// Zutaten je Gericht; fish = irgendein Fisch, der günstigste zuerst
const REZ={g_brot:{weizen:3},g_ofen:{kartoffel:3},g_salat:{salat:1,tomate:2,karotte:1},g_tomsuppe:{tomate:4},g_eintopf:{karotte:2,kartoffel:2,tomate:2},g_kuersuppe:{kuerbis:1,karotte:1,kartoffel:2},g_spag:{weizen:2,tomate:3},g_pizza:{weizen:3,tomate:3},g_fisch:{fish:1,kartoffel:2,karotte:1},g_obst:{apple:1,pear:1,erdbeere:3},g_erdtorte:{weizen:2,erdbeere:4},g_apfkuchen:{weizen:2,apple:3}};
// Ernte: Menge und ob die Pflanze danach weiterträgt
const ERNTE={tomate:[4,1],karotte:[3],kartoffel:[4],salat:[1],weizen:[4],erdbeere:[4,1],kuerbis:[1]};
const CL={
 hat:{none:{n:'Ohne Hut',p:0},capb:{n:'Kappe Blau',c:'#4f9fb0',p:600},cap:{n:'Kappe Rot',c:'#d5592f',p:600},beanie:{n:'Mütze Senf',c:'#e8b04a',p:700},
  straw:{n:'Strohhut',c:'#f0d48a',p:900},flower:{n:'Blumenkranz',c:'#ff9ec4',p:1200},crown:{n:'Festkrone',c:'#ffd24a',p:0,special:1}},
 top:{tee:{n:'T-Shirt Weiß',c:'#fff6e4',p:300},teem:{n:'T-Shirt Mint',c:'#8ccfb0',p:400},stripe:{n:'Streifenshirt',c:'#fff6e4',c2:'#4f9fb0',p:700,pat:'stripe'},
  hood:{n:'Hoodie Senf',c:'#e8b04a',p:1100,hood:1,ls:1},sweat:{n:'Pulli Rosa',c:'#f3a0a0',p:900,ls:1},dress:{n:'Sommerkleid',c:'#ffd36e',c2:'#ffffff',p:1400,dress:1,pat:'dots'},
  sailor:{n:'Matrosenhemd',c:'#fff6e4',c2:'#2f7f86',p:1000,collar:1},festive:{n:'Festgewand',c:'#b8487a',c2:'#ffd24a',dress:1,pat:'stars',p:0,special:1}},
 bot:{shorts:{n:'Jeansshorts',c:'#5f93a8',p:300},pants:{n:'Stoffhose Beige',c:'#d8c49a',p:600,long:1},skirt:{n:'Rock Kirschrot',c:'#c9443a',p:700,skirt:1},cargo:{n:'Cargohose Oliv',c:'#7a8a4a',p:800,long:1}},
 shoe:{sneaker:{n:'Sneaker Weiß',c:'#fff6e4',p:400},boots:{n:'Stiefel Braun',c:'#7a4a2a',p:800,tall:1},sandal:{n:'Sandalen',c:'#c88a4a',p:350},rain:{n:'Gummistiefel Gelb',c:'#f6b93b',p:900,tall:1}}
};
const SLOTN={hat:'Hüte',top:'Oberteile',bot:'Unterteile',shoe:'Schuhe'};
const SKINS=['#ffe3cc','#f6c9a0','#e0a878','#b87a50','#7d5236'];
const HAIRC=['#3a2a20','#6b4226','#b5702e','#e8c070','#f2e6d0','#e06a5a','#6aa6e8','#b48ae0'];
const HAIRC2=['#ffb3c7','#8fe3c6','#c3aaff','#d9dee6','#2fa8b0','#ff8a3d'],HCOL_P=300;
const HAIR={kurz:{n:'Kurzhaar',g:'m'},seite:{n:'Seitenscheitel',g:'m'},stoppel:{n:'Stoppelschnitt',g:'m'},wuschel:{n:'Wuschelkopf',g:'m'},scheitel:{n:'Mittelscheitel',g:'m'},glatze:{n:'Glatze',g:'m'},
 bob:{n:'Bob',g:'w'},lang:{n:'Lang & offen',g:'w'},zopf:{n:'Ponytail',g:'w'},
 undercut:{n:'Undercut',g:'m',p:800,day:1},quiff:{n:'Quiff',g:'m',p:800,day:1},mittel:{n:'Schulterlang',g:'w',p:700,day:1},dutt:{n:'Dutt',g:'w',p:600,day:1},zoepfe:{n:'Zwei Zöpfe',g:'w',p:800,day:1},
 manbun:{n:'Männerdutt',g:'m',p:900,day:2},surfer:{n:'Surfer-Look',g:'m',p:900,day:2},igel:{n:'Igelfrisur',g:'m',p:700,day:2},locken:{n:'Lockenkopf',g:'u',p:900,day:2},
 iro:{n:'Irokese',g:'m',p:1000,day:3},tolle:{n:'Tolle',g:'m',p:1200,day:3},afro:{n:'Afro',g:'u',p:1200,day:4},locs:{n:'Locs',g:'u',p:1300,day:4},
 wellen:{n:'Lange Wellen',g:'w',p:1500,day:5},buns:{n:'Doppeldutt',g:'w',p:1500,day:7},flecht:{n:'Flechtzopf',g:'w',fest:1}};
const HAIR_FREE=['kurz','seite','stoppel','wuschel','scheitel','glatze','bob','lang','zopf'];
const GENDER={m:'Männlich',w:'Weiblich',d:'Divers'};
const EYEC=['#4a3020','#3a6ad8','#3f9a5e','#7f8a96','#c08a30','#7a4ab0'];
const BODY={schlank:'Schlank',duenn:'Dünn',trainiert:'Trainiert',normal:'Normal',curvy:'Curvy',chubby:'Chubby'};
const BEARD={none:'Ohne',stoppel:'Dreitagebart',schnurr:'Schnurrbart',kinn:'Kinnbart',voll:'Vollbart'};
const ACC={none:'Ohne',brille:'Runde Brille',eckig:'Eckige Brille',sonne:'Sonnenbrille'};
const hairSort=g=>Object.keys(HAIR).sort((a,b)=>{const r=k=>g==='d'?0:HAIR[k].g===g?0:HAIR[k].g==='u'?1:2;return r(a)-r(b)});
const EYES={rund:'Rund',froh:'Fröhlich',sanft:'Sanft',funkel:'Funkelnd',wimpern:'Wimpern'};
const WALLS=[{n:'Creme',a:'#fff0d6',b:'#f3d9ae',k:'plaster'},{n:'Mintstreifen',a:'#f3f0d6',b:'#b9d8b4',k:'stripe'},{n:'Rosa Punkte',a:'#ffe3d2',b:'#f3a08c',k:'dots'},{n:'Holzvertäfelung',a:'#c27a42',b:'#8a4f29',k:'wood'},{n:'Abendhimmel',a:'#f9b294',b:'#ffe9cc',k:'cloud'},{n:'Ziegel',a:'#d5703f',b:'#f3dcb4',k:'brick'}];
const FLOORS=[{n:'Holzdielen',a:'#c98a50',b:'#9a5c30',k:'plank'},{n:'Schachbrett',a:'#fff0d6',b:'#d98a5c',k:'check'},{n:'Teppich',a:'#e39a78',b:'#d98560',k:'soft'},{n:'Fliesen',a:'#f6e0b8',b:'#cfa878',k:'tile'},{n:'Dunkles Holz',a:'#8a5230',b:'#653618',k:'plank'}];

// ================= Insel-Geometrie =================
const R0=25;
function islandR(a){return R0+2.6*Math.sin(3*a+.5)+1.8*Math.cos(5*a+1.3)+1.1*Math.sin(7*a)}
function edgeI(x,z){return islandR(Math.atan2(z,x))-Math.hypot(x,z)}
const LAND=.95;// Höhe der Wiese über dem Meer
const COVES=[[.12,.42],[2.75,.46]];// Sandbuchten: Winkel, halbe Breite
const cliffK=a=>{let k=1;for(const [c,w] of COVES){const d=Math.abs(Math.atan2(Math.sin(a-c),Math.cos(a-c)));k=Math.min(k,sstep(w*.7,w,d))}return k};
const bridgeY=z=>LAND+.02+.3*Math.cos(clamp(z/3,-1,1)*PI/2);
let PIER=null;// {x,z:Mitte,z0,z1}
const RIV=[[27,-11],[17,-10.5],[10,-12.5],[4,-13.5],[-3,-12.2],[-9,-14],[-15,-16.5],[-28,-16]],RW=1.6;
function segD(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,h=clamp(((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(px-ax-dx*h,pz-az-dz*h)}
function polyD(x,z,p){let d=1e9;for(let i=0;i<p.length-1;i++)d=Math.min(d,segD(x,z,p[i][0],p[i][1],p[i+1][0],p[i+1][1]));return d}
const riverE=(x,z)=>polyD(x,z,RIV)-RW;
function edge(x,z){return Math.min(edgeI(x,z),riverE(x,z))}
// begehbarer Bereich: an Felsen endet er an der Grasnarbe, in den Buchten im flachen Wasser
function walkE(x,z){return Math.min(edgeI(x,z)-lerp(-.15,.8,cliffK(Math.atan2(z,x))),riverE(x,z)-.22)}
const BRIDGES=[{x:0,z:-12.76},{x:14,z:-11.36}];
function onBridge(x,z){if(PIER&&Math.abs(x-PIER.x)<.86&&z>PIER.z0-.7&&z<PIER.z1-.2)return PIER;for(const b of BRIDGES)if(Math.abs(x-b.x)<1.0&&Math.abs(z-b.z)<3.05)return b;return null}
// Wege: Stützpunkte, zu weichen Kurven verdichtet. Jeder endet unter der Türschwelle eines Hauses, Zeltes oder Standes.
const PATHS=[
 [[0,-1.5],[-3,2.2],[-3.9,5.6],[-5,8],[-6.4,8.3],[-6.7,7],[-6.76,6.5]],// eigenes Haus
 [[0,-1.5],[5,-2],[7.6,-1.6],[9,-2],[9,-3.1]],// Kikis Laden
 [[0,-1.5],[-6,-2.4],[-10,-2.3],[-11.5,-2.9],[-11.74,-4.2],[-11.8,-4.6]],// Mira
 [[0,-1.5],[5,2.4],[7.9,6],[8.7,9.3],[10.2,10.3],[10.7,9],[10.77,8.4]],// Bruno
 [[0,-1.5],[.2,4],[-.4,10],[-.1,14.4],[1,16.3],[2.4,16.2],[2.77,14.9],[2.82,14.4]],// Pip
 [[0,-1.5],[3.2,-5.6],[0,-9.7]],
 [[0,-15.8],[.1,-19],[0,-22],[0,-23.4]],// Leuchtturm
 [[0,-1.5],[-7,1],[-10.8,3],[-12.2,5.6],[-13.4,6.7],[-14.5,6.4],[-14.74,5],[-14.8,4.5]],// Salon
 [[14,-8.3],[12.7,-5],[11.4,-2.4],[9.8,-1.6],[7.6,-1.6]],[[14,-14.4],[8,-18],[1,-21.6],[0,-22.4]]
].map(p=>{const c=new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(q[0],0,q[1])),false,'centripetal'),o=[],n=(p.length-1)*6;for(let i=0;i<=n;i++){const v=c.getPoint(i/n);o.push([v.x,v.z])}return o});
const PBOX=PATHS.map(p=>[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))]);
const pathD=(x,z)=>{let d=9;PATHS.forEach((p,i)=>{const b=PBOX[i];if(Math.max(b[0]-x,x-b[1],b[2]-z,z-b[3])<d)d=Math.min(d,polyD(x,z,p))});return d};
function n2(x,z){return Math.sin(x*.35+Math.cos(z*.27))*.5+Math.sin(z*.31+x*.13)*.5}
function hAt(x,z){const e=edgeI(x,z);const pf=sstep(5,8,Math.hypot(x,z+1.5))*sstep(.6,2,pathD(x,z));let h;const nz=n2(x,z)*.07*pf;if(e>3.4)h=LAND+nz;else{const k=cliffK(Math.atan2(z,x)),t=clamp(e/3.4,0,1),bh=e>0?.04+(LAND-.04)*t*t*(3-2*t)+(t>.8?nz*(t-.8)*5:0):Math.max(-2.6,.04+e*.42),ch=e>.6?LAND+nz*sstep(.6,1.6,e):e>.12?lerp(-.7,LAND,(e-.12)/.48):Math.max(-2.6,-.7+(e-.12)*.6);h=lerp(bh,ch,k)}
 const er=riverE(x,z);if(er<.08){const hr=er>-.22?lerp(h,-.95,sstep(.08,-.22,er)):Math.max(-1.25,-.95+(er+.22)*.25);if(hr<h)h=hr}
 if(e>2.5)h+=platH(x,z);return h}
const PLAT={x:14,z:13.6},RAMPU=(()=>{const l=Math.hypot(-1,-.15);return[-1/l,-.15/l]})();
const platR=a=>3.9+.45*Math.sin(3*a+.4);
function platOff(x,z){const dx=x-PLAT.x,dz=z-PLAT.z;if(dx*dx+dz*dz>81)return 0;const d=Math.hypot(dx,dz),pe=platR(Math.atan2(dz,dx))-d;let o=pe>=0?1.6:pe>-.22?1.6*(1+pe/.22):0;
 const along=dx*RAMPU[0]+dz*RAMPU[1],lat=Math.abs(-dx*RAMPU[1]+dz*RAMPU[0]),s=along-platR(Math.atan2(RAMPU[1],RAMPU[0]));if(lat<1&&s>-1&&s<3.6)o=Math.max(o,1.6*clamp(1-(s+.1)/3.4,0,1));return o}
// Aufgang: Natursteintreppe zwischen gemauerten Wangen. s = Abstand vom Plateaurand nach außen, l = quer dazu
const AUF=(()=>{const [a,b]=RAMPU,R=platR(Math.atan2(b,a));return{R,n:9,d:3.4/9,h:1.6/9,w:1.2,x:PLAT.x+a*R,z:PLAT.z+b*R,ry:Math.atan2(-b,a)}})();
const aufS=(x,z)=>{const dx=x-AUF.x,dz=z-AUF.z;return[dx*RAMPU[0]+dz*RAMPU[1],-dx*RAMPU[1]+dz*RAMPU[0]]},aufP=(s,l)=>[AUF.x+RAMPU[0]*s-RAMPU[1]*l,AUF.z+RAMPU[1]*s+RAMPU[0]*l];
// Weg von Brunos Haus zur Treppe und oben ein Stück weiter
const AUFWEG=(()=>{const c=new THREE.CatmullRomCurve3([[8.3,7.8],[7.8,9.5],[6.75,10.9],[6.2,12],[6.45,12.55],aufP(3.3,0),aufP(1.6,0),aufP(-.4,0),[11.5,12.9],[12,12.2]].map(q=>new THREE.Vector3(q[0],0,q[1])),false,'centripetal');return c.getPoints(54).map(v=>[v.x,v.z])})();
const DAWA=-.42,DAWEG=[[8.15,3.1],[7.72,4.05],[7.35,4.75]],wegDaw=(x,z)=>polyD(x,z,DAWEG);
const COLA=-.62,COLWEG=[[15.75,-2.45],[14.6,-2.35],[13,-2.6],[11.6,-2.5]],wegCole=(x,z)=>polyD(x,z,COLWEG);
const wegD=(x,z)=>Math.min(x>9&&x<18&&z>-6&&z<1?polyD(x,z,COLWEG):9,pathD(x,z),x>5&&x<10&&z>1&&z<7?polyD(x,z,DAWEG):9,x>4&&x<14&&z>6&&z<15?polyD(x,z,AUFWEG):9);
// Gelände unter der Treppe: liegt etwas tiefer als die Stufen
function platH(x,z){const dx=x-PLAT.x,dz=z-PLAT.z;if(dx*dx+dz*dz>81)return 0;const d=Math.hypot(dx,dz),pe=platR(Math.atan2(dz,dx))-d;let o=pe>=0?1.6:pe>-.22?1.6*(1+pe/.22):0;const [s,l]=aufS(x,z);if(Math.abs(l)<1.2&&s>-.5&&s<3.6)o=Math.max(o,1.6*clamp(1-(s+.1)/3.4,0,1)-.14);return o}
const aufT=(s,l)=>Math.abs(l)<=.95&&s>-.12&&s<3.5;// auf den Stufen
// Treppenwangen und Felsrand: hier kommt niemand hindurch
function aufWand(x,z){const dx=x-PLAT.x,dz=z-PLAT.z;if(dx*dx+dz*dz>81)return false;const [s,l]=aufS(x,z),a=Math.abs(l);if(a<=.95&&s>-1&&s<3.9)return false;if(a<1.78&&s>-.3&&s<3.85)return true;const pe=platR(Math.atan2(dz,dx))-Math.hypot(dx,dz);return pe<.16&&pe>-.5}
const aufFrei=(x,z,m=0)=>{const [s,l]=aufS(x,z);return!(Math.abs(l)<1.65+m&&s>-.55-m&&s<3.9+m)};
const PR=5.1,PLATZ=LAND+.045;// Oberkante des Hauptplatzes: flach genug, dass Laternen und Füße nicht darin versinken
function gY(x,z){if(x>5&&z>8){const [s,l]=aufS(x,z);if(aufT(s,l)){const g=(3.3-s)/AUF.d+.12,f=Math.floor(g);return Math.max(hAt(x,z),LAND+.02+AUF.h*clamp(f+1+sstep(.5,1,g-f),0,AUF.n))}if(aufWand(x,z))return LAND+2.2}const b=onBridge(x,z);return b?b===PIER?LAND+.06:Math.max(hAt(x,z),bridgeY(z-b.z)):Math.hypot(x,z+1.5)<PR?PLATZ:hAt(x,z)}
const LHA=-PI/2,LH=[Math.cos(LHA)*(islandR(LHA)-5.5),Math.sin(LHA)*(islandR(LHA)-5.5)];
const POS={plaza:[0,-1.5],holmTent:[0,-6.2],board:[-3.4,-3.4],house:[-7,5],shop:[9,-4],mira:[-12,-6],bruno:[11,7],pip:[3,13],salon:[-15,3],flor:[-8.2,-5],dawson:[8.9,1.4],cole:[17.3,-4.5],lh:LH};
const RX=400,RZ=0;// Innenraum

// ================= Renderer & Szene =================
const cv=$('#gl');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.94;
{const rb=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,o,q){(g.basis||g).oben=true;rb.call(R,c,s,g,m,o,q)}}
R.debug.checkShaderErrors=false;// Prüfen hält das Laden an
const scene=new THREE.Scene();scene.onBeforeRender=blickAn;scene.onAfterRender=(r,s,c)=>{SICHT.akt=false;if(LOD.vor.length)LOD.hoch(s,c)};
// Nahes zuerst, dann der Boden, zuletzt der Himmel: Verdecktes muss die Grafikkarte nicht ausrechnen
R.setOpaqueSort((a,b)=>a.renderOrder-b.renderOrder||(a.object._nah||0)-(b.object._nah||0)||a.program.id-b.program.id||a.material.id-b.material.id||a.z-b.z||a.id-b.id);
scene.fog=new THREE.Fog(0xffe0bd,60,200);
const cam=new THREE.PerspectiveCamera(30,1,.4,1000);
const U={t:{value:0}};scene.add(cam);
const tint=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshBasicMaterial({color:0xffffff,blending:THREE.MultiplyBlending,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));tint.position.z=-.6;tint.renderOrder=999;tint.frustumCulled=false;cam.add(tint);const TINT=C('#d9d2ea');
const hemi=new THREE.HemisphereLight(0xffffff,0x8a7a5a,.7);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2.4);
scene.add(sun);scene.add(sun.target);
const roomLight=new THREE.PointLight(0xffe2b8,1,14,2);roomLight.position.set(RX,2.6,RZ);scene.add(roomLight);
const lhLight=new THREE.PointLight(0xffe2a0,0,30,2);scene.add(lhLight);

// Himmel
// Rauschtextur für Wolken: R = weiche Schwaden, G = bauschige Ballen (kachelbar)
const cloudN=canvasTex(256,256,(x,s)=>{const r=mulberry(77),im=x.createImageData(s,s),D=im.data,G=n=>{const a=new Float32Array(n*n);for(let i=0;i<a.length;i++)a[i]=r();return a},g=[4,8,16,32,64].map(n=>[n,G(n)]),w=[[7,G(7),G(7)],[15,G(15),G(15)]],f=v=>v*v*(3-2*v);
 for(let j=0;j<s;j++)for(let i=0;i<s;i++){let v=0,am=.5;for(const [n,a] of g){const X=i/s*n,Y=j/s*n,x0=X|0,y0=Y|0,u=f(X-x0),q=f(Y-y0),x1=(x0+1)%n,y1=(y0+1)%n;v+=am*lerp(lerp(a[y0*n+x0],a[y0*n+x1],u),lerp(a[y1*n+x0],a[y1*n+x1],u),q);am*=.5}
  let b=0,k=.68;for(const [n,a,c] of w){const X=i/s*n,Y=j/s*n,x0=X|0,y0=Y|0;let m=9;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const h=((y0+q+n)%n)*n+(x0+p+n)%n,dx=x0+p+a[h]-X,dy=y0+q+c[h]-Y;m=Math.min(m,dx*dx+dy*dy)}b+=k*Math.max(0,1-m*1.15);k=.32}
  const o=(j*s+i)*4;D[o]=v*262;D[o+1]=b*255;D[o+2]=0;D[o+3]=255}x.putImageData(im,0,0)},[1,1]);
const MOOND=new THREE.Vector3(.3,-.012,-.95).normalize();
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunD:{value:new THREE.Vector3(0,1,0)},sunC:{value:new THREE.Color()},warm:{value:new THREE.Color()},cL:{value:new THREE.Color()},cS:{value:new THREE.Color()},moonD:{value:MOOND},uN:{value:cloudN},uT:U.t,uNi:{value:0},uSun:{value:1}},
vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform vec3 top,hor,sunC,sunD,warm,cL,cS,moonD;uniform sampler2D uN;uniform float uT,uNi,uSun;varying vec3 vP;
float dens(vec2 p){vec2 w=-vec2(uT*.0016,uT*.0007);float a=texture2D(uN,p*.17+w).r,b=texture2D(uN,p*.4+w*1.6).g,c=texture2D(uN,p*1.05+w*2.4).g,e=texture2D(uN,p*2.7+w*4.).r;return a*.62+b*.24+c*.1+e*.07;}
// Die Insel wölbt sich nach hinten weg, der sichtbare Horizont liegt darum tiefer
void main(){vec3 d=normalize(vP);float m=max(dot(d,moonD),0.);d=normalize(d+vec3(0.,.15,0.));float h=max(d.y,0.),s=max(dot(d,sunD),0.);
vec3 c=mix(hor,top,1.-exp(-h*5.2));
float az=.5+.5*dot(normalize(d.xz+vec2(1e-4)),normalize(sunD.xz));c+=warm*(az*az*exp(-h*4.5)+.35*exp(-h*9.));
float glow=pow(s,9.)*.13+pow(s,90.)*.3;c+=sunC*glow*uSun;
// Milchstraße
float mw=exp(-pow(dot(d,vec3(.55,.42,.72))*3.6,2.));c+=uNi*mw*vec3(.035,.04,.075)*(.4+2.4*texture2D(uN,d.xz*1.3+d.y).r*texture2D(uN,d.xy*2.7).g);
c+=uNi*vec3(.16,.19,.3)*(pow(m,26.)*.35+pow(m,300.)*.7);
c+=sunC*smoothstep(.99905,.99935,s)*1.6*uSun;
// Schleierwolken weit oben, darunter Haufenwolken mit Licht- und Schattenseite
vec2 p=d.xz/(h+.2);float ci=texture2D(uN,vec2(p.x*.09+p.y*.05,p.y*.42-p.x*.08)-uT*.0004).r*texture2D(uN,p*.09+.4).r;
c=mix(c,cL,smoothstep(.2,.5,ci)*.42*smoothstep(.02,.16,h)*(1.-uNi*.75));
float n=dens(p)-.17*(texture2D(uN,p*.052+vec2(.13,.62)-uT*.0006).r-.36),a=smoothstep(.525,.62,n);if(a>.001){vec2 l=normalize(sunD.xz+vec2(1e-4))*.16;float k=clamp(.62+(dens(p)-dens(p+l))*4.2-(n-.56)*1.1,0.,1.);vec3 w=mix(cS,cL,k);w+=sunC*(pow(s,12.)*.35*(1.-a*.6))*uSun;w=mix(w,hor,exp(-h*15.)*.6);c=mix(c,w,a*(.94-.3*uNi)*smoothstep(.0,.045,h));}
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.*(.25+c);
gl_FragColor=vec4(c,1.);
#include <encodings_fragment>
}`});
const skyG=new THREE.Group();scene.add(skyG);
{const h=new THREE.Mesh(new THREE.SphereGeometry(450,32,16),skyMat);h.renderOrder=900;skyG.add(h)}// zuletzt: nur dort rechnen, wo wirklich Himmel zu sehen ist
const starGeo=new THREE.BufferGeometry();{const a=[],q=[],r=mulberry(9);for(let i=0;i<1100;i++){const th=r()*TAU,ph=Math.acos(-.14+r()*1.1),v=new THREE.Vector3(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th)),b=.18+.82*Math.pow(r(),2.4),w=r();if(v.dot(MOOND)>.994)continue;a.push(v.x*420,v.y*420,v.z*420);q.push(b*(w<.25?1:.82),b*.88,b*(w>.6?1:.8))}starGeo.setAttribute('position',new THREE.Float32BufferAttribute(a,3));starGeo.setAttribute('color',new THREE.Float32BufferAttribute(q,3))}
const starMat=new THREE.PointsMaterial({size:2.4,sizeAttenuation:false,color:0xffffff,vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,opacity:0,fog:false,depthWrite:false});starMat.defines={NOCURVE:''};
skyG.add(new THREE.Points(starGeo,starMat));
// Mond mit Meeren und Kratern
const discMat=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,map:canvasTex(256,256,(x,s)=>{const r=mulberry(5),c=s/2,q=x.createRadialGradient(c*.8,c*.75,s*.05,c,c,c);q.addColorStop(0,'#fffbee');q.addColorStop(.75,'#efe6d2');q.addColorStop(1,'#cfc6bd');x.fillStyle=q;x.fillRect(0,0,s,s);x.filter='none';
 for(const [u,v,w] of[[.36,.34,.13],[.52,.28,.1],[.3,.52,.12],[.62,.42,.09],[.46,.5,.08],[.68,.6,.06]])for(let i=0;i<14;i++){x.fillStyle='rgba(150,146,158,.07)';x.beginPath();x.ellipse((u+(r()-.5)*w)*s,(v+(r()-.5)*w)*s,w*s*(.4+r()*.5),w*s*(.35+r()*.4),r()*3,0,TAU);x.fill()}
 for(let i=0;i<46;i++){const X=r()*s,Y=r()*s,k=1.5+r()*r()*8;x.fillStyle='rgba(140,134,144,.25)';x.beginPath();x.arc(X,Y,k,0,TAU);x.fill();x.fillStyle='rgba(255,253,244,.4)';x.beginPath();x.arc(X+k*.25,Y+k*.25,k*.75,0,TAU);x.fill()}})});discMat.defines={NOCURVE:''};
const moon=new THREE.Mesh(new THREE.CircleGeometry(19,48),discMat);moon.position.copy(MOOND).multiplyScalar(400);moon.lookAt(0,0,0);moon.renderOrder=-1;skyG.add(moon);

// Wasser
const waterMat=new THREE.ShaderMaterial({transparent:true,fog:false,uniforms:{uT:U.t,uShallow:{value:C('#8fe3cf')},uDeep:{value:C('#2f9f98')},uSky:{value:new THREE.Color()},uTop:{value:new THREE.Color()},uL:{value:new THREE.Vector3(0,1,0)},uLc:{value:new THREE.Color()},uLw:{value:LICHT.w},uDay:{value:1},uRiv:{value:RIV.map(p=>new THREE.Vector2(p[0],p[1]))}},
vertexShader:`uniform float uT;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=sin(w.x*.6+uT*1.3)*.03+cos(w.z*.5+uT*1.1)*.03;vW=w.xyz;${CURVE_GLSL}gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform float uT,uDay;uniform vec3 uShallow,uDeep,uSky,uTop,uL,uLc;uniform vec2 uRiv[8];uniform vec4 uLw[${LN}];varying vec3 vW;
float R(float a){return 25.+2.6*sin(3.*a+.5)+1.8*cos(5.*a+1.3)+1.1*sin(7.*a);}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float sd(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}
void main(){float d=length(vW.xz);float ei=R(atan(vW.z,vW.x))-d;
float rd=1e3;for(int i=0;i<7;i++){rd=min(rd,sd(vW.xz,uRiv[i],uRiv[i+1]));}float er=rd-1.6;
bool riv=er<ei;float e=min(ei,er);
float depth=riv?clamp(-er/2.,0.,1.)*.42:clamp(-ei/10.,0.,1.);
vec3 col=mix(uShallow,uDeep,pow(depth,.6));
vec2 fl=riv?vec2(uT*.55,uT*.12):vec2(uT*.25,uT*.18);
float n=ns(vW.xz*.9+fl)*.6+ns(vW.xz*2.3+(riv?vec2(uT*1.5,uT*.3):vec2(-uT*.3,0.)))*.4;
col+=vec3(.05,.07,.07)*(n-.5)*2.;
float sp=smoothstep(.88,.97,ns(vW.xz*3.6+(riv?vec2(uT*2.2,uT*.4):vec2(uT*.5,-uT*.4))))*.55*uDay;col+=vec3(sp);
float fe=riv?e*2.4:e;
float band=(1.-smoothstep(-.3,0.,fe))*smoothstep(-1.3,-.4,fe);
float wave=.5+.5*sin(fe*6.-uT*1.7+n*2.5);
float foam=clamp(band*smoothstep(.45,.75,wave)*(riv?.55:1.)+smoothstep(-.28,0.,fe),0.,1.);
float sw=ns(vW.xz*vec2(.32,.55)+vec2(uT*.06,uT*.04))+.35*ns(vW.xz*1.1-uT*.08);float ln=1.-smoothstep(.0,.028,abs(fract(sw*3.2)-.5));ln*=smoothstep(.35,.7,ns(vW.xz*.23+7.));col=mix(col,vec3(1.,.99,.92),ln*.5);
col=mix(col,vec3(1.,.98,.92),foam*.9);
col=mix(col,uSky,smoothstep(45.,110.,d)*.6);
float a=mix(.6,.97,1.-smoothstep(-3.5,0.,fe));a=max(a,foam);
// Am Sandstrand läuft das Wasser dünn aus, bevor es auf das grobe Bodennetz trifft: keine Zacken an der Wasserlinie
if(!riv){float an=atan(vW.z,vW.x),bk=0.;${COVES.map(([c,w])=>`bk=max(bk,1.-smoothstep(${(w*.7).toFixed(3)},${w.toFixed(3)},abs(atan(sin(an-${c.toFixed(3)}),cos(an-${c.toFixed(3)})))));`).join('')}
float t=clamp(e/3.4,0.,1.),bo=e>0.?.04+.91*t*t*(3.-2.*t):.04+e*.42;a*=mix(1.,smoothstep(.004,.055,vW.y-bo+(n-.5)*.03),bk);}
col*=mix(vec3(.42,.36,.5),vec3(1.),uDay);
// Spiegelung: Himmel an flachen Blicken, glitzernde Bahn von Sonne oder Mond, warme Streifen der Laternen
vec3 V=cameraPosition-vW;float vl=length(V);V/=vl;vec2 gp=vW.xz*1.5+fl;float g0=ns(gp);vec2 g=vec2(g0-ns(gp+vec2(.4,0.)),g0-ns(gp+vec2(0.,.4)))*mix(.75,.3,smoothstep(20.,80.,vl));
vec3 N=normalize(vec3(g.x,1.,g.y)),r=reflect(-V,N);float fr=1.-max(dot(V,N),0.);fr*=fr;fr=.05+.55*fr*fr;float nf=1.-foam*.8;
col=mix(col,mix(uSky,uTop,clamp(r.y*1.3,0.,1.)),fr*nf);
float s=max(dot(r,uL),0.);vec3 li=uLc*(pow(s,260.)*1.3+pow(s,28.)*.16);
if(uLw[0].w>0.)for(int i=0;i<${LN};i++){vec3 q=uLw[i].xyz-vW;float d=dot(q,q);li+=vec3(1.,.44,.1)*uLw[i].w*.55*pow(max(dot(r,q)*inversesqrt(d),0.),11.)/(1.+d*.035);}
col+=li*nf;
gl_FragColor=vec4(col,clamp(a+dot(li,vec3(.3))*min(a*3.,1.),0.,1.));
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
{const w=new THREE.Mesh(new THREE.PlaneGeometry(260,260,120,120).rotateX(-PI/2),waterMat);w.renderOrder=2;scene.add(w)}

// ================= Oberflächen =================
// Graustufen-Texturen, die mit jeder Farbe kombiniert werden. Ihre Helligkeit formt im Shader zugleich ein feines Relief.
const TXD={
 stein:[512,[1,1],(x,s)=>{x.fillStyle='#dedbd6';x.fillRect(0,0,s,s);const r=mulberry(61),W=f=>{for(const o of[-s,0,s])for(const q of[-s,0,s]){x.save();x.translate(o,q);f();x.restore()}};
  for(let i=0;i<70;i++){const a=r()*s,b=r()*s,q=24+r()*70,d=r()<.5;W(()=>{const g=x.createRadialGradient(a,b,0,a,b,q);g.addColorStop(0,d?'rgba(120,100,84,.26)':'rgba(255,252,244,.45)');g.addColorStop(1,'rgba(200,190,180,0)');x.fillStyle=g;x.fillRect(a-q,b-q,q*2,q*2)})}
  for(let i=0;i<9;i++){const P=[];let a=r()*s,b=r()*s,d=r()*TAU;for(let k=0;k<10;k++){P.push([a,b]);d+=(r()-.5)*.9;a+=Math.cos(d)*15;b+=Math.sin(d)*15}W(()=>{for(const [c,o] of[['rgba(255,255,255,.5)',1.6],['rgba(80,64,54,.4)',0]]){x.strokeStyle=c;x.lineWidth=1.3;x.beginPath();P.forEach((q,k)=>k?x.lineTo(q[0]+o,q[1]+o):x.moveTo(q[0]+o,q[1]+o));x.stroke()}})}
  for(let i=0;i<260;i++){const a=r()*s,b=r()*s,q=1.5+r()*4;x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(a+1,b+1.4,q,q*.7,i,0,TAU);x.fill();x.fillStyle='rgba(96,80,68,.3)';x.beginPath();x.ellipse(a,b,q,q*.7,i,0,TAU);x.fill()}
  for(let i=0;i<9000;i++){x.fillStyle=pick(['rgba(84,70,60,.22)','rgba(255,255,255,.4)','rgba(150,120,90,.25)'],r);x.fillRect(r()*s,r()*s,1+r()*1.8,1+r()*1.8)}}],
 weave:[256,[4,4],(x,s)=>{x.fillStyle='#ededed';x.fillRect(0,0,s,s);const r=mulberry(77);for(let i=0;i<32;i++)for(let j=0;j<32;j++){const o=(i+j)%2,g=o?236+r()*19:216+r()*20;x.fillStyle=`rgb(${g|0},${g|0},${g|0})`;rrect(x,i*8+(o?0:1),j*8+(o?1:0),o?8:6,o?6:8,2);x.fill()}for(let i=0;i<46;i++){const X=r()*s,Y=r()*s,q=18+r()*34,g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,r()<.5?'rgba(255,255,255,.3)':'rgba(120,100,100,.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(X-q,Y-q,q*2,q*2)}}],
 knit:[128,[5,5],(x,s)=>{x.fillStyle='#b4b4b4';x.fillRect(0,0,s,s);x.lineCap='round';for(let i=0;i<8;i++)for(let j=-1;j<=11;j++)for(const q of[-1,1]){x.strokeStyle='#e2e2e2';x.lineWidth=6;x.beginPath();x.moveTo(i*16+8+q*6.2,j*12.8);x.lineTo(i*16+8+q*1.8,j*12.8+10);x.stroke();x.strokeStyle='#ffffff';x.lineWidth=2;x.beginPath();x.moveTo(i*16+7+q*6,j*12.8+1);x.lineTo(i*16+7+q*2.2,j*12.8+8);x.stroke()}}],
 denim:[256,[3,3],(x,s)=>{x.fillStyle='#c4c4c4';x.fillRect(0,0,s,s);const r=mulberry(8);for(let i=-s;i<s*2;i+=5){x.strokeStyle=r()<.5?'rgba(255,255,255,.55)':'rgba(255,255,255,.3)';x.lineWidth=2;x.beginPath();x.moveTo(i,0);x.lineTo(i+s,s);x.stroke()}for(let i=0;i<500;i++){x.fillStyle=r()<.5?'rgba(255,255,255,.25)':'rgba(40,40,60,.14)';x.fillRect(r()*s,r()*s,1.5,4+r()*8)}}],
 leather:[256,[3,3],(x,s)=>{x.fillStyle='#e6e6e6';x.fillRect(0,0,s,s);const r=mulberry(9);for(let i=0;i<900;i++){x.strokeStyle=r()<.5?'rgba(0,0,0,.13)':'rgba(255,255,255,.5)';x.lineWidth=1.4;const a=r()*s,b=r()*s;x.beginPath();x.arc(a,b,3+r()*5,r()*6,r()*6+2);x.stroke()}}],
 hair:[256,[1,1],(x,s)=>{x.fillStyle='#cfcfcf';x.fillRect(0,0,s,s);const r=mulberry(12);for(let i=0;i<230;i++){const p=r()*s,w=.8+r()*3.4;x.strokeStyle=r()<.5?`rgba(255,255,255,${.25+r()*.5})`:`rgba(60,60,60,${.1+r()*.25})`;x.lineWidth=w;for(const o of[-s,0,s]){x.beginPath();for(let y=0;y<=s;y+=16)x.lineTo(p+o+Math.sin(y/s*TAU+i)*2.5,y);x.stroke()}}}],
 fur:[256,[2,2],(x,s)=>{x.fillStyle='#dadada';x.fillRect(0,0,s,s);const r=mulberry(31);for(let i=0;i<2600;i++){const a=r()*s,b=r()*s,q=(r()-.5)*.9;x.strokeStyle=r()<.55?'rgba(255,255,255,.55)':'rgba(70,60,50,.18)';x.lineWidth=1.3;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.sin(q)*9,b+Math.cos(q)*9);x.stroke()}}],
 straw:[256,[3,3],(x,s)=>{x.fillStyle='#a8a8a8';x.fillRect(0,0,s,s);for(let i=0;i<16;i++)for(let j=0;j<16;j++){const o=(i+j)%2,X=i*16,Y=j*16;for(let k=0;k<3;k++){x.fillStyle=['#e4e4e4','#ffffff','#d2d2d2'][k];o?x.fillRect(X,Y+1.5+k*5,16,4):x.fillRect(X+1.5+k*5,Y,4,16)}}}],
 clay:[256,[1,1],(x,s)=>{x.fillStyle='#dcdcdc';x.fillRect(0,0,s,s);const r=mulberry(41);for(let i=0;i<90;i++){const g=x.createRadialGradient(0,0,0,0,0,1);const d=r()<.5;g.addColorStop(0,d?'rgba(90,60,50,.2)':'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.save();x.translate(r()*s,r()*s);x.scale(12+r()*34,7+r()*16);x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()}for(let i=0;i<650;i++){x.fillStyle=r()<.6?'rgba(60,40,30,.24)':'rgba(255,255,255,.6)';x.beginPath();x.arc(r()*s,r()*s,.6+r()*1.7,0,TAU);x.fill()}for(let i=0;i<9;i++){x.strokeStyle='rgba(70,45,35,.3)';x.lineWidth=1.3;x.beginPath();let a=r()*s,b=r()*s;x.moveTo(a,b);for(let k=0;k<5;k++)x.lineTo(a+=(r()-.5)*36,b+=(r()-.5)*36);x.stroke()}}],
 rock:[512,[2,1.4],(x,s)=>{x.fillStyle='#cfcac4';x.fillRect(0,0,s,s);const r=mulberry(43),W=(f)=>{for(const o of[-s,0,s])for(const q of[-s,0,s]){x.save();x.translate(o,q);f();x.restore()}};for(let i=0;i<60;i++){const a=r()*s,b=r()*s,w=30+r()*70,h=16+r()*36,c=r()<.5?'rgba(110,98,90,.2)':'rgba(255,252,244,.32)',t=r()*3;W(()=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,w,h,t,0,TAU);x.fill()})}
  for(let i=0;i<34;i++){const P=[];let a=r()*s,b=r()*s,d=r()*TAU;for(let k=0;k<9;k++){P.push([a,b]);d+=(r()-.5)*1.1;a+=Math.cos(d)*17;b+=Math.sin(d)*17}const w=1+r()*2.4;W(()=>{for(const [c,o] of[['rgba(255,255,255,.55)',1.8],['rgba(70,56,48,.6)',0]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();P.forEach((p,k)=>k?x.lineTo(p[0]+o,p[1]+o):x.moveTo(p[0]+o,p[1]+o));x.stroke()}})}
  for(let i=0;i<2600;i++){x.fillStyle=r()<.5?'rgba(70,60,54,.26)':'rgba(255,255,255,.45)';x.fillRect(r()*s,r()*s,1+r()*2.4,1+r()*2.4)}for(let i=0;i<16;i++){const a=r()*s,b=r()*s;for(let k=0;k<26;k++){x.fillStyle='rgba(196,204,150,.5)';x.beginPath();x.arc(a+(r()-.5)*34,b+(r()-.5)*28,1+r()*3.4,0,TAU);x.fill()}}}]
};
// Wie stark jedes Muster zurückgenommen wird
const RUHE={hair:.4,fur:.45,straw:.38,knit:.43,weave:.51,denim:.43,leather:.5,clay:.5,rock:.47,stein:.51};
const tex=k=>geo('tx'+k,()=>{const [s,rep,f]=TXD[k];return canvasTex(s,s,f,rep,RUHE[k]||.55)});
// Farbe + Oberfläche
const T=(c,k,o)=>{const q='T'+c+k+(o?JSON.stringify(o):'');return MC[q]||(MC[q]=new THREE.MeshStandardMaterial(Object.assign({color:C(c),map:tex(k),roughness:.85},o)))};

// Terrain (Gras, Sand, Fels, Trampelpfade)
const wrapDraw=(x,s,f)=>{for(const o of[-s,0,s])for(const q of[-s,0,s]){x.save();x.translate(o,q);f();x.restore()}};
const groundTex=canvasTex(1024,1024,(x,s)=>{x.fillStyle='#b9b9b9';x.fillRect(0,0,s,s);const r=mulberry(8);x.lineCap='round';
 for(let i=0;i<70;i++){const a=r()*s,b=r()*s,q=50+r()*110,d=r()<.5;wrapDraw(x,s,()=>{const g=x.createRadialGradient(a,b,0,a,b,q);g.addColorStop(0,d?'rgba(90,96,80,.28)':'rgba(255,255,240,.3)');g.addColorStop(1,'rgba(200,200,190,0)');x.fillStyle=g;x.fillRect(a-q,b-q,q*2,q*2)})}
 // Halme in drei Lagen: unten dunkel, oben hell mit Lichtkante
 [['#8e9088','#9c9e94','#a7a99e'],['#bcbdb4','#c9cac0','#b0b2a6'],['#dcddd4','#f1f1e8','#ffffff']].forEach((cs,l)=>{for(let i=0;i<2300-l*350;i++){const px=r()*s,py=r()*s,q=13+r()*17,a=-PI/2+(r()-.5)*1.3,w=3.6-l*.5+r()*1.6,c=cs[i%3],ex=px+Math.cos(a)*q,ey=py+Math.sin(a)*q,mx=(px+ex)/2+(r()-.5)*7,my=(py+ey)/2;for(const ox of[-s,0,s])for(const oy of[-s,0,s]){if(px+ox<-40||px+ox>s+40||py+oy<-40||py+oy>s+40)continue;x.fillStyle=c;x.beginPath();x.moveTo(px+ox-w/2,py+oy);x.quadraticCurveTo(mx+ox-w/2,my+oy,ex+ox,ey+oy);x.quadraticCurveTo(mx+ox+w/2,my+oy,px+ox+w/2,py+oy);x.fill()}}});
 for(let i=0;i<46;i++){const a=r()*s,b=r()*s,q=4+r()*3;for(let k=0;k<3;k++){const an=k/3*TAU+i;x.fillStyle='#8f9a86';x.beginPath();x.arc(a+Math.cos(an)*q,b+Math.sin(an)*q+1.5,q,0,TAU);x.fill();x.fillStyle='#d8e2cc';x.beginPath();x.arc(a+Math.cos(an)*q,b+Math.sin(an)*q,q*.9,0,TAU);x.fill()}}},[16,16],.62);
const sandTex=canvasTex(512,512,(x,s)=>{x.fillStyle='#ececec';x.fillRect(0,0,s,s);const r=mulberry(18);for(let i=0;i<13;i++){x.lineWidth=9;for(const [o,c] of[[0,'rgba(120,90,60,.13)'],[9,'rgba(255,255,255,.55)']]){x.strokeStyle=c;x.beginPath();for(let q=-8;q<=s+8;q+=8)x.lineTo(q,i*s/13+o+Math.sin(q/s*TAU*2+i*.9)*9+Math.sin(q/s*TAU*5+i*2)*3);x.stroke()}}
 for(let i=0;i<9000;i++){x.fillStyle=r()<.5?'rgba(130,95,60,.24)':'rgba(255,255,255,.6)';x.fillRect(r()*s,r()*s,1+r()*1.6,1+r()*1.6)}for(let i=0;i<46;i++){const a=r()*s,b=r()*s,q=2+r()*4;x.fillStyle='rgba(110,80,60,.4)';x.beginPath();x.ellipse(a+1,b+2,q*1.2,q,0,0,TAU);x.fill();x.fillStyle=r()<.5?'#d8cabb':'#ffffff';x.beginPath();x.ellipse(a,b,q*1.2,q*.9,0,0,TAU);x.fill()}},[22,22],.55);
const cliffTex=canvasTex(512,512,TXD.rock[2],[30,30],.55);
let BODEN=null;
// Sand und Wiese in einem Material: Die Halme laufen am Rand unregelmäßig in den Sand aus, statt an Dreieckskanten zu enden
function strandMix(s){s.uniforms.uSand={value:sandTex};s.vertexShader='attribute float sa;varying float vSa;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvSa=sa;');
 s.fragmentShader='uniform sampler2D uSand;varying float vSa;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 gr=mapTexelToLinear(texture2D(map,vUv)),sd=sRGBToLinear(texture2D(uSand,vUv*1.375));float mi=smoothstep(.3,.7,vSa+(gr.g-.45)*.45*vSa*(1.-vSa)*4.);vec4 texelColor=mix(gr,sd,mi);diffuseColor*=texelColor;')}
{const N=300,SZ=74,g=new THREE.PlaneGeometry(SZ,SZ,N,N);g.rotateX(-PI/2);
 const p=g.attributes.position,col=new Float32Array(p.count*3),H=new Float32Array(p.count),c=new THREE.Color(),gc=new THREE.Color();
 for(let i=0;i<p.count;i++){H[i]=hAt(p.getX(i),p.getZ(i));p.setY(i,H[i])}
 const gA=C('#7ba532'),gB=C('#5f8f2a'),gC=C('#9db63c'),sand=C('#f8dcaa'),wet=C('#dcb57e'),deep=C('#8f9a72'),dirt=C('#c09a55'),bed=C('#b99a6c'),cl1=C('#6f5443'),cl2=C('#94775f'),W1=N+1,cs=SZ/N,sa=new Float32Array(p.count);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),ix=i%W1,iz=Math.floor(i/W1);const ei=edgeI(x,z),er=riverE(x,z),e=Math.min(ei,er);
  const n=n2(x*1.9,z*1.9)+Math.sin(x*3.1)*Math.cos(z*2.7)*.25;gc.copy(gA).lerp(n>0?gC:gB,Math.min(1,Math.abs(n)*.9));
  const gx=ix>0&&ix<N?Math.abs(H[i+1]-H[i-1]):0,gz=iz>0&&iz<N?Math.abs(H[i+W1]-H[i-W1]):0,grad=Math.max(gx,gz)/(2*cs);
  if(er<ei&&er<-.25)c.copy(bed);
  else if(grad>1.6&&H[i]>-.9){c.copy(cl1).lerp(cl2,(Math.sin(H[i]*14)>0?.8:.15))}
  else if(er<ei)c.copy(gc);
  else if(e>3.05)c.copy(gc);else if(e>.6)c.copy(sand);else if(e>-.4)c.copy(wet).lerp(sand,e+.4);else c.copy(deep).lerp(wet,clamp(1+(e+.4)/4,0,1));
  // sa: Anteil Sand. Wiese und Strand laufen weich ineinander, auch seitlich zu den Felsen hin.
  const wi=er<ei?0:sstep(.45,1,Math.hypot(Math.max(0,(e+n*.12-1.2)/1.85),e>.1?cliffK(Math.atan2(z,x))/.75:0));if(e<=3.05&&er>=ei&&!(grad>1.6&&H[i]>-.9))c.lerp(gc,wi);
  sa[i]=er<ei?sstep(.15,-.35,er):1-wi;
  if(e>1.4&&grad<1.2){const pd=wegD(x,z);if(pd<1.3)c.lerp(dirt,sstep(1.3,.75,pd)*.95)}
  col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('sa',new THREE.BufferAttribute(sa,1));g.computeVertexNormals();
 // Dreiecke nach Untergrund sortieren: Boden (Gras und Sand, im Shader gemischt) und Fels
 const I=g.index.array,B=[[],[],[]];for(let i=0;i<I.length;i+=3){let k=0;const v=I[i],hh=[H[I[i]],H[I[i+1]],H[I[i+2]]];if(Math.max(...hh)-Math.min(...hh)>cs*1.25&&(edgeI(p.getX(v),p.getZ(v))>3.4||riverE(p.getX(v),p.getZ(v))<1||cliffK(Math.atan2(p.getZ(v),p.getX(v)))>.5))k=2;B[k].push(I[i],I[i+1],I[i+2])}
 g.setIndex([].concat(B[0],B[1],B[2]));g.clearGroups();let o0=0;B.forEach((b,i)=>{g.addGroup(o0,b.length,i);o0+=b.length});
 BODEN={g,col:col.slice(),N,SZ};
 const m=new THREE.Mesh(g,[groundTex,sandTex,cliffTex].map(q=>new THREE.MeshStandardMaterial({vertexColors:true,map:q,roughness:1})));m.material[0].onBeforeCompile=strandMix;
 // Boden in Kacheln: Was neben oder hinter der Kamera liegt, wird nicht gezeichnet
 {const Z=4,K=new Map(),J=g.index.array;for(const q of g.groups)for(let i=q.start;i<q.start+q.count;i+=3){const f=v=>clamp(Math.floor((v/SZ+.5)*Z),0,Z-1),k=f(p.getX(J[i]))+Z*f(p.getZ(J[i]));let e=K.get(k);if(!e)K.set(k,e=[[],[],[]]);e[q.materialIndex].push(J[i],J[i+1],J[i+2])}
  for(const e of K.values()){const t=new THREE.BufferGeometry();for(const n of['position','normal','uv','color','sa'])t.setAttribute(n,g.attributes[n]);let o=0;const b=new THREE.Box3(),v=new THREE.Vector3(),I=[].concat(...e);e.forEach((q,i)=>{if(q.length)t.addGroup(o,q.length,i);o+=q.length});t.setIndex(I);for(const i of I)b.expandByPoint(v.fromBufferAttribute(p,i));t.kasten=b;t.boundingSphere=b.getBoundingSphere(new THREE.Sphere());const c=new THREE.Mesh(t,m.material);c.renderOrder=500;scene.add(c)}}
 const sf=new THREE.Mesh(new THREE.PlaneGeometry(400,400).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:C('#2a8a86')}));sf.position.y=-3;sf.renderOrder=800;scene.add(sf)}
// Standflächen aller Gebäude samt Beeten und Stufen [x, z, halbe Breite, halbe Tiefe, Drehung; ohne Tiefe: Kreis]. Hier wächst nichts Wildes hinein.
const BAU=[...[['house',.16],['salon',.14],['mira',.16],['bruno',-.16],['pip',-.12]].map(([k,a])=>[...POS[k],2.2,2.15,a]),...[['house',.16],['salon',.14],['mira',.16],['bruno',-.16],['pip',-.12]].map(([k,a])=>[POS[k][0]+Math.sin(a)*2.75,POS[k][1]+Math.cos(a)*2.75,.3,.6,a]),[...POS.shop,2.3,1.9,0],[...POS.board,1.25,.35,.55],[...POS.holmTent,2.4],[LH[0],LH[1],2.6],[0,-1.5,PR-.1]];
// Dawsons Haus kam später dazu: eigener Umriss und eigener kleiner Weg, damit alles andere bleibt, wo es war
const imFlor=(x,z,m)=>Math.abs(x-POS.flor[0])<1.8+m&&z-POS.flor[1]>-1.35-m&&z-POS.flor[1]<1.95+m;
const imDaw=(x,z,m)=>beiDaw(x,z,m)||beiCole(x,z,m)||imFlor(x,z,m);
const beiDaw=(x,z,m)=>beiHaus(x,z,m,POS.dawson,DAWA),beiCole=(x,z,m)=>beiHaus(x,z,m,POS.cole,COLA);
function beiHaus(x,z,m,p,a){x-=p[0];z-=p[1];const X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a);return Math.abs(X)<2.2+m&&Math.abs(Z)<2.15+m||Math.abs(X)<.6+m&&Z>0&&Z<3.3+m}
function imBau(x,z,m){return BAU.some(([a,b,w,d,q])=>{x-=a;z-=b;const X=d?x*Math.cos(q)-z*Math.sin(q):0,Z=d?x*Math.sin(q)+z*Math.cos(q):0,r=d?Math.abs(X)<w+m&&Math.abs(Z)<d+m:Math.hypot(x,z)<w+m;x+=a;z+=b;return r})}
// Viele gleiche Dinge (Gras, Steine, Laub) nach Gegend aufteilen, damit nur die sichtbaren Gegenden gezeichnet werden
const GEG=[];function gegenden(im,wo){GEG.push(im);const G=im.geometry,n=im.count,F=20,K=new Map(),m=new THREE.Matrix4(),v=new THREE.Vector3(),c=new THREE.Color();if((G.index?G.index.count:G.attributes.position.count)/3*n<6e3){wo.add(im);return}
 if(!G.boundingSphere)G.computeBoundingSphere();const s=new THREE.Sphere();for(let i=0;i<n;i++){im.getMatrixAt(i,m);v.setFromMatrixPosition(m);const k=Math.floor(v.x/F)+','+Math.floor(v.z/F);K.has(k)?K.get(k).push(i):K.set(k,[i])}
 for(const L of K.values()){const g=new THREE.BufferGeometry();for(const k in G.attributes)g.setAttribute(k,G.attributes[k]);g.setIndex(G.index);const q=new THREE.InstancedMesh(g,im.material,L.length),b=new THREE.Box3(),e=new THREE.Vector3();
  L.forEach((i,j)=>{im.getMatrixAt(i,m);q.setMatrixAt(j,m);if(im.instanceColor){im.getColorAt(i,c);q.setColorAt(j,c)}s.copy(G.boundingSphere).applyMatrix4(m);g.mass=Math.max(g.mass||0,m.getMaxScaleOnAxis());e.setScalar(s.radius+.3);b.expandByPoint(v.copy(s.center).add(e));b.expandByPoint(v.copy(s.center).sub(e))});
  g.kasten=b;g.boundingSphere=b.getBoundingSphere(new THREE.Sphere());q.frustumCulled=true;wo.add(q);GEG.push(q)}GEG.splice(GEG.indexOf(im),1)}
// Gras-Büschel (instanziert, wiegend)
const grassMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide});
grassMat.sway=1;grassMat.onBeforeCompile=windy;
{const pos=[],nor=[],col=[],ix=[],HB=[[0,1,.46],[.36,.92,.72],[.72,.62,.95],[1,0,1.12]];for(let i=0;i<7;i++){const a=i*2.4,q=.03+i*.014,cx=Math.cos(a),cz=Math.sin(a),h=(.27+(i%3)*.075),w=.026+(i%2)*.006,b=.07+(i%4)*.035,s=pos.length/3;
 HB.forEach(([u,br,f],k)=>{const r=q+b*u*u+q*.6*u,y=h*(u-.12*u*u*u);for(const e of k<3?[-1,1]:[0]){pos.push(cx*r-cz*w*br*e,y,cz*r+cx*w*br*e);const n=new THREE.Vector3(cx*.45-cz*.35*e,1,cz*.45+cx*.35*e).normalize();nor.push(n.x,n.y,n.z);col.push(f,f*(1+.03*u),f*(1-.12*u))}});
 for(let k=0;k<2;k++)ix.push(s+k*2,s+k*2+1,s+k*2+2,s+k*2+2,s+k*2+1,s+k*2+3);ix.push(s+4,s+5,s+6)}
 const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));tg.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));tg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));tg.setIndex(ix);
 const N=3900,im=new THREE.InstancedMesh(tg,grassMat,N),d=new THREE.Object3D(),r=mulberry(77),cc=new THREE.Color();let k=0,tries=0;
 while(k<N&&tries<60000){tries++;const x=(r()-.5)*60,z=(r()-.5)*60;if((edge(x,z)<3.3&&walkE(x,z)<.1)||edgeI(x,z)<3.3&&cliffK(Math.atan2(z,x))<.9||wegD(x,z)<.8||!aufFrei(x,z,.1)||x>5&&z>8&&aufWand(x,z)||imBau(x,z,.5)||imDaw(x,z,.45)||(Math.abs(x+4.5)<1.4&&z>0&&edgeI(x,z)<2.1)||BRIDGES.some(b=>Math.abs(x-b.x)<1.5&&Math.abs(z-b.z)<3.5)||Math.abs(platOff(x,z)-.8)<.75)continue;
  d.position.set(x,hAt(x,z)-.02,z);d.rotation.set(0,r()*TAU,0);const s=.65+r()*.55;d.scale.set(s,s*(.8+r()*.4),s);d.updateMatrix();im.setMatrixAt(k,d.matrix);
  cc.copy(C(pick(['#6f9c30','#86ae38','#a5bd42','#5f8f2c'],r)));im.setColorAt(k,cc);k++}
 im.count=k;im.receiveShadow=true;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;gegenden(im,scene)}


// ================= Bausteine =================
const winMat=new THREE.MeshStandardMaterial({color:C('#ffd58a'),roughness:.2,emissive:C('#ffab3d'),emissiveIntensity:.6});
const lampMat=new THREE.MeshStandardMaterial({color:C('#ffcf7a'),roughness:.5,emissive:C('#ffb84a'),emissiveIntensity:.2});
const fireMat=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const fire2Mat=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});fire2Mat.color.setRGB(1.25,2.1,5);
const spMats={};const heartTex=canvasTex(64,64,(x)=>{x.fillStyle='#fff';x.beginPath();x.moveTo(32,56);x.bezierCurveTo(-8,30,6,4,22,8);x.bezierCurveTo(29,10,32,16,32,20);x.bezierCurveTo(32,16,35,10,42,8);x.bezierCurveTo(58,4,72,30,32,56);x.fill()});function spMat(c){if(c==='herz')return spMats[c]||(spMats[c]=new THREE.SpriteMaterial({map:heartTex,color:C('#f2607c'),transparent:true,depthWrite:false,fog:false}));return spMats[c]||(spMats[c]=new THREE.SpriteMaterial({map:glowTex,color:C(c),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}))}
function glow(c,s){const sp=new THREE.Sprite(spMat(c).clone());sp.material.map=haloTex;sp.renderOrder=1000;s*=1.5;sp.scale.set(s,s,s);return sp}
const nightGlows=[];// Sprites die nachts leuchten

// Muster; cloth = mit Webstruktur für Kleidung
function patTex(kind,c1,c2,cloth){return geo('pt'+kind+c1+c2+(cloth||''),()=>canvasTex(256,256,(x)=>{x.save();x.scale(2,2);x.fillStyle=c1;x.fillRect(0,0,128,128);x.fillStyle=c2;
 if(kind==='stripe')for(let i=0;i<128;i+=32)x.fillRect(0,i,128,13);
 else if(kind==='dots'){for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.beginPath();x.arc(i*32+8+(j%2)*16,j*32+16,6,0,TAU);x.fill()}}
 else if(kind==='stars'){for(let i=0;i<4;i++)for(let j=0;j<3;j++){starPath(x,i*32+16+(j%2)*16,j*43+20,11,5);x.fill()}}
 else if(kind==='karo'){x.globalAlpha=.5;for(let i=0;i<128;i+=32){x.fillRect(i,0,15,128);x.fillRect(0,i,128,15)}x.globalAlpha=.6;x.fillStyle='#ffe0a0';for(let i=0;i<128;i+=32){x.fillRect(i+22,0,2,128);x.fillRect(0,i+22,128,2)}x.globalAlpha=1}
 else if(kind==='awning')for(let i=0;i<128;i+=32)x.fillRect(i,0,16,128);
 x.restore();if(kind!=='awning')for(let i=0;i<64;i++)for(let j=0;j<64;j++){x.fillStyle=(i+j)%2?'rgba(255,255,255,.05)':'rgba(80,45,30,.03)';x.fillRect(i*4,j*4,4,4)}
},kind==='awning'?[1,1]:cloth?[3,3]:[3,1.5]))}

function darker(h,k=.88){const c=new THREE.Color(h);c.multiplyScalar(k);return '#'+c.getHexString()}
const mixC=(a,b,k)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),k).getHexString();
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
// ================= Spielfiguren: das Inselvölkchen =================
// Alles ist aus weichen, durchgehenden Formen modelliert (loft, mantle, strand); das Gesicht ist auf den Kopf gemalt.
const HR=.335,HEADY=1.31;
const smooth3=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// Kopfoberfläche: Winkel ab Scheitel (th), Winkel um die Hochachse (ph, 0 = Gesicht), e = Abstand zur Haut
function skull(th,ph,e=0,o=V3(0,0,0)){const s=Math.sin(th),y=Math.cos(th),f=Math.cos(ph);let rx=HR*1.05,ry=HR*.96,rz=HR*.97;
 const lo=Math.max(0,-y);rx*=1-.05*lo*lo;rz*=1-.05*lo*lo;const ck=Math.exp(-Math.pow((y+.42)/.3,2))*Math.exp(-Math.pow((Math.abs(ph)-.8)/.55,2))*.022+Math.exp(-Math.pow((y+.8)/.16,2))*Math.exp(-Math.pow(ph/.4,2))*.014;
 return o.set(s*Math.sin(ph)*(rx+e+ck),y*(ry+e),s*f*(rz+e+ck*.8)-(f<0?s*f*.02:0))}
function surf(nu,nv,fn){const p=[],c=[],u=[],ix=[],k=new THREE.Color(),o=V3(0,0,0),w=[0,0];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){k.setRGB(1,1,1);w[0]=j/nv*1.2;w[1]=i/nu;fn(i/nu,j/nv,o,k,w);p.push(o.x,o.y,o.z);c.push(k.r,k.g,k.b);u.push(w[0],w[1])}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
 // Naht glätten
 const n=g.attributes.normal;for(let i=0;i<=nu;i++){const a=i*(nv+1),b=a+nv;if(Math.hypot(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2])<1e-4){const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}return g}
// Körperform aus Querschnitten [y, rx, rz, z, x]; fold = Falten (Anzahl, Tiefe ab welcher Höhe)
function loft(key,secs,o={}){return geo('lf'+key,()=>{const N=secs.length-1,at=(i,k)=>(secs[clamp(i,0,N)][k]||0),cr=(t,k)=>{const i=Math.min(N-1,Math.floor(t)),f=t-i,a=at(i-1,k),b=at(i,k),c=at(i+1,k),d=at(i+2,k);const v=.5*((2*b)+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f);return clamp(v,Math.min(b,c),Math.max(b,c))};
 const sq=o.sq||1,dreh=secs[N][0]>secs[0][0]?-1:1;return surf(N*(o.sub||3),o.seg||22,(u,v,p,k,w)=>{const t=u*N,an=v*TAU*dreh,y=cr(t,0);let rx=cr(t,1),rz=cr(t,2);const f=o.fold?o.fold(y,an):0,sx=Math.sin(an),cz=Math.cos(an);
  p.set(cr(t,4)+Math.sign(sx)*Math.pow(Math.abs(sx),sq)*(rx+f),y,cr(t,3)+Math.sign(cz)*Math.pow(Math.abs(cz),sq)*(rz+f));w[0]=v*(o.u||1);w[1]=y;const d=o.shade?o.shade(y,an,f):1;k.setRGB(d,d,d)})})}
// Strähne oder Zopf entlang einer Linie; w(t) = Dicke
function strand(key,pts,w,o={}){return geo('st'+key,()=>{const cu=new THREE.CatmullRomCurve3(pts),n=o.n||14,fr=[];let B=V3(1,0,0);const T0=cu.getTangent(0);if(Math.abs(T0.x)>.9)B.set(0,0,1);
 for(let i=0;i<=n;i++){const t=cu.getTangent(i/n),Nn=V3(0,0,0).crossVectors(t,B).normalize();B=V3(0,0,0).crossVectors(Nn,t).normalize();fr.push([cu.getPoint(i/n),B.clone(),Nn])}
 return surf(n,o.seg||12,(u,v,p,k,q)=>{const i=Math.round(u*n),a=v*TAU,f=fr[i],R=w(u)*(1+.1*Math.cos(a*(o.rid||3)+u*(o.tw||0))),c=Math.cos(a)*R,s=Math.sin(a)*R*(o.flat||1);p.copy(f[0]).addScaledVector(f[1],c).addScaledVector(f[2],s);const d=.8+.2*Math.cos(a*(o.rid||3)+u*(o.tw||0))+.16*Math.exp(-Math.pow((u-.3)/.16,2));k.setRGB(d,d,d);q[0]=v*1.2;q[1]=u*1.5})})}
const hairM=c=>T(c,'hair',{roughness:.6,side:THREE.DoubleSide});
// ---------- Gesicht ----------
function faceTex(L,shut){const key='fc'+[L.skin,L.eyes,L.eyeC,L.hairC,L.g==='w',L.beard&&L.beard!=='none',L.markant,L.glitzer,shut].join();return geo(key,()=>canvasTex(512,512,(x,s)=>{
 const X=p=>256+p*163,Y=t=>t*512,sk=L.skin,fem=L.g==='w'||L.eyes==='wimpern',dark=new THREE.Color(sk).getHSL({}).l<.5,lash=mixC(L.hairC,'#20130c',.82),line=mixC(sk,dark?'#2a0f08':'#8a3a24',dark?.55:.5);
 x.fillStyle=sk;x.fillRect(0,0,s,s);x.lineCap='round';x.lineJoin='round';
 const glowC=(px,py,rx,ry,c,a)=>{x.save();x.translate(px,py);x.scale(rx,ry);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));x.globalAlpha=a;x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()};
 glowC(256,Y(.36),120,40,'rgba(255,255,255,1)',dark?.06:.2);glowC(256,Y(.62),30,34,'rgba(255,255,255,1)',dark?.08:.22);
 for(const q of[-1,1])glowC(X(q*.66),Y(.645),50,36,dark?'rgba(206,74,50,1)':'rgba(255,112,96,1)',dark?.42:L.glitzer?.16:.5);
 // zarte Lidschatten
 for(const q of[-1,1])glowC(X(q*.41),Y(.49),46,34,dark?'rgba(60,20,10,1)':'rgba(214,120,90,1)',.22);
 if(L.glitzer)for(const q of[-1,1])for(const [y,rx,ry,a] of[[.503,38,24,.42],[.518,31,18,.34]])glowC(X(q*(.41+(.505-.5))),Y(y),rx,ry,q<0?'rgba(196,84,112,1)':'rgba(140,172,70,1)',a);// Lidschatten in Pink und Grün
 const ey=Y(.545),big=L.eyes==='funkel'?1.1:L.markant||L.glitzer?.92:1;
 const zu=shut,mk=L.markant;for(const q of[-1,1]){const shut=zu===2?q<0:zu,cx=X(q*.41);x.save();x.translate(cx,ey);x.scale(q,1);
  if(shut||L.eyes==='froh'){x.strokeStyle=lash;x.lineWidth=7;x.beginPath();if(shut&&L.eyes!=='froh'){x.moveTo(-23,2);x.quadraticCurveTo(2,20,25,0)}else{x.moveTo(-24,9);x.quadraticCurveTo(0,-25,24,9)}x.stroke();if(fem)for(const k of[0,1]){x.lineWidth=4.5;x.beginPath();x.moveTo(22-k*8,shut&&L.eyes!=='froh'?3+k*5:4-k*8);x.lineTo(33-k*6,(shut&&L.eyes!=='froh'?6+k*8:0-k*9));x.stroke()}}
  else{const w=23*big,h=(L.eyes==='sanft'?27:33)*big;
   const eye=()=>{x.beginPath();x.moveTo(-w,2);x.bezierCurveTo(-w,-h*.95,w*.55,-h*1.2,w,-h*.32);x.bezierCurveTo(w*1.15,h*.5,w*.5,h,0,h);x.bezierCurveTo(-w*.6,h,-w,h*.6,-w,2);x.closePath()};
   x.save();eye();x.fillStyle='#fffaf2';x.fill();x.clip();
   const ic=L.eyeC||EYEC[0],R=22*big,ix=-1.5,iy=1;let g=x.createLinearGradient(0,iy-R*1.25,0,iy+R*1.3);g.addColorStop(0,mixC(ic,'#120a08',.72));g.addColorStop(.45,ic);g.addColorStop(1,mixC(ic,'#fff2c8',.62));x.fillStyle=g;x.beginPath();x.ellipse(ix,iy,R*.93,R*1.25,0,0,TAU);x.fill();x.strokeStyle=mixC(ic,'#120a08',.75);x.lineWidth=3.4;x.stroke();
   for(let i=0;i<22;i++){const a=i/22*TAU;x.strokeStyle=i%2?'rgba(255,255,255,.2)':'rgba(0,0,0,.14)';x.lineWidth=1.4;x.beginPath();x.moveTo(ix+Math.cos(a)*R*.45,iy+Math.sin(a)*R*.6);x.lineTo(ix+Math.cos(a)*R*.8,iy+Math.sin(a)*R*1.08);x.stroke()}
   x.fillStyle='#140b09';x.beginPath();x.ellipse(ix,iy-1,R*.46,R*.64,0,0,TAU);x.fill();
   x.fillStyle='rgba(60,25,15,.26)';x.fillRect(-40,-h*1.2,80,h*.62);// Schatten des Lids
   x.restore();
   x.fillStyle='#fff';x.beginPath();x.ellipse(-q*8-1.5,-12*big,6.6*big,8.4*big,0,0,TAU);x.fill();x.globalAlpha=.85;x.beginPath();x.arc(q*8-1.5,13*big,3.4*big,0,TAU);x.fill();x.globalAlpha=1;
   if(L.eyes==='funkel'){x.beginPath();x.arc(q*9-1,-3,2.6,0,TAU);x.fill()}
   if(L.eyes==='sanft'){x.save();eye();x.clip();x.fillStyle=L.glitzer?mixC(sk,q<0?'#c0506f':'#8aa83c',.42):mixC(sk,line,.16);x.fillRect(-40,-60,80,60-9);x.restore()}
   // Wimpernkranz: innen fein, außen kräftig
   x.fillStyle=lash;x.beginPath();const ly=L.eyes==='sanft'?9:0;if(ly){x.moveTo(-w-1,-6);x.quadraticCurveTo(0,-15,w+5,-7);x.quadraticCurveTo(w+2,-1,w-2,-3);x.quadraticCurveTo(0,-9,-w-1,-6)}else{x.moveTo(-w-2,3);x.bezierCurveTo(-w-3,-h*1.12,w*.55,-h*1.42,w+6,-h*.42);x.bezierCurveTo(w*.7,-h*.92,-w*.72,-h*.92,-w-2,3)}x.fill();
   x.strokeStyle=lash;if(fem)for(let k=0;k<3;k++){x.lineWidth=4.6-k*.6;x.beginPath();x.moveTo(w-1-k*7,-h*(ly?.25:.5)-k*(ly?1:5));x.quadraticCurveTo(w+7-k*6,-h*(ly?.35:.6)-k*7,w+11-k*7,-h*(ly?.6:.85)-k*6);x.stroke()}
   x.globalAlpha=.5;x.strokeStyle=line;x.lineWidth=2.6;x.beginPath();x.moveTo(-w*.4,h*1.05);x.quadraticCurveTo(w*.35,h*1.2,w*.85,h*.62);x.stroke();x.globalAlpha=1}
  // Braue
  const br=mixC(L.hairC,dark?'#1a0e08':'#3a1e10',dark?.5:.35);x.fillStyle=mk?mixC(L.hairC,sk,.12):br;const by=-52*big-(fem?3:0)+(mk?zu===2?q<0?11:-5:0:0),th=fem?6:9.5;if(mk){if(shut&&zu===2){x.strokeStyle=line;x.globalAlpha=.4;x.lineWidth=3;for(const k of[0,1]){x.beginPath();x.moveTo(33,2+k*7);x.lineTo(41,-1+k*11);x.stroke()}x.globalAlpha=1}x.beginPath();x.moveTo(-25,by+1);x.quadraticCurveTo(-4,by-8,12,by-8);x.quadraticCurveTo(26,by-4,34,by+10);x.quadraticCurveTo(21,by+5,11,by+4);x.quadraticCurveTo(-6,by+5,-23,by+13);x.quadraticCurveTo(-29,by+8,-25,by+1)}else if(L.glitzer){x.fillStyle=mixC(L.hairC,'#1e120c',.42);x.beginPath();x.moveTo(-25,by+5);x.quadraticCurveTo(-4,by-3,14,by-4);x.quadraticCurveTo(26,by-1,35,by+11);x.quadraticCurveTo(22,by+8,12,by+8);x.quadraticCurveTo(-6,by+9,-23,by+17);x.quadraticCurveTo(-29,by+11,-25,by+5)}else{x.beginPath();x.moveTo(-21,by+7);x.quadraticCurveTo(2,by-9,27,by+5);x.quadraticCurveTo(4,by-9+th*1.5,-20,by+7+th)}x.closePath();x.fill();x.restore()}
 // Nasenschatten, Mund
 x.globalAlpha=.32;x.strokeStyle=line;x.lineWidth=4;x.beginPath();x.moveTo(247,Y(.638));x.quadraticCurveTo(256,Y(.65),265,Y(.638));x.stroke();x.globalAlpha=1;
 const my=Y(.705),grin=L.eyes==='funkel'||L.eyes==='froh';if(mk){// schiefes Lächeln, rechts höher
  x.beginPath();x.moveTo(230,my+3);x.quadraticCurveTo(244,my-1,254,my+2);x.quadraticCurveTo(270,my,285,my-8);x.quadraticCurveTo(272,my+18,254,my+18);x.quadraticCurveTo(240,my+17,230,my+3);x.fillStyle=mixC(sk,'#d2504a',.6);x.fill();x.strokeStyle=mixC(line,'#7a2018',.5);x.lineWidth=4.2;x.beginPath();x.moveTo(227,my+2);x.quadraticCurveTo(256,my+13,287,my-9);x.stroke();x.lineWidth=3;x.beginPath();x.moveTo(284,my-14);x.quadraticCurveTo(291,my-10,289,my-3);x.stroke();x.globalAlpha=.35;x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.moveTo(248,my+14);x.quadraticCurveTo(258,my+15,267,my+10);x.stroke();x.globalAlpha=1}
 else if(grin&&!(L.beard&&L.beard!=='none')){x.beginPath();x.moveTo(236,my-5);x.quadraticCurveTo(256,my+2,276,my-5);x.quadraticCurveTo(273,my+19,256,my+19);x.quadraticCurveTo(239,my+19,236,my-5);x.fillStyle='#7c2420';x.fill();x.save();x.clip();x.fillStyle='#fff8ee';x.fillRect(230,my-8,52,9.5);x.fillStyle='#f0807a';x.beginPath();x.ellipse(256,my+18,12,8,0,0,TAU);x.fill();x.restore();x.strokeStyle=line;x.lineWidth=3;x.stroke()}
 else{x.strokeStyle=mixC(line,'#7a2018',.4);x.lineWidth=5;x.beginPath();x.moveTo(237,my-3);x.quadraticCurveTo(256,my+12,275,my-3);x.stroke();x.lineWidth=3;for(const q of[-1,1]){x.beginPath();x.moveTo(256+q*18.5,my-6);x.lineTo(256+q*21.5,my-1);x.stroke()}x.globalAlpha=fem?.55:.28;x.strokeStyle=dark?'#d0705a':'#f0887a';x.lineWidth=5;x.beginPath();x.moveTo(248,my+13);x.quadraticCurveTo(256,my+16,264,my+13);x.stroke();x.globalAlpha=1}
 if(!dark&&['#e06a5a','#b5702e','#ff8a3d','#e8c070'].includes(L.hairC)){const r=mulberry(6);x.fillStyle=mixC(sk,'#a8522c',.42);for(let i=0;i<20;i++){const q=i%2?1:-1;x.beginPath();x.ellipse(X(q*(.24+r()*.46)),Y(.595+r()*.045),2.3,1.9,0,0,TAU);x.fill()}}
 // Dreitagebart
 if(L.beard==='stoppel'){const r=mulberry(3);x.fillStyle=mixC(L.hairC,sk,.25);for(let i=0;i<1500;i++){const p=(r()-.5)*2.7,t=.66+r()*.24,k=Math.hypot(p*.62,(t-.7)*16);if(Math.abs(p)<.95&&t<.68+Math.abs(p)*.02||Math.hypot(p*3.2,(t-.705)*24)<.75)continue;x.globalAlpha=.55;x.fillRect(X(p),Y(t),2.1,3)}x.globalAlpha=1}
 }))}
function buildFace(head,L){
 const hg=geo('headF',()=>surf(40,56,(u,v,p,k,w)=>{const ph=(v-.5)*TAU;skull(u*PI,ph,0,p);w[0]=.5+ph/PI;w[1]=1-u}));
 const open=new THREE.MeshStandardMaterial({map:faceTex(L,0),roughness:.48}),shut=new THREE.MeshStandardMaterial({map:faceTex(L,1),roughness:.48});const f=mesh(hg,open);head.add(f);
 const skin=T(L.skin,'clay',{roughness:.48}),g=new THREE.Group();head.add(g);
 const n=mesh(sph(.036,16,12),M(mixC(L.skin,'#ff7a62',.16),{roughness:.45}),0,-.105,HR*.975,false);n.scale.set(1.12,.86,.8);g.add(n);
 for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*HR*1.0,-.035,-.015);e.rotation.set(0,-s*.35,s*.12);const a=mesh(sph(.074,16,12),M(L.skin,{roughness:.48}));a.scale.set(.42,1,.74);e.add(a);const i=mesh(sph(.05,12,10),M(mixC(L.skin,'#c8452e',.32),{roughness:.5}),s*.014,.002,.012,false);i.scale.set(.42,1,.72);e.add(i);g.add(e)}
 const bd=L.beard||'none',hm=hairM(L.hairC);
 if(bd==='dicht')bartDicht(g,L);if(L.glitzer)glitzerSteine(g);
 if(bd==='voll'||bd==='kinn'){const full=bd==='voll',A=full?1.5:.62;g.add(mesh(geo('bart'+bd,()=>surf(16,44,(u,v,p,k,w)=>{const ph=(v*2-1)*A,a=Math.abs(ph)/A;const t0=full?lerp(.735,.5,Math.pow(a,1.6)):.76,t1=full?lerp(.99,.66,Math.pow(a,1.7)):.95;const e=(full?.075:.05)*Math.pow(Math.sin(Math.min(1,u*1.04)*PI),.55)*(1-a*.6),c=.5+.5*Math.cos(ph*15+u*2);skull(lerp(t0,t1,u)*PI,ph,e+c*.012*Math.sin(u*PI)-.004,p);p.y-=(full?.07:.05)*u*u*(1-a*a);const d=.7+.32*c;k.setRGB(d,d,d);w[0]=ph*1.4;w[1]=u*.7})),hm))}
 if(bd==='schnurr'||bd==='voll'||bd==='kinn')for(const s of[-1,1])g.add(mesh(strand('schn'+s,[V3(0,-.158,.318),V3(s*.05,-.156,.322),V3(s*.1,-.18,.3),V3(s*.142,-.176,.272)],u=>.034*Math.pow(Math.sin(PI*(.22+u*.76)),.8)+.004,{flat:.8,n:10}),hm,0,0,0,false));
 const ac=L.acc||'none';
 if(ac!=='none'){const eck=ac==='eckig',fr=M(ac==='sonne'?'#33241f':eck?'#6a3526':'#d9a441',{roughness:.3,metalness:ac==='brille'?.25:0});
  // Fassung folgt der Rundung des Gesichts: Punkt auf dem Glas (a, b) -> Kopfoberfläche mit Abstand
  const RX=eck?.1:.094,RY=eck?.076:.09,Q=eck?.5:.96,at=(s,x,y,e)=>{const p=skull(.55*PI,s*.42,.05+e),c=Math.cos(s*.36),n=Math.sin(s*.36);return V3(p.x+x*c,p.y+y,p.z-x*n)},po=v=>Math.sign(v)*Math.pow(Math.abs(v),Q);
  for(const s of[-1,1]){g.add(mesh(geo('fass'+eck+s,()=>surf(44,8,(u,v,p)=>{const a=u*TAU,b=v*TAU,r=.0095,k=1+Math.cos(b)*r/.085;p.copy(at(s,po(Math.cos(a))*RX*k,po(Math.sin(a))*RY*k,Math.sin(b)*r))})),fr,0,0,0,false));
   if(ac==='sonne')g.add(mesh(geo('glas'+s,()=>surf(6,32,(u,v,p,k)=>{const a=v*TAU;p.copy(at(s,Math.cos(a)*RX*u,Math.sin(a)*RY*u,.012*(1-u*u)));const h=.5+.5*Math.sin(a)*u,sh=Math.exp(-Math.pow((Math.sin(a)*u*.7+Math.cos(a)*u*.7-.35)/.13,2))*.35;k.setRGB(.16-.08*h+sh,.09-.03*h+sh,.1+.02*h+sh)})),M('#ffffff',{roughness:.14,side:THREE.DoubleSide}),0,0,0,false));
   const o=at(s,s*RX,.018,0);g.add(mesh(strand('bug'+eck+s,[o,skull(.525*PI,s*1.02,.03),skull(.51*PI,s*1.32,.026),skull(.505*PI,s*1.62,.03)],u=>.0085,{n:14,seg:8}),fr,0,0,0,false))}
  const i0=at(-1,RX,.012,0),i1=at(1,-RX,.012,0);g.add(mesh(strand('steg'+eck,[i0,V3(0,i0.y+.016,i0.z+.026),i1],u=>.0085,{n:10,seg:8}),fr,0,0,0,false))}
 if(bd==='fein'){// schmaler Schnurrbart mit hochgezogenen Spitzen, kleiner Bart unter der Lippe
  for(const s of[-1,1])g.add(mesh(strand('fein'+s,[skull(.652*PI,s*.03,.002),skull(.66*PI,s*.13,.006),skull(.67*PI,s*.26,.005),skull(.664*PI,s*.36,.005),skull(.65*PI,s*.405,.005)],u=>.0145*Math.pow(1-u,.62)*(.72+.6*Math.min(1,u*4)*(1-u*.4))+.0025,{flat:.62,n:18,seg:10,rid:4}),hm,0,0,0,false));
  g.add(mesh(strand('fliege',[skull(.75*PI,0,-.002),skull(.762*PI,0,.004),skull(.776*PI,0,.004),skull(.789*PI,0,.0)],u=>.019*Math.pow(1-u,.6)+.002,{flat:.42,n:10,seg:10,rid:4}),hm,0,0,0,false))}
 if(L.ohrring){const o=mesh(tor(.026,.0062,TAU,10,24),M('#e2e6ec',{roughness:.22,metalness:.45}),L.ohrring*HR*1.045,-.125,.004,false);o.rotation.y=1.2;g.add(o)}
 bake(g);head.userData.face=f;head.userData.open=open;head.userData.shut=shut;if(L.zwinkert)head.userData.wink=new THREE.MeshStandardMaterial({map:faceTex(L,2),roughness:.48})}
// Kurzer, dichter Vollbart: liegt eng an, Koteletten laufen bis zu den Ohren aus, dazu ein gestutzter Schnurrbart
function bartDicht(g,L){const hm=hairM('#ffffff'),B=C(mixC(L.hairC,'#1e120c',.3)),H=C(L.skin);g.add(mesh(geo('bartD'+L.hairC+L.skin,()=>surf(30,110,(u,v,p,k,w)=>{const A=1.6,ph=(v*2-1)*A,a=Math.abs(ph),mund=Math.exp(-Math.pow(a/.27,4)),t0=.75-.08*smooth3(.2,.36,a)+.016*smooth3(.5,.8,a)-.18*smooth3(.85,1.5,a),t1=lerp(.925,.655,Math.pow(a/A,2.1)),r=Math.min(1,u/.12)*Math.min(1,(1-u)/.1)*Math.min(1,(A-a)/.12),fr=Math.sin(ph*64+u*6)*.5+Math.sin(ph*37-u*11)*.5;skull((lerp(t0,t1,u)+.004*Math.sin(ph*47)*(1-u))*PI,ph,-.004+r*(.0125+.003*fr+.006*Math.exp(-Math.pow(a/.4,2))*smooth3(.2,.8,u)),p);
  k.copy(H).lerp(B,smooth3(-.05,.24,u+.05*fr)*smooth3(0,.13,A-a)).multiplyScalar(1+.24*fr*smooth3(.1,.3,u));w[0]=ph*1.6;w[1]=u*.8})),hm));
 const sm=hairM(mixC(L.hairC,'#1e120c',.3));for(const s of[-1,1])g.add(mesh(strand('schnD'+s,[skull(.668*PI,-s*.02,.001),skull(.664*PI,s*.1,.006),skull(.668*PI,s*.21,.007),skull(.677*PI,s*.32,.005),skull(.683*PI,s*.42,.001)],u=>.0225*Math.pow(Math.sin(PI*(.3+u*.55)),.8)+.002,{flat:.5,n:16,seg:10,rid:5}),sm,0,0,0,false))}
// Geschliffene Schmucksteine im Gesicht: ein Netz für alle, jede Facette mit eigenem Lichtwert
function glitzerSteine(g){g.add(mesh(geo('glitz',()=>{const P=[],C0=[],U=[],I=[],q=new THREE.Color(),F=['#ff5fa8','#a4e034','#ffb03a','#45c3f0','#c9a2ff','#ff7a4a','#f4f2ff','#2fc7a2'],S=[[-.34,.622,.0085],[-.47,.612,.0105],[-.6,.6,.0085],[-.54,.642,.0075],[-.7,.622,.0095],[-.79,.58,.007],[-.8,.5,.0075],
  [.33,.625,.0075],[.44,.612,.0105],[.57,.602,.008],[.5,.642,.009],[.66,.628,.0105],[.75,.592,.0075],[.82,.53,.0085],[.8,.455,.007],[.68,.405,.009],[.54,.38,.0075]];
 S.forEach(([a,t,r],i)=>{const m=skull(t*PI,a,0),n=skull(t*PI,a,.1).sub(m).normalize(),x=V3(0,1,0).cross(n).normalize(),y=V3(0,0,0).crossVectors(n,x),c=F[(i*5+(i>>2))%8],pt=(k,R,h)=>{const w=(k+(h>.5?.5:0))/6*TAU;return m.clone().addScaledVector(x,Math.cos(w)*R*r).addScaledVector(y,Math.sin(w)*R*r).addScaledVector(n,.003+h*r*.62)};
  const tri=(A,B,D,l)=>{q.set(c).convertSRGBToLinear();if(l>1)q.lerp(new THREE.Color(1,1,1),l-1);else q.multiplyScalar(l);for(const p of[A,B,D]){P.push(p.x,p.y,p.z);C0.push(q.r,q.g,q.b);U.push(0,0);I.push(I.length)}};
  for(let k=0;k<6;k++){const l=.62+.75*Math.abs(Math.sin(k*2.1+i));tri(pt(k,1,-.3),pt(k+1,1,-.3),pt(k,.62,1),l);tri(pt(k+1,1,-.3),pt(k+1,.62,1),pt(k,.62,1),l*.82+.1);tri(pt(k,.62,1),pt(k+1,.62,1),m.clone().addScaledVector(n,.003+r*.62),k===1?1.75:k===2?1.4:1.1)}});
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C0,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);G.computeVertexNormals();return G}),M('#ffffff',{roughness:.2}),0,0,0,false))}
// ---------- Frisuren ----------
// Wie weit eine Kopfbedeckung reicht: t = Rand (in PI ab Scheitel, je Richtung), e = Platz darunter. Kein Haar darf dort hindurchragen.
const COVER={cap:{t:p=>capEdge(p)+.02+.03*Math.max(0,Math.cos(p)),e:.026},beanie:{t:p=>beanEdge(p)+.02,e:.028},straw:{t:p=>.4-.05*Math.cos(p),e:.04,brim:1},kapitaen:{t:p=>.39-.02*Math.cos(p),e:.03},crown:{t:p=>.29,e:.026},kopftuch:{t:p=>lerp(.32,.63,smooth3(.8,2.4,Math.abs(p))),e:.045},flower:{t:p=>.36,e:.05,}};
COVER.capb=COVER.cap;COVER.blumenhut=COVER.straw;
function underHat(g,id){const h=COVER[id];if(!h)return;const o=V3(0,0,0);for(const m of g.children){const q=m.geometry.attributes.position;for(let i=0;i<q.count;i++){let x=q.getX(i),y=q.getY(i),z=q.getZ(i);const l=Math.hypot(x,y,z)||1e-6,t=Math.acos(clamp(y/l,-1,1)),ph=Math.atan2(x,z),T=h.t(ph);let tp=t;for(let n=0;n<4;n++){skull(tp,ph,0,o);tp=clamp(tp+t-Math.acos(clamp(o.y/o.length(),-1,1)),0,PI)}skull(tp,ph,0,o);const s=o.length(),e=l-s;
 if(e>0){let f=smooth3(T,T+.16,t/PI);const mx=lerp(h.e,1.4,f*f*f);if(f<1){const k=(s+Math.max(Math.min(e,.016),mx*(1-Math.exp(-e/mx))))/l;x*=k;y*=k;z*=k}}
 if(h.brim){const r=Math.hypot(x,z);if(r>.34){const u=clamp((r-.385)/.275,0,1),b=.15-.075*Math.sin(u*PI*.5)+.03*u*u+.02+.1*z-.03;if(y>b)y=b}}
 q.setXYZ(i,x,y,z)}m.geometry.computeBoundingSphere()}}
// Haarmantel: wächst vom Scheitel nach unten. len(ph) = Länge in Vielfachen von PI, ab dem Ohr fällt langes Haar frei herab.
function mantle(key,o){return geo('mt'+key,()=>{const N=o.n||16,vol=o.vol===undefined?.05:o.vol,cl=o.cling;return surf(26,o.seg||96,(u,v,p,k,w)=>{
 const ph0=(v-.5)*TAU,a=Math.abs(ph0),last=u>.965,s=last?.955:Math.min(1,u/.955),c=Math.pow(Math.abs(Math.cos((ph0+(o.off||0))*N/2)),.75),jag=o.jag===undefined?.13:o.jag;
 let Ln=o.len(ph0,a)*(1-jag*(1-c)*(a<1.1||!o.even?1:.35));const t=Ln*s*PI,TD=.53*PI,front=1-smooth3(.7,1.2,a);
 let ph=ph0+(o.sweep||0)*front*s*s+(o.wave?Math.sin(s*Ln*9+1.6*Math.cos(ph0*2)+.8*Math.sin(ph0*5))*o.wave*smooth3(.35,.7,s*Ln):0);
 const top=Math.max(0,Math.cos(Math.min(t,PI/2)));let e=vol*(.45+.55*top)+.018+.02*c*smooth3(.08,.4,s)*(o.rid===undefined?1:o.rid);if(o.lift)e+=o.lift(ph0,t/PI,s);if(o.noise)e+=o.noise*(Math.sin(ph0*9+t*5)*Math.sin(t*11+ph0*3)*.5+.5);
 e*=1-.35*smooth3(.75,1,s);if(last)e*=.15;
 if(cl||t<=TD)skull(t,ph,e,p);else{const d=(t-TD)*HR*1.02;skull(TD,ph,e+(o.flare||0)*d*(1-smooth3(.6,1,s)*(o.curl||0)),p);p.y-=d;if(a<1.25)p.z*=1-.25*Math.min(1,d*2)}
 const b=(.62+.4*c)*(.86+.14*Math.min(1,s*2))+.2*Math.exp(-Math.pow((t/PI-.27)/.07,2))*(o.shine===undefined?1:o.shine)+(o.dark?-.1*(1-s):0),q=last?.5:b;if(o.farbe)o.farbe(ph0,t/PI,q,k);else k.setRGB(q,q,q);w[0]=ph0*1.15;w[1]=t*.42})})}
const hem=(f,s,b,x0=.72,x1=1.15)=>(ph,a)=>a<1.7?lerp(f,s,smooth3(x0,x1,a)):lerp(s,b,smooth3(1.7,2.15,a));
const part=(c,f,s,b)=>(ph,a)=>a<.95?lerp(c,f,Math.pow(smooth3(0,.95,a),.8)):a<1.7?lerp(f,s,smooth3(.95,1.25,a)):lerp(s,b,smooth3(1.7,2.15,a));
function addHair(head,id,c,hat,skin){if(!HAIR[id]&&id!=='straehne'&&id!=='welle')id='kurz';if(id==='glatze')return;
 const m=hairM(c),g=new THREE.Group(),sk=skin||'#f6c9a0';head.add(g);const cov=hat;if(hat==='flower')hat='';const H=hat?'h':'',add=(ge,x=0,y=0,z=0,mt=m)=>{const o=mesh(ge,mt,x,y,z);g.add(o);return o};
 const cap=(k,o)=>add(mantle(id+k+H,hat?Object.assign({},o,{vol:Math.max(.02,o.vol||0)}):o));
 const st=(k,pts,w,o)=>add(strand(id+k,pts,w,o)),tie=(x,y,z,r,rx,ry,col)=>{const t=add(tor(r,.026,TAU,10,20),x,y,z,M(col||'#e8604c',{roughness:.6}));t.rotation.set(rx,ry||0,0);return t};
 const S1=(th,ph,e)=>skull(th*PI,ph,e),spike=(k,L,w,o)=>L.forEach((q,i)=>st(k+i,q,u=>w*Math.pow(1-u,.75)*(u<.12?.6+u*3.3:1)+.003,Object.assign({n:8,seg:8,rid:2},o)));
 const fuzz=(k,len,sk2)=>add(mantle(id+k,{vol:.002,len,jag:.02,rid:.1,cling:1,n:30,shine:.3}),0,0,0,sk2?T(mixC(c,sk,.42),'fur',{roughness:.95,side:THREE.DoubleSide}):T(c,'fur',{roughness:.95,side:THREE.DoubleSide}));
 const braid=(k,x,y,z,n,dx,dy,dz,r)=>{for(let i=0;i<n;i++){const f=i/(n-1),q=r*(1-f*.45);for(const s of[-1,1]){const b=add(geo('brd',()=>surf(8,12,(u,v,p,k)=>{const a=v*TAU,t=u*PI,h=Math.sin(t);p.set(h*Math.cos(a)*.8,Math.cos(t)*1.35,h*Math.sin(a)*.85);const d=.78+.24*Math.abs(Math.sin(a*2));k.setRGB(d,d,d)})),x+dx*f+s*q*.42,y+dy*f,z+dz*f-Math.sin(f*PI)*.03+(s>0?.008:-.008));b.scale.setScalar(q);b.rotation.z=s*.62}}
  tie(x+dx*1.05,y+dy*1.05,z+dz*1.05,r*.45,PI/2);st(k+'e',[V3(x+dx*1.05,y+dy*1.05,z+dz*1.05),V3(x+dx*1.08,y+dy*1.05-.05,z+dz*1.08),V3(x+dx*1.05,y+dy*1.05-.12,z+dz*1.05)],u=>r*.6*Math.sin(PI*(.25+u*.72)),{n:6})};
 const knot=(k,x,y,z,r)=>{const b=add(geo('knot',()=>surf(22,40,(u,v,p,k)=>{const t=u*PI,a=v*TAU,sp=.5+.5*Math.cos(a*3+t*5),R=1+.09*sp;p.set(Math.sin(t)*Math.cos(a)*R,Math.cos(t)*.86*R,Math.sin(t)*Math.sin(a)*R);const d=.66+.4*sp;k.setRGB(d,d,d)})),x,y,z);b.scale.setScalar(r);b.rotation.set(-.4,0,x*-.8)};
 const pulled={vol:.012,jag:.05,n:26,rid:.45};// streng nach hinten gekämmt
 switch(id){
 case 'kurz':cap('',{len:hem(.4,.53,.7),sweep:.24,cling:1,n:15,vol:.055});break;
 case 'seite':cap('',{len:(p,a)=>hem(.37+.05*Math.sin(p+.5),.53,.7)(p,a),sweep:.55,cling:1,n:14,vol:.05,lift:(p,t)=>.055*Math.exp(-Math.pow((p+.35)/.8,2)-Math.pow((t-.2)/.13,2))});break;
 case 'stoppel':fuzz('',hem(.31,.47,.7));break;
 case 'wuschel':cap('',{len:hem(.41,.56,.74),sweep:.12,cling:1,n:12,vol:.07,jag:.2,noise:.05});if(!hat)spike('w',Array.from({length:13},(_,i)=>{const p=i*2.4,t=.05+.021*i;return[S1(t,p,.05),S1(t+.05,p+.2,.13),S1(t+.13,p+.5,.15)]}),.07);break;
 case 'scheitel':cap('',{len:part(.13,.45,.56,.72),cling:1,n:14,vol:.05,jag:.1,lift:(p,t)=>-.03*Math.exp(-Math.pow(p/.16,2))*(Math.abs(p)<1.5?1:0)});break;
 case 'bob':cap('',{len:(p,a)=>hem(.405,.85,.9,.75,1.05)(p,a),n:22,vol:.045,flare:.28,curl:.9,jag:.05,even:1});break;
 case 'mittel':cap('',{len:hem(.4,1.02,1.08,.72,1.05),sweep:.3,n:18,vol:.045,flare:.12,curl:.6,jag:.09,even:1});break;
 case 'lang':cap('',{len:part(.16,.47,1.42,1.5),n:20,vol:.045,flare:.06,jag:.07,even:1});break;
 case 'wellen':cap('',{len:part(.16,.47,1.5,1.62),n:16,vol:.055,flare:.16,wave:.11,jag:.1,even:1});break;
 case 'surfer':cap('',{len:hem(.42,.98,1.0,.7,1.05),sweep:.5,n:15,vol:.06,flare:.2,wave:.13,jag:.18});break;
 case 'zopf':{// Ponytail: glatt nach hinten gekämmt, fest am Hinterkopf gebunden (unter Hüten tiefer), der Schweif fächert in mehreren Strähnen auf
  const tief=!!hat,th=!hat?.29:hat==='beanie'?.56:hat==='crown'?.43:.52,A=S1(th,PI,.022),D=S1(th,PI,.1).sub(A).normalize();
  cap('',Object.assign({},pulled,{len:hem(.34,.47,.62),sweep:.5,cling:1,n:22,rid:.7,vol:.026,lift:(p,t)=>{const b=(PI-Math.abs(p))*Math.sin(Math.min(t,.5)*PI)/.3,h=(t-th)/.085;return .034*Math.exp(-b*b-h*h)}}));
  const gb=T('#e8604c','weave',{roughness:.85}),t=add(geo('scrunch',()=>surf(60,12,(u,v,p,q,w)=>{const a=u*TAU,b=v*TAU,f=Math.cos(a*11),R=.062,s=.029+.005*f;p.set(Math.cos(a)*(R+Math.cos(b)*s),Math.sin(a)*(R+Math.cos(b)*s),Math.sin(b)*s*1.05);const d=.86+.16*f;q.setRGB(d,d,d);w[0]=u*3;w[1]=v*.6})),0,A.y+D.y*.034,A.z+D.z*.034,gb);t.rotation.x=Math.atan2(D.y,-D.z);
  if(tief)g.userData.schweif=[t];const W=tief?[[-.05,-.115],[-.19,-.165],[-.37,-.15],[-.56,-.09]]:[[.02,-.2],[-.15,-.27],[-.38,-.25],[-.62,-.17]];// Verlauf ab dem Gummi: Höhe, Tiefe
  [[0,0,1,.105],[-.05,.01,.93,.068],[.05,.015,.95,.068],[-.03,-.03,.86,.064],[.035,-.028,.9,.064],[0,.035,.88,.066]].forEach(([x,q,l,w],i)=>{const P=[V3(0,A.y-D.y*.05,A.z-D.z*.05),V3(x*.35,A.y+D.y*.07,A.z+D.z*.07)];W.forEach(([a,b],n)=>P.push(V3(x*[.9,1.35,1.3,.6][n]+n*.006,A.y+a*(n>1?l:1)+(n<1?q*.5:0),A.z+b-q*[.7,1,.7,.2][n])));
   const e=st('t'+(tief?'h'+th:'')+i,P,u=>w*(.45+.55*smooth3(.08,.36,u))*Math.pow(1-smooth3(.55,1.02,u),.75)+.003,{n:24,seg:i?10:16,rid:i?3:5,tw:i?1.5:1});if(tief)g.userData.schweif.push(e)})}break;
 case 'zoepfe':cap('',Object.assign({},pulled,{len:part(.12,.44,.55,.66),cling:1,n:18,rid:.7,vol:.03}));for(const s of[-1,1])braid('z'+s,s*.33,-.13,-.09,6,s*.1,-.42,.06,.085);break;
 case 'flecht':cap('',{len:part(.13,.46,.56,.68),cling:1,n:16,vol:.045,jag:.08});braid('f',0,-.05,-.37,8,.0,-.6,.03,.1);break;
 case 'dutt':cap('',Object.assign({},pulled,{len:hem(.37,.52,.66),sweep:.3,cling:1,n:18,rid:.7,vol:.03}));if(!hat){knot('d',0,.4,-.17,.16);tie(0,.31,-.14,.105,PI/2-.4)}break;
 case 'buns':cap('',Object.assign({},pulled,{len:part(.12,.44,.54,.66),cling:1,n:18,rid:.7,vol:.03}));if(!hat)for(const s of[-1,1]){knot('b',s*.25,.31,-.08,.125);const t=tie(s*.205,.25,-.065,.08,PI/2,0);t.rotation.set(PI/2,s*.7,0)}break;
 case 'manbun':fuzz('u',hem(.4,.5,.7),1);cap('',{len:hem(.3,.36,.42),vol:.02,jag:.03,n:24,rid:.6,cling:1});if(!hat){knot('m',0,.31,-.27,.115);tie(0,.255,-.225,.075,PI/2-.85,0,'#4a3226')}break;
 case 'undercut':fuzz('u',hem(.35,.5,.7),1);cap('',{len:(p,a)=>.33+.08*Math.sin(p+.3),sweep:.8,vol:.055,n:12,jag:.12,cling:1,lift:(p,t)=>.06*Math.exp(-Math.pow((p-.2)/.9,2)-Math.pow((t-.18)/.14,2))});break;
 case 'quiff':fuzz('u',hem(.33,.5,.7),1);cap('',{len:(p,a)=>lerp(.29,.36,smooth3(.5,1.4,a)),vol:.05,n:13,jag:.06,cling:1,lift:(p,t)=>.15*Math.exp(-Math.pow(p/.75,2)-Math.pow((t-.2)/.09,2))});break;
 case 'tolle':cap('',{len:(p,a)=>hem(.3,.53,.7)(p,a),vol:.045,n:15,jag:.05,cling:1,lift:(p,t)=>.2*Math.exp(-Math.pow(p/.6,2)-Math.pow((t-.21)/.08,2))});break;
 case 'welle':{// nach hinten geworfene Wellen mit Volumen, Seiten kürzer, eine lose Strähne in der Stirn
  add(mantle('welleF',{vol:.002,len:hem(.275,.55,.7,.62,1.4),jag:0,rid:0,cling:1,n:30,shine:.3,seg:120}),0,0,0,T(c,'fur',{roughness:.95,side:THREE.DoubleSide}));cap('',{seg:180,len:(p,a)=>hem(.275,.455,.675,.6,1.42)(p,a),sweep:.6,wave:.05,cling:1,n:46,vol:.03,rid:.32,jag:0,shine:.6,lift:hat?null:(p,t,s)=>.03*Math.exp(-Math.pow((t-.05)/.2,2))+.045*Math.exp(-Math.pow(p/1.2,4)-Math.pow((t-.15)/.09,2))+.007*Math.sin(p*4+t*15)*smooth3(.05,.2,t)*(1-smooth3(.7,1,s))-.04*smooth3(.45,1,s)*smooth3(.55,1.1,Math.abs(p))});
  if(!hat){const z=mulberry(77),lk=(k,P,w,n=18)=>st(k,P,u=>w*Math.pow(Math.sin(PI*(.1+u*.88)),.7)+.002,{n,seg:10,rid:4,flat:.5});
   // Stirnlocken: am Ansatz angewachsen, unterschiedlich hoch, fallen zur Seite nach hinten
   for(let i=0;i<14;i++){const p=-1.1+i*.165+z()*.08,h=.028*z()+.05*Math.exp(-Math.pow((p+.15)/.65,2)),d=.16+z()*.22;lk('t'+i,[S1(.282,p,-.006),S1(.25,p+.03,.03+h*.5),S1(.2,p+d*.5,.062+h),S1(.13,p+d*1.4,.075+h),S1(.075,p+.8+d,.066+h*.3),S1(.1,p+1.7+d,.04),S1(.17,p+2+d,.012)],.05+.014*z(),24)}
   // Seiten: schmale Strähnen, glatt nach hinten gekämmt
   for(const s of[-1,1])for(let i=0;i<5;i++){const p=s*(.86+i*.06),t=.2+i*.043;lk('w'+s+i,[S1(t+.045,p,.006),S1(t+.052,p+s*.22,.02),S1(t+.08,p+s*.6,.021),S1(t+.125,p+s*1,.014),S1(t+.175,p+s*1.35,.0)],.024,18)}
   st('l',[S1(.24,.4,.05),S1(.28,.55,.085),S1(.35,.67,.055),S1(.42,.69,.026),S1(.475,.74,.018)],u=>.0095*Math.pow(1-u,.5)+.002,{n:16,seg:8,rid:2})}}break;
 case 'straehne':{const B=C(c),Wh=C('#f1f1f4'),o={seg:150,len:(p,a)=>hem(.29,.45,.64,.72,1.2)(p,a),vol:.035,n:22,rid:.75,jag:.03,cling:1,shine:.7,lift:(p,t,s)=>-.04*smooth3(.55,1,s)*smooth3(.75,1.15,Math.abs(p))+.125*Math.exp(-Math.pow(Math.abs(p-.06)/1.02,3.2)-Math.pow((t-.18)/.12,2))+.045*Math.exp(-Math.pow((t-.02)/.16,2))+.02*Math.exp(-Math.pow((t-.25)/.05,2)-p*p),farbe:(p,t,q,k)=>{const x=p-.36+1.1*Math.max(0,.29-t),f=smooth3(.33,.26,Math.abs(x)+.03*Math.sin(t*40))*smooth3(.03,.1,t)*(Math.sin(p*47+t*6)>.93?.45:1);k.copy(B).lerp(Wh,f).multiplyScalar(f>.5?Math.min(1.05,q*1.02):q*1.35)}};fuzz('s',hem(.25,.53,.72,.82,1.12));add(mantle('straehne'+H,hat?Object.assign(o,{vol:.02,lift:null}):o),0,0,0,hairM('#ffffff'))}break;
 case 'igel':cap('',{len:hem(.33,.5,.68),vol:.03,cling:1,n:14,jag:.15});if(!hat)spike('i',Array.from({length:30},(_,i)=>{const t=.03+.36*Math.sqrt(i/30),p=i*2.4;return[S1(t,p,.01),S1(t-.005,p,.11),S1(Math.max(.005,t-.02),p,.2-.12*t)]}),.066,{n:5});break;
 case 'iro':fuzz('u',hem(.31,.48,.7),1);if(!hat)spike('i',Array.from({length:11},(_,i)=>{const t=-.27+i*.085,a=t<0?0:PI,q=Math.abs(t);return[S1(q,a,0),S1(q,a,.14),S1(Math.max(.002,Math.abs(t+.02)),t+.02<0?0:PI,.27-Math.abs(i-4)*.018)]}),.085,{flat:.62,n:7});break;
 case 'afro':{const N=hat?.35:1;add(geo('afro'+H,()=>surf(44,80,(u,v,p,k,w)=>{const ph=(v-.5)*TAU,a=Math.abs(ph),L=hem(.35,.6,.78,.6,1.15)(ph,a),last=u>.96,t=Math.min(1,u/.95)*L*PI,b=Math.sin(ph*13+Math.sin(t*9))*Math.sin(t*17+Math.sin(ph*5)),e=(.17*N*Math.pow(1-Math.pow(Math.min(1,u/.95),5),.5)+.035)*1+.016*b;skull(t,ph,last?0:e,p);const d=.74+.22*b+.12*Math.cos(t);k.setRGB(d,d,d);w[0]=ph*1.2;w[1]=t})),0,0,0,T(c,'fur',{roughness:.92,side:THREE.DoubleSide}))}break;
 case 'locken':{cap('',{len:hem(.36,.6,.76),vol:.03,cling:1,n:12,jag:.05});const r=mulberry(11),cu=geo('curl',()=>surf(20,9,(u,v,p,k,w)=>{const a=u*TAU*1.6,R=.05*(1-u*.35),q=v*TAU,s=.024*Math.sin(PI*(.1+u*.86));p.set(Math.cos(a)*(R+Math.cos(q)*s),.04-u*.08+Math.sin(q)*s,Math.sin(a)*(R+Math.cos(q)*s));const d=.75+.3*Math.sin(q);k.setRGB(d,d,d);w[0]=v;w[1]=u*2}));for(let t=hat?.42:.05;t<.72;t+=.082){const n=Math.round(15*Math.sin(PI*t)+2);for(let i=0;i<n;i++){const p=i/n*TAU-PI+t*7,a=Math.abs(Math.atan2(Math.sin(p),Math.cos(p)));if(t*1.03>hem(.41,.62,.78)(p,a))continue;const q=S1(t,p,.055+r()*.03),o=add(cu,q.x,q.y,q.z);o.rotation.set(r()*3,r()*6,r()*3);o.scale.setScalar(1+r()*.35)}}}break;
 case 'locs':{cap('',{len:part(.12,.4,.52,.62),cling:1,n:20,vol:.035,jag:.02});for(let i=0;i<22;i++){const p=.98+i/21*(TAU-1.96),a=S1(.3,p,.045),b=S1(.5,p,.06),l=.3+.05*Math.sin(i*2.3);st('l'+i,[a,b,V3(b.x*1.08,-.02-l*.6,b.z*1.05),V3(b.x*1.04,-.05-l*1.2,b.z*1.02)],u=>.032*(1-u*.25)*(1+.12*Math.sin(u*40)),{n:16,seg:7,rid:2,tw:14});if(i%4===1){const e=add(cyl(.036,.036,.04,10),b.x*1.05,-.05-l*1.05,b.z*1.03,M('#e0a640',{roughness:.4}))}}}break;
 }
 const sch=g.userData.schweif;if(sch)sch.forEach(o=>g.remove(o));bake(g);if(cov)underHat(g,cov);
 if(sch){const q=new THREE.Group();sch.forEach(o=>q.add(o));bake(q);while(q.children.length)g.add(q.children[0])}}// Schweif beginnt unter dem Hutrand und bleibt, wie er ist
// ---------- Kopfbedeckungen ----------
const capEdge=p=>.4-.015*Math.cos(p),beanEdge=p=>.425-.045*Math.cos(p);// Rand in PI ab Scheitel
function hatDome(key,th,e,o={}){return geo('hd'+key,()=>surf(18,48,(u,v,p,k,w)=>{const ph=(v-.5)*TAU,t=u*th*PI,s=o.seam?Math.pow(Math.abs(Math.sin(ph*o.seam/2)),.12):1;skull(t,ph,e+(o.puff||0)*Math.sin(u*PI*.9)-(1-s)*.012,p);p.y*=o.h||1;if(u>.99&&o.in)skull(t,ph,.02,p);const d=.82+.18*s;k.setRGB(d,d,d);w[0]=v*2;w[1]=u*.8}))}
function hatFor(head0,O,gear){const id=gear&&gear.hat||O.hat,h=CL.hat[id]||{c:gear&&gear.hatC||'#33507a'};if(!id||id==='none')return;const g=new THREE.Group();head0.add(g);const add=(ge,mt,x=0,y=0,z=0)=>{const o=mesh(ge,mt,x,y,z);g.add(o);return o};
 if(id==='cap'||id==='capb'){const m=T(h.c,'weave',{side:THREE.DoubleSide}),dk=T(darker(h.c,.8),'weave',{side:THREE.DoubleSide});
  add(geo('kappe',()=>surf(24,96,(u,v,p,k,w)=>{const ph=(v-.5)*TAU,ed=capEdge(ph),q=u<.93?u/.93:1,t=q*ed*PI,s=Math.abs(Math.sin(ph*3)),nah=Math.exp(-Math.pow(s/.05,2)),doppel=Math.exp(-Math.pow((s-.17)/.035,2));skull(t,ph,(u<.93?.05:.03)+.016*(1-q*q)+.024*Math.max(0,Math.cos(ph))*Math.sin(q*PI)-nah*.005,p);const d=1-.24*nah-.1*doppel-(q>.93&&u<.93?.14:0);k.setRGB(d,d,d);w[0]=v*2;w[1]=u*.7})),m);
  // Schirm: sitzt fest am vorderen Rand, ragt nach vorn und wölbt sich zu den Seiten nach unten
  add(geo('schirm',()=>{const A=1.02,o=V3(0,0,0),rand=a=>skull(capEdge(a)*PI,a,.044,V3(0,0,0)),E=rand(A),F=rand(0),f=(r,s)=>{const b=rand(s*A),as=Math.abs(s),X=E.x*1.05*Math.sign(s)*Math.pow(as,.92),Z=E.z+.004+(F.z+.235-E.z)*Math.sqrt(Math.max(0,1-Math.pow(as,2.7))),x=lerp(b.x,X,r),z=lerp(b.z,Z,r),q=x/E.x,vor=z-b.z;return o.set(x,lerp(b.y,F.y,Math.min(1,r*2))+.006-.05*vor/.235*r-.062*q*q*Math.min(1,r*1.6)*(1-.3*as),z)};
   return surf(26,48,(u,v,p,k,w)=>{const s=(v-.5)*2,oben=u<=.5,r=oben?u*2:2-u*2,d0=.009*Math.sqrt(Math.max(0,1-Math.pow(r,8)));p.copy(f(r,s));p.y+=oben?d0:-d0;const n=Math.abs(((r*6)%1)-.5)*2,d=oben?(r<.08?.7:.8+.2*Math.min(1,n*4)):.62;k.setRGB(d,d,d);w[0]=v*1.3;w[1]=r*.45})}),T(darker(h.c,.93),'weave',{side:THREE.DoubleSide}));
  const kn=add(sph(.024,12,8),dk);skull(0,0,.056,kn.position);kn.scale.y=.6;
  const ab=(ge,mt,e)=>{const o=add(ge,mt);skull(.235*PI,0,e,o.position);o.rotation.x=-.8;return o};ab(sph(.058,28,12),M('#fff3d8'),.088).scale.z=.22;const bl=ab(sph(.03,14,10),M('#f0a83a'),.099);bl.scale.z=.3;for(let i=0;i<5;i++){const a=i/5*TAU,o=add(sph(.0145,10,8),M(h.c));skull(.235*PI,0,.099,o.position);o.position.x+=Math.sin(a)*.036;o.position.y+=Math.cos(a)*.036*.7;o.position.z-=Math.cos(a)*.036*.72;o.scale.setScalar(.8)}}
 else if(id==='beanie'){const m=T(h.c,'knit',{side:THREE.DoubleSide}),d=T(darker(h.c,.88),'knit',{side:THREE.DoubleSide});
  add(geo('muetze',()=>surf(24,96,(u,v,p,k,w)=>{const ph=(v-.5)*TAU,t=u*(beanEdge(ph)-.03)*PI,r=.5+.5*Math.cos(ph*20);skull(t,ph,.045+.03*Math.sin(Math.min(1,u*1.05)*PI*.75)+.007*r*smooth3(.1,.4,u),p);p.y+=.03*Math.exp(-Math.pow(u/.3,2));const q=.8+.2*r;k.setRGB(q,q,q);w[0]=v*3;w[1]=u*.7})),m);
  add(geo('bund',()=>surf(14,120,(u,v,p,k,w)=>{const ph=(v-.5)*TAU,a=u*TAU,r=.5+.5*Math.cos(ph*30),c=Math.cos(a),s=Math.sin(a);skull((beanEdge(ph)-.045)*PI+Math.sign(s)*Math.pow(Math.abs(s),.6)*.155,ph,.052+Math.sign(c)*Math.pow(Math.abs(c),.6)*.016+r*.007,p);const q=.74+.28*r;k.setRGB(q,q,q);w[0]=v*4;w[1]=u*.6})),d);
  add(geo('pomN',()=>surf(26,36,(u,v,p,k)=>{const t=u*PI,a=v*TAU,b=Math.sin(a*9+t*3)*Math.sin(t*11),R=.092*(1+.12*b);p.set(Math.sin(t)*Math.cos(a)*R,Math.cos(t)*R,-Math.sin(t)*Math.sin(a)*R);const d=.86+.16*b;k.setRGB(d,d,d)})),T('#fff3dc','fur'),0,HR+.135,0)}
 else if(id==='straw'||id==='blumenhut'){const m=T(id==='straw'?h.c:'#f2d58c','straw',{side:THREE.DoubleSide});g.rotation.x=-.1;g.position.y=.02;add(geo('strawN',()=>surf(30,64,(u,v,p,k,w)=>{const a=v*TAU,s=Math.sin(a),c=Math.cos(a);let r,y;if(u<.3){r=.285*Math.pow(u/.3,.6);y=.405-.02*Math.pow(u/.3,4)}else if(u<.55){const f=(u-.3)/.25;r=lerp(.295,.385,f);y=lerp(.38,.15,f)}else{const f=(u-.55)/.45;r=lerp(.385,.66,f);y=.15-.075*Math.sin(f*PI*.5)+.03*f*f+.014*Math.sin(a*3)*f}p.set(s*r,y,c*r*.98);const d=u>.97?.78:Math.round(u*30)%2?.88:1.03;k.setRGB(d,d,d);w[0]=v*4;w[1]=u*1.6})),m);
  add(geo('sbandN',()=>surf(6,48,(u,v,p)=>{const a=v*TAU,r=lerp(.386,.36,u);p.set(Math.sin(a)*(r+.008),lerp(.155,.235,u),Math.cos(a)*(r+.008)*.98)})),T('#d8503c','weave',{side:THREE.DoubleSide}));for(const s of[-1,1]){const l=add(sph(.055,12,8),T('#d8503c','weave',{side:THREE.DoubleSide}),.36+s*.0,.19+s*.03,.05-s*.06);l.scale.set(.45,.8,1.25)}
  if(id==='blumenhut')for(let i=0;i<7;i++){const a=-.9+i*.3,f=flowerHead(['#f58fa8','#fff6e6','#ffc94f','#f4705c'][i%4],.72);f.position.set(Math.sin(a)*.4,.2,Math.cos(a)*.4);f.rotation.set(1.1*Math.cos(a),0,-1.1*Math.sin(a));g.add(f)}}
 else if(id==='flower'){for(let i=0;i<14;i++){const a=i/14*TAU,q=skull(.31*PI,a,.085),f=flowerHead(['#f58fa8','#ffc94f','#fff6e6','#b79ae8','#f4805c'][i%5],i%2?.62:.8);f.position.copy(q);f.rotation.set(.75*Math.cos(a),a*2,-.75*Math.sin(a),'XZY');g.add(f);const l=add(sph(.05,10,6),T('#6f9a33','leather'),0,0,0);skull(.335*PI,a+.22,.08,l.position);l.scale.set(1.3,.3,.65);l.rotation.y=-a}}
 else if(id==='crown'){const m=M('#ffcf4a',{metalness:.35,roughness:.3,side:THREE.DoubleSide});add(geo('crownN',()=>surf(12,70,(u,v,p)=>{const a=v*TAU,z=Math.pow(Math.abs(Math.cos(a*3.5)),1.4),in2=u>.5,f=in2?1-(u-.5)*2:u*2,r=(in2?.235:.255)+f*.03;p.set(Math.sin(a)*r,.24+f*(.11+z*.13),Math.cos(a)*r)})),m);for(let i=0;i<7;i++){const a=i/7*TAU;add(sph(.03,12,10),M(['#e8405c','#3fa0f0','#46c890'][i%3],{roughness:.15}),Math.sin(a)*.268,.3,Math.cos(a)*.268);add(sph(.024,10,8),m,Math.sin(a)*.284,.495,Math.cos(a)*.284)}add(hatDome('crin',.24,.07),T('#b8304a','fur'))}
 else if(id==='kapitaen'){const w=T('#fff6e6','weave',{side:THREE.DoubleSide}),n=T(h.c,'weave',{side:THREE.DoubleSide}),go=M('#f0b840',{roughness:.35,metalness:.25});g.rotation.x=-.06;
  add(geo('kapT',()=>surf(16,56,(u,v,p,k,w)=>{const a=v*TAU,s=u<.5?u*2:1,f=u<.5?0:(u-.5)*2,r=u<.5?.42*Math.pow(s,.8):lerp(.42,.37,f);p.set(Math.sin(a)*r,.385-.03*s*s-(u<.5?0:f*.1)+Math.cos(a)*.03*(1-f),Math.cos(a)*r);w[0]=v*3;w[1]=u})),w);add(geo('kapB',()=>surf(6,56,(u,v,p,k,w)=>{const a=v*TAU,r=lerp(.375,.368,u);p.set(Math.sin(a)*r,lerp(.27,.15,u),Math.cos(a)*r);w[0]=v*3;w[1]=u*.2})),n);
  const br=add(geo('kapS',()=>surf(6,24,(u,v,p)=>{const a=(v-.5)*1.9,l=.16*u*Math.cos(a*.8);p.set(Math.sin(a)*(.37+l*.5),.165-.075*u*u-.02*u,Math.cos(a)*(.37)+l)})),M('#2a2430',{roughness:.3,side:THREE.DoubleSide}));add(tor(.386,.011,PI*.62,8,30),go,0,.18,0).rotation.set(PI/2,0,PI*.19);
  add(tor(.03,.009,TAU,8,18),go,0,.26,.385);add(rbox(.014,.085,.014,.005),go,0,.225,.388);const an=add(tor(.04,.01,PI,8,14),go,0,.225,.388);an.rotation.z=PI}
 else if(id==='kopftuch'){const m=clothMat({n:'kopftuch',c:h.c,c2:'#fff3dc',pat:'dots'});add(geo('tuch',()=>surf(16,56,(u,v,p,k,w)=>{const ph=(v-.5)*TAU,a=Math.abs(ph),L=lerp(.3,.6,smooth3(.8,2.4,a));skull(u*L*PI,ph,u>.97?.03:.078,p);w[0]=ph*.5;w[1]=u*.8})),m);for(const s of[-1,1]){const l=add(strand('tz'+s,[V3(0,-.1,-.37),V3(s*.07,-.16,-.45),V3(s*.1,-.3,-.45)],u=>.05*Math.sin(PI*(.3+u*.6)),{flat:.4,n:8}),m)}add(sph(.045,12,10),m,0,-.1,-.395)}
 bake(g)}
// ---------- Kleidung ----------
const fabric=(c,k)=>T(c,k,{side:THREE.DoubleSide,roughness:.88});
function clothMat(it){if(it.pat)return MC['cm'+it.n]||(MC['cm'+it.n]=new THREE.MeshStandardMaterial({map:patTex(it.pat,it.c,it.c2,1),roughness:.88,side:THREE.DoubleSide}));return fabric(it.c,it.tx||(it.hood||it.ls?'knit':'weave'))}
// ---------- Körperbau ----------
// Maße je Höhe: [Höhe, Breite, vorne, hinten]. Körper und Kleidung werden gemeinsam geformt, so bleiben alle Schichten sauber getrennt.
const PHYS={
 schlank:{b:[[.25,.93,.93,.93],[.5,.9,.88,.92],[.68,.84,.86,.88],[.82,.91,.9,.9],[.9,.93,.92,.92],[1,1,1,1]],arm:.88,leg:.88,sh:.93,hip:.94,out:0},
 duenn:{b:[[.25,.84,.84,.84],[.5,.77,.77,.8],[.68,.71,.74,.77],[.82,.8,.79,.8],[.9,.84,.82,.84],[1,.95,.95,.95]],arm:.72,leg:.72,sh:.84,hip:.82,out:-.03},
 trainiert:{b:[[.25,1,1,1],[.5,.95,.92,.98],[.63,.93,.92,.97],[.76,1.09,1.08,1.05],[.86,1.19,1.12,1.1],[.92,1.17,1.08,1.08],[.97,1.09,1.04,1.04],[1.02,1.05,1.03,1.03]],arm:1.2,leg:1.11,sh:1.16,hip:1,out:.05,musk:1},
 curvy:{b:[[.25,1.12,1.1,1.14],[.42,1.3,1.16,1.34],[.52,1.28,1.12,1.32],[.67,.94,.96,.96],[.8,1.1,1.24,1.02],[.88,1.05,1.12,1.02],[.95,1.02,1.02,1.02],[1,1,1,1]],arm:1.08,leg:1.27,sh:1,hip:1.2,out:.13},
 chubby:{b:[[.25,1.2,1.22,1.16],[.45,1.38,1.46,1.3],[.6,1.46,1.62,1.32],[.74,1.36,1.46,1.24],[.87,1.2,1.2,1.16],[.95,1.14,1.12,1.12],[1.02,1.05,1.05,1.05]],arm:1.34,leg:1.3,sh:1.12,hip:1.26,out:.2,face:1.035}
};
function physique(ch,id){const Q=PHYS[id];if(!Q)return;const {bd,arms,legs,head}=ch,K=Q.b,at=(y,i)=>{if(y<=K[0][0])return K[0][i];for(let n=1;n<K.length;n++)if(y<K[n][0]){const t=(y-K[n-1][0])/(K[n][0]-K[n-1][0]);return lerp(K[n-1][i],K[n][i],t*t*(3-2*t))}return K[K.length-1][i]};
 const warp=(g,f)=>{const s=[1,1];for(const m of g.children){const p=m.geometry.attributes.position,n=m.geometry.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);f(x,y,z,s);p.setX(i,x*s[0]);p.setZ(i,z*s[1]);const a=n.getX(i)/s[0],b=n.getY(i),c=n.getZ(i)/s[1],l=Math.hypot(a,b,c)||1;n.setXYZ(i,a/l,b/l,c/l)}m.geometry.computeBoundingSphere();m.geometry.computeBoundingBox()}};
 warp(bd,(x,y,z,s)=>{s[0]=at(y,1);const k=smooth3(-.05,.05,z);s[1]=lerp(at(y,3),at(y,2),k);if(Q.musk&&z>0)s[1]+=.085*Math.exp(-Math.pow((y-.82)/.05,2))*Math.exp(-Math.pow((Math.abs(x)-.075)/.045,2))});// angedeutete Brustmuskeln
 for(const a of arms){warp(a,(x,y,z,s)=>{let f=lerp(1,Q.arm,smooth3(-.32,-.2,y));if(Q.musk)f*=1+.05*Math.exp(-Math.pow((y+.03)/.04,2))+.075*Math.exp(-Math.pow((y+.15)/.045,2))+.05*Math.exp(-Math.pow((y+.235)/.03,2));/* Schulter, Oberarm, Unterarm */s[0]=s[1]=f});const sd=Math.sign(a.position.x);a.position.x*=Q.sh;a.rotation.z+=sd*Q.out}
 for(const l of legs){warp(l,(x,y,z,s)=>{s[0]=s[1]=lerp(1,Q.leg,smooth3(-.42,-.22,y))*(Q.musk?1+.07*Math.exp(-Math.pow((y+.31)/.04,2)):1)});l.position.x*=Q.hip}
 if(Q.face)head.scale.set(Q.face,1,Q.face)}
// ---------- Schuhe ----------
// Umriss des Fußes (a = 0 Zehen, PI = Ferse) und Oberleder, das sich von dort zum Knöchel wölbt
function lastAt(a,u,e,o,top=-.385){const c=Math.cos(a),s=Math.sin(a),oz=.04+(.112+e)*Math.sign(c)*Math.pow(Math.abs(c),.86),ox=Math.sign(s)*Math.pow(Math.abs(s),.86)*(.06+.01*c+e),t=u*PI/2,h=1-Math.pow(Math.max(0,Math.cos(t)),.72),v=Math.pow(Math.sin(t),.82),dip=.012*Math.max(0,c)*Math.sin(u*PI)*u;
 return o.set(lerp(ox,s*(.046+e),h),lerp(-.474,top,v)-dip,lerp(oz,c*(.05+e)-.004,h))}
function shoes(p,id,def,skin,put){const c0=def.c,DS=THREE.DoubleSide,rain=id==='rain',boot=id==='boots',san=id==='sandal',K='sh'+id;
 // Sohle: geschlossener Körper mit abgesetzter Kante
 const sole=(k,y0,y1,e,m,rim)=>put(p,geo(K+k,()=>surf(9,44,(u,v,o,q,w)=>{const a=-v*TAU,P=[[y0,0],[y0,.93],[y0+.003,.985],[lerp(y0,y1,.3),1],[lerp(y0,y1,.45),1],[lerp(y0,y1,.55),1],[lerp(y0,y1,.8),1],[y1-.002,.985],[y1,.93],[y1,0]][Math.round(u*9)];lastAt(a,0,e,o);o.x*=P[1];o.z=.04+(o.z-.04)*P[1];o.y=P[0];const n=Math.round(u*9),d=rim&&(n===4||n===5)?.62:n<3?.7:1;q.setRGB(d,d,d);w[0]=v*4;w[1]=u})),m);
 const upper=(k,e,m,shade,top,uMax=1)=>put(p,geo(K+k,()=>surf(16,44,(u,v,o,q,w)=>{const a=-v*TAU;lastAt(a,u*uMax,e,o,top);const d=shade?shade(u,a,o):1;q.setRGB(d,d,d);w[0]=v*1.6;w[1]=u*.6})),m);
 // Schnürung liegt auf dem Leder: Punkte direkt von der Oberfläche
 const lace=(us,e,top,m)=>{const at=(q,u,d)=>lastAt(q,u,e+d,V3(0,0,0),top);us.forEach((u,i)=>{const nx=us[i+1],W=u=>.42+u*.42;for(const s of nx?[-1,1]:[1])put(p,strand(K+'l'+i+s,[at(-s*W(u),u,.004),at(0,(u+(nx||u))/2,.01),at(s*W(nx||u),nx||u,.004)],u=>.0056,{n:8,seg:6}),m,0,0,0,false)});
  const c=at(0,us[us.length-1],.012);for(const s of[-1,1]){put(p,strand(K+'s'+s,[c,V3(c.x+s*.022,c.y+.014,c.z+.006),V3(c.x+s*.036,c.y+.002,c.z+.01),V3(c.x+s*.018,c.y-.006,c.z+.01),c],u=>.0048,{n:14,seg:6}),m,0,0,0,false);put(p,strand(K+'e'+s,[c,V3(c.x+s*.014,c.y-.012,c.z+.014),V3(c.x+s*.022,c.y-.03,c.z+.026)],u=>.0045,{n:6,seg:6}),m,0,0,0,false)}};
 if(san){const cork=T('#d9ac74','clay'),dk=T('#7d4a2a','leather'),lea=T(c0,'leather',{side:DS});sole('a',-.5,-.487,.012,dk);sole('b',-.488,-.47,.01,cork);
  // Fuß mit Zehen, Riemen liegen auf dem Fußrücken
  put(p,geo('fussN',()=>surf(14,36,(u,v,o)=>lastAt(-v*TAU,u,-.012,o,-.37))),skin);for(let i=0;i<5;i++){const q=put(p,sph(.0155,12,8),skin,-Math.sign(p.position.x)*(.036-i*.0185),-.457,.137-Math.pow(i*.42,2)*.011);q.scale.set(i?.72:1,.8,1.15)}
  const strap=(k,z0,wz)=>put(p,geo('riem'+k,()=>{let top=-.47;const o=V3(0,0,0);let W=0;for(let u=0;u<=1;u+=.01)for(let a=0;a<PI;a+=.05){lastAt(a,u,-.012,o,-.37);if(Math.abs(o.z-z0)<.006){top=Math.max(top,o.y);W=Math.max(W,Math.abs(o.x))}}return surf(8,24,(u,v,q,c)=>{const a=v*PI,f=u<.5?u*2:2-u*2,ot=u<.5?.0075:.002,x=Math.cos(a);q.set(Math.sign(x)*Math.pow(Math.abs(x),.7)*(W+ot),-.476+Math.pow(Math.sin(a),.7)*(top+.476+ot),z0+(f-.5)*wz);const d=f<.15||f>.85?.72:1;c.setRGB(d,d,d)})}),lea);
  strap('v',.095,.042);strap('m',.045,.03);const r=put(p,tor(.05,.0085,TAU,8,26),lea,0,-.392,-.004);r.rotation.x=PI/2-.12;r.scale.z=1.5;put(p,strand('ferse',[V3(-.047,-.392,-.01),V3(-.04,-.43,-.052),V3(0,-.44,-.066),V3(.04,-.43,-.052),V3(.047,-.392,-.01)],u=>.009,{flat:1.3,n:14,seg:8}),lea);const b=put(p,tor(.011,.0035,TAU,6,14),M('#e8b04a',{roughness:.35,metalness:.2}),Math.sign(p.position.x)*.054,-.39,.004,false);b.rotation.y=PI/2;return}
 // Elegante Schnürschuhe: schmale Spitze, dünne Ledersohle mit Absatz, poliertes Leder
 if(id==='elegant'){const lea=M(c0,{roughness:.2,side:DS}),so=M('#17130f',{roughness:.45}),rz=M(darker(c0,.72),{roughness:.35,side:DS}),L=(a,u,e,o,top=-.383)=>{lastAt(a,u,e,o,top);const v=smooth3(.03,.16,o.z);o.x*=1-.3*v;o.z+=.036*v;return o},teil=(k,y0,y1,e,hin,m)=>put(p,geo(K+k,()=>surf(9,48,(u,v,o,q,w)=>{const a=-v*TAU,n=Math.round(u*9),P=[0,.95,1,1,1,1,1,1,.95,0][n];L(a,0,e,o);o.x*=P;o.z=.04+(o.z-.04)*P;if(hin)o.z=Math.min(o.z,-.004);o.y=n<2?y0:n>7?y1:lerp(y0,y1,(n-2)/5);const d=n<3?.8:1;q.setRGB(d,d,d)})),m);
  teil('abs',-.5,-.478,.0025,1,so);teil('sohle',-.5,-.485,.004,0,so);teil('rahmen',-.486,-.472,.0085,0,rz);
  put(p,geo(K+'leder',()=>surf(26,56,(u,v,o,q)=>{const a=-v*TAU;L(a,u,.002,o);const g=(m,b)=>Math.exp(-Math.pow((o.z-m)/b,2)),n=Math.min(1,g(.108,.0032)+.8*g(.101,.0022)*(u>.05?1:0)+(Math.abs(o.x)>.02?g(-.012,.003):0)),sp=Math.cos(a)>0?1.5*Math.exp(-Math.pow((u-.3)/.1,2)-Math.pow((Math.sin(a)-.42)/.2,2))+.7*Math.exp(-Math.pow((u-.26)/.09,2)-Math.pow((Math.sin(a)+.5)/.18,2)):.5*Math.exp(-Math.pow((u-.4)/.12,2)),d=(.86+.14*smooth3(0,.3,u))*(1-.55*n)*(1+sp);q.setRGB(d,d,d)})),lea);
  const at=(q,u,d)=>L(q,u,.002+d,V3(0,0,0));// Zunge und drei feine Schnürungen
  [.5,.63,.76].forEach((u,i)=>put(p,strand(K+'l'+i,[at(-.55,u,.0),at(-.28,u,.0015),at(0,u,.002),at(.28,u,.0015),at(.55,u,.0)],u=>.004,{n:10,seg:6}),M('#3a3c44',{roughness:.5}),0,0,0,false));
  const w=put(p,tor(.0485,.006,TAU,10,28),lea,0,-.383,-.004);w.rotation.x=PI/2-.1;w.scale.y=1.08;
  put(p,loft('sockeE',[[-.41,.04,.044],[-.36,.044,.049],[-.33,.046,.05],[-.32,.036,.04]],{seg:20}),T('#201d22','knit',{side:DS}));return}
 if(id==='sneaker'){const col='#e0664a',rub=M('#fffaf0',{roughness:.6});sole('s',-.5,-.466,.013,rub,1);
  upper('u',.004,T(c0,'weave',{side:DS}),(u,a,o)=>{const naht=Math.exp(-Math.pow((o.z-.098)/.0035,2))+Math.exp(-Math.pow((o.z+.03)/.0035,2));return (.84+.16*smooth3(0,.35,u))*(1-.28*Math.min(1,naht))},-.383);
  put(p,geo('kappeS',()=>surf(8,30,(u,v,o,q)=>{const a=(v-.5)*1.9;lastAt(a,u*.42,.0075-.004*u,o,-.383);const d=u>.86?.8:1;q.setRGB(d,d,d)})),M('#fffaf0',{roughness:.6,side:DS}));
  for(const s of[-1,1])put(p,geo('streif'+s,()=>surf(6,12,(u,v,o)=>{const a=s*(1.62+(v-.5)*.5+(u-.5)*.5);lastAt(a,.08+u*.62,.007,o,-.383)})),M(col,{side:DS}),0,0,0,false);
  put(p,geo('ferseS',()=>surf(6,14,(u,v,o)=>{const a=PI+(v-.5)*.9;lastAt(a,.05+u*.8,.0075,o,-.383)})),M(col,{side:DS}),0,0,0,false);
  const z=put(p,sph(.03,14,10),T(darker(c0,.95),'weave'),0,-.366,.052);z.scale.set(.95,1,.32);z.rotation.x=-.35;const r=put(p,tor(.0485,.0095,TAU,10,28),T(c0,'knit'),0,-.384,-.004);r.rotation.x=PI/2-.1;r.scale.y=1.08;
  lace([.38,.56,.74],.004,-.383,M(col));
  put(p,loft('sockeN',[[-.41,.04,.044],[-.35,.045,.05],[-.327,.051,.056],[-.318,.051,.056],[-.316,.036,.04]],{seg:20}),T('#fffaf0','knit',{side:DS}));return}
 // Stiefel und Gummistiefel
 const lea=T(c0,rain?'clay':'leather',{roughness:rain?.4:.7,side:DS}),dk=rain?M(darker(c0,.72),{roughness:.5}):T(darker(c0,.5),'leather');sole('s',-.5,rain?-.468:-.47,.013,dk,1);
 upper('u',.006,lea,(u,a,o)=>{const n=rain?0:Math.exp(-Math.pow((o.z-.094)/.0035,2))*(u<.75?1:0);return (.8+.2*smooth3(0,.3,u))*(1-.32*n)},-.37);
 put(p,loft('schaft'+K,rain?[[-.4,.05,.054,-.004],[-.36,.056,.061,-.002],[-.3,.066,.071],[-.25,.072,.077],[-.215,.074,.079],[-.213,.062,.067],[-.24,.056,.06]]:[[-.4,.05,.055,-.004],[-.36,.056,.062,-.003],[-.31,.064,.069],[-.265,.069,.074],[-.255,.055,.06]],{seg:26,fold:rain?null:(y,a)=>.0025*Math.sin(y*150)*smooth3(-.3,-.36,y),shade:y=>.86+.14*smooth3(-.4,-.32,y)}),lea);
 if(rain){const r=put(p,tor(.0735,.0085,TAU,10,32),M('#fff0c8',{roughness:.5}),0,-.216,0);r.rotation.x=PI/2;r.scale.y=1.06;const g=put(p,tor(.066,.0045,TAU,8,30),dk,0,-.3,0);g.rotation.x=PI/2;g.scale.y=1.07;const f=flowerHead('#fff6e6',.19);f.scale.y*=.5;f.position.set(Math.sign(p.position.x)*.0715,-.256,.01);f.rotation.z=-Math.sign(p.position.x)*PI/2;p.add(f)}
 else{put(p,geo('fellN',()=>surf(12,48,(u,v,o,q)=>{const a=v*TAU,b=-u*TAU,n=Math.sin(a*11)*Math.sin(a*7+1),r=.017*(1+.16*n);o.set(Math.sin(a)*(.071+Math.cos(b)*r),-.256+Math.sin(b)*r*1.35,Math.cos(a)*(.076+Math.cos(b)*r));const d=.86+.14*n;q.setRGB(d,d,d)})),T('#f0dfc0','fur'));
  lace([.4,.56,.72,.88],.006,-.37,M('#f3dfb2'));const s=put(p,strand('schlaufe',[V3(0,-.3,-.068),V3(0,-.29,-.088),V3(0,-.33,-.084),V3(0,-.34,-.064)],u=>.007,{flat:1.6,n:8,seg:6}),dk)}}
// Offen getragenes Hemd: eigene Stoffschicht knapp über dem Körper, unten zugeknöpft, dazu Kragen, Knöpfe und Kette
const RUMPF=[[.49,.186,.143],[.505,.19,.147],[.53,.19,.147],[.68,.172,.134,.004],[.8,.182,.136,.004],[.88,.18,.122],[.935,.15,.1],[.958,.112,.085,.002],[.978,.086,.074,.002],[1.0,.071,.067,.003],[1.03,.066,.064,.004]];
function rumpfP(y,a,e,o){const R=RUMPF;let i=1;while(i<R.length-1&&y>R[i][0])i++;const A=R[Math.max(0,i-2)],B=R[i-1],D=R[i],E=R[Math.min(R.length-1,i+1)],f=clamp((y-B[0])/(D[0]-B[0]),0,1),cr=k=>{const a=A[k]||0,b=B[k]||0,c=D[k]||0,d=E[k]||0;return clamp(.5*((2*b)+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f),Math.min(b,c),Math.max(b,c))},s=Math.sin(a),c=Math.cos(a);return o.set(Math.sign(s)*Math.pow(Math.abs(s),.93)*(cr(1)+e),y,cr(3)+Math.sign(c)*Math.pow(Math.abs(c),.93)*(cr(2)+e))}
const hemdAuf=y=>.78*Math.pow(clamp((y-.6)/.36,0,1),.72);
function offenHemd(put,bd,tm,trim,c){const kr=(y,a)=>.0028*Math.sin(a*31+Math.sin(y*23)*1.4)+.004*Math.sin(a*3+y*17)*smooth3(.86,.66,y);
 put(bd,geo('hemdO',()=>surf(40,132,(u,v,p,k,w)=>{const q=Math.min(v,1-v),y=lerp(.925+.043*smooth3(.03,.14,q),.487,u),o=hemdAuf(y),a=o+v*(TAU-2*o);rumpfP(y,a,.013+kr(y,a)*smooth3(0,.04,q),p);const d=(.88+42*kr(y,a))*(u>.965?.7:1);k.setRGB(d,d,d);w[0]=v*2.4;w[1]=y*1.6})),tm);
 // Knopfleisten geben dem Stoff eine Kante
 for(const s of[-1,1])put(bd,geo('leiste'+s,()=>surf(40,10,(u,v,p,k)=>{const y=lerp(.915,.489,u),o=hemdAuf(y),b=v*TAU,W=.0115;rumpfP(y,s*(o+(s>0||o>.06?.05:.02))+Math.cos(b)*W/.15,.0165+Math.sin(b)*.0055,p);const d=.86+.2*Math.sin(b);k.setRGB(d,d,d)})),trim);
 for(const y of[.775,.69,.61,.54]){const q=rumpfP(y,hemdAuf(y)+.05,.0235,V3(0,0,0)),b=put(bd,sph(.0085,10,8),M('#4a4650',{roughness:.25}),q.x,q.y,q.z,false);b.scale.z=.55;b.rotation.y=hemdAuf(y)}
 // Hemdkragen: steht im Nacken, klappt an der Bruchkante um und läuft vorn in zwei Spitzen aus, die auf dem Hemd liegen
 const kf=fabric(mixC(c,'#ffffff',.13),'weave'),bahn=P=>new THREE.CatmullRomCurve3(P.map(q=>V3(q[0],q[1],0)),false,'centripetal'),falz=bahn([[.54,.893],[.7,.94],[1.15,.982],[1.9,1.0],[PI,1.004]]),rand=bahn([[.67,.8],[.98,.868],[1.35,.922],[2.1,.94],[PI,.942]]);
 for(const s of[-1,1])put(bd,geo('kragenO'+s,()=>{const A=V3(0,0,0),B=V3(0,0,0);return surf(30,64,(u,v,p,k)=>{const V=Math.pow(v,1.3);falz.getPoint(V,A);rand.getPoint(V,B);let a=A.x,y=A.y,e,d;
  if(u<.2){const t=u/.2,w=smooth3(.12,.4,V);y-=.034*(1-t)*w;e=lerp(lerp(.012,.004,w),.021,t);d=.72}else{const t=(u-.2)/.8,q=Math.min(1,t/.94);a=lerp(A.x,B.x,q);y=lerp(A.y,B.y,q);e=t>.94?.013:.021+.012*Math.sin(PI*Math.pow(q,.6));d=t>.94||v<.015?.55:q>.86&&q<.92||v>.05&&v<.08?.8:1.15+.25*Math.exp(-Math.pow((q-.15)/.15,2))}
  rumpfP(y,s*a,e,p);k.setRGB(d,d,d)})}),kf);
 // feine Silberkette liegt auf der Haut
 put(bd,geo('kette',()=>{const P=[],n=30;for(let i=0;i<n;i++){const a=i/n*TAU-PI,q=Math.abs(a),y=lerp(.795,.972,smooth3(0,1.25,q));P.push(rumpfP(y,a*(q<1.25?.86:lerp(.86,1,(q-1.25)/1.9)),lerp(.006,-.022,smooth3(.95,1.2,q)),V3(0,0,0)))}P.push(P[0].clone());return strand('kette0',P,u=>.0033*(1+.4*Math.sin(u*TAU*62)),{n:248,seg:6,rid:1})}),M('#e6eaf0',{roughness:.22,metalness:.45}),0,0,0,false)}
// Jeansjacke mit Nieten: bis zur Hälfte zugeknöpft, breites Revers, dazu Goldkette mit Münze
const jackAuf=y=>.02+.66*Math.pow(clamp((y-.715)/.245,0,1),.72);
function jeansJacke(put,bd,tm,c){const dk=fabric(darker(c,.72),'denim'),hell=fabric(mixC(c,'#ffffff',.2),'denim'),naht=fabric('#d9b27a','weave'),silber=M('#c3c7ce',{roughness:.25,metalness:.28}),gold=M('#e8b04a',{roughness:.28,metalness:.28}),N=[],
  falte=(y,a)=>.0035*Math.sin(a*7+y*31)*smooth3(.8,.56,y)+.0022*Math.sin(a*19+Math.sin(y*20)*1.3),e0=.02;
 put(bd,geo('jacke',()=>surf(44,132,(u,v,p,k,w)=>{const q=Math.min(v,1-v),y=lerp(.893+.075*smooth3(.01,.15,q),.475,u),o=jackAuf(y)+.06*smooth3(.83,.885,y),a=o+v*(TAU-2*o),f=falte(y,a);rumpfP(y,a,e0+f*smooth3(0,.04,q),p);const s=Math.abs(Math.sin(a)),d=(.9+26*f)*(1+.16*Math.exp(-Math.pow((s-.62)/.24,2))*smooth3(.9,.7,y))*(q<.012?.75:1);k.setRGB(d,d,d);w[0]=v*2.4;w[1]=y*1.6})),tm);
 // Bund, Knopfleiste, Passe und Teilungsnähte
 put(bd,geo('jbund',()=>surf(10,120,(u,v,p,k)=>{const a=v*TAU,b=u*TAU;rumpfP(.483+Math.sin(b)*.021,a,e0+.004+Math.cos(b)*.007,p);const d=Math.abs(Math.sin(b))>.72?.72:.95;k.setRGB(d,d,d)})),dk);
 put(bd,geo('jleiste',()=>surf(30,14,(u,v,p,k)=>{const y=lerp(.735,.505,u),b=v*TAU;rumpfP(y,.03+Math.cos(b)*.085,e0+.006+Math.sin(b)*.006,p);const d=Math.abs(Math.cos(b))>.75&&Math.abs(Math.cos(b))<.88?.66:.98;k.setRGB(d,d,d)})),tm);
 for(const y of[.7,.625,.55]){const q=rumpfP(y,.03,e0+.0135,V3(0,0,0)),b=put(bd,sph(.0115,12,8),gold,q.x,q.y,q.z,false);b.scale.z=.5}
 const linie=(k,P)=>put(bd,geo('jn'+k,()=>strand('jn0'+k,P.map(([a,y])=>rumpfP(y,a,e0+.0035,V3(0,0,0))),u=>.0019,{n:P.length*5,seg:5})),naht,0,0,0,false);
 for(const s of[-1,1]){linie('v'+s,[[.62,.745],[.52,.68],[.42,.6],[.36,.51]].map(([a,y])=>[s*a,y]));linie('w'+s,[[.98,.745],[.95,.68],[.88,.6],[.82,.51]].map(([a,y])=>[s*a,y]));
  // Brusttasche mit Klappe und Knopf
  put(bd,geo('jtasche'+s,()=>surf(12,20,(u,v,p,k)=>{const a=lerp(.5,1.0,v),sp=.012*(1-Math.abs(v*2-1)),y=lerp(.772,.732-sp,u),r=Math.min(1,Math.min(v,1-v)/.05,Math.min(u+.05,1-u)/.08);rumpfP(y,s*a,e0+.001+.0085*r,p);const d=r<1||u>.8&&u<.87?.68:1.02;k.setRGB(d,d,d)})),hell);
  const q=rumpfP(.737,s*.75,e0+.012,V3(0,0,0)),b=put(bd,sph(.008,10,8),gold,q.x,q.y,q.z,false);b.scale.z=.55;b.rotation.y=s*.75}
 linie('r',[[PI-1.25,.83],[PI-.8,.822],[PI-.3,.818],[PI,.817],[PI+.3,.818],[PI+.8,.822],[PI+1.25,.83]]);
 // Revers: rollt aus dem Ausschnitt nach außen, oben gerade Kante bis zur Spitze
 const rP=(s,u,q,e)=>{const y=lerp(.722,.8965,u);return rumpfP(y-.04*q*u*u*u,s*(jackAuf(y)-.012+.43*Math.pow(u,.78)*q),e,V3(0,0,0))};
 const rE=(u,t)=>e0+.008+.007*Math.sin(PI*Math.pow(t,.7))*Math.min(1,u*5);
 for(const s of[-1,1])put(bd,geo('revers'+s,()=>surf(40,24,(u,v,p,k)=>{const U=Math.min(1,u/.96),t=clamp((v-.14)/.78,0,1),aus=v>.93||u>.97;let e=rE(U,t);e-=.007*smooth3(.86,1,U)*(1-t);if(v<.14)e=lerp(.005,e,Math.sin(v/.14*PI/2));else if(aus)e=e0+.002;p.copy(rP(s,U,t,e));const d=aus?.55:t>.87&&t<.93||U>.93&&U<.96?.74:1;k.setRGB(d,d,d)})),dk);
 for(let i=0;i<9;i++){const u=.13+i*.088,n=Math.max(1,Math.round(Math.pow(u,.78)*4.6));for(let j=0;j<n;j++)for(const s of[-1,1]){const q=n===1?.6:lerp(.16,.84,(j+(i%2?.12:0))/(n-1+.12));N.push([rP(s,u,q,rE(u,q)),rP(s,u,q,rE(u,q)+.03),j===n-1?1:0])}}
 // Kragen: steht im Nacken und legt sich glatt über die Schulter, vorn mit gerader Kante
 const bahn=P=>new THREE.CatmullRomCurve3(P.map(q=>V3(q[0],q[1],0)),false,'centripetal'),
  // Bruchkante vorn nach sichtbarer Breite gerechnet, damit sie ohne Delle an das Revers anschließt
  innen=(y,x,e=.029)=>{const b=rumpfP(y,PI/2,e,V3(0,0,0)).x;return[Math.asin(Math.min(.97,Math.pow(x/b,1/.93))),y]},x0=rumpfP(.893,jackAuf(.893)-.012,.005,V3(0,0,0)).x+.0002,
  falz=bahn([innen(.893,x0),innen(.912,x0+.0045),innen(.932,x0+.0095),innen(.95,x0+.013),innen(.966,x0+.0125),[1.42,.99],[1.9,1.003],[PI,1.008]]),rand=bahn([[.99,.893],[1.16,.902],[1.5,.924],[2.1,.943],[PI,.946]]);
 const kP=(s,V,t,e)=>{const A=falz.getPoint(V),B=rand.getPoint(V);return rumpfP(lerp(A.y,B.y,t),s*lerp(A.x,B.x,t),e,V3(0,0,0))},kE=t=>.029+.009*Math.sin(PI*Math.pow(t,.6));
 for(const s of[-1,1]){put(bd,geo('jkragen'+s,()=>surf(34,72,(u,v,p,k)=>{const V=Math.pow(clamp((v-.02)/.98,0,1),1.3);let d;if(u<.2){const t=u/.2,w=smooth3(0,.35,V),A=falz.getPoint(V);const y=A.y-.034*(1-t)*w,e=lerp(.005,kE(0),Math.sin(t*PI/2));rumpfP(y,s*lerp(innen(y,rumpfP(A.y,A.x,.029,p).x+.001*(1-t),e)[0],A.x,smooth3(0,.4,V)),e,p);d=.74}else{const t=(u-.2)/.8,q=Math.min(1,t/.94);p.copy(kP(s,V,q,t>.94||v<.01?e0+.002:kE(q)));d=t>.94||v<.01?.55:q>.86&&q<.91||v>.05&&v<.07?.8:1.1}k.setRGB(d,d,d)})),tm);
  for(let i=0;i<9;i++)for(const [t,g0] of[[.76,1],[.5,0]]){const V=.035+i*.06;N.push([kP(s,V,t,kE(t)),kP(s,V,t,.07),g0])}}
 // alle Nieten in einem Netz: Kegel am Rand, flache Kristalle innen
 put(bd,geo('nieten',()=>{const P=[],K=[],U=[],I=[];for(const [a,b,g0] of N){const n=b.clone().sub(a).normalize(),x=V3(0,1,0).cross(n).normalize(),y=V3(0,0,0).crossVectors(n,x),R=g0?.0072:.0058,h=g0?.016:.006,z=P.length/3,top=a.clone().addScaledVector(n,h);for(let k=0;k<7;k++){const w=k/7*TAU,p=a.clone().addScaledVector(x,Math.cos(w)*R).addScaledVector(y,Math.sin(w)*R).addScaledVector(n,-.001),d=.62+.3*Math.sin(w+.7);P.push(p.x,p.y,p.z);K.push(d,d,d*1.03);U.push(0,0)}P.push(top.x,top.y,top.z);K.push(1.25,1.25,1.25);U.push(0,0);for(let k=0;k<7;k++)I.push(z+k,z+(k+1)%7,z+7)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('color',new THREE.Float32BufferAttribute(K,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);G.computeVertexNormals();return G}),silber,0,0,0,false);
 // Goldkette mit geprägter Münze auf der Brust
 // Echte Glieder liegen auf der Haut und laufen auf beiden Seiten unter den Kragen
 const ky=.812,kett=(a,e)=>rumpfP(lerp(ky,.918,smooth3(0,.95,Math.abs(a))),a,e,V3(0,0,0));
 put(bd,geo('jkette',()=>{const Q=[],n=240;for(let i=0;i<=n;i++)Q.push(kett(lerp(-1.02,1.02,i/n),.0052));const L=[0];for(let i=1;i<=n;i++)L.push(L[i-1]+Q[i].distanceTo(Q[i-1]));
  const m=Math.round(L[n]/.0098),P=[],U=[],K=[],I=[],A=14,B=6;let h=0;
  for(let g=0;g<m;g++){const z=(g+.5)/m*L[n];while(h<n-1&&L[h+1]<z)h++;const t=Q[h+1].clone().sub(Q[h]).normalize(),c=Q[h].clone().lerp(Q[h+1],(z-L[h])/(L[h+1]-L[h])),a=lerp(-1.02,1.02,(h+.5)/n),nn=kett(a,.03).sub(kett(a,.005)).normalize(),q=V3(0,0,0).crossVectors(nn,t).normalize(),w=g%2?.95:-.3,S=q.clone().multiplyScalar(Math.cos(w)).addScaledVector(nn,Math.sin(w)),H=V3(0,0,0).crossVectors(t,S),o=P.length/3;
   for(let i=0;i<A;i++){const f=i/A*TAU,r=t.clone().multiplyScalar(Math.cos(f)*.0072).addScaledVector(S,Math.sin(f)*.0045),aus=r.clone().normalize();for(let j=0;j<B;j++){const b=j/B*TAU,x=c.clone().add(r).addScaledVector(aus,Math.cos(b)*.0017).addScaledVector(H,Math.sin(b)*.0017),d=.82+.25*Math.cos(b);P.push(x.x,x.y,x.z);U.push(0,0);K.push(d,d,d);const i1=(i+1)%A,j1=(j+1)%B;I.push(o+i*B+j,o+i1*B+j,o+i1*B+j1,o+i*B+j,o+i1*B+j1,o+i*B+j1)}}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setAttribute('color',new THREE.Float32BufferAttribute(K,3));G.setIndex(I);G.computeVertexNormals();return G}),gold,0,0,0,false);
 const my=ky-.036,m=rumpfP(my,0,.004,V3(0,0,0)),mo=rumpfP(my+.025,0,.004,V3(0,0,0)),mu=rumpfP(my-.025,0,.004,V3(0,0,0)),neig=Math.atan2(mo.z-mu.z,mo.y-mu.y),mz=put(bd,geo('jmuenze',()=>surf(16,40,(u,v,p,k)=>{const a=v*TAU,t=Math.min(1,u/.8),R=.0275*(u<.8?t:1),h=u<.8?(t>.8?.0065:.0042+.0022*Math.exp(-Math.pow((t-.25)/.28,2))*(1+.4*Math.sin(a*3))):.0065*(1-(u-.8)/.2);p.set(Math.cos(a)*R,Math.sin(a)*R,h);const d=t>.72&&t<.82?.6:.95+.12*Math.sin(a*2+1)*t;k.setRGB(d,d,d)})),gold,m.x,m.y,m.z,false);mz.rotation.x=neig;
 const oq=rumpfP(ky-.0055,0,.0075,V3(0,0,0)),oe=put(bd,tor(.0062,.0017,TAU,6,14),gold,oq.x,oq.y,oq.z,false);oe.rotation.y=PI/2}
function buildChar(L,O){
 L=Object.assign({g:'d',skin:SKINS[1],hair:'kurz',hairC:HAIRC[1],eyes:'rund',eyeC:EYEC[0],beard:'none',acc:'none'},L);
 const G0=L.gear||{},g=new THREE.Group(),b=new THREE.Group(),bd=new THREE.Group();g.fein=true;g.add(b);b.add(bd);const W=G0.w||1,skin=M(L.skin,{roughness:.48});
 const jacke=G0.jacke,off=G0.offen||jacke,fa=(q,c)=>c?Object.assign({},q,{c}):q,top=jacke?{n:'jacke',c:off,ls:1,tx:'denim'}:off?{n:'offen',c:off}:CL.top[O.top]||CL.top.tee,bot=fa(CL.bot[O.bot]||CL.bot.shorts,G0.hose),shoe=fa(CL.shoe[O.shoe]||CL.shoe.sneaker,G0.schuh),dress=top.dress;
 const tm=G0.shirt?clothMat(G0.shirt):clothMat(top),tc=G0.shirt?G0.shirt.c:top.c,trim=fabric(top.c2&&!top.pat?top.c2:darker(tc,.84),'knit'),bm=fabric(bot.c,O.bot==='shorts'||O.bot==='cargo'?'denim':'weave'),bdk=fabric(darker(bot.c,.8),'denim');
 const put=(p,ge,m,x=0,y=0,z=0,sh=true)=>{const o=mesh(ge,m,x,y,z,sh);p.add(o);return o},gold=M('#e8b04a',{roughness:.35,metalness:.2});
 const legs=[],arms=[],crease=(n,d,y0,y1)=>(y,a)=>d*Math.sin(a*n+y*17)*smooth3(y1,y0,y);
 // Beine und Schuhe
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.088,.5,0);
  const long=bot.long&&!dress&&!bot.skirt,short=!bot.long&&!dress&&!bot.skirt;
  if(!long)put(p,loft('bein',[[-.02,.066,.07],[-.12,.062,.066],[-.21,.05,.054,.004],[-.25,.05,.054,-.002],[-.33,.05,.055,-.01],[-.42,.036,.04,-.004],[-.46,.036,.042]],{seg:16}),skin);
  const tuck=long&&shoe.tall;if(tuck)put(p,loft('hoset',[[.03,.066,.084],[-.02,.078,.094],[-.07,.09,.102],[-.15,.087,.094,.004],[-.215,.08,.087,.004],[-.25,.062,.068,.002],[-.3,.045,.05]],{seg:20,fold:(y,a)=>.004*Math.sin(a*2+y*46)*smooth3(-.08,-.2,y)*smooth3(-.25,-.2,y)}),bm);
  if(long&&!tuck){put(p,loft('hose',[[.03,.066,.084],[-.02,.078,.094],[-.07,.09,.102],[-.18,.083,.09,.004],[-.24,.08,.088,.006],[-.35,.076,.084],[-.4,.08,.09],[-.425,.079,.089],[-.42,.05,.05]],{seg:20,fold:(y,a)=>.0055*Math.sin(a*2+y*46)*smooth3(-.1,-.4,y)}),bm);put(p,loft('saum',[[-.38,.082,.092],[-.392,.086,.096],[-.424,.086,.096],[-.427,.06,.07]],{seg:20}),bdk)}
  if(long){if(O.bot==='cargo'){const q=put(p,rbox(.03,.11,.1,.012),bdk,s*.088,-.17,.0);put(p,rbox(.034,.03,.105,.01),bm,s*.091,-.125,0)}}
  if(short){put(p,loft('shorts',[[.03,.066,.084],[-.02,.078,.094],[-.07,.093,.104],[-.17,.1,.108],[-.2,.103,.11],[-.195,.06,.06]],{seg:20}),bm);put(p,loft('sshem',[[-.165,.102,.11],[-.17,.106,.114],[-.205,.107,.115],[-.207,.08,.09]],{seg:20}),bdk)}
  // Seitennaht und Steppnaht am Saum
  if(long&&!tuck||short){const nm=fabric(mixC(bot.c,'#ffe2ae',G0.hose?.1:.38),'weave'),Y=long?[[-.03,.081],[-.07,.0915],[-.13,.089],[-.2,.0835],[-.28,.0815],[-.37,.079]]:[[-.03,.081],[-.07,.0945],[-.12,.098],[-.165,.1015]];put(p,strand('snaht'+long+s,Y.map(([y,x])=>V3(s*x,y,0)),u=>.0032,{n:14,seg:5}),nm,0,0,0,false);
   put(p,loft('stepp'+long,long?[[-.4025,.08,.09],[-.403,.0875,.0975],[-.4065,.0875,.0975],[-.407,.08,.09]]:[[-.1805,.1,.108],[-.181,.1078,.1158],[-.1845,.1078,.1158],[-.185,.1,.108]],{seg:20}),nm,0,0,0,false)}
  shoes(p,G0.schuh?'elegant':O.shoe,shoe,skin,put);
  bake(p);b.add(p);legs.push(p)}
 // Hüfte
 if(!dress){put(bd,loft('huefte',[[.415,.06,.06],[.44,.13,.098],[.5,.158,.114],[.57,.155,.114],[.58,.12,.09]],{seg:26,sq:.92}),bm);}
 const skirt=(k,y0,y1,r0,r1,m,n)=>put(bd,loft('rock'+k,[[y0,r0,r0*.76],[lerp(y0,y1,.3),lerp(r0,r1,.42),lerp(r0,r1,.42)*.82],[lerp(y0,y1,.7),lerp(r0,r1,.8),lerp(r0,r1,.8)*.88],[y1,r1,r1*.93],[y1-.006,r1*.97,r1*.9],[y1+.02,r1*.8,r1*.75]],{seg:72,sub:4,u:2,fold:(y,a)=>.02*Math.cos(a*n)*smooth3(y0-.02,y1,y),shade:(y,a)=>.86+.16*Math.cos(a*n)*smooth3(y0,y1,y)}),m);
 if(dress){skirt('k',.68,.27,.165,.33,tm,11);skirt('u',.46,.25,.18,.285,fabric('#fff6e6','weave'),13)}else if(bot.skirt)skirt('r',.535,.3,.158,.27,bm,12);
 // Oberkörper
 const y0=dress?.62:.5,loose=top.hood||top.ls&&!G0.coat&&!off?.014:0;
 put(bd,loft('rumpf'+y0+loose+(off?'o':''),[[y0+.004,.14,.1],[y0,.19+loose,.147+loose],[y0+.03,.19+loose,.147+loose],[.68,.172+loose,.134+loose,.004],[.8,.182+loose*.7,.136+loose*.6,.004],[.88,.18,.122],[.935,.15,.1],...(off?[[.958,.112,.085,.002],[.978,.086,.074,.002],[1.0,.071,.067,.003],[1.03,.066,.064,.004],[1.05,.0665,.0645,.006]]:[[.965,.1,.08],[.975,.075,.068]])],{seg:off?72:32,sub:off?9:3,sq:.93,fold:off?null:crease(3,.004,.62,.86),shade:off?(y,a)=>{const q=Math.abs(Math.sin(a)),v=Math.cos(a)>0?1:0,g=(m,w,x)=>Math.exp(-Math.pow((x-m)/w,2));return 1-v*(.1*g(0,.09,q)*smooth3(.56,.62,y)+.3*g(.772+.04*q,.011,y)*smooth3(.06,.2,q)+.1*g(.71,.009,y)+.1*g(.66,.009,y))}:y=>.74+.26*smooth3(.975,.84,y)*smooth3(y0-.03,y0+.09,y)}),off?skin:tm);
 if(jacke)jeansJacke(put,bd,tm,jacke);else if(off)offenHemd(put,bd,tm,trim,off);
 if(!dress&&!top.ls&&!top.hood&&!G0.coat&&!off)put(bd,loft('nahtR',[[y0+.03,.18,.137],[y0+.0305,.1922,.1492],[y0+.0345,.192,.149],[y0+.035,.18,.137]],{seg:32,sq:.93,fold:crease(3,.004,.62,.86)}),fabric(darker(tc,.74),'weave'));
 if(!dress&&!off&&(top.ls||top.hood))put(bd,loft('bund'+loose,[[y0-.012,.17+loose,.125+loose],[y0-.012,.2+loose,.157+loose],[y0+.035,.2+loose,.157+loose],[y0+.04,.175+loose,.13+loose]],{seg:32,sq:.93}),trim);
 if(dress){put(bd,loft('schaerpe',[[.63,.17,.13],[.635,.2,.157],[.665,.203,.16],[.695,.198,.156],[.7,.165,.125]],{seg:28}),fabric(top.special?'#ffd24a':'#fff6e6','weave'));for(const s of[-1,1]){const w=put(bd,sph(.06,14,10),fabric(top.special?'#ffd24a':'#fff6e6','weave'),s*.055,.67,-.16);w.scale.set(1.15,.75,.45);w.rotation.z=s*.35;put(bd,strand('band'+s,[V3(s*.01,.66,-.16),V3(s*.05,.56,-.21),V3(s*.07,.42,-.26)],u=>.032,{flat:.25,n:8}),fabric(top.special?'#ffd24a':'#fff6e6','weave'))}}
 put(bd,loft('hals',[[.93,.075,.072],[.98,.062,.06],[1.05,.066,.064,.006]],{seg:16}),skin);
 if(top.hood){put(bd,loft('kapuze',[[.93,.13,.1,-.02],[.955,.17,.135,-.02],[.995,.165,.14,-.03],[1.01,.125,.105,-.03],[.97,.085,.08,-.01]],{seg:28}),tm);const h=put(bd,sph(.15,20,14),tm,0,.9,-.14);h.scale.set(1.1,.95,.62);put(bd,loft('tasche',[[.545,.1,.02,.142],[.55,.125,.024,.142],[.62,.115,.024,.144],[.68,.075,.018,.142],[.685,.05,.01,.14]],{seg:24}),trim);for(const s of[-1,1]){put(bd,strand('kordel'+s,[V3(s*.05,.955,.115),V3(s*.055,.89,.145),V3(s*.05,.81,.152)],u=>.007,{n:6,seg:6}),M('#fff6e6'));put(bd,sph(.012,8,6),gold,s*.05,.805,.153)}}
 else if(top.collar){const cm=fabric(top.c2,'weave');put(bd,geo('matrose',()=>surf(8,48,(u,v,p,k)=>{const a=(v-.5)*TAU*.94,q=Math.abs(a),back=smooth3(1.7,2.2,q),r=lerp(.085,.215,Math.pow(u,.7));p.set(Math.sin(a)*r,.985-.05*u-.1*u*u-back*u*u*.07-(1-smooth3(0,1,q))*u*.12,Math.cos(a)*r*.72+(q<1?.03*u:0));const d=u>.66&&u<.82?1.6:1;k.setRGB(d,d,d)})),cm);const kn=put(bd,sph(.026,12,8),M('#e0584a'),0,.83,.158);for(const s of[-1,1]){const w=put(bd,sph(.05,12,8),fabric('#e0584a','weave'),s*.042,.815,.155);w.scale.set(.95,.62,.4);w.rotation.z=-s*.5}}
 else if(off){}
 else if(!dress){const r=put(bd,tor(.083,.015,TAU,10,30),trim,0,.972,.002);r.rotation.x=PI/2-.12;r.scale.set(1,.95,1)}
 else{for(const s of[-1,1]){const c=put(bd,sph(.06,14,8),fabric('#fff6e6','weave'),s*.058,.955,.075);c.scale.set(1.1,.32,.8);c.rotation.set(.55,s*.4,-s*.25)}put(bd,sph(.014,10,8),gold,0,.935,.118)}
 if(!dress&&!top.pat&&!top.hood&&!top.collar&&!top.ls&&!G0.shirt&&!off){const q=put(bd,rbox(.07,.07,.012,.008),trim,.085,.83,.14);q.rotation.y=.35}
 // Besonderes der Nachbarn
 if(G0.coat){const m=fabric(G0.coat,'weave'),dk=fabric(darker(G0.coat,.72),'weave');put(bd,geo('mantel',()=>surf(20,60,(u,v,p,k,w)=>{const op=lerp(.34,.16,smooth3(0,.45,u)),a=op+v*(TAU-2*op),sc=Math.min(1,u/.2),sb=Math.sin(sc*PI/2),y=u<.2?lerp(.988,.85,sc):lerp(.85,.3,(u-.2)/.8),r=u<.2?lerp(.09,.217,sb):lerp(.217,.272,smooth3(.2,1,u))+.008*Math.sin(a*6)*smooth3(.2,1,u),z=u<.2?lerp(.088,.173,sb):lerp(.173,.228,smooth3(.2,1,u));p.set(Math.sin(a)*r,y,Math.cos(a)*z);const d=v<.03||v>.97||u>.95?.72:1;k.setRGB(d,d,d);w[0]=v*2;w[1]=y})),m);for(const s of[-1,1]){const l=put(bd,strand('revers'+s,[V3(s*.075,.975,.05),V3(s*.1,.92,.13),V3(s*.075,.79,.172)],u=>.042*Math.sin(PI*(.3+u*.66)),{flat:.3,n:10}),dk);for(let i=0;i<3;i++){const k=put(bd,sph(.017,10,8),gold,s*.075,.73-i*.085,.17+i*.012);k.scale.z=.5}}const r=put(bd,tor(.09,.03,TAU,10,26),dk,0,.985,-.01);r.rotation.x=PI/2-.2}
 if(G0.apron){const m=fabric(G0.apron,'weave'),dk=fabric('#d8604a','weave');put(bd,geo('schuerze',()=>surf(12,24,(u,v,p,k,w)=>{const y=lerp(.86,.29,u),up=u<.36,a=(v-.5)*(up?1.0:lerp(1.5,1.9,(u-.36)/.64)),r=up?.212:lerp(.22,.325,(u-.36)/.64),z=up?.17:lerp(.182,.312,(u-.36)/.64);p.set(Math.sin(a)*r,y,Math.cos(a)*z);const d=v<.06||v>.94||u>.94?.8:1;k.setRGB(d,d,d);w[0]=v;w[1]=y})),m);put(bd,rbox(.13,.08,.014,.008),dk,0,.47,.262).rotation.x=-.32;const r=put(bd,tor(.203,.014,TAU,8,32),dk,0,.655,.0);r.rotation.x=PI/2;r.scale.y=.8;for(const s of[-1,1])put(bd,strand('trag'+s,[V3(s*.085,.85,.166),V3(s*.1,.95,.09),V3(s*.075,.97,-.03)],u=>.014,{flat:.4,n:8,seg:6}),dk)}
 if(G0.scarf){const m=fabric(G0.scarf,'knit'),r=put(bd,tor(.1,.04,TAU,12,30),m,0,.99,.005);r.rotation.x=PI/2-.12;put(bd,strand('schalz',[V3(.06,.97,.1),V3(.085,.88,.16),V3(.08,.72,.165)],u=>.04,{flat:.3,n:8}),m)}
 if(G0.belt){const m=T('#8a5230','leather',{side:THREE.DoubleSide});put(bd,loft('wgurt',[[.55,.18,.14],[.55,.222,.179],[.595,.222,.179],[.597,.18,.14]],{seg:26}),m);put(bd,rbox(.09,.12,.05,.015),m,.19,.51,.12).rotation.y=.9;for(const x of[-.02,.02]){const q=put(bd,cyl(.008,.008,.1,6),M('#c8d0d4',{roughness:.3}),.185+x,.59,.13);const e=put(bd,tor(.018,.007,TAU,6,12),M('#e0584a'),.185+x,.645,.13)}}
 // Arme mit modellierten Händen
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*(.178+loose*.6)*1,.885,0);p.rotation.z=s*.2;const sl=G0.coat?fabric(G0.coat,'weave'):tm,ls=top.ls||G0.coat||G0.shirt;
  if(ls){put(p,loft('aermel'+loose,[[.034,.002,.002],[.031,.022,.028],[.021,.044,.053],[.002,.06+loose*.6,.068+loose*.6],[-.045,.069+loose,.074+loose],[-.12,.062+loose,.066+loose,.004],[-.18,.058+loose,.062+loose,.01],[-.27,.056+loose,.058+loose,.018],[-.3,.054,.056,.02],[-.298,.035,.035,.02]],{seg:18,shade:y=>.84+.16*smooth3(.03,-.05,y),fold:(y,a)=>.004*Math.sin(a*2+y*50)*smooth3(-.08,-.2,y)}),sl);put(p,loft('buend',[[-.28,.046,.05,.02],[-.283,.056,.06,.02],[-.318,.054,.057,.022],[-.32,.038,.04,.022]],{seg:18}),G0.coat?gold:trim)}
  else{const puff=dress?.022:0;put(p,loft('kaerm'+puff,[[.034+puff*.7,.002,.002],[.031+puff*.7,.022,.028],[.021+puff*.6,.044,.053],[.002,.061+puff*.8,.069+puff*.8],[-.035,.071+puff,.077+puff],[-.09,.072+puff*.8,.077+puff*.8,.002],[-.125,.074,.078,.004],[-.122,.045,.045]],{seg:18}),tm);put(p,loft('kaersaum',[[-.108,.07,.074,.003],[-.11,.077,.081,.004],[-.13,.077,.081,.004],[-.131,.06,.06]],{seg:18}),trim);put(p,loft('nahtA',[[-.1185,.07,.074,.004],[-.119,.0785,.0825,.004],[-.1225,.0785,.0825,.004],[-.123,.07,.074,.004]],{seg:18}),fabric(darker(top.c2&&!top.pat?top.c2:tc,.7),'weave'));put(p,loft('arm',[[-.05,.046,.048],[-.14,.044,.046,.003],[-.19,.041,.043,.008],[-.27,.038,.04,.016],[-.335,.03,.032,.022]],{seg:14}),skin)}
  const h=put(p,sph(.045,16,12),skin,0,-.36,.026);h.scale.set(.76,1.05,.98);for(let i=0;i<4;i++){const f=put(p,sph(.0165,10,8),skin,-s*.004,-.402+Math.abs(i-1.3)*.005,-.006+i*.0215);f.scale.set(.95,1.75,.8);f.rotation.z=-s*.22}const th=put(p,sph(.018,10,8),skin,-s*.022,-.352,.066);th.scale.set(.85,1.65,.85);th.rotation.x=-.45;
  if(G0.watch&&s>0){const r=put(p,tor(.05,.012,TAU,8,20),gold,0,-.3,.02);r.rotation.x=PI/2}
  bake(p);b.add(p);arms.push(p)}
 bake(bd);bd.scale.set(W,1,W);if(W!==1){arms.forEach((a,i)=>a.position.x*=W);legs.forEach(l=>{l.position.x*=(W+1)/2;l.scale.set((W+1)/2,1,(W+1)/2)})}
 const head=new THREE.Group();head.position.y=HEADY;b.add(head);const hat=G0.hat||(O.hat&&O.hat!=='none'?O.hat:'');buildFace(head,L);const vor=head.children.length;addHair(head,L.hair,L.hairC,hat,L.skin);const haar=head.children[vor];hatFor(head,O,G0);
 physique({bd,arms,legs,head},L.body);if(G0.s)b.scale.setScalar(G0.s);
 legs.forEach(l=>rigLimb(l,-.235,-.17,-.3,-.425));arms.forEach(a=>rigLimb(a,-.185,-.13,-.24,-9));
 g.userData={b,bd,legs,arms,head,az:arms.map(a=>a.rotation.z),sx:bd.scale.x,hair:rigHair(haar,L.hair),blink:1+rnd()*4,step:dress||bot.skirt||G0.coat||G0.apron?.55:1};return g}
// ================= Natürliche Bewegung =================
// Knie, Ellenbogen und Fußgelenk beugen die fertige Form weich, Haare schwingen als gedämpfte Feder mit.
function rigParts(g,pick){const L=[];for(const m of g.children){if(!m.isMesh)continue;const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,ix=[],w=[];for(let i=0;i<p.count;i++){const q=pick(p.getX(i),p.getY(i),p.getZ(i));if(q>0){ix.push(i);w.push(q)}}if(!ix.length)continue;p.setUsage(THREE.DynamicDrawUsage);n.setUsage(THREE.DynamicDrawUsage);if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();m.geometry.boundingSphere.radius+=.3;L.push({p,n,ix,w,bp:p.array.slice(),bn:n.array.slice()})}return L}
// Gelenke und Haare beugt die Grafikkarte: Je Bild gehen nur ein paar Zahlen hinüber statt tausender Eckpunkte
const S3G='float s3(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}\n';
function biegMat(m,art,u,kopf,code){const q=m.clone(),alt=m.onBeforeCompile;q.feld=m.feld;q.onBeforeCompile=s=>{alt.call(m,s);Object.assign(s.uniforms,u);
  s.vertexShader=(/attribute vec4 lage/.test(s.vertexShader)?'':'attribute vec4 lage;\n')+S3G+kopf+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 bP=position;'+code).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=bP;')};q.customProgramCacheKey=()=>art+alt.toString();return q}
function rigNetze(g,art,u,kopf,code){const M=new Map();for(const m of g.children){if(!m.isMesh)continue;const G=m.geometry;if(!G.attributes.lage)G.setAttribute('lage',new THREE.BufferAttribute(new Uint8Array(G.attributes.position.count*4),4));if(!G.boundingSphere)G.computeBoundingSphere();if(!G.bieg){G.bieg=1;G.boundingSphere.radius+=.3}
  let q=M.get(m.material);if(!q)M.set(m.material,q=biegMat(m.material,art,u,kopf,code));m.material=q}}
function rigLimb(g,py,a,b,fy){const u={uBk:{value:new THREE.Vector2()},uBr:{value:new THREE.Vector4(py,a,b,fy)}};g.rig={u:u.uBk.value,py,k:0,f:0};
 rigNetze(g,'beuge',u,'uniform vec2 uBk;uniform vec4 uBr;\n',`{float bw=s3(uBr.y,uBr.z,position.y);if(bw>0.){if(uBk.y!=0.&&bP.y<uBr.w+.05){float a=uBk.y*s3(uBr.w+.05,uBr.w-.03,bP.y),c=cos(a),s=sin(a);bP.yz=vec2(uBr.w+(bP.y-uBr.w)*c-bP.z*s,(bP.y-uBr.w)*s+bP.z*c);objectNormal.yz=vec2(objectNormal.y*c-objectNormal.z*s,objectNormal.y*s+objectNormal.z*c);}
float a=uBk.x*bw,c=cos(a),s=sin(a);bP.yz=vec2(uBr.x+(bP.y-uBr.x)*c-bP.z*s,(bP.y-uBr.x)*s+bP.z*c);objectNormal.yz=vec2(objectNormal.y*c-objectNormal.z*s,objectNormal.y*s+objectNormal.z*c);}}`)}
function bend(g,k,f=0){const R=g.rig;if(!R)return;R.k=k;R.f=f;R.u.set(k,f)}
// Welche Haare frei hängen: ab dieser Höhe y (Kopf = 0), sonst nur der Zopf
const HANG={bob:{y:-.06},mittel:{y:-.05},lang:{y:-.04},wellen:{y:-.04},surfer:{y:-.05},locs:{y:.06},zoepfe:{y:-.19,f:(x,z)=>Math.abs(x)>.22},flecht:{y:-.19,f:(x,z)=>z<-.27},zopf:{y:.14,f:(x,z)=>z<-.39}};
function rigHair(g,id){const h=HANG[id];if(!h||!g)return null;let lo=0;for(const m of g.children){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)if(!h.f||h.f(p.getX(i),p.getZ(i)))lo=Math.min(lo,p.getY(i))}
 const len=h.y-lo,u={uHa:{value:new THREE.Vector4(0,0,0,len)},uHb:{value:new THREE.Vector3()},uHc:{value:new THREE.Vector3()}};
 for(const m of g.children){if(!m.isMesh)continue;const G=m.geometry,p=G.attributes.position;if(!G.attributes.lage)G.setAttribute('lage',new THREE.BufferAttribute(new Uint8Array(p.count*4),4));const A=G.attributes.lage;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=y<h.y&&(!h.f||h.f(x,z)||y<h.y-.12)?clamp(Math.pow((h.y-y)/len,1.35),0,1):0,v=Math.round(w*65535);A.array[i*4+2]=v>>8;A.array[i*4+3]=v&255}}// Beweglichkeit in zwei Bytes
 const S=Math.sin(LIEG.kipp),C=Math.cos(LIEG.kipp),n=v=>v.toFixed(6);
 rigNetze(g,'haar',u,'uniform vec4 uHa;uniform vec3 uHb;uniform vec3 uHc;\n',`{float q=(lage.z*256.+lage.w)/65535.;if(q>0.){if(uHb.z>.5){float g=(${n((.6-LIEG.y)/LIEG.s)}-(position.y+${n(HEADY)})*${n(S)})/${n(C)}-${n(LIEG.kopf)},k=s3(.01,.3,q),a=abs(position.x),z=position.z;
if(z>g+.12&&a<.27)bP.x=mix(position.x,(position.x<0.?-1.:1.)*(.25+a*.15),k);bP.z=mix(max(z,g+(z-g)*.05),g+.03+(z-g)*.14,k);}
else{float a=position.y*6.5,wl=uHa.z*q*(sin(uHb.x+a+position.x*7.)+.5*sin(uHb.y+a*1.7+position.z*9.)),eig=1.+.13*sin(position.x*8.+position.z*5.),k=smoothstep(0.,1.,q),ox=mix(uHa.x,uHc.x*eig,k)*q+wl*.7,oz=mix(uHa.y,uHc.y*eig,k)*q+wl*.6*(position.z<0.?1.:.3);bP+=vec3(ox,(q>.02?min(uHa.w*.42,(ox*ox+oz*oz)/(1.7*uHa.w)):0.)+uHc.z*q,oz);}}}`);
 return{a:u.uHa.value,b:u.uHb.value,c:u.uHc.value,len,x:0,z:0,vx:0,vz:0,sx:0,sz:0,ux:0,uz:0,y:0,vy:0}}
function swayHair(H,dt,ax,az,wx,wz,hy,t){const n=Math.max(1,Math.ceil(dt/.017)),h=dt/n,lang=H.len>.6,K=lang?95:130,D=lang?11:14,K2=lang?34:58,D2=lang?4.3:6;
 // Ansatz (x, z) folgt zügig, die Spitze (sx, sz) hängt an ihm und schwingt länger nach; y ist das Wippen
 for(let i=0;i<n;i++){H.vx+=((ax*.7+wx*.6-H.x)*K-H.vx*D)*h;H.vz+=((az*.7+wz*.6-H.z)*K-H.vz*D)*h;H.x+=H.vx*h;H.z+=H.vz*h;
  H.ux+=((H.x+ax*.5+wx*.7-H.sx)*K2-H.ux*D2)*h;H.uz+=((H.z+az*.5+wz*.7-H.sz)*K2-H.uz*D2)*h;H.sx+=H.ux*h;H.sz+=H.uz*h;H.vy+=((hy-H.y)*150-H.vy*9)*h;H.y+=H.vy*h}
 // weiche Grenzen: nie in Gesicht, Hals oder Rücken hinein
 const m=H.len*.6,v=H.len*.05,X=a=>m*Math.tanh(a/m),Z=a=>a>0?v*(1-Math.exp(-a/v)):m*1.1*Math.tanh(a/(m*1.1)),wd=Math.hypot(wx,wz)*.55+Math.min(.045,Math.hypot(H.ux,H.uz)*.03);
 H.a.set(X(H.x),Z(H.z),wd,H.len);H.b.set(t*3.1%TAU,t*5.27%TAU,0);H.c.set(X(H.sx),Z(H.sz),clamp(H.y,-.05*H.len,.07*H.len))}
// Liegen im Bett: Neigung, Größe, Höhe und Abstand der Füße zur Bettmitte
const LIEG={kipp:.175,s:.9,y:.645,fuss:.64,kopf:.06};
// Hohe Frisuren (Afro, Dutt) rutschen etwas Richtung Fußende, damit sie nicht im Kopfteil stecken
function liegFuss(c){const h=c.userData.head,m=new THREE.Matrix4(),b=new THREE.Box3();let y=0;c.updateMatrixWorld(true);const inv=h.matrixWorld.clone().invert();h.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;g.boundingBox||g.computeBoundingBox();y=Math.max(y,b.copy(g.boundingBox).applyMatrix4(m.multiplyMatrices(inv,o.matrixWorld)).max.y)});return Math.min(.82,LIEG.fuss+Math.max(0,y-.4)*LIEG.s)}
// Hängende Haare breiten sich flach auf der Matratze aus, statt durch das Bett zu hängen
function legHair(H){H.flach=true;H.b.z=1}
// Windböen: ruhige Grundbrise mit gelegentlichem Auffrischen (Weltrichtung)
function windAt(t,x,z,o){const g=.35+.65*Math.pow(.5+.5*Math.sin(t*.37+x*.05+Math.sin(t*.13)*2),2);o[0]=(.75+.35*Math.sin(t*.9+z*.2))*g;o[1]=(.35+.3*Math.sin(t*.71+1+x*.2))*g;return o}
const WND=[0,0];
// Umriss des Rumpfs samt Kleidung: Abstand von der Mitte je Höhe und Richtung. Daran werden die Arme außen vorbeigeführt
function umriss(u){const N=36,H=26,Y0=.28,Y1=1.02,R=new Float32Array(N*H),v=new THREE.Vector3();for(const m of u.bd.children){if(!m.isMesh)continue;const p=m.geometry.attributes.position;m.updateMatrix();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrix);const h=Math.round((v.y-Y0)/(Y1-Y0)*(H-1));if(h<0||h>=H)continue;const a=((Math.round(Math.atan2(v.x,v.z)/TAU*N)%N)+N)%N,r=Math.hypot(v.x,v.z);if(r>R[h*N+a])R[h*N+a]=r}}
 const Q=new Float32Array(N*H);for(let h=0;h<H;h++)for(let a=0;a<N;a++){let m=0;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)m=Math.max(m,R[clamp(h+j,0,H-1)*N+(a+k+N)%N]);Q[h*N+a]=m}
 return u.um=(x,y,z)=>{const f=(y-Y0)/(Y1-Y0)*(H-1);if(f<0||f>H-1)return -1;const c=((Math.atan2(x,z)/TAU*N)%N+N)%N,h=Math.min(H-2,Math.floor(f)),a=Math.floor(c)%N,b=(a+1)%N,s=c-Math.floor(c),q=f-h;return lerp(lerp(Q[h*N+a],Q[h*N+b],s),lerp(Q[h*N+N+a],Q[h*N+N+b],s),q)-Math.hypot(x,z)}}
const ARMP=[[-.24,.008,.043],[-.3,.02,.041],[-.36,.026,.043],[-.415,.026,.024]],ARMv=new THREE.Vector3();
// Wie tief steckt der Arm im Rumpf? (Punkte an Unterarm, Hand und Fingern mit ihrem Radius)
function armTief(u,i){const a=u.arms[i],um=u.um||umriss(u),k=a.rig?a.rig.k:0,C=Math.cos(k),S=Math.sin(k),bd=u.bd,c=Math.cos(bd.rotation.y),s=Math.sin(bd.rotation.y);let t=-9;for(const [y,z,r] of ARMP){const d=y+.185,v=ARMv.set(0,-.185+d*C-z*S,d*S+z*C).multiplyScalar(a.scale.x).applyQuaternion(a.quaternion).add(a.position);t=Math.max(t,um((v.x*c-v.z*s)/bd.scale.x,v.y,(v.x*s+v.z*c)/bd.scale.z)*bd.scale.x+r)}return t}
function armFrei(u){for(let i=0;i<2;i++){const a=u.arms[i];for(let n=0;n<3;n++){const t=armTief(u,i);if(t<=.001)break;a.rotation.z+=(i?1:-1)*Math.min(.3,t*2.9)}}}
// Gedämpfte Feder: folgt dem Ziel mit etwas Nachschwingen (z = Dämpfung, unter 1 schwingt es leicht über)
function feder(o,k,ziel,w,z,dt){const v=k+'V',n=Math.max(1,Math.ceil(dt/.02)),h=dt/n;let x=o[k]||0,s=o[v]||0;for(let i=0;i<n;i++){s+=((ziel-x)*w*w-2*z*w*s)*h;x+=s*h}o[v]=s;return o[k]=x}
// Jede Figur hat ihre eigene Art zu gehen: Tempo, Armschwung, Wiegen, Federn, Haltung
function gangart(u){const h=n=>{const v=Math.sin(u.blink*127.1+n*311.7)*43758.5453;return v-Math.floor(v)},b=(n,s)=>1+(h(n)-.5)*s;return{takt:b(1,.08),arm:b(2,.5),wieg:b(3,.6),feder:b(4,.5),neig:(h(5)-.5)*.03,ell:(h(6)-.5)*.22,schief:(h(7)-.5)*.24,links:h(8)>.5?1:-1}}
function animChar(c,t,mv,run){const u=c.userData,dt=u.lt===undefined?.016:clamp(t-u.lt,0,.1);u.lt=t;const st=u.step||1,sit=u.sit||0,G=u.gang||(u.gang=gangart(u)),b=u.b,bd=u.bd,sc=b.scale.y,ez=k=>1-Math.exp(-dt*k),q=u.blink*2.7;
 // Tatsächliche Geschwindigkeit und Drehung: Schrittlänge und Takt richten sich danach, so rutschen die Füße nicht
 const y=c.rotation.y,px=c.position.x,pz=c.position.z;let vx=0,vz=0,w=0;if(u.px!==undefined&&dt>0){vx=(px-u.px)/dt;vz=(pz-u.pz)/dt;w=Math.atan2(Math.sin(y-u.py),Math.cos(y-u.py))/dt;if(Math.hypot(vx,vz)>14)vx=vz=w=0;w=clamp(w,-9,9)}u.px=px;u.pz=pz;u.py=y;
 const geht=mv&&!sit,V=geht?Math.max(Math.hypot(vx,vz),.7):0,zug=clamp(V-(u.sp||0),-4,4);u.sp=lerp(u.sp||0,V,ez(geht?9:7));u.w=lerp(u.w||0,sit?0:w,ez(9));
 u.amp=lerp(u.amp||0,geht?1:0,ez(geht?8:6));u.rn=lerp(u.rn||0,geht&&V/sc>4.4?1:0,ez(7));const A=u.amp,Rn=u.rn,vs=u.sp/sc;
 // Auf der Stelle drehen: kleine Trippelschritte statt Kreisel
 u.tu=lerp(u.tu||0,geht||sit?0:clamp((Math.abs(u.w)-.35)*.55,0,1),ez(8));const Tu=u.tu*(1-A);
 u.ph=((u.ph||0)+dt*(clamp(3.6+vs*1.9,4.8,14.4)*G.takt*A+9*Tu))%(TAU*8);const f=u.ph,idle=1-A,sf=Math.sin(f),cf=Math.cos(f),weit=clamp(.3+vs*.115,.36,.92)*st;
 // Nachbarn: weit weg oder hinter der Kamera keine Gelenke und Haare rechnen
 let fern=false;if(P.ch&&c!==P.ch){const m=cam.matrixWorld.elements,d=Math.hypot(px-P.x,pz-P.z);fern=d>24||(px-m[12])*m[8]+(pz-m[14])*m[10]>1.5}
 // Im Stand ruht das Gewicht mal auf dem einen, mal auf dem anderen Bein
 if((u.gwT=(u.gwT===undefined?q%4:u.gwT)-dt)<0){u.gwT=3.5+rnd()*5.5;u.gwZ=u.gwZ>0?-.35-rnd()*.65:.35+rnd()*.65}
 const ruh=idle*(1-u.tu)*(sit?0:1),gew=feder(u,'gw',(u.gwZ||0)*ruh,2.6,.85,dt)+.05*Math.sin(t*.9+q)*ruh;
 // Vorbeugen beim Losgehen, Zurücklehnen beim Bremsen, in die Kurve legen
 const lehn=feder(u,'le',geht||A>.05?clamp(zug*.055,-.16,.14):0,11,.55,dt),kurv=feder(u,'ku',clamp(-u.w*Math.min(u.sp,5)*.0085,-.17,.17),9,.8,dt);
 const neig=A*(lerp(.035,.17,Rn)+G.neig)+lehn;let tief=1;
 u.legs.forEach((l,i)=>{const p=f+i*PI,si=i?1:-1,ps=p-.06*Math.sin(p),s=Math.sin(ps),v=Math.max(0,-Math.cos(p+.3)),auf=Math.exp(-Math.pow(Math.atan2(Math.sin(p+.95),Math.cos(p+.95))/.5,2)),frei=Math.max(0,-si*gew);// frei: unbelastetes Bein
  const h=A*(s*weit-lerp(.03,.16,Rn)-lerp(.04,.22,Rn)*v*st)+Tu*(.1*s*Math.sign(u.w)-.2*v)-frei*.15+(sit===1?-1.45+.05*Math.sin(t*1.3+q+i*2.2):0),k=A*(lerp(.07,.24,Rn)+lerp(.2,.3,Rn)*auf+lerp(.45+weit*.75,1.5,Rn)*Math.pow(v,1.3))*lerp(1,st,.35)+Tu*.5*v+frei*.34+(sit===1?1.3+.07*Math.sin(t*1.3+q+i*2.2+.6):0);
  l.rotation.x=h;l.rotation.z=si*.02*idle-gew*.09*ruh;l.position.y=.5;
  if(!sit)tief=Math.min(tief,.5-.235*Math.cos(h+neig)-.265*Math.cos(h+k+neig));
  if(!fern)bend(l,k,A*(.34*Math.max(0,s)*(1-v*.5)+.3*Math.min(0,s)+.16*v*lerp(1,1.6,Rn))*st-frei*.19+Tu*.15*v+(sit===1?.12:0))});
 // Hüfte: sinkt so tief, dass das Standbein den Boden hält; beim Rennen kommt eine kurze Flugphase dazu
 const br=Math.sin(t*1.7+q)+.25*Math.sin(t*.61+q*2),flug=Rn*A*.05*G.feder*(.5-.5*Math.cos(2*f+.7));u.hu=lerp(u.hu||0,sit?0:-tief*lerp(.62,.8,Rn)*G.feder,ez(28));
 b.position.y=sc*(u.hu+flug);b.position.x=sc*(gew*.045-A*(1-.55*Rn)*.02*G.wieg*cf);b.position.z=0;
 b.rotation.x=neig;b.rotation.z=A*lerp(.036,.024,Rn)*G.wieg*cf+kurv+gew*.018;b.rotation.y=A*lerp(.09,.12,Rn)*Math.sin(f-.1);
 // Oberkörper dreht gegen die Hüfte, etwas verzögert, und gleicht das Wiegen aus
 const hd=u.head,sG=Math.sin(f-.35);
 bd.rotation.y=-A*lerp(.17,.23,Rn)*sG+clamp(u.w*.035,-.16,.16)+(u.hy||0)*.22+.05*G.schief*idle;bd.rotation.z=-gew*.055-A*.03*G.wieg*Math.cos(f-.3);bd.scale.set(u.sx*(1+.008*br*(idle*.7+.3)),1+.005*br,u.sx*(1+.018*br*(idle*.7+.3)));
 // Kleine Gesten im Stand: auf den Füßen wippen, strecken, die Hände betrachten, sich umschauen
 if(!u.ge&&(u.geT=(u.geT===undefined?4+q%9:u.geT)-dt)<0){u.geT=7+rnd()*12;if(idle>.95&&!sit&&!u.ruhe&&!(u.red>0))u.ge={a:1+Math.floor(rnd()*4),t:0,d:2.6+rnd()*1.2}}
 let g1=0,g2=0,g3=0,g4=0;if(u.ge){const e=u.ge;e.t+=dt;if(geht||sit||u.ruhe||u.red>0)e.d=Math.min(e.d,e.t+.3);const k=smooth3(0,.7,e.t)*smooth3(e.d,e.d-.7,e.t);e.k=Math.min(k,(e.k||0)+dt*3);if(e.t>=e.d)u.ge=null;else if(e.a===1)g1=e.k;else if(e.a===2)g2=e.k;else if(e.a===3)g3=e.k;else g4=e.k*Math.sin((e.t/e.d)*TAU)}
 // Beim Reden: Hände erzählen mit, der Kopf nickt
 u.rd=lerp(u.rd||0,u.red>0&&!geht?1:0,ez(4));const Rd=u.rd*(u.redArm===0?0:1),re=i=>.5+.5*Math.sin(t*(2.3+i*.6)+q+i*1.9+1.3*Math.sin(t*.8+i));
 u.arms.forEach((a,i)=>{const p=f+i*PI,si=i?1:-1,s=Math.sin(p-.18),s2=Math.sin(p-.75),m=G.arm*(1+si*G.schief*.6),at=Math.sin(t*1.7+q-.5+i*.5),rz=u.az[i],e=re(i)*Rd;
  a.rotation.x=(-s*Math.min(lerp(weit*1.02,.86,Rn),.86)*m+lerp(.02,.12,Rn))*A+idle*(.03*at-.03-.04*gew*si)+(sit===1?-.42:0)-lehn*1.3-(.2+.5*e)*Rd-.95*g3+.18*g1*Math.sin(t*5)+.3*g2;
  a.rotation.z=rz+si*(idle*(.02+.012*at)+A*lerp(.015,.07,Rn)+Math.min(.12,Math.abs(u.w)*.02)+.12*e+.5*g2+.02*Math.max(0,-si*gew))-si*g3*.12;a.rotation.y=-si*A*.12*Math.max(0,s);
  if(!fern)bend(a,-(A*(lerp(.22+G.ell,1.2,Rn)+lerp(.3,.32,Rn)*Math.max(0,s2)+.05*Math.sin(2*f))+idle*(.14+.03*at)+(sit===1?.5:0)+(.35+.75*e)*Rd+.85*g3+.7*g2))});
 if(!fern)armFrei(u);
 b.rotation.x+=.05*g1*Math.sin(t*5)-.05*g2;
 // Kopf bleibt ruhig, schaut in Kurven voraus und sich im Stand ab und zu um
 const n=Math.floor((t+q)/3.4),h=s=>{const v=Math.sin(n*s+q)*43758.5453;return v-Math.floor(v)};if(u.gn!==n){u.gn=n;u.gy=h(12.9)>.4?(h(78.2)-.5)*1.05:0;u.gx=(h(37.7)-.5)*.2;u.gz=(h(51.3)-.5)*.12}
 const li=sit===2,wach=li?0:idle*(1-u.rd*.8);feder(u,'hy',li?0:u.gy*wach+.75*g4+clamp(u.w*.075,-.42,.42),6.5,.82,dt);feder(u,'hx',li?0:u.gx*wach+.2*g3-.12*g2+u.rd*.07*Math.sin(t*3.1+q)*Math.sin(t*1.1),6.5,.8,dt);feder(u,'hz',li?0:(u.gz*wach-u.hy*.07-gew*.02+u.rd*.05*Math.sin(t*1.7+q)),5,.8,dt);
 hd.rotation.y=u.hy-b.rotation.y*.85;hd.rotation.x=u.hx-neig*.8+A*lerp(.022,.035,Rn)*Math.cos(2*f+1.1);
 // Haare: Ansatz folgt dem Kopf, die Spitzen schwingen verzögert nach
 const H=u.hair;if(H&&dt>0&&!fern&&!li){const cs=Math.cos(y),sn=Math.sin(y),lx=vx*cs-vz*sn,lz=vx*sn+vz*cs,L=H.len,hv=((b.position.y-(u.by||0))/dt)||0;u.by=b.position.y;windAt(t,px,pz,WND);const wi=P.in?.04:.16,wh=clamp((u.hyV||0)+w,-8,8);
  swayHair(H,dt,-lx*.045*L-wh*.05*L-b.rotation.z*.5*L+A*.035*L*cf,-lz*.07*L-Math.abs(wh)*.012*L-b.rotation.x*.15*L,(WND[0]*cs-WND[1]*sn)*wi*L,(WND[0]*sn+WND[1]*cs)*wi*L-.02*L,clamp(-hv*.12,-.12,.12)*L,t)}
 if(H){if(li){if(!H.flach)legHair(H)}else H.flach=false}
 u.lz=li?(u.lz||0)+dt:0;hd.position.z=li?LIEG.kopf:0;
 {hd.rotation.z=-b.rotation.z*.75+u.hz;const e=hd.userData,z=u.zw>0||e.wink&&idle>.6&&(t+q)%11<.8?2:(t+u.blink*1.7)%(2.6+u.blink)<.13||(t+u.blink*1.7)%(5.2+u.blink*2)<.36&&(t+u.blink*1.7)%(5.2+u.blink*2)>.24||u.lz>1.4?1:0;if(u.zw>0)u.zw-=dt;if(e.face&&e.z!==z){e.z=z;e.face.material=z===2?e.wink||e.shut:z?e.shut:e.open}}// blinzeln, manchmal doppelt; Dawson zwinkert ab und zu
}

// ---------- Werkzeug: Teile zu wenigen Netzen verschmelzen ----------
const bakeM={};
// Feine Körnung für schlichte Flächen (Ton, Lack, Papier); die Ecken der Textur bleiben weiß für glatte Dinge wie Haut, Augen und Metall
const kornTex=canvasTex(256,256,(x,s)=>{x.fillStyle='#f8f8f8';x.fillRect(0,0,s,s);const r=mulberry(88);for(let i=0;i<70;i++){const a=r()*s,b=r()*s,q=14+r()*34,h=r()<.5;wrapDraw(x,s,()=>{const g=x.createRadialGradient(a,b,0,a,b,q);g.addColorStop(0,h?'rgba(255,255,255,.4)':'rgba(120,96,76,.055)');g.addColorStop(1,h?'rgba(255,255,255,0)':'rgba(120,96,76,0)');x.fillStyle=g;x.fillRect(a-q,b-q,q*2,q*2)})}
 for(let i=0;i<1500;i++){x.fillStyle=r()<.5?'rgba(110,84,62,.1)':'rgba(255,255,255,.5)';x.fillRect(r()*s,r()*s,1+r()*2.4,1+r()*2)}x.fillStyle='#fff';for(const a of[0,s-8])for(const b of[0,s-8])x.fillRect(a,b,8,8)},[2,2]);
function bakeMat(side){return bakeM[side]||(bakeM[side]=new THREE.MeshStandardMaterial({vertexColors:true,map:kornTex,roughness:.82,side}))}
// gleiche Textur, andere Farbe: Farbe wandert in die Eckpunkte, spart Zeichenaufrufe
function bakeMap(m){const r=Math.round(m.roughness*5)/5,k=m.map.uuid+m.side+r;return bakeM[k]||(bakeM[k]=new THREE.MeshStandardMaterial({vertexColors:true,map:m.map,roughness:r,side:m.side}))}
// Musterstapel: Alle Stoffe, Hölzer und Putze liegen als Schichten in zwei Stapeln auf der Grafikkarte. So braucht ein ganzes Haus nur noch ein
// bis zwei Zeichenaufrufe statt fünfzehn. Welche Schicht und wie rau, steht an jedem Eckpunkt (lage).
const FELD={an:R.capabilities.isWebGL2,S:[256,512].map(s=>({s,n:0,cap:0,L:new Map(),B:[],t:new THREE.Texture(),neu:0,mip:false})),M:{},
 geht:t=>!!(t&&t.image&&t.image.getContext&&t.encoding===THREE.sRGBEncoding&&t.version<2&&Math.max(t.image.width,t.image.height)<=512&&(FELD.S[0].n<120&&FELD.S[1].n<120||FELD.S.some(S=>S.L.has(t.uuid)))&&(t===WHITE||t.wrapS===THREE.RepeatWrapping&&t.wrapT===THREE.RepeatWrapping)),
 // Nummer der Schicht; ab 128 liegt sie im großen Stapel
 lage(t){const q=Math.max(t.image.width,t.image.height)>256?1:0,S=this.S[q];let i=S.L.get(t.uuid);if(i===undefined){i=S.n++;S.L.set(t.uuid,i);S.B.push(t.image)}return i+q*128},
 mat(side){return this.M[side]||(this.M[side]=(()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side});m.feld=true;m.onBeforeCompile=feldMix;return m})())},
 // Neue Schichten zur Grafikkarte bringen; vor jedem Bild, meist ist nichts zu tun
 hoch(){for(const S of this.S){if(S.neu===S.n&&S.cap)continue;const gl=R.getContext(),s=S.s,q=R.properties.get(S.t),T=35866;
   if(S.cap<S.n||!S.cap){if(q.__webglTexture)gl.deleteTexture(q.__webglTexture);S.cap=Math.min(128,Math.max(8,S.n+(s>256?4:16)));S.neu=0;q.__webglTexture=gl.createTexture();q.__webglInit=true;R.state.activeTexture(33984);R.state.bindTexture(T,q.__webglTexture);gl.texStorage3D(T,Math.log2(s)+1,gl.RGBA8,s,s,S.cap);
    gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.REPEAT);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(T,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(PC?8:4,R.capabilities.getMaxAnisotropy()))}
   R.state.activeTexture(33984);R.state.bindTexture(T,q.__webglTexture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
   const c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d',{willReadFrequently:true});x.setTransform(1,0,0,-1,0,s);x.imageSmoothingQuality='high';
   for(;S.neu<S.n;S.neu++){x.drawImage(S.B[S.neu],0,0,s,s);gl.texSubImage3D(T,0,0,0,S.neu,s,s,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(x.getImageData(0,0,s,s).data.buffer))}gl.generateMipmap(T);c.width=c.height=0}}};
function feldMix(s){s.uniforms.uFa={value:FELD.S[0].t};s.uniforms.uFb={value:FELD.S[1].t};s.vertexShader='attribute vec4 lage;varying vec4 vFeld;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvFeld=vec4(uv,lage.x,lage.y*.005);');
 s.fragmentShader='precision highp sampler2DArray;\nuniform sampler2DArray uFa,uFb;varying vec4 vFeld;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 fT;if(vFeld.z>127.5)fT=texture(uFb,vec3(vFeld.xy,floor(vFeld.z-127.5)));else fT=texture(uFa,vec3(vFeld.xy,floor(vFeld.z+.5)));vec4 texelColor=vec4(sRGBToLinear(fT).rgb,1.);diffuseColor*=texelColor;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vFeld.w;\n#define roughness vFeld.w')}
{const r0=R.render;R.render=function(s,c){if(FELD.an)FELD.hoch();r0.call(R,s,c)}}
// roh: Form wird mit eigenem Material weiterverwendet
function bake(g,roh){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),B=new Map(),rest=[],mt=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3();
 const walk=o=>{if(o!==g&&(o.isSprite||o.userData.live)){mt.multiplyMatrices(inv,o.matrixWorld);mt.decompose(o.position,o.quaternion,o.scale);rest.push(o);return}
  if(o.isMesh){const m=o.material,ff=!!m.feld,plain=!ff&&m.isMeshStandardMaterial&&m.map===WHITE&&!m.transparent&&m.emissive.getHex()===0&&!m.flatShading&&m.metalness<.3,mg=plain||!ff&&m.isMeshStandardMaterial&&!m.transparent&&m.emissive.getHex()===0&&m.metalness<.3&&m.sway===undefined&&m.color.getHex()!==0;const tx=plain?kornTex:m.map,fe=ff||mg&&!roh&&FELD.an&&!(m.alphaTest>0)&&FELD.geht(tx),mat=fe?FELD.mat(m.side):plain?bakeMat(m.side):mg?bakeMap(m):m,key=mat.uuid+(fe&&o.geometry.fest?'f':'');let b=B.get(key);if(!b)B.set(key,b={mat,cast:o.castShadow,p:[],n:[],u:[],c:[],i:[],l:fe?[]:null});
   const G=o.geometry,P=G.attributes.position,N=G.attributes.normal,UV=G.attributes.uv,Cc=G.attributes.color,base=b.p.length/3;if(G.fest)b.fest=true;mt.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mt);const cr=mg?m.color:{r:1,g:1,b:1},gl=plain&&m.roughness<.6,LA=ff&&G.attributes.lage,la=fe&&!ff?FELD.lage(tx):0,ra=plain?164:Math.round(m.roughness*5)*40;let e=null;if(fe&&!ff){tx.updateMatrix();e=tx.matrix.elements}
   for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mt);b.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();b.n.push(v.x,v.y,v.z);{const x=UV&&!gl?UV.getX(i):0,y=UV&&!gl?UV.getY(i):0;if(e){b.u.push(x*e[0]+y*e[3]+e[6],x*e[1]+y*e[4]+e[7]);b.l.push(la,ra,0,0)}else{b.u.push(x,y);if(LA)b.l.push(LA.getX(i),LA.getY(i),0,0)}}
    if(Cc&&m.vertexColors)b.c.push(cr.r*Cc.getX(i),cr.g*Cc.getY(i),cr.b*Cc.getZ(i));else b.c.push(cr.r,cr.g,cr.b)}
   if(G.index)for(let i=0;i<G.index.count;i++)b.i.push(base+G.index.getX(i));else for(let i=0;i<P.count;i++)b.i.push(base+i)}
  o.children.forEach(walk)};
 walk(g);while(g.children.length)g.remove(g.children[0]);
 // Kleine Dinge: Vorder- und beidseitige Flächen in einem Rutsch
 {const a=[...B].filter(([,b])=>b.l),q=a.find(([,b])=>b.mat.side===THREE.DoubleSide&&!b.fest),z=a.find(([,b])=>b.mat.side===THREE.FrontSide&&!b.fest);if(q&&z&&q[1].i.length+z[1].i.length<9e4){const A=q[1],E=z[1],n=A.p.length/3;for(const k of['p','n','u','c','l'])for(const v of E[k])A[k].push(v);for(const v of E.i)A.i.push(v+n);A.cast=A.cast||E.cast;B.delete(z[0])}}
 B.forEach(b=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));q.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));if(b.l)q.setAttribute('lage',new THREE.BufferAttribute(new Uint8Array(b.l),4));q.setIndex(b.i);if(b.fest)q.lod=null;/* gemusterter Stoff: immer dieselbe Fassung */const m=mesh(q,b.mat,0,0,0,b.cast);m.userData.baked=1;g.add(m)});
 rest.forEach(o=>g.add(o));return g}
const freeBaked=g=>g.traverse(o=>{if(o.userData.baked)(o.geometry.basis||o.geometry).dispose()});
const BK={};
// einmal bauen, danach nur noch Kopien mit gemeinsamer Geometrie
function baked(key,build){if(!BK[key]){const g=new THREE.Group();build(g);bake(g);BK[key]=g}const o=new THREE.Group();BK[key].children.forEach(c=>{const m=c.clone();m.userData={};o.add(m)});return o}
function gridGeo(nu,nv,fn){const p=[],c=[],u=[],ix=[],k=new THREE.Color();for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const [x,y,z]=fn(i/nu,j/nv,k);p.push(x,y,z);c.push(k.r,k.g,k.b);u.push(j/nv*3,i/nu)}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
const VC2=new THREE.MeshStandardMaterial({vertexColors:true,map:tex('fur'),roughness:.8,side:THREE.DoubleSide});

// ---------- Natur ----------
const leafTex=canvasTex(512,512,(x,s)=>{x.fillStyle='#8d9088';x.fillRect(0,0,s,s);const r=mulberry(21),cols=['#a3a69c','#b9bcb0','#cfd1c6','#e4e6da','#f4f5ec','#ffffff'];
 for(let i=0;i<560;i++){const cx=r()*s,cy=r()*s,sz=15+r()*12,a=PI+(r()-.5)*2.1,c=cols[Math.min(5,Math.floor(i/560*4+r()*2.2))];for(const ox of[-s,0,s])for(const oy of[-s,0,s]){if(cx+ox<-40||cx+ox>s+40||cy+oy<-40||cy+oy>s+40)continue;x.save();x.translate(cx+ox,cy+oy);x.rotate(a);const bl=(q,k)=>{x.fillStyle=q;x.beginPath();x.moveTo(0,-sz*k);x.quadraticCurveTo(sz*.95*k,-sz*.1,0,sz*k);x.quadraticCurveTo(-sz*.95*k,-sz*.1,0,-sz*k);x.fill()};x.translate(2,3);bl('rgba(48,56,40,.45)',1.04);x.translate(-2,-3);bl(c,1);x.strokeStyle='rgba(84,94,70,.4)';x.lineWidth=1.6;x.beginPath();x.moveTo(0,-sz*.8);x.lineTo(0,sz*.8);x.stroke();x.lineWidth=1;for(let k=-1;k<2;k++)for(const q of[-1,1]){x.beginPath();x.moveTo(0,k*sz*.35);x.lineTo(q*sz*.3,k*sz*.35-sz*.18);x.stroke()}x.restore()}}},[2.4,1.6],.52);
const LEAFV=new THREE.MeshStandardMaterial({vertexColors:true,map:leafTex,roughness:.85});
const barkTex=canvasTex(256,512,(x,w,h)=>{x.fillStyle='#7a4a2c';x.fillRect(0,0,w,h);const r=mulberry(5);for(let i=0;i<120;i++){const px=(i%15)*w/15+(r()-.5)*12,y=r()*h,l=50+r()*90,q=9+r()*8,c=['#a2683f','#b57a4b','#94603c','#c28a58'][i%4];for(const ox of[-w,0,w])for(const oy of[-h,0,h]){x.save();x.translate(px+ox,y+oy);for(const [d,cc,k] of[[2.5,'rgba(44,22,10,.6)',1.08],[0,c,1],[-1.6,'rgba(236,186,130,.35)',.45]]){x.fillStyle=cc;x.beginPath();x.moveTo(d,-l/2);x.bezierCurveTo(d+q*k,-l*.3,d+q*k*.8,l*.25,d+2,l/2);x.bezierCurveTo(d-q*k,l*.3,d-q*k*.8,-l*.25,d,-l/2);x.fill()}x.restore()}}for(let i=0;i<34;i++){x.fillStyle='rgba(150,170,84,.3)';x.beginPath();x.arc(r()*w,r()*h,3+r()*8,0,TAU);x.fill()}},[2,1],.43);
const barkM=new THREE.MeshStandardMaterial({map:barkTex,roughness:.9}),barkD=new THREE.MeshStandardMaterial({map:barkTex,color:C('#86685a'),roughness:.9});
// Laub: unten satt und dunkel, oben von der Abendsonne vergoldet
function crown(blobs,dk,md,lt,sw=22,sh=15,nl=0,ls=.13){const P=[],N=[],U=[],K=[],I=[],a=C(dk),b=C(md),d=C(lt),a0=a,b0=b,d0=d,k=new THREE.Color(),B=blobs.map(([x,y,z,r,s])=>[x,y,z,r,r*(s||.9)]),y0=Math.min(...B.map(q=>q[1]-q[4])),y1=Math.max(...B.map(q=>q[1]+q[4])),mx=B.reduce((s,q)=>s+q[0],0)/B.length,mz=B.reduce((s,q)=>s+q[2],0)/B.length,my=y0+(y1-y0)*.4;
 B.forEach(([X,Y,Z,r,ry],bi)=>{const s0=P.length/3,inn=[],ro=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),Math.hypot(X-mx,Z-mz)>.05?V3(-(Z-mz),0,X-mx).normalize():V3(1,0,0));/* Pole liegen seitlich zwischen den Ballen, dort sieht man sie nicht */for(let i=0;i<=sh;i++)for(let j=0;j<=sw;j++){const th=i/sh*PI,ph=j/sw*TAU,n=V3(Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)).applyQuaternion(ro);let x=X+n.x*r,y=Y+n.y*ry,z=Z+n.z*r;
   const w=r*(.05*Math.sin(x*9+z*4)*Math.sin(y*8+1)+.035*Math.sin(z*13+y*6)*Math.sin(x*12+2));x+=n.x*w;y+=n.y*w;z+=n.z*w;
   let e=9;B.forEach(([u,v,q,R,Ry],o)=>{if(o!==bi)e=Math.min(e,(Math.sqrt(((x-u)/R)**2+((y-v)/Ry)**2+((z-q)/R)**2)-1)*R)});inn.push(e<-.07*r-.01);
   const f=V3(x-mx,(y-my)*.9,z-mz).normalize(),m=V3(n.x,n.y*r/ry,n.z).normalize().lerp(f,.38).normalize(),fa=sstep(-.02,.3*r+.05,e);
   const t=clamp((y-y0)/(y1-y0)*.5+(m.y*.5+.5)*.5+w*1.2+Math.sin(bi*2.3)*.045,0,1);t<.5?k.copy(a).lerp(b,t*2):k.copy(b).lerp(d,t*2-1);k.multiplyScalar(.6+.4*fa);
   P.push(x,y,z);N.push(m.x,m.y,m.z);U.push(j/sw*Math.max(1,Math.round(r*2.2))+bi*.37,i/sh*Math.max(.8,r*1.3));K.push(k.r,k.g,k.b)}
  for(let i=0;i<sh;i++)for(let j=0;j<sw;j++){const A=i*(sw+1)+j,Q=A+sw+1;for(const [u,v,w] of[[A,A+1,Q],[Q,A+1,Q+1]])if(!(inn[u]&&inn[v]&&inn[w]))I.push(s0+u,s0+v,s0+w)}});
 // einzelne Blätter ragen aus dem Laub heraus und lösen den glatten Umriss auf
 {const r=mulberry(nl+7),p=V3(0,0,0),n=V3(0,0,0),t=V3(0,0,0),q=V3(0,0,0);for(let i=0,tr=0;i<nl&&tr<nl*9;tr++){const [X,Y,Z,R,ry]=B[Math.floor(r()*B.length)],y=r()*1.3-.3,a=r()*TAU,h=Math.sqrt(Math.max(0,1-y*y));n.set(Math.cos(a)*h,y,Math.sin(a)*h);p.set(X+n.x*R,Y+n.y*ry,Z+n.z*R);if(B.some(b=>Math.hypot((p.x-b[0])/b[3],(p.y-b[1])/b[4],(p.z-b[2])/b[3])<.97))continue;i++;
  t.set(r()-.5,r()*.5-.75,r()-.5).cross(n).cross(n).normalize().multiplyScalar(-1);if(t.y>0)t.multiplyScalar(-1);t.addScaledVector(n,.45+r()*.5).normalize();q.crossVectors(t,n).normalize();const L=ls*(.8+r()*.5),w=L*.36,s0=P.length/3,v=clamp((p.y-y0)/(y1-y0)*.55+.3+r()*.22,0,1);v<.5?k.copy(a0).lerp(b0,v*2):k.copy(b0).lerp(d0,v*2-1);
  // nur die Außenseite: schaut die Kamera von innen durch die Krone, bleibt der Blick frei
  for(const [l,e,o,f] of[[-.15,0,0,.7],[.2,-.85,.1,.92],[.3,0,-.03,.76],[.2,.85,.1,1.02],[.62,-.78,.08,.98],[.62,.78,.08,1.1],[1.05,0,-.12,1.12]]){P.push(p.x+t.x*L*l+q.x*w*e+n.x*L*o,p.y+t.y*L*l+q.y*w*e+n.y*L*o,p.z+t.z*L*l+q.z*w*e+n.z*L*o);N.push(n.x,n.y,n.z);U.push(.31,.44);K.push(k.r*f,k.g*f,k.b*f)}
  for(const [u,m,o] of[[0,2,1],[0,3,2],[1,2,4],[2,3,5],[2,6,4],[2,5,6]]){const V=i=>V3(P[(s0+i)*3],P[(s0+i)*3+1],P[(s0+i)*3+2]),A=V(u),f=V(m).sub(A).cross(V(o).sub(A)).dot(n)>0;I.push(s0+u,s0+(f?m:o),s0+(f?o:m))}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);return mesh(g,LEAFV)}
// Tannenetage mit herabhängenden, gewellten Zweigspitzen
function tierGeo(r,h,n){const a=C('#24592f'),b=C('#4f8a33'),d=C('#93b23a'),und=C('#2c6236');return gridGeo(7,n*8,(u,v,k)=>{const an=v*TAU,L=Math.pow(Math.abs(Math.cos(an*n/2)),.6);if(u>.99){k.copy(und);const q=r*.55;return[Math.cos(an)*q,-h*.8,Math.sin(an)*q]}const t=Math.min(1,u/.86),q=r*(.05+.95*Math.pow(t,1.3))*(1+.2*(L-.55)*t),y=-h*t-h*.26*t*t*(L-.4);t<.6?k.copy(a).lerp(b,t/.6):k.copy(b).lerp(d,(t-.6)/.4*L);k.multiplyScalar(Math.round(v*n*8)%2?1.1:.86);return[Math.cos(an)*q,y,Math.sin(an)*q]})}
const frondGeo=()=>geo('frond',()=>{const a=C('#6d9a2c'),b=C('#a9c03e'),d=C('#dbd268');return gridGeo(26,8,(u,v,k)=>{const s=v*2-1,av=Math.abs(s),w=.36*Math.pow(Math.sin(PI*(u*.88+.09)),.75)*(1-(av>.7?(Math.round(u*26)%2)*.34*(av-.5)*2:0));k.copy(d).lerp(b,Math.min(1,av*2)).lerp(a,Math.max(0,av*1.5-.6)).multiplyScalar(av<.1?1.12:Math.round(u*26+av*2)%2?.86:1.06);return[1.55*u-.22*u*u,.62*u-1.45*u*u-av*av*.17,s*w]})});
let CROWNB=[];
function treeTop(kind,g){
 if(kind==='pine'){g.add(mesh(cyl(.15,.27,1.2,12),barkM,0,.55,0));[[1.42,1.15,1.95,11],[1.2,1.05,2.45,10],[.98,.95,2.93,9],[.76,.85,3.37,8],[.54,.74,3.78,7],[.31,.6,4.16,5]].forEach(([r,h,y,n],i)=>{const t=mesh(geo('tier'+i,()=>tierGeo(r,h,n)),VC2,0,y,0);t.rotation.y=i*.7;g.add(t);if(i<5)for(let q=0;q<2;q++){const a=q*PI+i*1.3,z=new THREE.Group();z.position.set(Math.cos(a)*r*.86,y-h*.98,Math.sin(a)*r*.86);{const o=mesh(sph(.055,7,5),barkM,0,-.085,0);o.scale.y=1.65;z.add(o)}g.add(z)}})}
 else if(kind==='palm'){let x=0,y=0;const lean=.1;for(let i=0;i<9;i++){const s=mesh(cyl(.165-i*.006,.12-i*.004,.32,12),M(i%2?'#a9683a':'#bd7c46'),x,y+.15,0);s.rotation.z=-lean*i*.5;g.add(s);{const t=mesh(tor(.158-i*.006,.016,TAU,5,14),M('#7d4a2b'),x+Math.sin(lean*i*.5)*.15,y+.3,0);t.rotation.set(PI/2,lean*i*.5,0);g.add(t);for(let q=0;q<4;q++){const a=q/4*TAU+i*.8,f=mesh(cone(.028,.13,5),M('#d09a5c'),x+Math.cos(a)*(.15-i*.005),y+.25,Math.sin(a)*(.15-i*.005));f.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);g.add(f)}}x+=Math.sin(lean*i*.5)*.29;y+=.285}g.add(mesh(cyl(.15,.27,.22,12),M('#8f5530'),0,.08,0));
  for(let i=0;i<8;i++){const l=mesh(frondGeo(),VC2,x,y+.02,0);l.rotation.y=i/8*TAU;l.scale.setScalar(1+(i%3)*.08);g.add(l)}
  for(let i=0;i<5;i++){const l=mesh(frondGeo(),VC2,x,y+.12,0);l.rotation.set(0,i/5*TAU+.4,.5);l.rotation.order='YXZ';l.scale.setScalar(.8);g.add(l)}
  for(let i=0;i<3;i++){const a=i/3*TAU;g.add(mesh(sph(.13,12,10),M('#8a5430'),x+Math.cos(a)*.17,y-.1,Math.sin(a)*.17))}}
 else{g.add(mesh(geo('stamm',()=>{const q=[[.6,-.04],[.5,.05],[.42,.16],[.365,.32],[.325,.6],[.29,1],[.26,1.4],[.25,1.8]];const g=new THREE.LatheGeometry(q.map(a=>new THREE.Vector2(a[0],a[1])),20),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),w=1+.09*Math.sin(a*5+1)*Math.exp(-y*3)+.025*Math.sin(a*7+y*3);p.setXYZ(i,x*w,y,z*w);const f=(.66+.34*sstep(0,.45,y))*(1-.3*sstep(1.2,1.75,y));c.push(f,f,f)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g}),barkM));for(let i=0;i<4;i++){const a=i/4*TAU+.4,rt=mesh(sph(.2,10,8),barkM,Math.cos(a)*.46,.06,Math.sin(a)*.46);rt.scale.set(1.5,.55,1);rt.rotation.y=-a;g.add(rt)}for(const [a,y,q] of[[.5,.95,.075],[2.7,1.28,.055],[4.4,.7,.06]]){const R=.335-.055*y,k=new THREE.Group();k.position.set(Math.sin(a)*R,y,Math.cos(a)*R);k.rotation.y=a;const t=mesh(tor(q,q*.34,TAU,6,14),barkM);t.scale.y=1.3;k.add(t);const m=mesh(sph(q*.86,10,6),barkD);m.scale.set(1,1.3,.3);k.add(m);g.add(k)}
  const b=CROWNB=[[0,2.4,0,1.25]];for(let i=0;i<8;i++){const a=i/8*TAU+.2;b.push([Math.cos(a)*1.2,2.02+(i%2)*.22,Math.sin(a)*1.2,.66])}for(let i=0;i<6;i++){const a=i/6*TAU+.6;b.push([Math.cos(a)*.78,2.92+(i%2)*.15,Math.sin(a)*.78,.62])}b.push([.1,3.42,0,.6]);
  g.add(kind==='oak'?crown(b,'#37662a','#6d9a34','#b7bd45',22,15,190,.21):crown(b,'#2f6a2c','#62962f','#aebf40',22,15,190,.21))}}
function mkTree(kind){const g=new THREE.Group(),top=baked('tree'+(kind==='pear'?'apple':kind),q=>treeTop(kind,q));g.add(top);if(kind==='pine')top.traverse(o=>{if(o.isMesh)o.geometry.fein=true});// Nadelzweige: nur behutsam vereinfachen
 const fr=[];
 // Genau drei Früchte: Jede hängt mit ihrem Stiel an einem Zweig, der aus dem Laub ragt. Beim Schütteln fallen immer 6 (dropItem)
 if(kind==='apple'||kind==='pear'){const f=baked('fr'+kind,q=>{const B=CROWNB;[[.3,2.5,1.62],[1.75,2.62,1.5],[-1.35,2.4,1.55]].forEach(([a,y0,gr],i)=>{const sx=Math.sin(a),cx=Math.cos(a);let D=0;
  // äußerster Rand des Laubs in dieser Richtung, auf der ganzen Höhe der Frucht
  for(let y=y0-.75;y<=y0+.05;y+=.1)for(const w of[-.22,0,.22])for(const [x,Y,z,r,sy] of B){const e=1-((y-Y)/(r*(sy||.9)))**2;if(e<=0)continue;const R2=r*r*e,l=x*sx+z*cx,t=x*cx-z*sx-w,d=R2-t*t;if(d>0)D=Math.max(D,l+Math.sqrt(d))}
  const E=D+.16,P=(l,y,t=0)=>V3(sx*l+cx*t,y,cx*l-sx*t);
  q.add(mesh(strand('zweig'+kind+i,[P(D-.7,y0-.12),P(D-.3,y0+.06,.03),P(E-.12,y0+.07),P(E+.05,y0-.02,-.02)],u=>.034-.017*u,{n:8,seg:7}),barkM));
  const h=new THREE.Group(),o=mkFruitRaw(kind);o.position.set(kind==='apple'?-.028:-.024,kind==='apple'?-.345:-.48,-.006);h.add(o);h.scale.setScalar(gr);h.position.copy(P(E,y0+.03));h.rotation.set(0,a+i*1.9,.07-.07*i);q.add(h);
  // Blätter am Zweig
  for(const [l,t,r,m] of[[-.02,.02,.9,2.1],[-.14,-.03,-1,2.3],[-.22,.03,1.5,1.9],[.03,0,.05,1.7]]){const b=mesh(obstBlatt(),VC2);b.position.copy(P(E+l,y0+.06,t));b.rotation.order='YXZ';b.rotation.set(0,a-PI/2+r,-.18);b.scale.setScalar(m);q.add(b)}})});top.add(f);fr.push(f)}
 g.userData={top,fr};return g}
function rockGeo(low){return geo('rock2'+(low?'l':''),()=>{const a=C('#5f4a3c'),b=C('#947762'),d=C('#bfa184'),k=new THREE.Color(),g=low?new THREE.SphereGeometry(.7,14,8,0,TAU,0,PI*.8):new THREE.SphereGeometry(.7,18,13),p=g.attributes.position,cc=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=1+.13*Math.sin(x*5.1+y*2.3)+.1*Math.cos(z*5.4-x*1.7)+.07*Math.sin(y*10+x*4);p.setXYZ(i,x*q,y*q,z*q);const t=clamp(y/1.2+.5+.12*Math.sin(x*8+z*6),0,1);t<.5?k.copy(a).lerp(b,t*2):k.copy(b).lerp(d,t*2-1);cc.push(k.r,k.g,k.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));g.computeVertexNormals();return g})}
const ROCKM=new THREE.MeshStandardMaterial({vertexColors:true,map:tex('rock'),roughness:.92});
const ROCKH=new THREE.MeshStandardMaterial({vertexColors:true,map:tex('stein'),roughness:.9});
// Weicher Kontaktschatten: der Boden wird rund um alles, was auf ihm steht, dunkler
function bodenAO(){const {g,col,N,SZ}=BODEN,A=g.attributes.color,a=A.array,f=new Float32Array(A.count).fill(1),W1=N+1,cs=SZ/N;
 const fleck=(x,z,r,w,k)=>{const R=r+w,i0=Math.max(0,Math.floor((x-R+SZ/2)/cs)),i1=Math.min(N,Math.ceil((x+R+SZ/2)/cs)),j0=Math.max(0,Math.floor((z-R+SZ/2)/cs)),j1=Math.min(N,Math.ceil((z+R+SZ/2)/cs));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(i*cs-SZ/2-x,j*cs-SZ/2-z);if(d<R){const q=j*W1+i,e=1-k*(1-sstep(r*.7,R,d));if(e<f[q])f[q]=e}}};
 for(const t of W.trees)t.kind==='pine'?fleck(t.x,t.z,.5,1.2,.42):fleck(t.x,t.z,.45,t.kind==='palm'?.6:1.3,.42);for(const q of W.stumpf)fleck(q.x,q.z,.4,.45,.4);for(const q of W.rocks)fleck(q.x,q.z,.55,.55,.45);for(const q of W.busch||[])fleck(q.x,q.z,.42,.5,.42);
 const haus=(X,Z,w,d,q,k)=>{for(let j=0;j<=N;j++){const z=j*cs-SZ/2-Z;if(Math.abs(z)>w+d+1)continue;for(let i=0;i<=N;i++){const x=i*cs-SZ/2-X;if(Math.abs(x)>w+d+1)continue;const u=Math.max(0,Math.abs(x*Math.cos(q)-z*Math.sin(q))-w),v=Math.max(0,Math.abs(x*Math.sin(q)+z*Math.cos(q))-d),e=1-k*(1-sstep(0,.85,Math.hypot(u,v))),n=j*W1+i;if(e<f[n])f[n]=e}}};
 for(const [k,q] of[['house',.16],['salon',.14],['mira',.16],['bruno',-.16],['pip',-.12],['dawson',DAWA],['cole',COLA]])if(k==='house'?S.built.house:k==='salon'?S.built.shop:S.villagers.includes(k))haus(...POS[k],1.65,1.6,q,.45);else if(k==='house')fleck(...POS.house,1.65,.8,.4);if(S.built.shop)haus(...POS.shop,1.4,1,0,.42);fleck(...POS.holmTent,2.2,.8,.4);if(S.villagers.includes('mira'))haus(...POS.flor,1.3,.95,0,.42);fleck(LH[0],LH[1],1.7,1,.42);for(let a=0;a<TAU;a+=.1){const R=platR(a)+.3;fleck(PLAT.x+Math.cos(a)*R,PLAT.z+Math.sin(a)*R,.2,.6,.36)}for(let q=0;q<3.8;q+=.3)for(const l of[-1.5,1.5])fleck(...aufP(q,l),.1,.5,.34);
 for(let i=0;i<f.length;i++){const e=f[i];a[i*3]=col[i*3]*e;a[i*3+1]=col[i*3+1]*(e+(1-e)*.12);a[i*3+2]=col[i*3+2]*(e+(1-e)*.1)}A.needsUpdate=true}
// Runder, weicher Schatten unter Figuren und Tieren
const FUSSM=new THREE.MeshStandardMaterial({map:canvasTex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(255,255,255,${Math.pow(1-i*i/64,2).toFixed(3)})`);x.fillStyle=g;x.fillRect(0,0,64,64)}),color:0x0a0603,roughness:1,transparent:true,opacity:.46,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function fuss(o,r,l=r){const m=new THREE.Mesh(geo('fuss',()=>new THREE.PlaneGeometry(2,2).rotateX(-PI/2)),FUSSM);m.receiveShadow=true;m.scale.set(r,1,l);m.position.y=.03;m.renderOrder=1;m.userData.live=1;o.add(m);return o}
// ---------- Hauptplatz: einzeln geformte Natursteine und Brunnen ----------
// Ein Stein: Vieleck pts [x,z] mit gerundeten Ecken, runder Kante und leicht unebener Oberseite
function steinIn(D,pts,y0,y1,f,r,bev=.035){if(pts.reduce((s,a,i)=>{const b=pts[(i+1)%pts.length];return s+a[0]*b[1]-b[0]*a[1]},0)<0)pts=pts.slice().reverse();for(let n=0;n<2;n++){const q=[];pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.min(.3,.07/(l||1));q.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],[b[0]-(b[0]-a[0])*k,b[1]-(b[1]-a[1])*k])});pts=q}
 const N=pts.length,cx=pts.reduce((s,a)=>s+a[0],0)/N,cz=pts.reduce((s,a)=>s+a[1],0)/N,ou=r()*3,ov=r()*3,c0=C(f),k=new THREE.Color(),tx=(r()-.5)*.02,tz=(r()-.5)*.02;
 const per=[0];pts.forEach((a,i)=>{const b=pts[(i+1)%N];per.push(per[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))});
 // Seiten: Textur läuft außen herum, Oberseite: von oben gesehen; an der Naht teilen sich beide dieselbe Normale
 const R=(q,y,h,un,sei)=>{const s=D.p.length/3;for(let i=0;i<N+(sei?1:0);i++){const a=pts[i%N],dx=a[0]-cx,dz=a[1]-cz,l=Math.hypot(dx,dz)||1,m=Math.max(.15,1-q/l),x=cx+dx*m,z=cz+dz*m,w=un*(.006*Math.sin(x*9+ou*5)+.005*Math.sin(z*11+ov*7)+dx*tx+dz*tz);D.p.push(x,y+w,z);sei?D.u.push(per[i]*.7+ou,y*.7+ov):D.u.push(x*.7+ou,z*.7+ov);k.copy(c0).multiplyScalar(h+.07*Math.sin(x*6+ou*9)*Math.sin(z*7+ov*4));D.c.push(k.r,k.g,k.b)}if(sei)D.w.push([s,s+N]);return s};
 const V=(a,b,n)=>{for(let i=0;i<n;i++){const j=n===N&&b>=o0?(i+1)%N:i+1;D.i.push(a+i,b+i,a+j,a+j,b+i,b+j)}};
 const s0=R(0,y0,.5,0,1),s1=R(0,y1-bev,.72,0,1),s2=R(bev*.35,y1-bev*.3,.92,1,1),o0=R(bev*.35,y1-bev*.3,.92,1,0),o1=R(bev*1.15,y1,1.03,1,0);V(s0,s1,N);V(s1,s2,N);V(o0,o1,N);for(let i=0;i<N;i++)D.w.push([s2+i,o0+i]);
 const m=D.p.length/3;D.p.push(cx,y1+.006,cz);D.u.push(cx*.7+ou,cz*.7+ov);k.copy(c0).multiplyScalar(1.06);D.c.push(k.r,k.g,k.b);for(let i=0;i<N;i++)D.i.push(o1+i,m,o1+(i+1)%N)}
const steinNeu=()=>({p:[],u:[],c:[],i:[],w:[]});
function steinGeo(D){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(D.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(D.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(D.c,3));g.setIndex(D.i);g.computeVertexNormals();const n=g.attributes.normal,a=V3(0,0,0),b=V3(0,0,0);for(const [i,j] of D.w){a.fromBufferAttribute(n,i).add(b.fromBufferAttribute(n,j)).normalize();n.setXYZ(i,a.x,a.y,a.z);n.setXYZ(j,a.x,a.y,a.z)}return g}
const trittGeo=(q,c='#ffffff')=>geo('tritt'+q+c,()=>{const r=mulberry(70+q*7),D=steinNeu(),n=6+q%2,P=[];for(let i=0;i<n;i++){const a=(i+(r()-.5)*.5)/n*TAU,R=.35*(.88+r()*.26);P.push([Math.cos(a)*R*1.08,Math.sin(a)*R*.95])}steinIn(D,P,-.05,.045,c,r,.03);return steinGeo(D)});
// Bogenstein eines Rings: Radius r0 bis r1, Winkel a0 bis a1
const bogen=(r0,r1,a0,a1)=>{const o=[],n=Math.max(1,Math.ceil((a1-a0)*r1/.22));for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);o.push([Math.sin(a)*r1,Math.cos(a)*r1])}for(let i=n;i>=0;i--){const a=lerp(a0,a1,i/n);o.push([Math.sin(a)*r0,Math.cos(a)*r0])}return o};
const ring=(D,r0,r1,y0,y1,n,off,cs,r,fuge=.016,bev=.03,X=0,Z=0,ok)=>{let a=off;const w=[];let s=0;for(let i=0;i<n;i++){const q=.82+r()*.36;w.push(q);s+=q}for(const q of w){const b=a+q/s*TAU;const B=bogen(r0,r1,a+fuge/r1,b-fuge/r1).map(q=>[q[0]+X,q[1]+Z]);if(!ok||B.every(ok))steinIn(D,B,y0,y1+(r()-.5)*.008,pick(cs,r),r,bev);a=b}};
const BRUNNEN={x:0,z:-.25,r:1.22};
const STEINF=['#d8bd96','#c8a982','#e2cda8','#b99a78','#cfb8a0','#bfae98','#dcc4a4','#c4a58c'];
{const r=mulberry(41),D=steinNeu(),RI=1.3,RA=PR-.32,pts=[],bz=BRUNNEN.z+1.5,zz=POS.holmTent[1]+1.5,RZ0=2.62,RZ1=2.86;let tr=0;// rund ums Zelt bleibt Erde frei: dort stecken Heringe und Steine
 while(tr++<9000){const a=r()*TAU,q=Math.sqrt(r())*RA,x=Math.cos(a)*q,z=Math.sin(a)*q;if(Math.hypot(x,z-bz)<RI-.1||Math.hypot(x,z-zz)<RZ1+.12||pts.some(p=>Math.hypot(p[0]-x,p[1]-z)<.5))continue;pts.push([x,z])}
 for(let i=0;i<14;i++){const a=i/14*TAU;pts.push([Math.cos(a)*(RI-.32),bz+Math.sin(a)*(RI-.32),1])}for(let i=0;i<62;i++){const a=i/62*TAU;pts.push([Math.cos(a)*(RA+.27),Math.sin(a)*(RA+.27),1])}
 const cut=(P,nx,nz,d)=>{const o=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],u=a[0]*nx+a[1]*nz-d,v=b[0]*nx+b[1]*nz-d;if(u<=0)o.push(a);if(u<0&&v>0||u>0&&v<0){const k=u/(u-v);o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])}});return o};
 for(const p of pts){if(p[2])continue;let P=[];for(let i=0;i<12;i++){const a=-i/12*TAU;P.push([p[0]+Math.cos(a)*.75,p[1]+Math.sin(a)*.75])}
  for(const q of pts){if(q===p)continue;const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);if(l>1.5)continue;P=cut(P,dx/l,dz/l,(p[0]+q[0])/2*dx/l+(p[1]+q[1])/2*dz/l-.022);if(P.length<3)break}
  const l0=Math.hypot(p[0],p[1]);if(P.length>2)P=cut(P,p[0]/l0,p[1]/l0,RA-.02);{const dz=zz-p[1],l=Math.hypot(p[0],dz),nx=-p[0]/l,nz=dz/l;if(l<4.4&&P.length>2)P=cut(P,nx,nz,nz*zz-RZ1-.022)}P=P.filter((a,i)=>{const b=P[(i+1)%P.length];return Math.hypot(a[0]-b[0],a[1]-b[1])>.03});if(P.length>2)steinIn(D,P,-.05,(r()-.5)*.01,pick(STEINF,r),r)}
 ring(D,RA+.01,PR,-.05,.012,46,0,['#b99a78','#a98c70','#c4a586'],r,.016,.03,0,0,q=>Math.hypot(q[0],q[1]-zz)>RZ1+.01);
 ring(D,RZ0,RZ1,-.05,.012,27,.1,['#b99a78','#a98c70','#c4a586'],r,.016,.03,0,zz,q=>Math.hypot(q[0],q[1])<PR);
 const pl=mesh(steinGeo(D),ROCKH,0,PLATZ,-1.5,false);pl.geometry.lod=null;/* immer dieselbe Fassung: kein Umschalten mitten im Bild */scene.add(pl);
 // Fugen: Sand, Erde und etwas Moos. Läuft außen weich und unregelmäßig in Weg und Wiese aus, ohne sichtbaren Rand
 const RB=PR+.75,tx=canvasTex(1024,1024,(x,w)=>{x.fillStyle='#8a7347';x.fillRect(0,0,w,w);const r=mulberry(9),h=w/2,e=w/2/RB;for(let i=0;i<260;i++){const a=r()*w,b=r()*w,q=16+r()*44,g=x.createRadialGradient(a,b,0,a,b,q);g.addColorStop(0,r()<.6?'rgba(98,122,48,.6)':'rgba(150,124,78,.5)');g.addColorStop(1,'rgba(98,122,48,0)');x.fillStyle=g;x.fillRect(a-q,b-q,q*2,q*2)}for(let i=0;i<30000;i++){x.fillStyle=pick(['rgba(60,46,28,.16)','rgba(214,190,140,.18)','rgba(120,150,60,.2)','rgba(88,108,40,.18)'],r);x.fillRect(r()*w,r()*w,1+r()*2,1+r()*2)}
  x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(h,h,(PR-.75)*e,h,h,(RB-.08)*e);for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(0,0,0,${1-smooth3(0,1,i/8)})`);x.fillStyle=g;x.fillRect(0,0,w,w);
  x.globalCompositeOperation='destination-out';for(let i=0;i<420;i++){const a=r()*TAU,d=(PR+.05+r()*.7)*e,q=5+r()*22,X=h+Math.cos(a)*d,Y=h+Math.sin(a)*d,k=x.createRadialGradient(X,Y,0,X,Y,q);k.addColorStop(0,'rgba(0,0,0,.4)');k.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=k;x.fillRect(X-q,Y-q,q*2,q*2)}});
 const bo=mesh(new THREE.RingGeometry(0,RB,72,14).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:tx,roughness:1,transparent:true,depthWrite:false}),0,PLATZ-.032,-1.5,false);bo.renderOrder=-1;scene.add(bo)}
// Brunnen: gemauertes Becken, Säule mit Schale, fließendes Wasser und Tropfen
{const g=new THREE.Group(),r=mulberry(12),D=steinNeu(),cs=['#d9c3a0','#c9ae8a','#e4d2b2','#bda384'];g.position.set(0,PLATZ,BRUNNEN.z);scene.add(g);
 ring(D,.98,1.28,-.04,.07,16,.1,['#b99a78','#a98c70','#c4a586'],r);ring(D,.94,1.17,.06,.235,15,0,cs,r,.01);ring(D,.94,1.17,.232,.4,15,.21,cs,r,.01);ring(D,.9,1.24,.395,.49,13,.1,['#e6d6b8','#dcc8a4','#efe0c4'],r,.008,.04);
 {const q=mesh(steinGeo(D),ROCKH);q.geometry.lod=null;g.add(q)}
 const dreh=(pts,n,f)=>{const q=new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(a[0],a[1])),n),u=q.attributes.uv,c=[],k=C(f);for(let i=0;i<u.count;i++){const j=i%pts.length,s=.86+.2*clamp(pts[j][1]/1.2,0,1);u.setXY(i,u.getX(i)*2,pts[j][1]*.9+pts[j][0]*.6);c.push(k.r*s,k.g*s,k.b*s)}q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return q};
 const sf='#e0cda9';g.add(mesh(dreh([[.9,.1],[0,.1]],40,'#5f8f86'),ROCKH,0,0,0,false));
 g.add(mesh(dreh([[.3,.1],[.3,.24],[.27,.3],[.19,.34],[.15,.42],[.13,.56],[.135,.68],[.17,.76],[.2,.8],[.17,.83],[.26,.86],[.4,.91],[.5,.985],[.545,1.05],[.555,1.085],[.54,1.105],[.51,1.1],[.49,1.07],[.44,1.02],[.3,.975],[.12,.97],[.085,1.02],[.07,1.12],[.09,1.18],[.12,1.215],[.115,1.25],[.07,1.27],[.05,1.3],[0,1.31]],36,sf),ROCKH));g.children[g.children.length-1].geometry.lod=null;
 const wt=canvasTex(256,256,(x,w)=>{x.fillStyle='#63c3b8';x.fillRect(0,0,w,w);const q=mulberry(3);for(let i=0;i<90;i++){const a=q()*w,b=q()*w,l=16+q()*30,h=q()<.62;for(const ox of[-w,0,w])for(const oy of[-w,0,w]){const g=x.createRadialGradient(a+ox,b+oy,l*.55,a+ox,b+oy,l),c=h?'225,252,246':'38,132,138';g.addColorStop(0,`rgba(${c},0)`);g.addColorStop(.6,`rgba(${c},${h?.3:.2})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(a+ox-l,b+oy-l,l*2,l*2)}}},[1,1]),wm=new THREE.MeshStandardMaterial({map:wt,roughness:.12,metalness:.05,transparent:true,opacity:.88});
 // Oberfläche: Wellen laufen in der Schale nach außen zum Rand, im Becken vom Auftreffring weg
 const fl=(R0,R,y,r0,n)=>{const q=gridGeo(10,48,(u,v)=>{const a=-v*TAU,s=lerp(R0,R,u);return[Math.sin(a)*s,0,Math.cos(a)*s]}),U=q.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)/3*n,Math.abs(lerp(R0,R,U.getY(i))-r0)*1.3);g.add(mesh(q,wm,0,y,0,false))};fl(.1,.95,.36,.69,4);fl(.02,.51,1.062,0,3);
 // Wasserschleier: fällt rundum vom Schalenrand, in Strähnen aufgelöst
 const ft=canvasTex(256,128,(x,w,h)=>{x.clearRect(0,0,w,h);const q=mulberry(6);x.fillStyle='rgba(205,242,238,.2)';x.fillRect(0,0,w,h);/* weich auslaufende Strähnen: harte Enden würden beim Fallen aufblitzen */for(let i=0;i<64;i++){const a=q()*w,b=2+q()*4.5,c=q()<.5?'240,255,253':'170,228,224',k=.22+q()*.38,y0=q()*h,l=h*(.55+q()*.4);for(const o of[-h,0,h]){const v=x.createLinearGradient(0,y0+o,0,y0+o+l);v.addColorStop(0,`rgba(${c},0)`);v.addColorStop(.5,`rgba(${c},${k})`);v.addColorStop(1,`rgba(${c},0)`);x.fillStyle=v;x.fillRect(a,y0+o,b,l)}}},[3,1]),fm=new THREE.MeshStandardMaterial({map:ft,roughness:.2,transparent:true,opacity:.72,depthWrite:false,side:THREE.DoubleSide});
 const fv=[];for(let i=0;i<=8;i++){const u=i/8;fv.push(new THREE.Vector2(.553+.13*Math.pow(u,.6),1.09-.73*u*u-.004*u))}const fa=mesh(new THREE.LatheGeometry(fv,40),fm,0,0,0,false);fa.receiveShadow=false;fa.renderOrder=3;g.add(fa);
 // Wasserglocke: steigt aus der Düse und fällt im Bogen in die Schale (v = Flugzeit)
 {const gv=[];for(let i=0;i<=14;i++){const s=i/14*.43;gv.push(new THREE.Vector2(.028+.78*s,1.3+1.55*s-4.9*s*s))}const gl=mesh(new THREE.LatheGeometry(gv,28),fm,0,0,0,false);gl.receiveShadow=false;gl.renderOrder=3;g.add(gl)}
 // Tropfen: oben ein kleiner Sprudel, unten Spritzer am Auftreffring
 const N=110,pa=new Float32Array(N*3),pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pa,3));pg.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.6);
 const pt=new THREE.Points(pg,new THREE.PointsMaterial({size:.085,map:glowTex,color:C('#eafffb'),transparent:true,depthWrite:false,opacity:.9,fog:false}));pt.renderOrder=4;g.add(pt);
 const tr=[];for(let i=0;i<N;i++){const o=i<60;tr.push({o,a:r()*TAU,s:o?.3+r()*.42:.12+r()*.3,v:o?1.55+r()*.5:.55+r()*.6,q:r(),T:o?.62+r()*.08:.3+r()*.12})}
 BRUNNEN.upd=t=>{const L=dayV*.85+.15;pt.material.color.setRGB(.92*L,L,.99*L);if(Math.hypot(cam.position.x,cam.position.z-BRUNNEN.z)>45)return;/* abnehmender Versatz = Wasser läuft von oben nach unten und von innen nach außen */wt.offset.set(Math.sin(t*.21)*.02,1-t*.2%1);ft.offset.y=1-t*1.9%1;for(let i=0;i<N;i++){const d=tr[i],k=(t/d.T+d.q)%1,h=k*d.T,R=d.o?.02+d.s*h*1.1:.68+(d.s-.2)*h*1.6,a=d.a+Math.floor(t/d.T+d.q)*2.4;pa[i*3]=Math.sin(a)*R;pa[i*3+1]=Math.max(d.o?1.08:.37,(d.o?1.31:.37)+d.v*h-4.9*h*h);pa[i*3+2]=Math.cos(a)*R}pg.attributes.position.needsUpdate=true}}
const moss=(g,x,y,z,s)=>{const m=mesh(sph(1,12,8),LEAFV2,x,y,z);m.scale.set(s,s*.3,s*.85);g.add(m)};
const LEAFV2=new THREE.MeshStandardMaterial({color:C('#8fae3c'),map:leafTex,roughness:.9});
function mkRock(r){const g=baked('rock',q=>{const m=mesh(rockGeo(),ROCKM,0,.3,0);m.scale.set(1.15,.8,1);q.add(m);const n=mesh(rockGeo(),ROCKM,.62,.16,.4);n.scale.set(.42,.38,.42);n.rotation.y=2;q.add(n);const o=mesh(rockGeo(),ROCKM,-.62,.12,.42);o.scale.set(.3,.28,.3);q.add(o);moss(q,-.12,.8,-.05,.42);moss(q,.62,.4,.38,.17);moss(q,-.62,.3,.4,.12);for(let i=0;i<9;i++){const a=i*.7+.2,R=.92+(i%3)*.07,m=mesh(rockGeo(),ROCKM,Math.cos(a)*R,.03,Math.sin(a)*R*.86);m.scale.setScalar(.07+(i%4)*.025);m.rotation.y=i;q.add(m)}});g.children.forEach(c=>c.rotation.y=r*6);return g}
// ---------- Baumstümpfe, Samen, junge Pflanzen ----------
// Baumstumpf: Rinde, Schnittfläche mit Jahresringen, Bruchkante, Moos, Späne
function mkStumpf(kind){const pi=kind==='pine',pa=kind==='palm';return baked('stumpf'+(pi?'n':pa?'p':'l'),g=>{const H=pa?.36:pi?.34:.38,rad=y=>pa?.17+.1*Math.exp(-y*9):pi?.255-.07*y+.1*Math.exp(-y*9):.33+.27*Math.exp(-y*6.5),wob=(a,y)=>pa?1+.03*Math.sin(y*52):1+(.3+.14*Math.sin(a*2+2))*Math.pow(.5+.5*Math.sin(a*5+1+.6*Math.sin(a*2)),2)*Math.exp(-y*(pi?13:10))+.05*Math.sin(a*5+1)*Math.exp(-y*2)+.025*Math.sin(a*9+y*6),top=(x,z)=>H+x*.1-z*.05,hell=C('#f4d9a6'),ring=C(pa?'#c79a62':'#cf9a5c'),rand=C('#a06c3c');
 g.add(mesh(geo('stumpfr'+kind,()=>gridGeo(14,50,(u,v,k)=>{const a=v*-TAU,y=lerp(-.05,H,Math.pow(u,1.5)),r=rad(Math.max(0,y))*wob(a,y)*(u>.96?.985:1),x=Math.cos(a)*r,z=Math.sin(a)*r,f=.72+.3*u;k.setRGB(f,f,f);return[x,u===1?top(x,z):y+(top(x,z)-H)*u*u,z]})),barkM));
 g.add(mesh(geo('stumpfs'+kind,()=>gridGeo(20,36,(u,v,k)=>{const a=v*TAU,r=rad(H)*wob(-a,H)*u*.985,x=Math.cos(a)*r+(1-u)*.03,z=Math.sin(a)*r-(1-u)*.02,q=u/.91,ri=u<.88&&u>.08&&Math.min(Math.abs(Math.sin((a-.6)/2)),Math.abs(Math.sin((a-2.9)/2)),Math.abs(Math.sin((a-4.7)/2)))<.012/Math.max(.12,u)*.35;
  if(u>.91)k.copy(rand).multiplyScalar(.72);else if(pa){k.copy(hell).lerp(ring,.3+.5*Math.pow(Math.abs(Math.sin(a*11+u*31)*Math.sin(u*47)),2))}else k.copy(hell).lerp(ring,Math.pow(.5+.5*Math.cos((q*7.2+.14*Math.sin(a*2+1)+.05*Math.sin(a*5))*TAU),2)*.7).lerp(rand,smooth3(.9,1,q)*.6);if(ri)k.multiplyScalar(.6);
  return[x,top(x,z)+(u>.93?-.004:.004)+.004*Math.sin(a*6+u*20),z]})),M('#ffffff',{roughness:.85,side:THREE.DoubleSide}),0,0,0));
 // Bruchkante: Hier hing der Stamm bis zuletzt
 for(let i=0;i<9;i++){const e=(i-4)*.042,h=.05+.05*Math.abs(Math.sin(i*2.7)),R=rad(H)*.55,s=mesh(cone(.013,h,5),M(i%2?'#e2bd82':'#f0d3a0'),e*(pa?.7:1),top(e,-R)+h/2-.008,-R+Math.sin(i*1.9)*.02);s.rotation.set(-.1,i,Math.sin(i*3)*.16);g.add(s)}
 if(pa)for(let i=0;i<14;i++){const a=i/14*TAU;const f=mesh(cone(.02,.13,5),M('#c08a50'),Math.cos(a)*.21,.12+(i%3)*.08,Math.sin(a)*.21);f.rotation.set(Math.sin(a)*.3,0,-Math.cos(a)*.3);g.add(f)}
 moss(g,-rad(.2)*.78,.17,rad(.2)*.52,pi||pa?.075:.12);moss(g,rad(.1)*.84,.07,rad(.1)*.5,pi||pa?.06:.1);
 if(!pa)for(const [x,z,q,r] of[[-.42,.24,.95,.2],[-.5,.14,.65,-.25],[-.36,.34,.5,.1]]){const m=mesh(pilzGeo(),VC2,x*(pi?.85:1),0,z*(pi?.85:1));m.scale.setScalar(q);m.rotation.z=r;g.add(m)}
 const r=mulberry(9);for(let i=0;i<16;i++){const a=r()*TAU,d=.45+r()*.35,s=mesh(rbox(.055,.012,.026,.004),M(['#f0d3a0','#e2bd82','#c99a60'][i%3]),Math.cos(a)*d,.012,Math.sin(a)*d);s.rotation.set((r()-.5)*.5,r()*TAU,(r()-.5)*.6);g.add(s)}})}
const samenGeo=()=>geo('samen',()=>gridGeo(10,12,(u,v,k)=>{const a=v*TAU,r=Math.pow(Math.sin(PI*Math.pow(u,.8)),.8);k.setScalar(.78+.35*u+.08*Math.sin(a*6));return[Math.cos(a)*r*.5,(u-.5)*1.7,Math.sin(a)*r*.34]}));
function samenStreu(g,L,c,s){const m=M(c,{roughness:.5,side:THREE.DoubleSide});L.forEach(([x,z,r],i)=>{const o=mesh(samenGeo(),m,x,s*.34,z);o.scale.setScalar(s);o.rotation.set(PI/2,0,r+i,'YXZ');g.add(o)})}
// Samentüte aus Papier: gewölbt, oben umgefalzt, mit Etikett und aufgedrucktem Bild
const TUETE={};function mkTuete(g,o){const W=.46,H=.62,D=.075,form=(e,y,s)=>{const q=Math.pow(Math.max(0,1-Math.pow(Math.abs(e),3.2)),.6)*Math.pow(Math.max(0,Math.sin(PI*clamp(y/H*.94+.03,0,1))),.55);return s*(.006+D*q)};
 const et=TUETE[o.c]||(TUETE[o.c]=new THREE.MeshStandardMaterial({roughness:.78,map:canvasTex(256,344,(x,w,h)=>{x.fillStyle='#f1dfbc';x.fillRect(0,0,w,h);const r=mulberry(4);for(let i=0;i<900;i++){x.fillStyle=r()<.5?'rgba(150,110,60,.14)':'rgba(255,255,255,.35)';x.fillRect(r()*w,r()*h,1+r()*5,1)}
  x.fillStyle=o.c;x.fillRect(0,0,w,78);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(0,82,w,4);x.fillStyle=o.c;x.fillRect(0,h-40,w,40);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(0,h-47,w,4);x.fillStyle='#fffaf0';x.beginPath();x.ellipse(w/2,196,98,92,0,0,TAU);x.fill();x.strokeStyle=o.c;x.lineWidth=5;x.stroke();
  x.fillStyle='#fffaf0';x.font='800 38px "Baloo 2",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('SAMEN',w/2,47);x.font='700 19px "Baloo 2",sans-serif';x.fillText('Miras Garten',w/2,h-19)})}));
 for(const s of[1,-1])g.add(mesh(geo('tuete'+s,()=>{const q=gridGeo(18,14,(u,v)=>{const e=(v*2-1)*s,y=u*H,kn=.004*Math.sin(e*9+u*13)*Math.sin(PI*u);return[e*W/2*(1-.012*Math.sin(u*PI)),y,form(e,y,s)+kn*s]}),U=q.attributes.uv;for(let i=0;i<U.count;i++)U.setX(i,U.getX(i)/3);return q}),et,0,0,0));
 // umgefalzter Rand mit Klammer
 g.add(mesh(rbox(W*1.0,.075,.032,.01),T('#e6cf9f','weave'),0,H-.012,.004));g.add(mesh(rbox(.07,.012,.012,.004),M('#b9b2ac',{metalness:.3,roughness:.35}),0,H-.014,.026));
 const b=new THREE.Group();o.b(b);b.updateMatrixWorld(true);const B=new THREE.Box3().setFromObject(b),c=B.getCenter(V3(0,0,0)),z=B.getSize(V3(0,0,0)),k=.27/Math.max(z.x,z.y),h=new THREE.Group();b.position.sub(c);h.add(b);h.scale.set(k,k,k*.16);h.position.set(0,H*.43,D+.012);g.add(h)}
// Zwiebel mit Häutchen, Wurzelbart und grüner Spitze
function mkZwiebel(g,x,z,s,r){const q=new THREE.Group();q.position.set(x,0,z);q.scale.setScalar(s);q.rotation.set(r*.4,r*3,r);g.add(q);q.add(mesh(geo('zwiebel',()=>gridGeo(20,24,(u,v,k)=>{const a=v*TAU,R=.19*Math.pow(Math.sin(PI*Math.pow(u,.62)*.985),.85)*(1+.025*Math.sin(a*4+1)),y=.36*u;k.set('#9c5526').lerp(C('#5f2f18'),.5+.5*Math.sin(a*13+Math.sin(u*5)));k.lerp(C('#f0dcb0'),smooth3(.6,1,u)*.7*(.6+.4*Math.sin(a*7)));return[Math.cos(a)*R,y,Math.sin(a)*R]})),VC2,0,.02,0));
 q.add(mesh(cone(.028,.12,10),M('#9cc25a'),0,.4,0));for(let i=0;i<14;i++){const a=i*2.4,d=.02+(i%4)*.013,m=mesh(cyl(.0035,.002,.07,4),M('#e9d8b2'),Math.cos(a)*d*1.5,.0,Math.sin(a)*d*1.5,false);m.rotation.set(Math.sin(a)*1.1,0,-Math.cos(a)*1.1);q.add(m)}}
// Eichenblatt mit runden Lappen und Adern
const eichBlatt=()=>geo('eichblatt',()=>gridGeo(34,10,(u,v,k)=>{const e=v*2-1,ae=Math.abs(e),q=u*5.2,la=.5+.5*Math.sin(q*TAU-.9),w=u<.1?.012:(.05+.15*Math.pow(Math.sin(PI*Math.pow((u-.1)/.9,.85)*.93+.05),.8))*(.55+.45*Math.pow(la,.6)),ad=Math.pow(.5+.5*Math.sin((u*5.2-ae*.34)*TAU-.9),12);k.set('#4d7a2a').lerp(C('#8fae42'),.25+.4*u+.2*ae);if(ae<.12)k.lerp(C('#d8dc8c'),.65);else k.lerp(C('#c2cf74'),ad*.5*(1-ae));return[e*w,.07*Math.sin(u*2.8)+ae*ae*w*.35-.012*ad*(1-ae),u*.62-ae*.02]}));
function mkEichel(g,x,z,s,ry,li){const q=new THREE.Group();q.position.set(x,.12*s,z);q.rotation.set(0,ry,li);q.scale.setScalar(s);g.add(q);q.add(mesh(geo('eichel',()=>gridGeo(30,30,(u,v,k)=>{const a=v*TAU,sp=smooth3(.93,1,u),R=u<.93?.112*Math.pow(Math.cos(Math.pow(u/.93,2.1)*PI/2*.93),.62):lerp(.0265,.004,Math.pow(sp,.5)),y=.02+.3*Math.min(u,.93)/.93+(u>.93?.035*(u-.93)/.07:0),st=.5+.5*Math.sin(a*17+Math.sin(u*5+a*2));k.set('#7c4a1d').lerp(C('#4a240e'),smooth3(.25,.95,u)*.75);k.lerp(C('#9a6a2c'),smooth3(.4,.12,u)*.7).multiplyScalar(.93+.1*st);if(u>.93)k.set('#2e1709');return[Math.cos(a)*R,y,Math.sin(a)*R]})),MC.eichel||(MC.eichel=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.24,side:THREE.DoubleSide})),0,0,0));
 // Hütchen: feine, dachziegelartig liegende Schuppen, eingerollter Rand
 const h=new THREE.Group();q.add(h);h.add(mesh(geo('eichhut',()=>gridGeo(14,28,(u,v,k)=>{const a=v*TAU,t=u*PI/2;k.set('#4a3018');return[Math.cos(a)*.121*Math.sin(t),-.082*Math.cos(t)+.055*u*u,Math.sin(a)*.121*Math.sin(t)]})),VC2));const ri=mesh(tor(.119,.0095,TAU,8,30),M('#7a5732'),0,.055,0,false);ri.rotation.x=PI/2;h.add(ri);
 const F=['#8a6840','#79592f','#9a7a50'];for(let j=0;j<8;j++){const t=(1-j/8.6)*PI/2,R=.121*Math.sin(t),y=-.082*Math.cos(t)+.055*Math.pow(1-j/8.6,2)-.004,n=Math.max(5,Math.round(R*195));for(let i=0;i<n;i++){const a=(i+j*.5)/n*TAU,m=mesh(sph(.0135,5,4),M(F[(i*2+j)%3]),Math.cos(a)*R,y,Math.sin(a)*R,false);m.scale.set(.95,1.25,.55);m.rotation.set(-(1-Math.sin(t))*1.2,PI/2-a,0,'YXZ');h.add(m)}}
 h.add(mesh(strand('eichst',[V3(0,-.075,0),V3(.004,-.12,0),V3(.035,-.18,.01),V3(.05,-.205,.012)],u=>.0095+.006*Math.pow(1-u,4)+.004*Math.pow(u,6),{n:10,seg:8}),M('#5e4224')))}
function mkZapfen(g){const n=88,q=new THREE.Group();q.position.set(0,.16,0);q.rotation.set(0,.5,1.32);g.add(q);const L=.62;q.add(mesh(cyl(.05,.05,L*.8,10),M('#6b4526'),0,0,0));const sch=geo('zschuppe',()=>gridGeo(5,6,(u,v,k)=>{const e=v*2-1,w=.062*Math.pow(Math.sin(PI*Math.min(1,.2+u*.72)),.7);k.set('#4f2f18').lerp(C('#a06a38'),u*u);if(u>.85)k.lerp(C('#e6c48c'),.6);return[e*w,.028*u*u+.014*(1-e*e)*(u>.7?1.4:1),u*.115]}));
 for(let i=0;i<n;i++){const u=i/(n-1),y=(u-.5)*L,R=.105*Math.pow(Math.sin(PI*(.12+u*.84)),.8),a=i*2.39996,h=new THREE.Group();h.position.y=y;h.rotation.y=a;const m=mesh(sch,VC2,0,0,R*.62);m.rotation.x=-.5-.35*u;m.scale.setScalar(.55+R*4.6);h.add(m);q.add(h)}
 q.add(mesh(cyl(.016,.022,.09,8),barkM,0,-L/2-.03,0));for(let i=0;i<3;i++){const z=mesh(geo('nadelb',()=>gridGeo(2,3,(u,v,k)=>{k.set('#4f8038');const e=v*2-1;return[e*.006*(1-u),.02*Math.sin(u*3),u*.2]})),VC2,-.3+i*.07,.012,.2-i*.05,false);z.rotation.y=i*1.4+.4;g.add(z)}}
// Junges Palmblatt: gefältelt, an der Spitze tief geteilt
const palmBlatt=()=>geo('palmblatt',()=>gridGeo(20,16,(u,v,k)=>{const e=v*2-1,ae=Math.abs(e),t=u*(.62+.38*Math.pow(ae,.75)),w=.022+.12*Math.pow(Math.sin(PI*Math.min(.78,t*.8)),1.3),f=Math.abs(((ae*4)%1)-.5)*2;k.set('#4f8430').lerp(C('#9cc24a'),.2+.65*u).multiplyScalar(.82+.26*f);if(ae<.06)k.lerp(C('#dbe48e'),.55);k.lerp(C('#c7a850'),smooth3(.93,1,u)*.6);const X=.07*t+.34*t*t;return[e*w*(1+.5*smooth3(.5,1,u)*ae),.66*Math.sin(t*1.75)*.95+ae*w*.42+.011*f,X+.0*e]}));
function mkKokos(g){const L=new THREE.Group();L.position.set(0,.205,0);L.rotation.set(0,.35,0);g.add(L);
 // Faserhülle: eiförmig mit drei stumpfen Kanten, liegt auf der Seite
 const R=(x,a)=>.212*Math.pow(Math.max(0,1-Math.pow(Math.abs(x*1.02-.03),2.3)),.56)*(1+.055*Math.cos(a*3+.4)*(1-x*x*.4));
 L.add(mesh(geo('kokoshuelle',()=>gridGeo(44,72,(u,v,k)=>{const a=v*TAU,x=-Math.cos(u*PI),fa=Math.sin(a*46+Math.sin(x*4+a*5)*1.6)*(.6+.4*Math.sin(x*9+a*7)),fl=.5+.5*Math.sin(a*4+x*5+2*Math.sin(x*3+a*2)),r=R(x,a)*(1+.013*fa*(1-x*x));k.set('#77502b').lerp(C('#4c2f17'),.5-.4*fa*.7);k.lerp(C('#a17a47'),fl*.42);k.lerp(C('#352010'),smooth3(.86,1,Math.abs(x))*.65);return[x*.31,Math.cos(a)*r,Math.sin(a)*r]})),VC2));
 // lose Fasern
 const r=mulberry(23),FM=['#a9824e','#8a6236','#c19c66'];for(let i=0;i<54;i++){const x=(r()*1.7-.85),a=r()*TAU,q=R(x,a),l=.05+r()*.09,s=r()<.5?-1:1,A=[x*.31,Math.cos(a)*q,Math.sin(a)*q],m=mesh(geo('kfaser'+i%6,()=>{const b=.012+.006*(i%6);return strand('kfaserk'+i%6,[V3(0,0,0),V3(.35,b*6,0),V3(.7,b*9,.05),V3(1,b*(4+i%3*4),.12)],u=>.022*(1-u*.75),{n:7,seg:4})}),M(FM[i%3]),...A,false);m.scale.set(l*s,l*.8,l);m.rotation.x=a;L.add(m)}
 // Kelchblätter am Stielende
 for(let i=0;i<6;i++){const q=new THREE.Group();q.position.set(-.275,0,0);q.rotation.x=i/6*TAU;const m=mesh(geo('kkelch',()=>gridGeo(8,8,(u,v,k)=>{const e=v*2-1,w=.075*Math.pow(Math.sin(PI*(.1+u*.88)),.6);k.set('#6a4a28').lerp(C('#a98a56'),u*.6+(1-Math.abs(e))*.2);return[-.045+.1*u*u,.02+.115*u,e*w]})),VC2);q.add(m);L.add(q)}
 // Trieb: Blattscheiden, daraus vier gefältelte Blätter
 const T0=new THREE.Group();T0.position.set(.15,.15,.02);T0.rotation.z=-.1;L.add(T0);T0.add(mesh(strand('kscheide',[V3(0,-.03,0),V3(.004,.07,0),V3(.0,.17,0),V3(-.004,.25,0)],u=>.046-.022*u,{n:12,seg:14}),M('#a9b45a')));for(let i=0;i<3;i++){const m=mesh(geo('kscheid'+i,()=>gridGeo(10,12,(u,v,k)=>{const a=v*TAU*.8+i*2,q=.05-.012*i*.4-.018*u+.012*u*u*u;k.set('#8a5f34').lerp(C('#b9bd62'),smooth3(0,.7,u));return[Math.cos(a)*q,-.03+(.13+i*.05)*u*(1-.35*Math.pow(Math.abs(v*2-1),2)),Math.sin(a)*q]})),VC2);T0.add(m)}
 for(const [a,s,y] of[[.4,.86,.16],[3.3,.74,.13],[1.9,.95,.19],[5,.62,.12]]){const m=mesh(palmBlatt(),VC2,0,y,0);m.rotation.y=a;m.scale.set(s,s*.8,s);T0.add(m)}
 // Wurzeln
 for(let i=0;i<5;i++)L.add(mesh(strand('kwurz'+i,[V3(.17+i*.012,-.1,.05-i*.03),V3(.24+i*.01,-.16,.09-i*.045),V3(.27+.02*(i%2),-.197,.16-i*.08)],u=>.011*(1-u*.7),{n:8,seg:6}),M('#d9c08c')))}
const SAATC={s_apple:'#c8452f',s_pear:'#8fa83a',s_blume:'#e0708f',s_sonne:'#d9951f',s_lavendel:'#8a6fc0',s_tomate:'#c23a24',s_karotte:'#d9782a',s_salat:'#6f9f3f',s_weizen:'#c99a3c',s_erdbeere:'#d0506a',s_kuerbis:'#cf7a26'};
const SAATBILD={s_apple:b=>b.add(mkFruitRaw('apple',true)),s_pear:b=>b.add(mkFruitRaw('pear',true)),s_blume:b=>{[['#f58fa8',0,.04,1.5],['#fff6e6',.17,-.17,1.15],['#ffc94f',-.18,-.15,1.2]].forEach(([c,x,y,s],i)=>{const h=flowerHead(c,s);h.rotation.x=PI/2;h.position.set(x,y,-i*.05);b.add(h)})},s_sonne:b=>{const h=sonnenKopf();b.add(h)},s_lavendel:b=>{const h=mkLavendel();b.add(h)}};for(const k of['tomate','karotte','salat','weizen','erdbeere','kuerbis'])SAATBILD['s_'+k]=b=>b.add(GEM[k]());
function mkSaat(k){return baked('saat'+k,g=>{if(k==='s_oak'){mkEichel(g,-.13,.06,1.15,.4,1.2);mkEichel(g,.17,.1,1,2.4,1.35);mkEichel(g,.03,-.17,1.08,-1.1,.9);for(const [x,z,r,q] of[[.02,-.04,2.5,.78],[-.04,-.02,-2.5,.66]]){const l=mesh(eichBlatt(),VC2,x,.012,z);l.scale.setScalar(q);l.rotation.y=r;g.add(l)}return}
 if(k==='s_kartoffel'){for(const [i,x,y,z,r,s] of[[0,-.13,0,.06,.4,.95],[1,.16,0,.08,1.4,.85],[2,.02,0,-.15,-.5,.9]]){const m=mesh(kartGeo(i),VMA,x,y,z);m.rotation.y=r;m.scale.setScalar(s);g.add(m);for(let j=0;j<3;j++){const a=j*2.2+i,X=x+Math.cos(a)*.07,Z=z+Math.sin(a)*.045,Y=.185*s;g.add(mesh(strand('trieb'+i+j,[V3(X,Y-.02,Z),V3(X+.004,Y+.025,Z),V3(X+.015*Math.cos(a),Y+.06+.012*j,Z+.012)],u=>.0125*(1-u*.45),{n:7,seg:7}),M('#c9a2a8')));for(const q of[0,2.4]){const l=mesh(blattGeo(),VC2,X+.012*Math.cos(a),Y+.05+.012*j,Z+.01);l.rotation.y=a+q;l.scale.setScalar(.075);g.add(l)}}}return}
 if(k==='s_pine')return mkZapfen(g);if(k==='s_palm')return mkKokos(g);if(k==='s_tulpe'){mkZwiebel(g,-.16,.05,1,.18);mkZwiebel(g,.18,.09,.88,-.22);mkZwiebel(g,.02,-.17,.95,.08);return}
 const q=new THREE.Group();q.rotation.x=-.12;g.add(q);mkTuete(q,{c:SAATC[k],b:SAATBILD[k]});samenStreu(g,[[-.17,.2,0],[-.1,.25,1],[.02,.21,2.2],[.12,.26,.6],[.2,.19,1.7]],{s_sonne:'#4a4038',s_lavendel:'#5a4a3a',s_weizen:'#c08a34',s_kuerbis:'#e6d8a8',s_tomate:'#d8b878',s_erdbeere:'#b8863c'}[k]||'#6b3f20',{s_sonne:.075,s_kuerbis:.08,s_weizen:.055,s_lavendel:.035,s_erdbeere:.03,s_karotte:.034,s_salat:.036,s_tomate:.04}[k]||.052)})}
// Sonnenblume: Korb mit Röhrenblüten in Spiralen, zwei Kränze Zungenblätter
function sonnenKopf(){const h=new THREE.Group(),K=geo('sbkorb',()=>gridGeo(16,40,(u,v,k)=>{const a=v*TAU,r=.15*u;k.set('#3d2412');return[Math.cos(a)*r,Math.sin(a)*r,.045*(1-u*u)*(1+.8*smooth3(0,.4,u))]}));
 h.add(mesh(K,VC2,0,0,.02));for(let i=0;i<150;i++){const u=Math.sqrt((i+.5)/150),a=i*2.39996,o=mesh(sph(.0125,5,3),M(u<.5?(i%2?'#6b4520':'#7a5226'):u<.76?(i%2?'#54331a':'#6a4220'):(i%3?'#c58a2c':'#e0a93c')),Math.cos(a)*u*.15,Math.sin(a)*u*.15,.02+.045*(1-u*u)*(1+.8*smooth3(0,.4,u))+.002,false);o.scale.set(.8+u*.25,.8+u*.25,1.1);h.add(o)}const bl=geo('sbblatt',()=>gridGeo(10,4,(u,v,k)=>{const e=v*2-1,w=.036*Math.pow(Math.sin(PI*Math.min(1,.14+u*.86)),.75);k.set('#f2a416').lerp(C('#ffd83c'),.25+u*.75);if(Math.abs(e)<.3)k.multiplyScalar(.9);return[e*w,.13+u*.2,.012+.03*Math.sin(u*2.4)-.035*u*u-Math.abs(e)*w*.35]}));
 for(let j=0;j<2;j++)for(let i=0;i<17;i++){const q=new THREE.Group();q.rotation.z=(i+j*.5)/17*TAU;const m=mesh(bl,VC2,0,0,-j*.014);m.rotation.x=-.12+j*.2+.09*Math.sin(i*2.7);m.scale.setScalar(j?1:.92+.06*Math.sin(i*4));q.add(m);h.add(q)}
 for(let i=0;i<12;i++){const q=new THREE.Group();q.rotation.z=i/12*TAU;const m=mesh(cone(.035,.16,6),M('#6f9a33'),0,.13,-.035,false);m.scale.z=.3;q.add(m);h.add(q)}const r=mesh(sph(.12,16,8),M('#7fa63c'),0,0,-.03,false);r.scale.z=.4;h.add(r);return h}
function mkSonne(){return baked('sonne',g=>{const st=M('#7a9c38');g.add(mesh(strand('sbst',[V3(0,0,0),V3(.02,.5,-.01),V3(-.01,1,0),V3(0,1.24,.05)],u=>.026-.006*u,{n:12,seg:9}),st));const h=sonnenKopf();h.position.set(0,1.27,.09);h.rotation.x=-.22;g.add(h);for(const [y,a,s] of[[.28,.5,.62],[.45,3.4,.6],[.64,1.9,.52],[.82,5,.44],[.97,.2,.34]]){const l=mesh(blattGeo(),M('#ffffff',{side:THREE.DoubleSide}),0,y,0);l.rotation.y=a;l.scale.set(s*1.5,s*.6,s);g.add(l)}})}
function mkLavendel(){return baked('lavendel',g=>{const r=mulberry(12),gr=M('#8a9f62'),K=['#8468bd','#9d82d2','#6d529f'];for(let i=0;i<17;i++){const a=i*2.4,d=.02+.0045*i,n=.12+.42*(i/17),h=.5+r()*.16-(i/17)*.1,x=Math.cos(a)*d,z=Math.sin(a)*d,X=x+Math.cos(a)*n*h*.62,Z=z+Math.sin(a)*n*h*.62,B=V3(X,h,Z),A=V3(x,0,z),D=B.clone().sub(A).normalize();stab(g,[x,0,z],[X,h,Z],.006,gr,5);
  const e=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),D);for(let j=0;j<6;j++){const s=(1-Math.abs(j-2)*.13)*.95;for(let q=0;q<3;q++){const w=q/3*TAU+j*1.05,p=V3(Math.cos(w)*.017*s,j*.027-.03,Math.sin(w)*.017*s).applyQuaternion(e).add(B),o=mesh(sph(.0185,5,4),M(K[(i+j+q)%3]),p.x,p.y,p.z,false);o.scale.set(s,1.25*s,s);o.quaternion.copy(e);g.add(o)}}}
  for(let i=0;i<30;i++){const a=i*2.4+.5,l=mesh(geo('lavbl',()=>gridGeo(6,3,(u,v,k)=>{const e=v*2-1;k.set('#5f7f3f').lerp(C('#9ab46a'),u*.6+(Math.abs(e)<.4?.2:0));return[e*.014*Math.sin(PI*(.12+u*.88)),.24*Math.sin(u*1.7),.17*u*u+.02*u]})),VC2,Math.cos(a)*.03,0,Math.sin(a)*.03,false);l.rotation.y=PI/2-a;l.scale.setScalar(.7+(i%4)*.13);g.add(l)}})}
// Erdhügel mit Krumen
function erdhuegel(g,R=.34,h=.075){g.add(mesh(geo('erde'+R,()=>gridGeo(16,40,(u,v,k)=>{const a=v*-TAU,r=R*(1-u)*(1+.07*Math.sin(a*3+1)+.05*Math.sin(a*7)),X=Math.cos(a)*r,Z=Math.sin(a)*r,n=.5+.25*Math.sin(X*61+Z*23+2*Math.sin(Z*37))+.25*Math.sin(Z*71-X*31+2*Math.sin(X*43));k.set('#5b3a22').lerp(C('#39220f'),n);k.lerp(C('#6d4c2c'),(1-u)*(1-u)*.3);return[Math.cos(a)*r,-.012+h*Math.pow(Math.sin(u*PI/2),.9)*(1+.3*(n-.5)),Math.sin(a)*r]})),VC2));const r=mulberry(5);for(let i=0;i<(FEIN?30:15);i++){const a=r()*TAU,d=R*(.25+r()*.85),m=mesh(rockGeo(1),M(['#7a583a','#8a6848','#6b4c32'][i%3]),Math.cos(a)*d,h*(1-d/R)*.8+.008,Math.sin(a)*d,false);m.scale.setScalar(.014+r()*.026);m.rotation.y=i;g.add(m)}}
// Keimling: Hügel, Stängel, zwei Keimblätter und die ersten echten Blätter
function mkKeim(k){const it=ITEMS[k]||{},art=it.baum||it.blume||it.beet||k;return baked('keim'+art,g=>{erdhuegel(g);const bl=(y,a,s,b=1)=>{const l=mesh(blattGeo(),VC2,0,y,0);l.rotation.y=a;l.scale.set(s*b,s*.8,s);g.add(l)};
 if(art==='tulpe'){for(let i=0;i<3;i++){const l=mesh(cone(.04,.24-i*.05,10),M(i?'#7fae4a':'#a2c65c'),Math.sin(i*2.1)*.035*i,.15-i*.02,Math.cos(i*2.1)*.035*i);l.scale.z=.5;l.rotation.set(.12*i,i*2,.1*i);g.add(l)}return}
 if(art==='palm'){for(let i=0;i<4;i++)bl(.06,i*1.65,.36-i*.04,.55);return}
 g.add(mesh(strand('keimst'+art,[V3(0,.03,0),V3(.012,.14,.004),V3(0,.26,0)],u=>.013-.004*u,{n:7,seg:7}),M(it.baum?'#9a7a48':'#8db250')));
 if(art==='pine'){for(let j=0;j<4;j++){const t=mesh(tierGeo(.15-j*.03,.1,6),VC2,0,.19+j*.062,0);t.rotation.y=j;g.add(t)}return}
 bl(.13,.4,.17,1.6);bl(.13,.4+PI,.17,1.6);bl(.25,1.9,.23);bl(.25,1.9+PI,.21);bl(.26,.2,.12)})}
// Stützpfahl mit Kokosstrick für junge Bäume
function mkPfosten(){return baked('baumpfahl',g=>{erdhuegel(g,.42,.05);const w=woodM('#c08a52');g.add(mesh(cyl(.03,.034,.74,10),w,.2,.35,.1));g.add(mesh(cone(.031,.05,10),w,.2,.745,.1));const S=T('#dcb87c','weave',{side:THREE.DoubleSide});for(let i=0;i<2;i++)g.add(mesh(geo('strick'+i,()=>{const P=[];for(let j=0;j<16;j++){const a=j/16*TAU;P.push(V3(.1+Math.cos(a)*.145,Math.sin(a*2)*.006,.05+Math.sin(a)*.05+Math.cos(a)*.05))}return seilGeo(P,V3(0,1,0),.012,48,12,true)}),S,0,.46+i*.024,0,false))})}
function mkPflanze(p){return ITEMS[p.k].beet?mkBeet(ITEMS[p.k].beet):p.k==='s_tulpe'?mkTulip(p.c):p.k==='s_sonne'?mkSonne():p.k==='s_lavendel'?mkLavendel():mkFlower(p.c)}
// Vorschau beim Einpflanzen
const mkSetz=k=>{const g=new THREE.Group();g.add(mkKeim(k));g.scale.setScalar(1.5);return g};
// Gießkanne
function mkKanne(g,x,y,z,s,ry,c='#7fae9a'){const q=new THREE.Group();q.position.set(x,y,z);q.scale.setScalar(s);q.rotation.y=ry;g.add(q);const m=M(c,{roughness:.4,metalness:.15}),d=M('#5f8f7d',{roughness:.4});q.add(mesh(cyl(.13,.145,.24,24),m,0,.12,0));for(const h of[.012,.12,.235]){const t=mesh(tor(h>.2?.13:h>.1?.139:.146,.008,TAU,6,24),d,0,h,0,false);t.rotation.x=PI/2;q.add(t)}const t=mesh(sph(.128,20,8),m,0,.235,0);t.scale.y=.32;q.add(t);q.add(mesh(strand('kanne1',[V3(.12,.07,0),V3(.24,.15,0),V3(.36,.3,0)],u=>.032-.013*u,{n:10,seg:12}),m));const r=mesh(cyl(.055,.022,.06,16),m,.385,.335,0);r.rotation.z=-.9;q.add(r);q.add(mesh(strand('kanne2',[V3(-.1,.25,0),V3(-.16,.38,0),V3(.0,.43,0),V3(.08,.28,0)],()=>.013,{n:14,seg:8}),d));q.add(mesh(strand('kanne3',[V3(-.12,.22,0),V3(-.25,.19,0),V3(-.24,.07,0),V3(-.135,.04,0)],()=>.012,{n:12,seg:8}),d))}
// Tontopf mit Erde
function topf(g,x,y,z,s,c=TERRA){const q=new THREE.Group();q.position.set(x,y,z);q.scale.setScalar(s);g.add(q);q.add(mesh(cyl(.13,.095,.2,20),T(c,'clay'),0,.1,0));q.add(mesh(cyl(.148,.142,.05,20),T(c,'clay'),0,.2,0));q.add(mesh(cyl(.13,.13,.012,18),M('#5f3d22'),0,.224,0,false));return q}
// Miras Pflanzenladen: Marktstand mit Rankgitter, Topfpflanzen und Samentüten
function mkFlor(){const g=new THREE.Group(),w=M(WOOD),d=M(DWOOD),gr='#86b38a',PL=['#cf8a50','#bd7d49','#d79356'];
 for(let i=0;i<8;i++)g.add(mesh(rbox(.32,.08,2.24,.025),i%2?w:woodM(PL[i%3]),-1.155+i*.33,0,-.13));
 for(const x of[-1.2,1.2]){g.add(mesh(cyl(.06,.075,2.5,12),d,x,1.25,-1.06));g.add(mesh(cyl(.06,.075,2.25,12),d,x,1.12,.86));const b=mesh(rbox(.07,.07,2.02,.02),d,x,2.33,-.1);b.rotation.x=.125;g.add(b);for(const z of[-1.06,.86])for(let i=0;i<3;i++){const t=mesh(tor(.075,.011,TAU,5,14),M('#e8d3a4'),x,1.9+i*.022,z,false);t.rotation.x=PI/2;g.add(t)}}
 // Markise in Salbei und Creme mit Bogenrand
 for(let i=0;i<9;i++){const c=M(i%2?CREAM:gr),x=-1.32+i*.33,a=mesh(rbox(.328,.06,2.27,.022),c,x,2.475,-.06);a.rotation.x=.14;g.add(a);const s=mesh(cyl(.16,.16,.05,18),c,x,2.27,1.06);s.rotation.x=PI/2;g.add(s);const n=mesh(rbox(.33,.05,.055,.02),c,x,2.32,1.05);g.add(n)}
 // Rückwand: Rankgitter mit Kletterrosen
 g.add(mesh(rbox(2.36,.09,.08,.025),d,0,2.02,-1.1));g.add(mesh(rbox(2.36,.09,.08,.025),d,0,.62,-1.1));for(let i=-6;i<=6;i++)for(const s of[-1,1]){const x0=i*.31,L=[];for(let y=.62;y<=2.02;y+=.05){const x=x0+s*(y-1.32)*.75;if(Math.abs(x)<1.15)L.push([x,y])}if(L.length<4)continue;stab(g,[L[0][0],L[0][1],-1.11+s*.014],[L[L.length-1][0],L[L.length-1][1],-1.11+s*.014],.017,s>0?w:woodM('#c98a52'),6)}
 {const r=mulberry(33);for(const s of[-1,1]){const P=[V3(s*1.0,.0,-1.04),V3(s*.92,.7,-1.07),V3(s*1.0,1.3,-1.07),V3(s*.7,1.8,-1.05),V3(s*.2,2.02,-1.05)];g.add(mesh(strand('ranke'+s,P,u=>.02-.011*u,{n:26,seg:7}),M('#6d7a35')));const cu=new THREE.CatmullRomCurve3(P);for(let i=0;i<34;i++){const p=cu.getPoint(.1+.9*i/33),l=mesh(blattGeo(),VC2,p.x+(r()-.5)*.1,p.y+(r()-.5)*.08,p.z+.02,i%3===0);l.rotation.set(r()*.9-.2,(r()-.5)*2.6,0,'YXZ');l.scale.setScalar(.17+r()*.1);g.add(l);if(i%5===2){const h=flowerHead(i%2?'#f58fa8':'#fff6e6',.75);h.position.set(p.x+(r()-.5)*.14,p.y+(r()-.5)*.1,p.z+.06);h.rotation.x=1.3;g.add(h)}}}}
 // Tresen
 for(let i=0;i<8;i++)g.add(mesh(rbox(.275,.82,.08,.025),i%2?M('#f3e3c0'):M('#ecd8ae'),-.98+i*.28,.53,.8));g.add(mesh(rbox(2.24,.74,.4,.04),d,0,.5,.6));g.add(mesh(rbox(2.38,.085,.6,.035),w,0,.98,.65));for(const y of[.22,.84])g.add(mesh(rbox(2.26,.07,.03,.012),w,0,y,.845));for(let i=0;i<8;i++)for(const y of[.22,.84])nagel(g,-.98+i*.28,y,.862,'z',.012);
 // Samentüten im Ständer
 {const q=new THREE.Group();q.position.set(-.62,1.02,.69);g.add(q);for(const [z,y,L] of[[.12,0,['s_blume','s_sonne','s_apple']],[-.06,.13,['s_lavendel','s_pear','s_blume']]]){q.add(mesh(rbox(.86,.045,.13,.015),w,0,y+.02,z));q.add(mesh(rbox(.86,.07,.018,.007),d,0,y+.06,z+.065));if(y)for(const s of[-1,1])q.add(mesh(rbox(.04,.13,.12,.012),d,s*.38,y-.05,z));L.forEach((k,i)=>{const t=new THREE.Group();mkTuete(t,{c:SAATC[k],b:SAATBILD[k]});t.scale.setScalar(.5);t.position.set((i-1)*.27,y+.045,z-.005);t.rotation.x=-.16;q.add(t)})}}
 for(const [x,z,s,o] of[[.12,.76,.85,mkTulip('#f58fa8')],[.4,.68,.9,mkLavendel()],[.7,.76,.85,mkTulip('#ffc94f')]]){const t=topf(g,x,1.02,z,s*.95);o.scale.setScalar(o.scale.x*.62);o.position.y=.21;t.add(o)}
 // Etagere links, Eimer und Bäumchen rechts
 {const x=-1.52;for(const [y,z] of[[.18,1.42],[.42,1.16]]){g.add(mesh(rbox(.72,.05,.27,.02),w,x,y,z));for(const s of[-1,1])g.add(mesh(rbox(.05,y,.22,.015),d,x+s*.3,y/2,z))}
  [[-.21,.2,1.42,mkFlower('#fff6e6'),.75],[.18,.2,1.42,mkTulip('#f4705c'),.42],[-.2,.44,1.16,mkLavendel(),.7],[.18,.44,1.16,mkFlower('#e77aa0'),.75]].forEach(([a,y,z,o,s],i)=>{const t=topf(g,x+a,y,z,.82,i%2?'#e8cfa0':TERRA);o.scale.setScalar(o.scale.x*s);o.position.y=.21;t.add(o)})}
 {const e=new THREE.Group();e.position.set(1.36,0,1.42);g.add(e);const z=M('#b8c4c0',{metalness:.3,roughness:.4});e.add(mesh(cyl(.19,.14,.34,24),z,0,.17,0));for(const [h,r] of[[.09,.158],[.25,.18],[.34,.192]]){const t=mesh(tor(r,.009,TAU,6,24),z,0,h,0,false);t.rotation.x=PI/2;e.add(t)}for(const [x,zz,s,r] of[[-.07,.02,.62,.35],[.08,-.03,.7,-.3],[.0,.09,.55,.02]]){const o=mkSonne();o.scale.setScalar(s);o.position.set(x,.12,zz);o.rotation.set(0,r,-x*1.6);e.add(o)}}
 {const t=topf(g,1.72,0,1.06,1.25,'#c9653a');t.add(mesh(strand('flst',[V3(0,.2,0),V3(.012,.45,0),V3(0,.75,0)],u=>.026-.006*u,{n:8,seg:8}),barkM));const k=mkBush(1,'#fff6e6');k.scale.setScalar(.52);k.position.y=.62;t.add(k)}
 mkKanne(g,-.98,.0,1.35,1.05,.5);{const s=mkTool('spade');s.position.set(1.17,.9,1.0);s.rotation.set(PI-.13,.5,.08);g.add(s)}
 const sg=woodSign('Miras Pflanzen',2.86,.8,104,768,214);sg.position.set(0,2.92,1.0);sg.rotation.x=-.16;g.add(sg);for(const s of[-1,1]){const q=mesh(cyl(.035,.04,.7,10),d,s*1.12,2.62,.84);g.add(q);blooms(g,s*1.36,2.5,1.06,.2,2)}hakenLampe(g,-1.2,1.47,1.11,.8,.91);hakenLampe(g,1.2,1.47,1.11,.8,.91);return bake(g)}
// ---------- Gemüse, Beete, Gerichte und Küche ----------
const VGL=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,side:THREE.DoubleSide}),VMA=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,side:THREE.DoubleSide});
// FEIN: volle Auflösung für Einzelstücke, im Beet genügt weniger
let FEIN=1;const dt=(n,m)=>FEIN?n:m;
// Drehkörper: P = [[Radius, Höhe, Farbe], …], f verformt Radius und Farbe
const dreh=(key,P,nv,f,nu=24)=>geo('dreh'+key+FEIN,()=>{const cu=new THREE.CatmullRomCurve3(P.map(q=>V3(q[0],q[1],0)),false,'centripetal'),F=P.map(q=>C(q[2]));return gridGeo(dt(nu,Math.round(nu*.5)),dt(nv,Math.round(nv*.5)),(u,v,k)=>{const a=-v*TAU,q=cu.getPoint(u),t=u*(P.length-1),i=Math.min(P.length-2,Math.floor(t));k.copy(F[i]).lerp(F[i+1],t-i);let r=Math.max(0,q.x),y=q.y;if(f){const w=f(u,a,r,y,k);if(w){r=w[0];y=w[1]}}return[Math.cos(a)*r,y,Math.sin(a)*r]})});
// Spitzes Kelchblatt nach +z
const kelchGeo=()=>geo('kelchb',()=>gridGeo(8,4,(u,v,k)=>{const e=v*2-1,w=.019*Math.pow(1-u,.6)*(.75+.6*Math.sin(u*PI));k.set('#4c8030').lerp(C('#8fb84a'),u*.7+(1-Math.abs(e))*.15);return[e*w,.012*Math.sin(u*PI)*1.3-.035*u*u+Math.abs(e)*.004,.105*u]}));
function kelch(g,x,y,z,n,s,st=1){const q=new THREE.Group();q.position.set(x,y,z);q.scale.setScalar(s);g.add(q);for(let i=0;i<n;i++){const m=mesh(kelchGeo(),VC2,0,0,0,false);m.rotation.set((i%2)*.12-.05,i/n*TAU+.2*Math.sin(i*4),0,'YXZ');m.scale.set(1,1,.88+.16*Math.sin(i*2.7));q.add(m)}if(st)q.add(mesh(strand('kstiel',[V3(0,-.004,0),V3(.004,.03,0),V3(.02,.068,.008)],u=>.0095+.004*Math.pow(1-u,4)+.003*Math.pow(u,5),{n:7,seg:8}),M('#5d8a34')));return q}
function tomRoh(g,x,y,z,s,ro=0,gr=0){const q=new THREE.Group();q.position.set(x,y,z);q.scale.setScalar(s);q.rotation.y=ro;g.add(q);const c=gr?['#a9bf4a','#c2c95a','#d6b84c']:['#d42f1c','#d8301d','#e2542a'];q.add(mesh(dreh('tom'+gr,[[0,.012,c[0]],[.07,.0,c[0]],[.135,.05,c[0]],[.16,.12,c[1]],[.14,.19,c[1]],[.08,.226,c[2]],[.03,.214,gr?'#8fae48':'#c9702e'],[0,.2,'#7f9a3a']],40,(u,a,r,y,k)=>{const f=Math.cos(a*5+.4)*.5+.5,o=smooth3(.35,.85,u);k.multiplyScalar(.96+.07*f);return[r*(1-.055*o*(1-f)),y-.012*o*(1-f)]},26),VGL));kelch(q,0,.21,0,6,1.15);return q}
const mkTomate=()=>baked('g_tomate',g=>{tomRoh(g,-.1,0,.05,1.05,.3);tomRoh(g,.17,0,.1,.88,2);tomRoh(g,.05,0,-.17,.92,4)});
// Möhrenlaub: gefiedertes Blatt mit vielen feinen Zipfeln
const fiederGeo=()=>geo('fieder'+FEIN,()=>gridGeo(dt(44,33),dt(6,4),(u,v,k)=>{const e=v*2-1,ae=Math.abs(e),z=Math.abs(((u*11)%1)-.5)*2,w=.012+.085*Math.pow(Math.sin(PI*Math.min(1,.06+u*.94)),.8)*Math.pow(z,.75)*(u>.25?1:u*4);k.set('#3f7f2e').lerp(C('#86b845'),.2+.55*ae*z+.3*u);if(ae<.1)k.lerp(C('#b5d178'),.6);return[e*w,.46*Math.sin(u*1.65)-.02*ae,.3*u*u+.03*u+ae*w*.45]}));
const moehreGeo=()=>dreh('moehre',[[0,.0,'#d9651c'],[.012,.015,'#c9560f'],[.032,.1,'#dc6412'],[.052,.22,'#e36c15'],[.066,.34,'#e57018'],[.066,.4,'#e06a18'],[.045,.432,'#b85a1c'],[.0,.428,'#8a7a34']],26,(u,a,r,y,k)=>{const n=Math.pow(Math.max(0,Math.sin(y*92+Math.sin(a*2+y*31)*1.7)),9)*(.5+.5*Math.sin(a*1.5+y*40));k.lerp(C('#8f3a0c'),n*.7);return[r*(1-.05*n+.02*Math.sin(a*3+y*14)),y]},54);
function moehre(g,s,laub=5){const q=new THREE.Group();q.scale.setScalar(s);g.add(q);q.add(mesh(moehreGeo(),VMA));for(let i=0;i<laub;i++){const m=mesh(fiederGeo(),VC2,0,.42,0);m.rotation.set(-.15+.1*(i%3),i/laub*TAU+.4,0,'YXZ');m.scale.setScalar(.62+.1*(i%2));q.add(m)}return q}
const mkKarotte=()=>baked('g_karotte',g=>{for(const [x,z,a,b,s] of[[.02,.15,1.4,-.34,1],[.0,.0,1.38,.04,1.06],[.02,-.15,1.4,.42,.95]]){const q=moehre(g,s);q.position.set(.2+x,.07,z);q.rotation.set(0,-b,a,'YXZ');q.position.x-=.0}});
const kartGeo=i=>geo('kart'+i,()=>gridGeo(26,34,(u,v,k)=>{const a=-v*TAU,t=u*PI,x=Math.sin(t)*Math.cos(a),y=-Math.cos(t),z=Math.sin(t)*Math.sin(a),n=Math.sin(x*4+i*2+y*3)*.05+Math.sin(z*5-y*4+i)*.045;let r=1+n,au=0;for(let j=0;j<6;j++){const A=j*2.4+i,Y=((j*.37+i*.2)%1)*1.4-.7,R=Math.sqrt(1-Y*Y),d=Math.hypot(x-Math.cos(A)*R,(y-Y)*1.6,z-Math.sin(A)*R);au=Math.max(au,Math.exp(-d*d*90));r+=.028*Math.exp(-Math.pow((d-.16)*13,2))}r-=au*.055;const f=.5+.25*Math.sin(x*37+z*21)+.25*Math.sin(y*43-z*31+x*9);k.set('#a87636').lerp(C('#7f5423'),f*.6).lerp(C('#4a2e14'),au*.85);return[x*r*.17,(y*.105+.1)*1+n*.03,z*r*.115]}));
const mkKartoffel=()=>baked('g_kartoffel',g=>{for(const [i,x,y,z,r,s] of[[0,-.09,0,.1,.3,1],[1,.17,0,.03,1.5,.88],[2,-.02,0,-.13,-.4,.95],[3,.04,.145,.0,.9,.74]]){const m=mesh(kartGeo(i),VMA,x,y,z);m.rotation.set(0,r,y?.2:0);m.scale.setScalar(s);g.add(m)}});
const kuerbGeo=()=>geo('kuerbis'+FEIN,()=>gridGeo(dt(30,16),dt(110,66),(u,v,k)=>{const a=-v*TAU,t=u*PI,ri=Math.pow(Math.abs(Math.sin(a*5.5)),.55),R=Math.pow(Math.sin(t),.72)*.3,o=smooth3(.72,1,u),un=smooth3(.28,0,u);k.set('#a8430c').lerp(C('#dd6d14'),ri).lerp(C('#e98724'),Math.pow(ri,4)*.35).multiplyScalar(.95+.05*Math.sin(a*23+u*9));k.lerp(C('#a8702a'),Math.pow(o,3)*.55);const r=R*(.84+.16*ri),y=.215-Math.cos(t)*.205-o*o*.075*(1-R/.3)+un*un*.03;return[Math.cos(a)*r,y,Math.sin(a)*r]}));
function kuerb(g,x,y,z,s,ry=0){const q=new THREE.Group();q.position.set(x,y,z);q.scale.setScalar(s);q.rotation.y=ry;g.add(q);q.add(mesh(kuerbGeo(),MC.kuerb||(MC.kuerb=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,side:THREE.DoubleSide}))));q.add(mesh(geo('kuerbst',()=>gridGeo(14,30,(u,v,k)=>{const a=-v*TAU,f=Math.cos(a*5+u*2.4),r=(.034+.045*Math.pow(1-u,5)+.008*Math.pow(u,4))*(1+.16*f)*(u>.97?.0:1);k.set('#6f7f3a').lerp(C('#a59a56'),.5+.4*f).lerp(C('#c9b06c'),u>.9?.7:0);return[Math.cos(a)*r+.075*u*u,.335+.15*Math.min(u,.95),Math.sin(a)*r+.02*Math.sin(u*3)]})),VMA));return q}
const mkKuerbis=()=>baked('g_kuerbis',g=>{kuerb(g,0,0,0,1.05,.6);});
// Großes, fünflappiges Kürbisblatt
const kuerbBlatt=()=>geo('kuerbbl',()=>gridGeo(10,44,(u,v,k)=>{const a=(v-.5)*TAU*.94,l=.5+.5*Math.cos(a*5),R=.27*(.72+.28*Math.pow(l,.7))*(1+.03*Math.sin(a*31)),r=u*R,ad=Math.exp(-Math.pow(Math.sin(a*2.5)*5*u,2));k.set('#3f7a2e').lerp(C('#79aa41'),.25+.45*u*l);k.lerp(C('#c5d98a'),ad*.6*(1-u*.5));return[Math.sin(a)*r,.05*Math.sin(u*PI)-.05*u*u+.022*u*Math.cos(a*5),Math.cos(a)*r+.1*u]}));
// Weizenähre auf Halm
function aehre(g,A,B,s=1){const a=V3(...A),b=V3(...B),d=b.clone().sub(a).normalize();stab(g,A,B,.0075,M('#d9b45c'),5);const q=new THREE.Group();q.position.copy(b);q.quaternion.setFromUnitVectors(V3(0,1,0),d);q.scale.setScalar(s);g.add(q);q.add(mesh(geo('aehre'+FEIN,()=>{const P=[],G=new THREE.Group();const K=geo('korn'+FEIN,()=>gridGeo(dt(4,3),dt(5,4),(u,v,k)=>{const a=-v*TAU,r=.0165*Math.pow(Math.sin(PI*(.04+u*.93)),.8);k.set('#a86f1c').lerp(C('#dda844'),.2+.8*u);if(Math.cos(a)>.93)k.multiplyScalar(.75);return[Math.cos(a)*r,u*.058,Math.sin(a)*r*.75]}));for(let i=0;i<9;i++)for(let j=0;j<4;j++){const w=j/4*TAU+i*.785,m=mesh(K,VMA,Math.cos(w)*.013,i*.026-.02,Math.sin(w)*.013,false);m.rotation.set(Math.sin(w)*.42,0,-Math.cos(w)*.42);m.scale.setScalar(1.05-Math.abs(i-3.5)*.05);G.add(m);if(i>2&&j%2){const h=mesh(geo('granne',()=>gridGeo(1,3,(u,v,k)=>{k.set('#e6c878');return[(v-.5)*.004*(1-u*.7),u*.12,0]})),VMA,Math.cos(w)*.02,i*.026+.02,Math.sin(w)*.02,false);h.rotation.set(Math.sin(w)*.3,-w,-Math.cos(w)*.3);G.add(h)}}bake(G,1);return G.children[0].geometry}),VMA));return q}
const mkWeizen=()=>baked('g_weizen',g=>{const G=new THREE.Group();G.rotation.set(.0,.3,-.42);G.position.set(-.12,.02,0);g.add(G);const r=mulberry(4),Y=.275,hm=M('#c9a04c'),H=[[0,0]];for(let i=0;i<5;i++)H.push([.025,i/5*TAU]);for(let i=0;i<10;i++)H.push([.048,i/10*TAU+.2]);
 // An der Bindestelle liegen alle Halme dicht an dicht
 for(const [d,a] of H){const c=Math.cos(a),s=Math.sin(a),h=.55+r()*.1,o=d*(2.5+r()*.5)+.004;aehre(G,[c*d,Y+.03,s*d],[c*o,h,s*o],1.12);stab(G,[c*d,Y-.035,s*d],[c*d,Y+.035,s*d],.0125,hm,8);stab(G,[c*d,Y-.03,s*d],[c*d*(1.9+r()*.3),.005+r()*.03,s*d*2.1],.0095,hm,6)}G.add(mesh(cyl(.046,.046,.075,16),hm,0,Y,0,false));
 // Kordel: vier enge Windungen, Knoten und Schleife
 const K=T('#c9573a','weave',{side:THREE.DoubleSide}),k=new THREE.Group();G.add(mesh(geo('kordel',()=>{const P=[];for(let i=0;i<=72;i++){const a=i/72*TAU*4+PI/2,R=.0645+.0018*Math.cos(a*10-2);P.push(V3(Math.cos(a)*R,Y-.027+.054*i/72,Math.sin(a)*R))}return seilGeo(P,V3(0,1,0),.0088,190,34)}),K));k.position.set(0,Y,.073);G.add(k);const kn=mesh(sph(.0165,14,10),K,0,0,.004);kn.scale.set(1.1,1,.8);k.add(kn);
 for(const q of[-1,1]){k.add(mesh(geo('kschl'+q,()=>seilGeo([V3(0,0,.004),V3(q*.03,.026,.012),V3(q*.066,.03,.012),V3(q*.078,.008,.006),V3(q*.05,-.008,.008),V3(q*.018,-.004,.008)],V3(0,0,1),.0072,60,9,true)),K));k.add(mesh(geo('kende'+q,()=>seilGeo([V3(0,-.004,.006),V3(q*.018,-.03,.014),V3(q*.03,-.065,.012),V3(q*.026,-.1,.016)],V3(0,0,1),.0068,36,7)),K));k.add(mesh(sph(.0095,8,6),K,q*.026,-.102,.016,false))}});
// Salatkopf aus gewellten Blättern
const salBlatt=()=>geo('salblatt',()=>gridGeo(14,30,(u,v,k)=>{const e=v*2-1,ae=Math.abs(e),q=u*(1-.3*Math.pow(ae,2.4)),w=.2*Math.pow(Math.sin(PI*(.09+u*.6)),.6),R=Math.pow(Math.max(u,ae*.85),5),ru=(Math.sin(e*8.5+1)+.6*Math.sin(e*17))*.017*R,ad=Math.exp(-Math.pow((((q*4-ae*1.3)%1+1)%1-.5)*6,2));k.set('#c3d86a').lerp(C('#4a8f2a'),smooth3(.05,.85,Math.max(q,ae*.8)));k.lerp(C('#dcebA6'),Math.exp(-ae*ae*150*(.35+u))*.75*(1-u*.65)+ad*.14*(1-u*.4));k.multiplyScalar(1+ru*7);const b=ae*ae;return[e*w*(1-.12*b),.3*Math.sin(q*1.75)+ru,.19*Math.sin(q*2.4)*(1-.2*b)-b*.085*(.4+u)+ru*.9+.05*R]}));
// Kopfsalat: Blätter legen sich als Kugelschalen umeinander, außen offen und gekräuselt
function salKopf(g,s=1){const q=new THREE.Group();q.scale.setScalar(s);g.add(q);let n=0;[[6,.205,.17,.98,.0],[6,.19,.085,1.0,.35],[5,.172,.03,1.05,.12],[4,.15,-.01,1.1,.5],[3,.125,-.03,1.15,.2]].forEach(([N,R,fl,W,o],L)=>{const G=geo('salsch'+L+FEIN,()=>gridGeo(dt(16,9),dt(30,18),(u,v,k)=>{const e=v*2-1,ae=Math.abs(e),t=u*(1-.13*Math.pow(ae,3)),ph=PI*(.97-t*[.6,.72,.83,.9,.95][L]),ed=Math.pow(Math.max(t,ae*.93),6),ru=(Math.sin(e*11+L*2)+.3*Math.sin(e*19+L))*.013*ed*(1-L*.12),r=R+fl*Math.pow(t,2.6)+.03*ed+ru-.012*(1-Math.min(1,ae*7))*(1-t),th=e*W*(.62+.38*Math.sin(PI*Math.min(1,.15+t*.8))),ad=Math.exp(-Math.pow((((t*5-ae*1.5)%1+1)%1-.5)*7,2));
 k.set('#a9c653').lerp(C('#4b8d29'),smooth3(.25,1,Math.max(t,ae*.85))*(1-L*.15));k.lerp(C('#dbe9a4'),Math.exp(-ae*ae*220*(.3+t))*.75*(1-t*.65)+ad*.17*(1-t*.5));k.multiplyScalar((1+ru*11)*(.86+.14*t));return[Math.sin(ph)*Math.sin(th)*r,.165+Math.cos(ph)*r*.86+ru*.6,Math.sin(ph)*Math.cos(th)*r]}));for(let i=0;i<N;i++){const m=mesh(G,VC2);m.rotation.set(.05*Math.sin(n*2.3),i/N*TAU+o,0,'YXZ');m.scale.setScalar(1+.035*Math.sin(n++*1.7));q.add(m)}});const h=mesh(sph(.105,16,12),M('#b4cc55'),0,.18,0);q.add(h);return q}
const mkSalatk=()=>baked('g_salat',g=>{salKopf(g,1.15);g.add(mesh(cyl(.05,.044,.03,14),M('#e6e8b8'),0,.0,0))});
const erdbGeo=()=>dreh('erdb',[[0,0,'#c8201a'],[.03,.012,'#cd231b'],[.07,.07,'#d6271c'],[.098,.14,'#da2a1e'],[.1,.185,'#dd3a26'],[.07,.215,'#e87a50'],[0,.218,'#f0c090']],24,(u,a,r,y,k)=>[r*(1+.03*Math.sin(a*3+1)*Math.sin(u*PI)),y],14);
function erdb(g,x,y,z,s,rx=0,rz=0,st=1){const q=new THREE.Group();q.position.set(x,y,z);q.scale.setScalar(s);q.rotation.set(rx,0,rz);g.add(q);q.add(mesh(geo('erdbk'+FEIN,()=>{const G=new THREE.Group();G.add(mesh(erdbGeo(),VGL));const R=[[.045,.035],[.066,.062],[.083,.095],[.097,.13],[.102,.163],[.092,.196]];R.forEach(([r,y],j)=>{const n=[6,8,10,11,11,9][j];for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*TAU,m=mesh(geo('nuss',()=>gridGeo(2,4,(u,v,k)=>{const b=-v*TAU;k.set('#f3c860').multiplyScalar(.75+.3*u);const s=Math.sin(u*PI/2);return[Math.cos(b)*.0052*(1-u*.9+.1),Math.sin(b)*.0085*(1-u*.9+.1),s*.0036]})),VGL,Math.cos(a)*r*1.0,y,Math.sin(a)*r*1.0,false);m.rotation.set(.45,PI/2-a,0,'YXZ');G.add(m)}});bake(G,1);return G.children[0].geometry}),VGL));kelch(q,0,.213,0,9,.98,st);return q}
const mkErdbeere=()=>baked('g_erdbeere',g=>{erdb(g,-.13,.085,.1,1.2,-1.35,.5);erdb(g,.15,.085,.08,1.12,-1.25,-.7);erdb(g,.02,.1,-.12,1.15,.35,.2)});
const GEM={tomate:mkTomate,karotte:mkKarotte,kartoffel:mkKartoffel,kuerbis:mkKuerbis,weizen:mkWeizen,salat:mkSalatk,erdbeere:mkErdbeere};
// Pflanzen im Beet: reif = mit Früchten
function mkBeet(k,reif=true){return baked('beet'+k+reif,g=>{FEIN=0;erdhuegel(g,.36,.06);const bl=(x,y,z,a,s,n=0,b=1)=>{const l=mesh(blattGeo(),VC2,x,y,z);l.rotation.set(n,a,0,'YXZ');l.scale.set(s*b,s*.75,s);g.add(l)},r=mulberry(9);
 if(k==='tomate'){g.add(mesh(cyl(.016,.02,1.02,8),woodM('#c08a52'),.05,.5,-.05));g.add(mesh(strand('tomst',[V3(0,.02,.02),V3(.03,.3,-.02),V3(.01,.62,-.03),V3(.04,.95,-.02)],u=>.017-.008*u,{n:16,seg:7}),M('#6f9438')));for(const y of[.42,.78]){const t=mesh(tor(.036,.006,TAU,5,14),M('#e6d2a0'),.04,y,-.035,false);t.rotation.x=PI/2;g.add(t)}
  for(let i=0;i<9;i++){const a=i*2.4,y=.2+i*.085,L=.2+.05*Math.sin(i),A=[.02,y,-.02],B=[.02+Math.sin(a)*L,y+.05,-.02+Math.cos(a)*L];stab(g,A,B,.007,M('#7fa344'),5);bl(B[0],B[1],B[2],a,.26);bl((A[0]+B[0])/2,y+.03,(A[2]+B[2])/2,a+1.2,.19);bl((A[0]+B[0])/2,y+.03,(A[2]+B[2])/2,a-1.2,.19)}
  if(reif)for(const [y,a] of[[.36,.5],[.56,2.7],[.72,4.6],[.3,3.9],[.62,.1]])for(let j=0;j<2;j++){const x=.02+Math.sin(a+j*.55)*.15,z=-.02+Math.cos(a+j*.55)*.15;stab(g,[.02,y+.06,-.02],[x,y+.05-j*.05,z],.005,M('#7fa344'),5);tomRoh(g,x,y-.06-j*.05,z,.5,a+j)}else for(const [y,a] of[[.5,.5],[.7,2.7]]){const h=flowerHead('#ffc94f',.42);h.position.set(Math.sin(a)*.15,y,Math.cos(a)*.15);h.rotation.set(.9,a,0,'YXZ');g.add(h)}}
 if(k==='karotte')for(const [x,z,s] of[[-.12,.08,1],[.13,.1,.95],[.0,-.13,1.05]]){if(reif){const m=mesh(moehreGeo(),VMA,x,-.33*s,z);m.scale.setScalar(s);g.add(m)}for(let i=0;i<6;i++){const m=mesh(fiederGeo(),VC2,x,reif?.09:.05,z);m.rotation.set(-.12+.14*(i%3),i/6*TAU+x*9,0,'YXZ');m.scale.setScalar((.8+.14*(i%2))*s);g.add(m)}}
 if(k==='kartoffel'){for(let i=0;i<7;i++){const a=i*2.4,d=.05+.02*(i%3),h=.24+.1*(i%3),X=Math.sin(a)*(d+.12),Z=Math.cos(a)*(d+.12);stab(g,[Math.sin(a)*d*.4,.03,Math.cos(a)*d*.4],[X,h,Z],.011,M('#789c3e'),6);bl(X,h,Z,a,.3,0,1.15);bl(X*.8,h*.75,Z*.8,a+1.3,.24,0,1.2);bl(X*.8,h*.75,Z*.8,a-1.3,.24,0,1.2);bl(X*.6,h*.55,Z*.6,a+2.4,.2,0,1.2)}
  if(reif){for(const [x,y,z] of[[.06,.47,.05],[-.1,.43,.08],[.02,.45,-.12]]){stab(g,[x*.6,.25,z*.6],[x,y,z],.006,M('#7fa344'),5);for(let j=0;j<3;j++){const h=flowerHead('#fff6e6',.34);h.position.set(x+Math.sin(j*2.1)*.045,y+.01,z+Math.cos(j*2.1)*.045);h.rotation.set(.5,j*2.1,0,'YXZ');g.add(h)}}for(const [i,x,z,s] of[[0,.25,.14,.6],[1,-.22,.2,.52],[2,-.05,-.28,.55]]){const m=mesh(kartGeo(i),VMA,x,-.01,z);m.rotation.y=i*2;m.scale.setScalar(s);g.add(m)}}}
 if(k==='kuerbis'){const P=[V3(-.05,.05,0),V3(-.25,.12,.18),V3(-.1,.07,.4),V3(.22,.09,.36),V3(.4,.06,.1)];g.add(mesh(strand('kranke',P,u=>.017-.009*u,{n:26,seg:7}),M('#7c9a42')));for(const [x,z,a,h,s] of[[-.3,.12,-1.2,.26,1],[-.18,.4,-.4,.2,.8],[.2,.42,.5,.22,.78],[-.2,-.22,-2.4,.3,1.05],[.16,-.3,2.6,.26,.9],[.42,.08,1.5,.18,.62]]){stab(g,[x*.55,.05,z*.55],[x,h,z],.011,M('#88a64c'),6);const l=mesh(kuerbBlatt(),VC2,x,h,z);l.rotation.set(.12,a,0,'YXZ');l.scale.setScalar(s*.92);g.add(l)}
  if(reif)kuerb(g,.05,.035,.03,.98,.4);const h=flowerHead('#f79a52',.95);h.position.set(-.02,.17,.46);h.rotation.set(.8,0,0);g.add(h);for(const [x,z] of[[.42,.22],[-.32,.3]])g.add(mesh(geo('krankel',()=>strand('krankelk',Array.from({length:12},(_,i)=>V3(Math.cos(i*1.1)*.024*(1-i*.05),.012*i,Math.sin(i*1.1)*.024*(1-i*.05))),u=>.0045*(1-u*.5),{n:44,seg:5})),M('#9dba58'),x,.06,z,false))}
 if(k==='weizen')for(let i=0;i<14;i++){const a=i*2.4,d=.052*Math.sqrt(i),h=(reif?.72:.6)+r()*.12,x=Math.cos(a)*d,z=Math.sin(a)*d,n=.05+r()*.06;if(reif)aehre(g,[x,.02,z],[x+Math.cos(a+1)*n,h,z+Math.sin(a+1)*n],1.1);else stab(g,[x,.02,z],[x+Math.cos(a+1)*n,h,z+Math.sin(a+1)*n],.0085,M('#8fb04a'),5);const m=mesh(geo('halmbl',()=>gridGeo(8,2,(u,v,k)=>{const e=v*2-1;k.set('#ffffff').multiplyScalar(.8+.25*u);return[e*.015*Math.sin(PI*(.15+u*.85)),.3*Math.sin(u*1.9),.2*u*u+.01]})),MC['hb'+reif]||(MC['hb'+reif]=new THREE.MeshStandardMaterial({vertexColors:true,color:C(reif?'#d3ab52':'#84aa44'),roughness:.8,side:THREE.DoubleSide})),x,.05+(i%4)*.07,z,false);m.rotation.y=a*1.7;g.add(m)}
 if(k==='salat')salKopf(g,reif?1.2:.75).position.y=0;
 if(k==='erdbeere'){for(let i=0;i<9;i++){const a=i*2.4,L=.1+.018*i,h=.3-.018*i,X=Math.sin(a)*L,Z=Math.cos(a)*L;stab(g,[0,.05,0],[X,h,Z],.0075,M('#8aa94c'),5);for(const o of[-.95,0,.95])bl(X,h,Z,a+o,o?.17:.2,.12,1.5)}
  if(reif)for(const [a,d,y] of[[.4,.31,.2],[1.7,.3,.17],[2.9,.33,.21],[4.1,.3,.18],[5.3,.32,.2]]){const X=Math.sin(a)*d,Z=Math.cos(a)*d;g.add(mesh(strand('erdst'+a,[V3(0,.08,0),V3(X*.6,.31,Z*.6),V3(X,y+.09,Z),V3(X,y,Z)],()=>.0055,{n:12,seg:5}),M('#9cb45a')));const q=erdb(g,X,y+.01,Z,.78,PI,0,0);q.rotation.y=a}
  for(const a of(reif?[1.05,4.7]:[.4,2.3,4.1])){const X=Math.sin(a)*.17,Z=Math.cos(a)*.17;stab(g,[0,.1,0],[X,.33,Z],.0055,M('#9cb45a'),5);const h=flowerHead('#fff6e6',.5);h.position.set(X,.335,Z);h.rotation.set(.4,a,0,'YXZ');g.add(h)}}
 FEIN=1})}
// ---------- Geschirr und Speisen ----------
const KER=o=>M(o,{roughness:.22,side:THREE.DoubleSide});
function teller(g,c='#4f9fb0',s=1){const m=mesh(dreh('teller',[[0,.02,'#ffffff'],[.17,.02,'#ffffff'],[.2,.026,'#f4efe6'],[.25,.05,'#ffffff'],[.31,.062,'#ffffff'],[.315,.055,'#efe6d8'],[.25,.036,'#efe6d8'],[.17,.0,'#e6dccb'],[0,.0,'#e6dccb']],48,null,36),MC.ker||(MC.ker=new THREE.MeshStandardMaterial({vertexColors:true,color:C('#fff6e8'),roughness:.2,side:THREE.DoubleSide})));m.scale.set(s,1,s);g.add(m);for(const [r,w] of[[.292,.0055],[.274,.0028]]){const t=mesh(tor(r*s,w,TAU,6,52),KER(c),0,.0605-(.292-r)*.23,0,false);t.rotation.x=PI/2;t.scale.z=.45;g.add(t)}}
function schale(g,c='#d5692f',r=.24,h=.17){g.add(mesh(geo('schale'+r+h,()=>gridGeo(26,48,(u,v,k)=>{const a=-v*TAU,P=[[0,.022],[.5,.022],[.6,0],[.62,.02],[.9,.4],[1,.82],[1.03,1],[1,1.02],[.96,.95],[.88,.45],[.6,.16],[0,.14]],t=u*(P.length-1),i=Math.min(P.length-2,Math.floor(t)),f=t-i,R=lerp(P[i][0],P[i+1][0],f)*r,y=lerp(P[i][1],P[i+1][1],f)*h;k.set('#ffffff').multiplyScalar(u<.5?.86+.16*(y/h):.95);if(u>.55&&u<.72)k.multiplyScalar(1.08);return[Math.cos(a)*R,y,Math.sin(a)*R]})),MC['schale'+c]||(MC['schale'+c]=new THREE.MeshStandardMaterial({vertexColors:true,color:C(c),roughness:.24,side:THREE.DoubleSide}))));for(const [y,q] of[[.62,.975],[.72,.99]]){const t=mesh(tor(r*q,.004,TAU,6,52),KER('#fff3dc'),0,h*y,0,false);t.rotation.x=PI/2;g.add(t)}}
// Suppenspiegel mit Sahnewirbel
function suppe(g,r,y,c1,c2,sahne){g.add(mesh(geo('suppe'+c1+r+sahne,()=>gridGeo(26,64,(u,v,k)=>{const a=-v*TAU,n=.5+.5*Math.sin(u*17+Math.sin(a*3)*2+a*2);k.set(c1).lerp(C(c2),n*.35+Math.pow(u,9)*.5);if(sahne){const w=((a/TAU+1)*1+u*2.4)%1,d=Math.abs(w-.5)*2,W=.72-u*.55;if(u>.12&&u<.78)k.lerp(C('#fff4dc'),smooth3(.98-W*.28,1-W*.12,1-d)*.95)}return[Math.cos(a)*r*u,y+.006*Math.sin(u*9+a)+.007*Math.pow(u,14),Math.sin(a)*r*u]})),VGL))}
const kraut=(g,x,y,z,s=1,a=0)=>{for(let i=0;i<3;i++){const l=mesh(blattGeo(),VC2,x,y,z,false);l.rotation.set(.25,a+i*2.1,0,'YXZ');l.scale.set(.13*s,.05*s,.1*s);g.add(l)}};
const streu=(g,n,r,y,c,s=1,sd=3)=>{const q=mulberry(sd);for(let i=0;i<n;i++){const a=q()*TAU,d=Math.sqrt(q())*r,m=mesh(rbox(.013,.004,.006,.0015),M(c[i%c.length]),Math.cos(a)*d,typeof y==='function'?y(d,a):y,Math.sin(a)*d,false);m.rotation.y=q()*6;m.scale.setScalar(s*(.8+q()*.5));g.add(m)}};
// Scheiben: Möhre, Tomate, Apfelspalte
function moehSch(g,x,y,z,s=1,rx=0,rz=0){const q=new THREE.Group();q.position.set(x,y,z);q.rotation.set(rx,x*9,rz);q.scale.setScalar(s);g.add(q);q.add(mesh(cyl(.042,.04,.014,18),M('#ee8226',{roughness:.45})));q.add(mesh(cyl(.021,.021,.0155,12),M('#f6a648',{roughness:.45}),0,0,0,false));for(let i=0;i<7;i++){const a=i/7*TAU,m=mesh(rbox(.012,.0156,.0026,.0008),M('#f6a648'),Math.cos(a)*.026,0,Math.sin(a)*.026,false);m.rotation.y=-a;q.add(m)}}
function tomSch(g,x,y,z,s=1,rx=0,rz=0){const q=new THREE.Group();q.position.set(x,y,z);q.rotation.set(rx,x*7+z,rz);q.scale.setScalar(s);g.add(q);const fl=y0=>mesh(geo('tomsch',()=>gridGeo(12,60,(u,v,k)=>{const a=-v*TAU,r=u*.066,f=Math.abs(Math.sin(a*2.5)),in_=u>.28&&u<.8&&f>.38;k.set(in_?'#a82a10':'#d23a20');if(u>.88)k.set('#b51d0e');if(u<.2)k.set('#e0705a');if(in_){const n=Math.sin(a*17)*Math.sin(u*31);if(n>.55)k.set('#f2cf7a')}return[Math.cos(a)*r,-(in_?.0018:0)-.004*Math.pow(u,12),Math.sin(a)*r]})),VGL,0,y0,0,false);q.add(fl(.0085));const b=fl(-.0085);b.rotation.x=PI;q.add(b);q.add(mesh(cyl(.066,.066,.012,26,true),M('#cc2c1a',{roughness:.3,side:THREE.DoubleSide})))}
const spalte=(c,h)=>geo('spalte'+c,()=>gridGeo(14,12,(u,v,k)=>{const t=(u-.5)*PI*.94,q=v*3,s=q<1?q:q<2?1-(q-1):0,R=.09;let r,w;if(q<1){r=.03;w=0}const ph=v*2-1,W=.032*Math.cos(t);if(Math.abs(ph)>.55){const f=(Math.abs(ph)-.55)/.45;r=1-f;k.set(h).lerp(C('#fff6d8'),.12*r);return[Math.sin(t)*lerp(R,R*.55,f),Math.sign(ph)*W*(1-f),Math.cos(t)*lerp(R,R*.42,f)-.04]}k.set(c);const b=ph/.55;return[Math.sin(t)*R*(1.02),W*b,Math.cos(t)*R*(1+.06*(1-b*b))-.04]}));
const wuerfel=(g,x,y,z,s,c,r=0)=>{const m=mesh(rbox(.056,.05,.052,.011),M(c,{roughness:.4}),x,y,z);m.scale.setScalar(s);m.rotation.set(r*.7,r*2,r*.5);g.add(m)};
// Löffel steckt in der Suppe, der Stiel lehnt am Schüsselrand
function loeffel(g,ry){const q=new THREE.Group();q.position.set(Math.cos(ry)*.05,.126,-Math.sin(ry)*.05);q.rotation.set(0,ry,.23,'YXZ');g.add(q);const m=M('#cfc9c0',{metalness:.45,roughness:.28,side:THREE.DoubleSide});q.add(mesh(strand('loefst',[V3(0,0,0),V3(.09,.01,0),V3(.2,.012,0),V3(.27,.004,0)],u=>.0065+.006*u*u,{n:12,seg:8,flat:.5}),m));q.add(mesh(geo('loefsch',()=>gridGeo(8,18,(u,v,k)=>{const a=v*TAU;k.set('#ffffff');return[-.045+Math.cos(a)*.052*u,-.014*(1-u*u)+.002,Math.sin(a)*.032*u]})),m))}
function brett(g,r=.33){const w=woodM('#d79c62');g.add(mesh(cyl(r,r-.012,.03,44),w,0,.015,0));for(const q of[.55,.86]){const t=mesh(tor(r*q,.0022,TAU,5,48),M('#a8703e'),0,.0305,0,false);t.rotation.x=PI/2;g.add(t)}const h=mesh(rbox(.17,.028,.095,.013),w,r+.06,.015,0);g.add(h);g.add(mesh(cyl(.02,.02,.0305,14),M('#7d4a2b'),r+.105,.0155,0,false))}
const TEIG=['#e0a452','#c67f36','#f0c67c'];
const brotGeo=()=>geo('brotlaib',()=>gridGeo(48,46,(u,v,k)=>{const x=Math.cos(u*PI),a=-v*TAU,e=Math.pow(Math.max(0,1-Math.pow(Math.abs(x),2.6)),.5),cy=Math.cos(a),sz=Math.sin(a),up=Math.max(0,cy);let r=e;const s=((x*2.6+sz*.42*1)+10)%1,d=Math.abs(s-.5)*2,c=up>.25&&Math.abs(x)<.82?smooth3(.42,0,d)*smooth3(.25,.6,up):0;const n=.5+.25*Math.sin(x*41+sz*23)+.25*Math.sin(cy*37-x*29);k.set('#85420f').lerp(C('#b06a26'),n*.5+(1-up)*.35).lerp(C('#5a2a0a'),smooth3(.35,.62,d)*smooth3(1,.62,d)*up*.6);k.lerp(C('#dfae66'),c*.95);k.lerp(C('#fff1d6'),up*(1-c)*smooth3(.62,.9,.5+.5*Math.sin(x*63+sz*51+Math.sin(sz*31)*2))*.35);const y=cy>0?cy*.16*e*(1+.09*c-.05*smooth3(.5,.75,d)*smooth3(1,.75,d)*up):cy*.055*e;return[x*.27,y+.055,sz*.14*e*(1+.02*n)]}));
function erdbHalb(g,x,y,z,s,ry){const q=new THREE.Group();q.position.set(x,y,z);q.scale.setScalar(s);q.rotation.set(.35,ry,0,'YXZ');g.add(q);q.add(mesh(geo('erdhalb',()=>gridGeo(12,30,(u,v,k)=>{const a=-v*TAU,s=Math.sin(a),w=.082*(1-.42*Math.max(0,-s)*1)*(s<0?Math.pow(Math.abs(Math.cos(a)),.0)*1:1),X=Math.cos(a)*(s<0?.082*Math.pow(1-Math.pow(-s,1.6),.62)+0:.082),Y=s<0?s*.115:s*.06;k.set('#f7c4a8').lerp(C('#e2513a'),smooth3(.2,.72,u)).lerp(C('#c92219'),smooth3(.85,1,u));return[X*u,Y*u,.012*(1-u*u)]})),VGL));q.add(mesh(geo('erdhalbr',()=>gridGeo(8,26,(u,v,k)=>{const a=-v*TAU,s=Math.sin(a),X=Math.cos(a)*(s<0?.082*Math.pow(1-Math.pow(-s,1.6),.62):.082),Y=s<0?s*.115:s*.06,c=Math.cos(u*PI/2);k.set('#cf241a');if(Math.sin(a*9+u*3)*Math.sin(u*13)>.72)k.set('#f0c45c');return[X*c,Y*c,-.055*Math.sin(u*PI/2)]})),VGL))}
const SPEISE={
 g_salat(g){schale(g,'#c98a52',.27,.17);const r=mulberry(6);for(let i=0;i<15;i++){const a=i*2.4,d=.045*Math.sqrt(i),m=mesh(salBlatt(),VC2,Math.cos(a)*d,.09+.02*r(),Math.sin(a)*d);m.rotation.set(.25+r()*.5,PI/2-a+r(),0,'YXZ');m.scale.setScalar(.62+r()*.15);g.add(m)}for(const [x,z,a,b] of[[.1,.1,.5,-.3],[-.12,.06,.4,.45],[.02,-.13,-.5,.1],[-.03,.17,.9,.1]])tomSch(g,x,.235,z,1,a,b);for(const [x,z,a,b] of[[.16,-.02,.2,-.7],[-.05,.02,.3,.2],[-.16,-.08,-.3,.7],[.08,.0,-.2,-.3],[.1,-.13,-.7,-.3]])moehSch(g,x,.25,z,.95,a,b);streu(g,22,.16,.27,['#e9dcae','#7da63f'],1.2)},
 g_tomsuppe(g){schale(g,'#f1e2c4',.25,.17);suppe(g,.232,.135,'#a8240c','#c4441a',1);kraut(g,0,.146,0,1.25,.5);streu(g,20,.17,.143,['#4f8a34','#3a2c20'],.8);loeffel(g,-.75)},
 g_kuersuppe(g){schale(g,'#5f9aa0',.25,.17);suppe(g,.232,.135,'#cf6a0c','#e08a1e',1);const s=geo('kkern',()=>gridGeo(6,10,(u,v,k)=>{const a=v*TAU;k.set('#8aa04a').lerp(C('#c8cf86'),u*.4);return[Math.cos(a)*.018*u*(1-.25*Math.cos(a)),.0065*(1-u*u),Math.sin(a)*.0105*u]}));for(let i=0;i<9;i++){const a=i*2.4,m=mesh(s,VGL,Math.cos(a)*.012*i,.145,Math.sin(a)*.012*i,false);m.rotation.y=i*1.7;g.add(m)}kraut(g,.04,.147,-.03,.9,1);loeffel(g,-.75)},
 g_eintopf(g){const e=M('#c4472c',{roughness:.3,side:THREE.DoubleSide});g.add(mesh(dreh('topfr',[[0,.02,'#ffffff'],[.2,.0,'#e8e0d8'],[.235,.02,'#eee6de'],[.25,.1,'#ffffff'],[.255,.2,'#ffffff'],[.262,.212,'#fff'],[.245,.212,'#fff0dc'],[.238,.18,'#f3e3cc'],[.23,.06,'#e6d2b6'],[0,.05,'#e6d2b6']],52,null,40),MC.topfr||(MC.topfr=new THREE.MeshStandardMaterial({vertexColors:true,color:C('#c9492d'),roughness:.26,side:THREE.DoubleSide}))));for(const s of[-1,1]){const h=mesh(tor(.052,.014,PI,8,18),e,s*.248,.165,0);h.rotation.set(PI/2,0,s>0?-PI/2:PI/2);g.add(h)}suppe(g,.236,.165,'#7f3c14','#a05a22',0);const r=mulberry(12);for(let i=0;i<15;i++){const a=i*2.4,d=.05*Math.sqrt(i+.3),x=Math.cos(a)*d,z=Math.sin(a)*d;if(i%3===0)moehSch(g,x,.176,z,.98,r()*.7-.35,r()*.7-.35);else if(i%3===1)wuerfel(g,x,.17,z,.95,'#efd48a',r()*2);else{const m=mesh(sph(.034,14,10),M('#d2341f',{roughness:.25}),x,.17,z);m.scale.y=.8;g.add(m)}}for(let i=0;i<14;i++){const a=i*2.7+1,d=.052*Math.sqrt(i);g.add(mesh(sph(.0145,8,6),M('#7fae44',{roughness:.4}),Math.cos(a)*d,.185,Math.sin(a)*d,false))}kraut(g,.03,.2,.02,1.1,.8)},
 g_ofen(g){teller(g,'#5f8f4a');for(const [x,z,ry,s] of[[-.105,.07,.35,1],[.11,.06,-.45,.95],[.0,-.12,1.5,.93]]){const q=new THREE.Group();q.position.set(x,.03,z);q.rotation.y=ry;q.scale.setScalar(s);g.add(q);q.add(mesh(geo('ofenk',()=>gridGeo(22,34,(u,v,k)=>{const a=-v*TAU,t=u*PI,X=Math.sin(t)*Math.cos(a),y=-Math.cos(t),Z=Math.sin(t)*Math.sin(a),sp=Math.exp(-Math.pow(Z/.24,2))*smooth3(.35,.8,y)*smooth3(.98,.7,Math.abs(X)),n=.5+.5*Math.sin(X*23+Z*17)*Math.sin(y*19);k.set('#7f4614').lerp(C('#a36a2a'),n*.6).lerp(C('#552a0a'),smooth3(.05,.3,sp)*smooth3(.7,.3,sp)*.7).lerp(C('#f0cc66'),smooth3(.45,.8,sp));return[X*.125,(y+1)*.07-sp*.05,Z*(.088+.012*Math.max(0,y))]})),VMA));q.add(mesh(geo('quark',()=>gridGeo(16,28,(u,v,k)=>{const a=-v*TAU,r=.056*Math.pow(1-u,.6)*(1+.12*Math.sin(a*5+u*7));k.set('#fffaf0').multiplyScalar(.93+.07*Math.sin(a*5+u*7));return[Math.cos(a)*r*1.25,.098+.055*u+.008*Math.sin(u*14),Math.sin(a)*r]})),MC.ker2||(MC.ker2=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,side:THREE.DoubleSide}))));const r=mulberry(4);for(let i=0;i<14;i++){const a=r()*TAU,d=r()*.055,m=mesh(cyl(.0045,.0045,.013,7,true),M('#4f9138',{side:THREE.DoubleSide}),Math.cos(a)*d*1.3,.147-d*.75,Math.sin(a)*d,false);m.rotation.set(r()*2,0,r()*2);q.add(m)}}kraut(g,.19,.055,-.13,1.1);kraut(g,-.2,.055,-.09,.9,1)},
 g_fisch(g){teller(g,'#3f7f9a',1.14);const f=mkFish('perch');f.traverse(o=>{o.matrixAutoUpdate=true});const q=new THREE.Group(),b=new THREE.Box3().setFromObject(f),L=b.getSize(V3()),c=b.getCenter(V3());f.position.sub(c);q.add(f);const lang=Math.max(L.x,L.z);q.scale.setScalar(.56/lang);if(L.z>L.x)f.parent.rotation.y=0;const h=new THREE.Group();h.position.set(-.01,.105,-.05);h.rotation.set(L.x<L.z?0:PI/2-.12,L.x<L.z?PI/2:0,L.x<L.z?PI/2-.12:0);h.add(q);g.add(h);for(const [x,r] of[[-.04,.2],[.06,-.1]]){const z=new THREE.Group();z.position.set(x,.165,-.03);z.rotation.set(.12,r,.05);z.scale.setScalar(.92);g.add(z);z.add(mesh(cyl(.056,.056,.011,28),M('#f0c22e',{roughness:.35})));z.add(mesh(cyl(.05,.05,.0118,28),M('#fff3c4',{roughness:.4}),0,0,0,false));for(let i=0;i<8;i++){const a=i/8*TAU,m=mesh(geo('zitr',()=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.036,-.012);s.quadraticCurveTo(.043,0,.036,.012);s.lineTo(0,0);return new THREE.ShapeGeometry(s,4)}),M('#f6d548',{roughness:.25,side:THREE.DoubleSide}),Math.cos(a)*.005,.0064,Math.sin(a)*.005,false);m.rotation.set(-PI/2,0,-a);z.add(m)}}for(const [x,z] of[[.13,.17],[.18,.12],[.07,.2],[.12,.13]])moehSch(g,x,.075+.012*(x>.12&&z>.12?1:0),z,.95,.2,-.15);for(const [i,x,z] of[[0,-.13,.15],[1,-.03,.19],[2,-.2,.09]]){const m=mesh(sph(.047,18,14),M('#eccb78',{roughness:.42}),x,.082,z);m.scale.set(1.15,.85,1);m.rotation.y=i;g.add(m);streu(m,5,.03,.045,['#4f8a34'],.7,i+2)}kraut(g,.25,.07,.02,1.2,.4)},
 g_brot(g){brett(g,.32);const b=mesh(brotGeo(),VMA,-.03,.03,-.05);b.rotation.y=.22;b.scale.setScalar(.98);g.add(b);for(const [x,z,r] of[[.08,.2,.4],[-.09,.215,.1]]){const q=new THREE.Group();q.position.set(x,.038,z);q.rotation.set(0,r,0);g.add(q);const s=new THREE.Shape();s.moveTo(-.095,-.04);s.lineTo(.095,-.04);s.quadraticCurveTo(.112,.045,.06,.062);s.quadraticCurveTo(0,.082,-.06,.062);s.quadraticCurveTo(-.112,.045,-.095,-.04);const m=mesh(geo('scheibeK',()=>{const e=new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelSize:.006,bevelThickness:.004,bevelSegments:2,curveSegments:10});e.rotateX(-PI/2);return e}),M('#b26a2a'),0,0,0);q.add(m);const i=mesh(geo('scheibeI',()=>{const e=new THREE.ShapeGeometry(s,12);e.rotateX(-PI/2);return e}),M('#f7e2b4'),0,.0232,0,false);i.scale.set(.95,1,.93);q.add(i);const w=mulberry(8);for(let j=0;j<16;j++){const p=mesh(cyl(1,1,.0008,8),M('#dcb87c'),(w()-.5)*.15,.0238,(w()-.5)*.085,false);p.scale.set(.003+w()*.005,1,.003+w()*.003);q.add(p)}}streu(g,20,.27,.034,['#d9a357','#b87634'],.8,8)},
 g_pizza(g){brett(g,.35);g.add(mesh(geo('pizzab',()=>gridGeo(30,90,(u,v,k)=>{const a=-v*TAU,ra=.3*(1+.012*Math.sin(a*5)+.008*Math.sin(a*11+1)),r=ra*(u<.86?u/.86:1+Math.sin((u-.86)/.14*PI)*.03),n=.5+.25*Math.sin(a*13+u*21)+.25*Math.sin(a*7-u*33);let y=.045;if(u>.7&&u<=.86)y+=.034*Math.sin((u-.7)/.16*PI*.62)*(1+.13*Math.sin(a*9+2));if(u>.86)y=.045+.034*Math.sin(.62*PI)*(1-(u-.86)/.14)-.012*(u-.86)/.14;k.set('#c47a2a').lerp(C('#8a4412'),n*.5*smooth3(.72,.86,u)+(Math.sin(a*8+1)>.82?.35:0));if(u<.76){k.set('#a8260e').lerp(C('#c84a1c'),n*.4);const m=Math.sin(Math.cos(a)*r*31+1)+Math.sin(Math.sin(a)*r*29+Math.cos(a)*r*12);if(m>.15&&u<.73){k.lerp(C('#fbe6ae'),smooth3(.15,.75,m));y+=.007*smooth3(.15,1,m)}}return[Math.cos(a)*r,y,Math.sin(a)*r]})),MC.pizza||(MC.pizza=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,side:THREE.DoubleSide}))));for(let i=0;i<6;i++){const a=i/6*TAU+.4;tomSch(g,Math.cos(a)*.155,.062,Math.sin(a)*.155,.92,.05,.04)}tomSch(g,0,.062,0,.92);for(let i=0;i<5;i++){const a=i/5*TAU+.1;kraut(g,Math.cos(a)*.1,.064,Math.sin(a)*.1,.95,a)}streu(g,30,.2,.066,['#4f7f34','#3a2c20'],.8,2)},
 g_spag(g){teller(g,'#c9523a');const r=mulberry(14),S=M('#f0cd72',{roughness:.4});for(let i=0;i<26;i++){const R=.055+r()*.115,h=.045+(.17-R)*.55*r()+.012,P=[],o=r()*TAU,tx=(r()-.5)*.05,tz=(r()-.5)*.05,w=1+r()*1.2;for(let j=0;j<18;j++){const a=o+j/17*TAU*w;P.push(V3(tx+Math.cos(a)*R*(1+.08*Math.sin(j*1.3+i)),h+.022*Math.sin(a*2+i),tz+Math.sin(a)*R*(1+.08*Math.cos(j*1.1+i))))}g.add(mesh(strand('spag'+i,P,()=>.0075,{n:44,seg:6}),i%4?S:M('#e6bd5c',{roughness:.4})))}g.add(mesh(geo('sugo',()=>gridGeo(16,40,(u,v,k)=>{const a=-v*TAU,r=.125*u*(1+.16*Math.sin(a*5+1)+.09*Math.sin(a*8)),n=.5+.5*Math.sin(Math.cos(a)*r*90+1)*Math.sin(Math.sin(a)*r*80);k.set('#8f1e0a').lerp(C('#bd3a16'),n*.6);return[Math.cos(a)*r,.165-.07*u*u+.011*n,Math.sin(a)*r]})),VGL));for(let i=0;i<9;i++){const a=i*2.4,d=.027*Math.sqrt(i);const m=mesh(sph(.017,8,6),M(i%2?'#8f3a1c':'#a8482a',{roughness:.45}),Math.cos(a)*d,.172-d*.35,Math.sin(a)*d,false);m.scale.y=.75;g.add(m)}streu(g,38,.1,d=>.182-d*d*4.5,['#fff0c0','#f6dfa0'],1);kraut(g,0,.185,0,1.45,.6)},
 g_erdtorte(g){teller(g,'#e08aa0',1.12);const W=TAU*.86,seg=(key,r,y,h,c1,c2,m)=>g.add(mesh(geo('tort'+key,()=>gridGeo(12,64,(u,v,k)=>{const a=v*W,P=[[0,0],[.5,0],[.97,0],[1,.08],[1,.5],[1,.92],[.97,1],[.5,1],[0,1]],t=u*8,i=Math.min(7,Math.floor(t)),f=t-i,R=lerp(P[i][0],P[i+1][0],f)*r,Y=lerp(P[i][1],P[i+1][1],f),n=.5+.5*Math.sin(a*41+Y*19)*Math.sin(a*23+R*60);k.set(c1).lerp(C(c2),n*.55);return[Math.cos(a)*R,y+Y*h,Math.sin(a)*R]})),m||VMA));const fl=(a,s)=>{const q=new THREE.Group();q.rotation.y=-a;g.add(q);[['#d89a40',.03,.055],['#fff4e2',.085,.022],['#d89a40',.107,.055],['#fff4e2',.162,.026]].forEach(([c,y,h])=>q.add(mesh(rbox(.232,h,.003,.001),M(c),.118,y+h/2,0,false)));for(let i=0;i<4;i++){const m=mesh(cyl(.013,.013,.004,12),M('#d63a28',{roughness:.3}),.05+i*.05,.096,s*.0015,false);m.rotation.x=PI/2;q.add(m)}};
  seg('b1',.24,.03,.055,'#d89a40','#bb7a28');seg('s1',.243,.085,.022,'#fff6e6','#fdeccf');seg('b2',.24,.107,.055,'#d89a40','#bb7a28');seg('s2',.25,.162,.026,'#fff8ea','#fdf0d8',MC.ker2||(MC.ker2=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,side:THREE.DoubleSide})));fl(0,1);fl(W,-1);
  for(let i=0;i<9;i++){const a=(i+.55)/9*W,x=Math.cos(a)*.185,z=Math.sin(a)*.185;g.add(Object.assign(mesh(geo('tuff',()=>gridGeo(16,40,(u,v,k)=>{const a=-v*TAU,f=Math.cos(a*7+u*6),r=.047*Math.pow(1-u,.65)*(1+.14*f);k.set('#fffaf0').multiplyScalar(.94+.06*f);return[Math.cos(a)*r,.06*u,Math.sin(a)*r]})),MC.ker2,x,.186,z)));erdb(g,x,.21,z,.42,PI-.0,0,0).position.y=.29}erdb(g,-.02,.3,.0,.52,PI,0,0);for(let i=0;i<5;i++){const a=i/5*TAU;erdbHalb(g,-.01+Math.cos(a)*.075,.2,Math.sin(a)*.075,.6,PI/2-a)}for(let i=0;i<26;i++){const a=(i+.5)/26*W,m=mesh(sph(.012,8,6),M('#fff6e6',{roughness:.45}),Math.cos(a)*.25,.036,Math.sin(a)*.25,false);g.add(m)}},
 g_apfkuchen(g){const f=M('#e9dcc6',{roughness:.3});g.add(mesh(geo('kuchform',()=>gridGeo(16,96,(u,v,k)=>{const a=-v*TAU,P=[[0,0],[.21,0],[.28,.075],[.29,.078],[.27,.06],[0,.03]],t=u*5,i=Math.min(4,Math.floor(t)),q=t-i,r=lerp(P[i][0],P[i+1][0],q),y=lerp(P[i][1],P[i+1][1],q),w=.5+.5*Math.cos(a*24);k.set('#c9684a').multiplyScalar(.88+.16*w);return[Math.cos(a)*r*(1+.018*w*(r>.2?1:0)),y,Math.sin(a)*r*(1+.018*w*(r>.2?1:0))]})),VGL));g.add(mesh(geo('apffuell',()=>gridGeo(16,60,(u,v,k)=>{const a=-v*TAU,r=.262*u,n=.5+.5*Math.sin(Math.cos(a)*r*46+2)*Math.sin(Math.sin(a)*r*52);k.set('#a85f16').lerp(C('#d99c36'),n);return[Math.cos(a)*r,.085+.028*(1-u*u)+.012*n,Math.sin(a)*r]})),VGL));
  for(let i=0;i<14;i++){const a=i*2.4,d=.062*Math.sqrt(i),m=mesh(spalte('#d9a03c','#f3d07a'),VGL,Math.cos(a)*d,.106-d*.05,Math.sin(a)*d,false);m.rotation.set(.5,i*1.9,.2);m.scale.setScalar(.62);g.add(m)}
  const G=(key,A,B,h0)=>{const P=[];for(let j=0;j<=14;j++){const t=j/14,x=lerp(A[0],B[0],t),z=lerp(A[1],B[1],t),d=Math.hypot(x,z)/.27;P.push(V3(x,.098+.04*(1-d*d)+h0*Math.cos(j*PI),z))}g.add(mesh(strand('gitt'+key,P,()=>.0215,{n:34,seg:10,flat:.42}),MC.teig||(MC.teig=new THREE.MeshStandardMaterial({color:C('#b86c20'),roughness:.55}))))};for(let i=-2;i<=2;i++){const c=i*.092,l=Math.sqrt(.268*.268-c*c);G('a'+i,[-l,c],[l,c],.004);G('b'+i,[c,-l],[c,l],-.004)}
  g.add(mesh(geo('kuchrand',()=>gridGeo(12,110,(u,v,k)=>{const a=-v*TAU,b=u*TAU,w=.5+.5*Math.cos(a*22),R=.27+Math.cos(b)*.026*(1+.2*w),y=.093+Math.sin(b)*.024*(.8+.45*w);k.set('#a8611c').lerp(C('#d08e3a'),w*.55).lerp(C('#7a3e10'),smooth3(.5,1,Math.sin(b))*.3*(1-w));return[Math.cos(a)*R,y,Math.sin(a)*R]})),VMA));for(let i=0;i<40;i++){const a=i*2.4,d=.041*Math.sqrt(i),m=mesh(rbox(.007,.004,.007,.001),M('#fff8ea'),Math.cos(a)*d,.147-d*d*.5,Math.sin(a)*d,false);m.rotation.y=i;g.add(m)}},
 g_obst(g){schale(g,'#86b38a',.25,.18);const r=mulberry(21);for(let i=0;i<24;i++){const a=i*2.4,d=.043*Math.sqrt(i),x=Math.cos(a)*d,z=Math.sin(a)*d,y=.205-d*.32+(i%3)*.008;if(i%4===0)erdbHalb(g,x,y+.02,z,.72,a);else if(i%4===1){const m=mesh(spalte('#cf2c1c','#fbeec2'),VGL,x,y+.012,z);m.rotation.set(r()*1.2-1.2,a,.3);m.scale.setScalar(.8);g.add(m)}else if(i%4===2){const m=mesh(spalte('#c9bf45','#fdf6d6'),VGL,x,y+.012,z);m.rotation.set(r()*1.2-1.2,a+1,-.3);m.scale.setScalar(.78);g.add(m)}else wuerfel(g,x,y,z,.95,i%8===3?'#f7edbe':'#f5e29c',r()*3)}g.add(mesh(cyl(.21,.17,.02,30),M('#e0a860',{roughness:.3}),0,.14,0,false));kraut(g,0,.255,0,1.4,.3)}
};
const mkSpeise=k=>baked('sp_'+k,g=>SPEISE[k](g));
const FLC=['#f4705c','#ffc94f','#fff6e6','#f58fa8','#f79a52','#e77aa0'];
function flowerHead(c,s=1){const h=new THREE.Group(),pm=M(c,{roughness:.55,side:THREE.DoubleSide});for(let i=0;i<(c==='#fff6e6'?10:6);i++){const wide=c==='#fff6e6'?1:1.75,p=mesh(geo('pet'+wide+(s<.9?'k':''),()=>{const n=s<.9?11:16,P=[0,.03,.1],K=[1.08,1.06,1.05],I=[],W=.056*wide;for(let i=0;i<=n;i++){const a=i/n*TAU,l=-Math.cos(a),e=wide>1?1-.1*Math.exp(-Math.pow((a-PI)*3.2,2)):1,z=.108+.108*l*e,x=Math.sin(a)*W*(.82+.3*l);P.push(x,.008+.02*Math.max(l,0)-.018*Math.pow(Math.max(l,0),3),z);const f=l<-.3?.66:.8+.3*Math.pow(Math.max(l,0),2);{const q=i%2?.9:1.05;K.push(f*q,f*q*(l<-.3?.86:.97),f*q*(l<-.3?.76:.97))}if(i<n)I.push(0,2+i,1+i)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(P.length/3*2).fill(.5),2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];g.setIndex(I);g.computeVertexNormals()}return g}),pm,0,0,0,false);p.rotation.y=i/(c==='#fff6e6'?10:6)*TAU;h.add(p)}h.add(mesh(s<.9?sph(.05,7,5):sph(.05,10,8),M('#ffc23a',{roughness:.6}),0,.025,0,false));if(s>=.9)for(let i=0;i<9;i++){const a=i/9*TAU;h.add(mesh(sph(.0125,5,4),M(i%2?'#e8902a':'#ffdc6a'),Math.cos(a)*.047,.05,Math.sin(a)*.047,false))}h.scale.setScalar(s);return h}
// Blatt mit Mittelrippe und Seitenadern, wächst nach +z und biegt sich über
const blattGeo=()=>geo('blattA',()=>{const a=C('#4f8428'),b=C('#93bd48'),d=C('#d3e08c');return gridGeo(12,6,(u,v,k)=>{const e=v*2-1,ae=Math.abs(e),w=.2*Math.pow(Math.sin(PI*Math.min(1,.05+u*.95)),.8);k.copy(a).lerp(b,.25+.6*u);if(ae<.1)k.lerp(d,.7);else k.multiplyScalar((Math.round(u*12+ae)%2)?.88:1.06);return[e*w,.75*Math.sin(u*1.9)*.8+ae*w*.45,u*.82]})});
function mkFlower(c){return baked('fl'+c,g=>{const st=M('#6f9a33');g.add(mesh(cyl(.02,.025,.62,6),st,0,.31,0,false));const h=flowerHead(c,1.45);h.position.y=.64;h.rotation.x=.45;g.add(h);for(const s of[-1,1]){const l=mesh(blattGeo(),M('#ffffff',{side:THREE.DoubleSide}),s*.012,.1,0,false);l.rotation.set(0,s*PI/2,0);l.scale.setScalar(.3);g.add(l)}g.add(mesh(sph(.034,8,6),st,0,.615,0,false));const h2=flowerHead(c,.85);h2.position.set(.2,.4,.06);h2.rotation.set(.5,0,-.3);g.add(h2);const s2=mesh(cyl(.014,.014,.3,5),st,.12,.28,.03,false);s2.rotation.z=-.7;g.add(s2)})}
function tulipGeo(){return geo('tulip2',()=>{const pts=[[0,0],[.07,.015],[.115,.07],[.132,.14],[.122,.21],[.1,.26]].map(q=>new THREE.Vector2(q[0],q[1]));const g=new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(9),48);const p=g.attributes.position,K=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y>.15){const ph=Math.atan2(x,z),cc=Math.pow(Math.cos(3*ph),2),t=(y-.15)/.11;p.setY(i,y+.065*t*cc);const k=1-.14*t*(1-cc);p.setX(i,x*k);p.setZ(i,z*k)}{const w=Math.atan2(x,z),q=Math.abs(Math.cos(3*w)),f=(.74+.32*smooth3(0,.22,y))*(1-.3*Math.exp(-Math.pow(q/.13,2))*smooth3(.02,.1,y))*(1+.1*Math.exp(-Math.pow((1-q)/.03,2)))*(Math.floor(i/10)%2?.96:1.04);K.push(f,f*.96,f*.94)}}g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.computeVertexNormals();return g})}
function mkTulip(c){return baked('tu'+c,g0=>{const g=new THREE.Group();g0.add(g);const st=M('#6f9a33');g.add(mesh(cyl(.022,.025,.42,6),st,0,.21,0,false));g.add(mesh(tulipGeo(),M(c,{roughness:.5,side:THREE.DoubleSide}),0,.39,0,false));g.add(mesh(sph(.05,8,6),M('#7a4a20'),0,.47,0,false));
 for(const s of[-1,1]){const l=mesh(geo('tleaf',()=>{const a=C('#4d8636'),b=C('#8fbb54'),d=C('#c3d88a');return gridGeo(12,6,(u,v,k)=>{const e=v*2-1,ae=Math.abs(e),w=.055*Math.pow(Math.sin(PI*Math.min(1,.16+u*.84)),.7);k.copy(a).lerp(b,u*.7+ae*.25);if(ae<.1)k.lerp(d,.55);else if(ae<.8&&ae>.5)k.multiplyScalar(.9);return[e*w,.4*Math.sin(u*1.75)*.92,.05+.2*u*u-(1-ae*ae)*w*.6+.03*u]})}),M('#ffffff',{side:THREE.DoubleSide}),0,0,0,false);l.rotation.y=s*PI/2+.3;g.add(l)}for(let i=0;i<5;i++){const a=i/5*TAU;g.add(mesh(sph(.011,5,4),M('#ffd24a'),Math.cos(a)*.035,.53,Math.sin(a)*.035,false))}g.scale.setScalar(1.45)})}
// Blütenbusch wie rund um das Haus im Logo
function mkBush(i,c){return baked('bush'+i%3+c,g=>{const r=mulberry(50+i%3),b=[];for(let k=0;k<6;k++){const a=k/6*TAU+r();b.push([Math.cos(a)*.34,.2+r()*.12,Math.sin(a)*.3,.25+r()*.08])}b.push([0,.4,0,.32]);g.add(crown(b,'#3f7430','#6f9a36','#b9c64c',16,11,70,.115));
  if(c)for(let k=0;k<15;k++){const a=r()*TAU,t=r()*1.15,h=flowerHead(c==='mix'?FLC[k%6]:k%4?c:'#fff6e6',.62+r()*.3);h.position.set(Math.cos(a)*Math.sin(t)*.62,.22+Math.cos(t)*.5,Math.sin(a)*Math.sin(t)*.58);h.rotation.set(Math.sin(a)*t,0,-Math.cos(a)*t);g.add(h)}})}
// Löwenzahn: gezackte Blattrosette, offene Blüte, Knospe und Pusteblume
const zahnGeo=()=>geo('zahn',()=>{const a=C('#3f7a2a'),b=C('#8cba42'),m=C('#dbe59a');return gridGeo(22,6,(u,v,k)=>{const e=v*2-1,ae=Math.abs(e),z=(u*5.5)%1,b0=.075*Math.pow(Math.sin(PI*Math.min(1,.08+u*.92)),.8)*(.35+.65*Math.min(1,u*1.7)),w=b0*(u>.86?1:.45+.55*Math.pow(z,.8));k.copy(a).lerp(b,.15+.55*u+.3*ae).lerp(m,Math.pow(1-ae,5)*.85*(1-u*.5));return[e*w,.31*Math.sin(u*1.75)*.72+ae*w*.45-.12*u*u*u,.36*u+ae*w*-.35]})});
const strahlGeo=(n,r,h)=>geo('strahl'+n+r,()=>{const a=C('#e79a12'),b=C('#ffd93b');return gridGeo(3,n*4,(u,v,k)=>{const s=Math.abs(Math.sin(v*PI*n)),q=u<.4?u:.4+(u-.4)*(.35+.65*Math.pow(s,.6)),w=v*TAU;k.copy(a).lerp(b,Math.min(1,u*1.3)*(.55+.45*s));return[Math.cos(w)*q*r,h*Math.sin(u*2.1)-u*u*h*.4,Math.sin(w)*q*r]})});
function mkWeed(){return baked('weed',g=>{const gr=M('#7fa63c'),halm=(k,x,y,z,b)=>g.add(mesh(geo('whalm'+k,()=>strand('whalmk'+k,[V3(0,0,0),V3(x*.35+b,y*.5,z*.35),V3(x,y,z)],u=>.0125-.004*u,{n:7,seg:6})),gr));
 for(let i=0;i<12;i++){const o=i>6,l=mesh(zahnGeo(),VC2,0,.004,0,i%2===0);l.rotation.set(o?-.62:-.06-(i%3)*.08,i*2.4,0,'YXZ');l.scale.setScalar(o?.78+(i%2)*.1:.92+(i%3)*.09);g.add(l)}
 const kopf=(x,y,z,rx,rz)=>{const h=new THREE.Group();h.position.set(x,y,z);h.rotation.set(rx,0,rz);g.add(h);return h};
 halm('a',.09,.42,.1,.03);const A=kopf(.09,.42,.1,.42,-.2);A.add(mesh(cone(.036,.05,12),gr,0,-.006,0,false));A.children[0].rotation.x=PI;[[24,.108,.026,.012],[20,.084,.034,.02],[14,.056,.036,.028]].forEach(([n,r,h,y],i)=>{const m=mesh(strahlGeo(n,r,h),VC2,0,y,0,!i);m.rotation.y=i*.4;A.add(m)});const mi=mesh(sph(.02,12,8),M('#f0a51c'),0,.055,0,false);mi.scale.y=.6;A.add(mi);
 halm('b',-.13,.29,.05,-.02);const B=kopf(-.13,.29,.05,.1,.4),kn=mesh(sph(.032,14,10),gr,0,.02,0,false);kn.scale.y=1.35;B.add(kn);const gb=mesh(strahlGeo(14,.056,.036),VC2,0,.045,0,false);gb.scale.set(.42,1,.42);B.add(gb);
 halm('c',-.03,.52,-.09,-.03);const D=kopf(-.03,.52,-.09,0,0),W=M('#fffdf4',{side:THREE.DoubleSide}),S=M('#e9dfc0');D.add(mesh(sph(.024,12,10),M('#a98a52'),0,.0,0,false));
 for(let i=0;i<38;i++){const y=1-(i+.5)/38*1.86,r=Math.sqrt(1-y*y),a=i*2.39996,d=V3(Math.cos(a)*r,y,Math.sin(a)*r),q=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d),s=mesh(cyl(.0014,.0022,.08,3),S,0,0,0,false);s.quaternion.copy(q);s.position.copy(d).multiplyScalar(.052);D.add(s);const t=mesh(geo('pusteschirm',()=>gridGeo(1,14,(u,v)=>{const w=v*TAU,R=u*(Math.round(v*14)%2?.04:.012);return[Math.cos(w)*R,u*.013,Math.sin(w)*R]})),W,0,0,0,false);t.quaternion.copy(q);t.position.copy(d).multiplyScalar(.09);D.add(t)}
 })}
// Jakobsmuschel mit Rippen
function shellGeo(){return geo('shell',()=>{const a=C('#ffe0c0'),b=C('#e98a62'),d=C('#b84f3c'),n=10,F=(u,v)=>{const e=v*2-1,an=e*1.2,rib=Math.pow(Math.abs(Math.cos(e*PI*n/2)),.8),r=.29*u*(1-.1*Math.pow(Math.abs(e),3))*(1+.055*rib*u*u);return[Math.sin(an)*r,.016+.135*Math.pow(Math.sin(Math.pow(u,.62)*PI*.955),.85)*(1-.55*e*e)+.017*rib*Math.sqrt(u),Math.cos(an)*r-.13,rib]};
 return gridGeo(26,80,(u,v,k)=>{const [x,y,z,rib]=F(u,v),band=.5+.5*Math.cos(u*24+Math.sin(v*9)*.5);k.copy(b).lerp(a,clamp(u*.75+.25*rib-.28*band,0,1)).lerp(d,smooth3(.35,0,u)*.75+(1-rib)*.28*u+smooth3(.55,1,band)*.13);return[x,y,z]})})}
function mkShell(){return baked('shell',g=>{const m=M('#ffffff',{roughness:.42,side:THREE.DoubleSide});g.add(mesh(shellGeo(),m));/* Innenseite schließt den Rand */const inn=mesh(shellGeo(),M('#ffe9d8',{roughness:.35,side:THREE.DoubleSide}),0,.004,.0025,false);inn.scale.set(.975,.72,.975);g.add(inn);
 /* Öhrchen am Schloss */for(const s of[-1,1])g.add(mesh(geo('ohr'+s,()=>gridGeo(6,10,(u,v,k)=>{const f=.78+.3*Math.pow(Math.abs(Math.cos(v*PI*4)),.8);k.set('#f0a27e').lerp(C('#fff0dc'),u*.6).multiplyScalar(f);return[s*u*(.115-.035*v),.02+.026*Math.sin(u*2.4)*(1-v*.3)+.004*Math.cos(v*PI*8),-.142+v*(.03+.05*u)]})),m));const sl=mesh(sph(.026,14,10),M('#d98264',{roughness:.45}),0,.03,-.132);sl.scale.set(1.7,.8,.75);g.add(sl)})}
function mkStar(){return baked('seastar',g=>{const o=M('#ee8347',{roughness:.9}),d=M('#ffc58a');for(let i=0;i<5;i++){const a=i/5*TAU,p=mesh(cone(.075,.27,10),o,Math.sin(a)*.14,.04,Math.cos(a)*.14);p.rotation.set(PI/2,0,-a,'YXZ');p.rotation.set(PI/2,a,0,'YXZ');p.scale.z=.55;g.add(p);for(let k=1;k<4;k++)g.add(mesh(sph(.013,6,5),d,Math.sin(a)*.07*k,.085-.012*k,Math.cos(a)*.07*k,false));for(const s of[-1,1])for(let k=1;k<4;k++){const b=a+s*.42/k;g.add(mesh(sph(.0075,5,4),d,Math.sin(b)*.07*k,.072-.011*k,Math.cos(b)*.07*k,false))}}const c=mesh(sph(.1,12,8),o,0,.04,0);c.scale.y=.5;g.add(c)})}
// Fische: eigener Umriss, eigene Zeichnung und strahlige Flossen je Art. h/b = Höhe/Breite, sw = Schwanzgabelung
const FORM={sardine:{h:.155,b:.095,sw:.75},mackerel:{h:.16,b:.115,sw:.95},perch:{h:.235,b:.12,sw:.3},puffer:{h:.31,b:.3,sw:-.15},salmon:{h:.185,b:.115,sw:.35},tuna:{h:.215,b:.165,sw:1.35}};
const schuppTex=canvasTex(256,256,(x,s)=>{x.fillStyle='#f4f4f4';x.fillRect(0,0,s,s);for(let j=0;j<=16;j++)for(let i=-1;i<=16;i++){const X=i*16+(j%2)*8,Y=j*16;x.strokeStyle='rgba(70,80,90,.2)';x.lineWidth=1.6;x.beginPath();x.arc(X,Y,9,-.2,PI+.2);x.stroke();x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.arc(X,Y+2,4,0,TAU);x.fill()}},[1,1]);
function flosse(key,A,B,da,db,h,n,c1,c2,nu=n*4){return geo('flo'+key,()=>{const a=C(c1),b=C(c2);return gridGeo(nu,5,(u,v,k)=>{const st=.5+.5*Math.cos(u*TAU*n),H=h(u)*(1-.07*(1-st)*v),d=da.clone().lerp(db,u);k.copy(a).lerp(b,v*.8).multiplyScalar(.82+.24*st);const q=A.clone().lerp(B,u).addScaledVector(d,H*v);return[q.x,q.y,q.z+.0035*Math.cos(u*TAU*n)*(1-v)]})})}
function fischRoh(id){const g=new THREE.Group(),f=FORM[id],pf=id==='puffer',FM=MC.fisch||(MC.fisch=new THREE.MeshStandardMaterial({vertexColors:true,map:schuppTex,roughness:.3})),PM=M('#ffffff',{roughness:.45}),FL=M('#ffffff',{roughness:.5,side:THREE.DoubleSide});
 const PAL={sardine:['#3f6f86','#a9c6d2','#f4f8f8'],mackerel:['#1f6d78','#8fc0c4','#f6f7f0'],perch:['#5d6e2c','#b9a54a','#f6ecc8'],puffer:['#b98f3a','#efd27c','#fffaec'],salmon:['#6f7f8c','#ec9a8a','#fbeee6'],tuna:['#1c3566','#4a73a8','#eef3f6']}[id],FC={sardine:['#7fa3b2','#c8dade'],mackerel:['#4c8a90','#b5d3cf'],perch:['#c4512c','#ef8a4a'],puffer:['#c98f34','#f3cf74'],salmon:['#a86a66','#efb0a4'],tuna:['#22406f','#5b83b5']}[id],[rk,se,ba]=PAL.map(C);
 // u: Schwanzwurzel → Maul. Umriss hinten schlank, vorne rund zulaufend
 const X=u=>lerp(-.47,.46,u),prof=u=>pf?Math.pow(Math.max(0,1-Math.pow(Math.abs(clamp((u-.57)/(u<.57?.57:.43),-1,1)),2.35)),.5)*(1-.45*smooth3(.2,0,u)):Math.pow(Math.max(0,Math.sin(PI*Math.pow(u*.93+.055,1.3))),.72)*(1-.12*smooth3(.75,1,u)),stiel=pf?.05:.03,hoch=u=>Math.max(stiel*smooth3(1,.9,u),f.h*prof(u)),breit=u=>Math.max(stiel*.55*smooth3(1,.9,u),f.b*prof(u)),buck=u=>id==='perch'?.03*Math.sin(PI*u):0;
 g.add(mesh(geo('fisch'+id,()=>gridGeo(46,36,(u,v,k)=>{const a=v*TAU,c=Math.cos(a),s=Math.sin(a),x=X(u),kopf=smooth3(.69,.73,u),q=c+.1*Math.sin(u*9);
   k.copy(se).lerp(rk,smooth3(.15,.75,q)).lerp(ba,smooth3(-.05,-.62,q));
   if(id==='perch')k.lerp(C('#37471f'),(1-kopf)*smooth3(-.45,.1,q)*smooth3(.35,.75,Math.sin(u*46+.6*c))*.8);
   if(id==='mackerel')k.lerp(C('#0f3a48'),(1-kopf)*smooth3(.2,.45,q)*smooth3(.1,.6,Math.sin(u*78+Math.sin(c*8)*1.3))*.85);
   if(id==='sardine')k.lerp(C('#2f4f60'),(1-kopf)*Math.exp(-Math.pow((q-.3)*7,2))*smooth3(.3,.8,Math.sin(u*62))*.8);
   if(id==='salmon')k.lerp(C('#4a4d56'),smooth3(.3,.6,q)*smooth3(.5,.9,Math.sin(u*71+c*9)*Math.sin(a*11+u*13))*.75);
   if(id==='tuna')k.lerp(C('#e6eef2'),(1-kopf)*smooth3(.05,-.2,q)*smooth3(.6,1,Math.sin(u*50+c*3))*.5);
   if(pf)k.lerp(C('#7a5524'),smooth3(.1,.4,q)*smooth3(.38,.72,Math.sin(u*25+1)*Math.sin(a*6+Math.floor(u*8)*1.7))*.7);
   k.multiplyScalar(1-(pf?.16:.36)*Math.exp(-Math.pow((u-.705-.045*(1-c*c)*(pf?0:1))/.011,2))*smooth3(.85,.55,Math.abs(c)));k.lerp(ba,kopf*.1);
   const r=1+(pf?0:.03*kopf*smooth3(1,.8,u)),bauch=pf?1+.1*smooth3(0,-1,c)*Math.sin(PI*u):1;return[x,c*hoch(u)*r*bauch+buck(u)*Math.max(0,c),s*breit(u)*r]})),pf?PM:FM));
 // Schwanz
 const L=pf?.17:id==='tuna'?.27:.24,sp=pf?.55:id==='tuna'?1.55:id==='perch'?.75:.98;g.add(mesh(flosse('s'+id,V3(-.455,-stiel*.8,0),V3(-.455,stiel*.8,0),V3(-1,-sp,0),V3(-1,sp,0),u=>{const e=Math.abs(u*2-1);return L*(.62+(f.sw>0?.38*Math.pow(e,1.4)*(1+f.sw*.35)-f.sw*.16*(1-e):.2*(1-e*e)))/Math.sqrt(1+sp*sp*e*e*.55)},pf?6:9,FC[0],FC[1]),FL));
 const top=u=>hoch(u)+buck(u)-.012,rf=(key,u0,u1,h,n,down=0,lean=-.7,Z=0)=>{const s=down?-1:1,N=6;g.add(mesh(geo('rf'+id+key,()=>{const a=C(FC[0]),b=C(FC[1]);return gridGeo(n*4,4,(u,v,k)=>{const uu=lerp(u1,u0,u),st=.5+.5*Math.cos(u*TAU*n),H=h(u)*(1-(Z?.28:.08)*(1-st)*v),y0=down?-(pf?hoch(uu)*1.05:hoch(uu))+.014:top(uu);k.copy(a).lerp(b,v*.75).multiplyScalar(.82+.24*st);return[X(uu)+lean*H*v,y0+s*H*v,.003*Math.cos(u*TAU*n)*(1-v)]})}),FL))};
 const bg=(m,o=.12)=>u=>m*Math.pow(Math.sin(PI*Math.min(1,o+u*(1-o))),.7);
 if(pf){rf('r',.2,.38,bg(.12),6);rf('b',.18,.32,bg(.1),5,1)}
 else if(id==='perch'){rf('r',.44,.72,bg(.15),8,0,-.45,1);rf('r2',.2,.4,bg(.12),6);rf('b',.2,.36,bg(.11),5,1);rf('b2',.55,.64,bg(.12,.3),4,1,-1)}
 else if(id==='tuna'||id==='mackerel'){const T=id==='tuna';rf('r',.52,.7,bg(T?.12:.1),7,0,-.7,1);rf('r2',.36,.45,u=>(T?.2:.09)*(1-u*.75),4,0,-1.1);rf('b',.33,.42,u=>(T?.2:.09)*(1-u*.75),4,1,-1.1);for(let i=0;i<5;i++)for(const s of[1,-1]){const u=.31-i*.055,c=mesh(cone(.012,.04,5),M(T?'#f2c33a':'#5f9698'),X(u),s*(hoch(u)+.008),0,false);c.rotation.z=s>0?.95:PI-.95;c.scale.z=.35;g.add(c)}rf('b2',.6,.67,bg(.07,.3),3,1,-1)}
 else{rf('r',id==='salmon'?.44:.42,id==='salmon'?.6:.55,bg(.12,.2),7);rf('b',.2,.33,bg(.08,.2),5,1);rf('b2',.45,.52,bg(.075,.3),4,1,-1);if(id==='salmon')rf('f',.2,.25,bg(.05,.2),2,0,-1.2)}
 // Brustflossen, Augen, Maul
 const ue=pf?.83:.845,ye=pf?.075:hoch(ue)*.3,ze=breit(ue)*Math.sqrt(Math.max(.1,1-Math.pow(ye/hoch(ue),2))),re=pf?.056:id==='tuna'?.032:id==='sardine'?.034:.036;
 for(const s of[-1,1]){const up=.645,zp=breit(up)*.95;g.add(mesh(flosse('p'+id+s,V3(X(up),pf?-.03:-hoch(up)*.12,s*zp),V3(X(up)-.01,pf?-.12:-hoch(up)*.42,s*zp*.93),V3(-1,.12,s*(pf?.75:.45)),V3(-.75,-.55,s*(pf?.75:.4)),bg(id==='tuna'?.21:pf?.15:.15,.3),6,FC[0],FC[1]),FL));
  const o=new THREE.Group();o.position.set(X(ue),ye,s*ze*(pf?.97:.99));o.rotation.y=pf?-s*.55+(s<0?PI:0):-s*.16+(s<0?PI:0);g.add(o);const A=(r,z,c,rr,q)=>{const m=mesh(sph(1,18,12),M(c,{roughness:rr}),0,0,z,false);m.scale.set(r,r,r*q);o.add(m)};A(re*1.14,0,pf?'#c79a48':'#e9e4d4',.5,.34);A(re,.006*re/.036,id==='perch'?'#e8a53a':id==='tuna'?'#d8dfe4':'#f0d88a',.3,.4);A(re*.64,.0145*re/.036,'#14100e',.12,.44);const gl=mesh(sph(1,8,6),M('#ffffff',{roughness:.2}),re*.2,re*.24,re*.64,false);gl.scale.setScalar(re*.16);o.add(gl)}
 if(pf){for(const s of[1,-1]){const m=mesh(tor(.032,.0145,PI,8,14),M('#e9a78a',{roughness:.5}),.465,-.012+s*.001,0,false);m.rotation.set(s>0?0:PI,PI/2,0,'YXZ');m.scale.y=.75;g.add(m)}
  for(let i=0;i<64;i++){const y=1-(i+.5)/64*2,r=Math.sqrt(1-y*y),a=i*2.39996,ux=.5+r*Math.cos(a)*.3,c=y,s=r*Math.sin(a);if(Math.abs(s)+Math.abs(c)<.3)continue;const n=Math.hypot(c,s),P=V3(X(ux),c/n*hoch(ux)*(c<0?1.06:1),s/n*breit(ux)),d=V3((ux-.52)*1.1,c/n,s/n).normalize(),k=mesh(cone(.011,.055,6),M(c>.1?'#d9b45c':'#fff3d6'),0,0,0,false);k.position.copy(P).addScaledVector(d,.02);k.quaternion.setFromUnitVectors(V3(0,1,0),d.lerp(V3(-1,0,0),.25).normalize());g.add(k)}}
 else{const pts=[];for(let i=0;i<=8;i++){const e=i/8*2-1,q=.93+.055*(1-e*e),y=-hoch(q)*.28-.01*e*e;pts.push(V3(X(q)+.004,y,Math.sign(e)*Math.abs(Math.sin(e*PI/2))*breit(q)*1.0))}g.add(mesh(geo('maul'+id,()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,.0048,6)),M('#5c3a34'),0,0,0,false))}
 return g}
function mkFish(id){const it=ITEMS[id];return baked('fish'+id,g=>{const f=fischRoh(id);f.scale.setScalar(it.s);g.add(f)})}
// Schmetterlinge: Vorder- und Hinterflügel mit gemalter Zeichnung je Art, Körper mit Brust, Hinterleib, Fühlern
const VFL=[[0,.05],[.06,.16,.2,.335,.325,.345],[.385,.345,.375,.27,.352,.21],[.325,.14,.3,.07,.265,.015],[.18,-.005,.08,-.01,0,-.015]],HFL=[[0,.02],[.1,.045,.22,.04,.275,-.02],[.335,-.09,.32,-.2,.255,-.265],[.2,-.32,.12,-.3,.085,-.24],[.05,-.17,.02,-.09,0,-.05]];
function flTex(id){return geo('flT'+id,()=>canvasTex(256,256,(x,s)=>{const it=ITEMS[id],X=q=>q/.4*s,Y=q=>(1-(q+.33)/.7)*s,weg=P=>{x.beginPath();x.moveTo(X(P[0][0]),Y(P[0][1]));for(const q of P.slice(1))x.bezierCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3]),X(q[4]),Y(q[5]));x.closePath()},hx=(c,b,q)=>'#'+C(c).lerp(C(b),q).getHexString(),fleck=(a,b,r,c,e=1)=>{x.fillStyle=c;x.beginPath();x.ellipse(X(a),Y(b),r/.4*s*e,r/.7*s,0,0,TAU);x.fill()};
 const st={white:['#fffef4','#f4f1e2','#8d9296',.012],lemon:['#fff49a','#f7d93a','#c9a82a',.008],peacock:['#8e2a1a','#d2502c','#3a211a',.026],morpho:['#8fdcff','#1f7df0','#0d1a3c',.036]}[id];
 for(const [P,o] of[[HFL,[.0,-.02]],[VFL,[0,.02]]]){const vf=P===VFL;x.save();weg(P);x.clip();const G=x.createRadialGradient(X(o[0]),Y(o[1]),4,X(o[0]),Y(o[1]),s*.86);G.addColorStop(0,id==='white'?'#ece6c4':hx(st[0],'#3a2418',.25));G.addColorStop(.22,st[0]);G.addColorStop(.85,st[1]);G.addColorStop(1,hx(st[1],st[2],.4));x.fillStyle=G;x.fillRect(0,0,s,s);
  // Zelle und Adern
  x.strokeStyle=id==='morpho'?'rgba(10,30,80,.5)':id==='peacock'?'rgba(50,18,10,.5)':'rgba(130,110,60,.38)';x.lineWidth=1.5;const n=8;for(let i=0;i<=n;i++){const a=vf?lerp(1.12,-.02,i/n):lerp(.12,-1.35,i/n),mx=.14*Math.cos(a),my=.14*Math.sin(a);x.beginPath();x.moveTo(X(o[0]),Y(o[1]));x.quadraticCurveTo(X(mx*.9),Y(o[1]+my*.65),X(mx),Y(o[1]+my));x.lineTo(X(.5*Math.cos(a*1.04)),Y(o[1]+.5*Math.sin(a*1.04)));x.stroke()}
  // Saum
  x.strokeStyle=st[2];x.lineWidth=st[3]/.4*s*.45;weg(P);x.stroke();x.lineWidth=st[3]/.4*s*2;x.lineCap='round';x.beginPath();x.moveTo(X(P[1][4]),Y(P[1][5]));for(const q of P.slice(2,4))x.bezierCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3]),X(q[4]),Y(q[5]));x.stroke();
  if(id==='white'){if(vf){x.fillStyle='#5c6166';x.beginPath();x.moveTo(X(.22),Y(.37));x.quadraticCurveTo(X(.31),Y(.29),X(.37),Y(.19));x.lineTo(X(.42),Y(.4));x.fill();fleck(.225,.16,.02,'#5c6166');fleck(.2,.07,.018,'#5c6166')}else fleck(.17,-.02,.02,'#777b7e')}
  if(id==='lemon')fleck(vf?.17:.16,vf?.16:-.12,.0135,'#ea7a22');
  if(id==='peacock'){if(vf){for(const [a,b,c] of[[.13,.2,.03],[.2,.275,.03]])fleck(a,b,c,'#2a1712',.8);fleck(.165,.24,.018,'#f2cf7a');fleck(.29,.265,.058,'#f0c765');fleck(.292,.26,.044,'#4a1c16');fleck(.297,.258,.033,'#4d7fd6');fleck(.3,.252,.017,'#1d1a2c');for(const [a,b] of[[.31,.17],[.292,.125],[.27,.085]])fleck(a,b,.008,'#dfe9ff')}else{fleck(.215,-.1,.07,'#e9d3a6');fleck(.217,-.1,.058,'#251512');fleck(.22,-.1,.038,'#4a74cc');fleck(.222,-.104,.017,'#1a1422');fleck(.232,-.088,.008,'#e8f0ff')}}
  if(id==='morpho'){const L=vf?[[.345,.29],[.348,.24],[.328,.18],[.303,.12],[.28,.06]]:[[.295,-.06],[.302,-.12],[.285,-.19],[.245,-.245],[.185,-.272]];for(const [a,b] of L){fleck(a-.004,b,.0085,'#eaf6ff')}if(vf){x.fillStyle='rgba(13,26,60,.92)';x.beginPath();x.moveTo(X(.2),Y(.36));x.quadraticCurveTo(X(.31),Y(.3),X(.35),Y(.2));x.lineTo(X(.42),Y(.4));x.fill();fleck(.31,.312,.011,'#eaf6ff');fleck(.283,.322,.007,'#eaf6ff')}}
  // zarter Schuppenglanz zur Mitte hin
  const g2=x.createLinearGradient(0,Y(.2),s,Y(-.1));g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(.45,'rgba(255,255,255,.2)');g2.addColorStop(.7,'rgba(255,255,255,0)');x.fillStyle=g2;x.fillRect(0,0,s,s);x.restore()}}))}
function mkBfly(id){const it=ITEMS[id],g=new THREE.Group(),wm=MC['wing'+id]||(MC['wing'+id]=new THREE.MeshStandardMaterial({map:flTex(id),side:THREE.DoubleSide,roughness:.55,emissive:C(it.c),emissiveIntensity:.1}));
 const wg=geo('wing',()=>{const pos=[],uv=[],ix=[];for(const [P,z] of[[HFL,-.004],[VFL,.004]]){const s=new THREE.Shape();s.moveTo(...P[0]);for(const q of P.slice(1))s.bezierCurveTo(...q);const O=s.getPoints(12),b=pos.length/3,n=O.length,m=[.09,P===VFL?.1:-.08];for(let r=0;r<=4;r++)for(const q of O){const e=r/4,x=lerp(m[0],q.x,e),y=lerp(m[1],q.y,e);pos.push(x,y,z+.028*Math.sin(Math.min(1,x/.36)*2.6)+.006*Math.sin(y*30));uv.push(x/.4,(y+.33)/.7)}for(let r=0;r<4;r++)for(let i=0;i<n;i++){const a=b+r*n+i,c=b+r*n+(i+1)%n;ix.push(a,a+n,c,c,a+n,c+n)}}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(ix);q.computeVertexNormals();return q});
 const wings=[];for(const s of[-1,1]){const p=new THREE.Group(),w=new THREE.Mesh(wg,wm);p.position.x=s*.008;w.rotation.x=-PI/2;w.scale.x=s;p.add(w);g.add(p);wings.push(p)}
 const kf={white:'#5b5a58',lemon:'#8a7a4a',peacock:'#4a2c20',morpho:'#23222c'}[id];g.add(baked('leib'+id,k=>{const fell=T(kf,'fur'),glatt=M('#1d1512',{roughness:.25});
  k.add(mesh(geo('hinterl'+id,()=>{const a=C(kf),b=C(kf).lerp(C('#fff0cf'),.45);return gridGeo(20,12,(u,v,c)=>{const w=v*TAU,r=.023*Math.pow(Math.sin(PI*Math.min(1,.12+u*.87)),.6)*(1+.06*Math.cos(u*44));c.copy(a).lerp(b,smooth3(.2,.9,Math.cos(u*44))*.7);return[Math.cos(w)*r,-.004-u*u*.018+Math.sin(w)*r,.02+u*.19]})}),M('#ffffff',{side:THREE.DoubleSide}),0,0,0,false));
  const br=mesh(sph(.031,14,10),fell,0,.004,-.02,false);br.scale.set(.95,.95,1.5);k.add(br);k.add(mesh(sph(.021,12,10),fell,0,.004,-.078,false));for(const s of[-1,1]){k.add(mesh(sph(.0115,10,8),glatt,s*.0155,.008,-.086,false));
   k.add(mesh(geo('fuehler'+s,()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(s*.008,.016,-.09),V3(s*.035,.05,-.14),V3(s*.075,.068,-.205)]),10,.0032,5)),glatt,0,0,0,false));const e=mesh(sph(.0075,8,6),glatt,s*.077,.069,-.21,false);e.scale.z=1.6;k.add(e);
   for(let i=0;i<3;i++){const b=mesh(cyl(.0022,.003,.05,4),glatt,s*.028,-.028,-.045+i*.025,false);b.rotation.set((i-1)*.5,0,s*.65);k.add(b)}}}));g.userData={wings};return g}
// Obst: echte Umrisse mit Stielgrube und Blütenansatz, Schale mit Farbverlauf, feinen Streifen und Punkten
const obstTex=canvasTex(256,256,(x,s)=>{const r=mulberry(31);x.fillStyle='#e9e9e9';x.fillRect(0,0,s,s);for(let i=0;i<170;i++){const X=r()*s,Y=r()*s,l=30+r()*90;x.strokeStyle=r()<.5?'rgba(255,255,255,.07)':'rgba(120,105,95,.03)';x.lineWidth=1+r()*2.5;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(r()-.5)*5,Y+l);x.stroke()}for(let i=0;i<150;i++){x.fillStyle=i%3?'rgba(255,255,250,.45)':'rgba(140,105,60,.16)';x.beginPath();x.arc(r()*s,r()*s,.9+r()*.9,0,TAU);x.fill()}},[1,1]);
const APFEL=[[0,.084],[.022,.096],[.05,.128],[.09,.145],[.138,.122],[.168,.062],[.17,-.008],[.15,-.078],[.108,-.13],[.064,-.147],[.028,-.136],[0,-.124]],BIRNE=[[0,.194],[.018,.206],[.042,.202],[.062,.176],[.074,.134],[.09,.082],[.118,.024],[.146,-.036],[.153,-.09],[.134,-.144],[.088,-.178],[.044,-.183],[.018,-.171],[0,-.165]];
function obstGeo(k,nu,nv){return geo('obst'+k+nu,()=>{const ap=k==='apple',cu=new THREE.SplineCurve((ap?APFEL:BIRNE).map(q=>new THREE.Vector2(q[0],q[1]))),q=new THREE.Vector2(),rot=C('#c4121c'),tief=C('#8f0d1c'),gelb=C('#f0b23c'),gr=C('#a9b83a'),bg=C('#dcc436'),bh=C('#f0dc62'),wange=C('#e2823a'),braun=C('#8a6330');
 return surf(nu,nv,(u,v,o,c,w)=>{cu.getPoint(u,q);w[0]=v*2;w[1]=u;const a=-v*TAU,r0=Math.max(0,q.x),oben=smooth3(ap?.5:.4,0,u),unten=smooth3(.62,1,u),s=.5+.5*Math.sin(a-.6),fein=.5*Math.sin(a*17+Math.sin(a*5)*2)+.5*Math.sin(a*29+u*4);
  let r=r0*(1+(ap?.022+.045*unten+.02*oben:.012)*Math.cos(a*5+.4)*(ap?1:.6)+.018*Math.sin(a+1)),y=q.y,x=0;if(ap){y+=.01*Math.sin(a+.8)*(1-unten)+.008*Math.cos(a*5+.4)*unten*smooth3(0,.05,r0)}else x=.028*Math.pow(smooth3(.5,0,u),1.4);
  if(ap){c.copy(rot).lerp(tief,s*.55*(1-oben*.5)).lerp(gelb,clamp(smooth3(.45,1,1-s)*.2+oben*.3+unten*.2+fein*.07*(1-s*.6),0,.7)).lerp(gr,smooth3(.17,.05,u)*.75);c.lerp(braun,smooth3(.09,0,u)*.6+smooth3(.95,1,u)*.8)}
  else{c.copy(bg).lerp(bh,1-s).lerp(gr,oben*.4+unten*.18).lerp(wange,Math.pow(s,2.4)*smooth3(.2,.55,u)*(1-unten*.6)*.72+Math.max(0,fein)*.05);c.lerp(braun,smooth3(.1,0,u)*.55+smooth3(.92,1,u)*.75)}
  o.set(Math.cos(a)*r+x,y,Math.sin(a)*r)})})}
const obstBlatt=()=>geo('obstblatt',()=>{const a=C('#4f8a2c'),b=C('#93b83e'),m=C('#d9e28c');return gridGeo(12,6,(u,v,k)=>{const e=v*2-1,ae=Math.abs(e),w=.042*Math.pow(Math.sin(PI*(.03+u*.97)),.75)*(1-.25*u);k.copy(a).lerp(b,u*.5+ae*.3).lerp(m,Math.pow(1-ae,4)*.7);return[.17*u,.05*Math.sin(u*2.3)-.02*u+ae*w*.3,e*w]})});
function mkFruitRaw(k,fein=false){const g=new THREE.Group(),ap=k==='apple',y0=ap?.15:.185,FM=MC.fruit||(MC.fruit=new THREE.MeshStandardMaterial({vertexColors:true,map:obstTex,roughness:.3}));g.add(mesh(obstGeo(k,fein?34:16,fein?48:22),FM,0,y0,0));
 const x0=ap?0:.028,ys=y0+(ap?.078:.188);g.add(mesh(geo('obststiel'+k+fein,()=>strand('obststielk'+k+fein,ap?[V3(0,ys,0),V3(.006,ys+.06,0),V3(.028,ys+.125,.006)]:[V3(x0,ys,0),V3(x0+.012,ys+.05,0),V3(x0-.004,ys+.115,.006)],u=>.0085+.006*Math.pow(u,5)+.004*Math.pow(1-u,6),{n:fein?10:5,seg:fein?10:6})),M('#6e4526')));
 for(let i=0;i<(fein?5:0);i++){const a=i/5*TAU,s=mesh(cone(.009,.03,5),M('#5a3d22'),Math.cos(a)*.013,y0-(ap?.133:.175),Math.sin(a)*.013,false);s.rotation.set(Math.sin(a)*-2.4,0,Math.cos(a)*2.4);g.add(s)}
 const l=mesh(obstBlatt(),VC2,x0+.012,ys+.07,.002);l.rotation.set(.15,-.45,.12);g.add(l);if(fein&&ap){const l2=mesh(obstBlatt(),VC2,x0+.01,ys+.06,-.002);l2.rotation.set(-.1,2.5,.25);l2.scale.setScalar(.72);g.add(l2)}return g}
const mkFruit=k=>baked('fruit'+k,g=>g.add(mkFruitRaw(k,true)));
// Gedrehtes Seil um eine geschlossene oder offene Linie; q = Querrichtung, zu = geschlossen
function seilGeo(P,q,R,n,wind,zu){const cu=new THREE.CatmullRomCurve3(P,zu),Q=cu.getSpacedPoints(n);return surf(n,12,(u,v,o,k,w)=>{const i=Math.round(u*n),c=Q[zu?i%n:i],a=v*TAU,t=(zu?Q[(i+1)%n]:Q[Math.min(n,i+1)]).clone().sub(zu?Q[(i+n-1)%n]:Q[Math.max(0,i-1)]).normalize(),N=V3(0,0,0).crossVectors(t,q).normalize(),B=V3(0,0,0).crossVectors(N,t),f=Math.cos(a*3+u*TAU*wind),r=R*(1+.17*f);o.copy(c).addScaledVector(B,Math.cos(a)*r).addScaledVector(N,Math.sin(a)*r);const h=.8+.26*f;k.setRGB(h,h*.98,h*.94);w[0]=v;w[1]=u*wind*.2})}
// Holzbündel: drei Scheite mit Rinde und Jahresringen, von zwei doppelt gewickelten Seilen gehalten
function mkLog(){return baked('log',g=>{const R=.15,SCH=[[.395,0,.015,.35],[.14,.151,-.012,.335],[.14,-.151,.02,.345]],hell=C('#f4d6a2'),ring=C('#cf9656'),rand=C('#a86f3c'),SEIL=T('#dcb87c','weave',{side:THREE.DoubleSide}),HOLZ=M('#ffffff',{roughness:.8}),wob=(a,i)=>1+.022*Math.sin(a*3+i*2)+.016*Math.sin(a*7+i);
 SCH.forEach(([y,z,x,L],i)=>{g.add(mesh(geo('scheit'+i,()=>gridGeo(12,28,(u,v,k)=>{const a=v*TAU,X=(u*2-1)*L,e=Math.pow(Math.abs(u*2-1),18),r=R*wob(a,i)*(1-.03*e)+.0025*Math.sin(X*31+a*2);const f=.9+.1*Math.cos(a)-.22*e;k.setRGB(f,f,f);return[X,Math.cos(a)*r,Math.sin(a)*r]})),barkM,x,y,z));
  for(const s of[-1,1])g.add(mesh(geo('schnitt'+i+s,()=>gridGeo(16,28,(u,v,k)=>{const a=v*TAU*-s,q=u/.9,W=wob(a,i),riss=u<.86&&Math.abs(Math.sin(a*1.5+i*1.3))<.05*u*2?.72:1;if(u>.9)k.copy(rand).multiplyScalar(.75);else k.copy(hell).lerp(ring,Math.pow(.5+.5*Math.cos((q*5.2+.12*Math.sin(a*2+i))*TAU),2)*.75).lerp(rand,smooth3(.88,1,q)*.7);k.multiplyScalar(riss);const r=R*u*W*.985;return[s*(L-(u>.93?0:.006)+(u<.9?.004*(1-u):0)),Math.cos(a)*r+(1-u)*.012,Math.sin(a)*r]})),HOLZ,x,y,z,false))});
 // Aststumpf mit Blatt
 const st=mesh(cyl(.03,.045,.1,14),barkM,.02,.53,.075);st.rotation.x=.55;g.add(st);const sf=mesh(cyl(.026,.026,.008,14),M('#e9c48c'),.02,.573,.101,false);sf.rotation.x=.55;g.add(sf);
 for(const [a,sc] of[[.5,1],[2.3,.78]]){const l=mesh(geo('holzblatt',()=>gridGeo(8,6,(u,v,k)=>{const e=v*2-1,b=.038*Math.sin(PI*Math.pow(u,.75));k.set('#6f9c34').lerp(C('#b3c955'),Math.pow(1-Math.abs(e),4)*.8+u*.15);return[e*b,.03*Math.sin(u*2.6)+Math.abs(e)*.008,u*.13]})),VC2,.02,.545,.075,false);l.rotation.y=a;l.scale.setScalar(sc);g.add(l)}
 // Seile: liegen auf den Scheiten auf und spannen sich dazwischen
 const lauf=x=>{const P=[],r=R+.013,W=[-59.4,59.4,180,300.6].map(q=>q*PI/180);for(let i=0;i<3;i++){const [y,z]=SCH[i],n=i?7:8;for(let k=0;k<=n;k++){const a=lerp(W[i],W[i+1],k/n);P.push(V3(x,y+Math.cos(a)*r,z+Math.sin(a)*r))}const e=P[P.length-1],[y2,z2]=SCH[(i+1)%3],b=W[i+1],f=V3(x,y2+Math.cos(b)*r,z2+Math.sin(b)*r);for(const q of[.33,.67]){const m=e.clone().lerp(f,q);m.y-=Math.cos(b)*.007;m.z-=Math.sin(b)*.007;P.push(m)}}return P};
 for(const x of[-.18,.17]){for(const s of[-1,1])g.add(mesh(geo('seil'+x+s,()=>seilGeo(lauf(x+s*.0185),V3(1,0,0),.0175,96,19,true)),SEIL));
  // Knoten: quer über beide Windungen gelegt, zwei Enden hängen herab
  const a=.62,ny=Math.cos(a),nz=Math.sin(a),K=V3(x,.395+ny*.163,nz*.163),q=(X,h,t)=>V3(K.x+X,K.y+ny*h-nz*t,K.z+nz*h+ny*t);
  g.add(mesh(geo('knot'+x,()=>{const P=[];for(let i=0;i<10;i++){const w=i/10*TAU;P.push(q(Math.cos(w)*.036,.002+Math.sin(w)*.03,Math.sin(w*1+.6)*.008))}return seilGeo(P,V3(0,-nz,ny),.0165,26,5,true)}),SEIL));
  g.add(mesh(geo('knota'+x,()=>seilGeo([q(-.034,.006,-.03),q(-.012,.034,-.012),q(.012,.036,.012),q(.034,.006,.03)],V3(ny,0,0).add(V3(0,-nz*.6,ny*.6)).normalize(),.0165,14,2.5)),SEIL));
  for(const s of[-1,1]){const E=[q(s*.02,.016,s*.012),q(s*.045,.026,.03),q(s*.062,.012,.075),q(s*(s>0?.058:.075),.012,.115+(s>0?.03:0))];g.add(mesh(geo('ende'+x+s,()=>seilGeo(E,V3(1,0,0),.0145,20,4)),SEIL));const e=E[3],d=e.clone().sub(E[2]).normalize();for(let i=0;i<7;i++){const f=mesh(cyl(.0012,.004,.04,5),SEIL,0,0,0,false),w=i/7*TAU,dd=d.clone().add(V3(Math.cos(w)*.32,Math.sin(w)*.2,Math.sin(w)*.3)).normalize();f.quaternion.setFromUnitVectors(V3(0,1,0),dd);f.position.copy(e).addScaledVector(dd,.014);g.add(f)}}}
 })}
function mkStone(){return baked('stone',g=>{[[0,.15,0,.36,.3],[.26,.09,.12,.2,.2],[-.24,.08,.14,.18,.17]].forEach(([x,y,z,s,h],i)=>{const m=mesh(rockGeo(),ROCKM,x,y,z);m.scale.set(s,h,s*.95);m.rotation.y=i*2;g.add(m)});moss(g,-.03,.34,0,.13);moss(g,.29,.2,.12,.07);for(let i=0;i<7;i++){const a=i*.95+.3,m=mesh(rockGeo(),ROCKM,Math.cos(a)*(.34+(i%3)*.05),.02,Math.sin(a)*(.3+(i%2)*.06));m.scale.setScalar(.045+(i%3)*.014);m.rotation.y=i;g.add(m)}})}
function mkTool(k){const o=new THREE.Group();o.add(baked('tool'+k,g=>{const wd=M(WOOD),wrap=M('#e8d3a4'),band=(y,r)=>{for(let i=0;i<4;i++){const t=mesh(tor(r,.011,TAU,6,14),wrap,0,y+i*.022,0,false);t.rotation.x=PI/2;g.add(t)}};
 if(k==='axe'){g.add(mesh(cyl(.028,.036,.72,10),wd,0,.35,0));band(.08,.035);const s=new THREE.Shape();s.moveTo(-.06,.07);s.lineTo(.08,.07);s.quadraticCurveTo(.2,.1,.26,.17);s.quadraticCurveTo(.31,0,.26,-.17);s.quadraticCurveTo(.2,-.1,.08,-.06);s.lineTo(-.06,-.06);s.lineTo(-.06,.07);const q=geo('axeh',()=>{const e=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});e.translate(0,0,-.015);return e});g.add(mesh(q,M('#cdb9a4',{metalness:.25,roughness:.4}),0,.62,0));g.add(mesh(rbox(.1,.15,.075,.02),M('#c9572f'),0,.62,0));g.add(mesh(cyl(.034,.03,.05,10),wd,0,.71,0));g.add(mesh(rbox(.05,.012,.012,.003),M('#8a7a6c'),0,.738,0,false));for(const s of[-1,1]){for(const y of[.58,.66])nagel(g,0,y,s*.038,s>0?'z':'-z',.011,'#f0dcb4');for(let i=0;i<4;i++)g.add(mesh(rbox(.006,.24-i*.03,.004,.001),M(i?'#b7a48f':'#f2ebe0'),.262-i*.022+.012,.62,s*.0275,false))}g.add(mesh(sph(.041,10,8),wd,0,.0,0));const sl=mesh(tor(.04,.007,TAU,6,16),M('#7a4526'),0,-.05,0,false);g.add(sl)}
 if(k==='spade'){g.add(mesh(cyl(.022,.026,.66,12),wd,0,.36,0));band(.2,.03);g.add(mesh(rbox(.2,.034,.04,.015),wd,0,-.03,0));for(const s of[-1,1]){const q=mesh(cyl(.013,.015,.12,8),wd,s*.045,.02,0);q.rotation.z=-s*.85;g.add(q)}
  const st=M('#b9b2ac',{metalness:.28,roughness:.38,side:THREE.DoubleSide});g.add(mesh(geo('spaten',()=>gridGeo(16,14,(u,v,k)=>{const e=v*2-1,w=.115*(u<.62?1:Math.sqrt(Math.max(0,1-Math.pow((u-.62)/.38,2.2)))*.98+.02);k.setScalar(u>.93?1.18:.94+.05*Math.sin(u*40)*(1-Math.abs(e)));return[e*w,.7+u*.32,.035*e*e-.03*Math.sin(u*2.6)]})),st));g.add(mesh(cyl(.03,.034,.17,12),st,0,.68,-.004));g.add(mesh(rbox(.23,.018,.045,.007),st,0,.705,.01));for(const y of[.63,.7])nagel(g,0,y,.032,'z',.009,'#f0dcb4')}
 if(k==='rod'){g.add(mesh(cyl(.012,.026,1.3,8),wd,0,.65,0));band(.02,.03);band(.5,.024);band(.95,.02);const r=mesh(cyl(.06,.06,.05,14),M('#c9572f'),0,.25,.055);r.rotation.x=PI/2;g.add(r);g.add(mesh(sph(.02,8,6),M('#fff0d0'),.04,.25,.09));const t=mesh(tor(.02,.006,TAU,6,12),M('#f6c94a'),0,1.31,0,false);g.add(t);for(const [y,q] of[[.6,.018],[.85,.015],[1.1,.012]]){const o=mesh(tor(q,.004,TAU,5,12),M('#f6c94a'),0,y,.018+q,false);o.rotation.x=PI/2;g.add(o)}stab(g,[0,.28,.1],[0,.6,.034],.0022,M('#fffaf0'));stab(g,[0,.6,.034],[0,1.31,.02],.0022,M('#fffaf0'));for(const z of[.03,.082]){const o=mesh(tor(.058,.007,TAU,6,18),M('#f0b34a'),0,.25,z,false);g.add(o)}stab(g,[0,.25,.09],[.04,.25,.09],.007,M('#f0b34a'));stab(g,[0,1.31,.02],[.03,1.12,.05],.0022,M('#fffaf0'));const bo=mesh(sph(.024,10,8),M('#e0483a'),.03,1.1,.05,false);g.add(bo);g.add(mesh(sph(.0235,10,8),M('#fffaf0'),.03,1.093,.05,false));g.add(mesh(sph(.03,10,8),wd,0,.0,0))}
 if(k==='net'){g.add(mesh(cyl(.02,.026,.9,8),wd,0,.45,0));band(.05,.028);band(.78,.024);const r=mesh(tor(.19,.02,TAU,8,24),M('#c9572f'),0,1.08,0);g.add(r);for(let i=0;i<18;i++){const a=i/18*TAU,t=mesh(tor(.0225,.0045,TAU,4,10),M('#fff4dc'),Math.cos(a)*.19,1.08+Math.sin(a)*.19,0,false);t.rotation.set(PI/2,a,0,'ZYX');t.rotation.set(0,PI/2,0);t.rotation.order='ZYX';t.rotation.z=a+PI/2;g.add(t)}g.add(mesh(sph(.031,10,8),wd,0,0,0));const n=mesh(geo('netc',()=>{const c=new THREE.SphereGeometry(.185,18,10,0,TAU,0,PI/2);c.scale(1,1.7,1);c.rotateX(-PI/2);return c}),MC.net||(MC.net=new THREE.MeshStandardMaterial({color:C('#fff4dc'),transparent:true,opacity:.95,alphaTest:.3,side:THREE.DoubleSide,roughness:.9,map:canvasTex(64,64,x=>{x.clearRect(0,0,64,64);x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(0,0,64,64);x.beginPath();x.moveTo(0,0);x.lineTo(64,64);x.moveTo(64,0);x.lineTo(0,64);x.stroke()},[7,5])})),0,1.08,0);g.add(n)}}));return o}

// ---------- Möbel: Holz, Creme, Terrakotta, Blüten und Laternenlicht ----------
const CREAM='#fff0d4',TERRA='#d5592f',IRON='#5a4334',BLUSH='#f3a08c',LEAF='#86a336';
function legs4(g,w,d,h,m,r=.03){for(const x of[-1,1])for(const z of[-1,1])g.add(mesh(cyl(r*1.25,r*.85,h,10),m,x*w,h/2,z*d))}
const live=o=>{o.userData.live=1;return o};
function glowAt(g,y,s=2,c='#ffc266',x=0,z=0){const p=glow(c,s);p.position.set(x,y,z);g.add(p);nightGlows.push(p);return p}
// kleine Laterne wie am Steg im Logo
function lampAt(g,x,y,z,s=1,gl=true){const f=new THREE.Group();f.position.set(x,y,z);f.scale.setScalar(s);const m=M(IRON);f.add(mesh(cyl(.13,.15,.05,12),m,0,.025,0));f.add(mesh(cyl(.095,.095,.24,12),lampMat,0,.17,0,false));for(let i=0;i<4;i++){const a=i/4*TAU+.78;f.add(mesh(cyl(.013,.013,.25,5),m,Math.cos(a)*.11,.17,Math.sin(a)*.11))}f.add(mesh(cyl(.05,.16,.1,12),m,0,.34,0));f.add(mesh(sph(.03,8,6),m,0,.4,0));for(const [y,r] of[[.055,.128],[.285,.122],[.17,.112]]){const t=mesh(tor(r,.008,TAU,5,16),m,0,y,0,false);t.rotation.x=PI/2;f.add(t)}f.add(mesh(cyl(.028,.04,.07,8),M('#fff0d4'),0,.08,0,false));
 // Henkel: Drahtbügel, der seitlich am Dach in zwei Ösen hängt, oben mit Holzgriff. Der Scheitel bleibt auf .475, daran hängen die Laternen an Haken
 for(const q of[-1,1]){const o=mesh(tor(.017,.006,TAU,6,12),m,q*.137,.322,0,false);f.add(o);f.add(mesh(cyl(.007,.007,.034,6),m,q*.122,.322,0,false)).children.slice(-1)[0].rotation.z=PI/2}
 const h=mesh(tor(.137,.0085,PI,7,26),m,0,.325,0);h.scale.y=1.1;f.add(h);const gr=mesh(cyl(.0165,.0165,.085,10),M(WOOD),0,.475,0);gr.rotation.z=PI/2;f.add(gr);for(const q of[-1,1]){const k=mesh(cyl(.0185,.0185,.01,10),m,q*.043,.475,0,false);k.rotation.z=PI/2;f.add(k)}g.add(f);if(gl)glowAt(g,y+.17*s,1.5*s,'#ffc266',x,z);return f}
// Laterne an einem Eisenhaken vor einem Pfosten (zp = Vorderseite des Pfostens)
function hakenLampe(g,x,y,z,s,zp){const m=M(IRON),h=y+.449*s;stab(g,[x,h,zp-.02],[x,h,z+.03],.009,m,8);stab(g,[x,h,z+.028],[x,h+.035,z+.045],.009,m,8);stab(g,[x,h-.1,zp-.01],[x,h,zp+.07],.007,m,6);g.add(mesh(rbox(.045,.17,.016,.006),m,x,h-.04,zp));return lampAt(g,x,y,z,s)}
function blooms(g,x,y,z,w,n,c){for(let i=0;i<n;i++){const px=x+(n>1?(i/(n-1)-.5)*w:0),l=mesh(sph(.075,10,8),LEAFV2,px,y,z);l.scale.set(1.2,.85,1);g.add(l);const h=flowerHead(c?c:FLC[[3,2,0,5][i%4]],.62);h.position.set(px+.02,y+.06,z+.04);h.rotation.x=.6;g.add(h)}}
const FB={
 kitchen(g){const w=M(WOOD),d=M(DWOOD),cr=M('#f3e3c0'),mi=M('#8dbba3',{roughness:.38}),mi2=M('#77a78e',{roughness:.4}),go=M('#e0a040',{metalness:.45,roughness:.32}),ei=M('#4a4440',{roughness:.45}),st=M('#c9c6bf',{metalness:.45,roughness:.28});
  // Unterbau: Sockel, Schrank rechts, Emailleherd links
  g.add(mesh(rbox(1.8,.09,.46,.02),d,0,.045,-.03));g.add(mesh(rbox(1.0,.76,.54,.03),w,.41,.46,0));g.add(mesh(rbox(.8,.76,.55,.045),mi,-.5,.46,0));
  g.add(mesh(rbox(1.06,.06,.62,.022),woodM('#d79c62'),.42,.875,.01));g.add(mesh(rbox(.82,.05,.6,.02),ei,-.5,.868,.005));
  // Herd: Backofentür mit Fenster, Griff, Drehknöpfe, Herdplatten
  g.add(mesh(rbox(.66,.44,.035,.03),mi2,-.5,.37,.275));g.add(mesh(rbox(.46,.25,.02,.03),go,-.5,.36,.293));g.add(mesh(rbox(.42,.21,.022,.025),M('#5a2c14',{emissive:'#ff8a2e',emissiveIntensity:.42,roughness:.18}),-.5,.36,.2945,false));for(const y of[.32,.39])g.add(mesh(rbox(.4,.006,.004,.001),M('#2c1c12'),-.5,y,.307,false));
  stab(g,[-.76,.555,.33],[-.24,.555,.33],.014,go,12);for(const s of[-1,1]){stab(g,[-.5+s*.22,.555,.29],[-.5+s*.22,.555,.33],.011,go,8);const k=mesh(sph(.02,10,8),go,-.5+s*.265,.555,.33,false);g.add(k)}
  for(let i=0;i<4;i++){const x=-.77+i*.18,k=mesh(cyl(.034,.038,.03,18),cr,x,.735,.29);k.rotation.x=PI/2;g.add(k);const r=mesh(tor(.041,.006,TAU,6,20),go,x,.735,.279,false);g.add(r);const z=mesh(rbox(.008,.034,.012,.003),M('#8a4f29'),x,.738,.307,false);z.rotation.z=(i-1.5)*.4;g.add(z)}
  for(const [x,z,r] of[[-.69,.12,.1],[-.31,.12,.085],[-.69,-.14,.085],[-.31,-.14,.1]]){g.add(mesh(cyl(r,r+.008,.014,30),M('#2f2a28',{roughness:.5}),x,.899,z));for(const q of[.45,.78]){const t=mesh(tor(r*q,.0035,TAU,5,30),M('#6b625c'),x,.9065,z,false);t.rotation.x=PI/2;g.add(t)}}
  // Kochtopf mit Deckel, Pfanne mit Holzgriff
  {const q=new THREE.Group();q.position.set(-.69,.906,-.12);g.add(q);const ro=M('#c9492d',{roughness:.26});q.add(mesh(cyl(.105,.098,.13,32),ro,0,.065,0));q.add(mesh(cyl(.11,.11,.012,32),ro,0,.13,0));const de=mesh(sph(.106,28,10),ro,0,.132,0);de.scale.y=.32;q.add(de);q.add(mesh(sph(.018,10,8),go,0,.176,0));for(const s of[-1,1]){const h=mesh(tor(.026,.008,PI,6,14),ro,s*.104,.1,0,false);h.rotation.set(PI/2,0,s>0?-PI/2:PI/2);q.add(h)}
   const p=new THREE.Group();p.position.set(-.31,.908,.11);p.rotation.y=-.75;g.add(p);p.add(mesh(dreh('pfanne',[[0,.002,'#4a4440'],[.075,.0,'#4a4440'],[.1,.03,'#5a524c'],[.104,.034,'#8a8078'],[.096,.028,'#3a3532'],[.073,.008,'#2f2a28'],[0,.008,'#2f2a28']],34,null,24),MC.pfan||(MC.pfan=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.25,side:THREE.DoubleSide}))));stab(p,[0,.026,.098],[0,.042,.165],.008,ei,8);stab(p,[0,.041,.155],[0,.054,.27],.0125,w,10);const e=mesh(geo('spiegelei',()=>gridGeo(8,30,(u,v,k)=>{const a=-v*TAU,r=.056*u*(1+.13*Math.sin(a*3+1)+.07*Math.sin(a*5));k.set('#fffaf0');if(u>.9)k.set('#ecd2a0');return[Math.cos(a)*r,.0135+.005*(1-u*u),Math.sin(a)*r]})),MC.ei||(MC.ei=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,side:THREE.DoubleSide})),0,0,0,false);p.add(e);const o=mesh(sph(.021,14,10),M('#f0a01e',{roughness:.2}),.004,.02,0,false);o.scale.y=.6;p.add(o)}
  // Schranktüren mit Rahmen, Schublade, Scharniere
  for(const s of[-1,1]){const x=.41+s*.24;g.add(mesh(rbox(.44,.48,.03,.02),cr,x,.34,.278));g.add(mesh(rbox(.33,.37,.014,.012),M('#ead4a6'),x,.34,.294));for(let i=-1;i<2;i++)g.add(mesh(rbox(.005,.35,.004,.001),M('#c9a970'),x+i*.082,.34,.3025,false));g.add(mesh(sph(.021,12,8),go,x-s*.17,.42,.312));for(const y of[.18,.5])g.add(mesh(rbox(.014,.055,.02,.005),go,x+s*.223,y,.29,false));g.add(mesh(rbox(.44,.14,.03,.018),cr,x,.71,.278));const b=mesh(tor(.036,.0075,PI,6,16),go,x,.72,.297);b.rotation.x=.5;b.rotation.z=PI;g.add(b)}
  // Spüle mit Armatur
  {const x=.62;g.add(mesh(rbox(.4,.02,.36,.012),M('#f6efe2',{roughness:.22}),x,.907,.03));g.add(mesh(rbox(.33,.012,.29,.02),M('#b9c4c0',{roughness:.3,metalness:.2}),x,.9145,.03,false));g.add(mesh(rbox(.3,.005,.26,.02),M('#8d9c98',{roughness:.3}),x,.9195,.03,false));g.add(mesh(cyl(.018,.018,.004,14),st,x,.924,.03,false));g.add(mesh(cyl(.022,.028,.03,16),go,x,.92,-.2));g.add(mesh(strand('hahn',[V3(0,0,0),V3(0,.15,0),V3(0,.215,.05),V3(0,.2,.125),V3(0,.165,.135)],()=>.0135,{n:22,seg:10}),go,x,.92,-.2));for(const s of[-1,1]){g.add(mesh(cyl(.012,.014,.045,10),go,x+s*.075,.93,-.2));g.add(mesh(rbox(.05,.012,.014,.005),cr,x+s*.075,.957,-.2))}}
  // Rückwand aus Fliesen und Bord mit Gläsern
  g.add(mesh(rbox(1.84,.52,.03,.012),M('#e6d3ab'),0,1.14,-.27));const F=['#fff4de','#f6e6c6','#fdeed2','#a9ccb6'];for(let i=0;i<13;i++)for(let j=0;j<3;j++)g.add(mesh(rbox(.13,.13,.014,.012),M(F[(i*5+j*3)%7===0?3:(i+j)%3],{roughness:.24}),-.84+i*.14,.97+j*.14,-.252,false));
  g.add(mesh(rbox(1.84,.045,.2,.016),w,0,1.42,-.2));for(const x of[-.78,0,.78]){g.add(mesh(rbox(.035,.13,.03,.01),d,x,1.34,-.235));const b=mesh(rbox(.03,.15,.025,.008),d,x,1.355,-.175);b.rotation.x=.8;g.add(b)}
  stab(g,[-.72,1.335,-.2],[-.06,1.335,-.2],.008,go,8);const lo=M('#c79a62');[[-.62,0],[-.48,1],[-.34,2],[-.2,3]].forEach(([x,t])=>{const q=new THREE.Group();q.position.set(x,1.335,-.2);g.add(q);q.add(mesh(tor(.014,.003,TAU,5,12),go,0,-.012,0,false));stab(q,[0,-.024,0],[0,-.17,0],.0065,t%2?st:lo,8);if(t===0){const m=mesh(sph(.03,14,8),lo,0,-.195,0);m.scale.set(.85,1.15,.35);q.add(m)}else if(t===1){const m=mesh(rbox(.06,.07,.006,.01),st,0,-.2,0);q.add(m);for(let i=-1;i<2;i++)q.add(mesh(rbox(.006,.045,.0065,.001),M('#77706a'),i*.016,-.2,.0005,false))}else if(t===2){for(let i=0;i<5;i++){const a=i/5*PI,m=mesh(tor(.024,.0028,TAU,5,18),st,0,-.2,0,false);m.rotation.y=a;m.scale.y=1.5;q.add(m)}}else{const m=mesh(sph(.034,16,8),st,0,-.19,.0);m.scale.y=.7;q.add(m)}});
  [[-.74,'#c9492d',.05,.11],[-.6,'#e8c27a',.046,.1],[-.46,'#6f9438',.05,.12],[.18,'#d98a2c',.052,.12],[.33,'#a8482a',.046,.1]].forEach(([x,c,r,h],i)=>{g.add(mesh(cyl(r*.93,r*.9,h*.78,20),M(c,{roughness:.5}),x,1.445+h*.39,-.2));g.add(mesh(cyl(r,r*.96,h,20,true),M('#e9f3ee',{transparent:true,opacity:.28,roughness:.08}),x,1.445+h/2,-.2,false));g.add(mesh(cyl(r*.98,r*.98,.022,20),i%2?go:w,x,1.445+h+.008,-.2));g.add(mesh(rbox(r*1.1,h*.32,.004,.002),M('#fff4dc'),x,1.445+h*.42,-.2+r*.985,false))});
  // Teller, Kräutertopf, Brettchen, Geschirrtuch
  for(let i=0;i<4;i++)g.add(mesh(cyl(.082,.06,.012,26),KER(i%2?'#fff6e8':'#a9ccb6'),.56,1.452+i*.0135,-.2));{const t=topf(g,.78,1.443,-.2,.42);for(let i=0;i<14;i++){const a=i*2.4,l=mesh(blattGeo(),VC2,Math.cos(a)*.03,.22+i*.008,Math.sin(a)*.03);l.rotation.set(-.4,a,0,'YXZ');l.scale.setScalar(.24);t.add(l)}}
  {const q=new THREE.Group();q.position.set(.14,.905,.1);q.rotation.y=.2;g.add(q);q.add(mesh(rbox(.24,.02,.17,.009),lo,0,.01,0));tomRoh(q,-.05,.018,-.02,.24,1);moehSch(q,.05,.029,.03,.62);moehSch(q,.075,.029,-.01,.62,.1);moehSch(q,.03,.029,-.035,.62);stab(q,[-.09,.026,.055],[-.03,.026,.055],.0075,d,8);const k=mesh(geo('klinge',()=>{const s=new THREE.Shape();s.moveTo(0,-.014);s.quadraticCurveTo(.07,-.014,.095,.006);s.lineTo(0,.008);s.lineTo(0,-.014);const e=new THREE.ExtrudeGeometry(s,{depth:.002,bevelEnabled:false});e.rotateX(-PI/2);return e}),st,-.03,.025,.055,false);q.add(k)}
  {g.add(mesh(geo('ktuch',()=>gridGeo(14,16,(u,v,k)=>{const e=v*2-1,f=Math.sin(e*7)*.007*u;k.set('#fff6e6');if((u>.68&&u<.74)||(u>.79&&u<.85)||u>.9&&u<.92)k.set('#c9573a');return[-.36+e*.075*(1-.06*u),.572-(u<.12?0:(u-.12)*.27),.33+(u<.12?.018*Math.sin(u/.12*PI/2):.018+f)]})),MC.ktuch||(MC.ktuch=new THREE.MeshStandardMaterial({vertexColors:true,map:tex('weave'),roughness:.9,side:THREE.DoubleSide})),0,0,0))}
  for(const x of[-.86,.86])for(const z of[.2]){nagel(g,x>0?.88:-.86,.13,.276,'z',.011,'#e0a040')}},
 bed(g){const w=M(WOOD),d=M(DWOOD);g.add(mesh(rbox(1,.2,1.9,.06),w,0,.24,0));for(const x of[-.44,.44]){g.add(mesh(cyl(.06,.07,1.12,12),d,x,.56,-.9));g.add(mesh(sph(.085,12,10),d,x,1.15,-.9));g.add(mesh(cyl(.06,.07,.62,12),d,x,.31,.9));g.add(mesh(sph(.08,12,10),d,x,.65,.9))}
  for(let i=0;i<4;i++)g.add(mesh(rbox(.2,.62-Math.abs(i-1.5)*.08,.06,.03),w,-.315+i*.21,.7,-.9));g.add(mesh(rbox(.8,.26,.06,.03),w,0,.42,.9));g.add(mesh(rbox(.9,.18,1.72,.08),M(CREAM),0,.42,0));g.add(mesh(rbox(.95,.15,1.15,.07),new THREE.MeshStandardMaterial({map:patTex('dots',TERRA,'#ffd9a8'),roughness:.95}),0,.49,.32));g.add(mesh(rbox(.96,.17,.2,.08),M(BLUSH),0,.5,-.24));const p=mesh(rbox(.64,.17,.34,.08),M('#fffaf0'),0,.58,-.62);p.rotation.x=.2;g.add(p)},
 table(g){const w=M(WOOD),d=M(DWOOD);g.add(mesh(cyl(.47,.44,.07,32),w,0,.72,0));g.add(mesh(tor(.455,.022,TAU,8,36),d,0,.72,0).rotateX(PI/2));g.add(mesh(cyl(.06,.09,.66,12),d,0,.37,0));for(let i=0;i<3;i++){const a=i/3*TAU,f=mesh(rbox(.34,.07,.09,.03),d,Math.cos(a)*.16,.05,Math.sin(a)*.16);f.rotation.y=-a;g.add(f)}
  g.add(mesh(cyl(.075,.05,.15,14),M(TERRA),.14,.83,.05));blooms(g,.14,.94,.05,.12,3);g.add(mesh(cyl(.05,.04,.07,14),M(CREAM),-.16,.79,.1));g.add(mesh(cyl(.09,.08,.014,16),M(BLUSH),-.16,.76,.1))},
 chair(g){const w=M(WOOD),d=M(DWOOD);g.add(mesh(rbox(.5,.08,.5,.035),w,0,.45,0));legs4(g,.19,.19,.45,d,.035);for(const s of[-1,1])g.add(mesh(cyl(.03,.036,.62,10),d,s*.2,.74,-.21));for(let i=0;i<3;i++)g.add(mesh(rbox(.4,.1,.045,.02),w,0,.64+i*.16,-.21));const c=mesh(geo('sitzk',()=>new THREE.LatheGeometry([[0,.026],[.05,.036],[.12,.05],[.17,.045],[.2,.026],[.212,0],[.2,-.028],[.15,-.04],[0,-.04]].map(a=>new THREE.Vector2(a[0],a[1])).reverse(),28)),M(TERRA),0,.53,.01);g.add(c);const kn=mesh(sph(.024,12,8),M(CREAM),0,.558,.01);kn.scale.y=.6;g.add(kn)},
 sofa(g){const w=M(WOOD),c=M('#8cc7a8'),c2=M('#a9dabd');g.add(mesh(rbox(1.86,.14,.84,.05),w,0,.2,0));legs4(g,.82,.32,.16,M(DWOOD),.05);g.add(mesh(rbox(1.8,.66,.24,.12),c,0,.62,-.32));for(const s of[-1,1]){g.add(mesh(rbox(.22,.42,.82,.1),c,s*.83,.45,0));const e=mesh(cyl(.115,.115,.03,16),w,s*.83,.62,.41);e.rotation.x=PI/2;g.add(e);g.add(mesh(rbox(.72,.2,.62,.09),c2,s*.37,.38,.06));g.add(mesh(sph(.022,8,6),M(CREAM),s*.37,.68,-.19))}
  const p=mesh(rbox(.34,.34,.13,.06),M('#ffc56e'),.5,.64,-.1);p.rotation.set(-.25,-.2,.15);g.add(p);const q=mesh(rbox(.32,.32,.12,.06),M(BLUSH),-.52,.63,-.1);q.rotation.set(-.25,.25,-.12);g.add(q)},
 lamp(g){const d=M(DWOOD);g.add(mesh(cyl(.19,.22,.06,20),d,0,.03,0));g.add(mesh(cyl(.026,.036,1.3,10),d,0,.68,0));g.add(mesh(sph(.05,10,8),M(WOOD),0,.5,0));g.add(mesh(cyl(.17,.33,.36,24,true),MC.shade||(MC.shade=(()=>{const m=lampMat;return m})()),0,1.38,0,false));for(const [y,r] of[[1.2,.33],[1.56,.17]]){const t=mesh(tor(r,.016,TAU,6,28),M(TERRA),0,y,0);t.rotation.x=PI/2;g.add(t)}for(let i=0;i<12;i++){const a=i/12*TAU;g.add(mesh(sph(.017,6,5),M('#ffd48a'),Math.cos(a)*.33,1.16,Math.sin(a)*.33,false))}glowAt(g,1.34,1.7)},
 plant(g){g.add(mesh(cyl(.21,.15,.34,18),M(TERRA),0,.17,0));g.add(mesh(cyl(.235,.225,.08,18),M('#e37a48'),0,.33,0));g.add(mesh(cyl(.19,.19,.02,16),M('#6a4228'),0,.37,0));for(let i=0;i<9;i++){const l=mesh(frondGeo(),VC2,0,.36,0);l.rotation.set(0,i*2.4,.75-(i%3)*.2,'YXZ');l.scale.setScalar(.33+(i%3)*.06);g.add(l)}},
 shelf(g){const w=M(WOOD),d=M(DWOOD);g.add(mesh(rbox(1.8,1.6,.05,.02),d,0,.82,-.19));for(const s of[-1,1]){g.add(mesh(rbox(.09,1.68,.45,.03),w,s*.86,.84,0));g.add(mesh(sph(.06,10,8),d,s*.86,1.7,.1))}[.08,.58,1.09,1.6].forEach(y=>g.add(mesh(rbox(1.74,.06,.43,.025),w,0,y,0)));const r=mulberry(5);
  [.12,.62,1.13].forEach((y,k)=>{let x=-.78;while(x<(k===1?.3:.68)){const bw=.07+r()*.06,bh=.28+r()*.12,b=mesh(rbox(bw,bh,.26,.015),M(pick([TERRA,'#7fae9a','#f0b34a','#86a336','#c9777a',CREAM],r)),x+bw/2,y+bh/2,.02);if(r()<.12)b.rotation.z=-.12;g.add(b);for(const q of[.78,.22,.16])b.add(mesh(rbox(bw+.004,.012,.262,.003),M(k%2?'#f6dc9a':'#fff0d4'),0,bh*(q-.5),.001,false));b.add(mesh(rbox(bw-.02,.004,.24,.001),M('#fff8e8'),0,bh/2+.001,0,false));x+=bw+.012;if(r()<.12)x+=.12}});g.add(mesh(cyl(.09,.065,.13,14),M(TERRA),.55,.69,.03));blooms(g,.55,.79,.03,.14,3);const s=mesh(shellGeo(),VC2,.2,1.66,.02);s.rotation.x=-.9;s.scale.setScalar(.8);g.add(s);lampAt(g,-.5,1.63,.02,.7,false)},
 rug(g){[['#c9683f',.98,.02],[CREAM,.86,.026],['#e9a06f',.78,.03],[CREAM,.5,.034],['#8fae5a',.43,.038]].forEach(([c,r,h])=>g.add(mesh(cyl(r,r,h,48),M(c,{roughness:1}),0,h/2,0,false)));for(let i=0;i<12;i++){const a=i/12*TAU,h=flowerHead(i%2?'#f58fa8':'#fff6e6',.75);h.position.set(Math.cos(a)*.64,.03,Math.sin(a)*.64);h.scale.y=.25;g.add(h)}const h=flowerHead('#f4705c',1.5);h.position.y=.036;h.scale.y=.25;g.add(h);for(let i=0;i<40;i++){const a=i/40*TAU,f=mesh(rbox(.07,.012,.025,.005),M(CREAM),Math.cos(a)*1.0,.008,Math.sin(a)*1.0,false);f.rotation.y=-a;g.add(f)}},
 radio(g){const w=M(WOOD),d=M(DWOOD);g.add(mesh(rbox(.62,.07,.44,.03),w,0,.42,0));legs4(g,.24,.15,.4,d,.028);g.add(mesh(rbox(.54,.36,.24,.1),d,0,.64,0));g.add(mesh(rbox(.47,.29,.02,.05),M(CREAM),0,.64,.12));const sp=mesh(cyl(.105,.105,.02,24),M(TERRA),-.1,.64,.135);sp.rotation.x=PI/2;g.add(sp);for(let i=0;i<4;i++)g.add(mesh(rbox(.17,.012,.012,.004),M('#8a3a1e'),-.1,.58+i*.04,.15,false));g.add(mesh(rbox(.15,.07,.02,.02),lampMat,.13,.7,.135,false));for(const x of[.09,.17]){const k=mesh(cyl(.026,.026,.03,12),M('#f0b34a'),x,.58,.14);k.rotation.x=PI/2;g.add(k)}const a=mesh(cyl(.007,.007,.42,5),M('#e8d3a4'),.2,.98,-.05);a.rotation.z=-.3;g.add(a)},
 aquarium(g){const w=M(WOOD);g.add(mesh(rbox(1.66,.44,.64,.05),w,0,.25,0));for(const s of[-1,1]){g.add(mesh(rbox(.62,.3,.03,.02),M('#d79356'),s*.37,.25,.32));g.add(mesh(sph(.03,8,6),M('#f0b34a'),s*.12,.25,.35))}g.add(mesh(rbox(1.56,.07,.58,.03),M(DWOOD),0,.5,0));g.add(mesh(rbox(1.56,.07,.58,.03),M(DWOOD),0,1.24,0));
  g.add(mesh(rbox(1.42,.6,.44,.03),new THREE.MeshStandardMaterial({color:C('#5fd0c0'),transparent:true,opacity:.42,roughness:.1,emissive:C('#2fa39a'),emissiveIntensity:.25}),0,.86,0,false));g.add(mesh(rbox(1.42,.08,.46,.03),M('#f3d49a'),0,.57,0));
  for(const x of[-.55,.38]){const r=mesh(rockGeo(),ROCKM,x,.62,-.05);r.scale.setScalar(.15);g.add(r)}const s=mkStar();s.position.set(.1,.6,.12);s.scale.setScalar(.45);g.add(s);[['perch',-.3,.88,.27,.25],['puffer',.2,.99,.23,-.2],['salmon',.36,.78,.27,PI+.2]].forEach(([k,x,y,s,q])=>{const f=live(baked('aqua'+k,h=>{const r=fischRoh(k);r.scale.setScalar(s);r.traverse(o=>o.castShadow=false);h.add(r)}));f.position.set(x,y,.04);f.rotation.y=q;g.add(f);(g.userData.fische=g.userData.fische||[]).push(f)});for(let i=0;i<4;i++){const p=mesh(cone(.035,.34,6),M(LEAF),-.62+i*.07,.76,-.1+i%2*.12,false);p.rotation.z=(i-1.5)*.12;g.add(p)}},
 dresser(g){const w=M(WOOD),d=M(DWOOD);g.add(mesh(rbox(.9,.74,.5,.05),w,0,.45,0));g.add(mesh(rbox(.98,.07,.57,.03),d,0,.84,0));legs4(g,.38,.18,.12,d,.045);[.24,.46,.68].forEach(y=>{g.add(mesh(rbox(.78,.18,.035,.02),M('#f3dcb4'),0,y,.25));g.add(mesh(sph(.032,10,8),M(TERRA),-.16,y,.285));g.add(mesh(sph(.032,10,8),M(TERRA),.16,y,.285))});const mi=mesh(tor(.17,.03,TAU,8,28),d,-.12,1.09,-.08);g.add(mi);const gl=mesh(cyl(.16,.16,.015,24),M('#dff0e6',{roughness:.12}),-.12,1.09,-.085);gl.rotation.x=PI/2;g.add(gl);g.add(mesh(cyl(.06,.045,.1,12),M(TERRA),.27,.92,.05));blooms(g,.27,1.0,.05,.1,2)},
 campfire(g){for(let i=0;i<9;i++){const a=i/9*TAU,s=mesh(rockGeo(),ROCKM,Math.cos(a)*.38,.07,Math.sin(a)*.38);s.scale.set(.2,.17,.18);s.rotation.y=a*3;g.add(s)}for(let i=0;i<4;i++){const a=i/4*TAU,l=mesh(cyl(.05,.06,.5,10),barkM,Math.cos(a)*.13,.18,Math.sin(a)*.13);l.rotation.set(Math.sin(a)*-.75,0,Math.cos(a)*.75);g.add(l)}
  const F=live(new THREE.Group());F.position.y=.13;g.add(F);[[0,0,1,.0],[.09,.03,.72,2.1],[-.07,.07,.66,4],[-.02,-.09,.78,5.2]].forEach(([x,z,q,a])=>{const m=mesh(flammeGeo(),fireMat,x,0,z,false);m.scale.setScalar(q);m.rotation.y=a;F.add(m)});for(let i=0;i<5;i++){const a=i/5*TAU+.3,k=mesh(flammeGeo(),fire2Mat,Math.cos(a)*.115,0,Math.sin(a)*.115,false);k.rotation.y=a*2.3;F.add(k)}const s=glow('#ff9a3a',1.3);s.position.y=.45;g.add(s);g.userData.fire=[F,s]},
 bench(g){const w=M(WOOD),d=M(DWOOD);[-.16,0,.16].forEach(z=>g.add(mesh(rbox(1.8,.07,.14,.03),w,0,.46,z)));[.64,.83].forEach((y,i)=>{const b=mesh(rbox(1.8-i*.1,.14,.055,.025),w,0,y,-.24-i*.03);b.rotation.x=-.12;g.add(b)});for(const s of[-1,1]){g.add(mesh(cyl(.05,.06,.46,12),d,s*.76,.23,.16));g.add(mesh(cyl(.045,.06,.98,12),d,s*.76,.48,-.22));g.add(mesh(rbox(.09,.06,.5,.025),d,s*.76,.66,-.02));g.add(mesh(cyl(.035,.04,.22,10),d,s*.76,.56,.17))}blooms(g,.62,.93,-.25,.2,3)},
 lantern(g){const d=M(DWOOD);g.add(mesh(cyl(.075,.1,1.95,12),d,0,.97,0));g.add(mesh(sph(.09,12,10),d,0,1.97,0));const a=mesh(rbox(.5,.07,.07,.025),d,.2,1.78,0);g.add(a);const b=mesh(cyl(.02,.02,.32,6),d,.14,1.64,0);b.rotation.z=-.85;g.add(b);lampAt(g,.38,1.26,0,1.05);for(let i=0;i<5;i++){const t=mesh(tor(.09,.012,TAU,6,14),M('#e8d3a4'),0,1.02+i*.024,0,false);t.rotation.x=PI/2;g.add(t)}for(let i=0;i<4;i++){const c=mesh(rockGeo(),ROCKM,Math.cos(i*1.6)*.14,.05,Math.sin(i*1.6)*.14);c.scale.setScalar(.14);g.add(c)}blooms(g,-.02,.14,.17,.22,3)},
 fence(g){const w=M(WOOD),d=M(DWOOD);for(let i=0;i<4;i++){const h=.74+(i%2)*.07,x=-.375+i*.25,p=mesh(rbox(.17,h,.055,.025),w,x,h/2,.03);g.add(p);const t=mesh(cyl(.085,.085,.055,16),w,x,h,.03);t.rotation.x=PI/2;g.add(t)}[.27,.56].forEach(y=>g.add(mesh(rbox(1.02,.085,.05,.02),d,0,y,-.02)));blooms(g,.18,.1,.13,.34,3)},
 flowerbed(g){const w=M(WOOD),d=M(DWOOD);for(const s of[-1,1]){g.add(mesh(rbox(.96,.24,.08,.03),w,0,.13,s*.44));g.add(mesh(rbox(.08,.24,.96,.03),w,s*.44,.13,0));for(const q of[-1,1])g.add(mesh(cyl(.055,.06,.34,10),d,s*.45,.17,q*.45))}g.add(mesh(rbox(.84,.05,.84,.02),M('#6a4228'),0,.2,0));for(let i=0;i<7;i++){const f=i%3===2?mkTulip(FLC[i%6]):mkFlower(FLC[i%6]);const a=i*.9;f.position.set(i?Math.cos(a)*.26:0,.2,i?Math.sin(a)*.26:0);f.scale.setScalar(.85);f.rotation.y=i;g.add(f)}for(let i=0;i<6;i++){const m=mesh(sph(.13,10,8),LEAFV2,Math.cos(i)*.3,.27,Math.sin(i)*.3);m.scale.y=.6;g.add(m)}},
 fountain(g){for(let k=0;k<2;k++)for(let i=0;i<16;i++){const a=(i+k*.5)/16*TAU,s=mesh(rockGeo(),ROCKM,Math.cos(a)*.88,.12+k*.2,Math.sin(a)*.88);s.scale.set(.25,.2,.2);s.rotation.y=-a+PI/2;g.add(s)}const wt=MC.fw||(MC.fw=new THREE.MeshStandardMaterial({color:C('#5fd0c0'),roughness:.12,emissive:C('#2fa39a'),emissiveIntensity:.25}));g.add(mesh(cyl(.84,.84,.05,36),wt,0,.35,0,false));const s=M('#e5c79c');g.add(mesh(cyl(.13,.2,.85,14),s,0,.7,0));g.add(mesh(cyl(.42,.15,.2,24),s,0,1.15,0));g.add(mesh(cyl(.35,.35,.03,24),wt,0,1.24,0,false));g.add(mesh(cyl(.05,.08,.18,12),s,0,1.32,0));for(let i=0;i<4;i++){const a=i*1.57+.5;blooms(g,Math.cos(a)*.98,.09,Math.sin(a)*.98,.18,2)}for(let i=0;i<3;i++){const l=mesh(cyl(.11,.11,.015,14),M(LEAF),Math.cos(i*2.1)*.55,.385,Math.sin(i*2.1)*.55,false);g.add(l)}const h=flowerHead('#f58fa8',.8);h.position.set(.5,.4,.1);g.add(h);g.userData.fount=1},
 parasol(g){g.add(mesh(cyl(.2,.24,.09,18),M('#e5c79c'),0,.045,0));g.add(mesh(cyl(.032,.038,2.2,10),M(WOOD),0,1.1,0));g.add(mesh(cone(1.12,.5,16),new THREE.MeshStandardMaterial({map:patTex('awning',TERRA,CREAM),roughness:.85,side:THREE.DoubleSide}),0,2.12,0));for(let i=0;i<16;i++){const a=i/16*TAU,s=mesh(sph(.11,10,8),M(i%2?CREAM:TERRA),Math.cos(a)*1.06,1.87,Math.sin(a)*1.06);s.scale.set(1.3,.8,.35);s.rotation.y=-a+PI/2;g.add(s)}g.add(mesh(sph(.06,10,8),M(DWOOD),0,2.4,0))},
 gnome(g){const sk=M('#f8cba4',{roughness:.5}),jk=fabric('#4f8a63','weave'),jd=fabric('#3c6d4d','weave'),hs=fabric('#7a5236','weave'),le=T('#6b3f24','leather'),gd=M('#e8b04a',{roughness:.35,metalness:.2}),mu=fabric('#cf4a2c','weave'),put=(ge,m,x=0,y=0,z=0,sh=true)=>{const o=mesh(ge,m,x,y,z,sh);g.add(o);return o};
  // Stiefel und Hose
  for(const s of[-1,1]){const b=put(sph(.075,16,12),le,s*.082,.062,.055);b.scale.set(.92,.78,1.45);const so=put(cyl(.074,.078,.03,18),M('#3d2415'),s*.082,.015,.055);so.scale.z=1.45;put(loft('zwst',[[.05,.06,.062],[.13,.062,.064],[.135,.074,.076],[.165,.074,.076],[.17,.055,.055]],{seg:18}),le,s*.082);put(loft('zwho',[[.15,.056,.058],[.2,.08,.085],[.27,.078,.085]],{seg:16}),hs,s*.075)}
  // Kittel mit Falten, Gürtel, Knöpfe
  put(loft('zwki',[[.175,.15,.13],[.17,.215,.19],[.2,.212,.188],[.28,.196,.178],[.36,.182,.165],[.43,.15,.135],[.49,.1,.09],[.5,.05,.05]],{seg:40,sub:4,fold:(y,a)=>.009*Math.cos(a*9)*smooth3(.32,.18,y),shade:(y,a)=>.86+.14*Math.cos(a*9)*smooth3(.32,.18,y)}),jk);put(loft('zwsa',[[.165,.2,.175],[.166,.222,.197],[.19,.221,.196],[.195,.2,.175]],{seg:40,fold:(y,a)=>.009*Math.cos(a*9)}),jd);
  put(loft('zwgu',[[.285,.18,.16],[.288,.207,.189],[.325,.202,.184],[.328,.17,.15]],{seg:32}),le);const sn=put(rbox(.082,.062,.02,.01),gd,0,.306,.19);sn.rotation.x=-.12;put(rbox(.045,.03,.012,.006),le,0,.306,.199,false).rotation.x=-.12;
  // Arme, Hände, Laterne und Spaten
  for(const s of[-1,1]){put(strand('zwar'+s,[V3(s*.115,.45,0),V3(s*.19,.39,.03),V3(s*.225,.31,.085),V3(s*.2,.265,.15)],u=>.05-.006*u,{n:14,seg:14}),jk);const ma=put(tor(.036,.0155,TAU,10,20),jd,s*.202,.27,.143);ma.rotation.set(.75,0,s*.3);const h=put(sph(.04,14,10),sk,s*.196,.25,.172);h.scale.set(.9,1,.95);const da=put(sph(.0165,10,8),sk,s*.17,.262,.195);da.scale.set(.85,1.4,.85)}
  lampAt(g,.2,.045,.205,.46,false);{const st=put(cyl(.0135,.0145,.46,10),woodM('#b57644'),-.2,.3,.2);st.rotation.x=.05;const gr=put(cyl(.014,.014,.09,10),woodM('#b57644'),-.2,.53,.211);gr.rotation.z=PI/2;const bl=put(geo('zwsp',()=>gridGeo(8,10,(u,v)=>{const e=v*2-1;return[e*.052*Math.pow(1-Math.pow(u,3),.5),.095-.12*u,.012*(1-e*e)]})),M('#aab4ba',{roughness:.35,metalness:.2,side:THREE.DoubleSide}),-.2,.03,.186);bl.rotation.x=.05}
  // Kopf
  const kp=put(sph(.13,24,18),sk,0,.565,.0);kp.scale.set(1.04,.98,.98);for(const s of[-1,1]){const o=put(sph(.034,12,10),sk,s*.135,.555,-.005);o.scale.set(.55,1,.8);const ba=put(sph(.034,14,10),M('#f0987a',{roughness:.6}),s*.07,.54,.096,false);ba.scale.z=.55;
   const w=put(sph(.021,16,12),M('#fffaf0',{roughness:.25}),s*.045,.588,.113,false);w.scale.set(.9,1.1,.5);const ir=put(sph(.0135,14,10),M('#5b8fb0',{roughness:.2}),s*.044,.587,.1205,false);ir.scale.z=.45;const pu=put(sph(.0078,12,8),M('#17100c',{roughness:.1}),s*.0435,.587,.1255,false);pu.scale.z=.45;put(sph(.0028,8,6),M('#ffffff'),s*.0435+.004,.592,.129,false);
   put(strand('zwbr'+s,[V3(s*.018,.617,.122),V3(s*.045,.629,.119),V3(s*.078,.615,.1)],u=>.0125*Math.sin(PI*(.2+u*.68)),{n:10,seg:8}),M('#f6efe0'),0,0,0,false)}
  put(sph(.032,18,14),M('#f2a183',{roughness:.45}),0,.553,.136);
  // Bart aus welligen Strähnen, Schnurrbart
  put(geo('zwba',()=>gridGeo(20,56,(u,v,k)=>{const e=v*2-1,w=lerp(1.72,.42,Math.pow(u,.8)),a=e*w,st=Math.cos(e*PI*9+Math.sin(u*5)*1.1),R=lerp(.136,.175,Math.sin(PI*Math.min(1,u*.75)))+.0065*st*smooth3(0,.15,u),y=.575-.05*(1-Math.pow(Math.abs(e),1.5))*(1-u)-u*(.31-.13*Math.pow(Math.abs(e),1.6));const f=.8+.2*st;k.setRGB(f,f*.985,f*.95);return[Math.sin(a)*R*(1-.12*u),y,Math.cos(a)*R*(1-.05*u)+.012*u]})),M('#fbf4e6',{side:THREE.DoubleSide,roughness:.75}));
  for(const s of[-1,1])put(strand('zwsb'+s,[V3(s*.004,.528,.142),V3(s*.04,.52,.151),V3(s*.082,.505,.132),V3(s*.112,.518,.1)],u=>.0225*Math.pow(1-u,.55)+.003,{flat:.8,rid:5,n:14,seg:14}),M('#fffaf0'));
  // Zipfelmütze mit Krempe, Falten und geknickter Spitze
  put(loft('zwmu',[[.632,.12,.12],[.63,.152,.148],[.66,.153,.149],[.72,.134,.13,-.004],[.8,.103,.1,-.01],[.86,.083,.08,-.016],[.92,.066,.063,-.03],[.97,.05,.047,-.052],[1.01,.034,.031,-.082],[1.035,.016,.015,-.106],[1.04,.002,.002,-.114]],{seg:32,sub:4,fold:(y,a)=>.0055*Math.sin(y*46+Math.cos(a)*2.2)*smooth3(.68,.8,y)*smooth3(1.02,.9,y),shade:(y,a)=>.92+.1*Math.sin(y*46+Math.cos(a)*2.2)*smooth3(.68,.8,y)}),mu);put(tor(.146,.023,TAU,12,40),fabric('#b03a22','weave'),0,.64,.0).rotation.x=PI/2;const bo=put(sph(.027,14,10),M('#fff6e6'),0,1.035,-.118);bo.scale.y=.95;
  {const f=flowerHead('#fff6e6',.42);f.position.set(.115,.665,.1);f.rotation.set(1.25,.0,-.75);g.add(f)}},
 mailbox(g){g.add(mesh(cyl(.05,.065,.95,12),M(DWOOD),0,.47,0));g.add(mesh(rbox(.34,.24,.5,.05),M(TERRA),0,1.0,0));const t=mesh(geo('mbt',()=>new THREE.CylinderGeometry(.17,.17,.5,18,1,false,-PI/2,PI)),M(TERRA),0,1.11,0);t.rotation.set(PI/2,0,PI/2);t.rotation.set(-PI/2,PI/2,0,'YXZ');t.rotation.set(-PI/2,0,0);g.add(t);const f=mesh(cyl(.13,.13,.02,20),M(CREAM),0,1.07,.25);f.rotation.x=PI/2;g.add(f);g.add(mesh(sph(.022,8,6),M('#f0b34a'),0,1.12,.27));g.add(mesh(rbox(.03,.24,.05,.012),M(DWOOD),.19,1.16,.05));g.add(mesh(rbox(.03,.09,.13,.012),M('#f0b34a'),.19,1.26,.09));blooms(g,0,.07,.1,.24,3)},
 starlamp(g){const d=M(DWOOD);g.add(mesh(cyl(.06,.09,1.5,12),d,0,.75,0));g.add(mesh(cyl(.16,.2,.1,14),d,0,.05,0));const st=live(mesh(geo('star',()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.14:.31,a=-PI/2+i*PI/5;i?s.lineTo(Math.cos(a)*r,-Math.sin(a)*r):s.moveTo(Math.cos(a)*r,-Math.sin(a)*r)}const e=new THREE.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:3});e.translate(0,0,-.035);return e}),MC.starM||(MC.starM=new THREE.MeshStandardMaterial({color:C('#ffd97a'),emissive:C('#ffb63a'),emissiveIntensity:.7,roughness:.4})),0,1.8,0));g.add(st);glowAt(g,1.8,2.4,'#ffd97a');blooms(g,0,.14,.18,.2,3);g.userData.spin=st}
};
// ---------- Einzelheiten: Nägel, Nähte, Leisten, Beschläge ----------
// Alles sitzt auf den fertigen Grundformen und verschmilzt beim Backen mit ihnen, kostet also keine zusätzlichen Zeichenaufrufe.
const nagelGeo=()=>geo('nagel',()=>new THREE.SphereGeometry(1,7,3,0,TAU,0,PI/2));
function nagel(g,x,y,z,ax='z',r=.012,c=IRON){const n=mesh(nagelGeo(),M(c),x,y,z,false);n.scale.set(r,r*.6,r);if(ax==='z')n.rotation.x=PI/2;else if(ax==='-z')n.rotation.x=-PI/2;else if(ax==='x')n.rotation.z=-PI/2;else if(ax==='-x')n.rotation.z=PI/2;g.add(n);return n}
const UP=V3(0,1,0);
function stab(g,a,b,r,m,seg=6){const A=V3(...a),d=V3(...b).sub(A),l=d.length(),o=mesh(geo('stab'+seg,()=>new THREE.CylinderGeometry(1,1,1,seg)),m,0,0,0,false);o.scale.set(r,l,r);o.quaternion.setFromUnitVectors(UP,d.multiplyScalar(1/l));o.position.copy(A).addScaledVector(d,l/2);g.add(o);return o}
// Steppnaht: n kurze Stiche entlang einer Kurve P(0..1)
function naht(g,P,n,c='#fff0d4',r=.0045,k=.56){const m=M(c);for(let i=0;i<n;i++)stab(g,P(i/n),P((i+k)/n),r,m,5)}
const linie=(a,b)=>t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const kreis=(R,y)=>t=>[Math.cos(t*TAU)*R,y,Math.sin(t*TAU)*R];
// Keder rund um ein Kissen (abgerundetes Rechteck in der xz-Ebene)
function keder(g,w,d,y,r,m,e=.07){const P=[];for(const [sx,sz,a0] of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=3;i++){const a=(a0+i/3)*PI/2;P.push(V3(sx*(w-e)+Math.cos(a)*e,y,sz*(d-e)+Math.sin(a)*e))}const o=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,true,'catmullrom',.4),44,r,6,true),m,0,0,0,false);g.add(o);return o}
const reif=(g,r,t,y,m,x=0,z=0)=>{const o=mesh(tor(r,t,TAU,6,28),m,x,y,z,false);o.rotation.x=PI/2;g.add(o);return o};
const hirn=(g,x,y,z,r)=>{for(const [q,c] of[[.96,'#d9a066'],[.7,'#b9793f'],[.6,'#dca76e'],[.32,'#b9793f'],[.22,'#d9a066']]){const o=mesh(cyl(1,1,1,16),M(c),x,y,z+(1-q)*.006,false);o.scale.set(r*q,.008,r*q);o.rotation.x=PI/2;g.add(o)}};
const kiesel=(g,x,y,z,s,c)=>{const o=mesh(sph(1,7,5),M(c),x,y,z,false);o.scale.set(s,s*.62,s*.85);o.rotation.y=x*40;g.add(o)};
const KIES=['#cdb79a','#a98f78','#e6d6bc','#8f7a68'];
const FD={
 bed(g){const d=M(DWOOD),w=M(WOOD),c='#ffe6bd';for(const z of[.02,.3,.58])naht(g,linie([-.42,.567,z],[.42,.567,z]),22,c,.004);for(const x of[-.28,0,.28])naht(g,linie([x,.567,-.1],[x,.567,.84]),24,c,.004);
  g.add(mesh(rbox(.96,.08,.1,.035),d,0,1.0,-.9));const f=flowerHead('#f58a7c',.62);f.position.set(0,.86,-.862);f.rotation.x=PI/2;f.scale.y*=.45;g.add(f);for(const s of[-1,1])for(const q of[.2,.31]){const b=mesh(sph(.022,8,6),M(LEAF),s*q*.5,.86,-.866,false);b.scale.set(1.6,.7,.4);g.add(b)}
  for(let i=0;i<4;i++)nagel(g,-.315+i*.21,.46,-.868,'z',.014);for(const s of[-1,1]){for(const [y,z] of[[.24,-.9],[.24,.9],[.42,.9]])nagel(g,s*.44,y,z+.066,'z',.016);for(const y of[.18,.98])reif(g,.064,.009,y,w,s*.44,-.9);reif(g,.064,.009,.5,w,s*.44,.9);g.add(mesh(rbox(.02,.05,1.6,.008),d,s*.5,.24,0))}
  for(const y of[.345,.47])keder(g,.452,.862,y,.009,M('#e9cfa6'));g.add(mesh(rbox(.62,.018,.014,.005),d,0,.42,.934,false));
  const p=new THREE.Group();p.position.set(0,.58,-.62);p.rotation.x=.2;keder(p,.322,.172,0,.0085,M(BLUSH),.06);g.add(p);naht(g,linie([-.45,.588,-.24],[.45,.588,-.24]),20,'#fff6e6',.0042)},
 table(g){const d=M('#7d4a2b'),w=M(WOOD);for(const z of[-.3,-.15,0,.15,.3]){const l=Math.sqrt(.443*.443-z*z);g.add(mesh(rbox(l*2,.003,.007,.001),d,0,.7555,z,false));for(const s of[-1,1])nagel(g,s*(l-.05),.755,z+.03,'y',.0085)}
  reif(g,.075,.012,.12,w);reif(g,.066,.01,.62,w);g.add(mesh(cyl(.2,.12,.05,20),M(DWOOD),0,.668,0));for(let i=0;i<3;i++){const a=i/3*TAU;g.add(mesh(sph(.035,10,8),w,Math.cos(a)*.33,.035,Math.sin(a)*.33))}
  reif(g,.077,.008,.9,M('#e37a48'),.14,.05);g.add(mesh(cyl(.078,.072,.02,16),M(CREAM),.14,.845,.05,false));
  g.add(mesh(cyl(.043,.043,.004,14),M('#a8622f'),-.16,.8265,.1,false));reif(g,.049,.0045,.8265,M('#fffaf0'),-.16,.1);const h=mesh(tor(.021,.0065,TAU,6,14),M(CREAM),-.216,.795,.1,false);g.add(h);reif(g,.088,.004,.7685,M('#fffaf0'),-.16,.1);
  stab(g,[-.12,.771,.165],[-.04,.768,.2],.0045,M('#e8c88a'));const l=mesh(sph(.014,8,6),M('#e8c88a'),-.13,.771,.16,false);l.scale.set(1.4,.4,1);g.add(l);
  for(const [x,z] of[[-.07,-.17],[.0,-.2]]){const k=mesh(cyl(.042,.045,.014,14),M('#d9a05a'),x,.764,z,false);g.add(k);for(let i=0;i<4;i++)nagel(g,x+Math.cos(i*1.7)*.021,.771,z+Math.sin(i*1.7)*.021,'y',.0065,'#6b3f24')}},
 chair(g){const d=M(DWOOD),w=M(WOOD);const k=reif(g,.207,.008,.53,M('#b8461f'),0,.01);for(let i=0;i<8;i++){const a=i/8*TAU+.2,P=t=>[Math.cos(a)*lerp(.04,.185,t),.53+lerp(.032,.043,Math.sin(t*PI*.62)),.01+Math.sin(a)*lerp(.04,.185,t)];naht(g,P,5,'#ffd9b0',.0036)}
  for(const s of[-1,1]){stab(g,[s*.19,.17,-.19],[s*.19,.17,.19],.015,d,8);for(let i=0;i<3;i++)nagel(g,s*.17,.64+i*.16,-.187,'z',.012);g.add(mesh(sph(.036,10,8),w,s*.2,1.06,-.21));for(const q of[-1,1]){const b=mesh(sph(.026,8,6),M('#b8461f'),s*.185+q*.022,.5,-.215,false);b.scale.set(1.1,.6,.4);b.rotation.z=q*.5;g.add(b)}nagel(g,s*.21,.491,.21,'y',.012);reif(g,.032,.006,.1,w,s*.19,.19)}
  stab(g,[-.19,.23,.19],[.19,.23,.19],.015,d,8);for(const x of[-.12,0,.12])g.add(mesh(rbox(.006,.003,.48,.001),M('#7d4a2b'),x,.4905,0,false))},
 sofa(g){const c=M('#6fae8d'),cr=M(CREAM),d=M(DWOOD);for(const s of[-1,1]){const q=new THREE.Group();q.position.set(s*.37,.38,.06);keder(q,.362,.312,.085,.0085,c,.08);keder(q,.362,.312,-.07,.0085,c,.08);g.add(q);naht(g,linie([s*.37-.29,.482,.06],[s*.37+.29,.482,.06]),16,'#e6f6ea',.0036);naht(g,linie([s*.37,.482,-.2],[s*.37,.482,.32]),14,'#e6f6ea',.0036);
   for(const x of[.18,.56]){g.add(mesh(sph(.02,8,6),cr,s*x,.84,-.193));for(let i=0;i<4;i++){const a=i*PI/2+PI/4;stab(g,[s*x+Math.cos(a)*.02,.84+Math.sin(a)*.02,-.197],[s*x+Math.cos(a)*.065,.84+Math.sin(a)*.055,-.2],.0032,c,5)}}
   for(const [r,t] of[[.088,.007],[.045,.007]]){const o=mesh(tor(r,t,TAU,6,22),d,s*.83,.62,.427,false);g.add(o)}nagel(g,s*.83,.62,.425,'z',.018,'#e0a040');for(let i=0;i<5;i++)nagel(g,s*.83,.33+i*.045,.41,'z',.009,'#e0a040');reif(g,.052,.01,.1,M(WOOD),s*.82,.32)}
  g.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V3(-.82,.945,-.215),V3(.82,.945,-.215)),2,.0085,6),c,0,0,0,false));for(let i=0;i<9;i++)nagel(g,-.8+i*.2,.235,.42,'z',.011,'#e0a040');
  for(const [x,y,rx,ry,rz,w,m] of[[.5,.64,-.25,-.2,.15,.175,'#e59a3a'],[-.52,.63,-.25,.25,-.12,.165,'#d97f6c']]){const p=new THREE.Group(),i=new THREE.Group();p.position.set(x,y,-.1);p.rotation.set(rx,ry,rz);i.rotation.x=PI/2;p.add(i);keder(i,w,w,0,.0075,M(m),.055);nagel(p,0,0,.064,'z',.019,m);for(let k=0;k<6;k++){const a=k/6*TAU;stab(p,[Math.cos(a)*.022,Math.sin(a)*.022,.063],[Math.cos(a)*.075,Math.sin(a)*.075,.064],.0032,M(m),5)}g.add(p)}},
 lamp(g){const d=M(DWOOD),w=M(WOOD),t=M('#e8b06a');for(let i=0;i<16;i++){const a=i/16*TAU,c=Math.cos(a),s=Math.sin(a);stab(g,[c*.332,1.2,s*.332],[c*.172,1.56,s*.172],.0045,t,5)}reif(g,.2,.014,.055,w);reif(g,.14,.01,.065,w);for(const y of[.3,.62,.95])reif(g,.036,.009,y,w);g.add(mesh(cyl(.045,.045,.06,12),M('#e0a040'),0,1.18,0));
  for(let i=0;i<9;i++)g.add(mesh(sph(.0075,6,4),M('#e0a040'),.12,1.19-i*.019,.05,false));g.add(mesh(sph(.018,8,6),M(TERRA),.12,1.005,.05,false));g.add(mesh(sph(.028,10,8),M('#e0a040'),0,1.6,0));stab(g,[-.17,1.56,0],[.17,1.56,0],.007,d)},
 plant(g){const c=M(CREAM),r=mulberry(4);g.add(mesh(cyl(.21,.19,.035,20),M('#c9562c'),0,.0175,0));reif(g,.236,.011,.37,M('#ef9468'));for(let i=0;i<14;i++){const a=i/14*TAU,y=.2,R=.186;const z=mesh(sph(.017,7,5),c,Math.cos(a)*R,y+(i%2)*.03,Math.sin(a)*R,false);g.add(z)}reif(g,.177,.005,.155,c);reif(g,.194,.005,.265,c);for(let i=0;i<22;i++){const a=r()*TAU,q=.05+r()*.13;kiesel(g,Math.cos(a)*q,.383,Math.sin(a)*q,.011+r()*.012,i%4?'#7d5236':'#a77c58')}
  for(let i=0;i<4;i++){const l=mesh(blattGeo(),VC2,0,.37,0,false);l.rotation.y=i*1.6+.4;l.scale.setScalar(.26+(i%2)*.06);g.add(l)}},
 shelf(g){const d=M('#7d4a2b');for(let i=1;i<7;i++)g.add(mesh(rbox(.007,1.52,.006,.002),d,-.9+i*.257,.84,-.163,false));for(const s of[-1,1]){for(const y of[.08,.58,1.09,1.6])nagel(g,s*.86,y,.226,'z',.014,'#e0a040');for(const y of[.4,1.3])g.add(mesh(rbox(.006,.5,.3,.002),d,s*.907,y,0,false));reif(g,.045,.009,1.645,M(WOOD),s*.86,.1)}for(const y of[.58,1.09,1.6])g.add(mesh(rbox(1.62,.012,.01,.004),d,0,y-.012,.216,false));reif(g,.092,.008,.752,M('#e37a48'),.55,.03);
  const u=mesh(cyl(.055,.045,.09,14),M('#7fae9a'),.72,.655,.05);g.add(u);reif(g,.056,.006,.7,M(CREAM),.72,.05)},
 rug(g){naht(g,kreis(.92,.023),60,'#ffe9cc',.0055);naht(g,kreis(.815,.0285),52,'#d98a5a',.0048);naht(g,kreis(.525,.033),36,'#c9683f',.0048);naht(g,kreis(.405,.0405),30,'#f3f0d0',.0048);const f=M(CREAM);for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;for(const s of[-1,1]){const l=mesh(sph(.032,8,5),M(LEAF),Math.cos(a+s*.045)*.64,.031,Math.sin(a+s*.045)*.64,false);l.scale.set(1.5,.18,.7);l.rotation.y=-a+s*.7;g.add(l)}}for(let i=0;i<40;i++){const a=i/40*TAU;g.add(mesh(sph(.014,6,4),f,Math.cos(a)*1.035,.01,Math.sin(a)*1.035,false))}},
 radio(g){const go=M('#e0a040'),d=M('#7d4a2b');{const r=mesh(tor(.108,.009,TAU,6,26),go,-.1,.64,.146,false);g.add(r)}for(let i=0;i<9;i++)g.add(mesh(rbox(.004,i%2?.014:.024,.004,.001),d,.07+i*.015,.7,.147,false));g.add(mesh(rbox(.005,.055,.005,.001),M('#d5392f'),.145,.7,.149,false));g.add(mesh(rbox(.166,.086,.012,.012),d,.13,.7,.127,false));
  for(const x of[.09,.17]){const r=mesh(tor(.03,.004,TAU,5,16),d,x,.58,.132,false);g.add(r);g.add(mesh(rbox(.005,.022,.004,.001),d,x,.585,.157,false))}for(const x of[-.215,.215])for(const y of[.515,.765])nagel(g,x,y,.13,'z',.0095,'#e0a040');g.add(mesh(sph(.014,8,6),go,.262,1.18,-.05));g.add(mesh(cyl(.018,.022,.03,10),go,.14,.825,-.05));
  const h=mesh(tor(.1,.012,PI,6,18),M('#7a4526'),-.08,.81,0);h.scale.y=.5;g.add(h);for(const s of[-1,1]){for(const y of[.58,.64,.7])g.add(mesh(rbox(.006,.012,.13,.003),d,s*.271,y,0,false));g.add(mesh(sph(.022,8,6),d,s*.2,.462,.08))}g.add(mesh(rbox(.56,.006,.38,.002),M(CREAM),0,.456,0,false));naht(g,linie([-.26,.46,.175],[.26,.46,.175]),18,TERRA,.003)},
 aquarium(g){const d=M(DWOOD),go=M('#e0a040'),r=mulberry(8);for(const x of[-.735,.735])for(const z of[-.235,.235]){g.add(mesh(rbox(.05,.7,.05,.014),d,x,.87,z))}for(let i=0;i<46;i++)kiesel(g,-.68+r()*1.36,.615,-.18+r()*.38,.014+r()*.018,KIES[i%4]);for(const s of[-1,1]){for(const y of[.17,.33])g.add(mesh(rbox(.03,.05,.02,.006),go,s*.655,y,.33,false));g.add(mesh(rbox(.5,.2,.012,.012),M('#c98448'),s*.37,.25,.338,false));for(const x of[.15,.59])for(const y of[.13,.37])nagel(g,s*x,y,.335,'z',.008)}
  for(const [x,z,h] of[[-.62,.1,.36],[.6,-.1,.42],[.52,.06,.3],[.05,-.14,.34]])for(let i=0;i<4;i++){const a=i*1.57+x*5;g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(x,.6,z),V3(x+Math.cos(a)*.03,.6+h*.35,z+Math.sin(a)*.02),V3(x+Math.cos(a)*.01,.6+h*.7,z),V3(x+Math.cos(a)*.05,.6+h*(.85+i*.04),z+Math.sin(a)*.03)]),8,.0085,5),M(i%2?'#7fae3c':'#5f9440'),0,0,0,false))}
  for(let i=0;i<10;i++)g.add(mesh(sph(.008+(i%3)*.004,7,5),M('#e6fffa',{roughness:.2}),.42+Math.sin(i*2)*.025,.68+i*.05,.08,false));g.add(mesh(rbox(1.3,.014,.012,.004),M(WOOD),0,.5,.292,false))},
 dresser(g){const go=M('#e0a040'),k=M('#d9b684');[.24,.46,.68].forEach(y=>{for(const q of[-1,1]){g.add(mesh(rbox(.68,.011,.01,.004),k,0,y+q*.063,.268,false));g.add(mesh(rbox(.011,.126,.01,.004),k,q*.345,y,.268,false));const p=mesh(tor(.036,.006,TAU,6,16),go,q*.16,y,.27,false);g.add(p)}nagel(g,0,y+.02,.267,'z',.011,'#6b3f24');g.add(mesh(rbox(.007,.024,.005,.001),M('#6b3f24'),0,y+.008,.268,false))});
  for(const s of[-1,1]){g.add(mesh(rbox(.012,.52,.34,.006),M(DWOOD),s*.448,.46,0));g.add(mesh(sph(.05,10,8),M(DWOOD),s*.38,.03,.18))}reif(g,.185,.009,0,M(WOOD)).position.set(-.12,1.09,-.055);g.children[g.children.length-1].rotation.x=0;for(let i=0;i<10;i++){const a=i/10*TAU;nagel(g,-.12+Math.cos(a)*.17,1.09+Math.sin(a)*.17,-.05,'z',.0095,'#e0a040')}for(const s of[-1,1])stab(g,[-.12+s*.1,.86,-.08],[-.12+s*.08,.95,-.08],.013,M(DWOOD),8);
  {const o=mesh(rbox(.2,.008,.018,.002),M('#ffffff',{roughness:.12}),-.15,1.12,-.0755,false);o.rotation.z=.8;g.add(o)}reif(g,.062,.007,.97,M('#e37a48'),.27,.05);g.add(mesh(rbox(.42,.006,.3,.002),M(CREAM),.17,.877,.06,false));naht(g,linie([-.03,.8815,.2],[.37,.8815,.2]),12,TERRA,.003);
  g.add(mesh(cyl(.03,.034,.045,12),M('#7fae9a'),.05,.9,.13));g.add(mesh(sph(.014,8,6),go,.05,.93,.13))},
 campfire(g){g.add(mesh(cyl(.31,.34,.024,24),M('#5a4c43'),0,.012,0,false));const r=mulberry(3);for(let i=0;i<26;i++){const a=r()*TAU,q=.08+r()*.22;kiesel(g,Math.cos(a)*q,.026,Math.sin(a)*q,.014+r()*.022,['#2f2723','#453a34','#8a7d72','#c9662e'][i%4])}for(let i=0;i<4;i++){const a=i/4*TAU,l=new THREE.Group();l.position.set(Math.cos(a)*.13,.18,Math.sin(a)*.13);l.rotation.set(Math.sin(a)*-.75,0,Math.cos(a)*.75);g.add(l);l.add(mesh(cyl(.0525,.0555,.13,10),M('#33261f'),0,.2,0,false));for(const [q,c] of[[.052,'#c08a56'],[.034,'#a56a3a'],[.028,'#cf9a64'],[.012,'#a56a3a']]){const o=mesh(cyl(1,1,1,14),M(c),0,-.252-(.052-q)*.05,0,false);o.scale.set(q,.006,q);l.add(o)}}
  for(let i=0;i<10;i++){const a=i*.63+.2;kiesel(g,Math.cos(a)*(.5+(i%3)*.03),.012,Math.sin(a)*(.5+(i%2)*.04),.022+(i%3)*.008,KIES[i%4])}},
 bench(g){const d=M(DWOOD),l=M('#7d4a2b');for(const s of[-1,1]){for(const z of[-.16,0,.16])for(const q of[-.03,.03])nagel(g,s*.76,.495,z+q,'y',.012);for(const [y,z] of[[.64,-.205],[.83,-.235]])for(const q of[-.03,.03])nagel(g,s*.76,y+q,z,'z',.012);const h=mesh(tor(.03,.007,TAU,6,16),l,s*.76,.66,.232,false);g.add(h);g.add(mesh(sph(.05,10,8),d,s*.76,.985,-.22));const k=mesh(rbox(.05,.2,.05,.015),d,s*.66,.37,.05);k.rotation.z=s*.8;g.add(k);reif(g,.062,.008,.06,M(WOOD),s*.76,.16)}
  g.add(mesh(rbox(1.5,.06,.05,.018),d,0,.36,.16));const r=mulberry(6);for(let i=0;i<16;i++){const x=-.7+r()*1.4,z=[-.16,0,.16][i%3]+(r()-.5)*.08;g.add(mesh(rbox(.16+r()*.2,.0025,.004,.001),l,x,.4955,z,false))}const f=flowerHead('#fff6e6',.42);f.position.set(0,.735,-.206);f.rotation.x=PI/2-.12;f.scale.y*=.4;g.add(f)},
 lantern(g){const i=M(IRON),w=M(WOOD);nagel(g,.0,1.78,.082,'z',.02);nagel(g,.42,1.78,.036,'z',.013);reif(g,.082,.01,1.9,w);reif(g,.1,.012,.2,w);g.add(mesh(cyl(.09,.105,.03,14),M('#a98c70'),0,1.86,0));const h=mesh(tor(.03,.007,TAU,6,14),i,.38,1.735,0,false);g.add(h);hirn(g,.0,1.78,.036,.0);g.add(mesh(sph(.045,8,6),M(DWOOD),.45,1.78,0));for(let k=0;k<7;k++){const a=k*.9;kiesel(g,Math.cos(a)*.22,.012,Math.sin(a)*.22,.024+(k%3)*.008,KIES[k%4])}
  for(let k=0;k<5;k++){const a=k*1.25,l=mesh(blattGeo(),VC2,Math.cos(a)*.08,.02,Math.sin(a)*.08,false);l.rotation.y=a+.6;l.scale.setScalar(.22);g.add(l)}},
 fence(g){const l=M('#7d4a2b');for(let i=0;i<4;i++){const x=-.375+i*.25,h=.74+(i%2)*.07;for(const y of[.27,.56])for(const q of[-.035,.035])nagel(g,x+q,y,.058,'z',.0115);const a=mesh(tor(.05,.005,TAU,5,18),l,x,h+.005,.0585,false);g.add(a);g.add(mesh(rbox(.004,h*.42,.003,.001),l,x+(i%2?.04:-.045),h*.62,.0585,false));g.add(mesh(rbox(.004,h*.25,.003,.001),l,x+(i%2?-.03:.03),h*.24,.0585,false));const k=mesh(sph(.013,8,6),l,x-.02+(i%3)*.02,.42,.0575,false);k.scale.set(.8,1.3,.25);g.add(k)}for(let i=0;i<6;i++){const m=mesh(blattGeo(),VC2,-.42+i*.16,.0,.06,false);m.rotation.y=i*1.9;m.scale.setScalar(.2);g.add(m)}},
 flowerbed(g){const r=mulberry(2),l=M('#7d4a2b');for(const s of[-1,1])for(const q of[-1,1]){for(const y of[.08,.18]){nagel(g,s*.36,y,q*.481,q>0?'z':'-z',.012);nagel(g,q*.481,y,s*.36,q>0?'x':'-x',.012)}reif(g,.058,.008,.27,M(WOOD),s*.45,q*.45)}for(const s of[-1,1]){g.add(mesh(rbox(.8,.005,.004,.001),l,0,.13,s*.481,false));g.add(mesh(rbox(.004,.005,.8,.001),l,s*.481,.13,0,false))}for(let i=0;i<44;i++)kiesel(g,-.38+r()*.76,.227,-.38+r()*.76,.012+r()*.018,['#7d5236','#5a3722','#946444','#b89268'][i%4]);const p=new THREE.Group();p.position.set(.3,.22,.32);p.rotation.z=.08;p.add(mesh(rbox(.016,.16,.01,.003),M(WOOD),0,.06,0));p.add(mesh(rbox(.13,.08,.014,.008),M(CREAM),0,.15,.004));nagel(p,0,.15,.011,'z',.018,TERRA);g.add(p)},
 fountain(g){const s=M('#d2ad7c'),h=M('#f1dcb6');for(const [r,t,y] of[[.2,.025,.32],[.165,.018,.55],[.155,.016,.95],[.42,.022,1.245]])reif(g,r,t,y,y>1.2?h:s);for(let i=0;i<14;i++){const a=i/14*TAU,q=mesh(sph(.05,8,6),s,Math.cos(a)*.335,1.17,Math.sin(a)*.335);q.scale.set(.75,1.1,.45);q.rotation.y=-a+PI/2;g.add(q)}for(let i=0;i<8;i++){const a=i/8*TAU;stab(g,[Math.cos(a)*.172,.6,Math.sin(a)*.172],[Math.cos(a)*.148,.92,Math.sin(a)*.148],.014,h,6)}
  for(let i=0;i<5;i++){const a=i*1.3+.9;moss(g,Math.cos(a)*.9,.47,Math.sin(a)*.9,.09)}for(let i=0;i<16;i++){const a=i*.43;kiesel(g,Math.cos(a)*(1.1+(i%3)*.03),.012,Math.sin(a)*(1.1+(i%2)*.04),.024+(i%3)*.01,KIES[i%4])}for(let i=0;i<3;i++){const x=Math.cos(i*2.1)*.55,z=Math.sin(i*2.1)*.55;for(let k=0;k<6;k++){const a=k/6*TAU;stab(g,[x,.394,z],[x+Math.cos(a)*.09,.394,z+Math.sin(a)*.09],.0035,M('#b9cf6a'),4)}}},
 parasol(g){const c=M('#fffaf0'),d=M(DWOOD);for(let i=0;i<16;i++){const a=i/16*TAU,x=Math.cos(a),z=Math.sin(a);stab(g,[x*.03,2.37,z*.03],[x*1.115,1.877,z*1.115],.007,c,5);if(i%2){stab(g,[x*.04,2.3,z*.04],[x*1.06,1.862,z*1.06],.011,d,5);stab(g,[x*.045,1.86,z*.045],[x*.6,2.06,z*.6],.009,d,5)}}g.add(mesh(cyl(.06,.06,.07,14),d,0,1.86,0));reif(g,.06,.01,1.9,M('#e0a040'));for(const y of[.5,1.2])reif(g,.042,.01,y,d);g.add(mesh(cyl(.06,.075,.12,14),d,0,.14,0));nagel(g,0,.15,.07,'z',.02,'#e0a040');reif(g,.215,.014,.06,M('#c9a877'));for(let i=0;i<8;i++){const a=i/8*TAU;nagel(g,Math.cos(a)*.16,.09,Math.sin(a)*.16,'y',.014,'#c9a877')}g.add(mesh(cyl(.07,.1,.05,14),M(TERRA),0,2.35,0))},
 gnome(g){for(let i=0;i<5;i++){const a=i*1.25+.5;kiesel(g,Math.cos(a)*.27,.01,Math.sin(a)*.25,.018+(i%3)*.007,KIES[i%4])}},
 mailbox(g){const go=M('#e0a040'),dk=M('#a8431f');for(const z of[-.16,0,.16]){const t=mesh(tor(.172,.005,PI,5,18),dk,0,1.11,z,false);g.add(t)}g.add(mesh(rbox(.15,.02,.012,.005),M('#4a2a1a'),0,1.066,.262,false));const b=mesh(rbox(.11,.07,.006,.002),M('#f6d9a8'),.0,1.026,.268,false);b.rotation.z=.05;g.add(b);nagel(g,.0,1.026,.271,'z',.012,TERRA);const r=mesh(tor(.13,.008,TAU,6,24),dk,0,1.07,.261,false);g.add(r);
  for(const x of[-.14,.14])for(const y of[.92,1.16])nagel(g,x,y,.252,'z',.011,'#e0a040');for(const s of[-1,1])g.add(mesh(rbox(.008,.012,.42,.003),dk,s*.171,1.095,0,false));nagel(g,.208,1.07,.05,'x',.02,'#e0a040');g.add(mesh(rbox(.24,.04,.34,.012),M(DWOOD),0,.875,0));for(const s of[-1,1]){const k=mesh(rbox(.04,.17,.04,.012),M(DWOOD),s*.07,.79,0);k.rotation.z=-s*.7;g.add(k)}for(const y of[.25,.6])reif(g,.06,.009,y,M(WOOD));for(let i=0;i<6;i++){const a=i*1.1;kiesel(g,Math.cos(a)*.17,.012,Math.sin(a)*.17,.022+(i%3)*.008,KIES[i%4])}},
 starlamp(g){const w=M(WOOD),go=M('#e0a040');for(const [y,r] of[[.13,.1],[.45,.084],[.95,.074],[1.4,.064]])reif(g,r,.01,y,w);g.add(mesh(cyl(.05,.075,.08,14),go,0,1.47,0));reif(g,.165,.012,.1,w);for(let i=0;i<8;i++){const a=i/8*TAU;nagel(g,Math.cos(a)*.13,.1,Math.sin(a)*.13,'y',.012,'#e0a040')}for(let i=0;i<4;i++){const a=i/4*TAU;stab(g,[Math.cos(a)*.05,1.42,Math.sin(a)*.05],[Math.cos(a)*.11,1.5,Math.sin(a)*.11],.009,go);g.add(mesh(sph(.014,8,6),go,Math.cos(a)*.11,1.505,Math.sin(a)*.11,false))}for(let i=0;i<4;i++){const l=mesh(blattGeo(),VC2,0,.09,.12,false);l.rotation.y=i*.7-1;l.scale.setScalar(.22);g.add(l)}}
};
// Haus: Ecksteine, Dachrinne mit Fallrohr, Nägel an den Giebelbrettern, Schornsteintopf
function hausDetail(g,{W,H,D,b,ang,L,RD,ry}){const cs=['#d8b58c','#e3c193','#c9a47a'];for(const sx of[-1,1])for(const sz of[-1,1])for(let k=0;k<Math.floor(H/.225);k++){const w=k%2?.2:.13,m=mesh(rbox(w,.19,k%2?.13:.2,.03),T(cs[(k+(sx>0?1:0))%3],'clay'),sx*(W/2+.075-w/2),b+.12+k*.225,sz*(D/2+.03-(k%2?.13:.2)/2+.03));g.add(m)}
 const ex=Math.cos(ang)*(L+.02),ey=ry-Math.sin(ang)*(L+.02)-.06,m=M('#a5653a');for(const s of[-1,1]){const r=mesh(cyl(.05,.05,RD-.04,10),m,s*ex,ey,0);r.rotation.x=PI/2;g.add(r);for(const z of[-1.4,-.7,0,.7,1.4]){const t=mesh(tor(.054,.009,TAU,5,12),M(IRON),s*ex,ey,z,false);g.add(t)}
  const zz=-D/2-.12,wx=s*(W/2+.14);stab(g,[s*ex,ey-.02,zz],[wx,ey-.32,zz],.034,m,8);stab(g,[wx,ey-.3,zz],[wx,.1,zz],.034,m,8);for(const y of[.5,1.3])reif(g,.037,.008,y,M(IRON),wx,zz);
  for(const z of[-1,1])for(let i=0;i<5;i++){const u=(i+.5)/5*L;nagel(g,s*Math.cos(ang)*u,ry-.17-Math.sin(ang)*u,z*(RD/2+.031),z>0?'z':'-z',.017)}}
 g.add(mesh(cyl(.13,.16,.2,16),T('#c8623c','clay'),-.85,b+H+2.1,-.5));reif(g,.135,.018,b+H+2.2,T('#d5734a','clay'),-.85,-.5);g.add(mesh(cyl(.105,.105,.01,14),M('#3a2c26'),-.85,b+H+2.196,-.5,false))}
// Hering im Winkel a: steckt schräg im Boden, der Kopf zeigt vom Zelt weg. p(h, e) = Punkt h über der Mitte und e zum Zelt hin
function hering(a,s){const c=Math.cos(a),q=Math.sin(a),n=.38,u=V3(c*Math.sin(n),Math.cos(n),q*Math.sin(n)),m=[c*1.75*s,.12,q*1.75*s];
 return{m,u,q:new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),u),p:(h,e=0)=>[m[0]+u.x*h-c*Math.cos(n)*e,m[1]+u.y*h+Math.sin(n)*e,m[2]+u.z*h-q*Math.cos(n)*e]}}
// Zelt: Nähte, Saum, Abspannseile zu den Heringen, Lattenkiste, Schleifen am Eingang
function zeltDetail(g,s){const RR=1.65*s,HH=2.3*s,y0=1.15*s+.05,nm=M('#f1d6a8'),se=M('#e2c48f'),P=(a,u,o=0)=>[Math.sin(a)*(RR*u+o),HH*(.5-u)+y0,Math.cos(a)*(RR*u+o)];
 for(let k=0;k<10;k++){const a=(k+.5)*PI/5;stab(g,P(a,.05,.006),P(a,1,.006),.013*s,nm,6);const b=a+PI/5;if(k!==9)stab(g,P(a,.985,.012),P(b,.985,.012),.02*s,se,6)}reif(g,RR*.055,.02*s,HH*.445+y0,se);
 for(let i=0;i<10;i++){const a=(i+.5)/10*TAU;if(!i||Math.sin(a)>=.85)continue;const c=Math.cos(a),q=Math.sin(a),r=RR*.72*.951*.966,y=HH*(.5-.72)+y0,E=hering(a,s),t=E.p(.158,.05);stab(g,[c*r,y,q*r],t,.011,se,6);const f=mesh(sph(.05*s,10,6),nm,c*r,y,q*r,false);f.scale.set(.35,1,1);f.rotation.y=-a;g.add(f);// Seil zweimal eng um den Hering gelegt, zum Zelt hin verknotet, mit kurzem losem Ende
  for(const h of[.147,.168]){const k=mesh(tor(.04,.0105,TAU,6,16),se,...E.p(h),false);k.quaternion.setFromUnitVectors(V3(0,0,1),E.u);g.add(k)}{const k=mesh(sph(.021,8,6),se,...t,false);g.add(k);const e=E.p(.085,.066);stab(g,t,[e[0]-q*.03,e[1],e[2]+c*.03],.008,se,5)}
  const m=mesh(sph(.024,8,6),M(DWOOD),lerp(c*r,t[0],.6),lerp(y,t[1],.6),lerp(q*r,t[2],.6),false);m.scale.y=1.5;g.add(m)}
 for(const q of[-1,1]){const z=1.24*s;for(const h of[.35,.62,.9]){const e=(h-.62)*s,x=q*(.25*s-0)-q*e*Math.sin(.35),b=mesh(rbox(.1,.035,.022,.008),M(TERRA),x,h*s+.02,z-e*.62+.045,false);b.rotation.set(-.6,0,q*.35);g.add(b)}}
 const cr=new THREE.Group();cr.position.set(1.61*s,.2,.785*s);cr.rotation.y=1.117;g.add(cr);const w=M(WOOD),d=M(DWOOD);for(const sx of[-1,1]){for(const sz of[-1,1]){cr.add(mesh(rbox(.06,.43,.06,.012),d,sx*.235,.0,sz*.165));for(let i=0;i<3;i++)nagel(cr,sx*.235,-.13+i*.13,sz*.196,sz>0?'z':'-z',.011)}for(const y of[-.065,.065]){cr.add(mesh(rbox(.44,.01,.004,.001),d,0,y,sx*.181,false));cr.add(mesh(rbox(.004,.01,.3,.001),d,sx*.251,y,0,false))}}for(const x of[-.12,0,.12])cr.add(mesh(rbox(.008,.004,.34,.001),d,x,.2015,0,false));
 stab(g,[0,2.4*s-.2,0],[0,2.4*s-.12,0],.05,se,10)}
// Laden: Nägel, Preisschilder, Deckel und Etiketten auf den Gläsern, Kistenlatten, Troddeln am Vordach
function standDetail(g){const d=M(DWOOD),cr=M(CREAM);for(let i=0;i<9;i++)for(const z of[.95,1.08])nagel(g,-1.36+i*.34,.135,z,'y',.014);for(let i=0;i<8;i++)for(const y of[.2,.9])nagel(g,-1.14+i*.325,y,.982,'z',.014);g.add(mesh(rbox(2.7,.03,.02,.008),d,0,1.0,1.1,false));
 for(let i=0;i<5;i++){const x=-1+i*.5;g.add(mesh(cyl(.09,.1,.05,14),M(WOOD),x,1.78,-.75));g.add(mesh(sph(.025,8,6),d,x,1.815,-.75));const e=mesh(cyl(.1245,.1265,.1,14,true),cr,x,1.62,-.75,false);g.add(e);nagel(g,x,1.62,-.625,'z',.028,TERRA)}
 for(const x of[-.95,-.35]){g.add(mesh(rbox(.54,.02,.012,.004),M(WOOD),x,1.16,.832,false));for(const s of[-1,1])nagel(g,x+s*.22,1.2,.832,'z',.011);const p=new THREE.Group();p.position.set(x,1.12,1.02);p.rotation.x=-.25;p.add(mesh(rbox(.2,.12,.014,.008),cr,0,.04,0));p.add(mesh(rbox(.11,.014,.004,.001),d,0,.06,.009,false));p.add(mesh(rbox(.07,.014,.004,.001),d,0,.03,.009,false));g.add(p)}
 for(let i=0;i<10;i++)naht(g,linie([-1.51+i*.335-.13,2.335,1.195],[-1.51+i*.335+.13,2.335,1.195]),5,i%2?TERRA:CREAM,.0055);for(let i=0;i<9;i++)g.add(mesh(sph(.024,8,6),M('#e0a040'),-1.3425+i*.335,2.2,1.17,false));for(const x of[-1.38,1.38])for(const z of[-.8,1.0]){reif(g,.084,.012,.35,M(WOOD),x,z);const t=reif(g,.082,.011,1.5,M('#e8d3a4'),x,z);t.position.y=1.5;reif(g,.082,.011,1.525,M('#e8d3a4'),x,z)}}
// Wiese: Kiesel am Wegrand, Kleeblätter, Pilze und gefallenes Laub. Vielfach gesetzte Teile, ohne Schatten
function kleinkram(){const r=mulberry(515),K=[],B=[],P=[],L=[],frei=(x,z,m)=>edge(x,z)>3.3&&!imBau(x,z,m)&&!imDaw(x,z,m)&&wegDaw(x,z)>.6&&wegCole(x,z)>.6&&Math.hypot(x,z+1.5)>PR+.4&&riverE(x,z)>.6&&(platOff(x,z)<.01||platOff(x,z)>1.55)&&(x<5||z<7||aufFrei(x,z,.1)&&!aufWand(x,z)&&wegD(x,z)>.6),G=['#ffffff','#e4eec0','#cfe0a0'];
 let t=0;while(K.length<150&&t++<9000){const a=r()*TAU,d=Math.sqrt(r())*24,x=Math.cos(a)*d,z=Math.sin(a)*d,p=pathD(x,z);if(!frei(x,z,.35)||p<.75||p>1.35)continue;for(let i=0;i<3;i++){const s=.028+r()*.05,X=x+(r()-.5)*.34,Z=z+(r()-.5)*.34;K.push({x:X,y:hAt(X,Z)+s*.15,z:Z,sx:s*1.25,sy:s*.75,sz:s,ry:r()*TAU,c:pick(['#fff4e4','#d8cabb','#b9a896','#e8d2b2'],r)})}}
 t=0;while(B.length<130&&t++<9000){const a=r()*TAU,d=Math.sqrt(r())*24,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!frei(x,z,.4)||pathD(x,z)<1.3)continue;for(let i=0;i<5;i++){const X=x+(r()-.5)*.8,Z=z+(r()-.5)*.8,s=.75+r()*.6;if(!frei(X,Z,.35))continue;B.push({x:X,y:hAt(X,Z),z:Z,sx:s,sy:s,sz:s,ry:r()*TAU,c:pick(G,r)})}}
 for(const q of W.trees){if(q.kind==='palm')continue;for(let i=0;i<7;i++){const a=r()*TAU,d=.8+r()*1.3,x=q.x+Math.cos(a)*d,z=q.z+Math.sin(a)*d;if(!frei(x,z,.35))continue;const s=.75+r()*.5;if(q.kind!=='pine')L.push({x,y:hAt(x,z)+.03,z,sx:s,sy:s,sz:s,ry:r()*TAU,rx:(r()-.5)*.5,c:pick(['#ffffff','#ffcf8a','#e6ff9a','#ff9f6a'],r)})}
  if(r()<.45){const a=r()*TAU;for(let i=0;i<3;i++){const x=q.x+Math.cos(a+i*.32)*(.72+i*.09),z=q.z+Math.sin(a+i*.32)*(.72+i*.09);if(!frei(x,z,.35)||pathD(x,z)<1)continue;const s=.7+r()*.6;P.push({x,y:hAt(x,z)-.01,z,sx:s,sy:s,sz:s,ry:r()*TAU,rx:(r()-.5)*.2,c:'#ffffff'})}}}
 instances(sph(.7,9,6),ROCKH,K,false);
 instances(geo('klee',()=>{const a=C('#4f8a2e'),b=C('#86b84a'),h=C('#dbe8b4');return gridGeo(2,24,(u,v,k)=>{const w=v*TAU,q=Math.pow(Math.abs(Math.cos(w*1.5)),.45);k.copy(a).lerp(b,u*q);if(u>.3&&u<.7)k.lerp(h,.45*q);return[Math.cos(w)*.105*u*q,.075+.02*u,-Math.sin(w)*.105*u*q]})}),VC2,B,false);
 instances(geo('laubB',()=>{const a=C('#c98a3a'),b=C('#e5ab4e'),d=C('#8f5a24');return gridGeo(5,4,(u,v,k)=>{const e=v*2-1,w=.05*Math.pow(Math.sin(PI*Math.min(1,.04+u*.96)),.8);k.copy(a).lerp(b,Math.abs(e));if(Math.abs(e)<.1)k.copy(d);return[e*w,.012+Math.abs(e)*.018+.02*Math.sin(u*PI),(u-.5)*.17]})}),VC2,L,false);
 instances(pilzGeo(),VC2,P,false)}
function pilzGeo(){return geo('pilz',()=>{const st=C('#f6e8cc'),ro=C('#cf4a2e'),dr=C('#8f2c1c'),w=C('#fff6e2'),Q=[[.03,0],[.024,.05],[.021,.1],[.03,.104],[.078,.102],[.084,.115],[.072,.145],[.045,.168],[.001,.176]];return gridGeo(8,14,(u,v,k)=>{const i=Math.round(u*8),a=-v*TAU;k.copy(i<3?st:i<4?w:ro);if(i===4)k.copy(dr);if(i>4&&i<8&&(Math.round(v*14)+i*2)%5===0)k.copy(w);return[Math.cos(a)*Q[i][0],Q[i][1],Math.sin(a)*Q[i][0]]})})}
function mkFurn(id){const g=new THREE.Group();FB[id](g);if(FD[id])FD[id](g);return bake(g)}

// ---------- Gebäude ----------
const plasterTex=canvasTex(512,512,(x,s)=>{x.fillStyle='#eeeeee';x.fillRect(0,0,s,s);const r=mulberry(14);for(let i=0;i<330;i++){const a=r()*s,b=r()*s,q=22+r()*46,an=r()*TAU,l=.5+r()*.9;wrapDraw(x,s,()=>{for(const [o,c] of[[0,'rgba(150,118,88,.13)'],[-3,'rgba(255,255,255,.42)']]){x.strokeStyle=c;x.lineWidth=7;x.lineCap='round';x.beginPath();x.arc(a,b+o,q,an,an+l);x.stroke()}})}for(let i=0;i<2600;i++){x.fillStyle=r()<.5?'rgba(130,98,70,.17)':'rgba(255,255,255,.5)';x.fillRect(r()*s,r()*s,1+r()*2,1+r()*2)}},[.55,.55],.52);
const plaster=c=>MC['pl'+c]||(MC['pl'+c]=new THREE.MeshStandardMaterial({color:C(c),map:plasterTex,roughness:.95}));
const shades=(c,n=4)=>Array.from({length:n},(_,i)=>{const k=new THREE.Color(c);k.lerp(new THREE.Color(i%2?'#ffb27a':'#7a2a14'),[.0,.14,.13,.27][i%4]);return '#'+k.getHexString()});
const ziegelGeo=h=>geo('ziegel'+h.toFixed(3),()=>{const q=[[.02,-h/2+.1,.3],[.135,-h/2+.09,.38],[.15,-h/2+.012,.7],[.17,-h/2-.006,1.12],[.19,-h/2+.016,1.08],[.18,-h/2+.12,1],[.135,h/2,.8]],n=9,g=new THREE.LatheGeometry(q.map(a=>new THREE.Vector2(a[0],a[1])),n,-.3,PI+.6),c=[];for(let i=0;i<=n;i++)for(const a of q)c.push(a[2],a[2]*(a[2]<.6?.9:1),a[2]*(a[2]<.6?.85:1));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g});
// Dachseite mit einzelnen, gewölbten Ziegeln; Ursprung am First, fällt nach +x
function tileSlope(L,D,c,ton){const g=new THREE.Group(),sh=ton||shades(c),r=mulberry(7),nz=Math.round(D/.34),nx=Math.round(L/.36),dz=D/nz,dx=L/nx;g.add(mesh(rbox(L,.1,D,.03),T(sh[2],'clay'),L/2,-.06,0));
 for(let i=nx-1;i>=0;i--)for(let j=0;j<nz;j++){const t=mesh(ziegelGeo(dx*1.32),T(sh[Math.floor(r()*4)],'clay'),(i+.5)*dx+.03,.0+r()*.015,(j+.5)*dz-D/2);t.rotation.z=PI/2+.09;g.add(t)}return g}
function stoneArch(g,w,h,z,c='#d8b58c'){const cs=[c,'#c69c72','#e6c9a2'],n=9,R=w/2+.1;for(let i=0;i<=n;i++){const a=i/n*PI,s=mesh(rbox(.2,.2,.16,.05),T(cs[i%3],'clay'),Math.cos(a)*R,h-w/2+Math.sin(a)*R,z);s.rotation.z=a;g.add(s)}for(const s of[-1,1])for(let k=0;k*.26<h-w/2-.1;k++)g.add(mesh(rbox(.2,.25,.17,.05),T(cs[(k+1)%3],'clay'),s*R,h-w/2-.24-k*.26,z))}
function archShape(w,h){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-w/2);s.absarc(0,h-w/2,w/2,0,PI,false);s.lineTo(-w/2,0);return s}
function archDoor(g,w,h,y,z){const q=new THREE.Group();q.position.set(0,y,z);g.add(q);q.add(mesh(geo(`adoor${w},${h}`,()=>{const e=new THREE.ExtrudeGeometry(archShape(w,h),{depth:.06,bevelEnabled:false,curveSegments:14});return e}),M(WOOD),0,0,0));for(let i=1;i<5;i++){const x=-w/2+i*w/5,hh=h-w/2+Math.sqrt(Math.max(0,w*w/4-x*x))-.03;q.add(mesh(rbox(.02,hh,.02,.006),M('#70401f'),x,hh/2,.065,false))}for(const yy of[.28,h-w/2])q.add(mesh(rbox(w*.62,.06,.03,.012),M(IRON),-w*.17,yy,.075));q.add(mesh(sph(.045,10,8),M('#e0a040'),w*.32,h*.44,.1));{const ms=M('#e0a040');q.add(mesh(rbox(.075,.2,.014,.006),ms,w*.32,h*.41,.068));q.add(mesh(rbox(.016,.034,.008,.002),M('#3d2415'),w*.32,h*.36,.078,false));for(const yy of[.28,h-w/2]){for(let i=0;i<4;i++)nagel(q,-w*.43+i*w*.165,yy,.091,'z',.017,'#8a7260');const e=mesh(tor(.032,.011,TAU,6,14),M(IRON),w*.15,yy,.077);q.add(e)}const rg=mesh(tor(.055,.012,TAU,7,20),ms,0,h*.66,.085);q.add(rg);nagel(q,0,h*.66+.055,.07,'z',.024,'#e0a040');q.add(mesh(rbox(w+.12,.06,.22,.025),T('#c9ae8a','rock'),0,.0,.1))}stoneArch(q,w,h,.03)}
function woodWin(g,x,y,z,ry=0,box=true){const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry;g.add(q);const d=M(DWOOD),w=M(WOOD);q.add(mesh(rbox(.52,.6,.05,.02),winMat,0,0,.0,false));for(const s of[-1,1])q.add(mesh(rbox(.085,.66,.11,.03),w,s*.28,0,.03));const t=mesh(rbox(.74,.12,.13,.045),d,0,.35,.03);q.add(t);q.add(mesh(rbox(.72,.09,.15,.03),d,0,-.34,.04));q.add(mesh(rbox(.045,.6,.05,.012),w,0,0,.04,false));q.add(mesh(rbox(.52,.045,.05,.012),w,0,.03,.04,false));if(box){for(const s of[-1,1]){q.add(mesh(rbox(.05,.1,.09,.018),d,s*.3,-.41,.05));nagel(q,s*.28,.25,.086,'z',.013);nagel(q,s*.28,-.24,.086,'z',.013);q.add(mesh(rbox(.014,.58,.014,.004),M('#e2b073'),s*.232,0,.052,false))}q.add(mesh(rbox(.47,.014,.014,.004),M('#e2b073'),0,.285,.052,false));q.add(mesh(rbox(.46,.05,.05,.015),w,0,.425,.03));q.add(mesh(rbox(.74,.18,.2,.05),w,0,-.45,.14));q.add(mesh(rbox(.75,.02,.206,.006),d,0,-.455,.14,false));for(const s of[-1,1])for(const y of[-.41,-.5])nagel(q,s*.31,y,.24,'z',.012);blooms(q,0,-.33,.15,.56,4)}}
// ---------- Dein Haus von außen: Dach, Fassade, Haustür, Briefkasten ----------
const HAUS={dach:{n:'Dach',p:500,w:{terra:{n:'Terrakotta',c:'#d5592f'},rot:{n:'Ziegelrot',c:'#a83a32'},schiefer:{n:'Schiefer',c:'#566574'},moos:{n:'Moosgrün',c:'#6f8a42'},meer:{n:'Meerblau',c:'#3b8a94'},flieder:{n:'Flieder',c:'#8f76b4'},honig:{n:'Honiggelb',c:'#d9982f'},holz:{n:'Holzschindeln',c:'#8f6440',art:'holz'},stroh:{n:'Strohdach',c:'#d6b05c',art:'stroh'}}},
 wand:{n:'Fassade',p:600,w:{creme:{n:'Creme',c:'#fff0d6'},weiss:{n:'Weiß',c:'#fffaf2'},sonne:{n:'Sonnengelb',c:'#f8d684'},rosa:{n:'Rosé',c:'#f5c3b8'},mint:{n:'Mint',c:'#c6e0bf'},himmel:{n:'Himmelblau',c:'#b3d6e6'},brett:{n:'Holz natur',c:'#c28a56',art:'brett'},brettrot:{n:'Schwedenrot',c:'#a8443a',art:'brett'},brettblau:{n:'Holz blau',c:'#6f97ae',art:'brett'},klinker:{n:'Klinker',c:'#bf6444',art:'klinker'},natur:{n:'Naturstein',c:'#c2b19a',art:'natur'}}},
 tuer:{n:'Haustür',p:300,w:{eiche:{n:'Eichentür'},auge:{n:'Rot mit Bullauge',c:'#b8433a'},kass:{n:'Blaue Kassettentür',c:'#46789a'},halb:{n:'Grüne Halbtür',c:'#6b8f4e'},glas:{n:'Weiße Glastür',c:'#fbf4e6'},nuss:{n:'Nussbaum, zweiflügelig',c:'#6a4028'}}},
 post:{n:'Briefkasten',p:200,w:{terra:{n:'Terrakotta',c:'#d5562f'},meer:{n:'Meerblau',c:'#3f8f95'},haus:{n:'Kleines Häuschen'},saeule:{n:'Rote Postsäule'},stein:{n:'Steinsäule'}}}};
// Farbtöne für Dächer: hellere und dunklere Ziegel derselben Farbe
const dachTon=c=>[1,1.12,.84,.94].map(f=>'#'+new THREE.Color(c).multiplyScalar(f).getHexString());
const hausW=k=>HAUS[k].w[S.haus[k]]||Object.values(HAUS[k].w)[0];
const WTEX={
 brett(x,s,c){const r=mulberry(5),k=new THREE.Color();for(let i=0;i<8;i++){k.set(c).multiplyScalar(.93+r()*.12);x.fillStyle='#'+k.getHexString();x.fillRect(0,i*64,s,64);for(let q=0;q<9;q++){const y=i*64+8+r()*48,a=r()*s,l=70+r()*200;x.strokeStyle=r()<.6?'rgba(50,25,10,.13)':'rgba(255,240,215,.13)';x.lineWidth=1+r()*1.8;for(const o of[-s,0]){x.beginPath();x.moveTo(a+o,y);x.bezierCurveTo(a+o+l*.3,y+3,a+o+l*.6,y-3,a+o+l,y+1);x.stroke()}}
  x.fillStyle='rgba(255,245,225,.3)';x.fillRect(0,i*64,s,4);const g=x.createLinearGradient(0,i*64+46,0,i*64+64);g.addColorStop(0,'rgba(30,14,6,0)');g.addColorStop(1,'rgba(30,14,6,.5)');x.fillStyle=g;x.fillRect(0,i*64+46,s,18);const a=(i*197+60)%s;x.fillStyle='rgba(35,18,8,.55)';x.fillRect(a,i*64,3,64);for(const q of[-10,13])for(const e of[18,42]){x.beginPath();x.arc(a+q,i*64+e,2.2,0,TAU);x.fill()}}},
 klinker(x,s,c){const r=mulberry(8),k=new THREE.Color();x.fillStyle='#dcc6a4';x.fillRect(0,0,s,s);for(let j=0;j<16;j++)for(let i=-1;i<8;i++){k.set(c).multiplyScalar(.8+r()*.36);if(i<0)continue;const a=i*64+(j%2)*32;for(const o of a+64>s?[a,a-s]:[a]){x.fillStyle='#'+k.getHexString();rrect(x,o+2.5,j*32+2.5,59,27,4);x.fill();x.fillStyle='rgba(255,235,210,.2)';x.fillRect(o+5,j*32+4,54,3);x.fillStyle='rgba(50,15,5,.2)';x.fillRect(o+5,j*32+25,54,4)}}},
 natur(x,s,c){const r=mulberry(12),k=new THREE.Color();x.fillStyle='#8f7d68';x.fillRect(0,0,s,s);for(let j=0;j<8;j++){let a=0;const st=(j%2)*38;while(a<s-1){let w=52+r()*66;if(s-a-w<50)w=s-a;k.set(c).multiplyScalar(.84+r()*.3);if(r()<.35)k.lerp(new THREE.Color('#c98f64'),.25);for(const o of[a+st,a+st-s]){x.fillStyle='#'+k.getHexString();rrect(x,o+3,j*64+3,w-6,58,15);x.fill();x.save();x.clip();x.fillStyle='rgba(255,248,232,.28)';x.fillRect(o,j*64+3,w,9);x.fillStyle='rgba(60,40,25,.2)';x.fillRect(o,j*64+50,w,12);x.restore()}a+=w}}}};
const wandMat=w=>!w.art?plaster(w.c):MC['wm'+w.art+w.c]||(MC['wm'+w.art+w.c]=new THREE.MeshStandardMaterial({map:canvasTex(512,512,(x,s)=>WTEX[w.art](x,s,w.c),[.5,.5],.14),roughness:.88}));
// Wandtextur an Vorder- und Seitenflächen gleich ausrichten
function uvHaus(g){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,Math.abs(n.getZ(i))>.5?p.getX(i):p.getZ(i),p.getY(i));return g}
// Schindeln und Stroh statt Ziegel; gleiche Lage wie tileSlope
function holzSlope(L,D,c){const g=new THREE.Group(),sh=dachTon(c),r=mulberry(7),nz=Math.round(D/.27),nx=Math.round(L/.27),dz=D/nz,dx=L/nx;g.add(mesh(rbox(L,.1,D,.03),M(sh[2]),L/2,-.06,0));
 for(let i=nx-1;i>=0;i--)for(let j=0;j<nz;j++){const w=dz*(.9+r()*.08),t=mesh(rbox(dx*1.45,.045,Math.round(w*50)/50,.012),M(sh[Math.floor(r()*3)]),(i+.5)*dx+.02+r()*.03,.04+r()*.012,(j+.5)*dz-D/2+(i%2?.03:-.03)*(j&&j<nz-1?1:0));t.rotation.z=.1;g.add(t)}return g}
function strohSlope(L,D,c){const g=new THREE.Group(),sh=['#d9b562','#e4c67c','#c79a48','#d2a854'],r=mulberry(7),n=4,nz=Math.round(D/.105),dx=L/n;g.add(mesh(rbox(L,.16,D,.05),T('#b98e44','straw'),L/2,-.04,0));
 for(let i=n-1;i>=0;i--){for(let j=0;j<nz;j++){const t=mesh(cyl(.05,.085,Math.round((dx*1.32+r()*.09)*50)/50,8),T(sh[Math.floor(r()*4)],'straw'),(i+.5)*dx+.04+r()*.04,.07+r()*.015,(j+.5)*D/nz-D/2);t.rotation.z=PI/2+.11;t.scale.z=.95;g.add(t)}if(i)stab(g,[i*dx+.12,.165,-D/2+.02],[i*dx+.12,.165,D/2-.02],.016,M('#8a5f34'),6)}return g}
function mkTuer(g,w,h,y,z,id){const o=HAUS.tuer.w[id]||{};if(!o.c)return archDoor(g,w,h,y,z);const q=new THREE.Group(),m=M(o.c),dk='#'+new THREE.Color(o.c).multiplyScalar(.72).getHexString(),d=M(dk),go=M('#e0a040',{roughness:.4});q.position.set(0,y,z);g.add(q);const ad=(ge,ma,x,yy,zz)=>{const a=mesh(ge,ma,x,yy,zz,false);q.add(a);return a};
 q.add(mesh(geo(`adoor${w},${h}`,()=>new THREE.ExtrudeGeometry(archShape(w,h),{depth:.06,bevelEnabled:false,curveSegments:14})),m,0,0,0));
 const bogen=(a,b,yy,ma,zz,t=.02)=>ad(geo(`bog${a},${b},${t}`,()=>new THREE.ExtrudeGeometry(archShape(a,b),{depth:t,bevelEnabled:false,curveSegments:14})),ma,0,yy,zz),feld=(x,yy,a,b)=>{ad(rbox(a,b,.024,.01),d,x,yy,.066);ad(rbox(a-.05,b-.05,.036,.014),m,x,yy,.07)},griff=(x,yy)=>{ad(rbox(.06,.17,.014,.006),go,x,yy,.075);ad(sph(.04,14,10),go,x,yy+.02,.115);ad(rbox(.014,.032,.008,.002),M('#3d2415'),x,yy-.05,.084)},latten=(a,b)=>{for(let i=1;i<5;i++){const x=-w/2+i*w/5,hh=Math.min(b,h-w/2+Math.sqrt(Math.max(0,w*w/4-x*x))-.03);ad(rbox(.016,hh-a,.012,.004),d,x,(a+hh)/2,.062)}},scharnier=yy=>{ad(rbox(w*.5,.05,.022,.01),M(IRON),-w*.22,yy,.072);for(let i=0;i<3;i++)nagel(q,-w*.42+i*w*.17,yy,.085,'z',.014,'#8a7260')};
 if(id==='auge'){latten(.02,9);scharnier(.26);scharnier(.62);ad(cyl(.15,.15,.02,26),winMat,0,1.0,.07).rotation.x=PI/2;ad(tor(.155,.026,TAU,10,30),go,0,1.0,.078);ad(rbox(.29,.014,.014,.004),go,0,1.0,.084);ad(rbox(.014,.29,.014,.004),go,0,1.0,.084);for(let i=0;i<8;i++)nagel(q,Math.cos(i*PI/4)*.155,1.0+Math.sin(i*PI/4)*.155,.103,'z',.012,'#fff0c8');griff(w*.32,.6)}
 if(id==='kass'){for(const s of[-1,1]){feld(s*.185,.26,.3,.36);feld(s*.185,.68,.3,.36)}bogen(.62,.4,.92,d,.052,.02);bogen(.54,.34,.95,winMat,.064,.012);ad(rbox(.022,.3,.02,.005),m,0,1.1,.08);for(const s of[-1,1]){const b=ad(rbox(.018,.2,.02,.005),m,s*.1,1.09,.08);b.rotation.z=-s*.7}griff(0,.5);ad(rbox(.2,.045,.016,.008),go,0,.9,.068)}
 if(id==='halb'){latten(.02,.62);latten(.72,9);ad(rbox(w,.02,.03,.004),M('#2a1c14'),0,.655,.055);ad(rbox(w*.96,.045,.12,.015),M(WOOD),0,.7,.09);scharnier(.2);scharnier(.5);scharnier(.95);const hz=ad(geo('tuerherz',()=>{const s=new THREE.Shape();s.moveTo(0,-.1);s.bezierCurveTo(-.17,.02,-.09,.13,0,.055);s.bezierCurveTo(.09,.13,.17,.02,0,-.1);return new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false})}),winMat,0,1.15,.062);hz.scale.setScalar(1.15);griff(w*.32,.46);{const k=T('#c8623c','clay');ad(rbox(.6,.085,.1,.018),k,0,.765,.115);ad(rbox(.63,.022,.125,.008),T('#d5734a','clay'),0,.805,.115);ad(rbox(.57,.012,.085,.004),M('#4a3020'),0,.815,.115);for(let i=0;i<11;i++){const l=ad(sph(.034,10,8),LEAFV2,-.26+i*.052,.825+(i%3)*.011,.115+(i%2?.028:-.018));l.scale.set(1.1,.75,.9)}for(let i=0;i<4;i++){const l=ad(sph(.026,8,6),LEAFV2,-.22+i*.147,.79-(i%2)*.018,.172);l.scale.set(.9,1.25,.6)}for(let i=0;i<6;i++){const f=flowerHead(['#f58fa8','#fff6e6','#f4705c','#ffc84a','#f58fa8','#fff6e6'][i],.34+(i%2)*.05);f.position.set(-.235+i*.094,.857+(i%2)*.017,.135+(i%3)*.012);f.rotation.set(.75+(i%2)*.15,0,(i%3-1)*.25);q.add(f)}}}
 if(id==='glas'){feld(0,.24,.62,.32);bogen(.68,.86,.45,d,.05,.02);bogen(.6,.8,.48,winMat,.062,.012);ad(rbox(.026,.78,.022,.006),m,0,.87,.08);for(const yy of[.72,.96])ad(rbox(.6,.026,.022,.006),m,0,yy,.08);griff(w*.4,.56)}
 if(id==='nuss'){ad(rbox(.016,h-.03,.02,.004),M('#1f120b'),0,h/2,.06);for(const s of[-1,1]){feld(s*.21,.25,.3,.34);feld(s*.21,.72,.3,.46);griff(s*.055,.52)}bogen(.6,.32,1.0,d,.052,.018);bogen(.52,.26,1.03,winMat,.062,.012);ad(rbox(.05,.3,.025,.006),m,0,1.14,.075)}
 ad(rbox(w+.12,.06,.22,.025),T('#c9ae8a','rock'),0,0,.1);stoneArch(q,w,h,.03);return q}
function mkPost(id){const g=new THREE.Group(),w=HAUS.post.w[id]||HAUS.post.w.terra,d=M(DWOOD),go=M('#e0a040',{roughness:.4}),ad=(ge,m,x,y,z,s=true)=>{const a=mesh(ge,m,x,y,z,s);g.add(a);return a};
 if(id==='haus'){const c=M('#fff0d4'),t=M(TERRA);ad(rbox(.1,.95,.1,.02),d,0,.47,0);for(const s of[-1,1])stab(g,[s*.03,.62,0],[s*.15,.86,0],.025,d,8);ad(rbox(.5,.05,.46,.015),M(WOOD),0,.9,0);ad(geo('posthaus',()=>{const s=new THREE.Shape();s.moveTo(-.19,0);s.lineTo(.19,0);s.lineTo(.19,.26);s.lineTo(0,.45);s.lineTo(-.19,.26);const e=new THREE.ExtrudeGeometry(s,{depth:.32,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});e.translate(0,0,-.16);return e}),c,0,.925,0);
  for(const s of[-1,1])for(let i=0;i<4;i++){const u=.035+i*.073,b=ad(rbox(.1,.02,.44,.006),M(['#d5592f','#c24d28'][i%2]),s*u*1.0,1.405-u+.012-.0,0);b.rotation.z=-s*(PI/4-.12)}const f=ad(cyl(.018,.018,.45,8),M('#a8431f'),0,1.415,0);f.rotation.x=PI/2;
  ad(rbox(.2,.035,.014,.006),M('#3d2415'),0,1.16,.175,false);ad(rbox(.24,.02,.03,.006),go,0,1.187,.18,false);ad(geo('postbg',()=>new THREE.ExtrudeGeometry(archShape(.12,.15),{depth:.012,bevelEnabled:false})),M(WOOD),0,.935,.172,false);ad(sph(.009,8,6),go,.035,1.0,.19,false);for(const s of[-1,1]){ad(rbox(.012,.09,.09,.004),winMat,s*.202,1.08,0,false);ad(rbox(.016,.012,.11,.003),d,s*.204,1.08,0,false);ad(rbox(.016,.11,.012,.003),d,s*.204,1.08,0,false)}blooms(g,-.17,.95,.2,.12,2);return bake(g)}
 if(id==='saeule'){const r=M('#b52f2a',{roughness:.45}),k=M('#2a2624'),r2=M('#972420',{roughness:.45});ad(cyl(.23,.25,.12,28),k,0,.06,0);ad(cyl(.2,.2,.95,32),r,0,.6,0);for(const y of[.16,1.0])ad(tor(.2,.018,TAU,8,32),r2,0,y,0).rotation.x=PI/2;ad(cyl(.235,.225,.07,32),r,0,1.11,0);const c=ad(geo('postkap',()=>new THREE.SphereGeometry(.225,28,10,0,TAU,0,PI/2)),r,0,1.14,0);c.scale.y=.42;ad(sph(.026,12,8),go,0,1.245,0);
  ad(rbox(.2,.035,.02,.006),k,0,.93,.19,false);ad(rbox(.24,.022,.05,.008),r2,0,.965,.195,false);ad(rbox(.17,.13,.012,.004),M('#fff6e2'),0,.78,.197,false);for(let i=0;i<3;i++)ad(rbox(.12-.03*(i%2),.011,.006,.002),M('#6a5a4c'),0,.82-i*.035,.204,false);for(const s of[-1,1])ad(rbox(.012,.62,.012,.004),r2,s*.13,.58,.155,false);ad(cyl(.018,.018,.012,14),go,.09,.55,.182,false).rotation.x=PI/2;return bake(g)}
 if(id==='stein'){const cs=['#c9b493','#b9a07c','#d6c3a2','#ac9676'];for(let j=0;j<5;j++)for(let i=0;i<2;i++)for(let q=0;q<2;q++){const e=j%2,a=e?.24:.2,b=e?.2:.24;ad(rbox(a,.19,b,.035),T(cs[(j*3+i*2+q)%4],'rock'),(i-.5)*a*.94,.1+j*.195,(q-.5)*b*.94)}ad(rbox(.56,.08,.56,.03),T('#e0cda8','rock'),0,1.02,0);ad(rbox(.44,.05,.44,.02),T('#c9b493','rock'),0,1.08,0);ad(rbox(.27,.15,.03,.012),go,0,.78,.225,false);ad(rbox(.2,.03,.02,.005),M('#3d2415'),0,.8,.236,false);ad(rbox(.23,.014,.03,.005),M('#fff0c0',{roughness:.4}),0,.826,.24,false);ad(rbox(.08,.03,.006,.002),M('#8a5f20'),0,.745,.241,false);
  ad(cyl(.13,.1,.16,20),T('#c8623c','clay'),0,1.18,0);ad(cyl(.145,.145,.035,20),T('#d5734a','clay'),0,1.25,0);blooms(g,0,1.29,0,.17,4);return bake(g)}
 if(id==='terra'){const m=mkFurn('mailbox');g.add(m);return g}
 const c=M(w.c),dk=M('#28686e');ad(cyl(.05,.065,.95,12),d,0,.47,0);ad(rbox(.34,.24,.5,.05),c,0,1,0);ad(geo('mbt2',()=>{const t=new THREE.CylinderGeometry(.17,.17,.5,20,1,false,-PI/2,PI);t.rotateX(-PI/2);return t}),c,0,1.11,0);const f=ad(cyl(.13,.13,.02,22),M(CREAM),0,1.07,.25);f.rotation.x=PI/2;ad(sph(.022,8,6),go,0,1.12,.27);for(const z of[-.16,0,.16])ad(tor(.172,.005,PI,5,18),dk,0,1.11,z,false);ad(rbox(.15,.02,.012,.005),M('#1f3f44'),0,1.066,.262,false);ad(rbox(.11,.07,.006,.002),M('#f6d9a8'),0,1.026,.268,false).rotation.z=.05;ad(tor(.13,.008,TAU,6,24),dk,0,1.07,.261,false);ad(rbox(.03,.24,.05,.012),d,.19,1.16,.05);ad(rbox(.03,.09,.13,.012),go,.19,1.26,.09);blooms(g,0,.07,.1,.24,3);return bake(g)}
// Kellerluke an der linken Hauswand
function mkLuke(){const g=new THREE.Group(),w=M(WOOD),d=M(DWOOD),I=M(IRON);for(const s of[-1,1])for(let i=0;i<3;i++){const q=mesh(rbox(.26,.2-.0,.16,.04),T(['#c9a47a','#d8b58c','#b8946c'][(i+s+1)%3],'clay'),-.13-i*.24,.1,s*.5);q.scale.y=1.75-i*.5;q.position.y=.1*q.scale.y;g.add(q)}g.add(mesh(rbox(.2,.2,1.1,.04),T('#c9a47a','clay'),-.8,.06,0));
 const t=new THREE.Group();t.position.set(-.4,.24,0);t.rotation.z=.36;g.add(t);t.add(mesh(rbox(.86,.05,.9,.015),d,0,0,0));for(const s of[-1,1]){for(let i=0;i<3;i++)t.add(mesh(rbox(.82,.04,.132,.012),w,0,.035,s*(.075+i*.142)));for(const x of[-.26,.26]){t.add(mesh(rbox(.06,.02,.36,.008),I,x,.062,s*.24));nagel(t,x,.075,s*.12,'y',.014,'#8a7260');nagel(t,x,.075,s*.36,'y',.014,'#8a7260')}const r=mesh(tor(.045,.01,TAU,6,16),I,-.05,.075,s*.075);r.rotation.x=PI/2-.3;t.add(r)}return g}
const dachSlope=(L,D,c,art)=>art==='holz'?holzSlope(L,D,c):art==='stroh'?strohSlope(L,D,c):tileSlope(L,D,c,art&&dachTon(c));
const mkHaus=()=>{const d=hausW('dach');return mkHouse('#fff0d6',d.c,0,{wand:hausW('wand'),art:d.art||(S.haus.dach==='terra'?0:'ton'),tuer:S.haus.tuer,og:S.raeume.og,uk:S.raeume.uk})};
function mkHouse(wall,roof,sign,o={}){const g=new THREE.Group(),W=3.1,H=o.og?3.2:1.85,D=3,GH=1.4,b=.24;
 g.add(mesh(rbox(W+.3,b+.1,D+.3,.08),T('#c69c72','clay'),0,b/2,0));const stein=(x,z,w,d,i)=>{const s=mesh(rockGeo(),ROCKM,x,.12,z);s.scale.set(w,.22,d);s.rotation.y=i;g.add(s)};// Sockelsteine rundherum, frei bleiben nur Türschwelle und Kellerluke
 for(let i=0;i<15;i++){const x=-W/2-.08+i*(W+.16)/14,z=-D/2+i*D/14;if(Math.abs(x)>=.5)stein(x,D/2+.12,.24,.18,i);stein(x,-D/2-.12,.24,.18,i+2);for(const q of[-1,1])if(!(o.uk&&q<0&&z>-1.36&&z<-.08))stein(q*(W/2+.12),z,.18,.24,i)}
 // Was am Haus auf der Erde steht, folgt dem Boden: Höhe an dieser Stelle gegenüber der Hausmitte
 const [hx,hz,ha]=o.wo||[...POS.house,.16],bo=(x,z)=>{const c=Math.cos(ha),s=Math.sin(ha);return hAt(hx+x*c+z*s,hz-x*s+z*c)-hAt(hx,hz)},imLaden=(x,z)=>{const c=Math.cos(ha),s=Math.sin(ha);return Math.abs(hx+x*c+z*s-POS.flor[0])<2.2&&Math.abs(hz-x*s+z*c-POS.flor[1])<1.8};
 g.add(mesh(geo('hbody'+H+(o.wand&&o.wand.art?'u':''),()=>{const s=new THREE.Shape();s.moveTo(-W/2,0);s.lineTo(W/2,0);s.lineTo(W/2,H);s.lineTo(0,H+GH);s.lineTo(-W/2,H);s.lineTo(-W/2,0);const e=new THREE.ExtrudeGeometry(s,{depth:D-.12,bevelEnabled:true,bevelSize:.05,bevelThickness:.06,bevelSegments:3});e.translate(0,0,-(D-.12)/2);return o.wand&&o.wand.art?uvHaus(e):e}),o.wand?wandMat(o.wand):plaster(wall),0,b,0));
 const ang=Math.atan2(GH,W/2),L=Math.hypot(GH,W/2)+.36,RD=D+.75,ry=b+H+GH+.12;for(const s of[-1,1]){const q=dachSlope(L,RD,roof,o.art);q.position.set(0,ry,0);q.rotation.set(0,s<0?PI:0,-ang);g.add(q);for(const z of[-1,1]){const f=mesh(rbox(L+.05,.17,.1,.04),M(WOOD),0,0,0);f.position.set(s*Math.cos(ang)*L/2,ry-.17-Math.sin(ang)*L/2,z*(RD/2-.02));f.rotation.z=-s*ang;g.add(f)}}
 const sh=shades(roof);for(let i=0;i<10;i++){const t=mesh(cyl(.17,.2,RD/9.2,12),o.art==='stroh'?T('#c79a48','straw'):o.art==='holz'?M(dachTon(roof)[i%3]):T((o.art?dachTon(roof):sh)[i%4],'clay'),0,ry+.03,-RD/2+(i+.5)*RD/10);t.rotation.x=PI/2-.05;g.add(t)}
 for(let k=0;k<6;k++)for(let i=0;i<4;i++){const a=i/4*TAU+(k%2)*.4,s=mesh(rockGeo(),ROCKM,-.85+Math.cos(a)*.15,b+H+.75+k*.2,-.5+Math.sin(a)*.15);s.scale.set(.26,.19,.26);s.rotation.y=k+i;g.add(s)}g.add(mesh(rbox(.62,.13,.62,.05),T('#b38762','clay'),-.85,b+H+1.95,-.5));g.userData.smoke=[-.85,b+H+2.05,-.5];hausDetail(g,{W,H,D,b,ang,L,RD,ry});
 if(o.uk){const l=mkLuke();l.position.set(-W/2-.02,0,-.72);g.add(l)}if(o.og){g.add(mesh(rbox(W+.16,.13,D+.16,.03),M(DWOOD),0,b+1.72,0));for(const s of[-1,1]){woodWin(g,s*.78,2.72,D/2+.02);woodWin(g,s*(W/2+.07),2.72,.1,s*PI/2);woodWin(g,s*.78,2.72,-D/2-.02,PI)}}
 o.tuer?mkTuer(g,.86,1.42,b-.02,D/2+.03,o.tuer):archDoor(g,.86,1.42,b-.02,D/2+.03);for(const s of[-1,1]){woodWin(g,s*1.05,1.28,D/2+.02);woodWin(g,s*(W/2+.07),1.3,.1,s*PI/2);woodWin(g,s*.78,1.3,-D/2-.02,PI)}
 if(!sign){const r=mesh(tor(.17,.05,TAU,8,22),M('#d8b58c'),0,H+.77,D/2+.05);g.add(r);const w=mesh(cyl(.16,.16,.04,20),winMat,0,H+.77,D/2+.03,false);w.rotation.x=PI/2;g.add(w)}
 if(!(o.wand&&o.wand.art)&&!o.og)[[-1.3,.55,.38],[1.05,1.97,.3],[-1.2,2.0,.26]].forEach(([x,y,s],i)=>{for(let k=0;k<2;k++){const m=mesh(rbox(.2,.11,.05,.03),T(k?'#d8b58c':'#e3c193','clay'),x+(k-.5)*s*.6,y+k*.09,D/2+.02);g.add(m)}});
 lampAt(g,-.8,bo(-.8,D/2+.48)-.008,D/2+.48,1.05);[[.0,2.0,.36],[.12,2.58,.31],[-.08,3.1,.33]].forEach(([x,z,r],i)=>{const m=mesh(trittGeo(i%4,'#e9d3ac'),ROCKH,x,.03+bo(x,z),z);m.scale.set(r/.35,1,r/.35*.8);m.rotation.y=i*.35;g.add(m)});
 [[-1.72,2.24,'#f58fa8',0],[2.02,2.16,'#f58fa8',1],[2.3,.5,'#f4705c',2],[-2.3,.52,'#fff6e6',1],[-1.1,-2.25,'#ffb347',0],[1.2,-2.25,'#fff6e6',2]].forEach(([x,z,c,i])=>{const h=bo(x,z);if(Math.abs(h)>.12||imLaden(x,z)||sign&&i===1)return;const q=mkBush(i,c);q.position.set(x,h-.015,z);q.scale.setScalar(.8);g.add(q);(g.userData.busch||(g.userData.busch=[])).push([x,z])});
 return bake(g)}
// Fahne aus Stoff: am Mast fest, Wellen wandern zum freien Ende, bei Flaute sinkt sie herab. Alle Fahnen teilen sich ein Netz.
const FAHNE={ph:0,w:.6,a:0,nu:18,nv:6};
const fahneL=(u,v)=>.52*u*(1-.27*u*(1-Math.abs(v*2-1)));
const fahneGeo=()=>geo('fahne',()=>{const a=C(TERRA),b=C('#fff0d4');const q=gridGeo(FAHNE.nu,FAHNE.nv,(u,v,k)=>{k.copy(Math.abs(v-.5)<.1?b:a).multiplyScalar(u<.03?.75:1);return[.034+fahneL(u,v),.14-.28*v,0]});q.boundingSphere=new THREE.Sphere(V3(.2,-.1,0),.75);return q});
const FW=[0,0];
// Flamme: Tropfenform, deren Schlängeln nach oben wandert; der Fuß bleibt in der Glut. Alle Flammen teilen sich ein Netz.
const flammeP=(u,v,t)=>{const a=-v*TAU,r=.17*Math.pow(1-u,.8)*Math.pow(Math.min(1,u*3.2+.35),.8)*(1+.14*Math.sin(a*3+u*7-t*8)*u*2),w=u*u;return[Math.cos(a)*r+w*(.085*Math.sin(u*6-t*9)+.05*Math.sin(u*11-t*14.3+1)),.68*u,Math.sin(a)*r+w*(.07*Math.sin(u*5.3-t*7.7+2)+.04*Math.sin(u*10-t*12.1))]};
const flammeGeo=()=>geo('flamme',()=>{const a=C('#ffd45e'),b=C('#ff9526'),d=C('#ee4a18');const q=gridGeo(12,12,(u,v,k)=>{u<.45?k.copy(a).lerp(b,u/.45):k.copy(b).lerp(d,(u-.45)/.55);return flammeP(u,v,0)});q.boundingSphere=new THREE.Sphere(V3(0,.35,0),.6);return q});let flT0=-1;
function updFlamme(t){if(t===flT0)return;flT0=t;const p=flammeGeo().attributes.position;for(let i=0;i<=12;i++)for(let j=0;j<=12;j++){const q=flammeP(i/12,j/12,t);p.setXYZ(i*13+j,q[0],q[1],q[2])}p.needsUpdate=true}
function updFahne(dt,t){const F=FAHNE,g=fahneGeo(),{nu,nv}=F;windAt(t,0,0,FW);const e=1-Math.exp(-dt*2.2),w=clamp(Math.hypot(FW[0],FW[1])/1.1,0,1);F.w=lerp(F.w,w,e);F.a=lerp(F.a,Math.atan2(-FW[1],FW[0]),e);F.ph+=dt*(4.2+6.5*F.w);
 if(g){const p=g.attributes.position,A=.3+.42*F.w,hang=lerp(1.05,.1,smooth3(.08,.75,F.w));for(let j=0;j<=nv;j++){const v=j/nv;let x=.034,y=.14-.28*v,z=0;p.setXYZ(j,x,y,z);for(let i=1;i<=nu;i++){const u=(i-.5)/nu,ds=fahneL(i/nu,v)-fahneL((i-1)/nu,v),q=u*5.6+v*.7-F.ph,o=A*Math.pow(u,.55)*Math.sin(q)+A*.32*u*Math.sin(u*10.5-v*1.3-F.ph*1.63+1),d=hang*(.45+.75*u)+.07*Math.sin(q*.7+1);x+=Math.cos(o)*Math.cos(d)*ds;y-=Math.sin(d)*ds;z+=Math.sin(o)*Math.cos(d)*ds;p.setXYZ(i*(nv+1)+j,x,y,z)}}p.needsUpdate=true;g.computeVertexNormals()}
 for(const k of['holmTent','home']){const b=W.bld[k];if(b&&b.userData.flag)b.userData.flag.rotation.y=F.a-b.rotation.y}}
function mkTent(c1,c2,big){const g=new THREE.Group(),s=big?1.35:1,d=M(DWOOD);const t=mesh(geo('zelt'+s,()=>{const RR=1.65*s,HH=2.3*s,g=gridGeo(12,60,(u,v,k)=>{const a=v*TAU,w=v*10%1,q=Math.abs(w-.5)*2,vo=sstep(.7,.96,Math.cos(a+PI/10)),e=Math.cos(PI/10)/Math.cos((w-.5)*TAU/10),sa=(1-.045*Math.sin(u*PI)*(1-vo)*(1-q*q)),r=RR*u*e*sa,f=(.8+.2*sstep(1,.8,u))*(1-.13*Math.pow(q,14))*(u>.955?.86:1);k.setRGB(f,f,f);return[Math.sin(a)*r,HH*(.5-u),Math.cos(a)*r]});const U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)/3,1-U.getY(i));g.fest=true;return g}),new THREE.MeshStandardMaterial({map:patTex('awning',c1,c2),roughness:.92,side:THREE.DoubleSide}),0,1.15*s+.05,0);t.rotation.y=PI/10;g.add(t);
 for(let i=0;i<10;i++){const a=(i+.5)/10*TAU,H=hering(a,s),p=mesh(cyl(.034,.024,.42,10),d,...H.m);p.quaternion.copy(H.q);if(i&&Math.sin(a)<.85){g.add(p);const k=mesh(cyl(.04,.044,.03,10),d,...H.p(.215));k.quaternion.copy(H.q);g.add(k)}const r=mesh(rockGeo(),ROCKM,Math.cos(a)*1.6*s,.05,Math.sin(a)*1.6*s);r.scale.setScalar(.17);if(i&&Math.sin(a)<.85)g.add(r)}
 const dr=mesh(geo('tdoor',()=>{const sh=new THREE.Shape();sh.moveTo(-.45,0);sh.lineTo(.45,0);sh.lineTo(0,1.25);sh.lineTo(-.45,0);return new THREE.ShapeGeometry(sh)}),M('#6a4228',{side:THREE.DoubleSide}),0,.06,1.58*s,false);dr.rotation.x=-.6;dr.scale.setScalar(s);g.add(dr);
 for(const q of[-1,1]){const f=mesh(rbox(.07,1.42*s,.05,.02),M(CREAM),q*.25*s,.62*s,1.24*s);f.rotation.set(-.6,0,q*.35);g.add(f)}
 g.add(mesh(cyl(.035,.035,.75,8),d,0,2.4*s+.15,0));g.add(mesh(sph(.06,10,8),M('#f0b34a'),0,2.4*s+.55,0));const fl=live(mesh(fahneGeo(),T('#ffffff','weave',{side:THREE.DoubleSide,roughness:.9}),0,2.4*s+.36,0,false));g.add(fl);
 zeltDetail(g,s);
 lampAt(g,.74*s,big?.014:0,1.62*s,1.15);const r=mkBush(0,'#f58fa8');r.position.set(-1.35*s,0,1.35*s);r.scale.setScalar(.85);g.add(r);const cr=mesh(rbox(.5,.4,.36,.04),M(WOOD),1.61*s,.2,.785*s);cr.rotation.y=1.117;g.add(cr);
 bake(g);g.userData.flag=fl;return g}
// Holzschild mit cremefarbenen, plastischen Buchstaben
function signTex(t,w=512,h=170,fs=84){return canvasTex(w,h,x=>{x.clearRect(0,0,w,h);x.fillStyle='#7d4522';rrect(x,6,10,w-12,h-16,34);x.fill();x.fillStyle='#b8683a';rrect(x,10,8,w-20,h-28,30);x.fill();x.strokeStyle='rgba(110,55,25,.4)';x.lineWidth=4;for(let i=1;i<5;i++){x.beginPath();x.moveTo(20,i*h/5.4);x.bezierCurveTo(w*.3,i*h/5.4+7,w*.6,i*h/5.4-7,w-20,i*h/5.4+2);x.stroke()}x.fillStyle='#5a3018';for(const a of[30,w-30]){x.beginPath();x.arc(a,h*.45,7,0,TAU);x.fill()}x.font=`800 ${fs}px "Baloo 2",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle='#7d4522';x.lineWidth=18;x.strokeText(t,w/2,h/2+3);x.fillStyle='#e5b987';x.fillText(t,w/2,h/2+4);x.fillStyle='#fff3d8';x.fillText(t,w/2,h/2-1)})}
function woodSign(t,w,h,fs,tw=512,th=170){const g=new THREE.Group();g.add(mesh(rbox(w,h,.09,.05),M(DWOOD),0,0,-.03));g.add(mesh(new THREE.PlaneGeometry(w*1.02,h*1.04),new THREE.MeshStandardMaterial({map:signTex(t,tw,th,fs),transparent:true,roughness:.8}),0,0,.075,false));return g}
function mkStall(){const g=new THREE.Group(),w=M(WOOD),d=M(DWOOD);for(let i=0;i<9;i++)g.add(mesh(rbox(.33,.13,2.3,.03),i%2?w:woodM('#cf8a50'),-1.36+i*.34,.07,0));
 for(let i=0;i<8;i++)g.add(mesh(rbox(.32,.9,.1,.03),i%2?w:woodM('#cf8a50'),-1.14+i*.325,.56,.93));g.add(mesh(rbox(2.6,.85,.6,.05),d,0,.5,.6));g.add(mesh(rbox(2.85,.1,1,.045),w,0,1.03,.6));
 for(const x of[-1.38,1.38])for(const z of[-.8,1.0])g.add(mesh(cyl(.07,.085,2.6,12),d,x,1.3,z));
 for(let i=0;i<10;i++){const a=mesh(rbox(.335,.07,2.15,.025),M(i%2?CREAM:TERRA),-1.51+i*.335,2.58,.1);a.rotation.x=.2;g.add(a);const s=mesh(cyl(.165,.165,.06,18),M(i%2?CREAM:TERRA),-1.51+i*.335,2.33,1.16);s.rotation.x=PI/2;g.add(s)}
 standDetail(g);const sg=woodSign('Kikis Laden',1.9,.6);sg.position.set(0,2.95,1.05);sg.rotation.x=-.12;g.add(sg);blooms(g,-.95,2.76,1.12,.3,3);blooms(g,.95,2.76,1.12,.3,3);
 for(const [x,k] of[[-.95,'apple'],[-.35,'pear']]){g.add(mesh(rbox(.52,.17,.42,.03),d,x,1.15,.62));for(let i=0;i<6;i++){const f=mkFruit(k);f.position.set(x-.15+(i%3)*.15,1.17,.52+Math.floor(i/3)*.18);f.scale.setScalar(.62);g.add(f)}}
 g.add(mesh(cyl(.1,.075,.17,14),M(TERRA),.95,1.16,.7));blooms(g,.95,1.29,.7,.2,3);const sh=mkShell();sh.position.set(.4,1.09,.75);g.add(sh);const s2=mkStar();s2.position.set(.62,1.09,.6);s2.scale.setScalar(.7);g.add(s2);
 g.add(mesh(rbox(2.5,1.4,.35,.05),d,0,.8,-.8));for(let i=0;i<5;i++)g.add(mesh(cyl(.11,.13,.27,14),M(['#7fae9a','#f0b34a',BLUSH,CREAM,TERRA][i]),-1+i*.5,1.62,-.75));
 for(const q of[-1,1])hakenLampe(g,q*1.38,1.7,1.27,.9,1.06);const b=mkBush(1,'#f58fa8');b.position.set(-1.95,0,.9);g.add(b);const b2=mkBush(2,'#fff6e6');b2.position.set(1.95,0,.8);g.add(b2);return bake(g)}
function mkBoard(){const g=new THREE.Group(),d=M(DWOOD),w=M(WOOD);for(const s of[-1,1]){g.add(mesh(cyl(.075,.1,1.85,12),d,s*.82,.92,0));g.add(mesh(sph(.095,12,10),d,s*.82,1.86,0))}for(let i=0;i<4;i++){const p=mesh(rbox(1.72+(i%2)*.08,.27,.08,.035),i%2?w:woodM('#cf8a50'),(i%2)*.03,.76+i*.26,0);p.rotation.z=(i%2?1:-1)*.012;g.add(p)}
 for(const s of[-1,1]){const r=mesh(rbox(1.06,.09,.44,.035),M(TERRA),s*.47,1.98,0);r.rotation.z=-s*.28;g.add(r);for(const q of[-.3,0,.3]){const t=mesh(rbox(.012,.012,.45,.003),M('#a8431f'),s*.47+q*Math.cos(.28),1.98-s*q*Math.sin(.28)+.046,0,false);t.rotation.z=-s*.28;g.add(t)}for(let i=0;i<4;i++)nagel(g,s*.78,.76+i*.26,.041,'z',.017);for(let i=0;i<3;i++){const t=mesh(tor(.092,.011,TAU,5,14),M('#e8d3a4'),s*.82,.45+i*.024,0,false);t.rotation.x=PI/2;g.add(t)}}
 [['#fff3d8',-.45,1.32,.05],['#ffe3c4',.2,1.36,-.08],['#ffd9cc',.5,.98,.1],['#fff8e8',-.2,.95,-.06]].forEach(([c,x,y,r])=>{const p=mesh(rbox(.42,.33,.012,.004),M(c),x,y,.055,false);p.rotation.z=r;g.add(p);for(let k=0;k<3;k++)g.add(mesh(rbox(.26-k*.05,.018,.006,.002),M('#b98a5a'),x,y+.05-k*.06,.065,false));g.add(mesh(sph(.028,8,6),M(TERRA),x,y+.13,.07,false))});
 blooms(g,-.8,.1,.12,.28,3);blooms(g,.8,.1,.12,.28,3);lampAt(g,1.12,0,.15,1);return bake(g)}
function mkLighthouse(ok){const g=new THREE.Group();for(let i=0;i<18;i++){const a=i/18*TAU,s=mesh(rockGeo(),ROCKM,Math.cos(a)*1.65,.15,Math.sin(a)*1.65);s.scale.set(.55,.5,.45);s.rotation.y=i;g.add(s)}g.add(mesh(cyl(1.6,1.75,.45,24),M('#c69c72'),0,.22,0));
 if(!ok){g.add(mesh(cyl(1.1,1.3,1.4,20),plaster('#ecd7b2'),0,1.1,0));for(let i=0;i<13;i++){const a=i/13*TAU,h=1.75+.35*Math.sin(a*2)+.2*Math.sin(a*5);for(let y=1.75;y<h;y+=.22){const s=mesh(rbox(.44,.22,.24,.05),M(i%2?'#e3c193':'#d8b58c'),Math.cos(a)*1.0,y+.1,Math.sin(a)*1.0);s.rotation.y=-a+PI/2;g.add(s)}}
  [[1.9,.15,.6],[-1.6,.15,1.2],[.6,.15,2]].forEach(([x,y,z])=>{const r=mesh(rbox(.5,.35,.4,.08),M('#d8b58c'),x,y,z);r.rotation.y=x;g.add(r)});archDoor(g,.7,1.1,.42,1.2);for(let i=0;i<7;i++){const v=mesh(sph(.2,10,8),LEAFV2,Math.cos(i)*1.12,1.0+i*.13,Math.sin(i)*1.12);v.scale.set(1,1.3,.5);v.rotation.y=-i+PI/2;g.add(v)}const b=mkBush(0,'mix');b.position.set(-1.6,0,1.5);g.add(b);return bake(g)}
 const stripe=new THREE.MeshStandardMaterial({map:canvasTex(256,512,(x)=>{x.fillStyle='#fff0d4';x.fillRect(0,0,256,512);x.fillStyle='#d5592f';for(let i=0;i<4;i++)x.fillRect(0,i*128,256,64);const r=mulberry(3);for(let i=0;i<120;i++){x.fillStyle=r()<.5?'rgba(255,255,255,.14)':'rgba(120,60,25,.1)';x.fillRect(r()*256,r()*512,20+r()*30,8)}}),roughness:.85});
 g.add(mesh(cyl(.85,1.25,6,28),stripe,0,3.4,0));archDoor(g,.78,1.35,.42,1.17);for(const [y,z] of[[3.0,1.04],[4.7,.93]])woodWin(g,0,y,z,0,y<4);g.add(mesh(cyl(1.25,1.1,.18,28),M(DWOOD),0,6.45,0));const rl=mesh(tor(1.18,.04,TAU,8,40),M(WOOD),0,6.95,0);rl.rotation.x=PI/2;g.add(rl);for(let i=0;i<14;i++){const a=i/14*TAU;g.add(mesh(cyl(.03,.035,.5,8),M(DWOOD),Math.cos(a)*1.18,6.7,Math.sin(a)*1.18))}
 g.add(mesh(cyl(.62,.62,.85,20),lampMat,0,6.98,0,false));for(let i=0;i<8;i++){const a=i/8*TAU;g.add(mesh(cyl(.035,.035,.88,6),M(DWOOD),Math.cos(a)*.64,6.98,Math.sin(a)*.64))}
 const sh=shades(TERRA);for(let k=0;k<4;k++){const r=.95-k*.23,n=18-k*4;for(let i=0;i<n;i++){const a=(i+k*.5)/n*TAU,t=mesh(cyl(.09,.15,.36,8),M(sh[(i+k)%4]),Math.cos(a)*r*.93,7.5+k*.2,Math.sin(a)*r*.93);t.rotation.set(0,-a,.78,'YXZ');g.add(t)}}g.add(mesh(cone(.95,.88,20),M(sh[2]),0,7.8,0));g.add(mesh(sph(.13,12,10),M('#f0b34a'),0,8.32,0));for(const [x,z,c] of[[-1.5,1.5,'#f58fa8'],[1.6,1.4,'#fff6e6']]){const b=mkBush(1,c);b.position.set(x,0,z);g.add(b)}
 {const d=M(DWOOD);for(let i=0;i<14;i++){const a=(i+.5)/14*TAU,q=mesh(rbox(.09,.24,.24,.03),d,Math.cos(a)*1.02,6.27,Math.sin(a)*1.02);q.rotation.y=-a+PI/2;g.add(q)}for(const [y,r,t] of[[6.72,1.18,.022],[.5,1.26,.05],[6.3,.9,.045],[7.42,.66,.035],[6.56,.66,.035]]){const q=mesh(tor(r,t,TAU,6,36),y<1||y===6.3?plaster('#ecd7b2'):d,0,y,0);q.rotation.x=PI/2;g.add(q)}for(let i=0;i<10;i++){const a=i/10*TAU;g.add(mesh(sph(.05,8,6),M('#f0b34a'),Math.cos(a)*1.18,6.99,Math.sin(a)*1.18))}}
 glowAt(g,7,5,'#ffcf7a');bake(g);return g}
// Lichterkette zwischen zwei Punkten
const BULBS=[];
function mkString(g,a,b,sag=.45,n=7){const c=new THREE.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(V3(0,-sag*2,0)),b);g.add(mesh(new THREE.TubeGeometry(c,18,.016,5),M('#6a4228'),0,0,0,false));for(let i=1;i<=n;i++){const p=c.getPoint(i/(n+1));g.add(mesh(cyl(.028,.028,.06,8),M('#6a4228'),p.x,p.y-.04,p.z,false));const u=mesh(sph(.07,12,10),lampMat,p.x,p.y-.13,p.z,false);u.scale.y=1.2;u.geometry.fest=true;g.add(u);BULBS.push([p.x,p.y-.13,p.z])}}
function post(g,x,y,z,h){const d=M(DWOOD);g.add(mesh(cyl(.125,.14,.1,12),M('#a98c70'),x,y+.05,z));g.add(mesh(sph(.07,10,6),M(WOOD),x,y+h+.05,z));for(let i=0;i<4;i++){const a=i*PI/2+.4;nagel(g,x+Math.cos(a)*.1,y+h*.62,z+Math.sin(a)*.1,'y',.012)}g.add(mesh(cyl(.085,.11,h,12),d,x,y+h/2,z));g.add(mesh(cyl(.12,.12,.09,12),M(WOOD),x,y+h,z));for(let i=0;i<3;i++){const t=mesh(tor(.1,.014,TAU,6,14),M('#e8d3a4'),x,y+h*.8+i*.03,z,false);t.rotation.x=PI/2;g.add(t)}}
function mkBridge(){const g=new THREE.Group(),wd=M(WOOD),wl=M('#cf8a50'),dk=M(DWOOD),dy=bridgeY;
 for(let i=-14;i<=14;i++){const z=i*.207,p=mesh(rbox(2.1,.1,.19,.035),i%3?wd:wl,0,dy(z)-.05,z);p.rotation.x=Math.atan(.3*(PI/6)*Math.sin(clamp(z/3,-1,1)*PI/2));p.rotation.y=Math.sin(i*7)*.015;for(const s of[-1,1])for(const q of[-.045,.045])nagel(p,s*.75,.05,q,'y',.014);g.add(p)}
 const posts=[-2.85,-1.45,0,1.45,2.85];for(const x of[-1.02,1.02]){posts.forEach((z,i)=>{const e=i===0||i===4;g.add(mesh(cyl(.075,.09,e?.8:.62,12),dk,x,dy(z)+(e?.3:.22),z));g.add(mesh(sph(.095,12,8),dk,x,dy(z)+(e?.7:.54),z));if(Math.abs(z)<2)g.add(mesh(cyl(.07,.08,1.8,10),dk,x,dy(z)-.95,z));if(e)lampAt(g,x,dy(z)+.74,z,.62)});
  for(let i=0;i<4;i++){const c=new THREE.QuadraticBezierCurve3(V3(x,dy(posts[i])+.46,posts[i]),V3(x,dy((posts[i]+posts[i+1])/2)+.24,(posts[i]+posts[i+1])/2),V3(x,dy(posts[i+1])+.46,posts[i+1]));g.add(mesh(new THREE.TubeGeometry(c,10,.035,7),M('#dcb67e'),0,0,0))}}
 for(const x of[-.75,.75])for(let i=-6;i<6;i++){const z1=i*.5,z2=z1+.5,y1=dy(z1)-.17,y2=dy(z2)-.17,b=mesh(rbox(.13,.14,Math.hypot(.5,y2-y1),.03),dk,x,(y1+y2)/2,(z1+z2)/2);b.rotation.x=-Math.atan2(y2-y1,.5);g.add(b)}return bake(g)}
function mkSalon(){const g=mkHouse('#fff0dc','#cf5f5a',1,{wo:[...POS.salon,.14]});const sg=woodSign('Salon Alma',1.5,.48);sg.position.set(0,2.32,1.62);g.add(sg);
 const pole=new THREE.Group();pole.position.set(2.05,0,1.75);const br=M('#e0a040');pole.add(mesh(cyl(.05,.07,1.0,10),M(DWOOD),0,.5,0));pole.add(mesh(cyl(.11,.11,.08,14),br,0,1.04,0));const pm=mesh(cyl(.09,.09,.7,18),new THREE.MeshStandardMaterial({roughness:.5,map:canvasTex(64,128,(x)=>{x.fillStyle='#fff3dc';x.fillRect(0,0,64,128);const band=(c,o,w)=>{x.fillStyle=c;for(let i=-3;i<8;i++){x.beginPath();x.moveTo(0,i*28+o);x.lineTo(64,i*28+o+32);x.lineTo(64,i*28+o+32+w);x.lineTo(0,i*28+o+w);x.fill()}};band('#d5592f',0,9);band('#4fb0a2',12,6)})}),0,1.43,0);pole.add(pm);pole.add(mesh(cyl(.11,.11,.08,14),br,0,1.82,0));pole.add(mesh(sph(.09,12,10),br,0,1.9,0));g.add(pole);g.userData.pole=pm;return g}
// Kanu: geschlossener, spitz zulaufender Rumpf; der Innenboden liegt über der Wasserlinie, damit kein Wasser durchscheint
function mkBoat(){const g=new THREE.Group(),LZ=1.7,H=s=>.4+.3*Math.pow(Math.abs(s),3.2),KI=s=>-.14+.4*Math.pow(Math.abs(s),10),W=s=>.48*Math.pow(Math.max(0,1-Math.pow(Math.abs(s),2.4)),.8),rot=C('#c4472c'),dun=C('#8f2f20'),creme=C('#f6e3bd');
 const pt=(s,a,ins,ki)=>{const q=a*PI/2,w=Math.max(0,W(s)-ins),k=ki(s),h=H(s)-(ins?.004:0),f=1-Math.pow(Math.max(0,Math.cos(q)),.9);return[Math.sign(a)*Math.pow(Math.abs(Math.sin(q)),.72)*w,k+(h-k)*f,s*LZ+Math.sign(s)*.09*Math.pow(Math.abs(s),8)*Math.sin(PI*f),f]};
 const kin=s=>Math.min(H(s)-.02,Math.max(KI(s)+.05,.17)),innen=(s,a,o=0)=>pt(s*.965,a,.03+o,x=>kin(x)+o);
 g.add(mesh(gridGeo(44,28,(u,v,k)=>{const a=v*2-1,[x,y,z,f]=pt(u*2-1,a,0,KI);k.copy(rot).lerp(dun,smooth3(.16,-.04,y)*.7);if(f>.8&&f<.93)k.copy(creme);return[x,y,z]}),VC2));
 g.add(mesh(gridGeo(36,24,(u,v,k)=>{const a=1-v*2,[x,y,z]=innen(u*2-1,a),n=.82+.18*smooth3(.1,.5,y)-.1*Math.pow(Math.abs(Math.sin(a*PI*6.5)),14);k.setRGB(n,n,n);return[x,y,z]}),woodM('#d39a5e')));
 for(let i=-6;i<=6;i++){const s=i*.135;g.add(mesh(gridGeo(16,3,(u,v,k)=>{const a=1-u*2,e=v*2-1,[x,y,z]=innen(s+e*.013,a*.985,.013*(1-Math.pow(e,4)));return[x,y,z]}),M('#a56a3a',{side:THREE.DoubleSide}),0,0,0,false))}
 // Dollbord, Bug- und Heckdeck
 const HL=woodM('#e2b073');for(const s of[-1,1]){const P=[];for(let i=0;i<=22;i++){const q=(i/22*2-1)*.995;P.push(V3(s*(W(q)-.012),H(q)+.006,q*LZ))}g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),40,.026,8),HL));
  g.add(mesh(gridGeo(6,8,(u,v)=>{const q=s*(.8+u*.2),e=(v*2-1)*s;return[e*W(q),H(q)+.012+.018*(1-e*e),q*LZ]}),M('#d39a5e',{side:THREE.DoubleSide})));g.add(mesh(gridGeo(5,8,(u,v)=>{const q=s*.81,e=(v*2-1)*-s,[x,y]=innen(q/.965,e*.98);return[x,lerp(y,H(q)+.01,u),q*LZ-s*.02]}),M('#b9793f',{side:THREE.DoubleSide})));const kn=mesh(sph(.04,12,10),HL,0,H(1)+.012,s*LZ);g.add(kn)}
 // Sitze mit Flechtwerk, Tragjoch
 for(const z of[-.82,.72]){const s=z/LZ,w=W(s)-.02;for(const q of[-.11,.11])g.add(mesh(rbox(w*2,.035,.045,.012),HL,0,.335,z+q));for(const x of[-1,1])g.add(mesh(rbox(.045,.035,.24,.012),HL,x*w*.62,.336,z));g.add(mesh(rbox(w*1.22,.014,.2,.005),fabric('#ecd2a0','weave'),0,.338,z))}
 g.add(mesh(rbox((W(0)-.01)*2,.04,.075,.018),HL,0,.385,-.04));
 // Paddel: eins lehnt über den Sitzen, eins liegt am Boden
 const pad=(x,y,z,rx,ry,rz)=>{const q=new THREE.Group();q.position.set(x,y,z);q.rotation.set(rx,ry,rz,'YXZ');q.add(mesh(cyl(.0155,.0175,1.05,10),HL,0,.1,0));const gr=mesh(cyl(.018,.018,.13,10),HL,0,.63,0);gr.rotation.z=PI/2;q.add(gr);q.add(mesh(gridGeo(12,12,(u,v,k)=>{const a=v*TAU,w=.078*Math.pow(Math.sin(PI*Math.min(1,.06+u*.92)),.55),h=.004+.011*(1-u);k.set(u>.74?'#c4472c':'#e2b073');return[Math.cos(a)*w,-.4-u*.42,Math.sin(a)*h]}),M('#ffffff',{side:THREE.DoubleSide})));g.add(q)};
 pad(.14,.4,.05,PI/2-.03,.1,.3);pad(-.19,.235,.08,PI/2,0,-.06);
 // Aufgerolltes Tau im Bug
 for(let i=0;i<3;i++){const P=[];for(let k=0;k<12;k++){const a=k/12*TAU;P.push(V3(Math.cos(a)*(.1-i*.008),0,Math.sin(a)*(.1-i*.008)))}g.add(mesh(geo('tau'+i,()=>seilGeo(P,V3(0,1,0),.017,44,9,true)),T('#dcb87c','weave',{side:THREE.DoubleSide}),.02,.21+i*.028,1.12))}
 return bake(g)}
// Rammpfahl: leicht unregelmäßig, an der Wasserlinie dunkel und bemoost
function pfahl(g,x,z,top,bot,r){const nass=C('#4a4a2c'),moos=C('#8d9a4c'),tr=C('#ffffff');g.add(mesh(gridGeo(20,14,(u,v,k)=>{const a=v*-TAU,y=u<.04?top:u<.1?top-.025:lerp(top-.025,bot,(u-.1)/.9),q=(u<.04?u/.04*.8:1)*r*(1+.03*Math.sin(a*2+x*5+z)+.025*Math.sin(y*5+a+z*3))*(1+.1*smooth3(top,bot,y)),w=.03*Math.sin(a*3+z*7);k.copy(tr);if(u<.05)k.setRGB(1.25,1.2,1.1);k.lerp(moos,smooth3(-.5,-.82,y+w)*.75).lerp(nass,smooth3(-.8,-.95,y+w)*.85);return[Math.cos(a)*q,y,-Math.sin(a)*q]}),woodM('#8a5230'),x,0,z))}
// Steg mit Lichterkette, Laternen und Kanu
function mkPier(L){const g=new THREE.Group(),n=Math.round(L/.235),d=L/n,r=mulberry(61),SEIL=T('#dcb87c','weave',{side:THREE.DoubleSide}),NG=M(IRON),BH=['#b0703f','#bd7d49','#a4663a','#c58752','#b57644'].map(woodM),bk=woodM('#7d4a2b'),zm=2.2,ze=L-.13,za=-.12;
 for(let i=-3;i<n;i++){const w=2.02+(r()-.5)*.09,x=(r()-.5)*.04,y=-.045+(r()-.5)*.01,z=(i+.5)*d,p=mesh(rbox(+w.toFixed(2),.075,+(d-.02).toFixed(3),.02),BH[Math.floor(r()*5)],x,y,z);p.rotation.set(0,(r()-.5)*.022,(r()-.5)*.008);g.add(p);for(const s of[-1,1])for(const q of[-.055,.055])g.add(mesh(cyl(.0135,.0135,.012,7),NG,s*.8+(r()-.5)*.02,-.005,z+q,false))}
 // Tragwerk: Längsbalken, Querhölzer, Streben
 for(const x of[-.8,.8])g.add(mesh(rbox(.13,.18,L+.55,.025),bk,x,-.172,L/2-.28));for(const z of[zm,ze]){const q=mesh(cyl(.07,.075,2.36,12),bk,0,-.33,z);q.rotation.z=PI/2;g.add(q)}
 for(const s of[-1,1]){const q=mesh(rbox(.07,2.1,.05,.015),bk,0,-.72,ze+s*.05);q.rotation.z=s*1.27;g.add(q)}
 const wick=(x,y,z,R,k=3)=>{for(let i=0;i<k;i++){const P=[];for(let j=0;j<12;j++){const a=j/12*TAU;P.push(V3(Math.cos(a)*R,Math.sin(a+i)*.006,Math.sin(a)*R))}g.add(mesh(geo('wick'+R+i,()=>seilGeo(P,V3(0,1,0),.0155,40,8,true)),SEIL,x,y+i*.029,z,false))}};
 for(const x of[-1.04,1.04]){pfahl(g,x,za,2.25,-1.1,.095);pfahl(g,x,ze,2.25,-2.1,.1);pfahl(g,x,zm,.6,-2.1,.115);for(const z of[za,ze]){g.add(mesh(cyl(.075,.125,.07,14),woodM('#b0703f'),x,2.275,z));wick(x,1.5,z,.104)}wick(x,.4,zm,.128);wick(x,.4,za,.11);mkString(g,V3(x,2.15,za),V3(x,2.15,ze),.3,7)}
 mkString(g,V3(-1.04,2.15,ze),V3(1.04,2.15,ze),.2,3);
 // Seilgeländer; zum Kanu hin bleibt die Seite offen
 const tau=(k,A,B,h)=>g.add(mesh(geo('gel'+k,()=>seilGeo([0,.25,.5,.75,1].map(u=>A.clone().lerp(B,u).add(V3(0,-h*4*u*(1-u),0))),V3(1,0,0),.02,60,14)),SEIL));wick(-1.04,.4,ze,.112);
 tau('a',V3(-1.04,.43,za+.09),V3(-1.04,.43,zm-.1),.13);tau('b',V3(-1.04,.43,zm+.1),V3(-1.04,.43,ze-.09),.13);tau('c',V3(1.04,.43,za+.09),V3(1.04,.43,zm-.1),.13);
 // Leiter ins Wasser
 for(const s of[-1,1])g.add(mesh(cyl(.028,.03,1.75,10),bk,-.4+s*.19,-.55,L+.05));for(let i=0;i<5;i++){const q=mesh(cyl(.022,.022,.4,8),BH[3],-.4,.13-i*.27,L+.05);q.rotation.z=PI/2;g.add(q)}
 // Kiste aus Latten mit Obst
 const c=new THREE.Group();c.position.set(.7,0,L-.62);c.rotation.y=.3;g.add(c);for(let i=0;i<3;i++)for(const s of[-1,1]){c.add(mesh(rbox(.5,.085,.022,.008),BH[(i+s+5)%5],0,.06+i*.105,s*.19));c.add(mesh(rbox(.022,.085,.38,.008),BH[(i*2+s+3)%5],s*.24,.06+i*.105,0))}for(const s of[-1,1])for(const q of[-1,1])c.add(mesh(rbox(.035,.32,.035,.01),bk,s*.222,.16,q*.172));c.add(mesh(rbox(.46,.02,.36,.006),bk,0,.13,0));
 [['apple',-.13,.08],['pear',.02,-.07],['apple',.14,.07],['apple',-.12,-.09],['pear',.15,-.08],['apple',0,.09]].forEach(([k,x,z],i)=>{const f=mkFruitRaw(k);f.position.set(x,.15+(i>4?.09:0),z);f.rotation.set((i%3-1)*.25,i*1.3,(i%2-.5)*.4);f.scale.setScalar(.55);c.add(f)});
 lampAt(g,-.78,0,L-.5,1.05);lampAt(g,.8,0,.45,.95);{const tt=T('#c8623c','clay');g.add(mesh(cyl(.125,.09,.19,20),tt,-.76,.095,.5));g.add(mesh(cyl(.14,.14,.045,20),tt,-.76,.185,.5));g.add(mesh(sph(.12,14,10),LEAFV2,-.76,.21,.5));blooms(g,-.76,.29,.5,.17,3)}return bake(g)}

// ================= Miniaturen (3D-Icons) =================
// Gezeichnet wird mit demselben Renderer wie das Spiel. Licht und Nebel sind genauso aufgebaut wie in der Hauptszene,
// damit dieselben Grafikprogramme passen und Menüs nicht erst neue einrichten müssen.
const TS=new THREE.Scene();TS.onBeforeRender=blickAn;TS.fog=new THREE.Fog(0xffffff,1e5,2e5);TS.add(new THREE.HemisphereLight(0xfff0dc,0xb08a68,1.0));
{const l=new THREE.DirectionalLight(0xffe2bc,1.8);l.position.set(3,6,5);TS.add(l);for(let i=0;i<2;i++)TS.add(new THREE.PointLight(0xffffff,0,1,2))}
const TC=new THREE.PerspectiveCamera(26,1,.01,100);const TH={},TT={},TCV=document.createElement('canvas'),TCC=new THREE.Color();
function shoot(o,size,dir){TS.add(o);o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3()),r=b.getSize(new THREE.Vector3()).length()/2;
 const d=r/Math.sin(THREE.MathUtils.degToRad(13))*.98;TC.position.copy(c).add(dir.clone().normalize().multiplyScalar(d));TC.lookAt(c);TC.near=Math.max(.01,d-r*1.05);TC.far=d+r*1.05;TC.updateProjectionMatrix();// enge Tiefe: sonst flimmern dünne Schichten
 const t=TT[size]||(TT[size]=Object.assign(new THREE.WebGLMultisampleRenderTarget(size,size,{format:THREE.RGBAFormat}),{samples:4}));t.texture.encoding=THREE.sRGBEncoding;
 const k=[R.toneMappingExposure,R.getClearAlpha()];R.getClearColor(TCC);R.toneMappingExposure=.66;R.setClearColor(0,0);
 const px=new Uint8Array(size*size*4),lw=LICHT.p.map(v=>v.w),ew=LICHT.e[0].w;LICHT.p.forEach(v=>v.w=0);LICHT.e[0].w=0;try{R.setRenderTarget(t);R.render(TS,TC);R.readRenderTargetPixels(t,0,0,size,size,px)}finally{LICHT.p.forEach((v,i)=>v.w=lw[i]);LICHT.e[0].w=ew;R.setRenderTarget(null);R.setClearColor(TCC,k[1]);R.toneMappingExposure=k[0];TS.remove(o);freeBaked(o)}
 nightGlowsClean();TCV.width=TCV.height=size;const x=TCV.getContext('2d'),im=x.createImageData(size,size),D=im.data;
 for(let y=0;y<size;y++)for(let i=0;i<size;i++){const a=((size-1-y)*size+i)*4,e=(y*size+i)*4,al=px[a+3],f=al?255/al:0;D[e]=px[a]*f;D[e+1]=px[a+1]*f;D[e+2]=px[a+2]*f;D[e+3]=al}
 x.putImageData(im,0,0);return TCV.toDataURL('image/png')}
function thumb(key){if(TH[key])return TH[key];let o,dir=new THREE.Vector3(1,.85,1.6);
 if(FURN[key])o=mkFurn(key);else if(ITEMS[key]){const it=ITEMS[key];if(key==='shell')dir.set(.25,1.7,.8);if(it.cat==='fish'){o=mkFish(key);dir.set(.2,.3,1.6)}else if(it.cat==='bug'){o=mkBfly(key);o.userData.wings[0].rotation.z=.5;o.userData.wings[1].rotation.z=-.5;dir.set(.2,1.6,.9)}else {if(it.cat==='essen')dir.set(.7,.95,1.6);o=it.cat==='saat'?mkSaat(key):it.cat==='zutat'?GEM[key]():it.cat==='essen'?mkSpeise(key):({wood:mkLog,stone:mkStone,apple:()=>mkFruit('apple'),pear:()=>mkFruit('pear'),shell:mkShell,flower:()=>mkFlower('#ff9ec4'),weed:mkWeed})[key]()}}
 else if(key.startsWith('tool:')){o=mkTool(key.slice(5));o.rotation.z=-.6}
 else if(key.includes(':')){const [sl,id]=key.split(':');const ou={hat:'none',top:'tee',bot:'shorts',shoe:'sneaker'};ou[sl]=id;o=buildChar({skin:'#f6dcc6',hair:'kurz',hairC:'#c9b8a0',eyes:'rund'},ou);dir.set(.5,.35,1.6);if(sl==='top'||sl==='bot'){const u=o.userData;u.b.remove(u.head);if(sl==='bot')u.arms.forEach(a=>u.b.remove(a));dir.set(.45,.3,1.6)}
  if(sl==='hat'){const h=new THREE.Group();const hd=o.userData.head;hd.updateMatrixWorld(true);o=new THREE.Group();const c=hd.clone();c.position.set(0,0,0);o.add(c);c.children[0].material=M('#f3e6d6',{roughness:.48});dir.set(.4,.6,1.6)}
  if(sl==='shoe'){const l=o.userData.legs[0].clone();o=new THREE.Group();l.position.set(0,0,0);l.rotation.y=.6;o.add(l);dir.set(1,.5,1)}}
 return TH[key]=shoot(o,140,dir)}
function hairThumb(id,c){const k='hair:'+id+c;if(TH[k])return TH[k];const ch=buildChar({skin:'#f6dcc6',hair:id,hairC:c,eyes:'rund'},{hat:'none',top:'tee',bot:'shorts',shoe:'sneaker'});const hd=ch.userData.head.clone();hd.position.set(0,0,0);const o=new THREE.Group();o.add(hd);return TH[k]=shoot(o,140,new THREE.Vector3(.6,.25,1.6))}
function portrait(L,Ou,size=360){const o=buildChar(L,Ou);o.add(new THREE.Object3D());o.rotation.y=-.35;return shoot(o,size,new THREE.Vector3(0,.25,1.6))}
function itemName(k){return FURN[k]?FURN[k].n:ITEMS[k]?ITEMS[k].n:k}

// ================= Spielstand =================
const KEY='mobileCrossing.v1';let S=null;
function defState(){return{v:1,created:0,name:'',look:{g:'d',skin:SKINS[0],hair:'kurz',hairC:HAIRC[1],eyes:'rund',eyeC:EYEC[0],beard:'none',acc:'none',body:'normal'},pet:{type:'dog',c:'#c98a4a',n:'Bello'},outfit:{hat:'none',top:'tee',bot:'shorts',shoe:'sneaker'},
 clothes:['hat:none','hat:capb','top:tee','top:teem','bot:shorts','shoe:sneaker'],money:0,inv:{},tools:{},story:0,stats:{weeds:0,fish:0,bugs:0},res:{},weedsGone:[],
 outdoor:[],room:{items:[],wall:0,floor:0},raeume:{},haus:{dach:'terra',wand:'creme',tuer:'eiche',post:'terra',hat:[]},board:[],vreq:{},built:{house:0,shop:0,lh:0},villagers:[],pos:[0,4],q:'hoch',music:1,sfx:1,gfx:0,seen:{},hairs:HAIR_FREE.slice(),hcols:[],days:0,lastDay:'',bez:{},partner:null,ehe:0,zus:0,kinder:[],baby:null,baum:{},pfl:[],pn:0,cole:0}}
function loadSave(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.v===1)return d}catch(e){}return null}
let saveT=0;function save(){saveT=1}
// Auf der Startseite steht die Figur noch nicht auf ihrem Platz: dort die gespeicherte Position nicht überschreiben
function flushSave(){if(!saveT||!S)return;saveT=0;try{if(GM.mode!=='title')S.pos=[P.x,P.z];localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
setInterval(flushSave,2500);addEventListener('visibilitychange',()=>{if(document.hidden){saveT=1;flushSave()}});
const inv=k=>S.inv[k]|0;
function give(k,n=1,quiet){S.inv[k]=inv(k)+n;if(!quiet)toast(k,`+${n} ${itemName(k)}`);save()}
function take(k,n=1){S.inv[k]=Math.max(0,inv(k)-n);if(!S.inv[k])delete S.inv[k];save()}
const invCat=c=>Object.keys(S.inv).filter(k=>ITEMS[k]&&ITEMS[k].cat===c).reduce((a,k)=>a+S.inv[k],0);
function addMoney(n){S.money+=n;updHud();save()}

// ================= Welt =================
const W={stumpf:[],saat:[],fall:[],trees:[],rocks:[],flowers:[],weeds:[],shells:[],bflies:[],drops:[],npcs:{},bld:{},placed:[]};
let col=[];// statische Kollision {x,z,r}
const world=new THREE.Group();scene.add(world);
const dyn=new THREE.Group();scene.add(dyn);
function reserved(x,z,m=0){const rs=[[0,-1.5,5.4],[POS.house[0],POS.house[1]+1,4.2],[POS.shop[0],POS.shop[1],3.6],[POS.mira[0],POS.mira[1]+1,4],[POS.bruno[0],POS.bruno[1]+1,4],[POS.pip[0],POS.pip[1]+1,4],[LH[0],LH[1],4.2],[POS.holmTent[0],POS.holmTent[1],3.2],[POS.salon[0],POS.salon[1]+1,4.2],[0,-12.76,4.2],[14,-11.36,4.2],[PLAT.x-4.6,PLAT.z-.7,1.8]];return rs.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+m)}
function spawnNature(){
 const r=mulberry(2026);const kinds=['apple','pear','pine','pine','oak','apple','pine'];let n=0,tries=0;
 while(n<40&&tries<5000){tries++;const a=r()*TAU,d=Math.sqrt(r())*24,x=Math.cos(a)*d,z=Math.sin(a)*d,e=edge(x,z);if(e<4.2||reserved(x,z)||pathD(x,z)<2.1||Math.abs(platOff(x,z)-.8)<.79&&platOff(x,z)>0)continue;if(W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<3.1))continue;
  const k=pick(kinds,r),g=mkTree(k);g.position.set(x,hAt(x,z),z);g.rotation.y=(r()-.5)*.6;const s=.82+r()*.18;g.scale.setScalar(s);world.add(g);W.trees.push({id:'t'+n,kind:k,x,z,g,fr:g.userData.fr});col.push({x,z,r:k==='pine'?.45:.6});n++}
 for(let i=0;i<14;i++){const a=i/14*TAU+r()*.2,R=islandR(a)-1.6;const x=Math.cos(a)*R,z=Math.sin(a)*R;if(reserved(x,z)||W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<2.4))continue;if(r()<.55){const g=mkTree('palm');g.position.set(x,hAt(x,z),z);g.rotation.y=Math.atan2(x,z)+PI;world.add(g);W.trees.push({id:'p'+i,kind:'palm',x,z,g,fr:[]});col.push({x,z,r:.4})}}
 n=0;tries=0;while(n<7&&tries<800){tries++;const a=r()*TAU,d=8+r()*15,x=Math.cos(a)*d,z=Math.sin(a)*d;if(edge(x,z)<3.6||reserved(x,z)||pathD(x,z)<1.9||W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<2.4)||W.rocks.some(t=>Math.hypot(t.x-x,t.z-z)<5))continue;
  const g=mkRock(r());g.position.set(x,hAt(x,z),z);world.add(g);W.rocks.push({id:'r'+n,x,z,g});col.push({x,z,r:.75});n++}
 n=0;tries=0;while(n<16&&tries<2000){tries++;const a=r()*TAU,d=Math.sqrt(r())*23,cx=Math.cos(a)*d,cz=Math.sin(a)*d;if(edge(cx,cz)<4||reserved(cx,cz,-1))continue;const c=pick(FLC,r),tul=r()<.45;
  for(let j=0;j<3;j++){const x=cx+(r()-.5)*1.6,z=cz+(r()-.5)*1.6;if(edge(x,z)<3.5||pathD(x,z)<1.15||W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<.9)||W.rocks.some(t=>Math.hypot(t.x-x,t.z-z)<1.2))continue;if(imBau(x,z,.45)||imDaw(x,z,.3)){r();continue}const g=tul?mkTulip(c):mkFlower(c);g.position.set(x,hAt(x,z),z);g.rotation.y=r()*TAU;world.add(g);W.flowers.push({id:`f${n}_${j}`,x,z,g})}n++}
 n=0;tries=0;while(n<16&&tries<2000){tries++;const a=r()*TAU,d=4+Math.sqrt(r())*19,x=Math.cos(a)*d,z=Math.sin(a)*d;if(edge(x,z)<3.8||reserved(x,z,-1.5)||W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<1.2))continue;const id='w'+n;if(pathD(x,z)<1.1||imBau(x,z,.8)){n++;continue}n++;
  let X=x,Z=z;if(!aufFrei(x,z,.5)){const [s,l]=aufS(x,z);[X,Z]=aufP(s,Math.sign(l)*2.2)}
  if(imFlor(X,Z,.4)){X=POS.flor[0]-.4;Z=POS.flor[1]+5.2}for(const [q,b] of[[POS.dawson,beiDaw],[POS.cole,beiCole]])if(b(X,Z,.4)){const a=Math.atan2(X-q[0],Z-q[1]);X=q[0]+Math.sin(a)*3.5;Z=q[1]+Math.cos(a)*3.5}
  const g=mkWeed();g.position.set(X,hAt(X,Z),Z);world.add(g);W.weeds.push({id,x:X,z:Z,g})}
 BRIDGES.forEach(b=>{const m=mkBridge();m.position.set(b.x,0,b.z);world.add(m)});
 for(let i=0;i<10;i++){const a=COVES[i%2][0]+((i>>1)-2)*.13,R=islandR(a)-1-(i%3)*.5;const x=Math.cos(a)*R,z=Math.sin(a)*R;const g=mkShell();g.position.set(x,hAt(x,z)+.02,z);g.rotation.y=r()*TAU;world.add(g);W.shells.push({id:'s'+i,x,z,g})}
 // eine Tanne macht Platz für Coles Haus
 {const t=W.trees.find(t=>t.id==='t8'),c=t&&col.find(c=>c.x===t.x&&c.z===t.z);if(t){t.x=20.7;t.z=-3.3;t.g.position.set(t.x,hAt(t.x,t.z),t.z);if(c){c.x=t.x;c.z=t.z}}}
 buildCoast();buildDecor();kleinkram();
}
// ---------- Küste, Steinwege, Lichterketten, Steg ----------
W.smoke=[];const POSTS=[];let BOAT=null;
const bulbM=new THREE.PointsMaterial({size:1.7,map:haloTex,color:C('#ffbe5c'),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.3,fog:false});
function instances(g,m,list,cast=true){m=m.clone();m.onBeforeCompile=windy;const im=new THREE.InstancedMesh(g,m,list.length),d=new THREE.Object3D(),c=new THREE.Color();list.forEach((q,i)=>{d.position.set(q.x,q.y,q.z);d.rotation.set(q.rx||0,q.ry||0,0);d.scale.set(q.sx,q.sy,q.sz);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c.set(q.c).convertSRGBToLinear())});im.castShadow=cast;im.receiveShadow=true;im.frustumCulled=false;gegenden(im,world)}
function buildCoast(){{const x=-4.5,L=4.7;let z0=8;while(edgeI(x,z0)>.8)z0+=.05;PIER={x,z:z0+L/2,z0,z1:z0+L}}const r=mulberry(404),rk=[],lip=[],RC=['#ffffff','#e6dcd4','#cfc2b8','#fff2e4'],LC=['#8db03a','#a9bd48','#7a9f33','#bcc852'];
 const rock=(x,y,z,s)=>rk.push({x,y,z,sx:s*(.9+r()*.35),sy:s*(.75+r()*.35),sz:s*(.9+r()*.3),ry:r()*TAU,rx:(r()-.5)*.5,c:pick(RC,r)}),grass=(x,y,z,s=1)=>lip.push({x,y,z,sx:(.36+r()*.14)*s,sy:(.15+r()*.06)*s,sz:(.36+r()*.12)*s,ry:r()*TAU,c:pick(LC,r)});
 let a=0;while(a<TAU){const R=islandR(a),k=cliffK(a),p=e=>[Math.cos(a)*(R-e),Math.sin(a)*(R-e)],[mx,mz]=p(.3);if(riverE(mx,mz)>.1){if(k>.35){const [x,z]=p(.22+r()*.1);rock(x,.16+.16*k,z,.72+r()*.24);if(r()<.75){const [q,w]=p(-.2-r()*.25);rock(q,-.28,w,.75+r()*.45)}if(k>.6)for(let j=0;j<2;j++){const [q,w]=p(.56+r()*.22);if(riverE(q,w)>.1)grass(q,LAND-.04,w)}if(k>.8&&r()<.16){const [q,w]=p(.05);for(let j=0;j<4;j++)grass(q+(r()-.5)*.15,LAND-.15-j*.17,w+(r()-.5)*.15,.55)}}
   if(r()<(k>.5?.1:.05)){const [q,w]=p(-1.3-r()*3);if(Math.abs(q+3.4)<3.6&&w>0)rock(0,-9,0,.1);else rock(q,-.25,w,.8+r()*1.1);if(r()<.5&&!(Math.abs(q+3.4)<3.6&&w>0))grass(q,.38,w,.9)}}a+=.4/R}
 for(let i=0;i<RIV.length-1;i++){const [ax,az]=RIV[i],[bx,bz]=RIV[i+1],L=Math.hypot(bx-ax,bz-az),nx=-(bz-az)/L,nz=(bx-ax)/L;for(let t=0;t<L;t+=.42)for(const s of[-1,1]){const q=(e,f)=>{const o=(RW+e)*s;return[ax+(bx-ax)*t/L+nx*o,az+(bz-az)*t/L+nz*o]};const [x,z]=q(-.12);if(edgeI(x,z)<.3||Math.abs(riverE(x,z)+.12)>.1)continue;rock(x,.22,z,.66+r()*.22);if(r()<.6){const [u,w]=q(-.38);rock(u,-.3,w,.6+r()*.3)}for(let j=0;j<2;j++){const [u,w]=q(.1+r()*.16);if(edgeI(u,w)>.5&&!BRIDGES.some(b=>Math.abs(u-b.x)<1&&Math.abs(w-b.z)<3))grass(u,LAND-.04,w)}}}
 // Rund um den Steg: Felsen bleiben unter den Bohlen und lassen die Pfähle frei, Grasbüschel weichen
 for(const q of rk){const dx=Math.abs(q.x-PIER.x),dz=q.z-PIER.z0;if(dx>2.3||dz<-2||dz>6)continue;const R=Math.max(q.sx,q.sz)*.78;if(dx-R<1.2){const m=Math.min(1,.62/R);q.sx*=m;q.sy*=m;q.sz*=m;q.rx=0;q.y=Math.min(q.y,LAND-.42-q.sy*.78);const e=dz+R*m-(2.2-.2);if(e>0)q.z-=e}for(const s of[-1,1]){const ax=PIER.x+s*1.04,az=PIER.z0-.12,vx=q.x-ax,vz=q.z-az,d=Math.hypot(vx,vz)||.01,w=Math.max(q.sx,q.sz)*.78+.1;if(d<w&&q.y+q.sy*.78>LAND-.2){q.x+=vx/d*(w-d);q.z+=vz/d*(w-d)}}}
 for(let i=lip.length;i--;){const q=lip[i];if(Math.abs(q.x-PIER.x)<1.18+q.sx&&q.z>PIER.z0-1.1&&q.z<PIER.z1)lip.splice(i,1)}
 // Plateaurand: Felsen in drei Lagen, oben Grasbüschel; an der Treppe bleibt Platz
 {const r=mulberry(616);let n=0;for(let a=0;a<TAU;a+=.44/platR(a),n++){const R=platR(a),c=Math.cos(a),q=Math.sin(a),p=e=>[PLAT.x+c*(R-e),PLAT.z+q*(R-e)],frei=(x,z,m)=>{const [s,l]=aufS(x,z);return(Math.abs(l)>1.5+m||s<-1.2-m)&&!W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<.42+m)};
  [[.24,.78,-.06],[.78,.7,.02],[1.26,.58,.1]].forEach(([y,s,e],k)=>{if((n+k)%2&&k===1&&r()<.25)return;const S=s*(.88+r()*.26),[x,z]=p(e+(r()-.5)*.1);if(!frei(x,z,S*.34))return;rk.push({x,y:LAND+y+(r()-.5)*.1,z,sx:S*1.1,sy:S*.86,sz:S,ry:r()*TAU,rx:(r()-.5)*.4,c:pick(RC,r)})});
  for(let j=0;j<2;j++){const [x,z]=p(.2+r()*.2+j*.1);if(frei(x,z,.2))lip.push({x,y:LAND+1.56,z,sx:.34+r()*.14,sy:.13+r()*.05,sz:.34+r()*.12,ry:r()*TAU,c:pick(LC,r)})}
  if(r()<.4){const [x,z]=p(-.52-r()*.12);if(frei(x,z,.35))lip.push({x,y:LAND-.03,z,sx:.3+r()*.14,sy:.16+r()*.08,sz:.28+r()*.1,ry:r()*TAU,c:pick(LC,r)})}}}
 // Ecken zwischen Treppenwange und Fels
 {const r=mulberry(818);for(const l of[-1.86,1.86])[[.05,.3,.72],[.0,.85,.6],[-.1,1.28,.48],[.5,.12,.46]].forEach(([s,y,q],i)=>{const [x,z]=aufP(s,l+Math.sign(l)*(i===3?.06:0));rk.push({x,y:LAND+y,z,sx:q*.9,sy:q*.9,sz:q,ry:r()*TAU,rx:.2,c:RC[i]})})}
 // Ufer unter und neben dem Steg: Steine stützen die Balken, Grasbüschel schließen die Seiten
 {const S=(dx,dz,o,s,i)=>rk.push({x:PIER.x+dx,y:LAND-o-s*.7,z:PIER.z0+dz,sx:s*1.15,sy:s,sz:s,ry:i*1.7,rx:0,c:RC[i%4]});[[-.72,.3,.27,.62],[0,.34,.3,.66],[.72,.28,.27,.62],[-1.42,.2,.08,.66],[1.42,.2,.08,.66],[-.4,.72,.5,.6],[.4,.74,.52,.6],[-1.05,.72,.55,.56],[1.05,.72,.55,.56]].forEach((q,i)=>S(...q,i));
  for(const s of[-1,1])[[1.36,-.55,.3,.13],[1.4,-.2,.33,.15],[1.42,.12,.3,.14]].forEach(([dx,dz,q,h],i)=>lip.push({x:PIER.x+s*dx,y:LAND-.05,z:PIER.z0+dz,sx:q,sy:h,sz:q*1.05,ry:i*2+s,c:LC[(i+(s>0?1:0))%4]}))}
 instances(rockGeo(1),ROCKM,rk);instances(geo('lipG',()=>new THREE.SphereGeometry(1,14,5,0,TAU,0,PI*.6)),new THREE.MeshStandardMaterial({map:leafTex,roughness:.9}),lip,false);
 const st=[];for(const p of PATHS)for(let i=0;i<p.length-1;i++){const [ax,az]=p[i],[bx,bz]=p[i+1],L=Math.hypot(bx-ax,bz-az);for(let t=.3;t<L;t+=.74){let x=ax+(bx-ax)*t/L+(r()-.5)*.42,z=az+(bz-az)*t/L+(r()-.5)*.42;{const a=x-POS.holmTent[0],b=z-POS.holmTent[1],d=Math.hypot(a,b);if(d<3.02){x+=a/d*(3.02-d);z+=b/d*(3.02-d)}}/* außen an Holms Heringen vorbei */const po=platOff(x,z);if(Math.hypot(x,z+1.5)<PR+.3||Math.hypot(x-POS.house[0],z-POS.house[1])<2.25||riverE(x,z)<.5||edgeI(x,z)<2||po>0||st.some(q=>Math.hypot(q.x-x,q.z-z)<.62))continue;const s=.8+r()*.4;st.push({x,y:hAt(x,z)+.015,z,sx:s,sy:1,sz:s*(.75+r()*.2),ry:r()*TAU,c:pick(['#cfa878','#bf9465','#dcbb8c'],r)})}}
 {const r=mulberry(909);let w=.5;for(let i=0;i<AUFWEG.length-1;i++){const [ax,az]=AUFWEG[i],[bx,bz]=AUFWEG[i+1],L=Math.hypot(bx-ax,bz-az);w-=L;if(w>0)continue;w=.74;const x=ax+(r()-.5)*.34,z=az+(r()-.5)*.34;if(!aufFrei(x,z,.05)||st.some(q=>Math.hypot(q.x-x,q.z-z)<.62))continue;const s=.8+r()*.35;st.push({x,y:hAt(x,z)+.015,z,sx:s,sy:1,sz:s*(.78+r()*.2),ry:r()*TAU,c:pick(['#cfa878','#bf9465','#dcbb8c'],r)})}}
 [[8.02,3.42,.95],[7.78,4.02,.88]].forEach(([x,z,s],i)=>st.push({x,y:hAt(x,z)+.015,z,sx:s,sy:1,sz:s*.85,ry:i*2+.4,c:i?'#dcbb8c':'#cfa878'}));
 for(let q=0;q<4;q++)instances(trittGeo(q),ROCKH,st.filter((_,i)=>i%4===q),false);
 // Laub- und Kiesreste am Strand: Seesterne
 for(let i=0;i<6;i++){const q=COVES[i%2][0]+(r()-.5)*.55,R=islandR(q)-1.4-r()*1.2,x=Math.cos(q)*R,z=Math.sin(q)*R,s=mkStar();s.position.set(x,hAt(x,z)+.01,z);s.rotation.y=r()*TAU;s.scale.setScalar(.9);world.add(s)}
}
// Treppe zum Plateau: Stufen aus je zwei bis drei Platten, Wangen im Verband gemauert, unten zwei Pfeiler mit Laternen
function mkAufgang(){const g=new THREE.Group(),r=mulberry(727),D=steinNeu(),{n,d,h,w}=AUF,q=(a,b,l0,l1,j=.02)=>[[a,l0],[a,l1],[b,l1],[b,l0]].map(([x,z])=>[x+(r()-.5)*j,z+(r()-.5)*j]);
 for(let i=1;i<=n;i++){const a=3.3-i*d,b=a+d+.05,m=2+i%2,W=[];let t=0;for(let k=0;k<m;k++){const v=.75+r()*.5;W.push(v);t+=v}let l=-w-.04;W.forEach(v=>{const e=l+v/t*(2*w+.08);steinIn(D,q(a-.07,b,l+.011,e-.011),Math.max(-.12,i*h-.3),.02+i*h+(r()-.5)*.006,pick(STEINF,r),r,.035);l=e})}
 {let l=-w;for(let k=0;k<3;k++){const e=l+.8;steinIn(D,q(-.62-r()*.12,-.12,l+.02,e-.02,.07),1.3,1.625,pick(STEINF,r),r);l=e}}
 const RH=.265;for(const s of[-1,1])for(let k=0;k<7;k++){const y=(k+1)*RH,e=Math.min(3.42,(1-(y-.34)/1.6)*3.4-.1);let a=-.42-(k%2)*.16;while(a<e-.12){let b=Math.min(e,a+.4+r()*.26);if(e-b<.2)b=e;const o=r()*.03,P=q(a+.008,b-.008,s*(w+.005),s*(w+.33+o),.012);steinIn(D,P,y-RH-(k?0:.15),y-.008+(r()-.5)*.012,pick(['#b99a78','#a98c70','#c4a586','#cdb08c','#b3a18e'],r),r,.02);a=b}}
 for(const s of[-1,1]){const c=s*(w+.17);for(let k=0;k<3;k++)steinIn(D,q(3.38,3.82,c-.22,c+.22,.03),k*.25-(k?0:.15),(k+1)*.25-.008,pick(['#b99a78','#c4a586','#a98c70'],r),r,.03);steinIn(D,q(3.33,3.87,c-.27,c+.27,.02),.75,.85,'#dcc4a4',r,.03);lampAt(g,3.6,.85,c,.85)}
 g.add(mesh(steinGeo(D),ROCKH));g.position.set(AUF.x,LAND,AUF.z);g.rotation.y=AUF.ry;
 [[4.05,1.75,.62,0],[4,-1.8,.55,1]].forEach(([a,l,s,i])=>{const [x,z]=aufP(a,l),b=mkBush(i,i?'#fff6e6':'#f58fa8');b.position.set(x,hAt(x,z)-.03,z);b.scale.setScalar(s);b.rotation.y=i*2;world.add(b)});return g}
// Unbewegliche Gruppen, die nah beieinander stehen, je Material in einem Rutsch zeichnen (Felder von q Metern)
function buendeln(L,ziel,q){const F=new Map(),v=new THREE.Vector3(),nm=new THREE.Matrix3();for(const b of L){b.updateMatrixWorld(true);b.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.basis||o.geometry,k=[Math.floor(b.position.x/q),Math.floor(b.position.z/q),o.material.uuid].join();let e=F.get(k);if(!e)F.set(k,e={m:o.material,n:0,l:[]});e.l.push([g,o.matrixWorld]);e.n+=g.attributes.position.count})}
 for(const e of F.values()){const P=new Float32Array(e.n*3),N=new Float32Array(e.n*3),U=new Float32Array(e.n*2),C=new Float32Array(e.n*3).fill(1),L=e.m.feld?new Uint8Array(e.n*4):null,I=[],B=new THREE.Box3();let o=0;for(const [g,m] of e.l){const a=g.attributes,n=a.position.count;nm.getNormalMatrix(m);
   for(let i=0;i<n;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(m).toArray(P,(o+i)*3);B.expandByPoint(v);v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize().toArray(N,(o+i)*3)}if(a.uv)U.set(a.uv.array.subarray(0,n*2),o*2);if(a.color)C.set(a.color.array.subarray(0,n*3),o*3);if(L)L.set(a.lage.array,o*4);for(let i=0;i<g.index.count;i++)I.push(o+g.index.getX(i));o+=n}
  const G=new THREE.BufferGeometry();for(const [k,A,s] of[['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]])G.setAttribute(k,new THREE.BufferAttribute(A,s));if(L)G.setAttribute('lage',new THREE.BufferAttribute(L,4));G.setIndex(I);G.kasten=B;G.boundingSphere=B.getBoundingSphere(new THREE.Sphere());ziel.add(mesh(G,e.m,0,0,0))}}
function buildDecor(){const r=mulberry(99);world.add(mkAufgang());
 // Steg
 const px=PIER.x,z0=PIER.z0,Lp=PIER.z1-z0;
 // Bäume vor Haustüren, Schildern und unter Dachkanten weichen; alle anderen bleiben genau, wo sie waren
 const vorHaus=t=>[...BAU.slice(0,5),[...POS.shop,0,0,0]].some(([a,b,,,q])=>{const x=t.x-a,z=t.z-b,X=x*Math.cos(q)-z*Math.sin(q),Z=x*Math.sin(q)+z*Math.cos(q);return Math.hypot(x,z)<3.7||Z>0&&Z<7&&Math.abs(X)<2.6});
 for(const t of W.trees){const [s,l]=aufS(t.x,t.z);if(Math.abs(l)<2.7&&s>0&&s<4.5&&t.kind!=='palm'){const [x,z]=aufP(s,Math.sign(l)*3.05);const c=col.find(c=>c.x===t.x&&c.z===t.z);if(c){c.x=x;c.z=z}t.x=x;t.z=z;t.g.position.set(x,hAt(x,z),z)}}// Kronen ragen nicht in die Treppe
 W.trees=W.trees.filter(t=>{if(segD(t.x,t.z,px,z0-3.4,px,z0)>2.3&&!vorHaus(t)&&Math.hypot(t.x,t.z+1.5)>PR+1.2)return true;world.remove(t.g);col=col.filter(c=>!(c.x===t.x&&c.z===t.z));return false});
 {const b0=BULBS.length,g=mkPier(Lp);g.position.set(px,LAND+.05,z0);world.add(g);for(let i=b0;i<BULBS.length;i++){BULBS[i][0]+=px;BULBS[i][1]+=LAND+.05;BULBS[i][2]+=z0}
  BOAT=mkBoat();BOAT.position.set(px+1.84,0,z0+3.45);BOAT.rotation.y=-.05;world.add(BOAT);for(const x of[-1.04,1.04])POSTS.push([px+x,z0-.12]);
  // Festmacherleine vom Pfahl zum Bug
  {const T0=T('#dcb87c','weave',{side:THREE.DoubleSide}),A=V3(px+1.12,LAND+.2,z0+Lp-.1),B=V3(px+1.77,.72,z0+5.12);world.add(mesh(geo('leine',()=>seilGeo([A,A.clone().lerp(B,.35).add(V3(0,-.2,0)),A.clone().lerp(B,.7).add(V3(0,-.2,0)),B],V3(0,0,1),.017,36,9)),T0));for(let i=0;i<3;i++){const P=[];for(let j=0;j<12;j++){const a=j/12*TAU;P.push(V3(Math.cos(a)*.115,0,Math.sin(a)*.115))}world.add(mesh(geo('fest'+i,()=>seilGeo(P,V3(0,1,0),.0165,40,8,true)),T0,px+1.04,LAND+.18+i*.03,z0+Lp-.13,false))}}
  for(let i=0;i<4;i++){const m=mesh(trittGeo(i%4,'#e9d3ac'),ROCKH,px+(r()-.5)*.3,LAND+.02,z0-1.22-i*.8,false);m.scale.set(1,1,.8);m.rotation.y=i;world.add(m)}}
 // Lichterketten am Platz
 {const g=new THREE.Group(),ps=[];// Pfosten rundum; steht einer im Weg, rückt er daneben, statt wegzufallen
  const frei=(x,z)=>pathD(x,z)>.98&&Math.hypot(x-POS.board[0],z-POS.board[1])>1.85&&Math.hypot(x-POS.holmTent[0],z-POS.holmTent[1])>2.35&&!ps.some(q=>Math.hypot(q[0]-x,q[1]-z)<1.9)&&!W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<(t.kind==='pine'?1.3:1.75));
  for(let i=0;i<10;i++)for(let k=0;k<17;k++){const a=i/10*TAU+.2+(k%2?1:-1)*Math.ceil(k/2)*.055,x=Math.cos(a)*(PR+.5),z=-1.5+Math.sin(a)*(PR+.5);if(!frei(x,z))continue;ps.push([x,z,a]);post(g,x,LAND-.05,z,2.75);POSTS.push([x,z]);W.lichtPf=ps.length;break}
  ps.sort((a,b)=>a[2]-b[2]);W.lichtA=ps.map(p=>+p[2].toFixed(2));ps.forEach((p,i)=>{const q=ps[(i+1)%ps.length];if(Math.hypot(p[0]-q[0],p[1]-q[1])<8.9)mkString(g,V3(p[0],LAND+2.6,p[1]),V3(q[0],LAND+2.6,q[1]),.3,Math.round(Math.hypot(p[0]-q[0],p[1]-q[1])/.55))});world.add(bake(g))}
 const bp=new THREE.BufferGeometry();bp.setAttribute('position',new THREE.Float32BufferAttribute(BULBS.flat(),3));const pt=new THREE.Points(bp,bulbM);pt.renderOrder=1000;pt.frustumCulled=false;world.add(pt);
 // Blütenbüsche
 let n=0,tr=0;const pos=[],BU=[];while(n<54&&tr<4000){tr++;const a=r()*TAU,d=Math.sqrt(r())*26,x=Math.cos(a)*d,z=Math.sin(a)*d,po=platOff(x,z),near=(l,m)=>l.some(t=>Math.hypot(t.x-x,t.z-z)<m);if(edge(x,z)<1.1||edgeI(x,z)<3&&cliffK(Math.atan2(z,x))<.9||reserved(x,z,-.5)||imBau(x,z,.95)||pathD(x,z)<1.35||po>.01&&po<1.59||near(W.trees,1.25)||near(W.rocks,1.3)||near(W.flowers,.8)||near(W.weeds,.7)||near(S.outdoor,1.7)||near(pos,1.7)||segD(x,z,px,z0-3,px,z0)<1.3)continue;
  const b=mkBush(n,[ '#f58fa8','#fff6e6','#f58fa8','#f4705c',null][n%5]);b.position.set(x,hAt(x,z)-.03,z);b.rotation.y=r()*TAU;b.scale.setScalar(.75+r()*.4);const weg=x>4&&z>6&&(!aufFrei(x,z,.55)||aufWand(x,z)||x<14&&polyD(x,z,AUFWEG)<1.15)||imDaw(x,z,.75)||wegDaw(x,z)<1.1||wegCole(x,z)<1.1;if(!weg)BU.push(b);pos.push({x,z,weg});n++}
 W.busch=pos.filter(q=>!q.weg);buendeln(BU,world,9);
}
// Rauch, schaukelndes Boot, treibende Blütenblätter
const smokeS=[];
function updAmbient(dt,t){BRUNNEN.upd(t);if(BOAT){BOAT.position.y=.02+Math.sin(t*1.1)*.03;BOAT.rotation.z=Math.sin(t*.9)*.035;BOAT.rotation.x=Math.cos(t*.7)*.012}
 const N=W.smoke.length*5;while(smokeS.length<N){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C('#fff4e4'),transparent:true,depthWrite:false,fog:false}));scene.add(s);smokeS.push(s)}
 smokeS.forEach((s,i)=>{s.visible=i<N;if(i>=N)return;const q=W.smoke[Math.floor(i/5)],k=(t*.16+(i%5)/5+i*.03)%1;s.position.set(q[0]+Math.sin(k*5+i)*.18*k+k*.45,q[1]+k*1.9,q[2]);s.scale.setScalar(.35+k*.95);s.material.opacity=.5*Math.sin(k*PI)});
 if(!P.in&&rnd()<dt*2.2){const x=GM.mode==='title'?(rnd()-.5)*24:P.x,z=GM.mode==='title'?rnd()*14:P.z;bits(x,LAND+3+rnd()*2,z,pick(['#f9a7b5','#ffc9c2','#f4705c','#fff0dc']),1,{sp:15,sy:1.5,life:4.5,g:-.1,s:.75})}}
function staticCol(){col=col.filter(c=>!c.b);
 const add=(x,z,r)=>col.push({x,z,r,b:1});
 add(POS.holmTent[0],POS.holmTent[1],2.1);add(POS.board[0],POS.board[1],.7);add(LH[0],LH[1],1.9);add(BRUNNEN.x,BRUNNEN.z,BRUNNEN.r);for(const p of POSTS)add(p[0],p[1],.12);
 add(POS.house[0],POS.house[1],S.built.house?2.1:1.6);if(POSTP)add(POSTP[0],POSTP[1],.24);
 if(S.built.shop){add(POS.shop[0]-1,POS.shop[1],1);add(POS.shop[0]+1,POS.shop[1],1);add(POS.shop[0],POS.shop[1]-.4,1);add(POS.salon[0],POS.salon[1],2.1)}
 for(const v of S.villagers)add(POS[v][0],POS[v][1],2.1);if(S.cole>1&&S.cole<6){add(25.1,4.9,.75);if(S.cole<5){add(24.6,2.6,.3);add(24.1,2.6,.3);add(23.5,2.6,.4)}}
 for(const k in W.bld){const h=W.bld[k],c=Math.cos(h.rotation.y),s=Math.sin(h.rotation.y);for(const [x,z] of h.userData.busch||[])add(h.position.x+x*c+z*s,h.position.z-x*s+z*c,.3)}wegeNeu();
}
// Der Briefkasten gehört zum Haus: neben dem Weg, notfalls auf einem freien Platz daneben
let POSTP=null;function postPlatz(){const [x,z]=POS.house,c=Math.cos(.16),s=Math.sin(.16);for(const [a,b] of[[1.2,2.55],[-1.25,2.95],[2.1,3.05],[-2.1,3.1],[1.3,3.5]]){const X=x+a*c+b*s,Z=z-a*s+b*c;if(!W.placed.some(p=>p.where==='out'&&Math.abs(p.x-X)<p.w/2+.3&&Math.abs(p.z-Z)<p.d/2+.3)&&!col.some(q=>!q.b&&Math.hypot(q.x-X,q.z-Z)<q.r+.35)&&!S.outdoor.some(o=>cellsFor(o.x,o.z,FURN[o.id].fp,o.r).c.some(q=>Math.hypot(q[0]-X,q[1]-Z)<.75)))return[X,Z]}return null}
function putHome(){for(const k of['home','post'])if(W.bld[k]){world.remove(W.bld[k]);freeBaked(W.bld[k]);delete W.bld[k]}W.smoke=W.smoke.filter(q=>q[3]!=='home');bldPut('home',S.built.house?mkHaus():mkTent('#e06a3c','#fff0d4'),POS.house[0],POS.house[1],.16);POSTP=S.built.house?postPlatz():null;if(POSTP)bldPut('post',mkPost(S.haus.post),POSTP[0],POSTP[1],.16);staticCol()}
const bldPut=(k,o,x,z,ry=0)=>{o.position.set(x,k==='board'?PLATZ:hAt(x,z),z);o.rotation.y=ry;world.add(o);W.bld[k]=o;if(o.userData.smoke)W.smoke.push([x+o.userData.smoke[0]*Math.cos(ry)+o.userData.smoke[2]*Math.sin(ry),o.position.y+o.userData.smoke[1],z-o.userData.smoke[0]*Math.sin(ry)+o.userData.smoke[2]*Math.cos(ry),k])};
function refreshBuildings(){
 for(const k in W.bld){world.remove(W.bld[k]);freeBaked(W.bld[k])}W.bld={};W.smoke=[];
 const put=bldPut;
 put('holmTent',mkTent('#5fae98','#fff0d4',1),POS.holmTent[0],POS.holmTent[1]);
 put('board',mkBoard(),POS.board[0],POS.board[1],.55);
 putHome();
 if(S.built.shop){put('shop',mkStall(),POS.shop[0],POS.shop[1]);put('salon',mkSalon(),POS.salon[0],POS.salon[1],.14)}
 const VH={mira:['#ffe6d2','#d9665a',.16],bruno:['#f6e0b8','#b5602c',-.16],pip:['#fff0d6','#c9702f',-.12],dawson:['#f4e6d6','#4d6a86',DAWA],cole:['#f8eadf','#7c668f',COLA]};
 for(const v of S.villagers)put('h_'+v,mkHouse(VH[v][0],VH[v][1],0,{wo:[...POS[v],VH[v][2]]}),POS[v][0],POS[v][1],VH[v][2]);
 if(S.villagers.includes('mira'))put('flor',mkFlor(),...POS.flor);
 put('lh',mkLighthouse(S.built.lh),LH[0],LH[1],0);
 staticCol();refreshNPCs();bodenAO();
}
// ---------- NPCs ----------
const NPCDEF={
 holm:{n:'Holm',col:'#3fbf9b',pitch:190,home:[0,-3.4],range:1.2,L:{g:'m',skin:'#f6c9a0',hair:'seite',hairC:'#e9e4da',eyes:'sanft',eyeC:'#5f87a6',beard:'voll',acc:'none',gear:{hat:'kapitaen',hatC:'#2f5f78',coat:'#2f6f7c'},body:'chubby'},O:{hat:'none',top:'tee',bot:'pants',shoe:'boots'},pet:{type:'owl',n:'Kauz'}},
 kiki:{n:'Kiki',col:'#ff8a5c',pitch:560,L:{g:'w',skin:'#e0a878',hair:'zoepfe',hairC:'#e06a5a',eyes:'funkel',eyeC:'#3f9a5e',gear:{hat:'kopftuch',hatC:'#3f9a8c',apron:'#fff0d4'},body:'curvy'},O:{hat:'none',top:'stripe',bot:'skirt',shoe:'sneaker'},fixed:[POS.shop[0],POS.shop[1]-.15],pet:{type:'cat',c:'#f2a65a',n:'Mango',sit:1}},
 mira:{n:'Mira',col:'#f27ea3',pitch:520,L:{g:'w',skin:'#ffe3cc',hair:'wellen',hairC:'#ffb3c7',eyes:'wimpern',eyeC:'#3a6ad8',gear:{hat:'blumenhut',s:.97},body:'schlank'},O:{hat:'none',top:'dress',bot:'skirt',shoe:'sandal'},fixed:[POS.flor[0]-.1,POS.flor[1]-.3],pet:{type:'rabbit',c:'#ffffff',n:'Wolke'}},
 bruno:{n:'Bruno',home:[10.6,9.85],col:'#8a6a44',pitch:170,L:{g:'m',skin:'#7d5236',hair:'wuschel',hairC:'#2a1f18',eyes:'rund',eyeC:'#4a3020',beard:'voll',gear:{shirt:{c:'#c9503a',c2:'#5a2a22',n:'holzhemd',pat:'karo'},s:1.06},body:'trainiert'},O:{hat:'beanie',top:'tee',bot:'cargo',shoe:'boots'},range:3.2,pet:{type:'dog',c:'#8a5a3a',n:'Brummel'}},
 alma:{n:'Alma',col:'#b48ae0',pitch:470,L:{g:'d',skin:'#b87a50',hair:'afro',hairC:'#b48ae0',eyes:'funkel',eyeC:'#7a4ab0',acc:'eckig',gear:{belt:1,scarf:'#f2b84a',watch:1}},O:{hat:'none',top:'sweat',bot:'pants',shoe:'sandal'},fixed:[POS.salon[0]+2.3,POS.salon[1]+2.55],pet:{type:'dog',c:'#f6f0e6',n:'Locke'}},
 dawson:{n:'Dawson',home:[7.5,4.6],col:'#5a6fd8',pitch:215,L:{g:'m',skin:'#eab48a',hair:'straehne',hairC:'#1c1719',eyes:'rund',eyeC:'#4a2a1a',beard:'fein',markant:1,zwinkert:1,ohrring:1,gear:{offen:'#2b282e',hose:'#242228',schuh:'#1d2027',s:1.03},body:'trainiert'},O:{hat:'none',top:'tee',bot:'pants',shoe:'sneaker'},range:2.6,pet:{type:'cat',c:'#3a3a3a',n:'Limette'}},
 cole:{n:'Cole',home:[14.5,-2.9],col:'#c2559a',pitch:200,L:{g:'m',skin:'#e6ab84',hair:'welle',hairC:'#6b4a35',eyes:'sanft',eyeC:'#4a2f1e',beard:'dicht',glitzer:1,gear:{jacke:'#86a9c4',hose:'#4a6078',schuh:'#5b3a28',s:1.06,w:1.06},body:'trainiert'},O:{hat:'none',top:'tee',bot:'pants',shoe:'sneaker'},range:1.5,pet:{type:'dog',c:'#5a4030',n:'Disco'}},
 pip:{n:'Pip',col:'#3a7ad0',pitch:420,L:{g:'d',skin:'#f6c9a0',hair:'igel',hairC:'#6aa6e8',eyes:'rund',eyeC:'#3a6ad8',gear:{s:.88},body:'duenn'},O:{hat:'capb',top:'sailor',bot:'shorts',shoe:'rain'},range:3.4,pet:{type:'cat',c:'#8a8f9a',n:'Kiesel'}}
};
// ---------- Haustiere ----------
const PETS={dog:{n:'Hund',def:'Bello',cols:['#c98a4a','#f6f0e6','#5a4030','#3a3a3a','#e8c070']},cat:{n:'Katze',def:'Minka',cols:['#f2a65a','#8a8f9a','#f6f0e6','#3a3a3a','#c9a27a']},rabbit:{n:'Hase',def:'Hoppel',cols:['#ffffff','#c9a27a','#8a8a8a','#e8d8c0','#5a4030']}};
// Tierkörper: Grundform r mit weichen Beulen [x,y,z,Höhe,Breite], daraus wird jede Stelle der Oberfläche berechnet
function blobAt(q,x,y,z,o,e=0){const l=1/Math.hypot(x,y,z);x*=l;y*=l;z*=l;let X=x*(q.r[0]+e),Y=y*(q.r[1]+e),Z=z*(q.r[2]+e);for(const b of q.b){const n=1/Math.hypot(b[0],b[1],b[2]),bx=b[0]*n,by=b[1]*n,bz=b[2]*n,d=(x-bx)*(x-bx)+(y-by)*(y-by)+(z-bz)*(z-bz),k=b[3]*Math.exp(-d/(b[4]*b[4]));X+=bx*k;Y+=by*k;Z+=bz*k}return o.set(X,Y,Z)}
const blobGeo=(q,nu,nv,col)=>surf(nu,nv,(u,v,p,k,w)=>{const t=u*PI,a=v*TAU,s=Math.sin(t),x=s*Math.sin(a),y=Math.cos(t),z=s*Math.cos(a);blobAt(q,x,y,z,p);w[0]=v*.9;w[1]=u*.45;if(col)col(x,y,z,k)});
const PSH={
 dog:{h:{r:[.158,.15,.158],b:[[0,-.3,.95,.022,.6],[.8,-.35,.2,.016,.5],[-.8,-.35,.2,.016,.5],[.35,.62,.7,.008,.3],[-.35,.62,.7,.008,.3]]},m:{r:[.07,.054,.078],o:[0,-.048,.132],b:[[.55,-.3,.75,.012,.5],[-.55,-.3,.75,.012,.5],[0,.7,.6,.008,.5]]},b:{r:[.15,.142,.225],b:[[0,.05,1,.03,.6],[0,.8,.72,.055,.45],[0,.2,-1,.02,.6]]},by:.3,hd:[0,.52,.235],leg:.2,lx:.086,lz:.145,eye:[.4,.2,.89,.135,.15],nose:[0,.4,.92]},
 cat:{h:{r:[.162,.143,.148],b:[[.15,-.34,.93,.026,.24],[-.15,-.34,.93,.026,.24],[0,-.12,.99,.018,.34],[.85,-.42,.2,.026,.42],[-.85,-.42,.2,.026,.42],[0,-.62,.75,.012,.28]]},b:{r:[.13,.128,.215],b:[[0,.1,1,.024,.55],[0,.8,.72,.05,.42],[0,.1,-1,.022,.6]]},by:.28,hd:[0,.475,.21],leg:.19,lx:.076,lz:.14,eye:[.43,.09,.9,.185,.16],nose:[0,-.17,.985]},
 rabbit:{h:{r:[.127,.14,.15],b:[[0,-.28,.96,.038,.55],[.17,-.42,.89,.02,.27],[-.17,-.42,.89,.02,.27],[.75,-.5,.3,.024,.5],[-.75,-.5,.3,.024,.5]]},b:{r:[.155,.155,.185],b:[[0,-.1,-1,.03,.7],[0,.7,.7,.045,.45],[0,0,1,.02,.5]]},by:.215,hd:[0,.4,.145],leg:.11,lx:.08,lz:.115,eye:[.8,.2,.57,.16,.17],nose:[0,-.2,.98]},
 owl:{h:{r:[.5,.45,.45],b:[[.42,.05,.9,.03,.4],[-.42,.05,.9,.03,.4],[.8,.75,.05,.05,.35],[-.8,.75,.05,.05,.35]]},eye:[.38,.03,.92,.22,.23]}};
const PEYE={dog:'#4a2c18',cat:'#b59a4e',rabbit:'#3e261c',owl:'#e0952c'},dirAt=(e,s,x,y)=>{const d=V3(e[0]*s,e[1],e[2]).normalize(),r=V3(0,1,0).cross(d).normalize(),o=V3(0,0,0).crossVectors(d,r);return d.addScaledVector(r,x).addScaledVector(o,y)};
// natürliche Tieraugen: dunkler Lidrand, weiche Iris, große Pupille und ein einzelner Lichtpunkt
function petEyeM(c){return geo('petAuge'+c,()=>new THREE.MeshStandardMaterial({roughness:.3,map:canvasTex(128,128,(x,s)=>{x.fillStyle='#1d120d';x.fillRect(0,0,s,s);const q=x.createRadialGradient(64,74,6,64,66,50);q.addColorStop(0,mixC(c,'#fff2c8',.45));q.addColorStop(.55,c);q.addColorStop(1,darker(c,.45));x.fillStyle=q;x.beginPath();x.ellipse(64,64,54,54,0,0,TAU);x.fill();x.strokeStyle='rgba(255,240,200,.13)';for(let i=0;i<40;i++){const a=i/40*TAU;x.beginPath();x.moveTo(64+Math.cos(a)*26,65+Math.sin(a)*28);x.lineTo(64+Math.cos(a)*44,65+Math.sin(a)*46);x.stroke()}x.fillStyle='#120a08';x.beginPath();x.ellipse(64,64,c==='#b59a4e'?25:35,38,0,0,TAU);x.fill();x.fillStyle='rgba(20,10,6,.45)';x.beginPath();x.ellipse(64,18,60,26,0,0,TAU);x.fill();x.fillStyle='rgba(255,252,244,.95)';x.beginPath();x.ellipse(51,42,9,10,-.4,0,TAU);x.fill()})}))}
// Augen offen und als zufriedene Bögen geschlossen
function petEyes(type,head,q){const auf=new THREE.Group(),zu=new THREE.Group(),e=q.eye,big=type==='owl'?2.4:1;for(const s of[-1,1]){auf.add(mesh(geo('petA'+type+s,()=>surf(7,32,(u,v,p,k,w)=>{const a=v*TAU,X=Math.cos(a)*u,Y=Math.sin(a)*u*(type==='cat'?1-.32*Math.pow(Math.abs(Math.cos(a)),3):1-.12*Math.pow(Math.abs(Math.cos(a)),3)),d=dirAt(e,s,X*e[3],Y*e[4]+(type==='cat'?s*X*.045:type==='dog'?-s*X*.02:0));blobAt(q.h,d.x,d.y,d.z,p,(.0015+.0085*(1-u*u*u))*big);w[0]=.5+Math.cos(a)*u*.5;w[1]=.5+Math.sin(a)*u*.5})),petEyeM(PEYE[type]),0,0,0,false));
  const pt=[];for(let i=-3;i<=3;i++){const x=i/3,d=dirAt(e,s,x*e[3]*.95,.045-x*x*.085);pt.push(blobAt(q.h,d.x,d.y,d.z,V3(0,0,0),.005*big))}zu.add(mesh(strand('petZ'+type+s,pt,u=>.0058*big*(.35+.65*Math.sin(PI*(u*.8+.1))),{n:14,seg:8}),M('#2a1812'),0,0,0,false))}
 bake(auf);bake(zu);zu.visible=false;head.add(auf,zu);return[auf,zu]}
// Ohr oder Flügel: flache Form mit Innenseite; form(u) = Breite von der Spitze bis zum Ansatz
const flap=(key,len,wid,th,form,c1,c2,ho=1,bow=0)=>geo('ohr'+key+c1+c2,()=>{const A=C(c1),B=C(c2);return surf(18,28,(u,v,p,k,w)=>{const a=v*TAU,W=wid*form(u),c=Math.cos(a),s=Math.sin(a),t=ho>0?1-u:u;p.set(s*W,ho*len*t,c*th*(W/wid)*(c>0?.35:1)+bow*Math.sin(PI*t));const i=smooth3(.05,.3,c)*smooth3(.86,.66,Math.abs(s))*smooth3(0,.16,u)*(W>wid*.2?1:0);k.copy(A).lerp(B,i);w[0]=v*.45;w[1]=u*.4})});
function buildPet(type,c){const q=PSH[type],g=new THREE.Group(),b=new THREE.Group(),fur=T('#ffffff','fur',{roughness:.9});g.add(b);
 const hell=C(c).getHSL({}).l>.62,li=hell?'#fffaf0':mixC(c,'#fff4e2',.82),dk=hell?mixC(c,type==='rabbit'?'#c9a184':'#cf9358',.62):darker(c,.55),cB=C(c),cL=C(li),cD=C(dk),K=type+c,rosa='#f3a0a4';
 // Fellzeichnung
 const fell=(x,y,z)=>.93+.07*Math.sin(x*31+y*17)*Math.sin(z*27-y*23);
 const kopfF=(x,y,z,k)=>{k.copy(cB);const ax=Math.abs(x);let w=0,d=0;
  if(type==='dog'){d=smooth3(.3,.55,ax)*smooth3(-.35,.0,y)*smooth3(-.75,-.1,z);w=Math.max(smooth3(-.12,-.34,y)*smooth3(.25,.6,z),smooth3(.17+.05*y,.07,ax)*smooth3(.1,.45,z),smooth3(-.35,-.62,y))}
  if(type==='cat'){w=Math.max(smooth3(-.16,-.36,y+.12*ax)*smooth3(.2,.5,z),smooth3(-.45,-.7,y));d=Math.max(smooth3(.5,.72,y)*smooth3(-.35,.1,z)*smooth3(.35,.65,Math.sin(ax*30+1.57)*.5+.5),smooth3(.62,.75,ax)*smooth3(.35,.6,Math.sin(y*22)*.5+.5)*smooth3(-.3,.1,z))}
  if(type==='cat')w=Math.max(w,.75*Math.exp(-(Math.pow(ax-.4,2)*1.2+Math.pow(y+.06,2)*2)/.022)*smooth3(.5,.8,z));
  if(type==='rabbit'){w=Math.max(.7*Math.exp(-(Math.pow(ax-.8,2)+Math.pow(y-.2,2))/.05),smooth3(-.12,-.34,y)*smooth3(.35,.65,z),smooth3(.13,.05,ax)*smooth3(.3,.6,z)*smooth3(.75,.4,y));d=smooth3(.45,.85,y)*.55}
  k.lerp(cD,d*(1-w)*.85).lerp(cL,w).multiplyScalar(fell(x,y,z))};
 const rumpfF=(x,y,z,k)=>{k.copy(cB);const w=Math.max(smooth3(-.3,-.6,y),smooth3(.45,.75,z)*smooth3(.85,.4,y)),d=type==='dog'?smooth3(.25,.7,y)*smooth3(.55,.2,z):type==='cat'?smooth3(-.25,.1,y)*smooth3(.3,.7,Math.sin(z*17)*.5+.5):smooth3(.4,.9,y)*.5;k.lerp(cD,d*.85*(1-w)).lerp(cL,w).multiplyScalar(fell(x,y,z))};
 const rumpf=new THREE.Group();b.add(rumpf);rumpf.add(mesh(geo('petB'+K,()=>blobGeo(q.b,30,36,rumpfF)),fur,0,q.by,0));
 const head=new THREE.Group(),hs=new THREE.Group();head.position.set(...q.hd);b.add(head);head.add(hs);hs.add(mesh(geo('petH'+K,()=>blobGeo(q.h,40,48,kopfF)),fur));
 const ho=(x,y,z,e)=>blobAt(q.h,x,y,z,V3(0,0,0),e),at=q.m?(x,y,z,e)=>blobAt(q.m,x,y,z,V3(0,0,0),e).add(V3(...q.m.o)):ho,N=q.nose,np=at(N[0],N[1],N[2],.004),nas=M(type==='dog'?'#2a1a16':type==='cat'?'#e07f86':'#ee9aa0',{roughness:.3}),mund=M('#5a2f26');
 if(q.m)hs.add(mesh(geo('petMz'+K,()=>blobGeo(q.m,26,32,(x,y,z,k)=>k.copy(cL).multiplyScalar(fell(x,y,z)))),fur,...q.m.o));
 const n=mesh(sph(1,18,14),nas,np.x,np.y,np.z,false);n.scale.set(...(type==='dog'?[.027,.019,.017]:type==='cat'?[.0145,.0095,.009]:[.013,.0085,.008]));hs.add(n);
 const m0=type==='dog'?.34:.09,yy=type==='dog'?-.08:N[1]-.07;hs.add(mesh(strand('petM'+type,[at(-m0*1.5,yy-m0*.45,1,.002),at(-m0*.75,yy-m0*.95,1,.003),at(0,yy-m0*.4,1,.003),at(m0*.75,yy-m0*.95,1,.003),at(m0*1.5,yy-m0*.45,1,.002)],u=>.0042,{n:22,seg:6}),mund,0,0,0,false));
 hs.add(mesh(strand('petN'+type,[at(0,N[1],1,.002),at(0,yy-m0*.4,1,.003)],u=>.0036,{n:4,seg:6}),mund,0,0,0,false));
 if(type!=='dog')for(const s of[-1,1])for(let i=0;i<3;i++){const p=at(s*.34,-.36-i*.07,.9,0);hs.add(mesh(strand('petS'+type+s+i,[p,V3(p.x+s*.07,p.y+.012-i*.014,p.z+.01),V3(p.x+s*.14,p.y+.004-i*.03,p.z-.02)],u=>.0021*(1.1-u),{n:6,seg:5}),M('#fff8ee'),0,0,0,false))}
 for(const s of[-1,1])for(const [x,y] of[[.34,-.3],[.46,-.42],[.3,-.46]]){const p=at(s*x,y,.9,.0005);hs.add(mesh(sph(.0032,6,4),M('#8a6a58'),p.x,p.y,p.z,false))}
 bake(hs);const eyes=petEyes(type,head,q);
 if(type==='dog'){const z=mesh(sph(.03,14,10),M('#ee7f86',{roughness:.4}),0,0,0,false),p=at(0,-.62,.86,0);z.position.copy(p);z.scale.set(.85,1.25,.35);z.rotation.x=-.35;eyes[1].add(z)}
 // Ohren
 const ears=[];for(const s of[-1,1]){const e=new THREE.Group();let m;
  if(type==='dog'){e.position.copy(ho(s*.78,.62,.02,-.012));m=mesh(flap('dog',.215,.088,.026,u=>Math.pow(Math.sin(PI*Math.min(1,.17+u*.83)),.62)*(.72+.42*u),dk,darker(dk,.86),-1,.02),fur);e.rotation.set(-.06,s*.72,s*.5)}
  if(type==='cat'){e.position.copy(ho(s*.6,.76,-.02,-.028));m=mesh(flap('cat',.14,.074,.03,u=>Math.pow(u,.72)*(1-.12*u),mixC(c,dk,hell?.5:.25),mixC(rosa,li,.35)),fur);e.rotation.set(-.05,s*.3,-s*.3)}
  if(type==='rabbit'){e.position.copy(ho(s*.36,.93,-.08,-.03));m=mesh(flap('rab',.31,.05,.024,u=>Math.pow(Math.sin(PI*Math.min(1,u*.86+.02)),.5)*(1.08-.42*u),mixC(c,dk,.35),mixC(rosa,li,.3),1,-.035),fur);e.rotation.set(-.16,s*.25,-s*.16)}
  e.add(m);e.userData.r=[e.rotation.x,e.rotation.y,e.rotation.z];head.add(e);ears.push(e)}
 // Beine mit Pfoten
 const legs=[];for(let i=0;i<4;i++){const s=i%2?1:-1,hi=i>1,p=new THREE.Group(),L=q.leg,lg=type==='rabbit'&&hi?1.75:1;p.position.set(s*q.lx,L+.005,hi?-q.lz:q.lz);
  p.add(mesh(geo('petL'+K+hi,()=>surf(12,18,(u,v,o,k,w)=>{const a=v*TAU,r=lerp(hi?.08:.064,.036,smooth3(.1,.72,u))*Math.sqrt(1-Math.pow(1-Math.min(1,u*2.9),2)+.0005);o.set(Math.sin(a)*r*.86,.085-(L+.06)*u,Math.cos(a)*r*(hi?1.18:1.05)-(hi?.02*Math.sin(PI*u):0));k.copy(cB).lerp(cL,smooth3(.52,.72,u)*(hell?.6:1)).multiplyScalar(fell(o.x*9,u*3,o.z*9));w[0]=v*.4;w[1]=u*.4})),fur));
  p.add(mesh(geo('petF'+K+hi,()=>blobGeo({r:[.046,.034,.056*lg],b:[[0,-.2,1,.008,.7]]},14,20,(x,y,z,k)=>k.copy(cB).lerp(cL,hell?.6:1).multiplyScalar(.96))),fur,0,-L+.03,.018*lg));
  for(const t of[-1,0,1]){const z=mesh(sph(.0185,10,8),T(hell?mixC(c,li,.6):li,'fur',{roughness:.9}),t*.025,-L+.024,(.018+.058)*lg-Math.abs(t)*.009);z.scale.set(1,1.05,1.1);p.add(z);const kr=mesh(sph(.006,7,5),M('#6b5448',{roughness:.4}),t*.026,-L+.017,(.018+.058)*lg-Math.abs(t)*.009+.019,false);kr.scale.set(.8,.8,1.5);p.add(kr)}
  bake(p);b.add(p);legs.push(p)}
 // Schwanz
 const tail=new THREE.Group(),TL=type==='dog'?.24:.34;tail.position.set(0,q.by+(type==='rabbit'?.02:.075),-q.b.r[2]+(type==='rabbit'?-.03:.015));
 if(type==='rabbit')tail.add(mesh(geo('petT'+K,()=>blobGeo({r:[.068,.066,.062],b:[]},16,20,(x,y,z,k)=>k.copy(cL).multiplyScalar(.9+.1*Math.sin(x*14)*Math.sin(y*15+z*9)))),fur));
 else{const pts=type==='dog'?[V3(0,-.03,.03),V3(0,.05,-.05),V3(0,.15,-.075),V3(0,.225,-.03),V3(0,.235,.03),V3(0,.2,.055)]:[V3(0,-.03,.04),V3(0,-.03,-.06),V3(0,.03,-.14),V3(0,.14,-.165),V3(0,.25,-.13),V3(0,.32,-.13)];
  const m=mesh(strand('petT'+type,pts,type==='dog'?u=>.012+.05*Math.pow(Math.sin(PI*Math.min(1,.1+u*.87)),.8):u=>.029*Math.pow(Math.min(1,(1-u)*9+.02),.5)*(1-.12*u),{n:26,seg:16,rid:type==='dog'?6:2}),fur);
  const G2=geo('petTg'+K,()=>{const G=m.geometry.clone(),k=G.attributes.color,x=new THREE.Color(),nn=17;for(let i=0;i<k.count;i++){const u=Math.floor(i/nn)/26,d=k.getX(i)*.3+.7;x.copy(cB);if(type==='dog')x.lerp(cL,smooth3(.55,.8,u));else x.lerp(cD,Math.max(smooth3(.86,.9,u),u>.15&&Math.sin(u*34)>.35?.85:0));k.setXYZ(i,x.r*d,x.g*d,x.b*d);G.attributes.uv.setXY(i,G.attributes.uv.getX(i)*.4,u*.55)}return G});m.geometry=G2;tail.add(m)}
 bake(tail);b.add(tail);
 // Halstuch, Glöckchen oder Schleife
 const hx=q.hd[1]-q.h.r[1]*.86,hz=q.hd[2]-.045,cs=Math.cos(PI/2+.5),sn=Math.sin(PI/2+.5),iB=V3(0,0,0),drin=(x,y,z)=>Math.hypot(x,y-q.by,z)<blobAt(q.b,x,y-q.by,z,iB).length();
 // Halsband: läuft in einer schrägen Ebene genau auf der Oberfläche um den Hals
 const bund=(a,e=0)=>{const x=Math.cos(a),y=Math.sin(a)*cs,z=Math.sin(a)*sn;let r=.2;while(r>.03&&!drin(x*r,hx+y*r,hz+z*r))r-=.003;r+=e;return V3(x*r,hx+y*r,hz+z*r)},hals=(d,cc,f=1.7)=>rumpf.add(mesh(geo('petHals'+type,()=>{const pt=[];for(let i=0;i<24;i++)pt.push(bund(i/24*TAU,d*.35));const cu=new THREE.CatmullRomCurve3(pt,true);return surf(72,12,(u,v,o,k)=>{const p=cu.getPoint(u%1),m=p.clone().sub(V3(0,hx,hz)).normalize(),h=V3(0,sn,-cs).multiplyScalar(-1),a=v*TAU;o.copy(p).addScaledVector(m,Math.cos(a)*d).addScaledVector(h,Math.sin(a)*d*f);const s=.86+.14*Math.cos(a);k.setRGB(s,s,s)})}),fabric(cc,'weave')));
 if(type==='dog'){const stoff=fabric('#d9573a','weave');hals(.012,'#d9573a',1.5);
  // Latz: beginnt genau im Bund und liegt vorn auf der Brust auf
  rumpf.add(mesh(geo('petTuch',()=>{const brust=(x,y)=>{for(let z=.4;z>0;z-=.003)if(drin(x,y,z))return z;return 0};return surf(18,30,(u,v,o,k,w)=>{const s=(v-.5)*2,a=PI/2-s*1.12;o.copy(bund(a,.007));const tx=o.x,ty=o.y,tz=o.z,tief=.15*(1-Math.pow(Math.abs(s),1.5));o.x=tx*(1-.16*u*(1-Math.abs(s)));o.y=ty-tief*u;const zf=brust(o.x,o.y)+.013+.006*Math.sin(s*9)*u;o.z=lerp(tz,zf,smooth3(0,.12,u)*(1-Math.pow(Math.abs(s),6)));const rand=tief*(1-u)<.016&&u>.3?1.55:1,pk=Math.pow(Math.sin(o.x*95),2)*Math.pow(Math.sin(o.y*95),2)>.62?1.5:1,d=Math.max(rand,pk)*(.86+.14*Math.min(1,u*3));k.setRGB(d,d,d);w[0]=v*.8;w[1]=u*.5})}),stoff));
  // Knoten im Nacken
  const kn=bund(-PI/2,.012),m=mesh(sph(.027,12,10),stoff,kn.x,kn.y+.008,kn.z-.014);m.scale.set(1.1,.85,.8);rumpf.add(m);for(const s of[-1,1]){const z=mesh(flap('zipfel',.085,.03,.009,u=>.35+.65*Math.sin(u*2.3),'#ffffff','#ffffff',-1),stoff,kn.x+s*.008,kn.y+.006,kn.z-.02);z.rotation.set(.75,0,s*.75);rumpf.add(z)}}
 if(type==='cat'){hals(.0075,'#2f8f86');const kb=bund(PI/2,.02),y=kb.y-.02,z=kb.z;rumpf.add(mesh(sph(.026,16,12),M('#e8b04a',{roughness:.35}),0,y,z));const r=mesh(tor(.0262,.003,TAU,6,20),M('#a87420',{roughness:.4}),0,y,z);r.rotation.x=PI/2;rumpf.add(r);rumpf.add(mesh(sph(.006,8,6),M('#4a2c12'),0,y-.014,z+.0225))}
 if(type==='rabbit'){hals(.0075,'#f0b63a');const kb=bund(PI/2,.018),y=kb.y,z=kb.z;for(const s of[-1,1]){const m=mesh(sph(.04,14,10),fabric('#f0b63a','weave'),s*.038,y,z);m.scale.set(1,.66,.42);m.rotation.z=s*.28;rumpf.add(m)}rumpf.add(mesh(sph(.017,12,10),fabric('#d9942a','weave'),0,y,z+.008))}
 bake(rumpf);
 const rig=type==='rabbit'?null:rigParts(tail,(x,y,z)=>clamp(Math.hypot(Math.max(0,y),z)/TL,0,1));
 g.userData={b,legs,tail,head,type,ears,eyes,rig,q,k:{},ph:rnd()*9,bl:1+rnd()*3};g.scale.setScalar(1.12);return g}
// Kauz, die Eule, die neben Holm herfliegt
function buildOwlPet(){const q=PSH.owl,g=new THREE.Group(),b=new THREE.Group(),s0=new THREE.Group(),fur=T('#ffffff','fur',{roughness:.9}),br=C('#96683f'),dk=C('#5f3f28'),lt=C('#f6e4c2');g.add(b);b.add(s0);
 s0.add(mesh(geo('eulB',()=>blobGeo({r:[.46,.56,.42],b:[[0,-.1,1,.07,.7]]},36,40,(x,y,z,k)=>{const w=smooth3(.35,.6,z)*smooth3(.75,.45,Math.abs(x)*1.1),f=Math.sin((y*13)+Math.abs(Math.sin(x*11))*1.6);k.copy(br).lerp(dk,.4*smooth3(.2,.7,Math.sin(y*19+Math.abs(Math.sin(x*9+z*5))*2)));k.lerp(lt,w);if(w>.3)k.lerp(br,smooth3(.72,.9,f)*.75*w)})),fur,0,.56,0));
 const head=new THREE.Group(),hs=new THREE.Group();head.position.set(0,1.12,.02);b.add(head);head.add(hs);
 hs.add(mesh(geo('eulH',()=>blobGeo(q.h,40,48,(x,y,z,k)=>{const e=[Math.abs(x)-.4,y-.02],r=Math.hypot(e[0],e[1]*.95),w=z>0?smooth3(.52,.44,r):0;k.copy(br).lerp(dk,.45*smooth3(.3,.8,Math.sin(y*20+Math.abs(x)*9)*.5+.5));k.lerp(dk,z>0?smooth3(.58,.5,r):0).lerp(lt,w);if(w>.5){const q=.92+.08*Math.sin(Math.atan2(e[1],e[0])*22);k.multiplyScalar(q)}})),fur));
 for(const s of[-1,1]){const t=mesh(flap('eul',.3,.12,.06,u=>Math.pow(u,.7),'#5f3f28','#c79a68'),fur,s*.36,.3,.02);t.rotation.set(-.1,s*.3,-s*.55);hs.add(t);const p=dirAt([.42,.52,.75],s,0,0),br2=mesh(sph(.1,12,8),T('#5f3f28','fur'),...blobAt(q.h,p.x,p.y,p.z,V3(0,0,0),.0).toArray());br2.scale.set(1.35,.28,.3);br2.rotation.z=s*.35;hs.add(br2)}
 const bk=mesh(geo('eulS',()=>surf(12,16,(u,v,o,k)=>{const a=v*TAU,r=.075*Math.sqrt(1-Math.pow(1-u,2))*(u<1?1:1),y=-.17+.2*(u);o.set(Math.sin(a)*r,-y-.06,Math.cos(a)*r*.8-.05*Math.pow(1-u,1.6)+.02);k.setRGB(1,1,1)})),M('#f0a03a',{roughness:.4,side:THREE.DoubleSide}),0,-.1,.5);bk.rotation.z=PI;hs.add(bk);bake(hs);const eyes=petEyes('owl',head,q);
 const sc=mesh(tor(.36,.075,TAU,14,36),fabric('#2f8f86','knit'),0,.86,.03);sc.rotation.x=PI/2+.1;s0.add(sc);const zi=mesh(rbox(.17,.36,.07,.03),fabric('#2f8f86','knit'),.17,.66,.42);zi.rotation.set(-.12,0,.12);s0.add(zi);const st=mesh(rbox(.18,.05,.075,.02),fabric('#f3dfba','knit'),.186,.54,.434);st.rotation.set(-.12,0,.12);s0.add(st);
 const sw=mesh(flap('eulT',.42,.2,.05,u=>.55+.45*Math.sin(u*2.2),'#5f3f28','#5f3f28',-1),fur,0,.36,-.3);sw.rotation.x=.55;s0.add(sw);bake(s0);
 const arms=[],legs=[];for(const s of[-1,1]){const w=new THREE.Group();w.position.set(s*.43,.84,-.02);const m=mesh(geo('eulW',()=>{const G=flap('eulF',.68,.24,.07,u=>Math.pow(Math.sin(PI*Math.min(1,.2+u*.78)),.7),'#7d5534','#7d5534',-1).clone(),k=G.attributes.color,p=G.attributes.position,x=new THREE.Color();for(let i=0;i<k.count;i++){const y=p.getY(i),X=p.getX(i);x.copy(C('#7d5534')).lerp(dk,.8*smooth3(.45,.8,Math.sin(y*32+Math.cos(X*42)*1.4)*.5+.5)).lerp(lt,.35*smooth3(.9,.98,Math.sin(y*32+Math.cos(X*42)*1.4+1)*.5+.5));k.setXYZ(i,x.r,x.g,x.b)}return G}),T('#ffffff','fur',{roughness:.9,side:THREE.DoubleSide}));m.rotation.set(.1,s*PI/2,0);w.add(m);b.add(w);arms.push(w);
  const f=new THREE.Group();f.position.set(s*.17,.05,.16);for(const t of[-1,0,1]){const z=mesh(sph(.05,10,8),M('#f0a03a',{roughness:.5}),t*.07,0,.05-Math.abs(t)*.02);z.scale.set(.8,.7,1.7);z.rotation.y=t*.3;f.add(z)}bake(f);b.add(f);legs.push(f)}
 g.userData={b,arms,legs,head,eyes,owl:1,bl:2.3};g.scale.setScalar(.3);return g}
// Flug: bleibt seitlich auf Schulterhöhe, weicht Zelt, Pfosten und Figuren aus, legt sich in die Kurve
function flyOwl(o,n,t,dt){const u=o.userData,cs=Math.cos(n.rot),sn=Math.sin(n.rot),sw=.12*Math.sin(t*.7),lx=-(1+sw),lz=.12+.16*Math.sin(t*.53);let x=n.x+lx*cs+lz*sn,z=n.z-lx*sn+lz*cs;
 const weg=(a,b,r)=>{const dx=x-a,dz=z-b,d=Math.hypot(dx,dz)||.01;if(d<r){x=a+dx/d*r;z=b+dz/d*r}};
 if(u.fx===undefined){u.fx=x;u.fz=z;u.fy=gY(n.x,n.z)+1;u.fr=n.rot;u.vx=u.vz=0}
 const e=1-Math.exp(-dt*3.2),ox=u.fx,oz=u.fz;x=lerp(ox,x,e);z=lerp(oz,z,e);{const f=P.in?null:feld();if(f)for(let i=0;i<4;i++){const q=.42-Math.min(f.lo(x,z),f.hi(x,z));if(q<=0)break;const F=(a,b)=>Math.min(f.lo(a,b),f.hi(a,b)),gx=F(x+.06,z)-F(x-.06,z),gz=F(x,z+.06)-F(x,z-.06),g=Math.hypot(gx,gz);if(g<1e-4)break;x+=gx/g*q;z+=gz/g*q}}for(let i=0;i<2;i++){for(const c of col)weg(c.x,c.z,c.r+.5);weg(n.x,n.z,.85);if(!P.in)weg(P.x,P.z,.8)}
 u.fx=x;u.fz=z;if(dt>0){const k=1-Math.exp(-dt*6);u.vx=lerp(u.vx,clamp((x-ox)/dt,-4,4),k);u.vz=lerp(u.vz,clamp((z-oz)/dt,-4,4),k)}
 const v=Math.hypot(u.vx,u.vz),m=clamp(v/1.2,0,1);let dr=(v>.35?Math.atan2(u.vx,u.vz):n.rot)-u.fr;dr=Math.atan2(Math.sin(dr),Math.cos(dr));u.fr+=dr*(1-Math.exp(-dt*4));
 u.fp=((u.fp||0)+dt*lerp(10,12.5,m))%TAU;const s=Math.sin(u.fp);u.fy=lerp(u.fy,gY(n.x,n.z)+.98+.07*Math.sin(t*1.3),1-Math.exp(-dt*3));
 o.position.set(x,u.fy-.025*Math.cos(u.fp),z);o.rotation.y=u.fr;animOwl(o,t);
 u.b.rotation.x=lerp(.14,.42,m);u.b.rotation.z=clamp(-dr,-.5,.5)*.6;u.head.rotation.x=-u.b.rotation.x*.8;u.head.rotation.y*=.6;
 u.arms.forEach((a,i)=>{a.scale.set(1,1.5-.12*Math.max(0,-s),1.7);a.rotation.z=(i?1:-1)*(1.5+.72*s);a.rotation.x=.12*Math.cos(u.fp)});u.legs.forEach(l=>{l.position.y=.1;l.rotation.x=.75})}
function animOwl(o,t){const u=o.userData,n=Math.floor(t/2.7),r=Math.sin(n*12.9)*43758.5453,f=r-Math.floor(r);u.hy=lerp(u.hy||0,(f-.5)*2.2,.06);u.head.rotation.y=u.hy;u.head.rotation.z=Math.sin(t*.6)*.1+(f>.75?.28:0)*Math.min(1,(t/2.7-n)*4);u.b.scale.y=1+.012*Math.sin(t*2.1);
 u.arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*(.05+.03*Math.sin(t*2.1)+(f<.14?.5*Math.abs(Math.sin(t*11)):0)));const z=(t+1)%3.7<.14;u.eyes[0].visible=!z;u.eyes[1].visible=z}
// Bewegung: Traben oder Hoppeln, Hinsetzen, Umschauen und das Streicheln (st = 0 bis 1)
function animPet(c,t,mv,sit,st=0,dt=.016){const u=c.userData,k=u.k,ty=u.type,rab=ty==='rabbit',ea=(n,v,s=8)=>k[n]=lerp(k[n]===undefined?v:k[n],v,1-Math.exp(-dt*s));
 const A=ea('a',mv?1:0),Z=ea('z',sit&&!mv?1:0,5),G=ea('g',st>0?1:0,6);const y=c.rotation.y;let V=0,w=0;if(u.px!==undefined&&dt>0){V=Math.hypot(c.position.x-u.px,c.position.z-u.pz)/dt;if(V>12)V=0;w=clamp(Math.atan2(Math.sin(y-u.py),Math.cos(y-u.py))/dt,-9,9)}u.px=c.position.x;u.pz=c.position.z;u.py=y;
 const v=ea('v',mv?Math.max(V,.6):0,7),W=ea('w',w,7),Tu=(1-A)*(1-Z)*clamp((Math.abs(W)-.3)*.6,0,1),schr=clamp(.34+v*.1,.36,.78),trab=smooth3(1.2,2.8,v);
 u.ph+=dt*(rab?clamp(6+v*1.3,6.5,13)*Math.max(A,Tu):clamp(5+v*2.4,6,18)*A+8*Tu);const f=u.ph,b=u.b,q=u.q;
 const hop=rab?Math.max(0,Math.sin(f)):.5-.5*Math.cos(2*f+.5),br=Math.sin(t*2.6+u.bl);
 u.legs.forEach((l,i)=>{const hi=i>1,di=(i%2?PI:0)+(hi?lerp(PI*.5,PI,trab):0),p=f+di;const lauf=rab?(hi?-.9:.75)*Math.cos(f-(hi?0:.35))*lerp(.7,1,trab):Math.sin(p-.22*Math.sin(p))*schr;l.position.y=(l.userData.y0===undefined?l.userData.y0=l.position.y:l.userData.y0)+(rab?0:(A*.035+Tu*.03)*Math.max(0,-Math.cos(p)));l.rotation.x=lauf*Math.max(A,Tu*.3)+Z*(hi?-1.02:.5)+(ty==='dog'&&!hi&&i===1?-.9*G*Z*Math.max(0,Math.sin(t*2.2)):0);l.rotation.z=(hi?(i%2?1:-1)*.22*Z:0)});
 b.position.y=A*hop*(rab?lerp(.08,.14,trab):lerp(.014,.036,trab))+Tu*hop*(rab?.05:.008)-Z*(rab?.012:.05)+G*(ty==='dog'?.012*Math.abs(Math.sin(t*9)):0);b.rotation.x=-Z*.5+A*(rab?-.24*Math.cos(f-.2):lerp(.018,.045,trab)*Math.sin(2*f+.4));
 b.rotation.z=G*(ty==='cat'?.1*Math.sin(t*2.6):ty==='dog'?.05*Math.sin(t*16):.02*Math.sin(t*30))+A*(rab?0:.035*(1-trab*.5)*Math.cos(f))-clamp(W*v*.012,-.16,.16);b.rotation.y=A*(rab?0:lerp(.1,.06,trab)*Math.sin(f))-clamp(W*.03,-.15,.15)+G*(ty==='dog'?.09*Math.sin(t*16):0);b.scale.set(1+.012*br,1+.008*br,1);
 // Kopf: schaut umher, schmiegt sich beim Streicheln an die Hand
 const n=Math.floor((t+u.bl)/2.9),h=s=>{const v=Math.sin(n*s+u.bl*7)*43758.5453;return v-Math.floor(v)};const ly=ea('ly',mv||st>0?0:(h(12.9)-.5)*(h(5.1)>.4?1.3:.2),4)+clamp(W*.09,-.45,.45),lz=ea('lz',mv||st>0?0:h(8.3)>.72?.3*(h(3.3)>.5?1:-1):0,4);
 u.head.rotation.set(Z*.46-b.rotation.x*(rab?.55:.7)*A+A*lerp(.07,.04,trab)*Math.sin(2*f+1.3)-G*.26+G*.09*Math.sin(t*5.2),ly,lz+G*(.2*Math.sin(t*2.6)));u.head.position.y=q.hd[1]+G*.012*Math.sin(t*5.2);
 u.ears.forEach((e,i)=>{const s=i?1:-1,r=e.userData.r,zu=h(21.7)>.6&&i===(h(9.1)>.5?1:0)?Math.max(0,Math.sin((t+u.bl)*22))*Math.max(0,1-((t+u.bl)%2.9)*3):0;
  if(ty==='dog'){e.rotation.z=r[2]+s*(A*.34*hop+G*.12+.03*br);e.rotation.x=r[0]+A*.2*Math.cos(2*f)+G*.12}
  else if(ty==='cat'){e.rotation.z=r[2]-s*(G*.38+zu*.25);e.rotation.x=r[0]-A*.12-G*.2}
  else{e.rotation.x=r[0]-A*(.5+.32*Math.cos(f))-G*.95+.04*br;e.rotation.z=r[2]-s*(G*.16+zu*.3+Z*.05)}});
 if(rab){u.tail.rotation.z=Math.sin(t*(G>.3?22:5))*.08;u.tail.rotation.y=Math.sin(t*(G>.3?22:3))*.18}
 const wf=ty==='dog'?(A>.4||G>.3?15:7):(G>.3?3.4:2),wa=ty==='dog'?.085+.05*Math.max(A,G):.075+.03*G;ea('wa',wa,4);u.wp=(u.wp||0)+dt*wf;
 if(u.rig)for(const {p,ix,w,bp} of u.rig){const P=p.array;for(let j=0;j<ix.length;j++){const i=ix[j]*3,v=w[j],s=Math.sin(u.wp-v*(ty==='dog'?.9:2.3));P[i]=bp[i]+s*v*(ty==='dog'?1:v)*k.wa*1.25;P[i+1]=bp[i+1]-(ty==='cat'?.02*v*(1+Math.cos(u.wp*2-v*3)):.012*v*(1-Math.cos(u.wp*2)))}p.needsUpdate=true}
 const zu=G>.45||(t+u.bl)%(3.1+u.bl*.4)<.13;if(u.eyes[1].visible!==zu){u.eyes[0].visible=!zu;u.eyes[1].visible=zu}}
function refreshPets(){if(W.pets)for(const p of W.pets){dyn.remove(p.ch);freeBaked(p.ch)}W.pets=[];
 const add=(owner,def)=>{if(!def||!PETS[def.type])return;const ch=fuss(Object.assign(buildPet(def.type,def.c||PETS[def.type].cols[0]),{fein:true}),.3,.42);dyn.add(ch);const o=owner==='player'?P:W.npcs[owner];let x=(o?o.x:0)+.7,z=(o?o.z:0)+.7;if(o&&Math.abs(gY(x,z)-gY(o.x,o.z))>.3){x=o.x-.7;z=o.z}W.pets.push({owner,ch,x,z,rot:0,t:rnd()*9,def,name:def.n||PETS[def.type].def})};
 if(S.pet)add('player',S.pet);for(const k in W.npcs){const d=NPCDEF[k];if(d.pet&&d.pet.type!=='owl')add(k,d.pet)}}
function updPets(dt){if(!W.pets)return;for(const p of W.pets){p.t+=dt;const o=p.owner==='player'?P:W.npcs[p.owner];if(!o)continue;let mv=false;
 if(p.def.sit&&p.owner==='kiki'){p.x=POS.shop[0]+.85;p.z=POS.shop[1]+.5;p.ch.position.set(p.x,hAt(p.x,p.z)+1.07,p.z);p.ch.rotation.y=.3;animPet(p.ch,p.t,false,true,0,dt);continue}
 if(p.pet>0){p.pet-=dt;const a=Math.atan2(P.x-p.x,P.z-p.z),wx=P.x+Math.sin(P.rot)*.74-Math.cos(P.rot)*.16,wz=P.z+Math.cos(P.rot)*.74+Math.sin(P.rot)*.16,e=1-Math.exp(-dt*7);let dr=a-p.rot;dr=Math.atan2(Math.sin(dr),Math.cos(dr));p.rot+=dr*e;if(P.in||walkE(wx,wz)>.05||onBridge(wx,wz)){p.x=lerp(p.x,wx,e);p.z=lerp(p.z,wz,e)}
  p.hz=(p.hz||0)-dt;if(p.hz<=0&&p.pet>.5){p.hz=.34;const y=P.in?0:gY(p.x,p.z);spark(p.x+(rnd()-.5)*.5,y+.85,p.z+(rnd()-.5)*.3,'herz',{vx:(rnd()-.5)*.35,vy:.75+rnd()*.35,g:-.15,drag:.5,life:1.4,s:.26})}
  p.ch.position.set(p.x,(P.in?0:gY(p.x,p.z))+teppY(p.x,p.z,P.in),p.z);p.ch.rotation.y=p.rot;animPet(p.ch,p.t,false,true,p.pet>.35?1:0,dt);continue}
 const inside=P.in&&(p.owner==='player'||!!o.drin);const orot=o.rot||0;let tx=o.x-Math.sin(orot)*1.1+Math.cos(orot)*.55,tz=o.z-Math.cos(orot)*1.1-Math.sin(orot)*.55;
 const N=(inside===P.in)&&netz(1),da=(x,z)=>begeh(N,...zelle(N,x,z));if(N)for(let i=0;i<4&&!da(tx,tz);i++){const a=orot+[1.57,-1.57,.5,0][i];tx=o.x+Math.sin(a)*.8;tz=o.z+Math.cos(a)*.8}
 let dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);
 if(d>14||!N||(inside!==(p.x>RX-50))){const q=N&&freiBei(N,tx,tz);[p.x,p.z]=q?mitte(N,...q):[tx,tz];p.weg=null}
 else if(d>(p.lauf?.4:.65)){p.lauf=1;const sp=Math.min(d*2.4,6.8);let w=null;if(da(p.x,p.z)&&da(tx,tz)&&sicht(N,p.x,p.z,tx,tz)){w=[tx,tz];p.weg=null}else{p.wt=(p.wt||0)-dt;if(!p.weg&&p.wt<=0||p.weg&&p.wt<-.5){p.weg=wegSuche(N,p.x,p.z,tx,tz);p.wi=0;p.wt=p.weg?.3:1}if(p.weg){while(p.wi<p.weg.length&&Math.hypot(p.weg[p.wi][0]-p.x,p.weg[p.wi][1]-p.z)<.12)p.wi++;w=p.weg[p.wi]||null}}
  if(w){dx=w[0]-p.x;dz=w[1]-p.z;d=Math.hypot(dx,dz);const q=Math.min(d,Math.max(sp,1.5)*dt);if(d>1e-3){p.x+=dx/d*q;p.z+=dz/d*q;let r=Math.atan2(dx,dz)-p.rot;p.rot+=Math.atan2(Math.sin(r),Math.cos(r))*Math.min(1,dt*12);mv=true}}else p.lauf=0}
 else{p.lauf=0;p.weg=null;const a=Math.atan2(o.x-p.x,o.z-p.z);let dr=a-p.rot;dr=Math.atan2(Math.sin(dr),Math.cos(dr));p.rot+=dr*Math.min(1,dt*3)}
 if(!inside){const a=p.x-BRUNNEN.x,b=p.z-BRUNNEN.z,q=Math.hypot(a,b)||.01,m=BRUNNEN.r+.34;if(q<m){p.x=BRUNNEN.x+a/q*m;p.z=BRUNNEN.z+b/q*m}}// ums Becken herum
 p.ch.position.set(p.x,(inside?0:gY(p.x,p.z))+teppY(p.x,p.z,inside),p.z);p.ch.rotation.y=p.rot;animPet(p.ch,p.t,mv,!mv&&p.t%9<5,0,dt)}}
function refreshNPCs(){kinderDef();const want=['holm'];if(S.built.shop)want.push('kiki','alma');coleStart();if(S.cole===5)want.push('cole');NPCDEF.cole.home=S.cole===5?[23.1,2.2]:[14.5,-2.9];want.push(...S.villagers,...S.kinder.map((_,i)=>'kind'+i));
 for(const k in W.npcs)if(!want.includes(k)){dyn.remove(W.npcs[k].ch);delete W.npcs[k]}
 for(const k of want){if(W.npcs[k])continue;const d=NPCDEF[k];const ch=fuss(buildChar(d.L,d.O),d.kind?.33:.52);if(d.pet&&d.pet.type==='owl'){const ow=buildOwlPet();ow.scale.setScalar(.25);dyn.add(ow);ch.userData.owl=ow}
  const home=d.fixed||(d.home||[POS[k][0],POS[k][1]+3.2]);const n={id:k,ch,x:home[0],z:home[1],rot:d.fixed?0:0,home,tx:home[0],tz:home[1],wait:1+rnd()*3,t:rnd()*9};dyn.add(ch);W.npcs[k]=n}heimNeu();refreshPets();fundNeu()}
// ---------- platzierte Möbel ----------
function cellsFor(cx,cz,fp,r){const w=r%2?fp[1]:fp[0],d=r%2?fp[0]:fp[1],c=[];for(let i=0;i<w;i++)for(let j=0;j<d;j++)c.push([cx+i,cz+j]);return{c,w,d}}
// Möbel an die Wand rücken: Steht ein Stück mit dem Rücken zur Wand oder wurde es direkt davor abgelegt (o.wd), schließt es bündig ab, ohne in Fensterbänke oder Balken zu ragen
let WANDT=null;function wandTiefe(){if(RAKT.T)return RAKT.T;WANDT=[];for(const q of ROOMW){const a=q.g.scale.y,T=new Float32Array(80*36).fill(.21),o=new THREE.Group();q.g.scale.y=1;q.g.parent.updateMatrixWorld(true);o.applyMatrix4(q.g.matrixWorld);o.updateMatrixWorld(true);punkte(q.g,o,(x,y,z)=>{const i=Math.floor((x+4)*10),j=Math.floor(y*20);if(i>=0&&i<80&&j<36&&z>T[j*80+i])T[j*80+i]=z});q.g.scale.y=a;q.g.updateMatrixWorld(true);WANDT.push({nx:q.nx,nz:q.nz,T,ry:q.g.rotation.y})}return RAKT.T=WANDT}
const RUECKEN={bed:1,sofa:1,shelf:1,radio:1,aquarium:1,dresser:1,bench:1,chair:1};
function anDieWand(o,cx,cz,w,d){const F=form(o.id),wd=o.wd||[0,0],bx=[0,1,0,-1][o.r&3],bz=[-1,0,1,0][o.r&3],fl=FURN[o.id].flat;let sx=0,sz=0;if(fl)return[0,0];
 for(const q of wandTiefe()){const x=q.nx,kante=x?(x>0?o.x+w-1===3:o.x===-3):(q.nz>0?o.z+d-1===3:o.z===-3);if(!kante||!((x?wd[0]===x:wd[1]===q.nz)||RUECKEN[o.id]&&bx===x&&bz===q.nz))continue;
  const c=Math.cos(q.ry),s=Math.sin(q.ry);let frei=9;for(const [a,y,b] of F){const [u,v]=drehR(o.r,a,b),X=cx+u,Z=cz+v,l=X*c-Z*s,t=x?3.95-X*x:3.95-Z*q.nz,i=Math.floor((l+4)*10),j=Math.floor(y*20);for(let k=-1;k<=1;k++)for(let m=-1;m<=1;m++){const e=i+k,f=j+m;if(e>=0&&e<80&&f>=0&&f<36)frei=Math.min(frei,t-q.T[f*80+e])}}
  frei=clamp(frei-.035,0,.9);if(x)sx=x*frei;else sz=q.nz*frei}return[sx,sz]}
function refreshPlaced(nurIn){for(const p of W.placed)if(!nurIn||p.where==='in'){dyn.remove(p.m);freeBaked(p.m)}W.placed=nurIn?W.placed.filter(p=>p.where!=='in'):[];nightGlowsClean();
 const addOne=(o,where)=>{const f=FURN[o.id];if(!f)return;const {w,d}=cellsFor(o.x,o.z,f.fp,o.r);const m=mkFurn(o.id);let cx=o.x+(w-1)/2,cz=o.z+(d-1)/2;if(where==='in'){const [a,b]=anDieWand(o,cx,cz,w,d);cx+=a;cz+=b}
  const wx=where==='in'?RX+cx:cx,wz=where==='in'?RZ+cz:cz;m.position.set(wx,where==='in'?0:hAt(wx,wz),wz);m.rotation.y=-o.r*PI/2;dyn.add(m);W.placed.push({o,m,where,x:wx,z:wz,w,d})};
 if(!nurIn)S.outdoor.forEach(o=>addOne(o,'out'));raum().items.forEach(o=>addOne(o,'in'));teppiche()}
// Teppiche: draußen der Neigung der Wiese folgen, darunter wächst nichts durch, und wer darauf steht, steht obenauf
let TEPP=[],teppK='';
function teppLegen(p){const {m,x,z}=p,h=hAt(x,z),a=(hAt(x+1,z)-hAt(x-1,z))/2,b=(hAt(x,z+1)-hAt(x,z-1))/2;let u=0;for(let i=0;i<24;i++)for(const q of[.35,.7,1.03]){const X=Math.cos(i*TAU/24)*q,Z=Math.sin(i*TAU/24)*q;u=Math.max(u,hAt(x+X,z+Z)-h-a*X-b*Z)}
 p.u=h+u+.015;p.a=a;p.b=b;m.position.y=p.u;m.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),V3(-a,1,-b).normalize()))}
function teppiche(){TEPP=W.placed.filter(p=>FURN[p.o.id].flat);const L=TEPP.filter(p=>p.where==='out'),k=L.map(p=>p.x+','+p.z).join(';');for(const p of L)teppLegen(p);if(k===teppK)return;teppK=k;
 const M0=new THREE.Matrix4(),v=V3(),nix=new THREE.Matrix4().makeScale(0,0,0);for(const q of GEG){const alt=q.userData.weg,weg=[];if(alt)for(const [i,m] of alt)q.setMatrixAt(i,m);
  if(L.length)for(let i=0;i<q.count;i++){q.getMatrixAt(i,M0);v.setFromMatrixPosition(M0);const R=q.material===grassMat?1.25:1;if(L.some(p=>Math.abs(p.x-v.x)<R&&Math.hypot(p.x-v.x,p.z-v.z)<R)&&v.y<hAt(v.x,v.z)+.3)weg.push([i,M0.clone()])}
  for(const [i] of weg)q.setMatrixAt(i,nix);if(alt||weg.length)q.instanceMatrix.needsUpdate=true;q.userData.weg=weg.length?weg:null}respawn()}
const aufTepp=(x,z,m)=>TEPP.some(p=>p.where==='out'&&Math.hypot(p.x-x,p.z-z)<m);
// Wie weit eine Figur angehoben wird, wenn sie auf einem Teppich steht
function teppY(x,z,drin){for(const p of TEPP){if((p.where==='in')!==!!drin)continue;const d=Math.hypot(p.x-x,p.z-z);if(d<1.08){const o=drin?0:p.u+p.a*(x-p.x)+p.b*(z-p.z)-gY(x,z);return Math.max(0,o+.036)*Math.min(1,(1.08-d)/.12)}}return 0}
function refreshDrin(){refreshPlaced(1);staticColPlaced(1)}
function nightGlowsClean(){for(let i=nightGlows.length-1;i>=0;i--){let p=nightGlows[i];let inScene=false;while(p){if(p===scene){inScene=true;break}p=p.parent}if(!inScene&&nightGlows[i].userData.keep!==1)nightGlows.splice(i,1)}}
// ---------- Innenraum ----------
const ROOMW=[];const room=new THREE.Group();room.position.set(RX,0,RZ);scene.add(room);
const roomFloorMat=new THREE.MeshStandardMaterial({roughness:.8}),roomWallMat=new THREE.MeshStandardMaterial({roughness:.9}),SCHWARZ=new THREE.MeshBasicMaterial({color:0,fog:false});
{const b=mesh(rbox(7.6,.3,7.6,.06),roomFloorMat,0,-.15,0,false);room.add(b);const vd=new THREE.Mesh(new THREE.BoxGeometry(60,40,60),new THREE.MeshBasicMaterial({color:0,side:THREE.BackSide,fog:false}));vd.position.y=10;room.add(vd)}
// Ausbauten in fester Reihenfolge: Jeder wird erst frei, wenn der vorige fertig ist
const RAEUME={l:{n:'Linker Raum',p:2500,wood:10,stone:5,nx:-1,nz:0,x:0,wall:1,floor:0,t:'Ein zweiter Raum direkt links neben deinem Wohnraum.'},r:{n:'Rechter Raum',p:4000,wood:15,stone:10,nx:1,nz:0,x:0,wall:2,floor:2,t:'Noch mehr Platz auf der rechten Seite.'},h:{n:'Hinterer Raum',p:6000,wood:20,stone:15,nx:0,nz:-1,x:0,wall:0,floor:3,t:'Ein ruhiger Raum hinter dem Wohnraum.'},og:{n:'Obergeschoss',p:10000,wood:30,stone:20,nx:0,nz:-1,x:-2,wall:4,floor:0,t:'Eine Treppe führt hinauf unter das Dach. Dein Haus wird auch außen höher.'},uk:{n:'Keller',p:8000,wood:20,stone:30,nx:0,nz:-1,x:2,wall:5,floor:3,t:'Eine Treppe führt hinab in einen gemütlichen Gewölbekeller.'}};
const RNAME=k=>k==='eg'?'Wohnraum':RAEUME[k].n;
let RAUM='eg',RAKT=null;const RBAU={};
const raum=()=>RAUM==='eg'?S.room:S.raeume[RAUM];
const alleRaeume=()=>[S.room,...Object.values(S.raeume)];
function tueren(k){const L=k==='eg'?[{to:'aus',art:'haus',nx:0,nz:1,x:0},...Object.keys(RAEUME).filter(q=>S.raeume[q]).map(q=>({to:q,art:q==='og'?'auf':q==='uk'?'ab':'tuer',nx:RAEUME[q].nx,nz:RAEUME[q].nz,x:RAEUME[q].x,label:q==='og'?'Nach oben':q==='uk'?'In den Keller':RAEUME[q].n}))]
 :k==='og'||k==='uk'?[{to:'eg',art:k==='og'?'ab':'auf',nx:0,nz:-1,x:RAEUME[k].x,label:k==='og'?'Nach unten':'Nach oben'}]:[{to:'eg',art:'tuer',nx:-RAEUME[k].nx,nz:-RAEUME[k].nz,x:0,label:'Zum Wohnraum'}];
 for(const d of L){d.cx=d.nx?d.nx*3:d.x;d.cz=d.nz?d.nz*3:0;d.wx=RX+(d.nx?d.nx*3.7:d.x);d.wz=RZ+(d.nz?d.nz*3.7:0)}return L}
function raumAuf(k){RAUM=k;const T=tueren(k),key=T.map(d=>d.to).join();let b=RBAU[k];if(!b||b.key!==key){if(b){room.remove(b.g);freeBaked(b.g)}b=RBAU[k]=raumBau(k,T);b.key=key}if(RAKT&&RAKT!==b)room.remove(RAKT.g);room.add(b.g);RAKT=b;ROOMW.length=0;ROOMW.push(...b.w);for(const q of ROOMW)q.on=undefined}
// Türöffnung mit kurzem Gang oder Treppe dahinter. Wandkoordinaten: +z zeigt in den Raum, l = Mitte der Öffnung
function durchgang(b,l,art){const d=M(DWOOD),w=M(WOOD),T=art==='tuer'?1.2:1.75,ab=art==='ab',u=ab?-1.5:0,pw=M('#e6c99c'),st=M('#b9824c'),ad=(g,m,x,y,z)=>{const q=mesh(g,m,l+x,y,z);b.add(q);return q};
 for(const s of[-1,1]){ad(rbox(.17,2.3,.42,.05),d,s*.73,1.15,.02);ad(rbox(.06,2.3-u,T,.01),pw,s*.7,(2.3+u)/2,-.15-T/2);ad(rbox(.08,2.5-u,T+.12,.005),SCHWARZ,s*.785,(2.34+u)/2,-.23-T/2)}
 ad(rbox(1.75,.2,.46,.06),d,0,2.29,.03);ad(rbox(1.5,.06,T,.01),d,0,2.28,-.15-T/2);ad(rbox(1.65,.08,T+.12,.005),SCHWARZ,0,2.355,-.23-T/2);ad(rbox(1.5,2.3-u,.05,.01),pw,0,(2.3+u)/2,-.15-T);ad(rbox(1.65,2.5-u,.08,.005),SCHWARZ,0,(2.34+u)/2,-.22-T);ad(rbox(1.46,.14,.46,.04),d,0,-.06,-.02);
 if(art==='tuer'){for(let i=0;i<5;i++)ad(rbox(.27,.06,T,.012),i%2?w:st,-.56+i*.28,-.03,-.15-T/2);const f=ad(rbox(.86,.03,T-.2,.01),fabric('#c8623c','weave'),0,.01,-.15-T/2);f.receiveShadow=true;for(const s of[-1,1])ad(rbox(.06,.034,T-.2,.01),fabric('#f3dfba','weave'),s*.34,.018,-.15-T/2);const p=ad(rbox(.5,.4,.03,.01),d,0,1.45,-.09-T);ad(rbox(.42,.32,.03,.008),M('#bfe0d0'),0,1.45,-.075-T);const h=flowerHead('#f58a7c',1);h.position.set(l,1.47,-.05-T);h.rotation.x=PI/2;b.add(h);ad(rbox(1.4,.1,.04,.01),w,0,.05,-.11-T)}
 else for(let i=0;i<7;i++){const z=-.28-i*.24,y=ab?-.02-(i+1)*.19:(i+1)*.19;ad(rbox(1.36,.05,.29,.015),st,0,y,z+.02);ad(rbox(1.34,.17,.03,.008),w,0,ab?y+.11:y-.1,ab?z+.13:z+.13);for(const s of[-1,1])ad(rbox(.05,.05,.27,.01),d,s*.655,y+.05,z+.02)}
 if(art!=='tuer'){const y0=ab?.75:1.02,k=ab?-1:1;for(const s of[-1,1]){stab(b,[l+s*.6,y0,-.2],[l+s*.6,y0+k*1.05,-1.55],.028,d,10);for(let i=0;i<4;i++){const z=-.28-i*.36,y=y0+k*(-.2-z)*.777*1;stab(b,[l+s*.6,y-.85,z],[l+s*.6,y,z],.014,w,8)}b.add(mesh(sph(.045,12,8),M('#e8b04a',{roughness:.35}),l+s*.6,y0+.03,-.19))}}}
// Fenster und Wandschmuck je Raum und Wand; was einer Tür im Weg wäre, entfällt
const RDEKO={eg:{n:['f'],w:['b'],o:['b'],s:[]},l:{n:['f'],w:['f'],o:['b'],s:['f']},r:{n:['f'],w:['b'],o:['f'],s:['f']},h:{n:['f'],w:['f'],o:['f'],s:['b']},og:{n:['f'],w:['f'],o:['f'],s:['f']},uk:{n:['k'],w:['r'],o:['r'],s:['k']}};
function raumBau(k,TL){const g=new THREE.Group(),W=[],holz=(z,f)=>{const q=new THREE.Group();f(q);z.add(bake(q))},uk=k==='uk',balken=uk?T_STEIN():M(DWOOD);
 for(const [nx,nz] of[[0,-1],[-1,0],[1,0],[0,1]]){const v=new THREE.Group();v.position.set(nx*3.95,0,nz*3.95);v.rotation.y=Math.atan2(-nx,-nz);g.add(v);W.push({g:v,nx,nz,k:1});
  const D=TL.filter(d=>d.nx===nx&&d.nz===nz).map(d=>({art:d.art,l:nz?-nz*d.x:0})).sort((a,b)=>a.l-b.l),frei=(x,m)=>!D.some(d=>Math.abs(d.l-x)<m),tuer=D.some(d=>d.art==='haus');
  const stueck=(a,b,f)=>{if(b-a>.05)f((a+b)/2,b-a)},teile=(R,h,f)=>{let a=-R;for(const d of D){stueck(a,d.l-h,f);a=d.l+h}stueck(a,R,f)};
  if(D.length){teile(3.8,.7,(x,w)=>v.add(mesh(rbox(+w.toFixed(2),3.2,.3,.006),roomWallMat,x,1.6,0)));for(const d of D)v.add(mesh(rbox(1.4,.98,.3,.006),roomWallMat,d.l,2.71,0))}else v.add(mesh(rbox(7.6,3.2,.3,.05),roomWallMat,0,1.6,0));
  holz(g,b=>{const q=new THREE.Group();q.position.copy(v.position);q.rotation.copy(v.rotation);b.add(q);teile(3.95,.76,(x,w)=>q.add(mesh(rbox(+w.toFixed(2),.16,.36,.04),uk?T('#b39a7c','rock'):M(WOOD),x,.08,.03)));for(const d of D)if(d.art!=='haus')q.add(mesh(rbox(1.54,.1,.36,.03),uk?T('#b39a7c','rock'):M(WOOD),d.l,-.035,.03))});
  holz(v,b=>{const d=balken;b.add(mesh(rbox(7.9,.24,.42,.06),d,0,3.15,.03));if(nz)for(const x of[-3.7,3.7])b.add(mesh(rbox(.2,3.1,.38,.05),d,x,1.55,.05));
   if(nz===-1){if(frei(0,1))b.add(mesh(rbox(.2,3.1,.38,.05),d,0,1.55,.05));if(!uk){const n=BULBS.length;mkString(b,V3(-3.6,2.95,.35),V3(0,2.95,.35),.22,7);mkString(b,V3(0,2.95,.35),V3(3.6,2.95,.35),.22,7);BULBS.length=n}}
   if(k==='og')for(const s of[-1,1]){const q=mesh(rbox(.16,1.25,.2,.04),d,s*3.3,2.72,.1);q.rotation.z=s*.82;b.add(q)}
   for(const x of D)if(x.art!=='haus')durchgang(b,x.l,x.art);
   const z=RDEKO[k][nz?nz<0?'n':'s':nx<0?'w':'o'][0];
   if(z==='b')for(const s of[-1,1]){b.add(mesh(rbox(.72,.86,.05,.02),M(DWOOD),s*1.9,1.95,.17));b.add(mesh(rbox(.58,.72,.03,.01),M(['#f3dfba','#bfe0d0'][(s+1)/2]),s*1.9,1.95,.195));const f=flowerHead(['#f58a7c','#ffc84a'][(s+1)/2],1.1);f.rotation.x=PI/2;f.position.set(s*1.9,2.02,.215);b.add(f);b.add(mesh(rbox(.03,.26,.012,.005),M('#5f8f3a'),s*1.9,1.8,.212))}
   if(z==='f')for(const x of[-1.9,1.9])if(frei(x,1.6)){const q=new THREE.Group();q.position.set(x,1.85,.17);q.scale.set(1.9,1.65,1);woodWin(q,0,0,0);b.add(q)}
   // Keller: kleine Gitterfenster unter der Decke, Regalbretter mit Einmachgläsern und Laternen
   if(z==='k')for(const x of[-1.9,1.9])if(frei(x,1.6)){b.add(mesh(rbox(1.05,.62,.1,.04),T('#c7b08e','rock'),x,2.45,.13));b.add(mesh(rbox(.86,.43,.04,.02),winMat,x,2.45,.18,false));for(let i=0;i<4;i++)b.add(mesh(cyl(.016,.016,.46,8),M(IRON),x-.3+i*.2,2.45,.215));b.add(mesh(rbox(.9,.03,.03,.006),M(IRON),x,2.45,.21))}
   if(z==='r')for(const s of[-1,1]){for(const y of[1.45,1.98]){b.add(mesh(rbox(1.35,.06,.27,.015),M(WOOD),s*1.95,y,.28));for(const x of[-.5,.5]){stab(b,[s*1.95+x,y-.24,.17],[s*1.95+x,y-.03,.37],.02,M(IRON),8)}
     for(let i=0;i<5;i++){const x=s*1.95-.5+i*.25,c=['#c8402c','#e9a23c','#7f9a3e','#8e4a78','#e2c27a'][(i*2+(y>1.7?1:0)+(s>0?2:0))%5];b.add(mesh(cyl(.08,.075,.19,16),M(c,{roughness:.35}),x,y+.125,.29));b.add(mesh(cyl(.07,.08,.03,16),M('#f3ead8',{roughness:.3}),x,y+.235,.29));b.add(mesh(cyl(.082,.082,.035,16),fabric(['#c8623c','#4f9d92'][i%2],'weave'),x,y+.265,.29));b.add(mesh(rbox(.08,.06,.006,.002),M('#fff6e2'),x,y+.12,.368,false))}}
    stab(b,[s*3.2,2.35,.15],[s*3.2,2.35,.42],.018,M(IRON),8);b.add(mesh(rbox(.16,.03,.16,.008),M(IRON),s*3.2,2.26,.42));b.add(mesh(rbox(.12,.2,.12,.02),lampMat,s*3.2,2.14,.42,false));for(const [x,q] of[[-1,-1],[1,-1],[-1,1],[1,1]])b.add(mesh(rbox(.018,.22,.018,.004),M(IRON),s*3.2+x*.068,2.14,.42+q*.068));b.add(mesh(rbox(.17,.03,.17,.008),M(IRON),s*3.2,2.02,.42))}
   if(tuer){const d=M(DWOOD),w=M(WOOD);b.add(mesh(rbox(1.3,2.16,.1,.03),w,0,1.1,0));for(const x of[-.4,-.13,.14,.41])b.add(mesh(rbox(.02,2,.02,.004),d,x,1.1,.055));for(const y of[.5,1.62])b.add(mesh(rbox(1.2,.14,.05,.02),d,0,y,.065));for(const s of[-1,1])b.add(mesh(rbox(.17,2.3,.42,.05),d,s*.73,1.15,.02));b.add(mesh(rbox(1.75,.2,.46,.06),d,0,2.29,.03));b.add(mesh(sph(.055,14,10),M('#e8b04a',{roughness:.35}),.47,1.05,.12));
    b.add(mesh(rbox(1.5,.12,.08,.03),d,2.3,1.75,.19));[['#d5562f',.62],['#4f9d92',.5],['#f0c04a',.56]].forEach(([c,l],i)=>{const x=1.8+i*.5;b.add(mesh(cyl(.022,.022,.14,8),d,x,1.72,.26));const j=mesh(rbox(.3,l,.1,.05),fabric(c,'knit'),x,1.68-l/2,.28);b.add(j);b.add(mesh(sph(.075,12,10),fabric(c,'knit'),x,1.68,.28))});
    const q=new THREE.Group();q.position.set(-2.3,1.85,.17);q.scale.set(1.9,1.65,1);woodWin(q,0,0,0);b.add(q)}})}
 // Eingangsbereich: Steinboden mit Stufe, Fußmatte, Laternen, Blumen, Schuhe und Schirmständer
 if(k==='eg')holz(g,b=>{const st=['#d9c3a0','#cdb48d','#e2cfae','#c7ab86'],d=M(DWOOD),w=M(WOOD);b.add(mesh(rbox(1.6,.14,.5,.04),d,0,-.05,3.95));b.add(mesh(rbox(3.5,.24,1.75,.1),T('#a98a68','rock'),0,-.17,4.85));
  let nr=0;for(let j=0;j<3;j++)for(let i=0;i<5;i++){const o=j%2?.17:0,x=-1.36+i*.66+o,W=i===4&&o?.4:.6;b.add(mesh(rbox(W,.06,.48,.025),T(st[(nr++*7+j)%4],'rock'),x-(W<.6?.1:0),-.045,4.32+j*.53))}
  b.add(mesh(rbox(2,.16,.5,.06),T('#b89a76','rock'),0,-.25,5.9));
  b.add(mesh(rbox(1.15,.05,.7,.02),fabric('#c8623c','weave'),0,.005,4.62));b.add(mesh(rbox(.95,.05,.5,.02),fabric('#f3dfba','weave'),0,.016,4.62));{const f=flowerHead('#f58a7c',1.2);f.position.set(0,.04,4.62);b.add(f)}
  for(const s of[-1,1]){b.add(mesh(cyl(.2,.15,.3,18),T('#c8623c','clay'),s*1.42,.13,5.35));b.add(mesh(cyl(.22,.22,.06,18),T('#d5734a','clay'),s*1.42,.27,5.35));b.add(mesh(sph(.2,14,10),M('#6f9a3c'),s*1.42,.36,5.35));blooms(b,s*1.42,.5,5.35,.3,6);
   b.add(mesh(rbox(.22,.05,.22,.02),d,s*1.45,.01,4.25));b.add(mesh(rbox(.16,.24,.16,.02),lampMat,s*1.45,.16,4.25));for(const [x,z] of[[-1,-1],[1,-1],[-1,1],[1,1]])b.add(mesh(rbox(.03,.28,.03,.008),d,s*1.45+x*.085,.16,4.25+z*.085));b.add(mesh(cyl(.03,.16,.1,4),d,s*1.45,.34,4.25))}
  for(const [x,r] of[[-.98,.15],[-.8,.05]]){const q=mesh(sph(.09,14,10),T('#7a4326','leather'),x,.045,4.75);q.scale.set(.75,.65,1.45);q.rotation.y=r;b.add(q);const o=mesh(cyl(.055,.065,.14,14),T('#7a4326','leather'),x,.11,4.69);b.add(o)}
  b.add(mesh(cyl(.13,.11,.4,16),w,1,.17,4.7));for(const [c,x,z,a] of[['#4f9d92',.96,4.68,.12],['#e9b03c',1.05,4.73,-.14]]){const u=mesh(cyl(.045,.012,.62,12),fabric(c,'weave'),x,.42,z);u.rotation.z=a;b.add(u);b.add(mesh(sph(.028,10,8),d,x-Math.sin(a)*.34,.75,z))}});
 g.traverse(m=>{if(m.isMesh)m.castShadow=false});return{g,w:W,d:TL}}
const T_STEIN=()=>T('#a08a70','rock');
// Durch eine Tür oder Treppe gehen
function raumWechsel(d){const von=RAUM;fade(()=>{P.sit=null;raumAuf(d.to);refreshRoom();refreshDrin();const t=RAKT.d.find(q=>q.to===von)||RAKT.d[0],N=netz(0),q=freiBei(N,t.wx-t.nx*.75,t.wz-t.nz*.75,12);[P.x,P.z]=q?mitte(N,...q):[t.wx-t.nx*.9,t.wz-t.nz*.9];P.rot=Math.atan2(-t.nx,-t.nz);P.mv=0;CAMR.yaw=CAMR.yawT=0;camSnap=1;
  if(W.pets)for(const p of W.pets)if(p.owner==='player'){const M1=netz(1),z=freiBei(M1,P.x+.6,P.z-t.nz*.3,12);if(z)[p.x,p.z]=mitte(M1,...z);p.weg=null}
  let i=0;for(const n of Object.values(W.npcs))if(wohnt(n.id)&&(n.raum||'eg')!==RAUM){n.nachT=3+i++*3+rnd()*7;n.durch=von}});sfx('door')}
// Kauf eines Ausbaus: Was in der neuen Türöffnung stand, wandert in den Rucksack
const ausbauDran=()=>Object.keys(RAEUME).find(k=>!S.raeume[k]);
function ausbauen(k){const r=RAEUME[k];if(k!==ausbauDran()||S.money<r.p||inv('wood')<r.wood||inv('stone')<r.stone)return false;S.money-=r.p;take('wood',r.wood);take('stone',r.stone);S.raeume[k]={items:[],wall:r.wall,floor:r.floor};
 const c=r.nx?[r.nx*3,0]:[r.x,-3],weg=S.room.items.filter(o=>cellsFor(o.x,o.z,FURN[o.id].fp,o.r).c.some(q=>q[0]===c[0]&&q[1]===c[1]));if(weg.length){S.room.items=S.room.items.filter(o=>!weg.includes(o));for(const o of weg)give(o.id,1,true)}
 save();updHud();closeSheet();fade(()=>{putHome();raumAuf(RAUM);refreshPlaced();staticColPlaced();ausweichen()});sfx('chop');setTimeout(()=>{sfx('fanfare');toastText(`${r.n} ist fertig!`,1);if(weg.length)toastText('Möbel vor der neuen Tür liegen jetzt in deinem Rucksack.')},700);return true}
function updRoom(dt){const x=Math.sin(CAMR.yaw),z=Math.cos(CAMR.yaw);for(const w of ROOMW){const d=w.nx*x+w.nz*z;if(d>.36)w.on=0;else if(d<.26||w.on===undefined)w.on=1;w.k=camSnap?w.on:lerp(w.k,w.on,1-Math.exp(-dt*9));w.g.visible=w.k>.03;w.g.scale.y=Math.max(.03,w.k)}}
function drawPattern(x,s,a,b,k){x.fillStyle=a;x.fillRect(0,0,s,s);x.fillStyle=b;x.strokeStyle=b;
 if(k==='plaster'){const r=mulberry(3);x.globalAlpha=.35;for(let i=0;i<60;i++){x.fillStyle=i%2?b:'#ffffff';x.beginPath();x.ellipse(r()*s,r()*s,20+r()*50,10+r()*24,r()*PI,0,TAU);x.fill()}x.globalAlpha=1}
 if(k==='stripe')for(let i=0;i<s;i+=64)x.fillRect(i,0,28,s);
 if(k==='dots')for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.beginPath();x.arc(i*64+16+(j%2)*32,j*64+32,9,0,TAU);x.fill()}
 if(k==='wood'){for(let i=0;i<s;i+=64){x.fillRect(i,0,4,s)}x.globalAlpha=.25;for(let i=0;i<40;i++){x.fillRect((i*97)%s,(i*53)%s,3,60)}x.globalAlpha=1}
 if(k==='cloud')for(let i=0;i<9;i++){const cx=(i*173)%s,cy=(i*97)%s;x.beginPath();x.arc(cx,cy,26,0,TAU);x.arc(cx+28,cy+6,20,0,TAU);x.arc(cx-26,cy+8,18,0,TAU);x.fill()}
 if(k==='brick'){x.fillStyle=b;x.fillRect(0,0,s,s);x.fillStyle=a;for(let j=0;j<16;j++)for(let i=-1;i<5;i++)x.fillRect(i*128+(j%2)*64+4,j*32+4,120,24)}
 if(k==='plank'){for(let i=0;i<s;i+=64){x.fillRect(0,i,s,3);for(let j=0;j<3;j++)x.fillRect(((i*7+j*173)%s),i,3,64)}x.globalAlpha=.12;for(let i=0;i<60;i++)x.fillRect((i*131)%s,(i*61)%s,80,2);{const r=mulberry(19);for(let i=0;i<s;i+=64)for(let q=0;q<7;q++){const y=i+8+r()*48,a=r()*s,l=60+r()*150;x.globalAlpha=.07+r()*.09;x.lineWidth=1+r()*1.6;for(const o of[-s,0]){x.beginPath();x.moveTo(a+o,y);x.bezierCurveTo(a+o+l*.3,y+3,a+o+l*.6,y-3,a+o+l,y+1);x.stroke()}}x.globalAlpha=.55;for(let i=0;i<s;i+=64)for(let j=0;j<3;j++)for(const q of[-7,10])for(const e of[14,50]){x.beginPath();x.arc((((i*7+j*173)%s)+q+s)%s,i+e,2,0,TAU);x.fill()}}x.globalAlpha=1}
 if(k==='check')for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)x.fillRect(i*64,j*64,64,64);
 if(k==='soft'){x.globalAlpha=.4;for(let i=0;i<400;i++)x.fillRect((i*137)%s,(i*89)%s,3,3);x.globalAlpha=1}
 if(k==='tile'){for(let i=0;i<s;i+=64){x.fillRect(i,0,3,s);x.fillRect(0,i,s,3)}}}
function refreshRoom(){const wl=WALLS[raum().wall%WALLS.length],fl=FLOORS[raum().floor%FLOORS.length];
 for(const m of[roomWallMat,roomFloorMat])if(m.map&&m.map!==WHITE)m.map.dispose();
 roomWallMat.map=canvasTex(512,512,(x,s)=>drawPattern(x,s,wl.a,wl.b,wl.k),[2,1]);roomFloorMat.map=canvasTex(512,512,(x,s)=>drawPattern(x,s,fl.a,fl.b,fl.k),[.25,.25]);
 roomWallMat.needsUpdate=roomFloorMat.needsUpdate=true}

// ================= Partikel =================
const parts=[],meshParts=[];
function spark(x,y,z,c,o={}){let p=parts.find(q=>!q.on);if(!p){if(parts.length>320)return;p={s:new THREE.Sprite(spMat(c)),v:new THREE.Vector3()};parts.push(p);scene.add(p.s)}
 p.on=1;p.s.visible=true;p.s.renderOrder=1000;p.s.material=spMat(c);p.s.position.set(x,y,z);p.v.set(o.vx||0,o.vy||0,o.vz||0);p.life=p.max=o.life||1;p.g=o.g||0;p.s0=o.s||.4;p.drag=o.drag||0}
function bits(x,y,z,col,n,o={}){const m=M(col,{roughness:.8,side:THREE.DoubleSide});for(let i=0;i<n;i++){let p=meshParts.find(q=>!q.on);if(!p){if(meshParts.length>140)return;p={m:mesh(geo('leafp',()=>new THREE.PlaneGeometry(.14,.1)),m,0,0,0,false),v:new THREE.Vector3(),r:new THREE.Vector3()};meshParts.push(p);scene.add(p.m)}
 p.on=1;p.m.visible=true;p.m.material=m;p.m.position.set(x+(rnd()-.5)*(o.sp||1.4),y+(rnd()-.5)*(o.sy||.6),z+(rnd()-.5)*(o.sp||1.4));p.v.set((rnd()-.5)*.6,o.up?1+rnd()*1.5:-.2-rnd()*.4,(rnd()-.5)*.6);p.r.set(rnd()*4,rnd()*4,rnd()*4);p.life=p.max=(o.life||1.6)+rnd()*.6;p.g=o.g===undefined?-.6:o.g;p.sc=o.s||1}}
function updParts(dt){for(const p of parts){if(!p.on)continue;p.life-=dt;if(p.life<=0){p.on=0;p.s.visible=false;continue}p.v.y+=p.g*dt;if(p.drag)p.v.multiplyScalar(1-p.drag*dt);p.s.position.addScaledVector(p.v,dt);const k=p.life/p.max;p.s.scale.setScalar(p.s0*(k<.3?k/.3:1))}
 for(const p of meshParts){if(!p.on)continue;p.life-=dt;if(p.life<=0){p.on=0;p.m.visible=false;continue}p.v.y+=p.g*dt;p.m.position.addScaledVector(p.v,dt);p.m.position.x+=Math.sin(p.life*5)*dt*.4;p.m.rotation.x+=p.r.x*dt;p.m.rotation.y+=p.r.y*dt;p.m.scale.setScalar(p.sc*Math.min(1,p.life/p.max*3))}}
function sparkle(x,y,z,c='#ffe27a',n=10){for(let i=0;i<n;i++){const a=rnd()*TAU;spark(x,y,z,c,{vx:Math.cos(a)*1.3,vy:1+rnd()*1.6,vz:Math.sin(a)*1.3,g:-3,life:.7+rnd()*.4,s:.35})}}
function splash(x,z){for(let i=0;i<14;i++){const a=rnd()*TAU;spark(x,.1,z,'#dff6ff',{vx:Math.cos(a)*1.2,vy:2+rnd()*2,vz:Math.sin(a)*1.2,g:-9,life:.6,s:.3})}}
function firework(x,y,z){const c=pick(['#ff6b8a','#ffd24a','#6be0ff','#b38cff','#7dffb0','#ff9a4a']);for(let i=0;i<70;i++){const u=rnd()*2-1,a=rnd()*TAU,r=Math.sqrt(1-u*u),sp=5+rnd()*2;spark(x,y,z,c,{vx:r*Math.cos(a)*sp,vy:u*sp,vz:r*Math.sin(a)*sp,g:-2,drag:1.4,life:1.5+rnd()*.6,s:.9})}sfx('boom')}

// ================= Spieler =================
const P={x:0,z:4,rot:PI,ch:null,vx:0,vz:0,mv:0,run:0,t:0,in:false,act:0,actT:0,tool:null,sit:null,lock:0};
function rebuildPlayer(){if(P.ch){dyn.remove(P.ch);freeBaked(P.ch)}P.ch=fuss(buildChar(S.look,P.ohneHut?Object.assign({},S.outfit,{hat:'none'}):S.outfit),.52);dyn.add(P.ch);setTool(P.tool)}
// ---------- Werkzeuge: Beide Hände greifen wirklich zu, der Körper holt aus und schwingt mit ----------
// Schlüsselbilder je Tätigkeit: Zeit, unteres Griffende (x,y,z), Stielrichtung, Richtung der Klinge, Griffstelle der rechten Hand, Drehung, Vorbeugen, Hocke
const WZ={L:{axe:.05,spade:.12,net:.05,rod:.04},R:{axe:.036,spade:.028,net:.028,rod:.028},w:0,aus:[.85,.85],tief:0,vor:0,
 chop:{d:.85,hit:.46,K:[[0,0,.68,.22,-.35,.3,.88,1,0,.4,.3,0,.04,.08],[.27,-.02,.72,.23,-.86,.3,-.42,.45,0,-.9,.42,-.5,-.02,.12],[.46,0,.67,.21,-.02,0,1,1,0,.02,.18,.26,.14,.16],[.56,0,.67,.2,-.05,.02,1,1,0,.05,.18,.22,.12,.16],[1,0,.68,.22,-.35,.3,.88,1,0,.4,.3,0,.04,.08]]},
 schlag:{d:.9,hit:.48,K:[[0,0,.68,.22,-.35,.3,.88,.2,-1,.3,.3,0,.04,.08],[.3,-.02,.76,.22,-.82,.55,-.08,-.5,-.6,.6,.4,-.32,-.06,0],[.48,0,.6,.21,0,-.3,.95,0,-1,-.3,.18,.1,.3,.42],[.58,0,.63,.21,-.03,-.16,.98,0,-1,-.2,.18,.08,.24,.36],[1,0,.68,.22,-.35,.3,.88,.2,-1,.3,.3,0,.04,.08]]},
 grab:{d:1.05,hit:.36,K:[[0,.02,.8,.18,0,-.74,.67,1,0,0,-.03,0,.06,.05],[.2,.02,.86,.18,0,-.82,.57,1,0,0,-.03,0,0,0],[.36,.02,.76,.2,0,-.84,.54,1,0,0,-.03,0,.24,.42],[.54,.02,.66,.17,0,-.5,.87,1,0,0,-.03,0,.12,.45],[.74,.02,.74,.18,.3,-.3,.9,1,.25,-.3,-.03,.4,.04,.15],[1,.02,.8,.18,0,-.74,.67,1,0,0,-.03,0,.06,.05]]},
 net:{d:.85,hit:.45,K:[[0,0,.7,.22,-.3,.55,.78,0,-.8,.6,.26,0,.03,.05],[.26,-.02,.74,.22,-.8,.55,-.24,.3,-.1,-.9,.3,-.45,-.04,.05],[.45,0,.72,.2,.04,.12,1,.1,-1,.1,.18,.18,.16,.12],[.6,0,.66,.2,.34,-.2,.92,.2,-1,-.2,.18,.36,.12,.16],[1,0,.7,.22,-.3,.55,.78,0,-.8,.6,.26,0,.03,.05]]},
 cast:{d:.95,hit:.5,K:[[0,-.02,.66,.2,0,.5,.87,1,0,0,.17,0,.03,.03],[.32,-.04,.73,.21,-.52,.76,-.4,1,.4,-.6,.2,-.35,-.08,0],[.5,0,.68,.21,0,.24,.97,1,0,0,.17,.14,.14,.08],[.66,0,.65,.2,0,.36,.93,1,0,0,.17,.05,.08,.06],[1,-.02,.66,.2,0,.5,.87,1,0,0,.17,0,.03,.03]]},
 reel:{d:.7,hit:.3,K:[[0,-.02,.64,.2,0,.4,.9,1,0,0,.17,0,.08,.12],[.3,-.02,.72,.19,-.1,.84,.53,1,0,0,.17,-.1,-.14,.05],[1,-.02,.7,.2,-.05,.75,.66,1,0,0,.17,0,-.04,.02]]}};
function setTool(k){P.tool=k;const b=P.ch.userData.b,old=b.getObjectByName('tool');if(old&&old.k===k)return;if(old)b.remove(old);WZ.w=0;if(!k)return;{const u=P.ch.userData;WZ.vor=clamp((u.um||umriss(u))(0,.7,.001)-.15,0,.2)}const t=mkTool(k);t.name='tool';t.k=k;t.scale.setScalar(.85);
 // Finger, die den Stiel umschließen
 const hm=T(S.look.skin,'clay',{roughness:.48});t.faust=[0,1].map(i=>{const f=new THREE.Group(),q=WZ.R[k];f.add(mesh(geo('faust'+k,()=>surf(30,26,(u,v,o,c)=>{const y=(u-.5)*.112,a=-v*TAU,rund=Math.pow(Math.max(0,1-Math.pow(Math.abs(u*2-1),3.2)),.5),fg=Math.abs(Math.sin(u*4*PI)),vo=smooth3(-.3,.6,Math.cos(a)),r=q*.96+(.0245+.0055*Math.sin(u*PI)-.0065*(1-Math.pow(fg,.5))*vo)*rund;o.set(Math.sin(a)*r*1.02,y,Math.cos(a)*r);c.setScalar(.9+.1*lerp(1,Math.pow(fg,.4),vo))})),hm,0,0,0,false));
  const d=mesh(sph(.02,12,10),hm,(i?-1:1)*(q*.55+.012),.034,q*.6+.016,false);d.scale.set(1.75,.92,.85);d.rotation.set(0,(i?-1:1)*.75,(i?1:-1)*.35);f.add(d);bake(f);t.add(f);return f});b.add(t)}
function swing(type,dur=.45,tool,treffer){if(P.hit){const f=P.hit;P.hit=null;f()}const W=WZ[type];P.act=type;P.actT=P.actD=W&&W.K?W.d:dur;P.hit=treffer||null;P.ran=null;if(tool)setTool(tool)}
// Hand (0 rechts, 1 links) an einen Punkt im Körperraum führen: Schulter zeigt hin, der Ellbogen beugt sich passend; w = wie stark
const IKv=[V3(0,0,0),V3(0,0,0),V3(0,0,0)],IKq=new THREE.Quaternion(),IKr=new THREE.Quaternion(),IKm=new THREE.Matrix4();
function greif(u,i,z,w){const a=u.arms[i],[d,h]=IKv,A=.185,B=.212,s=a.scale.y;d.copy(z).sub(a.position);const L=clamp(d.length()/s,.13,A+B-.012),e=clamp(Math.acos(clamp((L*L-A*A-B*B)/(2*A*B),-1,1))-.142,0,2.45),c=Math.cos(e),n=Math.sin(e),k0=a.rig?a.rig.k:0,W=WZ.aus;
 h.set(0,-A-.21*c+.03*n,.21*n+.03*c).normalize();d.normalize();const q0=WZ.q0||(WZ.q0=new THREE.Quaternion());q0.copy(a.quaternion);IKq.setFromUnitVectors(h,d);bend(a,-e);
 // Ellbogen so weit nach außen, dass der Unterarm am Körper vorbeigeht
 const dreh=x=>a.quaternion.copy(IKr.setFromAxisAngle(d,(i?1:-1)*x)).multiply(IKq);let b=.7,bt=9;for(const x of[.5,.85,1.2,1.55]){dreh(x);const t=Math.max(-.01,armTief(u,i))+x*.004;if(t<bt){bt=t;b=x}}W[i]+=(b-W[i])*.25;dreh(W[i]);WZ.tief=Math.max(WZ.tief,armTief(u,i));
 if(w<1){IKr.copy(a.quaternion);a.quaternion.copy(q0).slerp(IKr,w);bend(a,lerp(k0,-e,w))}return d.multiplyScalar(L*s).add(a.position)}
// Hocke und Vorbeugen, die Füße bleiben stehen
function hocke(u,h,l,tw,w){const b=u.b;b.rotation.x=lerp(b.rotation.x,l,w);b.rotation.y=lerp(b.rotation.y,tw,w);b.position.z=-.5*Math.sin(l)*w;b.position.y=lerp(b.position.y,-.235*h,w);u.legs.forEach((g,i)=>{g.rotation.x=lerp(g.rotation.x,-1.05*h-l,w);g.rotation.y=-tw*.85*w;bend(g,lerp(g.rig?g.rig.k:0,2*h,w),lerp(g.rig?g.rig.f:0,-.95*h,w))});u.head.rotation.x=lerp(u.head.rotation.x,-l*.5+h*.12,w);u.head.rotation.y=lerp(u.head.rotation.y,-tw*.8,w)}
function werkzeug(u,dt){const t=u.b.getObjectByName('tool'),fi=FISH.ph!=='idle',W=P.actT>0||P.hit?WZ[P.act]:null,an=W&&W.K;u.legs.forEach(l=>l.rotation.y=0);if(!t){if(u.arms[0].scale.x!==1)u.arms.forEach(a=>a.scale.setScalar(1));return}
 // nach dem Schlag kurz bereithalten, dann weglegen; beim Loslaufen sofort
 if(an||fi)P.wzT=.4;else P.wzT=(P.wzT||0)-dt*(P.mv>.3?4:1);const ruht=!an&&!fi&&P.wzT<=0;WZ.w=clamp(WZ.w+dt*(ruht?-9:9),0,1);if(ruht&&WZ.w<=0){setTool(null);u.arms.forEach(a=>a.scale.setScalar(1));return}
 const V=WZ[an?P.act:fi?'cast':t.k==='axe'?(P.act==='schlag'?'schlag':'chop'):t.k==='spade'?'grab':t.k==='net'?'net':'reel'],K=V.K,k=an?clamp(1-P.actT/P.actD,0,1):1;let j=1;while(j<K.length-1&&K[j][0]<k)j++;const a=K[j-1],c=K[j],x=clamp((k-a[0])/(c[0]-a[0]),0,1),hit=Math.abs(c[0]-V.hit)<1e-6,e=hit?x*x*(1.6-.6*x):x*x*(3-2*x),m=i=>lerp(a[i],c[i],e);
 const Q=(s,q)=>{const y=IKv[0].set(s[4],s[5],s[6]).normalize(),q0=IKv[1].set(s[7],s[8],s[9]),x=q0.addScaledVector(y,-q0.dot(y)).normalize(),z=IKv[2].crossVectors(x,y);return q.setFromRotationMatrix(IKm.makeBasis(x,y,z))};
 const qa=WZ.qa||(WZ.qa=new THREE.Quaternion()),qb=WZ.qb||(WZ.qb=new THREE.Quaternion()),o=WZ.o||(WZ.o=V3(0,0,0)),y=WZ.y||(WZ.y=V3(0,0,0)),z=WZ.z||(WZ.z=V3(0,0,0));Q(a,qa);Q(c,qb);t.quaternion.copy(qa).slerp(qb,e);
 const w=WZ.w*WZ.w*(3-2*WZ.w),tt=U.t.value,zu=WZ.vor=clamp(WZ.vor+clamp(WZ.tief-.004,-.02,.06)*(1-Math.exp(-dt*18)),0,.26);WZ.tief=0;let nick=0;if(fi&&!an){nick=FISH.ph==='bite'?.2+.05*Math.sin(tt*23)+.04*Math.sin(tt*9):.015*Math.sin(tt*1.5);t.quaternion.multiply(IKq.setFromAxisAngle(IKv[0].set(1,0,0),nick))}
 u.arms.forEach(a=>a.scale.setScalar(1+Math.min(.2,zu*1.1)*w));hocke(u,m(13)+(FISH.ph==='bite'?.12:0),m(12)+nick*.3,m(11),w);t.scale.setScalar(.85*Math.max(.02,w));y.set(0,1,0).applyQuaternion(t.quaternion);o.set(m(1)+zu*(.6+1.3*Math.max(0,-y.x)),m(2)+Math.min(.12,zu*.75),m(3)+zu);const g1=m(10),g2=WZ.L[t.k];
 // rechte Hand gibt die Lage vor; reicht der Arm nicht, rückt das Werkzeug nach
 z.copy(o).addScaledVector(y,g1*.85);const r=greif(u,0,z,w);if(w>.99)o.add(r.sub(z));t.position.copy(o);z.copy(o).addScaledVector(y,g2*.85);greif(u,1,z,w);t.faust[0].position.y=g1;t.faust[1].position.y=g2}
const vorn=u=>{let z=.16;u.bd.traverse(m=>{if(m.isMesh){m.geometry.computeBoundingBox();z=Math.max(z,Math.min(.32,m.geometry.boundingBox.max.z))}});return z*u.sx};
// Bücken und aufheben, am Stamm rütteln: ohne Werkzeug
function handgriff(u,k){const z=WZ.z||(WZ.z=V3(0,0,0)),zu=Math.max(0,(u.vorn||(u.vorn=vorn(u)))-.19)*.8,t=P.actD-P.actT;
 if(P.act==='pick'){const e=smooth3(0,.38,k)*smooth3(1,.55,k);hocke(u,.85*e,.62*e,-.12*e,Math.min(1,e*3));greif(u,0,z.set(-.05,.5-.02*e,.3+zu),e);greif(u,1,z.set(.12,.56,.2+zu),e*.8)}
 else{const e=smooth3(0,.2,k)*smooth3(1,.75,k),s=Math.sin(t*24)*.035*e;hocke(u,.1*e,.12*e+s,0,e);greif(u,0,z.set(-.13,.84,.31+zu*.6),e);greif(u,1,z.set(.13,.8,.31+zu*.6),e)}}

// ================= Eingabe =================
const IN={x:0,y:0,m:0},keys={};const joyEl=$('#joy'),knob=$('#knob');let joyId=null;const ptrs=new Map();let pinch0=0,zoom=1,zoomT=1;
const CAMR={yaw:0,pitch:.8,yawT:0,pitchT:.8};let lookId=null,lastTap=0;
const touch=$('#touch');
function joyCenter(){const r=joyEl.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r:r.width/2}}
function joyStart(e){joyId=e.pointerId;joyEl.classList.add('on');joyMove(e)}
function joyMove(e){const c=joyCenter();let dx=e.clientX-c.x,dy=e.clientY-c.y;const d=Math.hypot(dx,dy),mx=c.r*.72;if(d>mx){dx*=mx/d;dy*=mx/d}knob.style.transform=`translate(${dx}px,${dy}px)`;IN.x=dx/mx;IN.y=dy/mx;IN.m=Math.min(1,d/mx)}
function joyEnd(){joyId=null;IN.m=0;IN.x=IN.y=0;knob.style.transform='';joyEl.classList.remove('on')}
joyEl.addEventListener('pointerdown',e=>{e.preventDefault();auInit();try{joyEl.setPointerCapture(e.pointerId)}catch(_){}joyStart(e)});
joyEl.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e)});
joyEl.addEventListener('pointerup',e=>{if(e.pointerId===joyId)joyEnd()});joyEl.addEventListener('pointercancel',e=>{if(e.pointerId===joyId)joyEnd()});
touch.addEventListener('pointerdown',e=>{auInit();ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2){lookId=null;const [a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y)||1;GM.z0=zoomT;return}
 lookId=e.pointerId;const now=performance.now();if(now-lastTap<300){CAMR.yawT=CAMR.yawT-Math.atan2(Math.sin(CAMR.yawT),Math.cos(CAMR.yawT));CAMR.pitchT=.8;zoomT=1}lastTap=now});
touch.addEventListener('pointermove',e=>{const pr=ptrs.get(e.pointerId);if(!pr)return;const dx=e.clientX-pr.x,dy=e.clientY-pr.y;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2&&pinch0){const [a,b]=[...ptrs.values()];zoomT=clamp(GM.z0*pinch0/(Math.hypot(a.x-b.x,a.y-b.y)||1),.55,1.5);return}
 if(e.pointerId===lookId&&GM.mode==='play'){CAMR.yawT-=dx*.0065;CAMR.pitchT=clamp(CAMR.pitchT+dy*.004,P.in?.55:.18,P.in?1.05:1.2)}});
const endP=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch0=0;if(e.pointerId===lookId)lookId=null};
touch.addEventListener('pointerup',endP);touch.addEventListener('pointercancel',endP);
touch.addEventListener('wheel',e=>{zoomT=clamp(zoomT+e.deltaY*.001,.55,1.5)},{passive:true});
// Tasten für die Fenster des Muschelfons; nochmal drücken schließt sie wieder
const KEYH={lauf:0,n:0};// Tastenleiste unten links verschwindet, sobald man etwas gelaufen ist
const TASTEN={KeyI:['Rucksack',()=>openInv()],KeyJ:['Aufträge',()=>openQuests()],KeyF:['Freunde & Familie',()=>openFreunde()],KeyG:['Garderobe',()=>openWardrobe()],KeyM:['Inselkarte',()=>openMap()],KeyO:['Optionen',()=>openSettings()],F1:['Hilfe',()=>openHelp()],Tab:['Muschelfon',()=>openPhone()]};
function tastenAus(){for(const k in keys)keys[k]=0}
addEventListener('blur',tastenAus);document.addEventListener('visibilitychange',tastenAus);// sonst läuft die Figur nach einem Fensterwechsel von selbst weiter
// Laufen oder Zoomen mit der Tastatur; Q und R drehen, solange sie gedrückt sind
function tastKamera(dt){if(uiBusy()||GM.mode!=='play')return;const d=(keys.KeyQ?1:0)-(keys.KeyR?1:0);if(d)CAMR.yawT+=d*dt*2.2;const z=(keys.NumpadSubtract||keys.Minus||keys.Slash?1:0)-(keys.NumpadAdd||keys.Equal||keys.BracketRight?1:0);if(z)zoomT=clamp(zoomT+z*dt*.9,.55,1.5)}
if(PC){const f=e=>document.documentElement.classList.toggle('finger',e.pointerType==='touch');addEventListener('pointerdown',f,true);touch.addEventListener('contextmenu',e=>e.preventDefault());
 touch.addEventListener('pointerdown',e=>{try{touch.setPointerCapture(e.pointerId)}catch(_){}touch.classList.add('zieh');if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur()});for(const k of['pointerup','pointercancel'])touch.addEventListener(k,()=>touch.classList.remove('zieh'))}
addEventListener('keydown',e=>{if(/^(INPUT|TEXTAREA)$/.test(e.target.tagName)){if(e.code==='Escape')e.target.blur();return}if(e.ctrlKey||e.metaKey||e.altKey)return;
 const kn=e.target.tagName==='BUTTON'&&e.target.closest('#sheet,#dlg,#title,#deco');if(kn&&(e.code==='Space'||e.code==='Enter')&&e.target.matches(':focus-visible'))return;// mit Tab angewählter Knopf
 if(!$('#dlg').classList.contains('hide')&&/^(Digit|Numpad)[1-9]$/.test(e.code)){const b=$('#dch').querySelectorAll('button')[+e.code.slice(-1)-1];if(b){e.preventDefault();b.click()}return}
 if(TASTEN[e.code]&&GM.mode==='play'&&!e.repeat){const [n,f]=TASTEN[e.code],auf=!$('#sheet').classList.contains('hide');if(e.code==='F1')e.preventDefault();if(auf&&$('#shT').textContent===n){e.preventDefault();closeSheet();return}if(!uiBusy()&&!NACHT.on&&FISH.ph==='idle'&&$('#deco').classList.contains('hide')&&!(HOCH.on&&!HOCH.t)){e.preventDefault();auInit();f();return}if(e.code!=='Tab')return}
 if(e.code.startsWith('Arrow')&&!uiBusy())e.preventDefault();keys[e.code]=1;if(['Space','KeyE','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)pressA()}if(e.code==='Escape')closeSheet()});
addEventListener('keyup',e=>{keys[e.code]=0});
$('#btnA').addEventListener('pointerdown',e=>{e.preventDefault();auInit();pressA()});
$('#phoneBtn').addEventListener('click',()=>{auInit();openPhone()});
$('#quest').addEventListener('click',()=>{$('#quest').classList.toggle('open');sfx('tick')});

// ================= Spielmodus =================
const GM={mode:'title',titleT:0};
function uiBusy(){return !$('#sheet').classList.contains('hide')||!$('#dlg').classList.contains('hide')}

// ================= Interaktion =================
const now=()=>Date.now();
const fruitReady=t=>!t.jung&&(t.kind==='apple'||t.kind==='pear')&&now()-((S.res[t.id]||{}).f||0)>4*60e3;
function woodLeft(t){const r=S.res[t.id]||{};if(now()-(r.wt||0)>3*60e3)return 3;return 3-(r.w||0)}
function rockLeft(o){const r=S.res[o.id]||{};if(now()-(r.t||0)>3*60e3)return 3;return 3-(r.n||0)}
const avail=(o,ms)=>now()-((S.res[o.id]||{}).p||0)>ms;
function fwd(d=1){return[P.x+Math.sin(P.rot)*d,P.z+Math.cos(P.rot)*d]}
function findTarget(){
 let best=null,bs=1e9;const fx=Math.sin(P.rot),fz=Math.cos(P.rot);
 const con=(o,x,z,r,kind,label)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d>r)return;const dot=d<.05?1:(dx*fx+dz*fz)/d;if(dot<0&&d>.9)return;const sc=d-dot*.7;if(sc<bs){bs=sc;best={o,kind,label}}};
 if(DECO.on){if(!DECO.id)for(const p of W.placed)if((p.where==='in')===P.in)con(p,p.x,p.z,1.5+Math.max(p.w,p.d)*.3,'pickup','Aufheben');return best}
 if(P.in){for(const d of RAKT.d)d.to==='aus'?con(null,d.wx,d.wz,1.3,'exit','Rausgehen'):con({x:d.wx,z:d.wz,d},d.wx,d.wz,1.3,'raum',d.label);if(W.pets)for(const p of W.pets)if(p.owner==='player')con(p,p.x,p.z,1.3,'pet','Streicheln');for(const n of Object.values(W.npcs))if(n.drin)con(n,n.x,n.z,1.6,'npc','Sprechen');for(const p of W.placed)if(p.where==='in')furnCon(p,con);return best}
 for(const d of W.drops)con(d,d.x,d.z,1.15,'drop','Aufheben');if(best)return best;
 if(S.cole>1&&S.cole<5&&W.fund)con(W.fund,W.fund.x,W.fund.z,2,'fund',S.cole===4?'Tee geben':'Nachsehen');
 for(const n of Object.values(W.npcs))con(n,n.x,n.z,1.9,'npc','Sprechen');
 if(W.pets)for(const p of W.pets)if(!p.def.sit)con(p,p.x,p.z,1.3,'pet','Streicheln');
 for(const t of W.trees){if(t.jung){con(t,t.x,t.z,1.3,'keim','Ansehen');continue}const fr=fruitReady(t);if(fr)con(t,t.x,t.z,2.0,'tree','Schütteln');else if(S.tools.axe)con(t,t.x,t.z,2.0,'chop',woodLeft(t)>0?'Holz hacken':'Baum fällen')}
 for(const t of W.stumpf)con(t,t.x,t.z,1.7,'stumpf','Stumpf entfernen');for(const p of W.saat)if(!p.o.jung&&p.o.st<2)con(p.o,p.o.x,p.o.z,1,'keim','Ansehen');
 if(S.tools.axe)for(const r of W.rocks)con(r,r.x,r.z,1.9,'rock','Stein klopfen');
 for(const f of W.flowers)if(f.g.visible)con(f,f.x,f.z,1,'flower',f.pfl&&ITEMS[f.pfl.k].beet?'Ernten':'Pflücken');
 for(const w of W.weeds)if(w.g.visible)con(w,w.x,w.z,1,'weed','Ausreißen');
 for(const s of W.shells)if(s.g.visible)con(s,s.x,s.z,1,'shell','Aufheben');
 if(S.tools.net)for(const b of W.bflies)con(b,b.x,b.z,1.7,'bfly','Fangen');
 const hd=[POS.house[0],POS.house[1]+2];con(null,hd[0],hd[1],1.4,'door',S.built.house?'Eintreten':'Ins Zelt schauen');
 if(POSTP)con({x:POSTP[0],z:POSTP[1]},POSTP[0],POSTP[1],1.25,'post','Haus gestalten');
 con(null,POS.board[0],POS.board[1],1.7,'board','Lesen');
 if(S.built.shop){con(null,POS.shop[0],POS.shop[1]+1.3,1.4,'shop','Einkaufen');con(null,POS.salon[0],POS.salon[1]+2,1.4,'salon','Salon betreten')}
 if(W.npcs.mira)con(null,POS.flor[0],POS.flor[1]+1.35,1.4,'flor','Einkaufen');
 con(null,LH[0],LH[1],2.9,'lh','Ansehen');
 for(const v of S.villagers){const a=v==='dawson'?DAWA:v==='cole'?COLA:0;con(v,POS[v][0]+Math.sin(a)*2,POS[v][1]+Math.cos(a)*2,1.3,'vdoor','Anklopfen')}
 for(const p of W.placed)if(p.where==='out')furnCon(p,con);
 if(!best&&S.tools.rod&&FISH.ph==='idle'){const [ax,az]=fwd(2.6);if(edge(ax,az)<-.55&&(edge(P.x,P.z)<2.8||onBridge(P.x,P.z)))best={kind:'fish',label:'Angeln'}}
 return best}
function furnCon(p,con){const f=FURN[p.o.id];const lbl=f.seat?(p.o.id==='bed'?'Hinlegen':'Hinsetzen'):p.o.id==='radio'?'Musik':p.o.id==='campfire'?'Wärmen':p.o.id==='dresser'?'Umziehen':p.o.id==='kitchen'?'Kochen':'Ansehen';if(f.flat)return;con(p,p.x,p.z,1.2+Math.max(p.w,p.d)*.35,'furn',lbl)}
let TGT=null;
function pressA(){
 if(GM.mode!=='play'||NACHT.on)return;
 if(!$('#dlg').classList.contains('hide')){dlgTap();return}
 if(uiBusy()||FEST.on&&FEST.lock)return;
 if(FISH.ph!=='idle'){fishPress();return}
 if(P.sit){P.sit=null;return}
 if(P.actT>.2&&WZ[P.act]&&WZ[P.act].K)return;// erst ausschwingen
 if(DECO.on){if(DECO.id)decoPlace();else if(TGT&&TGT.kind==='pickup')decoPickup(TGT.o);return}
 const t=TGT;if(!t)return;faceTo(t);
 const K=t.kind,o=t.o;
 if(K==='drop'){const near=W.drops.filter(d=>Math.hypot(d.x-o.x,d.z-o.z)<1.3);near.forEach(d=>{dyn.remove(d.m);give(d.k,1);});W.drops=W.drops.filter(d=>!near.includes(d));sfx('pick');swing('pick',.55);}
 else if(K==='npc')talkNPC(o);else if(K==='fund')fundTun();
 else if(K==='pet'){if(o.pet>0)return;P.rot=Math.atan2(o.x-P.x,o.z-P.z);swing('stroke',2.6);o.pet=2.6;const t=o.def.type;sfx({dog:'wuff',cat:'schnurr',rabbit:'pop'}[t]);toastText(`${o.name} ${t==='dog'?pick(['wedelt fröhlich mit dem Schwanz!','bellt begeistert: Wuff!','will mit dir spielen!']):t==='cat'?pick(['schnurrt zufrieden.','reibt sich an deinem Bein.','blinzelt dich verschlafen an.']):pick(['hoppelt vergnügt im Kreis.','wackelt mit der Nase.','kuschelt sich an dich.'])}`)}
 else if(K==='tree'){o.shake=.7;swing('push',.7);sfx('rustle');const ts=o.g.scale.x;bits(o.x,2.2*ts,o.z,'#a3bd4c',9);
  o.fr.forEach(f=>f.visible=false);for(let i=0;i<6;i++){const a=i/6*TAU+rnd(),r=1.1+rnd()*.5;dropItem(o.kind,o.x+Math.cos(a)*r,o.z+Math.sin(a)*r,.25+i*.06)}S.res[o.id]=Object.assign(S.res[o.id]||{},{f:now()});save()}
 else if(K==='stumpf')stumpfWeg(o);else if(K==='keim')keimSehen(o);else if(K==='flor')talkNPC(W.npcs.mira);
 else if(K==='chop'&&woodLeft(o)<=0)faellFrage(o);
 else if(K==='chop'){const l=woodLeft(o);swing('chop',0,'axe',()=>{o.shake=.35;sfx('chop');bits(o.x,1.2,o.z,'#c89460',6,{sp:.6,up:1,g:-6,life:.6});
  const r=S.res[o.id]||{};if(now()-(r.wt||0)>3*60e3){r.w=0;r.wt=now()}r.w=(r.w||0)+1;S.res[o.id]=r;const a=rnd()*TAU;dropItem('wood',o.x+Math.cos(a)*1.1,o.z+Math.sin(a)*1.1,.1);if(l===1&&!S.faellTipp){S.faellTipp=1;toastText('Lass den Baum etwas ausruhen – oder fälle ihn jetzt ganz.')}save()});P.ran=[o.x,o.z,.98]}
 else if(K==='rock'){const l=rockLeft(o);swing('schlag',0,'axe',()=>{sfx('clink');o.hit=.3;sparkle(o.x,.6,o.z,'#ffffff',5);if(l<=0){toastText('Der Stein ist erst mal erschöpft.');return}
  const r=S.res[o.id]||{};if(now()-(r.t||0)>3*60e3){r.n=0;r.t=now()}r.n=(r.n||0)+1;S.res[o.id]=r;const a=rnd()*TAU;dropItem('stone',o.x+Math.cos(a)*1.2,o.z+Math.sin(a)*1.2,.1);save()});P.ran=[o.x,o.z,1.2]}
 else if(K==='flower'&&o.pfl&&ITEMS[o.pfl.k].beet)ernten(o);
 else if(K==='flower'){if(o.pfl){o.pfl.t=now();o.pfl.r=1;updSaat()}else{o.g.visible=false;S.res[o.id]={p:now()}}give('flower');swing('pick',.55);sfx('pick');sparkle(o.x,.4,o.z,'#ffd6f0',6)}
 else if(K==='shell'){o.g.visible=false;S.res[o.id]={p:now()};give('shell');swing('pick',.55);sfx('pick');sparkle(o.x,.2,o.z)}
 else if(K==='weed'){o.g.visible=false;S.res[o.id]={p:now()};S.stats.weeds++;give('weed');swing('pick',.55);sfx('pop');bits(o.x,.3,o.z,'#4f8a34',6,{sp:.4,up:1,g:-5,life:.7});updQuest()}
 else if(K==='bfly'){sfx('whoosh');swing('net',0,'net',()=>{if(!W.bflies.includes(o))return;if(rnd()<.82){const it=ITEMS[o.sp];dyn.remove(o.m);W.bflies=W.bflies.filter(b=>b!==o);setTimeout(spawnBfly,25000);give(o.sp,1,true);S.stats.bugs++;sparkle(o.x,o.y,o.z,'#fff6b0',12);setTimeout(()=>{sfx('fanfare');toast(o.sp,`Du hast ${it.a} ${it.n} gefangen!`,1)},350)}else{o.flee=2;toastText('Oh, entwischt!')}})}
 else if(K==='door'){if(S.built.house)enterHouse();else dialog([L0('Dein Zelt. Gemütlich, aber ein bisschen eng. Bald wird hier ein richtiges Haus stehen!')])}
 else if(K==='exit')exitHouse();
 else if(K==='raum')raumWechsel(o.d);
 else if(K==='post')openHaus();
 else if(K==='board')openBoard();
 else if(K==='shop'){talkNPC(W.npcs.kiki)}
 else if(K==='salon')openSalon();
 else if(K==='lh')dialog([L0(S.built.lh?'Der Leuchtturm strahlt wieder. Nachts leuchtet seine Lampe warm über die Insel.':'Der alte Leuchtturm ist verfallen. Moos wächst zwischen den Steinen.')]);
 else if(K==='vdoor'){const d=NPCDEF[o];dialog([L0(wohnt(o)?`${d.n} wohnt jetzt bei dir. Hier stehen nur noch ein paar Umzugskartons.`:`Das Haus von ${d.n}. Es duftet nach frisch gewaschener Wäsche.`)])}
 else if(K==='furn')useFurn(o);
 else if(K==='fish')fishCast();
}
function faceTo(t){let x,z;if(t.o&&t.o.x!==undefined){x=t.o.x;z=t.o.z}else return;const a=Math.atan2(x-P.x,z-P.z);if(Math.hypot(x-P.x,z-P.z)>.1)P.rot=a}
function dropItem(k,x,z,delay=0){if(walkE(x,z)<.2&&!P.in){x=lerp(x,P.x,.6);z=lerp(z,P.z,.6)}const m=k==='wood'?mkLog():ITEMS[k].cat==='saat'?mkSaat(k):k==='stone'?mkStone():mkFruit(k);m.scale.setScalar(k==='apple'||k==='pear'?.9:1);m.position.set(x,hAt(x,z)+2,z);m.rotation.y=rnd()*TAU;dyn.add(m);W.drops.push({k,x,z,m,t:-delay,y0:hAt(x,z)})}
// ---------- Kochen und Essen ----------
const zutHat=k=>k==='fish'?Object.keys(ITEMS).reduce((a,q)=>a+(ITEMS[q].cat==='fish'?inv(q):0),0):inv(k),kochbar=k=>Object.entries(REZ[k]).every(([z,n])=>zutHat(z)>=n);
function openKueche(p){const L=Object.keys(REZ).sort((a,b)=>kochbar(b)-kochbar(a));openSheet('Küche',`<p style="margin:0 4px 10px;color:var(--ink2)">Samen für die Zutaten gibt es in Miras Pflanzenladen.</p><div class="rezepte">${L.map(k=>{const ok=kochbar(k);return `<div class="card rez${ok?'':' fehlt'}"><img class="gr" src="${thumb(k)}" alt=""><div><h3>${esc(ITEMS[k].n)}</h3><div class="zut">${Object.entries(REZ[k]).map(([z,n])=>{const h=zutHat(z);return `<span class="${h>=n?'da':''}"><img src="${thumb(z==='fish'?'sardine':z)}" alt="">${z==='fish'?'Fisch':esc(ITEMS[z].n)} <b>${Math.min(h,n)}/${n}</b></span>`}).join('')}</div></div><button class="btn" data-g="${k}"${ok?'':' disabled'}>Kochen</button></div>`}).join('')}</div>`,b=>b.querySelectorAll('[data-g]').forEach(e=>e.onclick=()=>kochen(e.dataset.g,p)))}
function kochen(k,p){if(!kochbar(k)||P.act==='koch'&&P.actT>0)return;for(const [z,n] of Object.entries(REZ[k]))qTake({it:z,n});S.inv[k]=inv(k)+1;S.stats.koch=(S.stats.koch|0)+1;save();updQuest();closeSheet();const D=2.7,r=p?-p.o.r*PI/2:P.rot+PI,hx=p?p.x-Math.cos(r)*.45:P.x,hz=p?p.z+Math.sin(r)*.45:P.z,y=(p&&p.where==='in'||P.in?0:hAt(hx,hz))+1.05;if(p)P.rot=Math.atan2(hx-P.x,hz-P.z);P.sit=null;swing('koch',D);sfx('rustle');
 for(let i=0;i<12;i++)setTimeout(()=>{if(P.act!=='koch')return;spark(hx+(rnd()-.5)*.25,y,hz+(rnd()-.5)*.2,'#fff6e6',{vx:(rnd()-.5)*.15,vy:.5+rnd()*.3,vz:(rnd()-.5)*.15,g:.1,life:1.1,s:.5});if(i%3===0)sfx('plop')},i*200);
 setTimeout(()=>{sfx('fanfare');sparkle(P.x,(P.in?0:gY(P.x,P.z))+1.5,P.z,'#ffe27a',12);toast(k,`${ITEMS[k].n} ist fertig!`,1)},D*1000)}
function speisen(k){if(inv(k)<1||P.act==='essen'&&P.actT>0)return;closeSheet();take(k);setTool(null);const o=mkSpeise(k);o.scale.setScalar(.62);o.position.set(.05,.71,.37);const alt=P.ch.userData.b.getObjectByName('speise');alt&&P.ch.userData.b.remove(alt);o.name='speise';P.ch.userData.b.add(o);swing('essen',2.6);for(const t of[500,1150,1800])setTimeout(()=>sfx('pop'),t);setTimeout(()=>{o.parent&&o.parent.remove(o);sparkle(P.x,(P.in?0:gY(P.x,P.z))+1.5,P.z,'#ffd6a0',8);toastText(pick(['Mmh, war das lecker!','Das hat richtig gutgetan!','Köstlich! Davon könntest du noch mehr essen.']))},2600)}
function useFurn(p){const id=p.o.id,f=FURN[id];
 if(f.seat){P.sit={y:f.seat,x:p.x,z:p.z,rot:-p.o.r*PI/2,lie:id==='bed'};if(P.sit.lie)setTool(null);sfx('pop');return}
 if(id==='radio'){S.music=S.music?0:1;save();toastText(S.music?'Das Radio spielt eine sanfte Melodie.':'Das Radio ist jetzt still.');return}
 if(id==='dresser'){openWardrobe();return}
 if(id==='kitchen'){openKueche(p);return}
 if(id==='campfire'){dialog([L0('Du wärmst dir die Hände am knisternden Feuer. Herrlich!')]);return}
 if(id==='aquarium'){dialog([L0('Die kleinen Fische ziehen gemächlich ihre Runden. Wie beruhigend.')]);return}
 dialog([L0(`${f.n} – das hast du wirklich schön platziert!`)])}

// ================= Angeln =================
const FISH={ph:'idle',t:0,bob:null,line:null,x:0,z:0};
function fishCast(){const [ax,az]=fwd(2.5);FISH.x=ax;FISH.z=az;FISH.ph='wait';FISH.t=1.8+rnd()*3.6;FISH.w=0;swing('cast',0,'rod');setTimeout(()=>sfx('whoosh'),330);
 const b=new THREE.Group();b.add(mesh(sph(.08,12,10),M('#ff4f4f',{roughness:.3}),0,.04,0,false));const w=mesh(geo('bobw',()=>new THREE.SphereGeometry(.081,12,8,0,TAU,PI/2,PI/2)),M('#ffffff'),0,.04,0,false);b.add(w);b.position.set(ax,.02,az);dyn.add(b);FISH.bob=b;
 const lg=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);FISH.line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));dyn.add(FISH.line);FISH.nass=0}
function fishEnd(ein){FISH.ph='idle';if(FISH.bob)dyn.remove(FISH.bob);if(FISH.line)dyn.remove(FISH.line);FISH.bob=FISH.line=null;$('#bang').classList.add('hide');if(!ein){P.actT=0;P.wzT=0}}
function fishPress(){if(FISH.ph==='wait'){toastText('Zu früh gezogen! Der Fisch hat sich erschreckt.');fishEnd();return}
 if(FISH.ph==='bite'){const pool=Object.keys(ITEMS).filter(k=>ITEMS[k].cat==='fish');const tot=pool.reduce((a,k)=>a+ITEMS[k].w,0);let r=rnd()*tot,id=pool[0];for(const k of pool){r-=ITEMS[k].w;if(r<=0){id=k;break}}
  splash(FISH.x,FISH.z);swing('reel');fishEnd(1);give(id,1,true);S.stats.fish++;sfx('fanfare');const it=ITEMS[id];toast(id,`Du hast ${it.a} ${it.n} geangelt!`,1);
  const fm=mkFish(id);dyn.add(fm);if(W.fang)dyn.remove(W.fang.m);W.fang={m:fm,t:0,x:FISH.x,z:FISH.z};updQuest();save()}}
// Fang fliegt im Bogen aus dem Wasser über den Kopf, zappelt dort und wird immer ruhiger; Fische im Aquarium ziehen ihre Runden
function updDeko(dt,t){updFall(dt);const f=W.fang;if(f){f.t+=dt;const k=Math.min(1,f.t/.55),e=k*(2-k),y1=P.ch.position.y+1.95,r=Math.max(0,f.t-.55),z=Math.exp(-r*1.5);f.m.position.set(lerp(f.x,P.x,e),lerp(-.1,y1,e)+.7*Math.sin(k*PI),lerp(f.z,P.z,e));f.m.rotation.order='YXZ';f.m.rotation.set(.12*z*Math.sin(f.t*17),Math.atan2(cam.position.x-P.x,cam.position.z-P.z)+.3*z*Math.sin(f.t*21),(1-e)*1.1+.14*z*Math.sin(f.t*19+1));f.m.scale.setScalar(smooth3(2.3,2,f.t));if(f.t>2.3){dyn.remove(f.m);W.fang=null}}
 for(const p of W.placed){const q=p.m.userData.fische;if(q)q.forEach((o,i)=>{const s=i%2?-1:1,a=s*t*(.5-.09*i)+i*2.1,c=Math.cos(a),n=Math.sin(a);o.position.set(c*.46,[.88,1.0,.78][i]+.025*Math.sin(t*.7+i*2),.02+n*.1);o.rotation.set(0,Math.atan2(-c*.1*s,-n*.46*s)+.07*Math.sin(t*(7-i)+i),.05*Math.sin(t*.7+i*2+1.6))})}}
function updFish(dt){if(FISH.ph==='idle')return;if(IN.m>.3||movingKeys()){fishEnd();return}
 const b=FISH.bob;FISH.t-=dt;const tip=new THREE.Vector3();const tl=P.ch.getObjectByName('tool');if(tl){tl.localToWorld(tip.set(0,1.3,0))}
 const pos=FISH.line.geometry.attributes.position;pos.setXYZ(0,tip.x,tip.y,tip.z);pos.setXYZ(1,b.position.x,b.position.y+.05,b.position.z);pos.needsUpdate=true;
 FISH.w+=dt;const fl=clamp((FISH.w-.46)/.42,0,1);if(fl<1){const q=fl*fl*(3-2*fl);b.position.set(lerp(tip.x,FISH.x,q),lerp(tip.y-.12,.02,fl*fl)+.5*Math.sin(fl*PI),lerp(tip.z,FISH.z,q));return}if(!FISH.nass){FISH.nass=1;b.position.set(FISH.x,.02,FISH.z);splash(FISH.x,FISH.z)}
 if(FISH.ph==='wait'){b.position.y=.02+Math.sin(U.t.value*3)*.02;if(FISH.t<1.2&&FISH.t>1.1&&rnd()<.5)b.position.y-=.05;if(FISH.t<=0){FISH.ph='bite';FISH.t=.95;sfx('plop');splash(FISH.x,FISH.z);$('#bang').classList.remove('hide')}}
 else if(FISH.ph==='bite'){{const q=U.t.value;b.position.y=-.1-.07*Math.pow(.5+.5*Math.sin(q*9),2)+.015*Math.sin(q*17)}const v=b.position.clone();v.y+=.6;v.project(cam);const bg=$('#bang');bg.style.left=(v.x*.5+.5)*VIEW.w+'px';bg.style.top=(-v.y*.5+.5)*VIEW.h+'px';if(FISH.t<=0){toastText('Der Fisch ist entwischt...');fishEnd()}}}
const movingKeys=()=>keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight;

// ================= Schmetterlinge =================
function spawnBfly(){if(W.bflies.length>=7)return;const pool=Object.keys(ITEMS).filter(k=>ITEMS[k].cat==='bug');const tot=pool.reduce((a,k)=>a+ITEMS[k].w,0);let r=rnd()*tot,sp=pool[0];for(const k of pool){r-=ITEMS[k].w;if(r<=0){sp=k;break}}
 const f=pick(W.flowers);if(!f)return;const m=mkBfly(sp);dyn.add(m);W.bflies.push({sp,m,x:f.x,z:f.z,y:1,hx:f.x,hz:f.z,t:rnd()*10,flee:0})}
function updBflies(dt,night){for(const b of W.bflies){b.t+=dt;const sp=b.flee>0?4:.9;b.flee-=dt;
 const tx=b.hx+Math.sin(b.t*.37)*2.6+Math.sin(b.t*1.3)*.4,tz=b.hz+Math.cos(b.t*.29)*2.6;const px=b.x,pz=b.z;b.x=lerp(b.x,tx,dt*sp*.8);b.z=lerp(b.z,tz,dt*sp*.8);if(b.flee>0){b.x+=(b.x-P.x)*dt*1.5;b.z+=(b.z-P.z)*dt*1.5}
 // Kopf voraus, weiche Kurven, Flügelschläge in Schüben mit kurzem Gleiten; jeder Abschlag hebt den Körper
 if(b.r===undefined){b.r=0;b.fp=b.t;b.vx=b.vz=0;b.y=hAt(b.x,b.z)+.9}const kv=1-Math.exp(-dt*5);if(dt>0){b.vx=lerp(b.vx,(b.x-px)/dt,kv);b.vz=lerp(b.vz,(b.z-pz)/dt,kv)}let dr=Math.atan2(-b.vx,-b.vz)-b.r;dr=Math.atan2(Math.sin(dr),Math.cos(dr));b.r+=dr*(1-Math.exp(-dt*4));
 const gl=b.flee>0?1:smooth3(-.75,-.25,Math.sin(b.t*.9)+.4*Math.sin(b.t*2.3+1)),gr=b.sp==='morpho'?15:21;b.fl=lerp(b.fl===undefined?1:b.fl,gl,1-Math.exp(-dt*7));b.fp+=dt*lerp(3,gr,b.fl);const s=Math.sin(b.fp),w=lerp(.32+.05*s,.36+.86*s,b.fl);
 b.y=lerp(b.y,hAt(b.x,b.z)+.85+Math.sin(b.t*.8)*.25+.14*b.fl+(b.flee>0?1:0),1-Math.exp(-dt*3));b.m.rotation.order='YXZ';b.m.position.set(b.x,b.y-.03*s*b.fl,b.z);b.m.rotation.set(.12+.1*b.fl,b.r,clamp(dr,-.6,.6)*.5);b.m.userData.wings[0].rotation.z=-w;b.m.userData.wings[1].rotation.z=w;b.m.visible=!night}}

// ================= Haus betreten =================
function enterHouse(){fade(()=>{if(RAUM!=='eg'){raumAuf('eg');refreshRoom();refreshDrin()}for(const n of Object.values(W.npcs))n.raum='eg',n.durch=null;P.in=true;P.x=RX;P.z=RZ+2.8;P.rot=PI;camSnap=1;CAMR.yaw=CAMR.yawT=0;CAMR.pitch=CAMR.pitchT=.8;$('#dWall').classList.toggle('hide',!DECO.on);$('#dFloor').classList.toggle('hide',!DECO.on)});sfx('door')}
function exitHouse(){fade(()=>{P.in=false;P.x=POS.house[0];P.z=POS.house[1]+2.4;P.rot=0;camSnap=1;CAMR.yaw=CAMR.yawT=0;CAMR.pitch=CAMR.pitchT=.8;$('#dWall').classList.add('hide');$('#dFloor').classList.add('hide')});sfx('door')}
let fadeEl=null;function fade(mid){if(!fadeEl){fadeEl=document.createElement('div');fadeEl.style.cssText='position:fixed;inset:0;background:#2a2018;opacity:0;pointer-events:none;transition:opacity .28s;z-index:35';$('#stage').appendChild(fadeEl)}fadeEl.style.opacity=1;P.lock=1;setTimeout(()=>{mid();setTimeout(()=>{fadeEl.style.opacity=0;P.lock=0},120)},300)}

// ================= Deko-Modus =================
const DECO={on:false,id:null,r:0,ghost:null,cells:null,ok:false};
const ghostOk=new THREE.MeshStandardMaterial({color:C('#7dffcf'),transparent:true,opacity:.55,emissive:C('#3fbf9b'),emissiveIntensity:.3,depthWrite:false});
const ghostBad=new THREE.MeshStandardMaterial({color:C('#ff8a8a'),transparent:true,opacity:.5,emissive:C('#ff4f4f'),emissiveIntensity:.3,depthWrite:false});
const cellMark=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false}));cellMark.visible=false;scene.add(cellMark);
function decoStart(id){closeSheet();if(ITEMS[id]&&P.in){toastText('Samen pflanzt du draußen auf der Insel ein.');return}DECO.on=true;$('#deco').classList.remove('hide');$('#dWall').classList.toggle('hide',!P.in);$('#dFloor').classList.toggle('hide',!P.in);decoSel(id||null);if(!id&&!Object.keys(S.inv).some(k=>FURN[k]))toastText('Du hast noch keine Möbel. Kikis Laden hilft!')}
function decoSel(id){if(DECO.ghost){dyn.remove(DECO.ghost);DECO.ghost=null}DECO.id=id&&inv(id)>0?id:null;cellMark.visible=false;
 $('#dRot').classList.toggle('hide',!!ITEMS[DECO.id]);if(DECO.id){const g=ITEMS[DECO.id]?mkSetz(DECO.id):mkFurn(DECO.id);g.traverse(o=>{if(o.isMesh){o.material=ghostOk;o.castShadow=false}if(o.isSprite){o.visible=false;const i=nightGlows.indexOf(o);if(i>=0)nightGlows.splice(i,1)}});dyn.add(g);DECO.ghost=g}
 $('#dCur').innerHTML=DECO.id?`<img src="${thumb(DECO.id)}" alt="">${esc(itemName(DECO.id))}`:'<span style="padding:0 6px">Nichts gewählt</span>'}
function decoEnd(){DECO.on=false;decoSel(null);$('#deco').classList.add('hide')}
function updDeco(){if(!DECO.on||!DECO.id||!DECO.ghost)return;if(ITEMS[DECO.id])return updPflanz();const f=FURN[DECO.id];const w=DECO.r%2?f.fp[1]:f.fp[0],d=DECO.r%2?f.fp[0]:f.fp[1];
 let [ax,az]=fwd(1.1+Math.max(w,d)*.5);let wd=[0,0];if(P.in){ax-=RX;az-=RZ;const an=(a,l)=>a-l/2<-3.45?-1:a+l/2>3.45?1:0;wd=[an(ax,w),an(az,d)]}let cx=Math.round(ax-(w-1)/2),cz=Math.round(az-(d-1)/2);if(P.in){cx=clamp(cx,-3,4-w);cz=clamp(cz,-3,4-d)}DECO.wd=wd;
 const cs=cellsFor(cx,cz,f.fp,DECO.r).c;const occ=new Set();(P.in?raum().items:S.outdoor).forEach(o=>cellsFor(o.x,o.z,FURN[o.id].fp,o.r).c.forEach(c=>occ.add(c+'')));
 let ok=true;for(const c of cs){if(occ.has(c+''))ok=false;if(P.in){if(Math.abs(c[0])>3||Math.abs(c[1])>3||RAKT.d.some(d=>d.cx===c[0]&&d.cz===c[1]))ok=false}else{if(edge(c[0],c[1])<3.2||onBridge(c[0],c[1])||!aufFrei(c[0],c[1],.35))ok=false;for(const k of col)if(Math.hypot(k.x-c[0],k.z-c[1])<k.r+.5)ok=false;for(const p of S.pfl)if(Math.hypot(p.x-c[0],p.z-c[1])<.8)ok=false;if(imFlor(c[0],c[1],.3)||beiCole(c[0],c[1],.5))ok=false;if(Math.hypot(c[0],c[1]+1.5)<PR+.1)ok=false}}
 let mx=cx+(w-1)/2,mz=cz+(d-1)/2;if(P.in){const [a,b]=anDieWand({id:DECO.id,x:cx,z:cz,r:DECO.r,wd},mx,mz,w,d);mx+=a;mz+=b}const wx=P.in?RX+mx:mx,wz=P.in?RZ+mz:mz;DECO.ghost.position.set(wx,P.in?0:hAt(wx,wz),wz);DECO.ghost.rotation.y=-DECO.r*PI/2;DECO.cx=cx;DECO.cz=cz;DECO.ok=ok;
 const m=ok?ghostOk:ghostBad;DECO.ghost.traverse(o=>{if(o.isMesh)o.material=m});cellMark.visible=true;cellMark.scale.set(w,1,d);cellMark.position.set(wx,(P.in?0:hAt(wx,wz))+.04,wz);cellMark.material.color.copy(ok?C('#ffffff'):C('#ff9a9a'))}
function decoPlace(){if(ITEMS[DECO.id])return pflanzen();if(!DECO.ok){toastText('Hier ist kein Platz.');sfx('no');return}const o={id:DECO.id,x:DECO.cx,z:DECO.cz,r:DECO.r};if(P.in&&(DECO.wd[0]||DECO.wd[1]))o.wd=DECO.wd;(P.in?raum().items:S.outdoor).push(o);take(DECO.id);refreshPlaced();staticColPlaced();ausweichen();sfx('place');sparkle(DECO.ghost.position.x,.5,DECO.ghost.position.z,'#fff6b0',14);const id=DECO.id;decoSel(inv(id)>0?id:null);updQuest();save()}
// Steht nach dem Aufstellen jemand zu nah am neuen Möbelstück, tritt die Figur einen Schritt beiseite
function ausweichen(){const N=netz(0),rh=kopfR(P.ch);if(eng(P.x,P.z,.32,rh)<=0)return;for(let r=.1;r<1.8;r+=.1)for(let k=0;k<24;k++){const x=P.x+Math.sin(k/24*TAU)*r,z=P.z+Math.cos(k/24*TAU)*r;if(begeh(N,...zelle(N,x,z))&&eng(x,z,.32,rh)<=0&&!leute(P).some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2])){P.x=x;P.z=z;return}}
 const q=freiBei(N,P.x,P.z,8);if(q)[P.x,P.z]=mitte(N,...q)}
function decoPickup(p){const arr=p.where==='in'?raum().items:S.outdoor;const i=arr.indexOf(p.o);if(i<0)return;arr.splice(i,1);give(p.o.id,1);refreshPlaced();staticColPlaced();sfx('pick');updQuest();save()}
let placedCol=[];function staticColPlaced(nurIn){placedCol=[];for(const p of W.placed){if(FURN[p.o.id].flat)continue;const {c}=cellsFor(p.o.x,p.o.z,FURN[p.o.id].fp,p.o.r);c.forEach(([x,z])=>placedCol.push({x:p.where==='in'?RX+x:x,z:p.where==='in'?RZ+z:z,r:.42}))}wegeNeu(nurIn)}
$('#dRot').onclick=()=>{DECO.r=(DECO.r+1)%4;sfx('tick')};$('#dDone').onclick=decoEnd;$('#dPick').onclick=()=>openFurnPicker();
$('#dWall').onclick=()=>{const r=raum();r.wall=(r.wall+1)%WALLS.length;refreshRoom();toastText('Tapete: '+WALLS[r.wall].n);save()};
$('#dFloor').onclick=()=>{const r=raum();r.floor=(r.floor+1)%FLOORS.length;refreshRoom();toastText('Boden: '+FLOORS[r.floor].n);save()};

// ================= Dialog =================
const DLG={seq:[],i:0,end:null,typing:false,full:'',n:0,who:null};
const L0=(t,ch)=>({w:null,t,ch});const Lw=(w,t,ch)=>({w,t,ch});
function dialog(seq,end){DLG.seq=seq;DLG.i=0;DLG.end=end;$('#dlg').classList.remove('hide');showLine()}
function showLine(){const l=DLG.seq[DLG.i];const d=l.w&&NPCDEF[l.w];DLG.who=l.w;$('#dname').textContent=d?d.n:(l.w==='me'?S.name:'');$('#dname').style.display=l.w?'':'none';$('#dname').style.background=d?d.col:'#ff8a5c';
 DLG.full=l.t.replace('{name}',S.name).replace('{neu}',{m:'unser neuer Inselbewohner',w:'unsere neue Inselbewohnerin',d:'die neue Person auf unserer Insel'}[S.look.g||'d']);DLG.n=0;DLG.typing=true;$('#dtext').textContent='';$('#dch').innerHTML='';$('#dnext').style.display='none'}
function updDlg(dt){if(!DLG.typing)return;const before=Math.floor(DLG.n);DLG.n+=dt*48;const k=Math.floor(DLG.n);if(k!==before&&k%2===0&&DLG.who)voice(NPCDEF[DLG.who]?NPCDEF[DLG.who].pitch:420);$('#dtext').textContent=DLG.full.slice(0,k);if(k>=DLG.full.length)finishLine()}
function finishLine(){DLG.typing=false;$('#dtext').textContent=DLG.full;const l=DLG.seq[DLG.i];if(l.ch){$('#dch').innerHTML=l.ch.map((c,i)=>`<button data-i="${i}">${esc(c[0])}</button>`).join('');$('#dch').querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();const c=l.ch[+b.dataset.i];sfx('tick');closeDlg();c[1]&&c[1]()});wahlPasst()}else $('#dnext').style.display=''}
// Antworten immer vollständig zeigen: erst untereinander, dann kompakter, dann zweispaltig, zuletzt zum Wischen
function wahlPasst(){const d=$('#dch');d.className='';d.style.maxHeight='';if(!d.firstChild||$('#dlg').classList.contains('hide'))return;
 const z=d.offsetWidth?d.getBoundingClientRect().width/d.offsetWidth:1,top=$('#stage').getBoundingClientRect().top+Math.max(8,$('#phoneBtn').offsetTop)*z,frei=()=>d.getBoundingClientRect().top-top;
 for(const k of['','eng','zwei','zwei eng']){d.className=k;if(frei()>=0)return}
 d.className='zwei eng roll';d.style.maxHeight=Math.max(60,(d.getBoundingClientRect().bottom-top)/z)+'px';d.scrollTop=0}
function dlgTap(){if(DLG.typing){finishLine();return}const l=DLG.seq[DLG.i];if(l.ch)return;DLG.i++;sfx('tick');if(DLG.i>=DLG.seq.length){const e=DLG.end;closeDlg();e&&e()}else showLine()}
function closeDlg(){$('#dlg').classList.add('hide');DLG.typing=false}
$('#dlg').addEventListener('pointerdown',e=>{if(e.target.closest('#dch'))return;e.preventDefault();dlgTap()});

// ================= Story =================
const holmChat=['Ist das nicht ein herrlicher Tag auf Lumina? Kauz findet das auch – stimmt’s, Kauz? „Hu-huu!“','Kauz und ich passen schon seit vierzig Jahren auf diese Insel auf.','Man sagt, weit draußen im Meer schwimmen Thunfische. Riesige!','Wenn du nicht weiterweißt, schau auf dein Muschelfon. Da steht dein Auftrag.','Ich habe früher Sterne gezählt. Bei 4.812 bin ich eingeschlafen.','Am Schwarzen Brett hängen immer Wünsche der Inselbewohner. Schau ruhig mal vorbei!'];
const CHAT={cole:['Hey {name}! Moment, da fehlt noch ein Steinchen. So, jetzt funkelt’s.','Jede Niete auf dieser Jacke habe ich selbst angebracht. Es sind 214. Ich hab zweimal gezählt.','Links Pink, rechts Grün. Wer sich entscheiden muss, hat zu wenig Farbe im Leben.','Findest du beim Steineklopfen etwas Glitzerndes, dann denk an mich, ja?','Die Münze an meiner Kette? Die hat mir mein Opa geschenkt. Sie bringt Glück.','Disco hat heute früh meinen Glitzer umgeworfen. Der Hund funkelt jetzt mehr als ich.'],
 dawson:['Na, {name}? Schön, dass du vorbeischaust.','Ich mixe gerade etwas mit Limette und Minze. Magst du probieren?','Die weiße Strähne? Die ist echt! Meine Oma hatte genau dieselbe.','Beim Lichterfest lege ich Musik auf. Du tanzt doch mit mir, oder?','Limette hat schon wieder auf meinem schwarzen Hemd geschlafen. Überall Katzenhaare!'],
 mira:['Hihi, hast du die Blumen am Strand gesehen? So hübsch!','Ich backe heute Möhrenkuchen. Möchtest du später ein Stück?','Dein Outfit steht dir richtig gut, {name}!','Ich hab mir vorgenommen, jeden Tag eine Blume zu malen.'],
 bruno:['Hmpf. ... Na gut. Schön, dich zu sehen.','Ich hab heute drei Bäume gezählt. Sind alle noch da.','Angeln ist gut für die Nerven. Probier’s mal.','Wenn du Holz brauchst: Bäume ohne Früchte geben mehr her.'],
 pip:['Juhuu! Das Lichterfest war der Wahnsinn!','Ich liebe das Meer! Am liebsten würde ich den ganzen Tag schwimmen.','Wusstest du, dass Kugelfische sich aufblasen können? Puff!','Komm mich mal besuchen, {name}! Ich hab ein Aquarium-Poster!']};
const STORY=[
 {t:'Willkommen auf Lumina',d:'Sprich mit Holm auf dem Platz in der Inselmitte.',who:'holm',
  done:['Ah, da bist du ja! Du musst {name} sein – {neu}! Willkommen auf Lumina!','Ich bin Holm, und die kleine Eule, die hier neben mir flattert, ist Kauz. Sag Hallo, Kauz! „Hu-huu!“','Ich kümmere mich hier um... nun ja, um so ziemlich alles.','Die Insel ist ein wenig verwildert. Aber gemeinsam machen wir sie wieder richtig gemütlich!','Hier, nimm diese Werkzeuge: eine Axt, eine Angel und einen Kescher.','Und 500 Taler Startgeld. Dein Zelt steht schon dort drüben im Westen.','Im Haus mit dem blauen Dach wohnt Dawson. Er macht die beste Limettenlimonade der Insel und zwinkert wirklich jedem zu. Schau mal bei ihm vorbei!'],
  fx(){S.tools={axe:1,rod:1,net:1};addMoney(500)}},
 {t:'Erste Schritte',d:'Sammle 5 Holz (Axt an Bäumen ohne Früchte) und 3 Früchte (Obstbäume schütteln).',who:'holm',prog:()=>[[inv('wood'),5,'Holz'],[inv('apple')+inv('pear'),3,'Früchte']],
  hint:'Obstbäume schüttelst du mit A. Bäume ohne Früchte geben dir mit der Axt Holz. Heb alles auf, was herunterfällt!',
  done:['Sehr gut gemacht! Du hast den Dreh raus.','Für deine Mühe bekommst du 300 Taler und ein Lagerfeuer. Stell es draußen auf, wo es dir gefällt!'],fx(){addMoney(300);give('campfire')}},
 {t:'Frühjahrsputz',d:'Reiße 8 Unkraut aus, damit die Insel wieder blüht.',who:'holm',prog:()=>[[S.stats.weeds,8,'Unkraut']],hint:'Unkraut sind die dunkelgrünen, struppigen Büschel. Einfach davor A drücken!',
  done:['Wunderbar! Man kann die Blumen förmlich aufatmen hören.','Nimm diese zwei Blumenbeete. Damit wird es noch bunter!'],fx(){give('flowerbed',2);addMoney(200)}},
 {t:'Ein echtes Zuhause',d:'Bringe Holm 15 Holz und 8 Stein für dein eigenes Haus.',who:'holm',prog:()=>[[inv('wood'),15,'Holz'],[inv('stone'),8,'Stein']],take:{wood:15,stone:8},hint:'Steine klopfst du mit der Axt von den großen grauen Felsen.',
  done:['Ausgezeichnet! Das reicht für ein kleines, feines Haus.','Hämmer, hämmer... Kauz, gib mir mal den Nagel... fertig! Dein Haus steht!','Ich habe dir ein Bett und eine Stehlampe hineingelegt. Richte dich ein, wie du magst!'],fx(){S.built.house=1;give('bed');give('lamp');refreshBuildings()}},
 {t:'Ein Laden für Lumina',d:'Fange 3 Fische und bringe Holm 10 Holz und 5 Stein für einen Laden.',who:'holm',prog:()=>[[S.stats.fish,3,'Fische geangelt'],[inv('wood'),10,'Holz'],[inv('stone'),5,'Stein']],take:{wood:10,stone:5},hint:'Stell dich ans Ufer, schau aufs Wasser und drück A. Wenn das ! erscheint, schnell nochmal A!',
  done:['Was für ein Fang! Meine Freundin Kiki wollte schon immer einen Laden eröffnen.','Ihr Marktstand steht jetzt im Osten. Dort kannst du Dinge verkaufen und Möbel und Kleidung kaufen!','Und die Friseurin Alma hat im Westen einen Friseursalon eröffnet. Dort gibt es neue Frisuren – und jeden Tag kommen Trendfrisuren dazu!'],fx(){S.built.shop=1;refreshBuildings()}},
 {t:'Insel verschönern',d:'Stelle 3 Möbel oder Deko-Objekte draußen auf. (Muschelfon → Deko)',who:'holm',prog:()=>[[S.outdoor.length,3,'Deko draußen']],hint:'Öffne dein Muschelfon und tippe auf „Deko“. Wähle ein Objekt und platziere es vor dir.',
  done:['Wie hübsch es geworden ist! Das hat sich bis aufs Festland herumgesprochen...','Mira, eine liebe junge Malerin, ist gerade mit ihrem Hasen Wolke eingezogen! Sag ihr doch mal Hallo.'],fx(){S.villagers.push('mira');refreshBuildings()}},
 {t:'Ein Willkommensgruß',d:'Bringe Mira 5 Blumen als Willkommensgeschenk.',who:'mira',prog:()=>[[inv('flower'),5,'Blumen']],take:{flower:5},
  done:['Oh! Sind die für mich? Die sind ja wunderschön!','Ich fühle mich jetzt schon wie zu Hause. Hier, ein Strohhut für dich – der steht dir bestimmt!','Ach ja, mein alter Freund Bruno ist auch hergezogen. Er wirkt grummelig, ist aber ein Schatz.'],fx(){S.clothes.push('hat:straw');S.villagers.push('bruno');refreshBuildings();toast('hat:straw','Strohhut erhalten!',1)}},
 {t:'Das alte Leuchtfeuer',d:'Bringe Holm 20 Stein, 10 Holz und 5 Muscheln, um den Leuchtturm zu reparieren.',who:'holm',prog:()=>[[inv('stone'),20,'Stein'],[inv('wood'),10,'Holz'],[inv('shell'),5,'Muscheln']],take:{stone:20,wood:10,shell:5},hint:'Muscheln findest du am Strand rund um die Insel.',
  done:['Unglaublich, du hast alles zusammen!','Der Leuchtturm im Süden leuchtet endlich wieder. Weißt du, was das heißt?','Es ist Zeit für das Lichterfest! Sprich mich an, wenn du bereit bist.'],fx(){S.built.lh=1;refreshBuildings()}},
 {t:'Das Lichterfest',d:'Sprich mit Holm, um das Lichterfest zu starten.',who:'holm',fest:1},
 {t:'Freies Inselleben',d:'Erfülle Wünsche am Schwarzen Brett, sammle alle Fische und Schmetterlinge und gestalte Lumina nach deinem Geschmack.',final:1}
];
const cur=()=>STORY[Math.min(S.story,STORY.length-1)];
const stepOk=s=>!s.prog||s.prog().every(([c,m])=>c>=m);
function completeStep(who){const s=cur();dialog(s.done.map(t=>Lw(who,t)),()=>{if(s.take)for(const k in s.take)take(k,s.take[k]);s.fx&&s.fx();S.story++;plusF(who,8);save();sfx('fanfare');updQuest();
  const n=cur();setTimeout(()=>toastText('Neuer Hauptauftrag: '+n.t,1),300)})}
function talkNPC(n){const id=n.id,s=cur();n.talk=3;if(n.ch.userData.head.userData.wink)n.ch.userData.zw=1.1;sfx('tick');
 if(!(s.who===id&&!s.final&&!s.fest&&stepOk(s))&&coleReden(n))return;
 if(s.who===id&&!s.final){if(s.fest)return redeMenue(n,['Lichterfest starten',()=>dialog([Lw('holm','Alle sind versammelt. Bist du bereit für das Lichterfest?',[['Los geht’s!',startFest],['Gleich',()=>{}]])])]);
  if(S.story===0||stepOk(s)){completeStep(id);return}
  return redeMenue(n,['Mein Auftrag',()=>{const miss=s.prog().filter(([c,m])=>c<m).map(([c,m,l])=>`${l}: ${Math.min(c,m)}/${m}`).join(', ');dialog([Lw(id,`Du brauchst noch etwas mehr. ${miss}.`),Lw(id,s.hint||'Ich glaube an dich!')])}])}
 redeMenue(n,id==='kiki'?['Laden ansehen',openShop]:id==='alma'?['Salon ansehen',openSalon]:id==='mira'?['Pflanzenladen',openFlor]:null)}
// ---------- Coles Geschichte: beginnt, sobald Mira ihren Pflanzenladen hat ----------
const COLE=[null,
 {t:'Ein Funkeln am Strand',d:'Sprich mit Mira. Sie macht sich Sorgen.',o:()=>W.npcs.mira},
 {t:'Ein Funkeln am Strand',d:'Sieh am Strand im Osten nach, was dort gefunkelt hat.',o:()=>W.fund},
 {t:'Hilfe für den Fremden',d:'Bringe Mira die Zutaten für einen Kräutertee.',prog:()=>[[inv('flower'),3,'Blumen'],[inv('wood'),2,'Holz'],[inv('shell'),1,'Muschel']],take:{flower:3,wood:2,shell:1},who:'mira'},
 {t:'Hilfe für den Fremden',d:'Bringe dem Fremden am Strand den Kräutertee.',o:()=>W.fund},
 {t:'Ein neues Zuhause für Cole',d:'Bringe Cole am Strand Holz und Stein für sein Haus.',prog:()=>[[inv('wood'),12,'Holz'],[inv('stone'),6,'Stein']],take:{wood:12,stone:6},who:'cole'}];
const coleJetzt=()=>COLE[S.cole|0]||null;
function coleStart(){if(!S.cole&&S.villagers.includes('mira')){S.cole=1;save();if(GM.mode==='play')setTimeout(()=>toastText('Neue Geschichte: Mira möchte dir etwas erzählen.',1),5200)}}
function coleWeiter(){const c=coleJetzt();if(c&&c.take)for(const k in c.take)take(k,c.take[k]);S.cole++;save();refreshNPCs();staticCol();updQuest();sfx('fanfare');const n=coleJetzt();if(n)setTimeout(()=>toastText(n.d,1),300)}
function coleReden(n){const c=coleJetzt(),id=n.id;if(!c)return false;
 if(id==='mira'&&S.cole===1){dialog([Lw(id,'{name}, gut, dass du kommst! Ich habe die ganze Nacht kein Auge zugemacht.'),Lw(id,'Bei dem Sturm hat drüben am Strand im Osten etwas gefunkelt. Und dann hat ein Hund gebellt, ganz lange.'),Lw(id,'Ich traue mich allein nicht hin. Schaust du bitte nach?',[['Ich gehe sofort!',coleWeiter],['Später',()=>{}]])]);return true}
 if(id==='mira'&&S.cole===3&&stepOk(c)){dialog([Lw(id,'Du hast alles! Schnell, das Wasser kocht schon.'),Lw(id,'Blüten hinein, kurz ziehen lassen ... und in die Muschel füllen. Fertig!'),Lw(id,'Der Tee weckt selbst Bruno am Montagmorgen. Bring ihn dem Fremden, solange er warm ist!')],coleWeiter);return true}
 if(id==='cole'&&S.cole===5){if(stepOk(c)){dialog([Lw(id,'Das ist ja alles, was ich brauche! Du bist unglaublich, {name}.'),Lw(id,'Drüben an der zweiten Brücke ist ein schönes Plätzchen. Da baue ich. Mit lila Dach, damit mich jeder findet!'),Lw(id,'Nimm das hier, 500 Taler. Die waren im Koffer und sind sogar trocken geblieben. Und komm mich bald besuchen, ja?')],()=>fade(()=>{const k=W.npcs.cole;if(k){dyn.remove(k.ch);delete W.npcs.cole}S.villagers.includes('cole')||S.villagers.push('cole');coleWeiter();addMoney(500);plusF('cole',12);refreshBuildings();ausweichen();setTimeout(()=>toastText('Cole ist eingezogen! Er wohnt im Haus mit dem lila Dach.',1),700)}));return true}
  redeMenue(n,['Dein Haus',()=>dialog([Lw(id,`Mir fehlt noch etwas. ${c.prog().filter(([a,m])=>a<m).map(([a,m,l])=>`${l}: ${a}/${m}`).join(', ')}.`),Lw(id,'Mach dir keinen Stress. Disco und ich genießen so lange die Aussicht.')])]);return true}
 return false}
// Am Strand: der bewusstlose Fremde, sein Hund und die Reste des Bootes
function fundTun(){const f=W.fund;if(!f)return;P.rot=Math.atan2(f.x-P.x,f.z-P.z);
 if(S.cole===2)dialog([L0('Zwischen angespülten Planken liegt ein Mann im Sand. Er ist bewusstlos. Ein Hund sitzt neben ihm und fiept leise.'),L0('Seine Jacke ist voller Nieten. Das also hat so gefunkelt!',[['Atmung prüfen',()=>{swing('pick',1.1);dialog([L0('Er atmet ruhig und gleichmäßig. Zum Glück! Aber er ist ganz durchgefroren.'),L0('Mira kennt sich mit Kräutern aus. Ein warmer Tee würde ihm bestimmt helfen.')],coleWeiter)}],['Den Hund beruhigen',()=>{sfx('wuff');dialog([L0('Du streichelst den Hund. Auf dem Halsband steht „Disco“. Er stupst den Mann an und schaut dich bittend an.'),L0('Der Mann atmet ruhig, ist aber ganz durchgefroren. Mira kennt sich mit Kräutern aus. Ein warmer Tee würde ihm bestimmt helfen.')],coleWeiter)}]])]);
 else if(S.cole===3)dialog([L0('Er schläft noch tief und atmet ruhig. Bringe Mira 3 Blumen, 2 Holz und 1 Muschel, dann kocht sie einen Kräutertee.')]);
 else if(S.cole===4){swing('pick',1.1);dialog([L0('Du stützt seinen Kopf und gibst ihm vorsichtig einen Schluck Kräutertee ...'),L0('Seine Augenlider zucken. Er hustet und blinzelt in die Sonne!')],()=>fade(()=>{coleWeiter();const n=W.npcs.cole;if(n)n.talk=6;setTimeout(()=>{sfx('wuff');dialog([Lw('cole','Uff ... mein Kopf. Wo bin ich? Und warum schmeckt es hier nach Blumen?'),Lw('cole','Ein Sturm hat mein Boot erwischt. Das Letzte, was ich weiß: Disco hat mich an der Jacke gezogen.'),Lw('cole','Du hast mir das Leben gerettet, {name}! Ich bin Cole. Schmuckmacher, Glitzerfan und ab heute dein größter Fan.'),Lw('cole','Weißt du was? Ich glaube, der Sturm wollte, dass ich hier lande. Hilfst du mir, ein Haus zu bauen? Ich brauche 12 Holz und 6 Stein.')])},650)}))}}
function mkWrack(){return baked('wrack',g=>{const H=M(WOOD),D=M(DWOOD),pl=(l,x,y,z,ry,rx=0,rz=0,m=H)=>{const o=mesh(rbox(l,.055,.2,.018),m,x,y,z);o.rotation.set(rx,ry,rz);g.add(o)};
  pl(1.5,0,.06,0,.35,.08,.05);pl(1.2,.15,.1,.3,.1,-.1,.1,D);pl(1,-.35,.11,-.28,.8,.1,-.06);pl(.8,.55,.13,-.05,1.35,.15,.12,D);pl(.55,-.75,.05,.42,2.1,0,.05);
  const m=mesh(cyl(.035,.045,1.5,12),D,.1,.42,.1);m.rotation.set(.35,0,1.05);g.add(m);
  g.add(mesh(geo('segelR',()=>surf(14,18,(u,v,p,k,w)=>{const x=(v-.5)*.95,q=.1*Math.sin(v*9+u*4)*u;p.set(x+.1*u,.3-.2*u+.05*Math.sin(v*7+u*6)*(1-u)+q*.3,.2+u*(.72+.09*Math.sin(v*13)));const d=.86+.14*Math.sin(v*18+u*5);k.setRGB(d,v>.4&&v<.6?d*.55:d,v>.4&&v<.6?d*.7:d);w[0]=v;w[1]=u})),T('#fff2de','weave',{side:THREE.DoubleSide})));
  // Koffer mit Schmuck
  const L=T('#8a5230','leather'),gold=M('#e8b04a',{roughness:.3,metalness:.25});const k=new THREE.Group();k.position.set(-.85,.17,-.35);k.rotation.set(-.06,.6,.08);g.add(k);k.add(mesh(rbox(.52,.34,.2,.04),L));for(const x of[-.15,.15]){k.add(mesh(rbox(.05,.35,.212,.012),T('#5e3520','leather'),x));k.add(mesh(rbox(.045,.05,.02,.006),gold,x,.07,.108))}const h=mesh(tor(.07,.014,PI,8,16),T('#5e3520','leather'),0,.17,0);k.add(h);
  const F=['#c9a2ff','#45c3f0','#ffb03a','#2fc7a2','#ff7a8a'];for(let i=0;i<9;i++){const s=mesh(new THREE.OctahedronGeometry(.028+.008*(i%3)),M(F[i%5],{roughness:.2}),-.95+.13*Math.cos(i*2.3)*(1+i*.12),.035,-.02+.14*Math.sin(i*1.7)*(1+i*.1));s.rotation.set(i,i*2,0);g.add(s)}})}
function fundNeu(){const an=S.cole>1&&S.cole<6,liegt=an&&S.cole<5;
 if(W.wrack&&!an){dyn.remove(W.wrack);W.wrack=null}if(an&&!W.wrack){const w=W.wrack=mkWrack();w.position.set(25.1,hAt(25.1,4.9)+.02,4.9);w.rotation.set(0,.5,-.3);dyn.add(w)}
 if(W.fund&&!liegt){for(const o of[W.fund.ch,W.fund.dog]){dyn.remove(o);freeBaked(o)}W.fund=null}
 if(liegt&&!W.fund){const d=NPCDEF.cole,ch=fuss(buildChar(d.L,d.O),.52),dog=fuss(Object.assign(buildPet('dog',d.pet.c),{fein:true}),.3,.42),u=ch.userData,x=25,z=2.6,y=hAt(x,z);dyn.add(ch);dyn.add(dog);
  const s=ch.children.find(o=>o.material===FUSSM);if(s)s.visible=false;u.sit=2;u.ruhe=1;ch.rotation.order='YXZ';ch.rotation.set(.2-PI/2,PI/2,0);ch.position.set(x,y+.12,z);dog.position.set(23.75,hAt(23.75,3.55),3.55);dog.rotation.y=PI*.86;W.fund={ch,dog,x:24,z:2.6,t:0,b:2}}}
function updFund(dt){const f=W.fund;if(!f||P.in)return;const d=Math.hypot(P.x-f.x,P.z-f.z);if(d>30)return;f.t+=dt;f.ch.userData.lz=9;animChar(f.ch,f.t,false,false);animPet(f.dog,f.t,false,true,0,dt);
 f.b-=dt;if(f.b<0){f.b=d<4?6:3.2;if(d<11&&GM.mode==='play'&&!uiBusy())sfx('wuff');if(d>1)spark(23.7+rnd()*.5,1.35+rnd()*.3,2.5+rnd()*.3,'#fff6c8',{vy:.25,g:0,life:.9,s:.3})}}
// Nebenaufträge
const QPOOL=[['wood',3,8],['stone',3,6],['apple',2,5],['pear',2,5],['shell',2,5],['flower',3,6],['fish',1,3],['bug',1,2],['weed',2,4]];
function genQuest(){const q=pick(QPOOL);const n=q[1]+Math.floor(rnd()*(q[2]-q[1]+1));const unit=q[0]==='fish'?260:q[0]==='bug'?300:ITEMS[q[0]].p;return{it:q[0],n,rw:Math.max(150,Math.round(n*unit*1.7/10)*10),gift:rnd()<.5}}
const qHave=q=>q.it==='fish'?invCat('fish'):q.it==='bug'?invCat('bug'):inv(q.it);
const qName=q=>q.it==='fish'?'Fisch (egal welcher)':q.it==='bug'?'Schmetterling':ITEMS[q.it].n;
function qTake(q){if(q.it==='fish'||q.it==='bug'){let n=q.n;const ids=Object.keys(ITEMS).filter(k=>ITEMS[k].cat===q.it).sort((a,b)=>ITEMS[a].p-ITEMS[b].p);for(const k of ids)while(n>0&&inv(k)>0){take(k);n--}}else take(q.it,q.n)}
function giftRandom(){const cl=[];for(const sl in CL)for(const id in CL[sl]){const k=sl+':'+id;if(!CL[sl][id].special&&id!=='none'&&!S.clothes.includes(k))cl.push(k)}const fu=Object.keys(FURN).filter(k=>!FURN[k].special);
 if(cl.length&&rnd()<.5){const k=pick(cl);S.clothes.push(k);const [sl,id]=k.split(':');setTimeout(()=>toast(k,'Geschenk: '+CL[sl][id].n,1),200);return k}const k=pick(fu);give(k,1,true);setTimeout(()=>toast(k,'Geschenk: '+FURN[k].n,1),200);return k}
function ensureBoard(){while(S.board.length<3)S.board.push(genQuest())}

// ================= Lichterfest =================
const FEST={on:false,t:0,lock:0};
function startFest(){FEST.on=true;FEST.t=0;FEST.lock=0;toastText('Das Lichterfest beginnt!',1);sfx('fanfare');
 const pts=[[LH[0]+3,LH[1]+6],[LH[0]-3,LH[1]+6],[LH[0],LH[1]+8],[LH[0]+5,LH[1]+8],[LH[0]-2.6,LH[1]+8.2],[LH[0]+2.4,LH[1]+7.8],[LH[0]-4.6,LH[1]+9]];['holm',...S.villagers].forEach((k,i)=>{const n=W.npcs[k];if(n){n.fest=pts[i%pts.length];n.da=0;n.weg=null;n.heim=0}})}
function updFest(dt){if(!FEST.on)return;FEST.t+=dt;if(Math.random()<dt*2.4&&FEST.t<24){const x=LH[0]+(rnd()-.5)*16,z=LH[1]+1+rnd()*7,y=6.5+rnd()*4;firework(x,y,z);spark(x,1,z,'#ffe27a',{vy:y*1.1,g:-1,life:.8,s:.5})}
 if(FEST.t>26){FEST.on=false;for(const n of Object.values(W.npcs))if(n.fest){n.fest=null;n.weg=null;n.heim=1}S.villagers.includes('pip')||S.villagers.push('pip');refreshBuildings();
  dialog([Lw('holm','Was für ein wundervolles Fest! Lumina strahlt wieder – und das verdanken wir dir, {name}.'),Lw('holm','Als Dank bekommst du die Festkrone, das Festgewand, eine Sternlaterne, die Flechtzopf-Frisur und 3.000 Taler!'),Lw('pip','Juhuu! Ich bin Pip! Ich hab das Feuerwerk vom Boot aus gesehen und musste einfach herziehen!'),Lw('holm','Die Insel gehört jetzt euch allen. Genieß dein Inselleben!')],()=>{S.clothes.push('hat:crown','top:festive');S.hairs.includes('flecht')||S.hairs.push('flecht');give('starlamp',1,true);addMoney(3000);S.story++;save();updQuest();sfx('fanfare');toast('hat:crown','Festkrone & Festgewand erhalten!',1)})}}

// ================= Freundschaft, Liebe und Familie =================
// Verlieben kann man sich nur in Erwachsene (Alter hier eingetragen). Pip ist noch jung und kann, wie eigene Kinder, nur Freund sein.
const ALTER={holm:58,kiki:29,mira:27,bruno:36,alma:33,dawson:25,cole:27};
// Dawson und Cole bringen ihre Vorlieben fest mit, alle anderen werden ausgelost
const FESTE={dawson:{o:'schwul',mag:['flower','shell'],nein:'weed',thema:'musik',spass:'tanz'},cole:{mag:['stone','flower'],nein:'wood',thema:'kunst',spass:'witz'}};
const ORI={hetero:'Hetero',schwul:'Schwul',lesbisch:'Lesbisch',bi:'Bisexuell'};
const oriFuer=g=>g==='m'?['hetero','schwul','bi']:g==='w'?['hetero','lesbisch','bi']:['hetero','schwul','lesbisch','bi'];
const steht=(o,g,x)=>o==='bi'?true:o==='schwul'?x==='m':o==='lesbisch'?x==='w':g==='m'?x==='w':g==='w'?x==='m':x!=='d';
function meineOri(){const o=S.look.orient,g=S.look.g||'d';if(!o)return null;return oriFuer(g).includes(o)?o:g==='m'?'schwul':'lesbisch'}
const geschl=id=>NPCDEF[id].L.g;
const FSTUFE=[0,15,40,75,120,180],LSTUFE=[0,12,30,55,85,120];
const FNAME=['Noch fremd','Bekannt','Vertraut','Befreundet','Gut befreundet','Beste Freunde'],LNAME=['Kein Funke','Ein Funke','Schmetterlinge','Verliebt','Große Liebe','Seelenverwandt'];
const stufe=(p,T)=>{let i=0;while(i<5&&p>=T[i+1])i++;return i};
const THEMEN={sterne:'Sterne',meer:'Das Meer',kochen:'Kochen',kunst:'Kunst',handwerk:'Handwerk',tiere:'Tiere',musik:'Musik'};
const SPASS={witz:'Witz erzählen',tanz:'Zusammen tanzen',fangen:'Fangen spielen'};
const GABEN=['apple','pear','flower','shell','wood','stone','weed'];
const BED={h:['Hunger',11],g:['Gesellschaft',9],s:['Spaß',10]};
const H=3600e3;
function bez(id){let b=S.bez[id];if(!b){const m=GABEN.slice().sort(()=>rnd()-.5);b=S.bez[id]={f:0,l:0,mag:m.slice(0,2),nein:m[2],thema:pick(Object.keys(THEMEN)),spass:pick(Object.keys(SPASS)),w:{},n:{h:30+rnd()*35,g:30+rnd()*35,s:30+rnd()*35},t:now(),cd:{}};if(FESTE[id])Object.assign(b,FESTE[id]);save()}return b}
// Sexualität der Bewohner legt der Spieler selbst fest (Profil oder Übersicht bei „Freunde“), ausgelost wird nichts. In einer Beziehung bleiben nur Angaben wählbar, die zueinander passen
const oriGeht=(id,o)=>S.partner!==id||bez(id).o===o||steht(o,geschl(id),S.look.g||'d');
const oriChips=id=>`<div class="row" style="margin-top:8px">${oriFuer(geschl(id)).map(o=>`<button class="chip ${bez(id).o===o?'on':''}" data-oid="${id}" data-ori="${o}"${oriGeht(id,o)?'':' disabled style="opacity:.4"'}>${ORI[o]}</button>`).join('')}</div>`;
function oriTippen(b,dann){b.querySelectorAll('[data-ori]').forEach(e=>e.onclick=()=>{const id=e.dataset.oid,o=e.dataset.ori;if(!oriGeht(id,o))return;bez(id).o=o;sfx('tick');save();b.querySelectorAll(`[data-oid="${id}"]`).forEach(q=>q.classList.toggle('on',q===e));if(dann)dann()})}
function openOris(){openSheet('Sexualität der Bewohner',`<p style="color:var(--ink2);font-size:13.5px;margin:0 4px 10px">Du entscheidest, in wen sich die Bewohner verlieben können. Du kannst es jederzeit ändern.</p>`+Object.keys(W.npcs).filter(id=>ALTER[id]).map(id=>`<div class="card pro"><img src="${gesicht(id)}" alt=""><div><h3>${esc(NPCDEF[id].n)}</h3>${oriChips(id)}</div></div>`).join('')+`<button class="btn" id="oriZ">Zurück</button>`,b=>{b.scrollTop=0;oriTippen(b);b.querySelector('#oriZ').onclick=()=>{sfx('tick');openFreunde()}})}
const passt=id=>!!ALTER[id]&&!!bez(id).o&&!!meineOri()&&steht(bez(id).o,geschl(id),S.look.g||'d')&&steht(meineOri(),S.look.g||'d',geschl(id));
function bedarf(id,k){const b=bez(id);return clamp(b.n[k]-(now()-b.t)/H*BED[k][1],0,100)}
function fuell(id,k,n){const b=bez(id),v={};for(const q in BED)v[q]=bedarf(id,q);const alt=v[k];v[k]=Math.min(100,alt+n);b.n=v;b.t=now();return alt}
const bereit=(id,k,ms)=>now()-(bez(id).cd[k]||0)>ms;const merk=(id,k)=>{bez(id).cd[k]=now()};
const fSt=id=>stufe(bez(id).f,FSTUFE),lSt=id=>stufe(bez(id).l,LSTUFE);
const paarName=()=>S.partner?NPCDEF[S.partner].n:'';
const kinderMoeglich=()=>!!S.partner&&(S.look.g||'d')!==geschl(S.partner);
// Gleichgeschlechtliche Paare bekommen Kinder durch Samenspende oder Adoption
const wunschMoeglich=id=>S.partner===id&&(S.look.g||'d')===geschl(id)&&!!S.zus&&lSt(id)>=5&&!S.baby&&S.kinder.length<3;
const istKind=id=>!!NPCDEF[id].kind;
function herzen(n,k=8){const y=(P.in?0:gY(n.x,n.z))+(istKind(n.id)?1:1.45);for(let i=0;i<k;i++)spark((n.x+P.x)/2+(rnd()-.5)*.7,y+rnd()*.3,(n.z+P.z)/2+(rnd()-.5)*.4,'herz',{vx:(rnd()-.5)*.6,vy:.6+rnd()*.6,g:-.1,drag:.6,life:1.3+rnd()*.6,s:.22+rnd()*.12})}
function naeher(n,d){const a=Math.atan2(P.x-n.x,P.z-n.z),x=n.x+Math.sin(a)*d,z=n.z+Math.cos(a)*d;if(P.in||(walkE(x,z)>.1||onBridge(x,z))&&Math.abs(gY(x,z)-gY(P.x,P.z))<.3){P.x=x;P.z=z}P.sit=null;P.rot=a+PI;n.rot=a;n.talk=3.5;n.arm=n.armD=1.2;swing('umarm',1.2)}
function plusF(id,n){const b=bez(id),a=fSt(id);b.f=clamp(b.f+n,0,FSTUFE[5]);const z=fSt(id);save();if(n)setTimeout(()=>toastText(`Freundschaft mit ${NPCDEF[id].n} ${n>0?'+':'–'}${Math.abs(n)}`),150);if(z<=a||(b.fMax||0)>=z)return;b.fMax=z;
 let t='';if(z===1){b.w.thema=1;t=`${NPCDEF[id].n} spricht am liebsten über: ${THEMEN[b.thema]}`}else if(z===2){b.w.spass=1;t=`${NPCDEF[id].n} mag: ${SPASS[b.spass]}`}else if(z===3){b.w.mag=1;t=`Lieblingsgeschenke: ${b.mag.map(itemName).join(', ')}`}else if(z===4)setTimeout(giftRandom,900);else{addMoney(1000);t='Geschenk zur besten Freundschaft: 1.000 Taler'}
 setTimeout(()=>{sfx('fanfare');toastText(`Freundschaftsstufe ${z} mit ${NPCDEF[id].n}: ${FNAME[z]}!`,1);if(t)setTimeout(()=>toastText(t,1),900)},500);save()}
function plusL(id,n){if(!ALTER[id])return;const b=bez(id),a=lSt(id);b.l=clamp(b.l+n,0,LSTUFE[5]);const z=lSt(id);save();if(n)setTimeout(()=>toastText(`Liebe mit ${NPCDEF[id].n} ${n>0?'+':'–'}${Math.abs(n)}`),150);if(z>a)setTimeout(()=>{sfx('fanfare');toastText(`Liebesstufe ${z} mit ${NPCDEF[id].n}: ${LNAME[z]}!`,1)},500)}
const sag=(id,t,ch)=>dialog([Lw(id,t,ch)]);

// ---------- Gespräch ----------
function redeMenue(n,extra){const id=n.id,b=bez(id),d=NPCDEF[id];
 const tief=Object.keys(BED).sort((x,y)=>bedarf(id,x)-bedarf(id,y))[0],not=bedarf(id,tief)<30&&rnd()<.6?{h:'Mein Magen knurrt ganz schön laut ...',g:'Schön, dass du da bist. Ich war heute so viel allein.',s:'Puh, mir ist ein bisschen langweilig.'}[tief]:null;
 const gruss=d.kind?pick(['Hallo! Spielst du mit mir?','Guck mal, ich kann schon ganz hoch springen!','Ich hab dich lieb!','Was machen wir heute?']):S.partner===id&&rnd()<.6?pick(['Hallo, mein Schatz!','Da bist du ja! Ich habe gerade an dich gedacht.','Mit dir ist jeder Tag auf Lumina schön, {name}.']):id==='holm'?dayV<.3?'Nachts ist Kauz am wachsten – und ich leider auch. Die Sterne sind wunderschön heute.':pick(holmChat):id==='kiki'?pick(['Willkommen in Kikis Laden! Schau dich ruhig um.','Hallöchen! Heute ist alles frisch eingetroffen.','Schön, dass du da bist, {name}!']):id==='alma'?pick(['Willkommen im Salon Alma! Lust auf einen neuen Look, {name}?','Jeden Tag kommen neue Trendfrisuren rein. Schau immer mal wieder vorbei!']):pick(CHAT[id]);
 const ch=[];if(extra)ch.push(extra);ch.push(['Plaudern',()=>plaudern(n)]);if(!d.kind&&!(extra&&extra[2]))ch.push(['Aufgabe',()=>aufgabe(id)]);ch.push([d.kind?'Zeit verbringen':S.partner===id?'Liebe & Freundschaft':'Freundschaft',()=>openProfil(id,n)]);ch.push(['Tschüss',()=>{}]);
 sag(id,not||gruss,ch)}
function plaudern(n){const id=n.id,b=bez(id),r=Object.keys(THEMEN).filter(k=>k!==b.thema).sort(()=>rnd()-.5).slice(0,2),T=[b.thema,...r].sort(()=>rnd()-.5);n.talk=9;
 sag(id,'Oh, gern! Worüber wollen wir reden?',T.map(k=>[THEMEN[k],()=>{n.talk=4;const alt=fuell(id,'g',45),gut=k===b.thema;if(gut)b.w.thema=1;const p=alt>85?1:(alt<60?5:3)+(gut?3:0);sag(id,gut?pick(['Darüber könnte ich stundenlang reden! Du kennst mich wirklich gut.','Mein Lieblingsthema! Erzähl mir mehr davon.']):pick(['Aha, interessant. Darüber habe ich noch nie so nachgedacht.','Hm, ein schönes Thema. Danke für das nette Gespräch!']));plusF(id,p)}]))}
function aufgabe(id){const d=NPCDEF[id];let q=S.vreq[id];
 if(q&&q.it){if(qHave(q)>=q.n)return sag(id,`Oh, hast du ${q.n}× ${qName(q)} für mich?`,[['Ja, hier!',()=>{qTake(q);addMoney(q.rw);S.vreq[id]={cd:now()};const g=q.gift?giftRandom():null;sag(id,`Danke, danke! Hier sind ${q.rw} Taler${g?' und ein kleines Geschenk':''} für dich!`);sfx('coin');plusF(id,12);save()}],['Noch nicht',()=>{}]]);
  return sag(id,`Ich wünsche mir immer noch ${q.n}× ${qName(q)}. Kein Stress!`)}
 if(q&&now()-(q.cd||0)<90e3)return sag(id,'Gerade habe ich alles, was ich brauche. Frag mich gern später noch einmal!');
 q=S.vreq[id]=genQuest();save();sag(id,`Du möchtest mir helfen? Könntest du mir ${q.n}× ${qName(q)} besorgen? Ich gebe dir ${q.rw} Taler dafür!`)}

// ---------- Übersicht im Muschelfon ----------
const gesicht=id=>TH['npc:'+id]||(TH['npc:'+id]=(()=>{const h=buildChar(Object.assign({},NPCDEF[id].L),NPCDEF[id].O).userData.head,o=new THREE.Group();if(h.userData.wink)h.userData.face.material=h.userData.wink;h.position.set(0,0,0);o.add(h);return shoot(o,150,new THREE.Vector3(.4,.15,1.6))})());
const herzReihe=(n,c)=>`<span class="hz" style="color:${c}">${'♥\uFE0E'.repeat(n)}<s>${'♥\uFE0E'.repeat(5-n)}</s></span>`;
const status=id=>S.partner!==id?'':S.ehe?'verheiratet mit dir':S.zus?'ihr wohnt zusammen':'ihr seid ein Paar';
function oriFrage(dann){const g=S.look.g||'d';openSheet('Deine Sexualität',`<div class="card"><p>In wen kannst du dich verlieben? Du kannst das später jederzeit in der Garderobe ändern. Die Auswahl richtet sich nach dem Geschlecht deiner Figur.</p><div class="chips" style="margin-top:12px">${oriFuer(g).map(o=>`<button class="btn" data-o="${o}">${ORI[o]}</button>`).join(' ')}</div></div>`,b=>b.querySelectorAll('[data-o]').forEach(e=>e.onclick=()=>{S.look.orient=e.dataset.o;sfx('tick');save();dann()}))}
function openFreunde(){if(!meineOri())return oriFrage(openFreunde);const ids=Object.keys(W.npcs);
 openSheet('Freunde & Familie',(S.baby?`<div class="card"><h3>Nachwuchs unterwegs</h3><p>${S.baby.art==='adopt'?'Euer Adoptionsantrag läuft. Bald zieht ein Kind bei euch ein.':'Ihr erwartet ein Kind! Es dauert nicht mehr lange.'}</p></div>`:'')+ids.map(id=>`<button class="card frd" data-id="${id}"><img src="${gesicht(id)}" alt=""><span><b>${esc(NPCDEF[id].n)}</b><small>${esc(istKind(id)?'dein Kind':status(id)||FNAME[fSt(id)])}</small>${herzReihe(fSt(id),'#7f9f38')}${ALTER[id]&&bez(id).l>0?herzReihe(lSt(id),'#ef5d7e'):''}</span></button>`).join('')+`<p style="color:var(--ink2);font-size:13.5px;margin:4px 4px 0">Grüne Herzen zeigen Freundschaft, rosa Herzen Liebe.</p><button class="btn" id="oriB" style="margin-top:10px">Sexualität der Bewohner festlegen</button>`,b=>{b.querySelectorAll('.frd').forEach(e=>e.onclick=()=>{sfx('tick');openProfil(e.dataset.id)});b.querySelector('#oriB').onclick=()=>{sfx('tick');openOris()}})}
function openProfil(id,n){if(!meineOri()&&ALTER[id])return oriFrage(()=>openProfil(id,n));const b=bez(id),d=NPCDEF[id],f=fSt(id),l=lSt(id),erw=!!ALTER[id],ich=S.partner===id,q='<i>noch unbekannt</i>';
 const bis=(p,T,s)=>s>=5?prog(1,1,'Höchste Stufe'):prog(Math.floor(p-T[s]),T[s+1]-T[s],`Bis Stufe ${s+1}`).replace(/(\d+)\/(\d+)<\/span>/,'$1/$2 Punkte</span>');
 let h=`<div class="card pro"><img src="${gesicht(id)}" alt=""><div><h3>${esc(d.n)}</h3><p>${[erw?ALTER[id]+' Jahre':d.kind?'dein Kind':'noch jung',{m:'männlich',w:'weiblich',d:'divers'}[geschl(id)],status(id)].filter(Boolean).join(' · ')}</p></div></div>
 <div class="card"><h3>Freundschaft · Stufe ${f}</h3><p>${FNAME[f]} ${herzReihe(f,'#7f9f38')}</p>${bis(b.f,FSTUFE,f)}</div>`;
 if(erw&&(b.l>0||ich))h+=`<div class="card"><h3>Liebe · Stufe ${l}</h3><p>${LNAME[l]} ${herzReihe(l,'#ef5d7e')}</p>${bis(b.l,LSTUFE,l)}${tipp(id)?`<p style="margin-top:8px"><b>Als Nächstes:</b> ${tipp(id)}</p>`:''}</div>`;
 h+=`<div class="card"><h3>Bedürfnisse</h3>${Object.keys(BED).map(k=>prog(Math.round(bedarf(id,k)),100,BED[k][0]).replace('/100',' %')).join('')}</div>`;
 if(n){const A=aktionen(id,n);h+=`<div class="card"><h3>Was möchtest du tun?</h3><div class="akt">${A.map((a,i)=>`<button class="btn ${a[2]||''}" data-a="${i}">${a[0]}</button>`).join('')}</div></div>`;setTimeout(()=>{$('#shB').querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{sfx('tick');closeSheet();A[+e.dataset.a][1]()})},0)}
 else h+=`<p style="color:var(--ink2);font-size:13.5px;margin:0 4px 10px">Geh zu ${esc(d.n)} und sprich, um gemeinsam etwas zu machen.</p>`;
 h+=`<div class="card"><h3>Vorlieben</h3><p>Lieblingsthema: ${b.w.thema?THEMEN[b.thema]:q}<br>Macht am liebsten: ${b.w.spass?SPASS[b.spass]:q}<br>Lieblingsgeschenke: ${b.w.mag?b.mag.map(itemName).join(', '):q}<br>Mag nicht: ${b.w.nein?itemName(b.nein):q}</p></div>`;
 if(erw)h+=`<div class="card"><h3>Sexualität</h3><p>${b.o?'Du kannst sie jederzeit ändern.':'Noch nicht festgelegt. Wähle selbst aus.'}</p>${oriChips(id)}${ich?'<p style="margin-top:8px">Solange ihr ein Paar seid, geht nur, was zu euch passt.</p>':''}</div>`;
 openSheet(d.n,h,b=>oriTippen(b,()=>{const y=b.scrollTop;openProfil(id,n);b.scrollTop=y}))}
function tipp(id){const l=lSt(id),ich=S.partner===id;if(!ich&&!passt(id))return'';if(!ich)return l<3?'Ab Liebesstufe 3 könnt ihr ein Paar werden.':S.partner?'Du bist schon in einer Beziehung.':'Frag, ob ihr zusammen sein wollt.';if(!S.zus)return l<4?'Ab Liebesstufe 4 könnt ihr zusammenziehen.':S.built.house?'Ihr könnt zusammenziehen.':'Zum Zusammenziehen brauchst du dein eigenes Haus.';if(!S.ehe)return l<5?'Ab Liebesstufe 5 kannst du einen Antrag machen.':'Du kannst einen Heiratsantrag machen (1.000 Taler für die Ringe).';return wunschMoeglich(id)?'Über „Kinderwunsch“ könnt ihr eine Familie gründen.':''}
function aktionen(id,n){const b=bez(id),d=NPCDEF[id],f=fSt(id),l=lSt(id),ich=S.partner===id,A=[['Essen geben',()=>essen(n)],['Etwas unternehmen',()=>spass(n)],['Schenken',()=>schenken(n)]];
 if(f>=3||l>=1||d.kind)A.push(['Umarmen',()=>{naeher(n,.66);herzen(n,5);sfx('pop');const neu=bereit(id,'arm',60e3);if(neu){merk(id,'arm');fuell(id,'g',15)}setTimeout(()=>{if(neu)ich?plusL(id,3):plusF(id,3)},900)}]);
 if(d.kind){A.push(['Umbenennen',()=>nameKind(d.nr)]);return A}
 if(!ALTER[id])return A;
 if(!ich||l<5)A.push(['Flirten',()=>flirten(n),'love']);
 if(ich)A.push(['Küssen',()=>kuss(n,()=>{if(bereit(id,'kuss',60e3)){merk(id,'kuss');plusL(id,6)}}),'love']);
 if(!S.partner&&l>=3&&passt(id))A.push(['Zusammen sein?',()=>sag(id,'Du möchtest mir etwas sagen?',[['Willst du mit mir zusammen sein?',()=>{S.partner=id;S.ehe=S.zus=0;save();naeher(n,.6);herzen(n,16);dialog([Lw(id,'Ja! Ja, das möchte ich so gern! Ich habe mich längst in dich verliebt, {name}.')],()=>{sfx('fanfare');toastText(`Du und ${d.n} seid jetzt ein Paar!`,1);plusL(id,5)})}],['Ach, nichts',()=>{}]]),'love']);
 if(ich&&!S.zus&&l>=4&&S.built.house)A.push(['Zusammenziehen',()=>sag(id,'Hm? Du schaust so aufgeregt!',[['Zieh doch zu mir!',()=>{S.zus=1;save();heimNeu();herzen(n,12);dialog([Lw(id,'Zu dir? Oh, ich freue mich so! Ich packe sofort meine Sachen.')],()=>{sfx('fanfare');toastText(`${d.n} wohnt jetzt bei dir!`,1);plusL(id,5)})}],['Schon gut',()=>{}]]),'love']);
 if(ich&&S.zus&&!S.ehe&&l>=5)A.push(['Heiratsantrag',()=>antrag(n),'love']);
 if(ich&&S.zus&&l>=5&&P.in)A.push(['Gemeinsame Nacht',()=>nachtFrage(n),'love']);
 if(wunschMoeglich(id))A.push(['Kinderwunsch',()=>kinderwunsch(n),'love']);
 if(ich)A.push([S.ehe?'Scheiden lassen':'Schluss machen',()=>trennen(n),'alt']);
 return A}
function essen(n){const id=n.id,L=Object.keys(S.inv).filter(k=>S.inv[k]>0&&(k==='apple'||k==='pear'||['tomate','karotte','erdbeere'].includes(k)||ITEMS[k]&&(ITEMS[k].cat==='fish'||ITEMS[k].cat==='essen'))).sort((a,b)=>(ITEMS[b].cat==='essen')-(ITEMS[a].cat==='essen'));if(!L.length)return sag(id,'Das ist lieb! Aber du hast gerade gar nichts zu essen dabei. Obst, Fisch oder etwas Selbstgekochtes wäre toll.');
 openSheet('Essen geben',`<div class="grid">${L.map(k=>slot(k,S.inv[k])).join('')}</div>`,b=>b.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{const k=e.dataset.k;closeSheet();const v=bedarf(id,'h');if(v>90)return sag(id,'Puh, ich bin pappsatt. Vielleicht später!');const g=ITEMS[k].cat==='essen';take(k);fuell(id,'h',g?100:50);n.talk=4;if(g)n.froh=2.4;sag(id,g?pick([`${itemName(k)}, selbst gekocht? Das ist ja köstlich!`,'Mmh! Du kochst wirklich wunderbar!','So gut habe ich lange nicht gegessen. Danke dir!']):pick(['Mmh, das schmeckt herrlich! Danke!','Genau das habe ich gebraucht. Lecker!']));plusF(id,(v<60?6:2)+(g?5:0))}))}
function spass(n){const id=n.id,b=bez(id);n.talk=9;sag(id,'Au ja! Was machen wir?',Object.keys(SPASS).map(k=>[SPASS[k],()=>{const v=fuell(id,'s',50),gut=k===b.spass;if(gut)b.w.spass=1;n.talk=4;n.froh=2.4;swing('umarm',1.2);sparkle(n.x,(P.in?0:gY(n.x,n.z))+1.5,n.z,'#ffe27a',10);sfx('pop');const w={witz:'Hahaha! Der war gut, den muss ich mir merken!',tanz:'Eins, zwei, drei und Drehung! Du tanzt toll!',fangen:'Hab dich! Puh, du bist ganz schön schnell!'}[k];sag(id,w+(gut?' Das mache ich am allerliebsten!':''));plusF(id,v>85?1:(v<60?5:3)+(gut?3:0))}]))}
function schenken(n){const id=n.id,b=bez(id),L=Object.keys(S.inv).filter(k=>S.inv[k]>0&&ITEMS[k]);if(!L.length)return sag(id,'Ein Geschenk? Wie lieb von dir! Aber dein Rucksack ist ja ganz leer.');if(!bereit(id,'gabe',120e3))return sag(id,'Du verwöhnst mich ja! Heb dir das nächste Geschenk noch ein bisschen auf.');
 openSheet('Schenken',`<div class="grid">${L.map(k=>slot(k,S.inv[k])).join('')}</div>`,q=>q.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{const k=e.dataset.k;closeSheet();take(k);merk(id,'gabe');n.talk=4;const m=b.mag.includes(k),x=k===b.nein;if(m)b.w.mag=1;if(x)b.w.nein=1;if(m)herzen(n,8);sag(id,m?`${itemName(k)}! Das liebe ich! Woher wusstest du das?`:x?`Oh. ${itemName(k)} ... damit kann ich leider nicht so viel anfangen.`:pick(['Für mich? Danke, das ist nett von dir!','Wie aufmerksam! Vielen Dank.']));plusF(id,m?12:x?-3:5);if(b.l>0&&!x)setTimeout(()=>plusL(id,m?6:2),700)}))}
function flirten(n){const id=n.id,b=bez(id);if(!ALTER[id])return;
 if(S.partner&&S.partner!==id)return sag(id,`Du bist doch mit ${paarName()} zusammen. Lass uns einfach gute Freunde sein, ja?`);
 if(fSt(id)<2)return sag(id,'Hihi, danke! Aber wir kennen uns noch kaum. Lass uns erst einmal Freunde werden. (Ab Freundschaftsstufe 2)');
 if(!b.o)return openSheet(`In wen verliebt sich ${NPCDEF[id].n}?`,`<div class="card"><p>Lege die Sexualität von ${esc(NPCDEF[id].n)} fest. Du kannst sie später im Profil ändern.</p>${oriChips(id)}</div>`,q=>oriTippen(q,()=>{closeSheet();flirten(n)}));
 if(!passt(id))return sag(id,steht(b.o,geschl(id),S.look.g||'d')?'Das schmeichelt mir. Aber ich glaube, dein Herz schlägt für jemand anderen. Bleiben wir Freunde?':`Das ist wirklich lieb von dir. Aber ich bin ${ORI[b.o].toLowerCase()}, daraus wird leider nichts. Ich habe dich trotzdem sehr gern!`);
 n.talk=4;if(!bereit(id,'flirt',45e3))return sag(id,'Du bringst mich ja ganz durcheinander! Gib mir einen Moment.');merk(id,'flirt');herzen(n,6);sfx('pop');sag(id,lSt(id)<2?pick(['Oh! Jetzt werde ich ganz rot.','Das hat noch nie jemand so schön gesagt.','Dein Lächeln ist wirklich ansteckend, {name}.']):pick(['Wenn du mich so ansiehst, kribbelt es im Bauch.','Bleib noch ein bisschen bei mir, ja?','Ich habe heute schon oft an dich gedacht.']));plusL(id,6)}
function kuss(n,dann){naeher(n,.55);setTimeout(()=>{herzen(n,14);sfx('pop')},450);setTimeout(()=>dann&&dann(),1300)}
function antrag(n){const id=n.id;if(S.money<1000)return sag(id,'Du suchst etwas in deiner Tasche? (Für die Ringe brauchst du 1.000 Taler.)');
 dialog([Lw('me','Mit dir ist jeder Tag auf Lumina ein Geschenk.'),Lw(id,'Oh ... was hast du da in der Hand?',[['Willst du mich heiraten?',()=>{addMoney(-1000);herzen(n,20);dialog([Lw(id,'Ja! Tausendmal ja! Komm, wir feiern gleich auf dem Hauptplatz, mit allen zusammen!')],hochzeit)}],['Noch nicht',()=>{}]])])}
// ---------- Trennung ----------
function trennen(n){const id=n.id,e=S.ehe;sag(id,e?'Du schaust so ernst. Was ist los?':'Ist alles in Ordnung?',[[e?'Ich möchte die Scheidung':'Ich möchte Schluss machen',()=>dialog([L0(`Bist du sicher? Eure Liebe beginnt dann wieder bei null${S.zus?`, und ${NPCDEF[id].n} zieht aus`:''}.${S.kinder.length?' Deine Kinder bleiben bei dir.':''}`),Object.assign(L0('Das lässt sich nicht rückgängig machen.'),{ch:[[e?'Ja, scheiden lassen':'Ja, Schluss machen',()=>{const b=bez(id);S.partner=null;S.ehe=S.zus=0;b.l=0;b.f=Math.min(b.f,FSTUFE[3]);b.fMax=5;save();heimNeu();sag(id,'Das tut weh. Aber ich verstehe dich. Vielleicht können wir irgendwann wieder Freunde sein.');toastText(e?`Du und ${NPCDEF[id].n} seid geschieden.`:`Du und ${NPCDEF[id].n} habt euch getrennt.`,1)}],['Nein, doch nicht',()=>sag(id,'Puh, jetzt hast du mir einen Schreck eingejagt. Schön, dass du bleibst.')]]})])],['Alles gut!',()=>{}]])}
// ---------- Hochzeit auf dem Hauptplatz ----------
const HOCH={on:false,t:0};
function hochzeit(){const id=S.partner,n=W.npcs[id];if(!n)return;S.ehe=1;save();const Z=BRUNNEN.z+BRUNNEN.r+1.35;
 fade(()=>{P.in=false;P.sit=null;setTool(null);P.x=-.42;P.z=Z;P.rot=PI/2;P.mv=0;CAMR.yaw=CAMR.yawT=0;CAMR.pitch=CAMR.pitchT=.5;camSnap=1;$('#dWall').classList.add('hide');$('#dFloor').classList.add('hide');HOCH.on=true;HOCH.t=0;
  const pl=(m,x,z,sx,sz)=>{m.drin=false;m.x=x;m.z=z;m.fest=[x,z];m.schau=[sx,sz]};pl(n,.42,Z,-.42,Z);const red=id==='holm'?W.npcs.kiki:W.npcs.holm;if(red)pl(red,0,Z-.8,0,Z+2);
  Object.values(W.npcs).filter(m=>m!==n&&m!==red).forEach((m,i)=>{const s=i%2?1:-1,k=i>>1;pl(m,s*(1.75+k*.55),Z-.35+k*.75,0,Z)});
  const w=red?red.id:null,R=t=>w?Lw(w,t):L0(t);
  setTimeout(()=>dialog([R(`Liebe Inselgemeinschaft! Wir feiern heute die Liebe von {name} und ${NPCDEF[id].n}.`),R(`{name}, möchtest du ${NPCDEF[id].n} lieben, ehren und immer das letzte Stück Kuchen teilen?`),Lw('me','Ja, ich will!'),Lw(id,'Und ich will auch! Von ganzem Herzen!'),R('Dann seid ihr ab heute verheiratet. Ihr dürft euch küssen!')],()=>{n.arm=n.armD=1.2;swing('umarm',1.2);herzen(n,26);sfx('fanfare');toastText(`Du und ${NPCDEF[id].n} seid verheiratet!`,1);plusL(id,20);HOCH.t=.001}),900)})}
function updHoch(dt){if(!HOCH.on||!HOCH.t)return;HOCH.t+=dt;if(rnd()<dt*1.6)firework((rnd()-.5)*12,6.5+rnd()*3,-6-rnd()*4);if(rnd()<dt*5){const n=W.npcs[S.partner];n&&herzen(n,1)}if(HOCH.t>9){HOCH.on=false;for(const n of Object.values(W.npcs))n.fest=n.schau=null}}
// ---------- Gemeinsame Nacht: Kuss, Abblende, Haus bei Nacht mit Herzen über dem Dach, dann Morgen ----------
const NACHT={on:false,t:0,kind:0};
function nachtFrage(n){const id=n.id;if(!ALTER[id]||S.partner!==id||lSt(id)<5||!S.zus)return;if(!alleRaeume().some(r=>r.items.some(o=>o.id==='bed')))return sag(id,'Dafür bräuchten wir erst einmal ein Bett im Haus.');
 if(Object.keys(BED).reduce((a,k)=>a+bedarf(id,k),0)/3<25)return sag(id,'Heute nicht, mein Schatz. Ich fühle mich nicht so gut. Kümmern wir uns erst um das, was mir fehlt?');if(!bereit(id,'nacht',180e3))return sag(id,'Du bist süß. Aber jetzt brauche ich erst mal eine Pause!');
 const los=k=>()=>kuss(n,()=>nacht(n,k)),frei=kinderMoeglich()&&!S.baby&&S.kinder.length<3;
 sag(id,frei?'Komm her, mein Schatz. Wollen wir heute Nacht ... auch versuchen, ein Kind zu bekommen?':'Komm her, mein Schatz. Diese Nacht gehört nur uns beiden.',frei?[['Ja, mit Kinderwunsch',los(1)],['Nur wir beide',los(0)],['Lieber nur kuscheln',()=>{naeher(n,.6);herzen(n,8);plusL(id,2)}]]:[['Ja',los(0)],['Lieber nur kuscheln',()=>{naeher(n,.6);herzen(n,8);plusL(id,2)}]])}
function nacht(n,kind){const id=n.id;merk(id,'nacht');P.lock=1;fade(()=>{NACHT.on=true;NACHT.t=0;NACHT.kind=kind;NACHT.id=id;NACHT.p=[P.x,P.z];P.in=false;P.x=POS.house[0];P.z=POS.house[1]+2.4;P.ch.visible=false;camSnap=1;$('#hud').classList.add('hide')})}
function updNacht(dt){if(!NACHT.on)return;NACHT.t+=dt;const h=POS.house;if(NACHT.t>.8&&rnd()<dt*5)spark(h[0]+(rnd()-.5)*2.2,LAND+3.9+rnd()*.5,h[1]+.5+(rnd()-.5),'herz',{vx:(rnd()-.5)*.4,vy:.7+rnd()*.5,g:-.05,drag:.4,life:2,s:.4+rnd()*.25});
 if(NACHT.t>6.5&&!NACHT.aus){NACHT.aus=1;fade(()=>{NACHT.on=false;NACHT.aus=0;P.in=true;P.x=NACHT.p[0];P.z=NACHT.p[1];P.ch.visible=true;camSnap=1;$('#hud').classList.remove('hide');const id=NACHT.id;fuell(id,'g',60);fuell(id,'s',40);const ja=NACHT.kind&&kinderMoeglich()&&rnd()<.5;if(ja)S.baby={t:now()+4*60e3};save();
  setTimeout(()=>dialog([L0('Am nächsten Morgen ...'),Lw(id,'Guten Morgen, mein Schatz. Hast du gut geschlafen?'),...(ja?[Lw(id,'Ich habe eine wunderbare Neuigkeit: Wir bekommen ein Kind!')]:[])],()=>{plusL(id,8);if(ja){sfx('fanfare');toastText('Ihr erwartet ein Kind!',1)}}),500)})}}
// ---------- Kinder ----------
const KNAMEN={m:['Finn','Leo','Emil','Noah','Theo'],w:['Lina','Ella','Frida','Nora','Marie']};
function kinderDef(){for(const k in NPCDEF)if(NPCDEF[k].kind)delete NPCDEF[k];(S.kinder||[]).forEach((k,i)=>{NPCDEF['kind'+i]={n:k.n,col:'#e9a23c',pitch:640,home:[[-4.7,9.2],[-8.9,9.4],[-6.4,10.4]][i],range:1.8,L:Object.assign({},k.L,{gear:{s:.6}}),O:k.O,kind:1,nr:i}})}
function kinderwunsch(n){const id=n.id;if(!wunschMoeglich(id))return;const los=(art,min,t,m)=>()=>{S.baby={t:now()+min*60e3,art};save();naeher(n,.6);herzen(n,16);dialog([Lw(id,t)],()=>{sfx('fanfare');toastText(m,1);plusL(id,5)})};
 sag(id,'Ein Kind? Mit dir? Das wünsche ich mir auch schon so lange! Welchen Weg wollen wir gehen?',[['Durch eine Samenspende',los('spende',4,'Dann holen wir uns Hilfe in der Kinderwunschpraxis auf dem Festland. Ich bin so aufgeregt!','Ihr erwartet ein Kind!')],['Ein Kind adoptieren',los('adopt',3,'Irgendwo wartet ein Kind auf ein Zuhause wie unseres. Ich schreibe gleich den Brief!','Euer Adoptionsantrag ist unterwegs!')],['Noch nicht',()=>{}]])}
function geburt(){const ad=!!S.baby&&S.baby.art==='adopt',e=S.partner,g=pick(['m','w']),el=e?NPCDEF[e].L:S.look,a=S.look,i=S.kinder.length;S.baby=null;const n=pick(KNAMEN[g].filter(x=>!S.kinder.some(k=>k.n===x)));
 S.kinder.push({n,L:{g,skin:pick([a.skin,el.skin]),hair:g==='m'?pick(['kurz','wuschel','seite']):pick(['bob','zopf','lang']),hairC:pick([a.hairC,el.hairC]),eyes:pick(['rund','froh','funkel']),eyeC:pick([a.eyeC,el.eyeC]),beard:'none',acc:'none',body:'normal'},O:{hat:'none',top:pick(['tee','teem','stripe']),bot:'shorts',shoe:pick(['sneaker','rain'])}});if(ad)Object.assign(S.kinder[i].L,{skin:pick(SKINS),hairC:pick(HAIRC.slice(0,5)),eyeC:pick(EYEC)});kinderDef();refreshNPCs();save();sfx('fanfare');
 dialog([L0(`${ad?'Heute zieht euer Kind bei euch ein':'Euer Kind ist da'}! Es ist ein ${g==='m'?'Junge':'Mädchen'}.`),...(e?[Lw(e,(ad?'Willkommen zu Hause, kleiner Schatz!':'Schau nur, diese kleinen Händchen!')+' Wie wollen wir unser Kind nennen?')]:[])],()=>nameKind(i))}
function nameKind(i){const k=S.kinder[i];openSheet('Name deines Kindes',`<div class="card"><div class="lbl" style="margin-top:0">Name</div><input class="txt" id="knm" maxlength="12" value="${esc(k.n)}" autocomplete="off"><div class="row" style="margin-top:12px"><button class="btn" id="kok">Speichern</button></div></div>`,b=>{b.querySelector('#kok').onclick=()=>{const v=b.querySelector('#knm').value.trim().slice(0,12);if(v)k.n=NPCDEF['kind'+i].n=v;save();closeSheet();toastText(`${k.n} gehört jetzt zu deiner Familie!`,1)}})}
// ---------- Wohnen: Partner und Kinder leben in deinem Haus ----------
const wohnt=id=>NPCDEF[id].kind||S.zus&&S.partner===id;
function heimNeu(){for(const n of Object.values(W.npcs)){const d=NPCDEF[n.id];if(d.fixed||d.kind)continue;n.home=wohnt(n.id)?[-4.9,8.9]:d.home||[POS[n.id][0],POS[n.id][1]+3.2];n.wait=0;n.tx=n.home[0];n.tz=n.home[1]}}
// Wechselt mit dir zwischen Haus und Insel. Gibt true zurück, solange die Person drinnen ist
function drinnen(n,dt){if(P.in&&wohnt(n.id)&&(n.raum||'eg')!==RAUM&&(n.nachT=(n.nachT||0)-dt)<0){const t=RAKT.d.find(d=>d.to===n.durch)||RAKT.d[0];n.raum=RAUM;n.an=t}const soll=P.in&&!!wohnt(n.id)&&(n.raum||'eg')===RAUM;if(soll!==!!n.drin){n.drin=soll;n.weg=null;n.blick=undefined;const i=NPCDEF[n.id].kind?NPCDEF[n.id].nr+1:0;if(soll){const [x,z]=[[1.5,1],[-1.6,1.4],[2.2,2.2],[-2.4,.2]][i];n.x=n.tx=RX+x;n.z=n.tz=RZ+z;if(n.an){n.x=n.tx=n.an.wx-n.an.nx*.5;n.z=n.tz=n.an.wz-n.an.nz*.5;if(Math.hypot(P.x-n.x,P.z-n.z)<.95){const s=P.x-n.x+P.z-n.z>0?-1:1;if(n.an.nx)n.z=n.tz=n.z+s*1.05;else n.x=n.tx=n.x+s*1.05}n.ch.rotation.y=n.rot=Math.atan2(-n.an.nx,-n.an.nz)}n.wait=2;{const N=netz(0),q=freiBei(N,n.x,n.z,20);if(q){[n.x,n.z]=mitte(N,...q);n.tx=n.x;n.tz=n.z}}if(n.an){n.wait=.4;n.an=null}}else{const h=NPCDEF[n.id].fixed||n.home;n.x=n.tx=h[0];n.z=n.tz=h[1];n.wait=2}if(n.ch.userData.owl)n.ch.userData.owl.visible=!soll;if(W.pets)for(const p of W.pets)if(p.owner===n.id&&!p.def.sit){p.x=n.x+.6;p.z=n.z+.4}}return n.drin}
function lebDrin(n,dt){const nah=Math.max(1.3,abstand(n.ch,P.ch)+.2),N=netz(0);if(!begeh(N,...zelle(N,n.x,n.z))){const q=freiBei(N,n.x,n.z,20);if(q){const [x,z]=mitte(N,...q);n.x=lerp(n.x,x,Math.min(1,dt*6));n.z=lerp(n.z,z,Math.min(1,dt*6));n.weg=null}}
 if(n.talk>0||Math.hypot(P.x-n.x,P.z-n.z)<nah){n.weg=null;drehZu(n,Math.atan2(P.x-n.x,P.z-n.z),Math.min(1,dt*5));return false}n.wait-=dt;if(n.wait>0){if(n.blick!==undefined)drehZu(n,n.blick,1-Math.exp(-dt*3));return false}
 const g=geh(n,dt,n.tx,n.tz,1.1);if(g<=0||n.staut>1.5){n.staut=0;n.weg=null;n.wait=2+rnd()*5;n.blick=blickFrei(n);for(let i=0;i<14;i++){const x=RX+(rnd()-.5)*6,z=RZ+(rnd()-.5)*6;if(begeh(N,...zelle(N,x,z))&&!leute(n).some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+.2)){n.tx=x;n.tz=z;break}}}return g===1}
function armPose(n,dt){const u=n.ch.userData;if(n.arm>0){n.arm-=dt;const s=Math.sin(PI*clamp(1-n.arm/n.armD,0,1));u.arms.forEach(a=>a.rotation.x=lerp(a.rotation.x,-1.35,s))}if(n.froh>0){n.froh-=dt;const y=Math.abs(Math.sin(n.froh*6))*.16;n.ch.position.y+=y;u.arms.forEach((a,i)=>{a.rotation.z=(i?-1:1)*(-.9-.5*Math.sin(n.froh*9))})}}
function updFamilie(){if(S.baby&&now()>S.baby.t&&GM.mode==='play'&&!uiBusy()&&!FEST.on&&!HOCH.on&&!NACHT.on&&!P.lock&&!DECO.on&&FISH.ph==='idle'&&S.kinder.length<3)geburt()}

// ================= HUD & Toasts =================
function toast(k,txt,big){const d=document.createElement('div');d.className='toast'+(big?' big':'');d.innerHTML=`<img src="${thumb(k)}" alt="">${esc(txt)}`;$('#toasts').appendChild(d);setTimeout(()=>d.remove(),big?3200:1900);if(!big)sfx('pick')}
function toastText(txt,big){const d=document.createElement('div');d.className='toast'+(big?' big':'');d.style.paddingLeft='16px';d.textContent=txt;$('#toasts').appendChild(d);setTimeout(()=>d.remove(),big?3200:2200)}
const DAYS=['So','Mo','Di','Mi','Do','Fr','Sa'],MON=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
function updHud(){$('#mval').textContent=S.money.toLocaleString('de-DE');const d=new Date();$('#ctime').textContent=d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});$('#cdate').textContent=`${DAYS[d.getDay()]}, ${d.getDate()}. ${MON[d.getMonth()]}`}
// Alles, was gerade auf dich wartet: Überschrift, Hinweis wohin, Ort für die Karte
function meldungen(){const s=cur(),L=[];if(s.prog&&stepOk(s))L.push({t:`Auftrag „${s.t}“ ist geschafft`,d:`Sprich mit ${NPCDEF[s.who].n}, um ihn abzuschließen.`,o:()=>W.npcs[s.who]});
 const co=coleJetzt();if(co&&(!co.prog||stepOk(co)))L.push({t:co.prog?`„${co.t}“: Du hast alles beisammen`:co.t,d:co.prog?`Sprich mit ${NPCDEF[co.who].n}.`:co.d,o:co.o||(()=>W.npcs[co.who])});
 const b=S.board.filter(q=>qHave(q)>=q.n).length;if(b)L.push({t:b>1?`${b} Wünsche am Schwarzen Brett sind erfüllbar`:'Ein Wunsch am Schwarzen Brett ist erfüllbar',d:'Gib die Sachen am Brett auf dem Hauptplatz ab.',o:()=>({x:POS.board[0],z:POS.board[1]})});
 for(const v in S.vreq){const q=S.vreq[v];if(NPCDEF[v]&&W.npcs[v]&&q&&q.it&&qHave(q)>=q.n)L.push({t:`Du hast alles für den Wunsch von ${NPCDEF[v].n}`,d:`Sprich mit ${NPCDEF[v].n} und tippe auf „Aufgabe“.`,o:()=>W.npcs[v]})}return L}
function updQuest(){const s=cur().final&&coleJetzt()||cur();$('#qt').textContent=s.t;$('#qp').innerHTML=s.prog?s.prog().map(([c,m,l])=>`<div class="${c>=m?'ok':''}">${c>=m?'✓':'•'} ${esc(l)}: ${Math.min(c,m)}/${m}</div>`).join(''):esc(s.d);
 $('#pdot').classList.toggle('hide',!meldungen().length)}

// ================= Menüs =================
// Blättern in Fenstern: Übernimmt der Browser das Wischen nicht selbst (sonst meldet er pointercancel), scrollt das Spiel mit Nachlauf
{const box=$('#sheet .sh-in'),B=$('#shB');let w=null,lauf=0;const mehr=()=>box.classList.toggle('mehr',B.scrollTop+B.clientHeight<B.scrollHeight-6);B.addEventListener('scroll',mehr,{passive:true});addEventListener('resize',mehr);new MutationObserver(mehr).observe(B,{childList:true});new ResizeObserver(mehr).observe(B);
 box.addEventListener('pointercancel',()=>{w=null});
 box.addEventListener('touchstart',e=>{cancelAnimationFrame(lauf);const q=e.touches[0];w=e.touches.length>1||e.target.closest('input,textarea,select')?null:{x:q.clientX,y:q.clientY,ly:q.clientY,top:B.scrollTop,n:0,v:0,t:performance.now(),an:false}},{passive:true});
 box.addEventListener('touchmove',e=>{if(!w)return;const q=e.touches[0],dy=q.clientY-w.y,t=performance.now();w.n++;if(!w.an){if(Math.abs(B.scrollTop-w.top)>1||Math.abs(q.clientX-w.x)>Math.abs(dy)+12){w=null;return}if(w.n<3||Math.abs(dy)<14)return;w.an=true;w.ly=q.clientY;w.t=t;return}
  const d=w.ly-q.clientY;B.scrollTop+=d;w.v=.6*w.v+.4*d/Math.max(4,t-w.t);w.ly=q.clientY;w.t=t},{passive:true});
 box.addEventListener('touchend',()=>{const q=w;w=null;if(!q||!q.an||performance.now()-q.t>90)return;let v=clamp(q.v,-3,3),t=performance.now();const f=n=>{const d=Math.min(40,n-t);t=n;B.scrollTop+=v*d;v*=Math.exp(-d/280);if(Math.abs(v)>.02&&(v<0?B.scrollTop>0:B.scrollTop+B.clientHeight<B.scrollHeight-1))lauf=requestAnimationFrame(f)};lauf=requestAnimationFrame(f)},{passive:true})}
function openSheet(t,html,mount){$('#shX').classList.remove('hide');$('#sheet .sh-in').classList.toggle('neues',t==='Neues');$('#shT').textContent=t;$('#shB').innerHTML=html;$('#sheet').classList.remove('hide');mount&&mount($('#shB'));sfx('open')}
function closeSheet(){if(GM.mode==='create')return;$('#sheet').classList.add('hide')}
$('#shX').onclick=closeSheet;$('#sheet').addEventListener('pointerdown',e=>{if(e.target.id==='sheet')closeSheet()});
// ---------- Schreibbrett ----------
// Im Querformat verdeckt die Bildschirmtastatur fast alles. Auf Touch-Geräten schreibt man deshalb in einem Feld am oberen Rand, der Text landet direkt im eigentlichen Feld.
const TIPP={el:null,alt:''},TIPPT={nm:'Wie heißt du?',pnm:'Wie soll dein Haustier heißen?',knm:'Wie soll dein Kind heißen?',xi:'Code deines Spielstands einfügen'};
const tippFeld=t=>TOUCH&&t&&t.matches&&t.matches('input.txt:not(#tippI),textarea.txt')&&!t.readOnly?t:null;
function tippAuf(el){if(TIPP.el===el)return;TIPP.el=el;TIPP.alt=el.value;const i=$('#tippI');$('#tippL').textContent=TIPPT[el.id]||'Text eingeben';if(el.maxLength>0)i.maxLength=el.maxLength;else i.removeAttribute('maxlength');i.value=el.value;$('#tipp').classList.remove('hide');tippOben();i.focus({preventScroll:true});try{i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}
function tippZu(){const el=TIPP.el;if(!el)return;TIPP.el=null;$('#tipp').classList.add('hide');$('#tippI').blur();if(!el.value.trim())el.value=TIPP.alt;el.dispatchEvent(new Event('change'));scrollTo(0,0)}
// Schiebt iOS die Seite beim Öffnen der Tastatur, bleibt das Brett trotzdem im sichtbaren Bereich
function tippOben(){if(!TIPP.el)return;scrollTo(0,0);const v=window.visualViewport;$('#tippB').style.marginTop=(v?Math.max(0,v.offsetTop):0)+'px'}
document.addEventListener('mousedown',e=>{if(tippFeld(e.target)||e.target.id==='tipp'||e.target.id==='tippO')e.preventDefault()});
document.addEventListener('click',e=>{const f=tippFeld(e.target);if(f)tippAuf(f)});
document.addEventListener('focusin',e=>{const f=tippFeld(e.target);if(f)tippAuf(f)});
$('#tippI').addEventListener('input',()=>{if(TIPP.el)TIPP.el.value=$('#tippI').value});
$('#tippI').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();tippZu()}});
$('#tippI').addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==$('#tippI'))tippZu()},80));
$('#tippO').onclick=tippZu;$('#tipp').addEventListener('click',e=>{if(e.target.id==='tipp')tippZu()});
if(window.visualViewport)for(const k of['resize','scroll'])visualViewport.addEventListener(k,tippOben);
const ICONS={haus:'<path d="m3 11 9-7 9 7"/><path d="M5.500 9.500V20h13V9.500M10 20v-6h4v6"/>',bag:'<path d="M6 8h12l-1.2 12H7.2z"/><path d="M9 8a3 3 0 0 1 6 0"/>',list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
 shirt:'<path d="M8 4 4 7l2 4 2-1v10h8V10l2 1 2-4-4-3c-.8 1.8-2.2 2.6-4 2.6S8.8 5.8 8 4z"/>',sofa:'<path d="M4 11v6h16v-6M6 11V8h12v3M3 11h3v4H3zM18 11h3v4h-3zM5 17v2M19 17v2"/>',
 map:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 herz:'<path d="M12 20s-7.5-4.6-9-9.3C1.9 7 4.2 4.2 7.2 4.2c2 0 3.7 1.100 4.800 2.900 1.100-1.800 2.800-2.900 4.800-2.900 3 0 5.300 2.800 4.200 6.500C19.500 15.400 12 20 12 20z"/>',
 paw:'<circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="6.5" r="1.8"/><circle cx="17" cy="9" r="1.8"/><path d="M8 16c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5c0 1.6-1.2 2.5-2.5 2.5h-3C9.2 18.5 8 17.6 8 16z"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14"/><circle cx="12" cy="17.2" r=".6"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>'};
const svgI=(k)=>`<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>`;
function openPhone(){if(GM.mode!=='play'||NACHT.on||HOCH.on&&!HOCH.t||!$('#dlg').classList.contains('hide'))return;const apps=[['bag','Rucksack','#e69a3c',openInv],['list','Aufträge','#4fa894',openQuests],['herz','Freunde','#ef6f86',openFreunde],['shirt','Garderobe','#e5788c',openWardrobe],['paw','Haustier','#b9743c',openPetApp],['sofa','Deko','#d5592f',()=>decoStart()],...(S.built.house?[['haus','Haus','#6f8fb8',()=>openHaus()]]:[]),['book','Sammlung','#c9666a',openDex],['map','Karte','#7f9f38',openMap],['gear','Optionen','#9a7a5c',openSettings],['help','Hilfe','#d9a441',openHelp]];
 const M=meldungen();openSheet('Muschelfon',M.map(m=>`<button class="card meld"><u></u><span><b>${esc(m.t)}</b>${esc(m.d)}</span></button>`).join('')+`<div class="apps">${apps.map((a,i)=>`<button class="app" data-i="${i}"><i style="background:${a[2]}">${svgI(a[0])}${M.length&&a[0]==='list'?`<u>${M.length}</u>`:''}</i>${a[1]}</button>`).join('')}</div><div class="card" style="margin-top:8px"><h3>${esc(S.name)}</h3><p>${{m:'Bewohner von Lumina',w:'Bewohnerin von Lumina',d:'Lebt auf Lumina'}[S.look.g||'d']} · ${S.stats.fish} Fische geangelt · ${S.stats.bugs} Schmetterlinge gefangen</p></div>`,b=>{b.querySelectorAll('.app').forEach(el=>el.onclick=()=>{sfx('tick');apps[+el.dataset.i][3]()});b.querySelectorAll('.meld').forEach(el=>el.onclick=()=>{sfx('tick');openMap()})})}
function slot(k,cnt,extra='',on=''){return `<button class="slot ${on}" data-k="${esc(k)}"><img src="${thumb(k)}" alt="">${esc(itemName(k))}${cnt>1?`<span class="n">${cnt}</span>`:''}${extra}</button>`}
function openInv(){const cats=[['saat','Samen & Setzlinge <small style="font:700 13px Nunito;color:var(--ink2)">– antippen zum Pflanzen</small>'],['essen','Gerichte <small style="font:700 13px Nunito;color:var(--ink2)">– antippen zum Essen</small>'],['zutat','Zutaten'],['res','Rohstoffe'],['fish','Fische'],['bug','Schmetterlinge']];let h='';
 const tools=Object.keys(S.tools);if(tools.length)h+=`<div class="sec">Werkzeuge</div><div class="grid">${tools.map(t=>`<div class="slot"><img src="${thumb('tool:'+t)}" alt="">${{axe:'Axt',rod:'Angel',net:'Kescher'}[t]}</div>`).join('')}</div>`;
 for(const [c,n] of cats){const ks=Object.keys(S.inv).filter(k=>ITEMS[k]&&ITEMS[k].cat===c);if(ks.length)h+=`<div class="sec">${n}</div><div class="grid">${ks.map(k=>slot(k,S.inv[k])).join('')}</div>`}
 const fs=Object.keys(S.inv).filter(k=>FURN[k]);if(fs.length)h+=`<div class="sec">Möbel & Deko <small style="font:700 13px Nunito;color:var(--ink2)">– antippen zum Platzieren</small></div><div class="grid">${fs.map(k=>slot(k,S.inv[k])).join('')}</div>`;
 if(!h)h='<div class="card"><p>Dein Rucksack ist noch leer. Schüttle Bäume, pflücke Blumen und sammle Muscheln!</p></div>';
 openSheet('Rucksack',h,b=>b.querySelectorAll('.slot[data-k]').forEach(el=>el.onclick=()=>{const k=el.dataset.k;if(FURN[k]||ITEMS[k].cat==='saat')decoStart(k);else if(ITEMS[k].cat==='essen')speisen(k);else toastText(`${itemName(k)} – Verkaufswert ${ITEMS[k].p} Taler`)}))}
function prog(c,m,l){return `<div class="prow"><span>${esc(l)}</span><span>${Math.min(c,m)}/${m}</span></div><div class="bar"><i style="width:${Math.min(100,c/m*100)}%"></i></div>`}
function openQuests(){const s=cur();ensureBoard();let h=`<div class="sec">Hauptauftrag · Kapitel ${Math.min(S.story+1,STORY.length)} von ${STORY.length}</div><div class="card${s.prog&&stepOk(s)?' fertig':''}"><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p>${s.prog?s.prog().map(([c,m,l])=>prog(c,m,l)).join(''):''}${s.prog&&stepOk(s)?`<p style="color:var(--mint);margin-top:8px">Alles beisammen! Sprich mit ${esc(NPCDEF[s.who].n)}.</p>`:''}</div>`;
 const co=coleJetzt();if(co)h+=`<div class="sec">Coles Geschichte</div><div class="card${co.prog&&stepOk(co)?' fertig':''}"><h3>${esc(co.t)}</h3><p>${esc(co.d)}</p>${co.prog?co.prog().map(([c,m,l])=>prog(c,m,l)).join(''):''}</div>`;
 h+=`<div class="sec">Schwarzes Brett</div>`+S.board.map(q=>`<div class="card${qHave(q)>=q.n?' fertig':''}"><h3>${q.n}× ${esc(qName(q))}</h3>${prog(qHave(q),q.n,'Gesammelt')}<p>Belohnung: ${q.rw} Taler${q.gift?' + Geschenk':''} · Abgabe am Brett auf dem Platz</p></div>`).join('');
 const vq=Object.keys(S.vreq).filter(v=>NPCDEF[v]&&S.vreq[v]&&S.vreq[v].it);if(vq.length)h+=`<div class="sec">Wünsche der Nachbarn</div>`+vq.map(v=>{const q=S.vreq[v];return `<div class="card${qHave(q)>=q.n?' fertig':''}"><h3>${esc(NPCDEF[v].n)}: ${q.n}× ${esc(qName(q))}</h3>${prog(qHave(q),q.n,'Gesammelt')}<p>Belohnung: ${q.rw} Taler</p></div>`}).join('');
 h+=`<div class="sec">Erledigte Kapitel</div><div class="card"><p>${STORY.slice(0,S.story).map(x=>'✓ '+esc(x.t)).join('<br>')||'Noch keine.'}</p></div>`;openSheet('Aufträge',h)}
function openBoard(){ensureBoard();const h=`<p style="margin:0 4px 10px;color:var(--ink2)">Die Inselbewohner haben Wünsche angepinnt. Erfülle sie für Taler und Geschenke!</p>`+S.board.map((q,i)=>`<div class="card"><div class="row" style="justify-content:space-between"><div style="flex:1"><h3>${q.n}× ${esc(qName(q))}</h3><p>Belohnung: ${q.rw} Taler${q.gift?' + Überraschungsgeschenk':''}</p></div><button class="btn" data-i="${i}" ${qHave(q)>=q.n?'':'disabled'}>Abgeben</button></div>${prog(qHave(q),q.n,'Gesammelt')}</div>`).join('');
 openSheet('Schwarzes Brett',h,b=>b.querySelectorAll('.btn').forEach(el=>el.onclick=()=>{const q=S.board[+el.dataset.i];if(qHave(q)<q.n)return;qTake(q);addMoney(q.rw);sfx('coin');if(q.gift)giftRandom();S.board.splice(+el.dataset.i,1);ensureBoard();save();updQuest();toastText(`+${q.rw} Taler!`,1);openBoard()}))}
function openShop(){let tab='furn';const render=()=>{let h=`<div class="row" style="margin-bottom:8px"><div class="pill" style="box-shadow:none;background:var(--cream2)"><i class="coin"></i><b>${S.money.toLocaleString('de-DE')}</b></div></div><div class="tabs">${[['furn','Möbel & Deko'],['cloth','Kleidung'],['sell','Verkaufen']].map(([k,n])=>`<button class="${tab===k?'on':''}" data-t="${k}">${n}</button>`).join('')}</div>`;
  if(tab==='furn')h+=`<div class="grid">${Object.keys(FURN).filter(k=>!FURN[k].special).map(k=>slot(k,0,`<span class="pr"><i class="coin"></i>${FURN[k].p}</span>`,S.money<FURN[k].p?'lock':'')).join('')}</div>`;
  if(tab==='cloth'){for(const sl in CL){const ids=Object.keys(CL[sl]).filter(id=>id!=='none'&&!CL[sl][id].special);h+=`<div class="sec">${SLOTN[sl]}</div><div class="grid">${ids.map(id=>{const k=sl+':'+id,own=S.clothes.includes(k);return `<button class="slot ${own?'on':S.money<CL[sl][id].p?'lock':''}" data-c="${k}"><img src="${thumb(k)}" alt="">${esc(CL[sl][id].n)}<span class="pr">${own?'Im Schrank':`<i class="coin"></i>${CL[sl][id].p}`}</span></button>`}).join('')}</div>`}}
  if(tab==='sell'){const ks=Object.keys(S.inv).filter(k=>ITEMS[k]||FURN[k]);h+=ks.length?`<p style="margin:0 4px 8px;color:var(--ink2)">Tippe, um eins zu verkaufen. Möbel bringen die Hälfte ihres Preises.</p><div class="grid">${ks.map(k=>slot(k,S.inv[k],`<span class="pr"><i class="coin"></i>${sellP(k)}</span>`)).join('')}</div><div class="row" style="margin-top:14px"><button class="btn" id="sellAll">Alle Fische, Falter & Früchte verkaufen</button></div>`:'<div class="card"><p>Du hast nichts zu verkaufen.</p></div>'}
  $('#shB').innerHTML=h;const b=$('#shB');b.querySelectorAll('.tabs button').forEach(el=>el.onclick=()=>{tab=el.dataset.t;sfx('tick');render()});
  if(tab==='furn')b.querySelectorAll('.slot').forEach(el=>el.onclick=()=>{const k=el.dataset.k,p=FURN[k].p;if(S.money<p){toastText('Nicht genug Taler.');sfx('no');return}S.money-=p;give(k,1);sfx('coin');updHud();save();render()});
  if(tab==='cloth')b.querySelectorAll('.slot').forEach(el=>el.onclick=()=>{const k=el.dataset.c;if(S.clothes.includes(k)){toastText('Hast du schon – in der Garderobe anziehen!');return}const [sl,id]=k.split(':'),p=CL[sl][id].p;if(S.money<p){toastText('Nicht genug Taler.');sfx('no');return}S.money-=p;S.clothes.push(k);sfx('coin');toast(k,CL[sl][id].n+' gekauft!');updHud();save();render()});
  if(tab==='sell'){b.querySelectorAll('.slot').forEach(el=>el.onclick=()=>{const k=el.dataset.k;addMoney(sellP(k));take(k);sfx('coin');updQuest();render()});const sa=$('#sellAll');if(sa)sa.onclick=()=>{let t=0;for(const k of Object.keys(S.inv))if(ITEMS[k]&&(ITEMS[k].cat==='fish'||ITEMS[k].cat==='bug'||k==='apple'||k==='pear')){t+=sellP(k)*S.inv[k];delete S.inv[k]}if(t){addMoney(t);sfx('coin');toastText(`+${t.toLocaleString('de-DE')} Taler!`,1);updQuest()}render()}}};
 openSheet('Kikis Laden','');render()}
const sellP=k=>ITEMS[k]?ITEMS[k].p:Math.round(FURN[k].p/2/10)*10;
// ---------- Bäume fällen, pflanzen, Miras Pflanzenladen ----------
const ZEIT={baum:20*60e3,blume:5*60e3,nach:3*60e3,beet:6*60e3,beetN:4*60e3},dauer=p=>{const i=ITEMS[p.k];return i.beet?p.r?ZEIT.beetN:ZEIT.beet:p.r?ZEIT.nach:i.baum?ZEIT.baum:ZEIT.blume},MAXPFL=90;
function netzNeu(){for(const k in NETZE)delete NETZE[k];for(const n of Object.values(W.npcs))n.weg=null;if(W.pets)for(const p of W.pets)p.weg=null}
const colWeg=(x,z)=>{col=col.filter(c=>c.b||!(Math.abs(c.x-x)<1e-6&&Math.abs(c.z-z)<1e-6))};
function stumpfHin(id,kind,x,z,p){const g=mkStumpf(kind);g.position.set(x,hAt(x,z),z);g.rotation.y=(x*7+z*3)%TAU;g.scale.setScalar(.92);world.add(g);const o={id,kind,x,z,g,pfl:p};W.stumpf.push(o);colWeg(x,z);col.push({x,z,r:kind==='palm'?.22:kind==='pine'?.3:.42});return o}
// Nach dem Laden: gefällte Bäume und Selbstgepflanztes herstellen
function baumStand(){for(const id in S.baum){const t=W.trees.find(t=>t.id===id);if(!t)continue;world.remove(t.g);W.trees=W.trees.filter(q=>q!==t);if(S.baum[id]===1)stumpfHin(id,t.kind,t.x,t.z);else colWeg(t.x,t.z)}
 for(const p of S.pfl)if(p.s)stumpfHin(p.id,ITEMS[p.k].baum,p.x,p.z,p);updSaat(1)}
function faellFrage(o){dialog([Object.assign(L0('Möchtest du diesen Baum wirklich fällen? Neue Samen gibt es in Miras Pflanzenladen.'),{ch:[['Ja, fällen',()=>faellen(o)],['Lieber nicht',()=>{}]]})])}
// Fallrichtung: möglichst weg von der Figur und dorthin, wo nichts im Weg steht
function fallRichtung(o){const a0=Math.atan2(o.x-P.x,o.z-P.z),L=Object.values(W.npcs).map(n=>[n.x,n.z]).concat([[P.x,P.z]]);let b=a0,bs=1e9;for(let i=0;i<24;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*TAU/24;let s=Math.abs(i)*.06;for(let d=.8;d<4;d+=.4){const x=o.x+Math.sin(a)*d,z=o.z+Math.cos(a)*d;if(imBau(x,z,.6)||imDaw(x,z,.6))s+=2;if(edge(x,z)<.3)s+=.6;for(const c of col)if(c.r<1.9&&Math.hypot(c.x-x,c.z-z)>0&&!(c.x===o.x&&c.z===o.z)&&Math.hypot(c.x-x,c.z-z)<c.r+.7)s+=.7;for(const q of L)if(Math.hypot(q[0]-x,q[1]-z)<1.5)s+=3}if(s<bs){bs=s;b=a}}return b}
function faellen(o){if(!W.trees.includes(o))return;faceTo({o});swing('chop',0,'axe',()=>{if(!W.trees.includes(o))return;sfx('chop');bits(o.x,.6,o.z,'#e2bd82',12,{sp:.8,up:1.2,g:-6,life:.7});const a=fallRichtung(o);
 W.trees=W.trees.filter(t=>t!==o);const s=stumpfHin(o.id,o.kind,o.x,o.z,o.pfl);if(o.pfl)o.pfl.s=1;else S.baum[o.id]=1;delete S.res[o.id];o.g.userData.top.rotation.set(0,0,0);if(o.glas)o.g.traverse(m=>{if(m.isMesh&&m.userData.voll){m.material=m.userData.voll;m.userData.voll=null}});
 o.g.position.y+=.3;W.fall.push({g:o.g,o,t:0,a,q:o.g.quaternion.clone(),ax:V3(Math.cos(a),0,-Math.sin(a)),y:o.g.position.y,s:o.g.scale.x});sfx('rustle');netzNeu();bodenAO();save()});P.ran=[o.x,o.z,.98]}
function updFall(dt){for(const f of W.fall){const v=f.t;f.t+=dt;const T0=1.25,k=Math.min(1,f.t/T0),e=k*k*k,r=f.t-T0,w=e*1.47+(r>0?.06*Math.exp(-r*5)*Math.sin(r*16):0);f.g.quaternion.setFromAxisAngle(f.ax,w).multiply(f.q);f.g.position.set(f.o.x+Math.sin(f.a)*.25*e,f.y-.12*e,f.o.z+Math.cos(f.a)*.25*e);
  if(v<T0&&f.t>=T0){sfx('thud');sfx('rustle');const n=f.o.kind==='palm'?4:5,h=f.s*(f.o.kind==='pine'?4:3.2);for(let i=0;i<4;i++)bits(f.o.x+Math.sin(f.a)*h*(.4+i*.2),hAt(f.o.x,f.o.z)+.5,f.o.z+Math.cos(f.a)*h*(.4+i*.2),f.o.kind==='pine'?'#5f8f3a':'#a3bd4c',7,{sp:1,up:1.2,g:-3,life:1.1});for(let i=0;i<n;i++){const d=1.3+i*.75,q=(i%2-.5)*.6;dropItem('wood',f.o.x+Math.sin(f.a)*d+Math.cos(f.a)*q,f.o.z+Math.cos(f.a)*d-Math.sin(f.a)*q,.35+i*.07)}dropItem('s_'+f.o.kind,f.o.x+Math.sin(f.a)*h+.2,f.o.z+Math.cos(f.a)*h,.8)}
  if(r>.55){const q=Math.max(0,1-(r-.55)/.5);f.g.scale.setScalar(f.s*(.35+.65*q));f.g.position.y=f.y-.12-(1-q)*1.1;if(!q){world.remove(f.g);f.weg=1}}}
 if(W.fall.some(f=>f.weg))W.fall=W.fall.filter(f=>!f.weg)}
function stumpfWeg(o){swing('grab',0,'spade',()=>{if(!W.stumpf.includes(o))return;sfx('thud');bits(o.x,.3,o.z,'#7a5030',14,{sp:.7,up:1.3,g:-6,life:.8});world.remove(o.g);W.stumpf=W.stumpf.filter(t=>t!==o);colWeg(o.x,o.z);if(o.pfl)S.pfl=S.pfl.filter(p=>p!==o.pfl);else S.baum[o.id]=2;dropItem('wood',o.x,o.z,.05);netzNeu();bodenAO();save()});P.ran=[o.x,o.z,1]}
// Wachstum: Keimling, junger Baum am Stützpfahl, ausgewachsen
const wuchs=p=>clamp((now()-p.t)/dauer(p),0,1);
function saatWeg(o){if(o.g)world.remove(o.g);if(o.b){world.remove(o.b.g);W.trees=W.trees.filter(t=>t!==o.b);colWeg(o.x,o.z)}if(o.f){world.remove(o.f.g);W.flowers=W.flowers.filter(t=>t!==o.f)}W.saat=W.saat.filter(q=>q.o!==o)}
function updSaat(alle){let neu=0;for(const p of S.pfl){if(p.s||!ITEMS[p.k])continue;let q=W.saat.find(q=>q.p===p);if(!q){q={p,o:{id:p.id,x:p.x,z:p.z,pfl:p,st:-1}};W.saat.push(q)}const o=q.o,k=wuchs(p),y=hAt(p.x,p.z),kind=ITEMS[p.k].baum,be=ITEMS[p.k].beet;const st=kind?(k<.12?0:k<1?1:2):be?(k<.35&&!p.r?0:k<1?1:2):k<1?0:2;
  if(st!==o.st){o.st=st;if(o.g){world.remove(o.g);o.g=null}if(st<2){o.g=st?be?mkBeet(be,false):mkPfosten():mkKeim(p.k);o.g.position.set(p.x,y,p.z);o.g.rotation.y=p.d||0;world.add(o.g)}
   if(kind&&st&&!o.b){const g=mkTree(kind);g.position.set(p.x,y,p.z);g.rotation.y=p.d||0;world.add(g);o.b={id:p.id,kind,x:p.x,z:p.z,g,fr:g.userData.fr,pfl:p};W.trees.push(o.b);g.scale.setScalar(.27)}
   if(o.b)o.b.jung=st<2?1:0;o.jung=kind&&st===1;
   if(!kind){if(st===2){const g=mkPflanze(p);g.position.set(p.x,y,p.z);g.rotation.y=p.d||0;world.add(g);o.f={id:p.id,x:p.x,z:p.z,g,pfl:p};W.flowers.push(o.f)}else if(o.f){world.remove(o.f.g);W.flowers=W.flowers.filter(f=>f!==o.f);o.f=null}}
   if(!alle&&st)sparkle(p.x,.5,p.z,'#d9ffb0',8);neu=kind?1:neu}
  if(o.b&&(st===1||o.b.g.scale.x<.92))o.b.g.scale.setScalar(lerp(.27,.92,smooth3(.12,1,k)));
  if(kind&&k>.35&&!o.c){o.c=1;col.push({x:p.x,z:p.z,r:kind==='pine'?.42:kind==='palm'?.36:.5});neu=1}
  if(be&&st===1&&o.g)o.g.scale.setScalar(p.r?1:.5+.5*smooth3(.35,1,k));if(!st&&o.g)o.g.scale.setScalar(kind?.8+k*2.6:.75+k*.75)}
 if(neu&&!alle){netzNeu();bodenAO()}}
function ernten(o){const p=o.pfl,b=ITEMS[p.k].beet,[n,nach]=ERNTE[b];swing('pick',.6);sfx('pick');bits(o.x,.25,o.z,'#7a5030',6,{sp:.5,up:1,g:-6,life:.6});sparkle(o.x,.5,o.z,'#ffe9a0',7);if(nach){p.t=now();p.r=1;updSaat()}else{const q=W.saat.find(q=>q.p===p);q&&saatWeg(q.o);S.pfl=S.pfl.filter(x=>x!==p);bodenAO()}
 give(b,n);if(!S.kochTipp){S.kochTipp=1;setTimeout(()=>toastText('Tipp: Daraus kannst du kochen! Küchen gibt es in Kikis Laden.'),1500)}save()}
function keimSehen(o){const p=o.pfl,it=ITEMS[p.k],m=Math.ceil((1-wuchs(p))*dauer(p)/60e3),was=it.baum?{apple:'Ein junger Apfelbaum',pear:'Ein junger Birnbaum',oak:'Eine junge Eiche',pine:'Eine junge Tanne',palm:'Eine junge Palme'}[it.baum]:{blume:'Hier wachsen Wiesenblumen',tulpe:'Hier wachsen Tulpen',sonne:'Hier wächst eine Sonnenblume',lavendel:'Hier wächst Lavendel'}[it.blume]||{tomate:'Hier wachsen Tomaten',karotte:'Hier wachsen Karotten',kartoffel:'Hier wachsen Kartoffeln',salat:'Hier wächst ein Salat',weizen:'Hier wächst Weizen',erdbeere:'Hier wachsen Erdbeeren',kuerbis:'Hier wächst ein Kürbis'}[it.beet];
 dialog([Object.assign(L0(`${was}! ${m>1?`Noch etwa ${m} Minuten`:'Nur noch einen Moment'}, dann ist alles ${it.beet?'reif':'ausgewachsen'}.`),{ch:[['Weiterwachsen lassen',()=>{}],['Ausgraben',()=>{const q=W.saat.find(q=>q.p===p);if(!q)return;swing('chop',.55,'spade');sfx('pop');bits(p.x,.2,p.z,'#7a5030',9,{sp:.5,up:1,g:-6,life:.7});saatWeg(q.o);S.pfl=S.pfl.filter(x=>x!==p);give(p.k);netzNeu();bodenAO();save()}]]})])}
// Darf hier etwas wachsen? Liefert einen Grund, wenn nicht
function pflanzOk(x,z,k){const b=!!ITEMS[k].baum,pa=ITEMS[k].baum==='palm',nah=(L,m)=>L.some(q=>Math.hypot(q.x-x,q.z-z)<m);if(S.pfl.length>=MAXPFL)return'Mehr Pflanzen passen nicht auf die Insel.';if(edge(x,z)<(pa?1.6:b?3.6:3.2)||onBridge(x,z)||!pa&&edgeI(x,z)<3.2)return'Hier ist der Boden zu sandig.';
 if(Math.hypot(x,z+1.5)<PR+(b?1.5:.5)||pathD(x,z)<(b?1.3:.95)||x>4&&x<14&&z>1&&z<15&&wegD(x,z)<(b?1.3:.95))return'Der Weg soll frei bleiben.';
 if(imBau(x,z,b?1.35:.45)||imDaw(x,z,b?1.35:.45)||!aufFrei(x,z,b?1.1:.5)||aufWand(x,z)||[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>{const o=platOff(x+u*(b?1.1:.5),z+v*(b?1.1:.5));return o>.01&&o<1.59})||nah(W.rocks,b?1.7:1.2)||nah(placedCol,b?1.5:.85)||nah(W.busch,b?1.3:.85))return'Hier ist kein Platz.';
 if(b?nah(W.trees,2.3)||nah(W.stumpf,1.4)||nah(S.pfl.filter(p=>ITEMS[p.k].baum),2.3)||nah(S.pfl,.9)||segD(x,z,PIER.x,PIER.z0-3.4,PIER.x,PIER.z0)<2.2:nah(W.trees,1)||nah(W.stumpf,.9)||S.pfl.some(q=>Math.hypot(q.x-x,q.z-z)<(k==='s_kuerbis'||q.k==='s_kuerbis'?.95:.62))||nah(W.flowers,.55)||nah(W.weeds,.6)||segD(x,z,PIER.x,PIER.z0-3.4,PIER.x,PIER.z0)<1.1)return b?'Bäume brauchen mehr Abstand.':'Hier wächst schon etwas.';
 for(const c of col)if(Math.hypot(c.x-x,c.z-z)<c.r+(b?.9:.35))return'Hier ist kein Platz.';return''}
function updPflanz(){if(P.in){decoSel(null);return}const b=!!ITEMS[DECO.id].baum,[ax,az]=fwd(b?1.5:1.1),x=Math.round(ax*2)/2,z=Math.round(az*2)/2,g=pflanzOk(x,z,DECO.id),ok=!g;DECO.cx=x;DECO.cz=z;DECO.ok=ok;DECO.grund=g;DECO.ghost.position.set(x,hAt(x,z),z);const m=ok?ghostOk:ghostBad;DECO.ghost.traverse(o=>{if(o.isMesh)o.material=m});cellMark.visible=true;cellMark.scale.setScalar(b?1.6:.6);cellMark.position.set(x,hAt(x,z)+.04,z);cellMark.material.color.copy(ok?C('#ffffff'):C('#ff9a9a'))}
function pflanzen(){if(!DECO.ok){toastText(DECO.grund||'Hier ist kein Platz.');sfx('no');return}const id=DECO.id,x=DECO.cx,z=DECO.cz,p={id:'x'+(S.pn=(S.pn|0)+1),k:id,x,z,t:now(),d:+(rnd()*TAU).toFixed(2)};if(id==='s_blume'||id==='s_tulpe')p.c=pick(FLC);S.pfl.push(p);take(id);swing('grab',0,'spade');sfx('place');bits(x,.2,z,'#7a5030',8,{sp:.5,up:1,g:-6,life:.6});updSaat();decoSel(inv(id)>0?id:null);if(!inv(id))toastText('Eingepflanzt! Jetzt braucht es nur etwas Zeit.');save()}
// ---------- Dein Haus: ausbauen und außen gestalten ----------
const hausBild=()=>{const k='haus:'+JSON.stringify([S.haus.dach,S.haus.wand,S.haus.tuer,!!S.raeume.og,!!S.raeume.uk]);return TH[k]||(TH[k]=(()=>{const o=mkHaus(),L=[];o.traverse(q=>{if(q.isSprite)L.push(q)});L.forEach(q=>q.parent.remove(q));return shoot(o,420,V3(.55,.42,1.6))})())};
function hausProbe(a,k){const q='probe:'+a+k;if(TH[q])return TH[q];const w=HAUS[a].w[k];let o=new THREE.Group(),dir=V3(.4,.3,1.6);
 if(a==='dach'){const s=dachSlope(1.15,1.2,w.c,w.art||(k==='terra'?0:'ton'));s.rotation.set(0,-PI/2,0);const t=new THREE.Group();t.add(s);t.rotation.x=.85;o.add(t);dir=V3(.35,.5,1.6)}
 else if(a==='wand'){const g=uvHaus(rbox(1.3,1.1,.3,.04).clone());o.add(mesh(g,wandMat(w),0,0,0))}
 else if(a==='tuer')mkTuer(o,.86,1.42,0,0,k);else{o=mkPost(k);dir=V3(.7,.4,1.6)}return TH[q]=shoot(o,140,dir)}
function raumPlan(k){const da=q=>q==='eg'||S.raeume[q],f=(q,x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="${q===k?'#e0584a':da(q)?'#e9a23c':'none'}" stroke="#b98a56" stroke-width="1.6" ${da(q)||q===k?'':'stroke-dasharray="3 2.5"'}/>`;return `<svg viewBox="0 0 64 60" width="66" height="62">${f('og',20,2,24,10)}${f('h',20,14,24,12)}${f('l',2,28,16,16)}${f('eg',20,28,24,16)}${f('r',46,28,16,16)}${f('uk',20,48,24,10)}</svg>`}
function openHaus(tab='bau'){const render=()=>{const b=$('#shB'),dran=ausbauDran(),T=(n,a)=>`<b class="${a>=n?'ok':'nein'}">${n.toLocaleString('de-DE')}</b>`;
  let h=`<div class="row" style="margin-bottom:8px"><div class="pill" style="box-shadow:none;background:var(--cream2)"><i class="coin"></i><b>${S.money.toLocaleString('de-DE')}</b></div></div><div class="tabs">${[['bau','Ausbauen'],...Object.keys(HAUS).map(k=>[k,HAUS[k].n])].map(([k,n])=>`<button class="${tab===k?'on':''}" data-t="${k}">${n}</button>`).join('')}</div>`;
  if(tab==='bau')h+=Object.keys(RAEUME).map(k=>{const r=RAEUME[k],da=S.raeume[k],jetzt=k===dran,geld=S.money>=r.p&&inv('wood')>=r.wood&&inv('stone')>=r.stone;return `<div class="card ausb ${da||jetzt?'':'zu'}">${raumPlan(k)}<div><h3>${r.n}</h3><p>${da?'Fertig gebaut.':jetzt?r.t:`Wird frei, sobald „${RNAME(Object.keys(RAEUME)[Object.keys(RAEUME).indexOf(k)-1])}“ gebaut ist.`}</p>${da?'':`<p class="kost"><i class="coin"></i>${T(r.p,S.money)} <img src="${thumb('wood')}" alt="Holz">${T(r.wood,inv('wood'))} <img src="${thumb('stone')}" alt="Stein">${T(r.stone,inv('stone'))}</p>`}</div>${da?'<span class="fert">✓</span>':jetzt?`<button class="btn ${geld?'':'aus'}" data-b="${k}">Bauen</button>`:'<span class="fert">🔒</span>'}</div>`}).join('');
  else{const H=HAUS[tab];h+=`<div class="hgest"><div class="hbild"><img src="${tab==='post'?hausProbe('post',S.haus.post):hausBild()}" alt="Dein Haus"></div><div class="grid">${Object.keys(H.w).map(k=>{const an=S.haus[tab]===k,hat=k===Object.keys(H.w)[0]||S.haus.hat.includes(tab+k);return `<button class="slot ${an?'on':hat||S.money>=H.p?'':'lock'}" data-w="${k}"><img src="${hausProbe(tab,k)}" alt="">${H.w[k].n}<span class="pr">${an?'Gewählt':hat?'Gehört dir':`<i class="coin"></i>${H.p}`}</span></button>`}).join('')}</div></div><p style="color:var(--ink2);font-size:13.5px;margin:10px 4px 0">Einmal gekauft, kannst du jederzeit kostenlos zurückwechseln.</p>`}
  const y=b.scrollTop;b.innerHTML=h;b.scrollTop=y;b.querySelectorAll('.tabs button').forEach(e=>e.onclick=()=>{tab=e.dataset.t;sfx('tick');render();b.scrollTop=0});
  b.querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{if(!ausbauen(e.dataset.b)){toastText('Dir fehlen noch Taler oder Material.');sfx('no')}});
  b.querySelectorAll('[data-w]').forEach(e=>e.onclick=()=>{const k=e.dataset.w,H=HAUS[tab],erst=k===Object.keys(H.w)[0];if(S.haus[tab]===k)return;if(!erst&&!S.haus.hat.includes(tab+k)){if(S.money<H.p){toastText('Nicht genug Taler.');sfx('no');return}S.money-=H.p;S.haus.hat.push(tab+k);sfx('coin')}else sfx('tick');S.haus[tab]=k;updHud();save();putHome();render()})};
 openSheet('Dein Haus','');render()}
function openFlor(){const T0=[['Bäume',k=>ITEMS[k].baum],['Blumen',k=>ITEMS[k].blume],['Obst & Gemüse zum Kochen',k=>ITEMS[k].beet]],render=()=>{const b=$('#shB'),y=b.scrollTop,ks=Object.keys(ITEMS).filter(k=>ITEMS[k].cat==='saat');b.innerHTML=`<div class="row" style="margin-bottom:8px"><div class="pill" style="box-shadow:none;background:var(--cream2)"><i class="coin"></i><b>${S.money.toLocaleString('de-DE')}</b></div></div>`+T0.map(([n,f])=>`<div class="sec">${n}</div><div class="grid">${ks.filter(f).map(k=>slot(k,inv(k)>1?inv(k):0,`<span class="pr"><i class="coin"></i>${ITEMS[k].kp}</span>`,S.money<ITEMS[k].kp?'lock':'')).join('')}</div>`).join('')+`<p style="color:var(--ink2);font-size:13.5px;margin:10px 4px 0">Zum Einpflanzen tippst du die Samen im Rucksack an. Aus Obst und Gemüse kochst du in deiner Küche leckere Gerichte. Eine Küche bekommst du in Kikis Laden.</p>`;b.scrollTop=y;
  b.querySelectorAll('.slot').forEach(el=>el.onclick=()=>{const k=el.dataset.k,p=ITEMS[k].kp;if(S.money<p){toastText('Nicht genug Taler.');sfx('no');return}S.money-=p;give(k,1);sfx('coin');updHud();save();render()})};openSheet('Miras Pflanzenladen','');render()}
function openFurnPicker(){const fs=Object.keys(S.inv).filter(k=>FURN[k]||!P.in&&ITEMS[k]&&ITEMS[k].cat==='saat');openSheet('Was möchtest du aufstellen?',fs.length?`<div class="grid">${fs.map(k=>slot(k,S.inv[k])).join('')}</div>`:'<div class="card"><p>Keine Möbel im Rucksack. Kaufe welche in Kikis Laden oder hebe platzierte Objekte wieder auf.</p></div>',b=>b.querySelectorAll('.slot').forEach(el=>el.onclick=()=>{closeSheet();decoSel(el.dataset.k)}))}
function lookSection(){
 const hs=hairSort(S.look.g).filter(k=>S.hairs.includes(k)),cols=[...HAIRC,...S.hcols];
 const chips=(obj,key)=>`<div class="row">${Object.entries(obj).map(([k,n])=>`<button class="chip ${(S.look[key]||(key==='body'?'normal':'none'))===k?'on':''}" data-lk="${key}" data-lv="${k}">${n}</button>`).join('')}</div>`;
 return `<div class="lbl" style="margin-top:2px">Geschlecht</div>${chips(GENDER,'g')}
 <div class="lbl">Sexualität</div><div class="row">${oriFuer(S.look.g||'d').map(k=>`<button class="chip ${meineOri()===k?'on':''}" data-lk="orient" data-lv="${k}">${ORI[k]}</button>`).join('')}</div><p style="color:var(--ink2);font-size:13.5px;margin:8px 2px 0">Die Auswahl richtet sich nach dem Geschlecht: Schwul gibt es bei Männlich, Lesbisch bei Weiblich, bei Divers beides.</p>
 <div class="lbl">Körperbau</div>${chips(BODY,'body')}
 <div class="lbl">Frisur</div><div class="grid">${hs.map(k=>`<button class="slot ${S.look.hair===k?'on':''}" data-hair="${k}"><img src="${hairThumb(k,S.look.hairC)}" alt="">${esc(HAIR[k].n)}</button>`).join('')}</div>
 <p style="color:var(--ink2);font-size:13.5px;margin:8px 2px 0">${S.built.shop?'Neue Frisuren und Trendfarben gibt es in Almas Salon.':'Bald eröffnet auf Lumina ein Friseursalon mit vielen weiteren Frisuren.'}</p>
 <div class="lbl">Haarfarbe</div><div class="sw">${cols.map(c=>`<button data-hc="${c}" class="${S.look.hairC===c?'on':''}" style="background:${c}" aria-label="Haarfarbe"></button>`).join('')}</div>
 <div class="lbl">Augenform</div>${chips(EYES,'eyes')}
 <div class="lbl">Augenfarbe</div><div class="sw">${EYEC.map(c=>`<button data-lk="eyeC" data-lv="${c}" class="${S.look.eyeC===c?'on':''}" style="background:${c}" aria-label="Augenfarbe"></button>`).join('')}</div>
 <div class="lbl">Hautton</div><div class="sw">${SKINS.map(c=>`<button data-skin="${c}" class="${S.look.skin===c?'on':''}" style="background:${c}" aria-label="Hautton"></button>`).join('')}</div>
 <div class="lbl">Bart</div>${chips(BEARD,'beard')}
 <div class="lbl">Brille</div>${chips(ACC,'acc')}`}
// Vorschau der Haustiere: vier Ansichten, Antippen dreht das Tier weiter
let petSeite=0;const PETV=[[.75,.32,1.6],[1.6,.3,.15],[.6,.4,-1.6],[-1.6,.3,.5]];
function petBild(type,c,v=0,size=150){const k=`pet:${type}:${c}:${v}:${size}`;return TH[k]||(TH[k]=(()=>{const o=buildPet(type,c);animPet(o,1,false,false,0,.016);return shoot(o,size,V3(...PETV[v]))})())}
const petVorschau=()=>S.pet?`<button class="pv petv" id="petv" aria-label="Haustier drehen"><img src="${petBild(S.pet.type,S.pet.c,petSeite,420)}" alt="${esc(PETS[S.pet.type].n)}"><b id="petN">${esc(S.pet.n)}</b><small>Antippen zum Drehen</small></button>`:`<div class="pv petv"><b>Kein Haustier</b><small>Wähle eins aus, dann siehst du es hier.</small></div>`;
function petSection(){const pt=S.pet;
 return `<div class="lbl" style="margin-top:2px">Haustier</div><div class="grid">${Object.entries(PETS).map(([k,v])=>`<button class="slot ${pt&&pt.type===k?'on':''}" data-pt="${k}"><img src="${petBild(k,pt&&pt.type===k?pt.c:v.cols[0])}" alt="">${v.n}</button>`).join('')}<button class="slot ${pt?'':'on'}" data-pt="none" style="justify-content:center">Keins</button></div>
 ${pt?`<div class="lbl">Fellfarbe</div><div class="sw">${PETS[pt.type].cols.map(c=>`<button data-pc="${c}" class="${pt.c===c?'on':''}" style="background:${c}" aria-label="Fellfarbe"></button>`).join('')}</div>
 <div class="lbl">Name</div><input class="txt" id="pnm" maxlength="12" value="${esc(pt.n)}" autocomplete="off">
 <p style="color:var(--ink2);font-size:13.5px;margin:8px 2px 0">Dein Haustier folgt dir überallhin. Drück A, um es zu streicheln.</p>`:''}`}
function bindPet(b,upd){const pv=b.querySelector('#petv');if(pv)pv.onclick=()=>{petSeite=(petSeite+1)%PETV.length;pv.querySelector('img').src=petBild(S.pet.type,S.pet.c,petSeite,420);sfx('tick')};
 b.querySelectorAll('[data-pt]').forEach(el=>el.onclick=()=>{const t=el.dataset.pt;if(S.pet&&S.pet.type===t)return;petSeite=0;sfx('tick');S.pet=t==='none'?null:{type:t,c:PETS[t].cols[0],n:PETS[t].def};refreshPets();upd()});
 b.querySelectorAll('[data-pc]').forEach(el=>el.onclick=()=>{S.pet.c=el.dataset.pc;refreshPets();upd()});
 const pn=b.querySelector('#pnm');if(pn)pn.oninput=()=>{const e=b.querySelector('#petN');if(e)e.textContent=pn.value.trim().slice(0,12)||S.pet.n};if(pn)pn.onchange=pn.onblur=()=>{const v=pn.value.trim().slice(0,12);if(v&&S.pet){S.pet.n=v;refreshPets();save()}}}
function openWardrobe(creating){let tab=creating?'look':'top';const render=()=>{
 let h=`<div class="ward">${tab==='pet'?petVorschau():`<div class="pv"><img id="pvImg" src="${portrait(S.look,S.outfit)}" alt="Deine Figur"></div>`}<div>`;
 if(creating)h+=`<div class="lbl" style="margin-top:0">Dein Name</div><input class="txt" id="nm" maxlength="14" value="${esc(S.name)}" placeholder="Name eingeben" autocomplete="off">`;
 h+=`<div class="tabs" style="margin-top:${creating?12:0}px">${[['look','Aussehen'],['pet','Haustier'],['hat','Hüte'],['top','Oberteile'],['bot','Unterteile'],['shoe','Schuhe']].map(([k,n])=>`<button class="${tab===k?'on':''}" data-t="${k}">${n}</button>`).join('')}</div>`;
 if(tab==='look')h+=lookSection();
 else if(tab==='pet')h+=petSection();
 else{const own=S.clothes.filter(k=>k.startsWith(tab+':'));h+=`<div class="grid">${own.map(k=>{const id=k.split(':')[1];return `<button class="slot ${S.outfit[tab]===id?'on':''}" data-w="${id}"><img src="${thumb(k)}" alt="">${esc(CL[tab][id].n)}</button>`}).join('')}</div><p style="color:var(--ink2);font-size:13.5px;margin:10px 2px 0">Mehr Kleidung gibt es in Kikis Laden und als Geschenk der Nachbarn.</p>`}
 if(creating)h+=`<div class="row" style="margin-top:18px"><button class="btn" id="go" style="font-size:18px;padding:14px 26px">Auf nach Lumina!</button></div>`;
 h+='</div></div>';const sc=$('#shB').scrollTop;$('#shB').innerHTML=h;$('#shB').scrollTop=sc;const b=$('#shB');
 const keepName=()=>{const nm=$('#nm');if(nm)S.name=nm.value.trim().slice(0,14)};
 const upd=()=>{keepName();rebuildPlayer();save();render()};
 b.querySelectorAll('.tabs button').forEach(el=>el.onclick=()=>{keepName();tab=el.dataset.t;sfx('tick');render()});
 bindLook(b,upd);bindPet(b,upd);
 b.querySelectorAll('[data-w]').forEach(el=>el.onclick=()=>{S.outfit[tab]=el.dataset.w;sfx('cloth');upd()});
 const go=$('#go');if(go)go.onclick=()=>{keepName();if(!S.name){$('#nm').focus();toastText('Wie heißt du?');return}S.created=1;save();GM.mode='play';closeSheet();startIntro()}};
 openSheet(creating?'Erstelle deine Figur':'Garderobe','');render();if(creating)$('#shX').classList.add('hide')}
function bindLook(b,upd){
 b.querySelectorAll('[data-skin]').forEach(el=>el.onclick=()=>{S.look.skin=el.dataset.skin;upd()});
 b.querySelectorAll('[data-hair]').forEach(el=>el.onclick=()=>{S.look.hair=el.dataset.hair;sfx('cloth');upd()});
 b.querySelectorAll('[data-hc]').forEach(el=>el.onclick=()=>{S.look.hairC=el.dataset.hc;upd()});
 b.querySelectorAll('[data-lk]').forEach(el=>el.onclick=()=>{S.look[el.dataset.lk]=el.dataset.lv;upd()})}
function hairState(k){const h=HAIR[k];if(S.hairs.includes(k))return{own:1,lbl:'Gekauft'};if(h.fest)return{lock:1,lbl:'Lichterfest'};if((h.day||0)>S.days)return{lock:1,lbl:'Ab Tag '+h.day};return{buy:1,lbl:h.p}}
function openSalon(){let tab='hair';const render=()=>{
 let h=`<div class="ward"><div class="pv"><img src="${portrait(S.look,Object.assign({},S.outfit,{hat:'none'}))}" alt="Deine Figur"></div><div>
 <div class="row" style="margin-bottom:8px;justify-content:space-between"><div class="pill" style="box-shadow:none;background:var(--cream2)"><i class="coin"></i><b>${S.money.toLocaleString('de-DE')}</b></div><span style="color:var(--ink2);font-size:14px">Dein ${S.days}. Tag auf Lumina</span></div>
 <div class="tabs">${[['hair','Frisuren'],['col','Haarfarben']].map(([k,n])=>`<button class="${tab===k?'on':''}" data-t="${k}">${n}</button>`).join('')}</div>`;
 if(tab==='hair'){h+=`<div class="grid">${hairSort(S.look.g).map(k=>{const st=hairState(k);return `<button class="slot ${S.look.hair===k?'on':''} ${st.lock?'lock':''}" data-sh="${k}"><img src="${hairThumb(k,S.look.hairC)}" alt="" style="${st.lock?'filter:grayscale(1) opacity(.55)':''}">${esc(HAIR[k].n)}<span class="pr">${st.buy?`<i class="coin"></i>${st.lbl}`:esc(st.lbl)}</span></button>`}).join('')}</div>
  <p style="color:var(--ink2);font-size:13.5px;margin:10px 2px 0">Tippe auf eine gekaufte Frisur, um sie sofort zu tragen. Mit jedem neuen Tag auf Lumina bringt Alma neue Trendfrisuren mit.</p>`}
 else{h+=`<div class="lbl" style="margin-top:2px">Klassische Farben</div><div class="sw">${HAIRC.map(c=>`<button data-hc="${c}" class="${S.look.hairC===c?'on':''}" style="background:${c}" aria-label="Haarfarbe"></button>`).join('')}</div>
  <div class="lbl">Trendfarben · je ${HCOL_P} Taler</div><div class="sw">${HAIRC2.map(c=>`<button data-tc="${c}" class="${S.look.hairC===c?'on':''}" style="background:${c};${S.hcols.includes(c)?'':'opacity:.55'}" aria-label="Trendfarbe"></button>`).join('')}</div>
  <p style="color:var(--ink2);font-size:13.5px;margin:10px 2px 0">Gekaufte Trendfarben findest du danach auch in deiner Garderobe.</p>`}
 h+='</div></div>';const sc=$('#shB').scrollTop;$('#shB').innerHTML=h;$('#shB').scrollTop=sc;const b=$('#shB');
 const upd=()=>{rebuildPlayer();save();render()};
 b.querySelectorAll('.tabs button').forEach(el=>el.onclick=()=>{tab=el.dataset.t;sfx('tick');render()});
 b.querySelectorAll('[data-sh]').forEach(el=>el.onclick=()=>{const k=el.dataset.sh,st=hairState(k);
  if(st.own){S.look.hair=k;sfx('cloth');upd();return}
  if(st.lock){toastText(HAIR[k].fest?'Diese Frisur gibt es als Belohnung beim Lichterfest.':`„${HAIR[k].n}“ bringt Alma ab deinem ${HAIR[k].day}. Tag mit. Schau bald wieder vorbei!`);sfx('no');return}
  if(S.money<HAIR[k].p){toastText('Dafür reichen deine Taler noch nicht.');sfx('no');return}
  S.money-=HAIR[k].p;S.hairs.push(k);S.look.hair=k;updHud();sfx('fanfare');sparkle(P.x,gY(P.x,P.z)+1.6,P.z,'#ffd6f0',16);toastText(`Neue Frisur: ${HAIR[k].n}!`,1);upd()});
 b.querySelectorAll('[data-hc]').forEach(el=>el.onclick=()=>{S.look.hairC=el.dataset.hc;upd()});
 b.querySelectorAll('[data-tc]').forEach(el=>el.onclick=()=>{const c=el.dataset.tc;if(!S.hcols.includes(c)){if(S.money<HCOL_P){toastText('Dafür reichen deine Taler noch nicht.');sfx('no');return}S.money-=HCOL_P;S.hcols.push(c);updHud();sfx('coin');toastText('Neue Trendfarbe freigeschaltet!')}S.look.hairC=c;upd()})};
 openSheet('Salon Alma','');render()}
function openPetApp(){petSeite=0;const render=()=>{const y=$('#shB').scrollTop;$('#shB').innerHTML=`<div class="ward">${petVorschau()}<div>${petSection()}</div></div>`;$('#shB').scrollTop=y;bindPet($('#shB'),()=>{save();render()})};openSheet('Haustier','');render()}
function openDex(){const sec=(c,n)=>{const ks=Object.keys(ITEMS).filter(k=>ITEMS[k].cat===c);return `<div class="sec">${n}</div><div class="grid">${ks.map(k=>{const got=(S.seen||{})[k];return `<div class="slot ${got?'':'lock'}"><img src="${thumb(k)}" alt="" style="${got?'':'filter:brightness(0) opacity(.35)'}">${got?esc(ITEMS[k].n):'???'}<span class="pr">${got?`<i class="coin"></i>${ITEMS[k].p}`:''}</span></div>`}).join('')}</div>`};
 openSheet('Sammlung',`<p style="margin:0 4px;color:var(--ink2)">Alles, was du jemals geangelt oder gefangen hast.</p>`+sec('fish','Fische')+sec('bug','Schmetterlinge'))}
function openMap(){openSheet('Inselkarte','<canvas id="mapc" width="900" height="900"></canvas>',()=>{const c=$('#mapc'),x=c.getContext('2d'),s=900,k=s/66,o=s/2;const tp=(a,b)=>[o+a*k,o+b*k];
 x.fillStyle='#6fcfc0';rrect(x,0,0,s,s,60);x.fill();const shape=(off,col)=>{x.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU,r=islandR(a)-off;const [px,py]=tp(Math.cos(a)*r,Math.sin(a)*r);i?x.lineTo(px,py):x.moveTo(px,py)}x.fillStyle=col;x.fill()};
 shape(-.8,'#c9f0dc');shape(0,'#a87850');shape(.7,'#a3bd4c');
 x.lineCap='round';x.lineJoin='round';x.strokeStyle='#e3cd98';x.lineWidth=1.5*k;for(const pth of[...PATHS,AUFWEG,DAWEG,COLWEG]){x.beginPath();pth.forEach((q,i)=>{const [px,py]=tp(q[0],q[1]);i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke()}
 x.save();x.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU,r=islandR(a)-.2;const [px,py]=tp(Math.cos(a)*r,Math.sin(a)*r);i?x.lineTo(px,py):x.moveTo(px,py)}x.clip();x.strokeStyle='#6fcfc0';x.lineWidth=2*RW*k;x.beginPath();RIV.forEach((q,i)=>{const [px,py]=tp(q[0],q[1]);i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke();x.restore();
 x.fillStyle='#a8622f';for(const b of BRIDGES){const [px,py]=tp(b.x-1,b.z-3);x.fillRect(px,py,2*k,6*k)}{const [px,py]=tp(0,-1.5);x.fillStyle='#ecd6aa';x.beginPath();x.arc(px,py,4.4*k,0,TAU);x.fill()}
 x.fillStyle='#5f8a2f';for(const t of W.trees){const [px,py]=tp(t.x,t.z);x.beginPath();x.arc(px,py,8,0,TAU);x.fill()}
 x.fillStyle='#8f6446';for(const r of W.rocks){const [px,py]=tp(r.x,r.z);x.beginPath();x.arc(px,py,9,0,TAU);x.fill()}
 const lab=(t,a,b,c)=>{const [px,py]=tp(a,b);x.fillStyle=c;x.beginPath();x.arc(px,py,16,0,TAU);x.fill();x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.font='800 28px "Baloo 2",sans-serif';x.textAlign='center';x.fillStyle='#4a3a28';x.fillText(t,px,py-24)};
 lab('Holms Zelt',POS.holmTent[0],POS.holmTent[1],'#3fbf9b');lab('Brett',POS.board[0],POS.board[1],'#e0584a');lab(S.built.house?'Dein Haus':'Dein Zelt',POS.house[0],POS.house[1],'#4a86d0');
 if(S.built.shop){lab('Kikis Laden',POS.shop[0],POS.shop[1],'#ff8a5c');lab('Salon',POS.salon[0],POS.salon[1],'#b48ae0')}if(W.npcs.mira)lab('Pflanzenladen',POS.flor[0]+1.6,POS.flor[1]+2.2,'#6fae5a');for(const v of S.villagers)lab(NPCDEF[v].n,POS[v][0],POS[v][1],NPCDEF[v].col);lab('Leuchtturm',LH[0],LH[1],'#e8504a');
 // rote Ausrufezeichen: Hier wartet etwas auf dich
 for(const m of meldungen()){const q=m.o();if(!q)continue;const [a,b]=q.drin?tp(POS.house[0],POS.house[1]):tp(q.x,q.z);x.fillStyle='#e8433f';x.beginPath();x.arc(a+20,b+4,19,0,TAU);x.fill();x.lineWidth=5;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.font='800 28px "Baloo 2",sans-serif';x.fillText('!',a+20,b+14)}
 const [px,py]=P.in?tp(POS.house[0],POS.house[1]):tp(P.x,P.z);x.fillStyle='#ffd24a';x.beginPath();x.arc(px,py,20,0,TAU);x.fill();x.strokeStyle='#4a3a28';x.lineWidth=5;x.stroke();x.fillStyle='#4a3a28';x.font='800 30px "Baloo 2",sans-serif';x.fillText('Du',px,py+52)})}
function openSettings(){const render=()=>{$('#shB').innerHTML=`<div class="lbl">Grafikqualität</div><div class="row">${[['ultra','Ultra'],['hoch','Hoch'],['akku','Akku sparen']].map(([k,n])=>`<button class="chip ${S.q===k?'on':''}" data-q="${k}">${n}</button>`).join('')}</div>
 <p style="color:var(--ink2);font-size:13.5px;margin:8px 2px">Ultra nutzt die volle Auflösung. Wird dein Gerät warm, passt sich die Schärfe von selbst an, damit es flüssig bleibt.</p>
 <div class="lbl">Bildrate</div><div class="row">${[[30,'30 fps'],[60,'60 fps']].map(([k,n])=>`<button class="chip ${(S.fps===30?30:60)===k?'on':''}" data-fps="${k}">${n}</button>`).join('')}</div>
 <p style="color:var(--ink2);font-size:13.5px;margin:8px 2px">Mit 60 Bildern pro Sekunde bewegt sich alles am flüssigsten. Mit 30 bleibt dein Gerät kühler und der Akku hält länger.</p>
 ${PC&&GRAFIK.n?`<p style="color:var(--ink2);font-size:13.5px;margin:8px 2px 0">Gerade etwa ${Math.round(1000/(TAKT.ms||17))} Bilder pro Sekunde. Grafikkarte: ${esc(GRAFIK.n.replace(/^ANGLE \(|\)$/g,"").split(/, | Direct3D/).slice(0,2).join(" "))}</p>`:""}${GRAFIK.art===2?`<p style="font-size:13.5px;margin:8px 2px 0">${OHNEKARTE}</p>`:""}<div class="lbl">Anzeige</div>${fsOK()?'<div class="row"><button class="chip" id="fsB">Vollbild an/aus</button></div>':''}<p style="color:var(--ink2);font-size:13.5px;margin:8px 2px 0">${PC?'Am PC passt sich das Spiel jeder Fenstergröße an.':'Mobile Crossing läuft immer im Querformat, egal in welche Richtung du dein Gerät drehst.'}</p>
 <div class="lbl">Klang</div><div class="row"><button class="chip ${S.music?'on':''}" id="mu">Musik ${S.music?'an':'aus'}</button><button class="chip ${S.sfx?'on':''}" id="sx">Geräusche ${S.sfx?'an':'aus'}</button></div>
 <div class="lbl">Spielstand übertragen</div><p style="color:var(--ink2);font-size:13.5px;margin:0 2px 8px">Kopiere deinen Spielstand als Code und füge ihn in der Web-App oder auf einem anderen Gerät wieder ein.</p><div class="row"><button class="btn alt" id="exS">Spielstand kopieren</button><button class="btn alt" id="imS">Spielstand einfügen</button></div><div id="xfer"></div>
 <div class="lbl">Spielstand</div><p style="color:var(--ink2);font-size:13.5px;margin:0 2px 8px">Dein Fortschritt wird automatisch auf diesem Gerät gespeichert.</p><div class="row"><button class="btn warn" id="rs">Neu beginnen</button></div><div id="rsc"></div>`;
 const b=$('#shB');b.querySelectorAll('[data-q]').forEach(el=>el.onclick=()=>{S.q=el.dataset.q;SAFE.n=0;taktNeu();applyQ();save();render()});b.querySelectorAll('[data-fps]').forEach(el=>el.onclick=()=>{S.fps=+el.dataset.fps;taktNeu();applyQ();save();render()});if($('#fsB'))$('#fsB').onclick=goFull;bindXfer();$('#mu').onclick=()=>{S.music=S.music?0:1;save();render()};$('#sx').onclick=()=>{S.sfx=S.sfx?0:1;save();render()};
 $('#rs').onclick=()=>{$('#rsc').innerHTML='<div class="card" style="margin-top:10px"><h3>Wirklich alles löschen?</h3><p>Deine Insel, dein Haus und alle Gegenstände gehen verloren.</p><div class="row" style="margin-top:10px"><button class="btn warn" id="rsy">Ja, neu beginnen</button><button class="btn alt" id="rsn">Abbrechen</button></div></div>';$('#rsy').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}S=null;location.reload()};$('#rsn').onclick=()=>{$('#rsc').innerHTML=''}}};openSheet('Optionen','');render()}
function saveCode(){try{S.pos=[P.x,P.z]}catch(e){}return 'MC1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function bindXfer(){const box=$('#xfer');
 $('#exS').onclick=async()=>{const code=saveCode();box.innerHTML=`<textarea class="txt code" id="xc" readonly rows="3"></textarea><p style="color:var(--ink2);font-size:13px;margin:6px 2px 0">Falls das Kopieren nicht automatisch klappt: Code antippen, alles markieren und kopieren.</p>`;$('#xc').value=code;
  try{await navigator.clipboard.writeText(code);toastText('Spielstand kopiert!',1)}catch(e){const t=$('#xc');if(!t)return;/* Fenster schon zu */t.focus();t.select();toastText('Bitte den Code markieren und kopieren.')}};
 $('#imS').onclick=()=>{box.innerHTML=`<textarea class="txt code" id="xi" rows="3" placeholder="Code hier einfügen"></textarea><div class="row" style="margin-top:8px"><button class="btn" id="xiOk">Übernehmen</button></div><div id="xiC"></div>`;
  $('#xiOk').onclick=()=>{let d=null;try{const v=$('#xi').value.trim().replace(/^MC1:/,'');d=JSON.parse(decodeURIComponent(escape(atob(v))))}catch(e){}
   if(!d||d.v!==1){toastText('Dieser Code ist leider ungültig.');sfx('no');return}
   $('#xiC').innerHTML=`<div class="card" style="margin-top:10px"><h3>Spielstand von ${esc(d.name||'?')} laden?</h3><p>Dein aktueller Spielstand auf diesem Gerät wird dabei ersetzt.</p><div class="row" style="margin-top:10px"><button class="btn warn" id="xiY">Ja, laden</button><button class="btn alt" id="xiN">Abbrechen</button></div></div>`;
   $('#xiN').onclick=()=>{$('#xiC').innerHTML=''};$('#xiY').onclick=()=>{S=Object.assign(defState(),d);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}saveT=0;location.reload()}}}}
function openHelp(){openSheet('Hilfe',`<div class="card help"><h3>Steuerung</h3><ul style="padding-left:18px;margin:8px 0 0">
<li><b>Laufen:</b> Joystick unten links. Ganz nach außen ziehen = rennen.</li><li><b>Umsehen:</b> Irgendwo auf den Bildschirm tippen und wischen – links/rechts dreht, hoch/runter neigt die Kamera. Doppeltippen setzt sie zurück.</li><li><b>A-Knopf:</b> Die Aktion über dem Knopf ausführen (schütteln, pflücken, sprechen...).</li>
<li><b>Zoomen:</b> Mit zwei Fingern auseinander- oder zusammenziehen.</li><li><b>Muschelfon:</b> Oben rechts – Rucksack, Aufträge, Garderobe, Deko und mehr.</li></ul></div>
<div class="card help"><h3>Am PC</h3><ul style="padding-left:18px;margin:8px 0 0"><li><b>Laufen:</b> WASD oder Pfeiltasten, mit Umschalt rennen.</li><li><b>Aktion:</b> Leertaste, E oder Enter. Antworten in Gesprächen mit 1 bis 9.</li><li><b>Kamera:</b> Maus ziehen oder Q und R, Mausrad zoomt. Doppelklick setzt sie zurück.</li><li><b>Fenster:</b> Tab Muschelfon, I Rucksack, J Aufträge, F Freunde, G Garderobe, M Karte, O Optionen, F1 Hilfe. Esc schließt.</li></ul></div>
<div class="card"><h3>Tipps</h3><p>Obstbäume schütteln, Bäume ohne Früchte mit der Axt hacken, Felsen beklopfen. Zum Angeln ans Ufer stellen und A drücken – beim „!“ schnell nochmal A! Die Tageszeit auf Lumina folgt der echten Uhrzeit. Nachts tanzen Glühwürmchen und die Fenster leuchten.</p></div>
<div class="card"><h3>Bäume & Pflanzen</h3><p>Hacke dreimal Holz, danach kannst du den Baum ganz fällen und den Stumpf entfernen. Samen gibt es in Miras Pflanzenladen: im Rucksack antippen, Platz suchen und mit A einpflanzen. Blumen blühen nach etwa 5 Minuten, Bäume brauchen rund 20. Junge Pflanzen kannst du wieder ausgraben.</p></div>
<div class="card"><h3>Kochen</h3><p>Samen für Tomaten, Karotten, Kartoffeln, Salat, Weizen, Erdbeeren und Kürbisse gibt es bei Mira. Nach etwa 6 Minuten kannst du ernten. Tomaten und Erdbeeren tragen danach immer wieder neu. Eine Küche kaufst du in Kikis Laden: aufstellen, davorstellen, A drücken und ein Gericht wählen. Selbst gekochtes Essen kannst du essen, verschenken, verkaufen oder deinen Freunden geben.</p></div>
<div class="card"><h3>Haus ausbauen</h3><p>Am Briefkasten vor deinem Haus (oder im Muschelfon unter „Haus“) baust du an: erst der linke Raum, dann der rechte, der hintere, das Obergeschoss und zum Schluss der Keller. Jeder Ausbau kostet Taler, Holz und Stein. Dort wählst du auch Dach, Fassade, Haustür und Briefkasten.</p></div>
<div class="card"><h3>Freundschaft & Liebe</h3><p>Sprich mit den Bewohnern: plaudern, Aufgaben erledigen, essen, schenken und gemeinsam etwas unternehmen bringt Freundschaft. Achte auf ihre Bedürfnisse und Vorlieben. Ab Freundschaftsstufe 2 kannst du mit Erwachsenen flirten. Liebesstufe 3: ein Paar werden, Stufe 4: zusammenziehen, Stufe 5: heiraten und gemeinsame Nächte im eigenen Haus. Deine Figur ist erwachsen (18+).</p></div>`)}

// ================= Tageszeit =================
// Stunde, Himmel oben, Horizont, Sonnenlicht, Stärke, Helligkeit, Glühen am Horizont, Wolken hell, Wolken Schatten
const KEYS=[[0,'#0b1434','#2a3b68','#b9b4e6',1.0,.16,'#000000','#46557f','#1c2748'],[4.8,'#18265a','#545a8c','#b9a8d8',1.05,.2,'#1a0a10','#6a6a98','#2c3460'],[6,'#4463a6','#eeb394','#ffb48a',1.25,.5,'#5a2408','#ffd0b0','#8d7fa6'],[7.5,'#4a8fd0','#f3e0c4','#ffc890',1.85,.92,'#3a1c06','#fff3e2','#b9bfd6'],[10,'#2f7fd0','#cbe5f0','#ffdab0',1.95,1,'#000000','#ffffff','#b4c6dc'],[15.5,'#3484d0','#d0e6ee','#ffd8aa',1.95,1,'#000000','#ffffff','#b4c4d8'],[18,'#4a86c4','#f6dcb0','#ffbd7c',1.95,.94,'#3c1c04','#fff0d8','#b7a9be'],[19.4,'#465a9e','#f5a06c','#ff9c62',1.6,.6,'#6a2606','#ffc09a','#8a6890'],[20.4,'#2a3874','#a86f8e','#d9a0b0',1.25,.36,'#38100c','#c08098','#4c4676'],[21.6,'#111c44','#34436f','#c4b4dc',1.05,.2,'#000000','#505c88','#212c50'],[24,'#0b1434','#2a3b68','#b9b4e6',1.0,.16,'#000000','#46557f','#1c2748']];
let dayV=1,hourNow=12;const _c1=new THREE.Color(),_c2=new THREE.Color();
function dayCycle(){const d=new Date();let h=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;if(FEST.on||NACHT.on)h=22.3;hourNow=h;let i=0;while(KEYS[i+1][0]<h)i++;const a=KEYS[i],b=KEYS[i+1],t=(h-a[0])/(b[0]-a[0]);
 const mix=(x,y)=>_c1.copy(C(x)).lerp(C(y),t).clone();const top=mix(a[1],b[1]),hor=mix(a[2],b[2]),sc=mix(a[3],b[3]);const si=lerp(a[4],b[4],t);dayV=lerp(a[5],b[5],t);
 skyMat.uniforms.top.value.copy(top);skyMat.uniforms.hor.value.copy(hor);scene.fog.color.copy(hor);waterMat.uniforms.uSky.value.copy(hor);waterMat.uniforms.uDay.value=.35+dayV*.65;
 sun.color.copy(sc);sun.intensity=si;const su=skyMat.uniforms;su.warm.value.copy(mix(a[6],b[6]));su.cL.value.copy(mix(a[7],b[7]));su.cS.value.copy(mix(a[8],b[8]));const nn=1-sstep(.2,.7,dayV);hemi.intensity=.62+dayV*.02;hemi.color.copy(C('#fff0dc')).lerp(C('#a9a2d8'),nn*.75).lerp(hor,.12);hemi.groundColor.copy(C('#b5895f')).lerp(C('#5a5468'),nn);R.toneMappingExposure=.74+nn*.1;tint.material.color.setRGB(1,1,1).lerp(TINT,nn*(P.in?.25:.8));tint.visible=nn>.01;
 const night=1-sstep(.25,.6,dayV);const dunkel=1-sstep(.18,.42,dayV);starMat.opacity=dunkel*.95;discMat.opacity=dunkel;moon.visible=dunkel>.01;su.uNi.value=dunkel;winMat.emissiveIntensity=.55+night*.75;lampMat.emissiveIntensity=.55+night*.9;bulbM.opacity=.12+night*.88;
 for(const g of nightGlows){g.material.opacity=.06+night*.94}
 LICHT.n=night;const E=LICHT.e,W2=waterMat.uniforms;E[0].set(hor.r,hor.g,hor.b,.25+dayV*.75);E[1].set(top.r,top.g,top.b,1);W2.uTop.value.copy(top);
 const ang=(h-5.7)/14.5*PI,sv=su.sunD.value.set(Math.cos(ang)*.8,Math.sin(ang)*1.05-.03,.55).normalize();const sd=dayV>.3?new THREE.Vector3(Math.cos(ang)*.8,Math.max(.35,Math.sin(ang)),.55):new THREE.Vector3(-.4,1,.5);sd.normalize();GM.sunDir=sd;su.sunC.value.copy(sc);su.uSun.value=sstep(-.12,.02,sv.y);if(dunkel>.5){W2.uL.value.set(.3,.3,-.95).normalize();W2.uLc.value.setRGB(.62,.68,.85).multiplyScalar((dunkel-.5)*2)}else{W2.uL.value.set(sv.x,Math.max(sv.y,.06),sv.z).normalize();W2.uLc.value.copy(sc).multiplyScalar(su.uSun.value*(1-dunkel*2)*1.5)}
 roomLight.intensity=.45+night*.7;lhLight.intensity=S&&S.built.lh?night*3:0;return night}

// Sucht zweimal je Sekunde die nächsten Lampen und rechnet sie jedes Bild in den Kameraraum um
const PLATZL={x:0,y:LAND+2.3,z:-1.5,r:10,s:1.5},_lv=new THREE.Vector3();let KETTEN=null,lampT=0;
function updLicht(dt){const L=LICHT;cam.updateMatrixWorld();
 if((lampT-=dt)<0){lampT=.5;if(!KETTEN){KETTEN=[];for(const [x,y,z] of BULBS)if(Math.hypot(x,z+1.5)>PR+1.4&&!KETTEN.some(k=>Math.hypot(k.x-x,k.z-z)<3))KETTEN.push({x,y,z,r:5,s:1.5})}
  L.l=P.in?[]:[PLATZL,...KETTEN];for(const g of nightGlows){if(g.scale.x>5)continue;g.getWorldPosition(_lv);if(P.in!==_lv.x>RX/2)continue;L.l.push({x:_lv.x,y:_lv.y+.12,z:_lv.z,r:4.6,s:2.7})}}
 for(const l of L.l)l.d=Math.max(0,Math.hypot(l.x-camT.x,l.z-camT.z)-(l===PLATZL?6:0));L.l.sort((a,b)=>a.d-b.d);
 const rand=L.l.length>LN?L.l[LN].d:1e3,m=cam.matrixWorldInverse,e=m.elements,cx=e[2],cz=e[10],cl=Math.hypot(cx,cz)||1;
 for(let i=0;i<LN;i++){const l=L.l[i],p=L.p[i],w=L.w[i];if(!l){p.set(0,0,-999,0);w.set(0,-99,0,0);continue}
  const st=LICHT.n*l.s*Math.max(i?0:.001,Math.min(1,(rand-l.d)/1.5)),c=Math.max(-((l.x-cam.position.x)*cx+(l.z-cam.position.z)*cz)/cl-CURVE_OFF,0);
  _lv.set(l.x,l.y-CURVE_K*c*c,l.z).applyMatrix4(m);p.set(_lv.x,_lv.y,_lv.z,st);w.set(l.x,l.y,l.z,l===PLATZL?0:st);L.q[i].x=1/(l.r*l.r)}
 if(L.w[0].w===0)L.w[0].w=LICHT.n*1e-4}

// ================= Fireflies =================
const ffGeo=new THREE.BufferGeometry(),ffN=40,ffPos=new Float32Array(ffN*3),ffBase=[];
{const r=mulberry(31);for(let i=0;i<ffN;i++){let x,z;do{x=(r()-.5)*44;z=(r()-.5)*44}while(edge(x,z)<4);ffBase.push([x,z,r()*10]);}ffGeo.setAttribute('position',new THREE.BufferAttribute(ffPos,3))}
const ffMat=new THREE.PointsMaterial({size:.4,map:glowTex,color:C('#d6ff7a'),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,fog:false});{const ff=new THREE.Points(ffGeo,ffMat);ff.renderOrder=1000;ff.frustumCulled=false;scene.add(ff)}

// ================= Kamera =================
// Gerät die Kamera in eine Baumkrone, wird dieser Baum durchsichtig
const GLASM=new Map();const glas=m=>{let q=GLASM.get(m);if(!q){q=m.clone();q.onBeforeCompile=m.onBeforeCompile;q.colorWrite=q.depthWrite=false;GLASM.set(m,q)}return q};
function baumFrei(){for(const t of W.trees){const s=t.g.scale.x,p=t.g.position,h=(camP.y-p.y)/s,r=t.kind==='pine'?1.75:t.kind==='palm'?1.9:2.25,in_=!P.in&&h>.6&&h<4.9&&Math.hypot(camP.x-p.x,camP.z-p.z)/s<r;if(in_===!!t.glas)continue;t.glas=in_;t.g.traverse(o=>{if(!o.isMesh)return;if(in_){o.userData.voll=o.material;o.material=glas(o.material)}else if(o.userData.voll){o.material=o.userData.voll;o.userData.voll=null}})}}
let camSnap=1;const BG_IN=new THREE.Color(0);const camT=new THREE.Vector3(),camP=new THREE.Vector3();
let camEilt=false;
function updCam(dt){tastKamera(dt);const zz=zoomT*( !$('#dlg').classList.contains('hide')?.8:1)*(FEST.on?1.45:HOCH.on&&!HOCH.t?.8:1);camEilt=Math.abs(zz-zoom)>.012;zoom=lerp(zoom,zz,1-Math.exp(-dt*7));let tx,ty,tz,px,py,pz;
 const ks=1-Math.exp(-dt*8);CAMR.yaw=lerp(CAMR.yaw,CAMR.yawT,ks);CAMR.pitch=lerp(CAMR.pitch,CAMR.pitchT,ks);
 if(NACHT.on){const [hx,hz]=POS.house,a=.16+Math.sin(NACHT.t*.22)*.12;tx=hx;ty=LAND+2.3;tz=hz;px=hx+Math.sin(a)*13;py=LAND+4.6;pz=hz+Math.cos(a)*13}
 else if(P.in){updRoom(dt);const sy=Math.sin(CAMR.yaw),cy=Math.cos(CAMR.yaw);tx=RX+sy*.5+(P.x-RX)*lerp(.3,.15,sy*sy);ty=.5;tz=RZ+cy*.5+(P.z-RZ)*lerp(.3,.15,cy*cy);const D=12*zoom*camK()*1.08,hd=D*Math.cos(CAMR.pitch);px=tx+Math.sin(CAMR.yaw)*hd;py=ty+D*Math.sin(CAMR.pitch);pz=tz+Math.cos(CAMR.yaw)*hd}
 else if(GM.mode==='title'){GM.titleT+=dt*.12;const a=Math.sin(GM.titleT)*.5;tx=-10;ty=1.9;tz=10;px=-12+Math.sin(a)*8;py=6.4;pz=39.5}
 else{const fy=-Math.sin(CAMR.yaw),fz=-Math.cos(CAMR.yaw),low=1-sstep(.35,.8,CAMR.pitch);tx=P.x+Math.sin(P.rot)*.6*P.mv+fy*low*1.5;ty=gY(P.x,P.z)+.8+low*1.1;tz=P.z+Math.cos(P.rot)*.6*P.mv+fz*low*1.5;
  if(FEST.on){tx=lerp(tx,LH[0],.6);tz=lerp(tz,LH[1]+7,.6);ty=4.5}const D=15.9*zoom*camK()*(1-low*.25),hd=D*Math.cos(CAMR.pitch);px=tx+Math.sin(CAMR.yaw)*hd;py=ty+D*Math.sin(CAMR.pitch);pz=tz+Math.cos(CAMR.yaw)*hd}
 const s=camSnap?1:1-Math.exp(-dt*(GM.mode==='title'?1:6.4));camSnap=0;camT.lerp(new THREE.Vector3(tx,ty,tz),s);camP.lerp(new THREE.Vector3(px,py,pz),s);cam.position.copy(camP);cam.lookAt(camT);baumFrei();
 skyG.position.copy(cam.position);skyG.visible=!P.in;scene.background=P.in?BG_IN:null;
 sun.position.set(0,0,0).addScaledVector(GM.sunDir||new THREE.Vector3(0,1,0),70)}

// ================= Update =================
// ================= Hindernisse und Wege =================
// Gebäude, Deko und Möbel werden aus ihrer echten Form in ein Raster (10 cm) übertragen: lo = Abstand zum nächsten Hindernis in Körperhöhe, hi = in Kopfhöhe.
// Darauf bauen die Kollision deiner Figur und die Wegsuche der Bewohner und Tiere auf, damit niemand in Wänden, Möbeln oder Laternen steckt.
const HIND={out:null,in:null,R:.9};
function punkte(o,raum,f){const m=new THREE.Matrix4(),inv=raum.matrixWorld.clone().invert(),A=V3(),B=V3(),C=V3();o.updateMatrixWorld(true);
 o.traverse(q=>{if(!q.isMesh||q.isInstancedMesh||q.material===FUSSM||!q.geometry.attributes.position)return;const G=q.geometry,p=G.attributes.position,I=G.index,n=I?I.count:p.count;m.multiplyMatrices(inv,q.matrixWorld);
  for(let i=0;i<n;i+=3){const a=I?I.getX(i):i,b=I?I.getX(i+1):i+1,c=I?I.getX(i+2):i+2;A.fromBufferAttribute(p,a).applyMatrix4(m);B.fromBufferAttribute(p,b).applyMatrix4(m);C.fromBufferAttribute(p,c).applyMatrix4(m);
   if(Math.max(A.y,B.y,C.y)<.12||Math.min(A.y,B.y,C.y)>1.75)continue;const l=Math.max(A.distanceTo(B),B.distanceTo(C),A.distanceTo(C)),k=Math.min(60,Math.max(1,Math.ceil(l/.07)));
   for(let u=0;u<=k;u++)for(let v=0;v<=k-u;v++){const w=k-u-v,y=(A.y*u+B.y*v+C.y*w)/k;if(y>=.12&&y<=1.75)f((A.x*u+B.x*v+C.x*w)/k,y,(A.z*u+B.z*v+C.z*w)/k)}}})}
// Form eines Möbelstücks, auf 5 cm genau
const FORMEN={};function form(id){if(FORMEN[id])return FORMEN[id];const g=mkFurn(id),S=new Set(),L=[],o=new THREE.Group();punkte(g,o,(x,y,z)=>{const a=Math.round(x*20),b=Math.round(y*20),c=Math.round(z*20),k=(a+99)*40000+(b+9)*200+c+99;if(!S.has(k)){S.add(k);L.push([a/20,b/20,c/20])}});freeBaked(g);nightGlowsClean();return FORMEN[id]=L}
const drehR=(r,x,z)=>{r&=3;return r===0?[x,z]:r===1?[-z,x]:r===2?[-x,-z]:[z,-x]};// wie rotation.y=-r*90°
function mkFeld(x0,z0,n,fuell){const lo=new Uint8Array(n*n).fill(255),hi=new Uint8Array(n*n).fill(255),setz=(x,y,z)=>{const i=Math.floor((x-x0)*10),j=Math.floor((z-z0)*10);if(i>=0&&j>=0&&i<n&&j<n)(y<.95?lo:hi)[j*n+i]=0};fuell(setz);
 const K=[];for(let a=-9;a<=9;a++)for(let b=-9;b<=9;b++){const d=Math.hypot(a,b)/10;if(d&&d<HIND.R)K.push([a,b,Math.round(d*250)])}
 for(const f of[lo,hi]){const q=[];for(let i=0;i<f.length;i++)if(!f[i])q.push(i);for(const i of q){const x=i%n,z=(i/n)|0;if(x&&z&&x<n-1&&z<n-1&&!f[i-1]&&!f[i+1]&&!f[i-n]&&!f[i+n])continue;for(const [a,b,d] of K){const u=x+a,v=z+b;if(u<0||v<0||u>=n||v>=n)continue;const k=v*n+u;if(f[k]>d)f[k]=d}}}
 const les=(f,x,z)=>{const u=clamp((x-x0)*10-.5,0,n-1.01),v=clamp((z-z0)*10-.5,0,n-1.01),i=u|0,j=v|0,a=u-i,b=v-j,k=j*n+i;return((f[k]*(1-a)+f[k+1]*a)*(1-b)+(f[k+n]*(1-a)+f[k+n+1]*a)*b)/250-.03};
 return{lo:(x,z)=>les(lo,x,z),hi:(x,z)=>les(hi,x,z)}}
function moebelIn(where,setz){for(const p of W.placed)if(p.where===where&&!FURN[p.o.id].flat)for(const [x,y,z] of form(p.o.id)){const [a,b]=drehR(p.o.r,x,z);setz(p.x+a,y,p.z+b)}}
function feld(){const w=P.in?'in':'out';if(HIND[w])return HIND[w];
 return HIND[w]=P.in?mkFeld(RX-4,RZ-4,80,setz=>{moebelIn('in',setz);const alt=ROOMW.map(q=>q.g.scale.y);ROOMW.forEach(q=>q.g.scale.y=1);room.updateMatrixWorld(true);for(const q of ROOMW)punkte(q.g,room,(x,y,z)=>setz(RX+x,y,RZ+z));ROOMW.forEach((q,i)=>q.g.scale.y=alt[i])})
 :mkFeld(-32,-32,640,setz=>{moebelIn('out',setz);for(const k in W.bld){const o=W.bld[k],q=new THREE.Group();q.position.y=o.position.y;q.updateMatrixWorld(true);punkte(o,q,setz)}})}
// Wie tief steckt jemand mit Körperradius rb und Kopfradius rh im Hindernis? <=0 heißt frei
const eng=(x,z,rb,rh)=>{const f=feld();return Math.max(rb-f.lo(x,z),rh?rh-f.hi(x,z):-9)};
// Kopfradius mit Frisur und Hut
function kopfR(c){const u=c.userData;if(u.kr)return u.kr;let r=.36;const v=V3(),m=new THREE.Matrix4();c.updateMatrixWorld(true);const inv=u.head.matrixWorld.clone().invert(),s=u.b.scale.x;u.head.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;m.multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<p.count;i+=2){v.fromBufferAttribute(p,i).applyMatrix4(m);if(v.y>-.25)r=Math.max(r,Math.hypot(v.x,v.z))}});return u.kr=Math.min(.7,r*s)}
const abstand=(a,b)=>Math.max(.7,kopfR(a)+kopfR(b));
// Wegenetz (20 cm). art 0: Bewohner, 1: Haustier
const NETZE={};function wegeNeu(nurIn){HIND.in=null;if(!nurIn)HIND.out=null;for(const k in NETZE)if(!nurIn||k[0]==='i')delete NETZE[k];if(W.npcs)for(const n of Object.values(W.npcs))n.weg=null;if(W.pets)for(const p of W.pets)p.weg=null}
function netz(art){const k=(P.in?'i':'o')+art;if(NETZE[k])return NETZE[k];const n=P.in?40:320,x0=P.in?RX-4:-32,z0=P.in?RZ-4:-32;return NETZE[k]={n,x0,z0,art,f:new Uint8Array(n*n),y:new Float32Array(n*n),g:new Float32Array(n*n),von:new Int32Array(n*n),st:new Uint32Array(n*n),v:0}}
function begeh(N,i,j){if(i<1||j<1||i>=N.n-1||j>=N.n-1)return false;const k=j*N.n+i;if(N.f[k])return N.f[k]===1;const x=N.x0+(i+.5)*.2,z=N.z0+(j+.5)*.2,tier=N.art===1;let ok=true;
 if(P.in)ok=Math.abs(x-RX)<3.5&&Math.abs(z-RZ)<3.5;else{const b=onBridge(x,z);ok=b?b!==PIER&&Math.abs(x-b.x)<.62:walkE(x,z)>.15&&!aufWand(x,z);if(ok&&!b)for(const c of col)if(Math.hypot(c.x-x,c.z-z)<c.r+(tier?.2:.36)){ok=false;break}}
 if(ok)ok=tier?eng(x,z,.22,0)<=0:eng(x,z,.32,.5)<=0;N.f[k]=ok?1:2;if(ok)N.y[k]=P.in?0:gY(x,z);return ok}
const zelle=(N,x,z)=>[Math.floor((x-N.x0)/.2),Math.floor((z-N.z0)/.2)],mitte=(N,i,j)=>[N.x0+(i+.5)*.2,N.z0+(j+.5)*.2];
function freiBei(N,x,z,r=12){const [a,b]=zelle(N,x,z);let best=null,bd=1e9;for(let q=0;q<=r;q++){for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++){if(Math.max(Math.abs(i),Math.abs(j))!==q||!begeh(N,a+i,b+j))continue;const d=i*i+j*j;if(d<bd){bd=d;best=[a+i,b+j]}}if(best&&q*q>=bd)break}return best}
const stufOk=(N,a,b)=>Math.abs(N.y[a]-N.y[b])<.34;
function sicht(N,x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),m=Math.max(1,Math.ceil(d/.08));let v=-1;for(let i=0;i<=m;i++){const [a,b]=zelle(N,x0+(x1-x0)*i/m,z0+(z1-z0)*i/m);if(!begeh(N,a,b))return false;const k=b*N.n+a;if(v>=0&&v!==k&&!stufOk(N,v,k))return false;v=k}return true}
// A*: kürzester begehbarer Weg als Liste von Punkten oder null
function wegSuche(N,x0,z0,x1,z1){const s=freiBei(N,x0,z0),e=freiBei(N,x1,z1);if(!s||!e)return null;const n=N.n,S0=s[1]*n+s[0],E=e[1]*n+e[0],ex=e[0],ez=e[1],ver=++N.v,H=[],h=k=>{const a=Math.abs(k%n-ex),b=Math.abs((k/n|0)-ez);return Math.max(a,b)+.414*Math.min(a,b)};
 const rein=(f,k)=>{let i=H.length;H.push([f,k]);while(i){const p=(i-1)>>1;if(H[p][0]<=f)break;H[i]=H[p];i=p}H[i]=[f,k]},raus=()=>{const t=H[0],l=H.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=l[0])break;H[i]=H[c];i=c}H[i]=l}return t};
 N.st[S0]=ver;N.g[S0]=0;N.von[S0]=-1;rein(h(S0),S0);let ok=false;
 while(H.length){const [f,k]=raus();if(k===E){ok=true;break}if(f>N.g[k]+h(k)+1e-3)continue;const i=k%n,j=k/n|0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b||!begeh(N,i+a,j+b))continue;if(a&&b&&(!begeh(N,i+a,j)||!begeh(N,i,j+b)))continue;const q=(j+b)*n+i+a;if(!stufOk(N,k,q))continue;const g=N.g[k]+(a&&b?1.414:1);if(N.st[q]!==ver||g<N.g[q]-1e-4){N.st[q]=ver;N.g[q]=g;N.von[q]=k;rein(g+h(q),q)}}}
 if(!ok)return null;const L=[];for(let k=E;k>=0;k=N.von[k])L.push(mitte(N,k%n,k/n|0));L.reverse();const W=[L[0]];let i=0;while(i<L.length-1){let j=Math.min(L.length-1,i+60);while(j>i+1&&!sicht(N,L[i][0],L[i][1],L[j][0],L[j][1]))j--;W.push(L[j]);i=j}return W}
// Alle anderen, denen o nicht zu nahe kommen soll: [x,z,Mindestabstand]
function leute(o){const L=[];if(P.ch&&o!==P&&!!o.drin===P.in)L.push([P.x,P.z,abstand(o.ch,P.ch)]);for(const m of Object.values(W.npcs))if(m!==o&&!!m.drin===P.in&&!m.schau)L.push([m.x,m.z,abstand(o.ch,m.ch)]);return L}
// Geht einen Schritt auf (tx,tz) zu. Ergebnis: 1 unterwegs, 0 angekommen, -1 kein Weg
function geh(n,dt,tx,tz,sp){const N=netz(0);if(!n.weg||n.wz[0]!==tx||n.wz[1]!==tz){n.weg=wegSuche(N,n.x,n.z,tx,tz);n.wz=[tx,tz];n.wi=0;n.klemm=0;if(!n.weg)return -1}
 while(n.wi<n.weg.length&&Math.hypot(n.weg[n.wi][0]-n.x,n.weg[n.wi][1]-n.z)<.12)n.wi++;if(n.wi>=n.weg.length)return 0;
 n.v=lerp(n.v||.25,sp*(n.wi===n.weg.length-1?clamp(Math.hypot(tx-n.x,tz-n.z)/.45,.35,1):1),1-Math.exp(-dt*4));sp=n.v;
 const w=n.weg[n.wi],dx=w[0]-n.x,dz=w[1]-n.z,d=Math.hypot(dx,dz),q=Math.min(d,sp*dt),L=leute(n),x0=n.x,z0=n.z,frei=(x,z)=>{for(const [a,b,m] of L){const e=Math.hypot(x-a,z-b);if(e<m&&e<Math.hypot(x0-a,z0-b)-1e-4)return false}return true};
 // Steht jemand im Weg, rechts oder links vorbei
 const auf=begeh(N,...zelle(N,x0,z0)),bl=n.wi&&!sicht(N,x0,z0,w[0],w[1]);let ging=false;for(const a of n.seite===-1?[0,-.6,-1.2,-1.75,1.2,1.75]:[0,.6,1.2,1.75,-1.2,-1.75]){const c=Math.cos(a),s=Math.sin(a),x=x0+(dx*c-dz*s)/d*q,z=z0+(dx*s+dz*c)/d*q;if(!frei(x,z)||a&&auf&&!begeh(N,...zelle(N,x,z)))continue;n.x=x;n.z=z;ging=true;break}
 if(bl&&auf&&n.klemm>.3)n.weg=null;
 const v=Math.hypot(n.x-x0,n.z-z0);n.klemm=Math.hypot(w[0]-n.x,w[1]-n.z)>d-.25*q?(n.klemm||0)+dt:Math.max(0,(n.klemm||0)-dt);if(n.klemm>1.2){n.klemm=0;n.weg=null;n.seite=n.seite===-1?1:-1}
 if(ging&&v>1e-5){const a=Math.atan2(n.x-x0,n.z-z0)-n.rot;n.rot+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*7);return 1}n.staut=(n.staut||0)+dt;return 2}
// Versperrt jemand deiner Figur den Weg, tritt die Person zur Seite
function platzDa(dt,a){for(const n of Object.values(W.npcs)){const dx=n.x-P.x,dz=n.z-P.z,d=Math.hypot(dx,dz);if(!!n.drin!==P.in||n.schau||NPCDEF[n.id].fixed||d>abstand(n.ch,P.ch)+.12||(dx*Math.sin(a)+dz*Math.cos(a))/d<.3)continue;const N=netz(0);for(const w of[1.2,-1.2,.5,-.5,2,-2]){const b=Math.atan2(dx,dz)+w,x=n.x+Math.sin(b)*dt*1.4,z=n.z+Math.cos(b)*dt*1.4;if(begeh(N,...zelle(N,x+Math.sin(b)*.15,z+Math.cos(b)*.15))){n.x=x;n.z=z;n.weg=null;n.mvT=.2;break}}}}
// Blick im Stand: nie auf eine Wand direkt vor der Nase
function blickFrei(n){const ok=a=>{const f=feld();for(const d of[.7,1.15]){const x=n.x+Math.sin(a)*d,z=n.z+Math.cos(a)*d;if(f.lo(x,z)<.15||f.hi(x,z)<.2)return false}return true};for(const d of[0,.6,-.6,1.2,-1.2,1.8,-1.8,2.5,-2.5,PI])if(ok(n.rot+d))return n.rot+d;return n.rot}
const drehZu=(n,a,k)=>{let q=a-n.rot;q=Math.atan2(Math.sin(q),Math.cos(q));n.dreh=Math.abs(q)<.04?0:Math.min(1,(n.dreh||0)+k*.7);n.rot+=q*k*Math.max(.12,n.dreh)};// dreht weich an und aus
function collide(nx,nz){if(!P.in)for(const c of col){const pr=.32,dx=nx-c.x,dz=nz-c.z,d=Math.hypot(dx,dz),m=c.r+pr;if(d<m&&d>1e-4){nx=c.x+dx/d*m;nz=c.z+dz/d*m}}
 if(P.ch)for(const [a,b,m] of leute(P)){const dx=nx-a,dz=nz-b,d=Math.hypot(dx,dz),alt=Math.min(m,Math.hypot(P.x-a,P.z-b));if(d<alt&&d>1e-4){nx=a+dx/d*alt;nz=b+dz/d*alt}}
 const rh=P.ch?kopfR(P.ch):.4,vor=Math.max(0,eng(P.x,P.z,.32,rh));for(let i=0;i<4;i++){const e=eng(nx,nz,.32,rh);if(e<=vor)break;const gx=eng(nx+.05,nz,.32,rh)-eng(nx-.05,nz,.32,rh),gz=eng(nx,nz+.05,.32,rh)-eng(nx,nz-.05,.32,rh),g=Math.hypot(gx,gz);if(g<1e-4)return null;nx-=gx/g*(e-vor+.002);nz-=gz/g*(e-vor+.002)}
 if(eng(nx,nz,.32,rh)>vor+.012||Math.hypot(nx-P.x,nz-P.z)>.6)return null;
 if(P.ch)for(const [a,b,m] of leute(P)){const d=Math.hypot(nx-a,nz-b);if(d<m-.03&&d<Math.hypot(P.x-a,P.z-b)-1e-3)return null}
 if(P.in){nx=clamp(nx,RX-3.45,RX+3.45);nz=clamp(nz,RZ-3.45,RZ+3.45)}else if(walkE(nx,nz)<0&&!onBridge(nx,nz)){return null}else if(Math.abs(gY(nx,nz)-gY(P.x,P.z))>.3&&!aufWand(P.x,P.z)){return null}else{const b=onBridge(P.x,P.z);if(b&&b!==PIER&&Math.abs(nx-b.x)>.78&&riverE(nx,nz)<.24)return null}return[nx,nz]}
let accT=0;
function update(dt){U.t.value+=dt;const t=U.t.value;
 const night=dayCycle();ffMat.opacity=night;if(night>.05){for(let i=0;i<ffN;i++){const b=ffBase[i];ffPos[i*3]=b[0]+Math.sin(t*.4+b[2])*1.5;ffPos[i*3+1]=hAt(b[0],b[1])+.7+Math.sin(t*1.3+b[2]*2)*.4;ffPos[i*3+2]=b[1]+Math.cos(t*.35+b[2])*1.5}ffGeo.attributes.position.needsUpdate=true}
 // Spieler
 if(GM.mode==='play'&&P.ch){let ix=IN.x,iy=IN.y,im=IN.m;if(keys.KeyA||keys.ArrowLeft)ix=-1;if(keys.KeyD||keys.ArrowRight)ix=1;if(keys.KeyW||keys.ArrowUp)iy=-1;if(keys.KeyS||keys.ArrowDown)iy=1;if(movingKeys()){im=keys.ShiftLeft||keys.ShiftRight?1:.7;KEYH.lauf+=dt;const l=Math.hypot(ix,iy)||1;ix/=l;iy/=l}
  if(uiBusy()||P.lock||NACHT.on||HOCH.on&&!HOCH.t||(P.act==='stroke'||P.act==='koch'||P.act==='essen')&&P.actT>0||P.actT>.2&&WZ[P.act]&&WZ[P.act].K)im=0;
  if(P.sit&&im>.2)P.sit=null;
  if(im>.15&&!P.sit){const run=im>.9;const sp=P.v=lerp(Math.max(P.v||0,.9),(run?6.2:3.6)*Math.min(1,im*1.2),1-Math.exp(-dt*(run?7:11)));const cy=Math.cos(CAMR.yaw),sy=Math.sin(CAMR.yaw);const a=Math.atan2(ix*cy+iy*sy,-ix*sy+iy*cy);let dr=a-P.rot;dr=Math.atan2(Math.sin(dr),Math.cos(dr));P.rot+=dr*Math.min(1,dt*12);
   const ddx=Math.sin(a)*sp*dt,ddz=Math.cos(a)*sp*dt;const r=collide(P.x+ddx,P.z+ddz)||collide(P.x+ddx,P.z)||collide(P.x,P.z+ddz),vx=P.x,vz=P.z;if(r){P.x=r[0];P.z=r[1]}const geht=Math.hypot(P.x-vx,P.z-vz)>.2*sp*dt;P.steckt=geht?0:(P.steckt||0)+dt;if(P.steckt>.4)platzDa(dt,a);P.mv=lerp(P.mv,P.steckt>.12?0:1,dt*8);P.run=run;if(run&&!P.steckt&&!P.in&&rnd()<dt*12)bits(P.x,hAt(P.x,P.z)+.05,P.z,edge(P.x,P.z)<2.6?'#f2dfae':'#d3dc8a',1,{sp:.3,sy:0,up:1,g:-1,life:.4,s:.8});if(P.in||rnd()<dt*4){}
   }
  else{P.mv=lerp(P.mv,0,dt*10);P.v=0}
  // Im Bett bleibt der Hut am Haken
  {const o=!!(P.sit&&P.sit.lie&&S.outfit.hat!=='none');if(o!==!!P.ohneHut){P.ohneHut=o;rebuildPlayer()}}
  const y=P.in?0:gY(P.x,P.z);P.ch.position.set(P.x,y+(P.sit?0:teppY(P.x,P.z,P.in)),P.z);P.ch.rotation.y=P.rot;P.ch.userData.sit=P.sit?(P.sit.lie?2:1):0;P.ch.userData.ruhe=P.tool||P.actT>0||FISH.ph!=='idle'||P.lock;animChar(P.ch,t,P.mv>.3,P.run);
  // Schritt genau dann, wenn in der Laufbewegung ein Fuß aufsetzt
  {const u=P.ch.userData,k=Math.floor(u.ph/PI+.5)%16;if(k!==P.fuss){if(P.fuss!==undefined&&u.amp>.4&&P.mv>.3&&!P.sit&&!P.steckt)fussTritt(bodenArt(P.x,P.z),P.run,k&1);P.fuss=k}}
  const u=P.ch.userData;
  // Sitzen und Liegen: erst zur Möbelrichtung drehen, dann nach hinten kippen (YXZ). Im Bett: Füße am Fußende, Kopf auf dem Kissen
  {const l=!!(P.sit&&P.sit.lie),c=P.ch,b=P.in||!P.sit?0:hAt(P.sit.x,P.sit.z);c.rotation.order='YXZ';c.rotation.x=l?LIEG.kipp-PI/2:0;c.scale.setScalar(l?LIEG.s:1);const f=c.children.find(o=>o.material===FUSSM);if(f)f.visible=!l;
   if(P.sit){const r=c.rotation.y=P.sit.rot,o=l?P.sit.f||(P.sit.f=liegFuss(c)):0;c.position.set(P.sit.x+Math.sin(r)*o,b+(l?LIEG.y:P.sit.y-.43),P.sit.z+Math.cos(r)*o)}}
  if(P.actT>0){P.actT-=dt;const k=1-P.actT/P.actD,s=Math.sin(k*PI);
   // beim Ausholen so nah herangehen, dass die Klinge auch trifft
   if(P.ran){const [x,z,m]=P.ran,dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(k>.44||d<=m)P.ran=null;else{const q=Math.min(d-m,dt*2.6)/d,e=collide(P.x+dx*q,P.z+dz*q);if(e&&Math.hypot(e[0]-x,e[1]-z)<d-1e-4){P.x=e[0];P.z=e[1]}else P.ran=null}}const a=u.arms[0];if(P.hit&&k>=(WZ[P.act]&&WZ[P.act].hit||.5)){const f=P.hit;P.hit=null;f()}if(WZ[P.act]&&WZ[P.act].K);else if(P.act==='pick'||P.act==='push')handgriff(u,k);else if(P.act==='stroke'){// in die Hocke gehen und über den Kopf streicheln
    const e=smooth3(0,.16,k)*smooth3(1,.86,k),w=Math.sin((P.actD-P.actT)*5.2);u.legs.forEach((l,i)=>{l.rotation.x=-1.05*e;bend(l,2*e,-.95*e)});P.ch.position.y-=.235*e;u.b.rotation.x=.3*e;u.head.rotation.x=.12*e;u.head.rotation.y*=1-e;a.rotation.x=lerp(a.rotation.x,-1.12-.13*w,e);a.rotation.z=lerp(a.rotation.z,.1+.16*w,e);bend(a,-.25*e-.1*w*e);u.arms[1].rotation.x=lerp(u.arms[1].rotation.x,-.75,e);bend(u.arms[1],-1*e)}else if(P.act==='koch'){// mit kreisender Hand im Topf rühren
    const e=smooth3(0,.12,k)*smooth3(1,.88,k),w=(P.actD-P.actT)*6.5;a.rotation.x=lerp(a.rotation.x,-1.05+.12*Math.cos(w),e);a.rotation.z=lerp(a.rotation.z,-.12+.16*Math.sin(w),e);bend(a,-.55*e);u.arms[1].rotation.x=lerp(u.arms[1].rotation.x,-.6,e);bend(u.arms[1],-.7*e);u.head.rotation.x=.16*e}
   else if(P.act==='essen'){// Teller in der einen Hand, die andere führt zum Mund
    const e=smooth3(0,.1,k)*smooth3(1,.92,k),w=Math.pow(Math.max(0,Math.sin((P.actD-P.actT)*4.8)),.7);a.rotation.x=lerp(a.rotation.x,-.75-.55*w,e);a.rotation.z=lerp(a.rotation.z,-.25-.1*w,e);bend(a,(-.75-.95*w)*e);u.arms[1].rotation.x=lerp(u.arms[1].rotation.x,-.8,e);bend(u.arms[1],-.75*e);u.head.rotation.x=(.1-.08*w)*e}
   else{u.arms.forEach((a,i)=>{a.rotation.x=lerp(a.rotation.x,-1.3,s);a.rotation.z=lerp(a.rotation.z,(i?-1:1)*.22,s);bend(a,-.35*s)})}}
  werkzeug(u,dt);
  updFish(dt);
  TGT=findTarget();const lbl=P.sit?'Aufstehen':TGT?TGT.label:(FISH.ph!=='idle'?'Einholen':DECO.on&&DECO.id?ITEMS[DECO.id]?'Einpflanzen':'Platzieren':'');{const s=FISH.ph!=='idle'?'Einholen':DECO.on&&DECO.id?ITEMS[DECO.id]?'Einpflanzen':'Platzieren':lbl;if(s!==GM.lbl){GM.lbl=s;$('#actLbl').textContent=s;$('#btnA').classList.toggle('dim',!s)}}
  updDeco();
 }
 // NPCs
 for(const n of Object.values(W.npcs)){n.t+=dt;const d=NPCDEF[n.id];let mv=false,run=false;const dp=Math.hypot(P.x-n.x,P.z-n.z);
  if(n.talk>0)n.talk-=dt;
  if(drinnen(n,dt))mv=lebDrin(n,dt);
  else if(n.schau){drehZu(n,Math.atan2(n.schau[0]-n.x,n.schau[1]-n.z),1-Math.exp(-dt*3))}
  else if(P.in||NPCDEF[n.id].fixed&&!n.fest&&!n.heim){if(d.fixed){n.x=d.fixed[0];n.z=d.fixed[1]}if(dp<5&&!P.in)drehZu(n,Math.atan2(P.x-n.x,P.z-n.z),Math.min(1,dt*5))}
  else if(n.fest){// zum Lichterfest: den richtigen Weg über die Brücke nehmen
   const dd=Math.hypot(n.fest[0]-n.x,n.fest[1]-n.z);run=dd>5;const g=n.da?0:geh(n,dt,n.fest[0],n.fest[1],run?3.6:2);mv=g===1;if(g<=0||dd<1&&n.staut>1.5)n.da=1;if(n.da)drehZu(n,Math.atan2(LH[0]-n.x,LH[1]-n.z),1-Math.exp(-dt*3))}
  else if(n.heim){// nach dem Fest wieder nach Hause
   const dd=Math.hypot(n.home[0]-n.x,n.home[1]-n.z);if(n.talk>0)drehZu(n,Math.atan2(P.x-n.x,P.z-n.z),Math.min(1,dt*5));else{const g=geh(n,dt,n.home[0],n.home[1],2.1);mv=g===1;if(g<=0||dd<(d.fixed?.12:1.2)){n.heim=0;n.wait=1;n.weg=null}}}
  else if(n.talk>0||dp<2.4&&GM.mode==='play'){n.weg=null;n.wait=Math.max(n.wait,.6);drehZu(n,Math.atan2(P.x-n.x,P.z-n.z),Math.min(1,dt*5))}
  else{n.wait-=dt;if(n.wait<=0){const g=geh(n,dt,n.tx,n.tz,n.id==='holm'?.9:1.3);mv=g===1;
    if(g<=0||n.staut>1.5){n.staut=0;n.weg=null;n.wait=2+rnd()*5;n.blick=blickFrei(n);const N=netz(0),R=d.range||2;n.tx=n.home[0];n.tz=n.home[1];for(let i=0;i<8;i++){const a=rnd()*TAU,r=rnd()*R,x=n.home[0]+Math.cos(a)*r,z=n.home[1]+Math.sin(a)*r;if(begeh(N,...zelle(N,x,z))&&Math.hypot(x-n.x,z-n.z)>.5&&!leute(n).some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+.2)){n.tx=x;n.tz=z;break}}}}
   else if(n.blick!==undefined)drehZu(n,n.blick,1-Math.exp(-dt*3))}
  if(n.mvT>0){n.mvT-=dt;mv=true}if(mv)n.staut=0;
  n.ch.position.set(n.x,(n.drin?0:gY(n.x,n.z))+teppY(n.x,n.z,n.drin),n.z);n.ch.visible=!(NACHT.on&&wohnt(n.id));if(n.fest&&!n.schau&&n.da)n.ch.position.y+=Math.abs(Math.sin(t*6+n.x))*.18;
  if(!mv)n.v=0;n.ch.rotation.y=n.rot;{const u=n.ch.userData;u.red=n.talk>0?1:0;u.redArm=n.id==='kiki'||n.id==='mira'?0:1;u.ruhe=n.arm>0||n.froh>0||!u.redArm}animChar(n.ch,n.t,mv,run);if(n.arm>0||n.froh>0)armPose(n,dt)}
 // Bäume, Steine
 // Bäume wiegen sich mit den Böen, Palmen stärker; beim Schütteln schwingen sie gedämpft aus
 for(const tr of W.trees){windAt(t,tr.x,tr.z,FW);const o=tr.g.userData.top.rotation,a=tr.g.rotation.y,q=tr.x*1.7+tr.z,s=tr.kind==='palm'?.03:tr.kind==='pine'?.011:.014,wx=(FW[0]*.7+.28*Math.sin(t*1.5+q))*s,wz=(FW[1]*.7+.22*Math.sin(t*1.23+q*1.3))*s;let rz=-(wx*Math.cos(a)-wz*Math.sin(a)),rx=wx*Math.sin(a)+wz*Math.cos(a);if(tr.shake>0){tr.shake-=dt;const k=Math.max(0,tr.shake)/.7;rz+=Math.sin(tr.shake*26.93)*.055*k;rx+=Math.sin(tr.shake*17.95)*.02*k}o.z=rz;o.x=rx}
 for(const r of W.rocks){if(r.hit>0){r.hit-=dt;const k=Math.max(0,r.hit)/.3;r.g.rotation.z=Math.sin(r.hit*62.8)*.022*k}}
 // Drops
 for(const d of W.drops){d.t+=dt;if(d.t<0)continue;/* fällt immer schneller und hüpft zweimal kurz nach */const T=.58,k=Math.min(1,d.t/T),h=(a,l,s)=>{const q=(d.t-a)/l;return q>0&&q<1?s*4*q*(1-q):0};d.m.position.y=d.y0+2*(1-k*k)+h(T,.34,.2)+h(T+.34,.18,.05);if(d.t<T+.52)d.m.rotation.y+=dt*(k<1?2.4:1);if(d.t>T&&!d.bounced){d.bounced=1;sfx('thud')}}
 updBflies(dt,night>.6);updPets(dt);updFund(dt);for(const n of Object.values(W.npcs))if(n.ch.userData.owl&&!n.drin){const ow=n.ch.userData.owl;flyOwl(ow,n,t,dt)}
 // Animationen von Deko
 for(const p of W.placed){const u=p.m.userData;if(u.fire){updFlamme(t);const q=p.x*3,n=(a,b)=>Math.sin(t*a+q)*.5+Math.sin(t*a*1.73+b)*.3+Math.sin(t*a*2.9+q*2)*.2;u.fire[0].children.forEach((m,i)=>{const b=i<4?[1,.72,.66,.78][i]:.4+.05*(i%3),f=1+n(4.6+i*.9,i*1.7)*(i<4?.2:.3);m.scale.set(b*(1.06-.35*(f-1)),b*f,b*(1.06-.35*(f-1)))});u.fire[1].scale.setScalar(1.95+n(5.2,2)*.14);if(rnd()<dt*7)spark(p.x+(rnd()-.5)*.2,p.m.position.y+.55,p.z+(rnd()-.5)*.2,rnd()<.5?'#ffb347':'#ff7a2a',{vx:.1+(rnd()-.5)*.45,vy:.9+rnd()*.9,vz:(rnd()-.5)*.45,g:.15,drag:.5,life:.8+rnd()*.7,s:.07+rnd()*.06})}
  if(u.spin)u.spin.rotation.y+=dt*1.2;if(u.fount&&rnd()<dt*14)spark(p.x+(rnd()-.5)*.1,p.m.position.y+1.35,p.z+(rnd()-.5)*.1,'#7fc8e8',{vx:(rnd()-.5)*1.4,vy:1.8,vz:(rnd()-.5)*1.4,g:-6,life:.65,s:.12})}
 // Gebäude
 if(W.bld.lh){lhLight.position.set(LH[0],7.5,LH[1])}
 if(W.bld.salon&&W.bld.salon.userData.pole)W.bld.salon.userData.pole.rotation.y+=dt*2;
 updFahne(dt,t);updDeko(dt,t);
 updAmbient(dt,t);updParts(dt);updFest(dt);updHoch(dt);updNacht(dt);updDlg(dt);updCam(dt);updLicht(dt);
 accT+=dt;if(accT>1){accT=0;if(GM.mode==='play'){updHud();respawn();updSaat();updFamilie()}}
}
function respawn(){for(const t of W.trees){const r=fruitReady(t);t.fr.forEach(f=>f.visible=r)}for(const f of W.flowers)f.g.visible=avail(f,3*60e3)&&!aufTepp(f.x,f.z,1.15);for(const s of W.shells)s.g.visible=avail(s,2*60e3)&&!aufTepp(s.x,s.z,1.1);
 // Unkraut wächst nach 10 Minuten nach, aber nicht unter aufgestellter Deko
 for(const w of W.weeds)w.g.visible=avail(w,10*60e3)&&!aufTepp(w.x,w.z,1.2)&&!placedCol.some(c=>Math.hypot(c.x-w.x,c.z-w.z)<.8);
if(W.bflies.length<6&&dayV>.3&&rnd()<.3)spawnBfly();
 for(const k of Object.keys(S.inv))if(ITEMS[k]&&(ITEMS[k].cat==='fish'||ITEMS[k].cat==='bug')&&!S.seen[k]){S.seen[k]=1;save()}updQuest()}

// ================= Audio =================
const AU={ctx:null,next:0,beat:0,mg:null,sg:null,del:null};
function auInit(){if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}try{const A=window.AudioContext||window.webkitAudioContext;AU.ctx=new A()}catch(e){return}const c=AU.ctx;
 AU.mg=c.createGain();AU.mg.gain.value=.16;AU.sg=c.createGain();AU.sg.gain.value=.5;const comp=c.createDynamicsCompressor();AU.mg.connect(comp);AU.sg.connect(comp);comp.connect(c.destination);
 AU.del=c.createDelay(1);AU.del.delayTime.value=.33;const fb=c.createGain();fb.gain.value=.32;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;AU.del.connect(lp);lp.connect(fb);fb.connect(AU.del);lp.connect(AU.mg);
 AU.next=c.currentTime+.1;const buf=c.createBuffer(1,c.sampleRate*.5,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()*2-1;AU.noise=buf;setInterval(musicTick,100);setTimeout(trittVor,300)}
function tone(f,dur,type,vol,dest,when,att=.005){const c=AU.ctx;if(!c)return;const t=when||c.currentTime;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dest||AU.sg);o.start(t);o.stop(t+dur+.05);return o}
const mtf=m=>440*Math.pow(2,(m-69)/12);
function musicTick(){const c=AU.ctx;if(!c||!S||!S.music||GM.mode==='title'&&false)return;const night=dayV<.35;while(AU.next<c.currentTime+.35){const b=AU.beat++,sp=60/(night?70:92)/2,t=AU.next;
 const prog=[[0,4,7],[-3,0,4],[5,9,12],[7,11,14]],ch=prog[Math.floor(b/16)%4],root=60+(night?-5:0);
 if(b%8===0){tone(mtf(root-12+ch[0]),1.6,'sine',.45,AU.mg,t,.04);tone(mtf(root+ch[1]),1.2,'triangle',.12,AU.mg,t,.08);tone(mtf(root+ch[2]),1.2,'triangle',.1,AU.mg,t,.08)}
 if(b%8===4&&!night)tone(mtf(root-12+ch[2]),.8,'sine',.3,AU.mg,t,.03);
 const pent=[0,2,4,7,9,12,14,16];if(rnd()<(night?.3:.5)){const n=root+12+pick(pent)+(rnd()<.3?ch[0]:0);const o=tone(mtf(n),night?.9:.5,'triangle',.22,AU.mg,t);if(o){const g2=c.createGain();g2.gain.value=.5;o.connect(g2);g2.connect(AU.del)}}
 if(FEST.on&&b%2===0)tone(mtf(root+24+pick(pent)),.3,'square',.04,AU.mg,t);AU.next+=sp}}
function sfx(k){const c=AU.ctx;if(!c||!S||!S.sfx)return;const t=c.currentTime;
 const nz=(dur,f,q,vol,type='bandpass')=>{const s=c.createBufferSource();s.buffer=AU.noise;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(AU.sg);s.start(t);s.stop(t+dur)};
 switch(k){case'pick':tone(880,.12,'sine',.25);tone(1320,.18,'sine',.2,null,t+.06);break;case'pop':tone(520,.1,'triangle',.3);tone(260,.15,'sine',.25,null,t+.03);break;
 case'coin':tone(1568,.1,'square',.08);tone(2093,.25,'square',.08,null,t+.08);break;case'tick':tone(1200,.05,'sine',.12);break;case'open':tone(660,.1,'sine',.15);tone(990,.14,'sine',.12,null,t+.05);break;
 case'fanfare':[0,4,7,12].forEach((n,i)=>tone(mtf(72+n),.35,'triangle',.18,null,t+i*.09));break;case'chop':nz(.12,900,2,.5);tone(140,.12,'sine',.4);break;case'clink':tone(1900,.15,'square',.07);nz(.06,3000,3,.3);break;
 case'wuff':for(const d of[0,.17]){tone(330,.09,'triangle',.22,null,t+d);tone(210,.11,'sine',.25,null,t+d+.03)}break;case'schnurr':for(let i=0;i<26;i++)tone(i%14<7?54:62,.05,'triangle',.16,null,t+i*.075);break;
 case'rustle':nz(.45,2200,.7,.35);break;case'whoosh':nz(.25,1200,.8,.3);break;case'plop':tone(300,.15,'sine',.35);nz(.2,800,1,.4);break;case'thud':tone(120,.1,'sine',.25);break;
 case'door':nz(.2,500,1,.3);tone(220,.2,'triangle',.15);break;case'place':tone(330,.1,'triangle',.25);tone(660,.2,'sine',.2,null,t+.07);break;
 case'no':tone(200,.18,'square',.07);break;case'cloth':nz(.2,3000,.8,.2);break;case'boom':nz(.9,300,.5,.6,'lowpass');nz(.5,4000,.6,.15);break}}
// ---------- Schritte ----------
// Untergrund unter den Füßen
function bodenArt(x,z){if(P.in)return W.placed.some(p=>p.where==='in'&&FURN[p.o.id].flat&&Math.hypot(p.x-x,p.z-z)<.95)?'teppich':'holz';if(onBridge(x,z))return'holz';if(Math.hypot(x,z+1.5)<PR||x>5&&z>8&&aufT(...aufS(x,z)))return'stein';
 const e=edgeI(x,z);if(e<1.9&&riverE(x,z)>e&&cliffK(Math.atan2(z,x))<.6)return'sand';return wegD(x,z)<.8?'erde':'gras'}
// Ein Schritt besteht aus Ferse und Ballen. Dazu kommen je nach Boden Eigenklang (Holz, Stein) und viele kleine Körnchen (Sand, Erde, Gras).
// druck: dumpfer Aufprall [Hz, Abklingzeit, Stärke] · klang: Eigentöne · reib: Rauschen [von Hz, bis Hz, Anstieg, Abklingen, Stärke] · korn: Knirschen [Anzahl, Dauer, Hz, Stärke] · roll: Stärke des Ballens
const TRITT={holz:{druck:[135,.026,.6],klang:[[228,.034,.5],[367,.026,.42],[593,.017,.28],[958,.01,.15]],reib:[450,3000,.001,.012,.9],roll:.5,laut:.3},
 stein:{druck:[165,.016,.42],klang:[[430,.011,.22],[1180,.006,.12]],reib:[700,4200,.001,.013,.6],korn:[14,.05,3000,.16],roll:.55,laut:.25},
 erde:{druck:[125,.024,.42],klang:[],reib:[300,2000,.003,.03,1.15],korn:[34,.09,1700,.34],roll:.55,laut:.27},
 gras:{druck:[115,.022,.17],klang:[],reib:[500,2700,.01,.045,.8],korn:[46,.12,2100,.26],roll:.7,laut:.22},
 sand:{druck:[105,.024,.17],klang:[],reib:[380,2600,.014,.055,.9],korn:[80,.14,2100,.32],roll:.8,laut:.24},
 teppich:{druck:[128,.028,.6],klang:[[235,.02,.25]],reib:[220,1100,.004,.028,.9],roll:.5,laut:.24}};
function schrittKlang(art,run){const b=TRITT[art],sr=AU.ctx.sampleRate,n=Math.floor(sr*.34),o=new Float32Array(n),r=()=>Math.random()*2-1,v=()=>.88+Math.random()*.24;
 const tief=f=>1-Math.exp(-TAU*Math.min(f,sr*.4)/sr);
 const tritt=(t0,st,weich)=>{const i0=Math.floor(t0*sr),L=n-i0;
  {const [f,d,a]=b.druck,F=f*v(),w=weich?1.5:1;let ph=0;for(let i=0;i<L;i++){const t=i/sr;ph+=TAU*F*(1+.9*Math.exp(-t/.007))/sr;o[i0+i]+=Math.sin(ph)*a*st*(1-Math.exp(-t/(.0012*w)))*Math.exp(-t/d)}}
  for(const [f,d,a] of b.klang){const F=f*v(),A=a*v()*st*(weich?.6:1);for(let i=0;i<L;i++){const t=i/sr;o[i0+i]+=Math.sin(TAU*F*t)*A*(1-Math.exp(-t/.0006))*Math.exp(-t/d)}}
  {const [f0,f1,an,ab,a]=b.reib,h=tief(f0*v()),l=tief(f1*v()*(weich?.8:1)),A=a*st*2.2;let x=0,y=0,z=0;for(let i=0;i<L;i++){const t=i/sr;y+=l*(r()-y);z+=l*(y-z);x+=h*(z-x);o[i0+i]+=(z-x)*A*(1-Math.exp(-t/an))*Math.exp(-t/ab)}}
  if(b.korn){const [m,D,f,a]=b.korn;for(let k=0;k<m*(run?.8:1);k++){const q=i0+Math.floor(Math.pow(Math.random(),1.6)*D*sr),F=f*(.55+Math.random()*1.1),d=.0008+Math.random()*.0024,A=a*st*Math.pow(Math.random(),2)*(1-.6*(q-i0)/(D*sr)),p=Math.random()*TAU,m1=Math.min(n,q+Math.floor(d*6*sr));for(let i=q;i<m1;i++){const t=(i-q)/sr;o[i]+=Math.sin(TAU*F*t+p)*A*Math.min(1,t/.0003)*Math.exp(-t/d)*(1+.5*r())}}}};
 tritt(.002,1,false);tritt((run?.034:.078)*v(),b.roll*(run?.8:1)*v(),true);
 // gleiche Lautheit für alle Varianten, weiches Ende
 let e=0,sp=0;for(let i=0;i<n;i++){e+=o[i]*o[i]}e=Math.sqrt(e/(sr*.1));for(let i=0;i<n;i++){o[i]*=.16/e*Math.min(1,(n-i)/(sr*.05));sp=Math.max(sp,Math.abs(o[i]))}if(sp>.95)for(let i=0;i<n;i++)o[i]*=.95/sp;
 const B=AU.ctx.createBuffer(1,n,sr);B.getChannelData(0).set(o);return B}
const TRITTB={};
// Klänge nach und nach vorbereiten, damit beim Laufen nichts stockt
function trittVor(){for(const run of[false,true])for(const a in TRITT){const k=a+(run?1:0),L=TRITTB[k]||(TRITTB[k]={b:[],z:-1});for(let i=0;i<6;i++)if(!L.b[i]){L.b[i]=schrittKlang(a,run);setTimeout(trittVor,90);return}}}
function fussTritt(art,run,seite){const c=AU.ctx;if(!c||!S||!S.sfx||c.state!=='running')return;const k=art+(run?1:0),L=TRITTB[k]||(TRITTB[k]={b:[],z:-1});let i=Math.floor(Math.random()*6);if(i===L.z)i=(i+1)%6;L.z=i;const buf=L.b[i]||(L.b[i]=schrittKlang(art,run));
 const s=c.createBufferSource(),g=c.createGain(),sh=S.outfit.shoe;s.buffer=buf;s.playbackRate.value=(sh==='boots'||sh==='rain'?.93:sh==='sandal'?1.07:1)*(.95+Math.random()*.1)*(seite?1.015:.985);g.gain.value=TRITT[art].laut*1.8*(run?1.25:1)*(.82+Math.random()*.3);s.connect(g);
 if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=seite?.12:-.12;g.connect(p);p.connect(AU.sg)}else g.connect(AU.sg);s.start()}
function voice(p){if(!AU.ctx||!S||!S.sfx)return;tone(p*(.85+rnd()*.35),.07,'triangle',.07)}

// ================= Qualität & Größe =================
// Startschutz: Ist das Spiel beim letzten Mal abgestürzt (iPhone ohne freien Grafikspeicher), startet es mit sparsamerer Grafik
const SAFE={k:'mobileCrossing.start',n:0};try{SAFE.n=Math.min(3,+localStorage.getItem(SAFE.k)||0)}catch(e){}
function safeMark(n){try{n?localStorage.setItem(SAFE.k,n):localStorage.removeItem(SAFE.k)}catch(e){}}
function safeOk(){if(GM.lost)return;safeMark(0);if(SAFE.n&&S){S.q=qNow();SAFE.n=0;save()}}
function qNow(){const L=['ultra','hoch','akku'];return L[Math.min(2,Math.max(L.indexOf(S?S.q:'ultra'),0)+SAFE.n)]}
// Hält Hoch und Ultra flüssig: Schafft das Gerät die Bilder nicht mehr (warm, viel los), sinkt nur die Auflösung in kleinen Schritten und steigt später wieder.
// Bringt weniger Auflösung nichts (Stromsparmodus begrenzt auf 30 Bilder), bleibt das Bild scharf.
const fps=()=>S&&S.fps===30||TAKT.halb?30:60;// Bildrate aus den Optionen; schafft ein Gerät auch mit kleinster Schärfe keine 60, laufen gleichmäßige 30
const TAKT={K:PC?[1,.85,.72,.6,.5,.42]:[1,.85,.72,.6],i:0,b:[],weg:40,ref:0,gut:0,warte:90,fest:false,soll:-1,halb:false,lang:0,sum:0,m:0,zeit:0,eng:0,unten:0,seit:1e9,K0:'mobileCrossing.takt'};
// Grafikkarte am PC: 0 stark oder unbekannt, 1 eingebaut im Prozessor, 2 gar keine (der Browser rechnet alles selbst)
const GRAFIK={n:'',art:0},OHNEKARTE='<b>Dein Browser nutzt die Grafikkarte nicht.</b> Darum ruckelt das Spiel. Schalte in den Browser-Einstellungen unter „System“ die <b>Grafik- bzw. Hardwarebeschleunigung</b> ein und starte den Browser neu.';if(PC)try{const gl=R.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');GRAFIK.n=String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'');GRAFIK.art=/swiftshader|llvmpipe|softpipe|basic render|software/i.test(GRAFIK.n)?2:/intel(?!.*\barc\b)|radeon(\(tm\))? (vega|r\d|graphics)|mali|adreno|powervr/i.test(GRAFIK.n)?1:0}catch(e){}
try{const [q,i]=(localStorage.getItem(TAKT.K0)||'').split(':');TAKT.q0=q;TAKT.i0=clamp(+i||0,0,TAKT.K.length-1)}catch(e){}// zuletzt passende Schärfe: spart das Umschalten nach jedem Start
function taktNeu(){Object.assign(TAKT,{i:0,weg:40,ref:0,gut:0,warte:90,eng:0,unten:0,seit:1e9,fest:false,soll:-1,halb:false,lang:0,sum:0});TAKT.b.length=0;taktMerk()}
function taktMerk(){try{localStorage.setItem(TAKT.K0,qNow()+':'+TAKT.i)}catch(e){}}
const zoomt=()=>ptrs.size>1||camEilt;// Umschalten kostet kurz Zeit, deshalb nie mitten im Zoomen
function taktSetz(i){TAKT.soll=i;TAKT.weg=12;TAKT.gut=0}
function taktJetzt(){const T=TAKT;if(T.soll<0||zoomt()&&!(T.m>28))return;const n=T.soll!==T.i;T.i=T.soll;T.soll=-1;T.weg=12;if(n){applyQ();taktMerk()}}
function takt(ms){const T=TAKT;if(T.fest)return;
 // Ein einzelner Aussetzer zählt nicht. Dauert aber jedes Bild so lange, ist das Gerät überlastet und braucht sofort Entlastung
 if(ms>150){if(++T.lang<4){T.b.length=T.sum=0;T.weg=Math.min(T.weg,12);return}T.weg=0}else T.lang=0;
 if(T.weg>0||T.soll>=0){T.weg--;return}T.b.push(ms);T.sum+=ms;if(T.b.length<60&&(T.sum<1500||T.b.length<4))return;
 const n=T.b.length,k=Math.max(1,Math.round(n*.9)),a=T.b.sort((x,y)=>x-y).slice(0,k),m=T.m=a.reduce((x,y)=>x+y,0)/k,Z=1000/fps(),L=T.K.length-1;T.b=[];T.sum=0;T.seit++;
 if(m>Z*1.17){T.gut=0;
  // Eine kurze enge Stelle ist noch kein Grund umzuschalten. Und was schon einmal zu viel war, wird nicht wieder probiert: kein Hin und Her
  if(++T.eng<2&&m<Z*1.6)return;T.eng=0;if(T.seit<240)T.unten=Math.max(T.unten,Math.min(T.i+1,L));T.seit=1e9;if(!T.ref)T.ref=m;
  if(T.i<L){const z=T.K[T.i]*Math.sqrt(Z/m)*1.04;let i=T.i+1;while(i<L&&T.K[i]>z)i++;taktSetz(i)}
  else if(m>T.ref*.88&&T.ref<37&&T.ref>28){T.fest=true;taktSetz(0)}
  else if(!T.halb&&m>20){T.halb=true;T.ref=0;T.weg=12}}
 else{T.ref=0;T.eng=0;if(T.i>T.unten&&++T.gut>=T.warte&&m<Z*1.08&&P.mv<.3){T.warte=Math.min(T.warte*2,600);T.seit=0;taktSetz(T.i-1)}}}
function applyQ(){const dpr=window.devicePixelRatio||1;const q=qNow();LOD.px=q==='akku'?1.2:[.54,.75,1,1.3][Math.min(3,TAKT.i)];
 // Große Bildschirme: feste Obergrenze an Bildpunkten, sonst wären es in 4K fünfmal so viele wie am Handy
 if(PC){const [w,h]=viewSize();R.setPixelRatio(Math.min(dpr,2,Math.sqrt((q==='ultra'?5.2e6:q==='hoch'?2.4e6:1e6)/(w*h||1)))*TAKT.K[TAKT.i]);onResize();return}
 // iPhone: Mit Kantenglättung sind 2,5 Bildpunkte je Punkt nicht von 3 zu unterscheiden, sparen aber ein Drittel der Arbeit
 // iPad: Der große Bildschirm hätte mehr als doppelt so viele Bildpunkte wie ein iPhone. Mit Kantenglättung reicht etwas weniger, dafür läuft es ruhig
 const [w,h]=viewSize(),g=Math.sqrt((q==='ultra'?4.2e6:2.6e6)/(w*h||1));R.setPixelRatio(q==='akku'?Math.min(dpr,1.25):Math.max(Math.min(dpr,q==='ultra'?2.5:2,g)*TAKT.K[TAKT.i],Math.min(dpr,1.25)));onResize()}
let lastW=0,lastH=0,lvhP=null;const RS={w:0,h:0,r:0};// zuletzt gesetzte Bildgröße: gleiche Größe nicht noch einmal setzen, das leert das Bild
// iOS-Fehler: Web-Apps vom Home-Bildschirm bekommen ein zu kurzes Fenster; der Streifen darunter wird mit den Farben des angrenzenden Bildrands gefüllt
const SF={t:0,busy:false};
function stripFill(now){if(now-SF.t<(P.mv>.3||zoomt()?2400:1200))return;/* Zurücklesen bremst die Grafikkarte: selten, beim Laufen noch seltener */SF.t=now;const land=VIEW.w>VIEW.h,[L,K]=scrDim();if(isApp()&&(land?K:L)-VIEW.h>12)strip()}
// Setzt den Seitenhintergrund auf die Farben am unteren Bildrand. Auch beim Drehen: iOS zeigt dort kurz Fläche unterhalb der Seite
// Gelesen wird über einen Zwischenspeicher, damit das Spiel nicht auf die Grafikkarte warten muss
function strip(){const gl=R.getContext(),W=gl.drawingBufferWidth;if(SF.busy||!gl.fenceSync||!W||gl.isContextLost())return;SF.busy=true;
 const b=gl.createBuffer(),px=new Uint8Array(W*4),PB=gl.PIXEL_PACK_BUFFER;gl.bindBuffer(PB,b);gl.bufferData(PB,W*4,gl.STREAM_READ);gl.readPixels(0,2,W,1,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(PB,null);
 gpuDone().then(()=>{SF.busy=false;if(gl.isContextLost())return;gl.bindBuffer(PB,b);gl.getBufferSubData(PB,0,px);gl.bindBuffer(PB,null);gl.deleteBuffer(b);
  const ttl=!$('#title').classList.contains('hide'),cols=[];for(let i=0;i<9;i++){const o=Math.floor((i+.5)/9*W)*4;let r=px[o],g=px[o+1],l=px[o+2];if(ttl){const k=.35;r+=(255-r)*k;g+=(250-g)*k;l+=(240-l)*k}cols.push(`rgb(${r|0},${g|0},${l|0})`)}
  const v=`linear-gradient(to right,${cols.join(',')})`;if(v!==SF.v){SF.v=v;document.documentElement.style.setProperty('--strip',v)}})}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
// Wartet, bis die Grafikkarte alles bisher Gezeichnete fertig hat, ohne die Seite anzuhalten
async function gpuDone(){const gl=R.getContext();if(!gl.fenceSync){await pause(8);return}const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();const t=performance.now();
 while(f&&performance.now()-t<4000&&!gl.isContextLost()){await pause(6);const st=gl.clientWaitSync(f,0,0);if(st!==gl.TIMEOUT_EXPIRED)break}gl.deleteSync(f)}
// Nach dem Drehen ins Hochformat: letztes Bild hinter dem Hinweis bereitlegen
function readyShot(){if(!PAUSED||!BOOT.ok)return;R.render(scene,cam);strip()}

function isApp(){return !!(navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches)}
function viewSize(){const m=measureStage();return [m.w,m.h]}
function onResize(){[lastW,lastH]=viewSize();layoutStage();if(!DLG.typing)wahlPasst();const {w,h}=VIEW;if(w===RS.w&&h===RS.h&&R.getPixelRatio()===RS.r)return;RS.w=w;RS.h=h;RS.r=R.getPixelRatio();R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1.1?40:w/h>1.7?37:33;cam.updateProjectionMatrix()}
function camK(){const a=cam.aspect;return a<1.1?1.15:a>1.7?1.22:1.08}
addEventListener('resize',PC?applyQ:onResize);if(!PC){let w=0;addEventListener('resize',()=>{clearTimeout(w);w=setTimeout(()=>{const v=viewSize();if(S&&v[0]*v[1]>5.5e5)applyQ()},500)})}// iPad: geteilter Bildschirm
addEventListener('orientationchange',()=>{setTimeout(onResize,150);setTimeout(onResize,600)});if(window.visualViewport)visualViewport.addEventListener('resize',onResize);setInterval(()=>{if(PAUSED)return;const [w,h]=viewSize();if(w!==lastW||h!==lastH)PC?applyQ():onResize()},400);
// Hochkant pausiert das Spiel, der Dreh-Hinweis (#turn) liegt darüber. Die Erkennung (orientFix) steht in index.html
let PAUSED=false;
function orientCheck(){const was=PAUSED;PAUSED=!orientFix();if(PAUSED===was)return;
 if(PAUSED){IN.m=0;IN.x=IN.y=0;saveT=S?1:0;flushSave();if(AU.ctx&&AU.ctx.state==='running')AU.ctx.suspend();setTimeout(readyShot,600)}else{if(AU.ctx)AU.ctx.resume();onResize()}}
function orientTurn(){orientReset();orientCheck();for(const t of[120,500,1100])setTimeout(()=>{orientCheck();onResize()},t)}
addEventListener('resize',orientCheck);addEventListener('orientationchange',orientTurn);addEventListener('pageshow',orientCheck);document.addEventListener('visibilitychange',orientCheck);
try{screen.orientation.addEventListener('change',orientTurn)}catch(e){}setInterval(orientCheck,250);ORI.game=true;// ab hier übernimmt das Spiel die Dreh-Erkennung von index.html
// Letzte Sicherheit: Eine Berührung rechts außerhalb der Hochkant-Breite beweist, dass das Gerät quer liegt
addEventListener('touchstart',e=>{const q=e.touches[0];if(PAUSED&&q&&fullTall()&&q.clientX>document.documentElement.clientWidth+8){ORI.force=true;orientCheck()}},{passive:true,capture:true});
function fsOK(){const d=document,el=d.documentElement;return !!((d.fullscreenEnabled||d.webkitFullscreenEnabled)&&(el.requestFullscreen||el.webkitRequestFullscreen))}
async function goFull(){const el=document.documentElement,d=document;const isFs=d.fullscreenElement||d.webkitFullscreenElement;
 try{if(isFs){await(d.exitFullscreen||d.webkitExitFullscreen).call(d);return}const rq=el.requestFullscreen||el.webkitRequestFullscreen;if(!rq)throw 0;await rq.call(el);try{await screen.orientation.lock('landscape-primary')}catch(e){}}
 catch(e){toastText('Vollbild ist in dieser Ansicht leider nicht möglich. Über den Home-Bildschirm gestartet füllt das Spiel den ganzen Bildschirm.',1)}}

// ================= Start =================
function startIntro(){GM.mode='play';$('#hud').classList.remove('hide');$('#title').classList.add('hide');P.x=0;P.z=6;P.rot=PI;camSnap=1;updHud();updQuest();
 dialog([L0('Nach einer langen Bootsfahrt erreichst du die kleine Insel Lumina.'),L0('Die Luft riecht nach Meer und Blumen. Irgendwo ruft eine kleine Eule: „Hu-huu!“'),L0('Geh zum Platz in der Inselmitte und sprich mit Holm.')])}
function enterGame(){GM.mode='play';$('#hud').classList.remove('hide');$('#title').classList.add('hide');P.x=S.pos[0];P.z=S.pos[1];if(walkE(P.x,P.z)<0||aufWand(P.x,P.z)||col.some(c=>Math.hypot(c.x-P.x,c.z-P.z)<c.r+.3)){P.x=0;P.z=4}camSnap=1;updHud();updQuest();toastText(`Willkommen zurück, ${S.name}!`,1);if(GM.neuDaw){GM.neuDaw=0;setTimeout(()=>toastText('Neu auf Lumina: Dawson! Er wohnt im Haus mit dem blauen Dach.',1),GM.newHair?3200:1600)}if(coleJetzt())setTimeout(()=>coleJetzt()&&toastText('Coles Geschichte: '+coleJetzt().d,1),GM.newHair?4800:3200);if(GM.newHair)setTimeout(()=>toastText(`Neu in Almas Salon: ${GM.newHair}`,1),1600)}
// ---------- Neues ----------
// Beiträge für "Neues" auf der Startseite, der neueste steht oben. d: Datum, t: Überschrift, p: Punkte mit Art ('neu' = neue Funktion, 'fix' = Bugfix) und Text
const NEUES=[
 {d:'2026-12-22',t:'Neu auf Lumina: Cole!',b:['icons/cole.webp','Cole steht am Strand, neben ihm sitzt sein Hund Disco'],p:[['neu','Cole ist 27, Schmuckmacher und liebt alles, was funkelt. Seine Jeansjacke hat er Niete für Niete selbst verziert. Immer dabei: sein Hund Disco.'],['neu','Du schaltest ihn mit einer eigenen kleinen Geschichte frei. Sie beginnt, sobald es Miras Pflanzenladen gibt. Sprich dann mit Mira, sie hat am Strand etwas funkeln sehen ...'],['neu','Hilfst du Cole, zieht er in ein eigenes Haus mit lila Dach. Danach könnt ihr Freunde werden oder euch verlieben.']]},
 {d:'2026-12-22',t:'Vorschau für Haustiere',p:[['fix','Beim Erstellen siehst du dein Haustier jetzt in einer Vorschau. Fellfarbe und Name ändern sich dort sofort mit.'],['fix','Tippe die Vorschau an, um dein Tier von allen Seiten zu sehen. Das geht auch in der Garderobe und im Muschelfon unter „Haustier“.']]},
 {d:'2026-12-22',t:'Liebe, Familie und neue Münzen',p:[['neu','Die Sexualität der Bewohner legst du jetzt selbst fest. Im Muschelfon geht das unter „Freunde“ oder im Profil einer Person. Ausgelost wird nichts mehr.'],['neu','Gleichgeschlechtliche Paare können Kinder bekommen, durch eine Samenspende oder eine Adoption. Wenn ihr zusammenwohnt und Liebesstufe 5 habt, findest du im Gespräch den Punkt „Kinderwunsch“.'],['neu','Deine Taler sehen jetzt aus wie echte, geprägte Goldmünzen.'],['fix','An den Seitenfenstern der Häuser schaut keine Mauer mehr durch die Scheiben.'],['fix','Durch Teppiche auf der Wiese wächst kein Gras mehr, und Figuren stehen richtig darauf.']]},
 {d:'2026-12-22',t:'Dein Haus wächst',p:[['neu','Baue dein Haus aus! Nach und nach kannst du drei angrenzende Räume, ein Obergeschoss und einen Keller freischalten. Dafür brauchst du Taler, Holz und Stein.'],['neu','Jeder Raum lässt sich einzeln einrichten, mit eigener Tapete und eigenem Boden. Deine Familie und dein Haustier kommen mit.'],['neu','Gestalte dein Haus von außen: 9 Dächer, 11 Fassaden und 6 Haustüren stehen zur Auswahl.'],['neu','Vor deinem Haus steht jetzt ein eigener Briefkasten, den du in 5 Varianten aufstellen kannst. Dort oder im Muschelfon unter „Haus“ geht es zum Ausbau.']]},
 {d:'2026-12-22',t:'Anbauen und kochen',p:[['neu','In Miras Pflanzenladen gibt es jetzt auch Samen für Tomaten, Karotten, Kartoffeln, Salat, Weizen, Erdbeeren und Kürbisse. Einpflanzen, kurz warten und ernten!'],['neu','Kikis Laden verkauft eine Küche für dein Zuhause. Stell dich davor und koche eines von 12 Gerichten, zum Beispiel Tomatensuppe, Pizza oder Erdbeertorte.'],['neu','Selbst gekochtes Essen kannst du selbst essen, verschenken, verkaufen oder deinen Freunden geben. Sie freuen sich darüber mehr als über alles andere aus dem Rucksack.'],['neu','Kokosnuss und Eicheln sehen jetzt viel echter aus.'],['fix','Ausgewachsene Blumen aus eigenem Anbau lassen sich jetzt pflücken.']]},
 {d:'2026-12-22',t:'Miras Pflanzenladen',p:[['neu','Du kannst Bäume fällen: Hacke dreimal Holz, danach fällst du mit A den ganzen Baum. Den Baumstumpf entfernst du mit dem Spaten.'],['neu','Mira leitet jetzt einen eigenen Pflanzenladen direkt neben ihrem Haus. Bei ihr gibt es Samen für Bäume und Blumen.'],['neu','Pflanze Apfelbäume, Birnbäume, Eichen, Tannen und Palmen, wo du möchtest, und schau ihnen beim Wachsen zu.'],['neu','Neue Blumen für deinen Garten: Wiesenblumen, Tulpen, Sonnenblumen und Lavendel.']]},
 {d:'2026-12-22',t:'Viele Fehler behoben',p:[['fix','Beim Lichterfest gehen alle Bewohner über die Brücke statt durch das Wasser. Nach dem Fest laufen sie wieder nach Hause.'],['fix','Figuren und Haustiere stecken nicht mehr in Möbeln, Zelten, Häusern, Laternen oder anderen Figuren. Sie gehen jetzt außen herum.'],['fix','Bewohner bleiben nicht mehr dicht vor einer Zeltwand oder Hauswand stehen und starren sie an.'],['neu','Möbel lassen sich direkt an die Wand stellen. Geh dafür beim Platzieren einfach nah an die Wand heran.'],['neu','Beim roten Punkt zeigt dir das Muschelfon jetzt, was auf dich wartet und wo. Auf der Karte ist der Ort mit einem Ausrufezeichen markiert.']]},
 {d:'2026-12-22',t:'Hier gibt es Neues!',p:[['neu','Ab jetzt erfährst du auf der Startseite, welche neuen Funktionen dazugekommen sind und welche Fehler behoben wurden.'],['neu','Ein roter Punkt am Knopf zeigt dir, dass es einen neuen Beitrag gibt.']]}
];
const NEUES_K='mobileCrossing.neues',neuesId=b=>b.d+' '+b.t;
function neuesOffen(){let g=null;try{g=localStorage.getItem(NEUES_K)}catch(e){}const i=NEUES.findIndex(b=>neuesId(b)===g);return i<0?NEUES.length:i}
function openNeues(){const n=neuesOffen();try{NEUES[0]&&localStorage.setItem(NEUES_K,neuesId(NEUES[0]))}catch(e){}
 const tag=d=>{const [j,m,t]=d.split('-').map(Number);return `${t}. ${['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'][m-1]} ${j}`};
 openSheet('Neues',NEUES.map((b,i)=>`<article class="card neu"><small>${tag(b.d)}${i<n?'<b>Ungelesen</b>':''}</small>${b.b?`<img src="${b.b[0]}" alt="${esc(b.b[1])}" width="1280" height="720">`:''}<h3>${esc(b.t)}</h3><ul>${b.p.map(([a,x])=>`<li><i class="${a}">${a==='fix'?'Bugfix':'Neue Funktion'}</i><span>${esc(x)}</span></li>`).join('')}</ul></article>`).join('')||'<div class="card"><p>Noch keine Beiträge.</p></div>');
 {const B=$('#shB');B.scrollTop=0;B.tabIndex=-1;B.focus({preventScroll:true})}const p=$('#neuBtn b');if(p)p.remove()}
function titleButtons(){const has=S.created;$('#tBtns').innerHTML=(has?`<button class="pri" id="tCont">Weiterspielen</button>`:`<button class="pri" id="tNew">Neues Spiel</button>`)+`<button id="neuBtn">Neues${neuesOffen()?'<b aria-label="ungelesen"></b>':''}</button>`+(fsOK()?`<button id="fsBtn">Vollbild</button>`:'');$('#neuBtn').onclick=()=>{auInit();openNeues()};if(fsOK())$('#fsBtn').onclick=goFull;$('#title').classList.remove('solid');
 let inFrame=true;try{inFrame=window.top!==window}catch(e){}const standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
 if(GRAFIK.art===2)$('#tBtns').insertAdjacentHTML('beforeend','<div class="inst">'+OHNEKARTE+'</div>');
 if(!inFrame&&!standalone){const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&'ontouchend' in document),android=/Android/.test(ua);let t='';
  if(INSTALL_EV){$('#tBtns').insertAdjacentHTML('beforeend','<button id="instBtn">App installieren</button>');$('#instBtn').onclick=async()=>{const e=INSTALL_EV;INSTALL_EV=null;try{e.prompt();await e.userChoice}catch(_){}titleButtons()}}
  else if(ios&&/CriOS/.test(ua))t='Für Vollbild: Oben in der Adressleiste auf <b>Teilen</b> tippen → <b>Zum Home-Bildschirm</b>, dann über das App-Symbol starten.';
  else if(ios&&/FxiOS|EdgiOS|OPiOS/.test(ua))t='Für Vollbild: Im Browser-Menü <b>Teilen</b> → <b>Zum Home-Bildschirm</b> wählen, dann über das App-Symbol starten.';
  else if(ios)t='Für Vollbild: <b>Teilen</b> → <b>Zum Home-Bildschirm</b> und dann über das App-Symbol starten.';
  else if(android)t='Als App installieren: Menü <b>⋮</b> oben rechts → <b>App installieren</b> bzw. <b>Zum Startbildschirm hinzufügen</b>.';
  if(t)$('#tBtns').insertAdjacentHTML('beforeend','<div class="inst">'+t+'</div>')}
 const c=$('#tCont');if(c)c.onclick=()=>{auInit();sfx('open');enterGame()};const n=$('#tNew');if(n)n.onclick=()=>{auInit();sfx('open');$('#title').classList.add('hide');GM.mode='create';openWardrobe(true)}}
let started=false;
// Fortschritt beim Laden; danach kurz Luft lassen, damit Drehen und Tippen sofort ankommen
async function step(p){BOOT.t=Date.now();const e=$('#tLoad');if(e)e.textContent='Insel wird geladen… '+Math.round(p*100)+' %';await pause(4)}
// Alle Grafikprogramme auf einmal in Auftrag geben und im Hintergrund fertig werden lassen. three.js fragt sonst jedes
// einzeln ab und hält dabei die Seite an. Deshalb: erst ohne Abfrage anlegen, abwarten, dann die Angaben nachtragen.
async function buildPrograms(){const gl=R.getContext(),ext=gl.getExtension('KHR_parallel_shader_compile'),ask=gl.getProgramParameter;
 gl.getProgramParameter=function(p,n){return n===gl.ACTIVE_UNIFORMS?0:ask.call(gl,p,n)};try{R.compile(scene,cam)}finally{delete gl.getProgramParameter}
 const L=R.info.programs.slice(),t=Date.now();let open=L.slice();gl.flush();
 while(open.length&&Date.now()-t<20000&&!gl.isContextLost()){await pause(ext?25:4);if(ext)open=open.filter(p=>!gl.getProgramParameter(p.program,ext.COMPLETION_STATUS_KHR));else gl.getProgramParameter(open.shift().program,gl.LINK_STATUS);await step(.3+.4*(1-open.length/L.length))}
 for(const p of L){p.usedTimes++;const u=p.getUniforms(),n=new u.constructor(gl,p.program);u.seq=n.seq;u.map=n.map;await pause(0)}// usedTimes: Programme bleiben dauerhaft bereit
 scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.dispose())})}
// Das erste Bild in kleinen Portionen zeichnen. Alles auf einmal hielt iPhones viele Sekunden lang komplett an.
// Zuerst ein Teil je Materialart (das Einrichten der Materialien dauert am längsten), dann der Rest.
async function warmUp(){const kinds=new Map(),rest=[],all=[];
 scene.traverseVisible(o=>{if(!(o.isMesh||o.isPoints||o.isSprite||o.isLine)||!o.material)return;all.push([o,o.layers.mask]);o.layers.mask=2;
  const m=Array.isArray(o.material)?o.material[0]:o.material,g=o.geometry,k=[m.type,!!m.map,m.vertexColors,m.transparent,m.side,m.flatShading,m.fog,m.toneMapped,!!m.emissiveMap,!!m.alphaMap,m.alphaTest,m.sizeAttenuation,!!o.isInstancedMesh,!!o.instanceColor,!!o.isSkinnedMesh,!!o.receiveShadow,!!(g&&g.attributes.color),m.onBeforeCompile.toString()].join('|');
  if(kinds.has(k))rest.push(o);else kinds.set(k,o)});
 SICHT.alle=true;const jobs=[...kinds.values()].map(o=>[o]);let cur=[],n=0;for(const o of rest){const g=o.geometry,c=g?(g.index?g.index.count:g.attributes.position?g.attributes.position.count:0)*(o.isInstancedMesh?o.count:1):0;cur.push(o);n+=c;if(n>4e5||cur.length>=90){jobs.push(cur);cur=[];n=0}}if(cur.length)jobs.push(cur);
 try{for(let i=0;i<jobs.length;i++){const j=jobs[i],one=i<kinds.size,fc=j[0].frustumCulled;for(const o of j)o.layers.mask=1;if(one)j[0].frustumCulled=false;R.setViewport(0,0,80,40);R.render(scene,cam);j[0].frustumCulled=fc;for(const o of j)o.layers.mask=2;await gpuDone();await step(.7+.28*(i+1)/jobs.length)}}
 finally{SICHT.alle=false;for(const [o,m] of all)o.layers.mask=m;R.setViewport(0,0,VIEW.w,VIEW.h)}}
let INSTALL_EV=window.__mcInstall||null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTALL_EV=e;try{if(S&&$('#tBtns button')&&!$('#title').classList.contains('hide'))titleButtons()}catch(_){}});addEventListener('appinstalled',()=>{INSTALL_EV=null});
// Verliert das iPhone die 3D-Grafik, bliebe das Bild schwarz: Spielstand sichern und sparsamer neu starten
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(document.hidden){GM.lost=1;return}glLost()});
function glLost(){GM.lost=1;if(S){if(P.ch&&S.created)S.q=qNow()==='ultra'?'hoch':'akku';saveT=1;flushSave()}if(SAFE.n>=3){oops('Die 3D-Grafik wurde vom Gerät beendet. Schließe andere Apps und lade neu. Dein Spielstand ist sicher.');return}safeMark(SAFE.n+1);location.reload()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!R.getContext().isContextLost())safeOk()}else if(GM.lost)glLost()});addEventListener('pagehide',()=>{if(!R.getContext().isContextLost())safeOk()});
async function boot(data){if(started)return;started=true;safeMark(SAFE.n+1);orientCheck();
 S=(data&&data.v===1)?Object.assign(defState(),data):(loadSave()?Object.assign(defState(),loadSave()):defState());
 // Dawsons Haus und Coles Bauplatz kamen später dazu: Steht dort schon etwas, kommt es zurück in die Tasche
 const raeumen=bei=>{S.outdoor=S.outdoor.filter(o=>{if(!FURN[o.id]||!cellsFor(o.x,o.z,FURN[o.id].fp,o.r).c.some(c=>bei(c[0],c[1],.6)))return true;S.inv[o.id]=(S.inv[o.id]|0)+1;return false});
  S.pfl=(S.pfl||[]).filter(p=>{if(!bei(p.x,p.z,ITEMS[p.k]&&ITEMS[p.k].baum?1.2:.3))return true;if(!p.s&&ITEMS[p.k])S.inv[p.k]=(S.inv[p.k]|0)+1;return false});saveT=1};
 if(!S.villagers.includes('dawson')){S.villagers.push('dawson');if(S.created)GM.neuDaw=1;raeumen(beiDaw)}
 if(!S.coleP){S.coleP=1;raeumen(beiCole)}
 if(!S.flor){S.flor=1;S.outdoor=S.outdoor.filter(o=>{if(!FURN[o.id]||!cellsFor(o.x,o.z,FURN[o.id].fp,o.r).c.some(c=>imFlor(c[0],c[1],.5)))return true;S.inv[o.id]=(S.inv[o.id]|0)+1;return false});saveT=1}
 if(!Array.isArray(S.hairs))S.hairs=HAIR_FREE.slice();HAIR_FREE.forEach(k=>S.hairs.includes(k)||S.hairs.push(k));S.look=Object.assign({g:'d',eyeC:EYEC[0],beard:'none',acc:'none'},S.look);if(S.pet===undefined)S.pet={type:'dog',c:'#c98a4a',n:'Bello'};if(!HAIR[S.look.hair])S.look.hair='kurz';if(!S.hairs.includes(S.look.hair))S.hairs.push(S.look.hair);if(!Array.isArray(S.hcols))S.hcols=[];if(S.story>=9&&!S.hairs.includes('flecht'))S.hairs.push('flecht');if(!EYES[S.look.eyes])S.look.eyes='rund';
 {const d=new Date(),dk=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;if(S.lastDay!==dk){const first=!S.days;S.days=(S.days|0)+1;S.lastDay=dk;if(!first&&S.built.shop){const nw=Object.keys(HAIR).filter(k=>HAIR[k].day===S.days);if(nw.length)GM.newHair=nw.map(k=>HAIR[k].n).join(' & ')}}}
 try{window.claude&&window.claude.hot&&window.claude.hot.snapshot(()=>{if(S&&P)S.pos=[P.in?POS.house[0]:P.x,P.in?POS.house[1]+2.4:P.z];return S})}catch(e){}
 try{await Promise.race([document.fonts.load('800 40px "Baloo 2"'),new Promise(r=>setTimeout(r,1500))])}catch(e){}
 // Ältere Spielstände: früher dauerhaft entferntes Unkraut wächst ab jetzt nach
 if(S.weedsGone&&S.weedsGone.length){for(const id of S.weedsGone)if(!S.res[id])S.res[id]={p:now()};S.weedsGone=[];save()}
 // Einmalig: Ultra auf Hoch stellen, weil volle Auflösung manche iPhones überfordert (in den Optionen wieder wählbar)
 if(!S.gfx){if(S.created&&S.q==='ultra')S.q='hoch';S.gfx=1;save()}
 await step(.05);applyQ();await step(.1);spawnNature();baumStand();await step(.2);refreshBuildings();await step(.25);raumAuf('eg');refreshPlaced();staticColPlaced();refreshRoom();rebuildPlayer();ensureBoard();for(let i=0;i<6;i++)spawnBfly();respawn();
 if(Math.hypot(S.pos[0],S.pos[1]-BRUNNEN.z)<BRUNNEN.r+.4)S.pos=[0,4];P.ch.position.set(S.pos[0],gY(S.pos[0],S.pos[1]),S.pos[1]);await step(.3);
 // Erstes Bild schon hinter dem Dreh-Hinweis zeichnen, damit nach dem Drehen nichts mehr laden muss
 update(.016);await buildPrograms();await warmUp();onResize();R.render(scene,cam);strip();await gpuDone();
 LOD.alles(scene);if(PC){const iv=setInterval(()=>{if(KEYH.lauf>6){$('#keys').classList.add('weg');clearInterval(iv)}},500)}
 let last=performance.now(),faellig=0;if(TAKT.q0===qNow()&&TAKT.i0)TAKT.i=TAKT.i0;else if(GRAFIK.art&&TAKT.q0!==qNow())TAKT.i=GRAFIK.art===2?TAKT.K.length-1:2;if(TAKT.i)applyQ();
 // Bilder im festen Takt von 30 oder 60 je Sekunde. Kleine Schwankungen der Zeitmessung werden geglättet, damit Bewegungen gleichmäßig laufen
 const loop=now=>{requestAnimationFrame(loop);const Z=1000/fps();if(now<faellig-4&&faellig-now<Z*1.5)return;faellig=now<faellig||now-faellig>Z*.5?now+Z:faellig+Z;
  let ms=now-last;last=now;if(PAUSED){TAKT.weg=40;return}TAKT.ms=TAKT.ms?TAKT.ms*.95+ms*.05:ms;takt(ms);taktJetzt();if(Math.abs(ms-Z)<Z*.2)ms=Z;
  // Bei wenigen Bildern in kleinen Schritten rechnen, sonst liefe alles in Zeitlupe
  ms=Math.min(ms,PC?200:100);for(let n=Math.ceil(ms/50-.01),i=0;i<n;i++)update(ms/n/1000);R.render(scene,cam);stripFill(now)};requestAnimationFrame(loop);
 titleButtons();BOOT.ok=true;$('#oops').classList.add('hide');setTimeout(()=>{if(!R.getContext().isContextLost())safeOk()},8000);
 // Debug-Zugriff für Tests
 window.__mc={fundTun,coleReden,coleJetzt,fundNeu,WZ,swing,setTool,fishCast,fishEnd,openHaus,ausbauen,raumWechsel,raumAuf,RAKT:()=>RAKT,RAUM:()=>RAUM,mkHaus,mkPost,mkTuer,dachSlope,mkLuke,hausProbe,putHome,POSTP:()=>POSTP,tueren,openKueche,kochen,speisen,ernten,thumb,useFurn,GEM,mkBeet,mkSpeise,mkFurn,mkSaat,mkStumpf,mkKeim,mkSonne,mkLavendel,mkFlor,mkTool,faellen,stumpfWeg,updSaat,pflanzOk,pflanzen,keimSehen,openFlor,netzNeu,IN,TRITT,bodenArt,fussTritt,schrittKlang,AU,auInit,TRITTB,wandTiefe,anDieWand,eng,netz,begeh,zelle,kopfR,abstand,meldungen,wegSuche,sicht,feld,form,placed:()=>W.placed,DECO,updDeco,collideT:collide,GRAFIK,taktNeu,taktJetzt,LOD,fps,openSettings,SICHT,gY,aufP,aufS,aufWand,AUFWEG,bez,plusF,plusL,openFreunde,openProfil,aktionen,passt,openOris,kinderwunsch,updFamilie,hochzeit,nacht,NACHT,HOCH,geburt,heimNeu,refreshNPCs,wohnt,DLG,dlgTap,schritt:update,mkLog,mkFruit,mkFish,mkBfly,mkShell,mkFurn,LICHT,updLicht,camT,updAmbient,TAKT,takt,applyQ,cam,R,flyOwl,hAt,pathD,scene,animChar,buildPet,buildOwlPet,animPet,animOwl,pressTarget:()=>TGT,collide,walkE,onBridge,edge,PIER:()=>PIER,FISHT:()=>TGT,isPaused:()=>PAUSED,refreshBuildings,refreshPlaced,staticColPlaced,CAMR,refreshPets,shoot,buildChar,V3,openSalon,hairThumb,addHair,NPCDEF,S:()=>S,P,W,GM,FISH,FEST,decoPlace,openBoard,pressA,openPhone,openShop,openWardrobe,openQuests,openMap,openInv,decoStart,thumb,give,enterHouse,exitHouse,startFest,talkNPC,STORY};
}
const hot=window.claude&&window.claude.hot;
if(hot&&hot.ready)hot.ready(d=>boot(d&&d.v===1?d:null));else boot(null);
}
