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
 for(let i=0;i<900;i++){x.fillStyle='rgba(74,40,22,.28)';x.fillRect(r()*s,r()*s,5+r()*16,1)}},[1,1],.58))}))}
// Alle Standard-Materialien teilen sich dasselbe Grafikprogramm (immer mit Textur und Eckfarben, notfalls weiß).
// Jedes weitere Programm kostet ein iPhone beim Laden rund eine Sekunde. Dazu gehört doubleSided in three.min.js und vertexAlphas (drei Stellen angepasst).
const WHITE=(()=>{const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,4,4);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();
{const Std=THREE.MeshStandardMaterial;THREE.MeshStandardMaterial=class extends Std{constructor(p){super(p);this.vertexColors=true;if(!this.map)this.map=WHITE;this.defaultAttributeValues={color:[1,1,1],uv:[1,1]}}};}
// Wiegen im Wind für alle vielfach gesetzten Teile, Stärke je Material (sway)
function windy(s){s.uniforms.uT=U.t;s.uniforms.uSway={value:this.sway||0};s.vertexShader='uniform float uT,uSway;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;transformed.x+=sin(uT*1.8+ph)*.18*position.y*uSway;transformed.z+=cos(uT*1.4+ph)*.12*position.y*uSway;
#endif`)}
function M(h,o){if(!o&&(h===WOOD||h===DWOOD))return woodM(h);const k=h+(o?JSON.stringify(o):'');if(MC[k])return MC[k];const m=new THREE.MeshStandardMaterial({color:C(h),roughness:.82,metalness:0});if(o)for(const q in o){if(q==='emissive')m.emissive=C(o[q]);else m[q]=o[q]}return MC[k]=m}
// Die Helligkeit jeder Textur formt ein feines Relief (matte Flächen); glatte Dinge (Rauheit unter .5) bleiben glatt
THREE.ShaderChunk.normal_fragment_maps+=`
#if defined(STANDARD) && defined(USE_MAP)
{float rl=dot(texelColor.rgb,vec3(.3,.6,.1));vec2 dh=vec2(dFdx(rl),dFdy(rl))*.0045*smoothstep(.5,.8,roughness);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);dt*=float(gl_FrontFacing)*2.-1.;vec3 gr=sign(dt)*(dh.x*r1+dh.y*r2);normal=normalize(max(abs(dt),1e-7)*normal-gr);}
#endif`;
const geo=(k,f)=>G[k]||(G[k]=f());
function mesh(g,m,x=0,y=0,z=0,sh=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;return o}
const sph=(r,w=20,h=14)=>geo(`s${r},${w},${h}`,()=>new THREE.SphereGeometry(r,w,h));
const cyl=(a,b,h,s=20,open=false)=>geo(`c${a},${b},${h},${s},${open}`,()=>new THREE.CylinderGeometry(a,b,h,s,1,open));
const cone=(r,h,s=16)=>geo(`k${r},${h},${s}`,()=>new THREE.ConeGeometry(r,h,s));
const tor=(r,t,a=TAU,rs=10,ts=28)=>geo(`t${r},${t},${a},${rs},${ts}`,()=>new THREE.TorusGeometry(r,t,rs,ts,a));
function rbox(w,h,d,b=.06){b=Math.min(b,w/2.2,h/2.2,d/2.2);return geo(`r${w},${h},${d},${b}`,()=>{const s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.lineTo(-x,-y);const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:b<.022?1:b<.045?2:3,curveSegments:4});g.translate(0,0,-(d-2*b)/2);return g})}
// Oberflächen ruhig halten: q (0 bis 1) zieht das fertige Muster zu seiner mittleren Farbe hin, feines Korn wird weicher
function ruhig(c,q){const x=c.getContext('2d'),w=c.width,h=c.height,k=document.createElement('canvas');k.width=w/2;k.height=h/2;const y=k.getContext('2d');y.drawImage(c,0,0,w/2,h/2);x.globalAlpha=.5;x.drawImage(k,0,0,w,h);
 const d=y.getImageData(0,0,w/2,h/2).data,m=[0,0,0];let n=0;for(let i=0;i<d.length;i+=52){m[0]+=d[i];m[1]+=d[i+1];m[2]+=d[i+2];n++}x.globalAlpha=q;x.fillStyle=`rgb(${m.map(v=>Math.round(v/n)).join()})`;x.fillRect(0,0,w,h);x.globalAlpha=1}
function canvasTex(w,h,draw,rep,q){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);if(q)ruhig(c,q);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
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
if(uEv[0].w>0.&&roughnessFactor<.5){vec3 rr=reflect(-geometry.viewDir,geometry.normal);float up=dot(rr,viewMatrix[1].xyz),fr=1.-saturate(dot(geometry.normal,geometry.viewDir));
vec3 sk=up>0.?mix(uEv[0].rgb,uEv[1].rgb,sqrt(up)):mix(uEv[0].rgb,vec3(.16,.13,.07)*uEv[0].w,min(-up*4.,1.));fr*=fr;reflectedLight.indirectSpecular+=sk*(.07+.6*fr*fr+metalnessFactor*.6)*(1.-smoothstep(.1,.5,roughnessFactor));}
#endif
`;
const CURVE_GLSL=`vec2 cf=vec2(viewMatrix[0][2],viewMatrix[2][2]);float cl=length(cf);float dd=cl>1e-3?-dot(w.xz-cameraPosition.xz,cf/cl):0.;float cdz=max(dd-${CURVE_OFF.toFixed(1)},0.);w.y-=${CURVE_K.toFixed(5)}*cdz*cdz;`;
// Lampenschein, Rauch und Lichtpunkte wölben sich mit der Insel. three.js gibt ihnen keine Kameradaten mit, darum reicht BLICK sie nach
const BLICK=[new THREE.Matrix4()],blickAn=(r,s,c)=>BLICK[0].copy(c.matrixWorldInverse);
for(const [k,a,b] of[['points','#include <project_vertex>',THREE.ShaderChunk.project_vertex],['sprite','vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );',`vec4 mvPosition;{vec4 w=modelMatrix*vec4(0.,0.,0.,1.);${CURVE_GLSL.replace('-cameraPosition.xz','+(viewMatrix[3].xyz*mat3(viewMatrix)).xz')}mvPosition=viewMatrix*w;}`]]){const L=THREE.ShaderLib[k];L.uniforms.uVM={value:BLICK};L.vertexShader='uniform mat4 uVM[1];\n'+L.vertexShader.replace(a,b.replace(/viewMatrix/g,'uVM[0]'))}

// ================= Daten =================
const ITEMS={
 wood:{n:'Holz',p:30,cat:'res'},stone:{n:'Stein',p:40,cat:'res'},apple:{n:'Apfel',p:60,cat:'res'},pear:{n:'Birne',p:60,cat:'res'},
 shell:{n:'Muschel',p:80,cat:'res'},flower:{n:'Blume',p:40,cat:'res'},weed:{n:'Unkraut',p:10,cat:'res'},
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
 campfire:{n:'Lagerfeuer',p:600,fp:[1,1]},bench:{n:'Parkbank',p:900,fp:[2,1],seat:.47},lantern:{n:'Laterne',p:700,fp:[1,1]},
 fence:{n:'Gartenzaun',p:150,fp:[1,1]},flowerbed:{n:'Blumenbeet',p:300,fp:[1,1]},fountain:{n:'Brunnen',p:3000,fp:[2,2]},
 parasol:{n:'Sonnenschirm',p:800,fp:[1,1]},gnome:{n:'Gartenzwerg',p:500,fp:[1,1]},mailbox:{n:'Briefkasten',p:400,fp:[1,1]},
 starlamp:{n:'Sternlaterne',p:0,fp:[1,1],special:1}
};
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
 bob:{n:'Bob',g:'w'},lang:{n:'Lang & offen',g:'w'},zopf:{n:'Pferdeschwanz',g:'w'},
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
function onBridge(x,z){if(PIER&&Math.abs(x-PIER.x)<.86&&z>PIER.z0-.6&&z<PIER.z1-.2)return PIER;for(const b of BRIDGES)if(Math.abs(x-b.x)<1.0&&Math.abs(z-b.z)<3.05)return b;return null}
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
 if(e>2.5)h+=platOff(x,z);return h}
const PLAT={x:14,z:13.6},RAMPU=(()=>{const l=Math.hypot(-1,-.15);return[-1/l,-.15/l]})();
const platR=a=>3.9+.45*Math.sin(3*a+.4);
function platOff(x,z){const dx=x-PLAT.x,dz=z-PLAT.z;if(dx*dx+dz*dz>81)return 0;const d=Math.hypot(dx,dz),pe=platR(Math.atan2(dz,dx))-d;let o=pe>=0?1.6:pe>-.22?1.6*(1+pe/.22):0;
 const along=dx*RAMPU[0]+dz*RAMPU[1],lat=Math.abs(-dx*RAMPU[1]+dz*RAMPU[0]),s=along-platR(Math.atan2(RAMPU[1],RAMPU[0]));if(lat<1&&s>-1&&s<3.6)o=Math.max(o,1.6*clamp(1-(s+.1)/3.4,0,1));return o}
const PR=5.1,PLATZ=LAND+.045;// Oberkante des Hauptplatzes: flach genug, dass Laternen und Füße nicht darin versinken
function gY(x,z){const b=onBridge(x,z);return b?b===PIER?LAND+.06:Math.max(hAt(x,z),bridgeY(z-b.z)):Math.hypot(x,z+1.5)<PR?PLATZ:hAt(x,z)}
const LHA=-PI/2,LH=[Math.cos(LHA)*(islandR(LHA)-5.5),Math.sin(LHA)*(islandR(LHA)-5.5)];
const POS={plaza:[0,-1.5],holmTent:[0,-6.2],board:[-3.4,-3.4],house:[-7,5],shop:[9,-4],mira:[-12,-6],bruno:[11,7],pip:[3,13],salon:[-15,3],lh:LH};
const RX=400,RZ=0;// Innenraum

// ================= Renderer & Szene =================
const cv=$('#gl');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.94;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.debug.checkShaderErrors=false;// Prüfen hält das Laden an
const scene=new THREE.Scene();scene.onBeforeRender=blickAn;
scene.fog=new THREE.Fog(0xffe0bd,60,200);
const cam=new THREE.PerspectiveCamera(30,1,.1,1000);
const U={t:{value:0}};scene.add(cam);
const tint=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshBasicMaterial({color:0xffffff,blending:THREE.MultiplyBlending,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));tint.position.z=-.6;tint.renderOrder=999;tint.frustumCulled=false;cam.add(tint);const TINT=C('#d9d2ea');
const hemi=new THREE.HemisphereLight(0xffffff,0x8a7a5a,.7);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2.4);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:150});
sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=2.5;scene.add(sun);scene.add(sun.target);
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
float dens(vec2 p){vec2 w=vec2(uT*.0016,uT*.0005);float a=texture2D(uN,p*.17+w).r,b=texture2D(uN,p*.4+w*1.6).g,c=texture2D(uN,p*1.05+w*2.4).g,e=texture2D(uN,p*2.7+w*4.).r;return a*.62+b*.24+c*.1+e*.07;}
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
vec2 p=d.xz/(h+.2);float ci=texture2D(uN,vec2(p.x*.09+p.y*.05,p.y*.42-p.x*.08)+uT*.0004).r*texture2D(uN,p*.09+.4).r;
c=mix(c,cL,smoothstep(.2,.5,ci)*.42*smoothstep(.02,.16,h)*(1.-uNi*.75));
float n=dens(p)-.17*(texture2D(uN,p*.052+vec2(.13,.62)+uT*.0006).r-.36),a=smoothstep(.525,.62,n);if(a>.001){vec2 l=normalize(sunD.xz+vec2(1e-4))*.16;float k=clamp(.62+(dens(p)-dens(p+l))*4.2-(n-.56)*1.1,0.,1.);vec3 w=mix(cS,cL,k);w+=sunC*(pow(s,12.)*.35*(1.-a*.6))*uSun;w=mix(w,hor,exp(-h*15.)*.6);c=mix(c,w,a*(.94-.3*uNi)*smoothstep(.0,.045,h));}
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.*(.25+c);
gl_FragColor=vec4(c,1.);
#include <encodings_fragment>
}`});
const skyG=new THREE.Group();scene.add(skyG);
skyG.add(new THREE.Mesh(new THREE.SphereGeometry(450,32,16),skyMat));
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
float n=ns(vW.xz*.9+fl)*.6+ns(vW.xz*2.3-vec2(uT*.3,0.))*.4;
col+=vec3(.05,.07,.07)*(n-.5)*2.;
float sp=smoothstep(.88,.97,ns(vW.xz*3.6+vec2(uT*.5,-uT*.4)))*.55*uDay;col+=vec3(sp);
float fe=riv?e*2.4:e;
float band=(1.-smoothstep(-.3,0.,fe))*smoothstep(-1.3,-.4,fe);
float wave=.5+.5*sin(fe*6.+uT*2.2+n*2.5);
float foam=clamp(band*smoothstep(.45,.75,wave)*(riv?.55:1.)+smoothstep(-.28,0.,fe),0.,1.);
float sw=ns(vW.xz*vec2(.32,.55)+vec2(uT*.06,uT*.04))+.35*ns(vW.xz*1.1-uT*.08);float ln=1.-smoothstep(.0,.028,abs(fract(sw*3.2)-.5));ln*=smoothstep(.35,.7,ns(vW.xz*.23+7.));col=mix(col,vec3(1.,.99,.92),ln*.5);
col=mix(col,vec3(1.,.98,.92),foam*.9);
col=mix(col,uSky,smoothstep(45.,110.,d)*.6);
float a=mix(.6,.97,1.-smoothstep(-3.5,0.,fe));a=max(a,foam);
col*=mix(vec3(.42,.36,.5),vec3(1.),uDay);
// Spiegelung: Himmel an flachen Blicken, glitzernde Bahn von Sonne oder Mond, warme Streifen der Laternen
vec3 V=cameraPosition-vW;float vl=length(V);V/=vl;vec2 gp=vW.xz*1.5+fl;float g0=ns(gp);vec2 g=vec2(g0-ns(gp+vec2(.4,0.)),g0-ns(gp+vec2(0.,.4)))*mix(.75,.3,smoothstep(20.,80.,vl));
vec3 N=normalize(vec3(g.x,1.,g.y)),r=reflect(-V,N);float fr=1.-max(dot(V,N),0.);fr*=fr;fr=.05+.55*fr*fr;float nf=1.-foam*.8;
col=mix(col,mix(uSky,uTop,clamp(r.y*1.3,0.,1.)),fr*nf);
float s=max(dot(r,uL),0.);vec3 li=uLc*(pow(s,260.)*1.3+pow(s,28.)*.16);
if(uLw[0].w>0.)for(int i=0;i<${LN};i++){vec3 q=uLw[i].xyz-vW;float d=dot(q,q);li+=vec3(1.,.44,.1)*uLw[i].w*.55*pow(max(dot(r,q)*inversesqrt(d),0.),11.)/(1.+d*.035);}
col+=li*nf;
gl_FragColor=vec4(col,clamp(a+dot(li,vec3(.3)),0.,1.));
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
const RUHE={hair:.45,fur:.5,straw:.45,knit:.5,weave:.6,denim:.5,leather:.6,clay:.6,rock:.55,stein:.6};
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
{const N=300,SZ=74,g=new THREE.PlaneGeometry(SZ,SZ,N,N);g.rotateX(-PI/2);
 const p=g.attributes.position,col=new Float32Array(p.count*3),H=new Float32Array(p.count),c=new THREE.Color(),gc=new THREE.Color();
 for(let i=0;i<p.count;i++){H[i]=hAt(p.getX(i),p.getZ(i));p.setY(i,H[i])}
 const gA=C('#7ba532'),gB=C('#5f8f2a'),gC=C('#9db63c'),sand=C('#f8dcaa'),wet=C('#dcb57e'),deep=C('#8f9a72'),dirt=C('#c09a55'),bed=C('#b99a6c'),cl1=C('#6f5443'),cl2=C('#94775f'),W1=N+1,cs=SZ/N;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),ix=i%W1,iz=Math.floor(i/W1);const ei=edgeI(x,z),er=riverE(x,z),e=Math.min(ei,er);
  const n=n2(x*1.9,z*1.9)+Math.sin(x*3.1)*Math.cos(z*2.7)*.25;gc.copy(gA).lerp(n>0?gC:gB,Math.min(1,Math.abs(n)*.9));
  const gx=ix>0&&ix<N?Math.abs(H[i+1]-H[i-1]):0,gz=iz>0&&iz<N?Math.abs(H[i+W1]-H[i-W1]):0,grad=Math.max(gx,gz)/(2*cs);
  if(er<ei&&er<-.25)c.copy(bed);
  else if(grad>1.6&&H[i]>-.9){c.copy(cl1).lerp(cl2,(Math.sin(H[i]*14)>0?.8:.15))}
  else if(er<ei)c.copy(gc);
  else if(e>2.9||(e>.1&&cliffK(Math.atan2(z,x))>.55))c.copy(gc);else if(e>2.3)c.copy(sand).lerp(gc,(e-2.3)/.6);else if(e>.6)c.copy(sand);else if(e>-.4)c.copy(wet).lerp(sand,e+.4);else c.copy(deep).lerp(wet,clamp(1+(e+.4)/4,0,1));
  if(e>1.4&&grad<1.2){const pd=pathD(x,z);if(pd<1.3)c.lerp(dirt,sstep(1.3,.75,pd)*.95)}
  col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
 // Dreiecke nach Untergrund sortieren: Gras, Sand, Fels. Die Farben laufen weiter weich ineinander.
 const I=g.index.array,B=[[],[],[]];for(let i=0;i<I.length;i+=3){let k=0;const v=I[i],x=p.getX(v),z=p.getZ(v),e=edgeI(x,z),er=riverE(x,z),hh=[H[I[i]],H[I[i+1]],H[I[i+2]]];if(Math.max(...hh)-Math.min(...hh)>cs*1.25)k=2;else if(e<2.6&&(e<.1||cliffK(Math.atan2(z,x))<.55)||er<-.1)k=1;B[k].push(I[i],I[i+1],I[i+2])}
 g.setIndex([].concat(B[0],B[1],B[2]));g.clearGroups();let o0=0;B.forEach((b,i)=>{g.addGroup(o0,b.length,i);o0+=b.length});
 const m=new THREE.Mesh(g,[groundTex,sandTex,cliffTex].map(q=>new THREE.MeshStandardMaterial({vertexColors:true,map:q,roughness:1})));m.receiveShadow=true;scene.add(m);
 const sf=new THREE.Mesh(new THREE.PlaneGeometry(400,400).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:C('#2a8a86')}));sf.position.y=-3;scene.add(sf)}
// Standflächen aller Gebäude samt Beeten und Stufen [x, z, halbe Breite, halbe Tiefe, Drehung; ohne Tiefe: Kreis]. Hier wächst nichts Wildes hinein.
const BAU=[...[['house',.16],['salon',.14],['mira',.16],['bruno',-.16],['pip',-.12]].map(([k,a])=>[...POS[k],2.2,2.15,a]),...[['house',.16],['salon',.14],['mira',.16],['bruno',-.16],['pip',-.12]].map(([k,a])=>[POS[k][0]+Math.sin(a)*2.75,POS[k][1]+Math.cos(a)*2.75,.3,.6,a]),[...POS.shop,2.3,1.9,0],[...POS.board,1.25,.35,.55],[...POS.holmTent,2.4],[LH[0],LH[1],2.6],[0,-1.5,PR-.1]];
function imBau(x,z,m){return BAU.some(([a,b,w,d,q])=>{x-=a;z-=b;const X=d?x*Math.cos(q)-z*Math.sin(q):0,Z=d?x*Math.sin(q)+z*Math.cos(q):0,r=d?Math.abs(X)<w+m&&Math.abs(Z)<d+m:Math.hypot(x,z)<w+m;x+=a;z+=b;return r})}
// Gras-Büschel (instanziert, wiegend)
const grassMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide});
grassMat.sway=1;grassMat.onBeforeCompile=windy;
{const pos=[],nor=[];for(let i=0;i<8;i++){const a=i*2.4,q=.05+i*.012,cx=Math.cos(a)*q,cz=Math.sin(a)*q,h=.3+(i%3)*.08,w=.035,tx=-Math.sin(a)*w,tz=Math.cos(a)*w;pos.push(cx-tx,0,cz-tz,cx+tx,0,cz+tz,cx*2.6,h,cz*2.6);for(let k=0;k<3;k++)nor.push(cx,1,cz)}
 const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));tg.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
 const N=3900,im=new THREE.InstancedMesh(tg,grassMat,N),d=new THREE.Object3D(),r=mulberry(77),cc=new THREE.Color();let k=0,tries=0;
 while(k<N&&tries<60000){tries++;const x=(r()-.5)*60,z=(r()-.5)*60;if((edge(x,z)<3.3&&walkE(x,z)<.1)||edgeI(x,z)<3.3&&cliffK(Math.atan2(z,x))<.9||pathD(x,z)<.8||imBau(x,z,.5)||BRIDGES.some(b=>Math.abs(x-b.x)<1.5&&Math.abs(z-b.z)<3.5)||Math.abs(platOff(x,z)-.8)<.75)continue;
  d.position.set(x,hAt(x,z)-.02,z);d.rotation.set(0,r()*TAU,0);const s=.65+r()*.55;d.scale.set(s,s*(.8+r()*.4),s);d.updateMatrix();im.setMatrixAt(k,d.matrix);
  cc.copy(C(pick(['#6f9c30','#86ae38','#a5bd42','#5f8f2c'],r)));im.setColorAt(k,cc);k++}
 im.count=k;im.receiveShadow=true;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;scene.add(im)}


// ================= Bausteine =================
const winMat=new THREE.MeshStandardMaterial({color:C('#ffd58a'),roughness:.2,emissive:C('#ffab3d'),emissiveIntensity:.6});
const lampMat=new THREE.MeshStandardMaterial({color:C('#ffcf7a'),roughness:.5,emissive:C('#ffb84a'),emissiveIntensity:.2});
const fireMat=new THREE.MeshBasicMaterial({color:C('#ffb347'),toneMapped:false});
const fire2Mat=new THREE.MeshBasicMaterial({color:C('#ffe27a'),toneMapped:false});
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
 x.restore();for(let i=0;i<64;i++)for(let j=0;j<64;j++){x.fillStyle=(i+j)%2?'rgba(255,255,255,.05)':'rgba(80,45,30,.03)';x.fillRect(i*4,j*4,4,4)}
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
function faceTex(L,shut){const key='fc'+[L.skin,L.eyes,L.eyeC,L.hairC,L.g==='w',L.beard&&L.beard!=='none',shut].join();return geo(key,()=>canvasTex(512,512,(x,s)=>{
 const X=p=>256+p*163,Y=t=>t*512,sk=L.skin,fem=L.g==='w'||L.eyes==='wimpern',dark=new THREE.Color(sk).getHSL({}).l<.5,lash=mixC(L.hairC,'#20130c',.82),line=mixC(sk,dark?'#2a0f08':'#8a3a24',dark?.55:.5);
 x.fillStyle=sk;x.fillRect(0,0,s,s);x.lineCap='round';x.lineJoin='round';
 const glowC=(px,py,rx,ry,c,a)=>{x.save();x.translate(px,py);x.scale(rx,ry);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));x.globalAlpha=a;x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()};
 glowC(256,Y(.36),120,40,'rgba(255,255,255,1)',dark?.06:.2);glowC(256,Y(.62),30,34,'rgba(255,255,255,1)',dark?.08:.22);
 for(const q of[-1,1])glowC(X(q*.66),Y(.645),50,36,dark?'rgba(206,74,50,1)':'rgba(255,112,96,1)',dark?.42:.5);
 // zarte Lidschatten
 for(const q of[-1,1])glowC(X(q*.41),Y(.49),46,34,dark?'rgba(60,20,10,1)':'rgba(214,120,90,1)',.22);
 const ey=Y(.545),big=L.eyes==='funkel'?1.1:1;
 for(const q of[-1,1]){const cx=X(q*.41);x.save();x.translate(cx,ey);x.scale(q,1);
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
   if(L.eyes==='sanft'){x.save();eye();x.clip();x.fillStyle=mixC(sk,line,.16);x.fillRect(-40,-60,80,60-9);x.restore()}
   // Wimpernkranz: innen fein, außen kräftig
   x.fillStyle=lash;x.beginPath();const ly=L.eyes==='sanft'?9:0;if(ly){x.moveTo(-w-1,-6);x.quadraticCurveTo(0,-15,w+5,-7);x.quadraticCurveTo(w+2,-1,w-2,-3);x.quadraticCurveTo(0,-9,-w-1,-6)}else{x.moveTo(-w-2,3);x.bezierCurveTo(-w-3,-h*1.12,w*.55,-h*1.42,w+6,-h*.42);x.bezierCurveTo(w*.7,-h*.92,-w*.72,-h*.92,-w-2,3)}x.fill();
   x.strokeStyle=lash;if(fem)for(let k=0;k<3;k++){x.lineWidth=4.6-k*.6;x.beginPath();x.moveTo(w-1-k*7,-h*(ly?.25:.5)-k*(ly?1:5));x.quadraticCurveTo(w+7-k*6,-h*(ly?.35:.6)-k*7,w+11-k*7,-h*(ly?.6:.85)-k*6);x.stroke()}
   x.globalAlpha=.5;x.strokeStyle=line;x.lineWidth=2.6;x.beginPath();x.moveTo(-w*.4,h*1.05);x.quadraticCurveTo(w*.35,h*1.2,w*.85,h*.62);x.stroke();x.globalAlpha=1}
  // Braue
  const br=mixC(L.hairC,dark?'#1a0e08':'#3a1e10',dark?.5:.35);x.fillStyle=br;const by=-52*big-(fem?3:0),th=fem?6:9.5;x.beginPath();x.moveTo(-21,by+7);x.quadraticCurveTo(2,by-9,27,by+5);x.quadraticCurveTo(4,by-9+th*1.5,-20,by+7+th);x.closePath();x.fill();x.restore()}
 // Nasenschatten, Mund
 x.globalAlpha=.32;x.strokeStyle=line;x.lineWidth=4;x.beginPath();x.moveTo(247,Y(.638));x.quadraticCurveTo(256,Y(.65),265,Y(.638));x.stroke();x.globalAlpha=1;
 const my=Y(.705),grin=L.eyes==='funkel'||L.eyes==='froh';if(grin&&!(L.beard&&L.beard!=='none')){x.beginPath();x.moveTo(236,my-5);x.quadraticCurveTo(256,my+2,276,my-5);x.quadraticCurveTo(273,my+19,256,my+19);x.quadraticCurveTo(239,my+19,236,my-5);x.fillStyle='#7c2420';x.fill();x.save();x.clip();x.fillStyle='#fff8ee';x.fillRect(230,my-8,52,9.5);x.fillStyle='#f0807a';x.beginPath();x.ellipse(256,my+18,12,8,0,0,TAU);x.fill();x.restore();x.strokeStyle=line;x.lineWidth=3;x.stroke()}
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
 bake(g);head.userData.face=f;head.userData.open=open;head.userData.shut=shut}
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
 const b=(.62+.4*c)*(.86+.14*Math.min(1,s*2))+.2*Math.exp(-Math.pow((t/PI-.27)/.07,2))*(o.shine===undefined?1:o.shine)+(o.dark?-.1*(1-s):0),q=last?.5:b;k.setRGB(q,q,q);w[0]=ph0*1.15;w[1]=t*.42})})}
