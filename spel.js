// ===== SPELLETJES =====
// 1. Trucjes leren: leid het dier met iets lekkers en laat op precies het goede moment los (klik!).
// 2. Loslopen: een speelronde waarin je gezond eten pakt en alles laat liggen wat niet goed is voor jouw dier.

function spelStart(titel, knop){
  $('#dlg').hidden = true; $('#toast').hidden = true; const el = document.createElement('div'); el.id = 'spel';
  el.innerHTML = `<canvas></canvas><div class="spelkop"><b>${titel}</b><span class="spelstand"></span><button class="spelx" aria-label="Stoppen">${icoon('x')}</button></div><div class="speltekst" hidden></div>${knop || ''}`;
  document.body.append(el); const cv = el.querySelector('canvas'), c = cv.getContext('2d'), sp = {el, cv, c, W:0, H:0, r:1, af:false, raf:0, stand:el.querySelector('.spelstand'), tekst:el.querySelector('.speltekst')};
  const maat = () => { sp.r = Math.min(devicePixelRatio || 1, 2); sp.W = el.clientWidth; sp.H = el.clientHeight; cv.width = sp.W*sp.r; cv.height = sp.H*sp.r; if(sp.maat) sp.maat(); }; maat();
  addEventListener('resize', maat);
  sp.zeg = (t, duur=0) => { clearTimeout(sp.tt); sp.tekst.hidden = !t; sp.tekst.innerHTML = t; if(duur) sp.tt = setTimeout(() => { sp.tekst.hidden = true; }, duur); };
  sp.stop = () => { if(sp.af) return; sp.af = true; cancelAnimationFrame(sp.raf); removeEventListener('resize', maat); el.remove(); render(); };
  sp.lus = f => { let laatst = performance.now(); const t = n => { if(sp.af) return; sp.raf = requestAnimationFrame(t); const dt = Math.min(.05, (n - laatst)/1000); laatst = n; if(document.hidden || sp.pauze) return; c.setTransform(sp.r, 0, 0, sp.r, 0, 0); f(dt); }; sp.raf = requestAnimationFrame(t); };
  el.querySelector('.spelx').onclick = () => sp.stop();
  return sp;
}
const SPELBEELD = {}; const beeldje = src => SPELBEELD[src] || (SPELBEELD[src] = Object.assign(new Image(), {src}));
const goedBeeld = im => im.complete && im.naturalWidth > 0;
// teken een levend dier op (x, y) = midden van de voeten; zonder WebGL de gewone foto
function tekenDier(sp, src, lijf, x, y, w, flip){
  const c = sp.c, o = LEEF.laad(src); c.save(); c.translate(x, y); if(flip) c.scale(-1, 1);
  if(o){ const q = LEEF.schilder(o, lijf.st, w*sp.r); if(q){ const k = w*sp.r/q.k*0 + w/q.k, R = LEEF.RUIM; c.drawImage(q.cv, q.sx, q.sy, q.w, q.h, (R.x0 - .5)*w, -q.h*k - R.y0*w, q.w*k, q.h*k); } }
  else { const im = beeldje(src); if(goedBeeld(im)) c.drawImage(im, -w/2, -w*im.naturalHeight/im.naturalWidth - lijf.st.til*w, w, w*im.naturalHeight/im.naturalWidth); }
  c.restore();
}
function vloerSchaduw(c, x, y, b, sterk=.4){ c.save(); c.translate(x, y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, b); g.addColorStop(0, `rgba(18,10,2,${sterk})`); g.addColorStop(.55, `rgba(18,10,2,${sterk*.55})`); g.addColorStop(1, 'rgba(18,10,2,0)'); c.fillStyle = g; c.fillRect(-b, -b, b*2, b*2); c.restore(); }
const sterRij = n => `<div class="sterrij">${[1,2,3].map(i => `<span class="${i <= n ? 'ja' : ''}"><svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.8l-6.3 3.4L7 14.1 1.8 9.2l7.1-.9z" fill="currentColor" stroke="rgba(120,70,10,.25)" stroke-width=".8" stroke-linejoin="round"/></svg></span>`).join('')}</div>`;

