/* Música de fondo: cinco temas originales que se repiten sin corte. Usa el mismo canal de sonido que los efectos. */
const Musica = (() => {
  // Duración exacta de cada vuelta; el archivo trae .2 s de más a cada lado para que la unión no se note
  const vuelta = (bpm, compases) => Math.round(44100 * 60 / bpm / 4) / 44100 * 16 * compases, ORLA = .2;
  const TEMAS = { atardecer: ['Atardecer en el hangar', 'Tranquila y cálida', vuelta(92, 20)], entrenar: ['¡A entrenar!', 'Rock con mucha energía', vuelta(168, 32)], neon: ['Ciudad de neón', 'Paseo nocturno con ritmo', vuelta(112, 24)], puerto: ['Noche en el puerto', 'Suave, para relajarte', vuelta(76, 16)] }, PELEA = ['golpe', vuelta(176, 24)];
  const VOL = { baja: .16, media: .32, alta: .6 }, ORDEN = Object.keys(TEMAS), HUELLA = (() => { try { return JSON.parse(document.documentElement.dataset.musica || '{}'); } catch { return {}; } })();
  let ac = null, sal = null, op = { si: false, vol: 'media', tema: 'todas' }, act = null, turno = 0, momento = 'hangar', reloj = 0, sigue = null, tocado = false, avisa = () => {}; const caja = new Map(), donde = {};
  function ctx() { if (!ac) { try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {} ac = new (window.AudioContext || webkitAudioContext)(); sal = ac.createGain(); sal.gain.value = VOL[op.vol] || VOL.media; sal.connect(ac.destination); } return ac; }
  const largo = n => n === PELEA[0] ? PELEA[1] : TEMAS[n][2], dura = (b, n) => b && b.duration >= largo(n) + ORLA * 2 - .08;
  async function cargar(n) {
    if (caja.has(n)) return caja.get(n); const r = await fetch(`musica/${n}.m4a${HUELLA[n] ? '?m=' + HUELLA[n] : ''}`); if (!r.ok) throw new Error('sin música'); const d = await r.arrayBuffer(), b = await new Promise((ok, mal) => { const p = ctx().decodeAudioData(d, ok, mal); p?.catch?.(mal); });
    // Solo quedan en memoria la de ahora y la de pelea
    for (const k of caja.keys()) if (k !== PELEA[0] && k !== act?.n) caja.delete(k); caja.set(n, b); return b;
  }
  function apaga(x, s) { if (!x) return; const t = ac.currentTime; if (TEMAS[x.n]) donde[x.n] = (x.de + t - x.t) % largo(x.n); x.g.gain.cancelScheduledValues(t); x.g.gain.setValueAtTime(x.g.gain.value, t); x.g.gain.linearRampToValueAtTime(0, t + s); x.s.stop(t + s + .05); }
  // Según la hora empieza con una distinta: de noche, las suaves
  const primera = () => { const h = new Date().getHours(); return h >= 21 || h < 6 ? 'puerto' : h < 12 ? 'entrenar' : h < 17 ? 'neon' : 'atardecer'; };
  const cual = () => momento === 'pelea' ? PELEA[0] : TEMAS[op.tema] ? op.tema : sigue ||= primera();
  async function poner(s = 1) {
    const n = op.si && tocado && !document.hidden ? cual() : null; if (n && act?.n === n) return; const t = ++turno; clearTimeout(reloj); if (!n) { apaga(act, .35); act = null; avisa(); return; }
    let b; try { b = await cargar(n); } catch { if (t === turno && momento === 'pelea') return; if (t === turno) { apaga(act, .35); act = null; avisa(true); } return; } if (t !== turno) return;
    apaga(act, s); const f = ac.createBufferSource(), g = ac.createGain(), L = largo(n), a = ac.currentTime + .03, de = TEMAS[n] ? donde[n] || 0 : 0; f.buffer = b; f.loop = true; if (dura(b, n)) { f.loopStart = ORLA; f.loopEnd = ORLA + L; }
    g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(1, a + (n === PELEA[0] ? .12 : s)); f.connect(g).connect(sal); f.start(a, ORLA + de); act = { n, s: f, g, t: a, de }; avisa();
    if (TEMAS[n] && op.tema === 'todas') reloj = setTimeout(cambia, Math.max(20, L * 2 - de) * 1000);
  }
  function cambia() { if (momento !== 'hangar' || document.hidden) { reloj = setTimeout(cambia, 15000); return; } delete donde[sigue]; sigue = ORDEN[(ORDEN.indexOf(sigue) + 1) % ORDEN.length]; poner(2.5); }
  // El celular solo deja sonar después de un toque
  const toque = () => { const c = op.si || ac ? ctx() : null; if (c && c.state !== 'running') c.resume().catch(() => {}); if (!tocado) { tocado = true; poner(); } };
  addEventListener('pointerup', toque, { passive: true }); addEventListener('keydown', toque);
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else { ac.resume().catch(() => {}); poner(); } });
  return {
    TEMAS, ctx, get suena() { return act?.n || ''; }, get estado() { return { op: { ...op }, act: act && { n: act.n, t: act.t, de: act.de }, ctx: ac?.state, memoria: [...caja.keys()] }; },
    ajusta(o = {}, f) { if (f) avisa = f; const v = op.vol, cambio = o.tema && o.tema !== op.tema; op = { ...op, ...o }; if (sal && v !== op.vol) sal.gain.setTargetAtTime(VOL[op.vol] || VOL.media, ac.currentTime, .08); if (cambio && TEMAS[op.tema]) { delete donde[op.tema]; sigue = op.tema; } if (cambio && act && op.tema === 'todas') { clearTimeout(reloj); reloj = setTimeout(cambia, largo(act.n) * 1000); } poner(); },
    momento(m) { if (m === momento) return; momento = m; if (op.si) poner(m === 'pelea' ? .25 : 1.2); },
  };
})();
