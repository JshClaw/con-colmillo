/* Con Colmillo en el celular: guarda el juego completo en el aparato, para jugar sin internet. Solo viene en la versión para celular (la arma herramientas/arma_celular.py). */
(() => {
  const BASE = new URL('./', location.href).href, CAJA = 'con-colmillo', letrero = document.createElement('div'); letrero.className = 'bajada'; document.body.append(letrero);
  let reloj; const di = (t, k, b) => { letrero.innerHTML = `<b>${t}</b>${b ? `<button>${b}</button>` : ''}${k == null ? '' : `<i><i style="width:${k}%"></i></i>`}`; letrero.hidden = !t; clearTimeout(reloj); if (/^Listo/.test(t)) reloj = setTimeout(() => { letrero.hidden = true; }, 7000); };
  letrero.addEventListener('click', e => { if (e.target.closest('button')) location.reload(); });   // solo sale en la portada: ahí no hay partida abierta que perder
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent), puesto = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
  if (!('serviceWorker' in navigator) || !('caches' in self)) return di('Este navegador no deja guardar el juego. Ábrelo en Safari o en Chrome.');
  /* En el iPhone, lo que se guarda en Safari no lo ve el icono de inicio: primero se pone el icono y desde ahí se baja. */
  if (iphone && !puesto) return di('Toca Compartir <span class="comp"></span> y luego «Agregar a inicio». Ábrelo desde ese icono.');
  let guardando = false;
  async function guarda() {
    if (guardando) return; guardando = true;
    try {
      const c = await caches.open(CAJA), marca = BASE + 'guardado', antes = await c.match(marca).then(r => r ? r.json() : null);
      if (antes) di('Listo, ya puedes jugar sin internet');
      let lista; try { const r = await fetch('lista.json', { cache: 'no-store' }); lista = r.ok ? await r.json() : null; } catch { lista = null; }
      if (!lista?.archivos) { if (!antes) di('Necesitas internet esta primera vez, para guardar el juego.'); return; }   // sin página o sin internet: se juega con lo guardado
      if (antes && antes.version === lista.version) return;
      navigator.storage?.persist?.().catch(() => {});
      const { archivos } = lista, total = Object.values(archivos).reduce((a, x) => a + x[1], 0), codigo = [], yaEstan = new Map(await Promise.all((await c.keys()).map(async q => [q.url, (await c.match(q)).headers.get('x-huella')]))); let hecho = 0, falla = 0;
      const cola = Object.entries(archivos), avanza = n => { hecho += n; di(antes ? 'Bajando la versión nueva…' : 'Guardando el juego en tu celular…', Math.min(99, Math.floor(hecho / total * 100))); };
      const baja = async (f, h) => { for (let i = 0; ; i++) try { const r = await fetch(f + '?' + h, { cache: 'no-store' }); if (!r.ok) throw new Error(f + ' ' + r.status); const b = await r.arrayBuffer(); if (![...new Uint8Array(await crypto.subtle.digest('SHA-1', b))].map(x => x.toString(16).padStart(2, '0')).join('').startsWith(h)) throw new Error(f + ' no es el que toca'); return new Response(b, { headers: { 'content-type': r.headers.get('content-type') || '', 'x-huella': h } }); } catch (e) { if (i > 2) throw e; await new Promise(o => setTimeout(o, 700 * (i + 1))); } };
      await Promise.all(Array.from({ length: 6 }, async () => { for (let x; !falla && (x = cola.shift());) { const [f, [h, n]] = x, u = BASE + f; if (yaEstan.get(u) !== h) try { const r = await baja(f, h); /\.(html|css|js)$/.test(f) ? codigo.push([u, r]) : await c.put(u, r); } catch (e) { console.warn(e); falla = /quota/i.test(e.name + e.message) ? 2 : 1; } avanza(n); } }));
      if (falla) return di(falla === 2 ? 'No cabe: libera unos 100 MB en tu celular y vuelve a abrir el juego.' : 'Se cortó la descarga. Vuelve a abrir el juego con internet y sigue donde se quedó.');
      for (const [u, r] of codigo) await c.put(u, r);   // el código entra al final y todo junto, para que nunca quede medio juego nuevo y medio viejo
      for (const q of await c.keys()) if (q.url !== marca && !(q.url.slice(BASE.length) in archivos)) await c.delete(q);
      await c.put(marca, new Response(JSON.stringify({ version: lista.version }))); antes ? di('Ya bajó la versión nueva', null, 'Ponerla ahora') : di('Listo, ya puedes jugar sin internet');
    } catch (e) { console.warn(e); di('No se pudo guardar el juego. Vuelve a abrirlo con internet.'); } finally { guardando = false; }
  }
  navigator.serviceWorker.getRegistration().then(r => r || navigator.serviceWorker.register('sw.js')).then(guarda).catch(e => { console.warn(e); guarda(); });
  addEventListener('online', guarda);
})();
