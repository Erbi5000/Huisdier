// Bediening in de stijl van Mijn Gekko: naamkaart, ronde meters, vier knoppen, balk onderaan en het startscherm.

const plaatje = (src, cls='') => `<img class="${cls}" src="${src.includes('/')?src:'art/'+src+'.webp'}" alt="">`;
const portret = (soort, kleur) => dierImg(soort, kleur, 'zit');

// ---------- naamkaart ----------
function naamkaart(){
  const l = S.log[S.log.length-1], d0 = S.dieren[0];
  $('#cNaam').innerHTML = `<span class="rondje"><img src="${portret(S.soort, d0.kleur)}" alt=""></span><span class="kn"><b>${S.dieren.map(d=>esc(d.naam)).join(' & ')}</b>
    <small><span>${S.fase==='dag'?'☀️':'🌙'} Dag ${S.dag}</span>${l ? `<span>${Math.round(l.g)} g</span>` : ''}${S.sterren ? `<span>⭐ ${S.sterren}</span>` : ''}</small></span>`;
}

// ---------- ronde meters ----------
const BOOG = [135, 270];
function boogPad(f0, f1, r=38){
  const p = f => { const a = (BOOG[0]+BOOG[1]*f)*Math.PI/180; return [(50+r*Math.cos(a)).toFixed(2), (50+r*Math.sin(a)).toFixed(2)]; };
  return `M${p(f0)}A${r} ${r} 0 ${(f1-f0)*BOOG[1]>180?1:0} 1 ${p(f1)}`;
}
function volMeter(titel, v, icoontje, onder, kleur){
  const k = v<25 ? 'bad' : v<50 ? 'warn' : '';
  const svg = `<path d="${boogPad(0,1)}" class="b0"/>${v>2?`<path d="${boogPad(0,clamp(v,4,100)/100)}" class="${kleur || (v<25?'brood':v<50?'boranje':'bgroen')}"/>`:''}`;
  return `<div class="wijzer meter ${k}"><b>${titel}</b><div class="boog"><svg viewBox="8 8 84 74" aria-hidden="true">${svg}</svg><div class="mid">${icoontje}</div></div><small>${onder}</small></div>`;
}
const waterNu = () => S.bevroren ? 5 : S.waterDag===S.dag ? 100 : 40;
function buikNu(){
  let v = S.verzadigd;
  if(S.t.korrels) v += 25; if(S.t.eten && S.t.eten.length) v += 15; if(S.t.hooi) v += 10;
  return clamp(v, 0, 100);
}
function renderMeters(){
  const m = [];
  const schoon = clamp(S.schoon - S.plas*6, 0, 100);
  const buik = buikNu();
  const buikT = buik>=75 ? 'buikje vol' : buik>=50 ? 'genoeg' : buik>=25 ? 'heeft trek' : 'grote honger';
  if(!korrelDier()) m.push(volMeter('Hooi', S.hooi, plaatje('i_hooi'), S.hooi>=60?'genoeg':S.hooi>=30?'bijna op':'op!'));
  if(S.soort==='cavia') m.push(volMeter('Vitamine C', S.vitC, plaatje('e_paprika'), S.vitC>=50?'goed':S.vitC>=30?'te weinig':'tekort!'));
  else m.push(volMeter('Eten', buik, plaatje(korrelDier()?'i_voerbak':'e_wortel'), buikT));
  m.push(volMeter('Water', waterNu(), plaatje('u_drup'), S.bevroren?'bevroren!':S.waterDag===S.dag?'vers':'van gisteren', S.bevroren?'brood':S.waterDag===S.dag?'bblauw':'boranje'));
  m.push(volMeter('Schoon', schoon, plaatje('ic_spons'), schoon>=65?'fris':schoon>=40?'beetje vies':'vies'));
  if(korrelDier()) m.push(volMeter('Tam', S.tam, plaatje('ic_hand'), S.tam>=70?'vertrouwt je':S.tam>=35?'went aan je':'nog schuw', 'bgroen'));
  $('#meters').innerHTML = m.slice(0,4).join('');
}

