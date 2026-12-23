'use strict';
// ---------- hulpjes ----------
const $ = s => document.querySelector(s);
const rnd = (a,b) => a + Math.random()*(b-a);
const kans = p => Math.random() < p;
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SOORT_IDS = ['konijn','cavia','hamster','rat'];
const keyVan = soort => `huisdier.${soort}.v1`;
let S = null, D = SOORTEN.konijn;
const isH = () => S.soort==='hamster';
const isR = () => S.soort==='rat';
const korrelDier = () => isH() || isR();
const heeft = id => !!S.items[id];
const oordeel = (tabel, id) => tabel[id] && tabel[id].per ? tabel[id].per[S.soort] : null;
const namen = () => S.dieren.map(d=>esc(d.naam)).join(' en ');
const wie = () => S.dieren.length>1 ? namen() : esc(S.dieren[0].naam);
const ze = () => S.dieren.length>1 ? 'ze' : 'hij';
const Ze = () => S.dieren.length>1 ? 'Ze' : 'Hij';
const hun = () => S.dieren.length>1 ? 'hun' : 'zijn';
const gemG = () => S.dieren.reduce((a,d)=>a+d.g,0)/S.dieren.length;

function nieuweStaat(soort){
  const d = SOORTEN[soort];
  return {
    v:1, soort, dag:1, fase:'dag', dieren:[], combo:null,
    verblijf:null, bodem:null, items:{},
    hooi:100, verzadigd:80, vitC:70, schoon:100, plas:0, stress:20, tam:0,
    waterDag:1, hooiTekort:0, tand:0, dikScore:0, nagels:0, viesN:0, wakker:0, voorraad:0, alleen:0,
    gevaccineerd:false, grootSchoon:1, ziek:{}, t:{}, w:{snoep:0, start:1}, log:[],
    weetjes:{}, stats:{hooi:0, eten:0, schoon:0, weeg:0, vet:0, ziektes:[]}, kosten:{}, sterren:0
  };
}
function save(){ if(typeof proefBij==='function' && S && S.dieren && S.dieren.length) proefBij(); try{ localStorage.setItem(keyVan(S.soort), JSON.stringify(S)); localStorage.setItem('huisdier.actief', S.soort); }catch(e){} }
function load(soort){ try{ const s = JSON.parse(localStorage.getItem(keyVan(soort))); if(s && s.v===1 && s.dieren && s.dieren.length){ if(s.verblijf==='basis') s.verblijf='buiten'; return s; } }catch(e){} return null; }
function zetSoort(){ D = SOORTEN[S.soort]; }
function betaal(post, bedrag){ S.kosten[post] = (S.kosten[post]||0) + bedrag; }

