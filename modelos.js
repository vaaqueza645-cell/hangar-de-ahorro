// Modelos 3D originales: formas base, enemigos, objetos de cada gasto y drones. Kusi está en robot.js.
const Modelos = (() => {
  let T; const mats = {}, lineas = {}, cache = {};
  // Un filo de luz en los bordes hace que todo se vea como juguete bien iluminado.
  const filo = { value: 1 };
  function conFilo(m) { m.onBeforeCompile = s => { s.uniforms.filo = filo; s.fragmentShader = 'uniform float filo;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float bF = pow(1. - saturate(dot(normalize(vViewPosition), normal)), 3.2); outgoingLight += bF * filo * mix(vec3(.62, .86, .92), diffuseColor.rgb, .45) * (.35 + .65 * saturate(normal.y * .7 + .5)) * .5;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'filo'; return m; }
  const mat = (c, o = {}) => mats[c + JSON.stringify(o)] ||= conFilo(new T.MeshStandardMaterial({ color: c, roughness: .42, metalness: .08, ...o }));
  /* ---------- Dibujo anime: sombra por tonos, brillo de filo cortado y contorno de tinta ---------- */
  // tipo: 0 pintura, 1 metal, 2 oro, 3 tela. El atributo "tono" aclara biseles y oscurece lo de abajo (sin atributo vale 0).
  const RAMPA = `vec3 getGradientIrradiance(vec3 n, vec3 l){float d=dot(n,l),w=fwidth(d)*.7+.012;return vec3(.5*smoothstep(-.06-w,-.06+w,d)+.5*smoothstep(.36-w,.36+w,d));}`;
  const toon = (c, tipo = 0) => mats['T' + tipo + c] ||= (() => {
    const m = new T.MeshToonMaterial({ color: c }); m.userData.toon = true; m.customProgramCacheKey = () => 'toon' + tipo;
    m.onBeforeCompile = s => { s.uniforms.filo = filo;
      s.vertexShader = 'attribute float tono;varying float vTono;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTono=tono;');
      s.fragmentShader = 'uniform float filo;varying float vTono;\n' + s.fragmentShader.replace('#include <gradientmap_pars_fragment>', RAMPA).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=1.+vTono;').replace('#include <opaque_fragment>', `
        vec3 vv=normalize(vViewPosition);float fr=1.-saturate(dot(normal,vv));vec3 L0=vec3(0.,1.,0.);
        #if NUM_DIR_LIGHTS > 0
          L0=directionalLights[0].direction;
        #endif
        outgoingLight=min(outgoingLight,diffuseColor.rgb*.9);float nh=saturate(dot(normal,normalize(L0+vv)));vec3 rr=reflect(-vv,normal);
        ${tipo === 0 ? 'outgoingLight+=smoothstep(.972,.98,nh)*(diffuseColor.rgb*.35+.1)*filo;' : ''}
        ${tipo === 1 ? 'float b=rr.y+rr.x*.35;outgoingLight*=mix(.5,1.15,smoothstep(-.12,.02,b));outgoingLight+=(smoothstep(.3,.34,b)-smoothstep(.52,.56,b))*vec3(.34,.38,.46)*filo;' : ''}
        ${tipo === 2 ? 'float b=rr.y+rr.x*.35;outgoingLight=mix(outgoingLight*vec3(.82,.56,.4),outgoingLight*1.12,smoothstep(-.18,-.06,b));outgoingLight+=(smoothstep(.22,.26,b)-smoothstep(.5,.54,b))*vec3(.6,.5,.22)*filo;' : ''}
        outgoingLight+=smoothstep(.66,.74,fr)*filo*mix(vec3(.45,.8,1.),diffuseColor.rgb,.25)*(.25+.75*saturate(normal.y*.6+.55))*${tipo === 3 ? '.16' : '.42'};
        #include <opaque_fragment>`); }; return m; })();
  const tinta = () => mats.tinta ||= (() => { const m = new T.MeshBasicMaterial({ color: '#0a1024', side: T.BackSide, toneMapped: false }); m.userData.borde = true; m.customProgramCacheKey = () => 'tinta';
    m.onBeforeCompile = s => { s.uniforms.grueso = grueso; s.vertexShader = 'attribute vec3 liso;uniform float grueso;\n' + s.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);mvPosition.xyz+=normalize(normalMatrix*liso)*grueso*clamp(-mvPosition.z,3.,22.);gl_Position=projectionMatrix*mvPosition;'); }; return m; })();
  const grueso = { value: .0017 };
  // Bloque de armadura: caja que se afina arriba o abajo, con todas las aristas biseladas.
  function bloque(w, h, d, c, x = 0, y = 0, z = 0, o = {}) {
    const [tx = 1, tz = 1, ox = 0, oz = 0] = o.t || [], [bx = 1, bz = 1, ax = 0, az = 0] = o.b || [], P = [], tri = [], k = Math.min(o.k ?? .028, w * .24, h * .24, d * .24), v = (a, b, q) => new T.Vector3(a, b, q);
    const C = (i, j, l) => j ? v(i * w / 2 * tx + ox, h / 2, l * d / 2 * tz + oz) : v(i * w / 2 * bx + ax, -h / 2, l * d / 2 * bz + az), at = {};
    for (const i of [-1, 1]) for (const j of [0, 1]) for (const l of [-1, 1]) { const p = C(i, j, l), ex = C(-i, j, l).sub(p).normalize().multiplyScalar(k), ey = C(i, 1 - j, l).sub(p).normalize().multiplyScalar(k), ez = C(i, j, -l).sub(p).normalize().multiplyScalar(k); at[[i, j, l]] = [p.clone().add(ey).add(ez), p.clone().add(ex).add(ez), p.clone().add(ex).add(ey)]; if (o.z) at[[i, j, l]].forEach(q => q.set(q.x, -q.z, q.y)); }
    const cara = (l, bisel) => { const ce = l.reduce((s, q) => s.add(q), v(0, 0, 0)).multiplyScalar(1 / l.length), n = l[1].clone().sub(l[0]).cross(l[2].clone().sub(l[0])); if (n.dot(ce) < 0) l = [...l].reverse(); for (let i = 1; i < l.length - 1; i++) tri.push([l[0], l[i], l[i + 1], bisel]); };
    const S = [-1, 1], J = [0, 1];
    for (const i of S) cara([at[[i, 0, -1]][0], at[[i, 1, -1]][0], at[[i, 1, 1]][0], at[[i, 0, 1]][0]]); for (const j of J) cara([at[[-1, j, -1]][1], at[[1, j, -1]][1], at[[1, j, 1]][1], at[[-1, j, 1]][1]]); for (const l of S) cara([at[[-1, 0, l]][2], at[[1, 0, l]][2], at[[1, 1, l]][2], at[[-1, 1, l]][2]]);
    for (const j of J) for (const l of S) cara([at[[-1, j, l]][1], at[[1, j, l]][1], at[[1, j, l]][2], at[[-1, j, l]][2]], 1); for (const i of S) for (const l of S) cara([at[[i, 0, l]][0], at[[i, 1, l]][0], at[[i, 1, l]][2], at[[i, 0, l]][2]], 1); for (const i of S) for (const j of J) cara([at[[i, j, -1]][0], at[[i, j, 1]][0], at[[i, j, 1]][1], at[[i, j, -1]][1]], 1);
    for (const i of S) for (const j of J) for (const l of S) cara(at[[i, j, l]], 1);
    const pos = [], nor = [], ton = []; for (const [a, b, q, bi] of tri) { const n = b.clone().sub(a).cross(q.clone().sub(a)).normalize(); for (const e of [a, b, q]) { pos.push(e.x, e.y, e.z); nor.push(n.x, n.y, n.z); ton.push(bi ? (n.y > -.2 ? .2 : .02) : n.y < -.7 ? -.2 : n.y > .7 ? .05 : -.05 + .1 * (e.y / (o.z ? d : h))); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('tono', new T.Float32BufferAttribute(ton, 1));
    const m = malla(g, typeof c === 'string' ? toon(c) : c, x, y, z, false); if (o.r) m.rotation.set(...o.r); return m;
  }
  // Placa recortada con cualquier silueta, con el canto biselado y aclarado
  function placa(pts, prof, c, x = 0, y = 0, z = 0, o = {}) {
    const b = Math.min(o.k ?? .025, prof * .4), g = new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), { depth: Math.max(.004, prof - b * 2), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 8 }); g.translate(0, 0, -(prof - b * 2) / 2);
    const n = g.attributes.normal, t = new Float32Array(n.count); for (let i = 0; i < n.count; i++) { const q = Math.abs(n.getZ(i)); t[i] = q > .1 && q < .97 ? .2 : 0; } g.setAttribute('tono', new T.BufferAttribute(t, 1)); const m = malla(g, typeof c === 'string' ? toon(c) : c, x, y, z, false); if (o.r) m.rotation.set(...o.r); return m;
  }
  // Contorno: la misma forma un poco más grande, vista por dentro, en tinta azul noche
  function contorno(l) {
    const pos = [], lis = []; for (const q of l) { const p = q.attributes.position, n = q.attributes.normal, H = new Map(), K = []; for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 800) + '_' + Math.round(p.getY(i) * 800) + '_' + Math.round(p.getZ(i) * 800); K.push(k); const e = H.get(k) || H.set(k, { v: new Set(), n: [0, 0, 0] }).get(k), f = [n.getX(i), n.getY(i), n.getZ(i)], fk = f.map(a => a.toFixed(1)).join(); if (!e.v.has(fk)) { e.v.add(fk); e.n = e.n.map((a, j) => a + f[j]); } } for (let i = 0; i < p.count; i++) { const e = H.get(K[i]).n, s = Math.hypot(...e) || 1; pos.push(p.getX(i), p.getY(i), p.getZ(i)); lis.push(e[0] / s, e[1] / s, e[2] / s); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('liso', new T.Float32BufferAttribute(lis, 3)); const m = new T.Mesh(g, tinta()); m.name = 'borde'; m.castShadow = m.receiveShadow = false; m.raycast = () => {}; return m;
  }
  const metal = c => mat(c, { metalness: .72, roughness: .34 });
  const oro = () => mat('#ffc531', { metalness: .45, roughness: .3, emissive: '#b06a00', emissiveIntensity: .5 });
  const luz = c => mats['L' + c] ||= new T.MeshBasicMaterial({ color: c, toneMapped: false });
  const lin = (c, o) => lineas[c + o] ||= new T.LineBasicMaterial({ color: c, transparent: true, opacity: o });

  function malla(g, color, x = 0, y = 0, z = 0, linea = true) {
    const m = new T.Mesh(g, typeof color === 'string' ? mat(color) : color); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
    if (linea) m.add(new T.LineSegments(new T.EdgesGeometry(g, 38), lin('#0a1a1c', .5))); return m;
  }
  function prisma(pts, prof, color, x = 0, y = 0, z = 0, bis = .035) {
    const g = new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), { depth: Math.max(.01, prof - bis * 2), bevelEnabled: true, bevelSize: bis, bevelThickness: bis, bevelOffset: -bis, bevelSegments: 2, curveSegments: 10 });
    g.translate(0, 0, -(prof - bis * 2) / 2); return malla(g, color, x, y, z);
  }
  const caja = (w, h, p, c, x, y, z, b) => prisma([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], p, c, x, y, z, b ?? Math.min(.035, w * .2, h * .2, p * .2));
  const tubo = (r1, r2, h, c, x, y, z, n = 18) => malla(new T.CylinderGeometry(r1, r2, h, n), c, x, y, z);
  const cono = (r, h, c, x, y, z, n = 5) => malla(new T.ConeGeometry(r, h, n), c, x, y, z);
  const bola = (r, c, x, y, z, d = 1) => malla(new T.IcosahedronGeometry(r, d), c, x, y, z);
  const esfera = (r, c, x, y, z) => malla(new T.SphereGeometry(r, 20, 14), c, x, y, z, false);
  const rot = (m, x = 0, y = 0, z = 0) => { m.rotation.set(x, y, z); return m; };
  const G = (...h) => { const g = new T.Group(); h.flat().forEach(x => g.add(x)); return g; };
  const vivo = (g, n, x = 0, y = 0, z = 0) => { g.userData.vivo = true; g.name = n; g.position.set(x, y, z); return g; };
  const esp = (pts, s) => s > 0 ? pts : pts.map(p => [-p[0], p[1]]).reverse();
  // Chispa: estrella de cuatro puntas, el emblema de Kusi
  const chispa = u => [...Array(16)].map((_, i) => { const a = i * Math.PI / 8 - Math.PI / 2, r = [3.5, 1.75, 1.3, 1.75][i % 4] * u; return [Math.cos(a) * r, Math.sin(a) * r]; });

  // Une las mallas fijas de una pieza por material: muchas menos órdenes de dibujo para el celular.
  function fusionar(g) {
    const grupos = new Map(), quitar = [], M = new T.Matrix4();
    const ve = (o, m) => { for (const h of o.children) { if (h.userData.vivo) { h.updateMatrix(); fusionar(h); continue; } h.updateMatrix(); const mm = new T.Matrix4().multiplyMatrices(m, h.matrix); if (h.geometry) { const k = (h.isLineSegments ? 'l' : 'm') + h.material.uuid + h.castShadow; if (!grupos.has(k)) grupos.set(k, { o: h, l: [] }); const q = h.geometry.index ? h.geometry.toNonIndexed() : h.geometry.clone(); q.applyMatrix4(mm); grupos.get(k).l.push(q); } ve(h, mm); if (o === g) quitar.push(h); } };
    const bordes = []; ve(g, M); quitar.forEach(h => { const vivos = []; h.traverse(x => x.userData.vivo && vivos.push(x)); h.removeFromParent(); });
    for (const { o, l } of grupos.values()) {
      const n = l.reduce((s, q) => s + q.attributes.position.count, 0), geo = new T.BufferGeometry(), at = o.isLineSegments ? ['position'] : ['position', 'normal'], tn = o.material.userData.toon; if (tn) { at.push('tono'); bordes.push(...l); }
      for (const a of at) { const it = a === 'tono' ? 1 : 3, arr = new Float32Array(n * it); let i = 0; for (const q of l) { const e = q.attributes[a]; if (e) arr.set(e.array, i); i += q.attributes.position.count * it; } geo.setAttribute(a, new T.BufferAttribute(arr, it)); } if (!tn) l.forEach(q => q.dispose());
      const r = o.isLineSegments ? new T.LineSegments(geo, o.material) : new T.Mesh(geo, o.material); r.castShadow = !o.isLineSegments && o.castShadow; r.receiveShadow = !o.isLineSegments && o.receiveShadow; if (o.isLineSegments) r.raycast = () => {}; g.add(r);
    }
    if (bordes.length) { g.add(contorno(bordes)); bordes.forEach(q => q.dispose()); }
    return g;
  }
  const guardada = (k, f) => { const p = cache[k] ||= (() => { const g = fusionar(f()); g.traverse(o => { if (o.geometry) o.geometry.userData.fija = true; }); return g; })(); return p.clone(true); };

  function quemada(g) { g.traverse(o => { if (o.isMesh && o.material.userData.toon) o.material = toon('#' + o.material.color.clone().multiplyScalar(.36).getHexString()); else if (o.isMesh && o.material.isMeshStandardMaterial) o.material = mat('#' + o.material.color.clone().multiplyScalar(.4).getHexString(), { roughness: .95 }); }); return g; }

  const OJO = '#ffe14d';


  // Monstruos de los gastos programados: cada uno sale de lo que se paga
  function monstruo(id) {
    const g = G(), P = Math.PI, NEG = '#1d1420', DI = '#fff8ec';
    const ojo = (x, y, z, r = .2, ceja = '#2a1c2e') => { const e = new T.Mesh(new T.SphereGeometry(r, 16, 12), luz(OJO)), p = new T.Mesh(new T.SphereGeometry(r * .46, 10, 8), luz('#22101f')); e.position.set(x, y, z); p.position.set(x * .97, y - r * .05, z + r * .72); g.add(e, p); if (ceja) g.add(rot(caja(r * 2.5, r * .62, r * 1.5, ceja, x, y + r * .82, z + r * .3), .15, 0, x >= 0 ? .42 : -.42)); };
    const dientes = (n, an, y, z, h = .26, arriba = 1, x0 = 0) => { for (let i = 0; i < n; i++) g.add(rot(malla(new T.ConeGeometry(an / n * .5, h, 4), DI, x0 + (i - (n - 1) / 2) * an / n, y, z), arriba > 0 ? P : 0, 0, 0)); };
    const pata = (x, z, c, h = .7, r = .24) => g.add(tubo(r, r * 1.15, h, c, x, h / 2, z, 10), caja(r * 2.6, .2, r * 3, c, x, .1, z + .1));
    const curva = (pts, r, c) => malla(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 18, r, 8), c, 0, 0, 0, false);
    if (id === 'casaurio') {
      const m = '#e9b44c', te = '#b8402e', v = '#5a8f4e';
      g.add(caja(2, 1.35, 1.75, m, 0, 1.35, 0), prisma([[-1.4, 0], [1.4, 0], [0, 1.15]], 2.1, te, 0, 2, 0), caja(.36, .7, .36, '#8a5a44', .72, 2.75, -.3), caja(.46, .12, .46, '#6b4434', .72, 3.1, -.3), caja(1.3, .56, .12, NEG, 0, 1.08, .88), rot(cono(.42, 1.5, v, 0, .95, -1.35, 8), -P / 2 - .3)); dientes(5, 1.2, 1.24, .96); dientes(4, 1, .92, .96, .22, -1);
      for (const s of [1, -1]) { g.add(caja(.6, .6, .1, '#7a4a35', .5 * s, 1.78, .87)); ojo(.5 * s, 1.78, .9, .21, te); pata(.72 * s, .55, v); pata(.72 * s, -.55, v); g.add(rot(tubo(.15, .2, .8, v, 1.25 * s, 1.25, .35, 8), .5, 0, .9 * s), bola(.24, v, 1.6 * s, 1.08, .55)); }
      for (let i = 0; i < 3; i++) g.add(rot(cono(.17, .34, m, 0, 3.05 - i * .02, .6 - i * .6, 4), 0, .78));
    } else if (id === 'telepulpo') {
      const m = '#7a4bc4', o = '#4c2b86'; g.add(caja(2.3, 1.6, .7, o, 0, 2.15, 0, .1), caja(2, 1.3, .1, luz('#123b4a'), 0, 2.15, .36), caja(1.1, .7, .5, m, 0, 2.15, -.5), bola(.72, m, 0, 1.25, 0, 2)); for (const s of [1, -1]) { ojo(.5 * s, 2.38, .44, .24, m); g.add(rot(tubo(.035, .035, .9, '#c9b8e8', .4 * s, 3.3, 0, 6), 0, 0, -.5 * s), bola(.12, luz('#ff6f9c'), .62 * s, 3.7, 0, 1)); }
      g.add(prisma([[-.62, .08], [-.4, -.1], [-.2, .08], [0, -.1], [.2, .08], [.4, -.1], [.62, .08], [.62, .2], [.4, .04], [.2, .22], [0, .04], [-.2, .22], [-.4, .04], [-.62, .2]], .08, luz('#ff8fb8'), 0, 1.68, .44, .005));
      for (let i = 0; i < 6; i++) { const a = -.35 + i * (P + .7) / 5, x = Math.cos(a), z = Math.sin(a); g.add(curva([[x * .4, 1.1, z * .4], [x * 1, .85, z * .9], [x * 1.25, .25, z * 1.15], [x * 1.7, .14, z * 1.3], [x * 1.85, .5, z * 1.35]], .16 - .02 * (i % 2), i % 2 ? m : '#8f63d6'), bola(.17, '#e2c8ff', x * 1.85, .52, z * 1.35, 1)); }
    } else if (id === 'cadenon') {
      const h = metal('#55606e'), c = metal('#9aa6b4'); g.add(malla(new T.SphereGeometry(1.15, 28, 20), h, 0, 1.6, 0, false), rot(malla(new T.TorusGeometry(1.16, .09, 8, 36), c, 0, 1.6, 0, false), P / 2), tubo(.3, .38, .3, c, 0, 2.8, 0, 10), rot(malla(new T.TorusGeometry(.26, .08, 8, 18), c, 0, 3.1, 0, false), 0, .4)); const bo = malla(new T.SphereGeometry(.62, 20, 14), NEG, 0, 1.22, .72, false); bo.scale.set(1.1, .55, .8); g.add(bo); dientes(5, 1.05, 1.42, 1.14); dientes(4, .85, 1.04, 1.13, .22, -1);
      for (const s of [1, -1]) { ojo(.42 * s, 1.98, .92, .22, '#2e3640'); pata(.5 * s, 0, h, .55, .22); g.add(rot(cono(.2, .5, c, 1.1 * s, 2.25, 0, 6), 0, 0, -.95 * s)); for (let i = 0; i < 5; i++) g.add(rot(malla(new T.TorusGeometry(.17, .055, 6, 14), c, (1.25 + i * .15) * s, 1.45 - i * .24, .15 + i * .07, false), i % 2 ? 0 : P / 2, i % 2 ? .4 : 0, .5 * s)); g.add(rot(malla(new T.TorusGeometry(.26, .1, 8, 18, P * 1.6), '#c04a3a', 1.95 * s, .35, .5, false), P / 2)); }
    } else if (id === 'vampilux') {
      const v = mat('#ffdf6e', { emissive: '#ffb400', emissiveIntensity: .75, roughness: .2 }), c = metal('#8b95a5'), n = '#2c2440'; g.add(malla(new T.SphereGeometry(.98, 28, 20), v, 0, 2.2, 0, false), tubo(.72, .5, .6, v, 0, 1.38, 0, 24)); for (let i = 0; i < 3; i++) g.add(rot(tubo(.54 - i * .05, .5 - i * .05, .17, c, 0, 1.05 - i * .19, 0, 16), 0, 0, .05)); g.add(cono(.3, .3, n, 0, .5, 0, 12)); g.children.at(-1).rotation.x = P;
      const bo = malla(new T.SphereGeometry(.4, 18, 12), NEG, 0, 1.78, .72, false); bo.scale.set(1.15, .55, .7); g.add(bo); for (const s of [1, -1]) { ojo(.38 * s, 2.38, .8, .22, n); g.add(rot(malla(new T.ConeGeometry(.09, .34, 5), DI, .2 * s, 1.78, 1.02), P), rot(cono(.2, .55, n, .62 * s, 3, 0, 4), 0, 0, -.35 * s), rot(prisma(esp([[0, .1], [.5, .85], [1.55, 1], [1.35, .55], [1.5, .05], [1.02, .18], [.95, -.35], [.55, -.05], [.2, -.42]], s), .09, n, .8 * s, 1.75, -.25), 0, -.3 * s), caja(.1, .4, .14, c, .16 * s, .2, 0)); }
    } else if (id === 'llanton') {
      const n = '#2b2f38', c = metal('#c4ccd4'); g.add(rot(tubo(1.4, 1.4, .8, n, 0, 1.6, 0, 28), P / 2), rot(tubo(.84, .84, .86, '#e2622e', 0, 1.6, 0, 24), P / 2), rot(tubo(.7, .7, .92, c, 0, 1.6, 0, 24), P / 2)); for (let i = 0; i < 18; i++) { const a = i * P / 9; g.add(rot(caja(.26, .16, .86, '#1b1e25', Math.cos(a) * 1.43, 1.6 + Math.sin(a) * 1.43, 0), 0, 0, a + P / 2)); }
      ojo(0, 1.68, .42, .46, null); g.add(rot(caja(1.25, .26, .5, '#1b1e25', 0, 2.14, .62), .2, 0, .1), rot(malla(new T.TorusGeometry(1.1, .1, 6, 20, 1.7), NEG, 0, 1.6, .4, false), 0, 0, -P / 2 - .85)); for (let i = 0; i < 6; i++) { const a = -P / 2 - .62 + i * .25; g.add(rot(malla(new T.ConeGeometry(.09, .26, 4), DI, Math.cos(a) * 1.08, 1.6 + Math.sin(a) * 1.08, .5), 0, 0, a + P / 2)); }
      for (const s of [1, -1]) { g.add(rot(tubo(.12, .14, .85, '#e2622e', 1.72 * s, 1.35, .1, 8), 0, 0, .7 * s), bola(.32, n, 2.05 * s, 1, .2, 1), caja(.5, .2, .8, '#e2622e', .5 * s, .1, .12), tubo(.12, .12, .35, n, .5 * s, .3, 0, 8)); }
    } else if (id === 'librodrilo') {
      const m = '#2f8a54', o = '#1e5c39', pa = '#f7eed6'; g.add(caja(1.9, .18, 2.1, m, 0, .78, .1), caja(1.7, .34, 1.9, pa, 0, 1.03, .12), rot(tubo(.36, .36, 1.9, o, 0, 1.22, -.95, 14), 0, 0, P / 2)); const t = G(caja(1.9, .2, 2.1, m, 0, .32, 1), caja(1.7, .34, 1.9, pa, 0, .06, 1.02), caja(1.1, .06, .5, '#ffd23f', 0, .45, .95), rot(prisma([[-.2, 0], [.2, 0], [.2, 1.1], [0, .9], [-.2, 1.1]], .05, '#d9403a', 0, -.18, .7), P / 2 + .25)); t.position.set(0, 1.35, -.9); t.rotation.x = -.62; g.add(t);
      for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .3; g.add(rot(malla(new T.ConeGeometry(.12, .36, 4), DI, x, 1.36, 1.02), -.1)); const q = rot(malla(new T.ConeGeometry(.12, .36, 4), DI, x, -.26, 1.9), P); t.add(q); } for (const s of [1, -1]) { for (let i = 0; i < 3; i++) g.add(malla(new T.ConeGeometry(.1, .28, 4), DI, .82 * s, 1.32, .6 - i * .42)); ojo(.48 * s, 3.02, .55, .27, o); g.add(tubo(.2, .28, .5, m, .48 * s, 2.72, .45, 10)); pata(.75 * s, .75, o, .66, .2); pata(.75 * s, -.6, o, .66, .2); } g.add(rot(cono(.36, 1.6, m, 0, .85, -1.75, 6), -P / 2 - .1)); for (let i = 0; i < 3; i++) g.add(cono(.13, .28, '#ffd23f', 0, 1.25 - i * .06, -1.4 - i * .35, 4));
    } else if (id === 'pildoron') {
      const a = '#e8505f', b = '#f4f1ea', d = '#a52f42'; g.add(malla(new T.SphereGeometry(.95, 26, 16, 0, P * 2, 0, P / 2), a, 0, 2.35, 0, false), tubo(.95, .95, .65, a, 0, 2.03, 0, 26), tubo(.99, .99, .13, '#ffd23f', 0, 1.7, 0, 26), tubo(.95, .95, .5, b, 0, 1.4, 0, 26), rot(malla(new T.SphereGeometry(.95, 26, 16, 0, P * 2, 0, P / 2), b, 0, 1.15, 0, false), P)); const bo = malla(new T.SphereGeometry(.46, 18, 12), NEG, 0, 1.42, .72, false); bo.scale.set(1.15, .55, .7); g.add(bo); dientes(4, .8, 1.56, 1.02, .22); g.add(prisma([[-.09, -.28], [.09, -.28], [.09, -.09], [.28, -.09], [.28, .09], [.09, .09], [.09, .28], [-.09, .28], [-.09, .09], [-.28, .09], [-.28, -.09], [-.09, -.09]], .1, b, 0, 2.86, .72, .01)); g.children.at(-1).rotation.x = -.6;
      for (const s of [1, -1]) { ojo(.38 * s, 2.24, .82, .23, d); pata(.42 * s, 0, d, .5, .2); g.add(rot(tubo(.12, .14, .8, d, 1.2 * s, 1.75, .1, 8), 0, 0, 1 * s), bola(.26, a, 1.58 * s, 1.52, .2, 1)); } g.add(rot(tubo(.17, .17, .95, '#bfe9ef', -1.65, 1.95, .4, 12), .25), rot(tubo(.03, .03, .6, metal('#c4ccd4'), -1.65, 2.7, .6, 6), .25), rot(caja(.5, .08, .2, metal('#c4ccd4'), -1.65, 1.42, .27), .25));
    } else if (id === 'ollagro') {
      const c = metal('#8f9bab'), v = '#6f9a3e', o = '#4a6b28'; g.add(tubo(1.2, 1, 1.35, c, 0, 1.3, 0, 26), tubo(1.28, 1.28, .14, metal('#b9c3cf'), 0, 1.96, 0, 26)); const ca = malla(new T.SphereGeometry(1, 24, 14), v, 0, 1.98, 0, false); ca.scale.y = .72; g.add(ca); const ta = G(tubo(.5, 1.18, .28, metal('#b9c3cf'), 0, 0, 0, 24), bola(.17, '#d9403a', 0, .28, 0, 1)); ta.position.set(0, 2.86, -.12); ta.rotation.set(-.22, 0, .16); g.add(ta); g.add(caja(1.25, .5, .14, NEG, 0, 1.3, 1.02)); dientes(5, 1.1, 1.46, 1.12, .26); dientes(2, 1, 1.18, 1.14, .34, -1);
      for (const s of [1, -1]) { ojo(.42 * s, 2.3, .78, .23, o); g.add(rot(malla(new T.TorusGeometry(.26, .075, 8, 16), c, 1.26 * s, 1.62, 0, false), 0, 0, 0), rot(tubo(.15, .18, .9, v, 1.5 * s, 1.3, .25, 8), .3, 0, .6 * s), bola(.28, v, 1.8 * s, .95, .4, 1)); pata(.5 * s, 0, o, .66, .24); g.add(rot(cono(.13, .4, DI, 1 * s, 2.45, 0, 6), 0, 0, -.9 * s)); } g.add(rot(tubo(.05, .05, 1.7, '#b07a45', 1.85, 1.6, .55, 8), .25), rot(malla(new T.SphereGeometry(.3, 16, 10), '#c98f55', 1.85, 2.5, .8, false), .25));
    } else if (id === 'cajotauro') {
      const m = '#c98f4f', o = '#8f6033', p = '#6d4a86'; g.add(caja(2.1, 1.1, 1.7, m, 0, 1.15, 0), caja(1.95, .5, 1.55, NEG, 0, 1.82, 0), caja(.34, 1.12, 1.74, '#e9d3a2', 0, 1.15, 0)); const t = G(caja(2.1, .75, 1.7, m, 0, .37, .85), caja(.34, .77, 1.74, '#e9d3a2', 0, .37, .85)); t.position.set(0, 2, -.85); t.rotation.x = -.42; g.add(t); dientes(7, 1.95, 1.86, .8, .34, -1); for (let i = 0; i < 6; i++) t.add(rot(malla(new T.ConeGeometry(.13, .34, 4), DI, (i - 2.5) * .33, -.12, 1.65), P));
      for (const s of [1, -1]) { ojo(.48 * s, 2.72, .72, .25, o); const cu = curva([[.85 * s, 2.9, -.3], [1.5 * s, 3, -.2], [1.75 * s, 3.45, 0], [1.6 * s, 3.85, .15]], .15, DI); g.add(cu, rot(cono(.15, .4, DI, 1.55 * s, 4, .2, 8), .25, 0, .3 * s)); pata(.68 * s, .45, p, .6, .22); pata(.68 * s, -.5, p, .6, .22); g.add(rot(caja(.7, .1, 1.5, o, 1.25 * s, 1.55, 0), 0, 0, .55 * s)); }
    } else {
      // Facturasma: un recibo largo que flota
      const p = '#f6f0dd', w = 2; const zig = []; for (let i = 0; i <= 8; i++) zig.push([w / 2 - i * w / 8, i % 2 ? .22 : 0]); g.add(prisma([[-w / 2, .25], ...zig.reverse(), [w / 2, .25], [w / 2, 2.5], [-w / 2, 2.5]], .2, p, 0, .55, 0, .02), rot(tubo(.32, .32, w + .1, '#fffaf0', 0, 3.1, -.12, 18), 0, 0, P / 2), rot(tubo(.13, .13, w + .14, '#c9b98f', 0, 3.1, -.12, 14), 0, 0, P / 2)); for (let i = 0; i < 3; i++) g.add(caja([1.2, .9, 1.35][i], .08, .04, '#8d9aa8', [-.2, -.35, -.12][i], 1.42 - i * .2, .12)); g.add(caja(.34, .3, .05, '#d9403a', .62, 1.2, .12));
      const bo = malla(new T.SphereGeometry(.42, 18, 12), NEG, 0, 1.88, .1, false); bo.scale.set(1.3, .62, .3); g.add(bo); dientes(5, .95, 2.05, .22, .24); for (const s of [1, -1]) { ojo(.46 * s, 2.48, .16, .25, '#6d4a86'); g.add(rot(prisma(esp([[0, .16], [.5, .3], [.95, .05], [1.3, .3], [1.25, -.05], [1.45, -.12], [1.15, -.28], [.9, -.3], [.45, -.02], [0, -.16]], s), .12, p, .98 * s, 1.85, .05), 0, -.35 * s, .1 * s)); }
    }
    return g;
  }

  // Trofeos: uno por venta (estrella, medalla, corona, robot de oro) y cuatro copas por mes
  function trofeo(id) {
    const P = Math.PI, br = mat('#d0783a', { metalness: .55, roughness: .3, emissive: '#5a2000', emissiveIntensity: .5 }), pl = mat('#e3ebf2', { metalness: .6, roughness: .22, emissive: '#51606e', emissiveIntensity: .35 }), di = mat('#9af1ff', { metalness: .15, roughness: .08, emissive: '#1b9cc4', emissiveIntensity: .55 }), or = oro(), g = G();
    const est = (R, q) => Array.from({ length: 10 }, (_, i) => { const a = P / 2 + i * P / 5, k = i % 2 ? R * .46 : R; return [Math.cos(a) * k, Math.sin(a) * k + q]; }), RAYO = u => [[.2, 1.05], [-.68, -.14], [-.1, -.14], [-.3, -1.05], [.68, .22], [.1, .22], [.5, 1.05]].map(p => [p[0] * u, p[1] * u]);
    const pie = (c, w = .5) => g.add(tubo(w * .5, w * .56, .13, '#1b3438', 0, .065, 0, 24), tubo(w * .4, w * .46, .07, c, 0, .165, 0, 24));
    if (id === 'estrella') { pie(br); g.add(tubo(.045, .09, .22, br, 0, .3, 0, 12), prisma(est(.36, 0), .15, br, 0, .68, 0, .03), prisma(est(.17, 0), .2, or, 0, .68, 0, .02)); }
    else if (id === 'medalla') { pie(pl); g.add(tubo(.04, .08, .16, pl, 0, .27, 0, 12), rot(tubo(.31, .31, .09, pl, 0, .64, 0, 32), P / 2), rot(malla(new T.TorusGeometry(.31, .045, 8, 32), or, 0, .64, 0, false)), prisma(RAYO(.17), .14, or, 0, .64, 0, .01)); for (const s of [1, -1]) g.add(rot(prisma([[-.08, 0], [.08, 0], [.08, .36], [-.08, .36]], .03, s > 0 ? '#e2432a' : '#2468d8', .1 * s, .86, -.03), 0, 0, -.32 * s)); }
    else if (id === 'corona') { pie(or, .6); const c = malla(new T.LatheGeometry([[.3, 0], [.33, .04], [.36, .34], [.33, .34], [.29, .05], [.3, 0]].map(p => new T.Vector2(...p)), 32), or, 0, .24, 0, false); g.add(c, tubo(.28, .28, .1, '#c0321f', 0, .34, 0, 24)); for (let i = 0; i < 7; i++) { const a = P / 2 + i * P * 2 / 7, x = Math.cos(a) * .345, z = Math.sin(a) * .345; g.add(rot(cono(.1, .3, or, x, .7, z, 4), 0, -a, 0), bola(.055, i % 2 ? '#e2432a' : di, x * 1.02, .88, z * 1.02, 1), bola(.045, i % 2 ? di : '#e2432a', x * 1.06, .42, z * 1.06, 1)); } }
    else if (id === 'robot') { pie(or, .62); g.add(tubo(.17, .22, .1, or, 0, .25, 0, 16)); for (const s of [1, -1]) g.add(caja(.12, .24, .14, or, .1 * s, .4, 0), caja(.15, .07, .22, or, .1 * s, .3, .03), rot(caja(.1, .3, .12, or, .29 * s, .82, 0), 0, 0, -.5 * s), caja(.13, .13, .14, or, .37 * s, 1, 0), rot(cono(.05, .2, '#fff3d0', .24 * s, 1.24, 0, 6), 0, 0, -.5 * s)); g.add(caja(.4, .34, .27, or, 0, .66, 0, .05), caja(.46, .32, .36, or, 0, 1.02, 0, .06), caja(.36, .19, .04, '#17252d', 0, 1.01, .18, .01), prisma([[-.04, 0], [.04, .02], [.09, .22], [-.02, .16]], .06, '#e2432a', 0, 1.18, 0, .01), prisma(RAYO(.1), .06, di, 0, .67, .15, .008)); for (const s of [1, -1]) g.add(esfera(.035, luz('#9ff3ff'), .08 * s, 1.02, .205)); }
    else {
      const k = id.replace('copa-', ''), n = ['bronce', 'plata', 'oro', 'diamante'].indexOf(k), c = [br, pl, or, di][n], e = n === 3 ? or : n === 2 ? '#e2432a' : or; g.add(tubo(.36, .4, .17, '#1b3438', 0, .085, 0, 28), tubo(.27, .33, .1, c, 0, .22, 0, 28), caja(.3, .1, .03, or, 0, .09, .39)); const cu = malla(new T.LatheGeometry([[.05, 0], [.16, .02], [.07, .12], [.06, .24], [.12, .32], [.31, .46], [.41, .72], [.43, .98], [.47, 1.02], [.42, 1.03], [.38, .98], [.35, .74], [.25, .5], [.02, .4]].map(p => new T.Vector2(...p)), 40), c, 0, .26, 0, false); g.add(cu, prisma(RAYO(.2), .1, e, 0, .98, .4, .01));
      for (const s of [1, -1]) g.add(rot(malla(new T.TorusGeometry(.21, .042, 8, 22, P * 1.25), c, .43 * s, .98, 0, false), 0, 0, s > 0 ? -P * .62 : P * .37)); if (n) for (let i = 0; i < n; i++) g.add(prisma(est(n === 3 && i === 1 ? .2 : .14, 0), .07, n === 3 ? di : or, (i - (n - 1) / 2) * .3, 1.5 + (n === 3 && i === 1 ? .12 : 0), 0, .015)); if (n === 3) g.add(bola(.2, di, 0, 1.28, 0, 0));
    }
    return g;
  }

  function objeto(k) {
    const N = '#1d2a30', R = '#e23f2e', H = '#f3f2ea', V = '#1fa39a', A = '#ffc93c', M = '#c99a62', g = G();
    const cajaC = (w, h, p) => [caja(w, h, p, M, 0, h / 2, 0), caja(w * 1.01, .04, .12, '#e8c691', 0, h, 0), caja(.12, h * .99, p * 1.01, '#e8c691', 0, h / 2, 0)];
    if (k === 'comida') { const pan = malla(new T.SphereGeometry(.5, 20, 10, 0, 6.3, 0, 1.5), '#e39a3f', 0, .42, 0, false); pan.scale.y = .8; g.add(tubo(.5, .44, .18, '#e39a3f', 0, .09, 0), tubo(.52, .52, .08, '#5d3219', 0, .22, 0), tubo(.54, .54, .04, '#7ccf4c', 0, .29, 0, 9), rot(caja(.86, .04, .86, A, 0, .33, 0), 0, .5), tubo(.49, .49, .07, R, 0, .38, 0), pan); for (let i = 0; i < 12; i++) g.add(esfera(.022, H, Math.cos(i * 2.4) * .08 * Math.sqrt(i), .82 - i * .012, Math.sin(i * 2.4) * .08 * Math.sqrt(i))); }
    else if (k === 'combi') { g.add(caja(.74, .4, 1.5, H, 0, .42, 0, .06), caja(.76, .12, 1.52, V, 0, .36, 0, .03), caja(.7, .34, 1.2, H, 0, .76, -.08, .07), caja(.72, .2, 1, '#163c48', 0, .77, -.08, .03), rot(caja(.6, .26, .04, '#163c48', 0, .74, .54), -.2)); for (const s of [1, -1]) { for (const z of [.46, -.46]) g.add(tubo(.17, .17, .12, N, .34 * s, .18, z).rotateZ(Math.PI / 2), tubo(.08, .08, .14, '#c9d2cf', .34 * s, .18, z).rotateZ(Math.PI / 2)); g.add(esfera(.07, A, .24 * s, .46, .76)); } g.add(caja(.5, .1, .4, R, 0, .98, -.2), caja(.4, .09, .02, A, 0, .92, .5)); }
    else if (k === 'casa') { g.add(caja(.9, .6, .8, H, 0, .3, 0), prisma([[-.62, 0], [.62, 0], [0, .48]], 1, R, 0, .6, 0), caja(.2, .34, .04, '#7a3b1d', -.18, .17, .41), caja(.22, .2, .04, '#7fd3e0', .2, .34, .41), caja(.14, .3, .14, M, .3, .95, -.2)); }
    else if (k === 'salud') { g.add(caja(.9, .62, .4, H, 0, .31, 0, .06), caja(.14, .38, .06, R, 0, .31, .2), caja(.38, .14, .06, R, 0, .31, .2), malla(new T.TorusGeometry(.14, .04, 8, 14, Math.PI), N, 0, .62, 0)); }
    else if (k === 'libro') { [[R, 0, .1], [V, .3, .28], [A, -.2, .46]].forEach(([c, r, y]) => g.add(rot(G(caja(.9, .17, .66, c, 0, 0, 0, .02), caja(.86, .11, .64, H, .05, 0, .02, .005)), 0, r))); g.children.forEach((x, i) => { x.position.y = [.1, .28, .46][i]; }); }
    else if (k === 'mando') { const m = G(caja(.8, .34, .16, V, 0, 0, 0, .06), rot(caja(.24, .42, .16, V, -.36, -.14, 0, .06), 0, 0, -.35), rot(caja(.24, .42, .16, V, .36, -.14, 0, .06), 0, 0, .35), caja(.2, .06, .05, N, -.24, .04, .09), caja(.06, .2, .05, N, -.24, .04, .09), tubo(.045, .045, .06, R, .2, 0, .09).rotateX(1.57), tubo(.045, .045, .06, A, .3, .08, .09).rotateX(1.57), esfera(.07, N, -.09, -.1, .08), esfera(.07, N, .09, -.1, .08)); m.position.y = .4; g.add(m); }
    else if (k === 'polo') g.add(prisma([[-.26, 0], [.26, 0], [.28, .5], [.44, .36], [.56, .54], [.26, .84], [.12, .86], [0, .76], [-.12, .86], [-.26, .84], [-.56, .54], [-.44, .36], [-.28, .5]], .2, R, 0, 0, 0), prisma(chispa(.05), .04, H, 0, .42, .12, .008));
    else if (k === 'pantalla') { g.add(caja(1.1, .7, .1, N, 0, .5, 0, .04), caja(1, .6, .04, V, 0, .5, .05, .01), prisma([[-.12, -.15], [.16, 0], [-.12, .15]], .05, H, 0, .5, .08, .01), caja(.4, .06, .24, N, 0, .05, 0), caja(.08, .14, .06, N, 0, .12, 0)); }
    else if (k === 'deuda') { g.add(esfera(.4, metal('#3a4247'), 0, .4, 0), caja(.24, .1, .24, N, 0, .8, 0)); for (let i = 0; i < 5; i++) g.add(rot(malla(new T.TorusGeometry(.1, .035, 8, 14), metal('#8d9a9b'), .1 + i * .15, .92 + Math.sin(i * .8) * .12, 0), 0, i % 2 ? 1.57 : 0)); }
    else if (k === 'megafono') g.add(rot(G(tubo(.12, .4, .6, R, 0, .1, 0), tubo(.42, .42, .06, H, 0, -.2, 0), tubo(.14, .14, .24, N, 0, .5, 0), rot(caja(.08, .3, .08, N, .2, .36, 0), 0, 0, 1)), -1.2, 0, .5)), g.children[0].position.set(0, .5, 0);
    else if (k === 'foco') g.add(malla(new T.SphereGeometry(.34, 18, 14), mat('#ffe98a', { emissive: '#ffc93c', emissiveIntensity: .7 }), 0, .66, 0, false), tubo(.17, .15, .24, metal('#8d9a9b'), 0, .24, 0), tubo(.08, .04, .08, N, 0, .08, 0));
    else if (k === 'engranaje') { const e = G(tubo(.3, .3, .2, metal('#8d9a9b'), 0, 0, 0), tubo(.13, .13, .24, N, 0, 0, 0)); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; e.add(rot(caja(.17, .2, .16, metal('#8d9a9b'), Math.cos(t) * .36, 0, Math.sin(t) * .36), 0, -t)); } e.rotation.x = 1.57; e.position.y = .46; g.add(e); }
    else if (k === 'papel') { g.add(caja(.62, .84, .05, H, 0, .44, 0, .01)); for (let i = 0; i < 4; i++) g.add(caja(i ? .42 : .26, .05, .02, N, i ? 0 : -.08, .7 - i * .13, .035, .005)); g.add(tubo(.12, .12, .03, R, .14, .16, .035).rotateX(1.57)); }
    else if (k === 'tarjeta') g.add(caja(.96, .6, .05, V, 0, .4, 0, .02), caja(.96, .12, .02, N, 0, .56, -.03, .005), caja(.16, .12, .03, oro(), -.28, .44, .03), caja(.5, .05, .02, H, -.1, .24, .035, .005));
    else if (k === 'casco') { const c = malla(new T.SphereGeometry(.42, 20, 10, 0, 6.3, 0, 1.57), A, 0, .16, 0, false); g.add(c, tubo(.5, .5, .06, A, 0, .16, .04), caja(.12, .1, .7, '#e0a91f', 0, .56, 0)); }
    else if (k === 'lote') g.add(...cajaC(.9, .66, .76));
    else if (k === 'figura') { const p = mat('#bff2ea', { transparent: true, opacity: .28, roughness: .1 }); g.add(caja(.7, .95, .08, R, 0, .48, -.2, .02), caja(.7, .12, .46, R, 0, .06, 0, .02), caja(.7, .16, .46, A, 0, .92, 0, .02)); const f = G(caja(.2, .24, .14, V, 0, .5, 0, .02), caja(.13, .13, .12, H, 0, .69, 0, .02), caja(.08, .26, .1, N, -.06, .25, 0, .02), caja(.08, .26, .1, N, .06, .25, 0, .02), rot(caja(.07, .26, .08, H, -.17, .52, 0, .02), 0, 0, -.5), rot(caja(.07, .26, .08, H, .17, .52, 0, .02), 0, 0, .5)); g.add(f); const v = new T.Mesh(new T.BoxGeometry(.68, .72, .4), p); g.add(vivo(v, 'plastico', 0, .48, .02)); }
    else if (k === 'fuerte') { g.add(caja(.86, .86, .7, metal('#3f6f74'), 0, .5, -.05, .05), caja(.16, .1, .5, N, -.28, .04, 0), caja(.16, .1, .5, N, .28, .04, 0)); const p = G(caja(.72, .72, .09, V, .36, 0, 0, .03), tubo(.13, .13, .06, oro(), .4, 0, .07).rotateX(1.57), caja(.3, .04, .04, H, .4, 0, .11, .005), caja(.04, .3, .04, H, .4, 0, .11, .005)); g.add(caja(.7, .7, .04, N, 0, .5, .3), vivo(p, 'puerta', -.36, .5, .34)); }
    else if (k === 'maletin') { const C = '#5a35b8'; g.add(caja(.96, .5, .4, C, 0, .27, 0, .07), caja(.99, .06, .43, '#3c2189', 0, .46, 0, .02)); const t = G(caja(.96, .16, .4, C, 0, .08, .2, .06), caja(.16, .12, .05, oro(), -.26, .02, .41, .015), caja(.16, .12, .05, oro(), .26, .02, .41, .015), rot(malla(new T.TorusGeometry(.15, .035, 10, 18, Math.PI), oro(), 0, .14, .2), 0, 0, 0)); g.add(vivo(t, 'tapa', 0, .5, -.2)); }
    else if (k === 'tienda') { g.add(caja(1, .62, .7, H, 0, .33, 0, .05), caja(1.06, .08, .76, '#35509c', 0, .05, 0, .03), caja(.44, .3, .04, '#8fd8f5', -.2, .36, .35, .02), caja(.24, .44, .04, '#35509c', .28, .29, .35, .03), esfera(.025, oro(), .2, .29, .39), caja(.56, .18, .08, '#5a35b8', 0, .96, .1, .04)); for (let i = 0; i < 6; i++) g.add(rot(caja(.18, .05, .42, i % 2 ? H : R, -.45 + i * .18, .72, .32, .02), .42)); }
    else if (k === 'maceta') { g.add(tubo(.34, .24, .4, R, 0, .2, 0), tubo(.38, .38, .08, R, 0, .4, 0), tubo(.32, .32, .04, '#4a2c1c', 0, .44, 0)); const p = G(tubo(.035, .045, .7, '#4c9a3f', 0, .35, 0, 8)); for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1; p.add(rot(prisma([[0, -.04], [.2, .06], [.36, .02], [.2, -.08]], .04, '#6cc24a', 0, .16 + i * .12, 0, .008), 0, i * 1.3, .35)); } p.add(tubo(.13, .13, .04, oro(), 0, .78, 0).rotateX(1.57)); g.add(vivo(p, 'planta', 0, .44, 0)); }
    else g.add(prisma([[-.34, 0], [.34, 0], [.4, .7], [-.4, .7]], .36, R, 0, 0, 0), malla(new T.TorusGeometry(.17, .03, 8, 16, Math.PI), N, 0, .7, .1), malla(new T.TorusGeometry(.17, .03, 8, 16, Math.PI), N, 0, .7, -.1), prisma(chispa(.06), .04, H, 0, .34, .2, .008));
    return g;
  }
  const OBJ = { Comida: 'comida', Alimentación: 'comida', Transporte: 'combi', Casa: 'casa', Alquiler: 'casa', Salud: 'salud', Estudios: 'libro', Diversión: 'mando', Ropa: 'polo', Suscripciones: 'pantalla', Deudas: 'deuda', Mercadería: 'lote', Publicidad: 'megafono', Servicios: 'foco', Personal: 'casco', Equipos: 'engranaje', Impuestos: 'papel', 'Bancos y comisiones': 'tarjeta' };

  const CARGA = { mercaderia: 'lote', deposito: 'fuerte', fondo: 'maceta', negocio: 'tienda', capital: 'maletin' };
  function dron(tipo) {
    const c = { mercaderia: '#e23f2e', deposito: '#1fa39a', fondo: '#f2b024', negocio: '#35509c', capital: '#5a35b8' }[tipo] || '#1fa39a', H = '#f3f2ea', N = '#1d2a30';
    const g = G(caja(.42, .2, .4, c, 0, 0, 0, .05), caja(.3, .1, .28, H, 0, .12, 0, .03), caja(.26, .09, .06, N, 0, .01, .2), esfera(.035, luz('#ffe98a'), -.06, .01, .235), esfera(.035, luz('#ffe98a'), .06, .01, .235), tubo(.02, .02, .2, N, -.1, -.16, 0, 6), tubo(.02, .02, .2, N, .1, -.16, 0, 6));
    for (const s of [1, -1]) for (const z of [.2, -.2]) { g.add(rot(caja(.3, .045, .07, N, .3 * s, .07, z * .9), 0, -.4 * s * Math.sign(z)), tubo(.045, .05, .1, metal('#8d9a9b'), .44 * s, .1, z * 1.4, 10)); const h = G(caja(.36, .012, .045, H, 0, 0, 0, .004)); g.add(vivo(h, 'helice', .44 * s, .165, z * 1.4)); }
    const cg = G(objeto(CARGA[tipo] || 'lote')); cg.children[0].scale.setScalar(.42); cg.children[0].position.y = -.4; g.add(vivo(cg, 'carga', 0, -.2, 0)); return fusionar(g);
  }

  return { TROFEOS: ['estrella', 'medalla', 'corona', 'robot'], OBJ, CARGA, filo, usar(t) { T = t; }, toon, bloque, placa, contorno, mat, metal, oro, luz, lin, malla, prisma, caja, tubo, cono, bola, esfera, rot, G, vivo, chispa, fusionar, quemada, trofeo: id => guardada('T' + id, () => trofeo(id)), enemigo: id => guardada('E' + id, () => ['hormigol', 'gotera', 'antojo', 'cuoton'].includes(id) ? enemigo(id) : monstruo(id)), objeto: k => guardada('O' + k, () => objeto(k)), dron: t => guardada('D' + t, () => dron(t)) };
})();