const hem=(f,s,b,x0=.72,x1=1.15)=>(ph,a)=>a<1.7?lerp(f,s,smooth3(x0,x1,a)):lerp(s,b,smooth3(1.7,2.15,a));
const part=(c,f,s,b)=>(ph,a)=>a<.95?lerp(c,f,Math.pow(smooth3(0,.95,a),.8)):a<1.7?lerp(f,s,smooth3(.95,1.25,a)):lerp(s,b,smooth3(1.7,2.15,a));
function addHair(head,id,c,hat,skin){if(!HAIR[id])id='kurz';if(id==='glatze')return;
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
 case 'zopf':cap('',Object.assign({len:hem(.36,.5,.62),sweep:.5,cling:1},pulled,{n:16,rid:.8,vol:.03}));tie(0,.17,-.37,.07,.75);st('t',[V3(0,.18,-.35),V3(0,.2,-.5),V3(.02,.02,-.61),V3(.03,-.24,-.58),V3(0,-.5,-.46)],u=>.115*Math.pow(Math.sin(PI*(.14+u*.84)),.7)+.004,{n:18,seg:16,rid:5,tw:2});break;
 case 'zoepfe':cap('',Object.assign({},pulled,{len:part(.12,.44,.55,.66),cling:1,n:18,rid:.7,vol:.03}));for(const s of[-1,1])braid('z'+s,s*.33,-.13,-.09,6,s*.1,-.42,.06,.085);break;
 case 'flecht':cap('',{len:part(.13,.46,.56,.68),cling:1,n:16,vol:.045,jag:.08});braid('f',0,-.05,-.37,8,.0,-.6,.03,.1);break;
 case 'dutt':cap('',Object.assign({},pulled,{len:hem(.37,.52,.66),sweep:.3,cling:1,n:18,rid:.7,vol:.03}));if(!hat){knot('d',0,.4,-.17,.16);tie(0,.31,-.14,.105,PI/2-.4)}break;
 case 'buns':cap('',Object.assign({},pulled,{len:part(.12,.44,.54,.66),cling:1,n:18,rid:.7,vol:.03}));if(!hat)for(const s of[-1,1]){knot('b',s*.25,.31,-.08,.125);const t=tie(s*.205,.25,-.065,.08,PI/2,0);t.rotation.set(PI/2,s*.7,0)}break;
 case 'manbun':fuzz('u',hem(.4,.5,.7),1);cap('',{len:hem(.3,.36,.42),vol:.02,jag:.03,n:24,rid:.6,cling:1});if(!hat){knot('m',0,.31,-.27,.115);tie(0,.255,-.225,.075,PI/2-.85,0,'#4a3226')}break;
 case 'undercut':fuzz('u',hem(.35,.5,.7),1);cap('',{len:(p,a)=>.33+.08*Math.sin(p+.3),sweep:.8,vol:.055,n:12,jag:.12,cling:1,lift:(p,t)=>.06*Math.exp(-Math.pow((p-.2)/.9,2)-Math.pow((t-.18)/.14,2))});break;
 case 'quiff':fuzz('u',hem(.33,.5,.7),1);cap('',{len:(p,a)=>lerp(.29,.36,smooth3(.5,1.4,a)),vol:.05,n:13,jag:.06,cling:1,lift:(p,t)=>.15*Math.exp(-Math.pow(p/.75,2)-Math.pow((t-.2)/.09,2))});break;
 case 'tolle':cap('',{len:(p,a)=>hem(.3,.53,.7)(p,a),vol:.045,n:15,jag:.05,cling:1,lift:(p,t)=>.2*Math.exp(-Math.pow(p/.6,2)-Math.pow((t-.21)/.08,2))});break;
 case 'igel':cap('',{len:hem(.33,.5,.68),vol:.03,cling:1,n:14,jag:.15});if(!hat)spike('i',Array.from({length:30},(_,i)=>{const t=.03+.36*Math.sqrt(i/30),p=i*2.4;return[S1(t,p,.01),S1(t-.005,p,.11),S1(Math.max(.005,t-.02),p,.2-.12*t)]}),.066,{n:5});break;
 case 'iro':fuzz('u',hem(.31,.48,.7),1);if(!hat)spike('i',Array.from({length:11},(_,i)=>{const t=-.27+i*.085,a=t<0?0:PI,q=Math.abs(t);return[S1(q,a,0),S1(q,a,.14),S1(Math.max(.002,Math.abs(t+.02)),t+.02<0?0:PI,.27-Math.abs(i-4)*.018)]}),.085,{flat:.62,n:7});break;
 case 'afro':{const N=hat?.35:1;add(geo('afro'+H,()=>surf(44,80,(u,v,p,k,w)=>{const ph=(v-.5)*TAU,a=Math.abs(ph),L=hem(.35,.6,.78,.6,1.15)(ph,a),last=u>.96,t=Math.min(1,u/.95)*L*PI,b=Math.sin(ph*13+Math.sin(t*9))*Math.sin(t*17+Math.sin(ph*5)),e=(.17*N*Math.pow(1-Math.pow(Math.min(1,u/.95),5),.5)+.035)*1+.016*b;skull(t,ph,last?0:e,p);const d=.74+.22*b+.12*Math.cos(t);k.setRGB(d,d,d);w[0]=ph*1.2;w[1]=t})),0,0,0,T(c,'fur',{roughness:.92,side:THREE.DoubleSide}))}break;
 case 'locken':{cap('',{len:hem(.36,.6,.76),vol:.03,cling:1,n:12,jag:.05});const r=mulberry(11),cu=geo('curl',()=>surf(20,9,(u,v,p,k,w)=>{const a=u*TAU*1.6,R=.05*(1-u*.35),q=v*TAU,s=.024*Math.sin(PI*(.1+u*.86));p.set(Math.cos(a)*(R+Math.cos(q)*s),.04-u*.08+Math.sin(q)*s,Math.sin(a)*(R+Math.cos(q)*s));const d=.75+.3*Math.sin(q);k.setRGB(d,d,d);w[0]=v;w[1]=u*2}));for(let t=hat?.42:.05;t<.72;t+=.082){const n=Math.round(15*Math.sin(PI*t)+2);for(let i=0;i<n;i++){const p=i/n*TAU-PI+t*7,a=Math.abs(Math.atan2(Math.sin(p),Math.cos(p)));if(t*1.03>hem(.41,.62,.78)(p,a))continue;const q=S1(t,p,.055+r()*.03),o=add(cu,q.x,q.y,q.z);o.rotation.set(r()*3,r()*6,r()*3);o.scale.setScalar(1+r()*.35)}}}break;
 case 'locs':{cap('',{len:part(.12,.4,.52,.62),cling:1,n:20,vol:.035,jag:.02});for(let i=0;i<22;i++){const p=.98+i/21*(TAU-1.96),a=S1(.3,p,.045),b=S1(.5,p,.06),l=.3+.05*Math.sin(i*2.3);st('l'+i,[a,b,V3(b.x*1.08,-.02-l*.6,b.z*1.05),V3(b.x*1.04,-.05-l*1.2,b.z*1.02)],u=>.032*(1-u*.25)*(1+.12*Math.sin(u*40)),{n:16,seg:7,rid:2,tw:14});if(i%4===1){const e=add(cyl(.036,.036,.04,10),b.x*1.05,-.05-l*1.05,b.z*1.03,M('#e0a640',{roughness:.4}))}}}break;
 }
 bake(g);if(cov)underHat(g,cov)}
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
 else if(id==='straw'||id==='blumenhut'){const m=T(id==='straw'?h.c:'#f2d58c','straw',{side:THREE.DoubleSide});g.rotation.x=-.1;g.position.y=.02;add(geo('strawN',()=>surf(30,64,(u,v,p,k,w)=>{const a=v*TAU,s=Math.sin(a),c=Math.cos(a);let r,y;if(u<.3){r=.285*Math.pow(u/.3,.6);y=.405-.02*Math.pow(u/.3,4)}else if(u<.55){const f=(u-.3)/.25;r=lerp(.295,.385,f);y=lerp(.38,.15,f)}else{const f=(u-.55)/.45;r=lerp(.385,.66,f);y=.15-.075*Math.sin(f*PI*.5)+.03*f*f+.014*Math.sin(a*3)*f}p.set(s*r,y,c*r*.98);const d=u>.97?.78:1;k.setRGB(d,d,d);w[0]=v*4;w[1]=u*1.6})),m);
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
function buildChar(L,O){
 L=Object.assign({g:'d',skin:SKINS[1],hair:'kurz',hairC:HAIRC[1],eyes:'rund',eyeC:EYEC[0],beard:'none',acc:'none'},L);
 const G0=L.gear||{},g=new THREE.Group(),b=new THREE.Group(),bd=new THREE.Group();g.add(b);b.add(bd);const W=G0.w||1,skin=M(L.skin,{roughness:.48});
 const top=CL.top[O.top]||CL.top.tee,bot=CL.bot[O.bot]||CL.bot.shorts,shoe=CL.shoe[O.shoe]||CL.shoe.sneaker,dress=top.dress;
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
  shoes(p,O.shoe,shoe,skin,put);
  bake(p);b.add(p);legs.push(p)}
 // Hüfte
 if(!dress){put(bd,loft('huefte',[[.415,.06,.06],[.44,.13,.098],[.5,.158,.114],[.57,.155,.114],[.58,.12,.09]],{seg:26,sq:.92}),bm);}
 const skirt=(k,y0,y1,r0,r1,m,n)=>put(bd,loft('rock'+k,[[y0,r0,r0*.76],[lerp(y0,y1,.3),lerp(r0,r1,.42),lerp(r0,r1,.42)*.82],[lerp(y0,y1,.7),lerp(r0,r1,.8),lerp(r0,r1,.8)*.88],[y1,r1,r1*.93],[y1-.006,r1*.97,r1*.9],[y1+.02,r1*.8,r1*.75]],{seg:72,sub:4,u:2,fold:(y,a)=>.02*Math.cos(a*n)*smooth3(y0-.02,y1,y),shade:(y,a)=>.86+.16*Math.cos(a*n)*smooth3(y0,y1,y)}),m);
 if(dress){skirt('k',.68,.27,.165,.33,tm,11);skirt('u',.46,.25,.18,.285,fabric('#fff6e6','weave'),13)}else if(bot.skirt)skirt('r',.535,.3,.158,.27,bm,12);
 // Oberkörper
 const y0=dress?.62:.5,loose=top.hood||top.ls&&!G0.coat?.014:0;
 put(bd,loft('rumpf'+y0+loose,[[y0+.004,.14,.1],[y0,.19+loose,.147+loose],[y0+.03,.19+loose,.147+loose],[.68,.172+loose,.134+loose,.004],[.8,.182+loose*.7,.136+loose*.6,.004],[.88,.18,.122],[.935,.15,.1],[.965,.1,.08],[.975,.075,.068]],{seg:32,sq:.93,fold:crease(3,.004,.62,.86),shade:y=>.74+.26*smooth3(.975,.84,y)*smooth3(y0-.03,y0+.09,y)}),tm);
 if(!dress&&(top.ls||top.hood))put(bd,loft('bund'+loose,[[y0-.012,.17+loose,.125+loose],[y0-.012,.2+loose,.157+loose],[y0+.035,.2+loose,.157+loose],[y0+.04,.175+loose,.13+loose]],{seg:32,sq:.93}),trim);
 if(dress){put(bd,loft('schaerpe',[[.63,.17,.13],[.635,.2,.157],[.665,.203,.16],[.695,.198,.156],[.7,.165,.125]],{seg:28}),fabric(top.special?'#ffd24a':'#fff6e6','weave'));for(const s of[-1,1]){const w=put(bd,sph(.06,14,10),fabric(top.special?'#ffd24a':'#fff6e6','weave'),s*.055,.67,-.16);w.scale.set(1.15,.75,.45);w.rotation.z=s*.35;put(bd,strand('band'+s,[V3(s*.01,.66,-.16),V3(s*.05,.56,-.21),V3(s*.07,.42,-.26)],u=>.032,{flat:.25,n:8}),fabric(top.special?'#ffd24a':'#fff6e6','weave'))}}
 put(bd,loft('hals',[[.93,.075,.072],[.98,.062,.06],[1.05,.066,.064,.006]],{seg:16}),skin);
 if(top.hood){put(bd,loft('kapuze',[[.93,.13,.1,-.02],[.955,.17,.135,-.02],[.995,.165,.14,-.03],[1.01,.125,.105,-.03],[.97,.085,.08,-.01]],{seg:28}),tm);const h=put(bd,sph(.15,20,14),tm,0,.9,-.14);h.scale.set(1.1,.95,.62);put(bd,loft('tasche',[[.545,.1,.02,.142],[.55,.125,.024,.142],[.62,.115,.024,.144],[.68,.075,.018,.142],[.685,.05,.01,.14]],{seg:24}),trim);for(const s of[-1,1]){put(bd,strand('kordel'+s,[V3(s*.05,.955,.115),V3(s*.055,.89,.145),V3(s*.05,.81,.152)],u=>.007,{n:6,seg:6}),M('#fff6e6'));put(bd,sph(.012,8,6),gold,s*.05,.805,.153)}}
 else if(top.collar){const cm=fabric(top.c2,'weave');put(bd,geo('matrose',()=>surf(8,48,(u,v,p,k)=>{const a=(v-.5)*TAU*.94,q=Math.abs(a),back=smooth3(1.7,2.2,q),r=lerp(.085,.215,Math.pow(u,.7));p.set(Math.sin(a)*r,.985-.05*u-.1*u*u-back*u*u*.07-(1-smooth3(0,1,q))*u*.12,Math.cos(a)*r*.72+(q<1?.03*u:0));const d=u>.66&&u<.82?1.6:1;k.setRGB(d,d,d)})),cm);const kn=put(bd,sph(.026,12,8),M('#e0584a'),0,.83,.158);for(const s of[-1,1]){const w=put(bd,sph(.05,12,8),fabric('#e0584a','weave'),s*.042,.815,.155);w.scale.set(.95,.62,.4);w.rotation.z=-s*.5}}
 else if(!dress){const r=put(bd,tor(.083,.015,TAU,10,30),trim,0,.972,.002);r.rotation.x=PI/2-.12;r.scale.set(1,.95,1)}
 else{for(const s of[-1,1]){const c=put(bd,sph(.06,14,8),fabric('#fff6e6','weave'),s*.058,.955,.075);c.scale.set(1.1,.32,.8);c.rotation.set(.55,s*.4,-s*.25)}put(bd,sph(.014,10,8),gold,0,.935,.118)}
 if(!dress&&!top.pat&&!top.hood&&!top.collar&&!top.ls&&!G0.shirt){const q=put(bd,rbox(.07,.07,.012,.008),trim,.085,.83,.14);q.rotation.y=.35}
 // Besonderes der Nachbarn
 if(G0.coat){const m=fabric(G0.coat,'weave'),dk=fabric(darker(G0.coat,.72),'weave');put(bd,geo('mantel',()=>surf(20,60,(u,v,p,k,w)=>{const op=lerp(.34,.16,smooth3(0,.45,u)),a=op+v*(TAU-2*op),sc=Math.min(1,u/.2),sb=Math.sin(sc*PI/2),y=u<.2?lerp(.988,.85,sc):lerp(.85,.3,(u-.2)/.8),r=u<.2?lerp(.09,.217,sb):lerp(.217,.272,smooth3(.2,1,u))+.008*Math.sin(a*6)*smooth3(.2,1,u),z=u<.2?lerp(.088,.173,sb):lerp(.173,.228,smooth3(.2,1,u));p.set(Math.sin(a)*r,y,Math.cos(a)*z);const d=v<.03||v>.97||u>.95?.72:1;k.setRGB(d,d,d);w[0]=v*2;w[1]=y})),m);for(const s of[-1,1]){const l=put(bd,strand('revers'+s,[V3(s*.075,.975,.05),V3(s*.1,.92,.13),V3(s*.075,.79,.172)],u=>.042*Math.sin(PI*(.3+u*.66)),{flat:.3,n:10}),dk);for(let i=0;i<3;i++){const k=put(bd,sph(.017,10,8),gold,s*.075,.73-i*.085,.17+i*.012);k.scale.z=.5}}const r=put(bd,tor(.09,.03,TAU,10,26),dk,0,.985,-.01);r.rotation.x=PI/2-.2}
 if(G0.apron){const m=fabric(G0.apron,'weave'),dk=fabric('#d8604a','weave');put(bd,geo('schuerze',()=>surf(12,24,(u,v,p,k,w)=>{const y=lerp(.86,.29,u),up=u<.36,a=(v-.5)*(up?1.0:lerp(1.5,1.9,(u-.36)/.64)),r=up?.212:lerp(.22,.325,(u-.36)/.64),z=up?.17:lerp(.182,.312,(u-.36)/.64);p.set(Math.sin(a)*r,y,Math.cos(a)*z);const d=v<.06||v>.94||u>.94?.8:1;k.setRGB(d,d,d);w[0]=v;w[1]=y})),m);put(bd,rbox(.13,.08,.014,.008),dk,0,.47,.262).rotation.x=-.32;const r=put(bd,tor(.203,.014,TAU,8,32),dk,0,.655,.0);r.rotation.x=PI/2;r.scale.y=.8;for(const s of[-1,1])put(bd,strand('trag'+s,[V3(s*.085,.85,.166),V3(s*.1,.95,.09),V3(s*.075,.97,-.03)],u=>.014,{flat:.4,n:8,seg:6}),dk)}
 if(G0.braces)for(const s of[-1,1])put(bd,strand('hostr'+s,[V3(s*.095,.5,.135),V3(s*.095,.62,.133),V3(s*.1,.8,.13),V3(s*.1,.945,.07),V3(s*.09,.945,-.065),V3(s*.055,.78,-.138),V3(s*.05,.5,-.148)],u=>.019,{flat:.32,n:24,seg:8}),T('#7a4526','leather'));
 if(G0.scarf){const m=fabric(G0.scarf,'knit'),r=put(bd,tor(.1,.04,TAU,12,30),m,0,.99,.005);r.rotation.x=PI/2-.12;put(bd,strand('schalz',[V3(.06,.97,.1),V3(.085,.88,.16),V3(.08,.72,.165)],u=>.04,{flat:.3,n:8}),m)}
 if(G0.belt){const m=T('#8a5230','leather',{side:THREE.DoubleSide});put(bd,loft('wgurt',[[.55,.18,.14],[.55,.222,.179],[.595,.222,.179],[.597,.18,.14]],{seg:26}),m);put(bd,rbox(.09,.12,.05,.015),m,.19,.51,.12).rotation.y=.9;for(const x of[-.02,.02]){const q=put(bd,cyl(.008,.008,.1,6),M('#c8d0d4',{roughness:.3}),.185+x,.59,.13);const e=put(bd,tor(.018,.007,TAU,6,12),M('#e0584a'),.185+x,.645,.13)}}
 // Arme mit modellierten Händen
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*(.178+loose*.6)*1,.885,0);p.rotation.z=s*.2;const sl=G0.coat?fabric(G0.coat,'weave'):tm,ls=top.ls||G0.coat||G0.shirt;
  if(ls){put(p,loft('aermel'+loose,[[.05,.002,.002],[.045,.03,.035],[.03,.058,.066],[-.02,.072+loose,.076+loose],[-.12,.062+loose,.066+loose,.004],[-.18,.058+loose,.062+loose,.01],[-.27,.056+loose,.058+loose,.018],[-.3,.054,.056,.02],[-.298,.035,.035,.02]],{seg:18,fold:(y,a)=>.004*Math.sin(a*2+y*50)*smooth3(-.08,-.2,y)}),sl);put(p,loft('buend',[[-.28,.046,.05,.02],[-.283,.056,.06,.02],[-.318,.054,.057,.022],[-.32,.038,.04,.022]],{seg:18}),G0.coat?gold:trim)}
  else{const puff=dress?.022:0;put(p,loft('kaerm'+puff,[[.05,.002,.002],[.045,.03,.035],[.03,.058,.066],[-.02,.072+puff,.078+puff],[-.09,.072+puff*.8,.077+puff*.8,.002],[-.125,.074,.078,.004],[-.122,.045,.045]],{seg:18}),tm);put(p,loft('kaersaum',[[-.108,.07,.074,.003],[-.11,.077,.081,.004],[-.13,.077,.081,.004],[-.131,.06,.06]],{seg:18}),trim);put(p,loft('arm',[[-.05,.046,.048],[-.14,.044,.046,.003],[-.19,.041,.043,.008],[-.27,.038,.04,.016],[-.335,.03,.032,.022]],{seg:14}),skin)}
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
function rigLimb(g,py,a,b,fy){g.rig={L:rigParts(g,(x,y)=>smooth3(a,b,y)),py,fy,k:0,f:0}}
function bend(g,k,f=0){const R=g.rig;if(!R||Math.abs(R.k-k)+Math.abs(R.f-f)<.004)return;R.k=k;R.f=f;
 for(const {p,n,ix,w,bp,bn} of R.L){const P=p.array,N=n.array;for(let j=0;j<ix.length;j++){const i=ix[j]*3;let y=bp[i+1],z=bp[i+2],ny=bn[i+1],nz=bn[i+2];
   if(f&&y<R.fy+.05){const a=f*smooth3(R.fy+.05,R.fy-.03,y),c=Math.cos(a),s=Math.sin(a),Y=y-R.fy;y=R.fy+Y*c-z*s;z=Y*s+z*c;const q=ny*c-nz*s;nz=ny*s+nz*c;ny=q}
   const a=k*w[j],c=Math.cos(a),s=Math.sin(a),Y=y-R.py;P[i+1]=R.py+Y*c-z*s;P[i+2]=Y*s+z*c;N[i+1]=ny*c-nz*s;N[i+2]=ny*s+nz*c}p.needsUpdate=n.needsUpdate=true}
 const t=g.getObjectByName('tool');if(t){const c=Math.cos(k),s=Math.sin(k),Y=-.375-R.py;t.position.set(0,R.py+Y*c-.04*s,Y*s+.04*c);t.rotation.x=PI/2+.3+k}}
// Welche Haare frei hängen: ab dieser Höhe y (Kopf = 0), sonst nur der Zopf
const HANG={bob:{y:-.06},mittel:{y:-.05},lang:{y:-.04},wellen:{y:-.04},surfer:{y:-.05},locs:{y:.06},zoepfe:{y:-.19,f:(x,z)=>Math.abs(x)>.22},flecht:{y:-.19,f:(x,z)=>z<-.27},zopf:{y:.17,f:(x,z)=>z<-.43}};
function rigHair(g,id){const h=HANG[id];if(!h||!g)return null;let lo=0;for(const m of g.children){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)if(!h.f||h.f(p.getX(i),p.getZ(i)))lo=Math.min(lo,p.getY(i))}
 const len=h.y-lo;return{L:rigParts(g,(x,y,z)=>y<h.y&&(!h.f||h.f(x,z)||y<h.y-.12)?Math.pow((h.y-y)/len,1.35):0),len,x:0,z:0,vx:0,vz:0}}
function swayHair(H,dt,ax,az,wx,wz,t){const n=Math.max(1,Math.ceil(dt/.017)),h=dt/n,K=H.len>.6?46:80,D=H.len>.6?6.2:8;for(let i=0;i<n;i++){H.vx+=((ax+wx-H.x)*K-H.vx*D)*h;H.vz+=((az+wz-H.z)*K-H.vz*D)*h;H.x+=H.vx*h;H.z+=H.vz*h}
 const m=H.len*.62,X=clamp(H.x,-m,m),Z=clamp(H.z,-m*1.15,H.len*.05),wd=Math.hypot(wx,wz)*.55+Math.min(.05,Math.hypot(H.vx,H.vz)*.03);
 for(const {p,ix,w,bp} of H.L){const P=p.array;for(let j=0;j<ix.length;j++){const i=ix[j]*3,q=w[j],x=bp[i],y=bp[i+1],z=bp[i+2],a=t*3.1+y*6.5,wl=wd*q*(Math.sin(a+x*7)+.5*Math.sin(a*1.7+z*9)),ox=X*q+wl*.7,oz=Z*q+wl*.6*(z<0?1:.3);P[i]=x+ox;P[i+2]=z+oz;P[i+1]=y+Math.min(H.len*.42,(ox*ox+oz*oz)/(1.7*H.len)*(q>.02?1:0))}p.needsUpdate=true}}
// Windböen: ruhige Grundbrise mit gelegentlichem Auffrischen (Weltrichtung)
function windAt(t,x,z,o){const g=.35+.65*Math.pow(.5+.5*Math.sin(t*.37+x*.05+Math.sin(t*.13)*2),2);o[0]=(.75+.35*Math.sin(t*.9+z*.2))*g;o[1]=(.35+.3*Math.sin(t*.71+1+x*.2))*g;return o}
const WND=[0,0];
function animChar(c,t,mv,run){const u=c.userData,dt=u.lt===undefined?.016:clamp(t-u.lt,0,.1);u.lt=t;const st=u.step||1,sit=u.sit||0,E=1-Math.exp(-dt*9);
 u.amp=lerp(u.amp||0,mv&&!sit?1:0,E);u.rn=lerp(u.rn||0,run?1:0,E);const A=u.amp,Rn=u.rn;u.ph=((u.ph||0)+dt*lerp(8.6,13,Rn))%(TAU*8);const f=u.ph,idle=1-A,q=u.blink*2.7,sf=Math.sin(f);
 // Nachbarn: weit weg oder hinter der Kamera keine Gelenke und Haare rechnen, im Mittelfeld nur jedes zweite Bild
 let fern=false;if(P.ch&&c!==P.ch){const m=cam.matrixWorld.elements,d=Math.hypot(c.position.x-P.x,c.position.z-P.z);u.tk=(u.tk||0)+1;fern=d>15||(c.position.x-m[12])*m[8]+(c.position.z-m[14])*m[10]>1.5||d>7&&u.tk%2===1}
 u.legs.forEach((l,i)=>{const p=f+i*PI,s=Math.sin(p),v=Math.max(0,-Math.cos(p));l.rotation.x=(s*lerp(.5,.8,Rn)-lerp(.06,.2,Rn))*A*st+(sit===1?-1.45:0);l.rotation.z=(i?1:-1)*.02*idle;
  if(!fern)bend(l,A*(lerp(.12,.28,Rn)+lerp(.85,1.45,Rn)*Math.pow(v,1.25))*lerp(1,st,.35)+(sit===1?1.3:0),A*(.32*s+.18*v*lerp(1,1.6,Rn))*st+(sit===1?.12:0))});
 u.arms.forEach((a,i)=>{const s=Math.sin(f+i*PI),r=i?.9:0;a.rotation.x=(-s*lerp(.42,.78,Rn)+lerp(0,.1,Rn))*A+idle*(.035*Math.sin(t*1.5+q+r)-.03)+(sit===1?-.42:0);a.rotation.z=u.az[i]+(i?1:-1)*(idle*(.02+.014*Math.sin(t*1.5+q))+A*lerp(.0,.07,Rn));
  if(!fern)bend(a,-(A*(lerp(.28,1.2,Rn)+lerp(.24,.25,Rn)*Math.max(0,s))+idle*(.12+.02*Math.sin(t*1.5+q))+(sit===1?.5:0)))});
 // Körper: federt beim Gehen, dreht die Hüfte, atmet im Stand und verlagert das Gewicht
 const b=u.b,bd=u.bd,br=Math.sin(t*1.7+q),gew=Math.sin(t*.43+q)*idle*(sit?0:1);
 b.position.y=A*(lerp(.028,.06,Rn)*(.5+.5*Math.cos(2*f))-lerp(.012,.03,Rn));b.position.x=gew*.012;
 b.rotation.x=A*lerp(.045,.17,Rn);b.rotation.z=A*lerp(.032,.022,Rn)*Math.cos(f)+gew*.018;b.rotation.y=A*.07*sf;
 u.legs.forEach(l=>l.position.y=.5);bd.rotation.y=-A*lerp(.13,.17,Rn)*sf;bd.scale.set(u.sx*(1+.007*br*(idle*.8+.2)),1+.004*br,u.sx*(1+.017*br*(idle*.8+.2)));
 // Kopf bleibt ruhig, schaut sich im Stand ab und zu um
 const n=Math.floor((t+q)/3.4),h=s=>{const v=Math.sin(n*s+q)*43758.5453;return v-Math.floor(v)},bl=smooth3(0,.35,1);if(u.gn!==n){u.gn=n;u.gy=h(12.9)>.45?(h(78.2)-.5)*.95:0;u.gx=(h(37.7)-.5)*.16}
 u.hy=lerp(u.hy||0,sit===2?0:u.gy*idle,1-Math.exp(-dt*3.5));u.hx=lerp(u.hx||0,sit===2?0:u.gx*idle,1-Math.exp(-dt*3.5));
 u.head.rotation.y=u.hy-b.rotation.y*.8;u.head.rotation.x=u.hx-b.rotation.x*.75+A*.025*Math.cos(2*f+.8);
 // Haare
 const H=u.hair;if(H&&dt>0){const y=c.rotation.y,px=c.position.x,pz=c.position.z;let vx=0,vz=0,w=0;if(u.px!==undefined){vx=(px-u.px)/dt;vz=(pz-u.pz)/dt;w=Math.atan2(Math.sin(y-u.py),Math.cos(y-u.py))/dt;if(Math.hypot(vx,vz)>14)vx=vz=0;w=clamp(w,-7,7)}u.px=px;u.pz=pz;u.py=y;
  if(!fern&&sit!==2){const cs=Math.cos(y),sn=Math.sin(y),lx=vx*cs-vz*sn,lz=vx*sn+vz*cs,L=H.len;windAt(t,px,pz,WND);const wi=P.in?.05:.16;swayHair(H,dt,-lx*.05*L-w*.05*L+A*.05*L*Math.cos(f),-lz*.082*L-Math.abs(w)*.015*L+A*.03*L*Math.cos(2*f),(WND[0]*cs-WND[1]*sn)*wi*L,(WND[0]*sn+WND[1]*cs)*wi*L-.02*L,t)}}
 if(u.head){u.head.rotation.z=-b.rotation.z*.7+idle*.03*Math.sin(t*.8+q);const hd=u.head.userData,z=(t+u.blink*1.7)%(2.6+u.blink)<.13;if(hd.face&&hd.z!==z){hd.z=z;hd.face.material=z?hd.shut:hd.open}}// blinzeln
}

// ---------- Werkzeug: Teile zu wenigen Netzen verschmelzen ----------
const bakeM={};
function bakeMat(side){return bakeM[side]||(bakeM[side]=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,side}))}
// gleiche Textur, andere Farbe: Farbe wandert in die Eckpunkte, spart Zeichenaufrufe
function bakeMap(m){const r=Math.round(m.roughness*5)/5,k=m.map.uuid+m.side+r;return bakeM[k]||(bakeM[k]=new THREE.MeshStandardMaterial({vertexColors:true,map:m.map,roughness:r,side:m.side}))}
function bake(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),B=new Map(),rest=[],mt=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3();
 const walk=o=>{if(o!==g&&(o.isSprite||o.userData.live)){mt.multiplyMatrices(inv,o.matrixWorld);mt.decompose(o.position,o.quaternion,o.scale);rest.push(o);return}
  if(o.isMesh){const m=o.material,plain=m.isMeshStandardMaterial&&m.map===WHITE&&!m.transparent&&m.emissive.getHex()===0&&!m.flatShading&&m.metalness<.3,mg=plain||m.isMeshStandardMaterial&&!m.transparent&&m.emissive.getHex()===0&&m.metalness<.3&&m.sway===undefined&&m.color.getHex()!==0;const mat=plain?bakeMat(m.side):mg?bakeMap(m):m,key=mat.uuid+o.castShadow;let b=B.get(key);if(!b)B.set(key,b={mat,cast:o.castShadow,p:[],n:[],u:[],c:[],i:[]});
   const G=o.geometry,P=G.attributes.position,N=G.attributes.normal,UV=G.attributes.uv,Cc=G.attributes.color,base=b.p.length/3;mt.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mt);const cr=mg?m.color:{r:1,g:1,b:1};
   for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mt);b.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();b.n.push(v.x,v.y,v.z);b.u.push(UV?UV.getX(i):0,UV?UV.getY(i):0);
    if(Cc&&m.vertexColors)b.c.push(cr.r*Cc.getX(i),cr.g*Cc.getY(i),cr.b*Cc.getZ(i));else b.c.push(cr.r,cr.g,cr.b)}
   if(G.index)for(let i=0;i<G.index.count;i++)b.i.push(base+G.index.getX(i));else for(let i=0;i<P.count;i++)b.i.push(base+i)}
  o.children.forEach(walk)};
 walk(g);while(g.children.length)g.remove(g.children[0]);
 B.forEach(b=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));q.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));q.setIndex(b.i);const m=mesh(q,b.mat,0,0,0,b.cast);m.userData.baked=1;g.add(m)});
 rest.forEach(o=>g.add(o));return g}
const freeBaked=g=>g.traverse(o=>{if(o.userData.baked)o.geometry.dispose()});
const BK={};
// einmal bauen, danach nur noch Kopien mit gemeinsamer Geometrie
function baked(key,build){if(!BK[key]){const g=new THREE.Group();build(g);bake(g);BK[key]=g}const o=new THREE.Group();BK[key].children.forEach(c=>{const m=c.clone();m.userData={};o.add(m)});return o}
function gridGeo(nu,nv,fn){const p=[],c=[],u=[],ix=[],k=new THREE.Color();for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const [x,y,z]=fn(i/nu,j/nv,k);p.push(x,y,z);c.push(k.r,k.g,k.b);u.push(j/nv*3,i/nu)}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
const VC2=new THREE.MeshStandardMaterial({vertexColors:true,map:tex('fur'),roughness:.8,side:THREE.DoubleSide});

// ---------- Natur ----------
const leafTex=canvasTex(512,512,(x,s)=>{x.fillStyle='#8d9088';x.fillRect(0,0,s,s);const r=mulberry(21),cols=['#a3a69c','#b9bcb0','#cfd1c6','#e4e6da','#f4f5ec','#ffffff'];
 for(let i=0;i<560;i++){const cx=r()*s,cy=r()*s,sz=15+r()*12,a=PI+(r()-.5)*2.1,c=cols[Math.min(5,Math.floor(i/560*4+r()*2.2))];for(const ox of[-s,0,s])for(const oy of[-s,0,s]){if(cx+ox<-40||cx+ox>s+40||cy+oy<-40||cy+oy>s+40)continue;x.save();x.translate(cx+ox,cy+oy);x.rotate(a);const bl=(q,k)=>{x.fillStyle=q;x.beginPath();x.moveTo(0,-sz*k);x.quadraticCurveTo(sz*.95*k,-sz*.1,0,sz*k);x.quadraticCurveTo(-sz*.95*k,-sz*.1,0,-sz*k);x.fill()};x.translate(2,3);bl('rgba(48,56,40,.45)',1.04);x.translate(-2,-3);bl(c,1);x.strokeStyle='rgba(84,94,70,.4)';x.lineWidth=1.6;x.beginPath();x.moveTo(0,-sz*.8);x.lineTo(0,sz*.8);x.stroke();x.lineWidth=1;for(let k=-1;k<2;k++)for(const q of[-1,1]){x.beginPath();x.moveTo(0,k*sz*.35);x.lineTo(q*sz*.3,k*sz*.35-sz*.18);x.stroke()}x.restore()}}},[2.4,1.6],.6);
const LEAFV=new THREE.MeshStandardMaterial({vertexColors:true,map:leafTex,roughness:.85});
const barkTex=canvasTex(256,512,(x,w,h)=>{x.fillStyle='#7a4a2c';x.fillRect(0,0,w,h);const r=mulberry(5);for(let i=0;i<120;i++){const px=(i%15)*w/15+(r()-.5)*12,y=r()*h,l=50+r()*90,q=9+r()*8,c=['#a2683f','#b57a4b','#94603c','#c28a58'][i%4];for(const ox of[-w,0,w])for(const oy of[-h,0,h]){x.save();x.translate(px+ox,y+oy);for(const [d,cc,k] of[[2.5,'rgba(44,22,10,.6)',1.08],[0,c,1],[-1.6,'rgba(236,186,130,.35)',.45]]){x.fillStyle=cc;x.beginPath();x.moveTo(d,-l/2);x.bezierCurveTo(d+q*k,-l*.3,d+q*k*.8,l*.25,d+2,l/2);x.bezierCurveTo(d-q*k,l*.3,d-q*k*.8,-l*.25,d,-l/2);x.fill()}x.restore()}}for(let i=0;i<34;i++){x.fillStyle='rgba(150,170,84,.3)';x.beginPath();x.arc(r()*w,r()*h,3+r()*8,0,TAU);x.fill()}},[2,1],.5);
const barkM=new THREE.MeshStandardMaterial({map:barkTex,roughness:.9});
// Laub: unten satt und dunkel, oben von der Abendsonne vergoldet
function crown(blobs,dk,md,lt){const g=new THREE.Group();blobs.forEach(([x,y,z,r,sy])=>{const m=mesh(sph(1,13,9),LEAFV,x,y,z);m.scale.set(r,r*(sy||.9),r);m.rotation.y=x*3+z;g.add(m)});bake(g);const m=g.children[0],q=m.geometry,p=q.attributes.position,n=q.attributes.normal,c=q.attributes.color;q.computeBoundingBox();const y0=q.boundingBox.min.y,y1=q.boundingBox.max.y,a=C(dk),b=C(md),d=C(lt),k=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=.09*Math.sin(x*8)*Math.sin(y*7+1)*Math.sin(z*8+2);const t=clamp((y-y0)/(y1-y0)*.55+(n.getY(i)*.5+.5)*.5+w*2,0,1);t<.5?k.copy(a).lerp(b,t*2):k.copy(b).lerp(d,t*2-1);c.setXYZ(i,k.r,k.g,k.b);p.setXYZ(i,x+n.getX(i)*w,y+n.getY(i)*w,z+n.getZ(i)*w)}return m}
// Tannenetage mit herabhängenden, gewellten Zweigspitzen
function tierGeo(r,h,n){const a=C('#24592f'),b=C('#4f8a33'),d=C('#93b23a'),und=C('#1f4a28');return gridGeo(6,n*4,(u,v,k)=>{const an=v*TAU,L=Math.pow(Math.abs(Math.cos(an*n/2)),.6);if(u>.99){k.copy(und);const q=r*.55;return[Math.cos(an)*q,-h*.8,Math.sin(an)*q]}const t=Math.min(1,u/.86),q=r*(.05+.95*Math.pow(t,1.3))*(1+.2*(L-.55)*t),y=-h*t-h*.26*t*t*(L-.4);t<.6?k.copy(a).lerp(b,t/.6):k.copy(b).lerp(d,(t-.6)/.4*L);return[Math.cos(an)*q,y,Math.sin(an)*q]})}
const frondGeo=()=>geo('frond',()=>{const a=C('#6d9a2c'),b=C('#a9c03e'),d=C('#dbd268');return gridGeo(16,6,(u,v,k)=>{const s=v*2-1,av=Math.abs(s),w=.36*Math.pow(Math.sin(PI*(u*.88+.09)),.75)*(1-(av>.9?(Math.round(u*16)%2)*.3:0));k.copy(d).lerp(b,Math.min(1,av*2)).lerp(a,Math.max(0,av*1.5-.6));return[1.55*u-.22*u*u,.62*u-1.45*u*u-av*av*.17,s*w]})});
let CROWNB=[];
function treeTop(kind,g){
 if(kind==='pine'){g.add(mesh(cyl(.15,.27,1.2,12),barkM,0,.55,0));[[1.42,1.15,1.95,11],[1.2,1.05,2.45,10],[.98,.95,2.93,9],[.76,.85,3.37,8],[.54,.74,3.78,7],[.31,.6,4.16,5]].forEach(([r,h,y,n],i)=>{const t=mesh(geo('tier'+i,()=>tierGeo(r,h,n)),VC2,0,y,0);t.rotation.y=i*.7;g.add(t)})}
 else if(kind==='palm'){let x=0,y=0;const lean=.1;for(let i=0;i<9;i++){const s=mesh(cyl(.165-i*.006,.12-i*.004,.32,12),M(i%2?'#a9683a':'#bd7c46'),x,y+.15,0);s.rotation.z=-lean*i*.5;g.add(s);x+=Math.sin(lean*i*.5)*.29;y+=.285}g.add(mesh(cyl(.15,.27,.22,12),M('#8f5530'),0,.08,0));
  for(let i=0;i<8;i++){const l=mesh(frondGeo(),VC2,x,y+.02,0);l.rotation.y=i/8*TAU;l.scale.setScalar(1+(i%3)*.08);g.add(l)}
  for(let i=0;i<5;i++){const l=mesh(frondGeo(),VC2,x,y+.12,0);l.rotation.set(0,i/5*TAU+.4,.5);l.rotation.order='YXZ';l.scale.setScalar(.8);g.add(l)}
  for(let i=0;i<3;i++){const a=i/3*TAU;g.add(mesh(sph(.13,12,10),M('#8a5430'),x+Math.cos(a)*.17,y-.1,Math.sin(a)*.17))}}
 else{g.add(mesh(cyl(.24,.36,1.75,14),barkM,0,.87,0));g.add(mesh(cyl(.36,.58,.3,14),barkM,0,.14,0));for(let i=0;i<4;i++){const a=i/4*TAU+.4,rt=mesh(sph(.2,10,8),barkM,Math.cos(a)*.46,.06,Math.sin(a)*.46);rt.scale.set(1.5,.55,1);rt.rotation.y=-a;g.add(rt)}
  const b=CROWNB=[[0,2.4,0,1.25]];for(let i=0;i<8;i++){const a=i/8*TAU+.2;b.push([Math.cos(a)*1.2,2.02+(i%2)*.22,Math.sin(a)*1.2,.66])}for(let i=0;i<6;i++){const a=i/6*TAU+.6;b.push([Math.cos(a)*.78,2.92+(i%2)*.15,Math.sin(a)*.78,.62])}b.push([.1,3.42,0,.6]);
  g.add(kind==='oak'?crown(b,'#37662a','#6d9a34','#b7bd45'):crown(b,'#2f6a2c','#62962f','#aebf40'))}}
function mkTree(kind){const g=new THREE.Group(),top=baked('tree'+(kind==='pear'?'apple':kind),q=>treeTop(kind,q));g.add(top);const fr=[];
 // Früchte sitzen groß und außen auf dem Laub (nicht darin), rundum verteilt
 if(kind==='apple'||kind==='pear'){const f=baked('fr'+kind,q=>{const B=CROWNB,o=V3(0,2.35,0);for(let i=0;i<15;i++){const a=i*2.4+.5,el=-.12+.85*((i*7)%15)/15,d=V3(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el));let D=0;
  for(const [x,y,z,r,sy] of B){const k=sy||.9,ox=o.x-x,oy=(o.y-y)/k,oz=o.z-z,dy=d.y/k,A=d.x*d.x+dy*dy+d.z*d.z,b=ox*d.x+oy*dy+oz*d.z,c=ox*ox+oy*oy+oz*oz-r*r,q2=b*b-A*c;if(q2>0)D=Math.max(D,(-b+Math.sqrt(q2))/A)}
  const h=new THREE.Group(),fr=mkFruitRaw(kind);fr.position.y=-.17;fr.rotation.y=i;h.add(fr);h.scale.setScalar(1.4+(i%3)*.14);h.position.copy(o).addScaledVector(d,D+.12);h.rotation.set(Math.cos(a)*.25,0,-Math.sin(a)*.25);q.add(h)}});top.add(f);fr.push(f)}
 g.userData={top,fr};return g}
