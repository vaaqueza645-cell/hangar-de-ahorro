// Reglas del juego. Todo se calcula desde los movimientos: no se guardan puntos aparte.
const Logica = (() => {
  // Cada mejora llega al juntar pct % de la meta o, si la meta es muy grande, al juntar su tope en soles. La última solo con la meta completa.
  const PIEZAS = [
    { id: 'corazon', nombre: 'Núcleo de energía', pct: 2, tope: 200 },
    { id: 'botas', nombre: 'Botas cohete', pct: 7, tope: 600 },
    { id: 'guantes', nombre: 'Guantes de poder', pct: 14, tope: 1200 },
    { id: 'casco', nombre: 'Lentes de vuelo', pct: 25, tope: 2500 },
    { id: 'hombros', nombre: 'Hombreras', pct: 38, tope: 5000 },
    { id: 'armadura', nombre: 'Armadura', pct: 54, tope: 9000 },
    { id: 'alas', nombre: 'Alas de luz', pct: 75, tope: 15000 },
    { id: 'sol', nombre: 'Sol interior', pct: 100 },
  ];
  const ENEMIGOS = [
    { id: 'hormigol', nombre: 'Hormigol', que: 'Se alimenta de gastos chiquitos que nadie anota.' },
    { id: 'gotera', nombre: 'Gotera', que: 'Vive de suscripciones y pagos que ya no usas.' },
    { id: 'antojo', nombre: 'Antojo', que: 'Crece con cada compra por impulso.' },
    { id: 'cuoton', nombre: 'Cuotón', que: 'Se hace fuerte con cuotas e intereses.' },
  ];
  // Un ataque inicial y uno nuevo por cada mejora, del más simple al más fuerte.
  const ATAQUES = [
    { id: 'punos', nombre: 'Ráfaga de puños', que: 'Corre y termina con un gancho.' },
    { id: 'estrellas', nombre: 'Lluvia de estrellas', que: 'Estrellas que persiguen al enemigo.' },
    { id: 'cometa', nombre: 'Cometa Kusi', que: 'Salta, gira y cae como un cometa.' },
    { id: 'cohete', nombre: 'Puño cohete', que: 'Lanza el guante de Kusi hecho luz.' },
    { id: 'rayo', nombre: 'Rayo de sol', que: 'Junta el sol en sus manos y dispara.' },
    { id: 'terremoto', nombre: 'Rompesuelos', que: 'Parte el piso con los dos puños.' },
    { id: 'espada', nombre: 'Espada solar', que: 'Tres tajos y una explosión en cruz.' },
    { id: 'condor', nombre: 'Fénix solar', que: 'Llama a un fénix que ataca en picada.' },
    { id: 'gransol', nombre: 'Gran Sol', que: 'Levanta un sol entero y lo lanza.' },
  ];
  // Cada tipo de gasto programado tiene su monstruo.
  const MONSTRUOS = { casaurio: 'Casaurio', telepulpo: 'Telepulpo', cadenon: 'Cadenón', vampilux: 'Vampilux', llanton: 'Llantón', librodrilo: 'Librodrilo', pildoron: 'Pildorón', facturasma: 'Facturasma', ollagro: 'Ollagro', cajotauro: 'Cajotauro' };
  const BICHO = { Casa: 'casaurio', Alquiler: 'casaurio', Suscripciones: 'telepulpo', Diversión: 'telepulpo', Deudas: 'cadenon', 'Bancos y comisiones': 'cadenon', Servicios: 'vampilux', Transporte: 'llanton', Estudios: 'librodrilo', Salud: 'pildoron', Comida: 'ollagro', Alimentación: 'ollagro', Mercadería: 'cajotauro', Equipos: 'cajotauro', Ropa: 'cajotauro' };
  const bichoDe = cat => BICHO[cat] || 'facturasma';
  // Cada venta deja un trofeo según la ganancia; cada mes hay cuatro copas según el total.
  const TROFEOS = [{ id: 'estrella', nombre: 'Estrella', desde: 0 }, { id: 'medalla', nombre: 'Medalla', desde: 50 }, { id: 'corona', nombre: 'Corona', desde: 100 }, { id: 'robot', nombre: 'Robot de oro', desde: 200 }];
  const COPAS = [{ id: 'bronce', nombre: 'Copa de bronce', xp: 60 }, { id: 'plata', nombre: 'Copa de plata', xp: 80 }, { id: 'oro', nombre: 'Copa de oro', xp: 100 }, { id: 'diamante', nombre: 'Copa de diamante', xp: 150 }];
  const trofeoDe = v => [...TROFEOS].reverse().find(t => v >= t.desde) || TROFEOS[0];
  // Las metas de venta valen desde el mes en que las pones; antes de eso no hay copas.
  function metasVenta(cfg, mes) { let r = null; const p = cfg.ventas || {}; for (const k of Object.keys(p).sort()) if (k <= mes) r = p[k]; r = r && (Array.isArray(r) ? r : COPAS.map(c => num(r[c.id]))); return r?.length === 4 && r.every(v => v > 0) ? r : null; }
  function resumenVentas(cfg, movs, mes) {
    const lista = movs.filter(m => m.tipo === 'ingreso' && m.categoria === 'Ventas' && num(m.monto) > 0).sort((a, b) => a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : String(a.creado) < String(b.creado) ? -1 : 1).map(m => ({ ...m, mes: m.fecha.slice(0, 7), trofeo: trofeoDe(num(m.monto)).id })), porMes = {};
    const nuevo = k => { const metas = metasVenta(cfg, k); return { mes: k, lista: [], total: 0, metas, nivel: 0 }; };
    for (const v of lista) { const x = porMes[v.mes] ||= nuevo(v.mes); x.lista.push(v); x.total = Math.round((x.total + v.monto) * 100) / 100; }
    porMes[mes] ||= nuevo(mes); for (const x of Object.values(porMes)) { x.nivel = x.metas ? x.metas.filter(m => x.total >= m - .005).length : 0; x.sig = x.metas && x.nivel < 4 ? { ...COPAS[x.nivel], monto: x.metas[x.nivel], falta: Math.round((x.metas[x.nivel] - x.total) * 100) / 100 } : null; }
    return { lista, porMes, actual: porMes[mes], total: lista.reduce((t, v) => t + v.monto, 0) };
  }
  const RANGOS = [[1, 'Aprendiz'], [3, 'Mecánico'], [6, 'Piloto'], [10, 'Capitán'], [15, 'Comandante'], [20, 'Leyenda']];

  // Fechas locales como "AAAA-MM-DD"
  const aFecha = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deFecha = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
  const sumar = (s, n) => { const d = deFecha(s); d.setDate(d.getDate() + n); return aFecha(d); };
  const dias = (a, b) => Math.round((deFecha(b) - deFecha(a)) / 864e5);
  const diasMes = mes => { const [a, m] = mes.split('-').map(Number); return new Date(a, m, 0).getDate(); };
  const mesMas = (mes, n) => { const [a, m] = mes.split('-').map(Number); return aFecha(new Date(a, m - 1 + n, 1, 12)).slice(0, 7); };
  const lunes = s => sumar(s, -((deFecha(s).getDay() + 6) % 7));
  const num = x => (typeof x === 'number' && isFinite(x) ? x : 0);

  function planDe(cfg, mes) {
    const p = cfg.planes || {}, k = Object.keys(p).sort();
    let r = k[0]; for (const x of k) if (x <= mes) r = x;
    return p[r] || { personal: 0, empresa: 0, ahorro: 0 };
  }
  // El primer mes puede empezar a la mitad: los límites se ajustan a los días que quedan.
  function fraccion(cfg, mes) {
    if (!cfg.inicio || cfg.inicio.slice(0, 7) !== mes) return 1;
    const n = diasMes(mes); return (n - Number(cfg.inicio.slice(8)) + 1) / n;
  }
  const limite = (cfg, mes, cuenta) => num(planDe(cfg, mes)[cuenta]) * fraccion(cfg, mes);

  // Lo que se agregó después de abrir la inversión: [{ k, monto, fecha, creado, lugar, unidades }]
  const aportes = i => Array.isArray(i.aportes) ? i.aportes.filter(a => a && num(a.monto) > 0 && a.fecha) : [];
  const puestoEn = i => Math.round((num(i.monto) + aportes(i).reduce((s, a) => s + num(a.monto), 0)) * 100) / 100;
  function valorInversion(i, hoy) {
    const puesto = puestoEn(i);
    if (i.tipo === 'mercaderia') {
      const u = Math.max(1, num(i.unidades)), v = Math.min(u, num(i.vendidas));
      return { puesto, recuperado: puesto * v / u, gana: num(i.ganancia), activa: v < u && !i.fin, quedan: u - v };
    }
    if (i.tipo === 'deposito') {
      const vence = i.plazo ? sumar(i.fecha, i.plazo) : null, tope = vence && vence < hoy ? vence : hoy;
      // Cada parte gana interés desde el día en que entró; la fecha de vencimiento no cambia
      const interes = (monto, desde) => num(monto) * (Math.pow(1 + num(i.tasa) / 100, Math.max(0, dias(desde, tope)) / 365) - 1);
      const d = Math.max(0, dias(i.fecha, tope)), gana = aportes(i).reduce((s, a) => s + interes(a.monto, a.fecha < i.fecha ? i.fecha : a.fecha), interes(i.monto, i.fecha));
      return { puesto, gana, activa: !i.fin, vence, faltan: vence ? dias(hoy, vence) : null, pct: i.plazo ? d / i.plazo : 0 };
    }
    return { puesto, gana: num(i.valor ?? puesto) - puesto, activa: !i.fin };
  }

  // Gastos programados: cada pago pendiente es un monstruo. La clave del periodo no cambia si mueves el día.
  function venceEn(p, n) {
    if (p.cada === 'semana') return sumar(p.fecha, 7 * n); if (p.cada !== 'mes' || !n) return p.fecha;
    const k = mesMas(p.fecha.slice(0, 7), n); return `${k}-${String(Math.min(Number(p.fecha.slice(8)), diasMes(k))).padStart(2, '0')}`;
  }
  const periodo = (p, f) => p.cada === 'mes' ? f.slice(0, 7) : p.cada === 'semana' ? lunes(f) : 'una';
  function programar(progs, movs, hoy) {
    const mes = hoy.slice(0, 7), finMes = `${mes}-${diasMes(mes)}`, pagado = {}, aparte = {}, lista = [], reserva = { personal: 0, empresa: 0 };
    for (const m of movs) if (m.prog) { const k = m.prog + '|' + m.periodo; if (m.tipo === 'gasto') pagado[k] = m; else if (m.tipo === 'aparte') aparte[k] = (aparte[k] || 0) + num(m.monto); }
    for (const p of progs) {
      if (!p.fecha || !(num(p.monto) > 0)) continue; let futuro = false;
      for (let n = 0; n < 600; n++) {
        const f = venceEn(p, n); if (futuro && f > finMes) break; const per = periodo(p, f), k = p.id + '|' + per;
        if (!pagado[k]) {
          if (f <= finMes) reserva[p.cuenta === 'empresa' ? 'empresa' : 'personal'] += p.monto;
          if (f <= hoy || !futuro) { const ap = aparte[k] || 0, faltan = dias(hoy, f), queda = Math.max(0, Math.round((p.monto - ap) * 100) / 100); lista.push({ ...p, periodo: per, vence: f, faltan, apartado: ap, queda, estado: faltan < 0 ? 'furioso' : queda <= .005 ? 'listo' : faltan <= 3 ? 'cerca' : 'lejos', bicho: bichoDe(p.categoria), tam: Math.max(.76, Math.min(1.16, .64 + .14 * Math.log10(p.monto))) }); }
          if (f > hoy) futuro = true;
        }
        if (p.cada === 'una') break;
      }
    }
    return { lista: lista.sort((a, b) => a.vence < b.vence ? -1 : a.vence > b.vence ? 1 : b.monto - a.monto), reserva };
  }

  // De dónde sale el dinero. Cada ingreso es una fuente que se va gastando: primero tus ventas, de la más antigua a la más
  // nueva; cuando se acaban, tus otros ingresos, y al final lo que ya tenías.
  const NEG = 'negocio', INTERNO = 'Retiro de la empresa', LUGARES = { yape: 'Yape o Plin', banco: 'Banco' }, cent = v => Math.round(num(v) * 100) / 100;
  const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  // "Venta de 2 Zoids" se muestra como "2 Zoids"; sin detalle, se nombra por su día
  const apodo = m => { const t = String(m.detalle || '').replace(/^ventas? de(l)? /i, '').replace(/ \(ganancia\)$/, '').trim(); return t ? t[0].toUpperCase() + t.slice(1) : `${m.categoria === 'Ventas' ? 'Venta' : m.categoria} del ${Number(m.fecha.slice(8))} ${MES3[m.fecha.slice(5, 7) - 1]}`; };
  const turno = f => f.venta ? 0 : f.id === 'antes' ? 2 : 1, porUsar = (a, b) => turno(a) - turno(b) || (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.n - b.n);
  // Con 'solo', únicamente de tus utilidades: así salen los gastos desde que hay dos cuentas
  const sacaDe = (fuentes, v, solo) => {
    const r = []; v = cent(v); const vivas = fuentes.filter(f => f.queda > .004 && (!solo || f.venta)).sort(porUsar);
    for (const f of vivas) { if (v < .005) break; const q = Math.min(f.queda, v); v = cent(v - q); f.queda = cent(f.queda - q); r.push({ id: f.id, nombre: f.nombre, tipo: f.tipo, venta: !!f.venta, monto: q, queda: f.queda }); }
    return { partes: r, falta: v };
  };
  // Cuando eliges tú: sale de lo que marcaste. Si después cambiaste algo y ya no alcanza, el resto se completa solo.
  // 'fuera' es dinero que nunca se anotó: no se descuenta de ninguna venta ni de Yape o el banco.
  const AFUERA = 'Dinero que no anotaste';
  const sacaElegido = (fuentes, v, pide) => {
    const r = []; let fuera = 0; v = cent(v);
    for (const p of pide) {
      let q = Math.min(cent(p.monto), v); if (!(q > .004)) continue;
      if (p.id === 'fuera') { fuera = cent(fuera + q); r.push({ id: 'fuera', nombre: AFUERA, tipo: 'fuera', monto: q, queda: 0 }); }
      else { let va = 0; for (const f of [p.id, p.id + '+'].map(id => fuentes.find(f => f.id === id))) { const x = f ? cent(Math.min(q - va, f.queda)) : 0; if (!(x > .004)) continue; f.queda = cent(f.queda - x); va = cent(va + x); r.push({ id: f.id, nombre: f.nombre, tipo: f.tipo, venta: !!f.venta, monto: x, queda: f.queda }); } q = va; }
      v = cent(v - q);
    }
    const x = sacaDe(fuentes, v); for (const p of x.partes) { const y = r.find(q => q.id === p.id); if (y) { y.monto = cent(y.monto + p.monto); y.queda = p.queda; } else r.push(p); }
    return { partes: r, falta: x.falta, fuera, elegido: true };
  };
  // El mismo reparto, pero solo para mostrarlo antes de anotar
  const deDonde = (o, v, solo) => sacaDe(o.fuentes.map(f => ({ ...f })), v, solo);
  /* Dos cuentas: cada venta devuelve su costo a Negocios y deja su utilidad en Utilidades. Empezaron en cero el día de 'cuentas.desde';
     las ventas anteriores siguen en el historial, pero ya no suman dinero aquí. */
  const esNueva = (cfg, m) => !!cfg.cuentas?.desde && String(m.creado || m.fecha) > cfg.cuentas.desde;
  function origenes(cfg, movs, invs) {
    const cont = Object.values(cfg.conteos || {}).filter(c => c?.desde).sort((a, b) => a.desde < b.desde ? -1 : 1), ev = [], ini = cfg.cuentas?.desde || '';
    // Lo anotado después de contar, pero de un día anterior, ya estaba dentro de ese conteo.
    const cuando = (creado, fecha) => { const t = String(creado || fecha), c = cont.find(c => t > c.desde && fecha < c.dia && (!ini || t <= ini || c.desde > ini)); return c ? [c.desde, 0] : [t, 2]; };
    const pon = (creado, fecha, x) => { const [t, k] = cuando(creado, fecha); ev.push({ t, k, fecha, ...x }); };
    for (const m of movs) {
      const v = cent(m.monto), lugar = LUGARES[m.lugar] ? m.lugar : 'yape'; if (!(v > 0) || (m.lugar === NEG && !esNueva(cfg, m))) continue; // lo de negocios lleva su propia cuenta
      if (m.tipo === 'ingreso' && (m.categoria !== INTERNO || m.delNegocio)) pon(m.creado, m.fecha, { entra: true, id: m.id, nombre: m.delNegocio ? 'De tu negocio' : apodo(m), tipo: m.categoria === 'Ventas' ? 'venta' : 'ingreso', venta: m.categoria === 'Ventas' || !!m.delNegocio, v, lugar });
      else if (m.tipo === 'retiro') pon(m.creado, m.fecha, { entra: true, id: m.id, nombre: m.detalle?.startsWith('De ') ? 'Ahorro ' + m.detalle.replace(/^D/, 'd') : 'Tu ahorro', tipo: 'retiro', vuelve: 'ahorro', v, lugar, para: m.inv });
      else if (m.tipo === 'gasto' || m.tipo === 'ahorro') pon(m.creado, m.fecha, { id: m.id, v, lugar, clase: m.tipo === 'ahorro' ? 'ahorro' : m.cuenta === 'personal' ? 'personal' : 'empresa' });
      else if (m.tipo === 'alnegocio' && !m.nuevo) pon(m.creado, m.fecha, { id: m.id, v, lugar, pide: m.de, clase: 'negocio' });
    }
    // Solo inversiones anotadas con su lugar. Las figuras pagadas con el dinero de reponer no llevan lugar: eso va aparte.
    for (const i of invs) {
      if (i.lugar && i.lugar !== NEG && cent(i.monto) > 0) pon(i.creado, i.fecha, { id: 'i:' + i.id, v: cent(i.monto), lugar: i.lugar, pide: i.de, clase: 'inversion', inv: i.id });
      for (const a of aportes(i)) if (a.lugar && a.lugar !== NEG) pon(a.creado, a.fecha, { id: 'i:' + i.id + ':' + a.k, v: cent(a.monto), lugar: a.lugar, pide: a.de, clase: 'inversion', inv: i.id });
      if (i.fin && i.vueltaEn && i.vueltaLugar !== NEG && cent(i.vuelta) > 0) pon(i.vueltaEn, i.fin, { entra: true, id: 'v:' + i.id, nombre: i.nombre, tipo: 'inversion', vuelve: 'inversion', inv: i.id, v: cent(i.vuelta), lugar: i.vueltaLugar || 'yape' });
    }
    for (const c of cont) ev.push({ t: c.desde, k: 1, conteo: c });
    if (ini) ev.push({ t: ini, k: 3, inicio: true });
    ev.sort((a, b) => a.t < b.t ? -1 : a.t > b.t ? 1 : a.k - b.k || (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : (b.entra ? 1 : 0) - (a.entra ? 1 : 0)));
    const fuentes = [], de = {}; let lugares = null, deudas = [], n = 0, dos = false;
    const debe = () => cent(deudas.reduce((t, d) => t + d.r.falta, 0)), aparte = (v, dia) => { let a = fuentes.find(f => f.id === 'antes'); if (!a) fuentes.push(a = { id: 'antes', nombre: 'Lo que ya tenías', tipo: 'antes', fecha: dia, lugar: 'yape', monto: 0, queda: 0, n: n++ }); a.queda = cent(a.queda + v); a.monto = cent(a.monto + v); };
    // Dinero de tus ventas: cuánto entró, en qué se fue y cuánto queda. 'puso' recuerda cuánto de tus ventas está en cada ahorro o inversión, para devolverlo.
    const V = { entro: 0, salio: { empresa: 0, personal: 0, ahorro: 0, inversion: 0, negocio: 0, sinAnotar: 0 } }, puso = {}, llave = e => (e.vuelve || e.clase) === 'inversion' ? 'i:' + e.inv : 'ahorro';
    const sale = (partes, e) => { const q = cent(partes.reduce((t, p) => t + (p.venta ? p.monto : 0), 0)); if (!q) return; V.salio[e.clase] = cent(V.salio[e.clase] + q); if (e.clase === 'ahorro' || e.clase === 'inversion') puso[llave(e)] = cent((puso[llave(e)] || 0) + q); };
    const quedaV = () => cent(fuentes.reduce((t, f) => t + (f.venta ? f.queda : 0), 0));
    for (const e of ev) {
      if (e.inicio) {
        // Nuevo inicio: tus utilidades parten de cero. Lo que quedaba de ventas anteriores pasa a 'Lo que ya tenías'.
        const q = quedaV(), d = debe(); for (const f of fuentes) if (f.venta) { f.queda = 0; f.venta = false; } if (q > .004) aparte(q, e.t.slice(0, 10));
        for (const k in V.salio) V.salio[k] = 0; for (const k in puso) delete puso[k]; V.entro = 0; deudas = []; dos = true;
        if (d > .004 && lugares) lugares = { yape: cent(fuentes.reduce((t, f) => t + f.queda, 0)), banco: 0 };
      } else if (e.conteo) {
        lugares = { yape: cent(e.conteo.yape), banco: cent(e.conteo.banco) }; if (!dos) deudas = []; // con dos cuentas, lo que está en rojo lo cubre tu próxima utilidad
        const hay = cent(lugares.yape + lugares.banco), dif = cent(hay + debe() - fuentes.reduce((t, f) => t + f.queda, 0));
        if (dif < 0) sale(sacaDe(fuentes, -dif).partes, { clase: 'sinAnotar' }); // Se fue sin anotarse
        else if (dif > 0) aparte(dif, e.conteo.dia);
      } else if (e.entra) {
        // Lo que vuelve de un ahorro o inversión regresa a tus ventas hasta lo que salió de ellas; el resto es otro dinero
        const back = e.vuelve ? cent(Math.min(e.v, puso[llave(e)] || 0)) : 0, trozos = back > .004 ? [{ id: e.id, v: back, venta: true }, { id: e.id + '+', v: cent(e.v - back), nombre: e.vuelve === 'inversion' ? 'Ganancia de ' + e.nombre : e.nombre + ', otro dinero' }].filter(x => x.v > .004) : [{ id: e.id, v: e.v, venta: !!e.venta }];
        if (back > .004) { puso[llave(e)] = cent(puso[llave(e)] - back); V.salio[e.vuelve] = cent(V.salio[e.vuelve] - back); } else if (e.venta) V.entro = cent(V.entro + e.v);
        if (lugares) lugares[e.lugar] = cent(lugares[e.lugar] + e.v);
        for (const z of trozos) {
          const f = { id: z.id, nombre: z.nombre || e.nombre, tipo: e.tipo, venta: !!z.venta, fecha: e.fecha, lugar: e.lugar, monto: z.v, queda: z.v, n: n++ }; fuentes.push(f);
          // Lo que se gastó sin respaldo se cubre con lo primero que entra
          // (menos lo que sacaste de tu ahorro justo para una inversión)
          while (!e.para && deudas.length && f.queda > .004) { const d = deudas.find(d => !d.solo || f.venta); if (!d) break; const q = cent(Math.min(f.queda, d.r.falta)), p = { id: f.id, nombre: f.nombre, tipo: f.tipo, venta: f.venta, monto: q, despues: true }; f.queda = p.queda = cent(f.queda - q); d.r.falta = cent(d.r.falta - q); d.r.partes.push(p); sale([p], d.e); if (d.r.falta < .005) deudas.splice(deudas.indexOf(d), 1); }
        }
      } else { const r = de[e.id] = Array.isArray(e.pide) && e.pide.length ? sacaElegido(fuentes, e.v, e.pide) : sacaDe(fuentes, e.v, dos && e.clase !== 'ahorro' && e.clase !== 'inversion' && e.clase !== 'negocio'), va = cent(e.v - (r.fuera || 0)); r.lugar = e.lugar; sale(r.partes, e); if (r.falta > .004) deudas.push({ r, e, solo: dos && (e.clase === 'empresa' || e.clase === 'personal') }); r.enVentas = cent(quedaV() - (dos ? debe() : 0)); if (dos) r.dos = true; if (lugares && va > .004) { lugares[e.lugar] = cent(lugares[e.lugar] - va); r.enLugar = lugares[e.lugar]; } }
    }
    const vivas = fuentes.filter(f => f.queda > .004).sort(porUsar);
    // En rojo: lo que gastaste de más también aparece en su fila, y el total queda en negativo
    const rojo = dos ? debe() : 0; if (rojo) for (const d of deudas) V.salio[d.e.clase] = cent(V.salio[d.e.clase] + d.r.falta);
    return { fuentes, vivas, de, lugares, dos, total: cent(vivas.reduce((t, f) => t + f.queda, 0)), sinRespaldo: debe(), ventas: { ...V, queda: cent(quedaV() - rojo), usado: cent(V.entro - quedaV() + rojo) } };
  }

  /* Dinero solo para negocios: un fondo con su propio saldo. Entra todo lo de cada venta (costo y ganancia) y de ahí salen
     mercadería, envíos, publicidad y otros negocios. Parte de lo que contaste y sigue lo que anotaste después con lugar 'negocio'.
     Desde que hay dos cuentas solo entra el costo de cada venta; la utilidad y los gastos van por Utilidades. */
  function negocio(cfg, movs, invs) {
    const N = cfg.negocio, activo = !!N?.desde, ev = [], de = {}, mios = invs.filter(i => i.tipo === 'mercaderia' || i.tipo === NEG);
    const pon = (creado, fecha, id, v, nombre, clase) => { v = cent(v); if (activo && v && String(creado || fecha) > N.desde) ev.push({ t: String(creado || fecha), fecha, id, v, nombre, clase }); };
    for (const m of movs) {
      if (m.tipo === 'alnegocio') pon(m.creado, m.fecha, m.id, num(m.monto), m.detalle || 'Dinero que metiste', 'entra');
      else if (m.tipo === 'ingreso' && m.delNegocio) pon(m.creado, m.fecha, m.id, -num(m.monto), 'Pasaste a Utilidades', 'mio');
      else if (esNueva(cfg, m)) { if (m.tipo === 'ingreso' && m.categoria === 'Ventas') pon(m.creado, m.fecha, m.id, num(m.costo), 'Costo de ' + apodo(m), 'venta'); }
      else if (m.lugar !== NEG) continue;
      else if (m.tipo === 'ingreso') pon(m.creado, m.fecha, m.id, num(m.monto) + num(m.costo), m.categoria === 'Ventas' ? 'Venta: ' + apodo(m) : apodo(m), 'venta');
      else if (m.tipo === 'gasto') pon(m.creado, m.fecha, m.id, -num(m.monto), m.detalle || m.categoria, 'gasto');
    }
    for (const i of invs) {
      if (i.lugar === NEG) pon(i.creado, i.fecha, 'i:' + i.id, -num(i.monto), i.nombre, i.tipo);
      for (const a of aportes(i)) if (a.lugar === NEG) pon(a.creado, a.fecha, 'i:' + i.id + ':' + a.k, -num(a.monto), 'Más para ' + i.nombre, i.tipo);
      if (i.fin && i.vueltaEn && i.vueltaLugar === NEG) pon(i.vueltaEn, i.fin, 'v:' + i.id, num(i.vuelta), 'Volvió de ' + i.nombre, 'entra');
    }
    ev.sort((a, b) => a.t < b.t ? -1 : a.t > b.t ? 1 : b.v - a.v); let libre = activo ? cent(N.saldo) : 0;
    for (const e of ev) { libre = cent(libre + e.v); if (e.v < 0 && e.clase !== 'mio') de[e.id] = { partes: [{ id: NEG, nombre: 'Dinero de negocios', tipo: NEG, monto: -e.v, queda: libre }], falta: 0, lugar: NEG }; }
    const vivas = mios.map(i => [i, valorInversion(i, '9999-12-31')]).filter(([, v]) => v.activa), stock = cent(vivas.filter(([i]) => i.tipo !== NEG).reduce((t, [, v]) => t + v.puesto - v.recuperado, 0)), otros = cent(vivas.filter(([i]) => i.tipo === NEG).reduce((t, [, v]) => t + v.puesto + v.gana, 0));
    return { activo, libre, stock, otros, total: cent(libre + stock + otros), eventos: ev.reverse(), de };
  }

  function calcular(cfg, movs, invs, hoy, progs = []) {
    const mes = hoy.slice(0, 7), ini = cfg.inicio || hoy;
    const meta = (cfg.metas || {})[cfg.metaId] || { precio: 1, previo: 0 };
    const orden = [...movs].sort((a, b) => a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : String(a.creado) < String(b.creado) ? -1 : 1);
    const meses = {}, porDia = {};
    const M = k => meses[k] ||= { personal: { gasto: 0, ingreso: 0, cat: {}, gusto: 0 }, empresa: { gasto: 0, ingreso: 0, cat: {}, gusto: 0 }, ahorro: 0, golpes: 0, dias: new Set() };
    let guardado = num(meta.previo), extra = 0, dano = 0; const juntado = {}, lado = id => (cfg.metas || {})[id]?.lado; let xp = 0, fijoMes = 0; const perfectos = new Set(movs.filter(m => m.prog && m.golpe >= 1.5).map(m => m.prog + '|' + m.periodo)), cazados = [];
    for (const m of orden) {
      const k = m.fecha.slice(0, 7), x = M(k), c = m.cuenta === 'personal' ? 'personal' : 'empresa', v = num(m.monto), cuenta = m.fecha >= ini;
      if (cuenta) { x.dias.add(m.fecha); (porDia[m.fecha] ||= []).push(m); }
      if (m.tipo === 'gasto') {
        const antes = x[c].desde || 0;
        x[c].gasto += v; x[c].cat[m.categoria] = (x[c].cat[m.categoria] || 0) + v; if (m.gusto) x[c].gusto += v;
        if (cuenta) {
          if (m.prog) { xp += (m.vence && m.fecha > m.vence ? 15 : 40) + (perfectos.has(m.prog + '|' + m.periodo) ? 20 : 0); if (k === mes) { cazados.push(m); if (c === 'personal') fijoMes += v; } }
          x[c].desde = antes + v; const L = limite(cfg, k, c);
          if (L > 0) dano += Math.max(0, antes + v - L) - Math.max(0, antes - L);
        }
      } else if (m.tipo === 'ingreso') x[c].ingreso += v;
      else if (m.tipo === 'ahorro') {
        const g = num(m.golpe) || 1; x.ahorro += v; x.golpes += v * g;
        dano = Math.max(0, dano - v);
        juntado[m.metaId] = (juntado[m.metaId] || 0) + v; if (m.metaId === cfg.metaId) guardado += v; else if (lado(m.metaId) && m.fecha >= (meta.inicio || '')) extra += v;
        const mt = (cfg.metas || {})[m.metaId]; if (mt && mt.precio > 0) xp += v * g / mt.precio * (mt.lado ? { chica: 300, mediana: 600 }[mt.nivel] || 300 : 1000);
      } else if (m.tipo === 'retiro') { x.ahorro -= v; juntado[m.metaId] = (juntado[m.metaId] || 0) - v; if (m.metaId === cfg.metaId) guardado -= v; else if (lado(m.metaId) && m.fecha >= (meta.inicio || '')) extra -= v; }
    }
    const pct = Math.max(0, guardado / Math.max(1, num(meta.precio)) * 100);
    const montos = PIEZAS.map(p => Math.min(p.pct / 100 * num(meta.precio), p.tope || Infinity)), fuerza = guardado + Math.max(0, extra), completa = guardado > 0 && guardado >= num(meta.precio) - 1e-6;
    // Kusi crece con todo lo que guardas, en cualquier meta. Solo el Sol interior pide la meta grande completa.
    const ganadas = completa ? 8 : montos.slice(0, 7).filter(m => fuerza > 0 && fuerza >= m - 1e-6).length;
    const desde = ganadas ? montos[ganadas - 1] : 0, tramo = ganadas < 8 ? Math.max(0, Math.min(1, ((ganadas === 7 ? guardado : fuerza) - desde) / Math.max(.01, montos[ganadas] - desde))) : 1, crece = Math.min(100, (Math.min(ganadas, 7) + tramo) / 8 * 100);

    // Daño: cada 10 % de exceso sobre tu límite personal suelta una mejora; el resto la deja averiada.
    const base = Math.max(1, num(planDe(cfg, mes).personal) * .1 || dano);
    const nivel = dano > .005 ? dano / base : 0, sueltas = Math.min(ganadas, Math.floor(nivel + 1e-9));
    const averiada = ganadas > sueltas && nivel - Math.floor(nivel) > 1e-6 && nivel > sueltas - 1e-9;
    const piezas = PIEZAS.map((p, i) => ({ ...p, monto: montos[i], estado: i >= ganadas ? 'falta' : i >= ganadas - sueltas ? 'suelta' : (averiada && i === ganadas - sueltas - 1) ? 'averiada' : 'lista' }));

    // Enemigo del mes
    const enemigoDe = k => {
      const [a, m] = k.split('-').map(Number), vida = Math.max(1, num(planDe(cfg, k).ahorro) * fraccion(cfg, k));
      const dado = M(k).golpes; return { ...ENEMIGOS[(a * 12 + m - 1) % 4], vida, dado, queda: Math.max(0, vida - dado), vencido: dado >= vida - .005 };
    };
    const vencidos = []; let sanos = 0;
    for (let k = ini.slice(0, 7); k <= mes; k = mesMas(k, 1)) {
      const e = enemigoDe(k); if (e.vencido) { vencidos.push({ mes: k, ...e }); xp += 200; }
      if (k < mes && M(k).dias.size >= 5 && (M(k).personal.desde || 0) <= limite(cfg, k, 'personal')) { sanos++; xp += 150; }
    }

    // Ventas: cada trofeo y cada copa suman puntos desde que empezaste a jugar
    const ventas = resumenVentas(cfg, movs, mes); xp += ventas.lista.filter(v => v.fecha >= ini).length * 15;
    for (const x of Object.values(ventas.porMes)) for (let i = 0; i < x.nivel; i++) xp += COPAS[i].xp;

    // Misiones de la semana
    const semana = l => {
      const fin = sumar(l, 6), d = []; for (let i = 0; i < 7; i++) d.push(sumar(l, i));
      const ms = d.flatMap(f => porDia[f] || []), anot = d.filter(f => porDia[f]).length;
      const gustos = ms.filter(m => m.tipo === 'gasto' && m.gusto).length, ah = ms.filter(m => m.tipo === 'ahorro').reduce((s, m) => s + num(m.monto), 0);
      const metaS = Math.max(1, Math.round(num(planDe(cfg, l.slice(0, 7) < ini.slice(0, 7) ? ini.slice(0, 7) : l.slice(0, 7)).ahorro) / 4));
      return [
        { id: 'anota', nombre: 'Anota cinco días esta semana', va: anot, de: 5, hecha: anot >= 5, xp: 50 },
        { id: 'ahorra', nombre: 'Guarda tu parte de la semana', va: ah, de: metaS, soles: true, hecha: ah >= metaS, xp: 60 },
        { id: 'gustos', nombre: 'Máximo dos gustos hasta el domingo', va: gustos, de: 2, tope: true, falla: gustos > 2, hecha: gustos <= 2 && fin < hoy && anot >= 3, xp: 50 },
      ];
    };
    let hechas = 0;
    for (let l = lunes(ini); l <= hoy; l = sumar(l, 7)) for (const m of semana(l)) if (m.hecha) { xp += m.xp; hechas++; }
    xp += Object.keys(porDia).length * 10; xp = Math.round(xp);

    let nivelP = 1, resto = xp, pide = 100; while (resto >= pide) { resto -= pide; nivelP++; pide += 50; }
    let racha = 0, f = porDia[hoy] ? hoy : sumar(hoy, -1); while (porDia[f]) { racha++; f = sumar(f, -1); }

    // Cuánto puedes gastar hoy: primero se separa lo que se llevan los gastos programados del mes
    const pr = programar(progs, movs, hoy), reserva = pr.reserva.personal;
    const L = limite(cfg, mes, 'personal'), X = M(mes);
    const hoyGasto = (porDia[hoy] || []).filter(m => m.tipo === 'gasto' && m.cuenta === 'personal' && !m.prog).reduce((s, m) => s + num(m.monto), 0);
    const restan = diasMes(mes) - Number(hoy.slice(8)) + 1, usado = X.personal.desde || 0;
    // Monto fijo por día: cada mañana empieza de cero, lo que no gastaste no se suma. Solo baja si al mes ya le queda menos que eso.
    const activos = diasMes(mes) - (ini.slice(0, 7) === mes ? Number(ini.slice(8)) - 1 : 0);
    const tuDia = Math.max(0, L - reserva - fijoMes) / activos, diario = Math.min(tuDia, Math.max(0, L - reserva - (usado - hoyGasto)));

    const og0 = origenes(cfg, movs, invs), ng = negocio(cfg, movs, invs);
    const activas = invs.map(i => ({ ...i, v: valorInversion(i, hoy) }));
    const ahorroMes = num(planDe(cfg, mes).ahorro), falta = Math.max(0, num(meta.precio) - guardado);
    return {
      hoy, mes, meta, guardado, falta, pct: Math.min(100, pct), crece, tramo, ganadas, piezas, dano, sueltas, averiada, xp, nivel: nivelP, xpVa: resto, xpPide: pide,
      rango: [...RANGOS].reverse().find(r => nivelP >= r[0])[1], racha, anotoHoy: !!porDia[hoy], hoyGasto, tuDia, diario, libreHoy: diario - hoyGasto, restan,
      limite: L, usado, limiteEmpresa: limite(cfg, mes, 'empresa'), meses, mesActual: X, enemigo: enemigoDe(mes), vencidos, sanos, misiones: semana(lunes(hoy)), hechas,
      ventas, fuerza, paraCrecer: ganadas >= 8 ? 0 : ganadas === 7 ? falta : montos[ganadas] - fuerza,
      metas: Object.entries(cfg.metas || {}).filter(([id, m]) => id === cfg.metaId || (m.lado && !m.fin && !m.borrada)).map(([id, m]) => { const g = num(m.previo) + (juntado[id] || 0), p = Math.max(1, num(m.precio)); return { ...m, id, principal: id === cfg.metaId, nivel: id === cfg.metaId ? 'grande' : m.nivel, guardado: g, falta: Math.max(0, p - g), pct: Math.max(0, Math.min(100, g / p * 100)) }; }).sort((a, b) => ['chica', 'mediana', 'grande'].indexOf(a.nivel) - ['chica', 'mediana', 'grande'].indexOf(b.nivel)),
      metasCumplidas: Object.values(cfg.metas || {}).filter(m => m.fin && !m.borrada),
      monstruos: pr.lista, reserva, cazados, apartado: pr.lista.reduce((t, m) => t + Math.min(m.apartado, m.monto), 0),
      origen: { ...og0, de: { ...og0.de, ...ng.de } }, negocio: ng, inversiones: activas, finAprox: falta > 0 && ahorroMes > 0 ? mesMas(mes, Math.ceil(falta / ahorroMes)) : null, corto: fraccion(cfg, mes) < 1,
    };
  }

  // Avisos con los datos del usuario. No recomiendan en qué invertir.
  function consejos(e, S) {
    const r = [], p = e.mesActual.personal, em = e.mesActual.empresa, top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
    if (e.dano > .005) r.push(`Te pasaste de tu límite. Guarda ${S(e.dano)} y ${e.meta.robot || 'tu robot'} queda como nuevo.`);
    const og = e.origen; if ((og?.lugares || og?.dos) && og.sinRespaldo > .005) r.push(og.dos ? `Tus utilidades están en rojo por ${S(og.sinRespaldo)}. Tu próxima utilidad lo cubre.` : `Hay ${S(og.sinRespaldo)} gastados sin una venta que los cubra. Se cubren con lo próximo que entre.`);
    const cuando = n => n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`, ms = e.monstruos || [];
    for (const m of ms.filter(m => m.estado === 'furioso').slice(0, 2)) r.push(`${m.nombre} venció hace ${-m.faltan} ${m.faltan === -1 ? 'día' : 'días'}. Si ya lo pagaste, dale el golpe final.`);
    for (const m of ms.filter(m => m.estado === 'cerca').slice(0, 2)) r.push(`${m.nombre} vence ${cuando(m.faltan)} y te falta apartar ${S(m.queda)}.`);
    if (e.reserva > 0 && e.limite > 0 && e.reserva > e.limite - e.usado + .005) r.push(`Tus gastos programados de este mes suman ${S(e.reserva)} y de tu límite solo quedan ${S(Math.max(0, e.limite - e.usado))}. Sube el límite en Ajustes o recorta uno.`);
    if (e.limite > 0 && e.usado <= e.limite) {
      const dia = Number(e.hoy.slice(8)), tot = dia + e.restan - 1;
      if (!e.corto && dia > 4 && e.usado / e.limite > dia / tot + .12) r.push(`Vas rápido: ya usaste ${Math.round(e.usado / e.limite * 100)} % del límite y el mes va en ${Math.round(dia / tot * 100)} %.`);
    }
    if (p.gasto > 0 && p.gusto / p.gasto > .3) r.push(`${Math.round(p.gusto / p.gasto * 100)} % de tus gastos personales fueron gustos (${S(p.gusto)}). La mitad de eso sería un buen golpe.`);
    const t = top(p.cat); if (t && p.gasto > 0 && t[1] / p.gasto > .4) r.push(`${t[0]} se lleva ${Math.round(t[1] / p.gasto * 100)} % de tus gastos personales.`);
    if (em.gasto + em.ingreso > 0) r.push(em.ingreso >= em.gasto ? `La empresa va ganando ${S(em.ingreso - em.gasto)} este mes, según lo anotado.` : `La empresa va ${S(em.gasto - em.ingreso)} abajo este mes, según lo anotado.`);
    for (const i of e.inversiones) if (i.v.activa) {
      if (i.tipo === 'deposito' && i.v.faltan !== null && i.v.faltan <= 10) r.push(i.v.faltan > 0 ? `${i.nombre} vence en ${i.v.faltan} ${i.v.faltan === 1 ? 'día' : 'días'}.` : `${i.nombre} ya venció. Revisa si tu banco lo renovó.`);
      if (i.tipo === 'mercaderia' && !num(i.vendidas) && dias(i.fecha, e.hoy) >= 30) r.push(`${i.nombre} lleva ${dias(i.fecha, e.hoy)} días sin ventas: tienes ${S(i.v.puesto)} detenidos ahí.`);
    }
    const v = e.ventas; if (v?.lista.length) {
      const u = dias(v.lista.at(-1).fecha, e.hoy), s = v.actual.sig; if (s && v.actual.total > 0) r.push(`Te faltan ${S(s.falta)} de ganancia en ventas para la ${s.nombre.toLowerCase()} de este mes.`);
      if (u >= 7) r.push(`Tu última venta fue hace ${u} días.`);
    }
    if (!r.length) r.push(e.anotoHoy ? 'Todo en orden. Vuelve mañana para no cortar la racha.' : 'Anota lo de hoy, aunque no hayas gastado nada.');
    return r;
  }

  // "1,200.50", "1.200,50", "15,5" y "1200" se leen bien
  function leerMonto(t) {
    t = String(t).replace(/[^\d.,]/g, ''); if (!/\d/.test(t)) return NaN;
    const i = Math.max(t.lastIndexOf('.'), t.lastIndexOf(',')), dec = i >= 0 ? t.slice(i + 1) : '';
    const n = i >= 0 && dec.length >= 1 && dec.length <= 2 ? Number(t.slice(0, i).replace(/[.,]/g, '') + '.' + dec) : Number(t.replace(/[.,]/g, ''));
    return Math.round(n * 100) / 100;
  }
  return { TROFEOS, COPAS, trofeoDe, metasVenta, PIEZAS, ATAQUES, MONSTRUOS, bichoDe, programar, periodo, INTERNO, LUGARES, deDonde, origenes, esNueva, NEG, negocio, ENEMIGOS, RANGOS, calcular, consejos, leerMonto, aportes, puestoEn, planDe, limite, valorInversion, aFecha, deFecha, sumar, dias, mesMas, lunes, diasMes };
})();
if (typeof module !== 'undefined') module.exports = Logica;
