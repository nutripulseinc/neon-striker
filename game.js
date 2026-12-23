import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js';

// ================= BASICS =================
const V3=THREE.Vector3,$=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const wrapA=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI};
const TAU=Math.PI*2,tick=()=>new Promise(r=>setTimeout(r,0));
let store={};try{store=JSON.parse(localStorage.getItem('rrneon')||'{}')}catch(e){}
if(!store.ci17){if(store.model===10)store.model=16;if(store.own)store.own=store.own.filter(m=>m!==10);if(store.cfg&&store.cfg.model===10)store.cfg.model=17;store.ci17=1;store.r16=1;store.r20=1;try{localStorage.setItem('rrneon',JSON.stringify(store))}catch(e){}}
if(!store.r20){if(store.r16&&store.model===16)store.model=20;if(store.cfg&&store.cfg.model===16&&store.r16)store.cfg.model=20}
if(!store.r16){const OP=[0,500,900,1300,1800,2400,3200,4800,6000,7500,5200,5800,6500,7200,8000,15000,25000],OP2=[0,0,600,1000,1500,2100,3000,4700,11000,3800,14000,35000,5700,6800,8000,25000,50000];let ref=0;for(const m of(store.own||[]))if(m<17)ref+=(store.shipP2?OP2:OP2)[m]||0;store.cr=(store.cr||0)+ref;store.refund16=ref;store.own=[0,1];if(store.model===17)store.model=20;else store.model=0;if(store.cfg&&store.cfg.model!=null)store.cfg.model=store.model;store.r16=1;store.r20=1;try{localStorage.setItem('rrneon',JSON.stringify(store))}catch(e){}}
if(!store.r21){if(store.model===20)store.model=21;if(store.cfg&&store.cfg.model===20)store.cfg.model=21;store.r21=1;try{localStorage.setItem('rrneon',JSON.stringify(store))}catch(e){}}
const save=()=>{try{localStorage.setItem('rrneon',JSON.stringify(store))}catch(e){}};
const coarse=matchMedia('(pointer:coarse)').matches;let pauseDrawn=0;if(coarse)document.documentElement.classList.add('coarse');
const CFG_DEF={diff:1,laps:3,rivals:5,battle:3,aspd:1,aim:1,q:4,bloom:2,shadow:coarse?0:1,aLite:coarse?1:0,assist:1,vig:1,ca:1,fps30:0,showFps:0,vMaster:80,vMus:22,vSfx:40,vEng:20,tilt:0,tiltAmp:1,tiltInv:0,sens:100,btn:1,lefty:0,vib:1,cam:1,fov:1,shake:1,map:1,board:1,unit:0,mirror:1,intro:1};
if(store.cfg&&!store.musFix){if(store.cfg.vMus>25)store.cfg.vMus=22;store.musFix=1}
if(store.model===6&&!store.m7)store.model=7;store.m7=1;if(store.model===7&&!store.m10)store.model=10;store.m10=1;if(!store.own)store.own=[0,...(store.model>0&&store.model<7?[store.model]:[])];
/* the chosen ship lives in store.model only: an old copy left in the settings used to win at every launch */
if(store.cfg&&(store.cfg.model!=null||store.cfg.color!=null)){delete store.cfg.model;delete store.cfg.color;save()}
const opt={color:Math.min(store.color??5,16),model:Math.min(store.model??0,21),...CFG_DEF,diff:store.diff??1,q:store.q2??4,...(store.mus===0?{vMus:0}:{}),...(store.snd===0?{vMaster:0}:{}),...(store.cfg||{})};
const COLORS=[['#e8173c','#00e5ff'],['#1d5cff','#ff2bd6'],['#eef2f8','#00e5ff'],['#ffc61a','#ff2bd6'],['#14c47a','#b6ff3c'],['#8b2dff','#00e5ff']];
const AINAMES=['Vortex','Nyx','Kaida','Blitz','Orion'];
const MODELS=[{n:'Shivin Scarab',d:'Carapace de scarabée : lente mais solide, parfaite pour débuter.',spd:0.970,acc:0.960,turn:0.960,arm:1.064,glow:'#ffb43a'},
  {n:'Cobalt Lancer',d:'Chasseur d’escadrille humain : simple et fiable.',spd:0.981,acc:0.971,turn:0.990,arm:0.958,glow:'#3c8cff'},
  {n:'Violet Starblade',d:'Lame effilée : nerveuse au démarrage.',spd:0.993,acc:0.981,turn:0.970,arm:0.889,glow:'#c64dff'},
  {n:'Abyssal Manta',d:'Raie des abysses : glisse fluide en virage.',spd:1.004,acc:0.992,turn:1.000,arm:0.955,glow:'#2be0ff'},
  {n:'Mantis Reaper',d:'Faucheuse organique : rapide en ligne droite.',spd:1.015,acc:1.003,turn:1.000,arm:0.933,glow:'#7dff3a'},
  {n:'Amethyst Wraith',d:'Spectre améthyste : équilibré et vif.',spd:1.027,acc:1.013,turn:1.000,arm:0.941,glow:'#b46bff'},
  {n:'Hornet Stinger',d:'Frelon de combat : accélération mordante.',spd:1.038,acc:1.024,turn:1.030,arm:1.048,glow:'#ff8c1a',rare:1},
  {n:'Roswell Grey Arrow',d:'Technologie de Zeta : glisse silencieuse.',spd:1.049,acc:1.035,turn:1.030,arm:0.976,glow:'#8dffd0',rare:1},
  {n:'Prism-X Shard',d:'Éclat de cristal vivant : vitesse réfractée.',spd:1.061,acc:1.045,turn:1.030,arm:0.963,glow:'#d06bff',rare:1},
  {n:'Cyber-R12 Juggernaut',d:'Forteresse volante R12 : blindage énorme.',spd:1.072,acc:1.056,turn:1.070,arm:1.329,glow:'#2b7dff',rare:1},
  {n:'Runic-V Oracle',d:'Vaisseau runique : énergie Hyper accrue.',spd:1.083,acc:1.067,turn:1.060,arm:1.030,glow:'#2bff8c',rare:1},
  {n:'Corvus Nightwing',d:'Aile de corbeau dorée : précision chirurgicale.',spd:1.095,acc:1.077,turn:1.080,arm:1.017,glow:'#c8a640',rare:1},
  {n:'Crimson-X Striker',d:'Intercepteur écarlate : brutal et rapide.',spd:1.106,acc:1.088,turn:1.080,arm:1.130,glow:'#ff3b4e',rare:1},
  {n:'Phantom Specter',d:'Spectre stellaire : presque insaisissable.',spd:1.117,acc:1.099,turn:1.100,arm:1.001,glow:'#cfe8ff',rare:1,leg:1},
  {n:'WaRTek Shadow 15',d:'La monoplace noire de WaRTek, légende des circuits.',spd:1.129,acc:1.109,turn:1.110,arm:1.083,glow:'#ff2b2b',rare:1,leg:1},
  {n:'Plasma Nova',d:'Pur plasma en fusion : le plus rapide de la grille.',spd:1.140,acc:1.120,turn:1.110,arm:1.070,glow:'#8fd0ff',rare:1,leg:1},
  {n:'DeLoracer',d:'LÉGENDAIRE · Voyageur temporel à portes papillon : 88 miles à l’heure et au-delà.',spd:1.17,acc:1.13,turn:1.10,arm:1.05,glow:'#7fd0ff',rare:1,leg:1},
  {n:'NMS-Exo',d:'LÉGENDAIRE · Exo-guêpe solaire : accélération foudroyante.',spd:1.16,acc:1.17,turn:1.13,arm:1.0,glow:'#ffd21a',rare:1,leg:1},
  {n:'Cybership',d:'LÉGENDAIRE · Châssis cyber expérimental : tout est poussé au maximum.',spd:1.18,acc:1.15,turn:1.14,arm:1.1,glow:'#ff7a1a',rare:1,leg:1},
  {n:'Sub Racer',d:'LÉGENDAIRE · La flèche ultime : le vaisseau le plus rapide du jeu.',spd:1.21,acc:1.16,turn:1.15,arm:1.0,glow:'#ff2b3c',rare:1,leg:1},
  {n:'Rickyracer',d:'LÉGENDAIRE · Soucoupe volante blindée : virages instantanés, tenue de route surnaturelle · 3e emplacement d’arme · hyper-vitesse qui se recharge 60 % plus vite.',spd:1.2,acc:1.15,turn:1.22,arm:1.12,glow:'#7dff5a',rare:1,leg:1}];
const BASEN=21,CI=21,PRICE=[0,0,600,1000,1500,2100,3000,3800,4700,5700,6800,9000,12000,20000,30000,45000,60000,75000,90000,120000,150000];
const ORDER=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],CLS={16:'L',17:'L',18:'L',19:'L',20:'L',0:'C',1:'C',2:'C',3:'C',4:'C',5:'C',6:'B',7:'B',8:'B',9:'B',10:'B',11:'A',12:'A',13:'S',14:'S',15:'S'};
const shipStep=d=>{const L=custom?[...ORDER,CI]:ORDER;let i=L.indexOf(opt.model);if(i<0)i=0;return L[(i+d+L.length)%L.length]};
function legReq(m){const r=legReq0(m),M=MODELS[m];if(!M||m>=16||m<2||DEV())return r;const ck=(a,b)=>`${a?'✓':'✗'} ${b}`,okP=owned(m-1),w=store.wins||0,nw=M.leg?0:([0,0,0,0,0,0,3,5,8,11,14,18,23][m]||0),okW=w>=nw,parts=[ck(okP,'posséder '+MODELS[m-1].n)];if(nw)parts.push(ck(okW,`${Math.min(w,nw)}/${nw} victoires`));if(M.leg)return{ok:r.ok&&okP,t:r.t+' · '+parts[0]};return{ok:okP&&okW,t:'PROGRESSION · '+parts.join(' · ')}}
function legReq0(m){const M=MODELS[m];if(!M||!M.leg)return{ok:true,t:''};if(m===20)return{ok:!!store.rkc||DEV(),t:store.rkc?'✓ code secret trouvé':'✗ CODE SECRET · une lettre est cachée dans chacun des 16 circuits, dans l’ordre'};const all=new Set();for(const v of Object.values(store.pb||{}))for(const k of Object.keys(v||{}))all.add(k);for(const k of Object.keys(store.badges||{}))all.add(k);
  const w=store.wins||0,ck=(a,b)=>`${a?'✓':'✗'} ${b}`,need={13:[25,0],14:[40,8],15:[60,0,1],16:[70,10],17:[85,0,1],18:[100,8,1],19:[120,14,1],20:[140,16,1]}[m]||[0,0];const okW=w>=need[0],okB=all.size>=need[1],okN=!need[2]||(all.has('nightmare')&&all.has('alltracks'));
  const parts=[ck(okW,`${Math.min(w,need[0])}/${need[0]} victoires`)];if(need[1])parts.push(ck(okB,`${need[1]} badges (${Math.min(all.size,need[1])}/${need[1]})`));if(need[2])parts.push(ck(okN,'badges Cauchemar vaincu + Maître des circuits'));
  return{ok:(okW&&okB&&okN)||DEV(),t:parts.join(' · ')}}
const ACC=[null,'#00e5ff','#ff2bd6','#b6ff3c','#ffc61a','#ffffff','#ff2b3c','#ff7a1a','#9b4dff','#2bffb0','#2b5cff','#ff7ad9','rainbow','#f5ff2b','#ff5c5c','#a8f4ff','pulsar'];
const NEON_N=['D’origine','Cyan','Magenta','Lime','Or','Blanc','Rouge alerte','Orange plasma','Violet ultra','Menthe','Bleu électrique','Rose bonbon','Arc-en-ciel','Jaune citron','Corail','Glace','Pulsar'],NEON_P=[150,120,120,120,120,0,120,120,150,150,150,150,800,150,150,180,650];
const PAINTS=[{id:'custom',n:'SUR MESURE',p:800},{id:'base',n:'Blanc céramique',p:0,col:'#ffffff',k:.95,r:.32,m:.05,glow:.22},{id:'std',n:'Sombre d’origine',p:0},{id:'orig',n:'Texture d’origine',p:0,orig:1},{id:'carbon',n:'Carbone mat',p:150,col:'#2a2e38',k:.95,r:.85,m:.15},{id:'red',n:'Rouge laqué',p:250,col:'#ff1f3d',k:.95,r:.2,m:.15},
  {id:'orange',n:'Orange sunset',p:250,col:'#ff7a1a',k:.95,r:.25,m:.15},{id:'ice',n:'Bleu glacier',p:300,col:'#3cc8ff',k:.95,r:.22,m:.15},{id:'cosmic',n:'Violet cosmique',p:300,col:'#8a3cff',k:.95,r:.22,m:.2},
  {id:'toxic',n:'Vert toxique',p:300,col:'#5cff2b',k:.95,r:.3,m:.15},{id:'pink',n:'Rose néon',p:300,col:'#ff5cc8',k:.95,r:.25,m:.15},{id:'navy',n:'Bleu nuit',p:200,col:'#1d3a8a',k:.95,r:.3,m:.25},
  {id:'chrome',n:'Chrome miroir',p:450,col:'#ffffff',k:.95,r:.04,m:1,glow:.35},{id:'gold',n:'Or 24 carats',p:650,col:'#ffc23a',k:.95,r:.12,m:1,glow:.4},{id:'holo',n:'Holographique',p:950,col:'#e8ecff',k:.9,r:.1,m:.6,holo:1},
  {id:'pearl',n:'Perle rose',p:300,col:'#ffd1ec',k:.95,r:.2,m:.25,glow:.1},{id:'sand',n:'Sable du désert',p:200,col:'#d8b47a',k:.95,r:.8,m:.05},{id:'khaki',n:'Kaki militaire',p:200,col:'#5a6b3a',k:.95,r:.85,m:.05},
  {id:'wine',n:'Bordeaux',p:250,col:'#7a1230',k:.95,r:.25,m:.3},{id:'teal',n:'Turquoise',p:300,col:'#19e0c8',k:.95,r:.22,m:.15},{id:'taxi',n:'Jaune taxi',p:250,col:'#ffd21a',k:.95,r:.25,m:.1},
  {id:'graph',n:'Graphite',p:350,col:'#4a505c',k:.95,r:.3,m:.75,glow:.15},{id:'copper',n:'Cuivre',p:550,col:'#d07a45',k:.95,r:.18,m:1,glow:.35},{id:'titan',n:'Titane brossé',p:600,col:'#aab4c4',k:.95,r:.3,m:1,glow:.3},{id:'rgold',n:'Or rose',p:700,col:'#f2a48e',k:.95,r:.14,m:1,glow:.38},
  {id:'sunset',n:'Coucher de soleil',p:500,col:'#ff7a1a',col2:'#ff2bd6',k:.95,r:.22,m:.15},{id:'aurora',n:'Aurore boréale',p:500,col:'#00e5ff',col2:'#9b4dff',k:.95,r:.22,m:.15},{id:'toxin',n:'Toxine',p:500,col:'#5cff2b',col2:'#ffd21a',k:.95,r:.25,m:.15},
  {id:'plasma',n:'Plasma',p:550,col:'#2b5cff',col2:'#ff2bd6',k:.95,r:.2,m:.2},{id:'ember',n:'Braise',p:550,col:'#ff3a1a',col2:'#1a0606',k:.95,r:.3,m:.2},{id:'ocean',n:'Océan profond',p:550,col:'#00c8ff',col2:'#0a1a6a',k:.95,r:.22,m:.2},
  {id:'pulsar',n:'Pulsar (animée)',p:900,col:'#1a2a6a',k:.95,r:.2,m:.3,anim:1},{id:'chame',n:'Caméléon (animée)',p:1100,col:'#ff2bd6',k:.95,r:.18,m:.4,anim:2},{id:'prism',n:'Prisme (animée)',p:1300,col:'#e8ecff',k:.9,r:.08,m:.6,holo:1,anim:3}];
const CP0={h:200,s:90,l:55,f:2,g:0,h2:300};
const UGP=[{id:'hex',n:'Ruche',p:0},{id:'grid',n:'Grille',p:150},{id:'dots',n:'Points',p:150},{id:'rings',n:'Ondes',p:200},{id:'star',n:'Étoiles',p:200},{id:'chev',n:'Chevrons',p:250},{id:'scan',n:'Radar',p:300},{id:'plain',n:'Halo pur',p:100}];
const PATC=[{id:null,n:'Couleur du néon',p:0},{id:'#ffffff',n:'Blanc',p:0},{id:'#0a0c12',n:'Noir',p:0},{id:'#ffc23a',n:'Or',p:150},{id:'#ff1f3d',n:'Rouge',p:100},{id:'#00e5ff',n:'Cyan',p:100},{id:'#ff2bd6',n:'Magenta',p:100},{id:'#5cff2b',n:'Vert',p:100},{id:'#9b4dff',n:'Violet',p:100}];
const PATS=[{id:'none',n:'Aucun',p:0},{id:'race',n:'Bandes course',p:150},{id:'chev',n:'Chevrons',p:200},{id:'check',n:'Damier',p:200},{id:'camo',n:'Camo digital',p:300},{id:'grid',n:'Grille néon',p:350},{id:'tiger',n:'Tigré',p:400},{id:'flame',n:'Flammes',p:500},{id:'bolt',n:'Éclairs',p:600},
  {id:'hex',n:'Hexagones',p:350},{id:'circ',n:'Circuit imprimé',p:450},{id:'scale',n:'Écailles de dragon',p:550},{id:'dots',n:'Pois',p:200},{id:'wave',n:'Vagues',p:300},{id:'lava',n:'Fissures de lave',p:650},{id:'code',n:'Code-barres',p:250},{id:'diag',n:'Diagonales',p:200},{id:'stars',n:'Constellation',p:500},{id:'tron',n:'Lignes Tron',p:450},{id:'split',n:'Bicolore',p:250},{id:'nose',n:'Nez peint',p:200},{id:'center',n:'Bande centrale',p:200},{id:'rings',n:'Anneaux',p:300},{id:'shard',n:'Éclats de verre',p:500},{id:'pixfade',n:'Dégradé pixel',p:400},{id:'claw',n:'Griffures',p:450}];
const FLAMES=[{id:-1,n:'Comme le néon',p:0},{id:'#00e5ff',n:'Cyan',p:0},{id:'#ff2bd6',n:'Magenta',p:100},{id:'#ff7a1a',n:'Feu',p:150},{id:'#ffffff',n:'Blanc plasma',p:150},{id:'#5cff2b',n:'Vert toxique',p:150},{id:'#9b4dff',n:'Violet',p:150},{id:'#ffd02b',n:'Or',p:200},{id:'#2b5cff',n:'Bleu profond',p:200},{id:'#ff2b3c',n:'Rouge',p:150},{id:'#a8f4ff',n:'Glace',p:180},{id:'#2bffb0',n:'Menthe',p:180},{id:'#ff7ad9',n:'Rose',p:180}];
const SLOTS={util:'COLLECTE',nez:'NEZ',aile:'AILERON',flanc:'FLANCS',toit:'TOIT',prop:'PROPULSION',spec:'SPÉCIAL'};
const MODFX={spl:{turn:.04,t:'+4 % de tenue de route'},gt:{turn:.07,spd:.01,t:'+7 % de tenue de route · +1 % de vitesse'},dbl:{turn:.1,arm:.03,t:'+10 % de tenue de route · +3 % de blindage'},fin:{turn:.03,arm:.04,t:'+3 % de tenue · +4 % de blindage'},gun:{t:'Laser à double canon, tir 30 % plus long'},pod:{acc:.07,t:'+7 % d’accélération'},ant:{t:'Radar : tes roquettes simples se guident'},shark:{spd:.025,t:'+2,5 % de vitesse de pointe'},halo:{arm:.12,t:'Bouclier +2 s · +12 % de protection'},blade:{t:'Collisions avec les obstacles 2× moins pénalisantes'},ring:{arm:.1,t:'+10 % de blindage'},drone:{t:'Les drones tirent seuls sur les ennemis proches'},delta:{turn:.12,spd:.012,t:'+12 % de tenue · +1 % de vitesse'},cell:{arm:.06,acc:.03,t:'+6 % de blindage · +3 % d’accélération'},radar:{acc:.02,t:'Radar rotatif : roquettes guidées · +2 % d’accélération'},phase:{t:'Champ de phase : 1,2 s d’invulnérabilité après chaque impact'},ram:{arm:.08,t:'+8 % de blindage, obstacles moins pénalisants'},scoop:{spd:.02,acc:.04,t:'+2 % de vitesse · +4 % d’accélération'},lance:{spd:.035,t:'+3,5 % de vitesse de pointe'},twin:{acc:.06,t:'+6 % d’accélération'},nitro:{t:'Turbo 40 % plus long'},warp:{spd:.04,acc:.05,t:'+4 % de vitesse · +5 % d’accélération'},prism:{arm:.05,turn:.05,t:'+5 % de blindage · +5 % de tenue'},mag1:{t:'Aimant ionique : attire les vectors 2× plus loin'},mag2:{t:'Aimant quantique : attire les vectors 3,5× plus loin'},vx2:{t:'Convertisseur : chaque vector compte double'}};
const hasMod=(c,id)=>c===player&&solo()&&Object.values(store.mods||{}).includes(id);
const MODS=[{id:'spl',s:'aile',n:'Aileron sport',p:250},{id:'gt',s:'aile',n:'Aileron GT',p:450},{id:'dbl',s:'aile',n:'Double aileron',p:650},{id:'fin',s:'flanc',n:'Ailettes',p:250},{id:'gun',s:'flanc',n:'Canons jumeaux',p:500},{id:'pod',s:'flanc',n:'Nacelles',p:600},{id:'ant',s:'toit',n:'Antennes',p:200},{id:'shark',s:'toit',n:'Dorsale requin',p:350},{id:'halo',s:'toit',n:'Halo holographique',p:700},{id:'blade',s:'spec',n:'Lame avant',p:450},{id:'ring',s:'spec',n:'Anneau orbital',p:900},{id:'drone',s:'spec',n:'Drones d’escorte',p:1200},{id:'delta',s:'aile',n:'Aile delta',p:850},{id:'cell',s:'flanc',n:'Cellules d’énergie',p:700},{id:'radar',s:'toit',n:'Radar rotatif',p:800},{id:'phase',s:'spec',n:'Champ de phase',p:1400},{id:'ram',s:'nez',n:'Éperon blindé',p:400},{id:'scoop',s:'nez',n:'Prise d’air ionique',p:650},{id:'lance',s:'nez',n:'Lance plasma',p:1100},{id:'twin',s:'prop',n:'Boosters jumeaux',p:500},{id:'nitro',s:'prop',n:'Injecteur nitro',p:750},{id:'warp',s:'prop',n:'Moteur à distorsion',p:1600},{id:'prism',s:'toit',n:'Crête prismatique',p:950},{id:'mag1',s:'util',n:'Aimant ionique',p:450},{id:'mag2',s:'util',n:'Aimant quantique',p:1100},{id:'vx2',s:'util',n:'Convertisseur ×2',p:1400}];
const accHex=i=>ACC[i]==='rainbow'?'#ff2bd6':ACC[i]==='pulsar'?'#00e5ff':ACC[i];const neonAnim=i=>ACC[i]==='rainbow'?'rb':ACC[i]==='pulsar'?'pulse':'';
const DIFF=[{k:.99,h:'Pilotes prudents, pour découvrir le circuit.'},{k:1.08,h:'Un peu plus rapides que toi. Ils te visent dès que tu es en ligne.'},{k:1.13,h:'Nettement plus rapides : turbos, recharges et tirs précis obligatoires.'},{k:1.2,h:'Cauchemar : les rivaux s’alignent sur ton vaisseau, boostent sans arrêt et ne lâchent rien.'}];
let LAPS=3,BATTLE_T=180;const BASE=92,HW=12,SPDK=2.4,RW=4.4,TMAX=1.38,LATMAX=HW+RW*TMAX,XMAX=HW+RW*Math.sin(TMAX),YMAX=RW*(1-Math.cos(TMAX));

// ================= RENDERER =================
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(66,innerWidth/innerHeight,.4,9000);
let composer=null,bloomPass=null,gradePass=null;
const Grade={uniforms:{tDiffuse:{value:null},time:{value:0},ca:{value:0},vig:{value:.55}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform float time,ca,vig;varying vec2 vUv;
  void main(){vec2 d=vUv-.5;float r=length(d);vec2 o=d*ca*r*.032;vec3 c;c.r=texture2D(tDiffuse,vUv+o).r;c.g=texture2D(tDiffuse,vUv).g;c.b=texture2D(tDiffuse,vUv-o).b;
  c=(c-.5)*1.05+.5;c*=1.-vig*smoothstep(.38,1.,r);gl_FragColor=vec4(c,1.);}`};
const Sanitize={uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);if(any(isnan(c))||any(isinf(c)))c=vec4(0.,0.,0.,1.);gl_FragColor=min(c,vec4(40.));}'};
function setupPost(){if(composer){composer.renderTarget1.dispose();composer.renderTarget2.dispose();composer=null}bloomPass=null;
  const sz=renderer.getDrawingBufferSize(new THREE.Vector2());
  composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(sz.x,sz.y,{type:THREE.HalfFloatType,samples:opt.q===4?(coarse?0:4):opt.q>=2?4:0}));
  composer.addPass(new RenderPass(scene,camera));composer.addPass(new ShaderPass(Sanitize));
  bloomPass=new UnrealBloomPass(new THREE.Vector2(innerWidth*BS(),innerHeight*BS()),[0,.16,.3,.5][opt.bloom],.28,1.3);bloomPass.enabled=opt.bloom>0;composer.addPass(bloomPass);
  composer.addPass(new OutputPass());gradePass=new ShaderPass(Grade);gradePass.uniforms.vig.value=opt.vig?.55:0;composer.addPass(gradePass);
  if(opt.q===1){smaa=new SMAAPass(sz.x,sz.y);composer.addPass(smaa)}else smaa=null}
const GPUN=(()=>{try{const gl=renderer.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');return String(x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER))}catch(e){return''}})();
const WEAKGPU=coarse&&/Mali-(T\d|G3\d|G5[0-2]\b)|PowerVR|Adreno \(TM\) [1-4]\d\d\b|Adreno \(TM\) 50\d\b|Vivante|VideoCore/i.test(GPUN);
if(!store.tr2){if(store.recs){delete store.recs.city;delete store.recs.aurore}store.tr2=1;try{localStorage.setItem('rrneon',JSON.stringify(store))}catch(e){}}
if(!store.al3){delete store.autoLite;store.al2=store.al3=1;try{localStorage.setItem('rrneon',JSON.stringify(store))}catch(e){}}const AUTO={lite:false,slow:0};let LITE=false;const calcLite=()=>{LITE=opt.q===0||(opt.q===4&&AUTO.lite);try{scene.environment=LITE?null:envTex}catch(e){}document.body.classList.toggle('lite',LITE)};
let smaa=null,dynPR=1.5,frameAcc=0,frameN=0,lowN=0,highN=0,prCeil=9;const BS=()=>[.3,.5,.6,.75,coarse?.45:.6][opt.q];
const maxPR=()=>[.6,1.3,1.75,3,Math.min(devicePixelRatio,coarse?1.85:2.25)][opt.q];
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(composer){composer.setSize(innerWidth,innerHeight);bloomPass.resolution.set(innerWidth*BS(),innerHeight*BS())}}
addEventListener('resize',resize);
function applyQuality(){AUTO.lite=store.autoLite===1||(WEAKGPU&&store.autoLite!==0);AUTO.slow=0;calcLite();prCeil=9;dynPR=opt.q===4?Math.min(maxPR(),AUTO.lite?.75:1.75):Math.min(devicePixelRatio,maxPR());renderer.setPixelRatio(dynPR);const s=opt.q>=2?2048:1024;moon.shadow.mapSize.set(s,s);if(moon.shadow.map){moon.shadow.map.dispose();moon.shadow.map=null}
  moon.castShadow=opt.q>0&&!LITE&&!!opt.shadow;try{liteMats(WG)}catch(e){}resize();setupPost();resize()}

// ================= LOADING =================
let ldB=0,ldLabel='Chargement';
const showLd=()=>{const p=Math.round(ldB*100);$('ldBar').style.width=p+'%';$('ldPct').textContent=p+' %';$('ldTxt').textContent=ldLabel};
async function step(label,frac,fn){ldLabel=label;ldB=frac;showLd();await tick();fn();await tick()}

// ================= HELPERS =================
function ctex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
// normal map computed from a greyscale height canvas (tiles both ways)
function normalTex(w,h,draw,k){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});draw(g,w,h);const a=g.getImageData(0,0,w,h),d=a.data,H=new Uint8Array(w*h);for(let i=0;i<H.length;i++)H[i]=d[i*4];
  for(let y=0;y<h;y++){const yu=((y+h-1)%h)*w,yd=((y+1)%h)*w,y0=y*w;for(let x=0;x<w;x++){const l=x?x-1:w-1,r=x<w-1?x+1:0,nx=(H[y0+l]-H[y0+r])*k,ny=(H[yd+x]-H[yu+x])*k,q=1/Math.sqrt(nx*nx+ny*ny+1),o=(y0+x)*4;d[o]=(nx*q*.5+.5)*255;d[o+1]=(ny*q*.5+.5)*255;d[o+2]=(q*.5+.5)*255;d[o+3]=255}}
  g.putImageData(a,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
// irregular sci-fi plating: list of [x,y,w,h,shade 0..1] filling w x h
function plates(w,h,cx,cy,sd){let q=sd;const rn=()=>(q=(q*16807)%2147483647)/2147483647,o=[];const sp=(x,y,a,b,n)=>{if(n>0&&(a>cx||b>cy)&&rn()<.93){const k=.35+Math.round(rn()*3)*.1;if(a/cx>b/cy){const m=Math.round(a*k);sp(x,y,m,b,n-1);sp(x+m,y,a-m,b,n-1)}else{const m=Math.round(b*k);sp(x,y,a,m,n-1);sp(x,y+m,a,b-m,n-1)}}else o.push([x,y,a,b,rn(),rn()])};sp(0,0,w,h,7);return o}
function plateH(g,L,w,h){g.fillStyle='#808080';g.fillRect(0,0,w,h);for(const[x,y,a,b,u,v]of L){const e=100+u*56|0;g.fillStyle='#3c3c3c';g.fillRect(x,y,a,b);g.fillStyle=`rgb(${e},${e},${e})`;g.fillRect(x+1,y+1,a-1,b-1);
    if(v>.72&&a>26&&b>26&&a<66&&b<96){g.fillStyle='#3a3a3a';for(let k=y+8;k<y+b-8;k+=6)g.fillRect(x+8,k,a-16,2.5)}
    else if(v<.4&&a>20&&b>20){g.fillStyle='#e8e8e8';for(const[i,j]of[[6,6],[a-6,6],[6,b-6],[a-6,b-6]]){g.beginPath();g.arc(x+i,y+j,1.7,0,TAU);g.fill()}}}}
function hash(x,z){const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)}
const hdr=(c,k)=>new THREE.Color(c).multiplyScalar(k);
const puff=ctex(64,64,g=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)});

// ================= SKY & ENV =================
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uTime:{value:0},uNeb:{value:.75},uBelow:{value:0},uStarK:{value:1},uB0:{value:new THREE.Color()},uB1:{value:new THREE.Color()},uHz:{value:new THREE.Color()},uHz2:{value:new THREE.Color()},uN1:{value:new THREE.Color()},uN2:{value:new THREE.Color()},uN3:{value:new THREE.Color()},uSC1:{value:new THREE.Color()},uSC2:{value:new THREE.Color()},uSun:{value:new THREE.Vector4()}},
  vertexShader:'varying vec3 vD;void main(){vD=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`uniform float uTime,uNeb,uBelow,uStarK;uniform vec3 uB0,uB1,uHz,uHz2,uN1,uN2,uN3,uSC1,uSC2;uniform vec4 uSun;varying vec3 vD;
  float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
  vec3 stars(vec3 d,float sc,float th){vec3 p=d*sc,c=floor(p);float h=h13(c);if(h<th)return vec3(0.);vec3 o=vec3(h13(c+11.1),h13(c+23.7),h13(c+37.3))*.6+.2;float r=length(fract(p)-o),b=(h-th)/(1.-th),fw=fwidth(r)*1.2;
    float sz=.035+.09*b*b,s=1.-smoothstep(sz*.3,sz+fw,r);float tw=.7+.3*sin(uTime*(1.5+h*5.)+h*80.);vec3 col=mix(vec3(.72,.82,1.),vec3(1.,.86,.96),h13(c+5.));return col*s*tw*(.45+b*b*b*5.);}
  void main(){vec3 d=normalize(vD);float y=d.y;float yy=mix(y,abs(y),uBelow);
    vec3 base=mix(uB0,uB1,smoothstep(0.,.6,yy));
    base+=(uHz*exp(-max(y,0.)*7.)+uHz2*exp(-abs(y)*38.))*(1.-uBelow);
    vec3 bn=normalize(vec3(.35,.62,-.7));float band=exp(-pow(dot(d,bn)*3.,2.));
    float n=fbm(d*2.6+vec3(0.,0.,uTime*.002)),n2=fbm(d*6.+7.),n4=fbm(d*1.6+3.);
    vec3 neb=mix(uN1,uN2,smoothstep(.35,.72,n2));neb=mix(neb,uN3,smoothstep(.45,.75,n4));float vis=mix(smoothstep(-.06,.25,y),1.,uBelow);
    float dens=pow(smoothstep(.36,.8,n),1.5)*(.42+band*1.35);float fil=pow(1.-abs(n2*2.-1.),7.)*smoothstep(.38,.62,n);vec3 sky=base+neb*(dens*1.25+fil*.16)*uNeb*vis;
    sky*=1.-smoothstep(.5,.78,n2)*band*.55;sky+=vec3(.9,.75,1.)*band*smoothstep(.45,.8,n)*.16*uNeb*vis;
    vec3 st=stars(d,120.,.972)+stars(d,300.,.978)*.55;st*=mix(smoothstep(-.02,.18,y),1.,uBelow)*(1.+band*1.8)*uStarK;
    if(uSun.w>0.){vec3 sd=normalize(uSun.xyz);float a=acos(clamp(dot(d,sd),-1.,1.)),R=uSun.w,v=(d.y-sd.y)/R,disc=1.-smoothstep(R*.985,R,a),sv=-v;
      float cut=sv>0.?step(fract(sv*6.5+.15),clamp(sv*.6,0.,.65)):0.;vec3 sc=mix(uSC2,uSC1,smoothstep(-.9,.9,v));
      sky=mix(sky,sc*1.15,disc*(1.-cut));sky+=uSC2*exp(-a/R*1.4)*.3+uSC1*exp(-a/R*3.5)*.12;st*=1.-disc;}
    gl_FragColor=vec4(sky+st,1.);}`});
const skyMesh=new THREE.Mesh(new THREE.SphereGeometry(6000,48,24),skyMat);skyMesh.frustumCulled=false;scene.add(skyMesh);

scene.fog=new THREE.FogExp2(0x1d0b34,.0012);
const moon=new THREE.DirectionalLight(0xa8b8ff,1.6);const moonDir=new V3(-.5,.8,.35).normalize();
Object.assign(moon.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:5,far:300});moon.shadow.bias=-.0005;moon.shadow.normalBias=.04;
const hemi=new THREE.HemisphereLight(0x4a62ff,0xff2bd6,.45);scene.add(moon,moon.target,hemi);
const boomL=new THREE.PointLight(0xff4ad8,0,110,1.6);scene.add(boomL);
let planetAtm=null;
const PLC={matrix:[4,60,60,230,40,130],runic:[60,215,90,220,40,120],corvus:[90,255,60,200,20,96],spectral:[120,235,140,240,190,255]},PLG={matrix:['.2,1.,.55',0x2bff88],runic:['.6,1.,.4',0x9aff5a],corvus:['1.,.72,.3',0xffb03a],spectral:['.7,.85,1.',0xa8ccff]};
function buildSky(){if(TR&&TR.theme==='nebula'&&CU())return;
  const pt=ctex(1024,512,(c,w,h)=>{for(let y=0;y<h;y++){const t=y/h,b=Math.sin(t*38+Math.sin(t*9)*2.2)*.5+.5,b2=Math.sin(t*120)*.5+.5;const pl=PLC[TR.theme]||[70,210,30,90,140,255];c.fillStyle=`rgb(${lerp(pl[0],pl[1],b)*(.85+.15*b2)|0},${lerp(pl[2],pl[3],b)*(.85+.15*b2)|0},${lerp(pl[4],pl[5],b)|0})`;c.fillRect(0,y,w,1)}
    for(let k=0;k<900;k++){const x=Math.random()*w,y=Math.random()*h,l=rnd(40,260);c.fillStyle=`rgba(${Math.random()<.5?'255,180,240':'90,40,180'},${rnd(.05,.2)})`;c.fillRect(x,y,l,rnd(1,3))}
    const gr=c.createRadialGradient(w*.62,h*.58,4,w*.62,h*.58,46);gr.addColorStop(0,'rgba(255,230,255,.7)');gr.addColorStop(1,'rgba(255,120,220,0)');c.fillStyle=gr;c.beginPath();c.ellipse(w*.62,h*.58,70,34,0,0,TAU);c.fill()});
  const pPos=new V3(-2600,1350,-3400);
  const planet=new THREE.Mesh(new THREE.SphereGeometry(560,96,64),new THREE.MeshStandardMaterial({map:pt,emissiveMap:pt,emissive:0xffffff,emissiveIntensity:.35,roughness:.8,fog:false}));planet.position.copy(pPos);planet.rotation.set(.3,0,.35);WG.add(planet);
  planetAtm=new THREE.Mesh(new THREE.SphereGeometry(600,96,64),new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.BackSide,
    vertexShader:'varying vec3 vN,vV;void main(){vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'varying vec3 vN,vV;void main(){float f=pow(1.-abs(dot(vN,vV)),2.5);gl_FragColor=vec4(vec3('+(PLG[TR.theme]?PLG[TR.theme][0]:'1.,.4,.95')+')*f*2.2,1.);}'}));planetAtm.position.copy(pPos);WG.add(planetAtm);
  const rt=ctex(1024,8,(c,w,h)=>{for(let x=0;x<w;x++){const t=x/w,a=(Math.sin(t*60)*.5+.5)*.6+.2;const g3=PLG[TR.theme];c.fillStyle=g3?`rgba(${new THREE.Color(g3[1]).multiplyScalar(255).toArray().map(v=>Math.min(255,60+v+Math.random()*40)|0).join(',')},${a*(t>.08&&t<.97?1:0)})`:`rgba(${220+Math.random()*35|0},${150+Math.random()*60|0},255,${a*(t>.08&&t<.97?1:0)})`;c.fillRect(x,0,1,h)}});
  const rg=new THREE.RingGeometry(720,1150,192,1),rp=rg.attributes.position,ruv=rg.attributes.uv;for(let i=0;i<rp.count;i++){const r=Math.hypot(rp.getX(i),rp.getY(i));ruv.setXY(i,(r-720)/430,.5)}
  const ring=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({map:rt,color:hdr(0xffffff,1.2),transparent:true,side:THREE.DoubleSide,fog:false,depthWrite:false}));ring.position.copy(pPos);ring.rotation.set(1.25,.25,.35);WG.add(ring);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,color:hdr(PLG[TR.theme]?PLG[TR.theme][1]:0xff4fd8,.5),transparent:true,blending:THREE.AdditiveBlending,fog:false,depthWrite:false}));glow.position.copy(pPos);glow.scale.setScalar(2400);WG.add(glow)}

// ================= TRACK =================
const TRACKS=[
 {id:'hive',host:0,name:'RUCHE DORÉE',sub:'Monde insecte',theme:'hive',ob:[.3,.7],tun:[[.52,.6]],cp:[[0,30,0],[260,30,20],[420,36,-60],[460,44,-200],[380,50,-330],[220,46,-380],[60,40,-330],[-60,34,-220],[-200,30,-260],[-340,36,-200],[-380,40,-60],[-300,34,60],[-150,30,60]]},
 {id:'city',host:1,name:'NÉO-LÉMAN',sub:'Mégapole néon',theme:'city',tun:[[.30,.39]],cp:[[0,40,0],[300,40,0],[430,44,100],[390,52,240],[230,60,300],[70,48,240],[-30,36,320],[-190,44,410],[-360,60,350],[-430,66,190],{"loop":[-390,50,40],"side":-1},[-260,40,-70],[-120,38,-50]]},
 {id:'aurore',host:2,name:'BOULEVARD AURORE',sub:'Coucher de soleil',theme:'sunset',ob:[.12,.3,.5,.68,.86],tun:[[.18,.25],[.58,.65]],cp:[[0,30,0],[300,30,0],[500,34,80],[560,44,260],[420,56,380],[200,60,360],[60,50,460],[-140,42,520],[-320,50,420],[-300,58,240],[-460,64,140],{"loop":[-480,48,-40],"side":1},[-340,36,-160],[-160,30,-120],[-60,30,-40]]},
 {id:'ocean',host:3,name:'BAIE DE CRISTAL',sub:'Océan néon',theme:'ocean',tun:[[.36,.46]],cp:[[0,22,0],[260,22,0],[420,26,-60],[470,30,-220],[380,38,-340],[220,44,-320],[60,46,-200],[-100,44,-80],[-260,38,20],{"loop":[-330,34,18],"side":1},[-460,30,-30],[-480,24,-140],[-400,20,-300],[-240,18,-330],[-120,18,-220],[-150,20,-110],[-120,22,-30],[-50,22,0]]},
 {id:'jungle',host:4,name:'JUNGLE TOXIQUE',sub:'Planète prédatrice',theme:'jungle',ob:[.22,.48,.8],tun:[[.34,.42]],cp:[[0,40,0],[240,44,-30],[380,60,-150],[360,72,-320],[220,64,-420],[40,52,-400],[-80,46,-300],[-40,40,-180],[-160,46,-120],[-320,60,-180],[-440,70,-60],{"loop":[-380,50,80],"side":1},[-200,42,90]]},
 {id:'amethyst',host:5,name:'CAVERNE AMÉTHYSTE',sub:'Cristaux vivants',theme:'amethyst',ob:[.16,.4,.66,.86],tun:[[.24,.32]],cp:[[0,50,0],[300,50,0],[460,60,-100],[440,80,-280],[300,96,-360],[140,88,-300],[60,70,-180],{"loop":[-80,60,-160],"side":-1},[-260,64,-220],[-420,80,-120],[-420,70,40],[-260,56,90],[-100,50,60]]},
 {id:'desert',host:6,name:'DUNES SYNTHWAVE',sub:'Désert néon',theme:'desert',tun:[[.25,.33]],cp:[[0,8,0],[300,8,0],[440,12,60],[450,16,200],[320,20,250],[220,14,170],[110,10,240],[20,12,360],[-150,20,390],[-300,26,350],[-330,22,220],[-450,14,-10],{"loop":[-470,16,-170],"side":1},[-420,24,-360],[-240,22,-350],[-160,14,-200],[-160,10,-80]]},
 {id:'space',host:7,name:'ANNEAU ORBITAL',sub:'Espace profond',theme:'space',tun:[[.66,.75]],cp:[[0,60,0],[300,60,0],{"loop":[440,60,0],"side":1},[620,90,-20],[660,140,-220],[540,180,-380],[320,200,-430],[120,170,-360],[-60,130,-260],[-200,100,-300],{"loop":[-330,92,-330],"side":-1},[-540,120,-260],[-580,150,-80],[-470,120,80],[-300,90,120],[-140,70,80]]},
 {id:'glace',host:8,name:'FJORD GLACIAL',sub:'Banquise boréale',tw:[[.74,.86,1]],theme:'ice',ob:[.2,.36,.62,.8],tun:[[.44,.56]],cp:[[0,20,0],[280,20,0],{"loop":[400,20,0],"side":1},[560,24,-60],[620,34,-220],[540,48,-380],[360,60,-440],[180,62,-360],[60,60,-220],[-40,50,-60],[-120,40,100],{"loop":[-260,30,220],"side":1},[-420,24,200],[-500,22,60],[-460,22,-120],[-340,24,-240],[-180,20,-220],[-150,20,-90],[-100,20,-10]]},
 {id:'matrix',host:9,name:'GRILLE MATRICE',sub:'Barrières mobiles',tw:[[.25,.4,1]],theme:'matrix',mv:1,mvs:1.5,ai:1.03,ob:[.1,.26,.38,.6,.7,.92],tun:[[.14,.21],[.45,.52],[.78,.85]],cp:[[0,40,0],[300,40,0],[460,40,-80],[480,50,-240],[380,60,-340],[200,60,-300],[120,50,-180],[0,44,-140],[-120,50,-220],[-260,60,-300],[-420,56,-240],[-460,46,-80],[-380,40,40],[-220,40,60],[-100,40,30]]},
 {id:'runic',host:10,name:'SANCTUAIRE RUNIQUE',sub:'Monolithes tribaux',theme:'runic',ai:1.03,ob:[.12,.3,.5,.62,.84,.94],tun:[[.7,.77]],tw:[[.4,.51,1]],cp:[[0,80,0],[320,80,0],{"loop":[460,80,0],"side":1},{"loop":[620,92,40],"side":-1},[780,110,-40],[840,140,-240],[720,170,-420],[480,180,-500],[260,160,-460],[100,140,-520],[-120,120,-560],[-340,130,-480],[-500,150,-320],[-540,140,-120],[-420,110,40],[-260,90,80],[-120,84,40]]},
 {id:'corvus',host:11,name:'CITADELLE CORVUS',sub:'Flèches gothiques',theme:'corvus',ai:1.04,mvs:1.2,ob:[.1,.26,.44,.58,.76,.9],tun:[[.82,.88]],tw:[[.675,.79,1]],cp:[[0,60,0],[300,60,0],[480,70,-80],{"helix":[560,70,-260],"r":95,"turns":1,"rise":80,"side":1},[540,160,-460],[300,170,-540],[80,150,-480],{"loop":[-60,130,-420],"side":1},[-240,120,-440],[-420,130,-320],[-500,110,-120],[-400,80,40],[-200,64,60]]},
 {id:'magma',host:12,name:'CANYON MAGMA',sub:'Volcan · difficile',tw:[[.71,.84,1]],theme:'magma',ai:1.05,mvs:1.3,ob:[.08,.18,.3,.42,.54,.66,.78,.9],tun:[[.6,.67]],cp:[[0,10,0],[240,10,0],[360,14,60],[380,18,180],[300,22,260],[180,18,230],[120,14,140],[20,12,180],[-40,16,300],[-180,24,340],[-300,20,260],[-280,16,140],[-380,12,40],[-420,14,-100],[-320,18,-200],[-160,14,-180],[-100,10,-80]]},
 {id:'spectral',host:13,name:'NÉANT SPECTRAL',sub:'Monde fantôme',theme:'spectral',ai:1.06,mvs:1.25,laps:2,ob:[.08,.2,.34,.46,.58,.7,.82,.94],tun:[[.62,.68]],tw:[[.15,.3,2]],cp:[[0,100,0],[340,100,0],[560,110,-60],[700,140,-220],[700,170,-420],[560,190,-560],{"loop":[360,190,-600],"side":-1},[160,180,-580],[-60,170,-620],[-300,160,-560],{"helix":[-470,150,-380],"r":90,"turns":1.25,"rise":-70,"side":-1},[-580,90,-100],[-520,100,80],[-320,100,140],[-140,100,80]]},
 {id:'nebula',host:14,name:'NÉBULEUSE ÉCARLATE',sub:'Espace rouge',tw:[[.555,.68,1]],theme:'nebula',ob:[.24,.4,.62,.92],tun:[[.3,.36],[.7,.76]],cp:[[0,80,0],[260,80,0],{"loop":[400,80,0],"side":-1},[580,110,20],[680,160,-120],[620,210,-300],[440,240,-380],[240,220,-320],{"loop":[120,200,-280],"side":1},[-80,170,-300],[-260,130,-380],[-440,110,-300],[-520,100,-120],[-440,90,40],{"loop":[-300,85,80],"side":-1},[-140,80,40]]},
 {id:'hyper',host:15,name:'HYPERBOUCLE',sub:'Le grand final',tw:[[.285,.39,1],[.6,.75,2]],theme:'hyper',laps:2,ai:1.08,mvs:1.2,ob:[.1,.24,.36,.46,.64,.74,.82,.95],tun:[[.2,.26],[.52,.58],[.86,.91]],cp:[[0,100,0],[320,100,0],{"loop":[460,100,0],"side":1},[640,120,60],[780,160,-60],[800,200,-260],[680,240,-420],[480,260,-480],[300,240,-420],{"loop":[180,220,-380],"side":-1},[0,190,-420],[-180,160,-520],[-380,140,-500],[-520,150,-360],[-560,170,-180],[-480,150,-20],[-620,130,120],[-520,110,280],{"loop":[-360,100,300],"side":1},[-200,100,220],[-120,100,80]]},
 {id:'arena',name:'SPHÈRE PRISMA',sub:'Dernier survivant',theme:'arena',arena:true,sphere:true,R:120,ax:160,az:160}];
let PRIS=false,RNG=false,SPH=false,SR=88,TR=TRACKS[0],ARENA=false,L=1,SP=1,TH=null,loadedId=null;const N=1800,P=[],T=[],Rb=[],Ub=[],YAW=[],ARC=1000;
function rectLoop(h){const out=[],k=12;for(const[ax,az,bx,bz]of[[-h,-h,h,-h],[h,-h,h,h],[h,h,-h,h],[-h,h,-h,-h]])for(let i=0;i<k;i++){const t=i/k;out.push([lerp(ax,bx,t),0,lerp(az,bz,t)])}return out}
function expandCP(cp){const out=[];for(const e of cp){if(Array.isArray(e)){out.push(e);continue}
  if(e.helix){const C=e.helix,pv=out[out.length-1],a0=Math.atan2(pv[2]-C[2],pv[0]-C[0]),r=e.r||80,tn=e.turns||1,rise=e.rise||60,sd=e.side||1,n=Math.ceil(14*tn);for(let k=1;k<=n;k++){const a=a0+sd*tn*TAU*k/n;out.push([C[0]+Math.cos(a)*r,C[1]+rise*k/n,C[2]+Math.sin(a)*r])}continue}
  const E=new V3(...e.loop),prev=new V3(...out[out.length-1]),D=E.clone().sub(prev);D.y=0;D.normalize();const up=new V3(0,1,0),S=new V3().crossVectors(D,up).normalize().multiplyScalar(e.side||1),r=e.r||34,w=e.w||32;
  out.push(E.clone().addScaledVector(D,-40).toArray());for(let k=0;k<=16;k++){const th=k/16*TAU,f=(1-Math.cos(th/2))/2;out.push(E.clone().addScaledVector(D,r*Math.sin(th)).addScaledVector(up,r*(1-Math.cos(th))).addScaledVector(S,w*f).toArray())}
  out.push(E.clone().addScaledVector(S,w).addScaledVector(D,40).toArray())}return out}
const ROWS=[];
function setTrack(def){TR=def;ARENA=false;SPH=!!def.sphere;SR=def.R||88;const cp=def.arena?Array.from({length:48},(_,i)=>{const a=i/48*TAU;return[Math.cos(a)*def.ax,0,Math.sin(a)*def.az]}):expandCP(def.cp);const curve=new THREE.CatmullRomCurve3(cp.map(p=>new V3(...p)),true,'centripetal');
  P.length=T.length=Rb.length=Ub.length=YAW.length=0;
  /* the road is computed on a grid twice as fine as the physics one, and every quantity is smoothed, so that no edge shows on the outer rims */
  const F=N*2,fi=i=>((i%F)+F)%F,arr=def.arena;curve.arcLengthDivisions=arr?400:9000;curve.updateArcLengths();
  const ker=m=>{const R=Math.max(1,Math.ceil(m*3)),k=[];let t=0;for(let j=-R;j<=R;j++){const v=Math.exp(-j*j/(2*m*m));k.push(v);t+=v}return[R,k.map(v=>v/t)]};
  const blur=(A,m,tot=0)=>{const[R,k]=ker(m);return A.map((_,i)=>{let v=0;for(let j=-R;j<=R;j++){const q=i+j;v+=k[j+R]*(A[fi(q)]+tot*Math.floor(q/F))}return v})};
  let D=curve.getSpacedPoints(F).slice(0,F);L=curve.getLength();
  const respace=()=>{const cl=[0];for(let i=0;i<F;i++)cl.push(cl[i]+D[i].distanceTo(D[fi(i+1)]));const tot=cl[F],O=[];let j=0;for(let i=0;i<F;i++){const t=tot*i/F;while(cl[j+1]<t)j++;O.push(D[j].clone().lerp(D[fi(j+1)],(t-cl[j])/Math.max(1e-9,cl[j+1]-cl[j])))}D=O;L=tot};
  if(!arr){const sf=L/F,B=m=>{const X=blur(D.map(p=>p.x),m),Y=blur(D.map(p=>p.y),m),Z=blur(D.map(p=>p.z),m);return X.map((x,i)=>new V3(x,Y[i],Z[i]))};D=B(7/sf);respace();
    /* bends tighter than the road is wide get rounded more, with a soft mask */
    for(let it=0;it<10;it++){const w=new Array(F).fill(0);let any=false;const h=Math.round(5/sf);for(let i=0;i<F;i++){const a=D[fi(i-h)],b=D[i],c=D[fi(i+h)],v1=new V3().subVectors(b,a),v2=new V3().subVectors(c,b),k=v1.angleTo(v2)/(h*L/F);if(k>1/31){w[i]=1;any=true}}if(!any)break;
      const wd=Math.round(26/sf),W=w.map((_,i)=>{for(let j=-wd;j<=wd;j++)if(w[fi(i+j)])return 1;return 0}),M=blur(W,10/sf),S=B(9/sf);D=D.map((p,i)=>p.clone().lerp(S[i],Math.min(1,M[i])));respace()}}
  SP=L/N;const SF=L/F;for(let i=0;i<N;i++)P.push(D[i*2]);
  const TF=[];for(let i=0;i<F;i++)TF.push(new V3().subVectors(D[fi(i+1)],D[fi(i-1)]).normalize());for(let i=0;i<N;i++)T.push(TF[i*2]);
  // rotation-minimising frame (handles loops), re-aligned to world-up wherever the road is not steep
  const UPV=new V3(0,1,0),RM=[];let r=new V3().crossVectors(TF[0],UPV).normalize();RM.push(r.clone());
  const step=(i,j,r)=>{const v1=new V3().subVectors(D[j],D[i]),c1=v1.dot(v1);if(c1<1e-9)return r.clone();const rL=r.clone().addScaledVector(v1,-2/c1*v1.dot(r)),tL=TF[i].clone().addScaledVector(v1,-2/c1*v1.dot(TF[i])),v2=new V3().subVectors(TF[j],tL),c2=v2.dot(v2);if(c2>1e-12)rL.addScaledVector(v2,-2/c2*v2.dot(rL));return rL.normalize()};
  for(let i=0;i<F-1;i++){r=step(i,i+1,r);RM.push(r)}
  {const rE=step(F-1,0,r),phi=Math.atan2(new V3().crossVectors(rE,RM[0]).dot(TF[0]),rE.dot(RM[0]));for(let i=0;i<F;i++)RM[i].applyAxisAngle(TF[i],phi*i/F)}
  let corr=new Array(F).fill(null);for(let i=0;i<F;i++)if(Math.abs(TF[i].y)<.7&&new V3().crossVectors(RM[i],TF[i]).y>.45){const ru=new V3().crossVectors(TF[i],UPV).normalize();corr[i]=Math.atan2(new V3().crossVectors(RM[i],ru).dot(TF[i]),RM[i].dot(ru))}
  {let g0=corr.findIndex(c=>c!==null);if(g0<0)g0=0,corr[0]=0;for(let k=0;k<F;k++){const a=(g0+k)%F;if(corr[a]===null)continue;let b=1;while(b<F&&corr[(a+b)%F]===null)b++;if(b>1){const ca=corr[a],cb=corr[(a+b)%F],dd=wrapA(cb-ca);for(let m=1;m<b;m++){const x=m/b;corr[(a+m)%F]=ca+dd*x*x*(3-2*x)}}}
    if(!arr){for(let i=1;i<F;i++)corr[i]=corr[i-1]+wrapA(corr[i]-corr[i-1]);const tot=corr[F-1]+wrapA(corr[0]-corr[F-1])-corr[0];corr=blur(corr,13/SF,tot)}}
  const R0=[],U0=[];for(let i=0;i<F;i++){const rr=RM[i].clone().applyAxisAngle(TF[i],corr[i]);R0.push(rr);U0.push(new V3().crossVectors(rr,TF[i]).normalize())}
  {let tw=0;YAW.push(0);for(let i=0;i<N-1;i++){tw-=Math.asin(clamp(T[i+1].dot(R0[i*2]),-1,1));YAW.push(tw)}const tot=tw-Math.asin(clamp(T[0].dot(R0[F-2]),-1,1)),res=tot-Math.round(tot/TAU)*TAU;for(let i=0;i<N;i++)YAW[i]-=res*i/N}
  /* barrel rolls: constant roll speed with soft start and end, and no extra banking meanwhile */
  const RW0=.3,rl=x=>{const q=t=>RW0*(t*t*t-t*t*t*t/2),k=1/(1-RW0);return x<RW0?k*q(x/RW0):x>1-RW0?1-k*q((1-x)/RW0):k*(RW0/2+x-RW0)};
  const twA=i=>{if(!def.tw)return 0;const f=i/F;let a=0;for(const[f0,f1,tn]of def.tw)if(f>f0&&f<f1)a+=tn*TAU*rl((f-f0)/(f1-f0));return a},twW=i=>{let w=1;if(def.tw)for(const[f0,f1]of def.tw){const d=Math.max(f0-i/F,i/F-f1);w=Math.min(w,d<=0?0:Math.min(1,d/.025))}return w};
  let bank=new Array(F).fill(0);if(!arr){for(let i=0;i<F;i++){const k=-new V3().subVectors(TF[fi(i+24)],TF[fi(i-24)]).dot(R0[i])/(48*SF);bank[i]=clamp(k*26,-.5,.5)*twW(i)}bank=blur(bank,42/SF)}
  const RF=[],UF=[];for(let i=0;i<F;i++){const b=bank[i]+twA(i),rr=R0[i],u=U0[i];RF.push(rr.clone().multiplyScalar(Math.cos(b)).addScaledVector(u,Math.sin(b)));UF.push(u.clone().multiplyScalar(Math.cos(b)).addScaledVector(rr,-Math.sin(b)))}
  for(let i=0;i<N;i++){Rb.push(RF[i*2]);Ub.push(UF[i*2])}
  /* rows of the road mesh: twice finer in bends and rolls, twice coarser where it is straight */
  ROWS.length=0;{const X=20,rim=i=>{const a=fi(i);return[-X,X].map(o=>D[a].clone().addScaledVector(RF[a],o).addScaledVector(UF[a],4))},be=i=>{const A=rim(i-2),B=rim(i),C=rim(i+2);return Math.max(...[0,1].map(q=>B[q].clone().sub(A[q]).angleTo(C[q].clone().sub(B[q]))))};
    for(let i=0;i<N;i++){const e=arr?1:be(i*2);if(i%2===0||e>.004||be(i*2-2)>.012||be(i*2+2)>.012)ROWS.push([i,D[i*2],RF[i*2],UF[i*2]]);if(!arr&&(e>.02||be(i*2+2)>.02))ROWS.push([i+.5,D[i*2+1],RF[i*2+1],UF[i*2+1]])}ROWS.push([N,D[0],RF[0],UF[0]])}
  if(def.arena){ARENA=true;L=1e7;ramps=[];pads=(SPH?[[85,0],[-85,0],[0,85],[0,-85],[60,60],[-60,-60]]:[[105,0],[-105,0],[0,62],[0,-62]]).map(([x,z])=>({s:ARC+z,lat:-x}))}
  else{const ti=Math.max(0,TRACKS.indexOf(def)),sh=(ti*.137)%.5,sg=ti%2?-1:1;
    // a ramp needs a clear run-up and landing: no start grid, no tunnel, no loop/steep part from just before it to well after the landing
    const rampOK=(s0,len)=>{const a=ws(s0);if(a<90||a>L-170)return false;const tz=(def.tun||[]).map(([a,b])=>[a*L,b*L]);for(let d=-30;d<=len+190;d+=10){const q=ws(s0+d);if(tz.some(([a,b])=>ws(q-a)<b-a))return false;const u=Ub[wi(Math.round(q/SP))];if(u&&u.y<.95)return false}return true};
    ramps=[];for(const r of[{f:(.2+sh)%1,len:16,h:2.8},{f:(.62+sh)%1,len:20,h:3.8}]){let f=r.f,ok=null;for(let k=0;k<34&&!ok;k++){const s0=straightAt(f)*SP;if(rampOK(s0,r.len)&&!ramps.some(o=>{const d=Math.abs(ws(o.s0-s0));return Math.min(d,L-d)<L*.22}))ok=s0;f=(f+.029)%1}if(ok!=null)ramps.push({...r,s0:ok})}
    pads=[[.12,-4],[.12,4],[.42,0],[.72,-5],[.88,5]].map(([f,lat])=>({s:straightAt((f+sh*.8)%1)*SP,lat:lat*sg}))}}

const wi=i=>((i%N)+N)%N,ws=s=>((s%L)+L)%L;
const yawAt=s=>{if(ARENA)return 0;s=ws(s);const x=s/SP,i=Math.floor(x)%N,j=(i+1)%N;return YAW[i]+wrapA(YAW[j]-YAW[i])*(x-Math.floor(x))};
function frame(s,o){if(ARENA){o.p.set(0,0,s-ARC);o.t.set(0,0,1);o.r.set(-1,0,0);o.u.set(0,1,0);return o}s=ws(s);const x=s/SP,i=Math.floor(x)%N,j=(i+1)%N,f=x-Math.floor(x);o.p.lerpVectors(P[i],P[j],f);o.t.lerpVectors(T[i],T[j],f).normalize();o.r.lerpVectors(Rb[i],Rb[j],f).normalize();o.u.lerpVectors(Ub[i],Ub[j],f).normalize();return o}
const mkF=()=>({p:new V3(),t:new V3(),r:new V3(),u:new V3()});const F1=mkF(),F2=mkF(),FC=mkF();
const _sr=new V3(),_st=new V3();
function sphF(s,lat,o){const x=-lat,z=s-ARC,rho=Math.hypot(x,z),th=rho/SR,ph=rho>1e-4?Math.atan2(z,x):0,ct=Math.cos(th),st=Math.sin(th),cp=Math.cos(ph),sp=Math.sin(ph),k=th>1e-4?st/th:1;
  o.p.set(SR*st*cp,SR-SR*ct,SR*st*sp);o.u.set(-st*cp,ct,-st*sp);
  // world images of the plane directions +s (dz) and +lat (-dx)
  const er=_sr.set(ct*cp,st,ct*sp),ep=_st.set(-sp,0,cp);
  o.t.copy(er).multiplyScalar(sp).addScaledVector(ep,cp*k).normalize();
  o.r.copy(er).multiplyScalar(-cp).addScaledVector(ep,sp*k);o.r.addScaledVector(o.t,-o.r.dot(o.t)).normalize();return o}
function frameC(c,o){return SPH?sphF(c.s,c.lat,o):frame(c.s,o)}
function worldAt(s,lat,up,out){if(SPH){sphF(s,lat,F1);return out.copy(F1.p).addScaledVector(F1.u,up)}frame(s,F1);return out.copy(F1.p).addScaledVector(F1.r,lat).addScaledVector(F1.u,up)}
const basisM=new THREE.Matrix4();
const ARCH=(()=>{const ax=XMAX,b=9.5-YMAX,n=96,tab=[0];let L0=0;for(let i=1;i<=n;i++){const t0=(i-1)/n*Math.PI/2,t1=i/n*Math.PI/2;L0+=Math.hypot(ax*(Math.cos(t1)-Math.cos(t0)),b*(Math.sin(t1)-Math.sin(t0)));tab.push(L0)}return{ax,b,n,tab,half:L0}})();
const LIPL=RW*TMAX,PHALF=HW+LIPL+ARCH.half;
function archTh(u){const t=ARCH.tab;let lo=0,hi=ARCH.n;while(hi-lo>1){const m=(lo+hi)>>1;if(t[m]<u)lo=m;else hi=m}const f=(u-t[lo])/Math.max(1e-6,t[hi]-t[lo]);return(lo+f)/ARCH.n*Math.PI/2}
function prof(lat,s){if(ARENA)return[lat,0,0];const a=Math.abs(lat);if(a<=HW)return[lat,0,0];const sg=Math.sign(lat);
  if(a<=HW+LIPL||s===undefined||!inTun(s)){const t=Math.min((a-HW)/RW,TMAX);return[sg*(HW+RW*Math.sin(t)),RW*(1-Math.cos(t)),sg*t]}
  const th=archTh(Math.min(a-HW-LIPL,ARCH.half)),ct=Math.cos(th),st=Math.sin(th),nx=-ct/ARCH.ax,ny=-st/ARCH.b,aa=Math.atan2(-nx,ny);return[sg*ARCH.ax*ct,YMAX+ARCH.b*st,sg*aa]}
function surfAt(s,lat,h,out){if(SPH){sphF(s,lat,F1);return out.copy(F1.p).addScaledVector(F1.u,h)}const[x,y,a]=prof(lat,s);frame(s,F1);const ca=Math.cos(a),sa=Math.sin(a);return out.copy(F1.p).addScaledVector(F1.r,x-sa*h).addScaledVector(F1.u,y+ca*h)}
const _u=new V3(),_r=new V3(),_fw0=new V3(),_lf0=new V3();
function orientSurf(s,dh,lat,q){if(SPH){sphF(s,lat,F1);const fw=_fw0.copy(F1.t).multiplyScalar(Math.cos(dh)).addScaledVector(F1.r,-Math.sin(dh)).normalize(),left=_lf0.crossVectors(F1.u,fw);basisM.makeBasis(left,F1.u,fw);return q.setFromRotationMatrix(basisM)}const a=prof(lat,s)[2];frame(s,F1);const ca=Math.cos(a),sa=Math.sin(a);_u.copy(F1.u).multiplyScalar(ca).addScaledVector(F1.r,-sa);_r.copy(F1.r).multiplyScalar(ca).addScaledVector(F1.u,sa);
  const fw=_fw0.copy(F1.t).multiplyScalar(Math.cos(dh)).addScaledVector(_r,-Math.sin(dh)),left=_lf0.crossVectors(_u,fw);basisM.makeBasis(left,_u,fw);return q.setFromRotationMatrix(basisM)}
function orientAt(s,dh,q){frame(s,F1);const c=Math.cos(dh),sn=Math.sin(dh);const fw=_fw0.copy(F1.t).multiplyScalar(c).addScaledVector(F1.r,-sn),left=_lf0.crossVectors(F1.u,fw);basisM.makeBasis(left,F1.u,fw);return q.setFromRotationMatrix(basisM)}
/* road surface: several columns across, otherwise the markings zigzag wherever the road rolls */
function strip3W(o1,o2,vLen,C,mat){const NR=ROWS.length-1,W=C+1,pos=new Float32Array((NR+1)*W*3),uv=new Float32Array((NR+1)*W*2),idx=[],rep=Math.max(1,Math.round(L/vLen));
  for(let i=0;i<=NR;i++){const[f,p,r]=ROWS[i];for(let c=0;c<W;c++){const k=c/C,o=o1+(o2-o1)*k,q=i*W+c;pos[q*3]=p.x+r.x*o;pos[q*3+1]=p.y+r.y*o;pos[q*3+2]=p.z+r.z*o;uv[q*2]=k;uv[q*2+1]=f/N*rep;if(i<NR&&c<C)idx.push(q,q+1,q+W,q+1,q+W+1,q+W)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;WG.add(m);return m}
function strip3(o1,o2,u1,u2,vLen,mat,shadow=true,uSpan=[0,1]){const NR=ROWS.length-1,pos=new Float32Array((NR+1)*6),uv=new Float32Array((NR+1)*4),idx=[],rep=Math.max(1,Math.round(L/vLen));
  for(let i=0;i<=NR;i++){const[fi,p,r,u]=ROWS[i],v=fi/N*rep;pos.set([p.x+r.x*o1+u.x*u1,p.y+r.y*o1+u.y*u1,p.z+r.z*o1+u.z*u1,p.x+r.x*o2+u.x*u2,p.y+r.y*o2+u.y*u2,p.z+r.z*o2+u.z*u2],i*6);uv.set([uSpan[0],v,uSpan[1],v],i*4);if(i<NR){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=shadow;WG.add(m);return m}
function straightAt(f){const c=Math.round(f*N);let best=c,bv=1e9;for(let k=-120;k<=120;k+=4){const i=c+k;let v=0;for(let j=-30;j<=50;j+=5){const q=wi(i+j);v+=Math.acos(clamp(T[q].dot(T[wi(i)]),-1,1))+(Ub[q]?Math.max(0,.97-Ub[q].y)*20:0)}if(v<bv){bv=v;best=wi(i)}}return best}
let ramps=[],pads=[];const HSTR=[];let HSTEX=null;function hyperStripMat(){if(!HSTEX){HSTEX=ctex(128,128,(g,w,h)=>{g.fillStyle='#123c4a';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=14;g.lineJoin='miter';for(let k=0;k<2;k++){g.beginPath();g.moveTo(14,k*64+50);g.lineTo(w/2,k*64+18);g.lineTo(w-14,k*64+50);g.stroke()}},true);HSTEX.wrapT=THREE.RepeatWrapping;HSTEX.wrapS=THREE.ClampToEdgeWrapping}return new THREE.MeshBasicMaterial({map:HSTEX,color:hdr(0x00e5ff,3),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4})}
function hyperEdgeM(){return new THREE.MeshBasicMaterial({color:hdr(0xb04bff,3),side:THREE.DoubleSide})}const TUNNELS=[],LAVA=[];const inTun=s=>TUNNELS.length>0&&TUNNELS.some(([a,b])=>ws(s-a)<b-a);const tunRem=s=>{for(const[a,b]of TUNNELS){const d=ws(s-a);if(d<b-a)return b-a-d}return 1e9};
function groundAt(s,lat){let h=0;if(ARENA||Math.abs(lat)>HW-.5)return 0;for(const r of ramps){if(r.lo!=null&&(lat<r.lo||lat>r.hi))continue;const ds=ws(s-r.s0);if(ds<r.len)h=Math.max(h,r.h*ds/r.len)}return h}
function noJump(s){if(ARENA||!Ub.length)return false;if(TR.tw){const f=ws(s)/L;for(const[f0,f1]of TR.tw)if(f>f0-.03&&f<f1+.03)return true}return false}
const boxes=[];let barrierTex=null,arrowTex=null;const gates=[];
const obstacles=[];const PIT={s0:45,s1:215,lat:3.2};
function stripRange(s0,s1,o1,o2,up,mat){const i0=Math.round(s0/SP),i1=Math.round(s1/SP),pos=[],uv=[],idx=[];for(let i=i0,k=0;i<=i1;i++,k++){const j=wi(i),p=P[j],r=Rb[j],u=Ub[j];pos.push(p.x+r.x*o1+u.x*up,p.y+r.y*o1+u.y*up,p.z+r.z*o1+u.z*up,p.x+r.x*o2+u.x*up,p.y+r.y*o2+u.y*up,p.z+r.z*o2+u.z*up);const v=(i-i0)*SP/6;uv.push(0,v,1,v);if(i<i1){const a=k*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);WG.add(m);return m}
let pitTex=null;
function triGeo(r,dp){const sh=new THREE.Shape([new THREE.Vector2(0,r),new THREE.Vector2(-r*.866,-r*.5),new THREE.Vector2(r*.866,-r*.5)]),g=new THREE.ExtrudeGeometry(sh,{depth:dp,bevelEnabled:false});g.translate(0,-r*.25,-dp/2);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+r)/(2*r),(p.getY(i)+r*.75)/(2*r));return g}
let _triT=null;function triTex(){return _triT||(_triT=ctex(128,128,(g,w,hh)=>{g.clearRect(0,0,w,hh);g.strokeStyle='#fff';g.lineWidth=7;g.lineJoin='round';g.beginPath();g.moveTo(64,14);g.lineTo(9,110);g.lineTo(119,110);g.closePath();g.stroke();g.lineWidth=2.5;g.globalAlpha=.5;g.beginPath();g.moveTo(64,34);g.lineTo(26,100);g.lineTo(102,100);g.closePath();g.stroke();g.globalAlpha=1;g.font='900 50px Orbitron,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('?',64,80)}))}
const ITG=()=>new THREE.TetrahedronGeometry(1.5),ITC=()=>new THREE.TetrahedronGeometry(.62);
function triEdges(g){g.children.slice(0,2).forEach((m,i)=>{if(!m.geometry)return;const c=(m.material.color||new THREE.Color(1,1,1)).clone().multiplyScalar(i?1:1.6);g.add(Object.assign(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:c,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false})),{userData:{core:!!i}}))});const o=g.children[0];if(o&&o.material){o.material=o.material.clone();o.material.map=null;o.material.opacity=.28;o.material.color.multiplyScalar(.5)}}

// ================= VECTORS (pièces à collecter) =================
const VEC={list:[],im:null,n:0,str:0,strT:0,lap:-1};
/* ================= ROAD GEAR: ramps, moving gates, pylons and mines share one hard-surface shader ================= */
const GEAR={};
const GNO='float h1(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}float n1(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}';
const GENV='vec3 envr(vec3 r,vec3 a,vec3 b){float y=r.y;vec3 c=mix(vec3(.012,.014,.022),vec3(.05,.06,.1),smoothstep(-.1,.7,y));c+=a*.55*exp(-pow((y-.04)*7.,2.));c+=b*.3*exp(-pow((y+.22)*6.,2.));float q=atan(r.z,r.x);c+=vec3(.85,.92,1.)*smoothstep(.5,.62,y)*smoothstep(.9,.76,y)*smoothstep(.1,.35,sin(q*3.+.6))*.8;return c;}';
/* kinds: 0 dark armour, 1 bright metal, 2 neon, 3 hazard stripes, 4 burning core, 5 black glass */
function gearMat(c,c2){return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:SHT,uC:{value:new THREE.Color(c)},uD:{value:new THREE.Color(c2||c)},uE:{value:new THREE.Color(TH?TH.c1:'#00e5ff')}},
  vertexShader:'attribute float aG;varying float vG;varying vec3 vP,vN,vO,vV;void main(){vG=aG;vP=position;vO=normal;vec4 w=modelMatrix*vec4(position,1.);vN=mat3(modelMatrix)*normal;vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uT;uniform vec3 uC,uD,uE;varying float vG;varying vec3 vP,vN,vO,vV;${GNO}${GENV}
  void main(){vec3 N=normalize(vN),V=normalize(vV);if(dot(N,V)<0.)N=-N;float f=pow(1.-max(dot(N,V),0.),3.),ky=max(dot(N,normalize(vec3(.35,.8,.45))),0.);vec3 R=reflect(-V,N),E=envr(R,uE,uC),c;float k=floor(vG+.5);
    vec3 an=abs(vO);vec2 q=an.y>.7?vP.xz:an.x>an.z?vP.zy:vP.xy;
    if(k<.5||(k>.5&&k<1.5)){float m=k;vec2 s=q*vec2(2.1,2.6);vec2 g=abs(fract(s)-.5),w=fwidth(s);float seam=max(smoothstep(.5-w.x*1.4-.02,.5-w.x*.4,g.x),smoothstep(.5-w.y*1.4-.02,.5-w.y*.4,g.y))*clamp(1.-max(w.x,w.y)*3.,0.,1.);float wear=n1(q*7.)*.6+n1(q*23.)*.4,tn=h1(floor(s)+floor(vP.y));
      vec3 b=mix(vec3(.042,.047,.066),vec3(.135,.15,.19),m)*(.75+.4*tn)*(.8+.4*wear);c=b*(.35+1.1*ky)+E*mix(.55,1.5,m)*(.5+.7*f+.35*wear);c*=1.-seam*.75;c+=uC*f*.35;}
    else if(k<2.5){c=uC*2.1+vec3(1.,.8,.7)*.12;}
    else if(k<3.5){float s=fract((q.x+q.y)*1.5-uT*.35),w=fwidth(s)*1.2;float z=smoothstep(0.,w,s)*smoothstep(.5+w,.5,s);c=mix(vec3(.02,.02,.026)*(1.+ky),mix(uC,uD,.6)*1.35,z)+E*.2*f;}
    else if(k<4.5){float n=n1(vec2(atan(vP.z,vP.x)*2.2,vP.y*3.-uT*3.4))*.6+n1(vec2(atan(vP.z,vP.x)*5.,vP.y*7.-uT*6.))*.4;c=mix(uC*.75,mix(uC,uD,.75)*2.3,smoothstep(.35,.85,n))*(.75+.4*max(dot(N,V),0.));}
    else{c=vec3(.006,.008,.014)+E*(.25+f)+uC*f*1.4;}
    gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`})}
/* small builder: parts -> one geometry with a kind per vertex; a = [x,y,z,rx,ry,rz,scale] */
class Gear{constructor(){this.p=[];this.n=[];this.k=[]}
  add(g,k,a=[],flat=true){const o=new THREE.Object3D();o.rotation.order='YXZ';o.position.set(a[0]||0,a[1]||0,a[2]||0);o.rotation.set(a[3]||0,a[4]||0,a[5]||0);o.scale.setScalar(a[6]||1);o.updateMatrix();let q=g.index?g.toNonIndexed():g;if(flat)q.computeVertexNormals();q=q.clone().applyMatrix4(o.matrix);const P=q.attributes.position.array,M=q.attributes.normal.array;for(let i=0;i<P.length;i++){this.p.push(P[i]);this.n.push(M[i])}for(let i=0;i<P.length/3;i++)this.k.push(k);return this}
  lat(pts,n,k,a,flat){return this.add(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),n),k,a,flat!==false)}
  box(w,h,d,k,a){return this.add(new THREE.BoxGeometry(w,h,d),k,a)}
  tor(r,t,k,a,n=48,arc=TAU){return this.add(new THREE.TorusGeometry(r,t,6,n,arc).rotateX(Math.PI/2),k,a,false)}
  /* bevelled plate cut from a polygon drawn in x,y; thickness along z */
  plate(pts,d,b,k,a){const s=new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0],q[1])));return this.add(new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:2,curveSegments:4}).translate(0,0,-(d-2*b)/2),k,a)}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('aG',new THREE.Float32BufferAttribute(this.k,1));return g}}
/* holographic warning disc on the ground */
function warnMat(c){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-5,uniforms:{uT:SHT,uC:{value:new THREE.Color(c)}},vertexShader:'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uT;uniform vec3 uC;varying vec2 vU;float ln(float d,float w){float a=fwidth(d);return smoothstep(w+a,w,abs(d));}
  void main(){float r=length(vU),a=atan(vU.y,vU.x),t=uT;if(r>1.)discard;float s=ln(r-.95,.006)+ln(r-.62,.004)*.6;float b=step(.35,fract(a*12./6.2832+t*.25));s+=ln(r-.88,.016)*b;float c=fract(a*3./6.2832-t*.12)-.5;float x=c*6.2832/3.*r,y=r-.75;float tri=max(abs(x)*1.7+y*.9,-y)-.055;s+=smoothstep(.012,0.,abs(tri))*1.2;float p=fract(t*.8);s+=ln(r-p*.95,.02)*(1.-p)*.7;s+=.1*(1.-r)+.12*smoothstep(.6,.95,r);gl_FragColor=vec4(uC*s*1.5*smoothstep(1.,.97,r),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`})}
/* energy curtain between the two towers of a moving gate */
function curtMat(c,c2){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT:SHT,uC:{value:new THREE.Color(c)},uD:{value:new THREE.Color(c2)}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uT;uniform vec3 uC,uD;varying vec2 vU;${GNO}
  float hx(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
  void main(){vec2 p=vec2(vU.x*6.3,vU.y*2.9);float am=smoothstep(0.,.05,vU.x)*smoothstep(1.,.95,vU.x),t=uT,e=0.,g=0.;
    for(int i=0;i<5;i++){float fi=float(i);float y=.3+fi*.575+(n1(vec2(p.x*2.2+fi*9.,t*7.+fi*3.))-.5)*.13*am;float d=abs(p.y-y);e+=smoothstep(.028,.0,d-fwidth(p.y)*.6);g+=.018/(d+.03)*(.8+.3*sin(t*23.+fi*2.));}
    vec2 s=vec2(1.,1.7320508),q=p*3.2;vec2 a=mod(q,s)-s*.5,b=mod(q-s*.5,s)-s*.5;vec2 h=dot(a,a)<dot(b,b)?a:b;float hd=.5-hx(h);float wv=smoothstep(.25,0.,abs(fract(p.x*.13+p.y*.1-t*.45)-.5));float hl=smoothstep(.05+fwidth(hd),.05,hd)*(.1+.5*wv);
    vec3 c=uC*(g*.75+hl+.05)+mix(uD,vec3(1.),.7)*e*1.7;c*=smoothstep(0.,.04,vU.y)*smoothstep(1.,.96,vU.y);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`})}
/* plasma puddle */
function puddleMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,uniforms:{uT:SHT},vertexShader:'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uT;varying vec2 vU;${GNO}float fb(vec2 p){return n1(p)*.55+n1(p*2.1+7.)*.3+n1(p*4.3+3.)*.15;}
  void main(){float r=length(vU),t=uT;float an=atan(vU.y,vU.x);vec2 d=vec2(cos(an),sin(an));float ed=.7+.22*fb(d*1.7+t*.25)+.06*n1(d*6.-t);float m=smoothstep(ed,ed-.07,r);if(r>1.)discard;float sw=r*3.-t*.9;vec2 p=mat2(cos(sw),-sin(sw),sin(sw),cos(sw))*vU*2.6;float a=fb(p+fb(p*1.7+t*.4)*1.6),v=abs(a-.5);float fil=smoothstep(.05,0.,v);vec3 c=mix(vec3(.12,.0,.16),vec3(.95,.06,.75),smoothstep(.3,.72,a))+vec3(1.,.45,.95)*fil*.9;float rim=smoothstep(.07,0.,abs(r-ed+.05));c+=vec3(1.,.2,.85)*rim*.9;c+=vec3(1.,.8,1.)*exp(-r*r*26.)*1.2;float gl=exp(-max(r-ed+.05,0.)*14.)*.45*smoothstep(1.,.86,r);gl_FragColor=vec4(c*max(m,gl),max(m*.86,gl*.5));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`})}
function gearSet(){if(GEAR.pyl)return GEAR;const S6=[...Array(6)].map((_,i)=>i*TAU/6);
  /* fixed pylon */
  {const g=new Gear();g.lat([[0,0],[1.72,0],[1.78,.07],[1.78,.17],[1.6,.3]],6,0).lat([[1.6,.3],[1.2,.46]],6,3).lat([[1.2,.46],[1.02,.5],[1,.62],[.6,.66]],6,0);
    for(const a of S6){const b=a+TAU/12;g.box(.5,.05,.05,2,[Math.sin(b)*1.56,.12,Math.cos(b)*1.56,0,b])}
    g.lat([[.44,.55],[.4,2],[.3,3.6]],12,4,[],false);
    let y=.78;for(let i=0;i<3;i++){const s=1-i*.17,h=.82-i*.06;g.lat([[.5*s,y],[.86*s,y+.07],[.98*s,y+.2],[.9*s,y+h-.12],[.76*s,y+h],[.45*s,y+h]],6,i===1?1:0,[0,0,0,0,i*.0]);for(let j=0;j<6;j++){const b=j*TAU/6+TAU/12;g.box(.26*s,.06,.03,2,[Math.sin(b)*.84*s,y+h*.52,Math.cos(b)*.84*s,0,b])}y+=h+.17}
    for(let i=0;i<3;i++){const b=i*TAU/3;g.plate([[.78,.4],[1.5,.4],[1.36,1.1],[1.02,2.6],[.72,3.7],[.6,3.62],[.8,2.4],[.94,1.2]],.17,.035,1,[0,0,0,0,b]);g.box(.035,2.5,.035,2,[Math.cos(b)*1.18,1.98,-Math.sin(b)*1.18,0,b,.205]);
      g.plate([[.42,3.5],[.7,3.6],[.66,4.3],[.34,4.95],[.4,4.3],[.38,3.9]],.13,.03,0,[0,0,0,0,b+.5])}
    g.lat([[0,3.5],[.46,3.55],[.5,3.66],[.2,3.78],[0,3.78]],6,1);GEAR.pyl=g.geo();
    const c=new Gear();c.add(new THREE.OctahedronGeometry(.36,0).scale(1,1.35,1),4,[0,4.42,0]);c.tor(1.62,.028,2,[0,2.05,0],60);for(let i=0;i<3;i++){const b=i*TAU/3;c.plate([[-.24,-.17],[.24,-.17],[0,.25]],.05,.012,2,[Math.sin(b)*1.62,2.05,Math.cos(b)*1.62,0,b]);c.tor(1.82,.05,0,[0,2.05,0,0,b],14,.95);c.box(.42,.06,.03,3,[Math.sin(b+1)*1.84,2.05,Math.cos(b+1)*1.84,0,b+1])}GEAR.pylS=c.geo()}
  /* moving gate */
  {const g=new Gear();g.add(new THREE.ExtrudeGeometry(new THREE.Shape([[-.86,.02],[.86,.02],[.8,.16],[.5,.32],[-.5,.32],[-.8,.16]].map(q=>new THREE.Vector2(...q))),{depth:8,bevelEnabled:false}).translate(0,0,-4).rotateY(Math.PI/2),0);
    for(const e of[-1,1]){g.box(6.1,.13,.02,3,[0,.235,e*.655,-e*1.08]);g.box(7.9,.03,.03,2,[0,.12,e*.86]);
      const X=e*3.62;g.lat([[0,.1],[.92,.1],[.95,.3],[.74,.52],[.6,.58]],6,0,[X,0,0]).lat([[.28,.5],[.24,3.3]],12,4,[X,0,0],false);
      let y=.62;for(let i=0;i<3;i++){const s=1-i*.1;g.lat([[.3,y],[.56*s,y+.05],[.64*s,y+.16],[.58*s,y+.62],[.46*s,y+.74],[.3,y+.74]],6,i===1?1:0,[X,0,0]);y+=.9}
      g.plate([[.3,.4],[1.0,.35],[.95,1.2],[.72,2.4],[.95,3.5],[.7,3.9],[.44,3.3],[.42,1.4]],.5,.06,0,[X,0,0,0,e>0?0:Math.PI]);g.box(.03,2,.06,2,[X+e*.87,1.75,.24,0,0,e*.12]);g.box(.03,2,.06,2,[X+e*.87,1.75,-.24,0,0,e*.12]);
      for(let i=0;i<5;i++){const Y=.72+i*.575;g.add(new THREE.CylinderGeometry(.075,.17,.3,8).rotateZ(e*Math.PI/2),1,[X-e*.62,Y,0]);g.add(new THREE.SphereGeometry(.085,10,8),2,[X-e*.79,Y,0],false)}
      g.lat([[0,3.3],[.42,3.32],[.46,3.45],[.16,3.72],[0,3.74]],6,1,[X,0,0]);g.add(new THREE.OctahedronGeometry(.2,0).scale(1,1.5,1),4,[X,4.12,0])}
    GEAR.gate=g.geo();const c=new Gear();c.tor(.52,.022,2,[0,0,0],36);for(let i=0;i<3;i++){const b=i*TAU/3;c.box(.24,.1,.04,3,[Math.sin(b)*.53,0,Math.cos(b)*.53,0,b])}GEAR.gateS=c.geo()}
  /* mine: armoured shell in six petals around a burning heart */
  {const g=new Gear();g.lat([[0,-.2],[.46,-.2],[.72,-.08],[.8,.02],[.74,.1],[.5,.16]],12,0);g.lat([[.52,.1],[.36,.2],[.3,.2]],12,4,[],false);
    for(let i=0;i<6;i++){const b=S6[i],r=[-.17,-.02];g.add(new THREE.ExtrudeGeometry(new THREE.Shape([[-.2,.3],[.2,.3],[.33,.62],[.24,.8],[-.24,.8],[-.33,.62]].map(q=>new THREE.Vector2(...q))),{depth:.06,bevelEnabled:true,bevelSize:.03,bevelThickness:.035,bevelOffset:-.03,bevelSegments:2}).rotateX(Math.PI/2).translate(0,.3,0),i%2?1:0,[0,.02,0,.24,b]);
      const q=b+TAU/12;g.add(new THREE.ConeGeometry(.085,.42,6).rotateX(Math.PI/2),1,[Math.sin(q)*.95,.03,Math.cos(q)*.95,0,q]);g.add(new THREE.ConeGeometry(.03,.14,6).rotateX(Math.PI/2),2,[Math.sin(q)*1.2,.03,Math.cos(q)*1.2,0,q]);g.box(.3,.028,.028,2,[Math.sin(b)*.79,.055,Math.cos(b)*.79,0,b])}
    for(let i=0;i<3;i++){const b=i*TAU/3+.5;g.add(new THREE.TorusGeometry(.3,.03,6,14,Math.PI),1,[0,.22,0,0,b],false)}GEAR.mine=g.geo();
    const c=new Gear();c.add(new THREE.SphereGeometry(.23,18,12),4,[0,.3,0],false);GEAR.mineC=c.geo();
    const p=new Gear();p.lat([[0,0],[.42,0],[.46,.05],[.3,.14],[.16,.15]],6,0).tor(.46,.022,2,[0,.06,0],30).add(new THREE.SphereGeometry(.14,14,10),4,[0,.18,0],false);for(let i=0;i<3;i++){const b=i*TAU/3;p.plate([[.3,0],[.62,0],[.56,.1],[.32,.2]],.12,.025,1,[0,0,0,0,b])}GEAR.puck=p.geo()}
  GEAR.red=gearMat('#ff2438','#ffb03a');GEAR.pink=gearMat('#ff2bd6','#ffb0f4');GEAR.warn=warnMat('#ff2a40');GEAR.curt=curtMat('#ff2440','#ffc0a0');GEAR.disc=new THREE.PlaneGeometry(2,2);GEAR.wall=new THREE.PlaneGeometry(6.3,2.9);
  GEAR.beam=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT:SHT},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uT;varying vec2 vU;void main(){float a=pow(1.-vU.y,2.2)*pow(sin(vU.x*3.14159),3.);a*=.4+.18*sin(uT*9.)+.3*smoothstep(.06,.0,abs(fract(vU.y*2.-uT*.9)-.5));gl_FragColor=vec4(vec3(1.,.13,.2)*a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});{const a=new THREE.PlaneGeometry(1.1,2.6).translate(0,1.4,0).toNonIndexed(),P=[...a.attributes.position.array],U=[...a.attributes.uv.array];const b=a.clone().rotateY(Math.PI/2);P.push(...b.attributes.position.array);U.push(...b.attributes.uv.array);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));GEAR.col=g}
  return GEAR}
function gearDisc(r,y){const m=new THREE.Mesh(gearSet().disc,GEAR.warn);m.rotation.x=-Math.PI/2;m.scale.set(r,r,1);m.position.y=y;return m}
function mkGate(){const G=gearSet(),g=new THREE.Group(),spin=[];G.red.uniforms.uE.value.set(TH.c1);g.add(new THREE.Mesh(G.gate,G.red));const w=new THREE.Mesh(G.wall,G.curt);w.position.y=1.87;w.renderOrder=3;g.add(w);for(const x of[-3.62,3.62]){const s=new THREE.Mesh(G.gateS,G.red);s.position.set(x,4.12,0);s.userData.sp=x>0?2.4:-2.4;g.add(s);spin.push(s)}const d=gearDisc(1,.07);d.scale.set(5.4,2.6,1);g.add(d);return[g,spin]}
function mkPyl(){const G=gearSet(),g=new THREE.Group();G.red.uniforms.uE.value.set(TH.c1);g.add(new THREE.Mesh(G.pyl,G.red));const s=new THREE.Mesh(G.pylS,G.red);s.userData.sp=1.1;g.add(s,gearDisc(3.1,.07));return[g,[s]]}
/* the ramp: armoured deck with arrows running to the lip, lattice flanks, thrusters at the back, hologram arrows in the air */
function mkRamp(r,v,k){const A=r.lo,B=r.hi,P=[],Q=[],n=k*2,hy=j=>r.h*j/n+.05,q=(a,b,c,d,ua,ub,uc,ud,g)=>{P.push(...a,...b,...c,...a,...c,...d);for(const u of[ua,ub,uc,ua,uc,ud])Q.push(u[0],u[1],g)},V=(j,x,y)=>{const a=v(Math.floor(j/2),x,y);if(j%2===0)return a;const b=v(Math.floor(j/2)+1,x,y);return a.map((t,i)=>(t+b[i])/2)},M=(A+B)/2,W=(B-A)/2,st=r.len/n,c=.42,up=.2;
  for(let j=0;j<n;j++){const h0=hy(j),h1=hy(j+1),z0=j*st,z1=z0+st;q(V(j,A+c,h0),V(j,B-c,h0),V(j+1,B-c,h1),V(j+1,A+c,h1),[c-W,z0],[W-c,z0],[W-c,z1],[c-W,z1],0);
    for(const[x,s]of[[A,1],[B,-1]]){const a=x+s*c,b=x+s*.09,u0=Math.min(up,h0+up*j/3),u1=Math.min(up,h1+up*(j+1)/3);q(V(j,a,h0),V(j,a-s*.1,h0+u0),V(j+1,a-s*.1,h1+u1),V(j+1,a,h1),[0,z0],[1,z0],[1,z1],[0,z1],3);q(V(j,a-s*.1,h0+u0),V(j,b,h0+u0),V(j+1,b,h1+u1),V(j+1,a-s*.1,h1+u1),[0,z0],[1,z0],[1,z1],[0,z1],2);q(V(j,b,h0+u0),V(j,x,h0+u0-.09),V(j+1,x,h1+u1-.09),V(j+1,b,h1+u1),[0,z0],[1,z0],[1,z1],[0,z1],2);q(V(j,x,0),V(j,x,h0+u0-.09),V(j+1,x,h1+u1-.09),V(j+1,x,0),[z0,0],[z0,h0],[z1,h1],[z1,0],1)}}
  const H=hy(n);q(V(n,A,0),V(n,B,0),V(n,B,H+up-.09),V(n,A,H+up-.09),[-W,0],[W,0],[W,H],[-W,H],4);
  const g=new THREE.BufferGeometry(),U=new Float32Array(Q.length/3*2),K=new Float32Array(Q.length/3);for(let i=0;i<K.length;i++){U[i*2]=Q[i*3];U[i*2+1]=Q[i*3+1];K[i]=Q[i*3+2]}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('aG',new THREE.BufferAttribute(K,1));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:SHT,uC:{value:new THREE.Color(TH.c2)},uD:{value:new THREE.Color(TH.c1)},uL:{value:r.len},uW:{value:W-c},uH:{value:H}},vertexShader:'attribute float aG;varying float vG;varying vec2 vU;varying vec3 vN,vV;void main(){vG=aG;vU=uv;vec4 w=modelMatrix*vec4(position,1.);vN=mat3(modelMatrix)*normal;vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform float uT,uL,uW,uH;uniform vec3 uC,uD;varying float vG;varying vec2 vU;varying vec3 vN,vV;${GNO}${GENV}float ln(float d,float w){float a=fwidth(d);return smoothstep(w+a,w-a*.2,abs(d));}
    void main(){vec3 N=normalize(vN),V=normalize(vV);if(dot(N,V)<0.)N=-N;float f=pow(1.-max(dot(N,V),0.),3.);vec3 E=envr(reflect(-V,N),uD,uC),c;float k=floor(vG+.5);
      if(k<.5){float v=vU.y,x=vU.x,l=v/uL;vec2 s=vec2(x/1.55,v/2.);s.x+=.5*mod(floor(s.y),2.);vec2 g=abs(fract(s)-.5);float t=h1(floor(s)),w=n1(vU*6.);float seam=max(ln(g.x-.5,.012),ln(g.y-.5,.01));c=vec3(.036,.04,.056)*(.6+.8*t)*(.8+.4*w)+E*(.35+.7*f)*(.7+.5*t);c*=1.-.8*seam;
        float a=v-abs(x)*-.0+0.;float ch=(v+abs(x)*.62)/3.2-uT*1.35;float q=fract(ch),fq=fwidth(ch);float on=smoothstep(.0,.25,(uW-.35-abs(x)))*smoothstep(uW*.2,uW*.28,abs(x)+uW*.12);float ed=smoothstep(.5-fq,.5,q)*smoothstep(.59+fq,.59,q),th=ln(q-.72,.014)*.8,gl=smoothstep(0.,.5,q)*step(q,.5);c+=uC*(ed*1.9+th*1.2+gl*.14)*on*(.35+.9*l);
        c+=mix(uC,vec3(1.),.45)*(ln(v-uL+.22,.09)*2.2+exp(-(uL-v)*1.4)*.28);c+=uD*ln(abs(x)-uW+.1,.03)*1.8;}
      else if(k<1.5){float y=vU.y,x=vU.x;float p=x/1.7,q=abs(fract(p)-.5)*2.,h=max(uH*x/uL,.01);float d=abs(q-y/max(h,.3));float br=ln(d,.05),ps=ln(fract(p)-.0,.03);c=vec3(.03,.034,.048)*(.8+.5*n1(vU*5.))+E*(.3+.6*f);c=mix(c*.35,c*1.6,max(br,ps));c+=uC*(ln(y-h-.1,.05)*2.2+exp(-y*2.6)*.35)+uC*ln(d,.016)*.5;}
      else if(k<2.5){c=vec3(.09,.1,.13)*(.45+.6*max(N.y,0.))+E*(1.+.6*f);float s=fract(vU.y*.8);c*=1.-.6*ln(s-.5,.02);}
      else if(k<3.5){float s=fract(vU.y*.35-uT*1.1);c=mix(uC,uD,.25)*(1.5+1.8*smoothstep(.7,1.,s));}
      else{vec2 q=vec2(vU.x/1.15,(vU.y-.12)/(uH-.05));vec2 g=fract(q)-vec2(.5,0.);float cell=step(abs(g.x),.4)*step(.08,q.y)*step(q.y,.86);float ly=fract(q.y*7.);vec3 hot=mix(uC,vec3(1.),.08)*(.7+.6*n1(vec2(vU.x*5.,uT*9.)));c=vec3(.03,.034,.046)+E*.4;c=mix(c,hot*smoothstep(.95,.2,ly)*(1.-abs(g.x)*1.5)*1.7,cell);c+=uC*ln(q.y-.95,.02)*2.;}
      gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));m.receiveShadow=false;WG.add(m);
  /* three hologram arrows along the flight path */
  const am=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT:SHT,uC:{value:new THREE.Color(TH.c2)}},vertexShader:'attribute float aQ;varying vec2 vU;varying float vQ,vD;void main(){vU=uv*2.-1.;vQ=aQ;vec4 mv=modelViewMatrix*vec4(position,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform float uT;uniform vec3 uC;varying vec2 vU;varying float vQ,vD;float ln(float d,float w){float a=fwidth(d);return smoothstep(w+a,w,abs(d));}void main(){float d=vU.y+abs(vU.x)*.9-.45;float lim=step(abs(vU.x),.92);float s=(ln(d,.03)+ln(d+.34,.018)*.7+smoothstep(-.34,0.,d)*step(d,0.)*.16)*lim;float p=smoothstep(.45,0.,abs(fract(uT*1.1-vQ*.28)-.4));gl_FragColor=vec4(uC*s*(.55+1.9*p)*smoothstep(6.,22.,vD)*smoothstep(260.,160.,vD),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}),AP=[],AU=[],AQ=[];
  for(let a=0;a<3;a++){const z=r.s0+r.len+3+a*8,y=r.h+3.1+a*.9-(a>1?.5:0),w=2.7,o=new V3(),x=(e,f)=>{worldAt(ws(z),M+e*w,y+f*1.7,o);return[o.x,o.y,o.z]};const p=[x(-1,-1),x(1,-1),x(1,1),x(-1,1)],u=[[0,0],[1,0],[1,1],[0,1]];for(const i of[0,1,2,0,2,3]){AP.push(...p[i]);AU.push(...u[i]);AQ.push(a)}}
  const ag=new THREE.BufferGeometry();ag.setAttribute('position',new THREE.Float32BufferAttribute(AP,3));ag.setAttribute('uv',new THREE.Float32BufferAttribute(AU,2));ag.setAttribute('aQ',new THREE.Float32BufferAttribute(AQ,1));const am2=new THREE.Mesh(ag,am);am2.renderOrder=5;WG.add(am2)}
/* giant holograms of Corvus on their projectors: list of [x,y,z,angle,scale] */
function holoGiants(id,L2,c1,c2){const k=PILOTS.findIndex(p=>p.id===id);if(k<0||!L2.length)return;const cm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT:SHT,uC:{value:new THREE.Color(c1)}},vertexShader:'varying vec2 vU;varying float vE;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vec3 n=normalize(mat3(modelMatrix)*normal);vE=abs(dot(n,normalize(cameraPosition-w.xyz)));gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform float uT;uniform vec3 uC;varying vec2 vU;varying float vE;void main(){float a=pow(1.-vU.y,1.6)*vE*vE*.3*(.8+.2*sin(vU.x*75.4+uT));a+=smoothstep(.02,0.,abs(fract(vU.y*2.-uT*.25)-.5))*(1.-vU.y)*.25;gl_FragColor=vec4(uC*a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}),cg=new THREE.CylinderGeometry(.95,.3,1.9,30,1,true).translate(0,.95,0),it=L2.map(([x,y,z,a,s],i)=>{const g=new THREE.Group();g.name='giant';g.position.set(x,y,z);g.rotation.y=a;g.scale.setScalar(s);const c=new THREE.Mesh(cg,cm);c.renderOrder=5;g.add(c);WG.add(g);return{g,a,i,m:null,mat:holoFig(c1,c2,i*1.9+.3)}});
  ANIM.push((dt,now)=>{for(const f of it){if(!f.m){const g=pilGeo(k),lo=g&&(g.userData.lo||g);if(!lo)return;if(!lo.attributes.normal)lo.computeVertexNormals();f.m=new THREE.Mesh(lo,f.mat);f.m.renderOrder=6;f.g.add(f.m)}f.g.visible=f.g.position.distanceToSquared(camera.position)<(f.g.scale.x>20?1e6:22e4);f.g.rotation.y=f.a+Math.sin(now*.00032+f.i*1.3)*.3}})}
function buildVectors(){VEC.list.length=0;VEC.im=null;if(ARENA)return;
  const tex=ctex(128,128,(g,w,hh)=>{const gr=g.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#8af6ff');g.fillStyle=gr;g.fillRect(0,0,w,hh);g.strokeStyle='#05202a';g.lineWidth=12;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(34,36);g.lineTo(64,96);g.lineTo(94,36);g.stroke()});
  const geo=new THREE.CylinderGeometry(.62,.62,.14,6).rotateX(Math.PI/2),mat=new THREE.MeshBasicMaterial({map:tex,color:hdr(TH.c1,1.9)});
  const avoid=[...obstacles.map(o=>o.s),...boxes.map(b=>b.s)],far=q=>avoid.every(a=>{const d=Math.abs(ws(q-a));return Math.min(d,L-d)>26});
  const nR=Math.max(8,Math.round(L/330));for(let r=0;r<nR;r++){let s0=ws((r+.5)/nR*L+40);for(let k=0;k<12&&!far(s0)&&!far(s0+45);k++)s0=ws(s0+17);const mode=r%3,lat0=[-5,0,5][(r*7)%3];
    for(let j=0;j<6;j++){const s1=ws(s0+j*7.5),lat=mode===0?lat0:mode===1?Math.sin(j/5*Math.PI*1.5)*5.5:clamp(-6+j*2.4,-6.5,6.5);VEC.list.push({s:s1,lat,t:0,f:0,p:new V3()})}}
  VEC.im=new THREE.InstancedMesh(geo,mat,VEC.list.length);VEC.im.frustumCulled=false;WG.add(VEC.im)}
const _vo=new THREE.Object3D(),_vq=new THREE.Quaternion();
function updVectors(dt,now){if(!VEC.im||!player)return;const lapNow=player.lap|0;if(lapNow!==VEC.lap){VEC.lap=lapNow;for(const v of VEC.list){v.t=0;v.f=0}}
  const live=state==='race'&&!player.fin&&!(player.dead>0)&&!ARENA&&!TUN.on,mag=(hasMod(player,'mag2')?3.6:hasMod(player,'mag1')?2.2:1)*(1+(pilFx().mag||0)),dbl=hasMod(player,'vx2')?2:1,spin=now*.004;VEC.strT-=dt;if(VEC.strT<=0)VEC.str=0;
  VEC.list.forEach((v,i)=>{if(v.t===1){_vo.scale.setScalar(0)}else{if(v.f>0){v.f+=dt*5;v.p.lerp(player.pos,Math.min(1,v.f*v.f));_vo.position.copy(v.p);_vo.scale.setScalar(Math.max(.01,1-v.f*.6));if(v.f>=1){v.t=1;VEC.n+=dbl;hypAdd(.022);VEC.str++;VEC.strT=1.2;playS('vec7',.38,0,1+Math.min(VEC.str,10)*.05,.1);$('hVec').textContent=VEC.n;$('hVecW').classList.remove('pop');void $('hVecW').offsetWidth;$('hVecW').classList.add('pop')}}
    else{worldAt(v.s,v.lat,1.3+Math.sin(spin*1.3+i*.6)*.15,_vo.position);frame(v.s,F1);orientAt(v.s,spin+i*.35,_vo.quaternion);_vo.scale.setScalar(1);v.p.copy(_vo.position);
      if(live){let d=ws(v.s-player.s);if(d>L/2)d-=L;if(Math.abs(d)<2.6*mag&&Math.abs(v.lat-player.lat)<1.9*mag&&Math.abs(player.h||0)<4)v.f=.001}}}
    _vo.updateMatrix();VEC.im.setMatrixAt(i,_vo.matrix)});VEC.im.instanceMatrix.needsUpdate=true}
function buildObstacles(){
  pitTex=ctex(128,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(56,30,16,68);g.fillRect(30,56,68,16);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(4,4,w-8,h-8)},true);
  stripRange(PIT.s0,PIT.s1,PIT.lat,HW-.3,.07,new THREE.MeshBasicMaterial({map:pitTex,color:hdr(0x3cff9a,1.3),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4}));
  stripRange(PIT.s0,PIT.s1,PIT.lat-.25,PIT.lat,.08,new THREE.MeshBasicMaterial({color:hdr(0x3cff9a,3),side:THREE.DoubleSide}));
  const sign=ctex(512,96,(c,w,h)=>{c.font='900 54px Orbitron,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#3cff9a';c.fillText('RECHARGE  +',w/2,h/2+3)});
  const sp=new THREE.Mesh(new THREE.PlaneGeometry(9,1.7),new THREE.MeshBasicMaterial({map:sign,color:hdr(0xffffff,2),transparent:true,depthWrite:false,side:THREE.DoubleSide}));worldAt(PIT.s0+4,(PIT.lat+HW)/2,3.4,sp.position);orientAt(PIT.s0+4,Math.PI,sp.quaternion);WG.add(sp);
  const taken=[...ramps.map(r=>r.s0),...pads.map(p=>p.s),...boxes.map(b=>b.s),0,PIT.s0,PIT.s1];
  fieldTex=ctex(256,128,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=4){c.fillStyle=`rgba(255,${60+Math.random()*60|0},${80+Math.random()*60|0},${.15+.35*Math.random()})`;c.fillRect(0,y,w,1.5)}
    c.strokeStyle='rgba(255,140,170,.45)';c.lineWidth=1.5;for(let y=0;y<h+16;y+=14)for(let x=(y/14%2)*12;x<w+24;x+=24){c.beginPath();for(let k=0;k<6;k++){const a=k/6*TAU+Math.PI/6;c.lineTo(x+Math.cos(a)*7,y+Math.sin(a)*7)}c.closePath();c.stroke()}
    const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,60,90,.9)');gr.addColorStop(.12,'rgba(255,60,90,0)');gr.addColorStop(.88,'rgba(255,60,90,0)');gr.addColorStop(1,'rgba(255,60,90,.9)');c.fillStyle=gr;c.fillRect(0,0,w,h)},true);
  const fieldM=new THREE.MeshBasicMaterial({map:fieldTex,color:hdr(0xffffff,2.6),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const chrome=new THREE.MeshStandardMaterial({color:0x2a3044,metalness:1,roughness:.16}),dark=new THREE.MeshStandardMaterial({color:0x0e111a,metalness:.85,roughness:.3});
  const redG=new THREE.MeshBasicMaterial({color:hdr(0xff2a4a,4)}),beacon=new THREE.MeshBasicMaterial({color:hdr(0xff2a4a,6)});beaconMats.push(beacon);
  const ringTex=ctex(128,128,g=>{const gr=g.createRadialGradient(64,64,30,64,64,64);gr.addColorStop(0,'rgba(255,40,70,0)');gr.addColorStop(.75,'rgba(255,40,70,.55)');gr.addColorStop(.85,'rgba(255,90,120,.95)');gr.addColorStop(1,'rgba(255,40,70,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)});
  const ringM=new THREE.MeshBasicMaterial({map:ringTex,color:hdr(0xffffff,1.6),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5});
  const capG=new THREE.CapsuleGeometry(.32,2.2,6,16),beamG=new THREE.CylinderGeometry(.1,.1,6.4,12).rotateZ(Math.PI/2),sledG=new THREE.BoxGeometry(7.6,.32,1.3),hexG=new THREE.CylinderGeometry(1.15,1.45,3.6,6);
  const tiO=Math.max(0,TRACKS.indexOf(TR)),fr=(TR.ob||[.22,.45,.7,.9]).map(f=>(f+tiO*.083)%1);let kind=tiO;
  for(const f of fr){let s0=f*L;const steep=q=>[0,40,80,120].some(o=>Ub[wi(Math.round((q+o)/SP))].y<.95||inTun(q+o));for(let tries=0;tries<20&&(steep(s0)||taken.some(t=>{let d=Math.abs(ws(s0-t));return Math.min(d,L-d)<55}));tries++)s0=ws(s0+28);if(steep(s0))continue;
    if(taken.some(t=>{let d=Math.abs(ws(s0-t));return Math.min(d,L-d)<45}))continue;taken.push(s0);
    if(TR.mv||kind++%2===0){const[g,spin]=mkGate();
      WG.add(g);obstacles.push({type:'slide',s:s0,w:7,amp:HW-3.6,ph:Math.random()*TAU,sp:rnd(.55,.85)*(TR.mvs||1),lat:0,m:g,spin})}
    else{[-5,5].forEach((lat,k)=>{const[g,spin]=mkPyl();
        const o={type:'pylon',s:ws(s0+k*80),w:3,lat,m:g,spin};worldAt(o.s,lat,0,g.position);orientAt(o.s,0,g.quaternion);WG.add(g);obstacles.push(o)})}}}
const OBH=(()=>{const prism=new THREE.CylinderGeometry(.26,.36,2.7,6,1,true),tip=new THREE.ConeGeometry(.36,.7,6,1,true),obel=new THREE.CylinderGeometry(.55,1.15,3.9,6,1,true);
  const triS=new THREE.Shape([new THREE.Vector2(-.22,-.18),new THREE.Vector2(.22,-.18),new THREE.Vector2(0,.22)]);
  return{prism,prismE:new THREE.EdgesGeometry(new THREE.CylinderGeometry(.26,.36,2.7,6,3)),tip,tipE:new THREE.EdgesGeometry(new THREE.ConeGeometry(.36,.7,6)),core:new THREE.CylinderGeometry(.05,.05,2.6,8),
    base:new THREE.CylinderGeometry(.55,.7,.28,6),baseR:new THREE.TorusGeometry(.62,.03,6,6),rail:new THREE.BoxGeometry(7.6,.16,1.1),railL:new THREE.BoxGeometry(7.4,.03,.04),beam:new THREE.CylinderGeometry(.045,.045,6.4,8).rotateZ(Math.PI/2),chip:new THREE.BoxGeometry(.16,.05,.03),
    obel,obelE:new THREE.EdgesGeometry(new THREE.CylinderGeometry(.55,1.15,3.9,6,4)),pCore:new THREE.CylinderGeometry(.09,.09,3.6,8),pBase:new THREE.CylinderGeometry(1.35,1.6,.24,6),pBaseR:new THREE.TorusGeometry(1.5,.04,6,6),
    stripe:(()=>{const g=new THREE.BoxGeometry(.9,.05,.04);g.translate(0,0,.84);return g})(),warn:new THREE.ShapeGeometry(triS),
    edge:new THREE.LineBasicMaterial({color:hdr(0xff2a4a,3),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),
    fill:(k=1)=>{const m=holoShader(0xff2a4a,.9*k);m.side=THREE.DoubleSide;return m}}})();
let fieldTex=null;const beaconMats=[];
function obstLat(o,t){return o.type==='slide'?o.amp*Math.sin(t*o.sp+o.ph):o.lat}
function trackDist2D(x,z){let b=1e18,bi=0;for(let i=0;i<N;i+=4){const dx=x-P[i].x,dz=z-P[i].z,d=dx*dx+dz*dz;if(d<b){b=d;bi=i}}return[Math.sqrt(b),P[bi].y]}

function buildTrack(){
  const RPL=plates(512,1024,72,110,77),roadN=LITE?null:normalTex(512,1024,(g,w,h)=>plateH(g,RPL,w,h),.02);
  // surface
  const W=512,H=1024,ec=document.createElement('canvas');ec.width=W*2;ec.height=H*2;const eg=ec.getContext('2d');eg.scale(2,2);eg.fillStyle='#000';eg.fillRect(0,0,W,H);
  const rc=document.createElement('canvas');rc.width=W*2;rc.height=H*2;const rg=rc.getContext('2d');rg.scale(2,2);rg.fillStyle='#555';rg.fillRect(0,0,W,H);
  const surf=ctex(W*2,H*2,(g)=>{g.scale(2,2);g.fillStyle='#10131c';g.fillRect(0,0,W,H);
    for(const[x,y,a,b,u,v]of RPL){const q=11+u*15|0;g.fillStyle=`rgb(${q},${q+3},${q+11})`;g.fillRect(x+1,y+1,a-2,b-2);const gr8=v>.72&&a<66&&b<96,e=gr8?150:38+u*92|0;rg.fillStyle=`rgb(${e},${e},${e})`;rg.fillRect(x+1,y+1,a-2,b-2);if(gr8){g.fillStyle='rgba(0,0,0,.4)';for(let k=y+8;k<y+b-8;k+=6)g.fillRect(x+8,k,a-16,2.5)}}
    // worn racing lines + fine grain
    for(const cx of[W*.34,W*.66]){const gr=g.createLinearGradient(cx-52,0,cx+52,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.3)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(cx-52,0,104,H)}
    for(let i=0;i<2600;i++){g.fillStyle=`rgba(190,210,255,${Math.random()*.07})`;g.fillRect(Math.random()*W,Math.random()*H,1,rnd(2,14))}
    // recessed light slots along the seams
    for(let y=64;y<H;y+=128)for(const x of[W*.5-1]){eg.fillStyle=TH.c1;eg.globalAlpha=.34;eg.fillRect(x,y,2,18);eg.globalAlpha=1}
    for(const x of[16,W-20]){g.fillStyle='#bff6ff';g.fillRect(x,0,4,H);eg.fillStyle=TH.c1;eg.fillRect(x,0,4,H)}
    for(const x of[W/3,2*W/3])for(let y=0;y<H;y+=128){g.fillStyle='#ffd0f6';g.fillRect(x-1.5,y,3,64);eg.fillStyle=TH.c2;eg.fillRect(x-1.5,y,3,64)}
    for(let y=32;y<H;y+=256)for(const x of[60,W-60]){eg.fillStyle='#3a6cff';eg.beginPath();eg.arc(x,y,5,0,TAU);eg.fill()}},true);
  const em=new THREE.CanvasTexture(ec);em.colorSpace=THREE.SRGBColorSpace;em.wrapS=em.wrapT=THREE.RepeatWrapping;em.anisotropy=surf.anisotropy;
  const rm=new THREE.CanvasTexture(rc);rm.wrapS=rm.wrapT=THREE.RepeatWrapping;rm.anisotropy=surf.anisotropy;
  strip3W(-HW,HW,40,10,new THREE.MeshStandardMaterial({map:surf,emissiveMap:em,emissive:0xffffff,emissiveIntensity:1.5,roughnessMap:rm,roughness:.62,metalness:.88,color:0xa6b2d0,normalMap:roadN,normalScale:new THREE.Vector2(.34,.34)}));
  // bobsled walls: rounded edges rising from the road
  const wc=document.createElement('canvas');wc.width=256;wc.height=512;const wce=wc.getContext('2d');wce.fillStyle='#000';wce.fillRect(0,0,256,512);
  const WPL=plates(256,512,64,110,31),wallT=ctex(256,512,(g,w,h)=>{g.fillStyle='#0f131d';g.fillRect(0,0,w,h);for(const[x,y,a,b,u,v]of WPL){const q=11+u*17|0;g.fillStyle=`rgb(${q},${q+3},${q+12})`;g.fillRect(x+1,y+1,a-2,b-2);if(v>.72){g.fillStyle='rgba(0,0,0,.45)';for(let k=y+8;k<y+b-8;k+=6)g.fillRect(x+8,k,a-16,2.5)}}
    const line=(x,wd,col)=>{g.fillStyle=col;g.fillRect(x,0,wd,h);wce.fillStyle=col;wce.fillRect(x,0,wd,h)};line(84,3,TH.c1);line(150,3,TH.c2);line(240,10,TH.c3);
    for(let y=0;y<h;y+=64){wce.fillStyle=TH.c1;wce.fillRect(40,y,6,22);g.fillStyle=TH.c1;g.fillRect(40,y,6,22)}},true);
  const wE=new THREE.CanvasTexture(wc);wE.colorSpace=THREE.SRGBColorSpace;wE.wrapS=wE.wrapT=THREE.RepeatWrapping;wE.anisotropy=wallT.anisotropy;
  const wallN=LITE?null:normalTex(256,512,(g,w,h)=>plateH(g,WPL,w,h),.022);const wallM=new THREE.MeshStandardMaterial({map:wallT,emissiveMap:wE,emissive:0xffffff,emissiveIntensity:1.6,normalMap:wallN,normalScale:new THREE.Vector2(.5,.5),metalness:.88,roughness:.36,color:0xa8b4d0,side:THREE.DoubleSide});
  const M=12,cols=M+1,rep=Math.max(1,Math.round(L/20));
  for(const sg of[-1,1]){const NR=ROWS.length-1,pos=new Float32Array((NR+1)*cols*3),uv=new Float32Array((NR+1)*cols*2),idx=[];
    for(let i=0;i<=NR;i++){const[fr,p,r,u]=ROWS[i],v=fr/N*rep;for(let k=0;k<=M;k++){const t=k/M*TMAX,x=sg*(HW+RW*Math.sin(t)),y=RW*(1-Math.cos(t)),o=i*cols+k;pos.set([p.x+r.x*x+u.x*y,p.y+r.y*x+u.y*y,p.z+r.z*x+u.z*y],o*3);uv.set([k/M,v],o*2)}
      if(i<NR)for(let k=0;k<M;k++){const a=i*cols+k,b=a+cols;idx.push(a,b,a+1,a+1,b,b+1)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,wallM);m.receiveShadow=true;WG.add(m)}
  const bodyM=new THREE.MeshStandardMaterial({color:0x1a1f2e,metalness:.8,roughness:.4,side:THREE.DoubleSide});
  const glowM=c=>new THREE.MeshBasicMaterial({color:hdr(c,3),side:THREE.DoubleSide});
  for(const s2 of[-1,1]){strip3(s2*XMAX,s2*(XMAX+.45),YMAX,YMAX+.05,40,new THREE.MeshBasicMaterial({color:hdr(TH.c3,1.6),side:THREE.DoubleSide}),false);strip3(s2*(XMAX+.45),s2*(XMAX+.7),YMAX+.05,-.4,40,bodyM);strip3(s2*(XMAX+.7),s2*(XMAX+.7),-.4,-1.8,40,bodyM);strip3(s2*(XMAX+.72),s2*(XMAX+.72),-1.1,-1.3,40,glowM(TH.c2),false)}
  strip3(-XMAX-.7,XMAX+.7,-1.8,-1.8,40,bodyM,false);
  const o=new THREE.Object3D();
  if(!TH.noPyl){  // support pylons
  const pyl=[];for(let i=0;i<N;i+=60){if(Ub[i].y<.95)continue;const p=P[i].clone().addScaledVector(Ub[i],-1.8);pyl.push(p)}
  const pyM=new THREE.MeshStandardMaterial({color:0x1c2234,metalness:.85,roughness:.35});
  const pyG=new THREE.CylinderGeometry(1.2,2.2,1,10).translate(0,.5,0);const pyI=new THREE.InstancedMesh(pyG,pyM,pyl.length),pyRing=new THREE.InstancedMesh(new THREE.TorusGeometry(1.6,.12,6,24).rotateX(Math.PI/2),glowM(TH.c2),pyl.length*3);
  pyl.forEach((p,k)=>{o.position.set(p.x,0,p.z);o.quaternion.identity();o.scale.set(1,p.y,1);o.updateMatrix();pyI.setMatrixAt(k,o.matrix);for(let j=0;j<3;j++){o.position.set(p.x,p.y*(.25+j*.25),p.z);o.scale.set(1,1,1);o.updateMatrix();pyRing.setMatrixAt(k*3+j,o.matrix)}});pyI.userData.chk=pyRing.userData.chk=true;WG.add(pyI,pyRing);}
  // tunnels: panelled gallery (procedural wall, glass bays, real 3D ribs, collars at both ends)
  if(TR.tun){const AX=XMAX,M=44,ra=(m,sh)=>{const th=m/M*Math.PI;return[Math.cos(th)*(AX+sh),YMAX+.1+Math.sin(th)*(9.5-YMAX+sh)]},ar=[0];for(let m=1;m<=M;m++){const a=ra(m-1,0),b=ra(m,0);ar.push(ar[m-1]+Math.hypot(a[0]-b[0],a[1]-b[1]))}const AH=ar[M]/2;
    const kind={hive:1,city:1,sunset:1,jungle:1,hyper:1,amethyst:2,ice:2,corvus:2,spectral:2,magma:2,nebula:2}[TR.theme]||0;
    const wall=gl=>new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:gl,depthWrite:!gl,blending:gl?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{uT:SHT,uH:{value:AH},uK:{value:kind},uG:{value:TH.magma?0:1},uL:{value:1},uA:{value:new THREE.Color(TH.c1)},uB:{value:new THREE.Color(TH.c2)},uC:{value:new THREE.Color(TH.c3)}},defines:gl?{GLASS:1}:{},
      vertexShader:'varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vN=normal;vV=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float uT,uH,uK,uG,uL;uniform vec3 uA,uB,uC;varying vec2 vU;varying vec3 vN,vV;
      float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
      float ln(float d,float w,float a){return smoothstep(w+a,w-a*.5,d)*min(1.,w*2./max(a,1e-4));}
      void main(){float a=vU.x,s=vU.y,aa=abs(a),d=aa/uH,fa=fwidth(a),fs=fwidth(s),fw=max(fa,fs);
        float far=exp(-length(vV)*.006);vec3 V=normalize(vV),N=normalize(vN);if(dot(N,V)<0.)N=-N;float fr=pow(1.-max(dot(N,V),0.),3.);
        /* glass bays: every second span, on both shoulders of the vault */
        float bay=mod(floor(s/14.),2.),bs=mod(s,14.)-7.,mid=uH*.47,hw=uH*.2;vec2 g=abs(vec2(bs,aa-mid))-vec2(5.2,hw);float gd=length(max(g,0.))+min(max(g.x,g.y),0.)-.5;float mul=min(abs(abs(bs)-1.9),9.);float gls=uG*bay*step(gd,0.)*step(.09,mul);
        #ifdef GLASS
        if(gls<.5||uG<.5)discard;float sw=smoothstep(.5,.0,abs(fract((s+a*1.4)*.05-uT*.35)-.5)*3.);float ed=exp(gd*2.6);vec3 q=uC*(.02+fr*.16+sw*.07)+uB*ed*.16;gl_FragColor=vec4(q*far,1.);
        #else
        if(gls>.5)discard;
        /* panels: plates, honeycomb or crystal facets */
        float e=9.,id;vec2 c;float tl=0.;
        if(uK<.5){vec2 z=vec2(s/7.,a/2.6);float r=floor(z.y);z.x+=mod(r,2.)*.5;c=floor(z);vec2 f=(z-c)*vec2(7.,2.6);e=min(min(f.x,7.-f.x),min(f.y,2.6-f.y));id=h(c+3.);tl=(f.y/2.6-.5);
          float vt=step(.8,id)*step(1.,f.x)*step(f.x,6.)*step(.5,f.y)*step(f.y,2.1);tl-=vt*.7*smoothstep(.35,.65,abs(fract(f.x*2.2)-.5)*2.)*clamp(1.-fs*3.,0.,1.);}
        else if(uK<1.5){vec2 p=vec2(s,a)/2.1,r=vec2(1.7320508,1.);vec2 q1=mod(p,r)-r*.5,q2=mod(p-r*.5,r)-r*.5;vec2 q=dot(q1,q1)<dot(q2,q2)?q1:q2;c=p-q;vec2 o=abs(q);e=(.5-max(o.y,dot(o,vec2(.8660254,.5))))*2.1;id=h(floor(c*4.+.5));tl=q.y*.9;}
        else{vec2 p=vec2(s,a)/4.6;p.x+=p.y*.5;vec2 i=floor(p),f=p-i;float u=step(1.,f.x+f.y);c=i*2.+u;vec2 t=u>.5?1.-f:f;e=min(min(t.x,t.y),(1.-t.x-t.y)*.7071)*4.;id=h(c+7.);tl=(id-.5)*1.5+(u-.5)*.5;}
        float af=clamp(1.-fw*.55,0.,1.);float seam=ln(e,.07,fw)*af,bev=(smoothstep(.34,.09,e)-smoothstep(.09,.02,e))*af;
        /* lamps: crown line, two shoulder lines, running lights near the road */
        float sp=smoothstep(.82,1.,fract(s/52.-uT*1.15)),ds=abs(aa-uH*.77),dc=abs(aa-.62);
        float crown=ln(dc,.055,fa),glC=exp(-dc*2.6),side=ln(ds,.05,fa),glS=exp(-ds*2.1);
        float chv=0.;if(aa<.5){float y=fract((s-aa*1.5)/3.5-uT*2.2);chv=smoothstep(.62,.7,y)*smoothstep(1.,.94,y)*clamp(1.-fs*.5,.12,1.);}
        float lx=abs(mod(s,3.5)-1.75),lp=ln(max(lx-.55,abs(aa-uH*.94)-.07),.02,fw)*(.45+.55*step(.5,fract(s/28.-uT*1.6)));
        /* light falling on the metal */
        float rib=mod(s+7.,14.)-7.,ao=.45+.55*smoothstep(.4,2.6,abs(rib));vec3 L=uA*(exp(-aa*.34)*(.34+sp*.35))+uB*(exp(-ds*.42)*(.3+sp*.25))+uC*exp(-(uH-aa)*.7)*.2;
        vec3 base=mix(vec3(.10,.115,.15),vec3(.2,.215,.26),id);vec3 col=base*(L*2.6*(1.+tl*.55)+.05)*ao;col+=L*fr*.55*ao;col+=L*bev*.5;col*=1.-seam*.85;
        if(uK>.5&&uK<1.5)col+=uA*step(.93,id)*smoothstep(0.,.5,e)*(.16+.2*sin(uT*2.+id*90.))*af;if(uK>1.5)col+=mix(uA,uB,id)*seam*.5*(.6+.4*sin(uT*1.4+id*40.+s*.2));
        if(uG>.5)col=mix(col,uB*1.1,bay*ln(abs(gd-.12),.05,fw));
        col+=uA*(crown*(1.25+sp*1.6)+glC*.16)+uB*(side*(1.2+sp*1.6)+glS*.13)+uA*chv*.75+mix(uC,vec3(1.),.35)*lp*1.25;
        gl_FragColor=vec4(col*mix(.35,1.,far),1.);
        #endif
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
    const wM=wall(false),gM=wall(true);
    const tube=(i0,i1)=>{const st=Math.max(1,Math.round(1.6/SP)),K=[];for(let i=i0;i<i1;i+=st)K.push(i);K.push(i1);const n=K.length,pos=new Float32Array(n*(M+1)*3),uv=new Float32Array(n*(M+1)*2),idx=[];
      K.forEach((i,a)=>{const k=wi(i),p=P[k],r=Rb[k],u=Ub[k];for(let m=0;m<=M;m++){const[x,y]=ra(m,0),o=a*(M+1)+m;pos.set([p.x+r.x*x+u.x*y,p.y+r.y*x+u.y*y,p.z+r.z*x+u.z*y],o*3);uv.set([ar[m]-AH,(i-i0)*SP],o*2);if(a<n-1&&m<M){const b=o+M+1;idx.push(o,b,o+1,o+1,b,b+1)}}});
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();WG.add(new THREE.Mesh(g,wM));if(!TH.magma&&!LITE){const m=new THREE.Mesh(g,gM);m.renderOrder=3;WG.add(m)}};
    /* sweep a closed profile [offset from the wall, z] along the vault */
    const sweep=pr=>{const ps=[],ix=[],q=pr.length;for(let j=0;j<q;j++){const A=pr[j],B=pr[(j+1)%q],b0=ps.length/3;for(let m=0;m<=M;m++)for(const[o,z]of[A,B]){const[x,y]=ra(m,o);ps.push(x,y,z)}for(let m=0;m<M;m++){const v=b0+m*2;ix.push(v,v+1,v+2,v+2,v+1,v+3)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setIndex(ix);g.computeVertexNormals();return g};
    const met=new THREE.MeshStandardMaterial({color:0x141a26,metalness:.8,roughness:.5,envMapIntensity:.4,emissive:new THREE.Color(TH.c2),emissiveIntensity:.05,side:THREE.DoubleSide});
    const neo=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:SHT,uA:{value:new THREE.Color(TH.c1)},uB:{value:new THREE.Color(TH.c2)}},vertexShader:'attribute vec2 aK;varying vec2 vK;void main(){vK=aK;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'uniform float uT;uniform vec3 uA,uB;varying vec2 vK;void main(){float p=smoothstep(.82,1.,fract(vK.x/52.-uT*1.15));gl_FragColor=vec4(mix(uB,uA,vK.y)*(1.15+p*1.9),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
    const RB=[],CO=[],BM=(i,f)=>{const k=wi(i),z=T[k].clone().multiplyScalar(f||1);return new THREE.Matrix4().makeBasis(Rb[k],Ub[k],z).setPosition(P[k])};
    for(const[f0,f1]of TR.tun){let i0=Math.round(f0*N),i1=Math.round(f1*N);while(i0<i1&&Ub[wi(i0)].y<.97)i0++;while(i1>i0&&Ub[wi(i1)].y<.97)i1--;for(let i=i0;i<=i1;i++)if(Ub[wi(i)].y<.97){i1=i-1;break}if(i1-i0<40)continue;
      tube(i0,i1);TUNNELS.push([i0*SP,i1*SP]);const rib=14/SP;for(let q=1;i0+q*rib<i1-6/SP;q++)RB.push([BM(Math.round(i0+q*rib)),q*14,q%2]);CO.push([BM(i0),0],[BM(i1,-1),(i1-i0)*SP])}
    const inst=(g,mt,L2,K)=>{if(!L2.length)return;const I=new THREE.InstancedMesh(g,mt,L2.length);L2.forEach((q,i)=>I.setMatrixAt(i,q[0]));if(K)g.setAttribute('aK',new THREE.InstancedBufferAttribute(new Float32Array(L2.flatMap(q=>[q[1],q[2]||0])),2));I.frustumCulled=false;WG.add(I)};
    inst(sweep([[.5,-.75],[-.1,-.6],[-.24,-.34],[-.24,.34],[-.1,.6],[.5,.75]]),met,RB);inst(sweep([[-.25,-.07],[-.27,-.07],[-.27,.07],[-.25,.07]]),neo,RB,1);
    /* collars: a flared metal mouth with a thin double neon line */
    inst(sweep([[-.2,2.6],[-.2,-.4],[.5,-1.8],[2.1,-2.4],[2.5,-1.6],[2.3,1.2],[.6,2.6]]),met,CO);
    const c1=CO.map(q=>[q[0],q[1],1]),c0=CO.map(q=>[q[0],q[1],0]);inst(sweep([[.46,-1.78],[.6,-1.92],[.72,-1.96],[.6,-1.8]]),neo,c1,1);inst(sweep([[1.86,-2.38],[1.9,-2.44],[2.04,-2.48],[2.02,-2.36]]),neo,c0,1)}
  // start/finish: holographic gate
  {const i=0,g=new THREE.Group();basisM.makeBasis(Rb[i].clone().negate(),Ub[i],T[i]);g.quaternion.setFromRotationMatrix(basisM);g.position.copy(P[i]);const W2=XMAX+1.2,c1=TH.c1,c2=TH.c2;
   const ck=ctex(512,64,(c,w,h)=>{c.clearRect(0,0,w,h);for(let x=0;x<32;x++)for(let y=0;y<4;y++)if((x+y)%2===0){c.fillStyle='rgba(255,255,255,.9)';c.fillRect(x*16+1,y*16+1,14,14)}c.fillStyle=c1;c.globalAlpha=.9;c.fillRect(0,0,w,3);c.fillRect(0,h-3,w,3)});
   const line=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,3.2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:ck,color:hdr(c1,1.4),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));line.position.y=.05;g.add(line);
   const scan=ctex(64,256,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,w,h);for(let y=0;y<h;y+=4){c.fillStyle='rgba(255,255,255,.18)';c.fillRect(0,y,w,1)}},true);
   const curtM=new THREE.MeshBasicMaterial({map:scan,color:hdr(c1,.22),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});const curt=new THREE.Mesh(new THREE.PlaneGeometry(W2*2,9),curtM);curt.position.y=4.5+YMAX*.3;g.add(curt);
   const beamM=new THREE.MeshBasicMaterial({color:hdr(c1,3.2)});for(const sx of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,10,10),beamM);p.position.set(sx*W2,5+YMAX*.3,0);g.add(p);const tip=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,color:hdr(c1,2.5),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));tip.scale.setScalar(4);tip.position.set(sx*W2,10.1+YMAX*.3,0);g.add(tip)}
   const ban=ctex(1024,160,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle=c2;c.shadowColor=c2;c.shadowBlur=14;c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);c.font='900 74px Orbitron,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.shadowColor=c1;c.shadowBlur=22;c.fillText('NEON STRIKER',w/2,h/2+4);c.shadowBlur=0;for(let y=0;y<h;y+=4){c.fillStyle='rgba(0,0,0,.28)';c.fillRect(0,y,w,1.5)}});
   const banM=new THREE.MeshBasicMaterial({map:ban,color:hdr(0xffffff,1.6),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});for(const k of[0,1]){const bn=new THREE.Mesh(new THREE.PlaneGeometry(W2*2-1,W2*2/1024*160-1),banM);bn.position.set(0,9.4+YMAX*.3,k?.05:-.05);bn.rotation.y=k?0:Math.PI;g.add(bn)}
   const bar=new THREE.Mesh(new THREE.BoxGeometry(W2*2,.12,.12),beamM);bar.position.y=10.1+YMAX*.3;g.add(bar);
   WG.add(g);ANIM.push((dt,now)=>{scan.offset.y=(now*.00025)%1;banM.opacity=.85+.15*Math.sin(now*.02)*Math.sin(now*.0031);line.material.opacity=.75+.25*Math.sin(now*.004)})}
  // ramps
  const rampM=new THREE.MeshStandardMaterial({color:0x2a2440,metalness:.7,roughness:.3,emissive:TH.c2,emissiveIntensity:.0,side:THREE.DoubleSide});
  const rampEdge=glowM(TH.c2);
  {const okS=q=>{if(inTun(q))return false;const u=Ub[wi(Math.round(q/SP))];return u&&u.y>=.975};
    const safe=(s0,len)=>{const a=ws(s0);if(a<90||a>L-170)return false;for(let o=-40;o<=len+190;o+=6)if(!okS(ws(s0+o)))return false;const t0=T[wi(Math.round(s0/SP))],t1=T[wi(Math.round((s0+len+110)/SP))];if(t0.dot(t1)<.93)return false;for(const ob of obstacles){let d=ws(ob.s-s0+30);if(d<len+170)return false}return true};
    const keep=[];ramps.forEach((r,n)=>{let s0=r.s0,ok=false;for(let k=0;k<Math.floor(L/12);k++){const q=ws(r.s0+k*12);if(keep.some(o=>{let d=Math.abs(ws(q-o.s0));return Math.min(d,L-d)<L*.25}))continue;if(safe(q,r.len)){s0=q;ok=true;break}}if(ok){const side=n%2?1:-1;keep.push({...r,s0,lo:side>0?.4:-(HW-.4),hi:side>0?HW-.4:-.4})}});ramps=keep}
  for(const r of ramps){const k=Math.max(2,Math.round(r.len/SP)),pos=[],edge=[],i0=Math.round(r.s0/SP);const v=(j,lat,y)=>{const i=wi(i0+j),p=P[i];return[p.x+Rb[i].x*lat+Ub[i].x*y,p.y+Rb[i].y*lat+Ub[i].y*y,p.z+Rb[i].z*lat+Ub[i].z*y]};const A=r.lo,B=r.hi;mkRamp(r,v,k);
    {const sg=ctex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='900 34px Orbitron,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('BOOST ▲',w/2,h/2+2)},true);const pl=new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(B-A)*.8,Math.abs(B-A)*.2),new THREE.MeshBasicMaterial({map:sg,color:hdr(TH.c2,2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}).clone());pl.geometry.rotateX(-Math.PI/2);pl.geometry.rotateY(Math.PI);worldAt(ws(r.s0-10),(A+B)/2,.07,pl.position);orientAt(ws(r.s0-10),0,pl.quaternion);WG.add(pl)}}
  // hyper charge strips
  HSTR.length=0;if(!ARENA){const hm=hyperStripMat();const fs=[.06,.31,.56,.81];fs.forEach((f,n)=>{let s0=ws(f*L);for(let k=0;k<40;k++){const bad=ramps.some(r=>{let d=ws(s0-r.s0+40);return d<r.len+200})||pads.some(p=>{let d=Math.abs(ws(s0-p.s+5));return Math.min(d,L-d)<45})||(()=>{const u=Ub[wi(Math.round(s0/SP))];return!u||u.y<.97})();if(!bad)break;s0=ws(s0+25)}const len=34,side=n%2?1:-1,lo=side>0?1.2:-(HW-1.6),hi=side>0?HW-1.6:-1.2;HSTR.push({s0,len,lo,hi});stripRange(s0,s0+len,lo,hi,.065,hm);stripRange(s0,s0+len,lo,lo+.18,.075,hyperEdgeM());stripRange(s0,s0+len,hi-.18,hi,.075,hyperEdgeM())})}
  // boost pads
  arrowTex=ctex(64,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=9;g.lineJoin='round';for(let k=0;k<3;k++){g.beginPath();g.moveTo(8,k*44+6);g.lineTo(w/2,k*44+34);g.lineTo(w-8,k*44+6);g.stroke()}},true);
  const padM=new THREE.MeshBasicMaterial({map:arrowTex,color:hdr(0xffd02b,1.8),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
  for(const p of pads){const m=new THREE.Mesh(new THREE.PlaneGeometry(5.5,10).rotateX(-Math.PI/2),padM);worldAt(p.s,p.lat,.06,m.position);orientAt(p.s,0,m.quaternion);WG.add(m)}
  // item boxes
  const boxT=ctex(128,128,(g,w,h)=>{g.fillStyle='rgba(0,0,0,0)';g.clearRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(6,6,w-12,h-12);g.font='900 80px Orbitron,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('?',w/2,h/2+4)});
  const bm1=new THREE.MeshBasicMaterial({map:boxT,color:hdr(TH.c1,2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),bm2=bm1.clone();bm2.color=hdr(TH.c2,2);
  const core=new THREE.MeshBasicMaterial({color:hdr(0x6a5cff,.9),transparent:true,opacity:.25,blending:THREE.AdditiveBlending,depthWrite:false});
  const bG=ITG(),cG0=ITC();bm1.map=bm2.map=triTex();
  for(const f of[.06,.3,.53,.8]){const i=straightAt(f);[-7,-2.5,2.5,7].forEach((lat,k)=>{const m=new THREE.Group();m.add(new THREE.Mesh(bG,k%2?bm2:bm1),new THREE.Mesh(cG0,core));worldAt(i*SP,lat,1.6,m.position);WG.add(m);boxes.push({s:i*SP,lat,m,t:0,ph:Math.random()*6})})}
}

// ================= CITY =================
const traffic=[];let roofLights=null,holoMats=[];
function bldMat(){
  const bm=new THREE.MeshStandardMaterial({color:0x0a0d18,roughness:.32,metalness:.6,envMapIntensity:.18});
  bm.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vNO;varying float vSeed;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vNO=normal;vSeed=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);');
    const W=(TH&&TH.win?TH.win:['#59e6ff','#ff6be6','#c7d1ff','#ffcc8c']).map(c=>{const k=new THREE.Color(c);return`vec3(${k.r.toFixed(3)},${k.g.toFixed(3)},${k.b.toFixed(3)})`});sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vNO;varying float vSeed;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n#define WIN0 '+W[0]+'\n#define WIN1 '+W[1]+'\n#define WIN2 '+W[2]+'\n#define WIN3 '+W[3])
      .replace('#include <emissivemap_fragment>',`{vec3 an=abs(vNO);float top=step(.5,an.y);vec2 uv=an.x>.5?vWP.zy:vWP.xy;vec2 cs=vec2(2.2+vSeed*1.4,3.3);vec2 g=uv/cs,id=floor(g),f=fract(g),fw=fwidth(g);
        float far=clamp(max(fw.x,fw.y)*2.2-.35,0.,1.);vec2 aa=fw*1.1+.002,wsz=vec2(.6+vSeed*.2,.5);
        float wx=smoothstep(.5-wsz.x*.5-aa.x,.5-wsz.x*.5+aa.x,f.x)*(1.-smoothstep(.5+wsz.x*.5-aa.x,.5+wsz.x*.5+aa.x,f.x));
        float wy=smoothstep(.5-wsz.y*.5-aa.y,.5-wsz.y*.5+aa.y,f.y)*(1.-smoothstep(.5+wsz.y*.5-aa.y,.5+wsz.y*.5+aa.y,f.y));
        float band=step(hh(vec2(id.y,vSeed*91.)),.18),dens=.08+vSeed*.22,lit=step(hh(id+vSeed*57.3),dens+band*.6);
        vec3 tint=vSeed<.33?WIN0:vSeed<.66?WIN1:WIN2;vec3 pal=hh(id*1.7+vSeed)<.55?WIN3:tint;
        vec3 wc=pal*lit*(.5+.9*hh(id+3.1))*wx*wy;vec3 avg=mix(vec3(1.,.8,.55),tint,.45)*(dens+.06)*wsz.x*wsz.y*.9;wc=mix(wc,avg,far)*(1.-top);
        float ex=abs(fract(vWP.y/42.)-.5)-.488,edge=smoothstep(-fwidth(vWP.y/42.),fwidth(vWP.y/42.),ex)*step(.62,vSeed)*(1.-top);wc+=tint*edge*.9;
        float slab=(1.-smoothstep(.04,.1+aa.y,abs(f.y-.02)))+(1.-smoothstep(.03,.08+aa.x,abs(f.x-.02)))*step(.45,vSeed);slab*=(1.-far)*(1.-top);
        float base=exp(-max(vWP.y,0.)*.055)*(1.-top);wc+=tint*base*(.10+.10*step(.5,fract(uv.x/9.+vSeed)));
        wc+=tint*slab*.018;totalEmissiveRadiance+=wc*1.7;diffuseColor.rgb*=mix(1.,.5,wx*wy*(1.-far));diffuseColor.rgb+=vec3(.05,.055,.075)*slab;}`)};
  return bm}
function buildCity(){const CW=CU();
  const o=new THREE.Object3D();
  // ground grid
  const grid=ctex(768,443,(g,w,h)=>{g.fillStyle='#030308';g.fillRect(0,0,w,h);const r=64,s3=Math.sqrt(3),C=TH.grid||'#7a2bff';let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
    const hx=(cx,cy,rr)=>{g.beginPath();for(let k=0;k<=6;k++){const a=k/6*TAU,x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;k?g.lineTo(x,y):g.moveTo(x,y)}};
    const cells=[];for(let c=0;c<8;c++)for(let rw=0;rw<4;rw++)cells.push([c*1.5*r,(rw+.5*(c&1))*s3*r,rn(),rn()]);
    for(const[x0,y0,u,v]of cells)for(const ox of[-w,0,w])for(const oy of[-h,0,h]){const x=x0+ox,y=y0+oy;if(x<-r||x>w+r||y<-r||y>h+r)continue;
      if(u>.72){hx(x,y,r*.9);g.fillStyle=C;g.globalAlpha=.05+(u-.72)*.35;g.fill()}
      g.globalAlpha=1;g.strokeStyle=C;g.shadowColor=C;g.shadowBlur=3;g.lineWidth=1;hx(x,y,r*.96);g.stroke();
      g.shadowBlur=0;g.globalAlpha=.15;g.lineWidth=.6;hx(x,y,r*.66);g.stroke();
      if(v>.55){g.globalAlpha=.7;g.fillStyle=C;g.fillRect(x-2.5,y-2.5,5,5)}
      if(v<.18){g.globalAlpha=.45;g.lineWidth=1.4;g.beginPath();g.moveTo(x-r*.4,y);g.lineTo(x+r*.4,y);g.stroke()}}
    g.globalAlpha=1},true);grid.repeat.set(8000/58,8000/(58*443/768));
  const gm=new THREE.Mesh(new THREE.PlaneGeometry(8000,8000).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:grid,emissiveMap:grid,emissive:0xffffff,emissiveIntensity:1.2,roughness:.35,metalness:.6}));gm.receiveShadow=false;if(ARENA)gm.position.y=-3;if(CW&&TR.theme!=='matrix'&&TR.theme!=='corvus')gm.visible=false;WG.add(gm);
  // buildings: glass towers with procedural, resolution-independent windows
  const bm=bldMat();
  const blds=[],strips=[],roofs=[],crowns=[];
  const FOR=(TH.bld==='shard'||CW)&&!LITE&&!ARENA;GEOR.length=0;
  const NB=FOR?0:LITE?320:opt.q?1600:1000;for(let k=0;k<NB*3&&blds.length<NB;k++){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*1500,x=-40+Math.cos(a)*r,z=-180+Math.sin(a)*r;if(cityEx&&cityEx(x,z))continue;const[d,ty]=trackDist2D(x,z);if(d<36)continue;
    const w=rnd(14,40),dd=rnd(14,40);let h=rnd(25,90)+Math.pow(Math.random(),3)*260;if(d<110)h=Math.min(h,ty-14-(110-d)*.05);if(h<12)continue;blds.push([x,0,z,w,h,dd]);
    if(h>70&&Math.random()<.65){const h2=h*rnd(.18,.4);blds.push([x,h,z,w*rnd(.55,.75),h2,dd*rnd(.55,.75)]);if(Math.random()<.5)blds.push([x,h+h2,z,w*.3,h2*.5,dd*.3]);roofs.push([x,h+h2*1.5+2,z])}else roofs.push([x,h+1.5,z]);
    if(Math.random()<.25)strips.push([x+w/2*(Math.random()<.5?-1:1),z+dd/2*(Math.random()<.5?-1:1),h,k%3]);if(Math.random()<.22)crowns.push([x,h-1.2,z,w+.6,dd+.6,k%3])}
  const BS=TH.bld||'box',bgeo=BS==='hex'?new THREE.CylinderGeometry(.55,.55,1,6).translate(0,.5,0):BS==='shard'?new THREE.CylinderGeometry(0,.6,1,5).translate(0,.5,0):BS==='bulb'?new THREE.LatheGeometry([[0,0],[.36,0],[.44,.22],[.3,.5],[.52,.76],[.26,.97],[0,1]].map(([x,y])=>new THREE.Vector2(x,y)),10):BS==='monolith'?new THREE.CylinderGeometry(.34,.52,1,4).rotateY(Math.PI/4).translate(0,.5,0):BS==='spike'?new THREE.LatheGeometry([[0,0],[.52,0],[.52,.42],[.32,.5],[.24,.84],[0,1]].map(([x,y])=>new THREE.Vector2(x,y)),8):BS==='pillar'?new THREE.CylinderGeometry(.4,.52,1,12).translate(0,.5,0):new THREE.BoxGeometry(1,1,1).translate(0,.5,0);if(BS!=='box'&&BS!=='hex')crowns.length=0;
  const bmesh=new THREE.InstancedMesh(bgeo,bm,blds.length);blds.forEach((b,i)=>{o.position.set(b[0],b[1],b[2]);o.rotation.set(0,0,0);o.scale.set(b[3],b[4],b[5]);o.updateMatrix();bmesh.setMatrixAt(i,o.matrix)});WG.add(bmesh);
  const neonCols=TH.neon||[0x00e5ff,0xff2bd6,0x8b2dff],c=new THREE.Color();
  const sm=new THREE.InstancedMesh(new THREE.BoxGeometry(.7,1,.7).translate(0,.5,0),new THREE.MeshBasicMaterial({color:hdr(0xffffff,1.6)}),strips.length);
  strips.forEach((s2,i)=>{o.position.set(s2[0],0,s2[1]);o.scale.set(1,s2[2],1);o.updateMatrix();sm.setMatrixAt(i,o.matrix);sm.setColorAt(i,c.set(neonCols[s2[3]]))});WG.add(sm);
  const cm=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:hdr(0xffffff,1.4)}),crowns.length);
  crowns.forEach((s2,i)=>{o.position.set(s2[0],s2[1],s2[2]);o.scale.set(s2[3],.45,s2[4]);o.updateMatrix();cm.setMatrixAt(i,o.matrix);cm.setColorAt(i,c.set(neonCols[s2[5]]))});WG.add(cm);
  try{if(CW);else if(FOR)buildForest();else cityExtras(blds)}catch(e){console.warn('extras',e)}
  {// neon glow on the ground around every building
    const gb=blds.filter(b=>b[1]===0),n=gb.length,pad=9,fk=BS==='box'?.5:.53,rk=BS==='box'?.12:.95,aS=new Float32Array(n*3),aC=new Float32Array(n*3);
    const pg=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
    const gm2=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,uniforms:{uFd:{value:(TH.fog&&TH.fog[1])||.0011},uT:SHT},
      vertexShader:'attribute vec3 aS;attribute vec3 aC;varying vec2 vQ;varying vec3 vS,vC;varying float vF;void main(){vS=aS;vC=aC;vQ=(uv-.5)*2.*(aS.xy+'+pad.toFixed(1)+');vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);vF=-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform float uFd,uT;varying vec2 vQ;varying vec3 vS,vC;varying float vF;void main(){float r=min(vS.x,vS.y)*vS.z;vec2 q=abs(vQ)-(vS.xy-r);float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;float ol=exp(-d*d*2.2);float hl=d>0.?exp(-d*.38)*.8:exp(d*1.5)*.35;float fd=exp(-vF*uFd*1.15);float e=smoothstep('+pad.toFixed(1)+',6.,d);float pu=.85+.15*sin(uT*1.6+vS.x*.7+vS.y);vec3 col=vC*(ol*1.6+hl)*e*fd*pu;gl_FragColor=vec4(col,1.);}'});
    const gi=new THREE.InstancedMesh(pg,gm2,n);gb.forEach((b,i)=>{const hx2=b[3]*fk,hz2=b[5]*fk;o.position.set(b[0],.14,b[2]);o.rotation.set(0,0,0);o.scale.set(2*(hx2+pad),1,2*(hz2+pad));o.updateMatrix();gi.setMatrixAt(i,o.matrix);aS[i*3]=hx2;aS[i*3+1]=hz2;aS[i*3+2]=rk;c.set(neonCols[(i*7)%neonCols.length]);aC[i*3]=c.r*.9;aC[i*3+1]=c.g*.9;aC[i*3+2]=c.b*.9});
    pg.setAttribute('aS',new THREE.InstancedBufferAttribute(aS,3));pg.setAttribute('aC',new THREE.InstancedBufferAttribute(aC,3));gi.frustumCulled=false;gi.renderOrder=1;WG.add(gi)}
  const rp=new Float32Array(roofs.length*3);roofs.forEach((r,i)=>rp.set(r,i*3));const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(rp,3));
  roofLights=new THREE.Points(rg,new THREE.PointsMaterial({map:puff,size:4,color:hdr(0xff2a3a,2),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));WG.add(roofLights);
  // holo billboards
  const words=['HYPER','NOVA','PULSE','WARP','VOLT','SYNTH','NÉO','WARTEK'];
  if(!cityEx&&LITE)for(let k=0;k<16;k++){const i=wi(Math.round(k/16*N)+60),s=k%2?1:-1,p=P[i].clone().addScaledVector(Rb[i],s*rnd(45,70));p.y=P[i].y+rnd(4,22);
    const w=words[k%words.length],col=k%2?TH.c2:TH.c1,t=ctex(512,192,(g,W,H)=>{g.fillStyle='rgba(0,0,0,0)';g.clearRect(0,0,W,H);g.strokeStyle=col;g.lineWidth=6;g.strokeRect(6,6,W-12,H-12);g.font='900 100px Orbitron,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(w,W/2,H/2+6);for(let y=0;y<H;y+=4){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y,W,1)}});
    const mt=new THREE.MeshBasicMaterial({map:t,color:hdr(0xffffff,2.2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});holoMats.push(mt);
    const b=new THREE.Mesh(new THREE.PlaneGeometry(26,9.75),mt);b.position.copy(p);b.lookAt(P[i].x,p.y,P[i].z);WG.add(b)}
  // flying traffic
  for(let l=0;l<6;l++){const n=70,pos=new Float32Array(n*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const pts=new THREE.Points(g,new THREE.PointsMaterial({map:puff,size:3.5,color:hdr(l%2?0xffffff:0xff4060,2.5),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));WG.add(pts);
    traffic.push({g,pos,n,r:rnd(500,1300),y:rnd(90,220),sp:(l%2?1:-1)*rnd(.012,.03),ph:Math.random()*TAU,cx:rnd(-200,100),cz:rnd(-300,0)})}
}

// ================= THEMES & WORLD =================
const WG=new THREE.Group();scene.add(WG);const ANIM=[];let cityEx=null;
const v3c=a=>new THREE.Color().setRGB(a[0],a[1],a[2]);
const THEMES={
 city:{c1:'#00e5ff',c2:'#ff2bd6',c3:'#7ff3ff',fog:[0x1d0b34,.0012],hemi:[0x4a62ff,0xff2bd6,.45],moon:[0xa8b8ff,1.6],
   sky:{B0:[.022,.007,.05],B1:[.003,.002,.012],Hz:[.42,.06,.34],Hz2:[.3,.09,.135],N1:[.3,.06,.55],N2:[.95,.15,.6],N3:[.15,.25,.8],neb:.75,below:0,star:1,sun:[0,0,0,0]},build:()=>{buildSky();buildCity()}},
 ocean:{c1:'#00f0ff',c2:'#3d7bff',c3:'#9ffcff',fog:[0x0b1430,.00085],hemi:[0x3d8bff,0xff3cae,.5],moon:[0xffb0d8,1.4],
   sky:{B0:[.05,.02,.09],B1:[.004,.006,.025],Hz:[.75,.16,.45],Hz2:[1,.45,.35],N1:[.08,.12,.45],N2:[.2,.6,.95],N3:[.7,.15,.7],neb:.45,below:0,star:.8,sun:[.12,.055,-1,.17]},sc1:[1,.86,.3],sc2:[1,.1,.6],build:buildOcean},
 space:{c1:'#b14dff',c2:'#00e5ff',c3:'#e3b8ff',fog:[0x07041a,.00035],hemi:[0x6a4dff,0x00b8d4,.55],moon:[0xd8c8ff,1.7],noPyl:true,
   sky:{B0:[.006,.003,.022],B1:[.002,.001,.01],Hz:[0,0,0],Hz2:[0,0,0],N1:[.25,.05,.6],N2:[.95,.12,.65],N3:[.05,.55,.8],neb:1.25,below:1,star:1.5,sun:[0,0,0,0]},build:()=>{buildSky();buildSpace()}},
 desert:{c1:'#ff8a1e',c2:'#ff2bd6',c3:'#ffd08a',fog:[0x2a0b2c,.0009],hemi:[0xff6a9e,0x6a2bff,.55],moon:[0xffc0a0,1.5],
   sky:{B0:[.09,.015,.09],B1:[.012,.004,.035],Hz:[.95,.2,.4],Hz2:[1,.55,.25],N1:[.35,.06,.5],N2:[.9,.2,.5],N3:[.4,.15,.7],neb:.35,below:0,star:.7,sun:[-.25,.07,-1,.21]},sc1:[1,.9,.35],sc2:[1,.12,.55],build:buildDesert},
 sunset:{c1:'#ff8a1e',c2:'#ff2bd6',c3:'#ffd08a',grid:'#ff5a2b',neon:[0xff8a1e,0xff2bd6,0xffd02b],fog:[0x2a0b22,.0011],hemi:[0xff6a5e,0x6a2bff,.55],moon:[0xffc0a0,1.5],
   sky:{B0:[.12,.03,.08],B1:[.02,.005,.03],Hz:[1,.35,.2],Hz2:[1,.6,.3],N1:[.5,.1,.4],N2:[1,.3,.4],N3:[.4,.1,.6],neb:.3,below:0,star:.4,sun:[0,.05,-1,.24]},sc1:[1,.7,.3],sc2:[1,.15,.45],build:()=>{buildSky();buildCity()}},
 matrix:{c1:'#2bff88',c2:'#00e5ff',c3:'#b8ffd8',grid:'#14ff7a',neon:[0x2bff88,0x00e5ff,0xb8ff2b],fog:[0x021a10,.0013],hemi:[0x2bff88,0x0a4030,.5],moon:[0xb8ffd8,1.5],
   sky:{B0:[0,.03,.015],B1:[0,.006,.004],Hz:[.05,.4,.2],Hz2:[.02,.25,.15],N1:[.02,.3,.15],N2:[.1,.9,.5],N3:[0,.5,.6],neb:.6,below:0,star:.8,sun:[0,0,0,0]},build:()=>{buildSky();buildCity()}},
 ice:{c1:'#bff9ff',c2:'#4da3ff',c3:'#ffffff',fog:[0x0d1a2e,.0011],hemi:[0x9fd8ff,0x5a4dff,.6],moon:[0xe0f4ff,1.7],
   sky:{B0:[.03,.06,.12],B1:[.005,.01,.03],Hz:[.35,.6,.8],Hz2:[.5,.8,.9],N1:[.05,.5,.4],N2:[.2,.9,.6],N3:[.4,.3,.9],neb:.8,below:0,star:1,sun:[.2,.04,-1,.12]},sc1:[.8,.95,1],sc2:[.3,.6,1],build:buildOcean},
 nebula:{c1:'#ff3c3c',c2:'#ff9a2b',c3:'#ffc0a8',fog:[0x1a0406,.0004],hemi:[0xff4d3c,0x6a2bff,.55],moon:[0xffc8b0,1.7],noPyl:true,
   sky:{B0:[.03,.003,.006],B1:[.01,.001,.003],Hz:[0,0,0],Hz2:[0,0,0],N1:[.6,.05,.1],N2:[1,.4,.1],N3:[.5,.05,.4],neb:1.4,below:1,star:1.3,sun:[0,0,0,0]},build:()=>{buildSky();buildSpace()}},
 magma:{magma:1,c1:'#ff3c1e',c2:'#ffb02b',c3:'#ffd0a0',fog:[0x2a0606,.0011],hemi:[0xff4a2a,0x3a0b2c,.55],moon:[0xffa080,1.4],
   sky:{B0:[.12,.01,.02],B1:[.02,.002,.005],Hz:[1,.15,.05],Hz2:[1,.4,.1],N1:[.4,.03,.05],N2:[1,.25,.1],N3:[.4,.05,.2],neb:.4,below:0,star:.5,sun:[.2,.06,-1,.26]},sc1:[1,.5,.2],sc2:[1,.1,.1],build:buildMagma},
 hyper:{c1:'#ffd02b',c2:'#00e5ff',c3:'#fff2b8',fog:[0x0a0818,.0004],hemi:[0xffc02b,0x00b8d4,.55],moon:[0xfff2c8,1.8],noPyl:true,
   sky:{B0:[.01,.008,.02],B1:[.003,.002,.008],Hz:[0,0,0],Hz2:[0,0,0],N1:[.5,.4,.05],N2:[.2,.8,1],N3:[.9,.6,.1],neb:1.1,below:1,star:1.6,sun:[0,0,0,0]},build:()=>{buildSky();buildSpace()}},
 arena:{c1:'#00e5ff',c2:'#ff2bd6',c3:'#7ff3ff',fog:[0x1d0b34,.001],hemi:[0x4a62ff,0xff2bd6,.6],moon:[0xa8b8ff,1.8],
   sky:{B0:[.022,.007,.05],B1:[.003,.002,.012],Hz:[.42,.06,.34],Hz2:[.3,.09,.135],N1:[.3,.06,.55],N2:[.95,.15,.6],N3:[.15,.25,.8],neb:.75,below:0,star:1,sun:[0,0,0,0]},build:()=>{buildSky();buildArena()}}};
let envTex=null,envRT=null;
function makeEnv(th){const envS=new THREE.Scene();envS.add(new THREE.Mesh(new THREE.SphereGeometry(100,32,16),skyMat));
  const pg=new THREE.PlaneGeometry(1,1);for(let k=0;k<46;k++){const a=(k+Math.random()*.7)/46*TAU,m=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({color:hdr(k%5===0?0xffffff:k%2?th.c1:th.c2,rnd(1.6,4.2)),side:THREE.DoubleSide}));m.scale.set(rnd(1.2,4),rnd(9,34),1);m.position.set(Math.cos(a)*80,m.scale.y/2-6+rnd(0,8),Math.sin(a)*80);m.lookAt(0,m.position.y,0);envS.add(m)}
  const top=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshBasicMaterial({color:hdr(0x6a7dff,.6),side:THREE.DoubleSide}));top.position.y=70;top.rotation.x=Math.PI/2;envS.add(top);
  const pm=new THREE.PMREMGenerator(renderer);if(envRT)envRT.dispose();envRT=pm.fromScene(envS,.04);envTex=envRT.texture;pm.dispose();scene.environment=LITE?null:envTex;scene.environmentIntensity=.55;envS.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==skyMat)o.material.dispose()})}
// Android may drop the WebGL context when the app goes to background: GPU-generated textures (environment reflections) come back black
let ctxLost=false;
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();ctxLost=true},false);
renderer.domElement.addEventListener('webglcontextrestored',()=>{setTimeout(restoreGL,50)},false);
function restoreGL(){ctxLost=false;try{if(TH)makeEnv(TH)}catch(e){}try{resize();const sz=renderer.getDrawingBufferSize(new THREE.Vector2());if(smaa)smaa.setSize(sz.x,sz.y)}catch(e){}try{prewarm()}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(()=>{const gl=renderer.getContext();if(!gl.isContextLost()&&(ctxLost||true))restoreGL()},400)});
function applyTheme(th){const u=skyMat.uniforms,s=th.sky;for(const k of['B0','B1','Hz','Hz2','N1','N2','N3'])u['u'+k].value.copy(v3c(s[k]));u.uNeb.value=s.neb;u.uBelow.value=s.below;u.uStarK.value=s.star;u.uSun.value.set(...s.sun);
  u.uSC1.value.copy(v3c(th.sc1||[1,.9,.4]));u.uSC2.value.copy(v3c(th.sc2||[1,.2,.6]));
  scene.fog.color.set(th.fog[0]);scene.fog.density=th.fog[1];hemi.color.set(th.hemi[0]);hemi.groundColor.set(th.hemi[1]);hemi.intensity=th.hemi[2];moon.color.set(th.moon[0]);moon.intensity=th.moon[1];makeEnv(th)}
function disposeWorld(){const seen=new Set();WG.traverse(o=>{if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose()}const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
    for(const m of ms){if(seen.has(m))continue;seen.add(m);for(const k of['map','emissiveMap','roughnessMap','normalMap','metalnessMap','alphaMap'])if(m[k]&&m[k]!==glowTex&&m[k]!==puff&&!seen.has(m[k])){seen.add(m[k]);m[k].dispose()}m.dispose()}});
  WG.clear();VEC.im=null;VEC.list.length=0;boxes.length=obstacles.length=TUNNELS.length=LAVA.length=gates.length=traffic.length=holoMats.length=beaconMats.length=ANIM.length=covers.length=0;roofLights=planetAtm=pitTex=fieldTex=arrowTex=barrierTex=null;cityEx=null}
Object.assign(THEMES,{
 hive:{c1:'#ffb43a',c2:'#ff6a1a',c3:'#ffe0a0',grid:'#ffae2b',neon:[0xffb43a,0xff6a1a,0xffe066],bld:'hex',win:['#ffb43a','#ff7a1a','#ffe066','#ffd08a'],fog:[0x1e1002,.0011],hemi:[0xffb43a,0x6a2b00,.5],moon:[0xffd8a0,1.5],
   sky:{B0:[.08,.04,.01],B1:[.012,.006,.002],Hz:[.95,.5,.1],Hz2:[1,.7,.2],N1:[.4,.2,.05],N2:[.9,.5,.1],N3:[.6,.3,.05],neb:.45,below:0,star:.6,sun:[.1,.06,-1,.2]},sc1:[1,.85,.3],sc2:[1,.45,.1],build:()=>{buildSky();buildCity()}},
 jungle:{c1:'#7dff3a',c2:'#2bffb0',c3:'#d8ffb8',grid:'#4dff2b',neon:[0x7dff3a,0x2bffb0,0xd4ff2b],bld:'bulb',win:['#7dff3a','#2bffb0','#d4ff2b','#b8ff8a'],fog:[0x041a08,.0013],hemi:[0x7dff3a,0x0a3a20,.5],moon:[0xd8ffb8,1.5],
   sky:{B0:[.01,.06,.03],B1:[.002,.012,.006],Hz:[.2,.7,.25],Hz2:[.5,.9,.3],N1:[.05,.4,.2],N2:[.3,.9,.5],N3:[.1,.6,.4],neb:.7,below:0,star:.6,sun:[0,0,0,0]},build:()=>{buildSky();buildCity()}},
 amethyst:{c1:'#b46bff',c2:'#ff6bd6',c3:'#e0c4ff',grid:'#9b4dff',neon:[0xb46bff,0xff6bd6,0x6b7dff],bld:'shard',win:['#c88bff','#ff8be6','#8b9bff','#e0c4ff'],fog:[0x12061e,.0011],hemi:[0xb46bff,0x3a0a5a,.55],moon:[0xe0c4ff,1.6],
   sky:{B0:[.05,.015,.09],B1:[.008,.003,.02],Hz:[.6,.2,.9],Hz2:[.9,.4,.9],N1:[.3,.06,.6],N2:[.8,.3,.95],N3:[.4,.2,.9],neb:.9,below:0,star:1,sun:[0,0,0,0]},build:()=>{buildSky();buildCity()}},
 runic:{c1:'#2bff8c',c2:'#ffd21a',c3:'#c8ffb0',grid:'#2bff8c',neon:[0x2bff8c,0xffd21a,0x8cff2b],bld:'monolith',win:['#2bff8c','#ffd21a','#8cff2b','#fff0a0'],fog:[0x061408,.0012],hemi:[0x2bff8c,0x3a2a00,.5],moon:[0xfff0b0,1.5],
   sky:{B0:[.02,.05,.03],B1:[.004,.01,.006],Hz:[.3,.6,.2],Hz2:[.8,.7,.2],N1:[.1,.4,.2],N2:[.6,.8,.2],N3:[.2,.5,.3],neb:.6,below:0,star:.9,sun:[-.3,.08,-1,.16]},sc1:[1,.9,.4],sc2:[.4,1,.6],build:()=>{buildSky();buildCity()}},
 corvus:{c1:'#ffc83a',c2:'#ff7a1a',c3:'#fff0c0',grid:'#c8a640',neon:[0xffc83a,0xc8a640,0xff7a1a],bld:'spike',win:['#ffc83a','#ffe08a','#ff9a3a','#c8a640'],fog:[0x0a0804,.0012],hemi:[0xc8a640,0x1a1004,.45],moon:[0xfff0c0,1.4],
   sky:{B0:[.02,.015,.01],B1:[.003,.002,.002],Hz:[.4,.3,.1],Hz2:[.6,.4,.15],N1:[.2,.15,.05],N2:[.5,.35,.1],N3:[.3,.2,.1],neb:.35,below:0,star:1.1,sun:[.25,.05,-1,.1]},sc1:[1,.9,.6],sc2:[1,.6,.2],build:()=>{buildSky();buildCity()}},
 spectral:{c1:'#cfe8ff',c2:'#7fb8ff',c3:'#ffffff',grid:'#9fd0ff',neon:[0xcfe8ff,0x7fb8ff,0xb8a0ff],bld:'pillar',win:['#cfe8ff','#7fb8ff','#b8a0ff','#ffffff'],fog:[0x060a18,.001],hemi:[0x9fd0ff,0x2a2a6a,.55],moon:[0xe6f4ff,1.7],
   sky:{B0:[.02,.03,.07],B1:[.004,.006,.016],Hz:[.3,.45,.8],Hz2:[.5,.6,.9],N1:[.2,.3,.7],N2:[.5,.7,1],N3:[.4,.3,.9],neb:1.1,below:1,star:1.3,sun:[0,0,0,0]},build:()=>{buildSky();buildCity()}}});
/* ---------- road corridor: nothing of the scenery may stand inside the space where ships and camera travel ---------- */
const COR={g:null,c:26},corK=(a,b,c)=>((a+512)*1024+b+512)*1024+c+512;
function corInit(){const m=COR.g=new Map(),c=COR.c;for(let i=0;i<N;i++){const p=P[i],k=corK(Math.floor(p.x/c),Math.floor(p.y/c),Math.floor(p.z/c));let a=m.get(k);if(!a)m.set(k,a=[]);a.push(i)}}
const corPro=l=>{l=Math.abs(l);return l<HW?0:RW*(1-Math.cos(Math.asin(Math.min(1,(l-HW)/RW))))};
/* depth inside the corridor (0 = outside), index of the road slice in corAt */
let corAt=-1,corLat=0,corUp=0;function corIn(x,y,z,mg=0,H=11){const c=COR.c,a=Math.floor(x/c),b=Math.floor(y/c),d=Math.floor(z/c);
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const l=COR.g.get(corK(a+i,b+j,d+k));if(!l)continue;for(const n of l){const p=P[n],dx=x-p.x,dy=y-p.y,dz=z-p.z,t=T[n];if(Math.abs(dx*t.x+dy*t.y+dz*t.z)>SP*.55)continue;const r=Rb[n],u=Ub[n],la=dx*r.x+dy*r.y+dz*r.z;if(Math.abs(la)>XMAX+mg)continue;const up=dx*u.x+dy*u.y+dz*u.z;if(up<corPro(la)+.45||up>H+mg||(up>7.8&&Math.abs(la)>11.5))continue;/* street lamps lean over the edge */corAt=n;corLat=la;corUp=up;return true}}return false}
/* sample points of a geometry, no further apart than st, one per small cell */
function corPts(g,st){const p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count,S=new Map(),q=1/(st*.8),K0=2048,A=new V3(),B=new V3(),C=new V3(),v=new V3();const put=()=>{const k=((Math.round(v.x*q)+K0)*4096+Math.round(v.y*q)+K0)*4096+Math.round(v.z*q)+K0;if(!S.has(k))S.set(k,[v.x,v.y,v.z])};
  for(let i=0;i+2<n;i+=3){const f=j=>ix?ix.getX(i+j):i+j;A.fromBufferAttribute(p,f(0));B.fromBufferAttribute(p,f(1));C.fromBufferAttribute(p,f(2));const m=Math.min(60,Math.ceil(Math.max(A.distanceTo(B),B.distanceTo(C),C.distanceTo(A))/st));for(let a=0;a<=m;a++)for(let b=0;b<=m-a;b++){const s=m?a/m:0,t=m?b/m:0;v.set(A.x+(B.x-A.x)*s+(C.x-A.x)*t,A.y+(B.y-A.y)*s+(C.y-A.y)*t,A.z+(B.z-A.z)*s+(C.z-A.z)*t);put()}}return[...S.values()]}
/* safety net after a world is built: an instanced piece that enters the corridor is taken away */
function clearRoad(kids,own){if(ARENA||!N)return 0;corInit();const t0=performance.now();let nb=0;const M=new THREE.Matrix4(),v=new V3(),Z=new THREE.Matrix4().makeScale(0,0,0),near=(p,r)=>{const R=r+20,r2=R*R;for(let i=0;i<N;){const d2=P[i].distanceToSquared(p);if(d2<r2)return true;i+=Math.max(4,Math.floor((Math.sqrt(d2)-R)/SP*.98))}return false};
  WG.updateMatrixWorld(true);for(const root of kids)root.traverse(q=>{if(!q.isInstancedMesh||q.userData.road||own.has(q))return;const g=q.geometry;if(!g.attributes.position||g.attributes.position.isInstancedBufferAttribute)return;if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere,ca=new Map();let ch=0;
    for(let i=0;i<q.count;i++){q.getMatrixAt(i,M);M.premultiply(q.matrixWorld);const s=M.getMaxScaleOnAxis();if(s<1e-4)continue;v.copy(bs.center).applyMatrix4(M);if(!near(v,bs.radius*s))continue;const st=Math.pow(2,Math.floor(Math.log2(2.6/s)));let L2=ca.get(st);if(!L2)ca.set(st,L2=corPts(g,Math.max(st,bs.radius/26)));for(const p of L2){v.set(p[0],p[1],p[2]).applyMatrix4(M);if(corIn(v.x,v.y,v.z,.3)){q.setMatrixAt(i,Z);ch++;nb++;break}}}
    if(ch)q.instanceMatrix.needsUpdate=true});COR.t=performance.now()-t0;COR.n=nb;return nb}
async function loadWorld(def,prog){disposeWorld();setTrack(def);TH=THEMES[def.theme];applyTheme(TH);
  const st=async(l,f,fn)=>{if(prog){await step(l,f,fn)}else fn()};
  if(!ARENA){await st('Tracé du circuit',.2,buildTrack);await st('Pose des obstacles',.32,buildObstacles);buildVectors()}const ROAD=new Set(WG.children.filter(c=>!c.userData.chk));
  await st('Construction du décor',.42,TH.build);if(CU()){try{wReset();({ice:buildFjord,desert:buildEgypt,matrix:buildMatrix,runic:buildRunic,corvus:buildCitadel,spectral:buildVoid,nebula:buildScarlet,magma:()=>{}})[def.theme]()}catch(e){console.warn('world',e)}}try{buildExtras(def)}catch(e){console.warn('extras',e)}try{buildEgg(def)}catch(e){console.warn('egg',e)}try{buildAds(def)}catch(e){console.warn('ads extras',e)}try{clearRoad(WG.children.filter(c=>!ROAD.has(c)&&!c.userData.keep),ROAD)}catch(e){console.warn('extras clear',e)}mapBounds();loadedId=def.id}

// --------- shared decor helpers ---------
function neonFrameTex(col,bg='#0b0f1a',lines=1){return ctex(256,256,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=col;g.lineWidth=10;g.shadowColor=col;g.shadowBlur=14;g.strokeRect(8,8,w-16,h-16);if(lines){g.lineWidth=3;g.globalAlpha=.45;for(let y=56;y<h-30;y+=48){g.beginPath();g.moveTo(26,y);g.lineTo(w-26,y);g.stroke()}g.globalAlpha=1}})}
function emisMat(tex,base=0x8090b0,k=1.6){return new THREE.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:k,color:base,metalness:.75,roughness:.35})}
function trackNear3D(p,r){const r2=r*r;for(let i=0;i<N;i+=5){if(P[i].distanceToSquared(p)<r2)return true}return false}
function instBld(list,mat){const o=new THREE.Object3D(),m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),mat,list.length);list.forEach((b,i)=>{o.position.set(b[0],b[1],b[2]);o.rotation.set(0,b[6]||0,0);o.scale.set(b[3],b[4],b[5]);o.updateMatrix();m.setMatrixAt(i,o.matrix)});WG.add(m);return m}

// --------- OCEAN ---------
function buildOcean(){GEOR.length=0;
  const sd=new V3(...TH.sky.sun).normalize(),wm=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uSunD:{value:sd},uSunC:{value:v3c(TH.sc1).multiplyScalar(1.4)},uSunC2:{value:v3c(TH.sc2)},uHor:{value:new THREE.Color(.75,.16,.5)},uZen:{value:new THREE.Color(.02,.03,.1)},uFog:{value:new THREE.Color(TH.fog[0])},uFogD:{value:TH.fog[1]}},
    vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform float uT,uFogD;uniform vec3 uSunD,uSunC,uSunC2,uHor,uZen,uFog;varying vec3 vW;
    vec2 wv(vec2 p,vec2 d,float f,float a,float s){float ph=dot(d,p)*f+uT*s;return d*(a*f*cos(ph));}
    void main(){vec3 Vv=cameraPosition-vW;float dist=length(Vv);vec3 V=Vv/dist;vec2 p=vW.xz;float k=clamp(1.-dist/900.,0.,1.),k2=k*k;
      vec2 g=wv(p,normalize(vec2(1.,.35)),.045,.9,1.3)+wv(p,normalize(vec2(-.6,1.)),.07,.45,1.7)+wv(p,normalize(vec2(.2,-1.)),.11,.22,2.1)*k+wv(p,normalize(vec2(1.,-.8)),.23,.09,3.)*k2+wv(p,normalize(vec2(-1.,-.2)),.41,.045,4.2)*k2+wv(p,normalize(vec2(.5,.9)),.77,.02,5.5)*k2*k;
      vec3 n=normalize(vec3(-g.x,1.,-g.y));float fr=.03+.97*pow(1.-max(dot(n,V),0.),5.);vec3 r=reflect(-V,n);float ry=max(r.y,0.);
      vec3 sky=mix(uHor,uZen,pow(ry,.4))+uSunC2*exp(-ry*25.)*.25;float sd=max(dot(r,uSunD),0.);vec3 col=vec3(.003,.012,.03)+sky*fr*.9+uSunC*(pow(sd,260.)*6.+pow(sd,30.)*.25)+uSunC2*pow(sd,6.)*.12;
      col=mix(col,uFog,1.-exp(-uFogD*uFogD*dist*dist));gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const water=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000).rotateX(-Math.PI/2),wm);WG.add(water);ANIM.push((dt,now)=>{wm.uniforms.uT.value=now*.001});
  // shimmering neon reflection lines under the track
  // islands
  const rock=new THREE.MeshStandardMaterial({color:0x0c0f1c,roughness:.85,metalness:.2,flatShading:true}),ringCols=['#00f0ff','#ff2bd6','#3d7bff'];
  const isl=[];for(let k=CU()?400:0;k<400&&isl.length<34;k++){const a=Math.random()*TAU,r=rnd(260,2300),x=Math.cos(a)*r,z=-150+Math.sin(a)*r,rad=rnd(25,110);if(trackDist2D(x,z)[0]<rad+90||isl.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+rad+40))continue;isl.push([x,z,rad])}
  isl.forEach(([x,z,rad],k)=>{const h=rad*rnd(.3,.6),geo=new THREE.ConeGeometry(rad,h,16,5);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<h/2-.1){p.setX(i,p.getX(i)*rnd(.85,1.12));p.setZ(i,p.getZ(i)*rnd(.85,1.12));p.setY(i,y+rnd(-.08,.08)*h)}}geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,rock);m.position.set(x,h/2-2,z);m.rotation.y=Math.random()*TAU;WG.add(m);
    const col=ringCols[k%3],ring=new THREE.Mesh(new THREE.TorusGeometry(rad*.98,.7,6,40).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:hdr(col,2.6)}));ring.position.set(x,.3,z);WG.add(ring);
    if(k%4===0&&trackDist2D(x,z)[0]>rad+190){const lh=new THREE.Group();lh.position.set(x,h-2-h*.15,z);const tw=ctex(64,256,(g2,w,hh)=>{g2.fillStyle='#d8dcea';g2.fillRect(0,0,w,hh);g2.fillStyle='#ff2bd6';for(let y=20;y<hh;y+=64)g2.fillRect(0,y,w,22)});
      const tower=new THREE.Mesh(new THREE.CylinderGeometry(2.4,3.8,34,14),new THREE.MeshStandardMaterial({map:tw,emissiveMap:tw,emissive:0xffffff,emissiveIntensity:.35,roughness:.5}));tower.position.y=17;lh.add(tower);
      const lamp=new THREE.Mesh(new THREE.SphereGeometry(2.2,16,12),new THREE.MeshBasicMaterial({color:hdr(0xfff2c8,6)}));lamp.position.y=36;lh.add(lamp);
      const beam=new THREE.Mesh(new THREE.ConeGeometry(11,140,24,1,true).translate(0,-70,0).rotateZ(Math.PI/2),new THREE.MeshBasicMaterial({color:hdr(0xfff0d0,.2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));beam.position.y=36;lh.add(beam);
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,color:hdr(0xffe6b0,2.5),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));sp.scale.setScalar(26);sp.position.y=36;lh.add(sp);
      WG.add(lh);const ph=Math.random()*TAU;ANIM.push((dt,now)=>{beam.rotation.y=ph+now*.0007})}});
  // navigation buoys along the track
  const bp=[];for(let i=0;i<N;i+=45)for(const s of[-1,1]){const p=P[i].clone().addScaledVector(Rb[i],s*(XMAX+16));bp.push([p.x,p.z,s])}
  const bG=new THREE.SphereGeometry(.9,12,8);for(const sgn of[-1,1]){const list=bp.filter(b=>b[2]===sgn),mat=new THREE.MeshBasicMaterial({color:hdr(sgn<0?0xff2bd6:0x00f0ff,4)}),im2=new THREE.InstancedMesh(bG,mat,list.length),o=new THREE.Object3D();
    list.forEach((b,i)=>{o.position.set(b[0],1.2,b[1]);o.updateMatrix();im2.setMatrixAt(i,o.matrix)});WG.add(im2);ANIM.push((dt,now)=>{mat.color.set(sgn<0?0xff2bd6:0x00f0ff).multiplyScalar((Math.sin(now*.004+sgn)>0?5:.6))})}
  // coastal skyline on the horizon
  const bl=[];for(let k=CU()?520:0;k<520;k++){const a=rnd(-.9,1.1)*Math.PI*.55-Math.PI/2,r=rnd(2350,3000),x=Math.cos(a)*r,z=-150+Math.sin(a)*r;bl.push([x,0,z,rnd(25,60),rnd(40,120)+Math.pow(Math.random(),3)*320,rnd(25,60),Math.random()])}
  instBld(bl,bldMat());
  // cruise ships
  const win=ctex(512,64,(g2,w,h)=>{g2.fillStyle='#05070f';g2.fillRect(0,0,w,h);for(let r=0;r<3;r++)for(let x=6;x<w-6;x+=10){if(Math.random()<.75){g2.fillStyle=Math.random()<.5?'#9ffcff':Math.random()<.5?'#ff9cf0':'#ffe0a0';g2.fillRect(x,10+r*18,6,8)}}g2.fillStyle='#ff2bd6';g2.fillRect(0,h-5,w,3)});
  const shipM=new THREE.MeshStandardMaterial({map:win,emissiveMap:win,emissive:0xffffff,emissiveIntensity:1.6,color:0x60708a,roughness:.4,metalness:.6});
  for(let k=CU()?5:0;k<5;k++){const a=k/5*TAU+.4,r=rnd(700,1400),x=Math.cos(a)*r,z=-150+Math.sin(a)*r;if(trackDist2D(x,z)[0]<140)continue;const s=new THREE.Group();const hull=new THREE.Mesh(new THREE.BoxGeometry(150,18,28),shipM);hull.position.y=9;s.add(hull);
    const top=new THREE.Mesh(new THREE.BoxGeometry(90,14,22),shipM);top.position.set(-10,25,0);s.add(top);const lit=new THREE.Mesh(new THREE.BoxGeometry(152,.6,.6),new THREE.MeshBasicMaterial({color:hdr(k%2?0x00f0ff:0xff2bd6,4)}));lit.position.set(0,18.4,14.3);s.add(lit);const lit2=lit.clone();lit2.position.z=-14.3;s.add(lit2);
    s.position.set(x,0,z);s.rotation.y=Math.random()*TAU;WG.add(s);const sp=rnd(1.5,3);ANIM.push(dt=>{s.translateX(sp*dt)})}
}

// --------- SPACE ---------
function buildSpace(){GEOR.length=0;
  const geo=new THREE.IcosahedronGeometry(1,2),p=geo.attributes.position,vv=new V3();for(let i=0;i<p.count;i++){vv.fromBufferAttribute(p,i);const n=1+.28*Math.sin(vv.x*3.1+vv.y*1.7)*Math.cos(vv.z*2.3-vv.x)+.12*Math.sin(vv.y*7+vv.z*5);vv.multiplyScalar(n);p.setXYZ(i,vv.x,vv.y,vv.z)}geo.computeVertexNormals();
  const am=new THREE.MeshStandardMaterial({color:0x2c2638,roughness:.88,metalness:.25,flatShading:true});const list=[];
  for(let k=0;k<4000&&list.length<560;k++){const pos=new V3(rnd(-1500,1500),rnd(-450,650),rnd(-1500,1300)),sc=3+Math.pow(Math.random(),3)*55;if(trackNear3D(pos,sc+38))continue;list.push([pos,sc])}
  const im=new THREE.InstancedMesh(geo,am,list.length),o=new THREE.Object3D();list.forEach(([pos,sc],i)=>{o.position.copy(pos);o.rotation.set(rnd(0,TAU),rnd(0,TAU),0);o.scale.set(sc,sc*rnd(.6,1),sc*rnd(.7,1.1));o.updateMatrix();im.setMatrixAt(i,o.matrix)});WG.add(im);
  const cr=list.filter(()=>Math.random()<.4),cg=new THREE.OctahedronGeometry(1,0).scale(.5,1.6,.5),cm=new THREE.InstancedMesh(cg,new THREE.MeshBasicMaterial({color:0xffffff}),cr.length*3),cc=new THREE.Color(),cols=[0xb14dff,0x00e5ff,0xff2bd6];
  cr.forEach(([pos,sc],i)=>{for(let j=0;j<3;j++){const d=new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();o.position.copy(pos).addScaledVector(d,sc*.85);o.quaternion.setFromUnitVectors(new V3(0,1,0),d);o.scale.setScalar(sc*rnd(.12,.25));o.updateMatrix();cm.setMatrixAt(i*3+j,o.matrix);cm.setColorAt(i*3+j,cc.set(cols[(i+j)%3]).multiplyScalar(2.2))}});WG.add(cm);
  // orbital station
  const wt=ctex(1024,64,(g2,w,h)=>{g2.fillStyle='#0b0d18';g2.fillRect(0,0,w,h);for(let x=4;x<w;x+=12)for(let y=8;y<h-8;y+=14)if(Math.random()<.55){g2.fillStyle=Math.random()<.6?'#bfe9ff':'#ff9cf0';g2.fillRect(x,y,6,6)}});wt.wrapS=THREE.RepeatWrapping;wt.repeat.set(6,1);
  const stM=new THREE.MeshStandardMaterial({map:wt,emissiveMap:wt,emissive:0xffffff,emissiveIntensity:1.4,color:0x8090b0,metalness:.85,roughness:.35});
  const st=new THREE.Group();st.position.set(1100,280,-1500);st.rotation.set(.5,.3,.2);const tor=new THREE.Mesh(new THREE.TorusGeometry(300,18,16,128),stM);st.add(tor);
  for(let k=0;k<6;k++){const sp=new THREE.Mesh(new THREE.CylinderGeometry(4,4,600,8),new THREE.MeshStandardMaterial({color:0x3a4058,metalness:.9,roughness:.3}));sp.rotation.z=k/6*Math.PI;st.add(sp)}
  const hub=new THREE.Mesh(new THREE.SphereGeometry(40,24,16),stM);st.add(hub);const hl=new THREE.Mesh(new THREE.TorusGeometry(300,2,6,128),new THREE.MeshBasicMaterial({color:hdr(0x00e5ff,3),fog:false}));hl.position.z=18;st.add(hl);
  WG.add(st);ANIM.push(dt=>{tor.rotation.z+=dt*.05;hl.rotation.z+=dt*.05});
  // drifting space dust for speed sensation
  const n=3500,pp=new Float32Array(n*3);for(let i=0;i<n;i++)pp.set([rnd(-900,900),rnd(-250,450),rnd(-900,700)],i*3);const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pp,3));
  WG.add(new THREE.Points(dg,new THREE.PointsMaterial({map:puff,size:1.3,color:hdr(0xbfe0ff,1.4),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));
  // second, closer moon
  const mn=new THREE.Mesh(new THREE.SphereGeometry(160,48,32),new THREE.MeshStandardMaterial({color:0x6a5a8a,roughness:.9,emissive:0x1a0f33,fog:false}));mn.position.set(1900,-300,1600);WG.add(mn)}

// --------- DESERT ---------
function buildDesert(){GEOR.length=0;
  const G=new THREE.PlaneGeometry(7000,7000,190,190).rotateX(-Math.PI/2),p=G.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let h=20*(Math.sin(x*.006+Math.sin(z*.004)*2.2)*.5+.5)*(Math.sin(z*.0045+x*.002)*.5+.5)+8*Math.pow(Math.sin((x*.8+z)*.011),2)+4*Math.sin(x*.03)*Math.sin(z*.027);
    const r=Math.hypot(x,z+100);if(r>2200)h+=(r-2200)*(.18+.12*Math.sin(Math.atan2(z,x)*7)+.08*Math.sin(Math.atan2(z,x)*19));
    const[d]=trackDist2D(x,z);h*=smooth(45,170,d);p.setY(i,h-1)}
  G.computeVertexNormals();
  const gm=new THREE.MeshStandardMaterial({color:0x3a1430,roughness:.92,metalness:.05});
  gm.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <emissivemap_fragment>',`{vec2 q=vWp.xz/9.;vec2 rr=vec2(1.,1.732),hh=rr*.5;vec2 ha=mod(q,rr)-hh,hb=mod(q-hh,rr)-hh;vec2 hc=dot(ha,ha)<dot(hb,hb)?ha:hb;vec2 ap=abs(hc);float hd=max(ap.x,ap.x*.5+ap.y*.866);vec2 fw=fwidth(q);float lw=max(fw.x,fw.y);float l=1.-smoothstep(.0,lw*1.5+.01,abs(hd-.5));float far=smoothstep(.25,.7,lw);
      vec3 col=mix(vec3(1.,.17,.84),vec3(1.,.55,.12),clamp(vWp.y/40.,0.,1.));totalEmissiveRadiance+=col*l*(1.-far)*1.5+col*.06*far;}`)};
  WG.add(new THREE.Mesh(G,gm));
  // pyramids
  const pyr=c=>ctex(512,256,(g,w,h)=>{g.fillStyle='#120a1c';g.fillRect(0,0,w,h);g.strokeStyle=c;g.shadowColor=c;g.shadowBlur=10;g.lineWidth=7;for(let k=0;k<=4;k++){g.beginPath();g.moveTo(k*w/4,0);g.lineTo(k*w/4,h);g.stroke()}g.lineWidth=2;g.globalAlpha=.5;for(let y=h-18;y>0;y-=22){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}});
  const pts=[[900,-900,260],[1300,-500,180],[-1100,-1000,300],[-700,-1400,170],[300,1200,220],[-1300,700,240]];
  pts.forEach(([x,z,r],k)=>{if(CU()||trackDist2D(x,z)[0]<r+60)return;const t=pyr(k%2?'#ff2bd6':'#ff8a1e');const m=new THREE.Mesh(new THREE.ConeGeometry(r,r*.95,4,1,true).rotateY(Math.PI/4),new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:1.6,color:0x6a5a7a,roughness:.6,metalness:.3,side:THREE.DoubleSide}));m.position.set(x,r*.475-2,z);WG.add(m);
    const tip=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,color:hdr(k%2?0xff2bd6:0xff8a1e,3),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));tip.scale.setScalar(60);tip.position.set(x,r*.95,z);WG.add(tip)});
  // mesas
  const mesaM=new THREE.MeshStandardMaterial({color:0x2a1028,roughness:.9,flatShading:true});
  for(let k=CU()?60:0;k<60;k++){const a=Math.random()*TAU,r=rnd(300,1900),x=Math.cos(a)*r,z=-100+Math.sin(a)*r,rad=rnd(30,90);if(trackDist2D(x,z)[0]<rad+70)continue;const h=rnd(30,110);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(rad*.8,rad*1.25,h,7),mesaM);m.position.set(x,h/2-3,z);m.rotation.y=Math.random()*TAU;WG.add(m);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(rad*.8,.8,5,7).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:hdr(k%2?0xff8a1e:0xff2bd6,2.4)}));rim.position.set(x,h-3,z);rim.rotation.y=m.rotation.y;WG.add(rim);if(WG.children.length>400)break}
  // neon cacti
  const parts=[new THREE.CapsuleGeometry(.6,5,2,6).translate(0,3,0),new THREE.CapsuleGeometry(.45,2.2,2,6).translate(1.6,4.2,0),new THREE.CapsuleGeometry(.45,1.6,2,6).translate(-1.5,3.6,0),new THREE.CylinderGeometry(.42,.42,1.2,6,1,true).rotateZ(Math.PI/2).translate(.9,3,0),new THREE.CylinderGeometry(.42,.42,1.1,6,1,true).rotateZ(Math.PI/2).translate(-.85,2.6,0)];
  const cg=mergeGeometries(parts.map(g=>g.toNonIndexed()),false);const cl=[];for(let k=0;k<900&&cl.length<(CU()?0:220);k++){const x=rnd(-1500,1500),z=rnd(-1500,1300),[d]=trackDist2D(x,z);if(d<28||d>420)continue;cl.push([x,z])}
  const cm=new THREE.InstancedMesh(cg,new THREE.MeshBasicMaterial({color:0xffffff}),cl.length),o=new THREE.Object3D(),cc=new THREE.Color();cl.forEach(([x,z],i)=>{o.position.set(x,-.5,z);o.rotation.y=Math.random()*TAU;o.scale.setScalar(rnd(.8,1.8));o.updateMatrix();cm.setMatrixAt(i,o.matrix);cm.setColorAt(i,cc.set(i%3?0x3cff9a:0x00e5ff).multiplyScalar(1.3))});WG.add(cm);
  // drifting glowing dust
  const n=1600,pp=new Float32Array(n*3);for(let i=0;i<n;i++)pp.set([rnd(-800,800),rnd(1,30),rnd(-800,600)],i*3);const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pp,3));
  const dust=new THREE.Points(dg,new THREE.PointsMaterial({map:puff,size:1.1,color:hdr(0xffb070,1.2),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));WG.add(dust);ANIM.push(dt=>{dust.position.x=(dust.position.x+dt*6)%200})}

// --------- MAGMA CANYON ---------
function lavaMat(mode){return new THREE.ShaderMaterial({uniforms:{uT:SHT,uM:{value:mode}},transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,
  vertexShader:'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uT,uM;varying vec2 vU;varying vec3 vW;
  float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}float n(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
  void main(){float t=uT;vec2 q=vU,p;float shape;
    if(uM<.5){float f=1.-q.y;p=vec2(q.x*3.5+vW.x*.02,f*2.6-t*.55);float e=abs(q.x-.5)*2./(.72+.2*fb(vec2(f*4.-t*.5,vW.z*.1))+.25*f);shape=smoothstep(1.,.82,e)*smoothstep(0.,.05,q.y)*smoothstep(1.,.93,q.y);}
    else if(uM<1.5){p=vW.xz*.34+vec2(t*.16,-t*.1);vec2 k=(q-.5)*2.;float w=(fb(vW.xz*.5+t*.15)-.5)*.34;float d=pow(pow(abs(k.x),6.)+pow(abs(k.y),4.),.2)+w;shape=smoothstep(1.02,.93,d);}
    else{p=vW.xz*.3+t*.12;float r=length(q-.5)*2.;shape=smoothstep(1.,.86,r+(fb(vW.xz*.6)-.5)*.3);}
    float a=fb(p+fb(p*1.6-t*.12)*1.7),b=fb(p*2.7+a*2.4);float m=a*.6+b*.4,cr=smoothstep(.44,.62,m)*(uM<.5?.55:.85);
    vec3 hot=mix(vec3(1.,.86,.42),vec3(1.,.24,.03),smoothstep(.22,.56,a));vec3 crust=vec3(.075,.018,.014)+vec3(.75,.1,.015)*smoothstep(.72,.5,m);
    vec3 c=mix(hot*(1.95-a),crust,cr);float rim=smoothstep(0.,.35,shape)*smoothstep(1.,.6,shape);c+=vec3(1.,.4,.08)*rim*1.3;
    gl_FragColor=vec4(c,shape);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`})}
function buildMagma(){if(CU()){wReset();GEOR.length=0;try{buildVolcan()}catch(e){console.warn('volcan',e)}}else buildDesert();const up=new V3(0,1,0),rf=new V3(),a=new V3(),b=new V3();
  const tex=ctex(256,512,(c,w,h)=>{c.fillStyle='#160609';c.fillRect(0,0,w,h);for(let k=0;k<260;k++){const v=14+Math.random()*16|0;c.fillStyle=`rgb(${v+8},${v*.5|0},${v*.6|0})`;c.fillRect(Math.random()*w,Math.random()*h,rnd(8,40),rnd(4,18))}
    c.strokeStyle='#ff5a1e';c.shadowColor='#ff3c1e';c.shadowBlur=8;for(let k=0;k<9;k++){c.lineWidth=rnd(1,2.5);c.beginPath();let x=Math.random()*w,y=0;c.moveTo(x,y);while(y<h){x+=rnd(-14,14);y+=rnd(10,30);c.lineTo(x,y)}c.stroke()}});
  const rockM=CU()?wMat({side:THREE.DoubleSide,r0:'#150b0c',r1:'#7a463c',crack:1,pal:['#ff4a10','#ffb02b','#ffd0a0','#fff'],key:'#ff9a6a',keyK:1.2,light:[.25,.5,-.8]}):new THREE.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:1.1,color:0x7a4a50,roughness:.9,metalness:.05,flatShading:true,side:THREE.DoubleSide});
  const lv=lavaMat(0),lvS=lavaMat(1),lvP=lavaMat(2),rgt=i=>rf.crossVectors(T[i],up).normalize();
  const tun=TUNNELS[0],ti0=tun?Math.round(tun[0]/SP):-1,ti1=tun?Math.round(tun[1]/SP):-1;
  const bad=i=>{const k=wi(i);if(Ub[k].y<.985)return true;if(tun&&k>ti0-30&&k<ti1+60)return true;return false};
  // canyon walls (both sides) along long stretches
  const segs=[[.03,.22],[.3,.5],[.82,.98]];let nWall=0;
  for(const[f0,f1]of segs)for(const side of[-1,1]){let i=Math.round(f0*N);const iE=Math.round(f1*N);
    while(i<iE){while(i<iE&&bad(i))i++;let j=i;while(j<iE&&!bad(j))j++;if(j-i>30){
      const n=Math.ceil((j-i)/3),pos=[],uv=[],idx=[];let col=0,rs=-1,rl=0,prv=-1;const cap=v=>idx.push(v,v+1,v+2,v,v+2,v+3),capR=()=>{if(rl>1){cap(rs);cap(prv)}};
      for(let q=0;q<=n;q++){const k=wi(Math.min(j-1,i+q*3)),r=rgt(k),pp=P[k];const tp=Math.min(q,n-q)/Math.min(12,n/2),ta=tp>=1?1:tp*tp*(3-2*tp);const off=XMAX+7+5*Math.sin(k*.031+side)+3*Math.sin(k*.11),ht=(4+(26+14*Math.sin(k*.017+side*2)+6*Math.sin(k*.07)+5*Math.sin(k*.23)+3*Math.sin(k*.61))*ta),lean=(6+4*Math.sin(k*.05))*ta+2;
        const base=a.copy(pp).addScaledVector(r,side*off);base.y=-7;const top=b.copy(base).addScaledVector(r,side*lean);top.y=pp.y+ht;
        const back=top.clone().addScaledVector(r,side*(14+6*Math.sin(k*.09)));back.y-=3+4*Math.sin(k*.13);const bb=back.clone().addScaledVector(r,side*(10+ht*.4));bb.y=base.y;
        if(trackDist2D(base.x,base.z)[0]<XMAX+3||trackDist2D(back.x,back.z)[0]<XMAX+5||trackDist2D(bb.x,bb.z)[0]<XMAX+5||trackDist2D(top.x,top.z)[0]<XMAX+4){col=-1;continue}
        const cur=pos.length/3;pos.push(base.x,base.y,base.z,top.x,top.y,top.z,back.x,back.y,back.z,bb.x,bb.y,bb.z);uv.push(q*.2,0,q*.2,1,q*.2,1.4,q*.2,2.2);
        if(col>=0&&cur>0){const o=cur-4,e=cur;idx.push(o,e,o+1,o+1,e,e+1,o+1,e+1,o+2,o+2,e+1,e+2,o+2,e+2,o+3,o+3,e+2,e+3)}else{capR();rs=cur;rl=0}rl++;prv=cur;col=1;
        if(q%14===7&&ta>=1&&nWall<26){nWall++;const k2=wi(Math.min(j-1,k+5)),r2=rgt(k2),p2=P[k2];const w=6,fall=new THREE.Mesh(new THREE.PlaneGeometry(w,ht+3),lv);const mid=top.clone().lerp(base,.5).addScaledVector(r,-side*.8);fall.position.copy(mid);fall.lookAt(mid.clone().addScaledVector(r,-side));const tilt=Math.atan2(lean,ht);fall.rotateX(side>0?-tilt:-tilt);WG.add(fall);
          const pool=new THREE.Mesh(new THREE.CircleGeometry(6,28).rotateX(-Math.PI/2),lvP);pool.position.copy(base).addScaledVector(r,-side*3);pool.position.y=-.35;pool.scale.set(1.4,1,.8);WG.add(pool)}}
      capR();if(idx.length){const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));G.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));G.setIndex(idx);G.computeVertexNormals();WG.add(new THREE.Mesh(G,rockM))}}
      i=j+1}}
  // mountain over the tunnel + lava pouring at the exit
  if(tun){const AX=XMAX,HT=9.5,M=20,shellAt=(k,th,t)=>{const Wm=AX+38+8*Math.sin(k*.05),Hm=34+10*Math.sin(k*.03)+6*Math.sin(th*5+k*.2);return[Math.cos(th)*Wm*(1+.06*Math.sin(th*7+k*.1)),Math.sin(th)*Hm]};
    const n=ti1-ti0,pos=[],uv=[],idx=[];for(let q=0;q<=n;q+=2){const k=wi(ti0+q),p=P[k],rr=Rb[k],u=Ub[k];for(let m=0;m<=M;m++){const th=m/M*Math.PI,[x,y]=shellAt(k,th);pos.push(p.x+rr.x*x+u.x*y,p.y+rr.y*x+u.y*y-2,p.z+rr.z*x+u.z*y);uv.push(m/M*3,q/30)}}
    const rows=Math.floor(n/2)+1;for(let r=0;r<rows-1;r++)for(let m=0;m<M;m++){const o=r*(M+1)+m,e=o+M+1;idx.push(o,e,o+1,o+1,e,e+1)}
    {const base0=pos.length/3;for(let r=0;r<rows;r++)for(const m of[0,M]){const vi=(r*(M+1)+m)*3;pos.push(pos[vi],-8,pos[vi+2]);uv.push(m/M*3,r/15+.5)}
      for(let r=0;r<rows-1;r++)for(let sdi=0;sdi<2;sdi++){const m=sdi?M:0,a0=r*(M+1)+m,a1=(r+1)*(M+1)+m,b0=base0+r*2+sdi,b1=base0+(r+1)*2+sdi;idx.push(a0,b0,a1,a1,b0,b1)}}
    let G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(idx);G.computeVertexNormals();WG.add(new THREE.Mesh(G,rockM));
    for(const[ke,last]of[[ti0,0],[ti0+Math.floor(n/2)*2,1]]){const k=wi(ke),p=P[k],rr=Rb[k],u=Ub[k],ps=[],us=[],ix=[];for(let m=0;m<=M;m++){const th=m/M*Math.PI,ix0=Math.cos(th)*(AX+.6),iy=YMAX+.1+Math.sin(th)*(HT-YMAX+.6),[ox,oy]=shellAt(k,th);for(const[x,y,yy]of[[ix0,iy,0],[ox,oy-2,1]])ps.push(p.x+rr.x*x+u.x*y,p.y+rr.y*x+u.y*y,p.z+rr.z*x+u.z*y),us.push(m/M*3,yy)}
      for(let m=0;m<M;m++){const o=m*2;ix.push(o,o+2,o+1,o+1,o+2,o+3)}
       {const W=(x,y)=>[p.x+rr.x*x+u.x*y,p.y+rr.y*x+u.y*y,p.z+rr.z*x+u.z*y],quad=(A,B)=>{const o=ps.length/3;ps.push(...A,...B,B[0],-8,B[2],A[0],-8,A[2]);us.push(0,1,1,1,1,0,0,0);ix.push(o,o+1,o+2,o,o+2,o+3)};
        for(const sg of[1,-1]){const[ox,oy]=shellAt(k,sg>0?0:Math.PI);quad(W(sg*(AX+.6),YMAX+.1),W(ox,oy-2))}
        quad(W(-AX-.6,-.6),W(AX+.6,-.6))}const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));G2.setAttribute('uv',new THREE.Float32BufferAttribute(us,2));G2.setIndex(ix);G2.computeVertexNormals();WG.add(new THREE.Mesh(G2,rockM));
      const rim=new THREE.Mesh(new THREE.TorusGeometry(1,.06,6,40,Math.PI),new THREE.MeshBasicMaterial({color:hdr(0xff5a1e,3)}));const q2=new THREE.Quaternion();basisM.makeBasis(rr,u,T[k]);rim.quaternion.setFromRotationMatrix(basisM);rim.scale.set(AX+.8,HT-YMAX+.8,1);rim.position.copy(p).addScaledVector(u,YMAX+.1);WG.add(rim);
      if(last){// lava falls down the exit face
        for(const lx of[-AX-6,-AX*.45,AX*.5,AX+7]){const f=new THREE.Mesh(new THREE.PlaneGeometry(5,24),lv);f.position.copy(p).addScaledVector(rr,lx).addScaledVector(u,HT+8).addScaledVector(T[k],.6);f.quaternion.setFromRotationMatrix(basisM);WG.add(f)}}}
    // lava tongues crossing the road after the exit (dodgeable)
    const exS=tun[1],mk=(s,lat,hw,len)=>{LAVA.push({s:ws(s),lat,hw,len});const nx=12,nz=Math.max(6,Math.round(len)),ps=[],us=[],ix=[];for(let zq=0;zq<=nz;zq++)for(let xq=0;xq<=nx;xq++){const hv=hw*1.1+.5,v=surfAt(ws(s-.6+zq/nz*(len+1.2)),lat-hv+xq/nx*2*hv,.07,new V3());ps.push(v.x,v.y,v.z);us.push(xq/nx,zq/nz)}
      for(let zq=0;zq<nz;zq++)for(let xq=0;xq<nx;xq++){const o=zq*(nx+1)+xq,e=o+nx+1;ix.push(o,e,o+1,o+1,e,e+1)}const G3=new THREE.BufferGeometry();G3.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));G3.setAttribute('uv',new THREE.Float32BufferAttribute(us,2));G3.setIndex(ix);WG.add(new THREE.Mesh(G3,lvS))};
    // full-width lava rivers with one ship-sized gap (gap centre, river length)
    const GAP=2.9,row=(s,g,len)=>{const L0=-LATMAX-.5,R0=LATMAX+.5,a=g-GAP,b=g+GAP;mk(s,(L0+a)/2,(a-L0)/2,len);mk(s,(b+R0)/2,(R0-b)/2,len)};
    row(exS+16,-5,7);row(exS+40,6,7);row(exS+64,0,6.5);row(exS+88,-8,6.5)}
}

// --------- ARENA ---------
const covers=[];let pitZones=[];
const PRIS_OBJ=[],CTF_OBJ={},RING_OBJ={},FHALO={},PRZ=128,PHOME=70,PWIN=3,RWIN=3;
function buildSphere(){const R=SR,RM=TR.ax;cityEx=(x,z)=>Math.abs(x)<R+140&&Math.abs(z)<R+140;buildCity();
  // the shell: opaque neon-gridded bowl up to the boundary ring, then a see-through dome
  const sm=new THREE.ShaderMaterial({uniforms:{R:{value:R},RM:{value:RM},T:{value:0}},side:THREE.BackSide,transparent:true,depthWrite:true,
    vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float R,RM,T;varying vec3 vP;
      void main(){vec3 n=normalize(vP);float th=acos(clamp(-n.y,-1.,1.)),rho=th*R,ph=atan(n.z,n.x);vec2 q=vec2(cos(ph),sin(ph))*rho;
        vec2 g=abs(fract(q/12.-.5)-.5)*12.;float fw=max(fwidth(q.x),fwidth(q.y));float ln=1.-smoothstep(fw*.25,fw*1.1+.035,min(g.x,g.y));
        float rr=abs(fract(rho/40.-.5)-.5)*40.;float ring=1.-smoothstep(0.,fwidth(rho)*1.3+.12,rr);
        float bd=1.-smoothstep(0.,1.6,abs(rho-RM));float fl=step(rho,RM);
        float panel=fract(sin(dot(floor(q/12.),vec2(12.9898,78.233)))*43758.5453);
        vec3 base=mix(vec3(.018,.02,.045),vec3(.035,.04,.08),panel)*fl;
        vec3 col=base+vec3(0.,.85,1.)*ln*(fl>.5?.75:.45)+vec3(1.,.17,.84)*ring*fl*(rho>4.?1.6:0.)+vec3(1.,.2,.85)*bd*(3.2+1.2*sin(T*2.));
        float glowC=exp(-rho*rho/220.);col+=vec3(.0,.5,.7)*glowC*.6*fl;
        float a=fl>.5?1.:(.12+ln*.55+bd);gl_FragColor=vec4(col,a);}`});
  const shell=new THREE.Mesh(new THREE.SphereGeometry(R,160,120),sm);shell.position.y=R;shell.renderOrder=-10;WG.add(shell);ANIM.push((dt,now)=>{sm.uniforms.T.value=now*.001});
  {const th=RM/R,rr=R*Math.sin(th),yy=R-R*Math.cos(th);const ring=new THREE.Mesh(new THREE.TorusGeometry(rr,.35,8,200),new THREE.MeshBasicMaterial({color:hdr(0xff2bd6,3)}));ring.rotation.x=Math.PI/2;ring.position.y=yy;WG.add(ring)}
  // floating core in the middle of the sphere
  {const core=new THREE.Mesh(new THREE.IcosahedronGeometry(9,1),new THREE.MeshBasicMaterial({color:hdr(0xff2bd6,2.2),wireframe:true}));core.position.y=R;WG.add(core);
   const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,color:hdr(0x7f5cff,2),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));glow.scale.setScalar(46);glow.position.y=R;WG.add(glow);
   const rings=[0,1,2].map(k=>{const m=new THREE.Mesh(new THREE.TorusGeometry(15+k*5,.18,6,120),new THREE.MeshBasicMaterial({color:hdr(k%2?0xff2bd6:0x00e5ff,2.6)}));m.position.y=R;WG.add(m);return m});
   ANIM.push(dt=>{core.rotation.y+=dt*.5;core.rotation.x+=dt*.2;rings.forEach((m,k)=>{m.rotation.x+=dt*(.3+k*.15);m.rotation.y+=dt*(.2-k*.1)})})}
  // a few low covers only
  const C=[[42,42,8,8,3.4],[-42,42,8,8,3.4],[42,-42,8,8,3.4],[-42,-42,8,8,3.4],[0,100,16,3,3],[0,-100,16,3,3],[100,0,3,16,3],[-100,0,3,16,3]];
  const tC=neonFrameTex('#00e5ff'),tM=neonFrameTex('#ff2bd6'),mC=emisMat(tC),mM=emisMat(tM);
  C.forEach(([x,z,w,d,hh],k)=>{covers.push({x,z,w,d,h:hh});const m=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),k<4?mM:mC);surfAt(ARC+z,-x,hh/2-.3,m.position);orientSurf(ARC+z,0,-x,m.quaternion);WG.add(m)});
  PRIS_OBJ.length=0;
  {const mk=(col,z)=>{const g=new THREE.Group(),c=hdr(col,3.2),m=new THREE.MeshBasicMaterial({color:c}),dm=new THREE.MeshBasicMaterial({color:hdr(col,1),transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
      for(const y of[.2,2.6,5]){const r=new THREE.Mesh(new THREE.TorusGeometry(8,.12,6,6),m);r.position.y=y;r.rotation.x=Math.PI/2;g.add(r)}
      for(let k=0;k<6;k++){const a=k/6*TAU,b=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,4.8,5),m);b.position.set(Math.cos(a)*8,2.6,Math.sin(a)*8);g.add(b)}
      const col2=new THREE.Mesh(new THREE.CylinderGeometry(8,8,5,6,1,true),dm);col2.position.y=2.5;g.add(col2);const fl=new THREE.Mesh(new THREE.CircleGeometry(8,6).rotateX(-Math.PI/2),dm);fl.position.y=.08;g.add(fl);
      const beam=new THREE.Mesh(new THREE.CylinderGeometry(.5,2.5,30,12,1,true),new THREE.MeshBasicMaterial({color:hdr(col,1.2),transparent:true,opacity:.25,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));beam.position.y=15;g.add(beam);
      surfAt(ARC+z,0,0,g.position);orientSurf(ARC+z,0,0,g.quaternion);g.visible=false;WG.add(g);PRIS_OBJ.push(g)};
   mk('#2b8cff',PRZ);mk('#ff2b3c',-PRZ);
   const pts=[];for(let x=-SR*1.25;x<=SR*1.25;x+=4){const p=new V3();surfAt(ARC,-x,.15,p);pts.push(p)}const ln=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.22,6,false),new THREE.MeshBasicMaterial({color:hdr('#ffffff',2.4)}));ln.visible=false;WG.add(ln);PRIS_OBJ.push(ln)}
  buildModeObjs();
  pitZones=[];
  arrowTex=ctex(64,128,(g,w,hh)=>{g.fillStyle='#000';g.fillRect(0,0,w,hh);g.strokeStyle='#fff';g.lineWidth=9;g.lineJoin='round';for(let k=0;k<3;k++){g.beginPath();g.moveTo(8,k*44+6);g.lineTo(w/2,k*44+34);g.lineTo(w-8,k*44+6);g.stroke()}},true);
  const padM=new THREE.MeshBasicMaterial({map:arrowTex,color:hdr(0xffd02b,1.8),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
  for(const p of pads){const m=new THREE.Mesh(new THREE.PlaneGeometry(5.5,10).rotateX(-Math.PI/2),padM);surfAt(p.s,p.lat,.06,m.position);orientSurf(p.s,0,p.lat,m.quaternion);WG.add(m)}
  const boxT=ctex(128,128,(g,w,hh)=>{g.clearRect(0,0,w,hh);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(6,6,w-12,hh-12);g.font='900 80px Orbitron,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('?',w/2,hh/2+4)});
  const bm1=new THREE.MeshBasicMaterial({map:boxT,color:hdr(0x00e5ff,2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),bm2=bm1.clone();bm2.color=hdr(0xff2bd6,2);
  const core=new THREE.MeshBasicMaterial({color:hdr(0x6a5cff,.9),transparent:true,opacity:.25,blending:THREE.AdditiveBlending,depthWrite:false}),bG=ITG(),cG=ITC();bm1.map=bm2.map=triTex();
  const BX=[];for(const[n,r,o]of[[6,22,0],[8,44,.2],[8,64,.39],[12,84,.13],[10,104,0],[12,122,.26],[10,140,.31]])for(let k=0;k<n;k++){const a=k/n*TAU+o;BX.push([Math.cos(a)*r,Math.sin(a)*r])}
  BX.forEach(([x,z],k)=>{const m=new THREE.Group();m.add(new THREE.Mesh(bG,k%2?bm2:bm1),new THREE.Mesh(cG,core));surfAt(ARC+z,-x,1.6,m.position);WG.add(m);boxes.push({s:ARC+z,lat:-x,m,t:0,ph:Math.random()*6})});
  REGEN.length=0;const rgm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,uniforms:{uT:SHT},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float uT;varying vec2 vU;float hx(vec2 p){p=abs(p);return max(p.x*.866+p.y*.5,p.y);}void main(){vec2 p=(vU-.5)*2.;float d=hx(p);if(d>1.)discard;float rim=smoothstep(.06,0.,abs(d-.92))+smoothstep(.04,0.,abs(d-fract(uT*.6)*.9))*.8;float cr=smoothstep(.09,0.,min(abs(p.x),abs(p.y)))*step(max(abs(p.x),abs(p.y)),.38);float fill=(1.-d)*.25;vec3 c=vec3(.24,1.,.6)*(rim+cr*1.3+fill)*(.8+.2*sin(uT*4.));gl_FragColor=vec4(c,1.);}'});
  for(const[x,z]of[[0,0],[70,0],[-70,0],[0,70],[0,-70],[50,50],[-50,-50]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(10,10).rotateX(-Math.PI/2),rgm);surfAt(ARC+z,-x,.08,m.position);orientSurf(ARC+z,0,-x,m.quaternion);WG.add(m);REGEN.push({s:ARC+z,lat:-x})}}

// ---- flag & ring modes: holograms
function flagMat(col){return new THREE.ShaderMaterial({uniforms:{uT:SHT,uC:{value:hdr(col,2.4)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'uniform float uT;varying vec2 vU;void main(){vU=uv;vec3 p=position;p.z+=sin(uv.x*5.-uT*6.)*.28*uv.x;p.y+=sin(uv.x*3.-uT*4.)*.08*uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'uniform float uT;uniform vec3 uC;varying vec2 vU;void main(){float e=max(smoothstep(.06,0.,min(min(vU.x,1.-vU.x),min(vU.y,1.-vU.y))),0.);float sc=.35+.25*sin(vU.y*40.-uT*8.);float hx=step(.92,fract((vU.x*3.+vU.y*2.)))*.4;vec3 c=uC*(sc+e*1.6+hx);gl_FragColor=vec4(c,1.);}'})}
function mkFlagHalo(col){const sh=mkShield(),c=new THREE.Color(col),U=sh.material.uniforms;U.uC.value=c.clone();U.uC2.value=c.clone().lerp(new THREE.Color(0xffffff),.45);
  sh.traverse(o=>{if(o!==sh&&o.material&&o.material.color)o.material=o.material.clone(),o.material.color=hdr(col,o.isLineSegments?2.2:3)});
  const g=new THREE.Group();g.add(sh);sh.position.y=.6;sh.scale.setScalar(1.12);sh.visible=true;
  const orb=new THREE.Group();orb.position.y=.6;const om=new THREE.MeshBasicMaterial({color:hdr(col,3.2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
  const t1=new THREE.Mesh(new THREE.TorusGeometry(4.6,.07,6,90),om);t1.rotation.x=Math.PI/2;orb.add(t1);for(let k=0;k<6;k++){const a=k/6*TAU,d=new THREE.Mesh(new THREE.OctahedronGeometry(.32),om);d.position.set(Math.cos(a)*4.6,0,Math.sin(a)*4.6);orb.add(d)}
  const t2=new THREE.Mesh(new THREE.TorusGeometry(4.2,.035,6,80),om);t2.rotation.x=Math.PI/2+.35;orb.add(t2);g.add(orb);
  g.onBeforeRender=()=>{};sh.onAfterRender=()=>{};const spin=()=>{const t=SHT.value;orb.rotation.y=t*2.2;t2.rotation.z=t*1.3;orb.position.y=.6+Math.sin(t*3)*.15};g.userData.spin=spin;g.visible=false;WG.add(g);return g}
function mkFlag(col){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:hdr(col,3)});const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,6.4,6),m);pole.position.y=3.2;g.add(pole);
  const top=new THREE.Mesh(new THREE.OctahedronGeometry(.28),m);top.position.y=6.55;g.add(top);const fg=new THREE.PlaneGeometry(3.4,2.1,16,4);fg.translate(1.7,0,0);const f=new THREE.Mesh(fg,flagMat(col));f.position.y=5.2;g.add(f);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.4,.08,6,48),m);ring.rotation.x=Math.PI/2;ring.position.y=.25;g.add(ring);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,color:hdr(col,1.6),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));glow.scale.setScalar(9);glow.position.y=3.5;g.add(glow);
  g.visible=false;WG.add(g);return g}
function buildModeObjs(){CTF_OBJ.b=mkFlag('#2b8cff');CTF_OBJ.r=mkFlag('#ff2b3c');FHALO.b=mkFlagHalo('#2b8cff');FHALO.r=mkFlagHalo('#ff2b3c');
  const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);const RR=5.2;
  g.add(new THREE.Mesh(new THREE.TorusGeometry(RR,.34,10,72),new THREE.MeshBasicMaterial({color:hdr(0x00f0ff,3.2)})));
  const im=new THREE.MeshBasicMaterial({color:hdr(0xff2bd6,3),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});inner.add(new THREE.Mesh(new THREE.TorusGeometry(RR-.55,.07,6,64),im));
  for(let k=0;k<8;k++){const a=k/8*TAU,d=new THREE.Mesh(new THREE.OctahedronGeometry(.22),im);d.position.set(Math.cos(a)*(RR+.75),Math.sin(a)*(RR+.75),0);inner.add(d)}
  const dm=new THREE.ShaderMaterial({uniforms:{uT:SHT},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float uT;varying vec2 vU;void main(){vec2 p=(vU-.5)*2.;float r=length(p);if(r>1.)discard;float w=smoothstep(.05,0.,abs(fract(r*3.-uT*1.2)-.5)-.42);float hx=step(.93,fract(atan(p.y,p.x)*3.82+uT*.4));vec3 c=mix(vec3(0.,.9,1.),vec3(1.,.17,.84),r)*(w*.55+.08+hx*.25*r+smoothstep(.75,1.,r)*.5);gl_FragColor=vec4(c,1.);}'});
  g.add(new THREE.Mesh(new THREE.CircleGeometry(RR-.3,48),dm));
  const bm=new THREE.MeshBasicMaterial({color:hdr(0x00f0ff,1.2),transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});const beam=new THREE.Mesh(new THREE.CylinderGeometry(.5,2.2,70,12,1,true),bm);beam.position.y=RR+35;g.add(beam);
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,color:hdr(0x7f5cff,1.6),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));gl.scale.setScalar(18);g.add(gl);
  g.visible=false;WG.add(g);RING_OBJ.g=g;RING_OBJ.inner=inner;RING_OBJ.beam=beam}

// ================= EASTER EGG (one hidden glyph per circuit) =================
const EGGW=atob('UklDS0MxMzdTVFJJS0VSWA==');
const GLY={R:['11110','10001','10001','11110','10100','10010','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],C:['01111','10000','10000','10000','10000','10000','01111'],
  K:['10001','10010','10100','11000','10100','10010','10001'],'1':['00100','01100','00100','00100','00100','00100','01110'],'3':['11110','00001','00001','01110','00001','00001','11110'],
  '7':['11111','00001','00010','00100','01000','01000','01000'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],
  E:['11111','10000','10000','11110','10000','10000','11111'],X:['10001','10001','01010','00100','01010','10001','10001']};
// per circuit: a = anamorphic dots (only line up from one spot of the road) · w = tower windows (letter lights up briefly)
const EGGC=[{k:'a',f:.62,sd:1,D:66,h:16,o:20,col:0xbff6ff,sz:1.4},{k:'w',f:.40,sd:-1,D:80,o:30,col:0x00e5ff},{k:'w',f:.50,sd:1,D:76,o:30,col:0xff7a3c},{k:'a',f:.30,sd:-1,D:58,h:7,o:16,col:0x4dfcff},
  {k:'a',f:.55,sd:1,D:60,h:9,o:18,col:0xb6ff3c,bl:1},{k:'a',f:.70,sd:-1,D:56,h:11,o:15,col:0xc070ff},{k:'a',f:.20,sd:1,D:90,h:34,o:26,col:0xff4dd8},{k:'a',f:.48,sd:-1,D:110,h:30,o:34,col:0xffffff},
  {k:'a',f:.66,sd:1,D:72,h:22,o:22,col:0x8fe9ff,bl:1},{k:'w',f:.58,sd:-1,D:74,o:30,col:0x3dff7a},{k:'a',f:.36,sd:1,D:62,h:12,o:18,col:0xff8a2b},{k:'w',f:.82,sd:1,D:62,o:27,col:0xb04dff},
  {k:'a',f:.12,sd:-1,D:60,h:13,o:20,col:0xff4a1a},{k:'a',f:.52,sd:1,D:64,h:12,o:18,col:0xeaf2ff,bl:1,sz:1.25},{k:'a',f:.74,sd:-1,D:96,h:30,o:30,col:0xff3040},{k:'a',f:.40,sd:1,D:80,h:20,o:24,col:0xff2bd6,bl:1}];
const EGG={cur:null};
function buildEgg(def){EGG.cur=null;const ti=TRACKS.indexOf(def);if(ti<0||ti>15||def.arena)return;const cf=EGGC[ti],ch=EGGW[ti],gl=GLY[ch];if(!gl||!N)return;
  const i0=straightAt(cf.f),s0=i0*SP,V=worldAt(s0,0,3.6,new V3());frame(s0,F1);const fw=F1.t.clone().setY(0).normalize(),rt=new V3().crossVectors(fw,new V3(0,1,0)).normalize().multiplyScalar(cf.sd);
  const C=V.clone().addScaledVector(fw,cf.D).addScaledVector(rt,cf.o);const UP=new V3(0,1,0);
  if(cf.k==='a'){C.copy(V).addScaledVector(fw,cf.D).addScaledVector(rt,Math.min(cf.o,cf.D*.3));C.y=V.y+cf.D*.17;const z=V.clone().sub(C).normalize(),x=new V3().crossVectors(UP,z).normalize(),y=new V3().crossVectors(z,x),pit=cf.D*.032*(cf.sz||1),cells=[];
    gl.forEach((row,r)=>[...row].forEach((b,c)=>{if(b==='1')cells.push([c-2,3-r])}));
    const geo=new THREE.OctahedronGeometry(.5,0),mat=new THREE.MeshBasicMaterial({color:new THREE.Color(cf.col).lerp(new THREE.Color(0xffffff),.45).multiplyScalar(1.5),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,fog:false});
    const im=new THREE.InstancedMesh(geo,mat,cells.length+30),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Sc=new V3();let n=0;
    const pts=[],put=(P,sz,keep)=>{const k=rnd(.8,1.25),Q2=V.clone().add(P.clone().sub(V).multiplyScalar(k));Q.setFromEuler(new THREE.Euler(Math.random()*3,Math.random()*3,0));Sc.setScalar(sz*k);M.compose(Q2,Q,Sc);im.setMatrixAt(n++,M);if(keep)pts.push(Q2)};
    for(const[c,r]of cells)put(C.clone().addScaledVector(x,c*pit).addScaledVector(y,r*pit),pit*.5,1);
    for(let k=0;k<30;k++)put(C.clone().addScaledVector(x,rnd(-12,12)*pit).addScaledVector(y,rnd(-9,9)*pit),pit*rnd(.14,.28));
    // faint constellation lines between neighbouring letter stars (they only join up from the right spot)
    const lp=[];for(let a=0;a<cells.length;a++)for(let b=a+1;b<cells.length;b++){const dc=Math.abs(cells[a][0]-cells[b][0]),dr=Math.abs(cells[a][1]-cells[b][1]);if(dc<=1&&dr<=1)lp.push(...pts[a].toArray(),...pts[b].toArray())}
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));const lm=new THREE.LineBasicMaterial({color:new THREE.Color(cf.col).lerp(new THREE.Color(0xffffff),.5),transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,fog:false});
    const ln=new THREE.LineSegments(lg,lm);ln.frustumCulled=false;ln.renderOrder=50;WG.add(ln); // decoys
    im.count=n;im.frustumCulled=false;im.renderOrder=50;WG.add(im);
    ANIM.push((dt,now)=>{const t=now*.001;let o=.85+.15*Math.sin(t*1.7+ti);mat.opacity=o;lm.opacity=.22+.1*Math.sin(t*1.1+ti);im.visible=o>.01});
    EGG.cur={V,C,ch,k:'a'}}
  else{const base=new V3(C.x,Math.min(V.y-4,0),C.z),py=2.7,hh=V.y-base.y+13,y0=hh+8*py,ROWS=Math.min(44,Math.floor((y0-3)/py)+1),tw=16,th=y0+6;const toV=V.clone().sub(base).setY(0).normalize(),ang=Math.atan2(toV.x,toV.z);
    const g=new THREE.Group();g.position.copy(base);g.rotation.y=ang;WG.add(g);
    const body=new THREE.Mesh(new THREE.BoxGeometry(tw,th,tw),new THREE.MeshStandardMaterial({color:0x0b0f1c,roughness:.8,metalness:.3}));body.position.y=th/2;g.add(body);
    
    const COLS=9,ww=1.05,wh=1.6,px=1.55;const wgeo=new THREE.PlaneGeometry(ww,wh),wmat=new THREE.MeshBasicMaterial({color:0xffffff,fog:true});
    const im=new THREE.InstancedMesh(wgeo,wmat,COLS*ROWS),M=new THREE.Matrix4(),col=new THREE.Color(),dim=[],isL=[];let n=0;
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){M.makeTranslation((c-(COLS-1)/2)*px,y0-r*py,tw/2+.06);im.setMatrixAt(n,M);const lr=r-5,lc=c-2,L=lr>=0&&lr<7&&lc>=0&&lc<5&&gl[lr][lc]==='1';const inB=lr>=-1&&lr<8&&lc>=-1&&lc<6;isL.push(L);dim.push(L?.85:Math.random()<(inB?.1:.42)?rnd(.25,.5):.04);n++}
    const paint=on=>{for(let i=0;i<n;i++){{const d=dim[i];if(isL[i])col.setRGB(d,d*.96,d*1.08);else col.setRGB(d*1.0,d*.82,d*.5)}im.setColorAt(i,col)}im.instanceColor.needsUpdate=true};paint(false);g.add(im);
    
    EGG.cur={V,C:base.clone().setY(base.y+y0-8*py),ch,k:'w',paint}}}

// ================= DECOR EXTRAS: lamp posts, antennas, sky-bridges, far skyline, floating particles =================
function buildExtras(def){if(LITE||def.arena||!N)return;const o=new THREE.Object3D(),c=new THREE.Color(),cols=[new THREE.Color(TH.c1),new THREE.Color(TH.c2)];
  // lamp posts just outside the walls: they whip past and give the sense of speed
  const post=[];const step=Math.max(8,Math.round(46/SP));for(let i=step,n=0;i<N-step/2;i+=step,n++){if(Ub[i].y<.93||inTun(i*SP))continue;const sg=n%2?1:-1,b=P[i].clone().addScaledVector(Rb[i],sg*(XMAX+1.5));let ok=true;for(let j=0;j<N;j+=6){const dd=Math.min(Math.abs(j-i),N-Math.abs(j-i));if(dd*SP<40)continue;if(P[j].distanceToSquared(b)<30*30){ok=false;break}}if(ok)post.push([i,sg])}
  if(post.length){const H=6.4,pm=new THREE.MeshStandardMaterial({color:0x222a3e,metalness:.85,roughness:.38}),pg=mergeGeo([new THREE.CylinderGeometry(.09,.2,H,6).translate(0,H/2,0),new THREE.BoxGeometry(2.3,.12,.3).translate(-1.05,H,0),new THREE.CylinderGeometry(.34,.42,.7,6).translate(0,.2,0)]),
      hg=new THREE.BoxGeometry(1.7,.07,.2).translate(-1.25,H-.1,0),hm=new THREE.MeshBasicMaterial({color:0xffffff}),I=new THREE.InstancedMesh(pg,pm,post.length),J=new THREE.InstancedMesh(hg,hm,post.length),gm=new THREE.InstancedMesh(new THREE.PlaneGeometry(4.6,4.6).translate(-1.25,H-.1,0),new THREE.MeshBasicMaterial({map:puff,transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),post.length),mm=new THREE.Matrix4(),q=new V3(),x=new V3();
    post.forEach(([i,sg],k)=>{x.copy(Rb[i]).multiplyScalar(sg);q.crossVectors(x,Ub[i]);mm.makeBasis(x,Ub[i],q);mm.setPosition(P[i].clone().addScaledVector(Rb[i],sg*(XMAX+1.15)).addScaledVector(Ub[i],YMAX-.6));I.setMatrixAt(k,mm);J.setMatrixAt(k,mm);gm.setMatrixAt(k,mm);c.copy(cols[(k>>1)%2]);J.setColorAt(k,c.clone().multiplyScalar(3.2));gm.setColorAt(k,c)});
    I.frustumCulled=J.frustumCulled=gm.frustumCulled=false;WG.add(I,J,gm)}
  // particles wrapped around the camera: snow, embers, spores or neon dust depending on the circuit
  {const ice=TH.sky.star===1&&TH.c1==='#bff9ff',mag=!!TH.magma,n=opt.q>=2?420:240,B=90,ps=new Float32Array(n*3),sd=new Float32Array(n);for(let i=0;i<n;i++){ps.set([Math.random()*B,Math.random()*B,Math.random()*B],i*3);sd[i]=Math.random()}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(ps,3));g.setAttribute('aS',new THREE.BufferAttribute(sd,1));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:SHT,uA:{value:new THREE.Color(ice?0xffffff:mag?0xff7a2a:TH.c1)},uB:{value:new THREE.Color(ice?0xbfe4ff:mag?0xffc04a:TH.c2)},uV:{value:new V3(ice?2.5:.8,ice?-5:mag?4.5:.5,.6)},uH:{value:1}},
      vertexShader:'uniform float uT,uH;uniform vec3 uV;attribute float aS;varying float vA,vS;void main(){float B=90.;vec3 p=position+uV*uT*(.5+aS)+vec3(sin(uT*.7+aS*40.),0.,cos(uT*.6+aS*30.))*1.4;vec3 q=mod(p-cameraPosition,B)-B*.5+cameraPosition;vec4 mv=viewMatrix*vec4(q,1.);float d=-mv.z;vS=aS;vA=smoothstep(45.,18.,d)*smoothstep(2.5,8.,d)*(.55+.45*sin(uT*(2.+aS*3.)+aS*60.));gl_Position=projectionMatrix*mv;gl_PointSize=uH*(.09+aS*.12)/max(d,.1);}',
      fragmentShader:'uniform vec3 uA,uB;varying float vA,vS;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,r);gl_FragColor=vec4(mix(uA,uB,step(.6,vS))*a*a*vA*1.5,1.);}'});
    const pt=new THREE.Points(g,m);pt.frustumCulled=false;WG.add(pt);ANIM.push(()=>{m.uniforms.uH.value=renderer.domElement.height})}}
function mergeGeo(L){let n=0,k=0;const G=L.map(g=>g.index?g:g);for(const g of G){n+=g.attributes.position.count;k+=g.index.count}const p=new Float32Array(n*3),m=new Float32Array(n*3),u=new Float32Array(n*2),ix=new Uint32Array(k);let a=0,b=0;for(const g of G){p.set(g.attributes.position.array,a*3);m.set(g.attributes.normal.array,a*3);u.set(g.attributes.uv.array,a*2);const q=g.index.array;for(let i=0;i<q.length;i++)ix[b+i]=q[i]+a;a+=g.attributes.position.count;b+=q.length;g.dispose()}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(p,3));r.setAttribute('normal',new THREE.BufferAttribute(m,3));r.setAttribute('uv',new THREE.BufferAttribute(u,2));r.setIndex(new THREE.BufferAttribute(ix,1));return r}
// city only: roof antennas, glowing sky-bridges between close towers, and a layered skyline on the horizon
function cityExtras(blds){if(LITE||ARENA)return;const o=new THREE.Object3D(),c=new THREE.Color(),nc=TH.neon||[0x00e5ff,0xff2bd6,0x8b2dff];
  const base=blds.filter(b=>b[1]===0),near=base.filter(b=>Math.hypot(b[0]+40,b[2]+180)<1100);
  const an=[];near.forEach((b,k)=>{if(b[4]<60||hash(b[0],b[2])<.45)return;const tops=blds.filter(t=>t[0]===b[0]&&t[2]===b[2]),y=Math.max(...tops.map(t=>t[1]+t[4]));an.push([b[0],y,b[2],rnd(9,30),k])});
  if(an.length){const I=new THREE.InstancedMesh(new THREE.CylinderGeometry(.12,.55,1,5).translate(0,.5,0),new THREE.MeshStandardMaterial({color:0x2a3144,metalness:.8,roughness:.4}),an.length),J=new THREE.InstancedMesh(new THREE.TorusGeometry(1.5,.14,3,10).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff}),an.length*2);an.forEach(([x,y,z,h,k],i)=>{o.rotation.set(0,0,0);o.position.set(x,y,z);o.scale.set(1,h,1);o.updateMatrix();I.setMatrixAt(i,o.matrix);for(let j=0;j<2;j++){o.position.set(x,y+h*(.45+j*.3),z);o.scale.setScalar(1-j*.4);o.updateMatrix();J.setMatrixAt(i*2+j,o.matrix);J.setColorAt(i*2+j,c.set(nc[k%nc.length]).multiplyScalar(2.4))}});WG.add(I,J)}
  const br=[];for(let i=0;i<near.length&&br.length<46;i++)for(let j=i+1;j<near.length;j++){const a=near[i],b=near[j],d=Math.hypot(a[0]-b[0],a[2]-b[2]);if(d>78||d<34||Math.min(a[4],b[4])<46)continue;const y=Math.min(a[4],b[4])*rnd(.5,.85),mx=(a[0]+b[0])/2,mz=(a[2]+b[2])/2,[td,ty]=trackDist2D(mx,mz);if(td<34&&Math.abs(y-ty)<26)continue;br.push([mx,y,mz,d,Math.atan2(b[0]-a[0],b[2]-a[2]),i]);break}
  if(br.length){const I=new THREE.InstancedMesh(new THREE.BoxGeometry(3.4,3,1),new THREE.MeshStandardMaterial({color:0x141a2a,metalness:.75,roughness:.35}),br.length),J=new THREE.InstancedMesh(new THREE.BoxGeometry(3.6,.28,1),new THREE.MeshBasicMaterial({color:0xffffff}),br.length*2);br.forEach(([x,y,z,d,a,k],i)=>{o.rotation.set(0,a,0);o.scale.set(1,1,d);o.position.set(x,y,z);o.updateMatrix();I.setMatrixAt(i,o.matrix);for(let j=0;j<2;j++){o.position.y=y+(j?1.35:-1.35);o.updateMatrix();J.setMatrixAt(i*2+j,o.matrix);J.setColorAt(i*2+j,c.set(nc[(k+j)%nc.length]).multiplyScalar(1.7))}});WG.add(I,J)}
  const h=TH.sky.Hz,sm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:THREE.BackSide,uniforms:{uH:{value:v3c(h)},uA:{value:new THREE.Color(TH.c1)},uB:{value:new THREE.Color(TH.c2)}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 uH,uA,uB;varying vec2 vU;float h1(float x){return fract(sin(x*127.1)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){float y=vU.y;vec4 o=vec4(0.);for(int L=0;L<3;L++){float fl=float(L),n=150.+fl*70.,x=vU.x*n+fl*17.,i=floor(x),f=x-i,s=h1(i+fl*91.),w=.32+.18*h1(i+7.),H=(.16+.62*s*s*s+.12*h1(i*1.7))*(1.-fl*.2)*(.65+.35*sin(vU.x*31.+fl*2.));
      float st=step(abs(f-.5),w*(y>H*.72&&s>.5?.5:1.));float in_=st*step(y,H);if(in_>0.){vec3 c=uH*(.24-.07*fl)*(1.-y*.5)+uH*.22*exp(-y*9.);vec2 g=vec2(f*11.,y*110.),id=floor(g);float lit=step(.86,h2(id+i*3.1+fl));vec2 q=fract(g);c+=mix(uA,uB,step(.5,s))*lit*step(.25,q.x)*step(.3,q.y)*.32*(1.-fl*.18);o=vec4(c,1.);}}
      if(o.a<.5)discard;gl_FragColor=vec4(o.rgb,1.);}`});
  const sk=new THREE.Mesh(new THREE.CylinderGeometry(2500,2500,430,96,1,true).translate(0,205,0),sm);sk.position.set(-40,0,-180);sk.renderOrder=-5;WG.add(sk)}
// ================= TRACKSIDE SHOW: alien holo ads, pilot support panels, grandstands, airships, sky lanes, floating isles =================
const ADS={tex:null,cv:null},FAN={spots:[],tex:null,sig:'',items:[]};
const ADW=[['BLORP!','La boisson qui te boit','#ff2bd6','#00e5ff','can'],['VRIL’NOUILLES','8 tentacules par bol · 31h/24','#ff8a1e','#ffe066','bowl'],['OXY+','Respirer, c’est payant','#00e5ff','#d8fbff','bub'],['ORBITA MOTEL','Vue imprenable sur trou noir','#b14dff','#ff8ad8','hole'],
 ['PLASMATIK','Carburant propre (presque)','#2bff88','#eaff2b','bolt'],['HYPERPNEU','Inutile : vous flottez','#ffd02b','#ff5a2b','tire'],['TENTAGANTS','Promo : 8 doigts pour 5','#ff3c5a','#ffb0d8','hand'],['XÉNO-DENT','3 mâchoires pour le prix de 2','#7ff3ff','#ffffff','tooth'],
 ['ZÉTA-IMMO','Lune à louer · sans voisins','#8fa8ff','#ffd08a','house'],['WARTEK FM','137.0 · hardcore · speedcore','#9a5cff','#2be0ff','wave'],['VECTOR BANK','Prêt à 900 % · signez vite','#eaff2b','#2bff88','coin'],['CRYO-SPA','Revenez dans 300 ans','#bff9ff','#4da3ff','snow'],
 ['MIRE-MOI','Lentilles pour 1 à 14 yeux','#d06bff','#8dffd0','eye'],['DRONE-MIAM','Livré avant la commande','#ff9a2b','#00e5ff','drone'],['CLONE & CO','Soyez vos collègues','#2bffd0','#ff2bd6','clone'],['GRAND PRIX 3026','Neon Striker · en direct','#ff2bd6','#ffe066','flag']];
const ADT=[['NOUILLES','bowl','#ff8a1e'],['MOTEL','hole','#b14dff'],['KARAOKÉ','wave','#ff2bd6'],['ROBOTS','drone','#00e5ff'],['ARCADE','flag','#2bff88'],['BLORP!','can','#ff3c8a'],['OXY+','bub','#7ff3ff'],['VISIONS','eye','#d06bff']];
function adIcon(g,k,x,y,r,c,c2){g.save();g.translate(x,y);g.lineWidth=r*.09;g.strokeStyle=c;g.fillStyle=c;g.lineCap=g.lineJoin='round';g.shadowColor=c;g.shadowBlur=r*.22;
  const L=(...p)=>{g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a*r,b*r):g.moveTo(a*r,b*r));g.stroke()},C=(a,b,q,f,s=0,e=TAU)=>{g.beginPath();g.arc(a*r,b*r,q*r,s,e);f?g.fill():g.stroke()},E=(a,b,q,w,t=0)=>{g.beginPath();g.ellipse(a*r,b*r,q*r,w*r,t,0,TAU);g.stroke()},two=()=>{g.strokeStyle=g.fillStyle=g.shadowColor=c2};
  if(k==='can'){L([-.42,-.7],[-.42,.7]);L([.42,-.7],[.42,.7]);E(0,-.7,.42,.14);g.beginPath();g.ellipse(0,.7*r,.42*r,.14*r,0,0,Math.PI);g.stroke();two();C(-.14,-.1,.1,1);C(.16,-.18,.07,1);C(.02,.2,.13,1);L([.1,-.84],[.32,-1.1])}
  else if(k==='bowl'){g.beginPath();g.arc(0,.05*r,.75*r,0,Math.PI);g.closePath();g.stroke();two();for(let i=0;i<4;i++){g.beginPath();const a=(-.5+i*.33)*r;g.moveTo(a,0);g.bezierCurveTo(a-.3*r,-.4*r,a+.35*r,-.5*r,a+(i%2?.2:-.15)*r,-(.75+i%2*.2)*r);g.stroke()}}
  else if(k==='bub'){C(-.15,.15,.6);C(.45,-.45,.3);two();C(.62,.35,.16);C(-.35,-.05,.13,1)}
  else if(k==='hole'){C(0,0,.42);two();E(0,0,.95,.24,-.35);g.fillStyle='#000';g.shadowBlur=0;C(0,0,.36,1)}
  else if(k==='bolt'){g.beginPath();[[.15,-.95],[-.5,.12],[-.05,.12],[-.2,.95],[.5,-.2],[.05,-.2]].forEach(([a,b],i)=>i?g.lineTo(a*r,b*r):g.moveTo(a*r,b*r));g.closePath();g.stroke();g.globalAlpha=.35;g.fill()}
  else if(k==='tire'){C(0,0,.8);C(0,0,.42);two();for(let i=0;i<8;i++){const a=i*TAU/8;L([Math.cos(a)*.52,Math.sin(a)*.52],[Math.cos(a)*.7,Math.sin(a)*.7])}}
  else if(k==='hand'){C(0,.4,.4);for(let i=0;i<8;i++){const a=-Math.PI*(.02+i*.137);L([Math.cos(a)*.42,.4+Math.sin(a)*.42],[Math.cos(a)*.85,.4+Math.sin(a)*1.15])}}
  else if(k==='tooth'){g.beginPath();g.moveTo(-.6*r,-.4*r);g.bezierCurveTo(-.5*r,-1*r,-.1*r,-.6*r,0,-.6*r);g.bezierCurveTo(.1*r,-.6*r,.5*r,-1*r,.6*r,-.4*r);g.bezierCurveTo(.65*r,.2*r,.4*r,.9*r,.28*r,.85*r);g.bezierCurveTo(.15*r,.8*r,.15*r,.2*r,0,.2*r);g.bezierCurveTo(-.15*r,.2*r,-.15*r,.8*r,-.28*r,.85*r);g.bezierCurveTo(-.4*r,.9*r,-.65*r,.2*r,-.6*r,-.4*r);g.stroke()}
  else if(k==='house'){g.beginPath();g.arc(0,.35*r,.8*r,Math.PI,0);g.closePath();g.stroke();two();L([-.2,.35],[-.2,-.02],[.2,-.02],[.2,.35]);C(.55,-.7,.18,1)}
  else if(k==='wave'){for(let i=-3;i<=3;i++){const h=[.35,.8,.5,1,.6,.85,.3][i+3]*.8;if(i%2)two();else{g.strokeStyle=c}L([i*.26,-h],[i*.26,h])}}
  else if(k==='coin'){C(0,0,.8);two();L([-.35,-.4],[0,.45],[.35,-.4]);L([-.35,-.05],[.35,-.05])}
  else if(k==='snow'){for(let i=0;i<6;i++){const a=i*TAU/6,x2=Math.cos(a),y2=Math.sin(a);L([0,0],[x2*.9,y2*.9]);for(const q of[-.5,.5])L([x2*.55,y2*.55],[x2*.55+Math.cos(a+q)*.28,y2*.55+Math.sin(a+q)*.28])}}
  else if(k==='eye'){g.beginPath();g.moveTo(-.95*r,0);g.quadraticCurveTo(0,-.95*r,.95*r,0);g.quadraticCurveTo(0,.95*r,-.95*r,0);g.stroke();two();C(0,0,.34);C(0,0,.14,1)}
  else if(k==='drone'){L([-.75,-.45],[.75,-.45]);C(0,0,.32);two();for(const q of[-.75,.75])E(q,-.6,.3,.07);L([-.25,.35],[-.25,.8],[.25,.8],[.25,.35])}
  else if(k==='clone'){for(const q of[-.5,0,.5]){g.strokeStyle=q?c:c2;C(q,-.35,.24);g.beginPath();g.arc(q*r,.6*r,.42*r,Math.PI,0);g.stroke()}}
  else{L([-.6,-.8],[-.6,.9]);g.strokeRect(-.6*r,-.8*r,1.3*r,.8*r);two();for(let i=0;i<4;i++)for(let j=0;j<2;j++)if((i+j)%2===0)g.fillRect((-.56+i*.32)*r,(-.76+j*.38)*r,.28*r,.34*r)}
  g.restore()}
// invented alphabet: every sign is a seeded combination of strokes, arcs and dots
function adGly(g,sd,x,y,h){const q=n=>{const v=Math.sin(sd*12.9898+n*78.233)*43758.5453;return v-Math.floor(v)},w=h*.62;g.beginPath();const px=[0,.5,1],py=[0,.5,1];let a=[px[q(1)*3|0],py[q(2)*3|0]];g.moveTo(x+a[0]*w,y+a[1]*h);for(let i=0;i<3;i++){a=[px[q(3+i*2)*3|0],py[q(4+i*2)*3|0]];g.lineTo(x+a[0]*w,y+a[1]*h)}g.stroke();if(q(9)>.45){g.beginPath();g.arc(x+w*.5,y+h*(q(10)>.5?.25:.75),h*.17,0,TAU);g.stroke()}if(q(11)>.5)g.fillRect(x+w*.4,y+h*1.12,h*.13,h*.13)}
function adFit(g,t,w,px,f='900 #px Orbitron,sans-serif'){do{g.font=f.replace('#',px);px-=2}while(g.measureText(t).width>w&&px>10);return px}
function adDraw(g){g.clearRect(0,0,2048,2048);
  ADW.forEach(([n,sl,c,c2,ic],k)=>{const x=(k%4)*512,y=(k>>2)*256;g.save();g.beginPath();g.rect(x+4,y+4,504,248);g.clip();g.translate(x,y);
    const gr=g.createLinearGradient(0,0,512,256);gr.addColorStop(0,c+'50');gr.addColorStop(.55,c+'12');gr.addColorStop(1,c2+'48');g.fillStyle=gr;g.fillRect(0,0,512,256);
    /* faint honeycomb on one side so the ad is not flat */
    g.strokeStyle=c2+'30';g.lineWidth=1.5;for(let a=0;a<9;a++)for(let b=0;b<8;b++){const cx=290+a*30,cy=b*34+(a%2)*17;g.beginPath();for(let i=0;i<7;i++){const t=i*TAU/6;i?g.lineTo(cx+Math.cos(t)*17,cy+Math.sin(t)*17):g.moveTo(cx+17,cy)}g.stroke()}
    const flip=k%3===1,ix=flip?396:116;adIcon(g,ic,ix,120,64,c,c2);
    const tx=flip?184:328;g.textAlign='center';g.textBaseline='middle';adFit(g,n,272,66);g.shadowColor=c;g.shadowBlur=18;g.fillStyle='#fff';g.fillText(n,tx,104);g.shadowBlur=0;g.lineWidth=2;g.strokeStyle=c;g.strokeText(n,tx,104);
    adFit(g,sl,272,26,'700 #px Rajdhani,Orbitron,sans-serif');g.fillStyle=c2;g.fillText(sl,tx,162);
    g.strokeStyle=c;g.fillStyle=c;g.lineWidth=3;for(let i=0;i<13;i++)adGly(g,k*31+i*7+3,46+i*34,206,20);
    g.strokeStyle=c2;g.lineWidth=2.4;for(let i=0;i<7;i++)adGly(g,k*17+i*5+90,tx-104+i*30,34,17);
    g.restore()});
  ADT.forEach(([n,ic,c],k)=>{const x=k*256,y=1024;g.save();g.translate(x,y);const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,c+'55');gr.addColorStop(1,c+'10');g.fillStyle=gr;g.fillRect(4,4,248,504);adIcon(g,ic,128,100,60,c,'#ffffff');
    g.textAlign='center';g.textBaseline='middle';const st=Math.min(46,300/n.length),fs=Math.min(50,st*1.08);g.font=`900 ${fs}px Orbitron,sans-serif`;g.shadowColor=c;g.shadowBlur=14;g.fillStyle='#fff';[...n].forEach((q,i)=>g.fillText(q,128,206+i*st));g.shadowBlur=0;g.strokeStyle=g.fillStyle=c;g.lineWidth=4;for(let i=0;i<6;i++){adGly(g,k*41+i*3+7,24,196+i*48,24);adGly(g,k*23+i*5+2,215,196+i*48,24)};g.restore()});
  /* tall signs written only in alien */
  for(let k=0;k<8;k++){const c=['#00e5ff','#ff2bd6','#ffd02b','#2bff88','#ff5a2b','#b14dff','#7ff3ff','#ff3c5a'][k];g.save();g.translate(k*256,1536);const gr=g.createLinearGradient(0,0,256,512);gr.addColorStop(0,c+'18');gr.addColorStop(1,c+'60');g.fillStyle=gr;g.fillRect(4,4,248,504);g.strokeStyle=g.fillStyle='#fff';g.shadowColor=c;g.shadowBlur=20;g.lineWidth=11;g.lineCap='round';for(let i=0;i<3;i++)adGly(g,k*13+i*29+5,94,52+i*146,104);g.shadowBlur=0;g.strokeStyle=g.fillStyle=c;g.lineWidth=3;for(let i=0;i<9;i++){adGly(g,k*7+i*11,22,44+i*49,22);adGly(g,k*5+i*13+3,220,44+i*49,22)};g.restore()}}
function adTex(){if(ADS.tex)return ADS.tex;const t=new THREE.TextureLoader().load('adsheet-3a4531b5.webp');t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return ADS.tex=t}
/* second sheet: Jeff's own brands (big cells) and one real picture per ship */
function brTex(){if(ADS.br)return ADS.br;const t=new THREE.TextureLoader().load('pubs-46cb5b93.webp');t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return ADS.br=t}
/* sheet is 2048x3072: 0 Tabascorbo, 1 Wartek Machine, 2 Tabascorbo by Corvus, 3 the console, 4 the bottle, 5 plain Tabascorbo logo */
const BRY=[1-512/3072,512/3072,0],adB=k=>[(k&1)*.5,BRY[k>>1],.5,512/3072],adS=m=>[(m%4)/4,1-(768+(m>>2)*256)/3072,.25,256/3072],BRC=['#ff6a1a','#ff2bd6','#ffc83a','#00e5ff','#c8ff3a','#ff6a1a'],BRSEQ=[2,3,4,1,0,3];
function holoFig(c1,c2,sd){return new THREE.ShaderMaterial({transparent:true,uniforms:{uT:SHT,uC:{value:new THREE.Color(c1)},uD:{value:new THREE.Color(c2)},uS:{value:sd}},vertexShader:'uniform float uT,uS;varying vec3 vN,vV;varying float vY;float h(float x){return fract(sin(x*91.7)*4375.5);}void main(){vec3 p=position;float g=step(.95,h(floor(uT*8.)+uS));p.x+=(h(floor(p.y*12.)+floor(uT*20.))-.5)*.25*g;vY=p.y;vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform vec3 uC,uD;uniform float uT,uS;varying vec3 vN,vV;varying float vY;void main(){vec3 n=normalize(vN);float d=max(dot(n,normalize(vec3(.4,.6,.7))),0.);float f=pow(1.-abs(dot(n,vV)),2.2);float k=vY*42.,fw=fwidth(k);float s=1.-.22*(1.-clamp(fw,0.,1.))*(.5+.5*sin(k*6.2832-uT*6.));float b=smoothstep(.06,0.,abs(fract(vY*.45-uT*.22)-.5));vec3 c=(uC*(.12+d*d*.9+b*.5)+uD*(f*1.25+d*d*.16))*s;gl_FragColor=vec4(c,.94);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})}
const adW=k=>{k=((k%16)+16)%16;return[(k%4)/4,1-((k>>2)+1)/8,.25,.125]},adT=k=>{k=((k%16)+16)%16;return[(k%8)/8,1-(k<8?.75:1),.125,.25]};
function holoAdMat(tex,cyc){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{tA:{value:tex},uT:SHT,uF:{value:TH.fog[1]*.55},uY:{value:cyc}},
  vertexShader:'attribute vec4 aR,aR2;attribute vec3 aC;attribute vec2 aS;uniform float uF;varying vec2 vU;varying vec4 vR,vR2;varying vec3 vC;varying vec2 vS;varying float vF;void main(){vU=uv;vR=aR;vR2=aR2;vC=aC;vS=aS;vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);float d=length(mv.xyz)*uF;vF=exp(-d*d);gl_Position=projectionMatrix*mv;}',
  fragmentShader:`uniform sampler2D tA;uniform float uT,uY;varying vec2 vU;varying vec4 vR,vR2;varying vec3 vC;varying vec2 vS;varying float vF;float h(float x){return fract(sin(x*91.7)*4375.5);}
  vec4 smp(vec4 r,vec2 u){return texture2D(tA,r.xy+r.zw*(clamp(u,0.,1.)*.968+.016));}
  void main(){vec2 u=vU;if(!gl_FrontFacing)u.x=1.-u.x;float sg=uT*uY+vS.x*7.,cy=fract(sg),n=mod(floor(sg),2.);float tr=smoothstep(.93,1.,cy);
    float gl=max(step(.985,h(floor(uT*8.)*.37+vS.x*17.)),step(.93,cy)*.7);float off=gl*(h(floor(u.y*15.)+floor(uT*18.))-.5)*.05;vec2 q=vec2(u.x+off,u.y);float ca=.003+gl*.014;
    vec4 a=n<.5?vR:vR2,b=n<.5?vR2:vR;vec4 r=u.x<tr*1.02?b:a;
    vec4 m=smp(r,q);vec4 m1=smp(r,q+vec2(ca,0.)),m2=smp(r,q-vec2(ca,0.));vec3 t=vec3(m1.r*m1.a,m.g*m.a,m2.b*m2.a);
    float fw=fwidth(u.y*70.),sl=1.-.16*(1.-clamp(fw*1.4,0.,1.))*(.5+.5*sin(u.y*70.*6.2832));
    float sw=smoothstep(.09,0.,abs(fract(u.y*.7-uT*.13+vS.x)-.5));vec2 e=min(u,1.-u)*vec2(vS.y,1.);float ed=min(e.x,e.y),aw=fwidth(ed);float fr=smoothstep(.02+aw,.02,ed)+exp(-ed*26.)*.28;
    float ln=u.x<tr&&tr<1.?exp(-abs(u.x-tr)*60.)*2.:0.;float fl=.93+.07*sin(uT*31.+vS.x*50.)*step(.6,h(floor(uT*3.)+vS.x));
    vec3 c=(t*1.25+vC*(.035+sw*.07+fr*1.15+ln))*sl*fl;float al=clamp(.8+m.a*.16+fr*.2,0.,.96);gl_FragColor=vec4(c*vF,al*vF);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`})}
// list of {m:Matrix4,r,r2,c,sd,as} -> one instanced draw
function adInst(L,tex,cyc=.11){if(!L.length)return null;const g=new THREE.PlaneGeometry(1,1),n=L.length,I=new THREE.InstancedMesh(g,holoAdMat(tex,cyc),n),R=new Float32Array(n*4),R2=new Float32Array(n*4),C=new Float32Array(n*3),S=new Float32Array(n*2),c=new THREE.Color();
  L.forEach((o,i)=>{I.setMatrixAt(i,o.m);R.set(o.r,i*4);R2.set(o.r2||o.r,i*4);c.set(o.c);C.set([c.r,c.g,c.b],i*3);S.set([o.sd,o.as],i*2)});g.setAttribute('aR',new THREE.InstancedBufferAttribute(R,4));g.setAttribute('aR2',new THREE.InstancedBufferAttribute(R2,4));g.setAttribute('aC',new THREE.InstancedBufferAttribute(C,3));g.setAttribute('aS',new THREE.InstancedBufferAttribute(S,2));I.frustumCulled=false;I.renderOrder=4;return I}
function bxUV(w,h,d,k){const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv,dm=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let i=0;i<4;i++){const j=f*4+i,t=f===2||f===3;u.setXY(j,t?0:u.getX(j)*dm[f][0]/k,t?0:u.getY(j)*dm[f][1]/k)}return g}
function buildAds(def){FAN.spots=[];FAN.items=[];FAN.sig='';FAN.g=null;if(LITE||def.arena||!N)return;const Q2=opt.q>=2,ti=TRACKS.indexOf(def),UP=new V3(0,1,0),nc=[TH.c1,TH.c2,TH.c3],rng=(()=>{let q=ti*97+13;return()=>(q=(q*16807)%2147483647)/2147483647})();for(let i=0;i<5;i++)rng();
  const ix=m=>Math.round(m/SP),flat=(i,a,b,lim)=>{for(let j=-ix(a);j<=ix(b);j+=4){const q=wi(i+j);if(Ub[q].y<lim)return false}return true},noTun=(i,a,b)=>{for(let m=-a;m<=b;m+=12)if(inTun(ws(i*SP+m)))return false;return true},
    clear=(p,i,r)=>{const r2=r*r;for(let j=0;j<N;j+=5){const dd=Math.min(Math.abs(j-i),N-Math.abs(j-i));if(dd*SP<70)continue;if(P[j].distanceToSquared(p)<r2)return false}return true},
    turn=i=>{const a=T[wi(i-ix(25))],b=T[wi(i+ix(45))];return a.x*b.z-a.z*b.x};
  const e0=EGGC[ti]?straightAt(EGGC[ti].f)*SP:-1e4,egg=s=>{const d=ws(s-e0);return d<190||d>L-15};
  const wide=[],bw=[],sh3=[],mdl=aiPick(def).filter(m=>m<20&&(m!==14||def.host===14)),SHL=[...new Set([...mdl,16,17,18,19,1,4,9])].filter(m=>m!==14),shp=k=>SHL[((k%SHL.length)+SHL.length)%SHL.length];let cs=ti%2,ks=ti*2,kt3=0,kbr=ti*2;const mast=[],hot=[],stands=[],tmp=new V3(),M=new THREE.Matrix4(),o=new THREE.Object3D();let kw=ti*3,kt=ti*5;
  const mk=(p,look,w,h,roll)=>{o.position.copy(p);o.up.copy(UP);o.lookAt(look.x,p.y+(look.y-p.y)*.25,look.z);o.scale.set(w,h,1);o.updateMatrix();return o.matrix.clone()};
  /* box beam between two points, drawn from one instanced unit cube */
  const beam=(L2,a,b,t,c)=>{const d=a.distanceTo(b);o.position.copy(a).lerp(b,.5);o.up.set(Math.abs(b.y-a.y)/d>.95?1:0,Math.abs(b.y-a.y)/d>.95?0:1,0);o.lookAt(b);o.scale.set(t,t,d);o.updateMatrix();o.up.copy(UP);L2.push([o.matrix.clone(),c])};
  const at=(i,lat,up)=>P[i].clone().addScaledVector(Rb[i],lat).addScaledVector(Ub[i],up);
  /* canyon walls: never put a panel where rock hides it */
  const rock=TH.magma||CU()?(()=>{WG.updateMatrixWorld(true);const Lm=[];WG.traverse(q=>{if(q.isMesh&&q.material&&!q.material.transparent&&(q.isInstancedMesh?CU()&&q.geometry.attributes.position.count>60&&q.userData.chk!==true:q.geometry.attributes.position.count>400))Lm.push(q)});const R=new THREE.Raycaster(),d=new V3();return(a,b)=>{d.copy(b).sub(a);const l=d.length();R.set(a,d.multiplyScalar(1/l));R.far=l+3;return R.intersectObjects(Lm,false).length>0}})():null,hid=(p,i)=>{if(!rock)return false;const e=worldAt(ws((i-ix(60))*SP),0,3.6,new V3());for(const q of[-8,8]){const c=p.clone().addScaledVector(T[i],q);c.y+=YMAX+8;if(rock(e,c))return true;if(q<0)continue;const u=worldAt(ws(i*SP),0,4,new V3());if(rock(u,c))return true}return false};
  corInit();const rail=(x,y,z)=>{const c=COR.c,a=Math.floor(x/c),b=Math.floor(y/c),d=Math.floor(z/c);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const l=COR.g.get(corK(a+i,b+j,d+k));if(l)for(const n of l){const p=P[n],dx=x-p.x,dy=y-p.y,dz=z-p.z,t=T[n];if(Math.abs(dx*t.x+dy*t.y+dz*t.z)>SP)continue;const la=Math.abs(dx*Rb[n].x+dy*Rb[n].y+dz*Rb[n].z);if(la>XMAX+.9)continue;const up=dx*Ub[n].x+dy*Ub[n].y+dz*Ub[n].z;if(up<corPro(la)+.35&&up>-3)return true}}return false},
    lift=(c,i,H)=>{const E=[75,55,38].map(m=>worldAt(ws(i*SP-m),0,4,new V3()));for(let h=0;h<=16;h+=1.5){let ok=true;for(const e of E)for(let q=.12;q<.97&&ok;q+=.035)if(rail(e.x+(c.x-e.x)*q,e.y+(c.y-H/2+h-e.y)*q,e.z+(c.z-e.z)*q))ok=false;if(ok)return h}return 6};
  const pat=['side','fan','gate','tall','side','ship','fan','side','stand','tall','side','fan','gate','ship'],gap=Math.max(62,Math.min(95,L/34));let kp=0,sd=1,ng=0,ns=0;
  /* the start straight always gets two facing grandstands */
  const doStand=(i,sg,len)=>{if(ns>=(Q2?7:4)||!flat(i,len/2+6,len/2+6,.955)||!noTun(i,len/2+10,len/2+10))return false;const p=at(i,sg*(XMAX+9),YMAX);if(!clear(p,i,30)||hid(at(i,sg*(XMAX+9),0),i))return false;for(const m of[-len/2,len/2]){const j=wi(i+ix(m));if(T[j].dot(T[i])<.985)return false}stands.push([i,sg,len]);ns++;return true};
  for(const m of[70,40,100,24])if(doStand(wi(ix(m)),1,44)){doStand(wi(ix(m)),-1,44);break}
  const s1=L-40;
  for(let s=130;s<s1;s+=gap){const i=wi(ix(s));let k=pat[kp%pat.length];if(egg(s)||GEOR.some(q=>Math.abs(q-s)<34)){continue}if(!noTun(i,30,30)||!flat(i,45,25,.9)){continue}
    const tn=turn(i);sd=Math.abs(tn)>.12?(tn>0?-1:1):-sd;
    if(k==='gate'&&(!flat(i,30,30,.955)||!clear(at(i,0,YMAX+14),i,34)))k='side';
    if(k==='stand'&&!doStand(i,sd,34))k='side';
    if(k==='stand'){kp++;continue}
    const view=P[wi(i-ix(75))];
    if(k==='gate'){const y=YMAX+11.5,l=at(i,-XMAX-2.2,YMAX-1),r=at(i,XMAX+2.2,YMAX-1),lt=at(i,-XMAX-2.2,y+3.6),rt=at(i,XMAX+2.2,y+3.6),lb=at(i,-XMAX-2.2,y-3.6),rb=at(i,XMAX+2.2,y-3.6);beam(mast,l,lt,.7);beam(mast,r,rt,.7);beam(mast,lt,rt,.6);beam(mast,lb,rb,.4);beam(hot,at(i,-XMAX-1.75,YMAX),at(i,-XMAX-1.75,y+3),.12,nc[0]);beam(hot,at(i,XMAX+1.75,YMAX),at(i,XMAX+1.75,y+3),.12,nc[1]);
      const w=(2*XMAX+1)/3,h=Math.min(6.4,w/2);for(let q=-1;q<=1;q++){const p=at(i,q*(w+.25),y);o.position.copy(p);o.up.copy(Ub[i]);o.lookAt(tmp.copy(p).sub(T[i]));o.up.copy(UP);o.scale.set(w,h,1);o.updateMatrix();const a=ADW[(((kw)%16)+16)%16];if(!q){const b=[2,4,3,0,2,1,4][(ng+ti)%7];bw.push({m:o.matrix.clone(),r:adB(b),r2:adB(b),c:BRC[b],sd:(ng*.31+1)%1,as:w/h})}else{wide.push({m:o.matrix.clone(),r:adW(kw),r2:adW(kw+8),c:nc[(q+1)%2],sd:(ng*.31+q*.11+1)%1,as:w/h});kw++}}ng++}
    else{const off=k==='fan'?9.5:k==='tall'?7:11,p=at(i,sd*(XMAX+off),0),bad=()=>!clear(p.clone().setY(p.y+YMAX+6),i,24)||hid(p,i);if(bad()){sd=-sd;p.copy(at(i,sd*(XMAX+off),0));if(bad())continue}
      const base=at(i,sd*(XMAX+.4),YMAX-.8),foot=p.clone();foot.y=base.y;if(k==='fan'){const u=foot.clone();u.y+=2.4;beam(mast,foot,u,.8)}beam(mast,base,foot,.7);
      if(k==='side'||k==='ship'){const s3=k==='ship',br=!s3&&cs%4===1,sa=s3||(!br&&cs%2===0);if(!s3)cs++;const W=br?23:18,H=W/2,c=p.clone();c.y=base.y+(s3?5.6:H*.5+3.1);c.y+=lift(c,i,H);const mm=mk(c,view,W,H),e=new V3().setFromMatrixColumn(mm,0).normalize();if(br){const q=BRSEQ[(kbr++)%6];bw.push({m:mm,r:adB(q),r2:adB(q),c:BRC[q],sd:rng(),as:2})}else if(sa){const m=s3?mdl[kt3++%Math.min(4,mdl.length)]:shp(ks++);bw.push({m:mm,r:adS(m),r2:adS(s3?m:shp(ks+4)),c:MODELS[m].glow,sd:rng(),as:2});if(s3)sh3.push([c.clone().setY(c.y+H/2+4.6),m])}else{wide.push({m:mm,r:adW(kw),r2:adW(kw+5),c:nc[kw%2],sd:rng(),as:2});kw++}
        for(const q of[-.36,.36]){const a=foot.clone().addScaledVector(e,W*q),t=a.clone();t.y=c.y-H/2;beam(mast,a,t,.34)}beam(mast,foot.clone().addScaledVector(e,-W*.4),foot.clone().addScaledVector(e,W*.4),.6);for(const q of[-1,1]){const a=c.clone().addScaledVector(e,W*.53*q),b=a.clone();a.y-=H*.56;b.y+=H*.56;beam(hot,a,b,.16,nc[q>0?0:1])}}
      else if(k==='tall'){const H=15,W=7.5,c=p.clone();c.y=base.y+10;c.y+=lift(c,i,H);const mm=mk(c,view,W,H),e=new V3().setFromMatrixColumn(mm,0).normalize();wide.push({m:mm,r:adT(((kt%8)+8)%8),r2:adT(((kt%8)+8)%8+8),c:ADT[((kt%8)+8)%8][2],sd:rng(),as:.5});kt++;const a=foot.clone().addScaledVector(e,W*.62*sd),t=a.clone();t.y=c.y+H*.56;beam(mast,a,t,.5);beam(mast,foot,a,.6);for(const q of[-.42,.42]){const b=t.clone();b.y=c.y+H*q;beam(mast,b,b.clone().addScaledVector(e,-W*.14*sd),.22)}beam(hot,a.clone().addScaledVector(e,.3*-sd),t.clone().addScaledVector(e,.3*-sd),.1,nc[1])}
      else FAN.spots.push({foot,view:view.clone(),i,sd})}
    kp++}
  // --- grandstands: tiers, roof, crowd
  if(stands.length){const cr=[],roofL=[];const deck=new THREE.MeshStandardMaterial({color:0x1a2236,metalness:.7,roughness:.45});const D=[];
    for(const st of stands){const[i,sg,len]=st;const e=T[i].clone().setY(0).normalize(),out=Rb[i].clone().multiplyScalar(sg).setY(0).normalize(),b=at(i,sg*(XMAX+3.2),YMAX+.6);const box=(a,u,f,x,y,z,L2=D,c)=>{const X=e,Y=UP,Z=new V3().crossVectors(X,Y);M.makeBasis(X,Y,Z);M.scale(tmp.set(x,y,z));M.setPosition(b.clone().addScaledVector(e,a).addScaledVector(out,f).setY(b.y+u));L2.push([M.clone(),c])};
      const R=5;for(let r=0;r<R;r++){box(0,r*1.25,r*1.75,len,1.25,1.75);box(0,r*1.25+.64,r*1.75-.8,len,.07,.09,hot,nc[r%2]);const nn=Math.floor(len/(Q2?1.5:2.2));for(let q=0;q<nn;q++)if(rng()<.86)cr.push([b.clone().addScaledVector(e,(q+.5-nn/2)*len/nn+(rng()-.5)*.4).addScaledVector(out,r*1.75).setY(b.y+r*1.25+.62),rng(),sg,out,st])}
      box(0,3.5,R*1.75+.2,len,9.5,.5);box(0,9.6,R*.9+.2,len+2,.35,R*2.1);box(0,9.4,R*.9+.2-R*1.05,len+2,.14,.14,hot,nc[0]);box(0,-1.2,R*.8,len*.8,1.4,R*1.4);box(0,-2,R*.8,len*.5,.12,R*.9,hot,nc[1]);for(const q of[-1,1]){box(q*len/2,2.6,R*.85,.4,8,R*1.75)}
      /* ticker of ads along the roof edge */
      const nT=Math.round(len/11);for(let q=0;q<nT;q++){const p=b.clone().addScaledVector(e,(q+.5-nT/2)*11).addScaledVector(out,R*.9-R*1.05+.1).setY(b.y+12);o.position.copy(p);o.lookAt(p.clone().addScaledVector(out,-1));o.scale.set(9,4.5,1);o.updateMatrix();wide.push({m:o.matrix.clone(),r:adW(kw),r2:adW(kw+3),c:nc[q%2],sd:rng(),as:2});kw++}
      box(0,14.4,R*.9-R*1.05+.35,len,.2,.2)}
    const I=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),deck,D.length);D.forEach((q,i)=>I.setMatrixAt(i,q[0]));I.frustumCulled=false;WG.add(I);
    /* crowd: three species with moving arms, scarves, flags, light sticks and camera flashes */
    const sp3=[0,1,2].map(k=>{const L2=[],pt=[],put=(g,id)=>{const u=g.index?g:g;L2.push(u);for(let i=0;i<u.attributes.position.count;i++)pt.push(id)},S=(r,w,h,x,y,z,sx=1,sy=1,sz=1)=>new THREE.SphereGeometry(r,w,h).scale(sx,sy,sz).translate(x,y,z);
      put(new THREE.CylinderGeometry(.3,.22,.72,6,1,true).translate(0,.52,0),0);put(new THREE.CylinderGeometry(.2,.31,.12,6,1,true).translate(0,.93,0),0);put(new THREE.CylinderGeometry(.19,.23,.13,6,1,true).translate(0,1.02,0),6);for(const q of[-1,1])put(new THREE.CylinderGeometry(.1,.085,.36,4,1,true).translate(q*.12,.1,0),7);
      if(k===0){put(S(.27,7,5,0,1.36,0,1,1.22,1),1);for(const q of[-1,1])put(S(.1,5,3,q*.12,1.36,.225,1,1.5,.6),2)}
      else if(k===1){put(S(.25,7,5,0,1.32,0,1.12,1,1),1);put(S(.135,6,3,0,1.36,.18,1,1,.7),2);for(const q of[-1,1]){put(new THREE.ConeGeometry(.06,.34,4,1,true).rotateZ(-q*.5).translate(q*.2,1.62,0),1);put(S(.05,4,2,q*.29,1.79,0),5)}}
      else{put(new THREE.BoxGeometry(.44,.36,.38).translate(0,1.32,0),3);put(new THREE.BoxGeometry(.36,.1,.04).translate(0,1.36,.2),2);put(new THREE.CylinderGeometry(.015,.015,.26,3,1,true).translate(.1,1.62,0),3);put(S(.055,4,2,.1,1.77,0),5)}
      for(const q of[-1,1]){put(new THREE.CylinderGeometry(.07,.055,.62,4,1,true).translate(q*.36,.62,0),q<0?10:11);put(S(.085,4,3,q*.36,.29,0),q<0?10:11)}
      if(k===0)put(new THREE.CylinderGeometry(.035,.035,.55,4,1,true).translate(.36,.02,0),12);
      if(k===1){put(new THREE.CylinderGeometry(.02,.02,.95,3,1,true).translate(.36,-.12,0),11);put(new THREE.PlaneGeometry(.85,.5,4,1).translate(.36+.43,-.34,0),13)}
      if(k===2)put(new THREE.BoxGeometry(.2,.13,.03).translate(.36,.2,.06),14);
      const g=mergeGeo(L2);g.setAttribute('aP',new THREE.Float32BufferAttribute(pt,1));return g});
    const sm=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:SHT,uA:{value:new THREE.Color(TH.c1)},uB:{value:new THREE.Color(TH.c2)}},vertexShader:`attribute float aP,aS;uniform float uT;varying float vP,vS,vF,vH;varying vec3 vN;
      void main(){vec3 p=position,n=normal;float sd=aS*61.;vec3 o=instanceMatrix[3].xyz;float w=pow(max(0.,sin(uT*1.25+(o.x+o.z)*.09)),6.),mood=.5+.5*sin(uT*.37+sd),j=abs(sin(uT*(3.2+aS*2.4)+sd));
        if(aP>9.5){float q=aP<10.5?-1.:1.;vec3 pv=vec3(q*.3,.9,0.);if(aP>12.5&&aP<13.5){float x=p.x-.36;p.z+=sin(x*6.-uT*7.+sd)*.12*x;}
          float up=clamp(max(w,smoothstep(.35,.8,mood))+(q>0.?.35:0.),0.,1.);float an=q*mix(.25,2.55+.38*sin(uT*(4.+aS*3.)+sd+q),up);float c=cos(an),s=sin(an);p-=pv;p.xy=mat2(c,s,-s,c)*p.xy;n.xy=mat2(c,s,-s,c)*n.xy;p+=pv;}
        else if(aP>.5&&aP<5.5){float tw=.35*sin(uT*.9+sd*1.7);float c=cos(tw),s=sin(tw);p.xz=mat2(c,s,-s,c)*p.xz;n.xz=mat2(c,s,-s,c)*n.xz;}
        float hop=j*(.05+.2*mood+.42*w);p.y+=hop;p.x+=sin(uT*1.6+sd)*.06*p.y;p*=1.12+.28*fract(aS*13.);
        vP=aP;vS=aS;vH=position.y;vF=step(.985,fract(sin(floor(uT*5.)*7.7+sd)*437.5));vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*n);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}`,
      fragmentShader:`uniform vec3 uA,uB;varying float vP,vS,vF,vH;varying vec3 vN;vec3 pal(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}
      void main(){vec3 n=normalize(gl_FrontFacing?vN:-vN);float l=.32+.5*max(n.y,0.)+.3*max(dot(n,normalize(vec3(.5,.35,.6))),0.);float a=fract(vS*7.),b=fract(vS*23.);
        vec3 skin=a<.3?vec3(.36,.62,.3):a<.5?vec3(.52,.4,.72):a<.68?vec3(.3,.52,.72):a<.84?vec3(.74,.45,.28):vec3(.55,.57,.6);vec3 team=mix(uA,uB,step(.5,b));vec3 shirt=b<.45?team*.3+.03:pal(vS*3.)*.2+.04;
        vec3 c;if(vP<.5){c=shirt*l;if(abs(vH-.56)<.05)c+=team*.5;}else if(vP<1.5)c=skin*l;else if(vP<2.5)c=mix(vec3(.02),team*1.6,step(.55,a))+.06;else if(vP<3.5)c=vec3(.42,.46,.54)*l;else if(vP<5.5)c=team*1.7;else if(vP<6.5)c=(step(.5,fract(vS*31.))>.5?uA:uB)*(.5+.4*l);else if(vP<7.5)c=vec3(.09,.1,.15)*l;else if(vP<11.5)c=mix(skin,shirt,step(.6,vH))*l;else if(vP<12.5)c=pal(floor(vS*6.)/6.)*1.5+.15;else if(vP<13.5)c=team*(.55+.5*l)*(.75+.35*step(.5,fract(vH*4.)));else c=mix(vec3(.25,.45,.6),vec3(3.),vF);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
    const near=[];for(const st of stands)for(let k=0;k<3;k++){const l=cr.filter(q=>q[4]===st&&(q[1]*97|0)%3===k);if(!l.length)continue;const g=sp3[k].clone(),aS=new Float32Array(l.length),I=new THREE.InstancedMesh(g,sm,l.length),cen=new V3();l.forEach(([p,r,sg,out],i)=>{o.position.copy(p);o.up.copy(UP);o.lookAt(p.clone().sub(out));o.scale.setScalar(1);o.updateMatrix();I.setMatrixAt(i,o.matrix);aS[i]=r;cen.addScaledVector(p,1/l.length)});g.setAttribute('aS',new THREE.InstancedBufferAttribute(aS,1));I.computeBoundingSphere();I.boundingSphere.radius+=3;I.name='crowd';WG.add(I);near.push([I,cen])}
    ANIM.push(()=>{for(const[I,c]of near)I.visible=c.distanceToSquared(camera.position)<44100});
    /* sweeping searchlights behind the stands */
    const sg2=new THREE.CylinderGeometry(5,.35,90,14,1,true).translate(0,45,0),lm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT:SHT,uC:{value:new THREE.Color(TH.c1)},uD:{value:new THREE.Color(TH.c2)}},vertexShader:'attribute float aK;uniform float uT;varying float vY,vK,vE;void main(){vec3 p=position;vY=p.y/90.;vK=aK;float a=sin(uT*.35+aK*9.)*.42,b=cos(uT*.27+aK*5.)*.3;vec3 n=normal;p.x+=p.y*a;p.z+=p.y*b;vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vec3 v=normalize(cameraPosition-w.xyz);vE=pow(abs(dot(normalize(n),v)),2.);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform vec3 uC,uD;varying float vY,vK,vE;void main(){float a=(1.-vY)*(1.-vY)*vE*.2;gl_FragColor=vec4(mix(uC,uD,step(.5,vK))*a,1.);}'});
    const LL=[];for(const[i,sg,len]of stands)for(const q of[-1,1]){const p=at(i,sg*(XMAX+13),YMAX+9).addScaledVector(T[i],q*len*.42);LL.push(p)}const sI=new THREE.InstancedMesh(sg2,lm,LL.length),aK=new Float32Array(LL.length);LL.forEach((p,i)=>{M.makeTranslation(p.x,p.y,p.z);sI.setMatrixAt(i,M);aK[i]=(i*.37)%1});sg2.setAttribute('aK',new THREE.InstancedBufferAttribute(aK,1));sI.frustumCulled=false;sI.renderOrder=5;WG.add(sI)}
  // --- smooth path that follows the circuit from above (sky lanes and airships use it)
  const K=160,pth=[];for(let k=0;k<K;k++){const c=Math.round(k/K*N),v=new V3();let n=0,ym=-1e9;for(let j=-ix(90);j<=ix(90);j+=ix(15)){const q=P[wi(c+j)];v.add(q);ym=Math.max(ym,q.y);n++}v.multiplyScalar(1/n);v.y=ym*.7+v.y*.3;pth.push(v)}
  const pat2=new THREE.CatmullRomCurve3(pth,true),LUT=pat2.getSpacedPoints(400),LTN=LUT.slice(0,400).map((q,i)=>{const v=new V3();for(let j=1;j<=9;j++)v.add(LUT[(i+j)%400]).sub(LUT[(i+400-j)%400]);return v.setY(0).normalize()});const lane=(f,off,up,p,t)=>{f=((f%1)+1)%1;const x=f*400,a=Math.floor(x),b=(a+1)%400,k=x-a;/* cubic position and blended heading: no more visible steps */const A=LUT[(a+399)%400],B=LUT[a],C=LUT[b],D=LUT[(a+2)%400],k2=k*k,k3=k2*k,w0=(-k3+2*k2-k)/2,w1=(3*k3-5*k2+2)/2,w2=(-3*k3+4*k2+k)/2,w3=(k3-k2)/2;p.set(A.x*w0+B.x*w1+C.x*w2+D.x*w3,A.y*w0+B.y*w1+C.y*w2+D.y*w3,A.z*w0+B.z*w1+C.z*w2+D.z*w3);const c=LTN[a],d=LTN[b];t.copy(c).lerp(d,k).normalize();p.x-=t.z*off;p.z+=t.x*off;p.y+=up;return p};
  const rise=(off,up,r)=>{let A=new Float32Array(400);const R2=(r+XMAX+6)**2;for(let i=0;i<400;i++){const t=LTN[i],x=LUT[i].x-t.z*off,z=LUT[i].z+t.x*off;let m=-1e9;for(let j=0;j<N;j+=4){const q=P[j],a=q.x-x,b=q.z-z;if(a*a+b*b<R2&&q.y>m)m=q.y}A[i]=Math.max(0,m+17+r*.55-LUT[i].y-up)}const w=Math.max(3,Math.ceil(26/(L/400))),B=A.map((_,i)=>{let m=0;for(let j=-2*w;j<=2*w;j++)m=Math.max(m,A[(i+j+800)%400]);return m});let C=B;for(let k=0;k<3;k++)C=C.map((_,i)=>{let s=0;for(let j=-w>>1;j<=w>>1;j++)s+=C[(i+j+400)%400];return s/((w>>1)-(-w>>1)+1)});return f=>{f=((f%1)+1)%1*400;const a=Math.floor(f),k=f-a;return C[a%400]*(1-k)+C[(a+1)%400]*k}};
  const RL=[[58,34],[66,41],[-62,46],[-70,38]].map(([a,b])=>rise(a,b,5));
  {const n=Q2?96:54,g=mergeGeo([new THREE.ConeGeometry(.9,3.4,5).rotateX(Math.PI/2).translate(0,0,1.9),new THREE.BoxGeometry(1.7,.8,2.6),new THREE.BoxGeometry(3.4,.14,1.2).translate(0,0,-.7)]),I=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0x39445e,metalness:.8,roughness:.35}),n),tl=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.22,3.8).translate(0,0,-3),new THREE.MeshBasicMaterial({color:0xffffff}),n),c=new THREE.Color(),V=[],p=new V3(),t=new V3(),t2=new V3();
    for(let k=0;k<n;k++){const l=k%4,dir=l%2?-1:1;V.push([rng(),[58,66,-62,-70][l],[34,41,46,38][l]+rng()*3,dir*(l<2?40:52)*(.9+rng()*.2)/Math.max(L,1),1+rng()*.7]);tl.setColorAt(k,c.set(dir>0?'#ff4060':'#d8f4ff').multiplyScalar(2.2))}
    I.frustumCulled=tl.frustumCulled=false;WG.add(I,tl);ANIM.push((dt,now)=>{const T0=now*.001;for(let k=0;k<n;k++){const v=V[k],f=v[0]+T0*v[3];lane(f,v[1],v[2],p,t);p.y+=RL[k%4](f);if(v[3]<0)t.negate();t2.crossVectors(UP,t);M.makeBasis(t2,UP,t);M.scale(p.y>-1e8?tmp.set(v[4],v[4],v[4]):tmp);M.setPosition(p);I.setMatrixAt(k,M);tl.setMatrixAt(k,M)}I.instanceMatrix.needsUpdate=tl.instanceMatrix.needsUpdate=true})}
  // --- advertising airships
  {const n=Q2?5:3,bA=[[0,2,4][ti%3],[1,3][ti%2]],hull=mergeGeo([new THREE.SphereGeometry(1,20,12).scale(10,9,30),new THREE.BoxGeometry(6,3,14).translate(0,-9.6,2),new THREE.BoxGeometry(.7,17,8).translate(0,0,-27),new THREE.BoxGeometry(17,.7,8).translate(0,0,-27)]),hm=new THREE.MeshStandardMaterial({color:0x2a3350,metalness:.75,roughness:.38}),rg=new THREE.TorusGeometry(1,.02,4,40);
    const p=new V3(),t=new V3();for(let k=0;k<n;k++){const G=new THREE.Group();G.name='airship';const h=new THREE.Mesh(hull,hm);G.add(h);const S=[];for(const sgn of[-1,1]){o.position.set(sgn*10.6,0,0);o.rotation.set(0,sgn*Math.PI/2,0);o.scale.set(40,20,1);o.updateMatrix();const m=shp(ks++);S.push({m:o.matrix.clone(),r:k%5===0||k%5===2?adB(bA[k%5>>1]):adS(m),r2:k%5===0||k%5===2?adS(m):adS(shp(ks+7)),c:k%5===0||k%5===2?BRC[bA[k%5>>1]]:MODELS[m].glow,sd:rng(),as:2})}const sI=adInst(S,brTex(),.09);sI.material.side=THREE.FrontSide;G.add(sI);for(const z of[-14,0,14]){const q=Math.sqrt(1-z*z/900),r=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:hdr(nc[k%2],2)}));r.scale.set(10.15*q,9.15*q,10);r.position.z=z;G.add(r)}
      WG.add(G);const f0=(k+.35)/n,off=(k%2?-1:1)*(66+rng()*18),up=31+rng()*9,RA=rise(off,up,34);ANIM.push((dt,now)=>{const T0=now*.001;lane(f0+T0*6/L,off,up+Math.sin(T0*.3+k)*2,p,t);p.y+=RA(f0+T0*6/L);G.position.copy(p);G.rotation.y=Math.atan2(t.x,t.z)+(off>0?.88:-.88)})}}
  // --- floating isles: five kinds of cyberpunk districts fill the empty circuits (sea, ice, desert, lava, space)
  if((!CU()||TR.theme==='nebula')&&(TH.build===buildOcean||TH.build===buildDesert||TH.build===buildMagma||TH.noPyl)){
    const fm=new THREE.ShaderMaterial({uniforms:{uT:SHT,uFc:{value:new THREE.Color(TH.fog[0])},uFd:{value:TH.fog[1]*.8},uA:{value:new THREE.Color(TH.c1)},uB:{value:new THREE.Color(TH.c2)},uC:{value:new THREE.Color(TH.c3)}},
      vertexShader:'attribute vec3 aB;varying vec2 vU;varying vec3 vB,vN,vV;varying float vI;void main(){vU=uv;vB=aB;vec3 o=instanceMatrix[3].xyz;vI=fract(sin(dot(floor(o.xz),vec2(12.98,78.23)))*437.58);vec4 w=instanceMatrix*vec4(position,1.);vN=normalize(mat3(instanceMatrix)*normal);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:`uniform float uT,uFd;uniform vec3 uFc,uA,uB,uC;varying vec2 vU;varying vec3 vB,vN,vV;varying float vI;
      float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
      float bx(vec2 f,vec2 a,vec2 b,vec2 w){vec2 s=smoothstep(a-w,a+w,f)*(1.-smoothstep(b-w,b+w,f));return s.x*s.y;}
      void main(){vec3 N=normalize(vN),V=normalize(vV);float st=vB.x,sd=floor(vB.y*997.+.5)+floor(vI*50.+.5);vec2 u=vU,fw=fwidth(u)+1e-4;float fr=pow(1.-max(dot(N,V),0.),3.);
        /* each isle has its own pair of neon colours */
        vec3 a=vI<.3?uA:vI<.52?vec3(.0,.75,1.):vI<.76?vec3(1.,.1,.55):vec3(1.,.42,.06),b=vI<.3?uB:vI<.52?vec3(1.,.12,.6):vI<.76?vec3(.1,.95,.8):vec3(.35,.25,1.);
        float ky=max(0.,dot(N,normalize(vec3(.4,.55,.6))));vec3 base=mix(vec3(.014,.018,.032),vec3(.045,.055,.085),h(vec2(sd,3.)));vec3 c=base*(.45+.9*ky)+mix(a,b,vB.z)*fr*.16;vec3 e=vec3(0.);
        if(abs(N.y)<.6){
          if(st<.5){vec2 z=vec2(.95,1.45),i=floor(u/z),f=u/z-i;float l=h(i+sd),on=step(.5,l);float m=bx(f,vec2(.2,.2),vec2(.8,.78),fw/z);float av=clamp(max(fw.x/z.x,fw.y/z.y)*1.4-.35,0.,1.);m=mix(m*on,.17,av);vec3 k=l>.9?a:l>.82?b:mix(vec3(1.,.72,.42),vec3(.75,.88,1.),step(.68,l));e=k*m*(.45+.75*h(i.yx+sd));}
          else if(st<1.5){float z=1.9,i=floor(u.y/z),f=u.y/z-i;float seg=floor(u.x/2.6+h(vec2(i,sd))*3.),l=h(vec2(seg,i)+sd);float m=smoothstep(.34-fw.y/z,.34+fw.y/z,f)*(1.-smoothstep(.72-fw.y/z,.72+fw.y/z,f));m=mix(m,.38,clamp(fw.y/z*1.6-.4,0.,1.));e=mix(vec3(.5,.75,1.),a,.62)*m*(.05+.62*step(.42,l)*(.35+.65*l));c*=1.-.25*m;}
          else if(st<2.5){float z=1.25,i=floor(u.x/z),f=u.x/z-i;float m=smoothstep(.4-fw.x/z,.4+fw.x/z,f)*(1.-smoothstep(.6-fw.x/z,.6+fw.x/z,f));m=mix(m,.2,clamp(fw.x/z*1.6-.4,0.,1.));float r=h(vec2(i,sd));float p=smoothstep(.55,1.,fract(u.y*.03-uT*(.1+r*.16)+r));e=mix(a,b,step(.6,r))*m*(.35+1.3*p);}
          else if(st<3.5){ /* LED wall */ vec2 z=vec2(.95),i=floor(u/z),f=u/z-i;float m=mix(bx(f,vec2(.12),vec2(.88),fw/z),.6,clamp(max(fw.x,fw.y)*1.2-.3,0.,1.));float t=floor(uT*.12+vI*7.),q=mod(t+floor(sd),3.);float w;vec3 k;if(q<.5){float eq=6.+9.*abs(sin(i.x*.8+uT*2.2)*cos(i.x*.31-uT*1.3));w=step(i.y*z.y,eq+4.);k=mix(b,a,clamp(i.y/18.,0.,1.));}else if(q<1.5){w=smoothstep(.1,.5,sin(length(i-vec2(7.,14.))*.75-uT*2.6));k=mix(a,b,.5+.5*sin(uT*.5));}else{w=step(.55,fract((i.x+i.y)*.09-uT*.45));k=mix(a,vec3(1.),.15);}e=k*m*(.05+w*.85);}
          else if(st<4.5){ /* industrial metal */ vec2 z=vec2(4.,3.),i=floor(u/z),f=u/z-i;vec2 g=min(f,1.-f)*z;float s=1.-smoothstep(.05,.05+max(fw.x,fw.y),min(g.x,g.y));c*=(.8+.5*h(i+sd))*(1.-.5*s);e=vec3(1.,.55,.18)*step(.9,h(i*1.7+sd))*bx(f,vec2(.3,.4),vec2(.7,.62),fw/z)*.9;}
          else{ /* capsule flats: porthole windows */ vec2 z=vec2(1.35,1.45),i=floor(u/z),f=(u/z-i-.5)*z;float l=h(i+sd),d=max(abs(f.x),abs(f.y));c*=1.+.6*(1.-smoothstep(.56,.64,d));float m=1.-smoothstep(.33,.33+max(fw.x,fw.y),length(f));e=(l>.8?a:vec3(1.,.8,.55))*m*step(.45,l)*(.35+.7*h(i.yx+sd));}
        }else if(N.y>.6){float q=step(.94,h(floor(u/2.6)+sd));e=mix(a,b,.5)*q*.35;}
        c+=e*1.15;c+=a*exp(-max(vU.y,0.)*.35)*.05;float d=length(vV),fg=1.-exp(-d*d*uFd*uFd);c=mix(c,uFc,fg*.85);gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
    const rm=new THREE.MeshStandardMaterial({color:new THREE.Color(TH.c2).multiplyScalar(.1).add(new THREE.Color(0x171c2a)),roughness:.82,metalness:.25,flatShading:true}),VR=5,sp=[[],[],[],[],[]];
    const dm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:SHT,uA:{value:new THREE.Color(TH.c3)},uB:{value:new THREE.Color('#4dffb0')}},vertexShader:'varying vec3 vP,vN,vV;void main(){vP=position;vec4 w=instanceMatrix*vec4(position,1.);vN=normalize(mat3(instanceMatrix)*normal);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform float uT;uniform vec3 uA,uB;varying vec3 vP,vN,vV;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.5);float a=atan(vP.z,vP.x)*6.366,y=vP.y*.45;vec2 g=abs(fract(vec2(a,y))-.5),w=fwidth(vec2(a,y));float l=max(smoothstep(.5-.045-w.x,.5-.02,g.x),smoothstep(.5-.045-w.y,.5-.02,g.y));gl_FragColor=vec4(uA*(f*.55+l*.32)+uB*.05*(1.-vP.y/14.),1.);}'});
    const p=new V3(),t=new V3(),cnt=Q2?34:18;for(let k=0,tr=0;k<cnt&&tr<220;tr++){const f=(k+rng()*.8)/cnt,off=(rng()<.5?-1:1)*(66+rng()*95);lane(f,off,rng()*38-2,p,t);const sc=.75+rng()*.85;if(trackNear3D(p,32+23*sc))continue;let bad=false;for(const l of sp)for(const q of l)if(q[0].distanceTo(p)<60)bad=true;const de=ws(f*L-e0);if(bad||de<260||de>L-30)continue;sp[k%VR].push([p.clone(),sc,rng()*TAU]);k++}
    const cy=(r0,r1,h,n)=>{const g=new THREE.CylinderGeometry(r0,r1,h,n),u=g.attributes.uv,ns=g.attributes.normal;for(let i=0;i<u.count;i++)if(Math.abs(ns.getY(i))<.9)u.setXY(i,u.getX(i)*TAU*Math.max(r0,r1),u.getY(i)*h);return g.translate(0,h/2,0)};
    for(let v=0;v<VR;v++){const l=sp[v];if(!l.length)continue;let sq=v*31+7;const R=()=>(sq=(sq*16807)%2147483647)/2147483647;for(let i=0;i<4;i++)R();
      const rk=new THREE.CylinderGeometry(20,3+v%3,20+v*2.5,13,4).translate(0,-10-v*1.25-.4,0),rp=rk.attributes.position;for(let i=0;i<rp.count;i++){const y=rp.getY(i);if(y>-1)continue;const a=Math.atan2(rp.getZ(i),rp.getX(i)),q=1+.28*Math.sin(a*3+y*.4+v*2)+.16*Math.sin(a*7+y);rp.setX(i,rp.getX(i)*q);rp.setZ(i,rp.getZ(i)*q)}
      const tw=[],ab=[],nz=[],mt2=[],sg=[];const add=(g,s,z=R())=>{const sd2=R();tw.push(ixd(g));for(let i=0;i<g.attributes.position.count;i++)ab.push(s,sd2,z)},box=(x,y,z,w,h,d,s,ry=0)=>add(bxUV(w,h,d,1).translate(0,h/2,0).rotateY(ry).translate(x,y,z),s),cyl=(x,y,z,r0,r1,h,s,n=14)=>add(cy(r0,r1,h,n).translate(x,y,z),s),
        nb=(x,y,z,w,h,d,ry=0)=>nz.push(new THREE.BoxGeometry(w,h,d).rotateY(ry).translate(x,y,z)),nr=(x,y,z,r,q=.13,rx=0)=>nz.push(new THREE.TorusGeometry(r,q,4,32).rotateX(Math.PI/2+rx).translate(x,y,z)),mast2=(x,y,z,h)=>mt2.push(new THREE.CylinderGeometry(.07,.28,h,4).translate(x,y+h/2,z)),sign=(x,y,z,w,h,ry,tall)=>sg.push([x,y,z,w,h,ry,tall]);
      /* setback tower with corner neon, technical floors, antennas */
      const mega=(x,z,w,h,s,ry=0)=>{const c0=Math.cos(ry),s0=Math.sin(ry);box(x,0,z,w*1.25,h*.16,w*1.25,4,ry);box(x,h*.16,z,w,h*.42,w,s,ry);box(x,h*.58,z,w*1.1,1.1,w*1.1,4,ry);box(x,h*.58+1.1,z,w*.76,h*.28,w*.76,s,ry);box(x,h*.86+1.1,z,w*.44,h*.12,w*.44,4,ry);mast2(x,h*.98+1,z,h*.22);for(const q of[-1,1])nb(x+(q*w*.5)*c0+(q*w*.5)*s0,h*.37,z-(q*w*.5)*s0+(q*w*.5)*c0,.16,h*.42,.16);nb(x,h*.58+.5,z,w*1.13,.16,w*1.13,ry)};
      if(v===0){ /* downtown: tight megatowers joined by bridges, giant vertical signs */
        mega(0,0,8,50,0,.2);mega(-10,4,6,34,2,.5);mega(9.5,5,5.6,38,1,-.3);mega(3,-11,6,29,5,.1);mega(-7,-9,5,24,0,.7);box(12,0,-7,5,17,6,3,.4);box(-13,0,-4,4.4,13,5,5,.2);box(3,0,12.5,9,8,4,1);box(-6,0,13.5,5,11,4,0,.3);box(15,0,2,3,10,4,5);box(-4.5,20,2,9,1.6,1.8,4,-.38);box(5,24,2.6,8,1.5,1.7,4,-.45);nb(-4.5,20.8,2,9,.14,2,-.38);nb(5,24.7,2.6,8,.14,1.9,-.45);sign(4.6,22,4.9,4.6,9.2,.2,1);sign(-10,17,7.5,4,8,.5,1);sign(10,25,-1.6,7,3.5,Math.PI-.3,0);sign(12.6,18.8,-7,8,4,.4,0)}
      else if(v===1){ /* garden dome with capsule flats around it */
        for(let k=0;k<11;k++){const a=k*TAU/11+.2,hh=7+((k*5)%9)*1.7;box(Math.cos(a)*16.2,0,Math.sin(a)*16.2,4.6,hh,4.6,[5,0,5,1][k%4],-a);if(k%3===0){box(Math.cos(a)*16.2,hh,Math.sin(a)*16.2,3,3,3,4,-a);mast2(Math.cos(a)*16.2,hh+3,Math.sin(a)*16.2,6)}if(k%2)nb(Math.cos(a)*16.2,hh+.1,Math.sin(a)*16.2,4.8,.14,4.8,-a)}cyl(0,0,0,12.2,12.6,2.2,2,28);cyl(0,2,0,1.1,1.8,19,2,8);cyl(0,18.5,0,5.6,2,2.4,1,20);cyl(0,20.9,0,3.8,5.4,1.6,4,20);nr(0,20.9,0,5.6);nr(0,2.3,0,12.5);for(let k=0;k<9;k++){const a=k*2.4,r=3+k*.85;mt2.push(new THREE.CylinderGeometry(.16,.28,3.4,4).translate(Math.cos(a)*r,3.8,Math.sin(a)*r));add(new THREE.IcosahedronGeometry(1.5+(k%3)*.4,0).translate(Math.cos(a)*r,6,Math.sin(a)*r),4,1)}sign(0,25,0,9,4.5,.4,0);sign(-16.8,15,6.6,3.6,7.2,-1,1)}
      else if(v===2){ /* corporate pyramid with a light well */
        for(let k=0;k<7;k++){const w=30-k*3.8;box(0,k*4.6,0,w,4.6,w*.86,k%3===1?4:1,.3);nb(0,k*4.6+4.6,0,w*1.005,.13,w*.866,.3)}box(0,32,0,3.4,9,3.2,2,.3);mast2(0,41,0,12);nz.push(new THREE.CylinderGeometry(.45,.45,46,6).translate(0,63,0));for(const[a,b,h2]of[[17,3,21],[-17,-4,17],[4,-17,24],[-5,17.4,14]]){cyl(a,0,b,1.5,2,h2,2,10);cyl(a,h2,b,2.8,1.6,1.5,4,12);nr(a,h2+.8,b,2.9,.1);mast2(a,h2+1.5,b,5)}sign(5.2,16,13.6,12,6,.3,0);sign(17,12,5.3,3,6,.3,1)}
      else if(v===3){ /* industrial port: tanks, chimneys, containers, landing pads, crane */
        box(-6,0,-3,15,9,10,4,.1);box(-6,9,-3,9,5,7,4,.1);for(let k=0;k<3;k++){const x=-12+k*5;cyl(x,14*(k===1?1:.65),-4,.8,1.25,18+k*3,4,10);nr(x,30+k*2.5-(k===1?0:4),-4,1.15,.12)}for(let k=0;k<4;k++){cyl(9+(k%2)*6,0,-12+(k>>1)*6.2,2.7,2.7,6.5,4,16);nr(9+(k%2)*6,6.4,-12+(k>>1)*6.2,2.75,.1)}for(let k=0;k<20;k++)box(-13+(k%5)*2.7,((k/5|0)%2)*2.4,8+(k/10|0)*5.6,2.5,2.3,5.2,k%7===3?3:4,0);for(const[x,z,h2]of[[11,7,11],[15.5,-1.5,17]]){cyl(x,0,z,.9,1.4,h2,2,8);cyl(x,h2,z,5.4,4,1,4,22);nr(x,h2+1.02,z,5.1,.16);nr(x,h2+1.04,z,2.4,.1)}box(3,0,3,2.2,27,2.2,2,0);box(8,26,3,22,1.7,1.7,4,0);box(-1,23.4,3,4,4,3,0,0);mt2.push(new THREE.CylinderGeometry(.06,.06,15,4).translate(17,18.5,3));box(17,9.6,3,4,2,2.4,3,0);nb(8,27.8,3,22,.13,.2);sign(-6,17.4,2.3,11,5.5,.1,0);sign(3,16,4.4,3.4,6.8,0,1)}
      else{ /* round towers with saucers, rings and pagoda roofs */
        for(const[x,z,r,h2,s]of[[0,0,4,44,2],[-11,3,3,27,1],[9.5,-6,3.4,33,5],[6,11,2.6,21,0],[-6,-12,2.8,24,1]]){cyl(x,0,z,r*1.35,r*1.6,3,4,18);cyl(x,3,z,r*.86,r,h2-3,s,18);cyl(x,h2,z,r*2,r*.9,1.7,4,24);cyl(x,h2+1.7,z,r*1.8,r*1.95,2.2,1,24);cyl(x,h2+3.9,z,r*.5,r*1.8,1.8,4,24);mast2(x,h2+5.6,z,h2*.24);nr(x,h2+1.8,z,r*2.03,.12);nr(x,h2*.55,z,r*1.35,.1)}
        for(const[x,z,n]of[[13.5,6,4],[-14,-6,5],[-3,15,3]])for(let k=0;k<n;k++){const w=6-k*.7;box(x,k*4,z,w,3,w,5,.4);add(new THREE.CylinderGeometry(w*.42,w*.86,1.1,4).rotateY(Math.PI/4+.4).translate(x,k*4+3.5,z),4);nz.push(new THREE.TorusGeometry(w*.86,.07,3,4).rotateX(Math.PI/2).rotateY(.4).translate(x,k*4+3,z))}
        sign(0,29,4.6,4.2,8.4,0,1);sign(-11,15,3.7,3.2,6.4,.2,1);sign(9.5,39.6,-6,10,5,.5,0);nz.push(new THREE.TorusGeometry(10.5,.12,4,48).rotateX(Math.PI/2+.22).translate(0,34,0))}
      add(cy(19,20,1.2,26).translate(0,-.6,0),2);nr(0,.75,0,19.9,.16);nz.push(new THREE.CylinderGeometry(3,4.6,.5,14).translate(0,-22-v*2.5,0));
      /* pipes, gantries and warning lights hanging under the rock */
      for(let k=0;k<7;k++){const a=k*.9+v,r=13+(k%3)*2.4,hh=5+((k*7)%6)*1.7;mt2.push(new THREE.CylinderGeometry(.3,.3,hh,5).translate(Math.cos(a)*r,-hh/2,Math.sin(a)*r));nz.push(new THREE.BoxGeometry(.75,.5,.75).translate(Math.cos(a)*r,-hh,Math.sin(a)*r))}
      const TG=mergeGeo(tw);TG.setAttribute('aB',new THREE.Float32BufferAttribute(ab,3));
      const X=[[TG,fm],[rk,rm],[mergeGeo(nz.map(ixd)),new THREE.MeshBasicMaterial({color:0xffffff})],[mergeGeo(mt2.map(ixd)),rm]];if(v===1)X.push([new THREE.SphereGeometry(12.3,28,9,0,TAU,0,Math.PI/2).translate(0,2,0),dm]);
      const cl=[[TH.c1,TH.c2],['#00c8ff','#ff2b9a'],['#ff2b8c','#20f0cc'],['#ff7a1a','#5a50ff']],cc=new THREE.Color(),ME=X.map(([g,m])=>{const I=new THREE.InstancedMesh(g,m,l.length);I.frustumCulled=false;if(m===dm)I.renderOrder=3;WG.add(I);return I});
      const W2=new THREE.Matrix4(),S2=new THREE.Object3D();l.forEach(([q,sc,a],i)=>{o.position.copy(q);o.rotation.set(0,a,0);o.scale.setScalar(sc);o.updateMatrix();for(const I of ME)I.setMatrixAt(i,o.matrix);
        const vi=((Math.sin(Math.floor(q.x)*12.98+Math.floor(q.z)*78.23)*437.58)%1+1)%1,cp=cl[vi<.3?0:vi<.52?1:vi<.76?2:3];ME[2].setColorAt(i,cc.set(cp[i%2]).multiplyScalar(1.8));
        for(const[x,y,z,w,h2,ry,tall]of sg){S2.position.set(x,y,z);S2.rotation.set(0,ry,0);S2.scale.set(w,h2,1);S2.updateMatrix();W2.multiplyMatrices(o.matrix,S2.matrix);wide.push({m:W2.clone(),r:tall?adT(kt):adW(kw),r2:tall?adT(kt+8):adW(kw+5),c:cp[tall?1:0],sd:rng(),as:w/h2});if(tall)kt++;else kw++}})}}
  if(CU()&&WU.signs&&TR.theme==='matrix'){for(const[x,y,z,w,h,ry]of WU.signs){o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(w,h,1);o.updateMatrix();wide.push({m:o.matrix.clone(),r:adT(((kt%8)+8)%8),r2:adT(((kt%8)+8)%8+8),c:nc[kt%3],sd:rng(),as:.5});kt++}WU.signs=null}
  // --- upload shared pieces
  const c=new THREE.Color();if(mast.length){const I=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x28324a,metalness:.85,roughness:.36}),mast.length);mast.forEach((q,i)=>I.setMatrixAt(i,q[0]));I.frustumCulled=false;WG.add(I)}
  if(hot.length){const I=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xffffff}),hot.length);hot.forEach((q,i)=>{I.setMatrixAt(i,q[0]);I.setColorAt(i,c.set(q[1]||TH.c1).multiplyScalar(2))});I.frustumCulled=false;WG.add(I)}
  const aI=adInst(wide,adTex());if(aI)WG.add(aI);const bI=adInst(bw,brTex(),.13);if(bI)WG.add(bI);
  /* real 3D ships turning above their own ad */
  {const it=sh3.map(([p,m],j)=>({p,m,mat:holoFig(MODELS[m].glow,'#ffffff',j*2.3+.7),mesh:null}));if(it.length)ANIM.push((dt,now)=>{for(const f of it){if(!f.mesh){const S=SHIPGEO[f.m];if(!S||!S.g)continue;const g=S.lo||S.g;if(!g.attributes.normal)g.computeVertexNormals();f.mesh=new THREE.Mesh(g,f.mat);f.mesh.scale.setScalar(2.7);f.mesh.position.copy(f.p);f.mesh.renderOrder=6;f.mesh.rotation.order='YXZ';WG.add(f.mesh)}
    f.mesh.visible=f.p.distanceTo(camera.position)<330;f.mesh.rotation.y=now*.0008+f.m;f.mesh.rotation.x=.22;f.mesh.position.y=f.p.y+Math.sin(now*.0013+f.m)*.4}})}
  FAN.g=new THREE.Group();WG.add(FAN.g);fanRefresh();
  ANIM.push((dt,now)=>{for(const f of FAN.items){if(!f.mesh){const g=pilGeo(f.k),lo=g&&(g.userData.lo||g);if(!lo)continue;if(!lo.attributes.normal)lo.computeVertexNormals();f.mesh=new THREE.Mesh(lo,f.mat);f.mesh.scale.setScalar(f.sc);f.mesh.position.copy(f.p);f.mesh.renderOrder=6;FAN.g.add(f.mesh)}
      const d=f.p.distanceTo(camera.position);f.mesh.visible=d<330;f.mesh.rotation.y=f.a+Math.sin(now*.0007+f.sd*6)*.45}})}
// who is on the support panels: you first, then the circuit's champion, then the rivals of this race (or the players online)
function fanList(){const L2=[],my=curPil(),seen=new Set(),nk=s=>nickOk(s).toUpperCase(),add=(k,top,n,sub)=>{const id=k+n;if(k==null||!PILOTS[k]||seen.has(id))return;seen.add(id);L2.push({k,top,n,sub})};
  const me=nk(store.nick||'');/* your own panel: one circuit out of two, and only once there */const ti=TRACKS.indexOf(TR);if(ti%2===0)add(my,'ALLEZ '+(me&&me!=='TOI'?me:'CHAMPION')+' !',PILOTS[my].n,'FAN CLUB OFFICIEL');
  if(NET.on){for(const c of cars)if(!c.me&&!c.bot&&c.model!=null)add(PORDER[c.model%16],'ON EST AVEC TOI',nk(c.name)||'PILOTE','TEAM '+PILOTS[PORDER[c.model%16]].n)}
  if(TR.host!=null)add(PORDER[TR.host],'CHAMPION DU CIRCUIT',PILOTS[PORDER[TR.host]].n,'★ INVAINCU ICI ★');
  const tp=['FONCE !','NUMÉRO 1','PLUS VITE !','ON T’AIME','ÉCRASE-LES !'];aiPick(TR).slice(0,8).forEach((m,i)=>{const k=PORDER[m];if(k!==my&&m!==TR.host&&m!==14)add(k,tp[i%5],PILOTS[k].n,PILOTS[k].s.split('·')[1].trim().toUpperCase())});return L2.slice(0,6)}
function fanRefresh(){if(!FAN.g||!FAN.spots.length)return;const F=fanList(),sig=F.map(f=>f.k+f.n+f.top).join('|');if(sig===FAN.sig)return;FAN.sig=sig;
  FAN.g.traverse(o=>{if(o.isMesh&&o.material){o.material.dispose();if(o.isInstancedMesh)o.geometry.dispose()}});FAN.g.clear();FAN.items=[];if(FAN.tex)FAN.tex.dispose();
  const cv=document.createElement('canvas');cv.width=1536;cv.height=1536;const g=cv.getContext('2d'),draw=()=>{g.clearRect(0,0,1536,1536);F.forEach((f,j)=>{const x=(j%3)*512,y=(j/3|0)*768,c=PILOTS[f.k].c[0],c2=PILOTS[f.k].c[1];g.save();g.beginPath();g.rect(x+4,y+4,504,760);g.clip();g.translate(x,y);
      const gr=g.createRadialGradient(256,350,20,256,350,430);gr.addColorStop(0,c+'34');gr.addColorStop(1,c+'06');g.fillStyle=gr;g.fillRect(0,0,512,768);g.save();g.translate(256,350);for(let i=0;i<24;i++){g.rotate(TAU/24);g.fillStyle=c+(i%2?'16':'05');g.beginPath();g.moveTo(0,0);g.lineTo(-52,-600);g.lineTo(52,-600);g.fill()}g.restore();
      g.strokeStyle=c+'90';g.lineWidth=3;for(const r of[150,196,204])g.beginPath(),g.arc(256,350,r,0,TAU),g.stroke();
      g.fillStyle=c;g.fillRect(0,0,512,84);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#05060c';adFit(g,f.top,480,50);g.fillText(f.top,256,46);
      g.fillStyle='#04060eee';g.fillRect(0,566,512,202);g.fillStyle=c;g.fillRect(0,566,512,6);g.fillStyle='#fff';g.shadowColor=c;g.shadowBlur=22;adFit(g,f.n,476,96);g.fillText(f.n,256,642);g.shadowBlur=0;g.fillStyle=c2;adFit(g,f.sub,470,32,'700 #px Rajdhani,Orbitron,sans-serif');g.fillText(f.sub,256,722);
      g.strokeStyle=g.fillStyle=c2;g.lineWidth=4;for(let i=0;i<5;i++){adGly(g,f.k*9+i*5,22,140+i*78,36);adGly(g,f.k*7+i*3+40,468,140+i*78,36)}g.restore()})};draw();
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;FAN.tex=t;try{document.fonts.load('900 60px Orbitron').then(()=>{if(FAN.tex===t){draw();t.needsUpdate=true}}).catch(()=>{})}catch(e){}
  const A=[],o=new THREE.Object3D(),W=11,H=16.5,rings=[];FAN.spots.forEach((s,j)=>{const pool=F.map((_,i)=>i).filter(i=>F[i].k!==curPil()&&F[i].k!==PORDER[14]),q=j<F.length||!pool.length?j%F.length:pool[(j-F.length)%pool.length],f=F[q],P0=PILOTS[f.k],c=s.foot.clone();c.y+=H/2+2.6;o.position.copy(c);o.rotation.set(0,0,0);o.lookAt(s.view.x,c.y+(s.view.y-c.y)*.2,s.view.z);const a=o.rotation.clone();const fw=new V3(s.view.x-c.x,0,s.view.z-c.z).normalize();o.scale.set(W,H,1);o.updateMatrix();const r=[(q%3)/3,1-((q/3|0)+1)/2,1/3,.5];A.push({m:o.matrix.clone(),r,c:P0.c[0],sd:(j*.37+.11)%1,as:W/H});
    const p=s.foot.clone().addScaledVector(fw,2.6);p.y+=6.9;const sc=P0.id==='chitin'?4.6:5.2;
    const mat=holoFig(P0.c[0],P0.c[1],j*1.7);
    FAN.items.push({k:f.k,p,sc,a:Math.atan2(fw.x,fw.z),mat,sd:j*.37,mesh:null});rings.push([p.clone().setY(p.y-.1),P0.c[0]])});
  const I=adInst(A,t,0);if(I)FAN.g.add(I);const R=new THREE.InstancedMesh(new THREE.TorusGeometry(2.1,.07,4,36).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff}),rings.length),M=new THREE.Matrix4(),c=new THREE.Color();rings.forEach(([p,q],i)=>{M.makeTranslation(p.x,p.y,p.z);R.setMatrixAt(i,M);R.setColorAt(i,c.set(q).multiplyScalar(2.2))});R.frustumCulled=false;FAN.g.add(R)}

// ================= AMETHYST FOREST: crystal trees, geodes, glowing mushrooms, floating shards, geode rings around the road =================
const GEOR=[];
const ixd=g=>{if(!g.index){const n=g.attributes.position.count;g.setIndex([...Array(n).keys()])}return g};
function floraMat(){return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:SHT,uFc:{value:new THREE.Color(TH.fog[0])},uFd:{value:TH.fog[1]*.9},uA:{value:new THREE.Color(TH.c1)},uB:{value:new THREE.Color(TH.c2)},uC:{value:new THREE.Color(TH.c3)},uK0:{value:new V3(...(TR.theme==='ice'?[.05,.13,.22]:TR.theme==='runic'?[.035,.032,.02]:[.05,.03,.085]))},uK1:{value:new V3(...(TR.theme==='ice'?[.34,.52,.68]:TR.theme==='runic'?[.17,.14,.08]:[.13,.08,.2]))}},
  vertexShader:`attribute float aG;attribute vec3 aC;attribute float aS;uniform float uT;varying vec3 vN,vV,vC,vL;varying float vG,vS,vD;varying vec2 vU;
  void main(){vU=uv;vec3 p=position;float t=uT*.7+aS*40.;if(aG<2.5){float k=p.y*p.y;p.x+=sin(t+p.y*2.)*.012*k;p.z+=cos(t*.8+p.y*2.)*.012*k;}if(aG>1.5&&aG<2.5)p.x+=sin(t*1.7+position.x*30.)*.006;if(aG>4.5&&aG<5.5)p.y+=sin(t*.9)*.12;
    vec4 w=instanceMatrix*vec4(p,1.);vL=position;vN=normalize(mat3(instanceMatrix)*normal);vV=cameraPosition-w.xyz;vD=length(vV);vC=aC;vG=aG;vS=aS;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 uFc,uA,uB,uC;uniform float uFd,uT;uniform vec3 uK0,uK1;varying vec3 vN,vV,vC,vL;varying float vG,vS,vD;varying vec2 vU;float h(float x){return fract(sin(x*91.7)*4375.5);}
  void main(){vec3 V=normalize(vV),N=normalize(vN);if(dot(N,V)<0.)N=-N;float f=1.-max(dot(N,V),0.),fr=f*f*f;float up=N.y*.5+.5;float ky=max(0.,dot(N,normalize(vec3(.45,.6,.5))));vec3 c;
    if(vG<.5){ /* bark with veins of light */ float a=atan(vL.z,vL.x);float ve=smoothstep(.86,1.,sin(vL.y*38.+a*2.+sin(vL.y*13.+vS*9.)*2.2));c=mix(uK0,uK1,ky)+uA*fr*.55+vC*ve*(.55+.45*sin(uT*1.3-vL.y*9.+vS*20.));}
    else if(vG<1.5){ /* crystal leaves */ float s=pow(max(0.,dot(reflect(-V,N),normalize(vec3(.3,.8,.4)))),14.);float tip=pow(abs(vU.y-.5)*2.,2.);c=vC*vC*(.05+.34*ky+.1*up)+vC*(.05+.75*tip)+mix(vC,uC,.4)*fr*.6+uC*s*.8;}
    else if(vG<2.5){float b=fract(vL.y*26.-uT*.25+h(floor(vL.x*50.)+floor(vS*97.+.5))*9.);c=vC*(.25+1.7*smoothstep(.78,.9,b)*smoothstep(1.,.92,b));}
    else if(vG<3.5||vG>4.5){ /* crystals: light trapped inside */ float yy=clamp(vL.y,0.,1.);float st=.5+.5*sin(vL.y*21.+vL.x*17.+vL.z*13.+vS*30.);float s=pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.4,.7,.5)))),18.);float ex=vU.x*6.,ef=abs(fract(ex)-.5),ew=fwidth(ex);float ed=smoothstep(.5-.03-ew*1.2,.5-.005,ef)*clamp(1.4-ew*2.,.25,1.);float cr=smoothstep(.93,1.,sin(vL.y*31.+vL.x*47.+sin(vL.z*37.+vL.y*9.)*2.));c=vC*vC*(.03+.26*ky)+vC*(.5*exp(-yy*3.4)*(.8+.2*sin(uT+vS*30.))+.05*st+.16*cr)+mix(vC,uC,.5)*(fr*.6+ed*.75)+uC*s*1.2;if(vG>4.5)c*=1.35;}
    else { /* mushrooms */ float r=length(vL.xz);if(vN.y<-.05||!gl_FrontFacing&&vN.y<.3){float g=.5+.5*sin(atan(vL.z,vL.x)*46.);c=vC*(.18+.62*g*g)*(.75+.25*sin(uT*1.1+vS*20.-r*9.));}
      else{vec2 q=vec2(atan(vL.z,vL.x)*3.2,r*16.);vec2 i=floor(q),k=fract(q)-.5;float sp=smoothstep(.3,.16,length(k))*step(.45,h(i.x*3.1+i.y*7.7+floor(vS*97.+.5)));c=mix(vec3(.06,.03,.12),vC*vC*.4,ky*.7+.06)+uC*sp*.8+vC*fr*.6;}}
    float fg=1.-exp(-vD*vD*uFd*uFd);c=mix(c,uFc*1.6+uA*.035,fg);gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`})}
const FLG={};
function floraGeo(){if(FLG.t1)return FLG;const V=(x,y,z)=>new V3(x,y,z);
  const fin=L2=>{const g=mergeGeo(L2.map(q=>ixd(q[0]))),a=[];for(const q of L2)for(let i=0;i<q[0].attributes.position.count;i++)a.push(q[1]);g.setAttribute('aG',new THREE.Float32BufferAttribute(a,1));return g};
  const flat=g=>{const q=g.index?g.toNonIndexed():g;q.computeVertexNormals();return q};
  const limb=(pts,r0,r1,sg,rd)=>{const c=new THREE.CatmullRomCurve3(pts),g=new THREE.TubeGeometry(c,sg,1,rd,false),p=g.attributes.position;for(let i=0;i<=sg;i++){const o=c.getPointAt(i/sg),r=lerp(r0,r1,Math.pow(i/sg,.75));for(let j=0;j<=rd;j++){const k=i*(rd+1)+j;p.setXYZ(k,o.x+(p.getX(k)-o.x)*r,o.y+(p.getY(k)-o.y)*r,o.z+(p.getZ(k)-o.z)*r)}}g.computeVertexNormals();return g};
  const leaf=(p,d,l,w)=>{const g=flat(new THREE.OctahedronGeometry(1,0)).scale(w,l,w*.55);const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());return g.applyQuaternion(q).translate(p.x+d.x*l*.8,p.y+d.y*l*.8,p.z+d.z*l*.8)};
  const tree=(sd,lo)=>{let q=sd*7919+3;const R=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<4;i++)R();const L2=[],bx=(R()-.5)*.12,bz=(R()-.5)*.12,top=V(bx,.66,bz);
    L2.push([limb([V(0,-.02,0),V(-bx*.9,.2,bz*.6),V(bx*.4,.44,-bz*.5),top],.042,.017,lo?4:9,lo?5:8),0]);
    if(!lo)for(let k=0;k<5;k++){const a=k*TAU/5+R();L2.push([limb([V(Math.cos(a)*.012,.1,Math.sin(a)*.012),V(Math.cos(a)*.05,.035,Math.sin(a)*.05),V(Math.cos(a)*.11,-.02,Math.sin(a)*.11)],.016,.006,3,4),0])}
    const nb=lo?5:8;for(let k=0;k<nb;k++){const a=k*2.399+R()*.5,y0=.4+.26*k/nb,rr=(.2+R()*.13)*(1.1-.35*k/nb),e=V(bx+Math.cos(a)*rr,y0+.13+R()*.12+(k/nb)*.08,bz+Math.sin(a)*rr),b=V(bx*(y0/.66),y0,bz*(y0/.66));
      L2.push([limb([b,b.clone().lerp(e,.5).add(V(0,-.02,0)),e],.013,.004,lo?2:4,lo?3:5),0]);
      const nl=lo?8:24;for(let j=0;j<nl;j++){const t=j/nl,aa=j*2.399+k,el=Math.acos(1-1.25*t),d=V(Math.cos(aa)*Math.sin(el),Math.cos(el)*.8+.12,Math.sin(aa)*Math.sin(el));L2.push([leaf(e.clone().addScaledVector(d,.022),d,(lo?.058:.04)*(.6+R()*.8),(lo?.019:.0088)),1])}
      if(!lo)for(let j=0;j<6;j++){const a2=R()*TAU,r2=.02+R()*.06,x=e.x+Math.cos(a2)*r2,z=e.z+Math.sin(a2)*r2,l=.08+R()*.16;L2.push([new THREE.PlaneGeometry(.0035,l,1,4).rotateY(R()*3).translate(x,e.y-l/2+.01,z),2])}}
    for(let j=0;j<(lo?6:22);j++){const aa=j*2.399,el=Math.acos(1-1.1*j/22),d=V(Math.cos(aa)*Math.sin(el),Math.cos(el),Math.sin(aa)*Math.sin(el));L2.push([leaf(top.clone().addScaledVector(d,.02),d,.055*(.7+R()*.7),lo?.017:.0095),1])}return fin(L2)};
  const prism=(r,h,ty)=>mergeGeo([ixd(flat(new THREE.CylinderGeometry(r*.92,r,h-ty,6,1,true).translate(0,(h-ty)/2,0))),ixd(flat(new THREE.ConeGeometry(r*.92,ty,6,1,true).translate(0,h-ty/2,0)))]);
  const clus=(sd,n)=>{let q=sd*104729+11;const R=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<4;i++)R();const L2=[[prism(.1,1,.2),3]];for(let k=0;k<n;k++){const a=k*2.399+R()*.4,ti=.16+.5*(k/n)+R()*.12,h=(.86-.55*k/n)*(.75+R()*.35),g=prism(.035+R()*.05,h,h*.22);g.rotateZ(-ti).rotateY(-a).translate(Math.cos(a)*.07,-.02,Math.sin(a)*.07);L2.push([g,3])}return fin(L2)};
  const mush=()=>{const pr=[[.02,.86],[.2,.845],[.33,.8],[.4,.735],[.41,.715],[.39,.712],[.2,.755],[.035,.77]].map(([x,y])=>new THREE.Vector2(x,y));pr.reverse();const g=new THREE.LatheGeometry(pr,24);return fin([[limb([V(0,-.02,0),V(.05,.3,.01),V(-.02,.58,0),V(0,.8,0)],.05,.03,8,8),0],[g,4],[limb([V(.02,.2,0),V(.13,.3,.05),V(.17,.44,.07)],.018,.012,4,5),0],[new THREE.LatheGeometry([[.012,.44],[.1,.425],[.13,.4],[.125,.392],[.1,.42],[.01,.5]].map(([x,y])=>new THREE.Vector2(x,y)),12).translate(.17,.02,.07),4]])};
  const flo=()=>fin([[flat(new THREE.CylinderGeometry(0,.3,1.1,6,1,true).translate(0,.55,0)),5],[flat(new THREE.CylinderGeometry(.3,0,.7,6,1,true).translate(0,-.35,0)),5],[flat(new THREE.OctahedronGeometry(.14,0)).translate(.62,.1,.1),5],[flat(new THREE.OctahedronGeometry(.1,0)).translate(-.5,.35,-.3),5],[flat(new THREE.OctahedronGeometry(.12,0)).translate(-.2,-.3,.55),5]]);
  /* geode ring: a broken stone torus lined with crystals, the road goes through it */
  const ring=()=>{const t=new THREE.TorusGeometry(1,.085,7,46),p=t.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(y,x),k=1+.035*Math.sin(a*7)+.022*Math.sin(a*17+z*30),r=Math.hypot(x,y),e=Math.max(r,1-.03);p.setXYZ(i,Math.cos(a)*e*k,Math.sin(a)*e*k,z*(1+.3*Math.sin(a*5)))}const L2=[[flat(t),0]];let q=77;const R=()=>(q=(q*16807)%2147483647)/2147483647;
    for(let k=0;k<74;k++){const a=k*TAU/74+R()*.05,h=.1+R()*R()*.36,g=prism(.016+R()*.026,h,h*.25);g.rotateX((R()-.5)*1.5).rotateZ(a-Math.PI/2+(R()-.5)*.5).translate(Math.cos(a)*1.05,Math.sin(a)*1.05,(R()-.5)*.1);L2.push([g,3])}return fin(L2)};
  return Object.assign(FLG,{t1:tree(1),t2:tree(5),tl:tree(3,1),c1:clus(1,9),c2:clus(4,6),m:mush(),f:flo(),r:ring()})}
function buildForest(){GEOR.length=0;const G=floraGeo(),mt=floraMat(),o=new THREE.Object3D(),pal=[TH.c1,TH.c2,TH.c3,'#6b7dff','#5fe0ff','#ff5fb0'].map(c=>new THREE.Color(c)),Q=opt.q>=2?1:.6;
  /* lists are split in map cells so that the GPU skips what is behind the camera */
  const put=(g,L2)=>{const cell={};for(const q of L2){const k=Math.floor((q[0]+2000)/650)+'_'+Math.floor((q[2]+2000)/650);(cell[k]=cell[k]||[]).push(q)}for(const k in cell){const l=cell[k],n=l.length,gg=g.clone(),I=new THREE.InstancedMesh(gg,mt,n),C=new Float32Array(n*3),S=new Float32Array(n);l.forEach(([x,y,z,sx,sy,ry,ci,tl],i)=>{o.position.set(x,y,z);o.rotation.set(tl||0,ry,0);o.scale.set(sx,sy,sx);o.updateMatrix();I.setMatrixAt(i,o.matrix);const c=pal[ci];C.set([c.r,c.g,c.b],i*3);S[i]=hash(x,z)});gg.setAttribute('aC',new THREE.InstancedBufferAttribute(C,3));gg.setAttribute('aS',new THREE.InstancedBufferAttribute(S,1));I.computeBoundingSphere();WG.add(I)}};
  const t1=[],t2=[],tl=[],c1=[],c2=[],mu=[],fl=[],used=[],free=(x,z,r)=>{for(const u of used)if(Math.hypot(u[0]-x,u[1]-z)<(u[2]+r)*.72)return false;used.push([x,z,r]);return true};
  /* first row: big trees and mushrooms whose crowns rise beside the road */
  const nN=Math.round(96*Q);for(let k=0,tr=0;k<nN&&tr<1600;tr++){const i=wi(Math.random()*N|0),sg=Math.random()<.5?-1:1,off=rnd(50,125),x=P[i].x+Rb[i].x*sg*off,z=P[i].z+Rb[i].z*sg*off,[d,ty]=trackDist2D(x,z);if(d<46)continue;const ms=Math.random()<.24,H=ty+rnd(16,ms?34:62),rad=Math.min(d-31,H*(ms?.4:.42));if(rad<13||!free(x,z,rad))continue;const sx=rad/(ms?.42:.4);if(ms)mu.push([x,0,z,sx,H/.86,Math.random()*TAU,Math.random()*6|0]);else(k%2?t1:t2).push([x,0,z,sx,H,Math.random()*TAU,[0,1,2,0,3,5][Math.random()*6|0]]);k++}
  /* geodes, near ones stay under the road, far ones become mountains of crystal */
  const nC=Math.round(250*Q);for(let k=0,tr=0;k<nC&&tr<3000;tr++){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*1450,x=-40+Math.cos(a)*r,z=-180+Math.sin(a)*r,[d,ty]=trackDist2D(x,z);if(d<40)continue;let h=d<100?ty-8+Math.random()*(d-40)*.5:rnd(60,130)+Math.pow(Math.random(),2.2)*210;const rad=Math.min(h*.5,d-30);if(rad<9||h<14||!free(x,z,rad*.7))continue;(k%2?c1:c2).push([x,-1,z,Math.max(rad/.62,h*.45),h,Math.random()*TAU,Math.random()*6|0]);k++}
  const nF=Math.round(180*Q);for(let k=0,tr=0;k<nF&&tr<3000;tr++){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*1300,x=-40+Math.cos(a)*r,z=-180+Math.sin(a)*r,[d]=trackDist2D(x,z);if(d<130)continue;const H=rnd(85,190);if(!free(x,z,H*.3))continue;tl.push([x,0,z,H*rnd(.85,1.15),H,Math.random()*TAU,Math.random()*6|0]);k++}
  for(let k=0,tr=0;k<46*Q&&tr<900;tr++){const i=wi(Math.random()*N|0),sg=Math.random()<.5?-1:1,off=rnd(40,110),p=P[i].clone().addScaledVector(Rb[i],sg*off);p.y=P[i].y+rnd(14,55);const s=rnd(3,9);if(trackNear3D(p,30+s))continue;fl.push([p.x,p.y,p.z,s,s*rnd(1,1.7),Math.random()*TAU,Math.random()*6|0,rnd(-.25,.25)]);k++}
  put(G.t1,t1);put(G.t2,t2);put(G.tl,tl);put(G.c1,c1);put(G.c2,c2);put(G.m,mu);put(G.f,fl);
  /* geode rings around flat, free pieces of road */
  const cand=[.13,.38,.44,.58,.63,.76,.82,.9],M=new THREE.Matrix4(),ml=[];for(const f of cand){if(ml.length>=4)break;let ok=null;for(let j=0;j<40&&ok===null;j++){const i=wi(Math.round((f+j*.002)*N));let g=true;for(let m=-36;m<=36&&g;m+=6){const q=wi(i+Math.round(m/SP));if(Ub[q].y<.95||inTun(q*SP)||Math.abs(T[q].y)>.35)g=false}if(g)for(let q=0;q<N;q+=6){const dd=Math.min(Math.abs(q-i),N-Math.abs(q-i))*SP;if(dd>60&&P[q].distanceTo(P[i])<62){g=false;break}}if(g&&obstacles.some(b=>Math.abs(b.s-i*SP)<16))g=false;if(g)ok=i}
    if(ok===null||GEOR.some(s=>Math.abs(s-ok*SP)<170))continue;GEOR.push(ok*SP);M.makeBasis(Rb[ok],Ub[ok],T[ok].clone().negate()).setPosition(P[ok].clone().addScaledVector(Ub[ok],3));M.scale(new V3(35,33,35));ml.push([M.clone(),ok])}
  if(ml.length){const g=G.r.clone(),n=ml.length,I=new THREE.InstancedMesh(g,mt,n),C=new Float32Array(n*3),S=new Float32Array(n);ml.forEach(([m],i)=>{I.setMatrixAt(i,m);const c=pal[[0,1,4,5][i%4]];C.set([c.r,c.g,c.b],i*3);S[i]=i*.23});g.setAttribute('aC',new THREE.InstancedBufferAttribute(C,3));g.setAttribute('aS',new THREE.InstancedBufferAttribute(S,1));I.frustumCulled=false;WG.add(I)}
  /* fireflies drifting between the trunks */
  {const n=Math.round(520*Q),pos=new Float32Array(n*3),sd=new Float32Array(n);for(let k=0;k<n;k++){const i=wi(Math.random()*N|0),off=(Math.random()<.5?-1:1)*rnd(6,85);pos.set([P[i].x+Rb[i].x*off,P[i].y+rnd(3,42),P[i].z+Rb[i].z*off],k*3);sd[k]=Math.random()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aS',new THREE.BufferAttribute(sd,1));
    const p=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:SHT,uA:{value:new THREE.Color(TH.c2)},uB:{value:new THREE.Color('#8ff0ff')}},vertexShader:'attribute float aS;uniform float uT;varying float vA,vS;void main(){vec3 p=position;float t=uT*.35+aS*60.;p+=vec3(sin(t),sin(t*1.3)*.7,cos(t*.8))*3.;vS=aS;vA=.35+.65*pow(.5+.5*sin(uT*(1.+aS*2.)+aS*90.),2.);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(260./-mv.z,1.5,11.);vA*=smoothstep(260.,60.,-mv.z);gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform vec3 uA,uB;varying float vA,vS;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(uA,uB,step(.6,vS))*pow(max(0.,1.-d),2.)*vA*2.2,1.);}'}));p.frustumCulled=false;WG.add(p)}}
// ================= WORLD KITS: one uber material and small builders, so that every circuit gets its own scenery =================
const CUS={ice:1,desert:1,matrix:1,runic:1,corvus:1,magma:1,spectral:1,nebula:1};
const CU=()=>!LITE&&!ARENA&&TR&&CUS[TR.theme];
/* material kinds */
const K={ROCK:0,ICE:1,WIN:2,BAND:3,STRIP:4,LED:5,METAL:6,CAPS:7,STEEL:8,GOLD:9,NEON:10,GLYPH:11,GOTH:12,RAIN:13,SOUL:14,LAVA:15,VOLC:16,LOGO:17};
function wMat(op={}){const c=(x,d)=>new THREE.Color(x||d),pal=op.pal||[TH.c1,TH.c2,TH.c3,'#ffffff'];
  const m=new THREE.ShaderMaterial({side:op.side||THREE.FrontSide,uniforms:{uT:SHT,uFc:{value:new THREE.Color(TH.fog[0])},uFd:{value:TH.fog[1]*(op.fog??.85)},uP:{value:pal.map(x=>new THREE.Color(x))},uR0:{value:c(op.r0,0x14121c)},uR1:{value:c(op.r1,0x3a3448)},uB0:{value:c(op.b0,0x04050a)},uB1:{value:c(op.b1,0x121624)},uKy:{value:c(op.key,0xffffff).multiplyScalar(op.keyK||1)},uCr:{value:op.crack||0},uSn:{value:op.snow||0},uGx:{value:op.glitch||0},uGl:{value:op.glyph||0},uFade:{value:op.fade||0},uLd:{value:new V3(...(op.light||[.45,.55,.5])).normalize()}},
  vertexShader:`attribute vec3 aK;attribute float aS;uniform float uT,uGx;varying vec3 vN,vW,vK,vO;varying vec2 vU;varying float vS;
  float h1(float x){return fract(sin(x*91.7)*4375.5);}
  void main(){vec3 p=position;vU=uv;vK=aK;vS=aS;vO=position;
    #ifdef USE_INSTANCING
    mat4 im=instanceMatrix;
    #else
    mat4 im=mat4(1.);
    #endif
    if(uGx>0.&&aS>.35){float t=floor(uT*7.)+floor(aS*90.),b=floor(p.y/5.);float g=step(.93,h1(t*.37+aS*7.))*step(.5,h1(b+t));p.x+=(h1(b*3.1+t)-.5)*uGx*g;p.z+=(h1(b*1.7+t)-.5)*uGx*g*.5;}
    if(aK.x>13.5&&aK.x<14.5){float s=aS*40.;p.x+=sin(uT*.6+p.y*.11+s)*p.y*.012;p.z+=cos(uT*.5+p.y*.13+s)*p.y*.012;}
    vec4 w=modelMatrix*im*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*mat3(im)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float uT,uFd,uCr,uSn,uGl,uFade;uniform vec3 uFc,uP[4],uR0,uR1,uB0,uB1,uKy,uLd;varying vec3 vN,vW,vK,vO;varying vec2 vU;varying float vS;
  float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
  float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.3+n3(p*4.3+3.)*.15;}
  vec3 pal(float i){return i<.5?uP[0]:i<1.5?uP[1]:i<2.5?uP[2]:uP[3];}
  float bx(vec2 f,vec2 a,vec2 b,vec2 w){vec2 s=smoothstep(a-w,a+w,f)*(1.-smoothstep(b-w,b+w,f));return s.x*s.y;}
  float sg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
  vec3 bump(vec3 N,float hh,float k){vec3 sx=dFdx(vW),sy=dFdy(vW),r1=cross(sy,N),r2=cross(N,sx);float d=dot(sx,r1);vec3 g=sign(d)*(dFdx(hh)*r1+dFdy(hh)*r2);return normalize(abs(d)*N-k*g+1e-9);}
  /* lava: slow dark crust drifting over bright melt */
  vec3 lava(vec3 q,float sp){vec3 w=q+vec3(0.,0.,uT*sp);float a=fb(w*vec3(1.,1.,1.)+fb(q*1.7-uT*sp*.6)*1.6),b=fb(w*2.6+a*2.);float cr=smoothstep(.36,.6,a*.65+b*.35);vec3 hot=mix(vec3(1.,.72,.2),vec3(1.,.2,.02),smoothstep(.2,.5,a));return mix(hot*(1.55-a),vec3(.075,.018,.015)+vec3(.5,.05,.01)*smoothstep(.62,.4,b),cr);}
  float rune(vec2 p,vec2 id){float a=h(id+.3),b=h(id+1.7),c=h(id+2.9);float d=sg(p,vec2(.3,.08),vec2(.3,.92));float y1=.25+floor(a*3.)*.22;d=min(d,sg(p,vec2(.3,y1),vec2(.72,y1+(b>.5?.22:-.18))));if(b>.35)d=min(d,sg(p,vec2(.72,y1+(b>.5?.22:-.18)),vec2(c>.5?.3:.72,y1+(c>.5?.42:-.05))));if(c<.45)d=min(d,sg(p,vec2(.12,.55),vec2(.5,.38+a*.3)));return d;}
  float hier(vec2 p,vec2 id){float a=h(id+.7);p-=.5;if(a<.16)return abs(length(p)-.26);if(a<.32){float e=abs(length(p*vec2(.62,1.25))-.24);return min(min(e,length(p)-.07),sg(p,vec2(.05,-.2),vec2(.2,-.4)));}if(a<.48){p.y=mod(p.y+.5,.33)-.165;return abs(p.y-abs(fract(p.x*4.)-.5)*.16+.04);}
    if(a<.66){float c=abs(length((p-vec2(0.,.2))*vec2(1.3,1.))-.15);return min(c,min(sg(p,vec2(0.,.05),vec2(0.,-.4)),sg(p,vec2(-.24,-.03),vec2(.24,-.03))));}if(a<.82){float d=sg(p,vec2(-.3,-.35),vec2(0.,.35));return min(d,min(sg(p,vec2(0.,.35),vec2(.3,-.35)),sg(p,vec2(-.3,-.35),vec2(.3,-.35))));}return min(sg(p,vec2(-.28,.25),vec2(.28,.25)),min(sg(p,vec2(-.16,.25),vec2(-.16,-.35)),sg(p,vec2(.16,.25),vec2(.16,-.35))));}
  void main(){vec3 N=normalize(vN),V=cameraPosition-vW;float ds=length(V);V/=ds;if(!gl_FrontFacing)N=-N;float k=floor(vK.x+.5);vec2 u=vU,fw=fwidth(u)+1e-4;float sd=floor(vK.z*997.+.5)+floor(vS*60.+.5);vec3 a=pal(vK.y),b=pal(mod(vK.y+1.,3.));vec3 c=vec3(0.),e=vec3(0.);
    float nr=clamp(1.-ds/300.,0.,1.);nr*=nr;
    if(k<.5||k==11.||k==16.){ /* stone */
      vec3 q=vW*.055;float n=fb(q),n2=nr>0.?mix(.5,fb(vW*.24),nr):.5;N=bump(N,n*8.+n2*1.7*nr,1.15);float ky=max(dot(N,uLd),0.),fr=pow(1.-max(dot(N,V),0.),4.);
      float st=.5+.5*sin(vW.y*.42+n*9.);c=mix(uR0,uR1,clamp(n*.7+st*.3+(n2-.5)*.6,0.,1.))*(.28+1.05*ky*uKy+.22*max(N.y,0.));c+=uFc*fr*1.6;
      if(uSn>0.){float s=smoothstep(.36,.66,vN.y*.55+N.y*.45+(n2-.5)*.25+(n-.5)*.3)*uSn;c=mix(c,vec3(.5,.66,.86)*(.3+.95*ky)+vec3(.05,.09,.17),s);float ic=smoothstep(.62,.7,n)*(1.-s);c=mix(c,vec3(.12,.36,.56)*(.35+ky)+vec3(.35,.6,.8)*fr,ic*.8);}
      if(uCr>0.){float v=abs(fb(vW*.045+vec3(3.))-.5),w=abs(n3(vW*.13)-.5);float ms=smoothstep(.52,.68,fb(vW*.017+9.)+.16*exp(-max(vW.y,0.)*.03));float aw=max(fwidth(v),.003);float g=(smoothstep(.009+aw,.0,v)+.45*smoothstep(.02+aw,.0,w)*nr)*ms;float lo=exp(-max(vW.y,0.)*.011);e+=(uP[0]*g*(.65+.35*sin(uT*1.1+n*14.))+uP[1]*smoothstep(.006+aw*.6,0.,v)*ms*.9)*uCr*(.3+.9*lo)+uP[0]*smoothstep(.05,0.,v)*ms*uCr*.13*lo;}
      if(k==11.){ /* carved signs */ vec2 z=uGl<.5?vec2(4.4,6.4):vec2(2.5,2.8);z*=1.+vK.z*1.4;vec2 g=u/z,id=floor(g),f=g-id;float d=uGl<.5?rune(f,id+sd):hier((f-.5)*1.12+.5,id+sd);float aa=max(fw.x/z.x,fw.y/z.y);float on=step(uGl<.5?.36:.22,h(id*1.3+sd));float l=smoothstep(.034+aa*.7,.016,d)*clamp(1.6-aa*3.,0.,1.),gw=exp(-max(d,0.)*17.)*.26;float ph=.5+.5*sin(uT*.9+id.y*.7+sd);float wv=smoothstep(.75,1.,fract(id.y*.06-uT*.12+vS));e+=(a*(l*(1.05+wv*1.6)+gw)*(.45+.55*ph))*on;c*=1.-.45*l;
        if(aa>.35)e+=a*.12*on;}
      if(k==16.){ /* volcano flanks */ float an=atan(vO.z,vO.x);float r=fb(vec3(an*5.,vO.y*1.6,2.)),s=abs(sin(an*3.5+r*2.4+vO.y*2.));float w=smoothstep(.2,.02,s-.12*vO.y);vec3 l=lava(vec3(an*9.,vO.y*9.+uT*.5,1.),.0);c*=.8;e+=l*w*1.25+vec3(.8,.1,.01)*smoothstep(.45,.1,s)*.18;}}
    else if(k==1.){ /* ice */ float n=fb(vW*.05),n2=fb(vW*.23);N=bump(N,n*4.+n2*1.4*nr,1.);float ky=max(dot(N,uLd),0.),fr=pow(1.-max(dot(N,V),0.),2.5);float cr=smoothstep(.03,.0,abs(fb(vW*.09+5.)-.5))*nr;float sp=pow(max(dot(reflect(-V,N),uLd),0.),40.);
      c=mix(vec3(.012,.07,.15),vec3(.16,.46,.7),n*.55+ky*.45)*(.35+.85*ky)+vec3(.32,.66,.92)*fr*.6+vec3(.5,.8,1.)*cr*.28+vec3(.8,.95,1.)*sp*1.1;c=mix(c,vec3(.55,.7,.88)*(.3+.9*ky),smoothstep(.55,.75,N.y+(n2-.5)*.4)*.85);e+=a*exp(-max(vO.y,0.)*.5)*.05*vK.y;}
    else if(k==18.){ /* glowing crystal */ float ky=max(dot(N,uLd),0.),fr=pow(1.-max(dot(N,V),0.),2.);float sp=pow(max(dot(reflect(-V,N),uLd),0.),26.);c=a*a*(.06+.5*ky)+a*fr*.7+vec3(1.,.8,.7)*sp;e+=a*.16*(1.+sin(uT*1.4+sd));}
    else if(k==14.){ /* spectral matter: hollow, eaten by the void */ float n=fb(vW*vec3(.07,.05,.07)+vec3(0.,-uT*.06,0.)),n2=n3(vW*.5);float dis=n*.82+n2*.18-(uFade>0.?clamp(vO.y*uFade,0.,1.)*.62:.35);if(dis>.3)discard;float ed=smoothstep(.12,.3,dis);float fr=pow(1.-abs(dot(N,V)),2.);vec2 m=u/vec2(4.6,2.3);m.x+=mod(floor(m.y),2.)*.5;vec2 mf=abs(fract(m)-.5),mw=fwidth(m);float jo=max(smoothstep(.5-.03-mw.x,.5-.01,mf.x),smoothstep(.5-.05-mw.y,.5-.015,mf.y))*clamp(1.3-max(mw.x,mw.y)*2.2,0.,1.);float gr=.35+.65*fb(vW*.11+2.);c=mix(vec3(.01,.016,.04),a*a*.17,max(dot(N,uLd),0.)*.8+.12)*gr;e+=a*fr*fr*.3+mix(a,vec3(1.),.35)*(ed*ed*.62)+a*jo*.13+b*.05*smoothstep(.6,1.,sin(vW.y*.12-uT*.8+n*6.));}
    else if(k==15.){c=lava(vW*.035*(1.+vK.z*2.),.05)*1.1;}
    else if(k==10.){c=a*(1.3+.25*sin(uT*2.+sd));}
    else{float ky=max(dot(N,uLd),0.),fr=pow(1.-max(dot(N,V),0.),3.);vec3 base=mix(uB0,uB1,h(vec2(sd,3.)));c=base*(.5+1.1*ky*uKy)+a*fr*.13;bool sid=abs(N.y)<.7;
      if(k==9.){ /* gold */ vec3 R=reflect(-V,N);float sk=smoothstep(-.1,.25,R.y)*(1.-smoothstep(.25,.9,R.y));vec2 z=vec2(4.,3.),i=floor(u/z),f=u/z-i;vec2 g=min(f,1.-f)*z;float se=1.-smoothstep(.04,.04+max(fw.x,fw.y),min(g.x,g.y));vec3 au=vec3(1.,.58,.16);c=au*(.1+.42*ky+.5*sk+.55*fr)*(.8+.35*h(i+sd));c*=1.-.5*se;c+=vec3(1.,.85,.5)*pow(max(dot(R,uLd),0.),24.)*1.2;}
      else if(k==8.){vec2 z=vec2(3.,2.2),i=floor(u/z),f=u/z-i;vec2 g=min(f,1.-f)*z;float se=1.-smoothstep(.04,.04+max(fw.x,fw.y),min(g.x,g.y));c*=(.75+.6*h(i+sd))*(1.-.45*se);e+=a*step(.965,h(i*1.9+sd))*bx(f,vec2(.3,.4),vec2(.7,.6),fw/z)*1.1;}
      else if(sid){
        if(k==2.){vec2 z=vec2(1.5,2.3),i=floor(u/z),f=u/z-i;float l=h(i+sd),on=step(.52,l),m=bx(f,vec2(.2,.2),vec2(.8,.78),fw/z);m=mix(m*on,.16,clamp(max(fw.x/z.x,fw.y/z.y)*1.4-.35,0.,1.));e=(l>.9?a:l>.8?b:mix(uP[2],vec3(1.,.74,.45),.55))*m*(.4+.75*h(i.yx+sd));}
        else if(k==3.){float z=2.6,i=floor(u.y/z),f=u.y/z-i,sgm=floor(u.x/3.6+h(vec2(i,sd))*3.),l=h(vec2(sgm,i)+sd),m=smoothstep(.34-fw.y/z,.34+fw.y/z,f)*(1.-smoothstep(.72-fw.y/z,.72+fw.y/z,f));m=mix(m,.38,clamp(fw.y/z*1.6-.4,0.,1.));e=mix(uP[2],a,.6)*m*(.04+.6*step(.45,l)*(.3+.7*l));}
        else if(k==4.){float z=2.4,i=floor(u.x/z),f=u.x/z-i,m=smoothstep(.42-fw.x/z,.42+fw.x/z,f)*(1.-smoothstep(.58-fw.x/z,.58+fw.x/z,f));m=mix(m,.16,clamp(fw.x/z*1.6-.4,0.,1.));float r=h(vec2(i,sd)),p=smoothstep(.55,1.,fract(u.y*.02-uT*(.1+r*.16)+r));e=mix(a,b,step(.6,r))*m*(.3+1.4*p);}
        else if(k==5.){vec2 z=vec2(1.5),i=floor(u/z),f=u/z-i;float m=mix(bx(f,vec2(.1),vec2(.9),fw/z),.64,clamp(max(fw.x,fw.y)*.8-.3,0.,1.));float q=mod(floor(uT*.11+vS*7.)+sd,3.),w;vec3 kk;if(q<.5){float eq=10.+26.*abs(sin(i.x*.6+uT*1.9)*cos(i.x*.27-uT*1.2));w=step(i.y,eq);kk=mix(b,a,clamp(i.y/36.,0.,1.));}else if(q<1.5){w=smoothstep(.1,.5,sin(length(i-vec2(8.,24.))*.42-uT*2.4));kk=mix(a,b,.5+.5*sin(uT*.5));}else{w=step(.55,fract((i.x+i.y)*.05-uT*.4));kk=mix(a,vec3(1.),.15);}e=kk*m*(.05+w*.9);}
        else if(k==6.){vec2 z=vec2(4.,3.),i=floor(u/z),f=u/z-i;vec2 g=min(f,1.-f)*z;float s=1.-smoothstep(.05,.05+max(fw.x,fw.y),min(g.x,g.y));c*=(.8+.5*h(i+sd))*(1.-.5*s);e=vec3(1.,.55,.18)*step(.92,h(i*1.7+sd))*bx(f,vec2(.3,.4),vec2(.7,.62),fw/z)*.9;}
        else if(k==7.){vec2 z=vec2(2.,2.1),i=floor(u/z),f=(u/z-i-.5)*z;float l=h(i+sd),m=1.-smoothstep(.5,.5+max(fw.x,fw.y),length(f));e=(l>.8?a:vec3(1.,.8,.55))*m*step(.45,l)*.8;}
        else if(k==12.){ /* gothic lancets with stained glass, stone courses between */ vec2 z=vec2(3.2,9.),i=floor(u/z),f=(u/z-i-vec2(.5,.0))*z;float w=.85,top=6.;float ar=f.y<top?abs(f.x)-w:max(length(vec2(abs(f.x)+w,f.y-top))-w*2.,-9.);float ins=max(ar,1.2-f.y);float aa=max(fw.x,fw.y);float m=1.-smoothstep(-aa,aa,ins),fr2=1.-smoothstep(.0,.1+aa,abs(ins-.18));float mu=smoothstep(.03,.03+aa,abs(f.x))*smoothstep(.03,.03+aa,abs(fract(f.y*.62)-.5)*1.6);float l=h(i+sd);vec2 pn=floor(vec2(sign(f.x)+2.,f.y*.62));vec3 gl=mix(vec3(1.,.72,.28),h(pn+i*3.+sd)>.62?uP[1]:uP[0],.65);float br=clamp(1.-aa*.9,0.,1.);e=gl*m*mix(1.,mu,br)*step(.3,l)*(.35+.85*l);e*=mix(.55,1.,br);c*=1.-m*.7;c+=base*fr2*2.2*br;float cs=smoothstep(.06+aa,.0,abs(fract(u.y/1.5)-.5)*1.5-.68);c*=1.-.3*cs*br;}
        else if(k==13.){ /* code rain running down the towers */ vec2 z=vec2(1.7,1.9);vec2 i=floor(u/z),f=u/z-i;float cs=h(vec2(i.x,sd)),sp=.09+cs*.16,ph=fract(-u.y*.011-uT*sp+cs*7.);float tr=pow(1.-ph,3.2),hd=step(ph,.018);vec2 q=floor(f*vec2(4.,5.));float gy=step(.48,h(q+i*5.+floor(uT*(1.+cs*3.)+cs*9.)))*step(.5,q.x)*step(.5,q.y);float av=clamp(max(fw.x/z.x*4.,fw.y/z.y*5.)*.9-.3,0.,1.);gy=mix(gy,.3,av);vec3 kk=cs>.93?uP[1]:cs>.86?vec3(1.,.15,.7):uP[0];e=(kk*tr*1.1+vec3(.8,1.,.9)*hd)*gy*step(.18,cs)+kk*.018;}
      }else if(N.y>.7&&k<8.){float q=step(.95,h(floor(u/2.6)+sd));e=mix(a,b,.5)*q*.3;}
      if(uGx_ON>.5&&vW.y>0.){float sh=smoothstep(.0,.03,.03-abs(fract(vW.y*.0045-uT*.11)-.5));e+=uP[0]*sh*.28*(sid?1.:0.);}
    }
    c+=e;float fg=1.-exp(-ds*ds*uFd*uFd);c=mix(c,uFc,fg*.92);gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});m.fragmentShader=m.fragmentShader.replace('uGx_ON',op.glitch?'1.':'0.');return m}
class Kit{constructor(sd=1){this.L=[];this.a=[];this.q=sd*7919+3;for(let i=0;i<4;i++)this.r()}
  r(){return(this.q=(this.q*16807)%2147483647)/2147483647}
  add(g,k,p=0,z){const s=z??this.r();g=ixd(g);if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));this.L.push(g);for(let i=0;i<g.attributes.position.count;i++)this.a.push(k,p,s);return this}
  /* a wide flat neon slab becomes a thin outline, so that roofs stay dark from above */
  box(x,y,z,w,h,d,k,p,ry=0,s){if(k===K.NEON&&h<=.7&&w>6&&d>6){const c=Math.cos(ry),q=Math.sin(ry),e=Math.min(.55,h+.1);for(const[a,b,W,D]of[[0,d/2,w,e],[0,-d/2,w,e],[w/2,0,e,d],[-w/2,0,e,d]])this.add(bxUV(W,h,D,1).translate(a,h/2,b).rotateY(ry).translate(x,y,z),k,p,s);return this}return this.add(bxUV(w,h,d,1).translate(0,h/2,0).rotateY(ry).translate(x,y,z),k,p,s)}
  /* tapered box: top scaled by t */
  tap(x,y,z,w,h,d,t,k,p,ry=0,s,t2){const g=bxUV(w,h,d,1),q=g.attributes.position;for(let i=0;i<q.count;i++)if(q.getY(i)>0){q.setX(i,q.getX(i)*t);q.setZ(i,q.getZ(i)*(t2??t))}const f=g.toNonIndexed();f.computeVertexNormals();return this.add(f.translate(0,h/2,0).rotateY(ry).translate(x,y,z),k,p,s)}
  cyl(x,y,z,r1,r0,h,k,p,n=12,s){const g=new THREE.CylinderGeometry(r1,r0,h,n),u=g.attributes.uv,ns=g.attributes.normal;for(let i=0;i<u.count;i++)if(Math.abs(ns.getY(i))<.9)u.setXY(i,u.getX(i)*TAU*Math.max(r0,r1),u.getY(i)*h);return this.add(g.translate(0,h/2,0).translate(x,y,z),k,p,s)}
  cone(x,y,z,r,h,k,p,n=8,ry=0,s){const g=new THREE.ConeGeometry(r,h,n,1,false),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*TAU*r,u.getY(i)*h);const f=g.toNonIndexed();f.computeVertexNormals();return this.add(f.translate(0,h/2,0).rotateY(ry).translate(x,y,z),k,p,s)}
  bar(a,b,t,k,p){const A=new V3(...a),B=new V3(...b),d=A.distanceTo(B),g=bxUV(t,d,t,1);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),B.clone().sub(A).normalize()));const c=A.add(B).multiplyScalar(.5);return this.add(g.translate(c.x,c.y,c.z),k,p)}
  /* tapered round branch */
  limb(a,b,r0,r1,k,p,n=6){const A=new V3(...a),B=new V3(...b),d=A.distanceTo(B),g=new THREE.CylinderGeometry(r1,r0,d*1.04,n,1,true);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),B.clone().sub(A).normalize()));const c=A.add(B).multiplyScalar(.5);return this.add(g.translate(c.x,c.y,c.z),k,p)}
  ring(x,y,z,r,t,p=0,rx=Math.PI/2,k=10,n=36){return this.add(new THREE.TorusGeometry(r,t,4,n).rotateX(rx).translate(x,y,z),k,p)}
  rock(x,y,z,rx,ry,rz,k,p,sd=1,det=1){const g=new THREE.IcosahedronGeometry(1,det),q=g.attributes.position,v=new V3();for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);const m=1+.24*Math.sin(v.x*3.1+sd*2+v.y*2.3)*Math.cos(v.z*2.7+sd)+.12*Math.sin(v.y*6+v.x*5+sd*3);q.setXYZ(i,v.x*rx*m,v.y*ry*m,v.z*rz*m)}g.computeVertexNormals();return this.add(g.translate(x,y,z),k,p)}
  /* round arch lying in the XY plane */
  arch(x,y,z,r,t,d,k,p,ry=0,n=14,pt=1){const s=[],I=[];const pts=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI,c=Math.cos(a),q=Math.pow(Math.sin(a),pt);pts.push([c,q])}const P2=[],U=[];for(const zz of[-d/2,d/2])for(const rr of[r,r+t])for(const[c,q]of pts){P2.push(c*rr,q*rr*(pt<1?1.25:1),zz);U.push(c*rr,q*rr)}const m=n+1,id=(a,b,i)=>(a*2+b)*m+i;for(let i=0;i<n;i++){const f=(a,b,c,e)=>I.push(a,b,c,b,e,c);f(id(1,0,i),id(1,1,i),id(1,0,i+1),id(1,1,i+1));f(id(0,1,i),id(0,0,i),id(0,1,i+1),id(0,0,i+1));f(id(0,0,i),id(1,0,i),id(0,0,i+1),id(1,0,i+1));f(id(1,1,i),id(0,1,i),id(1,1,i+1),id(0,1,i+1))}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();return this.add(g.rotateY(ry).translate(x,y,z),k,p)}
  geo(){const g=mergeGeo(this.L);g.setAttribute('aK',new THREE.Float32BufferAttribute(this.a,3));return g}}
/* instanced placement split in map cells: [x,y,z,scale | [sx,sy,sz],ry,rx] */
function wPut(g,mt,L2,cs=650){const cell={},o=new THREE.Object3D(),R=[];for(const q of L2){const k=Math.floor((q[0]+3000)/cs)+'_'+Math.floor((q[2]+3000)/cs);(cell[k]=cell[k]||[]).push(q)}for(const k in cell){const l=cell[k],gg=g.clone(),I=new THREE.InstancedMesh(gg,mt,l.length),S=new Float32Array(l.length);l.forEach(([x,y,z,s,ry,rx],i)=>{o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,0,'YXZ');if(Array.isArray(s))o.scale.set(...s);else o.scale.setScalar(s||1);o.updateMatrix();I.setMatrixAt(i,o.matrix);S[i]=hash(x,z)});gg.setAttribute('aS',new THREE.InstancedBufferAttribute(S,1));I.computeBoundingSphere();I.boundingSphere.radius+=12;WG.add(I);R.push(I)}return R}
const wOne=(g,mt,x=0,y=0,z=0,s=1,ry=0)=>wPut(g,mt,[[x,y,z,s,ry]],1e5)[0];
/* free places: near the road, or anywhere around; never in front of the hidden letter */
const WU={L:[],A:null,F:null,R:null};
function wReset(){WU.L.length=0;const ti=TRACKS.indexOf(TR),cf=EGGC[ti];if(!cf||!N){WU.A=null;return}const s0=straightAt(cf.f)*SP;WU.A=worldAt(s0,0,3.6,new V3());frame(s0,F1);WU.F=F1.t.clone().setY(0).normalize();WU.R=new V3().crossVectors(WU.F,new V3(0,1,0)).normalize().multiplyScalar(cf.sd)}
function wEgg(x,z,r){if(!WU.A)return false;const dx=x-WU.A.x,dz=z-WU.A.z,a=dx*WU.F.x+dz*WU.F.z,b=dx*WU.R.x+dz*WU.R.z;return a>-10&&a<200&&b>-14-r-a*.12&&b<30+r+a*.42}
function wFree(x,z,r,k=.8){for(const u of WU.L)if(Math.hypot(u[0]-x,u[1]-z)<(u[2]+r)*k)return false;return true}
/* n places beside the road, r = footprint radius; returns [x,z,trackHeight,distance,side,index] */
function wNear(n,r,m0,m1,k){const O=[];for(let j=0,tr=0;j<n&&tr<n*26;tr++){const i=wi(Math.random()*N|0),sg=Math.random()<.5?-1:1,off=rnd(m0,m1),x=P[i].x+Rb[i].x*sg*off,z=P[i].z+Rb[i].z*sg*off,[d,ty]=trackDist2D(x,z);if(d<XMAX+17+r||wEgg(x,z,r)||!wFree(x,z,r,k))continue;WU.L.push([x,z,r]);O.push([x,z,ty,d,sg,i]);j++}return O}
function wFar(n,r,dmin,R=1400,k){const O=[];for(let j=0,tr=0;j<n&&tr<n*20;tr++){const a=Math.random()*TAU,q=Math.sqrt(Math.random())*R,x=-40+Math.cos(a)*q,z=-180+Math.sin(a)*q,[d,ty]=trackDist2D(x,z);if(d<Math.max(dmin,XMAX+12+r)||wEgg(x,z,r)||!wFree(x,z,r,k))continue;WU.L.push([x,z,r]);O.push([x,z,ty,d]);j++}return O}
const wFace=(x,z,i)=>Math.atan2(P[i].x-x,P[i].z-z);
/* places for things that span the road: flat, free, away from tunnels and obstacles */
function wSpan(cand,max,clr=62){const O=[];for(const f of cand){if(O.length>=max)break;let ok=null;for(let j=0;j<56&&ok===null;j++){const i=wi(Math.round((f+j*.002)*N));let g=true;for(let m=-36;m<=36&&g;m+=6){const q=wi(i+Math.round(m/SP));if(Ub[q].y<.95||inTun(q*SP)||Math.abs(T[q].y)>.35||T[q].dot(T[i])<.955)g=false}if(g)for(let q=0;q<N;q+=6){const dd=Math.min(Math.abs(q-i),N-Math.abs(q-i))*SP;if(dd>60&&P[q].distanceTo(P[i])<clr){g=false;break}}if(g&&obstacles.some(b=>Math.abs(b.s-i*SP)<16))g=false;const e=TRACKS.indexOf(TR);if(g&&EGGC[e]){const d=ws(i*SP-straightAt(EGGC[e].f)*SP);if(d<150||d>L-10)g=false}if(g)ok=i}
  if(ok===null||GEOR.some(s=>Math.abs(s-ok*SP)<170))continue;GEOR.push(ok*SP);O.push(ok)}return O}
function wSpanPut(g,mt,idx,sc=1,up=0){if(!idx.length)return;const gg=g.clone(),I=new THREE.InstancedMesh(gg,mt,idx.length),M=new THREE.Matrix4(),S=new Float32Array(idx.length);idx.forEach((i,k)=>{M.makeBasis(Rb[i],Ub[i],T[i].clone().negate()).setPosition(P[i].clone().addScaledVector(Ub[i],up));M.scale(new V3(sc,sc,sc));I.setMatrixAt(k,M);S[k]=k*.23});gg.setAttribute('aS',new THREE.InstancedBufferAttribute(S,1));I.frustumCulled=false;WG.add(I);return I}
/* value noise for terrains */
const jh=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)},jn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(jh(i,j),jh(i+1,j),u),lerp(jh(i,j+1),jh(i+1,j+1),u),v)},jf=(x,y)=>jn(x,y)*.55+jn(x*2.1+7,y*2.1)*.3+jn(x*4.3,y*4.3+3)*.15;
/* grid finer in the middle than at the horizon */
function wTerrain(hf,mt,S=3400,n=170){const g=new THREE.PlaneGeometry(2,2,n,n).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);x=x*(.42+.58*x*x)*S-20;z=z*(.42+.58*z*z)*S-120;p.setXYZ(i,x,hf(x,z,...trackDist2D(x,z)),z)}g.computeVertexNormals();const m=new THREE.Mesh(g,mt);m.frustumCulled=false;WG.add(m);return m}
/* flat sea / lava / mist plane */
function wPlane(y,frag,un={}){const m=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{uT:SHT,uFc:{value:new THREE.Color(TH.fog[0])},uFd:{value:TH.fog[1]*.85},uA:{value:new THREE.Color(TH.c1)},uB:{value:new THREE.Color(TH.c2)},...un},vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`uniform float uT,uFd;uniform vec3 uFc,uA,uB;varying vec3 vW;float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.1+7.)*.3+n2(p*4.3+3.)*.15;}
  void main(){vec2 p=vW.xz;float ds=length(cameraPosition-vW);vec3 c=vec3(0.);${frag} float fg=1.-exp(-ds*ds*uFd*uFd);c=mix(c,uFc,fg*.92);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));m.position.y=y;WG.add(m);return m}
/* rising or drifting soft puffs (smoke, steam, mist, souls) */
function wPuffs(src,n,o){const ps=new Float32Array(n*3),sd=new Float32Array(n*2);for(let i=0;i<n;i++){const s=src[i%src.length];ps.set([s[0]+rnd(-1,1)*(o.sp||0),s[1],s[2]+rnd(-1,1)*(o.sp||0)],i*3);sd[i*2]=Math.random();sd[i*2+1]=Math.random()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(ps,3));g.setAttribute('aS',new THREE.BufferAttribute(sd,2));
  const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{uT:SHT,uC:{value:new THREE.Color(o.c)},uD:{value:new THREE.Color(o.c2||o.c)},uH:{value:o.h||60},uV:{value:o.v||.05},uS:{value:o.s||30},uK:{value:o.k||.4},uW:{value:o.w||8}},vertexShader:'attribute vec2 aS;uniform float uT,uH,uV,uS,uW;varying float vA,vL;void main(){float l=fract(aS.x+uT*uV*(.7+aS.y*.6));vec3 p=position;p.y+=l*uH;p.x+=sin(l*5.+aS.y*30.)*uW*l;p.z+=cos(l*4.+aS.x*30.)*uW*l;vL=l;vA=smoothstep(0.,.12,l)*(1.-l);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(uS*(.4+l)*600./max(-mv.z,1.),420.);vA*=smoothstep(6.,40.,-mv.z);}',fragmentShader:'uniform vec3 uC,uD;uniform float uK;varying float vA,vL;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),1.6)*vA*uK;gl_FragColor=vec4(mix(uC,uD,vL),a);}'}));m.frustumCulled=false;m.renderOrder=5;WG.add(m);return m}
// ---------- FJORD ----------
function buildFjord(){WG.traverse(q=>{const u=q.material&&q.material.uniforms;if(u&&u.uHor){u.uHor.value.setRGB(.16,.5,.72);u.uZen.value.setRGB(.01,.05,.12)}});const Q=opt.q>=2?1:.6,ice=wMat({r0:'#0b1220',r1:'#2c3c55',snow:1,key:'#cfe6ff',keyK:1.1,light:[.3,.6,-.6],pal:['#7fe9ff','#4da3ff','#ffffff','#ffd9a0'],b0:'#1a1512',b1:'#33261c'});
  const hf=(x,z,d)=>{const w=smooth(95,330,d),ch=smooth(.42,.56,jf(x*.0016+4,z*.0016+9)),r=Math.hypot(x+20,z+100),far=smooth(1200,2600,r);const rg=1-Math.abs(jf(x*.0042,z*.0042)*2-1),h=(34+230*rg*rg+44*jf(x*.012,z*.012))*(1+far*.9);return lerp(-26,h,w*Math.max(ch,far*.8))+w*8*(jn(x*.05,z*.05)-.5)};
  wTerrain(hf,ice);
  /* icebergs and floes on the water */
  for(let v=0;v<3;v++){const k=new Kit(11+v);k.rock(0,.25,0,1,1,.8,K.ICE,0,v+1,1);if(v)k.rock(.7,.1,.4,.5,.6,.45,K.ICE,0,v+5,1);const L2=[...wNear(16*Q,15,34,120),...wFar(26*Q,24,70,1500)].filter(([x,z,,d])=>hf(x,z,d)<-6).map(([x,z,,d])=>[x,-1,z,[rnd(9,Math.min(24,d-26)),rnd(8,26),rnd(9,20)],rnd(0,TAU)]);wPut(k.geo(),ice,L2)}
  {const k=new Kit(21);k.add(new THREE.CylinderGeometry(1,.92,1,7).toNonIndexed(),K.ICE,0);const L2=[];for(let j=0;j<240*Q;j++){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*760,x=Math.cos(a)*r+40,z=Math.sin(a)*r-90,d=trackDist2D(x,z)[0];if(hf(x,z,d)>-4)continue;L2.push([x,.1,z,[rnd(3,14),1.1,rnd(3,11)],rnd(0,TAU)])}wPut(k.geo(),ice,L2)}
  /* longhouse villages on stilts, viking roofs and neon */
  {const k=new Kit(7),house=(x,z,w,l,h,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),T0=(a,y,b)=>[x+a*c+b*s,y,z-a*s+b*c];k.box(x,2,z,w,h,l,K.WIN,1,ry);const g=new THREE.BufferGeometry(),A=[[-w*.72,h+1.4,-l*.56],[w*.72,h+1.4,-l*.56],[0,h+1.6+w*1.05,-l*.6],[-w*.72,h+1.4,l*.56],[w*.72,h+1.4,l*.56],[0,h+1.6+w*1.05,l*.6]],F=[[0,2,5],[0,5,3],[1,4,5],[1,5,2],[0,1,2],[3,5,4]],q=[];for(const f of F)for(const i of f)q.push(...T0(A[i][0],A[i][1],A[i][2]));g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.computeVertexNormals();k.add(g,K.ROCK,0);for(const e of[-1,1]){k.bar(T0(-w*.72,h+1.4,e*l*.58),T0(w*.3,h+1.6+w*1.5,e*l*.62),.28,K.NEON,e>0?0:1);k.bar(T0(w*.72,h+1.4,e*l*.58),T0(-w*.3,h+1.6+w*1.5,e*l*.62),.28,K.NEON,e>0?0:1)}};
    k.cyl(0,0,0,24,25,2,K.STEEL,1,18);house(0,0,9,24,7,.1);house(-14,3,5.5,13,4.5,.3);house(13,-4,6,14,5,-.25);house(12,12,5,9,4,1.2);house(-11,-14,5,10,4,.9);k.cyl(-3,2,16,.5,.8,26,K.STEEL,0,6);k.ring(-3,27,16,3,.16,0);k.ring(-3,24,16,2,.12,1);k.ring(0,2,0,24.2,.18,1);
    const L2=[...wNear(5*Q,30,75,150),...wFar(7*Q,30,90,900)].filter(([x,z,,d])=>hf(x,z,d)<-2).map(([x,z])=>[x,-.6,z,rnd(1.2,1.9),rnd(0,TAU)]);wPut(k.geo(),ice,L2)}
  /* ice arches over the road */
  {const g=floraGeo().r,mt=floraMat(),ids=wSpan([.13,.22,.36,.46,.54,.7,.88,.93],4),n=ids.length;if(n){const M=new THREE.Matrix4(),gg=g.clone(),I=new THREE.InstancedMesh(gg,mt,n),C=new Float32Array(n*3),S=new Float32Array(n);ids.forEach((i,k)=>{M.makeBasis(Rb[i],Ub[i],T[i].clone().negate()).setPosition(P[i].clone().addScaledVector(Ub[i],3));M.scale(new V3(35,33,35));I.setMatrixAt(k,M);const c=new THREE.Color(k%2?'#7fd8ff':'#c8f4ff');C.set([c.r,c.g,c.b],k*3);S[k]=k*.21});gg.setAttribute('aC',new THREE.InstancedBufferAttribute(C,3));gg.setAttribute('aS',new THREE.InstancedBufferAttribute(S,1));I.frustumCulled=false;WG.add(I)}
    const cl=wNear(46*Q,13,44,105).map(([x,z,ty,d])=>[x,z,ty,d]);if(cl.length){const G2=[floraGeo().c1,floraGeo().c2];G2.forEach((g2,v)=>{const l=cl.filter((_,i)=>i%2===v);if(!l.length)return;const g3=g2.clone(),I=new THREE.InstancedMesh(g3,mt,l.length),o=new THREE.Object3D(),C=new Float32Array(l.length*3),S=new Float32Array(l.length);l.forEach(([x,z,ty],i)=>{const h=ty+rnd(8,40);o.position.set(x,-3,z);o.rotation.set(0,rnd(0,TAU),0);o.scale.set(h*.36+10,h,h*.36+10);o.updateMatrix();I.setMatrixAt(i,o.matrix);const c=new THREE.Color(['#9fe8ff','#5fb8ff','#e4fbff'][i%3]);C.set([c.r,c.g,c.b],i*3);S[i]=Math.random()});g3.setAttribute('aC',new THREE.InstancedBufferAttribute(C,3));g3.setAttribute('aS',new THREE.InstancedBufferAttribute(S,1));I.frustumCulled=false;WG.add(I)})}}
  /* northern lights */
  {const am=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:SHT},vertexShader:'uniform float uT;varying vec2 vU;void main(){vU=uv;vec3 p=position;float x=uv.x*9.;p.z+=sin(x+uT*.12)*150.+sin(x*2.7-uT*.2)*55.;p.x+=cos(x*1.7+uT*.1)*60.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform float uT;varying vec2 vU;float h(float x){return fract(sin(x*91.7)*4375.5);}float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}void main(){float r=n(vU.x*90.+uT*.5)*.6+n(vU.x*210.-uT*.8)*.4;float a=smoothstep(0.,.08,vU.y)*pow(1.-vU.y,1.8)*(.25+.95*r)*smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x)*(.55+.45*n(vU.x*7.-uT*.15));vec3 c=mix(vec3(.1,1.,.55),vec3(.35,.25,1.),smoothstep(.05,.75,vU.y));gl_FragColor=vec4(c*a*.62,1.);}'});
    for(const[x,y,z,ry,w,h]of[[-300,430,-1500,.1,3000,620],[1300,380,-500,-1.1,2400,520],[-1500,400,300,1.2,2600,560],[300,420,1400,3.1,2600,560]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,120,1),am);m.position.set(x,y+h/2,z);m.rotation.y=ry;m.frustumCulled=false;m.renderOrder=1;WG.add(m)}}}
// ---------- NEO-EGYPT ----------
function buildEgypt(){const Q=opt.q>=2?1:.6,mt=wMat({r0:'#2a1a22',r1:'#7a4a3a',glyph:1,pal:['#ff9a2b','#ff2bd6','#2be8ff','#ffd890'],b0:'#1d1014',b1:'#4a2c28',key:'#ffcf9a',keyK:1.25,light:[-.35,.4,-.8]});
  /* great pyramid: stepped glyph courses, a gap of light, floating gold capstone */
  {const k=new Kit(2),B=130,H=100,n=9;for(let i=0;i<n;i++){const w=B*(1-i/n*.72),w2=B*(1-(i+1)/n*.72)+1.5;k.tap(0,i*H*.075,0,w,H*.075,w,w2/w,i%3===1?K.GLYPH:i%3===2?K.GOLD:K.ROCK,i%2?2:0,0,.6);if(i%3===2)for(const e of[0,1])k.box(0,(i+1)*H*.075,0,w2*1.004,.35,w2*1.004,K.NEON,e?1:0)}k.tap(0,H*.79,0,B*.3,H*.33,B*.3,.01,K.GOLD,0);k.box(0,H*.785,0,B*.302,.5,B*.302,K.NEON,2);k.cyl(0,H*.67,0,2.2,2.2,H*.12,K.NEON,2,10);k.cyl(0,H*1.1,0,.5,.5,230,K.NEON,0,6);
    for(let q=0;q<4;q++){const a=q*Math.PI/2;k.box(Math.sin(a)*B*.5,0,Math.cos(a)*B*.5,16,18,9,K.GLYPH,0,a);k.box(Math.sin(a)*(B*.5+4.7),0,Math.cos(a)*(B*.5+4.7),6,11,.5,K.NEON,2,a)}
    const g=k.geo(),L2=wNear(5,72,105,190,.9).map(([x,z,,,,i])=>[x,-4,z,rnd(.75,1.05),wFace(x,z,i)]).concat(wFar(11,110,170,1500,.95).map(([x,z])=>[x,-5,z,rnd(1,2.3),rnd(0,1.5)]));wPut(g,mt,L2)}
  /* obelisks */
  {const k=new Kit(4);k.box(0,0,0,11,3,11,K.GOLD,0);k.tap(0,3,0,7,56,7,.62,K.GLYPH,0,0,.15);k.tap(0,59,0,4.4,6.5,4.4,.02,K.GOLD,0);for(const a of[-1,1])for(const b of[-1,1])k.bar([a*3.6,3,b*3.6],[a*2.2,59,b*2.2],.22,K.NEON,a*b>0?0:1);wPut(k.geo(),mt,wNear(26*Q,8,36,78).map(([x,z,ty,,,i])=>[x,-3,z,(ty+rnd(26,50))/62,wFace(x,z,i)]).concat(wFar(26*Q,12,80,900).map(([x,z])=>[x,-3,z,rnd(.8,1.6),0])))}
  /* seated pharaohs */
  {const k=new Kit(5);k.box(0,0,0,26,5,32,K.GLYPH,0,0,.2);k.box(0,5,-5,20,19,17,K.GLYPH,1,0,.2);k.box(0,24,-12,20,20,3,K.GOLD,0);for(const e of[-1,1]){k.box(e*4.6,5,9,6.4,19,7,K.ROCK,0);k.box(e*4.6,23,3,6.8,5.4,16,K.ROCK,0);k.box(e*4.6,4.8,13.6,6.2,3,5,K.GOLD,0);k.tap(e*9.5,28,-2,4.6,15,5,.9,K.ROCK,0);k.box(e*8.4,27.6,5,4,3.4,13,K.GOLD,0);k.bar([e*4.6,24.5,11.6],[e*4.6,8,12.7],.35,K.NEON,2)}k.tap(0,27.6,-3,15,16,8,1.18,K.ROCK,0);k.box(0,38.6,1.3,14,2.6,1,K.GOLD,0);k.box(0,41.4,1.2,10,1.2,.9,K.NEON,2);k.tap(0,43.6,-2,7.4,10,8,.92,K.ROCK,0);k.tap(0,41,-4.4,17,14.5,7,.62,K.STRIP,0);k.tap(0,54.5,-3,10.4,2.4,10,.9,K.GOLD,0);k.tap(0,56.6,-3,7,9,7,.55,K.GOLD,0);k.cyl(0,38.4,2.6,.75,1,6,K.GOLD,0,6);for(const e of[-1,1])k.box(e*1.9,49.4,2.05,1.9,.75,.3,K.NEON,2);k.box(0,55,2.4,.9,4,.9,K.NEON,0);
    wPut(k.geo(),mt,wNear(9*Q,20,52,92).map(([x,z,ty,,,i])=>[x,-3,z,Math.max(.8,(ty+40)/66),wFace(x,z,i)]).concat(wFar(7,30,130,1000).map(([x,z])=>[x,-3,z,rnd(1.3,2.2),wFace(x,z,wi(N*.3|0))])))}
  /* sphinx */
  {const k=new Kit(6);k.box(0,0,0,20,4,62,K.GLYPH,0,0,.2);k.box(0,4,-8,15,14,38,K.ROCK,0);k.rock(0,14,-24,9.5,9,9,K.ROCK,0,2,2);for(const e of[-1,1]){k.box(e*5.4,4,20,4.6,5,24,K.ROCK,0);k.box(e*5.4,4,31.5,5.2,4.2,4,K.GOLD,0);k.rock(e*7.6,10,-22,4,7,8,K.ROCK,0,3,1);k.bar([e*7.6,18.1,10.6],[e*7.6,18.1,-26],.3,K.NEON,0)}k.tap(0,14,8,13,13,10,.72,K.ROCK,0);k.tap(0,22,8.5,8.4,11.4,9,.94,K.ROCK,0);k.tap(0,18.5,6,19,16.5,8,.58,K.STRIP,0);k.tap(0,34,8,11,2,10.4,.9,K.GOLD,0);for(const e of[-1,1])k.box(e*2.1,28.6,13.1,2.1,.9,.3,K.NEON,2);k.box(0,20.6,13.4,1.6,3.4,1.4,K.GOLD,0);
    wPut(k.geo(),mt,wNear(5,34,62,125).map(([x,z,,,,i])=>[x,-3,z,rnd(1.05,1.6),wFace(x,z,i)]).concat(wFar(3,60,160,900).map(([x,z])=>[x,-3,z,rnd(2,3.2),rnd(0,TAU)])))}
  /* temple with pylons and a hall of columns */
  {const k=new Kit(8);k.box(0,0,0,74,3,62,K.GOLD,0);for(const e of[-1,1]){k.tap(e*20,3,24,28,34,10,.84,K.GLYPH,e>0?0:1,0,.35,.6);k.box(e*20,37,24,25,2.4,8,K.GOLD,0);k.cyl(e*31,3,30,.3,.5,46,K.GOLD,0,5);k.box(e*31+2.6,43,30,5,3,.25,K.NEON,e>0?0:1)}k.box(0,21,24,14,5,8,K.GLYPH,2,0,.1);k.ring(0,35,24,6.4,.5,0,0);k.ring(0,35,24,4.4,.2,2,0);k.cyl(0,34.8,24,.01,.01,.1,K.NEON,0,3);for(let i=0;i<5;i++)for(let j=0;j<3;j++){const x=-26+i*13,z=8-j*13;k.cyl(x,3,z,1.9,2.2,17,K.GLYPH,(i+j)%3,9,.05);k.cyl(x,20,z,3.4,1.9,3,K.GOLD,0,9)}k.box(0,23,-5,66,3.4,34,K.GLYPH,0,0,.2);k.box(0,26.4,-5,58,.4,28,K.NEON,1);k.tap(0,26.8,-14,30,14,14,.7,K.WIN,0);k.rock(0,46,-14,5,5,5,K.GOLD,0,1,2);
    wPut(k.geo(),mt,wNear(5*Q,44,68,130).map(([x,z,,,,i])=>[x,-3,z,rnd(.85,1.15),wFace(x,z,i)]).concat(wFar(8*Q,60,120,1100).map(([x,z])=>[x,-3,z,rnd(1.2,2),rnd(0,TAU)])))}
  /* lived-in quarters: terraces, domes, sun towers */
  for(let v=0;v<4;v++){const k=new Kit(30+v),R=()=>k.r();if(v<2){let y=0,w=17+v*3;for(let i=0;i<4+v;i++){const h=7+R()*5;k.tap((R()-.5)*3,y,(R()-.5)*3,w,h,w*(.8+R()*.3),.93,i%2?K.WIN:K.CAPS,i%3,0);k.box(0,y+h-.1,0,w*.9,.35,w*.85,K.NEON,i%2);y+=h;w*=.74}if(v)k.add(new THREE.SphereGeometry(w*.62,12,7,0,TAU,0,Math.PI/2).translate(0,y,0),K.GOLD,0);else k.tap(0,y,0,w*.6,8,w*.6,.02,K.GOLD,0)}else if(v===2){for(let i=0;i<7;i++){const a=i*2.4,r=i?5+i*1.6:0,h=9+R()*17;k.tap(Math.cos(a)*r,0,Math.sin(a)*r,7+R()*3,h,7+R()*3,.9,i%3===2?K.GLYPH:K.WIN,i%3,R()*.4,.05);if(i%2)k.add(new THREE.SphereGeometry(3,10,6,0,TAU,0,Math.PI/2).translate(Math.cos(a)*r,h,Math.sin(a)*r),K.GOLD,0);else k.box(Math.cos(a)*r,h,Math.sin(a)*r,8,.3,8,K.NEON,i%3)}}else{k.tap(0,0,0,13,54,13,.55,K.STRIP,0);k.tap(0,54,0,13,3,13,.8,K.GOLD,0);k.ring(0,66,0,9,.7,0,0);k.ring(0,66,0,6.4,.25,2,0);k.bar([-6,57,0],[-9,66,0],.6,K.GOLD,0);k.bar([6,57,0],[9,66,0],.6,K.GOLD,0);k.rock(0,66,0,3.4,3.4,3.4,K.NEON,3,1,2);k.box(0,0,0,20,9,20,K.WIN,1)}
    wPut(k.geo(),mt,wNear((v===3?8:16)*Q,15,40,105).map(([x,z,ty])=>[x,-3,z,v===3?(ty+50)/66:rnd(.9,1.5),rnd(0,1.5)]).concat(wFar((v===3?16:46)*Q,20,75,1200).map(([x,z])=>[x,-3,z,rnd(1,2.6),rnd(0,1.5)])))}
  /* date palms with light in the fronds */
  {const k=new Kit(40);let px=0;for(let i=0;i<6;i++){k.cyl(px,i*2.3,0,.42-i*.03,.52-i*.03,2.4,K.ROCK,0,6);px+=.12*i}for(let i=0;i<11;i++){const a=i*TAU/11,e=i%2?.32:.62;let A=[px,13.8,0];for(let j=1;j<=4;j++){const r=j*1.35,B=[px+Math.cos(a)*r,13.8+e*r*1.7-r*r*.2,Math.sin(a)*r];k.bar(A,B,.34-j*.05,j>2?K.NEON:K.STRIP,j>2?(i%2?2:0):0);A=B}}wPut(k.geo(),mt,wNear(70*Q,4,32,70).map(([x,z])=>[x,-2,z,rnd(1.4,2.4),rnd(0,TAU)]).concat(wFar(60*Q,5,40,600).map(([x,z])=>[x,-2,z,rnd(1.3,2.6),rnd(0,TAU)])))}
  /* monumental gates over the road */
  {const k=new Kit(41),a=XMAX+10;for(const e of[-1,1]){k.tap(e*a,-26,0,13,60,13,.74,K.GLYPH,e>0?0:1,0,.35);k.box(e*a,34,0,11,2.2,11,K.GOLD,0);k.bar([e*(a-6),-8,6.6],[e*(a-4.8),33,5],.35,K.NEON,e>0?0:1)}k.box(0,24,0,2*a-9,7.5,7,K.GLYPH,2,0,.1);k.box(0,31.5,0,2*a-6,1.8,9,K.GOLD,0);k.ring(0,42,0,8.5,.8,0,0);k.ring(0,42,0,6,.3,2,0);for(const e of[-1,1])for(let j=0;j<5;j++)k.bar([e*8.5,42-j*1.6,0],[e*(25-j*3),46.5-j*3.2,0],.75,j%2?K.GOLD:K.NEON,0);k.box(0,23.4,0,2*a-10,.4,7.4,K.NEON,2);wSpanPut(k.geo(),mt,wSpan([.1,.25,.33,.47,.56,.7,.85,.94],4))}}
// ---------- MATRIX: glitched neon megacity ----------
function buildMatrix(){const Q=opt.q>=2?1:.6,mt=wMat({glitch:16,pal:['#2bff88','#00e5ff','#ff2ba8','#eaffe0'],b0:'#020806',b1:'#0a2118',fog:.8});const G=[];
  const cr=(k,x,y,z,w,p)=>{for(const a of[-1,1])for(const b of[-1,1])k.box(x+a*w/2,y,z+b*w/2,.35,14,.35,K.NEON,p)};
  {const k=new Kit(1);k.box(0,0,0,30,16,30,K.LED,0);k.tap(0,16,0,22,118,22,.72,K.RAIN,0);k.tap(0,134,0,16,22,16,.35,K.STRIP,0);k.cyl(0,156,0,.2,1.2,42,K.STEEL,0,5);for(let i=0;i<4;i++)k.box(0,30+i*32,0,22.4-i*1.6,.6,22.4-i*1.6,K.NEON,i%3);G.push([k.geo(),200])}
  {const k=new Kit(2),n=16;for(let i=0;i<n;i++)k.box(0,i*9.4,0,21-i*.28,9.1,21-i*.28,i%5===4?K.LED:K.BAND,i%5===4?i%2:0,i*.105);k.cyl(0,n*9.4,0,3,7,12,K.STEEL,0,8);G.push([k.geo(),165])}
  {const k=new Kit(3);for(const e of[-1,1]){k.box(e*12,0,0,14,112+e*14,18,e>0?K.RAIN:K.LED,e>0?1:0);k.box(e*12,112+e*14,0,10,9,12,K.STEEL,0);k.cyl(e*12,121+e*14,0,.15,.6,22,K.STEEL,0,4);k.box(e*19.2,8,9.2,.4,96,.4,K.NEON,e>0?2:0)}for(let i=0;i<3;i++){k.box(0,30+i*28,0,11,4,9,K.BAND,1);k.box(0,29.6+i*28,0,11.2,.4,9.2,K.NEON,1)}G.push([k.geo(),150])}
  {const k=new Kit(4);k.cyl(0,0,0,15,17,10,K.LED,1,18);k.cyl(0,10,0,11,13,90,K.STRIP,0,18);k.cyl(0,100,0,17,11,5,K.STEEL,1,22);k.cyl(0,105,0,15,17,7,K.BAND,1,22);k.cyl(0,112,0,3,14,6,K.STEEL,1,22);for(let i=0;i<6;i++)k.ring(0,18+i*15,0,14.5+Math.sin(i)*2,.28,i%3);k.cyl(0,118,0,.2,1,30,K.STEEL,0,5);G.push([k.geo(),150])}
  {const k=new Kit(5);let y=0;for(let i=0;i<9;i++){const h=8+k.r()*8;k.box((k.r()-.5)*9,y,(k.r()-.5)*9,13+k.r()*9,h,13+k.r()*9,[K.WIN,K.CAPS,K.WIN,K.BAND,K.LED][i%5],i%3);if(i%2)k.box((k.r()-.5)*9,y+h,0,17,.4,17,K.NEON,i%3);y+=h}k.cyl(0,y,0,.2,.8,18,K.STEEL,0,4);G.push([k.geo(),110])}
  {const k=new Kit(6);k.box(0,0,0,34,30,20,K.CAPS,2);k.box(-6,30,0,20,26,18,K.WIN,1);k.box(8,30,2,10,40,10,K.RAIN,0);for(let i=0;i<8;i++)k.box(-17.4,4+i*6,-7+(i%3)*6,1.6,2,2.6,K.STEEL,0);k.box(0,56,0,22,.4,20,K.NEON,2);G.push([k.geo(),70])}
  const st=[];G.forEach(([g,H],v)=>{const nr=wNear((v<4?11:18)*Q,17,54,125,.9).map(([x,z,ty,,,i])=>[x,-2,z,[1,rnd(.75,1.25),1],Math.round(wFace(x,z,i)/(Math.PI/2))*Math.PI/2+rnd(-.1,.1)]);st.push(...nr.map(q=>[q,v,H]));const fr=wFar((v<4?46:62)*Q,19,84,1350,.95).map(([x,z])=>[x,-2,z,[rnd(.9,1.4),rnd(.6,1.7),rnd(.9,1.4)],Math.floor(rnd(0,4))*Math.PI/2]);wPut(g,mt,nr.concat(fr))});
  /* giant alien signs hung on the towers, read by the shared ad sheet */
  WU.signs=[];for(const[q,v,H]of st){if(Math.random()<.35)continue;const[x,y,z,s,ry]=q,n=1+(Math.random()*2|0);for(let j=0;j<n;j++){const a=Math.atan2(WU.A?-x:0-x,-z),i=trackDist2D(x,z)[2],an=ry+[0,Math.PI/2,Math.PI,-Math.PI/2][Math.floor(rnd(0,4))],hh=rnd(16,30),off=[13,13,20,17,14,18][v]+.6;WU.signs.push([x+Math.sin(an)*off,rnd(38,Math.min(H*s[1]*.8,95)),z+Math.cos(an)*off,hh*.5,hh,an,1])}}
  /* cubes torn away from reality, blinking in and out */
  {const k=new Kit(9);k.box(0,-.5,0,1,1,1,K.RAIN,0);k.box(0,-.52,0,1.04,.03,1.04,K.NEON,0);k.box(0,.49,0,1.04,.03,1.04,K.NEON,1);const L2=[];for(let c=0;c<26*Q;c++){const i=wi(Math.random()*N|0),sg=c%2?-1:1,off=rnd(40,110),x0=P[i].x+Rb[i].x*sg*off,z0=P[i].z+Rb[i].z*sg*off,y0=P[i].y+rnd(6,50);if(trackDist2D(x0,z0)[0]<38||wEgg(x0,z0,8))continue;for(let j=0;j<9;j++){const s=rnd(.8,4.2);L2.push([x0+rnd(-9,9),y0+j*rnd(1.5,3.5),z0+rnd(-9,9),s,0])}}const R=wPut(k.geo(),mt,L2,900);ANIM.push((dt,now)=>{const t=Math.floor(now*.004);R.forEach((r,i)=>r.visible=jh(t*.13,i*3.7)>.12)})}
  /* data gates over the road */
  {const k=new Kit(10),R=XMAX+7;for(let i=0;i<20;i++){const a=i/20*TAU,a2=a+.24,r=R+(i%4)*1.1;k.bar([Math.cos(a)*r,Math.sin(a)*r+4,0],[Math.cos(a2)*r,Math.sin(a2)*r+4,0],1.3+(i%3)*.5,i%3===0?K.NEON:K.RAIN,i%2);if(i%4===0)k.box(Math.cos(a)*(r+4),Math.sin(a)*(r+4)+3,0,2.6,2.6,2.6,K.RAIN,0,a)}wSpanPut(k.geo(),mt,wSpan([.08,.24,.34,.42,.56,.66,.74,.9],4))}}
// ---------- RUNIC SANCTUARY ----------
function buildRunic(){const Q=opt.q>=2?1:.6,mt=wMat({r0:'#1c2a22',r1:'#6a7a62',glyph:0,crack:0,pal:['#2bff8c','#ffd21a','#a8ffcf','#fff0b0'],b0:'#0b120c',b1:'#22301f',key:'#fff0b8',keyK:1.3,light:[-.4,.6,-.6]});
  const hf=(x,z,d,ty)=>{const r=Math.hypot(x-150,z+240);return 26*jf(x*.006,z*.006)+smooth(900,2400,r)*(260*jf(x*.0022+5,z*.0022)+60*jn(x*.01,z*.01))-6};
  wTerrain(hf,wMat({r0:'#0a160d',r1:'#2c5a30',crack:.6,pal:['#2bff8c','#1a8c54','#a8ffcf','#fff'],fog:1}),3400,110);
  const rough=(k,x,y,z,w,h,d,t,p,sc=.12,ry=0)=>{const g=new THREE.BoxGeometry(w,h,d,2,5,2),q=g.attributes.position,u=g.attributes.uv,n0=g.attributes.normal;for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i);u.setXY(i,(Math.abs(n0.getX(i))>.5?Z:X)+40,Y+80);const f=1-(Y/h+.5)*(1-t),m=1+.09*Math.sin(Y*7/h+X*3/w+x)+.06*Math.sin(Z*9/d+Y*13/h);q.setXYZ(i,X*f*m,Y+(Y>h*.4?w*.13*Math.sin(X*4/w+z):0),Z*f*m)}g.computeVertexNormals();return k.add(g.translate(0,h/2,0).rotateY(ry).translate(x,y,z),K.GLYPH,p,sc)};
  /* standing stones: from the forest floor up past the road */
  for(let v=0;v<3;v++){const k=new Kit(3+v);rough(k,0,0,0,18,100,11,.55+v*.12,0,.9);if(v===1)rough(k,13,0,5,9,52,8,.6,1,.6,.5);if(v===2){k.rock(0,103,0,8,6,7,K.ROCK,0,2,1);k.ring(0,86,0,16,.35,1)}wPut(k.geo(),mt,wNear(17*Q,15,48,110).map(([x,z,ty,,,i])=>{const h=(ty+rnd(8,46)+14)/100;return[x,-14,z,[Math.min(1.35,.6+h*.4),h,Math.min(1.35,.6+h*.4)],wFace(x,z,i)+rnd(-.2,.2)]}).concat(wFar(34*Q,18,95,1200).map(([x,z])=>[x,-14,z,[rnd(1,2),rnd(.7,2.3),rnd(1,2)],rnd(0,TAU)])))}
  /* hooded guardians */
  {const k=new Kit(9);const g=new THREE.LatheGeometry([[17,0],[15.5,6],[12,34],[9.5,58],[11,70],[9,77],[5,81]].map(([x,y])=>new THREE.Vector2(x,y)),14),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*80+30,g.attributes.position.getY(i)+30);k.add(g,K.GLYPH,0,.75);k.rock(0,88,1.5,7.6,10.5,8.6,K.ROCK,0,1,2);k.tap(0,95,-1,9,11,9,.05,K.ROCK,0);k.rock(0,86.5,7,5,6.6,4,K.STEEL,0,2,1);for(const e of[-1,1]){k.box(e*2.1,86.5,10.4,1.7,.9,.9,K.NEON,1);k.bar([e*11,72,2],[e*7,52,11.5],5,K.ROCK,0)}k.box(0,8,13,3.6,54,1.6,K.GLYPH,1,0,.02);k.box(0,58,13,15,2.6,2.6,K.GLYPH,1,0,.02);k.box(0,60,13,1.8,10,1.8,K.ROCK,0);k.box(-1.9,8,13,.3,50,1.9,K.NEON,1);k.box(1.9,8,13,.3,50,1.9,K.NEON,1);
    wPut(k.geo(),mt,wNear(13*Q,19,56,105).map(([x,z,ty,,,i])=>[x,-12,z,Math.max(1,(ty+rnd(24,40)+12)/100),wFace(x,z,i)]).concat(wFar(9*Q,34,140,1000).map(([x,z])=>[x,-12,z,rnd(1.6,2.8),rnd(0,TAU)])))}
  /* floating sanctuaries: stone circles around an altar of light */
  for(let v=0;v<2;v++){const k=new Kit(20+v);k.rock(0,-13,0,25,14,25,K.ROCK,0,3+v,2);k.cyl(0,-1.5,0,23,24,2.2,K.ROCK,0,18);if(!v){for(let i=0;i<9;i++){const a=i*TAU/9,c=Math.cos(a)*17,s=Math.sin(a)*17;rough(k,c,.5,s,4.4,13.5,2.8,.8,i%2,.1,-a+Math.PI/2);if(i%3!==2){const b=(i+.5)*TAU/9;k.box(Math.cos(b)*16.6,13.8,Math.sin(b)*16.6,13,2.5,3.2,K.GLYPH,1,-b+Math.PI/2,.02)}}k.cyl(0,.6,0,4,5,2.4,K.GLYPH,1,8,.02);k.cyl(0,3,0,.9,.9,75,K.NEON,0,8);k.ring(0,8,0,7,.22,1);k.ring(0,.9,0,12,.22,0)}else{for(let i=0;i<5;i++)k.tap(0,i*4,0,30-i*5.4,4,30-i*5.4,.93,K.GLYPH,i%2,0,.05);k.box(0,20,0,7,8,7,K.ROCK,0);k.box(0,20.5,3.6,3,5.6,.4,K.NEON,1);k.tap(0,28,0,9,6,9,.05,K.GOLD,0);for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;rough(k,Math.cos(a)*18,.5,Math.sin(a)*18,3.6,20,3,.55,i%2,.1,-a)}k.ring(0,42,0,9,.4,1,.35+Math.PI/2);k.rock(0,42,0,3,5,3,K.NEON,0,1,1)}
    const L2=[];for(let j=0,tr=0;j<13*Q&&tr<500;tr++){const i=wi(Math.random()*N|0),sg=Math.random()<.5?-1:1,off=rnd(64,150),p=P[i].clone().addScaledVector(Rb[i],sg*off);p.y=P[i].y+rnd(-6,26);if(trackNear3D(p,62)||wEgg(p.x,p.z,24)||!wFree(p.x,p.z,26,1))continue;WU.L.push([p.x,p.z,26]);L2.push([p.x,p.y,p.z,rnd(.85,1.25),rnd(0,TAU)]);j++}wPut(k.geo(),mt,L2)}
  /* world trees */
  {const G=floraGeo(),fm=floraMat(),o=new THREE.Object3D(),pal=['#2bff8c','#d8ff5a','#5affc8','#ffd21a'];const put=(g,l)=>{if(!l.length)return;const gg=g.clone(),I=new THREE.InstancedMesh(gg,fm,l.length),C=new Float32Array(l.length*3),S=new Float32Array(l.length);l.forEach(([x,y,z,sx,sy],i)=>{o.position.set(x,y,z);o.rotation.set(0,Math.random()*TAU,0);o.scale.set(sx,sy,sx);o.updateMatrix();I.setMatrixAt(i,o.matrix);const c=new THREE.Color(pal[i%4]);C.set([c.r,c.g,c.b],i*3);S[i]=Math.random()});gg.setAttribute('aC',new THREE.InstancedBufferAttribute(C,3));gg.setAttribute('aS',new THREE.InstancedBufferAttribute(S,1));I.computeBoundingSphere();WG.add(I)};
    const nr=wNear(34*Q,24,62,130);put(G.t1,nr.filter((_,i)=>i%2).map(([x,z,ty,d])=>[x,-10,z,Math.min(d-30,60)/.4,ty+rnd(22,56)]));put(G.t2,nr.filter((_,i)=>!(i%2)).map(([x,z,ty,d])=>[x,-10,z,Math.min(d-30,60)/.4,ty+rnd(22,56)]));put(G.tl,wFar(90*Q,34,120,1300).map(([x,z])=>{const h=rnd(90,210);return[x,-10,z,h,h]}));put(G.t1,wFar(3,120,220,900).map(([x,z])=>[x,-20,z,430,460]))}
  /* rune rings the road runs through */
  {const k=new Kit(30),R=XMAX+9;for(let i=0;i<16;i++){const a=(i+.5)*TAU/16,w=TAU/16*R*.9;k.add(bxUV(w,5.4,4,1).rotateZ(a-Math.PI/2).translate(Math.cos(a)*R,Math.sin(a)*R+3,0),K.GLYPH,i%2,.0)}k.add(new THREE.TorusGeometry(R-3.4,.2,4,64).translate(0,3,0),K.NEON,0);k.add(new THREE.TorusGeometry(R+3.6,.26,4,64).translate(0,3,0),K.NEON,1);for(let i=0;i<8;i++){const a=i*TAU/8;k.rock(Math.cos(a)*(R+7),Math.sin(a)*(R+7)+3,0,1.6,2.6,1.6,K.ROCK,0,i,1)}wSpanPut(k.geo(),mt,wSpan([.06,.22,.31,.4,.56,.66,.82,.92],4))}
  /* fireflies and incense mist */
  wPuffs([...Array(40)].map(()=>{const i=wi(Math.random()*N|0),o=(Math.random()<.5?-1:1)*rnd(28,90);return[P[i].x+Rb[i].x*o,P[i].y-6,P[i].z+Rb[i].z*o]}),420*Q|0,{c:'#8cff9a',c2:'#ffd21a',add:1,s:1.1,h:46,v:.05,k:1.6,w:16,sp:40})}
// ---------- CORVUS CITADEL ----------
function gothPin(k,x,y,z,w,h,p=0){k.box(x,y,z,w,h*.45,w,K.ROCK,0);k.tap(x,y+h*.45,z,w*1.15,h*.55,w*1.15,.04,K.GOLD,p)}
function buildCitadel(){const Q=opt.q>=2?1:.6,mt=wMat({r0:'#1c1920',r1:'#6a5c4c',pal:['#ffc83a','#ff5a1a','#ffe9b0','#fff'],b0:'#1a1616',b1:'#4a4036',key:'#ffe2b0',keyK:1.35,light:[.35,.5,-.75]});
  /* great towers */
  {const k=new Kit(1);k.tap(0,0,0,34,26,34,.82,K.ROCK,0);k.box(0,26,0,24,88,24,K.GOTH,0);for(const a of[-1,1])for(const b of[-1,1]){k.tap(a*13,20,b*13,6,100,6,.62,K.ROCK,0);gothPin(k,a*12.4,118,b*12.4,4,20)}k.box(0,60,0,27,2,27,K.GOLD,0);k.box(0,114,0,28,3,28,K.ROCK,0);k.box(0,117,0,17,20,17,K.GOTH,0);for(const a of[-1,1])for(const b of[-1,1])gothPin(k,a*8.4,134,b*8.4,2.4,13);k.cone(0,137,0,12.4,58,K.STEEL,0,8,Math.PI/8);k.cyl(0,194,0,.2,.5,13,K.GOLD,0,5);k.box(0,202,0,5,.6,.6,K.GOLD,0);k.ring(0,137.4,0,12.4,.3,0);WU.g1=k.geo()}
  {const k=new Kit(2);k.cyl(0,0,0,13,19,30,K.ROCK,0,14);k.cyl(0,30,0,12,13,70,K.GOTH,0,14);k.cyl(0,100,0,16.5,12,6,K.ROCK,0,14);k.cyl(0,106,0,16.5,16.5,7,K.GOTH,1,14);for(let i=0;i<14;i++){const a=i*TAU/14;k.box(Math.cos(a)*16,113,Math.sin(a)*16,3.2,4,3.2,K.ROCK,0,-a)}k.cyl(0,113,0,8,9,18,K.GOTH,0,10);k.cone(0,131,0,11.5,38,K.STEEL,0,10);k.cyl(0,168,0,.2,.4,10,K.GOLD,0,5);k.ring(0,105.8,0,16.8,.25,1);WU.g2=k.geo()}
  /* cathedral: nave, flying buttresses, rose window, twin spires */
  {const k=new Kit(3);k.box(0,0,-14,24,46,74,K.GOTH,0);{const g=new THREE.BufferGeometry(),w=14,h=20,z0=-52,z1=24,A=[[-w,46,z0],[w,46,z0],[0,46+h,z0],[-w,46,z1],[w,46,z1],[0,46+h,z1]],q=[];for(const f of[[0,2,5],[0,5,3],[1,4,5],[1,5,2],[0,1,2],[3,5,4]])for(const i of f)q.push(...A[i]);g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.computeVertexNormals();k.add(g,K.STEEL,0)}for(const e of[-1,1]){k.box(e*18,0,-14,12,22,70,K.GOTH,1);for(let i=0;i<6;i++){const z=-44+i*12;k.tap(e*28,0,z,4,34,5,.6,K.ROCK,0);k.bar([e*28,31,z],[e*12,43,z],2,K.ROCK,0);gothPin(k,e*28,34,z,2.6,11)}k.box(e*15,0,30,17,82,17,K.GOTH,0);k.box(e*15,82,30,19,2.4,19,K.ROCK,0);for(const a of[-1,1])for(const b of[-1,1])gothPin(k,e*15+a*8.4,84,30+b*8.4,2.6,15);k.cone(e*15,84,30,10.6,52,K.STEEL,0,8,Math.PI/8);k.cyl(e*15,135,30,.2,.4,9,K.GOLD,0,5)}k.box(0,0,32,16,56,12,K.ROCK,0);k.ring(0,42,38.3,6.6,.7,0,0,K.GOLD);k.ring(0,42,38.4,4.2,.3,1,0);for(let i=0;i<12;i++){const a=i*TAU/12;k.bar([Math.cos(a)*1.4,42+Math.sin(a)*1.4,38.4],[Math.cos(a)*6.2,42+Math.sin(a)*6.2,38.4],.34,K.NEON,i%2)}k.arch(0,0,38.4,5,2.4,2,K.GOLD,0,0,12,.7);k.box(0,0,38.2,9,9,.4,K.NEON,0);WU.g3=k.geo()}
  /* plain towers for the distance */
  {const k=new Kit(4);k.box(0,0,0,20,80,20,K.GOTH,0);k.box(0,80,0,22,3,22,K.ROCK,0);k.box(0,83,0,12,18,12,K.GOTH,1);k.cone(0,101,0,9,40,K.STEEL,0,6);for(const a of[-1,1])for(const b of[-1,1])k.tap(a*9.6,80,b*9.6,2.6,18,2.6,.05,K.ROCK,0);WU.g4=k.geo()}
  {const k=new Kit(5);k.box(0,0,0,30,34,22,K.GOTH,1);k.tap(0,34,0,31,14,23,.5,K.STEEL,0);k.box(-13,0,9,9,58,9,K.GOTH,0);k.cone(-13,58,9,7,26,K.STEEL,0,8);k.box(16,0,-8,12,46,12,K.GOTH,0);k.cone(16,46,-8,9,22,K.STEEL,0,4,Math.PI/4);WU.g5=k.geo()}
  /* the hot sauce factory gets its place first */
  const fac=buildFactory(mt);
  const top=(ty,H,a,b)=>(ty+rnd(a,b))/H;
  wPut(WU.g1,mt,wNear(9*Q,22,58,115).map(([x,z,ty,,,i])=>[x,-3,z,top(ty,165,30,80),wFace(x,z,i)]).concat(wFar(26*Q,28,100,1200).map(([x,z])=>[x,-3,z,rnd(.8,1.7),rnd(0,1.5)])));
  wPut(WU.g2,mt,wNear(11*Q,19,54,110).map(([x,z,ty])=>[x,-3,z,top(ty,130,20,60),rnd(0,TAU)]).concat(wFar(30*Q,22,95,1200).map(([x,z])=>[x,-3,z,rnd(.8,1.8),rnd(0,TAU)])));
  wPut(WU.g3,mt,wNear(5,46,78,150).map(([x,z,ty,,,i])=>[x,-3,z,top(ty,100,30,60),wFace(x,z,i)]).concat(wFar(9*Q,70,150,1100).map(([x,z])=>[x,-3,z,rnd(1.2,2.4),rnd(0,TAU)])));
  wPut(WU.g4,mt,wFar(150*Q,16,80,1400).map(([x,z])=>[x,-3,z,[rnd(.8,1.6),rnd(.6,2.1),rnd(.8,1.6)],rnd(0,1.5)]));wPut(WU.g5,mt,wFar(110*Q,24,85,1300).map(([x,z])=>[x,-3,z,rnd(.9,2.2),rnd(0,TAU)]));
  /* viaducts running through the city */
  {const k=new Kit(8);for(let i=0;i<5;i++){k.tap((i-2)*26,0,0,8,62,9,.8,K.ROCK,0);if(i<4)k.arch((i-1.5)*26,56,0,9.6,3.4,7,K.ROCK,0,0,12)}k.box(0,69,0,130,4,9,K.ROCK,0);k.box(0,73,0,130,.35,9.3,K.NEON,0);for(let i=0;i<9;i++)gothPin(k,(i-4)*15,73,4,1.6,7);wPut(k.geo(),mt,wFar(12*Q,66,120,900,.8).map(([x,z])=>[x,-3,z,rnd(.9,1.7),rnd(0,TAU)]))}
  /* pillars that project giant holograms of Corvus */
  {const k=new Kit(9);k.tap(0,0,0,15,72,15,.7,K.ROCK,0);k.box(0,30,0,14,2,14,K.GOLD,0);k.box(0,72,0,15,3.4,15,K.GOTH,0);k.cyl(0,75.4,0,6.4,5.4,2,K.STEEL,0,16);k.cyl(0,77.4,0,3.4,4.4,.7,K.GOLD,0,16);k.ring(0,77.5,0,6.5,.22,0);k.ring(0,78.2,0,3.5,.14,1);for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;gothPin(k,Math.cos(a)*7.4,75.4,Math.sin(a)*7.4,1.5,6)}const S=[];wPut(k.geo(),mt,wNear(9*Q,14,46,86).map(([x,z,ty,,,i])=>{const s=(ty+rnd(2,10))/74,a=wFace(x,z,wi(i-Math.round(45/SP)));S.push([x,-3+78.4*s,z,a,13.5]);return[x,-3,z,s,a]}));for(const[x,z]of wFar(2,30,150,520))S.push([x,40,z,wFace(x,z,wi(N/2|0)),46]);holoGiants('corvus',S,'#ffb52a','#fff0b8')}
  /* flock */
  {const v=[],w=[],n=90;const tri=(a,b,c,f)=>{v.push(...a,...b,...c);w.push(...f)};tri([0,0,1.6],[-.28,0,-.6],[.28,0,-.6],[0,0,0]);tri([0,.05,-.4],[-.4,0,-1.7],[.4,0,-1.7],[0,0,0]);for(const e of[-1,1]){tri([e*.2,0,.7],[e*.2,0,-.5],[e*1.7,0,.25],[0,0,.6]);tri([e*1.7,0,.25],[e*.9,0,-.55],[e*3,0,-.7],[.6,.3,1])}const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(w,1));const A=new Float32Array(n*4),B=new Float32Array(n*4);for(let i=0;i<n;i++){const q=P[wi((i/9|0)*N/10+N*.04|0)];A.set([q.x+rnd(-40,40),q.y+rnd(26,60),q.z+rnd(-40,40),rnd(1.1,1.9)],i*4);B.set([rnd(28,75),rnd(.16,.34),rnd(0,TAU),Math.random()],i*4)}g.setAttribute('aA',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('aB',new THREE.InstancedBufferAttribute(B,4));g.instanceCount=n;const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:SHT},vertexShader:'attribute float aW;attribute vec4 aA,aB;uniform float uT;varying float vW2;void main(){float a=uT*aB.y+aB.z,f=sin(uT*(7.+aB.w*4.)+aB.z*9.)*step(.25,fract(uT*.13+aB.w));vec3 p=position*aA.w;p.y+=aW*aW*f*1.5*aA.w;vec3 d=vec3(-sin(a),0.,cos(a)),r=vec3(cos(a),.35,sin(a));vec3 w=aA.xyz+vec3(cos(a)*aB.x,sin(a*2.+aB.w*6.)*5.,sin(a)*aB.x)+d*p.z+r*p.x+vec3(0.,1.,0.)*p.y;vW2=aW;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying float vW2;void main(){gl_FragColor=vec4(mix(vec3(.012,.011,.014),vec3(.3,.2,.05),vW2*vW2*.5),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;WG.add(m)}
  /* gates with a raven on the keystone */
  {const k=new Kit(12),a=XMAX+8;for(const e of[-1,1]){k.tap(e*a,-34,0,11,66,12,.78,K.ROCK,0);k.box(e*a,8,0,9.4,16,10,K.GOTH,0);gothPin(k,e*a,32,0,7,22);k.bar([e*(a+12),-20,0],[e*(a+2),24,0],3,K.ROCK,0)}k.arch(0,13,0,a-5,4.5,8,K.ROCK,0,0,22,.8);for(const e of[-1,1])k.arch(0,13,e*4.1,a-5.25,.35,.4,K.NEON,0,0,22,.8);{const y=13+(a-.5)*1.25;k.tap(0,y,0,9,3,9,.7,K.ROCK,0);k.rock(0,y+6.4,0,2.6,4.2,2.6,K.GOLD,0,1,0);k.ring(0,y+6.4,0,4.4,.22,0,0);for(const e of[-1,1])gothPin(k,e*5.6,y-.6,0,1.8,9)}wSpanPut(k.geo(),mt,wSpan([.07,.2,.4,.5,.56,.64,.74,.92],4,58))}}
/* TABASCORBO FACTORY: built beside the longest free place, facing the drivers */
function buildFactory(mt){let best=null;for(let i=0;i<N;i+=6){if(Ub[i].y<.95||inTun(i*SP))continue;for(const sg of[-1,1])for(const off of[72,84]){const x=P[i].x+Rb[i].x*sg*off,z=P[i].z+Rb[i].z*sg*off,[d]=trackDist2D(x,z);if(d<off-3||wEgg(x,z,42))continue;let s=0;for(const m of[60,110,160,220]){const q=wi(i-Math.round(m/SP)),v=new V3(x-P[q].x,0,z-P[q].z).normalize();s+=v.dot(T[q])>.35?1:0;if(inTun(q*SP))s-=2;if(Math.abs(T[q].y)>.4)s--}s+=off<80?.3:0;if(!best||s>best[0])best=[s,i,x,z]}}
  if(!best)return null;const[,i,x,z]=best,Y=P[i].y-9,k=new Kit(60);WU.L.push([x,z,48]);
  k.box(0,-Y-3,0,78,Y+3,58,K.ROCK,0);k.box(0,-3,0,82,3,62,K.STEEL,1);k.ring(0,0,0,.01,.01,0);for(const e of[-1,1])k.box(e*41.1,-1.6,0,.3,.5,62,K.NEON,1);k.box(0,-1.6,31.1,82,.5,.3,K.NEON,1);
  /* main hall with sawtooth roof */
  k.box(-8,0,-8,52,20,30,K.METAL,1);k.box(-8,6,7.2,48,6,.6,K.WIN,1);for(let j=0;j<5;j++){const g=new THREE.BufferGeometry(),a=-34+j*10.4,b=a+10.4,q=[];for(const f of[[[a,20,-23],[a,28,-23],[b,20,-23]],[[a,20,7],[b,20,7],[a,28,7]],[[a,28,-23],[a,28,7],[b,20,7]],[[a,28,-23],[b,20,7],[b,20,-23]]])for(const p of f)q.push(...p);g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.computeVertexNormals();k.add(g,K.STEEL,1);k.box(a+.1,21,-8,.4,6,28,K.NEON,1)}
  /* chimneys with flames, chilli silos, pipes */
  for(let j=0;j<3;j++){k.cyl(-28+j*11,20,-18,2,3,40+j*7,K.METAL,1,12);k.ring(-28+j*11,56+j*7,-18,2.5,.35,1);k.ring(-28+j*11,48+j*7,-18,2.6,.35,0)}
  for(let j=0;j<4;j++){const X=26+(j%2)*11,Z=-22+(j>>1)*12;k.cyl(X,0,Z,5,5,24,K.METAL,1,16);k.add(new THREE.SphereGeometry(5,14,6,0,TAU,0,Math.PI/2).translate(X,24,Z),K.STEEL,1);k.ring(X,18,Z,5.1,.25,1);k.ring(X,8,Z,5.1,.25,0);k.bar([X,22,Z],[14,22,Z],1,K.STEEL,1)}
  /* conveyor carrying little bottles */
  k.box(-6,3.4,21,56,1.2,5,K.STEEL,1);for(let j=0;j<6;j++)k.box(-31+j*10,0,21,1,3.4,4,K.STEEL,1);k.box(-6,4.6,23.4,56,.25,.25,K.NEON,1);
  k.box(-34,0,24,3,16,3,K.STEEL,1);k.box(20,0,20,14,13,14,K.WIN,0);k.box(20,13,20,15,.5,15,K.NEON,1);
  const G=new THREE.Group();G.position.set(x,Y,z);const ry=wFace(x,z,wi(i-Math.round(70/SP)));G.rotation.y=ry;WG.add(G);const add=(g,m)=>{const q=new THREE.Mesh(g,m);G.add(q);return q};
  add(k.geo(),mt);
  /* the giant bottle, filled with bubbling sauce */
  const bp=[[0,0],[7.4,0],[8.6,1.4],[8.6,26],[7.6,30],[3.4,36],[3,38],[3,46],[3.5,46],[3.5,47],[0,47]].map(([a,b])=>new THREE.Vector2(a,b)),bg=new THREE.LatheGeometry(bp,32);
  const bm=new THREE.ShaderMaterial({uniforms:{uT:SHT},vertexShader:'varying vec3 vP,vN,vV;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform float uT;varying vec3 vP,vN,vV;float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}void main(){vec3 V=normalize(vV),N=normalize(vN);float f=pow(1.-abs(dot(N,V)),2.2);float a=atan(vP.z,vP.x);vec2 g=vec2(a*7.,vP.y*.42-uT*.55);vec2 i=floor(g),q=fract(g)-.5;float r=h(i);float b=smoothstep(.34*r,.2*r,length(q+vec2(sin(uT+r*9.)*.15,0.)))*step(.62,r);float lv=34.+sin(a*3.+uT*2.)*.5;vec3 s=mix(vec3(.42,.02,.0),vec3(1.,.2,.02),smoothstep(0.,34.,vP.y))*(.6+.4*sin(vP.y*.3-uT*1.4+sin(a*3.)));vec3 c=vP.y<lv?s+vec3(1.,.55,.15)*b*.8:vec3(.05,.015,.01);c+=vec3(1.,.55,.3)*f*.9+vec3(1.)*pow(max(dot(reflect(-V,N),normalize(vec3(.3,.5,-.7))),0.),30.)*.9;if(vP.y>45.)c=vec3(.12,.09,.05)+vec3(1.,.8,.3)*f;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const bt=add(bg,bm);bt.position.set(1,20,12);bt.scale.setScalar(1.12);
  /* real logo: wrapped on the bottle and as a huge roof sign */
  {const lt=new THREE.TextureLoader().load('tablabel-08b28507.webp');lt.colorSpace=THREE.SRGBColorSpace;lt.anisotropy=8;const m=add(new THREE.CylinderGeometry(9.8,9.8,15,36,1,true,-1.3,2.6),new THREE.MeshBasicMaterial({map:lt}));m.position.set(1,37,12)}
  {const S=[],o=new THREE.Object3D();for(const[X,Yy,Z,w,r]of[[-8,41,2,40,0],[-41.6,10,-4,34,-Math.PI/2],[41.6,12,2,34,Math.PI/2]]){o.position.set(X,Yy,Z);o.rotation.set(0,r,0);o.scale.set(w,w/2,1);o.updateMatrix();S.push({m:o.matrix.clone(),r:adB(5),c:BRC[0],sd:.3,as:2})}if(!1)S.length=1;const I=adInst(S.slice(1),brTex(),0);G.add(I)}
  const wp=(a,b,c)=>new V3(a,b,c).applyAxisAngle(new V3(0,1,0),ry).add(G.position).toArray();
  wPuffs([0,1,2].map(j=>wp(-28+j*11,61+j*7,-18)),42,{c:'#ffb03a',c2:'#ff2a08',add:1,s:9,h:20,v:.55,k:1.1,w:3,sp:1});wPuffs([wp(31,26,-16),wp(-8,30,-10),wp(1,72,12)],54,{c:'#7a2a1c',c2:'#2a1614',s:20,h:60,v:.07,k:.42,w:16,sp:3});WU.fac=i;return i}
// ---------- MAGMA ----------
function buildVolcan(){const Q=opt.q>=2?1:.6,rk=wMat({r0:'#1c1113',r1:'#94594c',crack:1.1,pal:['#ff4a10','#ffb02b','#ffd0a0','#fff'],key:'#ff9a6a',keyK:1.2,light:[.25,.5,-.8],b0:'#0a0607',b1:'#241210'});
  wPlane(-3,`float a=fb(p*.012+uT*.02),b=fb(p*.03+a*3.-uT*.03),m=a*.45+b*.3+fb(p*.09+b*2.-uT*.05)*.25,cr=smoothstep(.41,.5,m);float fl=n2(p*.2+a*8.);vec3 hot=mix(vec3(1.,.66,.16),vec3(1.,.16,.02),smoothstep(.2,.52,a));c=mix(hot*(1.05-a*.7)*(.72+.5*fb(p*.16+a*6.+uT*.06)),vec3(.05,.012,.012)+vec3(.55,.06,.01)*smoothstep(.56,.47,m)+fl*.03,cr);`,{uFd:{value:TH.fog[1]*.6}});
  const hf=(x,z,d)=>{const r=Math.hypot(x+20,z-50),w=smooth(110,560,d),rg=1-Math.abs(jf(x*.0052,z*.0052)*2-1),sh=1-Math.abs(jn(x*.021,z*.021)*2-1);const low=-16+17*jf(x*.021+3,z*.021);const hi=rg*rg*rg*260*(.6+.8*jn(x*.0021,z*.0021+7))+sh*sh*34+18*jn(x*.05,z*.05)-12;return lerp(low,hi,w)+smooth(1500,2900,r)*150};
  wTerrain(hf,rk,3200,190);
  /* volcanoes: crater, streams of lava, smoke and ejecta */
  {const vg=(sd)=>{const g=new THREE.CylinderGeometry(.2,1,1,54,16,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.5,a=Math.atan2(p.getZ(i),p.getX(i)),r=lerp(1,.17,Math.pow(y,.62))*(1+(1-y)*.16*Math.sin(a*5+sd)+.05*Math.sin(a*13+y*9));p.setXYZ(i,Math.cos(a)*r,y+(y>.95?.03*Math.sin(a*4+sd)+.02*Math.sin(a*9):0),Math.sin(a)*r)}const k=new Kit(sd);k.add(g,K.VOLC,0);k.add(new THREE.CircleGeometry(.17,30).rotateX(-Math.PI/2).translate(0,.95,0),K.LAVA,0,.9);return k.geo()};const top=[];[[-620,-760,430,420],[760,-520,330,300],[640,640,380,340],[-820,520,300,260]].forEach(([x,z,r,h],i)=>{if(trackDist2D(x,z)[0]<r*.72)return;wPut(vg(i+2),rk,[[x,-10,z,[r,h,r],i]]);top.push([x,h-20,z])});
    if(top.length){wPuffs(top,130*Q|0,{c:'#ff5a1a',c2:'#1a0c10',s:80,h:420,v:.035,k:.55,w:130,sp:30});wPuffs(top,120*Q|0,{c:'#ffd060',c2:'#ff2a08',add:1,s:7,h:170,v:.3,k:1.4,w:120,sp:22})}}
  /* basalt organs */
  for(let v=0;v<2;v++){const k=new Kit(5+v);for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=(i+(j&1)*.5)*3.3,z=j*2.86,d=Math.hypot(x,z);if(d>10.5)continue;const h=(34-d*(v?1.3:2.5))*(.62+k.r()*.5);const g=new THREE.CylinderGeometry(1.86,1.9,h,6).toNonIndexed();g.computeVertexNormals();k.add(g.translate(x,h/2,z),K.ROCK,0)}wPut(k.geo(),rk,wNear(30*Q,12,38,78).map(([x,z,ty])=>[x,-9,z,[rnd(.9,1.5),(ty+rnd(8,38))/30,rnd(.9,1.5)],rnd(0,TAU)]).concat(wFar(40*Q,20,90,900).map(([x,z,,d])=>[x,hf(x,z,d)-6,z,rnd(1.4,3),rnd(0,TAU)])))}
  /* jagged fangs of rock and burning trees */
  {const k=new Kit(9);for(let i=0;i<5;i++){const a=i*1.9,h=(i?.45+k.r()*.35:1)*46,g=new THREE.ConeGeometry(h*.2,h,6,4),p=g.attributes.position;for(let j=0;j<p.count;j++){const y=p.getY(j)/h+.5;p.setX(j,p.getX(j)*(1+.25*Math.sin(y*11+j))+y*y*6*Math.cos(a));p.setZ(j,p.getZ(j)*(1+.25*Math.cos(y*9+j*2))+y*y*6*Math.sin(a))}const f=g.toNonIndexed();f.computeVertexNormals();k.add(f.translate(i?Math.cos(a)*11:0,h/2,i?Math.sin(a)*11:0),K.ROCK,0)}wPut(k.geo(),rk,wNear(26*Q,17,44,96).map(([x,z,ty])=>[x,-9,z,[1,(ty+rnd(18,54))/46,1],rnd(0,TAU)]).concat(wFar(46*Q,30,100,1000).map(([x,z,,d])=>[x,hf(x,z,d)-10,z,rnd(1.3,3.4),rnd(0,TAU)])))}
  /* natural arches over the road, dripping with light */
  {const k=new Kit(12),R=XMAX+8,t=new THREE.TorusGeometry(R,5,8,40,Math.PI*1.24),p=t.attributes.position;t.rotateZ(-Math.PI*.12);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(y,x),r=Math.hypot(x,y),o=Math.max(r-R,-3.4),m=1+.3*Math.sin(a*9)+.2*Math.sin(a*21+z);p.setXYZ(i,Math.cos(a)*(R+o*m),Math.sin(a)*(R+o*m)*1.02,z*m*1.2)}const f=t.toNonIndexed();f.computeVertexNormals();k.add(f,K.ROCK,0);for(let i=0;i<13;i++){const a=(i-6)/6*1.25+Math.PI/2,h=5+k.r()*9;const g=new THREE.ConeGeometry(1.5+k.r(),h,5).toNonIndexed();k.add(g.rotateZ(a-Math.PI/2).translate(Math.cos(a)*(R+5+h*.3),Math.sin(a)*(R+5+h*.3),k.r()*4-2),K.ROCK,0)}wSpanPut(k.geo(),rk,wSpan([.05,.24,.35,.46,.56,.73,.87,.95],3,56))}
  wPuffs([...Array(50)].map(()=>{const i=wi(Math.random()*N|0),o=(Math.random()<.5?-1:1)*rnd(26,90);return[P[i].x+Rb[i].x*o,-2,P[i].z+Rb[i].z*o]}),200*Q|0,{c:'#ff5a18',c2:'#3a1010',s:16,h:54,v:.07,k:.22,w:14,sp:14})}
// ---------- SPECTRAL VOID ----------
function buildVoid(){const Q=opt.q>=2?1:.6,mt=wMat({side:THREE.DoubleSide,pal:['#bfe2ff','#8a9cff','#ffffff','#fff'],fog:.8,light:[-.3,.6,.4]}),bone=wMat({r0:'#2a3450',r1:'#9fb0cc',key:'#dceaff',pal:['#bfe2ff','#8a9cff','#fff','#fff'],fog:.8,light:[-.3,.7,.4]}),fd=wMat({side:THREE.DoubleSide,pal:['#cfe6ff','#a48cff','#ffffff','#fff'],fog:.7,fade:.012,light:[-.3,.6,.4]});
  wPlane(-4,`vec2 q=p*.0032;float a=fb(q+uT*.012),b=fb(q*2.3+a*2.6-uT*.02),r=length(p-vec2(80.,-250.));float s=smoothstep(.35,.78,b);c=mix(vec3(.004,.007,.02),uA*.16+uB*.05,s*s)+uA*pow(max(0.,1.-abs(a-b)*9.),3.)*.13;c+=uB*.35*smoothstep(.985,1.,sin(r*.045-uT*.5))*exp(-r*.0016);`);
  /* ribs of a dead titan curved over the road */
  {const k=new Kit(1),R=XMAX+9;for(const e of[-1,1]){let A=null;for(let i=0;i<=15;i++){const a=-1.05+i/15*2.45,r=R*(1+.08*Math.sin(i*.4)),B=[e*Math.cos(a)*r,Math.sin(a)*r*1.12+4,Math.sin(i*.35)*3];if(A){const w=4.6*(1-Math.pow(i/16,2.2))+.5;const L0=new V3(...A),L1=new V3(...B),d=L0.distanceTo(L1)*1.12,g=new THREE.CylinderGeometry(w*.46,w*.5,d,7,1,true);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),L1.clone().sub(L0).normalize()));const c=L0.add(L1).multiplyScalar(.5);k.add(g.translate(c.x,c.y,c.z),K.ROCK,0)}A=B}}const g=k.geo(),ids=[];for(const i of wSpan([.05,.1,.31,.4,.53,.74,.86,.92],4)){for(const q of[-2,-1,0,1,2]){const j=wi(i+Math.round(q*13/SP));ids.push(j)}}wSpanPut(g,bone,ids)}
  /* ruins that the void is eating */
  for(let v=0;v<4;v++){const k=new Kit(10+v);if(v===0){for(let i=0;i<3;i++){k.tap((i-1)*24-12,0,0,7,58,8,.86,K.SOUL,0);if(i<2)k.arch((i-1)*24,50,0,8.6,4,7,K.SOUL,1,0,12,.75)}k.tap(36,0,0,7,34,8,.9,K.SOUL,0);k.box(-12,66,0,50,5,9,K.SOUL,0)}else if(v===1){k.box(0,0,0,26,86,26,K.SOUL,0);k.box(0,86,0,30,4,30,K.SOUL,1);k.box(-6,90,3,14,24,16,K.SOUL,0);k.cone(-6,114,3,12,34,K.SOUL,1,6);for(const a of[-1,1])k.tap(a*15,0,a*15,8,64,8,.5,K.SOUL,0)}else if(v===2){for(let i=0;i<7;i++){const a=i*TAU/7,h=30+((i*5)%7)*7;k.cyl(Math.cos(a)*17,0,Math.sin(a)*17,2.6,3.2,h,K.SOUL,i%2,9);if(h>40)k.box(Math.cos(a)*17,h,Math.sin(a)*17,8,3,8,K.SOUL,0,-a)}k.rock(0,46,0,6,9,6,K.NEON,0,1,1);k.ring(0,46,0,11,.3,1,1.9);k.ring(0,46,0,14,.2,0,1.2)}else{k.box(0,0,-10,30,52,60,K.SOUL,0);for(const e of[-1,1]){k.box(e*13,0,24,13,84,13,K.SOUL,0);k.cone(e*13,84,24,9,44,K.SOUL,1,8)}k.ring(0,40,31,8,1,0,0)}
    wPut(k.geo(),mt,wNear(11*Q,24,58,125).map(([x,z,ty,,,i])=>[x,-6,z,(ty+rnd(16,60))/(v===1?120:v===3?105:62)*.95,wFace(x,z,i)+rnd(-.3,.3)]).concat(wFar(24*Q,32,110,1200).map(([x,z])=>[x,-6,z,rnd(1.2,3),rnd(0,TAU)])))}
  /* wraiths: hooded, empty, taller than towers */
  {const g=new THREE.LatheGeometry([[13,0],[15,10],[12.5,30],[8.6,52],[8.8,62],[10,68],[8,76],[4.4,80]].map(([x,y])=>new THREE.Vector2(x,y)),18),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),m=1+.13*Math.sin(a*7+y*.05)*(1-y/90);p.setX(i,p.getX(i)*m);p.setZ(i,p.getZ(i)*m)}g.computeVertexNormals();const k=new Kit(3);k.add(g,K.SOUL,0);k.add(new THREE.SphereGeometry(8.6,14,10,-Math.PI*.1-Math.PI/2+.75,TAU-1.5).scale(1,1.3,1.12).translate(0,84,0),K.SOUL,0);for(const e of[-1,1]){k.rock(e*2.6,85,4.8,.95,.6,.6,K.NEON,0,1,1);for(let i=0;i<4;i++)k.bar([e*(8+i*2.2),66-i*7,i*4.4],[e*(10.2+i*2.2),59-i*5,(i+1)*4.4],5.4-i*1.1,K.SOUL,0);for(let j=0;j<4;j++)k.bar([e*(17+j*.8),39,16+j*.6],[e*(17.5+j*1.6),31-j,20+j],.5,K.SOUL,1)}
    const L2=[...wNear(10*Q,20,58,110).map(([x,z,ty,,,i])=>[x,ty-rnd(38,56),z,rnd(.8,1.15),wFace(x,z,i)]),...wFar(12*Q,34,130,900).map(([x,z,ty])=>[x,rnd(-10,ty*.6),z,rnd(1.4,3),rnd(0,TAU)])];const R=wPut(k.geo(),fd,L2);ANIM.push((dt,now)=>{R.forEach((r,i)=>r.position.y=Math.sin(now*.00045+i*1.7)*4)})}
  /* ghost galleons sailing over the void */
  {const k=new Kit(4),hull=new THREE.CylinderGeometry(9,4.4,13,16,3,false,0,TAU),p=hull.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setZ(i,z*3.7);p.setX(i,x*(1-.22*Math.pow(Math.abs(z)/9,3)));if(p.getY(i)>5)p.setY(i,p.getY(i)+Math.pow(Math.abs(z)/9,2)*5)}hull.computeVertexNormals();k.add(hull,K.SOUL,0);k.box(0,8,-27,13,10,13,K.SOUL,0);for(const[z,h]of[[-14,38],[4,46],[21,34]]){k.cyl(0,6,z,.5,.8,h,K.SOUL,1,6);for(let j=0;j<2;j++){const w=24-j*7,g=new THREE.PlaneGeometry(w,h*.36,8,5),q=g.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)/w,t=q.getY(i)/(h*.36);q.setZ(i,Math.cos(u*Math.PI)*Math.cos(t*Math.PI)*5)}g.computeVertexNormals();k.add(g.translate(0,14+h*.2+j*h*.4,z),K.SOUL,0)}}k.bar([0,12,32],[0,22,52],.7,K.SOUL,0);for(let i=0;i<5;i++)k.rock(0,19+i%2,-32+i*2,.7,.9,.7,K.NEON,0,1,1);for(const e of[-1,1])for(let i=0;i<6;i++)k.box(e*8.8,1,-16+i*6.4,.4,1,1,K.NEON,1);
    const g=k.geo(),S=[];for(let i=0;i<4;i++){const I=wOne(g,mt,0,0,0,1.5);I.frustumCulled=false;S.push([I,i])}ANIM.push((dt,now)=>{for(const[I,i]of S){const a=now*.00003*(i%2?1:-1)+i*TAU/4+.5,R0=430+i*70,x=60+Math.cos(a)*R0*1.5,z=-240+Math.sin(a)*R0;I.position.set(x,150+i*26+Math.sin(now*.0004+i)*7,z);const s=i%2?1:-1;I.rotation.set(Math.sin(now*.0005+i)*.05,Math.atan2(-Math.sin(a)*R0*1.5*s,Math.cos(a)*R0*s),Math.sin(now*.0006+i*2)*.06)}})}
  /* dead trees */
  {const mk=sd=>{const k=new Kit(sd),bough=(a,d,l,r,n)=>{const b=[a[0]+d[0]*l,a[1]+d[1]*l,a[2]+d[2]*l];k.limb(a,b,r*.55,r*.36,K.ROCK,0,n>1?7:4);if(n>0)for(let i=0;i<(n>2?3:2);i++){const w=[d[0]+(k.r()-.5)*1.3,d[1]*.8+(k.r()-.2)*.5,d[2]+(k.r()-.5)*1.3],m=Math.hypot(...w);bough(b,w.map(v=>v/m),l*(.62+k.r()*.2),r*.62,n-1)}};bough([0,0,0],[.06,1,.04],34,3.6,4);return k.geo()};for(const s of[2,6])wPut(mk(s),bone,wNear(17*Q,14,42,95).map(([x,z,ty])=>[x,-6,z,[1.1,(ty+rnd(10,40))/84,1.1],rnd(0,TAU)]).concat(wFar(16*Q,20,90,800).map(([x,z])=>[x,-6,z,rnd(1.2,2.4),rnd(0,TAU)])))}
  /* wandering souls and rags of mist */
  const pt=(a,b,y0,y1)=>[...Array(60)].map(()=>{const i=wi(Math.random()*N|0),o=(Math.random()<.5?-1:1)*rnd(a,b);return[P[i].x+Rb[i].x*o,P[i].y+rnd(y0,y1),P[i].z+Rb[i].z*o]});
  wPuffs(pt(24,90,-14,14),260*Q|0,{c:'#e8f6ff',c2:'#8a9cff',add:1,s:1.6,h:34,v:.06,k:1.8,w:16,sp:26});wPuffs(pt(34,120,-40,-6),130*Q|0,{c:'#8fb4e8',c2:'#3a4a80',add:1,s:34,h:26,v:.035,k:.075,w:30,sp:30})}
// ---------- SCARLET NEBULA ----------
function buildScarlet(){const Q=opt.q>=2?1:.6,rk=wMat({r0:'#1c0a0d',r1:'#6a3034',crack:1.6,pal:['#ff3c28','#ff9a2b','#ffc0a8','#fff'],key:'#ffb090',keyK:1.2,light:[-.5,.4,-.7],b0:'#0c0708',b1:'#2c181a'});
  /* a planet blown open, its core still burning */
  {const C=new V3(-1150,470,-1500),k=new Kit(1);k.add(new THREE.SphereGeometry(250,48,32),K.LAVA,0,0);const core=wOne(k.geo(),rk,0,0,0);core.position.copy(C);core.frustumCulled=false;ANIM.push(dt=>{core.rotation.y+=dt*.02});
    const sh=new THREE.IcosahedronGeometry(1,1),p=sh.attributes.position,L2=new Kit(2),v=new V3(),o=new V3();for(let f=0;f<p.count;f+=3){const A=[0,1,2].map(i=>v.fromBufferAttribute(p,f+i).clone().normalize()),c=A[0].clone().add(A[1]).add(A[2]).normalize();const op=Math.max(0,c.dot(o.set(.75,-.1,.65).normalize())),ex=op>.45?1.35+op*1.5+jh(f,2)*.7:1.05+jh(f,1)*.05;if(op>.9)continue;const q=[],R1=330,R0=262;const V=(a,r)=>a.clone().lerp(c,.05).normalize().multiplyScalar(r).addScaledVector(c,(ex-1)*300);const T1=A.map(a=>V(a,R1)),B1=A.map(a=>V(a,R0));const t3=(a,b,d)=>q.push(...a,...b,...d);t3(...T1);t3(B1[0],B1[2],B1[1]);for(let i=0;i<3;i++){const j=(i+1)%3;t3(T1[i],B1[i],B1[j]);t3(T1[i],B1[j],T1[j])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.computeVertexNormals();L2.add(g,K.ROCK,0)}const sm=wOne(L2.geo(),rk);sm.position.copy(C);sm.frustumCulled=false;ANIM.push(dt=>{sm.rotation.y+=dt*.008})
    const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,color:hdr(0xff4a1a,.75),transparent:true,blending:THREE.AdditiveBlending,fog:false,depthWrite:false}));gl.position.copy(C);gl.scale.setScalar(1700);WG.add(gl);
    const db=new Kit(3);db.rock(0,0,0,1,.8,.9,K.ROCK,0,2,1);const D=[];for(let i=0;i<150*Q;i++){const a=Math.random()*TAU,r=rnd(420,1050),s=3+Math.pow(Math.random(),3)*42;const q=new V3(C.x+Math.cos(a)*r,C.y+rnd(-50,50)+Math.cos(a)*150,C.z+Math.sin(a)*r*.6);if(trackNear3D(q,s+60))continue;D.push([q.x,q.y,q.z,s,rnd(0,TAU),rnd(0,TAU)])}wPut(db.geo(),rk,D,1e5)}
  /* blood crystals grown on drifting rocks */
  for(let v=0;v<2;v++){const k=new Kit(5+v);k.rock(0,0,0,9,7,8,K.ROCK,0,v+2,1);for(let i=0;i<11;i++){const a=i*2.4,e=.2+k.r()*1.2,d=new V3(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)),l=8+k.r()*16,g=mergeGeo([ixd(new THREE.CylinderGeometry(1.1,1.5,l*.8,5,1,true).toNonIndexed().translate(0,l*.4,0)),ixd(new THREE.ConeGeometry(1.1,l*.2,5,1,true).toNonIndexed().translate(0,l*.9,0))]);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d)).translate(d.x*6,d.y*5,d.z*6);k.add(g,18,i%3?0:1)}
    const L2=[];for(let j=0,tr=0;j<26*Q&&tr<700;tr++){const i=wi(Math.random()*N|0),sg=Math.random()<.5?-1:1,p=P[i].clone().addScaledVector(Rb[i],sg*rnd(44,130));p.y=P[i].y+rnd(-20,48);const s=rnd(.7,1.9);if(trackNear3D(p,30+24*s)||wEgg(p.x,p.z,18*s)||!wFree(p.x,p.z,20*s))continue;WU.L.push([p.x,p.z,20*s]);L2.push([p.x,p.y,p.z,s,rnd(0,TAU),rnd(-.6,.6)]);j++}wPut(k.geo(),rk,L2)}
  /* graveyard of battleships */
  {const mk=(sd,brk)=>{const k=new Kit(sd),h=(z,l,w,q)=>k.tap(0,-q/2,z,w,q,l,.72,K.METAL,0,0,void 0,.94);h(0,60,22,13);h(44,34,17,10);h(70,24,11,7);h(-40,26,26,15);k.box(0,6,-22,9,11,22,K.BAND,1);k.box(0,17,-26,5,6,10,K.WIN,0);k.cyl(0,23,-28,.2,.5,16,K.STEEL,0,5);for(const e of[-1,1]){k.tap(e*20,-4,-18,20,3,40,.6,K.METAL,0);k.add(new THREE.CylinderGeometry(4.4,5.6,18,12).rotateX(Math.PI/2).translate(e*9,0,-60),K.STEEL,0);k.add(new THREE.CircleGeometry(3.9,14).rotateY(Math.PI).translate(e*9,0,-69.2),brk?K.STEEL:K.NEON,1);for(let i=0;i<3;i++){k.cyl(e*6,6-i*.8,8+i*17,2.6,3,2.4,K.STEEL,0,8);k.bar([e*6,8-i*.8,9+i*17],[e*6.6,9.4-i*.8,20+i*17],.8,K.STEEL,0)}k.bar([e*11.4,0,-30],[e*8.4,-1,58],.3,K.NEON,0)}for(let i=0;i<7;i++){const z=-30+i*13;k.bar([-10,-7,z],[10,-7,z],.9,K.STEEL,0)}if(brk)for(let i=0;i<9;i++)k.rock((k.r()-.5)*16,(k.r()-.5)*10,24+(k.r()-.5)*8,3+k.r()*3,2+k.r()*3,3,i%3?K.ROCK:K.LAVA,0,i,1);return k.geo()};
    const L2=[[],[]];for(let j=0,tr=0;j<11*Q&&tr<500;tr++){const i=wi(Math.random()*N|0),sg=Math.random()<.5?-1:1,p=P[i].clone().addScaledVector(Rb[i],sg*rnd(100,300));p.y=P[i].y+rnd(-30,90);const s=rnd(.8,2);if(trackNear3D(p,44+70*s)||wEgg(p.x,p.z,50*s)||!wFree(p.x,p.z,60*s,.8))continue;WU.L.push([p.x,p.z,50*s]);L2[j%2].push([p.x,p.y,p.z,s,rnd(0,TAU),rnd(-.4,.4)]);j++}wPut(mk(31,0),rk,L2[0]);wPut(mk(37,1),rk,L2[1])}
  /* accelerator rings around the road */
  {const k=new Kit(40),R=XMAX+8;for(let i=0;i<12;i++){const a=(i+.5)*TAU/12;k.add(bxUV(TAU/12*R*.74,5,7,1).rotateZ(a-Math.PI/2).translate(Math.cos(a)*R,Math.sin(a)*R+3,0),K.METAL,0);for(const e of[-1,1])k.add(bxUV(TAU/12*R*.5,.4,.4,1).rotateZ(a-Math.PI/2).translate(Math.cos(a)*(R-2.6),Math.sin(a)*(R-2.6)+3,e*3.4),K.NEON,i%2);if(i%3===0)k.tap(Math.cos(a)*(R+3),Math.sin(a)*(R+3)+3,0,5,13,5,.2,K.METAL,0)}k.add(new THREE.TorusGeometry(R+.4,.5,5,70).translate(0,3,0),K.NEON,0);wSpanPut(k.geo(),rk,wSpan([.04,.22,.4,.52,.62,.78,.88,.95],4))}}
const REGEN=[];
function buildArena(){if(SPH)return buildSphere();const A=TR.ax,B=TR.az;cityEx=(x,z)=>Math.abs(x)<A+130&&Math.abs(z)<B+130;buildCity();
  const ft=ctex(1024,1024,(g,w,hh)=>{g.fillStyle='#0a0c16';g.fillRect(0,0,w,hh);for(let y=0;y<hh;y+=64)for(let x=0;x<w;x+=64){const v=10+Math.random()*8|0;g.fillStyle=`rgb(${v},${v+2},${v+10})`;g.fillRect(x+2,y+2,60,60)}
    g.strokeStyle='#00e5ff';g.shadowColor='#00e5ff';g.shadowBlur=8;g.lineWidth=2;for(let k=0;k<=16;k++){const t=k/16*w;g.globalAlpha=k%4===0?.8:.25;g.beginPath();g.moveTo(t,0);g.lineTo(t,hh);g.stroke();g.beginPath();g.moveTo(0,t);g.lineTo(w,t);g.stroke()}
    g.globalAlpha=1;g.strokeStyle='#ff2bd6';g.shadowColor='#ff2bd6';g.lineWidth=8;g.beginPath();g.arc(w/2,hh/2,90,0,TAU);g.stroke();g.lineWidth=4;g.beginPath();g.arc(w/2,hh/2,250,0,TAU);g.stroke();g.lineWidth=12;g.beginPath();g.arc(w/2,hh/2,500,0,TAU);g.stroke()});
  const floor=new THREE.Mesh(new THREE.CircleGeometry(1,128).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:ft,emissiveMap:ft,emissive:0xffffff,emissiveIntensity:1.1,color:0x9aa6c4,metalness:.85,roughness:.38}));floor.scale.set(A,1,B);floor.receiveShadow=true;WG.add(floor);
  // oval wall + stands
  const wallT=ctex(512,64,(g,w,hh)=>{g.fillStyle='#0b0f1a';g.fillRect(0,0,w,hh);g.fillStyle='#ff2bd6';g.shadowColor='#ff2bd6';g.shadowBlur=8;for(let x=0;x<w;x+=64){g.beginPath();g.moveTo(x+8,hh-14);g.lineTo(x+32,14);g.lineTo(x+56,hh-14);g.lineTo(x+46,hh-14);g.lineTo(x+32,28);g.lineTo(x+18,hh-14);g.fill()}g.fillStyle='#00e5ff';g.fillRect(0,0,w,4);g.fillRect(0,hh-4,w,4)},true);wallT.repeat.set(14,1);
  const wm=emisMat(wallT,0x8090b0,1.5);wm.side=THREE.DoubleSide;const standM=new THREE.MeshStandardMaterial({color:0x141826,metalness:.7,roughness:.4,side:THREE.DoubleSide});
  const band=(rx,rz,y,h,mat)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,h,160,1,true),mat);m.scale.set(rx,1,rz);m.position.y=y;WG.add(m);return m};
  band(A+1.5,B+1.5,3.5,7,wm);band(A+1.7,B+1.7,7.2,.5,new THREE.MeshBasicMaterial({color:hdr(0x00e5ff,2.6),side:THREE.DoubleSide}));
  for(let t=0;t<4;t++){band(A+10+t*8,B+10+t*8,8.5+t*3,3,standM);band(A+6+t*8,B+6+t*8,10.1+t*3,.25,new THREE.MeshBasicMaterial({color:hdr(t%2?0xff2bd6:0x00e5ff,3),side:THREE.DoubleSide}));
    const ring=new THREE.Mesh(new THREE.RingGeometry(1,1+8/(A+6+t*8),160).rotateX(-Math.PI/2),standM);ring.scale.set(A+6+t*8,1,B+6+t*8);ring.position.y=10+t*3;WG.add(ring)}
  {const n=2600,pp=new Float32Array(n*3),cc=new Float32Array(n*3),c=new THREE.Color();for(let i=0;i<n;i++){const a=Math.random()*TAU,row=Math.random()*4|0,o=10+row*8+rnd(-2,2);pp.set([Math.cos(a)*(A+o),11+row*3,Math.sin(a)*(B+o)],i*3);c.set([0x00e5ff,0xff2bd6,0xffffff,0xffd02b][i%4]);cc.set([c.r,c.g,c.b],i*3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pp,3));g.setAttribute('color',new THREE.BufferAttribute(cc,3));const crowd=new THREE.Points(g,new THREE.PointsMaterial({map:puff,size:1.6,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));WG.add(crowd);ANIM.push((dt,now)=>{crowd.material.opacity=.55+.45*Math.abs(Math.sin(now*.003))})}
  for(let k=0;k<6;k++){const a=k/6*TAU+.3,x=Math.cos(a)*(A+45),z=Math.sin(a)*(B+45);const pole=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.8,50,10),standM);pole.position.set(x,25,z);WG.add(pole);const lamp=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,color:hdr(0xdff6ff,3),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));lamp.scale.setScalar(30);lamp.position.set(x,51,z);WG.add(lamp)}
  {const t=ctex(1024,256,(g,w,hh)=>{g.clearRect(0,0,w,hh);g.font='900 130px Orbitron,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ff2bd6';g.shadowColor='#ff2bd6';g.shadowBlur=24;g.fillText('NEON STRIKER',w/2,hh/2+8)});
    const mt=new THREE.MeshBasicMaterial({map:t,color:hdr(0xffffff,2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});for(let k=0;k<4;k++){const b=new THREE.Mesh(new THREE.PlaneGeometry(90,22),mt);const a=k*Math.PI/2;b.position.set(Math.cos(a)*(A+55),42,Math.sin(a)*(B+55));b.lookAt(0,42,0);WG.add(b)}}
  // cover blocks (x,z,w,d,h)
  const C=[[0,0,14,14,10],[0,-36,26,3,4.2],[0,36,26,3,4.2],[-50,0,3,26,4.2],[50,0,3,26,4.2],[78,42,9,9,5],[-78,42,9,9,5],[78,-42,9,9,5],[-78,-42,9,9,5],[100,0,6,16,4.5],[-100,0,6,16,4.5],[28,58,5,5,6],[-28,58,5,5,6],[28,-58,5,5,6],[-28,-58,5,5,6],[60,20,5,5,6],[60,-20,5,5,6],[-60,20,5,5,6],[-60,-20,5,5,6],[62,56,10,4,4.5],[-62,-56,10,4,4.5]];
  const tC=neonFrameTex('#00e5ff'),tM=neonFrameTex('#ff2bd6'),mC=emisMat(tC),mM=emisMat(tM);
  C.forEach(([x,z,w,d,hh],k)=>{covers.push({x,z,w,d,h:hh});const m=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),k===0?mM:k<5?mC:k%2?mM:mC);m.position.set(x,hh/2,z);m.castShadow=m.receiveShadow=true;WG.add(m)});
  {const core=new THREE.Mesh(new THREE.OctahedronGeometry(5,0),new THREE.MeshBasicMaterial({color:hdr(0xff2bd6,2.5),wireframe:true}));core.position.y=17;WG.add(core);ANIM.push(dt=>{core.rotation.y+=dt*.8})}
  // recharge zones
  pitZones=[{x0:-16,x1:16,z0:68,z1:79},{x0:-16,x1:16,z0:-79,z1:-68}];
  pitTex=ctex(128,128,(g,w,hh)=>{g.fillStyle='#000';g.fillRect(0,0,w,hh);g.fillStyle='#fff';g.fillRect(56,30,16,68);g.fillRect(30,56,68,16);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(4,4,w-8,hh-8)},true);pitTex.repeat.set(4,1);
  for(const z of pitZones){const m=new THREE.Mesh(new THREE.PlaneGeometry(z.x1-z.x0,z.z1-z.z0).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:pitTex,color:hdr(0x3cff9a,1.4),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));m.position.set((z.x0+z.x1)/2,.05,(z.z0+z.z1)/2);WG.add(m)}
  // boost pads
  arrowTex=ctex(64,128,(g,w,hh)=>{g.fillStyle='#000';g.fillRect(0,0,w,hh);g.strokeStyle='#fff';g.lineWidth=9;g.lineJoin='round';for(let k=0;k<3;k++){g.beginPath();g.moveTo(8,k*44+6);g.lineTo(w/2,k*44+34);g.lineTo(w-8,k*44+6);g.stroke()}},true);
  const padM=new THREE.MeshBasicMaterial({map:arrowTex,color:hdr(0xffd02b,1.8),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
  for(const p of pads){const m=new THREE.Mesh(new THREE.PlaneGeometry(5.5,10).rotateX(-Math.PI/2),padM);worldAt(p.s,p.lat,.06,m.position);orientAt(p.s,0,m.quaternion);WG.add(m)}
  // item boxes
  const boxT=ctex(128,128,(g,w,hh)=>{g.clearRect(0,0,w,hh);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(6,6,w-12,hh-12);g.font='900 80px Orbitron,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('?',w/2,hh/2+4)});
  const bm1=new THREE.MeshBasicMaterial({map:boxT,color:hdr(0x00e5ff,2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),bm2=bm1.clone();bm2.color=hdr(0xff2bd6,2);
  const core=new THREE.MeshBasicMaterial({color:hdr(0x6a5cff,.9),transparent:true,opacity:.25,blending:THREE.AdditiveBlending,depthWrite:false}),bG=ITG(),cG=ITC();bm1.map=bm2.map=triTex();
  [[0,48],[0,-48],[72,0],[-72,0],[25,22],[-25,22],[25,-22],[-25,-22],[92,30],[-92,-30],[-92,30],[92,-30],[48,-48],[-48,48]].forEach(([x,z],k)=>{const m=new THREE.Group();m.add(new THREE.Mesh(bG,k%2?bm2:bm1),new THREE.Mesh(cG,core));m.position.set(x,1.6,z);WG.add(m);boxes.push({s:ARC+z,lat:-x,m,t:0,ph:Math.random()*6})})}
const SPAWNS=()=>SPH?Array.from({length:8},(_,k)=>{const a=k/8*TAU+TAU/16,x=Math.cos(a)*78,z=Math.sin(a)*78;return{s:ARC+z,lat:-x,dh:Math.atan2(-x,-z)}}):Array.from({length:8},(_,k)=>{const a=k/8*TAU+TAU/16,x=Math.cos(a)*TR.ax*.8,z=Math.sin(a)*TR.az*.8;return{s:ARC+z,lat:-x,dh:Math.atan2(x,-z)}});
function inPit(c){if(ARENA){const x=-c.lat,z=c.s-ARC;return pitZones.some(q=>x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1)}return c.lat>PIT.lat&&c.lat<HW&&ws(c.s-PIT.s0)<PIT.s1-PIT.s0}
function arenaCollideS(c){let x=-c.lat,z=c.s-ARC,hw=0;const r=Math.hypot(x,z),RM=TR.ax-1.5;
  if(r>RM){x*=RM/r;z*=RM/r;const nx=x/RM,nz=z/RM,dx=Math.sin(c.dh),dz=Math.cos(c.dh),d=dx*nx+dz*nz;if(d>0){c.dh=Math.atan2(dx-d*1.15*nx,dz-d*1.15*nz);c.spd*=1-.25*d*d}hw=1}
  for(const b of covers){if(c.h>b.h-.4)continue;const ex=b.w/2+1.5,ez=b.d/2+1.5,dx=x-b.x,dz=z-b.z;if(Math.abs(dx)<ex&&Math.abs(dz)<ez){if(ex-Math.abs(dx)<ez-Math.abs(dz))x=b.x+Math.sign(dx||1)*ex;else z=b.z+Math.sign(dz||1)*ez;hw=2}}
  c.lat=-x;c.s=z+ARC;c.wallT=hw===2?(c.wallT||0)+1/60:0;if(hw===2&&c.bump<=0){c.bump=.35;c.spd*=.8;sparks(c.pos,0x7ff3ff,5);if(c===player){shake=Math.max(shake,.25);sfx('wall',1,0)}}}
function arenaCollide(c){if(SPH)return arenaCollideS(c);let x=-c.lat,z=c.s-ARC,hw=0;{const r=Math.hypot(x/(TR.ax-1.8),z/(TR.az-1.8));if(r>1){x/=r;z/=r;hw=1}}
  for(const b of covers){if(c.h>b.h-.4)continue;const ex=b.w/2+1.5,ez=b.d/2+1.5,dx=x-b.x,dz=z-b.z;if(Math.abs(dx)<ex&&Math.abs(dz)<ez){if(ex-Math.abs(dx)<ez-Math.abs(dz))x=b.x+Math.sign(dx||1)*ex;else z=b.z+Math.sign(dz||1)*ez;hw=2}}
  c.lat=-x;c.s=z+ARC;c.wallT=hw?(c.wallT||0)+1/60:0;if(hw&&c.bump<=0){c.bump=.35;c.spd*=.72;drain(c,1.2/c.st.arm);sparks(c.pos,0x7ff3ff,5);if(c===player){shake=Math.max(shake,.3);sfx('wall',1,0)}}}
function coverHit(s,lat,h=1){const x=-lat,z=s-ARC;if(Math.hypot(x/TR.ax,z/TR.az)>(SPH?1.04:1))return true;for(const b of covers)if(h<b.h&&Math.abs(x-b.x)<b.w/2+.3&&Math.abs(z-b.z)<b.d/2+.3)return true;return false}
function losClear(a,b){const n=12;for(let i=1;i<n;i++){const t=i/n;if(coverHit(lerp(a.s,b.s,t),lerp(a.lat,b.lat,t),1))return false}return true}

// ================= PARTICLES =================
const pools={add:[],nor:[]},pi={add:0,nor:0};
for(const k of['add','nor'])for(let n=0;n<(k==='add'?380:160);n++){const m=new THREE.SpriteMaterial({map:puff,transparent:true,depthWrite:false,blending:k==='add'?THREE.AdditiveBlending:THREE.NormalBlending});const s=new THREE.Sprite(m);s.visible=false;scene.add(s);pools[k].push({s,life:0,max:1,v:new V3(),s0:1,s1:1,a:1,g:0})}
function emit(add,x,y,z,o){const k=add?'add':'nor',pool=pools[k],p=pool[pi[k]];pi[k]=(pi[k]+1)%pool.length;p.s.visible=true;p.s.position.set(x,y,z);p.v.set(o.vx||0,o.vy||0,o.vz||0);p.life=p.max=o.life||1;p.s0=o.s0||1;p.s1=o.s1??p.s0;p.a=o.a??1;p.g=o.g||0;p.s.material.color.set(o.c??0xffffff);if(add)p.s.material.color.multiplyScalar(o.i??3);p.s.material.opacity=p.a;p.s.scale.setScalar(p.s0)}
function updParts(dt){updPx(dt);updVec(dt);try{updVectors(dt,performance.now())}catch(e){}try{hypTick(dt)}catch(e){}hitCA*=Math.exp(-6*dt);for(const k in pools)for(const p of pools[k]){if(p.life<=0)continue;p.life-=dt;if(p.life<=0){p.s.visible=false;continue}const t=1-p.life/p.max;p.v.y+=p.g*dt;p.s.position.addScaledVector(p.v,dt);p.s.scale.setScalar(lerp(p.s0,p.s1,t));p.s.material.opacity=p.a*(1-t)}}
const shockG=new THREE.RingGeometry(.8,1,64),shocks=[],FB=[],DEB=[];const fbGeo=new THREE.IcosahedronGeometry(1,4);
function fbMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uA:{value:0},uS:{value:0},uC:{value:new THREE.Color()}},
  vertexShader:`uniform float uA,uS;varying float vD;varying vec3 vN,vV;float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){vec3 p=normal*2.3+uS;float d=n3(p+uA*3.)*.6+n3(p*2.2-uA*4.)*.4;vD=d;vec4 mv=modelViewMatrix*vec4(position*(.72+d*.62),1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float uA;uniform vec3 uC;varying float vD;varying vec3 vN,vV;void main(){float heat=clamp(1.2-uA*1.55+vD*.75,0.,1.),face=pow(abs(dot(vN,vV)),.8);
   vec3 c=mix(uC*.25,uC*1.3,smoothstep(.12,.55,heat));c=mix(c,vec3(1.,.9,.95)*1.5,smoothstep(.72,1.,heat));float a=(1.-smoothstep(.45,1.,uA))*(.25+.75*heat)*face*.8;gl_FragColor=vec4(c*a,1.);}`})}
for(let i=0;i<8;i++){const m=new THREE.Mesh(fbGeo,fbMat());m.visible=false;m.frustumCulled=false;scene.add(m);FB.push({m,t:9,dur:1,size:1})}
{const dg=new THREE.TetrahedronGeometry(.28,0),dm=new THREE.MeshStandardMaterial({color:0x1a1f2e,metalness:.9,roughness:.3,emissive:0xff2bd6,emissiveIntensity:.6});for(let i=0;i<40;i++){const m=new THREE.Mesh(dg,dm);m.visible=false;scene.add(m);DEB.push({m,v:new V3(),w:new V3(),t:0})}}
let fbi=0,dbi=0;
function warmTex(){try{const seen=new Set(),up=t=>{if(t&&t.isTexture&&!seen.has(t)){seen.add(t);renderer.initTexture(t)}};for(const S of SHIPGEO)if(S&&S.tex)Object.values(S.tex).forEach(up);scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){for(const k in m)up(m[k]);if(m.uniforms)for(const k in m.uniforms)up(m.uniforms[k]&&m.uniforms[k].value)}})}catch(e){}}
function prewarm(){warmTex();const hidC=[];for(const c of cars)if(c.v&&!c.v.g.visible){c.v.g.visible=true;hidC.push(c)}try{const tmp=[],cp=camera.position,fwd=new V3();camera.getWorldDirection(fwd);const at=cp.clone().addScaledVector(fwd,12);
  for(const f of FB){f.m.visible=true;f.m.position.copy(at)}for(const d of DEB){d.m.visible=true;d.m.position.copy(at)}
  const r=mkRocket(true),r2=mkRocket(false),pl=new THREE.Mesh(new THREE.PlaneGeometry(6,6),plasmaM),bm=mkBomb(),sh=new THREE.Mesh(shockG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending})),bl=new THREE.Mesh(laserG,laserM);
  for(const o of[r,r2,pl,bm,sh,bl]){o.position.copy(at);scene.add(o);tmp.push(o)}renderer.compile(scene,camera);for(const c of hidC)c.v.g.visible=false;
  for(const o of tmp)scene.remove(o);for(const f of FB)f.m.visible=false;for(const d of DEB)d.m.visible=false}catch(e){for(const c of hidC)c.v.g.visible=false}}
function updFX(dt){for(const f of FB){if(f.t>f.dur){f.m.visible=false;continue}f.t+=dt;const a=f.t/f.dur;f.m.visible=a<1;f.m.material.uniforms.uA.value=a;f.m.scale.setScalar(f.size*(1+3.4*(1-Math.exp(-a*5))));f.m.rotation.y+=dt*.6}
  for(const d of DEB){if(d.t<=0)continue;d.t-=dt;d.v.y-=22*dt;d.m.position.addScaledVector(d.v,dt);d.m.rotation.x+=d.w.x*dt;d.m.rotation.y+=d.w.y*dt;if(d.t<=0)d.m.visible=false}}
function boom(pos,size=1,col=0xff2bd6){const{x,y,z}=pos;wireBurst(pos,col,size);shards(pos,col,Math.round(14*size),16*size);neonHit(pos,col,size*1.1);
  {const f=FB[fbi];fbi=(fbi+1)%FB.length;f.t=0;f.dur=.7+size*.12;f.size=size*.6;f.m.position.copy(pos);f.m.material.uniforms.uS.value=Math.random()*50;f.m.material.uniforms.uC.value.set(col);f.m.visible=true}
  emit(true,x,y,z,{life:.12,s0:4*size,s1:7*size,c:0xffffff,i:1.6});
  for(let n=0;n<22;n++)emit(true,x,y,z,{vx:rnd(-26,26),vy:rnd(-2,18),vz:rnd(-26,26),life:rnd(.4,.8),s0:.45,s1:.05,c:n%2?0xffe0ff:col,g:-28,i:6});
  for(let n=0;n<8;n++){const d=DEB[dbi];dbi=(dbi+1)%DEB.length;d.m.position.copy(pos);d.v.set(rnd(-14,14),rnd(4,16),rnd(-14,14));d.w.set(rnd(-12,12),rnd(-12,12),0);d.t=rnd(.8,1.4);d.m.visible=true}
  for(let n=0;n<2;n++)emit(false,x,y,z,{vx:rnd(-3,3),vy:rnd(1,4),vz:rnd(-3,3),life:1.4,s0:3*size,s1:9*size,c:0x140c26,a:.4});
  const r=new THREE.Mesh(shockG,new THREE.MeshBasicMaterial({color:hdr(col,1.8),transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));r.position.copy(pos);r.lookAt(camera.position);scene.add(r);shocks.push({m:r,t:0,s:size});
  boomL.position.set(x,y+2,z);boomL.intensity=4000*size;
  if(player){const d=pos.distanceTo(player.pos);sfx('boom',clamp(1-d/200,0,1)*Math.min(size,1.3),panOf(pos));if(d<26){shake=Math.max(shake,1-d/26);vib(60)}}}
const pxTex=ctex(16,16,g=>{g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,0,16,16);g.fillStyle='#fff';g.fillRect(3,3,10,10)}),pxPool=[];let pxi=0;
for(let n=0;n<240;n++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pxTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.visible=false;scene.add(s);pxPool.push({s,life:0,max:1,v:new V3(),s0:.3})}
function emitPx(x,y,z,o){const p=pxPool[pxi];pxi=(pxi+1)%pxPool.length;p.s.visible=true;p.s.position.set(x,y,z);p.v.set(o.vx||0,o.vy||0,o.vz||0);p.life=p.max=o.life||.5;p.s0=o.s0||.3;p.s.scale.setScalar(p.s0);p.s.material.color.set(o.c??0xffffff).multiplyScalar(o.i??4);p.s.material.rotation=0}
const ringG=new THREE.RingGeometry(.86,1,6),HXR=[];for(let n=0;n<10;n++){const m=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;scene.add(m);HXR.push({m,t:1,d:.4,s:4})}let rgi=0;
function neonHit(pos,col=0xff2bd6,k=1){const{x,y,z}=pos;for(const[c2,sz,del]of[[col,5.5*k,0],[col===0x00e5ff?0xff2bd6:0x00e5ff,3.6*k,.06]]){const r=HXR[rgi];rgi=(rgi+1)%HXR.length;r.m.visible=true;r.m.position.set(x,y+.6,z);r.t=-del;r.d=.38;r.s=sz;r.m.material.color.set(c2).multiplyScalar(3);r.m.rotation.z=Math.random()}
  emit(true,x,y+.5,z,{life:.1,s0:3*k,s1:5*k,c:0xffffff,i:2});const n=Math.round(26*k)+4;for(let i=0;i<n;i++){const a=Math.random()*TAU,e=rnd(-.6,1),sp=rnd(6,22)*Math.sqrt(k);emitPx(x,y+.6,z,{vx:Math.cos(a)*sp,vy:e*sp*.7,vz:Math.sin(a)*sp,life:rnd(.25,.6),s0:rnd(.18,.42)*(.6+k*.5),c:[col,0xffffff,col===0x00e5ff?0xff2bd6:0x00e5ff][i%3]})}}
function updPx(dt){for(const p of pxPool){if(p.life<=0)continue;p.life-=dt;if(p.life<=0){p.s.visible=false;continue}const t=1-p.life/p.max;p.v.multiplyScalar(Math.exp(-3*dt));p.s.position.addScaledVector(p.v,dt);p.s.scale.setScalar(p.s0*(t<.7?1:1-(t-.7)/.3));p.s.material.opacity=(t>.5&&((p.life*30|0)%2))?.35:1}
  for(const r of HXR){if(!r.m.visible)continue;r.t+=dt;if(r.t<0){r.m.scale.setScalar(.01);continue}const u=r.t/r.d;if(u>=1){r.m.visible=false;continue}r.m.quaternion.copy(camera.quaternion);r.m.scale.setScalar(.3+r.s*(1-Math.pow(1-u,3)));r.m.material.opacity=1-u}}
let hitCA=0;function glitch(){const g=$('glitch');if(!g)return;g.classList.remove('on');void g.offsetWidth;g.classList.add('on');hitCA=2.4}
const holoMat=col=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uC:{value:new THREE.Color(col)},uA:{value:1},uT:SHT,uX:{value:1}},
  vertexShader:'uniform float uA,uT,uX;varying vec3 vN,vV;varying float vY;void main(){vec3 p=position;float b=step(.8,fract(p.y*2.5+uT*7.));p.x+=(sin(p.y*38.+uT*70.)*.05+b*.14*sin(uT*95.))*uA;p*=uX;vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vY=position.y*1.3+position.z*.4;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 uC;uniform float uA,uT;varying vec3 vN,vV;varying float vY;void main(){float fr=pow(1.-abs(dot(vN,vV)),1.6);float sl=step(.55,fract(vY*7.-uT*9.));float ln=1.-smoothstep(0.,.08,abs(fract(vY*2.)-.5));vec3 c=uC*(fr*2.2+sl*.45+ln*1.2+.12);gl_FragColor=vec4(c*uA*(.75+.25*sin(uT*70.)),1.);}'});
function holoOf(c){const b=c.v.body;if(!b.userData.geo)return null;if(!b.userData.holo){const h=new THREE.Mesh(b.userData.geo,holoMat(c.col?c.col[0]:'#00e5ff'));h.visible=false;h.frustumCulled=false;b.add(h);b.userData.holo=h}return b.userData.holo}
const SHARDS=[];{const m=()=>new THREE.LineBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});for(let n=0;n<90;n++){const g=new THREE.BufferGeometry(),a=[];for(let k=0;k<3;k++){const r=rnd(.35,1.1),t=k/3*TAU+rnd(-.4,.4);a.push(Math.cos(t)*r,Math.sin(t)*r,rnd(-.2,.2))}g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));const l=new THREE.LineLoop(g,m());l.visible=false;scene.add(l);SHARDS.push({l,v:new V3(),w:new V3(),t:0,d:1})}}let shi=0;
const WIRE=[];{const g=new THREE.IcosahedronGeometry(1,1);for(let n=0;n<6;n++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.visible=false;scene.add(m);WIRE.push({m,t:1,d:.6,s:4})}}let wri=0;
const GHOSTS=[];
function shards(pos,col,n=24,sp=18){for(let i=0;i<n;i++){const o=SHARDS[shi];shi=(shi+1)%SHARDS.length;o.l.visible=true;o.l.position.copy(pos);o.l.position.y+=.6;const a=Math.random()*TAU,e=rnd(-.3,1);o.v.set(Math.cos(a)*sp*rnd(.4,1),e*sp*.8,Math.sin(a)*sp*rnd(.4,1));o.w.set(rnd(-9,9),rnd(-9,9),rnd(-9,9));o.t=0;o.d=rnd(.7,1.3);o.l.material.color.set(i%3?col:0xffffff).multiplyScalar(3);o.l.scale.setScalar(rnd(.6,1.4))}}
function wireBurst(pos,col,size=1){const w=WIRE[wri];wri=(wri+1)%WIRE.length;w.m.visible=true;w.m.position.copy(pos);w.m.position.y+=.6;w.t=0;w.d=.55;w.s=6*size;w.m.material.color.set(col).multiplyScalar(3)}
function vectorize(c,dur=.9){const h=holoOf(c);if(!h)return;c.holoT=dur;c.holoD=dur}

// ---- Tron-style derez / rez of a ship (triangles fly apart along glowing edges, then reassemble)
const DZ=[];
function dzGeo(c){const b=c.v&&c.v.body;if(!b)return null;const lod=b.userData.lod;let src=lod&&lod.levels.length>1?lod.levels[lod.levels.length-1].object.geometry:(b.userData.geo||b.userData.hull&&b.userData.hull.geometry);if(!src)return null;if(src.userData.dz)return src.userData.dz;
  const g=src.index?src.toNonIndexed():src.clone(),P=g.attributes.position,n=P.count,C=new Float32Array(n*3),Rr=new Float32Array(n*4),B=new Float32Array(n*3);
  g.computeBoundingBox();const bx=g.boundingBox,cs=Math.max(bx.max.x-bx.min.x,bx.max.z-bx.min.z)/7,CL=new Map();
  // triangles are grouped into voxel chunks that break away together (Tron derez look)
  for(let i=0;i<n;i+=3){const tx=(P.getX(i)+P.getX(i+1)+P.getX(i+2))/3,ty=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3,tz=(P.getZ(i)+P.getZ(i+1)+P.getZ(i+2))/3,ix=Math.floor(tx/cs),iy=Math.floor(ty/cs),iz=Math.floor(tz/cs),key=ix+'_'+iy+'_'+iz;
    let q=CL.get(key);if(!q){q=[(ix+.5)*cs,(iy+.5)*cs,(iz+.5)*cs,rnd(-1,1),rnd(-.2,1),rnd(-1,1),Math.random()];CL.set(key,q)}
    for(let k=0;k<3;k++){C.set([q[0],q[1],q[2]],(i+k)*3);Rr.set([q[3],q[4],q[5],q[6]],(i+k)*4);B.set(k===0?[1,0,0]:k===1?[0,1,0]:[0,0,1],(i+k)*3)}}
  const out=new THREE.BufferGeometry();out.setAttribute('position',P);out.setAttribute('aC',new THREE.BufferAttribute(C,3));out.setAttribute('aR',new THREE.BufferAttribute(Rr,4));out.setAttribute('aB',new THREE.BufferAttribute(B,3));out.computeBoundingBox();src.userData.dz=out;return out}
function dzMat(col,rez,bb){return new THREE.ShaderMaterial({uniforms:{uT:{value:rez?1:0},uC:{value:hdr(col,2.6)},uRez:{value:rez?1:0},uY0:{value:bb.min.y},uY1:{value:bb.max.y},uS:{value:Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'uniform float uT,uRez,uY0,uY1,uS;attribute vec3 aC,aB;attribute vec4 aR;varying vec3 vB;varying float vP;void main(){vB=aB;float h=clamp((aC.y-uY0)/max(uY1-uY0,.01),0.,1.);float ord=mix(h,1.-h,uRez)*.6+aR.w*.4;float p=clamp((uT-ord*.55)/.45,0.,1.);p=p*p*(3.-2.*p);vP=p;vec3 dir=normalize(aR.xyz+vec3(0.,.6,0.));vec3 q=aC+(position-aC)*(1.-p*.55)+dir*p*uS*1.3+vec3(0.,p*p*uS*.3,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}',
  fragmentShader:'uniform vec3 uC;uniform float uRez;varying vec3 vB;varying float vP;void main(){float e=min(min(vB.x,vB.y),vB.z);float ln=1.-smoothstep(0.,.07,e);float a=1.-vP;vec3 c=uC*(ln*1.8+.07)*a+vec3(1.)*ln*a*.35*(1.-a);if(ln*a<.01&&a<.05)discard;gl_FragColor=vec4(c,1.);}'})}
function derez(c,col){const g=dzGeo(c);if(!g)return false;const b=c.v.body;b.updateWorldMatrix(true,false);const m=new THREE.Mesh(g,dzMat(col,0,g.boundingBox));m.matrixAutoUpdate=false;m.matrix.copy(b.matrixWorld);m.frustumCulled=false;m.renderOrder=5;scene.add(m);DZ.push({m,t:0,d:1.35,rez:0});return true}
function rezIn(c){const g=dzGeo(c);if(!g)return;const col=c.col?new THREE.Color(c.col[0]).getHex():0x00e5ff,m=new THREE.Mesh(g,dzMat(col,1,g.boundingBox));m.frustumCulled=false;m.renderOrder=5;c.v.body.add(m);DZ.push({m,t:0,d:1.05,rez:1,c});c.rezT=1.05;c.rezD=1.05}
function updDZ(dt){for(let i=DZ.length-1;i>=0;i--){const z=DZ[i];z.t+=dt;const u=Math.min(1,z.t/z.d);z.m.material.uniforms.uT.value=z.rez?1-u:u;if(u>=1){z.m.parent&&z.m.parent.remove(z.m);z.m.material.dispose();DZ.splice(i,1);if(z.c&&z.c.v)vectorize(z.c,.5)}}}
function shatter(c,col){const h=holoOf(c);if(!derez(c,col)&&h){const g=new THREE.Mesh(h.geometry,holoMat(col));g.position.copy(c.v.g.position);g.quaternion.copy(c.v.g.quaternion);g.frustumCulled=false;scene.add(g);GHOSTS.push({m:g,t:0,d:.7})}shards(c.pos,col,34,22);wireBurst(c.pos,col,1.3);neonHit(c.pos,col,1.4)}
function updVec(dt){updDZ(dt);for(const o of SHARDS){if(!o.l.visible)continue;o.t+=dt;if(o.t>=o.d){o.l.visible=false;continue}o.v.y-=12*dt;o.v.multiplyScalar(Math.exp(-1.2*dt));o.l.position.addScaledVector(o.v,dt);o.l.rotation.x+=o.w.x*dt;o.l.rotation.y+=o.w.y*dt;o.l.rotation.z+=o.w.z*dt;o.l.material.opacity=(1-o.t/o.d)*((o.t*24|0)%4?1:.3)}
  for(const w of WIRE){if(!w.m.visible)continue;w.t+=dt;const u=w.t/w.d;if(u>=1){w.m.visible=false;continue}w.m.scale.setScalar(.5+w.s*(1-Math.pow(1-u,3)));w.m.rotation.y+=dt*2;w.m.material.opacity=1-u}
  for(let i=GHOSTS.length-1;i>=0;i--){const g=GHOSTS[i];g.t+=dt;const u=g.t/g.d;if(u>=1){scene.remove(g.m);g.m.material.dispose();GHOSTS.splice(i,1);continue}g.m.material.uniforms.uA.value=1.4*(1-u);g.m.material.uniforms.uX.value=1+u*.8}}
let slowMo=0;
function sparks(pos,c=0x9ff6ff,n=6){for(let k=0;k<n;k++)emit(true,pos.x,pos.y,pos.z,{vx:rnd(-8,8),vy:rnd(0,7),vz:rnd(-8,8),life:.35,s0:.5,s1:.08,c,g:-20,i:5})}

// ================= SHIPS =================
const paintCache={};
function paintMat(base,acc){const key=base+acc;if(paintCache[key])return paintCache[key];
  const t=ctex(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(0,0,0,.25)');gr.addColorStop(.5,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.fillStyle='#0b0e16';g.fillRect(w*.44,0,w*.12,h);g.fillStyle=acc;g.fillRect(w*.465,0,w*.02,h);g.fillRect(w*.515,0,w*.02,h);
    g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;for(let y=40;y<h;y+=90){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+20);g.stroke()}for(let x=60;x<w;x+=110){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}});
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.32,.18);t.offset.set(.5,.5);
  return paintCache[key]=new THREE.MeshPhysicalMaterial({map:t,metalness:.75,roughness:.22,clearcoat:1,clearcoatRoughness:.06})}
const SM={};function shipMats(){if(SM.dark)return SM;SM.dark=new THREE.MeshStandardMaterial({color:0x12151f,metalness:.9,roughness:.3});SM.glass=new THREE.MeshPhysicalMaterial({color:0x050a14,metalness:.9,roughness:.04,clearcoat:1,emissive:0x0a3a55,emissiveIntensity:.35});SM.chrome=new THREE.MeshStandardMaterial({color:0xc8d2e6,metalness:1,roughness:.12});return SM}
// exhaust plume: one quad that always faces the camera while staying aligned with the nozzle axis
const flameGeo=(()=>{const g=new THREE.CylinderGeometry(1,1,1,20,16,true);g.rotateX(Math.PI/2);g.translate(0,0,-.5);g.boundingSphere=new THREE.Sphere(new V3(0,0,-2),6);return g})();
const HFX=[{id:'dust',n:'Poussière d’étoiles',p:0},{id:'trail',n:'Traînée néon',p:400},{id:'comet',n:'Étoiles filantes',p:600},{id:'glitch',n:'Lignes glitch',p:750},{id:'holo',n:'Vector holographique',p:950},{id:'rings',n:'Ondes de choc',p:800},{id:'arc',n:'Arcs électriques',p:900},{id:'scan',n:'Scanner laser',p:1000}];
const HF={st:[],gh:[],gi:0,si:0,gt:0,geo:{}},_hf=new V3(),_hu=new V3(),_hr=new V3();
function curHfx(){return(state==='bout'&&TRY&&TRY.hfx)||store.hfx||'dust'}
function hfInit(){if(HF.st.length)return;const g=new THREE.BoxGeometry(.05,.05,4);for(let n=0;n<42;n++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.visible=false;scene.add(m);HF.st.push({m,t:0,d:.5,v:new V3()})}
  for(let n=0;n<9;n++){const m=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.matrixAutoUpdate=false;m.visible=false;m.frustumCulled=false;scene.add(m);HF.gh.push({m,t:0,d:.45,v:new V3()})}}
function hfxRun(c,dt){const id=curHfx(),p=c.pos;if(!p||!c.q)return;hfInit();_hf.set(0,0,1).applyQuaternion(c.q);_hu.set(0,1,0).applyQuaternion(c.q);_hr.set(1,0,0).applyQuaternion(c.q);const f=_hf,u=_hu,r=_hr,acc=new THREE.Color((c.col&&c.col[0])||'#00e5ff').getHex();
  const at=(x,y,z)=>[p.x+r.x*x+u.x*y+f.x*z,p.y+r.y*x+u.y*y+f.y*z,p.z+r.z*x+u.z*y+f.z*z];
  if(id==='dust'||(id==='holo'&&!(SHIPGEO[c.model]))){for(let n=0;n<6;n++){const[x,y,z]=at(rnd(-1.7,1.7),rnd(.05,1.5),rnd(-2.6,1.6)),sp=rnd(6,18);emit(true,x,y,z,{vx:-f.x*sp+rnd(-.8,.8),vy:rnd(-.3,.9),vz:-f.z*sp+rnd(-.8,.8),life:rnd(.35,.75),s0:rnd(.07,.16),s1:0,c:[0xffffff,0x9ff6ff,0xffb8f4,0xfff3b0][n%4],i:6})}if(id==='dust')return}
  if(id==='trail'){hfRib(c,at,f,u,acc,dt);return}
  if(id==='comet'){for(let n=0;n<3;n++){const o=HF.st[HF.si];HF.si=(HF.si+1)%HF.st.length;const[x,y,z]=at(rnd(-8,8),rnd(-.4,4.5),rnd(6,38));o.m.position.set(x,y,z);o.m.quaternion.copy(c.q);o.v.copy(f).multiplyScalar(-rnd(55,90));o.t=0;o.d=rnd(.35,.6);o.m.material.color.setHSL(Math.random(),1,.62).multiplyScalar(3.5);o.m.scale.set(1,1,rnd(.6,1.5));o.m.visible=true}return}
  if(id==='glitch'){hitCA=Math.max(hitCA,.7);hfPools();HF.lt-=dt;if(HF.lt>0)return;HF.lt=.035;const band=rnd(.1,1.5),n=2+(Math.random()*3|0),cols=[0x00f0ff,0xff2bd6,0xffffff,0x6b7dff];for(let k=0;k<n;k++){const o=HF.ln[HF.li];HF.li=(HF.li+1)%HF.ln.length;const[x,y,z]=at(rnd(-.6,.6),band+k*rnd(.03,.07),rnd(-2.6,.6));o.m.position.set(x,y,z);o.m.quaternion.copy(c.q);o.m.scale.set(rnd(.9,3.6),rnd(.012,.03),1);o.m.material.color.setHex(cols[(Math.random()*4)|0]).multiplyScalar(2.2);o.r.copy(r);o.v.copy(f).multiplyScalar(state==='bout'?-9:-2);o.t=0;o.d=rnd(.07,.17);o.m.visible=true}return}
  if(id==='rings'){hfPools();HF.rt-=dt;if(HF.rt>0)return;HF.rt=.11;const o=HF.rg[HF.ri];HF.ri=(HF.ri+1)%HF.rg.length;const[x,y,z]=at(0,.45,-2.4);o.m.position.set(x,y,z);o.m.quaternion.copy(c.q);o.m.scale.setScalar(.35);o.m.material.color.setHex(HF.ri%2?0x00f0ff:0xff2bd6).multiplyScalar(2);o.v.copy(f).multiplyScalar(state==='bout'?-14:-4);o.t=0;o.d=.45;o.m.visible=true;return}
  if(id==='arc'){hfPools();HF.at-=dt;if(HF.at>0)return;HF.at=.05;const o=HF.ac[HF.ai];HF.ai=(HF.ai+1)%HF.ac.length;const P=o.m.geometry.attributes.position.array,a0=at(rnd(-1.4,1.4),rnd(.2,1),rnd(-2,1.6)),a1=at(rnd(-1.6,1.6),rnd(.1,1.4),rnd(-2.4,1.8));for(let i=0;i<10;i++){const t=i/9,j=i&&i<9?.18:0;P[i*3]=a0[0]+(a1[0]-a0[0])*t+rnd(-j,j);P[i*3+1]=a0[1]+(a1[1]-a0[1])*t+rnd(-j,j);P[i*3+2]=a0[2]+(a1[2]-a0[2])*t+rnd(-j,j)}o.m.geometry.attributes.position.needsUpdate=true;o.m.material.color.setHex(Math.random()<.5?0x9ff6ff:0xd49bff).multiplyScalar(2.5);o.v.copy(f).multiplyScalar(state==='bout'?-10:-1);o.m.position.set(0,0,0);o.t=0;o.d=rnd(.06,.12);o.m.visible=true;return}
  if(id==='scan'){hfPools();HF.ct-=dt;if(HF.ct>0)return;HF.ct=.16;const o=HF.sc[HF.ci];HF.ci=(HF.ci+1)%HF.sc.length;o.c=c;o.t=0;o.d=.42;o.m.material.color.setHex(HF.ci%2?0x2bffb0:0x00e5ff).multiplyScalar(2);o.m.visible=true;return}
  if(id==='holo'){HF.gt-=dt;if(HF.gt>0)return;HF.gt=.085;const m=c.model;let g=HF.geo[m];if(!g){const a=shipEdges(m);if(!a)return;g=HF.geo[m]=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3))}const o=HF.gh[HF.gi];HF.gi=(HF.gi+1)%HF.gh.length;o.m.geometry=g;c.v.body.updateMatrixWorld(true);o.m.matrix.copy(c.v.body.matrixWorld);o.v.copy(f).multiplyScalar(state==='bout'?-22:-6);o.t=0;o.d=.38;o.m.material.color.set(HF.gi%3?0x00e5ff:0xff2bd6).multiplyScalar(1.6);o.m.visible=true}}
function hfPools(){if(HF.ln)return;HF.lt=HF.rt=HF.at=HF.ct=0;HF.li=HF.ri=HF.ai=HF.ci=0;const am=()=>new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const pg=new THREE.PlaneGeometry(1,1);HF.ln=[];for(let n=0;n<48;n++){const m=new THREE.Mesh(pg,am());m.visible=false;m.frustumCulled=false;scene.add(m);HF.ln.push({m,t:0,d:.1,v:new V3(),r:new V3(),jx:0})}
  const tg=new THREE.TorusGeometry(1,.022,6,48);HF.rg=[];for(let n=0;n<8;n++){const m=new THREE.Mesh(tg,am());m.visible=false;m.frustumCulled=false;scene.add(m);HF.rg.push({m,t:0,d:.4,v:new V3()})}
  HF.ac=[];for(let n=0;n<10;n++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(30),3));const m=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.visible=false;m.frustumCulled=false;scene.add(m);HF.ac.push({m,t:0,d:.1,v:new V3()})}
  const sg=new THREE.TorusGeometry(1,.018,6,64);HF.sc=[];for(let n=0;n<4;n++){const m=new THREE.Mesh(sg,am());m.visible=false;m.frustumCulled=false;scene.add(m);HF.sc.push({m,t:0,d:.4,c:null})}}
const RIBN=28;
function hfRib(c,at,f,u,acc,dt){if(!HF.rb){HF.rb=[-1,1].map(sx=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(RIBN*2*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(RIBN*2*3),3));const ix=[];for(let i=0;i<RIBN-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;scene.add(m);return{sx,m,pts:[],up:[]}})}
  const drift=state==='bout'?30:0,col=new THREE.Color(acc),wc=new THREE.Color(0xffffff);HF.ribT=.15;
  for(const R of HF.rb){R.m.visible=true;const[x,y,z]=at(R.sx*1.15,.38,-1.5);for(const q of R.pts)q.addScaledVector(f,-drift*dt);R.pts.unshift(new V3(x,y,z));R.up.unshift(u.clone());if(R.pts.length>RIBN){R.pts.length=RIBN;R.up.length=RIBN}
    const P=R.m.geometry.attributes.position.array,C=R.m.geometry.attributes.color.array,n=R.pts.length;for(let i=0;i<RIBN;i++){const q=R.pts[Math.min(i,n-1)],uu=R.up[Math.min(i,n-1)],t=i/(RIBN-1),w=.11*(1-t)+.015,k=Math.pow(1-t,1.6)*(i<n?1:0),cc=t<.12?wc.clone().lerp(col,t/.12):col;for(const sg of[0,1]){const o=(i*2+sg)*3,sgn=sg?1:-1;P[o]=q.x+uu.x*w*sgn;P[o+1]=q.y+uu.y*w*sgn;P[o+2]=q.z+uu.z*w*sgn;C[o]=cc.r*k*1.5;C[o+1]=cc.g*k*1.5;C[o+2]=cc.b*k*1.5}}
    R.m.geometry.attributes.position.needsUpdate=true;R.m.geometry.attributes.color.needsUpdate=true}}
function hfxUpdate(dt){if(HF.ln){for(const o of HF.ln){if(!o.m.visible)continue;o.t+=dt;if(o.t>=o.d){o.m.visible=false;continue}const j=(Math.random()-.5)*.25;o.m.position.addScaledVector(o.v,dt).addScaledVector(o.r,j);o.m.material.opacity=(1-o.t/o.d)*(.6+.4*Math.random())}
    for(const o of HF.rg){if(!o.m.visible)continue;o.t+=dt;if(o.t>=o.d){o.m.visible=false;continue}const k=o.t/o.d;o.m.position.addScaledVector(o.v,dt);o.m.scale.setScalar(.35+k*2.4);o.m.material.opacity=(1-k)*.9}
    for(const o of HF.ac){if(!o.m.visible)continue;o.t+=dt;if(o.t>=o.d){o.m.visible=false;continue}o.m.position.addScaledVector(o.v,dt);o.m.material.opacity=1-o.t/o.d}
    for(const o of HF.sc){if(!o.m.visible||!o.c||!o.c.pos)continue;o.t+=dt;if(o.t>=o.d){o.m.visible=false;continue}const k=o.t/o.d,c=o.c;_hf.set(0,0,1).applyQuaternion(c.q);_hu.set(0,1,0).applyQuaternion(c.q);const z=2.6-k*5.4;o.m.position.copy(c.pos).addScaledVector(_hf,z).addScaledVector(_hu,.5);o.m.quaternion.copy(c.q);const w=1.9*Math.sin(Math.PI*Math.min(1,.15+k*.85))+.3;o.m.scale.set(w,.75*w,1);o.m.material.opacity=Math.sin(Math.PI*k)*.9}}if(HF.rb){HF.ribT-=dt;if(HF.ribT<=0)for(const R of HF.rb){R.m.visible=false;R.pts.length=0;R.up.length=0}}for(const o of HF.st){if(!o.m.visible)continue;o.t+=dt;if(o.t>=o.d){o.m.visible=false;continue}o.m.position.addScaledVector(o.v,dt);o.m.material.opacity=1-o.t/o.d}
  for(const o of HF.gh){if(!o.m.visible)continue;o.t+=dt;if(o.t>=o.d){o.m.visible=false;continue}const e=o.m.matrix.elements;e[12]+=o.v.x*dt;e[13]+=o.v.y*dt;e[14]+=o.v.z*dt;o.m.material.opacity=.55*(1-o.t/o.d)}}
const FSTY=[{id:'plasma',n:'Plasma',p:0},{id:'ion',n:'Rayon ionique',p:350},{id:'inferno',n:'Inferno',p:450},{id:'comet',n:'Comète',p:550},{id:'after',n:'Postcombustion',p:700}];
function flameMat(col,inner,sty){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:{value:0},uC:{value:new THREE.Color(col)},uB:{value:0},uI:{value:inner?1:0},uS:{value:sty||0},uLen:{value:1},uW:{value:.4}},
  vertexShader:`uniform float uLen,uW,uS,uT,uI;varying float vT,vA,vF;varying vec3 vP;
  void main(){float t=clamp(-position.z,0.,1.);int S=int(uS+.5);float a=atan(position.y,position.x);
    float prof=S==1?pow(1.-t,1.8)*(1.+.25*smoothstep(.0,.08,t)):S==2?(1.+.35*sin(t*3.14)*(1.-t))*pow(1.-t,.6):S==3?pow(1.-t,1.25):S==4?(1.-t*.75)*(1.-.18*abs(sin(t*18.-uT*40.))):(1.+.3*smoothstep(0.,.15,t))*pow(1.-t,.9);
    float wob=1.+.08*sin(a*5.+uT*37.+t*9.)*t+.06*sin(uT*53.+t*20.);
    float r=uW*prof*wob*(uI>.5?.45:1.);vec3 p=vec3(position.xy*r,-t*uLen*(uI>.5?.75:1.));
    vec4 mv=modelViewMatrix*vec4(p,1.);vec3 n=normalize(mat3(modelViewMatrix)*vec3(position.xy,0.));vF=abs(dot(n,normalize(-mv.xyz)));vT=t;vA=a;vP=p;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float uT,uB,uI,uS;uniform vec3 uC;varying float vT,vA,vF;varying vec3 vP;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){int S=int(uS+.5);float t=vT;
    float tur=n(vec2(vA*2.,t*7.-uT*18.))*.6+n(vec2(vA*5.,t*15.-uT*35.))*.4;
    float body=pow(vF,1.4)*(1.-smoothstep(.55,1.,t))*(.65+.7*tur);
    if(S==1){body=pow(vF,2.2)*(1.-t)*(.85+.3*step(.5,fract(t*10.-uT*12.)));}
    if(S==4){body*=.8+.9*pow(abs(sin(t*18.-uT*40.)),6.);}
    if(S==3){body*=1.+.8*step(.92,h(floor(vec2(vA*6.,t*30.-uT*25.))));}
    float fade=smoothstep(0.,.06,t)*.6+.4;
    vec3 hot=uI>.5?vec3(1.):mix(vec3(1.),uC,smoothstep(.0,.35,t));
    if(S==2)hot=uI>.5?vec3(1.,.95,.7):mix(vec3(1.,.9,.5),mix(uC,vec3(1.,.25,.05),.5),smoothstep(.05,.6,t));
    vec3 col=hot*body*fade*(uI>.5?1.6:1.15)*(1.+uB*.6);
    gl_FragColor=vec4(col,1.);}`})}
const TRN=28;
function mkTrail(col){const g=new THREE.BufferGeometry(),pos=new Float32Array(TRN*6),al=new Float32Array(TRN*2),idx=[];for(let i=0;i<TRN-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}for(let i=0;i<TRN;i++)al[i*2]=al[i*2+1]=Math.pow(1-i/(TRN-1),1.6);
  g.setIndex(idx);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('al',new THREE.BufferAttribute(al,1));
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uC:{value:new THREE.Color(col).multiplyScalar(.7)},uK:{value:0}},
    vertexShader:'attribute float al;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vA=al*smoothstep(9.,22.,-mv.z);gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform vec3 uC;uniform float uK;varying float vA;void main(){gl_FragColor=vec4(uC*vA*uK,1.);}'}));
  m.frustumCulled=false;scene.add(m);return{m,g,pos,hist:[]}}
const glowTex=ctex(64,64,g=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)});
const SHIPGEO=[],SMC={};
const RBM=new Map(),SHT={value:0};
function customPaint(cp){const f=[{r:.85,m:.05},{r:.5,m:.1},{r:.2,m:.15},{r:.22,m:.7},{r:.05,m:1}][cp.f|0],c1=new THREE.Color().setHSL(cp.h/360,cp.s/100,cp.l/100),c2=new THREE.Color().setHSL(cp.h2/360,cp.s/100,cp.l/100);return{id:'cu'+[cp.h,cp.s,cp.l,cp.f,cp.g?cp.h2:'x'].join('_'),n:'Sur mesure',p:0,col:'#'+c1.getHexString(),col2:cp.g?'#'+c2.getHexString():null,k:.95,r:f.r,m:f.m,glow:f.m>.6?.3:.08}}
function shipMatFor(k,acc,pid,na,pat,patc){const rb=na;const P=typeof pid==='object'&&pid?customPaint(pid):PAINTS.find(p=>p.id===pid)||PAINTS[0],pi=Math.max(0,PATS.findIndex(x=>x.id===pat)),key=k+'_'+acc+'_'+P.id+'_'+pi+'_'+(na||'')+'_'+(patc||'')+(LITE?'_L':'');const bx=SHIPGEO[k].box;if(SMC[key])return SMC[key];const T2=SHIPGEO[k].tex,ac=new THREE.Color(acc);
  const m=new THREE.MeshStandardMaterial({map:T2.c,normalMap:LITE?null:T2.nm,normalScale:new THREE.Vector2(.45,-.45),roughnessMap:LITE?null:T2.mr,metalnessMap:LITE?null:T2.mr,emissiveMap:T2.e,emissive:ac.clone().multiplyScalar(1.7),envMapIntensity:P.k?(P.m>=.9||P.holo?.8:.28):.9});
  const U={uRim:{value:ac},uPC:{value:new THREE.Color(P.col||'#000')},uPK:{value:P.k||0},uPR:{value:P.r??.3},uPM:{value:P.m??0},uHolo:{value:P.holo||0},uPat:{value:pi},uPG:{value:P.glow||0},uBMin:{value:bx.min.clone()},uBMax:{value:bx.max.clone()},uPC2:{value:new THREE.Color(P.col2||P.col||'#000')},uGr:{value:P.col2?1:0},uAn:{value:P.anim||0},uT:SHT,uPtC:{value:new THREE.Color(patc||'#000')},uPtU:{value:patc?1:0},uOrig:{value:P.orig?1:0}};m.userData.U=U;if(na)RBM.set(m,na);
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 uRim,uPC,uPC2,uBMin,uBMax,uPtC;uniform float uOrig,uPK,uPR,uPM,uHolo,uPat,uPG,uGr,uAn,uT,uPtU;varying vec3 vOP;float patM=0.;
vec3 hue3(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1)*.3+vn(p*4.3)*.15;}
float pattern(vec3 q,float L){float ax=abs(q.x);int P=int(uPat+.5);
  if(P==1)return step(abs(ax-.075*L),.03*L);
  if(P==2)return step(fract(q.z/L*7.+ax/L*7.),.32);
  if(P==3)return mod(floor(q.x/L*9.)+floor(q.z/L*9.)+floor(q.y/L*9.),2.);
  if(P==4){vec2 c=floor(vec2(q.x,q.z)/L*14.+q.y/L*3.);return step(.62,h21(c))*.8+step(.86,h21(c+7.))*.2;}
  if(P==5){vec2 g=abs(fract(vec2(q.x,q.z)/L*10.)-.5);return step(.44,max(g.x,g.y));}
  if(P==6)return step(.55,sin(q.z/L*26.+fbm(vec2(q.x,q.z)/L*6.)*5.+ax/L*8.));
  if(P==7){float t=(q.z-uBMin.z)/L;float f=fbm(vec2(ax/L*7.,q.z/L*6.-1.))*.9+t*.9-.25;return step(.78,f);}
  if(P==8){float z=q.z/L*7.;float zz=(abs(fract(z)-.5)-.25)*.16*L;return step(abs(ax-.09*L-zz),.022*L);}
  vec2 p2=vec2(q.x,q.z)/L;
  if(P==9){vec2 p=p2*16.;p.x*=1.1547;p.y+=mod(floor(p.x),2.)*.5;vec2 f=abs(fract(p)-.5);return step(.42,max(f.x*1.5+f.y*.0,f.y));}
  if(P==10){vec2 c=floor(p2*14.),f=fract(p2*14.);float h=h21(c);float a=h>.5?step(abs(f.y-.5),.07)*step(.25,h21(c+3.)):step(abs(f.x-.5),.07)*step(.25,h21(c+5.));return max(a,step(length(f-.5),.13)*step(.8,h));}
  if(P==11){vec2 p=p2*vec2(14.,10.);p.x+=mod(floor(p.y),2.)*.5;vec2 f=fract(p)-vec2(.5,0.);float d=length(f);return step(.42,d)*step(d,.52);}
  if(P==12){vec2 p=p2*14.;p.x+=mod(floor(p.y),2.)*.5;return step(length(fract(p)-.5),.22);}
  if(P==13)return step(.6,sin(q.z/L*30.+sin(ax/L*18.)*2.));
  if(P==14){float f=fbm(p2*9.+q.y/L*2.);return 1.-smoothstep(.015,.04,abs(f-.5));}
  if(P==15){float zz=q.z/L;return step(.15,zz-uBMin.z/L)*step(zz-uBMin.z/L,.55)*step(ax,.2*L)*step(.5,h21(vec2(floor(q.z/L*60.),2.)));}
  if(P==16)return step(fract((q.z+ax*1.2)/L*9.),.38);
  if(P==17){vec2 c=floor(p2*40.);return step(.965,h21(c))+step(.995,h21(c*.5+9.))*2.;}
  if(P==18){float a=step(abs(fract(ax/L*6.+floor(q.z/L*5.)*.37)-.5),.035);float b=step(abs(fract(q.z/L*5.)-.5),.018)*step(fract(ax/L*3.+.2),.5);return max(a,b);}
  if(P==19)return step(0.,q.x);
  if(P==20)return step(.6,(q.z-uBMin.z)/L);
  if(P==21)return step(ax,.07*L);
  if(P==22)return step(.72,fract(q.z/L*9.));
  if(P==23){vec2 p=p2*vec2(9.,11.)+q.y/L*3.;vec2 c=floor(p),f=fract(p);float t=step(f.y,f.x);return step(.58,h21(c+t*.37));}
  if(P==24){float g=(uBMax.z-q.z)/L;vec2 c=floor(p2*55.+q.y/L*20.);return step(h21(c),g*1.25-.25);}
  if(P==25){float t=fract((q.z/L+ax/L*1.6)*5.);return step(abs(t-.5),.045)*step(.15*L,ax)*step(.45,fract(q.z/L*1.4+.3));}
  return 0.;}`)
    .replace('#include <map_fragment>','float pmk=1.;\n#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.299,.587,.114));vec3 b0=mix(vec3(l),diffuseColor.rgb,.3)*.42+vec3(.018,.022,.045);vec3 pcol=uPC;if(uGr>.5){float t=clamp((vOP.z-uBMin.z)/(uBMax.z-uBMin.z),0.,1.);pcol=mix(uPC2,uPC,smoothstep(.15,.85,t));}if(uAn>1.5&&uAn<2.5)pcol=hue3(fract(uT*.08+vOP.z*.05))*.9+.08;vec3 pc=pcol*(.78+l*.32);float em0=0.,gl0=0.;\n#ifdef USE_EMISSIVEMAP\nem0=dot(texture2D(emissiveMap,vEmissiveMapUv).rgb,vec3(.333));\n#endif\n#ifdef USE_ROUGHNESSMAP\ngl0=1.-texture2D(roughnessMap,vRoughnessMapUv).g;\n#endif\nfloat sat0=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));pmk=1.-max(max(smoothstep(.07,.25,em0),smoothstep(.7,.88,gl0)*.95),max(smoothstep(.8,.94,l)*.9,(1.-smoothstep(.05,.13,l))*.8));pmk*=1.-smoothstep(.45,.7,sat0)*step(.55,l)*.8;pmk*=1.-(1.-smoothstep(.1,.26,l))*smoothstep(.45,.72,gl0);vec3 orig=diffuseColor.rgb;diffuseColor.rgb=mix(b0,pc,uPK);diffuseColor.rgb=mix(uPK>0.?orig*.85:diffuseColor.rgb,diffuseColor.rgb,uPK>0.?pmk:1.);if(uOrig>.5){diffuseColor.rgb=orig;pmk=0.;}\nif(uPat>.5){float L=uBMax.z-uBMin.z;patM=pattern(vOP-vec3(0.,(uBMin.y+uBMax.y)*.5,0.),L)*pmk*smoothstep(.07,.18,dot(orig,vec3(.299,.587,.114)));diffuseColor.rgb=mix(diffuseColor.rgb,uPtU>.5?uPtC:uRim*.85+.05,patM*.9);}}')
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,uPK>0.?(uPM>.85?uPR:max(uPR,.58)):.35,(.65+.25*uPK)*pmk);')
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,uPM,uPK*pmk);')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(any(isnan(normal))||any(isinf(normal)))normal=nonPerturbedNormal;')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);totalEmissiveRadiance+=uRim*fr*.35+(uPtU>.5?uPtC*.12:uRim*.55)*patM+diffuseColor.rgb*uPG*.25+(uAn>.5&&uAn<1.5?uRim*(.25+.25*sin(uT*3.5-vOP.z*1.2)):vec3(0.));if(uHolo>0.){float h=fract(fr*1.6+dot(normal,vec3(.35,.5,.2))*.8+(uAn>2.5?uT*.15:0.));vec3 hc=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);totalEmissiveRadiance+=hc*(.12+fr*.9)*uHolo;}}')};
  m.customProgramCacheKey=()=>'shipP';return SMC[key]=m}
const SHIPP={};let shipLoader=null;
async function loadShips(onp){const dec=(b,T)=>{const s2=atob(b),u=new Uint8Array(s2.length);for(let i=0;i<s2.length;i++)u[i]=s2.charCodeAt(i);return new T(u.buffer)};const TLs=new THREE.TextureLoader();let done=0;const first=[opt.model<BASEN?opt.model:0];
  const one=async k=>{try{const j=await(await fetch(`ships/ship${k+1}.json?v=r22`)).json();const N2=j.n,q=dec(j.pos,Int16Array),nq=dec(j.nor,Int8Array),uq=dec(j.uv,Uint16Array),P2=new Float32Array(N2*3),Nn=new Float32Array(N2*3),U=new Float32Array(N2*2);
    for(let i=0;i<N2;i++){for(let a=0;a<3;a++){P2[i*3+a]=(q[i*3+a]+32768)/65535*(j.mx[a]-j.mn[a])+j.mn[a];Nn[i*3+a]=nq[i*3+a]/127}for(let a=0;a<2;a++)U[i*2+a]=uq[i*2+a]/65535*(j.umax[a]-j.umin[a])+j.umin[a]}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P2,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(dec(j.idx,j.i32?Uint32Array:Uint16Array),1));
    g.rotateY(Math.PI/2);g.computeBoundingBox();let b=g.boundingBox;const sc=4.9/(b.max.z-b.min.z)*({17:.6,20:.74}[k]||1);g.scale(sc,sc,sc);g.computeBoundingBox();b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y-.35,-(b.min.z+b.max.z)/2);g.computeBoundingBox();g.computeBoundingSphere();
    const an=renderer.capabilities.getMaxAnisotropy(),tex=f=>TLs.loadAsync(`ships/ship${k+1}_${f}.jpg?v=r22`).then(t=>{t.flipY=false;t.anisotropy=an;return t});
    const[c,nm,mr,e]=await Promise.all(['c','n','m','e'].map(tex));c.colorSpace=e.colorSpace=THREE.SRGBColorSpace;
    let lo=null;if(j.lidx){lo=new THREE.BufferGeometry();for(const a of['position','normal','uv'])lo.setAttribute(a,g.getAttribute(a));lo.setIndex(new THREE.BufferAttribute(dec(j.lidx,j.i32?Uint32Array:Uint16Array),1));lo.boundingBox=g.boundingBox.clone();lo.boundingSphere=g.boundingSphere.clone();g.userData.lo=lo}
    SHIPGEO[k]={g,lo,box:g.boundingBox.clone(),tex:{c,nm,mr,e}}}catch(err){console.warn('ship',k,err)}};
  shipLoader=k=>SHIPP[k]||(SHIPP[k]=one(k).then(()=>{try{SHIPGEO[k]&&Object.values(SHIPGEO[k].tex).forEach(t=>renderer.initTexture(t))}catch(e){}}));
  await Promise.all(first.map(k=>shipLoader(k).then(()=>{done++;onp(done/first.length)})));
  setTimeout(async()=>{const busy=()=>state==='race'||state==='count'||state==='tunnel'||state==='bout';for(let k=0;k<BASEN;k++){while(busy())await new Promise(r=>setTimeout(r,1500));if(!SHIPP[k])try{await Promise.all([`ships/ship${k+1}.json?v=r22`,...['c','n','m','e'].map(f=>`ships/ship${k+1}_${f}.jpg?v=r22`)].map(u=>fetch(u).then(r=>r.blob())))}catch(e){}await new Promise(r=>setTimeout(r,300))}},2500)}
function needShip(m){if(m<BASEN&&!SHIPGEO[m]&&shipLoader){$('busy').hidden=false;shipLoader(m).then(()=>{$('busy').hidden=true;if(opt.model===m&&(state==='garage'||state==='shop'||state==='main')){makeCars();resetCars();if(typeof shipView!=='undefined'&&shipView)showOnlyMe();else setCarsVisible(state!=='main')}})}}
const NZT={0:[[-0.69, 0.2, -2.31, 0.15], [0.69, 0.2, -2.31, 0.15]],1:[[-0.78, -0.03, -2.31, 0.25], [0.78, -0.03, -2.31, 0.25], [0, 0.05, -2.32, 0.19], [-0.27, 0.25, -2.3, 0.1], [0.27, 0.25, -2.3, 0.1]],2:[[-0.51, 0.135, -2.35, 0.2], [0.51, 0.135, -2.35, 0.2]],3:[[-0.63, 0.105, -1.84, 0.18], [0.63, 0.105, -1.83, 0.18], [-0.066, 0.056, -2.01, 0.05], [0.066, 0.056, -2.01, 0.05]],4:[[-0.63, 0.34, -2.24, 0.17], [0.63, 0.34, -2.24, 0.17], [0, 0.1, -2.04, 0.22]],5:[[-0.51, -0.07, -1.72, 0.16], [0.51, -0.07, -1.72, 0.16], [-0.52, 0.3, -1.98, 0.09], [0.52, 0.3, -1.98, 0.09]],6:[[-0.945, -0.045, -2.42, 0.15], [0.945, -0.045, -2.43, 0.15], [-0.39, 0.13, -2.08, 0.12], [0.39, 0.13, -2.08, 0.12], [0, 0.13, -2.28, 0.11]],7:[[-0.507, 0.017, -2.17, 0.15], [0.507, 0.017, -2.18, 0.15], [0, 0.063, -2.3, 0.09]],8:[[-0.6, 0.33, -2.13, 0.15], [0.6, 0.33, -2.13, 0.15]],9:[[-0.89, 0.55, -2.37, 0.2], [0.89, 0.55, -2.37, 0.2], [-0.13, 0.51, -2.37, 0.05], [0.13, 0.51, -2.37, 0.05]],10:[[-0.66, 0.22, -2.17, 0.24], [0.66, 0.22, -2.17, 0.24], [0, 0.3, -1.65, 0.07]],11:[[-0.52, 0.32, -2.25, 0.17], [0.52, 0.32, -2.25, 0.17], [-0.52, -0.05, -2.14, 0.12], [0.52, -0.05, -2.14, 0.12]],12:[[0, 0.13, -2.42, 0.15], [-0.86, 0.09, -2.09, 0.16], [0.86, 0.09, -2.09, 0.16]],13:[[-0.58, 0.14, -2.26, 0.2], [0.58, 0.14, -2.27, 0.2]],14:[[-0.71, 0.02, -2.3, 0.12], [0.71, 0.02, -2.3, 0.12], [-0.56, 0.24, -2.37, 0.15], [0.56, 0.24, -2.37, 0.15]],15:[[-0.63, 0.28, -2.35, 0.16], [0.63, 0.28, -2.35, 0.16], [-0.61, -0.14, -2.32, 0.15], [0.61, -0.14, -2.32, 0.15]],16:[[-0.95, -0.28, 1.37, 0.12, 1], [-0.95, -0.28, -1.34, 0.12, 1], [0.95, -0.28, 1.37, 0.12, 1], [0.95, -0.28, -1.34, 0.12, 1]],17:[[0, 0.91, -0.81, 0.16], [0, 0.5, -0.76, 0.16], [-0.45, 0.13, -0.3, 0.08], [0.45, 0.13, -0.3, 0.08]],18:[[-0.73, 0.19, -2.42, 0.12], [0.73, 0.19, -2.42, 0.12]],19:[[-0.34, 0.055, -1.43, 0.08], [0.34, 0.055, -1.43, 0.08]],20:[[-1.64,0.57,-1.04,0.2],[1.64,0.57,-1.04,0.2]]};
const SHIPS=[
  {len:5.0,w:2.0,nose:.22,h:.72,can:[0,.6,.5,.48,.45,1.2],pods:[[.95,-1.4,.38,2.3]],fins:[[0,-2.1,.85]],wing:.85},
  {len:5.8,w:1.7,nose:.12,h:.6,can:[0,.5,.8,.4,.4,1.05],pods:[[0,-2.2,.55,2.1]],fins:[[.6,-2.3,.75],[-.6,-2.3,.75]],wing:1.15},
  {len:5.0,w:2.4,nose:.5,h:.9,can:[0,.72,.2,.55,.5,1.15],pods:[[1.1,-1.0,.36,2.4],[.5,-1.6,.32,1.9]],fins:[[1.1,-2.0,.65],[-1.1,-2.0,.65]],wing:.8},
  {len:4.2,w:1.9,nose:.32,h:.68,can:[0,.6,.35,.45,.45,1.0],pods:[[.95,-.9,.34,1.9]],fins:[[0,-1.6,.72]],wing:.7,canard:true}];
let custom=null;
const DEV=()=>store.dev===1;
const ugpOwned=id=>DEV()||id==='hex'||(store.ugps||[]).includes(id),neonOwned=i=>DEV()||i===5||(store.neons||[]).includes(i),paintOwned=id=>DEV()||id==='std'||id==='base'||(store.paints||[]).includes(id),patOwned=id=>DEV()||id==='none'||(store.pats||[]).includes(id),modOwned=id=>DEV()||(store.modsOwn||[]).includes(id),patcOwned=id=>DEV()||(PATC.find(c=>(c.id||'auto')===id)||{}).p===0||(store.patcs||[]).includes(id),fsOwned=id=>DEV()||id==='plasma'||(store.fsts||[]).includes(id),hfxOwned=id=>DEV()||id==='dust'||(store.hfxs||[]).includes(id),flameOwned=id=>DEV()||FLAMES.find(f=>f.id===id)?.p===0||(store.flames||[]).includes(id);
if(!store.neonMig){store.neonMig=1;if(!neonOwned(opt.color)){opt.color=5;store.color=5}save()}
const NSHIP=()=>custom?BASEN+1:BASEN;const owned=m=>DEV()||m===CI||m===0||m===1||(store.own||[0]).includes(m);
function fixModel(){if(!owned(opt.model)){opt.model=owned(store.model)?store.model:0;makeCars();resetCars();setCarsVisible(false)}}
function addCustomModel(){if(!MODELS[CI])MODELS.push({n:'Importé',d:'Ton propre vaisseau (.glb). Règle son orientation et sa hauteur dans Options › Vaisseau.',spd:1,acc:1,turn:1,arm:1,glow:'#00e5ff'})}
function customModel(){const inner=custom.src.clone(true);inner.rotation.set(custom.flip?Math.PI:0,custom.rot*Math.PI/2,0,'YXZ');const wrap=new THREE.Group();wrap.add(inner);wrap.updateMatrixWorld(true);
  let b=new THREE.Box3().setFromObject(inner);const sz=b.getSize(new V3());inner.scale.setScalar(5*(custom.sc||1)/Math.max(sz.x,sz.z,.001));wrap.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(inner);const c=b.getCenter(new V3());inner.position.set(-c.x,-b.min.y-.45+(custom.dy||0),-c.z);inner.traverse(m=>{if(m.isMesh){m.castShadow=true}});return wrap}
function ugMat(acc,pid){const c=new THREE.Color(acc),pi=Math.max(0,UGP.findIndex(u=>u.id===(pid||'hex')));return new THREE.ShaderMaterial({uniforms:{uC:{value:c},uO:{value:1},uS:{value:0},uT:SHT,uP:{value:pi}},transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 uC;uniform float uO,uS,uT,uP;varying vec2 vU;
  float hexd(vec2 p){p=abs(p);return max(p.x,p.x*.5+p.y*.866);}
  float hexo(vec2 p){p=abs(p);return max(p.x*.866+p.y*.5,p.y);}
  vec2 hexc(vec2 p){vec2 r=vec2(1.,1.732),h=r*.5;vec2 a=mod(p,r)-h,b=mod(p-h,r)-h;return dot(a,a)<dot(b,b)?a:b;}
  void main(){vec2 p=(vU-.5)*2.;float d=length(vec2(p.x,p.y*.92));if(d>1.)discard;float an=atan(p.y,p.x);
    float core=exp(-d*d*3.6);float pt=0.;
    if(uP<.5)pt=1.5*(1.-smoothstep(.0,.07,abs(hexd(hexc(p*vec2(10.5,9.5)))-.5)));
    else if(uP<1.5){vec2 q=abs(fract(p*7.)-.5);pt=smoothstep(.41,.48,max(q.x,q.y));}
    else if(uP<2.5){vec2 q=fract(p*9.)-.5;pt=1.-smoothstep(.1,.19,length(q));}
    else if(uP<3.5)pt=pow(.5+.5*sin(d*30.-uT*(4.+uS*8.)),8.);
    else if(uP<4.5)pt=1.-smoothstep(.0,.06,abs(hexo(hexc(p*vec2(5.2,4.6)))-.46));
    else if(uP<5.5)pt=pow(.5+.5*sin((p.y-abs(p.x)*.9)*16.+uT*(4.+uS*10.)),10.);
    else if(uP<6.5){float a=fract(an/6.2832-uT*.45);vec2 q=abs(fract(p*7.)-.5);pt=pow(a,4.)+smoothstep(.43,.49,max(q.x,q.y))*.25;}
    float hx=pt*smoothstep(.95,.25,d)*(.55+.45*sin(uT*2.-d*9.));
    float ring=exp(-pow((d-.8)/.025,2.));float dash=step(.5,fract(an*3.8197-uT*(.35+uS*.6)));
    float ring2=exp(-pow((d-.62)/.012,2.))*(.6+.4*sin(an*6.+uT*4.));
    float str=exp(-p.x*p.x*90.)*smoothstep(-.3,1.,p.y)*(.15+uS*.85)*smoothstep(1.,.5,d);
    float fl=.94+.06*sin(uT*17.)*sin(uT*5.3);
    vec3 col=uC*(core*(uP>6.5?.85:.55)+hx*.45+ring*(.35+.65*dash)+ring2*.6+str*.7)+vec3(1.)*pow(core,4.)*.08;
    gl_FragColor=vec4(col*uO*fl*smoothstep(1.,.86,d)*.5,1.);}`})}
const SHG={};
function mkShield(){if(!SHG.g){SHG.g=new THREE.IcosahedronGeometry(3.3,2);SHG.e=new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(3.34,1));SHG.r=new THREE.TorusGeometry(3.55,.022,6,64);SHG.h=new THREE.RingGeometry(3.3,3.38,6)}
  const U={uT:SHT,uO:{value:1},uC:{value:new THREE.Color(0x00e5ff)},uC2:{value:new THREE.Color(0xb04bff)}};
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:U,
    vertexShader:'uniform float uT;varying vec3 vN,vV,vP;float h(float n){return fract(sin(n)*43758.5);}void main(){vec3 p=position;float b=floor(p.y*2.2),k=floor(uT*11.);float g=step(.9,h(b*7.1+k*1.3));p.x+=g*(h(b+k)-.5)*.9;vP=p;vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform float uT,uO;uniform vec3 uC,uC2;varying vec3 vN,vV,vP;void main(){float fr=pow(1.-abs(dot(normalize(vN),vV)),2.4);float sc=smoothstep(.0,.04,abs(fract(vP.y*1.6-uT*.9)-.5)-.44);float hx=step(.94,fract((vP.x+vP.z)*2.)+0.)*.25;float fl=.85+.15*sin(uT*37.+vP.y*9.);vec3 c=mix(uC,uC2,.5+.5*sin(vP.y*1.3+uT*1.7));vec3 o=c*(fr*1.5+.05+sc*.55+hx)*fl*uO;gl_FragColor=vec4(o,max(o.r,max(o.g,o.b)));}'});
  const sh=new THREE.Mesh(SHG.g,m);const em=new THREE.LineBasicMaterial({color:hdr(0x7ff3ff,2.2),transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false});const ed=new THREE.LineSegments(SHG.e,em);sh.add(ed);
  const rm=new THREE.MeshBasicMaterial({color:hdr(0x00e5ff,3),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});const r1=new THREE.Mesh(SHG.r,rm),r2=new THREE.Mesh(SHG.r,rm);r1.rotation.x=Math.PI/2;sh.add(r1,r2);
  const hx=new THREE.Mesh(SHG.h,new THREE.MeshBasicMaterial({color:hdr(0xb04bff,2.5),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));hx.rotation.x=Math.PI/2;hx.position.y=-.5;sh.add(hx);
  sh.material.opacity=.18;sh.onBeforeRender=()=>{const t=SHT.value,k=sh.material.opacity/.18,gl=((t*9|0)%13===0)?.3:1;U.uO.value=k*gl;em.opacity=.55*k*gl;rm.opacity=Math.min(1,k);r1.rotation.z=t*1.7;r2.rotation.set(t*.9,t*1.3,0);hx.rotation.z=-t*.8;ed.rotation.y=t*.25};
  return sh}
let SHADPM=null;function buildShip(colors,variant,useCustom,look){look=look||{};
  const[base,acc]=colors,S=SHIPS[variant%4],M=shipMats(),SG=SHIPGEO[variant],paint=paintMat(base,acc),accM=new THREE.MeshBasicMaterial({color:hdr(acc,3.2)}),g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const parts=[],o=new THREE.Object3D(),add=(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();parts.push([geo,mat,o.matrix.clone()])};
  const thr=[];
  if(useCustom&&custom){const cm=customModel();body.add(cm);cm.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(cm);thr.push([0,lerp(bb.min.y,bb.max.y,.45),bb.min.z+.1,.5])}
  else if(SG){const m=new THREE.Mesh(SG.g,shipMatFor(variant,acc,look.paint,look.na,look.pat,look.patc));m.castShadow=true;if(SG.lo){const lod=new THREE.LOD(),ml=new THREE.Mesh(SG.lo,m.material);m.castShadow=ml.castShadow=false;lod.addLevel(m,0);lod.addLevel(ml,LITE?.5:look.me?16:8.5);body.add(lod);body.userData.lod=lod;
    // shadows always come from the light mesh: a 70k-triangle hull in the shadow pass costs a lot and looks the same
    if(!SHADPM)SHADPM=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});const sp=new THREE.Mesh(SG.lo,SHADPM);sp.castShadow=true;sp.renderOrder=-9;body.add(sp)}else body.add(m);body.userData.hull=m;body.userData.geo=SG.g;const b=SG.box,yc=(b.min.y+b.max.y)/2;if(NZT[variant])for(const[x,y,z,r,dn]of NZT[variant])thr.push([x,dn?y+.04:y,dn?z:z+.04,r*1.3,dn]);else for(const sx of[-1,1])thr.push([sx*b.max.x*.26,yc,b.min.z+.2,.42])}
  else{const L2=S.len/2,W2=S.w/2;
    const shape=new THREE.Shape([new THREE.Vector2(0,L2),new THREE.Vector2(S.nose,L2-.5),new THREE.Vector2(W2*.55,L2*.2),new THREE.Vector2(W2,-L2*.55),new THREE.Vector2(W2*.85,-L2),new THREE.Vector2(-W2*.85,-L2),new THREE.Vector2(-W2,-L2*.55),new THREE.Vector2(-W2*.55,L2*.2),new THREE.Vector2(-S.nose,L2-.5)]);
    const hull=new THREE.ExtrudeGeometry(shape,{depth:S.h,bevelEnabled:true,bevelThickness:.14,bevelSize:.12,bevelSegments:6,curveSegments:12});hull.rotateX(Math.PI/2);
    const hp=hull.attributes.position;for(let i=0;i<hp.count;i++){const z=hp.getZ(i),y=hp.getY(i),f=clamp(.28+.72*(L2-z)/(S.len*.55),.28,1);hp.setY(i,(y+S.h)*f)}hull.computeVertexNormals();add(hull,paint);
    const keel=new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0,L2*.7),new THREE.Vector2(W2*.4,0),new THREE.Vector2(W2*.5,-L2*.9),new THREE.Vector2(-W2*.5,-L2*.9),new THREE.Vector2(-W2*.4,0)]),{depth:.18,bevelEnabled:false});keel.rotateX(Math.PI/2);add(keel,M.dark,0,.02,0);
    const[cx,cy,cz,sx,sy,sz]=S.can;add(new THREE.SphereGeometry(1,48,24,0,TAU,0,Math.PI/2),M.glass,cx,cy,cz,0,0,0,sx,sy,sz);
    add(new THREE.TorusGeometry(1,.05,8,64,Math.PI),M.chrome,cx,cy,cz,0,Math.PI/2,0,sz,sy,sx);
    for(const s of[-1,1]){const wingS=new THREE.Shape((s>0?[[0,.6],[S.wing,-.6],[S.wing,-1.1],[0,-1.2]]:[[0,.6],[0,-1.2],[-S.wing,-1.1],[-S.wing,-.6]]).map(p=>new THREE.Vector2(...p)));const wg=new THREE.ExtrudeGeometry(wingS,{depth:.08,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:1});wg.rotateX(Math.PI/2);add(wg,paint,s*W2*.55,.3,-L2*.25);add(new THREE.BoxGeometry(.06,.05,.9),accM,s*(W2*.55+S.wing-.03),.2,-L2*.25-.85)}
    for(const[px,pz,r,len]of S.pods)for(const s of(px?[-1,1]:[1])){const x=s*px;add(new THREE.CylinderGeometry(r*.75,r,len,36).rotateX(Math.PI/2),M.dark,x,.42,pz);add(new THREE.CylinderGeometry(r*.55,r*.75,len*.35,36).rotateX(Math.PI/2),paint,x,.42,pz+len*.45);add(new THREE.TorusGeometry(r*.82,.06,10,48),accM,x,.42,pz-len/2+.02);add(new THREE.CircleGeometry(r*.7,20).rotateY(Math.PI),new THREE.MeshBasicMaterial({color:hdr(acc,3)}),x,.42,pz-len/2-.01);thr.push([x,.42,pz-len/2-.1,r])}
    for(const[fx,fz,fh]of S.fins){const fs=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.9,0),new THREE.Vector2(.35,fh),new THREE.Vector2(.1,fh)]),fg=new THREE.ExtrudeGeometry(fs,{depth:.07,bevelEnabled:false});fg.rotateY(Math.PI/2);add(fg,paint,fx-.035,S.h*.55,fz+.45);add(new THREE.BoxGeometry(.075,.06,.5),accM,fx,S.h*.55+fh-.02,fz+.25)}
    if(S.canard)for(const s of[-1,1])add(new THREE.BoxGeometry(.6,.05,.3),paint,s*.62,.3,L2*.45,0,s*.4,0);
    for(const s of[-1,1])add(new THREE.BoxGeometry(.05,.05,S.len*.7),accM,s*(W2*.78),.32,-L2*.05,0,s*.12,0);
    add(new THREE.BoxGeometry(.6,.06,.08),new THREE.MeshBasicMaterial({color:hdr(0xffffff,4)}),0,.25,L2-.25);
    const byMat=new Map();for(const[geo,mat,mtx]of parts){const gg=geo.index?geo.toNonIndexed():geo;gg.applyMatrix4(mtx);if(gg.attributes.uv===undefined)gg.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(gg.attributes.position.count*2),2));for(const k of Object.keys(gg.attributes))if(!['position','normal','uv'].includes(k))gg.deleteAttribute(k);if(!byMat.has(mat))byMat.set(mat,[]);byMat.get(mat).push(gg)}
    for(const[mat,list]of byMat){const mg=mergeGeometries(list,false);if(!mg)continue;const m=new THREE.Mesh(mg,mat);m.castShadow=true;body.add(m)}}
  const spin=look.mods?addMods(body,look,acc,SG?SG.box:new THREE.Box3().setFromObject(body),thr):[];
  const fl=thr.map(([x,y,z,r,dn])=>{const grp=new THREE.Group();grp.position.set(x,y,z);if(dn){grp.quaternion.setFromAxisAngle(new V3(0,0,1),Math.sign(x)*.42).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),-Math.PI/2))}body.add(grp);const fc=look.flame||acc,fsi=Math.max(0,FSTY.findIndex(f=>f.id===look.fs)),outer=new THREE.Mesh(flameGeo,flameMat(fc,false,fsi)),inner=new THREE.Mesh(flameGeo,flameMat(fc,true,fsi));inner.visible=true;outer.frustumCulled=inner.frustumCulled=false;grp.add(outer,inner);
    const noz=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:hdr(fc,1.3),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));noz.scale.setScalar(r*1.6);grp.add(noz);return{grp,outer,inner,noz,r,dn,tr:mkTrail(fc)}});
  const ug=new THREE.Mesh(new THREE.PlaneGeometry(SG?Math.min(6.5,(SG.box.max.x-SG.box.min.x)*1.45):S.w*1.9,SG?6.6:S.len*1.5).rotateX(-Math.PI/2),ugMat(acc,look.ugp));ug.onBeforeRender=()=>{ug.material.uniforms.uO.value=ug.material.opacity};scene.add(ug);
  const sh=mkShield();sh.position.y=.6;sh.visible=false;g.add(sh);
  let arm=null;if((look.me||ARENA)&&SG){arm=new THREE.Mesh(SG.lo||SG.g,armMat(acc));arm.renderOrder=3;arm.frustumCulled=false;arm.visible=false;body.add(arm)}
  if(look.lock){const cm=cryptMat();body.traverse(o=>{if(o.isMesh&&o.material&&(o.material.isMeshStandardMaterial||o.material.isMeshPhysicalMaterial||o.material.isMeshBasicMaterial)&&!(o.material.map===glowTex)&&o.material!==SHADPM)o.material=cm});for(const f of fl){f.grp.visible=false;if(f.tr&&f.tr.m)f.tr.m.visible=false}}
  scene.add(g);return{g,body,fl,ug,sh,acc:new THREE.Color(acc),thr,spin,me:!!look.me,arm,na:look.flame?'':(look.na||'')}}
function cryptMat(){return new THREE.ShaderMaterial({uniforms:{uT:SHT},transparent:true,depthWrite:true,
  vertexShader:'uniform float uT;varying vec3 vN,vV,vP;float hh(float x){return fract(sin(x*91.7)*4375.5);}void main(){vec3 p=position;float b=floor(p.z*5.+floor(uT*6.)*7.);float g=step(.7,hh(b));p.x+=(hh(b+1.)-.5)*.5*g;p.y+=(hh(b+3.)-.5)*.14*g;vP=p;vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float uT;varying vec3 vN,vV,vP;float hh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){float fr=pow(1.-abs(dot(normalize(vN),vV)),2.2);vec2 q=floor(gl_FragCoord.xy/vec2(6.,4.));float nz=hh(q+floor(uT*14.));float sc=step(.5,fract(gl_FragCoord.y*.22));float bd=smoothstep(0.,.03,abs(fract(vP.z*.5-uT*.6)-.5)-.45);vec3 cy=vec3(.05,.85,1.),mg=vec3(1.,.17,.84);vec3 c=mix(cy,mg,step(.62,hh(q*.31)));vec3 col=vec3(.003,.005,.01)+c*(nz*.035*sc+fr*.12+bd*.1);gl_FragColor=vec4(col,1.);}'})}
const _mkU=new V3();
function mkMarker(c){const col=new THREE.Color((c.col&&c.col[0])||'#ff2bd6'),g=new THREE.Group();const t=ctex(256,96,(x,w,h)=>{x.clearRect(0,0,w,h);x.font='800 38px Orbitron,sans-serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#'+col.getHexString();x.shadowBlur=14;x.fillStyle='#fff';x.fillText((c.name||'').toUpperCase().slice(0,12),w/2,h/2)});
  const lab=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,color:col.clone().lerp(new THREE.Color(1,1,1),.5)}));lab.scale.set(5.4,2,1);lab.position.y=1.3;lab.renderOrder=20;g.add(lab);
  const sh=new THREE.Shape();sh.moveTo(-.7,.5);sh.lineTo(0,-.4);sh.lineTo(.7,.5);sh.lineTo(.45,.5);sh.lineTo(0,-.05);sh.lineTo(-.45,.5);sh.lineTo(-.7,.5);const ch=new THREE.Sprite(new THREE.SpriteMaterial({map:ctex(64,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=7;x.shadowColor='#fff';x.shadowBlur=8;x.beginPath();x.moveTo(8,14);x.lineTo(32,46);x.lineTo(56,14);x.stroke()}),color:hdr(col,2),transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending}));ch.scale.setScalar(1.4);ch.renderOrder=20;g.add(ch);
  scene.add(g);return g}
function armMat(acc){return new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color(acc)},uA:{value:0},uT:SHT},transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
  vertexShader:'varying vec3 vN,vV,vP;void main(){vec3 p=position+normal*.055;vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vP=p;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 uC;uniform float uA,uT;varying vec3 vN,vV,vP;void main(){float fr=pow(1.-abs(dot(vN,vV)),2.2);vec2 q=vP.xz*3.2;q.x+=mod(floor(q.y),2.)*.5;vec2 g=abs(fract(q)-.5);float hx=smoothstep(.43,.5,max(g.x,g.y));float sc=smoothstep(.0,.12,abs(fract(vP.z*.35-uT*.45)-.5)-.38);float f3=fr*fr*fr;float a=uA*(f3*.9+hx*.18*fr+sc*.35*f3);gl_FragColor=vec4(uC*a*1.2,a);}'})}
const HRC=new WeakMap();
function hullCaster(body){const g=body.userData.geo;if(!g)return null;const lo=g.userData.lo||g;let C=HRC.get(lo);if(!C){C={m:new THREE.Mesh(lo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),c:new Map(),rc:new THREE.Raycaster()};HRC.set(lo,C)}
  return(ox,oy,oz,dx,dy,dz)=>{const k=[ox,oy,oz,dx,dy,dz].map(v=>v.toFixed(3)).join();if(C.c.has(k))return C.c.get(k);C.rc.set(new V3(ox,oy,oz),new V3(dx,dy,dz).normalize());C.rc.far=30;const h=C.rc.intersectObject(C.m,false)[0];const r=h?h.point.clone():null;C.c.set(k,r);return r}}
const MODG={};
function mgeo(parts){return mergeGeometries(parts.map(g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return g}),false)}
const T_=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz));return g.applyMatrix4(m)};
let MODTEX=null;function modTex(){if(MODTEX)return MODTEX;const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#8a8a8a';x.fillRect(0,0,N,N);
  const rr=(a,b)=>a+Math.random()*(b-a);for(let i=0;i<900;i++){x.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},${Math.random()<.5?255:0},.035)`;x.fillRect(rr(0,N),rr(0,N),rr(1,6),rr(1,6))}
  x.strokeStyle='#3a3a3a';x.lineWidth=2;for(const[a,b,w,h]of[[0,0,128,96],[128,0,128,64],[128,64,128,64],[0,96,80,96],[80,96,176,96],[0,192,128,64],[128,192,128,64]]){x.strokeRect(a+2,b+2,w-4,h-4)}
  x.fillStyle='#4a4a4a';for(const[a,b]of[[8,8],[118,8],[8,86],[136,8],[246,8],[136,56],[8,104],[70,104],[8,200],[118,200],[136,200],[246,200]]){x.beginPath();x.arc(a,b,2.2,0,TAU);x.fill()}
  x.fillStyle='#b5b5b5';for(let k=0;k<6;k++)x.fillRect(150,140+k*7,60,2.5);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.6,1.6);t.anisotropy=4;MODTEX=t;return t}
function modGeo(k,f){return MODG[k]||(MODG[k]=f())}
function airfoilShape(c,th){const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(c*.3,th*.9,c*.72,th*1.05,c,th*.3);s.bezierCurveTo(c*1.015,-th*.05,c*.93,-th*.32,c*.72,-th*.32);s.bezierCurveTo(c*.42,-th*.28,c*.15,-th*.08,0,0);return s}
function wingGeo(span,c,th,sweep=0,taper=1,dih=0){const g=new THREE.ExtrudeGeometry(airfoilShape(c,th),{depth:span,steps:8,curveSegments:10,bevelEnabled:true,bevelThickness:.012,bevelSize:.01,bevelSegments:2});g.rotateY(-Math.PI/2);g.translate(span/2,0,-c/2);
  const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),a=Math.min(1,Math.abs(x)/(span/2)),k=1+(taper-1)*a;p.setY(i,p.getY(i)*k+dih*a);p.setZ(i,p.getZ(i)*k-sweep*a)}g.computeVertexNormals();return g}
function plateGeo(pts,th,bev=.012){const s=new THREE.Shape(pts.map(([a,b])=>new THREE.Vector2(a,b)));const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:8});g.translate(0,0,-th/2);return g}
function latheZ(prof,seg=24){const g=new THREE.LatheGeometry(prof.map(([r,y])=>new THREE.Vector2(Math.max(.001,r),y)),seg);g.rotateX(Math.PI/2);return g}
function engineGeo(r,L){return latheZ([[0,-.02],[r*.58,0],[r*.74,L*.03],[r*.86,L*.1],[r*.97,L*.3],[r,L*.55],[r*.97,L*.75],[r*.9,L*.88],[r*.96,L*.93],[r*.98,L*.97],[r*.86,L],[r*.66,L*.985],[r*.6,L*.95],[0,L*.94]].map(([a,b])=>[a,b-L/2]),28)}
function addMods(body,look,acc,bx,thr){const P=PAINTS.find(p=>p.id===look.paint)||PAINTS[0],W=bx.max.x-bx.min.x,H=bx.max.y-bx.min.y,Lz=bx.max.z-bx.min.z,top=bx.max.y,bot=bx.min.y,rear=bx.min.z,front=bx.max.z,yc=(bx.min.y+bx.max.y)/2,spin=[];
  const base=new THREE.Color(P.col||'#39404d');
  const mt=modTex(),pb=base.clone().lerp(new THREE.Color('#2b313d'),.38),pm=new THREE.MeshPhysicalMaterial({color:pb,metalness:.72,roughness:.34,roughnessMap:mt,bumpMap:mt,bumpScale:.012,clearcoat:.8,clearcoatRoughness:.18,emissive:pb.clone().multiplyScalar(.04)}),
    tm=new THREE.MeshStandardMaterial({color:'#1a1e27',metalness:.85,roughness:.45,roughnessMap:mt,bumpMap:mt,bumpScale:.01}),
    cm=new THREE.MeshStandardMaterial({color:'#8d96a6',metalness:1,roughness:.18}),
    nm=new THREE.MeshBasicMaterial({color:hdr(acc,3)}),
    gl=new THREE.MeshPhysicalMaterial({color:new THREE.Color(acc).multiplyScalar(.35),metalness:0,roughness:.05,transmission:0,transparent:true,opacity:.55,emissive:new THREE.Color(acc),emissiveIntensity:.6});
  const R=hullCaster(body);
  const add=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,par=body)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;par.add(o);return o};
  const box=(w,h,d,x,y,z,m=pm)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
  const bar=(a,b,r,m,seg=8,par=body)=>{const d=b.clone().sub(a),L=d.length(),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,seg),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());o.castShadow=true;par.add(o);return o};
  const topAt=(x,z)=>{const h=R&&R(x,top+4,z,0,-1,0);return h?h.y:null};
  const botAt=(x,z)=>{const h=R&&R(x,bot-4,z,0,1,0);return h?h.y:null};
  const sideAt=(sx,y,z)=>{const h=R&&R(sx*(W+4),y,z,-sx,0,0);return h?h.x:null};
  const rearAt=(x,y)=>{const h=R&&R(x,y,rear-4,0,0,1);return h?h.z:null};
  const noseAt=()=>{let best=null;for(const f of[.2,.35,.5,.65]){const y=bot+H*f,h=R&&R(0,y,front+4,0,0,-1);if(h&&(!best||h.z>best.z))best=h}return best||new V3(0,yc,front)};
  // highest hull point along a vertical line, searching a small neighbourhood so mounts land on real surface
  const seatTop=(x,z)=>{let y=topAt(x,z);if(y==null)for(const dz of[.15,-.15,.3,-.3,.5,-.5]){y=topAt(x,z+dz);if(y!=null)break}return y};
  // outermost side point on the given side, scanning a few heights
  const seatSide=(sx,z,yPref)=>{let best=null;for(const dy of[0,.08,-.08,.16,-.16,.26]){const x=sideAt(sx,yPref+dy,z);if(x!=null&&(best==null||sx*x>sx*best.x))best={x,y:yPref+dy}}return best};
  const M=look.mods,ids=[M.aile,M.flanc,M.toit,M.spec,M.nez,M.prop,M.util];
  const engine=(r,L,x,y,z,par=body,flame=true)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);
    add(modGeo('eng'+r.toFixed(2)+L.toFixed(2),()=>engineGeo(r,L)),pm,0,0,0,0,0,0,g);
    for(const f of[.18,.46])add(modGeo('engr'+r.toFixed(2),()=>new THREE.TorusGeometry(r*1.005,r*.05,6,28)),tm,0,0,-L/2+L*f,0,0,0,g);
    add(modGeo('engn'+r.toFixed(2),()=>new THREE.TorusGeometry(r*.62,r*.045,6,28)),nm,0,0,-L/2+.005,0,0,0,g);
    add(modGeo('engi'+r.toFixed(2),()=>new THREE.CircleGeometry(r*.58,24)),nm,0,0,-L/2+.03,0,Math.PI,0,g);
    add(modGeo('engc'+r.toFixed(2),()=>latheZ([[r*.5,0],[r*.18,r*.5],[0,r*.6]],16)),tm,0,0,-L/2+.04,0,Math.PI,0,g);
    add(modGeo('engf'+r.toFixed(2)+L.toFixed(2),()=>new THREE.CircleGeometry(r*.82,24)),tm,0,0,L/2-.012,0,0,0,g);
    add(modGeo('engfn'+r.toFixed(2),()=>new THREE.TorusGeometry(r*.84,r*.03,6,28)),nm,0,0,L/2-.004,0,0,0,g);
    for(let k=0;k<6;k++){const a=k/6*TAU;add(modGeo('engb'+r.toFixed(2),()=>new THREE.BoxGeometry(r*.06,r*.42,r*.06)),tm,Math.cos(a)*r*.45,Math.sin(a)*r*.45,L/2-.03,0,0,a+Math.PI/2,g)}
    const ek=r.toFixed(2)+L.toFixed(2);
    add(modGeo('egT'+ek,()=>{const P=[];for(let k=0;k<12;k++){const a=k/12*TAU;P.push(T_(new THREE.BoxGeometry(r*.24,.014,r*.34),Math.cos(a)*r*.68,Math.sin(a)*r*.68,-L/2-.06,-.28*Math.sin(a+Math.PI/2)*0,0,a+Math.PI/2))}
      for(let k=0;k<14;k++){const a=k/14*TAU+.1;P.push(T_(new THREE.BoxGeometry(.016,r*.2,L*.2),Math.cos(a)*r*1.02,Math.sin(a)*r*1.02,-L*.26,0,0,a-Math.PI/2))}
      for(let k=0;k<9;k++){const a=k/9*TAU;P.push(T_(new THREE.BoxGeometry(r*.62,.012,r*.16),Math.cos(a)*r*.38,Math.sin(a)*r*.38,L/2-.07,.5,0,a))}
      P.push(T_(new THREE.ConeGeometry(r*.2,r*.3,12),0,0,L/2-.04,Math.PI/2));
      for(const sx of[-1,1])P.push(T_(new THREE.BoxGeometry(.012,r*.12,L*.44),sx*r*.99,0,L*.08));return mgeo(P)}),tm,0,0,0,0,0,0,g);
    add(modGeo('egN'+ek,()=>{const P=[T_(new THREE.BoxGeometry(r*.14,.012,L*.42),0,r*1.0,L*.05)];for(const z of[-.06,.06])P.push(T_(new THREE.BoxGeometry(.006,r*.5,.012),r*1.0,0,L*.25+z,0,0,0));return mgeo(P)}),nm,0,0,0,0,0,0,g);
    if(flame&&thr){const w=new V3(0,0,-L/2-.02);g.updateMatrix();w.applyMatrix4(g.matrix);if(par!==body){par.updateMatrix();w.applyMatrix4(par.matrix)}thr.push([w.x,w.y,w.z,r*.78])}
    return g};
  const pylon=(a,b,w,m=pm)=>{const d=b.clone().sub(a),L=d.length();const g=plateGeo([[-w/2,0],[w/2,0],[w*.32,L],[-w*.32,L]],.06,.01);g.rotateY(Math.PI/2);const o=new THREE.Mesh(g,m);o.position.copy(a);o.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());o.castShadow=true;body.add(o);return o};
  const one=id=>{
    if(id==='spl'||id==='gt'||id==='dbl'){
      const z=rear+Lz*(id==='spl'?.16:.13),span=Math.min(W*(id==='spl'?.78:.95),3.4),ch=id==='spl'?.46:.6,mx=span*.28;
      const s0=seatTop(-mx,z),s1=seatTop(mx,z),sy=Math.max(s0??top-.15,s1??top-.15),hgt=id==='spl'?.2:.3,wy=sy+hgt;
      const wg=new THREE.Group();wg.position.set(0,wy,z);wg.rotation.x=-.14;body.add(wg);
      add(modGeo('w'+id+span.toFixed(2),()=>wingGeo(span,ch,.085,id==='spl'?.06:.1,.82)),pm,0,0,0,0,0,0,wg);
      add(new THREE.BoxGeometry(span*.92,.018,.03),nm,0,.012,-ch/2+.01,0,0,0,wg);
      add(modGeo('wgT'+id+span.toFixed(2),()=>{const P=[];for(const z of[-.08,.1])P.push(T_(new THREE.BoxGeometry(span*.86,.008,.012),0,.083,z));for(const sx of[-1,1]){P.push(T_(new THREE.BoxGeometry(.012,.008,ch*.6),sx*span*.18,.083,0));P.push(T_(new THREE.CylinderGeometry(.022,.022,.14,8),sx*span*.3,-.06,-.12,.6));P.push(T_(new THREE.BoxGeometry(span*.14,.02,ch*.22),sx*span*.33,-.01,-ch*.42,-.25))}return mgeo(P)}),tm,0,0,0,0,0,0,wg);
      add(modGeo('wgN'+span.toFixed(2),()=>{const P=[];for(const sx of[-1,1])P.push(T_(new THREE.BoxGeometry(.24,.012,.02),sx*.1,.088,.06,0,sx*.6));return mgeo(P)}),nm,0,0,0,0,0,0,wg);
      if(id==='dbl'){const w2=new THREE.Group();w2.position.set(0,.2,-.2);w2.rotation.x=-.32;wg.add(w2);add(modGeo('w2'+span.toFixed(2),()=>wingGeo(span*.92,ch*.62,.06,.08,.85)),pm,0,0,0,0,0,0,w2);add(new THREE.BoxGeometry(span*.85,.015,.025),nm,0,.01,-ch*.31+.01,0,0,0,w2)}
      if(id!=='spl')for(const sx of[-1,1]){const ep=add(modGeo('ep'+id,()=>plateGeo([[-.5,-.16],[.42,-.1],[.36,id==='dbl'?.46:.26],[-.18,id==='dbl'?.5:.3],[-.52,.08]],.03,.01)),pm,sx*(span/2+.02),0,0,0,Math.PI/2,0,wg);ep.scale.setScalar(ch*1.05);add(new THREE.BoxGeometry(.012,.02,ch*1.1),nm,sx*(span/2+.045),(id==='dbl'?.5:.3)*ch*1.05-.01,-.02,0,0,0,wg)}
      wg.updateMatrixWorld(true);body.updateMatrixWorld(true);
      for(const[sx,sy0]of[[-1,s0],[1,s1]]){const base=new V3(sx*mx,(sy0??top-.15)-.02,z+.04),tip=new V3(sx*mx,wy-.03,z-.02);const st=pylon(base,tip,.2,pm);add(new THREE.BoxGeometry(.02,Math.max(.05,tip.y-base.y)*.7,.02),nm,sx*mx+sx*.035,(base.y+tip.y)/2,z+.06);add(modGeo('foot',()=>new THREE.CylinderGeometry(.09,.12,.06,12)),cm,sx*mx,base.y+.01,z+.02)}}
    if(id==='fin'){const z=rear+Lz*.3;for(const sx of[-1,1]){const s=seatSide(sx,yc,z)||{x:sx*W/2,y:yc};const g=new THREE.Group();g.position.set(s.x-sx*.03,s.y,z);g.rotation.z=-sx*1.05;body.add(g);
        const rc=Lz*.34,tc=Lz*.12,sp=.85,sw=.32;add(modGeo('fin'+Lz.toFixed(2),()=>{const gg=plateGeo([[0,0],[rc,0],[rc-sw+tc*.1,sp],[rc-sw-tc,sp*.96],[-.05,.12]],.045,.016);gg.rotateY(-Math.PI/2);return gg}),pm,0,0,-rc*.45,0,0,0,g);
        bar(new V3(0,.02,rc*.55),new V3(0,sp,rc*.55-sw+tc*.1),.014,nm,6,g);
        add(new THREE.CylinderGeometry(.035,.035,tc*1.1,8).rotateX(Math.PI/2),tm,0,sp-.02,rc*.55-sw-tc*.45,0,0,0,g);
        add(modGeo('finb',()=>new THREE.SphereGeometry(.05,10,8)),nm,0,sp-.02,rc*.55-sw+tc*.15,0,0,0,g);
        add(modGeo('finV'+Lz.toFixed(2),()=>{const P=[];for(const x of[-.04,.04])for(let k=0;k<4;k++)P.push(T_(new THREE.BoxGeometry(.012,.035,rc*.22),x,.14+k*.075,rc*.08-k*.06));P.push(T_(new THREE.BoxGeometry(.09,.06,rc*.55),0,.02,rc*.05));return mgeo(P)}),tm,0,0,0,0,0,0,g);
        add(modGeo('finS'+Lz.toFixed(2),()=>{const gg=plateGeo([[0,0],[rc*.42,0],[rc*.2,sp*.38],[rc*.02,sp*.36]],.03,.01);gg.rotateY(-Math.PI/2);return gg}),pm,sx*0+.0,0,-rc*.5,0,0,.55,g)}}
    if(id==='gun'){const z=front-Lz*.33,L=Lz*.36;for(const sx of[-1,1]){const s=seatSide(sx,bot+H*.32,z)||{x:sx*W*.4,y:bot+H*.32};const x=s.x+sx*.15,y=s.y-.02;
        add(modGeo('gunh',()=>{const gg=plateGeo([[-.1,-.08],[.1,-.08],[.12,.04],[.05,.1],[-.08,.1],[-.12,.02]],.38,.03);return gg}),pm,x-sx*.02,y,z,0,0,0);add(modGeo('gunh2',()=>new THREE.BoxGeometry(.2,.03,.3)),tm,x-sx*.02,y+.1,z-.02);
        add(modGeo('gunb'+L.toFixed(2),()=>latheZ([[.07,0],[.07,L*.25],[.058,L*.28],[.05,L*.6],[.062,L*.63],[.062,L*.7],[.045,L*.72],[.045,L*.9],[.07,L*.92],[.07,L],[.035,L],[.035,L*.96],[0,L*.95]],16)),cm,x,y+.01,z-.12);
        for(const k of[.12,.2])add(modGeo('gunv',()=>new THREE.BoxGeometry(.16,.01,.02)),tm,x,y+.01,z-.12+L*.92+k*.1);
        add(modGeo('gunn',()=>new THREE.TorusGeometry(.066,.012,6,16)),nm,x,y+.01,z-.12+L*.66);
        add(modGeo('gunG'+L.toFixed(2),()=>{const P=[];for(let k=0;k<5;k++)P.push(T_(new THREE.TorusGeometry(.064,.014,6,16),0,0,L*(.3+k*.055)));P.push(T_(new THREE.BoxGeometry(.13,.1,.2),0,.13,-.08));P.push(T_(new THREE.CylinderGeometry(.03,.03,.16,8),0,.06,L*.22,Math.PI/2));return mgeo(P)}),tm,x,y+.01,z-.12);
        add(modGeo('gunS',()=>new THREE.SphereGeometry(.03,8,6)),nm,x+sx*.08,y+.08,z+.14);
        add(new THREE.BoxGeometry(.02,.02,.42),nm,x+sx*.13,y+.03,z);
        add(new THREE.BoxGeometry(Math.abs(x-s.x)+.06,.1,.26),tm,(x+s.x)/2,y,z)}}
    if(id==='pod'){const z=rear+Lz*.4,r=.21,L=Lz*.44;for(const sx of[-1,1]){const s=seatSide(sx,yc,z)||{x:sx*W/2,y:yc};const cx=s.x+sx*(r+.2),cy=s.y+.04;
        engine(r,L,cx,cy,z);const a=new V3(s.x-sx*.04,cy,z+.05),b=new V3(cx-sx*r*.6,cy,z+.05);
        const py=add(modGeo('podp',()=>{const gg=plateGeo([[0,-.3],[1,-.36],[1,.16],[0,.3]],.07,.012);gg.rotateX(Math.PI/2);return gg}),pm,a.x,cy,z+.02);py.scale.set(sx*Math.max(.05,Math.abs(b.x-a.x)),1,L);
        add(new THREE.BoxGeometry(Math.abs(b.x-a.x),.012,.02),nm,(a.x+b.x)/2,cy+.045,z+.05);
        bar(new V3(a.x,cy-.12,z-L*.2),new V3(cx,cy-r*.7,z-L*.12),.025,cm,8);bar(new V3(a.x,cy-.1,z+L*.18),new V3(cx,cy-r*.75,z+L*.1),.018,tm,6)}}
    if(id==='shark'){const z=rear+Lz*.22,y0=seatTop(0,z+Lz*.12)??top,b=Lz*.36,h=.62;
      const g=new THREE.Group();g.position.set(0,y0-.03,z);body.add(g);
      add(modGeo('shk'+b.toFixed(2),()=>{const s=new THREE.Shape();s.moveTo(b,0);s.bezierCurveTo(b*.62,h*.25,b*.1,h*.72,-b*.2,h);s.bezierCurveTo(-b*.08,h*.62,-b*.02,h*.3,-b*.1,0);s.lineTo(b,0);const gg=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelThickness:.025,bevelSize:.02,bevelSegments:3,curveSegments:16});gg.translate(0,0,-.025);gg.rotateY(-Math.PI/2);return gg}),pm,0,0,0,0,0,0,g);
      const cv=new THREE.CubicBezierCurve3(new V3(0,.02,b),new V3(0,h*.25,b*.62),new V3(0,h*.72,b*.1),new V3(0,h,-b*.2));add(new THREE.TubeGeometry(cv,24,.013,6),nm,0,0,0,0,0,0,g);
      add(new THREE.BoxGeometry(.11,.04,b*1.05),tm,0,.01,b*.45,0,0,0,g);
      add(modGeo('shV'+b.toFixed(2),()=>{const P=[];for(const x of[-.05,.05])for(let k=0;k<5;k++)P.push(T_(new THREE.BoxGeometry(.012,.025,b*.16),x,.09+k*.022,b*.2-k*.02));return mgeo(P)}),tm,0,0,0,0,0,0,g);
      add(modGeo('shL',()=>new THREE.SphereGeometry(.035,8,6)),nm,0,h-.02,-b*.18,0,0,0,g)}
    if(id==='blade'){const n=noseAt(),zb=n.z-Lz*.32,yb=(botAt(0,n.z-Lz*.2)??bot)+.015,w=Math.min(W*.42,1.1),L=Lz*.42;
      const g=new THREE.Group();g.position.set(0,yb,zb);body.add(g);
      add(modGeo('bld'+w.toFixed(2),()=>{const gg=plateGeo([[-w,0],[-w*.8,L*.3],[-.08,L],[.08,L],[w*.8,L*.3],[w,0],[w*.3,L*.12],[0,L*.2],[-w*.3,L*.12]],.035,.014);gg.rotateX(Math.PI/2);return gg}),tm,0,0,0,0,0,0,g);
      for(const sx of[-1,1]){bar(new V3(sx*w*.8,.02,L*.3),new V3(sx*.08,.02,L),.012,nm,6,g);add(new THREE.BoxGeometry(.04,.1,L*.3),pm,sx*w*.5,.06,L*.28,0,0,0,g)}}
    if(id==='delta'){const z=rear+Lz*.12,span=Math.min(W*1.2,3.6),ch=Lz*.34,mx=span*.2,s0=seatTop(-mx,z+.1),s1=seatTop(mx,z+.1),sy=Math.max(s0??top-.15,s1??top-.15),wy=sy+.32;
      const wg=new THREE.Group();wg.position.set(0,wy,z);wg.rotation.x=-.08;body.add(wg);add(modGeo('dlt'+span.toFixed(2),()=>wingGeo(span,ch,.09,ch*.55,.35,.06)),pm,0,0,0,0,0,0,wg);
      for(const sx of[-1,1]){const wl=add(modGeo('dwl',()=>plateGeo([[-.22,0],[.1,0],[-.06,.34],[-.2,.36]],.03,.01)),pm,sx*span/2,.06,-ch*.55*.8-.05,0,Math.PI/2,-sx*.25,wg);wl.scale.setScalar(1.2);bar(new V3(sx*span*.08,.05,.1),new V3(sx*span*.48,.07,-ch*.55+.02),.012,nm,6,wg)}
      for(const[sx,sy0]of[[-1,s0],[1,s1]])pylon(new V3(sx*mx,(sy0??top-.15)-.02,z+.12),new V3(sx*mx*.85,wy-.04,z),.22,pm)}
    if(id==='cell'){const z0=rear+Lz*.28;for(const sx of[-1,1]){const s=seatSide(sx,yc+.05,z0+Lz*.17)||{x:sx*W/2,y:yc};const x=s.x+sx*.17;
        add(new THREE.BoxGeometry(.08,.08,Lz*.56),tm,s.x+sx*.03,s.y-.12,z0+Lz*.17);
        for(let k=0;k<3;k++){const z=z0+Lz*(k*.17);add(modGeo('celb',()=>new THREE.CylinderGeometry(.14,.14,.4,16)),pm,x,s.y+.02,z,0,0,0);add(modGeo('celg',()=>new THREE.CylinderGeometry(.11,.11,.3,16)),gl,x,s.y+.02,z);add(modGeo('celn',()=>new THREE.TorusGeometry(.142,.016,6,20)),nm,x,s.y+.02+(k%2?.08:-.08),z,Math.PI/2,0,0);add(modGeo('celc',()=>new THREE.CylinderGeometry(.09,.12,.06,16)),cm,x,s.y+.25,z)}}}
    if(id==='ram'){const n=noseAt(),w=Math.min(W*.55,1.3),L=Lz*.2;const g=new THREE.Group();g.position.set(0,n.y-.06,n.z-L*.55);body.add(g);
      add(modGeo('ram'+w.toFixed(2),()=>{const gg=plateGeo([[-w,0],[w,0],[w*.55,L*.7],[0,L*1.05],[-w*.55,L*.7]],.12,.04);gg.rotateX(Math.PI/2);gg.translate(0,.08,0);return gg}),pm,0,0,0,0,0,0,g);
      for(const sx of[-1,1]){bar(new V3(sx*w*.55,.24,L*.7),new V3(0,.24,L*1.05),.016,nm,6,g);add(new THREE.BoxGeometry(.05,.16,L*.6),pm,sx*w*.42,.2,L*.45,0,sx*.45,0,g)}}
    if(id==='scoop'){const z=front-Lz*.36;for(const sx of[-1,1]){const x=sx*W*.17,y=(seatTop(x,z)??top)-.05;
        add(modGeo('scp',()=>latheZ([[.13,-.32],[.17,-.1],[.2,.08],[.215,.14],[.19,.16],[.15,.12],[.11,-.2],[.06,-.3]],20)),pm,x,y+.12,z);
        add(modGeo('scpn',()=>new THREE.TorusGeometry(.2,.018,6,20)),nm,x,y+.12,z+.15);add(modGeo('scpi',()=>new THREE.CircleGeometry(.12,16)),tm,x,y+.12,z+.02)}}
    if(id==='lance'){const n=noseAt(),L=Lz*.55;
      add(modGeo('lnc'+L.toFixed(2),()=>latheZ([[.16,0],[.16,L*.08],[.12,L*.12],[.09,L*.5],[.06,L*.8],[.03,L*.95],[0,L]],16)),cm,0,n.y,n.z-L*.12);
      for(let k=0;k<3;k++)add(modGeo('lncr'+k,()=>new THREE.TorusGeometry(.13-k*.025,.016,6,20)),nm,0,n.y,n.z-L*.12+L*(.2+k*.17));
      add(new THREE.CylinderGeometry(.018,.018,L*.6,6).rotateX(Math.PI/2),nm,0,n.y,n.z+L*.45)}
    if(id==='twin'||id==='nitro'||id==='warp'){const z=rear+Lz*.12;
      if(id==='warp'){const r=.3,L=Lz*.4,y0=seatTop(0,z+L*.2)??top;const cy=y0+r*.95;engine(r,L,0,cy,z+L*.1);pylon(new V3(0,y0-.02,z+L*.25),new V3(0,cy-r*.8,z+L*.2),.5,pm);const g=new THREE.Group();g.position.set(0,cy,z+L*.1-L/2-.1);for(let j=0;j<3;j++){const q=new THREE.Mesh(new THREE.TorusGeometry(r*1.25+j*.1,.02,6,28),nm);q.position.z=-j*.22;g.add(q)}body.add(g);spin.push([g,'z',3])}
      else{const r=id==='twin'?.17:.15,L=Lz*.36;for(const sx of[-1,1]){const x=sx*W*.26,y0=seatTop(x,z+L*.25)??top,cy=y0+r*.9;engine(r,L,x,cy,z+L*.08);pylon(new V3(x,y0-.02,z+L*.28),new V3(x,cy-r*.8,z+L*.2),.36,pm);
        if(id==='nitro'){const tk=add(modGeo('ntk',()=>new THREE.CapsuleGeometry(.075,L*.5,6,14).rotateX(Math.PI/2)),gl,x+sx*(r+.04),cy+r*.5,z+L*.12);for(const k of[-.2,.2])add(modGeo('ntb',()=>new THREE.TorusGeometry(.08,.012,6,14)),cm,tk.position.x,tk.position.y,tk.position.z+k*L*.5);add(new THREE.CylinderGeometry(.06,.06,L*.48,10).rotateX(Math.PI/2),nm,tk.position.x,tk.position.y,tk.position.z)}}}}
    // ---- light / holo modules : compact, fixés sur la coque
    const zc=(rear+front)/2,mast=(x,z,h,r=.022)=>{const y=seatTop(x,z)??top;add(modGeo('mst'+h.toFixed(2),()=>latheZ0([[r*2.2,0],[r*1.6,.03],[r,.05],[r,h-.02],[r*1.5,h]],10).rotateX(-Math.PI/2)),cm,x,y-.02,z);add(modGeo('mstb',()=>new THREE.CylinderGeometry(.07,.09,.035,14)),tm,x,y-.005,z);return y-.02+h};
    if(id==='ant')for(const sx of[-1,1]){const x=sx*W*.12,z=rear+Lz*.3,y=(seatTop(x,z)??top)-.015;const g=new THREE.Group();g.position.set(x,y,z);body.add(g);
      add(modGeo('antb',()=>latheZ([[.05,-.09],[.06,-.05],[.06,.06],[.035,.1]],12)),tm,0,.02,0,0,0,0,g);
      add(modGeo('antB',()=>{const gg=plateGeo([[-.08,0],[.06,0],[-.14,.34],[-.2,.34]],.016,.006);gg.rotateY(-Math.PI/2);gg.translate(.008,0,0);return gg}),pm,0,.03,0,0,0,sx*.12,g);
      add(modGeo('antL',()=>{const P=[T_(new THREE.BoxGeometry(.006,.008,.2),0,0,0,-1.28)];return mgeo(P)}),nm,sx*.012,.19,-.08,0,0,sx*.12,g);
      add(modGeo('antT',()=>new THREE.SphereGeometry(.022,10,8)),nm,sx*.03,.37,-.17,0,0,0,g)}
    if(id==='halo'){const y=(seatTop(0,zc+Lz*.08)??top)+.2,r=Math.min(W*.15,.34);const g=new THREE.Group();g.position.set(0,y,zc+Lz*.08);body.add(g);
      const a=new THREE.Mesh(new THREE.TorusGeometry(r,.014,8,56),nm);a.rotation.x=Math.PI/2;g.add(a);const b=new THREE.Mesh(new THREE.TorusGeometry(r*.78,.006,6,48),nm);b.rotation.x=Math.PI/2;b.position.y=.025;g.add(b);
      for(let k=0;k<3;k++){const t=k/3*TAU,d=new THREE.Mesh(modGeo('hld',()=>new THREE.OctahedronGeometry(.028)),nm);d.position.set(Math.cos(t)*r,0,Math.sin(t)*r);g.add(d)}spin.push([g,'y',1.2])}
    if(id==='ring'){const z=rear+Lz*.24,h=mast(0,z,.2,.02);const g=new THREE.Group();g.position.set(0,h+.13,z);body.add(g);
      add(modGeo('rgc',()=>new THREE.IcosahedronGeometry(.055,1)),nm,0,0,0,0,0,0,g);add(modGeo('rgk',()=>latheZ0([[.0,-.09],[.035,-.05],[.035,.05],[0,.09]],10)),cm,0,0,0,0,0,0,g);
      const r1=new THREE.Group(),r2=new THREE.Group();g.add(r1,r2);r1.add(new THREE.Mesh(modGeo('rg1',()=>new THREE.TorusGeometry(.15,.012,8,40)),cm));const n1=new THREE.Mesh(modGeo('rg1n',()=>new THREE.TorusGeometry(.15,.004,6,40)),nm);n1.position.z=.012;r1.add(n1);
      const q=new THREE.Mesh(modGeo('rg2',()=>new THREE.TorusGeometry(.11,.009,8,36)),nm);q.rotation.y=Math.PI/2;r2.add(q);spin.push([r1,'y',1.4]);spin.push([r2,'x',2.1])}
    if(id==='radar'){const z=rear+Lz*.34,h=mast(0,z,.16);const g=new THREE.Group();g.position.set(0,h+.02,z);body.add(g);const d=new THREE.Mesh(modGeo('rdd',()=>new THREE.SphereGeometry(.17,20,8,0,TAU,0,1.05)),pm);d.rotation.x=-1.2;g.add(d);const e=new THREE.Mesh(modGeo('rde',()=>new THREE.TorusGeometry(.148,.01,6,32)),nm);e.rotation.x=-1.2+Math.PI/2;e.position.set(0,.06,-.03);g.add(e);const f=new THREE.Mesh(modGeo('rdf',()=>new THREE.CylinderGeometry(.006,.006,.14,6)),cm);f.rotation.x=-1.2+Math.PI/2;f.position.set(0,.06,.05);g.add(f);spin.push([g,'y',2.2])}
    if(id==='prism')for(let k=0;k<3;k++){const z=rear+Lz*(.3+k*.12),y=seatTop(0,z)??top,sc=1-k*.18;add(modGeo('prb',()=>new THREE.CylinderGeometry(.05,.07,.04,6)),tm,0,y,z);const o=add(modGeo('prc',()=>new THREE.OctahedronGeometry(.09,0)),k%2?gl:nm,0,y+.13*sc,z);o.scale.set(.45*sc,1.4*sc,.8*sc)}
    if(id==='phase'){const z=rear+Lz*.27,h=mast(0,z,.18);const g=new THREE.Group();g.position.set(0,h+.12,z);body.add(g);g.add(new THREE.Mesh(modGeo('phc',()=>new THREE.IcosahedronGeometry(.05,0)),nm));for(const a of[0,1.05,2.1]){const r=new THREE.Mesh(modGeo('phr',()=>new THREE.TorusGeometry(.12,.006,6,36)),nm);r.rotation.set(Math.PI/2,a,0);g.add(r)}spin.push([g,'y',1.6])}
    if(id==='mag1'){const z=rear+Lz*.22,h=mast(0,z,.12);const g=new THREE.Group();g.position.set(0,h+.12,z);body.add(g);const u=new THREE.Mesh(modGeo('mgu',()=>new THREE.TorusGeometry(.1,.032,10,24,Math.PI)),pm);u.rotation.z=Math.PI;g.add(u);for(const sx of[-1,1]){const t=new THREE.Mesh(modGeo('mgt',()=>new THREE.CylinderGeometry(.034,.034,.05,12)),nm);t.position.set(sx*.1,.02,0);g.add(t)}}
    if(id==='mag2'){const z=rear+Lz*.3,h=mast(0,z,.14);const g=new THREE.Group();g.position.set(0,h+.1,z);body.add(g);g.add(new THREE.Mesh(modGeo('m2c',()=>new THREE.IcosahedronGeometry(.06,0)),nm));for(let k=0;k<3;k++){const a=k/3*TAU,o=new THREE.Mesh(modGeo('m2o',()=>new THREE.SphereGeometry(.025,8,6)),nm);o.position.set(Math.cos(a)*.17,0,Math.sin(a)*.17);g.add(o)}const r=new THREE.Mesh(modGeo('m2r',()=>new THREE.TorusGeometry(.17,.006,6,40)),nm);r.rotation.x=Math.PI/2;g.add(r);spin.push([g,'y',2.5])}
    if(id==='vx2'){const z=rear+Lz*.28,h=mast(0,z,.12);const g=new THREE.Group();g.position.set(0,h+.1,z);body.add(g);g.add(new THREE.Mesh(modGeo('vxc',()=>new THREE.CylinderGeometry(.1,.1,.04,6).rotateX(Math.PI/2)),nm));const f=new THREE.Mesh(modGeo('vxf',()=>new THREE.TorusGeometry(.13,.014,6,6)),pm);g.add(f);spin.push([g,'y',1.8])}
    if(id==='drone'){const g=new THREE.Group();g.position.set(0,top+.1,zc);body.add(g);for(const a of[0,Math.PI]){const d=new THREE.Group();d.position.set(Math.cos(a)*W*.62,0,Math.sin(a)*W*.62);d.add(new THREE.Mesh(modGeo('drb',()=>new THREE.OctahedronGeometry(.075)),pm),new THREE.Mesh(modGeo('dre',()=>new THREE.OctahedronGeometry(.04)),nm));const rn=new THREE.Mesh(modGeo('drr',()=>new THREE.TorusGeometry(.1,.005,6,24)),nm);rn.rotation.x=Math.PI/2;d.add(rn);g.add(d)}spin.push([g,'y',1.6])}};
  const LIGHT={ant:1,halo:1,ring:1,radar:1,prism:1,phase:1,mag1:1,mag2:1,vx2:1,drone:1},C0=new V3(0,yc,(rear+front)/2);
  const shrink=(id,n0,t0)=>{if(LIGHT[id])return;const sc=.58,nw=body.children.slice(n0);if(!nw.length)return;body.updateMatrixWorld(true);const inv=body.matrixWorld.clone().invert(),bb=new THREE.Box3(),tb=new THREE.Box3();for(const o of nw){tb.setFromObject(o).applyMatrix4(inv);bb.union(tb)}
    const an=C0.clone().clamp(bb.min,bb.max),g=new THREE.Group();g.position.copy(an);g.scale.setScalar(sc);for(const o of nw){body.remove(o);o.position.sub(an);g.add(o)}body.add(g);
    if(thr)for(let k=t0;k<thr.length;k++){const t=thr[k];t[0]=an.x+(t[0]-an.x)*sc;t[1]=an.y+(t[1]-an.y)*sc;t[2]=an.z+(t[2]-an.z)*sc;t[3]*=sc}};
  for(const id of ids){if(!id)continue;const n0=body.children.length,t0=thr?thr.length:0;one(id);shrink(id,n0,t0)}
  return spin}
const cars=[];let player=null;
function freeObj(o,keep){if(!o)return;o.traverse(x=>{const gm=x.geometry;if(gm&&!keep.has(gm)){keep.add(gm);gm.dispose()}})}
function clearCars(){const keep=new Set([flameGeo]);for(const k in SHIPGEO){const s=SHIPGEO[k];if(s){keep.add(s.g);if(s.lo)keep.add(s.lo)}}
  for(const c of cars){scene.remove(c.v.g);scene.remove(c.v.ug);if(c.v.mk)scene.remove(c.v.mk);for(const f of c.v.fl)scene.remove(f.tr.m);
    try{freeObj(c.v.g,keep);freeObj(c.v.ug,keep);if(c.v.mk)freeObj(c.v.mk,keep);for(const f of c.v.fl)freeObj(f.tr.m,keep);if(c.v.ug&&c.v.ug.material&&c.v.ug.material.isShaderMaterial)c.v.ug.material.dispose()}catch(e){}}cars.length=0;player=null}
let TRY=null;const myLook=()=>({me:1,ugp:(TRY&&TRY.ugp!=null?TRY.ugp:store.ugp)||'hex',lock:(state==='garage'||state==='main')&&!owned(opt.model)&&opt.model<BASEN,paint:(p=>p==='custom'?(TRY&&TRY.cp||store.cpaint||CP0):p)(TRY&&TRY.paint!=null?TRY.paint:store.paint||'base'),patc:(TRY&&TRY.patc!==undefined?TRY.patc:store.patc)||null,fs:TRY&&TRY.fs!=null?TRY.fs:store.fstyle||'plasma',pat:TRY&&TRY.pat!=null?TRY.pat:store.pat||'none',mods:{...(store.mods||{}),...(TRY&&TRY.mod?{[TRY.mod.s]:TRY.mod.id}:{})},flame:(f=>f===-1||f==null?null:f)(TRY&&TRY.flame!=null?TRY.flame:store.flame),na:neonAnim(TRY&&TRY.color!=null?TRY.color:opt.color)});const myAcc=()=>{const i=TRY&&TRY.color!=null?TRY.color:opt.color;return i?accHex(i):null};
function aiPick(t){const h=t&&t.host!=null?t.host:Math.min(9,Math.max(0,raceTracks.indexOf(t)));const L=[h];for(let d=1;L.length<9&&d<16;d++){for(const m of[h-d,h+d])if(m>=0&&m<16&&L.length<9)L.push(m)}return L}
function makeCars(only){clearCars();
  const aiModels=aiPick(TR).filter(m=>m!==opt.model);
  const tot=only?1:(LITE?Math.min(opt.rivals,3):opt.rivals)+1,pi=Math.min(4,tot-1);for(let n=0;n<tot;n++){const me=n===pi,k=n>pi?n-1:n,model=me?opt.model:aiModels[k],tm=PRIS?((n%2)===(pi%2)?'b':'r'):null,g0=tm?(tm==='b'?'#2b8cff':'#ff2b3c'):me&&myAcc()?myAcc():MODELS[model].glow,col=[g0,g0];
    const c={team:tm,name:me?'Toi':(model<16?PILOTS[PORDER[model]].n:AINAMES[k]),col,model,st:me?playerStats(model):aiStats(model),bon:me&&solo()?cfgBon(model):null,v:buildShip(col,model,me&&model===CI,me?myLook():null),me,skill:me?1:DIFF[opt.diff].k*rnd(.985,1.015)*(NET.on?1:(TR.ai||1)*aiScale(model))*(!me&&TR.host===model&&!ARENA?1.035:1),pos:new V3(),q:new THREE.Quaternion()};c.vb=[col,model,me&&model===CI,me?myLook():null];if(!me&&TR.host===model&&!ARENA)c.name+=' ★';cars.push(c);if(me)player=c}fixShips();try{const used=new Set(cars.map(c=>c.model));for(const k in SHIPGEO){const s=SHIPGEO[k];if(s&&s.tex&&!used.has(+k))for(const t of Object.values(s.tex))if(t&&t.isTexture)t.dispose()}}catch(e){}}
function resetCars(){cars.forEach((c,n)=>{const row=Math.floor(n/2),side=n%2?1:-1;
  Object.assign(c,{s:ws(-16-row*10-(n%2)*4),lat:side*4.5,dh:0,spd:0,steer:0,h:0,vh:0,lap:0,item:null,item2:null,item3:null,roll:0,hold:0,think:1,jamT:0,hitT:0,spinT:0,shieldT:0,boostT:0,slowT:0,gunT:0,gunCD:0,trickT:0,trickDone:false,air:false,fin:false,ftime:0,rank:n+1,laneGoal:side*4.5,laneT:rnd(1,3),wob:0,laps:[],lapStart:0,hitDur:1.3,spinDur:1.1,bump:0,en:100,dead:0,obsCD:0,inv:0,kills:0,deaths:0,lastBy:null,lastByT:-99,goal:null,tgtT:0,stuckT:0,wallT:0});
  if(ARENA){const sp=SPAWNS()[n%8];c.s=sp.s;c.lat=sp.lat;c.dh=sp.dh;c.laneGoal=0}
  placeCar(c,0);c.v.g.visible=true})}
function placeCar(c,t){if(c.v.spin&&c.v.spin.length)for(const[o,a,r]of c.v.spin)o.rotation[a]=t*.001*r;surfAt(c.s,c.lat,.75+c.h+Math.sin(t*.003+c.rank)*.06,c.pos);orientSurf(c.s,c.dh,c.lat,c.q)}

// ================= WEAPONS =================
const projs=[],hazards=[];
const rocketGeo={b:new THREE.CylinderGeometry(.17,.17,1.3,10).rotateX(Math.PI/2),n:new THREE.ConeGeometry(.17,.45,10).rotateX(Math.PI/2).translate(0,0,.87)};
const RKG={};function rkGeo(){if(RKG.b)return RKG;const lz=(prof,seg)=>{const g=new THREE.LatheGeometry(prof.map(([r,y])=>new THREE.Vector2(Math.max(.001,r),y)),seg);g.rotateX(Math.PI/2);return g};
  RKG.b=lz([[0,-.75],[.13,-.74],[.17,-.62],[.18,-.3],[.18,.35],[.16,.55],[.12,.68]],14);RKG.n=lz([[.12,.66],[.09,.86],[.04,.98],[0,1.02]],12);RKG.r=new THREE.TorusGeometry(.19,.028,6,16);RKG.nz=lz([[.1,-.95],[.15,-.82],[.13,-.74],[.06,-.74]],12);
  const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.38,-.28),new THREE.Vector2(.38,-.42),new THREE.Vector2(0,-.38)]);RKG.f=new THREE.ExtrudeGeometry(sh,{depth:.025,bevelEnabled:false});RKG.f.rotateY(-Math.PI/2);
  RKG.t=new THREE.ConeGeometry(.16,2.6,10,1,true).rotateX(-Math.PI/2).translate(0,0,-2.15);return RKG}
const RKM={};function rkMat(col){return RKM[col]||(RKM[col]={n:new THREE.MeshBasicMaterial({color:hdr(col,3.2)}),r:new THREE.MeshBasicMaterial({color:hdr(col,4.5)}),f:new THREE.MeshBasicMaterial({color:hdr(col,2)}),t:new THREE.MeshBasicMaterial({color:hdr(col,2.2),transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),g:new THREE.SpriteMaterial({map:glowTex,color:hdr(col,5),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false})})}
function mkRocket(hom){const G=rkGeo(),col=hom?0xff2bd6:0x00e5ff,M=rkMat(col),g=new THREE.Group();g.add(new THREE.Mesh(G.b,shipMats().chrome),new THREE.Mesh(G.n,M.n),new THREE.Mesh(G.nz,shipMats().dark));
  for(const z of[-.42,.3]){const r=new THREE.Mesh(G.r,M.r);r.position.z=z;g.add(r)}
  for(let k=0;k<4;k++){const w=new THREE.Group();w.rotation.z=k*Math.PI/2+Math.PI/4;const f=new THREE.Mesh(G.f,M.f);f.position.set(0,.16,-.35);w.add(f);g.add(w)}
  const tr=new THREE.Mesh(G.t,M.t);g.add(tr);const gl=new THREE.Sprite(M.g);gl.position.z=-1;gl.scale.setScalar(2.2);g.add(gl);scene.add(g);return g} const laserG=new THREE.BoxGeometry(.07,.07,3.2),laserM=new THREE.MeshBasicMaterial({color:hdr(0xffffff,6)}),boltGG=new THREE.BoxGeometry(.32,.32,4.2),boltGM=new THREE.MeshBasicMaterial({color:hdr(0x00e5ff,2.2),transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false});
function mkBolt(){const g=new THREE.Group();g.add(new THREE.Mesh(laserG,laserM),new THREE.Mesh(boltGG,boltGM));return g}
function muzzle(c,col,k=1){const p=c.pos,f=_fw0.set(0,0,1).applyQuaternion(c.q),x=p.x+f.x*2.8,y=p.y+f.y*2.8+.5,z=p.z+f.z*2.8;emit(true,x,y,z,{life:.08,s0:2.6*k,s1:1.2*k,c:0xffffff,i:2.5});for(let n=0;n<Math.round(6*k);n++)emitPx(x,y,z,{vx:f.x*20+rnd(-6,6),vy:rnd(-2,5),vz:f.z*20+rnd(-6,6),life:rnd(.15,.3),s0:.35,c:col})}
const plasmaM=new THREE.MeshBasicMaterial({map:glowTex,color:hdr(0xff2bd6,2.2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6});
function addProj(o){projs.push(o);if(o.m)scene.add(o.m);return o}
function fireRocket(c,dl,hom,da=0){const soft=!hom&&(hasMod(c,'ant')||hasMod(c,'radar')),tgt=ARENA?(hom||soft||opt.aim||!c.me?nearestFoe(c,hom?110:soft?100:90,hom?1.3:soft?.8:.55):null):(hom||soft)?cars.find(o=>o.rank===c.rank-1):null,dh=ARENA?c.dh+da:0,cs=Math.cos(dh),sn=Math.sin(dh);addProj({type:'rocket',hom,tgt,owner:c,dh,s:c.s+3*cs+dl*sn,lat:c.lat-3*sn+dl*cs,h:c.h+.7,spd:Math.max(c.spd,0)+70,life:hom?7:3.2,age:0,m:mkRocket(hom),p:new V3(),soft});muzzle(c,hom?0xff2bd6:0x00e5ff,1);sfx('fire')}
const MNG={b:new THREE.CylinderGeometry(.55,.62,.26,6),t:new THREE.CylinderGeometry(.28,.38,.12,12),s:new THREE.ConeGeometry(.07,.3,6),r:new THREE.TorusGeometry(.66,.03,6,30)};
function dropHazard(c,it,s0,l0){const o={type:it,owner:c,s:s0,lat:l0,life:it==='mine'?60:40,arm:.7,r:it==='mine'?2.2:2.8,p:new V3()};o.h=groundAt(o.s,o.lat);
  if(it==='plasma'){o.m=new THREE.Mesh(new THREE.PlaneGeometry(6.6,6.6).rotateX(-Math.PI/2),GEAR.pud||(GEAR.pud=puddleMat()));surfAt(o.s,o.lat,o.h+.08,o.m.position);orientSurf(o.s,0,o.lat,o.m.quaternion);
    const G=gearSet(),k=new THREE.Mesh(G.puck,G.pink);k.scale.setScalar(1.35);k.position.y=.03;o.m.add(k);o.core=k}
  else{const G=gearSet();o.m=new THREE.Group();o.m.add(new THREE.Mesh(G.mine,G.red));o.bulb=new THREE.Mesh(G.mineC,G.red);o.m.add(o.bulb);o.ring=gearDisc(1.75,-.21);o.m.add(o.ring);const bm=new THREE.Mesh(G.col,G.beam);bm.renderOrder=5;o.m.add(bm);o.m.scale.setScalar(1.3);surfAt(o.s,o.lat,o.h+.38,o.m.position);orientSurf(o.s,0,o.lat,o.m.quaternion)}
  scene.add(o.m);hazards.push(o);sfx('drop',player&&c.pos?clamp(1-c.pos.distanceTo(player.pos)/150,.1,1):1);return o}

const PCORE={};const jamGeo=new THREE.IcosahedronGeometry(2.6,1),jamMat=new THREE.MeshBasicMaterial({color:hdr(0xb04bff,2.4),wireframe:true,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false});
function jamFx(o){if(!o.v)return;let m=o.v.g.userData.jam;if(!m){m=new THREE.Group();const a=new THREE.Mesh(jamGeo,jamMat),b=new THREE.Mesh(jamGeo,jamMat);b.scale.setScalar(.8);b.rotation.set(.6,.3,0);m.add(a,b);m.position.y=.7;o.v.g.add(m);o.v.g.userData.jam=m}m.visible=true}
function doJam(c){let any=0;const p=c.pos||new V3();
  {const r=new THREE.Mesh(new THREE.RingGeometry(.9,1,72),new THREE.MeshBasicMaterial({color:hdr(0xb04bff,3),transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));r.position.copy(p);r.position.y+=.6;r.rotation.x=-Math.PI/2;scene.add(r);shocks.push({m:r,t:0,s:4,flat:true})}
  for(const o of cars){if(o===c||o.fin||o.left||o.dead>0)continue;if(ARENA&&Math.hypot(o.s-c.s,o.lat-c.lat)>90)continue;if(o.remote)continue;any++;if(o.shieldT>0){o.shieldT=0;sfx('shield');neonHit(o.pos,0x00e5ff,.8);continue}
    o.jamT=3;o.spd*=.78;o.wob=.4;vectorize(o,.7);jamFx(o);for(let k=0;k<12;k++)emitPx(o.pos.x+rnd(-1.5,1.5),o.pos.y+rnd(.3,1.8),o.pos.z+rnd(-1.5,1.5),{vx:rnd(-4,4),vy:rnd(0,5),vz:rnd(-4,4),life:.6,s0:.35,c:k%2?0xb04bff:0x00e5ff});if(o===player){glitch();msg('SYSTÈMES BROUILLÉS',1100,true);shake=Math.max(shake,.4)}}
  flashA=Math.max(flashA,.4);sfx('zap');if(c===player)msg(any?'BROUILLAGE · '+any+' CIBLE'+(any>1?'S':''):'BROUILLAGE',1000,true,true)}
function latheZ0(prof,seg){const g=new THREE.LatheGeometry(prof.map(([r,y])=>new THREE.Vector2(Math.max(.001,r),y)),seg);g.rotateX(Math.PI/2);return g}
const alphaGeo={b:latheZ0([[0,-1.1],[.2,-1.05],[.28,-.8],[.3,-.2],[.3,.4],[.26,.8],[.16,1.15],[.05,1.35],[0,1.4]],18)};
function mkAlpha(){const g=new THREE.Group(),col=0xffb020;g.add(new THREE.Mesh(alphaGeo.b,shipMats().chrome));
  for(const z of[-.7,.1,.75]){const r=new THREE.Mesh(new THREE.TorusGeometry(.31,.035,6,20),new THREE.MeshBasicMaterial({color:hdr(z>.5?0xff2040:col,4)}));r.position.z=z;g.add(r)}
  const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.55,-.35),new THREE.Vector2(.55,-.55),new THREE.Vector2(0,-.45)]);const fg=new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false});fg.rotateY(-Math.PI/2);
  for(let k=0;k<4;k++){const w=new THREE.Group();w.rotation.z=k*Math.PI/2+Math.PI/4;const f=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:hdr(col,2.2)}));f.rotation.z=-Math.PI/2;f.position.set(0,.22,-.55);w.add(f);g.add(w)}
  const ring=new THREE.Group();for(let k=0;k<3;k++){const t=new THREE.Mesh(new THREE.TorusGeometry(.62+k*.12,.018,6,40),new THREE.MeshBasicMaterial({color:hdr(k%2?0xff2040:col,3),transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));t.rotation.set(k*.9,k*.5,0);ring.add(t)}g.add(ring);g.userData.ring=ring;
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:hdr(col,6),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));gl.position.z=-1.4;gl.scale.setScalar(3.4);g.add(gl);
  const tr=new THREE.Mesh(new THREE.ConeGeometry(.3,4,12,1,true).rotateX(-Math.PI/2).translate(0,0,-3.2),new THREE.MeshBasicMaterial({color:hdr(col,2),transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));g.add(tr);
  g.scale.setScalar(1.25);scene.add(g);return g}
function leaderFor(c){return cars.filter(o=>o!==c&&!o.fin&&!o.left&&!(o.dead>0)).sort((a,b)=>a.rank-b.rank)[0]||null}
function fireAlpha(c){const t=leaderFor(c);if(!t||ARENA){fireRocket(c,0,true);return}
  addProj({type:'rocket',alpha:true,hom:true,tgt:t,owner:c,dh:0,s:ws(c.s+3),lat:c.lat,h:c.h+2.5,spd:Math.max(c.spd,0)+60,life:40,age:0,m:mkAlpha(),p:new V3()});muzzle(c,0xffb020,1.6);sfx('fire');sfx('zap',.5);
  if(c===player)msg('MISSILE ALPHA LANCÉ',1300,false,true);if(t===player){msg('⚠ MISSILE ALPHA EN APPROCHE',1800,true,true);vib(80)}}
function doEmp(c,localOnly){let any=false;for(const o of cars)if((ARENA?o!==c&&Math.hypot(o.s-c.s,o.lat-c.lat)<70:o.rank<c.rank)&&!o.fin&&!(localOnly&&o.remote)&&!o.left){any=true;if(o.remote)continue;if(o.shieldT>0){o.shieldT=0;continue}o.slowT=3.5;o.spinT=.8;o.spinDur=.8;o.spd*=.5;vectorize(o,1);o.item=o.item2||null;o.item2=o.item3||null;o.item3=null;o.roll=0;if(o===player)showItem();for(let k=0;k<10;k++)emit(true,o.pos.x,o.pos.y+1,o.pos.z,{vx:rnd(-6,6),vy:rnd(-2,6),vz:rnd(-6,6),life:.6,s0:2.5,s1:.3,c:0x9ff6ff,i:5})}flashA=.75;sfx('zap');if(c===player&&any)msg('EMP',900,true,true);if(player&&player.slowT===3.5)msg('SURCHARGE EMP',900,true)}
const mkBomb=()=>new THREE.Mesh(new THREE.IcosahedronGeometry(.6,1),new THREE.MeshBasicMaterial({color:hdr(0xff2bd6,3),wireframe:true}));
function fireBullet(c,off=0){const lo=off*(ARENA?1:1);addProj({type:'bullet',owner:c,dh:ARENA?c.dh+rnd(-.025,.025):0,s:c.s+3*(ARENA?Math.cos(c.dh):1)+(ARENA?lo*Math.sin(c.dh):0),lat:c.lat-(ARENA?3*Math.sin(c.dh):0)+rnd(-.15,.15)+(ARENA?lo*Math.cos(c.dh):lo),h:c.h+.5,spd:Math.max(c.spd,0)+160,life:.5,age:0,m:mkBolt()});if(Math.random()<.35)muzzle(c,0x00e5ff,.35);if(Math.random()<.5)sfx('gun',c===player?.6:.15)}
function useItem(c){netCaptureItem(c,()=>useItem0(c))}
function useItem0(c){const it=c.item;c.item=null;c.hold=0;if(c===player&&it)rickyVox('fire');
  switch(it){case'roquette':fireRocket(c,0,false);break;case'triple':fireRocket(c,-2.2,false,-.09);fireRocket(c,0,false);fireRocket(c,2.2,false,.09);break;case'chercheuse':fireRocket(c,0,true);break;
    case'plasma':case'mine':dropHazard(c,it,ARENA?c.s-4*Math.cos(c.dh):ws(c.s-4),ARENA?c.lat+4*Math.sin(c.dh):c.lat);break;
    case'bouclier':c.shieldT=9+(c.me&&solo()?1.5*UP.shd:0)+(hasMod(c,'halo')?2:0);sfx('shield');break;case'turbo':c.boostT=2.4*(hasMod(c,'nitro')?1.4:1);sfx('turbo');break;case'laser':c.gunT=2.4*(hasMod(c,'gun')?1.3:1);break;
    case'emp':doEmp(c,false);break;case'brouillage':doJam(c);break;case'alpha':fireAlpha(c);break;
    case'bombe':addProj({type:'bomb',owner:c,dh:ARENA?c.dh:0,s:c.s+3*(ARENA?Math.cos(c.dh):1),lat:c.lat-(ARENA?3*Math.sin(c.dh):0),h:c.h+1.5,vh:13,spd:Math.max(c.spd,0)+30,life:5,age:0,m:mkBomb(),p:new V3()});sfx('fire');break}
  if(c.item2){c.item=c.item2;c.item2=c.item3||null;c.item3=null;c.roll=0;c.hold=0}if(c===player)showItem()}
function drain(c,v){if(c.dead>0||c.inv>0)return;c.en=Math.max(0,c.en-v);if(c.en<=0){c.dead=2.4;c.spd=0;c.hitT=c.spinT=0;shatter(c,c.col?new THREE.Color(c.col[0]).getHex():0xff2bd6);boom(c.pos,c===player?1:1.4,0xff3030);if(c===player&&!ARENA){msg('VAISSEAU DÉTRUIT',1600,false,true)}onDeath(c)}}
const vib=ms=>{if(!ms||!opt.vib)return;if(GPD.on)gpRumble(ms);if(navigator.vibrate)try{navigator.vibrate(ms)}catch(_){}};
function hit(c,kind,src){if(c===player){HYP.hit=1;c.wasHit=1}if(src===player&&c!==player)hypAdd(.12);if(c.dead>0||c.left)return false;if(src===player&&c!==player)rickyVox('hit');if(c.remote)return kind!=='spin';if(c.fin&&c!==player)return false;if(src&&src!==c){c.lastBy=src;c.lastByT=raceT}
  if(c.shieldT>0&&kind!=='bullet'){c.shieldT=0;sfx('shield');neonHit(c.pos,0x00e5ff,1);return false}
  const arm=c.st.arm;drain(c,SPH?{boom:25,spin:25,bullet:25/6,obst:0}[kind]:(ARENA?{boom:36,spin:14,bullet:4.5,obst:18}:{boom:26,spin:10,bullet:3,obst:18})[kind]/(SPH?1:arm));if(c.dead>0)return true;if(kind==='obst'){const bl=hasMod(c,'blade')||hasMod(c,'ram');c.spinT=0;c.wob=.35;c.spd*=bl?.7:.45;vectorize(c,1);if(c===player&&solo())slowMo=.42;if(c===player){shake=Math.max(shake,.7);msg('COLLISION',800,true)}return true}if(kind==='boom'){vectorize(c,1.1);if(c===player&&solo())slowMo=.5;c.hitDur=1.1/Math.sqrt(arm);c.hitT=c.hitDur;c.vh=3.5;c.spd*=.35+.1*(arm-1);shards(c.pos,0xff2bd6,10,10)}else if(kind==='spin'){if(c.spinT>0)return false;c.spinDur=1.1/Math.sqrt(arm);c.spinT=c.spinDur;c.spd*=.55;vectorize(c,.9);if(c===player&&solo())slowMo=.3}else{c.spd*=1-.14/arm;c.wob=.25}if(hasMod(c,'phase')&&kind!=='bullet')c.inv=Math.max(c.inv||0,1.2);
  if(kind!=='bullet')neonHit(c.pos,kind==='boom'?0xff2bd6:kind==='obst'?0xffc61a:0x00e5ff,kind==='boom'?1.2:.8);
  if(c===player){if(kind!=='bullet')glitch();shake=Math.max(shake,kind==='boom'?1:.35);vib(kind==='boom'?120:kind==='bullet'?0:40);if(kind!=='bullet')msg(kind==='boom'?'TOUCHÉ':kind==='obst'?'IMPACT':'SYSTÈMES BROUILLÉS',900,true)}else if(src===player&&kind!=='bullet')msg(kind==='boom'?'IMPACT':'BROUILLÉ',800,true,true);return true}
const near=(a,b,ds,dl,dh=2.2)=>{let d=ws(a.s-b.s);if(d>L/2)d-=L;return Math.abs(d)<ds&&Math.abs(a.lat-b.lat)<dl&&Math.abs((a.h||0)-(b.h||0))<dh};
const mv=(o,dt)=>{if(ARENA){o.s+=o.spd*Math.cos(o.dh||0)*dt;o.lat-=o.spd*Math.sin(o.dh||0)*dt}else o.s=ws(o.s+o.spd*dt)};
function updProjs(dt){
  for(let n=projs.length-1;n>=0;n--){const o=projs[n];o.age+=dt;o.life-=dt;let dead=o.life<=0;
    if(o.type==='rocket'&&o.alpha){if(!o.tgt||o.tgt.fin||o.tgt.left||o.tgt.dead>0)o.tgt=leaderFor(o.owner);const t=o.tgt;let ds=t?ws(t.s-o.s):999;if(ds>L/2)ds-=L;o.spd=Math.min(o.spd+160*dt,(t?Math.max(t.spd,0):0)+150);o.s=ws(o.s+o.spd*dt);const close=t&&Math.abs(ds)<28;o.lat+=clamp(((close?t.lat:0)-o.lat),-(close?30:8)*dt,(close?30:8)*dt);o.lat=clamp(o.lat,-(LATMAX-.6),LATMAX-.6);o.h=lerp(o.h,groundAt(o.s,o.lat)+(close?.8:3.4),1-Math.exp(-(close?6:3)*dt));
      surfAt(o.s,o.lat,.75+o.h,o.p);o.m.position.copy(o.p);orientSurf(o.s,0,o.lat,o.m.quaternion);if(o.m.userData.ring){o.m.userData.ring.rotation.z+=dt*9;o.m.userData.ring.rotation.x+=dt*3}emit(true,o.p.x,o.p.y,o.p.z,{life:.7,s0:1.4,s1:.15,c:0xffb020,i:3});if(Math.random()<.8)emitPx(o.p.x,o.p.y,o.p.z,{vx:rnd(-4,4),vy:rnd(-1,4),vz:rnd(-4,4),life:.45,s0:.3,c:Math.random()<.5?0xff2040:0xffb020});
      if(t===player&&Math.abs(ds)<160&&(o.wt=(o.wt||0)-dt)<0){o.wt=Math.max(.15,Math.abs(ds)/220);sfx('ui',.6)}
      if(!t){dead=true}else if(Math.abs(ds)<2.8&&Math.abs(t.lat-o.lat)<2.6){hit(t,'boom',o.owner);t.spd*=.2;for(const q of cars)if(q!==t&&q!==o.owner&&near(q,t,9,6,4))hit(q,'spin',o.owner);dead=true;if(t===player)msg('FRAPPÉ PAR LE MISSILE ALPHA',1400,true,true);else if(o.owner===player){msg('LEADER TOUCHÉ !',1300,false,true);badge('alpha')}}
      if(dead){boom(o.p,2.2,0xffb020);boom(o.p,1.2,0xff2040)}}
    else if(o.type==='rocket'){if(ARENA){if(o.tgt&&!(o.tgt.dead>0)){const want=Math.atan2(-(o.tgt.lat-o.lat),o.tgt.s-o.s),tr=o.hom?2.6:1.1;o.dh+=clamp(wrapA(want-o.dh),-tr*dt,tr*dt)}mv(o,dt)}else{if((o.hom||o.soft)&&o.tgt)o.lat+=clamp(o.tgt.lat-o.lat,-(o.hom?12:6)*dt,(o.hom?12:6)*dt);o.s=ws(o.s+o.spd*dt)}o.h=lerp(o.h,groundAt(o.s,o.lat)+.7,1-Math.exp(-8*dt));
      surfAt(o.s,o.lat,.75+o.h,o.p);o.m.position.copy(o.p);orientSurf(o.s,o.dh||0,o.lat,o.m.quaternion);emit(true,o.p.x,o.p.y,o.p.z,{life:.5,s0:.9,s1:.1,c:o.hom?0xff2bd6:0x00e5ff,i:2.5});if(Math.random()<.6)emitPx(o.p.x,o.p.y,o.p.z,{vx:rnd(-3,3),vy:rnd(-1,3),vz:rnd(-3,3),life:.35,s0:.22,c:o.hom?0xff2bd6:0x00e5ff});
      if(ARENA?coverHit(o.s,o.lat,o.h+.6):!inTun(o.s)&&Math.abs(o.lat)>LATMAX-.3)dead=true;for(const c of cars){if(c===o.owner&&o.age<.6)continue;if(near(c,o,2.6,1.9)){hit(c,'boom',o.owner);dead=true;break}}if(dead)boom(o.p,1,o.hom?0xff2bd6:0x00e5ff)}
    else if(o.type==='bullet'){mv(o,dt);surfAt(o.s,o.lat,.75+o.h,o.m.position);orientSurf(o.s,o.dh||0,o.lat,o.m.quaternion);if(ARENA&&coverHit(o.s,o.lat,o.h+.5)){dead=true;sparks(o.m.position,0x9ff6ff,3)}for(const c of cars){if(c===o.owner)continue;if(near(c,o,3,1.6)){hit(c,'bullet',o.owner);neonHit(o.m.position,0x00e5ff,.35);dead=true;break}}}
    else if(o.type==='bomb'){o.vh-=30*dt;o.h+=o.vh*dt;mv(o,dt);if(ARENA&&coverHit(o.s,o.lat,o.h))o.spd=0;surfAt(o.s,o.lat,.75+o.h,o.p);o.m.position.copy(o.p);o.m.rotation.x+=dt*5;o.m.rotation.y+=dt*3;
      if(o.h<=groundAt(o.s,o.lat)+.3&&o.vh<0){dead=true;boom(o.p,1.7,0xff2bd6);for(const c of cars)if(near(c,o,12,9,6))hit(c,'boom',o.owner)}}
    if(dead){scene.remove(o.m);projs.splice(n,1)}}
  for(let n=hazards.length-1;n>=0;n--){const o=hazards[n];o.life-=dt;o.arm-=dt;let dead=o.life<=0;
    if(o.type==='mine'){o.bulb.scale.setScalar(1+.16*Math.sin(performance.now()*.014));o.m.children[0].rotation.y+=dt*2;if(o.ring){o.ring.rotation.z+=dt*3;o.ring.scale.setScalar(1.75*(1+.05*Math.sin(performance.now()*.012)))}}else{if(o.core){o.core.rotation.y+=dt*1.6}}
    if(o.arm<=0)for(const c of cars){if(c.air)continue;if(near(c,o,o.r,o.r)){if(o.type==='mine'){boom(o.m.position,1.2,0xff2040);for(const c2 of cars)if(near(c2,o,5,5))hit(c2,'boom',o.owner);dead=true;break}else if(hit(c,'spin',o.owner))sfx('slip',c===player?1:.3)}}
    for(const p of projs)if(p.type==='rocket'&&o.type==='mine'&&near(p,o,2,2)){dead=true;p.life=0;boom(o.m.position,1,0xff2040)}
    if(dead){scene.remove(o.m);hazards.splice(n,1)}}}
const ITEMS=[['roquette',4,1.4],['chercheuse',.4,3],['triple',.15,3],['plasma',4,.5],['mine',3.2,.5],['bouclier',3,1],['turbo',.8,3.4],['laser',2,2],['emp',0,2.6],['bombe',2,1.5],['brouillage',0,2.6],['alpha',0,0]];
const AW={roquette:4,chercheuse:3,triple:2,plasma:1,mine:2,bouclier:1.5,turbo:.6,laser:3,emp:1,bombe:2,brouillage:.8,alpha:0};
function rollItem(c){const n=cars.length,f=ARENA?.5:Math.pow(clamp((c.rank-1)/Math.max(1,n-1),0,1),.8),last=!ARENA&&!PRIS&&n>=3&&c.rank>=n;let tot=0;const w=ITEMS.map(it=>{let v=ARENA?AW[it[0]]:lerp(it[1],it[2],f);if(it[0]==='alpha')v=last&&!projs.some(o=>o.alpha)?4:0;if(it[0]==='brouillage'&&!ARENA&&f<.34)v=0;if(it[0]==='emp'&&!ARENA&&f<.2)v=0;v=Math.max(0,v);tot+=v;return v});let r=Math.random()*tot;for(let i=0;i<w.length;i++){r-=w[i];if(r<=0)return ITEMS[i][0]}return'roquette'}
const IC=(b)=>`<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`,CY='#00e5ff',MG='#ff2bd6',WH='#eaffff';
const NV=parts=>`<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">${parts.map(([d,c,w=1.4])=>`<path d="${d}" stroke="${c}" stroke-width="${w+2.6}" opacity=".2"/>`).join('')}${parts.map(([d,c,w=1.4,f])=>`<path d="${d}" stroke="${c}" stroke-width="${w}"${f?` fill="${f}"`:''}/>`).join('')}</svg>`,GD='#ffb020',RD='#ff2040',VI='#b04bff';
const ICONS={
roquette:NV([['M13.5 5.5l5-1.5-1.5 5-6 6-3.5-3.5z',WH],['M8 12l-3 .5-1.5 2.5 3.5.5M12 16l-.5 3-2.5 1.5-.5-3.5',CY],['M14.2 8.8a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0-2.2 0',MG,1.2,MG],['M6.5 17.5l-3 3M8.4 18.6l-1.4 1.4M5.4 15.6L4 17',MG]]),
chercheuse:NV([['M14.5 6.5l5-1.5-1.5 5-6 6-3.5-3.5z',MG],['M9 13l-3 .5-1.5 2.5 3.5.5M13 17l-.5 3-2.5 1.5-.5-3.5',WH],['M3 6.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M6.5 1.5v2M6.5 9.5v2M1.5 6.5h2M9.5 6.5h2',CY,1.2]]),
triple:NV([['M12 2.5l2 4h-4zM12 6.5v9',WH],['M4.6 5.2l3.1 3-2.1 1.4zM6.6 8.9l3.6 6.1',CY],['M19.4 5.2l-3.1 3 2.1 1.4zM17.4 8.9l-3.6 6.1',CY],['M7 21c3-1.8 7-1.8 10 0',MG]]),
plasma:NV([['M12 3c3 4.2 5.5 6.6 5.5 9.6a5.5 5.5 0 0 1-11 0C6.5 9.6 9 7.2 12 3z',MG],['M9.6 13.4c.4 1.4 1.4 2.2 2.8 2.3',WH],['M3.5 21c2.5-1.3 14.5-1.3 17 0',CY]]),
mine:NV([['M12 6.5l4.8 2.75v5.5L12 17.5l-4.8-2.75v-5.5z',WH],['M10.4 12a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0',MG,1.2,MG],['M12 2.5V5M12 19v2.5M3.8 7.2l2.1 1.2M18.1 15.6l2.1 1.2M20.2 7.2l-2.1 1.2M5.9 15.6l-2.1 1.2',CY]]),
bouclier:NV([['M12 2.5l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z',CY],['M12 7.5l3.5 2v4L12 15.5l-3.5-2v-4z',WH,1.2],['M11 11.5a1 1 0 1 0 2 0a1 1 0 1 0-2 0',MG,1,MG]]),
turbo:NV([['M3.5 6l6 6-6 6',CY],['M10.5 6l6 6-6 6',WH],['M19.5 7.5v9',MG,1.8]]),
laser:NV([['M2.5 9h12M2.5 15h12',CY],['M14.5 7.5h4l2 2v5l-2 2h-4z',WH],['M21 12h1.5M5 12h5',MG]]),
emp:NV([['M13 2.5l-6 10.5h5l-1 8.5 6-10.5h-5z',WH],['M4.5 8a9 9 0 0 1 3-3.5M19.5 16a9 9 0 0 1-3 3.5',MG],['M3 13.5a9 9 0 0 0 1.2 3.5M21 10.5a9 9 0 0 0-1.2-3.5',CY]]),
bombe:NV([['M4.5 14a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0',WH],['M7.6 12a3.6 3.6 0 0 1 3-2.6',MG],['M15.4 9.6l2.6-2.6',CY],['M19.5 2.5v1.5M19.5 6.5V8M17 5.2h1.5M20.5 5.2H22',MG,1.2]]),
brouillage:NV([['M10.5 12a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0',VI,1.2,VI],['M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4',CY],['M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2',VI],['M3 21l4-4 2 1.5 3-3.5 2 1.5 3-3 4 2',MG,1.2]]),
alpha:NV([['M12 2.5c2.2 2 3 4.6 3 7.5v6H9v-6c0-2.9.8-5.5 3-7.5z',GD],['M9 12.5l-2.5 3V18H9M15 12.5l2.5 3V18H15',WH],['M10.5 18.5L12 22l1.5-3.5',RD],['M10.3 8.5h3.4',RD,1.6]])};
const INAMES={brouillage:'BROUILLEUR',alpha:'MISSILE ALPHA',roquette:'ROQUETTE',chercheuse:'CHERCHEUSE',triple:'TRIPLE ROQUETTE',plasma:'PLASMA GLISSANT',mine:'MINE',bouclier:'BOUCLIER',turbo:'TURBO',laser:'LASER',emp:'EMP',bombe:'BOMBE PLASMA'};

// ================= DRIVING =================
let sphEndT=0,state='loading',countT=0,raceT=0,shake=0,flashA=0,paused=false,resT=0,lastCount=6;
function drive(c,dt,inp){const racing=state==='race',st=c.st;if(PRIS&&c.jail){c.spd=0;c.dh+=dt*.8;c.boostT=0;return}
  if(c.dead>0){c.dead-=dt;c.spd=0;if(c.dead<=0&&ARENA){respawnArena(c);rezIn(c)}else if(c.dead<=0){rezIn(c);c.en=70;c.lat=0;c.dh=0;c.h=0;c.vh=0;c.air=false;c.inv=2.5;c.boostT=.8;let ns=ws(c.s+6);for(let k=0;k<20&&obstacles.some(o=>{let d=ws(ns-o.s);d=Math.min(d,L-d);return d<12});k++)ns=ws(ns+6);if(ns<c.s&&c.s>L*.8){c.lap++;onLap(c)}c.s=ns}return}
  if(c.inv>0)c.inv-=dt;
  const bn=c.bon;let max=BASE*c.skill*st.spd*(bn?cfgEff(bn,'spd')/bn.spd:1);if(ARENA)max*=SPH?[.26,.32,.38][opt.aspd]:[.36,.44,.54][opt.aspd];if(c.fc)max*=.97;if(RNG)max*=1.45;if(c.boostT>0)max*=1.35;if(c===player&&HYP.t>0)max*=1.22;if(c.slowT>0)max*=.6;if(c.jamT>0)max*=.6;
  const ctrl=c.hitT<=0&&c.spinT<=0;
  if(!racing)c.spd=0;else if(!ctrl)c.spd*=Math.exp(-2*dt);
  else{if(inp.brake)c.spd=Math.max(inp.hold?0:-15,c.spd-(c.spd>0?50:12)*dt);else if(c.spd<max)c.spd=Math.min(max,c.spd+(c.boostT>0?60:(26+16*(1-Math.max(0,c.spd)/max))*st.acc*(bn?cfgEff(bn,'acc')/bn.acc:1))*(ARENA?.55:1)*dt);else c.spd=Math.max(max,c.spd-25*dt)}
  c.steer=lerp(c.steer,ctrl?inp.steer:0,1-Math.exp(-(c===player?14:10)*dt));
  const AS=c===player&&!c.fin&&racing&&!ARENA?[0,1,1.8][opt.assist]:0;
  if(racing){const g=clamp(Math.abs(c.spd)/20,0,1)*Math.sign(c.spd||1),y0=yawAt(c.s);c.dh+=c.steer*1.55*st.turn*(bn?cfgEff(bn,'turn')/bn.turn:1)*g*(c.air?.5:1)*(ARENA?2.1:1)*(AS?1-.22*clamp(c.spd/BASE,0,1):1)*dt;if(bn&&bn.turn>1&&Math.abs(c.steer)<.25&&!ARENA)c.dh*=Math.exp(-(bn.turn-1)*6*dt);
    if(AS){const free=1-Math.min(1,Math.abs(inp.steer)*1.6);c.dh*=Math.exp(-AS*2.4*free*dt);if(!inTun(c.s)){const toward=-Math.sin(c.dh)*Math.sign(c.lat)>0,edge=Math.abs(c.lat)-(LATMAX-3.2);if(toward&&edge>0)c.dh*=Math.exp(-AS*(2+edge*1.5)*dt)}}
    const ds=c.spd*Math.cos(c.dh)*dt,ps=c.s;c.s=ws(c.s+ds);c.lat-=c.spd*Math.sin(c.dh)*dt;c.dh-=wrapA(yawAt(c.s)-y0)*(c===player?.9:.86);c.dh=ARENA?wrapA(c.dh):clamp(c.dh,-1.4,1.4);
    if(ps>L*.8&&c.s<L*.2){c.lap++;onLap(c)}else if(ps<L*.2&&c.s>L*.8)c.lap--}
  if(ARENA){if(racing)arenaCollide(c)}else{{const ex=Math.abs(c.lat)-HW,tn=inTun(c.s);if(ex>0&&!c.air&&racing&&!tn){const t=Math.min(ex/RW,TMAX);c.lat-=Math.sign(c.lat)*Math.sin(t)*(13+22*t)*dt*(1-clamp(c.spd/BASE,0,1)*.45);c.spd-=c.spd*(.28+.9*t)*Math.min(1,ex/1.2)*dt/(bn?Math.sqrt(bn.arm):1);if(c===player&&ex>.8){c.scr=(c.scr||0)-dt;if(c.scr<=0){c.scr=.35;sfx('scrape',.5);shake=Math.max(shake,.08)}}if(c===player&&ex>RW*.5&&Math.random()<.25)sparks(c.pos,0x7ff3ff,1)}}
  if(inTun(c.s)){if(c.lat>PHALF)c.lat-=2*PHALF;else if(c.lat<-PHALF)c.lat+=2*PHALF;const rem=tunRem(c.s);if(rem<75){const ex2=Math.abs(c.lat)-(LATMAX-1.2);if(ex2>0)c.lat-=Math.sign(c.lat)*Math.min(ex2,(26+Math.max(0,c.spd)*.3)*dt)}}
  else{const lim=LATMAX-.7;if(Math.abs(c.lat)>lim){const s=Math.sign(c.lat);c.lat=s*lim;if(c.bump<=0){c.bump=.3;c.spd*=1-(AS?.05:.1)/(bn?bn.arm:1);drain(c,(AS?2.5:5)/st.arm);if(c===player){shake=Math.max(shake,.3);sfx('wall',1,s*.8)}}c.dh=c.dh*.3+s*.1;sparks(c.pos,0x7ff3ff,4)}}}
  if(c.bump>0)c.bump-=dt;if(c.obsCD>0)c.obsCD-=dt;
  if(racing&&c.obsCD<=0&&c.h<2&&!(c.inv>0))for(const o of obstacles){let ds=ws(c.s-o.s);if(ds>L/2)ds-=L;if(Math.abs(ds)<2.4&&Math.abs(c.lat-o.lat)<o.w/2+1.1){c.obsCD=.7;if(c.shieldT>0){c.shieldT=0;sfx('shield');sparks(c.pos,0x00e5ff,12)}else{hit(c,'obst');if(c===player)sfx('obst');sparks(c.pos,0xff3040,14)}if(ds<0)c.s=ws(o.s-2.6);break}}
  if(racing&&!c.air&&c.en<100&&inPit(c)){c.en=Math.min(100,c.en+38*(c.me&&solo()?1+.15*UP.bat:1)*dt);if(c===player&&(c.rcT=(c.rcT||0)-dt)<0){c.rcT=.16;sfx('recharge',c.en/100)}if(Math.random()<.4)emit(true,c.pos.x,c.pos.y+.5,c.pos.z,{vy:rnd(1,3),life:.5,s0:.8,s1:.1,c:0x3cff9a,i:3})}
  const gh=groundAt(c.s,c.lat);
  if(c.air){c.vh-=30*dt;c.h+=c.vh*dt;if(c.h<=gh){c.h=gh;c.air=false;if(c===player&&solo())hypAdd(.05);if(c.rampAir){c.rampAir=false;c.boostT=Math.max(c.boostT,1.5);c.spd=Math.max(c.spd,0)*1.04;if(c===player){msg('RÉCEPTION · BOOST',900,true);sfx('turbo',.7);hypAdd(.08);neonHit(c.pos,0x00e5ff,.5)}}c.trickDone=false;c.trickT=0;if(c===player&&c.vh<-8)shake=Math.max(shake,.3);c.vh=0}}
  else{if(gh<c.h-.15){c.air=true;if(c.h>.8&&!ARENA)c.rampAir=true}else{c.vh=dt>0?(gh-c.h)/dt:0;c.h=gh}}
  if(c.air&&!ARENA&&!c.rampAir){if(noJump(c.s))c.vh=Math.min(c.vh,-16);else if(inTun(ws(c.s+4))&&c.h>gh+2.2){c.h=gh+2.2;c.vh=Math.min(c.vh,0)}}
  if(c===player){const nj=noJump(c.s);if(nj!==c.njS){c.njS=nj;const jb=$('jumpB');jb&&jb.classList.toggle('off',nj)}}
  if(racing&&inp.jump&&ctrl&&!noJump(c.s)){if(!c.air){c.vh=Math.max(c.vh,0)+8*(c===player&&solo()?1+.08*UP.jmp:1);c.air=true;if(c===player){sfx('hop');rickyVox('jump')}}}
  for(const k of['hitT','spinT','shieldT','boostT','slowT','gunT','trickT','wob','jamT'])if(c[k]>0)c[k]=Math.max(0,c[k]-dt);
  if(c.item&&c.roll<=0)c.hold+=dt;if(c.roll>0){c.roll-=dt;if(c.roll<=0&&c===player){sfx('pick');showItem()}}
  if(c.gunT>0){c.gunCD-=dt;if(c.gunCD<=0){c.gunCD=.07;fireBullet(c);if(hasMod(c,'gun'))fireBullet(c,.9)}}
  if(c===player&&racing&&!(c.dead>0)&&hasMod(c,'drone')){c.drCD=(c.drCD??3)-dt;if(c.drCD<=0){const f=ARENA?nearestFoe(c,60,.9):cars.find(o=>o!==c&&!o.fin&&!(o.dead>0)&&ws(o.s-c.s)>4&&ws(o.s-c.s)<55&&Math.abs(o.lat-c.lat)<7);if(f){c.drCD=4.5;for(let k=0;k<3;k++)fireBullet(c,(k-1)*.8)}else c.drCD=.4}}
  if(!c.air&&!ARENA)for(const h of HSTR){const ds=ws(c.s-h.s0);if(ds<h.len&&c.lat>h.lo-.3&&c.lat<h.hi+.3){if(c===player){hypAdd(.55*dt);if(!c.onHS){c.onHS=1;sfx('recharge',1);msg('RECHARGE HYPER',700,true)}if(Math.random()<.5)emitPx(c.pos.x+rnd(-1,1),c.pos.y+.3,c.pos.z+rnd(-1,1),{vx:rnd(-2,2),vy:rnd(3,7),vz:rnd(-2,2),life:.5,s0:.09,c:Math.random()<.5?0x00e5ff:0xb04bff})}else{c.hypT=(c.hypT||5)-dt*3}}else if(c.onHS&&ds>h.len&&ds<h.len+20)c.onHS=0}
  if(!c.air&&LAVA.length){let hit=0;for(const z of LAVA){const ds=ws(c.s-z.s);if(ds<z.len&&Math.abs(c.lat-z.lat)<z.hw){hit=1;c.spd*=Math.exp(-2.4*dt);const first=!c.onLV;if(first){c.onLV=1;c.spd*=.84}if(c===player){if(first){sfx('wall',.6);msg('LAVE !',600,true);shake=Math.max(shake,.5);if(navigator.vibrate)try{navigator.vibrate(60)}catch(e){}}if(Math.random()<.6)emitPx(c.pos.x+rnd(-1,1),c.pos.y+.2,c.pos.z+rnd(-1,1),{vx:rnd(-3,3),vy:rnd(3,8),vz:rnd(-3,3),life:.45,s0:.1,c:Math.random()<.5?0xff5a1e:0xffc02b})}break}}if(!hit)c.onLV=0}
  if(!c.air)for(const p of pads){const ds=ws(c.s-p.s);if((ds<5||ds>L-5)&&Math.abs(c.lat-p.lat)<3.3&&c.boostT<.9){c.boostT=1.3*(c===player&&solo()?1+.15*UP.tur:1);if(c===player){sfx('turbo');hypAdd(.09)}}}
  if(SPH&&REGEN.length&&!(c.dead>0)){for(const q of REGEN)if(Math.abs(c.s-q.s)<5&&Math.abs(c.lat-q.lat)<5){if(c.en<100){c.en=Math.min(100,c.en+16*dt);if(Math.random()<.3)emit(true,c.pos.x+rnd(-1,1),c.pos.y+.4,c.pos.z+rnd(-1,1),{vy:rnd(3,6),life:.5,s0:.25,s1:0,c:0x3cff9a,i:3});if(c===player&&!c.onRG){c.onRG=1;msg('RÉGÉNÉRATION',700,true)}}break}else if(c===player)c.onRG=0}
  for(const b of boxes){if(b.t>0)continue;const mr=c===player&&solo()?2.2+.6*UP.mag:2.2;if(near(c,b,mr,mr,3)){b.t=3;if(c===player)hypAdd(.06);b.m.visible=false;for(let k=0;k<10;k++)emit(true,b.m.position.x,b.m.position.y,b.m.position.z,{vx:rnd(-8,8),vy:rnd(-2,8),vz:rnd(-8,8),life:.5,s0:1,s1:.2,c:k%2?0xff2bd6:0x00e5ff,i:4});
    if(!c.item&&c.roll<=0){c.item=rollItem(c);c.roll=c===player?1.1:.6;c.think=rnd(.5,2)*(opt.diff>=2?.6:1)}else if(c.item&&!c.item2&&c.roll<=0){c.item2=rollItem(c);if(c===player){showItem();sfx('pick',.7);const e=$('hSlot2');if(e){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}}}else if(c.item&&c.item2&&!c.item3&&c.roll<=0&&c.model===20){c.item3=rollItem(c);if(c===player){showItem();sfx('pick',.7);const e=$('hSlot3');if(e){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}}}}}}
function onLap(c){if(c===player){if(c.lap>=2&&c.lap<=LAPS+1)c.laps.push(raceT-c.lapStart);c.lapStart=raceT;if(c.lap===LAPS)msg('DERNIER TOUR',1400,false,true);else if(c.lap>1&&c.lap<=LAPS)msg('TOUR '+c.lap,1100)}
  if(c.lap>LAPS&&!c.fin){c.fin=true;c.ftime=raceT;if(c===player){msg(player.rank===1?'VICTOIRE':'ARRIVÉE',2200,false,true);sfx('finish');resT=3}}}
const racing0=()=>state==='race';
function aiInput(c,dt){c.laneT-=dt;if(c.laneT<0){c.laneT=rnd(2,5);c.laneGoal=player&&!c.me&&opt.diff>=1&&Math.random()<.5?clamp(player.lat,-7.8,7.8):rnd(-7.8,7.8)}
  for(const z of hazards){const ds=ws(z.s-c.s);if(ds>3&&ds<50&&Math.abs(z.lat-c.laneGoal)<3.8)c.laneGoal=clamp(z.lat>0?z.lat-7:z.lat+7,-9.3,9.3)}
  if(c.en<55){const d=ws(PIT.s0-c.s);if(d<220||ws(c.s-PIT.s0)<PIT.s1-PIT.s0-20)c.laneGoal=7.5}
  if(opt.diff>=1)for(const p of pads){const ds=ws(p.s-c.s);if(ds>15&&ds<90){c.laneGoal=p.lat;break}}
  for(const b of boxes){if(c.item||b.t>0)continue;const ds=ws(b.s-c.s);if(ds>10&&ds<60){c.laneGoal=b.lat;break}}
  c.avoid=false;{let first=1e9;for(const o of obstacles){const ds=ws(o.s-c.s);if(ds>1&&ds<first)first=ds}
    if(first<120){const grp=obstacles.filter(o=>{const ds=ws(o.s-c.s);return ds>1&&ds<first+8}),mg=o=>o.type==='pylon'?o.w/2+1.9:o.w/2+2.1,olAt=o=>obstLat(o,raceT+ws(o.s-c.s)/Math.max(c.spd,12)),clr=(cand,o)=>{const t0=raceT+ws(o.s-c.s)/Math.max(c.spd,12);for(const dt2 of o.type==='slide'?[-.15,0,.15]:[0])if(Math.abs(cand-obstLat(o,t0+dt2))<mg(o))return false;return true};
      if(!grp.every(o=>clr(c.laneGoal,o))){let best=null,bd=1e9;for(let cand=-9.6;cand<=9.6;cand+=.5){if(grp.every(o=>clr(cand,o))&&Math.abs(cand-c.lat)<bd){bd=Math.abs(cand-c.lat);best=cand}}if(best!==null&&(opt.diff>0||Math.random()<.97))c.laneGoal=best}
      c.avoid=grp.some(o=>Math.abs(c.lat-olAt(o))<mg(o)+1)}}
  const look=c.avoid?10+Math.max(0,c.spd)*.17:18+Math.max(0,c.spd)*.35,want=-Math.atan2(c.laneGoal-c.lat,look),yr=wrapA(yawAt(c.s+look*.5)-yawAt(c.s))/(look*.5)*c.spd*.82,ff=yr/(1.55*c.st.turn);
  let rb=1;if(!c.fin&&player&&!c.me){const gap=(c.lap*L+c.s)-(player.lap*L+player.s);const nm=opt.diff>=3;rb=gap>260?(nm?1:.985):gap<-20?1+clamp(-gap/(nm?220:300),0,.1+.05*opt.diff+(nm?.08:0)):1;c.hypT=(c.hypT||rnd(4,9))-dt;if(c.hypT<=0&&racing0()){c.hypT=rnd(7,12)-opt.diff*(nm?1.9:1.4);if(gap<(nm?140:60))c.boostT=Math.max(c.boostT,1.3+.25*opt.diff)}}
  const a=Math.abs(wrapA(yawAt(c.s+90)-yawAt(c.s))),target=BASE*c.skill*c.st.spd*rb*(1-(opt.diff>=3?.07:.12)*clamp(a/1.2,0,1));
  return{steer:clamp((want-c.dh)*3.2+ff,-1,1),brake:c.spd>target+8,jump:c.air&&Math.random()<dt*1.5}}
function aiItems(c,dt){if(!c.item||c.roll>0||state!=='race')return;c.think-=dt;if(c.think>0)return;c.think=rnd(.25,.6);
  const ahead=cars.find(o=>o.rank===c.rank-1),behind=cars.find(o=>o.rank===c.rank+1),prog=o=>o.lap*L+o.s,gapA=ahead?prog(ahead)-prog(c):1e9,gapB=behind?prog(c)-prog(behind):1e9;
  const inLine=t=>t&&Math.abs(t.lat-c.lat)<2.4,pAhead=player&&!player.fin&&prog(player)-prog(c)>0&&prog(player)-prog(c)<(opt.diff>=2?120:90)&&inLine(player);
  let use=false;switch(c.item){case'turbo':case'bouclier':use=true;break;case'emp':case'brouillage':use=c.rank>1||c.hold>4;break;case'alpha':use=c.hold>.8;break;case'chercheuse':use=!!ahead||c.hold>8;break;case'bombe':use=gapA<80||c.hold>7;break;
    case'roquette':case'triple':case'laser':use=pAhead||(gapA<85&&inLine(ahead))||c.hold>10;break;case'plasma':case'mine':use=gapB<55||(player&&prog(c)-prog(player)>0&&prog(c)-prog(player)<60)||c.hold>9;break}
  if(use)useItem(c)}

function nearestFoe(c,range,cone){let best=null,bd=range;for(const o of cars){if(o===c||o.dead>0||o.fin)continue;const ds=o.s-c.s,dl=o.lat-c.lat,d=Math.hypot(ds,dl);if(d>bd)continue;if(Math.abs(wrapA(Math.atan2(-dl,ds)-c.dh))>cone)continue;bd=d;best=o}return best}
const aliveCars=()=>cars.filter(c=>!c.left&&!(c.deaths>=1&&!RNG)&&!(SPH&&c.dead>9));
function specCar(){const a=aliveCars();return a.sort((x,y)=>(y.en-x.en)||(y.kills-x.kills))[0]||null}
function respawnArena(c){const sp=SPAWNS().map(p=>({p,d:Math.min(1e9,...cars.filter(o=>o!==c&&!(o.dead>0)).map(o=>Math.hypot(o.s-p.s,o.lat-p.lat)))})).sort((a,b)=>b.d-a.d)[0].p;
  Object.assign(c,{en:100,s:sp.s,lat:sp.lat,dh:sp.dh,h:0,vh:0,air:false,inv:2.5,boostT:.6,spd:20,hitT:0,spinT:0,slowT:0,goal:null});c.v&&(c.v.g.visible=true)}
function onDeath(c){if(!ARENA)return;c.deaths++;const k=c.lastBy&&raceT-c.lastByT<8&&c.lastBy!==c?c.lastBy:null;if(k)k.kills++;
  if(SPH&&!RNG){c.dead=1e9;c.outT=raceT;if(c.v){c.v.g.visible=false;c.v.ug.visible=false}const al=aliveCars().length;if(c===player)msg(k?'ÉLIMINÉ PAR '+k.name.toUpperCase():'ÉLIMINÉ',2200,false,true);else msg((k===player?'ÉLIMINÉ ! ':c.name.toUpperCase()+' ÉLIMINÉ · ')+al+' EN LICE',1500,false,true);if(typeof netOnDeath==='function')netOnDeath(c,k);return}
  if(k===player)msg('DESTRUCTION +1',1200,false,true);else if(c===player)msg(k?'DÉTRUIT PAR '+k.name.toUpperCase():'VAISSEAU DÉTRUIT',1500,false,true);if(typeof netOnDeath==='function')netOnDeath(c,k)}
function aiArena(c,dt){c.tgtT-=dt;
  if(c.tgtT<=0||!c.goal||(c.goal.car&&c.goal.car.dead>0)){c.tgtT=rnd(1,2.2);let g=null;
    if(c.en<35){const z=pitZones.map(q=>({s:ARC+(q.z0+q.z1)/2,lat:-(q.x0+q.x1)/2})).sort((a,b)=>Math.hypot(a.s-c.s,a.lat-c.lat)-Math.hypot(b.s-c.s,b.lat-c.lat))[0];if(z)g=z}
    else if(!c.item&&c.roll<=0){let best=null,bd=1e9;for(const b of boxes){if(b.t>0)continue;const d=Math.hypot(b.s-c.s,b.lat-c.lat);if(d<bd){bd=d;best=b}}if(best)g={s:best.s,lat:best.lat}}
    if(!g){let best=null,bd=1e9;for(const o of cars){if(o===c||o.dead>0)continue;const d=Math.hypot(o.s-c.s,o.lat-c.lat)*(o.me&&opt.diff>=1?.75:1);if(d<bd){bd=d;best=o}}if(best)g={car:best}}
    c.goal=g||{s:ARC,lat:0}}
  const gs=c.goal.car?c.goal.car.s:c.goal.s,gl=c.goal.car?c.goal.car.lat:c.goal.lat,dist=Math.hypot(gs-c.s,gl-c.lat);let want=Math.atan2(-(gl-c.lat),gs-c.s);
  const clear=a=>{for(let d=4;d<=Math.min(18,dist);d+=3.5){if(coverHit(c.s+Math.cos(a)*d,c.lat-Math.sin(a)*d,1))return false}return true};
  if(!clear(want)){let best=want,bd=9;for(let k=1;k<=10;k++)for(const sg of[-1,1]){const a=want+sg*k*.28;if(k*.28<bd&&clear(a)){bd=k*.28;best=a}}want=best}
  if(c.wallT>.4&&Math.abs(c.spd)<12&&!(c.stuckT>0))c.stuckT=.6;if(c.stuckT>0){c.stuckT-=dt;return{steer:-1,brake:true,jump:false}}
  if(c.goal.car&&dist<30){c.orb=c.orb||(Math.random()<.5?-1:1);want+=c.orb*(dist<15?1.9:.5)}
  const err=wrapA(want-c.dh),close=c.goal.car&&dist<12;return{steer:clamp(err*3,-1,1),brake:(Math.abs(err)>1.9&&c.spd>32)||(close&&c.spd>18),jump:false}}
function aiItemsArena(c,dt){if(!c.item||c.roll>0||state!=='race')return;c.think-=dt;if(c.think>0)return;c.think=rnd(.2,.5)*(opt.diff>=2?.6:1);
  const foe=nearestFoe(c,85,.5),near60=nearestFoe(c,60,Math.PI),behind=cars.some(o=>o!==c&&!(o.dead>0)&&Math.hypot(o.s-c.s,o.lat-c.lat)<30&&Math.abs(wrapA(Math.atan2(-(o.lat-c.lat),o.s-c.s)-c.dh))>2.2);
  let use=false;switch(c.item){case'turbo':use=c.hold>2;break;case'bouclier':use=!!near60||c.hold>6;break;case'emp':case'brouillage':use=!!near60;break;case'chercheuse':use=!!nearestFoe(c,100,1.2);break;
    case'roquette':case'triple':case'laser':case'bombe':use=!!foe&&losClear(c,foe);break;case'plasma':case'mine':use=behind||c.hold>8;break}
  if(use)useItem(c)}

// ================= ONLINE (room capability, presence only) =================
const NET={on:false,rm:null,code:'',me:null,jt:0,peers:[],cfg:null,sel:{trk:'city',bots:2},lastGo:0,ev:[],evId:0,seen:{},byId:new Map(),pT:0,unsub:[],racing:false};
let ROOMNS=null;
const nickOk=s=>String(s||'').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,12);
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000;
const SB_URL='https://cxpdbndlgfrqnyndtsam.supabase.co',SB_KEY='sb_publishable_-UGwCGwf_pqhBS2I69-0Zg_eUxeFiNV';
async function getRoom(){if(ROOMNS)return ROOMNS;if(window.__ROOMTEST)return ROOMNS=window.__ROOMTEST();try{if(window.claude&&typeof window.claude.use==='function')ROOMNS=await window.claude.use('room')}catch(e){ROOMNS=null}
  if(!ROOMNS&&SB_URL&&SB_KEY){try{ROOMNS=await supaRoom()}catch(e){ROOMNS=null}}return ROOMNS}
// Supabase Realtime adapter exposing the same small API as Claude's room capability (join → presence/onPeers/leave)
async function supaRoom(){const{createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');const sb=createClient(SB_URL,SB_KEY,{auth:{persistSession:false},realtime:{params:{eventsPerSecond:40}}});
  const me='p'+Math.random().toString(36).slice(2,10);
  return{join:async name=>{const ch=sb.channel('ns-'+name,{config:{broadcast:{self:false,ack:false},presence:{key:me}}});const peers=new Map(),seen=new Map(),subs=[];let mine={},queued=false,pend={j:[],l:[]};
    const P=(id,pr,isMe)=>Object.freeze({peer:id,by:null,isMe,sameTab:isMe,kind:'viewer',guest:false,presence:Object.freeze(pr||{}),updatedAt:Date.now()});peers.set(me,P(me,mine,true));
    const fire=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;const ch2={peers:Object.freeze([...peers.values()]),joined:pend.j,left:pend.l,updated:[]};pend={j:[],l:[]};for(const f of subs)try{f(ch2)}catch(_){}})};
    let lastS=0,trail=0;const send0=()=>{lastS=performance.now();ch.send({type:'broadcast',event:'p',payload:{id:me,pr:mine}}).catch(()=>{})};
    const send=()=>{const w=95-(performance.now()-lastS);if(w<=0)send0();else if(!trail)trail=setTimeout(()=>{trail=0;send0()},w)};
    ch.on('broadcast',{event:'p'},({payload})=>{if(!payload||typeof payload.id!=='string'||payload.id===me)return;const isNew=!peers.has(payload.id),p=P(payload.id,payload.pr,false);peers.set(payload.id,p);seen.set(payload.id,Date.now());if(isNew){pend.j.push(p);send()}fire()});
    ch.on('presence',{event:'join'},()=>send());
    ch.on('presence',{event:'leave'},({key})=>{const p=peers.get(key);if(p&&key!==me){peers.delete(key);seen.delete(key);pend.l.push(p);fire()}});
    await new Promise((res,rej)=>{const to=setTimeout(()=>rej({code:'upstream_error'}),12000);ch.subscribe(st=>{if(st==='SUBSCRIBED'){clearTimeout(to);ch.track({t:Date.now()}).catch(()=>{});res()}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){clearTimeout(to);rej({code:'upstream_error'})}})});
    const hb=setInterval(()=>{send();const now=Date.now();for(const[id,t]of seen)if(now-t>12000){const p=peers.get(id);peers.delete(id);seen.delete(id);if(p){pend.l.push(p);fire()}}},2500);
    return{name,presence:async patch=>{mine={...mine,...patch};for(const k in mine)if(mine[k]===null)delete mine[k];peers.set(me,P(me,mine,true));send();fire()},
      onPeers:(f,onErr)=>{subs.push(f);setTimeout(()=>f({peers:Object.freeze([...peers.values()]),joined:[...peers.values()],left:[],updated:[]}),0);return()=>{const i=subs.indexOf(f);if(i>=0)subs.splice(i,1)}},
      peers:()=>[...peers.values()],connected:()=>true,leave:async()=>{clearInterval(hb);try{await sb.removeChannel(ch)}catch(_){}}}}}}
const humans=()=>NET.peers.filter(p=>p.kind==='viewer'&&p.presence&&p.presence.jt).slice().sort((a,b)=>a.presence.jt-b.presence.jt||(a.peer<b.peer?-1:1));
const hostPeer=()=>humans()[0]||null,isHost=()=>{const h=hostPeer();return!!h&&h.peer===NET.me};
function netMsg(t){$('onMsg').textContent=t}
function netToast(t){const e=$('onToast');if(!e)return;e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(netToast.t);netToast.t=setTimeout(()=>e.classList.remove('on'),3500)}
const inviteUrl=()=>location.origin+location.pathname+'?join='+NET.code;
async function netJoin(code,create){code=code.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);if(code.length<4){netMsg('Le code fait 4 caractères.');return}
  const nick=nickOk($('nick').value);if(!nick){netMsg('Choisis un pseudo d’abord.');$('nick').focus();return}store.nick=nick;save();
  netMsg('Connexion…');const R=await getRoom();if(!R){netMsg('Le jeu en ligne n’est pas disponible pour l’instant (pas de connexion au serveur de jeu).');return}
  try{NET.rm=await R.join('ns-'+code.toLowerCase())}catch(e){netMsg(e&&e.code==='not_permitted'?'Ton compte n’a pas accès au jeu en ligne ici.':'Connexion impossible, réessaie.');return}
  NET.known=new Set();NET.greet=0;Object.assign(NET,{on:true,code,jt:Date.now()+(create?0:5),me:null,peers:[],cfg:null,lastGo:0,racing:false,seen:{}});
  NET.unsub.push(NET.rm.onPeers(ch=>{NET.peers=ch.peers;for(const p of ch.peers)if(p.sameTab)NET.me=p.peer;onNetPeers(ch)},()=>{netMsg('Connexion perdue.');netLeave();toMain()}));
  netSend(true);$('onA').hidden=true;$('onB').hidden=false;$('onCode').textContent=code;renderLobby();netMsg('')}
function netLeave(){$('onGo').hidden=true;for(const u of NET.unsub)try{u()}catch(_){}NET.unsub=[];if(NET.rm)NET.rm.leave().catch(()=>{});NET.rm=null;NET.on=false;NET.racing=false;NET.byId.clear();$('onA').hidden=false;$('onB').hidden=true}
function netSend(force){if(!NET.rm)return;const now=performance.now();if(!force&&now-NET.pT<85)return;NET.pT=now;
  const o={n:store.nick||'Pilote',m:opt.model,c:opt.color,p:store.paint||'base',pt:store.pat||'none',pc:store.patc||'',fs:store.fstyle||'',cp:store.paint==='custom'&&store.cpaint?[store.cpaint.h,store.cpaint.s,store.cpaint.l,store.cpaint.f,store.cpaint.g,store.cpaint.h2].join(','):'',md:Object.values(store.mods||{}).filter(Boolean).join(','),fl:typeof store.flame==='string'?store.flame:'',jt:NET.jt,st:state==='online'?'lobby':NET.racing?'race':'menu',sel:isHost()?NET.sel:null,cfg:isHost()&&NET.cfg?NET.cfg:null,cs:null,ev:NET.ev.length?NET.ev:null};
  if(NET.racing)o.cs=cars.filter(c=>!c.remote&&!c.left).map(c=>[c.nid,...carState(c)]);NET.rm.presence(o).catch(()=>{})}
function carState(c){const f=(c.boostT>0)|(c.shieldT>0)<<1|(c.slowT>0)<<2|(c.spinT>0)<<3|(c.hitT>0)<<4|(c.dead>0)<<5|(c.inv>0)<<6|(c.air?1:0)<<7|(c.fin?1:0)<<8|(c.gunT>0)<<9;
  return[r1(c.s),r2(c.lat),r3(c.dh),r1(c.spd),r2(c.h),c.lap,Math.round(c.en),f,r1(c.ftime||0),c.deaths||0,Date.now()]}
function netApply(c,a){const[s,lat,dh,spd,h,lap,en,f,ft,de,t]=a;if(typeof s!=='number'||!isFinite(s)||!isFinite(lat))return;const first=!c.ns;c.ns={s,lat,dh:+dh||0,spd:+spd||0,h:+h||0,t:+t||Date.now()};if(first){c.s=s;c.lat=lat;c.dh=c.ns.dh}
  c.lap=lap|0;c.en=clamp(+en||0,0,100);c.boostT=f&1?1:0;c.shieldT=f&2?3:0;c.slowT=f&4?1:0;if(f&8&&!(c.spinT>0)){c.spinT=c.spinDur=.9}if(f&16&&!(c.hitT>0)){c.hitT=c.hitDur=1.2}
  if(f&32&&!(c.dead>0)&&c.pos)boom(c.pos,1.4,0xff3030);c.dead=f&32?1:0;c.inv=f&64?1:0;c.air=!!(f&128);if(f&256&&!c.fin){c.fin=true;c.ftime=+ft||raceT}c.gunT=f&512?1:0;c.deaths=de|0}
function netEv(a){NET.ev.push([++NET.evId,Date.now(),...a]);if(NET.ev.length>14)NET.ev.shift();netSend(true)}
function onNetPeers(ch){if(NET.on){NET.known=NET.known||new Set();for(const p of humans()){if(!NET.known.has(p.peer)){NET.known.add(p.peer);if(!p.sameTab){const n=nickOk(p.presence.n)||'Un pilote';if((p.presence.jt||0)>NET.jt){sfx('pickup');netToast(`${n} a rejoint la partie !`)}else if(p===hostPeer()&&!NET.greet){NET.greet=1;sfx('pickup');netToast(`Tu as rejoint la partie de ${n} !`)}}}}for(const p of ch.left){if(NET.known.has(p.peer)){NET.known.delete(p.peer);const n=p.presence&&nickOk(p.presence.n);if(n)netToast(`${n} a quitté la partie`)}}}
  for(const p of ch.left){for(const c of cars)if(c.nid&&(c.nid===p.peer||c.nid.startsWith(p.peer+'#'))){c.left=true;c.hid=true;if(c.v)c.v.g.visible=false}}
  if(state==='online')renderLobby();
  const h=hostPeer(),cf=h&&h.presence.cfg;if(cf&&cf.go&&cf.go!==NET.lastGo&&Array.isArray(cf.roster)&&cf.roster.includes(NET.me)&&Date.now()-cf.go<20000){NET.lastGo=cf.go;netStart(cf,h.peer);return}
  if(!NET.racing)return;
  for(const p of ch.peers){if(p.sameTab||!p.presence)continue;const pr=p.presence;
    if(Array.isArray(pr.cs))for(const a of pr.cs){if(!Array.isArray(a))continue;const c=NET.byId.get(a[0]);if(c&&c.remote&&(c.nid===p.peer||c.nid.startsWith(p.peer+'#')))netApply(c,a.slice(1))}
    if(Array.isArray(pr.ev))for(const e of pr.ev){if(!Array.isArray(e)||!(e[0]>(NET.seen[p.peer]||0)))continue;NET.seen[p.peer]=e[0];try{netDo(e,p.peer)}catch(_){}}}}
function netDo(e,peer){const[,t,kind,owner,...r]=e;const oc=NET.byId.get(owner);if(!oc||!oc.remote||!(owner===peer||String(owner).startsWith(peer+'#')))return;const age=clamp((Date.now()-(+t||Date.now()))/1000,0,.5);
  if(kind==='P'){const[type,s,lat,dh,h,spd,hom,tgt,vh]=r;if(![s,lat,dh,h,spd].every(v=>typeof v==='number'&&isFinite(v)))return;
    if(type==='rocket'){const o=addProj({type:'rocket',hom:!!hom,tgt:NET.byId.get(tgt)||null,owner:oc,dh,s,lat,h,spd,life:hom?7:3.2,age:0,m:mkRocket(!!hom),p:new V3()});mv(o,age);sfx('fire',player?clamp(1-oc.pos.distanceTo(player.pos)/200,0,1):1,panOf(oc.pos))}
    else if(type==='bomb'){const o=addProj({type:'bomb',owner:oc,dh,s,lat,h,vh:+vh||13,spd,life:5,age:0,m:mkBomb(),p:new V3()});mv(o,age)}}
  else if(kind==='H'){const[type,s,lat]=r;if((type==='mine'||type==='plasma')&&isFinite(s)&&isFinite(lat))dropHazard(oc,type,s,lat)}
  else if(kind==='E'){doEmp(oc,true)}
  else if(kind==='D'){const k=NET.byId.get(r[0]);if(k&&k!==oc){k.kills++;if(k===player)msg('DESTRUCTION +1',1200,false,true)}else if(!k){}}}
function netOnDeath(c,k){if(NET.on&&NET.racing&&!c.remote)netEv(['D',c.nid,k?k.nid:''])}
function netCaptureItem(c,fn){const p0=projs.length,h0=hazards.length,it=c.item;fn();if(!NET.on||!NET.racing||c.remote)return;
  for(let i=p0;i<projs.length;i++){const o=projs[i];if(o.type==='rocket'||o.type==='bomb')netEv(['P',c.nid,o.type,r1(o.s),r2(o.lat),r3(o.dh||0),r2(o.h),r1(o.spd),o.hom?1:0,o.tgt?o.tgt.nid:'',r2(o.vh||0)])}
  for(let i=h0;i<hazards.length;i++){const o=hazards[i];netEv(['H',c.nid,o.type,r1(o.s),r2(o.lat)])}if(it==='emp')netEv(['E',c.nid])}
function netTick(dt){if(!NET.rm)return;netSend(false);if(!NET.racing)return;const now=Date.now();
  for(const c of cars){if(!c.remote||!c.ns||c.left)continue;const n=c.ns,age=clamp((now-n.t)/1000,0,.6);let ts,tl;
    if(ARENA){ts=n.s+n.spd*Math.cos(n.dh)*age;tl=n.lat-n.spd*Math.sin(n.dh)*age}else{ts=ws(n.s+n.spd*age);tl=n.lat}
    const k=1-Math.exp(-9*dt);let ds=ts-c.s;if(!ARENA){if(ds>L/2)ds-=L;else if(ds<-L/2)ds+=L}
    if(Math.abs(ds)>45||Math.abs(tl-c.lat)>30){c.s=ts;c.lat=tl}else{c.s=ARENA?c.s+ds*k:ws(c.s+ds*k);c.lat+=(tl-c.lat)*k}
    c.dh+=wrapA(n.dh-c.dh)*k;c.spd=n.spd;c.h+=(n.h-c.h)*k;for(const t of['hitT','spinT'])if(c[t]>0)c[t]=Math.max(0,c[t]-dt);
    if(c.gunT>0&&state==='race'&&!(c.dead>0)){c.gunCD=(c.gunCD||0)-dt;if(c.gunCD<=0){c.gunCD=.07;fireBullet(c)}}}}
function mkCar(o){const c={pos:new V3(),q:new THREE.Quaternion(),st:MODELS[o.model],v:buildShip(o.col,o.model,o.me&&o.model===CI&&!!custom,o.look),vb:[o.col,o.model,o.me&&o.model===CI&&!!custom,o.look],...o};cars.push(c);if(o.me)player=c;if(o.nid)NET.byId.set(o.nid,c);return c}
function makeNetCars(cf,hp){clearCars();NET.byId.clear();const pres=id=>{const p=NET.peers.find(x=>x.peer===id);return p&&p.presence||{}};
  cf.roster.slice(0,6).forEach(id=>{const pr=pres(id),me=id===NET.me,m=me?opt.model:(pr.m===CI?0:clamp(pr.m|0,0,BASEN-1)),ci=me?opt.color:clamp(pr.c|0,0,ACC.length-1),g0=accHex(ci)||MODELS[m].glow;mkCar({look:me?myLook():{paint:pr.p==='custom'&&pr.cp?(a=>({h:+a[0]||0,s:+a[1]||0,l:+a[2]||50,f:+a[3]||0,g:+a[4]||0,h2:+a[5]||0}))(String(pr.cp).split(',')):PAINTS.some(p=>p.id===pr.p&&p.id!=='custom')?pr.p:'base',patc:PATC.some(c=>c.id&&c.id===pr.pc)?pr.pc:null,fs:FSTY.some(f=>f.id===pr.fs)?pr.fs:'plasma',pat:PATS.some(p=>p.id===pr.pt)?pr.pt:'none',flame:FLAMES.some(f=>f.id===pr.fl)?pr.fl:null,na:neonAnim(ci),mods:Object.fromEntries(String(pr.md||'').split(',').map(id=>MODS.find(m=>m.id===id)).filter(Boolean).map(m=>[m.s,m.id]))},name:me?(store.nick||'Toi'):(nickOk(pr.n)||'Pilote'),col:[g0,g0],model:m,me,skill:1,nid:id,remote:!me})});
  const nb=clamp(cf.bots|0,0,Math.max(0,6-cars.length));for(let b=0;b<nb;b++){const m=(b*2+1)%6;mkCar({name:AINAMES[b%5],col:[MODELS[m].glow,MODELS[m].glow],model:m,me:false,skill:DIFF[1].k,nid:hp+'#'+b,remote:hp!==NET.me,bot:true})}
  if(!player)mkCar({name:'Toi',col:[MODELS[opt.model].glow,MODELS[opt.model].glow],model:opt.model,me:true,skill:1,nid:NET.me,remote:false});fixShips()}
// a car built before its real ship finished loading gets a placeholder: load it now and swap the real ship in
function fixShips(){if(!shipLoader)return;for(const c of cars){const m=c.model;if(m<BASEN&&!SHIPGEO[m]&&c.vb)shipLoader(m).then(()=>{if(SHIPGEO[m]&&cars.includes(c)&&c.model===m)swapShip(c)}).catch(()=>{})}}
function swapShip(c){const o=c.v,keep=new Set([flameGeo]);for(const k in SHIPGEO){const s2=SHIPGEO[k];if(s2){keep.add(s2.g);if(s2.lo)keep.add(s2.lo)}}
  let nv;try{nv=buildShip(...c.vb)}catch(e){return}nv.g.position.copy(o.g.position);nv.g.quaternion.copy(o.g.quaternion);nv.g.scale.copy(o.g.scale);nv.g.visible=o.g.visible;if(nv.ug&&o.ug){nv.ug.visible=o.ug.visible;nv.ug.position.copy(o.ug.position);nv.ug.quaternion.copy(o.ug.quaternion)}if(nv.mk&&o.mk)nv.mk.visible=o.mk.visible;
  scene.remove(o.g);scene.remove(o.ug);if(o.mk)scene.remove(o.mk);for(const f of o.fl)scene.remove(f.tr.m);try{freeObj(o.g,keep);freeObj(o.ug,keep);if(o.mk)freeObj(o.mk,keep);for(const f of o.fl)freeObj(f.tr.m,keep)}catch(e){}c.v=nv}
async function netStart(cf,hp){const def=TRACKS.find(t=>t.id===cf.trk)||TRACKS[0];NET.racing=false;
  if(loadedId!==def.id){$('busy').hidden=false;await tick();await tick();await loadWorld(def);try{liteMats(WG)}catch(e){}$('busy').hidden=true}
  makeNetCars(cf,hp);resetCars();NET.ev=[];NET.seen={};for(const p of NET.peers){const ev=p.presence&&p.presence.ev;if(Array.isArray(ev))NET.seen[p.peer]=Math.max(0,...ev.map(e=>+e[0]||0))}
  NET.t0=Math.max(cf.t0,Date.now()+1500);NET.racing=true;startRace(true);countT=(NET.t0-Date.now())/1000+.6;netSend(true)}
function toLobby(){NET.racing=false;state='online';$('onA').hidden=true;$('onB').hidden=false;paused=false;clearWorld();setCarsVisible(false);ui('online');renderLobby();netSend(true);if(eng)eng.bus.gain.value=0}
function renderLobby(){if(!NET.on)return;const hs=humans(),host=isHost(),hp=hostPeer(),hn=hp?nickOk(hp.presence.n)||'l’hôte':'l’hôte';
  const stOf=p=>p.sameTab?(state==='online'?'lobby':'menu'):(p.presence.st||'lobby'),lbl={lobby:'<b class="rdy">PRÊT</b>',race:'<b class="busy">EN COURSE</b>',menu:'<b class="busy">DANS LES MENUS</b>'};
  $('onList').innerHTML=hs.map(p=>{const pr=p.presence,m=pr.m===CI?0:clamp(pr.m|0,0,BASEN-1);return`<li><span style="background:${accHex(clamp(pr.c|0,0,ACC.length-1))||MODELS[m].glow}"></span>${esc(nickOk(pr.n)||'Pilote')}<small>${esc(MODELS[m].n)}${p===hp?' · hôte':''}${p.sameTab?' · toi':''}</small>${lbl[stOf(p)]||''}</li>`}).join('')+(host&&hs.length<2?'<li class="wait"><span></span>En attente d’un ami…<small>il apparaîtra ici dès qu’il aura rejoint</small></li>':'')||'<li>Connexion…</li>';
  $('onHostOpts').hidden=!host;$('onGo').hidden=!host;const sel=host?NET.sel:(hp&&hp.presence.sel)||{};const t=TRACKS.find(x=>x.id===sel.trk);
  const ready=hs.filter(p=>stOf(p)==='lobby').length,notReady=hs.length-ready;
  $('onGo').textContent=hs.length<2?'LANCER SEUL (AVEC BOTS)':`LANCER · ${ready} PILOTE${ready>1?'S':''}`;
  $('onWait').innerHTML=host?(hs.length<2?'<b>1.</b> Touche <b>INVITER</b> et envoie le lien à ton ami · <b>2.</b> attends qu’il apparaisse ci-dessus · <b>3.</b> touche <b>LANCER</b>.':notReady?`${notReady} pilote${notReady>1?'s':''} pas encore prêt${notReady>1?'s':''} : attends un peu ou lance sans ${notReady>1?'eux':'lui'}.`:'Tout le monde est prêt, lance la course !'):(hp&&hp.presence.st==='race'?`${esc(hn)} est en pleine course. Tu seras dans la suivante, reste ici.`:`Tu es dans la partie de <b>${esc(hn)}</b>${t?' · '+esc(t.name)+(t.arena?' (combat)':'')+' · '+(sel.bots|0)+' bots':''}. La course démarre dès qu’${esc(hn)} touche LANCER.`);
  $('onTrk').querySelectorAll('button').forEach(b=>b.classList.toggle('sel',b.dataset.v===NET.sel.trk));$('onBots').querySelectorAll('button').forEach(b=>b.classList.toggle('sel',+b.dataset.v===NET.sel.bots))}
function netLaunch(){if(!isHost())return;const roster=humans().filter(p=>p.sameTab||(p.presence&&p.presence.st==='lobby')).slice(0,6).map(p=>p.peer);NET.cfg={go:Date.now(),trk:NET.sel.trk,bots:NET.sel.bots,t0:Date.now()+6500,roster};netSend(true);NET.lastGo=NET.cfg.go;netStart(NET.cfg,NET.me)}

// ================= INPUT =================
const keys={},tp={};let fireQ=false,jumpQ=false;
addEventListener('keydown',e=>{if(e.repeat)return;keys[e.code]=true;if(e.code==='Space'||e.code==='ArrowUp')jumpQ=true;if(e.code==='KeyF'||e.code==='Enter'||e.code==='KeyE')fireQ=true;if(e.code==='Escape'||e.code==='KeyP')togglePause()});
addEventListener('keyup',e=>{keys[e.code]=false});
const steerPtr=new Map(),lp=$('lp'),lpDir=e=>{const r=lp.getBoundingClientRect();return e.clientX<r.left+r.width/2?1:-1};
const padVis=()=>{const v=[...steerPtr.values()];$('leftB').classList.toggle('on',v.includes(1));$('rightB').classList.toggle('on',v.includes(-1))};
lp.addEventListener('pointerdown',e=>{e.preventDefault();try{lp.setPointerCapture(e.pointerId)}catch(_){}steerPtr.set(e.pointerId,lpDir(e));padVis()});
lp.addEventListener('pointermove',e=>{if(steerPtr.has(e.pointerId)){steerPtr.set(e.pointerId,lpDir(e));padVis()}});
for(const t of['pointerup','pointercancel','lostpointercapture'])lp.addEventListener(t,e=>{steerPtr.delete(e.pointerId);padVis()});
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}tp[k]=true;b.classList.add('on');if(k==='fire')fireQ=true;if(k==='jump')jumpQ=true});
  for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{tp[k]=false;b.classList.remove('on')})});
addEventListener('contextmenu',e=>e.preventDefault());
// Tilt steering: reads the gravity vector (no Euler-angle flips when the phone is held upright), works in both landscape directions,
// re-centres itself during the countdown, smoothed, with a dead zone and a progressive curve.
const TILT={raw:0,sm:0,zero:0,ok:false,t:0,src:''};let tiltV=0;
function scrAngle(){const a=(screen.orientation&&typeof screen.orientation.angle==='number')?screen.orientation.angle:(window.orientation||0);return((a%360)+360)%360}
function tiltFeed(roll,src){if(!opt.tilt||!isFinite(roll))return;if(TILT.src&&TILT.src!==src&&src==='o')return;TILT.src=src;const n=performance.now(),dt=Math.min(.1,(n-(TILT.t||n))/1000);TILT.t=n;
  TILT.raw=roll;if(!TILT.ok){TILT.sm=roll;TILT.zero=0;TILT.ok=true}
  {const dv=(roll-(TILT.pr??roll))/Math.max(dt,1e-3);TILT.pr=roll;TILT.dv=(TILT.dv||0)+(dv-(TILT.dv||0))*(1-Math.exp(-dt/.06));const tau=1/(TAU*(1.2+.045*Math.abs(TILT.dv)));TILT.sm+=(roll-TILT.sm)*(1-Math.exp(-dt/tau))}
  if(state==='count'||(state==='tunnel'&&TUN.count>0))TILT.zero+=(clamp(TILT.sm,-25,25)-TILT.zero)*(1-Math.exp(-dt/.25));
  let v=(TILT.sm-TILT.zero)*(opt.tiltInv?-1:1);const dz=1.1,amp=[10,15,23][opt.tiltAmp];
  v=Math.abs(v)<dz?0:(v-Math.sign(v)*dz)/(amp-dz);v=clamp(v,-1,1);tiltV=Math.sign(v)*(.55*Math.abs(v)+.45*v*v);if(state==='race'&&Math.abs(TILT.sm-TILT.zero)<4)TILT.zero+=(TILT.sm-TILT.zero)*(1-Math.exp(-dt/6));
  const ind=$('tiltInd');if(ind&&!ind.hidden)ind.firstChild.style.transform=`translateX(${(tiltV*-70).toFixed(1)}px)`}
addEventListener('devicemotion',e=>{const g=e.accelerationIncludingGravity;if(!g||g.x==null)return;const a=scrAngle();
  // gravity component along the screen's horizontal axis, in degrees of roll (positive = phone turned to the left = steer left)
  const gx=a===90?-g.y:a===270?g.y:a===180?-g.x:g.x,gm=Math.hypot(g.x,g.y,g.z)||9.81;tiltFeed(Math.asin(clamp(gx/gm,-1,1))*57.3,'m')});
addEventListener('deviceorientation',e=>{if(e.beta==null||TILT.src==='m')return;const a=scrAngle();const v=a===90?-e.beta:a===270?e.beta:-e.gamma;tiltFeed(v,'o')});
function lockOrient(on){try{if(on&&opt.tilt&&screen.orientation&&screen.orientation.lock)screen.orientation.lock(screen.orientation.type).catch(()=>{});else if(!on&&screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}}
const tSm={v:0,t:0};addEventListener('keydown',e=>{if(e.code==='KeyH'||e.code==='ShiftLeft'||e.code==='KeyN')useHyper()});

// ================= MANETTE (Gamepad API) =================
// boutons par POSITION (pareil sur toutes les manettes) :
// course : stick gauche / croix = diriger · gâchettes et boutons arrière droits (RT/RB) + LB = tir · LT = frein
//          bouton du bas = hyper · bouton de droite = saut · bouton de gauche = frein · bouton du haut (maintenu) = regarder en arrière · Start = pause
// menus  : stick / croix = se déplacer · bas = valider · droite = retour · LB/RB = précédent/suivant
const GPD={on:false,idx:-1,prev:{},steer:0,brake:false,look:false,navT:0,foc:null,used:0};
addEventListener('gamepadconnected',e=>{GPD.on=true;GPD.idx=e.gamepad.index;try{msg('MANETTE CONNECTÉE',1400,true)}catch(_){}});
addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===GPD.idx){GPD.on=false;GPD.idx=-1;GPD.steer=0;GPD.brake=false;GPD.look=false;gpMode(false)}});
addEventListener('mousemove',()=>{if(GPD.used)gpMode(false)},{passive:true});addEventListener('touchstart',()=>{if(GPD.used)gpMode(false)},{passive:true});
function gpMode(on){GPD.used=on?1:0;document.body.classList.toggle('gpmode',!!on);if(!on&&GPD.foc){GPD.foc.classList.remove('gpf');GPD.foc=null}}
// read a pad into named buttons, whatever its mapping (standard / XInput or DirectInput like the Logitech "D" mode)
const GPSTD={down:0,right:1,left:2,up:3,lb:4,rb:5,lt:6,rt:7,back:8,start:9,du:12,dd:13,dl:14,dr:15},GPDI={down:1,right:2,left:0,up:3,lb:4,rb:5,lt:6,rt:7,back:8,start:9};
function gpRead(g){const st=g.mapping==='standard',M=st?GPSTD:GPDI,b=i=>!!(g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.5)),o={};for(const k in M)o[k]=b(M[k]);
  if(!st){o.du=o.dd=o.dl=o.dr=false;const h=g.axes[9];if(h!=null&&Math.abs(h)<=1.05){const d=Math.round((h+1)/(2/7))%8;o.du=d===7||d===0||d===1;o.dr=d>=1&&d<=3;o.dd=d>=3&&d<=5;o.dl=d>=5&&d<=7}}
  o.any=g.buttons.some(x=>x&&x.pressed);return o}
function gpRumble(ms){try{const g=navigator.getGamepads&&navigator.getGamepads()[GPD.idx];const a=g&&g.vibrationActuator;if(a&&a.playEffect)a.playEffect('dual-rumble',{duration:Math.min(400,ms*2),strongMagnitude:.7,weakMagnitude:.5})}catch(_){}}
// an element counts only if it is really on screen and not covered by another screen
const gpScroller=el=>{let e=el.parentElement;while(e&&e!==document.body){const cs=getComputedStyle(e);if(/(auto|scroll)/.test(cs.overflowX+cs.overflowY)&&(e.scrollWidth>e.clientWidth+4||e.scrollHeight>e.clientHeight+4))return e;e=e.parentElement}return null};
function gpVis(el){if(!el||el.disabled||el.closest('[hidden]'))return false;const r=el.getBoundingClientRect();if(r.width<6||r.height<6)return false;
  const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.pointerEvents==='none'||cs.display==='none')return false;
  if(r.bottom<2||r.top>innerHeight-2||r.right<2||r.left>innerWidth-2){const sc=gpScroller(el);return !!sc&&sc!==el&&gpVis(sc)}
  const x=clamp(r.left+r.width/2,1,innerWidth-2),y=clamp(r.top+r.height/2,1,innerHeight-2),h=document.elementFromPoint(x,y);return !!h&&(h===el||el.contains(h)||h.contains(el))}
function gpTargets(){return[...document.querySelectorAll('button,[role=button],a[href],input:not([type=hidden]):not([type=text]),select,[data-i],[data-k],.gsl,.pick')].filter(el=>!el.closest('#hud')&&!(el.parentElement&&el.parentElement.closest('button'))&&gpVis(el)).filter((el,_,A)=>!A.some(o=>o!==el&&el.contains(o)))}
const gpKey=el=>el.id?'#'+el.id:el.tagName+'.'+(el.className||'').toString().split(' ')[0]+'['+(el.dataset.i||el.dataset.k||'')+']';
function gpFocus(el){if(GPD.foc)GPD.foc.classList.remove('gpf');GPD.foc=el;if(el){GPD.key=gpKey(el);const r=el.getBoundingClientRect();GPD.lx=r.left+r.width/2;GPD.ly=r.top+r.height/2;el.classList.add('gpf');try{el.focus({preventScroll:true})}catch(_){}try{el.scrollIntoView({block:'nearest',inline:'nearest'})}catch(_){}}}
function gpDefault(L){if(GPD.key){const same=L.find(e=>gpKey(e)===GPD.key);if(same)return same}
  const pref=['goRace','tGo','gRace','againB','rkOk','onGo','plBuy'];for(const id of pref){const e=$(id);if(e&&L.includes(e))return e}
  const sel=L.find(e=>/\b(sel|on|active)\b/.test(e.className));if(sel)return sel;return L.find(e=>!e.classList.contains('back')&&!/X$|Close$|close$/.test(e.id||'')&&!/^(✕|×|‹|<)$/.test((e.textContent||'').trim()))||L[0]}
function gpMove(dx,dy){const L=gpTargets();if(!L.length)return;if(!GPD.foc||!L.includes(GPD.foc)){gpFocus(gpDefault(L));return}
  const a=GPD.foc.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,bs=1e9;
  for(const el of L){if(el===GPD.foc)continue;const b=el.getBoundingClientRect(),bx=b.left+b.width/2,by=b.top+b.height/2,vx=bx-ax,vy=by-ay,along=vx*dx+vy*dy;if(along<=6)continue;const side=Math.abs(vx*dy)+Math.abs(vy*dx);const sc=along+side*3;if(sc<bs){bs=sc;best=el}}
  if(best){gpFocus(best);try{sfx('ui',.2)}catch(_){}}}
function gpBack(){if(!$('pause').hidden){togglePause();return}const L=gpTargets();const b=L.find(el=>el.classList.contains('back'))||L.find(el=>/(^|[a-z])(Back|Close|X)$|^back|Back$/.test(el.id||''))||L.find(el=>/^(✕|×|‹|<|←)$/.test((el.textContent||'').trim()));if(b){b.click();try{sfx('ui',.3)}catch(_){}}}
function gpPoll(dt){if(!navigator.getGamepads)return;let g=GPD.on?navigator.getGamepads()[GPD.idx]:null;if(!g){g=[...navigator.getGamepads()].find(x=>x&&x.connected);if(!g)return;GPD.on=true;GPD.idx=g.index}
  const b=gpRead(g),E=k=>b[k]&&!GPD.prev[k];
  const ax=g.axes[0]||0,ay=g.axes[1]||0,dz=v=>Math.abs(v)<.16?0:Math.sign(v)*(Math.abs(v)-.16)/.84;
  if(b.any||Math.abs(ax)>.5||Math.abs(ay)>.5){if(!GPD.used)gpMode(true)}
  const driving=(state==='race'||state==='count'||state==='tunnel')&&$('pause').hidden;
  if(driving){if(GPD.foc)gpFocus(null);
    // left = +1 in this game (same as the left arrow key)
    GPD.steer=clamp(-dz(ax)+(b.dl?1:0)-(b.dr?1:0),-1,1);GPD.brake=b.left||b.lt;GPD.look=b.up;
    if(E('right'))jumpQ=true;if(E('rt')||E('rb')||E('lb'))fireQ=true;if(E('down'))useHyper();if(E('start')||E('back'))togglePause()}
  else{GPD.steer=0;GPD.brake=false;GPD.look=false;
    if(GPD.used){const L=gpTargets();if(L.length&&(!GPD.foc||!L.includes(GPD.foc)))gpFocus(gpDefault(L))}
    const dx=(b.dr?1:0)-(b.dl?1:0)+(ax>.55?1:ax<-.55?-1:0),dy=(b.dd?1:0)-(b.du?1:0)+(ay>.55?1:ay<-.55?-1:0);
    if(dx||dy){GPD.navT-=dt;if(GPD.navT<=0){const f=GPD.foc;
        if(dx&&!dy&&f&&f.tagName==='INPUT'&&f.type==='range'){const st=+(f.step||1)||1;f.value=clamp(+f.value+Math.sign(dx)*st*Math.max(1,Math.round((+f.max-+f.min)/st/20)),+f.min,+f.max);f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}))}
        else if(dx&&!dy&&f&&f.tagName==='SELECT'){f.selectedIndex=clamp(f.selectedIndex+Math.sign(dx),0,f.options.length-1);f.dispatchEvent(new Event('change',{bubbles:true}))}
        else if(Math.abs(dy)>=Math.abs(dx))gpMove(0,Math.sign(dy));else gpMove(Math.sign(dx),0);GPD.navT=GPD.held?.14:.38;GPD.held=1}}else{GPD.navT=0;GPD.held=0}
    if(E('down')&&GPD.foc){const f=GPD.foc;if(f.tagName==='INPUT'&&f.type==='checkbox'){f.checked=!f.checked;f.dispatchEvent(new Event('change',{bubbles:true}));f.dispatchEvent(new Event('input',{bubbles:true}))}else f.click();try{sfx('ui',.3)}catch(_){}}
    for(const[k,ids]of[['lb',['gPrev','plPrev']],['rb',['gNext','plNext']]])if(E(k))for(const id of ids){const e=$(id);if(e&&gpVis(e)){e.click();break}}
    if(E('right'))gpBack();if(E('start')&&(state==='race'||state==='count'||state==='tunnel'))togglePause()}
  GPD.prev=b}
function playerInput(){if(NET.on&&!$('pause').hidden)return{steer:0,brake:true,jump:false,hold:true};let s=(opt.tilt?tiltV:0)+(GPD.on?GPD.steer:0);if(keys.ArrowLeft||keys.KeyA||keys.KeyQ)s+=1;if(keys.ArrowRight||keys.KeyD)s-=1;let tr=0;for(const v of steerPtr.values())tr+=v;tr=clamp(tr,-1,1);{const n=performance.now(),dt=Math.min(.05,(n-(tSm.t||n))/1000);tSm.t=n;if(tr===0||Math.sign(tr)!==Math.sign(tSm.v))tSm.v=tr===0?0:tr*.25;else tSm.v+=(tr-tSm.v)*(1-Math.exp(-(opt.assist?5:12)*dt));s+=tSm.v}return{steer:clamp(s,-1,1)*opt.sens/100,brake:!!(keys.ArrowDown||keys.KeyS||tp.brake||GPD.brake),jump:jumpQ}}

// ================= AUDIO =================
const SB={},SFXN=['vec7','boom','boom_s','boost','emp','impact','laser','mine','pass','pick7','plasma','rocket','scrape','shield','tick7','cnt7','go7','fin','ui7','hop','hitfx','catch','free','rch7'],SRAW={};
for(const n of SFXN)fetch('sfx/'+n+'.mp3?v=2').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{SRAW[n]=b;decS()}).catch(()=>{});
function decS(){if(!AC)return;for(const n in SRAW){const b=SRAW[n];delete SRAW[n];AC.decodeAudioData(b).then(buf=>{SB[n]=buf;}).catch(()=>{})}}
// Rickyracer pilot voice lines (only when the player flies ship 20)
const RVX={buf:[],load:0,next:0,last:-1,cnt:{}};const rickyReset=()=>{RVX.cnt={};RVX.last=-1;RVX.next=0};const isRicky=()=>!!player&&(player.model!=null?player.model:opt.model)===20;
function rickyLoad(){if(RVX.load||!AC)return;RVX.load=1;for(let i=1;i<=9;i++)fetch(`rickyvox/rv${i}.mp3?v=1`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>AC.decodeAudioData(b)).then(buf=>{RVX.buf.push(buf)}).catch(()=>{})}
function rickyVox(kind){if(!isRicky()||!AC||!sfxBus)return;rickyLoad();const now=AC.currentTime,pr={fire:.55,hyper:.9,jump:.35,hit:.75}[kind]||.5;if(now<RVX.next||!RVX.buf.length||Math.random()>pr)return;
  // max 2 times each line per race, never the same line twice in a row
  const ok=RVX.buf.map((_,j)=>j).filter(j=>j!==RVX.last&&(RVX.cnt[j]||0)<2);if(!ok.length)return;const i=ok[Math.floor(Math.random()*ok.length)];RVX.last=i;RVX.cnt[i]=(RVX.cnt[i]||0)+1;const b=RVX.buf[i],src=AC.createBufferSource(),g=AC.createGain();src.buffer=b;g.gain.value=3;src.connect(g);g.connect(sfxBus);src.start(now+.05);RVX.next=now+b.duration+2.2}
let voices=0;function playS(n,vol=1,pan=0,rate=1,rev=.25,t=AC.currentTime){const b=SB[n];if(!b)return false;if(voices>=(opt.aLite?10:24))return false;voices++;const s=AC.createBufferSource();s.onended=()=>{voices--};if(opt.aLite)rev*=.6;s.buffer=b;s.playbackRate.value=rate*(.96+Math.random()*.08);const d=out(pan,rev,vol);s.connect(d);s.start(t);return s}
let AC=null,master=null,sfxBus=null,musBus=null,musDuck=null,revIn=null,eng=null,nbuf=null;
function mkIR(sec,dec){const r=AC.sampleRate,l=r*sec|0,b=AC.createBuffer(2,l,r);for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<l;i++){lp=lp*.6+(Math.random()*2-1)*.4;d[i]=lp*Math.pow(1-i/l,dec)*(i<r*.012?i/(r*.012):1)}}return b}
function initAudio(){if(AC){if(AC.state==='suspended')AC.resume();return}try{const LA=opt.aLite;AC=new(window.AudioContext||window.webkitAudioContext)(LA?{latencyHint:'playback'}:{});
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-20;comp.knee.value=12;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.25;const lim=AC.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.12;lim.connect(AC.destination);
  master=AC.createGain();master.gain.value=opt.vMaster/100;master.connect(lim);
  // effects chain: sub-bass cut -> gentle compressor -> master. The music goes around it, so explosions no longer make everything pump
  const hpf=AC.createBiquadFilter();hpf.type='highpass';hpf.frequency.value=42;hpf.Q.value=.6;hpf.connect(comp);const cOut=AC.createGain();cOut.gain.value=.64;/* after the compressor, so the cut is really heard */comp.connect(cOut);cOut.connect(master);
  sfxBus=AC.createGain();sfxBus.gain.value=opt.vSfx/90*.5;sfxBus.connect(hpf);
  revIn=AC.createGain();if(LA){const dl=AC.createDelay(.5),fb=AC.createGain(),lp=AC.createBiquadFilter(),wet=AC.createGain();dl.delayTime.value=.13;fb.gain.value=.28;lp.type='lowpass';lp.frequency.value=2200;wet.gain.value=.22;revIn.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(master)}else{const conv=AC.createConvolver();conv.buffer=mkIR(2.6,2.8);const wet=AC.createGain();wet.gain.value=.38;conv.connect(wet);wet.connect(master);revIn.connect(conv)}
  musBus=AC.createGain();musBus.gain.value=opt.vMus/100;musDuck=AC.createGain();musBus.connect(musDuck);const mUp=AC.createGain();mUp.gain.value=2;/* level the old shared compressor used to add */musDuck.connect(mUp);mUp.connect(master);
  nbuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  eng=buildEngine(player&&player.model<ESHIP.length?player.model:0);decS();mus.next=AC.currentTime+.1;tryMusic()}catch(e){AC=null}}
function out(pan=0,rev=.2,vol=1){const g=AC.createGain();g.gain.value=vol;let o=g;if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);g.connect(p);o=p}o.connect(sfxBus);if(rev>0){const r=AC.createGain();r.gain.value=rev;o.connect(r);r.connect(revIn)}return g}
function nz(t,dur,type,f0,f1,q,vol,dst,att=.003){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nbuf;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(dst);s.start(t,Math.random()*1.5);s.stop(t+dur+.05)}
function osc(t,dur,type,f0,f1,vol,dst,att=.004){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(10,f1),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dst);o.start(t);o.stop(t+dur+.05)}
function noise(dur,freq,type,vol,bus=sfxBus,t=AC.currentTime){nz(t,dur,type,freq,freq,1,vol,bus,.002)}
function tone(f0,f1,dur,type,vol,delay=0,bus=sfxBus,t0){osc((t0??AC.currentTime)+delay,dur,type,f0,f1,vol,bus,.003)}
function panOf(p){if(!p)return 0;const r=new V3().setFromMatrixColumn(camera.matrixWorld,0),d=p.clone().sub(camera.position);const l=d.length()||1;return clamp(d.dot(r)/l*1.3,-1,1)}
const SMAP={fire:['rocket',.85,1,.12],gun:['laser',.5,1,.04],drop:['mine',.8,1,.1],shield:['shield',.75,1,.12],turbo:['boost',.85,1,.1],zap:['emp',.95,1,.15],pick:['pick7',.5,1,.1],roll:['tick7',.3,1,0],obst:['hitfx',.95,1,.12],catch:['catch',.9,1,.1],free:['free',.85,1,.15],wall:['scrape',.7,1,.08],slip:['plasma',.7,1,.1],count:['cnt7',.62,1,.1],go:['go7',.75,1,.15],finish:['fin',.85,1,.15],ui:['ui7',.38,1,.06],hop:['hop',.6,1,.06]};
// big impacts briefly pull the music back so they read clearly without being loud
function duck(a){if(!musDuck||a<.05)return;const g=musDuck.gain,t=AC.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(1-a,t,.02);g.setTargetAtTime(1,t+.16,.22)}
function sfx(k,v=1,pan=0){if(!AC||v<=.02)return;const t=AC.currentTime;try{
  if(k==='boom'&&SB.boom){const dt=t-(sfx.lb||0);sfx.lb=t;const st=dt<.25?.4:1;playS(v>.55?'boom':'boom_s',Math.min(.5,v*.5)*st,pan,1,.12);duck(.35*Math.min(1,v)*st);return}
  if(k==='recharge'&&SB.rch7){playS('rch7',.16,0,.85+Math.min(1,v)*.5,.03);return}
  if(k==='pass'&&SB.pass){playS('pass',v*.9,pan,1,.05);return}
  const m=SMAP[k];if(m&&SB[m[0]]){playS(m[0],m[1]*v,pan,m[2],m[3]);return}
  switch(k){
  case'boom':{const d=out(pan,.5,v*.45);osc(t,1.5,'sine',85,26,1,d,.005);osc(t,.4,'triangle',220,60,.35,d,.003);nz(t,1.9,'lowpass',6000,160,.7,.9,d,.003);nz(t+.03,.7,'highpass',4000,1800,.5,.22,d,.002);for(let i=0;i<6;i++)nz(t+.12+i*rnd(.05,.14),.07,'bandpass',rnd(1500,5000),900,3,.18,d,.001);break}
  case'fire':{const d=out(pan,.4,v);osc(t,.22,'sine',150,42,.7,d,.002);nz(t,.8,'bandpass',4200,450,1.4,.55,d,.012);osc(t,.7,'sawtooth',460,85,.06,d,.02);nz(t+.05,.5,'highpass',8000,3000,.6,.08,d,.02);break}
  case'gun':{const d=out(pan,.15,v);osc(t,.1,'square',2800,380,.1,d,.001);osc(t,.07,'sine',6200,1600,.06,d,.001);nz(t,.03,'highpass',9000,9000,1,.08,d,.001);break}
  case'drop':{const d=out(pan,.35,v);osc(t,.4,'triangle',392,388,.28,d,.001);osc(t,.35,'triangle',587,580,.14,d,.001);nz(t,.04,'highpass',7000,6000,1,.3,d,.001);osc(t+.28,.07,'sine',1900,1900,.1,d,.002);osc(t+.46,.07,'sine',1900,1900,.1,d,.002);break}
  case'shield':{const d=out(0,.55,v);[523,784,1046,1568].forEach((f,i)=>osc(t+i*.035,1.2,'sine',f*.92,f,.07,d,.05));nz(t,.9,'bandpass',5000,9500,6,.06,d,.06);break}
  case'turbo':{const d=out(0,.35,v);nz(t,1.2,'bandpass',260,4600,1.1,.5,d,.06);osc(t,1,'sawtooth',105,540,.07,d,.06);osc(t,1,'sawtooth',108,556,.07,d,.06);osc(t,.25,'sine',90,45,.4,d,.004);break}
  case'zap':{const d=out(0,.65,v);osc(t,.8,'square',2600,42,.13,d,.002);nz(t,.6,'highpass',8000,1800,.7,.35,d,.002);osc(t,1.3,'sine',65,28,.5,d,.01);for(let i=0;i<5;i++)nz(t+i*.07,.05,'bandpass',rnd(3000,7000),2000,4,.15,d,.001);break}
  case'pick':{const d=out(0,.4,v);osc(t,.2,'sine',1318,1318,.17,d,.002);osc(t+.07,.35,'sine',1760,1760,.15,d,.002);osc(t+.07,.35,'sine',2637,2637,.05,d,.002);break}
  case'roll':{osc(t,.025,'sine',2700,2700,.04,out(0,0,v),.001);break}
  case'hop':{const d=out(0,.25,v);nz(t,.4,'bandpass',500,2600,3,.25,d,.01);osc(t,.32,'sine',170,430,.22,d,.01);break}
  case'wall':{const d=out(pan,.3,v);nz(t,.4,'bandpass',2800,1700,9,.5,d,.002);osc(t,.6,'sine',3150,3080,.07,d,.002);osc(t,.7,'sine',4720,4660,.045,d,.002);osc(t,.22,'sine',130,55,.4,d,.002);break}
  case'obst':{const d=out(pan,.5,v);nz(t,.7,'lowpass',3500,180,1,.85,d,.002);osc(t,.55,'sine',105,32,.9,d,.002);osc(t,1,'sine',2280,2240,.08,d,.002);osc(t,1.2,'sine',3460,3420,.05,d,.002);break}
  case'slip':{const d=out(pan,.3,v);nz(t,.8,'bandpass',1500,600,5,.32,d,.02);osc(t,.7,'sine',950,280,.09,d,.02);break}
  case'pass':{const d=out(pan,.2,v);nz(t,.6,'bandpass',2600,320,2.2,.5,d,.05);osc(t,.55,'sawtooth',480,160,.045,d,.04);osc(t,.55,'sine',960,320,.04,d,.04);break}
  case'count':{const d=out(0,.45,v);osc(t,.3,'sine',880,880,.3,d,.002);osc(t,.3,'sine',1760,1760,.05,d,.002);break}
  case'go':{const d=out(0,.55,v);osc(t,1,'sine',1760,1760,.3,d,.002);osc(t,1,'sine',2637,2637,.07,d,.002);nz(t,.7,'bandpass',700,5200,1,.22,d,.06);break}
  case'ui':{osc(t,.06,'sine',1500,1950,.07,out(0,.12,v),.002);break}
  case'recharge':{osc(t,.14,'sine',600+v*900,660+v*900,.05,out(0,.1),.01);break}
  case'finish':{const d=out(0,.55,v);[523,659,784,1046,1318].forEach((f,i)=>{osc(t+i*.11,.55,'sine',f,f,.15,d,.005);osc(t+i*.11,.55,'triangle',f*2,f*2,.03,d,.005)});break}}}catch(e){}}
const MIR={cam:null,el:null,r:null,rt:0,f:0};addEventListener('resize',()=>{MIR.r=null});
function drawMirror(){const on=opt.mirror&&!LITE&&player&&player.pos&&player.q&&state==='race'&&!TUN.on&&!paused,el=MIR.el||(MIR.el=$('mirror'));if(el&&el.hidden!==!on)el.hidden=!on;if(!on||!el){MIR.f=0;return}
  const now=performance.now();if(!MIR.r||now-MIR.rt>1500){MIR.r=el.getBoundingClientRect();MIR.rt=now}const r=MIR.r;if(r.width<10)return;
  const pr=renderer.getPixelRatio(),w=Math.max(16,Math.round(r.width*pr*.85)),h=Math.max(8,Math.round(r.height*pr*.85));
  if(!MIR.T){MIR.T=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType});MIR.bs=new THREE.Scene();MIR.bc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:MIR.T.texture,depthTest:false,depthWrite:false}));q.frustumCulled=false;MIR.bs.add(q);MIR.f=0}else if(MIR.T.width!==w||MIR.T.height!==h){MIR.T.setSize(w,h);MIR.f=0}
  const cc=renderer.getClearColor(MIR.cc||(MIR.cc=new THREE.Color())).getHex(),ca=renderer.getClearAlpha(),ac=renderer.autoClear;
  if((MIR.f++&1)===0){if(!MIR.cam)MIR.cam=new THREE.PerspectiveCamera(46,3,.5,420);const c=MIR.cam,f=_hf.set(0,0,1).applyQuaternion(player.q),u=_hu.set(0,1,0).applyQuaternion(player.q);
    c.aspect=r.width/r.height;c.updateProjectionMatrix();c.position.copy(player.pos).addScaledVector(u,1.7).addScaledVector(f,-1.2);c.up.copy(u);c.lookAt(c.position.x-f.x*30+u.x*-2,c.position.y-f.y*30-u.y*2,c.position.z-f.z*30-u.z*2);
    const pv=player.v&&player.v.g.visible;if(player.v)player.v.g.visible=false;renderer.setRenderTarget(MIR.T);renderer.setClearColor(0x05020e,1);renderer.autoClear=true;renderer.render(scene,c);renderer.setRenderTarget(null);if(player.v)player.v.g.visible=pv}
  const sz=renderer.getSize(MIR.sz||(MIR.sz=new THREE.Vector2())),y=innerHeight-r.bottom;renderer.autoClear=false;renderer.setScissorTest(true);renderer.setViewport(r.left,y,r.width,r.height);renderer.setScissor(r.left,y,r.width,r.height);renderer.render(MIR.bs,MIR.bc);renderer.setScissorTest(false);renderer.setViewport(0,0,sz.x,sz.y);renderer.setClearColor(cc,ca);renderer.autoClear=ac}
// ================= SHIP ENGINES: one voice per ship, purely tonal (no white noise = no vacuum cleaner) =================
// w wave · f base Hz · s how much the pitch climbs with speed · d detuned layers · fm [ratio,index] growl · a/b formants [Hz,span,Q,level] · p pulse [Hz,span,depth,shape]
// dr drive · h hum layers [ratio,level] · v vibrato [Hz,cents] · g loudness trim (measured so that every ship is equally loud)
const EFAM={
 pod:{sh:1,w:'sawtooth',f:62,s:1.35,d:[1,1.006,.5],fm:[.5,.35],a:[420,520,3,.9],b:[1150,900,4,.4],p:[13,24,.62,'sawtooth'],dr:2.4,h:[[1,.35]],v:[0,0]},      // podracer: beating pistons
 howl:{sh:0.6,w:'sawtooth',f:128,s:.95,d:[1,1.006,1.5],fm:[.25,.5],a:[720,520,5,1],b:[1650,900,6,.55],p:[27,18,.32,'triangle'],dr:2.2,h:[[.5,.3]],v:[6.5,22]},  // twin-ion howl
 ion:{sh:0.4,w:'triangle',f:98,s:1.5,d:[1,1.005,2.003],fm:[2,.45],a:[600,900,1.6,.8],b:[1900,1500,3,.22],p:[7,9,.2,'sine'],dr:1.6,h:[[1,.5],[1.5,.25]],v:[4.5,8]},     // clean ion drive
 heavy:{sh:0.95,w:'square',f:41,s:.95,d:[1,1.007,2.003],fm:[.5,.4],a:[260,360,2.2,1],b:[780,520,3,.4],p:[9,13,.5,'triangle'],dr:3,h:[[1,.55],[2,.2]],v:[0,0]},          // heavy cruiser
 bug:{sh:0.75,w:'sawtooth',f:88,s:1.25,d:[1,1.008,1.5],fm:[.5,.3],a:[520,700,4,.9],b:[1500,1100,5,.4],p:[46,58,.55,'sine'],dr:1.7,h:[[.5,.35]],v:[9,14]},                 // insect wings
 alien:{sh:0.35,w:'sine',f:174,s:1.1,d:[1,1.5,1.007],fm:[.51,.9],a:[640,800,2,.8],b:[1400,900,3,.35],p:[8.5,10,.45,'sine'],dr:2.2,h:[[.5,.45],[.25,.3]],v:[5.2,46]},      // saucer warble
 volt:{sh:0.6,w:'square',f:74,s:1.6,d:[1,1.004,3.01],fm:[3.02,.5],a:[480,800,2.4,.8],b:[2000,1300,5,.3],p:[33,0,.4,'square'],dr:1.8,h:[[1,.4]],v:[0,0]}};               // electric flux drive
// ship -> [family, pitch factor, pulse factor, overrides]
const ESHIP=[['bug',.84,.8],['ion',1,1],['howl',.9,1],['heavy',1.3,.8],['bug',1.12,1.2],['howl',.74,.7],['bug',1.36,1.45],['alien',1,1],['ion',1.32,1.7],['heavy',1,1],['alien',.72,.55],['howl',1.06,1.25],['pod',1.12,1.05],['howl',.62,.45],['pod',.92,1.3],['ion',.8,2.4],['volt',1,1],['heavy',1.55,1.6],['volt',1.3,1.5],['pod',.72,.7],['alien',1.24,1.5],['pod',1.28,.85]];
const EGAIN=[0.83,0.6,0.62,0.47,0.73,0.68,0.69,0.52,0.47,0.55,0.56,0.58,0.76,0.75,0.83,0.77,0.48,0.44,0.46,0.99,0.52,0.72];
let EDRV={};function driveCurve(k){if(EDRV[k])return EDRV[k];const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(x*k)/Math.tanh(k)}return EDRV[k]=c}
function buildEngine(id=0){const S=ESHIP[id]||ESHIP[0],E=EFAM[S[0]],A=AC,osc=[],G=v=>{const g=A.createGain();g.gain.value=v;return g},O=(ty,f)=>{const o=A.createOscillator();o.type=ty;o.frequency.value=f;osc.push(o);return o},F=(ty,f,q)=>{const b=A.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;return b};
  const bus=G(0),rs=G(.16);bus.connect(sfxBus);bus.connect(rs);rs.connect(revIn);const amp=G(0),pul=G(1),top=F('lowpass',3600,.5);amp.connect(pul);pul.connect(top);top.connect(bus);
  // body: detuned layers growled by an FM operator, then soft drive and two moving formants (the "voice" of the engine)
  const mix=G(.34),ws=A.createWaveShaper();ws.curve=driveCurve(E.dr);mix.connect(ws);const f0=E.f*S[1],body=E.d.map(m=>{const o=O(E.w,f0*m);const g=G(m===1?1:.6);o.connect(g);g.connect(mix);return{o,m}});
  const fo=O('sine',f0*E.fm[0]),fg=G(f0*E.fm[1]);fo.connect(fg);for(const b of body)fg.connect(b.o.frequency);
  const lp=F('lowpass',300,.7),lg=G(.55),fa=F('bandpass',E.a[0],E.a[2]),ga=G(E.a[3]),fb=F('bandpass',E.b[0],E.b[2]),gb=G(E.b[3]);ws.connect(lp);lp.connect(lg);lg.connect(amp);ws.connect(fa);fa.connect(ga);ga.connect(amp);ws.connect(fb);fb.connect(gb);gb.connect(amp);
  const hum=E.h.map(([m,l])=>{const o=O('sine',f0*m),g=G(l*.5);o.connect(g);g.connect(amp);return{o,m}});
  // pulse = amplitude beating that speeds up with the ship
  const po=O(E.p[3],E.p[0]*S[2]),pl=F('lowpass',140,.5),pg=G(0);po.connect(pl);pl.connect(pg);pg.connect(pul.gain);
  if(E.v[1]){const vo=O('sine',E.v[0]),vg=G(E.v[1]);vo.connect(vg);for(const b of [...body,...hum])vg.connect(b.o.detune)}
  // afterburner: a fifth and an octave above, only while boosting
  const bx=[1.5,2.01].map(m=>{const o=O('sawtooth',f0*m);return{o,m}}),bf=F('bandpass',1500,2),bg=G(0);for(const b of bx)b.o.connect(bf);bf.connect(bg);bg.connect(pul);
  for(const o of osc)o.start(A.currentTime);return{id,E,S,bus,amp,pul,top,body,hum,fo,fg,lp,fa,fb,po,pg,bx,bf,bg,osc,k:0,lg:EGAIN[id]||1}}
function killEngine(e){if(!e)return;const t=AC.currentTime;try{e.bus.gain.cancelScheduledValues(t);e.bus.gain.setTargetAtTime(0,t,.03);for(const o of e.osc)o.stop(t+.25);setTimeout(()=>{try{e.bus.disconnect()}catch(_){}},400)}catch(_){}}
// Engine simulation: revs live their own life instead of following the speed.
// in: k speed 0..1.5, b boost, air, tn turning 0..1, br braking, sl slope -1..1, tow slipstream 0..1 -> M.r revs, M.ld load, M.cut gear-change gap
const newSim=()=>({r:.2,ld:.5,g:0,cut:0,c:0,k:0,T:0,lim:4,sw:0,wk:0,ph:Math.random()*50,tn:0});
function engSim(M,dt,I,sh){const k=I.k,ac=(k-M.k)/Math.max(dt,.001);M.k=k;M.T+=dt;M.tn+=(I.tn-M.tn)*Math.min(1,dt*7);
  // load: full when accelerating or climbing, eases off in corners and downhill, drops on the brakes
  let ld=.72+clamp(ac*.9,-.45,.35)-M.tn*.5-(I.br?.6:0)+I.sl*.5+(I.b?.35:0)+(I.tow||0)*.12-(I.air?.35:0);ld=clamp(ld,.05,1.25);const was=M.ld;M.ld+=(ld-M.ld)*Math.min(1,dt*(ld>M.ld?5:9));
  const NG=5,gf=Math.min(NG-.001,k*4.6),stdy=Math.abs(M.as=(M.as||0)+(ac-(M.as||0))*Math.min(1,dt*6))<.13;M.st=stdy?Math.min(2,(M.st||0)+dt):Math.max(0,(M.st||0)-dt*5);const top=k>.86||(k>.2&&M.st>.35),g=Math.floor(gf);let tg;
  if(!top){tg=.5+.46*(gf-Math.floor(gf));M.c=.55;if(g!==M.g){if(g>M.g)M.cut=.13;M.g=g}}
  else{ // steady speed (flat out or not): the revs keep climbing under load, then the box shifts and it starts again; corners pull them down
    if(!M.top)M.c=Math.pow(clamp((M.r-.64)/.36,0,.8),1.25);M.g=g;
    M.c+=dt/M.lim*(.35+M.ld*1.05)*(I.b?1.9:1);if(I.br)M.c=Math.max(0,M.c-dt*1.6);
    if(M.c>=1){M.c=rnd01()*.12;M.cut=.14;M.lim=2.6+rnd01()*2.6}
    tg=.64+.36*Math.pow(M.c,.8)}
  M.top=top;
  // corner exit: a short surge when the load comes back
  if(ld-was>.28&&M.wk<=0&&k>.4){M.sw=1;M.wk=.9}M.wk-=dt;M.sw*=Math.exp(-dt*2.6);
  const t=M.T+M.ph,w=Math.sin(t*1.45)*.5+Math.sin(t*3.9+1)*.3+Math.sin(t*8.7+2)*.2;
  tg=lerp(.82,tg,.6+.4*sh)+w*(.018+.035*(1-sh))-M.tn*.13+I.sl*-.09+M.sw*.09+(I.b?.12:0)+(I.air?.16:0)-(I.br?.22:0);
  M.cut=Math.max(0,M.cut-dt);if(M.cut>0)tg-=.1*sh;M.r+=(tg-M.r)*Math.min(1,dt*(M.cut>0?16:tg<M.r?7:5));return M}
const rnd01=()=>Math.random();
// drive the engine voice from the simulation
function setEngine(e,t,on,vol,k,b,M){const E=e.E,S=e.S,T=(p,v,c)=>p.setTargetAtTime(v,t,c),kk=Math.min(1.5,k),r=M.r,ld=M.ld,cut=M.cut>0?1-.62*E.sh:1,
  f=E.f*S[1]*(1+E.s*kk*.5)*(.42+r*.78)*(b?1.07:1);
  T(e.bus.gain,on?vol*e.lg:0,on?.06:.08);T(e.amp.gain,(.24+kk*.2+ld*.3+M.sw*.12+(b?.08:0))*cut,cut<1?.018:.06);for(const o of e.body)T(o.o.frequency,f*o.m,.045);for(const o of e.hum)T(o.o.frequency,f*o.m,.045);for(const o of e.bx)T(o.o.frequency,f*o.m,.045);
  T(e.fo.frequency,f*E.fm[0],.045);T(e.fg.gain,f*E.fm[1]*(.35+ld*.85+M.sw*.4),.07);const br=kk*.35+r*.35+ld*.42;T(e.lp.frequency,190+br*330,.07);T(e.fa.frequency,E.a[0]*.8+E.a[1]*br+(b?160:0),.06);T(e.fb.frequency,E.b[0]*.85+E.b[1]*br+(b?350:0),.06);T(e.top.frequency,1500+br*1900+(b?900:0),.07);
  T(e.po.frequency,(E.p[0]+E.p[1]*(kk*.4+r*.7))*S[2]*(b?1.2:1),.06);T(e.pg.gain,Math.min(.85,E.p[2]*(1.28-ld*.55)),.09);T(e.bg.gain,b?.2:M.sw*.07,b?.05:.2);T(e.bf.frequency,b?1700:900,.18)}
let engT=0,engL=0;const EM=newSim();function updEngine(){if(!eng)return;const now=performance.now();if(opt.aLite){if(now-engT<33)return;engT=now}
  const id=player&&player.model!=null&&player.model<ESHIP.length?player.model:0;if(player&&eng.id!==id){killEngine(eng);eng=buildEngine(id)}
  const dt=clamp((now-engL)/1000,.001,.1);engL=now;
  const c=player,t=AC.currentTime,on=!!(c&&(state==='race'||state==='count'||state==='done'||(state==='tunnel'&&TUN.count<=0))&&!paused&&!(NET.on&&!$('pause').hidden)&&!(c.dead>0)),b=on&&c.boostT>0,k=on?clamp(Math.abs(c.spd)/BASE,0,1.5):0,tun=state==='tunnel';
  let sl=0,tow=0,br=false,tn=0;if(on&&!tun){br=!!(keys.ArrowDown||keys.KeyS||tp.brake||GPD.brake);
    // steering demand + curvature of the road = how hard the ship is cornering
    const st=Math.abs(c.dh||0);if(ARENA)tn=clamp(Math.abs(wrapA((c.dh||0)-(EM.pd||0)))/dt*.35,0,1);else if(N){const i=wi(Math.round(c.s/SP)),q=wi(i+Math.max(2,Math.round(14/SP)));sl=clamp(T[i].y*3.2,-1,1);tn=clamp(st*1.3+Math.acos(clamp(T[i].dot(T[q]),-1,1))*2.6,0,1);for(const o of cars)if(o!==c&&!o.left&&!(o.dead>0)){const d=ws(o.s-c.s);if(d>3&&d<26&&Math.abs(o.lat-c.lat)<2.6){tow=1-d/26;break}}}EM.pd=c.dh||0}
  else if(on&&tun)tn=clamp(Math.abs(wrapA((c.a||0)-(EM.pa||0)))/dt*.3,0,1),EM.pa=c.a||0;
  engSim(EM,dt,{k,b,air:on&&!!c.air,tn,br,sl,tow},eng.E.sh);
  setEngine(eng,t,on,(state==='done'?.3:.8)*opt.vEng/70,k,b,EM)}
// soundtrack: Jeff's track, baked as a seamless 114-bar loop (138 BPM)
const LOOP_LEN=198.260875,MUSV=.55;let track='loading',musicData=null,musicSrc=null;
fetch('music.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{musicData=b;tryMusic()}).catch(()=>{track='fail'});
let introData=null,introDone=false;fetch('voice5.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{introData=b;tryMusic()}).catch(()=>{introData='x';tryMusic()});
function tryMusic(){if(!AC||!musicData||!introData)return;const d=musicData;musicData=null;AC.decodeAudioData(d).then(buf=>{const ch=buf.getChannelData(0);let off=0;while(off<ch.length&&Math.abs(ch[off])<1e-7)off++;const ls=off/buf.sampleRate;
  musicSrc=AC.createBufferSource();musicSrc.buffer=buf;musicSrc.loop=true;musicSrc.loopStart=ls;musicSrc.loopEnd=Math.min(buf.duration,ls+LOOP_LEN);const go=(delay)=>{const fg=AC.createGain();window.THEMEG=fg;musicSrc.connect(fg);fg.connect(musBus);const t0=AC.currentTime+delay;fg.gain.setValueAtTime(0,AC.currentTime);fg.gain.setValueAtTime(0,t0);fg.gain.linearRampToValueAtTime(1,t0+.25);musicSrc.start(t0,ls);track='ok'};
    const id=introData;introData='x';if(id&&id!=='x'&&!introDone){introDone=true;AC.decodeAudioData(id).then(ib=>{const s2=AC.createBufferSource(),g2=AC.createGain();s2.buffer=ib;g2.gain.value=.45;s2.connect(g2);g2.connect(master);s2.start(AC.currentTime+.05);go(.05)}).catch(()=>go(.05))}else go(.05)}).catch(()=>{track='fail'})}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});
// fallback: procedural electro loop if the track can't load
const mus={next:0,step:0,bpm:160,bar:0};const BASS=[45,45,57,45,48,48,60,48,43,43,55,43,50,50,52,55];const LEAD=[69,72,76,72,69,72,79,76,67,71,74,71,74,76,79,81];
const mtof=m=>440*Math.pow(2,(m-69)/12);
function playStep(st,t){const s16=st%16,bar=Math.floor(st/16)%4,intense=state==='race';
  if(s16%4===0){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(180,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(1,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);const ws2=AC.createWaveShaper();ws2.curve=distCurve;o.connect(ws2);ws2.connect(g);g.connect(musBus);o.start(t);o.stop(t+.34)}
  if(s16%4===2)noise(.05,8000,'highpass',.18,musBus,t);if(intense&&s16%2===1)noise(.02,10000,'highpass',.06,musBus,t);
  if(s16===4||s16===12)noise(.14,1800,'bandpass',.35,musBus,t);
  const n=BASS[(bar*4+Math.floor(s16/4))%16];if(s16%2===0){const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=mtof(n-12);f.type='lowpass';f.Q.value=8;f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(160,t+.12);g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(f);f.connect(g);g.connect(musBus);o.start(t);o.stop(t+.15)}
  if(intense&&(s16%3===0)){const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=mtof(LEAD[(st+bar*3)%16]);g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(musBus);o.start(t);o.stop(t+.13)}}
const distCurve=(()=>{const c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;c[i]=Math.tanh(x*3)}return c})();
function schedMusic(){if(!AC||!opt.vMus||track!=='fail')return;const dtS=60/mus.bpm/4;if(mus.next<AC.currentTime-.5)mus.next=AC.currentTime+.05;while(mus.next<AC.currentTime+.15){playStep(mus.step,mus.next);mus.next+=dtS;mus.step++}}

// ================= HUD =================
const msgEl=$('hMsg');let msgTO=0;
function msg(t,ms=1000,small=false,hot=false){msgEl.textContent=t;msgEl.classList.toggle('small',small);msgEl.classList.toggle('hot',hot);msgEl.classList.add('on');clearTimeout(msgTO);msgTO=setTimeout(()=>msgEl.classList.remove('on'),ms)}
let rollIcon=0;
function showItem(){const it=player.item&&player.roll<=0?player.item:null;$('hSlot').innerHTML=it?ICONS[it]:'';$('hIname').textContent=it?INAMES[it]:'';$('hSlot').classList.toggle('has',!!it);const s2=$('hSlot2');if(s2){const i2=player.item2||null;s2.innerHTML=i2?ICONS[i2]:'';s2.classList.toggle('has',!!i2)}const s3=$('hSlot3');if(s3){const rk=player.model===20,i3=rk&&player.item3||null;s3.hidden=!rk;s3.innerHTML=i3?ICONS[i3]:'';s3.classList.toggle('has',!!i3)}}
const esc=t=>String(t).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const fmt=t=>{const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2)};
const mapC=$('hMap'),mctx=mapC.getContext('2d'),mapBg=document.createElement('canvas'),mbg=mapBg.getContext('2d');let MSX=128,MSY=128,MS=128,mapKey='';
const mb={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9};let msc=1;
function mapBounds(){Object.assign(mb,{x0:1e9,x1:-1e9,z0:1e9,z1:-1e9});for(const p of P){mb.x0=Math.min(mb.x0,p.x);mb.x1=Math.max(mb.x1,p.x);mb.z0=Math.min(mb.z0,p.z);mb.z1=Math.max(mb.z1,p.z)}mapKey=''}
const mx=x=>MSX/2+(x-(mb.x0+mb.x1)/2)*msc,mz=z=>MSY/2+(z-(mb.z0+mb.z1)/2)*msc;
function mapLayout(){const big=opt.map===2,dpr=Math.min(2,devicePixelRatio||1),w=ARENA?(big?250:200):(big?170:130),h=ARENA?Math.round(w*(mb.z1-mb.z0)/(mb.x1-mb.x0))+10:w;
  mapC.style.width=w+'px';mapC.style.height=h+'px';MSX=mapC.width=mapBg.width=Math.round(w*dpr);MSY=mapC.height=mapBg.height=Math.round(h*dpr);MS=Math.min(MSX,MSY);msc=Math.min(MSX*.9/(mb.x1-mb.x0),MSY*.9/(mb.z1-mb.z0));
  const g=mbg;g.clearRect(0,0,MSX,MSY);g.lineJoin='round';
  if(ARENA){g.fillStyle='rgba(0,229,255,.1)';g.strokeStyle='#bff6ff';g.lineWidth=2*dpr;g.beginPath();g.ellipse(mx(0),mz(0),TR.ax*msc,TR.az*msc,0,0,TAU);g.fill();g.stroke();if(SPH){g.strokeStyle='rgba(255,43,214,.45)';g.lineWidth=1.2*dpr;for(const q of[40,80,120]){g.beginPath();g.arc(mx(0),mz(0),q*msc,0,TAU);g.stroke()}}
    g.fillStyle='rgba(255,43,214,.75)';for(const b of covers)g.fillRect(mx(b.x-b.w/2),mz(b.z-b.d/2),Math.max(2,b.w*msc),Math.max(2,b.d*msc));g.fillStyle='rgba(60,255,154,.55)';for(const q of pitZones)g.fillRect(mx(q.x0),mz(q.z0),(q.x1-q.x0)*msc,(q.z1-q.z0)*msc)}
  else{g.beginPath();P.forEach((p,i)=>i?g.lineTo(mx(p.x),mz(p.z)):g.moveTo(mx(p.x),mz(p.z)));g.closePath();g.strokeStyle='rgba(0,229,255,.18)';g.lineWidth=MS*.07;g.stroke();g.strokeStyle='#bff6ff';g.lineWidth=MS*.018;g.stroke()}
  mapKey=loadedId+'|'+opt.map}
const _mf=new V3();
function drawMap(){if(mapKey!==loadedId+'|'+opt.map)mapLayout();mctx.clearRect(0,0,MSX,MSY);mctx.drawImage(mapBg,0,0);const dpr=MSX/(parseFloat(mapC.style.width)||MSX);
  if(PRIS){for(const[z,cl]of[[PRZ,'#2b8cff'],[-PRZ,'#ff2b3c']]){mctx.strokeStyle=cl;mctx.lineWidth=2*dpr;mctx.beginPath();mctx.arc(mx(0),mz(z),9*msc,0,TAU);mctx.stroke()}mctx.strokeStyle='rgba(255,255,255,.6)';mctx.beginPath();mctx.moveTo(mx(-150),mz(0));mctx.lineTo(mx(150),mz(0));mctx.stroke();if(PRIS.ctf&&PRIS.flags)for(const t of['b','r']){const f=PRIS.flags[t],q=f.car?[xOf(f.car),zOf(f.car)]:[0,baseZ(t)];mctx.fillStyle=t==='b'?'#4da3ff':'#ff4d5e';mctx.strokeStyle='#fff';mctx.lineWidth=1.6*dpr;mctx.beginPath();mctx.arc(mx(q[0]),mz(q[1]),(f.car?6:5)*dpr,0,TAU);mctx.fill();mctx.stroke()}}
  if(RNG&&RNG.r){const q=RNG.r,a=mx(q.x),b=mz(q.z),w=7*dpr;mctx.strokeStyle='#00f0ff';mctx.lineWidth=2.4*dpr;mctx.beginPath();mctx.moveTo(a-q.nz*w,b+q.nx*w);mctx.lineTo(a+q.nz*w,b-q.nx*w);mctx.stroke();mctx.fillStyle='rgba(255,43,214,.9)';mctx.beginPath();mctx.arc(a,b,2.6*dpr,0,TAU);mctx.fill()}
  for(const c of cars){if(c.me||c.hid||c.left||c.dead>0)continue;mctx.beginPath();mctx.arc(mx(SPH?-c.lat:c.pos.x),mz(SPH?c.s-ARC:c.pos.z),3.8*dpr,0,TAU);mctx.fillStyle=c.col[0];mctx.fill();mctx.lineWidth=1.3*dpr;mctx.strokeStyle='#05060e';mctx.stroke()}
  const p=player;if(!p||p.dead>0)return;const x=mx(SPH?-p.lat:p.pos.x),z=mz(SPH?p.s-ARC:p.pos.z);if(SPH)_mf.set(Math.sin(p.dh),0,Math.cos(p.dh));else _mf.set(0,0,1).applyQuaternion(p.q);const r=7*dpr;mctx.save();mctx.translate(x,z);mctx.rotate(Math.atan2(_mf.z,_mf.x)+Math.PI/2);
  mctx.beginPath();mctx.moveTo(0,-r);mctx.lineTo(r*.72,r*.8);mctx.lineTo(0,r*.38);mctx.lineTo(-r*.72,r*.8);mctx.closePath();mctx.fillStyle='#00e5ff';mctx.shadowColor='#00e5ff';mctx.shadowBlur=8*dpr;mctx.fill();mctx.shadowBlur=0;mctx.lineWidth=1.4*dpr;mctx.strokeStyle='#fff';mctx.stroke();mctx.restore()}
let boardT=0;
let hudR=0,hudN=0,spdLast=-1,spdF=0,spdB=-1,spdOver=false;const spdC=$('spdC'),sctx=spdC.getContext('2d');
// reactor gauge: 30 skewed segments on a 234° arc, colour climbs cyan > violet > magenta > white, outer boost arc, inner tick ring
function drawSpd(f,bst,dt){const tf=spdF+(f-spdF)*Math.min(1,(dt||.016)*14);if(Math.abs(tf-spdF)<.002&&Math.abs(bst-spdB)<.01&&spdLast>=0&&f<.9)return;spdF=tf;spdB=bst;
  const g=sctx,W=460,H=270,cx=230,cy=196,R=164,N=30,a0=Math.PI*.9,sw=Math.PI*1.2;g.clearRect(0,0,W,H);
  const col=t=>t<.55?[0+155*(t/.55),229-152*(t/.55),255]:t<.85?[155+100*((t-.55)/.3),77-34*((t-.55)/.3),255-41*((t-.55)/.3)]:[255,43+212*((t-.85)/.15),214+41*((t-.85)/.15)];
  const lit=tf*N,fl=tf>.9?.75+.25*Math.sin(performance.now()*.03):1;
  for(let i=0;i<N;i++){const t=i/(N-1),aa=a0+sw*(i/N)+.012,ab=a0+sw*((i+1)/N)-.02,r0=R-30+(i%5===4?-4:0),r1=R;g.beginPath();g.arc(cx,cy,r1,aa,ab);g.arc(cx,cy,r0,ab-.01,aa+.01,true);g.closePath();
    if(i<lit){const c=col(t),k=i+1>lit?lit-i:1;g.fillStyle=`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${(.35+.65*k)*fl})`;g.fill();g.globalCompositeOperation='lighter';g.lineWidth=6;g.strokeStyle=`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${.18*k*fl})`;g.stroke();g.globalCompositeOperation='source-over'}
    else{g.fillStyle='rgba(127,243,255,.07)';g.fill();g.lineWidth=1;g.strokeStyle='rgba(127,243,255,.16)';g.stroke()}}
  g.lineWidth=2;g.strokeStyle='rgba(127,243,255,.35)';g.beginPath();g.arc(cx,cy,R-42,a0,a0+sw);g.stroke();
  for(let k=0;k<=10;k++){const a=a0+sw*k/10,r0=R-42,r1=R-(k%5?50:58);g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);g.lineWidth=k%5?2:3;g.strokeStyle=k%5?'rgba(127,243,255,.45)':'rgba(255,255,255,.8)';g.stroke()}
  {const a=a0+sw*tf;g.beginPath();g.moveTo(cx+Math.cos(a)*(R-46),cy+Math.sin(a)*(R-46));g.lineTo(cx+Math.cos(a)*(R+6),cy+Math.sin(a)*(R+6));g.lineWidth=4;g.strokeStyle='#fff';g.shadowColor='#fff';g.shadowBlur=12;g.stroke();g.shadowBlur=0}
  g.lineWidth=5;g.strokeStyle='rgba(255,43,214,.12)';g.beginPath();g.arc(cx,cy,R+12,a0,a0+sw);g.stroke();
  if(bst>0){g.strokeStyle='#ff2bd6';g.shadowColor='#ff2bd6';g.shadowBlur=14;g.beginPath();g.arc(cx,cy,R+12,a0,a0+sw*bst);g.stroke();g.shadowBlur=0}
  g.font='700 17px Orbitron,sans-serif';g.fillStyle='rgba(127,243,255,.6)';g.textAlign='center';const pa=(a,r,t)=>g.fillText(t,cx+Math.cos(a)*r,cy+Math.sin(a)*r+6);pa(a0-.07,R+4,'◂');pa(a0+sw+.07,R+4,'▸');
  const ov=tf>.86;if(ov!==spdOver){spdOver=ov;$('hSpd').classList.toggle('over',ov)}}const _hc={};function sT(id,v){if(_hc[id]!==v){_hc[id]=v;$(id).textContent=v}}function sH(id,v){if(_hc['h'+id]!==v){_hc['h'+id]=v;$(id).innerHTML=v}}function sC(id,c,on){const k=id+c;if(_hc[k]!==on){_hc[k]=on;$(id).classList.toggle(c,on)}}function hud(dt){const r=player.rank;if(PRIS){const k=(player.jail?'J':player.fc?'C':'F')+player.team;if(hudR!==k){hudR=k;const b=player.team==='b';$('hPos').innerHTML=`<b style="font-size:.8em;letter-spacing:.04em;color:${b?'#4da3ff':'#ff4d5e'};text-shadow:0 0 12px ${b?'#2b8cff':'#ff2b3c'}">${player.jail?'EN PRISON':player.fc?'⚑ DRAPEAU':b?'BLEUS':'ROUGES'}</b>`}}else if(r!==hudR||cars.length!==hudN){hudR=r;hudN=cars.length;$('hPos').innerHTML=`<b>${r}</b><i>${r===1?'ER':'E'}</i><small>/${cars.length}</small>`;{const el=$('hPos');el.className='hp np'+(r===1?' p1':r<=3?' p2':' p4');el.classList.remove('fl');void el.offsetWidth;el.classList.add('fl')}};
  if(RNG){sT('hLapK','ANNEAUX · '+RWIN+' GAGNE');sT('hLapV',`${player.rings||0}/${RWIN}`)}else if(PRIS){sT('hLapK',PRIS.ctf?'DRAPEAUX · 3 GAGNE':'POINTS · 3 GAGNE');sH('hLapV',`<span style="color:#4da3ff">${PRIS.sc.b}</span> · <span style="color:#ff4d5e">${PRIS.sc.r}</span>`)}else if(SPH){sT('hLapK','EN LICE');sT('hLapV',aliveCars().length+'/'+cars.filter(c=>!c.left).length)}else if(ARENA){sT('hLapK','DESTRUCTIONS');sT('hLapV',String(player.kills))}else{sT('hLapK','TOUR');sT('hLapV',`${clamp(player.lap,1,LAPS)}/${LAPS}`)}{const w=Math.round(player.en*2)/2+'%';if(_hc.enw!==w){_hc.enw=w;$('hEn').style.width=w}}sC('hEnW','low',player.en<30);sC('hEnW','pv4',!!SPH);sT('hEnK',SPH?'BLINDAGE':'ÉNERGIE');if(_hc.prh!==!!PRIS){_hc.prh=!!PRIS;$('hEnK').hidden=$('hEnW').hidden=!!PRIS}sT('hTime',ARENA?'⏱ '+fmt(Math.max(0,BATTLE_T-raceT)).slice(0,-3):fmt(raceT));
  const kmh=Math.round(Math.abs(player.spd)*3.6*SPDK),sv=opt.unit?Math.round(kmh*.6214):kmh;if(sv!==spdLast){spdLast=sv;const t=String(Math.min(9999,sv)),z=Math.max(0,4-t.length);$('hKmh').innerHTML=(z?`<span class="z">${'0'.repeat(z)}</span>`:'')+t}drawSpd(clamp(kmh/1100,0,1),clamp(player.boostT/2.4,0,1),dt);
  if(player.roll>0){rollIcon-=dt;if(rollIcon<=0){rollIcon=.07;$('hSlot').innerHTML=ICONS[ITEMS[Math.random()*ITEMS.length|0][0]];$('hIname').textContent='';sfx('roll')}}
  boardT-=dt;if(boardT<=0){boardT=.25;sH('hBoard',cars.slice().sort((a,b)=>a.rank-b.rank).map(c=>`<li class="${c.me?'me':''}"><b>${c.rank}</b><span style="background:${c.me?'#00e5ff':c.col[0]}"></span>${esc(c.name.toUpperCase())}${ARENA?' · '+c.kills:''}</li>`).join(''))}if(opt.map)drawMap()}
function ranks(){if(PRIS&&PRIS.win)return;if(RNG){cars.slice().sort((a,b)=>(b.rings||0)-(a.rings||0)||(a.rT||1e9)-(b.rT||1e9)).forEach((c,i)=>c.rank=i+1);return}if(SPH){const al=c=>!(c.deaths>=1)&&!c.left;cars.slice().sort((a,b)=>(al(b)-al(a))||(al(a)?(b.en-a.en)||(b.kills-a.kills):(b.outT||0)-(a.outT||0))).forEach((c,i)=>c.rank=i+1);return}if(ARENA){cars.slice().sort((a,b)=>b.kills-a.kills||a.deaths-b.deaths).forEach((c,i)=>c.rank=i+1);return}const prog=o=>o.lap*L+o.s;cars.slice().sort((a,b)=>{if(a.fin&&b.fin)return a.ftime-b.ftime;if(a.fin)return-1;if(b.fin)return 1;return prog(b)-prog(a)}).forEach((c,i)=>c.rank=i+1)}

// ================= CAMERA =================
const camPos=new V3(),camLook=new V3(),camUp=new V3(0,1,0),tmpA=new V3(),tmpB=new V3();const CAMD={t:0,z:1,p:0};const studio=new THREE.DirectionalLight(0xffffff,0);scene.add(studio,studio.target);
const SHOWA=2.55,_sq=new THREE.Quaternion(),_sy=new V3(0,1,0);const showYaw=c=>(c===player&&(state==='garage'||state==='bout'||state==='shop'||(state==='options'&&shipView)))?_sq.setFromAxisAngle(_sy,-orbit+SHOWA):null;
{const ptr=new Map();const cv=$('c');const okS=()=>state==='garage'||state==='bout'||state==='shop'||(state==='options'&&shipView);
 const onBg=e=>e.target===cv||(e.target.classList&&(e.target.classList.contains('screen')||e.target.classList.contains('gbtm')))||e.target.id==='holoCv';
 document.addEventListener('pointerdown',e=>{if(!okS()||!onBg(e))return;ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});CAMD.t=performance.now()});
 document.addEventListener('pointermove',e=>{if(!okS()||!ptr.has(e.pointerId))return;const o=ptr.get(e.pointerId);if(ptr.size===1){orbit-=(e.clientX-o.x)*.008;CAMD.p=clamp(CAMD.p+(e.clientY-o.y)*.012,-1.2,3.5);o.x=e.clientX;o.y=e.clientY}else{const ps=[...ptr.values()],d0=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y);o.x=e.clientX;o.y=e.clientY;const ps2=[...ptr.values()],d1=Math.hypot(ps2[0].x-ps2[1].x,ps2[0].y-ps2[1].y);if(d1>0)CAMD.z=clamp(CAMD.z*d0/d1,.55,1.6)}CAMD.t=performance.now()});
 const up=e=>ptr.delete(e.pointerId);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{if(!okS())return;CAMD.z=clamp(CAMD.z*(e.deltaY>0?1.08:.93),.55,1.6);CAMD.t=performance.now()},{passive:true})}
let wrongT=0,orbit=0,flyS=0;
function moonFollow(p){moon.position.copy(p).addScaledVector(moonDir,140);moon.target.position.copy(p)}
function updCam(dt,now){if(state!=='garage'&&state!=='shop'&&!(state==='options'&&shipView)&&camera.view&&camera.view.enabled)camera.clearViewOffset();
  const shipCam=((state==='options'&&shipView)||state==='shop'||state==='bout')&&player;
  if(!shipCam&&(state==='main'||state==='loading'||state==='title'||state==='options'||state==='tracks'||state==='online')&&ARENA){const a=now*.00012;if(SPH)tmpA.set(Math.cos(a)*70,SR*.6,Math.sin(a)*70);else tmpA.set(Math.cos(a)*190,70,Math.sin(a)*140);camera.position.lerp(tmpA,1-Math.exp(-3*dt));camera.up.set(0,1,0);camera.lookAt(0,SPH?6:4,0);camera.fov=60;camera.updateProjectionMatrix();moonFollow(new V3());return}
  if(!shipCam&&(state==='main'||state==='loading'||state==='title'||state==='options'||state==='tracks'||state==='online')){flyS=ws(flyS+dt*34);frame(flyS,FC);tmpA.copy(FC.p).addScaledVector(FC.u,5.5).addScaledVector(FC.r,Math.sin(now*.0002)*5);frame(flyS+46,F2);tmpB.copy(F2.p).addScaledVector(F2.u,2);
    camera.position.lerp(tmpA,state==='loading'?1:1-Math.exp(-3*dt));camUp.lerp(FC.u,1-Math.exp(-3*dt));camera.up.copy(camUp);camera.lookAt(tmpB);camera.fov=60;camera.updateProjectionMatrix();moonFollow(FC.p);return}
  if(state==='garage'||shipCam){if(performance.now()-CAMD.t>2500)orbit+=dt*.25;const c=player,zk=(state==='bout'||state==='shop')?1.45:1,dz=(innerHeight>innerWidth?13:7.5)*CAMD.z*zk;camera.up.set(0,1,0);frameC(c,FC);camera.position.copy(c.pos).addScaledVector(FC.t,Math.cos(SHOWA)*dz).addScaledVector(FC.r,Math.sin(SHOWA)*dz).addScaledVector(FC.u,(innerHeight>innerWidth?3.2:1.8)*CAMD.z*zk+CAMD.p);studio.position.copy(camera.position).addScaledVector(FC.u,6);studio.target.position.copy(c.pos);studio.intensity=2.4;camera.lookAt(c.pos.x,c.pos.y+.4,c.pos.z);camera.fov=42;{const por=innerHeight>innerWidth;camera.setViewOffset(innerWidth,innerHeight,por?0:-innerWidth*(shipCam?.24:.2),por?innerHeight*(shipCam?.27:.12):innerHeight*.04,innerWidth,innerHeight)}moonFollow(c.pos);return}
  studio.intensity=0;if(state==='done'&&player&&cars.length&&!ARENA&&!TUN.on){CIN.t+=dt;if(CIN.t>CIN.n){CIN.t=0;CIN.n=6+Math.random()*3;CIN.side=Math.random()<.5?-1:1;const L=cars.filter(o=>o.pos&&!o.hid);CIN.c=CIN.c===player||Math.random()<.35?L[(Math.random()*L.length)|0]:player}const c=CIN.c&&CIN.c.pos?CIN.c:player;frameC(c,FC);const a=CIN.side*(.6+CIN.t*.16),R=9.5+Math.sin(CIN.t*.4)*1.5;_po.copy(c.pos).addScaledVector(FC.t,Math.cos(a)*R).addScaledVector(FC.r,Math.sin(a)*R).addScaledVector(FC.u,2.6+Math.sin(CIN.t*.3));const k=CIN.t<.05?1:1-Math.exp(-3*dt);camera.position.lerp(_po,k);camUp.lerp(FC.u,1-Math.exp(-4*dt));camera.up.copy(camUp);_lo.copy(c.pos).addScaledVector(FC.u,.8);CIN.lo.lerp(_lo,CIN.t<.05?1:1-Math.exp(-5*dt));camera.lookAt(CIN.lo);camera.fov=lerp(camera.fov,50,1-Math.exp(-2*dt));camera.updateProjectionMatrix();moonFollow(c.pos);return}else if(state!=='done')CIN.t=99;
  const c=(SPH&&player.dead>0&&specCar())||player,dk=ARENA?1:.5;frameC(c,FC);const fw=FC.t.clone().multiplyScalar(Math.cos(c.dh*dk)).addScaledVector(FC.r,-Math.sin(c.dh*dk)),k=1-Math.exp(-(state==='count'?20:8)*dt),dist=(7.5+Math.max(0,c.spd)*.025)*[.8,1,1.3][opt.cam]*(SPH?1.3:1);
  {const it=inTun(c.s),af=prof(c.lat,c.s)[2],nU=_u.copy(FC.u).multiplyScalar(Math.cos(af)).addScaledVector(FC.r,-Math.sin(af)),UP2=it?nU.clone():FC.u;
    camPos.lerp(tmpA.set(0,0,0).addScaledVector(fw,-dist).addScaledVector(UP2,2.4*[.85,1,1.25][opt.cam]*(SPH?1.45:1)),k);camLook.lerp(tmpB.set(0,0,0).addScaledVector(fw,7).addScaledVector(UP2,.9),k);
    const a=af*(it?1:.5);camUp.lerp(_u.copy(FC.u).multiplyScalar(Math.cos(a)).addScaledVector(FC.r,-Math.sin(a)),1-Math.exp(-(it?7:5)*dt))}
  camera.position.copy(c.pos).add(camPos);if(shake>0&&opt.shake)camera.position.addScaledVector(new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)),shake*.45);camera.up.copy(camUp);camera.lookAt(tmpB.copy(c.pos).add(camLook));
  if(c===player&&(GPD.look||keys.KeyC)&&!(c.dead>0)&&INTRO.t<=0){camera.position.copy(c.pos).addScaledVector(fw,7.5).addScaledVector(FC.u,2.6);camera.up.copy(FC.u);camera.lookAt(tmpB.copy(c.pos).addScaledVector(fw,-30).addScaledVector(FC.u,1.2))}
  if(INTRO.t>0&&c===player){const k=1-INTRO.t/INTRO.d,cen=_cen.set(0,0,0);let n=0;for(const o of cars){if(o.pos){cen.add(o.pos);n++}}cen.multiplyScalar(1/Math.max(1,n));const a=.35+k*Math.PI*1.75,R=lerp(30,9,k),H=lerp(14,3.2,k*k);
    _po.copy(cen).addScaledVector(FC.t,Math.cos(a)*R).addScaledVector(FC.r,Math.sin(a)*R).addScaledVector(FC.u,H);_lo.copy(cen).addScaledVector(FC.u,1);const w=k<.7?0:(k-.7)/.3,ws2=w*w*(3-2*w);
    {const P0=camera.position.clone();camera.position.copy(_po).lerp(P0,ws2)}const tg=_lo.lerp(tmpB,ws2);camera.up.copy(FC.u);camera.lookAt(tg);camera.fov=lerp(48,66,ws2);camera.updateProjectionMatrix();moonFollow(c.pos);return}
  camera.fov=lerp(camera.fov,[58,66,76][opt.fov]+Math.max(0,c.spd)*.1+(c.boostT>0?10:0)+(c===player&&HYP.t>0?14:0)+(c===player&&c.bon?(cfgEff(c.bon,'spd')-1)*45*clamp(c.spd/BASE,0,1.2):0),1-Math.exp(-4*dt));camera.updateProjectionMatrix();moonFollow(c.pos)}
const CIN={t:99,n:0,c:null,side:1,lo:new V3()},qTmp=new THREE.Quaternion(),INTRO={t:0,d:5.2},_cen=new V3(),_po=new V3(),_lo=new V3();
function updFlames(v,spd,b,now){cfgNow=now;const PW=v.me?cfgVis().pw:1;const thr=(state==='bout'||state==='garage'||state==='shop'||state==='main'||state==='tracks')?.5:clamp(spd/BASE,0,1.4),tt=now*.001,vis=v.g.visible;v.g.updateMatrixWorld(true);_r.setFromMatrixColumn(v.g.matrixWorld,0);
  for(const f of v.fl){const S=f.outer.material.uniforms.uS.value,lk=[1,1.7,.85,2.1,1.25][S|0]||1,wk=[1.9,1.3,2.5,1.7,2][S|0]||1.9,len=(b?2.8:.6+thr*1.3)*lk*PW*(.95+Math.random()*.08)*(f.dn?.16:1),rr=f.r*(b?1.05:.85)*wk*(1+(PW-1)*.55);const U=f.outer.material.uniforms;U.uLen.value=len*1.7;U.uW.value=rr*.42;f.inner.material.uniforms.uLen.value=len*1.7;f.inner.material.uniforms.uW.value=rr*.42;f.inner.material.uniforms.uS.value=S;f.noz.scale.setScalar(f.r*(b?2.6:1.9)*(S===2?1.3:S===1?.85:1)*(1+(PW-1)*.8));
    for(const mm of[f.outer,f.inner]){mm.material.uniforms.uT.value=tt;mm.material.uniforms.uB.value=b?1:0}
    const tr=f.tr;f.grp.getWorldPosition(tmpA);const h=tr.hist;if(!vis||(h.length&&h[0].distanceToSquared(tmpA)>400))h.length=0;if(vis)h.unshift(tmpA.clone());if(h.length>TRN)h.length=TRN;
    tr.m.visible=vis&&h.length>2;if(tr.m.visible){const p=tr.pos;for(let i=0;i<TRN;i++){const q=h[Math.min(i,h.length-1)],w=.22*(1-i/TRN)*(b?1.4:1);p[i*6]=q.x+_r.x*w;p[i*6+1]=q.y+_r.y*w;p[i*6+2]=q.z+_r.z*w;p[i*6+3]=q.x-_r.x*w;p[i*6+4]=q.y-_r.y*w;p[i*6+5]=q.z-_r.z*w}
      tr.g.attributes.position.needsUpdate=true;tr.m.material.uniforms.uK.value=clamp((spd-25)/55,0,1)*(b?1.5:1)}}}
function drawCar(c,dt,now){placeCar(c,now);const v=c.v;{const jm=v.g.userData.jam;if(jm){if(c.jamT>0){jm.visible=((now/70|0)%5)!==0;jm.rotation.y+=dt*4;jm.rotation.x+=dt*2.3;jm.scale.setScalar(.9+Math.sin(now*.03)*.08)}else jm.visible=false}}{const h=v.body.userData.holo,hl=v.body.userData.lod||v.body.userData.hull;if(c.rezT>0){c.rezT-=dt;if(hl)hl.visible=c.rezT<c.rezD*.18||(c.rezT<c.rezD*.35&&(now/50|0)%2===0);if(c.rezT<=0&&hl)hl.visible=true}else if(c.holoT>0){c.holoT-=dt;const u=c.holoT/(c.holoD||.9);if(h){h.visible=true;h.material.uniforms.uA.value=.4+u*1.1;h.material.uniforms.uX.value=1.02}if(hl)hl.visible=u<.25||((now/55|0)%3!==0)}else if(h&&h.visible){h.visible=false;if(hl)hl.visible=true}}if(c.glT>0)c.glT-=dt;else if(v.body.position.x)v.body.position.x=0;v.g.position.copy(c.pos);v.g.quaternion.copy(c.q);{const sy=showYaw(c);if(sy)v.g.quaternion.multiply(sy)}v.g.visible=v.ug.visible=!c.hid&&!(c.dead>0)&&!(c.inv>0&&!(c.rezT>0)&&(now/90|0)%2===0);
  const spin=c.spinT>0?Math.sin(now*.045)*.22*(c.spinT/c.spinDur):0,flip=c.hitT>0?Math.sin(now*.06)*.1*(c.hitT/c.hitDur):0,trick=0;
  v.body.rotation.set(flip+clamp(-c.vh*.02,-.3,.3),spin,trick+c.steer*clamp(c.spd/60,0,1)*.32+(c.wob>0?Math.sin(now*.05)*.1:0),'YXZ');
  const sc=(c.slowT>0?.7:1)*(ARENA?1.35:1);v.g.scale.setScalar(lerp(v.g.scale.x,sc,1-Math.exp(-8*dt)));if(ARENA&&v.arm&&!v.me){v.arm.visible=true;v.arm.material.uniforms.uA.value=.55}if(ARENA&&!c.me){if(!v.mk)v.mk=mkMarker(c);v.mk.visible=v.g.visible;v.mk.position.copy(c.pos).addScaledVector(_mkU.set(0,1,0).applyQuaternion(c.q),4.2+Math.sin(now*.004+(c.nid||0))*.25)}else if(v.mk)v.mk.visible=false;
  updFlames(v,c.spd,c.boostT>0,now);
  surfAt(c.s,c.lat,groundAt(c.s,c.lat)+.06,v.ug.position);orientSurf(c.s,c.dh,c.lat,v.ug.quaternion);{const sy=showYaw(c);if(sy)v.ug.quaternion.multiply(sy)}if(v.na){const C=v.ug.material.uniforms.uC.value;if(v.na==='rb')C.setHSL((now*.00011+.0)%1,1,.55);else{const pu=.5+.5*Math.sin(now*.005);C.setRGB(.2+.8*pu,.9,1)}for(const f of v.fl){f.outer.material.uniforms.uC.value.copy(C);f.inner.material.uniforms.uC.value.copy(C);f.noz.material.color.copy(C).multiplyScalar(1.3)}}v.ug.material.opacity=clamp(1-(c.h-groundAt(c.s,c.lat))/5,0,1);if(v.me){const cv=cfgVis();v.ug.scale.setScalar(cv.ug);if(v.arm){v.arm.visible=cv.arm>.01;v.arm.material.uniforms.uA.value=cv.arm}}if(v.ug.material.uniforms)v.ug.material.uniforms.uS.value=clamp(c.spd/BASE,0,1.5);
  v.sh.visible=c.shieldT>0;if(c.shieldT>0){v.sh.scale.setScalar(1+Math.sin(now*.01)*.04);v.sh.material.opacity=c.shieldT<2?(Math.sin(now*.03)>0?.2:.05):.18}}

// ================= SCREENS & FLOW =================
const SCREENS=['loader','main','garage','options','hud','pause','results','tracks','online','shop','bout','rank','pilots'];
function ui(...on){for(const s of SCREENS)$(s).hidden=!on.includes(s);if(!on.includes('options')&&JB.a&&JB.i!==-2)jbStop()}
function clearWorld(){for(const o of projs)scene.remove(o.m);projs.length=0;for(const o of hazards)scene.remove(o.m);hazards.length=0;for(const b of boxes){b.t=0;b.m.visible=true}}
function setCarsVisible(onlyMe){for(const c of cars){c.hid=onlyMe&&!c.me;c.v.g.visible=!c.hid;c.v.ug.visible=c.v.g.visible}}
setTimeout(()=>{for(const id of['mhB','plBdg'])$(id)&&($(id).onclick=e=>{e.stopPropagation();sfx('ui');bdgGallery()});$('bdgX')&&($('bdgX').onclick=()=>{sfx('ui');$('bdgBox').hidden=true});$('bdgBox')&&$('bdgBox').addEventListener('click',e=>{if(e.target.id==='bdgBox')$('bdgBox').hidden=true})},0);
let dayT=0;function toMain(){clearTimeout(dayT);dayT=setTimeout(()=>{if(state==='main')try{dailyCheck()}catch(e){}},1200);try{stopRaceMusic()}catch(e){}PRIS=false;RNG=false;$('fireB').hidden=false;for(const o of PRIS_OBJ)o.visible=false;modeHide();if(TRY){TRY=null}lockOrient(false);exitTunnel();state='main';paused=false;clearWorld();makeCars();resetCars();setCarsVisible(false);ui('main');refreshMain();if(eng)eng.bus.gain.value=0}
function refreshMain(){refreshCr();try{menuHolo()}catch(e){}fixModel();$('mTun').textContent=store.tunBest?'Record '+store.tunBest.toLocaleString('fr-CH')+' m':'Survie · distance';$('mModel').textContent=MODELS[opt.model].n;$('mDiff').textContent=['Facile','Normal','Difficile','Cauchemar'][opt.diff];const tr=TRACKS.find(t=>t.id===store.trk)||TRACKS[0],RC=(store.recs||{})[tr.id];$('mTrk').textContent=tr.name.toLowerCase().replace(/(^|[ -])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()).replace(' De ',' de ')+' · 3 tours';recShow(tr.id,true);recWorld()}
const REC={w:{},t:0,i:0,cur:null,timer:null,list:[]};
function recWorld(){if(Date.now()-REC.t<120000)return;REC.t=Date.now();fetch(SB_URL+'/rest/v1/ns_results?select=track,nick,time_ms&mode=eq.race&time_ms=not.is.null&order=time_ms.asc&limit=1000',{headers:SBH()}).then(r=>r.ok?r.json():[]).then(d=>{const w={};for(const x of d)if(x.track&&!w[x.track])w[x.track]={nick:x.nick,t:x.time_ms/1000};REC.w=w}).catch(()=>{})}
function recShow(id,first){const tr=TRACKS.find(t=>t.id===id);if(!tr)return;const RC=(store.recs||{})[id],W=REC.w[id],me=myNick();let html='';
  const mine=RC&&RC.best?{nick:me,t:RC.best}:null,top=W&&(!mine||W.t<=mine.t)?W:mine;
  if(top)html=`<span class="rk">${W&&top===W?'RECORD MONDIAL':'RECORD'} · ${esc(tr.name)}</span><b>${fmt(top.t)}</b><span class="rp">par <em>${esc(top.nick)}</em></span>${mine&&top!==mine?`<small>Ton record ${fmt(mine.t)} · tour ${fmt(RC.lap||0)}</small>`:RC&&RC.lap?`<small>Meilleur tour ${fmt(RC.lap)}</small>`:''}`;
  else html=`<span class="rk">${esc(tr.name)}</span><b>--:--.--</b><span class="rp">Aucun record · à toi de jouer</span>`;
  const el=$('rec');if(!el)return;if(first){el.innerHTML=html;el.classList.remove('fade')}else{el.classList.add('fade');setTimeout(()=>{el.innerHTML=html;el.classList.remove('fade')},380)}REC.cur=id;
  clearTimeout(REC.timer);REC.timer=setTimeout(()=>{if(state!=='main'){REC.timer=null;return}const has=t=>REC.w[t.id]||((store.recs||{})[t.id]||{}).best;let ids=raceTracks.filter(t=>t.id!==REC.cur&&has(t)).map(t=>t.id);if(!ids.length||Math.random()<.2)ids=raceTracks.filter(t=>t.id!==REC.cur).map(t=>t.id);const pool=ids.length?ids:raceTracks.map(t=>t.id);recShow(pool[Math.random()*pool.length|0],false)},first?6500:5500)}
function toGarage(){state='garage';ui('garage');setCarsVisible(true);renderGarage()}
function renderGarage(){try{refreshCr()}catch(e){}const m=MODELS[opt.model],own=owned(opt.model),pr=PRICE[opt.model]||0,cr=store.cr||0;{const c=CLS[opt.model];$('gName').innerHTML=(c?`<i class="cls c${c}">${c}</i>`:'')+(own?'':'🔒 ')+esc(m.n.toUpperCase())}const lr=legReq(opt.model);$('gName').classList.toggle('leg',!!m.leg);$('gDesc').innerHTML=own?esc(m.d):`<b class="lock">🔒 ${crFmt(pr)}</b> · ${esc(m.d)}${m.leg||!lr.ok?`<br><span class="legr ${lr.ok?'ok':''}">◆ ${esc(lr.t)}</span>`:''}`;
  {const b=$('gRace');b.textContent=own?'COURSE':opt.model===20&&!lr.ok?'ENTRER LE CODE':!lr.ok?'CONDITION REQUISE':(cr>=pr?`ACHETER · ${crFmt(pr)}`:`IL MANQUE ${crFmt(pr-cr)}`);b.classList.toggle('buy',!own);b.classList.toggle('poor',!own&&(cr<pr||!lr.ok))}
  $('gStats').innerHTML=((m.leg||(lr.t&&!lr.ok))&&!own?`<div class="legr ${lr.ok?'ok':''}">◆ ${CLS[opt.model]==='L'?'LÉGENDAIRE':'CLASSE '+CLS[opt.model]} · ${esc(lr.t.replace(/^PROGRESSION · /,''))}${lr.ok?' — débloquable !':''}</div>`:'')+cfgHTML(opt.model);
  $('colors').innerHTML=ACC.map((c,i)=>!neonOwned(i)?'':`<button class="sw${i===opt.color?' sel':''}" data-i="${i}" style="background:radial-gradient(circle,${c==='rainbow'?'#fff':c||m.glow} 0 38%,#0a0d18 42%)${c==='rainbow'?';background-image:conic-gradient(#ff2b3c,#ffc61a,#b6ff3c,#00e5ff,#9b4dff,#ff2bd6,#ff2b3c)':''}" aria-label="${i?'Réacteurs '+i:'Réacteurs d\u2019origine'}"></button>`).join('')}
function openRk(){sfx('ui');const m=$('rkM');m.hidden=false;const i=$('rkIn');i.value='';$('rkErr').textContent='';setTimeout(()=>{try{i.focus()}catch(e){}},50)}
function tryRk(){const v=($('rkIn').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(v===EGGW){store.rkc=1;store.own=[...new Set([...(store.own||[0]),20])];opt.model=20;store.model=20;save();$('rkM').hidden=true;sfx('free');flashA=1;shake=.35;
  makeCars();resetCars();setCarsVisible(true);renderGarage();msg('CODE ACCEPTÉ · RICKYRACER DÉBLOQUÉ',2600,false,true)}else{sfx('wall');$('rkErr').textContent='CODE INCORRECT';const b=$('rkBox');b.classList.remove('shk');void b.offsetWidth;b.classList.add('shk')}}
function toOptions(){state='options';ui('options');shipView=false;renderOpts();glbUI()}
function prisonSetup(){const nw=!!PRIS;$('fireB').hidden=nw;for(const o of PRIS_OBJ)o.visible=!!PRIS;modeHide();if(nw)for(const b of boxes){b.t=1e9;b.m.visible=false}
  if(RNG){RNG.win=null;RNG.r=null;RNG.wait=1.2;RNG.pop=0;for(const c of cars){c.rings=0;c.rT=0;c.rgn=null}return}
  if(!PRIS)return;PRIS.win=null;PRIS.sc={b:0,r:0};
  const tb=cars.filter(c=>c.team==='b'),tr=cars.filter(c=>c.team==='r');
  for(const[list,home]of[[tb,1],[tr,-1]])list.forEach((c,i)=>{const x=(i-(list.length-1)/2)*16,z=home*PHOME;c.s=ARC+z;c.lat=-x;c.dh=home>0?Math.PI:0;c.jail=false;c.pinv=2;c.caps=0;c.frees=0;c.role=PRIS.ctf?(i===0?'def':'raid'):(i%2?'raid':'def');c.wp=null;c.fc=null;c.flg=0;c.stops=0;c.fgr=0;placeCar(c,0)})
  if(PRIS.ctf){PRIS.flags={b:{car:null},r:{car:null}};for(const t of['b','r'])CTF_OBJ[t].visible=true;ctfVis()}}
function modeHide(){for(const t of['b','r']){if(CTF_OBJ[t])CTF_OBJ[t].visible=false;if(FHALO[t])FHALO[t].visible=false}if(RING_OBJ.g)RING_OBJ.g.visible=false}
function jailCar(v,k){v.jail=true;v.spd=0;v.boostT=0;const pz=k.team==='b'?PRZ:-PRZ,n=cars.filter(o=>o.jail&&o.team===v.team).length,a=n*1.9;v.s=ARC+pz+Math.sin(a)*3.4;v.lat=-Math.cos(a)*3.4;k.caps=(k.caps||0)+1;PRIS.sc[k.team]++;
  neonHit(v.pos,v.team==='b'?0x2b8cff:0xff2b3c,1.2);shards(v.pos,0xffffff,14,12);vectorize(v,1.4);sfx('catch',v===player||k===player?1:.45);
  const pt=` · ${PRIS.sc.b}–${PRIS.sc.r}`;if(v===player)msg('ATTRAPÉ ! TU ES EN PRISON'+pt,1800,false,true);else if(k===player)msg('+1 POINT · '+v.name.toUpperCase()+pt,1100,false,true);else msg((v.team==='b'?'ALLIÉ CAPTURÉ':'+1 POINT ÉQUIPE')+pt,900,true,true)}
function freeTeam(t,by){let n=0;const home=t==='b'?1:-1;cars.filter(c=>c.team===t&&c.jail).forEach((c,i)=>{c.jail=false;c.pinv=3;c.s=ARC+home*PHOME;c.lat=-(i-1)*12;c.dh=home>0?Math.PI:0;c.spd=20;n++});if(!n)return;by.frees=(by.frees||0)+n;
  const pz=t==='b'?-PRZ:PRZ,p=new V3();surfAt(ARC+pz,0,1,p);neonHit(p,0xffffff,2);shards(p,t==='b'?0x2b8cff:0xff2b3c,30,20);sfx('free');msg(t===player.team?(by===player?'TU LES AS LIBÉRÉS !':'ALLIÉS LIBÉRÉS !'):'ILS ONT LIBÉRÉ LEURS ALLIÉS',1500,false,true)}
const zOf=c=>c.s-ARC,xOf=c=>-c.lat;
function prisonTick(dt){for(const c of cars)c.pinv=Math.max(0,(c.pinv||0)-dt);
  const free=cars.filter(c=>!c.jail&&!c.left);
  for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++){const a=free[i],b=free[j];if(a.team===b.team||a.jail||b.jail)continue;if(Math.hypot(a.s-b.s,a.lat-b.lat)>3.6)continue;const zm=(zOf(a)+zOf(b))/2,half=zm>0?'b':'r';const v=a.team===half?b:a,k=v===a?b:a;if(v.pinv>0)continue;jailCar(v,k)}
  for(const c of free){if(c.jail)continue;const pz=c.team==='b'?-PRZ:PRZ;if(Math.hypot(zOf(c)-pz,xOf(c))<9&&cars.some(o=>o.team===c.team&&o.jail))freeTeam(c.team,c)}
  if(player&&!player.jail){const inE=zOf(player)*(player.team==='b'?1:-1)<0;if(inE!==player.inE){player.inE=inE;if(inE)msg('ZONE ENNEMIE · ÉVITE LES CHASSEURS',1100,true)}}
  const bAll=cars.filter(c=>c.team==='b'),rAll=cars.filter(c=>c.team==='r'),bJ=bAll.filter(c=>c.jail).length,rJ=rAll.filter(c=>c.jail).length;
  const sc=PRIS.sc;let win=null;if(sc.b>=PWIN||rJ===rAll.length)win='b';else if(sc.r>=PWIN||bJ===bAll.length)win='r';else if(raceT>=BATTLE_T)win=sc.b>sc.r?'b':sc.r>sc.b?'r':'=';
  if(win){PRIS.win=win;state='done';resT=2.4;sfx('finish');msg(win==='='?'ÉGALITÉ':win==='b'?'VICTOIRE ÉQUIPE BLEUE':'VICTOIRE ÉQUIPE ROUGE',2200,false,true);
    cars.slice().sort((a,b)=>((b.team===win)-(a.team===win))||((b.caps||0)+(b.frees||0)-(a.caps||0)-(a.frees||0))).forEach((c,i)=>c.rank=i+1)}}

// route around arena covers: if the straight line hits a block, aim for its best corner
function segBox(x0,z0,x1,z1,b,m){const bx0=b.x-b.w/2-m,bx1=b.x+b.w/2+m,bz0=b.z-b.d/2-m,bz1=b.z+b.d/2+m;let t0=0,t1=1;const dx=x1-x0,dz=z1-z0;
  for(const[p,d,lo,hi]of[[x0,dx,bx0,bx1],[z0,dz,bz0,bz1]]){if(Math.abs(d)<1e-6){if(p<lo||p>hi)return false}else{let a=(lo-p)/d,b2=(hi-p)/d;if(a>b2)[a,b2]=[b2,a];t0=Math.max(t0,a);t1=Math.min(t1,b2);if(t0>t1)return false}}return true}
function navG(x,z,g){let best=null,bd=1e9;for(const b of covers){if(!segBox(x,z,g[0],g[1],b,2.6))continue;const d=Math.hypot(b.x-x,b.z-z);if(d<bd){bd=d;best=b}}if(!best)return g;
  const m=6,b=best;let cg=null,cd=1e9;for(const sx of[-1,1])for(const sz of[-1,1]){const cx=b.x+sx*(b.w/2+m),cz=b.z+sz*(b.d/2+m);if(Math.hypot(cx-x,cz-z)<3)continue;const d=Math.hypot(cx-x,cz-z)+Math.hypot(g[0]-cx,g[1]-cz)+(segBox(x,z,cx,cz,b,1)?500:0);if(d<cd){cd=d;cg=[cx,cz]}}return cg||g}
// ---- CAPTURE DU DRAPEAU
const baseZ=t=>(t==='b'?1:-1)*PRZ;
function ctfVis(){if(!PRIS||!PRIS.flags)return;const t0=SHT.value;for(const t of['b','r']){const f=PRIS.flags[t],o=CTF_OBJ[t],h=FHALO[t];if(!o)continue;
  if(f.car&&f.car.v){const c=f.car;h.visible=true;h.position.copy(c.v.g.position);h.quaternion.copy(c.v.g.quaternion);h.userData.spin();o.position.copy(c.v.g.position);o.quaternion.copy(c.v.g.quaternion);o.translateY(2.4);o.scale.setScalar(.5);o.rotation.y+=0}
  else{h.visible=false;o.scale.setScalar(1);surfAt(ARC+baseZ(t),0,0,o.position);orientSurf(ARC+baseZ(t),t0*.6,0,o.quaternion)}}}
function ctfDrop(t,by){const f=PRIS.flags[t],c=f.car;if(!c)return;f.car=null;c.fc=null;c.pinv=2.5;c.spd*=.3;c.spinT=Math.max(c.spinT||0,.5);by.stops=(by.stops||0)+1;
  neonHit(c.pos,t==='b'?0x2b8cff:0xff2b3c,1.4);shards(c.pos,0xffffff,16,14);sfx('catch',c===player||by===player?1:.45);
  if(c===player)msg('TOUCHÉ ! LE DRAPEAU RETOURNE À SA BASE',1600,false,true);else if(by===player)msg('INTERCEPTION ! DRAPEAU RÉCUPÉRÉ',1300,false,true);else msg(c.team===player.team?'ALLIÉ TOUCHÉ · DRAPEAU PERDU':'DRAPEAU RÉCUPÉRÉ',900,true,true)}
function ctfTick(dt){const F=PRIS.flags;for(const c of cars){c.pinv=Math.max(0,(c.pinv||0)-dt);c.fgr=Math.max(0,(c.fgr||0)-dt)}const act=cars.filter(c=>!c.left);
  for(const t of['b','r']){const f=F[t],bz=baseZ(t);
    if(!f.car){for(const c of act){if(c.team===t||c.pinv>0||c.fc)continue;if(Math.hypot(zOf(c)-bz,xOf(c))<7.5){f.car=c;c.fc=t;c.fgr=1.5;c.boostT=Math.max(c.boostT||0,1.4);neonHit(c.pos,t==='b'?0x2b8cff:0xff2b3c,1.6);sfx('shield',c===player?1:.5);
        msg(c===player?'DRAPEAU PRIS ! RAMÈNE-LE À TA BASE':c.team===player.team?'UN ALLIÉ A LE DRAPEAU · PROTÈGE-LE':'ILS ONT VOTRE DRAPEAU · TOUCHE LE PORTEUR',1600,c!==player,true);break}}}
    else{const c=f.car;if(c.left){f.car=null;c.fc=null;continue}
      if(!(c.fgr>0))for(const o of act){if(o.team===c.team||o.jail)continue;if(Math.hypot(o.s-c.s,o.lat-c.lat)<3.8){ctfDrop(t,o);break}}
      if(f.car&&Math.hypot(zOf(c)-baseZ(c.team),xOf(c))<8.5){PRIS.sc[c.team]++;c.flg=(c.flg||0)+1;f.car=null;c.fc=null;{const o=F[c.team];if(o.car){const th=o.car;th.fc=null;o.car=null;th.pinv=1.5;neonHit(th.pos,c.team==='b'?0x2b8cff:0xff2b3c,1);if(th===player)msg('POINT ADVERSE · TON DRAPEAU RETOURNE À SA BASE',1500,false,true)}}const p=new V3();surfAt(ARC+baseZ(c.team),0,1,p);neonHit(p,0xffffff,2.2);shards(p,c.team==='b'?0x2b8cff:0xff2b3c,36,22);sfx('free');
        const pt=` · ${PRIS.sc.b}–${PRIS.sc.r}`;msg((c===player?'DRAPEAU RAMENÉ ! +1 POINT':c.team===player.team?'+1 POINT · DRAPEAU RAMENÉ':'ILS ONT MARQUÉ')+pt,1700,false,true)}}}
  ctfVis();
  const sc=PRIS.sc;let win=null;if(sc.b>=PWIN)win='b';else if(sc.r>=PWIN)win='r';else if(raceT>=BATTLE_T)win=sc.b>sc.r?'b':sc.r>sc.b?'r':'=';
  if(win){PRIS.win=win;state='done';resT=2.4;sfx('finish');msg(win==='='?'ÉGALITÉ':win==='b'?'VICTOIRE ÉQUIPE BLEUE':'VICTOIRE ÉQUIPE ROUGE',2200,false,true);modeHide();
    cars.slice().sort((a,b)=>((b.team===win)-(a.team===win))||((b.flg||0)*2+(b.stops||0)-(a.flg||0)*2-(a.stops||0))).forEach((c,i)=>c.rank=i+1)}}
function aiCTF(c,dt){const x=xOf(c),z=zOf(c),F=PRIS.flags,ot=c.team==='b'?'r':'b';c.tT=(c.tT||0)-dt;
  if(c.tT<=0||!c.goalP){c.tT=rnd(.25,.5);const foes=cars.filter(o=>o.team!==c.team&&!o.left);let g=null;const lead=o=>[xOf(o)+Math.sin(o.dh)*o.spd*.3,zOf(o)+Math.cos(o.dh)*o.spd*.3];
    if(c.fc){g=[0,baseZ(c.team)];let th=null,td=1e9;for(const o of foes){const d=Math.hypot(xOf(o)-x,zOf(o)-z);if(d<td){td=d;th=o}}
      if(th&&td<24){const ax=(x-xOf(th))/td,az=(z-zOf(th))/td,gx=g[0]-x,gz=g[1]-z,gl=Math.hypot(gx,gz)||1;g=[x+gx/gl*30+ax*26,z+gz/gl*30+az*26]}}
    else{const thief=F[c.team].car,mate=F[ot].car;
      if(thief&&(c.role==='def'||Math.hypot(xOf(thief)-x,zOf(thief)-z)<70))g=lead(thief);
      else if(mate){let th=null,td=1e9;for(const o of foes){const d=Math.hypot(xOf(o)-xOf(mate),zOf(o)-zOf(mate));if(d<td){td=d;th=o}}g=th&&td<40?lead(th):[xOf(mate),zOf(mate)+(c.team==='b'?12:-12)]}
      else if(c.role==='raid'&&!(c.pinv>0))g=[0,baseZ(ot)];
      else{let it=null,id=1e9;for(const o of foes){const oz=zOf(o)*(c.team==='b'?1:-1);if(oz<20)continue;const d=Math.hypot(xOf(o)-x,zOf(o)-z);if(d<id){id=d;it=o}}
        if(it&&id<55)g=lead(it);else{if(!c.wp||Math.hypot(c.wp[0]-x,c.wp[1]-z)<10)c.wp=[rnd(-40,40),baseZ(c.team)*rnd(.55,.85)];g=c.wp}}}
    const r=Math.hypot(g[0],g[1]);if(r>140){g[0]*=140/r;g[1]*=140/r}c.goalP=g}
  const g=navG(x,z,c.goalP),want=Math.atan2(g[0]-x,g[1]-z),err=wrapA(want-c.dh);return{steer:clamp(err*2.6,-1,1),brake:Math.abs(err)>2&&c.spd>25,jump:false}}
// ---- COURSE AUX ANNEAUX
function ringSpawn(){const pv=RNG.r;let x=0,z=0;for(let k=0;k<60;k++){const a=Math.random()*TAU,r=rnd(18,104);x=Math.cos(a)*r;z=Math.sin(a)*r;if(covers.some(b=>Math.abs(b.x-x)<b.w/2+11&&Math.abs(b.z-z)<b.d/2+11))continue;if(pv&&Math.hypot(pv.x-x,pv.z-z)<55)continue;if(cars.some(c=>Math.hypot(xOf(c)-x,zOf(c)-z)<14))continue;break}
  const a=Math.random()*TAU;RNG.r={x,z,a,nx:Math.sin(a),nz:Math.cos(a)};RNG.pop=0;for(const c of cars)c.rgn=null;const g=RING_OBJ.g;g.visible=true;surfAt(ARC+z,-x,5.6,g.position);orientSurf(ARC+z,a,-x,g.quaternion);g.scale.setScalar(.01);
  sfx('ui',.7);if(player)msg('NOUVEL ANNEAU !',900,true)}
function ringTick(dt){const g=RING_OBJ.g;if(RNG.wait>0){RNG.wait-=dt;if(RNG.wait<=0)ringSpawn();return}const R=RNG.r;if(!R)return;
  RNG.pop=Math.min(1,RNG.pop+dt*2.5);const e=RNG.pop;g.scale.setScalar(e<1?1-Math.pow(1-e,3)*(1-.0)+Math.sin(e*Math.PI)*.12:1);RING_OBJ.inner.rotation.z+=dt*1.4;RING_OBJ.beam.material.opacity=.18+.08*Math.sin(SHT.value*4);
  for(const c of cars){if(c.left||c.dead>0){c.rgn=null;continue}const dx=xOf(c)-R.x,dz=zOf(c)-R.z,dn=dx*R.nx+dz*R.nz,dp=dx*R.nz-dz*R.nx;
    if(c.rgn!=null&&Math.sign(dn)!==Math.sign(c.rgn)&&Math.abs(dp)<4.7&&Math.abs(dn)<8&&c.h<6){c.rings=(c.rings||0)+1;c.rT=raceT;const p=g.position.clone();neonHit(p,0x00f0ff,2.4);shards(p,0xff2bd6,40,24);sfx(c===player?'free':'shield',c===player?1:.5);
      msg(c===player?`ANNEAU ! ${c.rings}/${RWIN}`:`${c.name.toUpperCase()} · ${c.rings}/${RWIN}`,1300,c!==player,true);g.visible=false;RNG.r=null;RNG.wait=.9;
      if(c.rings>=RWIN){RNG.win=c;state='done';resT=2.6;sfx('finish');ranks();msg(c===player?'TU AS GAGNÉ LA COURSE AUX ANNEAUX !':c.name.toUpperCase()+' GAGNE',2400,false,true);modeHide()}return}
    c.rgn=dn}
  if(raceT>=BATTLE_T){state='done';resT=2.6;ranks();RNG.win=cars.find(c=>c.rank===1);sfx('finish');msg('TEMPS ÉCOULÉ',2200,false,true);modeHide()}}
function aiRing(c,dt){const x=xOf(c),z=zOf(c),R=RNG.r;if(!R)return{steer:0,brake:false,jump:false};if(c.rgOff==null)c.rgOff=rnd(-1.4,1.4);
  const dx=x-R.x,dz=z-R.z,dn=dx*R.nx+dz*R.nz,dp=dx*R.nz-dz*R.nx,sd=dn>=0?1:-1;let g;
  if(Math.abs(dp-c.rgOff)<3&&Math.abs(dn)<34)g=[R.x+R.nz*c.rgOff-R.nx*sd*16,R.z-R.nx*c.rgOff-R.nz*sd*16];
  else{const k=clamp(Math.abs(dn),9,20);g=[R.x+R.nz*c.rgOff+R.nx*sd*k,R.z-R.nx*c.rgOff+R.nz*sd*k]}
  const r=Math.hypot(g[0],g[1]);if(r>140){g[0]*=140/r;g[1]*=140/r}g=navG(x,z,g);
  const want=Math.atan2(g[0]-x,g[1]-z),err=wrapA(want-c.dh);return{steer:clamp(err*2.8,-1,1),brake:Math.abs(err)>1.7&&c.spd>22,jump:false}}
function aiPrison(c,dt){const x=xOf(c),z=zOf(c),home=c.team==='b'?1:-1;if(c.jail)return{steer:0,brake:true,jump:false};c.tT=(c.tT||0)-dt;
  if(c.tT<=0||!c.goalP){c.tT=rnd(.3,.6);const foes=cars.filter(o=>o.team!==c.team&&!o.jail),inE=z*home<0;let g=null;
    if(inE&&!(c.pinv>0)){let th=null,td=1e9;for(const o of foes){if(zOf(o)*home>=0)continue;const d=Math.hypot(xOf(o)-x,zOf(o)-z);if(d<td){td=d;th=o}}if(th&&td<26){g=[x+(x-xOf(th))/td*30,z+(z-zOf(th))/td*30+home*25]}}
    const jm=cars.some(o=>o.team===c.team&&o.jail);
    if(!g&&jm&&(c.role==='raid'||cars.filter(o=>o.team===c.team&&!o.jail).length<=2))g=[0,-home*PRZ];
    if(!g){let it=null,id=1e9;for(const o of foes){if(zOf(o)*home<=0)continue;const d=Math.hypot(xOf(o)-x,zOf(o)-z);if(d<id){id=d;it=o}}if(it&&(c.role==='def'||id<45))g=[xOf(it)+Math.sin(it.dh)*it.spd*.35,zOf(it)+Math.cos(it.dh)*it.spd*.35]}
    if(!g){if(!c.wp||Math.hypot(c.wp[0]-x,c.wp[1]-z)<10)c.wp=c.role==='raid'?[rnd(-80,80),-home*rnd(20,70)]:[rnd(-70,70),home*rnd(12,45)];g=c.wp}
    const r=Math.hypot(g[0],g[1]);if(r>145){g[0]*=145/r;g[1]*=145/r}c.goalP=g}
  const g=navG(x,z,c.goalP),want=Math.atan2(g[0]-x,g[1]-z),err=wrapA(want-c.dh);return{steer:clamp(err*2.6,-1,1),brake:Math.abs(err)>2&&c.spd>25,jump:false}}
const HYP={v:0,t:0,seg:3};
function hypAdd(x){if(!player||(state!=='race'&&!TUN.on)||player.fin)return;x*=(1+(pilFx().hyp||0))*(player.model===20?1.6:1);const was=Math.floor(HYP.v*HYP.seg);HYP.v=clamp(HYP.v+x,0,1);if(Math.floor(HYP.v*HYP.seg)>was){sfx('ui');const b=$('hypB');if(b){b.classList.remove('rdy');void b.offsetWidth;b.classList.add('rdy')}}}
/* Fjord: frost creeps in from the edges of the screen during hyperspeed */
let frostC=null;function frostInit(on){const h=$('hud');h.classList.toggle('ice',on);if(!on||frostC)return;const c=frostC=document.createElement('canvas');c.id='frost';c.width=1000;c.height=480;h.insertBefore(c,h.firstChild);const g=c.getContext('2d'),W=1000,H=480;
  for(const[x0,y0,x1,y1]of[[0,0,0,150],[0,H,0,H-150],[0,0,210,0],[W,0,W-210,0]]){const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,'rgba(205,240,255,.6)');q.addColorStop(.4,'rgba(170,220,255,.2)');q.addColorStop(1,'rgba(160,215,255,0)');g.fillStyle=q;g.fillRect(0,0,W,H)}
  for(let i=0;i<900;i++){const e=Math.random()*4|0,t=Math.pow(Math.random(),2.4)*130,x=e<2?Math.random()*W:e===2?t*1.3:W-t*1.3,y=e<2?(e?H-t:t):Math.random()*H;g.fillStyle=`rgba(255,255,255,${.05+Math.random()*.16})`;g.beginPath();g.arc(x,y,1+Math.random()*7*(1-t/150),0,TAU);g.fill()}
  g.lineCap='round';const fern=(x,y,a,l,w,d)=>{const n=Math.max(4,l/7|0),s=l/n;let k=(Math.random()-.5)*.05;for(let i=0;i<n;i++){const X=x+Math.cos(a)*s,Y=y+Math.sin(a)*s;g.lineWidth=Math.max(.5,w*(1-i/n));g.strokeStyle=`rgba(${225+Math.random()*30|0},246,255,${(.34+.4*(1-i/n))*(d>1?1:.75)})`;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();x=X;y=Y;a+=k;if(d>0&&i>0)for(const q of[-1,1])if(Math.random()<.78)fern(x,y,a+q*(.8+Math.random()*.4),l*(1-i/n)*(d>1?.42:.34),w*.55,d-1)}};
  for(let i=0;i<34;i++){const t=i/34*2*(W+H);let x,y,a;if(t<W){x=t;y=-4;a=Math.PI/2}else if(t<W+H){x=W+4;y=t-W;a=Math.PI}else if(t<2*W+H){x=2*W+H-t;y=H+4;a=-Math.PI/2}else{x=-4;y=2*W+2*H-t;a=0}const cr=Math.min(1,Math.hypot((x-W/2)/(W/2),(y-H/2)/(H/2))-.45);fern(x,y,a+(Math.random()-.5)*.9,55+cr*150*(.6+Math.random()*.6),3.2,2)}}
function useHyper(){if(!player||(state!=='race'&&!(TUN.on&&TUN.count<=0&&!TUN.over))||player.fin||player.dead>0||HYP.v<1/HYP.seg-1e-4||HYP.t>0)return;HYP.v-=1/HYP.seg;HYP.t=1.8*(1+(pilFx().hypT||0));rickyVox('hyper');player.boostT=Math.max(player.boostT,HYP.t);sfx('turbo',.38);msg('HYPER SPEED',800,true,true);neonHit(player.pos,0x00e5ff,.8);$('hud').classList.add('hyper');shake=Math.max(shake,.2)}
function hypTick(dt){if(!player)return;if(HYP.t>0){HYP.t-=dt;player.boostT=Math.max(player.boostT,.12);hitCA=Math.max(hitCA,.9);shake=Math.max(shake,.06);hfxRun(player,dt);if(HYP.t<=0)$('hud').classList.remove('hyper')}
  if(state==='race'&&!player.fin&&!ARENA&&!TUN.on){if(player.spd>BASE*.93&&HYP.t<=0)hypAdd(.03*dt);if(HYP.rk&&player.rank<HYP.rk){hypAdd(.1*(HYP.rk-player.rank));msg('DÉPASSEMENT · +HYPER',700,true,true)}HYP.rk=player.rank;if(HYP.lap!==undefined&&player.lap>HYP.lap&&player.lap>1){if(!HYP.hit){hypAdd(.3);msg('TOUR PROPRE · +HYPER',900,true,true)}HYP.hit=0}HYP.lap=player.lap;for(const o of cars){if(o===player||o.left||o.dead>0)continue;let d=ws(o.s-player.s);if(d>L/2)d-=L;if(Math.abs(d)<7&&Math.abs(o.lat-player.lat)<3.4){HYP.v=clamp(HYP.v+.16*dt*(1+(pilFx().hyp||0)),0,1);if(!HYP.near){HYP.near=1;const w=$('hypW');w&&w.classList.add('near')}break}else if(HYP.near){HYP.near=0}}if(!HYP.near){const w=$('hypW');w&&w.classList.remove('near')}}
  const segs=$('hypW')?$('hypW').querySelectorAll('i'):[];segs.forEach((e,i)=>{const f=clamp(HYP.v*HYP.seg-i,0,1);e.style.setProperty('--f',f.toFixed(3));e.classList.toggle('full',f>=1)});const b=$('hypB');if(b){b.classList.toggle('off',HYP.v<1/HYP.seg-1e-4||HYP.t>0);b.style.setProperty('--hv',HYP.v.toFixed(3));b.classList.toggle('act',HYP.t>0);b.dataset.n=Math.floor(HYP.v*HYP.seg+1e-4)}}
$('hypB').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();useHyper()});
function startRace(keep){try{raceMusic()}catch(e){}if(opt.model===20)rickyLoad();rickyReset();hudR=0;HYP.v=1/3;HYP.t=0;HYP.rk=0;HYP.lap=undefined;HYP.hit=0;$('hud').classList.remove('hyper');VEC.n=0;VEC.lap=-1;VEC.str=0;if($('hVec'))$('hVec').textContent='0';sphEndT=0;if(keep!==true&&!NET.on)fixModel();initAudio();lockOrient(true);TILT.zero=0;LAPS=NET.on?3:(TR.laps?Math.min(opt.laps,TR.laps):opt.laps);BATTLE_T=NET.on?180:opt.battle*60;clearWorld();if(keep!==true){if(NET.on)return;makeCars();resetCars()}if(ARENA&&SPH)prisonSetup();try{fanRefresh()}catch(e){}try{frostInit(TR.theme==='ice'&&!ARENA&&!TUN.on)}catch(e){}$('restartB').hidden=NET.on;setCarsVisible(false);state='count';countT=4.4;raceT=0;resT=0;paused=false;lastCount=6;
  ui('hud');showItem();$('lights').hidden=false;$('lights').querySelectorAll('i').forEach(i=>i.className='');$('wrong').hidden=true;
  frameC(player,FC);camPos.set(0,0,0).addScaledVector(FC.t,-7.5).addScaledVector(FC.u,2.4);camLook.set(0,0,0).addScaledVector(FC.t,7).addScaledVector(FC.u,.9);camUp.copy(FC.u);sfx('ui');INTRO.t=(!NET.on&&keep!==true&&opt.intro!==0&&!TUN.on)?INTRO.d:0;if(INTRO.t>0){$('lights').hidden=true;msg((TR.name||'').toUpperCase(),2200,false,true)}}
addEventListener('pointerdown',()=>{if(INTRO.t>.5&&state==='count')INTRO.t=.5},true);
function togglePause(){if(state!=='race'&&state!=='count'&&state!=='tunnel')return;if(NET.on){$('pause').hidden=!$('pause').hidden;steerPtr.clear();tp.brake=false;return}paused=!paused;ui(...(paused?['hud','pause']:['hud']));if(eng)eng.bus.gain.value=0;if(AC){if(paused)AC.suspend().catch(()=>{});else AC.resume().catch(()=>{})}}

// ================= TROPHÉES HOLOGRAPHIQUES + CLASSEMENT MONDIAL =================
const TRO=[null,{n:'COUPE PRISMA',s:'1re place',c:['#00f0ff','#ff2bd6']},{n:'COUPE ORBITALE',s:'2e place',c:['#9b6bff','#4da3ff']},{n:'COUPE NOYAU',s:'3e place',c:['#3dffb0','#00c8ff']}];
function troGeo(k,t){const L=[],ring=(r,y,n,a0=0)=>{const p=[];for(let i=0;i<=n;i++){const a=a0+i/n*TAU;p.push([Math.cos(a)*r,y,Math.sin(a)*r])}L.push(p)},
  lathe=(pr,n,a0=0)=>{for(const[r,y]of pr)ring(r,y,n,a0);for(let i=0;i<n;i++){const a=a0+i/n*TAU;L.push(pr.map(([r,y])=>[Math.cos(a)*r,y,Math.sin(a)*r]))}},
  octa=(cx,cy,cz,r,sp)=>{const v=[[r,0,0],[-r,0,0],[0,r*1.5,0],[0,-r*1.5,0],[0,0,r],[0,0,-r]].map(([x,y,z])=>{const c=Math.cos(sp),s2=Math.sin(sp);return[cx+x*c-z*s2,cy+y,cz+x*s2+z*c]});for(const[a,b]of[[0,2],[1,2],[4,2],[5,2],[0,3],[1,3],[4,3],[5,3],[0,4],[4,1],[1,5],[5,0]])L.push([v[a],v[b]])};
  if(k===1){lathe([[1,0],[1,.14],[.7,.22],[.24,.38],[.16,.95],[.32,1.08],[.6,1.2],[.98,1.62],[1.16,2.18],[1.22,2.34]],10);
    for(const sx of[-1,1]){const p=[];for(let i=0;i<=14;i++){const a=-1.9+i/14*3.8;p.push([sx*(1.12+Math.cos(a)*.38),1.78+Math.sin(a)*.38,0])}L.push(p)}
    const cr=[];for(let i=0;i<=10;i++){const a=i/10*TAU,up=i%2===0;cr.push([Math.cos(a)*(up?1.22:1.05),up?2.34:2.8,Math.sin(a)*(up?1.22:1.05)])}for(let i=0;i<5;i++){const a=(i*2+1)/10*TAU;L.push([[Math.cos(a-.31)*1.22,2.34,Math.sin(a-.31)*1.22],[Math.cos(a)*.95,2.95,Math.sin(a)*.95],[Math.cos(a+.31)*1.22,2.34,Math.sin(a+.31)*1.22]])}
    octa(0,3.45+Math.sin(t*2)*.08,0,.26,t*2.2)}
  else if(k===2){lathe([[.85,0],[.85,.12],[.32,.26],[.14,.85],[.55,1.08],[.92,1.75],[.66,2.35],[.22,2.62]],6,.3);L.push([[0,2.62,0],[0,3.3,0]]);octa(0,3.35,0,.13,t*3);
    for(const[tl,sp]of[[.55,1],[-.55,-1.4]]){const p=[];for(let i=0;i<=40;i++){const a=i/40*TAU+t*sp;let x=Math.cos(a)*1.45,y=0,z=Math.sin(a)*1.45;const c=Math.cos(tl),s2=Math.sin(tl);p.push([x*c-y*s2,1.65+x*s2+y*c,z])}L.push(p)}}
  else{ring(.95,0,12);ring(.95,.14,12);ring(.6,.14,12);for(let i=0;i<3;i++){const a=i/3*TAU;L.push([[Math.cos(a)*.85,.14,Math.sin(a)*.85],[Math.cos(a)*.3,1.35,Math.sin(a)*.3],[Math.cos(a)*.7,2.1,Math.sin(a)*.7],[Math.cos(a+.5)*.62,2.75,Math.sin(a+.5)*.62]])}
    for(let j=1;j<5;j++){const ph=j/5*Math.PI;ring(Math.sin(ph)*.62,2.05-Math.cos(ph)*.62,12)}for(let i=0;i<6;i++){const a=i/6*Math.PI+t*.6,p=[];for(let j=0;j<=10;j++){const ph=j/10*Math.PI;p.push([Math.cos(a)*Math.sin(ph)*.62,2.05-Math.cos(ph)*.62,Math.sin(a)*Math.sin(ph)*.62])}L.push(p)}
    const p=[];for(let i=0;i<=30;i++){const a=i/30*TAU-t*2;p.push([Math.cos(a)*.95,2.05+Math.sin(a*3)*.08,Math.sin(a)*.95])}L.push(p)}
  return L}
function troDraw(cv,k,t,big){const dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;if(cv.width!==W*dpr|0){cv.width=W*dpr|0;cv.height=H*dpr|0}const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  const T=TRO[k],[c1,c2]=T.c,cx=W/2,base=H*.86,sc=H/4.6,ry=t*1.15,tl=.24,cr=Math.cos(ry),sr=Math.sin(ry),ct=Math.cos(tl),st=Math.sin(tl);
  const g=x.createLinearGradient(cx,base,cx,base-H*.8);g.addColorStop(0,c1+'55');g.addColorStop(1,c1+'00');x.fillStyle=g;x.beginPath();x.moveTo(cx-W*.16,base);x.lineTo(cx+W*.16,base);x.lineTo(cx+W*.34,base-H*.78);x.lineTo(cx-W*.34,base-H*.78);x.fill();
  x.globalCompositeOperation='lighter';for(let i=0;i<3;i++){x.strokeStyle=c1;x.globalAlpha=.55-i*.15;x.lineWidth=1.2;x.beginPath();x.ellipse(cx,base+2,W*(.17+i*.05),H*(.035+i*.012),0,0,TAU);x.stroke()}
  const fl=Math.random()<.04?.35:1,P=([X,Y,Z])=>{const x1=X*cr-Z*sr,z1=X*sr+Z*cr,y1=Y-1.5,y2=y1*ct-z1*st,z2=y1*st+z1*ct,f=7/(7+z2);return[cx+x1*sc*f,base-(y2+1.5)*sc*f-H*.02,z2]};
  const lines=troGeo(k,t);for(const pass of[0,1]){x.lineWidth=pass?(big?1.5:1.2):(big?6:4.5);x.lineJoin='round';for(const l of lines){const pp=l.map(P),z=pp.reduce((a,p)=>a+p[2],0)/pp.length,yy=pp.reduce((a,p)=>a+p[1],0)/pp.length,hh=clamp((base-yy)/(H*.75),0,1);x.strokeStyle=hh>.5?c2:c1;x.globalAlpha=(pass?.95:.13)*fl*clamp(.75-z*.18,.3,1);x.beginPath();pp.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()}}
  x.globalAlpha=.9;x.fillStyle='#fff';for(let i=0;i<14;i++){const ph=(t*.35+i*.137)%1,a=i*2.4;x.globalAlpha=(1-ph)*.7;x.fillRect(cx+Math.cos(a+t)*W*.22*(1-ph*.4),base-ph*H*.85,1.6,1.6)}
  x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle='rgba(0,0,0,.22)';const so=(t*40)%4;for(let y=so;y<H;y+=4)x.fillRect(0,y,W,1.2)}
const TROC=new Set();let troRaf=0;
let troLast=0;function troTick(){troRaf=0;const now=performance.now(),t=now/1000;let any=false;const skip=now-troLast<30;if(!skip)troLast=now;for(const e of TROC){if(!e.cv.isConnected||e.cv.offsetParent===null)continue;any=true;if(skip)continue;try{e.fn?e.fn(e.cv,e.k,t+e.o):troDraw(e.cv,e.k,t+e.o,e.big)}catch(err){}}if(any)troRaf=requestAnimationFrame(troTick)}
function troShow(cv,k,big,fn){for(const e of TROC)if(e.cv===cv)TROC.delete(e);TROC.add({cv,k,o:fn?0:Math.random()*5,big,fn});if(!troRaf)troRaf=requestAnimationFrame(troTick)}
const myPid=()=>store.pid||(store.pid=(crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16))),save(),store.pid);
const myNick=()=>nickOk(store.nick)||'Pilote';
const PPTS=[25,18,15,12,10,8,6,4,3,2,1,1];
const SBH=()=>({apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json'});
async function lbPost(row){const r=await fetch(SB_URL+'/rest/v1/ns_results',{method:'POST',headers:{...SBH(),Prefer:'return=minimal'},body:JSON.stringify(row)});if(!r.ok)throw new Error(r.status+' '+(await r.text()).slice(0,80))}
async function lbFlush(){const q=store.lbq||[];if(!q.length)return;const left=[];for(const row of q){try{await lbPost(row)}catch(e){if(!/too fast|check|violates/i.test(e.message))left.push(row);break}}store.lbq=left.concat(q.slice(q.indexOf(left[0])+1>0?q.indexOf(left[0])+1:q.length));save()}
function lbSubmit(row){store.lbq=(store.lbq||[]).slice(-9);store.lbq.push({pid:myPid(),nick:myNick(),...row});save();setTimeout(()=>lbFlush().catch(()=>{}),300)}
function endTrophy(){NEXTT=null;$('againB').textContent=NET.on?'RETOUR AU SALON':'REJOUER';$('resGar').textContent='GARAGE';if(!player)return;if(!ARENA&&!NET.on&&player.fin&&TR&&!TR.arena){store.tp=store.tp||{};const was=store.tp[TR.id],i=raceTracks.findIndex(t=>t.id===TR.id);if(!was||player.rank<was){store.tp[TR.id]=player.rank;save()}if(player.rank===1&&was!==1&&i>=0&&raceTracks[i+1]&&!DEV()){setTimeout(()=>msg('NOUVEAU CIRCUIT DÉBLOQUÉ : '+raceTracks[i+1].name,2600,false,true),900)}if(player.rank===1&&i>=0&&raceTracks[i+1]&&tUnl(i+1)){NEXTT=raceTracks[i+1];$('againB').textContent='COURSE SUIVANTE ›';$('resGar').textContent='REJOUER'}}const field=cars.filter(c=>!c.left).length;let place=player.rank,mode=PRIS?'prison':ARENA?'arena':'race';
  if(PRIS)place=PRIS.win===player.team?1:PRIS.win==='='?2:9;else if(!ARENA&&!player.fin)place=99;
  const pts=PRIS?(place===1?20:place===2?10:5):place<=12?Math.round(PPTS[place-1]*(field<4?.6:1)):0;
  if(field>=2)lbSubmit({mode,track:String(TR.id||'arena').slice(0,24),place:Math.min(12,place),field:Math.min(12,Math.max(2,field)),time_ms:mode==='race'&&player.fin&&player.ftime>15?Math.round(player.ftime*1000):null,pts:Math.min(30,pts)});
  if(place<=3&&field>=3&&!(PRIS&&place!==1)){store.tro=store.tro||{};store.tro[place]=(store.tro[place]||0)+1;save();const T=TRO[place];$('troN').textContent=T.n;$('troS').textContent=`${T.s} · ×${store.tro[place]} dans ta vitrine`;$('resTro').hidden=false;troShow($('troC'),place,false);sfx('free')}}
let rkTab='world',rkTrack=null,NEXTT=null;
function rkVitrine(){const tr=store.tro||{};$('rkVit').innerHTML=[1,2,3].map(k=>`<div class="vt"><canvas data-k="${k}"></canvas><b>${TRO[k].n}</b><small>${TRO[k].s} · ×${tr[k]||0}</small></div>`).join('');$('rkVit').querySelectorAll('canvas').forEach(c=>troShow(c,+c.dataset.k,true));$('rkNick').value=myNick()}
async function rkLoad(){const L=$('rkList');L.innerHTML='<div class="rkmsg">Connexion au serveur…</div>';
  try{await lbFlush().catch(()=>{});const me=myPid();
    const meRow=(i,html)=>`<div class="rkme"><span>TA PLACE</span><b>#${i+1}</b>${html}</div>`;
    if(rkTab==='arena'){const r=await fetch(SB_URL+'/rest/v1/ns_arena?select=pid,nick,pts,wins,games&order=wins.desc,pts.desc&limit=100',{headers:SBH()});if(!r.ok)throw new Error(r.status);const d=await r.json(),mi=d.findIndex(p=>p.pid===me);
      L.innerHTML=(mi>=0?meRow(mi,`<u>${d[mi].wins} victoire${d[mi].wins>1?'s':''}</u>`):'')+(d.length?d.map((p,i)=>`<div class="rr${p.pid===me?' me':''}${i<3?' top'+(i+1):''}"><i>${i+1}</i><b>${esc(p.nick)}</b><span class="rx">${p.wins} V · ${p.games} combats</span><u>${p.pts} pts</u></div>`).join(''):'<div class="rkmsg">Aucun combat d’arène enregistré pour l’instant.</div>');return}
    if(rkTab==='tunnel'){const r=await fetch(SB_URL+'/rest/v1/ns_tunnel?select=pid,nick,best,runs&order=best.desc&limit=100',{headers:SBH()});if(!r.ok)throw new Error(r.status);const d=await r.json(),mi=d.findIndex(p=>p.pid===me);
      L.innerHTML=(mi>=0?meRow(mi,`<u>${d[mi].best.toLocaleString('fr-CH')} m</u>`):(store.tunBest?`<div class="rkme"><span>TON RECORD</span><b>${store.tunBest.toLocaleString('fr-CH')} m</b><u>sera envoyé à ta prochaine partie</u></div>`:''))+(d.length?d.map((p,i)=>`<div class="rr${p.pid===me?' me':''}${i<3?' top'+(i+1):''}"><i>${i+1}</i><b>${esc(p.nick)}</b><span class="rx">${p.runs} run${p.runs>1?'s':''}</span><u>${p.best.toLocaleString('fr-CH')} m</u></div>`).join(''):'<div class="rkmsg">Aucune distance enregistrée pour l’instant.</div>');return}
    if(rkTab==='world'){const r=await fetch(SB_URL+'/rest/v1/ns_board?select=pid,nick,pts,t1,t2,t3,games&order=pts.desc,t1.desc&limit=100',{headers:SBH()});if(!r.ok)throw new Error(r.status);const d=await r.json();
      L.innerHTML=d.length?d.map((p,i)=>`<div class="rr${p.pid===me?' me':''}${i<3?' top'+(i+1):''}"><i>${i+1}</i><b>${esc(p.nick)}</b><span class="tcn"><em class="c1">${p.t1}</em><em class="c2">${p.t2}</em><em class="c3">${p.t3}</em></span><u>${p.pts} pts</u></div>`).join('')+(d.some(p=>p.pid===me)?'':'<div class="rkmsg">Termine une course pour entrer au classement.</div>'):'<div class="rkmsg">Personne encore… sois le premier numéro 1 mondial !</div>'}
    else{const tk=rkTrack||TRACKS.find(t=>!t.arena).id;const r=await fetch(SB_URL+`/rest/v1/ns_results?select=pid,nick,time_ms&mode=eq.race&track=eq.${encodeURIComponent(tk)}&time_ms=not.is.null&order=time_ms.asc&limit=300`,{headers:SBH()});if(!r.ok)throw new Error(r.status);const d=await r.json(),seen=new Set(),best=d.filter(x=>!seen.has(x.pid)&&seen.add(x.pid)).slice(0,50);
      L.innerHTML=best.length?best.map((p,i)=>`<div class="rr${p.pid===me?' me':''}${i<3?' top'+(i+1):''}"><i>${i+1}</i><b>${esc(p.nick)}</b><u>${fmt(p.time_ms/1000)}</u></div>`).join(''):'<div class="rkmsg">Aucun temps sur ce circuit pour l’instant.</div>'}}
  catch(e){L.innerHTML='<div class="rkmsg">Classement indisponible pour le moment.<br><small>Tes résultats sont gardés et seront envoyés dès que possible.</small></div>'}}
function rkTracks(){$('rkTr').hidden=rkTab!=='rec';$('rkTr').innerHTML=TRACKS.filter(t=>!t.arena).map(t=>`<button data-tk="${t.id}" class="${t.id===(rkTrack||TRACKS.find(x=>!x.arena).id)?'on':''}">${esc(t.n||t.name||t.id).toUpperCase()}</button>`).join('');$('rkTr').querySelectorAll('button').forEach(b=>b.onclick=()=>{sfx('ui');rkTrack=b.dataset.tk;rkTracks();rkLoad()})}
$('goRank').onclick=()=>{sfx('ui');ui('rank');rkVitrine();rkTracks();rkLoad()};
document.querySelectorAll('#rkTabs button').forEach(b=>b.onclick=()=>{sfx('ui');rkTab=b.dataset.t;document.querySelectorAll('#rkTabs button').forEach(x=>x.classList.toggle('on',x===b));rkTracks();rkLoad()});
async function devCode(v){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v.trim().toUpperCase()));return[...new Uint8Array(b)].slice(0,8).map(x=>x.toString(16).padStart(2,'0')).join('')==='c093ace623146f50'}catch(e){return false}}
async function setNick(v,el){if(await devCode(v)){store.dev=store.dev===1?0:1;save();el.value=myNick();sfx('free');msg(store.dev?'MODE TESTEUR ACTIVÉ · TOUT EST DÉBLOQUÉ':'MODE TESTEUR DÉSACTIVÉ',2200,false,true);renderTracks();return}const n=nickOk(v);if(n){store.nick=n;save();msg('PILOTE : '+n.toUpperCase(),1000,true)}el.value=myNick();try{refreshMain()}catch(e){}}
$('oBody').addEventListener('click',e=>{const b=e.target.closest('.jbr button');if(!b)return;const i=+b.closest('.jbr').dataset.i;if(b.dataset.a==='play'){jbPlay(i);sfx('ui',.4)}else{const off=new Set(store.bgmOff||[]);if(off.has(i))off.delete(i);else{if(BGMN-off.size<=2){msg('GARDE AU MOINS 2 MORCEAUX',900,true);return}off.add(i)}store.bgmOff=[...off];save();b.classList.toggle('on',!off.has(i));b.textContent=off.has(i)?'HORS COURSE':'EN COURSE';sfx('ui',.4)}});
$('oBody').addEventListener('change',e=>{if(e.target.id==='oNick')setNick(e.target.value,e.target)});$('oBody').addEventListener('keydown',e=>{if(e.target.id==='oNick'&&e.key==='Enter')e.target.blur()});
$('rkNick').onchange=async()=>{if(await devCode($('rkNick').value)){store.dev=store.dev===1?0:1;save();$('rkNick').value=myNick();sfx('free');msg(store.dev?'MODE TESTEUR ACTIVÉ · TOUT EST DÉBLOQUÉ':'MODE TESTEUR DÉSACTIVÉ',2200,false,true);renderTracks();return}const n=nickOk($('rkNick').value);if(n){store.nick=n;save()}$('rkNick').value=myNick()};
setTimeout(()=>lbFlush().catch(()=>{}),4000);


// ================= PILOTES HOLOGRAPHIQUES =================
const PILOTS=[{fx:{turn:.03,acc:.02,t:'Polyvalent · +3 % tenue · +2 % accélération'},id:'kael',n:'COBALT',s:'Humain · astronaute',c:['#3c8cff','#a8ccff'],p:0,rk:1},
 {fx:{acc:.06,t:'Départ canon · +6 % accélération'},id:'nyra',n:'VIOLET',s:'Humaine · pilote d’élite',c:['#c64dff','#ecb8ff'],p:600,rk:2},
 {fx:{hyp:.3,turn:.02,t:'Télépathe · Hyper chargé 30 % plus vite · +2 % tenue'},id:'zorakk',n:'ROSWELL',s:'Extraterrestre · Gris de Zeta',c:['#8dffd0','#d8fff0'],p:4300,rk:7},
 {fx:{acc:.05,arm:.05,t:'Dard · +5 % accélération · +5 % blindage'},id:'xeltha',n:'HORNET',s:'Insectoïde · frelon de combat',c:['#ff8c1a','#ffc888'],p:3400,rk:6},
 {fx:{spd:.05,arm:.06,t:'Cyborg · +5 % vitesse · +6 % blindage'},id:'varkon',n:'CRIMSON-X',s:'Cyborg · sentinelle écarlate',c:['#ff3b4e','#ff9aa4'],p:11000,rk:12},
 {fx:{mag:.6,hyp:.1,t:'Glyphes · aimant à vectors +60 % · Hyper +10 %'},id:'sylth',n:'AMETHYST',s:'Xéno · scribe améthyste',c:['#b46bff','#e0c4ff'],p:2600,rk:5},
 {fx:{spd:.04,turn:-.02,t:'Prédateur · +4 % vitesse · −2 % tenue'},id:'khraag',n:'MANTIS',s:'Xénomorphe · mante prédatrice',c:['#7dff3a','#d8ffb8'],p:1800,rk:4},
 {fx:{hypT:.4,spd:.05,acc:.05,hyp:.2,t:'Plasma · Hyper +40 % durée · +5 % vitesse · +5 % accél.'},id:'oriel',n:'PLASMA',s:'Énergie pure · être de plasma',c:['#8fd0ff','#e6f4ff'],p:20000,rk:15},
 {fx:{arm:.05,t:'Carapace · +5 % blindage'},id:'chitin',n:'SHIVIN',s:'Insectoïde · scarabée blindé',c:['#ffb43a','#ffe0a0'],p:0,rk:0},
 {fx:{arm:.12,spd:.02,t:'Blindé · +12 % blindage · +2 % vitesse'},id:'cyber',n:'CYBER-R12',s:'Robot · unité de combat R12',c:['#2b7dff','#9cc4ff'],p:6500,rk:9},
 {fx:{spd:.04,acc:.04,t:'Réfraction · +4 % vitesse · +4 % accél.'},id:'prism',n:'PRISM-X',s:'Cristallin · entité prismatique',c:['#d06bff','#f0d0ff'],p:5300,rk:8},
 {fx:{spd:.06,acc:.06,turn:.03,t:'Légende · +6 % vitesse · +6 % accél. · +3 % tenue'},id:'wartek',n:'WaRTek',s:'Humain · légende des circuits',c:['#ff2b2b','#ffb0b0'],p:16000,rk:14},
 {fx:{hyp:.25,hypT:.2,turn:.02,t:'Runes · Hyper chargé +25 % · dure +20 %'},id:'runic',n:'RUNIC-V',s:'Mystique · oracle runique',c:['#2bff8c','#c8ffb0'],p:7800,rk:10},
 {fx:{spd:.05,turn:.05,t:'Intangible · +5 % vitesse · +5 % tenue'},id:'phantom',n:'PHANTOM',s:'Spectre · revenant stellaire',c:['#cfe8ff','#ffffff'],p:13000,rk:13},
 {fx:{turn:.05,arm:.02,t:'Fluide · +5 % tenue · +2 % blindage'},id:'abyssal',n:'ABYSSAL',s:'Abyssal · créature des fosses',c:['#2be0ff','#a8f6ff'],p:1200,rk:3},
 {fx:{turn:.07,acc:.03,t:'Plongeon · +7 % tenue · +3 % accél.'},id:'corvus',n:'CORVUS',s:'Aviaire · corbeau des ombres',c:['#c8a640','#f0e0a0'],p:9200,rk:11}],PORDER=[8, 0, 1, 14, 6, 5, 3, 2, 10, 9, 12, 15, 4, 13, 11, 7],PSHIP=i=>PILOTS[i].rk;
const pilOwned=i=>DEV()||i===0||i===8||(store.pils||[]).includes(i),curPil=()=>pilOwned(store.pil|0)?store.pil|0:0;
function holoParts(){const L=[];
  const basis=(a,b)=>{const d=new V3(...b).sub(new V3(...a)),len=d.length();d.normalize();const u=Math.abs(d.y)<.9?new V3(0,1,0):new V3(1,0,0),e1=new V3().crossVectors(d,u).normalize(),e2=new V3().crossVectors(d,e1);return{d,len,e1,e2}};
  const tube=(a,b,r0,r1=r0,nr=3,ns=8)=>{const{d,len,e1,e2}=basis(a,b),A=new V3(...a);for(let i=0;i<nr;i++){const t=i/(nr-1),r=lerp(r0,r1,t),p=[];for(let k=0;k<=ns;k++){const q=k/ns*TAU;p.push(A.clone().addScaledVector(d,len*t).addScaledVector(e1,Math.cos(q)*r).addScaledVector(e2,Math.sin(q)*r).toArray())}L.push(p)}
    for(let k=0;k<4;k++){const q=k/4*TAU+.4;L.push([0,1].map(t=>A.clone().addScaledVector(d,len*t).addScaledVector(e1,Math.cos(q)*lerp(r0,r1,t)).addScaledVector(e2,Math.sin(q)*lerp(r0,r1,t)).toArray()))}};
  const ell=(c,r,nl=5,nm=8,ry=0)=>{for(let i=1;i<nl;i++){const ph=i/nl*Math.PI,p=[];for(let k=0;k<=16;k++){const q=k/16*TAU;let x=Math.cos(q)*Math.sin(ph)*r[0],z=Math.sin(q)*Math.sin(ph)*r[2];const y=-Math.cos(ph)*r[1];const cx=x*Math.cos(ry)-y*Math.sin(ry),cy=x*Math.sin(ry)+y*Math.cos(ry);p.push([c[0]+cx,c[1]+cy,c[2]+z])}L.push(p)}
    for(let k=0;k<nm;k++){const q=k/nm*TAU,p=[];for(let i=0;i<=10;i++){const ph=i/10*Math.PI;p.push([c[0]+Math.cos(q)*Math.sin(ph)*r[0],c[1]-Math.cos(ph)*r[1],c[2]+Math.sin(q)*Math.sin(ph)*r[2]])}L.push(p)}};
  const arc=(c,r,y,a0,a1,n=12,zs=1)=>{const p=[];for(let k=0;k<=n;k++){const a=lerp(a0,a1,k/n);p.push([c[0]+Math.sin(a)*r,y,c[2]+Math.cos(a)*r*zs])}L.push(p)};
  return{L,tube,ell,arc}}
function pilotGeo(k,t){const{L,tube,ell,arc}=holoParts(),sw=Math.sin(t*1.6)*.06,br=Math.sin(t*2.2)*.02;
  if(k===0||k===1){const f=k===1,sh=f?.48:.6,hp=f?.3:.28;
    for(const sx of[-1,1]){tube([sx*hp,1.72,0],[sx*(hp+.02),.92,.04],f?.15:.17,.13);tube([sx*(hp+.02),.92,.04],[sx*(hp+.02),.14,0],.13,.11);ell([sx*(hp+.02),.1,.08],[.14,.1,.24],3,6);
      tube([sx*sh,2.72+br,0],[sx*(sh+.16),2.12,sx*sw],.12,.1);tube([sx*(sh+.16),2.12,sx*sw],[sx*(sh+.08),1.58,.12],.1,.08);ell([sx*(sh+.08),1.52,.12],[.09,.1,.09],3,5);ell([sx*sh,2.78+br,0],[f?.15:.2,.13,.18],3,6)}
    ell([0,2.25+br,0],f?[.42,.62,.27]:[.5,.66,.32],5,10);arc([0,0,0],f?.44:.52,2.4,-1.1,1.1,10);arc([0,0,0],f?.36:.42,1.78,-Math.PI,Math.PI,20);
    L.push([[0,2.85,.3],[0,2.0,.32]]);L.push([[-.18,2.6,.3],[.18,2.6,.3]]);tube([0,2.92+br,0],[0,3.12+br,0],.12,.12,2);
    ell([0,3.42+br,0],f?[.29,.35,.31]:[.33,.38,.35],5,10);for(const y of[3.4,3.48])arc([0,0,0],f?.31:.36,y+br,-1.05,1.05,12);
    if(f){const p=[];for(let i=0;i<=10;i++){const q=i/10;p.push([Math.sin(q*6+t*2)*.04,3.5-q*.85+br,-.32-q*.2+Math.sin(q*3)*.05])}L.push(p);ell([0,2.45+br,.12],[.3,.14,.16],2,6)}
    else{L.push([[.28,3.6+br,.1],[.42,3.95+br,-.05]])}}
  else if(k===2){for(const sx of[-1,1]){tube([sx*.22,1.85,0],[sx*.24,.95,.06],.09,.07);tube([sx*.24,.95,.06],[sx*.24,.1,0],.07,.06);ell([sx*.24,.07,.1],[.09,.06,.2],3,5);
      tube([sx*.42,2.85,0],[sx*.58,2.05,sx*sw],.07,.06);tube([sx*.58,2.05,sx*sw],[sx*.52,1.35,.15],.06,.05);for(const fo of[-.06,0,.06])L.push([[sx*.52,1.35,.15],[sx*(.52+fo),1.08,.2+fo]])}
    ell([0,2.4+br,0],[.36,.62,.24],5,10);tube([0,3.0+br,0],[0,3.25+br,0],.07,.07,2);ell([0,3.68+br,-.06],[.34,.56,.42],6,12,-.18);
    for(const sx of[-1,1]){const p=[];for(let i=0;i<=12;i++){const a=i/12*TAU;p.push([sx*.15+Math.cos(a)*.11*Math.cos(.5*sx)-Math.sin(a)*.05*Math.sin(.5*sx),3.62+br+Math.sin(a)*.05+Math.cos(a)*.05*sx*.6,.36])}L.push(p)}L.push([[-.05,3.32+br,.36],[.05,3.32+br,.36]])}
  else{for(const sx of[-1,1]){tube([sx*.26,1.9,0],[sx*.38,1.15,.28],.1,.08);tube([sx*.38,1.15,.28],[sx*.34,.55,-.2],.08,.07);tube([sx*.34,.55,-.2],[sx*.34,.08,.05],.07,.05);
      for(const[y,dy,len]of[[2.75,0,1],[2.32,.1,.8]]){tube([sx*.38,y+br,0],[sx*(.62+.1*len),y-.45*len+br,sx*sw+.1],.08,.06);tube([sx*(.62+.1*len),y-.45*len+br,sx*sw+.1],[sx*(.55+.15*len),y-.95*len+br,.35],.06,.04)}
      const p=[];for(let i=0;i<=10;i++){const q=i/10;p.push([sx*(.1+q*.35),3.75+q*.5+Math.sin(q*3+t*3)*.05+br,.1-q*.2])}L.push(p)}
    ell([0,2.4+br,0],[.38,.5,.3],4,8);ell([0,1.75,-.05],[.3,.3,.42],4,8);ell([0,3.42+br,.06],[.3,.34,.36],5,10,0);
    for(const sx of[-1,1]){ell([sx*.16,3.5+br,.28],[.09,.12,.06],3,5);L.push([[sx*.1,3.15+br,.3],[sx*.03,3.0+br,.4]])}}
  return L}
const HOLOSHIP={};
function shipEdges(m){if(HOLOSHIP[m])return HOLOSHIP[m];const SG=SHIPGEO[m];if(!SG)return null;const eg=new THREE.EdgesGeometry(SG.g,32),a=eg.attributes.position.array;eg.dispose();const n=a.length/6,step=Math.max(1,Math.ceil(n/3200)),out=[];for(let i=0;i<n;i+=step)out.push(a[i*6],a[i*6+1],a[i*6+2],a[i*6+3],a[i*6+4],a[i*6+5]);return HOLOSHIP[m]=new Float32Array(out)}
function holoCtx(cv){const dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return null;if(cv.width!==(W*dpr|0)||cv.height!==(H*dpr|0)){cv.width=W*dpr|0;cv.height=H*dpr|0}const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);return{x,W,H}}
function holoBase(x,cx,base,w,c1,H,hh){const g=x.createLinearGradient(cx,base,cx,base-hh);g.addColorStop(0,c1+'44');g.addColorStop(1,c1+'00');x.fillStyle=g;x.beginPath();x.moveTo(cx-w*.7,base);x.lineTo(cx+w*.7,base);x.lineTo(cx+w,base-hh);x.lineTo(cx-w,base-hh);x.fill();x.globalCompositeOperation='lighter';for(let i=0;i<3;i++){x.strokeStyle=c1;x.globalAlpha=.5-i*.13;x.lineWidth=1.2;x.beginPath();x.ellipse(cx,base,w*(.75+i*.22),w*(.12+i*.04),0,0,TAU);x.stroke()}}
function holoLines(x,lines,P,c1,c2,yTop,yBot,big){x.globalCompositeOperation='lighter';x.lineJoin='round';const fl=Math.random()<.03?.4:1;for(const pass of[0,1]){x.lineWidth=pass?(big?1.4:1.1):(big?5:4);for(const l of lines){const pp=l.map(P),yy=pp.reduce((a,p)=>a+p[1],0)/pp.length,z=pp.reduce((a,p)=>a+p[2],0)/pp.length;x.strokeStyle=(yy<lerp(yTop,yBot,.45))?c2:c1;x.globalAlpha=(pass?.9:.12)*fl*clamp(.8-z*.15,.3,1);x.beginPath();pp.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()}}}
function holoScan(x,W,H,t){x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle='rgba(0,0,0,.2)';const so=(t*40)%4;for(let y=so;y<H;y+=4)x.fillRect(0,y,W,1.2)}
function drawPilot(cv,k,t,big){const C=holoCtx(cv);if(!C)return;const{x,W,H}=C,Pl=PILOTS[k],[c1,c2]=Pl.c,cx=W/2,base=H*.93,sc=H/4.6,ry=Math.sin(t*.45)*.7+(big?0:.2),cr=Math.cos(ry),sr=Math.sin(ry);
  holoBase(x,cx,base,W*.22,c1,H,H*.9);const P=([X,Y,Z])=>{const x1=X*cr+Z*sr,z1=-X*sr+Z*cr,f=8/(8+z1);return[cx+x1*sc*f,base-Y*sc*f,z1]};holoLines(x,pilotGeo(k,t),P,c1,c2,base-4*sc,base,big);holoScan(x,W,H,t)}
function drawMenuHolo(cv,t){const C=holoCtx(cv);if(!C)return;const{x,W,H}=C,m=opt.model,ed=shipEdges(m),acc=ACC[opt.color]&&ACC[opt.color]!=='rainbow'&&ACC[opt.color]!=='pulsar'?ACC[opt.color]:MODELS[m].glow,pk=curPil(),Pl=PILOTS[pk];
  const sx0=W*.4,base=H*.82;if(false){const sc=Math.min(W*.13,H*.2),ry=t*.35,cr=Math.cos(ry),sr=Math.sin(ry),tl=.32,ct=Math.cos(tl),st=Math.sin(tl);holoBase(x,sx0,base,sc*2.2,acc,H,H*.5);
    const P=(X,Y,Z)=>{const x1=X*cr+Z*sr,z1=-X*sr+Z*cr,y2=Y*ct-z1*st,z2=Y*st+z1*ct,f=9/(9+z2);return[sx0+x1*sc*f,base-sc*.6-y2*sc*f,z2]};
    x.globalCompositeOperation='lighter';const fl=Math.random()<.03?.4:1;for(const pass of[0,1]){x.lineWidth=pass?1:3.5;x.strokeStyle=pass?acc:acc;x.globalAlpha=(pass?.55:.07)*fl;x.beginPath();for(let i=0;i<ed.length;i+=6){const a=P(ed[i],ed[i+1],ed[i+2]),b=P(ed[i+3],ed[i+4],ed[i+5]);x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1])}x.stroke()}}
  const px=W*.86,ph=H*.82,psc=ph/4.4,ry=Math.sin(t*.45)*.5-.35,cr=Math.cos(ry),sr=Math.sin(ry);x.globalCompositeOperation='source-over';holoBase(x,px,base,W*.08,Pl.c[0],H,H*.85);
  const P2=([X,Y,Z])=>{const x1=X*cr+Z*sr,z1=-X*sr+Z*cr,f=8/(8+z1);return[px+x1*psc*f,base-Y*psc*f,z1]};holoLines(x,pilotGeo(pk,t),P2,Pl.c[0],Pl.c[1],base-4*psc,base,true);
  x.globalCompositeOperation='source-over';x.globalAlpha=.9;x.fillStyle=Pl.c[1];x.font='800 12px Orbitron,sans-serif';x.textAlign='center';x.fillText(Pl.n,px,base+16)}
let pilSel=0;const pil3d=i=>{pilGeo(i);return`<div class="p3w${HOL.pg[i]?' has3d':''}" data-p3="${i}">${i<4?`<img class="pflat" src="pil${i}.webp" alt="">`:''}</div>`};
function renderPilots(){const cr=store.cr||0,p=PILOTS[pilSel],r0=PORDER.indexOf(pilSel),own=pilOwned(pilSel),n=bdgN(pilSel),eq=pilSel===curPil(),M=MODELS[r0],T=TRACKS.find(t=>t.host===r0),ob=pbdg(pilSel),bs=BADGES.filter(x=>ob[x.id]);
  const sc=$('pilots');sc.style.setProperty('--pc',p.c[0]);$('plStage').classList.toggle('lock',!own);$('plRk').textContent=`#${r0+1} / ${PILOTS.length}`;
  $('plName').textContent=(own?'':'🔒 ')+p.n;$('plCard').innerHTML=`<div class="sp">${own?esc(p.s):'??? · identité cryptée'}</div><div class="fx">${p.fx.t}</div><div class="rw"><span>Vaisseau <b>${M?esc(M.n):'—'}</b></span>${T?`<span>Circuit fétiche <b>${esc(T.name||T.n||'')}</b> ★</span>`:''}</div><div class="bd">◆ ${n}/${BADGES.length} badges · NIV ${n}${bs.length?' ':''}${bs.slice(0,8).map(x=>bdgSVG(x,false,22)).join('')}${bs.length>8?' +'+(bs.length-8):''}</div><div class="st" style="color:${eq?'#9ff0c4':own?'#cfe':'#ffd21a'}">${eq?'ÉQUIPÉ':own?'POSSÉDÉ':crFmt(p.p)}</div>`;
  $('plDots').innerHTML=PORDER.map(i=>`<button class="${i===pilSel?'sel':''}${pilOwned(i)?'':' lock'}${i===curPil()?' eq':''}" data-i="${i}" style="--pc:${PILOTS[i].c[0]}" aria-label="${PILOTS[i].n}"></button>`).join('');
  pilGeo(pilSel);const nx=PORDER[(r0+1)%PORDER.length],pv=PORDER[(r0+PORDER.length-1)%PORDER.length];setTimeout(()=>{try{pilGeo(nx);pilGeo(pv)}catch(e){}},300);
  const b=$('plBuy');
  if(eq){b.textContent='ÉQUIPÉ';b.disabled=true;b.className='ghost'}else if(own){b.textContent='CHOISIR '+p.n;b.disabled=false;b.className='cta'}else{b.textContent=cr>=p.p?'DÉBLOQUER · '+crFmt(p.p):'IL MANQUE '+crFmt(p.p-cr);b.disabled=cr<p.p;b.className='cta gold'}}
const pilStep=d=>{const r0=PORDER.indexOf(pilSel);pilSel=PORDER[(r0+d+PORDER.length)%PORDER.length];sfx('ui');renderPilots();try{bdgBars()}catch(e){}};
$('plPrev').onclick=()=>pilStep(-1);$('plNext').onclick=()=>pilStep(1);
$('plDots').onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx('ui');pilSel=+b.dataset.i;renderPilots();try{bdgBars()}catch(e){}};
{let sx=null;const st=$('plStage');st.addEventListener('pointerdown',e=>{sx=e.clientX});st.addEventListener('pointerup',e=>{if(sx!=null&&Math.abs(e.clientX-sx)>40)pilStep(e.clientX<sx?1:-1);sx=null});st.addEventListener('pointercancel',()=>{sx=null})}
$('goPil').onclick=()=>{sfx('ui');pilSel=curPil();ui('pilots');state='pilots';renderPilots();refreshCr();try{bdgBars()}catch(e){}};
$('plBuy').onclick=()=>{const p=PILOTS[pilSel];if(!pilOwned(pilSel)){if((store.cr||0)<p.p)return;store.cr-=p.p;store.pils=[...new Set([...(store.pils||[]),pilSel])];sfx('pick');msg(p.n+' REJOINT TON ÉQUIPE',1600,false,true)}else sfx('shield');store.pil=pilSel;save();refreshCr();renderPilots();menuHolo();try{bdgBars()}catch(e){}};
let MSH=null;const _md=new V3(),_mq=new THREE.Quaternion(),_me=new THREE.Euler();
function updMenuShip(dt){const on=state==='main'&&!!SHIPGEO[opt.model];if(!on){if(MSH)MSH.g.visible=false;return}const m=opt.model,acc=ACC[opt.color]&&ACC[opt.color]!=='rainbow'&&ACC[opt.color]!=='pulsar'?ACC[opt.color]:MODELS[m].glow,key=m+acc;
  if(!MSH||MSH.key!==key){const hc=/^#f{6}$/i.test(acc)?'#5fe8ff':acc;if(MSH){scene.remove(MSH.g);MSH.mat.dispose();MSH.wm.dispose();MSH.eg.dispose()}const g=new THREE.Group(),mat=holoMat(hc);mat.uniforms.uA.value=.32;const mesh=new THREE.Mesh(SHIPGEO[m].g,mat);mesh.frustumCulled=false;g.add(mesh);
    const eg=new THREE.EdgesGeometry(SHIPGEO[m].g,40),wm=new THREE.LineBasicMaterial({color:hdr(hc,1.05),transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}),ln=new THREE.LineSegments(eg,wm);ln.frustumCulled=false;g.add(ln);
    const ring=new THREE.Mesh(new THREE.RingGeometry(2.6,2.75,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:hdr(hc,1.1),transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));ring.position.y=-.45;g.add(ring);
    const ring2=new THREE.Mesh(new THREE.RingGeometry(3.1,3.16,48).rotateX(-Math.PI/2),ring.material);ring2.position.y=-.45;g.add(ring2);
    g.traverse(o=>{if(o.material){o.material.depthTest=false;o.renderOrder=50}});mat.uniforms.uA.value=.2;scene.add(g);MSH={g,mat,wm,eg,key,ring}}
  MSH.g.visible=true;_md.set(.2,-.05,.5).unproject(camera).sub(camera.position).normalize();MSH.g.position.copy(camera.position).addScaledVector(_md,9.5);MSH.g.quaternion.copy(camera.quaternion).multiply(_mq.setFromEuler(_me.set(.42,SHT.value*.4,0,'XYZ')));MSH.ring.scale.setScalar(1+Math.sin(SHT.value*2)*.03)}
const HS={scene:new THREE.Scene(),cam:new THREE.PerspectiveCamera(28,1,.1,100),g:null,key:''};HS.cam.position.set(0,2.6,7.4);HS.cam.lookAt(0,-.1,0);
function drawMenuShip(){if(state!=='main')return;const el=$('mhShip');if(!el||el.offsetParent===null)return;const r=el.getBoundingClientRect(),cr=renderer.domElement.getBoundingClientRect();if(r.width<10)return;const m=opt.model;if(!SHIPGEO[m])return;
  const acc0=ACC[opt.color]&&ACC[opt.color]!=='rainbow'&&ACC[opt.color]!=='pulsar'?ACC[opt.color]:MODELS[m].glow,hc=/^#f{6}$/i.test(acc0)?PILOTS[curPil()].c[0]:acc0,key=m+hc;
  if(HS.key!==key){if(HS.g){HS.scene.remove(HS.g);HS.g.traverse(o=>{if(o.material)o.material.dispose();if(o.geometry&&o.geometry!==SHIPGEO[m].g&&o.geometry.dispose)o.geometry.dispose()})}const g=new THREE.Group(),mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uC:{value:new THREE.Color(hc)},uT:SHT},
      vertexShader:'varying vec3 vN,vV;varying float vY;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vY=position.y+position.z*.15;gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform vec3 uC;uniform float uT;varying vec3 vN,vV;varying float vY;void main(){float fr=pow(1.-abs(dot(normalize(vN),vV)),2.2);float band=smoothstep(.0,.02,abs(fract(vY*1.6-uT*.35)-.5)-.47);float sc=.85+.15*sin(gl_FragCoord.y*1.6);gl_FragColor=vec4(uC*(fr*1.25+.07+band*.35)*sc,1.);}'});
    mat.side=THREE.FrontSide;g.add(new THREE.Mesh(SHIPGEO[m].g,mat));mat.uniforms.uA={value:1};
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(SHIPGEO[m].g,68),new THREE.LineBasicMaterial({color:new THREE.Color(hc).multiplyScalar(1.15),transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false})));
    for(const[r0,r1,o]of[[2.7,2.8,.7],[3.05,3.09,.4]]){const rg=new THREE.Mesh(new THREE.RingGeometry(r0,r1,64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:hc,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));rg.position.y=-.55;g.add(rg)}
    HS.scene.add(g);HS.g=g;HS.key=key}
  HS.g.rotation.y=SHT.value*.4;HS.g.position.y=Math.sin(SHT.value*1.3)*.08;const x=r.left-cr.left,y=cr.bottom-r.bottom;HS.cam.aspect=r.width/r.height;HS.cam.updateProjectionMatrix();
  const ac=renderer.autoClear;renderer.autoClear=false;renderer.setRenderTarget(null);renderer.setScissorTest(true);renderer.setScissor(x,y,r.width,r.height);renderer.setViewport(x,y,r.width,r.height);renderer.clearDepth();renderer.render(HS.scene,HS.cam);renderer.setScissorTest(false);renderer.setViewport(0,0,cr.width,cr.height);renderer.autoClear=ac}

// ======== overlay hologram renderer (ship + 3D pilots) ========
const HOL={r:null,cv:null,scene:new THREE.Scene(),cam:new THREE.PerspectiveCamera(28,1,.05,100),pg:[],pl:[],ship:null,shipKey:'',on:false};
const holoShader=(col,amp=1)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uC:{value:new THREE.Color(col)},uT:SHT,uK:{value:amp}},
  vertexShader:'varying vec3 vN,vV;varying float vY;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vY=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 uC;uniform float uT,uK;varying vec3 vN,vV;varying float vY;void main(){float fr=pow(1.-abs(dot(normalize(vN),vV)),2.);float band=smoothstep(0.,.03,abs(fract(vY*1.2-uT*.3)-.5)-.46);float sc=.82+.18*sin(gl_FragCoord.y*1.7);vec3 o=uC*(fr*1.0+.06+band*.35)*sc*uK;gl_FragColor=vec4(o,clamp(max(o.r,max(o.g,o.b)),0.,1.));}'});
const HEDGE=new WeakMap();
function holoSolid(g,col,w,crease){const c=new THREE.Color(col),o=new THREE.Group();
  const fill=new THREE.ShaderMaterial({uniforms:{uC:{value:c},uT:SHT,uK:{value:1},uCr:{value:0}},polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,
    vertexShader:'uniform float uT,uCr;varying vec3 vN,vV;varying float vY;varying vec3 vO;float hh(float x){return fract(sin(x*91.7)*4375.5);}void main(){vec3 p=position;float b=floor(p.y*14.+floor(uT*7.)*3.);float g=step(.72,hh(b))*uCr;p.x+=(hh(b+1.)-.5)*.16*g;p.z+=(hh(b+2.)-.5)*.06*g;vO=p;vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vY=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 uC;uniform float uT,uK,uCr;varying vec3 vN,vV;varying float vY;varying vec3 vO;float hh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){vec3 n=normalize(vN);float d=max(dot(n,normalize(vec3(.35,.55,.75))),0.);float d2=max(dot(n,normalize(vec3(-.6,.1,.5))),0.);float fr=pow(1.-abs(dot(n,vV)),2.5);float band=smoothstep(0.,.025,abs(fract(vY*1.1-uT*.28)-.5)-.47);float sc=.9+.1*sin(gl_FragCoord.y*1.3);float dq=floor(d*3.+.5)/3.;vec3 col=uC*(.07+dq*.36+d2*.1+fr*1.05+band*.22)*sc*uK;if(uCr>.5){vec2 q=floor(gl_FragCoord.xy/vec2(5.,3.));float nz=hh(q+floor(uT*12.));float row=step(.5,fract(gl_FragCoord.y*.25));vec3 cy=vec3(.05,.9,1.),mg=vec3(1.,.17,.84);float ds=step(.985,hh(vec2(q.y,floor(uT*3.))));col=mix(cy,mg,step(.6,hh(q*.37)))*(.012+nz*.05*row+fr*.11+band*.08+ds*.25);}gl_FragColor=vec4(col,.92);}'});
  const hull=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uC:{value:c.clone().multiplyScalar(1.35)},uW:{value:w},uK:{value:1}},
    vertexShader:'uniform float uW;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*uW,1.);}',fragmentShader:'uniform vec3 uC;uniform float uK;void main(){gl_FragColor=vec4(uC*uK,1.);}'});
  const m1=new THREE.Mesh(g,hull),m2=new THREE.Mesh(g,fill);m1.renderOrder=1;m2.renderOrder=2;o.add(m1,m2);
  const lm=new THREE.LineBasicMaterial({color:c.clone().multiplyScalar(1.15),transparent:true,opacity:.9});const eg0=g.userData.lo||g;let EC=HEDGE.get(eg0);if(!EC)HEDGE.set(eg0,EC={});const eg=EC[crease]||(EC[crease]=new THREE.EdgesGeometry(eg0,crease));const ln=new THREE.LineSegments(eg,lm);ln.renderOrder=3;o.add(ln);
  o.userData={fill,hull,lm};return o}
function holInit(){if(HOL.r)return true;try{const cv=document.createElement('canvas');cv.id='holoCv';document.body.appendChild(cv);const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.setSize(innerWidth,innerHeight,false);r.setClearColor(0,0);HOL.r=r;HOL.cv=cv;addEventListener('resize',()=>r.setSize(innerWidth,innerHeight,false));return true}catch(e){HOL.r=false;return false}}
function b64u(x){const b=atob(x),n=b.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=b.charCodeAt(i);return u}
function pilGeo(k){if(HOL.pg[k]!==undefined)return HOL.pg[k];HOL.pg[k]=null;fetch(`pilots/p${k}.json?v=l35`).then(r=>r.json()).then(j=>{const q=new Int16Array(b64u(j.pos).buffer),n=j.n,p=new Float32Array(n*3);for(let i=0;i<n;i++)for(let a=0;a<3;a++)p[i*3+a]=(q[i*3+a]+32768)/65535*(j.mx[a]-j.mn[a])+j.mn[a];
  const ib=b64u(j.idx).buffer,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(j.i32?new Uint32Array(ib):new Uint16Array(ib),1));g.computeVertexNormals();g.translate(0,.95,0);
  if(j.lpos){const lq=new Int16Array(b64u(j.lpos).buffer),lp=new Float32Array(j.ln*3);for(let i=0;i<j.ln;i++)for(let a=0;a<3;a++)lp[i*3+a]=(lq[i*3+a]+32768)/65535*(j.mx[a]-j.mn[a])+j.mn[a];const lb=b64u(j.lidx).buffer,lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(lp,3));lg.setIndex(new THREE.BufferAttribute(j.l32?new Uint32Array(lb):new Uint16Array(lb),1));lg.translate(0,.95,0);g.userData.lo=lg}
  HOL.pg[k]=g;document.querySelectorAll(`[data-p3="${k}"]`).forEach(e=>e.classList.add('has3d'))}).catch(()=>{});return null}
async function preHolo(){try{const fst=[...new Set([...PORDER.slice(0,8),curPil()])];fst.forEach(k=>pilGeo(k));setTimeout(()=>PORDER.forEach(k=>pilGeo(k)),6000);const t0=performance.now();while(fst.some(k=>!HOL.pg[k])&&performance.now()-t0<8000)await new Promise(r=>setTimeout(r,50));
  if(!holInit())return;if(!HOL.on)HOL.cv.style.display='none';for(let k=0;k<PILOTS.length;k++){if(!HOL.pg[k])continue;pilObj(k);ldB=.86+.04*k/PILOTS.length;showLd();await new Promise(r=>setTimeout(r,0))}shipObj();HOL.r.compile(HOL.scene,HOL.cam)}catch(e){console.warn('preHolo',e)}}
function pilObj(k){if(HOL.pl[k])return HOL.pl[k];const g=pilGeo(k);if(!g)return null;const c=PILOTS[k].c[0],o=new THREE.Group(),hs=holoSolid(g,c,.0085,62);o.add(hs);if(PILOTS[k].id==='chitin')hs.scale.multiplyScalar(.72);/* Shivin is a small insect */const mat=hs.userData.fill,lm=hs.userData.lm,hull=hs.userData.hull;
  for(const[r0,r1,op]of[[.36,.39,.9],[.46,.47,.5],[.56,.565,.3]]){const rg=new THREE.Mesh(new THREE.RingGeometry(r0,r1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));rg.position.y=.005;o.add(rg)}
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.3,.38,2.1,32,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uC:{value:new THREE.Color(c)}},vertexShader:'varying float vY;void main(){vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 uC;varying float vY;void main(){vec3 o=uC*.1*(1.-smoothstep(-1.05,1.05,vY));gl_FragColor=vec4(o,max(o.r,max(o.g,o.b)));}'}));beam.position.y=1.05;o.add(beam);
  o.userData={mat,lm,hull};HOL.scene.add(o);return HOL.pl[k]=o}
let CHG=null;function customHoloGeo(){if(!custom)return null;const k=[custom.src.uuid,custom.rot,custom.flip,custom.sc,custom.dy].join('|');if(CHG&&CHG.k===k)return CHG.g;
  const w=customModel();w.updateMatrixWorld(true);const parts=[];w.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position){let gg=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();const ng=new THREE.BufferGeometry();ng.setAttribute('position',gg.attributes.position.clone());ng.applyMatrix4(o.matrixWorld);parts.push(ng);gg.dispose()}});
  if(!parts.length)return null;let g=mergeGeometries(parts,false);parts.forEach(x=>x.dispose());if(!g)return null;
  const n0=g.attributes.position.count;if(n0>600000){const st=Math.ceil(n0/3/200000),a=g.attributes.position.array,o=[];for(let t=0;t<n0/3;t+=st)for(let j=0;j<9;j++)o.push(a[t*9+j]);g.dispose();g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o,3))}
  g=mergeVertices(g,1e-4);g.computeVertexNormals();g.computeBoundingBox();let b=g.boundingBox;const dx=b.max.x-b.min.x,dy=b.max.y-b.min.y,dz=b.max.z-b.min.z,sc=Math.min(4.6/Math.max(dx,dz,.001),1.5/Math.max(dy,.001),4.4/Math.max(Math.hypot(dx,dy,dz),.001));g.scale(sc,sc,sc);g.computeBoundingBox();b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y-.35,-(b.min.z+b.max.z)/2);g.computeBoundingSphere();
  if(CHG)CHG.g.dispose();CHG={k,g};return g}
function shipObj(){const m=opt.model,isC=m===CI&&!!custom,SGg=isC?customHoloGeo():SHIPGEO[m]&&SHIPGEO[m].g;if(!SGg)return null;const hc=m<16?PILOTS[PORDER[m]].c[0]:MODELS[m<BASEN?m:0].glow,key=m+hc+(isC?CHG.k:'');
  if(HOL.shipKey!==key){if(HOL.ship)HOL.scene.remove(HOL.ship);const g=new THREE.Group();g.add(holoSolid(SGg,hc,.03,78));
    for(const[r0,r1,o]of[[2.7,2.8,.7],[3.05,3.09,.4]]){const rg=new THREE.Mesh(new THREE.RingGeometry(r0,r1,64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:hc,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));rg.position.y=-.55;g.add(rg)}
    HOL.scene.add(g);HOL.ship=g;HOL.shipKey=key}return HOL.ship}
function holOcc(el,r){const box=el.closest('.mhud,.plc')||el.parentElement||el;for(const[fx,fy]of[[.5,.5],[.15,.15],[.85,.15],[.15,.85],[.85,.85],[.5,.2],[.5,.8]]){const x=r.left+r.width*fx,y=r.top+r.height*fy;if(x<0||y<0||x>innerWidth||y>innerHeight)continue;const h=document.elementFromPoint(x,y);if(h&&!box.contains(h)&&h.closest('.armode,#bye,#busy,.modal,.ovl'))return true}return false}
function holPass(el,obj,setCam){const r=el.getBoundingClientRect();if(r.width<8||r.height<8||r.bottom<0||r.top>innerHeight)return;if(holOcc(el,r))return;let L=r.left,Rr=r.right;const gp=el.closest('.plg');if(gp){const q=gp.getBoundingClientRect();L=Math.max(L,q.left);Rr=Math.min(Rr,q.right);if(Rr-L<4)return}for(const c of HOL.scene.children)c.visible=c===obj;setCam(r.width/r.height);const y=innerHeight-r.bottom;HOL.r.setViewport(r.left,y,r.width,r.height);HOL.r.setScissor(L,y,Rr-L,r.height);HOL.r.render(HOL.scene,HOL.cam)}
function drawHolo(){const want=state==='main'||state==='pilots';if(!want){if(HOL.on&&HOL.r){HOL.r.setScissorTest(false);HOL.r.clear();HOL.cv.style.display='none';HOL.on=false}return}if(!holInit())return;if(!HOL.on){HOL.cv.style.display='block';HOL.on=true}
  const R=HOL.r,t=SHT.value;R.setScissorTest(false);R.clear();R.setScissorTest(true);const pc=a=>{HOL.cam.fov=24;HOL.cam.aspect=a;HOL.cam.position.set(0,1.15,5.6);HOL.cam.lookAt(0,.95,0);HOL.cam.updateProjectionMatrix()};
  if(state==='main'){const sh=shipObj(),el=$('mhShip');if(sh&&el&&el.offsetParent){sh.rotation.y=t*.4;sh.position.y=Math.sin(t*1.3)*.08;holPass(el,sh,a=>{HOL.cam.fov=28;HOL.cam.aspect=a;HOL.cam.position.set(0,3.2,9.8);HOL.cam.lookAt(0,-.15,0);HOL.cam.updateProjectionMatrix()})}
    const k=curPil(),po=pilObj(k),pe=$('mhPil');if(po&&pe&&pe.offsetParent){po.rotation.y=t*.6;po.userData.mat.uniforms.uK.value=1;po.userData.hull.uniforms.uK.value=1;po.userData.lm.opacity=.9;holPass(pe,po,pc)}}
  else{const e=$('plBig'),i=pilSel,po=e&&pilObj(i);if(po){po.rotation.y=t*.45;const lk=!pilOwned(i);po.userData.mat.uniforms.uK.value=1;po.userData.mat.uniforms.uCr.value=lk?1:0;po.userData.hull.uniforms.uK.value=lk?.05:1;po.userData.lm.opacity=lk?.03:.9;holPass(e,po,a=>{HOL.cam.fov=24;HOL.cam.aspect=a;HOL.cam.position.set(0,1.1,5.2);HOL.cam.lookAt(0,.92,0);HOL.cam.updateProjectionMatrix()})}}R.setScissorTest(false)}
function quitGame(){$('quitBox').hidden=true;try{AC&&AC.suspend()}catch(e){}try{window.close()}catch(e){}setTimeout(()=>{$('bye').hidden=false},250)}
$('goQuit').onclick=()=>{sfx('ui');$('quitBox').hidden=false};$('quitNo').onclick=()=>{sfx('ui');$('quitBox').hidden=true};$('quitYes').onclick=quitGame;$('bye').onclick=()=>{$('bye').hidden=true;try{AC&&AC.resume()}catch(e){}};
function menuHolo(){const P=PILOTS[curPil()];$('mPil').textContent=P.n;$('mhPil').innerHTML=pil3d(curPil());$('mhPilN').textContent=P.n;$('mhPilN').style.color=P.c[0];$('mhShipN').textContent=MODELS[opt.model].n.toUpperCase();$('mHud').style.setProperty('--pc',P.c[0]);try{hangarExtra()}catch(e){}}


// ================= BADGES & RÉCOMPENSES =================
const BADGES=[
 {id:'first',r:100,n:'Premier départ',d:'Termine ta première course',c:['#00e5ff','#7ff3ff'],g:'M18 34V14h13l-2.5 4 2.5 4H18'},
 {id:'win1',r:200,n:'Première victoire',d:'Gagne une course',c:['#ffd21a','#ff9b2b'],g:'M17 14h14v5a7 7 0 0 1-14 0zM24 26v5M19 33h10M17 16h-3a3 3 0 0 0 3 5M31 16h3a3 3 0 0 1-3 5'},
 {id:'streak2',r:300,n:'Doublé',d:'Gagne 2 courses à la suite',c:['#3dffb0','#00e5ff'],g:'M16 27l8-7 8 7M16 33l8-7 8 7'},
 {id:'streak5',r:800,n:'Intouchable',d:'Gagne 5 courses à la suite',c:['#ff2bd6','#ffd21a'],g:'M24 13l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L24 29.5l-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z'},
 {id:'record',r:250,n:'Chrono record',d:'Bats ton record sur un circuit',c:['#7ff3ff','#b04bff'],g:'M15 26a9 9 0 1 0 18 0a9 9 0 1 0-18 0M24 21v5l3 2M21 14h6'},
 {id:'clean',r:400,n:'Sans une égratignure',d:'Gagne sans être touché',c:['#00e5ff','#3dffb0'],g:'M24 13l9 3.5v6c0 5.5-3.8 9.5-9 11-5.2-1.5-9-5.5-9-11v-6zM20 24l3 3 6-6'},
 {id:'nightmare',r:900,n:'Cauchemar vaincu',d:'Gagne une course en Cauchemar',c:['#ff2040','#ff2bd6'],g:'M16 24a8 8 0 0 1 16 0v4l-2 2v3H18v-3l-2-2zM19 24h3M26 24h3M22 30v3M26 30v3'},
 {id:'alltracks',r:1200,n:'Maître des circuits',d:'Termine 1er sur les 10 circuits',c:['#ffd21a','#00e5ff'],g:'M14 24a10 10 0 1 0 20 0a10 10 0 1 0-20 0M14 24h20M24 14c4 3 4 17 0 20c-4-3-4-17 0-20'},
 {id:'vec60',r:300,n:'Chasseur de vectors',d:'Ramasse 60 vectors en une course',c:['#7ff3ff','#ffffff'],g:'M24 15l7.8 4.5v9L24 33l-7.8-4.5v-9zM24 20v8M20.5 22l7 4M27.5 22l-7 4'},
 {id:'alpha',r:350,n:'Frappe Alpha',d:'Touche le leader avec le Missile Alpha',c:['#ffb020','#ff2040'],g:'M24 13c2.5 2.5 3.5 5.5 3.5 9v8h-7v-8c0-3.5 1-6.5 3.5-9zM20.5 26l-3 4v3h3M27.5 26l3 4v3h-3'},
 {id:'tunnel1k',r:250,n:'Plongeur',d:'Parcours 1 000 m dans le tunnel',c:['#b04bff','#00e5ff'],g:'M15 24a9 9 0 1 0 18 0a9 9 0 1 0-18 0M19.5 24a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0'},
 {id:'tunnel5k',r:700,n:'Abysse',d:'Parcours 5 000 m dans le tunnel',c:['#ff2bd6','#b04bff'],g:'M14 24a10 10 0 1 0 20 0a10 10 0 1 0-20 0M18 24a6 6 0 1 0 12 0a6 6 0 1 0-12 0M22 24a2 2 0 1 0 4 0a2 2 0 1 0-4 0'},
 {id:'arena',r:300,n:'Gladiateur',d:'Gagne un combat d’arène',c:['#ff2040','#ffd21a'],g:'M16 16l16 16M32 16L16 32M14 29l5 5M29 34l5-5'},
 {id:'prison',r:300,n:'Geôlier',d:'Gagne en Chasseurs & Prisonniers',c:['#2b8cff','#ff2b3c'],g:'M17 23h14v10H17zM20 23v-3a4 4 0 0 1 8 0v3M24 27v2'},
 {id:'daily7',r:500,n:'Fidèle',d:'Connecte-toi 7 jours de suite',c:['#3dffb0','#ffd21a'],g:'M16 17h16v16H16zM16 21h16M20 14v5M28 14v5M21 27l2 2 4-4'},
 {id:'collector',r:600,n:'Collectionneur',d:'Possède 40 objets de la boutique',c:['#ff9bf5','#9bf0ff'],g:'M17 20l7-6 7 6-7 13zM17 20h14M21 20l3 13M27 20l-3 13'}];
function bdgSVG(b,lk,sz=48){const u='bg'+b.id+(lk?'l':'')+Math.random().toString(36).slice(2,6);return`<svg class="bdg${lk?' lk':''}" viewBox="0 0 48 48" width="${sz}" height="${sz}"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b.c[0]}"/><stop offset="1" stop-color="${b.c[1]}"/></linearGradient></defs><path d="M24 2.5l19 11v21l-19 11-19-11v-21z" fill="${lk?'rgba(20,24,40,.6)':'rgba(4,10,24,.75)'}" stroke="url(#${u})" stroke-width="2"/><path d="M24 7l15 8.6v16.8L24 41 9 32.4V15.6z" fill="none" stroke="url(#${u})" stroke-width=".8" opacity=".55" stroke-dasharray="2 2"/><path d="${b.g}" fill="none" stroke="url(#${u})" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
const BQ=[];let bqOn=false;
function pbdg(k){store.pb=store.pb||{};if(store.badges&&!store.pbMig){store.pb[store.pil|0]={...store.badges};store.pbMig=1;save()}return store.pb[k]||(store.pb[k]={})}
const BDB={spd:.0025,acc:.004,turn:.004},bdgN=k=>Object.keys(pbdg(k)).length,bdgBonus=k=>{const n=bdgN(k);return{spd:BDB.spd*n,acc:BDB.acc*n,turn:BDB.turn*n}},bdgBonusTxt=k=>{const n=bdgN(k);return n?`+${(n*BDB.spd*100).toFixed(1).replace('.',',')} % vit · +${(n*BDB.acc*100).toFixed(1).replace('.',',')} % accél · tenue`:'Aucun bonus badge'};
function badge(id){if(!solo())return;const pk=curPil(),o=pbdg(pk);if(o[id])return;const b=BADGES.find(x=>x.id===id);if(!b)return;o[id]=Date.now();store.cr=(store.cr||0)+(b.r||0);save();try{refreshCr()}catch(e){}BQ.push({...b,pk});if(state==='pilots')try{renderPilots()}catch(e){}if(!bqOn)bdgNext();try{bdgBars()}catch(e){}}
function bdgNext(){const b=BQ.shift(),el=$('bdgPop');if(!b||!el){bqOn=false;return}bqOn=true;el.innerHTML=`<div class="bp-in">${bdgSVG(b,false,64)}<div><small>BADGE DÉBLOQUÉ · ${esc(PILOTS[b.pk].n)}</small><b>${esc(b.n)}</b><p>${esc(b.d)}</p><p class="bpr"><span>+${crFmt(b.r||0)}</span> · NIVEAU PILOTE ${bdgN(b.pk)} <i>+0,25 % vit · +0,4 % accél/tenue</i></p></div></div>`;el.hidden=false;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');try{sfx('pick',.9)}catch(e){}setTimeout(()=>{el.classList.remove('on');setTimeout(()=>{el.hidden=true;bdgNext()},450)},3200)}
function bdgList(k=curPil()){const o=pbdg(k);return BADGES.filter(b=>o[b.id]).sort((a,b)=>o[b.id]-o[a.id])}
function bdgBars(){for(const id of['mhB','plBdg']){const e=$(id);if(!e)continue;const k=id==='plBdg'&&state==='pilots'?pilSel:curPil(),got=bdgList(k),txt=`${got.length}/${BADGES.length}`;e.style.setProperty('--pc',PILOTS[k].c[0]);const mini=got.slice(0,5).map(b=>bdgSVG(b,false,22)).join('');e.innerHTML=`${mini||'<span class="bd0">AUCUN BADGE</span>'}<em>${txt}</em>`}}
function bdgGallery(){const k=state==='pilots'?pilSel:curPil(),o=pbdg(k);$('bdgT').innerHTML=`BADGES · <b style="color:${PILOTS[k].c[0]}">${PILOTS[k].n}</b> <small>${bdgN(k)}/${BADGES.length} · ${bdgBonusTxt(k)}</small>`;$('bdgGrid').innerHTML=BADGES.map(b=>`<div class="bgi${o[b.id]?'':' lk'}">${bdgSVG(b,!o[b.id],54)}<b>${esc(b.n)}</b><small>${esc(b.d)}</small><em>+${crFmt(b.r||0)}</em></div>`).join('');$('bdgBox').hidden=false}
function hangarExtra(){const e=$('mhU');if(!e)return;const ks=[['eng','MOT'],['acc','PRO'],['turn','STA'],['arm','BLI']];const nm=Object.values(store.mods||{}).filter(Boolean).length;
  e.innerHTML=ks.map(([k,l])=>{const u=UPG.find(x=>x.k===k),lv=UP[k]||0;return`<span class="up"><i>${l}</i>${Array.from({length:u.max},(_,j)=>`<s class="${j<lv?'on':''}"></s>`).join('')}</span>`}).join('')+`<span class="mm">${nm} module${nm>1?'s':''}</span>`;bdgBars()}
const dayKey=(t=new Date())=>t.getFullYear()+'-'+(t.getMonth()+1)+'-'+t.getDate(),DAYR=[100,150,200,250,300,400,600];
function dailyCheck(){const k=dayKey();if(store.day===k)return;const y=new Date();y.setDate(y.getDate()-1);const st=store.day===dayKey(y)?((store.dstreak||0)%7)+1:1,amt=DAYR[st-1];
  $('dayRow').innerHTML=DAYR.map((v,i)=>`<div class="dc${i<st-1?' done':''}${i===st-1?' now':''}"><small>JOUR ${i+1}</small><b>${v}</b><i>◈</i></div>`).join('');$('dayAmt').textContent='+'+crFmt(amt);$('dayBox').hidden=false;
  $('dayOk').onclick=()=>{store.day=k;store.dstreak=st;store.cr=(store.cr||0)+amt;save();refreshCr();$('dayBox').hidden=true;sfx('pick');msg('+'+crFmt(amt)+' · RÉCOMPENSE DU JOUR',1400,false,true);if(st===7)badge('daily7')}}
function raceBadges(rec,vn){if(!player||ARENA||NET.on)return;if(!player.fin){store.ws=0;save();return}badge('first');const w=player.rank===1;store.ws=w?(store.ws||0)+1:0;if(w)store.wins=(store.wins||0)+1;store.rc=(store.rc||0)+1;
  if(store.rc%10===0){store.freeCr=(store.freeCr||0)+1;setTimeout(()=>msg('CAISSE MYSTÈRE OFFERTE · BOUTIQUE',2200,false,true),1600)}save();
  if(w)badge('win1');if(store.ws>=2)badge('streak2');if(store.ws>=5)badge('streak5');if(rec)badge('record');if(w&&!player.wasHit)badge('clean');if(w&&opt.diff>=3)badge('nightmare');if(vn>=60)badge('vec60');
  const tp=store.tp||{};if(raceTracks.every(t=>tp[t.id]===1))badge('alltracks')}
function showResults(){$('resGain').hidden=true;$('resTro').hidden=true;showResults0();const vn=VEC.n,rec=/RECORD/.test($('resSub').textContent);if(ARENA)awardArena();else awardRace(rec);try{endTrophy()}catch(e){console.warn(e)}try{if(ARENA){if(PRIS){if(PRIS.win===player.team&&!PRIS.ctf)badge('prison')}else if(player.rank===1)badge('arena')}else raceBadges(rec,vn)}catch(e){console.warn(e)}}
function showResults0(){$('results').classList.toggle('win',!!player&&player.rank===1);state='done';ui('results');ranks();const arr=cars.slice().sort((a,b)=>a.rank-b.rank),win=arr[0];
  $('resT').textContent=player.rank===1?'VICTOIRE':`${player.rank}E PLACE`;
  if(RNG){const w=player.rank===1;$('results').classList.toggle('win',w);$('resT').textContent=w?'VICTOIRE':`${player.rank}E PLACE`;$('resSub').textContent=`Course aux anneaux · ${player.rings||0} anneau${(player.rings||0)>1?'x':''} sur ${RWIN} · ${player.kills||0} destruction${(player.kills||0)>1?'s':''}`;$('resBody').innerHTML=arr.map(c=>`<tr class="${c.me?'me':''}"><td>${c.rank}</td><td><span style="background:${c.me?'#00e5ff':c.col[0]}"></span>${esc(c.name.toUpperCase())}</td><td>${c.rings||0} ◯ · ${c.kills||0} ⚔</td></tr>`).join('');return}
  if(PRIS&&PRIS.ctf){const w=PRIS.win;$('results').classList.toggle('win',w===player.team);$('resT').textContent=w==='='?'ÉGALITÉ':w===player.team?'VICTOIRE':'DÉFAITE';$('resSub').textContent=`Bleus ${PRIS.sc.b} – ${PRIS.sc.r} Rouges · ${player.flg||0} drapeau${(player.flg||0)>1?'x':''} ramené${(player.flg||0)>1?'s':''} · ${player.stops||0} interception${(player.stops||0)>1?'s':''}`;$('resBody').innerHTML=arr.map(c=>`<tr class="${c.me?'me':''}"><td>${c.rank}</td><td><span style="background:${c.team==='b'?'#2b8cff':'#ff2b3c'}"></span>${esc(c.name.toUpperCase())}</td><td>${c.flg||0} ⚑ · ${c.stops||0} ✋</td></tr>`).join('');return}
  if(PRIS){const w=PRIS.win;$('results').classList.toggle('win',w===player.team);$('resT').textContent=w==='='?'ÉGALITÉ':w===player.team?'VICTOIRE':'DÉFAITE';$('resSub').textContent=`Bleus ${PRIS.sc.b} – ${PRIS.sc.r} Rouges · `+(w==='='?'égalité':w==='b'?'les bleus gagnent':'les rouges gagnent')+` · ${player.caps||0} capture${(player.caps||0)>1?'s':''} · ${player.frees||0} libéré${(player.frees||0)>1?'s':''}`;$('resBody').innerHTML=arr.map(c=>`<tr class="${c.me?'me':''}"><td>${c.rank}</td><td><span style="background:${c.team==='b'?'#2b8cff':'#ff2b3c'}"></span>${esc(c.name.toUpperCase())}</td><td>${c.caps||0} ⛓ · ${c.frees||0} ✦</td></tr>`).join('');return}
  if(SPH){$('resT').textContent=player.rank===1?'DERNIER SURVIVANT':`${player.rank}E PLACE`;$('resSub').textContent=`${player.kills} élimination${player.kills>1?'s':''} · ${player.deaths?'éliminé':'survivant'}`;$('resBody').innerHTML=arr.map(c=>`<tr class="${c.me?'me':''}"><td>${c.rank}</td><td><span style="background:${c.me?'#00e5ff':c.col[0]}"></span>${esc(c.name.toUpperCase())}</td><td>${c.kills} ⚔ · ${c.deaths?'éliminé':'en vie'}</td></tr>`).join('');return}else if(ARENA){$('resSub').textContent=`${player.kills} destruction${player.kills>1?'s':''} · ${player.deaths} perte${player.deaths>1?'s':''}`;$('resBody').innerHTML=arr.map(c=>`<tr class="${c.me?'me':''}"><td>${c.rank}</td><td><span style="background:${c.me?'#00e5ff':c.col[0]}"></span>${esc(c.name.toUpperCase())}</td><td>${c.kills} ⚔ · ${c.deaths} ✖</td></tr>`).join('');return}
  store.recs=store.recs||{};const RC=store.recs[TR.id]=store.recs[TR.id]||{};const bl=player.laps.length?Math.min(...player.laps):0;let rec='';if(player.fin&&(!RC.best||player.ftime<RC.best)){RC.best=player.ftime;rec=' · NOUVEAU RECORD'}if(bl&&(!RC.lap||bl<RC.lap))RC.lap=bl;save();
  $('resSub').textContent=`${TR&&TR.name?TR.name.toUpperCase()+' · ':''}Meilleur tour ${bl?fmt(bl):'—'}${rec}`;
  $('resBody').innerHTML=arr.map(c=>`<tr class="${c.me?'me':''}"><td>${c.rank}</td><td><span style="background:${c.me?'#00e5ff':c.col[0]}"></span>${esc(c.name.toUpperCase())} · ${MODELS[c.model].n}</td><td>${c.fin?(c===win?fmt(c.ftime):'+'+(c.ftime-win.ftime).toFixed(2)):'—'}</td></tr>`).join('')}
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{sfx('ui');toMain()});
$('goRace').onclick=()=>{sfx('ui');toTracks()};$('goTunnel').onclick=()=>startTunnel();$('gRace').onclick=()=>{if(owned(opt.model))return startRace();if(opt.model===20&&!store.rkc&&!DEV()){openRk();return}const pr=PRICE[opt.model]||0;{const L=legReq(opt.model);if(!L.ok){sfx('wall');msg(L.t,2200,true);return}}if((store.cr||0)<pr){sfx('wall');return}store.cr-=pr;store.own=[...new Set([...(store.own||[0]),opt.model])];store.model=opt.model;save();refreshCr();sfx('pick');makeCars();resetCars();setCarsVisible(true);renderGarage();flashA=.8;shake=.25;msg(MODELS[opt.model].n.toUpperCase()+' DÉCRYPTÉ',1600,false,true)};
const LMC=new Map();function liteMats(root){if(!LITE||!root)return;const base=THREE.Material.prototype.onBeforeCompile;root.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;const m=o.material;if(!m.isMeshStandardMaterial||m.onBeforeCompile!==base)return;let l=LMC.get(m);if(!l){l=new THREE.MeshLambertMaterial({color:m.color,map:m.map,emissive:m.emissive,emissiveMap:m.emissiveMap,emissiveIntensity:m.emissiveIntensity,transparent:m.transparent,opacity:m.opacity,side:m.side,depthWrite:m.depthWrite,depthTest:m.depthTest,blending:m.blending,alphaTest:m.alphaTest,vertexColors:m.vertexColors,fog:m.fog,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});LMC.set(m,l)}o.material=l})}
async function ensureWorld(def){try{if(shipLoader){const L=[opt.model<BASEN?opt.model:0,...aiPick(def).filter(m=>m!==opt.model).slice(0,opt.rivals)];await Promise.all(L.map(m=>shipLoader(m)))}}catch(e){}if(loadedId===def.id)return;$('busy').hidden=false;await tick();await tick();await loadWorld(def);try{liteMats(WG)}catch(e){}makeCars();resetCars();setCarsVisible(false);prewarm();$('busy').hidden=true}
const raceTracks=TRACKS.filter(t=>!t.arena);
function trackSvg(t){const c=new THREE.CatmullRomCurve3(expandCP(t.cp).map(p=>new V3(...p)),true,'centripetal').getSpacedPoints(90);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of c){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}
  const k=Math.min(130/(x1-x0),56/(z1-z0)),d=c.map((p,i)=>(i?'L':'M')+(70+(p.x-(x0+x1)/2)*k).toFixed(1)+' '+(32+(p.z-(z0+z1)/2)*k).toFixed(1)).join('')+'Z';return`<svg viewBox="0 0 140 64"><path d="${d}" fill="none" stroke="${THEMES[t.theme].c1}" stroke-width="3" stroke-linejoin="round"/></svg>`}
if(!store.t16){store.t16=1;store.unl=store.unl||{};const had=Object.keys(store.recs||{}).length||Object.keys(store.tp||{}).length;if(had){store.unl.city=true;for(const id of Object.keys(store.tp||{}))store.unl[id]=true}}
const tUnl=i=>{if(i<=0||DEV())return true;const pv=raceTracks[i-1].id;return(store.tp||{})[pv]===1||!!(store.unl||{})[raceTracks[i].id]};
if(!store.progMig){store.progMig=1;store.unl=store.unl||{};raceTracks.slice(0,4).forEach((t,i)=>{if(i&&store.recs&&store.recs[raceTracks[i-1].id]&&store.recs[raceTracks[i-1].id].best)store.unl[t.id]=true});save()}
function renderTracks(){const tp=store.tp||{};$('tCards').innerHTML=raceTracks.map((t,i)=>{const u=tUnl(i),p=tp[t.id],lp=t.laps?Math.min(opt.laps,t.laps):opt.laps;return`<button class="tc${u?'':' lock'}" data-i="${i}"><i class="tn">${String(i+1).padStart(2,'0')}</i>${trackSvg(t)}<b>${t.name}</b><small>${t.host!=null?'<i style="color:'+PILOTS[PORDER[t.host]].c[0]+';font-style:normal">'+PILOTS[PORDER[t.host]].n+'</i> · ':''}${t.sub} · ${lp} tour${lp>1?'s':''}</small><div class="tm">${u?(p&&p<=3?`<canvas data-k="${p}"></canvas><em class="m${p}">${p===1?'1er':p+'e'}</em>`:p?`<em>Meilleur : ${p}e</em>`:'<em>Pas encore couru</em>'):`<em class="lk">🔒 Finis 1er sur ${esc(raceTracks[i-1].name)}</em>`}</div></button>`}).join('');
  $('tCards').querySelectorAll('canvas').forEach(c=>troShow(c,+c.dataset.k,false));markTracks()}
function markTracks(){$('tCards').querySelectorAll('.tc').forEach(b=>b.classList.toggle('sel',raceTracks[+b.dataset.i].id===(store.trk||'city')))}
setTimeout(renderTracks,0);
async function toTracks(){state='tracks';ui('tracks');if(!tUnl(raceTracks.findIndex(t=>t.id===store.trk)))store.trk='city';renderTracks();const sel=$('tCards').querySelector('.tc.sel');if(sel)sel.scrollIntoView({inline:'center',block:'nearest'});const def=raceTracks.find(t=>t.id===store.trk)||raceTracks[0];await ensureWorld(def)}
$('tCards').onclick=async e=>{const b=e.target.closest('.tc');if(!b)return;const t=raceTracks[+b.dataset.i];if(!tUnl(+b.dataset.i)){sfx('wall');msg('FINIS 1ER SUR '+raceTracks[+b.dataset.i-1].name+' POUR DÉBLOQUER',1600,true);return}store.trk=t.id;save();markTracks();sfx('ui');await ensureWorld(t)};
$('tGo').onclick=async()=>{const def=raceTracks.find(t=>t.id===store.trk)||raceTracks[0];await ensureWorld(def);startRace()};
$('goArena').onclick=()=>{sfx('ui');$('arMode').hidden=false};
for(const[id,p]of[['amSurv',false],['amPris','pris'],['amCtf','ctf'],['amRing','ring']])$(id).onclick=async()=>{sfx('ui');$('arMode').hidden=true;RNG=p==='ring'?{win:null}:false;PRIS=p==='pris'||p==='ctf'?{win:null,ctf:p==='ctf'}:false;await ensureWorld(TRACKS.find(t=>t.arena));startRace()};$('amX').onclick=()=>{$('arMode').hidden=true};
$('goOnline').onclick=()=>{sfx('ui');fixModel();state='online';ui('online');$('nick').value=store.nick||'';if(NET.on)renderLobby();else{$('onA').hidden=false;$('onB').hidden=true;$('onGo').hidden=true;netMsg('')}};
$('onCreate').onclick=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<4;i++)c+=A[Math.random()*A.length|0];netJoin(c,true)};
$('onJoin').onclick=()=>netJoin($('code').value,false);
$('onLeave').onclick=()=>{netLeave();netMsg('')};$('onBack').onclick=()=>{if(NET.on)netLeave();toMain()};
$('onTrk').innerHTML=TRACKS.map(t=>`<button data-v="${t.id}">${t.arena?'ARÈNE':t.name.split(' ').pop()}</button>`).join('');
$('onTrk').onclick=e=>{const b=e.target.closest('button');if(!b)return;NET.sel.trk=b.dataset.v;renderLobby();netSend(true)};
$('onBots').onclick=e=>{const b=e.target.closest('button');if(!b)return;NET.sel.bots=+b.dataset.v;renderLobby();netSend(true)};
$('onGo').onclick=()=>netLaunch();$('onInv').onclick=async()=>{const u=inviteUrl(),txt=`Rejoins-moi sur Neon Striker ! Code ${NET.code}`;try{if(navigator.share){await navigator.share({title:'Neon Striker',text:txt,url:u});return}}catch(e){if(e&&e.name==='AbortError')return}try{await navigator.clipboard.writeText(txt+' '+u);netToast('Lien copié : colle-le dans un message à ton ami')}catch(e){netToast(u)}};$('goGarage').onclick=()=>{sfx('ui');toGarage()};$('goOpt').onclick=()=>{sfx('ui');toOptions()};
const reGarage=()=>{if(owned(opt.model))store.model=opt.model;store.color=opt.color;save();if(opt.model<BASEN&&!SHIPGEO[opt.model]&&shipLoader)needShip(opt.model);else{makeCars(true);resetCars();setCarsVisible(true)}renderGarage();sfx('ui');clearTimeout(reGarage.t);reGarage.t=setTimeout(()=>{if(state==='garage'&&shipLoader)for(const m of[shipStep(1),shipStep(-1)])if(m<BASEN&&!SHIPP[m])shipLoader(m)},450)};
$('gPrev').onclick=()=>{opt.model=shipStep(-1);reGarage()};$('gNext').onclick=()=>{opt.model=shipStep(1);reGarage()};
$('colors').onclick=e=>{const b=e.target.closest('.sw');if(!b)return;opt.color=+b.dataset.i;reGarage()};
const OPTS=[
 ['JEU',[['nick','Nom de pilote','txt'],['reset','Recommencer à zéro','reset'],['diff','Difficulté des bots','seg',[[0,'FACILE'],[1,'NORMAL'],[2,'DIFFICILE'],[3,'CAUCHEMAR']],()=>DIFF[opt.diff].h],['laps','Nombre de tours','seg',[[1,'1'],[2,'2'],[3,'3'],[5,'5']]],['rivals','Adversaires (solo)','seg',[[1,'1'],[3,'3'],[5,'5']]],
   ['battle','Durée du combat en arène','seg',[[2,'2 MIN'],[3,'3 MIN'],[5,'5 MIN']]],['aspd','Vitesse dans l’arène','seg',[[0,'LENTE'],[1,'NORMALE'],[2,'RAPIDE']]],['aim','Aide à la visée (arène)','seg',[[1,'ACTIVÉE'],[0,'COUPÉE']],'Tes roquettes s’orientent un peu vers l’adversaire visé.']]],
 ['GRAPHISMES',[['q','Qualité','seg',[[4,'AUTO'],[0,'BAS'],[1,'MOYEN'],[2,'ULTRA'],[3,'4K']],()=>'AUTO règle la résolution selon ton appareil en restant en pleine qualité. BAS = mode léger pour tablettes et vieux téléphones. · '+(LITE?'Mode léger actif':'Qualité complète')+' · '+Math.round(dynPR*100)/100+'x · '+(GPUN||'GPU ?').replace(/^ANGLE \(|\)$/g,'').slice(0,40)],['bloom','Lueur néon','seg',[[0,'AUCUNE'],[1,'DOUCE'],[2,'NORMALE'],[3,'FORTE']]],
   ['shadow','Ombres','seg',[[1,'OUI'],[0,'NON']]],['vig','Assombrir les bords','seg',[[1,'OUI'],[0,'NON']]],['ca','Effet de vitesse en turbo','seg',[[1,'OUI'],[0,'NON']]],['fps30','Limiter à 30 images/s','seg',[[0,'NON'],[1,'OUI']],'Économise la batterie et chauffe moins.'],['showFps','Afficher les images/s','seg',[[0,'NON'],[1,'OUI']]]]],
 ['SON',[['vMaster','Volume général','range'],['vMus','Musique','range'],['vSfx','Bruitages','range'],['vEng','Moteur','range'],['aLite','Son allégé · effet au redémarrage','seg',[[0,'NON'],[1,'OUI']]],['juke','','juke']]],
 ['COMMANDES',[['tilt','Direction','seg',[[0,'BOUTONS'],[1,'INCLINAISON']],'Inclinaison : tiens le téléphone en paysage comme un volant et tourne-le. La position du départ est prise comme centre pendant le compte à rebours. Les flèches restent utilisables.'],['tiltAmp','Inclinaison : réactivité','seg',[[0,'VIVE'],[1,'NORMALE'],[2,'DOUCE']]],['tiltInv','Inclinaison : inverser','seg',[[0,'NON'],[1,'OUI']]],['assist','Aide au pilotage','seg',[[0,'NON'],[1,'NORMALE'],[2,'FORTE']]],['sens','Sensibilité de la direction','range',[50,150]],
   ['btn','Taille des boutons','seg',[[0,'PETITS'],[1,'MOYENS'],[2,'GRANDS']]],['lefty','Disposition','seg',[[0,'NORMALE'],[1,'INVERSÉE']],'Inversée : tir et saut à gauche, direction à droite.'],['vib','Vibrations','seg',[[1,'OUI'],[0,'NON']]]]],
 ['AFFICHAGE',[['cam','Caméra','seg',[[0,'PROCHE'],[1,'NORMALE'],[2,'LOIN']]],['fov','Champ de vision','seg',[[0,'ÉTROIT'],[1,'NORMAL'],[2,'LARGE']]],['shake','Tremblements de l’écran','seg',[[1,'OUI'],[0,'NON']]],
   ['map','Mini-carte','seg',[[0,'AUCUNE'],[1,'NORMALE'],[2,'GRANDE']]],['board','Classement à l’écran','seg',[[1,'OUI'],[0,'NON']]],['intro','Présentation drone au départ','seg',[[1,'OUI'],[0,'NON']],'Vue drone autour des vaisseaux avant le départ (touche l’écran pour passer).'],['mirror','Rétroviseur','seg',[[1,'OUI'],[0,'NON']],'Petite vue arrière en haut de l’écran (pas dans le tunnel).'],['unit','Vitesse en','seg',[[0,'KM/H'],[1,'MPH']]]]],
 ['VAISSEAU',null],['AIDE',null]];
let optTab=0;
function renderOpts(){$('oTabs').innerHTML=OPTS.map((t,i)=>`<button class="${i===optTab?'sel':''}" data-t="${i}">${t[0]}</button>`).join('');const list=OPTS[optTab][1];
  const sv=OPTS[optTab][0]==='VAISSEAU';if(sv!==shipView){shipView=sv;if(sv)showOnlyMe();else setCarsVisible(false)}$('optPanel').classList.toggle('shipmode',sv);$('paneShip').hidden=!sv;$('paneHelp').hidden=OPTS[optTab][0]!=='AIDE';$('oBody').hidden=!list;if(!list)return;
  $('oBody').innerHTML=list.map(([k,label,type,ch,hint])=>{let ctl;if(type==='juke')return`<div class="orow juke">${jbHTML()}</div>`;if(type==='reset')return`<div class="orow"><span>${label}</span><div class="rstw"><button id="oReset">EFFACER MA PROGRESSION</button></div><p class="hint">Repars comme un nouveau joueur : vecteurs, vaisseaux, pilotes, badges et records remis à zéro. Tes réglages et ton nom sont gardés.</p></div>`;if(type==='txt')return`<div class="orow"><span>${label}</span><input id="oNick" class="onick" maxlength="16" autocomplete="off" spellcheck="false" value="${esc(myNick())}"><p class="hint">Affiché au classement mondial et sur tes records.</p></div>`;if(type==='seg')ctl=`<div class="seg" data-k="${k}">${ch.map(([v,l])=>`<button data-v="${v}" class="${opt[k]===v?'sel':''}">${l}</button>`).join('')}</div>`;
    else{const[mn,mx2]=ch||[0,100];ctl=`<div class="rng"><input type="range" data-k="${k}" min="${mn}" max="${mx2}" step="5" value="${opt[k]}" aria-label="${label}"><b>${opt[k]}%</b></div>`}
    const h=typeof hint==='function'?hint():hint;return`<div class="orow"><span>${label}</span>${ctl}${h?`<p class="hint">${h}</p>`:''}</div>`}).join('');
  const rb=$('oReset');if(rb)rb.onclick=e=>{e.stopPropagation();if(!rb.dataset.arm){rb.dataset.arm=1;rb.textContent='TOUCHE ENCORE POUR CONFIRMER';rb.classList.add('sel');sfx('wall');setTimeout(()=>{if(rb.isConnected){delete rb.dataset.arm;rb.textContent='EFFACER MA PROGRESSION';rb.classList.remove('sel')}},3500);return}const keep={cfg:{...(store.cfg||{})},q2:store.q2,diff:store.diff,nick:store.nick,r21:1};try{localStorage.setItem('rrneon',JSON.stringify(keep))}catch(e){}location.reload()}}
function setOpt(k,v){opt[k]=v;store.cfg=store.cfg||{};store.cfg[k]=v;if(k==='q')store.q2=v;if(k==='diff')store.diff=v;save();applyOpt(k)}
function applyOpt(k){const all=!k;
  if(k==='q'){delete store.autoLite;save()}if(all||k==='q'||k==='shadow')applyQuality();if((all||k==='bloom')&&bloomPass){bloomPass.strength=[0,.16,.3,.5][opt.bloom];bloomPass.enabled=opt.bloom>0}if((all||k==='vig')&&gradePass)gradePass.uniforms.vig.value=opt.vig?.55:0;
  if(master)master.gain.value=opt.vMaster/100;if(musBus)musBus.gain.value=opt.vMus/100;if(sfxBus)sfxBus.gain.value=opt.vSfx/90*.5;
  if(k==='diff')for(const c of cars)if(!c.me)c.skill=DIFF[opt.diff].k;
  const hud=$('hud');hud.style.setProperty('--bs',[.82,1,1.2][opt.btn]);hud.classList.toggle('lefty',!!opt.lefty);$('hMap').hidden=$('hMapF').hidden=!opt.map;$('hBoard').hidden=!opt.board;$('fps').hidden=!opt.showFps;$('hUnit').textContent=opt.unit?'MPH':'KM/H';
  if(k==='tilt'&&opt.tilt){for(const E of[window.DeviceMotionEvent,window.DeviceOrientationEvent])if(E&&typeof E.requestPermission==='function')E.requestPermission().catch(()=>{});TILT.ok=false;TILT.src=''}
  {const ti=$('tiltInd');if(ti)ti.hidden=!opt.tilt}
  if(k==='rivals'&&state==='options'){makeCars();resetCars();setCarsVisible(false)}if(k==='map')mapKey=''}
$('oTabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;optTab=+b.dataset.t;renderOpts();sfx('ui')};
$('oBody').addEventListener('click',e=>{const b=e.target.closest('.seg button');if(!b)return;const k=b.parentElement.dataset.k;setOpt(k,+b.dataset.v);renderOpts();sfx('ui')});
$('oBody').addEventListener('input',e=>{const r=e.target.closest('input[type=range]');if(!r)return;setOpt(r.dataset.k,+r.value);r.nextElementSibling.textContent=r.value+'%'});
$('oBody').addEventListener('change',e=>{if(e.target.matches('input[type=range]'))sfx('pick',.8)});
$('resetRec').onclick=()=>{store.recs={};delete store.best;delete store.bestLap;save();$('resetRec').textContent='RECORDS EFFACÉS';refreshMain()};
$('resetCfg').onclick=()=>{store.cfg={};Object.assign(opt,CFG_DEF);store.q2=4;store.diff=1;save();applyOpt();renderOpts();$('resetCfg').textContent='RÉGLAGES RÉINITIALISÉS'};
$('resB').onclick=togglePause;$('pauseB').onclick=togglePause;$('restartB').onclick=()=>{if(TUN.on){paused=false;startTunnel()}else startRace()};$('quitB').onclick=()=>NET.on?toLobby():toMain();$('againB').onclick=async()=>{if(NEXTT&&!TUN.on&&!NET.on){const t=NEXTT;NEXTT=null;store.trk=t.id;save();await ensureWorld(t);return startRace()}TUN.on?startTunnel():NET.on?toLobby():startRace()};$('resMenu').onclick=()=>{if(NET.on)netLeave();toMain()};$('resGar').onclick=()=>{if(NEXTT&&!NET.on){NEXTT=null;return startRace()}if(NET.on)netLeave();toMain();toGarage()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='race'&&!paused&&!NET.on)togglePause();if(AC){if(document.hidden)AC.suspend().catch(()=>{});else if(!paused)AC.resume().catch(()=>{})}});
const gltf=new GLTFLoader();
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('rrneon',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function idbDo(mode,fn){const db=await idb();return new Promise((res,rej)=>{const t=db.transaction('f',mode),q=fn(t.objectStore('f'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})}
let shipView=false;
const glbUI=()=>{$('rotB').hidden=$('delB').hidden=$('flipB').hidden=$('adjB').hidden=!custom;if(custom){$('cdy').value=Math.round((custom.dy||0)*10);$('cdyV').textContent=(custom.dy>0?'+':'')+(custom.dy||0).toFixed(1)+' m';$('csc').value=Math.round((custom.sc||1)*100);$('cscV').textContent=Math.round((custom.sc||1)*100)+'%'}};
function showOnlyMe(){for(const c of cars){c.hid=!c.me;c.v.g.visible=!c.hid;c.v.ug.visible=c.v.g.visible}}
function refreshShip(){if(custom&&shipView&&opt.model!==CI){opt.model=CI;store.model=CI;save()}makeCars();resetCars();if(shipView)showOnlyMe();else setCarsVisible(false)}
function saveCustom(){store.crot=custom.rot;store.cflip=custom.flip;store.cdy=custom.dy;store.csc=custom.sc;save()}
function loadCustom(buf,rot){return new Promise((res,rej)=>gltf.parse(buf,'',g=>{const b=new THREE.Box3().setFromObject(g.scene),sz=b.getSize(new V3());custom={src:g.scene,rot:rot??(sz.x>sz.z?3:0),flip:store.cflip||0,dy:store.cdy||0,sc:store.csc||1};store.crot=custom.rot;save();res()},rej))}
$('glbB').onclick=()=>$('glbIn').click();
$('glbIn').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('glbMsg').textContent='Chargement de '+f.name+'…';
  try{const buf=await f.arrayBuffer();store.cflip=0;store.cdy=0;store.csc=1;await loadCustom(buf,null);addCustomModel();opt.model=CI;store.model=CI;save();try{await idbDo('readwrite',s=>s.put(buf,'ship'))}catch(_){}refreshShip();glbUI();$('glbMsg').textContent=f.name+' est ton vaisseau. Règle-le ci-dessous : il doit pointer vers l’avant, posé juste au-dessus de la piste.'}
  catch(err){$('glbMsg').textContent='Fichier illisible. Exporte depuis Meshy en .glb (pas FBX).'}e.target.value=''};
$('rotB').onclick=()=>{if(!custom)return;custom.rot=(custom.rot+1)%4;saveCustom();refreshShip();sfx('ui')};
$('flipB').onclick=()=>{if(!custom)return;custom.flip=custom.flip?0:1;saveCustom();refreshShip();sfx('ui')};
let adjTO=0;const adj=()=>{clearTimeout(adjTO);adjTO=setTimeout(()=>{saveCustom();refreshShip()},120)};
$('cdy').oninput=e=>{if(!custom)return;custom.dy=+e.target.value/10;$('cdyV').textContent=(custom.dy>0?'+':'')+custom.dy.toFixed(1)+' m';adj()};
$('csc').oninput=e=>{if(!custom)return;custom.sc=+e.target.value/100;$('cscV').textContent=e.target.value+'%';adj()};
$('delB').onclick=async()=>{custom=null;if(opt.model===CI){opt.model=0;store.model=0;save()}try{await idbDo('readwrite',s=>s.delete('ship'))}catch(_){}refreshShip();glbUI();$('glbMsg').textContent='Vaisseau importé retiré.'};

// ================= TUNNEL MODE (endless snake tube) =================
const TUN={on:false,R:9,r:7.3,car:null,ship:null,obs:[],picks:[],rockets:[],nextObs:0,nextPick:0,dist0:0,best:0,mesh:null,mat:null,light:null,fogSave:null,over:0,count:0,killed:0,vmax:0,t:0};
const RINGS=128,SEGS=40,RSTEP=4;
function tcen(s,o){return o.set(70*Math.sin(s*.0035)+30*Math.sin(s*.009+1)+12*Math.sin(s*.017+3),45*Math.sin(s*.0047+2)+20*Math.sin(s*.011)+8*Math.sin(s*.021+1),s)}
const _tA=new V3(),_tB=new V3(),_tUp=new V3(0,1,0);
function tframe(s,f){tcen(s,f.p);tcen(s+1.5,_tA);tcen(s-1.5,_tB);f.t.subVectors(_tA,_tB).normalize();f.r.crossVectors(_tUp,f.t).normalize();f.u.crossVectors(f.t,f.r).normalize();return f}
const TF=mkF(),TF2=mkF();
function tpos(s,a,r,out){tframe(s,TF);return out.copy(TF.p).addScaledVector(TF.r,Math.cos(a)*r).addScaledVector(TF.u,Math.sin(a)*r)}
function tubeMat(){return new THREE.ShaderMaterial({side:THREE.FrontSide,uniforms:{uT:{value:0},uS:{value:0},uFog:{value:new THREE.Color(0x05020e)}},
  vertexShader:'attribute float aS;varying vec2 vUv;varying float vS,vD;void main(){vUv=uv;vS=aS;vec4 mv=modelViewMatrix*vec4(position,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:`uniform float uT,uS;uniform vec3 uFog;varying vec2 vUv;varying float vS,vD;
  vec3 pal(float x){return .5+.5*cos(6.2831*(x+vec3(.0,.33,.67)));}
  void main(){float u=vUv.x*16.,v=vS/8.;vec2 g=abs(fract(vec2(u,v)-.5)-.5)/max(fwidth(vec2(u,v)),1e-4);float l=1.-min(g.x,1.),c=1.-min(g.y,1.);
    float u2=vUv.x*4.;float g2=abs(fract(u2-.5)-.5)/max(fwidth(u2),1e-4);float big=1.-min(g2*.5,1.);
    vec3 hue=mix(vec3(0.,.9,1.),vec3(1.,.17,.84),.5+.5*sin(vS*.0021))*mix(1.,.0,0.);hue=mix(hue,vec3(1.,.55,.1),smoothstep(.6,1.,sin(vS*.0009+1.)));
    float pulse=.55+.45*sin(vS*.05-uT*9.);vec3 col=vec3(.012,.008,.03)+hue*(l*.35+c*.55*pulse+big*1.2);
    float f=1.-exp(-vD*.0065);gl_FragColor=vec4(mix(col,uFog,f),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`})}
function buildTube(){const n=(RINGS)*(SEGS+1),g=new THREE.BufferGeometry(),pos=new Float32Array(n*3),uv=new Float32Array(n*2),as=new Float32Array(n),idx=[];
  for(let k=0;k<RINGS;k++)for(let j=0;j<=SEGS;j++){uv[(k*(SEGS+1)+j)*2]=j/SEGS;if(k<RINGS-1&&j<SEGS){const a=k*(SEGS+1)+j,b=a+SEGS+1;idx.push(a,b,a+1,a+1,b,b+1)}}
  g.setIndex(idx);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('aS',new THREE.BufferAttribute(as,1));
  TUN.mat=tubeMat();TUN.mesh=new THREE.Mesh(g,TUN.mat);TUN.mesh.frustumCulled=false;scene.add(TUN.mesh)}
function updTube(s){const g=TUN.mesh.geometry,pos=g.attributes.position.array,as=g.attributes.aS.array,s0=Math.floor((s-30)/RSTEP)*RSTEP,R=TUN.R;
  for(let k=0;k<RINGS;k++){const sk=s0+k*RSTEP;tframe(sk,TF);for(let j=0;j<=SEGS;j++){const a=j/SEGS*TAU,i=k*(SEGS+1)+j,cx=Math.cos(a)*R,cy=Math.sin(a)*R;
    pos[i*3]=TF.p.x+TF.r.x*cx+TF.u.x*cy;pos[i*3+1]=TF.p.y+TF.r.y*cx+TF.u.y*cy;pos[i*3+2]=TF.p.z+TF.r.z*cx+TF.u.z*cy;as[i]=sk}}
  g.attributes.position.needsUpdate=true;g.attributes.aS.needsUpdate=true;g.computeBoundingSphere()}
const TOH={},tObsM={solid:c=>TOH[c]||(TOH[c]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uC:{value:new THREE.Color(c)},uT:SHT},
  vertexShader:'varying vec3 vP,vN,vV;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 uC;uniform float uT;varying vec3 vP,vN,vV;void main(){float fr=pow(1.-abs(dot(normalize(vN),vV)),1.6);float r=length(vP.xy);float gl=smoothstep(.06,0.,abs(fract(r*1.4-uT*.8)-.5)-.44);float an=atan(vP.y,vP.x);float rad=smoothstep(.04,0.,abs(fract(an*6.)-.5)-.46);float sc=.7+.3*sin(gl_FragCoord.y*1.6+uT*20.);float fl=step(.04,fract(sin(floor(uT*14.)*91.)*437.));vec3 col=uC*(.12+fr*.55+gl*.9+rad*.35)*sc*(.75+.25*fl);gl_FragColor=vec4(col,1.);}'})),
  edge:c=>new THREE.LineBasicMaterial({color:hdr(c,4.5)}),field:c=>new THREE.MeshBasicMaterial({color:hdr(c,.35),transparent:true,opacity:.25,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})};
function wedge(a0,a1,col){const R=TUN.R+.2,ri=TUN.R*.38,sh=new THREE.Shape(),n=Math.max(4,Math.ceil((a1-a0)/.12));for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;i?sh.lineTo(Math.cos(a)*R,Math.sin(a)*R):sh.moveTo(Math.cos(a)*R,Math.sin(a)*R)}for(let i=n;i>=0;i--){const a=a0+(a1-a0)*i/n;sh.lineTo(Math.cos(a)*ri,Math.sin(a)*ri)}
  const geo=new THREE.ExtrudeGeometry(sh,{depth:1.4,bevelEnabled:false}).translate(0,0,-.7),g=new THREE.Group();g.add(new THREE.Mesh(geo,tObsM.solid(col)));g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,20),tObsM.edge(col)));{const g2=geo.clone().scale(1.04,1.04,1.25);g.add(new THREE.LineSegments(new THREE.EdgesGeometry(g2,20),tObsM.edge(0xffffff)))}
  const f=new THREE.Mesh(new THREE.ShapeGeometry(sh),tObsM.field(col));g.add(f);return g}
function spawnObs(s,d){const r=Math.random(),o={s,arcs:[],rot:0,w:0,g:new THREE.Group()};
  const wid=clamp(1.2+d*.35+rnd(0,.5),1.2,4.6),base=Math.random()*TAU;
  if(d>1.5&&r<.22){o.type='ring';const gap=clamp(2.2-d*.18,.9,2.2);o.arcs=[[base+gap/2,base+TAU-gap/2]];o.col=0xff8a1e}
  else if(d>.6&&r<.5){o.type='spin';o.arcs=[[base,base+clamp(wid*.8,1.2,3.4)]];o.w=(Math.random()<.5?-1:1)*clamp(.5+d*.25,.5,1.9);o.col=0xffd02b}
  else if(d>1&&r<.72){o.type='double';const w2=clamp(wid*.55,.9,2.4);o.arcs=[[base,base+w2],[base+Math.PI,base+Math.PI+w2]];o.col=0xff2bd6}
  else{o.type='arc';o.arcs=[[base,base+wid]];o.col=0xff2050}
  for(const[a0,a1]of o.arcs)o.g.add(wedge(a0,a1,o.col));tframe(s,TF);basisM.makeBasis(TF.r,TF.u,TF.t);o.g.quaternion.setFromRotationMatrix(basisM);o.g.position.copy(TF.p);o.q0=o.g.quaternion.clone();scene.add(o.g);TUN.obs.push(o)}
const PK={roquette:0xff2bd6,bouclier:0x00e5ff,vie:0x3cff9a};
const TPG={};function tpGeo(k){if(TPG[k])return TPG[k];let sh=new THREE.Shape();if(k==='tri'){sh.moveTo(0,1.1);sh.lineTo(.95,-.55);sh.lineTo(-.95,-.55);sh.lineTo(0,1.1)}else{sh.moveTo(0,-.9);sh.bezierCurveTo(-1.3,-.1,-1.1,1,-.55,1);sh.bezierCurveTo(-.2,1,0,.7,0,.5);sh.bezierCurveTo(0,.7,.2,1,.55,1);sh.bezierCurveTo(1.1,1,1.3,-.1,0,-.9)}
  const ho=sh.clone?sh:sh;const ex=new THREE.ExtrudeGeometry(sh,{depth:.22,bevelEnabled:false,curveSegments:10}).translate(0,0,-.11);return TPG[k]={ex,ed:new THREE.EdgesGeometry(ex,25)}}
function spawnPick(s){const full=TUN.car.lives>=3+UP.hull,type=!full&&Math.random()<.12?'vie':(Math.random()<.62?'roquette':'bouclier'),a=Math.random()*TAU,m=new THREE.Group(),G=tpGeo(type==='vie'?'heart':'tri'),col=type==='vie'?0x3cff9a:0xff2bd6,col2=type==='vie'?0xff4d9a:0x00e5ff;
  m.add(new THREE.Mesh(G.ex,tObsM.solid(col)));m.add(new THREE.LineSegments(G.ed,new THREE.LineBasicMaterial({color:hdr(col2,4),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})));const in2=new THREE.LineSegments(G.ed,new THREE.LineBasicMaterial({color:hdr(0xffffff,2),transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));in2.scale.setScalar(.55);m.add(in2);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:hdr(col,1.4),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));halo.scale.setScalar(3.2);m.add(halo);m.scale.setScalar(type==='vie'?.95:1.05);
  tpos(s,a,TUN.r,m.position);scene.add(m);TUN.picks.push({s,a,type,m,ph:Math.random()*6})}
function angIn(a,a0,a1,m){const w=a1-a0;let d=((a-a0)%TAU+TAU)%TAU;return d>-m&&d<w+m||d>TAU-m}
function obsHit(o,a,m){for(const[a0,a1]of o.arcs)if(angIn(a,a0+o.rot,a1+o.rot,m))return true;return false}
function killObs(o,i){tpos(o.s,(o.arcs[0][0]+o.arcs[0][1])/2+o.rot,TUN.R*.7,tmpA);boom(tmpA,1.3,o.col);o.g.traverse(x=>{if(x.geometry)x.geometry.dispose()});scene.remove(o.g);TUN.obs.splice(i,1)}

// ======== soundtracks de course : 2 morceaux aléatoires enchaînés en fondu ========
const BGMN=18,XF=6,RB={sl:[],pl:[],i:0,cur:0,on:false,xf:false,last:[]};
function rbSlot(k){if(RB.sl[k])return RB.sl[k];const a=new Audio();a.preload='auto';a.crossOrigin='anonymous';const src=AC.createMediaElementSource(a),g=AC.createGain();g.gain.value=0;src.connect(g);g.connect(musBus);return RB.sl[k]={a,g}}
function ramp(g,v,d){const t=AC.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(v,t+d)}
function rbPlay(k,idx,fade){const S=rbSlot(k);S.a.src=`bgm/r${String(idx).padStart(2,'0')}.mp3`;S.a.currentTime=0;S.a.play().catch(()=>{});ramp(S.g,1,fade)}
function raceMusic(){if(!AC)return;try{AC.resume()}catch(e){}jbStop();const off=store.bgmOff||[],ok=[...Array(BGMN).keys()].filter(i=>!off.includes(i)),base=ok.length?ok:[...Array(BGMN).keys()];let pool=base.filter(i=>!RB.last.includes(i));if(pool.length<2)pool=base.slice();if(pool.length<2)pool=[pool[0],pool[0]];const a=pool.splice(Math.random()*pool.length|0,1)[0],b=pool[Math.random()*pool.length|0];RB.last=[a,b];RB.pl=[a,b];RB.i=0;RB.xf=false;
  if(RB.on){const o=RB.sl[RB.cur];if(o){ramp(o.g,0,1.2);const oa=o.a;setTimeout(()=>{if(RB.sl[RB.cur]!==o||!RB.on)oa.pause()},1300)}RB.cur=1-RB.cur}else RB.cur=0;
  RB.on=true;rbPlay(RB.cur,a,2);if(window.THEMEG)ramp(THEMEG,0,1.5)}
const BGMT=['Hyperdrive Stepper','Neon Stepper','Matrix Grid','Vector Drum','Orbital Bass','Pulsar Bass','Nebula Dub','Crimson Dub','Overdrive','Straight Line','Plasma Bounce','Cyber Tribe','Chrome Ritual','Neon Future II','Neon Future','Sub Striker','Sub Striker II','Drum’n’Neon'];
const JB={a:null,g:null,i:-2};
function jbPlay(i){if(!AC){try{initAudio()}catch(e){}}if(!AC)return;try{AC.resume()}catch(e){}if(!JB.a){JB.a=new Audio();JB.a.crossOrigin='anonymous';JB.a.loop=true;const src=AC.createMediaElementSource(JB.a);JB.g=AC.createGain();JB.g.gain.value=0;src.connect(JB.g);JB.g.connect(musBus)}
  if(JB.i===i){jbStop();return}JB.i=i;JB.a.src=i<0?'music.mp3':`bgm/r${String(i).padStart(2,'0')}.mp3`;JB.a.currentTime=0;JB.a.play().catch(()=>{});ramp(JB.g,1,.8);if(window.THEMEG)ramp(THEMEG,0,.8);jbUI()}
function jbStop(){if(!JB.a||JB.i===-2)return;if(JB.i!==-2){ramp(JB.g,0,.6);const a=JB.a;setTimeout(()=>{if(JB.i===-2)a.pause()},700)}JB.i=-2;if(window.THEMEG&&!RB.on)ramp(THEMEG,1,1.5);jbUI()}
function jbUI(){const b=$('jbList');if(!b)return;b.querySelectorAll('.jbr').forEach(r=>{const i=+r.dataset.i;r.classList.toggle('play',JB.i===i)})}
function jbHTML(){const off=store.bgmOff||[];const row=(i,n,sub)=>`<div class="jbr${JB.i===i?' play':''}" data-i="${i}"><button class="jbp" data-a="play" aria-label="Écouter">${''}</button><div class="jbn"><b>${n}</b><small>${sub}</small></div>${i>=0?`<button class="jbt${off.includes(i)?'':' on'}" data-a="tog">${off.includes(i)?'HORS COURSE':'EN COURSE'}</button>`:'<span class="jbt fix">MENU</span>'}</div>`;
  return`<div class="jbh"><div class="jbc"><small>BANDE-SON ORIGINALE PAR</small><img src="wartek.png" alt="WaRTeK"></div><p class="hint">Touche ▶ pour écouter. « EN COURSE » : le morceau peut tomber pendant les courses (2 au hasard par course, enchaînés en fondu).</p></div><div class="jbl" id="jbList">${row(-1,'Neon Striker · Thème','WaRTeK · menu')}${BGMT.map((n,i)=>row(i,n,'WaRTeK · '+String(i+1).padStart(2,'0'))).join('')}</div>`}
function stopRaceMusic(){if(!RB.on||!AC)return;RB.on=false;for(const S of RB.sl)if(S){ramp(S.g,0,1.5);const a=S.a;setTimeout(()=>{if(!RB.on)a.pause()},1700)}if(window.THEMEG)ramp(THEMEG,1,2.5)}
setInterval(()=>{if(!RB.on||!AC)return;const S=RB.sl[RB.cur];if(!S)return;const d=S.a.duration;if(!d||!isFinite(d))return;
  if(!RB.xf&&S.a.currentTime>d-XF){RB.xf=true;RB.i=(RB.i+1)%RB.pl.length;const n=1-RB.cur;ramp(S.g,0,XF);rbPlay(n,RB.pl[RB.i],XF);const old=S.a;setTimeout(()=>{if(RB.cur===n)old.pause()},XF*1000+300);RB.cur=n;setTimeout(()=>{RB.xf=false},XF*1000+500)}},250);
let tunWait=0;function startTunnel(){rickyReset();fixModel();if(!tunWait&&opt.model<BASEN&&!SHIPGEO[opt.model]&&shipLoader){tunWait=1;$('busy').hidden=false;shipLoader(opt.model).then(()=>{$('busy').hidden=true;startTunnel();tunWait=0});return}try{raceMusic()}catch(e){}initAudio();lockOrient(true);TILT.zero=0;exitTunnel(true);state='tunnel';paused=false;clearWorld();WG.visible=false;for(const c of cars){c.v.g.visible=false;c.v.ug.visible=false;for(const f of c.v.fl)f.tr.m.visible=false}
  if(!TUN.mesh)buildTube();TUN.mesh.visible=true;if(!TUN.light){TUN.light=new THREE.PointLight(0x00e5ff,60,40,1.6);scene.add(TUN.light)}TUN.light.visible=true;
  TUN.fogSave=[scene.fog.color.getHex(),scene.fog.density];scene.fog.color.set(0x05020e);scene.fog.density=.0045;
  const m=opt.model,g0=myAcc()||MODELS[m].glow,v=buildShip([g0,g0],m,m===CI&&!!custom,myLook());v.ug.visible=false;HYP.v=1/3;HYP.t=0;HYP.hit=0;$('hud').classList.remove('hyper');
  TUN.car={v,s:0,a:-Math.PI/2,av:0,spd:0,steer:0,lives:3+UP.hull,shieldT:0,boostT:0,inv:0,item:null,roll:0,hold:0,air:false,dead:0,pos:new V3(),q:new THREE.Quaternion(),me:true,name:'Toi',col:[g0,g0],st:playerStats(m),fin:false};player=TUN.car;
  TUN.on=true;TUN.brk=1;TUN.bLock=0;TUN.count=2.6;TUN.over=0;TUN.killed=0;TUN.vmax=0;TUN.t=0;TUN.nextObs=180;TUN.nextPick=120;TUN.best=store.tunBest||0;
  $('hud').classList.add('tunnel');ui('hud');showItem();$('lights').hidden=true;$('wrong').hidden=true;$('tHud').hidden=false;sfx('ui');msg('PRÊT',900,false,true);if(eng)eng.bus.gain.value=0}
function exitTunnel(keepState){if(!TUN.on&&!TUN.car)return;{const fb=$('brakeB');if(fb){fb.classList.remove('off');fb.style.removeProperty('--bk')}}for(const o of TUN.obs){scene.remove(o.g);o.g.traverse(x=>{if(x.geometry)x.geometry.dispose()})}TUN.obs=[];for(const p of TUN.picks)scene.remove(p.m);TUN.picks=[];
  for(const r of TUN.rockets)scene.remove(r.m);TUN.rockets=[];if(TUN.car){const v=TUN.car.v;scene.remove(v.g);scene.remove(v.ug);for(const f of v.fl)scene.remove(f.tr.m);TUN.car=null}
  if(TUN.mesh)TUN.mesh.visible=false;if(TUN.light)TUN.light.visible=false;if(TUN.fogSave){scene.fog.color.set(TUN.fogSave[0]);scene.fog.density=TUN.fogSave[1];TUN.fogSave=null}
  WG.visible=true;TUN.on=false;$('hud').classList.remove('tunnel');$('tHud').hidden=true}
function tunnelOver(){const c=TUN.car,d=Math.floor(c.s);c.dead=1;boom(c.pos,1.8,0xff3030);c.v.g.visible=false;for(const f of c.v.fl)f.tr.m.visible=false;shake=1;vib(250);TUN.over=2.2;const rec=d>(store.tunBest||0);if(rec){store.tunBest=d;save()}if(d>=1000)badge('tunnel1k');if(d>=5000)badge('tunnel5k');if(d>=50&&solo())try{lbSubmit({mode:'tunnel',track:'tunnel',place:1,field:2,time_ms:null,pts:0,dist_m:Math.min(2000000,d)})}catch(e){}
  setTimeout(()=>{if(!TUN.on)return;state='done';ui('results');$('resGain').hidden=true;$('resT').textContent=rec?'NOUVEAU RECORD':'FIN DU TUNNEL';$('resSub').textContent=`${d.toLocaleString('fr-CH')} m parcourus`;
    $('resBody').innerHTML=`<tr class="me"><td>📏</td><td>Distance</td><td>${d.toLocaleString('fr-CH')} m</td></tr><tr><td>🏆</td><td>Record</td><td>${(store.tunBest||0).toLocaleString('fr-CH')} m</td></tr><tr><td>💥</td><td>Obstacles détruits</td><td>${TUN.killed}</td></tr><tr><td>⚡</td><td>Vitesse max</td><td>${Math.round(TUN.vmax*3.6*SPDK*(opt.unit?.6214:1))} ${opt.unit?'mph':'km/h'}</td></tr>`;awardTunnel(d,rec)},2200)}
function tunnelFrame(dt,now){const c=TUN.car;if(!c)return;TUN.t+=dt;const d=c.s/1000;
  if(TUN.count>0){TUN.count-=dt;const n=Math.ceil(TUN.count);if(n!==TUN.lc&&n>0){TUN.lc=n;msg(String(n),700,false,true);sfx('count')}if(TUN.count<=0){msg('GO',700,false,true);sfx('go');if(UP.ars){c.item='roquette';showItem()}}}
  const live=TUN.count<=0&&!(c.dead>0);
  if(live){const inp=playerInput(),target=58+Math.min(85,c.s*.011);const hy=HYP.t>0;if(TUN.brk==null)TUN.brk=1;let bk=inp.brake&&!hy&&!TUN.bLock;if(bk){TUN.brk-=dt*.8;if(TUN.brk<=0){TUN.brk=0;TUN.bLock=1;bk=false;msg('FREINS SURCHAUFFÉS',800,true)}}else{TUN.brk=Math.min(1,TUN.brk+dt*.22);if(TUN.bLock&&TUN.brk>=.8)TUN.bLock=0}{const fb=$('brakeB');if(fb){fb.classList.toggle('off',!!TUN.bLock);fb.style.setProperty('--bk',TUN.brk.toFixed(2))}}c.spd=lerp(c.spd,bk?target*.72:target*(hy?1.65:c.boostT>0?1.3:1),1-Math.exp(-(hy?3.2:c.boostT>0?2.2:1.2)*dt));if(!hy)hypAdd(.022*dt);c.steer=lerp(c.steer,inp.steer,1-Math.exp(-10*dt));
    c.av=lerp(c.av,c.steer*2.7,1-Math.exp(-8*dt));c.a+=c.av*dt;const ps=c.s;c.s+=c.spd*dt;TUN.vmax=Math.max(TUN.vmax,c.spd);
    for(let i=TUN.obs.length-1;i>=0;i--){const o=TUN.obs[i];if(o.s>ps&&o.s<=c.s&&obsHit(o,c.a,.17)){if(HYP.t>0){sfx('shield');sparks(c.pos,0x00e5ff,14);killObs(o,i);TUN.killed++;msg('PERCÉE HYPER',600,true,true);continue}if(c.shieldT>0){c.shieldT=0;sfx('shield');killObs(o,i);TUN.killed++;continue}if(c.inv>0)continue;
      c.lives--;c.inv=1.6;c.spd*=.55;shake=1;vib(140);sfx('obst');sparks(c.pos,0xff3040,16);killObs(o,i);if(c.lives<=0){tunnelOver();break}else msg('IMPACT · '+c.lives+' ♥',900,true,true)}}
    for(let i=TUN.picks.length-1;i>=0;i--){const p=TUN.picks[i];if(p.s>ps-1&&p.s<=c.s+1&&Math.abs(wrapA(p.a-c.a))<.32){if(p.type==='vie'){c.lives=Math.min(3+UP.hull,c.lives+1);msg('+1 ♥ CŒUR HOLOGRAPHIQUE',900,true,true);neonHit(p.m.position,0x3cff9a,.7)}else if(!c.item){c.item=p.type;showItem()}else{c.boostT=1;hypAdd(.12);msg('TURBO · +HYPER',600,true)}sfx('pick');scene.remove(p.m);TUN.picks.splice(i,1)}}
    if(fireQ&&c.item){const it=c.item;c.item=null;showItem();if(it==='roquette'){const m=mkRocket(false);TUN.rockets.push({s:c.s+3,a:c.a,m,life:3});sfx('fire')}else if(it==='bouclier'){c.shieldT=10+1.5*UP.shd;sfx('shield')}}
    for(const k of['shieldT','boostT','inv'])if(c[k]>0)c[k]=Math.max(0,c[k]-dt)}
  fireQ=false;jumpQ=false;
  for(let i=TUN.rockets.length-1;i>=0;i--){const r=TUN.rockets[i],ps=r.s;r.s+=(c.spd+120)*dt;r.life-=dt;tpos(r.s,r.a,TUN.r,r.m.position);tframe(r.s,TF2);r.m.lookAt(tmpB.copy(r.m.position).add(TF2.t));emit(true,r.m.position.x,r.m.position.y,r.m.position.z,{life:.4,s0:.9,s1:.1,c:0xff2bd6,i:2.5});
    let dead=r.life<=0;for(let j=TUN.obs.length-1;j>=0;j--){const o=TUN.obs[j];if(o.s>ps&&o.s<=r.s&&obsHit(o,r.a,.05)){killObs(o,j);TUN.killed++;hypAdd(.1);dead=true;msg('OBSTACLE DÉTRUIT · +HYPER',700,true,true);break}}if(dead){scene.remove(r.m);TUN.rockets.splice(i,1)}}
  while(TUN.nextObs<c.s+460){spawnObs(TUN.nextObs,TUN.nextObs/1000);TUN.nextObs+=clamp(150-d*14,58,150)*rnd(.8,1.2)}
  while(TUN.nextPick<c.s+460){spawnPick(TUN.nextPick);TUN.nextPick+=clamp(230-(TUN.nextPick/1000)*16,95,230)*rnd(.8,1.2)}
  for(let i=TUN.obs.length-1;i>=0;i--){const o=TUN.obs[i];if(o.s<c.s-25){scene.remove(o.g);o.g.traverse(x=>{if(x.geometry)x.geometry.dispose()});TUN.obs.splice(i,1);continue}if(o.w){o.rot+=o.w*dt;o.g.quaternion.copy(o.q0);o.g.rotateZ(o.rot)}}
  for(let i=TUN.picks.length-1;i>=0;i--){const p=TUN.picks[i];if(p.s<c.s-20){scene.remove(p.m);TUN.picks.splice(i,1);continue}p.m.rotation.set(now*.002+p.ph,now*.003,0)}
  updTube(c.s);TUN.mat.uniforms.uT.value=now*.001;
  // ship
  tframe(c.s,TF);const out=_tA.set(0,0,0).addScaledVector(TF.r,Math.cos(c.a)).addScaledVector(TF.u,Math.sin(c.a)),inw=_tB.copy(out).negate();c.pos.copy(TF.p).addScaledVector(out,TUN.r);
  const left=new V3().crossVectors(inw,TF.t);basisM.makeBasis(left,inw,TF.t);c.q.setFromRotationMatrix(basisM);const v=c.v;v.g.position.copy(c.pos);v.g.quaternion.copy(c.q);{const sy=showYaw(c);if(sy)v.g.quaternion.multiply(sy)}
  v.g.visible=!(c.dead>0)&&!(c.inv>0&&(now/90|0)%2===0);v.body.rotation.set(0,0,c.steer*.45);v.sh.visible=c.shieldT>0;if(c.shieldT>0)v.sh.material.opacity=c.shieldT<2?(Math.sin(now*.03)>0?.22:.05):.2;updFlames(v,c.spd*1.25,c.boostT>0,now);
  TUN.light.position.copy(c.pos).addScaledVector(inw,3);TUN.light.color.set(c.shieldT>0?0x00e5ff:0xff2bd6);
  // camera
  const k=1-Math.exp(-7*dt);tmpA.copy(c.pos).addScaledVector(TF.t,-7.5*[.8,1,1.3][opt.cam]).addScaledVector(inw,2.3);camera.position.copy(tmpA);
  if(shake>0&&opt.shake)camera.position.addScaledVector(new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)),shake*.35);camUp.lerp(inw,1-Math.exp(-6*dt));camera.up.copy(camUp);tframe(c.s+12,TF2);camera.lookAt(tmpB.copy(TF2.p).addScaledVector(TF2.r,Math.cos(c.a)*TUN.r*.55).addScaledVector(TF2.u,Math.sin(c.a)*TUN.r*.55));
  camera.fov=lerp(camera.fov,[58,66,76][opt.fov]+c.spd*.09+(c.boostT>0?8:0),1-Math.exp(-3*dt));camera.updateProjectionMatrix();moonFollow(c.pos);
  // hud
  const dd=Math.floor(c.s);$('tDist').textContent=dd.toLocaleString('fr-CH');$('tBest').textContent=Math.max(TUN.best,dd).toLocaleString('fr-CH');$('tLives').textContent='♥'.repeat(Math.max(0,c.lives))+'♡'.repeat(Math.max(0,3+UP.hull-c.lives));
  const kmh=Math.round(c.spd*3.6*SPDK),sv=opt.unit?Math.round(kmh*.6214):kmh;if(sv!==spdLast){spdLast=sv;const t=String(Math.min(9999,sv)),z=Math.max(0,4-t.length);$('hKmh').innerHTML=(z?`<span class="z">${'0'.repeat(z)}</span>`:'')+t}drawSpd(clamp(kmh/1300,0,1),clamp(c.shieldT/10,0,1),dt);
  if(TUN.over>0)TUN.over-=dt}

// ================= CREDITS & ATELIER =================
function cfgPerf(st,amp){const B=MODELS[opt.model],e=k=>amp?1+(st[k]/B[k]-1)*(1+AMP[k]):st[k]/B[k],spd=B.spd*e('spd'),acc=B.acc*e('acc'),turn=B.turn*e('turn'),arm=B.arm*e('arm'),max=BASE*spd;let v=0,t=0;while(v<max*.9&&t<30){v+=(26+16*(1-v/max))*acc/30;t+=1/30}return{kmh:Math.round(max*3.6*SPDK),t:t,deg:Math.round(1.55*turn*57.3),loss:Math.round(10/arm*10)/10,dmg:Math.round(100/arm)}}
function cfgHTML(m){const B=MODELS[m],ps=playerStats(m),r=cfgBon(m),own=owned(m),rows=[['VITESSE','spd',.95,1.25],['ACCÉLÉRATION','acc',.9,1.7],['MANIABILITÉ','turn',.9,1.6],['BLINDAGE','arm',.75,2.4]];
  const seg=(x,a,b)=>Math.max(1,Math.round(1+11*clamp((x-a)/(b-a),0,1)));
  const h=rows.map(([n,k,a,b])=>{const e=B[k]*cfgEff(r,k),k0=seg(B[k],a,b),k1=seg(e,a,b),d=Math.round((cfgEff(r,k)-1)*100);return`<div class="stat hs cf"><span>${n}</span><div class="segs">${Array.from({length:12},(_,i)=>`<i class="${i<k0?'on':i<k1?'up':''}"></i>`).join('')}</div><b class="${d>0?'pos':''}">${d>0?'+'+d+' %':'—'}</b></div>`}).join('');
  const p0=cfgPerf(B,false),p1=cfgPerf(ps,true),f=(a,b,u,lo)=>`<b>${a}</b>${a!==b?`<i class="${(lo?b<a:b>a)?'g':'r'}">→ ${b}</i>`:''}<small>${u}</small>`;
  const sheet=`<div class="cfs"><div>${f(p0.kmh,p1.kmh,'km/h max')}</div><div>${f(p0.t.toFixed(1).replace('.',','),p1.t.toFixed(1).replace('.',','),'s 0→90 %',1)}</div><div>${f(p0.deg,p1.deg,'°/s virage')}</div><div>${f(p0.dmg,p1.dmg,'% dégâts',1)}</div></div>`;
  const Pl=PILOTS[curPil()],nm=Object.values(store.mods||{}).filter(Boolean).length,nu=['eng','acc','turn','arm'].reduce((a,k)=>a+UP[k],0);
  return`<div class="cfh">CONFIG FINALE <small>${nu} amélio · ${nm} module${nm>1?'s':''} · <em style="color:${Pl.c[0]}">${Pl.n}</em> · ${bdgN(curPil())} badge${bdgN(curPil())>1?'s':''}</small><button id="cfgDet" class="cfd">DÉTAIL</button></div>${h}${sheet}<div class="cfl"><i class="l0"></i>Base vaisseau <i class="l1"></i>Bonus de ta config</div>`}
function cfgDetail(){const P=cfgParts(),r=cfgBon(),L=[['spd','Vitesse'],['acc','Accélération'],['turn','Maniabilité'],['arm','Blindage']],pc=x=>x?`+${(Math.round(x*1000)/10).toString().replace('.',',')} %`:'<s>—</s>';
  $('cfgT').innerHTML=`<tr><th></th><th>Amélio.</th><th>Modules</th><th>Pilote</th><th>Badges</th><th>Effet en course</th></tr>`+L.map(([k,n])=>`<tr><td>${n}</td><td>${pc(P.upg[k])}</td><td>${pc(P.mod[k])}</td><td>${pc(P.pil[k])}</td><td>${pc(P.bdg[k])}</td><td class="tot">${pc(cfgEff(r,k)-1)}</td></tr>`).join('');
  const mods=Object.values(store.mods||{}).filter(Boolean).map(id=>{const M=MODS.find(x=>x.id===id);return M?`<li><b>${esc(M.n)}</b> ${esc((MODFX[id]||{}).t||'')}</li>`:''}).join('');
  $('cfgM').innerHTML=(mods||'<li>Aucun module équipé</li>')+`<li class="pl"><b>${PILOTS[curPil()].n}</b> ${PILOTS[curPil()].fx.t}</li>`;$('cfgBox').hidden=false}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='cfgDet'){sfx('ui');cfgDetail()}else if(e.target&&(e.target.id==='cfgX'||e.target.id==='cfgBox')){sfx('ui');$('cfgBox').hidden=true}});
const UPG=[
 {k:'eng',n:'MOTEUR',d:'Vitesse de pointe',max:5,cost:[150,300,550,900,1400],fx:l=>`+${(l*1.5).toFixed(1)} % de vitesse`},
 {k:'acc',n:'PROPULSEURS',d:'Accélération',max:5,cost:[120,250,450,750,1150],fx:l=>`+${l*4} % d’accélération`},
 {k:'turn',n:'STABILISATEURS',d:'Maniabilité',max:5,cost:[120,250,450,750,1150],fx:l=>`+${l*3} % de maniabilité`},
 {k:'arm',n:'BLINDAGE',d:'Encaisse mieux les coups',max:5,cost:[150,300,550,900,1400],fx:l=>`−${Math.round((1-1/(1+l*.08))*100)} % de dégâts`},
 {k:'bat',n:'BATTERIE',d:'Recharge sur les zones vertes',max:4,cost:[100,220,400,650],fx:l=>`+${l*15} % de recharge`},
 {k:'shd',n:'BOUCLIER',d:'Durée du bouclier',max:4,cost:[100,220,400,650],fx:l=>`+${(l*1.5).toFixed(1)} s`},
 {k:'ars',n:'ARSENAL',d:'Arme offerte au départ',max:3,cost:[250,600,1100],fx:l=>['Aucune','Roquette','Triple roquette','Roquette chercheuse'][l]},
 {k:'hull',n:'COQUE RENFORCÉE',d:'Vies dans le tunnel',max:2,cost:[400,1000],fx:l=>`${3+l} vies`},
 {k:'tur',n:'TURBO',d:'Durée des accélérateurs',max:4,cost:[150,320,560,900],fx:l=>`+${l*15} % de durée`},
 {k:'mag',n:'AIMANT',d:'Attrape les caisses d’armes de plus loin',max:3,cost:[200,450,800],fx:l=>`+${Math.round(l*.6/2.2*100)} % de portée`},
 {k:'jmp',n:'SUSPENSIONS',d:'Hauteur de saut',max:3,cost:[150,350,650],fx:l=>`+${l*8} % de saut`}];
store.up=store.up||{};store.cr=store.cr||0;
const UP=new Proxy(store.up,{get:(o,k)=>o[k]|0});
const solo=()=>!NET.on;
const pilFx=()=>{try{return solo()?PILOTS[curPil()].fx:{}}catch(e){return{}}};
function aiScale(m){if(!solo()||ARENA)return 1;const d=opt.diff,ti=Math.max(0,raceTracks.findIndex(t=>t.id===TR.id)),ps=playerStats(opt.model).spd,want=ps*[.9,1,1.06,1.13][d]*(1+ti*[.003,.006,.009,.012][d]);return Math.max(1+ti*.003,want/(DIFF[d].k*MODELS[m].spd))}
function aiStats(m){const b=MODELS[m];if(!solo()||ARENA)return b;const d=opt.diff,ps=playerStats(opt.model),f=[0,.35,.65,1][d];return{...b,acc:Math.max(b.acc,lerp(b.acc,ps.acc,f))*[1,1.03,1.08,1.18][d],turn:Math.max(b.turn,lerp(b.turn,ps.turn,f))*[1,1.02,1.06,1.14][d],arm:Math.max(b.arm,lerp(b.arm,ps.arm,f))}}
function playerStats(m){const b=MODELS[m];if(!solo())return b;const mb={spd:0,acc:0,turn:0,arm:0};for(const id of Object.values(store.mods||{})){const f=MODFX[id];if(f)for(const k in mb)mb[k]+=f[k]||0}{const pf=pilFx();for(const k in mb)mb[k]+=pf[k]||0;const bb=bdgBonus(curPil());for(const k in bb)mb[k]+=bb[k]}return{...b,spd:b.spd*(1+.015*UP.eng+mb.spd),acc:b.acc*(1+.04*UP.acc+mb.acc),turn:b.turn*(1+.03*UP.turn+mb.turn),arm:b.arm*(1+.08*UP.arm+mb.arm)}}
const AMP={spd:.4,acc:.8,turn:.6,arm:0};
function cfgParts(m=opt.model){const z=()=>({spd:0,acc:0,turn:0,arm:0}),o={upg:{spd:.015*UP.eng,acc:.04*UP.acc,turn:.03*UP.turn,arm:.08*UP.arm},mod:z(),pil:z(),bdg:z()};if(!solo())return o;for(const id of Object.values(store.mods||{})){const f=MODFX[id];if(f)for(const k in o.mod)o.mod[k]+=f[k]||0}const pf=pilFx();for(const k in o.pil)o.pil[k]+=pf[k]||0;const bb=bdgBonus(curPil());for(const k in bb)o.bdg[k]+=bb[k];return o}
function cfgBon(m=opt.model){const ps=playerStats(m),b=MODELS[m],r={};for(const k of['spd','acc','turn','arm'])r[k]=ps[k]/b[k];return r}
const cfgEff=(r,k)=>1+(r[k]-1)*(1+AMP[k]);
let CVt=-1,CV=null,cfgNow=0;function cfgVis(){const t=cfgNow;if(CV&&CVt===t)return CV;CVt=t;const r=cfgBon();CV={pw:clamp(1+(r.spd-1)*2+(r.acc-1)*.9,1,1.45),ug:clamp(1+(r.turn-1)*1.8,1,1.6),arm:clamp((r.arm-1)*.5,0,.45)};return CV}
const crFmt=n=>Math.round(n).toLocaleString('fr-CH')+' ◈';
function refreshCr(){for(const id of['mCr','sCr','bCr','plCr','gCr'])if($(id))$(id).textContent=crFmt(store.cr)}
function award(lines){if(VEC.n>0&&!ARENA){lines=[...lines,[`${VEC.n} vector${VEC.n>1?'s':''} collecté${VEC.n>1?'s':''}`,VEC.n]];VEC.n=0}const tot=Math.round(lines.reduce((a,l)=>a+l[1],0));store.cr=(store.cr||0)+tot;save();refreshCr();
  $('resGain').innerHTML=`<div class="gt">GAINS <b>+${crFmt(tot)}</b></div>`+lines.filter(l=>l[1]>0).map(l=>`<div><span>${esc(l[0])}</span><i>+${Math.round(l[1])}</i></div>`).join('')+`<div class="gs">Solde : ${crFmt(store.cr)} · dépense-les à la BOUTIQUE</div>`;$('resGain').hidden=false;sfx('pick')}
const diffMul=()=>[.75,1,1.3,1.7][opt.diff]*(NET.on?1.2:1);
function awardRace(rec){if(!player.fin){award([['Course non terminée',10]]);return}const n=cars.length,pos=player.rank,base=[300,200,150,100,70,50][pos-1]||40,tier=1+Math.max(0,TR.host||0)*.12,m=diffMul()*clamp(LAPS/3,.5,1.7)*clamp((n-1)/5,.4,1)*tier;store.hw=store.hw||{};const hb=pos===1&&!store.hw[TR.id]&&TR.host!=null?Math.round((250+TR.host*120)*diffMul()):0;if(hb)store.hw[TR.id]=1;
  award([[`Place ${pos}/${n}`,base*m],['Nouveau record',rec?100:0],[`Victoire sur la course de ${TR.host!=null?PILOTS[PORDER[TR.host]].n:''}`,hb]])}
function awardArena(){if(RNG){const m=diffMul()*BATTLE_T/180,pl=[150,90,50][player.rank-1]||20;award([[`${player.rings||0} anneau${(player.rings||0)>1?'x':''}`,(player.rings||0)*50*m],[`${player.kills||0} destruction${(player.kills||0)>1?'s':''}`,(player.kills||0)*25*m],[`Place ${player.rank}/${cars.length}`,pl*m]]);return}
  if(PRIS&&PRIS.ctf){const m=diffMul()*BATTLE_T/180,w=PRIS.win===player.team;award([[`${player.flg||0} drapeau${(player.flg||0)>1?'x':''} ramené${(player.flg||0)>1?'s':''}`,(player.flg||0)*70*m],[`${player.stops||0} interception${(player.stops||0)>1?'s':''}`,(player.stops||0)*35*m],[w?'Victoire d’équipe':'Participation',(w?180:40)*m]]);return}
  if(PRIS){const m=diffMul()*BATTLE_T/180,w=PRIS.win===player.team;award([[`${player.caps||0} capture${(player.caps||0)>1?'s':''}`,(player.caps||0)*45*m],[`${player.frees||0} allié${(player.frees||0)>1?'s':''} libéré${(player.frees||0)>1?'s':''}`,(player.frees||0)*35*m],[w?'Victoire d’équipe':'Participation',(w?180:40)*m]]);return}const m=diffMul()*BATTLE_T/180,pl=[150,100,60][player.rank-1]||20;award([[`${player.kills} destruction${player.kills>1?'s':''}`,player.kills*40*m],[`Place ${player.rank}/${cars.length}`,pl*m]])}
function awardTunnel(d,rec){award([[`${d.toLocaleString('fr-CH')} m parcourus`,d/10],[`${TUN.killed} obstacle${TUN.killed>1?'s':''} détruit${TUN.killed>1?'s':''}`,TUN.killed*15],['Nouveau record',rec?100:0]])}
function startItem(c){if(!solo()||!UP.ars||!c)return;c.item=['roquette','triple','chercheuse'][UP.ars-1];c.roll=0;showItem()}
// ================= BOUTIQUE =================
let bTab='paint',bSel=null,bSpin=null;
const CRATE=300;
const UPI={eng:'<path d="M14 40l12-16 10 10 14-20" /><path d="M42 14h8v8" />',acc:'<path d="M20 44l-8 8M30 44l-6 12M40 44l-4 8" /><path d="M22 42c0-14 6-24 10-30 4 6 10 16 10 30z" />',turn:'<circle cx="32" cy="32" r="18"/><path d="M32 14v8M32 42v8M14 32h8M42 32h8" />',arm:'<path d="M32 10l18 7v14c0 12-8 19-18 23-10-4-18-11-18-23V17z" />',bat:'<rect x="14" y="20" width="32" height="24" rx="3"/><path d="M46 28h4v8h-4M30 24l-4 9h8l-4 9" />',shd:'<circle cx="32" cy="32" r="20"/><circle cx="32" cy="32" r="12"/>',ars:'<path d="M16 44l24-24 6 2 2 6-24 24zM40 20l6-6" />',hull:'<path d="M12 36l20-22 20 22-20 14z" /><path d="M32 14v36" />'};
const upSw=k=>`url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#ff2bd6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${(UPI[k]||UPI.eng).replace(/'/g,'"')}</svg>`).replace(/'/g,'%27')}') center/66% no-repeat,radial-gradient(circle,#2a1640,#0a0d18 70%)`;
const SVGI={util:'<path d="M18 14v20a14 14 0 0 0 28 0V14h-8v20a6 6 0 0 1-12 0V14z" /><path d="M18 20h8M38 20h8" />',nez:'<path d="M32 8L18 50h28L32 8zM32 22v20" />',prop:'<circle cx="22" cy="40" r="9"/><circle cx="42" cy="40" r="9"/><path d="M22 31V12M42 31V12M14 56h36" />',aile:'<path d="M6 30h52M14 30v-10h36v10M10 20h44" />',flanc:'<path d="M32 10v44M32 22l-20 14h20M32 22l20 14H32" />',toit:'<path d="M12 46h40M32 46V14M22 46l10-32 10 32" />',spec:'<circle cx="32" cy="32" r="16"/><circle cx="32" cy="32" r="5"/><path d="M8 32h8M48 32h8" />'};
const modSw=m=>`url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#00e5ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${SVGI[m.s].replace(/'/g,'"')}</svg>`).replace(/'/g,'%27')}') center/70% no-repeat,radial-gradient(circle,#1c2340,#0a0d18 70%)`;
const PACKS=[{id:'inferno',n:'Pack Inferno',c:'#ff5a1a',it:[['paint','ember'],['pat','lava'],['neon',7],['flame','#ff7a1a'],['mod','gt']]},
  {id:'abyss',n:'Pack Abysse',c:'#00c8ff',it:[['paint','ocean'],['pat','wave'],['neon',15],['flame','#2b5cff'],['mod','shark']]},
  {id:'toxic',n:'Pack Toxique',c:'#5cff2b',it:[['paint','toxin'],['pat','hex'],['neon',3],['flame','#5cff2b'],['mod','ant']]},
  {id:'synth',n:'Pack Synthwave',c:'#ff2bd6',it:[['paint','sunset'],['pat','grid'],['neon',2],['flame','#ff2bd6'],['mod','halo']]},
  {id:'prestige',n:'Pack Prestige',c:'#ffc23a',it:[['paint','gold'],['pat','race'],['neon',4],['flame','#ffd02b'],['mod','dbl']]},
  {id:'ghost',n:'Pack Fantôme',c:'#e8ecff',it:[['paint','graph'],['pat','circ'],['neon',5],['flame','#ffffff'],['mod','drone']]},
  {id:'dragon',n:'Pack Dragon',c:'#ff2b3c',it:[['paint','wine'],['pat','scale'],['neon',6],['flame','#ff2b3c'],['mod','blade']]}];
function itemInfo(kind,id){if(kind==='paint'){const p=PAINTS.find(x=>x.id===id);return p&&{kind,id,n:p.n,p:p.p,own:paintOwned(id),eq:(store.paint||'base')===id}}
  if(kind==='pat'){const p=PATS.find(x=>x.id===id);return p&&{kind,id,n:'Motif '+p.n,p:p.p,own:patOwned(id),eq:(store.pat||'none')===id}}
  if(kind==='neon')return{kind,id,n:'Néon '+NEON_N[id],p:NEON_P[id],own:neonOwned(id),eq:opt.color===id};
  if(kind==='flame'){const f=FLAMES.find(x=>x.id===id);return f&&{kind,id,n:'Réacteurs '+f.n,p:f.p,own:flameOwned(id),eq:(store.flame??-1)===id}}
  if(kind==='mod'){const m=MODS.find(x=>x.id===id);return m&&{kind,id,s:m.s,n:m.n,p:m.p,own:modOwned(id),eq:(store.mods||{})[m.s]===id,fx:(MODFX[id]||{}).t}}
  if(kind==='ugp'){const u=UGP.find(x=>x.id===id);return u&&{kind,id,n:'Motif '+u.n.toLowerCase(),p:u.p,own:ugpOwned(id),eq:(store.ugp||'hex')===id}}
  if(kind==='patc'){const c=PATC.find(x=>(x.id||'auto')===id);return c&&{kind,id,n:'Motif '+c.n.toLowerCase(),p:c.p,own:patcOwned(id),eq:(store.patc||'auto')===id&&true}}
  if(kind==='fs'){const f=FSTY.find(x=>x.id===id);return f&&{kind,id,n:'Style '+f.n,p:f.p,own:fsOwned(id),eq:(store.fstyle||'plasma')===id}}   if(kind==='hfx'){const f=HFX.find(x=>x.id===id);return f&&{kind,id,n:'Hyper '+f.n,p:f.p,own:hfxOwned(id),eq:(store.hfx||'dust')===id}}}
function allItems(){return[...PAINTS.map(p=>itemInfo('paint',p.id)),...PATS.map(p=>itemInfo('pat',p.id)),...ACC.map((c,i)=>itemInfo('neon',i)),...FLAMES.map(f=>itemInfo('flame',f.id)),...MODS.map(m=>itemInfo('mod',m.id)),...PATC.map(c=>itemInfo('patc',c.id||'auto')),...UGP.map(u=>itemInfo('ugp',u.id)),...FSTY.map(f=>itemInfo('fs',f.id)),...HFX.map(f=>itemInfo('hfx',f.id))]}
function packPrice(pk){return Math.round(pk.it.reduce((a,[k,id])=>{const x=itemInfo(k,id);return a+(x&&!x.own?x.p:0)},0)*.7/10)*10}
function dealItem(){const pool=allItems().filter(x=>x.p>=200&&!x.own);if(!pool.length)return null;const d=Math.floor(Date.now()/864e5);const x=pool.sort((a,b)=>(a.kind+a.id).localeCompare(b.kind+b.id))[(d*7919)%pool.length];return{...x,deal:1,p:Math.round(x.p*.6/10)*10,op:x.p}}
function toBout(){fixModel();state='bout';ui('bout');shipView=false;TRY=null;bSel=null;makeCars();resetCars();showOnlyMe();renderBout();refreshCr()}
function swFor(x){if(x.kind==='ugp'){const c='#00e5ff',k='#05060e';return{hex:`radial-gradient(circle,${k} 38%,${c} 42%,${k} 52%) 0 0/12px 12px,${k}`,grid:`linear-gradient(${c} 2px,transparent 2px) 0 0/10px 10px,linear-gradient(90deg,${c} 2px,${k} 2px) 0 0/10px 10px`,dots:`radial-gradient(circle,${c} 30%,${k} 40%) 0 0/10px 10px`,rings:`repeating-radial-gradient(circle,${c} 0 2px,${k} 2px 7px)`,star:`conic-gradient(from 30deg,${c} 0 8%,${k} 8% 33%,${c} 33% 41%,${k} 41% 66%,${c} 66% 74%,${k} 74%)`,chev:`repeating-linear-gradient(135deg,${c} 0 3px,${k} 3px 10px)`,scan:`conic-gradient(${c},${k} 70%,${k})`,plain:`radial-gradient(circle,${c},${k} 70%)`}[x.id]}if(x.kind==='paint'){const p=PAINTS.find(q=>q.id===x.id);return p.id==='custom'?'conic-gradient(from 90deg,#ff2b3c,#ffd21a,#5cff2b,#00e5ff,#2b5cff,#ff2bd6,#ff2b3c)':p.id==='std'?'linear-gradient(135deg,#3a4152,#0b0e16)':p.orig?'linear-gradient(135deg,#d9dde6 0 30%,#7a6cff 30% 45%,#3a4152 45% 70%,#ff5a8a 70%)':p.holo?'conic-gradient(from 30deg,#ff9bf5,#9bf0ff,#c3ff9b,#fff19b,#ff9bf5)':p.anim===2?'conic-gradient(#ff2b3c,#ffc61a,#5cff2b,#00e5ff,#9b4dff,#ff2bd6,#ff2b3c)':p.col2?`linear-gradient(135deg,${p.col2},${p.col})`:`radial-gradient(circle at 35% 30%,#fff8,${p.col} 45%,#05060e 120%)`}
  if(x.kind==='patc')return x.id==='auto'?'conic-gradient(#00e5ff,#ff2bd6,#00e5ff)':`radial-gradient(circle at 35% 30%,#fff8,${x.id} 45%,#05060e 120%)`;
  if(x.kind==='fs')return{plasma:'radial-gradient(ellipse 30% 50% at 50% 30%,#fff 0 20%,#00e5ff 45%,transparent 72%)',ion:'linear-gradient(90deg,transparent 42%,#bff 46% 54%,transparent 58%),radial-gradient(circle at 50% 30%,#00e5ff 0 12%,transparent 14%),radial-gradient(circle at 50% 65%,#00e5ff 0 10%,#0a0d18 12%)',inferno:'radial-gradient(ellipse 45% 60% at 50% 35%,#fff 0 12%,#ffc23a 28%,#ff5a1a 48%,transparent 72%)',comet:'radial-gradient(circle at 30% 70%,#fff 0 6%,transparent 8%),radial-gradient(circle at 70% 55%,#fff 0 5%,transparent 7%),radial-gradient(ellipse 25% 60% at 50% 30%,#fff 0 20%,#9b4dff 50%,#0a0d18 75%)',after:'repeating-radial-gradient(ellipse 30% 22% at 50% 25%,#bfe8ff 0 4px,#2b5cff 4px 8px)'}[x.id];
  if(x.kind==='hfx')return{rings:'radial-gradient(circle,transparent 0 22%,#00f0ff 23% 25%,transparent 26% 44%,#ff2bd6 45% 47%,transparent 48% 66%,#00f0ff88 67% 69%,transparent 70%),#0a0d18',arc:'linear-gradient(115deg,transparent 30%,#d49bff 31% 33%,transparent 34%) 0 0/50% 100%,linear-gradient(65deg,transparent 40%,#9ff6ff 41% 43%,transparent 44%) 100% 0/50% 100% no-repeat,#0a0d18',scan:'radial-gradient(ellipse 40% 30% at 50% 50%,transparent 0 80%,#2bffb0 82% 88%,transparent 90%),linear-gradient(0deg,transparent 48%,#00e5ff55 50%,transparent 52%),#0a0d18',dust:'radial-gradient(circle at 30% 30%,#fff 0 3%,transparent 4%),radial-gradient(circle at 70% 45%,#9ff6ff 0 3%,transparent 4%),radial-gradient(circle at 45% 70%,#ffb8f4 0 3%,transparent 4%),radial-gradient(circle at 62% 22%,#fff 0 2%,transparent 3%),#0a0d18',trail:'linear-gradient(160deg,transparent 30%,#00e5ff 44%,#fff 50%,#ff2bd6 56%,transparent 70%),#0a0d18',comet:'linear-gradient(135deg,transparent 20%,#ff5a5a 22% 24%,transparent 26% 40%,#ffd21a 42% 44%,transparent 46% 60%,#5cff9a 62% 64%,transparent 66% 78%,#5c9bff 80% 82%,transparent 84%),#0a0d18',glitch:'linear-gradient(90deg,transparent 8%,#00f0ff 8% 70%,transparent 70%) 0 30%/100% 3px no-repeat,linear-gradient(90deg,transparent 25%,#ff2bd6 25% 92%,transparent 92%) 0 45%/100% 2px no-repeat,linear-gradient(90deg,transparent 15%,#fff 15% 55%,transparent 55%) 0 58%/100% 2px no-repeat,linear-gradient(90deg,transparent 40%,#6b7dff 40% 85%,transparent 85%) 0 72%/100% 3px no-repeat,#0a0d18',holo:'repeating-linear-gradient(0deg,#00e5ff33 0 2px,transparent 2px 5px),conic-gradient(from 45deg,#00e5ff,#ff2bd6,#00e5ff)'}[x.id];if(x.kind==='pat')return patSw(x.id);if(x.kind==='mod')return modSw(MODS.find(m=>m.id===x.id));
  if(x.kind==='flame')return x.id===-1?'conic-gradient(#00e5ff,#ff2bd6,#00e5ff)':`radial-gradient(circle at 50% 70%,#fff 0 12%,${x.id} 34%,transparent 70%)`;
  const c=ACC[x.id];return c==='rainbow'?'conic-gradient(#ff2b3c,#ffc61a,#b6ff3c,#00e5ff,#9b4dff,#ff2bd6,#ff2b3c)':c==='pulsar'?'radial-gradient(circle,#fff 0 18%,#00e5ff 40%,transparent 72%)':`radial-gradient(circle,${c||MODELS[opt.model].glow} 0 30%,${c||MODELS[opt.model].glow}55 46%,transparent 70%)`}
function bItems(){if(bTab==='paint')return PAINTS.map(p=>itemInfo('paint',p.id));if(bTab==='pat')return[...PATS.map(p=>itemInfo('pat',p.id)),...PATC.map(c=>itemInfo('patc',c.id||'auto'))];if(bTab==='flame')return[...FSTY.map(f=>itemInfo('fs',f.id)),...FLAMES.map(f=>itemInfo('flame',f.id))];if(bTab==='mod')return MODS.map(m=>itemInfo('mod',m.id));if(bTab==='hfx')return HFX.map(f=>itemInfo('hfx',f.id));return[...ACC.map((c,i)=>itemInfo('neon',i)),...UGP.map(u=>itemInfo('ugp',u.id))]}
function patSw(id){const c='#00e5ff',b='#1a1f30';return{none:`${b}`,race:`linear-gradient(90deg,${b} 30%,${c} 30% 40%,${b} 40% 60%,${c} 60% 70%,${b} 70%)`,chev:`repeating-linear-gradient(135deg,${c} 0 6px,${b} 6px 14px)`,check:`repeating-conic-gradient(${c} 0 25%,${b} 0 50%) 0 0/16px 16px`,camo:`linear-gradient(90deg,${c} 20%,transparent 20% 50%,${c} 50% 62%,transparent 62%),linear-gradient(${b} 30%,${c}88 30% 55%,${b} 55%)`,grid:`linear-gradient(${c} 2px,transparent 2px) 0 0/12px 12px,linear-gradient(90deg,${c} 2px,${b} 2px) 0 0/12px 12px`,tiger:`repeating-linear-gradient(100deg,${b} 0 7px,${c} 7px 10px,${b} 10px 16px)`,flame:`radial-gradient(ellipse at 50% 110%,${c} 0 35%,transparent 36%),radial-gradient(ellipse at 25% 110%,${c} 0 25%,${b} 26%)`,bolt:`linear-gradient(115deg,${b} 40%,${c} 40% 48%,${b} 48% 52%,${c} 52% 60%,${b} 60%)`,
  hex:`radial-gradient(circle,${b} 0 52%,${c} 54% 60%,${b} 62%) 0 0/14px 14px`,circ:`linear-gradient(90deg,transparent 45%,${c} 45% 55%,transparent 55%) 0 0/16px 16px,radial-gradient(circle,${c} 0 18%,${b} 22%) 0 0/16px 16px`,scale:`radial-gradient(circle at 50% 0,${b} 0 55%,${c} 57% 64%,${b} 66%) 0 0/14px 10px`,dots:`radial-gradient(circle,${c} 0 28%,${b} 32%) 0 0/12px 12px`,wave:`repeating-radial-gradient(circle at 50% 140%,${b} 0 5px,${c} 5px 8px)`,lava:`radial-gradient(circle at 30% 30%,transparent 0 30%,#ff7a1a 32% 36%,transparent 38%),radial-gradient(circle at 70% 70%,${b} 0 28%,#ff7a1a 30% 34%,${b} 36%)`,code:`repeating-linear-gradient(90deg,${c} 0 2px,${b} 2px 4px,${c} 4px 7px,${b} 7px 9px)`,diag:`repeating-linear-gradient(60deg,${c} 0 5px,${b} 5px 13px)`,stars:`radial-gradient(circle at 20% 30%,#fff 0 6%,transparent 8%),radial-gradient(circle at 70% 60%,${c} 0 7%,transparent 9%),radial-gradient(circle at 45% 80%,#fff 0 5%,${b} 7%)`,tron:`linear-gradient(90deg,transparent 30%,${c} 30% 36%,transparent 36%) 0 0/18px 18px,linear-gradient(${b} 60%,${c} 60% 66%,${b} 66%) 0 0/18px 18px`,split:`linear-gradient(90deg,${b} 50%,${c} 50%)`,nose:`linear-gradient(${c} 38%,${b} 38%)`,center:`linear-gradient(90deg,${b} 40%,${c} 40% 60%,${b} 60%)`,rings:`repeating-linear-gradient(${b} 0 9px,${c} 9px 13px)`,shard:`conic-gradient(from 30deg at 40% 45%,${c} 0 15%,${b} 15% 40%,${c} 40% 52%,${b} 52% 78%,${c} 78% 86%,${b} 86%)`,pixfade:`linear-gradient(${b},${c})`,claw:`repeating-linear-gradient(120deg,${b} 0 7px,${c} 7px 9px,${b} 9px 11px,${c} 11px 13px,${b} 13px 24px)`}[id]||b}
function collection(){const a=allItems();return[a.filter(x=>x.own).length,a.length]}
function renderBout(){document.querySelectorAll('#bTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===bTab));const cr=store.cr||0,[co,ct]=collection();$('bCol').textContent=`COLLECTION ${co}/${ct}`;const b=$('bBuy');
  if(bTab==='crate'){const left=cratePool().length;
    $('bGrid').innerHTML=`<div class="crate"><div class="cbox"><i></i><b>?</b></div><p>Un objet au hasard parmi tout ce que tu n’as pas encore : peinture, motif, néon, réacteurs ou module. Les objets rares valent jusqu’à 1 300 ◈.</p><small>${left?left+' objets à gagner':'Tu as déjà tout !'}</small></div>`;
    $('bName').textContent='CAISSE MYSTÈRE';$('bInfo').textContent=crFmt(CRATE)+' · surprise garantie';const fr=store.freeCr||0;b.textContent=left?(fr?`OUVRIR · OFFERTE (${fr})`:cr>=CRATE?'OUVRIR · '+crFmt(CRATE):'IL MANQUE '+crFmt(CRATE-cr)):'COMPLET';b.disabled=!left||(!fr&&cr<CRATE);b.className='cta'+(left&&(fr||cr>=CRATE)?' gold':'');$('bGrid').insertAdjacentHTML('beforeend',`<p class="hint crh">Une caisse est offerte toutes les 10 courses terminées${fr?` · <b>${fr} en attente</b>`:` · prochaine dans ${10-((store.rc||0)%10)} course${10-((store.rc||0)%10)>1?'s':''}`}.</p>`);return}
  if(bTab==='upg'){if(!bSel||bSel.tab!=='upg')bSel={tab:'upg',k:UPG[0].k};const u=UPG.find(x=>x.k===bSel.k),l=UP[u.k],mx=l>=u.max,c=mx?0:u.cost[l];
    $('bGrid').innerHTML=UPG.map(v=>{const lv=UP[v.k],m=lv>=v.max;return`<button class="bit up${v.k===bSel.k?' sel':''}${m?' own':''}" data-u="${v.k}"><span class="sw" style="background:${upSw(v.k)}"></span><b>${v.n}</b><u class="fx">${esc(v.fx(lv))}</u><div class="pips">${Array.from({length:v.max},(_,i)=>`<i class="${i<lv?'on':''}"></i>`).join('')}</div><small>${m?'MAX':crFmt(v.cost[lv])}</small></button>`}).join('')+'<p class="hint">Les améliorations comptent en course, en arène et dans le tunnel (pas en ligne).</p>';
    $('bEdit').hidden=true;$('bName').textContent=u.n;$('bInfo').textContent=u.d+' · '+(mx?'niveau maximum':u.fx(l)+' → '+u.fx(l+1));b.textContent=mx?'MAX':cr>=c?'AMÉLIORER · '+crFmt(c):'IL MANQUE '+crFmt(c-cr);b.disabled=mx||cr<c;b.className=mx?'ghost':'cta gold';return}
  if(bTab==='pack'){const dl=dealItem();const cards=[...(dl?[{pk:0,deal:dl}]:[]),...PACKS.map(pk=>({pk}))];
    if(!bSel||bSel.tab!=='pack')bSel={tab:'pack',i:0};const sel=cards[Math.min(bSel.i,cards.length-1)];
    $('bGrid').innerHTML=cards.map((c,i)=>{if(c.deal){const x=c.deal;return`<button class="bit pk deal${i===bSel.i?' sel':''}" data-i="${i}"><span class="sw" style="background:${swFor(x)}"></span><div class="pkt"><b>OFFRE DU JOUR · −40 %</b><small>${esc(x.n)}</small><em><s>${crFmt(x.op)}</s> ${crFmt(x.p)}</em></div></button>`}
      const pk=c.pk,pr=packPrice(pk),done=pr===0;return`<button class="bit pk${i===bSel.i?' sel':''}${done?' own':''}" data-i="${i}" style="--pc:${pk.c}"><span class="sw" style="background:radial-gradient(circle at 35% 30%,#fff9,${pk.c} 50%,#05060e 120%)"></span><div class="pkt"><b>${esc(pk.n.toUpperCase())}</b><small>${pk.it.map(([k,id])=>esc(itemInfo(k,id).n)).join(' · ')}</small><em>${done?'COMPLET':'−30 % · '+crFmt(pr)}</em></div></button>`}).join('');
    if(sel.deal){const x=sel.deal;$('bName').textContent='OFFRE DU JOUR';$('bInfo').textContent=x.n+' · change chaque jour';b.textContent=x.own?'DÉJÀ À TOI':cr>=x.p?'ACHETER · '+crFmt(x.p):'IL MANQUE '+crFmt(x.p-cr);b.disabled=x.own||cr<x.p;b.className='cta gold'}
    else{const pr=packPrice(sel.pk);$('bName').textContent=sel.pk.n.toUpperCase();$('bInfo').textContent='5 objets assortis · équipés d’un coup';b.textContent=pr===0?'ÉQUIPER LE PACK':cr>=pr?'ACHETER · '+crFmt(pr):'IL MANQUE '+crFmt(pr-cr);b.disabled=pr>0&&cr<pr;b.className='cta'+(pr>0?' gold':'')}return}
  const it=bItems();if(!bSel||!it.some(x=>x.kind===bSel.kind))bSel=it.find(x=>x.eq)||it[0];else bSel=it.find(x=>x.id===bSel.id&&x.kind===bSel.kind)||it[0];
  let lastK='';const HD={ugp:'MOTIF DU NÉON',neon:'COULEUR DU NÉON',patc:'COULEUR DU MOTIF',fs:'STYLE DE FLAMME',flame:'COULEUR DES FLAMMES',pat:'MOTIF'};
  $('bGrid').innerHTML=it.map(x=>{const hd=x.kind!==lastK&&(bTab==='pat'||bTab==='flame'||bTab==='neon')?`<div class="bh">${HD[x.kind]}</div>`:'';lastK=x.kind;return hd+`<button class="bit${x.id===bSel.id&&x.kind===bSel.kind?' sel':''}${x.own||!x.p?' own':''}" data-k="${x.kind}" data-id="${x.id}">${x.s?`<i class="sl">${SLOTS[x.s]}</i>`:''}<span class="sw" style="background:${swFor(x)}"></span><b>${esc(x.n)}</b>${x.fx?`<u class="fx">${esc(x.fx)}</u>`:''}<small>${x.eq?'ÉQUIPÉ':x.own||!x.p?'POSSÉDÉ':crFmt(x.p)}</small>${x.own||!x.p?'':'<em>🔒</em>'}</button>`}).join('');
  $('bEdit').hidden=!(bSel.kind==='paint'&&bSel.id==='custom');if(!$('bEdit').hidden)fillEditor();
  $('bName').textContent=bSel.n.toUpperCase();$('bInfo').textContent=(bSel.id==='custom'?'Ta couleur, ta finition, ton dégradé':{paint:'Peinture de la coque',pat:'Motif sur la coque',patc:'Couleur du motif',ugp:'Motif lumineux sous le vaisseau',neon:'Lueur, lignes et motif',flame:'Couleur des flammes et de la traînée',fs:'Forme et effet des flammes',mod:(bSel.fx||'')+' (hors ligne)'}[bSel.kind])+' · visible par tes amis en ligne';
  const own=bSel.own||!bSel.p;b.disabled=false;if(bSel.eq&&bSel.id==='custom'&&bSel.kind==='paint'){b.textContent='ENREGISTRER';b.className='cta'}else if(bSel.eq&&bTab==='mod'){b.textContent='RETIRER';b.className='ghost'}else if(bSel.eq){b.textContent='ÉQUIPÉ';b.disabled=true;b.className='ghost'}else if(own){b.textContent='ÉQUIPER';b.className='cta'}else{b.textContent=cr>=bSel.p?'ACHETER · '+crFmt(bSel.p):'IL MANQUE '+crFmt(bSel.p-cr);b.disabled=cr<bSel.p;b.className='cta gold'}}
function fillEditor(){const cp=(TRY&&TRY.cp)||store.cpaint||CP0;for(const k of['h','s','l','h2'])$('ce_'+k).value=cp[k];$('ce_g').classList.toggle('on',!!cp.g);$('ce_h2w').hidden=!cp.g;document.querySelectorAll('#ce_f button').forEach(b=>b.classList.toggle('on',+b.dataset.f===(cp.f|0)));edPrev(cp)}
function edPrev(cp){const c=new THREE.Color().setHSL(cp.h/360,cp.s/100,cp.l/100);$('ce_sw').style.background=cp.g?`linear-gradient(90deg,hsl(${cp.h2},${cp.s}%,${cp.l}%),#${c.getHexString()})`:'#'+c.getHexString();
  $('ce_s').style.background=`linear-gradient(90deg,hsl(${cp.h},0%,${cp.l}%),hsl(${cp.h},100%,${cp.l}%))`;$('ce_l').style.background=`linear-gradient(90deg,#000,hsl(${cp.h},${cp.s}%,50%),#fff)`;
  const m=player&&player.v.body.children.find(o=>o.material&&o.material.userData&&o.material.userData.U);if(m){const P=customPaint(cp),U=m.material.userData.U;U.uPC.value.set(P.col);U.uPC2.value.set(P.col2||P.col);U.uGr.value=P.col2?1:0;U.uPK.value=.95;U.uPR.value=P.r;U.uPM.value=P.m;U.uPG.value=P.glow;U.uHolo.value=0;U.uAn.value=0}}
function edSet(k,v){const cp={...((TRY&&TRY.cp)||store.cpaint||CP0),[k]:v};TRY={paint:'custom',cp};fillEditor()}
for(const k of['h','s','l','h2'])$('ce_'+k).oninput=e=>edSet(k,+e.target.value);
$('ce_g').onclick=()=>{const cp=(TRY&&TRY.cp)||store.cpaint||CP0;edSet('g',cp.g?0:1)};
$('ce_f').onclick=e=>{const b=e.target.closest('button[data-f]');if(b)edSet('f',+b.dataset.f)};
function lookOf(x){return{paint:{paint:x.id},pat:{pat:x.id},flame:{flame:x.id},neon:{color:x.id},mod:{mod:{s:x.s,id:x.id}},patc:{patc:x.id==='auto'?null:x.id},ugp:{ugp:x.id},fs:{fs:x.id},hfx:{hfx:x.id}}[x.kind]}
function tryLook(x){TRY=x?lookOf(x):null;makeCars();resetCars();showOnlyMe()}
function tryPack(pk){TRY={};for(const[k,id]of pk.it){const l=lookOf(itemInfo(k,id));if(l.mod)TRY.mod=l.mod;else Object.assign(TRY,l)}makeCars();resetCars();showOnlyMe()}
function equipRaw(x){if(x.kind==='ugp')store.ugp=x.id;else if(x.kind==='hfx')store.hfx=x.id;else if(x.kind==='patc')store.patc=x.id==='auto'?null:x.id;else if(x.kind==='fs')store.fstyle=x.id;else if(x.kind==='paint'){store.paint=x.id;if(x.id==='custom'&&TRY&&TRY.cp)store.cpaint={...TRY.cp}}else if(x.kind==='pat')store.pat=x.id;else if(x.kind==='flame')store.flame=x.id;else if(x.kind==='mod'){store.mods={...(store.mods||{}),[x.s]:x.id}}else{opt.color=x.id;store.color=x.id}}
function equip(x){equipRaw(x);save();TRY=null;makeCars();resetCars();showOnlyMe()}
function giveItem(x){setTimeout(()=>{try{if(allItems().filter(i=>i.own&&i.p>0).length>=40)badge('collector')}catch(e){}},50);const k={paint:'paints',pat:'pats',flame:'flames',neon:'neons',mod:'modsOwn',patc:'patcs',ugp:'ugps',fs:'fsts',hfx:'hfxs'}[x.kind];store[k]=[...new Set([...(store[k]||[]),x.id])]}
function cratePool(){return allItems().filter(x=>!x.own&&x.p>0)}
function openCrate(){const pool=cratePool();const fr=(store.freeCr||0)>0;
  if(!pool.length||(!fr&&(store.cr||0)<CRATE)||bSpin)return;if(fr)store.freeCr--;else store.cr-=CRATE;const w=pool.map(x=>1/Math.sqrt(x.p));let r=Math.random()*w.reduce((a,b)=>a+b,0),win=pool[0];for(let i=0;i<pool.length;i++){r-=w[i];if(r<=0){win=pool[i];break}}
  giveItem(win);save();refreshCr();
  const ov=$('bReveal');ov.hidden=false;ov.classList.remove('done');let k=0,t0=performance.now();sfx('roll');
  bSpin=setInterval(()=>{const x=pool[k++%pool.length];$('bRvN').textContent=x.n.toUpperCase();$('bRvP').textContent=crFmt(x.p);if(performance.now()-t0>1600){clearInterval(bSpin);bSpin=null;$('bRvN').textContent=win.n.toUpperCase();$('bRvP').textContent='Valeur '+crFmt(win.p);ov.classList.add('done');sfx('pick');vib(80);
    $('bRvT').textContent=win.p>=600?'OBJET RARE !':'NOUVEAU !';bTab=win.kind;bSel=itemInfo(win.kind,win.id);renderBout();tryLook(bSel)}},90)}
$('bTabs').onclick=e=>{const b=e.target.closest('button[data-t]');if(!b)return;sfx('ui');bTab=b.dataset.t;bSel=null;TRY=null;makeCars();resetCars();showOnlyMe();renderBout();if(bTab==='pack'){const c=PACKS[0];}};
$('bGrid').onclick=e=>{const b=e.target.closest('.bit');if(!b)return;sfx('ui');if(bTab==='upg'){bSel={tab:'upg',k:b.dataset.u};renderBout();return}
  if(bTab==='pack'){bSel={tab:'pack',i:+b.dataset.i};const dl=dealItem(),cards=[...(dl?[{deal:dl}]:[]),...PACKS.map(pk=>({pk}))],c=cards[bSel.i];renderBout();if(c.deal)tryLook(c.deal);else tryPack(c.pk);return}
  const raw=b.dataset.id,kd=b.dataset.k,id=kd==='neon'||(kd==='flame'&&raw==='-1')?+raw:raw;bSel=bItems().find(x=>x.id===id&&x.kind===kd);if(bSel.kind==='paint'&&bSel.id==='custom'){TRY={paint:'custom',cp:{...(store.cpaint||CP0)}};makeCars();resetCars();showOnlyMe();renderBout();return}renderBout();tryLook(bSel)};
$('bBuy').onclick=()=>{const cr=store.cr||0;if(bTab==='crate')return openCrate();if(bTab==='upg'){const u=UPG.find(x=>x.k===bSel.k),l=UP[u.k];if(l>=u.max)return;const c=u.cost[l];if(cr<c)return;store.cr-=c;store.up[u.k]=l+1;save();refreshCr();sfx('shield');if(player)for(let k=0;k<14;k++)emit(true,player.pos.x,player.pos.y+1,player.pos.z,{vx:rnd(-6,6),vy:rnd(1,8),vz:rnd(-6,6),life:.7,s0:1.2,s1:.1,c:k%2?0x00e5ff:0xff2bd6,i:4});neonHit(player.pos,0x00e5ff,1);renderBout();return}
  if(bTab==='pack'){const dl=dealItem(),cards=[...(dl?[{deal:dl}]:[]),...PACKS.map(pk=>({pk}))],c=cards[bSel?bSel.i:0];
    if(c.deal){const x=c.deal;if(x.own||cr<x.p){sfx('wall');return}store.cr-=x.p;giveItem(x);refreshCr();sfx('pick');vib(60);equip(x);renderBout();return}
    const pr=packPrice(c.pk);if(cr<pr){sfx('wall');return}store.cr-=pr;for(const[k,id]of c.pk.it){const x=itemInfo(k,id);giveItem(x);equipRaw(x)}save();refreshCr();sfx(pr?'pick':'ui');if(pr)vib(80);TRY=null;makeCars();resetCars();showOnlyMe();renderBout();if(pr)msg(c.pk.n.toUpperCase()+' DÉBLOQUÉ',1500,false,true);return}
  if(!bSel)return;if(bSel.kind==='paint'&&bSel.id==='custom'&&bSel.eq){if(TRY&&TRY.cp)store.cpaint={...TRY.cp};save();TRY=null;makeCars();resetCars();showOnlyMe();sfx('pick');renderBout();return}if(bSel.eq&&bTab==='mod'){store.mods={...(store.mods||{}),[bSel.s]:null};save();TRY=null;makeCars();resetCars();showOnlyMe();renderBout();return}if(bSel.eq)return;
  if(!(bSel.own||!bSel.p)){if(cr<bSel.p){sfx('wall');return}store.cr-=bSel.p;giveItem(bSel);refreshCr();sfx('pick');vib(60)}else sfx('ui');const keepTry=bSel.id==='custom';equip(bSel);if(keepTry){TRY=null}renderBout()};
$('bRvOk').onclick=()=>{$('bReveal').hidden=true;if(bSel&&!bSel.eq){equip(bSel);renderBout()}};$('bRvNo').onclick=()=>{$('bReveal').hidden=true;TRY=null;makeCars();resetCars();showOnlyMe();renderBout()};
$('goBout').onclick=()=>{sfx('ui');toBout()};
function toShop(){state='shop';ui('shop');shipView=false;showOnlyMe();renderShop();refreshCr()}
function renderShop(){$('shopList').innerHTML=UPG.map(u=>{const l=UP[u.k],mx=l>=u.max,c=mx?0:u.cost[l],ok=!mx&&store.cr>=c;
  return`<div class="upg"><div class="ui"><b>${u.n}</b><small>${u.d}</small><div class="pips">${Array.from({length:u.max},(_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</div><em>${esc(u.fx(l))}${mx?'':` → ${esc(u.fx(l+1))}`}</em></div>
    <button class="${ok?'cta':'ghost'}" data-k="${u.k}" ${ok?'':'disabled'}>${mx?'MAX':crFmt(c)}</button></div>`}).join('')+`<p class="hint">Les améliorations s’appliquent en course, en arène et dans le tunnel (pas en ligne, pour que ce soit équitable).</p>`}
$('shopList').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b||b.disabled)return;const u=UPG.find(x=>x.k===b.dataset.k),l=UP[u.k];if(l>=u.max)return;const c=u.cost[l];if(store.cr<c)return;
  store.cr-=c;store.up[u.k]=l+1;save();refreshCr();renderShop();sfx('shield');for(let k=0;k<14;k++)player&&emit(true,player.pos.x,player.pos.y+1,player.pos.z,{vx:rnd(-6,6),vy:rnd(1,8),vz:rnd(-6,6),life:.7,s0:1.2,s1:.1,c:k%2?0x00e5ff:0xff2bd6,i:4})};
$('gShop').onclick=()=>{sfx('ui');toBout()};$('rkX').onclick=()=>{sfx('ui');$('rkM').hidden=true};$('rkOk').onclick=tryRk;$('rkIn').onkeydown=e=>{if(e.key==='Enter')tryRk()};

// ================= MAIN LOOP =================
let last=performance.now();
let fpsT=0,fpsN=0,lastDraw=0;
function frameLoop(now){requestAnimationFrame(frameLoop);SHT.value=now*.001;if(HSTEX)HSTEX.offset.y=-(now*.0016)%1;if(RBM.size){const h=(now*.00011)%1,pu=.5+.5*Math.sin(now*.005);for(const[m,a]of RBM){if(a==='rb'){m.emissive.setHSL(h,1,.55).multiplyScalar(2.6);m.userData.U.uRim.value.setHSL(h,1,.55)}else{m.emissive.setRGB(.2+.8*pu,.9,1).multiplyScalar(1+2.6*pu);m.userData.U.uRim.value.setRGB(.3+.7*pu,.9,1)}}}if((opt.fps30||LITE)&&now-lastDraw<31)return;lastDraw=now;fpsN++;if(now-fpsT>1000){if(opt.showFps)$('fps').textContent=Math.round(fpsN*1000/(now-fpsT))+' i/s';fpsN=0;fpsT=now}let dt=Math.min(.05,(now-last)/1000);last=now;if(HF.st.length)hfxUpdate(dt);if(dt>0&&(state==='race'||state==='count'||state==='done'))for(const o of obstacles)if(o.spin)for(const r of o.spin)r.rotation.y+=dt*r.userData.sp;if(state==='bout'&&bTab==='hfx'&&player&&player.pos&&dt>0)hfxRun(player,dt);if(paused)dt=0;if(slowMo>0&&dt>0){slowMo-=dt;dt*=.32}
  schedMusic();if(TUN.on&&dt>0)tunnelFrame(dt,now);
  if(state==='count'&&INTRO.t>0){INTRO.t-=dt;$('hud').classList.toggle('intro',INTRO.t>0);$('lights').hidden=INTRO.t>0;if(INTRO.t<=0)$('lights').hidden=false}
  else if(state==='count'){if($('hud').classList.contains('intro'))$('hud').classList.remove('intro');countT-=dt;if(NET.racing&&NET.t0)countT=(NET.t0-Date.now())/1000+.6;const n=Math.ceil(countT-1.4);if(n<lastCount&&n>=0&&n<=4){lastCount=n;$('lights').querySelectorAll('i').forEach((l,i)=>l.className=i<5-n?'r':'');sfx('count')}
    if(countT<=.6){state='race';$('lights').querySelectorAll('i').forEach(l=>l.className='g');setTimeout(()=>{if(state==='race'||state==='done')$('lights').hidden=true},900);msg('GO',800,false,true);sfx('go');startItem(player)}}
  if(cars.length&&(state==='count'||state==='race'||state==='done')&&dt>0){
    if(state==='race'){raceT+=dt;if(NET.racing&&NET.t0)raceT=Math.max(0,(Date.now()-NET.t0)/1000)}
    if(state==='race'&&fireQ&&player.item&&player.roll<=0&&!player.fin){useItem(player);showItem()}
    {const nS=Math.min(3,Math.ceil(dt*60-.05)),hS=dt/nS;for(const c of cars){if(c.remote)continue;const auto=(!c.me||c.fin),inp=auto?(PRIS?(PRIS.ctf?aiCTF:aiPrison)(c,dt):RNG?aiRing(c,dt):ARENA?aiArena(c,dt):aiInput(c,dt)):playerInput();for(let k=0;k<nS;k++)drive(c,hS,inp);if(auto&&!PRIS)(ARENA?aiItemsArena:aiItems)(c,dt)}}if(PRIS&&state==='race')(PRIS.ctf?ctfTick:prisonTick)(dt);if(RNG&&state==='race')ringTick(dt);
    if(SPH&&!PRIS&&!RNG&&state==='race'&&raceT>1){const al=aliveCars();if(al.length<=1||(!NET.on&&player.deaths>=1)){if(!sphEndT)sphEndT=raceT;if(raceT-sphEndT>2.2){state='done';resT=2.6;ranks();msg(al.length===1?(al[0]===player?'DERNIER SURVIVANT !':al[0].name.toUpperCase()+' GAGNE'):'FIN DU COMBAT',2400,false,true);sfx('finish')}}}
    if(ARENA&&!PRIS&&!RNG&&state==='race'&&raceT>=BATTLE_T){state='done';resT=2.6;msg('FIN DU COMBAT',2200,false,true);sfx('finish')}
    fireQ=false;jumpQ=false;
    for(let a=0;a<cars.length;a++)for(let b=a+1;b<cars.length;b++){const A=cars[a],B=cars[b];let ds=ws(B.s-A.s);if(ds>L/2)ds-=L;const dl=B.lat-A.lat;if(Math.abs(ds)<4.2&&Math.abs(dl)<2.4&&Math.abs(A.h-B.h)<1.5){const push=(2.4-Math.abs(dl))/2*Math.sign(dl||1);A.lat-=push;B.lat+=push;if(Math.abs(ds)<3.2){const sg=Math.sign(ds||1);A.s=ws(A.s-sg*.4);B.s=ws(B.s+sg*.4)}const av=(A.spd+B.spd)/2;A.spd=lerp(A.spd,av,.25);B.spd=lerp(B.spd,av,.25);if(A.me||B.me){shake=Math.max(shake,.15);sparks(A.pos,0xff2bd6,3)}}}
    if(!ARENA)for(const c of cars){if(c.me)continue;let rel=ws(c.s-player.s);if(rel>L/2)rel-=L;if(c.prevRel!==undefined&&Math.sign(rel)!==Math.sign(c.prevRel)&&Math.abs(rel)<8&&Math.abs(c.lat-player.lat)<9&&Math.abs(c.spd-player.spd)>6)sfx('pass',clamp(1-Math.abs(c.lat-player.lat)/10,.3,1),clamp((c.lat-player.lat)/7,-1,1));c.prevRel=rel}
    if(NET.on)netTick(dt);updProjs(dt);ranks();
    if(!player.roll&&!!player.item!==$('hSlot').classList.contains('has'))showItem();
    hud(dt);wrongT=!ARENA&&Math.abs(player.dh)>1.3&&state==='race'&&!player.fin?wrongT+dt:0;$('wrong').hidden=wrongT<1;
    if(resT>0){resT-=dt;if(resT<=0)showResults()}
    updEngine()}
  if(cars.length&&!TUN.on)for(const c of cars)drawCar(c,dt,now);
  for(const b of boxes){if(b.t>0){b.t-=dt;if(b.t<=0)b.m.visible=true}if(!b.m.userData.e){b.m.userData.e=1;try{triEdges(b.m)}catch(e){}}b.m.rotation.set(now*.0007+b.ph,now*.0016+b.ph,0);const cc=b.m.children[1];if(cc){cc.rotation.set(-now*.003,now*.0022,0);const ce=b.m.children[3];if(ce)ce.rotation.copy(cc.rotation)}}
  {const t=state==='race'||state==='done'?raceT:now*.001;for(const o of obstacles){if(o.type!=='slide')continue;o.lat=obstLat(o,t);worldAt(o.s,o.lat,0,o.m.position);orientAt(o.s,0,o.m.quaternion)}}if(pitTex)pitTex.offset.y=(now*.0008)%1;if(fieldTex)fieldTex.offset.y=(now*.0009)%1;for(const m of beaconMats)m.color.setRGB(1,.16,.29).multiplyScalar(3+3*(Math.sin(now*.008)>0?1:0));skyMat.uniforms.uTime.value=now*.001;try{gpPoll(dt)}catch(_){}for(const f of ANIM)f(dt,now);
  if(arrowTex)arrowTex.offset.y=(now*.0015)%1;if(barrierTex)barrierTex.offset.y=(now*.0003)%1;
  for(const g of gates){const k=.7+.45*Math.sin(now*.004+g.position.x*.05);for(const ch of g.children)ch.material.color.copy(ch.userData.base).multiplyScalar(k)}
  if(roofLights)roofLights.material.opacity=.6+Math.sin(now*.004)*.4;
  for(const t of traffic){t.ph+=t.sp*dt*6;for(let i=0;i<t.n;i++){const a=t.ph+i/t.n*TAU;t.pos.set([t.cx+Math.cos(a)*t.r,t.y+Math.sin(a*3)*6,t.cz+Math.sin(a)*t.r*.7],i*3)}t.g.attributes.position.needsUpdate=true}
  for(let n=shocks.length-1;n>=0;n--){const s=shocks[n];s.t+=dt;s.m.scale.setScalar(1+s.t*22*s.s);s.m.material.opacity=1-s.t/.4;if(!s.flat)s.m.lookAt(camera.position);if(s.t>.45){scene.remove(s.m);shocks.splice(n,1)}}
  updParts(dt);updFX(dt);boomL.intensity*=Math.exp(-9*dt);shake*=Math.exp(-5*dt);flashA*=Math.exp(-5*dt);$('flash').style.opacity=flashA.toFixed(3);
  if(NET.on&&!NET.racing)netTick(dt);if(!TUN.on)updCam(dt,now);else if(state==='tunnel')updEngine();
  gradePass.uniforms.ca.value=(opt.ca&&player&&(state==='race'||state==='tunnel')&&player.boostT>0?1.1:0)+hitCA;if(!(paused&&pauseDrawn>1)){if(LITE)renderer.render(scene,camera);else composer.render(dt);try{drawMirror()}catch(e){}try{drawHolo()}catch(e){}if(paused)pauseDrawn++}if(!paused)pauseDrawn=0;
  if(opt.q===4&&dt>0&&((state==='race'&&raceT>5)||state==='tunnel')){frameAcc+=dt;frameN++;if(frameAcc>2){const fps=frameN/frameAcc,tgt=opt.fps30?29:58;frameAcc=0;frameN=0;
    if(fps<tgt*.75){lowN++;highN=0}else if(fps>tgt*.95){highN++;lowN=0}else{lowN=0;highN=0}
    const flo=AUTO.lite?.6:1.15;AUTO.slow=(!AUTO.lite&&fps<tgt*.55&&dynPR<=flo+.01)?AUTO.slow+1:0;
    if(AUTO.slow>=4&&!store.liteHint){store.liteHint=1;save();msg('ÇA RAME ? OPTIONS → QUALITÉ → BAS',3200,true)}
    let np=dynPR;if(lowN>=2){lowN=0;prCeil=Math.min(prCeil,dynPR+.05);np=Math.max(flo,dynPR-.15)}else if(highN>=4&&dynPR+.1<=prCeil){np=Math.min(maxPR(),dynPR+.1);highN=0}
    if(Math.abs(np-dynPR)>.01){dynPR=np;renderer.setPixelRatio(dynPR);resize();const sz=renderer.getDrawingBufferSize(new THREE.Vector2());if(smaa)smaa.setSize(sz.x,sz.y)}}}}

// ================= BOOT =================
(async()=>{
  applyOpt();showLd();
  await step('Allumage du ciel',.08,()=>{});await loadWorld(TRACKS.find(t=>t.id===store.trk&&!t.arena)||TRACKS[0],true);try{liteMats(WG)}catch(e){}
  ldLabel='Chargement des vaisseaux';ldB=.5;showLd();shipMats();await loadShips(p=>{ldB=.5+.35*p;showLd()});
  try{const buf=await idbDo('readonly',s=>s.get('ship'));if(buf){await loadCustom(buf,store.crot);addCustomModel()}}catch(_){}if(opt.model===CI&&!custom){opt.model=0;store.model=0;save()}glbUI();
  ldLabel='Pilotes holographiques';ldB=.86;showLd();await preHolo();
  await step('Mise en grille',.9,()=>{makeCars();resetCars();setCarsVisible(false)});
  state='title';updCam(0,0);prewarm();ldB=1;ldLabel='Prêt';showLd();requestAnimationFrame(frameLoop);
  $('tap').hidden=false;$('loader').classList.add('ready');
  const go=()=>{initAudio();try{screen.orientation?.lock?.('landscape').catch(()=>{})}catch(_){}$('loader').classList.add('out');setTimeout(()=>$('loader').hidden=true,600);toMain();{const jc=(new URLSearchParams(location.search).get('join')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);if(jc.length===4){try{history.replaceState(null,'',location.pathname)}catch(_){}setTimeout(()=>{$('goOnline').click();$('code').value=jc;if(nickOk(store.nick||''))netJoin(jc,false);else{netMsg('Choisis ton pseudo puis touche REJOINDRE pour entrer dans la partie '+jc+'.');$('nick').focus()}},400)}}
    if(coarse){const d=document.documentElement;try{const p=(d.requestFullscreen||d.webkitRequestFullscreen)?.call(d);p&&p.catch&&p.catch(()=>{});screen.orientation?.lock?.('landscape').catch(()=>{})}catch(_){}}};
  $('loader').addEventListener('click',go,{once:true});addEventListener('keydown',function k(){removeEventListener('keydown',k);if(state==='title')go()});
  window.__rr={get track(){return track},get loop(){return musicSrc&&[musicSrc.loopStart,musicSrc.loopEnd,musicSrc.buffer.duration,musicSrc.buffer.sampleRate]},get state(){return state},cars,startRace,scene,camera,renderer,toGarage,frame,get player(){return player}};
})();
