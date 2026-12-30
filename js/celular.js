/* Con Colmillo en el celular, acostado. Aquí se decide si la pantalla es de celular y de qué tamaño va el escenario; cómo se acomoda cada cosa está en css/celular.css.
   En compu y en tableta no hace nada. Para probarlo en la compu: index.html?celular (o ?celular=59,59,21 con lo que tapan la cámara, a los lados, y la rayita de abajo). */
globalThis.CEL = (() => {
  const raiz = document.documentElement, pide = new URLSearchParams(location.search).get('celular');
  const si = pide !== null || matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 560;
  if (!si) return { si };
  raiz.classList.add('movil');
  const sonda = document.createElement('i'); sonda.className = 'sonda'; document.body.append(sonda);
  const aviso = document.createElement('div'); aviso.className = 'gira'; aviso.innerHTML = '<i></i><b>Acuesta el celular</b><span>El mostrador no cabe parado.</span>'; document.body.append(aviso);
  /** Lo que tapan la cámara y la rayita de abajo, en pixeles de pantalla. */
  const orillas = () => { if (pide) return pide.split(',').map(Number); const c = getComputedStyle(sonda); return [c.paddingLeft, c.paddingRight, c.paddingBottom].map(parseFloat); };
  /** El escenario mide al menos 960 × 480 libres; de ahí crece a lo ancho o a lo alto, según el celular. */
  function medir($e) {
    if (document.activeElement?.tagName === 'INPUT' && document.activeElement.type !== 'range') return;   // con el teclado abierto la pantalla se encoge: no es que haya cambiado de tamaño
    scrollTo(0, 0); const w = innerWidth, h = innerHeight, [l, r, b] = orillas(); if (h > w) return;
    const k = Math.min((w - l - r) / 960, h / 480), W = w / k, H = h / k, s = Math.max(W / 1376, .8), v = { W, H, sl: l / k, sr: r / k, sb: b * .5 / k, ox: (W - 1376 * s) / 2 };
    for (const n in v) $e.style.setProperty('--' + n, v[n].toFixed(2) + 'px'); $e.style.setProperty('--s', s.toFixed(4)); $e.style.transform = `scale(${k})`;
  }
  addEventListener('focusout', () => setTimeout(() => dispatchEvent(new Event('resize')), 250));
  addEventListener('orientationchange', () => setTimeout(() => dispatchEvent(new Event('resize')), 350));   // el iPhone avisa antes de terminar de girar
  globalThis.visualViewport?.addEventListener('resize', () => { if (document.activeElement?.tagName !== 'INPUT') dispatchEvent(new Event('resize')); });   // al cerrar el teclado, el iPhone solo avisa por aquí
  document.addEventListener('gesturestart', e => e.preventDefault());   // sin zoom con dos dedos
  return { si, medir };
})();
