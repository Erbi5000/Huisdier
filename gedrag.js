// ===== GEDRAG =====
// Wat de dieren doen als jij kijkt: naar het voer lopen, drinken, wassen, elkaar opzoeken, schrikken, komen als je iets geeft.
// Elk dier heeft een lijstje stappen (plan). Is het leeg, dan bedenkt het zelf iets wat bij zijn soort past.
const BEEST = {l:[], roep:null, raf:0, laatst:0, W:0, H:0};
const MAAT = {konijn_wild_lig:1.07, cavia_rood_eet:1.093, hamster_goud_slaap:.955, hamster_goud_wang:.81};   // even groot blijven als de foto anders is uitgesneden
const maatVan = src => MAAT[src.replace(/^.*\/|\.webp$/g, '')] || 1;
const SNELHEID = {konijn:1.5, cavia:.95, hamster:1.25, rat:1.6};   // breedtes van het dier per seconde

function maakBeest(d, i, p){ return {i, x:p.x, d:p.d, flip:!!p.flip, pose:p.pose === 'slaap' ? 'slaap' : 'zit', slaapt:p.pose === 'slaap', verstopt:!!p.verstopt, plan:[], stap:null, duur:.6 + i*.9 + Math.random(), lijf:new Lijf(S.soort), dek:1}; }
function renderDieren(){
  const laag = $('#dierLaag'); if(!laag) return;
  if(!posities || posities.length !== S.dieren.length || posities.soort !== S.soort){ const pl = plekken(); posities = S.dieren.map((d,i) => maakBeest(d, i, pl[i])); posities.soort = S.soort; }
  BEEST.l = posities; const v = $('#vlak'); BEEST.W = v.clientWidth; BEEST.H = v.clientHeight;
  laag.innerHTML = '';
  posities.forEach(b => {
    if(b.verstopt) return b.el = null;
    const el = document.createElement('div'); el.className = 'dier'; el.dataset.d = b.i; el.innerHTML = `<div class="lijf"><img alt="" draggable="false"></div>${b.slaapt ? '<span class="zzz">z z z</span>' : ''}`;
    b.el = el; b.draai = el.firstChild; b.img = b.draai.firstChild; b.img.onerror = () => { if(!b.nogeens){ b.nogeens = 1; b.img.src = b.src + '?opnieuw=' + Date.now(); } }; b.cv = null; b.src = ''; laag.append(el); zetBeest(b); tekenBeest(b, true);
  });
  if(!BEEST.raf) BEEST.raf = requestAnimationFrame(beestLus);
}
const kleurVan = b => S.dieren[b.i].kleur;
function zetBeest(b){
  const f = foto(), q = plaats(b.x, b.d, f), src = dierImg(S.soort, kleurVan(b), b.pose);
  if(b.wiel) q.t -= eenheid()*.3;
  b.w = dierBreedte(S.dieren[b.i])*q.s*(b.wiel ? .8 : 1)*maatVan(src);
  b.el.style.cssText = `left:${q.l}%;top:${q.t}%;width:${b.w}%;z-index:${Math.round(q.t*10) + (b.wiel ? 90 : 0)};opacity:${b.dek}`;
  b.draai.style.transform = b.flip ? 'scaleX(-1)' : '';
  if(b.src !== src){ b.src = src; b.img.src = src; b.foto = LEEF.laad(src); if(b.foto && !b.foto.klaar && b.foto.wacht) b.foto.wacht.then(() => { if(b.el && b.el.isConnected) tekenBeest(b, true); }); }
}
function tekenBeest(b){
  if(b.foto && LEEF.kan() && !LEEF.geldig(b.foto)) b.foto = LEEF.laad(b.src);
  const o = b.foto; if(!o || !o.klaar || LEEF.stuk(b.src) || !LEEF.kan()){ if(b.cv && (LEEF.stuk(b.src) || !LEEF.kan())){ b.cv.remove(); b.cv = null; b.el.classList.remove('leeft'); } return; }
  const R = LEEF.RUIM, w = b.w*BEEST.W/100, r = Math.min(devicePixelRatio || 1, 2.5), q = LEEF.schilder(o, b.lijf.st, w*r); if(!q){ if(b.cv && LEEF.stuk(b.src)) tekenBeest(b); return; }
  if(!b.cv){ b.cv = document.createElement('canvas'); b.cv.className = 'levend'; b.vorm = 0; b.draai.append(b.cv); b.el.classList.add('leeft'); }
  if(b.cv.width !== q.w || b.cv.height !== q.h){ b.cv.width = q.w; b.cv.height = q.h; } else b.cx.clearRect(0, 0, q.w, q.h);
  if(b.vorm !== o.h){ b.vorm = o.h; b.cv.style.cssText = `left:${R.x0*100}%;width:${(R.x1-R.x0)*100}%;bottom:${R.y0/o.h*100}%`; }
  b.cx = b.cx || b.cv.getContext('2d'); if(b.cx.canvas !== b.cv) b.cx = b.cv.getContext('2d');
  b.cx.drawImage(q.cv, q.sx, q.sy, q.w, q.h, 0, 0, q.w, q.h);
}