function rockGeo(low){return geo('rock2'+(low?'l':''),()=>{const a=C('#5f4a3c'),b=C('#947762'),d=C('#bfa184'),k=new THREE.Color(),g=new THREE.SphereGeometry(.7,low?10:16,low?7:12),p=g.attributes.position,cc=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=1+.13*Math.sin(x*5.1+y*2.3)+.1*Math.cos(z*5.4-x*1.7)+.07*Math.sin(y*10+x*4);p.setXYZ(i,x*q,y*q,z*q);const t=clamp(y/1.2+.5+.12*Math.sin(x*8+z*6),0,1);t<.5?k.copy(a).lerp(b,t*2):k.copy(b).lerp(d,t*2-1);cc.push(k.r,k.g,k.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));g.computeVertexNormals();return g})}
const ROCKM=new THREE.MeshStandardMaterial({vertexColors:true,map:tex('rock'),roughness:.92});
const ROCKH=new THREE.MeshStandardMaterial({vertexColors:true,map:tex('stein'),roughness:.9});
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
 const pl=mesh(steinGeo(D),ROCKH,0,PLATZ,-1.5,false);scene.add(pl);
 // Fugen: Sand, Erde und etwas Moos. Läuft außen weich und unregelmäßig in Weg und Wiese aus, ohne sichtbaren Rand
 const RB=PR+.75,tx=canvasTex(1024,1024,(x,w)=>{x.fillStyle='#8a7347';x.fillRect(0,0,w,w);const r=mulberry(9),h=w/2,e=w/2/RB;for(let i=0;i<260;i++){const a=r()*w,b=r()*w,q=16+r()*44,g=x.createRadialGradient(a,b,0,a,b,q);g.addColorStop(0,r()<.6?'rgba(98,122,48,.6)':'rgba(150,124,78,.5)');g.addColorStop(1,'rgba(98,122,48,0)');x.fillStyle=g;x.fillRect(a-q,b-q,q*2,q*2)}for(let i=0;i<30000;i++){x.fillStyle=pick(['rgba(60,46,28,.16)','rgba(214,190,140,.18)','rgba(120,150,60,.2)','rgba(88,108,40,.18)'],r);x.fillRect(r()*w,r()*w,1+r()*2,1+r()*2)}
  x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(h,h,(PR-.75)*e,h,h,(RB-.08)*e);for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(0,0,0,${1-smooth3(0,1,i/8)})`);x.fillStyle=g;x.fillRect(0,0,w,w);
  x.globalCompositeOperation='destination-out';for(let i=0;i<420;i++){const a=r()*TAU,d=(PR+.05+r()*.7)*e,q=5+r()*22,X=h+Math.cos(a)*d,Y=h+Math.sin(a)*d,k=x.createRadialGradient(X,Y,0,X,Y,q);k.addColorStop(0,'rgba(0,0,0,.4)');k.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=k;x.fillRect(X-q,Y-q,q*2,q*2)}});
 const bo=mesh(new THREE.RingGeometry(0,RB,72,14).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:tx,roughness:1,transparent:true,depthWrite:false}),0,PLATZ-.032,-1.5,false);bo.renderOrder=-1;scene.add(bo)}
// Brunnen: gemauertes Becken, Säule mit Schale, fließendes Wasser und Tropfen
{const g=new THREE.Group(),r=mulberry(12),D=steinNeu(),cs=['#d9c3a0','#c9ae8a','#e4d2b2','#bda384'];g.position.set(0,PLATZ,BRUNNEN.z);scene.add(g);
 ring(D,.98,1.28,-.04,.07,16,.1,['#b99a78','#a98c70','#c4a586'],r);ring(D,.94,1.17,.06,.235,15,0,cs,r,.01);ring(D,.94,1.17,.232,.4,15,.21,cs,r,.01);ring(D,.9,1.24,.395,.49,13,.1,['#e6d6b8','#dcc8a4','#efe0c4'],r,.008,.04);
 g.add(mesh(steinGeo(D),ROCKH));
 const dreh=(pts,n,f)=>{const q=new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(a[0],a[1])),n),u=q.attributes.uv,c=[],k=C(f);for(let i=0;i<u.count;i++){const j=i%pts.length,s=.86+.2*clamp(pts[j][1]/1.2,0,1);u.setXY(i,u.getX(i)*2,pts[j][1]*.9+pts[j][0]*.6);c.push(k.r*s,k.g*s,k.b*s)}q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return q};
 const sf='#e0cda9';g.add(mesh(dreh([[.9,.1],[0,.1]],40,'#5f8f86'),ROCKH,0,0,0,false));
 g.add(mesh(dreh([[.3,.1],[.3,.24],[.27,.3],[.19,.34],[.15,.42],[.13,.56],[.135,.68],[.17,.76],[.2,.8],[.17,.83],[.26,.86],[.4,.91],[.5,.985],[.545,1.05],[.555,1.085],[.54,1.105],[.51,1.1],[.49,1.07],[.44,1.02],[.3,.975],[.12,.97],[.085,1.02],[.07,1.12],[.09,1.18],[.12,1.215],[.115,1.25],[.07,1.27],[.05,1.3],[0,1.31]],36,sf),ROCKH));
 const wt=canvasTex(256,256,(x,w)=>{x.fillStyle='#63c3b8';x.fillRect(0,0,w,w);const q=mulberry(3);for(let i=0;i<90;i++){const a=q()*w,b=q()*w,l=16+q()*30,h=q()<.62;for(const ox of[-w,0,w])for(const oy of[-w,0,w]){const g=x.createRadialGradient(a+ox,b+oy,l*.55,a+ox,b+oy,l),c=h?'225,252,246':'38,132,138';g.addColorStop(0,`rgba(${c},0)`);g.addColorStop(.6,`rgba(${c},${h?.3:.2})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(a+ox-l,b+oy-l,l*2,l*2)}}},[1.6,1.6]),wm=new THREE.MeshStandardMaterial({map:wt,roughness:.12,metalness:.05,transparent:true,opacity:.88});
 const fl=(R,y)=>{const m=mesh(new THREE.CircleGeometry(R,40).rotateX(-PI/2),wm,0,y,0,false);g.add(m);return m};fl(.95,.36);fl(.51,1.062);
 // Wasserschleier: fällt rundum vom Schalenrand, in Strähnen aufgelöst
 const ft=canvasTex(256,128,(x,w,h)=>{x.clearRect(0,0,w,h);const q=mulberry(6);for(let i=0;i<64;i++){const a=q()*w,b=1+q()*4.5;x.fillStyle=`rgba(${q()<.5?'240,255,253':'170,228,224'},${.25+q()*.5})`;const y0=q()*h,l=h*(.3+q()*.6);for(const o of[-h,0,h])x.fillRect(a,y0+o,b,l)}},[3,1]),fm=new THREE.MeshStandardMaterial({map:ft,roughness:.2,transparent:true,opacity:.72,depthWrite:false,side:THREE.DoubleSide});
 const fv=[];for(let i=0;i<=8;i++){const u=i/8;fv.push(new THREE.Vector2(.553+.13*Math.pow(u,.6),1.09-.73*u*u-.004*u))}const fa=mesh(new THREE.LatheGeometry(fv,40),fm,0,0,0,false);fa.receiveShadow=false;fa.renderOrder=3;g.add(fa);
 // Tropfen: oben ein kleiner Sprudel, unten Spritzer am Auftreffring
 const N=110,pa=new Float32Array(N*3),pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pa,3));pg.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.6);
 const pt=new THREE.Points(pg,new THREE.PointsMaterial({size:.085,map:glowTex,color:C('#eafffb'),transparent:true,depthWrite:false,opacity:.9,fog:false}));pt.renderOrder=4;g.add(pt);
 const tr=[];for(let i=0;i<N;i++){const o=i<60;tr.push({o,a:r()*TAU,s:o?.3+r()*.42:.12+r()*.3,v:o?1.55+r()*.5:.55+r()*.6,q:r(),T:o?.62+r()*.08:.3+r()*.12})}
 BRUNNEN.upd=t=>{const L=dayV*.85+.15;pt.material.color.setRGB(.92*L,L,.99*L);if(Math.hypot(cam.position.x,cam.position.z-BRUNNEN.z)>45)return;wt.offset.set(Math.sin(t*.21)*.12,t*.035%1);ft.offset.y=t*1.15%1;for(let i=0;i<N;i++){const d=tr[i],k=(t/d.T+d.q)%1,h=k*d.T,R=d.o?.02+d.s*h*1.1:.68+(d.s-.2)*h*1.6,a=d.a+Math.floor(t/d.T+d.q)*2.4;pa[i*3]=Math.sin(a)*R;pa[i*3+1]=Math.max(d.o?1.08:.37,(d.o?1.31:.37)+d.v*h-4.9*h*h);pa[i*3+2]=Math.cos(a)*R}pg.attributes.position.needsUpdate=true}}
const moss=(g,x,y,z,s)=>{const m=mesh(sph(1,12,8),LEAFV2,x,y,z);m.scale.set(s,s*.3,s*.85);g.add(m)};
const LEAFV2=new THREE.MeshStandardMaterial({color:C('#8fae3c'),map:leafTex,roughness:.9});
function mkRock(r){const g=baked('rock',q=>{const m=mesh(rockGeo(),ROCKM,0,.3,0);m.scale.set(1.15,.8,1);q.add(m);const n=mesh(rockGeo(),ROCKM,.62,.16,.4);n.scale.set(.42,.38,.42);n.rotation.y=2;q.add(n);const o=mesh(rockGeo(),ROCKM,-.62,.12,.42);o.scale.set(.3,.28,.3);q.add(o);moss(q,-.12,.8,-.05,.42);moss(q,.62,.4,.38,.17)});g.children.forEach(c=>c.rotation.y=r*6);return g}
const FLC=['#f4705c','#ffc94f','#fff6e6','#f58fa8','#f79a52','#e77aa0'];
function flowerHead(c,s=1){const h=new THREE.Group(),pm=M(c,{roughness:.55,side:THREE.DoubleSide});for(let i=0;i<(c==='#fff6e6'?10:6);i++){const wide=c==='#fff6e6'?1:1.75,p=mesh(geo('pet'+wide+(s<.9?'k':''),()=>{const g=new THREE.SphereGeometry(.06,s<.9?6:8,s<.9?4:5);g.scale(wide,.22,1.9);g.translate(0,.012,.105);return g}),pm,0,0,0,false);p.rotation.y=i/(c==='#fff6e6'?10:6)*TAU;h.add(p)}h.add(mesh(s<.9?sph(.05,7,5):sph(.05,10,8),M('#ffc23a',{roughness:.6}),0,.025,0,false));h.scale.setScalar(s);return h}
function mkFlower(c){return baked('fl'+c,g=>{const st=M('#6f9a33');g.add(mesh(cyl(.02,.025,.62,6),st,0,.31,0,false));const h=flowerHead(c,1.45);h.position.y=.64;h.rotation.x=.45;g.add(h);for(const s of[-1,1]){const l=mesh(geo('fleaf',()=>{const g=new THREE.SphereGeometry(.09,8,6);g.scale(.5,1.7,.14);return g}),st,s*.1,.2,0,false);l.rotation.z=-s*.8;g.add(l)}const h2=flowerHead(c,.85);h2.position.set(.2,.4,.06);h2.rotation.set(.5,0,-.3);g.add(h2);const s2=mesh(cyl(.014,.014,.3,5),st,.12,.28,.03,false);s2.rotation.z=-.7;g.add(s2)})}
function tulipGeo(){return geo('tulip2',()=>{const pts=[[0,0],[.07,.015],[.115,.07],[.132,.14],[.122,.21],[.1,.26]].map(q=>new THREE.Vector2(q[0],q[1]));const g=new THREE.LatheGeometry(pts,24);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y>.15){const ph=Math.atan2(x,z),cc=Math.pow(Math.cos(3*ph),2),t=(y-.15)/.11;p.setY(i,y+.065*t*cc);const k=1-.14*t*(1-cc);p.setX(i,x*k);p.setZ(i,z*k)}}g.computeVertexNormals();return g})}
function mkTulip(c){return baked('tu'+c,g0=>{const g=new THREE.Group();g0.add(g);const st=M('#6f9a33');g.add(mesh(cyl(.022,.025,.42,6),st,0,.21,0,false));g.add(mesh(tulipGeo(),M(c,{roughness:.5,side:THREE.DoubleSide}),0,.39,0,false));g.add(mesh(sph(.05,8,6),M('#7a4a20'),0,.47,0,false));
 for(const s of[-1,1]){const l=mesh(geo('tleaf',()=>{const g=new THREE.SphereGeometry(.1,10,8);g.scale(.45,2.0,.16);g.translate(0,.17,0);return g}),st,s*.05,0,0,false);l.rotation.z=-s*.5;l.rotation.y=s*.4;g.add(l)}g.scale.setScalar(1.45)})}
// Blütenbusch wie rund um das Haus im Logo
function mkBush(i,c){return baked('bush'+i%3+c,g=>{const r=mulberry(50+i%3),b=[];for(let k=0;k<6;k++){const a=k/6*TAU+r();b.push([Math.cos(a)*.34,.2+r()*.12,Math.sin(a)*.3,.25+r()*.08])}b.push([0,.4,0,.32]);g.add(crown(b,'#3f7430','#6f9a36','#b9c64c'));
  if(c)for(let k=0;k<15;k++){const a=r()*TAU,t=r()*1.15,h=flowerHead(c==='mix'?FLC[k%6]:k%4?c:'#fff6e6',.62+r()*.3);h.position.set(Math.cos(a)*Math.sin(t)*.62,.22+Math.cos(t)*.5,Math.sin(a)*Math.sin(t)*.58);h.rotation.set(Math.sin(a)*t,0,-Math.cos(a)*t);g.add(h)}})}
function mkWeed(){return baked('weed',g=>{for(let i=0;i<9;i++){const a=i*2.4,l=mesh(geo('wblade',()=>{const g=new THREE.SphereGeometry(.07,8,6);g.scale(.55,3.2,.2);g.translate(0,.2,0);return g}),M(i%2?'#7f9a35':'#5f822c'),Math.cos(a)*.07,0,Math.sin(a)*.07,false);l.rotation.set(Math.sin(a)*.6,-a,-Math.cos(a)*.6);g.add(l)}for(let i=0;i<3;i++)g.add(mesh(sph(.05,8,6),M('#f0dca0'),Math.cos(i*2)*.13,.42+i*.04,Math.sin(i*2)*.13,false))})}
// Jakobsmuschel mit Rippen
function shellGeo(){return geo('shell',()=>{const a=C('#ffdcb8'),b=C('#ec9c78'),d=C('#c0644a');return gridGeo(10,40,(u,v,k)=>{const an=(v-.5)*2.5,rib=Math.pow(Math.abs(Math.cos(v*PI*8)),.7),r=.27*u*(1+.05*rib*u);k.copy(d).lerp(b,rib).lerp(a,rib*(1-Math.abs(u-.6))*.75);return[Math.sin(an)*r,.13*Math.sin(Math.pow(u,.7)*PI*.93)*(.82+.18*rib)+.015,Math.cos(an)*r-.12]})})}
function mkShell(){return baked('shell',g=>{g.add(mesh(shellGeo(),VC2,0,0,0));for(const s of[-1,1]){const m=mesh(sph(.05,8,6),M('#e79f7c'),s*.05,.03,-.12);m.scale.set(1.2,.6,.8);g.add(m)}})}
function mkStar(){return baked('seastar',g=>{const o=M('#ee8347',{roughness:.9}),d=M('#ffc58a');for(let i=0;i<5;i++){const a=i/5*TAU,p=mesh(cone(.075,.27,10),o,Math.sin(a)*.14,.04,Math.cos(a)*.14);p.rotation.set(PI/2,0,-a,'YXZ');p.rotation.set(PI/2,a,0,'YXZ');p.scale.z=.55;g.add(p);for(let k=1;k<4;k++)g.add(mesh(sph(.013,6,5),d,Math.sin(a)*.07*k,.085-.012*k,Math.cos(a)*.07*k,false))}const c=mesh(sph(.1,12,8),o,0,.04,0);c.scale.y=.5;g.add(c)})}
function mkFish(id){const it=ITEMS[id];return baked('fish'+id,g=>{const k=new THREE.Color(it.c),dk='#'+k.clone().multiplyScalar(.68).getHexString(),lt='#'+k.clone().lerp(new THREE.Color('#fff3dc'),.62).getHexString(),m=M(it.c,{roughness:.5}),dm=M(dk,{roughness:.6}),fin=(w,h,x,y,z,rx,rz)=>{const f=mesh(geo(`fin${w},${h}`,()=>{const q=new THREE.SphereGeometry(1,14,10);q.scale(w,h,.03);return q}),dm,x,y,z);f.rotation.set(rx,0,rz);g.add(f)};
 const b=mesh(sph(.3,24,16),m,0,0,0);b.scale.set(1.5,it.puff?1.2:.78,it.puff?1:.52);g.add(b);const be=mesh(sph(.285,22,14),M(lt,{roughness:.5}),.02,-.05,0);be.scale.set(1.42,it.puff?1.1:.68,it.puff?1:.53);g.add(be);
 fin(.2,.09,-.55,.1,0,0,-.7);fin(.2,.09,-.55,-.1,0,0,.7);fin(.22,.12,-.02,it.puff?.36:.24,0,0,.12);for(const s of[-1,1]){fin(.12,.06,.05,-.08,s*(it.puff?.3:.17),s*.5,.5);const e=mesh(sph(.066,12,10),M('#fff8ea'),.29,.06,s*(it.puff?.19:.105));e.scale.z=.6;g.add(e);const pu=mesh(sph(.04,10,8),M('#2a1a10',{roughness:.2}),.31,.06,s*(it.puff?.225:.14),false);pu.scale.z=.6;g.add(pu);g.add(mesh(sph(.013,6,5),M('#ffffff'),.325,.08,s*(it.puff?.25:.162),false));
  for(let i=0;i<4;i++){const st=mesh(sph(.03,8,6),dm,-.26+i*.11,.1,s*(it.puff?.25:.125),false);st.scale.set(.5,2.1,.4);g.add(st)}const ck=mesh(sph(.032,8,6),M('#f58f7c'),.36,-.03,s*(it.puff?.17:.1),false);ck.scale.z=.4;g.add(ck)}
 if(it.puff)for(let i=0;i<22;i++){const a=i*2.4,t=.4+i/22*2.2,sp=mesh(cone(.02,.08,6),dm,Math.sin(t)*Math.cos(a)*.44,Math.cos(t)*.36,Math.sin(t)*Math.sin(a)*.3);sp.lookAt(sp.position.clone().multiplyScalar(2));sp.rotateX(PI/2);g.add(sp)}
 g.children.forEach(c=>{c.position.multiplyScalar(it.s);c.scale.multiplyScalar(it.s)})})}
function mkBfly(id){const it=ITEMS[id],g=new THREE.Group(),wt=geo('wingT'+id,()=>canvasTex(128,128,(x,s)=>{const q=x.createRadialGradient(6,70,6,20,64,120);const k=new THREE.Color(it.c);q.addColorStop(0,'#'+k.clone().lerp(new THREE.Color('#fff4d0'),.55).getHexString());q.addColorStop(.6,it.c);q.addColorStop(1,'#'+k.clone().multiplyScalar(.7).getHexString());x.fillStyle=q;x.fillRect(0,0,s,s);x.strokeStyle='rgba(70,35,15,.45)';x.lineWidth=2.5;for(let i=0;i<7;i++){x.beginPath();x.moveTo(0,72);x.quadraticCurveTo(50,60+(i-3)*12,128,64+(i-3)*30);x.stroke()}x.fillStyle=it.c2;for(const [a,b,r] of[[88,30,11],[70,98,9],[104,52,6]]){x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}x.fillStyle='#fff6e0';for(const [a,b,r] of[[91,27,4],[72,95,3]]){x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}}));
 const wm=MC['wing'+id]||(MC['wing'+id]=new THREE.MeshStandardMaterial({map:wt,side:THREE.DoubleSide,roughness:.6,emissive:C(it.c),emissiveIntensity:.12}));
 const wg=geo('wing',()=>{const s=new THREE.Shape();s.moveTo(0,.04);s.bezierCurveTo(.1,.36,.4,.36,.36,.08);s.bezierCurveTo(.34,.0,.24,-.01,.22,-.02);s.bezierCurveTo(.36,-.08,.26,-.34,.12,-.25);s.bezierCurveTo(.05,-.2,.02,-.1,0,-.04);const q=new THREE.ShapeGeometry(s,12),p=q.attributes.position,u=q.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/.4,(p.getY(i)+.34)/.7);return q});
 const wings=[];for(const s of[-1,1]){const p=new THREE.Group(),w=new THREE.Mesh(wg,wm);w.rotation.x=-PI/2;w.scale.x=s;p.add(w);g.add(p);wings.push(p)}
 const bd=mesh(sph(.03,8,6),M('#5a3420'),0,0,0,false);bd.scale.z=4;g.add(bd);for(const s of[-1,1]){const a=mesh(cyl(.005,.005,.14,4),M('#5a3420'),s*.035,.02,-.16,false);a.rotation.set(-PI/2+.3,0,-s*.4);g.add(a)}g.userData={wings};return g}
function mkFruitRaw(k){const g=new THREE.Group();const hi=k==='apple'?'#ff7a45':'#fff3a0',lo=k==='apple'?'#d9201c':'#e6bd2c',f=mesh(geo('frg'+k,()=>{const a=C(lo),b=C(hi);return gridGeo(14,22,(u,v,c)=>{const t=u*PI,an=v*TAU,pear=k==='pear',r=.165*Math.sin(t)*(pear?(1+.28*Math.cos(t+PI)):1),y=(pear?.23:.155)*Math.cos(t)-(pear?0:.045*Math.exp(-Math.pow(Math.sin(t)*3,2))*Math.sign(Math.cos(t)));c.copy(a).lerp(b,Math.pow(clamp(.5+.5*Math.sin(an*2+1)*Math.sin(t)+Math.cos(t)*.25,0,1),2)*.75);return[Math.cos(an)*r,y,Math.sin(an)*r]})}),MC.fruit||(MC.fruit=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42})),0,.16,0);g.add(f);
 const st=mesh(cyl(.012,.018,.12,6),M('#7a4a26'),.01,k==='pear'?.42:.32,0);st.rotation.z=-.2;g.add(st);const l=mesh(sph(.08,10,8),M('#86a336'),.09,k==='pear'?.43:.34,0);l.scale.set(1.3,.2,.65);l.rotation.z=.35;g.add(l);return g}
const mkFruit=k=>baked('fruit'+k,g=>g.add(mkFruitRaw(k)));
function mkLog(){return baked('log',g=>{[[0,.14,-.15],[0,.14,.15],[0,.38,0]].forEach(([x,y,z],i)=>{const l=mesh(cyl(.15,.15,.66,14),barkM,x+i*.03,y,z);l.rotation.z=PI/2;g.add(l);for(const s of[-1,1])[[.135,'#e9bd84'],[.095,'#cf9459'],[.055,'#f0cd98']].forEach(([r,c],k)=>{const e=mesh(cyl(r,r,.01,14),M(c),x+i*.03+s*(.331+k*.004),y,z,false);e.rotation.z=PI/2;g.add(e)})});for(const x of[-.18,.18]){const r=mesh(tor(.3,.022,TAU,6,24),M('#e8d3a4'),x,.24,0,false);r.rotation.y=PI/2;r.scale.set(1,.93,1);g.add(r)}moss(g,.1,.51,0,.14)})}
function mkStone(){return baked('stone',g=>{[[0,.15,0,.36,.3],[.26,.09,.12,.2,.2],[-.24,.08,.14,.18,.17]].forEach(([x,y,z,s,h],i)=>{const m=mesh(rockGeo(),ROCKM,x,y,z);m.scale.set(s,h,s*.95);m.rotation.y=i*2;g.add(m)});moss(g,-.03,.34,0,.13)})}
function mkTool(k){const o=new THREE.Group();o.add(baked('tool'+k,g=>{const wd=M(WOOD),wrap=M('#e8d3a4'),band=(y,r)=>{for(let i=0;i<4;i++){const t=mesh(tor(r,.011,TAU,6,14),wrap,0,y+i*.022,0,false);t.rotation.x=PI/2;g.add(t)}};
 if(k==='axe'){g.add(mesh(cyl(.028,.036,.72,10),wd,0,.35,0));band(.08,.035);const s=new THREE.Shape();s.moveTo(-.06,.07);s.lineTo(.08,.07);s.quadraticCurveTo(.2,.1,.26,.17);s.quadraticCurveTo(.31,0,.26,-.17);s.quadraticCurveTo(.2,-.1,.08,-.06);s.lineTo(-.06,-.06);s.lineTo(-.06,.07);const q=geo('axeh',()=>{const e=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});e.translate(0,0,-.015);return e});g.add(mesh(q,M('#cdb9a4',{metalness:.25,roughness:.4}),0,.62,0));g.add(mesh(rbox(.1,.15,.075,.02),M('#c9572f'),0,.62,0))}
 if(k==='rod'){g.add(mesh(cyl(.012,.026,1.3,8),wd,0,.65,0));band(.02,.03);band(.5,.024);band(.95,.02);const r=mesh(cyl(.06,.06,.05,14),M('#c9572f'),0,.25,.055);r.rotation.x=PI/2;g.add(r);g.add(mesh(sph(.02,8,6),M('#fff0d0'),.04,.25,.09));const t=mesh(tor(.02,.006,TAU,6,12),M('#f6c94a'),0,1.31,0,false);g.add(t)}
 if(k==='net'){g.add(mesh(cyl(.02,.026,.9,8),wd,0,.45,0));band(.05,.028);const r=mesh(tor(.19,.02,TAU,8,24),M('#c9572f'),0,1.08,0);g.add(r);const n=mesh(geo('netc',()=>{const c=new THREE.SphereGeometry(.185,18,10,0,TAU,0,PI/2);c.scale(1,1.7,1);c.rotateX(-PI/2);return c}),MC.net||(MC.net=new THREE.MeshStandardMaterial({color:C('#fff4dc'),transparent:true,opacity:.95,alphaTest:.3,side:THREE.DoubleSide,roughness:.9,map:canvasTex(64,64,x=>{x.clearRect(0,0,64,64);x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(0,0,64,64);x.beginPath();x.moveTo(0,0);x.lineTo(64,64);x.moveTo(64,0);x.lineTo(0,64);x.stroke()},[7,5])})),0,1.08,0);g.add(n)}}));return o}

