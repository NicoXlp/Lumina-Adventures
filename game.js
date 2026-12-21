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
function M(h,o){const k=h+(o?JSON.stringify(o):'');if(MC[k])return MC[k];const m=new THREE.MeshStandardMaterial({color:C(h),roughness:.82,metalness:0});if(o)for(const q in o){if(q==='emissive')m.emissive=C(o[q]);else m[q]=o[q]}return MC[k]=m}
const geo=(k,f)=>G[k]||(G[k]=f());
function mesh(g,m,x=0,y=0,z=0,sh=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;return o}
const sph=(r,w=20,h=14)=>geo(`s${r},${w},${h}`,()=>new THREE.SphereGeometry(r,w,h));
const cyl=(a,b,h,s=20,open=false)=>geo(`c${a},${b},${h},${s},${open}`,()=>new THREE.CylinderGeometry(a,b,h,s,1,open));
const cone=(r,h,s=16)=>geo(`k${r},${h},${s}`,()=>new THREE.ConeGeometry(r,h,s));
const tor=(r,t,a=TAU,rs=10,ts=28)=>geo(`t${r},${t},${a},${rs},${ts}`,()=>new THREE.TorusGeometry(r,t,rs,ts,a));
function rbox(w,h,d,b=.06){b=Math.min(b,w/2.2,h/2.2,d/2.2);return geo(`r${w},${h},${d},${b}`,()=>{const s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.lineTo(-x,-y);const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:4});g.translate(0,0,-(d-2*b)/2);return g})}
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
function rrect(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function starPath(x,cx,cy,r1,r2,n=5){x.beginPath();for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=-PI/2+i*PI/n;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.closePath()}
function textTex(t,bg,fg,w=320,h=110,fs=50){return canvasTex(w,h,(x)=>{x.fillStyle=bg;rrect(x,6,6,w-12,h-12,30);x.fill();x.lineWidth=6;x.strokeStyle='rgba(255,255,255,.7)';x.stroke();x.fillStyle=fg;x.font=`800 ${fs}px "Baloo 2",Nunito,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2+4)})}
const glowTex=canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,'rgba(255,255,255,.75)');g.addColorStop(.5,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
glowTex.encoding=THREE.LinearEncoding;

// ================= Gewölbte Welt (Rolling-Log-Effekt) =================
const CURVE_K=.0085,CURVE_OFF=15;
THREE.ShaderChunk.project_vertex=`vec4 mvPosition=vec4(transformed,1.0);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
#if !defined(DEPTH_PACKING)&&!defined(NOCURVE)
{vec4 cw=modelMatrix*mvPosition;vec2 cf=vec2(viewMatrix[0][2],viewMatrix[2][2]);float cl=length(cf);float dd=cl>1e-3?-dot(cw.xz-cameraPosition.xz,cf/cl):0.0;float cdz=max(dd-${CURVE_OFF.toFixed(1)},0.0);cw.y-=${CURVE_K.toFixed(5)}*cdz*cdz;mvPosition=viewMatrix*cw;}
#else
mvPosition=modelViewMatrix*mvPosition;
#endif
gl_Position=projectionMatrix*mvPosition;`;
const CURVE_GLSL=`vec2 cf=vec2(viewMatrix[0][2],viewMatrix[2][2]);float cl=length(cf);float dd=cl>1e-3?-dot(w.xz-cameraPosition.xz,cf/cl):0.;float cdz=max(dd-${CURVE_OFF.toFixed(1)},0.);w.y-=${CURVE_K.toFixed(5)}*cdz*cdz;`;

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
 hat:{none:{n:'Ohne Hut',p:0},capb:{n:'Kappe Blau',c:'#4a7be0',p:600},cap:{n:'Kappe Rot',c:'#e0584a',p:600},beanie:{n:'Mütze Senf',c:'#e8b04a',p:700},
  straw:{n:'Strohhut',c:'#f0d48a',p:900},flower:{n:'Blumenkranz',c:'#ff9ec4',p:1200},crown:{n:'Festkrone',c:'#ffd24a',p:0,special:1}},
 top:{tee:{n:'T-Shirt Weiß',c:'#fbfbf5',p:300},teem:{n:'T-Shirt Mint',c:'#8fe0c4',p:400},stripe:{n:'Streifenshirt',c:'#ffffff',c2:'#3a6ec8',p:700,pat:'stripe'},
  hood:{n:'Hoodie Senf',c:'#e8b04a',p:1100,hood:1,ls:1},sweat:{n:'Pulli Rosa',c:'#f7a6b8',p:900,ls:1},dress:{n:'Sommerkleid',c:'#ffd36e',c2:'#ffffff',p:1400,dress:1,pat:'dots'},
  sailor:{n:'Matrosenhemd',c:'#ffffff',c2:'#2a4a8a',p:1000,collar:1},festive:{n:'Festgewand',c:'#6a3ec8',c2:'#ffd24a',dress:1,pat:'stars',p:0,special:1}},
 bot:{shorts:{n:'Jeansshorts',c:'#5a7fb8',p:300},pants:{n:'Stoffhose Beige',c:'#d8c49a',p:600,long:1},skirt:{n:'Rock Kirschrot',c:'#d84a5a',p:700,skirt:1},cargo:{n:'Cargohose Oliv',c:'#7a8a4a',p:800,long:1}},
 shoe:{sneaker:{n:'Sneaker Weiß',c:'#ffffff',p:400},boots:{n:'Stiefel Braun',c:'#7a4a2a',p:800,tall:1},sandal:{n:'Sandalen',c:'#c88a4a',p:350},rain:{n:'Gummistiefel Gelb',c:'#ffd23a',p:900,tall:1}}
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
const BEARD={none:'Ohne',stoppel:'Dreitagebart',schnurr:'Schnurrbart',kinn:'Kinnbart',voll:'Vollbart'};
const ACC={none:'Ohne',brille:'Runde Brille',eckig:'Eckige Brille',sonne:'Sonnenbrille'};
const hairSort=g=>Object.keys(HAIR).sort((a,b)=>{const r=k=>g==='d'?0:HAIR[k].g===g?0:HAIR[k].g==='u'?1:2;return r(a)-r(b)});
const EYES={rund:'Rund',froh:'Fröhlich',sanft:'Sanft',funkel:'Funkelnd',wimpern:'Wimpern'};
const WALLS=[{n:'Creme',a:'#f6ead2',b:'#efdfc0',k:'plain'},{n:'Mintstreifen',a:'#e6f6ee',b:'#bfe8d4',k:'stripe'},{n:'Rosa Punkte',a:'#fde6ec',b:'#f6b9c9',k:'dots'},{n:'Holzvertäfelung',a:'#c9925e',b:'#b07a48',k:'wood'},{n:'Himmelblau',a:'#d6ecfb',b:'#ffffff',k:'cloud'},{n:'Ziegel',a:'#d98a6a',b:'#f3e6d6',k:'brick'}];
const FLOORS=[{n:'Holzdielen',a:'#c8945e',b:'#b07c48',k:'plank'},{n:'Schachbrett',a:'#f5efe2',b:'#7aa6a0',k:'check'},{n:'Teppich',a:'#9fb8e0',b:'#8aa6d4',k:'soft'},{n:'Fliesen',a:'#eef3f5',b:'#c9d6dc',k:'tile'},{n:'Dunkles Holz',a:'#7a5034',b:'#664128',k:'plank'}];

// ================= Insel-Geometrie =================
const R0=25;
function islandR(a){return R0+2.6*Math.sin(3*a+.5)+1.8*Math.cos(5*a+1.3)+1.1*Math.sin(7*a)}
function edgeI(x,z){return islandR(Math.atan2(z,x))-Math.hypot(x,z)}
const RIV=[[27,-11],[17,-10.5],[10,-12.5],[4,-13.5],[-3,-12.2],[-9,-14],[-15,-16.5],[-28,-16]],RW=1.6;
function segD(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,h=clamp(((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(px-ax-dx*h,pz-az-dz*h)}
function polyD(x,z,p){let d=1e9;for(let i=0;i<p.length-1;i++)d=Math.min(d,segD(x,z,p[i][0],p[i][1],p[i+1][0],p[i+1][1]));return d}
const riverE=(x,z)=>polyD(x,z,RIV)-RW;
function edge(x,z){return Math.min(edgeI(x,z),riverE(x,z))}
const BRIDGES=[{x:0,z:-12.76},{x:14,z:-11.36}];
function onBridge(x,z){for(const b of BRIDGES)if(Math.abs(x-b.x)<1.0&&Math.abs(z-b.z)<3.05)return b;return null}
const PATHS=[[[0,-1.5],[-3,2],[-7,7.4]],[[0,-1.5],[5,-2.6],[9.8,-2.4]],[[0,-1.5],[-6,-3],[-12,-3.3]],[[0,-1.5],[6,3],[11,9.6]],[[0,-1.5],[1.5,6],[3,15.6]],[[0,-1.5],[3.2,-5.6],[0,-9.7]],[[0,-15.8],[0,-22.2]],[[0,-1.5],[-7,1.2],[-15,4.9]],[[14,-8.3],[12.5,-5],[9.8,-2.4]],[[14,-14.4],[8,-18],[1,-21.8]]];
const pathD=(x,z)=>{let d=1e9;for(const p of PATHS)d=Math.min(d,polyD(x,z,p));return d};
function n2(x,z){return Math.sin(x*.35+Math.cos(z*.27))*.5+Math.sin(z*.31+x*.13)*.5}
function hAt(x,z){const e=edgeI(x,z);const pf=sstep(5,8,Math.hypot(x,z+1.5))*sstep(.6,2,pathD(x,z));let h;if(e>3.4)h=.5+n2(x,z)*.07*pf;else if(e>0){const t=e/3.4;h=.04+.46*t*t*(3-2*t)+(t>.8?n2(x,z)*.07*pf*(t-.8)*5:0)}else h=Math.max(-2.6,.04+e*.42);
 const er=riverE(x,z);if(er<.08){const hr=er>-.22?lerp(h,-.95,sstep(.08,-.22,er)):Math.max(-1.25,-.95+(er+.22)*.25);if(hr<h)h=hr}
 if(e>2.5)h+=platOff(x,z);return h}
const PLAT={x:14,z:13.6},RAMPU=(()=>{const l=Math.hypot(-1,-.15);return[-1/l,-.15/l]})();
const platR=a=>3.9+.45*Math.sin(3*a+.4);
function platOff(x,z){const dx=x-PLAT.x,dz=z-PLAT.z;if(dx*dx+dz*dz>81)return 0;const d=Math.hypot(dx,dz),pe=platR(Math.atan2(dz,dx))-d;let o=pe>=0?1.6:pe>-.22?1.6*(1+pe/.22):0;
 const along=dx*RAMPU[0]+dz*RAMPU[1],lat=Math.abs(-dx*RAMPU[1]+dz*RAMPU[0]),s=along-platR(Math.atan2(RAMPU[1],RAMPU[0]));if(lat<1&&s>-1&&s<3.6)o=Math.max(o,1.6*clamp(1-(s+.1)/3.4,0,1));return o}
function gY(x,z){const b=onBridge(x,z);return b?Math.max(hAt(x,z),.52+.3*Math.cos(clamp((z-b.z)/3,-1,1)*PI/2)):hAt(x,z)}
const LHA=-PI/2,LH=[Math.cos(LHA)*(islandR(LHA)-5.5),Math.sin(LHA)*(islandR(LHA)-5.5)];
const POS={plaza:[0,-1.5],holmTent:[0,-6.2],board:[-3.4,-3.4],house:[-7,5],shop:[9,-4],mira:[-12,-6],bruno:[11,7],pip:[3,13],salon:[-15,3],lh:LH};
const RX=400,RZ=0;// Innenraum

// ================= Renderer & Szene =================
const cv=$('#gl');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.94;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xbfe8ff,70,190);
const cam=new THREE.PerspectiveCamera(30,1,.1,1000);
const U={t:{value:0}};scene.add(cam);
const tint=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshBasicMaterial({color:0xffffff,blending:THREE.MultiplyBlending,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));tint.position.z=-.6;tint.renderOrder=999;tint.frustumCulled=false;cam.add(tint);const TINT=C('#7f93e6');
const hemi=new THREE.HemisphereLight(0xffffff,0x8a7a5a,.7);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2.4);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:150});
sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=2.5;scene.add(sun);scene.add(sun.target);
const roomLight=new THREE.PointLight(0xffd9a0,1,14,2);roomLight.position.set(RX,2.6,RZ);scene.add(roomLight);
const lhLight=new THREE.PointLight(0xffe2a0,0,30,2);scene.add(lhLight);

// Himmel
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunD:{value:new THREE.Vector3(0,1,0)},sunC:{value:new THREE.Color()}},
vertexShader:`varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform vec3 top,hor,sunC,sunD;varying vec3 vP;void main(){float h=clamp(vP.y,0.,1.);vec3 c=mix(hor,top,pow(h,.38));float s=max(dot(normalize(vP),normalize(sunD)),0.);c+=sunC*(pow(s,60.)*.8+pow(s,6.)*.12);gl_FragColor=vec4(c*.92,1.);
#include <encodings_fragment>
}`});
const skyG=new THREE.Group();scene.add(skyG);
skyG.add(new THREE.Mesh(new THREE.SphereGeometry(450,32,16),skyMat));
const starGeo=new THREE.BufferGeometry();{const a=[],r=mulberry(9);for(let i=0;i<700;i++){const th=r()*TAU,ph=Math.acos(r()*.95);a.push(Math.sin(ph)*Math.cos(th)*420,Math.cos(ph)*420,Math.sin(ph)*Math.sin(th)*420)}starGeo.setAttribute('position',new THREE.Float32BufferAttribute(a,3))}
const starMat=new THREE.PointsMaterial({size:2.2,sizeAttenuation:false,color:0xffffff,transparent:true,opacity:0,fog:false,depthWrite:false});starMat.defines={NOCURVE:''};
skyG.add(new THREE.Points(starGeo,starMat));

// Wasser
const waterMat=new THREE.ShaderMaterial({transparent:true,fog:false,uniforms:{uT:U.t,uShallow:{value:C('#78d8e8')},uDeep:{value:C('#2b8fc8')},uSky:{value:new THREE.Color()},uDay:{value:1},uRiv:{value:RIV.map(p=>new THREE.Vector2(p[0],p[1]))}},
vertexShader:`uniform float uT;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=sin(w.x*.6+uT*1.3)*.03+cos(w.z*.5+uT*1.1)*.03;vW=w.xyz;${CURVE_GLSL}gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform float uT,uDay;uniform vec3 uShallow,uDeep,uSky;uniform vec2 uRiv[8];varying vec3 vW;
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
col=mix(col,vec3(1.,1.,.98),foam*.9);
col=mix(col,uSky,smoothstep(45.,110.,d)*.6);
float a=mix(.6,.97,1.-smoothstep(-3.5,0.,fe));a=max(a,foam);
gl_FragColor=vec4(col*mix(.28,1.,uDay),a);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
{const w=new THREE.Mesh(new THREE.PlaneGeometry(260,260,120,120).rotateX(-PI/2),waterMat);w.renderOrder=2;scene.add(w)}

// Terrain (Dreiecksmuster-Gras, Erdklippen, Trampelpfade)
const groundTex=canvasTex(256,256,(x,s)=>{x.fillStyle='#ececec';x.fillRect(0,0,s,s);const r=mulberry(8);
 for(let i=0;i<70;i++){const px=r()*s,py=r()*s,sz=9+r()*7,a=r()*TAU;x.fillStyle=r()<.55?'#d0d0d0':'#ffffff';for(const ox of[-s,0,s])for(const oy of[-s,0,s]){x.beginPath();for(let k=0;k<3;k++){const b=a+k*TAU/3;x.lineTo(px+ox+Math.cos(b)*sz,py+oy+Math.sin(b)*sz*.85)}x.closePath();x.fill()}}},[22,22]);
{const N=300,SZ=74,g=new THREE.PlaneGeometry(SZ,SZ,N,N);g.rotateX(-PI/2);
 const p=g.attributes.position,col=new Float32Array(p.count*3),H=new Float32Array(p.count),c=new THREE.Color(),gc=new THREE.Color();
 for(let i=0;i<p.count;i++){H[i]=hAt(p.getX(i),p.getZ(i));p.setY(i,H[i])}
 const gA=C('#58b84a'),gB=C('#4aa83f'),gC=C('#68c456'),sand=C('#f4e2b2'),wet=C('#d9c28c'),deep=C('#a99060'),dirt=C('#d9b987'),bed=C('#c2b083'),cl1=C('#c88a58'),cl2=C('#e0a676'),W1=N+1,cs=SZ/N;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),ix=i%W1,iz=Math.floor(i/W1);const ei=edgeI(x,z),er=riverE(x,z),e=Math.min(ei,er);
  const n=n2(x*1.9,z*1.9)+Math.sin(x*3.1)*Math.cos(z*2.7)*.25;gc.copy(gA).lerp(n>0?gC:gB,Math.min(1,Math.abs(n)*.9));
  const gx=ix>0&&ix<N?Math.abs(H[i+1]-H[i-1]):0,gz=iz>0&&iz<N?Math.abs(H[i+W1]-H[i-W1]):0,grad=Math.max(gx,gz)/(2*cs);
  if(er<ei&&er<-.25)c.copy(bed);
  else if(grad>1.6&&H[i]>-.9){c.copy(cl1).lerp(cl2,(Math.sin(H[i]*14)>0?.8:.15))}
  else if(er<ei)c.copy(gc);
  else if(e>2.9)c.copy(gc);else if(e>2.3)c.copy(sand).lerp(gc,(e-2.3)/.6);else if(e>.6)c.copy(sand);else if(e>-.4)c.copy(wet).lerp(sand,e+.4);else c.copy(deep).lerp(wet,clamp(1+(e+.4)/4,0,1));
  if(e>1.4&&grad<1.2){const pd=pathD(x,z);if(pd<1.3)c.lerp(dirt,sstep(1.3,.75,pd)*.95)}
  col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,map:groundTex,roughness:1}));m.receiveShadow=true;scene.add(m);
 const sf=new THREE.Mesh(new THREE.PlaneGeometry(400,400).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:C('#1f6fa0')}));sf.position.y=-3;scene.add(sf)}

// Platz
{const tx=canvasTex(512,512,(x,w)=>{x.fillStyle='#d9d0bc';x.fillRect(0,0,w,w);const r=mulberry(4);for(let ring=0;ring<7;ring++){const rr=ring*36+18,n=Math.max(1,Math.floor(ring*7.5));for(let i=0;i<n;i++){const a=i/n*TAU+ring;x.fillStyle=['#e9e1cf','#cfc4ad','#ddd3bd','#f1ead9'][Math.floor(r()*4)];x.beginPath();x.ellipse(256+Math.cos(a)*rr,256+Math.sin(a)*rr,15+r()*4,12+r()*4,a,0,TAU);x.fill()}}});
 const m=mesh(new THREE.CylinderGeometry(4.4,4.5,.08,64),new THREE.MeshStandardMaterial({map:tx,roughness:.95}),0,.53,-1.5,false);scene.add(m)}

// Gras-Büschel (instanziert, wiegend)
const grassMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
grassMat.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;transformed.x+=sin(uT*1.8+ph)*.18*position.y;transformed.z+=cos(uT*1.4+ph)*.12*position.y;
#endif`)};
{const parts=[];for(let i=0;i<5;i++){const c=new THREE.SphereGeometry(.05,6,5);c.scale(.8,4.2,.3);c.translate(0,.19,0);c.rotateZ((i-2)*.32);c.rotateY(i*1.3);parts.push(c.toNonIndexed())}
 let n=0;parts.forEach(g=>n+=g.attributes.position.count);const pos=new Float32Array(n*3),nor=new Float32Array(n*3);let o=0;parts.forEach(g=>{pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);o+=g.attributes.position.count});
 const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(pos,3));tg.setAttribute('normal',new THREE.BufferAttribute(nor,3));
 const N=1500,im=new THREE.InstancedMesh(tg,grassMat,N),d=new THREE.Object3D(),r=mulberry(77),cc=new THREE.Color();let k=0,tries=0;
 while(k<N&&tries<40000){tries++;const x=(r()-.5)*60,z=(r()-.5)*60;if(edge(x,z)<3.3||Math.hypot(x,z+1.5)<4.8||pathD(x,z)<1.2||Math.abs(platOff(x,z)-.8)<.75)continue;
  d.position.set(x,hAt(x,z)-.02,z);d.rotation.set(0,r()*TAU,0);const s=.65+r()*.55;d.scale.set(s,s*(.8+r()*.4),s);d.updateMatrix();im.setMatrixAt(k,d.matrix);
  cc.copy(C(pick(['#4fae42','#5cba4a','#6cc658','#47a03c'],r)));im.setColorAt(k,cc);k++}
 im.count=k;im.receiveShadow=true;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;scene.add(im)}