// ---------- de vier knoppen ----------
const GROEP = {
  voeren:{naam:'Voeren', acts:['hooi','eten','korrels','water']},
  aandacht:{naam:'Aandacht', ic:'ic_hand', acts:['wennen','truc','extra','dool']},
  schoon:{naam:'Schoonmaken', ic:'ic_spons', acts:['schoon']},
  checken:{naam:'Checken', ic:'u_loep', acts:['kijk','vet']}
};
const groepIc = g => g==='voeren' ? (korrelDier() ? 'i_voerbak' : 'i_hooi') : GROEP[g].ic;
const WAT = {
  hooi:'Vers hooi, onbeperkt.', eten:'Groente en blaadjes, soms iets lekkers.', korrels:'Een afgemeten schepje voer.', water:'Elke dag vers water.',
  wennen:'Rustig aan elkaar wennen.', truc:'Oefenen met een klikker en iets lekkers.', extra:'', dool:'Zoek samen de weg. Zo vaak je wilt.', schoon:'Plasplekken weg of een grote schoonmaak.', kijk:'Goed kijken: ogen, tanden, vacht, nagels. En wegen.', vet:'Voor als er iets niet klopt.'
};
function actsVan(g){
  return GROEP[g].acts.map(id => ACTS.find(a => a[0]===id)).filter(Boolean).map(([id,naam,ic]) => id==='extra' ? (isH() ? [id,'Rennen','🏃'] : [id,'Loslopen','🏃']) : [id,naam,ic]);
}
const gedaan = () => ({hooi:S.t.hooi, eten:S.t.eten&&S.t.eten.length, korrels:S.t.korrels, water:S.waterDag===S.dag, schoon:S.t.plas, wennen:S.t.wennen, extra:S.t.extra, truc:S.t.truc, kijk:S.t.kijk});
function nodig(){
  const n = {}, slaapt = isH() && S.fase==='dag';
  if(S.waterDag!==S.dag || S.bevroren) n.water = n.voeren = 1;
  if(!korrelDier() && S.hooi < 40) n.hooi = n.voeren = 1;
  if(korrelDier() && !S.t.korrels && !slaapt) n.korrels = n.voeren = 1;
  if(S.soort==='cavia' && S.vitC < 40 && !(S.t.eten && S.t.eten.length)) n.eten = n.voeren = 1;
  if(S.plas >= 3 || S.schoon < 50 || S.dag - S.grootSchoon >= 7 || (isH() && S.voorraad>=3)) n.schoon = 1;
  if(Object.values(S.ziek).some(z => !z.beh)) n.kijk = n.vet = n.checken = 1;
  if(S.dag - (S.log[S.log.length-1]||{dag:0}).dag >= 7) n.kijk = n.checken = 1;
  return n;
}
const ACT_IC = {hooi:'i_hooi', eten:'e_paprika', korrels:'i_voerbak', water:'i_water', wennen:'ic_hand', dool:'i_tunnel', schoon:'ic_spons', kijk:'ic_loep', vet:'ic_steth'};
function renderActs(){
  const n = nodig();
  $('#acts').innerHTML = Object.entries(GROEP).map(([g,x]) => `<button class="groep g-${g} ${n[g]?'nodig':''}" data-g="${g}"><span>${plaatje(groepIc(g))}<b>${x.naam}</b></span></button>`).join('');
}
function openGroep(g){
  const l = actsVan(g), d = gedaan(), n = nodig(); if(l.length===1) return actie(l[0][0]);
  dlg(`<h2 class="gt g-${g}">${plaatje(groepIc(g))}${GROEP[g].naam}</h2><div class="choices">${l.map(([id,naam,ic]) => `<button class="choice act ${d[id]?'done':''} ${n[id]?'nodig':''}" data-a="${id}">${ACT_IC[id] ? plaatje(ACT_IC[id]) : `<div class="em">${ic}</div>`}<div><b>${naam}</b><span>${WAT[id] || (isH() ? 'Een speelronde langs goed en fout eten.' : 'Een speelronde langs goed en fout eten.')}</span></div></button>`).join('')}</div>
    <div class="row"><button class="btn ghost" onclick="sluit()">Terug</button></div>`, {onclick: e => { const b = e.target.closest('.act'); if(b) actie(b.dataset.a); }});
}
$('#acts').addEventListener('click', e => { const b = e.target.closest('.groep'); if(b) openGroep(b.dataset.g); });
$('#nav').addEventListener('click', e => {
  const b = e.target.closest('button'); if(!b || !S) return;
  if(verplaats) verplaatsStop();
  if(b.id==='bKamer') return naarKamer();
  if(b.id==='bVraag') return vraag();
  if(b.id==='bSpullen') return actie('inricht');
});