function dlg(html, opts={}){
  const box = $('#dlgbox'); box.innerHTML = html; $('#dlg').hidden = false; box.scrollTop = 0;
  box.onclick = opts.onclick || null;
}
function sluit(){ $('#dlg').hidden = true; $('#dlgbox').onclick = null; render(); }
let toastT;
function toast(t){ const el=$('#toast'); el.textContent=t; el.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>el.hidden=true, 2800); }
function expert(t, soort=''){ return `<div class="expert ${soort}"><div class="av">🩺</div><div>${t}</div></div>`; }
function oordeelHtml(o){ if(!o) return ''; const [v,t] = o; return expert(`<b>${v==='goed'?'Goed!':v==='kan'?'Kan, maar...':'Niet doen!'}</b> ${t}`, v==='goed'?'good':v==='fout'?'bad':''); }
function leer(id){
  const W = WEETJES[id];
  if(!W || (W[2] && !W[2].includes(S.soort))) return '';
  if(!S.weetjes[id]){ S.weetjes[id]=S.dag; save(); return `<div class="expert good"><div class="av">📖</div><div><b>Nieuw weetje: ${W[0]}</b><br>${W[1]}</div></div>`; }
  return '';
}
function show(id){ document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on', s.id===id)); }
const ok = () => `<div class="row"><button class="btn" onclick="sluit()">Oké</button></div>`;

// ---------- start ----------
function openDier(soort, wissel){
  S = load(soort); zetSoort(); try{ localStorage.setItem('huisdier.actief', soort); }catch(_){}
  show('sSpel'); $('#dlg').hidden = true; posities = null;
  const d = S.dagIdx; tick(); render();
  if(d === S.dagIdx) toast(wissel ? `Je bent nu bij ${S.dieren.map(x=>x.naam).join(' en ')}` : `Welkom terug bij ${S.dieren.map(x=>x.naam).join(' en ')}!`);
}
function stapSoort(vrij, extra){
  const info = {
    konijn:'Groepsdier: je krijgt er twee. Veel ruimte, vooral hooi. Wordt 8 tot 10 jaar.',
    cavia:'Groepsdier: je krijgt er twee. Hooi en elke dag vitamine C. Wordt 4 tot 8 jaar.',
    hamster:'Goudhamster: leeft alleen. Nachtdier met een diepe graafbak. Wordt 2 tot 3 jaar.',
    rat:'Groepsdier: je krijgt er twee. Superslim, klimt graag en wordt heel tam. Wordt 2 tot 3 jaar.'
  };
  let h = `<h2>Welk huisdier kies je?</h2><p>Ze lijken op elkaar, maar ze hebben heel andere verzorging nodig. Lees goed.</p>`;
  if(extra) h += expert('Twee soorten dieren betekent: twee verblijven en twee keer zoveel werk. Een konijn en een cavia mogen nooit samen in één hok.');
  h += `<div class="big3" style="grid-template-columns:repeat(${vrij.length>3?2:vrij.length},1fr)">${vrij.map(k=>`<button class="choice" data-k="${k}"><div class="pv">${dierFoto(k, Object.keys(SOORTEN[k].kleuren)[0], 'zit')}</div><b>${SOORTEN[k].Naam}</b><span>${info[k]}</span></button>`).join('')}</div>`;
  h += `<div class="row"><button class="btn ghost" onclick="$('#dlg').hidden=true">Terug</button></div>`;
  dlg(h, {onclick: e => {
    const b = e.target.closest('.choice'); if(!b) return;
    S = nieuweStaat(b.dataset.k); zetSoort();
    stapVerblijf();
  }});
}
function keuzeLijst(titel, tekst, tabel, volgende, terug){
  let h = `<h2>${titel}</h2><p>${tekst}</p><div class="choices">`;
  for(const [k,v] of Object.entries(tabel)) h += `<button class="choice" data-k="${k}"><div class="em">${v.em||'▦'}</div><div><b>${v.naam}</b></div></button>`;
  h += `</div><div id="uitleg"></div>`;
  if(terug) h += `<div class="row"><button class="btn ghost" id="bTerug">Terug</button></div>`;
  dlg(h, {onclick: e => {
    if(e.target.id==='bTerug') return terug();
    const b = e.target.closest('.choice'); if(!b) return;
    document.querySelectorAll('.choice').forEach(c=>c.classList.toggle('sel', c===b));
    const v = tabel[b.dataset.k];
    $('#uitleg').innerHTML = oordeelHtml([v.oordeel, v.uitleg]) + `<div class="row"><button class="btn ghost" id="bAnders">Ik kies iets anders</button><button class="btn" id="bDoor">${v.oordeel==='fout'?'Toch deze':'Deze kies ik'}</button></div>`;
    $('#bAnders').onclick = e2 => { e2.stopPropagation(); $('#uitleg').innerHTML=''; b.classList.remove('sel'); };
    $('#bDoor').onclick = e2 => { e2.stopPropagation(); volgende(b.dataset.k); };
    $('#uitleg').scrollIntoView({behavior:'smooth', block:'nearest'});
  }});
}
function stapVerblijf(){
  keuzeLijst(`Waar gaat je ${D.naam} wonen?`, 'Kies een verblijf.', VERBLIJF[S.soort], k => { S.verblijf = k; stapBodem(); });
}
function stapBodem(){
  keuzeLijst('Wat leg je op de bodem?', 'Kies de bodembedekking.', BODEM[S.soort], k => { S.bodem = k; stapInrichten(true); }, stapVerblijf);
}
function stapInrichten(eerste){
  const ids = ITEM_VOLGORDE.filter(id => ITEMS[id].per[S.soort]);
  let h = `<h2>${eerste?'Richt het verblijf in':'Inrichten'}</h2><p>Tik op een ding om het erin te zetten of eruit te halen. Bij elk ding lees je of het een goed idee is.</p><div class="grid3">`;
  ids.forEach(id => { const it = ITEMS[id]; h += `<button class="item ${heeft(id)?'on':''}" data-i="${id}">${itemPic(id)}${it.naam}</button>`; });
  h += `</div><div id="uitleg"></div><div class="row"><button class="btn" id="bKlaar">${eerste?'Klaar, verder':'Klaar'}</button></div>`;
  dlg(h, {onclick: e => {
    if(e.target.id==='bKlaar'){
      if(eerste) return stapDieren();
      save(); return sluit();
    }
    const b = e.target.closest('.item'); if(!b) return;
    const id = b.dataset.i;
    if(heeft(id)) delete S.items[id]; else {
      S.items[id] = true;
      if(id==='wiel') delete S.items.wielklein;
      if(id==='wielklein') delete S.items.wiel;
      if(!eerste) betaal('Spullen', prijsItem(id));
    }
    document.querySelectorAll('.item').forEach(x=>x.classList.toggle('on', heeft(x.dataset.i)));
    $('#uitleg').innerHTML = `<p><b>${ITEMS[id].naam}</b></p>` + oordeelHtml(ITEMS[id].per[S.soort]);
  }});
}
function prijsItem(id){ return ({huisje:20, hooi:15, water:8, fles:7, voerbak:6, toilet:10, takken:5, graaf:15, plateau:20, tunnel:12, wiel:30, wielklein:8, zandbad:12, bal:10, steen:3, kerst:4, wiel2:25})[id] || 10; }
const COMBO = {
  konijn: {
    vm:{naam:'Vrouwtje + gecastreerd mannetje', oordeel:'goed', uitleg:'De beste combinatie, volgens het LICG.', sexen:['vrouw','man']},
    vv:{naam:'Twee vrouwtjes (zusjes)', oordeel:'kan', uitleg:'Gaat vaak goed als ze van jongs af samen zijn.', sexen:['vrouw','vrouw']},
    mm:{naam:'Twee mannetjes', oordeel:'fout', uitleg:'Gaat zelden goed. Ze gaan vechten om wie de baas is.', sexen:['man','man']},
    een:{naam:'Eén konijn', oordeel:'fout', uitleg:'Een konijn is een groepsdier. Alleen wordt hij eenzaam, hoeveel aandacht jij ook geeft.', sexen:['vrouw']}
  },
  rat: {
    vv:{naam:'Twee vrouwtjes', oordeel:'goed', uitleg:'Gaat meestal goed, zeker als ze van jongs af samen zijn.', sexen:['vrouw','vrouw']},
    mm:{naam:'Twee mannetjes', oordeel:'goed', uitleg:'Kan ook goed, liefst broertjes die samen zijn opgegroeid.', sexen:['man','man']},
    vm:{naam:'Mannetje + vrouwtje', oordeel:'fout', uitleg:'Niet doen (zonder castratie): dan krijg je heel snel heel veel jongen. Een rat kan elke maand een nest krijgen!', sexen:['vrouw','man']},
    een:{naam:'Eén rat', oordeel:'fout', uitleg:'Een rat is een groepsdier. Alleen verveelt hij zich en wordt hij eenzaam, hoe vaak je ook met hem speelt.', sexen:['vrouw']}
  },
  cavia: {
    vv:{naam:'Twee vrouwtjes', oordeel:'goed', uitleg:'Gaat meestal goed, zeker als ze van jongs af samen zijn.', sexen:['vrouw','vrouw']},
    vm:{naam:'Vrouwtje + gecastreerd mannetje', oordeel:'goed', uitleg:'Goed. Het mannetje moet minstens 6 weken voor het samenzetten gecastreerd zijn.', sexen:['vrouw','man']},
    mm:{naam:'Twee mannetjes', oordeel:'kan', uitleg:'Kan, als ze van jongs af samen zijn en er geen vrouwtjes in de buurt zijn.', sexen:['man','man']},
    een:{naam:'Eén cavia', oordeel:'fout', uitleg:'Een cavia is een groepsdier. Alleen wordt hij eenzaam en schrikkerig.', sexen:['vrouw']}
  }
};
function stapDieren(){
  if(isH()){ S.combo = 'een'; return stapKleur([kans(.5)?'man':'vrouw']); }
  const tab = Object.fromEntries(Object.entries(COMBO[S.soort]).map(([k,v])=>[k,{...v, em: k==='een'?'1️⃣':'2️⃣'}]));
  keuzeLijst(`Welke ${D.mv} neem je?`, `${D.mv.replace(/^./,c=>c.toUpperCase())} zijn groepsdieren. Kies wie er bij je komen wonen.`, tab, k => { S.combo = k; stapKleur(COMBO[S.soort][k].sexen); });
}
function stapKleur(sexen){
  const n = sexen.length;
  const sexTxt = sx => isH() ? '' : (sx==='man' ? (S.combo==='vm'&&!isR()?'gecastreerd mannetje':'mannetje') : 'vrouwtje');
  let h = `<h2>${n>1?`Je ${D.mv}`:`Je ${D.naam}`}</h2><p>Kies ${n>1?'voor elk dier ':''}een kleur en een naam.</p>`;
  sexen.forEach((sx,i) => {
    h += `<div class="card" style="margin-top:10px"><b>${n>1?`${D.Naam} ${i+1}`:''} ${sexTxt(sx)?`<span class="small">(${sexTxt(sx)})</span>`:''}</b>
      <div class="kleuren" data-d="${i}">${Object.entries(D.kleuren).map(([k,v],j)=>`<button class="kl ${j===i?'sel':''}" data-kl="${k}" title="${v.naam}">${dierFoto(S.soort,k,'zit')}<small>${v.naam}</small></button>`).join('')}</div>
      <input class="namein" data-n="${i}" maxlength="14" placeholder="Naam" autocomplete="off"></div>`;
  });
  h += `<div id="uitleg"></div><div class="row"><button class="btn" id="bStart">Welkom thuis!</button></div>`;
  dlg(h, {onclick: e => {
    const kl = e.target.closest('.kl');
    if(kl){ kl.parentNode.querySelectorAll('.kl').forEach(x=>x.classList.toggle('sel', x===kl)); return; }
    if(e.target.id==='bStart'){
      const nm = [...document.querySelectorAll('[data-n]')].map(i=>i.value.trim());
      if(nm.some(x=>!x)){ $('#uitleg').innerHTML = expert('Geef elk dier een naam.','bad'); return; }
      if(nm.length>1 && nm[0].toLowerCase()===nm[1].toLowerCase()){ $('#uitleg').innerHTML = expert('Geef ze allebei een andere naam.','bad'); return; }
      const kleuren = [...document.querySelectorAll('.kleuren')].map(k=>k.querySelector('.sel').dataset.kl);
      S.dieren = sexen.map((sx,i) => ({naam:nm[i], kleur:kleuren[i], sex:sx, g: D.start*rnd(.92,1.08), f: rnd(.92,1.08)}));
      S.log = [{dag:1, g:gemG()}];
      S.dagIdx = dagIndex(); S.fase = faseNu();
      // startkosten (ongeveer)
      betaal('Dieren', S.dieren.length * ({konijn:35, cavia:25, hamster:15, rat:15})[S.soort]);
      betaal('Verblijf', S.soort==='konijn' && S.verblijf==='buiten' ? 320 : ({kooi:80, glas:90, basis:250, kamer:120, groot:200, buiten:220, bak:150, buis:60})[S.verblijf]);
      betaal('Spullen', Object.keys(S.items).reduce((a,id)=>a+prijsItem(id),0));
      if(S.combo==='vm' && S.soort!=='hamster') betaal('Dierenarts', 0);
      save(); show('sSpel'); posities = null; render(); welkom();
    }
  }});
}
function welkom(){
  let h = `<h2>Welkom, ${wie()}! ${D.em}</h2>`;
  h += `<p>${Ze()} ${S.dieren.length>1?'zijn':'is'} nog jong en een beetje bang. Geef ${S.dieren.length>1?'ze':'hem'} de eerste dagen vooral rust.</p>`;
  if(isR()) h += expert('Ratten eten vooral <b>rattenvoer</b>, met af en toe groente en een stukje ei. Elke dag mogen ze even uit de kooi om te rennen en te ontdekken (🏃).') + leer('seoul');
  if(isH()) h += expert('Een hamster is een <b>nachtdier</b>. Overdag slaapt hij. De verzorging doe je vooral \'s avonds, als hij wakker wordt.');
  else h += expert(`Elke dag: <b>vers hooi</b>, vers water, een handje groente${S.soort==='cavia'?' met vitamine C':''}, een beetje korrels en plasplekken weg. Elke week: alles schoon en wegen.`);
  if(S.soort==='konijn') h += expert('Tip: ga in de eerste week naar de dierenarts om je konijnen te laten <b>vaccineren</b>.');
  if(S.soort==='konijn' && S.verblijf==='buiten') h += expert('Je konijnen wonen buiten. Het is winter: kijk elke dag of het water niet bevroren is, en zorg voor veel stro in het nachthok.') + leer('buiten');
  h += `<p class="small">De echte klok loopt mee: een speeldag duurt een echte dag. Wil je sneller? Gebruik de knop onderaan.</p>`;
  h += leer(isH() ? 'alleen' : isR() ? 'ratsamen' : 'samen');
  dlg(h + ok());
}

// ---------- scène ----------
let posities = null;
// Plek van spullen: [x 0..100 over de vloer, diepte 0 (achter) .. 1 (voor)], of [x, y, 'muur'] in de getekende scène.
const POS = {hangmat:[50,30,'muur'], touw:[24,22,'muur'], doos:[66,.6], huisje:[10,.15], hooi:[38,38,'muur'], water:[70,.8], fles:[92,34,'muur'], voerbak:[55,.85], toilet:[88,.4], takken:[26,.9],
  graaf:[24,.05], plateau:[62,.05], tunnel:[42,.5], wiel:[82,.0], wielklein:[82,.0], zandbad:[48,.25], bal:[20,.65], steen:[6,.95], wiel2:[82,.0], kerst:[50,10,'muur']};
const ISIZE = {hangmat:.9, touw:.5, doos:.9, huisje:1.15, hooi:.8, water:.55, fles:.35, voerbak:.5, toilet:.85, takken:.75, graaf:1, plateau:.95, tunnel:.95, wiel:.95, wielklein:.75, zandbad:.6, bal:.6, steen:.35, wiel2:.95, kerst:.8};
// Foto-achtergronden (Gemini). Alleen bij het goede verblijf; anders de getekende scène.
// crop en vloer in % van de foto. unit = breedte van een volwassen dier in % van de foto.
const FOTO = {
  konijn: {ok:() => S.verblijf==='buiten', bg:'art/in_konijn.webp', W:864, H:1152, crop:[0,100,0,100], v:{xlB:33,xrB:68,xlF:12,xrF:88,yb:58,yf:84}, unit:36, sB:.55,
    muur:{hooi:[79,57,.62], fles:[21,51,.45], kerst:[50,24,.9]}},
  cavia:  {ok:() => S.verblijf==='groot', bg:'art/in_cavia.webp', W:864, H:1152, crop:[0,100,0,100], v:{xlB:22,xrB:78,xlF:9,xrF:91,yb:59,yf:90}, unit:34, sB:.6,
    muur:{hooi:[42,50,.7], fles:[67,50,.52], kerst:[50,27,.9]}},
  rat:    {ok:() => S.verblijf==='groot', bg:'art/in_rat.webp', W:864, H:1152, crop:[0,100,0,100], v:{xlB:32,xrB:69,xlF:12,xrF:88,yb:68,yf:92}, unit:36, sB:.6,
    muur:{hangmat:[54,63,.62], touw:[60,49,.7], fles:[72,59,.52], hooi:[29,63,.6], kerst:[50,25,.8]}},
  hamster:{ok:() => S.verblijf==='bak' && S.bodem==='dik', bg:'art/in_hamster.webp', W:864, H:1152, crop:[0,100,0,100], v:{xlB:33,xrB:70,xlF:10,xrF:90,yb:55,yf:75}, unit:30, sB:.6,
    muur:{fles:[50,49,.52], hooi:[32,50,.6], kerst:[50,28,.8]}}
};
const foto = () => { const f = FOTO[S.soort]; return f && f.ok() ? f : null; };
function bodemH(){ return isH() ? ({dik:44, dun:12, watten:28})[S.bodem] : 34; }
const vloerY = diep => { const b = bodemH(); return 100 - b + b*(isH()?0.08:0.1) + diep*b*(isH()?0.35:0.75); };
// Van vloer-coördinaten (x 0..100, diepte 0..1) naar plek in de scène, met schaal voor perspectief.
function plaats(x, d, f = foto()){
  if(!f) return {l:x, t:vloerY(d), s:1};
  const v = f.v, [c0,c1,c2,c3] = f.crop;
  const xl = v.xlB + (v.xlF-v.xlB)*d, xr = v.xrB + (v.xrF-v.xrB)*d;
  const ix = xl + (xr-xl)*x/100, iy = v.yb + (v.yf-v.yb)*d;
  const sB = f.sB || .8;
  return {l:(ix-c0)/(c1-c0)*100, t:(iy-c2)/(c3-c2)*100, s:(sB+(1-sB)*d)};
}
function fotoPct(ix, iy, f){ const [c0,c1,c2,c3] = f.crop; return {l:(ix-c0)/(c1-c0)*100, t:(iy-c2)/(c3-c2)*100}; }
const eenheid = () => { const f = foto(); return f ? f.unit*100/(f.crop[1]-f.crop[0]) : ({konijn:30, cavia:26, hamster:22, rat:24})[S.soort]; };
const ZONDER_FOTO = [];
const itemImg = id => ZONDER_FOTO.includes(id) ? null : 'art/i_' + (id==='huisje' && isH() ? 'hamsterhuis' : id==='wiel2' ? 'wiel' : id) + '.webp';
const itemPic = (id, cls='') => { const src = itemImg(id); return src ? `<img src="${src}" alt="" draggable="false">` : `<span class="em itemem">${ITEMS[id].em}</span>`; };
const VARIANT = {konijn_wild:['lig'], cavia_rood:['eet'], hamster_goud:['slaap','wang'], rat_agouti:['eet']};
function dierImg(soort, kleur, pose){
  const k = `${soort}_${kleur}`, v = VARIANT[k] || [];
  if(pose==='slaap' && v.includes('slaap')) return `art/${k}_slaap.webp`;
  if(pose==='slaap' && v.includes('lig')) return `art/${k}_lig.webp`;
  if(pose==='lig' && v.includes('lig')) return `art/${k}_lig.webp`;
  if(pose==='eet' && v.includes('eet')) return `art/${k}_eet.webp`;
  if(pose==='eet' && v.includes('wang')) return `art/${k}_wang.webp`;
  return `art/${k}.webp`;
}
const FOTO_SOORTEN = ['konijn','cavia','hamster','rat'];
const dierFoto = (soort, kleur, pose, cls='') => FOTO_SOORTEN.includes(soort) ? `<img class="${cls}" src="${dierImg(soort,kleur,pose)}" alt="" draggable="false">` : svgDier(soort, SOORTEN[soort].kleuren[kleur], pose==='lig'?'zit':pose);
// Dieren niet precies op dezelfde plek: anders zie je er maar een.
function uitElkaar(l){
  for(let i=1;i<l.length;i++){ const a = l[i-1], b = l[i]; if(a.hol || b.hol || Math.abs(a.x-b.x) >= 38) continue;
    b.x = a.x > 48 ? Math.max(6, a.x-rnd(40,48)) : Math.min(90, a.x+rnd(40,48)); }
  return l;
}
function plekken(){
  const slaapt = isH() && S.fase==='dag';
  return uitElkaar(S.dieren.map((d,i) => {
    if(slaapt) return {x: 8, d: .3, pose:'slaap', flip:false, hol:true, verstopt: heeft('huisje')};
    const p = posities && posities[i];
    return p && !p.hol ? p : {x: rnd(10,85), d: foto() ? rnd(.55,1) : rnd(.3,1), pose:'zit', flip: kans(.5)};
  }));
}
function beweeg(){
  if(!S || !S.dieren.length || !$('#dlg').hidden || document.hidden) return;
  if(isH() && S.fase==='dag') return;
  posities = (posities || plekken()).map(p => {
    if(kans(.45)) return p;
    const r = Math.random(), pose = r < .3 ? 'eet' : (r < .4 && S.soort==='konijn') ? 'lig' : 'zit';
    const x = clamp(p.x + rnd(-30,30), 4, 92), d = foto() ? rnd(.55,1) : rnd(.2,1);
    if(isH() && heeft('wiel') && S.fase==='avond' && kans(.3)) return {x: POS.wiel[0], d: .02, pose:'zit', flip:false, wiel:true};
    return {x, d, pose, flip: x < p.x};
  });
  posities = uitElkaar(posities);
  renderDieren(true);
}
setInterval(beweeg, 3500);
function dierBreedte(d){ return clamp(eenheid() * Math.cbrt(d.g / D.volw), 4, 40); }
function renderDieren(anim){
  const laag = $('#dierLaag'); if(!laag) return;
  const pl = posities || plekken(); posities = pl;
  const f = foto();
  laag.innerHTML = S.dieren.map((d,i) => {
    const p = pl[i]; if(p.verstopt) return '';
    let w = dierBreedte(d), q = plaats(p.x, p.d, f);
    if(p.hol && f && f.hol){ q = fotoPct(f.hol[0], f.hol[1], f); q.s = .85; }
    if(p.wiel){ q.t -= eenheid()*0.35; }
    w *= q.s;
    return `<div class="dier ${p.pose!=='slaap'&&anim?'hop':''} ${p.wiel?'inwiel':''}" data-d="${i}" style="left:${q.l}%;top:${q.t}%;width:${w}%;z-index:${Math.round(q.t*10)}"><div style="transform:scaleX(${p.flip?-1:1})">${dierFoto(S.soort, d.kleur, p.pose)}</div>${p.pose==='slaap'?'<span class="zzz">z z z</span>':''}</div>`;
  }).join('');
}
function render(){
  if(!S) return;
  const nacht = S.fase==='avond';
  const b = BODEM[S.soort][S.bodem];
  const sc = $('#scene');
  const f = foto();
  const buiten = S.soort==='konijn' && S.verblijf==='buiten';
  const hok = isH() ? 'glas' : S.verblijf==='kamer' ? 'kamer' : 'hok';
  sc.classList.toggle('tuin', buiten && !f);
  sc.classList.toggle('foto', !!f);
  let h = f ? `<img class="waas" src="${f.bg}" alt="">` : '', laag = '';
  h += '<div class="vlak" id="vlak">';
  if(f){
    const [c0,c1,c2,c3] = f.crop;
    h += `<img class="fotobg" src="${f.bg}" alt="" style="width:${10000/(c1-c0)}%;left:${-c0*100/(c1-c0)}%;top:${-c2*100/(c3-c2)}%">`;
  } else {
    h += `<div class="wand"></div><div class="vloer"></div>${buiten?'<div class="nachthok"><i></i></div>':''}<div class="verblijf ${hok} ${buiten?'ren':''}">`;
    h += `<div class="bodem" style="background-color:${buiten?'#79a356':b.kleur};height:${bodemH()}%"></div>`;
  }
  // plas en keutels
  for(let i=0;i<Math.min(S.plas,8);i++){ const q = plaats(8+(i*37)%80, (i*0.37)%1, f); laag += `<div class="plas" style="left:${q.l}%;top:${q.t}%"></div>`; }
  if(S.schoon < 70) for(let i=0;i<Math.round((100-S.schoon)/8);i++){ const q = plaats(6+(i*23)%86, (i*0.29)%1, f); laag += `<div class="keutel" style="left:${q.l}%;top:${q.t}%"></div>`; }
  // spullen
  const u = eenheid();
  for(const id of ITEM_VOLGORDE) if(heeft(id) && ITEMS[id].per[S.soort]){
    let extra = '';
    if(id==='hooi') extra = `<span class="oud" style="background:${S.hooi<30?'#f6c1b5':'#e9f1d8'}">${Math.round(S.hooi)}%</span>`;
    if((id==='water'||id==='fles') && S.waterDag!==S.dag) extra = `<span class="oud">${S.bevroren?'ijs!':'oud'}</span>`;
    const ps = POS[id];
    let q = ps[2] ? (f ? plaats(ps[0], 0, f) : {l:ps[0], t:ps[1], s:1}) : plaats(ps[0], ps[1], f);
    if(ps[2] && f){ const m = f.muur && f.muur[id]; if(m){ q = fotoPct(m[0], m[1], f); q.s = m[2]; } else q.t -= u*0.35; }
    laag += `<div class="ding ${ps[2]?'hangt':''}" data-i="${id}" style="left:${q.l}%;top:${q.t}%;width:${u*ISIZE[id]*q.s}%;z-index:${Math.round(q.t*10)}">${itemPic(id)}${extra}</div>`;
  }
  if(S.t.eten && S.t.eten.length){ const q = plaats(POS.voerbak[0]+6, .95, f); laag += `<div class="ding" style="left:${q.l}%;top:${q.t}%;width:${u*.4}%;z-index:${Math.round(q.t*10)+1}"><img src="art/e_${S.t.eten[S.t.eten.length-1]}.webp" alt=""></div>`; }
  laag += `<div id="dierLaag"></div>`;
  if(f){
    h += laag;
    if(f.gaas){ const [x0,x1,y0,y1,kl] = f.gaas, a = fotoPct(x0,y0,f), z = fotoPct(x1,y1,f); h += `<div class="gaas" style="left:${a.l}%;top:${a.t}%;width:${z.l-a.l}%;height:${z.t-a.t}%;--kl:${kl}"></div>`; }
  } else h += laag + `</div>`;
  if(isH() && S.fase==='dag' && heeft('huisje')){ const q = plaats(POS.huisje[0], POS.huisje[1], f); h += `<span class="zzz" style="left:${q.l}%;top:${q.t - eenheid()*.6}%;z-index:2060">z z z</span>`; }
  h += '</div>';
  if(nacht) h += `<div class="nacht"></div>`;
  h += `<div class="rand"></div>`;
  sc.innerHTML = h;
  $('#hint').innerHTML = hint();
  fitScene();
  renderDieren(false);
  naamkaart(); renderMeters(); renderActs(); proefKnop(); fotoKijk();
  $('#bVolgende').textContent = S.fase==='dag' ? '🌙 Het wordt avond' : `😴 Naar bed`;
}
const ACTS = [
  ['hooi','Hooi','🌾'], ['eten','Groente','🥬'], ['korrels','Korrels','🥣'], ['water','Water','💧'], ['schoon','Schoon','🧹'],
  ['wennen','Wennen','✋'], ['extra','?','🏃'], ['kijk','Bekijken','🔍'], ['inricht','Inrichten','🛠️'], ['vet','Dierenarts','🩺']
];
function hint(){
  const n = wie();
  const z = Object.keys(S.ziek).filter(k=>!S.ziek[k].beh);
  if(z.length) return `${n}: ${ZIEKTES[z[0]].teken} Tik op 🔍 of 🩺.`;
  if(isH()){
    if(S.fase==='dag') return `${n} slaapt ${heeft('huisje')?'in zijn huisje':'in een hoekje'}. Laat hem lekker slapen. 's Avonds wordt hij wakker.`;
    if(!S.t.korrels) return `${n} is wakker en heeft honger. Tijd voor korrels!`;
    if(S.waterDag!==S.dag) return 'Het water is van gisteren. Even verversen?';
    if(S.voorraad>=3) return 'Hmm, wat ruikt er zo? Kijk eens in de voorraad (🧹).';
    return heeft('wiel') ? `${n} rent rondjes in het wiel. Tik op ❓ voor een vraag.` : `${n} graaft gangen in de bodem.`;
  }
  if(S.bevroren) return 'Brrr, het water is bevroren! Geef vers water.';
  if(isR()){
    if(!S.t.korrels) return `${n} snuffelen bij het voerbakje. Tijd voor rattenvoer!`;
    if(S.waterDag!==S.dag) return 'Het water is van gisteren. Even verversen (en het tuitje schoonmaken)?';
    if(S.plas >= 3) return 'Het ruikt een beetje. Even plekjes schoonmaken?';
    if(!S.t.extra) return `${n} staan op hun achterpootjes bij de deur. Ze willen eruit! (🏃)`;
    return `${n} klimmen rond en spelen. Tik op een rat of op ❓.`;
  }
  if(S.hooi < 30) return 'Het hooi is bijna op! Hooi is het allerbelangrijkste.';
  if(S.waterDag!==S.dag) return 'Het water is van gisteren. Even verversen?';
  if(S.plas >= 3) return 'Er zijn natte plasplekken. Even schoonmaken?';
  if(S.soort==='cavia' && S.vitC < 40) return 'Denk aan vitamine C! Paprika of peterselie?';
  if(!S.t.eten || !S.t.eten.length) return `${n} kijken je hoopvol aan. Groente?`;
  if(S.dag - (S.log[S.log.length-1]||{dag:0}).dag >= 7) return 'Al een week niet gewogen. Hoe zwaar zijn ze nu?';
  if(S.dag - S.grootSchoon >= 7) return 'Het is een week geleden: tijd voor een grote schoonmaak.';
  return S.fase==='avond' ? `${n} worden actief in de schemering.` : `${n} knabbelen aan het hooi. Tik op ❓ voor een vraag.`;
}
function fitScene(){
  const box = $('#scenebox'), sc = $('#scene'), v = $('#vlak'); if(!box || !v) return;
  const r = box.getBoundingClientRect(); if(!r.height) return;
  sc.style.width = r.width+'px'; sc.style.height = r.height+'px';
  const f = S && foto();
  // Het verblijf vult het hele vak (zoals een foto met 'cover'); de vloer blijft in beeld.
  const asp = f ? (f.crop[3]-f.crop[2])*f.H / ((f.crop[1]-f.crop[0])*f.W) : clamp(r.height/r.width, .62, .92);
  let w = clamp(r.height/asp, r.width, r.width*1.1), hgt = w*asp;  // hooguit 10% van de zijkanten kwijt
  const vy = f ? ((f.v.yb+f.v.yf)/2 - f.crop[2])/(f.crop[3]-f.crop[2]) : .72;  // midden van de vloer
  let top = clamp(r.height*.7 - vy*hgt, r.height - hgt, 0);
  v.style.width = w+'px'; v.style.height = hgt+'px'; v.style.left = (r.width-w)/2+'px'; v.style.top = top+'px';
}
let rsT; addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(()=>S && render(), 120); });

