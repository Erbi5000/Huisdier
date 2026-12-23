// ---------- geluid (zonder bestanden) ----------
let geluidAan = localStorage.getItem('huisdier.geluid') !== 'uit', gctx = null, ruisBuf = null;
function geluidWissel(){ geluidAan = !geluidAan; localStorage.setItem('huisdier.geluid', geluidAan ? 'aan' : 'uit'); if(geluidAan) klank('ster'); return geluidAan; }
function klank(soort){
  if(!geluidAan) return;
  try{
    gctx = gctx || new (window.AudioContext || window.webkitAudioContext)(); if(gctx.state==='suspended') gctx.resume();
    const t = gctx.currentTime;
    if(!ruisBuf){ ruisBuf = gctx.createBuffer(1, gctx.sampleRate, gctx.sampleRate); const d = ruisBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1; }
    const ruis = (type, f0, f1, duur, vol, q=1) => { const b = gctx.createBufferSource(), f = gctx.createBiquadFilter(), g = gctx.createGain(); b.buffer = ruisBuf;
      f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t+duur);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t+duur*.15); g.gain.exponentialRampToValueAtTime(.0001, t+duur);
      b.connect(f).connect(g).connect(gctx.destination); b.start(t, Math.random()*.4, duur+.05); };
    const toon = (f, na, duur, vol, type='sine', naar=f) => { const o = gctx.createOscillator(), g = gctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t+na); o.frequency.exponentialRampToValueAtTime(naar, t+na+duur);
      g.gain.setValueAtTime(.0001, t+na); g.gain.linearRampToValueAtTime(vol, t+na+.012); g.gain.exponentialRampToValueAtTime(.0001, t+na+duur); o.connect(g).connect(gctx.destination); o.start(t+na); o.stop(t+na+duur+.02); };
    if(soort==='psst') ruis('highpass', 3200, 5200, .2, .10);
    if(soort==='water') { ruis('bandpass', 700, 1100, .22, .10, 1.4); toon(420+Math.random()*320, 0, .09, .03, 'sine', 820); }
    if(soort==='schrob') ruis('bandpass', 1500, 2300, .13, .07, .8);
    if(soort==='pluk') toon(300, 0, .09, .10, 'triangle', 170);
    if(soort==='hap') { ruis('lowpass', 1800, 380, .11, .24); toon(190, 0, .11, .13, 'triangle', 85); }
    if(soort==='wiek') for(let i=0;i<4;i++) toon(900, i*.24, .19, .07, 'triangle', 2100);
    if(soort==='piep') { toon(2300, 0, .07, .035, 'sine', 3000); toon(2500, .11, .06, .03, 'sine', 2900); }
    if(soort==='stamp') { toon(130, 0, .12, .3, 'sine', 55); toon(120, .3, .12, .2, 'sine', 50); }
    if(soort==='spring') toon(260, 0, .16, .07, 'sine', 620);
    if(soort==='aai') ruis('lowpass', 700, 420, .3, .05);
    if(soort==='klik') { toon(2600, 0, .018, .22, 'square', 1500); toon(1900, .07, .018, .16, 'square', 1200); }
    if(soort==='fout') { toon(240, 0, .16, .1, 'triangle', 170); toon(180, .14, .2, .1, 'triangle', 120); }
    if(soort==='ster') [659, 880, 1175].forEach((f,i) => toon(f, i*.09, .3, .06));
  }catch(e){}
}

// ---------- de laag over de bak ----------
let doeNu = null;
const PINCET = `<svg viewBox="0 0 200 200"><defs><linearGradient id="pcA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6f7"/><stop offset=".45" stop-color="#aeb6bb"/><stop offset=".6" stop-color="#e9edef"/><stop offset="1" stop-color="#6d767c"/></linearGradient></defs>
  <path d="M8 196 Q70 104 176 8 Q190 0 196 8 Q198 16 190 24 Q92 116 8 196Z" fill="#59636a"/><path d="M4 192 Q46 92 168 4 Q184 -4 192 6 Q196 14 186 22 Q76 104 4 192Z" fill="url(#pcA)" stroke="#5a646b" stroke-width="1.5"/><path d="M120 58l16 16M128 51l16 16M136 44l16 16" stroke="#7b858b" stroke-width="2.5"/></svg>`;
