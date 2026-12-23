// ===== SPULLEN ZELF NEERZETTEN =====
// Sleep een ding in het verblijf, of kies Spullen > Spullen verplaatsen. De plek staat in S.plek:
// op de vloer [x, diepte], hangend [x, y, 'foto'] in % van de foto of [x, y] in % van de getekende scène.
let verplaats = false, plekSleep = null;
const hangt = id => !!POS[id][2];

function verplaatsStart(){
  if(verplaats || !S) return;
  $('#dlg').hidden = true; verplaats = true; S.plek = S.plek || {}; $('#sSpel').classList.add('verpl'); render();
  const bar = document.createElement('div'); bar.id = 'verplBar'; bar.className = 'verplbar kaart';
  bar.innerHTML = `<b>Sleep de spullen naar een andere plek</b><div class="plekuitleg" id="plekUitleg"></div><div class="row"><button class="btn ghost" id="bPlekTerug">Alles terugzetten</button><button class="btn" id="bPlekKlaar">Klaar</button></div>`;
  document.querySelector('#sSpel .paneel').append(bar); plekCheck();
  $('#bPlekTerug').onclick = () => { S.plek = {}; save(); render(); plekCheck(); };
  $('#bPlekKlaar').onclick = () => { const id = verplaats; verplaatsStop(); if(typeof id === 'string') nieuwsgierig(id); };
}
function verplaatsStop(){
  verplaats = false; plekSleep = null; $('#sSpel').classList.remove('verpl'); const bar = $('#verplBar'); if(bar) bar.remove();
  BEEST.l.forEach(b => { if(b.slaapt || !b.el) return; b.plan = []; if(b.stap) eindStap(b); b.stap = null; b.duur = .4 + b.i*.5; });
  if(S){ save(); render(); }
}
// Wat verplaatst is ruikt nieuw: het dichtstbijzijnde dier komt kijken.
function nieuwsgierig(id){
  if(!heeft(id)) return; const p = plekBij(id, 0), l = BEEST.l.filter(b => b.el && !b.slaapt).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)), b = l[0]; if(!b) return;
  b.plan = [{doe:'sta', duur:.6}, naar(plekBij(id, b.i)), {doe:'snuffel', duur:2.6}]; volg(b); wolk(b, 'Hé, dat stond hier eerst niet!');
}
function plekCheck(){
  const el = $('#plekUitleg'); if(!el) return; const f = foto(), t = [], hoog = id => { if(!heeft(id)) return false; const m = muurVan(id, f); return m ? m[1] < f.v.yb - 17 : f ? false : plekVan(id)[1] < 100 - bodemH() - 42; }, een = S.dieren.length < 2, kan = een ? 'kan' : 'kunnen', n = wie();
  if(hoog('fles')) t.push(`De drinkfles hangt te hoog, zo ${kan} ${n} er niet bij.`);
  if(hoog('hooi')) t.push(`De hooiruif hangt te hoog, zo ${kan} ${n} er niet bij.`);
  el.innerHTML = t.length ? `<span class="fout">${t.join(' ')} Hang hem lager.</span>` : 'Tip: zet een schuilplek op een rustig plekje en laat ruimte over om te rennen.';
}

(function(){
  const sc = $('#scene'), pct = e => { const v = $('#vlak').getBoundingClientRect(); return [(e.clientX - v.left)/v.width*100, (e.clientY - v.top)/v.height*100]; };
  // welk ding ligt onder de vinger? Bij overlap wint het ding waarvan het midden het dichtst bij is.
  const dingBij = e => [...sc.querySelectorAll('.ding[data-i]')].map(el => { const r = el.getBoundingClientRect(), m = r.width < 44 ? 14 : 4; return {el, in:e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m, a:Math.hypot((e.clientX - r.left - r.width/2)/r.width, (e.clientY - r.top - r.height/2)/r.height)}; }).filter(x => x.in).sort((a, b) => a.a - b.a).map(x => x.el)[0];
  function pak(e, el){ const [x, y] = pct(e); plekSleep = {id:el.dataset.i, pid:e.pointerId, dx:x - parseFloat(el.style.left), dy:y - parseFloat(el.style.top)}; try{ sc.setPointerCapture(e.pointerId); }catch(_){} el.classList.add('pak'); klank('klik'); }
  function zet(e){
    const id = plekSleep.id, f = foto(), [px, py] = pct(e), l = px - plekSleep.dx, t = py - plekSleep.dy, el = dingEl(id); if(!el) return; let q, s;
    if(hangt(id)){
      const m = muurVan(id, f);
      if(m){ const c = f.crop, x = clamp(c[0] + l*(c[1]-c[0])/100, 14, 86), y = clamp(c[2] + t*(c[3]-c[2])/100, f.v.yb - 28, f.v.yb + 3); S.plek[id] = [x, y, 'foto']; q = fotoPct(x, y, f); s = m[2]; }
      else if(!f){ const x = clamp(l, 8, 92), y = clamp(t, 16, 100 - bodemH()); S.plek[id] = [x, y]; q = {l:x, t:y}; s = 1; } else return;
    } else {
      const a = plaats(0, 0, f).t, z = plaats(0, 1, f).t, d = clamp((t - a)/(z - a), 0, 1), x0 = plaats(0, d, f).l, x1 = plaats(100, d, f).l, x = clamp((l - x0)/(x1 - x0)*100, 5, 95); S.plek[id] = [x, d]; q = plaats(x, d, f); s = q.s;
    }
    el.style.left = q.l + '%'; el.style.top = q.t + '%'; el.style.width = eenheid()*ISIZE[id]*s + '%'; el.style.zIndex = Math.round(q.t*10);
  }
  let wacht = null;   // vinger ligt op een ding, maar sleept nog niet
  const stop = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  sc.addEventListener('pointerdown', e => {
    if(plekSleep) return stop(e);
    if(!verplaats){ wacht = null; if(!e.target.closest('.dier,.wolk') && $('#dlg').hidden){ const el = dingBij(e); if(el) wacht = {id:el.dataset.i, x:e.clientX, y:e.clientY, pid:e.pointerId, e}; } return; }
    stop(e); const el = dingBij(e); if(el) pak(e, el);
  }, true);
  sc.addEventListener('pointermove', e => {
    if(plekSleep){ stop(e); if(e.pointerId === plekSleep.pid) zet(e); return; }
    if(verplaats) return stop(e);
    if(wacht && e.pointerId === wacht.pid && Math.hypot(e.clientX - wacht.x, e.clientY - wacht.y) > 10){ const w = wacht; wacht = null; verplaatsStart(); const el = dingEl(w.id); if(el){ pak(w.e, el); zet(e); } }
  }, true);
  const los = e => {
    wacht = null; if(!verplaats) return;
    // de eerste keer loslaten mag door, anders denkt het aaien dat de vinger er nog is
    if(plekSleep && e.pointerId === plekSleep.pid){ const id = plekSleep.id, el = dingEl(id); plekSleep = null; verplaats = id; if(el) el.classList.remove('pak'); klank('klik'); save(); render(); plekCheck(); }
  };
  sc.addEventListener('pointerup', los, true); sc.addEventListener('pointercancel', los, true);
})();