// Wolken
const clouds=new THREE.Group();scene.add(clouds);
{const cm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:C('#ffffff'),emissiveIntensity:.25});cm.defines={NOCURVE:''};const r=mulberry(12);
 for(let i=0;i<9;i++){const g=new THREE.Group();const a=i/9*TAU+r(),d=30+r()*45;g.position.set(Math.cos(a)*d,30+r()*8,Math.sin(a)*d);
  for(let j=0;j<5;j++){const s=2+r()*2.4;const m=mesh(sph(1,16,12),cm,(j-2)*2.2+r(),r()*.6,r()*2-1,true);m.receiveShadow=false;m.scale.set(s*1.35,s*.5,s);g.add(m)}clouds.add(g)}}

// ================= Bausteine =================
const winMat=new THREE.MeshStandardMaterial({color:C('#bfe3f5'),roughness:.25,emissive:C('#ffc66e'),emissiveIntensity:0});
const lampMat=new THREE.MeshStandardMaterial({color:C('#fff1c8'),roughness:.5,emissive:C('#ffd27a'),emissiveIntensity:.2});
const fireMat=new THREE.MeshBasicMaterial({color:C('#ffb347'),toneMapped:false});
const fire2Mat=new THREE.MeshBasicMaterial({color:C('#ffe27a'),toneMapped:false});
const spMats={};function spMat(c){return spMats[c]||(spMats[c]=new THREE.SpriteMaterial({map:glowTex,color:C(c),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}))}
function glow(c,s){const sp=new THREE.Sprite(spMat(c).clone());sp.renderOrder=1000;sp.scale.set(s,s,s);return sp}
const nightGlows=[];// Sprites die nachts leuchten

function patTex(kind,c1,c2){return geo('pt'+kind+c1+c2,()=>canvasTex(128,128,(x)=>{x.fillStyle=c1;x.fillRect(0,0,128,128);x.fillStyle=c2;
 if(kind==='stripe')for(let i=0;i<128;i+=32)x.fillRect(0,i,128,13);
 else if(kind==='dots'){for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.beginPath();x.arc(i*32+8+(j%2)*16,j*32+16,6,0,TAU);x.fill()}}
 else if(kind==='stars'){for(let i=0;i<4;i++)for(let j=0;j<3;j++){starPath(x,i*32+16+(j%2)*16,j*43+20,11,5);x.fill()}}
 else if(kind==='awning')for(let i=0;i<128;i+=32)x.fillRect(i,0,16,128);
},[kind==='awning'?1:3,kind==='awning'?1:1.5]))}
function clothMat(it){if(!it.pat)return M(it.c);return MC['cm'+it.n]||(MC['cm'+it.n]=new THREE.MeshStandardMaterial({map:patTex(it.pat,it.c,it.c2),roughness:.9}))}

// ---------- Figuren ----------
function darker(h,k=.88){const c=new THREE.Color(h);c.multiplyScalar(k);return '#'+c.getHexString()}
function face(head,L,hs){
 const black=M('#2a1f18',{roughness:.3}),white=new THREE.MeshBasicMaterial({color:0xffffff}),ic=M(L.eyeC||EYEC[0],{roughness:.22}),skinM=M(L.skin,{roughness:.7}),hcM=M(L.hairC,{roughness:.6});
 const z=hs*.9,fem=L.g==='w';
 for(const s of[-1,1]){const ex=s*.15;
  if(L.eyes==='froh'){head.add(mesh(tor(.05,.016,PI,6,14),black,ex,.01,z+.01,false))}
  else{const sy=L.eyes==='sanft'?.8:1.28,big=L.eyes==='funkel';
   const ir=mesh(sph(big?.07:.062,18,14),ic,ex,-.005,z-.014,false);ir.scale.set(1,sy,.42);head.add(ir);
   const pu=mesh(sph(.03,12,10),black,ex,-.012,z+.006,false);pu.scale.set(1,sy*1.15,.4);head.add(pu);
   head.add(mesh(sph(big?.023:.018,8,6),white,ex+s*.004+.017,.032*sy,z+.03,false));if(big)head.add(mesh(sph(.011,6,5),white,ex-.016,-.04,z+.03,false));
   const lash=mesh(tor(big?.071:.066,.014,PI,6,18),black,ex,-.006,z-.004,false);lash.scale.y=sy*.98;head.add(lash);
   if(L.eyes==='sanft'){const lid=mesh(sph(.068,14,10),skinM,ex,.035,z-.02,false);lid.scale.set(1.06,.62,.46);head.add(lid)}
   if(L.eyes==='wimpern'||fem)for(let k=0;k<2;k++){const l=mesh(cone(.013,.06,5),black,ex+s*(.062+k*.016),.045-k*.024,z-.012,false);l.rotation.z=-s*(1.05+k*.45);head.add(l)}}
  const ck=mesh(sph(.065,12,8),M('#ff98a4',{transparent:true,opacity:.5}),s*.25,-.09,hs*.78,false);ck.scale.set(1.3,.7,.4);head.add(ck);
  const br=mesh(sph(.05,10,8),hcM,ex,.158,z-.028,false);br.scale.set(1.5,fem?.3:.42,.45);br.rotation.z=-s*(fem?.18:.08);head.add(br);
  const ear=mesh(sph(.08,12,10),skinM,s*.395,-.03,-.01);ear.scale.set(.5,.95,.7);head.add(ear);
 }
 const nc=new THREE.Color(L.skin).lerp(new THREE.Color('#ff8a7a'),.22).multiplyScalar(.95);const n=mesh(sph(.034,12,10),M('#'+nc.getHexString(),{roughness:.6}),0,-.07,hs*.965,false);n.scale.set(1.1,.85,.85);head.add(n);
 const m=mesh(tor(.036,.011,PI,6,12),M('#7a3a2a'),0,-.15,z-.005,false);m.rotation.z=PI;head.add(m);
 // Bart
 const bd=L.beard||'none';
 if(bd!=='none'){const bg=new THREE.Group();bg.scale.set(1.05,.95,.98);head.add(bg);const hcd=M(L.hairC,{roughness:.75,side:THREE.DoubleSide});
  if(bd==='stoppel'){const sc=new THREE.Color(L.hairC).lerp(new THREE.Color(L.skin),.35);bg.add(mesh(beardGeo('stoppel'),M('#'+sc.getHexString(),{transparent:true,opacity:.62,roughness:1,side:THREE.DoubleSide,depthWrite:false}),0,0,0,false))}
  if(bd==='voll'||bd==='kinn')bg.add(mesh(beardGeo(bd),hcd,0,0,0));
  if(bd==='schnurr'||bd==='voll'||bd==='kinn')for(const s2 of[-1,1])bg.add(mesh(geo('must'+s2,()=>lockGeo([V3(0,-.092,.43),V3(s2*.06,-.1,.425),V3(s2*.115,-.13,.395),V3(s2*.145,-.165,.36)],.04,.75,.3,10,8)),hcd,0,0,0,false));
  if(bd!=='stoppel'){m.position.set(0,-.175,hs*.98);m.scale.setScalar(.85)}}
 // Brille
 const ac=L.acc||'none';
 if(ac!=='none'){const fr=M(ac==='sonne'?'#2a2a2a':ac==='eckig'?'#3a2a20':'#c9a04a',{roughness:.35,metalness:ac==='brille'?.6:0});
  for(const s of[-1,1]){if(ac==='eckig'){const f=mesh(rbox(.15,.11,.02,.02),fr,s*.15,.0,z+.06,false);head.add(f);const gl=mesh(rbox(.13,.09,.01,.02),new THREE.MeshStandardMaterial({color:C('#e8f4ff'),transparent:true,opacity:.25,roughness:.05}),s*.15,0,z+.065,false);head.add(gl)}
   else{const r=mesh(tor(.075,.012,TAU,8,24),fr,s*.15,0,z+.055,false);head.add(r);if(ac==='sonne'){const d=mesh(cyl(.075,.075,.01,20),new THREE.MeshStandardMaterial({color:C('#1a1a24'),roughness:.15,metalness:.3}),s*.15,0,z+.055,false);d.rotation.x=PI/2;head.add(d)}}
   const t=mesh(cyl(.01,.01,.3,6),fr,s*.37,.02,.18,false);t.rotation.x=PI/2;head.add(t)}
  const bridge=mesh(cyl(.01,.01,.08,6),fr,0,.01,z+.065,false);bridge.rotation.z=PI/2;head.add(bridge)}
}
// ----- Frisuren: modellierte Strähnen -----
const HG=(r,t,p)=>new THREE.Vector3(r*Math.sin(t)*Math.sin(p),r*Math.cos(t),r*Math.sin(t)*Math.cos(p));
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
function lockGeo(pts,w,flat=.5,tip=.2,seg=12,rs=8){
 const cv=new THREE.CatmullRomCurve3(pts);const pos=[],idx=[];const T=new THREE.Vector3(),O=new THREE.Vector3(),N=new THREE.Vector3(),B=new THREE.Vector3();
 for(let i=0;i<=seg;i++){const t=i/seg;const P=cv.getPointAt(t);cv.getTangentAt(t,T);O.copy(P);if(O.lengthSq()<1e-6)O.set(0,1,0);O.normalize();N.copy(O).addScaledVector(T,-O.dot(T));if(N.lengthSq()<1e-6)N.set(0,0,1);N.normalize();B.crossVectors(T,N).normalize();
  const r=w*(t<.12?.75+t*2.1:1)*((1-t)*(1-tip)+tip);
  for(let j=0;j<=rs;j++){const a=j/rs*TAU;const c=Math.cos(a)*r,sn=Math.sin(a)*r*flat;pos.push(P.x+B.x*c+N.x*sn,P.y+B.y*c+N.y*sn,P.z+B.z*c+N.z*sn)}}
 for(let i=0;i<seg;i++)for(let j=0;j<rs;j++){const a=i*(rs+1)+j,b=a+rs+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
function beardGeo(kind){return geo('beardN'+kind,()=>{const P=kind==='kinn'?.55:1.62,nP=32,nT=12,pos=[],idx=[];
 for(let i=0;i<=nP;i++){const ph=-P+2*P*i/nP,side=Math.min(1,Math.abs(ph)/1.62);
  const t0=kind==='kinn'?PI*.685:lerp(PI*.685,PI*.44,Math.pow(side,1.5)),t1=kind==='kinn'?PI*.9:lerp(PI*.93,PI*.62,Math.pow(side,2.2));
  for(let j=0;j<=nT;j++){const f=j/nT,th=lerp(t0,t1,f);let r=.422;
   if(kind!=='stoppel'){const vol=kind==='kinn'?.07:.075;r+=vol*Math.pow(Math.sin(f*PI),.7)*(1-side*.55)+.012*Math.sin(ph*11+f*6)*Math.sin(f*PI);if(kind==='voll'||kind==='kinn')r+=.05*(1-side)*f*f*(kind==='kinn'?1.2:1)}else r+=.004;
   pos.push(r*Math.sin(th)*Math.sin(ph),r*Math.cos(th),r*Math.sin(th)*Math.cos(ph))}}
 for(let i=0;i<nP;i++)for(let j=0;j<nT;j++){const a=i*(nT+1)+j,b=a+nT+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g})}
function bumpGeo(g){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=1+.055*Math.sin(x*22)*Math.sin(y*19+1)*Math.sin(z*21+2);p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g}
let HSKIN='#f6c9a0';function L_hc_fade(c){const k=new THREE.Color(c).lerp(new THREE.Color(HSKIN),.5);return '#'+k.getHexString()}
function addHair(head,id,c,hat,skin){if(skin)HSKIN=skin;
 if(!HAIR[id])id='kurz';
 const m=M(c,{roughness:.5,side:THREE.DoubleSide}),acc=M('#ff6b8a',{roughness:.4});
 const hg=new THREE.Group();if(hat){hg.scale.set(1.01,.94,.97);hg.position.y=-.008}else hg.scale.set(1.05,.95,1.0);head.add(hg);
 const L=(key,list,w,flat=.5,tip=.2)=>list.forEach((pts,i)=>hg.add(mesh(geo('hl'+id+key+i,()=>lockGeo(pts,w,flat,tip)),m)));
 const shell=(back=.62,r=.45,front=.34)=>{back=Math.max(back,.72);hg.add(mesh(geo(`hsT${r},${front}`,()=>new THREE.SphereGeometry(r,32,14,0,TAU,0,PI*front)),m));hg.add(mesh(geo(`hsB${r},${back}`,()=>new THREE.SphereGeometry(r,32,20,PI*.85,PI*1.3,0,PI*back)),m))};
 const fringe=(ps,len=.4,sweep=0)=>ps.map(p=>[HG(.43,PI*.1,p*.4),HG(.5,PI*.27,p+sweep*.5),HG(.47,PI*len,p+sweep)]);
 const sides=(len=.6)=>[-1,1].map(s=>[HG(.45,PI*.3,s*1.2),HG(.48,PI*.45,s*1.3),HG(.46,PI*len,s*1.28)]);
 const ring=(from,n)=>{const a=[];for(let i=0;i<n;i++)a.push(from+i*(TAU-2*from)/(n-1));return a};
 const curtain=(endY,wave=0,n=12)=>ring(1.0,n).map((p,i)=>{const pts=[HG(.45,PI*.36,p)];for(let k=1;k<=4;k++){const f=k/4,y=lerp(.05,endY,f),pp=p+(wave?Math.sin(f*PI*2.2+i)*wave:0),bb=HG(.45,PI*.5,pp);pts.push(V3(bb.x*(1.12+f*.05),y,bb.z*(1.1+f*.03)))}return pts});
 const panel=(endY,r0=.455,r1=.52)=>{const h=.12-endY;hg.add(mesh(geo(`hp${endY}`,()=>new THREE.CylinderGeometry(r0,r1,h,32,1,true,PI*.32,PI*1.36)),m,0,.12-h/2,-.01))};
 const midpart=()=>{const a=[];for(const s of[-1,1])for(let i=0;i<3;i++)a.push([HG(.44,PI*.07,s*.2),HG(.5,PI*.28,s*(.35+i*.28)),HG(.47,PI*.47,s*(.62+i*.33))]);return a};
 switch(id){
 case 'kurz':shell(.6);L('f',fringe([-.62,-.32,-.02,.28,.58],.38,.18),.12,.45,.22);L('s',sides(.56),.1,.5,.3);break;
 case 'seite':shell(.62);L('f',fringe([-.75,-.5,-.25,0,.25,.5],.41,.5),.12,.45,.2);L('s',sides(.62),.11,.5,.3);break;
 case 'bob':shell(.7,.47);L('f',fringe([-.6,-.36,-.12,.12,.36,.6],.42,0),.12,.45,.35);L('c',ring(1.0,11).map(p=>[HG(.46,PI*.32,p),HG(.53,PI*.6,p),HG(.47,PI*.8,p*.98)]),.17,.4,.6);break;
 case 'lang':shell(.7);panel(-.6);L('f',midpart(),.12,.45,.25);L('c',curtain(-.62),.15,.4,.3);break;
 case 'mittel':shell(.7);panel(-.28);L('f',fringe([-.6,-.35,-.1,.15,.4,.62],.41,.3),.12,.45,.25);L('c',curtain(-.3),.15,.42,.4);break;
 case 'wellen':shell(.7);panel(-.78,.455,.55);L('f',midpart(),.12,.45,.25);L('c',curtain(-.82,.1),.15,.4,.3);break;
 case 'zopf':shell(.64);L('f',fringe([-.7,-.45,-.2,.05,.3,.55],.41,.45),.12,.45,.2);L('s',sides(.6),.1,.5,.3);
  {const tie=mesh(tor(.07,.025,TAU,8,16),acc,0,.34,-.4);tie.rotation.x=.9;hg.add(tie)}
  L('t',[[V3(0,.36,-.42),V3(0,.3,-.6),V3(0,.05,-.7),V3(0,-.25,-.64),V3(0,-.5,-.52)],[V3(.03,.34,-.44),V3(.06,.22,-.64),V3(.07,-.05,-.68),V3(.04,-.36,-.6)]],.2,.85,.25);break;
 case 'zoepfe':shell(.64);L('f',midpart(),.12,.45,.25);for(const s of[-1,1]){const tp=HG(.47,PI*.42,s*2.0);hg.add(mesh(sph(.055,10,8),M('#ffd24a',{roughness:.4}),tp.x,tp.y,tp.z));L('t'+s,[[tp.clone(),V3(tp.x*1.35,tp.y-.1,tp.z*1.3),V3(tp.x*1.5,tp.y-.4,tp.z*1.35),V3(tp.x*1.35,-.58,tp.z*1.2)]],.14,.7,.25)}break;
 case 'dutt':shell(.62);L('f',fringe([-.6,-.35,-.1,.15,.4],.4,.3),.12,.45,.22);L('s',sides(.58),.1,.5,.3);if(!hat){const b=HG(.5,PI*.2,PI);hg.add(mesh(geo('bun',()=>bumpGeo(new THREE.SphereGeometry(.17,24,18))),m,b.x,b.y+.05,b.z));const t=mesh(tor(.13,.03,TAU,8,20),acc,b.x,b.y-.05,b.z+.03);t.rotation.x=1.2;hg.add(t)}break;
 case 'buns':shell(.64);L('f',midpart(),.12,.45,.25);if(!hat)for(const s of[-1,1]){const b=HG(.47,PI*.24,s*1.9);hg.add(mesh(geo('bun2',()=>bumpGeo(new THREE.SphereGeometry(.14,22,16))),m,b.x*1.08,b.y+.05,b.z*1.08))}break;
 case 'igel':shell(.58,.45,.36);if(!hat){const sp=[];for(const [t,n] of [[.06,3],[.18,6],[.32,8]])for(let i=0;i<n;i++){const p=i/n*TAU+t*3;sp.push([HG(.43,PI*t,p),HG(.58,PI*(t-.03),p+.05),HG(.7,PI*Math.max(.01,t-.1),p+.1)])}L('sp',sp,.1,.6,0)}L('f',fringe([-.5,-.2,.1,.4],.34,.2),.11,.5,0);break;
 case 'tolle':shell(.6,.45,.36);L('s',sides(.55),.1,.5,.3);if(!hat)L('t',[[V3(0,.34,-.28),V3(0,.52,.02),V3(0,.58,.28),V3(0,.46,.47),V3(0,.32,.5)],[V3(-.17,.32,-.24),V3(-.18,.47,.05),V3(-.17,.5,.3),V3(-.14,.38,.46)],[V3(.17,.32,-.24),V3(.18,.47,.05),V3(.17,.5,.3),V3(.14,.38,.46)]],.2,.5,.45);else L('f',fringe([-.4,-.1,.2],.36,.3),.12,.45,.2);break;
 case 'afro':if(hat)shell(.66,.5);else{hg.add(mesh(geo('afroB',()=>bumpGeo(new THREE.SphereGeometry(.66,40,30,PI*.82,PI*1.36,0,PI*.72))),m,0,.08,-.04));hg.add(mesh(geo('afroT',()=>bumpGeo(new THREE.SphereGeometry(.66,40,16,0,TAU,0,PI*.36))),m,0,.08,-.04))}L('f',fringe([-.5,-.2,.1,.4],.36,0),.12,.5,.3);break;
 case 'locken':shell(.64,.46);{const r=mulberry(11);for(let t=hat?.38:.08;t<.66;t+=.1){const n=Math.round(14*Math.sin(PI*t)+3);for(let i=0;i<n;i++){const p=i/n*TAU+t*5;if(Math.abs(Math.atan2(Math.sin(p),Math.cos(p)))<.75&&t>.27)continue;const q=HG(.47+r()*.02,PI*t,p);hg.add(mesh(sph(.085,10,8),m,q.x,q.y,q.z))}}for(let p=-.6;p<=.61;p+=.3){const q=HG(.48,PI*(hat?.36:.3),p);hg.add(mesh(sph(.08,10,8),m,q.x,q.y,q.z))}}break;
 case 'stoppel':hg.add(mesh(geo('hsStop',()=>new THREE.SphereGeometry(.438,32,18,0,TAU,0,PI*.47)),m));hg.add(mesh(geo('hsStopB',()=>new THREE.SphereGeometry(.438,32,18,PI*.85,PI*1.3,0,PI*.7)),m));break;
 case 'glatze':break;
 case 'wuschel':shell(.72,.455,.36);if(!hat){const r=mulberry(4),a=[];for(let i=0;i<16;i++){const t=.05+r()*.32,p=r()*TAU,q=p+(r()-.5)*1.2;a.push([HG(.44,PI*t,p),HG(.53,PI*(t+.06),(p+q)/2),HG(.5,PI*Math.min(.42,t+.14),q)])}L('w',a,.11,.55,.15)}L('f',fringe([-.55,-.25,.05,.35,.6],.37,.25),.12,.5,.15);L('s',sides(.56),.1,.5,.3);break;
 case 'scheitel':shell(.72);L('f',[-1,1].flatMap(s=>[0,1,2].map(i=>[HG(.44,PI*.06,s*.15),HG(.5,PI*.25,s*(.3+i*.25)),HG(.47,PI*.4,s*(.55+i*.3))])),.12,.45,.25);L('s',sides(.58),.1,.5,.3);break;
 case 'undercut':hg.add(mesh(geo('hsStopB2',()=>new THREE.SphereGeometry(.436,32,18,PI*.85,PI*1.3,0,PI*.68)),M(L_hc_fade(c),{roughness:.9,side:THREE.DoubleSide})));hg.add(mesh(geo('hsUT',()=>new THREE.SphereGeometry(.47,32,12,0,TAU,0,PI*.24)),m,0,.02,0));
  if(!hat)L('u',[-.5,-.2,.1,.4].map(p=>[HG(.45,PI*.05,PI+p*.6),HG(.53,PI*.12,p*.8),HG(.52,PI*.25,.9+p*.5),HG(.48,PI*.36,1.4+p*.3)]),.15,.5,.3);break;
 case 'quiff':shell(.72,.45,.36);L('s',sides(.55),.1,.5,.3);if(!hat)L('q',[[V3(0,.36,-.1),V3(0,.5,.12),V3(.02,.52,.32),V3(.03,.44,.44)],[V3(-.14,.34,-.08),V3(-.15,.46,.14),V3(-.12,.47,.34)],[V3(.14,.34,-.08),V3(.16,.46,.14),V3(.14,.46,.34)]],.17,.55,.4);else L('f',fringe([-.4,-.1,.2],.36,.3),.12,.45,.2);break;
 case 'manbun':shell(.72,.45,.34);L('b',[-.7,-.35,0,.35,.7].map(p=>[HG(.47,PI*.36,p),HG(.5,PI*.18,p*.6),HG(.47,PI*.12,PI+p*.4)]),.13,.45,.4);if(!hat){const b=HG(.47,PI*.28,PI);hg.add(mesh(geo('bun3',()=>bumpGeo(new THREE.SphereGeometry(.12,20,14))),m,b.x,b.y+.04,b.z-.04));const t=mesh(tor(.09,.025,TAU,8,18),M('#3a2a20'),b.x,b.y-.02,b.z+.02);t.rotation.x=1.1;hg.add(t)}break;
 case 'iro':{const fm=M(L_hc_fade(c),{roughness:.9,side:THREE.DoubleSide});hg.add(mesh(geo('hsStop',()=>new THREE.SphereGeometry(.438,32,18,0,TAU,0,PI*.47)),fm));hg.add(mesh(geo('hsStopB',()=>new THREE.SphereGeometry(.438,32,18,PI*.85,PI*1.3,0,PI*.7)),fm))}if(!hat){const a=[];for(let i=0;i<7;i++){const t=-.1+i*.13;a.push([HG(.43,PI*Math.abs(t),t<0?0:PI),HG(.6,PI*Math.abs(t-.02),t<0?0:PI),HG(.7,PI*Math.abs(t-.06),t-.06<0?0:PI)])}L('i',a,.09,.35,0)}break;
 case 'surfer':shell(.72);panel(-.12);L('f',fringe([-.7,-.45,-.2,.05,.3,.55,.75],.42,.2),.13,.5,.2);L('c',curtain(-.14,.12,11),.15,.45,.35);break;
 case 'locs':shell(.72);{const a=[];for(const p of ring(.85,16))a.push([HG(.45,PI*.3,p),HG(.5,PI*.5,p),V3(HG(.45,PI*.5,p).x*1.15,-.25,HG(.45,PI*.5,p).z*1.12),V3(HG(.45,PI*.5,p).x*1.12,-.55,HG(.45,PI*.5,p).z*1.08)]);L('l',a,.055,1,.75)}L('f',fringe([-.5,-.2,.1,.4],.38,.1),.06,1,.7);{const t=mesh(tor(.24,.04,TAU,8,24),M('#e8b04a'),0,.2,-.18);t.rotation.x=1.25;hg.add(t)}break;
 case 'flecht':shell(.64);L('f',fringe([-.7,-.45,-.2,.05,.3,.55],.41,.45),.12,.45,.2);L('s',sides(.6),.1,.5,.3);for(let i=0;i<9;i++){const f=i/8;const b=mesh(sph(.085*(1-f*.35),12,10),m,(i%2?.035:-.035),.2-f*.85,-.5+f*.1-Math.sin(f*PI)*.06);b.scale.set(1.25,1.05,.95);b.rotation.z=i%2?.5:-.5;hg.add(b)}hg.add(mesh(sph(.05,8,6),acc,0,-.66,-.41));break;
 }
}
function hatFor(head0,O){
 const h=CL.hat[O.hat];if(!h||O.hat==='none')return;const m=M(h.c,{roughness:.7});const head=new THREE.Group();head.scale.setScalar(1.1);head0.add(head);
 if(O.hat==='cap'||O.hat==='capb'){
  const d=mesh(geo('hdomeC',()=>new THREE.SphereGeometry(.47,32,16,0,TAU,0,PI*.52)),m,0,.035,-.01);d.scale.y=.96;head.add(d);
  for(let i=0;i<6;i++){const sm=mesh(geo('cseam',()=>new THREE.TorusGeometry(.472,.006,4,32,PI*.5)),M(h.c,{roughness:.9}),0,.035,-.01,false);sm.rotation.set(0,i/6*PI,PI/2);sm.scale.y=.96;head.add(sm)}
  const br=mesh(geo('brimC',()=>{const sh=new THREE.Shape();sh.absellipse(0,0,.33,.26,PI,TAU,false);sh.lineTo(-.33,0);const e=new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelSize:.015,bevelThickness:.012,bevelSegments:2,curveSegments:24});e.rotateX(PI/2);return e}),m,0,.07,.34);br.rotation.x=.16;head.add(br);
  head.add(mesh(sph(.04,10,8),M('#ffffff'),0,.485,-.01))}
 else if(O.hat==='beanie'){const d=mesh(geo('hdomeB',()=>new THREE.SphereGeometry(.48,32,16,0,TAU,0,PI*.55)),m,0,.02,-.01);d.scale.y=1.12;head.add(d);
  const cf=mesh(geo('cuffB',()=>new THREE.CylinderGeometry(.5,.505,.14,36,1,true)),M('#d89a3a',{roughness:.85,side:THREE.DoubleSide}),0,.03,-.01);head.add(cf);
  for(let i=0;i<24;i++){const a=i/24*TAU;const rb=mesh(cyl(.012,.012,.14,4),M('#c48a2e'),Math.sin(a)*.503,.03,Math.cos(a)*.503-.01,false);head.add(rb)}
  head.add(mesh(geo('pom',()=>bumpGeo(new THREE.SphereGeometry(.12,18,14))),M('#fff6e0',{roughness:1}),0,.6,-.02))}
 else if(O.hat==='straw'){const g=new THREE.Group();g.position.set(0,.2,-.02);g.rotation.x=-.12;
  g.add(mesh(geo('sbrim',()=>{const c=new THREE.CylinderGeometry(.8,.82,.03,48,2);const p=c.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r>.5)p.setY(i,p.getY(i)-(r-.5)*.14)}c.computeVertexNormals();return c}),m));
  const cr=mesh(geo('scrown',()=>new THREE.CylinderGeometry(.43,.48,.28,36)),m,0,.15,0);g.add(cr);{const tp=mesh(geo('stop',()=>new THREE.SphereGeometry(.43,36,10,0,TAU,0,PI*.5)),m,0,.29,0);tp.scale.y=.25;g.add(tp)}
  g.add(mesh(geo('sband',()=>new THREE.CylinderGeometry(.485,.49,.08,36,1,true)),M('#e2574c',{side:THREE.DoubleSide}),0,.06,0));head.add(g)}
 else if(O.hat==='flower'){const cs=['#ff8fb4','#ffe27a','#ffffff','#b9a0ff','#ff9a6a'];const g=new THREE.Group();g.position.y=.24;g.rotation.x=-.18;head.add(g);
  for(let i=0;i<12;i++){const a=i/12*TAU;const f=new THREE.Group();f.position.set(Math.cos(a)*.46,0,Math.sin(a)*.46);for(let k=0;k<5;k++){const pt=mesh(sph(.045,8,6),M(cs[i%5]),Math.cos(k*1.26)*.045,.02,Math.sin(k*1.26)*.045);pt.scale.y=.5;f.add(pt)}f.add(mesh(sph(.025,6,5),M('#ffc93a'),0,.035,0));g.add(f);const lf=mesh(sph(.05,8,6),M('#6cbf52'),Math.cos(a+.26)*.47,-.01,Math.sin(a+.26)*.47);lf.scale.set(1.4,.45,.8);lf.rotation.y=-a;g.add(lf)}}
 else if(O.hat==='crown'){const g=M('#ffd24a',{metalness:.7,roughness:.28,side:THREE.DoubleSide});head.add(mesh(cyl(.27,.29,.15,24,true),g,0,.44,0));for(let i=0;i<7;i++){const a=i/7*TAU;head.add(mesh(cone(.06,.16,8),g,Math.cos(a)*.27,.58,Math.sin(a)*.27));head.add(mesh(sph(.035,8,6),M(['#ff4f6d','#4fb3ff','#5fd8a0'][i%3],{roughness:.2}),Math.cos(a)*.285,.44,Math.sin(a)*.285))}}
}
function buildChar(L,O){
 L=Object.assign({g:'d',skin:SKINS[1],hair:'kurz',hairC:HAIRC[1],eyes:'rund',eyeC:EYEC[0],beard:'none',acc:'none'},L);
 const g=new THREE.Group(),b=new THREE.Group();g.add(b);
 const skin=M(L.skin,{roughness:.7});
 const top=CL.top[O.top]||CL.top.tee,bot=CL.bot[O.bot]||CL.bot.shorts,shoe=CL.shoe[O.shoe]||CL.shoe.sneaker;
 const tm=clothMat(top),bm=M(bot.c),sm=M(shoe.c,{roughness:.55});
 const legs=[],arms=[];
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.11,.34,0);
  p.add(mesh(cyl(.072,.066,.27,12),bot.long&&!top.dress?bm:skin,0,-.12,0));
  const f=mesh(sph(.095,14,10),sm,0,-.28,.035);f.scale.set(1,.72,1.35);p.add(f);
  if(shoe.tall)p.add(mesh(cyl(.08,.082,.16,12),sm,0,-.2,0));
  b.add(p);legs.push(p)}
 if(top.dress)b.add(mesh(cyl(.23,.4,.38,24),tm,0,.42,0));
 else{b.add(mesh(cyl(.23,.22,.14,20),bm,0,.42,0));
  if(bot.skirt)b.add(mesh(cyl(.23,.35,.2,24),bm,0,.34,0));
  else if(!bot.long)for(const s of[-1,1])b.add(mesh(cyl(.095,.09,.1,12),bm,s*.11,.32,0))}
 const tor0=mesh(cyl(.2,.24,.34,22),tm,0,.64,0);b.add(tor0);
 b.add(mesh(cyl(.07,.08,.08,12),skin,0,.84,0));
 if(top.hood){const h=mesh(sph(.2,16,12),tm,0,.84,-.17);h.scale.set(1.2,.6,.75);b.add(h)}
 if(top.collar){b.add(mesh(cyl(.25,.23,.05,22),M(top.c2),0,.8,0));const t=mesh(cone(.06,.12,3),M('#e0584a'),0,.72,.22);t.rotation.x=PI;b.add(t)}
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.24,.78,0);p.rotation.z=s*.28;
  p.add(mesh(sph(.075,12,10),tm,0,-.02,0));p.add(mesh(cyl(top.ls?.055:.045,top.ls?.05:.04,.26,10),top.ls?tm:skin,0,-.16,0));p.add(mesh(sph(.065,12,10),skin,0,-.3,0));b.add(p);arms.push(p)}
 const head=new THREE.Group();head.position.y=1.15;b.add(head);
 const hs=.42;const hm=mesh(sph(hs,32,24),skin,0,0,0);hm.scale.set(1.05,.95,.98);head.add(hm);
 face(head,L,hs);
 addHair(head,L.hair,L.hairC,O.hat&&O.hat!=='none',L.skin);
 hatFor(head,O);
 g.userData={b,legs,arms,head};
 return g;
}
function buildOwl(){
 const g=new THREE.Group(),b=new THREE.Group();g.add(b);const br=M('#a5784e',{roughness:.75}),lt=M('#f3dfba');
 const body=mesh(sph(.56,30,22),br,0,.66,0);body.scale.set(1,1.12,.95);b.add(body);
 const belly=mesh(sph(.42,24,18),lt,0,.55,.2);belly.scale.set(1,1.1,.8);b.add(belly);
 for(const s of[-1,1]){const ew=mesh(sph(.17,18,14),M('#ffffff',{roughness:.3}),s*.19,1.0,.45);ew.scale.z=.4;b.add(ew);
  const pu=mesh(sph(.085,14,10),M('#2a2018',{roughness:.2}),s*.19,.99,.52,false);pu.scale.z=.4;b.add(pu);
  b.add(mesh(sph(.025,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),s*.19+.03,1.03,.55,false));
  const rim=mesh(tor(.17,.03,TAU,8,24),M('#7a5232'),s*.19,1.0,.47,false);b.add(rim);
  const tf=mesh(cone(.1,.28,8),br,s*.32,1.32,0);tf.rotation.z=-s*.45;b.add(tf)}
 const bk=mesh(cone(.07,.17,12),M('#ffa53a'),0,.86,.55);bk.rotation.x=PI*.62;b.add(bk);
 const sc=mesh(tor(.4,.075,TAU,10,30),M('#3fbf9b'),0,.83,0);sc.rotation.x=PI/2;b.add(sc);
 const tail=mesh(rbox(.16,.36,.06,.03),M('#3fbf9b'),.2,.62,.38);tail.rotation.z=.2;b.add(tail);
 const arms=[],legs=[];
 for(const s of[-1,1]){const w=new THREE.Group();w.position.set(s*.52,.78,0);const wm=mesh(sph(.24,16,12),br,0,-.18,0);wm.scale.set(.4,1,.8);w.add(wm);b.add(w);arms.push(w);
  const f=new THREE.Group();f.position.set(s*.16,.08,.1);const fm=mesh(sph(.08,10,8),M('#ffa53a'),0,0,0);fm.scale.set(1.4,.5,1.6);f.add(fm);b.add(f);legs.push(f)}
 g.userData={b,arms,legs,head:null,owl:1};return g;
}
function animChar(c,t,mv,run){const u=c.userData;const k=mv?(run?1:.75):0;const f=t*(run?13:9);
 if(u.owl){u.b.position.y=mv?Math.abs(Math.sin(f))*.1:Math.sin(t*2)*.01;u.arms.forEach((a,i)=>a.rotation.z=(i?-1:1)*(mv?Math.sin(f*1.5)*.5:Math.sin(t*1.3)*.08));u.b.rotation.z=mv?Math.sin(f)*.08:0;return}
 u.legs.forEach((l,i)=>l.rotation.x=Math.sin(f+i*PI)*.75*k);
 u.arms.forEach((a,i)=>{a.rotation.x=-Math.sin(f+i*PI)*.65*k});
 u.b.position.y=mv?Math.abs(Math.sin(f))*.06*k:Math.sin(t*2)*.008;
 u.b.rotation.x=mv?(run?.12:.05):0;
 if(u.head)u.head.rotation.z=mv?Math.sin(f)*.04:Math.sin(t*.8)*.035;
}