// ---------- acties ----------
$('#scene').onclick = e => { const d = e.target.closest('.dier'); if(d) aaien(+d.dataset.d); };
function actie(a){ ({hooi, eten:groente, korrels, water, schoon:schoonmaken, wennen, extra, kijk:bekijken, inricht:()=>stapInrichten(false), vet:dierenarts})[a](); }

function hooi(){
  if(heeft('hooi') && !korrelDier() && S.hooi < 95) return doeVullen({id:'hooi', tool:'<img src="art/i_hooi.webp" alt="">', klas:'hooi', tekst:'Hou je vinger op de hooiruif tot hij vol is', overloop:false, kleur:'#b9a04a', klaar:ja => { if(ja) hooiKlaar(); }});
  hooiKlaar();
}
function hooiKlaar(){
  if(!heeft('hooi') && !korrelDier()){ dlg(`<h2>🌾 Hooi</h2>${expert('Je hebt geen hooiruif. Je legt het hooi nu op de bodem: daar plassen ze op en dan eten ze het niet meer. Zet een hooiruif bij Inrichten!','bad')}${ok()}`); S.hooi = Math.max(S.hooi, 60); }
  else { S.hooi = 100; toast(korrelDier() ? 'Een plukje vers hooi om te knabbelen en mee te nestelen.' : 'De hooiruif is weer helemaal vol. 🌾'); }
  S.t.hooi = true; S.stats.hooi++; betaal('Hooi', korrelDier()?0.1:0.7);
  save(); render();
  if(!S.weetjes.hooi && !korrelDier()) dlg(`<h2>🌾 Hooi</h2>${leer('hooi')}${ok()}`);
}
function groente(){
  const ids = Object.keys(ETEN);
  let h = `<h2>🥬 Wat geef je?</h2><p>Kies iets om te geven. ${isH()?'Een hamster heeft maar een klein stukje nodig.':isR()?'Ratten krijgen af en toe groente of fruit. Ze worden snel dik!':'Een handje groente per dier per dag is genoeg.'}</p><div class="grid3">`;
  ids.forEach(id => h += `<button class="item" data-e="${id}"><img src="art/e_${id}.webp" alt="">${ETEN[id].naam}</button>`);
  h += `</div><div id="uitleg"></div><div class="row"><button class="btn" onclick="sluit()">Klaar</button></div>`;
  dlg(h, {onclick: e => {
    const b = e.target.closest('[data-e]'); if(!b) return;
    const id = b.dataset.e, it = ETEN[id], [v, t] = it.per[S.soort];
    S.t.eten = S.t.eten || [];
    let uit = '';
    if(S.t.eten.length >= 4){ uit = expert('Genoeg voor vandaag! Te veel groente in één keer geeft diarree.'); }
    else {
      S.t.eten.push(id); S.stats.eten++; betaal('Groente en snoep', 0.3);
      if(it.soort==='zoet') S.w.snoep++;
      if(v==='fout') S.t.fout = (S.t.fout||0) + (it.soort==='gif'?3:1);
      if(it.soort==='eiwit' && korrelDier()) S.t.eiwit = true;
      if(S.soort==='cavia') S.vitC = clamp(S.vitC + it.vitC*8, 0, 100);
      if(isH() && it.soort!=='eiwit' && v!=='fout') S.t.vers = true;
      b.classList.add('on');
      uit = oordeelHtml([v,t]);
      if(it.soort==='zoet') uit += leer('wortel');
      if(id==='paprika' || id==='peterselie') uit += leer('vitc');
      if(S.t.eten.length===1 && !korrelDier()) uit += leer(S.soort==='cavia'?'piepen':'oogjes');
    }
    $('#uitleg').innerHTML = uit;
    $('#uitleg').scrollIntoView({behavior:'smooth', block:'nearest'});
  }});
}
function korrels(){
  const hoofd = korrelDier();
  dlg(`<h2>🥣 Korrels</h2><p>${hoofd ? (isR() ? 'Rattenvoer is het hoofdvoer van je ratten.' : 'Hamstervoer is het hoofdvoer van je hamster.') : 'Korrels zijn een aanvulling op het hooi.'} Hoeveel geef je?</p>
    <div class="choices">
      <button class="choice" data-k="lepel"><div class="em">🥄</div><div><b>${isH()?'Een eetlepel hamstervoer':isR()?'Een afgemeten schepje rattenvoer':'Een eetlepel per dier'}</b><span>Afgemeten</span></div></button>
      <button class="choice" data-k="vol"><div class="em">🥣</div><div><b>Het bakje helemaal vol</b><span>Dan hebben ze genoeg</span></div></button>
      <button class="choice" data-k="mix"><div class="em">🌈</div><div><b>Kleurige mix met zaadjes en stukjes</b><span>Ziet er lekker uit</span></div></button>
    </div><div id="uitleg"></div>`, {onclick: e => {
      const b = e.target.closest('.choice'); if(!b) return;
      if(S.t.korrels){ $('#uitleg').innerHTML = expert('Je hebt vandaag al korrels gegeven.') + ok(); return; }
      const k = b.dataset.k; S.t.korrels = k; betaal('Korrels', 0.15);
      document.querySelectorAll('.choice').forEach(c=>c.classList.toggle('sel', c===b));
      let u = '';
      if(k==='lepel') u = oordeelHtml(['goed', hoofd ? 'Precies goed. Strooi het af en toe door de bodem, dan gaat hij zoeken.' : 'Precies goed. Zo blijven ze vooral hooi eten.']);
      if(k==='vol') u = oordeelHtml(['fout', isR() ? 'Te veel. Ratten worden heel snel dik, en dikke ratten krijgen vaker gezwellen.' : hoofd ? 'Te veel. Hij hamstert het allemaal weg en eet het snoepjes-deel eerst. Daar word je dik van.' : 'Te veel. Dan eten ze zich vol aan korrels en eten ze te weinig hooi. Slecht voor tanden en darmen, en ze worden dik.']);
      if(k==='mix') u = oordeelHtml(['kan', 'Ze pikken alleen het lekkerste eruit (zaadjes, gekleurde stukjes) en laten de rest liggen. Gewone korrels zijn beter.']);
      $('#uitleg').innerHTML = u + leer('korrels') + ok();
      save();
    }});
}
function water(){
  const id = heeft('water') ? 'water' : heeft('fles') ? 'fles' : null;
  if(id && !S.bevroren && S.waterDag!==S.dag) return doeVullen({id, tool:KAN, klas:'kan', tekst: id==='fles' ? 'Hou je vinger op de drinkfles en laat los bij het groene stuk' : 'Hou je vinger op de waterbak en laat los bij het groene stuk', klaar:(ja, over) => {
    if(!ja) return;
    if(over){ S.plas = Math.min(S.plas+2, 8); S.schoon = clamp(S.schoon-8, 0, 100); }
    waterKlaar(over);
  }});
  waterKlaar();
}
function waterKlaar(over){
  S.waterDag = S.dag; const wasBevroren = S.bevroren; S.bevroren = false; betaal('Water', 0);
  if(wasBevroren){ dlg(`<h2>💧 Water</h2>${expert('Je hakt het ijs eruit en geeft vers, lauw water. Goed dat je keek!','good')}${leer('vriezen')}${ok()}`); save(); return render(); }
  if(over) toast('Vers water, maar er is wat over de rand gegaan. Dat natte strooisel moet eruit.'); else toast(heeft('water') ? 'Vers water in de bak. 💧' : heeft('fles') ? 'De fles is gevuld. Tuitje gecheckt!' : 'Vers water.');
  if(!heeft('water') && !heeft('fles')) dlg(`<h2>💧 Water</h2>${expert('Je hebt geen waterbak of drinkfles in het verblijf! Zet er een neer bij Inrichten.','bad')}${ok()}`);
  save(); render();
}
function schoonmaken(){
  let h = `<h2>🧹 Schoonmaken</h2><div class="choices">
    <button class="choice" data-k="plas"><div class="em">🧻</div><div><b>${isH()?'Toiletplekje en etensresten':'Plasplekken en etensresten'}</b><span>Elke dag</span></div></button>`;
  if(isH()) h += `<button class="choice" data-k="voorraad"><div class="em">🕵️</div><div><b>Voorraadkamer checken</b><span>Ligt er iets wat kan bederven?</span></div></button>
    <button class="choice" data-k="half"><div class="em">🧽</div><div><b>Grote schoonmaak, deel van de bodem laten liggen</b><span>Elke week</span></div></button>
    <button class="choice" data-k="alles"><div class="em">🫧</div><div><b>Alles eruit, alles nieuw</b><span>Lekker fris</span></div></button>`;
  else h += `<button class="choice" data-k="alles"><div class="em">🫧</div><div><b>Grote schoonmaak: alles eruit, nieuw strooisel</b><span>Elke week</span></div></button>`;
  h += `</div><div id="uitleg"></div>`;
  dlg(h, {onclick: e => {
    const b = e.target.closest('.choice'); if(!b) return;
    const k = b.dataset.k;
    const toon = u => { save(); render(); dlg(`<h2>🧹 Schoonmaken</h2>${u}${ok()}`); };
    if(k==='plas' && (S.plas > 0 || S.schoon < 70) && kanDoen()){ $('#dlg').hidden = true; return doeOpruimen(ja => { if(ja){ schoonEffect(k); toast('Alles opgeruimd! Zo blijft het fris en blijven de pootjes gezond.'); } save(); render(); }); }
    if((k==='alles' || k==='half') && kanDoen()){ $('#dlg').hidden = true; return doeSchrob({img: heeft('voerbak') ? 'art/i_voerbak.webp' : 'art/i_water.webp', naam: heeft('voerbak') ? 'het voerbakje' : 'de waterbak', vies:.7, klaar:() => toon(schoonEffect(k))}); }
    document.querySelectorAll('.choice').forEach(c=>c.classList.toggle('sel', c===b));
    $('#uitleg').innerHTML = schoonEffect(k) + ok(); save();
  }});
}
function schoonEffect(k){
  let u = '';
    if(k==='plas'){ S.plas = 0; S.t.plas = true; S.schoon = clamp(S.schoon + 15, 0, 100); u = oordeelHtml(['goed','Natte plekjes en oud eten weg. Zo blijft het fris en blijven de pootjes gezond.']); betaal('Strooisel', 0.3); }
    if(k==='voorraad'){ const was = S.voorraad; S.voorraad = 0; u = was>=3 ? expert('Bah! Er lag een stuk beschimmelde komkommer in zijn voorraad. Weggehaald. Goed dat je keek!','bad') : expert('Alleen droge korrels. Prima, die mag hij houden.','good'); u += leer('hamsteren'); }
    if(k==='half'){ S.schoon = 100; S.plas = 0; S.grootSchoon = S.dag; S.voorraad = 0; S.t.plas = true; u = oordeelHtml(['goed','Fris, maar het ruikt nog naar thuis. Zo raakt hij niet gestrest.']) + leer('geur'); betaal('Strooisel', 4); S.stats.schoon++; }
    if(k==='alles'){
      S.schoon = 100; S.plas = 0; S.grootSchoon = S.dag; S.t.plas = true; S.stats.schoon++; betaal('Strooisel', isH()?8:6);
      if(isH()){ S.voorraad = 0; S.stress = clamp(S.stress + 25, 0, 100); u = oordeelHtml(['kan','Super schoon, maar zijn hele voorraad en zijn vertrouwde geur zijn weg. Hij is gestrest en gaat alles opnieuw opbouwen.']) + leer('geur'); }
      else u = oordeelHtml(['goed','Alles schoon en nieuw strooisel. Doe dit elke week.']) + leer('schoon');
    }
  return u;
}
function wennen(){
  if(isH() && S.fase==='dag') return wakker();
  const n = wie();
  dlg(`<h2>✋ Wennen</h2><p>Hoe ga je met ${n} om?</p><div class="choices">
    <button class="choice" data-k="rustig"><div class="em">🧘</div><div><b>Rustig erbij zitten met iets lekkers in je hand</b><span>Ze mogen zelf komen</span></div></button>
    <button class="choice" data-k="aaien"><div class="em">🤚</div><div><b>Zacht aaien over de rug</b><span>Als ze naar je toe komen</span></div></button>
    <button class="choice" data-k="optillen"><div class="em">🤲</div><div><b>Optillen en knuffelen</b><span>Op schoot</span></div></button>
  </div><div id="uitleg"></div>`, {onclick: e => {
    const b = e.target.closest('.choice'); if(!b) return;
    const k = b.dataset.k; let u = '';
    if(S.t.wennen){ $('#uitleg').innerHTML = expert('Genoeg voor vandaag. Elke dag een beetje werkt beter dan heel lang in één keer.') + ok(); return; }
    if(k==='rustig' && kanDoen() && !b.dataset.klaar){ $('#dlg').hidden = true; const lekker = isR()||isH() ? (isH() ? 'e_wortel' : 'e_ei') : S.soort==='cavia' ? 'e_paprika' : 'e_peterselie';
      return doeUitHand({img:`art/${lekker}.webp`, klaar:ja => { if(!ja) return render(); S.stats.hand = (S.stats.hand||0)+1; wennen(); const c = document.querySelector('#dlgbox .choice[data-k=rustig]'); if(c){ c.dataset.klaar = 1; c.click(); } }}); }
    S.t.wennen = k;
    if(k==='rustig'){ S.tam = clamp(S.tam + (S.stress>60?3:7), 0, 100); u = expert(S.tam<25 ? `${n} kijken van een afstandje. Eentje snuffelt heel even aan je hand. Een begin!` : S.tam<60 ? `${n} komen naar je toe en pakken het blaadje uit je hand.` : `${n} klimmen bijna op je schoot. Ze vertrouwen je!`, 'good') + leer('wennen'); }
    if(k==='aaien'){ if(S.tam<25){ S.stress = clamp(S.stress+8,0,100); u = expert(`${n} schrikken en rennen naar ${heeft('huisje')?'het huisje':'een hoek'}. Ze kennen je nog niet goed. Eerst rustig erbij zitten.`,'bad'); } else { S.tam = clamp(S.tam+5,0,100); u = expert(isH() ? 'Hij snuffelt aan je vingers en laat zich heel even aaien.' : isR() ? 'Ze laten zich aaien en likken aan je vingers. Soms knarsen ze zacht met hun tanden: dat doen ratten als ze het fijn vinden.' : `${n} doen hun ogen half dicht. Fijn! ${S.soort==='konijn'?'Konijnen houden van aaien over het voorhoofd.':'Cavia\'s maken soms een zacht pruttelgeluidje als ze het fijn vinden.'}`,'good'); } }
    if(k==='optillen'){
      if(isR()){ if(S.tam<30){ S.stress = clamp(S.stress+10,0,100); u = expert('Ze schieten weg. Ze kennen je nog niet goed. Eerst rustig je hand in de kooi met iets lekkers.','bad'); } else { S.tam = clamp(S.tam+8,0,100); u = expert('Je schuift je hand onder de buik en tilt hem op. Hij klimt meteen naar je schouder en snuffelt aan je oor. Ratten vinden dit leuk als ze je kennen!','good'); } u += leer('staartrat'); }
      else if(isH()){ if(S.tam<40){ S.stress = clamp(S.stress+15,0,100); u = expert('Au! Hij bijt in je vinger. Hij vond het eng. Laat hem eerst op je hand klimmen voor iets lekkers.','bad'); } else { S.tam = clamp(S.tam+4,0,100); u = expert('Hij klimt zelf op je hand en je schept hem voorzichtig op. Laag boven de grond, zodat hij niet kan vallen.','good'); } }
      else { S.stress = clamp(S.stress+(S.tam<50?15:6),0,100); u = expert(S.tam<50 ? 'Ze spartelen en krabben. Prooidieren vinden opgetild worden eng: voor hen voelt het als gepakt worden door een roofvogel.' : 'Ze laten het toe, maar echt genieten doen ze niet. Liever aaien op de grond. Optillen doe je met twee handen, en de kont ondersteunen.','bad') + leer('tillen') + (S.soort==='konijn'?leer('nekvel'):''); }
    }
    document.querySelectorAll('.choice').forEach(c=>c.classList.toggle('sel', c===b));
    $('#uitleg').innerHTML = u + ok(); save();
  }});
}
function wakker(){
  dlg(`<h2>😴 Hij slaapt</h2><p>${wie()} ligt diep te slapen in ${heeft('huisje')?'zijn huisje':'een hoekje'}. Wil je hem wakker maken?</p>
    <div class="row"><button class="btn ghost" id="wNee">Nee, laat maar slapen</button><button class="btn alt" id="wJa">Ja, even wakker maken</button></div><div id="uitleg"></div>`,
    {onclick: e => {
      if(e.target.id==='wNee'){ $('#uitleg').innerHTML = expert('Goed zo. Vanavond is hij wakker en dan is hij veel vrolijker.','good') + leer('nachtdier') + ok(); }
      if(e.target.id==='wJa'){ S.wakker++; S.stress = clamp(S.stress+18,0,100); S.tam = clamp(S.tam-4,0,100); $('#uitleg').innerHTML = expert('Hij schrikt wakker, piept boos en bijt je in je vinger! Zou jij het fijn vinden als iemand je om 3 uur \'s nachts wakker schudt?','bad') + leer('nachtdier') + ok(); save(); }
    }});
}
function aaien(i){
  const d = S.dieren[i]; if(!d) return;
  if(isH() && S.fase==='dag') return wakker();
  const k = D.kleuren[d.kleur];
  const zinnen = {
    konijn:['snuffelt met zijn neus','poetst zijn oren','ligt languit te relaxen','maakt een binky!','stampt een keer: wat was dat voor geluid?'],
    cavia:['knabbelt aan een sprietje hooi','piept: wiek wiek!','maakt een popcornsprongetje!','loopt achter de ander aan in een treintje','ligt half te slapen met open ogen'],
    rat:['wast zijn snorharen met zijn pootjes','sleept een stukje papier naar het huisje','ligt languit in de hangmat te slapen','komt nieuwsgierig naar je toe','knarst zachtjes met zijn tanden: hij is tevreden'],
    hamster:['propt zijn wangzakken vol','poetst zijn snorharen','graaft een tunnel','staat op zijn achterpootjes te snuffelen','rent naar zijn voorraadkamer']
  }[S.soort];
  const z = zinnen[Math.floor(Math.random()*zinnen.length)];
  let extra = '';
  if(z.includes('binky')) extra = leer('binky');
  if(z.includes('popcorn')) extra = leer('popcorn');
  if(z.includes('stampt')) extra = leer('stampen');
  if(z.includes('wangzakken')) extra = leer('hamsteren');
  dlg(`<h2>${esc(d.naam)}</h2><div class="groot">${dierFoto(S.soort, d.kleur, z.includes('slapen')||z.includes('relaxen')?'slaap':z.includes('knabbelt')||z.includes('wangzakken')?'eet':'zit')}</div><p>${esc(d.naam)} ${z}.</p>
    <p class="small">${k.naam} · ${isH()?'':(d.sex==='man'?(S.combo==='vm'?'gecastreerd mannetje':'mannetje'):'vrouwtje')+' · '}${Math.round(d.g)} gram</p>${extra}${ok()}`);
}
function extra(){
  if(isH()){
    if(S.fase==='dag') return wakker();
    S.t.extra = true; S.stats.extra = (S.stats.extra||0)+1; S.stress = clamp(S.stress-10,0,100);
    dlg(`<h2>🔎 Voer verstoppen</h2><p>Je strooit een paar korrels door de bodem en verstopt er een onder een stukje hooi.</p>${expert('Hij gaat meteen op zoek, met zijn neus in de lucht. Zoeken naar eten is voor een hamster het leukste wat er is.','good')}${leer('graven')}${ok()}`);
    return save();
  }
  S.t.extra = true; S.stats.extra = (S.stats.extra||0)+1;
  if(isR()){ S.stress = clamp(S.stress-14,0,100); S.tam = clamp(S.tam+3,0,100);
    dlg(`<h2>🏃 Loslopen</h2><p>${wie()} mogen een uurtje vrij rondlopen op je kamer.</p>${expert('Ze klimmen over je benen, verstoppen zich onder je trui en onderzoeken alles. Ratten hebben dit elke dag nodig.','good')}${expert('Let op: kabels weg, geen giftige planten, en houd ze in het oog. Ze knagen overal aan!')}${leer('slim')}${ok()}`);
    save(); return render(); }
  const krap = S.verblijf==='kooi';
  S.stress = clamp(S.stress - (krap?18:10), 0, 100);
  dlg(`<h2>🏃 Loslopen</h2><p>${wie()} mogen een paar uur rennen in ${S.verblijf==='kamer'?'de hele kamer':S.verblijf==='buiten'?'de tuin, onder toezicht':'een grote ren'}.</p>${expert(krap ? 'Goed dat je dit doet: in die kleine kooi kunnen ze niet rennen. Eigenlijk moeten ze elke dag uren loslopen.' : S.soort==='konijn' ? 'Ze rennen rondjes en maken sprongen. Konijnen moeten minstens drie sprongen achter elkaar kunnen maken.' : 'Ze rennen achter elkaar aan door de ren. Let op: cavia\'s schrikken van harde geluiden.','good')}${leer(S.soort==='konijn'?'ruimte':'oogjes')}${S.soort==='konijn'?expert('Let op snoeren en kabels: konijnen knagen overal doorheen!'):''}${ok()}`);
  save(); render();
}
function bekijken(){
  S.t.kijk = true;
  let h = `<h2>🔍 Gezondheidscheck</h2><p>Je bekijkt ${wie()} van dichtbij.</p>`;
  const r = (ok, goed, slecht) => `<div class="card" style="margin-top:6px">${ok?'✅':'⚠️'} ${ok?goed:slecht}</div>`;
  h += r(!S.ziek.tanden, 'Tanden: mooi recht en niet te lang.', 'Tanden: te lang! Ze kunnen niet goed eten. Naar de dierenarts.');
  h += r(S.nagels < 28 && !S.ziek.nagels, 'Nagels: nog goed.', 'Nagels: lang. Tijd om te knippen.');
  h += r(!S.ziek.diarree && !S.ziek.darm, `${isH()?'Keutels':'Keutels'}: mooi rond en droog.`, S.ziek.darm ? 'Keutels: bijna geen! Dat is alarm.' : 'Achterkant: vies en nat. Diarree!');
  h += r(!S.ziek.voetzool, 'Voetzolen: zacht en roze.', 'Voetzolen: rode, kale plekjes.');
  h += r(!S.ziek.scheur && !S.ziek.myxo, 'Vacht en ogen: glanzend en helder.', S.ziek.myxo ? 'Ogen: dik en ontstoken!' : 'Vacht: ruw. En hij beweegt stijf.');
  h += r(S.verzadigd >= 40, 'Buikje: goed gevuld.', 'Hij voelt mager aan. Krijgt hij genoeg te eten?');
  h += r(S.stress < 60, 'Gedrag: nieuwsgierig en ontspannen.', 'Gedrag: schrikkerig en onrustig.');
  if(S.nagels >= 20) h += `<div class="row"><button class="btn alt" id="bKnip">✂️ Nagels knippen</button></div>`;
  h += `<div class="row"><button class="btn ghost" id="bWeeg">⚖️ Wegen</button><button class="btn" onclick="sluit()">Klaar</button></div>`;
  dlg(h, {onclick: e => {
    if(e.target.id==='bWeeg') wegen();
    if(e.target.id==='bKnip') knippen();
  }});
}
function knippen(){
  dlg(`<h2>✂️ Nagels knippen</h2><p>Wie knipt de nagels?</p><div class="choices">
    <button class="choice" data-k="zelf"><div class="em">🙋</div><div><b>Ik doe het zelf, met papa of mama erbij</b><span>De dierenarts heeft laten zien hoe het moet</span></div></button>
    <button class="choice" data-k="vet"><div class="em">🩺</div><div><b>De dierenarts</b><span>Kost ongeveer € 15</span></div></button>
  </div><div id="uitleg"></div>`, {onclick: e => {
    const b = e.target.closest('.choice'); if(!b) return;
    if(b.dataset.k==='vet') betaal('Dierenarts', 15);
    S.nagels = 0; delete S.ziek.nagels;
    $('#uitleg').innerHTML = expert(b.dataset.k==='zelf' ? 'Gelukt! Alleen het witte puntje eraf. In het roze deel zit een bloedvaatje, daar mag je nooit in knippen.' : 'De dierenarts knipt ze in een paar minuten. Ze kijkt meteen ook naar de tanden.','good') + leer('nagels') + ok();
    save();
  }});
}
function wegen(){
  S.dieren.forEach(d => d.gewogen = Math.round(d.g));
  S.log.push({dag:S.dag, g:gemG()}); S.stats.weeg++; S.t.weeg = true;
  const vorig = S.log.length>1 ? S.log[S.log.length-2] : null;
  let h = `<h2>⚖️ Wegen</h2>${S.dieren.map(d=>`<div class="card" style="margin-top:6px"><b>${esc(d.naam)}: ${Math.round(d.g)} gram</b></div>`).join('')}`;
  if(vorig && vorig.dag < S.dag){ const v = gemG() - vorig.g; h += expert(v > 0 ? `Gemiddeld ${Math.round(v)} gram zwaarder dan op dag ${vorig.dag}. ${gemG() >= D.volw ? 'Volwassen!' : 'Ze groeien goed.'}` : `Gemiddeld ${Math.round(-v)} gram lichter dan op dag ${vorig.dag}. Dat is een waarschuwing: eten ze wel goed?`, v>0?'good':'bad'); }
  h += `<div class="row"><button class="btn ghost" onclick="boek('groei')">Groeilijn</button><button class="btn" onclick="sluit()">Oké</button></div>`;
  save(); dlg(h);
}
function dierenarts(){
  const zieke = Object.keys(S.ziek);
  let h = `<h2>🩺 Bij de dierenarts</h2><div class="vet"><img class="bg" src="art/bg_vet.webp" alt="">${S.dieren.map((d,i)=>`<div class="vd" style="left:${S.dieren.length>1?18+i*22:28}%">${dierFoto(S.soort,d.kleur,'zit')}</div>`).join('')}</div>`;
  const kosten = 45; betaal('Dierenarts', kosten); S.stats.vet++;
  if(!zieke.length) h += expert(`De dierenarts bekijkt ${wie()} en luistert naar hart en buik. "Alles ziet er gezond uit!"`, 'good');
  zieke.forEach(k => { const z = ZIEKTES[k]; S.ziek[k].beh = true; if(k==='nagels'){ S.nagels = 0; } if(!S.stats.ziektes.includes(z.naam)) S.stats.ziektes.push(z.naam);
    h += `<div class="card" style="margin-top:8px"><b>${z.naam}</b>${z.teken}<br><b>Oorzaak:</b> ${z.oorzaak}<br><b>Behandeling:</b> ${z.beh}</div>`; });
  if(S.soort==='konijn' && !S.gevaccineerd){
    h += expert(`"Zal ik ze meteen vaccineren tegen myxomatose en RHD? Kost ongeveer € 55 per konijn."`);
    h += `<div class="row"><button class="btn alt" id="bVac">💉 Ja, vaccineren</button></div>`;
  }
  h += `<p class="small">Consult: ongeveer € ${kosten}. Alles wat je uitgeeft staat in je boek onder Kosten.</p>`;
  h += leer(S.soort==='konijn'?'enten':'kosten') + ok();
  save();
  dlg(h, {onclick: e => {
    if(e.target.id==='bVac'){ S.gevaccineerd = true; betaal('Dierenarts', 55*S.dieren.length); e.target.replaceWith(Object.assign(document.createElement('div'), {innerHTML: expert('Prik gehad! Over een jaar weer.','good')})); save(); }
  }});
}