// ---------- 1. trucjes leren ----------
const TRUCS = {
  sta:{naam:'Op je achterpootjes', uit:'Hou het lekkers boven zijn kop.', soorten:['konijn','cavia','hamster','rat']},
  draai:{naam:'Rondje draaien', uit:'Maak met het lekkers een rondje om het dier heen.', soorten:['konijn','cavia','hamster','rat']},
  spring:{naam:'Over de takken', uit:'Trek het lekkers over de takken naar de andere kant.', soorten:['konijn','rat']},
  tunnel:{naam:'Door de tunnel', uit:'Trek het lekkers langzaam langs de tunnel.', soorten:['cavia','hamster']}
};
const LEKKERS = {konijn:'e_peterselie', cavia:'e_paprika', hamster:'e_komkommer', rat:'e_ei'};
function trucjes(){
  if(isH() && S.fase === 'dag') return wakker();
  if(S.tam < 12) return dlg(`<h2>🎓 Trucjes leren</h2>${expert(`${wie()} ${S.dieren.length>1?'kennen':'kent'} je nog niet goed genoeg. Laat ${S.dieren.length>1?'ze':'hem'} eerst een paar keer iets uit je hand eten bij Wennen.`)}${ok()}`);
  if(S.stress > 65 || Object.values(S.ziek).some(z => !z.beh)) return dlg(`<h2>🎓 Trucjes leren</h2>${expert('Nu even niet. Een dier dat ziek of gestrest is, kan niet leren. Zorg eerst voor rust.','bad')}${ok()}`);
  if((S.t.truc||0) >= 3) return dlg(`<h2>🎓 Trucjes leren</h2>${expert('Genoeg geoefend voor vandaag. Elke dag kort oefenen werkt beter dan één keer heel lang.')}${ok()}`);
  const T = S.truc = S.truc || {};
  dlg(`<h2>🎓 Trucjes leren</h2><p>Een klik betekent: ja, dát was goed, je krijgt iets lekkers! De klik moet dus precies op tijd komen.</p><div class="choices">${Object.entries(TRUCS).filter(([,t]) => t.soorten.includes(S.soort)).map(([id,t]) => `<button class="choice" data-t="${id}"><div class="em">🐾</div><div><b>${t.naam}</b><span>${t.uit}</span><span class="trucbalk"><i style="width:${Math.min(5, T[id]||0)*20}%"></i></span></div></button>`).join('')}</div>
    <div class="row"><button class="btn ghost" onclick="sluit()">Terug</button></div>`, {onclick: e => { const b = e.target.closest('[data-t]'); if(b) training(b.dataset.t); }});
}
function training(id){
  const T = TRUCS[id], i = S.dieren.length > 1 && S.dag % 2 ? 1 : 0, dier = S.dieren[i], naam = esc(dier.naam), src = dierImg(S.soort, dier.kleur, 'zit'), sp = spelStart(T.naam), lijf = new Lijf(S.soort);
  const f = foto() || FOTO[S.soort], bg = beeldje(seizoenBg(f)), hap = beeldje(`art/${LEKKERS[S.soort]}.webp`), ding = id === 'spring' ? beeldje('art/i_takken.webp') : id === 'tunnel' ? beeldje('art/i_tunnel.webp') : null;
  let waas = null; const st = {x:0, flip:false, neer:false, tx:0, ty:0, beurt:0, goed:0, p:0, open:-1, hoek:null, rust:.8, fase:'wacht', hx:0, kant:1, v:0};
  sp.maat = () => { const W = sp.W, H = sp.H; st.y = H*.72; st.w = Math.min(W*.5, H*.32); st.x = st.x || (ding ? W*.24 : W*.5); st.dx = W*.56; st.tx = st.tx || W*.5; st.ty = st.ty || H*.88; waas = null; }; sp.maat();
  const N = 5, stand = () => sp.stand.innerHTML = Array.from({length:N}, (_, k) => `<i class="${k < st.beurt ? (st.uitslag[k] ? 'ja' : 'nee') : ''}"></i>`).join(''); st.uitslag = []; stand();
  const uitleg = {sta:`Hou het lekkers vast en beweeg het boven de kop van ${naam}. Staat hij goed rechtop? Laat dan los: klik!`, draai:`Hou het lekkers vast en maak een heel rondje om ${naam} heen. Rond? Laat dan los: klik!`, spring:`Trek het lekkers over de takken. Springt ${naam}? Laat dan los: klik!`, tunnel:`Trek het lekkers langzaam langs de tunnel. Komt ${naam} eruit? Laat dan los: klik!`}[id];
  sp.zeg(uitleg);
  const nieuw = () => { st.p = 0; st.open = -1; st.hoek = null; st.draaid = 0; st.fase = 'wacht'; lijf.bukD = 0; if(ding){ st.kant = st.x < st.dx ? 1 : -1; keerom(st.kant < 0); } };
  const keerom = fl => { if(st.flip !== fl){ st.flip = fl; lijf.vzak += .8; } }; nieuw();
  function klik(){
    if(st.fase !== 'bezig' || st.beurt >= N) return; let goed = false;
    if(st.open < 0){ if(st.p < .12){ st.fase = 'wacht'; return; } klank('fout'); sp.zeg('Te vroeg! Zo leert hij iets anders dan jij bedoelt.'); }
    else { goed = true; klank('klik'); setTimeout(() => klank('hap'), 260); const snel = st.open < .55; sp.zeg(snel ? 'Klik! Precies op tijd.' : 'Klik! Goed zo.'); lijf.kauwt = 1; lijf.kopD = .15; setTimeout(() => { lijf.kauwt = 0; lijf.kopD = 0; }, 1300); st.hapt = .5; }
    beurt(goed);
  }
  function beurt(goed){ st.uitslag.push(goed); st.beurt++; if(goed) st.goed++; stand(); st.fase = 'rust'; st.rust = 1.5; lijf.bukD = 0; if(st.beurt >= N) setTimeout(einde, 1700); }
  function einde(){
    if(sp.af) return; const n = st.goed >= 5 ? 3 : st.goed >= 3 ? 2 : st.goed ? 1 : 0, was = S.truc[id]||0; S.t.truc = (S.t.truc||0) + 1; if(st.goed >= 3) S.truc[id] = Math.min(5, was + 1); S.tam = clamp(S.tam + 1 + st.goed*.5, 0, 100); S.stress = clamp(S.stress - 4, 0, 100); S.stats.truc = (S.stats.truc||0) + 1; if(n === 3) S.sterren = (S.sterren||0) + 1; save(); sp.stop(); if(n) klank('ster');
    const nu = S.truc[id]||0;
    dlg(`<h2>${T.naam}</h2>${sterRij(n)}<p><b>${st.goed} van de ${N} keer precies op tijd.</b></p>${expert(nu >= 3 && was < 3 ? `${naam} kent het trucje! Let maar op: soms doet hij het nu uit zichzelf.` : st.goed >= 3 ? `${naam} begint het te snappen (${nu} van 5). Oefen morgen weer een klein beetje.` : 'Moeilijk hè? Kijk goed naar het dier en laat pas los als hij het écht doet.', st.goed >= 3 ? 'good' : '')}
      <p class="small">Dit heet klikkertraining. Het werkt bij konijnen, cavia's, ratten en hamsters. Tel het lekkers mee met het eten van die dag.</p><div class="row"><button class="btn ghost" id="tNog">Nog een keer</button><button class="btn" onclick="sluit()">Klaar</button></div>`, {onclick: e => { if(e.target.id === 'tNog') trucjes(); }});
  }
  const zet = e => { const r = sp.el.getBoundingClientRect(); st.v = Math.hypot(e.clientX - r.left - st.tx, e.clientY - r.top - st.ty); st.tx = e.clientX - r.left; st.ty = e.clientY - r.top; };
  sp.cv.onpointerdown = e => { e.preventDefault(); try{ sp.cv.setPointerCapture(e.pointerId); }catch(x){} zet(e); st.neer = true; if(st.fase === 'wacht'){ st.fase = 'bezig'; st.hoek = null; } };
  sp.cv.onpointermove = e => { if(st.neer) zet(e); };
  sp.cv.onpointerup = sp.cv.onpointercancel = () => { if(!st.neer) return; st.neer = false; klik(); };
  sp.stap = dt => {
    const W = sp.W, H = sp.H, w = st.w, o = LEEF.laad(src), h = w*(o && o.h || .7), hy = st.y - h*.7, hx = st.x + (st.flip ? -1 : 1)*w*.3; let db = 0; lijf.gaat = false;
    if(st.fase === 'rust'){ st.rust -= dt; if(st.rust <= 0 && st.beurt < N){ nieuw(); sp.zeg(st.beurt < 2 ? uitleg : 'Nog een keer!'); } }
    lijf.kijkNaar((st.tx - hx)/(w*.6)*(st.flip ? -1 : 1), (st.ty - hy)/(w*.6), .5); lijf.snuf = st.neer ? 1.9 : 1;
    if(st.fase === 'bezig' && st.neer){
      const af = Math.hypot(st.tx - st.x, st.ty - (st.y - h*.5));
      if(id === 'sta'){ if(Math.abs(st.tx - st.x) > w*.12) keerom(st.tx < st.x); const doel = Math.abs(st.tx - st.x) < w*.75 ? clamp((st.y - h*1.02 - st.ty)/(w*.32), 0, 1) : 0; st.p += (doel - st.p)*Math.min(1, dt*3.2); lijf.bukD = st.p*(S.soort === 'cavia' ? .5 : .74); if(st.p > .9 && st.open < 0){ st.open = 0; } if(doel < .5 && st.open < 0 && st.p < .3) sp.zeg('Hoger! Boven zijn kop.'); }
      if(id === 'draai'){ const a = Math.atan2((st.ty - (st.y - h*.45))*1.3, st.tx - st.x); if(af > w*.2){ if(st.hoek !== null){ let d = a - st.hoek; if(d > Math.PI) d -= Math.PI*2; if(d < -Math.PI) d += Math.PI*2; d = clamp(d, -.25, .25); if(!st.draaid || Math.sign(d) === Math.sign(st.draaid) || Math.abs(st.draaid) < .5) st.draaid += d; } st.hoek = a; } keerom(st.tx < st.x); st.p = Math.abs(st.draaid||0)/(Math.PI*1.9); lijf.gaat = st.v > 1 && !lijf.hopt; db = lijf.gaat ? dt*.8 : 0; st.v *= .9; if(lijf.hopt && Math.random() < dt*2.4 && st.v > 1) lijf.vzak += .7; if(st.p >= 1 && st.open < 0) st.open = 0; }
      if(ding){ const over = st.kant > 0 ? st.dx + w*.62 : st.dx - w*.62, start = st.dx - st.kant*w*.62, voor = st.kant*(st.tx - st.x) > w*.25, rem = id === 'tunnel' && st.v > W*.12;
        const doel = clamp(st.tx - st.kant*w*.42, st.w*.3, W - st.w*.3); st.v *= .9;
        if(id === 'spring'){ if(st.sprong){ st.x += st.kant*w*1.24/.62*dt; st.p = 1; if(st.open < 0 && lijf.sprong && lijf.sprong.t > .25) st.open = 0; if(!lijf.sprong) st.sprong = false; }
          else { const nog = st.kant*(start - st.x); if(nog > w*.04){ if(voor){ lijf.gaat = true; db = SNELHEID[S.soort]*dt; st.x += st.kant*Math.min(db*w, nog); } } else if(st.open < 0){ st.p = .3; if(st.kant*(st.tx - st.dx) > w*.25 && Math.abs(st.ty - st.y) < h*1.6){ lijf.spring('over'); st.sprong = true; klank('spring'); } else sp.zeg('Nu het lekkers over de takken trekken'); } } }
        else { if(voor && !rem && st.kant*(doel - st.x) > 2 && Math.abs(st.ty - (st.y - h*.4)) < h*1.5){ lijf.gaat = true; db = SNELHEID[S.soort]*.85*dt; st.x += st.kant*db*w; } if(rem && voor) sp.zeg('Rustig aan, hij moet je kunnen volgen'); st.p = clamp(st.kant*(st.x - start)/(w*1.24), 0, 1); if(st.kant*(st.x - over) >= -w*.1 && st.open < 0) st.open = 0; } }
      if(st.open >= 0){ st.open += dt; if(st.open < .05) sp.zeg('Nu loslaten!'); if(st.open > 1.35 && !st.sprong){ sp.zeg('Te laat! Hij weet niet meer waar de klik voor was.'); klank('fout'); st.neer = false; beurt(false); } }
    } else if(st.sprong){ st.x += st.kant*w*1.24/.62*dt; if(!lijf.sprong) st.sprong = false; }
    if(st.fase === 'rust' && ding && !st.sprong){ const eind = st.kant > 0 ? st.dx + w*.62 : st.dx - w*.62, nog = eind - st.x; if(st.uitslag[st.beurt-1] === false && Math.abs(st.x - st.dx) < w*.6 || st.uitslag[st.beurt-1]){ if(Math.abs(nog) > 4){ lijf.gaat = true; db = SNELHEID[S.soort]*dt; st.x += Math.sign(nog)*Math.min(db*w, Math.abs(nog)); } } }
    if(st.fase === 'wacht' && ding){ const wil = st.dx - st.kant*w*.62; if(st.kant*(st.x - wil) > 4){ st.x = wil; } }
    lijf.stap(dt, db);
  };
  sp.teken = () => {
    const c = sp.c, W = sp.W, H = sp.H, w = st.w;
    if(!waas && goedBeeld(bg)){ waas = document.createElement('canvas'); const vloer = (f.v.yb + (f.v.yf - f.v.yb)*.55)/100, k = Math.max(W/bg.naturalWidth, st.y/(bg.naturalHeight*vloer), (H - st.y)/(bg.naturalHeight*(1 - vloer)))*1.02; waas.width = W/3; waas.height = H/3; const x = waas.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bg, (W - bg.naturalWidth*k)/6, (st.y - bg.naturalHeight*vloer*k)/3, bg.naturalWidth*k/3, bg.naturalHeight*k/3); if(isH()){ x.fillStyle = 'rgba(18,16,48,.32)'; x.fillRect(0, 0, W, H); } }
    if(waas){ c.imageSmoothingQuality = 'high'; c.drawImage(waas, 0, 0, W, H); } else { c.fillStyle = '#6b5238'; c.fillRect(0, 0, W, H); }
    const dw = id === 'tunnel' ? w*1.02 : w*.5, dh = ding && goedBeeld(ding) ? dw*ding.naturalHeight/ding.naturalWidth : 0;
    vloerSchaduw(c, st.x, st.y - 2, w*.5*(1 - lijf.st.til*.6), .5); if(dh){ vloerSchaduw(c, st.dx, st.y + dh*(id === 'tunnel' ? .12 : .3), dw*.6, .5); if(id === 'spring') c.drawImage(ding, st.dx - dw/2, st.y - dh*.75, dw, dh); }
    tekenDier(sp, src, lijf, st.x, st.y, w, st.flip);
    if(dh && id === 'tunnel') c.drawImage(ding, st.dx - dw/2, st.y - dh*.86, dw, dh);
    if(st.fase === 'bezig'){ const x = st.tx, y = st.ty - 46, p = clamp(st.p, 0, 1); c.lineCap = 'round'; c.fillStyle = 'rgba(255,250,240,.72)'; c.beginPath(); c.arc(x, y, 37, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = 'rgba(255,250,240,.95)'; c.beginPath(); c.arc(x, y, 40, 0, 7); c.stroke(); c.strokeStyle = st.open >= 0 ? '#5fae3a' : '#f0a63c'; c.beginPath(); c.arc(x, y, 40, -Math.PI/2, -Math.PI/2 + p*Math.PI*2); c.stroke(); if(st.open >= 0){ c.fillStyle = 'rgba(95,174,58,.35)'; c.beginPath(); c.arc(x, y, 36 + Math.sin(st.open*18)*5, 0, 7); c.fill(); } }
    if(goedBeeld(hap) && !(st.fase === 'rust' && st.uitslag[st.beurt-1])){ const b = 54, y = st.ty - (st.neer ? 46 : 0); if(!st.neer) vloerSchaduw(c, st.tx, st.ty + 14, 34, .4); c.drawImage(hap, st.tx - b/2, y - b*hap.naturalHeight/hap.naturalWidth/2, b, b*hap.naturalHeight/hap.naturalWidth); }
    if(st.fase === 'wacht' && !st.neer){ const q = 1 + Math.sin(performance.now()/260)*.12; c.strokeStyle = 'rgba(255,250,240,.9)'; c.lineWidth = 4; c.beginPath(); c.arc(st.tx, st.ty, 40*q, 0, 7); c.stroke(); }
  };
  sp.info = st; sp.lijf = lijf; training.nu = sp; sp.lus(dt => { sp.stap(dt); sp.teken(); });
}