// ---------- Natur ----------
const leafTex=canvasTex(256,256,(x,s)=>{x.fillStyle='#4a9a3e';x.fillRect(0,0,s,s);const r=mulberry(21);const cols=['#3c8c35','#52a644','#5fb44e','#469a3c','#6cc05a','#58ad48'];
 const leaf=(cx,cy,sz,a,c)=>{x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=c;x.beginPath();x.moveTo(0,-sz);x.bezierCurveTo(sz*.55,-sz*.95,sz*1.05,-sz*.2,sz*.62,sz*.35);x.lineTo(sz*.2,sz*.25);x.lineTo(0,sz);x.lineTo(-sz*.2,sz*.25);x.lineTo(-sz*.62,sz*.35);x.bezierCurveTo(-sz*1.05,-sz*.2,-sz*.55,-sz*.95,0,-sz);x.fill();
  x.strokeStyle='rgba(25,60,25,.5)';x.lineWidth=2.2;x.stroke();x.strokeStyle='rgba(220,255,200,.28)';x.lineWidth=1.6;x.beginPath();x.moveTo(0,sz*.85);x.lineTo(0,-sz*.6);x.moveTo(0,0);x.lineTo(sz*.4,-sz*.3);x.moveTo(0,0);x.lineTo(-sz*.4,-sz*.3);x.stroke();x.restore()};
 for(let i=0;i<300;i++){const cx=r()*s,cy=r()*s,sz=12+r()*8,a=Math.PI+(r()-.5)*1.6,c=pick(cols,r);for(const ox of[-s,0,s])for(const oy of[-s,0,s])leaf(cx+ox,cy+oy,sz,a,c)}},[2.4,1.6]);
const barkTex=canvasTex(128,128,(x,s)=>{x.fillStyle='#cf9455';x.fillRect(0,0,s,s);const r=mulberry(5);for(let i=0;i<26;i++){const px=r()*s,w=2+r()*4;x.fillStyle=r()<.6?'#a8703c':'#e2ad6e';x.beginPath();x.moveTo(px,0);for(let y=0;y<=s;y+=16)x.lineTo(px+Math.sin(y*.08+i)*3,y);x.lineTo(px+w,s);for(let y=s;y>=0;y-=16)x.lineTo(px+w+Math.sin(y*.08+i)*3,y);x.fill()}},[2,1]);
const barkM=new THREE.MeshStandardMaterial({map:barkTex,roughness:.9});
function leafM(c){return MC['leaf'+c]||(MC['leaf'+c]=new THREE.MeshStandardMaterial({color:C(c),map:leafTex,roughness:.85}))}
function mkTree(kind){
 const g=new THREE.Group(),top=new THREE.Group();g.add(top);const fr=[];
 if(kind==='pine'){top.add(mesh(cyl(.16,.24,1.1,12),barkM,0,.55,0));const lm=leafM('#a8d0a0');[[1.35,1.2,1.15],[1.08,1.05,1.8],[.8,.95,2.35],[.48,.8,2.85]].forEach(([r,h,y])=>{const c=mesh(geo('pcone'+r,()=>{const g=new THREE.ConeGeometry(r,h,22,3);const p=g.attributes.position;for(let i=0;i<p.count;i++){const yy=p.getY(i);if(yy<-h*.45){const a=Math.atan2(p.getZ(i),p.getX(i));p.setY(i,yy-.08*Math.abs(Math.sin(a*5)))}}g.computeVertexNormals();return g}),lm,0,y,0);top.add(c)})}
 else if(kind==='palm'){let x=0,y=0;const lean=.09;for(let i=0;i<6;i++){const s=mesh(cyl(.13-i*.008,.16-i*.008,.42,10),M(i%2?'#b88a5a':'#a07445'),x,y+.21,0);s.rotation.z=-lean*i*.6;top.add(s);x+=Math.sin(lean*i*.6)*.42;y+=.4}
  const lm=new THREE.MeshStandardMaterial({color:C('#e8ffe0'),map:leafTex,roughness:.8,side:THREE.DoubleSide});for(let i=0;i<7;i++){const a=i/7*TAU;const l=new THREE.Group();l.position.set(x,y,0);l.rotation.y=a;const lf=mesh(sph(1,14,8),lm,.85,-.28,0);lf.scale.set(1.0,.07,.3);lf.rotation.z=-.45;l.add(lf);top.add(l)}
  for(let i=0;i<3;i++){const a=i/3*TAU;top.add(mesh(sph(.14,10,8),M('#8a9a4a'),x+Math.cos(a)*.18,y-.15,Math.sin(a)*.18))}}
 else{const tr=mesh(cyl(.3,.4,1.75,18),barkM,0,.87,0);top.add(tr);top.add(mesh(cyl(.4,.6,.3,18),barkM,0,.15,0));for(let i=0;i<4;i++){const a=i/4*TAU+.4;const rt=mesh(sph(.2,10,8),barkM,Math.cos(a)*.48,.07,Math.sin(a)*.48);rt.scale.set(1.5,.55,1);rt.rotation.y=-a;top.add(rt)}
  const lm=leafM(kind==='oak'?'#e6f2dc':'#ffffff');
  const mn=mesh(sph(1,26,20),lm,0,2.45,0);mn.scale.set(1.4,1.1,1.4);top.add(mn);
  for(let i=0;i<9;i++){const a=i/9*TAU+.2;const b=mesh(sph(1,18,14),lm,Math.cos(a)*1.3,2.05+(i%2)*.15,Math.sin(a)*1.3);b.scale.setScalar(.72);b.rotation.y=a;top.add(b)}
  for(let i=0;i<5;i++){const a=i/5*TAU+.6;const b=mesh(sph(1,18,14),lm,Math.cos(a)*.75,3.05,Math.sin(a)*.75);b.scale.setScalar(.72);top.add(b)}
  {const b=mesh(sph(1,18,14),lm,0,3.45,0);b.scale.setScalar(.6);top.add(b)}
  if(kind==='apple'||kind==='pear'){const fm=kind==='apple'?M('#e8352a',{roughness:.25}):M('#d6dc52',{roughness:.3});
   [[.8,1.85,1.35],[-.75,2.0,1.38],[.05,1.62,1.55],[1.45,2.35,.85],[-1.45,2.4,.85],[.4,2.9,1.3]].forEach(([x,y,z])=>{const f=new THREE.Group();f.position.set(x,y,z);const ball=mesh(sph(.21,18,14),fm,0,0,0);if(kind==='pear')ball.scale.set(.9,1.25,.9);f.add(ball);f.add(mesh(cyl(.02,.02,.12,6),M('#6b4226'),0,.24,0,false));const l=mesh(sph(.07,8,6),M('#4fa83f'),.07,.26,0,false);l.scale.set(1.5,.3,.7);f.add(l);top.add(f);fr.push(f)})}}
 g.userData={top,fr};return g;
}
function rockGeo(){return geo('rock2',()=>{const g=new THREE.SphereGeometry(.7,22,16);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=1+.09*Math.sin(x*5.1+y*2.3)+.07*Math.cos(z*4.4-x*1.7);p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g})}
function mkRock(r){const g=new THREE.Group();const m=mesh(rockGeo(),M('#b8b3a8',{roughness:.88}),0,.3,0);m.scale.set(1.15,.74,1);m.rotation.y=r*6;g.add(m);const m2=mesh(rockGeo(),M('#c6c1b6',{roughness:.88}),.5,.14,.35);m2.scale.set(.38,.32,.38);g.add(m2);g.userData={m};return g}
const FLC=['#ff5040','#ffd23a','#ffffff','#ff86ad','#ff9a3a','#b38cff'];
function mkFlower(c){const g=new THREE.Group();const st=M('#3f9a3c');g.add(mesh(cyl(.016,.02,.5,6),st,0,.25,0,false));const pm=M(c,{roughness:.5,side:THREE.DoubleSide});const head=new THREE.Group();head.position.y=.5;head.rotation.x=-.4;
 for(let i=0;i<8;i++){const p=mesh(geo('cpet',()=>{const g=new THREE.SphereGeometry(.06,10,6);g.scale(1,.18,2.1);g.translate(0,0,.11);return g}),pm,0,0,0,false);p.rotation.y=i/8*TAU;head.add(p)}
 head.add(mesh(sph(.048,10,8),M(c==='#ffd23a'?'#ff8a2a':'#ffc93a',{roughness:.5}),0,.018,0,false));g.add(head);
 for(const s of[-1,1]){const l=mesh(geo('fleaf',()=>{const g=new THREE.SphereGeometry(.06,8,6);g.scale(.35,1.6,.12);return g}),st,s*.06,.18,0,false);l.rotation.z=-s*.7;g.add(l)}g.scale.setScalar(1.3);return g}
