// Getekende dieren (SVG), zijaanzicht, kijkt naar rechts.
// pose: 'zit' | 'slaap' | 'eet' | 'hop'
function svgDier(soort, k, pose='zit'){
  const a = k.a, b = k.b, c = k.c || k.b, o = k.oog, roze = '#e9a3a3', lijn = 'rgba(0,0,0,.18)';
  const slaap = pose==='slaap';
  const oog = (x,y,r) => slaap
    ? `<path d="M${x-r} ${y} q${r} ${r*.9} ${r*2} 0" stroke="#2a1a10" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    : `<circle cx="${x}" cy="${y}" r="${r}" fill="${o}"/><circle cx="${x+r*.35}" cy="${y-r*.35}" r="${r*.32}" fill="#fff"/>`;
  const blad = pose==='eet' ? `<path d="M0 0 q8 -7 16 0 q-8 7 -16 0z" fill="#5fae4a" stroke="#3d7a2e" stroke-width=".8"/>` : '';
  let s = '';
  if(soort==='konijn'){
    const oorRot = slaap ? 'rotate(-62 84 30)' : '';
    s += `<g transform="${oorRot}"><ellipse cx="80" cy="14" rx="5.5" ry="17" fill="${a}" transform="rotate(-18 80 14)"/><ellipse cx="80" cy="15" rx="2.6" ry="12" fill="${roze}" opacity=".8" transform="rotate(-18 80 15)"/>
      <ellipse cx="88" cy="13" rx="5.5" ry="17" fill="${a}" transform="rotate(-4 88 13)" stroke="${lijn}"/><ellipse cx="88" cy="14" rx="2.6" ry="12" fill="${roze}" transform="rotate(-4 88 14)"/></g>`;
    s += `<ellipse cx="40" cy="73" rx="17" ry="5" fill="${a}" stroke="${lijn}"/>`;
    s += `<ellipse cx="56" cy="53" rx="33" ry="21" fill="${a}"/><ellipse cx="40" cy="55" rx="23" ry="19" fill="${a}" stroke="${lijn}"/>`;
    if(k.vlek) s += `<ellipse cx="66" cy="50" rx="14" ry="19" fill="${b}"/><ellipse cx="36" cy="46" rx="10" ry="8" fill="${b}" opacity=".9"/>`;
    s += `<ellipse cx="64" cy="64" rx="20" ry="8" fill="${b}" opacity=".85"/>`;
    s += `<circle cx="19" cy="47" r="7.5" fill="${k.vlek?'#fff':b}" stroke="${lijn}"/>`;
    s += `<ellipse cx="86" cy="71" rx="8" ry="4" fill="${k.vlek?b:a}" stroke="${lijn}"/>`;
    s += `<ellipse cx="91" cy="40" rx="17" ry="14.5" fill="${a}" stroke="${lijn}"/>`;
    if(k.vlek) s += `<path d="M100 28 q-6 10 4 22 q6 -4 5 -10z" fill="${b}"/>`;
    s += `<ellipse cx="101" cy="48" rx="7" ry="5" fill="${b}" opacity=".8"/>`;
    s += oog(97,37,3.2) + `<ellipse cx="107.5" cy="43" rx="2.2" ry="1.8" fill="${roze}"/>`;
    s += `<g transform="translate(106 47)">${blad}</g>`;
  }
  if(soort==='cavia'){
    s += `<ellipse cx="34" cy="71" rx="9" ry="4" fill="${roze}"/><ellipse cx="86" cy="72" rx="7" ry="3.5" fill="${roze}"/>`;
    s += `<ellipse cx="56" cy="50" rx="42" ry="24" fill="${a}" stroke="${lijn}"/>`;
    if(k.vlek){ s += `<path d="M14 50 a42 24 0 0 0 30 23 l6 -46 a42 24 0 0 0 -36 23z" fill="${b}"/>`; if(k.c) s += `<path d="M58 27 q12 20 2 46 l18 -3 q10 -22 -4 -42z" fill="${c}"/>`; }
    s += `<ellipse cx="93" cy="49" rx="19" ry="17" fill="${k.vlek&&!k.c?b:a}" stroke="${lijn}"/>`;
    if(k.vlek && !k.c) s += `<ellipse cx="96" cy="44" rx="10" ry="12" fill="${a}"/>`;
    if(k.c) s += `<path d="M104 34 q-4 12 6 24 q6 -6 2 -18z" fill="${c}"/>`;
    s += `<ellipse cx="84" cy="33" rx="7.5" ry="5.5" fill="#c98e86" transform="rotate(-20 84 33)" stroke="${lijn}"/>`;
    s += oog(99,44,3.6) + `<ellipse cx="110.5" cy="52" rx="2" ry="1.6" fill="#8a5a50"/>`;
    s += `<g transform="translate(108 56)">${blad}</g>`;
  }
  if(soort==='hamster'){
    s += `<ellipse cx="44" cy="74" rx="7" ry="3.2" fill="${roze}"/><ellipse cx="80" cy="74" rx="6" ry="3" fill="${roze}"/>`;
    s += `<ellipse cx="58" cy="52" rx="34" ry="25" fill="${a}" stroke="${lijn}"/>`;
    if(k.vlek) s += `<clipPath id="hb"><ellipse cx="58" cy="52" rx="34" ry="25"/></clipPath><rect x="46" y="20" width="16" height="60" fill="${b}" clip-path="url(#hb)"/>`;
    s += `<ellipse cx="64" cy="64" rx="25" ry="12" fill="${b}"/>`;
    s += `<circle cx="80" cy="29" r="6.5" fill="${a}" stroke="${lijn}"/><circle cx="80" cy="29" r="3.8" fill="${roze}"/>`;
    s += `<ellipse cx="89" cy="45" rx="19" ry="17" fill="${a}" stroke="${lijn}"/>`;
    s += `<ellipse cx="93" cy="54" rx="12" ry="8.5" fill="${b}"/>`;
    s += oog(96,40,3.2) + `<circle cx="106.5" cy="46" r="2" fill="${roze}"/>`;
    s += `<path d="M104 49 l9 -2 M104 50 l9 1" stroke="rgba(0,0,0,.3)" stroke-width=".6"/>`;
    s += `<g transform="translate(104 52)">${blad}</g>`;
  }
  if(soort==='rat'){
    const kap = k.kap ? k.b : a;
    s += `<path d="M24 60 C 10 64, 2 74, -14 70" stroke="#e7a9a0" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="40" cy="73" rx="9" ry="3.5" fill="${roze}"/><ellipse cx="84" cy="74" rx="6" ry="3" fill="${roze}"/>`;
    s += `<ellipse cx="52" cy="56" rx="32" ry="18" fill="${a}" stroke="${lijn}"/>`;
    if(k.kap) s += `<path d="M30 42 Q52 34 80 44 L80 50 Q52 42 30 48z" fill="${kap}"/>`;
    s += `<ellipse cx="58" cy="66" rx="22" ry="7" fill="${k.kap?'#fff':b}" opacity=".8"/>`;
    s += `<path d="M74 44 Q92 38 112 54 Q100 64 80 64 Q70 58 74 44z" fill="${kap}" stroke="${lijn}"/>`;
    s += `<ellipse cx="82" cy="38" rx="7.5" ry="8" fill="${roze}" stroke="${lijn}"/><ellipse cx="82" cy="38" rx="4.5" ry="5" fill="#f2b9b0"/>`;
    s += oog(95,48,2.8) + `<circle cx="112" cy="54" r="2" fill="${roze}"/>`;
    s += `<path d="M108 55 l10 -3 M108 56 l10 2" stroke="rgba(0,0,0,.3)" stroke-width=".6"/>`;
    s += `<g transform="translate(110 58)">${blad}</g>`;
    return `<svg viewBox="-16 -8 138 90" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  }
  return `<svg viewBox="0 -8 122 90" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
