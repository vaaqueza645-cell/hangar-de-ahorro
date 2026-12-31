// La cabeza de Kusi: casco cerrado esculpido sobre un molde curvo, para que cada placa siga la forma de la cara.
const Cabeza = (() => {
  let T, H; const P = Math.PI, L = (a, b, g) => a + (b - a) * g, lim = (v, a, b) => Math.max(a, Math.min(b, v)), W = '#f1f4ff', N = '#1d43b8', R = '#f0241f', F = '#2c3448', S = '#c3cde4', NEGRO = '#070b19';
  let mPulso; const pulso = () => mPulso ||= (() => { const m = new T.MeshBasicMaterial({ color: '#39d6ff', toneMapped: false }); return m; })();
  // Molde: a cada altura, ancho, frente y fondo de la cabeza. De chico es redonda; de grande, mandíbula firme.
  function molde(g) {
    const K = [[-.1, .13, .4, .1], [-.02, L(.27, .3, g), L(.47, .53, g), .28], [.12, L(.45, .43, g), L(.56, .6, g), .44], [.3, L(.625, .57, g), .615, .55], [.5, L(.69, .655, g), .63, .61], [.7, .7, .605, .64], [.86, .655, .54, .61], [1, .53, .41, .5], [1.1, .34, .24, .32], [1.15, .16, .11, .15], [1.17, 0, 0, 0]];
    const en = y => { let i = 0; while (i < K.length - 2 && y > K[i + 1][0]) i++; const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)], h = c[0] - b[0], t = lim((y - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t; return [1, 2, 3].map(j => { const m0 = (c[j] - a[j]) / (c[0] - a[0] || 1) * h, m1 = (d[j] - b[j]) / (d[0] - b[0] || 1) * h; return (2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c[j] + (t3 - t2) * m1; }); };
    const f = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e), pt = (u, y) => { const [w, a, b] = en(y), s = Math.sin(u), c = Math.cos(u), e = L(1, .8, lim(y / .3, 0, 1)); return new T.Vector3(w * f(s, e), y, (c > 0 ? a : b) * f(c, e)); };
    const no = (u, y) => { const h = .012, a = pt(u + h, y).sub(pt(u - h, y)), b = pt(u, Math.min(1.165, y + h)).sub(pt(u, y - h)), n = a.cross(b); return n.lengthSq() < 1e-12 ? n.set(0, 1, 0) : n.normalize(); };
    return { pt, no, en: (u, y, o = 0) => pt(u, y).addScaledVector(no(u, y), o) };
  }
  /* Placa curva. co = [[grados, abajo, arriba], ...] de un lado al otro. o.e = grosor, o.b = despegue, o.k = bisel */
  function pan(mo, co, c, o = {}) {
    const { e = .05, b = 0, k = Math.min(.018, e * .45), nv = 7, s = 1 } = o, q = (s > 0 ? co : co.map(a => [-a[0], a[1], a[2]]).reverse()).map(a => [a[0] * P / 180, a[1], a[2]]), cols = [];
    q.forEach((a, i) => { if (!i) return cols.push(a); const z = q[i - 1], n = Math.max(1, Math.ceil(Math.abs(a[0] - z[0]) / .13)); for (let j = 1; j <= n; j++) cols.push(a.map((v, m) => L(z[m], v, j / n))); });
    const n = cols.length, du = lim(k / .6, .004, Math.abs(cols[n - 1][0] - cols[0][0]) * .24), dentro = cols.map((a, i) => { const h = Math.min(k, (a[2] - a[1]) * .3); return [a[0] + (i ? i === n - 1 ? -du : 0 : du), a[1] + h, a[2] - h]; }), pos = [], nor = [], ton = [];
    const pon = (p, m, t) => { pos.push(p.x, p.y, p.z); nor.push(m.x, m.y, m.z); ton.push(t); }, re = [];
    for (let i = 0; i < n; i++) { re[i] = []; for (let j = 0; j <= nv; j++) { const u = dentro[i][0], y = L(dentro[i][1], dentro[i][2], j / nv); re[i][j] = [mo.en(u, y, b + e), mo.no(u, y), .07 * (j / nv - .5)]; } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < nv; j++) { const A = re[i][j], B = re[i + 1][j], C = re[i + 1][j + 1], D = re[i][j + 1]; for (const v of [A, B, C, A, C, D]) pon(...v); }
    const bo = l => { const r = []; for (let i = 0; i < n; i++) r.push([l[i][0], l[i][1]]); for (let j = 1; j <= nv; j++) r.push([l[n - 1][0], L(l[n - 1][1], l[n - 1][2], j / nv)]); for (let i = n - 2; i >= 0; i--) r.push([l[i][0], l[i][2]]); for (let j = nv - 1; j > 0; j--) r.push([l[0][0], L(l[0][1], l[0][2], j / nv)]); return r; }, I = bo(dentro), O = bo(cols);
    const faja = (a, ha, c2, hc, t) => a.forEach((_, i) => { const j = (i + 1) % a.length, A = mo.en(...a[i], ha), B = mo.en(...a[j], ha), C = mo.en(...c2[j], hc), D = mo.en(...c2[i], hc), m = D.clone().sub(A).cross(B.clone().sub(A)); if (m.lengthSq() < 1e-14) return; m.normalize(); for (const v of [A, D, C, A, C, B]) pon(v, m, t ?? (m.y > -.3 ? .22 : .02)); });
    faja(I, b + e, O, b + e - k); faja(O, b + e - k, O, o.f ?? b - .025, -.12);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('tono', new T.Float32BufferAttribute(ton, 1)); return H.M3(g, c);
  }
  // Placa del centro de la cara: se da la mitad derecha y se completa en espejo, sin costura
  const centro = (mo, co, c, o) => pan(mo, [...co.slice(1).map(a => [-a[0], a[1], a[2]]).reverse(), ...co], c, o);
  const par = (mo, co, c, o) => [1, -1].map(s => pan(mo, co, c, { ...o, s }));
  const gema = (mo, y, r) => { const p = mo.en(0, y, .075), m = H.M3(new T.OctahedronGeometry(r), H.luz('#8ff6ff'), p.x, p.y, p.z); m.scale.set(.85, 1.25, .6); return m; };

  /* Cabeza de siempre. con = lleva puesta la mejora "casco" */
  function base(d, con, joya) {
    const g = d.g, mo = molde(g), l = [], oro = joya('#ffb61c'), n = (...a) => l.push(...a.flat());
    n(pan(mo, [[-180, -.08, 1.165], [180, -.08, 1.165]], H.luz(NEGRO), { e: .002, b: -.05, nv: 14 }));
    // Casco: cúpula, nuca y lados; la cara queda abierta
    n(pan(mo, [[-180, .3, 1.165], [-116, .26, 1.165], [-74, .72, 1.165], [-30, .8, 1.165], [0, .74, 1.165], [30, .8, 1.165], [74, .72, 1.165], [116, .26, 1.165], [180, .3, 1.165]], W, { e: .03, nv: 12 }));
    n(pan(mo, [[104, .06, .34], [180, .0, .32], [256, .06, .34]], N, { e: .055, b: -.02 }), pan(mo, [[118, .44, .5], [180, .42, .48], [242, .44, .5]], N, { e: .02, b: .03 }));
    // Ceja de oro en V: le da la mirada seria
    if (!con) n(centro(mo, [[0, .69, .775], [9, .705, .8], [34, .775, .865], [66, .735, .8]], oro, { e: .075, b: .015 }), par(mo, [[12, .82, .875], [34, .885, .97], [58, .86, .9]], N, { e: .03, b: .03 }));
    // Protector de mejilla, placa interior azul y marcas de guerrero
    const po = con ? '#ffb61c' : R; n(par(mo, [[47, .1, .16], [54, .06, .44], [66, .1, .75], [86, .2, .74], [112, .3, .62]], W, { e: .085, b: .005 }), par(mo, [[34, -.02, .05], [50, .0, .12], [74, .09, .21], [104, .24, .34]], N, { e: .06, b: .0 }));
    n(par(mo, [[57, .33, .345], [64, .325, .4], [82, .39, .45], [90, .425, .435]], po, { e: .014, b: .09 }), par(mo, [[57, .22, .235], [64, .215, .29], [80, .275, .335], [88, .31, .32]], po, { e: .014, b: .09 }));
    n(par(mo, [[64, .53, .55], [77, .53, .55]], pulso(), { e: .012, b: .09 }), par(mo, [[64, .6, .62], [77, .6, .62]], pulso(), { e: .012, b: .09 }));
    // Pómulo bajo el ojo
    n(par(mo, [[16, .26, .3], [30, .2, .335], [52, .16, .37]], S, { e: .045, b: -.02 }));
    // Líneas de luz del casco
    if (!con) n(par(mo, [[60, .955, .975], [84, .9, .92], [112, .9, .92], [140, .8, .82]], pulso(), { e: .012, b: .03 }), par(mo, [[118, .62, .64], [150, .62, .64]], pulso(), { e: .012, b: .03 }));
    // Oídos: disco de varias capas con aro encendido
    for (const s of [1, -1]) { const x = .755 * s, y = .58, z = -.06, r = [0, 0, P / 2]; n(H.tubo(.235, .255, .13, N, x, y, z, 8, r), H.tubo(.19, .19, .17, oro, x + .005 * s, y, z, 8, r), H.tubo(.155, .155, .2, NEGRO, x + .01 * s, y, z, 20, r), H.tubo(.125, .125, .215, pulso(), x + .01 * s, y, z, 20, r), H.tubo(.085, .085, .24, NEGRO, x + .01 * s, y, z, 20, r), H.tubo(.045, .045, .26, H.luz('#dffcff'), x + .01 * s, y, z, 12, r)); }
    // Cresta
    if (!con) { n(H.lado([[-.53, -.12], [-.47, .06], [-.2, .23], [.16, .32], [.6, .44], [.5, .2], [.6, -.02], [.6, -.3], [0, -.1]], .13, R, 0, 1.07, 0, .035), H.lado([[-.575, -.17], [-.5, -.01], [-.22, .12], [.2, .16], [.62, .02], [.64, -.32], [0, -.14]], .2, N, 0, 1.07, 0, .03)); const p = mo.en(0, .87, .03); n(H.placa([[0, -.17], [.12, -.02], [.085, .13], [0, .21], [-.085, .13], [-.12, -.02]], .1, oro, 0, p.y, p.z, { r: [-.3, 0, 0], k: .03 })); }
    return { mo, partes: l };
  }
  // Máscara de la boca: cresta de la nariz, rejillas y mentón. Se abre al comer o al gritar.
  function mascara(d) {
    const mo = molde(d.g), g = d.g, l = [centro(mo, [[0, -.09, .3], [13, -.085, .3], [30, -.03, .215], [41, .05, .13]], S, { e: .05, b: 0 }), centro(mo, [[0, .075, .385], [3.5, .085, .35], [10.500, .19, .275]], W, { e: .05, b: .035, f: -.06 }), centro(mo, [[0, .135, .275], [3.2, .185, .225]], N, { e: .012, b: .084 }), ...par(mo, [[15, .235, .25], [29, .165, .18]], pulso(), { e: .006, b: .049 }), centro(mo, [[0, -.1, .055], [10, -.095, .055], [19, -.07, .0]], W, { e: .06, b: .015 }), centro(mo, [[0, -.085, .03], [6, -.08, .035], [8, -.05, .035]], R, { e: .02, b: .075 })];
    for (const [y, a] of [[.185, 28], [.13, 31], [.075, 29]]) l.push(...par(mo, [[14, y - .013, y + .013], [a, y - .05, y - .024]], NEGRO, { e: .006, b: .049 })); return l;
  }
  // Mejora "casco": coraza del color de la meta, ceja doble y cresta de león
  function casco(d, t, joya) {
    const g = d.g, mo = molde(g), q = joya(t.q), l = [], n = (...a) => l.push(...a.flat());
    n(pan(mo, [[-180, .5, 1.165], [-112, .5, 1.165], [-78, .76, 1.165], [-30, .84, 1.165], [0, .78, 1.165], [30, .84, 1.165], [78, .76, 1.165], [112, .5, 1.165], [180, .5, 1.165]], t.p, { e: .06, b: .02, nv: 12 }), pan(mo, [[104, .42, .5], [180, .4, .48], [256, .42, .5]], q, { e: .05, b: .03 }));
    n(centro(mo, [[0, .67, .775], [9, .69, .81], [36, .78, .9], [72, .73, .82]], q, { e: .1, b: .02 }), par(mo, [[10, .84, .875], [36, .925, 1.01], [66, .86, .9]], W, { e: .035, b: .07 }), par(mo, [[50, .06, .14], [57, .03, .3], [72, .08, .2], [104, .26, .36]], t.p, { e: .06, b: .06 }));
    n(par(mo, [[66, 1.0, 1.02], [90, .93, .95], [116, .93, .95], [146, .8, .82]], pulso(), { e: .012, b: .08 }), par(mo, [[20, 1.03, 1.05], [48, 1.06, 1.08]], pulso(), { e: .012, b: .08 }));
    n(H.lado([[-.58, -.14], [-.5, .1], [-.22, .3], [.14, .42], [.74, .62], [.56, .3], [.78, .16], [.62, -.02], [.7, -.3], [0, -.1]], .15, t.p, 0, 1.08, 0, .04), H.lado([[-.63, -.18], [-.54, .02], [-.24, .18], [.2, .25], [.68, .08], [.7, -.34], [0, -.14]], .23, q, 0, 1.08, 0, .035));
    const p = mo.en(0, .9, .08); n(H.placa([[0, -.2], [.09, -.09], [.2, -.03], [.13, .1], [.11, .27], [0, .2], [-.11, .27], [-.13, .1], [-.2, -.03], [-.09, -.09]], .12, q, 0, p.y, p.z, { r: [-.25, 0, 0], k: .035 })); const ge = gema(mo, .91, .085); ge.position.z += .055; n(H.viva(ge, 'luz')); return l;
  }
  // Vidrio curvo donde se dibujan los ojos
  function vidrio(d) { const mo = molde(d.g), pos = [], uv = [], idx = [], n = 28, m = 10, u1 = 62 * P / 180, y0 = .2, y1 = .84; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const p = mo.en(L(-u1, u1, i / n), L(y0, y1, j / m), -.03); pos.push(p.x, p.y, p.z); uv.push((p.x / .62 + 1) / 2, j / m); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3()); g.translate(-c.x, -c.y, -c.z); const v = new T.Mesh(g, new T.MeshBasicMaterial({ transparent: true, toneMapped: false })); v.position.copy(c); return v; }

  /* Ojos de luz pintados a mano: blanco con sombra del párpado, iris de varias capas, reflejos y pestaña */
  let x, tx; const AN = 1024, AL = 528;
  const PAL = { normal: ['#ffffff', '#c9efff', '#5fe9ff', '#1583ff', '#0a2f9e', '#04113f', '#19b4ff'], furia: ['#fffbe8', '#ffe3a0', '#ffd23a', '#ff6a14', '#b31608', '#3a0402', '#ff5a12'], triste: ['#ffffff', '#cfe0ff', '#9ec4ff', '#4a7be0', '#1e3a94', '#081640', '#4f8dff'], susto: ['#ffffff', '#ffe6d6', '#ffc79a', '#ff8a4a', '#b8431c', '#3d1206', '#ff8a4a'], oro: ['#fffdf0', '#fff0b0', '#ffe45c', '#ffb000', '#b86a00', '#4a2600', '#ffb300'] };
  function cara(n, mx, my, f) {
    if (!x) { const c = document.createElement('canvas'); c.width = AN; c.height = AL; x = c.getContext('2d'); tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; tx.generateMipmaps = true; }
    const C = PAL[n] || (n === 'dolor' ? PAL.susto : PAL.normal); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, AN, AL); x.lineCap = x.lineJoin = 'round';
    // El vidrio tiene un reflejo suave en diagonal
    const br = x.createLinearGradient(0, 0, AN, AL); br.addColorStop(.3, 'rgba(90,150,255,0)'); br.addColorStop(.36, 'rgba(110,170,255,.13)'); br.addColorStop(.47, 'rgba(110,170,255,.05)'); br.addColorStop(.475, 'rgba(90,150,255,0)'); x.fillStyle = br; x.fillRect(0, 0, AN, AL);
    const luz = (dib, c, b = 46) => { x.save(); x.shadowColor = c; x.shadowBlur = b; dib(); x.restore(); };
    const trazo = (p, w) => { const d = () => { x.beginPath(); x.moveTo(...p[0]); x.quadraticCurveTo(...p[1], ...p[2]); }; luz(() => { d(); x.lineWidth = w; x.strokeStyle = C[6]; x.stroke(); x.stroke(); }, C[6]); d(); x.lineWidth = w * .72; x.strokeStyle = C[2]; x.stroke(); d(); x.lineWidth = w * .34; x.strokeStyle = C[0]; x.stroke(); };
    // o = [interior, ceja, exterior alto, exterior bajo, abajo afuera, abajo adentro]: ojo de héroe, párpado recto y esquinas apenas redondeadas
    const RD = [14, 10, 8, 40, 46, 52], forma = o => { x.beginPath(); o.forEach((p, i) => { const a = o[(i + 5) % 6], b = o[(i + 1) % 6], q = Math.min(RD[i], Math.hypot(p[0] - b[0], p[1] - b[1]) * .48, Math.hypot(p[0] - a[0], p[1] - a[1]) * .48); if (!i) { const v = Math.hypot(b[0] - p[0], b[1] - p[1]); x.moveTo(p[0] + (b[0] - p[0]) / v * q, p[1] + (b[1] - p[1]) / v * q); } else x.arcTo(...p, ...b, q); }); x.arcTo(...o[0], ...o[1], Math.min(RD[0], 20)); x.closePath(); }, tapa = o => { x.beginPath(); x.moveTo(...o[0]); x.lineTo(...o[1]); x.lineTo(...o[2]); };
    const ojo = (s, o, { iris = 1, ry = 1, chico = 1 } = {}) => {
      const y0 = (o[1][1] + o[2][1]) / 2, y1 = (o[4][1] + o[5][1]) / 2, h = y1 - y0;
      luz(() => { forma(o); x.lineWidth = 17; x.strokeStyle = C[6]; x.stroke(); x.stroke(); }, C[6], 60);
      const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, C[1]); g.addColorStop(.6, C[0]); forma(o); x.fillStyle = g; x.fill(); x.save(); forma(o); x.clip();
      if (iris) { const R1 = L(84, 70, f) * chico, R2 = Math.max(h * .5, 66) * L(1.08, 1.22, f) * ry * chico, cx = 4 + s * mx * 30, cy = y0 + h * .47 + my * 18, el = (dx, dy, a, c, r = 0) => { x.beginPath(); x.ellipse(cx + dx, cy + dy, a, c, r, 0, 7); };
        el(0, 0, R1, R2); x.fillStyle = C[5]; x.fill(); const gi = x.createLinearGradient(0, cy - R2, 0, cy + R2); gi.addColorStop(.05, C[4]); gi.addColorStop(.45, C[3]); gi.addColorStop(.85, C[2]); gi.addColorStop(1, C[0]); el(0, 1, R1 - 8, R2 - 8); x.fillStyle = gi; x.fill();
        x.save(); el(0, 1, R1 - 8, R2 - 8); x.clip(); x.globalAlpha = .38; x.strokeStyle = C[0]; for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * P, r = i % 2 ? .93 : .8; x.lineWidth = i % 2 ? 2 : 3.4; x.beginPath(); x.moveTo(cx + Math.cos(a) * R1 * .5, cy + 4 + Math.sin(a) * R2 * .5); x.lineTo(cx + Math.cos(a) * R1 * r, cy + 4 + Math.sin(a) * R2 * r); x.stroke(); } x.globalAlpha = .9; x.fillStyle = C[2]; x.beginPath(); x.ellipse(cx, cy + R2 * .82, R1 * .72, R2 * .36, 0, 0, 7); x.fill(); x.fillStyle = C[0]; x.globalAlpha = .85; x.beginPath(); x.ellipse(cx, cy + R2 * .96, R1 * .5, R2 * .24, 0, 0, 7); x.fill(); x.restore();
        el(0, -2, R1 * .5, R2 * .5); x.fillStyle = C[5]; x.fill(); el(0, 0, R1 * .5, R2 * .5); x.lineWidth = 3; x.strokeStyle = C[3]; x.stroke();
        const lx = s * -1; x.fillStyle = '#fff'; el(lx * R1 * .36, -R2 * .36, R1 * .33, R2 * .25, lx * -.35); x.fill(); el(lx * -R1 * .4, R2 * .34, R1 * .16, R2 * .12); x.fill(); el(lx * R1 * .5, R2 * .1, R1 * .08, R2 * .06); x.fill(); }
      // Sombra del párpado y pestaña gruesa por dentro
      x.lineJoin = 'miter'; tapa(o); x.lineWidth = 52; x.strokeStyle = 'rgba(8,40,130,.3)'; x.stroke(); tapa(o); x.lineWidth = 24; x.strokeStyle = C[5]; x.stroke(); x.restore();
      // Ceja de luz: refuerza la mirada
      const [a, b] = [o[1], o[2]]; luz(() => { x.fillStyle = C[2]; x.beginPath(); x.moveTo(a[0] - 14, a[1] - 24); x.lineTo(b[0] + 26, b[1] - 40); x.lineTo(b[0] + 12, b[1] - 22); x.lineTo(a[0] + 2, a[1] - 13); x.fill(); }, C[6], 26); };
    for (const s of [-1, 1]) { x.save(); x.translate(AN / 2 + s * 226, 268); x.scale(s * 1.02, 1.02); // de aquí en más, +x es hacia afuera
      const base = [[-132, L(-20, 14, f)], [-108, L(-88, -30, f)], [146, L(-128, -98, f)], [140, L(70, 34, f)], [74, L(136, 88, f)], [-92, L(126, 84, f)]];
      if (n === 'normal') ojo(s, base); else if (n === 'cierra') trazo([[-124, 34], [10, 62], [138, -8]], 26);
      else if (n === 'furia') ojo(s, [[-138, 34], [-116, 2], [152, -118], [140, 22], [70, 74], [-84, 80]], { chico: .9 });
      else if (n === 'feliz' || n === 'amor' || n === 'come') trazo([[-120, 48], [4, -108], [132, 30]], 34);
      else if (n === 'susto') ojo(s, [[-118, -20], [-92, -118], [104, -130], [132, 20], [90, 140], [-86, 140]], { chico: .5 });
      else if (n === 'dolor') { trazo([[118, -84], [20, -34], [-86, 4]], 28); trazo([[-86, 4], [20, 30], [118, 74]], 28); }
      else if (n === 'triste') { ojo(s, [[-122, -30], [-100, -92], [138, -30], [130, 60], [70, 118], [-90, 122]], { chico: .95 }); luz(() => { x.fillStyle = '#9feaff'; x.beginPath(); x.moveTo(92, 78); x.quadraticCurveTo(122, 124, 92, 136); x.quadraticCurveTo(62, 124, 92, 78); x.fill(); }, '#39b8ff', 20); }
      else if (n === 'meh') ojo(s, [[-130, 20], [-112, -8], [144, -18], [136, 50], [74, 92], [-90, 92]], { chico: .9 });
      else if (n === 'oro') { luz(() => { x.fillStyle = C[2]; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * P / 4 - P / 2, r = i % 2 ? 34 : 124; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } x.fill(); }, C[6], 50); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * P / 4 - P / 2, r = i % 2 ? 18 : 74; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } x.fill(); }
      else if (n === 'duerme') trazo([[-116, 22], [6, 74], [124, 14]], 22);
      if (n === 'amor' || n === 'feliz') { x.strokeStyle = 'rgba(255,92,120,.85)'; x.lineWidth = 9; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(44 + i * 30, 112); x.lineTo(28 + i * 30, 142); x.stroke(); } } x.restore(); }
    tx.needsUpdate = true; return tx;
  }
  // Las líneas de luz laten; al atacar se encienden del todo
  let ca, cb; const late = (p, e = 0) => { if (!T) return; ca ||= new T.Color('#1673d8'); cb ||= new T.Color('#b8fbff'); pulso().color.copy(ca).lerp(cb, lim(.25 + p * .6 + e * .8, 0, 1)); };
  return { usar(t, h) { T = t; H = h; }, molde, base, mascara, casco, vidrio, cara, late, gema };
})();