function doeStart(o){
  doeStop(true); if(!$('#dlg').hidden) sluit(); else render(); $('#toast').hidden = true;
  const el = document.createElement('div'); el.id = 'doe';
  el.innerHTML = `<canvas></canvas><div class="gereed ${o.klas||''}">${o.tool}</div><div class="doebalk"><b>${o.tekst}</b><span class="doevul"><i></i></span></div><button class="btn ghost doestop">${o.stop||'Stoppen'}</button>`;
  $('#scenebox').append(el); $('#sSpel').classList.add('doend');
  const sc = $('#scene').getBoundingClientRect(), box = el.getBoundingClientRect(), cv = el.querySelector('canvas'), r = Math.min(devicePixelRatio||1, 2);
  cv.width = box.width*r; cv.height = box.height*r;
  const c = cv.getContext('2d'); c.scale(r, r);
  const tool = el.querySelector('.gereed'), d = doeNu = {o, el, c, tool, box, sc, neer:false, x:box.width*.62, y:box.height*.6, t0:Date.now(), klaar:false};
  const kant = () => tool.classList.toggle('om', d.x > box.width*.64);  // aan de rechterkant het gereedschap spiegelen, dan blijft het in beeld
  const zet = e => { d.x = e.clientX-box.left; d.y = e.clientY-box.top; kant(); tool.style.left = d.x+'px'; tool.style.top = d.y+'px'; };
  tool.style.left = d.x+'px'; tool.style.top = d.y+'px';
  el.onpointerdown = e => { if(e.target.closest('.doestop')) return; e.preventDefault(); try{ el.setPointerCapture(e.pointerId); }catch(x){} zet(e); d.neer = true; if(!d.klaar && o.neer) o.neer(d); };
  el.onpointermove = e => { const x = d.x, y = d.y; zet(e); if(!d.klaar && o.beweeg) o.beweeg(d, Math.hypot(d.x-x, d.y-y)); };
  el.onpointerup = el.onpointercancel = () => { if(d.neer && !d.klaar && o.op) o.op(d); d.neer = false; };
  el.querySelector('.doestop').onclick = () => { doeStop(); if(o.gestopt) o.gestopt(); };
  if(o.tik) d.klok = setInterval(() => { if(!d.klaar) o.tik(d); }, 50);
  if(o.begin) o.begin(d);
  return d;
}
function doeStop(stil){
  if(!doeNu) return; clearInterval(doeNu.klok); doeNu.el.remove(); doeNu = null; $('#sSpel').classList.remove('doend'); if(!stil) render();
}
const doeVul = (d, f, kleur) => { const i = d.el.querySelector('.doevul i'); i.style.width = clamp(f,0,1)*100+'%'; if(kleur!==undefined) i.style.background = kleur; };
const doeZeg = (d, t) => { const b = d.el.querySelector('.doebalk b'); if(b.dataset.t !== t){ b.dataset.t = t; b.textContent = t; } };
function doeKlaar(d, wacht=500){ if(d.klaar) return; d.klaar = true; clearInterval(d.klok); doeVul(d, 1, ''); klank('ster'); setTimeout(() => { if(doeNu===d){ doeStop(true); d.o.klaar(); } }, wacht); }
function wijsAan(d, x, y, r){ const e = document.createElement('i'); e.className = 'wijs'; e.style.cssText = `left:${x}px;top:${y}px;width:${r*2}px;height:${r*2}px`; d.el.prepend(e); return e; }