function tulipGeo(){return geo('tulip2',()=>{const pts=[[0,0],[.07,.015],[.115,.07],[.132,.14],[.122,.21],[.1,.26]].map(q=>new THREE.Vector2(q[0],q[1]));const g=new THREE.LatheGeometry(pts,28);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y>.15){const ph=Math.atan2(x,z),cc=Math.pow(Math.cos(3*ph),2),t=(y-.15)/.11;p.setY(i,y+.065*t*cc);const k=1-.14*t*(1-cc);p.setX(i,x*k);p.setZ(i,z*k)}}g.computeVertexNormals();return g})}
function mkTulip(c){const g=new THREE.Group();const st=M('#3f9a3c');g.add(mesh(cyl(.022,.025,.42,6),st,0,.21,0,false));g.add(mesh(tulipGeo(),M(c,{roughness:.42,side:THREE.DoubleSide}),0,.39,0,false));g.add(mesh(sph(.05,8,6),M('#6a4a20'),0,.47,0,false));
 for(const s of[-1,1]){const l=mesh(geo('tleaf',()=>{const g=new THREE.SphereGeometry(.1,10,8);g.scale(.45,2.0,.16);g.translate(0,.17,0);return g}),st,s*.05,0,0,false);l.rotation.z=-s*.5;l.rotation.y=s*.4;g.add(l)}g.scale.setScalar(1.45);return g}
function mkWeed(){const g=new THREE.Group();const m=M('#4f8a34',{roughness:.9});for(let i=0;i<5;i++){const c=mesh(cone(.07,.35+i%2*.12,5),m,Math.cos(i*1.3)*.09,.17,Math.sin(i*1.3)*.09);c.rotation.set(Math.cos(i)*.4,0,Math.sin(i)*.4);g.add(c)}return g}
function mkShell(){const g=new THREE.Group();const m=mesh(geo('shell',()=>new THREE.SphereGeometry(.16,16,8,0,TAU,0,PI/2)),M('#ffd6c4',{roughness:.5}),0,0,0);m.scale.set(1,.5,1.15);g.add(m);for(let i=-2;i<=2;i++){const r=mesh(cyl(.008,.008,.3,4),M('#f2a98e'),i*.05,.05,0,false);r.rotation.set(PI/2,0,i*.25);g.add(r)}return g}
function mkFish(id){const it=ITEMS[id];const g=new THREE.Group();const m=M(it.c,{roughness:.35});const b=mesh(sph(.3,18,12),m,0,0,0);b.scale.set(1.5,it.puff?1.2:.75,it.puff?1:.5);g.add(b);
 const t=mesh(cone(.18,.28,4),m,-.5,0,0);t.rotation.z=PI/2;t.scale.z=.3;g.add(t);g.add(mesh(sph(.05,8,6),M('#1a1a1a'),.3,.07,.13));g.add(mesh(sph(.05,8,6),M('#1a1a1a'),.3,.07,-.13));
 const belly=mesh(sph(.22,14,10),M('#ffffff',{roughness:.4}),.05,-.08,0);belly.scale.set(1.6,.5,.55);g.add(belly);g.scale.setScalar(it.s);return g}
function mkBfly(id){const it=ITEMS[id];const g=new THREE.Group();const wm=new THREE.MeshStandardMaterial({color:C(it.c),side:THREE.DoubleSide,roughness:.5,emissive:C(it.c),emissiveIntensity:.15});const wm2=M(it.c2,{side:THREE.DoubleSide});
 const wg=geo('wing',()=>{const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(.12,.32,.36,.3,.32,.06);s.bezierCurveTo(.3,-.1,.14,-.26,0,-.04);return new THREE.ShapeGeometry(s,10)});
 const wings=[];for(const s of[-1,1]){const p=new THREE.Group();const w=new THREE.Mesh(wg,wm);w.rotation.x=-PI/2;w.scale.x=s;p.add(w);const d=new THREE.Mesh(geo('wdot',()=>new THREE.CircleGeometry(.05,12)),wm2);d.rotation.x=-PI/2;d.position.set(s*.2,.002,-.1);p.add(d);g.add(p);wings.push(p)}
 const bd=mesh(sph(.03,8,6),M('#3a2a20'),0,0,0,false);bd.scale.z=4;g.add(bd);g.userData={wings};return g}
function mkFruit(k){const g=new THREE.Group();const f=mesh(sph(.16,14,12),M(k==='apple'?'#e8443a':'#c9d84a',{roughness:.35}),0,.16,0);if(k==='pear')f.scale.y=1.3;g.add(f);g.add(mesh(cyl(.015,.015,.1,5),M('#6b4226'),0,.36,0));const l=mesh(sph(.06,8,6),M('#5aae44'),.06,.36,0);l.scale.set(1.4,.3,.7);g.add(l);return g}
function mkLog(){const g=new THREE.Group();const l=mesh(cyl(.16,.16,.6,14),M('#a6703f'),0,.16,0);l.rotation.z=PI/2;g.add(l);for(const s of[-1,1]){const e=mesh(cyl(.14,.14,.01,14),M('#e8c493'),s*.305,.16,0);e.rotation.z=PI/2;g.add(e)}return g}
function mkStone(){const g=new THREE.Group();const m=mesh(rockGeo(),M('#a9a49a',{roughness:.85}),0,.14,0);m.scale.set(.3,.22,.28);g.add(m);return g}
function mkTool(k){const g=new THREE.Group();const wd=M('#b07a48');
 if(k==='axe'){g.add(mesh(cyl(.03,.03,.7,8),wd,0,.35,0));const h=mesh(rbox(.26,.16,.05,.02),M('#c9ced6',{metalness:.6,roughness:.3}),.1,.62,0);g.add(h)}
 if(k==='rod'){const p=mesh(cyl(.015,.025,1.3,8),M('#6b4a30'),0,.65,0);g.add(p);g.add(mesh(cyl(.05,.05,.05,10),M('#d0d0d0'),0,.25,.04))}
 if(k==='net'){g.add(mesh(cyl(.02,.02,.9,8),wd,0,.45,0));const r=mesh(tor(.18,.015,TAU,6,20),M('#e0e0e0'),0,1.05,0);r.rotation.x=PI/2;g.add(r);g.add(mesh(cone(.17,.3,14,true),M('#ffffff',{transparent:true,opacity:.5,side:THREE.DoubleSide}),0,1.2,0))}
 return g}

// ---------- Möbel ----------
const WOOD='#c89460',DWOOD='#8a5a3a';
function legs4(g,w,d,h,m,r=.03){for(const x of[-1,1])for(const z of[-1,1])g.add(mesh(cyl(r,r,h,8),m,x*w,h/2,z*d))}
const FB={
 bed(g){g.add(mesh(rbox(1,.32,1.9),M(WOOD),0,.18,0));g.add(mesh(rbox(.9,.16,1.78,.06),M('#ffffff'),0,.4,0));g.add(mesh(rbox(.94,.12,1.15,.05),M('#8fc8f0'),0,.48,.36));g.add(mesh(rbox(.62,.14,.32,.06),M('#fff7e6'),0,.53,-.62));g.add(mesh(rbox(1,.75,.1),M(WOOD),0,.55,-.92))},
 table(g){g.add(mesh(cyl(.46,.46,.07,32),M(WOOD),0,.72,0));g.add(mesh(cyl(.06,.06,.7,10),M(DWOOD),0,.36,0));g.add(mesh(cyl(.26,.3,.05,20),M(DWOOD),0,.03,0));g.add(mesh(cyl(.06,.08,.14,10),M('#ffffff',{roughness:.2}),.15,.83,0));g.add(mesh(sph(.06,8,6),M('#ff8fb4'),.15,.93,0))},
 chair(g){const w=M(WOOD);g.add(mesh(rbox(.5,.08,.5,.03),w,0,.45,0));legs4(g,.2,.2,.45,w);g.add(mesh(rbox(.5,.5,.07,.03),w,0,.74,-.22));g.add(mesh(rbox(.42,.06,.42,.03),M('#e8584a'),0,.5,0))},
 sofa(g){const c=M('#7fd6bf');g.add(mesh(rbox(1.85,.36,.85,.1),c,0,.28,0));g.add(mesh(rbox(1.85,.6,.24,.1),c,0,.62,-.32));for(const s of[-1,1]){g.add(mesh(rbox(.24,.52,.85,.1),c,s*.86,.42,0));g.add(mesh(rbox(.74,.14,.58,.06),M('#a6e6d4'),s*.4,.52,.06))}g.add(mesh(rbox(.3,.3,.12,.06),M('#ffd27a'),.5,.72,-.12))},
 lamp(g){g.add(mesh(cyl(.18,.2,.05,20),M('#5a4a3a'),0,.03,0));g.add(mesh(cyl(.025,.025,1.3,8),M('#5a4a3a'),0,.66,0));g.add(mesh(cyl(.2,.32,.34,24),lampMat,0,1.38,0));const s=glow('#ffcf7a',1.6);s.position.y=1.32;g.add(s);nightGlows.push(s)},
 plant(g){g.add(mesh(cyl(.2,.15,.36,16),M('#d7774a'),0,.18,0));g.add(mesh(cyl(.18,.18,.03,16),M('#5a3a2a'),0,.35,0));const lm=M('#4fa848');for(let i=0;i<7;i++){const a=i/7*TAU;const l=mesh(sph(.2,10,8),lm,Math.cos(a)*.13,.62+(i%2)*.15,Math.sin(a)*.13);l.scale.set(.5,1.3,.25);l.rotation.set(Math.sin(a)*.5,-a,Math.cos(a)*.5);g.add(l)}},
 shelf(g){const w=M(WOOD);g.add(mesh(rbox(1.8,1.6,.06,.02),w,0,.8,-.2));for(const s of[-1,1])g.add(mesh(rbox(.08,1.6,.45,.02),w,s*.86,.8,0));[.04,.55,1.06,1.57].forEach(y=>g.add(mesh(rbox(1.72,.05,.42,.02),w,0,y,0)));const r=mulberry(5);
  [.1,.61,1.12].forEach(y=>{let x=-.78;while(x<.7){const bw=.07+r()*.06,bh=.3+r()*.12;g.add(mesh(rbox(bw,bh,.28,.01),M(pick(['#e05a4a','#4a7be0','#f6b93b','#3fbf9b','#8a5ac8','#fff6e0'],r)),x+bw/2,y+bh/2,.02));x+=bw+.01;if(r()<.12)x+=.15}})},
 rug(g){g.add(mesh(cyl(.98,.98,.025,48),M('#f0a6b4'),0,.013,0,false));g.add(mesh(cyl(.72,.72,.03,48),M('#fff1d6'),0,.016,0,false));g.add(mesh(cyl(.42,.42,.035,40),M('#8fc8f0'),0,.02,0,false))},
 radio(g){g.add(mesh(rbox(.6,.45,.42,.04),M(WOOD),0,.23,0));g.add(mesh(rbox(.52,.34,.24,.08),M('#e8584a'),0,.62,0));const sp=mesh(cyl(.1,.1,.02,20),M('#3a2a20'),-.11,.62,.13);sp.rotation.x=PI/2;g.add(sp);g.add(mesh(rbox(.16,.08,.03,.01),M('#fff1c8',{emissive:'#ffcf7a',emissiveIntensity:.4}),.13,.66,.13));g.add(mesh(cyl(.008,.008,.4,4),M('#cccccc'),.2,.95,-.05))},
 aquarium(g){g.add(mesh(rbox(1.6,.5,.62,.04),M(DWOOD),0,.25,0));g.add(mesh(rbox(1.5,.72,.52,.02),new THREE.MeshStandardMaterial({color:C('#dff6ff'),transparent:true,opacity:.22,roughness:.05}),0,.88,0,false));
  g.add(mesh(rbox(1.42,.58,.44,.02),new THREE.MeshStandardMaterial({color:C('#4fb8e8'),transparent:true,opacity:.45,roughness:.1,emissive:C('#2a8fc8'),emissiveIntensity:.2}),0,.82,0,false));g.add(mesh(rbox(1.42,.06,.44,.02),M('#f2dca6'),0,.55,0));
  [['#ff8a3a',-.3,.85],['#ffd84a',.2,.95],['#4fd0ff',.45,.75]].forEach(([c,x,y])=>{const f=mesh(sph(.06,10,8),M(c,{emissive:c,emissiveIntensity:.2}),x,y,0,false);f.scale.set(1.6,1,.6);g.add(f)});for(let i=0;i<3;i++){const p=mesh(cone(.05,.3,6),M('#4fa848'),-.55+i*.12,.72,-.1,false);g.add(p)}},
 dresser(g){g.add(mesh(rbox(.9,.82,.52,.05),M('#f1e2c8'),0,.43,0));[.2,.45,.7].forEach(y=>{g.add(mesh(rbox(.8,.2,.03,.02),M('#e2cfae'),0,y,.26));g.add(mesh(sph(.035,8,6),M('#c99a3a',{metalness:.5,roughness:.3}),0,y,.29))})},
 campfire(g){const st=M('#a9a49a',{flatShading:true});for(let i=0;i<8;i++){const a=i/8*TAU;const s=mesh(sph(.13,6,5),st,Math.cos(a)*.38,.07,Math.sin(a)*.38);s.scale.y=.7;g.add(s)}
  for(let i=0;i<3;i++){const l=mesh(cyl(.06,.06,.6,8),M('#8a5a3a'),0,.12,0);l.rotation.set(PI/2,i*PI/3,0);g.add(l)}
  const f1=mesh(cone(.2,.55,8),fireMat,0,.38,0,false),f2=mesh(cone(.12,.4,8),fire2Mat,0,.35,0,false);g.add(f1,f2);const s=glow('#ff9a3a',1.3);s.position.y=.45;g.add(s);g.userData.fire=[f1,f2,s]},
 bench(g){const w=M(WOOD),mt=M('#3a3a3a',{metalness:.5,roughness:.4});[-.15,0,.15].forEach(z=>g.add(mesh(rbox(1.75,.06,.13,.02),w,0,.46,z)));[.62,.8].forEach(y=>{const b=mesh(rbox(1.75,.12,.05,.02),w,0,y,-.24);g.add(b)});
  for(const s of[-1,1]){g.add(mesh(rbox(.06,.46,.4,.02),mt,s*.75,.23,0));g.add(mesh(rbox(.06,.5,.06,.02),mt,s*.75,.68,-.24))}},
 lantern(g){const mt=M('#3a4048',{metalness:.4,roughness:.4});g.add(mesh(cyl(.14,.18,.12,12),mt,0,.06,0));g.add(mesh(cyl(.045,.055,1.6,10),mt,0,.85,0));g.add(mesh(rbox(.3,.36,.3,.04),lampMat,0,1.82,0));g.add(mesh(cone(.26,.22,4),mt,0,2.11,0).rotateY(PI/4)&&g.children[g.children.length-1]);const s=glow('#ffcf7a',2.2);s.position.y=1.82;g.add(s);nightGlows.push(s)},
 fence(g){const w=M('#fff6e6');for(const s of[-1,1]){g.add(mesh(rbox(.1,.8,.1,.03),w,s*.42,.4,0));g.add(mesh(cone(.07,.1,4),w,s*.42,.85,0))}[.32,.58].forEach(y=>g.add(mesh(rbox(1,.08,.05,.02),w,0,y,0)))},
 flowerbed(g){g.add(mesh(rbox(.92,.26,.92,.04),M(DWOOD),0,.13,0));g.add(mesh(rbox(.82,.04,.82,.02),M('#5a3a2a'),0,.26,0));for(let i=0;i<5;i++){const f=mkFlower(FLC[i]);f.position.set(Math.cos(i*1.26)*.25,.26,Math.sin(i*1.26)*.25);g.add(f)}},
 fountain(g){const s=M('#d8d2c4',{roughness:.7});g.add(mesh(cyl(.95,1,.4,36),s,0,.2,0));g.add(mesh(cyl(.84,.84,.05,36),new THREE.MeshStandardMaterial({color:C('#5ac8ec'),roughness:.08,emissive:C('#2a8fc8'),emissiveIntensity:.25}),0,.37,0,false));
  g.add(mesh(cyl(.13,.17,.85,14),s,0,.7,0));g.add(mesh(cyl(.38,.14,.18,24),s,0,1.15,0));g.add(mesh(cyl(.3,.3,.03,24),new THREE.MeshStandardMaterial({color:C('#7fd8f2'),roughness:.05}),0,1.23,0,false));g.userData.fount=1},
 parasol(g){g.add(mesh(cyl(.18,.2,.06,16),M('#ffffff'),0,.03,0));g.add(mesh(cyl(.025,.025,2.1,8),M('#ffffff'),0,1.05,0));const c=mesh(cone(1.1,.45,12,false),new THREE.MeshStandardMaterial({map:patTex('awning','#ff8a6a','#ffffff'),roughness:.8,side:THREE.DoubleSide}),0,2.1,0);g.add(c)},
 gnome(g){g.add(mesh(cone(.22,.45,16),M('#4a7be0'),0,.22,0));g.add(mesh(sph(.13,14,10),M('#ffd7b8'),0,.52,0));const b=mesh(cone(.12,.25,12),M('#ffffff'),0,.38,.08);b.rotation.x=PI;g.add(b);g.add(mesh(cone(.14,.4,12),M('#e0443a'),0,.78,0));g.add(mesh(sph(.035,8,6),M('#ff8a8a'),0,.5,.13))},
 mailbox(g){g.add(mesh(cyl(.04,.04,.9,8),M(DWOOD),0,.45,0));g.add(mesh(rbox(.32,.26,.5,.04),M('#4a8ae0'),0,1.0,0));g.add(mesh(geo('mbt',()=>new THREE.CylinderGeometry(.16,.16,.5,16,1,false,0,PI)).rotateZ?geo('mbt',()=>0):0,M('#4a8ae0'),0,1.13,0));g.add(mesh(rbox(.04,.22,.1,.015),M('#e0443a'),.18,1.12,.05))},
 starlamp(g){const mt=M('#3a4048',{metalness:.4,roughness:.4});g.add(mesh(cyl(.14,.18,.1,12),mt,0,.05,0));g.add(mesh(cyl(.04,.05,1.4,10),mt,0,.75,0));const st=mesh(geo('star',()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.13:.3,a=-PI/2+i*PI/5;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}const e=new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});e.translate(0,0,-.03);return e}),new THREE.MeshStandardMaterial({color:C('#ffe27a'),emissive:C('#ffcf4a'),emissiveIntensity:.8,roughness:.3}),0,1.72,0);g.add(st);const s=glow('#ffe27a',2.4);s.position.y=1.72;g.add(s);nightGlows.push(s);g.userData.spin=st}
};
// Korrektur für Briefkasten-Deckel (sauber gebaut)
FB.mailbox=function(g){g.add(mesh(cyl(.04,.04,.9,8),M(DWOOD),0,.45,0));g.add(mesh(rbox(.32,.26,.5,.04),M('#4a8ae0'),0,1.0,0));const t=mesh(geo('mbt',()=>new THREE.CylinderGeometry(.16,.16,.5,16,1,false,-PI/2,PI)),M('#4a8ae0'),0,1.13,0);t.rotation.x=PI/2;t.rotation.z=PI/2;g.add(t);g.add(mesh(rbox(.04,.22,.1,.015),M('#e0443a'),.18,1.12,.05))};
FB.lantern=function(g){const mt=M('#3a4048',{metalness:.4,roughness:.4});g.add(mesh(cyl(.14,.18,.12,12),mt,0,.06,0));g.add(mesh(cyl(.045,.055,1.6,10),mt,0,.85,0));g.add(mesh(rbox(.3,.36,.3,.04),lampMat,0,1.82,0));const rf=mesh(cone(.26,.22,4),mt,0,2.11,0);rf.rotation.y=PI/4;g.add(rf);const s=glow('#ffcf7a',2.2);s.position.y=1.82;g.add(s);nightGlows.push(s)};
function mkFurn(id){const g=new THREE.Group();FB[id](g);return g}