// ---------- plekken in het verblijf ----------
// waar moet dier i staan om bij een ding te kunnen? kant -1 = links ervan (kijkt naar rechts)
function plekBij(id, i, kant){
  const f = foto(); let x, d;
  if(id === 'eten'){ const p = plekVan('voerbak'); x = p[0] + 6; d = p[1] + .1; }
  else { const m = muurVan(id, f), p = plekVan(id); if(m){ d = .5; const v = f.v, xl = v.xlB + (v.xlF-v.xlB)*d, xr = v.xrB + (v.xrF-v.xrB)*d; x = (m[0]-xl)/(xr-xl)*100; } else { x = p[0]; d = p[2] ? .4 : p[1]; } }
  const v = f ? f.v : null, d2 = clamp(d + (POS[id] && POS[id][2] ? 0 : .06), f ? .42 : .2, 1), q = plaats(50, d2, f), w = dierBreedte(S.dieren[i])*q.s, bre = v ? (v.xlB + (v.xlF-v.xlB)*d2, (v.xrB + (v.xrF-v.xrB)*d2) - (v.xlB + (v.xlF-v.xlB)*d2)) : 100;
  const af = w*.52/bre*100 + 3; let k = kant || (i ? 1 : -1); if(!kant && S.dieren.length < 2 && dekt(x + af, d2) < dekt(x - af, d2)) k = 1; if(x + k*af < 4) k = 1; if(x + k*af > 96) k = -1;
  if(i && !kant && plekBij(id, 0).flip === k > 0) return {x:clamp(x + k*af*1.7, 4, 96), d:clamp(d2 + .38, 0, 1), flip:k > 0};   // zelfde kant als de ander: ernaast gaan zitten
  return {x:clamp(x + k*af, 4, 96), d:d2, flip:k > 0};
}
const ander = b => BEEST.l.find(o => o !== b && !o.slaapt);
function vrij(b, x, d){ const o = ander(b); if(!o) return x; const g = o.stap && o.stap.ga ? o.stap : o; if(Math.abs(g.x - x) < 34 && Math.abs(g.d - d) < .5) x = g.x > 50 ? Math.max(5, g.x - rnd(38,50)) : Math.min(93, g.x + rnd(38,50)); return x; }
const bijHuisje = () => { const p = plekVan('huisje'); return {x:p[0] + 8, d:clamp(p[1] + .15, .3, 1.05), flip:true}; };   // voor de ingang
const naar = (p, snel=1) => ({ga:1, x:p.x, d:p.d, kijk:p.flip, snel});

