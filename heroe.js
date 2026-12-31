// Ren, héroe original: guarda energía en su núcleo de luz. Cuerpo de una sola pieza con esqueleto, dibujado como anime.
const Heroe = (() => {
  let T; const M = Modelos, U = Suave, P = Math.PI, L = (a, b, g) => a + (b - a) * g, { placa, G, vivo, fusionar, luz } = M, { elip, hueso, cajon, junta, red, plana, borde } = U;
  const PIEL = '#d18d5c', SP = '#c4706a', PELO = '#2b2850', ORO = '#ffc23a', RJ = '#d8263f', BL = '#fbf8f2', NV = '#27377f', TH = .95;
  const piel = () => plana(PIEL, { s: '#c97a76', corte: -.02 }), oro = () => plana(ORO, { s: '#d98a4a', metal: 1 }), pelo = c => plana(c || PELO, { s: c ? '#d98a4a' : '#7a74b8', pelo: 1, corte: .02 });
  /* ---------- Formas curvas sueltas (también las usa el villano) ---------- */
  function curvo(K, c, o = {}) {
    const N = o.n || 28, S = o.s || 6, ys = [], cat = (a, b, d, e, t) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
    for (let i = 0; i < K.length - 1; i++) for (let s = 0; s < S; s++) { const q = [K[Math.max(0, i - 1)], K[i], K[i + 1], K[Math.min(K.length - 1, i + 2)]], t = s / S; ys.push([0, 1, 2, 3, 4, 5].map(j => { const v = cat(...q.map(k => k[j] || 0), t); return j && j < 4 ? Math.max(.0005, v) : v; })); } ys.push([0, 1, 2, 3, 4, 5].map(j => K.at(-1)[j] || 0));
    const pos = [], idx = []; for (const [y, w, a, b, x, z] of ys) for (let i = 0; i < N; i++) { const u = i / N * P * 2, s = Math.sin(u), k = Math.cos(u); pos.push(x + s * w, y, z + k * (k > 0 ? a : b)); }
    const R = ys.length, sube = ys.at(-1)[0] > ys[0][0]; for (let r = 0; r < R - 1; r++) for (let i = 0; i < N; i++) { const a = r * N + i, b = r * N + (i + 1) % N, d = a + N, e = b + N; sube ? idx.push(a, b, e, a, e, d) : idx.push(a, e, b, a, d, e); }
    if (!o.abierto) for (const [r, y] of [[0, ys[0]], [R - 1, ys.at(-1)]]) { const n = pos.length / 3; pos.push(y[4], y[0], y[5]); for (let i = 0; i < N; i++) { const a = r * N + i, b = r * N + (i + 1) % N; (r === 0) === sube ? idx.push(n, b, a) : idx.push(n, a, b); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return M.malla(g, typeof c === 'string' ? plana(c) : c, 0, 0, 0, false);
  }
  // Mechón: hoja curva que engorda y termina en punta, sin aristas
  function mecha(a, b, c, w, col, pl = .5, n = 14) {
    const v = p => new T.Vector3(...p), cu = new T.QuadraticBezierCurve3(v(a), v(b), v(c)), pos = [], idx = [], q = 12, ce = new T.Vector3(0, .5, -.05);
    for (let i = 0; i <= n; i++) { const t = i / n, p = cu.getPoint(t), d = cu.getTangent(t), u0 = p.clone().sub(ce).normalize(), s = d.clone().cross(u0).normalize(), u = s.clone().cross(d).normalize(), r = w * (t < .3 ? .7 + .3 * Math.sin(t / .3 * P / 2) : Math.pow(1 - (t - .3) / .7, .92)) + .0008; for (let k = 0; k < q; k++) { const e = k / q * P * 2; pos.push(...p.clone().addScaledVector(s, Math.cos(e) * r).addScaledVector(u, Math.sin(e) * r * pl).toArray()); } }
    for (let i = 0; i < n; i++) for (let k = 0; k < q; k++) { const x = i * q + k, y = i * q + (k + 1) % q; idx.push(x, y + q, y, x, x + q, y + q); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return M.malla(g, typeof col === 'string' ? plana(col) : col, 0, 0, 0, false);
  }
  const cable = (pts, r, c, n = 32) => M.malla(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, 12), typeof c === 'string' ? plana(c) : c, 0, 0, 0, false);
  const aro = (r, t, c, x, y, z, ex = 1, ez = 1) => { const m = M.malla(new T.TorusGeometry(r, t, 12, 36), typeof c === 'string' ? plana(c) : c, x, y, z, false); m.rotation.x = P / 2; m.scale.set(ex, ez, 1); return m; };
  const huevo = (r, c, x, y, z, a = 1, b = 1, d = 1) => { const m = M.malla(new T.SphereGeometry(r, 28, 20), typeof c === 'string' ? plana(c) : c, x, y, z, false); m.scale.set(a, b, d); return m; };
  const chispa = (r, c, prof) => placa(M.chispa(r / 3.5), prof, c, 0, 0, 0, { k: .006 });

  /* ---------- Cabeza ---------- */
  const craneo = () => { const f = junta([[elip(0, .6, -.045, .385, .4, .42), .01], [elip(0, .41, .05, .325, .32, .3), .12], [elip(0, .1, .185, .1, .085, .115), .22], [elip(0, .305, .345, .02, .035, .045), .045]]), g = junta([[f, .01], [elip(.2, .265, .1, .1, .12, .14), .1], [elip(-.2, .265, .1, .1, .12, .14), .1]]); return g; };
  let fCab; const cab = () => fCab ||= craneo();
  let lz, tx; const CW = 1024, CH = 900, AN = .82, Y0 = .04, AL = .72;
  function pinta(n = 'serio', mx = 0, my = 0) {
    if (!lz) { lz = document.createElement('canvas'); lz.width = CW; lz.height = CH; tx = new T.CanvasTexture(lz); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; } const x = lz.getContext('2d'); x.clearRect(0, 0, CW, CH); x.lineCap = x.lineJoin = 'round';
    const fu = n === 'furia' || n === 'grito', fe = n === 'feliz' || n === 'come', ce = n === 'cierra' || n === 'dolor', tr = n === 'triste', su = n === 'susto', po = n === 'grito' || n === 'oro', boG = n === 'grito' || n === 'come', boF = n === 'feliz' || n === 'oro', C = CW / 2, OY = 452, INK = '#1d1430';
    for (const s of [-1, 1]) { x.save(); x.translate(C + s * 205, OY); x.scale(s * 1.18, 1.18);
      // Rubor
      const ru = x.createRadialGradient(20, 118, 4, 20, 118, 74); ru.addColorStop(0, 'rgba(236,92,82,.42)'); ru.addColorStop(1, 'rgba(236,92,82,0)'); x.fillStyle = ru; x.save(); x.translate(20, 118); x.scale(1, .5); x.translate(-20, -118); x.fillRect(-70, 30, 180, 180); x.restore();
      const ojo = () => { x.beginPath(); x.moveTo(-88, fu ? 4 : -16); x.bezierCurveTo(-60, fu ? -34 : -74, 0, fu ? -62 : -96, 48, fu ? -66 : -88); x.bezierCurveTo(88, -74, 104, -40, 100, -6); x.bezierCurveTo(94, 44, 62, 78, 14, 80); x.bezierCurveTo(-40, 80, -74, 44, -88, fu ? 4 : -16); x.closePath(); };
      if (fe) { x.strokeStyle = INK; x.lineWidth = 20; x.beginPath(); x.moveTo(-82, 34); x.bezierCurveTo(-40, -52, 56, -60, 98, 18); x.stroke(); x.lineWidth = 11; x.beginPath(); x.moveTo(92, 8); x.lineTo(118, -8); x.stroke(); }
      else if (ce) { x.strokeStyle = INK; x.lineWidth = 18; x.beginPath(); if (n === 'dolor') { x.moveTo(-66, -44); x.lineTo(56, 6); x.lineTo(-58, 48); } else { x.moveTo(-84, -4); x.bezierCurveTo(-40, 50, 56, 54, 100, -8); } x.stroke(); if (n !== 'dolor') { x.lineWidth = 10; x.beginPath(); x.moveTo(94, 0); x.lineTo(124, 10); x.moveTo(74, 22); x.lineTo(96, 40); x.stroke(); } }
      else { ojo(); x.fillStyle = '#fff'; x.fill(); x.save(); ojo(); x.clip(); const ix = 10 + mx * s * 22, iy = -2 + my * 22, ie = su ? .62 : 1, g = x.createLinearGradient(0, iy - 74, 0, iy + 76);
        g.addColorStop(0, po ? '#ff8a00' : '#4a1a08'); g.addColorStop(.42, po ? '#ffc21f' : '#b75a0c'); g.addColorStop(.75, po ? '#ffe96a' : '#f5a21c'); g.addColorStop(1, po ? '#fffbd8' : '#ffe07a'); x.fillStyle = g; x.beginPath(); x.ellipse(ix, iy, 58 * ie, 74 * ie, 0, 0, 7); x.fill(); x.strokeStyle = po ? '#a84a00' : '#2b0f0c'; x.lineWidth = 8; x.stroke();
        x.save(); x.beginPath(); x.ellipse(ix, iy, 54 * ie, 70 * ie, 0, 0, 7); x.clip(); x.strokeStyle = po ? 'rgba(255,255,255,.7)' : 'rgba(255,214,110,.5)'; x.lineWidth = 5; for (let i = 0; i < 9; i++) { const a = .35 + i * .3; x.beginPath(); x.moveTo(ix + Math.cos(a) * 32, iy + Math.sin(a) * 40); x.lineTo(ix + Math.cos(a) * 50, iy + Math.sin(a) * 64); x.stroke(); } x.restore();
        x.fillStyle = po ? '#fff' : '#1a0a10'; x.beginPath(); if (po) for (let i = 0; i < 16; i++) { const a = i * P / 8, r = i % 2 ? 15 : 36; x.lineTo(ix + Math.sin(a) * r, iy + Math.cos(a) * r); } else x.ellipse(ix, iy - 2, 23 * ie, 33 * ie, 0, 0, 7); x.fill();
        x.fillStyle = 'rgba(58,34,92,.42)'; x.beginPath(); x.moveTo(-110, -110); x.lineTo(130, -110); x.lineTo(130, -38); x.quadraticCurveTo(20, fu ? -26 : -52, -110, fu ? 24 : 4); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ix - 22 * s, iy - 32, 19, 24, -.2 * s, 0, 7); x.fill(); x.beginPath(); x.ellipse(ix + 24 * s, iy + 34, 9, 11, 0, 0, 7); x.fill(); x.restore();
        // Pestaña superior gruesa que se afina, con remate
        x.fillStyle = INK; x.beginPath(); x.moveTo(-100, fu ? 14 : -4); x.bezierCurveTo(-68, fu ? -46 : -88, -4, fu ? -80 : -116, 54, fu ? -84 : -108); x.bezierCurveTo(100, -94, 120, -62, 136, -44); x.lineTo(114, -40); x.lineTo(126, -16); x.lineTo(106, -20); x.bezierCurveTo(98, -52, 82, -66, 46, -68); x.bezierCurveTo(0, -68, -58, fu ? -26 : -56, -100, fu ? 14 : -4); x.fill();
        x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.moveTo(-26, 84); x.quadraticCurveTo(42, 90, 84, 46); x.stroke(); x.strokeStyle = 'rgba(140,58,52,.75)'; x.lineWidth = 5; x.beginPath(); x.moveTo(-54, fu ? -72 : -112); x.quadraticCurveTo(20, fu ? -108 : -144, 98, fu ? -106 : -120); x.stroke(); }
      x.fillStyle = '#241c40'; x.beginPath(); const c = tr || su || n === 'dolor' ? [[-88, su ? -176 : -158], [10, su ? -206 : -178], [122, su ? -164 : -120], [108, su ? -146 : -102], [14, su ? -180 : -150], [-78, su ? -152 : -132]] : fu ? [[-92, -66], [0, -128], [122, -166], [104, -134], [10, -100], [-80, -38]] : fe ? [[-84, -132], [20, -190], [124, -150], [106, -142], [20, -162], [-76, -110]] : [[-88, -128], [20, -174], [126, -158], [106, -138], [18, -146], [-78, -102]]; x.moveTo(...c[0]); x.quadraticCurveTo(...c[1], ...c[2]); x.lineTo(...c[3]); x.quadraticCurveTo(...c[4], ...c[5]); x.fill();
      if (s < 0) { x.globalCompositeOperation = 'destination-out'; x.lineWidth = 9; x.beginPath(); x.moveTo(70, -182); x.lineTo(52, -116); x.stroke(); x.globalCompositeOperation = 'source-over'; }
      // Marca dorada: un rayo de sol bajo el ojo
      x.fillStyle = po ? '#fff3b0' : '#ffb81f'; x.beginPath(); x.moveTo(62, 104); x.lineTo(86, 100); x.lineTo(76, 150); x.closePath(); x.fill(); x.restore(); }
    x.fillStyle = 'rgba(176,82,72,.85)'; x.beginPath(); x.moveTo(C + 2, 566); x.lineTo(C + 20, 584); x.lineTo(C - 8, 586); x.closePath(); x.fill();
    const m = C, y = 694; x.strokeStyle = '#5a1f2c'; x.fillStyle = '#7a1c30'; x.lineWidth = 9; x.beginPath();
    if (boG) { x.moveTo(m - 82, y - 44); x.bezierCurveTo(m - 30, y - 64, m + 30, y - 64, m + 82, y - 44); x.bezierCurveTo(m + 80, y + 40, m + 40, y + 78, m, y + 78); x.bezierCurveTo(m - 40, y + 78, m - 80, y + 40, m - 82, y - 44); x.fill(); x.save(); x.clip(); x.fillStyle = '#fff'; x.fillRect(m - 90, y - 70, 180, 42); x.fillStyle = '#ef7b83'; x.beginPath(); x.ellipse(m, y + 74, 54, 36, 0, 0, 7); x.fill(); x.restore(); x.stroke(); }
    else if (n === 'furia' || n === 'dolor') { x.moveTo(m - 62, y - 8); x.bezierCurveTo(m - 20, y - 24, m + 24, y - 26, m + 64, y - 18); x.bezierCurveTo(m + 58, y + 18, m + 24, y + 26, m, y + 25); x.bezierCurveTo(m - 30, y + 25, m - 58, y + 14, m - 62, y - 8); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.lineWidth = 5; x.beginPath(); x.moveTo(m - 58, y + 4); x.lineTo(m + 60, y - 1); x.stroke(); }
    else if (boF) { x.moveTo(m - 76, y - 26); x.bezierCurveTo(m - 30, y - 12, m + 30, y - 12, m + 76, y - 26); x.bezierCurveTo(m + 66, y + 34, m + 30, y + 54, m, y + 54); x.bezierCurveTo(m - 30, y + 54, m - 66, y + 34, m - 76, y - 26); x.fill(); x.save(); x.clip(); x.fillStyle = '#fff'; x.fillRect(m - 80, y - 34, 160, 34); x.fillStyle = '#ef7b83'; x.beginPath(); x.ellipse(m, y + 56, 40, 24, 0, 0, 7); x.fill(); x.restore(); x.stroke(); }
    else if (tr) { x.moveTo(m - 42, y + 16); x.quadraticCurveTo(m, y - 16, m + 44, y + 14); x.stroke(); }
    else if (su) { x.ellipse(m, y + 8, 26, 34, 0, 0, 7); x.fill(); x.stroke(); }
    else { x.moveTo(m - 44, y + 2); x.quadraticCurveTo(m + 6, y + 10, m + 54, y - 12); x.stroke(); x.strokeStyle = 'rgba(176,82,72,.7)'; x.lineWidth = 6; x.beginPath(); x.moveTo(m - 14, y + 36); x.lineTo(m + 18, y + 35); x.stroke(); }
    tx.needsUpdate = true; return tx;
  }
  // La cara se apoya sobre la curva exacta de la cabeza
  function rostro() {
    const f = cab(), nx = 36, ny = 32, pos = [], uv = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, x = (u - .5) * AN * .92, y = Y0 + v * AL; let z = .62; for (let k = 0; k < 40; k++) { const d = f(x, y, z); if (d < .0008) break; z -= d * .8; if (z < -.1) break; } pos.push(x, y, z + .006); uv.push(.5 + x / AN, v); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, q = [a, a + 1, a + nx + 2, a + nx + 1]; if (q.some(k => pos[k * 3 + 2] < .0)) continue; idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: pinta(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false })); m.name = 'rostro'; m.renderOrder = 2; return m;
  }
  const fija = g => { g.userData.fija = true; return g; };
  let gCab; function cabeza(r) {
    const g = G(), f = cab(); gCab ||= fija(red(f, [-.5, -.06, -.56], [.5, 1.08, .52], .024, (x, y, z, n) => { const k = z > 0 ? .7 : .2, a = [x * .9, (y - .5) * .55, z + .35], l = Math.hypot(...a), v = n.map((q, i) => q * (1 - k) + a[i] / l * k), h = Math.hypot(...v); return v.map(q => q / h); })); // luz suave en la cara
    g.add(borde(new T.Mesh(gCab, plana(PIEL, { s: '#c97a76', corte: -.42 })), 1, '#5c2030')); const ro = rostro(); g.add(ro); r.rostro = ro;
    const or = G(); for (const s of [-1, 1]) { or.add(huevo(.082, piel(), .372 * s, .4, -.03, .4, 1.1, .75), huevo(.05, plana('#c4706a'), .392 * s, .4, -.012, .3, 1.1, .6)); } g.add(fusionar(or));
    // Pelo: casquete liso, flequillo al costado, melena hacia atrás y una trenza fina con cuentas
    const pe = G(), h = (a, b, c, w, col, pl) => pe.add(mecha(a, b, c, w, col || pelo(), pl)), D = pelo(ORO);
    pe.add(M.malla(red(junta([[elip(0, .66, -.075, .425, .41, .445), .01], [elip(0, .4, -.2, .37, .3, .3), .12]]), [-.6, -.1, -.68], [.6, 1.2, .5], .04), pelo(), 0, 0, 0, false));
    // Flequillo: se abre a la izquierda y barre hacia la derecha
    h([-.1, 1.02, .16], [-.38, .98, .46], [-.4, .46, .3], .15); h([-.1, 1.03, .18], [-.3, 1.02, .54], [-.28, .57, .46], .13); h([-.06, 1.04, .2], [.06, 1.08, .62], [.06, .62, .5], .15); h([-.04, 1.04, .2], [.2, 1.08, .58], [.24, .56, .46], .15); h([.0, 1.04, .18], [.36, 1.04, .48], [.37, .46, .34], .16); h([-.08, 1.05, .22], [-.1, 1.12, .66], [-.1, .66, .52], .1, D); h([.1, 1.02, .1], [.46, .96, .3], [.42, .34, .16], .13);
    // Arriba: puntas barridas hacia atrás y a la derecha, como si corriera
    for (const [a, b, c, w] of [[[-.2, .94, .16], [-.34, 1.3, .22], [-.2, 1.5, -.02], .17], [[-.06, .98, .18], [-.04, 1.42, .3], [.16, 1.66, .02], .2], [[.1, .97, .16], [.24, 1.38, .26], [.5, 1.52, -.02], .19], [[.24, .9, .12], [.5, 1.2, .2], [.78, 1.26, -.02], .18], [[.33, .78, .06], [.62, .96, .12], [.86, .92, -.12], .155], [[-.31, .84, .08], [-.54, 1.1, .12], [-.5, 1.34, -.12], .16], [[-.36, .7, .02], [-.6, .86, .04], [-.7, 1.02, -.2], .14], [[-.1, .96, -.08], [-.1, 1.42, -.16], [.08, 1.62, -.44], .21], [[.14, .95, -.08], [.32, 1.34, -.18], [.56, 1.42, -.46], .21], [[-.26, .84, -.12], [-.44, 1.16, -.26], [-.4, 1.26, -.58], .19], [[.3, .8, -.12], [.58, 1.02, -.26], [.8, .98, -.54], .19], [[0, .84, -.32], [.06, 1.14, -.58], [.22, 1.18, -.9], .21], [[-.2, .7, -.32], [-.36, .84, -.6], [-.34, .8, -.92], .18], [[.22, .68, -.32], [.42, .78, -.6], [.52, .66, -.9], .18], [[0, .56, -.38], [.02, .62, -.7], [.1, .44, -.92], .18], [[-.2, .44, -.3], [-.32, .44, -.54], [-.32, .18, -.68], .14], [[.2, .44, -.3], [.32, .42, -.54], [.38, .16, -.66], .14], [[0, .34, -.32], [0, .3, -.5], [.02, .04, -.58], .13]]) h(a, b, c, w);
    for (const s of [-1, 1]) h([.38 * s, .74, .06], [.47 * s, .5, .13], [.37 * s, .16, .17], .085, 0, .6); h([.17, .99, .2], [.4, 1.34, .36], [.7, 1.42, .1], .1, D);
    g.add(fusionar(pe)); return g;
  }

  /* ---------- Traje dibujado sobre el cuerpo ---------- */
  const CABT = `uniform vec4 uM,uN;uniform vec3 uR;float FW;float ln(float d,float a){float w=FW;return 1.-smoothstep(a-w,a+w,abs(d));}float pl(vec2 u,vec2 a,vec2 b,float w){vec2 d=b-a;float t=clamp(dot(u-a,d)/dot(d,d),0.,1.),k=w*(1.-t)*smoothstep(-.05,.18,t);return 1.-smoothstep(k-FW*.5,k+FW,length(u-a-d*t));}float en(float d){float w=FW;return smoothstep(-w,w,d);}\n`;
  // uM: cadera, largo de torso, hombro x, etapa. uN: brazo, antebrazo, rodilla y, ancho de pierna
  const TRAJE = `
    vec3 p=vR;FW=clamp(length(fwidth(vR))*.55,.0004,.02);float ax=abs(p.x),H=uM.x,TT=uM.y,W=uM.z,E=uM.w,SY=H+TT*.83;vec2 q=vec2(ax-W,p.y-SY);float s=dot(q,vec2(${Math.sin(TH).toFixed(4)},${(-Math.cos(TH)).toFixed(4)})),pe=dot(q,vec2(${Math.cos(TH).toFixed(4)},${Math.sin(TH).toFixed(4)}));
    float br=step(-.14*W/.322,pe)*step(.02,s)*step(W*.86,ax),y=(p.y-H)/TT;vec3 nav=vec3(.022,.042,.215),bla=vec3(.96,.94,.9),roj=uR,gol=vec3(1.,.54,.045),ski=vec3(.638,.266,.107),osc=vec3(.045,.03,.07),tq=vec3(.01,.48,.42),c=nav;vec3 sNa=vec3(.5,.46,.85),sBl=vec3(.55,.56,.86),sRo=vec3(.55,.34,.6),sSk=vec3(.66,.24,.22),sGo=vec3(.72,.33,.12);som=sNa;float g=0.;
    float ho=0.;
    if(br<.5){
      if(p.y>(E>.5?H-.12:H+TT*.075)){
        float f=p.z>-.02?1.:0.;
        if(E>.5){
          // Canesú blanco sobre trapecios y hombros; el torso queda azul y deja ver los músculos
          float a=ax/uM.z,ab=y-(.985-.1*a-.2*a*a),b=en(ab);c=mix(c,bla,b);som=mix(som,sBl,b);float v=ln(ab,.0095);c=mix(c,gol,v);g=max(g,v);
        }else{
          // Camiseta sin mangas para entrenar
          c=bla;som=sBl;float fr=en(.028-abs(y-.13));c=mix(c,nav,fr);som=mix(som,sNa,fr);
          ho=max(ho,pl(vec2(ax,y),vec2(.15,.2),vec2(.03,.27),.011));ho=max(ho,pl(vec2(p.x,y),vec2(-.14,.32),vec2(-.02,.27),.009));
        }
        // Anatomía dibujada: pectorales, abdomen, serratos, oblicuos y la V de la cadera
        vec2 a2=vec2(ax,y);float e=uM.z/.322,mu=0.;
        if(f>.5){
          mu=max(mu,pl(a2,vec2(.0,.63),vec2(.0,.85),.0055));mu=max(mu,pl(a2,vec2(.1*e,.598),vec2(.004,.632),.0135));mu=max(mu,pl(a2,vec2(.1*e,.598),vec2(.235*e,.71),.0125));
          mu=max(mu,pl(a2,vec2(.0,.4),vec2(.0,.6),.0055));mu=max(mu,pl(a2,vec2(.0,.4),vec2(.0,.1),.0055));
          for(int i=0;i<3;i++){float yy=.452-float(i)*.107;mu=max(mu,pl(a2,vec2(.03*e,yy),vec2(.096*e,yy+.014),.0065));mu=max(mu,pl(a2,vec2(.05*e,yy),vec2(.004,yy),.0065));}
          mu=max(mu,pl(a2,vec2(.102*e,.4),vec2(.098*e,.575),.0075));mu=max(mu,pl(a2,vec2(.102*e,.4),vec2(.092*e,.17),.0075));
          for(int i=0;i<3;i++){float yy=.55-float(i)*.062;mu=max(mu,pl(a2,vec2((.185-float(i)*.008)*e,yy+.012),vec2((.122-float(i)*.003)*e,yy-.028),.0085));}
          mu=max(mu,pl(a2,vec2(.15*e,.17),vec2(.045*e,-.03),.011)*step(.5,E));
        }else{
          mu=max(mu,pl(a2,vec2(.0,.5),vec2(.0,.92),.007));mu=max(mu,pl(a2,vec2(.0,.5),vec2(.0,.14),.008));mu=max(mu,pl(a2,vec2(.09*e,.62),vec2(.2*e,.78),.01));mu=max(mu,pl(a2,vec2(.09*e,.62),vec2(.055*e,.8),.0075));mu=max(mu,pl(a2,vec2(.17*e,.52),vec2(.03*e,.22),.01));
        }
        c=mix(c,c*som*(E>.5?.6:.92),mu*(E>.5?1.:.85));
        
        float cu=E>.5?y-.985:max(y-(p.z>0.?.79:.88)-14.*ax*ax,min(ax-uM.z*mix(.95,.56,smoothstep(.6,.8,y)),y-.6)),sk=en(cu);vec3 ps=ski;
        if(E<.5){float n2=0.;n2=max(n2,pl(a2,vec2(.05,.955),vec2(uM.z*.85,.915),.008)*f);n2=max(n2,pl(a2,vec2(.05,.955),vec2(.008,.93),.008)*f);n2=max(n2,pl(a2,vec2(.03,1.),vec2(.07,1.1),.007)*f);n2=max(n2,pl(a2,vec2(uM.z*.92,.7),vec2(uM.z*.8,.84),.009));ps=mix(ps,ski*sSk*1.25,n2*.8);}
        c=mix(c,ps,sk);som=mix(som,sSk,sk);float k=ln(cu,E>.5?.013:.009);c=mix(c,E>.5?gol:nav,k);if(E>.5)g=max(g,k);ho*=1.-sk;
      }else{
        float kn=uN.z,lx=ax-uN.w,sx=p.x>0.?1.:-1.,az=p.z>0.?1.:0.;vec2 u=vec2(lx,p.y-kn);
        if(E>.5){
          float an=.082*mix(1.,.62,clamp((H-p.y)/(H-kn),0.,1.)),ra=en(lx-an)*step(kn+.06,p.y);c=mix(c,roj,ra);som=mix(som,sRo,ra);float v=ln(lx-an,.007)*step(kn+.06,p.y);c=mix(c,gol,v);g=max(g,v);
          if(p.z>.0){float r=length(vec2(lx*1.3,(p.y-kn)*.85)),a=1.-en(r-.07);c=mix(c,bla,a);som=mix(som,sBl,a);v=ln(r-.07,.007);c=mix(c,gol,v);g=max(g,v);}
          float bo=1.-en(p.y-(kn-.2));c=mix(c,bla,bo);som=mix(som,sBl,bo);
          
          float su=1.-en(p.y-.052);c=mix(c,osc,su);som=mix(som,sNa,su);float pu=en(p.z-.15)*(1.-su)*(1.-en(p.y-.1));c=mix(c,roj,pu);som=mix(som,sRo,pu);
          ho=max(ho,az*pl(u,vec2(.05,-.36),vec2(-.045,-.4),.011));ho=max(ho,az*pl(u,vec2(-.05,-.42),vec2(.04,-.47),.01));
        }else{
          // Buzo suelto con franja blanca y zapatillas
          c=vec3(.03,.05,.19);float ra=(1.-en(abs(p.z+.004)-.02))*step(.0,lx);c=mix(c,bla,ra);som=mix(som,sBl,ra);float pu=1.-en(p.y-.2);c=mix(c,osc,pu);float za=1.-en(p.y-.145-max(0.,-p.z)*.25);c=mix(c,bla,za);som=mix(som,sBl,za);
          float ti=za*en(p.z-.02)*(1.-en(abs(lx)-.03))*step(.5,fract(p.z*22.));c=mix(c,roj,ti);float ta=za*(1.-en(p.z+.045));c=mix(c,roj,ta);som=mix(som,sRo,ta);float su=1.-en(p.y-.05);c=mix(c,roj,su);som=mix(som,sRo,su);
          ho=max(ho,az*pl(u,vec2(.075,-.42),vec2(-.05,-.36),.016));ho=max(ho,az*pl(u,vec2(-.075,-.36),vec2(.04,-.29),.014));ho=max(ho,az*pl(u,vec2(-.07,.1),vec2(.05,.17),.014));
        }
        // Muslo dividido: recto, vastos, sartorio; atrás, glúteo e isquiotibiales
        float t=(p.y-kn)/(H-kn);vec2 v2=vec2(lx,t);if(E>.5){float mu=0.;
          mu=max(mu,az*pl(v2,vec2(-.028,.42),vec2(-.012,.1),.0095));mu=max(mu,az*pl(v2,vec2(-.028,.42),vec2(-.03,.72),.0075));mu=max(mu,az*pl(v2,vec2(-.07,.4),vec2(-.03,.42),.008));
          mu=max(mu,az*pl(v2,vec2(.036,.4),vec2(.022,.12),.0085));mu=max(mu,az*pl(v2,vec2(.036,.4),vec2(.04,.78),.007));mu=max(mu,az*pl(v2,vec2(.03,.86),vec2(-.085,.5),.0085));mu=max(mu,az*pl(v2,vec2(.03,.86),vec2(.085,.97),.008));
          mu=max(mu,(1.-az)*pl(v2,vec2(.0,.45),vec2(.004,.84),.0085));mu=max(mu,(1.-az)*pl(v2,vec2(.0,.45),vec2(-.004,.08),.0085));mu=max(mu,(1.-az)*pl(v2,vec2(-.01,.86),vec2(-.1,.88),.013));mu=max(mu,(1.-az)*pl(v2,vec2(-.01,.86),vec2(.09,.93),.013));
          c=mix(c,c*som*.62,mu*(1.-g));}
        ho=max(ho,(1.-az)*pl(u,vec2(-.06,.02),vec2(.05,.035),.01));ho=max(ho,(1.-az)*pl(u,vec2(.06,-.04),vec2(-.03,-.06),.009));if(E<.5){ho=max(ho,az*pl(u,vec2(.075,.1),vec2(-.03,.15),.011));vec2 w2=vec2(ax,p.y-H);ho=max(ho,az*pl(w2,vec2(.03,-.13),vec2(.17,-.05),.012));ho=max(ho,az*pl(w2,vec2(.05,-.19),vec2(.17,-.15),.011));}
      }
    }else{
      float U1=uN.x,F1=uN.y,mu=0.;vec2 u=vec2(p.z,s-U1),b2=vec2(p.z,s);float ex=step(-.01,pe);
      mu=max(mu,pl(b2,vec2(.05,.135),vec2(-.002,.2),.0095)*ex);mu=max(mu,pl(b2,vec2(-.05,.135),vec2(-.002,.2),.0095)*ex);mu=max(mu,pl(b2,vec2(.0,.25),vec2(-.004,.19),.007));mu=max(mu,pl(b2,vec2(.0,.25),vec2(.004,U1-.05),.0075));mu=max(mu,pl(b2,vec2(-.028,.27),vec2(-.024,U1-.09),.007)*ex);
      mu=max(mu,pl(u,vec2(.012,.04),vec2(.0,.2),.0065));mu=max(mu,pl(u,vec2(-.02,.05),vec2(-.012,.19),.006));
      if(E>.5){float hb=E>1.5?.02:.105,b=1.-en(s-hb);c=mix(c,bla,b);som=mix(som,sBl,b);float v=ln(s-hb,.011);c=mix(c,gol,v);g=max(g,v);float a=en(s-U1-F1*.42);c=mix(c,roj,a);som=mix(som,sRo,a);
        c=mix(c,c*som*.64,mu*(1.-a)*(1.-g));ho=max(ho,pl(u,vec2(.05,-.01),vec2(-.02,-.03),.008));ho*=1.-a;}
      else{float a;c=ski;som=sSk;c=mix(c,ski*sSk*1.2,mu*.8);
        float gu=s-U1-F1*.5;a=en(gu);c=mix(c,bla,a);som=mix(som,sBl,a);float v=step(abs(fract(gu*15.+p.z*2.)-.5),.07)*a;c=mix(c,c*.62,v);v=ln(gu,.01);c=mix(c,roj,v);}
    }
    c=mix(c,c*som*.82,ho*(1.-g));
    diffuseColor.rgb=c;oro=g;if(g>.5)som=sGo;`;

  /* ---------- Cuerpo ---------- */
  const cuerpos = {};
  // Anatomía real en versión delgada y atlética. g: 0 empieza, .5 entrena, 1 héroe
  function medidas(g) { const d = { g, m: L(.74, .86, g), c: L(.71, .83, g), pie: .1, th: L(.95, 1.12, g), w: L(.243, .322, g), ua: L(.455, .525, g), fa: L(.415, .475, g), pw: L(.108, .14, g), cz: L(.565, .57, g) }; d.cad = d.m + d.c + d.pie; d.alto = d.cad + d.th + d.cz; return d; }
  function volumen(d) {
    const { g, th, cad: H, w, m } = d, Y = k => H + th * k, sy = Y(.83), sn = Math.sin(TH), cs = Math.cos(TH), br = (s, z = 0, o = 0) => [w + sn * s + cs * o, sy - cs * s + sn * o, z], q = L(.88, 1.2, g), k = H - m, t = d.pie, l = (a, b) => L(a, b, g), hol = g < .2 ? 1 : 0, x = d.pw, e = l(.8, 1);
    const mus = (s0, z0, o0, ro, rs, rz) => { const f = elip(0, 0, 0, ro, rs, rz); return (X, Yy, Z) => { const a = X - w, b = Yy - sy; return f(a * cs + b * sn - o0, a * sn - b * cs - s0, Z - z0); }; }; // músculo alineado con el brazo
    return { // hueso: [volumen, suavizado]
      cuerpo: [[elip(0, Y(.05), 0, l(.148, .178), .125, l(.11, .13)), .09], [elip(x * .72, Y(-.03), -.062, l(.084, .104), .115, l(.082, .1)), .06], [elip(0, Y(.27), -.005, l(.128, .16), .27, l(.092, .112)), .09], // cadera, glúteo, cintura
        [elip(l(.095, .125), Y(.2), .0, .052 * e, .13, .085 * e), .05], [elip(0, Y(.13), .055 * e, .088 * e, .17, .055 * e), .05], // oblicuo y bajo vientre
        ...[.505, .4, .29].map((y, i) => [cajon(.05 * e, Y(y), [.112, .103, .096][i] * e, .042 * e, .047, .032 * e, .027 * e), .026])], // abdomen en bloques
      pecho: [[elip(0, Y(.63), -.02, l(.166, .228), th * .27, l(.108, .14)), .1], [hueso([l(.08, .1), Y(.34), -.03], [l(.166, .23), Y(.7), -.04], l(.042, .054), l(.068, .09), 1, .9), .07],
        [hueso([l(.08, .11), Y(.75), l(.045, .064)], [w * 1.0, Y(.79), l(.012, .016)], l(.066, .088), l(.052, .07), 1, .8), .045], [hueso([l(.08, .11), Y(.68), -.055], [w * 1.0, Y(.775), -.03], l(.062, .082), l(.05, .066), 1, .85), .05],
        [cajon(l(.08, .108), Y(.725), l(.058, .082), l(.073, .1), l(.092, .118), l(.036, .046), l(.034, .044)), .05], [hueso([0, Y(.98), -.035], [w * .84, Y(.875), -.025], l(.058, .076), l(.046, .06)), .07], [hueso([0, Y(.86), -.015], [0, Y(1.08), .02], l(.074, .096), l(.064, .08)), .05]],
      brazo: [[mus(.05, -.002, .012, l(.068, .092), l(.125, .16), l(.072, .1)), .045], [hueso(br(.03), br(d.ua), .055 * q, .043 * q), .04], [mus(d.ua * .58, .02 * q, .002, .05 * q, .15 * q, .047 * q), .035], [mus(d.ua * .52, -.024 * q, .002, .053 * q, .17 * q, .046 * q), .035]],
      codo: [[hueso(br(d.ua), br(d.ua + d.fa), .043 * q, .031 * q), .035], [mus(d.ua + d.fa * .27, .014 * q, .008, .048 * q, .15 * q, .044 * q), .04], [mus(d.ua + d.fa * .3, -.014 * q, -.004, .046 * q, .15 * q, .042 * q), .04]],
      mano: [[hueso(br(d.ua + d.fa - .02), br(d.ua + d.fa + .05), .032 * q, .034 * q), .03]],
      pierna: [[hueso([x, H - .02, 0], [x + .01, k, .003], l(.094, .116), l(.058, .068) + hol * .026), .04], [elip(x + .006, H - m * .45, .042, l(.066, .084), m * .35, l(.066, .084)), .035], [elip(x + .038, H - m * .43, .008, l(.056, .074), m * .32, l(.068, .086)), .032], // recto y vasto externo
        [elip(x - .03, k + m * .17, .03, l(.04, .05), m * .13, l(.044, .054)), .03], [elip(x - .034, H - m * .22, -.008, l(.062, .078), m * .22, l(.07, .088)), .045], [elip(x + .004, H - m * .48, -.046, l(.064, .084), m * .32, l(.054, .068)), .045]],
      rodilla: [[hueso([x + .01, k, .003], [x + .012, t + .07, -.012], l(.052, .06) + hol * .032, l(.038, .044) + hol * .038), .04], [elip(x + .01, k + .005, .034, l(.042, .05), .058, l(.042, .05)), .025], [elip(x + .034, k - d.c * .3, -.036, l(.042, .052), d.c * .22, l(.052, .068)), .035], [elip(x - .014, k - d.c * .34, -.04, l(.042, .052), d.c * .22, l(.052, .068)), .035], ...(hol ? [[elip(x + .012, t + .17, -.008, .09, .075, .09), .05]] : [])],
      tobillo: [[elip(x + .014, .1, -.012, l(.058, .072), .105, l(.074, .086)), .05], [hueso([x + .012, .07, -.035], [x + .034, .058, l(.16, .2)], l(.066, .08), l(.058, .07), 1.15), .05], [cajon(x + .024, .026, l(.066, .085), l(.082, .098), .03, l(.19, .23), .028), .012]],
    };
  }
  function geometria(d) {
    return cuerpos[d.g] ||= (() => { const Pz = volumen(d), l = Object.values(Pz).flat(), F = junta(l), f = (x, y, z) => F(Math.abs(x), y, z), X = d.w + Math.sin(TH) * (d.ua + d.fa) + .14, g = red(f, [-X, -.05, -.32], [X, d.cad + d.th * 1.12, .34], .0215), p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), I = { cuerpo: 0, pecho: 1, brazo: 2, codo: 3, mano: 4, pierna: 5, rodilla: 6, tobillo: 7 }, ks = Object.keys(Pz), par = {}; for (const k of ks) par[k] = junta(Pz[k]);
      for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(x), v = ks.map(k => [I[k], par[k](ax, y, z)]).sort((a, b) => a[1] - b[1]).slice(0, 4), m = v[0][1]; let s = 0; const w = v.map(q => { const e = Math.exp(-(q[1] - m) * 32); s += e; return e; }); v.forEach((q, j) => { si[i * 4 + j] = q[0] > 1 && x < 0 ? q[0] + 6 : q[0]; sw[i * 4 + j] = w[j] / s; }); }
      g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); g.userData.fija = true; return g; })();
  }
  let gPuno; const puno = () => gPuno ||= fija(red(junta([[cajon(0, -.075, -.005, .062, .066, .038, .032), .01], ...[0, 1, 2, 3].map(i => [hueso([(i - 1.5) * .031, -.128, .018], [(i - 1.5) * .031, -.132, .052], .0195, .019), .012]), ...[0, 1, 2, 3].map(i => [hueso([(i - 1.5) * .031, -.128, .056], [(i - 1.5) * .03, -.082, .058], .0185, .017), .012]), [hueso([-.058, -.05, .012], [-.052, -.094, .062], .022, .019), .02], [hueso([-.052, -.094, .062], [-.008, -.104, .08], .019, .016), .015], [hueso([0, .03, 0], [0, -.04, 0], .037, .042), .04]]), [-.12, -.18, -.08], [.12, .06, .13], .0105));
  function armar({ g = 0, kusi = false, t = null } = {}) {
    const r = G(), J = {}, d = medidas(g), et = g > .8 ? 2 : g > .2 ? 1 : 0, nodo = (n, pa, x, y, z) => { const q = new T.Bone(); q.position.set(x, y, z); pa.add(q); J[n] = q; return q; };
    const cu = nodo('cuerpo', r, 0, d.cad, 0), yp = d.th * .42, pc = nodo('pecho', cu, 0, yp, 0), ca = nodo('cabeza', pc, 0, d.th * 1.03 - yp, .025); ca.scale.setScalar(d.cz);
    for (const [n, s] of [['Der', -1], ['Izq', 1]]) { const b = nodo('brazo' + n, pc, d.w * s, d.th * .83 - yp, 0), c = nodo('codo' + n, b, 0, -d.ua, 0); nodo('mano' + n, c, 0, -d.fa, 0); const p = nodo('pierna' + n, r, d.pw * s, d.cad, 0), q = nodo('rodilla' + n, p, 0, -d.m, 0); nodo('tobillo' + n, q, 0, -d.c, 0); b.rotation.z = TH * s; }
    const hu = ['cuerpo', 'pecho', ...['Izq', 'Der'].flatMap(l => ['brazo', 'codo', 'mano', 'pierna', 'rodilla', 'tobillo'].map(k => k + l))].map(k => J[k]); r.updateMatrixWorld(true);
    const V4 = (...a) => ({ value: new T.Vector4(...a) }), piel1 = new T.SkinnedMesh(geometria(d), plana('#ffffff', { id: 'traje' + g + (t ? t.p : ''), traje: TRAJE, cab: CABT, corte: .06, uni: { uR: { value: new T.Color(t ? t.p : '#d8263f') }, uM: V4(d.cad, d.th, d.w, et), uN: V4(d.ua, d.fa, d.cad - d.m, d.pw) } })); piel1.castShadow = true; piel1.frustumCulled = false; r.add(piel1); piel1.bind(new T.Skeleton(hu)); borde(piel1, 1.1);
    ca.add(cabeza(r)); for (const [n, s] of [['Der', 1], ['Izq', -1]]) { const m = borde(new T.Mesh(puno(), et ? plana(t ? t.p : RJ, { s: '#8c57a0' }) : piel()), 1); m.scale.set(s, 1, 1).multiplyScalar(L(1.1, 1.42, g)); if (s < 0) m.traverse(o => { if (o.isMesh) { o.geometry = espejo(); } }), m.scale.x *= -1; m.castShadow = true; J['mano' + n].add(m); }
    // Emblema, cinturón liso y capa corta
    const so = fusionar(G(M.malla(new T.TorusGeometry(L(.066, .088, g), L(.011, .015, g), 12, 40), oro(), 0, 0, .012, false), chispa(L(.088, .118, g), oro(), .03), huevo(L(.034, .046, g), luz('#fff6c8'), 0, 0, .016, 1, 1, .4))); so.scale.setScalar(.72); so.position.set(0, d.th * .8 - yp, L(.1, .124, g)); so.rotation.x = -.16; if (et && !t) pc.add(so);
    const fw = L(.15, .184, g), fz = L(.112, .134, g), fj = G(curvo([[.075, fw * 1.06, fz * 1.06, fz * 1.05], [.12, fw * 1.04, fz * 1.07, fz * 1.05], [.19, fw * .98, fz * 1.02, fz], [.215, fw * .94, fz * .98, fz * .97]].map(k => [k[0] * d.th, ...k.slice(1)]), plana('#2a2440', { s: '#8a7cc0' }), { abierto: 1 }), aro(1, .012, oro(), 0, .085 * d.th, 0, fw * 1.05, fz * 1.075), aro(1, .012, oro(), 0, .205 * d.th, 0, fw * .98, fz * 1.01)); fj.children.slice(1).forEach(o => { o.scale.z = fw * 1.4; }); fj.children.slice(1).forEach(o => { o.geometry = new T.TorusGeometry(1, .05, 10, 44); }); fj.add(huevo(.05, oro(), 0, .147 * d.th, fz * 1.05, 1.25, .8, .42), huevo(.026, luz('#fff6c8'), 0, .147 * d.th, fz * 1.05 + .018, 1.25, .8, .42)); if (et) cu.add(fusionar(fj)); else cu.add(fusionar(G(curvo([[.06, fw * 1.05, fz * 1.05, fz * 1.05], [.1, fw * 1.07, fz * 1.08, fz * 1.06], [.14, fw * 1.02, fz * 1.04, fz * 1.02]].map(k => [k[0] * d.th, ...k.slice(1)]), plana('#2a2440', { s: '#8a7cc0' }), { abierto: 1 }), cable([[-.02, .1 * d.th, fz * 1.08], [-.05, .02 * d.th, fz * 1.16], [-.045, -.08 * d.th, fz * 1.12]], .009, plana(BL)), cable([[.02, .1 * d.th, fz * 1.08], [.045, .03 * d.th, fz * 1.16], [.05, -.06 * d.th, fz * 1.12]], .009, plana(BL)))));
    r.telas = []; const cinta = (pa, w, h, x, y, z, ry, o = {}) => { const nx = o.nx || 4, ny = o.ny || 12, ge = new T.PlaneGeometry(w, h, nx, ny); const m = new T.Mesh(ge, tela(t ? t.p : RJ)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.frustumCulled = false; pa.add(m); r.telas.push({ m, w, h, nx, ny, ...o }); return m; };
    if (et && !t) equipo(J, d, et);
    if (et > 1) cinta(pc, d.w * 1.4, L(1, 1.35, g), 0, d.th * .93 - yp, -L(.2, .255, g), 0, { capa: 1, f: 0, ab: .3, nx: 16, ny: 18, cu: d.w * 1.05, d });
    if (kusi) armadura(J, d, yp); Object.assign(r, { J, d, alto: d.alto }); r.traverse(o => { if (o === r.rostro || o.name === 'borde') o.castShadow = false; }); pose(r, 'quieto', 0); return r;
  }
  let gEsp; const espejo = () => gEsp ||= (() => { const g = puno().clone(), p = g.attributes.position, n = g.attributes.normal, i = [...g.index.array]; for (let k = 0; k < p.count; k++) { p.setX(k, -p.getX(k)); n.setX(k, -n.getX(k)); } for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; g.setIndex(i); return fija(g); })();
  // Capa lisa de color sólido con una línea dorada en el borde
  const capas = {}; function tela(cl) {
    return capas[cl] ||= (() => { const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = c.height = 1024; x.fillStyle = cl; x.fillRect(0, 0, W, W); x.fillStyle = NV; x.fillRect(0, 930, W, 94); x.fillStyle = ORO; x.fillRect(0, 908, W, 22); x.strokeStyle = '#141027'; x.lineWidth = 14; x.strokeRect(0, -20, W, W + 20);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return plana('#ffffff', { id: 'tela' + cl, map: t, doble: 1, s: '#8d78c4', corte: .0 }); })();
  }
  function ondea(r, t, v) {
    for (const o of r.telas) { const p = o.m.geometry.attributes.position; for (let j = 0; j <= o.ny; j++) for (let i = 0; i <= o.nx; i++) { const u = i / o.nx, k = j / o.ny, q = j * (o.nx + 1) + i; let x = (u - .5) * o.w, y = -k * o.h, z = 0;
      if (o.capa) { const a = (u - .5) * 2, an = 1 + k * .45; x = (u - .5) * o.w * an; z = a * a * .1 * (1 - k * .5) - k * k * (.16 + .34 * v) - Math.sin(u * 15 + 1) * .035 * (.25 + k); z += Math.sin(t * 3 - k * 4 + u * 3) * .055 * k * (.4 + v); x += Math.sin(t * 2.1 - k * 3) * .04 * k * v; y += k * k * .12 * v; if (k < .1) z += .05 * (1 - k * 10); }
      else { z = o.ab * k - Math.sin(t * 3.4 - k * 4 + o.f) * .035 * k * (.4 + v) + k * k * .06 * v; x += Math.sin(t * 2.6 - k * 3 + o.f) * .03 * k; x *= 1; } p.setXYZ(q, x, y, z); } p.needsUpdate = true; o.m.geometry.computeVertexNormals(); }
  }
  // Guantes y botas con volumen propio; el héroe suma hombreras y coderas suaves
  function equipo(J, d, et) {
    const g = d.g, q = L(.88, 1.2, g), rojo = plana(RJ, { s: '#8c57a0' }), bl = plana(BL, { s: '#8f93dc' }), O = oro(), F = d.fa, C = d.c, a = et > 1 ? 1.12 : 1;
    for (const [n, s] of [['Der', -1], ['Izq', 1]]) {
      J['codo' + n].add(fusionar(G(curvo([[-F * .97, .044 * q, .044 * q, .044 * q], [-F * .8, .052 * q, .052 * q, .052 * q], [-F * .56, .066 * q * a, .066 * q * a, .066 * q * a], [-F * .36, .08 * q * a, .08 * q * a, .08 * q * a]], rojo), aro(.079 * q * a, .011 * q, O, 0, -F * .36, 0), aro(.0555 * q, .007 * q, O, 0, -F * .76, 0))));
      const R = L(.068, .08, g) * a, z = -.018; J['rodilla' + n].add(fusionar(G(curvo([[-C * .97, R * .86, R * .9, R * .98, .014 * s, -.012], [-C * .86, R * .8, R * .82, R * .9, .013 * s, -.012], [-C * .7, R * .88, R * .86, R * 1.04, .012 * s, z], [-C * .5, R * 1.06, R * .96, R * 1.3, .012 * s, z], [-C * .34, R * 1.14, R * 1.06, R * 1.32, .012 * s, z], [-C * .22, R * 1.2, R * 1.16, R * 1.3, .012 * s, z]], bl), aro(R * .84, .011, plana(RJ, { s: '#8c57a0' }), .013 * s, -C * .86, -.015, 1, 1.05), (() => { const o = aro(R * 1.2, .012, O, .012 * s, -C * .22, z - R * .07, 1, 1.03); return o; })())));
      if (et > 1) J['brazo' + n].add((o => { o.scale.set(.8, .86, .82); o.position.set(.006 * s, .012, 0); return o; })(fusionar(G(curvo([[.155, .02, .02, .02, .0], [.14, .085, .085, .085, .006 * s], [.085, .142, .142, .142, .012 * s], [.0, .168, .166, .166, .014 * s], [-.075, .172, .168, .168, .016 * s]].reverse(), bl), aro(.17, .014, O, .016 * s, -.075, 0), aro(.128, .008, O, .01 * s, .102, 0)))));
    }
  }
  // Kusi desarmado sobre el cuerpo: guante gigante, hombrera y peto, todo redondeado
  function armadura(J, d, yp) {
    const B = U.caja, W = plana('#f6f8ff', { s: '#8f9ae0', metal: 1 }), N = plana('#2653d6', { s: '#5a50b0', metal: 1 }), R = plana('#f0302a', { s: '#9c4a90', metal: 1 }), F = plana('#39415f'), O = oro(), q = L(.85, 1.1, d.g), mt = (j, ...h) => { const o = fusionar(G(...h)); o.userData.kusi = true; J[j].add(o); return o; };
    mt('codoDer', curvo([[-.06, .1 * q, .1 * q, .1 * q], [-.16, .165 * q, .16 * q, .165 * q], [-.34, .19 * q, .185 * q, .19 * q], [-.44, .165 * q, .16 * q, .165 * q]], W), aro(.172 * q, .026, O, 0, -.43, 0), aro(.12 * q, .02, O, 0, -.09, 0), aro(.196 * q, .02, N, 0, -.27, 0), huevo(.07 * q, R, -.165 * q, -.27, .02, .55, 1.3, 1));
    const pu = G(borde(new T.Mesh(puno(), W), 1)); pu.children[0].scale.setScalar(2.15 * q); const mz = pu.children[0]; mz.position.y = .03; mz.castShadow = true; mz.userData.vivo = true; pu.userData.kusi = true; pu.add(fusionar(G(huevo(.125 * q, R, 0, -.13 * q, -.05 * q, 1.08, .95, .75)))); J.manoDer.add(pu); const sg = chispa(.06 * q, luz('#ffe27a'), .02); sg.position.set(0, -.13 * q, -.148 * q); sg.rotation.y = P; pu.add(sg);
    mt('brazoDer', huevo(.19 * q, W, -.035, .02, 0, 1, .82, 1.05), aro(.176 * q, .022, O, -.035, -.035, 0, 1, 1.05), huevo(.115 * q, N, -.075, .075, 0, 1, .72, 1.25), huevo(.05 * q, R, -.17 * q, .03, .07, .6, 1, 1));
    mt('pecho', huevo(L(.13, .17, d.g), W, 0, d.th * .74 - yp, L(.095, .13, d.g), 1.1, .9, .5), (() => { const q2 = aro(L(.105, .135, d.g), .014, O, 0, d.th * .74 - yp, L(.15, .195, d.g)); q2.rotation.x = 0; return q2; })()); const s = chispa(L(.085, .11, d.g), luz('#ffe27a'), .03); s.userData.kusi = true; s.position.set(0, d.th * .74 - yp, L(.17, .225, d.g)); J.pecho.add(s);
  }
  /* ---------- Poses ---------- */
  const POSES = {
    quieto: { cuerpo: [0, .22, .085], pecho: [-.06, -.42, -.15], cabeza: [.06, .16, .07], brazoDer: [.3, 0, -.34], brazoIzq: [-.14, 0, .3], codoDer: [-.75, 0, .16], codoIzq: [-.5, 0, -.1], piernaDer: [.05, -.2, -.07], piernaIzq: [-.32, .5, .22], rodillaDer: [.02, 0, 0], rodillaIzq: [.46, 0, 0], y: -.03, x: -.05 },
    guardia: { cuerpo: [.2, .3, 0], cabeza: [-.12, -.3, .03], brazoDer: [-.45, 0, -.35], brazoIzq: [-1.15, 0, .15], codoDer: [-1.95, 0, 0], codoIzq: [-1.5, 0, 0], piernaDer: [.36, 0, -.18], piernaIzq: [-.6, 0, .18], rodillaDer: [.35, 0, 0], rodillaIzq: [.68, 0, 0], y: -.13 },
    carga: { cuerpo: [.1, -.7, 0], cabeza: [-.05, .62, 0], brazoDer: [.9, 0, -.5], brazoIzq: [-1.25, 0, .35], codoDer: [-1.85, 0, 0], codoIzq: [-.7, 0, 0], piernaDer: [.62, 0, -.22], piernaIzq: [-.78, 0, .22], rodillaDer: [.5, 0, 0], rodillaIzq: [.95, 0, 0], y: -.27 },
    golpe: { cuerpo: [.4, .85, 0], cabeza: [-.36, -.72, 0], brazoDer: [-1.85, 0, .1], brazoIzq: [.75, 0, .5], codoDer: [-.05, 0, 0], codoIzq: [-1.8, 0, 0], piernaDer: [.88, 0, -.1], piernaIzq: [-.98, 0, .12], rodillaDer: [.2, 0, 0], rodillaIzq: [1.08, 0, 0], y: -.33 },
    victoria: { cuerpo: [-.08, -.15, 0], cabeza: [-.08, .12, .04], brazoDer: [-2.8, 0, -.22], brazoIzq: [.1, 0, .6], codoDer: [-.2, 0, 0], codoIzq: [-1.7, 0, -.95], piernaDer: [0, 0, -.15], piernaIzq: [-.05, 0, .16], rodillaDer: [.04, 0, 0], rodillaIzq: [.08, 0, 0] },
  };
  function pose(r, n, t = 0, k = 1, viento = 1) {
    const p = POSES[n]; for (const j in r.J) { const o = r.J[j], b = j === 'pecho' && p.pecho ? p.pecho : j === 'cuerpo' && p.pecho ? p.cuerpo : j === 'pecho' ? p.cuerpo.map(a => a * .55) : j === 'cuerpo' ? p.cuerpo.map(a => a * .45) : p[j] || [0, 0, 0]; o.pb ||= [0, 0, 0]; for (let i = 0; i < 3; i++) o.pb[i] += (b[i] - o.pb[i]) * k; o.rotation.set(...o.pb); }
    r.yb = (r.yb || 0) + ((p.y || 0) - (r.yb || 0)) * k; const b = Math.sin(t * 2.1) * .01; r.J.cuerpo.position.y = r.d.cad + r.yb; r.xb = (r.xb || 0) + ((p.x || 0) - (r.xb || 0)) * k; r.J.cuerpo.position.x = r.xb; r.J.piernaDer.position.x = -r.d.pw + r.xb; r.J.piernaIzq.position.x = r.d.pw + r.xb; r.J.pecho.scale.set(1 + b * .6, 1 + b * .5, 1 + b * 1.6); r.J.cabeza.rotation.x += b; for (const l of ['Der', 'Izq']) { r.J['pierna' + l].position.y = r.d.cad + r.yb; r.J['brazo' + l].rotation.z += b * (l === 'Der' ? -2 : 2); r.J['tobillo' + l].rotation.x = -(r.J['pierna' + l].rotation.x + r.J['rodilla' + l].rotation.x) * .88; }
    ondea(r, t, Math.min(2, viento) * .6);
  }
  return { usar(t) { T = t; }, armar, pose, pinta, ondea, medidas, curvo, mecha, cable, aro, huevo, chispa, POSES };
})();
