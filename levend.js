// ===== LEVENDE DIEREN =====
// De dieren zijn foto's. Dit bestand legt elke foto op een fijn net en buigt dat net: ademen, knipperen, een
// wiebelende neus, draaiende oren, kauwen, hoppen, trippelen en op de achterpootjes staan.
// Kan een toestel geen WebGL2 (of staat ?stil in het adres), dan blijft gewoon de foto staan.

// Per foto: o = oog [x, y, straal], n = neus [x, y], alles als deel van de breedte en de hoogte.
const RIG_FOTO = {
  konijn_creme:{o:[.797,.372,.036],n:[.95,.50]}, konijn_grijs:{o:[.758,.366,.034],n:[.91,.485]}, konijn_wild:{o:[.757,.356,.034],n:[.905,.475]},
  konijn_wit:{o:[.798,.368,.034],n:[.952,.485]}, konijn_zwart:{o:[.797,.374,.034],n:[.952,.492]}, konijn_wild_lig:{o:[.78,.436,.028],n:[.915,.585],lig:1},
  cavia_agouti:{o:[.735,.288,.033],n:[.885,.475]}, cavia_creme:{o:[.776,.284,.034],n:[.935,.475]}, cavia_drie:{o:[.783,.292,.034],n:[.945,.478]},
  cavia_rood:{o:[.768,.28,.034],n:[.938,.462]}, cavia_rood_eet:{o:[.70,.285,.032],n:[.85,.475]}, cavia_zwart:{o:[.73,.287,.032],n:[.877,.475]},
  hamster_band:{o:[.77,.335,.033],n:[.918,.492]}, hamster_creme:{o:[.815,.343,.034],n:[.955,.505]}, hamster_goud:{o:[.768,.336,.033],n:[.905,.492]},
  hamster_zwart:{o:[.764,.336,.03],n:[.905,.498]}, hamster_goud_wang:{o:[.645,.24,.036],n:[.785,.365],op:1}, hamster_goud_slaap:{n:[.76,.86],slaap:1},
  rat_agouti:{o:[.872,.262,.022],n:[.98,.36]}, rat_beige:{o:[.868,.282,.021],n:[.985,.39]}, rat_kap:{o:[.867,.296,.021],n:[.985,.41]},
  rat_wit:{o:[.878,.292,.021],n:[.988,.40]}, rat_zwart:{o:[.87,.267,.021],n:[.985,.385]}, rat_agouti_eet:{o:[.735,.132,.021],n:[.87,.183],op:1}
};
// Per soort: k = kop (midden vanaf het oog, straal), oor = [aanzet, punt] vanaf het oog, v = voeten [achter, voor dichtbij, voor ver], heup = draaipunt.
const RIG_SOORT = {
  konijn:{k:[-.02,-.08,.19,.33], nek:[-.17,.10], oor:[[-.12,-.09,-.2,-.34],[-.01,-.16,-.02,-.37]], v:[[.33,.95,.18],[.66,.96,.075],[.8,.9,.07]], heup:[.26,.80]},
  cavia:{k:[-.03,.03,.2,.32], nek:[-.2,.16], oor:[[-.1,-.12,-.22,0],null], v:[[.2,.93,.13],[.6,.96,.09],[.79,.91,.07]], heup:[.22,.78]},
  hamster:{k:[-.02,.0,.18,.36], nek:[-.19,.16], oor:[[-.13,-.07,-.18,-.27],[.04,-.17,.055,-.33]], v:[[.26,.93,.1],[.66,.96,.08],[.78,.91,.06]], heup:[.26,.80]},
  rat:{k:[-.03,.02,.14,.34], nek:[-.16,.12], oor:[[-.11,.04,-.13,-.16],null], v:[[.44,.91,.09],[.7,.95,.06],[.82,.9,.055]], heup:[.40,.70], staart:1}
};