// ---------- tijd ----------
// Een speeldag loopt van 7:00 tot 7:00. Overdag 7-17, avond 17-7. Zelf doorklikken mag ook altijd.
const TEST = /[?&]test\b/.test(location.search);
const AVOND = 17, OCHTEND = 7;
function dagIndex(d = new Date()){ const x = new Date(d.getTime() - OCHTEND*3600e3); return Math.round(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())/864e5); }
function faseNu(d = new Date()){ const h = d.getHours(); return (h>=OCHTEND && h<AVOND) ? 'dag' : 'avond'; }
function naarAvond(stil){
  S.fase = 'avond'; posities = null;
  if(stil) return;
  save(); render();
  if(isH()) dlg(`<h2>Het is avond 🌙</h2><p>${wie()} wordt wakker, rekt zich uit en komt uit zijn huisje. Nu is het tijd voor de verzorging!</p>${ok()}`);
}
function volgende(){
  if(S.fase==='dag') return naarAvond(false);
  const v = nacht(); S.geklikt = true; save(); posities = null; render(); ochtendMelding(v, 1);
}
$('#bVolgende').onclick = () => volgende();
function tick(){
  if(!S || !S.dieren.length || TEST) return;
  if(S.dagIdx == null){ S.dagIdx = dagIndex(); S.fase = faseNu(); }
  const nu = dagIndex();
  let alles = [], gemist = 0;
  if(S.dagIdx < nu){
    gemist = nu - S.dagIdx;
    const afsluiten = (S.geklikt && !Object.keys(S.t).length) ? 0 : 1;
    const nachten = Math.min(45, afsluiten + gemist - 1);
    for(let i=0; i<nachten; i++){ if(S.fase==='dag') naarAvond(true); alles.push(...nacht()); }
    S.dagIdx = nu; S.geklikt = false;
    if(faseNu()==='avond') naarAvond(true);
    save(); render();
    if(nachten > 0) ochtendMelding([...new Set(alles)], gemist);
    return;
  }
  if(faseNu()==='avond' && S.fase==='dag' && !S.geklikt){ naarAvond(false); return; }
}
setInterval(tick, 30000);
document.addEventListener('visibilitychange', () => { if(!document.hidden) tick(); });