// ---------- 2. loslopen ----------
function parcours(){
  if(isH() && S.fase === 'dag') return wakker();
  const kanSpring = S.soort === 'konijn' || S.soort === 'rat', buiten = S.soort === 'konijn' && S.verblijf === 'buiten', wit = buiten && SEIZOEN.sneeuw(), donker = isH();
  const goed = Object.keys(ETEN).filter(k => ETEN[k].per[S.soort][0] === 'goed'), fout = Object.keys(ETEN).filter(k => ETEN[k].per[S.soort][0] === 'fout');
  const i = S.dieren.length > 1 && S.dag % 2 ? 1 : 0, dier = S.dieren[i], src = dierImg(S.soort, dier.kleur, 'zit'), sp = spelStart(`Loslopen met ${esc(dier.naam)}`), lijf = new Lijf(S.soort);
  const vloer = beeldje(wit ? 'art/v_sneeuw.webp' : buiten ? 'art/v_gras.webp' : 'art/v_kleed.webp'), ver = beeldje(buiten ? 'art/v_park.webp' : 'art/v_kamer.webp'); [...goed, ...fout].forEach(k => beeldje(`art/e_${k}.webp`));
  const HIN = kanSpring ? ['i_takken','i_steen','i_doos'] : ['i_steen','i_doos','i_takken']; HIN.forEach(k => beeldje(`art/${k}.webp`));
  const st = {pos:0, v:0, d:.5, td:.5, t:0, duur:45, dingen:[], volgende:2.4, goed:0, kans:0, mis:[], bots:0, bons:0, start:false, klaar:false, spat:[]}; let tegel = null, achter = null;
  sp.maat = () => { tegel = null; achter = null; st.y0 = sp.H*.43; st.y1 = sp.H*.94; st.w = Math.min(sp.W*.54, sp.H*.3)*(S.soort === 'rat' ? 1.1 : S.soort === 'hamster' ? .85 : 1); }; sp.maat();
  const yVan = d => st.y0 + (st.y1 - st.y0)*(.26 + d*.70), sVan = y => .42 + .58*(y - st.y0)/(st.y1 - st.y0), xVan = (p, s) => sp.W*.31 + (p - st.pos)*s;
  const stand = () => sp.stand.innerHTML = `<b class="tel">${icoon('leaf')} ${st.goed}</b><span class="tijd"><i style="width:${clamp(100 - st.t/st.duur*100, 0, 100)}%"></i></span>`; stand();
  const uit = document.createElement('div'); uit.className = 'speluitleg'; uit.innerHTML = `<b>Even lekker rennen!</b><p>Veeg omhoog en omlaag om te sturen.${kanSpring ? ' Tik om te springen.' : ` ${D.Naam}s springen niet graag, dus loop eromheen.`}</p><p>Pak wat gezond is:</p><div class="rijtje">${goed.map(k => `<img src="art/e_${k}.webp" alt="${ETEN[k].naam}">`).join('')}</div><p>De rest laat je liggen.</p><button class="btn big">Rennen maar!</button>`;
  sp.el.append(uit); uit.querySelector('button').onclick = () => { uit.remove(); st.start = true; };
  let neer = null; sp.cv.onpointerdown = e => { e.preventDefault(); neer = {y:e.clientY, d:st.td, len:0, t:Date.now()}; try{ sp.cv.setPointerCapture(e.pointerId); }catch(x){} };
  sp.cv.onpointermove = e => { if(!neer) return; neer.len = Math.max(neer.len, Math.abs(e.clientY - neer.y)); st.td = clamp(neer.d + (e.clientY - neer.y)/(sp.H*.2), 0, 1); };
  sp.cv.onpointerup = () => { if(neer && neer.len < 12 && Date.now() - neer.t < 350) spring(); neer = null; };
  const spring = () => { if(st.start && kanSpring && !lijf.sprong && st.bons <= 0){ lijf.spring('over'); klank('spring'); } };
  const toets = e => { if(sp.af) return removeEventListener('keydown', toets); if(e.key === 'ArrowUp') st.td = clamp(st.td - .4, 0, 1); if(e.key === 'ArrowDown') st.td = clamp(st.td + .4, 0, 1); if(e.key === ' ') spring(); }; addEventListener('keydown', toets);
  function strooi(){
    const p = st.pos + sp.W*1.05/.55 + 40, banen = [.06,.5,.94].sort(() => Math.random() - .5), r = Math.random(), h = () => ({soort:'hinder', id:HIN[Math.floor(Math.random()*(st.t < 12 ? 2 : 3))], p, d:banen[0]}), e = (l, s, d, q=p) => ({soort:s, id:l[Math.floor(Math.random()*l.length)], p:q, d});
    if(r < .34){ for(let k=0;k<3;k++) st.dingen.push(e(goed, 'goed', banen[0], p + k*st.w*.8)); st.kans += 3; }
    else if(r < .6){ st.dingen.push(e(goed, 'goed', banen[0]), e(fout, 'fout', banen[1])); st.kans++; }
    else if(r < .82){ st.dingen.push(h(), e(goed, 'goed', banen[1])); st.kans++; }
    else { st.dingen.push(h(), e(fout, 'fout', banen[1]), e(goed, 'goed', banen[2])); st.kans++; }
  }
  sp.stap = dt => {
    lijf.gaat = st.start && !st.klaar && st.bons <= 0; let db = 0;
    if(st.start && !st.klaar){ st.t += dt; st.bons = Math.max(0, st.bons - dt); const doel = st.bons > 0 ? 0 : (1.6 + st.t*.018)*(S.soort === 'cavia' ? .85 : 1); st.v += (doel - st.v)*Math.min(1, dt*(st.bons > 0 ? 9 : 3)); db = st.v*dt; st.pos += db*st.w; st.d += (st.td - st.d)*Math.min(1, dt*8);
      st.volgende -= dt; if(st.volgende <= 0 && st.t < st.duur - 3){ strooi(); st.volgende = Math.max(1.0, 1.75 - st.t*.014); }
      const lucht = lijf.lucht > .35;
      for(const g of st.dingen){ if(g.weg) continue; const a = (g.p - st.pos)/st.w; if(a < -2.4) g.weg = true; if(g.raak || Math.abs(g.d - st.d) > (g.soort === 'hinder' ? .24 : .27)) continue;
        if(g.soort === 'hinder'){ if(a < .42 && a > -.25){ g.raak = true; if(lucht && kanSpring && g.id !== 'i_doos'){ continue; } st.bots++; st.bons = .75; lijf.schrik(); klank('stamp'); sp.zeg(kanSpring && g.id === 'i_doos' ? 'Die doos is te hoog. Loop eromheen!' : 'Bons!', 1400); g.p += st.w*.35; g.raak = true; } }
        else if(a < .55 && a > -.1 && !lucht){ g.raak = g.weg = true; if(g.soort === 'goed'){ st.goed++; klank('hap'); st.spat.push({t:0, d:g.d, ja:true}); lijf.kauwt = 1; clearTimeout(st.kt); st.kt = setTimeout(() => lijf.kauwt = 0, 500); } else { st.mis.push(g.id); klank('fout'); sp.zeg(`<b>${ETEN[g.id].naam}</b>: ${ETEN[g.id].per[S.soort][1]}`, 2600); st.spat.push({t:0, d:g.d, ja:false}); } } }
      st.dingen = st.dingen.filter(g => !g.weg); if(st.t >= st.duur){ st.klaar = true; setTimeout(einde, 700); } if(Math.random() < .2) stand(); }
    lijf.volg = 1; lijf.kijk = [.25, .1]; lijf.stap(dt, db); st.spat.forEach(q => q.t += dt); st.spat = st.spat.filter(q => q.t < .8);
  };
  sp.teken = () => {
    const c = sp.c, W = sp.W, H = sp.H; if(!goedBeeld(vloer) || !goedBeeld(ver)){ c.fillStyle = '#8a7355'; c.fillRect(0, 0, W, H); return; }
    const T = W*.9;   // breedte van een tegel vooraan
    if(!tegel){ const k = Math.min(1, 640/vloer.naturalWidth), n = vloer.naturalWidth*k, br = Math.ceil(W/.42/T*n + n); tegel = document.createElement('canvas'); tegel.width = br; tegel.height = n; const x = tegel.getContext('2d'); for(let q=0;q<br;q+=n) x.drawImage(vloer, q, 0, n, n); tegel.n = n; }
    // ver weg: schuift langzaam mee
    const vh = st.y0 + 2, vw = vh*ver.naturalWidth/ver.naturalHeight, vx = -((st.pos*.16) % vw); for(let x=vx; x<W; x+=vw) c.drawImage(ver, x, 0, vw + 1, vh); if(wit){ c.fillStyle = 'rgba(226,234,244,.5)'; c.fillRect(0, 0, W, vh); }
    // vloer in perspectief, strook voor strook
    const n = tegel.n, C = 1.15; for(let y=st.y0; y<H; y+=2){ const s = sVan(y), sx = ((st.pos - W*.31/s)/T*n % n + n) % n, sy = ((C/s*n) % n + n) % n; const dy = Math.max(1, Math.min(n/4, Math.abs(C/s - C/sVan(y + 2))*n)); c.drawImage(tegel, sx, Math.min(sy, n - dy), W/s/T*n, dy, 0, y, W, 2.6); }
    let g = c.createLinearGradient(0, st.y0 - 4, 0, st.y0 + 46); g.addColorStop(0, buiten ? 'rgba(30,50,15,.45)' : 'rgba(50,34,18,.5)'); g.addColorStop(1, 'rgba(40,30,15,0)'); c.fillStyle = g; c.fillRect(0, st.y0 - 4, W, 50);
    const lijst = [...st.dingen.map(q => ({y:yVan(q.d), q})), {y:yVan(st.d) + .5, ik:1}].sort((a, b) => a.y - b.y);
    for(const l of lijst){ const s = sVan(l.y); if(l.ik){ const w = st.w*s; vloerSchaduw(c, W*.31, l.y - 1, w*.5*(1 - lijf.st.til*.8), .45); tekenDier(sp, src, lijf, W*.31, l.y, w, false); continue; }
      const q = l.q, im = beeldje(q.soort === 'hinder' ? `art/${q.id}.webp` : `art/e_${q.id}.webp`); if(!goedBeeld(im)) continue; const x = xVan(q.p, s), b = st.w*s*(q.soort === 'hinder' ? (q.id === 'i_doos' ? .85 : q.id === 'i_steen' ? .42 : .62) : .4), h = b*im.naturalHeight/im.naturalWidth; if(x > W + b || x < -b) continue;
      vloerSchaduw(c, x, l.y - 2, b*.58, .42); c.drawImage(im, x - b/2, l.y - h*.94, b, h); }
    for(const q of st.spat){ const y = yVan(q.d) - st.w*.55 - q.t*50; c.globalAlpha = 1 - q.t/.8; c.font = '900 26px Nunito, sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#fffaf0'; c.fillStyle = q.ja ? '#3f8a2a' : '#c8432b'; const t = q.ja ? '+1' : 'Bah!'; c.strokeText(t, W*.45, y); c.fillText(t, W*.45, y); c.globalAlpha = 1; }
    if(donker){ c.fillStyle = 'rgba(20,20,60,.22)'; c.fillRect(0, 0, W, H); }
  };
  function einde(){
    if(sp.af) return; sp.stop(); const deel = st.kans ? st.goed/st.kans : 0, n = Math.max(1, (deel >= .7 ? 3 : deel >= .4 ? 2 : 1) - (st.mis.length + st.bots > 4 ? 1 : 0)), B = S.best = S.best || {}, record = st.goed > (B.loop||0); if(record) B.loop = st.goed; if(n === 3 && !S.t.loopster){ S.t.loopster = true; S.sterren = (S.sterren||0) + 1; } klank('ster');
    const uitlegKlaar = extraKlaar(), m = [...new Set(st.mis)]; save();
    dlg(`<h2>Goed gerend!</h2>${sterRij(n)}<p><b>${st.goed} gezonde hapjes</b>${st.bots ? ` en ${st.bots} keer gebotst` : ''}.${record && B.loop > 1 ? ' Een nieuw record!' : ` Jouw record is ${B.loop}.`}</p>${m.length ? m.map(k => `<div class="card misser"><img src="art/e_${k}.webp" alt=""><span><b>${ETEN[k].naam}</b>${ETEN[k].per[S.soort][1]}</span></div>`).join('') : expert('Je hebt niets verkeerds gepakt. Je weet precies wat gezond is!','good')}${uitlegKlaar}
      <div class="row"><button class="btn ghost" id="lNog">Nog een keer</button><button class="btn" onclick="sluit()">Klaar</button></div>`, {onclick: e => { if(e.target.id === 'lNog') parcours(); }});
  }
  sp.info = st; sp.lijf = lijf; parcours.nu = sp; sp.lus(dt => { sp.stap(dt); sp.teken(); });
}