// ---------- Gebäude ----------
function mkHouse(wall,roof){const g=new THREE.Group();const W=3.2,H=2.1,D=3;
 g.add(mesh(rbox(W+.35,.32,D+.35,.08),M('#c9b896'),0,.16,0));
 g.add(mesh(rbox(W,H,D,.1),M(wall),0,.3+H/2,0));
 const rs=geo('roofS2',()=>{const s=new THREE.Shape();s.moveTo(-1.95,0);s.lineTo(1.95,0);s.lineTo(0,1.35);s.lineTo(-1.95,0);const e=new THREE.ExtrudeGeometry(s,{depth:3.8,bevelEnabled:true,bevelSize:.09,bevelThickness:.09,bevelSegments:3});e.translate(0,0,-1.9);e.rotateY(PI/2);return e});
 g.add(mesh(rs,roofMat(roof),0,.3+H-.03,0));const rc=mesh(cyl(.13,.13,3.9,14),M(roof,{roughness:.5}),0,.3+H+1.33,0);rc.rotation.z=PI/2;g.add(rc);
 g.add(mesh(rbox(3.4,.12,.12,.04),M('#ffffff'),0,.3+H+.02,1.62));
 g.add(mesh(rbox(.42,1.1,.42,.05),M('#c98a6a'),.95,.3+H+.75,-.55));
 g.add(mesh(rbox(.8,1.36,.14,.06),M('#8a5a3a'),0,.98,D/2+.02));g.add(mesh(sph(.055,10,8),M('#f6c94a',{metalness:.6,roughness:.3}),.24,1.0,D/2+.12));
 for(const s of[-1,1]){g.add(mesh(rbox(.78,.78,.08,.05),M('#ffffff'),s*1.05,1.45,D/2+.01));g.add(mesh(rbox(.6,.6,.1,.04),winMat,s*1.05,1.45,D/2+.03,false));g.add(mesh(rbox(.04,.6,.12,.01),M('#ffffff'),s*1.05,1.45,D/2+.05,false));g.add(mesh(rbox(.6,.04,.12,.01),M('#ffffff'),s*1.05,1.45,D/2+.05,false));
  const fb=mesh(rbox(.8,.18,.22,.05),M(DWOOD),s*1.05,.98,D/2+.12);g.add(fb);for(let i=0;i<3;i++)g.add(mesh(sph(.07,8,6),M(FLC[(i+(s>0?2:0))%6]),s*1.05+(i-1)*.22,1.12,D/2+.14,false))}
 for(let i=0;i<3;i++)g.add(mesh(cyl(.28,.3,.06,14),M('#d8d0bc'),(i%2)*.15-.07,.55-.22,D/2+.7+i*.62));
 return g}
function roofMat(c){return MC['roof'+c]||(MC['roof'+c]=new THREE.MeshStandardMaterial({roughness:.65,map:canvasTex(128,128,(x)=>{const b=new THREE.Color(c);x.fillStyle=c;x.fillRect(0,0,128,128);const dk='#'+b.clone().multiplyScalar(.72).getHexString(),lt='#'+b.clone().lerp(new THREE.Color('#ffffff'),.18).getHexString();
 for(let i=0;i<4;i++){x.fillStyle=lt;x.fillRect(i*32,0,10,128);x.fillStyle=dk;x.fillRect(i*32+28,0,4,128);for(let j=0;j<4;j++){x.fillRect(i*32,j*32+(i%2)*16,30,2)}}},[1.6,.9])}))}
function mkTent(c1,c2,big){const g=new THREE.Group();const s=big?1.35:1;const t=mesh(cone(1.65*s,2.3*s,8),new THREE.MeshStandardMaterial({map:patTex('awning',c1,c2),roughness:.85}),0,1.15*s+.05,0);t.rotation.y=PI/8;g.add(t);
 const d=mesh(geo('tdoor',()=>{const sh=new THREE.Shape();sh.moveTo(-.45,0);sh.lineTo(.45,0);sh.lineTo(0,1.25);sh.lineTo(-.45,0);return new THREE.ShapeGeometry(sh)}),M('#5a3a2a',{side:THREE.DoubleSide}),0,.06,1.54*s,false);d.rotation.x=-.6;d.scale.setScalar(s);g.add(d);
 g.add(mesh(cyl(.03,.03,.6,6),M('#8a5a3a'),0,2.4*s+.2,0));const fl=mesh(geo('flag',()=>new THREE.PlaneGeometry(.4,.25)),M(c1,{side:THREE.DoubleSide}),.21,2.4*s+.38,0,false);g.add(fl);g.userData.flag=fl;return g}
function mkStall(){const g=new THREE.Group();const w=M(WOOD);
 g.add(mesh(rbox(3,.12,2.2,.04),M('#d8c49a'),0,.06,0));
 g.add(mesh(rbox(2.6,.95,.75,.06),M('#f1e2c8'),0,.5,.55));g.add(mesh(rbox(2.8,.09,.95,.04),w,0,1.02,.55));
 for(const x of[-1.3,1.3])for(const z of[-.6,.85])g.add(mesh(cyl(.06,.06,2.5,8),w,x,1.25,z));
 const aw=mesh(rbox(3.1,.08,1.9,.03),new THREE.MeshStandardMaterial({map:patTex('awning','#3fbf9b','#ffffff'),roughness:.85}),0,2.45,.15);aw.rotation.x=.18;g.add(aw);
 for(let i=0;i<8;i++){const sc=mesh(sph(.16,12,8,),M('#3fbf9b'),-1.4+i*.4,2.3,1.05);sc.scale.set(1,.6,.5);g.add(sc)}
 const sg=mesh(geo('stallsign',()=>new THREE.PlaneGeometry(1.6,.55)),new THREE.MeshStandardMaterial({map:textTex('Kikis Laden','#ff8a5c','#ffffff'),roughness:.6}),0,2.75,1.02,false);sg.rotation.x=-.1;g.add(sg);
 [['#e8443a',-.9],['#c9d84a',-.6],['#ffd84a',.6],['#ff9ec4',.9]].forEach(([c,x])=>{g.add(mesh(sph(.12,10,8),M(c,{roughness:.4}),x,1.15,.5))});
 g.add(mesh(rbox(.5,.3,.4,.03),w,0,1.22,.5));g.add(mesh(rbox(2.4,1.3,.4,.05),w,0,.75,-.65));
 for(let i=0;i<5;i++)g.add(mesh(rbox(.3,.3,.3,.04),M(pick(['#8fc8f0','#ffd27a','#f7a6b8','#a6e6d4'])),-1+i*.5,1.57,-.65));
 return g}
function mkBoard(){const g=new THREE.Group();const w=M(DWOOD);for(const s of[-1,1])g.add(mesh(cyl(.07,.07,1.7,8),w,s*.75,.85,0));g.add(mesh(rbox(1.7,1.05,.1,.04),M(WOOD),0,1.15,0));
 const rf=mesh(rbox(1.95,.1,.42,.03),M('#e0584a'),0,1.75,0);g.add(rf);
 [['#fff7e0',-.45,1.28,.05],['#dff4ff',.2,1.32,-.08],['#ffe3ec',.5,.98,.1],['#fffbe8',-.2,.95,-.06]].forEach(([c,x,y,r])=>{const p=mesh(geo('note',()=>new THREE.PlaneGeometry(.42,.32)),M(c),x,y,.06,false);p.rotation.z=r;g.add(p);g.add(mesh(sph(.025,6,5),M('#e0443a'),x,y+.12,.07,false))});return g}
function mkLighthouse(ok){const g=new THREE.Group();const st=M('#cfc8b8',{roughness:.9});g.add(mesh(cyl(1.7,1.9,.5,24),st,0,.25,0));
 if(!ok){g.add(mesh(cyl(1.1,1.3,1.4,20),st,0,1.2,0));const b=mesh(cyl(.9,1.1,.9,20,true),M('#d8d0bc',{side:THREE.DoubleSide}),.1,2.2,0);b.rotation.z=.12;g.add(b);
  [[1.9,.2,.6],[-1.6,.2,1.2],[.6,.2,2]].forEach(([x,y,z])=>{const r=mesh(rbox(.5,.35,.4,.08),st,x,y,z);r.rotation.y=x;g.add(r)});
  for(let i=0;i<5;i++){const v=mesh(cone(.08,.5,5),M('#5a9a3c'),Math.cos(i)*1.15,1.8+i*.12,Math.sin(i)*1.15);g.add(v)}return g}
 const stripe=new THREE.MeshStandardMaterial({map:canvasTex(64,256,(x)=>{x.fillStyle='#ffffff';x.fillRect(0,0,64,256);x.fillStyle='#e8504a';for(let i=0;i<4;i++)x.fillRect(0,i*64,64,32)}),roughness:.6});
 g.add(mesh(cyl(.85,1.25,6,28),stripe,0,3.5,0));g.add(mesh(cyl(1.25,1.15,.18,28),M('#3a4048'),0,6.55,0));const rl=mesh(tor(1.18,.03,TAU,6,40),M('#3a4048'),0,6.95,0);rl.rotation.x=PI/2;g.add(rl);
 g.add(mesh(cyl(.65,.65,.85,20),new THREE.MeshStandardMaterial({color:C('#fff6d6'),emissive:C('#ffd27a'),emissiveIntensity:1.1,roughness:.2,transparent:true,opacity:.92}),0,7.08,0,false));
 g.add(mesh(cone(.85,.75,20),M('#e8504a',{roughness:.5}),0,7.88,0));g.add(mesh(sph(.12,10,8),M('#ffd24a',{metalness:.6,roughness:.3}),0,8.3,0));
 g.add(mesh(rbox(.7,1.2,.14,.06),M(DWOOD),0,1.1,1.16));
 const beam=new THREE.Group();beam.position.y=7.1;const bm=new THREE.Mesh(geo('beam',()=>{const c=new THREE.ConeGeometry(2.4,26,24,1,true);c.translate(0,-13,0);c.rotateZ(PI/2);return c}),new THREE.MeshBasicMaterial({color:C('#fff1b0'),transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));beam.add(bm);g.add(beam);
 const s=glow('#ffe27a',5);s.position.y=7.1;g.add(s);nightGlows.push(s);g.userData.beam=beam;g.userData.bm=bm;return g}

function mkBridge(){const g=new THREE.Group();const wd=M('#b98a5a',{roughness:.85}),wl=M('#c99a68',{roughness:.85}),dk=M('#8a5a3a');const dy=z=>.52+.3*Math.cos(clamp(z/3,-1,1)*PI/2);
 for(let i=-14;i<=14;i++){const z=i*.207,p=mesh(rbox(2.1,.09,.19,.03),i%3?wd:wl,0,dy(z)-.05,z);p.rotation.x=Math.atan(.3*(PI/6)*Math.sin(clamp(z/3,-1,1)*PI/2));g.add(p)}
 const posts=[-2.85,-1.45,0,1.45,2.85];for(const x of[-1.02,1.02]){posts.forEach(z=>{g.add(mesh(cyl(.06,.07,.55,10),dk,x,dy(z)+.22,z));g.add(mesh(sph(.075,10,8),dk,x,dy(z)+.52,z))});
  for(let i=0;i<posts.length-1;i++){const z1=posts[i],z2=posts[i+1],y1=dy(z1)+.42,y2=dy(z2)+.42,L=Math.hypot(z2-z1,y2-y1);const r=mesh(rbox(.08,.08,L,.03),wd,x,(y1+y2)/2,(z1+z2)/2);r.rotation.x=-Math.atan2(y2-y1,z2-z1);g.add(r)}}
 for(const x of[-.75,.75])for(let i=-6;i<6;i++){const z1=i*.5,z2=z1+.5,y1=dy(z1)-.16,y2=dy(z2)-.16;const b=mesh(rbox(.12,.12,Math.hypot(.5,y2-y1),.03),dk,x,(y1+y2)/2,(z1+z2)/2);b.rotation.x=-Math.atan2(y2-y1,.5);g.add(b)}
 return g}
function mkSalon(){const g=mkHouse('#fff0f6','#b48ae0');
 const sg=mesh(geo('salsign',()=>new THREE.PlaneGeometry(1.25,.42)),new THREE.MeshStandardMaterial({map:textTex('Salon Alma','#b48ae0','#ffffff'),roughness:.6}),0,2.03,1.53,false);g.add(sg);
 const pole=new THREE.Group();pole.position.set(2.05,0,1.25);const chrome=M('#dcdcdc',{metalness:.55,roughness:.3});pole.add(mesh(cyl(.03,.03,1.0,8),chrome,0,.5,0));pole.add(mesh(cyl(.1,.1,.08,14),chrome,0,1.04,0));
 const pm=mesh(cyl(.085,.085,.7,18),new THREE.MeshStandardMaterial({roughness:.3,map:canvasTex(64,128,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,64,128);const band=(c,o,w)=>{x.fillStyle=c;for(let i=-3;i<8;i++){x.beginPath();x.moveTo(0,i*28+o);x.lineTo(64,i*28+o+32);x.lineTo(64,i*28+o+32+w);x.lineTo(0,i*28+o+w);x.fill()}};band('#e8504a',0,9);band('#4a7be0',12,6)})}),0,1.43,0);pole.add(pm);
 pole.add(mesh(cyl(.1,.1,.08,14),chrome,0,1.82,0));pole.add(mesh(sph(.09,12,10),chrome,0,1.9,0));g.add(pole);g.userData.pole=pm;return g}

// ================= Miniaturen (3D-Icons) =================
const TR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});TR.outputEncoding=THREE.sRGBEncoding;TR.toneMapping=THREE.ACESFilmicToneMapping;TR.setPixelRatio(1);TR.setSize(140,140);
const TS=new THREE.Scene();TS.add(new THREE.HemisphereLight(0xffffff,0x9a8a6a,1.15));{const l=new THREE.DirectionalLight(0xffffff,1.9);l.position.set(3,6,5);TS.add(l)}
const TC=new THREE.PerspectiveCamera(26,1,.01,100);const TH={};
function shoot(o,size,dir){TR.setSize(size,size);TS.add(o);o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3()),r=b.getSize(new THREE.Vector3()).length()/2;
 const d=r/Math.sin(THREE.MathUtils.degToRad(13))*.98;TC.position.copy(c).add(dir.clone().normalize().multiplyScalar(d));TC.lookAt(c);TR.render(TS,TC);TS.remove(o);nightGlowsClean();return TR.domElement.toDataURL('image/png')}
function thumb(key){if(TH[key])return TH[key];let o,dir=new THREE.Vector3(1,.85,1.6);
 if(FURN[key])o=mkFurn(key);else if(ITEMS[key]){const it=ITEMS[key];if(it.cat==='fish'){o=mkFish(key);dir.set(.2,.3,1.6)}else if(it.cat==='bug'){o=mkBfly(key);o.userData.wings[0].rotation.z=.5;o.userData.wings[1].rotation.z=-.5;dir.set(.2,1.6,.9)}else o=({wood:mkLog,stone:mkStone,apple:()=>mkFruit('apple'),pear:()=>mkFruit('pear'),shell:mkShell,flower:()=>mkFlower('#ff9ec4'),weed:mkWeed})[key]()}
 else if(key.startsWith('tool:')){o=mkTool(key.slice(5));o.rotation.z=-.6}
 else if(key.includes(':')){const [sl,id]=key.split(':');const ou={hat:'none',top:'tee',bot:'shorts',shoe:'sneaker'};ou[sl]=id;o=buildChar({skin:'#f6dcc6',hair:'kurz',hairC:'#c9b8a0',eyes:'rund'},ou);dir.set(.5,.35,1.6);if(sl==='top'||sl==='bot'){const u=o.userData;u.b.remove(u.head);if(sl==='bot')u.arms.forEach(a=>u.b.remove(a));dir.set(.45,.3,1.6)}
  if(sl==='hat'){const h=new THREE.Group();const hd=o.userData.head;hd.updateMatrixWorld(true);o=new THREE.Group();const c=hd.clone();c.position.set(0,0,0);o.add(c);c.children[0].material=M('#f3e6d6',{roughness:.7});dir.set(.4,.6,1.6)}
  if(sl==='shoe'){const l=o.userData.legs[0].clone();o=new THREE.Group();l.position.set(0,0,0);l.rotation.y=.6;o.add(l);dir.set(1,.5,1)}}
 return TH[key]=shoot(o,140,dir)}
function hairThumb(id,c){const k='hair:'+id+c;if(TH[k])return TH[k];const ch=buildChar({skin:'#f6dcc6',hair:id,hairC:c,eyes:'rund'},{hat:'none',top:'tee',bot:'shorts',shoe:'sneaker'});const hd=ch.userData.head.clone();hd.position.set(0,0,0);const o=new THREE.Group();o.add(hd);return TH[k]=shoot(o,140,new THREE.Vector3(.6,.25,1.6))}
function portrait(L,Ou,size=360){const o=buildChar(L,Ou);o.add(new THREE.Object3D());o.rotation.y=-.35;return shoot(o,size,new THREE.Vector3(0,.25,1.6))}
function itemName(k){return FURN[k]?FURN[k].n:ITEMS[k]?ITEMS[k].n:k}

// ================= Spielstand =================
const KEY='mobileCrossing.v1';let S=null;
function defState(){return{v:1,created:0,name:'',look:{g:'d',skin:SKINS[0],hair:'kurz',hairC:HAIRC[1],eyes:'rund',eyeC:EYEC[0],beard:'none',acc:'none'},pet:{type:'dog',c:'#c98a4a',n:'Bello'},outfit:{hat:'none',top:'tee',bot:'shorts',shoe:'sneaker'},
 clothes:['hat:none','hat:capb','top:tee','top:teem','bot:shorts','shoe:sneaker'],money:0,inv:{},tools:{},story:0,stats:{weeds:0,fish:0,bugs:0},res:{},weedsGone:[],
 outdoor:[],room:{items:[],wall:0,floor:0},board:[],vreq:{},built:{house:0,shop:0,lh:0},villagers:[],pos:[0,4],q:'ultra',music:1,sfx:1,seen:{},hairs:HAIR_FREE.slice(),hcols:[],days:0,lastDay:''}}
