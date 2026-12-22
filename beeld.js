// Beeld: iconen in één stijl en de tekening van een bak.

// ---------- iconen ----------
const FOTO_IC = {loep:'art/ic_loep.webp', spons:'art/ic_spons.webp', steth:'art/ic_steth.webp', liniaal:'art/ic_lineaal.webp', telefoon:'art/ic_telefoon.webp', hand:'art/ic_hand.webp'};
const FOTO_EMOJI = {'🔍':'loep','🧽':'spons','🩺':'steth','📏':'liniaal','📞':'telefoon','✋':'hand','🤲':'hand','🖐':'hand','🫱':'hand'};
const icoon = (naam, cls='') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${naam}"/></svg>`;
const icRe = () => icoonRe || (icoonRe = new RegExp('(' + Object.keys(EMOJI_IC).sort((a,b)=>b.length-a.length).join('|') + ')\uFE0F?', 'gu'));
let icoonRe = null;
// Emoji in teksten worden iconen in één stijl, ook in dialogen en meldingen.
function iconen(root){
  if(root.nodeType===3) return icoonTekst(root);
  if(root.nodeType!==1 || root.closest('svg,input,textarea,script,style')) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = [];
  while(w.nextNode()) l.push(w.currentNode);
  l.forEach(icoonTekst);
}
function icoonTekst(n){
  const p = n.parentElement; if(!p || p.closest('svg,script,style,textarea')) return;
  icRe().lastIndex = 0; if(!icRe().test(n.data)) return;
  const groot = p.classList.contains('em') && !p.closest('.act') ? n.data.trim().replace('\uFE0F','') : '';
  if(FOTO_EMOJI[groot]){ p.innerHTML = `<img src="${FOTO_IC[FOTO_EMOJI[groot]]}" alt="">`; return; }
  icRe().lastIndex = 0;
  const s = document.createElement('span'); s.className = 'ict';
  s.innerHTML = n.data.replace(/[&<>]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])).replace(icRe(), (_,e) => icoon(EMOJI_IC[e]));
  n.replaceWith(...s.childNodes);
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(iconen))).observe(document.body, {childList:true, subtree:true});