// ---------- het beginscherm: jouw eigen dieren, levend ----------
const HELD = {g:null, raf:0};
function heldLeven(g){
  const held = document.querySelector('.held'); let cv = held.querySelector('canvas'); HELD.g = null; if(!g || !LEEF.kan()){ if(cv) cv.remove(); return; }
  if(!cv){ cv = document.createElement('canvas'); held.querySelector('img').after(cv); }
  const s0 = S; S = g; const f = FOTO[g.soort], src = seizoenBg(f); S = s0; const bg = beeldje(src), slaapt = g.soort === 'hamster' && g.fase === 'dag', L = g.dieren.map((d, i) => ({src:dierImg(g.soort, d.kleur, slaapt ? 'slaap' : 'zit'), lijf:new Lijf(g.soort), flip:g.dieren.length > 1 ? !!i : false, t:1 + Math.random()*4 + i*2, dof:slaapt && !dierImg(g.soort, d.kleur, 'slaap').includes('slaap')}));
  HELD.g = g; HELD.L = L; let laatst = 0; const c = cv.getContext('2d');
  const tik = n => { HELD.raf = 0; if(HELD.g !== g || !cv.isConnected || !$('#sStart').classList.contains('on') || document.hidden) return; HELD.raf = requestAnimationFrame(tik); const dt = Math.min(.05, (n - laatst)/1000 || .016); laatst = n; if(!$('#dlg').hidden) return;
    const W = held.clientWidth, H = held.clientHeight, r = Math.min(devicePixelRatio || 1, 2); if(cv.width !== Math.round(W*r) || cv.height !== Math.round(H*r)){ cv.width = Math.round(W*r); cv.height = Math.round(H*r); } c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, W, H); if(!goedBeeld(bg)) return;
    const y = Math.max(H*.6, H - 60), vl = (f.v.yb + (f.v.yf - f.v.yb)*.62)/100, bw = bg.naturalWidth, bh = bg.naturalHeight, k = Math.max(W/bw, y/(bh*vl), (H - y)/(bh*(1 - vl))); c.drawImage(bg, (W - bw*k)/2, y - bh*vl*k, bw*k, bh*k); if(g.fase === 'avond'){ c.fillStyle = 'rgba(16,16,52,.30)'; c.fillRect(0, 0, W, H); }
    const two = L.length > 1, w = Math.min(W*(two ? .44 : .56), y*.72);
    L.forEach((q, i) => { const l = q.lijf; l.slaapt = slaapt; if(!slaapt){ q.t -= dt; if(q.t < 0){ const a = Math.random(); l.bukD = 0; l.kopD = 0; q.t = 2 + Math.random()*4; if(a < .3) l.wast = 2.4; else if(a < .5){ l.bukD = g.soort === 'cavia' ? .3 : .62; } else if(a < .7){ l.kopD = .28; l.snuf = 1.8; } else l.snuf = 1; if(a >= .3 && l.wast <= 0 && a >= .5) l.bukD = 0; } } l.stap(dt); const x = two ? W*(i ? .73 : .27) : W*.5; vloerSchaduw(c, x, y - 2, w*.5, .5); tekenDier({c, r}, q.src, l, x, y, w, q.flip); });
  }; if(!HELD.raf) HELD.raf = requestAnimationFrame(tik); else { cancelAnimationFrame(HELD.raf); HELD.raf = requestAnimationFrame(tik); }
}
document.addEventListener('visibilitychange', () => { if(!document.hidden && HELD.g && $('#sStart').classList.contains('on')) heldLeven(HELD.g); });
