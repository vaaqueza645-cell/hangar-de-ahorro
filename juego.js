{
  const L = Logica, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = v => { const n = Math.round((Number(v) || 0) * 100) / 100, a = Math.abs(n); return (n < 0 ? '−' : '') + 'S/ ' + a.toLocaleString('en-US', { minimumFractionDigits: a % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
  const hoy = () => L.aFecha(new Date()), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const nomMes = m => new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric' }).format(L.deFecha(m + '-01'));
  const nomDia = f => f === hoy() ? 'Hoy' : f === L.sumar(hoy(), -1) ? 'Ayer' : new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }).format(L.deFecha(f)).replace(/^./, c => c.toUpperCase());
  const CAT = {
    personal: { gasto: ['Comida', 'Transporte', 'Casa', 'Servicios', 'Salud', 'Estudios', 'Diversión', 'Ropa', 'Suscripciones', 'Deudas', 'Impuestos', 'Otros'], ingreso: ['Sueldo', 'Retiro de la empresa', 'Regalo', 'Otros ingresos'] },
    empresa: { gasto: ['Mercadería', 'Transporte', 'Alimentación', 'Publicidad', 'Servicios', 'Personal', 'Alquiler', 'Equipos', 'Impuestos', 'Bancos y comisiones', 'Otros'], ingreso: ['Ventas', 'Otros ingresos'] },
  };
  const ICONO = {
    corazon: 'M14 2 4.500 13.500H11L9.500 22 19.500 10H13Z',
    botas: 'M7 2h7v10l6 3.4V20H5v-5l2-3ZM5 21h15v2H5Z',
    guantes: 'M6 11V6.5a2 2 0 0 1 3.4-1.4A2 2 0 0 1 13 4.7a2 2 0 0 1 3.4 1A2 2 0 0 1 19 7.6V13a5 5 0 0 1-2 4H9l-5-4.6A1.7 1.7 0 0 1 6 11Zm3 7.4h8V22H9Z',
    casco: 'M12 2l1.6 4A8.5 8.5 0 0 1 20.500 14v6h-5v-5h-7v5h-5v-6a8.500 8.500 0 0 1 6.900-8Z',
    hombros: 'M2 15a8 8 0 0 1 9-8v9H2Zm11-8a8 8 0 0 1 9 8v1h-9ZM4 18h7v2H4Zm9 0h7v2h-7Z',
    armadura: 'M4 4l5-1.500a3.200 3.200 0 0 0 6 0L20 4l1 6-2 2v7l-7 3-7-3v-7l-2-2Zm7 6v2H9v2h2v2h2v-2h2v-2h-2v-2Z',
    alas: 'M11 8v11C6 18 2.500 13 1.500 5 6 5 9.500 6 11 8Zm2 0c1.500-2 5-3 9.500-3-1 8-4.500 13-9.500 14Z',
    sol: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10ZM11 1h2v4h-2Zm0 18h2v4h-2ZM1 11h4v2H1Zm18 0h4v2h-4ZM4.900 3.500l2.800 2.800-1.400 1.400-2.800-2.800Zm12.800 12.800 2.800 2.800-1.400 1.400-2.800-2.800ZM19.100 3.500l1.400 1.400-2.800 2.800-1.400-1.400ZM6.300 16.300l1.400 1.400-2.800 2.800-1.400-1.400Z',
  };
  const equis = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', check = '<svg viewBox="0 0 24 24"><path d="M5 13l4.5 4.5L19 7"/></svg>';

  let cfg = null, movs = [], invs = [], progs = [], ultimoAtaque = '', E = null, tab = 'hangar', cuenta = 'personal', verMes = hoy().slice(0, 7), peleando = false, bd = null, tipoBD = '', ob = null, congela = false, dia = hoy();

  /* ---------- Datos ---------- */
  // Tres formas de guardar con la misma interfaz: base del artifact, este equipo (al abrir el archivo) y ejemplo.
  function bdMemoria(clave, inicial) {
    let d = inicial || {}; const oy = [];
    const lee = () => { let t = null; try { t = localStorage.getItem(clave); return JSON.parse(t) || {}; } catch { if (t) try { localStorage.setItem(clave + '-danado', t); } catch {} return {}; } };
    if (clave) { d = lee(); addEventListener('storage', e => { if (e.key === clave) { d = lee(); oy.forEach(f => f()); } }); }
    // Primero se guarda y recién después se muestra: si el celular no deja guardar, no se finge que quedó anotado.
    const cambia = f => { const antes = d; d = { ...d }; f(); if (clave) try { localStorage.setItem(clave, JSON.stringify(d)); } catch (e) { d = antes; throw e; } oy.forEach(f => f()); };
    const mezcla = (a, b) => { const r = { ...a }; for (const k in b) r[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? mezcla(r[k] || {}, b[k]) : b[k]; return r; };
    return {
      escuchar(cb) { const f = () => cb({ cfg: d['config/jugador'] || null, movs: Object.keys(d).filter(k => k.startsWith('movimientos/')).map(k => ({ id: k.slice(12), ...d[k] })), invs: Object.keys(d).filter(k => k.startsWith('inversiones/')).map(k => ({ id: k.slice(12), ...d[k] })), progs: Object.keys(d).filter(k => k.startsWith('programados/')).map(k => ({ id: k.slice(12), ...d[k] })) }); oy.push(f); f(); },
      async set(p, v) { cambia(() => { d[p] = v; }); }, async update(p, v) { cambia(() => { d[p] = mezcla(d[p] || {}, v); }); }, async borrar(p) { cambia(() => { delete d[p]; }); },
      todo: () => ({ ...d }), async traer(n) { cambia(() => { d = n; }); },
    };
  }
  function bdNube(db) {
    return {
      escuchar(cb, falla) {
        const est = { cfg: undefined, movs: {}, invs: undefined, progs: undefined }, partes = [], h = hoy(); // medio año por consulta: cada una trae hasta 1000 anotaciones
        for (let m = '2026-07'; m <= h.slice(0, 7); m = L.mesMas(m, 6)) partes.push([m, L.mesMas(m, 5)]);
        const reloj = setTimeout(() => falla('lento'), 10000); let listo = false;
        const ver = () => { if (est.cfg === undefined || est.invs === undefined || est.progs === undefined || partes.some(p => !est.movs[p[0]])) return; clearTimeout(reloj); listo = true; cb({ cfg: est.cfg, movs: Object.values(est.movs).flat(), invs: est.invs, progs: est.progs }); };
        const mal = e => { clearTimeout(reloj); falla(e.code); }, docs = s => s.docs.map(d => ({ id: d.id, ...d.data() }));
        // Una copia vieja vacía no significa que no haya datos: se espera la respuesta de verdad.
        db.doc('config/jugador').onSnapshot(s => { if (!s.exists && s.metadata.fromCache) return; est.cfg = s.exists ? s.data() : null; ver(); }, mal);
        db.collection('inversiones').limit(500).onSnapshot(s => { if (s.empty && s.metadata.fromCache && !listo) return; est.invs = docs(s); ver(); }, mal);
        db.collection('programados').limit(500).onSnapshot(s => { if (s.empty && s.metadata.fromCache && !listo) return; est.progs = docs(s); ver(); }, mal);
        partes.forEach(([a, b]) => db.collection('movimientos').where('mes', '>=', a).where('mes', '<=', b).limit(1000).onSnapshot(s => { if (s.empty && s.metadata.fromCache && !listo) return; est.movs[a] = docs(s); ver(); }, mal));
      },
      set: (p, v) => db.doc(p).set(v), update: (p, v) => db.doc(p).update(v), borrar: p => db.doc(p).delete(),
    };
  }
  function ejemplo() {
    const h = hoy(), d = {}, m = n => L.sumar(h, -n), ini = L.mesMas(h.slice(0, 7), -1) + '-01'; let i = 0;
    const p = { personal: 1200, empresa: 0, ahorro: 400 };
    d['config/jugador'] = { caja: { inicial: 2140, desde: ini + 'T00:00:00.000Z', dia: ini }, inicio: ini, sonido: true, metaId: 'm1', ventas: { [ini.slice(0, 7)]: { bronce: 150, plata: 400, oro: 800, diamante: 1500 } }, metas: { m1: { nombre: 'Moto usada', precio: 3500, previo: 0, robot: 'Kusi', inicio: ini }, m2: { nombre: 'Audífonos', precio: 180, previo: 0, lado: true, nivel: 'chica', inicio: ini } }, planes: { [ini.slice(0, 7)]: p } };
    const M = (n, tipo, cuenta, monto, categoria, detalle, x = {}) => { const f = m(n) < ini ? ini : m(n); d['movimientos/e' + i++] = { tipo, cuenta, monto, categoria, detalle, fecha: f, mes: f.slice(0, 7), creado: f + 'T' + (10 + i % 10) + ':00:00Z', ...x }; };
    [[26, 420], [18, 300], [9, 380], [3, 260], [1, 90]].forEach(([n, v]) => M(n, 'ahorro', 'personal', v, 'Ahorro', 'Para la meta', { metaId: 'm1', golpe: 1.2 }));
    M(27, 'ingreso', 'personal', 2600, 'Retiro de la empresa', 'Mi sueldo del mes'); M(0, 'gasto', 'personal', 14, 'Comida', 'Almuerzo', { gusto: false }); M(1, 'gasto', 'personal', 32, 'Diversión', 'Cine', { gusto: true }); M(2, 'gasto', 'personal', 6, 'Transporte', 'Bus', { gusto: false }); M(3, 'gasto', 'personal', 95, 'Comida', 'Mercado', { gusto: false }); M(4, 'ahorro', 'personal', 70, 'Ahorro', 'Para Audífonos', { metaId: 'm2', golpe: 1 }); [[22, 45, 'Llavero'], [15, 120, 'Robot armado'], [11, 60, 'Figura chica'], [4, 180, 'Figura vendida']].forEach(([n, v, t]) => M(n, 'ingreso', 'empresa', v, 'Ventas', t)); M(5, 'gasto', 'empresa', 25, 'Transporte', 'Entrega');
    d['inversiones/a'] = { tipo: 'mercaderia', nombre: 'Lote de figuras', monto: 900, unidades: 6, vendidas: 2, ganancia: 210, fecha: m(20) }; d['inversiones/b'] = { tipo: 'deposito', nombre: 'Depósito a plazo', monto: 1000, tasa: 4.5, plazo: 180, fecha: m(60) };
    const P = (id, nombre, monto, categoria, dias, cuenta = 'personal') => { d['programados/' + id] = { nombre, monto, categoria, cuenta, cada: 'mes', fecha: L.sumar(h, dias), creado: h }; };
    P('p1', 'Alquiler', 450, 'Casa', 5); P('p2', 'Recibo de luz', 62, 'Servicios', -1); P('p3', 'Streaming', 25, 'Suscripciones', 11); M(2, 'aparte', 'personal', 200, 'Casa', 'Alquiler', { prog: 'p1', periodo: L.sumar(h, 5).slice(0, 7) });
    return d;
  }
  async function escribir(f) { try { await f(); return true; } catch (e) { tostada(e?.code === 'quota_exceeded' ? 'Ya no queda espacio para guardar más.' : tipoBD === 'nube' ? 'No se pudo guardar. Revisa tu conexión e inténtalo otra vez.' : 'No se pudo guardar en este equipo. Libera espacio e inténtalo otra vez.'); return false; } }
  const nuevoId = f => f + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

  /* ---------- Sonido ---------- */
  const azar = (a, b) => a + Math.random() * (b - a);
  let ac; const nota = (f, t, d, tipo = 'square', v = .05, a = f) => { if (cfg?.sonido === false) return; try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(a, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); } catch {} };
  const son = { moneda() { nota(880, 0, .08); nota(1320, .07, .16); }, golpe() { nota(190, 0, .28, 'sawtooth', .12, 40); nota(90, .02, .35, 'square', .09, 30); }, pieza() { [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .09, .2, 'triangle', .11)); }, mal() { nota(220, 0, .2, 'sawtooth', .05, 110); }, toque() { nota(420, 0, .07, 'triangle', .07, 620); } };
  Object.assign(son, {
    paso() { nota(110, 0, .14, 'sine', .2, 45); }, pop() { nota(300, 0, .12, 'triangle', .1, 900); }, sale() { nota(500, 0, .2, 'sine', .06, 160); }, bien() { nota(660, 0, .1, 'triangle', .1); nota(990, .09, .2, 'triangle', .1); }, meh() { nota(330, 0, .16, 'triangle', .09, 280); nota(250, .15, .26, 'triangle', .09, 180); }, lata() { nota(700, 0, .1, 'square', .04, 260); nota(180, .02, .16, 'triangle', .1, 90); },
    motor() { nota(70, 0, .8, 'sawtooth', .045, 170); }, zen() { [262, 392, 523].forEach((f, i) => nota(f, i * .22, 1.4, 'sine', .07)); }, carga() { nota(120, 0, .6, 'sawtooth', .05, 900); nota(240, .05, .55, 'triangle', .06, 1500); }, rayo() { nota(1400, 0, .6, 'sawtooth', .08, 90); nota(90, 0, .6, 'square', .09, 40); }, choque() { nota(150, 0, .4, 'sawtooth', .14, 28); nota(60, 0, .5, 'sine', .25, 30); nota(900, 0, .09, 'square', .05, 200); vibra([70, 30, 60]); },
    cae() { nota(600, 0, .8, 'triangle', .09, 70); }, soldar() { nota(azar(1500, 2600), 0, .05, 'square', .025); }, alarma() { for (let i = 0; i < 4; i++) { nota(740, i * .32, .15, 'square', .035); nota(520, i * .32 + .16, .15, 'square', .035); } }, fanfarria() { [[523, 0], [523, .13], [523, .26], [784, .4], [659, .62], [784, .76], [1047, .9]].forEach(([f, t]) => { nota(f, t, .26, 'square', .05); nota(f / 2, t, .26, 'triangle', .08); }); },
  });
  Object.assign(son, {
    risa() { [880, 1040, 930, 1170].forEach((f, i) => nota(f, i * .09, .09, 'sine', .1, f * 1.15)); }, come() { nota(260, 0, .07, 'square', .05, 120); nota(190, .06, .07, 'triangle', .1, 90); }, estrella() { nota(1200, 0, .16, 'triangle', .07, 2300); nota(1800, .03, .14, 'sine', .05, 900); },
    cargaGrande() { nota(80, 0, 1.6, 'sawtooth', .05, 720); nota(160, .1, 1.5, 'triangle', .07, 1400); [0, .3, .6, .85, 1.05, 1.2, 1.32].forEach((t, i) => nota(520 + i * 110, t, .1, 'sine', .07)); }, estalla() { nota(180, 0, .9, 'sawtooth', .14, 26); nota(70, 0, 1, 'sine', .28, 28); nota(1300, 0, .25, 'square', .04, 180); [1568, 2093, 2637].forEach((f, i) => nota(f, .12 + i * .08, .5, 'sine', .04)); vibra([90, 30, 120]); },
    evoluciona() { [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => { nota(f, i * .2, .5, 'triangle', .08); nota(f * 1.5, i * .2 + .05, .4, 'sine', .04); }); },
  });
  Object.assign(son, {
    zas() { nota(2600, 0, .16, 'sawtooth', .06, 320); nota(900, .02, .18, 'triangle', .09, 2400); }, tierra() { nota(70, 0, 1.1, 'sawtooth', .16, 24); nota(48, .05, 1.2, 'square', .1, 22); for (let i = 0; i < 6; i++) nota(azar(90, 200), .1 + i * .1, .12, 'triangle', .1, 40); }, grito() { nota(900, 0, .55, 'sawtooth', .05, 1900); nota(1350, .08, .5, 'triangle', .07, 2500); nota(1900, .4, .4, 'sawtooth', .035, 700); }, rugido() { nota(130, 0, .7, 'sawtooth', .1, 52); nota(97, .05, .7, 'square', .06, 40); },
  });
  Object.assign(son, { chin() { nota(2093, 0, .5, 'triangle', .09); nota(3136, .02, .6, 'sine', .06); nota(1568, .09, .5, 'triangle', .07); nota(150, 0, .08, 'square', .06, 70); }, cajon() { nota(130, 0, .14, 'triangle', .16, 55); nota(1900, .03, .3, 'sine', .035); } });
  const vibra = p => { try { navigator.vibrate?.(p); } catch {} };

  /* ---------- Mensajes ---------- */
  let tG, tT;
  function globo(t) { const g = $('#globo'); g.textContent = t; g.classList.add('ver'); clearTimeout(tG); tG = setTimeout(() => g.classList.remove('ver'), 3600); }
  function tostada(t, accion, fn) { const b = $('#tostada'); b.textContent = t; if (accion) { const x = document.createElement('button'); x.type = 'button'; x.textContent = accion; x.onclick = () => { b.classList.remove('ver'); fn(); }; b.append(x); } (($('#hoja').open ? $('#hoja') : document.body)).append(b); b.classList.add('ver'); clearTimeout(tT); tT = setTimeout(() => b.classList.remove('ver'), accion ? 6000 : 3200); }

  /* ---------- Pintar ---------- */
  function datosEscena(e = E) {
    return { caja: e.caja && { total: e.caja.total }, trofeos: e.ventas.lista.slice(-8).map(v => v.trofeo), tono: Object.values(cfg.metas || {}).filter(m => m.fin && !m.lado).length, piezas: e.piezas, averiada: e.averiada, enemigo: e.enemigo.id, vencido: e.enemigo.vencido, sueltas: e.sueltas, pct: e.crece, avance: Number(e.hoy.slice(8)) / L.diasMes(e.mes), drones: e.inversiones.filter(i => i.v.activa).map(i => i.tipo),
      monstruos: e.monstruos.filter(m => m.faltan <= 15).slice(0, 3).map(m => ({ id: m.bicho, tam: Math.round(m.tam * 100) / 100, cerca: Math.round((1 - Math.max(0, m.faltan) / 15) * 100) / 100, furia: m.faltan < 0 })) };
  }
  // Pantalla completa: el panel baja y la cámara abre el encuadre al mismo tiempo
  function grande(v, otra) { const a = $('#app'); a.classList.toggle('peleando', v); if (otra) a.classList.toggle(otra, v); if (!v && innerWidth < 900) Escena.marco($('#panel').offsetTop + 22, 420); }
  // Cortina del hangar: baja, cambia lo que hay detrás y sube
  async function telon(f) { const c = $('#telon'); if (quieto) return f(); c.hidden = false; await c.animate([{ transform: 'translateY(-102%)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'forwards' }).finished; son.toque(); f(); await new Promise(r => setTimeout(r, 90)); await c.animate([{ transform: 'none' }, { transform: 'translateY(-102%)' }], { duration: 340, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' }).finished; c.hidden = true; }
  // Iconos 3D de cada categoría, dibujados con los mismos objetos de las escenas
  const OBJ = { Ventas: 'figura', Ahorro: 'fuerte', 'Retiro de ahorro': 'fuerte', 'Otros ingresos': 'fuerte', Sueldo: 'fuerte' }, deCat = c => 'o:' + (Modelos.OBJ[c] || OBJ[c] || 'bolsa');
  const ico = id => { const f = Escena.foto(id, '#c9d6cd'); return f ? `<span class="ico"><img src="${f}" alt=""></span>` : ''; };
  function calentar() { const l = [...new Set([...CAT.personal.gasto, ...CAT.empresa.gasto, ...CAT.personal.ingreso, ...CAT.empresa.ingreso].map(deCat))], q = () => { if (!l.length) return; if (!peleando) Escena.foto(l.shift(), '#c9d6cd'); setTimeout(q, 70); }; setTimeout(q, 2600); }
  const medidor = (v, de, mal) => `<div class="medidor ${mal ? 'mal' : ''}"><i style="width:${Math.max(0, Math.min(100, v / Math.max(.01, de) * 100)).toFixed(1)}%"></i></div>`;
  function pintar() {
    if (!cfg || ob) return; E = L.calcular(cfg, movs, invs, hoy(), progs); if (congela) return;
    $('#nNivel').textContent = E.nivel; $('#nRango').textContent = E.rango; $('#nXp').style.width = E.xpVa / E.xpPide * 100 + '%'; $('#btnNivel').setAttribute('aria-label', `Nivel ${E.nivel}, ${E.rango}. Ver misiones`);
    $('#racha').textContent = E.racha > 1 ? `Racha: ${E.racha} días` : '';
    Escena.poner(datosEscena()); pHangar(); pCuentas(); pMisiones(); pInversiones(); mueveMedidores();
  }
  // Las barras y los números viajan desde su valor anterior
  const antesV = {};
  function mueveMedidores() {
    if (quieto) return; $$('.tab').forEach(s => { s.querySelectorAll('.medidor>i').forEach((i, n) => { const k = s.id + n + (s.id === 't-cuentas' ? cuenta + verMes : ''), w = i.style.width; if (antesV[k] && antesV[k] !== w) { i.style.width = antesV[k]; i.offsetWidth; i.style.width = w; } antesV[k] = w; }); s.querySelectorAll('[data-n]').forEach(e => { const k = s.id + e.dataset.k, b = Number(e.dataset.n), a = antesV[k]; antesV[k] = b; if (a !== undefined && a !== b && !s.hidden) contar(e, a, b, 700); }); });
  }
  function contar(e, a, b, ms, f = S) { const t0 = performance.now(), id = e.cuenta = {}; const q = t => { if (e.cuenta !== id || !e.isConnected) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)), z = 1 - Math.pow(1 - k, 3); e.textContent = f(k < 1 ? Math.round(a + (b - a) * z) : b); if (k < 1) requestAnimationFrame(q); }; e.textContent = f(quieto ? b : a); if (!quieto) { requestAnimationFrame(q); setTimeout(() => { if (e.cuenta === id) e.textContent = f(b); }, ms + 200); } }

  /* ---------- Cada acción tiene su escena ---------- */
  const visto = async f => { for (let i = 0; i < 40 && !f(); i++) await new Promise(r => setTimeout(r, 50)); };
  // Guarda primero y actúa después: si cierras a la mitad, el dato ya está anotado.
  async function conObra(guardar, listo, escena) {
    if (peleando) return false; const antes = E; congela = true; peleando = true; const bien = await escribir(guardar); if (bien) await visto(listo); const t = tab, y = $('#panel').scrollTop, o = bien && escena(antes);
    if (o && Escena.lista && !quieto && cfg.animaciones !== false) {
      cerrar(); $('#tostada').classList.remove('ver'); grande(true); $('#obra').hidden = false; Escena.activar(true); const sube = E.nivel > antes.nivel;
      try { rotulo(o); await Escena.actuar(o.obra, { d: datosEscena(), ...o.con }, !sube && !o.extra?.length); for (const [i, x] of (o.extra || []).entries()) { rotulo(x); await Escena.actuar(x.obra, x.con, !sube && i === o.extra.length - 1); } if (sube) { rotulo({ titulo: 'Subiste de nivel', texto: `Nivel ${E.nivel}`, sub: E.rango === antes.rango ? `+${E.xp - antes.xp} puntos` : `Ahora eres ${E.rango.toLowerCase()}`, clase: 'oro' }); await Escena.actuar('nivel'); } } catch (e) { console.error(e); }
      $('#obra').hidden = true; grande(false); congela = peleando = false; ir(t); pintar(); $('#panel').scrollTop = y;
    } else { congela = peleando = false; pintar(); if (o && o.avisa) { cerrar(); tostada(o.avisa); } }
    if (bien && o?.luego) globo(o.luego); return bien;
  }
  function rotulo({ titulo, monto, signo = '', texto = '', sub = '', clase = '' }) { const o = $('#obra'); o.className = clase; o.offsetWidth; o.classList.add('pulso'); $('#oTit').textContent = titulo; $('#oSub').textContent = sub; if (monto) contar($('#oMonto'), 0, monto, 900, v => signo + S(v)); else { $('#oMonto').cuenta = null; $('#oMonto').textContent = texto; } }

  function pHangar() {
    const r = esc(E.meta.robot || 'Tu robot'), sig = E.piezas[E.ganadas], libre = E.libreHoy, comp = E.falta <= .005;
    $('#t-hangar').innerHTML = `
      ${E.caja?.rojo > .005 ? tarjetaCaja() : ''}
      ${E.dano > .005 ? `<div class="alerta"><p><strong>${r} está lastimado.</strong> Te pasaste de tu límite${E.sueltas && !(E.caja?.rojo > E.dano) ? ` y ${E.sueltas === 1 ? 'se le cayó una mejora' : `se le cayeron ${E.sueltas} mejoras`}` : ''}. Guarda ${S(E.dano)} para curarlo.</p><button class="btn" type="button" data-ac="guardar" data-v="${E.dano.toFixed(2)}">Curarlo ahora</button></div>` : ''}
      ${comp ? `<div class="vacio"><h2>${r} está completo</h2><p>Juntaste ${S(E.guardado)} para ${esc(E.meta.nombre)}. Ya puedes comprarlo.</p><button class="btn rojo" type="button" data-ac="nuevaMeta">Empezar otra meta</button></div>` : ''}
      ${E.caja?.rojo > .005 ? '' : tarjetaCaja()}
      <div class="bloque">
        <div class="hoy ${libre < 0 ? 'mal' : ''}"><p>${libre < 0 ? 'Hoy te pasaste por' : 'Hoy puedes gastar'}<span class="num" data-k="libre" data-n="${Math.abs(Math.round(libre * 10) / 10)}">${S(Math.abs(Math.round(libre * 10) / 10))}</span></p><p class="suave" style="text-align:end">Quedan ${S(Math.max(0, E.limite - E.usado - E.reserva))}<br>para ${E.restan} ${E.restan === 1 ? 'día' : 'días'}</p></div>
        ${medidor(E.usado, E.limite, E.usado > E.limite)}
        ${E.topeCaja && !(E.caja.rojo > .005) ? `<p class="suave">Tu límite te deja más, pero en tu caja ${E.caja.libre > .005 ? `solo hay ${S(E.caja.libre)} libres` : 'no queda dinero libre'}.</p>` : ''}
        ${E.reserva > 0 ? `<p class="suave">Ya separé ${S(E.reserva)} de tu límite para tus gastos programados.</p>` : ''}
      </div>
      ${comp ? '' : `<button class="btn rojo ancho" type="button" data-ac="guardar">Guardar dinero y atacar</button>`}
      ${tarjetaVentas()}
      <div class="bloque"><h2>Tus metas</h2><ul class="metas">${['chica', 'mediana', 'grande'].map(filaMeta).join('')}</ul>${E.guardado > 0 || E.metas.some(m => m.guardado > 0) ? '<button class="liga" type="button" data-ac="retirar" style="justify-self:start">Saqué dinero de un ahorro</button>' : ''}</div>
      <div class="bloque"><h2>Así va ${r}</h2>
        <p class="etapa"><strong>${etapa()}</strong><span class="suave">${E.ganadas} de 8 mejoras</span></p>
        <div class="piezas">${E.piezas.map(p => `<button type="button" class="${p.estado}" data-pieza="${p.id}" aria-label="${p.nombre}: ${textoPieza(p)}"><svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${ICONO[p.id]}"/></svg></button>`).join('')}</div>
        ${sig ? `<p><strong>Para crecer: ${sig.nombre.toLowerCase()}.</strong> Te faltan ${S(E.paraCrecer)} y aprende un ataque nuevo: ${ataqueDe(sig.id).nombre}.</p>${medidor(E.tramo, 1)}` : ''}
        <button class="btn claro" type="button" data-ac="ataques">Ver sus ataques (${sabe().length} de 9)</button>
      </div>
      ${E.monstruos.some(m => m.faltan <= 7) ? `<div class="bloque"><div class="fila sep"><h2>Monstruos cerca</h2><button class="liga" type="button" data-tab="misiones">Ver todos</button></div><ul class="monstruos">${E.monstruos.filter(m => m.faltan <= 7).slice(0, 2).map(tarjeta).join('')}</ul></div>` : !progs.length ? `<div class="bloque"><h2>¿Tienes pagos fijos?</h2><p>Programa tu alquiler, recibos o cuotas. Cada uno será un monstruo que se acerca hasta que lo pagues.</p><button class="btn claro" type="button" data-ac="programar">Programar un gasto</button></div>` : ''}
      <div class="bloque"><h2>Lo que veo en tus cuentas</h2><ul class="dichos">${L.consejos(E, S).map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>`;
  }
  /* ---------- Caja registradora ---------- */
  function tarjetaCaja(corta) {
    const c = E.caja; if (!c) return corta ? '' : `<div class="caja nueva">${retrato('o:registradora', '', CREMA)}<div><h2>Abre tu caja registradora</h2><p>Todo lo que ganes entrará ahí y todo lo que pagues saldrá de ahí. Así siempre sabes cuánto te queda.</p></div><button class="btn maiz" type="button" data-ac="caja">Abrir mi caja</button></div>`;
    return `<div class="caja ${c.total < 0 ? 'mal' : ''}">${retrato('o:registradora', '', CREMA)}<div><p>${c.total < 0 ? 'Tu caja está en rojo' : 'En tu caja hay'}</p><b class="num grande" data-k="caja" data-n="${c.total}">${S(c.total)}</b>${c.apartado > .005 && c.total >= 0 ? `<p>${S(Math.max(0, c.libre))} libres y ${S(c.apartado)} apartados</p>` : ''}</div>${c.total < 0 && !corta ? `<p>Pagaste más de lo que había${E.dano > .005 ? '' : ` y ${esc(E.meta.robot || 'Kusi')} se lastimó`}. Se recupera cuando anotes lo que entra.</p>` : ''}
      <div class="fila">${corta ? '' : `<button class="btn maiz" type="button" data-ac="entro">Entró</button><button class="btn claro" type="button" data-ac="pague">Pagué</button>`}<button class="${corta ? 'btn claro' : 'liga'}" type="button" data-ac="caja">Ver caja</button></div></div>`;
  }
  const CREMA = '#d8b45a';
  // Cuánto habría en la caja si se guarda lo que está escrito. Se actualiza mientras escribes.
  const PASO = '<p class="paso" id="fPaso" aria-live="polite" hidden></p>', pesoDe = m => E.caja ? L.pesoCaja(cfg.caja, m) : 0;
  function visorCaja(arma, viejo) {
    if (!E.caja || !$('#fPaso')) return; const p = $('#fPaso'), base = E.caja.total - (viejo ? pesoDe(viejo) : 0), ap = E.caja.apartado;
    const ve = () => {
      const v = L.leerMonto(val('fMonto')), m = arma(v > 0 ? v : 0); let t = '', mal = false; p.hidden = true; if (!m) return;
      if (m.tipo === 'ingreso' && m.categoria === L.INTERNO) t = 'Es pasar dinero de la empresa a ti: tu caja no cambia.';
      else if (m.tipo === 'aparte') t = m.monto > 0 ? `Se queda en tu caja, pero reservado. Quedarían ${S(Math.max(0, E.caja.libre - m.monto))} libres.` : `Tienes ${S(Math.max(0, E.caja.libre))} libres en tu caja.`;
      else if (!L.cuentaEnCaja(cfg.caja, m)) t = 'Es de antes de abrir o cuadrar tu caja, así que no cambia lo que hay.';
      else {
        const q = pesoDe(m), n = Math.round((base + q) * 100) / 100, entra = m.tipo === 'ingreso' || m.tipo === 'retiro'; mal = n < (m.tipo === 'ahorro' ? ap : 0) - .005;
        t = !(m.monto > 0) ? `En tu caja hay ${S(E.caja.total)}.` : m.tipo === 'ahorro' && mal ? `En tu caja solo hay ${S(Math.max(0, base - ap))} libres.` : entra ? `Entra a tu caja: ${n < 0 ? `aún faltarían ${S(-n)}` : `tendrías ${S(n)}`}.` : n < 0 ? `No alcanza: tu caja quedaría en rojo, con ${S(-n)} por reponer.` : `Sale de tu caja: quedarían ${S(n)}.${m.libera === undefined && n < ap - .005 ? ` Ojo, usarías ${S(ap - n)} de lo que apartaste.` : ''}`;
      }
      p.textContent = t; p.classList.toggle('mal', mal); p.hidden = false;
    };
    const f = hoja.querySelector('form'); f.addEventListener('input', ve); f.addEventListener('change', ve); ve();
  }
  const ahoraEs = () => new Date().toISOString();
  // Solo se anima la caja si de verdad cambió con esta anotación
  const conCaja = antes => E.caja && antes.caja && E.caja.total !== antes.caja.total ? { caja: E.caja.total } : {};
  // Si la caja sale del rojo, primero entra el dinero y después Kusi se cura
  function alivio(antes, o) {
    if (!(antes.herida > E.herida + .005) || !antes.piezas.some((p, i) => p.estado !== E.piezas[i].estado)) return o;
    const d = datosEscena(); return { ...o, con: { ...o.con, d: { ...d, piezas: antes.piezas, averiada: antes.averiada, sueltas: antes.sueltas } }, extra: [{ obra: 'reparar', con: { d }, titulo: `${E.meta.robot} se siente mejor`, texto: E.caja.rojo > .005 ? `Faltan ${S(E.caja.rojo)}` : 'Caja al día', clase: 'oro' }, ...(o.extra || [])], luego: E.herida > .005 ? o.luego : '¡Gracias! Ya me siento mejor.' };
  }
  const NIVEL = { chica: 'Meta chica', mediana: 'Meta mediana', grande: 'Meta grande' };
  function filaMeta(n) {
    const m = E.metas.find(x => x.nivel === n); if (!m) return `<li class="meta vacia"><div><b>${NIVEL[n]}</b><p class="suave">${n === 'chica' ? 'Algo que logres pronto' : 'Algo para unos meses'}</p></div><button class="btn claro" type="button" data-ac="metaLado" data-nivel="${n}" aria-label="Agregar ${NIVEL[n].toLowerCase()}">Agregar</button></li>`;
    const lista = m.falta <= .005, pct = m.pct > 0 && m.pct < 10 ? Math.floor(m.pct * 10) / 10 : Math.floor(m.pct), solo = E.metas.length < 2;
    return `<li class="meta ${n} ${lista ? 'lista' : ''}"><div class="fila sep"><div><small>${NIVEL[n]}</small><h3>${esc(m.nombre)}</h3></div><span class="num">${pct} %</span></div>${medidor(m.guardado, m.precio)}<p class="suave">${S(m.guardado)} de ${S(m.precio)}.${m.principal && E.finAprox ? ` Guardando ${S(L.planDe(cfg, E.mes).ahorro)} al mes${solo ? '' : ' solo aquí'}, llegas en ${nomMes(E.finAprox)}.` : ''}</p>
      <div class="fila">${lista ? (m.principal ? '' : `<button class="btn rojo" type="button" data-ac="metaHecha" data-meta="${esc(m.id)}">¡Ya lo compré!</button>`) : `<button class="btn claro" type="button" data-ac="guardar" data-meta="${esc(m.id)}">Guardar aquí</button>`}<button class="liga" type="button" data-ac="${m.principal ? 'ajustes' : 'metaLado'}" data-meta="${esc(m.id)}" aria-label="Editar ${esc(m.nombre)}">Editar</button></div></li>`;
  }

  /* ---------- Ventas ---------- */
  const ventasTxt = n => `${n} ${n === 1 ? 'venta' : 'ventas'}`, nomCorto = k => nomMes(k).split(' ')[0];
  function tarjetaVentas() {
    const v = E.ventas.actual, u = E.ventas.lista.slice(-4).reverse();
    return `<div class="ventas"><div class="fila sep"><div><p>Ganaste vendiendo en ${nomCorto(E.mes)}</p><b class="num grande" data-k="ventas" data-n="${v.total}">${S(v.total)}</b><p>${v.lista.length ? ventasTxt(v.lista.length) : 'Tu primera venta del mes te espera'}</p></div>${v.lista.length ? retrato(v.lista.at(-1).trofeo, '', VERDE) : retrato('copa-oro', 'apagado', VERDE)}</div>
      ${v.metas ? `<ol class="copas">${L.COPAS.map((c, i) => `<li class="${i < v.nivel ? 'si' : ''}">${retrato('copa-' + c.id, i < v.nivel ? '' : 'apagado', VERDE)}<span>${S(v.metas[i])}</span></li>`).join('')}</ol>${v.sig ? `${medidor(v.total, v.sig.monto)}<p>Te faltan ${S(v.sig.falta)} para la ${v.sig.nombre.toLowerCase()}.</p>` : '<p><strong>Ganaste las cuatro copas de este mes.</strong></p>'}` : ''}
      ${u.length ? `<ul class="ultimas">${u.map(x => `<li><span>${esc(x.detalle || 'Venta')}</span><b class="num">+${S(x.monto)}</b></li>`).join('')}</ul>` : ''}
      <div class="fila"><button class="btn maiz" type="button" data-ac="vendi">Anotar venta</button>${E.ventas.lista.length ? '<button class="btn claro" type="button" data-ac="sala">Mis trofeos</button>' : ''}</div><button class="liga" type="button" data-ac="metasVenta">${v.metas ? 'Cambiar metas de ventas' : 'Poner metas de ventas del mes'}</button></div>`;
  }
  const VERDE = '#0a3b3d';
  // Lo que pasa después de anotar una venta: su trofeo y, si alcanzó, la copa del mes.
  function premiosDe(antes, mes, monto) {
    const a = antes.ventas.porMes[mes]?.nivel || 0, x = E.ventas.porMes[mes], t = L.trofeoDe(monto), extra = [];
    if (x.nivel > a) { const c = L.COPAS[x.nivel - 1]; extra.push({ obra: 'premio', con: { id: 'copa-' + c.id, copa: true }, titulo: `Nivel de ventas de ${nomCorto(mes)}`, texto: c.nombre, sub: `${ventasTxt(x.lista.length)}: ganaste ${S(x.total)}`, clase: 'oro' }); }
    return { t, extra, sub: `Trofeo: ${t.nombre.toLowerCase()}. En ${nomCorto(mes)} llevas ${S(x.total)}`, luego: x.sig ? `¡Otro trofeo! Faltan ${S(x.sig.falta)} para la ${x.sig.nombre.toLowerCase()}.` : `¡Otro trofeo! Ya van ${ventasTxt(x.lista.length)}.` };
  }
  let salaMes = '';
  function datosSala() { const x = E.ventas.porMes[salaMes] || { lista: [], total: 0, nivel: 0, metas: null }; return { x, meses: Object.keys(E.ventas.porMes).sort() }; }
  function abrirSala(mes = E.ventas.lista.at(-1)?.mes || E.mes) {
    if (peleando) return; salaMes = mes; if (!Escena.lista) return abrir('listaVentas'); peleando = congela = true; $('#globo').classList.remove('ver'); return telon(() => { grande(true, 'ensala'); $('#sala').hidden = false; Escena.activar(true); pintarSala(); $('#sala [data-sala=cerrar]').focus({ preventScroll: true }); });
  }
  function pintarSala(dato) {
    const { x, meses } = datosSala(), i = meses.indexOf(salaMes), tot = E.ventas; if (!dato) Escena.sala({ copas: L.COPAS.map((c, n) => ({ id: c.id, ganada: n < x.nivel })), trofeos: x.lista.map(v => ({ id: v.id, tipo: v.trofeo })) });
    const v = dato?.venta && x.lista.find(q => q.id === dato.venta), c = dato?.copa !== undefined ? L.COPAS[dato.copa] : null;
    $('#sala').innerHTML = `<div class="cima"><button class="redondo" type="button" data-sala="-1" aria-label="Mes anterior" ${i <= 0 ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${nomMes(salaMes).replace(/^./, a => a.toUpperCase())}</h2><button class="redondo" type="button" data-sala="1" aria-label="Mes siguiente" ${i >= meses.length - 1 ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
      <div class="pie"><div role="status">${v ? `<p class="suave">${L.TROFEOS.find(t => t.id === v.trofeo).nombre}, ${nomDia(v.fecha).toLowerCase()}</p><h2>${esc(v.detalle || 'Venta')}</h2><b class="num">+${S(v.monto)}</b>` : c ? `<p class="suave">${dato.copa < x.nivel ? '¡La ganaste!' : 'Todavía no la tienes'}</p><h2>${c.nombre}</h2><b class="num">${x.metas ? S(x.metas[dato.copa]) + ' en el mes' : 'Ponle una meta de ventas'}</b>` : `<p class="suave">${x.lista.length ? `${ventasTxt(x.lista.length)}. Toca un trofeo para recordar cuál fue.` : 'Este mes aún no tiene ventas.'}</p><b class="num grande">+${S(x.total)}</b>${meses.length > 1 ? `<p class="suave">En total has ganado ${S(tot.total)} con ${ventasTxt(tot.lista.length)}.</p>` : ''}`}</div>
      <div class="fila"><button class="btn claro" type="button" data-sala="lista">Ver lista</button><button class="btn" type="button" data-sala="cerrar">Cerrar</button></div></div>`;
  }
  let saliendo = false;
  async function cerrarSala() { if (saliendo) return; saliendo = true; await telon(() => { $('#sala').hidden = true; grande(false, 'ensala'); Escena.salirSala(); peleando = congela = saliendo = false; ir(tab); pintar(); }); }
  function clicSala(q) { son.toque(); if (q === 'cerrar') return cerrarSala(); if (q === 'lista') return cerrarSala().then(() => abrir('listaVentas')); const m = datosSala().meses, i = m.indexOf(salaMes) + Number(q); if (m[i]) { salaMes = m[i]; pintarSala(); } }
  const etapa = () => { const m = Object.values(cfg.metas || {}).filter(x => x.fin && !x.lado).length; return m ? `Titán de ${m + 1} metas` : ['Recién armado', 'Chispita brava', 'Pequeño explorador', 'Pequeño peleador', 'Joven guardián', 'Guardián fuerte', 'Guerrero de armadura', 'Guerrero alado', 'Titán del sol'][E.ganadas]; };
  const textoPieza = p => p.estado === 'lista' ? 'activa' : p.estado === 'averiada' ? 'dañada' : p.estado === 'suelta' ? 'caída' : `se gana con ${S(p.monto)} guardados`;

  /* ---------- Ataques ---------- */
  const ataqueDe = pieza => L.ATAQUES[L.PIEZAS.findIndex(p => p.id === pieza) + 1];
  // Una mejora caída o dañada también apaga su ataque hasta que lo cures.
  const sabe = (e = E) => L.ATAQUES.filter((a, i) => !i || e.piezas[i - 1].estado === 'lista');
  // Con mejor puntería salen los más fuertes; el golpe final siempre es el mejor que sabe.
  function elegirAtaque(mult, final, e = E) {
    const a = sabe(e).map(x => x.id), n = a.length; if (n === 1) return a[0]; const top = a[n - 1]; if (final) return ultimoAtaque = top;
    let op = mult >= 1.5 ? a.slice(-2) : mult > 1 ? a.slice(Math.floor(n / 3), Math.max(2, n - 1)) : a.slice(0, Math.max(1, Math.ceil(n / 2))); if (op.length > 1) op = op.filter(x => x !== ultimoAtaque); return ultimoAtaque = op[Math.floor(Math.random() * op.length)];
  }
  const nomAtaque = id => L.ATAQUES.find(a => a.id === id).nombre;

  /* ---------- Monstruos programados ---------- */
  const cuando = m => m.faltan < 0 ? `Venció hace ${-m.faltan} ${m.faltan === -1 ? 'día' : 'días'}` : m.faltan === 0 ? 'Se paga hoy' : m.faltan === 1 ? 'Se paga mañana' : `Se paga en ${m.faltan} días`;
  const diaCorto = f => new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short' }).format(L.deFecha(f));
  const retrato = (id, clase = '', fondo) => { const f = Escena.foto(id, fondo); return `<span class="retrato ${clase}">${f ? `<img src="${f}" alt="" width="76" height="76">` : ''}</span>`; };
  function tarjeta(m) {
    const d = `data-prog="${esc(m.id)}" data-per="${esc(m.periodo)}"`, listo = m.queda <= .005;
    return `<li class="monstruo ${m.estado}">${retrato(m.bicho)}<div class="datos"><div class="fila sep"><h3>${esc(m.nombre)}</h3><b class="num">${S(m.monto)}</b></div><p class="suave"><strong class="plazo">${cuando(m)}</strong>, ${diaCorto(m.vence)}${m.cuenta === 'empresa' ? '. Empresa' : ''}</p></div>
      <div class="vida">${medidor(m.queda, m.monto)}<p class="suave">${listo ? `${L.MONSTRUOS[m.bicho]} está acorralado: ya tienes todo el dinero.` : m.apartado > 0 ? `Apartaste ${S(m.apartado)}. Le quedan ${S(m.queda)} de vida.` : `${L.MONSTRUOS[m.bicho]} tiene toda su vida.`}</p></div>
      <div class="fila acc">${listo ? '' : `<button class="btn claro" type="button" data-ac="apartar" ${d}>Apartar</button>`}<button class="btn rojo" type="button" data-ac="pagar" ${d}>Ya lo pagué</button><button class="liga" type="button" data-ac="programar" ${d} aria-label="Editar ${esc(m.nombre)}">Editar</button></div></li>`;
  }

  function pCuentas() {
    const x = E.meses[verMes] || {}, c = x[cuenta] || { gasto: 0, ingreso: 0, cat: {} }, ah = cuenta === 'personal' ? (x.ahorro || 0) : 0, lim = L.limite(cfg, verMes, cuenta), res = c.ingreso - c.gasto - ah;
    const lista = movs.filter(m => m.mes === verMes && (m.cuenta === 'personal' ? 'personal' : 'empresa') === cuenta).sort((a, b) => a.fecha === b.fecha ? (String(a.creado) < String(b.creado) ? 1 : -1) : a.fecha < b.fecha ? 1 : -1); let d = '';
    const cats = Object.entries(c.cat).sort((a, b) => b[1] - a[1]);
    const sello = m => m.tipo === 'gasto' ? '−' : m.tipo === 'ingreso' ? '+' : '';
    $('#t-cuentas').innerHTML = `${tarjetaCaja(true)}
      <div class="seg">${[['personal', 'Personal'], ['empresa', 'Empresa']].map(([v, t]) => `<label><input type="radio" name="verCuenta" value="${v}" ${v === cuenta ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>
      <div class="resumen"><div class="fila sep"><button class="cierra" type="button" data-mes="-1" aria-label="Mes anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${nomMes(verMes).replace(/^./, a => a.toUpperCase())}</h2><button class="cierra" type="button" data-mes="1" aria-label="Mes siguiente" ${verMes >= hoy().slice(0, 7) ? 'disabled style="opacity:.3"' : ''}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
      <div class="trio"><p><span>${cuenta === 'empresa' ? 'Ganancia e ingresos' : 'Ingresos'}</span><b class="num">${S(c.ingreso)}</b></p><p><span>Gastos</span><b class="num">${S(c.gasto)}</b></p><p><span>${cuenta === 'personal' ? 'Ahorraste' : 'Resultado'}</span><b class="num" ${cuenta === 'empresa' && res < 0 ? 'style="color:#ff9d8a"' : ''}>${S(cuenta === 'personal' ? ah : res)}</b></p></div>
      ${cuenta === 'personal' && !E.caja && c.gasto + c.ingreso > 0 ? `<p>${c.ingreso > 0 ? (res >= 0 ? `Después de gastos y ahorro te quedan <strong>${S(res)}</strong>.` : `Gastaste y ahorraste <strong>${S(-res)}</strong> más de lo que anotaste como ingreso.`) : 'Anota también tus ingresos personales para ver cuánto te queda.'}</p>` : ''}</div>
      ${lim > 0 ? `<div class="bloque">${medidor(cuentaDesde(verMes), lim, cuentaDesde(verMes) > lim)}<p class="suave">${S(cuentaDesde(verMes))} de tu límite de ${S(lim)}${cfg.inicio.slice(0, 7) === verMes && cfg.inicio.slice(8) !== '01' ? ', ajustado a los días que quedaban' : ''}</p></div>` : ''}
      ${cats.length ? `<div class="bloque"><h2>En qué se fue</h2>${cats.map(([n, v]) => `<div class="cat">${ico(deCat(n))}<span>${esc(n)}</span><b class="num">${S(v)}</b>${medidor(v, c.gasto)}</div>`).join('')}</div>` : ''}
      ${lista.length ? `<div><h2>Movimientos</h2>${lista.map(m => { const cab = m.fecha !== d ? `<p class="dia">${nomDia(d = m.fecha)}</p>` : ''; return `${cab}<button class="mov" type="button" data-mov="${esc(m.id)}">${ico(m.tipo === 'sin_gasto' ? 'estrella' : m.tipo === 'ingreso' && m.categoria === 'Ventas' ? L.trofeoDe(m.monto).id : deCat(m.categoria))}<span><b>${esc(m.detalle || m.categoria)}</b><small>${esc(m.tipo === 'sin_gasto' ? 'Día sin gastos' : m.tipo === 'aparte' ? 'Apartado para un pago' : m.prog ? m.categoria + ', programado' : m.categoria)}${m.gusto ? ', gusto' : ''}</small></span><span class="num ${m.tipo === 'ingreso' ? 'mas' : ''}">${m.tipo === 'sin_gasto' ? check : sello(m) + S(m.monto)}</span></button>`; }).join('')}</div>` : `<div class="vacio"><p>No hay nada anotado en este mes.</p><button class="btn" type="button" data-ac="anotar">Anotar movimiento</button></div>`}`;
  }
  const cuentaDesde = k => E.meses[k]?.[cuenta]?.desde || 0;

  function pMisiones() {
    const n = E.enemigo, sig = L.RANGOS.find(r => r[0] > E.nivel);
    const fila = m => { const falta = m.falla ? 'falla' : m.hecha ? 'hecha' : ''; return `<li class="mision ${falta}"><span class="sello">${m.hecha ? check : m.falla ? equis : '+' + m.xp}</span><h3>${m.nombre}</h3>${m.tope ? `<p class="suave">${m.falla ? `Van ${m.va}. La próxima semana empieza de cero.` : m.hecha ? 'Cumplida' : `Van ${m.va} de ${m.de}. Anota al menos tres días para que cuente.`}</p>` : `<div class="fila"><div style="flex:1">${medidor(m.va, m.de)}</div><span class="suave">${m.soles ? `${S(m.va)} de ${S(m.de)}` : `${m.va} de ${m.de}`}</span></div>`}</li>`; };
    const ms = E.monstruos, deMes = E.cazados;
    $('#t-misiones').innerHTML = `
      <div class="bloque"><div class="fila sep"><h2>Monstruos programados</h2>${ms.length ? '<button class="liga" type="button" data-ac="programar">Programar otro</button>' : ''}</div>
        ${ms.length ? `<p class="suave">Aparta dinero para bajarles la vida y dales el golpe final cuando los pagues.${E.apartado > 0 ? ` Tienes ${S(E.apartado)} apartados.` : ''}</p><ul class="monstruos">${ms.map(tarjeta).join('')}</ul>`
          : `<div class="vacio">${`<div class="fila">${['casaurio', 'vampilux', 'cadenon'].map(x => retrato(x)).join('')}</div>`}<p>Tu alquiler, tus recibos y tus cuotas se vuelven monstruos. Te avisan cuándo vencen y los atacas apartando dinero.</p><button class="btn rojo" type="button" data-ac="programar">Programar un gasto</button></div>`}
        ${deMes.length ? `<h3>Vencidos este mes</h3><ul class="trofeos">${deMes.map(m => `<li>${esc(m.detalle || m.categoria)}, ${S(m.monto)}</li>`).join('')}</ul>` : ''}</div>
      <div class="cartel"><p>Enemigo de ${nomMes(E.mes).split(' ')[0]}</p><h2>${n.nombre}</h2><p>${n.que}</p>${medidor(n.queda, n.vida)}<p>${n.vencido ? 'Vencido. El próximo llega el día 1.' : `Le quedan ${Math.ceil(n.queda)} de ${Math.ceil(n.vida)} puntos de vida. Cada sol que guardas es un punto de daño, y con buena puntería vale más.`}</p>${n.vencido ? '' : '<button class="btn rojo" type="button" data-ac="guardar">Atacar guardando dinero</button>'}</div>
      <div><h2>Hoy</h2><ul><li class="mision ${E.anotoHoy ? 'hecha' : ''}"><span class="sello">${E.anotoHoy ? check : '+10'}</span><h3>Anota tu día</h3>${E.anotoHoy ? '<p class="suave">Listo por hoy</p>' : '<div class="fila"><button class="liga" type="button" data-ac="anotar">Anotar algo</button><button class="liga" type="button" data-ac="sinGasto">Hoy no gasté</button></div>'}</li></ul></div>
      <div><h2>Esta semana</h2><ul>${E.misiones.map(fila).join('')}</ul></div>
      <div class="bloque"><h2>Este mes</h2><ul><li class="mision ${E.usado > E.limite ? 'falla' : ''}"><span class="sello">+150</span><h3>Cierra el mes dentro de tu límite</h3><p class="suave">${E.usado > E.limite ? 'Este mes ya te pasaste' : `Vas en ${S(E.usado)} de ${S(E.limite)}`}</p></li></ul></div>
      <div class="bloque"><h2>Tu carrera</h2><p>Nivel ${E.nivel}, ${E.rango.toLowerCase()}. Te faltan ${E.xpPide - E.xpVa} puntos para el nivel ${E.nivel + 1}${sig ? `. En el nivel ${sig[0]} pasas a ${sig[1].toLowerCase()}` : ''}.</p>${medidor(E.xpVa, E.xpPide)}</div>
      ${E.metasCumplidas.length ? `<div class="bloque"><h2>Metas cumplidas</h2><ul class="trofeos">${E.metasCumplidas.map(m => `<li><strong>${esc(m.nombre)}</strong>, ${S(m.precio)}</li>`).join('')}</ul></div>` : ''}
      ${E.vencidos.length ? `<div class="bloque"><h2>Enemigos vencidos</h2><ul class="trofeos">${E.vencidos.map(v => `<li><strong>${v.nombre}</strong>, ${nomMes(v.mes)}</li>`).join('')}</ul></div>` : ''}`;
  }

  function pInversiones() {
    const a = E.inversiones.filter(i => i.v.activa), f = E.inversiones.filter(i => !i.v.activa), NOM = { mercaderia: 'Mercadería', deposito: 'Depósito a plazo', fondo: 'Fondo o cuenta' };
    const vivo = a.reduce((s, i) => s + i.v.puesto - (i.v.recuperado || 0), 0), gana = E.inversiones.reduce((s, i) => s + i.v.gana, 0);
    const uno = i => { const v = i.v, n = esc(i.nombre); return `<li class="inv"><div class="fila sep">${ico('o:' + ({ mercaderia: 'lote', deposito: 'fuerte', fondo: 'maceta' }[i.tipo] || 'lote'))}<div class="crece"><h3>${n}</h3><p class="suave">${NOM[i.tipo]}</p></div><b class="num" style="color:${v.gana < 0 ? '#b3230f' : '#0d6f65'}">${v.gana < 0 ? '' : '+'}${S(v.gana)}</b></div>
      ${i.tipo === 'mercaderia' ? `${medidor(i.vendidas || 0, i.unidades)}<p class="suave">Vendiste ${i.vendidas || 0} de ${i.unidades}. Pusiste ${S(v.puesto)} y ya recuperaste ${S(v.recuperado)}${v.puesto - v.recuperado > 0 ? `; siguen en stock ${S(v.puesto - v.recuperado)}` : ''}.</p>` : i.tipo === 'deposito' ? `${i.plazo ? medidor(v.pct, 1) : ''}<p class="suave">${S(v.puesto)} al ${i.tasa} % anual${v.vence ? (v.faltan > 0 ? `. Vence en ${v.faltan} ${v.faltan === 1 ? 'día' : 'días'}` : '. Ya venció') : ''}. Interés calculado hasta hoy.</p>` : `<p class="suave">Pusiste ${S(v.puesto)}. Valor que anotaste: ${S(i.valor ?? i.monto)}.</p>`}
      <div class="fila">${v.activa && i.tipo === 'mercaderia' ? `<button class="btn claro" type="button" data-vender="${esc(i.id)}">Vendí una</button>` : ''}${v.activa && i.tipo === 'fondo' ? `<button class="btn claro" type="button" data-valor="${esc(i.id)}">Actualizar valor</button>` : ''}<button class="liga" type="button" data-inv="${esc(i.id)}">Editar</button></div></li>`; };
    $('#t-inversiones').innerHTML = `
      ${E.inversiones.length ? `<div class="resumen"><div class="trio" style="grid-template-columns:repeat(2,minmax(0,1fr))"><p><span>Trabajando ahora</span><b class="num" style="font-size:36px">${S(vivo)}</b></p><p><span>Ganancia total</span><b class="num" style="font-size:36px">${S(gana)}</b></p></div><p class="suave">Cada inversión activa es un dron que vuela en tu hangar.</p></div><button class="btn ancho" type="button" data-ac="invertir">Anotar inversión</button>` : `<div class="vacio"><h2>Pon drones a trabajar</h2><p>Cada lote de figuras o depósito que anotes suma un dron a tu hangar. Aquí ves cuánto pusiste, cuánto recuperaste y cuánto ganó.</p><button class="btn" type="button" data-ac="invertir">Anotar inversión</button></div>`}
      ${a.length ? `<ul class="invs">${a.map(uno).join('')}</ul>` : ''}${f.length ? `<div><h2>Terminadas</h2><ul style="margin-top:12px">${f.map(uno).join('')}</ul></div>` : ''}
      <p class="suave">El juego lleva la cuenta de lo que anotas. No recomienda en qué invertir.</p>`;
  }

  const LUG = { hangar: 0, cuentas: 1, misiones: 3, inversiones: 4 };
  function ir(t) { const cambia = t !== tab; tab = t; $('nav').style.setProperty('--i', LUG[t]); $('#app').dataset.tab = t; $$('.tab').forEach(s => { s.hidden = s.id !== 't-' + t; }); $$('nav [data-tab]').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); $('#panel').scrollTop = 0; if (cambia && !quieto) $('#t-' + t).animate([{ opacity: 0, transform: 'translateY(10px)' }, {}], { duration: 220, easing: 'cubic-bezier(.23,1,.32,1)' }); Escena.activar(t === 'hangar' || peleando || !!ob || innerWidth >= 900); }

  /* ---------- Hojas (formularios) ---------- */
  const hoja = $('#hoja'); let hojaAct = null;
  const cab = t => `<div class="fila sep"><h2 id="hojaTitulo">${t}</h2><button class="cierra" type="button" data-cerrar aria-label="Cerrar">${equis}</button></div>`;
  const campo = (id, t, v = '', x = '', nota = '') => `<label class="campo" for="${id}">${t}<input id="${id}" value="${esc(v)}" autocomplete="off" spellcheck="false" ${x}>${nota ? `<small>${nota}</small>` : ''}</label>`;
  const din = 'inputmode="decimal" placeholder="0"', monto = (v = '') => `<label class="monto" for="fMonto">S/<input id="fMonto" ${din} autocomplete="off" aria-label="Monto en soles" value="${v}"></label>`;
  const seg = (n, op, v) => `<div class="seg">${op.map(([k, t]) => `<label><input type="radio" id="${n}-${k}" name="${n}" value="${k}" ${k === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const chips = (n, op, v) => `<div class="chips ${n === 'fCat' && Escena.lista ? 'cuadros' : ''}">${op.map((t, i) => `<label><input type="radio" id="${n}-${i}" name="${n}" value="${esc(t)}" ${t === v ? 'checked' : ''}><span>${n === 'fCat' ? ico(deCat(t)) : ''}${esc(t)}</span></label>`).join('')}</div>`;
  const val = id => $('#' + id)?.value.trim() ?? '', marcado = n => $(`input[name="${n}"]:checked`)?.value, error = t => { const e = $('#fError'); e.textContent = t; e.scrollIntoView({ block: 'nearest' }); son.mal(); };
  const numero = v => v ? String(v) : '';

  const HOJAS = {
    anotar(a = {}) {
      const m = a.id ? movs.find(x => x.id === a.id) || {} : {}, fijo = m.tipo === 'ahorro' || m.tipo === 'retiro' || m.tipo === 'aparte' || m.tipo === 'sin_gasto', tipo = m.tipo || a.tipo || 'gasto', cu = m.cuenta || (m.id ? 'empresa' : a.cuenta || (tab === 'cuentas' ? cuenta : 'personal'));
      hoja.innerHTML = `<form>${cab(m.id ? 'Editar' : 'Anotar')}${m.tipo === 'sin_gasto' ? '<p>Marcaste este día como un día sin gastos.</p>' : `
        ${fijo ? `<p>${m.tipo === 'aparte' ? 'Dinero que apartaste para un gasto programado.' : m.tipo === 'ahorro' ? 'Dinero que guardaste para tu meta.' : 'Dinero que sacaste de tu ahorro.'}</p>` : seg('fTipo', [['gasto', 'Gasté'], ['ingreso', 'Gané']], tipo) + seg('fCuenta', [['personal', 'Personal'], ['empresa', 'Empresa']], cu)}
        ${monto(numero(m.monto))}${PASO}${fijo ? '' : `<p class="suave" id="fNota" style="text-align:center" hidden>Escribe tu ganancia, ya sin lo que te costó.</p><div id="fCats"></div><div id="fGusto">${seg('fNec', [['no', 'Era necesario'], ['si', 'Fue un gusto']], m.gusto ? 'si' : 'no')}</div>`}
        <div class="dos">${campo('fDet', 'Detalle', m.detalle, 'maxlength="120" placeholder="Opcional"')}${campo('fFecha', 'Día', m.fecha || hoy(), `type="date" max="${hoy()}"`)}</div>`}
        <p class="error" id="fError" role="alert"></p>
        ${m.id ? `<div class="fila"><button class="btn claro" type="button" id="fBorrar">Borrar</button>${m.tipo === 'sin_gasto' ? '' : '<button class="btn">Guardar cambios</button>'}</div>` : `<button class="btn ancho">Anotar</button><button class="liga solo-gasto" type="button" data-ac="sinGasto" ${E.anotoHoy ? 'hidden' : ''}>Hoy no gasté nada</button><button class="liga solo-gasto" type="button" data-ac="programar">¿Se repite? Prográmalo como monstruo</button>`}</form>`;
      const cats = () => { if (fijo) return; const t = marcado('fTipo'), c = marcado('fCuenta'), op = [...CAT[c][t]], v = m.categoria && t === m.tipo && c === (m.cuenta || 'empresa') ? m.categoria : op[0]; if (!op.includes(v)) op.push(v); $('#fCats').innerHTML = chips('fCat', op, v); $('#fGusto').hidden = !(t === 'gasto' && c === 'personal'); hoja.firstElementChild.classList.toggle('gane', t === 'ingreso'); const ve = t === 'ingreso' && c === 'empresa'; $('#fNota').hidden = !ve; $('#fDet').placeholder = ve ? '¿Qué vendiste?' : 'Opcional'; }; cats();
      hoja.querySelectorAll('[name=fTipo],[name=fCuenta]').forEach(i => i.addEventListener('change', cats));
      visorCaja(v => ({ tipo: fijo ? m.tipo : marcado('fTipo'), categoria: fijo ? m.categoria : marcado('fCat'), monto: v, fecha: val('fFecha'), creado: m.creado || ahoraEs() }), m.id ? m : null);
      if (m.id) $('#fBorrar').onclick = async () => { const { id, ...d } = m; if (await escribir(() => bd.borrar('movimientos/' + id))) { cerrar(); tostada('Borrado', 'Deshacer', () => escribir(() => bd.set('movimientos/' + id, d))); } };
      return async () => {
        const v = L.leerMonto(val('fMonto')), f = val('fFecha'); if (!(v > 0)) return error('Escribe un monto mayor que cero.'); if (!/^\d{4}-\d\d-\d\d$/.test(f) || f > hoy()) return error('Elige un día que no sea futuro.');
        const { id, ...ant } = m, t = fijo ? m.tipo : marcado('fTipo'), c = fijo ? m.cuenta || 'personal' : marcado('fCuenta'), d = { ...ant, tipo: t, monto: v, detalle: val('fDet'), fecha: f, mes: f.slice(0, 7), creado: m.creado || new Date().toISOString(), cuenta: c };
        if (!fijo) { d.categoria = marcado('fCat'); d.gusto = t === 'gasto' && c === 'personal' && marcado('fNec') === 'si'; }
        if (id) { if (await escribir(() => bd.set('movimientos/' + id, d))) { cerrar(); tostada('Cambios guardados'); } return; } const nid = nuevoId(f);
        await conObra(() => bd.set('movimientos/' + nid, d), () => movs.some(x => x.id === nid), antes => {
          const mal = E.dano > antes.dano + .005, rojo = E.caja?.rojo > (antes.caja?.rojo || 0) + .005, k = conCaja(antes), hay = 'caja' in k; if (t === 'ingreso' && d.categoria === 'Ventas') { const q = premiosDe(antes, d.mes, v); return alivio(antes, { obra: 'ingreso', con: { venta: true, monto: v, trofeo: q.t.id, ...k }, extra: q.extra, titulo: d.detalle || 'Venta', monto: v, signo: '+', clase: 'oro', sub: hay ? `Entra a tu caja: ${S(E.caja.total)}` : q.sub, avisa: `Venta anotada: +${S(v)}. ${q.sub}`, luego: q.luego }); } if (t === 'ingreso') return alivio(antes, { obra: 'ingreso', con: { venta: d.categoria === 'Ventas', monto: v, ...k }, titulo: d.detalle || d.categoria, monto: v, signo: '+', clase: 'oro', sub: hay ? `Entra a tu caja: ${S(E.caja.total)}` : c === 'empresa' ? 'Ganancia para la empresa' : 'Dinero nuevo para ti', avisa: `Ingreso de ${S(v)} anotado`, luego: '¿Guardamos una parte?' });
          return { obra: 'gasto', con: { cat: d.categoria, gusto: d.gusto, exceso: mal || rojo, monto: v, ...k }, titulo: d.detalle || d.categoria, monto: v, signo: '−', clase: 'gasto' + (mal || rojo ? ' alarma' : ''), avisa: mal ? `Te pasaste de tu límite. Guarda ${S(E.dano)} para curarlo.` : rojo ? `Gasto anotado. Tu caja quedó en rojo por ${S(E.caja.rojo)}.` : `Gasto de ${S(v)} anotado`, luego: rojo ? `Faltan ${S(E.caja.rojo)} en la caja. ¡A vender!` : mal ? `Guarda ${S(E.dano)} para curarme.` : '',
            sub: rojo ? `Tu caja quedó en rojo: faltan ${S(E.caja.rojo)}${mal ? '. También te pasaste de tu límite' : ''}` : mal ? `Te pasaste de tu límite por ${S(E.dano)}${E.sueltas > antes.sueltas ? ' y se le cayeron mejoras' : ''}` : c === 'empresa' ? (hay ? `En tu caja quedan ${S(E.caja.total)}` : 'Gasto de la empresa') : E.libreHoy >= 0 ? `Hoy te quedan ${S(Math.round(E.libreHoy * 10) / 10)}` : `Hoy vas ${S(Math.round(-E.libreHoy * 10) / 10)} por encima de tu día` };
        });
      };
    },
    guardar(a = {}) {
      const p = E.piezas[E.ganadas], ms = E.metas, m0 = ms.find(m => m.id === a.meta) || ms.find(m => m.principal), falta = Math.ceil(E.paraCrecer * 100) / 100;
      hoja.innerHTML = `<form>${cab('¿Cuánto guardas?')}${ms.length > 1 ? `<div class="elige">${ms.map(m => `<label><input type="radio" name="fMetaId" id="mt-${esc(m.id)}" value="${esc(m.id)}" ${m === m0 ? 'checked' : ''}><span><b>${esc(m.nombre)}</b><small>${NIVEL[m.nivel].slice(5).replace(/^./, a => a.toUpperCase())}</small></span></label>`).join('')}</div>` : ''}${monto(numero(a.v ? Number(a.v) : ''))}<div class="chips" style="justify-content:center">${[10, 20, 50, 100].map(v => `<button type="button" data-pon="${v}">${S(v)}</button>`).join('')}${p && falta > 0 && E.ganadas < 7 ? `<button type="button" data-pon="${falta}">Hasta la próxima mejora</button>` : ''}<button type="button" id="fTodo"></button></div>${PASO}<p class="suave">Anota aquí el dinero que ya guardaste de verdad. El juego no mueve tu dinero.</p><p class="error" id="fError" role="alert"></p><button class="btn rojo ancho">Cargar el golpe</button></form>`;
      visorCaja(v => ({ tipo: 'ahorro', monto: v, fecha: hoy(), creado: ahoraEs() }));
      const cual = () => ms.find(m => m.id === marcado('fMetaId')) || m0, ve = () => { const m = cual(), b = $('#fTodo'); b.hidden = m.falta <= .005; b.dataset.pon = Math.ceil(m.falta * 100) / 100; b.textContent = `Completar ${m.nombre}, ${S(m.falta)}`; }; ve(); hoja.querySelectorAll('[name=fMetaId]').forEach(x => x.addEventListener('change', ve));
      return async () => { const v = L.leerMonto(val('fMonto')); if (!(v > 0)) return error('Escribe cuánto guardaste.'); if (E.caja && v > E.caja.libre + .005) return error(E.caja.libre > .005 ? `En tu caja solo hay ${S(E.caja.libre)} libres. Si el dinero vino de otro lado, anótalo primero como ingreso.` : 'En tu caja no hay dinero libre. Anota primero lo que entró.'); const m = cual(); cerrar(); pelear(v, m.id); };
    },
    metaLado(a) {
      const m = a.meta ? E.metas.find(x => x.id === a.meta) : null, n = m?.nivel || a.nivel, otra = E.metas.find(x => x.nivel === (n === 'chica' ? 'mediana' : 'chica')), gran = E.metas.find(x => x.principal), con = m && m.guardado - (Number(m.previo) || 0) > .005;
      hoja.innerHTML = `<form>${cab(m ? 'Editar ' + NIVEL[n].toLowerCase() : NIVEL[n])}<p>${n === 'chica' ? 'Algo que puedas lograr en pocas semanas, para celebrar seguido.' : 'Algo más grande que la chica y más cerca que tu meta grande.'}</p>${campo('fMeta', '¿Qué quieres?', m?.nombre, `maxlength="40" placeholder="Por ejemplo: ${n === 'chica' ? 'audífonos' : 'un viaje'}"`)}<div class="dos">${campo('fPrecio', 'Cuánto cuesta (S/)', numero(m?.precio), din)}${campo('fPrevio', 'Ya tengo (S/)', numero(m?.previo), din)}</div><p class="error" id="fError" role="alert"></p>${m ? `<div class="fila">${con ? '' : '<button class="btn claro" type="button" id="fBorrar">Borrar</button>'}<button class="btn">Guardar cambios</button></div>${con ? '<p class="suave">Para borrarla, primero saca el dinero que tiene guardado.</p>' : ''}` : '<button class="btn rojo ancho">Agregar meta</button>'}</form>`;
      if ($('#fBorrar')) $('#fBorrar').onclick = async () => { if (await escribir(() => bd.update('config/jugador', { metas: { [m.id]: { borrada: true } } }))) { cerrar(); tostada('Meta borrada', 'Deshacer', () => escribir(() => bd.update('config/jugador', { metas: { [m.id]: { borrada: false } } }))); } };
      return async () => {
        const nom = val('fMeta'), pr = L.leerMonto(val('fPrecio')), pv = val('fPrevio') ? L.leerMonto(val('fPrevio')) : 0; if (!nom) return error('Escribe qué quieres.'); if (!(pr > 0)) return error('Escribe cuánto cuesta.'); if (!(pv >= 0) || pv >= pr) return error('Lo que ya tienes debe ser menos que el precio.');
        if (pr >= gran.precio) return error(`Debe costar menos que tu meta grande, ${gran.nombre} (${S(gran.precio)}).`); if (otra && (n === 'chica' ? pr >= otra.precio : pr <= otra.precio)) return error(`Debe costar ${n === 'chica' ? 'menos' : 'más'} que ${otra.nombre} (${S(otra.precio)}).`);
        const id = m?.id || 'm' + Date.now().toString(36), d = { nombre: nom, precio: pr, previo: pv, ...(m ? {} : { lado: true, nivel: n, inicio: hoy() }) }; if (await escribir(() => bd.update('config/jugador', { metas: { [id]: d } }))) { cerrar(); son.pieza(); if (m) tostada('Cambios guardados'); else globo(`${NIVEL[n]}: ${nom}. ¡Vamos!`); }
      };
    },
    metasVenta() {
      const v = E.ventas.actual, m = v.metas || [];
      hoja.innerHTML = `<form>${cab('Metas de ventas del mes')}<p>Cuatro niveles según lo que ganas vendiendo en un mes. Cada nivel te da una copa. Este mes llevas ${S(v.total)}.</p><div class="niveles">${L.COPAS.map((c, i) => `<div>${retrato('copa-' + c.id, '', VERDE)}${campo('fN' + i, c.nombre.replace('Copa de ', '').replace(/^./, a => a.toUpperCase()) + ' (S/)', numero(m[i]), din)}</div>`).join('')}</div><p class="suave">${m.length ? 'El cambio vale desde este mes; las copas de meses anteriores no se tocan.' : 'Escribe la de bronce y te sugiero las demás. Puedes cambiarlas.'}</p><p class="error" id="fError" role="alert"></p><button class="btn ancho">Guardar metas</button></form>`;
      let mano = m.length > 0; $('#fN0').addEventListener('input', () => { const b = L.leerMonto(val('fN0')); if (mano || !(b > 0)) return; [2, 3.5, 5].forEach((k, i) => { $('#fN' + (i + 1)).value = Math.ceil(b * k / 10) * 10; }); }); [1, 2, 3].forEach(i => $('#fN' + i).addEventListener('input', () => { mano = true; }));
      return async () => { const x = [0, 1, 2, 3].map(i => L.leerMonto(val('fN' + i))); if (x.some(q => !(q > 0))) return error('Escribe un monto para las cuatro copas.'); if (x.some((q, i) => i && q <= x[i - 1])) return error('Cada copa debe pedir más que la anterior.'); if (await escribir(() => bd.update('config/jugador', { ventas: { [hoy().slice(0, 7)]: Object.fromEntries(L.COPAS.map((c, i) => [c.id, x[i]])) } }))) { cerrar(); son.pieza(); const n = E.ventas.actual; globo(n.nivel ? `Con lo de este mes ya tienes la ${L.COPAS[n.nivel - 1].nombre.toLowerCase()}.` : `¡A vender! Faltan ${S(n.sig.falta)} para el bronce.`); } };
    },
    listaVentas() {
      const l = [...E.ventas.lista].reverse(), k = [...new Set(l.map(v => v.mes))];
      hoja.innerHTML = `<form>${cab('Todas mis ventas')}<p>${l.length ? `Has ganado <strong>${S(E.ventas.total)}</strong> con ${ventasTxt(l.length)}.` : 'Aún no hay ventas anotadas.'}</p>${k.map(q => { const x = E.ventas.porMes[q]; return `<div><h3>${nomMes(q).replace(/^./, a => a.toUpperCase())}, ${S(x.total)}${x.nivel ? `. ${L.COPAS[x.nivel - 1].nombre}` : ''}</h3>${[...x.lista].reverse().map(v => `<button class="mov" type="button" data-mov="${esc(v.id)}">${ico(v.trofeo)}<span><b>${esc(v.detalle || 'Venta')}</b><small>${nomDia(v.fecha)}. ${L.TROFEOS.find(t => t.id === v.trofeo).nombre}</small></span><span class="num mas">+${S(v.monto)}</span></button>`).join('')}</div>`; }).join('')}</form>`; return () => cerrar();
    },
    programar(a = {}) {
      const p = a.id ? progs.find(x => x.id === a.id) || {} : {}, prox = p.id ? E.monstruos.find(m => m.id === p.id)?.vence || p.fecha : L.sumar(hoy(), 7);
      hoja.innerHTML = `<form>${cab(p.id ? 'Editar gasto programado' : 'Programar un gasto')}<div class="ficha"><span id="fRet"></span><p id="fBicho"></p></div>${campo('fNom', '¿Qué tienes que pagar?', p.nombre, 'maxlength="40" placeholder="Por ejemplo: alquiler"')}
        <div class="dos">${campo('fMonto', 'Cuánto (S/)', numero(p.monto), din)}${campo('fFecha', 'Próximo pago', prox, 'type="date"')}</div>
        ${seg('fCada', [['mes', 'Cada mes'], ['semana', 'Cada semana'], ['una', 'Una sola vez']], p.cada || 'mes')}${seg('fCuenta', [['personal', 'Personal'], ['empresa', 'Empresa']], p.cuenta || 'personal')}<div id="fCats"></div>
        <p class="error" id="fError" role="alert"></p>${p.id ? '<div class="fila"><button class="btn claro" type="button" id="fBorrar">Borrar</button><button class="btn">Guardar cambios</button></div>' : '<button class="btn rojo ancho">Que venga el monstruo</button>'}</form>`;
      const ve = () => { const b = L.bichoDe(marcado('fCat')); $('#fRet').innerHTML = retrato(b); $('#fBicho').innerHTML = `Será un <strong>${L.MONSTRUOS[b]}</strong>. Su vida es lo que tienes que pagar.`; };
      const cats = () => { const op = CAT[marcado('fCuenta')].gasto, v = op.includes(p.categoria) ? p.categoria : marcado('fCat') && op.includes(marcado('fCat')) ? marcado('fCat') : op.includes('Casa') ? 'Casa' : 'Alquiler'; $('#fCats').innerHTML = chips('fCat', op, v); hoja.querySelectorAll('[name=fCat]').forEach(i => i.addEventListener('change', ve)); ve(); }; cats(); hoja.querySelectorAll('[name=fCuenta]').forEach(i => i.addEventListener('change', cats));
      const { id, ...ant } = p; if (id) $('#fBorrar').onclick = async () => { if (await escribir(() => bd.borrar('programados/' + id))) { cerrar(); tostada('Gasto programado borrado', 'Deshacer', () => escribir(() => bd.set('programados/' + id, ant))); } };
      return async () => {
        const v = L.leerMonto(val('fMonto')), f = val('fFecha'), n = val('fNom'); if (!n) return error('Escribe qué tienes que pagar.'); if (!(v > 0)) return error('Escribe cuánto pagas.'); if (!/^\d{4}-\d\d-\d\d$/.test(f)) return error('Elige el día del próximo pago.');
        const cada = marcado('fCada'), cambia = f !== prox || cada !== p.cada; if (cambia && f < L.sumar(hoy(), -31)) return error('Ese día ya pasó hace más de un mes. Pon el próximo pago.'); if (f > L.sumar(hoy(), 730)) return error('Elige un día dentro de los próximos dos años.');
        const d = { ...ant, nombre: n, monto: v, cuenta: marcado('fCuenta'), categoria: marcado('fCat'), cada, fecha: !id || cambia ? f : p.fecha, creado: p.creado || new Date().toISOString() };
        if (id) { if (await escribir(() => bd.set('programados/' + id, d))) { cerrar(); tostada('Cambios guardados'); } return; } const nid = nuevoId(hoy());
        if (await conObra(() => bd.set('programados/' + nid, d), () => progs.some(x => x.id === nid), () => { const m = E.monstruos.find(x => x.id === nid); return m && { obra: 'monstruo', con: { id: m.bicho, tam: m.tam }, titulo: `Llegó un ${L.MONSTRUOS[m.bicho]}: ${n}`, monto: v, clase: 'gasto', sub: cuando(m), avisa: `${n} ya es un monstruo programado`, luego: '¡Yo me encargo! Aparta dinero y lo debilito.' }; })) ir('misiones');
      };
    },
    apartar(a) {
      const m = E.monstruos.find(x => x.id === a.id && x.periodo === a.per); if (!m) return; const sem = Math.ceil(Math.max(1, m.faltan) / 7), parte = Math.ceil(m.queda / sem);
      hoja.innerHTML = `<form>${cab('Apartar para ' + esc(m.nombre))}<div class="ficha">${retrato(m.bicho)}<p>Le quedan <strong>${S(m.queda)}</strong> de vida. ${cuando(m)}.</p></div>${monto()}<div class="chips" style="justify-content:center"><button type="button" data-pon="${m.queda}">Todo, ${S(m.queda)}</button>${m.queda >= 4 ? `<button type="button" data-pon="${Math.ceil(m.queda / 2)}">La mitad, ${S(Math.ceil(m.queda / 2))}</button>` : ''}${sem > 2 ? `<button type="button" data-pon="${parte}">Por semana, ${S(parte)}</button>` : ''}</div>${PASO}<p class="suave">${E.caja ? 'Todavía no cuenta como gasto: sale de tu caja cuando lo pagues.' : 'Separa ese dinero de verdad, por ejemplo en otra cuenta. Todavía no cuenta como gasto: se anota cuando lo pagues.'}</p><p class="error" id="fError" role="alert"></p><button class="btn rojo ancho">Atacar</button></form>`;
      visorCaja(v => ({ tipo: 'aparte', monto: v }));
      return async () => { const v = L.leerMonto(val('fMonto')); if (!(v > 0)) return error('Escribe cuánto apartaste.'); if (v > m.queda + .005) return error(`Solo le quedan ${S(m.queda)} de vida.`); if (E.caja && v > E.caja.libre + .005) return error(E.caja.libre > .005 ? `En tu caja solo hay ${S(E.caja.libre)} libres.` : 'En tu caja no hay dinero libre para apartar.'); cerrar(); cazar(m, v, false); };
    },
    pagar(a) {
      const m = E.monstruos.find(x => x.id === a.id && x.periodo === a.per); if (!m) return;
      hoja.innerHTML = `<form>${cab('Golpe final a ' + esc(m.nombre))}<div class="ficha">${retrato(m.bicho)}<p>¿Cuánto pagaste? Se anota como gasto ${m.cuenta === 'empresa' ? 'de la empresa' : 'personal'}.</p></div>${monto(numero(m.monto))}${campo('fFecha', 'Día en que lo pagaste', hoy(), `type="date" max="${hoy()}"`)}${PASO}<p class="suave">Hazlo cuando ya lo hayas pagado. El juego no mueve tu dinero.</p><p class="error" id="fError" role="alert"></p><button class="btn rojo ancho">Dar el golpe final</button></form>`;
      visorCaja(v => ({ tipo: 'gasto', monto: v, fecha: val('fFecha'), creado: ahoraEs(), libera: m.apartado }));
      return async () => { const v = L.leerMonto(val('fMonto')), f = val('fFecha'); if (!(v > 0)) return error('Escribe cuánto pagaste.'); if (!/^\d{4}-\d\d-\d\d$/.test(f) || f > hoy()) return error('Elige un día que no sea futuro.'); cerrar(); cazar(m, v, true, f); };
    },
    ataques() {
      const s = new Set(sabe().map(x => x.id)), ok = Escena.lista && !quieto;
      hoja.innerHTML = `<form>${cab('Los ataques de ' + esc(E.meta.robot || 'Kusi'))}<p>Cada mejora le enseña uno más fuerte. En la pelea, mientras mejor apuntes, más poderoso es el que usa.</p><ol class="ataques">${L.ATAQUES.map((x, i) => { const p = E.piezas[i - 1], si = s.has(x.id); return `<li class="${si ? 'si' : ''}"><span class="sello"><svg viewBox="0 0 24 24" class="${i ? 'lleno' : ''}">${i ? `<path fill-rule="evenodd" d="${ICONO[p.id]}"/>` : '<path d="M7 11V8.500a1.700 1.700 0 0 1 3.400 0V8a1.700 1.700 0 0 1 3.400 0v.5a1.700 1.700 0 0 1 3.400 0V14a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-2.500a1.500 1.500 0 0 1 3 0"/>'}</svg></span><div><h3>${x.nombre}</h3><p class="suave">${si ? x.que : p.estado === 'falta' ? `Lo aprende con ${S(p.monto)} guardados` : 'Apagado hasta que lo cures'}</p></div>${si && ok ? `<button class="btn claro" type="button" data-prueba="${x.id}" aria-label="Ver ${x.nombre}">Ver</button>` : ''}</li>`; }).join('')}</ol></form>`;
      return () => cerrar();
    },
    retirar() {
      const ms = E.metas.filter(m => m.guardado > .005); if (!ms.length) return;
      hoja.innerHTML = `<form>${cab('Sacar dinero del ahorro')}${ms.length > 1 ? `<div class="elige">${ms.map((m, i) => `<label><input type="radio" name="fMetaId" id="mt-${esc(m.id)}" value="${esc(m.id)}" ${i ? '' : 'checked'}><span><b>${esc(m.nombre)}</b><small>Tiene ${S(m.guardado)}</small></span></label>`).join('')}</div>` : ''}${monto()}${campo('fDet', '¿Para qué lo sacaste?', '', 'maxlength="120" placeholder="Opcional"')}<p class="suave">${ms.length > 1 ? '' : `Tienes ${S(ms[0].guardado)} guardados. `}Si bajas del punto de una mejora, ${esc(E.meta.robot)} se encoge hasta que lo juntes otra vez.</p>${PASO}<p class="error" id="fError" role="alert"></p><button class="btn ancho">Anotar retiro</button></form>`;
      visorCaja(v => ({ tipo: 'retiro', monto: v, fecha: hoy(), creado: ahoraEs() }));
      return async () => { const v = L.leerMonto(val('fMonto')), m = ms.find(x => x.id === marcado('fMetaId')) || ms[0]; if (!(v > 0)) return error('Escribe cuánto sacaste.'); if (v > m.guardado + .005) return error(`Ahí solo tienes ${S(m.guardado)}.`); const f = hoy(), nid = nuevoId(f); await conObra(() => bd.set('movimientos/' + nid, { tipo: 'retiro', cuenta: 'personal', monto: v, detalle: val('fDet') || 'De ' + m.nombre, categoria: 'Retiro de ahorro', fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString(), metaId: m.id }), () => movs.some(x => x.id === nid), antes => { const p = E.piezas.filter((q, i) => q.estado === 'falta' && antes.piezas[i].estado !== 'falta').map(q => q.id); return { obra: 'retiro', con: { pct: E.crece, monto: v, perdidas: p, ...conCaja(antes) }, titulo: 'Sacaste de ' + m.nombre, monto: v, signo: '−', clase: 'gasto', sub: p.length ? `${E.meta.robot} se encoge y pierde ${p.length === 1 ? 'una mejora' : `${p.length} mejoras`} hasta que lo repongas` : 'caja' in conCaja(antes) ? `Vuelve a tu caja: ${S(E.caja.total)}` : `Ahí te quedan ${S(m.guardado - v)}`, avisa: 'Retiro anotado' }; }); };
    },
    invertir(a = {}) {
      const i = a.id ? invs.find(x => x.id === a.id) || {} : {}, t0 = i.tipo || 'mercaderia';
      hoja.innerHTML = `<form>${cab(i.id ? 'Editar inversión' : 'Anotar inversión')}${seg('fInv', [['mercaderia', 'Figuras'], ['deposito', 'Depósito'], ['fondo', 'Fondo']], t0)}${campo('fNom', 'Nombre', i.nombre, 'maxlength="60" placeholder="Por ejemplo: lote de enero"')}
        <div class="dos">${campo('fPuesto', 'Cuánto pusiste (S/)', numero(i.monto), din)}${campo('fFecha', 'Desde', i.fecha || hoy(), `type="date" max="${hoy()}"`)}</div>
        <div data-de="mercaderia" class="dos">${campo('fUni', 'Figuras compradas', numero(i.unidades), 'inputmode="numeric" placeholder="1"')}${campo('fVen', 'Ya vendidas', numero(i.vendidas), 'inputmode="numeric" placeholder="0"')}</div>
        <div data-de="mercaderia">${campo('fGan', 'Ganancia que ya dejaron (S/)', numero(i.ganancia), din, 'Sin contar lo que te costaron.')}</div>
        <div data-de="deposito" class="dos">${campo('fTasa', 'Tasa anual, TREA (%)', numero(i.tasa), 'inputmode="decimal" placeholder="4.5"')}${campo('fPlazo', 'Plazo en días', numero(i.plazo), 'inputmode="numeric" placeholder="180"')}</div>
        <div data-de="fondo">${campo('fValor', 'Cuánto vale hoy (S/)', numero(i.valor), din, 'Míralo en la app de tu banco y actualízalo cuando quieras.')}</div>
        ${E.caja && !i.id ? `<div data-de="deposito fondo">${seg('fSale', [['si', 'Salió de mi caja'], ['no', 'Ya lo tenía aparte']], 'si')}</div><p class="suave" data-de="mercaderia">El costo de tus lotes no sale de la caja: ahí solo entra lo que ganas.</p>` : ''}
        <p class="error" id="fError" role="alert"></p>${i.id ? `<div class="fila"><button class="btn claro" type="button" id="fBorrar">Borrar</button><button class="btn">Guardar cambios</button></div>${i.tipo !== 'mercaderia' ? `<button class="liga" type="button" id="fFin">${i.fin ? 'Volver a activarla' : 'Ya la retiré'}</button>` : ''}` : '<button class="btn ancho">Anotar inversión</button>'}</form>`;
      const ve = () => hoja.querySelectorAll('[data-de]').forEach(d => { d.hidden = !d.dataset.de.split(' ').includes(marcado('fInv')); }); ve(); hoja.querySelectorAll('[name=fInv]').forEach(x => x.addEventListener('change', ve));
      const { id, ...ant } = i;
      if (id) { $('#fBorrar').onclick = async () => { if (await escribir(() => bd.borrar('inversiones/' + id))) { cerrar(); tostada('Inversión borrada', 'Deshacer', () => escribir(() => bd.set('inversiones/' + id, ant))); } }; if ($('#fFin')) $('#fFin').onclick = async () => { if (!i.fin) return abrir('volvio', { id }); const { vuelta, vueltaEn, ...sin } = ant; if (await escribir(() => bd.set('inversiones/' + id, { ...sin, fin: '' }))) cerrar(); }; }
      return async () => {
        const t = marcado('fInv'), v = L.leerMonto(val('fPuesto')), f = val('fFecha'), n = k => { const x = L.leerMonto(val(k)); return x > 0 ? x : 0; };
        if (!(v > 0)) return error('Escribe cuánto pusiste.'); if (!f || f > hoy()) return error('Elige un día que no sea futuro.');
        const d = { ...ant, tipo: t, nombre: val('fNom') || { mercaderia: 'Lote de figuras', deposito: 'Depósito a plazo', fondo: 'Fondo' }[t], monto: v, fecha: f, creado: i.creado || new Date().toISOString() };
        if (t === 'mercaderia') { d.unidades = Math.round(n('fUni')) || 1; d.vendidas = Math.round(n('fVen')); d.ganancia = n('fGan'); if (d.vendidas > d.unidades) return error('No puedes vender más figuras de las que compraste.'); }
        if (t === 'deposito') { d.tasa = n('fTasa'); d.plazo = Math.round(n('fPlazo')); if (!d.tasa) return error('Escribe la tasa anual. Está en tu contrato o en la app del banco.'); if (d.tasa > 100) return error('Esa tasa es demasiado alta. Revísala.'); }
        if (t === 'fondo') d.valor = val('fValor') ? n('fValor') : v; if (!id && t !== 'mercaderia' && E.caja) { d.caja = marcado('fSale') !== 'no'; if (d.caja && L.cuentaEnCaja(cfg.caja, d) && v > E.caja.libre + .005) return error(`En tu caja solo hay ${S(Math.max(0, E.caja.libre))} libres. Si ya lo tenías aparte, márcalo arriba.`); }
        if (id) { if (await escribir(() => bd.set('inversiones/' + id, d))) { cerrar(); tostada('Cambios guardados'); } return; } const nid = nuevoId(f);
        await conObra(() => bd.set('inversiones/' + nid, d), () => invs.some(x => x.id === nid), antes => ({ obra: 'inversion', con: { tipo: t, ...conCaja(antes) }, titulo: d.nombre, monto: v, clase: 'oro', sub: t === 'mercaderia' ? `${d.unidades} ${d.unidades === 1 ? 'figura lista' : 'figuras listas'} para vender` : t === 'deposito' ? `Al ${d.tasa} % anual${d.plazo ? ` por ${d.plazo} días` : ''}` : 'Un dron nuevo entra a tu hangar', avisa: 'Un dron nuevo entró a tu hangar' }));
      };
    },
    // Retirar un depósito o fondo: lo que devuelve, con su ganancia, entra a la caja
    volvio(a) {
      const i = invs.find(x => x.id === a.id); if (!i) return; const w = L.valorInversion(i, hoy()), sug = Math.round((w.puesto + w.gana) * 100) / 100;
      hoja.innerHTML = `<form>${cab('¿Cuánto te devolvieron?')}<p>${esc(i.nombre)}. Pusiste ${S(w.puesto)}. Escribe el total que recibiste, con su ganancia.</p>${monto(numero(sug))}${PASO}<p class="error" id="fError" role="alert"></p><button class="btn ancho">Ya la retiré</button></form>`;
      visorCaja(v => ({ tipo: 'retiro', monto: v, fecha: hoy(), creado: ahoraEs() }));
      return async () => {
        const v = L.leerMonto(val('fMonto')); if (!(v >= 0)) return error('Escribe cuánto recibiste. Si no te devolvieron nada, pon 0.'); const { id, ...ant } = i, g = v - w.puesto;
        await conObra(() => bd.set('inversiones/' + id, { ...ant, fin: hoy(), vuelta: v, vueltaEn: ahoraEs() }), () => invs.find(x => x.id === id)?.fin, antes => alivio(antes, { obra: 'vuelveCaja', con: { tipo: i.tipo, monto: v, ...conCaja(antes) }, titulo: i.nombre, monto: v, texto: 'Terminada', signo: '+', clase: 'oro', sub: `${Math.abs(g) < .005 ? 'Volvió lo mismo que pusiste' : g > 0 ? `Ganaste ${S(g)}` : `Volvió con ${S(-g)} menos`}${E.caja ? '. Ya está en tu caja' : ''}`, avisa: 'Inversión terminada' }));
      };
    },
    // Ver, abrir y cuadrar la caja
    caja(a = {}) {
      const c = E.caja, abre = !c || a.contar;
      if (!abre) {
        const n = L.dias(c.dia, hoy()), desde = n < 2 ? nomDia(c.dia).toLowerCase() : `el ${new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long' }).format(L.deFecha(c.dia))}`, f = (t, v, s = '') => Math.abs(v) > .005 ? `<li><span>${t}</span><b class="num ${v > 0 ? 'mas' : ''}">${s || (v > 0 ? '+' : '−')}${S(Math.abs(v))}</b></li>` : '', u = movs.filter(m => pesoDe(m)).sort((x, y) => String(x.creado) < String(y.creado) ? 1 : -1).slice(0, 5);
        hoja.innerHTML = `<form>${cab('Tu caja registradora')}<div class="caja ${c.total < 0 ? 'mal' : ''}">${retrato('o:registradora', '', CREMA)}<div><p>${c.total < 0 ? 'Está en rojo' : 'Hay'}</p><b class="num grande">${S(c.total)}</b></div></div>
          <ul class="cuentas"><li><span>Contaste ${desde}</span><b class="num">${S(c.inicial)}</b></li>${f('Entró', c.entro)}${f('Pagaste', -c.salio)}${f(c.guardo > 0 ? 'Guardaste para tus metas' : 'Sacaste de tus ahorros', -c.guardo)}${f(c.invirtio > 0 ? 'Pusiste en depósitos o fondos' : 'Volvió de depósitos o fondos', -c.invirtio)}${c.apartado > .005 ? `<li><span>Apartado para tus pagos</span><b class="num">${S(c.apartado)}</b></li><li><span>Libre para usar</span><b class="num">${S(Math.max(0, c.libre))}</b></li>` : ''}</ul>
          ${u.length ? `<div><h3>Lo último</h3>${u.map(m => `<button class="mov" type="button" data-mov="${esc(m.id)}">${ico(m.tipo === 'ingreso' && m.categoria === 'Ventas' ? L.trofeoDe(m.monto).id : deCat(m.categoria))}<span><b>${esc(m.detalle || m.categoria)}</b><small>${nomDia(m.fecha)}</small></span><span class="num ${pesoDe(m) > 0 ? 'mas' : ''}">${pesoDe(m) > 0 ? '+' : '−'}${S(m.monto)}</span></button>`).join('')}</div>` : ''}
          <p class="suave">Cada cierto tiempo cuenta tu dinero de verdad. Si no coincide, cuadra la caja.</p><button class="btn ancho" type="button" data-ac="cuadrar">Cuadrar caja</button></form>`;
        return async () => {};
      }
      const hist = c ? null : Math.round(movs.reduce((t, m) => t + (m.tipo === 'ingreso' && m.categoria !== L.INTERNO || m.tipo === 'retiro' ? m.monto : m.tipo === 'gasto' || m.tipo === 'ahorro' ? -m.monto : 0), 0) * 100) / 100;
      hoja.innerHTML = `<form>${cab(c ? 'Cuadrar caja' : 'Abre tu caja registradora')}<p>${c ? `Según lo que anotaste debería haber <strong>${S(c.total)}</strong>. Cuenta tu dinero: ¿cuánto hay de verdad?` : '¿Cuánto dinero tienes hoy para gastar y pagar? Suma tu efectivo, tu Yape y tu banco.'}</p>${monto()}
        ${hist > 0 ? `<div class="chips" style="justify-content:center"><button type="button" data-pon="${hist}">Según tus anotaciones, ${S(hist)}</button></div>` : ''}<p class="paso" id="fDif" aria-live="polite" hidden></p>
        <p class="suave">No cuentes lo que ya guardaste para tus metas ni lo que separas para reponer figuras.</p><p class="error" id="fError" role="alert"></p><button class="btn rojo ancho">${c ? 'Cuadrar' : 'Abrir mi caja'}</button></form>`;
      if (c) hoja.querySelector('form').addEventListener('input', () => { const v = L.leerMonto(val('fMonto')), d = Math.round((v - c.total) * 100) / 100, p = $('#fDif'); p.hidden = !(v >= 0); p.classList.toggle('mal', d < 0); p.textContent = d === 0 ? '¡Cuadra exacto!' : d < 0 ? `Faltan ${S(-d)}. Si recuerdas un gasto sin anotar, mejor anótalo.` : `Sobran ${S(d)}. Si recuerdas un ingreso sin anotar, mejor anótalo.`; });
      return async () => {
        const v = L.leerMonto(val('fMonto')); if (!(v >= 0)) return error('Escribe cuánto dinero hay. Si no hay nada, pon 0.'); const desde = ahoraEs(), d = c ? Math.round((v - c.total) * 100) / 100 : 0;
        await conObra(() => bd.update('config/jugador', { caja: { inicial: v, desde, dia: hoy() } }), () => cfg.caja?.desde === desde, antes => alivio(antes, { obra: c ? 'cuadrarCaja' : 'abrirCaja', con: { caja: v }, titulo: c ? 'Caja cuadrada' : 'Tu caja está abierta', monto: v, texto: 'S/ 0', clase: 'oro', sub: c ? (d ? `${d > 0 ? 'Sobraban' : 'Faltaban'} ${S(Math.abs(d))}` : 'Coincide exacto') : 'Lo que ganes entra aquí y lo que pagues sale de aquí', avisa: c ? 'Caja cuadrada' : 'Tu caja está abierta', luego: c ? '' : 'Anota tu próxima venta y mira cómo entra.' }));
      };
    },
    vender(a) {
      const i = invs.find(x => x.id === a.id); if (!i) return;
      hoja.innerHTML = `<form>${cab('Vendí una figura')}<p>De ${esc(i.nombre)}. ¿Cuánto ganaste, ya sin contar lo que te costó?</p>${monto()}${PASO}<p class="suave">También se anota como ingreso de la empresa.</p><p class="error" id="fError" role="alert"></p><button class="btn ancho">Anotar venta</button></form>`; visorCaja(v => ({ tipo: 'ingreso', categoria: 'Ventas', monto: v, fecha: hoy(), creado: ahoraEs() }));
      return async () => { const t = val('fMonto'), v = L.leerMonto(t); if (!(v >= 0)) return error('Escribe tu ganancia. Si no ganaste nada, pon 0.'); const f = hoy();
        const vend = (i.vendidas || 0) + 1, nid = nuevoId(f);
        await conObra(async () => { await bd.update('inversiones/' + i.id, { vendidas: vend, ganancia: Math.round(((i.ganancia || 0) + v) * 100) / 100 }); if (v > 0) await bd.set('movimientos/' + nid, { tipo: 'ingreso', cuenta: 'empresa', monto: v, categoria: 'Ventas', detalle: `Figura de ${i.nombre} (ganancia)`, fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString() }); }, () => invs.find(x => x.id === i.id)?.vendidas === vend && (!v || movs.some(x => x.id === nid)), antes => { const q = v > 0 ? premiosDe(antes, f.slice(0, 7), v) : null; return alivio(antes, { obra: 'ventaLote', con: { monto: v, trofeo: q?.t.id, ...conCaja(antes) }, extra: q?.extra, luego: q?.luego, titulo: `Vendiste una de ${i.nombre}`, monto: v, texto: 'Vendida', signo: '+', clase: 'oro', sub: vend >= i.unidades ? 'Vendiste todo el lote' : `Te quedan ${i.unidades - vend} en stock`, avisa: `Venta anotada: +${S(v)}` }); }); };
    },
    valor(a) {
      const i = invs.find(x => x.id === a.id); if (!i) return; hoja.innerHTML = `<form>${cab('¿Cuánto vale hoy?')}<p>${esc(i.nombre)}. Pusiste ${S(i.monto)}.</p>${monto(numero(i.valor))}<p class="error" id="fError" role="alert"></p><button class="btn ancho">Guardar valor</button></form>`;
      return async () => { const v = L.leerMonto(val('fMonto')); if (!(v >= 0)) return error('Escribe el valor de hoy.'); const an = i.valor ?? i.monto; await conObra(() => bd.update('inversiones/' + i.id, { valor: v }), () => invs.find(x => x.id === i.id)?.valor === v, () => v === an ? { avisa: 'Valor actualizado', obra: 'valor', con: { sube: true }, titulo: i.nombre, monto: v, sub: 'Sigue igual' } : { obra: 'valor', con: { sube: v > an }, titulo: i.nombre, monto: v, clase: v > an ? 'oro' : 'gasto', sub: `${v > an ? 'Subió' : 'Bajó'} ${S(Math.abs(v - an))} desde la última vez`, avisa: 'Valor actualizado' }); };
    },
    ajustes() {
      const p = L.planDe(cfg, hoy().slice(0, 7)), m = E.meta;
      hoja.innerHTML = `<form>${cab('Ajustes')}${campo('fRobot', 'Nombre de tu robot', m.robot, 'maxlength="20"')}
        <div class="dos">${campo('fMeta', 'Tu meta', m.nombre, 'maxlength="40"')}${campo('fPrecio', 'Precio (S/)', m.precio, din)}</div>
        <div class="dos">${campo('fPer', 'Límite personal al mes', p.personal, din)}${campo('fAho', 'Ahorro al mes', p.ahorro, din)}</div>
        ${campo('fEmp', 'Límite de la empresa al mes', numero(p.empresa), din, 'Vacío si no quieres límite. Si lo pasas, también lastima a tu robot.')}
        ${seg('fSon', [['si', 'Con sonido'], ['no', 'Sin sonido']], cfg.sonido === false ? 'no' : 'si')}${seg('fAni', [['si', 'Escenas al anotar'], ['no', 'Sin escenas']], cfg.animaciones === false ? 'no' : 'si')}
        <p class="error" id="fError" role="alert"></p><button class="btn ancho">Guardar ajustes</button>${tipoBD === 'local' ? '<button class="liga" type="button" data-ac="datos">Copias de tus datos</button>' : ''}</form>`;
      return async () => { const pr = L.leerMonto(val('fPrecio')), pe = L.leerMonto(val('fPer')), ah = L.leerMonto(val('fAho')), em = val('fEmp') ? L.leerMonto(val('fEmp')) : 0;
        if (!(pr > 0) || !(pe > 0) || !(ah > 0) || !(em >= 0)) return error('El precio, el límite personal y el ahorro deben ser mayores que cero.');
        if (await escribir(() => bd.update('config/jugador', { sonido: marcado('fSon') === 'si', animaciones: marcado('fAni') === 'si', metas: { [cfg.metaId]: { nombre: val('fMeta') || m.nombre, robot: val('fRobot') || m.robot, precio: pr } }, planes: { [hoy().slice(0, 7)]: { personal: pe, empresa: em, ahorro: ah } } }))) { cerrar(); tostada('Ajustes guardados'); } };
    },
    // Copias de respaldo: un archivo de texto que la persona guarda donde quiera
    datos(a) {
      if (a.copia) {
        const n = Object.keys(a.copia).filter(k => k !== 'config/jugador'), corto = f => new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long' }).format(L.deFecha(f)), con = !!a.copia['config/jugador'], fs = n.map(k => a.copia[k].fecha).sort();
        hoja.innerHTML = `<form>${cab('Recuperar copia')}<p>Tiene ${n.length} ${n.length === 1 ? 'anotación' : 'anotaciones'}${fs.length ? `, ${fs[0] === fs.at(-1) ? 'del ' + corto(fs[0]) : `del ${corto(fs[0])} al ${corto(fs.at(-1))}`}` : ''}.${con ? ' También trae tu robot y tus metas.' : ''}</p>
          <button class="btn rojo ancho" type="button" data-copia="juntar">Sumarla a lo que tengo</button>${con ? '<button class="btn claro ancho" type="button" data-copia="cambiar">Reemplazar todo por la copia</button><p class="suave">Al reemplazar se quita lo que hay ahora en este celular. Puedes deshacerlo enseguida.</p>' : ''}</form>`;
      } else {
        const c = ultimaCopia(), n = movs.length + invs.length + progs.length;
        hoja.innerHTML = `<form>${cab('Copias de tus datos')}<p>Tus cuentas (${n} ${n === 1 ? 'anotación' : 'anotaciones'}) viven solo en este equipo. Si lo pierdes o borras la app, se van con él. Una copia te las devuelve.</p>
          <p class="suave">${c ? `Última copia: ${nomDia(c).toLowerCase()}.` : 'Todavía no has guardado ninguna copia.'}</p>
          <button class="btn rojo ancho" type="button" data-copia="guardar">Guardar una copia</button><button class="btn claro ancho" type="button" data-copia="buscar">Recuperar una copia</button>
          <p class="error" id="fError" role="alert"></p>${App.activa ? `<p class="suave">${App.lista ? 'El juego está guardado en este equipo y funciona sin internet.' : 'El juego todavía se está guardando para usarlo sin internet.'} Versión ${esc(App.version)}.</p>` : ''}</form>`;
      }
      return async () => {};
    },
    nuevaMeta() {
      hoja.innerHTML = `<form>${cab('Tu próxima meta')}<p>${esc(E.meta.robot)} ya es grande y se queda así. Con esta meta, cada mejora se vuelve más poderosa y cambia de color.</p><div class="dos">${campo('fMeta', '¿Qué quieres comprar?', '', 'maxlength="40"')}${campo('fPrecio', 'Cuánto cuesta (S/)', '', din)}</div><p class="error" id="fError" role="alert"></p><button class="btn rojo ancho">Empezar meta</button></form>`;
      return async () => { const pr = L.leerMonto(val('fPrecio')); if (!val('fMeta')) return error('Escribe qué quieres comprar.'); if (!(pr > 0)) return error('Escribe cuánto cuesta.'); const id = 'm' + Date.now().toString(36), r = E.meta.robot; if (await escribir(() => bd.update('config/jugador', { metaId: id, metas: { [cfg.metaId]: { fin: hoy() }, [id]: { nombre: val('fMeta'), precio: pr, previo: 0, robot: r, inicio: hoy() } } }))) { cerrar(); son.pieza(); globo('Nueva meta. ¡Vamos por más poder!'); } };
    },
  };
  let mandar = null, ocupado = false;
  const CLAVE_COPIA = 'hangar-copia', ultimaCopia = () => { try { return localStorage.getItem(CLAVE_COPIA) || ''; } catch { return ''; } };
  async function guardarCopia() {
    const h = hoy(), txt = JSON.stringify({ app: 'hangar', formato: 1, fecha: h, datos: bd.todo() }, null, 1), nombre = `hangar-copia-${h}.txt`, f = new File([txt], nombre, { type: 'text/plain' });
    if (App.movil && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Copia de Hangar' }); } catch (e) { if (e.name === 'AbortError') return; return error('No se pudo guardar la copia. Inténtalo otra vez.'); } }
    else { const x = document.createElement('a'); x.href = URL.createObjectURL(f); x.download = nombre; document.body.append(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(x.href), 20000); }
    try { localStorage.setItem(CLAVE_COPIA, h); } catch {} cerrar(); avisoCopia(); tostada('Copia guardada');
  }
  // Solo entra lo que tiene la forma correcta: el archivo pudo cambiar en el camino
  function leerCopia(txt) {
    const j = JSON.parse(txt); if (j?.app !== 'hangar' || !j.datos || typeof j.datos !== 'object') throw 0; const r = {}, limpio = o => !o || typeof o !== 'object' || (!Array.isArray(o) && Object.keys(o).every(k => /^[\w-]+$/.test(k) && k !== '__proto__' && limpio(o[k])));
    for (const k of Object.keys(j.datos)) {
      const v = j.datos[k], c = k.split('/')[0]; if (!/^(config\/jugador|(movimientos|inversiones|programados)\/[\w-]{1,80})$/.test(k) || !v || typeof v !== 'object') throw 0;
      if (c === 'config') { if (!limpio(v) || !v.metas?.[v.metaId] || !v.planes) throw 0; } else if (!/^\d{4}-\d\d-\d\d$/.test(v.fecha) || ('monto' in v && !(Number.isFinite(v.monto) && v.monto >= 0))) throw 0;
      r[k] = v;
    }
    if (!Object.keys(r).length) throw 0; return r;
  }
  function buscarCopia() {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.txt,.json,text/plain,application/json'; i.id = 'archivoCopia'; i.hidden = true; document.body.append(i);
    i.onchange = async () => { const f = i.files[0]; i.remove(); if (!f) return; let c; try { c = leerCopia(await f.text()); } catch { return tostada('Ese archivo no es una copia de Hangar.'); } if (!cfg && c['config/jugador']) return ponerCopia(c, true); abrir('datos', { copia: c }); };
    i.click();
  }
  async function ponerCopia(c, todo) {
    const antes = bd.todo(), id = cfg?.metaId; let n = c;
    if (!todo) { n = {}; for (const k in c) if (k !== 'config/jugador') n[k] = c[k].metaId && cfg && !cfg.metas[c[k].metaId] ? { ...c[k], metaId: id } : c[k]; n = { ...n, ...antes }; }
    const era = ob; if (n['config/jugador']) ob = null; if (!await escribir(() => bd.traer(n))) { ob = era; return; }
    cerrar(); if (cfg) { ir('hangar'); son.pieza(); } const m = Object.keys(n).length - Object.keys(antes).length;
    tostada(todo ? 'Copia recuperada' : m ? `Se sumaron ${m} ${m === 1 ? 'anotación' : 'anotaciones'}` : 'Ya tenías todo lo de esa copia', Object.keys(antes).length && m ? 'Deshacer' : '', () => escribir(() => bd.traer(antes)));
  }
  function avisoCopia() {
    if (!App.activa || tipoBD !== 'local' || !cfg) return; const c = ultimaCopia() || cfg.inicio, n = Math.round((Date.parse(hoy()) - Date.parse(c)) / 864e5);
    if (n >= 7 && movs.length) aviso(`Hace ${n} días que no guardas una copia de tus cuentas.`, 'Guardar', () => abrir('datos')); else aviso('');
  }
  function abrir(n, a = {}, campos) { document.body.append($('#tostada')); mandar = HOJAS[n](a); if (!mandar) return; hojaAct = { n, a }; if (!hoja.open) hoja.showModal(); hoja.scrollTop = 0; if (campos) restaurar(campos); else if (matchMedia('(pointer:fine)').matches) $('#fMonto')?.focus(); else hoja.querySelector('h2').tabIndex = -1, hoja.querySelector('h2').focus(); }
  function arrastrable() {
    let y0 = 0, y = 0, id = null, ult = 0, yu = 0, vel = 0; const suelta = () => { hoja.style.transition = hoja.style.transform = ''; };
    hoja.addEventListener('pointerdown', e => { if (id !== null || innerWidth >= 900 || e.target.closest('button,input,select') || !(e.target.closest('.sep')?.querySelector('#hojaTitulo') || e.clientY - hoja.getBoundingClientRect().top < 26)) return; id = e.pointerId; y0 = yu = e.clientY; y = vel = 0; ult = e.timeStamp; try { hoja.setPointerCapture(id); } catch {} });
    hoja.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = e.clientY - y0; y = d > 0 ? d : -Math.sqrt(-d); vel = (e.clientY - yu) / Math.max(1, e.timeStamp - ult); yu = e.clientY; ult = e.timeStamp; hoja.style.transition = 'none'; hoja.style.transform = `translateY(${y}px)`; });
    const fin = e => { if (e.pointerId !== id) return; id = null; const va = e.type === 'pointerup' && y > 24 && vel > -.11 && (vel > .11 || y > 130); hoja.style.transition = ''; if (va) { cerrar(); requestAnimationFrame(suelta); } else requestAnimationFrame(() => { hoja.style.transform = ''; }); };
    hoja.addEventListener('pointerup', fin); hoja.addEventListener('pointercancel', fin);
  }
  function cerrar() { hojaAct = null; document.body.append($('#tostada')); if (hoja.open) hoja.close(); }
  hoja.addEventListener('close', () => { hojaAct = null; });
  hoja.addEventListener('submit', async e => { e.preventDefault(); if (ocupado) return; ocupado = true; try { await mandar(); } finally { ocupado = false; } });
  hoja.addEventListener('click', e => { if (e.target === hoja || e.target.closest('[data-cerrar]')) return cerrar(); const p = e.target.closest('[data-pon]'); if (p) { $('#fMonto').value = p.dataset.pon; $('#fMonto').dispatchEvent(new Event('input', { bubbles: true })); son.toque(); } });
  const leerCampos = () => Object.fromEntries($$('#hoja input,#hoja select,#inicio input').filter(i => i.id).map(i => [i.id, i.type === 'radio' ? i.checked : i.value]));
  function restaurar(c) { for (const pasada of [1, 2]) for (const k in c) { const e = document.getElementById(k); if (!e) continue; if (e.type === 'radio') { if (c[k] && !e.checked) { e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); } } else e.value = c[k]; } }

  /* ---------- Combate ---------- */
  const espera = ms => new Promise(r => setTimeout(r, quieto ? Math.min(ms, 300) : ms));
  // Un ataque completo contra cualquier rival: apuntar, pegar y mostrar el daño
  async function asalto(o) {
    const P = $('#pelea'); P.hidden = false; Escena.poner({ ...datosEscena(o.antes), caja: datosEscena().caja, enemigo: o.id, tam: o.tam || 1, vencido: false, pct: o.antes === E ? E.crece : o.antes.crece }); Escena.combate(true);
    P.innerHTML = `<div class="arriba"><h2>${esc(o.nombre)}</h2><div class="medidor"><i id="vida" style="width:${Math.max(o.final ? 7 : 0, o.queda / o.vida * 100)}%"></i></div><p>${o.nota}</p></div><div class="abajo"><p>${quieto ? 'Tu golpe está listo.' : 'Toca cuando la aguja pase por el rojo.'}</p>${quieto ? '' : '<div class="punteria"><i></i></div>'}<button class="btn rojo ancho" type="button" id="pegar" style="min-height:62px;font-size:21px">${o.final ? 'Golpe final' : 'Golpear'}</button></div>`;
    let x = 0, vivo = true; const t0 = performance.now(), ag = P.querySelector('.punteria i'), mueve = t => { if (!vivo) return; const k = ((t - t0) / 950) % 2; x = k < 1 ? k : 2 - k; if (ag) ag.style.left = Math.max(0, Math.min(1, x)) * 100 + '%'; requestAnimationFrame(mueve); }; if (!quieto) requestAnimationFrame(mueve);
    $('#pegar').focus({ preventScroll: true }); await new Promise(r => { $('#pegar').addEventListener('pointerdown', r, { once: true }); $('#pegar').addEventListener('click', r, { once: true }); }); vivo = false;
    const e = Math.abs(x - .5), mult = quieto ? 1.2 : e <= .07 ? 1.5 : e <= .18 ? 1.2 : 1, pal = mult === 1.5 ? 'Golpe perfecto' : mult === 1.2 ? 'Buen golpe' : 'Golpe débil', dan = o.dano(mult), muere = o.muere(dan), cual = elegirAtaque(mult, muere, o.antes); $('#pegar').disabled = true; o.apunta?.(mult);
    const impacto = () => { vibra(mult > 1.2 ? [40, 30, 90] : 45); const s = document.createElement('span'); s.className = 'dano'; s.textContent = '−' + (o.soles ? S(dan) : Math.round(dan)); P.append(s); setTimeout(() => s.remove(), 1200); if (!o.fijo) $('#vida').style.width = Math.max(0, o.queda - dan) / o.vida * 100 + '%'; };
    if (!quieto) { const p = document.createElement('p'); p.className = 'poder'; p.textContent = nomAtaque(cual); P.append(p); setTimeout(() => p.remove(), 2600); }
    await Escena.golpe(cual, muere, impacto, o.rinde && o.rinde(dan)); await espera(350); return { mult, dan, muere, pal, cual };
  }
  // Atacar un gasto programado. Apartar baja su vida; pagarlo de verdad lo vence.
  async function cazar(m, v, pago, f = hoy()) {
    if (peleando) return; const antes = E, t = tab, y = $('#panel').scrollTop, id = nuevoId(f), d = { tipo: pago ? 'gasto' : 'aparte', cuenta: m.cuenta === 'empresa' ? 'empresa' : 'personal', monto: v, categoria: m.categoria, detalle: m.nombre, fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString(), prog: m.id, periodo: m.periodo, vence: m.vence, golpe: 1, ...(pago ? { gusto: false } : {}) };
    congela = true; peleando = true; if (!await escribir(() => bd.set('movimientos/' + id, d))) { congela = peleando = false; pintar(); return; } await visto(() => movs.some(x => x.id === id));
    if (!Escena.lista || cfg.animaciones === false) { congela = peleando = false; pintar(); tostada(pago ? `Venciste a ${m.nombre}. Gasto de ${S(v)} anotado.` : `Apartaste ${S(v)} para ${m.nombre}`); return; }
    ir('hangar'); grande(true); Escena.activar(true); const P = $('#pelea'), bicho = L.MONSTRUOS[m.bicho], queda = pago ? 0 : Math.max(0, m.queda - v), listo = queda <= .005;
    try {
      if (pago && !quieto && 'caja' in conCaja(antes)) { $('#obra').hidden = false; rotulo({ titulo: 'Pagas ' + m.nombre, monto: v, signo: '−', clase: 'gasto', sub: E.caja.total < 0 ? `Tu caja queda en rojo: faltan ${S(E.caja.rojo)}` : `En tu caja quedan ${S(E.caja.total)}` }); await Escena.actuar('pagoCaja', { monto: v, caja: E.caja.total }, false); $('#obra').hidden = true; }
      const { pal } = await asalto({ antes, id: m.bicho, tam: m.tam, nombre: m.nombre, vida: m.monto, queda: m.queda, soles: true, final: pago, nota: `${bicho}. ${cuando(m)}`, dano: () => v, muere: () => pago, rinde: () => listo, apunta: k => { if (k > 1) escribir(() => bd.update('movimientos/' + id, { golpe: k })); } });
      const mal = E.dano > antes.dano + .005;
      P.querySelector('.arriba').innerHTML = ''; P.querySelector('.arriba').style.background = 'none'; P.querySelector('.abajo').innerHTML = `<h2>${pago ? `Venciste a ${esc(m.nombre)}` : listo ? `${bicho} está acorralado` : pal}</h2><p>${pago ? `Pagaste ${S(v)} y quedó anotado como gasto.${m.apartado > v + .005 ? ` Te sobran ${S(m.apartado - v)} de lo que apartaste.` : ''}${mal ? ` Te pasaste de tu límite: guarda ${S(E.dano)} para curar a ${esc(E.meta.robot)}.` : ''}${E.caja?.rojo > (antes.caja?.rojo || 0) + .005 ? ` Tu caja quedó en rojo: faltan ${S(E.caja.rojo)}.` : ''}${m.cada === 'una' ? '' : ` Volverá ${m.cada === 'mes' ? 'el próximo mes' : 'la próxima semana'}.`}` : listo ? `Ya tienes los ${S(m.monto)}. Cuando lo pagues, vuelve para el golpe final.` : `Apartaste ${S(v)}. Le quedan ${S(queda)} de vida.`}</p><p class="num" style="font-size:24px" ${E.xp > antes.xp ? '' : 'hidden'}>+${E.xp - antes.xp} puntos</p><button class="btn ancho" type="button" id="volver">Volver</button>`;
      if (pago) son.pieza(); else son.moneda(); $('#volver').focus({ preventScroll: true }); await new Promise(r => { $('#volver').onclick = r; }); P.hidden = true; await Escena.combate(false);
      if (E.nivel > antes.nivel && !quieto) { $('#obra').hidden = false; rotulo({ titulo: 'Subiste de nivel', texto: `Nivel ${E.nivel}`, sub: E.rango === antes.rango ? `+${E.xp - antes.xp} puntos` : `Ahora eres ${E.rango.toLowerCase()}`, clase: 'oro' }); await Escena.actuar('nivel'); }
    } catch (e) { console.error(e); }
    P.hidden = true; $('#obra').hidden = true; grande(false); congela = peleando = false; ir(t); pintar(); $('#panel').scrollTop = y; globo(pago ? `¡${m.nombre} cayó! Uno menos.` : listo ? '¡Lo tengo acorralado!' : '¡Le dolió! Sigamos apartando.');
  }
  // Práctica: ver un ataque sin anotar nada
  async function practicar(id) {
    if (peleando || !Escena.lista) return; cerrar(); const t = tab; congela = peleando = true; ir('hangar'); grande(true); Escena.activar(true); const o = $('#obra'); o.hidden = false; rotulo({ titulo: 'Práctica', texto: '', sub: nomAtaque(id) });
    try { Escena.poner({ ...datosEscena(), vencido: false }); await Escena.combate(true); await Escena.golpe(id, false); await espera(500); await Escena.combate(false); } catch (e) { console.error(e); }
    o.hidden = true; grande(false); congela = peleando = false; ir(t); pintar();
  }
  async function pelear(v, mid = cfg.metaId) {
    if (peleando) return; const antes = E, f = hoy(), id = nuevoId(f), d = { tipo: 'ahorro', cuenta: 'personal', monto: v, categoria: 'Ahorro', detalle: 'Para ' + (E.metas.find(m => m.id === mid)?.nombre || 'mi meta'), fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString(), metaId: mid, golpe: 1 };
    congela = true; peleando = true; // El dinero se anota primero: si cierras a mitad de la pelea, no se pierde.
    if (!await escribir(() => bd.set('movimientos/' + id, d))) { congela = peleando = false; pintar(); return; } await visto(() => movs.some(x => x.id === id));
    const mt = E.metas.find(m => m.id === mid), ma = antes.metas.find(m => m.id === mid);
    ir('hangar'); grande(true); Escena.activar(true); const P = $('#pelea'), n = antes.enemigo, entrena = n.vencido, anim = Escena.lista && !quieto && cfg.animaciones !== false;
    if (anim) { $('#obra').hidden = false; rotulo({ titulo: 'Ahorraste para ' + mt.nombre, monto: v, signo: '+', clase: 'oro', sub: `Llevas ${S(mt.guardado)} de ${S(mt.precio)}${E.caja ? `. En tu caja quedan ${S(E.caja.total)}` : ''}` }); await Escena.actuar('ahorro', { pct: E.crece, monto: v, ...conCaja(antes) }, false); $('#obra').hidden = true; }
    const { mult, dan, muere, pal } = await asalto({ antes, id: n.id, nombre: n.nombre, vida: n.vida, queda: entrena ? n.vida : n.queda, nota: entrena ? 'Ya lo venciste este mes. Este golpe es de práctica, pero tu ahorro cuenta igual.' : `${Math.ceil(n.queda)} puntos de vida`, dano: m => v * m, muere: d => !entrena && d >= n.queda - .005, fijo: entrena, apunta: m => { if (m > 1) escribir(() => bd.update('movimientos/' + id, { golpe: m })); } });
    const nuevas = E.piezas.slice(antes.ganadas, E.ganadas), rep = antes.dano > .005;
    P.querySelector('.arriba').innerHTML = ''; P.querySelector('.arriba').style.background = 'none'; P.querySelector('.abajo').innerHTML = `<h2>${muere ? `Venciste a ${n.nombre}` : pal}</h2><p>Guardaste ${S(v)}${mult > 1 ? ` y pegaste ${Math.round(dan)}` : ''}. ${rep ? (E.dano > .005 ? `Te falta guardar ${S(E.dano)} para terminar de curarlo. ` : `${esc(E.meta.robot)} quedó curado. `) : ''}Llevas ${S(mt.guardado)} de ${S(mt.precio)} para ${esc(mt.nombre)}.</p><p id="gano" class="num" style="font-size:24px" ${nuevas.length || E.xp > antes.xp ? '' : 'hidden'}>+${E.xp - antes.xp} puntos</p><button class="btn ancho" type="button" id="volver">${nuevas.length ? `Ver crecer a ${esc(E.meta.robot)}` : 'Volver al hangar'}</button>`;
    son.moneda(); $('#volver').focus({ preventScroll: true }); await new Promise(r => { $('#volver').onclick = r; });
    P.hidden = true; grande(false); ir('hangar'); await Escena.combate(false); const danada = antes.piezas.some((p, i) => ['averiada', 'suelta'].includes(p.estado) && p.estado !== E.piezas[i].estado);
    if (danada) { globo('¡Gracias! Ya me siento mejor.'); await Escena.actuar('reparar', { d: { ...datosEscena(), piezas: E.piezas.map((q, i) => i >= antes.ganadas ? { ...q, estado: 'falta' } : q) } }); }
    const vivas = nuevas.filter(p => p.estado === 'lista');
    if (vivas.length) { if (anim) { grande(true); $('#obra').hidden = false; rotulo({ titulo: `${E.meta.robot} creció`, texto: vivas.at(-1).nombre, sub: `${vivas.length > 1 ? 'Nuevos ataques' : 'Nuevo ataque'}: ${vivas.slice(-3).map(p => ataqueDe(p.id).nombre).join(', ')}`, clase: 'oro' }); vibra([40, 60, 40, 60, 120]); await Escena.actuar('evoluciona', { d: datosEscena(), fuerte: E.ganadas > 6 }); $('#obra').hidden = true; grande(false); ir('hangar'); } globo(`¡Crecí! Ya sé usar ${ataqueDe(vivas.at(-1).id).nombre}.`); }
    const cumplida = mt.falta <= .005 && ma.falta > .005, sube = E.nivel > antes.nivel; congela = false; pintar();
    if (anim && (cumplida || sube)) { grande(true); $('#obra').hidden = false; if (sube) { rotulo({ titulo: 'Subiste de nivel', texto: `Nivel ${E.nivel}`, sub: E.rango === antes.rango ? `+${E.xp - antes.xp} puntos` : `Ahora eres ${E.rango.toLowerCase()}`, clase: 'oro' }); await Escena.actuar('nivel', {}, !cumplida); } if (cumplida) { rotulo({ titulo: NIVEL[mt.nivel] + ' cumplida', texto: mt.nombre, sub: `Juntaste ${S(mt.guardado)}`, clase: 'oro' }); await Escena.actuar('meta'); } $('#obra').hidden = true; grande(false); ir('hangar'); }
    peleando = false; if (cumplida) globo(`¡Lo logramos! Ya tienes para ${mt.nombre}.`);
    else if (!nuevas.length) globo(E.piezas[E.ganadas] ? `Faltan ${S(E.paraCrecer)} para volver a crecer.` : '¡Ya soy un titán!');
  }

  /* ---------- Primera vez ---------- */
  function crear(estado) {
    ob = estado || { paso: 0, v: {} }; document.body.classList.add('creando'); $('#inicio').hidden = false; Escena.activar(true);
    const pinta = () => {
      if (App.activa && App.movil && !App.instalada && !ob.web && tipoBD === 'local') return instala();
      const v = ob.v, g = (k, d = '') => v[k] ?? d;
      const pasos = [
        `<h1>Te presento a Kusi</h1><p>Es chiquito y tiene hambre de ahorro. Con cada sol que guardes crece, gana mejoras y aprende ataques nuevos. Tus gastos programados serán los monstruos.</p>${campo('oRobot', '¿Cómo se va a llamar?', g('oRobot', 'Kusi'), 'maxlength="20"')}<button class="btn rojo ancho">Seguir</button>${tipoBD !== 'ejemplo' ? '<button class="liga" type="button" id="oEj">Ver antes un ejemplo</button>' : ''}${tipoBD === 'local' ? '<button class="liga" type="button" data-copia="buscar">Ya tengo una copia</button>' : ''}`,
        `<h1>¿Para qué ahorras?</h1>${campo('oMeta', 'Lo que quieres comprar', g('oMeta'), 'maxlength="40" placeholder="Por ejemplo: una moto"')}<div class="dos">${campo('oPrecio', 'Cuánto cuesta (S/)', g('oPrecio'), din)}${campo('oPrevio', 'Ya tengo juntado (S/)', g('oPrevio'), din)}</div><p class="error" id="fError" role="alert"></p><div class="fila"><button class="btn claro" type="button" id="oAtras">Atrás</button><button class="btn rojo">Seguir</button></div>`,
        `<h1>Tus reglas</h1>${campo('oPer', 'Máximo para gastos personales al mes (S/)', g('oPer'), din, 'Si te pasas, tu robot se lastima, se encoge y pierde mejoras.')}${campo('oAho', 'Cuánto quieres guardar al mes (S/)', g('oAho'), din, 'Esa será la vida del enemigo de cada mes.')}<p class="suave" id="oCuenta"></p><p class="error" id="fError" role="alert"></p><div class="fila"><button class="btn claro" type="button" id="oAtras">Atrás</button><button class="btn rojo">Seguir</button></div>`,
        `<h1>Abre tu caja</h1><p>Todo lo que ganes entra a esta caja registradora y todo lo que pagues sale de aquí.</p>${campo('oCaja', '¿Cuánto dinero tienes hoy? (S/)', g('oCaja'), din, 'Suma tu efectivo, tu Yape y tu banco. No cuentes lo que ya juntaste para tu meta ni lo que usas para reponer figuras.')}<p class="error" id="fError" role="alert"></p><div class="fila"><button class="btn claro" type="button" id="oAtras">Atrás</button><button class="btn rojo">Entrar al hangar</button></div>`];
      $('#inicio').innerHTML = `<form novalidate>${pasos[ob.paso]}</form>`; const f = $('#inicio form'); document.body.style.setProperty('--alto', innerWidth >= 900 ? '0px' : f.offsetHeight + 'px');
      Escena.poner({ piezas: L.PIEZAS.map(p => ({ id: p.id, estado: 'falta' })), pct: 0, tono: 0, enemigo: null, drones: [], caja: ob.paso === 3 ? { total: L.leerMonto(v.oCaja || '') || 0 } : null });
      const guarda = () => f.querySelectorAll('input:not([type=radio])').forEach(i => { v[i.id] = i.value; });
      f.addEventListener('input', () => { guarda(); if ($('#oCaja')) Escena.letrero(L.leerMonto(v.oCaja || '') || 0); if ($('#oCuenta')) { const a = L.leerMonto(v.oAho || ''), r = L.leerMonto(v.oPrecio || '') - (L.leerMonto(v.oPrevio || '') || 0); $('#oCuenta').textContent = a > 0 && r > 0 ? `Guardando eso, llegas a tu meta en ${Math.ceil(r / a)} ${Math.ceil(r / a) === 1 ? 'mes' : 'meses'}.` : ''; } });
      if ($('#oAtras')) $('#oAtras').onclick = () => { guarda(); ob.paso--; pinta(); }; if ($('#oEj')) $('#oEj').onclick = verEjemplo;
      f.onsubmit = async e => {
        e.preventDefault(); guarda(); son.toque(); const n = k => L.leerMonto(v[k] || '');
        if (ob.paso === 1) { if (!v.oMeta?.trim()) return error('Escribe qué quieres comprar.'); if (!(n('oPrecio') > 0)) return error('Escribe cuánto cuesta.'); if (n('oPrevio') >= n('oPrecio')) return error('Ya tienes todo. Elige una meta más grande.'); }
        if (ob.paso === 2) { if (!(n('oPer') > 0)) return error('Escribe tu máximo de gastos.'); if (!(n('oAho') > 0)) return error('Escribe cuánto quieres guardar.'); }
        if (ob.paso < 3) { ob.paso++; return pinta(); }
        const h = hoy(), d = { inicio: h, sonido: true, caja: { inicial: n('oCaja') || 0, desde: ahoraEs(), dia: h }, metaId: 'm1', metas: { m1: { nombre: v.oMeta.trim(), precio: n('oPrecio'), previo: n('oPrevio') || 0, robot: v.oRobot?.trim() || 'Kusi', inicio: h } }, planes: { [h.slice(0, 7)]: { personal: n('oPer'), empresa: 0, ahorro: n('oAho') } } };
        const b = f.querySelector('.rojo'); b.disabled = true; const era = ob; ob = null; if (!await escribir(() => bd.set('config/jugador', d))) { ob = era; b.disabled = false; return; }
        cfg = d; terminarInicio(); globo('Aquí empieza todo. Anota tu próxima venta.');
      };
    };
    // En el celular primero se instala: en iPhone, lo anotado en Safari no pasa a la app instalada
    const instala = () => {
      const comp = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>', mas = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/></svg>', pts = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v.1M12 12v.1M12 19v.1" stroke-width="3.500"/></svg>';
      const pasos = App.ios ? [[comp, 'Toca <b>Compartir</b>. Si no lo ves, está en el botón ≡ o en los tres puntos, junto a la dirección.'], [mas, 'Elige <b>Agregar a Inicio</b>. Si no aparece, toca <b>Ver más</b>.']] : App.oferta ? [] : [[pts, 'Toca los <b>tres puntos</b> del navegador.'], [mas, 'Elige <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.']];
      $('#inicio').innerHTML = `<form novalidate><h1>Instálalo en tu celular</h1><p>Queda con su icono y funciona sin internet.</p>${pasos.length ? `<ol class="pasos">${pasos.map(p => `<li>${p[0]}<span>${p[1]}</span></li>`).join('')}<li><img src="iconos/icono-192.png" alt="" width="34" height="34"><span>Abre <b>Hangar</b> desde su icono, la primera vez con internet.</span></li></ol>` : '<button class="btn rojo ancho" type="button" id="oInst">Instalar</button>'}<button class="liga" type="button" id="oWeb">Seguir sin instalar</button></form>`;
      const f = $('#inicio form'); document.body.style.setProperty('--alto', f.offsetHeight + 'px'); Escena.poner({ piezas: L.PIEZAS.map(p => ({ id: p.id, estado: 'falta' })), pct: 0, tono: 0, enemigo: null, drones: [] });
      if ($('#oInst')) $('#oInst').onclick = () => App.instalar(); $('#oWeb').onclick = () => { ob.web = true; pinta(); };
    };
    pinta(); if (!estado) App.oir(() => { if (ob && !ob.web && $('#oWeb')) pinta(); });
  }
  // Al abrir, Kusi te recuerda cuánto llevas ganado
  function recordar() { const v = E?.ventas.actual; if (v?.lista.length && E.herida < .005) setTimeout(() => { if (!peleando && !ob && !hoja.open) globo(`Van ${ventasTxt(v.lista.length)} este mes. ¡Ganaste ${S(v.total)}!`); }, 1400); }
  function terminarInicio() { ob = null; $('#inicio').hidden = true; $('#inicio').innerHTML = ''; document.body.classList.remove('creando'); ir('hangar'); pintar(); }
  function verEjemplo() { const real = bd; ob = null; aviso('Estás viendo un ejemplo. Nada se guarda.', 'Salir', () => { usar(real, tipoReal); }); const tipoReal = tipoBD; bd = bdMemoria(null, ejemplo()); tipoBD = 'ejemplo'; turno++; const t = turno; bd.escuchar(d => { if (t === turno) recibir(d); }); }
  let turno = 0;
  function usar(b, tipo) { bd = b; tipoBD = tipo; turno++; const t = turno; cfg = null; if (tipo === 'local' && !App.activa) aviso('Modo prueba: los datos se quedan solo en este equipo.'); else aviso(''); if (ultimoReal && tipo !== 'local') recibir(ultimoReal); else bd.escuchar(d => { if (t === turno) recibir(d); }); }
  let ultimoReal = null;
  function aviso(t, b, fn) { const a = $('#aviso'); a.hidden = !t; a.textContent = t; if (b) { const x = document.createElement('button'); x.type = 'button'; x.textContent = b; x.onclick = fn; a.append(x); } }
  function recibir(d) {
    document.body.classList.remove('cargando'); cfg = d.cfg; movs = d.movs.filter(m => m.fecha && m.mes); invs = d.invs.filter(i => i.fecha); progs = (d.progs || []).filter(p => p.fecha && p.monto > 0);
    if (!cfg) { if (!ob) crear(previo?.ob); previo = null; return; } if (ob) return; if (!$('#inicio').hidden) terminarInicio(); else pintar(); avisoCopia();
    if (previo) { const p = previo; previo = null; if (p.tab) ir(p.tab); if (p.hoja) abrir(p.hoja.n, p.hoja.a, p.campos); }
  }

  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sala').hidden) cerrarSala(); });

  /* ---------- Clics ---------- */
  const ACC = { guardar: b => abrir('guardar', { v: b.dataset.v, meta: b.dataset.meta }), vendi: () => abrir('anotar', { tipo: 'ingreso', cuenta: 'empresa' }), entro: () => abrir('anotar', { tipo: 'ingreso', cuenta: 'empresa' }), pague: () => abrir('anotar', { cuenta: 'personal' }), caja: () => abrir('caja'), cuadrar: () => abrir('caja', { contar: true }), sala: () => abrirSala(), metasVenta: () => abrir('metasVenta'), ajustes: () => abrir('ajustes'), datos: () => abrir('datos'), metaLado: b => abrir('metaLado', { nivel: b.dataset.nivel, meta: b.dataset.meta }), async metaHecha(b) { const m = E.metas.find(x => x.id === b.dataset.meta); if (await escribir(() => bd.update('config/jugador', { metas: { [m.id]: { fin: hoy() } } }))) { son.fanfarria(); Escena.gesto('salta'); tostada(`${m.nombre}: meta cumplida. No lo anotes como gasto, salió de tu ahorro.`, 'Deshacer', () => escribir(() => bd.update('config/jugador', { metas: { [m.id]: { fin: '' } } }))); } }, anotar: () => abrir('anotar'), invertir: () => abrir('invertir'), programar: b => abrir('programar', { id: b.dataset.prog }), apartar: b => abrir('apartar', { id: b.dataset.prog, per: b.dataset.per }), pagar: b => abrir('pagar', { id: b.dataset.prog, per: b.dataset.per }), ataques: () => abrir('ataques'), retirar: () => abrir('retirar'), nuevaMeta: () => abrir('nuevaMeta'), async sinGasto() { const f = hoy(); if (E.anotoHoy) return; const nid = nuevoId(f); await conObra(() => bd.set('movimientos/' + nid, { tipo: 'sin_gasto', cuenta: 'personal', monto: 0, categoria: 'Día sin gastos', detalle: 'Día sin gastos', fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString() }), () => movs.some(x => x.id === nid), () => ({ obra: 'sinGasto', titulo: 'Día sin gastos', texto: 'S/ 0', clase: 'oro', sub: E.racha > 1 ? `Racha: ${E.racha} días` : 'Empieza tu racha', avisa: 'Un día sin gastos. Tu racha sigue.' })); } };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.copia) ({ guardar: guardarCopia, buscar: buscarCopia, juntar: () => ponerCopia(hojaAct.a.copia), cambiar: () => ponerCopia(hojaAct.a.copia, true) })[d.copia](); else if (d.sala) clicSala(d.sala); else if (d.tab) { son.toque(); ir(d.tab); } else if (d.ac) ACC[d.ac](b); else if (d.prueba) practicar(d.prueba); else if (d.pieza) decir(d.pieza); else if (d.mov) abrir('anotar', { id: d.mov }); else if (d.inv) abrir('invertir', { id: d.inv }); else if (d.vender) abrir('vender', { id: d.vender }); else if (d.valor) abrir('valor', { id: d.valor });
    else if (d.mes) { verMes = L.mesMas(verMes, Number(d.mes)); pCuentas(); $(`[data-mes="${d.mes}"]`)?.focus(); }
  });
  document.addEventListener('change', e => { if (e.target.name === 'verCuenta') { cuenta = e.target.value; pCuentas(); $(`input[name=verCuenta][value=${cuenta}]`).focus(); } });
  $('#btnAnotar').onclick = () => abrir('anotar'); $('#btnAjustes').onclick = () => abrir('ajustes'); $('#btnNivel').onclick = () => ir('misiones');
  function decir(id, pz) {
    if (id === 'trofeo') { if (!$('#sala').hidden) pintarSala(pz); return; } if (!E || peleando || ob) return; son.toque(); if (id === 'caja') return globo(E.caja.total < 0 ? `La caja está en rojo. Faltan ${S(E.caja.rojo)}.` : `Hay ${S(E.caja.total)} en tu caja.`); if (id === 'boveda') return globo(`Tu bóveda guarda ${S(E.metas.reduce((t, m) => t + m.guardado, 0))}.`); const p = E.piezas.find(x => x.id === (pz || id));
    if (p && !pz) return globo(p.estado === 'falta' ? `${p.nombre}: la gano al llegar a ${S(p.monto)}. Faltan ${S(p.id === 'sol' ? E.falta : p.monto - E.fuerza)}.` : p.estado === 'lista' ? `${p.nombre}: con esto hago ${ataqueDe(p.id).nombre}.` : E.dano > .005 ? `${p.nombre}: guarda ${S(E.dano)} para curarme del todo.` : `${p.nombre}: se cura cuando entren ${S(E.caja.rojo)} a la caja.`);
    globo(E.dano > .005 ? 'Me duele. ¿Guardamos un poquito?' : E.herida > .005 ? 'Me duele. ¡Hay que llenar la caja!' : E.libreHoy < 0 ? 'Mejor no gastemos más hoy.' : { cabeza: '¡Eso me da fuerza!', panza: '¡Ja, ja! ¡Puro músculo!', brazo: '¡Hola, equipo!', pierna: '¡Mira cómo salto!' }[id] || 'Arrástrame para girarme.');
  }

  /* ---------- Arranque ---------- */
  let previo = null;
  async function arrancar(p) {
    previo = p && (p.tab || p.ob) ? p : null; window.claude?.hot?.snapshot?.(() => ({ tab, hoja: hojaAct, campos: hojaAct ? leerCampos() : null, ob }));
    ir('hangar'); arrastrable(); $('#obra').onclick = () => Escena.saltarObra(); Escena.iniciar($('#cv'), decir, n => son[n]?.()).then(() => { if (cfg && !ob && !peleando) { pintar(); recordar(); } calentar(); }).catch(() => { $('#sin3d').hidden = false; });
    setInterval(() => { if (hoy() !== dia) { if (verMes === dia.slice(0, 7)) verMes = hoy().slice(0, 7); dia = hoy(); pintar(); } }, 60000);
    const mide = () => { if (ob) document.body.style.setProperty('--alto', innerWidth >= 900 ? '0px' : ($('#inicio form')?.offsetHeight || 0) + 'px'); };
    document.fonts?.ready.then(mide); document.fonts?.addEventListener?.('loadingdone', mide);
    addEventListener('resize', () => { if (ob) mide(); else if (!peleando) Escena.activar(tab === 'hangar' || innerWidth >= 900); });
    if (App.activa) {
      App.cuidar(); App.oir(() => { let ya; try { ya = localStorage.getItem('hangar-guardado'); if (App.lista && !ya && (App.instalada || !App.movil)) { localStorage.setItem('hangar-guardado', '1'); tostada('Listo: ya puedes usarlo sin internet'); } } catch {} });
      return usar(bdMemoria('hangar-datos'), 'local');
    }
    if (!window.claude?.use) return usar(bdMemoria('hangar-prueba'), 'local');
    const lento = setTimeout(() => { $('#cargaTxt').textContent = 'Está tardando. Revisa tu conexión; seguimos intentando.'; }, 10000), db = await claude.use('db'); clearTimeout(lento);
    if (!db) { $('#cargaTxt').textContent = 'No se pudo abrir tu registro. Entra a claude.ai con tu cuenta y vuelve a abrir el juego.'; return; }
    bd = bdNube(db); tipoBD = 'nube'; bd.escuchar(d => { ultimoReal = d; if (tipoBD === 'nube') { if (!$('#aviso').hidden) aviso(''); recibir(d); } }, c => { if (c === 'lento') { const t = 'No logro conectar con tu registro. Sigo intentando.'; if (cfg) aviso(t); else $('#cargaTxt').textContent = t; } else { const t = 'Se cortó la conexión con tu registro. Cierra y vuelve a abrir el juego.'; if (cfg) aviso(t); else $('#cargaTxt').textContent = t; } });
  }
  if (App.activa) { App.preparar(); arrancar({}); } else window.claude?.hot?.ready ? claude.hot.ready(arrancar) : arrancar(window.claude?.hot?.data ?? {});
}