// ---------- eigen ideeën ----------
function idee(b){
  const so = S.soort, o = ander(b), ziek = Object.values(S.ziek).some(z => !z.beh), rustig = ziek || S.stress > 70, L = [], zet = (n, w) => L.push([n, w]);
  zet('kijk', 3); zet('snuffel', 3); zet('wandel', rustig ? 1 : 4); zet('was', 2.5); zet('sta', rustig ? 0 : 1.6); zet('lui', rustig ? 7 : S.fase === 'dag' ? 2.6 : 1.2);
  if(!korrelDier() && S.hooi > 4) zet('hooi', 3.2);
  if((S.t.korrels || S.verzadigd > 50) && heeft('voerbak')) zet('voerbak', 1.4);
  if(heeft('fles') || heeft('water')) zet('drink', 1.1);
  if(o && so !== 'hamster') { zet('samen', 1.8); if(!rustig) zet('achterna', 1); }
  if(!rustig && so === 'konijn' && S.stress < 45) zet('binky', 1.1); if(!rustig && so === 'cavia' && S.stress < 45) zet('popcorn', 1.1);
  if(isH()){ zet('graaf', 3); if(heeft('wiel') || heeft('wielklein')) zet('wiel', 4); } else if(so === 'konijn') zet('graaf', .5);
  if(heeft('huisje') && !(o && o.stap && o.stap.doe === 'schuil')) zet('schuil', rustig ? 3 : .35);
  if(S.truc && !rustig) { if((S.truc.draai||0) >= 3) zet('draai', .6); }
  let r = Math.random()*L.reduce((a,x) => a + x[1], 0); const n = (L.find(x => (r -= x[1]) < 0) || L[0])[0];
  doe(b, n);
}
const VERTEL = {
  konijn:{was:'wast zijn oren', binky:'maakt een binky!', lui:'ligt lekker te relaxen', sta:'kijkt rond: hoor ik iets?', snuffel:'snuffelt overal aan', graaf:'krabt in de bodem'},
  cavia:{was:'wast zijn gezicht', popcorn:'maakt een popcornsprongetje!', lui:'rust uit, met open ogen', sta:'rekt zich uit: ruik ik paprika?', snuffel:'snuffelt overal aan'},
  hamster:{was:'poetst zijn snorharen', lui:'rust even uit', sta:'staat op zijn achterpootjes', snuffel:'zoekt naar zaadjes', graaf:'graaft een gang'},
  rat:{was:'wast zijn snorharen', lui:'rust uit en knarst zacht met zijn tanden', sta:'staat op zijn achterpootjes', snuffel:'onderzoekt alles'}
};
function doe(b, n){
  const o = ander(b), P = b.plan = [], drinkId = heeft('fles') ? 'fles' : 'water';
  if(n === 'kijk') P.push({doe:'kijk', duur:rnd(2,5)});
  if(n === 'snuffel') P.push(wandel(b, 18), {doe:'snuffel', duur:rnd(1.6,3)}, wandel(b, 14), {doe:'snuffel', duur:rnd(1,2.4)});
  if(n === 'wandel') P.push(wandel(b, 60), {doe:'kijk', duur:rnd(1,3)});
  if(n === 'was') P.push({doe:'was', duur:rnd(2.2,4)});
  if(n === 'sta') P.push({doe:'sta', duur:rnd(1.6,3)});
  if(n === 'lui') P.push({doe:'lui', duur:rnd(6,11)});
  if(n === 'hooi') P.push(naar(heeft('hooi') ? plekBij('hooi', b.i) : wandel(b, 30)), {doe:'eet', duur:rnd(4,8), hoog:heeft('hooi')});
  if(n === 'voerbak') P.push(naar(plekBij('voerbak', b.i)), {doe:'eet', duur:rnd(3,6)});
  if(n === 'drink') P.push(naar(plekBij(drinkId, b.i)), {doe:'drink', duur:rnd(2.4,4), hoog:drinkId === 'fles'});
  if(n === 'binky') P.push({doe:'binky', duur:1}, {doe:'kijk', duur:1});
  if(n === 'popcorn') P.push({doe:'popcorn', duur:.8}, {doe:'popcorn', duur:.9});
  if(n === 'graaf') P.push(wandel(b, 30), {doe:'graaf', duur:rnd(2.5,4.5)}, {doe:'snuffel', duur:1.5});
  if(n === 'draai') P.push({doe:'draai', duur:1.2});
  if(n === 'schuil') P.push(naar(bijHuisje()), {doe:'schuil', duur:rnd(4,9)});
  if(n === 'wiel') P.push(naar({x:plekVan('wiel')[0] - 4, d:plekVan('wiel')[1] + .2, flip:false}), {doe:'wiel', duur:rnd(7,13)});
  if(n === 'samen' && o){ const k = o.x > 50 ? -1 : 1; P.push(naar({x:clamp(o.x + k*naast(b, o.d), 5, 94), d:o.d, flip:k > 0}), {doe:'poets', duur:rnd(3,5)}); o.plan = [{ga:1, x:o.x, d:o.d, kijk:k < 0, snel:1}, {doe:'geniet', duur:7}]; volg(o); }
  if(n === 'achterna' && o){ const p = wandel(b, 70); P.push({...p, snel:1.5}, {...wandel(b, 60), snel:1.5}); o.plan = [{doe:'kijk', duur:.35}, {ga:1, x:clamp(p.x + (p.x > b.x ? -34 : 34), 5, 94), d:p.d, snel:1.5}, {doe:'kijk', duur:1}]; volg(o); }
  volg(b);
}
// afstand in vloer-x waarop twee dieren neus aan neus zitten
function naast(b, d){ const f = foto(), q = plaats(0, d, f), q2 = plaats(100, d, f); return dierBreedte(S.dieren[b.i])*q.s*.93/(q2.l - q.l)*100; }
// hoeveel spullen staan er voor deze plek? (dan zie je het dier niet goed)
function dekt(x, d){ return ITEM_VOLGORDE.reduce((n, id) => { const p = POS[id] && plekVan(id); if(!heeft(id) || !p || p[2] || p[1] <= d + .02) return n; const a = Math.abs(p[0] - x); return a < 24 ? n + (24 - a)*ISIZE[id]*(p[1] - d < .45 ? 1 : .4) : n; }, 0); }
function wandel(b, ver){ const f = foto(); let best = null;
  for(let i=0;i<7;i++){ const d = clamp(b.d + rnd(-.4,.4), f ? .5 : .2, 1), x = vrij(b, clamp(b.x + rnd(-ver, ver), 5, 93), d), k = dekt(x, d) + rnd(0,5); if(!best || k < best.k) best = {ga:1, x, d, snel:1, k}; }
  return best; }

