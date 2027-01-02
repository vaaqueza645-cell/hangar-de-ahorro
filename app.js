// Lo que convierte la página en una app: instalarla, dejarla guardada para usarla sin internet y actualizarla.
// Solo se activa en la versión publicada (preparar-app.mjs pone data-app en <html>).
const App = (() => {
  const version = document.documentElement.dataset.app || '', activa = !!version, oyen = [];
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const movil = ios || /Android/.test(navigator.userAgent), instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let lista = false, oferta = null;
  const avisa = () => oyen.forEach(f => f());
  try { ['hangar-llave', 'hangar-charla'].forEach(k => localStorage.removeItem(k)); } catch {} // restos del chat que se quitó
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); oferta = e; avisa(); });
  addEventListener('appinstalled', () => { oferta = null; avisa(); });
  // Se guarda en segundo plano. Si hay una versión nueva, queda lista para la próxima vez que se abra.
  function preparar() {
    if (!activa || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
      // El navegador no siempre revisa solo si hay versión nueva: se le pide al abrir y al volver a la app
      let ultima = 0; const revisa = () => { if (document.hidden || !navigator.onLine || Date.now() - ultima < 6e5) return; ultima = Date.now(); r.update().catch(() => {}); };
      if (navigator.serviceWorker.controller) revisa(); // en la primera instalación no: esa petición atascaba las siguientes
      document.addEventListener('visibilitychange', revisa);
    }).catch(() => {});
    navigator.serviceWorker.ready.then(() => { lista = true; avisa(); });
  }
  return { version, activa, ios, movil, instalada, get lista() { return lista; }, get oferta() { return !!oferta; }, oir(f) { oyen.push(f); }, preparar,
    async instalar() { const o = oferta; if (!o) return; oferta = null; o.prompt(); await o.userChoice.catch(() => {}); avisa(); },
    // Pide al celular que no borre los datos cuando le falte espacio
    async cuidar() { try { return await navigator.storage.persisted() || await navigator.storage.persist(); } catch { return false; } } };
})();
