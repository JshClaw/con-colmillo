/* Con Colmillo en el celular, acostado. Aquí se decide si la pantalla es de celular y de qué tamaño va el escenario; cómo se acomoda cada cosa está en css/celular.css.
   En compu y en tableta solo avisa si hay un clic a medias. Para probarlo en la compu: index.html?celular (o ?celular=59,59,21 con lo que tapan la cámara, a los lados, y la rayita de abajo). */
globalThis.CEL = (() => {
  const raiz = document.documentElement, pide = new URLSearchParams(location.search).get('celular');
  const si = pide !== null || matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 560;
  /* ¿Hay un dedo puesto, o un clic a medias? Lo que se repinta solo (la subasta, la lotería) lo espera: si el botón cambia a la mitad, el toque se pierde. Es lo único que también usa la compu. */
  let puesto = 0, solto = 0;
  document.addEventListener('pointerdown', () => { puesto = Date.now(); }, true); ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, () => { puesto = 0; solto = Date.now(); }, true));
  const toca = () => puesto && Date.now() - puesto < 1500 || Date.now() - solto < 80;
  if (!si) return { si, toca };
  raiz.classList.add('movil'); if (navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || pide?.includes('puesto')) raiz.classList.add('puesto');   // abierto desde su icono
  const sonda = document.createElement('i'); sonda.className = 'sonda'; document.body.append(sonda);
  const aviso = document.createElement('div'); aviso.className = 'acuesta'; aviso.innerHTML = '<i></i><b>Acuesta el celular</b><span>El mostrador no cabe parado. Si no gira la pantalla, quítale el bloqueo de giro.</span>'; document.body.append(aviso);
  /** Lo que tapan la cámara y la rayita de abajo, en pixeles de pantalla. */
  const orillas = () => { if (pide) return pide.split(',').map(n => parseFloat(n) || 0); const c = getComputedStyle(sonda); return [c.paddingLeft, c.paddingRight, c.paddingBottom].map(parseFloat); };
  /** El escenario mide al menos 960 × 480 libres; de ahí crece a lo ancho o a lo alto, según el celular. La escena llega hasta la orilla de abajo, también detrás de la rayita. */
  let medido = '';
  function medir($e) {
    if (document.activeElement?.tagName === 'INPUT' && document.activeElement.type !== 'range') return;   // con el teclado abierto la pantalla se encoge: no es que haya cambiado de tamaño
    scrollTo(0, 0); const w = innerWidth, h = innerHeight, [l, r, b] = orillas(); if (h > w) return;
    const k = Math.min((w - l - r) / 960, h / 480), W = w / k, H = h / k, sb = b * .5 / k, s = Math.max(W / 1376, .8, (180 + sb) / 224), v = { W, H, sl: l / k, sr: r / k, sb, ox: (W - 1376 * s) / 2 }; medido = w + 'x' + h;
    for (const n in v) $e.style.setProperty('--' + n, v[n].toFixed(2) + 'px'); $e.style.setProperty('--s', s.toFixed(4)); $e.style.transform = `scale(${k})`; asoma($e);
  }
  addEventListener('focusout', () => setTimeout(() => dispatchEvent(new Event('resize')), 250));
  addEventListener('orientationchange', () => setTimeout(() => dispatchEvent(new Event('resize')), 350));   // el iPhone avisa antes de terminar de girar
  globalThis.visualViewport?.addEventListener('resize', () => { if (document.activeElement?.tagName !== 'INPUT') dispatchEvent(new Event('resize')); });   // al cerrar el teclado, el iPhone solo avisa por aquí
  /* Recién abierto, el iPhone a veces da una pantalla más chica y la corrige un momento después, o solo al volver al juego. Se revisa otras veces, y se reacomoda si cambió. */
  const revisa = () => { if (medido !== innerWidth + 'x' + innerHeight) dispatchEvent(new Event('resize')); };
  for (const n of ['pageshow', 'visibilitychange']) (n === 'pageshow' ? globalThis : document).addEventListener(n, () => [0, 300, 1000, 2500].forEach(t => setTimeout(revisa, t)));
  document.addEventListener('gesturestart', e => e.preventDefault());   // sin zoom con dos dedos
  document.addEventListener('touchstart', () => {}, { passive: true });   // el iPhone solo hunde los botones al tocarlos si alguien está al pendiente del dedo

  /* ---------- lo que sigue para abajo ----------
     En el celular no se ve barra de rodar: a lo que tiene más abajo se le asoma una flecha dorada. Tocarla baja casi una pantalla. No estorba al dedo: deja pasar todo lo demás. */
  const ruedan = '#hoja, .per-caja, .rollo, .inv > div:first-child, .ficha, .dato, .lista-l, .ver-l, .dec-izq, .sub-izq, .sub-der, .ven-c, .izq, .der, .papel, .ticket, .gaceta-c', caja = document.createElement('div'); caja.className = 'asomas';
  let $esc, flechas = [], pedido = 0;
  const quieto = r => { for (let x = r; x && x !== $esc; x = x.parentElement) if (x.getAnimations?.().some(a => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity)) return false; return true; };   // un papel que va cayendo todavía no está en su lugar: se mide al llegar
  const alto = (r, k) => {   // hasta dónde llega lo que vale la pena ver: ni las casillas vacías ni la hoja, que mide siempre lo que su dibujo
    const u = [...r.querySelectorAll(r.querySelector('.casillero') ? '.celda:not(.vacia)' : ':scope > .libre b')].at(-1); if (u && r.id !== 'hoja') return (u.getBoundingClientRect().bottom - r.getBoundingClientRect().top) / k + r.scrollTop;
    return r.id === 'hoja' ? Math.max(0, ...[...r.children].map(h => (h.offsetTop || 0) + (h.offsetHeight || 0))) : r.scrollHeight - (r.matches('.izq') ? 14 : r.matches('.der') && r.lastElementChild?.matches('.ficha') ? 11 : 0);   // a la tarjeta del cliente y a la del objeto no se les cuenta la orilla: ahí ya no hay nada que leer
  };
  function asoma($e = $esc) {
    pedido = 0; $esc = $e; if (!$e) return; if (caja.parentNode !== $e) $e.append(caja);
    const se = $e.querySelector('.sello'), gl = $e.querySelector('.globo'); if (se && gl && se.offsetLeft < gl.offsetLeft + gl.offsetWidth - 6) se.style.top = Math.max(se.matches('.der:empty ~ *') ? 120 : 166, gl.offsetTop + gl.offsetHeight + 2) + 'px';   // el sello no tapa lo que están diciendo
    const o = $e.getBoundingClientRect(), k = o.width / $e.offsetWidth || 1, tapa = [...$e.querySelectorAll('.velo:not(.claro)')].at(-1), l = [];
    for (const r of $e.querySelectorAll(ruedan)) {
      if (alto(r, k) - r.clientHeight - r.scrollTop < 14 || r.clientHeight < 40 || tapa && !tapa.contains(r) || !/auto|scroll/.test(getComputedStyle(r).overflowY) || !quieto(r)) continue;
      const q = r.getBoundingClientRect(), fijo = [...r.querySelectorAll('.abajo, .ver-l > .btn, .plan .btn')].find(x => getComputedStyle(x).position === 'sticky'), b = fijo?.getBoundingClientRect(), medio = b && b.width < q.width * .45;   // un botón que ya va pegado abajo no se tapa
      l.push({ r, x: (q.left - o.left) / k, y: ((b && !medio ? Math.min(q.bottom, b.top) : q.bottom) - o.top) / k, w: q.width / k, z: r.closest('.velo') ? 21 : 4, c: medio ? 'sola' : r.matches('.ticket, .gaceta-c') ? 'clara' : r.querySelector('.frente') ? 'orilla' : '' });   // en el local de Renata va a la izquierda: en medio tapaba un precio
    }
    for (const r of $e.querySelectorAll('.mano')) if (r.scrollWidth - r.clientWidth - r.scrollLeft > 13 && !(tapa && !tapa.contains(r))) { const q = r.getBoundingClientRect(); l.push({ r, x: (q.left - o.left) / k, y: (q.bottom - o.top) / k, w: q.width / k, z: 4, c: 'lado', h: q.height / k }); }   // las cartas del Mictlán siguen para un lado, no para abajo
    while (caja.children.length < l.length) caja.insertAdjacentHTML('beforeend', '<div><i></i></div>');
    flechas = l.map((f, i) => { const d = caja.children[i]; d.hidden = false; d.className = `${f.w < 420 ? 'angosta' : ''} ${f.c}`; d.style.cssText = `left:${f.x.toFixed(1)}px;top:${f.y.toFixed(1)}px;width:${f.w.toFixed(1)}px;z-index:${f.z}${f.h ? `;--h:${f.h.toFixed(1)}px` : ''}`; return { r: f.r, i: d.firstChild }; });
    for (let i = l.length; i < caja.children.length; i++) caja.children[i].hidden = true;
  }
  const luego = () => { pedido ||= requestAnimationFrame(() => asoma()); };
  document.addEventListener('scroll', luego, { capture: true, passive: true }); document.addEventListener('load', luego, true); document.addEventListener('animationend', luego);
  document.addEventListener('click', e => {
    const f = e.isTrusted && flechas.find(({ r, i }) => { const q = i.getBoundingClientRect(); return r.isConnected && q.width && e.clientX > q.left - 8 && e.clientX < q.right + 8 && e.clientY > q.top - 8 && e.clientY < q.bottom + 8; }); if (!f) return;
    e.stopPropagation(); e.preventDefault(); f.r.scrollBy(f.r.matches('.mano') ? { left: f.r.clientWidth * .6, behavior: 'smooth' } : { top: f.r.clientHeight * .75, behavior: 'smooth' });
  }, true);

  /* ---------- el precio y el volumen ----------
     El iPhone solo mueve la perilla si le atinas justo a ella. Aquí vale todo el riel: si tocas la perilla la arrastras; si tocas otro lado, brinca ahí. */
  let jala = null;
  const mueve = e => { const { g, dx, x, w } = jala, v = Math.min(1, Math.max(0, (e.clientX - dx - x) / w)), a = +g.min, b = +g.max; g.value = a + (b - a) * v; g.dispatchEvent(new Event('input', { bubbles: true })); };
  document.addEventListener('pointerdown', e => {
    const c = e.target.closest?.('.riel, .vol'), g = c?.querySelector('input'); if (!g || e.button) return;
    const q = g.getBoundingClientRect(), p = parseFloat(getComputedStyle(g).getPropertyValue('--perilla')) * q.width / g.offsetWidth, x = q.left + p / 2, w = q.width - p; if (e.clientX < q.left - 14) return;   // la palabra «Volumen» no cuenta
    const va = x + w * (g.value - g.min) / (g.max - g.min); jala = { g, x, w, dx: Math.abs(e.clientX - va) < p * .9 ? e.clientX - va : 0, id: e.pointerId }; try { c.setPointerCapture(e.pointerId); } catch { /* ya no está */ } mueve(e);
  });
  document.addEventListener('pointermove', e => { if (jala?.id === e.pointerId) mueve(e); });
  /* Los botones − y + siguen solos si los dejas apretados. */
  let rep = 0, solo = false;
  const suelta = e => { clearTimeout(rep); if (jala?.id === e.pointerId) jala = null; };
  document.addEventListener('pointerdown', e => {
    clearTimeout(rep); solo = false; const b = e.target.closest?.('[data-a=menos], [data-a=mas]'); if (!b) return;
    const otra = () => { if (!b.isConnected) return; solo = true; b.click(); rep = setTimeout(otra, 140); }; rep = setTimeout(otra, 420);
  });
  ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, suelta));
  document.addEventListener('click', e => { if (solo && e.isTrusted) { solo = false; if (e.target.closest?.('[data-a=menos], [data-a=mas]')) e.stopPropagation(); } }, true);   // al soltar no cuenta otro toque

  /* ---------- que no se apague la pantalla ----------
     Una lámina o una ronda de lotería duran más que el apagado automático. Se deja dormir a los tres minutos sin tocar nada. */
  let luz = null, hasta = 0;
  const prende = async () => { if (luz || document.hidden || !navigator.wakeLock || Date.now() > hasta) return; luz = true; try { luz = await navigator.wakeLock.request('screen'); luz.addEventListener('release', () => { luz = null; }); } catch { luz = null; } };
  document.addEventListener('pointerup', () => { hasta = Date.now() + 180000; prende(); }); document.addEventListener('visibilitychange', prende);
  setInterval(() => { if (luz?.release && Date.now() > hasta) luz.release().catch(() => {}); }, 20000);

  return { si, medir, asoma, ruedan, toca, iphone: pide !== null || /iPhone|iPod/.test(navigator.userAgent) };
})();
