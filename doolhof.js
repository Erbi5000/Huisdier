// ===== HET DOOLHOF =====
// Een klein 3D-spel voor tussendoor: je dier zoekt de weg langs lekkere hapjes naar zijn maatje of zijn huisje.
// Konijn: heggen in de tuin. Cavia: houten planken. Rat: karton. Hamster: gangen onder de grond.
// three.js (lib/, MIT) wordt pas geladen als je het spel voor het eerst opent.
const DOOL = {laadt:null, r:null, tex:{}, stuk:false};
const DTHEMA = {
  konijn:{vloer:['v_gras', .42], dik:.30, h:.50, kleur:0xffffff, uv:1.15, muur:'d_heg', lucht:0x9db98a, rand:0x6d9a4a, poot:'rgba(28,52,14,', ruis:.95},
  cavia:{vloer:['d_snippers', .62], dik:.11, h:.42, uv:1, muur:'d_hout', nm:1, lucht:0x9a7a55, poot:'rgba(70,42,16,', ruis:.7},
  rat:{vloer:['d_snippers', .62], dik:.10, h:.44, uv:.8, muur:'d_karton', lucht:0x8a7058, poot:'rgba(70,42,16,', ruis:.92},
  hamster:{vloer:['d_aarde', .5], dik:.34, h:.52, uv:.62, muur:'d_aarde', nm:1, lucht:0x3a2a1e, poot:'rgba(26,13,5,', ruis:1}
};
const DOOLWEET = {
  konijn:'Wilde konijnen graven zelf een doolhof: een burcht met lange gangen en meerdere uitgangen. Zo kunnen ze altijd wegkomen.',
  cavia:'Wilde cavia\'s maken vaste paadjes door het hoge gras. Daar lopen ze achter elkaar aan, van schuilplek naar schuilplek.',
  rat:'Ratten onthouden een route heel goed. Onderzoekers gebruiken al meer dan honderd jaar doolhoven om te kijken hoe ratten leren.',
  hamster:'Een wilde hamster graaft gangen met aparte kamers: een om te slapen, een voor de voorraad en een als wc.'
};
const DRI = [[0,-1],[1,0],[0,1],[-1,0]];   // noord, oost, zuid, west (kolom, rij)

function doolLaad(){
  if(window.THREE) return Promise.resolve(true);
  return DOOL.laadt = DOOL.laadt || new Promise(ja => { const s = document.createElement('script'); s.src = 'lib/three.min.js'; s.onload = () => ja(!!window.THREE); s.onerror = () => { DOOL.laadt = null; s.remove(); ja(false); }; document.head.append(s); });
}
function doolKan(){
  if(DOOL.stuk) return false; if(DOOL.r) return true;
  try{
    const cv = document.createElement('canvas'), r = new THREE.WebGLRenderer({canvas:cv, antialias:true, powerPreference:'high-performance'});
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); DOOL.r = null; DOOL.tex = {}; if(doolhof.nu && !doolhof.nu.af) doolhof.nu.stop(); });
    DOOL.r = r; return true;
  }catch(_){ DOOL.stuk = true; return false; }
}
function doolTex(n, kleur=true, tegel=true){
  if(DOOL.tex[n]) return DOOL.tex[n]; const t = new THREE.TextureLoader().load(`art/${n}.webp`); if(kleur) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, DOOL.r.capabilities.getMaxAnisotropy()); if(tegel) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return DOOL.tex[n] = t;
}

// ---------- het doolhof bedenken ----------
const doolMaat = n => [[4,5],[4,6],[5,6],[5,7],[6,7],[6,8],[7,9],[7,10],[8,10],[8,11]][Math.min(9, n - 1)];
function doolMaak(niveau){
  const [K, R] = doolMaat(niveau), open = Array.from({length:R}, () => Array(K).fill(0)), nr = (k, r) => r*K + k, start = [Math.floor(Math.random()*K), R - 1], gezien = new Set([nr(...start)]), pad = [start];
  const gat = (k, r, d) => { open[r][k] |= 1 << d; open[r + DRI[d][1]][k + DRI[d][0]] |= 1 << (d + 2)%4; }, binnen = (k, r) => k >= 0 && r >= 0 && k < K && r < R;
  while(pad.length){ const [k, r] = pad[pad.length - 1], kan = [0,1,2,3].filter(d => binnen(k + DRI[d][0], r + DRI[d][1]) && !gezien.has(nr(k + DRI[d][0], r + DRI[d][1]))); if(!kan.length){ pad.pop(); continue; } const d = kan[Math.floor(Math.random()*kan.length)], n = [k + DRI[d][0], r + DRI[d][1]]; gat(k, r, d); gezien.add(nr(...n)); pad.push(n); }
  const m = {K, R, open, start, nr, wegen:(k, r) => [0,1,2,3].filter(d => open[r][k] >> d & 1)};
  // kortste weg van een vakje naar alle andere
  m.zoek = van => { const af = Array(K*R).fill(-1), via = Array(K*R).fill(-1), rij = [van]; af[nr(...van)] = 0; for(const [k, r] of rij) for(const d of m.wegen(k, r)){ const q = [k + DRI[d][0], r + DRI[d][1]], i = nr(...q); if(af[i] < 0){ af[i] = af[nr(k, r)] + 1; via[i] = nr(k, r); rij.push(q); } } return {af, via}; };
  const {af} = m.zoek(start); let ver = 0; af.forEach((a, i) => { if(a > af[ver]) ver = i; }); m.eind = [ver % K, Math.floor(ver/K)];
  // hapjes: goede verspreid, verkeerde alleen in doodlopende gangetjes, zodat je er nooit langs moet
  const goed = Object.keys(ETEN).filter(k => ETEN[k].per[S.soort][0] === 'goed'), fout = Object.keys(ETEN).filter(k => ETEN[k].per[S.soort][0] === 'fout'), hus = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const vakken = hus([...Array(K*R).keys()].filter(i => i !== ver && af[i] > 1)), dood = vakken.filter(i => m.wegen(i % K, Math.floor(i/K)).length === 1), ng = Math.min(6, 2 + Math.floor((niveau + 1)/2)), nf = Math.min(4, 1 + Math.floor(niveau/3), Math.max(0, dood.length - 1));
  m.hap = []; const F = dood.slice(0, nf); F.forEach((i, j) => m.hap.push({i, id:hus(fout)[j % fout.length], goed:false}));
  const ruim = []; for(const i of [...dood.slice(nf), ...vakken.filter(i => !dood.includes(i))]){ if(ruim.length >= ng) break; if(ruim.every(j => Math.abs(i % K - j % K) + Math.abs(Math.floor(i/K) - Math.floor(j/K)) > 1)) ruim.push(i); }
  ruim.forEach((i, j) => m.hap.push({i, id:goed[(j + niveau) % goed.length], goed:true}));
  return m;
}