const LEEF = (() => {
  const RUIM = {x0:-.45, x1:1.45, y0:-.12, y1:.85};   // speling om de foto heen, in breedtes van het dier (y1 komt boven op de hoogte)
  const NX = 48, NY = 34;
  const VS = `#version 300 es
  precision highp float; in vec2 uv; out vec2 vT;
  uniform vec4 uDoek; uniform float uH, uAdem, uKauw, uRek, uZak, uRomp, uBuk, uStaart, uStaartF; uniform vec2 uNeus, uNeusD, uNek, uKijk, uHeup, uTil; uniform vec4 uKop; uniform float uKopH; uniform vec4 uOor[2]; uniform float uOorH[2]; uniform vec3 uV[3]; uniform vec2 uVd[3];
  vec2 dr(vec2 p, vec2 c, float a){ p -= c; float s = sin(a), k = cos(a); return c + vec2(p.x*k - p.y*s, p.x*s + p.y*k); }
  void main(){
    vT = uv; vec2 r = vec2(uv.x, uv.y*uH), p = r;
    vec2 b = (r - vec2(.4, .55*uH))/vec2(.36, .36*uH); p += (r - vec2(.4, .7*uH))*uAdem*exp(-dot(b, b)*1.2)*vec2(.5, 1.);
    vec2 g = (r - uNeus)/vec2(.05, .042); p += uNeusD*exp(-dot(g, g));
    vec2 m = (r - uNeus - vec2(-.035, .05))/vec2(.07, .04); p.y += uKauw*exp(-dot(m, m)); p.x += uKauw*.5*exp(-dot(m, m));
    for(int i=0;i<2;i++) if(uOor[i].z != 0. || uOor[i].w != 0.){ vec2 a = uOor[i].xy, d = uOor[i].zw - a; float L = max(length(d), .0001), t = dot(r - a, d)/(L*L), z = abs(dot(r - a, vec2(-d.y, d.x)/L)); p = dr(p, a, uOorH[i]*smoothstep(-.05, .55, t)*(1. - smoothstep(1.15, 1.45, t))*(1. - smoothstep(L*.34, L*.6, z))); }
    if(uKop.z > 0.){ vec2 e = (r - uKop.xy)/max(uKop.zw, vec2(.0001)); float d = length(e), w = 1. - smoothstep(.8, 1.55, d); vec2 s = (r - mix(uKop.xy, uNeus, .55))/max(uKop.zw, vec2(.0001)); float bol = exp(-dot(s, s)*1.5);
      p += uKijk*uKop.z*(bol*.24 + w*.08); p = dr(p, uNek, uKopH*w); }
    for(int i=0;i<3;i++){ vec2 q = r - uV[i].xy; float w = exp(-q.x*q.x/max(uV[i].z*uV[i].z, .0001))*smoothstep(-.30*uH, -.02*uH, q.y); p += uVd[i]*w; }
    if(uStaart > 0.){ float t = clamp((.24 - r.x)/.24, 0., 1.); p.y += sin(uStaartF + r.x*9.)*uStaart*t; }
    p = dr(p, uHeup, -uBuk*smoothstep(uHeup.x - .1, uHeup.x + .42, r.x));
    vec2 mid = vec2(.5, uH*.62); p = dr(p, mid, uRomp); p.x = mid.x + (p.x - mid.x)*(1. + uRek); p.y = uH - (uH - p.y)*(1. - uZak - uRek*.45); p.x = .5 + (p.x - .5)*(1. + uZak*.4);
    p += vec2(uTil.x, -uTil.y);
    vec2 q = vec2(p.x, uH - p.y);
    gl_Position = vec4((q - uDoek.xy)/(uDoek.zw - uDoek.xy)*2. - 1., 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 vT; out vec4 uit; uniform sampler2D uT; uniform float uH, uDicht; uniform vec3 uOog;
  void main(){
    vec4 c = texture(uT, vT); vec2 p = vec2(vT.x, vT.y*uH);
    if(uOog.z > 0. && uDicht > .01){ vec2 q = (p - uOog.xy)/(max(uOog.z, .0001)*vec2(1.35, 1.2)); float rand = 1. - smoothstep(.62, 1.03, length(q)), lijn = mix(-1.15, .30, uDicht) + .28*(1. - q.x*q.x)*uDicht;
      if(rand > 0.){ vec2 v = vec2(p.x + uOog.z*.1*q.x, uOog.y - uOog.z*(1.55 + .35*(q.y + 1.))); vec4 lid = texture(uT, vec2(v.x, v.y/uH), 1.); float wimper = 1. - smoothstep(.0, .2, abs(q.y - lijn)); lid.rgb *= .94 - .55*wimper; c = mix(c, lid, rand*max(1. - smoothstep(lijn, lijn + .14, q.y), smoothstep(.82, .98, uDicht))); } }
    uit = c; }`;

  let cv, gl, pr, U = {}, mis = false, kwijt = 0, kx2 = null; const tex = new Map(), stuk = new Set();
  function kan(){
    if(mis || /[?&]stil\b/.test(location.search)) return false; if(gl) return !gl.isContextLost();
    try{
      cv = document.createElement('canvas'); cv.width = cv.height = 16; gl = cv.getContext('webgl2', {alpha:true, premultipliedAlpha:true, antialias:false, powerPreference:'low-power'}); if(!gl) throw new Error('geen webgl2');
      cv.addEventListener('webglcontextlost', () => { gl = null; tex.clear(); if(++kwijt > 6) mis = true; });   // gebeurt als de app op de achtergrond stond: de volgende keer opnieuw beginnen
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if(!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if(!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
      for(let i=0, n=gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i<n; i++){ const q = gl.getActiveUniform(pr, i).name; U[q.replace('[0]','')] = gl.getUniformLocation(pr, q); }
      const P = [], I = []; for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++) P.push(i/NX, j/NY); for(let j=0;j<NY;j++) for(let i=0;i<NX;i++){ const a = j*(NX+1) + i, b = a + NX + 1; I.push(a, b, a+1, a+1, b, b+1); }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'uv'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0); return true;
    }catch(e){ console.warn('levende dieren uit:', e && e.message); mis = true; return false; }
  }
  // Laad een foto op de videokaart. o.klaar is waar zodra hij getekend kan worden.
  function laad(src){
    if(!kan() || stuk.has(src)) return null; if(tex.has(src)) return tex.get(src);
    const o = {src, klaar:false}; tex.set(src, o);
    o.wacht = new Promise((ja, nee) => { const i = new Image(); i.onload = () => ja(i); i.onerror = nee; i.src = src; }).then(im => {
      if(!kan() || tex.get(src) !== o) return null;
      o.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const h = o.h = im.naturalHeight/im.naturalWidth, naam = src.replace(/^.*\/|\.webp$/g, ''), f = RIG_FOTO[naam] || {}, s = RIG_SOORT[naam.split('_')[0]], e = f.o || [0,0,0], bij = q => [e[0] + q[0], (e[1] + q[1])*h];
      o.f = f; o.oog = f.o ? [e[0], e[1]*h, e[2]] : [0,0,0]; o.neus = f.n ? [f.n[0], f.n[1]*h] : [-9,-9];
      const op = f.op ? .8 : 1; o.kop = f.o ? [...bij(s.k), s.k[2]*op, s.k[3]*h*(f.op ? .62 : 1)] : [0,0,0,0]; o.nek = f.o ? bij([s.nek[0], s.nek[1]*(f.lig ? 1.7 : 1)]) : [0,0];
      o.oor = [0,1].map(i => { const q = s.oor[i]; if(!q || !f.o) return [0,0,0,0]; const k = f.op ? .66 : 1; return [e[0]+q[0]*(f.op?1:1), (e[1]+q[1]*k)*h, e[0]+q[2], (e[1]+q[3]*k)*h]; });
      o.v = s.v.map(q => [q[0], q[1]*h, q[2]]); o.heup = [s.heup[0], s.heup[1]*h]; o.staart = s.staart && !f.op; o.vast = !!(f.op || f.lig || f.slaap); o.klaar = true; return o;
    }).catch(() => { tex.delete(src); stuk.add(src); return null; });
    return o;
  }
  // Staat er echt een dier op het tekenvel? Sommige videokaarten geven een leeg beeld zonder foutmelding.
  function zichtbaar(sy, vw, vh){
    if(!kx2){ const c = document.createElement('canvas'); c.width = c.height = 16; kx2 = c.getContext('2d', {willReadFrequently:true}); }
    kx2.clearRect(0, 0, 16, 16); kx2.drawImage(cv, 0, sy, vw, vh, 0, 0, 16, 16); const d = kx2.getImageData(0, 0, 16, 16).data; let n = 0; for(let i=3; i<d.length; i+=4) if(d[i] > 40) n++; return n > 4;
  }
  // Teken een dier met houding st, bre = breedte van het dier in beeldpunten. Geeft het stuk van het tekenvel terug om te kopiëren.
  function schilder(o, st, bre){
    if(!o || !o.klaar || stuk.has(o.src) || !kan()) return null;
    const vw = Math.max(8, Math.min(1500, Math.round(bre*(RUIM.x1 - RUIM.x0)))), k = vw/(RUIM.x1 - RUIM.x0), vh = Math.round(k*(o.h + RUIM.y1 - RUIM.y0));
    if(cv.width < vw || cv.height < vh){ cv.width = Math.max(cv.width, vw); cv.height = Math.max(cv.height, vh); }
    gl.viewport(0, 0, vw, vh); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, vw, vh); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(pr); gl.bindTexture(gl.TEXTURE_2D, o.t);
    const f = (n, x) => gl.uniform1f(U[n], x), v = o.vast ? 0 : 1;
    gl.uniform4f(U.uDoek, RUIM.x0, RUIM.y0, RUIM.x1, o.h + RUIM.y1); f('uH', o.h); f('uAdem', st.adem); f('uKauw', st.kauw); f('uRek', st.rek*v); f('uZak', st.zak); f('uRomp', st.romp); f('uBuk', st.buk*v);
    f('uStaart', o.staart ? .016 + st.staart : 0); f('uStaartF', st.staartF); gl.uniform2fv(U.uNeus, o.neus); gl.uniform2f(U.uNeusD, st.neusX, st.neusY); gl.uniform2fv(U.uNek, o.nek); gl.uniform2f(U.uKijk, st.kx, st.ky); gl.uniform2fv(U.uHeup, o.heup); gl.uniform2f(U.uTil, 0, st.til);
    gl.uniform4fv(U.uKop, o.kop); f('uKopH', st.kop); gl.uniform4fv(U.uOor, o.oor.flat()); gl.uniform1fv(U.uOorH, st.oor); gl.uniform3fv(U.uV, o.v.flat()); gl.uniform2fv(U.uVd, st.v.map(x => x*v)); gl.uniform3fv(U.uOog, o.oog); f('uDicht', st.dicht);
    gl.drawElements(gl.TRIANGLES, NX*NY*6, gl.UNSIGNED_SHORT, 0); gl.disable(gl.SCISSOR_TEST);
    // eerst bij elke foto controleren, daarna af en toe: is het beeld leeg, dan voortaan de gewone foto
    if(!(o.beurt = ((o.beurt || 0) + 1) % 60) || !o.goed){ if(gl.isContextLost()) return null; o.goed = zichtbaar(cv.height - vh, vw, vh); if(!o.goed){ stuk.add(o.src); console.warn('leeg beeld, gewone foto:', o.src); return null; } }
    return {cv, sx:0, sy:cv.height - vh, w:vw, h:vh, k};
  }
  return {kan, laad, schilder, RUIM, geldig:o => tex.get(o.src) === o, stuk:src => stuk.has(src), test:() => gl.getExtension('WEBGL_lose_context').loseContext()};
})();