// ---------- Möbel: Holz, Creme, Terrakotta, Blüten und Laternenlicht ----------
const CREAM='#fff0d4',TERRA='#d5592f',IRON='#5a4334',BLUSH='#f3a08c',LEAF='#86a336';
function legs4(g,w,d,h,m,r=.03){for(const x of[-1,1])for(const z of[-1,1])g.add(mesh(cyl(r*1.25,r*.85,h,10),m,x*w,h/2,z*d))}
const live=o=>{o.userData.live=1;return o};
function glowAt(g,y,s=2,c='#ffc266',x=0,z=0){const p=glow(c,s);p.position.set(x,y,z);g.add(p);nightGlows.push(p);return p}
// kleine Laterne wie am Steg im Logo
function lampAt(g,x,y,z,s=1,gl=true){const f=new THREE.Group();f.position.set(x,y,z);f.scale.setScalar(s);const m=M(IRON);f.add(mesh(cyl(.13,.15,.05,12),m,0,.025,0));f.add(mesh(cyl(.095,.095,.24,12),lampMat,0,.17,0,false));for(let i=0;i<4;i++){const a=i/4*TAU+.78;f.add(mesh(cyl(.013,.013,.25,5),m,Math.cos(a)*.11,.17,Math.sin(a)*.11))}f.add(mesh(cyl(.05,.16,.1,12),m,0,.34,0));f.add(mesh(sph(.03,8,6),m,0,.4,0));const h=mesh(tor(.065,.012,PI,6,14),m,0,.41,0);f.add(h);g.add(f);if(gl)glowAt(g,y+.17*s,1.5*s,'#ffc266',x,z);return f}
function blooms(g,x,y,z,w,n,c){for(let i=0;i<n;i++){const px=x+(n>1?(i/(n-1)-.5)*w:0),l=mesh(sph(.075,10,8),LEAFV2,px,y,z);l.scale.set(1.2,.85,1);g.add(l);const h=flowerHead(c?c:FLC[[3,2,0,5][i%4]],.62);h.position.set(px+.02,y+.06,z+.04);h.rotation.x=.6;g.add(h)}}
const FB={
 bed(g){const w=M(WOOD),d=M(DWOOD);g.add(mesh(rbox(1,.2,1.9,.06),w,0,.24,0));for(const x of[-.44,.44]){g.add(mesh(cyl(.06,.07,1.12,12),d,x,.56,-.9));g.add(mesh(sph(.085,12,10),d,x,1.15,-.9));g.add(mesh(cyl(.06,.07,.62,12),d,x,.31,.9));g.add(mesh(sph(.08,12,10),d,x,.65,.9))}
  for(let i=0;i<4;i++)g.add(mesh(rbox(.2,.62-Math.abs(i-1.5)*.08,.06,.03),w,-.315+i*.21,.7,-.9));g.add(mesh(rbox(.8,.26,.06,.03),w,0,.42,.9));g.add(mesh(rbox(.9,.18,1.72,.08),M(CREAM),0,.42,0));g.add(mesh(rbox(.95,.15,1.15,.07),new THREE.MeshStandardMaterial({map:patTex('dots',TERRA,'#ffd9a8'),roughness:.95}),0,.49,.32));g.add(mesh(rbox(.96,.17,.2,.08),M(BLUSH),0,.5,-.24));const p=mesh(rbox(.64,.17,.34,.08),M('#fffaf0'),0,.58,-.62);p.rotation.x=.2;g.add(p)},
 table(g){const w=M(WOOD),d=M(DWOOD);g.add(mesh(cyl(.47,.44,.07,32),w,0,.72,0));g.add(mesh(tor(.455,.022,TAU,8,36),d,0,.72,0).rotateX(PI/2));g.add(mesh(cyl(.06,.09,.66,12),d,0,.37,0));for(let i=0;i<3;i++){const a=i/3*TAU,f=mesh(rbox(.34,.07,.09,.03),d,Math.cos(a)*.16,.05,Math.sin(a)*.16);f.rotation.y=-a;g.add(f)}
  g.add(mesh(cyl(.075,.05,.15,14),M(TERRA),.14,.83,.05));blooms(g,.14,.94,.05,.12,3);g.add(mesh(cyl(.05,.04,.07,14),M(CREAM),-.16,.79,.1));g.add(mesh(cyl(.09,.08,.014,16),M(BLUSH),-.16,.76,.1))},
 chair(g){const w=M(WOOD),d=M(DWOOD);g.add(mesh(rbox(.5,.08,.5,.035),w,0,.45,0));legs4(g,.19,.19,.45,d,.035);for(const s of[-1,1])g.add(mesh(cyl(.03,.036,.62,10),d,s*.2,.74,-.21));for(let i=0;i<3;i++)g.add(mesh(rbox(.4,.1,.045,.02),w,0,.64+i*.16,-.21));const c=mesh(cyl(.2,.21,.075,22),M(TERRA),0,.52,.01);g.add(c);g.add(mesh(sph(.025,8,6),M(CREAM),0,.56,.01))},
 sofa(g){const w=M(WOOD),c=M('#8cc7a8'),c2=M('#a9dabd');g.add(mesh(rbox(1.86,.14,.84,.05),w,0,.2,0));legs4(g,.82,.32,.16,M(DWOOD),.05);g.add(mesh(rbox(1.8,.66,.24,.12),c,0,.62,-.32));for(const s of[-1,1]){g.add(mesh(rbox(.22,.42,.82,.1),c,s*.83,.45,0));const e=mesh(cyl(.115,.115,.03,16),w,s*.83,.62,.41);e.rotation.x=PI/2;g.add(e);g.add(mesh(rbox(.72,.2,.62,.09),c2,s*.37,.38,.06));g.add(mesh(sph(.022,8,6),M(CREAM),s*.37,.68,-.19))}
  const p=mesh(rbox(.34,.34,.13,.06),M('#ffc56e'),.5,.64,-.1);p.rotation.set(-.25,-.2,.15);g.add(p);const q=mesh(rbox(.32,.32,.12,.06),M(BLUSH),-.52,.63,-.1);q.rotation.set(-.25,.25,-.12);g.add(q)},
 lamp(g){const d=M(DWOOD);g.add(mesh(cyl(.19,.22,.06,20),d,0,.03,0));g.add(mesh(cyl(.026,.036,1.3,10),d,0,.68,0));g.add(mesh(sph(.05,10,8),M(WOOD),0,.5,0));g.add(mesh(cyl(.17,.33,.36,24,true),MC.shade||(MC.shade=(()=>{const m=lampMat;return m})()),0,1.38,0,false));for(const [y,r] of[[1.2,.33],[1.56,.17]]){const t=mesh(tor(r,.016,TAU,6,28),M(TERRA),0,y,0);t.rotation.x=PI/2;g.add(t)}for(let i=0;i<12;i++){const a=i/12*TAU;g.add(mesh(sph(.017,6,5),M('#ffd48a'),Math.cos(a)*.33,1.16,Math.sin(a)*.33,false))}glowAt(g,1.34,1.7)},
 plant(g){g.add(mesh(cyl(.21,.15,.34,18),M(TERRA),0,.17,0));g.add(mesh(cyl(.235,.225,.08,18),M('#e37a48'),0,.33,0));g.add(mesh(cyl(.19,.19,.02,16),M('#6a4228'),0,.37,0));for(let i=0;i<9;i++){const l=mesh(frondGeo(),VC2,0,.36,0);l.rotation.set(0,i*2.4,.75-(i%3)*.2,'YXZ');l.scale.setScalar(.33+(i%3)*.06);g.add(l)}},
 shelf(g){const w=M(WOOD),d=M(DWOOD);g.add(mesh(rbox(1.8,1.6,.05,.02),d,0,.82,-.19));for(const s of[-1,1]){g.add(mesh(rbox(.09,1.68,.45,.03),w,s*.86,.84,0));g.add(mesh(sph(.06,10,8),d,s*.86,1.7,.1))}[.08,.58,1.09,1.6].forEach(y=>g.add(mesh(rbox(1.74,.06,.43,.025),w,0,y,0)));const r=mulberry(5);
  [.12,.62,1.13].forEach((y,k)=>{let x=-.78;while(x<(k===1?.3:.68)){const bw=.07+r()*.06,bh=.28+r()*.12,b=mesh(rbox(bw,bh,.26,.015),M(pick([TERRA,'#7fae9a','#f0b34a','#86a336','#c9777a',CREAM],r)),x+bw/2,y+bh/2,.02);if(r()<.12)b.rotation.z=-.12;g.add(b);x+=bw+.012;if(r()<.12)x+=.12}});g.add(mesh(cyl(.09,.065,.13,14),M(TERRA),.55,.69,.03));blooms(g,.55,.79,.03,.14,3);const s=mesh(shellGeo(),VC2,.2,1.66,.02);s.rotation.x=-.9;s.scale.setScalar(.8);g.add(s);lampAt(g,-.5,1.63,.02,.7,false)},
 rug(g){[['#c9683f',.98,.02],[CREAM,.86,.026],['#e9a06f',.78,.03],[CREAM,.5,.034],['#8fae5a',.43,.038]].forEach(([c,r,h])=>g.add(mesh(cyl(r,r,h,48),M(c,{roughness:1}),0,h/2,0,false)));for(let i=0;i<12;i++){const a=i/12*TAU,h=flowerHead(i%2?'#f58fa8':'#fff6e6',.75);h.position.set(Math.cos(a)*.64,.03,Math.sin(a)*.64);h.scale.y=.25;g.add(h)}const h=flowerHead('#f4705c',1.5);h.position.y=.036;h.scale.y=.25;g.add(h);for(let i=0;i<40;i++){const a=i/40*TAU,f=mesh(rbox(.07,.012,.025,.005),M(CREAM),Math.cos(a)*1.0,.008,Math.sin(a)*1.0,false);f.rotation.y=-a;g.add(f)}},
 radio(g){const w=M(WOOD),d=M(DWOOD);g.add(mesh(rbox(.62,.07,.44,.03),w,0,.42,0));legs4(g,.24,.15,.4,d,.028);g.add(mesh(rbox(.54,.36,.24,.1),d,0,.64,0));g.add(mesh(rbox(.47,.29,.02,.05),M(CREAM),0,.64,.12));const sp=mesh(cyl(.105,.105,.02,24),M(TERRA),-.1,.64,.135);sp.rotation.x=PI/2;g.add(sp);for(let i=0;i<4;i++)g.add(mesh(rbox(.17,.012,.012,.004),M('#8a3a1e'),-.1,.58+i*.04,.15,false));g.add(mesh(rbox(.15,.07,.02,.02),lampMat,.13,.7,.135,false));for(const x of[.09,.17]){const k=mesh(cyl(.026,.026,.03,12),M('#f0b34a'),x,.58,.14);k.rotation.x=PI/2;g.add(k)}const a=mesh(cyl(.007,.007,.42,5),M('#e8d3a4'),.2,.98,-.05);a.rotation.z=-.3;g.add(a)},
 aquarium(g){const w=M(WOOD);g.add(mesh(rbox(1.66,.44,.64,.05),w,0,.25,0));for(const s of[-1,1]){g.add(mesh(rbox(.62,.3,.03,.02),M('#d79356'),s*.37,.25,.32));g.add(mesh(sph(.03,8,6),M('#f0b34a'),s*.12,.25,.35))}g.add(mesh(rbox(1.56,.07,.58,.03),M(DWOOD),0,.5,0));g.add(mesh(rbox(1.56,.07,.58,.03),M(DWOOD),0,1.24,0));
  g.add(mesh(rbox(1.42,.6,.44,.03),new THREE.MeshStandardMaterial({color:C('#5fd0c0'),transparent:true,opacity:.42,roughness:.1,emissive:C('#2fa39a'),emissiveIntensity:.25}),0,.86,0,false));g.add(mesh(rbox(1.42,.08,.46,.03),M('#f3d49a'),0,.57,0));
  for(const x of[-.55,.38]){const r=mesh(rockGeo(),ROCKM,x,.62,-.05);r.scale.setScalar(.15);g.add(r)}const s=mkStar();s.position.set(.1,.6,.12);s.scale.setScalar(.45);g.add(s);[['#ff8a4a',-.28,.88],['#ffd05a',.22,1.0],['#f58fa8',.48,.8]].forEach(([c,x,y])=>{const f=mesh(sph(.065,12,10),M(c),x,y,.02,false);f.scale.set(1.5,1,.6);g.add(f);const t=mesh(cone(.05,.08,6),M(c),x-.12,y,.02,false);t.rotation.z=-PI/2;t.scale.z=.4;g.add(t);g.add(mesh(sph(.012,6,5),M('#2a1a10'),x+.05,y+.015,.06,false))});for(let i=0;i<4;i++){const p=mesh(cone(.035,.34,6),M(LEAF),-.62+i*.07,.76,-.1+i%2*.12,false);p.rotation.z=(i-1.5)*.12;g.add(p)}},
 dresser(g){const w=M(WOOD),d=M(DWOOD);g.add(mesh(rbox(.9,.74,.5,.05),w,0,.45,0));g.add(mesh(rbox(.98,.07,.57,.03),d,0,.84,0));legs4(g,.38,.18,.12,d,.045);[.24,.46,.68].forEach(y=>{g.add(mesh(rbox(.78,.18,.035,.02),M('#f3dcb4'),0,y,.25));g.add(mesh(sph(.032,10,8),M(TERRA),-.16,y,.285));g.add(mesh(sph(.032,10,8),M(TERRA),.16,y,.285))});const mi=mesh(tor(.17,.03,TAU,8,28),d,-.12,1.09,-.08);g.add(mi);const gl=mesh(cyl(.16,.16,.015,24),M('#dff0e6',{roughness:.12}),-.12,1.09,-.085);gl.rotation.x=PI/2;g.add(gl);g.add(mesh(cyl(.06,.045,.1,12),M(TERRA),.27,.92,.05));blooms(g,.27,1.0,.05,.1,2)},
 campfire(g){for(let i=0;i<9;i++){const a=i/9*TAU,s=mesh(rockGeo(),ROCKM,Math.cos(a)*.38,.07,Math.sin(a)*.38);s.scale.set(.2,.17,.18);s.rotation.y=a*3;g.add(s)}for(let i=0;i<4;i++){const a=i/4*TAU,l=mesh(cyl(.05,.06,.5,10),barkM,Math.cos(a)*.13,.18,Math.sin(a)*.13);l.rotation.set(Math.sin(a)*-.75,0,Math.cos(a)*.75);g.add(l)}
  const f1=live(mesh(cone(.2,.55,10),fireMat,0,.4,0,false)),f2=live(mesh(cone(.12,.4,10),fire2Mat,0,.36,0,false));g.add(f1,f2);const s=glow('#ff9a3a',1.3);s.position.y=.45;g.add(s);g.userData.fire=[f1,f2,s]},
 bench(g){const w=M(WOOD),d=M(DWOOD);[-.16,0,.16].forEach(z=>g.add(mesh(rbox(1.8,.07,.14,.03),w,0,.46,z)));[.64,.83].forEach((y,i)=>{const b=mesh(rbox(1.8-i*.1,.14,.055,.025),w,0,y,-.24-i*.03);b.rotation.x=-.12;g.add(b)});for(const s of[-1,1]){g.add(mesh(cyl(.05,.06,.46,12),d,s*.76,.23,.16));g.add(mesh(cyl(.045,.06,.98,12),d,s*.76,.48,-.22));g.add(mesh(rbox(.09,.06,.5,.025),d,s*.76,.66,-.02));g.add(mesh(cyl(.035,.04,.22,10),d,s*.76,.56,.17))}blooms(g,.62,.93,-.25,.2,3)},
 lantern(g){const d=M(DWOOD);g.add(mesh(cyl(.075,.1,1.95,12),d,0,.97,0));g.add(mesh(sph(.09,12,10),d,0,1.97,0));const a=mesh(rbox(.5,.07,.07,.025),d,.2,1.78,0);g.add(a);const b=mesh(cyl(.02,.02,.32,6),d,.14,1.64,0);b.rotation.z=-.85;g.add(b);lampAt(g,.38,1.26,0,1.05);for(let i=0;i<5;i++){const t=mesh(tor(.09,.012,TAU,6,14),M('#e8d3a4'),0,1.02+i*.024,0,false);t.rotation.x=PI/2;g.add(t)}for(let i=0;i<4;i++){const c=mesh(rockGeo(),ROCKM,Math.cos(i*1.6)*.14,.05,Math.sin(i*1.6)*.14);c.scale.setScalar(.14);g.add(c)}blooms(g,-.02,.14,.17,.22,3)},
 fence(g){const w=M(WOOD),d=M(DWOOD);for(let i=0;i<4;i++){const h=.74+(i%2)*.07,x=-.375+i*.25,p=mesh(rbox(.17,h,.055,.025),w,x,h/2,.03);g.add(p);const t=mesh(cyl(.085,.085,.055,16),w,x,h,.03);t.rotation.x=PI/2;g.add(t)}[.27,.56].forEach(y=>g.add(mesh(rbox(1.02,.085,.05,.02),d,0,y,-.02)));blooms(g,.18,.1,.13,.34,3)},
 flowerbed(g){const w=M(WOOD),d=M(DWOOD);for(const s of[-1,1]){g.add(mesh(rbox(.96,.24,.08,.03),w,0,.13,s*.44));g.add(mesh(rbox(.08,.24,.96,.03),w,s*.44,.13,0));for(const q of[-1,1])g.add(mesh(cyl(.055,.06,.34,10),d,s*.45,.17,q*.45))}g.add(mesh(rbox(.84,.05,.84,.02),M('#6a4228'),0,.2,0));for(let i=0;i<7;i++){const f=i%3===2?mkTulip(FLC[i%6]):mkFlower(FLC[i%6]);const a=i*.9;f.position.set(i?Math.cos(a)*.26:0,.2,i?Math.sin(a)*.26:0);f.scale.setScalar(.85);f.rotation.y=i;g.add(f)}for(let i=0;i<6;i++){const m=mesh(sph(.13,10,8),LEAFV2,Math.cos(i)*.3,.27,Math.sin(i)*.3);m.scale.y=.6;g.add(m)}},
 fountain(g){for(let k=0;k<2;k++)for(let i=0;i<16;i++){const a=(i+k*.5)/16*TAU,s=mesh(rockGeo(),ROCKM,Math.cos(a)*.88,.12+k*.2,Math.sin(a)*.88);s.scale.set(.25,.2,.2);s.rotation.y=-a+PI/2;g.add(s)}const wt=MC.fw||(MC.fw=new THREE.MeshStandardMaterial({color:C('#5fd0c0'),roughness:.12,emissive:C('#2fa39a'),emissiveIntensity:.25}));g.add(mesh(cyl(.84,.84,.05,36),wt,0,.35,0,false));const s=M('#e5c79c');g.add(mesh(cyl(.13,.2,.85,14),s,0,.7,0));g.add(mesh(cyl(.42,.15,.2,24),s,0,1.15,0));g.add(mesh(cyl(.35,.35,.03,24),wt,0,1.24,0,false));g.add(mesh(cyl(.05,.08,.18,12),s,0,1.32,0));for(let i=0;i<4;i++){const a=i*1.57+.5;blooms(g,Math.cos(a)*.98,.09,Math.sin(a)*.98,.18,2)}for(let i=0;i<3;i++){const l=mesh(cyl(.11,.11,.015,14),M(LEAF),Math.cos(i*2.1)*.55,.385,Math.sin(i*2.1)*.55,false);g.add(l)}const h=flowerHead('#f58fa8',.8);h.position.set(.5,.4,.1);g.add(h);g.userData.fount=1},
 parasol(g){g.add(mesh(cyl(.2,.24,.09,18),M('#e5c79c'),0,.045,0));g.add(mesh(cyl(.032,.038,2.2,10),M(WOOD),0,1.1,0));g.add(mesh(cone(1.12,.5,16),new THREE.MeshStandardMaterial({map:patTex('awning',TERRA,CREAM),roughness:.85,side:THREE.DoubleSide}),0,2.12,0));for(let i=0;i<16;i++){const a=i/16*TAU,s=mesh(sph(.11,10,8),M(i%2?CREAM:TERRA),Math.cos(a)*1.06,1.87,Math.sin(a)*1.06);s.scale.set(1.3,.8,.35);s.rotation.y=-a+PI/2;g.add(s)}g.add(mesh(sph(.06,10,8),M(DWOOD),0,2.4,0))},
 gnome(g){const sk=M('#f8cba4');g.add(mesh(cone(.23,.46,18),M('#6f9a5a'),0,.24,0));g.add(mesh(cyl(.17,.18,.05,18),M(DWOOD),0,.2,0));for(const s of[-1,1]){const b=mesh(sph(.075,10,8),M(DWOOD),s*.09,.05,.1);b.scale.set(1,.7,1.4);g.add(b);g.add(mesh(sph(.055,10,8),sk,s*.17,.3,.1));g.add(mesh(sph(.018,8,6),M('#2a1a10'),s*.048,.56,.115,false));g.add(mesh(sph(.028,8,6),M(BLUSH),s*.075,.51,.1,false))}g.add(mesh(sph(.135,16,12),sk,0,.53,0));const b=mesh(cone(.12,.27,14),M('#fff6e6'),0,.39,.08);b.rotation.x=PI-.12;g.add(b);const h=mesh(cone(.16,.44,16),M(TERRA),0,.83,-.01);h.rotation.x=-.12;g.add(h);g.add(mesh(sph(.036,10,8),M('#ef9a80'),0,.51,.14));lampAt(g,.24,.1,.17,.5,false)},
 mailbox(g){g.add(mesh(cyl(.05,.065,.95,12),M(DWOOD),0,.47,0));g.add(mesh(rbox(.34,.24,.5,.05),M(TERRA),0,1.0,0));const t=mesh(geo('mbt',()=>new THREE.CylinderGeometry(.17,.17,.5,18,1,false,-PI/2,PI)),M(TERRA),0,1.11,0);t.rotation.set(PI/2,0,PI/2);t.rotation.set(-PI/2,PI/2,0,'YXZ');t.rotation.set(-PI/2,0,0);g.add(t);const f=mesh(cyl(.13,.13,.02,20),M(CREAM),0,1.07,.25);f.rotation.x=PI/2;g.add(f);g.add(mesh(sph(.022,8,6),M('#f0b34a'),0,1.12,.27));g.add(mesh(rbox(.03,.24,.05,.012),M(DWOOD),.19,1.16,.05));g.add(mesh(rbox(.03,.09,.13,.012),M('#f0b34a'),.19,1.26,.09));blooms(g,0,.07,.1,.24,3)},
 starlamp(g){const d=M(DWOOD);g.add(mesh(cyl(.06,.09,1.5,12),d,0,.75,0));g.add(mesh(cyl(.16,.2,.1,14),d,0,.05,0));const st=live(mesh(geo('star',()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.14:.31,a=-PI/2+i*PI/5;i?s.lineTo(Math.cos(a)*r,-Math.sin(a)*r):s.moveTo(Math.cos(a)*r,-Math.sin(a)*r)}const e=new THREE.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:3});e.translate(0,0,-.035);return e}),MC.starM||(MC.starM=new THREE.MeshStandardMaterial({color:C('#ffd97a'),emissive:C('#ffb63a'),emissiveIntensity:.7,roughness:.4})),0,1.8,0));g.add(st);glowAt(g,1.8,2.4,'#ffd97a');blooms(g,0,.14,.18,.2,3);g.userData.spin=st}
};
function mkFurn(id){const g=new THREE.Group();FB[id](g);return bake(g)}

// ---------- Gebäude ----------
const plasterTex=canvasTex(512,512,(x,s)=>{x.fillStyle='#eeeeee';x.fillRect(0,0,s,s);const r=mulberry(14);for(let i=0;i<330;i++){const a=r()*s,b=r()*s,q=22+r()*46,an=r()*TAU,l=.5+r()*.9;wrapDraw(x,s,()=>{for(const [o,c] of[[0,'rgba(150,118,88,.13)'],[-3,'rgba(255,255,255,.42)']]){x.strokeStyle=c;x.lineWidth=7;x.lineCap='round';x.beginPath();x.arc(a,b+o,q,an,an+l);x.stroke()}})}for(let i=0;i<2600;i++){x.fillStyle=r()<.5?'rgba(130,98,70,.17)':'rgba(255,255,255,.5)';x.fillRect(r()*s,r()*s,1+r()*2,1+r()*2)}},[.55,.55],.6);
const plaster=c=>MC['pl'+c]||(MC['pl'+c]=new THREE.MeshStandardMaterial({color:C(c),map:plasterTex,roughness:.95}));
const shades=(c,n=4)=>Array.from({length:n},(_,i)=>{const k=new THREE.Color(c);k.lerp(new THREE.Color(i%2?'#ffb27a':'#7a2a14'),[.0,.14,.13,.27][i%4]);return '#'+k.getHexString()});
// Dachseite mit einzelnen, gewölbten Ziegeln; Ursprung am First, fällt nach +x
function tileSlope(L,D,c){const g=new THREE.Group(),sh=shades(c),r=mulberry(7),nz=Math.round(D/.34),nx=Math.round(L/.36),dz=D/nz,dx=L/nx;g.add(mesh(rbox(L,.1,D,.03),T(sh[2],'clay'),L/2,-.06,0));
 for(let i=nx-1;i>=0;i--)for(let j=0;j<nz;j++){const t=mesh(cyl(.135,.185,dx*1.32,10),T(sh[Math.floor(r()*4)],'clay'),(i+.5)*dx+.03,.0+r()*.015,(j+.5)*dz-D/2);t.rotation.z=PI/2+.09;g.add(t)}return g}
function stoneArch(g,w,h,z,c='#d8b58c'){const cs=[c,'#c69c72','#e6c9a2'],n=9,R=w/2+.1;for(let i=0;i<=n;i++){const a=i/n*PI,s=mesh(rbox(.2,.2,.16,.05),T(cs[i%3],'clay'),Math.cos(a)*R,h-w/2+Math.sin(a)*R,z);s.rotation.z=a;g.add(s)}for(const s of[-1,1])for(let k=0;k*.26<h-w/2-.1;k++)g.add(mesh(rbox(.2,.25,.17,.05),T(cs[(k+1)%3],'clay'),s*R,h-w/2-.24-k*.26,z))}
function archShape(w,h){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-w/2);s.absarc(0,h-w/2,w/2,0,PI,false);s.lineTo(-w/2,0);return s}
function archDoor(g,w,h,y,z){const q=new THREE.Group();q.position.set(0,y,z);g.add(q);q.add(mesh(geo(`adoor${w},${h}`,()=>{const e=new THREE.ExtrudeGeometry(archShape(w,h),{depth:.06,bevelEnabled:false,curveSegments:14});return e}),M(WOOD),0,0,0));for(let i=1;i<5;i++){const x=-w/2+i*w/5,hh=h-w/2+Math.sqrt(Math.max(0,w*w/4-x*x))-.03;q.add(mesh(rbox(.02,hh,.02,.006),M('#70401f'),x,hh/2,.065,false))}for(const yy of[.28,h-w/2])q.add(mesh(rbox(w*.62,.06,.03,.012),M(IRON),-w*.17,yy,.075));q.add(mesh(sph(.045,10,8),M('#e0a040'),w*.32,h*.44,.1));stoneArch(q,w,h,.03)}
function woodWin(g,x,y,z,ry=0,box=true){const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry;g.add(q);const d=M(DWOOD),w=M(WOOD);q.add(mesh(rbox(.52,.6,.05,.02),winMat,0,0,.0,false));for(const s of[-1,1])q.add(mesh(rbox(.085,.66,.11,.03),w,s*.28,0,.03));const t=mesh(rbox(.74,.12,.13,.045),d,0,.35,.03);q.add(t);q.add(mesh(rbox(.72,.09,.15,.03),d,0,-.34,.04));q.add(mesh(rbox(.045,.6,.05,.012),w,0,0,.04,false));q.add(mesh(rbox(.52,.045,.05,.012),w,0,.03,.04,false));if(box){q.add(mesh(rbox(.74,.18,.2,.05),w,0,-.45,.14));blooms(q,0,-.33,.15,.56,4)}}
function mkHouse(wall,roof,sign){const g=new THREE.Group(),W=3.1,H=1.85,D=3,GH=1.4,b=.24;
 g.add(mesh(rbox(W+.3,b+.1,D+.3,.08),T('#c69c72','clay'),0,b/2,0));for(let i=0;i<15;i++){const s=mesh(rockGeo(),ROCKM,-W/2-.08+i*(W+.16)/14,.12,D/2+.12);if(Math.abs(s.position.x)<.5)continue;s.scale.set(.24,.22,.18);s.rotation.y=i;g.add(s);for(const q of[-1,1]){const t=mesh(rockGeo(),ROCKM,q*(W/2+.12),.12,-D/2+i*D/14);t.scale.set(.18,.22,.24);t.rotation.y=i;g.add(t)}}
 g.add(mesh(geo('hbody',()=>{const s=new THREE.Shape();s.moveTo(-W/2,0);s.lineTo(W/2,0);s.lineTo(W/2,H);s.lineTo(0,H+GH);s.lineTo(-W/2,H);s.lineTo(-W/2,0);const e=new THREE.ExtrudeGeometry(s,{depth:D-.12,bevelEnabled:true,bevelSize:.05,bevelThickness:.06,bevelSegments:3});e.translate(0,0,-(D-.12)/2);return e}),plaster(wall),0,b,0));
 const ang=Math.atan2(GH,W/2),L=Math.hypot(GH,W/2)+.36,RD=D+.75,ry=b+H+GH+.12;for(const s of[-1,1]){const q=tileSlope(L,RD,roof);q.position.set(0,ry,0);q.rotation.set(0,s<0?PI:0,-ang);g.add(q);for(const z of[-1,1]){const f=mesh(rbox(L+.05,.17,.1,.04),M(WOOD),0,0,0);f.position.set(s*Math.cos(ang)*L/2,ry-.17-Math.sin(ang)*L/2,z*(RD/2-.02));f.rotation.z=-s*ang;g.add(f)}}
 const sh=shades(roof);for(let i=0;i<10;i++){const t=mesh(cyl(.17,.2,RD/9.2,12),T(sh[i%4],'clay'),0,ry+.03,-RD/2+(i+.5)*RD/10);t.rotation.x=PI/2-.05;g.add(t)}
 for(let k=0;k<6;k++)for(let i=0;i<4;i++){const a=i/4*TAU+(k%2)*.4,s=mesh(rockGeo(),ROCKM,-.85+Math.cos(a)*.15,b+H+.75+k*.2,-.5+Math.sin(a)*.15);s.scale.set(.26,.19,.26);s.rotation.y=k+i;g.add(s)}g.add(mesh(rbox(.62,.13,.62,.05),T('#b38762','clay'),-.85,b+H+1.95,-.5));g.userData.smoke=[-.85,b+H+2.05,-.5];
 archDoor(g,.86,1.42,b-.02,D/2+.03);for(const s of[-1,1]){woodWin(g,s*1.03,1.28,D/2+.02);woodWin(g,s*(W/2+.02),1.3,.1,s*PI/2);woodWin(g,s*.78,1.3,-D/2-.02,PI)}
 if(!sign){const r=mesh(tor(.17,.05,TAU,8,22),M('#d8b58c'),0,2.62,D/2+.05);g.add(r);const w=mesh(cyl(.16,.16,.04,20),winMat,0,2.62,D/2+.03,false);w.rotation.x=PI/2;g.add(w)}
 [[-1.3,.55,.38],[1.32,1.5,.3],[-1.2,2.0,.26]].forEach(([x,y,s],i)=>{for(let k=0;k<2;k++){const m=mesh(rbox(.2,.11,.05,.03),T(k?'#d8b58c':'#e3c193','clay'),x+(k-.5)*s*.6,y+k*.09,D/2+.02);g.add(m)}});
 lampAt(g,-.78,b+.02,D/2+.42,1.05);const st=T('#e2c79c','clay');[[.0,2.0,.36],[.12,2.58,.31],[-.08,3.1,.33]].forEach(([x,z,r],i)=>{const m=mesh(cyl(r,r*1.06,.09,11),st,x,.03,z);m.scale.z=.78;m.rotation.y=i;g.add(m)});
 [[-1.62,1.75,'#f58fa8',0],[1.55,1.85,'#f58fa8',1],[1.95,.6,'#f4705c',2],[-1.98,.3,'#fff6e6',1],[-1.1,-1.85,'#ffb347',0],[1.2,-1.9,'#fff6e6',2]].forEach(([x,z,c,i])=>{const q=mkBush(i,c);q.position.set(x,0,z);q.scale.setScalar(.95);g.add(q)});
 return bake(g)}
function mkTent(c1,c2,big){const g=new THREE.Group(),s=big?1.35:1,d=M(DWOOD);const t=mesh(cone(1.65*s,2.3*s,10),new THREE.MeshStandardMaterial({map:patTex('awning',c1,c2),roughness:.92}),0,1.15*s+.05,0);t.rotation.y=PI/10;g.add(t);
 for(let i=0;i<10;i++){const a=(i+.5)/10*TAU,p=mesh(cyl(.03,.035,.4,8),d,Math.cos(a)*1.75*s,.12,Math.sin(a)*1.75*s);p.rotation.set(-Math.sin(a)*.4,0,Math.cos(a)*-.4);if(i&&Math.sin(a)<.85)g.add(p);const r=mesh(rockGeo(),ROCKM,Math.cos(a)*1.6*s,.05,Math.sin(a)*1.6*s);r.scale.setScalar(.17);if(i&&Math.sin(a)<.85)g.add(r)}
 const dr=mesh(geo('tdoor',()=>{const sh=new THREE.Shape();sh.moveTo(-.45,0);sh.lineTo(.45,0);sh.lineTo(0,1.25);sh.lineTo(-.45,0);return new THREE.ShapeGeometry(sh)}),M('#6a4228',{side:THREE.DoubleSide}),0,.06,1.58*s,false);dr.rotation.x=-.6;dr.scale.setScalar(s);g.add(dr);
 for(const q of[-1,1]){const f=mesh(rbox(.07,1.42*s,.05,.02),M(CREAM),q*.25*s,.62*s,1.24*s);f.rotation.set(-.6,0,q*.35);g.add(f)}
 g.add(mesh(cyl(.035,.035,.75,8),d,0,2.4*s+.15,0));g.add(mesh(sph(.06,10,8),M('#f0b34a'),0,2.4*s+.55,0));const fl=live(mesh(geo('flag',()=>new THREE.PlaneGeometry(.42,.26)),M(TERRA,{side:THREE.DoubleSide}),.22,2.4*s+.36,0,false));g.add(fl);
 lampAt(g,.74*s,big?.014:0,1.62*s,1.15);const r=mkBush(0,'#f58fa8');r.position.set(-1.35*s,0,1.35*s);r.scale.setScalar(.85);g.add(r);const cr=mesh(rbox(.5,.4,.36,.04),M(WOOD),1.61*s,.2,.785*s);cr.rotation.y=1.117;g.add(cr);
 bake(g);g.userData.flag=fl;return g}