function loadSave(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.v===1)return d}catch(e){}return null}
let saveT=0;function save(){saveT=1}
function flushSave(){if(!saveT||!S)return;saveT=0;try{S.pos=[P.x,P.z];localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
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
 const r=mulberry(2026);const kinds=['apple','pear','oak','pine','oak','apple','pine'];let n=0,tries=0;
 while(n<40&&tries<5000){tries++;const a=r()*TAU,d=Math.sqrt(r())*24,x=Math.cos(a)*d,z=Math.sin(a)*d,e=edge(x,z);if(e<4.2||reserved(x,z)||pathD(x,z)<2.1||Math.abs(platOff(x,z)-.8)<.79&&platOff(x,z)>0)continue;if(W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<3.1))continue;
  const k=pick(kinds,r),g=mkTree(k);g.position.set(x,hAt(x,z),z);g.rotation.y=(r()-.5)*.6;const s=.82+r()*.18;g.scale.setScalar(s);world.add(g);W.trees.push({id:'t'+n,kind:k,x,z,g,fr:g.userData.fr});col.push({x,z,r:k==='pine'?.45:.6});n++}
 for(let i=0;i<14;i++){const a=i/14*TAU+r()*.2,R=islandR(a)-1.6;const x=Math.cos(a)*R,z=Math.sin(a)*R;if(reserved(x,z)||W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<2.4))continue;if(r()<.55){const g=mkTree('palm');g.position.set(x,hAt(x,z),z);g.rotation.y=Math.atan2(x,z)+PI;world.add(g);W.trees.push({id:'p'+i,kind:'palm',x,z,g,fr:[]});col.push({x,z,r:.4})}}
 n=0;tries=0;while(n<7&&tries<800){tries++;const a=r()*TAU,d=8+r()*15,x=Math.cos(a)*d,z=Math.sin(a)*d;if(edge(x,z)<3.6||reserved(x,z)||pathD(x,z)<1.9||W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<2.4)||W.rocks.some(t=>Math.hypot(t.x-x,t.z-z)<5))continue;
  const g=mkRock(r());g.position.set(x,hAt(x,z),z);world.add(g);W.rocks.push({id:'r'+n,x,z,g});col.push({x,z,r:.75});n++}
 n=0;tries=0;while(n<16&&tries<2000){tries++;const a=r()*TAU,d=Math.sqrt(r())*23,cx=Math.cos(a)*d,cz=Math.sin(a)*d;if(edge(cx,cz)<4||reserved(cx,cz,-1))continue;const c=pick(FLC,r),tul=r()<.45;
  for(let j=0;j<3;j++){const x=cx+(r()-.5)*1.6,z=cz+(r()-.5)*1.6;if(edge(x,z)<3.5||pathD(x,z)<1.15||W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<.9)||W.rocks.some(t=>Math.hypot(t.x-x,t.z-z)<1.2))continue;const g=tul?mkTulip(c):mkFlower(c);g.position.set(x,hAt(x,z),z);g.rotation.y=r()*TAU;world.add(g);W.flowers.push({id:`f${n}_${j}`,x,z,g})}n++}
 n=0;tries=0;while(n<16&&tries<2000){tries++;const a=r()*TAU,d=4+Math.sqrt(r())*19,x=Math.cos(a)*d,z=Math.sin(a)*d;if(edge(x,z)<3.8||reserved(x,z,-1.5)||W.trees.some(t=>Math.hypot(t.x-x,t.z-z)<1.2))continue;const id='w'+n;if(pathD(x,z)<1.1){n++;continue}n++;if(S.weedsGone.includes(id))continue;
  const g=mkWeed();g.position.set(x,hAt(x,z),z);world.add(g);W.weeds.push({id,x,z,g})}
 BRIDGES.forEach(b=>{const m=mkBridge();m.position.set(b.x,0,b.z);world.add(m)});
 for(let i=0;i<10;i++){const a=i/10*TAU+.3,R=islandR(a)-.9;const x=Math.cos(a)*R,z=Math.sin(a)*R;const g=mkShell();g.position.set(x,hAt(x,z)+.02,z);g.rotation.y=r()*TAU;world.add(g);W.shells.push({id:'s'+i,x,z,g})}
}
function staticCol(){col=col.filter(c=>!c.b);
 const add=(x,z,r)=>col.push({x,z,r,b:1});
 add(POS.holmTent[0],POS.holmTent[1],2.1);add(POS.board[0],POS.board[1],.7);add(LH[0],LH[1],1.9);
 add(POS.house[0],POS.house[1],S.built.house?2.1:1.6);
 if(S.built.shop){add(POS.shop[0]-1,POS.shop[1],1);add(POS.shop[0]+1,POS.shop[1],1);add(POS.shop[0],POS.shop[1]-.4,1);add(POS.salon[0],POS.salon[1],2.1)}
 for(const v of S.villagers)add(POS[v][0],POS[v][1],2.1);
}
function refreshBuildings(){
 for(const k in W.bld){world.remove(W.bld[k])}W.bld={};
 const put=(k,o,x,z,ry=0)=>{o.position.set(x,hAt(x,z),z);o.rotation.y=ry;world.add(o);W.bld[k]=o};
 put('holmTent',mkTent('#3fbf9b','#fff6e0',1),POS.holmTent[0],POS.holmTent[1]);
 put('board',mkBoard(),POS.board[0],POS.board[1],.55);
 put('home',S.built.house?mkHouse('#fff1dc','#4a86d0'):mkTent('#ff9a5c','#fff1dc'),POS.house[0],POS.house[1]);
 if(S.built.shop){put('shop',mkStall(),POS.shop[0],POS.shop[1]);put('salon',mkSalon(),POS.salon[0],POS.salon[1])}
 const VH={mira:['#ffe6ee','#f27ea3'],bruno:['#f1e2c8','#6f9a4a'],pip:['#e6f3ff','#3a7ad0']};
 for(const v of S.villagers)put('h_'+v,mkHouse(VH[v][0],VH[v][1]),POS[v][0],POS[v][1]);
 put('lh',mkLighthouse(S.built.lh),LH[0],LH[1],0);
 staticCol();refreshNPCs();
}
// ---------- NPCs ----------
const NPCDEF={
 holm:{n:'Holm',col:'#3fbf9b',pitch:190,home:[0,-3.4],range:1.2,L:{g:'m',skin:'#f6c9a0',hair:'kurz',hairC:'#e6e6e6',eyes:'sanft',eyeC:'#7f8a96',beard:'voll',acc:'brille'},O:{hat:'none',top:'sweat',bot:'pants',shoe:'boots'},pet:{type:'owl',n:'Kauz'}},
 kiki:{n:'Kiki',col:'#ff8a5c',pitch:560,L:{g:'w',skin:'#e0a878',hair:'zoepfe',hairC:'#e06a5a',eyes:'funkel',eyeC:'#3f9a5e'},O:{hat:'none',top:'stripe',bot:'skirt',shoe:'sneaker'},fixed:[POS.shop[0],POS.shop[1]-.15],pet:{type:'cat',c:'#f2a65a',n:'Mango',sit:1}},
 mira:{n:'Mira',col:'#f27ea3',pitch:520,L:{g:'w',skin:'#ffe3cc',hair:'wellen',hairC:'#ffb3c7',eyes:'wimpern',eyeC:'#3a6ad8'},O:{hat:'flower',top:'dress',bot:'skirt',shoe:'sandal'},range:3.2,pet:{type:'rabbit',c:'#ffffff',n:'Wolke'}},
 bruno:{n:'Bruno',col:'#8a6a44',pitch:170,L:{g:'m',skin:'#7d5236',hair:'wuschel',hairC:'#2a1f18',eyes:'rund',eyeC:'#4a3020',beard:'voll'},O:{hat:'beanie',top:'hood',bot:'cargo',shoe:'boots'},range:3.2,pet:{type:'dog',c:'#8a5a3a',n:'Brummel'}},
 alma:{n:'Alma',col:'#b48ae0',pitch:470,L:{g:'d',skin:'#b87a50',hair:'afro',hairC:'#b48ae0',eyes:'funkel',eyeC:'#7a4ab0',acc:'eckig'},O:{hat:'none',top:'sweat',bot:'pants',shoe:'sandal'},fixed:[POS.salon[0]+2.1,POS.salon[1]+2.3],pet:{type:'dog',c:'#f6f0e6',n:'Locke'}},
 pip:{n:'Pip',col:'#3a7ad0',pitch:420,L:{g:'d',skin:'#f6c9a0',hair:'igel',hairC:'#6aa6e8',eyes:'rund',eyeC:'#3a6ad8'},O:{hat:'capb',top:'sailor',bot:'shorts',shoe:'rain'},range:3.4,pet:{type:'cat',c:'#8a8f9a',n:'Kiesel'}}
};
// ---------- Haustiere ----------
const PETS={dog:{n:'Hund',def:'Bello',cols:['#c98a4a','#f6f0e6','#5a4030','#3a3a3a','#e8c070']},cat:{n:'Katze',def:'Minka',cols:['#f2a65a','#8a8f9a','#f6f0e6','#3a3a3a','#c9a27a']},rabbit:{n:'Hase',def:'Hoppel',cols:['#ffffff','#c9a27a','#8a8a8a','#e8d8c0','#5a4030']}};
function buildPet(type,c){const g=new THREE.Group(),b=new THREE.Group();g.add(b);const m=M(c,{roughness:.8}),lt=M('#'+new THREE.Color(c).lerp(new THREE.Color('#ffffff'),.55).getHexString(),{roughness:.8}),dk=M('#'+new THREE.Color(c).multiplyScalar(.72).getHexString(),{roughness:.8}),black=M('#1f1712',{roughness:.25}),white=new THREE.MeshBasicMaterial({color:0xffffff});
 const rab=type==='rabbit';const body=mesh(sph(.2,18,14),m,0,rab?.24:.3,0);body.scale.set(1,rab?.95:.82,rab?1.1:1.35);b.add(body);
 const head=new THREE.Group();head.position.set(0,rab?.46:.52,rab?.2:.27);b.add(head);
 const hm=mesh(sph(.19,20,16),m);hm.scale.set(1.05,.95,1);head.add(hm);
 const mz=mesh(sph(.085,12,10),lt,0,-.06,.14);mz.scale.set(type==='dog'?1.25:1.1,.8,type==='dog'?1.1:.8);head.add(mz);
 head.add(mesh(sph(type==='dog'?.035:.025,10,8),type==='dog'?black:M('#ff8fa6'),0,-.03,type==='dog'?.24:.2,false));
 for(const s of[-1,1]){const e=mesh(sph(.032,10,8),black,s*.085,.03,.16,false);e.scale.set(1,1.25,.6);head.add(e);head.add(mesh(sph(.01,6,5),white,s*.085+.01,.045,.18,false));
  if(type==='dog'){const ear=mesh(sph(.075,12,10),dk,s*.17,.0,-.01);ear.scale.set(.5,1.3,.95);ear.rotation.z=s*.35;head.add(ear)}
  if(type==='cat'){const ear=mesh(cone(.075,.13,4),m,s*.11,.17,-.02);ear.rotation.z=-s*.3;head.add(ear)}
  if(rab){const ear=mesh(sph(.05,12,10),m,s*.07,.27,-.03);ear.scale.set(1,3.3,.55);ear.rotation.z=-s*.12;head.add(ear);const inr=mesh(sph(.032,10,8),M('#ffc2cf'),s*.07,.27,-.005,false);inr.scale.set(1,3,.3);inr.rotation.z=-s*.12;head.add(inr)}}
 const legs=[];for(const [x,z] of [[-.1,.16],[.1,.16],[-.1,-.16],[.1,-.16]]){const p=new THREE.Group();p.position.set(x,rab?.14:.2,z*(rab?.8:1));p.add(mesh(cyl(.045,.04,rab?.12:.2,8),m,0,rab?-.06:-.1,0));p.add(mesh(sph(.05,8,6),lt,0,rab?-.12:-.2,.01));b.add(p);legs.push(p)}
 const tail=new THREE.Group();tail.position.set(0,rab?.28:.36,rab?-.22:-.27);b.add(tail);
 if(rab)tail.add(mesh(sph(.075,12,10),M('#ffffff')));else{const t=mesh(cyl(.03,.02,type==='cat'?.34:.22,8),type==='cat'?m:m,0,type==='cat'?.17:.11,0);tail.add(t);tail.rotation.x=type==='cat'?-.35:-.9}
 g.userData={b,legs,tail,head,type};return g}
function buildOwlPet(){const o=buildOwl();o.scale.setScalar(.3);return o}
function animPet(c,t,mv,sit){const u=c.userData;if(!u.legs)return;const f=t*13;u.legs.forEach((l,i)=>l.rotation.x=mv?Math.sin(f+(i%2?PI:0)+(i>1?PI/2:0))*.7:(sit&&i<2?0:sit?-1.2:0));
 u.tail.rotation.z=Math.sin(t*(mv?14:6))*(u.type==='rabbit'?.05:.5);u.b.position.y=mv?Math.abs(Math.sin(f))*.04:0;u.b.rotation.x=sit?-.35:0;u.head.rotation.z=Math.sin(t*1.5)*.08}
function refreshPets(){if(W.pets)for(const p of W.pets)dyn.remove(p.ch);W.pets=[];
 const add=(owner,def)=>{if(!def||!PETS[def.type])return;const ch=buildPet(def.type,def.c||PETS[def.type].cols[0]);dyn.add(ch);const o=owner==='player'?P:W.npcs[owner];const x=(o?o.x:0)+1,z=(o?o.z:0)+1;W.pets.push({owner,ch,x,z,rot:0,t:rnd()*9,def,name:def.n||PETS[def.type].def})};
 if(S.pet)add('player',S.pet);for(const k in W.npcs){const d=NPCDEF[k];if(d.pet&&d.pet.type!=='owl')add(k,d.pet)}}
function updPets(dt){if(!W.pets)return;for(const p of W.pets){p.t+=dt;const o=p.owner==='player'?P:W.npcs[p.owner];if(!o)continue;let mv=false;
 if(p.def.sit&&p.owner==='kiki'){p.x=POS.shop[0]+.85;p.z=POS.shop[1]+.5;p.ch.position.set(p.x,hAt(p.x,p.z)+1.07,p.z);p.ch.rotation.y=.3;animPet(p.ch,p.t,false,true);continue}
 const inside=p.owner==='player'&&P.in;const orot=o.rot||0;const tx=o.x-Math.sin(orot)*1.1+Math.cos(orot)*.55,tz=o.z-Math.cos(orot)*1.1-Math.sin(orot)*.55;const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);
 if(d>9||(inside!==(p.x>RX-50))){p.x=tx;p.z=tz}
 else if(d>.45){const sp=Math.min(d*2.4,6.8);let nx=p.x+dx/d*sp*dt,nz=p.z+dz/d*sp*dt;if(inside||edge(nx,nz)>.25||onBridge(nx,nz)){p.x=nx;p.z=nz}p.rot=Math.atan2(dx,dz);mv=true}
 else{const a=Math.atan2(o.x-p.x,o.z-p.z);let dr=a-p.rot;dr=Math.atan2(Math.sin(dr),Math.cos(dr));p.rot+=dr*Math.min(1,dt*3)}
 p.ch.position.set(p.x,inside?0:gY(p.x,p.z),p.z);p.ch.rotation.y=p.rot;animPet(p.ch,p.t,mv,!mv&&p.t%9<5)}}
function refreshNPCs(){const want=['holm'];if(S.built.shop)want.push('kiki','alma');want.push(...S.villagers);
 for(const k in W.npcs)if(!want.includes(k)){dyn.remove(W.npcs[k].ch);delete W.npcs[k]}
 for(const k of want){if(W.npcs[k])continue;const d=NPCDEF[k];const ch=buildChar(d.L,d.O);if(d.pet&&d.pet.type==='owl'){const ow=buildOwlPet();ow.position.set(-.3,.86,-.02);ch.userData.b.add(ow);ch.userData.owl=ow}
  const home=d.fixed||(d.home||[POS[k][0],POS[k][1]+3.2]);const n={id:k,ch,x:home[0],z:home[1],rot:d.fixed?0:0,home,tx:home[0],tz:home[1],wait:1+rnd()*3,t:rnd()*9};dyn.add(ch);W.npcs[k]=n}refreshPets()}
// ---------- platzierte Möbel ----------
function cellsFor(cx,cz,fp,r){const w=r%2?fp[1]:fp[0],d=r%2?fp[0]:fp[1],c=[];for(let i=0;i<w;i++)for(let j=0;j<d;j++)c.push([cx+i,cz+j]);return{c,w,d}}
function refreshPlaced(){for(const p of W.placed)dyn.remove(p.m);W.placed=[];nightGlowsClean();
 const addOne=(o,where)=>{const f=FURN[o.id];if(!f)return;const {w,d}=cellsFor(o.x,o.z,f.fp,o.r);const m=mkFurn(o.id);const cx=o.x+(w-1)/2,cz=o.z+(d-1)/2;
  const wx=where==='in'?RX+cx:cx,wz=where==='in'?RZ+cz:cz;m.position.set(wx,where==='in'?0:hAt(wx,wz),wz);m.rotation.y=-o.r*PI/2;dyn.add(m);W.placed.push({o,m,where,x:wx,z:wz,w,d})};
 S.outdoor.forEach(o=>addOne(o,'out'));S.room.items.forEach(o=>addOne(o,'in'))}
function nightGlowsClean(){for(let i=nightGlows.length-1;i>=0;i--){let p=nightGlows[i];let inScene=false;while(p){if(p===scene){inScene=true;break}p=p.parent}if(!inScene&&nightGlows[i].userData.keep!==1)nightGlows.splice(i,1)}}
// ---------- Innenraum ----------
const room=new THREE.Group();room.position.set(RX,0,RZ);scene.add(room);
const roomFloorMat=new THREE.MeshStandardMaterial({roughness:.8}),roomWallMat=new THREE.MeshStandardMaterial({roughness:.9});
{room.add(mesh(rbox(7.6,.3,7.6,.06),roomFloorMat,0,-.15,0,false));
 const back=mesh(rbox(7.6,3.2,.3,.05),roomWallMat,0,1.6,-3.95);room.add(back);
 for(const s of[-1,1])room.add(mesh(rbox(.3,3.2,7.6,.05),roomWallMat,s*3.95,1.6,0));
 for(const s of[-1,1])room.add(mesh(rbox(.3,1,1.6,.05),roomWallMat,s*3.25,.5,3.95));
 const bb=mesh(rbox(7.6,.18,.34,.04),M('#fff6e6'),0,.09,-3.92);room.add(bb);
 for(const s of[-1,1]){const w=mesh(rbox(1.4,1.2,.34,.05),M('#ffffff'),s*2,1.9,-3.92);room.add(w);room.add(mesh(rbox(1.15,.95,.36,.03),winMat,s*2,1.9,-3.92,false));room.add(mesh(rbox(.06,.95,.38,.01),M('#ffffff'),s*2,1.9,-3.9,false))}
 room.add(mesh(rbox(1.2,.08,.8,.03),M('#d8c49a'),0,.04,3.6,false));
 const vd=new THREE.Mesh(new THREE.BoxGeometry(60,40,60),new THREE.MeshBasicMaterial({color:C('#2a2018'),side:THREE.BackSide,fog:false}));vd.position.y=10;room.add(vd)}
function drawPattern(x,s,a,b,k){x.fillStyle=a;x.fillRect(0,0,s,s);x.fillStyle=b;x.strokeStyle=b;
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
 if(roomWallMat.map)roomWallMat.map.dispose();if(roomFloorMat.map)roomFloorMat.map.dispose();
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
function rebuildPlayer(){if(P.ch)dyn.remove(P.ch);P.ch=buildChar(S.look,S.outfit);dyn.add(P.ch);setTool(P.tool)}
function setTool(k){P.tool=k;const arm=P.ch.userData.arms[0];const old=arm.getObjectByName('tool');if(old)arm.remove(old);if(!k)return;const t=mkTool(k);t.name='tool';t.position.set(0,-.3,.02);t.rotation.x=PI/2+.3;t.scale.setScalar(.85);arm.add(t)}
function swing(type,dur=.45,tool){P.act=type;P.actT=dur;P.actD=dur;if(tool)setTool(tool)}

// ================= Eingabe =================
const IN={x:0,y:0,m:0},keys={};const joyEl=$('#joy'),knob=$('#knob');let joyId=null;const ptrs=new Map();let pinch0=0,zoom=1,zoomT=1;
const CAMR={yaw:0,pitch:.8,yawT:0,pitchT:.8};let lookId=null,lastTap=0;
const touch=$('#touch');
function joyCenter(){const r=joyEl.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r:r.width/2}}
function joyStart(e){joyId=e.pointerId;joyEl.classList.add('on');joyMove(e)}
function joyMove(e){const c=joyCenter();let [dx,dy]=toStage(e.clientX-c.x,e.clientY-c.y);const d=Math.hypot(dx,dy),mx=c.r*.72;if(d>mx){dx*=mx/d;dy*=mx/d}knob.style.transform=`translate(${dx}px,${dy}px)`;IN.x=dx/mx;IN.y=dy/mx;IN.m=Math.min(1,d/mx)}
function joyEnd(){joyId=null;IN.m=0;IN.x=IN.y=0;knob.style.transform='';joyEl.classList.remove('on')}
joyEl.addEventListener('pointerdown',e=>{e.preventDefault();auInit();try{joyEl.setPointerCapture(e.pointerId)}catch(_){}joyStart(e)});
joyEl.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e)});
joyEl.addEventListener('pointerup',e=>{if(e.pointerId===joyId)joyEnd()});joyEl.addEventListener('pointercancel',e=>{if(e.pointerId===joyId)joyEnd()});
touch.addEventListener('pointerdown',e=>{auInit();ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2){lookId=null;const [a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y)||1;GM.z0=zoomT;return}
 lookId=e.pointerId;const now=performance.now();if(now-lastTap<300){CAMR.yawT=P.in?0:CAMR.yawT-Math.atan2(Math.sin(CAMR.yawT),Math.cos(CAMR.yawT));CAMR.pitchT=.8;zoomT=1}lastTap=now});
