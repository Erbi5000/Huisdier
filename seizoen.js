// ===== SEIZOENEN =====
// Het spel kijkt naar de echte datum: sneeuw en een kerstboom in de winter, en vragen die bij de tijd van het jaar horen.
// Testen: ?test&dag=12-25 doet alsof het die dag is.
const vandaag = (d = new Date()) => { const m = /[?&]dag=(\d+)-(\d+)/.exec(location.search); return m ? new Date(d.getFullYear(), m[1]-1, +m[2], d.getHours(), d.getMinutes()) : d; };
const SEIZOEN = {
  nu(d = vandaag()){ return ['winter','winter','lente','lente','lente','zomer','zomer','zomer','herfst','herfst','herfst','winter'][d.getMonth()]; },
  // sneeuw: zeker in de kerstvakantie, verder op ongeveer een op de drie winterdagen (elke dag vast, dus niet ineens weg)
  sneeuw(d = vandaag()){ const m = d.getMonth(), n = d.getDate(); if(m === 11 && n >= 19 || m === 0 && n <= 3) return true; if(this.nu(d) !== 'winter') return false; const x = Math.sin((d.getFullYear()*372 + m*31 + n)*12.9898)*43758.5453; return x - Math.floor(x) < .34; },
  kerst(d = vandaag()){ const m = d.getMonth(), n = d.getDate(); return m === 11 && n >= 6 || m === 0 && n <= 6; },
  vuurwerk(d = vandaag()){ const m = d.getMonth(), n = d.getDate(); return m === 11 && n >= 27 || m === 0 && n <= 2; }
};

