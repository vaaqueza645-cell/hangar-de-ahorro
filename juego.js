{
  const L = Logica, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = v => { const n = Math.round((Number(v) || 0) * 100) / 100, a = Math.abs(n); return (n < 0 ? '−' : '') + 'S/\u00a0' + a.toLocaleString('en-US', { minimumFractionDigits: a % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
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
    d['config/jugador'] = { conteos: { a: { desde: ini + 'T09:00:00.000Z', dia: ini, yape: 820, banco: 1200 } }, inicio: ini, sonido: true, metaId: 'm1', ventas: { [ini.slice(0, 7)]: { bronce: 150, plata: 400, oro: 800, diamante: 1500 } }, metas: { m1: { nombre: 'Moto usada', precio: 3500, previo: 0, robot: 'Kusi', inicio: ini }, m2: { nombre: 'Audífonos', precio: 180, previo: 0, lado: true, nivel: 'chica', inicio: ini } }, planes: { [ini.slice(0, 7)]: p } };
    const M = (n, tipo, cuenta, monto, categoria, detalle, x = {}) => { const f = m(n) < ini ? ini : m(n); d['movimientos/e' + i++] = { tipo, cuenta, monto, categoria, detalle, fecha: f, mes: f.slice(0, 7), creado: [f + 'T' + (10 + i % 10) + ':00:00Z', new Date(Date.now() - 6e4).toISOString()].sort()[0], ...x }; };
    [[26, 420], [18, 300], [9, 380], [3, 260], [1, 90]].forEach(([n, v]) => M(n, 'ahorro', 'personal', v, 'Ahorro', 'Para la meta', { metaId: 'm1', golpe: 1.2, creado: ini + 'T08:00:00.000Z' }));
    M(27, 'ingreso', 'personal', 2600, 'Retiro de la empresa', 'Mi sueldo del mes'); M(0, 'gasto', 'personal', 14, 'Comida', 'Almuerzo', { gusto: false }); M(1, 'gasto', 'personal', 32, 'Diversión', 'Cine', { gusto: true }); M(2, 'gasto', 'personal', 6, 'Transporte', 'Bus', { gusto: false }); M(3, 'gasto', 'personal', 95, 'Comida', 'Mercado', { gusto: false }); M(4, 'ahorro', 'personal', 70, 'Ahorro', 'Para Audífonos', { metaId: 'm2', golpe: 1 }); [[22, 45, 'Llavero'], [15, 120, 'Robot armado'], [11, 60, 'Figura chica'], [4, 180, 'Figura vendida']].forEach(([n, v, t]) => M(n, 'ingreso', 'empresa', v, 'Ventas', t, { lugar: n === 4 ? 'yape' : 'banco' })); M(5, 'gasto', 'empresa', 25, 'Transporte', 'Entrega');
    d['inversiones/a'] = { tipo: 'mercaderia', nombre: 'Lote de figuras', monto: 900, unidades: 6, vendidas: 2, ganancia: 210, fecha: m(20) }; d['inversiones/b'] = { tipo: 'deposito', nombre: 'Depósito a plazo', monto: 1000, tasa: 4.5, plazo: 180, fecha: m(60) };
    const P = (id, nombre, monto, categoria, dias, cuenta = 'personal') => { d['programados/' + id] = { nombre, monto, categoria, cuenta, cada: 'mes', fecha: L.sumar(h, dias), creado: h }; };
    P('p1', 'Alquiler', 450, 'Casa', 5); P('p2', 'Recibo de luz', 62, 'Servicios', -1); P('p3', 'Streaming', 25, 'Suscripciones', 11); M(2, 'aparte', 'personal', 200, 'Casa', 'Alquiler', { prog: 'p1', periodo: L.sumar(h, 5).slice(0, 7) });
    return d;
  }
  async function escribir(f) { try { await f(); return true; } catch (e) { tostada(e?.code === 'quota_exceeded' ? 'Ya no queda espacio para guardar más.' : tipoBD === 'nube' ? 'No se pudo guardar. Revisa tu conexión e inténtalo otra vez.' : 'No se pudo guardar en este equipo. Libera espacio e inténtalo otra vez.'); return false; } }
  const nuevoId = f => f + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

  /* ---------- Sonido ---------- */
  const azar = (a, b) => a + Math.random() * (b - a);
  let ac; const nota = (f, t, d, tipo = 'square', v = .05, a = f) => { if (cfg?.sonido === false) return; try { ac ||= Musica.ctx(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(a, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); } catch {} };
  // Quien ya había silenciado los efectos empieza también sin música
  const gustoMusica = () => ({ si: cfg?.sonido !== false, vol: 'media', tema: 'todas', ...(cfg?.musica || {}) });
  const pintaMusica = () => { const g = gustoMusica(), b = $('#btnMusica'); b.classList.toggle('calla', !g.si); b.setAttribute('aria-label', g.si ? 'Música, encendida' : 'Música, apagada'); const l = hoja?.querySelector('#fSuena'); if (l) l.textContent = !g.si ? 'La música está apagada.' : Musica.TEMAS[Musica.suena] ? `Suena: ${Musica.TEMAS[Musica.suena][0]}` : 'La música empieza en un momento.'; };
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
  const vibra = p => { try { navigator.vibrate?.(p); } catch {} };

  /* ---------- Mensajes ---------- */
  let tG, tT;
  function globo(t) { const g = $('#globo'); g.textContent = t; g.classList.add('ver'); clearTimeout(tG); tG = setTimeout(() => g.classList.remove('ver'), 3600); }
  function tostada(t, accion, fn) { const b = $('#tostada'); b.textContent = t; if (accion) { const x = document.createElement('button'); x.type = 'button'; x.textContent = accion; x.onclick = () => { b.classList.remove('ver'); fn(); }; b.append(x); } (($('#hoja').open ? $('#hoja') : document.body)).append(b); b.classList.add('ver'); clearTimeout(tT); tT = setTimeout(() => b.classList.remove('ver'), accion ? 6000 : 3200); }

  /* ---------- Pintar ---------- */
  function datosEscena(e = E) {
    const vm = e.ventas.actual; return { trofeos: e.ventas.lista.filter(v => v.fecha === e.hoy).slice(-8).map(v => v.trofeo), vitrina: { mes: nomCorto(vm.mes), ids: vm.lista.map(v => v.trofeo) }, tono: Object.values(cfg.metas || {}).filter(m => m.fin && !m.lado).length, piezas: e.piezas, averiada: e.averiada, enemigo: e.enemigo.id, vencido: e.enemigo.vencido, sueltas: e.sueltas, pct: e.crece, avance: Number(e.hoy.slice(8)) / L.diasMes(e.mes), drones: [...(e.negocio.activo ? ['capital'] : []), ...e.inversiones.filter(i => i.v.activa).map(i => i.tipo)], dronesId: [...(e.negocio.activo ? ['capital'] : []), ...e.inversiones.filter(i => i.v.activa).map(i => i.id)],
      monstruos: e.monstruos.filter(m => m.faltan <= 15).slice(0, 3).map(m => ({ id: m.bicho, tam: Math.round(m.tam * 100) / 100, cerca: Math.round((1 - Math.max(0, m.faltan) / 15) * 100) / 100, furia: m.faltan < 0 })) };
  }
  // Pantalla completa: el panel baja y la cámara abre el encuadre al mismo tiempo
  function grande(v, otra) { if (!v) Musica.momento('hangar'); const a = $('#app'); a.classList.toggle('peleando', v); if (otra) a.classList.toggle(otra, v); if (!v && innerWidth < 900) Escena.marco($('#panel').offsetTop + 22, 420); }
  // Cortina del hangar: baja, cambia lo que hay detrás y sube
  async function telon(f) { const c = $('#telon'); if (quieto) return f(); c.hidden = false; await c.animate([{ transform: 'translateY(-102%)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'forwards' }).finished; son.toque(); f(); await new Promise(r => setTimeout(r, 90)); await c.animate([{ transform: 'none' }, { transform: 'translateY(-102%)' }], { duration: 340, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' }).finished; c.hidden = true; }
  // Iconos 3D de cada categoría, dibujados con los mismos objetos de las escenas
  const OBJ = { Ventas: 'figura', Ahorro: 'fuerte', 'Retiro de ahorro': 'fuerte', 'Otros ingresos': 'fuerte', Sueldo: 'fuerte' }, deCat = c => 'o:' + (Modelos.OBJ[c] || OBJ[c] || 'bolsa');
  const ico = id => { const f = Escena.foto(id, '#c7d1f5'); return f ? `<span class="ico"><img src="${f}" alt=""></span>` : ''; };
  function calentar() { const l = [...new Set([...CAT.personal.gasto, ...CAT.empresa.gasto, ...CAT.personal.ingreso, ...CAT.empresa.ingreso].map(deCat))], q = () => { if (!l.length) return; if (!peleando) Escena.foto(l.shift(), '#c7d1f5'); setTimeout(q, 70); }; setTimeout(q, 2600); }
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
      try { rotulo(o); await Escena.actuar(o.obra, { ...o.con, d: datosEscena() }, !sube && !o.extra?.length); for (const [i, x] of (o.extra || []).entries()) { rotulo(x); await Escena.actuar(x.obra, x.con, !sube && i === o.extra.length - 1); } if (sube) { rotulo({ titulo: 'Subiste de nivel', texto: `Nivel ${E.nivel}`, sub: E.rango === antes.rango ? `+${E.xp - antes.xp} puntos` : `Ahora eres ${E.rango.toLowerCase()}`, clase: 'oro' }); await Escena.actuar('nivel'); } } catch (e) { console.error(e); }
      $('#obra').hidden = true; grande(false); congela = peleando = false; ir(t); pintar(); $('#panel').scrollTop = y;
    } else { congela = peleando = false; pintar(); if (o && o.avisa) { cerrar(); tostada(o.avisa); } }
    if (bien && o?.luego) globo(o.luego); return bien;
  }
  /* ---------- De dónde sale el dinero ---------- */
  // Las filas aparecen una por una, al mismo tiempo que el celular o la tarjeta va pagando
  const queda = v => v < .005 ? 'Se terminó' : 'Quedan ' + S(v);
  // Hasta tres ventas con su nombre; el resto se junta en una sola línea
  const juntas = l => l.length <= 3 ? l : [...l.slice(0, 2), { nombre: `Otros ${l.length - 2} ingresos`, monto: Math.round(l.slice(2).reduce((t, p) => t + p.monto, 0) * 100) / 100, queda: l.at(-1).queda }];
  function filasDe(r) {
    const u = $('#oDe'); if (!r || !(r.partes.length || r.falta)) { u.hidden = true; u.innerHTML = ''; return; }
    u.innerHTML = juntas(r.partes).map(p => `<li><span><b>${esc(p.nombre)}</b><small>${p.id === 'fuera' ? 'No toca tus ventas' : queda(p.queda)}</small></span><b class="num">−${S(p.monto)}</b></li>`).join('') + (r.falta > .004 ? `<li class="mal"><span><b>Sin respaldo</b><small>No queda ninguna venta</small></span><b class="num">−${S(r.falta)}</b></li>` : '') + (r.enLugar !== undefined ? `<li class="lugar ${r.enLugar < 0 ? 'mal' : ''}"><span>En ${LUG_EN[r.lugar]} te ${r.enLugar < 0 ? 'faltan' : 'quedan'}</span><b class="num">${S(Math.abs(r.enLugar))}</b></li>` : ''); u.hidden = false;
  }
  const LUG_EN = { yape: 'Yape o Plin', banco: 'el banco', negocio: 'tus negocios' };
  const verFilas = n => { const l = [...$('#oDe').children]; l.forEach((x, i) => x.classList.toggle('ver', i <= n)); };
  // Lo que necesita la escena: qué ventas pagan y desde qué lugar
  const pagan = id => { const r = E.origen.de[id]; return r && (r.partes.length || E.origen.lugares) ? { lugar: r.lugar, partes: juntas(r.partes), falta: r.falta, alPagar: i => verFilas(i >= Math.min(3, r.partes.length) + (r.falta > .004 ? 1 : 0) ? 9 : i) } : undefined; };
  const txtDe = r => { if (!r) return ''; const l = r.partes.map(p => p.nombre), f = r.falta > .004; if (!l.length) return f && E.origen.lugares ? 'sin respaldo' : ''; return 'de ' + (l.length > 2 ? `${l[0]} y ${l.length - 1} más` : l.join(' y ')) + (f && E.origen.lugares ? `, y ${S(r.falta)} sin respaldo` : ''); };
  function rotulo({ de, titulo, monto, signo = '', texto = '', sub = '', clase = '' }) { const o = $('#obra'); o.className = clase; o.offsetWidth; o.classList.add('pulso'); $('#oTit').textContent = titulo; $('#oSub').textContent = sub; filasDe(de); if (monto) contar($('#oMonto'), 0, monto, 900, v => signo + S(v)); else { $('#oMonto').cuenta = null; $('#oMonto').textContent = texto; } }

  function pHangar() {
    const r = 'Ren', sig = E.piezas[E.ganadas], libre = E.libreHoy, comp = E.falta <= .005;
    $('#t-hangar').innerHTML = `
      ${E.dano > .005 ? `<div class="alerta"><p><strong>${r} está lastimado.</strong> Te pasaste de tu límite${E.sueltas ? ` y ${E.sueltas === 1 ? 'se le cayó una mejora' : `se le cayeron ${E.sueltas} mejoras`}` : ''}. Guarda ${S(E.dano)} para curarlo.</p><button class="btn" type="button" data-ac="guardar" data-v="${E.dano.toFixed(2)}">Curarlo ahora</button></div>` : ''}
      ${E.origen.lugares ? '' : `<div class="cuanto"><p><b>¿De dónde sale tu dinero?</b> Pon cuánto tienes en Yape y en el banco, y en cada gasto verás de qué venta salió.</p><button class="btn" type="button" data-ac="conteo">Ponerlo</button></div>`}
      ${comp ? `<div class="vacio"><h2>${r} está completo</h2><p>Juntaste ${S(E.guardado)} para ${esc(E.meta.nombre)}. Ya puedes comprarlo.</p><button class="btn rojo" type="button" data-ac="nuevaMeta">Empezar otra meta</button></div>` : ''}
      <div class="bloque">
        <div class="hoy ${libre < 0 ? 'mal' : ''}"><p>${libre < 0 ? 'Hoy te pasaste por' : 'Hoy puedes gastar'}<span class="num" data-k="libre" data-n="${Math.abs(Math.round(libre * 10) / 10)}">${S(Math.abs(Math.round(libre * 10) / 10))}</span></p><p class="suave" style="text-align:end">${S(Math.round(E.tuDia * 10) / 10)} por día<br>Mañana se reinicia</p></div>
        ${medidor(E.hoyGasto, E.diario, libre < 0)}
        <p class="suave">${E.diario < E.tuDia - .05 ? 'Hoy es menos porque a tu límite del mes le' : 'Este mes te'} quedan ${S(Math.max(0, E.limite - E.usado - E.reserva))}${E.diario < E.tuDia - .05 ? '' : ' de tu límite'}.</p>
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
    const v = E.ventas.actual, u = E.ventas.lista.slice(-4).reverse(), vh = E.ventas.lista.filter(x => x.fecha === E.hoy);
    return `<div class="ventas"><div class="fila sep"><div><p>Ganaste vendiendo en ${nomCorto(E.mes)}</p><b class="num grande" data-k="ventas" data-n="${v.total}">${S(v.total)}</b><p>${v.lista.length ? `${ventasTxt(v.lista.length)} en el mes` : 'Tu primera venta del mes te espera'}</p><p class="hoyv">${vh.length ? `Hoy: ${ventasTxt(vh.length)}, +${S(vh.reduce((t, x) => t + x.monto, 0))}` : 'Hoy todavía no hay trofeos'}</p></div>${v.lista.length ? retrato(v.lista.at(-1).trofeo, '', VERDE) : retrato('copa-oro', 'apagado', VERDE)}</div>
      ${v.metas ? `<ol class="copas">${L.COPAS.map((c, i) => `<li class="${i < v.nivel ? 'si' : ''}">${retrato('copa-' + c.id, i < v.nivel ? '' : 'apagado', VERDE)}<span>${S(v.metas[i])}</span></li>`).join('')}</ol>${v.sig ? `${medidor(v.total, v.sig.monto)}<p>Te faltan ${S(v.sig.falta)} para la ${v.sig.nombre.toLowerCase()}.</p>` : '<p><strong>Ganaste las cuatro copas de este mes.</strong></p>'}` : ''}
      ${u.length ? `<ul class="ultimas">${u.map(x => `<li><span>${esc(x.detalle || 'Venta')}</span><b class="num">+${S(x.monto)}</b></li>`).join('')}</ul>` : ''}
      <div class="fila"><button class="btn maiz" type="button" data-ac="vendi">Anotar venta</button>${E.ventas.lista.length ? '<button class="btn claro" type="button" data-ac="sala">Mis trofeos</button>' : ''}</div><button class="liga" type="button" data-ac="metasVenta">${v.metas ? 'Cambiar metas de ventas' : 'Poner metas de ventas del mes'}</button></div>`;
  }
  const VERDE = '#0c124a';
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
  const repite = m => m.cada === 'una' ? 'Una sola vez' : m.cada === 'semana' ? 'Vuelve cada semana' : 'Vuelve cada mes';
  const sello = m => m.cada === 'una' ? '<span class="vez una">Una sola vez</span>' : `<span class="vez"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.500-3.500M4 4v4.500h4.500M4 13a8 8 0 0 0 14.500 3.500M20 20v-4.500h-4.500"/></svg>Recurrente, cada ${m.cada === 'semana' ? 'semana' : 'mes'}</span>`;
  // Pagos comunes: botón, nombre que se escribe y categoría según la cuenta
  const RAPIDOS = [['Casa', 'Alquiler de casa', ['Casa', 'Alquiler']], ['Luz', 'Recibo de luz', ['Servicios']], ['Agua', 'Recibo de agua', ['Servicios']], ['Internet', 'Internet', ['Servicios']], ['Celular', 'Plan del celular', ['Servicios']]];
  const diaCorto = f => new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short' }).format(L.deFecha(f));
  const retrato = (id, clase = '', fondo) => { const f = Escena.foto(id, fondo); return `<span class="retrato ${clase}">${f ? `<img src="${f}" alt="" width="76" height="76">` : ''}</span>`; };
  function tarjeta(m) {
    const d = `data-prog="${esc(m.id)}" data-per="${esc(m.periodo)}"`, listo = m.queda <= .005;
    return `<li class="monstruo ${m.estado}">${retrato(m.bicho)}<div class="datos"><div class="fila sep"><h3>${esc(m.nombre)}</h3><b class="num">${S(m.monto)}</b></div><p class="suave"><strong class="plazo">${cuando(m)}</strong>, ${diaCorto(m.vence)}${m.cuenta === 'empresa' ? ', de la empresa' : ''}</p>${sello(m)}</div>
      <div class="vida">${medidor(m.queda, m.monto)}<p class="suave">${listo ? `${L.MONSTRUOS[m.bicho]} está acorralado: ya tienes todo el dinero.` : m.apartado > 0 ? `Apartaste ${S(m.apartado)}. Le quedan ${S(m.queda)} de vida.` : `${L.MONSTRUOS[m.bicho]} tiene toda su vida.`}</p></div>
      <div class="fila acc">${listo ? '' : `<button class="btn claro" type="button" data-ac="apartar" ${d}>Apartar</button>`}<button class="btn rojo" type="button" data-ac="pagar" ${d}>Ya lo pagué</button><button class="liga" type="button" data-ac="programar" ${d} aria-label="Editar ${esc(m.nombre)}">Editar</button></div></li>`;
  }

  const lugarFila = (n, v) => `<p><span>${n}</span><b class="num ${v < 0 ? 'falta' : ''}">${v < 0 ? '−' : ''}${S(Math.abs(v))}</b></p>`;
  function bloqueDe() {
    const o = E.origen, l = o.lugares; if (!l && !o.fuentes.length) return `<div class="bloque deb"><h2>De dónde sale tu dinero</h2><p>Anota una venta y verás cómo se va usando en cada gasto.</p></div>`;
    return `<div class="bloque deb"><h2>De dónde sale tu dinero</h2>${l ? `<div class="lugares">${lugarFila('Yape o Plin', l.yape)}${lugarFila('Banco', l.banco)}</div>${l.yape < 0 || l.banco < 0 ? '<p class="suave">Un lugar está en rojo: pagaste más de lo que había ahí. Si moviste dinero, corrígelo.</p>' : ''}` : '<p>Pon cuánto tienes hoy en Yape y en el banco, y te diré cuánto te queda en cada uno.</p>'}
      ${l && o.sinRespaldo > .004 ? `<p class="vede mal">${S(o.sinRespaldo)} gastados sin respaldo. Se cubren con lo próximo que entre.</p>` : ''}
      ${o.vivas.length ? `<ul class="fuentes">${o.vivas.slice(0, 3).map(fuente).join('')}</ul>` : '<p class="suave">Ninguna venta tiene dinero ahora.</p>'}
      <div class="fila"><button class="btn claro" type="button" data-ac="conteo">${l ? 'Corregir' : 'Poner cuánto tengo'}</button><button class="liga" type="button" data-ac="fuentes">Ver todas</button></div></div>`;
  }
  function pCuentas() {
    const x = E.meses[verMes] || {}, c = x[cuenta] || { gasto: 0, ingreso: 0, cat: {} }, ah = cuenta === 'personal' ? (x.ahorro || 0) : 0, lim = L.limite(cfg, verMes, cuenta), res = c.ingreso - c.gasto - ah;
    const lista = movs.filter(m => m.mes === verMes && (m.cuenta === 'personal' ? 'personal' : 'empresa') === cuenta).sort((a, b) => a.fecha === b.fecha ? (String(a.creado) < String(b.creado) ? 1 : -1) : a.fecha < b.fecha ? 1 : -1); let d = '';
    const cats = Object.entries(c.cat).sort((a, b) => b[1] - a[1]);
    const sello = m => m.tipo === 'gasto' ? '−' : m.tipo === 'ingreso' ? '+' : '';
    $('#t-cuentas').innerHTML = `
      <div class="seg">${[['personal', 'Personal'], ['empresa', 'Empresa']].map(([v, t]) => `<label><input type="radio" name="verCuenta" value="${v}" ${v === cuenta ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>
      <div class="resumen"><div class="fila sep"><button class="cierra" type="button" data-mes="-1" aria-label="Mes anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${nomMes(verMes).replace(/^./, a => a.toUpperCase())}</h2><button class="cierra" type="button" data-mes="1" aria-label="Mes siguiente" ${verMes >= hoy().slice(0, 7) ? 'disabled style="opacity:.3"' : ''}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
      <div class="trio"><p><span>${cuenta === 'empresa' ? 'Ganancia e ingresos' : 'Ingresos'}</span><b class="num">${S(c.ingreso)}</b></p><p><span>Gastos</span><b class="num">${S(c.gasto)}</b></p><p><span>${cuenta === 'personal' ? 'Ahorraste' : 'Resultado'}</span><b class="num" ${cuenta === 'empresa' && res < 0 ? 'style="color:#ff9d8a"' : ''}>${S(cuenta === 'personal' ? ah : res)}</b></p></div>
      ${cuenta === 'personal' && c.gasto + c.ingreso > 0 ? `<p>${c.ingreso > 0 ? (res >= 0 ? `Después de gastos y ahorro te quedan <strong>${S(res)}</strong>.` : `Gastaste y ahorraste <strong>${S(-res)}</strong> más de lo que anotaste como ingreso.`) : 'Anota también tus ingresos personales para ver cuánto te queda.'}</p>` : ''}</div>
      ${lim > 0 ? `<div class="bloque">${medidor(cuentaDesde(verMes), lim, cuentaDesde(verMes) > lim)}<p class="suave">${S(cuentaDesde(verMes))} de tu límite de ${S(lim)}${cfg.inicio.slice(0, 7) === verMes && cfg.inicio.slice(8) !== '01' ? ', ajustado a los días que quedaban' : ''}</p></div>` : ''}
      ${bloqueDe()}
      ${cats.length ? `<div class="bloque"><h2>En qué se fue</h2>${cats.map(([n, v]) => `<div class="cat">${ico(deCat(n))}<span>${esc(n)}</span><b class="num">${S(v)}</b>${medidor(v, c.gasto)}</div>`).join('')}</div>` : ''}
      ${lista.length ? `<div><h2>Movimientos</h2>${lista.map(m => { const cab = m.fecha !== d ? `<p class="dia">${nomDia(d = m.fecha)}</p>` : ''; return `${cab}<button class="mov" type="button" data-mov="${esc(m.id)}">${ico(m.tipo === 'sin_gasto' ? 'estrella' : m.tipo === 'ingreso' && m.categoria === 'Ventas' ? L.trofeoDe(m.monto).id : deCat(m.categoria))}<span><b>${esc(m.detalle || m.categoria)}</b><small>${esc(m.tipo === 'sin_gasto' ? 'Día sin gastos' : m.tipo === 'aparte' ? 'Apartado para un pago' : m.tipo === 'alnegocio' ? 'Dinero de negocios' : m.prog ? m.categoria + ', programado' : m.categoria)}${m.gusto ? ', gusto' : ''}</small>${m.tipo !== 'aparte' && txtDe(E.origen.de[m.id]) ? `<small class="sale">Salió ${esc(txtDe(E.origen.de[m.id]))}</small>` : ''}</span><span class="num ${m.tipo === 'ingreso' ? 'mas' : ''}">${m.tipo === 'sin_gasto' ? check : sello(m) + S(m.monto)}</span></button>`; }).join('')}</div>` : `<div class="vacio"><p>No hay nada anotado en este mes.</p><button class="btn" type="button" data-ac="anotar">Anotar movimiento</button></div>`}`;
  }
  const cuentaDesde = k => E.meses[k]?.[cuenta]?.desde || 0;

  function pMisiones() {
    const n = E.enemigo, sig = L.RANGOS.find(r => r[0] > E.nivel);
    const fila = m => { const falta = m.falla ? 'falla' : m.hecha ? 'hecha' : ''; return `<li class="mision ${falta}"><span class="sello">${m.hecha ? check : m.falla ? equis : '+' + m.xp}</span><h3>${m.nombre}</h3>${m.tope ? `<p class="suave">${m.falla ? `Van ${m.va}. La próxima semana empieza de cero.` : m.hecha ? 'Cumplida' : `Van ${m.va} de ${m.de}. Anota al menos tres días para que cuente.`}</p>` : `<div class="fila"><div style="flex:1">${medidor(m.va, m.de)}</div><span class="suave">${m.soles ? `${S(m.va)} de ${S(m.de)}` : `${m.va} de ${m.de}`}</span></div>`}</li>`; };
    const ms = E.monstruos, deMes = E.cazados;
    $('#t-misiones').innerHTML = `
      <div class="bloque"><div class="fila sep"><h2>Monstruos programados</h2>${ms.length ? '<button class="liga" type="button" data-ac="programar">Registrar otro</button>' : ''}</div>
        ${ms.length ? `<p class="suave">Aparta dinero para bajarles la vida y dales el golpe final cuando los pagues.${E.apartado > 0 ? ` Tienes ${S(E.apartado)} apartados.` : ''}</p><ul class="monstruos">${ms.map(tarjeta).join('')}</ul>`
          : `<div class="vacio">${`<div class="fila">${['casaurio', 'vampilux', 'cadenon'].map(x => retrato(x)).join('')}</div>`}<p>La casa, la luz, el internet y tus cuotas se vuelven monstruos. Los recurrentes vuelven solos cada mes. Te avisan cuándo vencen y los atacas apartando dinero.</p><button class="btn rojo" type="button" data-ac="programar">Programar un gasto</button></div>`}
        ${deMes.length ? `<h3>Vencidos este mes</h3><ul class="trofeos">${deMes.map(m => `<li>${esc(m.detalle || m.categoria)}, ${S(m.monto)}</li>`).join('')}</ul>` : ''}</div>
      <div class="cartel"><div class="rival"><div><p>Enemigo de ${nomMes(E.mes).split(' ')[0]}</p><h2>${n.nombre}</h2><p>${n.que}</p></div>${retrato(n.id, 'gran')}</div>${medidor(n.queda, n.vida)}<p>${n.vencido ? 'Vencido. El próximo llega el día 1.' : `Le quedan ${Math.ceil(n.queda)} de ${Math.ceil(n.vida)} puntos de vida. Cada sol que guardas es un punto de daño, y con buena puntería vale más.`}</p>${n.vencido ? '' : '<button class="btn rojo" type="button" data-ac="guardar">Atacar guardando dinero</button>'}</div>
      <div><h2>Hoy</h2><ul><li class="mision ${E.anotoHoy ? 'hecha' : ''}"><span class="sello">${E.anotoHoy ? check : '+10'}</span><h3>Anota tu día</h3>${E.anotoHoy ? '<p class="suave">Listo por hoy</p>' : '<div class="fila"><button class="liga" type="button" data-ac="anotar">Anotar algo</button><button class="liga" type="button" data-ac="sinGasto">Hoy no gasté</button></div>'}</li></ul></div>
      <div><h2>Esta semana</h2><ul>${E.misiones.map(fila).join('')}</ul></div>
      <div class="bloque"><h2>Este mes</h2><ul><li class="mision ${E.usado > E.limite ? 'falla' : ''}"><span class="sello">+150</span><h3>Cierra el mes dentro de tu límite</h3><p class="suave">${E.usado > E.limite ? 'Este mes ya te pasaste' : `Vas en ${S(E.usado)} de ${S(E.limite)}`}</p></li></ul></div>
      <div class="bloque"><h2>Tu carrera</h2><p>Nivel ${E.nivel}, ${E.rango.toLowerCase()}. Te faltan ${E.xpPide - E.xpVa} puntos para el nivel ${E.nivel + 1}${sig ? `. En el nivel ${sig[0]} pasas a ${sig[1].toLowerCase()}` : ''}.</p>${medidor(E.xpVa, E.xpPide)}</div>
      ${E.metasCumplidas.length ? `<div class="bloque"><h2>Metas cumplidas</h2><ul class="trofeos">${E.metasCumplidas.map(m => `<li><strong>${esc(m.nombre)}</strong>, ${S(m.precio)}</li>`).join('')}</ul></div>` : ''}
      ${E.vencidos.length ? `<div class="bloque"><h2>Enemigos vencidos</h2><ul class="trofeos">${E.vencidos.map(v => `<li><strong>${v.nombre}</strong>, ${nomMes(v.mes)}</li>`).join('')}</ul></div>` : ''}`;
  }

  // El dinero que solo es para negocios: cuánto hay libre y dónde está lo demás
  function tarjetaNegocio() {
    const n = E.negocio; if (!n.activo) return `<div class="cuanto alto"><p><b>Dinero solo para negocios.</b> De ahí sale tu mercadería y ahí vuelve cada venta.</p><button class="btn" type="button" data-ac="negocio">Crear mi fondo</button></div>`;
    return `<div class="resumen negocio"><div class="fila">${ico('o:maletin')}<div class="crece"><p>Libre para tus negocios</p><b class="num ${n.libre < 0 ? 'rojo' : ''}" style="font-size:min(44px,11vw)">${S(n.libre)}</b></div></div><dl><div><dt>En mercadería</dt><dd class="num">${S(n.stock)}</dd></div>${n.otros ? `<div><dt>En otros negocios</dt><dd class="num">${S(n.otros)}</dd></div>` : ''}<div><dt>Todo tu negocio</dt><dd class="num">${S(n.total)}</dd></div></dl>${n.libre < 0 ? '<p class="suave">Gastaste más de lo que había. Mete dinero o corrige el saldo.</p>' : ''}<div class="fila acc"><button class="btn maiz" type="button" data-ac="meterNegocio">Meter dinero</button><button class="btn claro" type="button" data-ac="sacarNegocio">Pasarme dinero</button></div><div class="fila"><button class="liga" type="button" data-ac="movsNegocio">Ver movimientos</button><button class="liga" type="button" data-ac="negocio">Corregir saldo</button></div></div>`;
  }
  // Tocaste un dron en el hangar: se acerca y te enseña lo que lleva
  async function verDron(uid) {
    if (peleando || ob || !E || !Escena.lista) return; const n = E.negocio, i = invs.find(x => x.id === uid), cap = uid === 'capital'; if (!i && !(cap && n.activo)) return; const v = i && L.valorInversion(i, hoy()), c2 = x => Math.round(x * 100) / 100, lote = i?.tipo === 'mercaderia', stock = lote ? c2(v.puesto - v.recuperado) : 0;
    const filas = cap ? [['En mercadería', S(n.stock)], ...(n.otros ? [['En otros negocios', S(n.otros)]] : []), ['Todo tu negocio', S(n.total), 1]] : lote ? [['Pusiste', S(v.puesto)], ['Ya recuperaste', S(v.recuperado)], ['Ganancia', (v.gana < 0 ? '' : '+') + S(v.gana), 1]] : [['Pusiste', S(v.puesto)], [v.gana < -.004 ? 'Perdió' : 'Ganó', (v.gana < 0 ? '' : '+') + S(v.gana), 1], ...(v.vence ? [[v.faltan > 0 ? 'Vence en' : 'Estado', v.faltan > 0 ? `${v.faltan} ${v.faltan === 1 ? 'día' : 'días'}` : 'Ya venció']] : [])];
    const t = tab, y = $('#panel').scrollTop, o = $('#obra'), s = $('#oSalta'), antes = o.onclick; let cierra; const espera = new Promise(r => { cierra = r; }); peleando = congela = true; $('#globo').classList.remove('ver'); $('#tostada').classList.remove('ver'); cerrar(); grande(true); o.hidden = false; Escena.activar(true);
    rotulo({ titulo: cap ? 'Dinero de negocios' : i.nombre, monto: cap ? Math.max(0, n.libre) : lote ? stock : c2(v.puesto + v.gana), texto: S(cap ? n.libre : 0), clase: 'oro dron', sub: cap ? 'Libre para invertir' : lote ? `En stock: ${Math.max(0, (i.unidades || 1) - (i.vendidas || 0))} de ${i.unidades || 1} figuras` : 'Tiene hoy' });
    const u = $('#oDe'); u.innerHTML = filas.map(([a, b, f]) => `<li class="${f ? 'lugar' : ''}"><span>${a}</span><b class="num">${b}</b></li>`).join(''); u.setAttribute('aria-label', 'Detalle'); u.hidden = false; const ms = quieto ? 0 : 1; [...u.children].forEach((x, k) => setTimeout(() => x.classList.add('ver'), ms * (1500 + k * 260)));
    s.textContent = 'Cerrar'; o.onclick = () => { [...u.children].forEach(x => x.classList.add('ver')); cierra(); Escena.saltarObra(); }; const esc1 = e => { if (e.key === 'Escape') o.onclick(); }; document.addEventListener('keydown', esc1); setTimeout(() => s.focus({ preventScroll: true }), 50);
    espera.then(() => { o.classList.add('sale'); }); try { await Escena.actuar('dron', { uid, tipo: cap ? 'capital' : i.tipo, puesto: cap ? Math.max(0, n.libre) : lote ? stock : v.puesto, gana: cap ? 0 : v.gana, espera }); } catch (e) { console.error(e); await espera; }
    document.removeEventListener('keydown', esc1); o.classList.remove('sale'); o.hidden = true; o.onclick = antes; s.textContent = 'Saltar'; u.setAttribute('aria-label', 'De dónde sale el dinero'); grande(false); congela = peleando = false; ir(t); pintar(); $('#panel').scrollTop = y;
  }
  function pInversiones() {
    const a = E.inversiones.filter(i => i.v.activa), f = E.inversiones.filter(i => !i.v.activa), NOM = { mercaderia: 'Mercadería', deposito: 'Depósito a plazo', fondo: 'Fondo o cuenta', negocio: 'Otro negocio' };
    const vivo = a.reduce((s, i) => s + i.v.puesto - (i.v.recuperado || 0), 0), gana = E.inversiones.reduce((s, i) => s + i.v.gana, 0);
    const uno = i => { const v = i.v, n = esc(i.nombre); return `<li class="inv"><div class="fila sep">${ico('o:' + (Modelos.CARGA[i.tipo] || 'lote'))}<div class="crece"><h3>${n}</h3><p class="suave">${NOM[i.tipo]}</p></div><b class="num" style="color:${v.gana < 0 ? '#b3230f' : '#1f55e0'}">${v.gana < 0 ? '' : '+'}${S(v.gana)}</b></div>
      ${i.tipo === 'mercaderia' ? `${medidor(i.vendidas || 0, i.unidades)}<p class="suave">Vendiste ${i.vendidas || 0} de ${i.unidades}. Pusiste ${S(v.puesto)} y ya recuperaste ${S(v.recuperado)}${v.puesto - v.recuperado > 0 ? `; siguen en stock ${S(v.puesto - v.recuperado)}` : ''}.</p>` : i.tipo === 'deposito' ? `${i.plazo ? medidor(v.pct, 1) : ''}<p class="suave">${S(v.puesto)} al ${i.tasa} % anual${v.vence ? (v.faltan > 0 ? `. Vence en ${v.faltan} ${v.faltan === 1 ? 'día' : 'días'}` : '. Ya venció') : ''}. Interés calculado hasta hoy.</p>` : `<p class="suave">Pusiste ${S(v.puesto)}. Valor que anotaste: ${S(i.valor ?? v.puesto)}.</p>`}${L.aportes(i).length ? `<p class="suave">Empezaste con ${S(i.monto)} y agregaste ${S(v.puesto - i.monto)}${L.aportes(i).length > 1 ? ` en ${L.aportes(i).length} veces` : ''}.</p>` : ''}
      <div class="fila acc">${v.activa ? `<button class="btn" type="button" data-sumar="${esc(i.id)}">Agregar dinero</button>` : ''}${v.activa && i.tipo === 'mercaderia' ? `<button class="btn claro" type="button" data-vender="${esc(i.id)}">Vendí una</button>` : ''}${v.activa && (i.tipo === 'fondo' || i.tipo === 'negocio') ? `<button class="btn claro" type="button" data-valor="${esc(i.id)}">Actualizar valor</button>` : ''}<button class="liga" type="button" data-inv="${esc(i.id)}">Editar</button></div></li>`; };
    $('#t-inversiones').innerHTML = `${tarjetaNegocio()}
      ${E.inversiones.length ? `<div class="resumen"><div class="trio" style="grid-template-columns:repeat(2,minmax(0,1fr))"><p><span>Trabajando ahora</span><b class="num" style="font-size:min(36px,9vw)">${S(vivo)}</b></p><p><span>Ganancia total</span><b class="num" style="font-size:min(36px,9vw)">${S(gana)}</b></p></div><p class="suave">Cada inversión activa es un dron en tu hangar. Tócalo para ver cuánto tiene.</p></div><button class="btn ancho" type="button" data-ac="invertir">Anotar inversión</button>` : `<div class="vacio"><h2>Pon drones a trabajar</h2><p>Cada lote de figuras o depósito que anotes suma un dron a tu hangar. Aquí ves cuánto pusiste, cuánto recuperaste y cuánto ganó.</p><button class="btn" type="button" data-ac="invertir">Anotar inversión</button></div>`}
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
  const VEDE = '<div class="vede" id="fDe" aria-live="polite" hidden></div>', LUGS = [['yape', 'Yape o Plin'], ['banco', 'Banco']];
  // El último lugar que usaste viene marcado
  const ultimoLugar = entra => [...movs].filter(m => L.LUGARES[m.lugar] && (m.tipo === 'ingreso' || m.tipo === 'retiro') === entra).sort((a, b) => String(a.creado) < String(b.creado) ? 1 : -1)[0]?.lugar || 'yape';
  // Con fondo de negocios aparece un tercer lugar; en lo personal se esconde
  const elegir = (t, v, n = 'fLug', neg = false) => `<fieldset class="lug"><legend>${t}</legend>${seg(n, neg && E.negocio.activo ? [...LUGS, [L.NEG, 'Negocios']] : LUGS, neg && !E.negocio.activo && v === L.NEG ? 'yape' : v)}</fieldset>`;
  const PAGA = () => E.negocio.activo ? `<fieldset class="lug"><legend>¿Con qué lo pagaste?</legend>${seg('fPaga', [[L.NEG, 'Dinero de negocios'], ['no', 'Otro dinero']], L.NEG)}<small id="fPagaN"></small></fieldset>` : '';
  // Cuánto quedaría en el fondo con lo que escribes
  function verPaga(sale = () => true) { const n = $('#fPagaN'); if (!n) return; const ve = () => { const v = L.leerMonto(val('fMonto') || val('fPuesto')) || 0, q = Math.round((E.negocio.libre - v) * 100) / 100, mal = q < 0; n.className = marcado('fPaga') === L.NEG && mal ? 'mal' : ''; n.textContent = marcado('fPaga') !== L.NEG ? 'No se descuenta de tus negocios. Úsalo si ya lo tenías comprado.' : mal ? `Tienes ${S(E.negocio.libre)} libres. Te faltan ${S(-q)}.` : v ? `Te quedarán ${S(q)} libres.` : `Tienes ${S(E.negocio.libre)} libres.`; }; const f = hoja.querySelector('form'); f.addEventListener('input', ve); f.addEventListener('change', ve); ve(); }
  // Mientras escribes, muestra de qué ventas saldría ese monto
  function verDe(sale = () => true) {
    const u = $('#fDe'); if (!u) return; const ve = () => {
      if (E.negocio.activo && marcado('fLug') === L.NEG && sale()) { const v = L.leerMonto(val('fMonto')) || 0, q = Math.round((E.negocio.libre - v) * 100) / 100; u.hidden = false; u.classList.toggle('mal', q < 0); u.innerHTML = `<p>Sale de tu dinero de negocios. ${q < 0 ? `Te faltan <b>${S(-q)}</b>.` : `${v ? 'Quedarán' : 'Tienes'} <b>${S(q)}</b>.`}</p>`; return; }
      const v = L.leerMonto(val('fMonto') || val('fPuesto')), o = E.origen; u.hidden = !sale() || (!o.vivas.length && !o.lugares); if (u.hidden) return; const r = L.deDonde(o, v > 0 ? v : 0); u.classList.toggle('mal', v > 0 && r.falta > .004);
      if (!(v > 0)) { u.innerHTML = o.vivas.length ? `<p>Saldrá primero de <b>${esc(o.vivas[0].nombre)}</b>, que tiene ${S(o.vivas[0].queda)}.</p>` : '<p>No te queda dinero de tus ventas.</p>'; return; }
      u.innerHTML = `<p>Sale de:</p><ul>${juntas(r.partes).map(p => `<li><span>${esc(p.nombre)}</span><b class="num">${S(p.monto)}</b></li>`).join('')}${r.falta > .004 ? `<li class="sin"><span>${o.lugares ? 'Sin respaldo' : 'Sin venta anotada'}</span><b class="num">${S(r.falta)}</b></li>` : ''}</ul>`;
    }; const f = hoja.querySelector('form'); f.addEventListener('input', ve); f.addEventListener('change', ve); ve();
  }

  /* Elegir de dónde sale: la app lo decide sola, o lo marcas tú */
  const ORIGEN = (lugar) => `<fieldset class="lug"><legend>¿De qué dinero sale?</legend>${seg('fModo', [['auto', 'Automático'], ['yo', 'Yo elijo']], 'auto')}</fieldset>${VEDE}<div id="fFuentes" class="fuentesEl" role="group" aria-label="Elige de qué dinero sale" hidden></div>${elegir('Lo saqué de', lugar)}`;
  let elegidas = [];
  const opcionesDe = f => [...[...E.origen.vivas].reverse().sort((a, b) => (a.id === 'antes') - (b.id === 'antes')).map(x => ({ id: x.id, nombre: x.nombre, nota: x.id === 'antes' ? 'Dinero sin una venta anotada' : `${{ venta: 'Venta', ingreso: 'Ingreso', retiro: 'Sacado de tu ahorro', inversion: 'Inversión que volvió' }[x.tipo] || 'Ingreso'}, ${diaCorto(x.fecha)}`, hay: x.queda, lugar: x.id === 'antes' ? '' : x.lugar, tarde: x.id !== 'antes' && x.fecha > f })),
    ...E.metas.filter(m => m.guardado > .005).map(m => ({ id: 'meta:' + m.id, nombre: 'Ahorro de ' + m.nombre, nota: 'Bajará lo que llevas en esa meta', hay: Math.round(m.guardado * 100) / 100 })), { id: 'fuera', nombre: 'Dinero que no anoté', nota: 'No se descuenta de tus ventas', hay: Infinity }];
  // Reparte el monto entre lo marcado, en el orden en que lo marcaste
  function reparto() { const op = opcionesDe(val('fFecha') || hoy()); let falta = L.leerMonto(val('fMonto') || val('fPuesto')) || 0; const de = []; for (const id of elegidas) { const o = op.find(x => x.id === id); if (!o || o.tarde) continue; const q = Math.round(Math.min(o.hay, falta) * 100) / 100; if (q > .004) { de.push({ id, monto: q, o }); falta = Math.round((falta - q) * 100) / 100; } } return { de, falta, op }; }
  function origenDe(sale = () => true) {
    elegidas = []; const caja = $('#fFuentes'), lug = $('[name=fLug]').closest('fieldset'), m = $('#fMonto') || $('#fPuesto'); let pintado = '';
    const ve = () => {
      const yo = marcado('fModo') === 'yo' && sale(); caja.hidden = !yo; lug.hidden = false; if (!yo) return; const { de, falta, op } = reparto(), firma = op.map(o => o.id + !!o.tarde).join();
      if (firma !== pintado) { pintado = firma; elegidas = elegidas.filter(id => op.some(o => o.id === id && !o.tarde)); caja.innerHTML = op.map((o, i) => `<label class="${o.tarde ? 'no' : ''}"><input type="checkbox" id="fSal-${i}" value="${esc(o.id)}" ${o.tarde ? 'disabled' : ''} ${elegidas.includes(o.id) ? 'checked' : ''}><span class="marca" aria-hidden="true"></span><span class="que"><b>${esc(o.nombre)}</b><small>${o.tarde ? 'Entró después de ese día' : esc(o.nota)}</small></span><span class="hay"><b class="num">${o.hay < Infinity ? S(o.hay) : ''}</b><small></small></span></label>`).join('') + '<p class="cubre" aria-live="polite"></p>'; }
      caja.querySelectorAll('input').forEach(x => { const d = de.find(q => q.id === x.value); x.closest('label').querySelector('.hay small').textContent = d ? `Usas ${S(d.monto)}` : ''; });
      const v = L.leerMonto(m.value), c = caja.querySelector('.cubre'); c.classList.toggle('mal', v > 0 && elegidas.length > 0 && falta > .004); c.textContent = !elegidas.length ? 'Marca uno o varios.' : !(v > 0) ? 'Escribe el monto.' : falta > .004 ? `Faltan ${S(falta)}. Marca otro dinero.` : 'Listo, cubre todo el monto.';
      lug.hidden = elegidas.length > 0 && elegidas.every(id => id === 'fuera');
    };
    caja.addEventListener('change', e => {
      const id = e.target.value, o = opcionesDe(hoy()).find(x => x.id === id); if (e.target.checked) elegidas.push(id); else elegidas = elegidas.filter(x => x !== id);
      // Sin monto escrito, usa todo lo que tiene lo que marcaste
      if (e.target.checked && !(L.leerMonto(m.value) > 0) && o.hay < Infinity) { m.value = String(o.hay); m.dispatchEvent(new Event('input', { bubbles: true })); }
      if (e.target.checked && elegidas.length === 1 && o.lugar) $('#fLug-' + o.lugar).checked = true; $('#fError').textContent = ''; ve();
    });
    const f = hoja.querySelector('form'); f.addEventListener('input', ve); f.addEventListener('change', ve); verDe(() => sale() && marcado('fModo') !== 'yo'); ve();
  }
  // Lo que se guarda: de qué sale y, si sale de un ahorro, el retiro que baja esa meta
  function origenFinal(ref, f) {
    if (marcado('fModo') !== 'yo') return { retiros: [] }; if (!elegidas.length) return { mal: 'Marca de qué dinero sale, o usa Automático.' }; const { de, falta } = reparto(); if (falta > .004) return { mal: `Lo que marcaste no alcanza. Faltan ${S(falta)}.` };
    const retiros = [], t = Date.now(), r = de.map((p, n) => { if (!p.id.startsWith('meta:')) return { id: p.id, monto: p.monto }; const id = nuevoId(f), mt = p.id.slice(5); retiros.push([id, { tipo: 'retiro', lugar: marcado('fLug'), cuenta: 'personal', monto: p.monto, detalle: 'De ' + p.o.nombre.slice(10), categoria: 'Retiro de ahorro', fecha: f, mes: f.slice(0, 7), creado: new Date(t - 50 + n).toISOString(), metaId: mt, inv: ref }]); return { id, monto: p.monto }; });
    return { de: r, retiros };
  }
  // Guarda los retiros y la inversión juntos; si algo falla, no deja retiros sueltos
  const conRetiros = async (retiros, f) => { const ya = []; try { for (const [id, d] of retiros) { await bd.set('movimientos/' + id, d); ya.push(id); } await f(); } catch (e) { for (const id of ya) await bd.borrar('movimientos/' + id).catch(() => {}); throw e; } };
  const retirosDe = q => movs.filter(m => m.inv && q(m.inv)).map(({ id, ...d }) => [id, d]), quitaRetiros = async l => { for (const [id] of l) await bd.borrar('movimientos/' + id); }, poneRetiros = async l => { for (const [id, d] of l) await bd.set('movimientos/' + id, d); };

  const conteoDe = (a, b) => { if (!a && !b) return null; const y = a ? L.leerMonto(a) : 0, k = b ? L.leerMonto(b) : 0; return y >= 0 && k >= 0 ? { desde: new Date().toISOString(), dia: hoy(), yape: y, banco: k } : 'mal'; };
  const fuente = (f, i) => `<li class="${f.queda <= .004 ? 'fin' : ''}"><div class="fila sep"><span><b>${esc(f.nombre)}</b><small>${f.id === 'antes' ? 'Se usa al final' : nomDia(f.fecha)}${f.queda > .004 && i === 0 && f.id !== 'antes' ? '. Es la próxima en gastarse' : ''}</small></span><b class="num">${f.queda > .004 ? S(f.queda) : S(f.monto)}</b></div>${f.queda > .004 && f.id !== 'antes' ? `${medidor(f.queda, f.monto)}<small>Quedan ${S(f.queda)} de ${S(f.monto)}</small>` : ''}</li>`;

  const HOJAS = {
    anotar(a = {}) {
      const m = a.id ? movs.find(x => x.id === a.id) || {} : {}, fijo = m.tipo === 'ahorro' || m.tipo === 'retiro' || m.tipo === 'aparte' || m.tipo === 'sin_gasto' || m.tipo === 'alnegocio', tipo = m.tipo || a.tipo || 'gasto', cu = m.cuenta || (m.id ? 'empresa' : a.cuenta || (tab === 'cuentas' ? cuenta : 'personal'));
      hoja.innerHTML = `<form>${cab(m.id ? 'Editar' : 'Anotar')}${m.tipo === 'sin_gasto' ? '<p>Marcaste este día como un día sin gastos.</p>' : `
        ${fijo ? `<p>${m.tipo === 'aparte' ? 'Dinero que apartaste para un gasto programado.' : m.tipo === 'ahorro' ? 'Dinero que guardaste para tu meta.' : m.tipo === 'alnegocio' ? 'Dinero que metiste a tus negocios.' : 'Dinero que sacaste de tu ahorro.'}</p>` : seg('fTipo', [['gasto', 'Gasté'], ['ingreso', 'Gané']], tipo) + seg('fCuenta', [['personal', 'Personal'], ['empresa', 'Empresa']], cu)}
        ${monto(numero(m.monto))}${m.id ? (txtDe(E.origen.de[m.id]) ? `<p class="vede">Salió ${esc(txtDe(E.origen.de[m.id]))}.</p>` : '') : VEDE}${m.tipo === 'aparte' || m.nuevo ? '' : `<div id="fDonde">${elegir('', m.lugar || (cu === 'empresa' && !fijo && E.negocio.activo ? L.NEG : ultimoLugar(tipo === 'ingreso' || tipo === 'retiro')), 'fLug', !fijo)}</div>`}${fijo || !E.negocio.activo ? '' : `<div id="fCostoC" hidden>${campo('fCosto', '¿Cuánto te había costado? (S/)', numero(m.costo), din, 'También vuelve a tus negocios. Déjalo vacío si ya lo habías recuperado.')}</div>`}${fijo ? '' : `<p class="suave" id="fNota" style="text-align:center" hidden>Escribe tu ganancia, ya sin lo que te costó.</p><div id="fCats"></div><div id="fGusto">${seg('fNec', [['no', 'Era necesario'], ['si', 'Fue un gusto']], m.gusto ? 'si' : 'no')}</div>`}
        <div class="dos">${campo('fDet', 'Detalle', m.detalle, 'maxlength="120" placeholder="Opcional"')}${campo('fFecha', 'Día', m.fecha || hoy(), `type="date" max="${hoy()}"`)}</div>`}
        <p class="error" id="fError" role="alert"></p>
        ${m.id ? `<div class="fila"><button class="btn claro" type="button" id="fBorrar">Borrar</button>${m.tipo === 'sin_gasto' ? '' : '<button class="btn">Guardar cambios</button>'}</div>` : `<button class="btn ancho">Anotar</button><button class="liga solo-gasto" type="button" data-ac="sinGasto" ${E.anotoHoy ? 'hidden' : ''}>Hoy no gasté nada</button><button class="liga solo-gasto" type="button" data-ac="programar">¿Es recurrente? Regístralo como monstruo</button>`}</form>`;
      const cats = () => { if (fijo) return; const t = marcado('fTipo'), c = marcado('fCuenta'), op = [...CAT[c][t]], v = m.categoria && t === m.tipo && c === (m.cuenta || 'empresa') ? m.categoria : op[0]; if (!op.includes(v)) op.push(v); $('#fCats').innerHTML = chips('fCat', op, v); $('#fGusto').hidden = !(t === 'gasto' && c === 'personal'); hoja.firstElementChild.classList.toggle('gane', t === 'ingreso'); const ve = t === 'ingreso' && c === 'empresa'; $('#fNota').hidden = !ve; $('#fDet').placeholder = ve ? '¿Qué vendiste?' : 'Opcional'; }; cats();
      const interno = () => !fijo && marcado('fTipo') === 'ingreso' && marcado('fCat') === L.INTERNO, donde = () => { const q = $('#fDonde'); if (!q) return; const nb = $('#fLug-' + L.NEG); if (nb) { const emp = marcado('fCuenta') === 'empresa'; nb.closest('label').hidden = !emp; if (!emp && nb.checked) $('#fLug-' + ultimoLugar(marcado('fTipo') === 'ingreso')).checked = true; } const cc = $('#fCostoC'); if (cc) cc.hidden = !(marcado('fTipo') === 'ingreso' && marcado('fCuenta') === 'empresa' && marcado('fCat') === 'Ventas' && marcado('fLug') === L.NEG); q.hidden = interno() && !E.negocio.activo; q.querySelector('legend').textContent = (fijo ? m.tipo === 'retiro' : marcado('fTipo') === 'ingreso') ? 'Entró a' : 'Pagué con'; }; donde(); hoja.querySelector('form').addEventListener('change', e => { if ((e.target.name === 'fTipo' || e.target.name === 'fCuenta') && !m.id) $('#fLug-' + (marcado('fCuenta') === 'empresa' && E.negocio.activo ? L.NEG : ultimoLugar(marcado('fTipo') === 'ingreso'))).checked = true; donde(); });
      if (!m.id) verDe(() => marcado('fTipo') === 'gasto');
      hoja.querySelectorAll('[name=fTipo],[name=fCuenta]').forEach(i => i.addEventListener('change', cats));
      if (m.id) $('#fBorrar').onclick = async () => { const { id, ...d } = m; const rs = retirosDe(r => r === 'n:' + id); if (await escribir(async () => { await bd.borrar('movimientos/' + id); await quitaRetiros(rs); })) { cerrar(); tostada('Borrado', 'Deshacer', () => escribir(async () => { await poneRetiros(rs); await bd.set('movimientos/' + id, d); })); } };
      return async () => {
        const v = L.leerMonto(val('fMonto')), f = val('fFecha'); if (!(v > 0)) return error('Escribe un monto mayor que cero.'); if (!/^\d{4}-\d\d-\d\d$/.test(f) || f > hoy()) return error('Elige un día que no sea futuro.');
        const { id, ...ant } = m, t = fijo ? m.tipo : marcado('fTipo'), c = fijo ? m.cuenta || 'personal' : marcado('fCuenta'), d = { ...ant, tipo: t, monto: v, detalle: val('fDet'), fecha: f, mes: f.slice(0, 7), creado: m.creado || new Date().toISOString(), cuenta: c };
        if (marcado('fLug')) d.lugar = marcado('fLug'); if (!fijo) { d.categoria = marcado('fCat'); d.gusto = t === 'gasto' && c === 'personal' && marcado('fNec') === 'si'; }
        if (!fijo) { delete d.costo; delete d.delNegocio; if (E.negocio.activo && t === 'ingreso') { if (d.categoria === L.INTERNO && (!id || m.delNegocio)) d.delNegocio = true; const co = d.categoria === 'Ventas' && d.lugar === L.NEG ? L.leerMonto(val('fCosto')) : 0; if (co > 0) d.costo = co; } }
        if (id) { if (await escribir(() => bd.set('movimientos/' + id, d))) { cerrar(); tostada('Cambios guardados'); } return; } const nid = nuevoId(f);
        await conObra(() => bd.set('movimientos/' + nid, d), () => movs.some(x => x.id === nid), antes => {
          const mal = E.dano > antes.dano + .005; if (t === 'ingreso' && d.categoria === 'Ventas') { const q = premiosDe(antes, d.mes, v); return { obra: 'ingreso', con: { venta: true, monto: v, trofeo: q.t.id }, extra: q.extra, titulo: d.detalle || 'Venta', monto: v, signo: '+', clase: 'oro', sub: q.sub, avisa: `Venta anotada: +${S(v)}. ${q.sub}`, luego: q.luego }; } if (t === 'ingreso') return { obra: 'ingreso', con: { venta: d.categoria === 'Ventas', monto: v }, titulo: d.detalle || d.categoria, monto: v, signo: '+', clase: 'oro', sub: d.categoria === L.INTERNO ? 'De la empresa para ti' : `Entró a ${LUG_EN[d.lugar]}`, avisa: `Ingreso de ${S(v)} anotado`, luego: '¿Guardamos una parte?' };
          return { obra: 'gasto', con: { cat: d.categoria, gusto: d.gusto, exceso: mal, monto: v, origen: pagan(nid) }, de: E.origen.de[nid], titulo: d.detalle || d.categoria, monto: v, signo: '−', clase: 'gasto' + (mal ? ' alarma' : ''), avisa: mal ? `Te pasaste de tu límite. Guarda ${S(E.dano)} para curarlo.` : `Gasto de ${S(v)} anotado${txtDe(E.origen.de[nid]) ? ', salió ' + txtDe(E.origen.de[nid]) : ''}`, luego: mal ? `Guarda ${S(E.dano)} para curarme.` : '',
            sub: mal ? `Te pasaste de tu límite por ${S(E.dano)}${E.sueltas > antes.sueltas ? ' y se le cayeron mejoras' : ''}` : c === 'empresa' ? 'Gasto de la empresa' : E.libreHoy >= 0 ? `Hoy te quedan ${S(Math.round(E.libreHoy * 10) / 10)}` : `Hoy vas ${S(Math.round(-E.libreHoy * 10) / 10)} por encima de tu día` };
        });
      };
    },
    guardar(a = {}) {
      const p = E.piezas[E.ganadas], ms = E.metas, m0 = ms.find(m => m.id === a.meta) || ms.find(m => m.principal), falta = Math.ceil(E.paraCrecer * 100) / 100;
      hoja.innerHTML = `<form>${cab('¿Cuánto guardas?')}${ms.length > 1 ? `<div class="elige">${ms.map(m => `<label><input type="radio" name="fMetaId" id="mt-${esc(m.id)}" value="${esc(m.id)}" ${m === m0 ? 'checked' : ''}><span><b>${esc(m.nombre)}</b><small>${NIVEL[m.nivel].slice(5).replace(/^./, a => a.toUpperCase())}</small></span></label>`).join('')}</div>` : ''}${monto(numero(a.v ? Number(a.v) : ''))}<div class="chips" style="justify-content:center">${[10, 20, 50, 100].map(v => `<button type="button" data-pon="${v}">${S(v)}</button>`).join('')}${p && falta > 0 && E.ganadas < 7 ? `<button type="button" data-pon="${falta}">Hasta la próxima mejora</button>` : ''}<button type="button" id="fTodo"></button></div>${VEDE}${elegir('Lo saqué de', ultimoLugar(false))}<p class="suave">Anota aquí el dinero que ya apartaste de verdad. El juego no mueve tu dinero.</p><p class="error" id="fError" role="alert"></p><button class="btn rojo ancho">Cargar el golpe</button></form>`;
      verDe(); const cual = () => ms.find(m => m.id === marcado('fMetaId')) || m0, ve = () => { const m = cual(), b = $('#fTodo'); b.hidden = m.falta <= .005; b.dataset.pon = Math.ceil(m.falta * 100) / 100; b.textContent = `Completar ${m.nombre}, ${S(m.falta)}`; }; ve(); hoja.querySelectorAll('[name=fMetaId]').forEach(x => x.addEventListener('change', ve));
      return async () => { const v = L.leerMonto(val('fMonto')); if (!(v > 0)) return error('Escribe cuánto guardaste.'); const m = cual(), lg = marcado('fLug'); cerrar(); pelear(v, m.id, lg); };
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
      hoja.innerHTML = `<form>${cab(p.id ? 'Editar gasto programado' : 'Programar un gasto')}<div class="ficha"><span id="fRet"></span><p id="fBicho"></p></div>${campo('fNom', '¿Qué tienes que pagar?', p.nombre, 'maxlength="40" placeholder="Por ejemplo: alquiler"')}${p.id ? '' : `<div class="chips rapidos" role="group" aria-label="Pagos comunes">${RAPIDOS.map(x => `<button type="button" data-rapido="${x[0]}">${x[0]}</button>`).join('')}</div>`}
        <div class="dos">${campo('fMonto', 'Cuánto (S/)', numero(p.monto), din)}${campo('fFecha', 'Próximo pago', prox, 'type="date"')}</div>
        <fieldset class="recur"><legend>¿Es un gasto recurrente?</legend>${seg('fRec', [['si', 'Sí, se repite'], ['no', 'No, solo una vez']], p.cada === 'una' ? 'no' : 'si')}<div id="fVez">${seg('fCada', [['mes', 'Cada mes'], ['semana', 'Cada semana']], p.cada === 'semana' ? 'semana' : 'mes')}</div><p class="suave" id="fRecTxt" aria-live="polite"></p></fieldset>${seg('fCuenta', [['personal', 'Personal'], ['empresa', 'Empresa']], p.cuenta || 'personal')}<div id="fCats"></div>
        <p class="error" id="fError" role="alert"></p>${p.id ? '<div class="fila"><button class="btn claro" type="button" id="fBorrar">Borrar</button><button class="btn">Guardar cambios</button></div>' : '<button class="btn rojo ancho">Que venga el monstruo</button>'}</form>`;
      const ve = () => { const b = L.bichoDe(marcado('fCat')); $('#fRet').innerHTML = retrato(b); $('#fBicho').innerHTML = `Será un <strong>${L.MONSTRUOS[b]}</strong>. Su vida es lo que tienes que pagar.`; };
      const cats = () => { const op = CAT[marcado('fCuenta')].gasto, v = op.includes(p.categoria) ? p.categoria : marcado('fCat') && op.includes(marcado('fCat')) ? marcado('fCat') : op.includes('Casa') ? 'Casa' : 'Alquiler'; $('#fCats').innerHTML = chips('fCat', op, v); hoja.querySelectorAll('[name=fCat]').forEach(i => i.addEventListener('change', ve)); ve(); }; cats(); hoja.querySelectorAll('[name=fCuenta]').forEach(i => i.addEventListener('change', cats));
      const cadaVa = () => marcado('fRec') === 'no' ? 'una' : marcado('fCada'), dice = () => { const c = cadaVa(); $('#fVez').hidden = c === 'una'; $('#fRecTxt').textContent = c === 'una' ? 'Lo vences una vez y no vuelve.' : `Cuando lo venzas, volverá solo ${c === 'mes' ? 'el próximo mes' : 'la próxima semana'}. Si el monto cambia, pones el real al pagarlo.`; }; dice(); hoja.querySelectorAll('[name=fRec],[name=fCada]').forEach(i => i.addEventListener('change', dice));
      hoja.querySelectorAll('[data-rapido]').forEach(b => b.onclick = () => { const x = RAPIDOS.find(q => q[0] === b.dataset.rapido); $('#fNom').value = x[1]; const c = [...hoja.querySelectorAll('[name=fCat]')].find(i => x[2].includes(i.value)); if (c) c.checked = true; $('#fRec-si').checked = $('#fCada-mes').checked = true; dice(); ve(); son.toque(); });
      const { id, ...ant } = p; if (id) $('#fBorrar').onclick = async () => { if (await escribir(() => bd.borrar('programados/' + id))) { cerrar(); tostada('Gasto programado borrado', 'Deshacer', () => escribir(() => bd.set('programados/' + id, ant))); } };
      return async () => {
        const v = L.leerMonto(val('fMonto')), f = val('fFecha'), n = val('fNom'); if (!n) return error('Escribe qué tienes que pagar.'); if (!(v > 0)) return error('Escribe cuánto pagas.'); if (!/^\d{4}-\d\d-\d\d$/.test(f)) return error('Elige el día del próximo pago.');
        const cada = cadaVa(), cambia = f !== prox || cada !== p.cada; if (cambia && f < L.sumar(hoy(), -31)) return error('Ese día ya pasó hace más de un mes. Pon el próximo pago.'); if (f > L.sumar(hoy(), 730)) return error('Elige un día dentro de los próximos dos años.');
        const d = { ...ant, nombre: n, monto: v, cuenta: marcado('fCuenta'), categoria: marcado('fCat'), cada, fecha: !id || cambia ? f : p.fecha, creado: p.creado || new Date().toISOString() };
        if (id) { if (await escribir(async () => {
          // Lo que ya apartaste sigue con el monstruo aunque cambies el día o cada cuánto se repite
          const m = E.monstruos.find(x => x.id === id), per = L.periodo(d, d.fecha), suyos = m && cambia && per !== m.periodo && !movs.some(x => x.prog === id && x.tipo === 'gasto' && x.periodo === per) ? movs.filter(x => x.prog === id && x.tipo === 'aparte' && x.periodo === m.periodo) : [];
          for (const x of suyos) await bd.update('movimientos/' + x.id, { periodo: per }); await bd.set('programados/' + id, d); })) { cerrar(); tostada('Cambios guardados'); } return; } const nid = nuevoId(hoy());
        if (await conObra(() => bd.set('programados/' + nid, d), () => progs.some(x => x.id === nid), () => { const m = E.monstruos.find(x => x.id === nid); return m && { obra: 'monstruo', con: { id: m.bicho, tam: m.tam }, titulo: `Llegó un ${L.MONSTRUOS[m.bicho]}: ${n}`, monto: v, clase: 'gasto', sub: `${cuando(m)}. ${repite(m)}`, avisa: `${n} ya es un monstruo programado`, luego: '¡Yo me encargo! Aparta dinero y lo debilito.' }; })) ir('misiones');
      };
    },
    apartar(a) {
      const m = E.monstruos.find(x => x.id === a.id && x.periodo === a.per); if (!m) return; const sem = Math.ceil(Math.max(1, m.faltan) / 7), parte = Math.ceil(m.queda / sem);
      hoja.innerHTML = `<form>${cab('Apartar para ' + esc(m.nombre))}<div class="ficha">${retrato(m.bicho)}<p>Le quedan <strong>${S(m.queda)}</strong> de vida. ${cuando(m)}.</p></div>${monto()}<div class="chips" style="justify-content:center"><button type="button" data-pon="${m.queda}">Todo, ${S(m.queda)}</button>${m.queda >= 4 ? `<button type="button" data-pon="${Math.ceil(m.queda / 2)}">La mitad, ${S(Math.ceil(m.queda / 2))}</button>` : ''}${sem > 2 ? `<button type="button" data-pon="${parte}">Por semana, ${S(parte)}</button>` : ''}</div><p class="suave">Separa ese dinero de verdad, por ejemplo en otra cuenta. Todavía no cuenta como gasto: se anota cuando lo pagues.</p><p class="error" id="fError" role="alert"></p><button class="btn rojo ancho">Atacar</button></form>`;
      return async () => { const v = L.leerMonto(val('fMonto')); if (!(v > 0)) return error('Escribe cuánto apartaste.'); if (v > m.queda + .005) return error(`Solo le quedan ${S(m.queda)} de vida.`); cerrar(); cazar(m, v, false); };
    },
    pagar(a) {
      const m = E.monstruos.find(x => x.id === a.id && x.periodo === a.per); if (!m) return;
      hoja.innerHTML = `<form>${cab('Golpe final a ' + esc(m.nombre))}<div class="ficha">${retrato(m.bicho)}<p>¿Cuánto pagaste? Se anota como gasto ${m.cuenta === 'empresa' ? 'de la empresa' : 'personal'}.</p></div>${monto(numero(m.monto))}${campo('fFecha', 'Día en que lo pagaste', hoy(), `type="date" max="${hoy()}"`)}${VEDE}${elegir('Pagué con', m.cuenta === 'empresa' && E.negocio.activo ? L.NEG : ultimoLugar(false), 'fLug', m.cuenta === 'empresa')}<p class="suave">Hazlo cuando ya lo hayas pagado. El juego no mueve tu dinero.</p><p class="error" id="fError" role="alert"></p><button class="btn rojo ancho">Dar el golpe final</button></form>`;
      verDe(); return async () => { const v = L.leerMonto(val('fMonto')), f = val('fFecha'), lg = marcado('fLug'); if (!(v > 0)) return error('Escribe cuánto pagaste.'); if (!/^\d{4}-\d\d-\d\d$/.test(f) || f > hoy()) return error('Elige un día que no sea futuro.'); cerrar(); cazar(m, v, true, f, lg); };
    },
    ataques() {
      const s = new Set(sabe().map(x => x.id)), ok = Escena.lista && !quieto;
      hoja.innerHTML = `<form>${cab('Los ataques de Ren y ' + esc(E.meta.robot || 'Kusi'))}<p>Cada mejora les enseña uno más fuerte. En la pelea, mientras mejor apuntes, más poderoso es el que usan.</p><ol class="ataques">${L.ATAQUES.map((x, i) => { const p = E.piezas[i - 1], si = s.has(x.id); return `<li class="${si ? 'si' : ''}"><span class="sello"><svg viewBox="0 0 24 24" class="${i ? 'lleno' : ''}">${i ? `<path fill-rule="evenodd" d="${ICONO[p.id]}"/>` : '<path d="M7 11V8.500a1.700 1.700 0 0 1 3.400 0V8a1.700 1.700 0 0 1 3.400 0v.5a1.700 1.700 0 0 1 3.400 0V14a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-2.500a1.500 1.500 0 0 1 3 0"/>'}</svg></span><div><h3>${x.nombre}</h3><p class="suave">${si ? x.que : p.estado === 'falta' ? `Lo aprende con ${S(p.monto)} guardados` : 'Apagado hasta que lo cures'}</p></div>${si && ok ? `<button class="btn claro" type="button" data-prueba="${x.id}" aria-label="Ver ${x.nombre}">Ver</button>` : ''}</li>`; }).join('')}</ol></form>`;
      return () => cerrar();
    },
    retirar() {
      const ms = E.metas.filter(m => m.guardado > .005); if (!ms.length) return;
      hoja.innerHTML = `<form>${cab('Sacar dinero del ahorro')}${ms.length > 1 ? `<div class="elige">${ms.map((m, i) => `<label><input type="radio" name="fMetaId" id="mt-${esc(m.id)}" value="${esc(m.id)}" ${i ? '' : 'checked'}><span><b>${esc(m.nombre)}</b><small>Tiene ${S(m.guardado)}</small></span></label>`).join('')}</div>` : ''}${monto()}${campo('fDet', '¿Para qué lo sacaste?', '', 'maxlength="120" placeholder="Opcional"')}${elegir('Lo pasé a', ultimoLugar(true))}<p class="suave">${ms.length > 1 ? '' : `Tienes ${S(ms[0].guardado)} guardados. `}Si bajas del punto de una mejora, Ren se encoge hasta que lo juntes otra vez.</p><p class="error" id="fError" role="alert"></p><button class="btn ancho">Anotar retiro</button></form>`;
      return async () => { const v = L.leerMonto(val('fMonto')), m = ms.find(x => x.id === marcado('fMetaId')) || ms[0]; if (!(v > 0)) return error('Escribe cuánto sacaste.'); if (v > m.guardado + .005) return error(`Ahí solo tienes ${S(m.guardado)}.`); const f = hoy(), nid = nuevoId(f), lugar = marcado('fLug'); await conObra(() => bd.set('movimientos/' + nid, { tipo: 'retiro', lugar, cuenta: 'personal', monto: v, detalle: val('fDet') || 'De ' + m.nombre, categoria: 'Retiro de ahorro', fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString(), metaId: m.id }), () => movs.some(x => x.id === nid), antes => { const p = E.piezas.filter((q, i) => q.estado === 'falta' && antes.piezas[i].estado !== 'falta').map(q => q.id); return { obra: 'retiro', con: { pct: E.crece, monto: v, perdidas: p }, titulo: 'Sacaste de ' + m.nombre, monto: v, signo: '−', clase: 'gasto', sub: p.length ? `Ren se encoge y pierde ${p.length === 1 ? 'una mejora' : `${p.length} mejoras`} hasta que lo repongas` : `Ahí te quedan ${S(m.guardado - v)}`, avisa: 'Retiro anotado' }; }); };
    },
    invertir(a = {}) {
      const i = a.id ? invs.find(x => x.id === a.id) || {} : {}, t0 = i.tipo || 'mercaderia';
      hoja.innerHTML = `<form>${cab(i.id ? 'Editar inversión' : 'Anotar inversión')}${seg('fInv', [['mercaderia', 'Figuras'], ['deposito', 'Depósito'], ['fondo', 'Fondo'], ['negocio', 'Negocio']], t0)}${campo('fNom', 'Nombre', i.nombre, 'maxlength="60" placeholder="Por ejemplo: lote de enero"')}
        <div class="dos">${campo('fPuesto', L.aportes(i).length ? 'Pusiste al inicio (S/)' : 'Cuánto pusiste (S/)', numero(i.monto), din)}${campo('fFecha', 'Desde', i.fecha || hoy(), `type="date" max="${hoy()}"`)}</div>
        <div data-de="mercaderia" class="dos">${campo('fUni', 'Figuras compradas', numero(i.unidades), 'inputmode="numeric" placeholder="1"')}${campo('fVen', 'Ya vendidas', numero(i.vendidas), 'inputmode="numeric" placeholder="0"')}</div>
        <div data-de="mercaderia">${campo('fGan', 'Ganancia que ya dejaron (S/)', numero(i.ganancia), din, 'Sin contar lo que te costaron.')}</div>
        <div data-de="deposito" class="dos">${campo('fTasa', 'Tasa anual, TREA (%)', numero(i.tasa), 'inputmode="decimal" placeholder="4.5"')}${campo('fPlazo', 'Plazo en días', numero(i.plazo), 'inputmode="numeric" placeholder="180"')}</div>
        <div data-de="fondo negocio">${campo('fValor', 'Cuánto vale hoy (S/)', numero(i.valor), din, 'Déjalo vacío si vale lo mismo que pusiste. Lo actualizas cuando quieras.')}</div>${i.id ? '' : `<div data-de="mercaderia negocio">${PAGA()}</div>`}${i.id ? '' : `<div id="fDonde">${ORIGEN('banco')}</div>`}
        ${L.aportes(i).length ? `<div><h3>Lo que agregaste después</h3><ul class="fuentes aportes">${L.aportes(i).map(x => `<li><div class="fila sep"><span><b class="num">${S(x.monto)}</b><small>${diaCorto(x.fecha)}${x.unidades ? `, ${x.unidades} ${x.unidades === 1 ? 'figura' : 'figuras'} más` : ''}${txtDe(E.origen.de['i:' + i.id + ':' + x.k]) ? `<br>Salió ${esc(txtDe(E.origen.de['i:' + i.id + ':' + x.k]))}` : ''}</small></span><button class="liga" type="button" data-quita="${esc(x.k)}">Quitar</button></div></li>`).join('')}</ul></div>` : ''}
        <p class="error" id="fError" role="alert"></p>${i.id ? `<div class="fila"><button class="btn claro" type="button" id="fBorrar">Borrar</button><button class="btn">Guardar cambios</button></div>${i.tipo !== 'mercaderia' ? `<button class="liga" type="button" id="fFin">${i.fin ? 'Volver a activarla' : 'Ya la retiré'}</button>` : ''}` : '<button class="btn ancho">Anotar inversión</button>'}</form>`;
      // Depósitos y fondos salen de lo tuyo; figuras y negocios, del dinero de negocios si ya lo creaste
      const personal = t => t === 'deposito' || t === 'fondo' || (t === 'negocio' && !E.negocio.activo);
      const ve = () => hoja.querySelectorAll('[data-de]').forEach(d => { d.hidden = !d.dataset.de.split(' ').includes(marcado('fInv')); }) || ($('#fDonde') && ($('#fDonde').hidden = !personal(marcado('fInv')))); ve(); if (!i.id) { origenDe(() => personal(marcado('fInv'))); verPaga(); } hoja.querySelectorAll('[name=fInv]').forEach(x => x.addEventListener('change', ve));
      const { id, ...ant } = i;
      hoja.querySelectorAll('[data-quita]').forEach(b => { b.onclick = async () => {
        const x = L.aportes(i).find(q => q.k === b.dataset.quita); if (!x) return; const d = { aportes: L.aportes(i).filter(q => q !== x) };
        if (x.unidades) { d.unidades = (i.unidades || 1) - x.unidades; if (d.unidades < Math.max(1, i.vendidas || 0)) return error('Ya vendiste figuras de esa compra. No se puede quitar.'); }
        if ((i.tipo === 'fondo' || i.tipo === 'negocio') && i.valor != null) d.valor = Math.max(0, Math.round((i.valor - x.monto) * 100) / 100);
        const rs = retirosDe(r => r === 'i:' + id + ':' + x.k);
        if (await escribir(async () => { await bd.update('inversiones/' + id, d); await quitaRetiros(rs); })) { cerrar(); tostada(`Quitaste ${S(x.monto)}`, 'Deshacer', () => escribir(async () => { await poneRetiros(rs); await bd.set('inversiones/' + id, ant); })); }
      }; });
      if (id) { $('#fBorrar').onclick = async () => { const rs = retirosDe(r => r === 'i:' + id || r.startsWith('i:' + id + ':')); if (await escribir(async () => { await bd.borrar('inversiones/' + id); await quitaRetiros(rs); })) { cerrar(); tostada('Inversión borrada', 'Deshacer', () => escribir(async () => { await poneRetiros(rs); await bd.set('inversiones/' + id, ant); })); } }; if ($('#fFin')) $('#fFin').onclick = async () => { if (!i.fin) return abrir('volvio', { id }); const { vuelta, vueltaEn, vueltaLugar, ...sin } = ant; if (await escribir(() => bd.set('inversiones/' + id, { ...sin, fin: '' }))) cerrar(); }; }
      return async () => {
        const t = marcado('fInv'), v = L.leerMonto(val('fPuesto')), f = val('fFecha'), n = k => { const x = L.leerMonto(val(k)); return x > 0 ? x : 0; };
        if (!(v > 0)) return error('Escribe cuánto pusiste.'); if (!f || f > hoy()) return error('Elige un día que no sea futuro.');
        const d = { ...ant, tipo: t, nombre: val('fNom') || { mercaderia: 'Lote de figuras', deposito: 'Depósito a plazo', fondo: 'Fondo', negocio: 'Mi otro negocio' }[t], monto: v, fecha: f, creado: i.creado || new Date().toISOString() };
        if (t === 'mercaderia') { d.unidades = Math.round(n('fUni')) || 1; d.vendidas = Math.round(n('fVen')); d.ganancia = n('fGan'); if (d.vendidas > d.unidades) return error('No puedes vender más figuras de las que compraste.'); }
        if (t === 'deposito') { d.tasa = n('fTasa'); d.plazo = Math.round(n('fPlazo')); if (!d.tasa) return error('Escribe la tasa anual. Está en tu contrato o en la app del banco.'); if (d.tasa > 100) return error('Esa tasa es demasiado alta. Revísala.'); }
        if (t === 'fondo' || t === 'negocio') d.valor = val('fValor') ? n('fValor') : L.puestoEn(d); if (!id) { if (personal(t)) d.lugar = marcado('fLug'); else if (marcado('fPaga') === L.NEG) d.lugar = L.NEG; }
        if (id) { if (await escribir(() => bd.set('inversiones/' + id, d))) { cerrar(); tostada('Cambios guardados'); } return; } const nid = nuevoId(f), og = !personal(t) ? { retiros: [] } : origenFinal('i:' + nid, f); if (og.mal) return error(og.mal); if (og.de) d.de = og.de;
        await conObra(() => conRetiros(og.retiros, () => bd.set('inversiones/' + nid, d)), () => invs.some(x => x.id === nid), () => ({ obra: 'inversion', con: { tipo: t, monto: v, origen: pagan('i:' + nid) }, de: E.origen.de['i:' + nid], titulo: d.nombre, monto: v, clase: 'oro', sub: t === 'mercaderia' ? `${d.unidades} ${d.unidades === 1 ? 'figura lista' : 'figuras listas'} para vender` : t === 'deposito' ? `Al ${d.tasa} % anual${d.plazo ? ` por ${d.plazo} días` : ''}` : 'Un dron nuevo entra a tu hangar', avisa: 'Un dron nuevo entró a tu hangar' }));
      };
    },
    // La carita: conversa aquí si pusiste tu llave; si no, lleva tu pregunta a la app de Claude
    charla() {
      const con = !!Charla.llave(), red = navigator.onLine !== false, sug = ['¿Cómo voy este mes?', '¿En qué estoy gastando más?', '¿Me alcanza para comprar mercadería?', ...(con ? ['Gasté 20 soles en pasajes'] : [])];
      hoja.innerHTML = `<form class="charla">${cab('Pregúntale a Claude')}<div class="burbujas" id="cLista" role="log" aria-live="polite"></div><div class="abajoC"><div class="chips" id="cSug">${sug.map(s => `<button type="button" data-sug="${esc(s)}">${esc(s)}</button>`).join('')}</div><div class="escribe"><label class="oculto" for="cTexto">Tu pregunta</label><textarea id="cTexto" rows="1" maxlength="2000" placeholder="Escribe tu pregunta" enterkeyhint="send"></textarea><button class="btn rojo" id="cVa">${con ? 'Enviar' : 'Abrir Claude'}</button></div>${con ? `<div class="fila sep pieC"><small id="cUsd"></small><span><button class="liga" type="button" id="cNueva">Nueva charla</button><button class="liga" type="button" data-ac="llave">Conexión</button></span></div>` : '<button class="liga" type="button" data-ac="llave">Quiero conversar aquí mismo</button>'}</div></form>`;
      const T = $('#cTexto'), crece = () => { T.style.height = 'auto'; T.style.height = Math.min(120, T.scrollHeight + 4) + 'px'; }; T.oninput = crece;
      if (!chat.length) chat.push({ de: 'claude', t: con ? 'Hola, soy Claude. Veo el resumen de tus cuentas. Pregúntame lo que quieras, o cuéntame un gasto y te lo dejo listo para anotar.' : 'Hola, soy Claude. Escribe tu pregunta: la llevo a tu app de Claude con un resumen de tus cuentas, y ahí te respondo.' });
      if (con && !red && !chat.some(c => c.red)) chat.push({ de: 'aviso', red: 1, t: 'No tienes internet. Para conversar lo necesito, pero esto te puedo decir ya:\n' + L.consejos(E, S).slice(0, 3).map(x => '- ' + x).join('\n') });
      T.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); hoja.querySelector('form').requestSubmit(); } };
      $('#cSug').onclick = e => { const b = e.target.closest('[data-sug]'); if (b) { T.value = b.dataset.sug; crece(); hoja.querySelector('form').requestSubmit(); } };
      if (con) $('#cNueva').onclick = () => { Charla.nueva(); chat = []; HOJAS.charla(); };
      $('#cLista').onclick = e => { const b = e.target.closest('[data-ficha]'); if (b) ficha(b.dataset.ficha, b.dataset.que); }; pintaChat();
      return async () => {
        if (Charla.ocupada) return Charla.detener(); const q = T.value.trim(); if (!q) return T.focus(); const cuentas = Charla.resumen(E, movs, L);
        if (!con) { chat.push({ de: 'yo', t: q }); const r = await llevar(`${q}\n\nEste es el resumen de mis cuentas, sacado de mi app de ahorro. Respóndeme corto y en español sencillo.\n\n${cuentas}`); if (r !== 'no') { T.value = ''; crece(); chat.push({ de: 'aviso', t: r === 'copiado' ? 'Copié tu pregunta con el resumen. Abre tu app de Claude, mantén presionado donde se escribe y toca Pegar.' : 'Listo. Sigue la charla en tu app de Claude.' }); } else chat.pop(); return pintaChat(); }
        if (Charla.larga()) { Charla.nueva(); chat.push({ de: 'aviso', t: 'La charla se hizo larga, así que empiezo una nueva. Arriba puedes leer lo anterior.' }); }
        T.value = ''; crece(); $('#cSug').hidden = true; chat.push({ de: 'yo', t: q }); const r = { de: 'claude', t: '', piensa: 1 }; chat.push(r); pintaChat(); piensa(true); hablar(q, cuentas, r); // no espera aquí: el botón queda libre para detener
      };
    },
    // Conectar: la llave se queda en este celular
    llave() {
      const k = Charla.llave(); hoja.innerHTML = `<form>${cab('Conexión con Claude')}${k ? '<p><b>Ya estás conectado.</b> Puedes cambiar la llave o quitarla de este celular.</p>' : '<p>Para conversar aquí, la app necesita una llave de tu cuenta. Se hace una sola vez y es más fácil en una computadora.</p>'}
        <ol class="reglas pasos"><li>Si pagas Claude Max, entra a <a href="https://claude.ai/settings/billing" target="_blank" rel="noopener">claude.ai, Ajustes, Facturación</a> desde el navegador y activa los créditos de API. Son US$ 100 al mes y no se cobran aparte.</li><li>En <a href="https://platform.claude.com/keys/api-keys" target="_blank" rel="noopener">platform.claude.com</a>, en la misma cuenta que activaste, crea una llave. Ahí también puedes poner un límite de gasto.</li><li>Cópiala y pégala aquí.</li></ol>
        <label class="campo" for="fLlave">Tu llave<input id="fLlave" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="sk-ant-…"><small>No se la pases a nadie. Se guarda solo en este celular y no entra en tus copias.</small></label>
        <p class="suave">Cada vez que preguntas, tu mensaje y el resumen de tus cuentas viajan a Anthropic, que los conserva hasta 30 días. Cada pregunta cuesta unos 2 o 3 centavos de dólar. Sin crédito activado, se paga aparte de tu plan.</p>
        <p class="error" id="fError" role="alert"></p><button class="btn rojo ancho">Probar y guardar</button>${k ? '<button class="liga" type="button" id="fQuita">Quitar la llave de este celular</button>' : '<button class="liga" type="button" id="fVuelve">Por ahora no</button>'}</form>`;
      if (k) $('#fQuita').onclick = () => { Charla.quitarLlave(); chat = []; cerrar(); tostada('Quité la llave. Si no la usarás más, bórrala también en platform.claude.com.'); }; else $('#fVuelve').onclick = () => abrir('charla');
      return async () => { const v = val('fLlave').trim(), b = hoja.querySelector('.btn.ancho'); if (!v) return error('Pega tu llave.'); if (!/^sk-ant-[\w-]{20,}$/.test(v)) return error('Eso no parece una llave. Empieza con sk-ant-.'); if (/^sk-ant-admin/.test(v)) return error('Esa es una llave de administrador. Crea una llave normal.'); b.disabled = true; b.textContent = 'Probando…'; const mal = await Charla.probar(v); if (!b.isConnected) return; b.disabled = false; b.textContent = 'Probar y guardar'; if (mal) return error(mal); if (!Charla.ponerLlave(v)) return error('No se pudo guardar en este celular.'); Charla.nueva(); chat = []; son.bien(); abrir('charla'); };
    },
    // Crear el fondo de negocios o volver a contar cuánto hay
    negocio() {
      const n = E.negocio; hoja.innerHTML = `<form>${cab(n.activo ? 'Corregir saldo' : 'Dinero de negocios')}<p>${n.activo ? `Según lo anotado hay ${S(n.libre)} libres. ¿Cuánto hay de verdad?` : '¿Cuánto tienes hoy solo para tus negocios?'}</p>${monto(n.activo ? numero(Math.max(0, n.libre)) || '0' : '')}<p class="suave">${n.activo ? 'Desde ahora se cuenta a partir de este monto.' : 'Cuenta solo el dinero libre, no las figuras que ya compraste. Queda aparte de tu Yape y tu banco.'}</p>${n.activo ? '' : '<ul class="reglas"><li>De aquí salen la mercadería, los envíos, la publicidad y tus otros negocios.</li><li>Cuando vendes, vuelve todo: lo que te costó y la ganancia.</li><li>Si quieres usar algo para ti, tocas “Pasarme dinero”.</li></ul>'}<p class="error" id="fError" role="alert"></p><button class="btn ancho">${n.activo ? 'Guardar saldo' : 'Crear mi fondo'}</button></form>`;
      return async () => { const t = val('fMonto'), v = L.leerMonto(t); if (!t || !(v >= 0)) return error('Escribe cuánto hay. Puede ser 0.'); const nuevo = !n.activo; if (await escribir(() => bd.update('config/jugador', { negocio: { desde: new Date().toISOString(), saldo: v, inicio: cfg.negocio?.inicio || hoy() } }))) { cerrar(); son.bien(); tostada(nuevo ? `Tu fondo empieza con ${S(v)}. Ya tiene su dron.` : `Ahora hay ${S(v)} libres`); } };
    },
    meterNegocio() {
      hoja.innerHTML = `<form>${cab('Meter dinero a tus negocios')}<p>Hay ${S(E.negocio.libre)} libres. ¿Cuánto metes?</p>${monto()}<fieldset class="lug"><legend>¿De dónde viene?</legend>${seg('fViene', [['mio', 'De lo mío'], ['nuevo', 'No lo había anotado']], 'mio')}</fieldset><div id="fDonde">${ORIGEN(ultimoLugar(false))}</div>${campo('fDet', 'Detalle', '', 'maxlength="120" placeholder="Opcional"')}<p class="error" id="fError" role="alert"></p><button class="btn ancho">Meter dinero</button></form>`;
      const mio = () => marcado('fViene') === 'mio', ve = () => { $('#fDonde').hidden = !mio(); }; origenDe(mio); hoja.querySelector('form').addEventListener('change', ve); ve();
      return async () => {
        const v = L.leerMonto(val('fMonto')), f = hoy(), nid = nuevoId(f); if (!(v > 0)) return error('Escribe cuánto metes.'); const og = mio() ? origenFinal('n:' + nid, f) : { retiros: [] }; if (og.mal) return error(og.mal);
        const d = { tipo: 'alnegocio', cuenta: 'personal', monto: v, categoria: 'Negocios', detalle: val('fDet') || 'Para mis negocios', fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString(), ...(mio() ? { lugar: marcado('fLug'), ...(og.de ? { de: og.de } : {}) } : { nuevo: true }) };
        await conObra(() => conRetiros(og.retiros, () => bd.set('movimientos/' + nid, d)), () => movs.some(x => x.id === nid), () => ({ obra: 'aporte', con: { tipo: 'capital', monto: v, origen: mio() ? pagan(nid) : undefined }, de: E.origen.de[nid], titulo: 'Más para tus negocios', monto: v, signo: '+', clase: 'oro', sub: `Ahora hay ${S(E.negocio.libre)} libres`, avisa: `Ahora hay ${S(E.negocio.libre)} para tus negocios` }));
      };
    },
    sacarNegocio() {
      hoja.innerHTML = `<form>${cab('Pasarme dinero')}<p>De tus negocios a tu dinero personal. Hay ${S(E.negocio.libre)} libres.</p>${monto()}${elegir('Entra a', ultimoLugar(true))}<p class="suave">Se anota como “${L.INTERNO}” y ya lo puedes usar en tus gastos.</p><p class="error" id="fError" role="alert"></p><button class="btn ancho">Pasarme dinero</button></form>`;
      return async () => { const v = L.leerMonto(val('fMonto')), f = hoy(), nid = nuevoId(f), lugar = marcado('fLug'); if (!(v > 0)) return error('Escribe cuánto te pasas.'); if (v > E.negocio.libre + .005) return error(`Tus negocios tienen ${S(Math.max(0, E.negocio.libre))} libres.`);
        await conObra(() => bd.set('movimientos/' + nid, { tipo: 'ingreso', cuenta: 'personal', lugar, monto: v, categoria: L.INTERNO, detalle: 'De mis negocios', delNegocio: true, gusto: false, fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString() }), () => movs.some(x => x.id === nid), () => ({ obra: 'ingreso', con: { monto: v }, titulo: 'De tus negocios para ti', monto: v, signo: '+', clase: 'oro', sub: `En tus negocios quedan ${S(E.negocio.libre)}`, avisa: `Te pasaste ${S(v)} a ${LUG_EN[lugar]}` })); };
    },
    movsNegocio() {
      const n = E.negocio; hoja.innerHTML = `<form>${cab('Movimientos del negocio')}<p>Libre ahora: <b>${S(n.libre)}</b></p>${n.eventos.length ? `<ul class="fuentes">${n.eventos.slice(0, 60).map(e => `<li><div class="fila sep"><span><b>${esc(e.nombre)}</b><small>${nomDia(e.fecha)}</small></span><b class="num ${e.v > 0 ? 'mas' : ''}">${e.v > 0 ? '+' : '−'}${S(Math.abs(e.v))}</b></div></li>`).join('')}</ul>` : '<p class="suave">Todavía no hay movimientos desde que contaste.</p>'}<p class="suave">Empezaste a contar con ${S(cfg.negocio?.saldo)}.</p></form>`; return () => cerrar();
    },
    // Ponerle más dinero a una inversión que ya existe
    sumar(a) {
      const i = invs.find(x => x.id === a.id); if (!i) return; const v0 = L.valorInversion(i, hoy()), fig = i.tipo === 'mercaderia', deNeg = fig || (i.tipo === 'negocio' && E.negocio.activo);
      hoja.innerHTML = `<form>${cab('Agregar a ' + esc(i.nombre))}<p>Ya tiene ${S(v0.puesto)}. ¿Cuánto le agregas?</p>${monto()}<p class="suma" id="fSuma" aria-live="polite" hidden></p>${campo('fFecha', 'Día en que lo pusiste', hoy(), `type="date" min="${i.fecha}" max="${hoy()}"`)}${fig ? campo('fMasUni', 'Figuras nuevas', '', 'inputmode="numeric" placeholder="0"', 'Déjalo vacío si fue otro costo, como el envío.') : ''}${deNeg ? PAGA() : ORIGEN(ultimoLugar(false))}${i.tipo === 'deposito' ? `<p class="suave">${v0.vence ? v0.faltan > 0 ? `Vence el mismo día, en ${v0.faltan} ${v0.faltan === 1 ? 'día' : 'días'}. ` : 'Este depósito ya venció. Si tu banco lo renovó, cambia primero la fecha en Editar. ' : ''}Lo nuevo gana interés desde el día en que lo pusiste.</p>` : ''}<p class="error" id="fError" role="alert"></p><button class="btn ancho">Agregar dinero</button></form>`;
      const ve = () => { const v = L.leerMonto(val('fMonto')); $('#fError').textContent = ''; $('#fSuma').hidden = !(v > 0); if (v > 0) $('#fSuma').innerHTML = `Quedará con <b class="num">${S(v0.puesto + v)}</b>`; }; $('#fMonto').addEventListener('input', ve); if (deNeg) verPaga(); else origenDe();
      return async () => {
        const v = L.leerMonto(val('fMonto')), f = val('fFecha'), u = fig ? Math.round(L.leerMonto(val('fMasUni')) || 0) : 0; if (!(v > 0)) return error('Escribe cuánto le agregas.');
        if (!/^\d{4}-\d\d-\d\d$/.test(f) || f > hoy()) return error('Elige un día que no sea futuro.'); if (f < i.fecha) return error('Ese día la inversión todavía no empezaba.');
        const k = Date.now().toString(36), og = deNeg ? { retiros: [] } : origenFinal('i:' + i.id + ':' + k, f); if (og.mal) return error(og.mal); const x = { k, ...(og.de ? { de: og.de } : {}), monto: v, fecha: f, creado: new Date().toISOString(), ...(u ? { unidades: u } : {}), ...(!deNeg ? { lugar: marcado('fLug') } : marcado('fPaga') === L.NEG ? { lugar: L.NEG } : {}) }, d = { aportes: [...L.aportes(i), x] };
        if (u) d.unidades = (i.unidades || 1) + u; if ((i.tipo === 'fondo' || i.tipo === 'negocio') && i.valor != null) d.valor = Math.round((i.valor + v) * 100) / 100; const de = 'i:' + i.id + ':' + k;
        await conObra(() => conRetiros(og.retiros, () => bd.update('inversiones/' + i.id, d)), () => L.aportes(invs.find(q => q.id === i.id) || {}).some(q => q.k === k), () => ({ obra: 'aporte', con: { tipo: i.tipo, monto: v, origen: pagan(de) }, de: E.origen.de[de], titulo: `Más para ${i.nombre}`, monto: v, signo: '+', clase: 'oro', sub: `Ahora tiene ${S(v0.puesto + v)}`, avisa: `${i.nombre} ahora tiene ${S(v0.puesto + v)}` }));
      };
    },
    vender(a) {
      const i = invs.find(x => x.id === a.id); if (!i) return; const costo = Math.round(L.puestoEn(i) / Math.max(1, i.unidades || 1) * 100) / 100;
      hoja.innerHTML = `<form>${cab('Vendí una figura')}<p>De ${esc(i.nombre)}. ¿Cuánto ganaste, ya sin contar lo que te costó?</p>${monto()}${elegir('Entró a', E.negocio.activo ? L.NEG : ultimoLugar(true), 'fLug', true)}<p class="suave">También se anota como ingreso de la empresa.${E.negocio.activo ? ` Si entra a Negocios, vuelven también los ${S(costo)} que te costó.` : ''}</p><p class="error" id="fError" role="alert"></p><button class="btn ancho">Anotar venta</button></form>`;
      return async () => { const t = val('fMonto'), v = L.leerMonto(t); if (!(v >= 0)) return error('Escribe tu ganancia. Si no ganaste nada, pon 0.'); const f = hoy();
        const vend = (i.vendidas || 0) + 1, nid = nuevoId(f), lugar = marcado('fLug');
        await conObra(async () => { await bd.update('inversiones/' + i.id, { vendidas: vend, ganancia: Math.round(((i.ganancia || 0) + v) * 100) / 100 }); if (!v && lugar === L.NEG) await bd.set('movimientos/' + nid, { tipo: 'alnegocio', nuevo: true, cuenta: 'empresa', monto: costo, detalle: `Costo de una figura de ${i.nombre}`, categoria: 'Negocios', fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString() }); if (v > 0) await bd.set('movimientos/' + nid, { tipo: 'ingreso', lugar, ...(lugar === L.NEG ? { costo } : {}), cuenta: 'empresa', monto: v, categoria: 'Ventas', detalle: `Figura de ${i.nombre} (ganancia)`, fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString() }); }, () => invs.find(x => x.id === i.id)?.vendidas === vend && (!v || movs.some(x => x.id === nid)), antes => { const q = v > 0 ? premiosDe(antes, f.slice(0, 7), v) : null; return { obra: 'ventaLote', con: { monto: v, trofeo: q?.t.id }, extra: q?.extra, luego: q?.luego, titulo: `Vendiste una de ${i.nombre}`, monto: v, texto: 'Vendida', signo: '+', clase: 'oro', sub: vend >= i.unidades ? 'Vendiste todo el lote' : `Te quedan ${i.unidades - vend} en stock`, avisa: `Venta anotada: +${S(v)}` }; }); };
    },
    volvio(a) {
      const i = invs.find(x => x.id === a.id); if (!i) return; const va = L.valorInversion(i, hoy()), v0 = Math.round((va.puesto + va.gana) * 100) / 100;
      hoja.innerHTML = `<form>${cab('¿Cuánto volvió?')}<p>${esc(i.nombre)}. Pusiste ${S(va.puesto)}. Escribe lo que recibiste, con la ganancia incluida.</p>${monto(numero(v0))}${elegir('Entró a', i.tipo === 'negocio' ? L.NEG : 'banco', 'fLug', true)}<p class="suave">Vuelve a ser dinero que puedes usar.</p><p class="error" id="fError" role="alert"></p><button class="btn ancho">Anotar que volvió</button></form>`;
      return async () => { const v = L.leerMonto(val('fMonto')); if (!(v > 0)) return error('Escribe cuánto recibiste.'); const vueltaLugar = marcado('fLug'); if (await escribir(() => bd.update('inversiones/' + i.id, { fin: hoy(), vuelta: v, vueltaEn: new Date().toISOString(), vueltaLugar }))) { cerrar(); son.moneda(); tostada(`Volvieron ${S(v)} a ${LUG_EN[vueltaLugar]}`); } };
    },
    // Decir cuánto hay de verdad en cada lugar. Se puede repetir cuando no coincida.
    conteo() {
      const l = E.origen.lugares;
      hoja.innerHTML = `<form>${cab('¿Cuánto tienes hoy?')}<p>${l ? 'Pon lo que ves ahora en cada app. Si falta dinero, se descuenta de tu venta más antigua.' : 'Una sola vez. Desde ahora, cada ingreso suma y cada gasto resta.'}</p><div class="dos">${campo('fYape', 'Yape o Plin (S/)', l ? numero(Math.max(0, l.yape)) || '0' : '', din)}${campo('fBanco', 'Banco (S/)', l ? numero(Math.max(0, l.banco)) || '0' : '', din)}</div><p class="suave">No cuentes lo que guardaste para tus metas ni tu dinero de negocios.</p><p class="error" id="fError" role="alert"></p><button class="btn ancho">Guardar</button></form>`;
      return async () => { const c = conteoDe(val('fYape'), val('fBanco')); if (!c) return error('Escribe cuánto tienes en al menos uno.'); if (c === 'mal') return error('Revisa los montos: escribe solo números.'); if (await escribir(() => bd.update('config/jugador', { conteos: { ['c' + Date.now().toString(36)]: c } }))) { cerrar(); son.moneda(); tostada(`Listo: tienes ${S(c.yape + c.banco)} en total`); } };
    },
    fuentes() {
      const o = E.origen, l = [...o.fuentes].filter(f => f.id !== 'antes' || f.queda > .004).sort((a, b) => (b.queda > .004) - (a.queda > .004) || (a.fecha < b.fecha ? -1 : 1)), viv = l.filter(f => f.queda > .004), fin = l.filter(f => f.queda <= .004).reverse();
      hoja.innerHTML = `<form>${cab('De dónde sale tu dinero')}<p>Cada gasto sale de tu venta más antigua que aún tenga dinero.</p>${viv.length ? `<ul class="fuentes">${o.vivas.map(fuente).join('')}</ul>` : '<p class="suave">Ninguna venta tiene dinero ahora.</p>'}${fin.length ? `<div><h3>Ya se gastaron</h3><ul class="fuentes">${fin.slice(0, 60).map(fuente).join('')}</ul></div>` : ''}</form>`; return () => cerrar();
    },
    valor(a) {
      const i = invs.find(x => x.id === a.id); if (!i) return; hoja.innerHTML = `<form>${cab('¿Cuánto vale hoy?')}<p>${esc(i.nombre)}. Pusiste ${S(L.puestoEn(i))}.</p>${monto(numero(i.valor))}<p class="error" id="fError" role="alert"></p><button class="btn ancho">Guardar valor</button></form>`;
      return async () => { const v = L.leerMonto(val('fMonto')); if (!(v >= 0)) return error('Escribe el valor de hoy.'); const an = i.valor ?? L.puestoEn(i); await conObra(() => bd.update('inversiones/' + i.id, { valor: v }), () => invs.find(x => x.id === i.id)?.valor === v, () => v === an ? { avisa: 'Valor actualizado', obra: 'valor', con: { sube: true }, titulo: i.nombre, monto: v, sub: 'Sigue igual' } : { obra: 'valor', con: { sube: v > an }, titulo: i.nombre, monto: v, clase: v > an ? 'oro' : 'gasto', sub: `${v > an ? 'Subió' : 'Bajó'} ${S(Math.abs(v - an))} desde la última vez`, avisa: 'Valor actualizado' }); };
    },
    // Cada cambio se oye al momento y queda guardado
    musica() {
      const g = gustoMusica(); hoja.innerHTML = `<form>${cab('Música')}<p id="fSuena" aria-live="polite"></p>${seg('fMus', [['si', 'Encendida'], ['no', 'Apagada']], g.si ? 'si' : 'no')}<fieldset class="lug"><legend>Volumen</legend>${seg('fVol', [['baja', 'Bajo'], ['media', 'Medio'], ['alta', 'Alto']], g.vol)}</fieldset><fieldset class="lug pistas"><legend>¿Cuál quieres oír?</legend>${[['todas', ['Todas', 'Van cambiando solas']], ...Object.entries(Musica.TEMAS)].map(([k, t]) => `<label><input type="radio" name="fTema" id="fTema-${k}" value="${k}" ${k === g.tema ? 'checked' : ''}><span class="marca" aria-hidden="true"></span><span class="que"><b>${t[0]}</b><small>${t[1]}</small></span></label>`).join('')}</fieldset><p class="suave">En las peleas suena un tema de batalla. Con el celular en silencio, en iPhone no se oye.</p><p class="error" id="fError" role="alert"></p><button class="btn ancho">Listo</button></form>`; pintaMusica();
      hoja.querySelector('form').addEventListener('change', e => { const x = e.target.name; if (x === 'fTema') $('#fMus-si').checked = true; const d = { si: marcado('fMus') === 'si', vol: marcado('fVol'), tema: marcado('fTema') }; cfg = { ...cfg, musica: d }; Musica.ajusta(d); pintaMusica(); escribir(() => bd.update('config/jugador', { musica: d })); });
      return () => cerrar();
    },
    ajustes() {
      const p = L.planDe(cfg, hoy().slice(0, 7)), m = E.meta;
      hoja.innerHTML = `<form>${cab('Ajustes')}${campo('fRobot', 'Nombre de tu robot', m.robot, 'maxlength="20"')}
        <div class="dos">${campo('fMeta', 'Tu meta', m.nombre, 'maxlength="40"')}${campo('fPrecio', 'Precio (S/)', m.precio, din)}</div>
        <div class="dos">${campo('fPer', 'Límite personal al mes', p.personal, din)}${campo('fAho', 'Ahorro al mes', p.ahorro, din)}</div>
        ${campo('fEmp', 'Límite de la empresa al mes', numero(p.empresa), din, 'Vacío si no quieres límite. Si lo pasas, también lastima a Ren.')}
        ${seg('fSon', [['si', 'Con efectos'], ['no', 'Sin efectos']], cfg.sonido === false ? 'no' : 'si')}${seg('fAni', [['si', 'Escenas al anotar'], ['no', 'Sin escenas']], cfg.animaciones === false ? 'no' : 'si')}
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
      hoja.innerHTML = `<form>${cab('Tu próxima meta')}<p>Ren ya es grande y se queda así. Con esta meta, cada mejora se vuelve más poderosa y cambia de color.</p><div class="dos">${campo('fMeta', '¿Qué quieres comprar?', '', 'maxlength="40"')}${campo('fPrecio', 'Cuánto cuesta (S/)', '', din)}</div><p class="error" id="fError" role="alert"></p><button class="btn rojo ancho">Empezar meta</button></form>`;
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
  hoja.addEventListener('click', e => { if (e.target === hoja || e.target.closest('[data-cerrar]')) return cerrar(); const p = e.target.closest('[data-pon]'); if (p) { $('#fMonto').value = p.dataset.pon; son.toque(); } });
  const leerCampos = () => Object.fromEntries($$('#hoja input,#hoja select,#inicio input').filter(i => i.id).map(i => [i.id, i.type === 'radio' ? i.checked : i.value]));
  function restaurar(c) { for (const pasada of [1, 2]) for (const k in c) { const e = document.getElementById(k); if (!e) continue; if (e.type === 'radio') { if (c[k] && !e.checked) { e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); } } else e.value = c[k]; } }

  /* ---------- Combate ---------- */
  const espera = ms => new Promise(r => setTimeout(r, quieto ? Math.min(ms, 300) : ms));
  // Un ataque completo contra cualquier rival: apuntar, pegar y mostrar el daño
  async function asalto(o) {
    const P = $('#pelea'); P.hidden = false; Escena.poner({ ...datosEscena(o.antes), enemigo: o.id, tam: o.tam || 1, vencido: false, pct: o.antes === E ? E.crece : o.antes.crece }); Escena.combate(true);
    P.innerHTML = `<div class="arriba"><h2>${esc(o.nombre)}</h2><div class="medidor"><i id="vida" style="width:${Math.max(o.final ? 7 : 0, o.queda / o.vida * 100)}%"></i></div><p>${o.nota}</p></div><div class="abajo"><p>${quieto ? 'Tu golpe está listo.' : 'Toca cuando la aguja pase por el rojo.'}</p>${quieto ? '' : '<div class="punteria"><i></i></div>'}<button class="btn rojo ancho" type="button" id="pegar" style="min-height:62px;font-size:21px">${o.final ? 'Golpe final' : 'Golpear'}</button></div>`;
    let x = 0, vivo = true; const t0 = performance.now(), ag = P.querySelector('.punteria i'), mueve = t => { if (!vivo) return; const k = ((t - t0) / 950) % 2; x = k < 1 ? k : 2 - k; if (ag) ag.style.left = Math.max(0, Math.min(1, x)) * 100 + '%'; requestAnimationFrame(mueve); }; if (!quieto) requestAnimationFrame(mueve);
    $('#pegar').focus({ preventScroll: true }); await new Promise(r => { $('#pegar').addEventListener('pointerdown', r, { once: true }); $('#pegar').addEventListener('click', r, { once: true }); }); vivo = false;
    const e = Math.abs(x - .5), mult = quieto ? 1.2 : e <= .07 ? 1.5 : e <= .18 ? 1.2 : 1, pal = mult === 1.5 ? 'Golpe perfecto' : mult === 1.2 ? 'Buen golpe' : 'Golpe débil', dan = o.dano(mult), muere = o.muere(dan), cual = elegirAtaque(mult, muere, o.antes); $('#pegar').disabled = true; o.apunta?.(mult);
    const impacto = () => { vibra(mult > 1.2 ? [40, 30, 90] : 45); const s = document.createElement('span'); s.className = 'dano'; s.textContent = '−' + (o.soles ? S(dan) : Math.round(dan)); P.append(s); setTimeout(() => s.remove(), 1200); if (!o.fijo) $('#vida').style.width = Math.max(0, o.queda - dan) / o.vida * 100 + '%'; };
    if (!quieto) { const p = document.createElement('p'); p.className = 'poder'; p.textContent = nomAtaque(cual); P.append(p); setTimeout(() => p.remove(), 2600); }
    // Mientras pega, un toque en la pantalla apura la escena
    const ap = quieto ? 0 : setTimeout(() => { P.classList.add('apura'); P.insertAdjacentHTML('beforeend', '<p class="toca">Toca para apurar</p>'); P.onclick = () => { Escena.saltarObra(); P.classList.remove('apura'); }; }, 700);
    try { await Escena.golpe(cual, muere, impacto, o.rinde && o.rinde(dan)); } finally { clearTimeout(ap); P.onclick = null; P.classList.remove('apura'); P.querySelector('.toca')?.remove(); } await espera(350); return { mult, dan, muere, pal, cual };
  }
  // Atacar un gasto programado. Apartar baja su vida; pagarlo de verdad lo vence.
  async function cazar(m, v, pago, f = hoy(), lugar = 'yape') {
    if (peleando) return; const antes = E, t = tab, y = $('#panel').scrollTop, id = nuevoId(f), d = { tipo: pago ? 'gasto' : 'aparte', cuenta: m.cuenta === 'empresa' ? 'empresa' : 'personal', monto: v, categoria: m.categoria, detalle: m.nombre, fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString(), prog: m.id, periodo: m.periodo, vence: m.vence, golpe: 1, ...(pago ? { gusto: false, lugar } : {}) };
    congela = true; peleando = true; if (!await escribir(() => bd.set('movimientos/' + id, d))) { congela = peleando = false; pintar(); return; } await visto(() => movs.some(x => x.id === id));
    if (!Escena.lista || cfg.animaciones === false) { congela = peleando = false; pintar(); tostada(pago ? `Venciste a ${m.nombre}. Gasto de ${S(v)} anotado.` : `Apartaste ${S(v)} para ${m.nombre}`); return; }
    ir('hangar'); grande(true); Musica.momento('pelea'); Escena.activar(true); const P = $('#pelea'), bicho = L.MONSTRUOS[m.bicho], queda = pago ? 0 : Math.max(0, m.queda - v), listo = queda <= .005;
    try {
      const og = pago && !quieto && pagan(id); if (og) { $('#obra').hidden = false; rotulo({ de: E.origen.de[id], titulo: 'Pagas ' + m.nombre, monto: v, signo: '−', clase: 'gasto' }); await Escena.actuar('pago', { monto: v, origen: og }, false); $('#obra').hidden = true; }
      const { pal } = await asalto({ antes, id: m.bicho, tam: m.tam, nombre: m.nombre, vida: m.monto, queda: m.queda, soles: true, final: pago, nota: `${bicho}. ${cuando(m)}`, dano: () => v, muere: () => pago, rinde: () => listo, apunta: k => { if (k > 1) escribir(() => bd.update('movimientos/' + id, { golpe: k })); } });
      const mal = E.dano > antes.dano + .005;
      P.querySelector('.arriba').innerHTML = ''; P.querySelector('.arriba').style.background = 'none'; P.querySelector('.abajo').innerHTML = `<h2>${pago ? `Venciste a ${esc(m.nombre)}` : listo ? `${bicho} está acorralado` : pal}</h2><p>${pago ? `Pagaste ${S(v)} y quedó anotado como gasto.${m.apartado > v + .005 ? ` Te sobran ${S(m.apartado - v)} de lo que apartaste.` : ''}${mal ? ` Te pasaste de tu límite: guarda ${S(E.dano)} para curar a Ren.` : ''}${m.cada === 'una' ? '' : ` Volverá ${m.cada === 'mes' ? 'el próximo mes' : 'la próxima semana'}.`}` : listo ? `Ya tienes los ${S(m.monto)}. Cuando lo pagues, vuelve para el golpe final.` : `Apartaste ${S(v)}. Le quedan ${S(queda)} de vida.`}</p><p class="num" style="font-size:24px" ${E.xp > antes.xp ? '' : 'hidden'}>+${E.xp - antes.xp} puntos</p><button class="btn ancho" type="button" id="volver">Volver</button>`;
      if (pago) son.pieza(); else son.moneda(); $('#volver').focus({ preventScroll: true }); await new Promise(r => { $('#volver').onclick = r; }); P.hidden = true; await Escena.combate(false);
      if (E.nivel > antes.nivel && !quieto) { $('#obra').hidden = false; rotulo({ titulo: 'Subiste de nivel', texto: `Nivel ${E.nivel}`, sub: E.rango === antes.rango ? `+${E.xp - antes.xp} puntos` : `Ahora eres ${E.rango.toLowerCase()}`, clase: 'oro' }); await Escena.actuar('nivel'); }
    } catch (e) { console.error(e); }
    P.hidden = true; $('#obra').hidden = true; grande(false); congela = peleando = false; ir(t); pintar(); $('#panel').scrollTop = y; globo(pago ? `¡${m.nombre} cayó! Uno menos.` : listo ? '¡Lo tengo acorralado!' : '¡Le dolió! Sigamos apartando.');
  }
  // Práctica: ver un ataque sin anotar nada
  async function practicar(id) {
    if (peleando || !Escena.lista) return; cerrar(); const t = tab; congela = peleando = true; ir('hangar'); grande(true); Musica.momento('pelea'); Escena.activar(true); const o = $('#obra'); o.hidden = false; rotulo({ titulo: 'Práctica', texto: '', sub: nomAtaque(id) });
    try { Escena.poner({ ...datosEscena(), vencido: false }); await Escena.combate(true); await Escena.golpe(id, false); await espera(500); await Escena.combate(false); } catch (e) { console.error(e); }
    o.hidden = true; grande(false); congela = peleando = false; ir(t); pintar();
  }
  async function pelear(v, mid = cfg.metaId, lugar = 'yape') {
    if (peleando) return; const antes = E, f = hoy(), id = nuevoId(f), d = { tipo: 'ahorro', cuenta: 'personal', monto: v, categoria: 'Ahorro', detalle: 'Para ' + (E.metas.find(m => m.id === mid)?.nombre || 'mi meta'), fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString(), metaId: mid, lugar, golpe: 1 };
    congela = true; peleando = true; // El dinero se anota primero: si cierras a mitad de la pelea, no se pierde.
    if (!await escribir(() => bd.set('movimientos/' + id, d))) { congela = peleando = false; pintar(); return; } await visto(() => movs.some(x => x.id === id));
    const mt = E.metas.find(m => m.id === mid), ma = antes.metas.find(m => m.id === mid);
    ir('hangar'); grande(true); Musica.momento('pelea'); Escena.activar(true); const P = $('#pelea'), n = antes.enemigo, entrena = n.vencido, anim = Escena.lista && !quieto && cfg.animaciones !== false;
    if (anim) { $('#obra').hidden = false; rotulo({ de: E.origen.de[id], titulo: 'Ahorraste para ' + mt.nombre, monto: v, signo: '+', clase: 'oro', sub: `Llevas ${S(mt.guardado)} de ${S(mt.precio)}` }); await Escena.actuar('ahorro', { pct: E.crece, monto: v, origen: pagan(id) }, false); $('#obra').hidden = true; }
    const { mult, dan, muere, pal } = await asalto({ antes, id: n.id, nombre: n.nombre, vida: n.vida, queda: entrena ? n.vida : n.queda, nota: entrena ? 'Ya lo venciste este mes. Este golpe es de práctica, pero tu ahorro cuenta igual.' : `${Math.ceil(n.queda)} puntos de vida`, dano: m => v * m, muere: d => !entrena && d >= n.queda - .005, fijo: entrena, apunta: m => { if (m > 1) escribir(() => bd.update('movimientos/' + id, { golpe: m })); } });
    const nuevas = E.piezas.slice(antes.ganadas, E.ganadas), rep = antes.dano > .005;
    P.querySelector('.arriba').innerHTML = ''; P.querySelector('.arriba').style.background = 'none'; P.querySelector('.abajo').innerHTML = `<h2>${muere ? `Venciste a ${n.nombre}` : pal}</h2><p>Guardaste ${S(v)}${mult > 1 ? ` y pegaste ${Math.round(dan)}` : ''}. ${rep ? (E.dano > .005 ? `Te falta guardar ${S(E.dano)} para terminar de curarlo. ` : `Ren quedó curado. `) : ''}Llevas ${S(mt.guardado)} de ${S(mt.precio)} para ${esc(mt.nombre)}.</p><p id="gano" class="num" style="font-size:24px" ${nuevas.length || E.xp > antes.xp ? '' : 'hidden'}>+${E.xp - antes.xp} puntos</p><button class="btn ancho" type="button" id="volver">${nuevas.length ? `Ver crecer a ${esc(E.meta.robot)}` : 'Volver al hangar'}</button>`;
    son.moneda(); $('#volver').focus({ preventScroll: true }); await new Promise(r => { $('#volver').onclick = r; });
    P.hidden = true; grande(false); ir('hangar'); await Escena.combate(false); const danada = antes.piezas.some((p, i) => ['averiada', 'suelta'].includes(p.estado) && p.estado !== E.piezas[i].estado);
    if (danada) { globo('¡Gracias! Ya me siento mejor.'); await Escena.actuar('reparar', { d: { ...datosEscena(), piezas: E.piezas.map((q, i) => i >= antes.ganadas ? { ...q, estado: 'falta' } : q) } }); }
    const vivas = nuevas.filter(p => p.estado === 'lista');
    if (vivas.length) { if (anim) { grande(true); $('#obra').hidden = false; rotulo({ titulo: 'Ren creció', texto: vivas.at(-1).nombre, sub: `${vivas.length > 1 ? 'Nuevos ataques' : 'Nuevo ataque'}: ${vivas.slice(-3).map(p => ataqueDe(p.id).nombre).join(', ')}`, clase: 'oro' }); vibra([40, 60, 40, 60, 120]); await Escena.actuar('evoluciona', { d: datosEscena(), fuerte: E.ganadas > 6 }); $('#obra').hidden = true; grande(false); ir('hangar'); } globo(`¡Crecí! Ya sé usar ${ataqueDe(vivas.at(-1).id).nombre}.`); }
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
        `<h1>Te presento a Ren y Kusi</h1><p>Ren recién empieza como héroe. Kusi es su robot compañero y en las peleas se vuelve su armadura. Con cada sol que guardes, Ren crece, gana mejoras y aprende ataques. Tus gastos programados serán los villanos.</p>${campo('oRobot', '¿Cómo se va a llamar el robot?', g('oRobot', 'Kusi'), 'maxlength="20"')}<button class="btn rojo ancho">Seguir</button>${tipoBD !== 'ejemplo' ? '<button class="liga" type="button" id="oEj">Ver antes un ejemplo</button>' : ''}${tipoBD === 'local' ? '<button class="liga" type="button" data-copia="buscar">Ya tengo una copia</button>' : ''}`,
        `<h1>¿Para qué ahorras?</h1>${campo('oMeta', 'Lo que quieres comprar', g('oMeta'), 'maxlength="40" placeholder="Por ejemplo: una moto"')}<div class="dos">${campo('oPrecio', 'Cuánto cuesta (S/)', g('oPrecio'), din)}${campo('oPrevio', 'Ya tengo juntado (S/)', g('oPrevio'), din)}</div><p class="error" id="fError" role="alert"></p><div class="fila"><button class="btn claro" type="button" id="oAtras">Atrás</button><button class="btn rojo">Seguir</button></div>`,
        `<h1>Tus reglas</h1>${campo('oPer', 'Máximo para gastos personales al mes (S/)', g('oPer'), din, 'Si te pasas, Ren se lastima, se encoge y pierde mejoras.')}${campo('oAho', 'Cuánto quieres guardar al mes (S/)', g('oAho'), din, 'Esa será la vida del enemigo de cada mes.')}<p class="suave" id="oCuenta"></p><p class="error" id="fError" role="alert"></p><div class="fila"><button class="btn claro" type="button" id="oAtras">Atrás</button><button class="btn rojo">Seguir</button></div>`,
        `<h1>¿Cuánto tienes hoy?</h1><p>Así, en cada gasto verás de dónde salió el dinero y cuánto te queda.</p><div class="dos">${campo('oYape', 'Yape o Plin (S/)', g('oYape'), din)}${campo('oBanco', 'Banco (S/)', g('oBanco'), din)}</div><p class="suave">No cuentes lo que ya juntaste para tu meta. Si no lo sabes, déjalo vacío.</p><p class="error" id="fError" role="alert"></p><div class="fila"><button class="btn claro" type="button" id="oAtras">Atrás</button><button class="btn rojo">Entrar al hangar</button></div>`];
      $('#inicio').innerHTML = `<form novalidate>${pasos[ob.paso]}</form>`; const f = $('#inicio form'); document.body.style.setProperty('--alto', innerWidth >= 900 ? '0px' : f.offsetHeight + 'px');
      Escena.poner({ piezas: L.PIEZAS.map(p => ({ id: p.id, estado: 'falta' })), pct: 0, tono: 0, enemigo: null, drones: [] });
      const guarda = () => f.querySelectorAll('input:not([type=radio])').forEach(i => { v[i.id] = i.value; });
      f.addEventListener('input', () => { guarda(); if ($('#oCuenta')) { const a = L.leerMonto(v.oAho || ''), r = L.leerMonto(v.oPrecio || '') - (L.leerMonto(v.oPrevio || '') || 0); $('#oCuenta').textContent = a > 0 && r > 0 ? `Guardando eso, llegas a tu meta en ${Math.ceil(r / a)} ${Math.ceil(r / a) === 1 ? 'mes' : 'meses'}.` : ''; } });
      if ($('#oAtras')) $('#oAtras').onclick = () => { guarda(); ob.paso--; pinta(); }; if ($('#oEj')) $('#oEj').onclick = verEjemplo;
      f.onsubmit = async e => {
        e.preventDefault(); guarda(); son.toque(); const n = k => L.leerMonto(v[k] || '');
        if (ob.paso === 1) { if (!v.oMeta?.trim()) return error('Escribe qué quieres comprar.'); if (!(n('oPrecio') > 0)) return error('Escribe cuánto cuesta.'); if (n('oPrevio') >= n('oPrecio')) return error('Ya tienes todo. Elige una meta más grande.'); }
        if (ob.paso === 2) { if (!(n('oPer') > 0)) return error('Escribe tu máximo de gastos.'); if (!(n('oAho') > 0)) return error('Escribe cuánto quieres guardar.'); }
        if (ob.paso < 3) { ob.paso++; return pinta(); }
        const ct = conteoDe(v.oYape?.trim(), v.oBanco?.trim()); if (ct === 'mal') return error('Revisa los montos: escribe solo números.');
        const h = hoy(), d = { ...(ct ? { conteos: { c0: ct } } : {}), inicio: h, sonido: true, metaId: 'm1', metas: { m1: { nombre: v.oMeta.trim(), precio: n('oPrecio'), previo: n('oPrevio') || 0, robot: v.oRobot?.trim() || 'Kusi', inicio: h } }, planes: { [h.slice(0, 7)]: { personal: n('oPer'), empresa: 0, ahorro: n('oAho') } } };
        const b = f.querySelector('.rojo'); b.disabled = true; const era = ob; ob = null; if (!await escribir(() => bd.set('config/jugador', d))) { ob = era; b.disabled = false; return; }
        cfg = d; terminarInicio(); globo('Aquí empieza todo. Anota tu primer gasto.');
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
  function recordar() { const v = E?.ventas.actual; if (v?.lista.length && E.dano < .005) setTimeout(() => { if (!peleando && !ob && !hoja.open) globo(`Van ${ventasTxt(v.lista.length)} este mes. ¡Ganaste ${S(v.total)}!`); }, 1400); }
  function terminarInicio() { ob = null; $('#inicio').hidden = true; $('#inicio').innerHTML = ''; document.body.classList.remove('creando'); ir('hangar'); pintar(); }
  function verEjemplo() { const real = bd; ob = null; aviso('Estás viendo un ejemplo. Nada se guarda.', 'Salir', () => { usar(real, tipoReal); }); const tipoReal = tipoBD; bd = bdMemoria(null, ejemplo()); tipoBD = 'ejemplo'; turno++; const t = turno; bd.escuchar(d => { if (t === turno) recibir(d); }); }
  let turno = 0;
  function usar(b, tipo) { bd = b; tipoBD = tipo; turno++; const t = turno; cfg = null; if (tipo === 'local' && !App.activa) aviso('Modo prueba: los datos se quedan solo en este equipo.'); else aviso(''); if (ultimoReal && tipo !== 'local') recibir(ultimoReal); else bd.escuchar(d => { if (t === turno) recibir(d); }); }
  let ultimoReal = null;
  function aviso(t, b, fn) { const a = $('#aviso'); a.hidden = !t; a.textContent = t; if (b) { const x = document.createElement('button'); x.type = 'button'; x.textContent = b; x.onclick = fn; a.append(x); } }
  function recibir(d) {
    document.body.classList.remove('cargando'); cfg = d.cfg; movs = d.movs.filter(m => m.fecha && m.mes); invs = d.invs.filter(i => i.fecha); progs = (d.progs || []).filter(p => p.fecha && p.monto > 0);
    if (!cfg) { if (!ob) crear(previo?.ob); previo = null; return; } if (ob) return; if (!$('#inicio').hidden) terminarInicio(); else pintar(); avisoCopia(); Musica.ajusta(gustoMusica(), pintaMusica); pintaMusica();
    if (previo) { const p = previo; previo = null; if (p.tab) ir(p.tab); if (p.hoja) abrir(p.hoja.n, p.hoja.a, p.campos); }
  }

  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sala').hidden) cerrarSala(); });

  /* ---------- Clics ---------- */
  /* ---------- La carita de Claude ---------- */
  let chat = []; const limpio = t => t.replace(/\*\*|__|^#{1,4} /gm, '');
  const piensa = v => { $('#btnClaude').classList.toggle('piensa', v); const b = $('#cVa'); if (b && Charla.llave()) b.textContent = v ? 'Detener' : 'Enviar'; };
  function alegre() { const c = $('#btnClaude').classList; c.add('feliz'); setTimeout(() => c.remove('feliz'), 2600); }
  // Con el menú de compartir del celular, o copiando el texto
  async function llevar(text) { if (App.movil && navigator.share) { try { await navigator.share({ text }); return 'enviado'; } catch (e) { if (e.name === 'AbortError') return 'no'; } } try { await navigator.clipboard.writeText(text); return 'copiado'; } catch { tostada('No se pudo copiar. Inténtalo otra vez.'); return 'no'; } }
  async function hablar(q, cuentas, r) {
    const lista = chat, x = await Charla.preguntar({ texto: q, cuentas, CAT, alEscribir: t => { r.t = t; r.piensa = 0; const u = $('#cLista .ultima p'); if (u && chat === lista && !u.classList.contains('puntos')) { u.textContent = limpio(t); baja(); } else pintaChat(); } });
    r.piensa = 0; if (!Charla.ocupada) piensa(false); if (chat !== lista) return; if (x.error) { if (!r.t) lista.splice(lista.indexOf(r), 1); lista.push({ de: 'aviso', t: x.error }); const T = $('#cTexto'); if (T && !T.value) T.value = q; }
    else { r.t = x.texto; r.f = x.fichas; for (const f of x.fichas) { const v = Charla.revisar(f.pide, CAT, hoy(), E.negocio.activo, ultimoLugar(f.pide?.tipo === 'ingreso')); if (v.mal) { f.estado = 'mal'; f.mal = v.mal; } else f.d = v.d; } if (!r.t) r.t = x.fichas.some(f => f.d) ? 'Te lo dejé listo. Revísalo y confirma.' : 'No pude prepararlo. ¿Me lo cuentas de otra forma?'; alegre(); }
    pintaChat();
  }
  const baja = () => { hoja.scrollTop = hoja.scrollHeight; };
  function fichaHTML(f) {
    if (f.estado === 'mal') return `<div class="fichaC"><p>${esc(f.mal)}</p></div>`; const d = f.d, det = [d.categoria, d.cuenta === 'empresa' ? 'Empresa' : 'Personal', nomDia(d.fecha), (d.tipo === 'gasto' ? 'Sale de ' : 'Entra a ') + LUG_EN[d.lugar], ...(d.gusto ? ['Gusto'] : []), ...(d.costo ? ['Te costó ' + S(d.costo)] : [])];
    return `<div class="fichaC ${f.estado}"><div class="fila sep"><b>${esc(d.detalle || d.categoria)}</b><b class="num ${d.tipo === 'ingreso' ? 'mas' : ''}">${d.tipo === 'gasto' ? '−' : '+'}${S(d.monto)}</b></div><p>${det.map(esc).join(', ')}</p>${f.estado === 'espera' ? `<div class="fila"><button class="btn" type="button" data-ficha="${esc(f.id)}" data-que="si">Confirmar</button><button class="btn claro" type="button" data-ficha="${esc(f.id)}" data-que="no">No anotar</button></div>` : `<div class="fila sep"><strong>${f.estado === 'si' ? 'Anotado' : 'No se anotó'}</strong>${f.estado === 'si' ? `<button class="liga" type="button" data-ficha="${esc(f.id)}" data-que="deshacer">Deshacer</button>` : ''}</div>`}</div>`;
  }
  function pintaChat() {
    const u = $('#cLista'); if (!u) return; u.innerHTML = chat.map((c, i) => `<div class="${c.de}${i === chat.length - 1 ? ' ultima' : ''}"><p class="${c.piensa ? 'puntos' : ''}">${c.piensa ? '<i></i><i></i><i></i><span class="oculto">Claude está pensando</span>' : esc(limpio(c.t))}</p>${(c.f || []).map(fichaHTML).join('')}</div>`).join('');
    const g = $('#cUsd'); if (g) { const v = Charla.gasto(); g.textContent = v > 0 ? `Mes: US$ ${v < .01 ? '0.01' : v.toFixed(2)}` : ''; } const s = $('#cSug'); if (s) s.hidden = chat.some(c => c.de === 'yo'); requestAnimationFrame(baja);
  }
  async function ficha(id, que) {
    const f = chat.flatMap(c => c.f || []).find(x => x.id === id); if (!f || !f.d || f.va) return; f.va = true;
    try {
      if (que === 'no' && f.estado === 'espera') f.estado = 'no';
      else if (que === 'si' && f.estado === 'espera') { const d = { ...f.d, creado: new Date().toISOString() }, nid = nuevoId(d.fecha); if (d.tipo === 'ingreso' && d.categoria === L.INTERNO && E.negocio.activo) d.delNegocio = true; if (await escribir(() => bd.set('movimientos/' + nid, d))) { f.estado = 'si'; f.nid = nid; son.moneda(); alegre(); } }
      else if (que === 'deshacer' && f.estado === 'si') { if (await escribir(() => bd.borrar('movimientos/' + f.nid))) f.estado = 'no'; }
    } finally { f.va = false; } pintaChat();
  }
  const ACC = { llave: () => abrir('llave'), guardar: b => abrir('guardar', { v: b.dataset.v, meta: b.dataset.meta }), vendi: () => abrir('anotar', { tipo: 'ingreso', cuenta: 'empresa' }), sala: () => abrirSala(), metasVenta: () => abrir('metasVenta'), ajustes: () => abrir('ajustes'), datos: () => abrir('datos'), metaLado: b => abrir('metaLado', { nivel: b.dataset.nivel, meta: b.dataset.meta }), async metaHecha(b) { const m = E.metas.find(x => x.id === b.dataset.meta); if (await escribir(() => bd.update('config/jugador', { metas: { [m.id]: { fin: hoy() } } }))) { son.fanfarria(); Escena.gesto('salta'); tostada(`${m.nombre}: meta cumplida. No lo anotes como gasto, salió de tu ahorro.`, 'Deshacer', () => escribir(() => bd.update('config/jugador', { metas: { [m.id]: { fin: '' } } }))); } }, anotar: () => abrir('anotar'), conteo: () => abrir('conteo'), fuentes: () => abrir('fuentes'), invertir: () => abrir('invertir'), negocio: () => abrir('negocio'), meterNegocio: () => abrir('meterNegocio'), sacarNegocio: () => abrir('sacarNegocio'), movsNegocio: () => abrir('movsNegocio'), programar: b => abrir('programar', { id: b.dataset.prog }), apartar: b => abrir('apartar', { id: b.dataset.prog, per: b.dataset.per }), pagar: b => abrir('pagar', { id: b.dataset.prog, per: b.dataset.per }), ataques: () => abrir('ataques'), retirar: () => abrir('retirar'), nuevaMeta: () => abrir('nuevaMeta'), async sinGasto() { const f = hoy(); if (E.anotoHoy) return; const nid = nuevoId(f); await conObra(() => bd.set('movimientos/' + nid, { tipo: 'sin_gasto', cuenta: 'personal', monto: 0, categoria: 'Día sin gastos', detalle: 'Día sin gastos', fecha: f, mes: f.slice(0, 7), creado: new Date().toISOString() }), () => movs.some(x => x.id === nid), () => ({ obra: 'sinGasto', titulo: 'Día sin gastos', texto: 'S/ 0', clase: 'oro', sub: E.racha > 1 ? `Racha: ${E.racha} días` : 'Empieza tu racha', avisa: 'Un día sin gastos. Tu racha sigue.' })); } };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.copia) ({ guardar: guardarCopia, buscar: buscarCopia, juntar: () => ponerCopia(hojaAct.a.copia), cambiar: () => ponerCopia(hojaAct.a.copia, true) })[d.copia](); else if (d.sala) clicSala(d.sala); else if (d.tab) { son.toque(); ir(d.tab); } else if (d.ac) ACC[d.ac](b); else if (d.prueba) practicar(d.prueba); else if (d.pieza) decir(d.pieza); else if (d.mov) abrir('anotar', { id: d.mov }); else if (d.inv) abrir('invertir', { id: d.inv }); else if (d.vender) abrir('vender', { id: d.vender }); else if (d.sumar) abrir('sumar', { id: d.sumar }); else if (d.valor) abrir('valor', { id: d.valor });
    else if (d.mes) { verMes = L.mesMas(verMes, Number(d.mes)); pCuentas(); $(`[data-mes="${d.mes}"]`)?.focus(); }
  });
  document.addEventListener('change', e => { if (e.target.name === 'verCuenta') { cuenta = e.target.value; pCuentas(); $(`input[name=verCuenta][value=${cuenta}]`).focus(); } });
  $('#btnAnotar').onclick = () => abrir('anotar'); $('#btnAjustes').onclick = () => abrir('ajustes'); $('#btnMusica').onclick = () => abrir('musica'); $('#btnClaude').onclick = () => { son.toque(); abrir('charla'); }; $('#btnNivel').onclick = () => ir('misiones');
  function decir(id, pz) {
    if (id === 'trofeo') { if (!$('#sala').hidden) pintarSala(pz); return; } if (!E || peleando || ob) return; if (id === 'dron') return verDron(pz); son.toque(); if (id === 'vitrina') return E.ventas.lista.length ? abrirSala() : globo('Cada venta deja un trofeo en esta vitrina.'); if (id === 'boveda') return globo(`Tu bóveda guarda ${S(E.metas.reduce((t, m) => t + m.guardado, 0))}.`); const p = E.piezas.find(x => x.id === (pz || id));
    if (p && !pz) return globo(p.estado === 'falta' ? `${p.nombre}: la gano al llegar a ${S(p.monto)}. Faltan ${S(p.id === 'sol' ? E.falta : p.monto - E.fuerza)}.` : p.estado === 'lista' ? `${p.nombre}: con esto hago ${ataqueDe(p.id).nombre}.` : `${p.nombre}: guarda ${S(E.dano)} para curarme del todo.`);
    globo(E.dano > .005 ? 'Me duele. ¿Guardamos un poquito?' : E.libreHoy < 0 ? 'Mejor no gastemos más hoy.' : { cabeza: '¡Eso me da fuerza!', panza: '¡Ja, ja! ¡Puro músculo!', brazo: '¡Hola, equipo!', pierna: '¡Mira cómo salto!' }[id] || 'Arrástrame para girarme.');
  }

  /* ---------- Arranque ---------- */
  let previo = null;
  async function arrancar(p) {
    previo = p && (p.tab || p.ob) ? p : null; window.claude?.hot?.snapshot?.(() => ({ tab, hoja: hojaAct, campos: hojaAct ? leerCampos() : null, ob }));
    ir('hangar'); arrastrable(); $('#obra').onclick = () => Escena.saltarObra(); Escena.iniciar($('#cv'), decir, n => son[n]?.()).then(() => { if (cfg && !ob && !peleando) { pintar(); recordar(); } calentar(); Escena.cine(v => $('#escena').classList.toggle('cine', v)); setTimeout(() => Escena.calienta().catch(() => {}), 1200); }).catch(() => { $('#sin3d').hidden = false; });
    const otroDia = () => { if (hoy() !== dia) { if (verMes === dia.slice(0, 7)) verMes = hoy().slice(0, 7); dia = hoy(); pintar(); } };
    setInterval(otroDia, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) otroDia(); }); // al volver a la app otro día, se reinicia al instante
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