// ---------- de wereld bouwen ----------
function doolWereld(m, dieren, wit, avond){
  const T = THREE, th = DTHEMA[S.soort], R = DOOL.r, scene = new T.Scene(), weg = [], K = m.K, RR = m.R, X = k => k - (K-1)/2, Z = r => r - (RR-1)/2, grot = S.soort === 'hamster', heg = S.soort === 'konijn';
  const bij = x => { weg.push(x); return x; }, doek = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; }, ctex = c => { const t = bij(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; return t; };
  const lucht = new T.Color(avond && !grot ? 0x1c2436 : wit ? 0xc9d6e6 : th.lucht); scene.background = lucht; scene.fog = new T.Fog(lucht, 9, 24);
  // licht
  const zon = new T.DirectionalLight(grot ? 0xffe6c8 : avond ? 0x8fa8e8 : wit ? 0xfff0dc : 0xffe6bf, grot ? 1.9 : avond ? 1.1 : wit ? 2.3 : 3.1), hem = new T.HemisphereLight(grot ? 0xffe9d2 : avond ? 0x5a70b0 : 0xdcebff, grot ? 0x7a5a40 : wit ? 0xdfe8f5 : 0x8a6a45, grot ? 1.5 : avond ? .9 : wit ? 1.5 : 1.35);
  const straal = Math.hypot(K, RR)/2 + 1; zon.position.set(-straal*.75, straal*1.35, straal*.62); zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048); zon.shadow.bias = -.0006; zon.shadow.normalBias = .02; zon.shadow.radius = 3; Object.assign(zon.shadow.camera, {left:-straal, right:straal, top:straal, bottom:-straal, near:.1, far:straal*4}); scene.add(zon, hem); bij(zon.shadow);
  const lamp = new T.PointLight(grot ? 0xffd9a6 : 0xffb766, grot ? 5 : avond ? 4.5 : 0, grot ? 5.5 : 4.5, 1.6); if(grot || avond) scene.add(lamp);
  // vloer
  const vb = K + 18, vh = RR + 18, vg = bij(new T.PlaneGeometry(vb, vh)); vg.rotateX(-Math.PI/2); const vp = vg.attributes.position, vu = vg.attributes.uv; for(let i=0;i<vp.count;i++) vu.setXY(i, vp.getX(i)*th.vloer[1], -vp.getZ(i)*th.vloer[1]);
  const vn = wit ? 'v_sneeuw' : th.vloer[0], vmat = bij(new T.MeshStandardMaterial({map:doolTex(vn), roughness:wit ? .8 : 1, color:grot ? 0xc9b7a4 : wit ? 0xf4f7ff : 0xffffff})); if(/^d_/.test(vn)){ vmat.normalMap = doolTex(vn + '_n', false); vmat.normalScale.set(.9, .9); }
  const vloer = new T.Mesh(vg, vmat); vloer.receiveShadow = true; scene.add(vloer);
  // muren: aaneengesloten stukken samen als een muur
  const lijnen = [], H = (k, j) => j === 0 || j === RR || !(m.open[j][k] & 1), V = (j, r) => j === 0 || j === K || !(m.open[r][j] & 8);
  for(let j=0;j<=RR;j++) for(let k=0;k<K;k++) if(H(k, j)){ let e = k; while(e + 1 < K && H(e + 1, j)) e++; lijnen.push([k - K/2, j - RR/2, e + 1 - K/2, j - RR/2]); k = e; }
  for(let j=0;j<=K;j++) for(let r=0;r<RR;r++) if(V(j, r)){ let e = r; while(e + 1 < RR && V(j, e + 1)) e++; lijnen.push([j - K/2, r - RR/2, j - K/2, e + 1 - RR/2]); r = e; }
  const golf = (x, y, z) => Math.sin(x*7.3 + z*3.1)*.5 + Math.sin(z*8.7 - x*2.3 + y*5)*.5 + Math.sin(x*17 + y*11)*.3 + Math.sin(z*19 - y*9)*.3, delen = [], toppen = [];
  lijnen.forEach(([x0, z0, x1, z1]) => {
    const l = Math.hypot(x1 - x0, z1 - z0), hor = z0 === z1, h = th.h - (hor ? 0 : .006), lang = l + th.dik - (hor ? 0 : .004), bol = grot || heg;
    let g = bol ? new T.BoxGeometry(lang, h, th.dik, Math.ceil(l*7), 5, 4) : new T.RoundedBoxGeometry(lang, h, th.dik, 2, S.soort === 'rat' ? .008 : .022); if(!hor) g.rotateY(Math.PI/2); g.translate((x0 + x1)/2, h/2, (z0 + z1)/2);
    const p = g.attributes.position, mx = (x0 + x1)/2, mz = (z0 + z1)/2;
    if(bol) for(let i=0;i<p.count;i++){ let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = y/h, bolt = Math.sqrt(Math.max(0, 1 - Math.max(0, (f - .45)/.55)**2*.62)), n = golf(x, y, z)*(grot ? .035 : .018)*Math.min(1, f*4 + .25); if(hor) z = mz + (z - mz)*(bolt*(1 + (1 - f)*.12) + n*3); else x = mx + (x - mx)*(bolt*(1 + (1 - f)*.12) + n*3); p.setXYZ(i, x, y + n*(f > .5 ? 1 : 0), z); }
    if(bol) g.computeVertexNormals(); const nn = g.attributes.normal, u = g.attributes.uv; for(let i=0;i<p.count;i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(nn.getX(i)), ay = Math.abs(nn.getY(i)), az = Math.abs(nn.getZ(i)), s = th.uv; if(ay > ax && ay > az) u.setXY(i, (hor ? x : z)*s, (hor ? z : x)*s + .2); else u.setXY(i, (ax > az ? z : x)*s, y/(bol ? 1/s : th.h)); }
    delen.push(g.index ? g.toNonIndexed() : g);
    if(S.soort === 'rat'){ const b = th.dik*.84, tg = new T.PlaneGeometry(lang - .012, b); tg.rotateX(-Math.PI/2); if(!hor) tg.rotateY(Math.PI/2); tg.translate(mx, h + .003, mz); const tu = tg.attributes.uv; for(let i=0;i<tu.count;i++) tu.setX(i, tu.getX(i)*lang*1.6); toppen.push(tg); }
  });
  const muur = (l, mat, schaduw=true) => { const g = bij(T.mergeGeometries(l)); l.forEach(x => x.dispose()); const q = new T.Mesh(g, bij(mat)); q.castShadow = schaduw; q.receiveShadow = true; scene.add(q); return q; };
  const mm = new T.MeshStandardMaterial({map:doolTex(th.muur), roughness:th.ruis, color:heg ? 0x9fb58a : grot ? 0xffffff : 0xffffff}); if(th.nm){ mm.normalMap = doolTex(th.muur + '_n', false); mm.normalScale.set(grot ? 1.4 : .8, grot ? 1.4 : .8); } muur(delen, mm); if(toppen.length) muur(toppen, new T.MeshStandardMaterial({map:doolTex('d_golf'), roughness:1}), false);
  const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), E = new T.Euler(), G = new T.Vector3(), rn = (a, b) => a + Math.random()*(b - a);
  if(S.soort === 'cavia'){   // ronde paaltjes op de hoeken
    const punt = new Set(); lijnen.forEach(([a, b, c, d]) => { punt.add(a + ',' + b); punt.add(c + ',' + d); }); const g = bij(new T.CylinderGeometry(.095, .1, th.h + .07, 14)), q = new T.InstancedMesh(g, bij(new T.MeshStandardMaterial({map:doolTex('d_hout'), color:0xd9b48c, roughness:.7})), punt.size); [...punt].forEach((s, i) => { const [x, z] = s.split(',').map(Number); M.makeTranslation(x, (th.h + .07)/2, z); q.setMatrixAt(i, M); }); q.castShadow = q.receiveShadow = true; scene.add(q); bij(q); }
  if(heg){   // losse takjes met blaadjes: maakt de heg rafelig en zacht
    const tot = lijnen.reduce((a, [x0, z0, x1, z1]) => a + Math.hypot(x1 - x0, z1 - z0), 0), n = Math.round(Math.min(5200, tot*46)), g = bij(new T.PlaneGeometry(1, 1)), q = new T.InstancedMesh(g, bij(new T.MeshLambertMaterial({map:doolTex('d_blad', true, false), alphaTest:.45, side:T.DoubleSide})), n), kl = new T.Color(); let i = 0;
    for(const [x0, z0, x1, z1] of lijnen){ const l = Math.hypot(x1 - x0, z1 - z0), hor = z0 === z1; for(let j=0; j<Math.round(l*46) && i<n; j++){ const t = rn(-.1, l + .1), boven = Math.random() < .55, kant = Math.random() < .5 ? -1 : 1, af = boven ? rn(-.13, .13) : kant*(th.dik/2 + rn(-.02, .03)), y = boven ? th.h + rn(-.05, .03) : rn(.06, th.h);
        P.set(hor ? x0 + t : x0 + af, y, hor ? z0 + af : z0 + t); if(boven) E.set(-Math.PI/2 + rn(-.6, .6), rn(-.6, .6), rn(0, 6)); else E.set(rn(-.5, .3), (hor ? (kant > 0 ? 0 : Math.PI) : kant*Math.PI/2) + rn(-.5, .5), rn(0, 6)); Q.setFromEuler(E); G.setScalar(rn(.18, .32)); M.compose(P, Q, G); q.setMatrixAt(i, M); const s = wit && boven && Math.random() < .8; kl.setRGB(s ? 2.6 : rn(.62, 1.1), s ? 2.3 : rn(.8, 1.15), s ? 4.6 : rn(.5, .85)); q.setColorAt(i++, kl); } }
    q.count = i; q.receiveShadow = true; scene.add(q); bij(q);
    if(wit){ const l = lijnen.map(([x0, z0, x1, z1]) => { const lg = Math.hypot(x1 - x0, z1 - z0), hor = z0 === z1, g = new T.BoxGeometry(lg + .24, .10, .25, Math.ceil(lg*8), 3, 4); if(!hor) g.rotateY(Math.PI/2); g.translate((x0 + x1)/2, th.h + (hor ? .02 : .014), (z0 + z1)/2); const p = g.attributes.position; for(let i=0;i<p.count;i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = (hor ? z - z0 : x - x0)/.125; p.setY(i, y - Math.abs(d)**2.4*.045 + golf(x*1.3, 0, z*1.3)*.012); } g.computeVertexNormals(); return g.toNonIndexed(); }); muur(l, new T.MeshStandardMaterial({color:0xf3f7ff, roughness:.75})); } }
  // zachte schaduw onder aan de muren
  const PX = 40, ac = doek((K + 2)*PX, (RR + 2)*PX), a = ac.getContext('2d'); a.lineCap = 'round'; a.lineWidth = (th.dik + .1)*PX; a.strokeStyle = '#000'; a.beginPath(); lijnen.forEach(([x0, z0, x1, z1]) => { a.moveTo((x0 + K/2 + 1)*PX, (z0 + RR/2 + 1)*PX); a.lineTo((x1 + K/2 + 1)*PX, (z1 + RR/2 + 1)*PX); }); a.stroke();
  const klein = doek(Math.round(ac.width/9), Math.round(ac.height/9)), kc = klein.getContext('2d'); kc.imageSmoothingQuality = 'high'; kc.drawImage(ac, 0, 0, klein.width, klein.height); a.clearRect(0, 0, ac.width, ac.height); a.imageSmoothingQuality = 'high'; a.drawImage(klein, 0, 0, ac.width, ac.height);
  const plat = (tex, y, o) => { const g = bij(new T.PlaneGeometry(K + 2, RR + 2)); g.rotateX(-Math.PI/2); const q = new T.Mesh(g, bij(new T.MeshBasicMaterial({map:tex, transparent:true, depthWrite:false, opacity:o}))); q.position.y = y; scene.add(q); return q; };
  plat(ctex(ac), .006, wit ? .34 : grot ? .85 : .62).renderOrder = 1;
  const sc = doek((K + 2)*PX, (RR + 2)*PX), spoorT = ctex(sc), sp = sc.getContext('2d'); plat(spoorT, .009, wit ? .5 : .42).renderOrder = 2;
  // platte beelden (dieren, hapjes): staan iets achterover en zijn daardoor in beeld even hoog als op de foto
  const KANTEL = -.36, REK = 1.24, vlek = (() => { const c = doek(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.5, 'rgba(0,0,0,.36)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return ctex(c); })();
  const schaduw = (b, d) => { const g = bij(new T.PlaneGeometry(b, d)); g.rotateX(-Math.PI/2); const q = new T.Mesh(g, bij(new T.MeshBasicMaterial({map:vlek, transparent:true, depthWrite:false, opacity:.7}))); q.renderOrder = 3; scene.add(q); return q; };
  const tint = new T.Color(avond && !grot ? 0x9fb0dc : grot ? 0xffe2bf : 0xffffff);
  const beeld = (tex, b, h, voet, pre) => { const g = bij(new T.PlaneGeometry(b, h*REK)); g.translate(0, (h/2 - voet)*REK, 0); const mt = bij(new T.MeshBasicMaterial({map:tex, transparent:true, color:tint, depthWrite:false, premultipliedAlpha:!!pre, toneMapped:false, fog:false})), q = new T.Mesh(g, mt); q.rotation.x = KANTEL; q.renderOrder = 6; scene.add(q); return q; };
  const BW = 440, BH = 380, BD = 230, BV = 330;   // tekenvel van een dier: breedte, hoogte, dier zelf, voeten
  const dier = (d, b) => { const c = doek(BW, BH), t = ctex(c); t.premultiplyAlpha = true; const q = beeld(t, b*BW/BD, b*BH/BD, b*(BH - BV)/BD, true), lijf = new Lijf(S.soort), src = dierImg(S.soort, d.kleur, 'zit'), vel = {c:c.getContext('2d'), r:1}, sch = schaduw(b*1.12, .36);
    return {q, lijf, sch, b, flip:false, x:0, z:0, teken(){ vel.c.clearRect(0, 0, BW, BH); tekenDier(vel, src, lijf, BW/2, BV, BD, this.flip); t.needsUpdate = true; q.position.set(this.x, 0, this.z + .06); sch.position.set(this.x, .013, this.z + .03); sch.material.opacity = .7*(1 - lijf.st.til*.7); }}; };
  const gloed = (() => { const c = doek(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 8, 64, 64, 62); g.addColorStop(0, 'rgba(255,236,170,.75)'); g.addColorStop(.55, 'rgba(255,214,120,.32)'); g.addColorStop(1, 'rgba(255,200,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return ctex(c); })();
  const lichtje = (b, o, orde=4) => { const g = bij(new T.PlaneGeometry(b, b)); g.rotateX(-Math.PI/2); const q = new T.Mesh(g, bij(new T.MeshBasicMaterial({map:gloed, transparent:true, depthWrite:false, opacity:o, toneMapped:false, blending:wit ? 1 : T.AdditiveBlending}))); q.renderOrder = orde; q.position.y = .016; scene.add(q); return q; };
  const foto = (src, b, x, z) => { const im = beeldje(src), t = bij(new T.CanvasTexture(doek(4, 4))); t.colorSpace = T.SRGBColorSpace; t.premultiplyAlpha = true; const q = beeld(t, b, b, 0, true); q.position.set(x, 0, z); q.visible = false; const zet = () => { const v = im.naturalHeight/im.naturalWidth, c = doek(256, Math.round(256*v)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); t.dispose(); t.image = c; t.needsUpdate = true; q.scale.y = v; q.visible = true; }; if(goedBeeld(im)) zet(); else im.addEventListener('load', zet, {once:true}); return q; };
  m.hap.forEach(h => { h.x = X(h.i % K); h.z = Z(Math.floor(h.i/K)); h.sch = schaduw(.42, .26); h.sch.position.set(h.x, .013, h.z + .08); h.q = foto(`art/e_${h.id}.webp`, .44, h.x, h.z + .08); h.g = lichtje(.95, .5); h.g.position.set(h.x, .016, h.z + .05); });
  // zwevend stof, vuurvliegjes of sneeuw
  const nd = wit ? 170 : 46, dg = bij(new T.PlaneGeometry(1, 1)), stof = new T.InstancedMesh(dg, bij(new T.MeshBasicMaterial({map:wit ? (() => { const c = doek(32, 32), x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return ctex(c); })() : gloed, transparent:true, depthWrite:false, opacity:wit ? .9 : .5, toneMapped:false, blending:wit ? 1 : T.AdditiveBlending, fog:false})), nd), sd = Array.from({length:nd}, () => ({x:rn(-4, 4), y:rn(.2, 3.2), z:rn(-5, 4), f:rn(0, 7), s:wit ? rn(.018, .045) : rn(.02, .05)})); stof.frustumCulled = false; stof.renderOrder = 9; scene.add(stof); bij(stof);
  const cam = new T.PerspectiveCamera(36, 1, .1, 60), helling = 1.0, doel = {x:0, z:0, a:20};
  R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; let frames = 0;
  return {scene, cam, X, Z, lamp, dier, foto, lichtje, beeld, doek, ctex, tint,
    poot(x, z, dx, dz, s){ const px = (x + K/2 + 1)*PX, pz = (z + RR/2 + 1)*PX; sp.save(); sp.translate(px - dz*s*3.4, pz + dx*s*3.4); sp.rotate(Math.atan2(dz, dx) + Math.PI/2); sp.fillStyle = (wit ? 'rgba(70,96,140,' : th.poot) + '.55)'; sp.beginPath(); sp.ellipse(0, 1.2, 1.5, 1.9, 0, 0, 7); for(const q of [-1.7, 0, 1.7]){ sp.moveTo(q + .7, -1.7 - (q ? 0 : .7)); sp.arc(q, -1.7 - (q ? 0 : .7), .75, 0, 7); } sp.fill(); sp.restore(); spoorT.needsUpdate = true; },
    kijk(x, z, boven, dt, W, H){ const f = Math.tan(cam.fov*Math.PI/360), as = W/H, nab = Math.max(3.05/(2*f*as), 3.7/(2*f)), hel = boven ? 1.32 : helling, heel = Math.max((K + 1.1)/(2*f*as), (RR + 1.6)/(2*f*.80)), a = boven ? heel : Math.min(nab, heel); if(boven){ x = 0; z = RR*.02; } else { const bx = Math.max(0, K/2 + .35 - f*as*nab), hv = f*nab/Math.sin(hel), bz = Math.max(0, RR/2 + .8 - hv); x = clamp(x, -bx, bx); z = clamp(z + .1, -bz, bz + .35); }
      const e = dt ? 1 - Math.exp(-dt*(boven ? 3.2 : 4.2)) : 1; doel.x += (x - doel.x)*e; doel.z += (z - doel.z)*e; doel.a += (a - doel.a)*e; doel.h = doel.h === undefined ? hel : doel.h + (hel - doel.h)*e; cam.aspect = as; cam.position.set(doel.x, Math.sin(doel.h)*doel.a, doel.z + Math.cos(doel.h)*doel.a); cam.lookAt(doel.x, 0, doel.z); scene.fog.near = doel.a*1.05; scene.fog.far = doel.a*1.05 + 16; cam.updateProjectionMatrix(); },
    teken(t, dt){ sd.forEach((q, i) => { if(wit){ q.y -= dt*.55; q.x += Math.sin(t + q.f)*dt*.16; if(q.y < 0) q.y = 3.2; } else { q.x += Math.sin(t*.5 + q.f)*dt*.10; q.y += Math.cos(t*.4 + q.f*2)*dt*.06; } P.set(doel.x + q.x, q.y, doel.z + q.z); G.setScalar(q.s*(wit ? 1 : .6 + .4*Math.sin(t*1.7 + q.f*3))); M.compose(P, cam.quaternion, G); stof.setMatrixAt(i, M); }); stof.instanceMatrix.needsUpdate = true; if(frames++ < 40 || frames % 120 === 0) R.shadowMap.needsUpdate = true; R.render(scene, cam); },
    scherm(x, y, z, W, H){ const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1)/2*W, (1 - v.y)/2*H]; },
    weg(){ weg.forEach(q => q.dispose && q.dispose()); }};
}

// ---------- spelen ----------
async function doolhof(niveau){
  if(isH() && S.fase === 'dag') return wakker();
  if(doolhof.bezig) return; doolhof.bezig = true; const s0 = S; $('#dlg').hidden = true; if(!window.THREE) toast('Het doolhof wordt gebouwd…');
  const kan = await doolLaad() && doolKan(); doolhof.bezig = false; if(S !== s0 || !$('#sSpel').classList.contains('on')) return;
  if(!kan) return dlg(`<h2>Doolhof</h2>${expert('Het doolhof kan op dit toestel nu niet worden getekend. Heb je wel internet? Probeer het anders later nog eens.','warn')}${ok()}`);
  const N = niveau || Math.max(1, (S.best && S.best.dool || 0) + 1), m = doolMaak(N), i = S.dieren.length > 1 && Math.random() < .5 ? 1 : 0, held = S.dieren[i], maat = S.dieren[1 - i], naam = esc(held.naam), wit = S.soort === 'konijn' && SEIZOEN.sneeuw(), avond = S.fase === 'avond';
  const sp = spelStart(`Doolhof ${N}`, `<div class="spelknoppen"><button class="btn ghost" id="doBoven">Van boven</button><button class="btn ghost" id="doRuik">Ruiken</button></div>`), R = DOOL.r, cv = R.domElement; sp.cv.style.display = 'none'; sp.el.insertBefore(cv, sp.cv); sp.el.classList.add('dool');
  const w = doolWereld(m, S.dieren, wit, avond), B = {konijn:.70, cavia:.66, rat:.80, hamster:.52}[S.soort], ik = w.dier(held, B); ik.x = w.X(m.start[0]); ik.z = w.Z(m.start[1]);
  let vriend = null; const ex = w.X(m.eind[0]), ez = w.Z(m.eind[1]), eindG = w.lichtje(1.25, .9); eindG.position.set(ex, .015, ez); if(maat && m.K){ vriend = w.dier(maat, B); vriend.x = ex; vriend.z = ez; vriend.flip = Math.random() < .5; } else w.foto('art/i_hamsterhuis.webp', .74, ex, ez);
  const st = {vak:[...m.start], dir:-1, prog:0, wil:-1, vast:-1, t:0, stappen:0, over:2.4, boven:true, klaar:false, geur:0, geurL:[], af:0, spat:[], mis:[], pootN:0, stil:0}, goedN = m.hap.filter(h => h.goed).length, snel = {konijn:2.7, cavia:2.3, rat:2.9, hamster:2.4}[S.soort];
  const kort = m.zoek(m.start), stand = () => sp.stand.innerHTML = m.hap.filter(h => h.goed).map(h => `<img src="art/e_${h.id}.webp" alt="" class="${h.op ? 'ja' : ''}">`).join('');
  stand(); const doelT = vriend ? esc(maat.naam) : 'zijn huisje'; sp.zeg(`Zoek ${goedN} gezonde hapjes en ga dan naar ${doelT}`, 4200);
  // geurspoor: lichtjes op de grond
  const geur = Array.from({length:18}, () => { const q = w.lichtje(.34, 0, 5); q.position.y = .02; return q; }), hartT = (() => { const c = w.doek(64, 64), x = c.getContext('2d'); x.fillStyle = '#ef5a78'; x.beginPath(); x.moveTo(32, 56); x.bezierCurveTo(4, 34, 6, 10, 22, 10); x.bezierCurveTo(29, 10, 32, 16, 32, 20); x.bezierCurveTo(32, 16, 35, 10, 42, 10); x.bezierCurveTo(58, 10, 60, 34, 32, 56); x.fill(); const t = w.ctex(c); t.premultiplyAlpha = true; return t; })(), harten = Array.from({length:9}, () => { const q = w.beeld(hartT, .2, .2, .1, true); q.renderOrder = 8; q.visible = false; return q; });
  const maatZet = () => { R.setPixelRatio(Math.min(devicePixelRatio || 1, st.zuinig ? 1.25 : 2)); R.setSize(sp.W, sp.H, false); w.kijk(ik.x, ik.z, st.boven, 0, sp.W, sp.H); }; sp.maat = maatZet; maatZet();
  const hapIn = (k, r) => m.hap.find(h => !h.op && h.i === m.nr(k, r)), kanOp = d => d >= 0 && m.open[st.vak[1]][st.vak[0]] >> d & 1;
  const ga = d => { st.dir = d; st.prog = 0; if(d === 1) ik.flip = false; if(d === 3) ik.flip = true; };
  function aan(){   // in een vakje aangekomen
    st.stappen++; const [k, r] = st.vak, h = hapIn(k, r);
    if(h){ h.op = true; h.t = 0; h.g.visible = false; if(h.goed){ klank('hap'); ik.lijf.kauwt = 1; setTimeout(() => ik.lijf.kauwt = 0, 650); stand(); const nog = m.hap.filter(x => x.goed && !x.op).length; sp.zeg(nog ? `Lekker! Nog ${nog}` : `Alles gevonden! Nu naar ${doelT}`, 1800); } else { klank('fout'); ik.lijf.schrik(); st.mis.push(h.id); sp.zeg(`<b>${ETEN[h.id].naam}</b>: ${ETEN[h.id].per[S.soort][1]}`, 3600); st.dir = -1; st.wil = -1; return; } }
    if(k === m.eind[0] && r === m.eind[1]){ const nog = m.hap.filter(x => x.goed && !x.op).length; if(!nog) return feest(); sp.zeg(`Je bent er al, maar er ${nog > 1 ? `liggen nog ${nog} hapjes` : 'ligt nog 1 hapje'}!`, 2600); }
    const kwam = (st.dir + 2) % 4, L = m.wegen(k, r), wil = st.wil >= 0 ? st.wil : st.vast; if(kanOp(wil) && !(wil === kwam && st.wil < 0)){ st.wil = -1; return ga(wil); }
    const door = L.filter(d => d !== kwam); if(door.length === 1 && !(k === m.eind[0] && r === m.eind[1])){ const h2 = hapIn(k + DRI[door[0]][0], r + DRI[door[0]][1]); if(!h2 || h2.goed) return ga(door[0]); sp.zeg('Hmm, wat ligt daar? Is dat wel gezond?', 2200); }
    st.dir = -1;
  }
  function stuur(d){ if(st.klaar || st.over > 0){ st.over = Math.min(st.over, .01); } st.wil = d; st.stil = 0; if(st.klaar) return; if(st.dir >= 0 && d === (st.dir + 2) % 4){ st.vak = [st.vak[0] + DRI[st.dir][0], st.vak[1] + DRI[st.dir][1]]; const p = 1 - st.prog; ga(d); st.prog = p; st.wil = -1; } else if(st.dir < 0){ if(kanOp(d)){ st.wil = -1; ga(d); } else { st.wil = -1; ik.lijf.kijkNaar(d === 1 || d === 3 ? 1 : 0, d === 0 ? -1 : 1, .8); } } }
  function feest(){ st.klaar = true; st.dir = -1; klank('ster'); ik.lijf.spring(S.soort === 'cavia' ? 'popcorn' : 'binky'); if(vriend) setTimeout(() => vriend.lijf.spring(S.soort === 'cavia' ? 'popcorn' : 'binky'), 260); harten.forEach((q, j) => { q.visible = true; q.t = -j*.13; q.ax = rnd(-.45, .45); }); sp.zeg(vriend ? `${naam} heeft ${doelT} gevonden!` : `${naam} is thuis!`, 2400); setTimeout(einde, 2300); }
  let neer = null; const richtVan = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
  cv.onpointerdown = e => { e.preventDefault(); neer = {x:e.clientX, y:e.clientY, id:e.pointerId, veeg:false}; try{ cv.setPointerCapture(e.pointerId); }catch(_){} };
  cv.onpointermove = e => { if(!neer || e.pointerId !== neer.id) return; const dx = e.clientX - neer.x, dy = e.clientY - neer.y; if(Math.hypot(dx, dy) < 20) return; const d = richtVan(dx, dy); neer.x = e.clientX; neer.y = e.clientY; neer.veeg = true; if(d !== st.vast || st.dir < 0){ st.vast = d; stuur(d); } };
  cv.onpointerup = cv.onpointercancel = e => { if(!neer) return; if(!neer.veeg && e.type === 'pointerup'){ const [x, y] = w.scherm(ik.x, .2, ik.z, sp.W, sp.H); stuur(richtVan(e.clientX - x, e.clientY - y)); } neer = null; st.vast = -1; };
  const PIJL = {ArrowUp:0, ArrowRight:1, ArrowDown:2, ArrowLeft:3, w:0, d:1, s:2, a:3}, toets = e => { const d = PIJL[e.key]; if(d === undefined) return; e.preventDefault(); if(e.type === 'keyup'){ if(st.vast === d) st.vast = -1; return; } if(e.repeat) return; st.vast = d; stuur(d); }; addEventListener('keydown', toets); addEventListener('keyup', toets);
  sp.el.querySelector('#doBoven').onclick = e => { st.over = 0; st.boven = !st.boven; e.target.textContent = st.boven ? 'Dichtbij' : 'Van boven'; };
  sp.el.querySelector('#doRuik').onclick = () => {
    const van = st.dir >= 0 ? [st.vak[0] + DRI[st.dir][0], st.vak[1] + DRI[st.dir][1]] : st.vak, {af, via} = m.zoek(van), l = m.hap.filter(h => h.goed && !h.op).map(h => h.i), doel = l.length ? l.sort((a, b) => af[a] - af[b])[0] : m.nr(...m.eind), pad = []; let q = doel; while(q >= 0){ pad.unshift(q); if(q === m.nr(...van)) break; q = via[q]; }
    st.geurL = []; for(let a=0; a<Math.min(6, pad.length - 1); a++) for(let b=0;b<3;b++){ const f = b/3, p = pad[a], n = pad[a+1]; st.geurL.push([w.X(p % m.K)*(1-f) + w.X(n % m.K)*f, w.Z(Math.floor(p/m.K))*(1-f) + w.Z(Math.floor(n/m.K))*f]); } st.geur = 4; st.geurd = (st.geurd || 0) + 1; ik.lijf.snuf = 2; klank('ster'); setTimeout(() => ik.lijf.snuf = 1, 2500); sp.zeg(`${naam} ruikt ${l.length ? 'iets lekkers' : doelT}. Volg het spoor!`, 2600); };
  const stop0 = sp.stop; sp.stop = () => { if(sp.af) return; removeEventListener('keydown', toets); removeEventListener('keyup', toets); cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onpointercancel = null; stop0(); cv.remove(); w.weg(); };
  sp.stap = dt => {
    st.t += dt; st.stil += dt; if(st.over > 0){ st.over -= dt; if(st.over <= 0) st.boven = false; }
    let rest = st.klaar || st.over > 0 ? 0 : snel*dt; const x0 = ik.x, z0 = ik.z; if(st.dir < 0 && !st.klaar && st.over <= 0 && kanOp(st.vast)) ga(st.vast);
    while(rest > 0 && st.dir >= 0 && !st.klaar){ const n = Math.min(rest, 1 - st.prog); st.prog += n; rest -= n; if(st.prog >= .9999){ st.vak = [st.vak[0] + DRI[st.dir][0], st.vak[1] + DRI[st.dir][1]]; st.prog = 0; aan(); } }
    const d = st.dir >= 0 ? DRI[st.dir] : [0, 0]; let tx = w.X(st.vak[0]) + d[0]*st.prog, tz = w.Z(st.vak[1]) + d[1]*st.prog; if(st.klaar && vriend){ const k = st.kant = st.kant || (d[0] > 0 || ik.x < ex - .02 || !ik.flip ? -1 : 1), tw = B*.40; tx += k*tw; vriend.x += (ex - k*tw - vriend.x)*Math.min(1, dt*6); } ik.x += (tx - ik.x)*Math.min(1, dt*16); ik.z += (tz - ik.z)*Math.min(1, dt*16);
    const db = Math.hypot(ik.x - x0, ik.z - z0); ik.lijf.gaat = st.dir >= 0; if(st.dir >= 0){ ik.lijf.kijkNaar(.5, st.dir === 0 ? -.6 : st.dir === 2 ? .5 : 0, .3); st.stil = 0; } ik.lijf.stap(dt, db/B);
    st.pootN += db; if(st.pootN > .15){ st.pootN = 0; st.pk = !st.pk; w.poot(ik.x, ik.z + .04, d[0] || 0, d[1] || 0, st.pk ? 1 : -1); }
    if(vriend){ vriend.lijf.kijkNaar((ik.x - vriend.x)*(vriend.flip ? -1 : 1), (ik.z - vriend.z)*.5, .5); if(st.klaar) vriend.flip = ik.x < vriend.x; vriend.lijf.stap(dt); if(st.klaar) ik.flip = ik.x > vriend.x; }
    if(st.stil > 14 && !st.klaar && !st.tip){ st.tip = true; sp.zeg('Verdwaald? Tik op Ruiken.', 3000); }
  };
  sp.teken = dt => {
    const t = st.t; w.kijk(ik.x, ik.z, st.boven, dt, sp.W, sp.H); ik.teken(); ik.q.scale.x = st.dir === 0 || st.dir === 2 ? .84 : 1; if(vriend) vriend.teken(); w.lamp.position.set(ik.x, .95, ik.z + .25); w.lamp.intensity = (S.soort === 'hamster' ? 4.6 : 4.5)*(avond ? 1 + Math.sin(t*7)*.03 + Math.sin(t*13)*.02 : 0);
    m.hap.forEach((h, j) => { if(h.op){ h.t += dt; const f = h.t/.35; if(f >= 1){ h.q.visible = h.sch.visible = false; return; } h.q.position.y = .05 + f*.35; h.q.material.opacity = 1 - f; return; } h.q.position.y = .045 + Math.sin(t*2.4 + j)*.022; h.g.material.opacity = .42 + Math.sin(t*2.4 + j)*.14; });
    eindG.material.opacity = m.hap.some(h => h.goed && !h.op) ? .3 : .75 + Math.sin(t*4)*.25; st.geur = Math.max(0, st.geur - dt); geur.forEach((q, j) => { const p = st.geurL[j]; q.visible = !!p && st.geur > 0; if(q.visible){ q.position.set(p[0], .02, p[1]); q.material.opacity = Math.min(1, st.geur)*Math.max(.25, Math.sin(t*5 - j*.55)); } });
    if(st.klaar) harten.forEach(q => { if(!q.visible) return; q.t += dt; const f = clamp(q.t/1.5, 0, 1); q.position.set(ex + q.ax + Math.sin(q.t*5)*.05, .5 + f*1.0, ez + .2); q.scale.setScalar(.5 + f*.8); q.material.opacity = q.t < 0 ? 0 : 1 - f*f; });
    w.teken(t, dt);
    // haalt het toestel het niet, dan iets minder scherp
    if(!st.zuinig && dt > .034 && t > 3){ st.traag = (st.traag || 0) + 1; if(st.traag > 50){ st.zuinig = true; maatZet(); } }
  };
  function einde(){
    if(sp.af) return; sp.stop(); const n = st.mis.length === 0 ? 3 : st.mis.length === 1 ? 2 : 1, BE = S.best = S.best || {}; BE.dool = Math.max(BE.dool || 0, N); const nieuw = n === 3 && !S.t.doolster; if(nieuw){ S.t.doolster = true; S.sterren = (S.sterren || 0) + 1; } save(); renderMeters(); naamkaart(); const mis = [...new Set(st.mis)], groter = doolMaat(N + 1).join() !== doolMaat(N).join();
    dlg(`<h2>${vriend ? 'Gevonden!' : 'Veilig thuis!'}</h2>${sterRij(n)}<p><b>${naam}</b> liep ${st.stappen} stappen door doolhof ${N}${st.geurd ? ` en rook ${st.geurd} keer aan de weg` : ' en vond zelf de weg'}.</p>${mis.length ? mis.map(k => `<div class="card misser"><img src="art/e_${k}.webp" alt=""><span><b>${ETEN[k].naam}</b>${ETEN[k].per[S.soort][1]}</span></div>`).join('') : ''}${expert(DOOLWEET[S.soort], 'good')}
      <div class="row"><button class="btn ghost" onclick="sluit()">Klaar</button><button class="btn" id="dVerder">${groter ? 'Groter doolhof' : 'Nieuw doolhof'}</button></div>`, {onclick: e => { if(e.target.id === 'dVerder') doolhof(N + 1); }});
  }
  sp.info = st; sp.m = m; sp.w = w; sp.ik = ik; sp.stuur = stuur; doolhof.nu = sp; sp.lus(dt => { sp.stap(dt); if(!sp.af) sp.teken(dt); });
}