// ---------- stappen ----------
function volg(b){
  eindStap(b); const s = b.stap = b.plan.shift() || null; if(!s) return; const l = b.lijf;
  if(s.ga){ const [x0, y0] = pxVan(b.x, b.d), [x1, y1] = pxVan(s.x, s.d); s.x0 = b.x; s.d0 = b.d; s.u = 0; s.lang = Math.hypot(x1-x0, (y1-y0)*1.5); const w = b.w*BEEST.W/100 || 1;
    if(s.lang < w*.12) return s.klaar = true; if(Math.abs(x1 - x0) > w*.15) keer(b, x1 < x0); l.gaat = true; return; }
  s.over = s.duur; const eet = VARIANT[`${S.soort}_${kleurVan(b)}`] || [];
  switch(s.doe){
    case 'kijk': l.snuf = 1; break;
    case 'snuffel': l.kopD = .3; l.snuf = 1.8; break;
    case 'eet': l.kopD = s.hoog ? -.02 : .3; l.bukD = s.hoog ? .22 : 0; l.kauwt = 1; if(eet.includes('eet') && !s.hoog && Math.random() < .6 || eet.includes('wang') && Math.random() < .5) pose(b, 'eet'); break;
    case 'drink': l.kopD = s.hoog ? -.12 : .3; l.bukD = s.hoog ? .32 : .02; l.kauwt = .7; break;
    case 'was': l.wast = s.duur; l.bukD = .16; break;
    case 'sta': l.bukD = S.soort === 'cavia' ? .3 : .66; l.snuf = 1.8; break;
    case 'lui': if(eet.includes('lig')) pose(b, 'lig'); l.luiD = .62; break;
    case 'binky': l.spring('binky'); break;
    case 'popcorn': l.spring('popcorn'); break;
    case 'graaf': l.graaft = s.duur; break;
    case 'poets': l.kopD = .06; l.kauwt = .8; break;
    case 'geniet': l.luiD = .75; break;
    case 'draai': s.f0 = b.flip; break;
    case 'schuil': break;
    case 'wiel': b.wiel = true; keer(b, false); l.gaat = true; break;
    case 'bang': l.schrik(); break;
  }
}
function eindStap(b){ const l = b.lijf; l.gaat = false; l.kopD = 0; l.bukD = 0; l.kauwt = 0; l.luiD = 0; l.snuf = 1; l.wast = 0; l.graaft = 0; b.wiel = false; b.dekD = 1; if(!b.slaapt && b.pose !== 'zit') pose(b, 'zit'); }
function pose(b, p){ if(b.pose === p) return; b.pose = p; b.lijf.vzak += .7; }
function keer(b, flip){ if(b.flip === flip) return; b.flip = flip; b.lijf.vzak += .9; b.lijf.st.kx *= -1; }
const pxVan = (x, d) => { const q = plaats(x, d); return [q.l*BEEST.W/100, q.t*BEEST.H/100]; };