touch.addEventListener('pointermove',e=>{const pr=ptrs.get(e.pointerId);if(!pr)return;const [dx,dy]=toStage(e.clientX-pr.x,e.clientY-pr.y);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2&&pinch0){const [a,b]=[...ptrs.values()];zoomT=clamp(GM.z0*pinch0/(Math.hypot(a.x-b.x,a.y-b.y)||1),.55,1.5);return}
 if(e.pointerId===lookId&&GM.mode==='play'){CAMR.yawT-=dx*.0065;CAMR.pitchT=clamp(CAMR.pitchT+dy*.004,P.in?.55:.18,P.in?1.05:1.2);if(P.in)CAMR.yawT=clamp(CAMR.yawT,-.6,.6)}});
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
 for(const w of W.weeds)con(w,w.x,w.z,1,'weed','Ausreißen');
 for(const s of W.shells)if(s.g.visible)con(s,s.x,s.z,1,'shell','Aufheben');
 if(S.tools.net)for(const b of W.bflies)con(b,b.x,b.z,1.7,'bfly','Fangen');
 const hd=[POS.house[0],POS.house[1]+2];con(null,hd[0],hd[1],1.4,'door',S.built.house?'Eintreten':'Ins Zelt schauen');
 con(null,POS.board[0],POS.board[1],1.7,'board','Lesen');
 if(S.built.shop){con(null,POS.shop[0],POS.shop[1]+1.3,1.4,'shop','Einkaufen');con(null,POS.salon[0],POS.salon[1]+2,1.4,'salon','Salon betreten')}
 con(null,LH[0],LH[1],2.9,'lh','Ansehen');
 for(const v of S.villagers)con(v,POS[v][0],POS[v][1]+2,1.3,'vdoor','Anklopfen');
 for(const p of W.placed)if(p.where==='out')furnCon(p,con);
 if(!best&&S.tools.rod&&FISH.ph==='idle'){const [ax,az]=fwd(2.6);if(edge(ax,az)<-.55&&edge(P.x,P.z)<2.8)best={kind:'fish',label:'Angeln'}}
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
 else if(K==='pet'){swing('pick',.4);for(let i=0;i<6;i++)spark(o.x+(rnd()-.5)*.4,.8,o.z+(rnd()-.5)*.4,'#ff8fb0',{vy:1.2+rnd(),g:-.5,life:1.1,s:.3});sfx('pop');const t=o.def.type;toastText(`${o.name} ${t==='dog'?pick(['wedelt fröhlich mit dem Schwanz!','bellt begeistert: Wuff!','will mit dir spielen!']):t==='cat'?pick(['schnurrt zufrieden.','reibt sich an deinem Bein.','blinzelt dich verschlafen an.']):pick(['hoppelt vergnügt im Kreis.','wackelt mit der Nase.','kuschelt sich an dich.'])}`)}
 else if(K==='tree'){o.shake=.7;swing('push',.4);sfx('rustle');const ts=o.g.scale.x;bits(o.x,2.2*ts,o.z,'#5aa846',9);
  o.fr.forEach((f,i)=>{f.visible=false;const a=i/o.fr.length*TAU+rnd(),r=1.1+rnd()*.5;dropItem(o.kind,o.x+Math.cos(a)*r,o.z+Math.sin(a)*r,.25+i*.06)});S.res[o.id]=Object.assign(S.res[o.id]||{},{f:now()});save()}
 else if(K==='chop'){const l=woodLeft(o);swing('chop',.45,'axe');o.shake=.35;sfx('chop');bits(o.x,1.2,o.z,'#c89460',6,{sp:.6,up:1,g:-6,life:.6});
  if(l<=0){toastText('Dieser Baum braucht etwas Ruhe.');return}const r=S.res[o.id]||{};if(now()-(r.wt||0)>3*60e3){r.w=0;r.wt=now()}r.w=(r.w||0)+1;S.res[o.id]=r;const a=rnd()*TAU;dropItem('wood',o.x+Math.cos(a)*1.1,o.z+Math.sin(a)*1.1,.1);save()}
 else if(K==='rock'){const l=rockLeft(o);swing('chop',.45,'axe');sfx('clink');o.hit=.3;sparkle(o.x,.6,o.z,'#ffffff',5);if(l<=0){toastText('Der Stein ist erst mal erschöpft.');return}
  const r=S.res[o.id]||{};if(now()-(r.t||0)>3*60e3){r.n=0;r.t=now()}r.n=(r.n||0)+1;S.res[o.id]=r;const a=rnd()*TAU;dropItem('stone',o.x+Math.cos(a)*1.2,o.z+Math.sin(a)*1.2,.1);save()}
 else if(K==='flower'){o.g.visible=false;S.res[o.id]={p:now()};give('flower');swing('pick',.3);sfx('pick');sparkle(o.x,.4,o.z,'#ffd6f0',6)}
 else if(K==='shell'){o.g.visible=false;S.res[o.id]={p:now()};give('shell');swing('pick',.3);sfx('pick');sparkle(o.x,.2,o.z)}
 else if(K==='weed'){world.remove(o.g);W.weeds=W.weeds.filter(w=>w!==o);S.weedsGone.push(o.id);S.stats.weeds++;give('weed');swing('pick',.35);sfx('pop');bits(o.x,.3,o.z,'#4f8a34',6,{sp:.4,up:1,g:-5,life:.7});updQuest()}
 else if(K==='bfly'){swing('net',.5,'net');sfx('whoosh');if(rnd()<.82){const it=ITEMS[o.sp];dyn.remove(o.m);W.bflies=W.bflies.filter(b=>b!==o);setTimeout(spawnBfly,25000);give(o.sp,1,true);S.stats.bugs++;sparkle(o.x,o.y,o.z,'#fff6b0',12);setTimeout(()=>{sfx('fanfare');toast(o.sp,`Du hast ${it.a} ${it.n} gefangen!`,1)},350)}else{o.flee=2;toastText('Oh, entwischt!')}}
 else if(K==='door'){if(S.built.house)enterHouse();else dialog([L0('Dein Zelt. Gemütlich, aber ein bisschen eng. Bald wird hier ein richtiges Haus stehen!')])}
 else if(K==='exit')exitHouse();
 else if(K==='board')openBoard();
 else if(K==='shop'){talkNPC(W.npcs.kiki)}
 else if(K==='salon')openSalon();
 else if(K==='lh')dialog([L0(S.built.lh?'Der Leuchtturm strahlt wieder. Nachts dreht sich sein warmes Licht über das Meer.':'Der alte Leuchtturm ist verfallen. Moos wächst zwischen den Steinen.')]);
 else if(K==='vdoor'){const d=NPCDEF[o];dialog([L0(`Das Haus von ${d.n}. Es duftet nach frisch gewaschener Wäsche.`)])}
 else if(K==='furn')useFurn(o);
 else if(K==='fish')fishCast();
}
function faceTo(t){let x,z;if(t.o&&t.o.x!==undefined){x=t.o.x;z=t.o.z}else return;const a=Math.atan2(x-P.x,z-P.z);if(Math.hypot(x-P.x,z-P.z)>.1)P.rot=a}
function dropItem(k,x,z,delay=0){if(edge(x,z)<.3&&!P.in){x=lerp(x,P.x,.6);z=lerp(z,P.z,.6)}const m=k==='wood'?mkLog():k==='stone'?mkStone():mkFruit(k);m.scale.setScalar(k==='apple'||k==='pear'?.9:1);m.position.set(x,hAt(x,z)+2,z);m.rotation.y=rnd()*TAU;dyn.add(m);W.drops.push({k,x,z,m,t:-delay,y0:hAt(x,z)})}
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
 let ok=true;for(const c of cs){if(occ.has(c+''))ok=false;if(P.in){if(Math.abs(c[0])>3||Math.abs(c[1])>3||(c[0]===0&&c[1]===3))ok=false}else{if(edge(c[0],c[1])<3.2||onBridge(c[0],c[1]))ok=false;for(const k of col)if(Math.hypot(k.x-c[0],k.z-c[1])<k.r+.5)ok=false;if(Math.hypot(c[0],c[1]+1.5)<4.6)ok=false}}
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
  done:['Ah, da bist du ja! Du musst {name} sein – {neu}! Willkommen auf Lumina!','Ich bin Holm, und die kleine Eule auf meiner Schulter ist Kauz. Sag Hallo, Kauz! „Hu-huu!“','Ich kümmere mich hier um... nun ja, um so ziemlich alles.','Die Insel ist ein wenig verwildert. Aber gemeinsam machen wir sie wieder richtig gemütlich!','Hier, nimm diese Werkzeuge: eine Axt, eine Angel und einen Kescher.','Und 500 Taler Startgeld. Dein Zelt steht schon dort drüben im Westen.'],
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
function openPhone(){if(GM.mode!=='play'||!$('#dlg').classList.contains('hide'))return;const apps=[['bag','Rucksack','#ffb347',openInv],['list','Aufträge','#3fbf9b',openQuests],['shirt','Garderobe','#f27ea3',openWardrobe],['paw','Haustier','#c98a4a',openPetApp],['sofa','Deko','#8a6ad8',()=>decoStart()],['book','Sammlung','#e0784a',openDex],['map','Karte','#4a9ae0',openMap],['gear','Optionen','#8a9aa0',openSettings],['help','Hilfe','#c9a04a',openHelp]];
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
 const chips=(obj,key)=>`<div class="row">${Object.entries(obj).map(([k,n])=>`<button class="chip ${(S.look[key]||'none')===k?'on':''}" data-lk="${key}" data-lv="${k}">${n}</button>`).join('')}</div>`;
 return `<div class="lbl" style="margin-top:2px">Geschlecht</div>${chips(GENDER,'g')}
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
 x.fillStyle='#7fd6ec';rrect(x,0,0,s,s,60);x.fill();const shape=(off,col)=>{x.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU,r=islandR(a)-off;const [px,py]=tp(Math.cos(a)*r,Math.sin(a)*r);i?x.lineTo(px,py):x.moveTo(px,py)}x.fillStyle=col;x.fill()};
 shape(-.8,'#bdeef6');shape(0,'#f6e3ae');shape(2.6,'#8fd468');
 x.lineCap='round';x.lineJoin='round';x.strokeStyle='#dcc296';x.lineWidth=1.5*k;for(const pth of PATHS){x.beginPath();pth.forEach((q,i)=>{const [px,py]=tp(q[0],q[1]);i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke()}
 x.save();x.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU,r=islandR(a)-.2;const [px,py]=tp(Math.cos(a)*r,Math.sin(a)*r);i?x.lineTo(px,py):x.moveTo(px,py)}x.clip();x.strokeStyle='#7fd6ec';x.lineWidth=2*RW*k;x.beginPath();RIV.forEach((q,i)=>{const [px,py]=tp(q[0],q[1]);i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke();x.restore();
 x.fillStyle='#b98a5a';for(const b of BRIDGES){const [px,py]=tp(b.x-1,b.z-3);x.fillRect(px,py,2*k,6*k)}{const [px,py]=tp(0,-1.5);x.fillStyle='#e6dccb';x.beginPath();x.arc(px,py,4.4*k,0,TAU);x.fill()}
 x.fillStyle='#5aa846';for(const t of W.trees){const [px,py]=tp(t.x,t.z);x.beginPath();x.arc(px,py,8,0,TAU);x.fill()}
 x.fillStyle='#a9a49a';for(const r of W.rocks){const [px,py]=tp(r.x,r.z);x.beginPath();x.arc(px,py,9,0,TAU);x.fill()}
 const lab=(t,a,b,c)=>{const [px,py]=tp(a,b);x.fillStyle=c;x.beginPath();x.arc(px,py,16,0,TAU);x.fill();x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.font='800 28px "Baloo 2",sans-serif';x.textAlign='center';x.fillStyle='#4a3a28';x.fillText(t,px,py-24)};
 lab('Holms Zelt',POS.holmTent[0],POS.holmTent[1],'#3fbf9b');lab('Brett',POS.board[0],POS.board[1],'#e0584a');lab(S.built.house?'Dein Haus':'Dein Zelt',POS.house[0],POS.house[1],'#4a86d0');
 if(S.built.shop){lab('Kikis Laden',POS.shop[0],POS.shop[1],'#ff8a5c');lab('Salon',POS.salon[0],POS.salon[1],'#b48ae0')}for(const v of S.villagers)lab(NPCDEF[v].n,POS[v][0],POS[v][1],NPCDEF[v].col);lab('Leuchtturm',LH[0],LH[1],'#e8504a');
 const [px,py]=P.in?tp(POS.house[0],POS.house[1]):tp(P.x,P.z);x.fillStyle='#ffd24a';x.beginPath();x.arc(px,py,20,0,TAU);x.fill();x.strokeStyle='#4a3a28';x.lineWidth=5;x.stroke();x.fillStyle='#4a3a28';x.font='800 30px "Baloo 2",sans-serif';x.fillText('Du',px,py+52)})}
function openSettings(){const render=()=>{$('#shB').innerHTML=`<div class="lbl">Grafikqualität</div><div class="row">${[['ultra','Ultra'],['hoch','Hoch'],['akku','Akku sparen']].map(([k,n])=>`<button class="chip ${S.q===k?'on':''}" data-q="${k}">${n}</button>`).join('')}</div>
 <p style="color:var(--ink2);font-size:13.5px;margin:8px 2px">Ultra nutzt die volle Auflösung und feine Schatten des iPhone 17 Pro Max und iPad.</p>
 <div class="lbl">Anzeige</div>${fsOK()?'<div class="row"><button class="chip" id="fsB">Vollbild an/aus</button></div>':''}<p style="color:var(--ink2);font-size:13.5px;margin:8px 2px 0">Mobile Crossing läuft immer im Querformat: Gerät nach links drehen.</p>
 <div class="lbl">Klang</div><div class="row"><button class="chip ${S.music?'on':''}" id="mu">Musik ${S.music?'an':'aus'}</button><button class="chip ${S.sfx?'on':''}" id="sx">Geräusche ${S.sfx?'an':'aus'}</button></div>
 <div class="lbl">Spielstand übertragen</div><p style="color:var(--ink2);font-size:13.5px;margin:0 2px 8px">Kopiere deinen Spielstand als Code und füge ihn in der Web-App oder auf einem anderen Gerät wieder ein.</p><div class="row"><button class="btn alt" id="exS">Spielstand kopieren</button><button class="btn alt" id="imS">Spielstand einfügen</button></div><div id="xfer"></div>
 <div class="lbl">Spielstand</div><p style="color:var(--ink2);font-size:13.5px;margin:0 2px 8px">Dein Fortschritt wird automatisch auf diesem Gerät gespeichert.</p><div class="row"><button class="btn warn" id="rs">Neu beginnen</button></div><div id="rsc"></div>`;
 const b=$('#shB');b.querySelectorAll('[data-q]').forEach(el=>el.onclick=()=>{S.q=el.dataset.q;applyQ();save();render()});if($('#fsB'))$('#fsB').onclick=goFull;bindXfer();$('#mu').onclick=()=>{S.music=S.music?0:1;save();render()};$('#sx').onclick=()=>{S.sfx=S.sfx?0:1;save();render()};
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
const KEYS=[[0,'#0c1a3c','#1f3260','#6a80c8',.35,.1],[5,'#1f3260','#f0a582','#ffb080',.8,.35],[7,'#4fb0ee','#cfe6f2','#fff0d8',1.75,.9],[12,'#2f9cf0','#a6dcf7','#fff6e8',1.95,1],[17,'#4aa0e8','#ffe2b2','#ffe2b0',1.8,.92],[19.3,'#3a4f9a','#ff9e70','#ff9060',1.0,.55],[21,'#101f4a','#2c3c6e','#7a90d8',.42,.13],[24,'#0c1a3c','#1f3260','#6a80c8',.35,.1]];
let dayV=1,hourNow=12;const _c1=new THREE.Color(),_c2=new THREE.Color();
function dayCycle(){const d=new Date();let h=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;if(FEST.on)h=22.3;hourNow=h;let i=0;while(KEYS[i+1][0]<h)i++;const a=KEYS[i],b=KEYS[i+1],t=(h-a[0])/(b[0]-a[0]);
 const mix=(x,y)=>_c1.copy(C(x)).lerp(C(y),t).clone();const top=mix(a[1],b[1]),hor=mix(a[2],b[2]),sc=mix(a[3],b[3]);const si=lerp(a[4],b[4],t);dayV=lerp(a[5],b[5],t);
 skyMat.uniforms.top.value.copy(top);skyMat.uniforms.hor.value.copy(hor);scene.fog.color.copy(hor);waterMat.uniforms.uSky.value.copy(hor);waterMat.uniforms.uDay.value=.35+dayV*.65;
 sun.color.copy(sc);sun.intensity=si;const nn=1-sstep(.2,.7,dayV);hemi.intensity=.36+dayV*.4;hemi.color.copy(C('#eef4ff')).lerp(C('#5a70c8'),nn*.85).lerp(hor,.15);hemi.groundColor.copy(C('#a89c74')).lerp(C('#1e2650'),nn);R.toneMappingExposure=.9-nn*.04;tint.material.color.setRGB(1,1,1).lerp(TINT,nn*(P.in?.25:.8));tint.visible=nn>.01;
 const night=1-sstep(.25,.6,dayV);starMat.opacity=night*.95;winMat.emissiveIntensity=night*1.6;lampMat.emissiveIntensity=.2+night*1.4;
 for(const g of nightGlows){g.visible=night>.15;g.material.opacity=night}
 const ang=(h-6)/12*PI;const sd=dayV>.3?new THREE.Vector3(Math.cos(ang)*.8,Math.max(.35,Math.sin(ang)),.55):new THREE.Vector3(-.4,1,.5);sd.normalize();GM.sunDir=sd;skyMat.uniforms.sunD.value.copy(sd);skyMat.uniforms.sunC.value.copy(sc).multiplyScalar(dayV>.3?1:.3);
 roomLight.intensity=.7+night*1.1;lhLight.intensity=S&&S.built.lh?night*3:0;return night}

// ================= Fireflies =================
const ffGeo=new THREE.BufferGeometry(),ffN=40,ffPos=new Float32Array(ffN*3),ffBase=[];
{const r=mulberry(31);for(let i=0;i<ffN;i++){let x,z;do{x=(r()-.5)*44;z=(r()-.5)*44}while(edge(x,z)<4);ffBase.push([x,z,r()*10]);}ffGeo.setAttribute('position',new THREE.BufferAttribute(ffPos,3))}
const ffMat=new THREE.PointsMaterial({size:.4,map:glowTex,color:C('#d6ff7a'),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,fog:false});{const ff=new THREE.Points(ffGeo,ffMat);ff.renderOrder=1000;ff.frustumCulled=false;scene.add(ff)}

// ================= Kamera =================
let camSnap=1;const BG_IN=new THREE.Color(0x1d160f);const camT=new THREE.Vector3(),camP=new THREE.Vector3();
function updCam(dt){zoom=lerp(zoom,zoomT*( !$('#dlg').classList.contains('hide')?.8:1)*(FEST.on?1.45:1),Math.min(1,dt*4));let tx,ty,tz,px,py,pz;
 const ks=Math.min(1,dt*7);CAMR.yaw=lerp(CAMR.yaw,CAMR.yawT,ks);CAMR.pitch=lerp(CAMR.pitch,CAMR.pitchT,ks);
 if(P.in){tx=RX+(P.x-RX)*.3;ty=.5;tz=RZ+.5+(P.z-RZ)*.15;const D=12*zoom*camK()*1.08,hd=D*Math.cos(CAMR.pitch);px=tx+Math.sin(CAMR.yaw)*hd;py=ty+D*Math.sin(CAMR.pitch);pz=tz+Math.cos(CAMR.yaw)*hd}
 else if(GM.mode==='title'){GM.titleT+=dt*.12;const a=Math.sin(GM.titleT)*.42;tx=0;ty=0;tz=-2;px=Math.sin(a)*27;py=12.5;pz=Math.cos(a)*27-2}
 else{const fy=-Math.sin(CAMR.yaw),fz=-Math.cos(CAMR.yaw),low=1-sstep(.35,.8,CAMR.pitch);tx=P.x+Math.sin(P.rot)*.6*P.mv+fy*low*1.5;ty=gY(P.x,P.z)+.8+low*1.1;tz=P.z+Math.cos(P.rot)*.6*P.mv+fz*low*1.5;
  if(FEST.on){tx=lerp(tx,LH[0],.6);tz=lerp(tz,LH[1]+7,.6);ty=4.5}const D=15.9*zoom*camK()*(1-low*.25),hd=D*Math.cos(CAMR.pitch);px=tx+Math.sin(CAMR.yaw)*hd;py=ty+D*Math.sin(CAMR.pitch);pz=tz+Math.cos(CAMR.yaw)*hd}
 const s=camSnap?1:Math.min(1,dt*(GM.mode==='title'?1:6));camSnap=0;camT.lerp(new THREE.Vector3(tx,ty,tz),s);camP.lerp(new THREE.Vector3(px,py,pz),s);cam.position.copy(camP);cam.lookAt(camT);
 skyG.position.copy(cam.position);skyG.visible=!P.in;scene.background=P.in?BG_IN:null;
 const ref=GM.mode==='title'?new THREE.Vector3(0,0,0):new THREE.Vector3(P.x,0,P.z);sun.target.position.copy(ref);sun.position.copy(ref).addScaledVector(GM.sunDir||new THREE.Vector3(0,1,0),70)}

// ================= Update =================
function collide(nx,nz){const pr=.32;for(const list of[col,placedCol])for(const c of list){const dx=nx-c.x,dz=nz-c.z,d=Math.hypot(dx,dz),m=c.r+pr;if(d<m&&d>1e-4){nx=c.x+dx/d*m;nz=c.z+dz/d*m}}
 for(const n of Object.values(W.npcs)){const dx=nx-n.x,dz=nz-n.z,d=Math.hypot(dx,dz);if(d<.7&&d>1e-4){nx=n.x+dx/d*.7;nz=n.z+dz/d*.7}}
 if(P.in){nx=clamp(nx,RX-3.45,RX+3.45);nz=clamp(nz,RZ-3.45,RZ+3.9)}else if(edge(nx,nz)<-.15&&!onBridge(nx,nz)){return null}else if(Math.abs(gY(nx,nz)-gY(P.x,P.z))>.3){return null}else{const b=onBridge(P.x,P.z);if(b&&Math.abs(nx-b.x)>.78&&riverE(nx,nz)<.2)return null}return[nx,nz]}
let accT=0;
function update(dt){U.t.value+=dt;const t=U.t.value;
 const night=dayCycle();ffMat.opacity=night;if(night>.05){for(let i=0;i<ffN;i++){const b=ffBase[i];ffPos[i*3]=b[0]+Math.sin(t*.4+b[2])*1.5;ffPos[i*3+1]=hAt(b[0],b[1])+.7+Math.sin(t*1.3+b[2]*2)*.4;ffPos[i*3+2]=b[1]+Math.cos(t*.35+b[2])*1.5}ffGeo.attributes.position.needsUpdate=true}
 clouds.rotation.y+=dt*.004;
 // Spieler
 if(GM.mode==='play'&&P.ch){let ix=IN.x,iy=IN.y,im=IN.m;if(keys.KeyA||keys.ArrowLeft)ix=-1;if(keys.KeyD||keys.ArrowRight)ix=1;if(keys.KeyW||keys.ArrowUp)iy=-1;if(keys.KeyS||keys.ArrowDown)iy=1;if(movingKeys()){im=keys.ShiftLeft?1:.7;const l=Math.hypot(ix,iy)||1;ix/=l;iy/=l}
  if(uiBusy()||P.lock)im=0;
  if(P.sit&&im>.2)P.sit=null;
  if(im>.15&&!P.sit){const run=im>.9;const sp=(run?6.2:3.6)*Math.min(1,im*1.2);const cy=Math.cos(CAMR.yaw),sy=Math.sin(CAMR.yaw);const a=Math.atan2(ix*cy+iy*sy,-ix*sy+iy*cy);let dr=a-P.rot;dr=Math.atan2(Math.sin(dr),Math.cos(dr));P.rot+=dr*Math.min(1,dt*12);
   const ddx=Math.sin(a)*sp*dt,ddz=Math.cos(a)*sp*dt;const r=collide(P.x+ddx,P.z+ddz)||collide(P.x+ddx,P.z)||collide(P.x,P.z+ddz);if(r){P.x=r[0];P.z=r[1]}P.mv=lerp(P.mv,1,dt*8);P.run=run;if(run&&!P.in&&rnd()<dt*12)bits(P.x,hAt(P.x,P.z)+.05,P.z,edge(P.x,P.z)<2.6?'#f2dfae':'#cfe8b0',1,{sp:.3,sy:0,up:1,g:-1,life:.4,s:.8});if(P.in||rnd()<dt*4){}
   if(Math.floor(t*(run?6.5:4.5))!==Math.floor((t-dt)*(run?6.5:4.5)))sfx('step')}
  else P.mv=lerp(P.mv,0,dt*10);
  const y=P.in?0:gY(P.x,P.z);P.ch.position.set(P.x,y,P.z);P.ch.rotation.y=P.rot;animChar(P.ch,t,P.mv>.3,P.run);
  const u=P.ch.userData;
  if(P.sit){P.ch.position.set(P.sit.x,(P.in?0:hAt(P.sit.x,P.sit.z))+P.sit.y-.36,P.sit.z);P.ch.rotation.y=P.sit.rot;if(P.sit.lie){P.ch.rotation.x=-PI/2;P.ch.position.y+=.25;P.ch.position.z+=0}else{P.ch.rotation.x=0;u.legs.forEach(l=>l.rotation.x=-1.45)}}else P.ch.rotation.x=0;
  if(P.actT>0){P.actT-=dt;const k=1-P.actT/P.actD,s=Math.sin(k*PI);const a=u.arms[0];if(P.act==='chop'||P.act==='net')a.rotation.x=-2.6*s+.6*k;else if(P.act==='cast')a.rotation.x=-2.4*s;else{a.rotation.x=-1.3*s;u.arms[1].rotation.x=-1.3*s}if(P.actT<=0&&(P.act==='chop'||P.act==='net')&&FISH.ph==='idle')setTool(null)}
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
  else{n.wait-=dt;if(n.wait<=0){const dx=n.tx-n.x,dz=n.tz-n.z,dd=Math.hypot(dx,dz);if(dd>.15){const sp=n.id==='holm'?.9:1.3;let nx=n.x+dx/dd*sp*dt,nz=n.z+dz/dd*sp*dt;for(const c of col){const ex=nx-c.x,ez=nz-c.z,e=Math.hypot(ex,ez);if(e<c.r+.4){nx=c.x+ex/e*(c.r+.4);nz=c.z+ez/e*(c.r+.4)}}if((edge(nx,nz)<.4&&!onBridge(nx,nz))||Math.abs(gY(nx,nz)-gY(n.x,n.z))>.25){n.tx=n.home[0];n.tz=n.home[1];n.wait=1}else{n.x=nx;n.z=nz}let dr=Math.atan2(dx,dz)-n.rot;dr=Math.atan2(Math.sin(dr),Math.cos(dr));n.rot+=dr*Math.min(1,dt*6);mv=true}
   else{n.wait=2+rnd()*5;const a=rnd()*TAU,r=rnd()*(d.range||2);n.tx=n.home[0]+Math.cos(a)*r;n.tz=n.home[1]+Math.sin(a)*r;if(edge(n.tx,n.tz)<4){n.tx=n.home[0];n.tz=n.home[1]}}}}
  n.ch.position.set(n.x,gY(n.x,n.z),n.z);if(n.fest&&Math.hypot(n.fest[0]-n.x,n.fest[1]-n.z)<=.3)n.ch.position.y+=Math.abs(Math.sin(t*6+n.x))*.18;
  n.ch.rotation.y=n.rot;animChar(n.ch,n.t,mv,false)}
 // Bäume, Steine
 for(const tr of W.trees){if(tr.shake>0){tr.shake-=dt;tr.g.userData.top.rotation.z=Math.sin(tr.shake*40)*.06*tr.shake/.7;tr.g.userData.top.rotation.x=Math.cos(tr.shake*33)*.03}else if(tr.g.userData.top.rotation.z){tr.g.userData.top.rotation.z=0;tr.g.userData.top.rotation.x=0}}
 for(const r of W.rocks){if(r.hit>0){r.hit-=dt;const s=1+Math.sin(r.hit*40)*.05;r.g.scale.set(s,1/s,s)}}
 // Drops
 for(const d of W.drops){d.t+=dt;if(d.t<0)continue;const k=Math.min(1,d.t/.45);d.m.position.y=d.y0+2*(1-k)*(1-k)+(k>=1?Math.abs(Math.sin(t*3+d.x))*.0:0);if(k<1)d.m.rotation.y+=dt*6;if(d.t>.45&&!d.bounced){d.bounced=1;sfx('thud')}}
 updBflies(dt,night>.6);updPets(dt);for(const n of Object.values(W.npcs))if(n.ch.userData.owl){const ow=n.ch.userData.owl;ow.rotation.y=Math.sin(t*.7)*.6;ow.userData.b.position.y=Math.abs(Math.sin(t*1.3))*.02}
 // Animationen von Deko
 for(const p of W.placed){const u=p.m.userData;if(u.fire){const f=1+Math.sin(t*14+p.x)*.12+Math.sin(t*23)*.06;u.fire[0].scale.set(1,f,1);u.fire[1].scale.set(1,2-f,1);u.fire[2].scale.setScalar(1.2+Math.sin(t*9)*.15);if(rnd()<dt*6)spark(p.x+(rnd()-.5)*.2,p.m.position.y+.7,p.z+(rnd()-.5)*.2,'#ffb347',{vy:1.2,life:.8,s:.18})}
  if(u.spin)u.spin.rotation.y+=dt*1.2;if(u.fount&&rnd()<dt*14)spark(p.x+(rnd()-.5)*.1,p.m.position.y+1.35,p.z+(rnd()-.5)*.1,'#7fc8e8',{vx:(rnd()-.5)*1.4,vy:1.8,vz:(rnd()-.5)*1.4,g:-6,life:.65,s:.12})}
 // Gebäude
 const lh=W.bld.lh;if(lh&&lh.userData.beam){lh.userData.beam.rotation.y+=dt*.8;lh.userData.bm.material.opacity=night*.22;lhLight.position.set(LH[0],7.5,LH[1])}
 if(W.bld.salon&&W.bld.salon.userData.pole)W.bld.salon.userData.pole.rotation.y+=dt*2;
 for(const k of['holmTent','home']){const b=W.bld[k];if(b&&b.userData.flag)b.userData.flag.rotation.y=Math.sin(t*3)*.3}
 updParts(dt);updFest(dt);updDlg(dt);updCam(dt);
 accT+=dt;if(accT>1){accT=0;if(GM.mode==='play'){updHud();respawn()}}
}
function respawn(){for(const t of W.trees){const r=fruitReady(t);t.fr.forEach(f=>f.visible=r)}for(const f of W.flowers)f.g.visible=avail(f,3*60e3);for(const s of W.shells)s.g.visible=avail(s,2*60e3);if(W.bflies.length<6&&dayV>.3&&rnd()<.3)spawnBfly();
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
 case'rustle':nz(.45,2200,.7,.35);break;case'whoosh':nz(.25,1200,.8,.3);break;case'plop':tone(300,.15,'sine',.35);nz(.2,800,1,.4);break;case'thud':tone(120,.1,'sine',.25);break;
 case'step':nz(.05,P.in?700:1500,1.2,.06);break;case'door':nz(.2,500,1,.3);tone(220,.2,'triangle',.15);break;case'place':tone(330,.1,'triangle',.25);tone(660,.2,'sine',.2,null,t+.07);break;
 case'no':tone(200,.18,'square',.07);break;case'cloth':nz(.2,3000,.8,.2);break;case'boom':nz(.9,300,.5,.6,'lowpass');nz(.5,4000,.6,.15);break}}
function voice(p){if(!AU.ctx||!S||!S.sfx)return;tone(p*(.85+rnd()*.35),.07,'triangle',.07)}

// ================= Qualität & Größe =================
function applyQ(){const dpr=window.devicePixelRatio||1;const q=S?S.q:'ultra';R.setPixelRatio(q==='ultra'?Math.min(dpr,3):q==='hoch'?Math.min(dpr,2):Math.min(dpr,1.25));const ms=q==='ultra'?3072:q==='hoch'?2048:1024;sun.shadow.radius=q==='ultra'?3.2:q==='hoch'?2.5:1.5;
 if(sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}onResize()}
let lastW=0,lastH=0,lvhP=null;
// iOS-Fehler: Web-Apps vom Home-Bildschirm bekommen ein zu kurzes Fenster; der Streifen darunter wird mit den Farben des angrenzenden Bildrands gefüllt
const SF={t:0,px:new Uint8Array(4),on:false};
function stripFill(now){if(now-SF.t<300)return;SF.t=now;
 const land=innerWidth>innerHeight,L=Math.max(screen.width,screen.height),Sx=Math.min(screen.width,screen.height),gap=(land?Sx:L)-innerHeight;
 if(!(isApp()&&gap>12)){if(SF.on){document.documentElement.style.background='';SF.on=false}return}
 const gl=R.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,ttl=!$('#title').classList.contains('hide'),cols=[];
 for(let i=0;i<9;i++){const f=(i+.5)/9;let r=0,g=0,b=0;for(const o of[1,4]){gl.readPixels(VIEW.rot?W-1-o:Math.floor(f*W),VIEW.rot?Math.floor(f*H):o,1,1,gl.RGBA,gl.UNSIGNED_BYTE,SF.px);r+=SF.px[0];g+=SF.px[1];b+=SF.px[2]}r/=2;g/=2;b/=2;
  if(ttl){const k=VIEW.rot?.35*Math.max(0,(.6-f)/.6):.35;r+=(255-r)*k;g+=(250-g)*k;b+=(240-b)*k}cols.push(`rgb(${r|0},${g|0},${b|0})`)}
 const de=document.documentElement;de.style.backgroundColor=cols[4];de.style.backgroundImage=`linear-gradient(to right,${cols.join(',')})`;SF.on=true}

function isApp(){return !!(navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches)}
function viewSize(){const vv=window.visualViewport;return [Math.round(innerWidth),Math.round(Math.max(innerHeight,vv?vv.height:0))]}
function onResize(){[lastW,lastH]=viewSize();layoutStage();const {w,h}=VIEW;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1.1?40:w/h>1.7?37:33;cam.updateProjectionMatrix()}
function camK(){const a=cam.aspect;return a<1.1?1.15:a>1.7?1.22:1.08}
addEventListener('resize',onResize);addEventListener('orientationchange',()=>{setTimeout(onResize,150);setTimeout(onResize,600)});if(window.visualViewport)visualViewport.addEventListener('resize',onResize);setInterval(()=>{const [w,h]=viewSize();if(w!==lastW||h!==lastH)onResize()},400);
function orientAngle(){try{if(screen.orientation&&typeof screen.orientation.angle==='number')return screen.orientation.angle}catch(e){}if(typeof window.orientation==='number')return(window.orientation+360)%360;return null}
function orientCheck(){const a=orientAngle(),land=innerWidth>innerHeight;const bad=land&&a===270;$('#rot').classList.toggle('hide',!bad);if(bad){IN.m=0;IN.x=IN.y=0}}
addEventListener('resize',orientCheck);addEventListener('orientationchange',()=>setTimeout(orientCheck,250));try{screen.orientation.addEventListener('change',orientCheck)}catch(e){}
function fsOK(){const d=document,el=d.documentElement;return !!((d.fullscreenEnabled||d.webkitFullscreenEnabled)&&(el.requestFullscreen||el.webkitRequestFullscreen))}
async function goFull(){const el=document.documentElement,d=document;const isFs=d.fullscreenElement||d.webkitFullscreenElement;
 try{if(isFs){await(d.exitFullscreen||d.webkitExitFullscreen).call(d);return}const rq=el.requestFullscreen||el.webkitRequestFullscreen;if(!rq)throw 0;await rq.call(el);try{await screen.orientation.lock('landscape-primary')}catch(e){}}
 catch(e){toastText('Vollbild ist in dieser Ansicht leider nicht möglich. Dreh dein Gerät einfach nach links – das Spiel füllt dann den ganzen Bildschirm.',1)}}

// ================= Start =================
function startIntro(){GM.mode='play';$('#hud').classList.remove('hide');$('#title').classList.add('hide');P.x=0;P.z=6;P.rot=PI;camSnap=1;updHud();updQuest();
 dialog([L0('Nach einer langen Bootsfahrt erreichst du die kleine Insel Lumina.'),L0('Die Luft riecht nach Meer und Blumen. Irgendwo ruft eine kleine Eule: „Hu-huu!“'),L0('Geh zum Platz in der Inselmitte und sprich mit Holm.')])}
function enterGame(){GM.mode='play';$('#hud').classList.remove('hide');$('#title').classList.add('hide');P.x=S.pos[0];P.z=S.pos[1];if(edge(P.x,P.z)<0||col.some(c=>Math.hypot(c.x-P.x,c.z-P.z)<c.r+.3)){P.x=0;P.z=4}camSnap=1;updHud();updQuest();toastText(`Willkommen zurück, ${S.name}!`,1);if(GM.newHair)setTimeout(()=>toastText(`Neu in Almas Salon: ${GM.newHair}`,1),1600)}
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
let INSTALL_EV=window.__mcInstall||null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTALL_EV=e;try{if(S&&$('#tBtns button')&&!$('#title').classList.contains('hide'))titleButtons()}catch(_){}});addEventListener('appinstalled',()=>{INSTALL_EV=null});
async function boot(data){if(started)return;started=true;
 S=(data&&data.v===1)?Object.assign(defState(),data):(loadSave()?Object.assign(defState(),loadSave()):defState());
 if(!Array.isArray(S.hairs))S.hairs=HAIR_FREE.slice();HAIR_FREE.forEach(k=>S.hairs.includes(k)||S.hairs.push(k));S.look=Object.assign({g:'d',eyeC:EYEC[0],beard:'none',acc:'none'},S.look);if(S.pet===undefined)S.pet={type:'dog',c:'#c98a4a',n:'Bello'};if(!HAIR[S.look.hair])S.look.hair='kurz';if(!S.hairs.includes(S.look.hair))S.hairs.push(S.look.hair);if(!Array.isArray(S.hcols))S.hcols=[];if(S.story>=9&&!S.hairs.includes('flecht'))S.hairs.push('flecht');if(!EYES[S.look.eyes])S.look.eyes='rund';
 {const d=new Date(),dk=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;if(S.lastDay!==dk){const first=!S.days;S.days=(S.days|0)+1;S.lastDay=dk;if(!first&&S.built.shop){const nw=Object.keys(HAIR).filter(k=>HAIR[k].day===S.days);if(nw.length)GM.newHair=nw.map(k=>HAIR[k].n).join(' & ')}}}
 try{window.claude&&window.claude.hot&&window.claude.hot.snapshot(()=>{if(S&&P)S.pos=[P.in?POS.house[0]:P.x,P.in?POS.house[1]+2.4:P.z];return S})}catch(e){}
 try{await Promise.race([document.fonts.load('800 40px "Baloo 2"'),new Promise(r=>setTimeout(r,1500))])}catch(e){}
 applyQ();orientCheck();spawnNature();refreshBuildings();refreshPlaced();staticColPlaced();refreshRoom();rebuildPlayer();ensureBoard();for(let i=0;i<6;i++)spawnBfly();respawn();
 P.ch.position.set(S.pos[0],hAt(S.pos[0],S.pos[1]),S.pos[1]);
 let last=performance.now();const loop=now=>{requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);R.render(scene,cam);stripFill(now)};requestAnimationFrame(loop);
 titleButtons();
 // Debug-Zugriff für Tests
 window.__mc={CAMR,refreshPets,shoot,buildChar,V3,openSalon,hairThumb,addHair,S:()=>S,P,W,GM,FISH,FEST,decoPlace,openBoard,pressA,openPhone,openShop,openWardrobe,openQuests,openMap,openInv,decoStart,thumb,give,enterHouse,exitHouse,startFest,talkNPC,STORY};
}
const hot=window.claude&&window.claude.hot;
if(hot&&hot.ready)hot.ready(d=>boot(d&&d.v===1?d:null));else boot(null);
}