function nacht(){
  const v = [], n = wie(), t = S.t, dier = !korrelDier(), groep = !isH();
  // eten
  const hooiNodig = dier ? 55 : 8;
  const korrelsTeVeel = t.korrels==='vol';
  const gegeten = Math.min(S.hooi, hooiNodig * (korrelsTeVeel ? .6 : 1));
  S.hooi = clamp(S.hooi - gegeten - (dier ? 8 : 2), 0, 100);
  if(dier){
    if(gegeten < hooiNodig*0.6){ S.hooiTekort++; v.push(`Het hooi was op. ${n} hebben te weinig kunnen kauwen.`); }
    else S.hooiTekort = Math.max(0, S.hooiTekort-1);
    S.tand += (gegeten < hooiNodig*0.6 ? 1 : -1) + (heeft('takken') ? -0.5 : 0.3) + (korrelsTeVeel ? 0.5 : 0);
  } else {
    S.tand += heeft('takken') ? -0.5 : 0.4;
  }
  S.tand = clamp(S.tand, 0, 20);
  let voeding = dier ? (gegeten/hooiNodig)*70 + (t.korrels?15:0) + (t.eten&&t.eten.length?15:0) : (t.korrels?70:0) + (t.eten&&t.eten.length?15:0) + (t.eiwit?15:0) + (isR()&&!t.korrels&&S.verzadigd>40?10:0);
  if(dier && S.hooi===0 && gegeten < 10) voeding = Math.min(voeding, 25);
  S.verzadigd = clamp(S.verzadigd*0.3 + voeding*0.7, 0, 100);
  if(isR() && !t.korrels) v.push(`Het voerbakje was leeg. ${n} hebben honger.`);
  if(isH() && !t.korrels) v.push(`Het voerbakje was leeg. ${n} heeft van zijn voorraad gegeten.`);
  if(korrelsTeVeel || S.w.snoep > 2) S.dikScore++; else S.dikScore = Math.max(0, S.dikScore-0.5);
  if(t.korrels==='mix') S.dikScore += 0.5;
  // vitamine C (cavia)
  if(S.soort==='cavia'){ S.vitC = clamp(S.vitC - 22 + (t.korrels?6:0), 0, 100); S.vitCLaag = S.vitC < 25 ? (S.vitCLaag||0)+1 : 0; }
  // hamster: voorraad
  if(isH()){ if(t.vers) S.voorraad++; else if(S.voorraad>0) S.voorraad += 0.5; if(t.eiwit) S.eiwitDag = S.dag; }
  // water (buiten bevriest het in de winter)
  const winter = [10,11,0,1].includes(new Date().getMonth());
  if(S.soort==='konijn' && S.verblijf==='buiten' && winter && kans(.3)){ S.bevroren = true; if(S.waterDag===S.dag) v.push(`Het vroor vannacht. Het water was bevroren! Geef vers water.`); }
  if(S.waterDag !== S.dag){ S.dorst = (S.dorst||0)+1; if(S.dorst>=2) v.push(`Het water was vies en bijna op. ${n} ${S.dieren.length>1?'hadden':'had'} dorst.`); }
  else S.dorst = 0;
  if(!heeft('water') && !heeft('fles')) S.dorst = (S.dorst||0)+1;
  // schoon
  S.plas = Math.min(10, S.plas + (groep ? S.dieren.length*(isR()?0.6:1) : 0.5) + (dier && !heeft('toilet') && S.soort==='konijn' ? 1 : 0));
  S.schoon = clamp(100 - S.plas*7 - Math.max(0, S.dag - S.grootSchoon - 6)*8, 0, 100);
  S.viesN = S.schoon < 40 ? S.viesN+1 : 0;
  // stress
  let st = -6;
  const vb = VERBLIJF[S.soort][S.verblijf], bd = BODEM[S.soort][S.bodem];
  if(vb.oordeel==='fout') st += groep && t.extra ? 4 : 12;
  if(bd.oordeel==='fout') st += 6;
  if(!heeft('huisje') && !heeft('tunnel')) st += 10;
  if(isH() && !heeft('wiel')) st += 6;
  if(heeft('wielklein') || heeft('bal')) st += 5;
  if(S.dorst >= 2) st += 8;
  if(S.combo==='een') st += 10;
  if(S.combo==='mm' && S.soort==='konijn'){ st += 8; if(kans(.25)) v.push(`${n} hebben gevochten! Er liggen plukjes haar in het hok.`); }
  if(groep && !t.extra && (S.verblijf==='kooi' || isR())) st += isR() ? 4 : 6;
  if(isR() && !heeft('plateau') && !heeft('hangmat') && !heeft('touw')) st += 5;
  if(isR() && S.dieren.length>1 && (heeft('huisje')?1:0)+(heeft('doos')?1:0)+(heeft('hangmat')?1:0) < 2) st += 3;
  if(t.wennen==='rustig' || t.wennen==='aaien') st -= 3;
  S.stress = clamp(S.stress + st, 0, 100);
  S.nagels++;
  // ziektes
  const nieuw = k => { if(!S.ziek[k] && ZIEKTES[k].soorten.includes(S.soort)){ S.ziek[k] = {dag:S.dag}; v.push(`⚠️ ${n}: ${ZIEKTES[k].teken}`); } };
  if(S.hooiTekort >= 2) nieuw('darm');
  if(S.bodem==='katten' && kans(.12)) nieuw('darm');
  if(S.tand >= 9) nieuw('tanden');
  if((S.vitCLaag||0) >= 3) nieuw('scheur');
  if(S.dikScore >= 7) nieuw('dik');
  if((t.fout||0) >= 3 || (S.w.snoep > 4 && kans(.4)) || (isH() && S.voorraad >= 4 && kans(.4))) nieuw('diarree');
  if(heeft('kerst') && kans(.08)) { v.push(`${n} ${S.dieren.length>1?'hebben':'heeft'} aan de kerstslinger geknaagd!`); nieuw('diarree'); }
  if(groep && (S.viesN >= 3 || (S.bodem==='zaagsel' && S.soort==='cavia' && kans(.06)))) nieuw('voetzool');
  if(groep && S.stress >= 75) nieuw('eenzaam');
  if(isR() && ((S.bodem!=='hennep' || S.verblijf==='glas') && kans(.12) || (S.schoon < 40 && kans(.15)))) nieuw('luchtweg');
  if(isR() && S.dag > 30 && S.dieren.some(d=>d.sex==='vrouw') && kans(.01 + (S.dikScore>4?.02:0))) nieuw('gezwel');
  if(S.viesN >= 4 && kans(.15)) nieuw('mijt');
  if(isR() && S.combo==='vm' && !S.nestGemeld && S.dag > 21){ S.nestGemeld = true; v.push(`😱 Er liggen ineens 12 roze baby\'tjes in het huisje! Een mannetje en vrouwtje samen geeft heel snel jongen. In het echt moet je nu snel hulp zoeken bij een opvang of dierenarts.`); }
  if(isH() && S.stress >= 75) nieuw('stress');
  if(S.nagels >= 35) nieuw('nagels');
  if(S.soort==='konijn' && !S.gevaccineerd && S.dag > 12 && kans(.025)) nieuw('myxo');
  // genezen
  const opgelost = {
    darm: () => S.hooiTekort===0 && S.bodem!=='katten', tanden: () => S.tand < 6, scheur: () => S.vitC >= 45, dik: () => S.dikScore <= 2,
    diarree: () => !(t.fout) && S.w.snoep <= 2 && S.voorraad < 3, voetzool: () => S.schoon >= 65, eenzaam: () => S.stress < 45,
    stress: () => S.stress < 45, nagels: () => S.nagels < 5, myxo: () => true,
    luchtweg: () => S.schoon >= 60 && S.bodem==='hennep' && S.verblijf!=='glas', gezwel: () => true, mijt: () => S.schoon >= 70
  };
  const zelf = ['dik','eenzaam','stress'];
  for(const k of Object.keys(S.ziek)){
    const z = S.ziek[k];
    if((z.beh || zelf.includes(k)) && opgelost[k]()){ z.beter = (z.beter||0)+1; if(z.beter >= 3){ delete S.ziek[k]; v.push(`🎉 Goed nieuws: ${n} ${S.dieren.length>1?'zijn':'is'} beter! (${ZIEKTES[k].naam})`); if(!S.stats.ziektes.includes(ZIEKTES[k].naam)) S.stats.ziektes.push(ZIEKTES[k].naam); } }
    else if(z.beh && !opgelost[k]() && kans(.3)) v.push(`${ZIEKTES[k].naam} gaat nog niet over. De oorzaak is nog niet opgelost.`);
    else if(!z.beh && ZIEKTES[k].spoed && S.dag - z.dag >= 1) v.push(`⚠️ ${ZIEKTES[k].naam} is spoed! Ga naar de dierenarts.`);
  }
  // groei
  const ernst = Object.keys(S.ziek).reduce((a,k)=>a+ZIEKTES[k].ernst*(S.ziek[k].beh?.4:1),0);
  S.dieren.forEach(d => {
    const doel = D.volw * d.f * (S.ziek.dik ? 1.25 : 1) * (1 + S.dikScore*0.015);
    if(S.verzadigd >= 45 && ernst < 40 && (S.dorst||0) < 2) d.g += (doel - d.g) * 0.06 * (S.stress>60 ? .6 : 1);
    else d.g = Math.max(D.start*0.8, d.g * (S.verzadigd < 30 ? 0.97 : 0.99));
  });
  // tam wordt vanzelf iets meer als er rust is
  if(S.stress < 40) S.tam = clamp(S.tam + 1, 0, 100);
  // nieuwe dag
  S.dag++; S.fase = 'dag'; S.t = {};
  if(S.dag - S.w.start >= 7) S.w = {snoep:0, start:S.dag};
  return v;
}
function ochtendMelding(verslag, dagen){
  let h = `<h2>Goedemorgen! Dag ${S.dag} ☀️</h2>`;
  if(dagen > 1){
    h += expert(`Je bent <b>${dagen-1} ${dagen-1===1?'dag':'dagen'}</b> niet geweest. Niemand heeft hooi, water of eten gegeven of schoongemaakt. Een echt dier wacht niet: kijk goed hoe het met ${S.dieren.length>1?'ze':'hem'} gaat!`, 'bad');
    const w = [];
    if(S.hooi < 20 && !korrelDier()) w.push('Het hooi is op.');
    if(S.verzadigd < 50) w.push(`${Ze()} ${S.dieren.length>1?'hebben':'heeft'} honger.`);
    if(S.schoon < 50) w.push('Het verblijf stinkt.');
    if(w.length) h += `<div class="card" style="margin-top:8px">${w.join(' ')}</div>`;
  }
  const kort = verslag.slice(0, 6);
  if(kort.length) h += kort.map(x => `<div class="card" style="margin-top:6px">${x}</div>`).join('');
  else h += `<p>${wie()} ${S.dieren.length>1?'hebben':'heeft'} een rustige nacht gehad.</p>`;
  if(isH()) h += `<p class="small">Hij gaat nu slapen. Vanavond is hij weer wakker.</p>`;
  if(gemG() >= D.volw && !S.volwGemeld){ S.volwGemeld = true; h += expert(`🎉 ${wie()} ${S.dieren.length>1?'zijn':'is'} volwassen! In het echt duurt dat veel langer dan in dit spel.`, 'good'); }
  const extra = ['leeftijd','tanden','knaagdier','keutels','castratie','nieteten','groente','kosten'].find(id => !S.weetjes[id] && (!WEETJES[id][2] || WEETJES[id][2].includes(S.soort)));
  if(extra && kans(.5)) h += leer(extra);
  save();
  dlg(h + ok());
}