function beestStap(b, dt){
  const l = b.lijf, s = b.stap; let db = 0; l.slaapt = b.slaapt;
  l.moe += ((l.luiD || 0) - l.moe)*Math.min(1, dt*2.2);
  if(!b.slaapt){
    if(!s){ b.duur -= dt; if(b.duur < 0){ if(b.plan.length) volg(b); else idee(b); } }
    else if(s.klaar){ if(s.kijk !== undefined) keer(b, s.kijk); b.stap = null; b.duur = .05; if(b.plan.length) volg(b); }
    else if(s.ga){ const w = b.w*BEEST.W/100, f = l.fase % 1, tempo = l.hopt ? .3 + 1.15*Math.sin(Math.PI*f) : 1; db = SNELHEID[S.soort]*(s.snel || 1)*tempo*dt; s.u = Math.min(1, s.u + db*w/s.lang); b.x = s.x0 + (s.x - s.x0)*s.u; b.d = s.d0 + (s.d - s.d0)*s.u; if(s.u >= 1) s.klaar = true; }
    else { s.over -= dt; if(s.doe === 'wiel') db = dt*2.6; if(s.doe === 'draai'){ const f = 1 - s.over/s.duur, h = f > .28 && f < .72 ? !s.f0 : s.f0; if(h !== b.flip) keer(b, h); l.kopD = .1; }
      if(s.doe === 'schuil') b.dekD = s.over > .5 ? 0 : 1;
      if(s.over <= 0){ b.stap = null; b.duur = rnd(.1, .9); eindStap(b); if(b.plan.length) volg(b); } }
  }
  if(b.dekD !== undefined && Math.abs(b.dek - b.dekD) > .01) b.dek += (b.dekD - b.dek)*Math.min(1, dt*5);
  l.stap(dt, db);
}
function beestLus(n){
  BEEST.raf = 0; if(!S || !$('#sSpel').classList.contains('on') || document.hidden) return;
  BEEST.raf = requestAnimationFrame(beestLus); const dt = Math.min(.05, (n - BEEST.laatst)/1000 || .016); BEEST.laatst = n;
  if(!$('#dlg').hidden || document.querySelector('#was,#spel')) return;
  if(BEEST.roep && !doeNu){ const id = BEEST.roep; BEEST.roep = null; komEten(id); }
  for(const b of BEEST.l) if(b.el && b.el.isConnected){ beestStap(b, dt); zetBeest(b); tekenBeest(b); if(b.wolk) zetWolk(b, dt); }
  const w = document.querySelector('#scene .ding[data-i="wiel"], #scene .ding[data-i="wielklein"]'); if(w) w.classList.toggle('rent', BEEST.l.some(b => b.wiel));
}
document.addEventListener('visibilitychange', () => { if(!document.hidden && !BEEST.raf) BEEST.raf = requestAnimationFrame(beestLus); });
$('#dlg') && new MutationObserver(() => { if($('#dlg').hidden && !BEEST.raf && S) BEEST.raf = requestAnimationFrame(beestLus); }).observe($('#dlg'), {attributes:true});