// Holzschild mit cremefarbenen, plastischen Buchstaben
function signTex(t,w=512,h=170,fs=84){return canvasTex(w,h,x=>{x.clearRect(0,0,w,h);x.fillStyle='#7d4522';rrect(x,6,10,w-12,h-16,34);x.fill();x.fillStyle='#b8683a';rrect(x,10,8,w-20,h-28,30);x.fill();x.strokeStyle='rgba(110,55,25,.4)';x.lineWidth=4;for(let i=1;i<5;i++){x.beginPath();x.moveTo(20,i*h/5.4);x.bezierCurveTo(w*.3,i*h/5.4+7,w*.6,i*h/5.4-7,w-20,i*h/5.4+2);x.stroke()}x.fillStyle='#5a3018';for(const a of[30,w-30]){x.beginPath();x.arc(a,h*.45,7,0,TAU);x.fill()}x.font=`800 ${fs}px "Baloo 2",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle='#7d4522';x.lineWidth=18;x.strokeText(t,w/2,h/2+3);x.fillStyle='#e5b987';x.fillText(t,w/2,h/2+4);x.fillStyle='#fff3d8';x.fillText(t,w/2,h/2-1)})}
function woodSign(t,w,h){const g=new THREE.Group();g.add(mesh(rbox(w,h,.09,.05),M(DWOOD),0,0,-.03));g.add(mesh(new THREE.PlaneGeometry(w*1.02,h*1.04),new THREE.MeshStandardMaterial({map:signTex(t),transparent:true,roughness:.8}),0,0,.075,false));return g}
function mkStall(){const g=new THREE.Group(),w=M(WOOD),d=M(DWOOD);for(let i=0;i<9;i++)g.add(mesh(rbox(.33,.13,2.3,.03),i%2?w:woodM('#cf8a50'),-1.36+i*.34,.07,0));
 for(let i=0;i<8;i++)g.add(mesh(rbox(.32,.9,.1,.03),i%2?w:woodM('#cf8a50'),-1.14+i*.325,.56,.93));g.add(mesh(rbox(2.6,.85,.6,.05),d,0,.5,.6));g.add(mesh(rbox(2.85,.1,1,.045),w,0,1.03,.6));
 for(const x of[-1.38,1.38])for(const z of[-.8,1.0])g.add(mesh(cyl(.07,.085,2.6,12),d,x,1.3,z));
 for(let i=0;i<10;i++){const a=mesh(rbox(.335,.07,2.15,.025),M(i%2?CREAM:TERRA),-1.51+i*.335,2.58,.1);a.rotation.x=.2;g.add(a);const s=mesh(cyl(.165,.165,.06,18),M(i%2?CREAM:TERRA),-1.51+i*.335,2.33,1.16);s.rotation.x=PI/2;g.add(s)}
 const sg=woodSign('Kikis Laden',1.9,.6);sg.position.set(0,2.95,1.05);sg.rotation.x=-.12;g.add(sg);blooms(g,-.95,2.76,1.12,.3,3);blooms(g,.95,2.76,1.12,.3,3);
 for(const [x,k] of[[-.95,'apple'],[-.35,'pear']]){g.add(mesh(rbox(.52,.17,.42,.03),d,x,1.15,.62));for(let i=0;i<6;i++){const f=mkFruit(k);f.position.set(x-.15+(i%3)*.15,1.17,.52+Math.floor(i/3)*.18);f.scale.setScalar(.62);g.add(f)}}
 g.add(mesh(cyl(.1,.075,.17,14),M(TERRA),.95,1.16,.7));blooms(g,.95,1.29,.7,.2,3);const sh=mkShell();sh.position.set(.4,1.09,.75);g.add(sh);const s2=mkStar();s2.position.set(.62,1.09,.6);s2.scale.setScalar(.7);g.add(s2);
 g.add(mesh(rbox(2.5,1.4,.35,.05),d,0,.8,-.8));for(let i=0;i<5;i++)g.add(mesh(cyl(.11,.13,.27,14),M(['#7fae9a','#f0b34a',BLUSH,CREAM,TERRA][i]),-1+i*.5,1.62,-.75));
 lampAt(g,-1.38,1.75,1.24,.9);lampAt(g,1.38,1.75,1.24,.9);const b=mkBush(1,'#f58fa8');b.position.set(-1.95,0,.9);g.add(b);const b2=mkBush(2,'#fff6e6');b2.position.set(1.95,0,.8);g.add(b2);return bake(g)}
function mkBoard(){const g=new THREE.Group(),d=M(DWOOD),w=M(WOOD);for(const s of[-1,1]){g.add(mesh(cyl(.075,.1,1.85,12),d,s*.82,.92,0));g.add(mesh(sph(.095,12,10),d,s*.82,1.86,0))}for(let i=0;i<4;i++){const p=mesh(rbox(1.72+(i%2)*.08,.27,.08,.035),i%2?w:woodM('#cf8a50'),(i%2)*.03,.76+i*.26,0);p.rotation.z=(i%2?1:-1)*.012;g.add(p)}
 for(const s of[-1,1]){const r=mesh(rbox(1.06,.09,.44,.035),M(TERRA),s*.47,1.98,0);r.rotation.z=-s*.28;g.add(r)}
 [['#fff3d8',-.45,1.32,.05],['#ffe3c4',.2,1.36,-.08],['#ffd9cc',.5,.98,.1],['#fff8e8',-.2,.95,-.06]].forEach(([c,x,y,r])=>{const p=mesh(rbox(.42,.33,.012,.004),M(c),x,y,.055,false);p.rotation.z=r;g.add(p);for(let k=0;k<3;k++)g.add(mesh(rbox(.26-k*.05,.018,.006,.002),M('#b98a5a'),x,y+.05-k*.06,.065,false));g.add(mesh(sph(.028,8,6),M(TERRA),x,y+.13,.07,false))});
 blooms(g,-.8,.1,.12,.28,3);blooms(g,.8,.1,.12,.28,3);lampAt(g,1.12,0,.15,1);return bake(g)}
function mkLighthouse(ok){const g=new THREE.Group();for(let i=0;i<18;i++){const a=i/18*TAU,s=mesh(rockGeo(),ROCKM,Math.cos(a)*1.65,.15,Math.sin(a)*1.65);s.scale.set(.55,.5,.45);s.rotation.y=i;g.add(s)}g.add(mesh(cyl(1.6,1.75,.45,24),M('#c69c72'),0,.22,0));
 if(!ok){g.add(mesh(cyl(1.1,1.3,1.4,20),plaster('#ecd7b2'),0,1.1,0));for(let i=0;i<13;i++){const a=i/13*TAU,h=1.75+.35*Math.sin(a*2)+.2*Math.sin(a*5);for(let y=1.75;y<h;y+=.22){const s=mesh(rbox(.44,.22,.24,.05),M(i%2?'#e3c193':'#d8b58c'),Math.cos(a)*1.0,y+.1,Math.sin(a)*1.0);s.rotation.y=-a+PI/2;g.add(s)}}
  [[1.9,.15,.6],[-1.6,.15,1.2],[.6,.15,2]].forEach(([x,y,z])=>{const r=mesh(rbox(.5,.35,.4,.08),M('#d8b58c'),x,y,z);r.rotation.y=x;g.add(r)});archDoor(g,.7,1.1,.42,1.2);for(let i=0;i<7;i++){const v=mesh(sph(.2,10,8),LEAFV2,Math.cos(i)*1.12,1.0+i*.13,Math.sin(i)*1.12);v.scale.set(1,1.3,.5);v.rotation.y=-i+PI/2;g.add(v)}const b=mkBush(0,'mix');b.position.set(-1.6,0,1.5);g.add(b);return bake(g)}
 const stripe=new THREE.MeshStandardMaterial({map:canvasTex(256,512,(x)=>{x.fillStyle='#fff0d4';x.fillRect(0,0,256,512);x.fillStyle='#d5592f';for(let i=0;i<4;i++)x.fillRect(0,i*128,256,64);const r=mulberry(3);for(let i=0;i<120;i++){x.fillStyle=r()<.5?'rgba(255,255,255,.14)':'rgba(120,60,25,.1)';x.fillRect(r()*256,r()*512,20+r()*30,8)}}),roughness:.85});
 g.add(mesh(cyl(.85,1.25,6,28),stripe,0,3.4,0));archDoor(g,.78,1.35,.42,1.17);for(const [y,z] of[[3.0,1.04],[4.7,.93]])woodWin(g,0,y,z,0,y<4);g.add(mesh(cyl(1.25,1.1,.18,28),M(DWOOD),0,6.45,0));const rl=mesh(tor(1.18,.04,TAU,8,40),M(WOOD),0,6.95,0);rl.rotation.x=PI/2;g.add(rl);for(let i=0;i<14;i++){const a=i/14*TAU;g.add(mesh(cyl(.03,.035,.5,8),M(DWOOD),Math.cos(a)*1.18,6.7,Math.sin(a)*1.18))}
 g.add(mesh(cyl(.62,.62,.85,20),lampMat,0,6.98,0,false));for(let i=0;i<8;i++){const a=i/8*TAU;g.add(mesh(cyl(.035,.035,.88,6),M(DWOOD),Math.cos(a)*.64,6.98,Math.sin(a)*.64))}
 const sh=shades(TERRA);for(let k=0;k<4;k++){const r=.95-k*.23,n=18-k*4;for(let i=0;i<n;i++){const a=(i+k*.5)/n*TAU,t=mesh(cyl(.09,.15,.36,8),M(sh[(i+k)%4]),Math.cos(a)*r*.93,7.5+k*.2,Math.sin(a)*r*.93);t.rotation.set(0,-a,.78,'YXZ');g.add(t)}}g.add(mesh(cone(.95,.88,20),M(sh[2]),0,7.8,0));g.add(mesh(sph(.13,12,10),M('#f0b34a'),0,8.32,0));for(const [x,z,c] of[[-1.5,1.5,'#f58fa8'],[1.6,1.4,'#fff6e6']]){const b=mkBush(1,c);b.position.set(x,0,z);g.add(b)}
 glowAt(g,7,5,'#ffcf7a');bake(g);return g}
// Lichterkette zwischen zwei Punkten
const BULBS=[];
function mkString(g,a,b,sag=.45,n=7){const c=new THREE.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(V3(0,-sag*2,0)),b);g.add(mesh(new THREE.TubeGeometry(c,18,.016,5),M('#6a4228'),0,0,0,false));for(let i=1;i<=n;i++){const p=c.getPoint(i/(n+1));g.add(mesh(cyl(.028,.028,.06,8),M('#6a4228'),p.x,p.y-.04,p.z,false));const u=mesh(sph(.07,12,10),lampMat,p.x,p.y-.13,p.z,false);u.scale.y=1.2;g.add(u);BULBS.push([p.x,p.y-.13,p.z])}}
function post(g,x,y,z,h){const d=M(DWOOD);g.add(mesh(cyl(.085,.11,h,12),d,x,y+h/2,z));g.add(mesh(cyl(.12,.12,.09,12),M(WOOD),x,y+h,z));for(let i=0;i<3;i++){const t=mesh(tor(.1,.014,TAU,6,14),M('#e8d3a4'),x,y+h*.8+i*.03,z,false);t.rotation.x=PI/2;g.add(t)}}
function mkBridge(){const g=new THREE.Group(),wd=M(WOOD),wl=M('#cf8a50'),dk=M(DWOOD),dy=bridgeY;
 for(let i=-14;i<=14;i++){const z=i*.207,p=mesh(rbox(2.1,.1,.19,.035),i%3?wd:wl,0,dy(z)-.05,z);p.rotation.x=Math.atan(.3*(PI/6)*Math.sin(clamp(z/3,-1,1)*PI/2));p.rotation.y=Math.sin(i*7)*.015;g.add(p)}
 const posts=[-2.85,-1.45,0,1.45,2.85];for(const x of[-1.02,1.02]){posts.forEach((z,i)=>{const e=i===0||i===4;g.add(mesh(cyl(.075,.09,e?.8:.62,12),dk,x,dy(z)+(e?.3:.22),z));g.add(mesh(sph(.095,12,8),dk,x,dy(z)+(e?.7:.54),z));if(Math.abs(z)<2)g.add(mesh(cyl(.07,.08,1.8,10),dk,x,dy(z)-.95,z));if(e)lampAt(g,x,dy(z)+.74,z,.62)});
  for(let i=0;i<4;i++){const c=new THREE.QuadraticBezierCurve3(V3(x,dy(posts[i])+.46,posts[i]),V3(x,dy((posts[i]+posts[i+1])/2)+.24,(posts[i]+posts[i+1])/2),V3(x,dy(posts[i+1])+.46,posts[i+1]));g.add(mesh(new THREE.TubeGeometry(c,10,.035,7),M('#dcb67e'),0,0,0))}}
 for(const x of[-.75,.75])for(let i=-6;i<6;i++){const z1=i*.5,z2=z1+.5,y1=dy(z1)-.17,y2=dy(z2)-.17,b=mesh(rbox(.13,.14,Math.hypot(.5,y2-y1),.03),dk,x,(y1+y2)/2,(z1+z2)/2);b.rotation.x=-Math.atan2(y2-y1,.5);g.add(b)}return bake(g)}
function mkSalon(){const g=mkHouse('#fff0dc','#cf5f5a',1);const sg=woodSign('Salon Alma',1.5,.48);sg.position.set(0,2.32,1.62);g.add(sg);
 const pole=new THREE.Group();pole.position.set(2.05,0,1.75);const br=M('#e0a040');pole.add(mesh(cyl(.05,.07,1.0,10),M(DWOOD),0,.5,0));pole.add(mesh(cyl(.11,.11,.08,14),br,0,1.04,0));const pm=mesh(cyl(.09,.09,.7,18),new THREE.MeshStandardMaterial({roughness:.5,map:canvasTex(64,128,(x)=>{x.fillStyle='#fff3dc';x.fillRect(0,0,64,128);const band=(c,o,w)=>{x.fillStyle=c;for(let i=-3;i<8;i++){x.beginPath();x.moveTo(0,i*28+o);x.lineTo(64,i*28+o+32);x.lineTo(64,i*28+o+32+w);x.lineTo(0,i*28+o+w);x.fill()}};band('#d5592f',0,9);band('#4fb0a2',12,6)})}),0,1.43,0);pole.add(pm);pole.add(mesh(cyl(.11,.11,.08,14),br,0,1.82,0));pole.add(mesh(sph(.09,12,10),br,0,1.9,0));g.add(pole);g.userData.pole=pm;return g}
function mkBoat(){const g=new THREE.Group();const hull=(s,c1,c2,y0)=>gridGeo(20,14,(u,v,k)=>{const z=(u-.5)*3,e=1-Math.pow(Math.abs(u*2-1),2.6)*(u>.5?1:.55),a=v*PI,w=.68*Math.pow(Math.max(0,e),.6)*s;k.copy(C(c1)).lerp(C(c2),Math.abs(Math.sin(v*PI*5))>.93?.8:0);const lift=.28*Math.pow(Math.abs(u*2-1),2.4);return[-Math.cos(a)*w,.5+lift-Math.sin(a)*.5*s*(1-.35*Math.abs(u*2-1))+y0,z*(s<1?.96:1)]});
 g.add(mesh(hull(1,'#f3d9ac','#b5764a',0),VC2,0,0,0));g.add(mesh(hull(.9,'#e9785c','#b84a34',.03),VC2,0,0,0,false));for(const s of[-1,1]){const pts=[];for(let i=0;i<=14;i++){const u=i/14,e=1-Math.pow(Math.abs(u*2-1),2.6)*(u>.5?1:.55);pts.push(V3(s*.68*Math.pow(Math.max(0,e),.6),.51+.28*Math.pow(Math.abs(u*2-1),2.4),(u-.5)*3))}g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.05,7),M(WOOD),0,0,0));const o=mesh(cyl(.025,.025,1.7,8),M(WOOD),s*.35,.56,.1);o.rotation.set(PI/2-.05,0,s*.12);g.add(o);const bl=mesh(sph(.13,12,8),M(WOOD),s*.45,.5,-.85);bl.scale.set(.9,.18,1.8);g.add(bl)}
 for(const z of[-.6,.35])g.add(mesh(rbox(1.18,.08,.3,.03),M('#e8b27c'),0,.4,z));return bake(g)}
// Steg mit Lichterkette, Laternen und Ruderboot
function mkPier(L){const g=new THREE.Group(),dk=M(DWOOD),n=Math.round(L/.24);for(let i=0;i<n;i++){const p=mesh(rbox(2.0+Math.sin(i*5)*.06,.1,.225,.035),M(i%3?WOOD:'#cf8a50'),Math.sin(i*3)*.03,-.05,(i+.5)*L/n);p.rotation.y=Math.sin(i*9)*.02;g.add(p)}for(const x of[-.8,.8])g.add(mesh(rbox(.15,.17,L,.04),dk,x,-.18,L/2));
 for(const x of[-1.02,1.02]){for(const z of[L*.36,L*.7])g.add(mesh(cyl(.13,.15,1.9,12),dk,x,-.75,z));post(g,x,-1.7,.25,3.95);post(g,x,-1.7,L-.12,3.95);mkString(g,V3(x,2.15,.25),V3(x,2.15,L-.12),.3,7)}mkString(g,V3(-1.02,2.15,L-.12),V3(1.02,2.15,L-.12),.2,3);
 lampAt(g,-.78,0,L-.5,1.05);lampAt(g,.8,0,.7,.95);blooms(g,-.86,.06,.75,.26,3);const c=mesh(rbox(.45,.36,.4,.04),M(WOOD),.72,.18,L-.5);c.rotation.y=.3;g.add(c);for(let i=0;i<4;i++){const f=mkFruit(i%2?'apple':'pear');f.position.set(.6+(i%2)*.2,.32,L-.58+Math.floor(i/2)*.17);f.scale.setScalar(.6);g.add(f)}return bake(g)}

// ================= Miniaturen (3D-Icons) =================
// Gezeichnet wird mit demselben Renderer wie das Spiel. Licht und Nebel sind genauso aufgebaut wie in der Hauptszene,
// damit dieselben Grafikprogramme passen und Menüs nicht erst neue einrichten müssen.
const TS=new THREE.Scene();TS.onBeforeRender=blickAn;TS.fog=new THREE.Fog(0xffffff,1e5,2e5);TS.add(new THREE.HemisphereLight(0xfff0dc,0xb08a68,1.0));
{const l=new THREE.DirectionalLight(0xffe2bc,1.8);l.position.set(3,6,5);l.castShadow=true;l.shadow.matrix.makeTranslation(99,99,99);TS.add(l);for(let i=0;i<2;i++)TS.add(new THREE.PointLight(0xffffff,0,1,2))}
const TC=new THREE.PerspectiveCamera(26,1,.01,100);const TH={},TT={},TCV=document.createElement('canvas'),TCC=new THREE.Color();
function shoot(o,size,dir){TS.add(o);o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3()),r=b.getSize(new THREE.Vector3()).length()/2;
 const d=r/Math.sin(THREE.MathUtils.degToRad(13))*.98;TC.position.copy(c).add(dir.clone().normalize().multiplyScalar(d));TC.lookAt(c);TC.near=Math.max(.01,d-r*1.05);TC.far=d+r*1.05;TC.updateProjectionMatrix();// enge Tiefe: sonst flimmern dünne Schichten
 const t=TT[size]||(TT[size]=Object.assign(new THREE.WebGLMultisampleRenderTarget(size,size,{format:THREE.RGBAFormat}),{samples:4}));t.texture.encoding=THREE.sRGBEncoding;
 const sm=R.shadowMap,k=[sm.autoUpdate,sm.needsUpdate,R.toneMappingExposure,R.getClearAlpha()];R.getClearColor(TCC);sm.autoUpdate=sm.needsUpdate=false;R.toneMappingExposure=.66;R.setClearColor(0,0);
 const px=new Uint8Array(size*size*4),lw=LICHT.p.map(v=>v.w),ew=LICHT.e[0].w;LICHT.p.forEach(v=>v.w=0);LICHT.e[0].w=0;try{R.setRenderTarget(t);R.render(TS,TC);R.readRenderTargetPixels(t,0,0,size,size,px)}finally{LICHT.p.forEach((v,i)=>v.w=lw[i]);LICHT.e[0].w=ew;R.setRenderTarget(null);R.setClearColor(TCC,k[3]);R.toneMappingExposure=k[2];sm.autoUpdate=k[0];sm.needsUpdate=k[1];TS.remove(o);freeBaked(o)}
 nightGlowsClean();TCV.width=TCV.height=size;const x=TCV.getContext('2d'),im=x.createImageData(size,size),D=im.data;
 for(let y=0;y<size;y++)for(let i=0;i<size;i++){const a=((size-1-y)*size+i)*4,e=(y*size+i)*4,al=px[a+3],f=al?255/al:0;D[e]=px[a]*f;D[e+1]=px[a+1]*f;D[e+2]=px[a+2]*f;D[e+3]=al}
 x.putImageData(im,0,0);return TCV.toDataURL('image/png')}
function thumb(key){if(TH[key])return TH[key];let o,dir=new THREE.Vector3(1,.85,1.6);
 if(FURN[key])o=mkFurn(key);else if(ITEMS[key]){const it=ITEMS[key];if(key==='shell')dir.set(.25,1.7,.8);if(it.cat==='fish'){o=mkFish(key);dir.set(.2,.3,1.6)}else if(it.cat==='bug'){o=mkBfly(key);o.userData.wings[0].rotation.z=.5;o.userData.wings[1].rotation.z=-.5;dir.set(.2,1.6,.9)}else o=({wood:mkLog,stone:mkStone,apple:()=>mkFruit('apple'),pear:()=>mkFruit('pear'),shell:mkShell,flower:()=>mkFlower('#ff9ec4'),weed:mkWeed})[key]()}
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
 outdoor:[],room:{items:[],wall:0,floor:0},board:[],vreq:{},built:{house:0,shop:0,lh:0},villagers:[],pos:[0,4],q:'hoch',music:1,sfx:1,gfx:0,seen:{},hairs:HAIR_FREE.slice(),hcols:[],days:0,lastDay:''}}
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
const W={trees:[],rocks:[],flowers:[],weeds:[],shells:[],bflies:[],drops:[],npcs:{},bld:{},placed:[]};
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
  for(let j=0;j<3;j++){const x=cx+(r()-.5)*1.6,z=cz+(r()-.5)*1.6;if(edge(x,z)<3.5||pathD(x,z)<1.15||W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<.9)||W.rocks.some(t=>Math.hypot(t.x-x,t.z-z)<1.2))continue;if(imBau(x,z,.45)){r();continue}const g=tul?mkTulip(c):mkFlower(c);g.position.set(x,hAt(x,z),z);g.rotation.y=r()*TAU;world.add(g);W.flowers.push({id:`f${n}_${j}`,x,z,g})}n++}
 n=0;tries=0;while(n<16&&tries<2000){tries++;const a=r()*TAU,d=4+Math.sqrt(r())*19,x=Math.cos(a)*d,z=Math.sin(a)*d;if(edge(x,z)<3.8||reserved(x,z,-1.5)||W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<1.2))continue;const id='w'+n;if(pathD(x,z)<1.1||imBau(x,z,.8)){n++;continue}n++;
  const g=mkWeed();g.position.set(x,hAt(x,z),z);world.add(g);W.weeds.push({id,x,z,g})}
 BRIDGES.forEach(b=>{const m=mkBridge();m.position.set(b.x,0,b.z);world.add(m)});
 for(let i=0;i<10;i++){const a=COVES[i%2][0]+((i>>1)-2)*.13,R=islandR(a)-1-(i%3)*.5;const x=Math.cos(a)*R,z=Math.sin(a)*R;const g=mkShell();g.position.set(x,hAt(x,z)+.02,z);g.rotation.y=r()*TAU;world.add(g);W.shells.push({id:'s'+i,x,z,g})}
 buildCoast();buildDecor();
}
// ---------- Küste, Steinwege, Lichterketten, Steg ----------
W.smoke=[];const POSTS=[];let BOAT=null;
const bulbM=new THREE.PointsMaterial({size:1.7,map:haloTex,color:C('#ffbe5c'),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.3,fog:false});
function instances(g,m,list,cast=true){m=m.clone();m.onBeforeCompile=windy;const im=new THREE.InstancedMesh(g,m,list.length),d=new THREE.Object3D(),c=new THREE.Color();list.forEach((q,i)=>{d.position.set(q.x,q.y,q.z);d.rotation.set(q.rx||0,q.ry||0,0);d.scale.set(q.sx,q.sy,q.sz);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c.set(q.c).convertSRGBToLinear())});im.castShadow=cast;im.receiveShadow=true;im.frustumCulled=false;world.add(im);return im}
function buildCoast(){const r=mulberry(404),rk=[],lip=[],RC=['#ffffff','#e6dcd4','#cfc2b8','#fff2e4'],LC=['#8db03a','#a9bd48','#7a9f33','#bcc852'];
 const rock=(x,y,z,s)=>rk.push({x,y,z,sx:s*(.9+r()*.35),sy:s*(.75+r()*.35),sz:s*(.9+r()*.3),ry:r()*TAU,rx:(r()-.5)*.5,c:pick(RC,r)}),grass=(x,y,z,s=1)=>lip.push({x,y,z,sx:(.36+r()*.14)*s,sy:(.15+r()*.06)*s,sz:(.36+r()*.12)*s,ry:r()*TAU,c:pick(LC,r)});
 let a=0;while(a<TAU){const R=islandR(a),k=cliffK(a),p=e=>[Math.cos(a)*(R-e),Math.sin(a)*(R-e)],[mx,mz]=p(.3);if(riverE(mx,mz)>.1){if(k>.35){const [x,z]=p(.22+r()*.1);rock(x,.16+.16*k,z,.72+r()*.24);if(r()<.75){const [q,w]=p(-.2-r()*.25);rock(q,-.28,w,.75+r()*.45)}if(k>.6)for(let j=0;j<2;j++){const [q,w]=p(.56+r()*.22);if(riverE(q,w)>.1)grass(q,LAND-.04,w)}if(k>.8&&r()<.16){const [q,w]=p(.05);for(let j=0;j<4;j++)grass(q+(r()-.5)*.15,LAND-.15-j*.17,w+(r()-.5)*.15,.55)}}
   if(r()<(k>.5?.1:.05)){const [q,w]=p(-1.3-r()*3);if(Math.abs(q+3.4)<3.6&&w>0)rock(0,-9,0,.1);else rock(q,-.25,w,.8+r()*1.1);if(r()<.5&&!(Math.abs(q+3.4)<3.6&&w>0))grass(q,.38,w,.9)}}a+=.4/R}
 for(let i=0;i<RIV.length-1;i++){const [ax,az]=RIV[i],[bx,bz]=RIV[i+1],L=Math.hypot(bx-ax,bz-az),nx=-(bz-az)/L,nz=(bx-ax)/L;for(let t=0;t<L;t+=.42)for(const s of[-1,1]){const q=(e,f)=>{const o=(RW+e)*s;return[ax+(bx-ax)*t/L+nx*o,az+(bz-az)*t/L+nz*o]};const [x,z]=q(-.12);if(edgeI(x,z)<.3||Math.abs(riverE(x,z)+.12)>.1)continue;rock(x,.22,z,.66+r()*.22);if(r()<.6){const [u,w]=q(-.38);rock(u,-.3,w,.6+r()*.3)}for(let j=0;j<2;j++){const [u,w]=q(.1+r()*.16);if(edgeI(u,w)>.5&&!BRIDGES.some(b=>Math.abs(u-b.x)<1&&Math.abs(w-b.z)<3))grass(u,LAND-.04,w)}}}
 instances(rockGeo(1),ROCKM,rk);instances(geo('lipG',()=>new THREE.SphereGeometry(1,10,7)),new THREE.MeshStandardMaterial({map:leafTex,roughness:.9}),lip,false);
 const st=[];for(const p of PATHS)for(let i=0;i<p.length-1;i++){const [ax,az]=p[i],[bx,bz]=p[i+1],L=Math.hypot(bx-ax,bz-az);for(let t=.3;t<L;t+=.74){let x=ax+(bx-ax)*t/L+(r()-.5)*.42,z=az+(bz-az)*t/L+(r()-.5)*.42;{const a=x-POS.holmTent[0],b=z-POS.holmTent[1],d=Math.hypot(a,b);if(d<3.02){x+=a/d*(3.02-d);z+=b/d*(3.02-d)}}/* außen an Holms Heringen vorbei */const po=platOff(x,z);if(Math.hypot(x,z+1.5)<PR+.3||Math.hypot(x-POS.house[0],z-POS.house[1])<2.25||riverE(x,z)<.5||edgeI(x,z)<2||po>0||st.some(q=>Math.hypot(q.x-x,q.z-z)<.62))continue;const s=.8+r()*.4;st.push({x,y:hAt(x,z)+.015,z,sx:s,sy:1,sz:s*(.75+r()*.2),ry:r()*TAU,c:pick(['#cfa878','#bf9465','#dcbb8c'],r)})}}
 instances(geo('flagst',()=>new THREE.CylinderGeometry(.33,.37,.08,9)),new THREE.MeshStandardMaterial({map:tex('clay'),roughness:.95}),st,false);
 // Laub- und Kiesreste am Strand: Seesterne
 for(let i=0;i<6;i++){const q=COVES[i%2][0]+(r()-.5)*.55,R=islandR(q)-1.4-r()*1.2,x=Math.cos(q)*R,z=Math.sin(q)*R,s=mkStar();s.position.set(x,hAt(x,z)+.01,z);s.rotation.y=r()*TAU;s.scale.setScalar(.9);world.add(s)}
}
function buildDecor(){const r=mulberry(99);
 // Steg
 const px=-4.5;let z0=8;while(edgeI(px,z0)>.8)z0+=.05;const Lp=4.7;PIER={x:px,z:z0+Lp/2,z0,z1:z0+Lp};
 // Bäume vor Haustüren, Schildern und unter Dachkanten weichen; alle anderen bleiben genau, wo sie waren
 const vorHaus=t=>[...BAU.slice(0,5),[...POS.shop,0,0,0]].some(([a,b,,,q])=>{const x=t.x-a,z=t.z-b,X=x*Math.cos(q)-z*Math.sin(q),Z=x*Math.sin(q)+z*Math.cos(q);return Math.hypot(x,z)<3.7||Z>0&&Z<7&&Math.abs(X)<2.6});
 W.trees=W.trees.filter(t=>{if(segD(t.x,t.z,px,z0-3.4,px,z0)>2.3&&!vorHaus(t)&&Math.hypot(t.x,t.z+1.5)>PR+1.2)return true;world.remove(t.g);col=col.filter(c=>!(c.x===t.x&&c.z===t.z));return false});
 {const b0=BULBS.length,g=mkPier(Lp);g.position.set(px,LAND+.05,z0);world.add(g);for(let i=b0;i<BULBS.length;i++){BULBS[i][0]+=px;BULBS[i][1]+=LAND+.05;BULBS[i][2]+=z0}
  BOAT=mkBoat();BOAT.position.set(px+2.15,0,z0+Lp-1.1);BOAT.rotation.y=.35;world.add(BOAT);for(const x of[-1.02,1.02])POSTS.push([px+x,z0+.25]);
  for(let i=0;i<4;i++){const m=mesh(geo('flagst',()=>0),MC.pst||(MC.pst=M('#dcc096')),px+(r()-.5)*.3,LAND+.02,z0-.7-i*.8,false);m.scale.set(1,1,.8);m.rotation.y=i;world.add(m)}}
 // Lichterketten am Platz
 {const g=new THREE.Group(),ps=[];// Pfosten rundum; steht einer im Weg, rückt er daneben, statt wegzufallen
  const frei=(x,z)=>pathD(x,z)>.98&&Math.hypot(x-POS.board[0],z-POS.board[1])>1.85&&Math.hypot(x-POS.holmTent[0],z-POS.holmTent[1])>2.35&&!ps.some(q=>Math.hypot(q[0]-x,q[1]-z)<1.9)&&!W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<(t.kind==='pine'?1.3:1.75));
  for(let i=0;i<10;i++)for(let k=0;k<17;k++){const a=i/10*TAU+.2+(k%2?1:-1)*Math.ceil(k/2)*.055,x=Math.cos(a)*(PR+.5),z=-1.5+Math.sin(a)*(PR+.5);if(!frei(x,z))continue;ps.push([x,z,a]);post(g,x,LAND-.05,z,2.75);POSTS.push([x,z]);W.lichtPf=ps.length;break}
  ps.sort((a,b)=>a[2]-b[2]);W.lichtA=ps.map(p=>+p[2].toFixed(2));ps.forEach((p,i)=>{const q=ps[(i+1)%ps.length];if(Math.hypot(p[0]-q[0],p[1]-q[1])<8.9)mkString(g,V3(p[0],LAND+2.6,p[1]),V3(q[0],LAND+2.6,q[1]),.3,Math.round(Math.hypot(p[0]-q[0],p[1]-q[1])/.55))});world.add(bake(g))}
 const bp=new THREE.BufferGeometry();bp.setAttribute('position',new THREE.Float32BufferAttribute(BULBS.flat(),3));const pt=new THREE.Points(bp,bulbM);pt.renderOrder=1000;pt.frustumCulled=false;world.add(pt);
 // Blütenbüsche
 let n=0,tr=0;const pos=[];while(n<54&&tr<4000){tr++;const a=r()*TAU,d=Math.sqrt(r())*26,x=Math.cos(a)*d,z=Math.sin(a)*d,po=platOff(x,z),near=(l,m)=>l.some(t=>Math.hypot(t.x-x,t.z-z)<m);if(edge(x,z)<1.1||edgeI(x,z)<3&&cliffK(Math.atan2(z,x))<.9||reserved(x,z,-.5)||imBau(x,z,.95)||pathD(x,z)<1.35||po>.01&&po<1.59||near(W.trees,1.25)||near(W.rocks,1.3)||near(W.flowers,.8)||near(W.weeds,.7)||near(S.outdoor,1.7)||near(pos,1.7)||segD(x,z,px,z0-3,px,z0)<1.3)continue;
  const b=mkBush(n,[ '#f58fa8','#fff6e6','#f58fa8','#f4705c',null][n%5]);b.position.set(x,hAt(x,z)-.03,z);b.rotation.y=r()*TAU;b.scale.setScalar(.75+r()*.4);world.add(b);pos.push({x,z});n++}
}
// Rauch, schaukelndes Boot, treibende Blütenblätter
const smokeS=[];
function updAmbient(dt,t){BRUNNEN.upd(t);if(BOAT){BOAT.position.y=-.1+Math.sin(t*1.1)*.05;BOAT.rotation.z=Math.sin(t*.9)*.04;BOAT.rotation.x=Math.cos(t*.7)*.025}
 const N=W.smoke.length*5;while(smokeS.length<N){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C('#fff4e4'),transparent:true,depthWrite:false,fog:false}));scene.add(s);smokeS.push(s)}
 smokeS.forEach((s,i)=>{s.visible=i<N;if(i>=N)return;const q=W.smoke[Math.floor(i/5)],k=(t*.16+(i%5)/5+i*.03)%1;s.position.set(q[0]+Math.sin(k*5+i)*.18*k+k*.45,q[1]+k*1.9,q[2]);s.scale.setScalar(.35+k*.95);s.material.opacity=.5*Math.sin(k*PI)});
 if(!P.in&&rnd()<dt*2.2){const x=GM.mode==='title'?(rnd()-.5)*24:P.x,z=GM.mode==='title'?rnd()*14:P.z;bits(x,LAND+3+rnd()*2,z,pick(['#f9a7b5','#ffc9c2','#f4705c','#fff0dc']),1,{sp:15,sy:1.5,life:4.5,g:-.1,s:.75})}}
function staticCol(){col=col.filter(c=>!c.b);
 const add=(x,z,r)=>col.push({x,z,r,b:1});
 add(POS.holmTent[0],POS.holmTent[1],2.1);add(POS.board[0],POS.board[1],.7);add(LH[0],LH[1],1.9);add(BRUNNEN.x,BRUNNEN.z,BRUNNEN.r);for(const p of POSTS)add(p[0],p[1],.12);
 add(POS.house[0],POS.house[1],S.built.house?2.1:1.6);
 if(S.built.shop){add(POS.shop[0]-1,POS.shop[1],1);add(POS.shop[0]+1,POS.shop[1],1);add(POS.shop[0],POS.shop[1]-.4,1);add(POS.salon[0],POS.salon[1],2.1)}
 for(const v of S.villagers)add(POS[v][0],POS[v][1],2.1);
}
function refreshBuildings(){
 for(const k in W.bld){world.remove(W.bld[k]);freeBaked(W.bld[k])}W.bld={};W.smoke=[];
 const put=(k,o,x,z,ry=0)=>{o.position.set(x,k==='board'?PLATZ:hAt(x,z),z);o.rotation.y=ry;world.add(o);W.bld[k]=o;if(o.userData.smoke)W.smoke.push([x+o.userData.smoke[0]*Math.cos(ry)+o.userData.smoke[2]*Math.sin(ry),o.position.y+o.userData.smoke[1],z-o.userData.smoke[0]*Math.sin(ry)+o.userData.smoke[2]*Math.cos(ry)])};
 put('holmTent',mkTent('#5fae98','#fff0d4',1),POS.holmTent[0],POS.holmTent[1]);
 put('board',mkBoard(),POS.board[0],POS.board[1],.55);
 put('home',S.built.house?mkHouse('#fff0d6','#d5592f'):mkTent('#e06a3c','#fff0d4'),POS.house[0],POS.house[1],.16);
 if(S.built.shop){put('shop',mkStall(),POS.shop[0],POS.shop[1]);put('salon',mkSalon(),POS.salon[0],POS.salon[1],.14)}
 const VH={mira:['#ffe6d2','#d9665a',.16],bruno:['#f6e0b8','#b5602c',-.16],pip:['#fff0d6','#c9702f',-.12]};
 for(const v of S.villagers)put('h_'+v,mkHouse(VH[v][0],VH[v][1]),POS[v][0],POS[v][1],VH[v][2]);
 put('lh',mkLighthouse(S.built.lh),LH[0],LH[1],0);
 staticCol();refreshNPCs();
}
// ---------- NPCs ----------
const NPCDEF={
 holm:{n:'Holm',col:'#3fbf9b',pitch:190,home:[0,-3.4],range:1.2,L:{g:'m',skin:'#f6c9a0',hair:'seite',hairC:'#e9e4da',eyes:'sanft',eyeC:'#5f87a6',beard:'voll',acc:'none',gear:{hat:'kapitaen',hatC:'#2f5f78',coat:'#2f6f7c'},body:'chubby'},O:{hat:'none',top:'tee',bot:'pants',shoe:'boots'},pet:{type:'owl',n:'Kauz'}},
 kiki:{n:'Kiki',col:'#ff8a5c',pitch:560,L:{g:'w',skin:'#e0a878',hair:'zoepfe',hairC:'#e06a5a',eyes:'funkel',eyeC:'#3f9a5e',gear:{hat:'kopftuch',hatC:'#3f9a8c',apron:'#fff0d4'},body:'curvy'},O:{hat:'none',top:'stripe',bot:'skirt',shoe:'sneaker'},fixed:[POS.shop[0],POS.shop[1]-.15],pet:{type:'cat',c:'#f2a65a',n:'Mango',sit:1}},
 mira:{n:'Mira',col:'#f27ea3',pitch:520,L:{g:'w',skin:'#ffe3cc',hair:'wellen',hairC:'#ffb3c7',eyes:'wimpern',eyeC:'#3a6ad8',gear:{hat:'blumenhut',s:.97},body:'schlank'},O:{hat:'none',top:'dress',bot:'skirt',shoe:'sandal'},range:3.2,pet:{type:'rabbit',c:'#ffffff',n:'Wolke'}},
 bruno:{n:'Bruno',col:'#8a6a44',pitch:170,L:{g:'m',skin:'#7d5236',hair:'wuschel',hairC:'#2a1f18',eyes:'rund',eyeC:'#4a3020',beard:'voll',gear:{shirt:{c:'#c9503a',c2:'#5a2a22',n:'holzhemd',pat:'karo'},braces:1,s:1.06},body:'trainiert'},O:{hat:'beanie',top:'tee',bot:'cargo',shoe:'boots'},range:3.2,pet:{type:'dog',c:'#8a5a3a',n:'Brummel'}},
 alma:{n:'Alma',col:'#b48ae0',pitch:470,L:{g:'d',skin:'#b87a50',hair:'afro',hairC:'#b48ae0',eyes:'funkel',eyeC:'#7a4ab0',acc:'eckig',gear:{belt:1,scarf:'#f2b84a',watch:1}},O:{hat:'none',top:'sweat',bot:'pants',shoe:'sandal'},fixed:[POS.salon[0]+2.1,POS.salon[1]+2.3],pet:{type:'dog',c:'#f6f0e6',n:'Locke'}},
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
  for(const t of[-1,0,1]){const z=mesh(sph(.0185,10,8),T(hell?mixC(c,li,.6):li,'fur',{roughness:.9}),t*.025,-L+.024,(.018+.058)*lg-Math.abs(t)*.009);z.scale.set(1,1.05,1.1);p.add(z)}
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
 const e=1-Math.exp(-dt*3.2),ox=u.fx,oz=u.fz;x=lerp(ox,x,e);z=lerp(oz,z,e);for(let i=0;i<2;i++){for(const c of col)weg(c.x,c.z,c.r+.5);weg(n.x,n.z,.85);if(!P.in)weg(P.x,P.z,.8)}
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
 const A=ea('a',mv?1:0),Z=ea('z',sit&&!mv?1:0,5),G=ea('g',st>0?1:0,6);u.ph+=dt*(rab?9.5:14)*(mv?1:0);const f=u.ph,b=u.b,q=u.q;
 const hop=rab?Math.max(0,Math.sin(f)):Math.abs(Math.sin(f)),br=Math.sin(t*2.6+u.bl);
 u.legs.forEach((l,i)=>{const hi=i>1,di=i===0||i===3?0:PI;const lauf=rab?(hi?-.9:.75)*Math.cos(f):Math.sin(f+di)*.72;l.rotation.x=lauf*A+Z*(hi?-1.02:.5)+(ty==='dog'&&!hi&&i===1?-.9*G*Z*Math.max(0,Math.sin(t*2.2)):0);l.rotation.z=(hi?(i%2?1:-1)*.22*Z:0)});
 b.position.y=A*hop*(rab?.13:.035)-Z*(rab?.012:.05)+G*(ty==='dog'?.012*Math.abs(Math.sin(t*9)):0);b.rotation.x=-Z*.5+A*(rab?-.22*Math.cos(f):.03*Math.sin(2*f));
 b.rotation.z=G*(ty==='cat'?.1*Math.sin(t*2.6):ty==='dog'?.05*Math.sin(t*16):.02*Math.sin(t*30));b.rotation.y=A*(rab?0:.07*Math.sin(f))+G*(ty==='dog'?.09*Math.sin(t*16):0);b.scale.set(1+.012*br,1+.008*br,1);
 // Kopf: schaut umher, schmiegt sich beim Streicheln an die Hand
 const n=Math.floor((t+u.bl)/2.9),h=s=>{const v=Math.sin(n*s+u.bl*7)*43758.5453;return v-Math.floor(v)};const ly=ea('ly',mv||st>0?0:(h(12.9)-.5)*(h(5.1)>.4?1.3:.2),4),lz=ea('lz',mv||st>0?0:h(8.3)>.72?.3*(h(3.3)>.5?1:-1):0,4);
 u.head.rotation.set(Z*.46+A*.05*Math.sin(2*f+.6)-G*.26+G*.09*Math.sin(t*5.2),ly,lz+G*(.2*Math.sin(t*2.6)));u.head.position.y=q.hd[1]+G*.012*Math.sin(t*5.2);
 u.ears.forEach((e,i)=>{const s=i?1:-1,r=e.userData.r,zu=h(21.7)>.6&&i===(h(9.1)>.5?1:0)?Math.max(0,Math.sin((t+u.bl)*22))*Math.max(0,1-((t+u.bl)%2.9)*3):0;
  if(ty==='dog'){e.rotation.z=r[2]+s*(A*.34*hop+G*.12+.03*br);e.rotation.x=r[0]+A*.2*Math.cos(2*f)+G*.12}
  else if(ty==='cat'){e.rotation.z=r[2]-s*(G*.38+zu*.25);e.rotation.x=r[0]-A*.12-G*.2}
  else{e.rotation.x=r[0]-A*(.5+.32*Math.cos(f))-G*.95+.04*br;e.rotation.z=r[2]-s*(G*.16+zu*.3+Z*.05)}});
 if(rab){u.tail.rotation.z=Math.sin(t*(G>.3?22:5))*.08;u.tail.rotation.y=Math.sin(t*(G>.3?22:3))*.18}
 const wf=ty==='dog'?(A>.4||G>.3?15:7):(G>.3?3.4:2),wa=ty==='dog'?.085+.05*Math.max(A,G):.075+.03*G;ea('wa',wa,4);u.wp=(u.wp||0)+dt*wf;
 if(u.rig)for(const {p,ix,w,bp} of u.rig){const P=p.array;for(let j=0;j<ix.length;j++){const i=ix[j]*3,v=w[j],s=Math.sin(u.wp-v*(ty==='dog'?.9:2.3));P[i]=bp[i]+s*v*(ty==='dog'?1:v)*k.wa*1.25;P[i+1]=bp[i+1]-(ty==='cat'?.02*v*(1+Math.cos(u.wp*2-v*3)):.012*v*(1-Math.cos(u.wp*2)))}p.needsUpdate=true}
 const zu=G>.45||(t+u.bl)%(3.1+u.bl*.4)<.13;if(u.eyes[1].visible!==zu){u.eyes[0].visible=!zu;u.eyes[1].visible=zu}}
function refreshPets(){if(W.pets)for(const p of W.pets){dyn.remove(p.ch);freeBaked(p.ch)}W.pets=[];
 const add=(owner,def)=>{if(!def||!PETS[def.type])return;const ch=buildPet(def.type,def.c||PETS[def.type].cols[0]);dyn.add(ch);const o=owner==='player'?P:W.npcs[owner];let x=(o?o.x:0)+.7,z=(o?o.z:0)+.7;if(o&&Math.abs(gY(x,z)-gY(o.x,o.z))>.3){x=o.x-.7;z=o.z}W.pets.push({owner,ch,x,z,rot:0,t:rnd()*9,def,name:def.n||PETS[def.type].def})};
 if(S.pet)add('player',S.pet);for(const k in W.npcs){const d=NPCDEF[k];if(d.pet&&d.pet.type!=='owl')add(k,d.pet)}}
function updPets(dt){if(!W.pets)return;for(const p of W.pets){p.t+=dt;const o=p.owner==='player'?P:W.npcs[p.owner];if(!o)continue;let mv=false;
 if(p.def.sit&&p.owner==='kiki'){p.x=POS.shop[0]+.85;p.z=POS.shop[1]+.5;p.ch.position.set(p.x,hAt(p.x,p.z)+1.07,p.z);p.ch.rotation.y=.3;animPet(p.ch,p.t,false,true,0,dt);continue}
 if(p.pet>0){p.pet-=dt;const a=Math.atan2(P.x-p.x,P.z-p.z),wx=P.x+Math.sin(P.rot)*.74-Math.cos(P.rot)*.16,wz=P.z+Math.cos(P.rot)*.74+Math.sin(P.rot)*.16,e=1-Math.exp(-dt*7);let dr=a-p.rot;dr=Math.atan2(Math.sin(dr),Math.cos(dr));p.rot+=dr*e;if(P.in||walkE(wx,wz)>.05||onBridge(wx,wz)){p.x=lerp(p.x,wx,e);p.z=lerp(p.z,wz,e)}
  p.hz=(p.hz||0)-dt;if(p.hz<=0&&p.pet>.5){p.hz=.34;const y=P.in?0:gY(p.x,p.z);spark(p.x+(rnd()-.5)*.5,y+.85,p.z+(rnd()-.5)*.3,'herz',{vx:(rnd()-.5)*.35,vy:.75+rnd()*.35,g:-.15,drag:.5,life:1.4,s:.26})}
  p.ch.position.set(p.x,P.in?0:gY(p.x,p.z),p.z);p.ch.rotation.y=p.rot;animPet(p.ch,p.t,false,true,p.pet>.35?1:0,dt);continue}
 const inside=p.owner==='player'&&P.in;const orot=o.rot||0;let tx=o.x-Math.sin(orot)*1.1+Math.cos(orot)*.55,tz=o.z-Math.cos(orot)*1.1-Math.sin(orot)*.55;
 if(!inside)for(let i=0;i<4&&(walkE(tx,tz)<.05&&!onBridge(tx,tz)||Math.abs(gY(tx,tz)-gY(o.x,o.z))>.3);i++){const a=orot+[1.57,-1.57,.5,0][i];tx=o.x+Math.sin(a)*.8;tz=o.z+Math.cos(a)*.8}// nie auf die Klippe oder ins Wasser
 const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);
 if(d>9||(inside!==(p.x>RX-50))){p.x=tx;p.z=tz}
 else if(d>.45){const sp=Math.min(d*2.4,6.8);let nx=p.x+dx/d*sp*dt,nz=p.z+dz/d*sp*dt;if(inside||(walkE(nx,nz)>.05||onBridge(nx,nz))&&Math.abs(gY(nx,nz)-gY(p.x,p.z))<.3){p.x=nx;p.z=nz;p.fest=0}else if((p.fest=(p.fest||0)+dt)>1.2){p.fest=0;p.x=tx;p.z=tz}p.rot=Math.atan2(dx,dz);mv=true}
 else{const a=Math.atan2(o.x-p.x,o.z-p.z);let dr=a-p.rot;dr=Math.atan2(Math.sin(dr),Math.cos(dr));p.rot+=dr*Math.min(1,dt*3)}
 if(!inside){const a=p.x-BRUNNEN.x,b=p.z-BRUNNEN.z,q=Math.hypot(a,b)||.01,m=BRUNNEN.r+.34;if(q<m){p.x=BRUNNEN.x+a/q*m;p.z=BRUNNEN.z+b/q*m}}// ums Becken herum
 p.ch.position.set(p.x,inside?0:gY(p.x,p.z),p.z);p.ch.rotation.y=p.rot;animPet(p.ch,p.t,mv,!mv&&p.t%9<5,0,dt)}}
function refreshNPCs(){const want=['holm'];if(S.built.shop)want.push('kiki','alma');want.push(...S.villagers);
 for(const k in W.npcs)if(!want.includes(k)){dyn.remove(W.npcs[k].ch);delete W.npcs[k]}
 for(const k of want){if(W.npcs[k])continue;const d=NPCDEF[k];const ch=buildChar(d.L,d.O);if(d.pet&&d.pet.type==='owl'){const ow=buildOwlPet();ow.scale.setScalar(.25);dyn.add(ow);ch.userData.owl=ow}
  const home=d.fixed||(d.home||[POS[k][0],POS[k][1]+3.2]);const n={id:k,ch,x:home[0],z:home[1],rot:d.fixed?0:0,home,tx:home[0],tz:home[1],wait:1+rnd()*3,t:rnd()*9};dyn.add(ch);W.npcs[k]=n}refreshPets()}
// ---------- platzierte Möbel ----------
function cellsFor(cx,cz,fp,r){const w=r%2?fp[1]:fp[0],d=r%2?fp[0]:fp[1],c=[];for(let i=0;i<w;i++)for(let j=0;j<d;j++)c.push([cx+i,cz+j]);return{c,w,d}}
function refreshPlaced(){for(const p of W.placed){dyn.remove(p.m);freeBaked(p.m)}W.placed=[];nightGlowsClean();
 const addOne=(o,where)=>{const f=FURN[o.id];if(!f)return;const {w,d}=cellsFor(o.x,o.z,f.fp,o.r);const m=mkFurn(o.id);const cx=o.x+(w-1)/2,cz=o.z+(d-1)/2;
  const wx=where==='in'?RX+cx:cx,wz=where==='in'?RZ+cz:cz;m.position.set(wx,where==='in'?0:hAt(wx,wz),wz);m.rotation.y=-o.r*PI/2;dyn.add(m);W.placed.push({o,m,where,x:wx,z:wz,w,d})};
 S.outdoor.forEach(o=>addOne(o,'out'));S.room.items.forEach(o=>addOne(o,'in'))}
function nightGlowsClean(){for(let i=nightGlows.length-1;i>=0;i--){let p=nightGlows[i];let inScene=false;while(p){if(p===scene){inScene=true;break}p=p.parent}if(!inScene&&nightGlows[i].userData.keep!==1)nightGlows.splice(i,1)}}
// ---------- Innenraum ----------
const ROOMW=[];const room=new THREE.Group();room.position.set(RX,0,RZ);scene.add(room);
const roomFloorMat=new THREE.MeshStandardMaterial({roughness:.8}),roomWallMat=new THREE.MeshStandardMaterial({roughness:.9});
{room.add(mesh(rbox(7.6,.3,7.6,.06),roomFloorMat,0,-.15,0,false));
// Vier Wände, jede eine Gruppe: Die Wand zwischen Kamera und Raum versinkt, damit man rundum hineinsehen kann
 const holz=(g,f)=>{const q=new THREE.Group();f(q);g.add(bake(q))},wand=(nx,nz)=>{const g=new THREE.Group();g.position.set(nx*3.95,0,nz*3.95);g.rotation.y=Math.atan2(-nx,-nz);room.add(g);ROOMW.push({g,nx,nz,k:1});return g};
 // hinten: Fenster und Lichterkette (Wandkoordinaten: +z zeigt in den Raum)
 for(const [nx,nz] of[[0,-1],[-1,0],[1,0],[0,1]]){const g=wand(nx,nz),tuer=nz===1,q=[];
  if(tuer){for(const s of[-1,1])q.push(mesh(rbox(3.1,3.2,.3,.05),roomWallMat,s*2.25,1.6,0));q.push(mesh(rbox(1.5,.98,.3,.03),roomWallMat,0,2.71,0))}else q.push(mesh(rbox(nx?7.6:7.6,3.2,.3,.05),roomWallMat,0,1.6,0));q.forEach(m=>{m.castShadow=false;g.add(m)});
  holz(g,b=>{b.add(mesh(rbox(7.9,.24,.42,.06),M(DWOOD),0,3.15,.03));if(nz)for(const x of[-3.7,3.7])b.add(mesh(rbox(.2,3.1,.38,.05),M(DWOOD),x,1.55,.05));
   if(nz===-1){b.add(mesh(rbox(.2,3.1,.38,.05),M(DWOOD),0,1.55,.05));mkString(b,V3(-3.6,2.95,.35),V3(0,2.95,.35),.22,7);mkString(b,V3(0,2.95,.35),V3(3.6,2.95,.35),.22,7);BULBS.length=0}
   if(nx)for(const s of[-1,1]){b.add(mesh(rbox(.72,.86,.05,.02),M(DWOOD),s*1.9,1.95,.17));b.add(mesh(rbox(.58,.72,.03,.01),M(['#f3dfba','#bfe0d0'][(s+1)/2]),s*1.9,1.95,.195));const f=flowerHead(['#f58a7c','#ffc84a'][(s+1)/2],1.1);f.rotation.x=PI/2;f.position.set(s*1.9,2.02,.215);b.add(f);b.add(mesh(rbox(.03,.26,.012,.005),M('#5f8f3a'),s*1.9,1.8,.212))}
   if(tuer){const d=M(DWOOD),w=M(WOOD);b.add(mesh(rbox(1.3,2.16,.1,.03),w,0,1.1,0));for(const x of[-.4,-.13,.14,.41])b.add(mesh(rbox(.02,2,.02,.004),d,x,1.1,.055));for(const y of[.5,1.62])b.add(mesh(rbox(1.2,.14,.05,.02),d,0,y,.065));for(const s of[-1,1])b.add(mesh(rbox(.17,2.3,.42,.05),d,s*.73,1.15,.02));b.add(mesh(rbox(1.75,.2,.46,.06),d,0,2.29,.03));b.add(mesh(sph(.055,14,10),M('#e8b04a',{roughness:.35}),.47,1.05,.12));
    b.add(mesh(rbox(1.5,.12,.08,.03),d,2.3,1.75,.19));[['#d5562f',.62],['#4f9d92',.5],['#f0c04a',.56]].forEach(([c,l],i)=>{const x=1.8+i*.5;b.add(mesh(cyl(.022,.022,.14,8),d,x,1.72,.26));const j=mesh(rbox(.3,l,.1,.05),fabric(c,'knit'),x,1.68-l/2,.28);b.add(j);b.add(mesh(sph(.075,12,10),fabric(c,'knit'),x,1.68,.28))})}});
  if(nz===-1)for(const s of[-1,1])holz(g,b=>{const q=new THREE.Group();q.position.set(s*1.9,1.85,.17);q.scale.set(1.9,1.65,1);woodWin(q,0,0,0);b.add(q)});
  if(tuer)holz(g,b=>{const q=new THREE.Group();q.position.set(-2.3,1.85,.17);q.scale.set(1.9,1.65,1);woodWin(q,0,0,0);b.add(q)});
  g.traverse(m=>{if(m.isMesh)m.castShadow=false})}
 // Sockelleisten bleiben immer stehen
 holz(room,b=>{const w=M(WOOD);b.add(mesh(rbox(7.9,.16,.36,.04),w,0,.08,-3.92));for(const s of[-1,1]){b.add(mesh(rbox(.36,.16,7.9,.04),w,s*3.92,.08,0));b.add(mesh(rbox(3.2,.16,.36,.04),w,s*2.36,.08,3.92))}});
 // Eingangsbereich: Steinboden mit Stufe, Fußmatte, Laternen, Blumen, Schuhe und Schirmständer
 holz(room,b=>{const st=['#d9c3a0','#cdb48d','#e2cfae','#c7ab86'],d=M(DWOOD),w=M(WOOD);b.add(mesh(rbox(1.6,.14,.5,.04),d,0,-.05,3.95));b.add(mesh(rbox(3.5,.24,1.75,.1),T('#a98a68','rock'),0,-.17,4.85));
  let k=0;for(let j=0;j<3;j++)for(let i=0;i<5;i++){const o=j%2?.17:0,x=-1.36+i*.66+o,W=i===4&&o?.4:.6;b.add(mesh(rbox(W,.06,.48,.025),T(st[(k++*7+j)%4],'rock'),x-(W<.6?.1:0),-.045,4.32+j*.53))}
  b.add(mesh(rbox(2,.16,.5,.06),T('#b89a76','rock'),0,-.25,5.9));
  b.add(mesh(rbox(1.15,.05,.7,.02),fabric('#c8623c','weave'),0,.005,4.62));b.add(mesh(rbox(.95,.05,.5,.02),fabric('#f3dfba','weave'),0,.01,4.62));{const f=flowerHead('#f58a7c',1.2);f.position.set(0,.04,4.62);b.add(f)}
  for(const s of[-1,1]){b.add(mesh(cyl(.2,.15,.3,18),T('#c8623c','clay'),s*1.42,.13,5.35));b.add(mesh(cyl(.22,.22,.06,18),T('#d5734a','clay'),s*1.42,.27,5.35));b.add(mesh(sph(.2,14,10),M('#6f9a3c'),s*1.42,.36,5.35));blooms(b,s*1.42,.5,5.35,.3,6);
   b.add(mesh(rbox(.22,.05,.22,.02),d,s*1.45,.01,4.25));b.add(mesh(rbox(.16,.24,.16,.02),lampMat,s*1.45,.16,4.25));for(const [x,z] of[[-1,-1],[1,-1],[-1,1],[1,1]])b.add(mesh(rbox(.03,.28,.03,.008),d,s*1.45+x*.085,.16,4.25+z*.085));b.add(mesh(cyl(.03,.16,.1,4),d,s*1.45,.34,4.25))}
  for(const [x,r] of[[-.98,.15],[-.8,.05]]){const q=mesh(sph(.09,14,10),T('#7a4326','leather'),x,.045,4.75);q.scale.set(.75,.65,1.45);q.rotation.y=r;b.add(q);const o=mesh(cyl(.055,.065,.14,14),T('#7a4326','leather'),x,.11,4.69);b.add(o)}
  b.add(mesh(cyl(.13,.11,.4,16),w,1,.17,4.7));for(const [c,x,z,a] of[['#4f9d92',.96,4.68,.12],['#e9b03c',1.05,4.73,-.14]]){const u=mesh(cyl(.045,.012,.62,12),fabric(c,'weave'),x,.42,z);u.rotation.z=a;b.add(u);b.add(mesh(sph(.028,10,8),d,x-Math.sin(a)*.34,.75,z))}});
 const vd=new THREE.Mesh(new THREE.BoxGeometry(60,40,60),new THREE.MeshBasicMaterial({color:0,side:THREE.BackSide,fog:false}));vd.position.y=10;room.add(vd)}
function updRoom(dt){const x=Math.sin(CAMR.yaw),z=Math.cos(CAMR.yaw);for(const w of ROOMW){const d=w.nx*x+w.nz*z;if(d>.36)w.on=0;else if(d<.26||w.on===undefined)w.on=1;w.k=camSnap?w.on:lerp(w.k,w.on,1-Math.exp(-dt*9));w.g.visible=w.k>.03;w.g.scale.y=Math.max(.03,w.k)}}
function drawPattern(x,s,a,b,k){x.fillStyle=a;x.fillRect(0,0,s,s);x.fillStyle=b;x.strokeStyle=b;
 if(k==='plaster'){const r=mulberry(3);x.globalAlpha=.35;for(let i=0;i<60;i++){x.fillStyle=i%2?b:'#ffffff';x.beginPath();x.ellipse(r()*s,r()*s,20+r()*50,10+r()*24,r()*PI,0,TAU);x.fill()}x.globalAlpha=1}
 if(k==='stripe')for(let i=0;i<s;i+=64)x.fillRect(i,0,28,s);
 if(k==='dots')for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.beginPath();x.arc(i*64+16+(j%2)*32,j*64+32,9,0,TAU);x.fill()}
 if(k==='wood'){for(let i=0;i<s;i+=64){x.fillRect(i,0,4,s)}x.globalAlpha=.25;for(let i=0;i<40;i++){x.fillRect((i*97)%s,(i*53)%s,3,60)}x.globalAlpha=1}
 if(k==='cloud')for(let i=0;i<9;i++){const cx=(i*173)%s,cy=(i*97)%s;x.beginPath();x.arc(cx,cy,26,0,TAU);x.arc(cx+28,cy+6,20,0,TAU);x.arc(cx-26,cy+8,18,0,TAU);x.fill()}
 if(k==='brick'){x.fillStyle=b;x.fillRect(0,0,s,s);x.fillStyle=a;for(let j=0;j<16;j++)for(let i=-1;i<5;i++)x.fillRect(i*128+(j%2)*64+4,j*32+4,120,24)}
 if(k==='plank'){for(let i=0;i<s;i+=64){x.fillRect(0,i,s,3);for(let j=0;j<3;j++)x.fillRect(((i*7+j*173)%s),i,3,64)}x.globalAlpha=.12;for(let i=0;i<60;i++)x.fillRect((i*131)%s,(i*61)%s,80,2);x.globalAlpha=1}
 if(k==='check')for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)x.fillRect(i*64,j*64,64,64);
 if(k==='soft'){x.globalAlpha=.4;for(let i=0;i<400;i++)x.fillRect((i*137)%s,(i*89)%s,3,3);x.globalAlpha=1}
 if(k==='tile'){for(let i=0;i<s;i+=64){x.fillRect(i,0,3,s);x.fillRect(0,i,s,3)}}}
function refreshRoom(){const wl=WALLS[S.room.wall%WALLS.length],fl=FLOORS[S.room.floor%FLOORS.length];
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
function rebuildPlayer(){if(P.ch){dyn.remove(P.ch);freeBaked(P.ch)}P.ch=buildChar(S.look,S.outfit);dyn.add(P.ch);setTool(P.tool)}
function setTool(k){P.tool=k;const arm=P.ch.userData.arms[0];const old=arm.getObjectByName('tool');if(old)arm.remove(old);if(!k)return;const t=mkTool(k);t.name='tool';t.position.set(0,-.375,.04);t.rotation.x=PI/2+.3;t.scale.setScalar(.85);arm.add(t)}
function swing(type,dur=.45,tool){P.act=type;P.actT=dur;P.actD=dur;if(tool)setTool(tool)}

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
addEventListener('keydown',e=>{if(e.code==='KeyQ')CAMR.yawT+=.25;if(e.code==='KeyE'&&GM.mode==='play'&&false)CAMR.yawT-=.25;if(e.code==='KeyR')CAMR.yawT-=.25});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.code]=1;if(['Space','KeyE','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)pressA()}if(e.code==='Escape')closeSheet();if(e.code==='Tab'&&GM.mode==='play'&&!uiBusy()){e.preventDefault();openPhone()}});
addEventListener('keyup',e=>{keys[e.code]=0});
$('#btnA').addEventListener('pointerdown',e=>{e.preventDefault();auInit();pressA()});
$('#phoneBtn').addEventListener('click',()=>{auInit();openPhone()});
$('#quest').addEventListener('click',()=>{$('#quest').classList.toggle('open');sfx('tick')});

// ================= Spielmodus =================
const GM={mode:'title',titleT:0};
function uiBusy(){return !$('#sheet').classList.contains('hide')||!$('#dlg').classList.contains('hide')}

// ================= Interaktion =================
const now=()=>Date.now();
const fruitReady=t=>(t.kind==='apple'||t.kind==='pear')&&now()-((S.res[t.id]||{}).f||0)>4*60e3;
function woodLeft(t){const r=S.res[t.id]||{};if(now()-(r.wt||0)>3*60e3)return 3;return 3-(r.w||0)}
function rockLeft(o){const r=S.res[o.id]||{};if(now()-(r.t||0)>3*60e3)return 3;return 3-(r.n||0)}
const avail=(o,ms)=>now()-((S.res[o.id]||{}).p||0)>ms;
function fwd(d=1){return[P.x+Math.sin(P.rot)*d,P.z+Math.cos(P.rot)*d]}
function findTarget(){
 let best=null,bs=1e9;const fx=Math.sin(P.rot),fz=Math.cos(P.rot);
 const con=(o,x,z,r,kind,label)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d>r)return;const dot=d<.05?1:(dx*fx+dz*fz)/d;if(dot<0&&d>.9)return;const sc=d-dot*.7;if(sc<bs){bs=sc;best={o,kind,label}}};
 if(DECO.on){if(!DECO.id)for(const p of W.placed)if((p.where==='in')===P.in)con(p,p.x,p.z,1.5+Math.max(p.w,p.d)*.3,'pickup','Aufheben');return best}
 if(P.in){con(null,RX,RZ+3.7,1.3,'exit','Rausgehen');if(W.pets)for(const p of W.pets)if(p.owner==='player')con(p,p.x,p.z,1.3,'pet','Streicheln');for(const p of W.placed)if(p.where==='in')furnCon(p,con);return best}
 for(const d of W.drops)con(d,d.x,d.z,1.15,'drop','Aufheben');if(best)return best;
 for(const n of Object.values(W.npcs))con(n,n.x,n.z,1.9,'npc','Sprechen');
 if(W.pets)for(const p of W.pets)if(!p.def.sit)con(p,p.x,p.z,1.3,'pet','Streicheln');
 for(const t of W.trees){const fr=fruitReady(t);if(fr)con(t,t.x,t.z,2.0,'tree','Schütteln');else if(S.tools.axe)con(t,t.x,t.z,2.0,'chop','Holz hacken')}
 if(S.tools.axe)for(const r of W.rocks)con(r,r.x,r.z,1.9,'rock','Stein klopfen');
 for(const f of W.flowers)if(f.g.visible)con(f,f.x,f.z,1,'flower','Pflücken');
 for(const w of W.weeds)if(w.g.visible)con(w,w.x,w.z,1,'weed','Ausreißen');
 for(const s of W.shells)if(s.g.visible)con(s,s.x,s.z,1,'shell','Aufheben');
 if(S.tools.net)for(const b of W.bflies)con(b,b.x,b.z,1.7,'bfly','Fangen');
 const hd=[POS.house[0],POS.house[1]+2];con(null,hd[0],hd[1],1.4,'door',S.built.house?'Eintreten':'Ins Zelt schauen');
 con(null,POS.board[0],POS.board[1],1.7,'board','Lesen');
 if(S.built.shop){con(null,POS.shop[0],POS.shop[1]+1.3,1.4,'shop','Einkaufen');con(null,POS.salon[0],POS.salon[1]+2,1.4,'salon','Salon betreten')}
 con(null,LH[0],LH[1],2.9,'lh','Ansehen');
 for(const v of S.villagers)con(v,POS[v][0],POS[v][1]+2,1.3,'vdoor','Anklopfen');
 for(const p of W.placed)if(p.where==='out')furnCon(p,con);
 if(!best&&S.tools.rod&&FISH.ph==='idle'){const [ax,az]=fwd(2.6);if(edge(ax,az)<-.55&&(edge(P.x,P.z)<2.8||onBridge(P.x,P.z)))best={kind:'fish',label:'Angeln'}}
 return best}
function furnCon(p,con){const f=FURN[p.o.id];const lbl=f.seat?(p.o.id==='bed'?'Hinlegen':'Hinsetzen'):p.o.id==='radio'?'Musik':p.o.id==='campfire'?'Wärmen':p.o.id==='dresser'?'Umziehen':'Ansehen';if(f.flat)return;con(p,p.x,p.z,1.2+Math.max(p.w,p.d)*.35,'furn',lbl)}
let TGT=null;
function pressA(){
 if(GM.mode!=='play')return;
 if(!$('#dlg').classList.contains('hide')){dlgTap();return}
 if(uiBusy()||FEST.on&&FEST.lock)return;
 if(FISH.ph!=='idle'){fishPress();return}
 if(P.sit){P.sit=null;return}
 if(DECO.on){if(DECO.id)decoPlace();else if(TGT&&TGT.kind==='pickup')decoPickup(TGT.o);return}
 const t=TGT;if(!t)return;faceTo(t);
 const K=t.kind,o=t.o;
 if(K==='drop'){const near=W.drops.filter(d=>Math.hypot(d.x-o.x,d.z-o.z)<1.3);near.forEach(d=>{dyn.remove(d.m);give(d.k,1);});W.drops=W.drops.filter(d=>!near.includes(d));sfx('pick');swing('pick',.3);}
 else if(K==='npc')talkNPC(o);
 else if(K==='pet'){if(o.pet>0)return;P.rot=Math.atan2(o.x-P.x,o.z-P.z);swing('stroke',2.6);o.pet=2.6;const t=o.def.type;sfx({dog:'wuff',cat:'schnurr',rabbit:'pop'}[t]);toastText(`${o.name} ${t==='dog'?pick(['wedelt fröhlich mit dem Schwanz!','bellt begeistert: Wuff!','will mit dir spielen!']):t==='cat'?pick(['schnurrt zufrieden.','reibt sich an deinem Bein.','blinzelt dich verschlafen an.']):pick(['hoppelt vergnügt im Kreis.','wackelt mit der Nase.','kuschelt sich an dich.'])}`)}
 else if(K==='tree'){o.shake=.7;swing('push',.4);sfx('rustle');const ts=o.g.scale.x;bits(o.x,2.2*ts,o.z,'#a3bd4c',9);
  o.fr.forEach(f=>f.visible=false);for(let i=0;i<6;i++){const a=i/6*TAU+rnd(),r=1.1+rnd()*.5;dropItem(o.kind,o.x+Math.cos(a)*r,o.z+Math.sin(a)*r,.25+i*.06)}S.res[o.id]=Object.assign(S.res[o.id]||{},{f:now()});save()}
 else if(K==='chop'){const l=woodLeft(o);swing('chop',.45,'axe');o.shake=.35;sfx('chop');bits(o.x,1.2,o.z,'#c89460',6,{sp:.6,up:1,g:-6,life:.6});
  if(l<=0){toastText('Dieser Baum braucht etwas Ruhe.');return}const r=S.res[o.id]||{};if(now()-(r.wt||0)>3*60e3){r.w=0;r.wt=now()}r.w=(r.w||0)+1;S.res[o.id]=r;const a=rnd()*TAU;dropItem('wood',o.x+Math.cos(a)*1.1,o.z+Math.sin(a)*1.1,.1);save()}
 else if(K==='rock'){const l=rockLeft(o);swing('chop',.45,'axe');sfx('clink');o.hit=.3;sparkle(o.x,.6,o.z,'#ffffff',5);if(l<=0){toastText('Der Stein ist erst mal erschöpft.');return}
  const r=S.res[o.id]||{};if(now()-(r.t||0)>3*60e3){r.n=0;r.t=now()}r.n=(r.n||0)+1;S.res[o.id]=r;const a=rnd()*TAU;dropItem('stone',o.x+Math.cos(a)*1.2,o.z+Math.sin(a)*1.2,.1);save()}
 else if(K==='flower'){o.g.visible=false;S.res[o.id]={p:now()};give('flower');swing('pick',.3);sfx('pick');sparkle(o.x,.4,o.z,'#ffd6f0',6)}
 else if(K==='shell'){o.g.visible=false;S.res[o.id]={p:now()};give('shell');swing('pick',.3);sfx('pick');sparkle(o.x,.2,o.z)}
 else if(K==='weed'){o.g.visible=false;S.res[o.id]={p:now()};S.stats.weeds++;give('weed');swing('pick',.35);sfx('pop');bits(o.x,.3,o.z,'#4f8a34',6,{sp:.4,up:1,g:-5,life:.7});updQuest()}
 else if(K==='bfly'){swing('net',.5,'net');sfx('whoosh');if(rnd()<.82){const it=ITEMS[o.sp];dyn.remove(o.m);W.bflies=W.bflies.filter(b=>b!==o);setTimeout(spawnBfly,25000);give(o.sp,1,true);S.stats.bugs++;sparkle(o.x,o.y,o.z,'#fff6b0',12);setTimeout(()=>{sfx('fanfare');toast(o.sp,`Du hast ${it.a} ${it.n} gefangen!`,1)},350)}else{o.flee=2;toastText('Oh, entwischt!')}}
 else if(K==='door'){if(S.built.house)enterHouse();else dialog([L0('Dein Zelt. Gemütlich, aber ein bisschen eng. Bald wird hier ein richtiges Haus stehen!')])}
 else if(K==='exit')exitHouse();
 else if(K==='board')openBoard();
 else if(K==='shop'){talkNPC(W.npcs.kiki)}
 else if(K==='salon')openSalon();
 else if(K==='lh')dialog([L0(S.built.lh?'Der Leuchtturm strahlt wieder. Nachts leuchtet seine Lampe warm über die Insel.':'Der alte Leuchtturm ist verfallen. Moos wächst zwischen den Steinen.')]);
 else if(K==='vdoor'){const d=NPCDEF[o];dialog([L0(`Das Haus von ${d.n}. Es duftet nach frisch gewaschener Wäsche.`)])}
 else if(K==='furn')useFurn(o);
 else if(K==='fish')fishCast();
}
function faceTo(t){let x,z;if(t.o&&t.o.x!==undefined){x=t.o.x;z=t.o.z}else return;const a=Math.atan2(x-P.x,z-P.z);if(Math.hypot(x-P.x,z-P.z)>.1)P.rot=a}
function dropItem(k,x,z,delay=0){if(walkE(x,z)<.2&&!P.in){x=lerp(x,P.x,.6);z=lerp(z,P.z,.6)}const m=k==='wood'?mkLog():k==='stone'?mkStone():mkFruit(k);m.scale.setScalar(k==='apple'||k==='pear'?.9:1);m.position.set(x,hAt(x,z)+2,z);m.rotation.y=rnd()*TAU;dyn.add(m);W.drops.push({k,x,z,m,t:-delay,y0:hAt(x,z)})}
function useFurn(p){const id=p.o.id,f=FURN[id];
 if(f.seat){P.sit={y:f.seat,x:p.x,z:p.z,rot:-p.o.r*PI/2,lie:id==='bed'};sfx('pop');return}
 if(id==='radio'){S.music=S.music?0:1;save();toastText(S.music?'Das Radio spielt eine sanfte Melodie.':'Das Radio ist jetzt still.');return}
 if(id==='dresser'){openWardrobe();return}
 if(id==='campfire'){dialog([L0('Du wärmst dir die Hände am knisternden Feuer. Herrlich!')]);return}
 if(id==='aquarium'){dialog([L0('Die kleinen Fische ziehen gemächlich ihre Runden. Wie beruhigend.')]);return}
 dialog([L0(`${f.n} – das hast du wirklich schön platziert!`)])}

// ================= Angeln =================
const FISH={ph:'idle',t:0,bob:null,line:null,x:0,z:0};
function fishCast(){const [ax,az]=fwd(2.5);FISH.x=ax;FISH.z=az;FISH.ph='wait';FISH.t=1.8+rnd()*3.6;setTool('rod');swing('cast',.4);sfx('whoosh');
 const b=new THREE.Group();b.add(mesh(sph(.08,12,10),M('#ff4f4f',{roughness:.3}),0,.04,0,false));const w=mesh(geo('bobw',()=>new THREE.SphereGeometry(.081,12,8,0,TAU,PI/2,PI/2)),M('#ffffff'),0,.04,0,false);b.add(w);b.position.set(ax,.02,az);dyn.add(b);FISH.bob=b;
 const lg=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);FISH.line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));dyn.add(FISH.line);setTimeout(()=>splash(ax,az),300)}
function fishEnd(){FISH.ph='idle';if(FISH.bob)dyn.remove(FISH.bob);if(FISH.line)dyn.remove(FISH.line);FISH.bob=FISH.line=null;$('#bang').classList.add('hide');setTool(null)}
function fishPress(){if(FISH.ph==='wait'){toastText('Zu früh gezogen! Der Fisch hat sich erschreckt.');fishEnd();return}
 if(FISH.ph==='bite'){const pool=Object.keys(ITEMS).filter(k=>ITEMS[k].cat==='fish');const tot=pool.reduce((a,k)=>a+ITEMS[k].w,0);let r=rnd()*tot,id=pool[0];for(const k of pool){r-=ITEMS[k].w;if(r<=0){id=k;break}}
  splash(FISH.x,FISH.z);swing('reel',.5);fishEnd();give(id,1,true);S.stats.fish++;sfx('fanfare');const it=ITEMS[id];toast(id,`Du hast ${it.a} ${it.n} geangelt!`,1);
  const fm=mkFish(id);fm.position.set(P.x,hAt(P.x,P.z)+1.9,P.z);dyn.add(fm);let t=0;const iv=setInterval(()=>{t+=.05;fm.rotation.y+=.25;fm.position.y+=Math.sin(t*3)*.01;if(t>1.8){clearInterval(iv);dyn.remove(fm)}},50);updQuest();save()}}
function updFish(dt){if(FISH.ph==='idle')return;if(IN.m>.3||movingKeys()){fishEnd();return}
 const b=FISH.bob;FISH.t-=dt;const tip=new THREE.Vector3();const tl=P.ch.getObjectByName('tool');if(tl){tl.localToWorld(tip.set(0,1.3,0))}
 const pos=FISH.line.geometry.attributes.position;pos.setXYZ(0,tip.x,tip.y,tip.z);pos.setXYZ(1,b.position.x,b.position.y+.05,b.position.z);pos.needsUpdate=true;
 if(FISH.ph==='wait'){b.position.y=.02+Math.sin(U.t.value*3)*.02;if(FISH.t<1.2&&FISH.t>1.1&&rnd()<.5)b.position.y-=.05;if(FISH.t<=0){FISH.ph='bite';FISH.t=.95;sfx('plop');splash(FISH.x,FISH.z);$('#bang').classList.remove('hide')}}
 else if(FISH.ph==='bite'){b.position.y=-.12+Math.sin(U.t.value*30)*.03;const v=b.position.clone();v.y+=.6;v.project(cam);const bg=$('#bang');bg.style.left=(v.x*.5+.5)*VIEW.w+'px';bg.style.top=(-v.y*.5+.5)*VIEW.h+'px';if(FISH.t<=0){toastText('Der Fisch ist entwischt...');fishEnd()}}}
const movingKeys=()=>keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight;

// ================= Schmetterlinge =================
function spawnBfly(){if(W.bflies.length>=7)return;const pool=Object.keys(ITEMS).filter(k=>ITEMS[k].cat==='bug');const tot=pool.reduce((a,k)=>a+ITEMS[k].w,0);let r=rnd()*tot,sp=pool[0];for(const k of pool){r-=ITEMS[k].w;if(r<=0){sp=k;break}}
 const f=pick(W.flowers);if(!f)return;const m=mkBfly(sp);dyn.add(m);W.bflies.push({sp,m,x:f.x,z:f.z,y:1,hx:f.x,hz:f.z,t:rnd()*10,flee:0})}
function updBflies(dt,night){for(const b of W.bflies){b.t+=dt;const sp=b.flee>0?4:.9;b.flee-=dt;
 const tx=b.hx+Math.sin(b.t*.37)*2.6+Math.sin(b.t*1.3)*.4,tz=b.hz+Math.cos(b.t*.29)*2.6;const px=b.x,pz=b.z;b.x=lerp(b.x,tx,dt*sp*.8);b.z=lerp(b.z,tz,dt*sp*.8);if(b.flee>0){b.x+=(b.x-P.x)*dt*1.5;b.z+=(b.z-P.z)*dt*1.5}
 b.y=hAt(b.x,b.z)+.9+Math.sin(b.t*2.1)*.35+(b.flee>0?1:0);b.m.position.set(b.x,b.y,b.z);b.m.rotation.y=Math.atan2(b.x-px,b.z-pz);const f=Math.sin(b.t*18)*.9;b.m.userData.wings[0].rotation.z=f;b.m.userData.wings[1].rotation.z=-f;b.m.visible=!night}}

// ================= Haus betreten =================
function enterHouse(){fade(()=>{P.in=true;P.x=RX;P.z=RZ+2.8;P.rot=PI;camSnap=1;CAMR.yaw=CAMR.yawT=0;CAMR.pitch=CAMR.pitchT=.8;$('#dWall').classList.toggle('hide',!DECO.on);$('#dFloor').classList.toggle('hide',!DECO.on)});sfx('door')}
function exitHouse(){fade(()=>{P.in=false;P.x=POS.house[0];P.z=POS.house[1]+2.4;P.rot=0;camSnap=1;CAMR.yaw=CAMR.yawT=0;CAMR.pitch=CAMR.pitchT=.8;$('#dWall').classList.add('hide');$('#dFloor').classList.add('hide')});sfx('door')}
let fadeEl=null;function fade(mid){if(!fadeEl){fadeEl=document.createElement('div');fadeEl.style.cssText='position:fixed;inset:0;background:#2a2018;opacity:0;pointer-events:none;transition:opacity .28s;z-index:35';$('#stage').appendChild(fadeEl)}fadeEl.style.opacity=1;P.lock=1;setTimeout(()=>{mid();setTimeout(()=>{fadeEl.style.opacity=0;P.lock=0},120)},300)}

// ================= Deko-Modus =================
const DECO={on:false,id:null,r:0,ghost:null,cells:null,ok:false};
const ghostOk=new THREE.MeshStandardMaterial({color:C('#7dffcf'),transparent:true,opacity:.55,emissive:C('#3fbf9b'),emissiveIntensity:.3,depthWrite:false});
const ghostBad=new THREE.MeshStandardMaterial({color:C('#ff8a8a'),transparent:true,opacity:.5,emissive:C('#ff4f4f'),emissiveIntensity:.3,depthWrite:false});
const cellMark=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false}));cellMark.visible=false;scene.add(cellMark);
function decoStart(id){closeSheet();DECO.on=true;$('#deco').classList.remove('hide');$('#dWall').classList.toggle('hide',!P.in);$('#dFloor').classList.toggle('hide',!P.in);decoSel(id||null);if(!id&&!Object.keys(S.inv).some(k=>FURN[k]))toastText('Du hast noch keine Möbel. Kikis Laden hilft!')}
function decoSel(id){if(DECO.ghost){dyn.remove(DECO.ghost);DECO.ghost=null}DECO.id=id&&inv(id)>0?id:null;cellMark.visible=false;
 if(DECO.id){const g=mkFurn(DECO.id);g.traverse(o=>{if(o.isMesh){o.material=ghostOk;o.castShadow=false}if(o.isSprite){o.visible=false;const i=nightGlows.indexOf(o);if(i>=0)nightGlows.splice(i,1)}});dyn.add(g);DECO.ghost=g}
 $('#dCur').innerHTML=DECO.id?`<img src="${thumb(DECO.id)}" alt="">${esc(FURN[DECO.id].n)}`:'<span style="padding:0 6px">Nichts gewählt</span>'}
function decoEnd(){DECO.on=false;decoSel(null);$('#deco').classList.add('hide')}
function updDeco(){if(!DECO.on||!DECO.id||!DECO.ghost)return;const f=FURN[DECO.id];const w=DECO.r%2?f.fp[1]:f.fp[0],d=DECO.r%2?f.fp[0]:f.fp[1];
 let [ax,az]=fwd(1.1+Math.max(w,d)*.5);if(P.in){ax-=RX;az-=RZ}const cx=Math.round(ax-(w-1)/2),cz=Math.round(az-(d-1)/2);
 const cs=cellsFor(cx,cz,f.fp,DECO.r).c;const occ=new Set();(P.in?S.room.items:S.outdoor).forEach(o=>cellsFor(o.x,o.z,FURN[o.id].fp,o.r).c.forEach(c=>occ.add(c+'')));
 let ok=true;for(const c of cs){if(occ.has(c+''))ok=false;if(P.in){if(Math.abs(c[0])>3||Math.abs(c[1])>3||(c[0]===0&&c[1]===3))ok=false}else{if(edge(c[0],c[1])<3.2||onBridge(c[0],c[1]))ok=false;for(const k of col)if(Math.hypot(k.x-c[0],k.z-c[1])<k.r+.5)ok=false;if(Math.hypot(c[0],c[1]+1.5)<PR+.1)ok=false}}
 const mx=cx+(w-1)/2,mz=cz+(d-1)/2,wx=P.in?RX+mx:mx,wz=P.in?RZ+mz:mz;DECO.ghost.position.set(wx,P.in?0:hAt(wx,wz),wz);DECO.ghost.rotation.y=-DECO.r*PI/2;DECO.cx=cx;DECO.cz=cz;DECO.ok=ok;
 const m=ok?ghostOk:ghostBad;DECO.ghost.traverse(o=>{if(o.isMesh)o.material=m});cellMark.visible=true;cellMark.scale.set(w,1,d);cellMark.position.set(wx,(P.in?0:hAt(wx,wz))+.04,wz);cellMark.material.color.copy(ok?C('#ffffff'):C('#ff9a9a'))}
function decoPlace(){if(!DECO.ok){toastText('Hier ist kein Platz.');sfx('no');return}const o={id:DECO.id,x:DECO.cx,z:DECO.cz,r:DECO.r};(P.in?S.room.items:S.outdoor).push(o);take(DECO.id);refreshPlaced();if(!P.in)staticColPlaced();sfx('place');sparkle(DECO.ghost.position.x,.5,DECO.ghost.position.z,'#fff6b0',14);const id=DECO.id;decoSel(inv(id)>0?id:null);updQuest();save()}
function decoPickup(p){const arr=p.where==='in'?S.room.items:S.outdoor;const i=arr.indexOf(p.o);if(i<0)return;arr.splice(i,1);give(p.o.id,1);refreshPlaced();staticColPlaced();sfx('pick');updQuest();save()}
let placedCol=[];function staticColPlaced(){placedCol=[];for(const p of W.placed){if(FURN[p.o.id].flat)continue;const {c}=cellsFor(p.o.x,p.o.z,FURN[p.o.id].fp,p.o.r);c.forEach(([x,z])=>placedCol.push({x:p.where==='in'?RX+x:x,z:p.where==='in'?RZ+z:z,r:.42}))}}
$('#dRot').onclick=()=>{DECO.r=(DECO.r+1)%4;sfx('tick')};$('#dDone').onclick=decoEnd;$('#dPick').onclick=()=>openFurnPicker();
$('#dWall').onclick=()=>{S.room.wall=(S.room.wall+1)%WALLS.length;refreshRoom();toastText('Tapete: '+WALLS[S.room.wall].n);save()};
$('#dFloor').onclick=()=>{S.room.floor=(S.room.floor+1)%FLOORS.length;refreshRoom();toastText('Boden: '+FLOORS[S.room.floor].n);save()};

// ================= Dialog =================
const DLG={seq:[],i:0,end:null,typing:false,full:'',n:0,who:null};
const L0=t=>({w:null,t});const Lw=(w,t,ch)=>({w,t,ch});
function dialog(seq,end){DLG.seq=seq;DLG.i=0;DLG.end=end;$('#dlg').classList.remove('hide');showLine()}
function showLine(){const l=DLG.seq[DLG.i];const d=l.w&&NPCDEF[l.w];DLG.who=l.w;$('#dname').textContent=d?d.n:(l.w==='me'?S.name:'');$('#dname').style.display=l.w?'':'none';$('#dname').style.background=d?d.col:'#ff8a5c';
 DLG.full=l.t.replace('{name}',S.name).replace('{neu}',{m:'unser neuer Inselbewohner',w:'unsere neue Inselbewohnerin',d:'die neue Person auf unserer Insel'}[S.look.g||'d']);DLG.n=0;DLG.typing=true;$('#dtext').textContent='';$('#dch').innerHTML='';$('#dnext').style.display='none'}
function updDlg(dt){if(!DLG.typing)return;const before=Math.floor(DLG.n);DLG.n+=dt*48;const k=Math.floor(DLG.n);if(k!==before&&k%2===0&&DLG.who)voice(NPCDEF[DLG.who]?NPCDEF[DLG.who].pitch:420);$('#dtext').textContent=DLG.full.slice(0,k);if(k>=DLG.full.length)finishLine()}
function finishLine(){DLG.typing=false;$('#dtext').textContent=DLG.full;const l=DLG.seq[DLG.i];if(l.ch){$('#dch').innerHTML=l.ch.map((c,i)=>`<button data-i="${i}">${esc(c[0])}</button>`).join('');$('#dch').querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();const c=l.ch[+b.dataset.i];sfx('tick');closeDlg();c[1]&&c[1]()})}else $('#dnext').style.display=''}
function dlgTap(){if(DLG.typing){finishLine();return}const l=DLG.seq[DLG.i];if(l.ch)return;DLG.i++;sfx('tick');if(DLG.i>=DLG.seq.length){const e=DLG.end;closeDlg();e&&e()}else showLine()}
function closeDlg(){$('#dlg').classList.add('hide');DLG.typing=false}
$('#dlg').addEventListener('pointerdown',e=>{if(e.target.closest('#dch'))return;e.preventDefault();dlgTap()});

// ================= Story =================
const holmChat=['Ist das nicht ein herrlicher Tag auf Lumina? Kauz findet das auch – stimmt’s, Kauz? „Hu-huu!“','Kauz und ich passen schon seit vierzig Jahren auf diese Insel auf.','Man sagt, weit draußen im Meer schwimmen Thunfische. Riesige!','Wenn du nicht weiterweißt, schau auf dein Muschelfon. Da steht dein Auftrag.','Ich habe früher Sterne gezählt. Bei 4.812 bin ich eingeschlafen.','Am Schwarzen Brett hängen immer Wünsche der Inselbewohner. Schau ruhig mal vorbei!'];
const CHAT={mira:['Hihi, hast du die Blumen am Strand gesehen? So hübsch!','Ich backe heute Möhrenkuchen. Möchtest du später ein Stück?','Dein Outfit steht dir richtig gut, {name}!','Ich hab mir vorgenommen, jeden Tag eine Blume zu malen.'],
 bruno:['Hmpf. ... Na gut. Schön, dich zu sehen.','Ich hab heute drei Bäume gezählt. Sind alle noch da.','Angeln ist gut für die Nerven. Probier’s mal.','Wenn du Holz brauchst: Bäume ohne Früchte geben mehr her.'],
 pip:['Juhuu! Das Lichterfest war der Wahnsinn!','Ich liebe das Meer! Am liebsten würde ich den ganzen Tag schwimmen.','Wusstest du, dass Kugelfische sich aufblasen können? Puff!','Komm mich mal besuchen, {name}! Ich hab ein Aquarium-Poster!']};
const STORY=[
 {t:'Willkommen auf Lumina',d:'Sprich mit Holm auf dem Platz in der Inselmitte.',who:'holm',
  done:['Ah, da bist du ja! Du musst {name} sein – {neu}! Willkommen auf Lumina!','Ich bin Holm, und die kleine Eule, die hier neben mir flattert, ist Kauz. Sag Hallo, Kauz! „Hu-huu!“','Ich kümmere mich hier um... nun ja, um so ziemlich alles.','Die Insel ist ein wenig verwildert. Aber gemeinsam machen wir sie wieder richtig gemütlich!','Hier, nimm diese Werkzeuge: eine Axt, eine Angel und einen Kescher.','Und 500 Taler Startgeld. Dein Zelt steht schon dort drüben im Westen.'],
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
function completeStep(who){const s=cur();dialog(s.done.map(t=>Lw(who,t)),()=>{if(s.take)for(const k in s.take)take(k,s.take[k]);s.fx&&s.fx();S.story++;save();sfx('fanfare');updQuest();
  const n=cur();setTimeout(()=>toastText('Neuer Hauptauftrag: '+n.t,1),300)})}
function talkNPC(n){const id=n.id,s=cur();n.talk=3;sfx('tick');
 if(id==='alma'){dialog([Lw('alma',pick(['Willkommen im Salon Alma! Lust auf einen neuen Look, {name}?','Oh, deine Haare haben heute so viel Volumen! Komm rein, Schätzchen.','Jeden Tag kommen neue Trendfrisuren rein. Schau immer mal wieder vorbei!']))],openSalon);return}
 if(id==='kiki'){dialog([Lw('kiki',pick(['Willkommen in Kikis Laden! Schau dich ruhig um.','Hallöchen! Heute ist alles frisch eingetroffen. Mango hat schon alles probegelegen.','Schön, dass du da bist, {name}!']))],openShop);return}
 if(s.who===id&&!s.final){if(s.fest){dialog([Lw('holm','Alle sind versammelt. Bist du bereit für das Lichterfest?',[['Los geht’s!',startFest],['Gleich',()=>{}]])]);return}
  if(S.story===0||stepOk(s)){completeStep(id);return}
  const miss=s.prog().filter(([c,m])=>c<m).map(([c,m,l])=>`${l}: ${Math.min(c,m)}/${m}`).join(', ');dialog([Lw(id,`Du brauchst noch etwas mehr. ${miss}.`),Lw(id,s.hint||'Ich glaube an dich!')]);return}
 if(id==='holm'){const night=dayV<.3;dialog([Lw('holm',night?'Nachts ist Kauz am wachsten – und ich leider auch. Die Sterne sind wunderschön heute.':pick(holmChat))]);return}
 // Dorfbewohner: Wünsche
 const q=S.vreq[id];
 if(q&&q.it){if(qHave(q)>=q.n){dialog([Lw(id,`Oh, hast du ${q.n}× ${qName(q)} für mich?`,[['Ja, hier!',()=>{qTake(q);addMoney(q.rw);S.vreq[id]={cd:now()};const g=q.gift?giftRandom():null;dialog([Lw(id,`Danke, danke! Hier sind ${q.rw} Taler${g?' und ein kleines Geschenk':''} für dich!`)]);sfx('coin');save()}],['Noch nicht',()=>{}]])]);return}
  dialog([Lw(id,`Ich wünsche mir immer noch ${q.n}× ${qName(q)}. Kein Stress!`)]);return}
 if((!q||now()-(q.cd||0)>90e3)&&rnd()<.6){const nq=genQuest();S.vreq[id]=nq;save();dialog([Lw(id,pick(CHAT[id])),Lw(id,`Sag mal... könntest du mir ${nq.n}× ${qName(nq)} besorgen? Ich gebe dir ${nq.rw} Taler dafür!`)]);return}
 dialog([Lw(id,pick(CHAT[id]))])}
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
 const pts=[[LH[0]+3,LH[1]+6],[LH[0]-3,LH[1]+6],[LH[0],LH[1]+8],[LH[0]+5,LH[1]+8]];['holm',...S.villagers].forEach((k,i)=>{const n=W.npcs[k];if(n){n.fest=pts[i%4]}});if(S.built.shop&&W.npcs.kiki)W.npcs.kiki.fest=null}
function updFest(dt){if(!FEST.on)return;FEST.t+=dt;if(Math.random()<dt*2.4&&FEST.t<24){const x=LH[0]+(rnd()-.5)*16,z=LH[1]+1+rnd()*7,y=6.5+rnd()*4;firework(x,y,z);spark(x,1,z,'#ffe27a',{vy:y*1.1,g:-1,life:.8,s:.5})}
 if(FEST.t>26){FEST.on=false;for(const n of Object.values(W.npcs))n.fest=null;S.villagers.includes('pip')||S.villagers.push('pip');refreshBuildings();
  dialog([Lw('holm','Was für ein wundervolles Fest! Lumina strahlt wieder – und das verdanken wir dir, {name}.'),Lw('holm','Als Dank bekommst du die Festkrone, das Festgewand, eine Sternlaterne, die Flechtzopf-Frisur und 3.000 Taler!'),Lw('pip','Juhuu! Ich bin Pip! Ich hab das Feuerwerk vom Boot aus gesehen und musste einfach herziehen!'),Lw('holm','Die Insel gehört jetzt euch allen. Genieß dein Inselleben!')],()=>{S.clothes.push('hat:crown','top:festive');S.hairs.includes('flecht')||S.hairs.push('flecht');give('starlamp',1,true);addMoney(3000);S.story++;save();updQuest();sfx('fanfare');toast('hat:crown','Festkrone & Festgewand erhalten!',1)})}}

// ================= HUD & Toasts =================
function toast(k,txt,big){const d=document.createElement('div');d.className='toast'+(big?' big':'');d.innerHTML=`<img src="${thumb(k)}" alt="">${esc(txt)}`;$('#toasts').appendChild(d);setTimeout(()=>d.remove(),big?3200:1900);if(!big)sfx('pick')}
function toastText(txt,big){const d=document.createElement('div');d.className='toast'+(big?' big':'');d.style.paddingLeft='16px';d.textContent=txt;$('#toasts').appendChild(d);setTimeout(()=>d.remove(),big?3200:2200)}
const DAYS=['So','Mo','Di','Mi','Do','Fr','Sa'],MON=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
function updHud(){$('#mval').textContent=S.money.toLocaleString('de-DE');const d=new Date();$('#ctime').textContent=d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});$('#cdate').textContent=`${DAYS[d.getDay()]}, ${d.getDate()}. ${MON[d.getMonth()]}`}
function updQuest(){const s=cur();$('#qt').textContent=s.t;$('#qp').innerHTML=s.prog?s.prog().map(([c,m,l])=>`<div class="${c>=m?'ok':''}">${c>=m?'✓':'•'} ${esc(l)}: ${Math.min(c,m)}/${m}</div>`).join(''):esc(s.d);
 $('#pdot').classList.toggle('hide',!(s.prog&&stepOk(s))&&!S.board.some(q=>qHave(q)>=q.n))}

// ================= Menüs =================
function openSheet(t,html,mount){$('#shX').classList.remove('hide');$('#shT').textContent=t;$('#shB').innerHTML=html;$('#sheet').classList.remove('hide');mount&&mount($('#shB'));sfx('open')}
function closeSheet(){if(GM.mode==='create')return;$('#sheet').classList.add('hide')}
$('#shX').onclick=closeSheet;$('#sheet').addEventListener('pointerdown',e=>{if(e.target.id==='sheet')closeSheet()});
const ICONS={bag:'<path d="M6 8h12l-1.2 12H7.2z"/><path d="M9 8a3 3 0 0 1 6 0"/>',list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
 shirt:'<path d="M8 4 4 7l2 4 2-1v10h8V10l2 1 2-4-4-3c-.8 1.8-2.2 2.6-4 2.6S8.8 5.8 8 4z"/>',sofa:'<path d="M4 11v6h16v-6M6 11V8h12v3M3 11h3v4H3zM18 11h3v4h-3zM5 17v2M19 17v2"/>',
 map:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 paw:'<circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="6.5" r="1.8"/><circle cx="17" cy="9" r="1.8"/><path d="M8 16c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5c0 1.6-1.2 2.5-2.5 2.5h-3C9.2 18.5 8 17.6 8 16z"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14"/><circle cx="12" cy="17.2" r=".6"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>'};
const svgI=(k)=>`<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>`;
function openPhone(){if(GM.mode!=='play'||!$('#dlg').classList.contains('hide'))return;const apps=[['bag','Rucksack','#e69a3c',openInv],['list','Aufträge','#4fa894',openQuests],['shirt','Garderobe','#e5788c',openWardrobe],['paw','Haustier','#b9743c',openPetApp],['sofa','Deko','#d5592f',()=>decoStart()],['book','Sammlung','#c9666a',openDex],['map','Karte','#7f9f38',openMap],['gear','Optionen','#9a7a5c',openSettings],['help','Hilfe','#d9a441',openHelp]];
 openSheet('Muschelfon',`<div class="apps">${apps.map((a,i)=>`<button class="app" data-i="${i}"><i style="background:${a[2]}">${svgI(a[0])}</i>${a[1]}</button>`).join('')}</div><div class="card" style="margin-top:8px"><h3>${esc(S.name)}</h3><p>${{m:'Bewohner von Lumina',w:'Bewohnerin von Lumina',d:'Lebt auf Lumina'}[S.look.g||'d']} · ${S.stats.fish} Fische geangelt · ${S.stats.bugs} Schmetterlinge gefangen</p></div>`,b=>b.querySelectorAll('.app').forEach(el=>el.onclick=()=>{sfx('tick');apps[+el.dataset.i][3]()}))}
function slot(k,cnt,extra='',on=''){return `<button class="slot ${on}" data-k="${esc(k)}"><img src="${thumb(k)}" alt="">${esc(itemName(k))}${cnt>1?`<span class="n">${cnt}</span>`:''}${extra}</button>`}
function openInv(){const cats=[['res','Rohstoffe'],['fish','Fische'],['bug','Schmetterlinge']];let h='';
 const tools=Object.keys(S.tools);if(tools.length)h+=`<div class="sec">Werkzeuge</div><div class="grid">${tools.map(t=>`<div class="slot"><img src="${thumb('tool:'+t)}" alt="">${{axe:'Axt',rod:'Angel',net:'Kescher'}[t]}</div>`).join('')}</div>`;
 for(const [c,n] of cats){const ks=Object.keys(S.inv).filter(k=>ITEMS[k]&&ITEMS[k].cat===c);if(ks.length)h+=`<div class="sec">${n}</div><div class="grid">${ks.map(k=>slot(k,S.inv[k])).join('')}</div>`}
 const fs=Object.keys(S.inv).filter(k=>FURN[k]);if(fs.length)h+=`<div class="sec">Möbel & Deko <small style="font:700 13px Nunito;color:var(--ink2)">– antippen zum Platzieren</small></div><div class="grid">${fs.map(k=>slot(k,S.inv[k])).join('')}</div>`;
 if(!h)h='<div class="card"><p>Dein Rucksack ist noch leer. Schüttle Bäume, pflücke Blumen und sammle Muscheln!</p></div>';
 openSheet('Rucksack',h,b=>b.querySelectorAll('.slot[data-k]').forEach(el=>el.onclick=()=>{const k=el.dataset.k;if(FURN[k]){if(P.in||!P.in)decoStart(k)}else toastText(`${itemName(k)} – Verkaufswert ${ITEMS[k].p} Taler`)}))}
function prog(c,m,l){return `<div class="prow"><span>${esc(l)}</span><span>${Math.min(c,m)}/${m}</span></div><div class="bar"><i style="width:${Math.min(100,c/m*100)}%"></i></div>`}
function openQuests(){const s=cur();ensureBoard();let h=`<div class="sec">Hauptauftrag · Kapitel ${Math.min(S.story+1,STORY.length)} von ${STORY.length}</div><div class="card"><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p>${s.prog?s.prog().map(([c,m,l])=>prog(c,m,l)).join(''):''}${s.prog&&stepOk(s)?`<p style="color:var(--mint);margin-top:8px">Alles beisammen! Sprich mit ${esc(NPCDEF[s.who].n)}.</p>`:''}</div>`;
 h+=`<div class="sec">Schwarzes Brett</div>`+S.board.map(q=>`<div class="card"><h3>${q.n}× ${esc(qName(q))}</h3>${prog(qHave(q),q.n,'Gesammelt')}<p>Belohnung: ${q.rw} Taler${q.gift?' + Geschenk':''} · Abgabe am Brett auf dem Platz</p></div>`).join('');
 const vq=S.villagers.filter(v=>S.vreq[v]&&S.vreq[v].it);if(vq.length)h+=`<div class="sec">Wünsche der Nachbarn</div>`+vq.map(v=>{const q=S.vreq[v];return `<div class="card"><h3>${esc(NPCDEF[v].n)}: ${q.n}× ${esc(qName(q))}</h3>${prog(qHave(q),q.n,'Gesammelt')}<p>Belohnung: ${q.rw} Taler</p></div>`}).join('');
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
  if(tab==='sell'){b.querySelectorAll('.slot').forEach(el=>el.onclick=()=>{const k=el.dataset.k;addMoney(sellP(k));take(k);sfx('coin');updQuest();render()});const sa=$('#sellAll');if(sa)sa.onclick=()=>{let t=0;for(const k of Object.keys(S.inv))if(ITEMS[k]&&(ITEMS[k].cat!=='res'||k==='apple'||k==='pear')){t+=sellP(k)*S.inv[k];delete S.inv[k]}if(t){addMoney(t);sfx('coin');toastText(`+${t.toLocaleString('de-DE')} Taler!`,1);updQuest()}render()}}};
 openSheet('Kikis Laden','');render()}
const sellP=k=>ITEMS[k]?ITEMS[k].p:Math.round(FURN[k].p/2/10)*10;
function openFurnPicker(){const fs=Object.keys(S.inv).filter(k=>FURN[k]);openSheet('Was möchtest du aufstellen?',fs.length?`<div class="grid">${fs.map(k=>slot(k,S.inv[k])).join('')}</div>`:'<div class="card"><p>Keine Möbel im Rucksack. Kaufe welche in Kikis Laden oder hebe platzierte Objekte wieder auf.</p></div>',b=>b.querySelectorAll('.slot').forEach(el=>el.onclick=()=>{closeSheet();decoSel(el.dataset.k)}))}
function lookSection(){
 const hs=hairSort(S.look.g).filter(k=>S.hairs.includes(k)),cols=[...HAIRC,...S.hcols];
 const chips=(obj,key)=>`<div class="row">${Object.entries(obj).map(([k,n])=>`<button class="chip ${(S.look[key]||(key==='body'?'normal':'none'))===k?'on':''}" data-lk="${key}" data-lv="${k}">${n}</button>`).join('')}</div>`;
 return `<div class="lbl" style="margin-top:2px">Geschlecht</div>${chips(GENDER,'g')}
 <div class="lbl">Körperbau</div>${chips(BODY,'body')}
 <div class="lbl">Frisur</div><div class="grid">${hs.map(k=>`<button class="slot ${S.look.hair===k?'on':''}" data-hair="${k}"><img src="${hairThumb(k,S.look.hairC)}" alt="">${esc(HAIR[k].n)}</button>`).join('')}</div>
 <p style="color:var(--ink2);font-size:13.5px;margin:8px 2px 0">${S.built.shop?'Neue Frisuren und Trendfarben gibt es in Almas Salon.':'Bald eröffnet auf Lumina ein Friseursalon mit vielen weiteren Frisuren.'}</p>
 <div class="lbl">Haarfarbe</div><div class="sw">${cols.map(c=>`<button data-hc="${c}" class="${S.look.hairC===c?'on':''}" style="background:${c}" aria-label="Haarfarbe"></button>`).join('')}</div>
 <div class="lbl">Augenform</div>${chips(EYES,'eyes')}
 <div class="lbl">Augenfarbe</div><div class="sw">${EYEC.map(c=>`<button data-lk="eyeC" data-lv="${c}" class="${S.look.eyeC===c?'on':''}" style="background:${c}" aria-label="Augenfarbe"></button>`).join('')}</div>
 <div class="lbl">Hautton</div><div class="sw">${SKINS.map(c=>`<button data-skin="${c}" class="${S.look.skin===c?'on':''}" style="background:${c}" aria-label="Hautton"></button>`).join('')}</div>
 <div class="lbl">Bart</div>${chips(BEARD,'beard')}
 <div class="lbl">Brille</div>${chips(ACC,'acc')}`}
function petSection(){const pt=S.pet;
 return `<div class="lbl" style="margin-top:2px">Haustier</div><div class="row">${[['none','Keins'],...Object.entries(PETS).map(([k,v])=>[k,v.n])].map(([k,n])=>`<button class="chip ${(pt?pt.type:'none')===k?'on':''}" data-pt="${k}">${n}</button>`).join('')}</div>
 ${pt?`<div class="lbl">Fellfarbe</div><div class="sw">${PETS[pt.type].cols.map(c=>`<button data-pc="${c}" class="${pt.c===c?'on':''}" style="background:${c}" aria-label="Fellfarbe"></button>`).join('')}</div>
 <div class="lbl">Name</div><input class="txt" id="pnm" maxlength="12" value="${esc(pt.n)}" autocomplete="off">
 <p style="color:var(--ink2);font-size:13.5px;margin:8px 2px 0">Dein Haustier folgt dir überallhin. Drück A, um es zu streicheln.</p>`:''}`}
function bindPet(b,upd){b.querySelectorAll('[data-pt]').forEach(el=>el.onclick=()=>{const t=el.dataset.pt;S.pet=t==='none'?null:{type:t,c:PETS[t].cols[0],n:PETS[t].def};refreshPets();upd()});
 b.querySelectorAll('[data-pc]').forEach(el=>el.onclick=()=>{S.pet.c=el.dataset.pc;refreshPets();upd()});
 const pn=b.querySelector('#pnm');if(pn)pn.onchange=pn.onblur=()=>{const v=pn.value.trim().slice(0,12);if(v&&S.pet){S.pet.n=v;refreshPets();save()}}}
function openWardrobe(creating){let tab=creating?'look':'top';const render=()=>{
 let h=`<div class="ward"><div class="pv"><img id="pvImg" src="${portrait(S.look,S.outfit)}" alt="Deine Figur"></div><div>`;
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
function openPetApp(){const render=()=>{$('#shB').innerHTML=petSection();bindPet($('#shB'),()=>{save();render()})};openSheet('Haustier','');render()}
function openDex(){const sec=(c,n)=>{const ks=Object.keys(ITEMS).filter(k=>ITEMS[k].cat===c);return `<div class="sec">${n}</div><div class="grid">${ks.map(k=>{const got=(S.seen||{})[k];return `<div class="slot ${got?'':'lock'}"><img src="${thumb(k)}" alt="" style="${got?'':'filter:brightness(0) opacity(.35)'}">${got?esc(ITEMS[k].n):'???'}<span class="pr">${got?`<i class="coin"></i>${ITEMS[k].p}`:''}</span></div>`}).join('')}</div>`};
 openSheet('Sammlung',`<p style="margin:0 4px;color:var(--ink2)">Alles, was du jemals geangelt oder gefangen hast.</p>`+sec('fish','Fische')+sec('bug','Schmetterlinge'))}
function openMap(){openSheet('Inselkarte','<canvas id="mapc" width="900" height="900"></canvas>',()=>{const c=$('#mapc'),x=c.getContext('2d'),s=900,k=s/66,o=s/2;const tp=(a,b)=>[o+a*k,o+b*k];
 x.fillStyle='#6fcfc0';rrect(x,0,0,s,s,60);x.fill();const shape=(off,col)=>{x.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU,r=islandR(a)-off;const [px,py]=tp(Math.cos(a)*r,Math.sin(a)*r);i?x.lineTo(px,py):x.moveTo(px,py)}x.fillStyle=col;x.fill()};
 shape(-.8,'#c9f0dc');shape(0,'#a87850');shape(.7,'#a3bd4c');
 x.lineCap='round';x.lineJoin='round';x.strokeStyle='#e3cd98';x.lineWidth=1.5*k;for(const pth of PATHS){x.beginPath();pth.forEach((q,i)=>{const [px,py]=tp(q[0],q[1]);i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke()}
 x.save();x.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU,r=islandR(a)-.2;const [px,py]=tp(Math.cos(a)*r,Math.sin(a)*r);i?x.lineTo(px,py):x.moveTo(px,py)}x.clip();x.strokeStyle='#6fcfc0';x.lineWidth=2*RW*k;x.beginPath();RIV.forEach((q,i)=>{const [px,py]=tp(q[0],q[1]);i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke();x.restore();
 x.fillStyle='#a8622f';for(const b of BRIDGES){const [px,py]=tp(b.x-1,b.z-3);x.fillRect(px,py,2*k,6*k)}{const [px,py]=tp(0,-1.5);x.fillStyle='#ecd6aa';x.beginPath();x.arc(px,py,4.4*k,0,TAU);x.fill()}
 x.fillStyle='#5f8a2f';for(const t of W.trees){const [px,py]=tp(t.x,t.z);x.beginPath();x.arc(px,py,8,0,TAU);x.fill()}
 x.fillStyle='#8f6446';for(const r of W.rocks){const [px,py]=tp(r.x,r.z);x.beginPath();x.arc(px,py,9,0,TAU);x.fill()}
 const lab=(t,a,b,c)=>{const [px,py]=tp(a,b);x.fillStyle=c;x.beginPath();x.arc(px,py,16,0,TAU);x.fill();x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.font='800 28px "Baloo 2",sans-serif';x.textAlign='center';x.fillStyle='#4a3a28';x.fillText(t,px,py-24)};
 lab('Holms Zelt',POS.holmTent[0],POS.holmTent[1],'#3fbf9b');lab('Brett',POS.board[0],POS.board[1],'#e0584a');lab(S.built.house?'Dein Haus':'Dein Zelt',POS.house[0],POS.house[1],'#4a86d0');
 if(S.built.shop){lab('Kikis Laden',POS.shop[0],POS.shop[1],'#ff8a5c');lab('Salon',POS.salon[0],POS.salon[1],'#b48ae0')}for(const v of S.villagers)lab(NPCDEF[v].n,POS[v][0],POS[v][1],NPCDEF[v].col);lab('Leuchtturm',LH[0],LH[1],'#e8504a');
 const [px,py]=P.in?tp(POS.house[0],POS.house[1]):tp(P.x,P.z);x.fillStyle='#ffd24a';x.beginPath();x.arc(px,py,20,0,TAU);x.fill();x.strokeStyle='#4a3a28';x.lineWidth=5;x.stroke();x.fillStyle='#4a3a28';x.font='800 30px "Baloo 2",sans-serif';x.fillText('Du',px,py+52)})}
function openSettings(){const render=()=>{$('#shB').innerHTML=`<div class="lbl">Grafikqualität</div><div class="row">${[['ultra','Ultra'],['hoch','Hoch'],['akku','Akku sparen']].map(([k,n])=>`<button class="chip ${S.q===k?'on':''}" data-q="${k}">${n}</button>`).join('')}</div>
 <p style="color:var(--ink2);font-size:13.5px;margin:8px 2px">Ultra nutzt die volle Auflösung und feine Schatten. Wird dein Gerät warm, passt sich die Schärfe von selbst an, damit es flüssig bleibt.</p>
 <div class="lbl">Anzeige</div>${fsOK()?'<div class="row"><button class="chip" id="fsB">Vollbild an/aus</button></div>':''}<p style="color:var(--ink2);font-size:13.5px;margin:8px 2px 0">Mobile Crossing läuft immer im Querformat, egal in welche Richtung du dein Gerät drehst.</p>
 <div class="lbl">Klang</div><div class="row"><button class="chip ${S.music?'on':''}" id="mu">Musik ${S.music?'an':'aus'}</button><button class="chip ${S.sfx?'on':''}" id="sx">Geräusche ${S.sfx?'an':'aus'}</button></div>
 <div class="lbl">Spielstand übertragen</div><p style="color:var(--ink2);font-size:13.5px;margin:0 2px 8px">Kopiere deinen Spielstand als Code und füge ihn in der Web-App oder auf einem anderen Gerät wieder ein.</p><div class="row"><button class="btn alt" id="exS">Spielstand kopieren</button><button class="btn alt" id="imS">Spielstand einfügen</button></div><div id="xfer"></div>
 <div class="lbl">Spielstand</div><p style="color:var(--ink2);font-size:13.5px;margin:0 2px 8px">Dein Fortschritt wird automatisch auf diesem Gerät gespeichert.</p><div class="row"><button class="btn warn" id="rs">Neu beginnen</button></div><div id="rsc"></div>`;
 const b=$('#shB');b.querySelectorAll('[data-q]').forEach(el=>el.onclick=()=>{S.q=el.dataset.q;SAFE.n=0;taktNeu();applyQ();save();render()});if($('#fsB'))$('#fsB').onclick=goFull;bindXfer();$('#mu').onclick=()=>{S.music=S.music?0:1;save();render()};$('#sx').onclick=()=>{S.sfx=S.sfx?0:1;save();render()};
 $('#rs').onclick=()=>{$('#rsc').innerHTML='<div class="card" style="margin-top:10px"><h3>Wirklich alles löschen?</h3><p>Deine Insel, dein Haus und alle Gegenstände gehen verloren.</p><div class="row" style="margin-top:10px"><button class="btn warn" id="rsy">Ja, neu beginnen</button><button class="btn alt" id="rsn">Abbrechen</button></div></div>';$('#rsy').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}S=null;location.reload()};$('#rsn').onclick=()=>{$('#rsc').innerHTML=''}}};openSheet('Optionen','');render()}
function saveCode(){try{S.pos=[P.x,P.z]}catch(e){}return 'MC1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function bindXfer(){const box=$('#xfer');
 $('#exS').onclick=async()=>{const code=saveCode();box.innerHTML=`<textarea class="txt code" id="xc" readonly rows="3"></textarea><p style="color:var(--ink2);font-size:13px;margin:6px 2px 0">Falls das Kopieren nicht automatisch klappt: Code antippen, alles markieren und kopieren.</p>`;$('#xc').value=code;
  try{await navigator.clipboard.writeText(code);toastText('Spielstand kopiert!',1)}catch(e){const t=$('#xc');t.focus();t.select();toastText('Bitte den Code markieren und kopieren.')}};
 $('#imS').onclick=()=>{box.innerHTML=`<textarea class="txt code" id="xi" rows="3" placeholder="Code hier einfügen"></textarea><div class="row" style="margin-top:8px"><button class="btn" id="xiOk">Übernehmen</button></div><div id="xiC"></div>`;
  $('#xiOk').onclick=()=>{let d=null;try{const v=$('#xi').value.trim().replace(/^MC1:/,'');d=JSON.parse(decodeURIComponent(escape(atob(v))))}catch(e){}
   if(!d||d.v!==1){toastText('Dieser Code ist leider ungültig.');sfx('no');return}
   $('#xiC').innerHTML=`<div class="card" style="margin-top:10px"><h3>Spielstand von ${esc(d.name||'?')} laden?</h3><p>Dein aktueller Spielstand auf diesem Gerät wird dabei ersetzt.</p><div class="row" style="margin-top:10px"><button class="btn warn" id="xiY">Ja, laden</button><button class="btn alt" id="xiN">Abbrechen</button></div></div>`;
   $('#xiN').onclick=()=>{$('#xiC').innerHTML=''};$('#xiY').onclick=()=>{S=Object.assign(defState(),d);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}saveT=0;location.reload()}}}}
function openHelp(){openSheet('Hilfe',`<div class="card help"><h3>Steuerung</h3><ul style="padding-left:18px;margin:8px 0 0">
<li><b>Laufen:</b> Joystick unten links. Ganz nach außen ziehen = rennen.</li><li><b>Umsehen:</b> Irgendwo auf den Bildschirm tippen und wischen – links/rechts dreht, hoch/runter neigt die Kamera. Doppeltippen setzt sie zurück.</li><li><b>A-Knopf:</b> Die Aktion über dem Knopf ausführen (schütteln, pflücken, sprechen...).</li>
<li><b>Zoomen:</b> Mit zwei Fingern auseinander- oder zusammenziehen.</li><li><b>Muschelfon:</b> Oben rechts – Rucksack, Aufträge, Garderobe, Deko und mehr.</li><li><b>Tastatur:</b> WASD laufen, Leertaste = A, Tab = Muschelfon.</li></ul></div>
<div class="card"><h3>Tipps</h3><p>Obstbäume schütteln, Bäume ohne Früchte mit der Axt hacken, Felsen beklopfen. Zum Angeln ans Ufer stellen und A drücken – beim „!“ schnell nochmal A! Die Tageszeit auf Lumina folgt der echten Uhrzeit. Nachts tanzen Glühwürmchen und die Fenster leuchten.</p></div>`)}

// ================= Tageszeit =================
// Stunde, Himmel oben, Horizont, Sonnenlicht, Stärke, Helligkeit, Glühen am Horizont, Wolken hell, Wolken Schatten
const KEYS=[[0,'#0b1434','#2a3b68','#b9b4e6',1.0,.16,'#000000','#46557f','#1c2748'],[4.8,'#18265a','#545a8c','#b9a8d8',1.05,.2,'#1a0a10','#6a6a98','#2c3460'],[6,'#4463a6','#eeb394','#ffb48a',1.25,.5,'#5a2408','#ffd0b0','#8d7fa6'],[7.5,'#4a8fd0','#f3e0c4','#ffc890',1.85,.92,'#3a1c06','#fff3e2','#b9bfd6'],[10,'#2f7fd0','#cbe5f0','#ffdab0',1.95,1,'#000000','#ffffff','#b4c6dc'],[15.5,'#3484d0','#d0e6ee','#ffd8aa',1.95,1,'#000000','#ffffff','#b4c4d8'],[18,'#4a86c4','#f6dcb0','#ffbd7c',1.95,.94,'#3c1c04','#fff0d8','#b7a9be'],[19.4,'#465a9e','#f5a06c','#ff9c62',1.6,.6,'#6a2606','#ffc09a','#8a6890'],[20.4,'#2a3874','#a86f8e','#d9a0b0',1.25,.36,'#38100c','#c08098','#4c4676'],[21.6,'#111c44','#34436f','#c4b4dc',1.05,.2,'#000000','#505c88','#212c50'],[24,'#0b1434','#2a3b68','#b9b4e6',1.0,.16,'#000000','#46557f','#1c2748']];
let dayV=1,hourNow=12;const _c1=new THREE.Color(),_c2=new THREE.Color();
function dayCycle(){const d=new Date();let h=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;if(FEST.on)h=22.3;hourNow=h;let i=0;while(KEYS[i+1][0]<h)i++;const a=KEYS[i],b=KEYS[i+1],t=(h-a[0])/(b[0]-a[0]);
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
let camSnap=1;const BG_IN=new THREE.Color(0);const camT=new THREE.Vector3(),camP=new THREE.Vector3();
function updCam(dt){zoom=lerp(zoom,zoomT*( !$('#dlg').classList.contains('hide')?.8:1)*(FEST.on?1.45:1),Math.min(1,dt*4));let tx,ty,tz,px,py,pz;
 const ks=Math.min(1,dt*7);CAMR.yaw=lerp(CAMR.yaw,CAMR.yawT,ks);CAMR.pitch=lerp(CAMR.pitch,CAMR.pitchT,ks);
 if(P.in){updRoom(dt);const sy=Math.sin(CAMR.yaw),cy=Math.cos(CAMR.yaw);tx=RX+sy*.5+(P.x-RX)*lerp(.3,.15,sy*sy);ty=.5;tz=RZ+cy*.5+(P.z-RZ)*lerp(.3,.15,cy*cy);const D=12*zoom*camK()*1.08,hd=D*Math.cos(CAMR.pitch);px=tx+Math.sin(CAMR.yaw)*hd;py=ty+D*Math.sin(CAMR.pitch);pz=tz+Math.cos(CAMR.yaw)*hd}
 else if(GM.mode==='title'){GM.titleT+=dt*.12;const a=Math.sin(GM.titleT)*.5;tx=-10;ty=1.9;tz=10;px=-12+Math.sin(a)*8;py=6.4;pz=39.5}
 else{const fy=-Math.sin(CAMR.yaw),fz=-Math.cos(CAMR.yaw),low=1-sstep(.35,.8,CAMR.pitch);tx=P.x+Math.sin(P.rot)*.6*P.mv+fy*low*1.5;ty=gY(P.x,P.z)+.8+low*1.1;tz=P.z+Math.cos(P.rot)*.6*P.mv+fz*low*1.5;
  if(FEST.on){tx=lerp(tx,LH[0],.6);tz=lerp(tz,LH[1]+7,.6);ty=4.5}const D=15.9*zoom*camK()*(1-low*.25),hd=D*Math.cos(CAMR.pitch);px=tx+Math.sin(CAMR.yaw)*hd;py=ty+D*Math.sin(CAMR.pitch);pz=tz+Math.cos(CAMR.yaw)*hd}
 const s=camSnap?1:Math.min(1,dt*(GM.mode==='title'?1:6));camSnap=0;camT.lerp(new THREE.Vector3(tx,ty,tz),s);camP.lerp(new THREE.Vector3(px,py,pz),s);cam.position.copy(camP);cam.lookAt(camT);
 skyG.position.copy(cam.position);skyG.visible=!P.in;scene.background=P.in?BG_IN:null;
 const ref=GM.mode==='title'?new THREE.Vector3(0,0,12):new THREE.Vector3(P.x,0,P.z);{/* Licht in ganzen Schattenpunkten mitführen, sonst kriechen die Schattenkanten beim Laufen */const d=GM.sunDir||V3(0,1,0),X=V3(d.z,0,-d.x).normalize(),Y=V3(0,0,0).crossVectors(d,X),q=48/sun.shadow.mapSize.x,a=ref.dot(X),b=ref.dot(Y);ref.addScaledVector(X,Math.round(a/q)*q-a).addScaledVector(Y,Math.round(b/q)*q-b)}sun.target.position.copy(ref);sun.position.copy(ref).addScaledVector(GM.sunDir||new THREE.Vector3(0,1,0),70)}

// ================= Update =================
function collide(nx,nz){const pr=.32;for(const list of[col,placedCol])for(const c of list){const dx=nx-c.x,dz=nz-c.z,d=Math.hypot(dx,dz),m=c.r+pr;if(d<m&&d>1e-4){nx=c.x+dx/d*m;nz=c.z+dz/d*m}}
 for(const n of Object.values(W.npcs)){const dx=nx-n.x,dz=nz-n.z,d=Math.hypot(dx,dz);if(d<.7&&d>1e-4){nx=n.x+dx/d*.7;nz=n.z+dz/d*.7}}
 if(P.in){nx=clamp(nx,RX-3.45,RX+3.45);nz=clamp(nz,RZ-3.45,RZ+3.45)}else if(walkE(nx,nz)<0&&!onBridge(nx,nz)){return null}else if(Math.abs(gY(nx,nz)-gY(P.x,P.z))>.3){return null}else{const b=onBridge(P.x,P.z);if(b&&b!==PIER&&Math.abs(nx-b.x)>.78&&riverE(nx,nz)<.24)return null}return[nx,nz]}
let accT=0;
function update(dt){U.t.value+=dt;const t=U.t.value;
 const night=dayCycle();ffMat.opacity=night;if(night>.05){for(let i=0;i<ffN;i++){const b=ffBase[i];ffPos[i*3]=b[0]+Math.sin(t*.4+b[2])*1.5;ffPos[i*3+1]=hAt(b[0],b[1])+.7+Math.sin(t*1.3+b[2]*2)*.4;ffPos[i*3+2]=b[1]+Math.cos(t*.35+b[2])*1.5}ffGeo.attributes.position.needsUpdate=true}
 // Spieler
 if(GM.mode==='play'&&P.ch){let ix=IN.x,iy=IN.y,im=IN.m;if(keys.KeyA||keys.ArrowLeft)ix=-1;if(keys.KeyD||keys.ArrowRight)ix=1;if(keys.KeyW||keys.ArrowUp)iy=-1;if(keys.KeyS||keys.ArrowDown)iy=1;if(movingKeys()){im=keys.ShiftLeft?1:.7;const l=Math.hypot(ix,iy)||1;ix/=l;iy/=l}
  if(uiBusy()||P.lock||P.act==='stroke'&&P.actT>0)im=0;
  if(P.sit&&im>.2)P.sit=null;
  if(im>.15&&!P.sit){const run=im>.9;const sp=(run?6.2:3.6)*Math.min(1,im*1.2);const cy=Math.cos(CAMR.yaw),sy=Math.sin(CAMR.yaw);const a=Math.atan2(ix*cy+iy*sy,-ix*sy+iy*cy);let dr=a-P.rot;dr=Math.atan2(Math.sin(dr),Math.cos(dr));P.rot+=dr*Math.min(1,dt*12);
   const ddx=Math.sin(a)*sp*dt,ddz=Math.cos(a)*sp*dt;const r=collide(P.x+ddx,P.z+ddz)||collide(P.x+ddx,P.z)||collide(P.x,P.z+ddz);if(r){P.x=r[0];P.z=r[1]}P.mv=lerp(P.mv,1,dt*8);P.run=run;if(run&&!P.in&&rnd()<dt*12)bits(P.x,hAt(P.x,P.z)+.05,P.z,edge(P.x,P.z)<2.6?'#f2dfae':'#d3dc8a',1,{sp:.3,sy:0,up:1,g:-1,life:.4,s:.8});if(P.in||rnd()<dt*4){}
   if(Math.floor(t*(run?6.5:4.5))!==Math.floor((t-dt)*(run?6.5:4.5)))sfx('step')}
  else P.mv=lerp(P.mv,0,dt*10);
  const y=P.in?0:gY(P.x,P.z);P.ch.position.set(P.x,y,P.z);P.ch.rotation.y=P.rot;P.ch.userData.sit=P.sit?(P.sit.lie?2:1):0;animChar(P.ch,t,P.mv>.3,P.run);
  const u=P.ch.userData;
  if(P.sit){P.ch.position.set(P.sit.x,(P.in?0:hAt(P.sit.x,P.sit.z))+P.sit.y-.43,P.sit.z);P.ch.rotation.y=P.sit.rot;if(P.sit.lie){P.ch.rotation.x=-PI/2;P.ch.position.y+=.25;P.ch.position.z+=0}else P.ch.rotation.x=0}else P.ch.rotation.x=0;
  if(P.actT>0){P.actT-=dt;const k=1-P.actT/P.actD,s=Math.sin(k*PI);const a=u.arms[0];if(P.act==='chop'||P.act==='net')a.rotation.x=-2.6*s+.6*k;else if(P.act==='cast')a.rotation.x=-2.4*s;else if(P.act==='stroke'){// in die Hocke gehen und über den Kopf streicheln
    const e=smooth3(0,.16,k)*smooth3(1,.86,k),w=Math.sin((P.actD-P.actT)*5.2);u.legs.forEach((l,i)=>{l.rotation.x=-1.05*e;bend(l,2*e,-.95*e)});P.ch.position.y-=.235*e;u.b.rotation.x=.3*e;u.head.rotation.x=.12*e;u.head.rotation.y*=1-e;a.rotation.x=lerp(a.rotation.x,-1.12-.13*w,e);a.rotation.z=lerp(a.rotation.z,.1+.16*w,e);bend(a,-.25*e-.1*w*e);u.arms[1].rotation.x=lerp(u.arms[1].rotation.x,-.75,e);bend(u.arms[1],-1*e)}else{a.rotation.x=-1.3*s;u.arms[1].rotation.x=-1.3*s}if(P.actT<=0&&(P.act==='chop'||P.act==='net')&&FISH.ph==='idle')setTool(null)}
  if(FISH.ph!=='idle'){u.arms[0].rotation.x=-1.1;u.legs.forEach(l=>l.rotation.x=0)}
  updFish(dt);
  TGT=findTarget();const lbl=TGT?TGT.label:(FISH.ph!=='idle'?'Einholen':DECO.on&&DECO.id?'Platzieren':'');$('#actLbl').textContent=FISH.ph!=='idle'?'Einholen':DECO.on&&DECO.id?'Platzieren':lbl;$('#btnA').classList.toggle('dim',!$('#actLbl').textContent);
  updDeco();
 }
 // NPCs
 for(const n of Object.values(W.npcs)){n.t+=dt;const d=NPCDEF[n.id];let mv=false;const dp=Math.hypot(P.x-n.x,P.z-n.z);
  if(n.talk>0)n.talk-=dt;
  if(n.fest){const [fx,fz]=n.fest;const dx=fx-n.x,dz=fz-n.z,dd=Math.hypot(dx,dz);if(dd>.3){n.x+=dx/dd*dt*2.2;n.z+=dz/dd*dt*2.2;n.rot=Math.atan2(dx,dz);mv=true}else{n.rot=lerp(n.rot,Math.atan2(LH[0]-n.x,LH[1]-n.z),dt*3);n.ch.position.y+=Math.abs(Math.sin(t*6))*.15}}
  else if(d.fixed||n.talk>0||(dp<2.4&&GM.mode==='play'&&!P.in)){if(d.fixed){n.x=d.fixed[0];n.z=d.fixed[1]}if(dp<5&&!P.in){const a=Math.atan2(P.x-n.x,P.z-n.z);let dr=a-n.rot;dr=Math.atan2(Math.sin(dr),Math.cos(dr));n.rot+=dr*Math.min(1,dt*5)}}
  else{n.wait-=dt;if(n.wait<=0){const dx=n.tx-n.x,dz=n.tz-n.z,dd=Math.hypot(dx,dz);if(dd>.15){const sp=n.id==='holm'?.9:1.3;let nx=n.x+dx/dd*sp*dt,nz=n.z+dz/dd*sp*dt;for(const c of col){const ex=nx-c.x,ez=nz-c.z,e=Math.hypot(ex,ez);if(e<c.r+.4){nx=c.x+ex/e*(c.r+.4);nz=c.z+ez/e*(c.r+.4)}}if((walkE(nx,nz)<.15&&!onBridge(nx,nz))||Math.abs(gY(nx,nz)-gY(n.x,n.z))>.25){n.tx=n.home[0];n.tz=n.home[1];n.wait=1}else{n.x=nx;n.z=nz}let dr=Math.atan2(dx,dz)-n.rot;dr=Math.atan2(Math.sin(dr),Math.cos(dr));n.rot+=dr*Math.min(1,dt*6);mv=true}
   else{n.wait=2+rnd()*5;const a=rnd()*TAU,r=rnd()*(d.range||2);n.tx=n.home[0]+Math.cos(a)*r;n.tz=n.home[1]+Math.sin(a)*r;if(edge(n.tx,n.tz)<4||col.some(c=>Math.hypot(c.x-n.tx,c.z-n.tz)<c.r+.5)){n.tx=n.home[0];n.tz=n.home[1]}}}}
  n.ch.position.set(n.x,gY(n.x,n.z),n.z);if(n.fest&&Math.hypot(n.fest[0]-n.x,n.fest[1]-n.z)<=.3)n.ch.position.y+=Math.abs(Math.sin(t*6+n.x))*.18;
  n.ch.rotation.y=n.rot;animChar(n.ch,n.t,mv,false)}
 // Bäume, Steine
 for(const tr of W.trees){if(tr.shake>0){tr.shake-=dt;tr.g.userData.top.rotation.z=Math.sin(tr.shake*40)*.06*tr.shake/.7;tr.g.userData.top.rotation.x=Math.cos(tr.shake*33)*.03}else if(tr.g.userData.top.rotation.z){tr.g.userData.top.rotation.z=0;tr.g.userData.top.rotation.x=0}}
 for(const r of W.rocks){if(r.hit>0){r.hit-=dt;const s=1+Math.sin(r.hit*40)*.05;r.g.scale.set(s,1/s,s)}}
 // Drops
 for(const d of W.drops){d.t+=dt;if(d.t<0)continue;const k=Math.min(1,d.t/.45);d.m.position.y=d.y0+2*(1-k)*(1-k)+(k>=1?Math.abs(Math.sin(t*3+d.x))*.0:0);if(k<1)d.m.rotation.y+=dt*6;if(d.t>.45&&!d.bounced){d.bounced=1;sfx('thud')}}
 updBflies(dt,night>.6);updPets(dt);for(const n of Object.values(W.npcs))if(n.ch.userData.owl){const ow=n.ch.userData.owl;flyOwl(ow,n,t,dt)}
 // Animationen von Deko
 for(const p of W.placed){const u=p.m.userData;if(u.fire){const f=1+Math.sin(t*14+p.x)*.12+Math.sin(t*23)*.06;u.fire[0].scale.set(1,f,1);u.fire[1].scale.set(1,2-f,1);u.fire[2].scale.setScalar(1.2+Math.sin(t*9)*.15);if(rnd()<dt*6)spark(p.x+(rnd()-.5)*.2,p.m.position.y+.7,p.z+(rnd()-.5)*.2,'#ffb347',{vy:1.2,life:.8,s:.18})}
  if(u.spin)u.spin.rotation.y+=dt*1.2;if(u.fount&&rnd()<dt*14)spark(p.x+(rnd()-.5)*.1,p.m.position.y+1.35,p.z+(rnd()-.5)*.1,'#7fc8e8',{vx:(rnd()-.5)*1.4,vy:1.8,vz:(rnd()-.5)*1.4,g:-6,life:.65,s:.12})}
 // Gebäude
 if(W.bld.lh){lhLight.position.set(LH[0],7.5,LH[1])}
 if(W.bld.salon&&W.bld.salon.userData.pole)W.bld.salon.userData.pole.rotation.y+=dt*2;
 for(const k of['holmTent','home']){const b=W.bld[k];if(b&&b.userData.flag)b.userData.flag.rotation.y=Math.sin(t*3)*.3}
 updAmbient(dt,t);updParts(dt);updFest(dt);updDlg(dt);updCam(dt);updLicht(dt);
 accT+=dt;if(accT>1){accT=0;if(GM.mode==='play'){updHud();respawn()}}
}
function respawn(){for(const t of W.trees){const r=fruitReady(t);t.fr.forEach(f=>f.visible=r)}for(const f of W.flowers)f.g.visible=avail(f,3*60e3);for(const s of W.shells)s.g.visible=avail(s,2*60e3);
 // Unkraut wächst nach 10 Minuten nach, aber nicht unter aufgestellter Deko
 for(const w of W.weeds)w.g.visible=avail(w,10*60e3)&&!placedCol.some(c=>Math.hypot(c.x-w.x,c.z-w.z)<.8);
if(W.bflies.length<6&&dayV>.3&&rnd()<.3)spawnBfly();
 for(const k of Object.keys(S.inv))if(ITEMS[k]&&ITEMS[k].cat!=='res'&&!S.seen[k]){S.seen[k]=1;save()}updQuest()}

// ================= Audio =================
const AU={ctx:null,next:0,beat:0,mg:null,sg:null,del:null};
function auInit(){if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}try{const A=window.AudioContext||window.webkitAudioContext;AU.ctx=new A()}catch(e){return}const c=AU.ctx;
 AU.mg=c.createGain();AU.mg.gain.value=.16;AU.sg=c.createGain();AU.sg.gain.value=.5;const comp=c.createDynamicsCompressor();AU.mg.connect(comp);AU.sg.connect(comp);comp.connect(c.destination);
 AU.del=c.createDelay(1);AU.del.delayTime.value=.33;const fb=c.createGain();fb.gain.value=.32;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;AU.del.connect(lp);lp.connect(fb);fb.connect(AU.del);lp.connect(AU.mg);
 AU.next=c.currentTime+.1;const buf=c.createBuffer(1,c.sampleRate*.5,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()*2-1;AU.noise=buf;setInterval(musicTick,100)}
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
 case'step':nz(.05,P.in?700:1500,1.2,.06);break;case'door':nz(.2,500,1,.3);tone(220,.2,'triangle',.15);break;case'place':tone(330,.1,'triangle',.25);tone(660,.2,'sine',.2,null,t+.07);break;
 case'no':tone(200,.18,'square',.07);break;case'cloth':nz(.2,3000,.8,.2);break;case'boom':nz(.9,300,.5,.6,'lowpass');nz(.5,4000,.6,.15);break}}
function voice(p){if(!AU.ctx||!S||!S.sfx)return;tone(p*(.85+rnd()*.35),.07,'triangle',.07)}

// ================= Qualität & Größe =================
// Startschutz: Ist das Spiel beim letzten Mal abgestürzt (iPhone ohne freien Grafikspeicher), startet es mit sparsamerer Grafik
const SAFE={k:'mobileCrossing.start',n:0};try{SAFE.n=Math.min(3,+localStorage.getItem(SAFE.k)||0)}catch(e){}
function safeMark(n){try{n?localStorage.setItem(SAFE.k,n):localStorage.removeItem(SAFE.k)}catch(e){}}
function safeOk(){if(GM.lost)return;safeMark(0);if(SAFE.n&&S){S.q=qNow();SAFE.n=0;save()}}
function qNow(){const L=['ultra','hoch','akku'];return L[Math.min(2,Math.max(L.indexOf(S?S.q:'ultra'),0)+SAFE.n)]}
// Hält Hoch und Ultra flüssig: Schafft das Gerät die Bilder nicht mehr (warm, viel los), sinkt nur die Auflösung in kleinen Schritten und steigt später wieder.
// Bringt weniger Auflösung nichts (Stromsparmodus begrenzt auf 30 Bilder), bleibt das Bild scharf.
const TAKT={K:[1,.85,.72,.6],i:0,b:[],weg:40,ref:0,gut:0,warte:40,fest:false};
function taktNeu(){Object.assign(TAKT,{i:0,weg:40,ref:0,gut:0,warte:40,fest:false});TAKT.b.length=0}
function taktSetz(i){TAKT.i=i;TAKT.weg=12;TAKT.gut=0;applyQ()}
function takt(ms){const T=TAKT;if(T.fest||qNow()==='akku')return;if(ms>150){T.b.length=0;T.weg=12;return}if(T.weg>0){T.weg--;return}T.b.push(ms);if(T.b.length<60)return;
 const a=T.b.sort((x,y)=>x-y).slice(0,54),m=a.reduce((x,y)=>x+y,0)/54;T.b=[];
 if(m>19.5){T.gut=0;if(!T.ref)T.ref=m;if(T.i<T.K.length-1)taktSetz(T.i+1);else if(m>T.ref*.88){T.fest=true;taktSetz(0)}}
 else{T.ref=0;if(T.i&&++T.gut>=T.warte){T.warte=Math.min(T.warte*2,600);taktSetz(T.i-1)}}}
function applyQ(){const dpr=window.devicePixelRatio||1;const q=qNow();R.setPixelRatio(q==='akku'?Math.min(dpr,1.25):Math.max(Math.min(dpr,q==='ultra'?3:2)*TAKT.K[TAKT.i],Math.min(dpr,1.25)));R.shadowMap.needsUpdate=true;const ms=q==='ultra'?3072:q==='hoch'?2048:1024;sun.shadow.radius=q==='ultra'?3.2:q==='hoch'?2.5:1.5;
 if(sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}onResize()}
let lastW=0,lastH=0,lvhP=null;const RS={w:0,h:0,r:0};// zuletzt gesetzte Bildgröße: gleiche Größe nicht noch einmal setzen, das leert das Bild
// iOS-Fehler: Web-Apps vom Home-Bildschirm bekommen ein zu kurzes Fenster; der Streifen darunter wird mit den Farben des angrenzenden Bildrands gefüllt
const SF={t:0,busy:false};
function stripFill(now){if(now-SF.t<300)return;SF.t=now;const land=VIEW.w>VIEW.h,[L,K]=scrDim();if(isApp()&&(land?K:L)-VIEW.h>12)strip()}
// Setzt den Seitenhintergrund auf die Farben am unteren Bildrand. Auch beim Drehen: iOS zeigt dort kurz Fläche unterhalb der Seite
// Gelesen wird über einen Zwischenspeicher, damit das Spiel nicht auf die Grafikkarte warten muss
function strip(){const gl=R.getContext(),W=gl.drawingBufferWidth;if(SF.busy||!gl.fenceSync||!W||gl.isContextLost())return;SF.busy=true;
 const b=gl.createBuffer(),px=new Uint8Array(W*4),PB=gl.PIXEL_PACK_BUFFER;gl.bindBuffer(PB,b);gl.bufferData(PB,W*4,gl.STREAM_READ);gl.readPixels(0,2,W,1,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(PB,null);
 gpuDone().then(()=>{SF.busy=false;if(gl.isContextLost())return;gl.bindBuffer(PB,b);gl.getBufferSubData(PB,0,px);gl.bindBuffer(PB,null);gl.deleteBuffer(b);
  const ttl=!$('#title').classList.contains('hide'),cols=[];for(let i=0;i<9;i++){const o=Math.floor((i+.5)/9*W)*4;let r=px[o],g=px[o+1],l=px[o+2];if(ttl){const k=.35;r+=(255-r)*k;g+=(250-g)*k;l+=(240-l)*k}cols.push(`rgb(${r|0},${g|0},${l|0})`)}
  document.documentElement.style.setProperty('--strip',`linear-gradient(to right,${cols.join(',')})`)})}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
// Wartet, bis die Grafikkarte alles bisher Gezeichnete fertig hat, ohne die Seite anzuhalten
async function gpuDone(){const gl=R.getContext();if(!gl.fenceSync){await pause(8);return}const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();const t=performance.now();
 while(f&&performance.now()-t<4000&&!gl.isContextLost()){await pause(6);const st=gl.clientWaitSync(f,0,0);if(st!==gl.TIMEOUT_EXPIRED)break}gl.deleteSync(f)}
// Nach dem Drehen ins Hochformat: letztes Bild hinter dem Hinweis bereitlegen
function readyShot(){if(!PAUSED||!BOOT.ok)return;R.render(scene,cam);strip()}

function isApp(){return !!(navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches)}
function viewSize(){const m=measureStage();return [m.w,m.h]}
function onResize(){[lastW,lastH]=viewSize();layoutStage();const {w,h}=VIEW;if(w===RS.w&&h===RS.h&&R.getPixelRatio()===RS.r)return;RS.w=w;RS.h=h;RS.r=R.getPixelRatio();R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1.1?40:w/h>1.7?37:33;cam.updateProjectionMatrix()}
function camK(){const a=cam.aspect;return a<1.1?1.15:a>1.7?1.22:1.08}
addEventListener('resize',onResize);addEventListener('orientationchange',()=>{setTimeout(onResize,150);setTimeout(onResize,600)});if(window.visualViewport)visualViewport.addEventListener('resize',onResize);setInterval(()=>{if(PAUSED)return;const [w,h]=viewSize();if(w!==lastW||h!==lastH)onResize()},400);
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
function enterGame(){GM.mode='play';$('#hud').classList.remove('hide');$('#title').classList.add('hide');P.x=S.pos[0];P.z=S.pos[1];if(walkE(P.x,P.z)<0||col.some(c=>Math.hypot(c.x-P.x,c.z-P.z)<c.r+.3)){P.x=0;P.z=4}camSnap=1;updHud();updQuest();toastText(`Willkommen zurück, ${S.name}!`,1);if(GM.newHair)setTimeout(()=>toastText(`Neu in Almas Salon: ${GM.newHair}`,1),1600)}
function titleButtons(){const has=S.created;$('#tBtns').innerHTML=(has?`<button class="pri" id="tCont">Weiterspielen</button>`:`<button class="pri" id="tNew">Neues Spiel</button>`)+(fsOK()?`<button id="fsBtn">Vollbild</button>`:'');if(fsOK())$('#fsBtn').onclick=goFull;$('#title').classList.remove('solid');
 let inFrame=true;try{inFrame=window.top!==window}catch(e){}const standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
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
 const jobs=[...kinds.values()].map(o=>[o]);const dep=new Set();let cur=[],n=0;for(const o of rest){const g=o.geometry,c=g?(g.index?g.index.count:g.attributes.position?g.attributes.position.count:0)*(o.isInstancedMesh?o.count:1):0;cur.push(o);n+=c;if(n>4e5||cur.length>=90){jobs.push(cur);cur=[];n=0}}if(cur.length)jobs.push(cur);
 try{for(let i=0;i<jobs.length;i++){const j=jobs[i],one=i<kinds.size,fc=j[0].frustumCulled;for(const o of j)o.layers.mask=1;if(one)j[0].frustumCulled=false;const dk=!!j[0].castShadow+'|'+!!j[0].isInstancedMesh+'|'+(j[0].customDepthMaterial?j[0].uuid:'');R.shadowMap.autoUpdate=!i||(one&&j[0].castShadow&&!dep.has(dk));dep.add(dk);R.setViewport(0,0,80,40);R.render(scene,cam);j[0].frustumCulled=fc;for(const o of j)o.layers.mask=2;await gpuDone();await step(.7+.28*(i+1)/jobs.length)}}
 finally{for(const [o,m] of all)o.layers.mask=m;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;R.setViewport(0,0,VIEW.w,VIEW.h)}}
let INSTALL_EV=window.__mcInstall||null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTALL_EV=e;try{if(S&&$('#tBtns button')&&!$('#title').classList.contains('hide'))titleButtons()}catch(_){}});addEventListener('appinstalled',()=>{INSTALL_EV=null});
// Verliert das iPhone die 3D-Grafik, bliebe das Bild schwarz: Spielstand sichern und sparsamer neu starten
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(document.hidden){GM.lost=1;return}glLost()});
function glLost(){GM.lost=1;if(S){if(P.ch&&S.created)S.q=qNow()==='ultra'?'hoch':'akku';saveT=1;flushSave()}if(SAFE.n>=3){oops('Die 3D-Grafik wurde vom Gerät beendet. Schließe andere Apps und lade neu. Dein Spielstand ist sicher.');return}safeMark(SAFE.n+1);location.reload()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!R.getContext().isContextLost())safeOk()}else if(GM.lost)glLost()});addEventListener('pagehide',()=>{if(!R.getContext().isContextLost())safeOk()});
async function boot(data){if(started)return;started=true;safeMark(SAFE.n+1);orientCheck();
 S=(data&&data.v===1)?Object.assign(defState(),data):(loadSave()?Object.assign(defState(),loadSave()):defState());
 if(!Array.isArray(S.hairs))S.hairs=HAIR_FREE.slice();HAIR_FREE.forEach(k=>S.hairs.includes(k)||S.hairs.push(k));S.look=Object.assign({g:'d',eyeC:EYEC[0],beard:'none',acc:'none'},S.look);if(S.pet===undefined)S.pet={type:'dog',c:'#c98a4a',n:'Bello'};if(!HAIR[S.look.hair])S.look.hair='kurz';if(!S.hairs.includes(S.look.hair))S.hairs.push(S.look.hair);if(!Array.isArray(S.hcols))S.hcols=[];if(S.story>=9&&!S.hairs.includes('flecht'))S.hairs.push('flecht');if(!EYES[S.look.eyes])S.look.eyes='rund';
 {const d=new Date(),dk=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;if(S.lastDay!==dk){const first=!S.days;S.days=(S.days|0)+1;S.lastDay=dk;if(!first&&S.built.shop){const nw=Object.keys(HAIR).filter(k=>HAIR[k].day===S.days);if(nw.length)GM.newHair=nw.map(k=>HAIR[k].n).join(' & ')}}}
 try{window.claude&&window.claude.hot&&window.claude.hot.snapshot(()=>{if(S&&P)S.pos=[P.in?POS.house[0]:P.x,P.in?POS.house[1]+2.4:P.z];return S})}catch(e){}
 try{await Promise.race([document.fonts.load('800 40px "Baloo 2"'),new Promise(r=>setTimeout(r,1500))])}catch(e){}
 // Ältere Spielstände: früher dauerhaft entferntes Unkraut wächst ab jetzt nach
 if(S.weedsGone&&S.weedsGone.length){for(const id of S.weedsGone)if(!S.res[id])S.res[id]={p:now()};S.weedsGone=[];save()}
 // Einmalig: Ultra auf Hoch stellen, weil volle Auflösung und feine Schatten manche iPhones überfordern (in den Optionen wieder wählbar)
 if(!S.gfx){if(S.created&&S.q==='ultra')S.q='hoch';S.gfx=1;save()}
 await step(.05);applyQ();await step(.1);spawnNature();await step(.2);refreshBuildings();await step(.25);refreshPlaced();staticColPlaced();refreshRoom();rebuildPlayer();ensureBoard();for(let i=0;i<6;i++)spawnBfly();respawn();
 if(Math.hypot(S.pos[0],S.pos[1]-BRUNNEN.z)<BRUNNEN.r+.4)S.pos=[0,4];P.ch.position.set(S.pos[0],gY(S.pos[0],S.pos[1]),S.pos[1]);await step(.3);
 // Erstes Bild schon hinter dem Dreh-Hinweis zeichnen, damit nach dem Drehen nichts mehr laden muss
 update(.016);await buildPrograms();await warmUp();onResize();R.render(scene,cam);strip();await gpuDone();
 let last=performance.now(),odd=false;const loop=now=>{requestAnimationFrame(loop);const ms=now-last,dt=Math.min(.05,ms/1000);last=now;if(PAUSED){TAKT.weg=40;return}takt(ms);update(dt);if(odd=!odd)R.shadowMap.needsUpdate=true;/* Schatten nur jedes zweite Bild neu, spart fast die Hälfte der Arbeit */R.render(scene,cam);stripFill(now)};requestAnimationFrame(loop);
 titleButtons();BOOT.ok=true;$('#oops').classList.add('hide');setTimeout(()=>{if(!R.getContext().isContextLost())safeOk()},8000);
 // Debug-Zugriff für Tests
 window.__mc={LICHT,updLicht,camT,updAmbient,TAKT,takt,applyQ,cam,R,flyOwl,hAt,pathD,scene,animChar,buildPet,buildOwlPet,animPet,animOwl,pressTarget:()=>TGT,collide,walkE,onBridge,edge,PIER:()=>PIER,FISHT:()=>TGT,isPaused:()=>PAUSED,refreshBuildings,refreshPlaced,staticColPlaced,CAMR,refreshPets,shoot,buildChar,V3,openSalon,hairThumb,addHair,NPCDEF,S:()=>S,P,W,GM,FISH,FEST,decoPlace,openBoard,pressA,openPhone,openShop,openWardrobe,openQuests,openMap,openInv,decoStart,thumb,give,enterHouse,exitHouse,startFest,talkNPC,STORY};
}
const hot=window.claude&&window.claude.hot;
if(hot&&hot.ready)hot.ready(d=>boot(d&&d.v===1?d:null));else boot(null);
}