// ---------- de kamer (startscherm) ----------
function naarKamer(){ if(S) save(); $('#dlg').hidden = true; show('sStart'); initStart(); }
function toestand(){
  if(Object.values(S.ziek).some(z=>!z.beh)) return ['Voelt zich niet lekker','bad'];
  const n = nodig();
  if(buikNu() < 25) return ['Heeft grote honger','bad'];
  if(S.bevroren) return ['Het water is bevroren','bad'];
  if(n.hooi) return ['Het hooi is bijna op','warn'];
  if(n.water) return ['Wil vers water','warn'];
  if(n.korrels) return ['Heeft trek','warn'];
  if(n.eten) return ['Heeft vitamine C nodig','warn'];
  if(n.schoon) return ['Hok schoonmaken','warn'];
  return [isH() && S.fase==='dag' ? 'Slaapt lekker' : 'Alles goed','goed'];
}
function initStart(){
  const lijst = SOORT_IDS.map(load).filter(Boolean), laatst = localStorage.getItem('huisdier.actief');
  lijst.sort((a,b) => (b.soort===laatst)-(a.soort===laatst));
  const s0 = S;
  $('#startTekst').textContent = lijst.length ? (lijst.length>1 ? 'Bij wie ga je kijken?' : 'Fijn dat je er weer bent!') : 'Kies een konijn, cavia, rat of hamster. Richt een verblijf in en zorg er elke dag voor. Net als echt.';
  $('#gLijst').innerHTML = lijst.map(g => { S = g; zetSoort(); const [t,k] = toestand();
    return `<button class="dierkaart" data-ga="${g.soort}"><span class="rondje"><img src="${portret(g.soort, g.dieren[0].kleur)}" alt=""></span><span class="dk"><b>${g.dieren.map(d=>esc(d.naam)).join(' & ')}</b><small>${g.dieren.length>1 ? SOORTEN[g.soort].mv.replace(/^./,c=>c.toUpperCase()) : SOORTEN[g.soort].Naam} · dag ${g.dag}</small><em class="${k}">${t}</em></span><i class="pijl"></i></button>`; }).join('');
  S = s0; if(S) zetSoort();
  $('#gLijst').onclick = e => { const b = e.target.closest('[data-ga]'); if(b) openDier(b.dataset.ga, !!(S && S.soort!==b.dataset.ga)); };
  const vrij = SOORT_IDS.filter(k => !lijst.find(g=>g.soort===k));
  $('#soorten').innerHTML = lijst.length ? '' : SOORT_IDS.map(k => `<button class="soort" data-k="${k}"><span class="rondje"><img src="${portret(k, Object.keys(SOORTEN[k].kleuren)[0])}" alt=""></span><b>${SOORTEN[k].Naam}</b></button>`).join('');
  $('#soorten').onclick = e => { if(e.target.closest('[data-k]')) stapSoort(vrij, false); };
  $('#bNieuw').hidden = lijst.length > 0;
  $('#bNieuw').onclick = () => stapSoort(vrij, false);
  $('#bTweede').hidden = !lijst.length || !vrij.length;
  $('#bTweede').onclick = () => stapSoort(vrij, true);
  heldLeven(lijst[0]);
}

$('#bProef').onclick = () => proef();

// ---------- begin ----------
initStart();
(function(){ const a = localStorage.getItem('huisdier.actief'); if(a && load(a) && !TEST) openDier(a); })();