// ---------- beelden ----------
// plek van de boom in % van de foto: links, boven, breed
const KERSTBOOM = {cavia:[11.3,10.2,28.4], rat:[61.6,37.9,17.1], hamster:[30.6,27.3,20.7]};
// waar je door gaas of ruit naar buiten kijkt (x en y in % van de foto)
const BUITEN = {konijn:[[0,0,12.4,5,23.6,12.5,26.6,16.5,28.4,48,17.6,57,0,68],[100,3,88,6.5,77,13.5,73.6,16.5,72,48,82,57,100,68]], cavia:[[35.4,0,45.6,0,45.6,20.6,35.4,20.6],[49.6,0,62.6,0,62.6,20.6,49.6,20.6]], hamster:[[92.6,15,100,12,100,40,92.6,39]]};
const LAMPJES = [[88.1,79.1],[83.6,81.8],[53.2,82.3],[21.3,81.4],[13.3,76.8],[80.7,73.7],[64.0,72.9],[36.0,73.5],[18.1,69.7],[80.1,64.4],[75.5,65.1],[57.1,64.5],[33.2,65.0],[18.3,62.6],[78.3,56.9],[70.6,57.9],[52.5,56.8],[32.4,54.7],[20.9,53.1],[71.3,49.1],[58.0,48.2],[39.8,47.9],[29.0,46.9],[72.0,42.3],[67.8,42.2],[54.5,41.3],[40.5,40.9],[29.8,38.2],[69.5,33.9],[63.2,34.4],[51.8,32.7],[39.5,31.7],[34.5,31.5],[63.4,27.7],[61.3,25.6],[55.0,24.9],[45.2,24.5],[40.5,23.6],[40.9,23.7],[60.1,20.4],[58.1,18.6],[52.1,17.7],[46.5,18.1],[43.6,15.5],[45.0,15.6],[49.2,15.4],[52.9,15.0],[54.2,13.9]];
const LAMPGLOED = (() => { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'), g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, 'rgba(255,244,205,1)'); g.addColorStop(.14, 'rgba(255,214,130,.9)'); g.addColorStop(.4, 'rgba(255,170,70,.25)'); g.addColorStop(1, 'rgba(255,150,50,0)'); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return c; })();

const SZ = {vlok:null, raf:0, laatst:0};
// welke achtergrond hoort erbij vandaag?
function seizoenBg(f){
  if(S.soort === 'konijn') return SEIZOEN.sneeuw() ? 'art/in_konijn_sneeuw.webp' : f.bg;
  return SEIZOEN.kerst() ? f.bg.replace('.webp', '_kerst.webp') : f.bg;
}
function seizoenScene(nacht){
  const f = foto(), v = $('#vlak'); if(!f || !v) return; const bg = v.querySelector('.fotobg');
  if(SEIZOEN.sneeuw() && BUITEN[S.soort]){ const c = document.createElement('canvas'); c.className = 'sneeuw'; c.width = 432; c.height = 576; c.dataset.nacht = nacht ? 1 : ''; bg.after(c); }
  const b = KERSTBOOM[S.soort]; if(SEIZOEN.kerst() && b){ const c = document.createElement('canvas'); c.className = 'lampjes'; c.width = 260; c.height = 411; c.style.cssText = `left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;z-index:${nacht ? 2101 : 1}`; c.dataset.sterk = nacht ? 1 : .5; v.append(c); }
  if(!SZ.raf) SZ.raf = requestAnimationFrame(seizoenStap);
}
function seizoenStap(n){
  const V = document.querySelectorAll('#scene .sneeuw'), L = document.querySelectorAll('#scene .lampjes'); SZ.raf = 0; if(!V.length && !L.length || document.hidden) return;
  SZ.raf = requestAnimationFrame(seizoenStap); if(n - SZ.laatst < 45) return; const dt = Math.min(.1, (n - SZ.laatst)/1000); SZ.laatst = n; if(!$('#dlg').hidden) return;
  if(V.length){ SZ.vlok = SZ.vlok || Array.from({length:230}, () => ({x:Math.random()*432, y:Math.random()*400, z:Math.random()**1.6, f:Math.random()*7}));
    for(const f of SZ.vlok){ f.y += dt*(24 + f.z*58); f.x += dt*(Math.sin(n/900 + f.f)*9 - 6); if(f.y > 400){ f.y = -5; f.x = Math.random()*440; } if(f.x < -4) f.x = 436; }
    for(const c of V){ const x = c.getContext('2d'); x.clearRect(0, 0, 432, 576); x.save(); x.beginPath(); BUITEN[S.soort].forEach(p => { for(let i=0;i<p.length;i+=2) x[i ? 'lineTo' : 'moveTo'](p[i]*4.32, p[i+1]*5.76); x.closePath(); }); x.clip(); x.fillStyle = S.soort === 'konijn' ? '#fff' : '#b9c6d8';
      for(const f of SZ.vlok){ x.globalAlpha = .45 + f.z*.5; x.beginPath(); x.arc(f.x, f.y, .8 + f.z*1.7, 0, 7); x.fill(); } x.restore(); } }
  for(const c of L){ const x = c.getContext('2d'), s = +c.dataset.sterk; x.clearRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'lighter'; LAMPJES.forEach(([a, b], i) => { if(S.soort === 'hamster' && b > 66) return; x.globalAlpha = s*(.5 + .5*Math.sin(n/700 + i*2.4)); const r = 11 + s*11; x.drawImage(LAMPGLOED, a*c.width/100 - r, b*c.height/100 - r, r*2, r*2); }); }
}
document.addEventListener('visibilitychange', () => { if(!document.hidden && !SZ.raf) SZ.raf = requestAnimationFrame(seizoenStap); });

// ---------- vragen bij het seizoen: hooguit een per echte dag, elke vraag een keer per jaar ----------
function seizoenVragen(d){
  const so = S.soort, n = wie(), mv = S.dieren.length > 1, ze = mv ? 'ze' : 'hij', hen = mv ? 'ze' : 'hem', hun = mv ? 'hun' : 'zijn', L = [], add = (id, titel, tekst, ops) => L.push({id, titel, tekst, ops}), m = d.getMonth(), dag = d.getDate(), buiten = so === 'konijn' && S.verblijf === 'buiten';
  if(SEIZOEN.vuurwerk(d) && !(m === 0 && dag > 1)){
    if(m === 11 && dag < 31) add('plan', '🎆 Bijna oud en nieuw', `Straks knalt het hard buiten. ${n} ${mv?'zijn prooidieren en schrikken':'is een prooidier en schrikt'} daar erg van. Wat is jouw plan?`, buiten ? [
      ['Nu alvast naar de schuur of garage, met een schuilhok en veel hooi','goed','Heel goed. Daar is het stiller en even koud als buiten. Zo kunnen ze een paar dagen wennen aan de plek.',-8],
      ['Op oudejaarsavond snel de warme woonkamer in','kan','Beter dan buiten, maar van koud ineens naar warm is een grote schok. De schuur of garage is beter. Doe het ook niet op het laatste moment.',4],
      ['Gewoon buiten laten, ze hebben een nachthok','fout','Niet doen als het anders kan. Konijnen kunnen zo schrikken dat ze zich verwonden of stoppen met eten. Kan het echt niet anders? Zorg dan voor een dik gevuld, afgedekt nachthok.',12] ] : [
      ['Het verblijf weg van het raam, gordijnen dicht en extra plekken om te schuilen','goed',`Goed plan. Doe het een paar dagen van tevoren, dan ${mv?'zijn ze':'is hij'} al gewend.`,-8],
      [`${mv?'Ze':'Hem'} op schoot houden tijdens het vuurwerk`,'kan',`Lief bedacht, maar een prooidier wil zich verstoppen. Laat ${hen} zelf een donker hoekje kiezen en blijf rustig in de buurt.`,5],
      ['Samen voor het raam kijken','fout',`Voor jou is het mooi. Voor ${hen} zijn het harde knallen en enge flitsen.`,12] ]);
    else add('knal', '🎇 Pang!', `Het knalt buiten. ${n} ${mv?'zitten':'zit'} doodstil in een hoekje. Wat doe je?`, [
      [`${mv?'Ze':'Hem'} met rust laten, muziek zacht aan en later kijken of ${ze} weer ${mv?'eten':'eet'}`,'goed',`Precies. ${so==='konijn'||so==='cavia'?`Let morgen goed op: eet ${mv?'er een':'hij'} niet of ${mv?'zie je':'zie je'} geen keutels? Dan meteen de dierenarts bellen.`:'Kijk morgen goed of alles weer gewoon is.'}`,-6],
      [`${mv?'Ze':'Hem'} uit het hok halen om te troosten`,'fout',`Dan ${mv?'worden ze':'wordt hij'} nog banger. Vastgepakt worden is eng als je al schrikt.`,10],
      ['Iets lekkers in het hok strooien','goed',`Goed idee. Zoeken naar eten leidt af. En je ziet meteen of ${ze} nog wil${mv?'len':''} eten.`,-4] ]);
  }
  if(SEIZOEN.kerst(d) && m === 11 && dag <= 26){
    if(!buiten) add('snoer', '🎄 Lampjes in de boom', `De kerstboom staat naast het verblijf van ${n}. Tijdens het loslopen ruikt ${mv?'er een':'hij'} aan het snoer van de lampjes…`, [
      ['Snoeren hoog of achter een plankje, en erbij blijven','goed','Precies goed. Knaagdieren en konijnen bijten zo een snoer door, en dat geeft een schok.',-3],
      [`"Nee!" roepen als ${ze} ${mv?'gaan':'gaat'} knagen`,'kan',`Je bent dan vaak net te laat, en ${mv?'ze schrikken':'hij schrikt'} van je. Zorg liever dat ${ze} er niet bij ${mv?'kunnen':'kan'}.`,4],
      [`${mv?'Ze knagen':'Hij knaagt'} vast niet aan plastic`,'fout','Jawel! Knagen is wat ze de hele dag doen, ook aan snoeren.',0] ]);
    add('tak', '🌲 Een kersttak om te knagen?', `Er ligt een bak met kerstgroen. ${n} ${mv?'houden':'houdt'} van knagen. Welke tak geef je?`, [
      ['Een onbespoten wilgentak uit de tuin','goed',`Lekker en goed voor ${hun} tanden. Wilg, hazelaar en appelboom zijn veilig als ze niet bespoten zijn.`,-4],
      ['Hulst met rode besjes','fout','Nee, hulst is giftig. Maretak en klimop ook.',0],
      ['Een tak van de kerstboom uit de winkel','fout','Niet doen. Kerstbomen zijn vaak bespoten, en van de hars en scherpe naalden kunnen ze last krijgen.',0] ]);
    add('choco', '🍫 Een kransje uit de boom', `Je neefje wil ${n} een chocoladekransje geven, "want het is ook kerst voor ${mv?'hun':'hem'}". Wat zeg je?`, [
      [`"Geef maar ${so==='cavia'?'een stukje paprika':so==='konijn'?'een takje peterselie':'een klein stukje komkommer'}"`,'goed','Mooi opgelost. Iedereen blij, en niemand ziek.',-4],
      ['"Een heel klein stukje mag wel"','fout','Nee, chocolade is giftig. Bij zulke kleine dieren is een klein stukje al veel.',0],
      ['"Haal de chocola er maar af, de suiker mag wel"','fout','Ook niet. Van suiker raken hun darmen in de war.',0] ]);
  }
  if(buiten && SEIZOEN.nu(d) === 'winter' && SEIZOEN.sneeuw(d)) add('kou', '❄️ Het sneeuwt!', `Alles is wit. ${n} ${mv?'hebben':'heeft'} een dikke wintervacht. Wat heeft het hok nodig?`, [
    ['Een droog, tochtvrij nachthok vol stro, en vaker vers water','goed','Heel goed. Tegen kou kunnen ze goed, tegen nat en tocht niet. Kijk een paar keer per dag of het water niet bevroren is.',-6],
    ['Ze even opwarmen bij de kachel en dan weer naar buiten','fout','Niet doen. Steeds van koud naar warm en terug is juist slecht voor ze.',8],
    ['Niks, het zijn buitendieren','kan','Ze kunnen tegen kou, maar niet zonder jou: het water bevriest en nat stro moet eruit.',4] ]);
  if(SEIZOEN.nu(d) === 'zomer') add('hitte', '☀️ Wat een hitte', `Het is 30 graden. ${n} ${mv?'liggen':'ligt'} languit en ${mv?'ademen':'ademt'} snel. Wat doe je?`, [
    ['In de schaduw zetten, met een bevroren waterfles in een theedoek ernaast','goed',`Goed zo! ${mv?'Ze gaan':'Hij gaat'} er zelf tegenaan liggen. Ververs ook vaker het water.`,-8],
    ['Een ventilator er recht op zetten','kan','Pas op voor tocht. Laat hem liever langs het hok blazen en geef iets kouds om tegenaan te liggen.',2],
    [`${mv?'Ze':'Hem'} in een koud bad zetten`,'fout','Nooit doen! Daar raken ze in paniek van, en ze kunnen in shock raken.',14] ]);
  if(SEIZOEN.nu(d) === 'lente' && (so === 'konijn' || so === 'cavia')) add('gras', '🌱 Vers gras', `Het gras groeit weer! ${n} ${mv?'ruiken':'ruikt'} het al. Hoeveel geef je?`, [
    ['Elke dag een klein beetje meer','goed','Precies. Hun darmen moeten er rustig aan wennen.',-4],
    ['Meteen de hele dag op het gras','fout','Te snel! Van ineens veel vers gras kunnen ze buikpijn en diarree krijgen.',0],
    ['Een handje uit de grasmaaier','fout','Nee! Gemaaid gras uit de machine gaat snel broeien. Daar worden ze ziek van. Pluk het liever.',0] ]);
  if(m === 9 && dag === 4) add('dierendag', '🎉 Vandaag is het dierendag!', `Hoe verwen je ${n}?`, [
    ['Een zoektocht: eten verstoppen in dozen en hooi','goed','Het mooiste cadeau: zelf mogen zoeken en ontdekken.',-10],
    ['Een zak gekleurde snoepjes uit de winkel','fout','Daar zit vooral suiker in. Ze worden er dik en ziek van.',0],
    ['Extra lang knuffelen op schoot','kan','Alleen als ze dat zelf fijn vinden. Veel dieren willen liever gewoon dat je naast ze zit.',3] ]);
  return L;
}
function seizoenVraag(){
  if(TEST && !/[?&]dag=/.test(location.search)) return; if(!S || !S.dieren.length || !$('#dlg').hidden || !$('#sSpel').classList.contains('on') || doeNu || document.querySelector('#was,#spel')) return;
  const d = vandaag(), jaar = d.getMonth() ? d.getFullYear() : d.getFullYear() - 1, dag = `${d.getMonth()+1}-${d.getDate()}`; S.sz = S.sz && S.sz.jaar === jaar ? S.sz : {jaar, had:[]}; if(S.sz.dag === dag) return;
  const v = seizoenVragen(d).find(x => !S.sz.had.includes(x.id)); if(!v) return; let klaar = false;
  dlg(`<h2>${v.titel}</h2><p>${v.tekst}</p><div class="choices">${v.ops.map((o,i) => `<button class="choice" data-o="${i}"><div><b>${o[0]}</b></div></button>`).join('')}</div><div id="uitleg"></div>`, {onclick: e => {
    const b = e.target.closest('.choice'); if(!b || klaar) return; klaar = true; const o = v.ops[+b.dataset.o]; b.classList.add('sel'); S.sz.dag = dag; S.sz.had.push(v.id); S.stress = clamp(S.stress + o[3], 0, 100); if(o[1] === 'goed'){ S.sterren = (S.sterren||0) + 1; klank('ster'); }
    save(); $('#uitleg').innerHTML = oordeelHtml([o[1], o[2]]) + (o[1] === 'goed' ? '<p class="small">Je krijgt er een ⭐ bij.</p>' : '') + ok(); $('#uitleg').scrollIntoView({behavior:'smooth', block:'nearest'}); }});
}