// ---------- vragen ----------
function vraag(){
  const i = Math.floor(Math.random()*VRAGEN.length), [q, as, goed, uitleg] = VRAGEN[i];
  dlg(`<h2>❓ Weet jij het?</h2><p><b>${q}</b></p><div class="choices">${as.map((a,j)=>`<button class="choice" data-j="${j}"><div><b>${a}</b></div></button>`).join('')}</div><div id="uitleg"></div><p class="small">Je hebt ${S.sterren||0} ⭐</p>`,
    {onclick: e => {
      const b = e.target.closest('.choice'); if(!b || document.querySelector('.choice.sel')) return;
      const j = +b.dataset.j; b.classList.add('sel');
      if(j===goed){ S.sterren = (S.sterren||0)+1; save(); }
      $('#uitleg').innerHTML = expert(`${j===goed?'⭐ Goed!':'Helaas. Het antwoord is: <b>'+as[goed]+'</b>.'} ${uitleg}`, j===goed?'good':'bad') + `<div class="row"><button class="btn ghost" onclick="vraag()">Nog een</button><button class="btn" onclick="sluit()">Klaar</button></div>`;
    }});
}

// ---------- boek ----------
function boek(tab='weetjes'){
  const tabs = [['weetjes','Weetjes'],['album','Fotoboek'],['verschil','Verschillen'],['groei','Groei'],['kosten','Kosten'],['ik','Mijn verslag'],['ouders','Voor papa en mama']];
  let h = `<h2>📖 Expertboek</h2><div class="tabs">${tabs.map(([k,n])=>`<button class="${k===tab?'on':''}" data-t="${k}">${n}</button>`).join('')}</div>`;
  if(tab==='weetjes'){
    const ids = Object.keys(WEETJES).filter(id => !WEETJES[id][2] || WEETJES[id][2].includes(S.soort));
    const n = ids.filter(id => S.weetjes[id]).length;
    h += `<p class="small">Je kent ${n} van de ${ids.length} weetjes over ${D.mv}. Ontdek de rest door goed te verzorgen.</p><div class="cards">`;
    ids.forEach(id => h += S.weetjes[id] ? `<div class="card"><b>${WEETJES[id][0]}</b>${WEETJES[id][1]}</div>` : `<div class="card locked">?</div>`);
    h += `</div>`;
  }
  if(tab==='verschil'){
    h += `<div class="cards" style="grid-template-columns:1fr">`;
    VERSCHILLEN.forEach(r => h += `<div class="card"><b>${r[0]}</b>🐇 <b style="display:inline">Konijn:</b> ${r[1]}<br>🐹 <b style="display:inline">Cavia:</b> ${r[2]}<br>🐭 <b style="display:inline">Hamster:</b> ${r[3]}<br>🐀 <b style="display:inline">Rat:</b> ${r[4]}</div>`);
    h += `</div><p class="small">Bron: LICG-huisdierenbijsluiters.</p>`;
  }
  if(tab==='groei') h += groeiSvg();
  if(tab==='kosten'){
    const tot = Object.values(S.kosten).reduce((a,b)=>a+b,0);
    const start = ['Dieren','Verblijf','Spullen','Dierenarts'].reduce((a,k)=>a+(S.kosten[k]||0),0);
    const lopend = tot - start, perMaand = S.dag > 1 ? lopend / (S.dag-1) * 30 : 0;
    h += `<table class="shop">${Object.entries(S.kosten).filter(([,b])=>b>0).map(([k,b])=>`<tr><td>${k}</td><td style="text-align:right">€ ${b.toFixed(2).replace('.',',')}</td></tr>`).join('')}<tr><td><b>Totaal</b></td><td style="text-align:right"><b>€ ${tot.toFixed(2).replace('.',',')}</b></td></tr></table>`;
    if(S.dag > 3) h += expert(`Na de aanschaf kost het ongeveer <b>€ ${Math.round(perMaand)} per maand</b>, plus de dierenarts.`);
    h += `<p class="small">Bedragen zijn een schatting. Zoek de echte prijzen eens op in een dierenwinkel of webshop.</p>`;
  }
  if(tab==='album') h += album();
  if(tab==='ouders') h += ouderProef();
  if(tab==='ik'){
    const ids = Object.keys(WEETJES).filter(id => !WEETJES[id][2] || WEETJES[id][2].includes(S.soort));
    h += `<div class="card" style="font-size:17px"><p>Ik verzorg <b>${wie()}</b> al ${S.dag} dagen.</p>
      <p>Ik heb ${S.stats.hooi} keer hooi gegeven, ${S.stats.eten} keer groente, ${S.stats.schoon} keer een grote schoonmaak gedaan en ${S.stats.weeg} keer gewogen. ${S.stats.vet} keer naar de dierenarts.</p>
      <p>Ik ken ${ids.filter(id=>S.weetjes[id]).length} van de ${ids.length} weetjes en heb ${S.sterren||0} ⭐ bij Weet jij het?</p>
      <p>${S.stats.ziektes.length ? 'Ziektes die ik heb leren herkennen: <b>'+S.stats.ziektes.join(', ')+'</b>.' : 'Nog nooit ziek geweest.'}</p>
      <p>Tam: ${Math.round(S.tam)}%. Uitgegeven: € ${Object.values(S.kosten).reduce((a,b)=>a+b,0).toFixed(0)}.</p></div>
      ${expert(`Een echte ${D.naam} wordt ${D.leeftijd}. Wie zorgt er als je op vakantie gaat? En wie betaalt de dierenarts?`)}`;
  }
  h += `<div class="row"><button class="btn" onclick="sluit()">Sluiten</button></div>`;
  dlg(h, {onclick: e => { const t = e.target.dataset.t; if(t) boek(t); }});
}
$('#bBoek').onclick = () => boek();
function groeiSvg(){
  const L = S.log, W = 560, H = 300, p = 52;
  const maxD = Math.max(14, S.dag), maxG = D.maxG, stap = maxG > 1000 ? 300 : maxG > 500 ? 200 : 40;
  const x = d => p + (d-1)/(maxD-1)*(W-p-14), y = g => H-p - g/maxG*(H-p-14);
  let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;background:#fff;border-radius:12px">`;
  for(let g=0; g<=maxG; g+=stap) s += `<line x1="${p}" x2="${W-14}" y1="${y(g)}" y2="${y(g)}" stroke="#e8e0cc"/><text x="${p-6}" y="${y(g)+5}" text-anchor="end" font-size="13" fill="#777">${g}</text>`;
  s += `<rect x="${p}" y="${y(maxG)}" width="${W-p-14}" height="${y(D.volw)-y(maxG)}" fill="#e3f2df"/><text x="${W-18}" y="${y(maxG)+16}" text-anchor="end" font-size="13" fill="#3f7a4a">volwassen</text>`;
  s += `<text x="${p}" y="${H-12}" font-size="13" fill="#777">dag 1</text><text x="${W-14}" y="${H-12}" font-size="13" fill="#777" text-anchor="end">dag ${maxD}</text>`;
  if(L.length>1) s += `<polyline fill="none" stroke="#3f7a4a" stroke-width="3.5" stroke-linejoin="round" points="${L.map(o=>x(o.dag)+','+y(o.g)).join(' ')}"/>`;
  L.forEach(o => s += `<circle cx="${x(o.dag)}" cy="${y(o.g)}" r="5" fill="#3f7a4a"/>`);
  const l = L[L.length-1]; if(l) s += `<text x="${x(l.dag)+8}" y="${y(l.g)-8}" font-size="15" font-weight="800" fill="#2c2a22">${Math.round(l.g)} g</text>`;
  return s + `</svg><p class="small">Gemiddeld gewicht. Weeg elke week (🔍 → Wegen).</p>`;
}

