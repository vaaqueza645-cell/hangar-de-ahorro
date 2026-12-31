// Formas orgánicas: volúmenes que se funden entre sí, cajas redondeadas y pintura plana de anime.
const Suave = (() => {
  let T; const M = Modelos, P = Math.PI, brillo = { value: 1 };
  /* ---------- Volúmenes que se funden ---------- */
  const elip = (cx, cy, cz, a, b, c) => (x, y, z) => { x -= cx; y -= cy; z -= cz; const k = Math.hypot(x / a, y / b, z / c), q = Math.hypot(x / (a * a), y / (b * b), z / (c * c)); return q < 1e-6 ? -Math.min(a, b, c) : k * (k - 1) / q; };
  const hueso = (A, B, r1, r2, fx = 1, fz = 1) => { const [ax, ay, az] = A, dx = B[0] - ax, dy = B[1] - ay, dz = B[2] - az, l = dx * dx + dy * dy + dz * dz; return (x, y, z) => { let px = x - ax, py = y - ay, pz = z - az; const t = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / l)); px -= dx * t; py -= dy * t; pz -= dz * t; return Math.hypot(px / fx, py, pz / fz) - (r1 + (r2 - r1) * t); }; };
  const cajon = (cx, cy, cz, a, b, c, r) => (x, y, z) => { const qx = Math.abs(x - cx) - a + r, qy = Math.abs(y - cy) - b + r, qz = Math.abs(z - cz) - c + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };
  // Une con una curva de tamaño k, como arcilla
  const une = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  const junta = l => (x, y, z) => { let d = 1e3; for (const [f, k] of l) d = une(d, f(x, y, z), k); return d; };
  // Convierte un volumen en malla lisa; las normales salen del propio volumen
  function red(f, [x0, y0, z0], [x1, y1, z1], h, nor) {
    const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, V = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k), pos = [], idx = [], celda = new Int32Array(nx * ny * nz).fill(-1);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, k)] = f(x0 + i * h, y0 + j * h, z0 + k * h);
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], c = new Float32Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let m = 0; for (let q = 0; q < 8; q++) { c[q] = V[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (c[q] < 0) m++; } if (!m || m === 8) continue; let X = 0, Y = 0, Z = 0, n = 0; for (const [a, b] of E) if (c[a] < 0 !== c[b] < 0) { const t = c[a] / (c[a] - c[b]); X += (a & 1) + t * ((b & 1) - (a & 1)); Y += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); Z += (a >> 2) + t * ((b >> 2) - (a >> 2)); n++; } celda[id(i, j, k)] = pos.length / 3; pos.push(x0 + (i + X / n) * h, y0 + (j + Y / n) * h, z0 + (k + Z / n) * h); }
    const cara = (a, b, d, e, s) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; s ? idx.push(a, b, d, a, d, e) : idx.push(a, d, b, a, e, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const v = V[id(i, j, k)] < 0; if (v !== V[id(i + 1, j, k)] < 0) cara(celda[id(i, j - 1, k - 1)], celda[id(i, j, k - 1)], celda[id(i, j, k)], celda[id(i, j - 1, k)], v); if (v !== V[id(i, j + 1, k)] < 0) cara(celda[id(i - 1, j, k - 1)], celda[id(i - 1, j, k)], celda[id(i, j, k)], celda[id(i, j, k - 1)], v); if (v !== V[id(i, j, k + 1)] < 0) cara(celda[id(i - 1, j - 1, k)], celda[id(i, j - 1, k)], celda[id(i, j, k)], celda[id(i - 1, j, k)], v); }
    const N = new Float32Array(pos.length), e = h * .6; for (let i = 0; i < pos.length; i += 3) { let [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]]; let a, b, d, l; for (let r = 0; r < 2; r++) { a = f(x + e, y, z) - f(x - e, y, z); b = f(x, y + e, z) - f(x, y - e, z); d = f(x, y, z + e) - f(x, y, z - e); l = Math.hypot(a, b, d) || 1; if (!r) { const w = f(x, y, z) * .8; x -= a / l * w; y -= b / l * w; z -= d / l * w; } } pos[i] = x; pos[i + 1] = y; pos[i + 2] = z; const n = [a / l, b / l, d / l], q = nor ? nor(x, y, z, n) : n; N.set(q, i); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(idx); return g;
  }
  // Caja redondeada: reemplaza al bloque con aristas en Kusi y en los villanos
  function caja(w, h, d, c, x = 0, y = 0, z = 0, o = {}) {
    const r = Math.min(w, h, d) * .46 * (o.duro ?? 1), g = new T.BoxGeometry(w, h, d, 6, 6, 6), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3(), [tx = 1, tz = 1, ox = 0, oz = 0] = o.t || [], [bx = 1, bz = 1, ax = 0, az = 0] = o.b || [];
    const ab = (a, m) => { const u = a / m, s = Math.sign(u), e = Math.abs(u); return s * m * (e > .99 ? 1 : e > .6 ? 1 - r / m * .29 : e > .3 ? Math.max(0, 1 - r / m) : 0); };
    for (let i = 0; i < p.count; i++) { v.set(ab(p.getX(i), w / 2), ab(p.getY(i), h / 2), ab(p.getZ(i), d / 2)); q.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z))); v.sub(q); if (v.lengthSq() < 1e-12) v.set(n.getX(i), n.getY(i), n.getZ(i)); v.normalize(); n.setXYZ(i, v.x, v.y, v.z); q.addScaledVector(v, r); const k = q.y / h + .5, kx = bx + (tx - bx) * k, kz = bz + (tz - bz) * k; p.setXYZ(i, q.x * kx + ax + (ox - ax) * k, q.y, q.z * kz + az + (oz - az) * k); }
    const m = M.malla(g, typeof c === 'string' ? plana(c) : c, x, y, z, false); if (o.r) m.rotation.set(...o.r); return m;
  }
  /* ---------- Pintura plana: un tono de luz y uno de sombra, con corte limpio ---------- */
  const mats = {};
  // o: {s: tinte de sombra, pelo, metal, corte, traje: código que cambia "diffuseColor" y "som"}
  function plana(c, o = {}) {
    const k = c + (o.s || '') + (o.pelo ? 'p' : '') + (o.metal ? 'm' : '') + (o.corte ?? '') + (o.id || ''); return mats[k] ||= (() => {
      const m = new T.MeshToonMaterial({ color: c, side: o.doble ? T.DoubleSide : T.FrontSide, map: o.map || null }); m.userData.toon = true; m.customProgramCacheKey = () => 'plana' + (o.pelo ? 1 : 0) + (o.metal ? 1 : 0) + (o.id || ''); const S = { value: new T.Color(o.s || '#9484c8') }, co = { value: o.corte ?? .08 };
      m.onBeforeCompile = s => { Object.assign(s.uniforms, { brillo, som0: S, corte: co, ...(o.uni || {}) }); s.vertexShader = 'varying vec3 vR,vNo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;vNo=normal;');
        s.fragmentShader = 'uniform float brillo,corte;uniform vec3 som0;varying vec3 vR,vNo;\n' + (o.cab || '') + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec3 som=som0;float oro=0.;' + (o.traje || '')).replace('#include <opaque_fragment>', `
          vec3 vv=normalize(vViewPosition),L0=vec3(0.,1.,0.);
          #if NUM_DIR_LIGHTS > 0
            L0=directionalLights[0].direction;
          #endif
          float nl=dot(normal,L0),w=max(fwidth(nl),.012),li=smoothstep(corte-w,corte+w,nl);vec3 ba=diffuseColor.rgb;outgoingLight=mix(ba*som,ba,li);float fr=1.-saturate(dot(normal,vv));
          ${o.pelo ? 'float b=normal.y*.8+normal.x*-.25+sin(vR.x*46.)*.035+sin(vR.z*39.)*.03;float br=smoothstep(.5,.53,b)*smoothstep(.72,.68,b)*li;outgoingLight+=br*vec3(.16,.2,.42);' : ''}
          ${o.metal ? 'vec3 rr=reflect(-vv,normal);float b2=rr.y+rr.x*.4;outgoingLight=mix(outgoingLight,ba*1.25+.18,smoothstep(.45,.48,b2)*smoothstep(.75,.72,b2));' : ''}
          if(oro>.5){vec3 r3=reflect(-vv,normal);outgoingLight+=smoothstep(.5,.55,r3.y)*.25;}
          outgoingLight+=smoothstep(.7,.76,fr)*smoothstep(-.1,.5,normal.x*.7+normal.y*.6)*mix(ba,vec3(.55,.75,1.),.55)*.34;outgoingLight*=brillo;
          #include <opaque_fragment>`); }; return m; })();
  }
  // Contorno fino para mallas lisas, también con esqueleto
  const tintas = {}; const tinta = (g = 1, c = '#141027') => tintas[g + c] ||= (() => { const m = new T.MeshBasicMaterial({ color: c, side: T.BackSide, toneMapped: false }), u = { value: .00135 * g }; m.customProgramCacheKey = () => 'tintalisa'; m.onBeforeCompile = s => { s.uniforms.gro = u; s.vertexShader = 'uniform float gro;\n' + s.vertexShader.replace('#include <project_vertex>', `
      #ifdef USE_SKINNING
        vec3 nn=objectNormal;
      #else
        vec3 nn=normal;
      #endif
      vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);mvPosition.xyz+=normalize(normalMatrix*nn)*gro*clamp(-mvPosition.z,2.4,22.);gl_Position=projectionMatrix*mvPosition;`); }; return m; })();
  const borde = (m, g = 1, c) => { const b = m.isSkinnedMesh ? new T.SkinnedMesh(m.geometry, tinta(g, c)) : new T.Mesh(m.geometry, tinta(g, c)); b.name = 'borde'; b.castShadow = b.receiveShadow = false; b.frustumCulled = false; if (m.isSkinnedMesh) b.bind(m.skeleton, m.bindMatrix); m.add(b); return m; };
  M.arista = M.bloque; M.bloque = caja; // Kusi y los villanos usan formas redondeadas; ren.js devuelve la caja con aristas al hangar y la ciudad
  return { usar(t) { T = t; }, elip, hueso, cajon, une, junta, red, caja, plana, borde, brillo };
})();