// ---------- schrobben ----------
// Een ding afwassen in een bak met sop: wrijf het vuil weg met de spons (of een tandenborstel bij Lego).
function doeSchrob({img, naam, vies=.6, borstel, klaar}){
  const b = 300, el = document.createElement('div'); el.id = 'was';
  el.innerHTML = `<div class="wasbak"><b class="wt">Wrijf ${naam} schoon</b><div class="wd"><img src="${img}" alt=""><canvas width="${b}" height="${b}"></canvas></div><span class="doevul"><i></i></span><button class="btn ghost">Stoppen</button></div><div class="spons">${borstel ? `<svg viewBox="0 0 160 60"><rect x="0" y="18" width="150" height="15" rx="7.5" fill="#3b8fc4"/><rect x="3" y="20" width="140" height="4" rx="2" fill="#9fd2ef"/><g fill="#fdfdf8" stroke="#cfd8d8" stroke-width="1"><path d="M8 33h9v18h-9zM18 33h9v18h-9zM28 33h9v18h-9zM38 33h9v18h-9z"/></g></svg>` : '<img src="art/ic_spons.webp" alt="">'}</div>`;
  if(!$('#dlg').hidden) sluit(); document.body.append(el);
  const cv = el.querySelector('canvas'), c = cv.getContext('2d', {willReadFrequently:true}), wd = el.querySelector('.wd'), sp = el.querySelector('.spons'), vul = el.querySelector('.doevul i');
  let begin = 0, laatst = null, af = false, tel = 0;
  const som = () => { const a = c.getImageData(0,0,b,b).data; let s = 0; for(let i=3;i<a.length;i+=64) s += a[i]; return s; };
  const pic = new Image(); pic.onload = () => {
    const f = Math.min(b/pic.width, b/pic.height), w = pic.width*f, h = pic.height*f;
    for(let i=0;i<34+vies*50;i++){ const x = Math.random()*b, y = Math.random()*b, r = 14+Math.random()*34, g = c.createRadialGradient(x,y,0,x,y,r), k = ['92,78,38','70,86,40','104,72,40'][i%3];
      g.addColorStop(0, `rgba(${k},${.35+vies*.4})`); g.addColorStop(.7, `rgba(${k},${.2+vies*.25})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(0,0,b,b); }
    c.globalCompositeOperation = 'destination-in'; c.drawImage(pic, (b-w)/2, (b-h)/2, w, h); c.globalCompositeOperation = 'destination-out'; begin = som() || 1;
  }; pic.src = img;
  const dicht = () => el.remove();
  const veeg = e => {
    sp.style.left = e.clientX+'px'; sp.style.top = e.clientY+'px'; if(!laatst || !begin || af) return;
    const r = cv.getBoundingClientRect(), x = (e.clientX-r.left)/r.width*b, y = (e.clientY-r.top)/r.height*b, q = borstel ? 25 : 34;
    c.lineWidth = q*2; c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.moveTo(laatst.x, laatst.y); c.lineTo(x+.1, y); c.stroke();
    if(Math.hypot(x-laatst.x, y-laatst.y) > 5 || !tel){ laatst = {x,y};
      if(++tel%4===1){ klank('schrob'); const s = document.createElement('i'); s.className = 'bel'; const m = 9+Math.random()*22; s.style.cssText = `left:${x/b*100+Math.random()*12-6}%;top:${y/b*100+Math.random()*12-6}%;width:${m}px;height:${m}px`; wd.append(s); setTimeout(() => s.remove(), 1500); }
      if(tel%3===0){ const p = clamp((1-som()/begin)/.86, 0, 1); vul.style.width = p*100+'%'; if(p>=1){ af = true; c.globalCompositeOperation = 'source-over'; c.clearRect(0,0,b,b); wd.classList.add('blinkt'); el.querySelector('.wt').textContent = 'Blinkend schoon!'; klank('ster'); setTimeout(() => { dicht(); klaar(); }, 1000); } } }
  };
  el.onpointerdown = e => { if(e.target.closest('button')) return; e.preventDefault(); try{ el.setPointerCapture(e.pointerId); }catch(x){} const r = cv.getBoundingClientRect(); laatst = {x:(e.clientX-r.left)/r.width*b, y:(e.clientY-r.top)/r.height*b}; tel = 0; veeg(e); };
  el.onpointermove = veeg; el.onpointerup = el.onpointercancel = () => laatst = null;
  el.querySelector('button').onclick = () => { dicht(); render(); };
}


// ---------- Mijn Huisdier: zelf doen ----------
// In de test (?test) kan SNEL = true de vingerspelletjes overslaan.
let SNEL = /[?&]snel\b/.test(location.search);
const kanDoen = () => !SNEL && !!document.querySelector('#scene .vlak');
const midden = (d, el) => { const r = el.getBoundingClientRect(); return {x:r.left+r.width/2-d.box.left, y:r.top+r.height/2-d.box.top, w:r.width, h:r.height, el}; };
const dingEl = id => document.querySelector(`#scene .ding[data-i="${id}"]`);
const SCHEP = `<svg viewBox="0 0 160 160"><path d="M10 150 L78 82" stroke="#8a5a2b" stroke-width="12" stroke-linecap="round"/><path d="M70 70 L118 22 Q150 10 152 40 L104 104 Q84 112 70 96Z" fill="#e2e8ea" stroke="#6d767c" stroke-width="3"/><path d="M82 78 L126 34" stroke="#fff" stroke-width="3" opacity=".7"/></svg>`;
const KAN = `<svg viewBox="0 0 120 150"><defs><linearGradient id="kanh" x1="0" x2="1"><stop offset="0" stop-color="#dff1fa" stop-opacity=".9"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#9cc3d8" stop-opacity=".85"/></linearGradient></defs><g transform="rotate(-8 60 75)"><path d="M14 28 L4 14 L30 22Z" fill="#cfe6f2" stroke="#6f97ad" stroke-width="2"/><rect x="24" y="20" width="74" height="112" rx="14" fill="url(#kanh)" stroke="#6f97ad" stroke-width="3"/><rect x="30" y="64" width="62" height="62" rx="9" fill="#7fc0e6" opacity=".55"/><path d="M98 44 q22 6 18 36 q-4 22 -18 26" fill="none" stroke="#6f97ad" stroke-width="7"/></g></svg>`;

// Vullen door je vinger op een ding te houden (water, hooi). Bij water: loslaten bij het groene stuk.
function doeVullen({id, tool, klas, tekst, kleur='#58a9d8', overloop=true, klaar}){
  if(!dingEl(id) || !kanDoen()) return klaar(true, false);
  let v = 0;
  doeStart({tool, klas, tekst,
    begin:d => { const el = dingEl(id); const m = midden(d, el); d.bx = m.x; d.by = m.y; d.br = Math.max(40, m.w*.6); d.x = m.x; d.y = m.y - m.h*.2; d.tool.style.left = d.x+'px'; d.tool.style.top = d.y+'px'; wijsAan(d, m.x, m.y, d.br); if(overloop) d.el.querySelector('.doevul').classList.add('schenk'); },
    tik:d => {
      const raak = d.neer && Math.hypot(d.x-d.bx, d.y-d.by) < d.br*1.3; d.tool.classList.toggle('giet', !!raak);
      if(!raak){ if(d.neer) doeZeg(d, 'Iets dichterbij'); return; }
      v += .024; if(Math.round(v/.024)%4===0) klank(id==='hooi' ? 'schrob' : 'water');
      if(!overloop){ doeZeg(d, v < 1 ? 'Nog even…' : 'Vol!'); doeVul(d, v, kleur); if(v >= 1) doeKlaar(d, 500); return; }
      doeZeg(d, v < .62 ? 'Nog even doorschenken…' : v < .86 ? 'Nu loslaten!' : 'Stop, stop!'); doeVul(d, v, v < .62 ? kleur : v < .86 ? '#74b43f' : '#dc5138');
      if(v >= 1){ doeZeg(d, 'Oeps, over de rand! Nu is het strooisel nat.'); d.o.klaar = () => klaar(true, true); doeKlaar(d, 1100); }
    },
    op:d => { if(!overloop) return; if(v >= .62) doeKlaar(d, 450); else if(v > 0) doeZeg(d, 'Nog niet vol genoeg. Hou nog eens vast'); },
    klaar:() => klaar(true, false), gestopt:() => klaar(false)});
}
// Plasplekken en keutels opscheppen: tik erop (of veeg erover).
function doeOpruimen(klaar){
  const vies = () => { const b = $('#scene').getBoundingClientRect(); return [...document.querySelectorAll('#scene .plas, #scene .keutel')].filter(e => { if(e.dataset.weg) return false; const r = e.getBoundingClientRect(), x = r.left+r.width/2, y = r.top+r.height/2; return x > b.left+8 && x < b.right-8 && y > b.top+8 && y < b.bottom-8; }); };
  const begin = vies().length; if(!begin || !kanDoen()) return klaar(true);
  const pak = d => {
    let n = 0;
    vies().forEach(e => { const m = midden(d, e); if(Math.hypot(m.x-d.x, m.y-d.y) > Math.max(30, m.w*.6)) return;
      e.dataset.weg = 1; n++; e.style.transition = 'transform .45s ease-in, opacity .45s'; e.style.transform += ' scale(.2)'; e.style.opacity = 0; });
    if(n){ klank('pluk'); d.wijs && d.wijs.remove(); d.wijs = null; d.t0 = Date.now(); const los = vies().length; doeVul(d, 1-los/begin); doeZeg(d, los ? `Goed zo! Nog ${los}.` : 'Alles weg!'); if(!los) doeKlaar(d, 600); }
  };
  doeStart({tool:SCHEP, klas:'schep', tekst:'Tik op de natte plekjes en keutels', neer:pak, beweeg:d => { if(d.neer) pak(d); }, klaar:() => klaar(true), gestopt:() => klaar(false),
    tik:d => { if(d.wijs || Date.now()-d.t0 < 4500) return; const e = vies()[0]; if(!e) return doeKlaar(d); const m = midden(d, e); d.wijs = wijsAan(d, m.x, m.y, 30); }});
}
// Iets lekkers uit je hand: beweeg rustig vlak bij een dier. Te wild: dan schrikt het.
function doeUitHand({img, klaar}){
  if(!kanDoen() || !document.querySelector('#scene .dier')) return klaar(true);
  let zin = 0, wild = 0, weg = 0; handLos();
  const dichtsbij = d => { let b = null; document.querySelectorAll('#scene .dier').forEach(e => { const m = midden(d, e); m.a = Math.hypot(d.x-m.x, d.y-m.y); if(!b || m.a < b.a) b = m; }); return b; };
  doeStart({tool:`<img class="hand" src="art/ic_hand.webp" alt=""><img class="hapje" src="${img}" alt="">`, klas:'uithand', stop:'Stoppen', tekst:`Hou je hand stil vlak bij ${wie()}`,
    beweeg:(d, v) => { d.v = Math.max(d.v||0, v); },
    tik:d => {
      const g = dichtsbij(d); if(!g) return; const v = d.v||0; d.v = 0; if(Date.now() < weg) return;
      wild = wild*.86 + v*.14; handKijk(d.x+d.box.left, d.y+d.box.top, zin, g.el);
      const dicht = Math.max(g.w*.7, 70);
      if(wild > 22 && g.a < dicht*2){ wild = 0; zin = Math.max(0, zin-.35); weg = Date.now()+1200; S.stress = clamp(S.stress+1,0,100); { const b = BEEST.l[+g.el.dataset.d]; if(b){ b.kwam = 0; vlucht(b); } } doeVul(d, zin); return doeZeg(d, 'Oei, te snel. Ze schrikken. Rustig!'); }
      if(g.a > dicht*1.4){ zin = Math.max(0, zin-.006); doeZeg(d, 'Iets dichterbij, maar rustig'); }
      else if(v < 2.5){ zin += S.tam < 25 ? .010 : .018; doeZeg(d, zin < .4 ? 'Stil houden… ze snuffelen' : zin < .8 ? 'Ze komen dichterbij!' : 'Bijna…'); }
      else doeZeg(d, 'Stiller houden');
      doeVul(d, zin);
      if(zin >= 1){ klank('hap'); d.tool.querySelector('.hapje').style.opacity = 0; const el = g.el; el.style.transition = 'translate .2s'; el.style.translate = `${clamp(d.x-g.x,-g.w*.3,g.w*.3)}px 0`; setTimeout(() => { el.style.translate = ''; }, 500); doeZeg(d, 'Hap! Uit je hand!'); doeKlaar(d, 1100); }
    }, klaar:() => klaar(true), gestopt:() => klaar(false)});
}