// ---------- jij geeft iets: ze komen eraan ----------
function roep(id){ BEEST.roep = id; }
function komEten(id){
  const wakker = BEEST.l.filter(b => !b.slaapt && b.el); if(!wakker.length) return;
  if((id === 'hooi' || id === 'fles' || id === 'water') && !heeft(id)) return; if(id === 'voerbak' && !heeft('voerbak')) id = 'eten';
  const drink = id === 'fles' || id === 'water', bang = S.tam < 12 && !drink;
  wakker.forEach((b, i) => { b.dekD = 1;
    if(drink && i) return;
    b.plan = [...(bang ? [{doe:'kijk', duur:1.6 + i}] : [{doe:'sta', duur:.5 + i*.35}]), {...naar(plekBij(id, b.i)), snel:bang ? .9 : 1.7}, {doe:drink ? 'drink' : 'eet', duur:rnd(6,9), hoog:id === 'fles' || id === 'hooi' && !!(foto() && foto().muur && foto().muur.hooi)}]; volg(b); });
  const b = wakker[0];
  if(S.soort === 'cavia' && !drink){ klank('wiek'); wolk(b, 'Wiek wiek wiek!'); } else if(bang) wolk(b, 'Is het veilig?'); else if(S.soort === 'rat') klank('piep');
}