// ---------- menu ----------
$('#bMenu').onclick = () => {
  dlg(`<h2>☰ Menu</h2><div class="choices">
    <button class="choice" data-m="start"><div class="em">🏠</div><div><b>Naar het beginscherm</b><span>Andere huisdieren</span></div></button>
    <button class="choice" data-m="geluid"><div class="em">${geluidAan?'🔊':'🔇'}</div><div><b>Geluid ${geluidAan?'uitzetten':'aanzetten'}</b><span>Geluidjes bij het verzorgen</span></div></button>
    <button class="choice" data-m="opnieuw"><div class="em">🔄</div><div><b>Opnieuw beginnen</b><span>${wie()} gaan naar een opvang</span></div></button>
  </div><div id="uitleg"></div><div class="row"><button class="btn ghost" onclick="sluit()">Terug</button></div>`, {onclick: e => {
    const b = e.target.closest('.choice'); if(!b) return;
    if(b.dataset.m==='geluid'){ geluidWissel(); return $('#bMenu').click(); }
    if(b.dataset.m==='start'){ save(); $('#dlg').hidden = true; initStart(); show('sStart'); }
    if(b.dataset.m==='opnieuw'){
      $('#uitleg').innerHTML = expert(`Een echt dier ruil je niet zomaar in. ${wie()} ${S.dieren.length>1?'zijn':'is'} aan jou gewend. Als je echt niet meer voor een dier kunt zorgen, zoek je samen met je ouders een goed nieuw thuis of een opvang.`,'bad')
        + `<p>Typ <b>${esc(S.dieren[0].naam)}</b> om te bevestigen:</p><input class="namein" id="bev" autocomplete="off"><div class="row"><button class="btn alt" id="bWeg">Opnieuw beginnen</button></div>`;
      $('#bWeg').onclick = ev => { ev.stopPropagation(); if($('#bev').value.trim().toLowerCase() !== S.dieren[0].naam.toLowerCase()) return toast('Typ de naam precies over.'); localStorage.removeItem(keyVan(S.soort)); S = null; $('#dlg').hidden = true; initStart(); show('sStart'); };
    }
  }});
};
document.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => {
  const d = document, el = d.documentElement;
  if(d.fullscreenElement || d.webkitFullscreenElement){ (d.exitFullscreen||d.webkitExitFullscreen).call(d); return; }
  const f = el.requestFullscreen || el.webkitRequestFullscreen;
  if(f) f.call(el).catch(()=>{}); else toast('Op de iPhone: deel-knop → "Zet op beginscherm" voor volledig scherm.');
});