// ---------- één levend lijf ----------
// Houdt bij hoe het dier er op dit moment bij zit. stap(dt) laat het leven, st gaat naar LEEF.schilder.
const veer = (x, vx, doel, k, d, dt) => { vx += ((doel - x)*k - vx*d)*dt; return [x + vx*dt, vx]; };
class Lijf {
  constructor(soort){
    this.soort = soort; this.hopt = soort === 'konijn'; this.t = Math.random()*9; this.st = {adem:0, kauw:0, rek:0, zak:0, romp:0, buk:0, staart:0, staartF:0, neusX:0, neusY:0, kx:0, ky:0, til:0, kop:0, oor:[0,0], v:[0,0,0,0,0,0], dicht:0};
    this.kijk = [0,0]; this.vk = [0,0]; this.kopD = 0; this.vkop = 0; this.oorD = [0,0]; this.voor = [0,0]; this.bukD = 0; this.vbuk = 0; this.vzak = 0;
    this.knipT = 1 + Math.random()*3; this.knip = 0; this.ideeT = 0; this.oorT = 1; this.volg = 0; this.snuf = 1; this.kauwt = 0; this.moe = 0; this.fase = 0; this.loopt = 0; this.gaat = false; this.wast = 0; this.graaft = 0; this.slaapt = false;
    this.sprong = null; this.lucht = 0;
  }
  kijkNaar(x, y, duur=2){ this.kijk = [clamp(x,-1.1,1.1), clamp(y,-1,1)]; this.volg = duur; }
  spring(soort='binky'){ if(!this.sprong) this.sprong = {soort, t:0, duur: soort==='popcorn' ? .42 : soort==='over' ? .62 : .72}; }
  schrik(){ this.vzak -= 1.6; this.oorD = [-.12,-.12]; this.oorT = 2; this.snuf = 0; setTimeout(() => this.snuf = 1.5, 900); }
  // db = afgelegde weg sinds de vorige stap, in breedtes van het dier
  stap(dt, db=0){
    if(!Number.isFinite(db)) db = 0;
    if(Object.values(this.st).flat().some(x => !Number.isFinite(x))){ const v = new Lijf(this.soort); v.slaapt = this.slaapt; Object.assign(this, v); }   // nooit een onzichtbaar dier door een kapot getal
    const s = this.st, sl = this.slaapt; this.t += dt; const t = this.t;
    s.adem = Math.sin(t*(sl ? 2 : this.hopt ? 6 : 8))*(sl ? .035 : .016);
    // knipperen: kleine prooidieren doen dat weinig
    this.knipT -= dt; if(this.knipT < 0){ this.knip = 1; this.knipT = 2.5 + Math.random()*6; } this.knip = Math.max(0, this.knip - dt*6);
    s.dicht = sl ? 1 : Math.max(Math.sin(Math.min(1, this.knip)*Math.PI), Math.min(1, this.moe));
    // neusje: in vlagen snuffelen
    const sn = sl ? 0 : this.snuf*(.55 + .45*Math.sin(t*.9 + Math.sin(t*.37)*3)), nf = this.hopt ? 27 : 34; s.neusY = Math.sin(t*nf)*.0052*sn; s.neusX = Math.sin(t*nf*.5)*.0018*sn;
    s.kauw = this.kauwt ? Math.max(0, Math.sin(t*19))*.011*this.kauwt : 0;
    // kijken
    this.volg -= dt; if(this.volg <= 0){ this.ideeT -= dt; if(this.ideeT < 0){ this.ideeT = .8 + Math.random()*3; this.kijk = Math.random() < .35 ? [0,0] : [Math.random()*1.3 - .75, Math.random()*.9 - .5]; } }
    const k = sl ? [0,0] : this.kijk; [s.kx, this.vk[0]] = veer(s.kx, this.vk[0], k[0], 70, 13, dt); [s.ky, this.vk[1]] = veer(s.ky, this.vk[1], k[1], 70, 13, dt);
    // oren draaien los van elkaar naar geluidjes
    this.oorT -= dt; if(this.oorT < 0){ this.oorT = .7 + Math.random()*3.4; const i = Math.random() < .5 ? 0 : 1, a = this.hopt ? .2 : .12; this.oorD[i] = (Math.random()*1.6 - 1)*a; if(Math.random() < .3) this.oorD[1-i] = this.oorD[i]; }
    for(let i=0;i<2;i++){ const rust = this.hopt ? -(this.moe > .4 || sl ? .28 : 0) - this.loopt*.22 : 0; [s.oor[i], this.voor[i]] = veer(s.oor[i], this.voor[i], this.oorD[i] + rust, 130, 15, dt); }
    // lopen
    this.loopt += ((this.gaat ? 1 : 0) - this.loopt)*Math.min(1, dt*10); let til = 0, romp = 0, rek = 0, kop = this.kopD; const v = [0,0,0,0,0,0], L = this.loopt;
    if(this.hopt){ this.fase += db/1.05; const f = this.fase % 1;
      if(this.gaat || f > .02){ const lu = Math.sin(Math.PI*f), n = Math.cos(Math.PI*f); til += Math.max(0, lu)*.17; romp += -n*.17*lu*1.4; rek += lu*.10; v[0] = -n*.10*lu - .02*lu; v[1] = -lu*.02; v[2] = v[4] = .05*n*lu; v[3] = v[5] = -lu*.03; kop -= n*.06; }
      if(!this.gaat && this.fase % 1 > .02) this.fase += Math.min(dt*3.2, 1 - this.fase % 1);   // maak de laatste hop af
    } else { this.fase += db/.34; const a = this.fase*Math.PI*2, stap = (this.soort==='cavia' ? .045 : .055)*L; for(const [i, q] of [[0,0],[1,Math.PI*.9],[2,Math.PI*1.9]]){ v[i*2] += Math.cos(a+q)*stap; v[i*2+1] += -Math.max(0, Math.sin(a+q))*stap*.7; } til += Math.abs(Math.sin(a))*.012*L; romp += Math.sin(a*2)*.008*L; rek += .025*L; kop += .05*L; }
    // sprongen
    if(this.sprong){ const q = this.sprong; q.t += dt/q.duur; if(q.t >= 1){ this.sprong = null; this.vzak += 1.5; } else { const lu = Math.sin(Math.PI*q.t), n = Math.cos(Math.PI*q.t);
      if(q.soort==='popcorn'){ til += lu*.26; romp += Math.sin(q.t*Math.PI*2)*.16; v[1] += -lu*.04; v[3] += lu*.03; }
      else if(q.soort==='over'){ til += lu*.34; romp += -n*.3*lu; rek += lu*.12; v[0] += -n*.12*lu; v[1] -= lu*.03; v[3] -= lu*.04; v[5] -= lu*.04; }
      else { til += lu*.46; romp += Math.sin(q.t*Math.PI*2)*.38; rek += lu*.1; v[0] += -.14*lu; v[1] += Math.sin(q.t*Math.PI*3)*.05; } this.lucht = lu; } } else this.lucht = 0;
    // wassen: kopje gaat op en neer langs de voorpoten
    if(this.wast > 0){ this.wast -= dt; kop += .34 + Math.sin(t*13)*.10; v[3] -= .05 + Math.sin(t*13)*.03; v[5] -= .05 + Math.sin(t*13 + 1)*.03; s.dicht = Math.max(s.dicht, .55); this.bukD = Math.max(this.bukD, .16); }
    if(this.graaft > 0){ this.graaft -= dt; kop += .22; romp += .07 + Math.sin(t*24)*.012; v[2] += Math.sin(t*24)*.05; v[4] -= Math.sin(t*24)*.05; v[3] -= Math.max(0, Math.cos(t*24))*.04; v[5] -= Math.max(0, -Math.cos(t*24))*.04; }
    [s.buk, this.vbuk] = veer(s.buk, this.vbuk, this.bukD, 60, 12, dt); if(s.buk > .25){ const w = (s.buk - .25)*.09; v[2] += Math.sin(t*3)*w; v[3] -= w*1.2; v[4] += Math.sin(t*3+1)*w; }
    [s.kop, this.vkop] = veer(s.kop, this.vkop, kop + s.buk*.42, 110, 17, dt);
    const zakD = sl ? .07 : this.moe*.05; [s.zak, this.vzak] = veer(s.zak, this.vzak, zakD, 240, 17, dt);
    s.til = til; s.romp = romp; s.rek = rek; s.v = v; s.staart += ((L*.02 + (this.sprong ? .03 : 0)) - s.staart)*Math.min(1, dt*4); s.staartF += dt*(1.2 + L*9);
  }
}
