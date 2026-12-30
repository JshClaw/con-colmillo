/* Con Colmillo: los empeños. Cada objeto se esculpió en 3D en cinco estados, de «todo fregado» (0) a «de paquete» (4).
   El 5 es «de leyenda», con vetas de oro. Los que tienen poder solo existen en el 4. */
globalThis.OBJETOS = (() => {
  const foto = (n, cls = '') => `<img class="${cls}" src="arte/cosas/${n}.webp" alt="" decoding="sync" draggable="false">`;
  const svg = (id, cls = '', e = 3) => foto(`${id}-${e}`, `obj e${e} ${cls}`);
  const chafa = it => it.replica || it.falso && it.falsoSabido;
  const forma = it => it.magia ? 4 : it.rareza >= 4 && it.estado >= 2 && !chafa(it) ? 5 : it.estado;
  /** Qué tanto luce: 0 nada, 1 a 5 por rareza y 6 si es único. */
  const brillo = it => chafa(it) ? 0 : it.magia ? 6 : it.rareza;
  const clase = it => it.magia ? (it.limpio ? 'suerte' : it.magia) : it.poder && it.poderSabido ? it.poder : '';
  const AURA = { suerte: 1, hechizo: 3, maldito: 5 };
  /** El objeto con todo y su resplandor. aura: con el adorno esculpido detrás. */
  const pieza = (it, cls = '', aura = false) => {
    const r = brillo(it), k = clase(it), a = it.magia ? AURA[k] : r;
    return `<span class="pieza r${r}${k ? ` con con-${k}` : ''} ${cls}">${aura && a ? foto(`aura${Math.min(a, 5)}-4`, 'aura') : ''}${k ? '<i class="humo"></i>' : ''}${svg(it.tipo, '', forma(it))}</span>`;
  };
  return { svg, pieza, forma, brillo, clase };
})();