// ---------- tekstwolkje ----------
function wolk(b, tekst, duur=3, bij){
  if(!b || !b.el) return; document.querySelectorAll('#vlak .wolk').forEach(e => e.remove()); BEEST.l.forEach(x => x.wolk = null);
  const e = document.createElement(bij ? 'button' : 'div'); e.className = 'wolk'; e.textContent = tekst; if(bij){ const i = document.createElement('small'); i.textContent = 'Nieuw weetje: ' + WEETJES[bij][0]; e.append(i); e.onclick = ev => { ev.stopPropagation(); e.remove(); b.wolk = null; dlg(`<h2>📖 ${WEETJES[bij][0]}</h2><p>${WEETJES[bij][1]}</p>${ok()}`); }; duur = 6; }
  $('#vlak').append(e); b.wolk = {e, over:duur}; zetWolk(b, 0);
}
function zetWolk(b, dt){
  const w = b.wolk; w.over -= dt; if(w.over <= 0 || !w.e.isConnected){ w.e.remove(); b.wolk = null; return; }
  const q = plaats(b.x, b.d), h = b.w*(b.foto && b.foto.h || .7)*BEEST.W/BEEST.H, half = (w.e.offsetWidth/2 + 8)/BEEST.W*100, rand = (BEEST.W - $('#scenebox').clientWidth)/2/BEEST.W*100;
  w.e.style.left = clamp(q.l, half + rand, 100 - half - rand) + '%'; w.e.style.top = q.t - h*1.12 - 2 + '%';
}
function hartje(b, x, y){ const v = $('#vlak').getBoundingClientRect(), e = document.createElement('i'); e.className = 'hartje'; e.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1.6A5 5 0 0 1 22 8c0 4-3 7-10 13z" fill="#e8556d"/></svg>'; e.style.cssText = `left:${x - v.left + rnd(-14,14)}px;top:${y - v.top - 12}px`; $('#vlak').append(e); setTimeout(() => e.remove(), 1300); }

// ---------- aanraken ----------
const AAI = {b:null, len:0, x:0, y:0, t:0, klaar:false};
function vlucht(b, tekst){ b.plan = [{doe:'bang', duur:.45}, {...(heeft('huisje') ? naar(bijHuisje()) : naar({x:b.x > 50 ? 6 : 93, d:.55})), snel:2.4}, ...(heeft('huisje') ? [{doe:'schuil', duur:4}] : [{doe:'kijk', duur:3}])]; volg(b); if(S.soort === 'konijn') klank('stamp'); else klank('piep'); if(tekst) wolk(b, tekst, 4); }
function richt(b, cx, cy, duur=1.6){ const r = b.el.getBoundingClientRect(), kx = r.left + r.width*(b.flip ? .2 : .8), ky = r.top + r.height*.35; b.lijf.kijkNaar((cx - kx)/(r.width*.7)*(b.flip ? -1 : 1), (cy - ky)/(r.width*.7), duur); }
function tikBeest(b){
  const soort = S.soort, keus = {konijn:['was','binky','lui','sta','snuffel','stamp'], cavia:['was','popcorn','lui','sta','snuffel','wiek'], hamster:['was','graaf','sta','snuffel','wang'], rat:['was','sta','snuffel','lui']}[soort];
  let n; do n = keus[Math.floor(Math.random()*keus.length)]; while(n === b.vorige && keus.length > 1); b.vorige = n;
  if((n === 'binky' || n === 'popcorn') && S.stress > 60) n = 'sta';
  const w = {binky:'binky', popcorn:'popcorn', stamp:'stampen', wang:'hamsteren', wiek:'piepen'}[n], nieuw = w && WEETJES[w] && !S.weetjes[w] && (!WEETJES[w][2] || WEETJES[w][2].includes(soort)) ? w : null;
  const naam = S.dieren[b.i].naam;
  if(n === 'stamp'){ b.plan = [{doe:'sta', duur:1.2}]; volg(b); b.lijf.vzak += 2; klank('stamp'); wolk(b, `${naam} stampt: wat was dat?`, 3, nieuw); }
  else if(n === 'wiek'){ b.plan = [{doe:'sta', duur:1.4}]; volg(b); klank('wiek'); wolk(b, 'Wiek wiek!', 3, nieuw); }
  else if(n === 'wang'){ b.plan = [{doe:'eet', duur:3}]; volg(b); pose(b, 'eet'); wolk(b, `${naam} propt zijn wangzakken vol`, 3, nieuw); }
  else { b.plan = []; doe(b, n); if(n === 'graaf'){ b.plan = [{doe:'snuffel', duur:1}]; b.stap = null; b.plan.unshift({doe:'graaf', duur:3}); volg(b); } if(n === 'binky' || n === 'popcorn') klank('spring'); wolk(b, `${naam} ${VERTEL[soort][n]}`, 3, nieuw); }
  if(nieuw) leer(w);
}
(function(){
  const sc = $('#scene'); let neer = null;
  const beestBij = e => { const el = e.target.closest && e.target.closest('.dier'); return el ? BEEST.l[+el.dataset.d] : null; };
  sc.addEventListener('pointerdown', e => { if(e.target.closest('.wolk')) return; const b = beestBij(e); neer = {b, x:e.clientX, y:e.clientY, len:0, t:Date.now(), klaar:false, id:e.pointerId}; if(b && !b.slaapt){ try{ sc.setPointerCapture(e.pointerId); }catch(x){} richt(b, e.clientX, e.clientY); } });
  sc.addEventListener('pointermove', e => {
    if(!neer){ if(e.pointerType === 'mouse') BEEST.l.forEach(b => { if(b.el && !b.slaapt && Math.random() < .2) richt(b, e.clientX, e.clientY, 1); }); return; }
    const l = Math.hypot(e.clientX - neer.x, e.clientY - neer.y); neer.x = e.clientX; neer.y = e.clientY; const b = neer.b; if(!b || b.slaapt || !b.el || neer.weg) return; neer.len += l; if(neer.len < 16) return;
    const r = b.el.getBoundingClientRect(); if(e.clientX < r.left-20 || e.clientX > r.right+20 || e.clientY < r.top-20 || e.clientY > r.bottom+20) return;
    if(S.tam < 25){ if(neer.len > 26){ neer.weg = true; if(!AAI.straf || Date.now() - AAI.straf > 9000){ AAI.straf = Date.now(); S.stress = clamp(S.stress + 3, 0, 100); save(); } vlucht(b, `${S.dieren[b.i].naam} kent je nog niet zo goed. Laat ${S.soort === 'hamster' ? 'hem' : 'ze'} eerst iets uit je hand eten.`); } return; }
    if(!b.stap || b.stap.doe !== 'geniet'){ b.plan = [{doe:'geniet', duur:1.3}]; volg(b); } else b.stap.over = 1.3;
    b.lijf.kijkNaar((e.clientX - r.left - r.width/2)/r.width*(b.flip ? -.5 : .5), -.25, 1);
    if(neer.len - (neer.h || 0) > 130){ neer.h = neer.len; hartje(b, e.clientX, e.clientY); klank('aai'); }
    if(neer.len > 620 && !neer.klaar){ neer.klaar = true; const eerste = !S.t.wennen; if(eerste){ S.t.wennen = 'aaien'; S.tam = clamp(S.tam + 5, 0, 100); S.stress = clamp(S.stress - 3, 0, 100); save(); renderMeters(); proefKnop(); }
      wolk(b, {konijn:'Mmm, vooral over het voorhoofd', cavia:'Prrr, dat vind ik fijn', hamster:'Snuf snuf, jij ruikt bekend', rat:'Knars knars, heel fijn!'}[S.soort]); }
  });
  const los = e => { const n = neer; neer = null; if(!n || n.len >= 16 || Date.now() - n.t > 700 || e.type === 'pointercancel') return;
    if(n.b){ if(n.b.slaapt) return wakker(); return tikBeest(n.b); }
    if(isH() && S.fase === 'dag') return;
    // tik op de bodem: ze kijken op, en wie je kent komt even kijken
    const l = BEEST.l.filter(b => b.el && !b.slaapt); l.forEach(b => richt(b, e.clientX, e.clientY, 2.5)); if(S.tam < 18 || !l.length) return;
    const v = $('#vlak').getBoundingClientRect(), px = (e.clientX - v.left)/v.width*100, py = (e.clientY - v.top)/v.height*100, a = plaats(0, 0).t, z = plaats(0, 1).t; if(py < a - 6) return;
    const d = clamp((py - a)/(z - a), foto() ? .45 : .2, 1), x0 = plaats(0, d).l, x1 = plaats(100, d).l, x = clamp((px - x0)/(x1 - x0)*100, 5, 94), b = l.sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0]; b.plan = [{ga:1, x:vrij(b, x, d), d, snel:1.3}, {doe:'snuffel', duur:2}]; volg(b); };
  sc.addEventListener('pointerup', los); sc.addEventListener('pointercancel', los);
  $('#cNaam').addEventListener('click', () => S && dierInfo(0));
})();
// Iets lekkers in je hand: het dichtstbijzijnde dier kijkt ernaar en komt dichterbij als je rustig blijft.
function handKijk(cx, cy, zin, el){ BEEST.l.forEach(b => { if(!b.el || b.slaapt) return; richt(b, cx, cy, .5); if(!b.stap || b.stap.doe !== 'wacht' && !b.stap.ga){ b.plan = [{doe:'wacht', duur:3}]; volg(b); } b.lijf.snuf = 2;
  if(b.el === el){ b.lijf.bukD = zin*.3; if(zin > .35 && !b.kwam){ b.kwam = 1; const v = $('#vlak').getBoundingClientRect(), x0 = plaats(0, b.d).l, x1 = plaats(100, b.d).l, x = ((cx - v.left)/v.width*100 - x0)/(x1 - x0)*100, k = x > b.x ? -1 : 1; b.plan = [{ga:1, x:clamp(x + k*22, 5, 94), d:b.d, kijk:k > 0, snel:.6}, {doe:'wacht', duur:9}]; volg(b); } } }); }
const handLos = () => BEEST.l.forEach(b => b.kwam = 0);
