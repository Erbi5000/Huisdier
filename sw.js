// Bij elke update CACHE ophogen.
const CACHE = 'huisdier-v3';
const FILES = ['./','index.html','style.css','data.js','dieren.js','game.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png',
  'art/bg_cavia.webp',
  'art/bg_hamster.webp',
  'art/bg_konijn.webp',
  'art/bg_vet.webp',
  'art/cavia_agouti.webp',
  'art/cavia_creme.webp',
  'art/cavia_drie.webp',
  'art/cavia_rood.webp',
  'art/cavia_rood_eet.webp',
  'art/cavia_zwart.webp',
  'art/e_andijvie.webp',
  'art/e_appel.webp',
  'art/e_brood.webp',
  'art/e_choco.webp',
  'art/e_ei.webp',
  'art/e_komkommer.webp',
  'art/e_paprika.webp',
  'art/e_peterselie.webp',
  'art/e_ui.webp',
  'art/e_wortel.webp',
  'art/hamster_band.webp',
  'art/hamster_creme.webp',
  'art/hamster_goud.webp',
  'art/hamster_goud_slaap.webp',
  'art/hamster_goud_wang.webp',
  'art/hamster_zwart.webp',
  'art/i_bal.webp',
  'art/i_fles.webp',
  'art/i_graaf.webp',
  'art/i_hamsterhuis.webp',
  'art/i_hooi.webp',
  'art/i_huisje.webp',
  'art/i_kerst.webp',
  'art/i_plateau.webp',
  'art/i_steen.webp',
  'art/i_takken.webp',
  'art/i_toilet.webp',
  'art/i_tunnel.webp',
  'art/i_voerbak.webp',
  'art/i_water.webp',
  'art/i_wiel.webp',
  'art/i_wielklein.webp',
  'art/i_zandbad.webp',
  'art/konijn_creme.webp',
  'art/konijn_grijs.webp',
  'art/konijn_wild.webp',
  'art/konijn_wild_lig.webp',
  'art/konijn_wit.webp',
  'art/konijn_zwart.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('huisdier-') && k!==CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if(e.request.method!=='GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(resp => {
    if(resp.ok && new URL(e.request.url).origin===location.origin){ const cp = resp.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return resp;
  }).catch(() => r)));
});
